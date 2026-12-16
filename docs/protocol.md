# Meow language protocol (v1)

This is a local, reversible encoding for UTF-8 text. It is not a natural-language translation and it is not encryption. The protocol is implemented in `shared/codec.js`; the browser and Node use the same code.

## Vocabulary

`CAT_CHARS` has 32 characters:

```text
喵咪呜噜呼咕嗷唧咿呀哟呢呐嘛咯喽嘟哔噗啾嗡嘤嗯哼吱喳叽嘎嘶哈嘿喔
```

Every ordered pair is one built-in cat token:

```text
token(i) = CAT_CHARS[floor(i / 32)] + CAT_CHARS[i % 32]
```

That gives a fixed vocabulary of `32 * 32 = 1024` tokens, each exactly two UTF-16 code units. A token is identified by its index `0..1023` (10 bits).

The fixed vocabulary is used by the frame header and by all body cat positions. Kaomoji are additional, user-defined tokens with their own marked positions.

## Frames

Each non-empty, non-code line is one independent frame:

```text
header (80 bits) | body (0 or more groups)
```

All numbers are encoded most-significant first.

### Header

The header is eight cat tokens (8 × 10 bits = 80 bits):

| Bits | Field | Meaning |
|---|---|---|
| 16 | magic | `0xCA75` |
| 4 | codec version | currently `1` |
| 32 | profile id | FNV-1a fingerprint of the kaomoji profile |
| 28 | byte length | UTF-8 byte length of the original line (max 268,435,455) |

The profile id is:

```text
FNV-1a-32(UTF-16 code units of JSON.stringify({
  v: 1,
  every: <kaomojiEvery>,
  kaomoji: [<ordered strings>]
}))
```

The 32-bit value is displayed as eight lowercase hex digits. Because the header uses only the fixed vocabulary, a decoder can read the profile id and byte length before it knows which kaomoji list was used.

### Body

Let:

- `K` = number of kaomoji in the profile
- `E` = `kaomojiEvery` (2–64)
- `C` = `E - 1`
- `B` = `1024 ** C` (the base-1024 capacity of the `C` cat positions)

The original line's bytes are prefixed by one sentinel byte `0x01` (so leading zero bytes and the all-zero case survive), interpreted as one big-endian integer, and written as digits in base:

- `M = B * K` when `K > 0`
- `M = B` when `K = 0`

Each base-`M` digit becomes one group:

- `K = 0`: `C` cat tokens. The digit is a base-1024 number with exactly `C` digits.
- `K > 0`: the digit `r` is split as

  ```text
  kaomojiIndex = r mod K
  catValue = floor(r / K)
  ```

  The `catValue` is written as exactly `C` base-1024 digits; each digit becomes a cat token. The group ends with `【` + `kaomoji[kaomojiIndex]` + `】`.

`C` is at least 1. For a 16-token cadence (`kaomojiEvery: 16`), every group has 15 cat tokens and one marked kaomoji. A larger `kaomojiEvery` gives fewer kaomoji; a smaller one gives more.

The sentinel byte and the header length let the decoder distinguish the original byte length from padding and reject corrupt bodies.

### Markers

`【` (U+3010) opens and `】` (U+3011) closes a kaomoji position. Kaomoji entries must not contain `】`, CR, LF, or C0 control characters. `【` is allowed inside a kaomoji because the decoder scans for the first `】`.

Cat tokens contain none of these marker characters.

## Mixed text and code fences

`encodeMixed`/`decodeMixed` operate on text containing newlines:

1. Split on `\n`. A trailing `\r` is ignored only for fence detection, and is preserved in the line.
2. A line opens a code fence when it starts with up to three spaces and at least three backticks or tildes. A backtick fence is not opened when its info string contains another backtick.
3. While inside a fence, a line closes it when it has up to three leading spaces, the same fence character, at least the opening run length, and only spaces/tabs after it.
4. Fence lines and all lines inside a fence are copied verbatim.
5. Empty lines are copied verbatim.
6. Every other line is encoded as one frame.
7. The lines are joined with `\n`.

Decoding applies the same fence classification and decodes every non-code, non-empty line. Errors carry a `line` property (1-based) so the UI can report the offending line. A code fence that is never closed stays verbatim to the end of the text.

This means:

- Code fences (including their backticks/tildes) are readable while meow mode is on.
- Line breaks and blank lines are preserved visually.
- An unclosed fence and a fence-like line are deterministic across encode and decode.

## Errors

`MeowCodecError` has a stable `code`; common codes include:

- `NOT_A_FRAME` — the line is not a meow header
- `BAD_MAGIC`, `UNSUPPORTED_VERSION`
- `INVALID_TOKEN`, `TRUNCATED`
- `INVALID_KAOMOJI_MARKER`, `UNKNOWN_KAOMOJI`, `PROFILE_MISMATCH`, `PROFILE_MISSING`
- `CORRUPT_BODY`, `LINE_TOO_LONG`, `INVALID_TEXT`

The panel shows the message and, where applicable, the line number. Missing profiles can be requested by id from `GET /dsh-meow-language/profile?id=<fingerprint>`; the Host keeps snapshots produced from valid configs.

## Profile lifecycle

The Host reads `kaomoji.json` and validates it with `shared/profile.js`:

```json
{
  "version": 1,
  "kaomojiEvery": 16,
  "kaomoji": ["(=^･ω･^=)", "(｡･ω･｡)ﾉ♡", "ฅ^•ﻌ•^ฅ"]
}
```

On every valid read it computes the profile id and stores:

```text
profiles/<id>.json
```

The snapshot holds `schemaVersion`, `codecVersion`, `every`, `kaomoji`, and `id`. If a later edit changes the list, the old snapshot stays, so old copied cat text can still be decoded as long as the snapshot exists. If the file is invalid, the last valid profile remains active and the error is reported. If no valid profile has ever been loaded, the bundled default is used.

The browser caches the active profile and fetched snapshots in memory. Editing the JSON may make newly encoded/displayed text longer or shorter, but it never changes a Session's stored answer.

## Not included

- No compression (no zstd dictionary / wasm).
- No semantic translation and no audio.
- No encryption or authentication of encoded text.
- No cross-device profile distribution. A recipient needs the same plugin (or a decoder implementation) and the matching snapshot to decode older cat text.
