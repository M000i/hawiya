'use strict';
// «Describe your choices» (owner's request, 2026-11-30): the text that describes the chosen identity, to copy into
// an AI builder. It must state the real values, read as its own language and leave nothing unfilled.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const describe = require('../picker/js/core/describe.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');
const ar = require('../picker/i18n/ar.js');
const en = require('../picker/i18n/en.js');

const ROOT = path.join(__dirname, '..');
const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const DICT = { ar, en };
const ARABIC = /[؀-ۿ]/;
const CONTROLS = /[؜‎‏‪-‮⁦-⁩]/;

function nameOf(lang) {
  return (element, id) => {
    const t = (DATA.templates[element] || []).find((x) => x.id === id);
    return t ? t.name[lang] : null;
  };
}
function fromReady(ready, lang) {
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
  return resolve.resolve({ name: ready.name[lang], selections }, DATA);
}
const text = (identity, lang) => describe.text(identity, DICT[lang], nameOf(lang));
const calm = (lang) =>
  fromReady(
    DATA.identities.find((i) => i.id === 'calm-corporate'),
    lang
  );

test('every ready identity is described in both languages, with its real values and nothing left unfilled', () => {
  assert.ok(DATA.identities.length >= 40);
  for (const ready of DATA.identities) {
    for (const lang of ['ar', 'en']) {
      const id = fromReady(ready, lang);
      const s = text(id, lang);
      const where = `${ready.id} (${lang})`;
      assert.doesNotMatch(s, /\{[a-zA-Z]+\}|undefined|null|NaN|\[object/, `${where}: unfilled or broken value`);
      assert.doesNotMatch(s, CONTROLS, `${where}: direction marks would travel with the copied text`);
      assert.ok(s.includes(id.name), `${where}: the name`);
      for (const mode of ['light', 'dark'])
        for (const role of ['primary', 'background', 'onSurface'])
          assert.ok(s.includes(id.tokens.color[mode][role]), `${where}: ${mode} ${role}`);
      assert.ok(s.includes(id.tokens.font.body.arabic || id.tokens.font.body.latin), `${where}: the body font`);
      for (const r of ['sm', 'md', 'lg']) assert.ok(s.includes(id.tokens.radius[r] + 'px'), `${where}: radius ${r}`);
      assert.ok(s.includes(id.tokens.typeScale.base + 'px'), `${where}: the base size`);
      assert.ok(s.includes(id.extensions.icons.library), `${where}: the icon library`);
      // The template chosen for each element is named in its words.
      for (const e of ['colors', 'fonts', 'buttons', 'cards', 'icons'])
        assert.ok(s.includes(nameOf(lang)(e, id.selections[e].template)), `${where}: the ${e} template name`);
      if (lang === 'en') {
        const rest = s.split(id.name).join('');
        assert.doesNotMatch(rest, ARABIC, `${where}: Arabic in the English text`);
      } else {
        assert.match(s, ARABIC, `${where}: no Arabic in the Arabic text`);
      }
    }
  }
});

test('the same identity always gives the same text, and the text ends with one line break', () => {
  const a = text(calm('ar'), 'ar');
  assert.equal(text(calm('ar'), 'ar'), a);
  assert.ok(a.endsWith('.\n') && !a.endsWith('\n\n'));
});

test('a template changed on top of its values says so; one left as it is does not', () => {
  const id = calm('en');
  assert.doesNotMatch(text(id, 'en'), /adjusted/);
  const label = `Corners — ${nameOf('en')('radius', id.selections.radius.template)}, adjusted:`;
  id.selections.radius.overrides = { md: 10 };
  id.tokens.radius.md = 10;
  const s = text(id, 'en');
  assert.ok(s.includes(label), s);
  assert.ok(s.includes('medium 10px'));
});

test('every value from a fixed list is said in words, in both languages', () => {
  const cases = [
    [
      (id, v) => (id.project.type = v),
      ['landing', 'website', 'web-app', 'dashboard', 'html-page', 'mobile-app', 'desktop-app', 'browser-extension'],
      'describe.type.'
    ],
    [(id, v) => (id.extensions.icons.fill = v), ['outline', 'filled', 'duotone'], 'describe.fill.'],
    [(id, v) => (id.extensions.icons.container = v), ['none', 'circle', 'square', 'rounded'], 'describe.container.'],
    [(id, v) => (id.extensions.icons.weight = v), ['thin', 'light', 'regular', 'bold'], 'describe.weight.'],
    [(id, v) => (id.extensions.motion = v), ['none', 'subtle', 'medium', 'strong'], 'describe.motion.'],
    [(id, v) => (id.extensions.numerals = v), ['latn', 'arab'], 'describe.digits.'],
    [(id, v) => (id.extensions.calendar = v), ['gregory', 'islamic-umalqura'], 'describe.calendar.']
  ];
  const camel = (v) => v.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
  for (const lang of ['ar', 'en']) {
    for (const [set, values, prefix] of cases) {
      for (const v of values) {
        const id = calm(lang);
        set(id, v);
        const words = DICT[lang][prefix + camel(v)];
        assert.ok(words, prefix + v);
        assert.ok(text(id, lang).includes(words), `${lang} ${prefix}${v}`);
      }
    }
  }
  // A value the lists do not know yet is shown as it is rather than dropped.
  const id = calm('en');
  id.extensions.icons.weight = 'duo';
  assert.ok(text(id, 'en').includes('duo stroke'));
});

test('languages and directions: the mirroring line only where Arabic pages exist', () => {
  const id = calm('en');
  for (const [language, direction] of [
    ['ar', 'rtl'],
    ['en', 'ltr'],
    ['ar+en', 'both']
  ]) {
    id.project.language = language;
    id.project.direction = direction;
    const s = text(id, 'en');
    assert.ok(s.includes(en['describe.direction.' + direction]), direction);
    assert.equal(s.includes('In the Arabic interface, mirror:'), direction !== 'ltr', direction);
  }
});

test('one font line when all text shares the same fonts, one per role otherwise', () => {
  const id = calm('en');
  id.tokens.font.heading = { ...id.tokens.font.body };
  id.tokens.font.numerals = { ...id.tokens.font.body };
  let s = text(id, 'en');
  assert.ok(s.includes(en['describe.font.all'] + ': '));
  assert.ok(!s.includes(en['describe.font.heading'] + ': '));
  id.tokens.font.heading = { arabic: 'Marhey', latin: null, fallback: ['sans-serif'] };
  s = text(id, 'en');
  assert.ok(s.includes('- Headings: "Marhey".'), s);
  assert.ok(s.includes('- Body text: "'));
});

test('shadows are written as CSS: several layers, inset, full opacity, and none', () => {
  const id = calm('en');
  id.tokens.shadow.light.sm = [];
  id.tokens.shadow.light.md = [{ x: 0, y: 2, blur: 4, spread: 0, color: '#112233', alpha: 1, inset: true }];
  id.tokens.shadow.light.lg = [
    { x: 0, y: 1, blur: 2, spread: 0, color: '#000000', alpha: 0.1 },
    { x: 0, y: 8, blur: 16, spread: -2, color: '#000000', alpha: 0.2 }
  ];
  const s = text(id, 'en');
  assert.ok(
    s.includes(
      '- Light mode: small none; medium `inset 0px 2px 4px 0px rgb(17 34 51)`; large `0px 1px 2px 0px rgb(0 0 0 / 0.1), 0px 8px 16px -2px rgb(0 0 0 / 0.2)`.'
    ),
    s
  );
});

test('the notes name what the tool filled in and what was left to the AI, only when there is any', () => {
  const id = calm('ar');
  let s = text(id, 'ar');
  assert.ok(!s.includes(ar['describe.autoFilled'].slice(0, 10)));
  id.autoFilled = ['shadows', 'type-scale'];
  id.leaveToAI = ['icons'];
  s = text(id, 'ar');
  assert.ok(s.includes(ar['element.shadows'] + '، ' + ar['element.typeScale']));
  assert.ok(s.includes(ar['describe.leaveToAI'].replace('{list}', ar['element.icons'])));
  assert.ok(s.trimEnd().endsWith(ar['describe.outro']));
});

test('the chosen status style is named with the colors, in both languages; one filled in by default says so', () => {
  for (const lang of ['ar', 'en']) {
    const dict = DICT[lang];
    for (const ready of DATA.identities) {
      const id = fromReady(ready, lang);
      const tpl = DATA.templates.status.find((t) => t.id === ready.templates.status);
      const s = text(id, lang);
      assert.ok(s.includes('- ' + dict['element.status'] + ': ' + tpl.name[lang] + '.'), `${ready.id} ${lang}`);
      // Right after the light and dark line, inside the colors section.
      const colors = s.split('\n\n').find((part) => part.startsWith(dict['element.colors']));
      assert.ok(colors.includes(tpl.name[lang]), `${ready.id} ${lang}: in the colors section`);
    }
    // An older choice without a status: the default is named, and listed as filled automatically.
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) if (e !== 'status') selections[e] = { template: ready.templates[e] };
    const s = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang);
    const classic = DATA.templates.status.find((t) => t.id === 'status-classic').name[lang];
    assert.ok(s.includes('- ' + dict['element.status'] + ': ' + classic + '.'), lang);
    assert.ok(s.includes(dict['describe.autoFilled'].replace('{list}', dict['element.status'])), lang);
  }
});

test('the form fields and alerts styles are named with the buttons and cards, in both languages', () => {
  for (const lang of ['ar', 'en']) {
    const dict = DICT[lang];
    for (const ready of DATA.identities) {
      const s = text(fromReady(ready, lang), lang);
      const part = s.split('\n\n').find((p) => p.startsWith(dict['describe.components']));
      for (const e of ['inputs', 'alerts']) {
        const tpl = DATA.templates[e].find((t) => t.id === ready.templates[e]);
        assert.ok(part.includes('- ' + dict['element.' + e] + ': ' + tpl.name[lang] + '.'), `${ready.id} ${lang} ${e}`);
      }
    }
  }
});

test('a missing text or identity is refused, never written as a key', () => {
  const dict = { ...en };
  delete dict['describe.role.primary'];
  assert.throws(() => describe.text(calm('en'), dict, nameOf('en')), /missing text describe\.role\.primary/);
  assert.throws(() => describe.text(null, en), /no identity/);
  assert.throws(() => describe.text(calm('en'), null), /no dictionary/);
  // Without template names the headings are the element names alone.
  assert.ok(describe.text(calm('en'), en).includes('\nColors:\n'));
});

test('a project type nobody chose is not said; computer and mobile apps get the note on px values', () => {
  const id = calm('en');
  assert.ok(text(id, 'en').includes('- Type: web app.'));
  const unsaid = describe.text(id, en, nameOf('en'), { typeChosen: false });
  assert.ok(!unsaid.includes('- Type:'));
  for (const [type, words, native] of [
    ['mobile-app', 'mobile app', true],
    ['desktop-app', 'desktop app', true],
    ['browser-extension', 'browser extension', false],
    ['website', 'website', false]
  ]) {
    id.project.type = type;
    const s = text(id, 'en');
    assert.ok(s.includes(`- Type: ${words}.`), type);
    assert.equal(s.includes(en['describe.native']), native, type);
    assert.equal(text(id, 'ar').includes(ar['describe.native']), native, type);
  }
});

test('numbers, dates and currency: one line per part for a chosen locale; an older identity keeps its one line', () => {
  for (const lang of ['ar', 'en']) {
    const old = calm(lang);
    delete old.extensions.currency;
    delete old.extensions.phone;
    delete old.extensions.address;
    const before = text(old, lang);
    assert.ok(before.includes(DICT[lang]['describe.numerals'].split(':')[0]), lang);
    assert.ok(!before.includes(DICT[lang]['element.locale'] + ' — '), lang);

    const selections = {};
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections.locale = { template: 'locale-sa-official' };
    const id = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const s = text(id, lang);
    const lines = s.split('\n');
    const at = lines.indexOf(`${DICT[lang]['element.locale']} — ${nameOf(lang)('locale', 'locale-sa-official')}:`);
    assert.ok(at > 0, lang);
    assert.equal(
      lines.slice(at + 1).findIndex((l) => l === ''),
      6,
      `${lang}: six lines in the part`
    );
    assert.ok(s.includes(DICT[lang]['describe.calendar.both']), lang);
    assert.ok(s.includes(DICT[lang]['describe.currency.symbol']), lang);
    assert.ok(s.includes(DICT[lang]['describe.address.full']), lang);
    assert.ok(s.includes(require('../picker/js/core/locale.js').sampleDate(lang, 'arab', 'both')), lang);
    // The direction's single numerals line is not repeated.
    const oldLine = DICT[lang]['describe.numerals']
      .replace('{digits}', DICT[lang]['describe.digits.arab'])
      .replace('{calendar}', DICT[lang]['describe.calendar.both']);
    assert.ok(!s.includes(oldLine), lang);
    assert.doesNotMatch(s, CONTROLS, lang);
    if (lang === 'en') assert.doesNotMatch(s.split(id.name).join(''), ARABIC);
  }
});

test('account screens: one line (layout, method, providers, sign-up) only for an identity that chose them', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const chosen = calm(lang);
    const s = text(chosen, lang);
    const lines = s.split('\n');
    const at = lines.indexOf(`${D['element.account']} — ${nameOf(lang)('account', 'account-card')}:`);
    assert.ok(at > 0, `${lang}: the account part`);
    // One line, then the part ends.
    assert.equal(lines[at + 2], '', lang);
    const want = D['describe.account']
      .replace('{layout}', D['describe.account.layout.card'])
      .replace('{method}', D['describe.account.method.password'])
      .replace(
        '{providers}',
        [D['describe.account.provider.google'], D['describe.account.provider.apple']].join(D['export.listSeparator'])
      )
      .replace('{signup}', D['describe.account.signup.short']);
    assert.equal(lines[at + 1], '- ' + want, lang);
    // No provider: said so.
    const none = structuredClone(chosen);
    none.extensions.account.providers = [];
    assert.ok(text(none, lang).includes(D['describe.account.provider.none']), lang);
    // An identity made before the element: no account part, and the rest of the text as it was.
    const old = structuredClone(chosen);
    delete old.extensions.account;
    const before = text(old, lang);
    assert.ok(!before.includes(D['element.account'] + ' — '), lang);
    assert.equal(before, s.replace(lines[at - 1] + '\n' + lines[at] + '\n' + lines[at + 1] + '\n', ''), lang);
  }
});

test('charts: one line each for the chart colors, the chart style and the number cards, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const chosen = calm(lang);
    const s = text(chosen, lang);
    const lines = s.split('\n');
    const ch = chosen.extensions.chart;
    // Chart colors: the series in order, the sequential ends and the diverging colors, in light mode.
    const at = lines.indexOf(
      `${D['element.chartColors']} — ${nameOf(lang)('chart-colors', chosen.selections['chart-colors'].template)}:`
    );
    assert.ok(at > 0, `${lang}: the chart colors part`);
    assert.equal(lines[at + 2], '', lang);
    const cl = ch.colors.light;
    assert.equal(
      lines[at + 1],
      '- ' +
        D['describe.chartColors']
          .replace('{series}', cl.categorical.join(D['export.listSeparator']))
          .replace('{low}', cl.sequential[0])
          .replace('{high}', cl.sequential[4])
          .replace('{divLow}', cl.diverging[0])
          .replace('{divMid}', cl.diverging[1])
          .replace('{divHigh}', cl.diverging[2]),
      lang
    );
    // The chart and number style: its nine parts in words.
    const st = lines.indexOf(`${D['element.charts']} — ${nameOf(lang)('charts', chosen.selections.charts.template)}:`);
    assert.ok(st > at, `${lang}: the chart style part`);
    assert.equal(
      lines[st + 1],
      '- ' +
        D['describe.charts']
          .replace('{bars}', D['describe.charts.bars.rounded'])
          .replace('{lines}', D['describe.charts.lines.straight'])
          .replace('{weight}', D['describe.charts.weight.thin'])
          .replace('{area}', D['describe.charts.area.none'])
          .replace('{grid}', D['describe.charts.grid.light'])
          .replace('{labels}', D['describe.charts.labels.axis'])
          .replace('{numbers}', D['describe.charts.numbers.full'])
          .replace('{delta}', D['describe.charts.delta.arrowColor'])
          .replace('{live}', D['describe.charts.live.dot']),
      lang
    );
    // Number cards: a line among the components.
    const kpiLine = '- ' + D['describe.kpi'].replace('{name}', nameOf(lang)('kpi', chosen.extensions.components.kpi));
    assert.ok(lines.includes(kpiLine), lang);
    assert.doesNotMatch(s, CONTROLS, lang);
    if (lang === 'en') assert.doesNotMatch(s.split(chosen.name).join(''), ARABIC);
    // An identity made before the elements: none of the three, and the rest of the text as it was.
    const old = structuredClone(chosen);
    delete old.extensions.chart;
    delete old.extensions.components.kpi;
    const before = text(old, lang);
    assert.ok(!before.includes(D['element.chartColors'] + ' — '), lang);
    assert.ok(!before.includes(D['element.charts'] + ' — '), lang);
    assert.ok(!before.includes(kpiLine), lang);
    const without = lines
      .filter((l, i) => !(i >= at - 1 && i <= at + 1) && !(i >= st - 1 && i <= st + 1) && l !== kpiLine)
      .join('\n');
    assert.equal(before, without, lang);
    // Each one alone: only the style chosen gives only its part.
    const styleOnly = structuredClone(chosen);
    delete styleOnly.extensions.chart.colors;
    const t2 = text(styleOnly, lang);
    assert.ok(!t2.includes(D['element.chartColors'] + ' — '), lang);
    assert.ok(t2.includes(D['element.charts'] + ' — '), lang);
  }
});

test('websites: one line each for the header, the footer and the site extras, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (s, v) => s.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'clean-store');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections.header = { template: 'header-pill', overrides: { sticky: 'hide-on-scroll' } };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const s = text(chosen, lang);
    const lines = s.split('\n');
    const at = lines.indexOf(D['describe.site'] + ':');
    assert.ok(at > 0, `${lang}: the website part`);
    const headerLine =
      '- ' +
      fill(D['describe.header'], {
        name: nameOf(lang)('header', 'header-pill'),
        sticky: D['describe.header.sticky.hide'],
        menu: D['describe.header.menu.sheet']
      });
    const footerLine = '- ' + fill(D['describe.footer'], { name: nameOf(lang)('footer', 'footer-trust') });
    const extrasLine =
      '- ' +
      fill(D['describe.siteExtras'], {
        whatsapp: D['describe.extras.whatsapp.pill'],
        announce: D['describe.extras.announce.rotating'],
        cookies: D['describe.extras.cookies.card'],
        language: D['describe.extras.language.text'],
        toTop: D['describe.extras.toTop.button'],
        stickyCta: D['describe.extras.stickyCta.mobile']
      });
    assert.deepEqual(lines.slice(at + 1, at + 4), [headerLine, footerLine, extrasLine], lang);
    assert.doesNotMatch(s, CONTROLS, lang);
    if (lang === 'en') assert.doesNotMatch(s.split(chosen.name).join(''), ARABIC);
    // An identity made before the elements: no website part, and the rest of the text as it was.
    const old = structuredClone(chosen);
    delete old.extensions.site;
    delete old.extensions.components.header;
    delete old.extensions.components.footer;
    const before = text(old, lang);
    assert.ok(!before.includes(D['describe.site']), lang);
    // (Part B's first screen and ready sections, and part C's store and payment, follow in their own lines: see below.)
    const partB = lines.slice(at + 4, at + 7);
    assert.ok(partB[0].startsWith('- ' + D['describe.hero'].split('{')[0]), lang);
    assert.ok(partB[1].startsWith('- ' + D['describe.sections'].split('{')[0]), lang);
    assert.ok(partB[2].startsWith('- ' + D['describe.commerce'].split('{')[0]), lang);
    assert.equal(
      before,
      s.replace([lines[at], headerLine, footerLine, extrasLine, ...partB, '', ''].join('\n'), ''),
      lang
    );
    // The extras alone: only their line, the parts set to none said so.
    const extrasOnly = structuredClone(old);
    extrasOnly.extensions.site = {
      extras: {
        whatsapp: 'none',
        announce: 'none',
        cookies: 'none',
        language: 'short',
        toTop: 'none',
        stickyCta: 'none'
      }
    };
    const e = text(extrasOnly, lang).split('\n');
    const ea = e.indexOf(D['describe.site'] + ':');
    assert.equal(
      e[ea + 1],
      '- ' +
        fill(D['describe.siteExtras'], {
          whatsapp: D['describe.extras.none'],
          announce: D['describe.extras.none'],
          cookies: D['describe.extras.none'],
          language: D['describe.extras.language.short'],
          toTop: D['describe.extras.none'],
          stickyCta: D['describe.extras.none']
        }),
      lang
    );
    assert.ok(!e[ea + 2] || !e[ea + 2].startsWith('- ' + D['describe.header'].split('{')[0]), lang);
  }
});

test('websites part B: one line each for the first screen and the ready sections, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections.hero = { template: 'hero-overlay', overrides: { cta: 'two' } };
    selections.sections = { template: 'sections-bold' };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.site'] + ':');
    const heroLine =
      '- ' +
      fill(D['describe.hero'], {
        name: nameOf(lang)('hero', 'hero-overlay'),
        layout: D['gallery.v.overlay'],
        align: D['gallery.v.start'],
        media: D['gallery.v.shapes'],
        cta: D['gallery.v.two'],
        trust: D['gallery.v.none']
      });
    assert.equal(lines[at + 4], heroLine, lang);
    const sec = lines[at + 5];
    assert.ok(
      sec.startsWith(
        '- ' + fill(D['describe.sections'], { name: nameOf(lang)('sections', 'sections-bold') }).split('{')[0]
      ),
      lang
    );
    for (const w of [
      D['gallery.v.beforeAfter'],
      D['gallery.v.marquee'],
      D['gallery.v.rise'],
      D['describe.sections.exit.once']
    ])
      assert.ok(sec.includes(w), `${lang} ${w}`);
    assert.doesNotMatch(sec, /\{/, lang);
    // Without them (an identity made before part B): no such lines.
    const old = structuredClone(chosen);
    delete old.extensions.site.hero;
    delete old.extensions.site.sections;
    const t2 = text(old, lang);
    assert.ok(!t2.includes(D['describe.hero'].split('{')[0]), lang);
    assert.ok(!t2.includes(D['describe.sections'].split('{')[0]), lang);
    // The first screen alone still opens the website part.
    const heroOnly = structuredClone(old);
    heroOnly.extensions.site = { hero: chosen.extensions.site.hero };
    delete heroOnly.extensions.components.header;
    delete heroOnly.extensions.components.footer;
    const h = text(heroOnly, lang).split('\n');
    assert.equal(h[h.indexOf(D['describe.site'] + ':') + 1], heroLine, lang);
  }
});

test('websites part C: one line for the store and payment, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections.commerce = { template: 'commerce-boutique', overrides: { payments: 'mada,cod' } };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.site'] + ':');
    const want =
      '- ' +
      fill(D['describe.commerce'], {
        name: nameOf(lang)('commerce', 'commerce-boutique'),
        productCard: D['gallery.v.overlayCard'],
        rating: D['gallery.v.stars'],
        cart: D['gallery.v.drawer'],
        checkout: D['gallery.v.steps'],
        payments: D['gallery.pay.mada'] + D['export.listSeparator'] + D['gallery.pay.cod'],
        installments: D['gallery.v.tamara'],
        invoice: D['gallery.v.vatInvoice']
      });
    assert.equal(lines[at + 6], want, lang);
    assert.doesNotMatch(lines[at + 6], /\{/, lang);
    // No payment method listed: said in words.
    selections.commerce = { template: 'commerce-minimal', overrides: { payments: '' } };
    const none = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang);
    assert.ok(none.includes(D['describe.commerce.payments.none']), lang);
    // Without it (an identity made before part C): no such line; alone, it still opens the website part.
    const old = structuredClone(chosen);
    delete old.extensions.site.commerce;
    assert.ok(!text(old, lang).includes(D['describe.commerce'].split('{')[0]), lang);
    const alone = structuredClone(chosen);
    alone.extensions.site = { commerce: chosen.extensions.site.commerce };
    delete alone.extensions.components.header;
    delete alone.extensions.components.footer;
    const a = text(alone, lang).split('\n');
    assert.equal(a[a.indexOf(D['describe.site'] + ':') + 1], want, lang);
  }
});

test('the scroll story: one line, only where there is one and the identity moves', () => {
  for (const lang of ['ar', 'en']) {
    const D = lang === 'ar' ? ar : en;
    const start = D['describe.sections.story'].split('{')[0];
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const make = (story, motion) => {
      const selections = {};
      for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
      selections.motion = { template: motion };
      selections.sections = { template: 'sections-simple', overrides: { story } };
      return text(resolve.resolve({ name: 'x', project: { type: 'landing' }, selections }, DATA), lang);
    };
    for (const v of ['grow', 'turn', 'steps'])
      assert.ok(make(v, 'motion-medium').includes(start + D['gallery.v.' + v]), lang + ' ' + v);
    assert.ok(!make('none', 'motion-medium').includes(start), lang);
    assert.ok(!make('grow', 'motion-none').includes(start), lang);
  }
});

test('mobile apps: one line each for the app shell and the app icon, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections['mobile-shell'] = { template: 'shell-android', overrides: { nav: 'top-tabs', touch: '44' } };
    selections['app-icon'] = { template: 'icon-letter', overrides: { glyph: 'bell' } };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.app'] + ':');
    assert.ok(at > lines.indexOf(D['describe.site'] + ':'), lang);
    const shell =
      '- ' +
      fill(D['describe.mobileShell'], {
        name: nameOf(lang)('mobile-shell', 'shell-android'),
        platform: D['gallery.shell.platform.android'],
        nav: D['gallery.shell.nav.topTabs'],
        header: D['gallery.shell.header.inline'],
        sheet: D['gallery.shell.sheet.half'],
        list: D['gallery.shell.list.plain'],
        swipe: D['gallery.shell.swipe.on'],
        refresh: D['gallery.shell.refresh.on'],
        haptics: D['gallery.shell.haptics.rich'],
        touch: D['gallery.shell.touch.apple']
      });
    const icon =
      '- ' +
      fill(D['describe.appIcon'], {
        name: nameOf(lang)('app-icon', 'icon-letter'),
        icon: D['gallery.appIcon.icon.letter'],
        splash: D['gallery.appIcon.splash.brandFill'],
        notification: D['gallery.appIcon.notification.rich'],
        glyph: D['gallery.appIcon.glyph.bell']
      });
    assert.equal(lines[at + 1], shell, lang);
    assert.equal(lines[at + 2], icon, lang);
    for (const l of [shell, icon]) assert.doesNotMatch(l, /\{/, lang);
    // Without them (an identity made before the elements): no such heading nor lines.
    const old = structuredClone(chosen);
    delete old.extensions.app;
    const t2 = text(old, lang);
    assert.ok(!t2.includes(D['describe.app']), lang);
    assert.ok(!t2.includes(D['describe.mobileShell'].split('{')[0]), lang);
    // The icon alone still opens the part.
    const iconOnly = structuredClone(chosen);
    iconOnly.extensions.app = { icon: chosen.extensions.app.icon };
    const a = text(iconOnly, lang).split('\n');
    assert.equal(a[a.indexOf(D['describe.app'] + ':') + 1], icon, lang);
  }
});

test('mobile apps part B: one line for the core app screens, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections['app-flows'] = { template: 'flows-secure', overrides: { welcome: 'video', permissions: 'inline' } };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.app'] + ':');
    const flows =
      '- ' +
      fill(D['describe.appFlows'], {
        name: nameOf(lang)('app-flows', 'flows-secure'),
        welcome: D['gallery.flows.welcome.video'],
        permissions: D['gallery.flows.permissions.inline'],
        biometric: D['gallery.flows.biometric.both'],
        paywall: D['gallery.flows.paywall.plans'],
        rating: D['gallery.flows.rating.thumbs'],
        offline: D['gallery.flows.offline.screen'],
        update: D['gallery.flows.update.forced']
      });
    // After the shell and the icon.
    assert.equal(lines[at + 3], flows, lang);
    assert.doesNotMatch(flows, /\{/, lang);
    // The flows alone still open the part; without them, no such line.
    const alone = structuredClone(chosen);
    alone.extensions.app = { flows: chosen.extensions.app.flows };
    const a = text(alone, lang).split('\n');
    assert.equal(a[a.indexOf(D['describe.app'] + ':') + 1], flows, lang);
    const without = structuredClone(chosen);
    delete without.extensions.app.flows;
    assert.ok(!text(without, lang).includes(D['describe.appFlows'].split('{')[0]), lang);
  }
});

test('web apps: one line each for the web app shell and the data tables, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections['web-shell'] = { template: 'webshell-pro', overrides: { sidebar: 'top', save: 'manual' } };
    selections['data-table'] = { template: 'table-sticky' };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.webApp'] + ':');
    assert.ok(at > lines.indexOf(D['describe.app'] + ':'), lang);
    const shell =
      '- ' +
      fill(D['describe.webShell'], {
        name: nameOf(lang)('web-shell', 'webshell-pro'),
        sidebar: D['gallery.webShell.sidebar.top'],
        topbar: D['gallery.webShell.topbar.search'],
        density: D['gallery.webShell.density.compact'],
        palette: D['gallery.webShell.palette.on'],
        shortcuts: D['gallery.webShell.shortcuts.on'],
        notifications: D['gallery.webShell.notifications.panel'],
        save: D['gallery.webShell.save.manual'],
        undo: D['gallery.webShell.undo.toast'],
        offline: D['gallery.webShell.offline.banner']
      });
    const table =
      '- ' +
      fill(D['describe.dataTable.sticky'], {
        name: nameOf(lang)('data-table', 'table-sticky'),
        phone: D['describe.dataTable.scroll']
      });
    assert.equal(lines[at + 1], shell, lang);
    assert.equal(lines[at + 2], table, lang);
    assert.doesNotMatch(shell + table, /\{/, lang);
    // A cards table without a sticky column.
    selections['data-table'] = { template: 'table-cards' };
    const cards = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang).split('\n');
    assert.equal(
      cards[cards.indexOf(D['describe.webApp'] + ':') + 2],
      '- ' +
        fill(D['describe.dataTable'], {
          name: nameOf(lang)('data-table', 'table-cards'),
          phone: D['describe.dataTable.cards']
        }),
      lang
    );
    // Each alone still opens the part; without both, no part.
    const alone = structuredClone(chosen);
    delete alone.extensions.webApp.shell;
    const a = text(alone, lang).split('\n');
    assert.equal(a[a.indexOf(D['describe.webApp'] + ':') + 1], table, lang);
    const without = structuredClone(chosen);
    delete without.extensions.webApp;
    delete without.extensions.components.table;
    assert.ok(!text(without, lang).includes(D['describe.webApp']), lang);
  }
});

test('desktop apps: one line for the desktop app shell, only when chosen, with the platform shortcut key', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections['desktop-shell'] = { template: 'deskshell-windows', overrides: { tray: 'none', density: 'compact' } };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.desktopApp'] + ':');
    assert.ok(at > lines.indexOf(D['describe.webApp'] + ':'), lang);
    const line =
      '- ' +
      fill(D['describe.desktopShell'], {
        name: nameOf(lang)('desktop-shell', 'deskshell-windows'),
        platform: D['gallery.deskShell.platform.windows'],
        window: D['gallery.deskShell.window.unified'],
        sidebar: D['gallery.deskShell.sidebar.translucent'],
        toolbar: D['gallery.deskShell.toolbar.labels'],
        statusbar: D['gallery.deskShell.statusbar.on'],
        tabs: D['gallery.deskShell.tabs.on'],
        density: D['gallery.deskShell.density.compact'],
        tray: D['gallery.deskShell.tray.none'],
        badge: D['gallery.deskShell.badge.on'],
        notify: D['gallery.deskShell.notify.banner'],
        mod: 'Ctrl'
      });
    assert.equal(lines[at + 1], line, lang);
    assert.doesNotMatch(line, /\{/, lang);
    // On a Mac the shortcuts are written with ⌘.
    selections['desktop-shell'] = { template: 'deskshell-mac' };
    const mac = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang).split('\n');
    assert.match(mac[mac.indexOf(D['describe.desktopApp'] + ':') + 1], /⌘/, lang);
    // Not chosen: no part.
    delete selections['desktop-shell'];
    const none = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang);
    assert.ok(!none.includes(D['describe.desktopApp']), lang);
  }
});

test('browser extensions: one line each for the look and the pages, only when chosen', () => {
  for (const lang of ['ar', 'en']) {
    const D = DICT[lang];
    const fill = (str, v) => str.replace(/\{([a-zA-Z]+)\}/g, (all, k) => (k in v ? v[k] : all));
    const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
    const selections = {};
    for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
    selections['ext-shell'] = { template: 'extshell-sidepanel', overrides: { 'badge-color': 'danger' } };
    selections['ext-pages'] = { template: 'extpages-full', overrides: { 'whats-new': 'badge-dot' } };
    const chosen = resolve.resolve({ name: ready.name[lang], selections }, DATA);
    const lines = text(chosen, lang).split('\n');
    const at = lines.indexOf(D['describe.browserExt'] + ':');
    assert.ok(at > lines.indexOf(D['describe.desktopApp'] + ':'), lang);
    const shell =
      '- ' +
      fill(D['describe.extShell'], {
        name: nameOf(lang)('ext-shell', 'extshell-sidepanel'),
        popup: D['gallery.extShell.popup.wide'],
        layout: D['gallery.extShell.layout.list'],
        icon: D['gallery.extShell.icon.glyph'],
        badge: D['gallery.extShell.badge.count'],
        badgeColor: D['gallery.extShell.badgeColor.danger'],
        settings: D['gallery.extShell.settings.sidePanel'],
        inpage: D['gallery.extShell.inpage.card'],
        browser: D['gallery.extShell.browser.chromium']
      });
    const pages =
      '- ' +
      fill(D['describe.extPages'], {
        name: nameOf(lang)('ext-pages', 'extpages-full'),
        welcome: D['gallery.extPages.welcome.steps'],
        permissions: D['gallery.extPages.permissions.explain'],
        contextMenu: D['gallery.extPages.contextMenu.submenu'],
        omnibox: D['gallery.extPages.omnibox.on'],
        newtab: D['gallery.extPages.newtab.dashboard'],
        siteToggle: D['gallery.extPages.siteToggle.both'],
        whatsNew: D['gallery.extPages.whatsNew.badgeDot'],
        uninstall: D['gallery.extPages.uninstall.survey']
      });
    assert.equal(lines[at + 1], shell, lang);
    assert.equal(lines[at + 2], pages, lang);
    assert.doesNotMatch(shell + pages, /\{/, lang);
    // Only the pages chosen: one line under the head.
    delete selections['ext-shell'];
    const onlyPages = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang).split('\n');
    const at2 = onlyPages.indexOf(D['describe.browserExt'] + ':');
    assert.ok(onlyPages[at2 + 1].startsWith('- ' + D['describe.extPages'].split('{')[0]), lang);
    // Neither: no part.
    delete selections['ext-pages'];
    const none = text(resolve.resolve({ name: ready.name[lang], selections }, DATA), lang);
    assert.ok(!none.includes(D['describe.browserExt']), lang);
  }
});
