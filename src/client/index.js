/**
 * dsh-meow-language browser half.
 *
 * Build input: scripts/build.mjs concatenates shared/codec.js and this file into
 * the browser module served at ./client.js. React comes from the browser module
 * table; no Harness client package is imported.
 */

const NS = 'meowLanguage'
const API_ROOT = '/dsh-meow-language'

const zhLocale = {
  'toggle.label': '喵语',
  'toggle.ariaOn': '喵语模式已开启，点击关闭',
  'toggle.ariaOff': '喵语模式已关闭，点击开启',
  'toggle.title': '把当前会话的回答显示为猫语；每个会话独立记住。',
  'toggle.busy': '正在保存开关状态…',
  'toggle.profileLoading': '正在加载颜文字配置…',
  'toggle.profileUnavailable': '颜文字配置不可用',
  'panel.button': '编解码',
  'panel.open': '打开猫语编解码面板',
  'panel.title': '猫语编解码',
  'panel.close': '关闭',
  'panel.dataFile': '颜文字配置文件',
  'panel.copyPath': '复制路径',
  'panel.copy': '复制',
  'panel.copied': '已复制',
  'panel.copyFailed': '复制失败，请手动选择文本复制。',
  'panel.reload': '重新加载配置',
  'panel.reloading': '正在重新加载…',
  'panel.profile': '当前配置',
  'panel.kaomojiCount': '{count} 个颜文字',
  'panel.cadence': '每 {every} 个猫语 token 出现 1 个颜文字',
  'panel.noProfile': '尚未加载颜文字配置。',
  'panel.hint': '把颜文字加入 kaomoji.json 的 kaomoji 数组并保存，插件会自动重新加载；修改后会保留旧配置快照，方便还原之前复制出去的猫语。',
  'panel.encodeTitle': '原文 → 猫语',
  'panel.decodeTitle': '猫语 → 原文',
  'panel.encodeHint': '代码围栏（```）内的内容保留原文，其余按行变成猫语。',
  'panel.decodeHint': '粘贴“复制猫语”得到的文本，或本面板编码出的文本；代码块会原样保留。',
  'panel.encodePlaceholder': '输入要变成猫语的文字…',
  'panel.decodePlaceholder': '粘贴猫语…',
  'panel.encode': '变成猫语',
  'panel.decode': '还原原文',
  'panel.decoding': '还原中…',
  'panel.emptyEncode': '请先输入要编码的文字。',
  'panel.emptyDecode': '请先粘贴要解码的猫语。',
  'panel.profileUnavailable': '颜文字配置尚未加载，请稍后再试。',
  'panel.error': '出错了',
  'panel.profileError': '配置文件有误：',
  'panel.stateError': '开关状态保存失败：',
  'panel.decodeFailed': '解码失败：',
  'panel.linePrefix': '第 {line} 行：',
  'panel.footnote': '只改变当前会话的回答显示，不改写会话原文；开关按会话保存在插件数据目录。',
  'assistant.copyMeow': '复制猫语',
  'assistant.copiedMeow': '已复制猫语',
  'assistant.copyMeowFailed': '复制猫语失败',
  'assistant.stopped': '已停止',
  'assistant.image': '回答中的图片',
  'assistant.imageLoading': '图片加载中…',
  'assistant.imageUnavailable': '图片不可用',
  'assistant.catAfterFinish': '生成完成后会自动变成喵语…',
  'assistant.catUnavailable': '猫语编码失败，已显示原文。',
}

const enLocale = {
  'toggle.label': 'Meow',
  'toggle.ariaOn': 'Meow mode is on, click to turn it off',
  'toggle.ariaOff': 'Meow mode is off, click to turn it on',
  'toggle.title': 'Show this session’s replies as cat language; remembered per session.',
  'toggle.busy': 'Saving the switch…',
  'toggle.profileLoading': 'Loading the kaomoji profile…',
  'toggle.profileUnavailable': 'Kaomoji profile unavailable',
  'panel.button': 'Tools',
  'panel.open': 'Open the meow encode/decode panel',
  'panel.title': 'Meow encode and decode',
  'panel.close': 'Close',
  'panel.dataFile': 'Kaomoji data file',
  'panel.copyPath': 'Copy path',
  'panel.copy': 'Copy',
  'panel.copied': 'Copied',
  'panel.copyFailed': 'Copy failed; select the text and copy it manually.',
  'panel.reload': 'Reload config',
  'panel.reloading': 'Reloading…',
  'panel.profile': 'Current profile',
  'panel.kaomojiCount': '{count} kaomoji',
  'panel.cadence': '1 kaomoji every {every} cat tokens',
  'panel.noProfile': 'The kaomoji profile has not loaded yet.',
  'panel.hint': 'Add kaomoji to the kaomoji array in kaomoji.json and save; the plugin reloads automatically and keeps old snapshots so previously copied cat text can still be decoded.',
  'panel.encodeTitle': 'Text → meow',
  'panel.decodeTitle': 'Meow → text',
  'panel.encodeHint': 'Fenced code blocks stay verbatim; other lines become cat language.',
  'panel.decodeHint': 'Paste text from “Copy meow” or from this panel; code blocks are preserved.',
  'panel.encodePlaceholder': 'Type text to turn into meow…',
  'panel.decodePlaceholder': 'Paste meow…',
  'panel.encode': 'Encode',
  'panel.decode': 'Decode',
  'panel.decoding': 'Decoding…',
  'panel.emptyEncode': 'Enter some text to encode first.',
  'panel.emptyDecode': 'Paste some meow to decode first.',
  'panel.profileUnavailable': 'The kaomoji profile is not loaded yet; try again shortly.',
  'panel.error': 'Something went wrong',
  'panel.profileError': 'Config error: ',
  'panel.stateError': 'Could not save the switch: ',
  'panel.decodeFailed': 'Decode failed: ',
  'panel.linePrefix': 'Line {line}: ',
  'panel.footnote': 'Display only: the session keeps its original text. Switch state is saved per session in the plugin data directory.',
  'assistant.copyMeow': 'Copy meow',
  'assistant.copiedMeow': 'Copied meow',
  'assistant.copyMeowFailed': 'Could not copy meow',
  'assistant.stopped': 'Stopped',
  'assistant.image': 'Image in the reply',
  'assistant.imageLoading': 'Loading image…',
  'assistant.imageUnavailable': 'Image unavailable',
  'assistant.catAfterFinish': 'This will become meow when generation finishes…',
  'assistant.catUnavailable': 'Meow encoding failed; showing the original text.',
}

const LOCALES = { zh: zhLocale, en: enLocale, ja: enLocale, es: enLocale, fr: enLocale, de: enLocale, ru: enLocale, pt: enLocale }

// ── client store ────────────────────────────────────────────────────────────

const EMPTY_MAP = Object.freeze({})
const INITIAL_STATE = {
  ready: false,
  profile: null,
  profileError: null,
  profileReloading: false,
  dataFile: '',
  dataDir: '',
  enabled: EMPTY_MAP,
  pending: EMPTY_MAP,
  stateError: null,
  activeSessionId: null,
  panelOpen: false,
}

let meowState = INITIAL_STATE
const meowListeners = new Set()
const profileCache = new Map()
let profileRefreshInFlight = null
const mountedHeaderSessions = []
let awaitingMainHeader = true

function useMeowState() {
  return React.useSyncExternalStore(subscribeMeow, getMeowState, getMeowState)
}

function getMeowState() {
  return meowState
}

function subscribeMeow(listener) {
  meowListeners.add(listener)
  return () => { meowListeners.delete(listener) }
}

function notifyMeow() {
  for (const listener of [...meowListeners]) {
    try {
      listener()
    } catch (error) {
      console.error('meow-language: store listener failed', error)
    }
  }
}

function patchMeow(patch) {
  let changed = false
  for (const key of Object.keys(patch)) {
    if (!Object.is(meowState[key], patch[key])) {
      changed = true
      break
    }
  }
  if (!changed) return
  meowState = { ...meowState, ...patch }
  notifyMeow()
}

function withoutKey(map, key) {
  if (!(key in map)) return map
  const next = { ...map }
  delete next[key]
  return next
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function shouldOverrideAssistant() {
  const current = meowState.activeSessionId
  return current !== null
    && meowState.enabled[current] === true
    && meowState.profile !== null
}

// ── Host API ────────────────────────────────────────────────────────────────

async function apiRequest(path, options = {}) {
  const hasBody = options.body !== undefined
  let response
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      credentials: 'same-origin',
      ...options,
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
    })
  } catch (error) {
    throw new Error(`无法连接 Host：${errorMessage(error)}`)
  }
  let data = null
  try {
    data = await response.json()
  } catch {
    // A non-JSON error body is still reported through the HTTP status.
  }
  if (!response.ok) {
    const message = data !== null && typeof data === 'object' && typeof data.error === 'string'
      ? data.error
      : `请求失败（HTTP ${response.status}）`
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}

async function refreshProfile(manual = false) {
  if (manual) patchMeow({ profileReloading: true })
  if (profileRefreshInFlight !== null) {
    try {
      await profileRefreshInFlight
    } finally {
      if (manual) patchMeow({ profileReloading: false })
    }
    return
  }
  profileRefreshInFlight = (async () => {
    try {
      const data = await apiRequest('/profile')
      const profile = data !== null && typeof data === 'object' ? data.profile ?? null : null
      const nextError = data !== null && typeof data === 'object' && typeof data.error === 'string' ? data.error : null
      if (profile !== null) profileCache.set(profile.id, profile)
      const patch = {}
      if (profile !== meowState.profile) {
        if (profile === null) {
          if (meowState.profile !== null) patch.profile = null
        } else if (meowState.profile === null || meowState.profile.id !== profile.id) {
          patch.profile = profile
        }
      }
      if (meowState.profileError !== nextError) patch.profileError = nextError
      const dataFile = data !== null && typeof data === 'object' && typeof data.dataFile === 'string' ? data.dataFile : meowState.dataFile
      const dataDir = data !== null && typeof data === 'object' && typeof data.dataDir === 'string' ? data.dataDir : meowState.dataDir
      if (dataFile !== meowState.dataFile) patch.dataFile = dataFile
      if (dataDir !== meowState.dataDir) patch.dataDir = dataDir
      patchMeow(patch)
    } catch (error) {
      patchMeow({ profileError: errorMessage(error) })
    }
  })()
  try {
    await profileRefreshInFlight
  } finally {
    profileRefreshInFlight = null
    if (manual) patchMeow({ profileReloading: false })
  }
}

async function loadState() {
  try {
    const data = await apiRequest('/state')
    const sessions = data !== null && typeof data === 'object' && data.sessions !== null && typeof data.sessions === 'object' ? data.sessions : {}
    const enabled = {}
    for (const [sessionId, value] of Object.entries(sessions)) {
      if (value === true) enabled[sessionId] = true
    }
    const stateError = data !== null && typeof data === 'object' && typeof data.error === 'string' ? data.error : null
    patchMeow({ enabled, stateError })
  } catch (error) {
    patchMeow({ stateError: errorMessage(error) })
  }
}

async function bootstrap() {
  const stateTask = loadState().finally(() => patchMeow({ ready: true }))
  const profileTask = refreshProfile(false)
  await Promise.allSettled([stateTask, profileTask])
}

async function setSessionMode(sessionId, enabled) {
  if (meowState.pending[sessionId] === true) return
  if ((meowState.enabled[sessionId] === true) === enabled) return
  const wasEnabled = meowState.enabled[sessionId] === true
  const nextEnabled = { ...meowState.enabled }
  if (enabled) nextEnabled[sessionId] = true
  else delete nextEnabled[sessionId]
  patchMeow({ enabled: nextEnabled, pending: { ...meowState.pending, [sessionId]: true }, stateError: null })
  try {
    const data = await apiRequest('/state', { method: 'POST', body: { sessionId, enabled } })
    const confirmed = {}
    if (data !== null && typeof data === 'object' && data.sessions !== null && typeof data.sessions === 'object') {
      for (const [id, value] of Object.entries(data.sessions)) {
        if (value === true) confirmed[id] = true
      }
    } else {
      Object.assign(confirmed, meowState.enabled)
    }
    // Keep other in-flight optimistic toggles while adopting the Host's map.
    for (const id of Object.keys(meowState.pending)) {
      if (id === sessionId) continue
      if (meowState.enabled[id] === true) confirmed[id] = true
      else delete confirmed[id]
    }
    if (enabled) confirmed[sessionId] = true
    else delete confirmed[sessionId]
    patchMeow({ enabled: confirmed, pending: withoutKey(meowState.pending, sessionId), stateError: null })
  } catch (error) {
    const reverted = { ...meowState.enabled }
    if (wasEnabled) reverted[sessionId] = true
    else delete reverted[sessionId]
    patchMeow({ enabled: reverted, pending: withoutKey(meowState.pending, sessionId), stateError: errorMessage(error) })
  }
}

async function profileForId(id) {
  if (meowState.profile !== null && meowState.profile.id === id) return meowState.profile
  if (profileCache.has(id)) return profileCache.get(id)
  const data = await apiRequest(`/profile?id=${encodeURIComponent(id)}`)
  if (data === null || typeof data !== 'object' || data.profile === null || typeof data.profile !== 'object') {
    throw new Error(data !== null && typeof data === 'object' && typeof data.error === 'string' ? data.error : '找不到这段猫语对应的颜文字配置。')
  }
  profileCache.set(id, data.profile)
  return data.profile
}

async function decodeCatText(text) {
  const ids = collectProfileIds(text)
  const profiles = new Map()
  for (const id of ids) profiles.set(id, await profileForId(id))
  return decodeMixed(text, id => profiles.get(id))
}

function reportActiveSession(sessionId) {
  mountedHeaderSessions.push(sessionId)
  const current = meowState.activeSessionId
  // A side Chat may mount its own header after the main one. Keep the current
  // main session unless that header has just gone away; this avoids a side
  // header stealing the inline renderer while the main session is open.
  if (awaitingMainHeader || current === null || !mountedHeaderSessions.includes(current)) {
    awaitingMainHeader = false
    if (current !== sessionId) patchMeow({ activeSessionId: sessionId })
  }
}

function clearActiveSession(sessionId) {
  const index = mountedHeaderSessions.lastIndexOf(sessionId)
  if (index !== -1) mountedHeaderSessions.splice(index, 1)
  if (meowState.activeSessionId !== sessionId) return
  if (mountedHeaderSessions.includes(sessionId)) return
  awaitingMainHeader = true
  const fallback = mountedHeaderSessions.length > 0 ? mountedHeaderSessions[mountedHeaderSessions.length - 1] : null
  patchMeow({ activeSessionId: fallback })
}

function openPanel() {
  patchMeow({ panelOpen: true })
  void refreshProfile(false)
}

function closePanel() {
  patchMeow({ panelOpen: false })
}

// ── shared helpers ──────────────────────────────────────────────────────────

const h = React.createElement

function replyText(blocks) {
  return (blocks || [])
    .filter(block => block.kind === 'text')
    .map(block => block.text)
    .join('\n\n')
}

function findAssistantText(snapshot, messageId) {
  try {
    for (const node of snapshot.nodes.values()) {
      if (node.kind === 'assistant-step' && node.data?.finalNode?.messageId === messageId) {
        return replyText(node.data.blocks)
      }
    }
  } catch {
    // A missing or replaced snapshot simply hides the optional copy action.
  }
  return undefined
}

async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      const written = await Promise.race([
        navigator.clipboard.writeText(text).then(() => true, () => false),
        new Promise((resolve) => { window.setTimeout(() => resolve(false), 600) }),
      ])
      if (written) return true
    }
  } catch {
    // Fall through to the selection-based fallback.
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '0'
    area.style.left = '-9999px'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.focus()
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

function decodeErrorText(error, t) {
  if (error !== null && typeof error === 'object') {
    const message = typeof error.message === 'string' ? error.message : t('panel.decodeFailed')
    if (typeof error.line === 'number') return `${t('panel.linePrefix', { line: error.line })}${message}`
    return message
  }
  return t('panel.decodeFailed')
}

// ── icons ───────────────────────────────────────────────────────────────────

function icon(props, children) {
  return h('svg', {
    viewBox: '0 0 20 20',
    width: 16,
    height: 16,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    focusable: 'false',
    className: props.className,
  }, ...children)
}

function IconCat(props) {
  return icon(props, [
    h('path', { key: 'head', d: 'M4.2 7.2 3.5 3.4l3.2 1.9a7.2 7.2 0 0 1 6.6 0l3.2-1.9-.7 3.8a6.4 6.4 0 0 1-2.1 8.5 6.8 6.8 0 0 1-7.4 0 6.4 6.4 0 0 1-2.1-8.5Z' }),
    h('circle', { key: 'eye1', cx: 7.2, cy: 9.7, r: 0.75, fill: 'currentColor', stroke: 'none' }),
    h('circle', { key: 'eye2', cx: 12.8, cy: 9.7, r: 0.75, fill: 'currentColor', stroke: 'none' }),
    h('path', { key: 'mouth', d: 'M8.8 12.3c.7.6 1.7.6 2.4 0' }),
  ])
}

function IconCode(props) {
  return icon(props, [
    h('path', { key: 'left', d: 'M7 5.5 3.5 10 7 14.5' }),
    h('path', { key: 'right', d: 'M13 5.5 16.5 10 13 14.5' }),
    h('path', { key: 'slash', d: 'M11.3 4.2 8.7 15.8' }),
  ])
}

function IconCopy(props) {
  return icon(props, [
    h('rect', { key: 'front', x: 7, y: 7, width: 9, height: 9, rx: 1.5 }),
    h('path', { key: 'back', d: 'M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7' }),
  ])
}

function IconCheck(props) {
  return icon(props, [
    h('path', { key: 'check', d: 'm4 10.5 4 4 8-9' }),
  ])
}

function IconClose(props) {
  return icon(props, [
    h('path', { key: 'close', d: 'm5 5 10 10M15 5 5 15' }),
  ])
}

function IconReload(props) {
  return icon(props, [
    h('path', { key: 'arc', d: 'M16 10a6 6 0 1 1-1.8-4.3' }),
    h('path', { key: 'arrow', d: 'M16 4v4h-4' }),
  ])
}

// ── assistant rendering ─────────────────────────────────────────────────────

function MeowImage({ attachment, loadImage, t }) {
  const [url, setUrl] = React.useState(() => {
    try {
      return typeof loadImage?.peek === 'function' ? loadImage.peek(attachment) ?? null : null
    } catch {
      return null
    }
  })
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => {
    let alive = true
    setFailed(false)
    if (typeof loadImage !== 'function' || attachment === undefined || attachment === null) {
      setFailed(true)
      return () => { alive = false }
    }
    Promise.resolve(loadImage(attachment)).then((nextUrl) => {
      if (alive) setUrl(nextUrl)
    }).catch(() => {
      if (alive) setFailed(true)
    })
    return () => { alive = false }
  }, [attachment, loadImage])
  if (failed) return h('span', { className: 'meow-image-failed' }, t('assistant.imageUnavailable'))
  if (url === null) return h('span', { className: 'meow-image-loading' }, t('assistant.imageLoading'))
  return h('img', {
    className: 'meow-image',
    src: url,
    alt: t('assistant.image'),
    loading: 'lazy',
    onError: () => { setFailed(true) },
  })
}

function MeowAssistantNode({ node, groupPart, sessionId, loadImage, t }) {
  const meow = useMeowState()
  const blocks = node.data?.blocks ?? []
  const status = node.data?.status
  const modeOn = meow.enabled[sessionId] === true
  const profile = meow.profile
  const location = node.location
  const turn = location !== undefined && location !== null && (location.kind === 'turn' || location.kind === 'step')
    ? location.turn
    : undefined
  // An assistant step can settle while its Turn is still running (for example
  // an intermediate progress reply). Only a closed Turn has a final answer.
  const turnClosed = turn === undefined || turn?.status === 'closed'
  const responseText = React.useMemo(() => replyText(blocks), [blocks])
  const images = React.useMemo(() => blocks.filter(block => block.kind === 'image'), [blocks])
  const catEnabled = groupPart !== 'reasoning' && modeOn && profile !== null && status === 'settled' && turnClosed
  const encoded = React.useMemo(() => {
    if (!catEnabled) return { text: responseText, failed: false }
    try {
      return { text: encodeMixed(responseText, profile), failed: false }
    } catch (error) {
      console.error('meow-language: could not encode assistant reply', error)
      return { text: responseText, failed: true }
    }
  }, [catEnabled, profile, responseText])
  // Reasoning stays out of the simplified meow view; switching the mode off
  // restores Chat's own reasoning disclosures without duplicating their DOM.
  if (groupPart === 'reasoning') return null
  const showResponse = encoded.text !== '' || images.length > 0 || status === 'interrupted'
  if (!showResponse) return null
  const parts = []
  if (encoded.text !== '') {
    parts.push(h('div', { key: 'text', className: 'meow-assistant-text', 'data-meow-cat': catEnabled ? 'true' : undefined }, encoded.text))
  }
  if (modeOn && status === 'running' && encoded.text !== '') {
    parts.push(h('div', { key: 'hint', className: 'meow-assistant-hint' }, t('assistant.catAfterFinish')))
  }
  if (status === 'interrupted') {
    parts.push(h('div', { key: 'stopped', className: 'meow-assistant-stopped' }, t('assistant.stopped')))
  }
  if (encoded.failed) {
    parts.push(h('div', { key: 'encodeError', className: 'meow-assistant-hint meow-assistant-warn' }, t('assistant.catUnavailable')))
  }
  if (images.length > 0) {
    parts.push(h('div', { key: 'images', className: 'meow-images' }, images.map((block, index) => h(MeowImage, {
      key: index,
      attachment: block.attachment,
      loadImage,
      t,
    }))))
  }
  return h('div', {
    className: 'meow-assistant',
    'data-meow-mode': modeOn ? 'on' : 'off',
  }, ...parts)
}

// ── header control ──────────────────────────────────────────────────────────

function MeowHeaderControl({ sessionId, t }) {
  const meow = useMeowState()
  const enabled = meow.enabled[sessionId] === true
  const pending = meow.pending[sessionId] === true
  const profileReady = meow.profile !== null
  const errorText = meow.stateError ?? meow.profileError
  const hasError = errorText !== null
  const busy = !meow.ready || pending || !profileReady
  React.useEffect(() => {
    reportActiveSession(sessionId)
    return () => { clearActiveSession(sessionId) }
  }, [sessionId])
  const toggleLabel = !profileReady
    ? (meow.profileError !== null ? t('toggle.profileUnavailable') : t('toggle.profileLoading'))
    : pending ? t('toggle.busy') : enabled ? t('toggle.ariaOn') : t('toggle.ariaOff')
  const toggleTitle = !profileReady
    ? (meow.profileError !== null ? `${t('toggle.profileUnavailable')} ${meow.profileError}` : t('toggle.profileLoading'))
    : pending ? t('toggle.busy')
      : hasError ? `${t('toggle.title')} ${errorText}`
        : t('toggle.title')
  return h('div', { className: 'meow-header-group', 'data-has-error': hasError ? 'true' : undefined },
    h('button', {
      type: 'button',
      role: 'switch',
      'aria-checked': enabled,
      'aria-label': toggleLabel,
      'aria-busy': pending || undefined,
      title: toggleTitle,
      className: 'meow-header-btn meow-header-toggle',
      disabled: busy,
      onClick: () => { void setSessionMode(sessionId, !enabled) },
    },
    h(IconCat, { className: 'meow-header-icon' }),
    h('span', { className: 'meow-header-label' }, t('toggle.label')),
    h('span', { className: 'meow-switch', 'aria-hidden': true }, h('span', { className: 'meow-switch-knob' }))),
    h('button', {
      type: 'button',
      className: 'meow-header-btn meow-header-panel',
      'aria-label': t('panel.open'),
      title: hasError ? `${t('panel.open')} ${errorText}` : t('panel.open'),
      onClick: openPanel,
    },
    h(IconCode, { className: 'meow-header-icon' }),
    h('span', { className: 'meow-header-label' }, t('panel.button'))),
    h('span', { className: 'meow-sr-only', role: 'status', 'aria-live': 'polite' }, errorText ?? ''))
}

// ── per-message copy action ─────────────────────────────────────────────────

function MeowCopyAction(props) {
  const meow = useMeowState()
  if (meow.enabled[props.sessionId] !== true || meow.profile === null || typeof props.useChat !== 'function') return null
  return h(MeowCopyActionInner, props)
}

function MeowCopyActionInner({ sessionId, messageId, t, useChat }) {
  const meow = useMeowState()
  const text = useChat(snapshot => findAssistantText(snapshot, messageId))
  const [copied, setCopied] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [copying, setCopying] = React.useState(false)
  const timer = React.useRef(null)
  React.useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])
  const enabled = meow.enabled[sessionId] === true
  const profile = meow.profile
  if (!enabled || profile === null || typeof text !== 'string' || text === '') return null
  const label = copied ? t('assistant.copiedMeow') : failed ? t('assistant.copyMeowFailed') : t('assistant.copyMeow')
  const onClick = async () => {
    if (copying) return
    setCopying(true)
    let meowText
    try {
      meowText = encodeMixed(text, profile)
    } catch (error) {
      console.error('meow-language: could not encode copy text', error)
      setCopying(false)
      setFailed(true)
      return
    }
    const ok = await copyText(meowText)
    setCopying(false)
    setCopied(ok)
    setFailed(!ok)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      timer.current = null
      setCopied(false)
      setFailed(false)
    }, 2200)
  }
  return h(React.Fragment, null,
    h('button', {
      type: 'button',
      className: 'meow-action-btn',
      'aria-label': label,
      title: label,
      'data-copied': copied ? 'true' : undefined,
      'data-failed': failed ? 'true' : undefined,
      'data-action-ongoing': copying ? 'true' : undefined,
      disabled: copying || undefined,
      onClick,
    }, h(copied ? IconCheck : IconCopy), h('span', { className: 'meow-action-label' }, label)),
    h('span', { className: 'meow-sr-only', role: 'status', 'aria-live': 'polite' },
      copied ? t('assistant.copiedMeow') : failed ? t('assistant.copyMeowFailed') : ''))
}

// ── encode/decode panel ─────────────────────────────────────────────────────

function MeowPanel({ t }) {
  const meow = useMeowState()
  if (!meow.panelOpen) return null
  return h(MeowDialog, { t })
}

function MeowDialog({ t }) {
  const meow = useMeowState()
  const [encodeInput, setEncodeInput] = React.useState('')
  const [encodeOutput, setEncodeOutput] = React.useState('')
  const [encodeError, setEncodeError] = React.useState(null)
  const [decodeInput, setDecodeInput] = React.useState('')
  const [decodeOutput, setDecodeOutput] = React.useState('')
  const [decodeError, setDecodeError] = React.useState(null)
  const [decoding, setDecoding] = React.useState(false)
  const [copiedKey, setCopiedKey] = React.useState(null)
  const [copyError, setCopyError] = React.useState(null)
  const dialogRef = React.useRef(null)
  const copyTimer = React.useRef(null)
  const closeButtonRef = React.useRef(null)

  React.useEffect(() => {
    const previous = document.activeElement
    const timer = window.setTimeout(() => {
      if (dialogRef.current !== null) dialogRef.current.focus()
    }, 0)
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePanel()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      if (previous !== null && typeof previous.focus === 'function') {
        try { previous.focus() } catch { /* Focus restoration is best-effort. */ }
      }
    }
  }, [])

  React.useEffect(() => () => {
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
  }, [])

  const flashCopied = (key) => {
    setCopiedKey(key)
    setCopyError(null)
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => {
      copyTimer.current = null
      setCopiedKey(null)
    }, 2200)
  }

  const handleCopy = async (key, text) => {
    if (text === '') return
    const ok = await copyText(text)
    if (ok) flashCopied(key)
    else setCopyError(t('panel.copyFailed'))
  }

  const handleEncode = () => {
    setEncodeError(null)
    if (encodeInput.length === 0) {
      setEncodeError(t('panel.emptyEncode'))
      return
    }
    if (meow.profile === null) {
      setEncodeError(t('panel.profileUnavailable'))
      return
    }
    try {
      setEncodeOutput(encodeMixed(encodeInput, meow.profile))
    } catch (error) {
      setEncodeOutput('')
      setEncodeError(errorMessage(error))
    }
  }

  const handleDecode = async () => {
    setDecodeError(null)
    if (decodeInput.length === 0) {
      setDecodeError(t('panel.emptyDecode'))
      return
    }
    if (decoding) return
    setDecoding(true)
    try {
      const text = await decodeCatText(decodeInput)
      setDecodeOutput(text)
    } catch (error) {
      setDecodeOutput('')
      setDecodeError(decodeErrorText(error, t))
    } finally {
      setDecoding(false)
    }
  }

  const profile = meow.profile
  const profileMeta = profile === null
    ? t('panel.noProfile')
    : `${t('panel.profile')} #${profile.id} · ${t('panel.kaomojiCount', { count: profile.kaomoji.length })} · ${t('panel.cadence', { every: profile.every })}`
  const errorText = copyError
    ?? (meow.profileError !== null ? `${t('panel.profileError')}${meow.profileError}` : null)
    ?? (meow.stateError !== null ? `${t('panel.stateError')}${meow.stateError}` : null)
  const encodeCopied = copiedKey === 'encode'
  const decodeCopied = copiedKey === 'decode'
  const pathCopied = copiedKey === 'path'
  const handleDialogKeyDown = (event) => {
    if (event.key !== 'Tab') return
    const dialog = dialogRef.current
    if (dialog === null) return
    const focusable = Array.from(dialog.querySelectorAll(
      'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    )).filter(element => element.offsetParent !== null)
    if (focusable.length === 0) {
      event.preventDefault()
      return
    }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey) {
      if (document.activeElement === first || !dialog.contains(document.activeElement)) {
        event.preventDefault()
        last.focus()
      }
    } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
      event.preventDefault()
      first.focus()
    }
  }

  return h('div', {
    className: 'meow-overlay',
    onMouseDown: (event) => {
      if (event.target === event.currentTarget) closePanel()
    },
  },
  h('div', {
    ref: dialogRef,
    className: 'meow-dialog',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'meow-language-dialog-title',
    tabIndex: -1,
    onKeyDown: handleDialogKeyDown,
  },
  h('div', { className: 'meow-dialog-head' },
    h('div', { className: 'meow-dialog-titles' },
      h('div', { id: 'meow-language-dialog-title', className: 'meow-dialog-title' }, t('panel.title')),
      h('div', { className: 'meow-dialog-subtitle' }, t('panel.footnote'))),
    h('button', {
      ref: closeButtonRef,
      type: 'button',
      className: 'meow-icon-btn',
      'aria-label': t('panel.close'),
      title: t('panel.close'),
      onClick: closePanel,
    }, h(IconClose))),
  h('div', { className: 'meow-dialog-body' },
    h('span', { className: 'meow-sr-only', role: 'status', 'aria-live': 'polite' },
      copiedKey !== null ? t('panel.copied') : copyError ?? ''),
    h('section', { className: 'meow-config' },
      h('div', { className: 'meow-config-row' },
        h('span', { className: 'meow-config-label' }, t('panel.dataFile')),
        h('code', { className: 'meow-path', title: meow.dataFile || undefined }, meow.dataFile || '—'),
        h('button', {
          type: 'button',
          className: 'meow-button meow-button-subtle',
          disabled: meow.dataFile === '',
          onClick: () => { void handleCopy('path', meow.dataFile) },
        }, pathCopied ? t('panel.copied') : t('panel.copyPath'))),
      h('div', { className: 'meow-config-row' },
        h('span', { className: 'meow-config-meta' }, profileMeta),
        h('button', {
          type: 'button',
          className: 'meow-button meow-button-subtle',
          disabled: meow.profileReloading,
          onClick: () => { void refreshProfile(true) },
        }, h(IconReload, { className: 'meow-button-icon' }), meow.profileReloading ? t('panel.reloading') : t('panel.reload'))),
      h('div', { className: 'meow-hint' }, t('panel.hint')),
      errorText !== null ? h('div', { className: 'meow-error', role: 'alert' }, errorText) : null),
    h('div', { className: 'meow-grid' },
      h('section', { className: 'meow-section' },
        h('div', { className: 'meow-section-head' },
          h('h3', { className: 'meow-section-title' }, t('panel.encodeTitle')),
          h('span', { className: 'meow-section-hint' }, t('panel.encodeHint'))),
        h('textarea', {
          className: 'meow-textarea',
          value: encodeInput,
          rows: 5,
          spellCheck: false,
          'aria-label': t('panel.encodeTitle'),
          placeholder: t('panel.encodePlaceholder'),
          onChange: (event) => { setEncodeInput(event.target.value); setEncodeError(null) },
        }),
        h('div', { className: 'meow-actions' },
          h('button', { type: 'button', className: 'meow-button meow-button-primary', onClick: handleEncode }, t('panel.encode')),
          h('button', {
            type: 'button',
            className: 'meow-button meow-button-subtle',
            disabled: encodeOutput === '',
            onClick: () => { void handleCopy('encode', encodeOutput) },
          }, encodeCopied ? t('panel.copied') : t('panel.copy'))),
        encodeError !== null ? h('div', { className: 'meow-error', role: 'alert' }, encodeError) : null,
        encodeOutput !== '' ? h('textarea', {
          className: 'meow-textarea meow-output',
          value: encodeOutput,
          readOnly: true,
          rows: 7,
          spellCheck: false,
          'aria-label': t('panel.encodeTitle') + ' ' + t('panel.copy'),
          onFocus: (event) => { event.target.select() },
        }) : null),
      h('section', { className: 'meow-section' },
        h('div', { className: 'meow-section-head' },
          h('h3', { className: 'meow-section-title' }, t('panel.decodeTitle')),
          h('span', { className: 'meow-section-hint' }, t('panel.decodeHint'))),
        h('textarea', {
          className: 'meow-textarea',
          value: decodeInput,
          rows: 5,
          spellCheck: false,
          'aria-label': t('panel.decodeTitle'),
          placeholder: t('panel.decodePlaceholder'),
          onChange: (event) => { setDecodeInput(event.target.value); setDecodeError(null) },
        }),
        h('div', { className: 'meow-actions' },
          h('button', {
            type: 'button',
            className: 'meow-button meow-button-primary',
            disabled: decoding,
            onClick: () => { void handleDecode() },
          }, decoding ? t('panel.decoding') : t('panel.decode')),
          h('button', {
            type: 'button',
            className: 'meow-button meow-button-subtle',
            disabled: decodeOutput === '',
            onClick: () => { void handleCopy('decode', decodeOutput) },
          }, decodeCopied ? t('panel.copied') : t('panel.copy'))),
        decodeError !== null ? h('div', { className: 'meow-error', role: 'alert' }, decodeError) : null,
        decodeOutput !== '' ? h('textarea', {
          className: 'meow-textarea meow-output',
          value: decodeOutput,
          readOnly: true,
          rows: 7,
          spellCheck: false,
          'aria-label': t('panel.decodeTitle') + ' ' + t('panel.copy'),
          onFocus: (event) => { event.target.select() },
        }) : null)))))
}

// ── plugin entry ────────────────────────────────────────────────────────────

const inject = ['slots', 'locale']

function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, LOCALES), 'meow-language: locale')
  ctx.effect(() => {
    const style = document.createElement('style')
    style.setAttribute('data-dsh-meow-language', '')
    style.textContent = CSS
    document.head.appendChild(style)
    return () => { style.remove() }
  }, 'meow-language: styles')
  ctx.effect(() => {
    let cancelled = false
    void bootstrap()
    const timer = window.setInterval(() => {
      if (!cancelled && !document.hidden) void refreshProfile(false)
    }, 4000)
    const onFocus = () => { if (!cancelled) void refreshProfile(false) }
    window.addEventListener('focus', onFocus)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, 'meow-language: profile refresh')

  // The two header buttons share one group. The header control also reports
  // which session is the main conversation, which is what lets the inline
  // assistant override remain per-session instead of applying globally.
  ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
    name: 'conversation.session.header.actions',
    id: 'meow-language-controls',
    order: 20,
    locale: NS,
  }, MeowHeaderControl))
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'meow-language-panel',
    order: 80,
    locale: NS,
  }, MeowPanel))
  ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register({
    name: 'conversation.chat.assistant-actions',
    id: 'meow-language-copy',
    order: 0,
    locale: NS,
  }, MeowCopyAction))

  // Register a lower-priority `assistant-step` renderer only while the main
  // session's switch is on and a profile is available. Disposing it lets
  // Chat's own renderer return untouched.
  ctx.effect(() => {
    let stopped = false
    let disposeEntry = null
    let unsubscribe = null
    const sync = () => {
      if (stopped) return
      const should = shouldOverrideAssistant()
      if (should && disposeEntry === null) {
        try {
          disposeEntry = ctx.slots.register({
            name: 'conversation.chat.node',
            key: 'assistant-step',
            priority: -100,
            locale: NS,
          }, MeowAssistantNode)
        } catch (error) {
          console.error('meow-language: could not install the assistant renderer', error)
        }
      } else if (!should && disposeEntry !== null) {
        const dispose = disposeEntry
        disposeEntry = null
        dispose()
      }
    }
    const disposeInject = ctx.slots.inject('conversation.chat.node', () => {
      unsubscribe = subscribeMeow(sync)
      sync()
      return () => {
        if (unsubscribe !== null) {
          unsubscribe()
          unsubscribe = null
        }
        if (disposeEntry !== null) {
          const dispose = disposeEntry
          disposeEntry = null
          dispose()
        }
      }
    })
    return () => {
      stopped = true
      disposeInject()
      if (unsubscribe !== null) {
        unsubscribe()
        unsubscribe = null
      }
      if (disposeEntry !== null) {
        const dispose = disposeEntry
        disposeEntry = null
        dispose()
      }
    }
  }, 'meow-language: assistant override')
}

const CSS = `
.meow-header-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.meow-header-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.26));
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, currentColor);
  font: inherit;
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.meow-header-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--dsw-alias-label-primary, currentColor);
  border-color: var(--dsw-alias-border-l2, var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.4)));
}
.meow-header-btn:focus-visible,
.meow-button:focus-visible,
.meow-icon-btn:focus-visible,
.meow-action-btn:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 1px;
}
.meow-header-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.meow-header-group[data-has-error] .meow-header-panel {
  position: relative;
}
.meow-header-group[data-has-error] .meow-header-panel::after {
  content: '';
  position: absolute;
  top: -2px;
  right: -2px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-error-primary, #e5484d);
}
.meow-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.meow-header-icon {
  width: 14px;
  height: 14px;
  flex: none;
}
.meow-header-label {
  display: inline-block;
  line-height: 1;
}
.meow-switch {
  position: relative;
  display: inline-block;
  width: 20px;
  height: 12px;
  margin-left: 1px;
  border-radius: 999px;
  background: rgba(128, 128, 128, 0.5);
  transition: background-color 120ms ease;
  flex: none;
}
.meow-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 120ms ease;
}
.meow-header-btn[aria-checked="true"] .meow-switch {
  background: #2f7df6;
}
.meow-header-btn[aria-checked="true"] .meow-switch-knob {
  transform: translateX(8px);
}
.meow-assistant {
  min-width: 0;
  color: var(--dsw-alias-label-primary, inherit);
  line-height: 1.75;
  font-size: inherit;
}
.meow-assistant-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.meow-assistant-hint {
  margin-top: 8px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 12px;
  line-height: 1.5;
}
.meow-assistant-warn {
  color: var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-error-primary, inherit));
}
.meow-assistant-stopped {
  display: inline-block;
  margin-top: 8px;
  padding: 1px 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.25));
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 12px;
  line-height: 20px;
}
.meow-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.meow-image {
  display: block;
  max-width: min(320px, 100%);
  max-height: 240px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.25));
}
.meow-image-loading,
.meow-image-failed {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 4px 10px;
  border: 1px dashed var(--dsw-alias-border-l2, var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.35)));
  border-radius: 8px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 12px;
}
.meow-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: auto;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, currentColor));
  cursor: pointer;
  white-space: nowrap;
}
.meow-action-btn svg {
  width: 14px;
  height: 14px;
  flex: none;
}
.meow-action-label {
  font-size: 12px;
  line-height: 1;
}
.meow-action-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--dsw-alias-label-secondary, currentColor);
}
.meow-action-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
.meow-action-btn[data-copied="true"] {
  color: var(--dsw-alias-state-success-primary, var(--dsw-alias-label-secondary, currentColor));
}
.meow-action-btn[data-failed="true"] {
  color: var(--dsw-alias-state-error-primary, currentColor);
}
.meow-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.48);
}
.meow-dialog {
  display: flex;
  flex-direction: column;
  width: min(940px, 100%);
  max-height: min(780px, calc(100vh - 32px));
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.25));
  border-radius: 14px;
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #1c1c1e));
  color: var(--dsw-alias-label-primary, inherit);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35);
  outline: none;
  overflow: hidden;
}
.meow-dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.2));
}
.meow-dialog-titles {
  min-width: 0;
}
.meow-dialog-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
}
.meow-dialog-subtitle {
  margin-top: 4px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 12px;
  line-height: 1.5;
}
.meow-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 6px;
  flex: none;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, currentColor);
  cursor: pointer;
}
.meow-icon-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--dsw-alias-label-primary, currentColor);
}
.meow-icon-btn svg {
  width: 16px;
  height: 16px;
}
.meow-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 18px 18px;
  overflow: auto;
}
.meow-config {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, transparent);
}
.meow-config-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.meow-config-label {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, inherit);
  flex: none;
}
.meow-path {
  flex: 1 1 260px;
  min-width: 0;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-base, transparent);
  color: var(--dsw-alias-label-secondary, inherit);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.meow-config-meta {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.meow-hint {
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 12px;
  line-height: 1.6;
}
.meow-error {
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-state-error-primary, #d9534f);
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d9534f) 10%, transparent);
  color: var(--dsw-alias-state-error-primary, #d9534f);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.meow-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
.meow-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, transparent);
}
.meow-section-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.meow-section-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}
.meow-section-hint {
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, inherit));
  font-size: 11px;
  line-height: 1.5;
}
.meow-textarea {
  display: block;
  width: 100%;
  min-height: 96px;
  padding: 8px 10px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.28));
  border-radius: 8px;
  background: var(--dsw-alias-bg-base, transparent);
  color: var(--dsw-alias-label-primary, inherit);
  font: inherit;
  font-size: 13px;
  line-height: 1.55;
  resize: vertical;
}
.meow-textarea:focus {
  outline: 2px solid #3b82f6;
  outline-offset: -1px;
  border-color: transparent;
}
.meow-output {
  min-height: 112px;
  background: var(--dsw-alias-bg-base, transparent);
}
.meow-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.meow-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 28px;
  padding: 4px 10px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.3));
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary, inherit);
  font: inherit;
  font-size: 12px;
  line-height: 1.2;
  cursor: pointer;
  white-space: nowrap;
}
.meow-button:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
}
.meow-button:disabled {
  opacity: 0.5;
  cursor: default;
}
.meow-button.meow-button-primary {
  border-color: transparent !important;
  background: #2563eb !important;
  color: #fff !important;
}
.meow-button.meow-button-primary:hover:not(:disabled) {
  background: #1d4ed8 !important;
  filter: none;
}
.meow-button-subtle {
  border-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));
  color: var(--dsw-alias-label-secondary, inherit);
}
.meow-button-icon {
  width: 13px;
  height: 13px;
  flex: none;
}
@media (max-width: 760px) {
  .meow-overlay {
    padding: 8px;
  }
  .meow-dialog {
    max-height: calc(100vh - 16px);
    border-radius: 12px;
  }
  .meow-dialog-head {
    padding: 12px 12px 10px;
  }
  .meow-dialog-body {
    padding: 12px;
    gap: 12px;
  }
  .meow-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .meow-header-btn {
    padding: 0 6px;
  }
  .meow-action-label {
    display: none;
  }
  .meow-action-btn {
    width: 28px;
    padding: 6px;
  }
  .meow-textarea {
    font-size: 16px;
  }
  .meow-header-label {
    display: none;
  }
  .meow-header-toggle .meow-header-label {
    display: inline-block;
  }
}
@media (prefers-reduced-motion: reduce) {
  .meow-header-btn,
  .meow-switch,
  .meow-switch-knob {
    transition: none;
  }
}
`

export { inject, apply }
