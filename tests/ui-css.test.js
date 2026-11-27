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

test('the narrow-screen query is the same string in the CSS and in app.js (R-111)', () => {
  const inJs = [...read('picker/js/ui/app.js').matchAll(/matchMedia\('([^']+)'\)/g)]
    .map((m) => m[1])
    .filter((q) => /width/.test(q));
  assert.deepEqual([...new Set(inJs)], [NARROW]);
  let found = 0;
  for (const f of PICKER_CSS) {
    for (const m of css(f).matchAll(/@media\s+([^{]+)\{/g)) {
      const q = m[1].trim();
      if (!/width/.test(q)) continue;
      assert.equal(q, NARROW, f);
      found++;
    }
  }
  assert.ok(found > 0, 'the CSS has the narrow-screen query');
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
