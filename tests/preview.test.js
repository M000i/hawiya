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

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;

function ready(id) {
  const r = DATA.identities.find((i) => i.id === id);
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
  return resolve.resolve({ name: r.name.ar, selections }, DATA);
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

// Every example in picker/scenes (devices.js holds the device frames; a file still being written registers nothing).
// A file may register more than one (account.js: the account screens on the web and in the iPhone): each example
// is named with its file.
const FILES = fs
  .readdirSync(path.join(__dirname, '..', 'picker/scenes'))
  .filter((f) => f.endsWith('.js') && f !== 'devices.js')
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
  assert.deepEqual(of['web-app'].slice(-1), ['account']);
  assert.deepEqual(of['mobile-app'].slice(-1), ['account-mobile']);
  // The operations centre (add-ons batch 4): the sixth dashboard.
  assert.deepEqual(of.dashboard.slice(-1), ['operations']);
  assert.deepEqual(
    lists.filter(([, scenes]) => scenes.length === 6).map(([t]) => t),
    ['website', 'web-app', 'dashboard', 'mobile-app']
  );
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

for (const name of SCENES) {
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
    for (const m of scene.css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(known.has(m[1]), `${name}: ${m[1]}`);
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
