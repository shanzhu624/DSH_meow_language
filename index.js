/**
 * dsh-meow-language Host half.
 *
 * Owns the user-editable data directory:
 *
 *   <DSH_HOME>/plugin-data/dsh-meow-language/
 *     kaomoji.json              the file the user edits
 *     state.json                per-session mode switches
 *     profiles/<fingerprint>.json  snapshots for decoding old cat text
 *
 * The browser cannot read local files, so this half serves the active profile
 * and the per-session switch state over same-origin, authenticated WebServer
 * routes. The codec itself runs in the browser and makes no network calls.
 */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CODEC_VERSION } from './shared/codec.js'
import {
  MeowProfileError,
  parseKaomojiConfig,
  parseProfileSnapshot,
  profileSnapshot,
} from './shared/profile.js'

const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_CONFIG_FILE = path.join(PLUGIN_DIR, 'kaomoji.default.json')
const ROUTE_PREFIX = '/dsh-meow-language'
const ROUTE_PROFILE = `${ROUTE_PREFIX}/profile`
const ROUTE_STATE = `${ROUTE_PREFIX}/state`
const MAX_BODY_BYTES = 128 * 1024
const MAX_SESSIONS = 5000
const PROFILE_ID_PATTERN = /^[0-9a-f]{8}$/

export const name = 'dsh-meow-language'
export const inject = ['webServer']

function resolveDataDir() {
  const override = process.env.DSH_MEOW_DATA_DIR
  if (typeof override === 'string' && override.trim() !== '') return path.resolve(override)
  const home = process.env.DSH_HOME
  const root = typeof home === 'string' && home.trim() !== ''
    ? home
    : path.join(os.homedir(), '.dsh')
  return path.join(root, 'plugin-data', 'dsh-meow-language')
}

function errorText(error) {
  return error instanceof Error ? error.message : String(error)
}

function validSessionId(sessionId) {
  return typeof sessionId === 'string'
    && sessionId.length >= 1
    && sessionId.length <= 200
    && !/[\u0000-\u001f\u007f]/.test(sessionId)
}

function sendJson(res, status, value, extraHeaders = {}) {
  const body = Buffer.from(JSON.stringify(value), 'utf8')
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length,
    ...extraHeaders,
  })
  res.end(body)
}

async function readJsonBody(req, limit = MAX_BODY_BYTES) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > limit) throw new Error('请求内容过大。')
    chunks.push(buffer)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  if (text.trim() === '') return undefined
  return JSON.parse(text)
}

function atomicWriteFileSync(file, text) {
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`
  fs.writeFileSync(temporary, text, 'utf8')
  try {
    fs.renameSync(temporary, file)
  } catch (error) {
    try { fs.unlinkSync(temporary) } catch { /* The temporary file may already be gone. */ }
    fs.writeFileSync(file, text, 'utf8')
  }
}

/**
 * Persistent data for one Host plugin instance.
 * @param {{ logger?: { warn?: (message: string) => void } }} ctx - Host context.
 */
function createStore(ctx) {
  const dataDir = resolveDataDir()
  const configFile = path.join(dataDir, 'kaomoji.json')
  const profilesDir = path.join(dataDir, 'profiles')
  const stateFile = path.join(dataDir, 'state.json')
  let currentProfile = null
  let currentError = null
  let defaultProfile = null
  let enabledSessions = {}
  let stateError = null

  const warn = (message) => {
    try {
      ctx.logger?.warn?.(`meow-language: ${message}`)
    } catch {
      // Logging failures must not break the routes.
    }
  }

  function ensureDataDir() {
    fs.mkdirSync(dataDir, { recursive: true })
    fs.mkdirSync(profilesDir, { recursive: true })
  }

  function readDefaultProfile() {
    if (defaultProfile !== null) return defaultProfile
    const raw = fs.readFileSync(DEFAULT_CONFIG_FILE, 'utf8')
    defaultProfile = parseKaomojiConfig(raw)
    return defaultProfile
  }

  function ensureConfigFile() {
    if (fs.existsSync(configFile)) return
    ensureDataDir()
    const raw = fs.readFileSync(DEFAULT_CONFIG_FILE, 'utf8')
    fs.writeFileSync(configFile, raw, 'utf8')
  }

  function saveSnapshot(profile) {
    ensureDataDir()
    const file = path.join(profilesDir, `${profile.id}.json`)
    if (fs.existsSync(file)) {
      try {
        parseProfileSnapshot(fs.readFileSync(file, 'utf8'))
        return
      } catch {
        // A corrupt or older snapshot is replaced by the current valid content.
      }
    }
    atomicWriteFileSync(file, `${JSON.stringify(profileSnapshot(profile), null, 2)}\n`)
  }

  /**
   * Re-read the user's JSON file. A broken edit keeps the last good profile
   * while reporting the error; the browser can still render cat language.
   */
  function refreshProfile() {
    try {
      ensureConfigFile()
      const raw = fs.readFileSync(configFile, 'utf8')
      const profile = parseKaomojiConfig(raw)
      saveSnapshot(profile)
      currentProfile = profile
      currentError = null
    } catch (error) {
      const message = errorText(error)
      if (!(error instanceof MeowProfileError)) warn(`could not read ${configFile}: ${message}`)
      currentError = message
      if (currentProfile === null) {
        try {
          const fallback = readDefaultProfile()
          saveSnapshot(fallback)
          currentProfile = fallback
        } catch (fallbackError) {
          warn(`default profile is unavailable: ${errorText(fallbackError)}`)
        }
      }
    }
    return currentProfile
  }

  function currentPayload() {
    const profile = refreshProfile()
    return {
      profile,
      error: currentError,
      dataFile: configFile,
      dataDir,
      codecVersion: CODEC_VERSION,
    }
  }

  function profileById(id) {
    if (!PROFILE_ID_PATTERN.test(id)) return null
    if (currentProfile !== null && currentProfile.id === id) return currentProfile
    const file = path.join(profilesDir, `${id}.json`)
    if (!fs.existsSync(file)) return null
    return parseProfileSnapshot(fs.readFileSync(file, 'utf8'))
  }

  function loadState() {
    try {
      if (!fs.existsSync(stateFile)) return
      const raw = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
      const sessions = raw?.sessions
      const next = {}
      if (sessions !== null && typeof sessions === 'object' && !Array.isArray(sessions)) {
        for (const [sessionId, value] of Object.entries(sessions)) {
          if (value === true && validSessionId(sessionId)) next[sessionId] = true
        }
      }
      enabledSessions = next
    } catch (error) {
      stateError = `读取开关状态失败：${errorText(error)}`
      warn(stateError)
    }
  }

  function saveState() {
    ensureDataDir()
    atomicWriteFileSync(stateFile, `${JSON.stringify({ sessions: enabledSessions }, null, 2)}\n`)
  }

  function setSessionMode(sessionId, enabled) {
    if (!validSessionId(sessionId)) throw new Error('会话标识无效。')
    if (typeof enabled !== 'boolean') throw new Error('开关值必须是布尔值。')
    if (enabled && enabledSessions[sessionId] !== true && Object.keys(enabledSessions).length >= MAX_SESSIONS) {
      throw new Error('已记住的会话数量太多。')
    }
    const previous = enabledSessions
    const next = { ...enabledSessions }
    if (enabled) next[sessionId] = true
    else delete next[sessionId]
    enabledSessions = next
    try {
      saveState()
      stateError = null
    } catch (error) {
      enabledSessions = previous
      throw error
    }
    return enabledSessions
  }

  function statePayload() {
    return { sessions: enabledSessions, ...(stateError === null ? {} : { error: stateError }) }
  }

  if (fs.existsSync(stateFile)) loadState()
  refreshProfile()

  return {
    dataDir,
    configFile,
    currentPayload,
    profileById,
    statePayload,
    setSessionMode,
  }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 */
export function apply(ctx) {
  const store = createStore(ctx)
  const warn = (message) => {
    try {
      ctx.logger?.warn?.(`meow-language: ${message}`)
    } catch {
      // Ignore logging failures.
    }
  }

  async function handleProfile(req, res) {
    try {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: '仅支持 GET。' }, { Allow: 'GET' })
        return
      }
      const url = new URL(req.url ?? '/', 'http://localhost')
      const id = url.searchParams.get('id')
      if (id !== null) {
        const profile = store.profileById(id)
        if (profile === null) {
          sendJson(res, 404, { error: '找不到这段猫语对应的颜文字配置。', profileId: id })
          return
        }
        sendJson(res, 200, { profile })
        return
      }
      sendJson(res, 200, store.currentPayload())
    } catch (error) {
      warn(`profile request failed: ${errorText(error)}`)
      sendJson(res, 500, { error: '读取颜文字配置失败。' })
    }
  }

  async function handleState(req, res) {
    try {
      if (req.method === 'GET') {
        sendJson(res, 200, store.statePayload())
        return
      }
      if (req.method === 'POST') {
        let body
        try {
          body = await readJsonBody(req)
        } catch (error) {
          sendJson(res, 400, { error: `请求内容无效：${errorText(error)}` })
          return
        }
        const sessionId = body?.sessionId
        const enabled = body?.enabled
        if (!validSessionId(sessionId) || typeof enabled !== 'boolean') {
          sendJson(res, 400, { error: '缺少有效的 sessionId 或 enabled。' })
          return
        }
        try {
          const sessions = store.setSessionMode(sessionId, enabled)
          sendJson(res, 200, { sessions })
        } catch (error) {
          sendJson(res, 500, { error: `保存开关状态失败：${errorText(error)}` })
        }
        return
      }
      sendJson(res, 405, { error: '仅支持 GET 和 POST。' }, { Allow: 'GET, POST' })
    } catch (error) {
      warn(`state request failed: ${errorText(error)}`)
      sendJson(res, 500, { error: '处理开关状态失败。' })
    }
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE_PROFILE,
    handler: handleProfile,
  }), 'meow-language: profile route')
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE_STATE,
    handler: handleState,
  }), 'meow-language: state route')

  try {
    ctx.logger?.info?.(`meow-language: kaomoji file is ${store.configFile}`)
  } catch {
    // Logging is best-effort.
  }
}
