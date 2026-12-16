/**
 * Validation and snapshot helpers for the user-editable kaomoji config.
 *
 * `kaomoji.json` is intentionally tiny:
 *
 *   {
 *     "version": 1,
 *     "kaomojiEvery": 16,
 *     "kaomoji": ["(=^･ω･^=)", "ฅ^•ﻌ•^ฅ"]
 *   }
 *
 * `kaomojiEvery` controls how many visible cat tokens sit between two kaomoji
 * positions. A larger number makes kaomoji rarer. The list order is part of the
 * profile fingerprint; to keep old copied cat text decodable after an edit, the
 * Host saves each valid profile under profiles/<fingerprint>.json.
 */

import {
  CODEC_VERSION,
  MARK_CLOSE,
  MAX_KAOMOJI_LENGTH,
  MAX_KAOMOJI_COUNT,
  profileIdFor,
} from './codec.js'

export { MAX_KAOMOJI_COUNT, MAX_KAOMOJI_LENGTH }

export const SCHEMA_VERSION = 1
export const DEFAULT_KAOMOJI_EVERY = 16
export const MIN_KAOMOJI_EVERY = 2
export const MAX_KAOMOJI_EVERY = 64

/** Validation failure with a user-facing Chinese message. */
export class MeowProfileError extends Error {
  /**
   * @param {string} code - stable failure code.
   * @param {string} message - user-facing message.
   */
  constructor(code, message) {
    super(message)
    this.name = 'MeowProfileError'
    this.code = code
  }
}

function fail(code, message) {
  throw new MeowProfileError(code, message)
}

function checkWellFormed(value) {
  if (typeof value.isWellFormed === 'function') return value.isWellFormed()
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(index + 1)
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false
      index += 1
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return false
    }
  }
  return true
}

/**
 * @param {unknown} value - raw kaomojiEvery value.
 * @returns {number} validated cadence.
 */
export function normalizeEvery(value) {
  if (value === undefined || value === null) return DEFAULT_KAOMOJI_EVERY
  if (!Number.isInteger(value) || value < MIN_KAOMOJI_EVERY || value > MAX_KAOMOJI_EVERY) {
    fail('INVALID_EVERY', `kaomojiEvery 必须是 ${MIN_KAOMOJI_EVERY} 到 ${MAX_KAOMOJI_EVERY} 之间的整数。`)
  }
  return value
}

function validateEntries(value) {
  if (!Array.isArray(value)) {
    fail('INVALID_KAOMOJI', '缺少 kaomoji 数组。')
  }
  if (value.length > MAX_KAOMOJI_COUNT) {
    fail('TOO_MANY_KAOMOJI', `颜文字数量不能超过 ${MAX_KAOMOJI_COUNT} 个。`)
  }
  const seen = new Map()
  return value.map((entry, index) => {
    if (typeof entry !== 'string') {
      fail('INVALID_KAOMOJI_ENTRY', `第 ${index + 1} 个颜文字不是字符串。`)
    }
    if (entry.length === 0 || entry.trim().length === 0) {
      fail('INVALID_KAOMOJI_ENTRY', `第 ${index + 1} 个颜文字是空的。`)
    }
    if (entry.length > MAX_KAOMOJI_LENGTH) {
      fail('INVALID_KAOMOJI_ENTRY', `第 ${index + 1} 个颜文字超过 ${MAX_KAOMOJI_LENGTH} 个字符。`)
    }
    if (!checkWellFormed(entry)) {
      fail('INVALID_KAOMOJI_ENTRY', `第 ${index + 1} 个颜文字包含不完整的 Unicode 字符。`)
    }
    if (/[\u0000-\u001f\u007f]/.test(entry) || entry.includes('\n') || entry.includes('\r')) {
      fail('INVALID_KAOMOJI_ENTRY', `第 ${index + 1} 个颜文字不能包含换行或控制字符。`)
    }
    if (entry.includes(MARK_CLOSE)) {
      fail('INVALID_KAOMOJI_ENTRY', `第 ${index + 1} 个颜文字不能包含「${MARK_CLOSE}」。`)
    }
    if (seen.has(entry)) {
      fail('DUPLICATE_KAOMOJI', `第 ${index + 1} 个颜文字与第 ${seen.get(entry) + 1} 个重复。`)
    }
    seen.set(entry, index)
    return entry
  })
}

/**
 * Build a complete profile from the editable JSON content.
 * @param {string} rawText - contents of kaomoji.json.
 * @returns {{schemaVersion: number, codecVersion: number, every: number, kaomoji: string[], id: string}}
 */
export function parseKaomojiConfig(rawText) {
  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch (error) {
    fail('INVALID_JSON', `JSON 解析失败：${error instanceof Error ? error.message : String(error)}`)
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    fail('INVALID_CONFIG', '配置文件顶层必须是一个对象。')
  }
  if (parsed.version !== undefined && parsed.version !== SCHEMA_VERSION) {
    fail('UNSUPPORTED_VERSION', `不支持的配置版本（${String(parsed.version)}）；当前版本为 ${SCHEMA_VERSION}。`)
  }
  const every = normalizeEvery(parsed.kaomojiEvery)
  const kaomoji = validateEntries(parsed.kaomoji)
  return {
    schemaVersion: SCHEMA_VERSION,
    codecVersion: CODEC_VERSION,
    every,
    kaomoji,
    id: profileIdFor({ every, kaomoji }),
  }
}

/**
 * Validate a saved profile snapshot and verify its fingerprint.
 * @param {string} rawText - contents of a profiles/<id>.json file.
 * @returns {{schemaVersion: number, codecVersion: number, every: number, kaomoji: string[], id: string}}
 */
export function parseProfileSnapshot(rawText) {
  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch (error) {
    fail('INVALID_SNAPSHOT', `配置快照解析失败：${error instanceof Error ? error.message : String(error)}`)
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    fail('INVALID_SNAPSHOT', '配置快照必须是一个对象。')
  }
  if (parsed.codecVersion !== undefined && parsed.codecVersion !== CODEC_VERSION) {
    fail('UNSUPPORTED_VERSION', `不支持的喵语版本（${String(parsed.codecVersion)}）。`)
  }
  const every = normalizeEvery(parsed.every)
  const kaomoji = validateEntries(parsed.kaomoji)
  const id = profileIdFor({ every, kaomoji })
  if (typeof parsed.id === 'string' && parsed.id.toLowerCase() !== id) {
    fail('SNAPSHOT_MISMATCH', '配置快照的指纹与内容不一致。')
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    codecVersion: CODEC_VERSION,
    every,
    kaomoji,
    id,
  }
}

/**
 * Serializable snapshot content for a validated profile.
 * @param {{every: number, kaomoji: readonly string[], id: string}} profile - validated profile.
 * @returns {{schemaVersion: number, codecVersion: number, every: number, kaomoji: string[], id: string}}
 */
export function profileSnapshot(profile) {
  return {
    schemaVersion: SCHEMA_VERSION,
    codecVersion: CODEC_VERSION,
    every: profile.every,
    kaomoji: [...profile.kaomoji],
    id: profile.id,
  }
}
