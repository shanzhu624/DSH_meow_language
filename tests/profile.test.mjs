import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  DEFAULT_KAOMOJI_EVERY,
  MAX_KAOMOJI_COUNT,
  MAX_KAOMOJI_LENGTH,
  MeowProfileError,
  parseKaomojiConfig,
  parseProfileSnapshot,
  profileSnapshot,
} from '../shared/profile.js'

const defaultText = readFileSync(new URL('../kaomoji.default.json', import.meta.url), 'utf8')

test('default data file is valid and uses the default cadence', () => {
  const profile = parseKaomojiConfig(defaultText)
  assert.equal(profile.every, DEFAULT_KAOMOJI_EVERY)
  assert.equal(profile.kaomoji.length, 3)
  assert.match(profile.id, /^[0-9a-f]{8}$/)
  assert.equal(profile.schemaVersion, 1)
})

test('missing kaomojiEvery falls back to 16; cadence range is enforced', () => {
  const profile = parseKaomojiConfig(JSON.stringify({ kaomoji: ['(=^･ω･^=)'] }))
  assert.equal(profile.every, 16)
  for (const every of [2, 16, 64]) {
    assert.equal(parseKaomojiConfig(JSON.stringify({ kaomojiEvery: every, kaomoji: [] })).every, every)
  }
  for (const every of [0, 1, 65, 1.5, '16']) {
    assert.throws(
      () => parseKaomojiConfig(JSON.stringify({ kaomojiEvery: every, kaomoji: [] })),
      error => error instanceof MeowProfileError && error.code === 'INVALID_EVERY',
    )
  }
})

test('malformed configs produce helpful codes', () => {
  const cases = [
    ['{', 'INVALID_JSON'],
    ['[]', 'INVALID_CONFIG'],
    ['null', 'INVALID_CONFIG'],
    ['{}', 'INVALID_KAOMOJI'],
    ['{"kaomoji": "x"}', 'INVALID_KAOMOJI'],
    ['{"kaomoji": [1]}', 'INVALID_KAOMOJI_ENTRY'],
    ['{"kaomoji": [""]}', 'INVALID_KAOMOJI_ENTRY'],
    ['{"kaomoji": ["   "]}', 'INVALID_KAOMOJI_ENTRY'],
    ['{"kaomoji": ["a\\nb"]}', 'INVALID_KAOMOJI_ENTRY'],
    ['{"kaomoji": ["a\\u0000b"]}', 'INVALID_KAOMOJI_ENTRY'],
    ['{"kaomoji": ["a】b"]}', 'INVALID_KAOMOJI_ENTRY'],
    ['{"kaomoji": ["x", "x"]}', 'DUPLICATE_KAOMOJI'],
    ['{"version": 2, "kaomoji": []}', 'UNSUPPORTED_VERSION'],
  ]
  for (const [input, code] of cases) {
    assert.throws(
      () => parseKaomojiConfig(input),
      error => error instanceof MeowProfileError && error.code === code,
      `${input} should fail with ${code}`,
    )
  }
})

test('entry count and length limits are enforced', () => {
  const many = Array.from({ length: MAX_KAOMOJI_COUNT + 1 }, (_, i) => `k${i}`)
  assert.throws(
    () => parseKaomojiConfig(JSON.stringify({ kaomoji: many })),
    error => error instanceof MeowProfileError && error.code === 'TOO_MANY_KAOMOJI',
  )
  const long = 'x'.repeat(MAX_KAOMOJI_LENGTH + 1)
  assert.throws(
    () => parseKaomojiConfig(JSON.stringify({ kaomoji: [long] })),
    error => error instanceof MeowProfileError && error.code === 'INVALID_KAOMOJI_ENTRY',
  )
  const exact = 'x'.repeat(MAX_KAOMOJI_LENGTH)
  assert.equal(parseKaomojiConfig(JSON.stringify({ kaomoji: [exact] })).kaomoji[0], exact)
})

test('snapshots preserve every/kaomoji and reject mismatched fingerprints', () => {
  const profile = parseKaomojiConfig(defaultText)
  const snapshot = profileSnapshot(profile)
  const restored = parseProfileSnapshot(JSON.stringify(snapshot))
  assert.deepEqual(restored, profile)
  const tampered = { ...snapshot, kaomoji: [...snapshot.kaomoji, '(=｀ω´=)'] }
  assert.throws(
    () => parseProfileSnapshot(JSON.stringify(tampered)),
    error => error instanceof MeowProfileError && error.code === 'SNAPSHOT_MISMATCH',
  )
})

test('snapshot with an unsupported codec version is rejected', () => {
  const profile = parseKaomojiConfig(defaultText)
  const snapshot = { ...profileSnapshot(profile), codecVersion: 99 }
  assert.throws(
    () => parseProfileSnapshot(JSON.stringify(snapshot)),
    error => error instanceof MeowProfileError && error.code === 'UNSUPPORTED_VERSION',
  )
})
