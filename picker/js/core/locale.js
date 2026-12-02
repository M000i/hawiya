/*
 * Numbers, dates and currency (add-ons batch 2, «العربية والسعودية»). Browser: window.Hawiya.locale; Node: require.
 * No dependencies. Every format the page, the preview, the description and the exports show comes from here, so
 * they never disagree.
 *
 *   PARTS                         the five parts of the locale element and their values (first = the listing order)
 *   of(extensions)                → { numerals, calendar, currency, phone, address }: the identity's parts; an
 *                                   identity made before the element has only numerals and calendar, and the other
 *                                   three read as the default template's (modern Saudi), with present: false
 *   number(n, lang, numerals [, opts])     Intl.NumberFormat in Arabic with the identity's digits, in English latn
 *   date(d, lang, numerals, calendar [, opts])
 *                                   Intl.DateTimeFormat (dateStyle long unless opts names fields); calendar "both"
 *                                   is the Hijri (Umm al-Qura) date, then «الموافق» (" / " in English), then the Gregorian one
 *   money(n, lang, numerals, currency [, opts])
 *                                   → { number, unit, symbol: boolean, first: 'number' | 'unit', text, label }
 *                                   The unit stands to the LEFT of the number (SAMA, and the usual Saudi order):
 *                                   in Arabic text the number comes first in reading order, in English the unit.
 *                                   symbol: the new riyal sign (drawn as SVG, RIYAL); abbr «ر.س»; code «SAR»;
 *                                   word «ريال». English pages write SAR for abbr, code and word.
 *                                   text is plain text for places that cannot hold the sign (it then uses the
 *                                   abbreviation, never the old U+FDFC ﷼); label is what a screen reader says.
 *   phone(sample, lang, numerals, phone)   a Saudi number from its 9 national digits (sample may be 05…, +966…, 9
 *                                   digits): local «050 123 4567», intl «+966 50 123 4567»; Arabic digits in Arabic
 *                                   text when numerals is arab. Always shown left to right (see node helpers).
 *   address(sample, lang, numerals, address)
 *                                   the Saudi national address: short = the short code (4 letters + 4 digits, as
 *                                   written: «RRRD2929»), full = building number and street, district, city with
 *                                   the postal code and the additional number → { short: boolean, lines, text }
 *   SAMPLE                        the gallery's samples: a number, a price, a day, a phone number, an address
 *   compact(n, lang, numerals, numbers [, opts])   a chart number: numbers "compact" (1.25M, «١٫٢٥ مليون») or "full"
 *   delta(pct, lang, numerals, style)    a change in percent as the chart style writes it (▲ 12% / +12%), with the
 *                                   words a screen reader says; words(lang): up, down, flat, live
 *   intlLocale(lang, numerals, calendar)   the Intl locale string ("ar-u-nu-arab-ca-islamic-umalqura"); "both" gives
 *                                   the Hijri one (the first of the two dates)
 *
 * In a page (the preview and the gallery), the same values as DOM, text as text only:
 *   moneyNode(doc, n, lang, numerals, currency [, opts])   <bdi class="hw-money" dir> with the number and the unit
 *   riyalNode(doc, label)          the riyal sign: an inline <svg role="img" aria-label> with SAMA's own paths
 *   phoneNode(doc, text)           <bdi class="hw-tel" dir="ltr">
 *   addressNode(doc, result)       the short code in <bdi dir="ltr">, the full address as plain text
 *
 * The riyal sign: SAMA (Saudi Central Bank) publishes the official symbol (references/sama/Saudi_Riyal_Symbol.svg,
 * from https://www.sama.gov.sa/en-US/Currency/SRS/Pages/Guideline.aspx). Fonts do not carry U+20C1 yet, so it is
 * drawn from SAMA's paths, unchanged, filled with currentColor, sized to the text (0.85em high, standing on the
 * baseline like the digits), with clear space around it, to the left of the number after a space.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.locale = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  var PARTS = {
    numerals: ['latn', 'arab'],
    calendar: ['gregory', 'islamic-umalqura', 'both'],
    currency: ['symbol', 'abbr', 'code', 'word'],
    phone: ['local', 'intl'],
    address: ['short', 'full']
  };
  var PART_NAMES = ['numerals', 'calendar', 'currency', 'phone', 'address'];
  // What an identity made before the element reads as for the three new parts (the default template's).
  var DEFAULT_NEW = { currency: 'symbol', phone: 'intl', address: 'short' };

  // The official riyal sign: SAMA's two paths and view box, exactly as published (only the fill is currentColor).
  var RIYAL = {
    viewBox: '0 0 1124.14 1256.39',
    width: 1124.14,
    height: 1256.39,
    paths: [
      'M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z',
      'M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z'
    ],
    source: 'https://www.sama.gov.sa/en-US/Currency/SRS/Pages/Guideline.aspx',
    // The sign's height against the text, and its clear space (SAMA: a third of its height around it).
    em: 0.85
  };
  var LABEL = { ar: 'ريال سعودي', en: 'Saudi riyal' };
  // The samples the gallery shows (a fixed day, so they do not change from one day to the next).
  var SAMPLE = {
    number: 1234567.5,
    price: 1250,
    date: Date.UTC(2026, 11, 4),
    phone: '0501234567',
    address: {
      short: 'RRRD2929',
      building: '2929',
      street: { ar: 'طريق الملك فهد', en: 'King Fahd Road' },
      district: { ar: 'حي العليا', en: 'Al Olaya' },
      city: { ar: 'الرياض', en: 'Riyadh' },
      postal: '12214',
      extra: '7788'
    }
  };
  var UNIT = {
    ar: { abbr: 'ر.س', code: 'SAR', word: 'ريال', symbol: 'ر.س' },
    en: { abbr: 'SAR', code: 'SAR', word: 'SAR', symbol: 'SAR' }
  };

  function langOf(lang) {
    return lang === 'en' ? 'en' : 'ar';
  }
  function digitsOf(lang, numerals) {
    return langOf(lang) === 'ar' && numerals === 'arab' ? 'arab' : 'latn';
  }

  function of(ext) {
    var e = ext || {};
    var out = { present: hasOwn(e, 'currency') || hasOwn(e, 'phone') || hasOwn(e, 'address') };
    PART_NAMES.forEach(function (p) {
      var v = e[p];
      out[p] = PARTS[p].indexOf(v) !== -1 ? v : hasOwn(DEFAULT_NEW, p) ? DEFAULT_NEW[p] : PARTS[p][0];
    });
    return out;
  }

  function intlLocale(lang, numerals, calendar) {
    var ca =
      calendar === 'both' ? 'islamic-umalqura' : calendar === 'islamic-umalqura' ? 'islamic-umalqura' : 'gregory';
    return langOf(lang) + '-u-nu-' + digitsOf(lang, numerals) + '-ca-' + ca;
  }

  function number(n, lang, numerals, opts) {
    try {
      return new Intl.NumberFormat(langOf(lang) + '-u-nu-' + digitsOf(lang, numerals), opts).format(n);
    } catch (e) {
      return String(n);
    }
  }

  // Latin digits in a string → Eastern Arabic ones (for codes written digit by digit: phone numbers, postal codes).
  function digits(s, lang, numerals) {
    if (digitsOf(lang, numerals) !== 'arab') return s;
    return String(s).replace(/[0-9]/g, function (d) {
      return String.fromCharCode(0x0660 + Number(d));
    });
  }

  function oneDate(d, lang, numerals, calendar, opts) {
    var o = {};
    var given = opts && typeof opts === 'object';
    if (given)
      Object.keys(opts).forEach(function (k) {
        o[k] = opts[k];
      });
    var fields = ['weekday', 'era', 'year', 'month', 'day', 'hour', 'minute', 'second', 'timeStyle', 'dateStyle'];
    if (
      !fields.some(function (k) {
        return hasOwn(o, k);
      })
    )
      o.dateStyle = 'long';
    try {
      return new Intl.DateTimeFormat(langOf(lang) + '-u-nu-' + digitsOf(lang, numerals) + '-ca-' + calendar, o).format(
        d
      );
    } catch (e) {
      return '';
    }
  }

  /* Between the Hijri and Gregorian dates: «الموافق» in Arabic (a dot would read as the Eastern Arabic zero). */
  var BOTH_AR = ' \u0627\u0644\u0645\u0648\u0627\u0641\u0642 ';

  function bothSeparator(lang) {
    return lang === 'ar' ? BOTH_AR : ' / ';
  }

  /* The date once per calendar: one item, or two (Hijri, then Gregorian) for "both". */
  function dates(d, lang, numerals, calendar, opts) {
    if (calendar === 'both')
      return [oneDate(d, lang, numerals, 'islamic-umalqura', opts), oneDate(d, lang, numerals, 'gregory', opts)];
    return [oneDate(d, lang, numerals, calendar === 'islamic-umalqura' ? 'islamic-umalqura' : 'gregory', opts)];
  }

  function date(d, lang, numerals, calendar, opts) {
    return dates(d, lang, numerals, calendar, opts).join(bothSeparator(lang));
  }

  function money(n, lang, numerals, currency, opts) {
    var L = langOf(lang);
    var cur = PARTS.currency.indexOf(currency) !== -1 ? currency : 'symbol';
    var num = number(n, L, numerals, opts);
    var unit = UNIT[L][cur];
    var symbol = cur === 'symbol';
    var first = L === 'ar' ? 'number' : 'unit';
    var text = first === 'number' ? num + ' ' + unit : unit + ' ' + num;
    var label = symbol ? (first === 'number' ? num + ' ' + LABEL.ar : LABEL.en + ' ' + num) : text;
    return { number: num, unit: symbol ? LABEL[L] : unit, symbol: symbol, first: first, text: text, label: label };
  }

  // The 9 national digits of a Saudi number (05xxxxxxxx, +9665xxxxxxxx, 009665…, 5xxxxxxxx; landlines 01…), or null.
  function national(sample) {
    var s = String(sample == null ? '' : sample).replace(/[\s\-().]/g, '');
    if (/^\+966\d{9}$/.test(s)) return s.slice(4);
    if (/^00966\d{9}$/.test(s)) return s.slice(5);
    if (/^0\d{9}$/.test(s)) return s.slice(1);
    if (/^\d{9}$/.test(s)) return s;
    return null;
  }

  function phone(sample, lang, numerals, kind) {
    var n = national(sample);
    if (!n) return digits(String(sample == null ? '' : sample), lang, numerals);
    var groups = n.slice(0, 2) + ' ' + n.slice(2, 5) + ' ' + n.slice(5);
    var out = kind === 'local' ? '0' + groups : '+966 ' + groups;
    return digits(out, lang, numerals);
  }

  // sample: { short: 'RRRD2929', building, street, district, city, postal, extra }; the names may be { ar, en }.
  function address(sample, lang, numerals, kind) {
    var L = langOf(lang);
    var s = sample || {};
    var name = function (v) {
      return v && typeof v === 'object' ? v[L] || v.ar || v.en || '' : v == null ? '' : String(v);
    };
    if (kind !== 'full') {
      var code = String(s.short || '');
      return { short: true, lines: [code], text: code };
    }
    var d = function (v) {
      return digits(String(v == null ? '' : v), L, numerals);
    };
    var lines = [
      d(s.building) + ' ' + name(s.street),
      name(s.district),
      name(s.city) + ' ' + d(s.postal) + (s.extra ? ' - ' + d(s.extra) : '')
    ];
    return { short: false, lines: lines, text: lines.join(L === 'ar' ? '، ' : ', ') };
  }

  /* ---------- DOM (a page only; doc = the document) ---------- */

  var SVG = 'http://www.w3.org/2000/svg';

  function riyalNode(doc, label) {
    var svg = doc.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', RIYAL.viewBox);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'hw-riyal');
    svg.setAttribute('fill', 'currentColor');
    // Sized to the text and standing on the baseline; a little clear space on both sides (plus the space before).
    var h = RIYAL.em;
    var w = Math.round(((h * RIYAL.width) / RIYAL.height) * 1000) / 1000;
    svg.style.cssText =
      'display:inline-block;block-size:' +
      h +
      'em;inline-size:' +
      w +
      'em;vertical-align:-0.02em;margin-inline:0.04em 0.12em;overflow:visible;flex:none';
    RIYAL.paths.forEach(function (d) {
      var p = doc.createElementNS(SVG, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }

  function moneyNode(doc, n, lang, numerals, currency, opts) {
    var m = money(n, lang, numerals, currency, opts);
    var box = doc.createElement('bdi');
    box.className = 'hw-money';
    // A fixed direction inside, so the unit stays on the left of the number in Arabic and English text alike.
    box.setAttribute('dir', m.first === 'number' ? 'rtl' : 'ltr');
    box.setAttribute('data-currency', PARTS.currency.indexOf(currency) !== -1 ? currency : 'symbol');
    box.style.whiteSpace = 'nowrap';
    var num = doc.createElement('span');
    num.className = 'hw-money-n';
    num.textContent = m.number;
    var unit = m.symbol ? riyalNode(doc, m.unit) : doc.createElement('span');
    if (!m.symbol) {
      unit.className = 'hw-money-u';
      unit.textContent = m.unit;
    }
    var parts = m.first === 'number' ? [num, unit] : [unit, num];
    box.appendChild(parts[0]);
    box.appendChild(doc.createTextNode(' '));
    box.appendChild(parts[1]);
    return box;
  }

  function phoneNode(doc, text) {
    var b = doc.createElement('bdi');
    b.className = 'hw-tel';
    b.setAttribute('dir', 'ltr');
    // Digit by digit from left to right: Eastern Arabic digit groups would otherwise run right to left.
    b.style.unicodeBidi = 'isolate-override';
    b.style.whiteSpace = 'nowrap';
    b.textContent = text;
    return b;
  }

  function addressNode(doc, result) {
    if (result.short) {
      var b = doc.createElement('bdi');
      b.className = 'hw-address';
      b.setAttribute('dir', 'ltr');
      b.style.unicodeBidi = 'isolate-override';
      b.textContent = result.text;
      return b;
    }
    var s = doc.createElement('span');
    s.className = 'hw-address';
    s.textContent = result.text;
    return s;
  }

  // The sign as a standalone SVG file's text (DESIGN.md): SAMA's paths, filled with the text color.
  function riyalSvgText() {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
      RIYAL.viewBox +
      '" fill="currentColor" role="img" aria-label="Saudi riyal">' +
      RIYAL.paths
        .map(function (d) {
          return '<path d="' + d + '"/>';
        })
        .join('') +
      '</svg>'
    );
  }

  /* ---------- chart numbers (add-ons batch 4, the chart and number style) ---------- */

  // The words of a change and of the live marker, in each language (said by a screen reader, or shown).
  var WORDS = {
    ar: { up: 'ارتفاع', down: 'انخفاض', flat: 'بلا تغيير', live: 'مباشر' },
    en: { up: 'up', down: 'down', flat: 'no change', live: 'Live' }
  };
  var ARROWS = { up: '\u25b2', down: '\u25bc', flat: '' };
  var NUMBERS = ['full', 'compact'];
  var DELTAS = ['arrow-color', 'color', 'text'];

  function words(lang) {
    return WORDS[langOf(lang)];
  }

  // A number as the chart and number style writes it: compact (1.25M, «١٫٢٥ مليون», Intl notation "compact", up to two
  // decimals) or full (1,250,000), in the identity's digits; opts go to Intl.NumberFormat.
  function compact(n, lang, numerals, numbers, opts) {
    var o = {};
    if (numbers === 'compact') {
      o.notation = 'compact';
      o.maximumFractionDigits = 2;
    }
    Object.keys(opts || {}).forEach(function (k) {
      o[k] = opts[k];
    });
    return number(n, lang, numerals, o);
  }

  /* A change in percent (12.5 = +12.5%) as the chart and number style writes it:
       arrow-color  ▲ 12.5%  (the arrow and the status color: green up, red down)
       color        +12.5%   (the status color, a sign, no arrow)
       text         +12.5%   (a sign, in the text color)
     → { dir: 'up' | 'down' | 'flat', arrow: '▲' | '▼' | '', text, colored: boolean, label } where label is what a
     screen reader says («ارتفاع ١٢٫٥٪», "up 12.5%"), so the meaning never rests on the color or the arrow alone. */
  function delta(pct, lang, numerals, style) {
    var kind = DELTAS.indexOf(style) === -1 ? 'arrow-color' : style;
    var v = typeof pct === 'number' && isFinite(pct) ? pct : 0;
    var dir = v > 0 ? 'up' : v < 0 ? 'down' : 'flat';
    var size = number(Math.abs(v) / 100, lang, numerals, { style: 'percent', maximumFractionDigits: 1 });
    var signed =
      kind === 'arrow-color'
        ? size
        : number(v / 100, lang, numerals, { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
    return {
      dir: dir,
      arrow: kind === 'arrow-color' ? ARROWS[dir] : '',
      text: signed,
      colored: kind !== 'text' && dir !== 'flat',
      label: words(lang)[dir] + ' ' + size
    };
  }

  // The fixed sample day in an identity's calendar (the description and DESIGN.md show it; never today).
  function sampleDate(lang, numerals, calendar) {
    return date(new Date(SAMPLE.date), lang, numerals, calendar, { dateStyle: 'long', timeZone: 'UTC' });
  }

  return {
    PARTS: PARTS,
    PART_NAMES: PART_NAMES.slice(),
    RIYAL: RIYAL,
    SAMPLE: SAMPLE,
    of: of,
    intlLocale: intlLocale,
    number: number,
    digits: digits,
    date: date,
    dates: dates,
    bothSeparator: bothSeparator,
    sampleDate: sampleDate,
    money: money,
    phone: phone,
    address: address,
    riyalNode: riyalNode,
    moneyNode: moneyNode,
    phoneNode: phoneNode,
    addressNode: addressNode,
    riyalSvgText: riyalSvgText,
    NUMBERS: NUMBERS.slice(),
    DELTAS: DELTAS.slice(),
    words: words,
    compact: compact,
    delta: delta
  };
});
