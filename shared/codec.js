/**
 * Reversible meow codec.
 *
 * The format is deliberately self-describing and has no dependencies:
 *
 *   header (8 cat tokens, 80 bits)
 *     magic 16 | codec version 4 | profile id 32 | byte length 28
 *   body (zero or more groups)
 *     if there are kaomoji: C cat tokens + 【kaomoji】 per group
 *     otherwise:            C cat tokens per group
 *
 * A line is encoded independently and preserves code fences by leaving those
 * lines untouched. `encodeMixed` and `decodeMixed` own that line handling.
 * The header uses the fixed built-in token table so it can be parsed before
 * the kaomoji profile is known; the profile id then selects the kaomoji list.
 */

/** Codec wire/header version. Bump when the format or token table changes. */
export const CODEC_VERSION = 1

/** Marker around a kaomoji inside an encoded line. */
export const MARK_OPEN = '【'
export const MARK_CLOSE = '】'

/** 80 bits = 8 cat tokens of 10 bits each. */
const HEADER_TOKENS = 8
const HEADER_BITS = 80
const CAT_BITS = 10
const CAT_RADIX = 1 << CAT_BITS
const HEADER_CHARS = HEADER_TOKENS * 2
const HEADER_MAGIC = 0xca75
const HEADER_VERSION_SHIFT = 60n
const HEADER_PROFILE_SHIFT = 28n
const HEADER_LENGTH_MASK = 0x0fffffffn
const MAX_LINE_BYTES = 0x0fffffff

/** Profile limits shared by validation and documentation. */
export const MAX_KAOMOJI_COUNT = 512
export const MAX_KAOMOJI_LENGTH = 200

/**
 * 32 cat-like characters. Every pair of them is one built-in cat token, so the
 * fixed vocabulary has 32 * 32 = 1024 entries, all exactly two code units wide.
 */
const CAT_CHARS = '喵咪呜噜呼咕嗷唧咿呀哟呢呐嘛咯喽嘟哔噗啾嗡嘤嗯哼吱喳叽嘎嘶哈嘿喔'

const CAT_TOKENS = []
const CAT_TOKEN_INDEX = new Map()
for (let first = 0; first < CAT_CHARS.length; first += 1) {
  for (let second = 0; second < CAT_CHARS.length; second += 1) {
    const token = CAT_CHARS[first] + CAT_CHARS[second]
    CAT_TOKEN_INDEX.set(token, CAT_TOKENS.length)
    CAT_TOKENS.push(token)
  }
}

/** Number of built-in cat tokens. */
export const CAT_TOKEN_COUNT = CAT_TOKENS.length

/** A codec failure with a stable code and optional line/offset details. */
export class MeowCodecError extends Error {
  /**
   * @param {string} code - stable failure code.
   * @param {string} message - human-readable detail.
   * @param {Record<string, unknown>} [details] - line, offset, profileId, etc.
   */
  constructor(code, message, details = {}) {
    super(message)
    this.name = 'MeowCodecError'
    this.code = code
    Object.assign(this, details)
  }
}

function fail(code, message, details) {
  throw new MeowCodecError(code, message, details)
}

function isWellFormedText(value) {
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

function assertProfileShape(profile) {
  if (profile === null || typeof profile !== 'object') {
    fail('INVALID_PROFILE', '颜文字配置无效。')
  }
  const every = profile.every
  if (!Number.isInteger(every) || every < 2 || every > 64) {
    fail('INVALID_PROFILE', '颜文字出现间隔无效。')
  }
  if (!Array.isArray(profile.kaomoji)) {
    fail('INVALID_PROFILE', '颜文字列表无效。')
  }
  for (const entry of profile.kaomoji) {
    if (typeof entry !== 'string' || entry.length === 0) {
      fail('INVALID_PROFILE', '颜文字列表中包含无效条目。')
    }
    if (entry.includes(MARK_CLOSE) || entry.includes('\n') || entry.includes('\r')) {
      fail('INVALID_PROFILE', '颜文字不能包含换行或右括号标记。')
    }
  }
}

function normalizeProfileId(profile) {
  if (typeof profile.id === 'string' && /^[0-9a-f]{8}$/i.test(profile.id)) {
    return profile.id.toLowerCase()
  }
  return profileIdFor(profile)
}

/**
 * Compute a short stable profile fingerprint from the kaomoji list and cadence.
 * FNV-1a over UTF-16 code units is deterministic in Node and browsers.
 * @param {{every: number, kaomoji: readonly string[]}} profile - profile fields.
 * @returns {string} eight lowercase hex digits.
 */
export function profileIdFor(profile) {
  const canonical = JSON.stringify({
    v: CODEC_VERSION,
    every: Number(profile.every),
    kaomoji: Array.isArray(profile.kaomoji) ? profile.kaomoji : [],
  })
  let hash = 0x811c9dc5
  for (let index = 0; index < canonical.length; index += 1) {
    hash ^= canonical.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, '0')
}

function profileIdNumber(id) {
  if (typeof id !== 'string' || !/^[0-9a-f]{8}$/i.test(id)) {
    fail('INVALID_PROFILE_ID', '颜文字配置指纹无效。')
  }
  return Number.parseInt(id, 16) >>> 0
}

function headerFromNumber(profileId, byteLength, version = CODEC_VERSION) {
  const numericProfile = profileIdNumber(profileId)
  if (!Number.isInteger(byteLength) || byteLength < 0 || byteLength > MAX_LINE_BYTES) {
    fail('LINE_TOO_LONG', '单行内容过长，无法编码。')
  }
  const value = (BigInt(HEADER_MAGIC) << 64n)
    | (BigInt(version) << HEADER_VERSION_SHIFT)
    | (BigInt(numericProfile) << HEADER_PROFILE_SHIFT)
    | BigInt(byteLength)
  let text = ''
  for (let index = HEADER_TOKENS - 1; index >= 0; index -= 1) {
    const digit = Number((value >> BigInt(index * CAT_BITS)) & BigInt(CAT_RADIX - 1))
    text += CAT_TOKENS[digit]
  }
  return text
}

function readCatTokenAt(line, offset) {
  if (offset + 2 > line.length) {
    fail('TRUNCATED', '猫语内容不完整。', { offset })
  }
  const token = line.slice(offset, offset + 2)
  const digit = CAT_TOKEN_INDEX.get(token)
  if (digit === undefined) {
    fail('INVALID_TOKEN', '猫语内容中包含无法识别的音节。', { offset })
  }
  return digit
}

/**
 * Parse a frame header without knowing the kaomoji profile.
 * @param {string} line - one encoded non-code line.
 * @returns {{version: number, profileId: string, byteLength: number, offset: number}}
 */
export function parseHeaderFromLine(line) {
  if (typeof line !== 'string' || line.length < HEADER_CHARS) {
    fail('NOT_A_FRAME', '这不是有效的喵语。')
  }
  let value = 0n
  try {
    for (let index = 0; index < HEADER_TOKENS; index += 1) {
      const digit = readCatTokenAt(line, index * 2)
      value = (value << BigInt(CAT_BITS)) | BigInt(digit)
    }
  } catch {
    fail('NOT_A_FRAME', '这不是有效的喵语。')
  }
  const magic = Number((value >> 64n) & 0xffffn)
  const version = Number((value >> HEADER_VERSION_SHIFT) & 0xfn)
  const profileId = ((value >> HEADER_PROFILE_SHIFT) & 0xffffffffn).toString(16).padStart(8, '0')
  const byteLength = Number(value & HEADER_LENGTH_MASK)
  if (magic !== HEADER_MAGIC) {
    fail('BAD_MAGIC', '这不是有效的喵语。')
  }
  if (version !== CODEC_VERSION) {
    fail('UNSUPPORTED_VERSION', `不支持的喵语版本（${version}）。`)
  }
  if (value >= (1n << BigInt(HEADER_BITS))) {
    fail('NOT_A_FRAME', '这不是有效的喵语。')
  }
  return { version, profileId, byteLength, offset: HEADER_CHARS }
}

function bytesToBigInt(bytes) {
  let hex = ''
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0')
  return BigInt(`0x01${hex}`)
}

function bigIntToBytes(value, expectedLength) {
  let hex = value.toString(16)
  if (hex.length % 2 === 1) hex = `0${hex}`
  const length = hex.length / 2
  if (length !== expectedLength + 1) {
    fail('CORRUPT_BODY', '猫语正文长度与头部不一致。')
  }
  const bytes = new Uint8Array(length)
  for (let index = 0; index < length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16)
  }
  if (bytes[0] !== 1) {
    fail('CORRUPT_BODY', '猫语正文校验失败。')
  }
  return bytes.subarray(1)
}

/**
 * Encode one line of text as a standalone cat-language frame.
 * @param {string} line - text without the separating newline.
 * @param {{every: number, kaomoji: readonly string[], id?: string}} profile - active profile.
 * @returns {string} cat tokens with optional marked kaomoji.
 */
export function encodeLine(line, profile) {
  if (typeof line !== 'string') fail('INVALID_TEXT', '只能编码文本。')
  if (line.length === 0) return ''
  if (!isWellFormedText(line)) {
    fail('INVALID_TEXT', '文本包含不完整的 Unicode 字符，无法无损编码。')
  }
  assertProfileShape(profile)
  const every = profile.every
  const kaomoji = profile.kaomoji
  const profileId = normalizeProfileId(profile)
  const bytes = new TextEncoder().encode(line)
  if (bytes.length > MAX_LINE_BYTES) {
    fail('LINE_TOO_LONG', '单行内容过长，无法编码。')
  }
  const header = headerFromNumber(profileId, bytes.length)
  const catPerGroup = every - 1
  const groupBase = CAT_RADIX ** catPerGroup
  const count = kaomoji.length
  const radix = count > 0 ? BigInt(groupBase) * BigInt(count) : BigInt(groupBase)
  let value = bytesToBigInt(bytes)
  const groups = []
  while (value > 0n) {
    groups.push(value % radix)
    value /= radix
  }
  groups.reverse()
  let body = ''
  for (const group of groups) {
    let catValue = group
    let kaomojiIndex = -1
    if (count > 0) {
      kaomojiIndex = Number(group % BigInt(count))
      catValue = group / BigInt(count)
    }
    const digits = new Array(catPerGroup)
    for (let index = catPerGroup - 1; index >= 0; index -= 1) {
      digits[index] = Number(catValue % BigInt(CAT_RADIX))
      catValue /= BigInt(CAT_RADIX)
    }
    for (const digit of digits) body += CAT_TOKENS[digit]
    if (count > 0) {
      body += `${MARK_OPEN}${kaomoji[kaomojiIndex]}${MARK_CLOSE}`
    }
  }
  return header + body
}

/**
 * Decode one complete cat-language frame. The profile must match the header.
 * @param {string} line - one encoded line.
 * @param {{every: number, kaomoji: readonly string[], id?: string}} profile - profile named by the header.
 * @returns {string} original line text.
 */
export function decodeLine(line, profile) {
  if (typeof line !== 'string' || line.length === 0) return ''
  if (!isWellFormedText(line)) {
    fail('INVALID_TEXT', '猫语内容包含不完整的 Unicode 字符。')
  }
  assertProfileShape(profile)
  const header = parseHeaderFromLine(line)
  const expectedId = normalizeProfileId(profile)
  if (header.profileId !== expectedId) {
    fail('PROFILE_MISMATCH', '这段猫语需要另一份颜文字配置。', { profileId: header.profileId })
  }
  const every = profile.every
  const kaomoji = profile.kaomoji
  const catPerGroup = every - 1
  const groupBase = CAT_RADIX ** catPerGroup
  const count = kaomoji.length
  const radix = count > 0 ? BigInt(groupBase) * BigInt(count) : BigInt(groupBase)
  let offset = header.offset
  let value = 0n
  let groups = 0
  if (count === 0) {
    const groupChars = catPerGroup * 2
    if ((line.length - offset) % groupChars !== 0) {
      fail('TRUNCATED', '猫语正文不完整。', { offset })
    }
    while (offset < line.length) {
      let groupValue = 0n
      for (let index = 0; index < catPerGroup; index += 1) {
        const digit = readCatTokenAt(line, offset)
        offset += 2
        groupValue = groupValue * BigInt(CAT_RADIX) + BigInt(digit)
      }
      value = value * radix + groupValue
      groups += 1
    }
  } else {
    while (offset < line.length) {
      let catValue = 0n
      for (let index = 0; index < catPerGroup; index += 1) {
        const digit = readCatTokenAt(line, offset)
        offset += 2
        catValue = catValue * BigInt(CAT_RADIX) + BigInt(digit)
      }
      if (line[offset] !== MARK_OPEN) {
        fail('INVALID_KAOMOJI_MARKER', '猫语中的颜文字标记缺失。', { offset })
      }
      const end = line.indexOf(MARK_CLOSE, offset + 1)
      if (end === -1) {
        fail('INVALID_KAOMOJI_MARKER', '猫语中的颜文字标记不完整。', { offset })
      }
      const kaomojiText = line.slice(offset + 1, end)
      const kaomojiIndex = kaomoji.indexOf(kaomojiText)
      if (kaomojiIndex === -1) {
        fail(
          'UNKNOWN_KAOMOJI',
          `这段猫语使用了一个当前配置里没有的颜文字：${kaomojiText}`,
          { offset, profileId: expectedId },
        )
      }
      value = value * radix + (catValue * BigInt(count) + BigInt(kaomojiIndex))
      groups += 1
      offset = end + 1
    }
  }
  if (groups === 0) {
    fail('CORRUPT_BODY', '猫语正文为空。')
  }
  const bytes = bigIntToBytes(value, header.byteLength)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    fail('CORRUPT_BODY', '猫语正文不是有效的 UTF-8 文本。')
  }
}

/**
 * Split text into lines while marking fenced code lines. Fences are recognized
 * with a deliberately small, deterministic Markdown subset so encode and decode
 * always make the same choice. Fence lines and their content stay untouched.
 * @param {string} text - mixed text.
 * @returns {{line: string, code: boolean}[]} lines in source order.
 */
export function splitCodeAwareLines(text) {
  if (typeof text !== 'string') fail('INVALID_TEXT', '只能处理文本。')
  const lines = text.split('\n')
  const out = []
  let fence = null
  for (const line of lines) {
    const bare = line.endsWith('\r') ? line.slice(0, -1) : line
    if (fence !== null) {
      out.push({ line, code: true })
      const closing = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(bare)
      if (closing !== null && closing[1][0] === fence.char && closing[1].length >= fence.length) {
        fence = null
      }
      continue
    }
    const opening = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(bare)
    if (opening !== null && !(opening[1][0] === '`' && opening[2].includes('`'))) {
      fence = { char: opening[1][0], length: opening[1].length }
      out.push({ line, code: true })
      continue
    }
    out.push({ line, code: false })
  }
  return out
}

/**
 * Encode multi-line text. Non-code, non-empty lines become cat frames; fenced
 * code lines and empty lines are preserved so the round-trip is exact and code
 * stays readable. Newlines are preserved as line separators.
 * @param {string} text - original text.
 * @param {{every: number, kaomoji: readonly string[], id?: string}} profile - active profile.
 * @returns {string} mixed cat text.
 */
export function encodeMixed(text, profile) {
  if (typeof text !== 'string') fail('INVALID_TEXT', '只能编码文本。')
  if (!isWellFormedText(text)) {
    fail('INVALID_TEXT', '文本包含不完整的 Unicode 字符，无法无损编码。')
  }
  return splitCodeAwareLines(text).map(({ line, code }) => (
    code || line === '' ? line : encodeLine(line, profile)
  )).join('\n')
}

/**
 * Collect the profile ids needed to decode the cat frames in mixed text.
 * Code and empty lines are ignored; malformed frames are left for decodeMixed
 * to report with their line number.
 * @param {string} text - mixed cat text.
 * @returns {string[]} unique profile ids in first-seen order.
 */
export function collectProfileIds(text) {
  const ids = []
  const seen = new Set()
  for (const { line, code } of splitCodeAwareLines(text)) {
    if (code || line === '') continue
    try {
      const header = parseHeaderFromLine(line)
      if (!seen.has(header.profileId)) {
        seen.add(header.profileId)
        ids.push(header.profileId)
      }
    } catch {
      // decodeMixed reports malformed frames with line context.
    }
  }
  return ids
}

/**
 * Decode multi-line mixed cat text back to the original text.
 * @param {string} text - mixed cat text.
 * @param {(profileId: string) => object | undefined} lookup - profile resolver.
 * @returns {string} original text.
 */
export function decodeMixed(text, lookup) {
  if (typeof text !== 'string') fail('INVALID_TEXT', '只能解码文本。')
  const lines = splitCodeAwareLines(text)
  const decoded = []
  for (let index = 0; index < lines.length; index += 1) {
    const { line, code } = lines[index]
    if (code || line === '') {
      decoded.push(line)
      continue
    }
    try {
      const header = parseHeaderFromLine(line)
      const profile = lookup(header.profileId)
      if (profile === undefined || profile === null) {
        fail('PROFILE_MISSING', `找不到这段猫语对应的颜文字配置（${header.profileId}）。`, {
          profileId: header.profileId,
        })
      }
      decoded.push(decodeLine(line, profile))
    } catch (error) {
      if (error instanceof MeowCodecError) {
        if (error.line === undefined) error.line = index + 1
        throw error
      }
      throw error
    }
  }
  return decoded.join('\n')
}
