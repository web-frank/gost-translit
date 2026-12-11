export type TranslitSystem = 'A' | 'B';
export type TranslitDirection = 'ru-lat' | 'lat-ru';

export interface TranslitOptions {
  system?: TranslitSystem;
  direction?: TranslitDirection;
}

export interface DetranslitOptions {
  system?: TranslitSystem;
}

export interface SlugifyOptions {
  maxLength?: number;
}

// GOST 7.79-2000 (ISO 9:1995) System A (diacritics, 1-to-1) for Russian alphabet.
const SYSTEM_A_RU_TO_LAT: Readonly<Record<string, string>> = {
  А: 'A', а: 'a',
  Б: 'B', б: 'b',
  В: 'V', в: 'v',
  Г: 'G', г: 'g',
  Д: 'D', д: 'd',
  Е: 'E', е: 'e',
  Ё: 'Ë', ё: 'ë',
  Ж: 'Ž', ж: 'ž',
  З: 'Z', з: 'z',
  И: 'I', и: 'i',
  Й: 'J', й: 'j',
  К: 'K', к: 'k',
  Л: 'L', л: 'l',
  М: 'M', м: 'm',
  Н: 'N', н: 'n',
  О: 'O', о: 'o',
  П: 'P', п: 'p',
  Р: 'R', р: 'r',
  С: 'S', с: 's',
  Т: 'T', т: 't',
  У: 'U', у: 'u',
  Ф: 'F', ф: 'f',
  Х: 'H', х: 'h',
  Ц: 'C', ц: 'c',
  Ч: 'Č', ч: 'č',
  Ш: 'Š', ш: 'š',
  Щ: 'Ŝ', щ: 'ŝ',
  Ъ: '\u02BA', ъ: '\u02BA',
  Ы: 'Y', ы: 'y',
  Ь: '\u02B9', ь: '\u02B9',
  Э: 'È', э: 'è',
  Ю: 'Û', ю: 'û',
  Я: 'Â', я: 'â',
};

const SYSTEM_A_LAT_TO_RU: Readonly<Record<string, string>> = (() => {
  const map: Record<string, string> = {};
  for (const [ru, lat] of Object.entries(SYSTEM_A_RU_TO_LAT)) {
    // Ъ/ъ and Ь/ь share modifier prime signs; reverse maps to lowercase ъ/ь.
    if (ru === 'Ъ' || ru === 'Ь') continue;
    map[lat] = ru;
  }
  return map;
})();

// GOST 7.79-2000 System B (Table 4, Russian) lowercase base mapping.
// Context-dependent 'ц' is handled explicitly: 'c' before i/e/y/j, 'cz' otherwise.
const SYSTEM_B_LOWER: Readonly<Record<string, string>> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'j',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'x',
  ч: 'ch',
  ш: 'sh',
  щ: 'shh',
  ъ: '``',
  ы: "y'",
  ь: '`',
  э: "e'",
  ю: 'yu',
  я: 'ya',
};

// Russian letters whose System B transliteration starts with i, e, y, or j.
const FOLLOWED_BY_IEYJ_RU = new Set(['и', 'е', 'ё', 'ы', 'й', 'э', 'ю', 'я']);
const FOLLOWED_BY_IEYJ_LAT = new Set(['i', 'e', 'y', 'j']);

const CYRILLIC_UPPER_RE = /^[А-ЯЁ]$/;
const CYRILLIC_LOWER_RE = /^[а-яё]$/;
const LATIN_UPPER_RE = /^[A-Z]$/;
const LATIN_LOWER_RE = /^[a-z]$/;

function isUpperLetter(ch: string | undefined): boolean {
  return ch !== undefined && (CYRILLIC_UPPER_RE.test(ch) || LATIN_UPPER_RE.test(ch));
}

function isLowerLetter(ch: string | undefined): boolean {
  return ch !== undefined && (CYRILLIC_LOWER_RE.test(ch) || LATIN_LOWER_RE.test(ch));
}

function isAllCapsContext(chars: readonly string[], index: number): boolean {
  const prev = chars[index - 1];
  const next = chars[index + 1];
  if (isUpperLetter(next)) return true;
  if (isUpperLetter(prev) && !isLowerLetter(next)) return true;
  return false;
}

function applyCase(mapped: string, isUpper: boolean, allCaps: boolean): string {
  if (!isUpper || mapped.length === 0) return mapped;
  if (allCaps) return mapped.toUpperCase();
  return mapped.charAt(0).toUpperCase() + mapped.slice(1);
}

function translitSystemA(text: string): string {
  let out = '';
  for (const ch of text) {
    out += SYSTEM_A_RU_TO_LAT[ch] ?? ch;
  }
  return out;
}

function translitSystemB(text: string): string {
  const chars = Array.from(text);
  let out = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const lower = ch.toLowerCase();
    const isUpper = ch !== lower && CYRILLIC_UPPER_RE.test(ch);

    if (lower === 'ц') {
      const next = chars[i + 1]?.toLowerCase();
      const useShortC =
        next !== undefined &&
        (FOLLOWED_BY_IEYJ_RU.has(next) || FOLLOWED_BY_IEYJ_LAT.has(next));
      const base = useShortC ? 'c' : 'cz';
      out += applyCase(base, isUpper, isAllCapsContext(chars, i));
      continue;
    }

    const mapped = SYSTEM_B_LOWER[lower];
    if (mapped === undefined) {
      out += ch;
      continue;
    }

    if (lower === 'ъ' || lower === 'ь') {
      out += mapped;
      continue;
    }

    out += applyCase(mapped, isUpper, isAllCapsContext(chars, i));
  }

  return out;
}

// Ordered longest-first for greedy matching in System B detransliteration.
const SYSTEM_B_REVERSE: ReadonlyArray<readonly [string, string]> = [
  ['shh', 'щ'],
  ['yo', 'ё'],
  ['zh', 'ж'],
  ['cz', 'ц'],
  ['ch', 'ч'],
  ['sh', 'ш'],
  ['yu', 'ю'],
  ['ya', 'я'],
  ["y'", 'ы'],
  ["e'", 'э'],
  ['``', 'ъ'],
  ['`', 'ь'],
  ['a', 'а'],
  ['b', 'б'],
  ['v', 'в'],
  ['g', 'г'],
  ['d', 'д'],
  ['e', 'е'],
  ['z', 'з'],
  ['i', 'и'],
  ['j', 'й'],
  ['k', 'к'],
  ['l', 'л'],
  ['m', 'м'],
  ['n', 'н'],
  ['o', 'о'],
  ['p', 'п'],
  ['r', 'р'],
  ['s', 'с'],
  ['t', 'т'],
  ['u', 'у'],
  ['f', 'ф'],
  ['x', 'х'],
  ['c', 'ц'],
];

function detranslitSystemA(text: string): string {
  let out = '';
  for (const ch of text) {
    out += SYSTEM_A_LAT_TO_RU[ch] ?? ch;
  }
  return out;
}

function detranslitSystemB(text: string): string {
  const lowerText = text.toLowerCase();
  let out = '';
  let i = 0;

  while (i < text.length) {
    let matched = false;
    for (const [lat, ru] of SYSTEM_B_REVERSE) {
      if (lowerText.startsWith(lat, i)) {
        const origSlice = text.slice(i, i + lat.length);
        const firstIsUpper = LATIN_UPPER_RE.test(origSlice[0] ?? '');
        out += firstIsUpper ? ru.toUpperCase() : ru;
        i += lat.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += text[i];
      i += 1;
    }
  }

  return out;
}

/**
 * Transliterates Russian Cyrillic to Latin (or Latin to Cyrillic when direction is 'lat-ru')
 * according to GOST 7.79-2000 (ISO 9:1995) System B (default) or System A.
 */
export function translit(text: string, opts: TranslitOptions = {}): string {
  const system: TranslitSystem = opts.system ?? 'B';
  const direction: TranslitDirection = opts.direction ?? 'ru-lat';

  if (system !== 'A' && system !== 'B') {
    throw new TypeError(`Unsupported system: "${String(system)}"`);
  }
  if (direction !== 'ru-lat' && direction !== 'lat-ru') {
    throw new TypeError(`Unsupported direction: "${String(direction)}"`);
  }

  if (direction === 'lat-ru') {
    return detranslit(text, { system });
  }
  return system === 'A' ? translitSystemA(text) : translitSystemB(text);
}

/**
 * Reverse transliteration from Latin to Russian Cyrillic for GOST 7.79-2000 System B (default) or System A.
 */
export function detranslit(text: string, opts: DetranslitOptions = {}): string {
  const system: TranslitSystem = opts.system ?? 'B';
  if (system !== 'A' && system !== 'B') {
    throw new TypeError(`Unsupported system: "${String(system)}"`);
  }
  return system === 'A' ? detranslitSystemA(text) : detranslitSystemB(text);
}

/**
 * Generates an ASCII URL slug using GOST 7.79-2000 System B rules with 'ъ'/'ь' omitted,
 * 'ы' -> 'y', 'э' -> 'e', 'й' -> 'j', lowercased and hyphen-separated.
 */
export function slugify(text: string, opts: SlugifyOptions = {}): string {
  const { maxLength } = opts;
  if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength < 0)) {
    throw new RangeError('maxLength must be a non-negative integer');
  }

  const stripped = text.replace(/[ъьЪЬ]/g, '');
  const latin = translitSystemB(stripped)
    .toLowerCase()
    .replace(/['`]/g, '');

  let slug = latin
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (maxLength !== undefined && slug.length > maxLength) {
    slug = slug.slice(0, maxLength).replace(/-+$/g, '');
  }

  return slug;
}
