'use strict';
// Task 2.6: the preview gets exactly the CSS variables tokens.css holds, and the scene text exists in both languages.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const vm = require('vm');
const fs = require('fs');

const generate = require('../picker/js/core/generate.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');
const contrast = require('../picker/js/core/contrast.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;

function ready(id, type) {
  const r = DATA.identities.find((i) => i.id === id);
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
  const project = type ? { project: { type } } : {};
  return resolve.resolve({ name: r.name.ar, ...project, selections }, DATA);
}

test('cssVariables gives, for each mode, exactly the declarations tokens.css makes for that mode', () => {
  for (const name of ['calm-corporate', 'warm-friendly']) {
    const id = ready(name);
    const css = generate.valueFiles(id)['tokens.css'];
    const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
    const forced = css.slice(css.lastIndexOf('{', css.lastIndexOf('}')), css.lastIndexOf('}'));
    const declared = (block) => new Map([...block.matchAll(/^\s*(--[a-z0-9-]+): (.+);$/gm)].map((m) => [m[1], m[2]]));
    const light = new Map(generate.cssVariables(id, 'light'));
    const dark = new Map(generate.cssVariables(id, 'dark'));
    assert.deepEqual(light, declared(root), `${name} light`);
    // Dark: the forced-dark block overrides colors and shadows; everything else is inherited from :root.
    const darkExpected = new Map([...declared(root), ...declared(forced)]);
    assert.deepEqual(dark, darkExpected, `${name} dark`);
    assert.notEqual(light.get('--color-background'), dark.get('--color-background'));
  }
  assert.throws(() => generate.cssVariables(ready('calm-corporate'), 'dim'), /mode must be light or dark/);
});

// Every example in picker/scenes (devices.js holds the device frames, app-kit.js the app kit, web.js, story.js,
// blocks.js and shop.js the website kit; a file still being written registers nothing).
const KITS = [
  'devices.js',
  'app-kit.js',
  'tablet-kit.js',
  'pos-kit.js',
  'email-kit.js',
  'web.js',
  'story.js',
  'pages.js',
  'blocks.js',
  'shop.js',
  'webapp-kit.js',
  'desktop-kit.js',
  'ext-kit.js'
];
// A file may register more than one (account.js: the account screens on the web and in the iPhone): each example
// is named with its file.
const FILES = fs
  .readdirSync(path.join(__dirname, '..', 'picker/scenes'))
  .filter((f) => f.endsWith('.js') && !KITS.includes(f))
  .map((f) => f.slice(0, -3));
const SCENE_FILE = {};
for (const file of FILES) {
  const src = fs.readFileSync(path.join(__dirname, '..', `picker/scenes/${file}.js`), 'utf8');
  for (const m of src.matchAll(/H\.scenes(?:\.([a-z]+)|\['([a-z-]+)'\]) =/g)) SCENE_FILE[m[1] || m[2]] = file;
}
const SCENES = Object.keys(SCENE_FILE);

test('a scene file registers its own example, and the account file its two', () => {
  for (const file of FILES) assert.ok(SCENES.includes(file), `${file}.js registers H.scenes.${file}`);
  assert.equal(SCENE_FILE['account-mobile'], 'account');
  assert.ok(SCENES.length >= 34, `${SCENES.length} examples`);
});

test('every project type has five examples or more, each one a scene file', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/js/ui/project-type.js'), 'utf8');
  const table = src.slice(src.indexOf('var SCENES = {'), src.indexOf('};', src.indexOf('var SCENES = {')));
  const lists = [...table.matchAll(/^\s*'?([a-z-]+)'?: \[([^\]]*)\]/gm)].map((m) => [
    m[1],
    m[2].match(/'([a-z-]+)'/g).map((x) => x.slice(1, -1))
  ]);
  assert.ok(lists.length >= 7);
  for (const [type, scenes] of lists) {
    assert.ok(scenes.length >= 5, `${type} has ${scenes.length}`);
    for (const s of scenes) assert.ok(SCENES.includes(s), `${type}: ${s} is a registered example`);
  }
  // The account screens (add-ons batch 3): a sixth example for websites and web apps, and in the iPhone for apps.
  const of = Object.fromEntries(lists);
  assert.deepEqual(of.website.slice(-1), ['account']);
  // The workspace (add-ons batch 7, part A1): the seventh web app, after the account screens.
  assert.deepEqual(of['web-app'].slice(-2), ['account', 'workspace']);
  // The core app screens (add-ons batch 6, part B): the seventh mobile app, after the account screens.
  assert.deepEqual(of['mobile-app'].slice(-2), ['account-mobile', 'app-flows']);
  // The operations centre (add-ons batch 4): the sixth dashboard.
  assert.deepEqual(of.dashboard.slice(-1), ['operations']);
  // The price tracker (add-ons batch 8, part A): the sixth browser extension, built with the extension kit.
  assert.deepEqual(of['browser-extension'].slice(-1), ['pricewatch']);
  assert.deepEqual(
    lists.filter(([, scenes]) => scenes.length === 6).map(([t]) => t),
    ['website', 'dashboard', 'browser-extension']
  );
  assert.equal(of['mobile-app'].length, 7);
  assert.equal(of['web-app'].length, 7);
});

test('the device frames: text in both languages with the same shape, text-only DOM, logical CSS', () => {
  const file = path.join(__dirname, '..', 'picker/scenes/devices.js');
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
  const D = ctx.self.Hawiya.devices;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(D.text.en), shape(D.text.ar));
  assert.doesNotMatch(JSON.stringify(D.text.en), /[\u0600-\u06FF]/);
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    D.css,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
});

// The app kit's tonal colors (app-kit.js, tones()), set on every app screen.
const KIT_TONES = new Set(
  [
    'pc',
    'on-pc',
    'sc',
    'on-sc',
    's0',
    's1',
    's2',
    's3',
    's4',
    'on-s',
    'on-sv',
    'outline',
    'outline-v',
    'inv',
    'on-inv',
    'inv-p',
    'p-text'
  ].map((n) => '--md-' + n)
);
test('the identity layout scene has one drawing for every published layout preset', () => {
  const filenames = [
    'identity-layout/visual-styles.js',
    'identity-layout/data-workflows.js',
    'identity-layout/publishing-commerce.js',
    'identity-layout.js'
  ];
  const context = vm.createContext({ window: { Hawiya: {} } });
  for (const filename of filenames) {
    const source = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes', filename), 'utf8');
    assert.doesNotMatch(source, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
    vm.runInContext(source, context, { filename });
  }
  const hawiya = context.window.Hawiya;
  const declared = Object.values(hawiya.layoutSamples)
    .flatMap((family) => Object.keys(family.drawings))
    .sort();
  const published = DATA.identities
    .filter((identity) => identity.layout)
    .map((identity) => identity.id)
    .sort();
  assert.equal(published.length, 40);
  assert.deepEqual(declared, published);
  assert.ok(published.every((id) => hawiya.scenes['identity-layout'].has(id)));
});

// The layout scene delegates bilingual rendering to its forty drawings, which are exercised in the browser.
for (const name of SCENES.filter((name) => name !== 'identity-layout')) {
  test(`the ${name} scene has the same sample text structure in Arabic and English, text-only DOM, logical CSS`, () => {
    const file = path.join(__dirname, '..', `picker/scenes/${SCENE_FILE[name]}.js`);
    const ctx = { self: {} };
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
    const scene = ctx.self.Hawiya.scenes[name];
    const T = scene.text;
    const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
    assert.equal(shape(T.en), shape(T.ar));
    assert.match(JSON.stringify(T.ar), /[\u0600-\u06FF]/);
    assert.doesNotMatch(JSON.stringify(T.en), /[\u0600-\u06FF]/);
    const src = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
    assert.doesNotMatch(
      scene.css,
      /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
    );
    // Only the identity's variables (and the scene sizes the engine sets) are used.
    const known = new Set(
      generate
        .cssVariables(ready('calm-corporate'), 'light')
        .map((p) => p[0])
        .concat([
          '--sc-small',
          '--sc-body',
          '--sc-h3',
          '--sc-h2',
          '--sc-h1',
          '--sc-view',
          '--sc-view-n',
          '--dv-top',
          '--dv-bottom',
          // The chart colors and the chart style's drawing parts (add-ons batch 4), set on every scene's wrapper.
          '--chart-end',
          '--chart-stroke',
          '--chart-area',
          '--chart-grid',
          '--chart-grid-x'
        ])
        .concat([1, 2, 3, 4, 5, 6, 7, 8].map((i) => '--color-chart-' + i))
        .concat([1, 2, 3, 4, 5].map((i) => '--color-chart-seq-' + i))
        .concat(['low', 'mid', 'high'].map((k) => '--color-chart-div-' + k))
    );
    // The phone examples on the app kit (add-ons batch 6, part C) also read the kit's tonal colors (--md-*). A scene
    // may name one of these for itself (the clinic's doctor color, --tc-c, set to a chart color; a size its code sets);
    // its value is checked like the rest.
    const own = new Set(
      [...scene.css.matchAll(/(--[a-z0-9-]+)\s*:/g), ...src.matchAll(/setProperty\('(--[a-z0-9-]+)'/g)].map((m) => m[1])
    );
    for (const m of scene.css.matchAll(/var\((--[a-z0-9-]+)\)/g))
      assert.ok(known.has(m[1]) || KIT_TONES.has(m[1]) || own.has(m[1]), `${name}: ${m[1]}`);
  });
}

/* ---------- charts helpers (add-ons batch 4): ctx.chart, ctx.kpi, ctx.compact, ctx.delta, ctx.liveMark ---------- */

const { launch } = require('./helpers/chrome.js');
const { pathToFileURL } = require('url');

// A probe scene registered in the real page: it records what the charts helpers give, in a language and a mode.
const PROBE = `(function () {
  var H = window.Hawiya;
  H.scenes.probe = {
    css: '',
    render: function (ctx) {
      var root = document.createElement('div');
      var kpi = ctx.kpi('Revenue', 1250000, 12.4, { spark: [1, 3, 2, 5], target: 0.5, icon: 'plus' });
      var plain = ctx.kpi('Orders', 'n/a', null);
      var fall = ctx.kpi('Costs', 900, -4, { inverse: true });
      root.appendChild(kpi);
      window.__probe = {
        chart: ctx.chart,
        live: ctx.live,
        compact: ctx.compact(1250000),
        small: ctx.compact(950),
        up: ctx.delta(12.4).outerHTML,
        down: ctx.delta(-3.1).outerHTML,
        flat: ctx.delta(0).outerHTML,
        good: ctx.delta(-3.1, { inverse: true }).className,
        text: ctx.deltaText(5),
        mark: ctx.liveMark().outerHTML,
        named: ctx.liveMark({ label: 'Now' }).textContent,
        kpi: kpi.outerHTML,
        kpiParts: [].map.call(kpi.children, function (n) { return n.className; }),
        plainParts: [].map.call(plain.children, function (n) { return n.className; }),
        fallDelta: fall.querySelector('.hw-kpi-delta').className,
        path: ctx.chartPath([[0, 10], [10, 0], [20, 5]], 0)
      };
      return root;
    }
  };
})();`;

async function probe(c, ident, lang, mode) {
  return c
    .eval(
      `(function () {
    var H = window.Hawiya;
    var nodes = H.preview.sceneNodes(${JSON.stringify(ident)}, '${lang}', '${mode}', 'probe', false);
    var p = window.__probe;
    p.style = nodes[0].textContent;
    p.parts = ['bars', 'lines', 'weight', 'area', 'grid', 'labels'].map(function (k) { return nodes[1].getAttribute('data-chart-' + k); });
    p.vars = [1, 2, 8].map(function (i) { return nodes[1].style.getPropertyValue('--color-chart-' + i); })
      .concat([nodes[1].style.getPropertyValue('--color-chart-seq-5'), nodes[1].style.getPropertyValue('--color-chart-div-mid')]);
    return JSON.stringify(p);
  })()`
    )
    .then(JSON.parse);
}

test('charts helpers: ctx.chart, ctx.compact, ctx.delta, ctx.liveMark and ctx.kpi follow the identity', async (t) => {
  const c = await launch();
  if (!c) return t.skip('Chrome not installed');
  try {
    await c.open(pathToFileURL(path.join(__dirname, '..', 'picker', 'index.html')).href + '?welcome');
    for (
      let i = 0;
      i < 100 && !(await c.eval('!!(window.Hawiya && window.Hawiya.state && window.Hawiya.library)'));
      i++
    )
      await new Promise((r) => setTimeout(r, 50));
    await c.eval(PROBE);
    // A ready identity that chose all three: its own colors and style.
    const own = (name, patch) => {
      const r = DATA.identities.find((i) => i.id === name);
      const selections = {};
      for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
      Object.assign(selections, patch || {});
      return resolve.resolve({ name: r.name.ar, selections }, DATA);
    };
    // (Intl adds direction marks around a percent sign, and may space with a no-break space: not compared.)
    const bare = (x) => x.replace(/[\u200e\u200f\u061c]/g, '').replace(/[\u00a0\u202f]/g, ' ');
    const calm = own('calm-corporate');
    let p = await probe(c, calm, 'ar', 'light');
    assert.deepEqual(p.chart.colors, calm.extensions.chart.colors.light);
    assert.deepEqual(p.chart.style, calm.extensions.chart.style);
    assert.deepEqual(p.chart.present, { colors: true, style: true });
    assert.equal(p.live, false); // still the boolean: nothing is clickable here
    assert.deepEqual(p.vars, [
      calm.extensions.chart.colors.light.categorical[0],
      calm.extensions.chart.colors.light.categorical[1],
      calm.extensions.chart.colors.light.categorical[7],
      calm.extensions.chart.colors.light.sequential[4],
      calm.extensions.chart.colors.light.diverging[1]
    ]);
    // charts-clean: numbers in full, an arrow and the status color, the words a screen reader says, a dot.
    assert.equal(bare(p.compact), '1,250,000');
    assert.match(p.up, /class="hw-delta hw-delta--up"/);
    assert.match(p.up, /aria-hidden="true">▲</);
    assert.match(bare(p.up), /class="hw-sr">ارتفاع 12\.4%/);
    assert.match(p.down, /hw-delta--down/);
    assert.match(p.down, /▼/);
    assert.match(p.flat, /class="hw-delta" data-dir="flat"/);
    assert.equal(p.good, 'hw-delta hw-delta--up'); // a fall that is good news
    assert.deepEqual(
      { ...p.text, text: bare(p.text.text), label: bare(p.text.label) },
      {
        dir: 'up',
        arrow: '▲',
        text: '5%',
        colored: true,
        label: 'ارتفاع 5%'
      }
    );
    assert.match(
      p.mark,
      /^<span class="hw-live" data-live="dot"><span class="hw-live-dot" aria-hidden="true"><\/span><span>مباشر<\/span><\/span>$/
    );
    assert.equal(p.named, 'Now');
    // The card: the class contract the recipes style, in order; a plain card has only what it was given.
    assert.deepEqual(p.kpiParts, [
      'hw-kpi-icon',
      'hw-kpi-label',
      'hw-kpi-value',
      'hw-kpi-delta hw-kpi-delta--up',
      'hw-kpi-spark',
      'hw-kpi-target'
    ]);
    assert.deepEqual(p.plainParts, ['hw-kpi-label', 'hw-kpi-value']);
    assert.equal(p.fallDelta, 'hw-kpi-delta hw-kpi-delta--up');
    assert.match(p.kpi, /<strong class="hw-kpi-value">1,250,000<\/strong>/);
    assert.match(p.kpi, /class="hw-kpi-target" role="img" aria-label="50/);
    assert.match(p.kpi, /<svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"/);
    const kpiCss = DATA.templates.kpi.find((x) => x.id === calm.extensions.components.kpi).recipe.css;
    assert.ok(p.style.includes(kpiCss), 'the scene holds the number cards recipe');

    // The style's other parts: compact numbers (the identity's digits in Arabic), a sign only, a badge.
    const soft = own('calm-corporate', {
      charts: { template: 'charts-clean', overrides: { numbers: 'compact', delta: 'text', live: 'badge' } },
      locale: { template: 'locale-sa-official' }
    });
    p = await probe(c, soft, 'ar', 'dark');
    assert.equal(bare(p.compact), '١٫٢٥ مليون');
    assert.equal(bare(p.small), '٩٥٠');
    assert.match(
      bare(p.up),
      /^<span class="hw-delta" data-dir="up" data-style="text"><span aria-hidden="true">\+١٢٫٤٪/
    );
    assert.match(p.mark, /data-live="badge"/);
    assert.deepEqual(p.chart.colors, soft.extensions.chart.colors.dark);
    // The drawing parts on the scene's wrapper (the --chart-* variables follow them), and the line ctx.chartPath draws.
    assert.deepEqual(p.parts, ['rounded', 'straight', 'thin', 'none', 'light', 'axis']);
    assert.equal(p.path, 'M0 10 L10 0 L20 5');
    assert.match(p.style, /\.scene\[data-chart-bars="square"\] \{ --chart-end: 0px; \}/);
    const smooth = own('calm-corporate', {
      charts: { template: 'charts-soft', overrides: { grid: 'full', bars: 'square' } }
    });
    p = await probe(c, smooth, 'en', 'light');
    assert.deepEqual(p.parts, ['square', 'smooth', 'bold', 'soft', 'full', 'direct']);
    // A smooth line keeps each point's height in its control points: it never overshoots a value.
    assert.equal(p.path, 'M0 10 C5 10 5 0 10 0 C15 0 15 5 20 5');
    p = await probe(c, soft, 'en', 'light');
    assert.equal(bare(p.compact), '1.25M');
    assert.match(p.mark, /<span>Live<\/span>/);

    // An identity made before the elements: the defaults it is built with (brand colors from its primary, the clean
    // style, the plain cards), as CSS variables too, though its files have none of them.
    const older = resolve.resolve({ ...withoutCharts('warm-friendly'), name: 'old' }, DATA);
    assert.equal('chart' in older.extensions, false);
    p = await probe(c, older, 'ar', 'light');
    assert.deepEqual(p.chart.present, { colors: false, style: false });
    const modes = require('../picker/js/core/modes.js');
    const brand = DATA.templates['chart-colors'].find((x) => x.id === 'chart-brand');
    assert.deepEqual(p.chart.colors, modes.chart(resolve.chartSpec(brand).spec, older.tokens.color).light);
    assert.equal(p.chart.style.grid, 'light');
    assert.equal(p.vars[0], p.chart.colors.categorical[0]);
    assert.ok(p.style.includes(DATA.templates.kpi.find((x) => x.id === 'kpi-plain').recipe.css));
    assert.deepEqual(c.errors(), []);
  } finally {
    c.close();
  }
});

function withoutCharts(name) {
  const r = DATA.identities.find((i) => i.id === name);
  const selections = {};
  for (const e of resolve.ELEMENTS)
    if (!['chart-colors', 'charts', 'kpi'].includes(e)) selections[e] = { template: r.templates[e] };
  return { name: r.name.ar, selections };
}

/* ---------- the website kit (add-ons batch 5, part A): ctx.site, ctx.header, ctx.footer and the site extras ---------- */

test('the website kit: sample words in both languages with the same shape, text-only DOM, logical CSS', () => {
  const file = path.join(__dirname, '..', 'picker/scenes/web.js');
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
  const W = ctx.self.Hawiya.web;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(W.text.en), shape(W.text.ar));
  assert.match(JSON.stringify(W.text.ar), /[؀-ۿ]/);
  // English holds one Arabic word on purpose: the language key names Arabic in Arabic.
  assert.equal(W.text.en.language[0], 'العربية');
  assert.doesNotMatch(JSON.stringify({ ...W.text.en, language: null }), /[؀-ۿ]/);
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    W.css,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
  // Only the identity's variables, the scene sizes and the kit's own --hw-header-top (set by a floating header) and
  // --hw-shrink (how far a header that shrinks slides out).
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate', 'website'), 'light')
      .map((p) => p[0])
      .concat(['--sc-small', '--sc-view', '--hw-header-top', '--hw-shrink'])
  );
  for (const m of W.css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(known.has(m[1]), m[1]);
  // The five payment names the footer's trust row shows by default; none is drawn as a logo but Visa and Mastercard.
  assert.deepEqual([...W.PAYMENTS], ['mada', 'applepay', 'stcpay', 'visa', 'mastercard']);
});

// A probe scene that builds a header, a footer and the extras, and records what they give.
const SITE_PROBE = `(function () {
  var H = window.Hawiya;
  H.scenes.siteprobe = {
    css: '',
    render: function (ctx) {
      var root = document.createElement('div');
      var head = ctx.header({
        brand: 'Brand',
        links: [{ id: 'home', label: 'Home', current: true }, { id: 'about', label: 'About' }],
        actions: [ctx.langSwitch()],
        search: { label: 'Search' },
        menu: { open: true }
      });
      var foot = ctx.footer({
        about: 'About us',
        columns: [{ title: 'Company', links: [{ label: 'About' }, { label: 'Jobs' }] }],
        social: [{ label: 'X' }]
      });
      var bar = ctx.announce([{ tag: 'New', text: 'One' }, { text: 'Two' }]);
      root.appendChild(head);
      root.appendChild(foot);
      window.__site = {
        site: ctx.site,
        header: head.outerHTML,
        headerAttrs: ['data-sticky', 'data-collapse', 'data-menu'].map(function (a) { return head.getAttribute(a); }),
        layer: ctx.layer.innerHTML,
        footer: foot.outerHTML,
        footerParts: [].map.call(foot.children, function (n) { return n.className; }),
        announce: bar ? bar.outerHTML : null,
        whatsapp: (ctx.whatsapp() || { outerHTML: null }).outerHTML,
        toTop: (ctx.toTop() || { outerHTML: null }).outerHTML,
        cta: (ctx.stickyCta('Buy') || { outerHTML: null }).outerHTML,
        cookies: ctx.cookies(),
        scroll: ctx.scrollTop()
      };
      return root;
    }
  };
})();`;

async function siteProbe(c, ident, lang) {
  return c
    .eval(
      `(function () {
    var H = window.Hawiya;
    var nodes = H.preview.sceneNodes(${JSON.stringify(ident)}, '${lang}', 'light', 'siteprobe', false);
    var p = window.__site;
    p.style = nodes[0].textContent;
    return JSON.stringify(p);
  })()`
    )
    .then(JSON.parse);
}

test('website kit: ctx.site, ctx.header, ctx.footer and the extras follow the identity', async (t) => {
  const c = await launch();
  if (!c) return t.skip('Chrome not installed');
  try {
    await c.open(pathToFileURL(path.join(__dirname, '..', 'picker', 'index.html')).href + '?welcome');
    for (
      let i = 0;
      i < 100 && !(await c.eval('!!(window.Hawiya && window.Hawiya.state && window.Hawiya.library)'));
      i++
    )
      await new Promise((r) => setTimeout(r, 50));
    await c.eval(SITE_PROBE);
    const own = (name, patch) => {
      const r = DATA.identities.find((i) => i.id === name);
      const selections = {};
      for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
      Object.assign(selections, patch || {});
      return resolve.resolve({ name: r.name.ar, selections }, DATA);
    };
    const tpl = (e, id) => DATA.templates[e].find((x) => x.id === id);

    // A store that chose all three: the search header, the trust footer and the Saudi store extras.
    const store = own('clean-store');
    assert.equal(store.extensions.components.header, 'header-search');
    let p = await siteProbe(c, store, 'ar');
    assert.deepEqual(p.site.header, {
      sticky: 'sticky',
      mobileMenu: 'drawer',
      template: 'header-search',
      collapse: 'narrow',
      search: true,
      present: true
    });
    assert.deepEqual(p.headerAttrs, ['sticky', 'narrow', 'drawer']);
    // The class contract, the current link, the search field (this template has one) and the menu key.
    for (const cls of ['hw-header', 'hw-brand', 'hw-nav', 'hw-nav-link', 'hw-header-actions', 'hw-menu-btn'])
      assert.match(p.header, new RegExp(`class="${cls}[" ]`), cls);
    assert.match(p.header, /data-k="nav-home" aria-current="page"/);
    assert.match(p.header, /class="hw-header-search"/);
    assert.match(p.header, /aria-expanded="true"/);
    // The open menu is in the layer: a dialog with the links and a close key that takes the focus first.
    assert.match(p.layer, /class="hw-menu-layer" data-menu="drawer"/);
    assert.match(p.layer, /class="hw-drawer" role="dialog" aria-modal="true"/);
    assert.match(p.layer, /data-k="drawer-x"/);
    assert.match(p.layer, /data-k="drawer-home" aria-current="page" data-first/);
    assert.match(p.layer, /data-k="drawer-about"/);
    // The trust footer: columns, the registration and VAT lines in the identity's digits, the payment names, Visa and
    // Mastercard drawn from the packs and named for a screen reader.
    assert.deepEqual(
      p.site.footer.blocks.map((b) => b.name + (b.optional ? '?' : '')),
      tpl('footer', 'footer-trust').extras.blocks
    );
    assert.deepEqual(p.footerParts, ['hw-footer-cols', 'hw-footer-trust', 'hw-footer-bottom']);
    assert.match(p.footer, /السجل التجاري: /);
    assert.match(p.footer, /data-pay="mada"><span>مدى<\/span>/);
    assert.match(p.footer, /data-pay="visa"><span class="hw-icon hw-brand-icon" aria-hidden="true" data-glyph="visa"/);
    assert.match(p.footer, /<span class="hw-sr">Mastercard<\/span>/);
    // The Saudi store extras: the WhatsApp pill with its words, a rotating bar with keys, the back-to-top key, the
    // action bar; no cookie notice on a page nothing can be clicked in.
    assert.match(p.announce, /data-announce="rotating"/);
    assert.match(p.announce, /data-k="announce-next"/);
    assert.match(p.whatsapp, /data-whatsapp="pill"/);
    assert.match(p.whatsapp, /data-glyph="whatsapp"/);
    assert.match(p.whatsapp, /<span>تواصل معنا<\/span>/);
    assert.match(p.toTop, /data-k="to-top"/);
    assert.match(p.cta, /class="hw-sticky-cta"/);
    assert.equal(p.cookies, null);
    assert.equal(p.scroll, 0);
    // Every scene holds the kit's behaviors and the chosen recipes.
    assert.ok(p.style.includes(tpl('header', 'header-search').recipe.css));
    assert.ok(p.style.includes(tpl('footer', 'footer-trust').recipe.css));
    assert.match(p.style, /\.hw-header\[data-sticky="hide-on-scroll"\]/);

    // Adjusted behavior parts, in English: a sheet menu and a header that hides; the language key in short.
    const adjusted = own('calm-corporate', {
      header: { template: 'header-classic', overrides: { sticky: 'hide-on-scroll', 'mobile-menu': 'sheet' } }
    });
    p = await siteProbe(c, adjusted, 'en');
    assert.deepEqual(p.headerAttrs, ['hide-on-scroll', 'narrow', 'sheet']);
    assert.doesNotMatch(p.header, /hw-header-search/); // the classic header has no search field
    assert.match(p.header, /data-language="short"><span lang="ar">AR<\/span>/);
    assert.equal(p.whatsapp, null); // the simple extras have none
    assert.match(p.announce, /data-announce="static"/);
    assert.doesNotMatch(p.announce, /announce-next/);

    // An identity made before the elements: the defaults it is built with, though its files have none of them.
    const older = resolve.resolve(
      {
        name: 'old',
        selections: Object.fromEntries(
          resolve.ELEMENTS.filter(
            (e) => !['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'].includes(e)
          ).map((e) => [e, { template: DATA.identities.find((i) => i.id === 'warm-friendly').templates[e] }])
        )
      },
      DATA
    );
    assert.equal('site' in older.extensions, false);
    p = await siteProbe(c, older, 'ar');
    assert.equal(p.site.header.template, 'header-classic');
    assert.equal(p.site.header.present, false);
    assert.equal(p.site.footer.template, 'footer-columns');
    assert.deepEqual(
      { ...p.site.extras, present: undefined },
      {
        whatsapp: 'none',
        announce: 'static',
        cookies: 'bar',
        language: 'short',
        toTop: 'none',
        stickyCta: 'none',
        present: undefined
      }
    );
    assert.deepEqual(p.footerParts, ['hw-footer-cols', 'hw-footer-bottom']);
    assert.ok(p.style.includes(tpl('header', 'header-classic').recipe.css));
    assert.deepEqual(c.errors(), []);
  } finally {
    c.close();
  }
});

/* ---------- the website kit, part B (add-ons batch 5): the first screen and the ready sections ---------- */

test('the website kit part B: sample words in both languages with the same shape, text-only DOM, logical CSS', () => {
  const ctx = { self: {} };
  for (const f of ['web.js', 'blocks.js'])
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'picker/scenes', f), 'utf8'), ctx);
  const W = ctx.self.Hawiya.web;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(W.blocksText.en), shape(W.blocksText.ar));
  assert.match(JSON.stringify(W.blocksText.ar), /[؀-ۿ]/);
  assert.doesNotMatch(JSON.stringify(W.blocksText.en), /[؀-ۿ]/);
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/blocks.js'), 'utf8');
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    W.blocksCss,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
  // No letter spacing (the Arabic typography rule).
  assert.doesNotMatch(W.blocksCss, /letter-spacing/);
  // Only the identity's variables, the scene sizes and the kit's own --hw-veil (the strength of the overlay's veil).
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate', 'website'), 'light')
      .map((p) => p[0])
      .concat(['--sc-small', '--sc-h1', '--sc-h2', '--sc-h3', '--hw-veil'])
  );
  for (const m of W.blocksCss.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(known.has(m[1]), m[1]);
  // Part A's CSS stays first; part B's follows it.
  assert.ok(W.css.endsWith(W.blocksCss));
  assert.deepEqual(
    [...W.KINDS],
    [
      'features',
      'testimonials',
      'faq',
      'pricing',
      'stats',
      'logos',
      'cta',
      'team',
      'gallery',
      'contact',
      'compare',
      'guarantee'
    ]
  );
});

/* ---------- the website kit, part C (add-ons batch 5): the store and payment ---------- */

test('the website kit part C: sample words in both languages with the same shape, text-only DOM, logical CSS', () => {
  const ctx = { self: {} };
  for (const f of ['web.js', 'blocks.js', 'shop.js'])
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'picker/scenes', f), 'utf8'), ctx);
  const W = ctx.self.Hawiya.web;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(W.shopText.en), shape(W.shopText.ar));
  assert.match(JSON.stringify(W.shopText.ar), /[؀-ۿ]/);
  assert.doesNotMatch(JSON.stringify(W.shopText.en), /[؀-ۿ]/);
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/shop.js'), 'utf8');
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  // No drawn logo: the only glyph is the QR mark from the icon packs (core/brands.js); the providers are words.
  assert.doesNotMatch(src, /createElementNS/);
  assert.match(src, /H\.brands\.glyph\(document, 'qr'/);
  assert.doesNotMatch(
    W.shopCss,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
  assert.doesNotMatch(W.shopCss, /letter-spacing/);
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate'), 'light')
      .map((p) => p[0])
      .concat(['--sc-small'])
  );
  for (const m of W.shopCss.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(known.has(m[1]), m[1]);
  // Parts A and B stay first; part C follows them.
  assert.ok(W.css.endsWith(W.shopCss));
  assert.ok(W.css.includes(W.blocksCss));
  // The default parts are the default template's (commerce-classic).
  assert.deepEqual(
    JSON.parse(JSON.stringify(W.COMMERCE_DEFAULT)),
    resolve.partsOf(
      'commerce',
      DATA.templates.commerce.find((t) => t.id === resolve.DEFAULTS.commerce)
    ).parts
  );
  // The invoice says it is a look only, and the QR never claims to scan.
  for (const L of ['ar', 'en']) {
    assert.match(W.shopText[L].invoice.note, /ZATCA|الزكاة/);
    assert.match(W.shopText[L].invoice.qr, /QR/);
  }
  assert.match(W.shopText.en.invoice.qr, /does not scan/);
});

/* ---------- the app kit (add-ons batch 6): ctx.android, the Material blocks and ctx.app ---------- */

function appKit() {
  const ctx = { self: {} };
  for (const f of ['devices.js', 'app-kit.js'])
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'picker/scenes', f), 'utf8'), ctx);
  return ctx.self.Hawiya;
}

test('the app kit: words in both languages with the same shape, text-only DOM, logical CSS, its defaults', () => {
  const H = appKit();
  const K = H.appKit;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(K.text.en), shape(K.text.ar));
  assert.match(JSON.stringify(K.text.ar), /[؀-ۿ]/);
  assert.doesNotMatch(JSON.stringify(K.text.en), /[؀-ۿ]/);
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/app-kit.js'), 'utf8');
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  // CSS only, no Google or Apple asset: no picture, font or address from outside.
  for (const css of [K.css, H.devices.css]) {
    assert.doesNotMatch(
      css,
      /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
    );
    assert.doesNotMatch(css, /url\(|@import|@font-face/);
  }
  assert.doesNotMatch(K.css, /letter-spacing/);
  // The kit's variables are the identity's, the device frames' and its own (--md-*, --app-*, --ai-*).
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate'), 'light')
      .map((p) => p[0])
      .concat(['--dv-top', '--dv-bottom', '--sc-view', '--sc-view-n'])
  );
  for (const m of (K.css + H.devices.css).matchAll(/var\((--[a-z0-9-]+)/g))
    assert.ok(known.has(m[1]) || /^--(md|app|ai|dv)-/.test(m[1]), m[1]);
  // Every Material block named in the brief is drawn.
  for (const cls of [
    '.md-topbar',
    '.md-large-title',
    '.md-navbar',
    '.md-nav-pill',
    '.md-drawer',
    '.md-fab',
    '.md-fab--extended',
    '.md-sheet',
    '.md-handle',
    '.md-snackbar',
    '.md-switch',
    '.md-switch-thumb',
    '.md-chip',
    '.md-item',
    '.md-dialog',
    '.md-seg',
    '.md-search',
    '.md-tabs'
  ])
    assert.ok(H.devices.css.includes(cls + ' '), cls);
  // The defaults are the default templates' parts (shell-ios, icon-gradient: today's look).
  for (const [e, key] of [
    ['mobile-shell', 'SHELL_DEFAULT'],
    ['app-icon', 'ICON_DEFAULT'],
    ['app-flows', 'FLOWS_DEFAULT']
  ])
    assert.deepEqual(
      JSON.parse(JSON.stringify(K[key])),
      resolve.partsOf(
        e,
        DATA.templates[e].find((t) => t.id === resolve.DEFAULTS[e])
      ).parts,
      e
    );
  assert.deepEqual(JSON.parse(JSON.stringify(K.GLYPHS)), resolve.APP_ICON.glyph);
  // The glyphs the icon offers are in every icon set (the 14 meanings every template draws).
  const icons = require('../library/elements/icons.json');
  for (const tpl of icons)
    for (const g of K.GLYPHS)
      assert.ok(
        tpl.extras.samples.outline.some((s) => s.meaning === g),
        `${tpl.id} ${g}`
      );
});

test('the app kit: Material tonal colors reach the contrast level in both modes, for every ready identity', () => {
  const K = appKit().appKit;
  let pairs = 0;
  for (const r of DATA.identities) {
    for (const level of ['AA', 'AAA']) {
      const selections = {};
      for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
      const id = resolve.resolve({ name: r.name.ar, selections, project: { contrast: level } }, DATA);
      for (const mode of ['light', 'dark']) {
        const t = K.tones(id.tokens.color[mode], id.tokens.color.ramps, mode, level);
        const min = level === 'AAA' ? 7 : 4.5;
        for (const [fg, bg, name] of t.pairs) {
          pairs++;
          assert.ok(contrast.ratio(fg, bg) >= min, `${r.id} ${level} ${mode} ${name}: ${fg} on ${bg}`);
        }
        // The line that marks a control: 3:1 on every container (WCAG 1.4.11).
        for (const bg of t.containers) assert.ok(contrast.ratio(t.outline, bg) >= 3, `${r.id} ${mode} outline`);
        assert.equal(t.vars.length, 17);
      }
    }
  }
  assert.ok(pairs > 3000, `${pairs} pairs`);
});

// A probe scene registered in the real page: everything ctx.app draws, for one identity, language and state.
const APP_PROBE = `(function () {
  var H = window.Hawiya;
  H.scenes.appprobe = {
    css: '',
    device: 'phone',
    render: function (ctx) {
      Object.assign(ctx.state, window.__appState || {});
      var a = ctx.app;
      var sw = a.switch(true, { label: 'Sw', k: 'sw' });
      var list = a.list(
        [
          { title: 'One', sub: 'First', icon: 'home', k: 'one', run: function () {}, actions: [
            { label: 'Keep', icon: 'check', tone: 'primary' }, { label: 'Del', icon: 'close', tone: 'danger' }] },
          { title: 'Two', trailing: sw, k: 'two' }
        ],
        { caption: 'Cap', k: 'l' }
      );
      var seg = a.segmented(['A', 'B'], 1, null, { label: 'Seg', k: 'seg' });
      var chips = a.chips(['x', 'y'], 0, null, { label: 'Ch' });
      var search = a.search('q', null, { label: 'Find', k: 'find' });
      var body = a.body([search, seg, chips, list, a.button('Go', { kind: 'tonal', k: 'go' })], { title: 'Title', k: 'b', onRefresh: function () {} });
      var screen = a.screen({ grouped: true });
      screen.appendChild(body);
      var header = a.header('Title', { actions: [{ label: 'Add', icon: 'plus', k: 'add' }] });
      screen.appendChild(header);
      var nav = a.nav([{ label: 'Home', icon: 'home', badge: 2 }, { label: 'Me', icon: 'user' }], 0, null, { label: 'Nav', title: 'App', fab: { label: 'New', icon: 'plus' } });
      screen.appendChild(nav);
      var sheet = a.sheet([ctx.el('p', null, 'In')], { title: 'Sheet', k: 'sh', onClose: function () {} });
      screen.appendChild(sheet);
      var alert = a.alert('Sure?', 'Body', [{ label: 'No', tone: 'cancel' }, { label: 'Yes', tone: 'danger' }], { k: 'al' });
      screen.appendChild(alert);
      var toast = a.toast('Saved', { action: { label: 'Undo' } });
      screen.appendChild(toast);
      var frame = a.frame({ screen: screen, label: 'Probe' });
      var row = list.querySelector('.app-row');
      var cls = function (n) { return n ? n.className : null; };
      var vib = 0;
      var nav0 = navigator.vibrate;
      window.__app = {
        shell: a.shell,
        icon: a.icon,
        frame: cls(frame.querySelector('.dv-phone')),
        punch: !!frame.querySelector('.dv-punch'),
        island: !!frame.querySelector('.dv-island'),
        gesture: !!frame.querySelector('.dv-gesture'),
        screen: screen.className,
        attrs: ['data-platform', 'data-nav', 'data-touch'].map(function (k) { return screen.getAttribute(k); }),
        touch: screen.style.getPropertyValue('--app-touch'),
        tones: ['--md-pc', '--md-s2', '--md-inv'].map(function (k) { return screen.style.getPropertyValue(k); }),
        header: [cls(header), header.getAttribute('data-header'), header.querySelector('h1').textContent],
        large: cls(body.querySelector('.ios-large, .md-large-title')),
        body: cls(body),
        nav: cls(nav.firstChild),
        navItems: [].map.call(nav.querySelectorAll('.ios-tab, .md-nav-item, .md-tab, .app-toptab, .md-drawer-item, .app-drawer-item'), function (b) {
          return [cls(b), b.getAttribute('aria-current') || b.getAttribute('aria-selected')];
        }),
        badge: (nav.querySelector('.app-badge, .md-badge') || {}).textContent || null,
        fab: cls(screen.querySelector('.app-fab')),
        menu: !!header.querySelector('[data-k="app-menu"]'),
        drawer: cls(screen.querySelector('.app-drawer')),
        list: [cls(list.querySelector('ul')), list.querySelector('ul').getAttribute('data-style')],
        caption: list.querySelector('ul').getAttribute('aria-labelledby'),
        row: row ? [row.getAttribute('data-open'), row.querySelector('.app-row-actions').hasAttribute('inert'),
          row.querySelector('.app-row-more').getAttribute('aria-label'), row.querySelector('.app-row-more').getAttribute('aria-expanded'),
          [].map.call(row.querySelectorAll('.app-row-action'), function (b) { return b.getAttribute('data-tone') + ':' + b.textContent; }).join(',')] : null,
        pull: [body.getAttribute('data-pull'), !!body.querySelector('.app-refresh-key'), !!body.querySelector('.app-pull')],
        sw: [cls(sw), sw.getAttribute('role'), sw.getAttribute('aria-checked'), !!sw.querySelector('.md-switch-thumb')],
        seg: [cls(seg), seg.getAttribute('role'), [].map.call(seg.children, function (b) { return b.getAttribute('role') + ':' + b.getAttribute('aria-checked') + ':' + b.tabIndex; }).join(',')],
        chips: [cls(chips), [].map.call(chips.children, function (b) { return b.getAttribute('aria-pressed'); }).join(',')],
        search: [cls(search), search.querySelector('input').getAttribute('aria-label'), search.querySelector('input').type],
        button: cls(body.querySelector('.app-btn')),
        sheet: (function (s) {
          var box = s.querySelector('.app-sheet');
          return [cls(s.firstChild), cls(box), box.getAttribute('data-kind'), box.getAttribute('role'), box.getAttribute('aria-modal'),
            box.querySelector('#' + box.getAttribute('aria-labelledby')).textContent,
            box.querySelector('[data-k="sh-handle"]').getAttribute('aria-label'),
            !!box.querySelector('[data-k="sh-close"]')];
        })(sheet),
        alert: [cls(alert.lastChild), alert.lastChild.getAttribute('role'), [].map.call(alert.querySelectorAll('button'), function (b) { return cls(b) + ':' + b.getAttribute('data-tone'); }).join(',')],
        toast: [cls(toast), toast.getAttribute('role'), cls(toast.querySelector('button'))],
        haptic: ['selection', 'success', 'impact', 'warning'].map(function (k) { return a.haptic(k); }),
        vibrations: H.appKit.vibrations(),
        appIcon: (function () { var i = a.appIcon({ size: 60, label: 'Icon' }); return [i.getAttribute('data-style'), i.getAttribute('data-shape'), i.getAttribute('role'), i.style.getPropertyValue('--ai-a'), i.textContent]; })(),
        letter: a.appIcon({ style: 'letter', name: 'المدار' }).textContent,
        splash: (function () { var s = a.splash({}); return [s.getAttribute('data-splash'), s.getAttribute('role'), s.querySelectorAll('.app-splash-shape').length, !!s.querySelector('.app-splash-name')]; })(),
        home: (function () { var h = a.home({ widget: { title: 'W', value: '12', share: 0.5 }, badge: 3 }); return [h.querySelectorAll('.app-home-app').length, !!h.querySelector('.app-widget'), h.querySelector('.app-home-badge').textContent, h.querySelectorAll('.app-home-dock .dv-tile').length]; })(),
        note: (function () { var n = a.notification({ title: 'T', body: 'B', actions: [{ label: 'Open' }] }); return [n.getAttribute('data-note'), !!n.querySelector('.app-note-pic'), n.querySelectorAll('.app-note-action').length]; })(),
        lock: !!a.lock({ notification: { title: 'T' } }).querySelector('.app-lock-time .app-note, .app-note')
      };
      return frame;
    }
  };
})();`;

async function appProbe(c, ident, lang, state) {
  return c
    .eval(
      `(function () {
    var H = window.Hawiya;
    window.__appState = ${JSON.stringify(state || {})};
    var nodes = H.preview.sceneNodes(${JSON.stringify(ident)}, '${lang}', 'light', 'appprobe', false);
    var p = window.__app;
    p.style = nodes[0].textContent.length;
    p.hasKit = nodes[0].textContent.indexOf('.md-navbar') !== -1 && nodes[0].textContent.indexOf('.app-row-actions') !== -1;
    return JSON.stringify(p);
  })()`
    )
    .then(JSON.parse);
}

test("the app kit: ctx.app draws iOS, Android or the unified look as the identity's app shell says", async (t) => {
  const c = await launch();
  if (!c) return t.skip('Chrome not installed');
  try {
    await c.open(pathToFileURL(path.join(__dirname, '..', 'picker', 'index.html')).href + '?welcome');
    // The app kit loads when an example needs it (loader.js): asked for here.
    const ask =
      "!!(window.Hawiya && window.Hawiya.state && window.Hawiya.load && (window.Hawiya.load.group('app'), window.Hawiya.appKit))";
    for (let i = 0; i < 100 && !(await c.eval(ask)); i++) await new Promise((r) => setTimeout(r, 50));
    await c.eval(APP_PROBE);
    const own = (name, patch) => {
      const r = DATA.identities.find((i) => i.id === name);
      const selections = {};
      for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
      Object.assign(selections, patch || {});
      for (const [k, v] of Object.entries(selections)) if (v === null) delete selections[k];
      return resolve.resolve({ name: r.name.ar, selections }, DATA);
    };

    // An identity made before the elements: the default shell, today's iPhone look, and the default icon.
    const older = own('calm-corporate', { 'mobile-shell': null, 'app-icon': null, 'app-flows': null });
    assert.equal('app' in older.extensions, false);
    let p = await appProbe(c, older, 'ar');
    assert.ok(p.hasKit);
    assert.deepEqual(p.shell, {
      platform: 'ios',
      nav: 'tabbar',
      header: 'large',
      sheet: 'half',
      list: 'inset',
      swipe: 'on',
      refresh: 'on',
      haptics: 'light',
      touch: '44',
      present: false
    });
    assert.deepEqual(p.icon, {
      icon: 'gradient',
      splash: 'logo',
      notification: 'standard',
      glyph: 'check',
      present: false
    });
    assert.equal(p.frame, 'dv-phone');
    assert.deepEqual([p.island, p.punch, p.gesture], [true, false, false]);
    assert.match(p.screen, /^ios-screen ios-grouped app-screen$/);
    assert.deepEqual(p.attrs, ['ios', 'tabbar', '44']);
    assert.equal(p.touch, '44px');
    assert.match(p.tones[0], /^#[0-9a-f]{6}$/);
    // Large title: the bar has none of its own (hidden), the page starts with it.
    assert.deepEqual(p.header.slice(0, 3), ['ios-nav app-header', 'large', '']);
    assert.equal(p.large, 'ios-large');
    assert.equal(p.nav, 'ios-tabbar sc-tabs app-nav');
    assert.deepEqual(p.navItems, [
      ['ios-tab', 'page'],
      ['ios-tab', null]
    ]);
    assert.equal(p.badge, '2'); // calm-corporate writes Latin digits in Arabic too
    assert.equal(p.fab, null);
    assert.deepEqual(p.list, ['ios-list app-list', 'inset']);
    assert.equal(p.caption, 'app-l-caption');
    // Swipe actions: closed, out of reach until revealed, and the «⋯» key that reveals them names the row.
    assert.deepEqual(p.row, ['false', true, 'إجراءات «One»', 'false', 'primary:Keep,danger:Del']);
    assert.deepEqual(p.pull, ['idle', true, true]);
    assert.deepEqual(p.sw, ['ios-switch app-switch', 'switch', 'true', false]);
    assert.deepEqual(p.seg, ['ios-seg app-seg', 'radiogroup', 'radio:false:-1,radio:true:0']);
    assert.deepEqual(p.chips, ['app-chips', 'true,false']);
    assert.deepEqual(p.search, ['ios-search app-search', 'Find', 'search']);
    assert.equal(p.button, 'ios-btn ios-btn--tinted app-btn');
    assert.deepEqual(p.sheet, [
      'ios-dim',
      'ios-sheet app-sheet',
      'half',
      'dialog',
      'true',
      'Sheet',
      'كبّر الورقة',
      true
    ]);
    assert.deepEqual(p.alert, [
      'ios-alert app-alert',
      'alertdialog',
      'ios-btn app-alert-cancel:cancel,ios-btn ios-btn--danger:danger'
    ]);
    assert.deepEqual(p.toast, ['ios-banner app-toast', 'status', 'app-toast-action']);
    // Light haptics: selection and success only; never a vibration where nothing can be touched.
    assert.deepEqual(p.haptic, [true, true, false, false]);
    assert.equal(p.vibrations, 0);
    assert.deepEqual(p.appIcon.slice(0, 3), ['gradient', 'squircle', 'img']);
    assert.match(p.appIcon[3], /^#[0-9a-f]{6}$/);
    assert.equal(p.letter, 'م');
    assert.deepEqual(p.splash, ['logo', 'img', 0, true]);
    assert.deepEqual(p.home, [8, true, '3', 4]);
    assert.deepEqual(p.note, ['standard', false, 0]);

    // Android: the Android frame and Material's blocks.
    const droid = own('calm-corporate', {
      'mobile-shell': { template: 'shell-android' },
      'app-icon': { template: 'icon-glyph' }
    });
    p = await appProbe(c, droid, 'en');
    assert.equal(p.shell.present, true);
    assert.equal(p.frame, 'dv-phone dv-droid');
    assert.deepEqual([p.island, p.punch, p.gesture], [false, true, true]);
    assert.match(p.screen, /^md-screen app-screen$/);
    assert.deepEqual(p.attrs, ['android', 'tabbar-fab', '48']);
    assert.equal(p.touch, '48px');
    assert.deepEqual(p.header, ['md-topbar app-header', 'inline', 'Title']);
    assert.equal(p.large, null);
    assert.equal(p.nav, 'md-navbar app-nav');
    assert.deepEqual(p.navItems, [
      ['md-nav-item', 'page'],
      ['md-nav-item', null]
    ]);
    assert.equal(p.badge, '2');
    assert.equal(p.fab, 'md-fab app-fab');
    assert.deepEqual(p.list, ['md-list app-list', 'plain']);
    assert.deepEqual(p.row.slice(2), ['Actions for “One”', 'false', 'primary:Keep,danger:Del']);
    assert.deepEqual(p.sw, ['md-switch app-switch', 'switch', 'true', true]);
    assert.deepEqual(p.seg.slice(0, 2), ['md-seg app-seg', 'radiogroup']);
    assert.deepEqual(p.chips, ['md-chips app-chips', 'true,false']);
    assert.equal(p.button, 'md-btn md-btn--tonal app-btn');
    assert.deepEqual(p.sheet.slice(0, 3), ['md-scrim', 'md-sheet app-sheet', 'half']);
    assert.deepEqual(p.alert, ['md-dialog app-alert', 'alertdialog', 'md-text-btn:cancel,md-text-btn:danger']);
    assert.deepEqual(p.toast, ['md-snackbar app-toast', 'status', 'md-snackbar-action']);
    // Rich haptics: every kind (the vibration itself only in a real browser, on a live drawing).
    assert.deepEqual(p.haptic, [true, true, true, true]);
    assert.equal(p.vibrations, 0);
    assert.deepEqual(p.appIcon.slice(0, 2), ['glyph-on-color', 'circle']);
    assert.deepEqual(p.splash, ['shapes', 'img', 3, false]);
    assert.deepEqual(p.note, ['rich', true, 1]);

    // Unified: Material's structure in the identity's own look, inside the iPhone.
    const unified = own('calm-corporate', {
      'mobile-shell': { template: 'shell-unified' }
    });
    p = await appProbe(c, unified, 'en');
    assert.equal(p.frame, 'dv-phone');
    assert.match(p.screen, /^md-screen un-screen app-screen$/);
    assert.deepEqual(p.header.slice(1), ['centered', 'Title']);
    assert.deepEqual(p.list, ['md-list app-list', 'cards']);
    assert.deepEqual(p.sheet[2], 'card');
    assert.equal(p.appIcon[1], 'squircle');

    // Simple: no swipe, no pull to refresh, no haptics; a full sheet; plain lists; the title in the bar.
    const simple = own('calm-corporate', { 'mobile-shell': { template: 'shell-simple' } });
    p = await appProbe(c, simple, 'en');
    assert.equal(p.row, null);
    assert.deepEqual(p.pull, [null, false, false]);
    assert.deepEqual(p.haptic, [false, false, false, false]);
    assert.deepEqual(p.header.slice(1), ['inline', 'Title']);
    assert.equal(p.large, null);
    assert.deepEqual(p.list, ['ios-list app-list app-list--plain', 'plain']);
    assert.equal(p.sheet[1], 'ios-sheet app-sheet ios-sheet--full');

    // The drawer: the header's menu key opens it; with the kit's state open it is a modal dialog with the current
    // item marked.
    const drawer = own('calm-corporate', {
      'mobile-shell': { template: 'shell-android', overrides: { nav: 'drawer', header: 'large' } }
    });
    p = await appProbe(c, drawer, 'ar', { appDrawer: true });
    assert.equal(p.menu, true);
    assert.equal(p.drawer, 'md-drawer app-drawer');
    assert.equal(p.fab, null);
    assert.deepEqual(p.navItems, [
      ['md-drawer-item', 'page'],
      ['md-drawer-item', null]
    ]);
    assert.equal(p.large, 'md-large-title');
    assert.deepEqual(p.header.slice(1), ['large', '']);
    // Top tabs, on iOS; a revealed row and a sheet grown to full.
    const tabs = own('calm-corporate', { 'mobile-shell': { template: 'shell-ios', overrides: { nav: 'top-tabs' } } });
    p = await appProbe(c, tabs, 'en', { appSwipe: 'one', appSheetFull: 'sh', appRefreshing: 'b' });
    assert.equal(p.nav, 'app-toptabs app-nav');
    assert.deepEqual(p.navItems, [
      ['app-toptab', 'true'],
      ['app-toptab', 'false']
    ]);
    assert.deepEqual(p.row.slice(0, 2), ['true', false]);
    assert.equal(p.row[3], 'true');
    assert.equal(p.sheet[1], 'ios-sheet app-sheet ios-sheet--full');
    assert.equal(p.sheet[6], 'Shrink the sheet');
    assert.equal(p.pull[0], 'busy');
  } finally {
    await c.close();
  }
});

test('the app kit part B: the core screens draw neutral glyphs copied unchanged from the installed Lucide pack', () => {
  const H = appKit();
  const K = H.appKit;
  const lucide = require('@iconify-json/lucide/icons.json');
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/app-kit.js'), 'utf8');
  const NAMES = {
    face: 'scan-face',
    fingerprint: 'fingerprint-pattern',
    offline: 'wifi-off',
    star: 'star',
    up: 'thumbs-up',
    down: 'thumbs-down',
    pin: 'map-pin',
    bell: 'bell-ring',
    update: 'circle-arrow-up',
    crown: 'crown',
    restore: 'rotate-ccw',
    coffee: 'coffee',
    key: 'key-round',
    erase: 'delete',
    done: 'circle-check',
    play: 'play',
    pause: 'pause',
    retry: 'refresh-cw',
    shield: 'shield-check',
    gift: 'gift',
    timer: 'timer',
    store: 'store'
  };
  assert.deepEqual(JSON.parse(JSON.stringify(K.PACK)), Object.keys(NAMES));
  for (const [name, icon] of Object.entries(NAMES)) {
    // Every path, circle and rect of the pack's icon, with its geometry, is in the kit's table as it was.
    const body = lucide.icons[icon].body;
    for (const m of body.matchAll(/<(path|circle|rect)\s([^>]*?)\/>/g))
      for (const a of m[2].matchAll(/(?:^|\s)(d|cx|cy|r|x|y|width|height|rx)="([^"]*)"/g))
        assert.ok(src.includes(`${a[1]}: '${a[2]}'`), `${name}: ${a[1]}=${a[2]}`);
  }
  // No system's own symbol, no logo, no picture from outside.
  assert.doesNotMatch(src, /apple-logo|google-logo|faceid|face-id|touchid|touch-id|android-logo/i);
  // Every part of the flows has words in both languages, the store named in words.
  for (const L of ['ar', 'en']) {
    const F = K.text[L].flows;
    assert.equal(F.appStore, 'App Store');
    assert.equal(F.playStore, 'Google Play');
    assert.match(F.pay.cancel, /\{store\}/);
    assert.ok(F.pay.restore && F.rate.storeKey && F.bio.passcode, L);
  }
  assert.equal(K.text.ar.flows.rate.storeKey, 'قيّمنا في المتجر');
  assert.equal(K.text.en.flows.rate.storeKey, 'Rate us in the store');
});

// A live activity (part B): the Dynamic Island on an iPhone, the ongoing notification and its shade on Android.
const LIVE_PROBE = `(function () {
  var H = window.Hawiya;
  H.scenes.liveprobe = {
    css: '',
    device: 'phone',
    render: function (ctx) {
      var a = ctx.app;
      var open = !!window.__liveOpen;
      var live = a.liveActivity({
        title: 'Order 12', status: 'Being made', eta: '4 min', short: '4m', glyph: 'coffee',
        steps: ['Got it', 'Making', 'Ready'], step: 1, open: open, k: 'lv',
        actions: [{ label: 'Open', k: 'lv-open' }],
        onToggle: function (v) { window.__toggled = v; }
      });
      var screen = a.screen({});
      var frame = a.frame({ screen: screen, label: 'Probe', live: live });
      var island = frame.querySelector('.dv-island');
      var shadeKey = frame.querySelector('.dv-shade-key');
      var note = frame.querySelector('.app-note');
      window.__live = {
        island: island ? [island.tagName, island.className, island.getAttribute('aria-expanded'), island.getAttribute('aria-label'),
          island.getAttribute('data-k'), island.textContent] : null,
        body: !!frame.querySelector('.dv-island-body .app-live'),
        steps: [].map.call(frame.querySelectorAll('.app-live-bar > span'), function (s) { return s.getAttribute('data-on'); }),
        shadeKey: shadeKey ? [shadeKey.getAttribute('aria-expanded'), shadeKey.getAttribute('aria-label')] : null,
        statusIcon: !!frame.querySelector('.dv-status .dv-status-note .app-glyph'),
        shade: frame.querySelector('.dv-shade') ? frame.querySelector('.dv-shade').getAttribute('role') : null,
        note: note ? [note.getAttribute('data-ongoing'), note.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'),
          note.querySelectorAll('.app-note-action').length] : null,
        glassTone: (frame.querySelector('.dv-glass').style.getPropertyValue('--md-s1') || '').length > 0
      };
      return frame;
    }
  };
})();`;

test('the app kit part B: a live activity is the Dynamic Island on iPhone and an ongoing notification on Android', async (t) => {
  const c = await launch();
  if (!c) return t.skip('Chrome not installed');
  try {
    await c.open(pathToFileURL(path.join(__dirname, '..', 'picker', 'index.html')).href + '?welcome');
    // The app kit loads when an example needs it (loader.js): asked for here.
    const ask =
      "!!(window.Hawiya && window.Hawiya.state && window.Hawiya.load && (window.Hawiya.load.group('app'), window.Hawiya.appKit))";
    for (let i = 0; i < 100 && !(await c.eval(ask)); i++) await new Promise((r) => setTimeout(r, 50));
    await c.eval(LIVE_PROBE);
    const own = (shell) => {
      const r = DATA.identities.find((i) => i.id === 'calm-corporate');
      const selections = {};
      for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
      selections['mobile-shell'] = { template: shell };
      return resolve.resolve({ name: r.name.ar, selections }, DATA);
    };
    const probe = (id, open) =>
      c
        .eval(
          `(function () {
        window.__liveOpen = ${open};
        window.Hawiya.preview.sceneNodes(${JSON.stringify(id)}, 'en', 'light', 'liveprobe', false);
        return JSON.stringify(window.__live);
      })()`
        )
        .then(JSON.parse);
    // iPhone, folded: the island is a key with the glyph and the time left; open: a card with the steps.
    let p = await probe(own('shell-ios'), false);
    assert.deepEqual(p.island.slice(0, 3), ['BUTTON', 'dv-island dv-island--live', 'false']);
    assert.match(p.island[3], /^Live activity from .+: Being made$/);
    assert.equal(p.island[4], 'lv');
    assert.match(p.island[5], /4m/);
    assert.equal(p.body, false);
    assert.equal(p.shadeKey, null);
    p = await probe(own('shell-ios'), true);
    assert.deepEqual(p.island.slice(1, 3), ['dv-island dv-island--live dv-island--open', 'true']);
    assert.equal(p.body, true);
    assert.deepEqual(p.steps, ['true', 'true', null]);
    // Android: no island; the status bar's icon, the key that pulls the shade, the ongoing notification in it.
    p = await probe(own('shell-android'), false);
    assert.equal(p.island, null);
    assert.deepEqual(p.shadeKey, ['false', 'Notifications']);
    assert.equal(p.statusIcon, true);
    assert.equal(p.shade, null);
    assert.equal(p.glassTone, true);
    p = await probe(own('shell-android'), true);
    assert.deepEqual(p.shadeKey[0], 'true');
    assert.equal(p.shade, 'dialog');
    assert.deepEqual(p.note, ['true', '50', 1]);
  } finally {
    await c.close();
  }
});

// Part C (the phone examples on the kit): the blocks' classes by role, the round key, an empty list in the shell's
// style, a header with the scene's own keys, a sheet's own close key, a banner with the scene's own icon.
const PARTC_PROBE = `(function () {
  var H = window.Hawiya;
  H.scenes.partcprobe = {
    css: '',
    device: 'phone',
    render: function (ctx) {
      var a = ctx.app;
      var mine = ctx.el('span', 'mine');
      var header = a.header('Title', { lead: [ctx.el('b', 'lead-node')], trail: [ctx.el('i', 'trail-node')],
        back: function () {}, backK: 'back', backIcon: mine, titleId: 'my-title', actions: [{ label: 'Add', icon: 'plus', k: 'add' }] });
      var sheet = a.sheet([ctx.el('p', null, 'In')], { title: 'S', k: 'sh', closeK: 'sh-cancel', closeLabel: 'Cancel' });
      var toast = a.toast('Saved', { icon: ctx.el('span', 'my-icon') });
      var round = a.round('Bell', 'bell', null, { k: 'bell' });
      var mainRow = ctx.el('button', 'my-row', 'Row');
      mainRow.setAttribute('data-k', 'r');
      var swiped = a.swipeRow(mainRow, { title: 'Row', actions: [{ label: 'X', tone: 'danger' }] });
      var bare = a.swipeRow(ctx.el('div', 'my-row'), { k: 'b' });
      var trailed = a.sheet([], { title: 'T', k: 'tr', trail: [ctx.el('i', 'my-trail')] });
      var screen = a.screen({});
      screen.appendChild(header);
      var frame = a.frame({ screen: screen, label: 'P' });
      var side = header.firstChild;
      window.__partc = {
        md: a.md,
        cls: a.cls,
        round: [round.className, round.getAttribute('aria-label'), round.getAttribute('data-k')],
        ul: [a.ul({}).className, a.ul({}).getAttribute('data-style'), a.ul({ style: 'plain', className: 'x' }).className],
        lead: [].map.call(side.children, function (n) { return n.getAttribute('data-k') || n.className; }),
        back: !!side.querySelector('[data-k="back"] .mine'),
        trail: [].map.call(header.lastChild.children, function (n) { return n.getAttribute('data-k') || n.className; }),
        titleId: header.querySelector('h1').id,
        close: [!!sheet.querySelector('[data-k="sh-cancel"]'), (sheet.querySelector('[data-k="sh-cancel"]') || {}).getAttribute ? sheet.querySelector('[data-k="sh-cancel"]').getAttribute('aria-label') : null, !!sheet.querySelector('[data-k="sh-close"]')],
        toastIcon: [!!toast.querySelector('.my-icon'), !!toast.querySelector('.app-icon')],
        swipeRow: [swiped.className, !!swiped.querySelector('.app-row-main > .my-row'), !!swiped.querySelector('[data-k="r-more"]'),
          !!swiped.querySelector('[data-k="r-act-0"][data-tone="danger"]'), (swiped.querySelector('[data-k="r-more"]') || { getAttribute: function () { return null; } }).getAttribute('aria-label')],
        bareRow: [bare.className, bare.children.length],
        sheetTrail: !!trailed.querySelector('.app-sheet [data-k="tr-close"]') && !!trailed.querySelector('.my-trail')
      };
      return frame;
    }
  };
})();`;

test('the app kit part C: classes by role, the round key, an empty list, a header and sheet with the scene’s keys', async (t) => {
  const c = await launch();
  if (!c) return t.skip('Chrome not installed');
  try {
    await c.open(pathToFileURL(path.join(__dirname, '..', 'picker', 'index.html')).href + '?welcome');
    // The app kit loads when an example needs it (loader.js): asked for here.
    const ask =
      "!!(window.Hawiya && window.Hawiya.state && window.Hawiya.load && (window.Hawiya.load.group('app'), window.Hawiya.appKit))";
    for (let i = 0; i < 100 && !(await c.eval(ask)); i++) await new Promise((r) => setTimeout(r, 50));
    await c.eval(PARTC_PROBE);
    const own = (shell) => {
      const r = DATA.identities.find((i) => i.id === 'calm-corporate');
      const selections = {};
      for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
      selections['mobile-shell'] = { template: shell };
      return resolve.resolve({ name: r.name.ar, selections }, DATA);
    };
    const probe = (id) =>
      c
        .eval(
          `(function () {
        window.Hawiya.preview.sceneNodes(${JSON.stringify(id)}, 'en', 'light', 'partcprobe', false);
        return JSON.stringify(window.__partc);
      })()`
        )
        .then(JSON.parse);
    let p = await probe(own('shell-ios'));
    assert.equal(p.md, false);
    assert.equal(p.cls.cell, 'ios-cell');
    assert.equal(p.cls.chev, 'ios-chev');
    assert.equal(p.cls.btn + ' ' + p.cls.wide, 'ios-btn ios-btn--wide');
    assert.deepEqual(p.round, ['ios-round', 'Bell', 'bell']);
    assert.deepEqual(p.ul, ['ios-list app-list', 'inset', 'ios-list app-list app-list--plain x']);
    assert.deepEqual(p.lead, ['back', 'lead-node']);
    assert.equal(p.back, true);
    assert.deepEqual(p.trail, ['trail-node', 'add']);
    assert.equal(p.titleId, 'my-title');
    assert.deepEqual(p.close, [true, 'Cancel', false]);
    assert.deepEqual(p.toastIcon, [true, false]);
    // A row the scene drew itself gets the swipe tray and its «⋯» key (swipe on); without actions it is a plain li.
    assert.deepEqual(p.swipeRow, ['app-row', true, true, true, 'Actions for “Row”']);
    assert.deepEqual(p.bareRow, ['', 1]);
    assert.equal(p.sheetTrail, true);
    // Every role has a class on both platforms (but the chevron, which Material's rows do not have).
    const ios = p.cls;
    p = await probe(own('shell-android'));
    assert.equal(p.md, true);
    assert.deepEqual(Object.keys(p.cls), Object.keys(ios));
    for (const [k, v] of Object.entries(p.cls)) {
      if (k === 'chev') assert.equal(v, null);
      else assert.match(v, /^md-/, k);
    }
    assert.deepEqual(p.round, ['md-icon-btn', 'Bell', 'bell']);
    assert.deepEqual(p.ul, ['md-list app-list', 'plain', 'md-list app-list x']);
    assert.deepEqual(p.close, [true, 'Cancel', false]);
    // Material's snackbar has no icon.
    assert.deepEqual(p.toastIcon, [false, false]);
    p = await probe(own('shell-simple'));
    // Swipe off: the scene's row alone.
    assert.deepEqual(p.swipeRow, ['', false, false, false, null]);
    p = await probe(own('shell-unified'));
    assert.equal(p.md, true);
    assert.deepEqual(p.ul.slice(0, 2), ['md-list app-list', 'cards']);
  } finally {
    await c.close();
  }
});

/* ---------- the web app kit (add-ons batch 7, part A1): ctx.shell and ctx.table ---------- */

test('the web app kit: words in both languages with the same shape, text-only DOM, logical CSS, its defaults', () => {
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/webapp-kit.js'), 'utf8'), ctx);
  const K = ctx.self.Hawiya.webApp;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(K.text.en), shape(K.text.ar));
  assert.match(JSON.stringify(K.text.ar), /[؀-ۿ]/);
  assert.doesNotMatch(JSON.stringify(K.text.en), /[؀-ۿ]/);
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/webapp-kit.js'), 'utf8');
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    K.css,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
  assert.doesNotMatch(K.css, /url\(|@import|@font-face|letter-spacing/);
  // Only the identity's variables, the scene sizes and the kit's own (--wa-*).
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate'), 'light')
      .map((p) => p[0])
      .concat(['--sc-small', '--sc-body', '--sc-h3', '--sc-view'])
  );
  for (const m of K.css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(known.has(m[1]) || /^--wa-/.test(m[1]), m[1]);
  // An identity made before the elements is drawn with the defaults: the calm office shell, the lined table.
  const calm = DATA.templates['web-shell'].find((t) => t.id === resolve.DEFAULTS['web-shell']);
  const plain = (o) => JSON.parse(JSON.stringify(o)); // the kit runs in its own realm
  assert.deepEqual(plain(K.SHELL_DEFAULT), resolve.partsOf('web-shell', calm).parts);
  const lined = DATA.templates['data-table'].find((t) => t.id === resolve.DEFAULTS['data-table']);
  assert.deepEqual(plain(K.TABLE_DEFAULT), lined.extras);
  // Every class of the data tables contract is drawn by ctx.table, and laid out on a phone.
  for (const cls of ['hw-table', 'hw-th', 'hw-td', 'hw-tr', 'hw-table-bar', 'hw-table-empty', 'hw-pager'])
    assert.match(src, new RegExp(`'${cls}[ ']`), cls);
  assert.match(K.css, /\.hw-table-wrap\[data-phone="cards"\]/);
});

/* ---------- the desktop app kit (add-ons batch 7, part B1): ctx.desk, ctx.windows ---------- */

test('the desktop app kit: words in both languages with the same shape, text-only DOM, logical CSS, its defaults', () => {
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/desktop-kit.js'), 'utf8'), ctx);
  const K = ctx.self.Hawiya.deskKit;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(K.text.en), shape(K.text.ar));
  assert.match(JSON.stringify(K.text.ar), /[؀-ۿ]/);
  assert.doesNotMatch(JSON.stringify(K.text.en), /[؀-ۿ]/);
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/desktop-kit.js'), 'utf8');
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    K.css,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
  assert.doesNotMatch(K.css, /url\(|@import|@font-face|letter-spacing/);
  // Only the identity's variables, the scene sizes and the kit's own (--dk-*).
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate'), 'light')
      .map((p) => p[0])
      .concat(['--sc-small', '--sc-body', '--sc-h3', '--sc-view'])
  );
  for (const m of K.css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(known.has(m[1]) || /^--dk-/.test(m[1]), m[1]);
  // An identity made before the element is drawn with the default template's parts (deskshell-mac).
  const mac = DATA.templates['desktop-shell'].find((t) => t.id === resolve.DEFAULTS['desktop-shell']);
  assert.deepEqual(JSON.parse(JSON.stringify(K.DEFAULT)), resolve.partsOf('desktop-shell', mac).parts);
  // The kit's state keys start with «dk» (the frames' with «dv», the web app kit's with «wa»).
  for (const m of src.matchAll(/\b(?:S|s)\.([a-zA-Z]+)\s*=/g)) assert.match(m[1], /^(dk|dv)/, m[1]);
});

/* ---------- the browser extension kit (add-ons batch 8, part A): ctx.ext ---------- */

test('the extension kit: words in both languages with the same shape, text-only DOM, logical CSS, its defaults', () => {
  const ctx = { self: {} };
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/scenes/ext-kit.js'), 'utf8');
  vm.runInNewContext(src, ctx);
  const K = ctx.self.Hawiya.extKit;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(K.text.en), shape(K.text.ar));
  assert.match(JSON.stringify(K.text.ar), /[؀-ۿ]/);
  assert.doesNotMatch(JSON.stringify(K.text.en), /[؀-ۿ]/);
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    K.css,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
  assert.doesNotMatch(K.css, /url\(|@import|@font-face|letter-spacing/);
  // No browser maker's name, logo or picture: the browser is drawn neutral (chromium and safari are only the names of
  // the two toolbar layouts).
  assert.doesNotMatch(JSON.stringify(K.text), /chrom|safari|firefox|mozilla|google|apple|microsoft|\bedge\b/i);
  assert.doesNotMatch(src, /<svg[^>]*logo|\.png|\.jpg|\.svg['"]/i);
  // Only the identity's variables, the scene sizes and the kit's own (--xt-*).
  const known = new Set(
    generate
      .cssVariables(ready('calm-corporate'), 'light')
      .map((p) => p[0])
      .concat(['--sc-small', '--sc-body', '--sc-h2', '--sc-h3', '--line-height'])
  );
  for (const m of K.css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(known.has(m[1]) || /^--xt-/.test(m[1]), m[1]);
  // An identity made before the elements is drawn with the default templates' parts.
  for (const [element, key] of [
    ['ext-shell', 'DEFAULT_SHELL'],
    ['ext-pages', 'DEFAULT_PAGES']
  ]) {
    const tpl = DATA.templates[element].find((t) => t.id === resolve.DEFAULTS[element]);
    assert.deepEqual(JSON.parse(JSON.stringify(K[key])), resolve.partsOf(element, tpl).parts, element);
  }
  // The kit's state keys start with «xt» (the frames' with «dv»).
  for (const m of src.matchAll(/\b(?:S|s)\.([a-zA-Z]+)\s*=(?!=)/g)) assert.match(m[1], /^(xt|dv)/, m[1]);
  for (const m of src.matchAll(/ctx\.(?:set|keep)\(\{\s*([a-zA-Z]+):/g)) assert.match(m[1], /^xt/, m[1]);
});

test('the Windows frame: no Microsoft logo or picture, the start key a plain four-square glyph, keys at the end', () => {
  const file = path.join(__dirname, '..', 'picker/scenes/devices.js');
  const src = fs.readFileSync(file, 'utf8');
  const ctx = { self: {} };
  vm.runInNewContext(src, ctx);
  const D = ctx.self.Hawiya.devices;
  assert.doesNotMatch(JSON.stringify(D.text), /Microsoft|Windows logo/i);
  assert.doesNotMatch(D.css, /url\(|@import/);
  // The start key draws the «squares» glyph; the window keys sit at the end of the title bar (mirrored by the
  // direction: margin-inline-start: auto).
  assert.match(src, /start\.appendChild\(glyph\('squares'\)\)/);
  assert.match(D.css, /\.wn-controls \{[^}]*margin-inline-start: auto/);
  assert.equal(typeof D.windows, 'function');
  assert.equal(typeof D.winWindow, 'function');
});
