import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CAT_TOKEN_COUNT,
  CODEC_VERSION,
  MeowCodecError,
  collectProfileIds,
  decodeLine,
  decodeMixed,
  encodeLine,
  encodeMixed,
  parseHeaderFromLine,
  profileIdFor,
  splitCodeAwareLines,
} from '../shared/codec.js'

const KAOMOJI = ['(=^･ω･^=)', '(｡･ω･｡)ﾉ♡', 'ฅ^•ﻌ•^ฅ', '(๑•̀ㅂ•́)و✧', '(=｀ω´=)']

function profile(every = 16, kaomoji = KAOMOJI) {
  return { every, kaomoji, id: profileIdFor({ every, kaomoji }) }
}

function roundTrip(text, p = profile()) {
  const encoded = encodeMixed(text, p)
  const decoded = decodeMixed(encoded, id => (id === p.id ? p : undefined))
  assert.equal(decoded, text)
  return encoded
}

test('built-in token table is a fixed 1024 two-character vocabulary', () => {
  assert.equal(CAT_TOKEN_COUNT, 1024)
})

test('profile fingerprint is stable and order-sensitive', () => {
  const a = profileIdFor({ every: 16, kaomoji: KAOMOJI })
  const b = profileIdFor({ every: 16, kaomoji: KAOMOJI })
  const c = profileIdFor({ every: 17, kaomoji: KAOMOJI })
  const d = profileIdFor({ every: 16, kaomoji: [...KAOMOJI].reverse() })
  assert.match(a, /^[0-9a-f]{8}$/)
  assert.equal(a, b)
  assert.notEqual(a, c)
  assert.notEqual(a, d)
})

test('line frames round-trip with no kaomoji', () => {
  const p = profile(16, [])
  const text = '没有颜文字的猫语也要能还原。'
  const encoded = roundTrip(text, p)
  assert.doesNotMatch(encoded, /[【】]/)
  assert.equal(parseHeaderFromLine(encoded).profileId, p.id)
})

test('line frames round-trip with one, three, and non-power-of-two kaomoji counts', () => {
  for (const count of [1, 2, 3, 5, 7, 13]) {
    const p = profile(16, KAOMOJI.slice(0, count))
    const encoded = roundTrip('喵语编码测试：' + '一二三四五六七八九十'.repeat(4), p)
    assert.match(encoded, /【/u)
  }
})

test('all allowed cadences round-trip', () => {
  for (const every of [2, 3, 8, 16, 33, 64]) {
    const p = profile(every, KAOMOJI)
    roundTrip('每个间隔都要可逆。Hello 喵 123', p)
  }
})

test('UTF-8, emoji, combining marks, punctuation, and kaomoji-like text survive', () => {
  const p = profile()
  for (const text of [
    '你好，世界！',
    'Hello, meow! 123 ?!',
    '😺🐾🐈‍⬛ emoji 与变体选择符',
    'e\u0301 combining',
    '【】 brackets and \\ backslash and ` ticks',
    '日本語のテスト',
    'a'.repeat(2000),
  ]) roundTrip(text, p)
})

test('multi-line text preserves every newline, blank line, and CRLF', () => {
  const p = profile()
  for (const text of [
    '第一行\n第二行\n第三行',
    '第一段\n\n第二段\n\n\n第三段',
    'trailing newline\n',
    '\nleading blank',
    'carriage\r\nreturn\r\nlines',
    '   ',
  ]) roundTrip(text, p)
})

test('fenced code blocks are preserved verbatim while prose is encoded', () => {
  const p = profile()
  const text = [
    '看这段代码：',
    '',
    '```js',
    'const cat = "喵呜"',
    'console.log(cat)',
    '```',
    '',
    '后面还有一段普通文字。',
  ].join('\n')
  const encoded = roundTrip(text, p)
  assert.match(encoded, /```js\nconst cat = "喵呜"\nconsole\.log\(cat\)\n```/)
  const lines = encoded.split('\n')
  assert.equal(parseHeaderFromLine(lines[0]).profileId, p.id)
  assert.doesNotMatch(lines[0], /看这段代码/)
  assert.equal(lines[2], '```js')
  assert.notEqual(lines[7], '后面还有一段普通文字。')
  assert.equal(parseHeaderFromLine(lines[7]).profileId, p.id)
})

test('fences with tildes, indentation, CRLF, and an unclosed fence are deterministic', () => {
  const p = profile()
  for (const text of [
    '~~~\nraw 喵\n~~~\n后续',
    '  ```\n  code\n  ```\n后续',
    '```\r\ncode\r\n```\r\n后续',
    '```\nunclosed fence\nstill code',
    '```code```\n```\nclosed',
    '```js`not-a-fence\nprose',
  ]) roundTrip(text, p)
  const classified = splitCodeAwareLines('a\n```\nb\n```\nc')
  assert.deepEqual(classified.map(item => item.code), [false, true, true, true, false])
})

test('decoding reports which line is malformed', () => {
  const p = profile()
  const ok = encodeMixed('line one', p)
  const broken = `${ok}\nnot cat language`
  assert.throws(
    () => decodeMixed(broken, id => (id === p.id ? p : undefined)),
    error => error instanceof MeowCodecError && error.code === 'NOT_A_FRAME' && error.line === 2,
  )
})

test('missing or mismatched profiles produce explicit errors', () => {
  const p = profile()
  const encoded = encodeMixed('需要配置', p)
  assert.throws(
    () => decodeMixed(encoded, () => undefined),
    error => error instanceof MeowCodecError && error.code === 'PROFILE_MISSING' && error.profileId === p.id,
  )
  const other = profile(16, ['(=^･ω･^=)'])
  assert.throws(
    () => decodeLine(encoded, other),
    error => error instanceof MeowCodecError && error.code === 'PROFILE_MISMATCH',
  )
})

test('header exposes version, profile id, byte length, and is deterministic', () => {
  const p = profile(16, ['(=^･ω･^=)'])
  const encoded = encodeLine('喵', p)
  const header = parseHeaderFromLine(encoded)
  assert.equal(header.version, CODEC_VERSION)
  assert.equal(header.profileId, p.id)
  assert.equal(header.byteLength, new TextEncoder().encode('喵').length)
  assert.equal(encoded, encodeLine('喵', p))
})

test('collectProfileIds ignores code and empty lines and finds unique ids', () => {
  const p = profile()
  const encoded = encodeMixed('第一行\n\n```\ncode\n```\n第二行', p)
  assert.deepEqual(collectProfileIds(encoded), [p.id])
})

test('lone surrogates are rejected instead of silently replaced', () => {
  const p = profile()
  assert.throws(
    () => encodeMixed('bad \ud800 text', p),
    error => error instanceof MeowCodecError && error.code === 'INVALID_TEXT',
  )
})

test('kaomoji markers do not leak into decoded text', () => {
  const p = profile()
  for (const text of ['【】', 'a【b】c', '】', '【']) roundTrip(text, p)
})

test('large single-line inputs round-trip', () => {
  const p = profile()
  const text = '猫'.repeat(4000) + ' meow '.repeat(200)
  roundTrip(text, p)
})
