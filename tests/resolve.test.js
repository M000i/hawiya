'use strict';
// Task 2.4 (R-070, R-091): choices (a template per element + adjustments) → a complete identity
// that passes the identity checker, the same every time.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const resolve = require('../picker/js/core/resolve.js');
const validate = require('../picker/js/core/validate.js');
const bundle = require('../picker/js/core/bundle.js');
const generate = require('../picker/js/core/generate.js');
const build = require('../tools/build.js');
const { launch } = require('./helpers/chrome.js');

const ROOT = path.join(__dirname, '..');
const LIB = path.join(ROOT, 'library');
const DATA = build.select(build.load(LIB)).data;
const E = resolve.ELEMENTS;

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.keys(o).forEach((k) => deepFreeze(o[k]));
  }
  return o;
}
// The page's data is frozen; resolve must never try to change it.
const FROZEN = deepFreeze(JSON.parse(JSON.stringify(DATA)));

function fromIdentity(id) {
  const ready = DATA.identities.find((i) => i.id === id);
  const selections = {};
  for (const e of E) selections[e] = { template: ready.templates[e] };
  return { name: ready.name.ar, selections };
}
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const refused = (fn, pattern) =>
  assert.throws(fn, (e) => {
    assert.equal(e.name, 'ResolveError');
    assert.ok(Array.isArray(e.problems) && e.problems.length > 0);
    assert.match(e.problems.join(' | '), pattern);
    return true;
  });

test('both starter identities resolve to identities that pass the checker', () => {
  for (const id of ['calm-corporate', 'warm-friendly']) {
    const choices = fromIdentity(id);
    const identity = resolve.resolve(choices, FROZEN);
    const v = validate.check('identity', identity);
    assert.equal(v.valid, true, `${id}: ${JSON.stringify(v.errors)}`);
    // Arabic default line height (R-091).
    assert.ok(identity.tokens.font.lineHeight.ar >= 1.6 && identity.tokens.font.lineHeight.ar <= 1.8, id);
    // Every choice is recorded, with no adjustments.
    assert.deepEqual(Object.keys(identity.selections), E);
    for (const e of E) assert.deepEqual(identity.selections[e], { template: choices.selections[e].template });
    assert.deepEqual(identity.extensions.components, {
      button: choices.selections.buttons.template,
      card: choices.selections.cards.template,
      input: choices.selections.inputs.template,
      alert: choices.selections.alerts.template,
      kpi: choices.selections.kpi.template,
      header: choices.selections.header.template,
      footer: choices.selections.footer.template,
      table: choices.selections['data-table'].template
    });
    assert.deepEqual(identity.autoFilled, []);
    assert.deepEqual(identity.leaveToAI, []);
  }
});

test('values come from the chosen templates', () => {
  const calm = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  assert.deepEqual(calm.project, {
    language: 'ar',
    direction: 'rtl',
    platform: 'web',
    type: 'web-app',
    contrast: 'AA'
  });
  assert.equal(calm.tokens.color.light.primary, '#2563eb');
  assert.equal(calm.tokens.color.ramps.primary.includes('#2563eb'), true);
  assert.equal(calm.tokens.color.ramps.secondary.includes('#7c3aed'), true);
  assert.deepEqual(calm.tokens.font.body, {
    arabic: 'IBM Plex Sans Arabic',
    latin: 'IBM Plex Sans',
    fallback: ['system-ui', 'sans-serif'],
    latinSizeAdjust: 1
  });
  assert.deepEqual(calm.tokens.font.lineHeight, { ar: 1.7, en: 1.5 });
  assert.deepEqual(calm.tokens.typeScale, { base: 16, ratio: 1.25, steps: [12.8, 16, 20, 25, 31.25, 39.06] });
  assert.deepEqual(calm.tokens.radius, { sm: 4, md: 8, lg: 12, full: 9999 });
  assert.deepEqual(calm.tokens.shadow.light.lg, [
    { x: 0, y: 12, blur: 32, spread: -4, color: '#000000', alpha: 0.12 },
    { x: 0, y: 2, blur: 4, spread: 0, color: '#000000', alpha: 0.05 }
  ]);
  assert.deepEqual(calm.tokens.spacing, { unit: 4, scale: [0, 4, 8, 12, 16, 24, 32, 48, 64] });
  assert.deepEqual(calm.extensions.icons, { library: 'lucide', weight: 'regular', fill: 'outline', container: 'none' });
  assert.deepEqual(calm.extensions.rtl, {
    logicalProperties: true,
    mirror: ['arrow', 'chevron', 'undo', 'redo'],
    neverMirror: ['clock', 'play', 'check', 'media']
  });
  assert.equal(calm.extensions.numerals, 'latn');
  assert.equal(calm.extensions.calendar, 'gregory');

  const warm = resolve.resolve(fromIdentity('warm-friendly'), FROZEN);
  assert.deepEqual([warm.project.language, warm.project.direction], ['ar+en', 'both']);
  // Cairo draws both scripts: no size adjustment between two copies of the same family.
  assert.deepEqual(warm.tokens.font.heading, {
    arabic: 'Cairo',
    latin: 'Cairo',
    fallback: ['system-ui', 'sans-serif']
  });
  assert.equal(warm.tokens.font.lineHeight.ar, 1.8);
  assert.deepEqual(warm.tokens.typeScale.steps, [12, 16, 21.33, 28.43, 37.9, 50.52]);
  assert.deepEqual(warm.tokens.shadow.dark.sm, [{ x: 0, y: 1, blur: 2, spread: 0, color: '#000000', alpha: 0.5 }]);
});

test('the language follows the direction template', () => {
  const pairs = { 'direction-rtl': ['ar', 'rtl'], 'direction-ltr': ['en', 'ltr'], 'direction-both': ['ar+en', 'both'] };
  for (const [tpl, want] of Object.entries(pairs)) {
    const c = fromIdentity('calm-corporate');
    c.selections.direction = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.deepEqual([id.project.language, id.project.direction], want);
  }
});

test('adjustments are applied, normalized and recorded', () => {
  const c = fromIdentity('calm-corporate');
  c.selections.colors.overrides = { secondary: '#D97706', primary: '#3B82F6' };
  c.selections.fonts.overrides = { 'latin-size-adjust': 0.94 };
  c.selections['type-scale'].overrides = {
    ratio: 1.2,
    base: 18,
    steps: 5,
    below: 0,
    'line-height-ar': 1.65,
    'line-height-en': 1.4
  };
  c.selections.radius.overrides = { md: 20 };
  c.selections.icons.overrides = { fill: 'duotone', container: 'circle' };
  c.selections.spacing.overrides = { unit: 6 };
  // The numerals and the calendar are the locale's adjustments now (add-ons batch 2).
  c.selections.locale = { template: 'locale-sa-modern', overrides: { numerals: 'arab', calendar: 'islamic-umalqura' } };
  c.project = { type: 'dashboard', contrast: 'AAA' };
  c.selections.motion = { template: 'motion-none' };
  c.autoFilled = ['shadows'];
  c.leaveToAI = ['illustrations'];
  const id = resolve.resolve(c, FROZEN);
  assert.equal(validate.check('identity', id).valid, true);
  assert.equal(id.tokens.color.light.primary, '#3b82f6');
  assert.ok(id.tokens.color.ramps.secondary.includes('#d97706'));
  assert.equal(id.tokens.font.numerals.latinSizeAdjust, 0.94);
  assert.deepEqual(id.tokens.font.lineHeight, { ar: 1.65, en: 1.4 });
  assert.deepEqual(id.tokens.typeScale, { base: 18, ratio: 1.2, steps: [18, 21.6, 25.92, 31.1, 37.32] });
  assert.deepEqual(id.tokens.radius, { sm: 4, md: 20, lg: 12, full: 9999 });
  assert.deepEqual([id.extensions.icons.fill, id.extensions.icons.container], ['duotone', 'circle']);
  // 4-px scale resized to a 6-px unit: 0, 4, 8, 12, 16, 24, 32, 48, 64 → ×1.5.
  assert.deepEqual(id.tokens.spacing, { unit: 6, scale: [0, 6, 12, 18, 24, 36, 48, 72, 96] });
  assert.deepEqual([id.extensions.numerals, id.extensions.calendar], ['arab', 'islamic-umalqura']);
  assert.deepEqual(id.project, {
    language: 'ar',
    direction: 'rtl',
    platform: 'web',
    type: 'dashboard',
    contrast: 'AAA'
  });
  assert.equal(id.extensions.motion, 'none');
  assert.deepEqual(id.autoFilled, ['shadows']);
  assert.deepEqual(id.leaveToAI, ['illustrations']);
  // Recorded lowercase and in a fixed key order.
  assert.deepEqual(id.selections.colors, {
    template: 'palette-blue',
    overrides: { primary: '#3b82f6', secondary: '#d97706' }
  });
  assert.deepEqual(Object.keys(id.selections['type-scale'].overrides), [
    'base',
    'below',
    'line-height-ar',
    'line-height-en',
    'ratio',
    'steps'
  ]);
  // A compact scale with half-unit steps rounds half up: 2 × 5/4 = 2.5 → 3.
  const d = fromIdentity('calm-corporate');
  d.selections.spacing = { template: 'spacing-compact', overrides: { unit: 5 } };
  assert.deepEqual(resolve.resolve(d, FROZEN).tokens.spacing.scale, [0, 3, 5, 10, 15, 20, 30, 40, 60]);
});

// Task 9.1 (CHG-8, R-109, B-125): a template's font names reach the identity without the spaces around them.
test('font names reach the identity trimmed, so the identity passes the checker', () => {
  const data = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const t = data.templates.fonts.find((x) => x.id === 'pair-tajawal-manrope');
  Object.assign(t.extras, {
    arabic: ' Tajawal ',
    latin: 'Manrope  ',
    headingLatin: ' Inter',
    numeralsFont: ' system-ui '
  });
  const calm = data.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const [element, template] of Object.entries(calm.templates)) selections[element] = { template };
  selections.fonts = { template: 'pair-tajawal-manrope' };
  const id = resolve.resolve({ name: 'T', selections }, data);
  assert.equal(id.tokens.font.body.arabic, 'Tajawal');
  assert.equal(id.tokens.font.body.latin, 'Manrope');
  assert.equal(id.tokens.font.heading.latin, 'Inter');
  // a numerals family of its own takes the Latin place, first in the stack (B-120)
  assert.equal(id.tokens.font.numerals.latin, 'system-ui');
  assert.equal(id.tokens.font.numerals.arabic, 'Tajawal');
  // The pair is still one of two different families, so its size adjustment is kept.
  assert.equal(id.tokens.font.body.latinSizeAdjust, 0.85);
  assert.equal(validate.check('identity', id).valid, true);
});

test('same choices give the same identity, whatever the key order', () => {
  const a = fromIdentity('warm-friendly');
  a.selections.colors.overrides = { primary: '#123456', secondary: '#abcdef' };
  const b = { selections: {}, name: a.name };
  for (const e of [...E].reverse()) b.selections[e] = { ...a.selections[e] };
  b.selections.colors = { overrides: { secondary: '#ABCDEF', primary: '#123456' }, template: 'palette-teal' };
  const one = JSON.stringify(resolve.resolve(a, FROZEN));
  assert.equal(JSON.stringify(resolve.resolve(a, FROZEN)), one);
  assert.equal(JSON.stringify(resolve.resolve(b, FROZEN)), one);
  assert.equal(JSON.stringify(resolve.resolve(a, DATA)), one, 'frozen or not, same result');
});

test('the identity shares nothing with the library: changing it leaves the data untouched', () => {
  const before = JSON.stringify(DATA);
  const id = resolve.resolve(fromIdentity('calm-corporate'), DATA);
  id.extensions.rtl.mirror.push('x');
  id.tokens.font.body.fallback.push('serif');
  id.tokens.spacing.scale[1] = 99;
  id.tokens.shadow.light.md[0].x = 9;
  assert.equal(JSON.stringify(DATA), before);
});

test('every template combination and adjustment either gives a valid identity or is refused (2,000 seeded tries)', () => {
  const rand = rng(2_04);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const num = (lo, hi, dp) => Number((lo + rand() * (hi - lo)).toFixed(dp));
  const hex = () => '#' + Array.from({ length: 6 }, () => pick('0123456789abcdefABCDEF'.split(''))).join('');
  let ok = 0;
  let no = 0;
  for (let i = 0; i < 2000; i++) {
    const c = { name: pick(['هوية', 'Brand', ' مؤسسي هادئ ', 'A']), selections: {} };
    for (const e of E) c.selections[e] = { template: pick(DATA.templates[e]).id };
    if (rand() < 0.5)
      c.selections.colors.overrides = rand() < 0.5 ? { primary: hex() } : { primary: hex(), secondary: hex() };
    const font = DATA.templates.fonts.find((t) => t.id === c.selections.fonts.template).extras;
    if (rand() < 0.3 && font.arabic && font.latin && font.arabic !== font.latin)
      c.selections.fonts.overrides = { 'latin-size-adjust': num(0.5, 2, 2) };
    if (rand() < 0.4) {
      const steps = 3 + Math.floor(rand() * 10);
      c.selections['type-scale'].overrides = {
        base: num(10, 32, 1),
        ratio: num(1.01, 2, 3),
        steps,
        below: Math.floor(rand() * steps),
        'line-height-ar': num(1, 2.5, 2)
      };
    }
    if (rand() < 0.4) c.selections.radius.overrides = { sm: Math.floor(rand() * 65), lg: Math.floor(rand() * 65) };
    if (rand() < 0.3)
      c.selections.icons.overrides = {
        fill: pick(['outline', 'filled', 'duotone']),
        container: pick(['none', 'circle', 'square', 'rounded'])
      };
    if (rand() < 0.4) c.selections.spacing.overrides = { unit: 2 + Math.floor(rand() * 7) };
    if (rand() < 0.3) c.selections.shadows.overrides = { strength: num(0, 2, 2) };
    if (rand() < 0.3)
      c.selections.locale.overrides = {
        numerals: pick(['latn', 'arab']),
        calendar: pick(['gregory', 'islamic-umalqura', 'both']),
        currency: pick(['symbol', 'abbr', 'code', 'word'])
      };
    // Older choices (before the locale element) adjust the numerals in the direction, with no locale.
    else if (rand() < 0.15) {
      delete c.selections.locale;
      c.selections.direction.overrides = { numerals: pick(['latn', 'arab']) };
    }
    if (rand() < 0.3)
      c.project = {
        type: pick(['landing', 'website', 'web-app', 'dashboard', 'html-page']),
        contrast: pick(['AA', 'AAA'])
      };
    let id;
    try {
      id = resolve.resolve(c, FROZEN);
    } catch (e) {
      assert.equal(e.name, 'ResolveError', e.stack);
      // Only a type scale whose sizes leave 6..200 px may be refused here.
      assert.match(e.problems.join(' | '), /^type-scale: /, JSON.stringify(c));
      no++;
      continue;
    }
    const v = validate.check('identity', id);
    assert.equal(v.valid, true, JSON.stringify(v.errors));
    if (!c.selections['type-scale'].overrides)
      assert.ok(id.tokens.font.lineHeight.ar >= 1.6 && id.tokens.font.lineHeight.ar <= 1.8);
    ok++;
  }
  assert.ok(ok > 1500, `${ok} resolved, ${no} refused`);
});

test('resolved identities generate the six files, and the export bundle checks out', () => {
  for (const id of ['calm-corporate', 'warm-friendly']) {
    const identity = resolve.resolve(fromIdentity(id), FROZEN);
    const files = generate.valueFiles(identity);
    assert.ok(files['tokens.css'].includes('--color-primary'));
    const b = bundle.build(identity);
    assert.deepEqual(bundle.verify(b), []);
    assert.deepEqual(JSON.parse(b.files['identity.json']), identity);
  }
});

test('broken choices are refused with a reason, never turned into an identity', () => {
  const base = () => fromIdentity('calm-corporate');
  const withSel = (e, v) => {
    const c = base();
    c.selections[e] = v;
    return c;
  };
  const withOv = (e, ov) => withSel(e, { template: base().selections[e].template, overrides: ov });
  refused(
    () => resolve.resolve(withOv('colors', { accent: '#000000' }), FROZEN),
    /colors: "accent" cannot be adjusted/
  );
  refused(() => resolve.resolve(withOv('colors', { primary: 'red' }), FROZEN), /colors\.primary: expected #rrggbb/);
  refused(() => resolve.resolve(withOv('colors', { primary: '#12345' }), FROZEN), /colors\.primary/);
  refused(() => resolve.resolve(withOv('radius', { md: 65 }), FROZEN), /radius\.md: expected an integer from 0 to 64/);
  refused(() => resolve.resolve(withOv('radius', { md: 8.5 }), FROZEN), /radius\.md/);
  refused(() => resolve.resolve(withOv('radius', { md: '8' }), FROZEN), /radius\.md/);
  refused(() => resolve.resolve(withOv('type-scale', { ratio: 1 }), FROZEN), /type-scale\.ratio/);
  refused(() => resolve.resolve(withOv('type-scale', { base: NaN }), FROZEN), /type-scale\.base/);
  refused(() => resolve.resolve(withOv('type-scale', { base: 32, ratio: 2, steps: 12 }), FROZEN), /^type-scale: /);
  refused(() => resolve.resolve(withOv('type-scale', { 'line-height-ar': 3 }), FROZEN), /line-height-ar/);
  refused(() => resolve.resolve(withOv('spacing', { unit: 1 }), FROZEN), /spacing\.unit/);
  refused(() => resolve.resolve(withOv('shadows', { md: 1 }), FROZEN), /shadows: "md" cannot be adjusted/);
  refused(() => resolve.resolve(withOv('icons', { fill: 'solid' }), FROZEN), /icons\.fill/);
  refused(() => resolve.resolve(withOv('direction', { calendar: 'hijri' }), FROZEN), /direction\.calendar/);
  refused(() => resolve.resolve(withOv('colors', ['#000000']), FROZEN), /overrides must be an object/);
  refused(
    () => resolve.resolve(withOv('colors', { __proto__: null, constructor: 1 }), FROZEN),
    /"constructor" cannot be adjusted/
  );
  refused(() => resolve.resolve(withSel('radius', undefined), FROZEN), /radius: no template chosen/);
  refused(
    () => resolve.resolve(withSel('radius', { template: 'radius-nope' }), FROZEN),
    /radius: "radius-nope" is not a published template/
  );
  refused(
    () => resolve.resolve(withSel('radius', { template: 'palette-blue' }), FROZEN),
    /radius: "palette-blue" is a colors template/
  );
  refused(
    () => resolve.resolve(withSel('radius', { template: 'radius-medium', extra: 1 }), FROZEN),
    /unknown field "extra"/
  );
  refused(() => {
    const c = base();
    c.selections.motion = { template: 'x' };
    return resolve.resolve(c, FROZEN);
  }, /motion: "x" is not a published template/);
  refused(() => {
    const c = base();
    c.selections.tooltips = { template: 'x' };
    return resolve.resolve(c, FROZEN);
  }, /"tooltips" is not an element/);
  refused(() => resolve.resolve({ ...base(), colour: 1 }, FROZEN), /unknown choice "colour"/);
  refused(() => resolve.resolve({ ...base(), project: { type: 'game' } }, FROZEN), /project\.type/);
  refused(() => resolve.resolve({ ...base(), project: { platform: 'mobile' } }, FROZEN), /unknown setting "platform"/);
  refused(() => resolve.resolve({ ...base(), motion: 'wild' }, FROZEN), /motion/);
  // The final identity check catches what only the schema knows: name rules, list rules.
  refused(() => resolve.resolve({ ...base(), name: '' }, FROZEN), /\/name/);
  refused(() => resolve.resolve({ ...base(), name: '<b>' }, FROZEN), /\/name/);
  refused(() => resolve.resolve({ ...base(), autoFilled: ['radius', 'radius'] }, FROZEN), /\/autoFilled/);
  refused(() => resolve.resolve({ ...base(), leaveToAI: ['Not An Id'] }, FROZEN), /\/leaveToAI/);
  refused(() => resolve.resolve(base(), { templates: {} }), /no template chosen|not a published template/);
  refused(() => resolve.resolve(base()), /no library data/);
  refused(() => resolve.resolve(null, FROZEN), /expected the choices object/);
  // A draft is not in the published data, so it cannot be chosen.
  const all = build.load(path.join(ROOT, 'tests/fixtures/library'));
  const fixture = build.select(all).data;
  const c = {};
  for (const e of E) c[e] = { template: fixture.templates[e][0].id };
  c.radius = { template: 'radius-sharp' };
  refused(
    () => resolve.resolve({ name: 'x', selections: c }, fixture),
    /radius: "radius-sharp" is not a published template/
  );
});

test('a real browser gives the same identity from picker/data (page opened as a file)', async (t) => {
  const c = await launch();
  if (!c) return t.skip('Chrome not installed');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-resolve-'));
  try {
    const core = ['color', 'contrast', 'ramp', 'modes', 'scale', 'schemas', 'validate', 'resolve'];
    const data = fs.readdirSync(path.join(ROOT, 'picker/data')).sort();
    const src = (p) => `<script src="${new URL('file://' + path.join(ROOT, 'picker', p)).href}"></script>`;
    const html = data.map((f) => src('data/' + f)).join('') + core.map((f) => src(`js/core/${f}.js`)).join('');
    fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>t</title>${html}`);
    await c.open('file://' + path.join(dir, 'index.html'));
    const choices = fromIdentity('warm-friendly');
    choices.selections.colors.overrides = { primary: '#3B82F6' };
    const got = await c.eval(`JSON.stringify(Hawiya.resolve.resolve(${JSON.stringify(choices)}))`);
    assert.equal(got, JSON.stringify(resolve.resolve(choices, FROZEN)));
    assert.deepEqual(c.errors(), []);
  } finally {
    c.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('cases the starter library does not have: an opaque shadow layer, an inset layer, digits support, no fallback', () => {
  const data = JSON.parse(JSON.stringify(DATA));
  const soft = data.templates.shadows.find((t) => t.id === 'shadow-soft');
  delete soft.tokens.shadow.light.md.$value[0].color.alpha;
  soft.tokens.shadow.light.lg.$value[0].inset = true;
  const plex = data.templates.fonts.find((t) => t.id === 'pair-plex-arabic-plex-sans');
  plex.extras.easternArabicDigits = true;
  plex.extras.numeralsFont = 'IBM Plex Sans Arabic';
  plex.tokens.font.body.$value = ['IBM Plex Sans Arabic', 'IBM Plex Sans'];
  const id = resolve.resolve(fromIdentity('calm-corporate'), deepFreeze(data));
  assert.deepEqual(id.tokens.shadow.light.md, [{ x: 0, y: 4, blur: 12, spread: 0, color: '#000000', alpha: 1 }]);
  assert.equal(id.tokens.shadow.light.lg[0].inset, true);
  assert.equal('inset' in id.tokens.shadow.light.lg[1], false);
  assert.equal(id.tokens.font.numerals.easternArabicDigits, true);
  assert.equal('easternArabicDigits' in id.tokens.font.body, false);
  assert.deepEqual(id.tokens.font.body.fallback, ['system-ui', 'sans-serif']);
  // A template value in another unit is refused rather than misread.
  const data2 = JSON.parse(JSON.stringify(DATA));
  data2.templates.radius.find((t) => t.id === 'radius-medium').tokens.radius.md.$value.unit = 'rem';
  refused(() => resolve.resolve(fromIdentity('calm-corporate'), data2), /radius\.md: expected a px dimension/);
});

test('review fixes: no silent adjustment, unreadable secondary, step order, R-091 default, -0', () => {
  // Cairo draws both scripts: a Latin size adjustment would do nothing, so it is refused.
  const w = fromIdentity('warm-friendly');
  w.selections.fonts.overrides = { 'latin-size-adjust': 0.8 };
  refused(() => resolve.resolve(w, FROZEN), /latin-size-adjust has no effect/);

  const data = JSON.parse(JSON.stringify(DATA));
  data.templates.colors.find((t) => t.id === 'palette-blue').tokens.color.secondary.$value.hex = '#73e';
  refused(() => resolve.resolve(fromIdentity('calm-corporate'), data), /secondary color is not #rrggbb/);
  // Without a secondary at all, one is derived from the primary.
  delete data.templates.colors.find((t) => t.id === 'palette-blue').tokens.color.secondary;
  assert.equal(resolve.resolve(fromIdentity('calm-corporate'), data).tokens.color.light.primary, '#2563eb');

  // Half steps are read in numeric order.
  const d2 = JSON.parse(JSON.stringify(DATA));
  const px = (v) => ({ $type: 'dimension', $value: { value: v, unit: 'px' } });
  d2.templates.spacing.find((t) => t.id === 'spacing-comfortable').tokens.spacing.scale = {
    0: px(0),
    0.5: px(2),
    1: px(4),
    1.5: px(6),
    2: px(8)
  };
  assert.deepEqual(resolve.resolve(fromIdentity('calm-corporate'), d2).tokens.spacing.scale, [0, 2, 4, 6, 8]);

  // A template whose Arabic line height breaks R-091 is refused; an explicit adjustment may go lower.
  const d3 = JSON.parse(JSON.stringify(DATA));
  d3.templates['type-scale'].find((t) => t.id === 'scale-major-third').tokens.lineHeight.ar.$value = 1.2;
  refused(() => resolve.resolve(fromIdentity('calm-corporate'), d3), /R-091/);
  const low = fromIdentity('calm-corporate');
  low.selections['type-scale'].overrides = { 'line-height-ar': 1.4 };
  assert.equal(resolve.resolve(low, FROZEN).tokens.font.lineHeight.ar, 1.4);

  const z = fromIdentity('calm-corporate');
  z.selections.radius.overrides = { sm: -0 };
  const id = resolve.resolve(z, FROZEN);
  assert.ok(Object.is(id.tokens.radius.sm, 0) && Object.is(id.selections.radius.overrides.sm, 0));
  assert.deepEqual(JSON.parse(JSON.stringify(id)), id);
});

test('every template combination keeps the Arabic default line height in 1.6..1.8 (R-091)', () => {
  for (const ts of DATA.templates['type-scale']) {
    for (const dir of DATA.templates.direction) {
      const c = fromIdentity('calm-corporate');
      c.selections['type-scale'] = { template: ts.id };
      c.selections.direction = { template: dir.id };
      const ar = resolve.resolve(c, FROZEN).tokens.font.lineHeight.ar;
      assert.ok(ar >= 1.6 && ar <= 1.8, `${ts.id}: ${ar}`);
    }
  }
});

test('shadow strength (task 2.9): scales the opacity of every shadow layer in both modes, nothing else', () => {
  const base = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  const withStrength = (s) => {
    const c = fromIdentity('calm-corporate');
    c.selections.shadows.overrides = { strength: s };
    return resolve.resolve(c, FROZEN);
  };
  const layers = (id) => ['light', 'dark'].flatMap((m) => ['sm', 'md', 'lg'].flatMap((k) => id.tokens.shadow[m][k]));
  const round2 = (x) => Math.floor(Number((x * 100).toFixed(6)) + 0.5) / 100;
  for (const s of [0, 0.5, 1.3, 1.5, 2]) {
    const id = withStrength(s);
    assert.equal(validate.check('identity', id).valid, true, String(s));
    const a = layers(base);
    const b = layers(id);
    assert.equal(b.length, a.length);
    b.forEach((l, i) => {
      const { alpha, ...geometry } = l;
      const { alpha: alpha0, ...geometry0 } = a[i];
      assert.deepEqual(geometry, geometry0, 'offsets, blur, spread, color unchanged');
      assert.equal(alpha, Math.min(1, round2(alpha0 * s)), `${s}: ${alpha0}`);
    });
    assert.deepEqual(id.selections.shadows, { template: 'shadow-soft', overrides: { strength: s } });
  }
  // Exact examples: 0.12 × 1.5 = 0.18 (not 0.18000000000000002); 0.05 × 1.3 = 0.065 → 0.07 (half up); dark 0.7 × 2 → 1.
  const id = withStrength(1.5);
  assert.equal(id.tokens.shadow.light.lg[0].alpha, 0.18);
  assert.equal(withStrength(1.3).tokens.shadow.light.lg[1].alpha, 0.07);
  assert.equal(withStrength(2).tokens.shadow.dark.lg[0].alpha, 1);
  assert.equal(withStrength(0).tokens.shadow.light.md[0].alpha, 0);
  // Out of range or not a number: refused.
  for (const bad of [-0.1, 2.01, '1', NaN, Infinity]) {
    const c = fromIdentity('calm-corporate');
    c.selections.shadows.overrides = { strength: bad };
    refused(() => resolve.resolve(c, FROZEN), /shadows\.strength: expected a number from 0 to 2/);
  }
});

test('review fixes (2.9): broken template opacity is refused with or without strength; precise half-up; 1 changes nothing', () => {
  for (const bad of [1.5, -0.1, '0.5', null, true]) {
    const data = JSON.parse(JSON.stringify(DATA));
    data.templates.shadows.find((t) => t.id === 'shadow-soft').tokens.shadow.light.lg.$value[0].color.alpha = bad;
    for (const strength of [undefined, 1, 0.5]) {
      const c = fromIdentity('calm-corporate');
      if (strength !== undefined) c.selections.shadows.overrides = { strength };
      refused(() => resolve.resolve(c, data), /shadows\.light\.lg\[0\]: opacity must be a number from 0 to 1/);
    }
  }
  // Just below a half rounds down: 0.05 × 0.09999998 = 0.004999999 → 0.00.
  const c = fromIdentity('calm-corporate');
  c.selections.shadows.overrides = { strength: 0.09999998 };
  assert.equal(resolve.resolve(c, FROZEN).tokens.shadow.light.lg[1].alpha, 0);
  // Strength 1 leaves every opacity exactly as the template has it, even with more than two decimals.
  const data = JSON.parse(JSON.stringify(DATA));
  data.templates.shadows.find((t) => t.id === 'shadow-soft').tokens.shadow.light.lg.$value[0].color.alpha = 0.123;
  const one = fromIdentity('calm-corporate');
  one.selections.shadows.overrides = { strength: 1 };
  assert.equal(resolve.resolve(one, data).tokens.shadow.light.lg[0].alpha, 0.123);
});

// Task 3.8: a pair may name its own heading families, and an English pair its own numerals font.
test('font pairs: heading families, the Latin numerals font, and the size adjustment only on the body pair', () => {
  const data = JSON.parse(JSON.stringify(DATA));
  data.templates.fonts = JSON.parse(fs.readFileSync(path.join(LIB, 'elements/fonts.json'), 'utf8')); // drafts too
  const choose = (id) => {
    const c = fromIdentity('calm-corporate');
    c.selections.fonts = { template: id };
    return resolve.resolve(c, deepFreeze(JSON.parse(JSON.stringify(data))));
  };
  const fb = ['system-ui', 'sans-serif'];
  // Arabic pair: El Messiri headings, Tajawal text and numerals.
  let id = choose('pair-ar-el-messiri-tajawal');
  assert.deepEqual(id.tokens.font.heading, { arabic: 'El Messiri', fallback: fb });
  assert.deepEqual(id.tokens.font.body, { arabic: 'Tajawal', fallback: fb });
  assert.deepEqual(id.tokens.font.numerals, { arabic: 'Tajawal', fallback: fb, easternArabicDigits: true });
  // English pair: the heading family is Latin; the numerals font is the Latin body.
  id = choose('pair-en-space-grotesk-sora');
  assert.deepEqual(id.tokens.font.heading, { latin: 'Space Grotesk', fallback: fb });
  assert.deepEqual(id.tokens.font.body, { latin: 'Sora', fallback: fb });
  assert.deepEqual(id.tokens.font.numerals, { latin: 'Sora', fallback: fb, easternArabicDigits: false });
  // English font with a monospaced numerals font: the numerals role is that Latin family, not an "Arabic" one.
  id = choose('pair-en-geist-geist-mono');
  assert.deepEqual(id.tokens.font.numerals, { latin: 'Geist Mono', fallback: fb, easternArabicDigits: false });
  assert.deepEqual(id.tokens.font.heading, { latin: 'Geist', fallback: fb });
  // Bilingual pair: heading = body, both with the measured adjustment.
  id = choose('pair-kufam-space-grotesk');
  const pair = { arabic: 'Kufam', latin: 'Space Grotesk', fallback: fb, latinSizeAdjust: 1.2 };
  assert.deepEqual(id.tokens.font.heading, pair);
  assert.deepEqual(id.tokens.font.body, pair);
  // The six files: tokens.css names each role's families; the identity passes the checker.
  for (const t of ['pair-ar-amiri-noto-naskh-arabic', 'pair-en-jetbrains-mono-space-grotesk', 'pair-rubik']) {
    const ident = choose(t);
    const css = generate.valueFiles(ident)['tokens.css'];
    assert.equal(validate.check('identity', ident).valid, true, t);
    assert.match(css, /--font-heading: /, t);
    if (t === 'pair-ar-amiri-noto-naskh-arabic') {
      assert.match(css, /--font-heading: "Amiri"/);
      assert.match(css, /--font-body: "Noto Naskh Arabic", ui-serif, serif/);
    }
    if (t === 'pair-en-jetbrains-mono-space-grotesk') assert.match(css, /--font-heading: "JetBrains Mono"/);
  }
});

// Independent review of 3.8: the size adjustment was measured for the body pair, so it never reaches another pair.
test('the size adjustment stays off a numerals font that is not the body Arabic family', () => {
  const data = JSON.parse(JSON.stringify(DATA));
  const plex = data.templates.fonts.find((t) => t.id === 'pair-plex-arabic-plex-sans');
  plex.extras.latinSizeAdjust = 0.9;
  plex.extras.numeralsFont = 'Noto Sans Arabic';
  const id = resolve.resolve(fromIdentity('calm-corporate'), deepFreeze(data));
  assert.equal(id.tokens.font.body.latinSizeAdjust, 0.9);
  assert.equal('latinSizeAdjust' in id.tokens.font.numerals, false);
  // a numerals family of its own takes the Latin place, first in the stack, so it draws the digits (B-120)
  assert.equal(id.tokens.font.numerals.latin, 'Noto Sans Arabic');
  assert.equal(id.tokens.font.numerals.arabic, 'IBM Plex Sans Arabic');
});

/* ---------- add-on elements: status colors (defaults for choices made before they existed) ---------- */

const modes = require('../picker/js/core/modes.js');
const STATUS_KEYS = ['success', 'warning', 'danger', 'info'];
const withoutStatus = (id) => {
  const c = fromIdentity(id);
  delete c.selections.status;
  return c;
};

test('add-ons: the elements list ends with the add-ons, and each has a published default template', () => {
  assert.deepEqual(E.slice(0, 11), [
    'colors',
    'modes',
    'fonts',
    'type-scale',
    'radius',
    'shadows',
    'icons',
    'buttons',
    'cards',
    'spacing',
    'direction'
  ]);
  assert.deepEqual(E.slice(11), [
    'status',
    'motion',
    'inputs',
    'alerts',
    'locale',
    'account',
    'chart-colors',
    'charts',
    'kpi',
    'header',
    'footer',
    'site-extras',
    'hero',
    'sections',
    'commerce',
    'mobile-shell',
    'app-icon',
    'app-flows',
    'web-shell',
    'data-table',
    'desktop-shell',
    'ext-shell',
    'ext-pages'
  ]);
  assert.deepEqual(resolve.DEFAULTS, {
    status: 'status-classic',
    motion: 'motion-subtle',
    inputs: 'input-outline',
    alerts: 'alert-edge',
    locale: 'locale-sa-modern',
    account: 'account-card',
    'chart-colors': 'chart-brand',
    charts: 'charts-clean',
    kpi: 'kpi-plain',
    header: 'header-classic',
    footer: 'footer-columns',
    'site-extras': 'extras-simple',
    hero: 'hero-split',
    sections: 'sections-simple',
    commerce: 'commerce-classic',
    'mobile-shell': 'shell-ios',
    'app-icon': 'icon-gradient',
    'app-flows': 'flows-standard',
    'web-shell': 'webshell-calm',
    'data-table': 'table-lined',
    'desktop-shell': 'deskshell-mac',
    'ext-shell': 'extshell-standard',
    'ext-pages': 'extpages-medium'
  });
  for (const [e, id] of Object.entries(resolve.DEFAULTS)) {
    assert.ok(E.includes(e), e);
    assert.ok(
      DATA.templates[e].some((t) => t.id === id),
      `${e}: ${id} is published`
    );
  }
});

test('add-ons: a status left out takes the default, is recorded, and is listed as filled automatically', () => {
  const explicit = resolve.resolve({ ...fromIdentity('calm-corporate'), autoFilled: [] }, FROZEN);
  assert.equal(explicit.selections.status.template, 'status-classic');
  const id = resolve.resolve(withoutStatus('calm-corporate'), FROZEN);
  assert.equal(validate.check('identity', id).valid, true);
  assert.deepEqual(id.selections.status, { template: 'status-classic' });
  assert.deepEqual(id.autoFilled, ['status']);
  // The same identity as choosing it, apart from the mark.
  assert.deepEqual({ ...id, autoFilled: [] }, explicit);
  // Added after what the choices list, once, in element order.
  const listed = resolve.resolve({ ...withoutStatus('calm-corporate'), autoFilled: ['radius', 'fonts'] }, FROZEN);
  assert.deepEqual(listed.autoFilled, ['radius', 'fonts', 'status']);
  const already = resolve.resolve({ ...withoutStatus('calm-corporate'), autoFilled: ['status', 'radius'] }, FROZEN);
  assert.deepEqual(already.autoFilled, ['status', 'radius']);
  // A status the choices name is the user's (or the ready identity's): never marked.
  assert.deepEqual(resolve.resolve(fromIdentity('calm-corporate'), FROZEN).autoFilled, []);
  // An element that is not an add-on still has to be chosen.
  const noRadius = fromIdentity('calm-corporate');
  delete noRadius.selections.radius;
  refused(() => resolve.resolve(noRadius, FROZEN), /radius: no template chosen/);
});

test('add-ons: a status that is present but names no template is an error, never the default', () => {
  for (const v of [undefined, null, {}, { template: undefined }, { template: 7 }, 'status-classic']) {
    const c = fromIdentity('calm-corporate');
    c.selections.status = v;
    refused(() => resolve.resolve(c, FROZEN), /status: no template chosen/);
  }
  const c = fromIdentity('calm-corporate');
  c.selections.status = { template: 'palette-blue' };
  refused(() => resolve.resolve(c, FROZEN), /status: "palette-blue" is a colors template/);
  c.selections.status = { template: 'status-classic', overrides: { success: '#00ff00' } };
  refused(() => resolve.resolve(c, FROZEN), /status: "success" cannot be adjusted/);
  // A library without the default cannot build choices that leave it out.
  const noStatus = { templates: { ...FROZEN.templates, status: [] } };
  refused(
    () => resolve.resolve(withoutStatus('calm-corporate'), noStatus),
    /status: "status-classic" is not a published template/
  );
});

test('add-ons: status-classic gives exactly the status colors of before (modes.derive without status seeds)', () => {
  for (const ready of DATA.identities) {
    for (const contrast of ['AA', 'AAA']) {
      const c = { ...withoutStatus(ready.id), project: { contrast } };
      const id = resolve.resolve(c, FROZEN);
      const palette = FROZEN.templates.colors.find((t) => t.id === ready.templates.colors);
      const secondary = palette.tokens.color.secondary;
      const opts = { level: contrast };
      if (secondary) opts.secondary = secondary.$value.hex;
      const before = modes.derive(palette.tokens.color.primary.$value.hex, opts);
      assert.deepEqual(id.tokens.color, { light: before.light, dark: before.dark, ramps: before.ramps }, ready.id);
    }
  }
});

test('add-ons: another status template changes only the four status colors, from its own seeds, in both modes', () => {
  const base = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  const seen = new Set();
  for (const t of FROZEN.templates.status) {
    for (const contrast of ['AA', 'AAA']) {
      const c = fromIdentity('calm-corporate');
      c.selections.status = { template: t.id };
      c.project = { contrast };
      const id = resolve.resolve(c, FROZEN);
      const ref =
        contrast === 'AA'
          ? base
          : resolve.resolve({ ...fromIdentity('calm-corporate'), project: { contrast } }, FROZEN);
      const seeds = Object.fromEntries(STATUS_KEYS.map((k) => [k, t.tokens.color[k].$value.hex]));
      const d = modes.derive(id.tokens.color.light.primary, { level: contrast, status: seeds });
      for (const mode of ['light', 'dark']) {
        for (const k of Object.keys(id.tokens.color[mode])) {
          if (STATUS_KEYS.includes(k)) assert.equal(id.tokens.color[mode][k], d[mode][k], `${t.id} ${mode} ${k}`);
          else assert.equal(id.tokens.color[mode][k], ref.tokens.color[mode][k], `${t.id} ${mode} ${k} unchanged`);
        }
      }
      assert.deepEqual(id.tokens.color.ramps, ref.tokens.color.ramps);
      assert.deepEqual(id.tokens.font, ref.tokens.font);
      assert.deepEqual(id.extensions, ref.extensions);
      if (contrast === 'AA') seen.add(JSON.stringify(STATUS_KEYS.map((k) => id.tokens.color.light[k])));
    }
  }
  // Every status template looks different on the page.
  assert.equal(seen.size, FROZEN.templates.status.length);
});

/* ---------- add-on elements: motion (a setting that replaces the old choices.motion level) ---------- */

const LEVELS = ['none', 'subtle', 'medium', 'soft', 'strong'];
const withoutMotion = (id) => {
  const c = fromIdentity(id);
  delete c.selections.motion;
  return c;
};

test('motion: each level has its template; the identity takes its level and values (motionSpec)', () => {
  assert.deepEqual(resolve.MOTION, LEVELS);
  for (const level of LEVELS) {
    const t = FROZEN.templates.motion.find((x) => x.id === `motion-${level}`);
    assert.ok(t, level);
    assert.equal(t.kind, 'setting');
    assert.equal(t.extras.level, level);
    assert.ok(t.a11y.reducedMotion, `${t.id}: a reduced-motion alternative`);
    const c = fromIdentity('calm-corporate');
    c.selections.motion = { template: t.id };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true);
    assert.equal(id.extensions.motion, level);
    const m = t.tokens.motion;
    assert.deepEqual(id.extensions.motionSpec, {
      duration: {
        fast: m.duration.fast.$value.value,
        base: m.duration.base.$value.value,
        slow: m.duration.slow.$value.value
      },
      easing: { standard: m.easing.standard.$value, enter: m.easing.enter.$value, exit: m.easing.exit.$value },
      distance: m.distance.$value.value,
      // Phase 8: the personality.
      spring: { response: m.spring.response.$value.value, damping: m.spring.damping.$value },
      press: m.press.$value,
      stagger: m.stagger.$value.value
    });
    assert.deepEqual(id.selections.motion, { template: t.id });
  }
  // No motion at all: every duration and the movement are 0.
  const none = resolve.resolve({ ...fromIdentity('brutalist') }, FROZEN).extensions.motionSpec;
  assert.deepEqual([none.duration, none.distance], [{ fast: 0, base: 0, slow: 0 }, 0]);
  // From none to playful, each personality takes longer and moves further (soft is slower than crisp, playful the
  // furthest); playful alone bounces, and presses the most.
  const spec = (l) =>
    resolve.resolve(
      {
        ...fromIdentity('calm-corporate'),
        selections: { ...fromIdentity('calm-corporate').selections, motion: { template: `motion-${l}` } }
      },
      FROZEN
    ).extensions.motionSpec;
  for (let i = 1; i < LEVELS.length; i++) {
    assert.ok(spec(LEVELS[i]).duration.base > spec(LEVELS[i - 1]).duration.base, LEVELS[i]);
    assert.ok(spec(LEVELS[i]).distance > spec(LEVELS[i - 1]).distance, LEVELS[i]);
  }
  for (const l of LEVELS) assert.equal(spec(l).spring.damping < 1, l === 'strong', l);
  assert.ok(spec('strong').press < spec('medium').press && spec('none').press === 1);
  assert.deepEqual([none.spring.response, none.press, none.stagger], [0, 1, 0]);
});

test('motion: older choices with only a level (or none) take motion-<level>, filled automatically', () => {
  for (const level of LEVELS) {
    const id = resolve.resolve({ ...withoutMotion('calm-corporate'), motion: level }, FROZEN);
    assert.equal(id.extensions.motion, level);
    assert.deepEqual(id.selections.motion, { template: `motion-${level}` });
    assert.deepEqual(id.autoFilled, ['motion']);
    // The same values as choosing that template.
    const chosen = fromIdentity('calm-corporate');
    chosen.selections.motion = { template: `motion-${level}` };
    assert.deepEqual({ ...id, autoFilled: [] }, resolve.resolve(chosen, FROZEN));
  }
  // Nothing about motion: the default, subtle (what the level used to default to).
  const id = resolve.resolve(withoutMotion('calm-corporate'), FROZEN);
  assert.equal(id.extensions.motion, 'subtle');
  assert.deepEqual(id.selections.motion, { template: resolve.DEFAULTS.motion });
  assert.deepEqual(id.autoFilled, ['motion']);
  // Both add-ons left out: both listed, in element order.
  const both = withoutMotion('calm-corporate');
  delete both.selections.status;
  assert.deepEqual(resolve.resolve({ ...both, motion: 'strong' }, FROZEN).autoFilled, ['status', 'motion']);
});

test('motion: a level and a motion template that disagree are refused; that agree are fine', () => {
  const c = fromIdentity('calm-corporate');
  c.selections.motion = { template: 'motion-strong' };
  refused(
    () => resolve.resolve({ ...c, motion: 'none' }, FROZEN),
    /motion: the choices say "none" but the motion template "motion-strong" is "strong"/
  );
  const same = resolve.resolve({ ...c, motion: 'strong' }, FROZEN);
  assert.deepEqual(same, resolve.resolve(c, FROZEN));
  refused(
    () => resolve.resolve({ ...withoutMotion('calm-corporate'), motion: 'wild' }, FROZEN),
    /motion: expected one of/
  );
  // A motion template cannot be adjusted, and must be a motion template.
  refused(
    () =>
      resolve.resolve(
        { ...c, selections: { ...c.selections, motion: { template: 'motion-strong', overrides: { level: 'none' } } } },
        FROZEN
      ),
    /motion: "level" cannot be adjusted/
  );
  refused(
    () => resolve.resolve({ ...c, selections: { ...c.selections, motion: { template: 'direction-rtl' } } }, FROZEN),
    /motion: "direction-rtl" is a direction template/
  );
});

test('motion: a template without a level or with values the identity cannot hold is refused', () => {
  const good = FROZEN.templates.motion.find((t) => t.id === 'motion-subtle');
  const lib = (t) => ({ templates: { ...FROZEN.templates, motion: [t] } });
  const choose = () => {
    const c = fromIdentity('calm-corporate');
    c.selections.motion = { template: 'motion-subtle' };
    return c;
  };
  const broken = (fn) => {
    const t = JSON.parse(JSON.stringify(good));
    fn(t);
    return t;
  };
  refused(
    () => resolve.resolve(choose(), lib(broken((t) => delete t.extras.level))),
    /motion: the template has no level/
  );
  refused(
    () => resolve.resolve(choose(), lib(broken((t) => (t.tokens.motion.duration.base.$value.value = 2001)))),
    /duration\.base/
  );
  refused(
    () => resolve.resolve(choose(), lib(broken((t) => (t.tokens.motion.duration.fast.$value.value = 1.5)))),
    /duration\.fast/
  );
  refused(
    () => resolve.resolve(choose(), lib(broken((t) => (t.tokens.motion.easing.enter.$value = [2, 0, 1, 1])))),
    /easing\.enter/
  );
  refused(
    () => resolve.resolve(choose(), lib(broken((t) => (t.tokens.motion.easing.exit.$value = [0, 0, 1])))),
    /easing\.exit/
  );
  refused(
    () => resolve.resolve(choose(), lib(broken((t) => (t.tokens.motion.distance.$value.unit = 'rem')))),
    /distance/
  );
  // Seconds are read as ms.
  const s = broken((t) => (t.tokens.motion.duration.slow.$value = { value: 0.18, unit: 's' }));
  assert.equal(resolve.resolve(choose(), lib(s)).extensions.motionSpec.duration.slow, 180);
});

/* ---------- numbers, dates and currency (add-ons batch 2) ---------- */

const PARTS5 = ['numerals', 'calendar', 'currency', 'phone', 'address'];
const partsOf = (id) => PARTS5.map((k) => id.extensions[k]);

test('locale: each template gives its five parts, and each part can be adjusted on its own', () => {
  const expected = {
    'locale-sa-modern': ['latn', 'gregory', 'symbol', 'intl', 'short'],
    'locale-sa-official': ['arab', 'both', 'symbol', 'local', 'full'],
    'locale-sa-classic': ['arab', 'islamic-umalqura', 'abbr', 'local', 'full'],
    'locale-gulf': ['latn', 'gregory', 'code', 'intl', 'full'],
    'locale-arab': ['arab', 'gregory', 'word', 'local', 'full']
  };
  assert.deepEqual(
    DATA.templates.locale.map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections.locale = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.deepEqual(partsOf(id), parts, tpl);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    // The three new parts sit after the calendar, in the identity schema's order (then the account screens, the
    // charts, the website parts, the mobile app and the web app).
    assert.deepEqual(
      Object.keys(id.extensions)
        .filter((k) => k !== 'modes')
        .slice(-15),
      [
        'numerals',
        'calendar',
        'currency',
        'phone',
        'address',
        'account',
        'chart',
        'site',
        'app',
        'webApp',
        'desktopApp',
        'browserExt',
        'sizes',
        'recipes',
        'rtl'
      ]
    );
  }
  const c = fromIdentity('calm-corporate');
  c.selections.locale = { template: 'locale-sa-modern', overrides: { currency: 'word', calendar: 'both' } };
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(partsOf(id), ['latn', 'both', 'word', 'intl', 'short']);
  assert.deepEqual(id.selections.locale, {
    template: 'locale-sa-modern',
    overrides: { calendar: 'both', currency: 'word' }
  });
  for (const [k, v] of [
    ['currency', 'euro'],
    ['phone', 'mobile'],
    ['address', 'long'],
    ['calendar', 'persian'],
    ['digits', 'arab']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.locale = { template: 'locale-sa-modern', overrides: { [k]: v } };
    assert.throws(() => resolve.resolve(bad, FROZEN), /locale/, `${k}: ${v}`);
  }
});

test('locale: older choices keep the direction numerals and calendar, take the template that holds them, gain nothing', () => {
  const cases = [
    [{}, { template: 'locale-sa-modern' }],
    [{ numerals: 'arab', calendar: 'islamic-umalqura' }, { template: 'locale-sa-classic' }],
    [{ numerals: 'arab' }, { template: 'locale-arab' }],
    [{ calendar: 'islamic-umalqura' }, { template: 'locale-sa-modern', overrides: { calendar: 'islamic-umalqura' } }]
  ];
  for (const [ov, locale] of cases) {
    const c = fromIdentity('calm-corporate');
    delete c.selections.locale;
    if (Object.keys(ov).length) c.selections.direction.overrides = ov;
    const id = resolve.resolve(c, FROZEN);
    assert.deepEqual(
      [id.extensions.numerals, id.extensions.calendar],
      [ov.numerals || 'latn', ov.calendar || 'gregory'],
      JSON.stringify(ov)
    );
    assert.deepEqual(id.selections.locale, locale, JSON.stringify(ov));
    assert.deepEqual(id.autoFilled, ['locale']);
    for (const k of ['currency', 'phone', 'address']) assert.equal(k in id.extensions, false, k);
    // The same extensions, byte for byte, as an identity whose locale was never thought of.
    const chosen = fromIdentity('calm-corporate');
    chosen.selections.locale = locale;
    const built = resolve.resolve(chosen, FROZEN);
    assert.deepEqual(
      [built.extensions.numerals, built.extensions.calendar],
      [id.extensions.numerals, id.extensions.calendar]
    );
  }
  assert.deepEqual(resolve.legacyLocale(DATA.templates.locale, 'latn', 'gregory'), { template: 'locale-sa-modern' });
});

test('locale: a direction adjustment of the numerals or calendar must agree with a chosen locale', () => {
  const c = fromIdentity('calm-corporate');
  c.selections.locale = { template: 'locale-sa-classic' };
  c.selections.direction.overrides = { numerals: 'arab', calendar: 'islamic-umalqura' };
  assert.deepEqual(partsOf(resolve.resolve(c, FROZEN)).slice(0, 2), ['arab', 'islamic-umalqura']);
  c.selections.direction.overrides = { numerals: 'latn' };
  assert.throws(
    () => resolve.resolve(c, FROZEN),
    (e) => e.name === 'ResolveError' && /direction\.numerals says "latn" but the locale says "arab"/.test(e.message)
  );
  // The direction adjustment itself still takes only its old values.
  const d = fromIdentity('calm-corporate');
  delete d.selections.locale;
  d.selections.direction.overrides = { calendar: 'both' };
  assert.throws(() => resolve.resolve(d, FROZEN), /direction\.calendar: expected gregory or islamic-umalqura/);
});

/* ---------- account screens (add-ons batch 3) ---------- */

const accountOf = (id) => id.extensions.account;

test('account: each template gives its four parts, in extensions.account, after the locale parts', () => {
  const expected = {
    'account-card': { layout: 'card', method: 'password', providers: ['google', 'apple'], signup: 'short' },
    'account-split': { layout: 'split', method: 'password', providers: ['google', 'apple'], signup: 'full' },
    'account-plain': { layout: 'plain', method: 'link', providers: [], signup: 'short' },
    'account-phone': { layout: 'phone', method: 'otp', providers: ['nafath'], signup: 'short' },
    'account-steps': { layout: 'steps', method: 'otp', providers: ['google', 'apple', 'nafath'], signup: 'full' }
  };
  assert.deepEqual(
    DATA.templates.account.map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections.account = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.deepEqual(accountOf(id), parts, tpl);
    assert.deepEqual(Object.keys(accountOf(id)), ['layout', 'method', 'providers', 'signup'], tpl);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(
      Object.keys(id.extensions)
        .filter((k) => k !== 'modes')
        .slice(-10),
      ['account', 'chart', 'site', 'app', 'webApp', 'desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl'],
      tpl
    );
    assert.deepEqual(id.selections.account, { template: tpl });
  }
});

test('account: each part can be adjusted on its own; a value the identity cannot hold is refused', () => {
  const c = fromIdentity('calm-corporate');
  c.selections.account = {
    template: 'account-card',
    overrides: { method: 'otp', layout: 'steps', signup: 'full', providers: 'nafath,google' }
  };
  const id = resolve.resolve(c, FROZEN);
  // The providers list is written in its fixed order (google, apple, nafath), whatever order it was given in. (An
  // adjustment holds one plain value, so the list is a text in the choices.)
  assert.deepEqual(accountOf(id), { layout: 'steps', method: 'otp', providers: ['google', 'nafath'], signup: 'full' });
  assert.deepEqual(id.selections.account, {
    template: 'account-card',
    overrides: { layout: 'steps', method: 'otp', providers: 'google,nafath', signup: 'full' }
  });
  assert.equal(validate.check('identity', id).valid, true);
  // None at all is a choice too.
  c.selections.account = { template: 'account-steps', overrides: { providers: '' } };
  assert.deepEqual(accountOf(resolve.resolve(c, FROZEN)).providers, []);
  for (const [k, v] of [
    ['layout', 'modal'],
    ['method', 'sms'],
    ['signup', 'long'],
    ['providers', ['google']],
    ['providers', 'google,google'],
    ['providers', 'facebook'],
    ['providers', 'google,'],
    ['providers', 'Google'],
    ['providers', null],
    ['theme', 'dark']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.account = { template: 'account-card', overrides: { [k]: v } };
    assert.throws(
      () => resolve.resolve(bad, FROZEN),
      (e) => e.name === 'ResolveError' && /account/.test(e.message),
      `${k}: ${JSON.stringify(v)}`
    );
  }
  assert.deepEqual(resolve.providerList(['apple', 'google']), ['google', 'apple']);
  assert.equal(resolve.providerList(['apple', 'apple']), undefined);
  assert.equal(resolve.providerList(['twitter']), undefined);
  assert.equal(resolve.providerList('google'), undefined);
  assert.deepEqual(resolve.providerList([]), []);
  assert.equal(resolve.providerText('nafath,apple'), 'apple,nafath');
  assert.equal(resolve.providerText(''), '');
  assert.equal(resolve.providerText('apple, google'), undefined);
  assert.equal(resolve.providerText(['google']), undefined);
  assert.deepEqual(resolve.PROVIDERS, ['google', 'apple', 'nafath']);
});

test('account: older choices (no selections.account) take the default, filled automatically, and gain nothing', () => {
  const c = fromIdentity('calm-corporate');
  delete c.selections.account;
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.selections.account, { template: 'account-card' });
  assert.deepEqual(id.autoFilled, ['account']);
  assert.equal('account' in id.extensions, false);
  // The same identity, byte for byte, apart from the account screens and the automatic list.
  const chosen = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  const { account, ...rest } = chosen.extensions;
  assert.ok(account);
  assert.equal(JSON.stringify(id.extensions), JSON.stringify(rest));
  assert.equal(JSON.stringify(id.tokens), JSON.stringify(chosen.tokens));
  // An older list of automatic elements keeps its order, and the account screens join its end once.
  c.autoFilled = ['shadows', 'account'];
  assert.deepEqual(resolve.resolve(c, FROZEN).autoFilled, ['shadows', 'account']);
  // A key that is there but names nothing is still an error, and so is a template of another element.
  const d = fromIdentity('calm-corporate');
  d.selections.account = { template: undefined };
  assert.throws(() => resolve.resolve(d, FROZEN), /account: no template chosen/);
  d.selections.account = { template: 'locale-gulf' };
  assert.throws(() => resolve.resolve(d, FROZEN), /account: "locale-gulf" is a locale template/);
});

test('account: an older identity built without the element exports exactly what it did', () => {
  for (const ready of ['calm-corporate', 'warm-friendly', 'government']) {
    const c = fromIdentity(ready);
    delete c.selections.account;
    const now = resolve.resolve(c, FROZEN);
    const files = bundle.build(now).files;
    assert.doesNotMatch(files['DESIGN.md'], /Account screens/, ready);
    assert.equal('account' in JSON.parse(files['identity.json']).extensions, false, ready);
    // (The first screen's parts hold a "layout" too: an account screens part of its own is looked for.)
    assert.doesNotMatch(files['tokens.json'], /"signup"/, ready);
  }
});

/* ---------- charts (add-ons batch 4): chart colors, chart and number style, number cards ---------- */

const CHART_ELEMENTS = ['chart-colors', 'charts', 'kpi'];
const withoutCharts = (id) => {
  const c = fromIdentity(id);
  for (const e of CHART_ELEMENTS) delete c.selections[e];
  return c;
};

test('chart colors: a chosen template gives each mode 8 categorical, 5 sequential and 3 diverging colors', () => {
  for (const t of DATA.templates['chart-colors']) {
    const c = fromIdentity('calm-corporate');
    c.selections['chart-colors'] = { template: t.id };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, t.id);
    const colors = id.extensions.chart.colors;
    assert.deepEqual(Object.keys(colors), ['light', 'dark'], t.id);
    for (const mode of ['light', 'dark']) {
      assert.deepEqual(Object.keys(colors[mode]), ['categorical', 'sequential', 'diverging'], t.id);
      assert.deepEqual(
        [colors[mode].categorical.length, colors[mode].sequential.length, colors[mode].diverging.length],
        [8, 5, 3]
      );
      // What modes.chart derives from the template's seeds and the identity's colors, and nothing else.
      const derived = modes.chart(resolve.chartSpec(t).spec, id.tokens.color);
      assert.deepEqual(colors[mode], derived[mode], `${t.id} ${mode}`);
      assert.deepEqual(modes.chartProblems(colors[mode], id.tokens.color[mode], mode).problems, [], `${t.id} ${mode}`);
    }
  }
  // Chart colors are not adjusted one by one (curated, like the status colors).
  const bad = fromIdentity('calm-corporate');
  bad.selections['chart-colors'] = { template: 'chart-brand', overrides: { 1: '#ff0000' } };
  refused(() => resolve.resolve(bad, FROZEN), /chart-colors: "1" cannot be adjusted/);
});

test('chart colors "brand": the identity primary leads the series and the sequential hue', () => {
  const color = require('../picker/js/core/color.js');
  const hueGap = (a, b) => {
    const d = Math.abs(color.toOklch(a).H - color.toOklch(b).H) % 360;
    return d > 180 ? 360 - d : d;
  };
  const c = fromIdentity('calm-corporate');
  c.selections['chart-colors'] = { template: 'chart-brand' };
  const own = (primary, secondary) => {
    const ov = { primary };
    if (secondary) ov.secondary = secondary;
    c.selections.colors = { template: c.selections.colors.template, overrides: ov };
    return resolve.resolve(c, FROZEN);
  };
  // A clear primary: the first series is one of its own steps, in both modes; the sequential steps are its hue.
  for (const p of ['#2563eb', '#b91c1c', '#7c3aed', '#c2410c']) {
    const id = own(p);
    for (const mode of ['light', 'dark']) {
      const set = id.extensions.chart.colors[mode];
      assert.ok(id.tokens.color.ramps.primary.includes(set.categorical[0]), `${p} ${mode} → ${set.categorical[0]}`);
      assert.ok(hueGap(set.sequential[4 * (mode === 'light')], p) < 12, `${p} ${mode} sequential`);
    }
  }
  // A muted teal keeps its hue, made chart-ready (it would read as gray as it is).
  const teal = own('#0f766e').extensions.chart.colors.light.categorical[0];
  assert.notEqual(teal, '#0f766e');
  assert.ok(hueGap(teal, '#0f766e') < 12, teal);
  // A gray primary gives the secondary's hue; with both gray, the template's own seeds in their order.
  const fromSecondary = own('#6b7280', '#ea580c').extensions.chart.colors.light.categorical[0];
  assert.ok(hueGap(fromSecondary, '#ea580c') < 12, fromSecondary);
  const gray = own('#6b7280', '#71717a');
  const spec = resolve.chartSpec(DATA.templates['chart-colors'].find((t) => t.id === 'chart-brand')).spec;
  assert.deepEqual(gray.extensions.chart.colors, modes.chart({ ...spec, derive: undefined }, gray.tokens.color));
  // A fixed set does not follow the primary.
  c.selections['chart-colors'] = { template: 'chart-okabe-ito' };
  assert.deepEqual(
    own('#0f766e').extensions.chart.colors.light.categorical,
    own('#b91c1c').extensions.chart.colors.light.categorical
  );
});

test('chart and number style: each template gives its nine parts, and each part can be adjusted on its own', () => {
  const expected = {
    'charts-clean': ['rounded', 'straight', 'thin', 'none', 'light', 'axis', 'full', 'arrow-color', 'dot'],
    'charts-soft': ['rounded', 'smooth', 'bold', 'soft', 'none', 'direct', 'compact', 'arrow-color', 'pulse'],
    'charts-technical': ['square', 'straight', 'thin', 'none', 'full', 'axis', 'full', 'text', 'badge'],
    'charts-bold': ['square', 'straight', 'bold', 'soft', 'light', 'direct', 'compact', 'color', 'badge'],
    'charts-minimal': ['rounded', 'smooth', 'thin', 'none', 'none', 'direct', 'compact', 'text', 'dot']
  };
  assert.deepEqual(resolve.CHART_PARTS, [
    'bars',
    'lines',
    'weight',
    'area',
    'grid',
    'labels',
    'numbers',
    'delta',
    'live'
  ]);
  assert.deepEqual(
    DATA.templates.charts.map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections.charts = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.deepEqual(Object.values(id.extensions.chart.style), parts, tpl);
    assert.deepEqual(Object.keys(id.extensions.chart.style), resolve.CHART_PARTS, tpl);
    assert.equal(validate.check('identity', id).valid, true, tpl);
  }
  const c = fromIdentity('calm-corporate');
  c.selections.charts = { template: 'charts-clean', overrides: { numbers: 'compact', delta: 'text', grid: 'none' } };
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(
    [id.extensions.chart.style.numbers, id.extensions.chart.style.delta, id.extensions.chart.style.grid],
    ['compact', 'text', 'none']
  );
  assert.equal(validate.check('identity', id).valid, true);
  for (const [k, v] of [
    ['bars', 'round'],
    ['grid', 'dotted'],
    ['delta', 'arrows'],
    ['numbers', 1],
    ['legend', 'top']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.charts = { template: 'charts-clean', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /charts/);
  }
});

test('number cards: a chosen template is named in extensions.components.kpi, after the alerts', () => {
  for (const t of DATA.templates.kpi) {
    const c = fromIdentity('calm-corporate');
    c.selections.kpi = { template: t.id };
    const id = resolve.resolve(c, FROZEN);
    assert.deepEqual(
      Object.keys(id.extensions.components),
      ['button', 'card', 'input', 'alert', 'kpi', 'header', 'footer', 'table'],
      t.id
    );
    assert.equal(id.extensions.components.kpi, t.id);
  }
});

test('charts: older choices (none of the three) take the defaults, filled automatically, and gain nothing', () => {
  for (const ready of ['calm-corporate', 'warm-friendly', 'government']) {
    const c = withoutCharts(ready);
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, ready);
    assert.deepEqual(id.autoFilled, CHART_ELEMENTS, ready);
    assert.deepEqual(
      CHART_ELEMENTS.map((e) => id.selections[e]),
      [{ template: 'chart-brand' }, { template: 'charts-clean' }, { template: 'kpi-plain' }],
      ready
    );
    assert.equal('chart' in id.extensions, false, ready);
    assert.equal('kpi' in id.extensions.components, false, ready);
    // The same identity as choosing them, apart from the charts and the automatic list.
    const chosen = resolve.resolve(fromIdentity(ready), FROZEN);
    assert.ok(chosen.extensions.chart.colors && chosen.extensions.chart.style, ready);
    assert.ok(chosen.extensions.components.kpi, ready);
    const expected = JSON.parse(JSON.stringify(chosen.extensions));
    delete expected.chart;
    delete expected.components.kpi;
    assert.equal(JSON.stringify(id.extensions), JSON.stringify(expected), ready);
    assert.equal(JSON.stringify(id.tokens), JSON.stringify(chosen.tokens), ready);
    // Its files are those of the identity made before, byte for byte, apart from the selections and the list.
    const now = bundle.build(id).files;
    const old = JSON.parse(JSON.stringify(id));
    for (const e of CHART_ELEMENTS) delete old.selections[e];
    old.autoFilled = [];
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], `${ready} ${f}`);
  }
  // Each one on its own: only what is chosen is written.
  const c = withoutCharts('calm-corporate');
  c.selections.charts = { template: 'charts-soft' };
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(Object.keys(id.extensions.chart), ['style']);
  assert.deepEqual(id.autoFilled, ['chart-colors', 'kpi']);
  // A key that is there but names nothing is still an error, and so is a template of another element.
  const d = fromIdentity('calm-corporate');
  d.selections.kpi = { template: undefined };
  refused(() => resolve.resolve(d, FROZEN), /kpi: no template chosen/);
  d.selections.kpi = { template: 'charts-clean' };
  refused(() => resolve.resolve(d, FROZEN), /kpi: "charts-clean" is a charts template/);
});

test('chart colors: a template whose seeds cannot be read is refused', () => {
  const data = JSON.parse(JSON.stringify(DATA));
  const t = data.templates['chart-colors'].find((x) => x.id === 'chart-calm');
  delete t.tokens.chart.diverging.mid;
  t.extras = { derive: 'primary' };
  const c = fromIdentity('calm-corporate');
  c.selections['chart-colors'] = { template: 'chart-calm' };
  refused(() => resolve.resolve(c, deepFreeze(data)), /diverging\.mid .*extras\.derive|extras\.derive|diverging\.mid/);
  const read = resolve.chartSpec(t);
  assert.deepEqual(read.problems, [
    'chart-colors: the template has no diverging.mid color (#rrggbb)',
    'chart-colors: extras.derive must be "brand" (or left out)'
  ]);
});

/* ---------- websites, part A (add-ons batch 5): header and menu, footer, site extras ---------- */

// (Part B's first screen and ready sections are left out with them: choices from before part A have none of the five.)
const SITE_ELEMENTS = ['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'];
const withoutSite = (id) => {
  const c = fromIdentity(id);
  for (const e of SITE_ELEMENTS) delete c.selections[e];
  return c;
};

test('header: each template gives its two behavior parts in extensions.site.header, and each can be adjusted', () => {
  const expected = {
    'header-classic': ['sticky', 'drawer'],
    'header-centered': ['sticky', 'fullscreen'],
    'header-pill': ['sticky', 'sheet'],
    'header-transparent': ['sticky', 'fullscreen'],
    'header-underline': ['hide-on-scroll', 'drawer'],
    'header-floating': ['sticky', 'sheet'],
    'header-minimal': ['none', 'fullscreen'],
    'header-search': ['sticky', 'drawer']
  };
  assert.deepEqual(
    DATA.templates.header.map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, [sticky, mobileMenu]] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections.header = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(id.extensions.site.header, { sticky, mobileMenu }, tpl);
    assert.equal(id.extensions.components.header, tpl);
    // The website parts sit after the charts, before the mobile app, the web app and the right-to-left notes (the
    // identity schema's order).
    assert.deepEqual(
      Object.keys(id.extensions)
        .filter((k) => k !== 'modes')
        .slice(-9),
      ['chart', 'site', 'app', 'webApp', 'desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl'],
      tpl
    );
    assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'hero', 'sections', 'commerce'], tpl);
  }
  const c = fromIdentity('calm-corporate');
  c.selections.header = { template: 'header-classic', overrides: { sticky: 'hide-on-scroll', 'mobile-menu': 'sheet' } };
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.extensions.site.header, { sticky: 'hide-on-scroll', mobileMenu: 'sheet' });
  assert.deepEqual(id.selections.header.overrides, { 'mobile-menu': 'sheet', sticky: 'hide-on-scroll' });
  for (const [k, v] of [
    ['sticky', 'fixed'],
    ['mobile-menu', 'popup'],
    ['mobileMenu', 'sheet'],
    ['layout', 'centered']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.header = { template: 'header-classic', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /header/);
  }
});

test('footer: a chosen template is named in extensions.components.footer, after the header', () => {
  for (const t of DATA.templates.footer) {
    const c = fromIdentity('calm-corporate');
    c.selections.footer = { template: t.id };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(id.extensions.components.footer, t.id);
    assert.deepEqual(Object.keys(id.extensions.components).slice(-3), ['header', 'footer', 'table'], t.id);
  }
  const bad = fromIdentity('calm-corporate');
  bad.selections.footer = { template: 'footer-columns', overrides: { layout: 'line' } };
  refused(() => resolve.resolve(bad, FROZEN), /footer: "layout" cannot be adjusted/);
});

test('site extras: each preset gives its six parts in extensions.site.extras, and each part can be adjusted', () => {
  const expected = {
    'extras-simple': ['none', 'static', 'bar', 'short', 'none', 'none'],
    'extras-company': ['circle', 'none', 'bar', 'text', 'button', 'none'],
    'extras-saudi-store': ['pill', 'rotating', 'card', 'text', 'button', 'mobile'],
    'extras-campaign': ['circle', 'rotating', 'card', 'short', 'none', 'mobile']
  };
  assert.deepEqual(
    DATA.templates['site-extras'].map((t) => t.id),
    Object.keys(expected)
  );
  assert.deepEqual(resolve.EXTRAS_PARTS, ['whatsapp', 'announce', 'cookies', 'language', 'toTop', 'stickyCta']);
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections['site-extras'] = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.values(id.extensions.site.extras), parts, tpl);
    assert.deepEqual(Object.keys(id.extensions.site.extras), resolve.EXTRAS_PARTS, tpl);
  }
  for (const part of resolve.EXTRAS_PARTS)
    for (const v of resolve.SITE_EXTRAS[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections['site-extras'] = { template: 'extras-simple', overrides: { [resolve.adjustment(part)]: v } };
      assert.equal(resolve.resolve(c, FROZEN).extensions.site.extras[part], v, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['whatsapp', 'square'],
    ['cookies', 'banner'],
    ['to-top', true],
    ['toTop', 'button'],
    ['popup', 'none']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections['site-extras'] = { template: 'extras-simple', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /site-extras/);
  }
});

test('websites: older choices (none of the three) take the defaults, filled automatically, and gain nothing', () => {
  for (const ready of ['calm-corporate', 'warm-friendly', 'clean-store']) {
    const c = withoutSite(ready);
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, ready);
    assert.deepEqual(id.autoFilled, SITE_ELEMENTS, ready);
    assert.deepEqual(
      SITE_ELEMENTS.map((e) => id.selections[e]),
      [
        { template: 'header-classic' },
        { template: 'footer-columns' },
        { template: 'extras-simple' },
        { template: 'hero-split' },
        { template: 'sections-simple' },
        { template: 'commerce-classic' }
      ],
      ready
    );
    assert.equal('site' in id.extensions, false, ready);
    assert.equal('header' in id.extensions.components, false, ready);
    assert.equal('footer' in id.extensions.components, false, ready);
    const chosen = resolve.resolve(fromIdentity(ready), FROZEN);
    const expected = JSON.parse(JSON.stringify(chosen.extensions));
    delete expected.site;
    delete expected.components.header;
    delete expected.components.footer;
    assert.equal(JSON.stringify(id.extensions), JSON.stringify(expected), ready);
    assert.equal(JSON.stringify(id.tokens), JSON.stringify(chosen.tokens), ready);
    // Its files are those of the identity made before, byte for byte, apart from the selections and the list.
    const now = bundle.build(id).files;
    const old = JSON.parse(JSON.stringify(id));
    for (const e of SITE_ELEMENTS) delete old.selections[e];
    old.autoFilled = [];
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], `${ready} ${f}`);
  }
  // Each one on its own: only what is chosen is written.
  const c = withoutSite('calm-corporate');
  c.selections['site-extras'] = { template: 'extras-company' };
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(Object.keys(id.extensions.site), ['extras']);
  assert.deepEqual(id.autoFilled, ['header', 'footer', 'hero', 'sections', 'commerce']);
  c.selections.footer = { template: 'footer-line' };
  const two = resolve.resolve(c, FROZEN);
  assert.equal(two.extensions.components.footer, 'footer-line');
  assert.equal('header' in two.extensions.components, false);
  assert.deepEqual(Object.keys(two.extensions.site), ['extras']);
  // A key that is there but names nothing is still an error, and so is a template of another element.
  const d = fromIdentity('calm-corporate');
  d.selections.header = { template: undefined };
  refused(() => resolve.resolve(d, FROZEN), /header: no template chosen/);
  d.selections.header = { template: 'footer-columns' };
  refused(() => resolve.resolve(d, FROZEN), /header: "footer-columns" is a footer template/);
});

test('websites: a template whose parts cannot be read is refused, and partsOf names what is missing', () => {
  const data = JSON.parse(JSON.stringify(DATA));
  const h = data.templates.header.find((x) => x.id === 'header-pill');
  delete h.tokens.header.mobileMenu;
  const x = data.templates['site-extras'].find((t) => t.id === 'extras-company');
  x.tokens.site.cookies.$value = 'popup';
  const c = fromIdentity('calm-corporate');
  c.selections.header = { template: 'header-pill' };
  refused(() => resolve.resolve(c, deepFreeze(data)), /header: the template has no mobileMenu/);
  const d = fromIdentity('calm-corporate');
  d.selections['site-extras'] = { template: 'extras-company' };
  refused(() => resolve.resolve(d, deepFreeze(data)), /site-extras: the template has no cookies/);
  assert.deepEqual(resolve.partsOf('header', h).problems, [
    'header: the template has no mobileMenu (tokens.header.mobileMenu: drawer, fullscreen, sheet)'
  ]);
  assert.deepEqual(resolve.partsOf('header', h, { 'mobile-menu': 'sheet' }), {
    parts: { sticky: 'sticky', mobileMenu: 'sheet' },
    problems: []
  });
  assert.deepEqual(resolve.partsOf('footer', {}).problems, ['footer: has no parts']);
});

/* ---------- websites, part B (add-ons batch 5): the first screen and the ready sections ---------- */

test('first screen: each template gives its five parts in extensions.site.hero, and each can be adjusted', () => {
  const expected = {
    'hero-split': ['split', 'start', 'shot', 'two', 'rating'],
    'hero-centered': ['centered', 'center', 'shot', 'two', 'logos'],
    'hero-overlay': ['overlay', 'start', 'shapes', 'one', 'none'],
    'hero-product': ['product', 'start', 'shot', 'one', 'rating'],
    'hero-form': ['form', 'start', 'shapes', 'one', 'logos'],
    'hero-type': ['type', 'center', 'none', 'two', 'none'],
    'hero-video': ['video', 'center', 'shot', 'two', 'rating']
  };
  assert.deepEqual(
    DATA.templates.hero.map((t) => t.id),
    Object.keys(expected)
  );
  assert.deepEqual(resolve.HERO_PARTS, ['layout', 'align', 'media', 'cta', 'trust']);
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections.hero = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.values(id.extensions.site.hero), parts, tpl);
    assert.deepEqual(Object.keys(id.extensions.site.hero), resolve.HERO_PARTS, tpl);
    // After the header and the extras, in the identity schema's order.
    assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'hero', 'sections', 'commerce'], tpl);
  }
  for (const part of resolve.HERO_PARTS)
    for (const v of resolve.HERO[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections.hero = { template: 'hero-split', overrides: { [part]: v } };
      assert.equal(resolve.resolve(c, FROZEN).extensions.site.hero[part], v, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['layout', 'carousel'],
    ['cta', 'three'],
    ['media', true],
    ['badge', 'none']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.hero = { template: 'hero-split', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /hero/);
  }
});

test('ready sections: each preset gives its fifteen parts in extensions.site.sections, and each can be adjusted', () => {
  assert.deepEqual(
    DATA.templates.sections.map((t) => t.id),
    ['sections-simple', 'sections-elegant', 'sections-bold', 'sections-technical', 'sections-warm']
  );
  assert.equal(resolve.SECTION_PARTS.length, 15);
  for (const t of DATA.templates.sections) {
    const c = fromIdentity('calm-corporate');
    c.selections.sections = { template: t.id };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, t.id);
    assert.deepEqual(Object.keys(id.extensions.site.sections), resolve.SECTION_PARTS, t.id);
    for (const p of resolve.SECTION_PARTS)
      assert.equal(id.extensions.site.sections[p], t.tokens.sections[p].$value, `${t.id} ${p}`);
  }
  // Only the bold preset asks for the exit offer (it is opt-in).
  assert.deepEqual(
    DATA.templates.sections.filter((t) => t.tokens.sections.exitOffer.$value === 'once').map((t) => t.id),
    ['sections-bold']
  );
  for (const part of resolve.SECTION_PARTS)
    for (const v of resolve.SECTIONS[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections.sections = { template: 'sections-simple', overrides: { [resolve.adjustment(part)]: v } };
      assert.equal(resolve.resolve(c, FROZEN).extensions.site.sections[part], v, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['pricing', 'slider'],
    ['exitOffer', 'once'],
    ['exit-offer', 'always'],
    ['hero', 'split']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.sections = { template: 'sections-simple', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /sections/);
  }
});

test('the scroll story: off in every preset, and an identity made before it is still a valid one', () => {
  for (const t of DATA.templates.sections) assert.equal(t.tokens.sections.story.$value, 'none', t.id);
  assert.deepEqual(resolve.SECTIONS.story, ['none', 'grow', 'turn', 'steps']);
  const id = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  delete id.extensions.site.sections.story;
  assert.equal(validate.check('identity', id).valid, true);
  id.extensions.site.sections.story = 'spin';
  assert.equal(validate.check('identity', id).valid, false);
});

test('websites part B: choices without the two take their defaults, filled automatically, and gain nothing', () => {
  const c = fromIdentity('clean-store');
  delete c.selections.hero;
  delete c.selections.sections;
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['hero', 'sections']);
  assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'commerce']);
  const chosen = resolve.resolve(fromIdentity('clean-store'), FROZEN);
  assert.equal(JSON.stringify(id.tokens), JSON.stringify(chosen.tokens));
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections.hero;
  delete old.selections.sections;
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  // Each one on its own.
  c.selections.sections = { template: 'sections-warm' };
  assert.deepEqual(Object.keys(resolve.resolve(c, FROZEN).extensions.site), [
    'header',
    'extras',
    'sections',
    'commerce'
  ]);
});

/* ---------- websites, part C (add-ons batch 5): the store and payment ---------- */

test('store and payment: each template gives its seven parts in extensions.site.commerce, and each can be adjusted', () => {
  const expected = {
    'commerce-classic': ['classic', 'stars', 'drawer', 'steps', 6, 'both', 'vat'],
    'commerce-saudi': ['classic', 'number', 'drawer', 'one-page', 6, 'both', 'vat'],
    'commerce-minimal': ['minimal', 'number', 'page', 'one-page', 3, 'none', 'simple'],
    'commerce-boutique': ['overlay', 'stars', 'drawer', 'steps', 4, 'tamara', 'vat'],
    'commerce-catalog': ['list', 'number', 'page', 'steps', 4, 'none', 'vat'],
    'commerce-marketplace': ['classic', 'stars', 'page', 'steps', 6, 'tabby', 'vat']
  };
  assert.deepEqual(
    DATA.templates.commerce.map((t) => t.id),
    Object.keys(expected)
  );
  assert.deepEqual(resolve.COMMERCE_PARTS, [
    'productCard',
    'rating',
    'cart',
    'checkout',
    'payments',
    'installments',
    'invoice'
  ]);
  assert.deepEqual(resolve.PAYMENTS, ['mada', 'applepay', 'stcpay', 'visa', 'mastercard', 'cod']);
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections.commerce = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    const got = id.extensions.site.commerce;
    assert.deepEqual(Object.keys(got), resolve.COMMERCE_PARTS, tpl);
    assert.deepEqual(
      Object.values(got).map((v) => (Array.isArray(v) ? v.length : v)),
      parts,
      tpl
    );
    // After the header, the extras, the first screen and the ready sections, in the identity schema's order.
    assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'hero', 'sections', 'commerce'], tpl);
  }
  for (const part of Object.keys(resolve.COMMERCE))
    for (const v of resolve.COMMERCE[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections.commerce = { template: 'commerce-classic', overrides: { [resolve.adjustment(part)]: v } };
      assert.equal(resolve.resolve(c, FROZEN).extensions.site.commerce[part], v, `${part} ${v}`);
    }
  // The payment methods: a list adjusted as text, written in the fixed order, each once; "" for none.
  const c = fromIdentity('calm-corporate');
  c.selections.commerce = { template: 'commerce-classic', overrides: { payments: 'cod,visa,mada' } };
  let id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.extensions.site.commerce.payments, ['mada', 'visa', 'cod']);
  assert.deepEqual(id.selections.commerce.overrides, { payments: 'mada,visa,cod' });
  c.selections.commerce.overrides = { payments: '' };
  id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.extensions.site.commerce.payments, []);
  assert.equal(validate.check('identity', id).valid, true);
  for (const [k, v] of [
    ['product-card', 'grid'],
    ['productCard', 'classic'],
    ['payments', 'mada,mada'],
    ['payments', 'paypal'],
    ['payments', ['mada']],
    ['installments', 'all'],
    ['invoice', 'pdf']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections.commerce = { template: 'commerce-classic', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /commerce/);
  }
  // A template whose list cannot be read is refused, and partsOf names it.
  const broken = JSON.parse(JSON.stringify(DATA.templates.commerce[0]));
  broken.extras.payments = ['mada', 'bitcoin'];
  assert.match(resolve.partsOf('commerce', broken).problems.join(), /no payments \(extras\.payments: a list of mada/);
});

test('websites part C: choices without the store and payment take its default, filled automatically, and gain nothing', () => {
  const c = fromIdentity('clean-store');
  delete c.selections.commerce;
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['commerce']);
  assert.deepEqual(id.selections.commerce, { template: 'commerce-classic' });
  assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'hero', 'sections']);
  const chosen = resolve.resolve(fromIdentity('clean-store'), FROZEN);
  assert.equal(JSON.stringify(id.tokens), JSON.stringify(chosen.tokens));
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections.commerce;
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  assert.doesNotMatch(now['DESIGN.md'], /Store and payment|hw-invoice|ZATCA/);
});

/* ---------- mobile apps (add-ons batch 6): the app shell and the app icon ---------- */

test('mobile apps: each app shell template gives its nine parts in extensions.app.shell, each can be adjusted', () => {
  const expected = {
    'shell-ios': ['ios', 'tabbar', 'large', 'half', 'inset', 'on', 'on', 'light', '44'],
    'shell-android': ['android', 'tabbar-fab', 'inline', 'half', 'plain', 'on', 'on', 'rich', '48'],
    'shell-unified': ['unified', 'tabbar', 'centered', 'card', 'cards', 'on', 'on', 'light', '48'],
    'shell-simple': ['ios', 'tabbar', 'inline', 'full', 'plain', 'off', 'off', 'none', '44']
  };
  assert.deepEqual(
    DATA.templates['mobile-shell'].map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections['mobile-shell'] = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.keys(id.extensions.app.shell), resolve.SHELL_PARTS, tpl);
    assert.deepEqual(Object.values(id.extensions.app.shell), parts, tpl);
    // After the website parts, before the web app and the right-to-left notes; the shell before the icon, then the
    // flows (part B).
    assert.deepEqual(
      Object.keys(id.extensions)
        .filter((k) => k !== 'modes')
        .slice(-8),
      ['site', 'app', 'webApp', 'desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl'],
      tpl
    );
    assert.deepEqual(Object.keys(id.extensions.app), ['shell', 'icon', 'flows'], tpl);
  }
  for (const part of resolve.SHELL_PARTS)
    for (const v of resolve.SHELL[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections['mobile-shell'] = { template: 'shell-ios', overrides: { [part]: v } };
      const id = resolve.resolve(c, FROZEN);
      assert.equal(id.extensions.app.shell[part], v, `${part} ${v}`);
      assert.equal(validate.check('identity', id).valid, true, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['platform', 'windows'],
    ['nav', 'tabs'],
    ['touch', 48],
    ['touch', '40'],
    ['haptics', 'strong'],
    ['swipe', true]
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections['mobile-shell'] = { template: 'shell-ios', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /mobile-shell/);
  }
  const broken = JSON.parse(JSON.stringify(DATA.templates['mobile-shell'][0]));
  broken.tokens.shell.platform.$value = 'symbian';
  assert.match(resolve.partsOf('mobile-shell', broken).problems.join(), /no platform \(tokens\.shell\.platform: ios/);
});

test('mobile apps: each app icon template gives its four parts in extensions.app.icon, each can be adjusted', () => {
  const expected = {
    'icon-gradient': ['gradient', 'logo', 'standard', 'check'],
    'icon-flat': ['flat', 'brand-fill', 'standard', 'home'],
    'icon-glyph': ['glyph-on-color', 'shapes', 'rich', 'bell'],
    'icon-letter': ['letter', 'brand-fill', 'rich', 'check'],
    'icon-outline': ['outline', 'logo', 'rich', 'clock']
  };
  assert.deepEqual(
    DATA.templates['app-icon'].map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections['app-icon'] = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.values(id.extensions.app.icon), parts, tpl);
  }
  for (const part of resolve.APP_ICON_PARTS)
    for (const v of resolve.APP_ICON[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections['app-icon'] = { template: 'icon-gradient', overrides: { [part]: v } };
      assert.equal(resolve.resolve(c, FROZEN).extensions.app.icon[part], v, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['icon', 'photo'],
    ['glyph', 'star'],
    ['splash', 'video'],
    ['notification', 'quiet']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections['app-icon'] = { template: 'icon-gradient', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /app-icon/);
  }
});

test('mobile apps: choices without them take the defaults, filled automatically, and gain nothing in their files', () => {
  const c = fromIdentity('calm-corporate');
  delete c.selections['mobile-shell'];
  delete c.selections['app-icon'];
  delete c.selections['app-flows'];
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['mobile-shell', 'app-icon', 'app-flows']);
  assert.deepEqual(id.selections['mobile-shell'], { template: 'shell-ios' });
  assert.deepEqual(id.selections['app-icon'], { template: 'icon-gradient' });
  assert.equal('app' in id.extensions, false);
  const chosen = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  assert.equal(JSON.stringify(id.tokens), JSON.stringify(chosen.tokens));
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections['mobile-shell'];
  delete old.selections['app-icon'];
  delete old.selections['app-flows'];
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  assert.doesNotMatch(now['DESIGN.md'], /Mobile shell|App icon/);
  // Each on its own: an identity that chose only the icon carries only the icon.
  const one = fromIdentity('calm-corporate');
  delete one.selections['mobile-shell'];
  delete one.selections['app-flows'];
  const onlyIcon = resolve.resolve(one, FROZEN);
  assert.deepEqual(Object.keys(onlyIcon.extensions.app), ['icon']);
  assert.deepEqual(onlyIcon.autoFilled, ['mobile-shell', 'app-flows']);
});

/* ---------- mobile apps part B (add-ons batch 6): the app flows ---------- */

test('mobile apps part B: each app flows template gives its seven parts in extensions.app.flows, each adjustable', () => {
  const expected = {
    'flows-standard': ['swipe', 'pre-prompt', 'both', 'plans', 'stars', 'banner', 'soft'],
    'flows-quick': ['single', 'inline', 'fingerprint', 'single', 'thumbs', 'banner', 'soft'],
    'flows-premium': ['video', 'pre-prompt', 'face', 'compare', 'stars', 'banner', 'soft'],
    'flows-secure': ['single', 'pre-prompt', 'both', 'plans', 'thumbs', 'screen', 'forced']
  };
  assert.deepEqual(
    DATA.templates['app-flows'].map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections['app-flows'] = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.keys(id.extensions.app.flows), resolve.FLOWS_PARTS, tpl);
    assert.deepEqual(Object.values(id.extensions.app.flows), parts, tpl);
    // The flows come after the shell and the icon.
    assert.deepEqual(Object.keys(id.extensions.app), ['shell', 'icon', 'flows'], tpl);
  }
  for (const part of resolve.FLOWS_PARTS)
    for (const v of resolve.FLOWS[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections['app-flows'] = { template: 'flows-standard', overrides: { [part]: v } };
      const id = resolve.resolve(c, FROZEN);
      assert.equal(id.extensions.app.flows[part], v, `${part} ${v}`);
      assert.equal(validate.check('identity', id).valid, true, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['welcome', 'carousel'],
    ['permissions', 'never'],
    ['biometric', 'iris'],
    ['paywall', 'trial'],
    ['rating', 5],
    ['offline', 'none'],
    ['update', true]
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections['app-flows'] = { template: 'flows-standard', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /app-flows/);
  }
  const broken = JSON.parse(JSON.stringify(DATA.templates['app-flows'][0]));
  broken.tokens.flows.paywall.$value = 'trial';
  assert.match(resolve.partsOf('app-flows', broken).problems.join(), /no paywall \(tokens\.flows\.paywall: plans/);
});

test('mobile apps part B: choices without the app flows take the default, filled automatically, and gain nothing', () => {
  const c = fromIdentity('calm-corporate');
  delete c.selections['app-flows'];
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['app-flows']);
  assert.deepEqual(id.selections['app-flows'], { template: 'flows-standard' });
  assert.deepEqual(Object.keys(id.extensions.app), ['shell', 'icon']);
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections['app-flows'];
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  assert.doesNotMatch(now['DESIGN.md'], /App flows/);
  // Only the flows chosen: the app carries only them.
  const only = fromIdentity('calm-corporate');
  delete only.selections['mobile-shell'];
  delete only.selections['app-icon'];
  const flows = resolve.resolve(only, FROZEN);
  assert.deepEqual(Object.keys(flows.extensions.app), ['flows']);
  assert.deepEqual(flows.autoFilled, ['mobile-shell', 'app-icon']);
});

/* ---------- web apps (add-ons batch 7, part A1): the web app shell and data tables ---------- */

test('web apps: each web app shell template gives its nine parts in extensions.webApp.shell, each adjustable', () => {
  const expected = {
    'webshell-calm': ['collapsible', 'search', 'comfortable', 'on', 'on', 'panel', 'auto', 'toast', 'none'],
    'webshell-pro': ['rail', 'search', 'compact', 'on', 'on', 'panel', 'auto', 'toast', 'banner'],
    'webshell-simple': ['top', 'minimal', 'comfortable', 'off', 'off', 'page', 'manual', 'toast', 'none'],
    'webshell-team': ['full', 'breadcrumbs', 'comfortable', 'on', 'on', 'panel', 'auto', 'toast', 'banner']
  };
  assert.deepEqual(
    DATA.templates['web-shell'].map((t) => t.id),
    Object.keys(expected)
  );
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections['web-shell'] = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.keys(id.extensions.webApp.shell), resolve.WEB_SHELL_PARTS, tpl);
    assert.deepEqual(Object.values(id.extensions.webApp.shell), parts, tpl);
    // After the mobile app, before the right-to-left notes (the identity schema's order).
    assert.deepEqual(
      Object.keys(id.extensions)
        .filter((k) => k !== 'modes')
        .slice(-7),
      ['app', 'webApp', 'desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl'],
      tpl
    );
    // The shell first, then the data tables' layout (fromIdentity chose both).
    assert.deepEqual(Object.keys(id.extensions.webApp), ['shell', 'table'], tpl);
  }
  for (const part of resolve.WEB_SHELL_PARTS)
    for (const v of resolve.WEB_SHELL[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections['web-shell'] = { template: 'webshell-calm', overrides: { [part]: v } };
      const id = resolve.resolve(c, FROZEN);
      assert.equal(id.extensions.webApp.shell[part], v, `${part} ${v}`);
      assert.equal(validate.check('identity', id).valid, true, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['sidebar', 'floating'],
    ['topbar', 'tabs'],
    ['density', 'cozy'],
    ['palette', true],
    ['shortcuts', 'yes'],
    ['notifications', 'email'],
    ['save', 'never'],
    ['undo', 'trash'],
    ['offline', 'screen']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections['web-shell'] = { template: 'webshell-calm', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /web-shell/);
  }
  const broken = JSON.parse(JSON.stringify(DATA.templates['web-shell'][0]));
  broken.tokens.webShell.sidebar.$value = 'floating';
  assert.match(
    resolve.partsOf('web-shell', broken).problems.join(),
    /no sidebar \(tokens\.webShell\.sidebar: full, rail, collapsible, top\)/
  );
});

test('web apps: a chosen data tables template is named in extensions.components.table, after the footer', () => {
  assert.deepEqual(
    DATA.templates['data-table'].map((t) => t.id),
    [
      'table-lined',
      'table-striped',
      'table-bordered',
      'table-borderless',
      'table-compact',
      'table-cards',
      'table-zebra-soft',
      'table-sticky'
    ]
  );
  for (const t of DATA.templates['data-table']) {
    const c = fromIdentity('calm-corporate');
    c.selections['data-table'] = { template: t.id };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, t.id);
    assert.equal(id.extensions.components.table, t.id);
    assert.deepEqual(Object.keys(id.extensions.components).slice(-3), ['header', 'footer', 'table'], t.id);
    // How it lays a table out, for the exports.
    assert.deepEqual(id.extensions.webApp.table, { phone: t.extras.phone, stickyFirst: t.extras.stickyFirst }, t.id);
  }
  assert.deepEqual(
    DATA.templates['data-table'].filter((t) => t.extras.phone === 'cards').map((t) => t.id),
    ['table-borderless', 'table-cards', 'table-zebra-soft']
  );
  assert.deepEqual(
    DATA.templates['data-table'].filter((t) => t.extras.stickyFirst).map((t) => t.id),
    ['table-sticky']
  );
  // A template whose layout cannot be read is refused.
  const broken = JSON.parse(JSON.stringify(DATA.templates['data-table'][0]));
  broken.extras.phone = 'list';
  const lib = JSON.parse(JSON.stringify(FROZEN));
  lib.templates['data-table'] = [broken];
  const c = fromIdentity('calm-corporate');
  refused(() => resolve.resolve(c, lib), /data-table: the template has no layout/);
  // A template id the library does not have is refused, never ignored.
  const bad = fromIdentity('calm-corporate');
  bad.selections['data-table'] = { template: 'table-nope' };
  refused(() => resolve.resolve(bad, FROZEN), /data-table/);
});

test('web apps: choices without them take the defaults, filled automatically, and gain nothing', () => {
  const c = fromIdentity('calm-corporate');
  delete c.selections['web-shell'];
  delete c.selections['data-table'];
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['web-shell', 'data-table']);
  assert.deepEqual(id.selections['web-shell'], { template: 'webshell-calm' });
  assert.deepEqual(id.selections['data-table'], { template: 'table-lined' });
  assert.equal('webApp' in id.extensions, false);
  assert.equal('table' in id.extensions.components, false);
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections['web-shell'];
  delete old.selections['data-table'];
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  assert.doesNotMatch(now['DESIGN.md'], /## Web app/);
  // Each on its own: an identity that chose only the data tables carries only them.
  const one = fromIdentity('calm-corporate');
  delete one.selections['web-shell'];
  const onlyTable = resolve.resolve(one, FROZEN);
  assert.deepEqual(Object.keys(onlyTable.extensions.webApp), ['table']);
  assert.equal(onlyTable.extensions.components.table, 'table-lined');
  assert.deepEqual(onlyTable.autoFilled, ['web-shell']);
  const two = fromIdentity('calm-corporate');
  delete two.selections['data-table'];
  const onlyShell = resolve.resolve(two, FROZEN);
  assert.deepEqual(Object.keys(onlyShell.extensions.webApp), ['shell']);
  assert.doesNotMatch(bundle.build(onlyShell).files['DESIGN.md'], /### Data tables/);
  assert.equal('table' in onlyShell.extensions.components, false);
  assert.deepEqual(onlyShell.autoFilled, ['data-table']);
});

/* ---------- desktop apps (add-ons batch 7, part B1): the desktop app shell ---------- */

test('desktop apps: each desktop app shell template gives its ten parts in extensions.desktopApp.shell, each adjustable', () => {
  const expected = {
    'deskshell-mac': ['macos', 'unified', 'translucent', 'icons', 'on', 'on', 'comfortable', 'none', 'off', 'banner'],
    'deskshell-windows': [
      'windows',
      'unified',
      'translucent',
      'labels',
      'on',
      'on',
      'comfortable',
      'menubar',
      'on',
      'banner'
    ],
    'deskshell-neutral': ['neutral', 'titled', 'solid', 'labels', 'off', 'off', 'comfortable', 'none', 'off', 'banner'],
    'deskshell-compact': ['macos', 'unified', 'solid', 'icons', 'on', 'on', 'compact', 'menubar', 'on', 'none']
  };
  assert.deepEqual(
    DATA.templates['desktop-shell'].map((t) => t.id),
    Object.keys(expected)
  );
  assert.deepEqual(resolve.DESKTOP_SHELL_PARTS, [
    'platform',
    'window',
    'sidebar',
    'toolbar',
    'statusbar',
    'tabs',
    'density',
    'tray',
    'badge',
    'notify'
  ]);
  for (const [tpl, parts] of Object.entries(expected)) {
    const c = fromIdentity('calm-corporate');
    c.selections['desktop-shell'] = { template: tpl };
    const id = resolve.resolve(c, FROZEN);
    assert.equal(validate.check('identity', id).valid, true, tpl);
    assert.deepEqual(Object.keys(id.extensions.desktopApp), ['shell'], tpl);
    assert.deepEqual(Object.keys(id.extensions.desktopApp.shell), resolve.DESKTOP_SHELL_PARTS, tpl);
    assert.deepEqual(Object.values(id.extensions.desktopApp.shell), parts, tpl);
    // After the web app, before the right-to-left notes (the identity schema's order).
    assert.deepEqual(
      Object.keys(id.extensions)
        .filter((k) => k !== 'modes')
        .slice(-6),
      ['webApp', 'desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl'],
      tpl
    );
  }
  for (const part of resolve.DESKTOP_SHELL_PARTS)
    for (const v of resolve.DESKTOP_SHELL[part]) {
      const c = fromIdentity('calm-corporate');
      c.selections['desktop-shell'] = { template: 'deskshell-mac', overrides: { [part]: v } };
      const id = resolve.resolve(c, FROZEN);
      assert.equal(id.extensions.desktopApp.shell[part], v, `${part} ${v}`);
      assert.equal(validate.check('identity', id).valid, true, `${part} ${v}`);
    }
  for (const [k, v] of [
    ['platform', 'linux'],
    ['window', 'floating'],
    ['sidebar', 'glass'],
    ['toolbar', 'text'],
    ['statusbar', true],
    ['tabs', 'yes'],
    ['density', 'cozy'],
    ['tray', 'dock'],
    ['badge', 1],
    ['notify', 'sound']
  ]) {
    const bad = fromIdentity('calm-corporate');
    bad.selections['desktop-shell'] = { template: 'deskshell-mac', overrides: { [k]: v } };
    refused(() => resolve.resolve(bad, FROZEN), /desktop-shell/);
  }
  const broken = JSON.parse(JSON.stringify(DATA.templates['desktop-shell'][0]));
  broken.tokens.desktopShell.platform.$value = 'linux';
  assert.match(
    resolve.partsOf('desktop-shell', broken).problems.join(),
    /no platform \(tokens\.desktopShell\.platform: macos, windows, neutral\)/
  );
  const bad = fromIdentity('calm-corporate');
  bad.selections['desktop-shell'] = { template: 'deskshell-nope' };
  refused(() => resolve.resolve(bad, FROZEN), /desktop-shell/);
});

test('desktop apps: choices without the desktop app shell take the default, filled automatically, and gain nothing', () => {
  const c = fromIdentity('calm-corporate');
  delete c.selections['desktop-shell'];
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['desktop-shell']);
  assert.deepEqual(id.selections['desktop-shell'], { template: 'deskshell-mac' });
  assert.equal('desktopApp' in id.extensions, false);
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections['desktop-shell'];
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  assert.doesNotMatch(now['DESIGN.md'], /## Desktop app/);
  // Chosen, it is written, and DESIGN.md gains its section.
  const chosen = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  assert.ok(chosen.extensions.desktopApp.shell);
  assert.match(bundle.build(chosen).files['DESIGN.md'], /## Desktop app/);
});

/* ---------- browser extensions (add-ons batch 8): the extension's look and pages ---------- */

test('browser extensions: each look and pages template gives its eight parts in extensions.browserExt, each adjustable', () => {
  const expected = {
    'ext-shell': {
      'extshell-standard': ['standard', 'tabs', 'glyph', 'count', 'primary', 'options', 'float', 'chromium'],
      'extshell-compact': ['compact', 'single', 'glyph-on-color', 'dot', 'primary', 'options', 'inline', 'chromium'],
      'extshell-sidepanel': ['wide', 'list', 'glyph', 'count', 'neutral', 'side-panel', 'card', 'chromium'],
      'extshell-simple': ['compact', 'single', 'letter', 'none', 'neutral', 'options', 'none', 'safari']
    },
    'ext-pages': {
      'extpages-medium': ['steps', 'explain', 'single', 'off', 'minimal', 'popup', 'badge-dot', 'simple'],
      'extpages-full': ['steps', 'explain', 'submenu', 'on', 'dashboard', 'both', 'page', 'survey'],
      'extpages-light': ['none', 'dialog-only', 'single', 'off', 'none', 'popup', 'none', 'none']
    }
  };
  assert.deepEqual(resolve.EXT_SHELL_PARTS, [
    'popup',
    'layout',
    'icon',
    'badge',
    'badgeColor',
    'settings',
    'inpage',
    'browser'
  ]);
  assert.deepEqual(resolve.EXT_PAGES_PARTS, [
    'welcome',
    'permissions',
    'contextMenu',
    'omnibox',
    'newtab',
    'siteToggle',
    'whatsNew',
    'uninstall'
  ]);
  const KEY = { 'ext-shell': 'shell', 'ext-pages': 'pages' };
  const PARTS = { 'ext-shell': resolve.EXT_SHELL_PARTS, 'ext-pages': resolve.EXT_PAGES_PARTS };
  const VALUES = { 'ext-shell': resolve.EXT_SHELL, 'ext-pages': resolve.EXT_PAGES };
  for (const [element, list] of Object.entries(expected)) {
    assert.deepEqual(
      DATA.templates[element].map((t) => t.id),
      Object.keys(list)
    );
    for (const [tpl, parts] of Object.entries(list)) {
      const c = fromIdentity('calm-corporate');
      c.selections[element] = { template: tpl };
      const id = resolve.resolve(c, FROZEN);
      assert.equal(validate.check('identity', id).valid, true, tpl);
      assert.deepEqual(Object.keys(id.extensions.browserExt), ['shell', 'pages'], tpl);
      assert.deepEqual(Object.keys(id.extensions.browserExt[KEY[element]]), PARTS[element], tpl);
      assert.deepEqual(Object.values(id.extensions.browserExt[KEY[element]]), parts, tpl);
      // After the desktop app, before the right-to-left notes (the identity schema's order).
      assert.deepEqual(
        Object.keys(id.extensions)
          .filter((k) => k !== 'modes')
          .slice(-5),
        ['desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl'],
        tpl
      );
    }
    for (const part of PARTS[element])
      for (const v of VALUES[element][part]) {
        const c = fromIdentity('calm-corporate');
        c.selections[element] = {
          template: resolve.DEFAULTS[element],
          overrides: { [resolve.adjustment(part)]: v }
        };
        const id = resolve.resolve(c, FROZEN);
        assert.equal(id.extensions.browserExt[KEY[element]][part], v, `${part} ${v}`);
        assert.equal(validate.check('identity', id).valid, true, `${part} ${v}`);
      }
    for (const part of PARTS[element]) {
      const bad = fromIdentity('calm-corporate');
      bad.selections[element] = {
        template: resolve.DEFAULTS[element],
        overrides: { [resolve.adjustment(part)]: 'nope' }
      };
      refused(() => resolve.resolve(bad, FROZEN), new RegExp(element));
    }
    const missing = fromIdentity('calm-corporate');
    missing.selections[element] = { template: element.replace('ext-', 'ext') + '-nope' };
    refused(() => resolve.resolve(missing, FROZEN), new RegExp(element));
  }
  // The adjustments are named in lowercase with hyphens.
  assert.equal(resolve.adjustment('badgeColor'), 'badge-color');
  assert.equal(resolve.adjustment('siteToggle'), 'site-toggle');
  const broken = JSON.parse(JSON.stringify(DATA.templates['ext-shell'][0]));
  broken.tokens.extShell.browser.$value = 'netscape';
  assert.match(
    resolve.partsOf('ext-shell', broken).problems.join(),
    /no browser \(tokens\.extShell\.browser: chromium, safari\)/
  );
});

test('browser extensions: choices without them take the defaults, filled automatically, and gain nothing', () => {
  const c = fromIdentity('calm-corporate');
  delete c.selections['ext-shell'];
  delete c.selections['ext-pages'];
  const id = resolve.resolve(c, FROZEN);
  assert.deepEqual(id.autoFilled, ['ext-shell', 'ext-pages']);
  assert.deepEqual(id.selections['ext-shell'], { template: 'extshell-standard' });
  assert.deepEqual(id.selections['ext-pages'], { template: 'extpages-medium' });
  assert.equal('browserExt' in id.extensions, false);
  const now = bundle.build(id).files;
  const old = JSON.parse(JSON.stringify(id));
  delete old.selections['ext-shell'];
  delete old.selections['ext-pages'];
  old.autoFilled = [];
  const before = bundle.build(old).files;
  for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], f);
  assert.doesNotMatch(now['DESIGN.md'], /## Browser extension/);
  // Only one of them chosen: only it is written.
  const onlyPages = fromIdentity('calm-corporate');
  delete onlyPages.selections['ext-shell'];
  const p = resolve.resolve(onlyPages, FROZEN);
  assert.deepEqual(Object.keys(p.extensions.browserExt), ['pages']);
  assert.deepEqual(p.autoFilled, ['ext-shell']);
  // Both chosen: written, and DESIGN.md gains its section.
  const chosen = resolve.resolve(fromIdentity('calm-corporate'), FROZEN);
  assert.deepEqual(Object.keys(chosen.extensions.browserExt), ['shell', 'pages']);
  assert.match(bundle.build(chosen).files['DESIGN.md'], /## Browser extension/);
});
