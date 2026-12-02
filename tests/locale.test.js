'use strict';
// Add-ons batch 2 (العربية والسعودية): the formats of numbers, dates, money, phone numbers and the national address
// (picker/js/core/locale.js), the one source the gallery, the preview, the description and the exports share.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const L = require('../picker/js/core/locale.js');

const DAY = new Date(Date.UTC(2026, 11, 4));
const UTC = { dateStyle: 'long', timeZone: 'UTC' };

test('the riyal sign is SAMA’s own file: the same view box and paths, unchanged', () => {
  const svg = fs.readFileSync(path.join(__dirname, '..', 'references', 'sama', 'Saudi_Riyal_Symbol.svg'), 'utf8');
  assert.equal(/viewBox="([^"]+)"/.exec(svg)[1], L.RIYAL.viewBox);
  assert.deepEqual(
    [...svg.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]),
    L.RIYAL.paths
  );
  const text = L.riyalSvgText();
  assert.match(
    text,
    /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1124\.14 1256\.39" fill="currentColor"/
  );
  for (const d of L.RIYAL.paths) assert.ok(text.includes(`d="${d}"`));
  // Never the old ligature character, never the code point fonts do not draw yet.
  assert.doesNotMatch(text, /﷼|⃁/);
});

test('numbers: Arabic text uses the identity digits, English text always Western digits', () => {
  assert.equal(L.number(1250.5, 'ar', 'latn'), '1,250.5');
  assert.equal(L.number(1250.5, 'ar', 'arab'), '١٬٢٥٠٫٥');
  assert.equal(L.number(1250.5, 'en', 'arab'), '1,250.5');
  assert.equal(L.intlLocale('ar', 'arab', 'both'), 'ar-u-nu-arab-ca-islamic-umalqura');
  assert.equal(L.intlLocale('en', 'arab', 'gregory'), 'en-u-nu-latn-ca-gregory');
});

test('dates: each calendar, and «both» gives the Hijri date then the Gregorian one', () => {
  assert.equal(L.date(DAY, 'ar', 'arab', 'gregory', UTC), '٤ ديسمبر ٢٠٢٦');
  assert.equal(L.date(DAY, 'ar', 'latn', 'gregory', UTC), '4 ديسمبر 2026');
  assert.equal(L.date(DAY, 'ar', 'arab', 'islamic-umalqura', UTC), '٢٤ جمادى الآخرة ١٤٤٨ هـ');
  assert.equal(L.date(DAY, 'ar', 'arab', 'both', UTC), '٢٤ جمادى الآخرة ١٤٤٨ هـ الموافق ٤ ديسمبر ٢٠٢٦');
  assert.equal(L.date(DAY, 'en', 'arab', 'both', UTC), 'Jumada II 24, 1448 AH / December 4, 2026');
  // Fields asked for are used as they are (no long date added), in both calendars.
  assert.equal(
    L.date(DAY, 'ar', 'latn', 'both', { day: 'numeric', month: 'long', timeZone: 'UTC' }),
    '24 جمادى الآخرة الموافق 4 ديسمبر'
  );
});

test('money: each currency in Arabic and English, the unit to the left of the number', () => {
  const ar = (c, n = 'latn') => L.money(1250, 'ar', n, c);
  const en = (c) => L.money(1250, 'en', 'arab', c);
  // Arabic text: the number first in reading order, so the unit stands on its left.
  assert.deepEqual(
    ['symbol', 'abbr', 'code', 'word'].map((c) => [ar(c).first, ar(c).symbol, ar(c).text]),
    [
      ['number', true, '1,250 ر.س'],
      ['number', false, '1,250 ر.س'],
      ['number', false, '1,250 SAR'],
      ['number', false, '1,250 ريال']
    ]
  );
  assert.equal(ar('symbol').unit, 'ريال سعودي'); // what the sign is called
  assert.equal(ar('symbol').label, '1,250 ريال سعودي');
  assert.equal(ar('abbr', 'arab').text, '١٬٢٥٠ ر.س');
  // English pages: SAR for the abbreviation, the code and the word; the sign stays the sign.
  assert.deepEqual(
    ['symbol', 'abbr', 'code', 'word'].map((c) => [en(c).first, en(c).symbol, en(c).text]),
    [
      ['unit', true, 'SAR 1,250'],
      ['unit', false, 'SAR 1,250'],
      ['unit', false, 'SAR 1,250'],
      ['unit', false, 'SAR 1,250']
    ]
  );
  assert.equal(en('symbol').unit, 'Saudi riyal');
  assert.equal(L.money(49.5, 'ar', 'latn', 'word', { minimumFractionDigits: 2 }).number, '49.50');
  // The plain text never holds the old character or the new code point.
  for (const c of ['symbol', 'abbr', 'code', 'word']) assert.doesNotMatch(ar(c).text + en(c).text, /﷼|⃁/);
});

test('phone numbers: local and international, from any common way of writing one', () => {
  for (const s of ['0501234567', '+966501234567', '00966501234567', '501234567', '050 123 4567']) {
    assert.equal(L.phone(s, 'ar', 'latn', 'local'), '050 123 4567', s);
    assert.equal(L.phone(s, 'en', 'latn', 'intl'), '+966 50 123 4567', s);
  }
  assert.equal(L.phone('0112345678', 'ar', 'latn', 'intl'), '+966 11 234 5678');
  // Eastern Arabic digits in Arabic text when the identity uses them; English text keeps Western digits.
  assert.equal(L.phone('0501234567', 'ar', 'arab', 'local'), '٠٥٠ ١٢٣ ٤٥٦٧');
  assert.equal(L.phone('0501234567', 'en', 'arab', 'local'), '050 123 4567');
  // Something that is not a Saudi number is left as written.
  assert.equal(L.phone('920000000x', 'ar', 'latn', 'intl'), '920000000x');
});

test('the national address: the short code as written, or the full address in its lines', () => {
  const S = L.SAMPLE.address;
  assert.deepEqual(L.address(S, 'ar', 'arab', 'short'), { short: true, lines: ['RRRD2929'], text: 'RRRD2929' });
  assert.match(S.short, /^[A-Z]{4}\d{4}$/);
  assert.deepEqual(L.address(S, 'ar', 'latn', 'full'), {
    short: false,
    lines: ['2929 طريق الملك فهد', 'حي العليا', 'الرياض 12214 - 7788'],
    text: '2929 طريق الملك فهد، حي العليا، الرياض 12214 - 7788'
  });
  assert.equal(L.address(S, 'ar', 'arab', 'full').lines[2], 'الرياض ١٢٢١٤ - ٧٧٨٨');
  assert.equal(L.address(S, 'en', 'arab', 'full').text, '2929 King Fahd Road, Al Olaya, Riyadh 12214 - 7788');
});

test('of(): an identity made before the element reads with the default template parts, marked not present', () => {
  assert.deepEqual(L.of({ numerals: 'arab', calendar: 'islamic-umalqura' }), {
    present: false,
    numerals: 'arab',
    calendar: 'islamic-umalqura',
    currency: 'symbol',
    phone: 'intl',
    address: 'short'
  });
  assert.deepEqual(L.of({ numerals: 'latn', calendar: 'both', currency: 'word', phone: 'local', address: 'full' }), {
    present: true,
    numerals: 'latn',
    calendar: 'both',
    currency: 'word',
    phone: 'local',
    address: 'full'
  });
});

/* ---------- chart numbers (add-ons batch 4) ---------- */

// Intl puts direction marks around signs and percent signs, and may space with a no-break space: not compared here.
const bare = (x) => x.replace(/[\u200e\u200f\u061c]/g, '').replace(/[\u00a0\u202f]/g, ' ');

test('compact: Intl compact notation in the identity digits, or the number in full', () => {
  assert.equal(bare(L.compact(1250000, 'ar', 'arab', 'compact')), '١٫٢٥ مليون');
  assert.equal(bare(L.compact(1250000, 'ar', 'latn', 'compact')), '1.25 مليون');
  assert.equal(L.compact(1250000, 'en', 'arab', 'compact'), '1.25M'); // English pages write Latin digits
  assert.equal(L.compact(12500000000, 'en', 'latn', 'compact'), '12.5B');
  assert.equal(L.compact(950, 'en', 'latn', 'compact'), '950');
  assert.equal(L.compact(1250000, 'ar', 'arab', 'full'), '١٬٢٥٠٬٠٠٠');
  assert.equal(L.compact(1250000, 'en', 'latn', 'full'), '1,250,000');
  // Options pass through to Intl.NumberFormat.
  assert.equal(L.compact(1234567, 'en', 'latn', 'compact', { maximumFractionDigits: 0 }), '1M');
  assert.deepEqual(L.NUMBERS, ['full', 'compact']);
});

test('delta: a change as the chart style writes it, with the words a screen reader says', () => {
  const d = (pct, lang, style) => {
    const r = L.delta(pct, lang, 'latn', style);
    return { ...r, text: bare(r.text), label: bare(r.label) };
  };
  assert.deepEqual(d(12.4, 'en', 'arrow-color'), { dir: 'up', arrow: '▲', text: '12.4%', colored: true, label: 'up 12.4%' });
  assert.deepEqual(d(-3, 'en', 'arrow-color'), { dir: 'down', arrow: '▼', text: '3%', colored: true, label: 'down 3%' });
  assert.deepEqual(d(12.4, 'en', 'color'), { dir: 'up', arrow: '', text: '+12.4%', colored: true, label: 'up 12.4%' });
  assert.deepEqual(d(-3, 'en', 'text'), { dir: 'down', arrow: '', text: '-3%', colored: false, label: 'down 3%' });
  assert.deepEqual(d(0, 'en', 'color'), { dir: 'flat', arrow: '', text: '0%', colored: false, label: 'no change 0%' });
  assert.deepEqual(d(5, 'ar', 'arrow-color'), { dir: 'up', arrow: '▲', text: '5%', colored: true, label: 'ارتفاع 5%' });
  assert.equal(bare(L.delta(-12.4, 'ar', 'arab', 'text').text), '-١٢٫٤٪');
  assert.equal(bare(L.delta(-12.4, 'ar', 'arab', 'text').label), 'انخفاض ١٢٫٤٪');
  // An unknown style reads as the default (arrow and color); a value that is not a number as no change.
  assert.equal(L.delta(1, 'en', 'latn', 'sparkle').arrow, '▲');
  assert.equal(L.delta(NaN, 'en', 'latn', 'text').dir, 'flat');
  assert.deepEqual(L.DELTAS, ['arrow-color', 'color', 'text']);
  assert.equal(L.words('ar').live, 'مباشر');
  assert.equal(L.words('en').live, 'Live');
  assert.equal(L.words('fr').live, 'مباشر'); // any language but English is Arabic, as everywhere in this file
});
