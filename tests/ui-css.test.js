'use strict';
// The tool's own CSS (picker/css and tools/review/review.css) keeps one source of truth and stays out of the
// identity's way (design system "Hawiya Design System", section Frontend setup). The preview's shadow roots inherit
// every custom property of the page, so the tool never declares a name the identity uses.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { physicalCss } = require('../tools/check.js');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const css = (rel) => read(rel).replace(/\/\*[\s\S]*?\*\//g, '');
const PICKER_CSS = fs
  .readdirSync(path.join(ROOT, 'picker/css'))
  .filter((f) => f.endsWith('.css'))
  .map((f) => `picker/css/${f}`);
const ALL_CSS = PICKER_CSS.concat(['tools/review/review.css']);
const IDENTITY_NAMES = /^--(color|font|space|radius|shadow|line-height|sc|text|leading|hawiya|hw)(-|$)|^--spacing$/;
const NARROW = '(max-width: 759.98px)';
const WORKSPACE = '(min-width: 70rem) and (min-height: 36rem)';

const LAYERS = '@layer tokens, reset, base, layout, components, utilities;';
// (white-space is a property, not a colour.)
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|\b(white|black)\b(?!-)/;
const declaredIn = (c) => [...c.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)].map((m) => m[1]);
const usedIn = (c) => [...c.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)].map((m) => m[1]);

test('colours, shadows and font families are written only in tokens.css; the rest of picker/css reads them', () => {
  for (const f of PICKER_CSS) {
    if (f === 'picker/css/tokens.css') continue;
    const lines = css(f)
      .split('\n')
      .filter((l) => COLOR_LITERAL.test(l));
    assert.deepEqual(lines, [], `${f} writes a colour itself; give it a token in tokens.css`);
    assert.doesNotMatch(css(f), /font-family\s*:(?!\s*var\(--pk-font-)/, `${f}: font families come from --pk-font-*`);
  }
});

test('the review tool paints with the shared tokens; only its fixed specimen grounds write colours', () => {
  const review = css('tools/review/review.css');
  // The light and dark grounds of the shadow and icon samples, fixed whatever the device (Migration slice 5).
  const SPECIMEN = new Set(['#ffffff', '#f4f4f5', '#e4e4e7', '#27272a', '#18181b']);
  for (const line of review.split('\n').filter((l) => COLOR_LITERAL.test(l))) {
    assert.doesNotMatch(line, /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|\b(white|black)\b/, line);
    for (const hex of line.match(/#[0-9a-fA-F]{3,8}\b/g) || []) assert.ok(SPECIMEN.has(hex.toLowerCase()), line);
  }
  assert.doesNotMatch(
    review,
    /font-family\s*:(?!\s*var\(--pk-font-)/,
    'review.css: font families come from --pk-font-*'
  );
  for (const n of declaredIn(review)) assert.match(n, /^--r-/, `review.css declares only its --r- aliases, not ${n}`);
  const declared = new Set(declaredIn(css('picker/css/tokens.css')));
  for (const n of usedIn(review).filter((u) => u.startsWith('--pk-')))
    assert.ok(declared.has(n), `review.css reads ${n}, which tokens.css does not declare`);
  assert.match(read('tools/review/index.html'), /href="\/picker\/css\/tokens\.css"[^]*href="review\.css"/);
});

test('picker/css declares only --pk- tokens (plus the fonts gallery --f-size), and every one it reads exists and is used', () => {
  const all = PICKER_CSS.map(css).join('\n');
  const declared = new Set(declaredIn(all));
  for (const n of declared) assert.match(n, /^--pk-|^--f-size$/, `${n} is not a --pk- name`);
  const used = new Set(usedIn(all));
  for (const n of used) {
    if (n === '--f-adjust') continue; // set by fonts.js on each specimen
    assert.ok(declared.has(n), `${n} is read but never declared`);
  }
  // tokens.css is shared with the review tool, so a token it alone reads counts as read.
  for (const n of usedIn(css('tools/review/review.css'))) used.add(n);
  for (const n of declaredIn(css('picker/css/tokens.css'))) assert.ok(used.has(n), `${n} is declared but never read`);
});

test('every picker/css file names the same layers first and puts every rule in a layer', () => {
  for (const f of PICKER_CSS) {
    const c = css(f).trim();
    assert.ok(c.startsWith(LAYERS), `${f} starts with: ${LAYERS}`);
    let depth = 0;
    let prelude = '';
    for (const ch of c.slice(LAYERS.length)) {
      if (ch === '{') {
        if (depth === 0)
          assert.match(prelude.trim(), /^@layer [a-z]+$/, `${f}: "${prelude.trim()}" is outside a layer`);
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) prelude = '';
      } else if (depth === 0) prelude += ch;
    }
    assert.equal(prelude.trim(), '', `${f} ends inside a layer`);
  }
});

test('every colour and shadow token has a dark value: the page follows the device', () => {
  const tokens = css('picker/css/tokens.css');
  const root = /:root\s*\{([^}]*)\}/.exec(tokens)[1];
  for (const m of root.matchAll(/(--pk-color-[\w-]+)\s*:\s*([^;]+);/g))
    assert.match(m[2].trim(), /^light-dark\(.+,.+\)$/, `${m[1]} needs light-dark(light, dark)`);
  const dark = /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([^}]*)\}/.exec(tokens);
  assert.ok(dark, 'tokens.css has a dark block for the shadows');
  for (const m of root.matchAll(/(--pk-shadow-[\w-]+)\s*:/g))
    assert.ok(dark[1].includes(m[1] + ':'), `${m[1]} in dark`);
  assert.match(css('picker/css/base.css'), /color-scheme:\s*light dark/);
});

test('the room kept inside scroll boxes holds the whole focus ring (width + offset + 1px)', () => {
  const tokens = css('picker/css/tokens.css');
  const px = (name) => Number((new RegExp(`${name}:\\s*([0-9.]+)px`).exec(tokens) || [])[1]);
  assert.ok(px('--pk-focus-room') >= px('--pk-focus-width') + px('--pk-focus-offset') + 1);
});

test('the tool CSS uses logical properties only (R-092)', () => {
  for (const f of ALL_CSS) assert.deepEqual(physicalCss(css(f)), [], f);
});

test("the tool CSS declares none of the identity's custom property names", () => {
  for (const f of ALL_CSS) {
    const declared = [...css(f).matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)].map((m) => m[1]);
    assert.deepEqual(
      declared.filter((n) => IDENTITY_NAMES.test(n)),
      [],
      f
    );
  }
});

// Page layout responds to screen size in CSS. The preview is available at every size.
test('the layout width queries have consistent definitions and app.js asks for no width (R-111)', () => {
  assert.doesNotMatch(read('picker/js/ui/app.js'), /matchMedia\(/);
  const found = new Set();
  for (const f of PICKER_CSS) {
    for (const m of css(f).matchAll(/@media\s+([^{]+)\{/g)) {
      const q = m[1].trim();
      if (!/width/.test(q)) continue;
      assert.ok(q === NARROW || q === WORKSPACE, `${f}: ${q}`);
      found.add(q);
    }
  }
  assert.deepEqual(found, new Set([NARROW, WORKSPACE]));
});

test('the tool CSS keeps its guards: no root font size, no smooth scrolling, no outside files, no text in content', () => {
  for (const f of ALL_CSS) {
    const c = css(f);
    assert.doesNotMatch(c, /(^|[\s,}])html\s*\{[^}]*font-size/, `${f}: an html font size would resize every preview`);
    assert.doesNotMatch(c, /scroll-behavior/, `${f}: the tests measure right after scrolling`);
    assert.doesNotMatch(c, /@import/, `${f}: link the files instead of @import`);
    assert.doesNotMatch(c, /url\(\s*['"]?(https?:)?\/\//, `${f}: no remote url()`);
    for (const m of c.matchAll(/(?:^|[;{\s])content\s*:\s*([^;}]+)/g))
      assert.match(m[1].trim(), /^(''|""|none|normal)$/, `${f}: content holds no text`);
  }
});
