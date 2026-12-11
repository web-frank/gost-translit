**English** · [Русский](README.ru.md)

# gost-translit

[![CI](https://github.com/web-frank/gost-translit/actions/workflows/ci.yml/badge.svg)](https://github.com/web-frank/gost-translit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Offline Russian Cyrillic transliteration per GOST 7.79-2000 (ISO 9:1995) Systems A and B, reverse transliteration, and URL slugification. Zero runtime dependencies.

<!-- GIF: docs/demo.gif -->

## Install

```sh
npm install gost-translit
```

## Example

```ts
import { translit, detranslit, slugify } from 'gost-translit';

translit('Щёлково');                  // "Shhyolkovo" (System B, default)
translit('Щёлково', { system: 'A' }); // "Ŝëlkovo" (System A / ISO 9)
detranslit('Pod``ezd');               // "Подъезд"
slugify('Подъезд № 5', { maxLength: 20 }); // "podezd-5"
```

## API

| Function | Signature | Description |
| --- | --- | --- |
| `translit` | `(text: string, opts?: TranslitOptions) => string` | Transliterates Cyrillic to Latin (`direction: 'ru-lat'`) or back (`'lat-ru'`) |
| `detranslit` | `(text: string, opts?: DetranslitOptions) => string` | Converts Latin back to Russian Cyrillic under System A or B |
| `slugify` | `(text: string, opts?: SlugifyOptions) => string` | Produces lowercase ASCII URL slugs (`ъ`/`ь` omitted, `й` → `j`, `ы` → `y`, `э` → `e`) |

### Options

| Option | Type | Default | Applies to |
| --- | --- | --- | --- |
| `system` | `'B' \| 'A'` | `'B'` | `translit`, `detranslit` |
| `direction` | `'ru-lat' \| 'lat-ru'` | `'ru-lat'` | `translit` |
| `maxLength` | `number` | `undefined` | `slugify` |

### Case and ambiguity notes

- **ALL-CAPS digraphs/trigraphs (System B):** an uppercase letter produces uppercase sequences (`SHH`, `YO`, `YU`, `YA`, `CZ`) when adjacent to another uppercase letter (`ЩЁЛКОВО` → `SHHYOLKOVO`), and Title Case otherwise (`Щёлково` → `Shhyolkovo`).
- **Context rule for `ц` (System B):** `c` before `i, e, y, j` (`цирк` → `cirk`, `центр` → `centr`), `cz` elsewhere (`царь` → `czar\``, `конец` → `konecz`).
- **Reverse transliteration ambiguities:** System A is strictly 1-to-1 for Russian letters except case of `ъ`/`ь` (both map to `\u02BA`/`\u02B9`). System B uses greedy longest-match (`shh`, `sh`, `ch`, `zh`, `yo`, `yu`, `ya`, `cz`, `y'`, `e'`, `` `` ``, `` ` ``); mixed English/Russian input or unusual sequences like `s`+`h` cannot be disambiguated without a dictionary, and `ъ`/`ь` lose uppercase distinction.

## How this differs from passport and Yandex transliteration

- **Russian international passport (ICAO Doc 9303 based rules):** NOT GOST 7.79-2000. Passports map `щ` → `shch`, `х` → `kh`, `ц` → `ts`, `й` → `i`, `ё` → `e`, `ъ` → `ie`, and omit `ь`. Do not use this library to predict passport spelling.
- **Yandex URL transliteration:** uses simplified web-friendly mappings (`щ` → `shch`, `х` → `kh`, `ц` → `ts`, `й` → `y`, omitting `ъ`/`ь`), whereas `slugify()` here follows GOST 7.79-2000 System B with `ъ`/`ь` omitted and `й` → `j`.

## What it doesn't do

It does not implement passport (ICAO/MVD) transliteration, Ukrainian/Belarusian/Bulgarian/Macedonian Cyrillic extensions (those characters pass through unchanged), phonetic transcription, or dictionary-based disambiguation of English loanwords during `detranslit`.

## Sources

- [GOST 7.79-2000 (ISO 9:1995) — Rules of transliteration of Cyrillic script by Latin alphabet](https://docs.cntd.ru/document/1200026225)
- [ISO 9:1995 — Information and documentation — Transliteration of Cyrillic characters into Latin characters](https://www.iso.org/standard/3589.html)

## Development

```sh
npm ci
npm run typecheck
npm run build
npm test
```

## License

MIT © 2026 Daniel Raskopin.
