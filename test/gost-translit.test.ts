import { describe, expect, it } from 'vitest';
import { detranslit, slugify, translit } from '../src/index.js';

describe('GOST 7.79-2000 System B: full Russian alphabet (lowercase)', () => {
  const letters: Array<[string, string]> = [
    ['а', 'a'],
    ['б', 'b'],
    ['в', 'v'],
    ['г', 'g'],
    ['д', 'd'],
    ['е', 'e'],
    ['ё', 'yo'],
    ['ж', 'zh'],
    ['з', 'z'],
    ['и', 'i'],
    ['й', 'j'],
    ['к', 'k'],
    ['л', 'l'],
    ['м', 'm'],
    ['н', 'n'],
    ['о', 'o'],
    ['п', 'p'],
    ['р', 'r'],
    ['с', 's'],
    ['т', 't'],
    ['у', 'u'],
    ['ф', 'f'],
    ['х', 'x'],
    ['ц', 'cz'],
    ['ч', 'ch'],
    ['ш', 'sh'],
    ['щ', 'shh'],
    ['ъ', '``'],
    ['ы', "y'"],
    ['ь', '`'],
    ['э', "e'"],
    ['ю', 'yu'],
    ['я', 'ya'],
  ];

  it.each(letters)('translit("%s", B) -> "%s"', (ru, lat) => {
    expect(translit(ru)).toBe(lat);
    expect(translit(ru, { system: 'B', direction: 'ru-lat' })).toBe(lat);
  });
});

describe('GOST 7.79-2000 System B: uppercase and ALL-CAPS rules', () => {
  const cases: Array<[string, string]> = [
    ['А', 'A'],
    ['Ё', 'Yo'],
    ['Ж', 'Zh'],
    ['Й', 'J'],
    ['Х', 'X'],
    ['Ц', 'Cz'],
    ['Ч', 'Ch'],
    ['Ш', 'Sh'],
    ['Щ', 'Shh'],
    ['Ъ', '``'],
    ['Ы', "Y'"],
    ['Ь', '`'],
    ['Э', "E'"],
    ['Ю', 'Yu'],
    ['Я', 'Ya'],
    ['Щёлково', 'Shhyolkovo'],
    ['ЩЁЛКОВО', 'SHHYOLKOVO'],
    ['Подъезд', 'Pod``ezd'],
    ['ПОДЪЕЗД', 'POD``EZD'],
    ['Юрьев', 'Yur`ev'],
    ['ЮРЬЕВ', 'YUR`EV'],
    ['Ярославль', 'Yaroslavl`'],
    ['ЯРОСЛАВЛЬ', 'YAROSLAVL`'],
    ['Чайковский', 'Chajkovskij'],
    ['ЧАЙКОВСКИЙ', 'CHAJKOVSKIJ'],
    ['Жигулёвск', 'Zhigulyovsk'],
    ['Шуя', 'Shuya'],
    ['Элиста', "E'lista"],
    ['ЭЛИСТА', "E'LISTA"],
    ['Сыктывкар', "Sy'kty'vkar"],
    ['СЫКТЫВКАР', "SY'KTY'VKAR"],
    ['Химки', 'Ximki'],
    ['Йошкар-Ола', 'Joshkar-Ola'],
  ];

  it.each(cases)('translit("%s", B) -> "%s"', (ru, lat) => {
    expect(translit(ru)).toBe(lat);
  });
});

describe('GOST 7.79-2000 System B: context-sensitive Ц (c vs cz)', () => {
  const cases: Array<[string, string]> = [
    ['цирк', 'cirk'],
    ['центр', 'centr'],
    ['цыган', "cy'gan"],
    ['цй', 'cj'],
    ['цэ', "ce'"],
    ['цё', 'cyo'],
    ['цю', 'cyu'],
    ['ця', 'cya'],
    ['царь', 'czar`'],
    ['цоколь', 'czokol`'],
    ['цукат', 'czukat'],
    ['отец', 'otecz'],
    ['Царь', 'Czar`'],
    ['Цирк', 'Cirk'],
    ['ЦАРЬ', 'CZAR`'],
    ['ЦИРК', 'CIRK'],
    ['конец', 'konecz'],
    ['кузнец', 'kuznecz'],
    ['лицей', 'licej'],
    ['сцена', 'scena'],
  ];

  it.each(cases)('translit("%s", B) -> "%s"', (ru, lat) => {
    expect(translit(ru)).toBe(lat);
  });
});

describe('GOST 7.79-2000 System A (ISO 9:1995): full Russian alphabet and round-trip', () => {
  const letters: Array<[string, string]> = [
    ['а', 'a'],
    ['б', 'b'],
    ['в', 'v'],
    ['г', 'g'],
    ['д', 'd'],
    ['е', 'e'],
    ['ё', 'ë'],
    ['ж', 'ž'],
    ['з', 'z'],
    ['и', 'i'],
    ['й', 'j'],
    ['к', 'k'],
    ['л', 'l'],
    ['м', 'm'],
    ['н', 'n'],
    ['о', 'o'],
    ['п', 'p'],
    ['р', 'r'],
    ['с', 's'],
    ['т', 't'],
    ['у', 'u'],
    ['ф', 'f'],
    ['х', 'h'],
    ['ц', 'c'],
    ['ч', 'č'],
    ['ш', 'š'],
    ['щ', 'ŝ'],
    ['ъ', '\u02BA'],
    ['ы', 'y'],
    ['ь', '\u02B9'],
    ['э', 'è'],
    ['ю', 'û'],
    ['я', 'â'],
  ];

  it.each(letters)('System A "%s" <-> "%s"', (ru, lat) => {
    expect(translit(ru, { system: 'A' })).toBe(lat);
    expect(detranslit(lat, { system: 'A' })).toBe(ru);
  });

  const words: Array<[string, string]> = [
    ['Щёлково', 'Ŝëlkovo'],
    ['Подъезд', 'Pod\u02BAezd'],
    ['Юрьев', 'Ûr\u02B9ev'],
    ['Москва', 'Moskva'],
    ['Санкт-Петербург', 'Sankt-Peterburg'],
    ['Эхо', 'Èho'],
    ['Яблоко', 'Âbloko'],
    ['Цапля', 'Caplâ'],
    ['Жук', 'Žuk'],
    ['Чаща', 'Čaŝa'],
  ];

  it.each(words)('System A word "%s" -> "%s" and round-trip', (ru, lat) => {
    expect(translit(ru, { system: 'A' })).toBe(lat);
    expect(detranslit(lat, { system: 'A' })).toBe(ru);
  });
});

describe('detranslit System B and direction lat-ru', () => {
  const roundTrips: string[] = [
    'привет',
    'Щёлково',
    'Подъезд',
    'Юрьев',
    'Чайковский',
    'Сыктывкар',
    'Элиста',
    'цирк',
    'царь',
    'конец',
    'Йошкар-Ола',
    'Химки',
  ];

  it.each(roundTrips)('round-trips "%s" in System B', (word) => {
    const lat = translit(word, { system: 'B' });
    expect(detranslit(lat, { system: 'B' })).toBe(word);
    expect(translit(lat, { system: 'B', direction: 'lat-ru' })).toBe(word);
  });
});

describe('slugify', () => {
  const cases: Array<[string, string]> = [
    ['Привет, мир!', 'privet-mir'],
    ['Щёлково', 'shhyolkovo'],
    ['Подъезд № 5', 'podezd-5'],
    ['Юрьев-Польский', 'yurev-polskij'],
    ['Сыктывкар', 'syktyvkar'],
    ['Элиста', 'elista'],
    ['Йошкар-Ола', 'joshkar-ola'],
    ['  Много   пробелов  ', 'mnogo-probelov'],
    ['2026 год — релиз v0.1', '2026-god-reliz-v0-1'],
    ['', ''],
    ['---!!!---', ''],
  ];

  it.each(cases)('slugify("%s") -> "%s"', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it('respects maxLength and trims trailing hyphens', () => {
    expect(slugify('Привет мир сегодня', { maxLength: 10 })).toBe('privet-mir');
    expect(slugify('Привет мир сегодня', { maxLength: 7 })).toBe('privet');
    expect(slugify('Привет', { maxLength: 0 })).toBe('');
  });

  it('rejects negative or non-integer maxLength', () => {
    expect(() => slugify('тест', { maxLength: -1 })).toThrow(RangeError);
    expect(() => slugify('тест', { maxLength: 2.5 })).toThrow(RangeError);
  });
});

describe('passthrough, edge cases, and unsupported scripts', () => {
  it('leaves digits, Latin, punctuation, and empty strings unchanged', () => {
    expect(translit('')).toBe('');
    expect(detranslit('')).toBe('');
    expect(translit('12345')).toBe('12345');
    expect(translit('Hello, World! 42')).toBe('Hello, World! 42');
    expect(translit('Цена: 1 500 ₽ (USD)')).toBe('Cena: 1 500 ₽ (USD)');
  });

  it('passes non-Russian Cyrillic letters through unchanged', () => {
    expect(translit('Київ')).toBe('Kiїv');
    expect(translit('Беларусь ў')).toBe('Belarus` ў');
  });

  it('rejects invalid options', () => {
    // @ts-expect-error testing invalid runtime input
    expect(() => translit('тест', { system: 'C' })).toThrow(TypeError);
    // @ts-expect-error testing invalid runtime input
    expect(() => translit('тест', { direction: 'en-ru' })).toThrow(TypeError);
    // @ts-expect-error testing invalid runtime input
    expect(() => detranslit('test', { system: 'C' })).toThrow(TypeError);
  });
});
