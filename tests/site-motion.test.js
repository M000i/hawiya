'use strict';
/*
 * A website's own motion (phase 9, batch 1; picker/js/core/site-motion.js): the numbers of each motion personality in
 * tokens.css and in the preview, what DESIGN.md says to a website and a landing page and to no other type, the code it
 * gives (hidden only by the script, the pointer's rules behind their condition), the header that shrinks and the clear
 * one, and an identity without motion.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const siteMotion = require('../picker/js/core/site-motion.js');
const generate = require('../picker/js/core/generate.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
const ready = DATA.identities.find((i) => i.id === 'calm-corporate');

function identity(type, motion, more = {}) {
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  selections.motion = { template: motion };
  Object.assign(selections, more);
  return resolve.resolve({ name: 'x', project: { type }, selections }, DATA);
}
const header = (template, sticky) => ({ header: { template, overrides: { sticky } } });
const reveal = (v) => ({ sections: { template: ready.templates.sections, overrides: { reveal: v } } });
const css = (id) => generate.valueFiles(id)['tokens.css'];
const own = (md) => {
  const at = md.indexOf("### The website's own motion");
  return at < 0 ? '' : md.slice(at, md.indexOf('\n## ', at));
};

test('the numbers grow with the personality, and are nothing without motion', () => {
  const n = (motion) => generate.siteNumbers(identity('website', motion).extensions.motionSpec);
  const list = ['motion-subtle', 'motion-medium', 'motion-strong'].map(n);
  for (let i = 1; i < list.length; i++) {
    for (const k of ['sectionDistance', 'sectionDuration', 'lift', 'zoom', 'nudge']) {
      assert.ok(list[i][k] >= list[i - 1][k], k);
    }
  }
  for (const x of list) {
    assert.ok(x.sectionDistance >= 12 && x.sectionDistance <= 40);
    assert.ok(x.sectionDuration >= 280 && x.sectionDuration <= 640);
    assert.ok(x.lift >= 2 && x.lift <= 6);
    assert.ok(x.zoom > 1 && x.zoom <= 1.06);
  }
  const none = n('motion-none');
  assert.deepEqual(none, { still: true, sectionDistance: 0, sectionDuration: 0, lift: 0, zoom: 1, nudge: 0 });
  assert.equal(generate.siteNumbers(null), null);
  assert.equal(generate.siteNumbers({ duration: { slow: 200 }, distance: 4 }), null);
});

test('tokens.css carries them for a website and a landing page only, nothing moves under reduced motion', () => {
  for (const type of ['website', 'landing']) {
    const id = identity(type, 'motion-soft');
    const n = generate.siteNumbers(id.extensions.motionSpec);
    const m = generate.momentNumbers(id.extensions.motionSpec);
    const [first, still] = css(id).split('@media (prefers-reduced-motion: reduce)');
    assert.ok(first.includes('--motion-section-distance: ' + n.sectionDistance + 'px;'));
    assert.ok(first.includes('--motion-section-duration: ' + n.sectionDuration + 'ms;'));
    assert.ok(first.includes('--motion-count: ' + m.count + 'ms;'));
    for (const v of [
      'section-distance: 0px',
      'section-duration: 0ms',
      'lift: 0px',
      'zoom: 1',
      'count: 0ms',
      'shake: 0px'
    ])
      assert.ok(still.includes('--motion-' + v + ';'), v);
    // The preview draws its examples with the same values.
    const vars = new Map(generate.cssVariables(id, 'light'));
    assert.equal(vars.get('--motion-section-distance'), n.sectionDistance + 'px');
  }
  for (const type of ['web-app', 'dashboard', 'mobile-app', 'desktop-app']) {
    const id = identity(type, 'motion-soft');
    assert.doesNotMatch(css(id), /--motion-section-/, type);
    assert.equal(own(generate.designMd(id)), '', type);
  }
  // An identity made before the personalities had their spring gains nothing.
  const old = identity('website', 'motion-soft');
  for (const k of ['spring', 'press', 'stagger']) delete old.extensions.motionSpec[k];
  assert.doesNotMatch(css(old), /--motion-section-/);
  assert.equal(own(generate.designMd(old)), '');
});

test('DESIGN.md: the first screen at once, sections hidden by the script only, the pointer behind its condition', () => {
  const id = identity('website', 'motion-medium', reveal('rise'));
  const text = own(generate.designMd(id));
  const n = generate.siteNumbers(id.extensions.motionSpec);
  assert.match(text, /The first screen is there at once/);
  assert.match(text, /no entrance from `opacity: 0`/);
  assert.ok(text.includes('rises by `--motion-section-distance` (' + n.sectionDistance + 'px'));
  // What hides a section is an attribute the page does not carry: the script writes it.
  assert.match(text, /\[data-wait\] \{ opacity: 0; translate: 0 var\(--motion-section-distance\); \}/);
  assert.match(text, /s\.setAttribute\('data-wait', ''\);/);
  assert.match(text, /if \('IntersectionObserver' in window && time\('--motion-section-duration'\)\)/);
  assert.doesNotMatch(text, /<section[^>]*data-wait/);
  // Every hover rule of the code is inside its condition.
  const block = text.match(/```css\n([\s\S]*?)```/)[1];
  const hover = block.match(/@media \(hover: hover\) and \(pointer: fine\) \{\n([\s\S]*?)\n\}/)[1];
  assert.equal(block.match(/:hover/g).length, hover.match(/:hover/g).length);
  // The arrow goes the way the text reads.
  assert.match(block, /\[dir="rtl"\] \{ --way: -1; \}/);
  // Only names tokens.css has.
  const known = css(id);
  for (const m of text.matchAll(/--motion-[a-z-]*[a-z]/g)) assert.ok(known.includes(m[0] + ':'), m[0]);
  // The ready sections say the same.
  const md = generate.designMd(id);
  assert.match(md, /- \*\*Coming into view:\*\* each section below the first screen fades in and rises by/);
  // Fade moves nothing; none hides nothing.
  const fade = own(generate.designMd(identity('website', 'motion-medium', reveal('fade'))));
  assert.match(fade, /\[data-wait\] \{ opacity: 0; \}/);
  const none = own(generate.designMd(identity('website', 'motion-medium', reveal('none'))));
  assert.doesNotMatch(none, /data-wait/);
  assert.match(none, /Sections are simply there/);
});

test('a website speaks of the browser, never of a phone: no push of screens, no vibration', () => {
  const all = generate.designMd(identity('website', 'motion-medium'));
  const md = all.slice(all.indexOf('\n## Motion'), all.indexOf('\n## ', all.indexOf('\n## Motion') + 5));
  assert.doesNotMatch(md, /[Hh]aptic/);
  assert.doesNotMatch(md, /A new screen comes in/);
  assert.match(md, /\| Another page opens \| As the browser opens it/);
});

test('the header that shrinks: one mark, no scroll handler, its place kept; each template its own way', () => {
  const lines = (tpl, sticky = 'shrink') =>
    siteMotion.headerLines(identity('website', 'motion-medium', header(tpl, sticky)).extensions).join('\n');
  const classic = lines('header-classic');
  assert.match(classic, /inset-block-start: calc\(var\(--shrink\) \* -1\)/);
  assert.match(classic, /--shrink: var\(--space-3\)/);
  assert.match(classic, /data-scrolled/);
  assert.doesNotMatch(classic, /addEventListener\('scroll'/);
  // Never the bar's own height or padding: that would move the page under it.
  assert.doesNotMatch(
    classic,
    /(padding|block-size|height)[^\n]*transition|transition:[^\n]*(padding|height|block-size)/
  );
  assert.match(lines('header-search'), /--shrink: var\(--space-2\)/);
  // The links that carry the line under the bar stay on it.
  assert.match(lines('header-underline'), /> :not\(\.hw-nav, \.hw-drawer\) \{ translate: 0 calc/);
  assert.match(lines('header-floating'), /scale: 0\.94/);
  assert.doesNotMatch(lines('header-floating'), /--shrink/);
  // A clear header says when it turns solid, with every way of staying.
  for (const sticky of ['sticky', 'shrink', 'hide-on-scroll']) {
    assert.match(lines('header-transparent', sticky), /at the top of the page the bar has none/, sticky);
  }
  assert.doesNotMatch(lines('header-transparent', 'none'), /```/);
  assert.doesNotMatch(lines('header-classic', 'sticky'), /```/);
  const md = generate.designMd(identity('website', 'motion-medium', header('header-classic', 'shrink')));
  assert.match(md, /- \*\*While scrolling:\*\* it \*\*stays at the top and gets smaller once\*\*/);
});

test('without motion nothing comes in, counts or runs, whatever the sections say', () => {
  const selections = Object.assign(reveal('rise'), {
    sections: {
      template: ready.templates.sections,
      overrides: { reveal: 'rise', stats: 'counters', logos: 'marquee' }
    }
  });
  const id = identity('website', 'motion-none', selections);
  const md = generate.designMd(id);
  assert.match(md, /- \*\*Coming into view:\*\* sections are simply there \(no reveal\)/);
  assert.match(md, /\*\*Stats \(`counters`\):\*\* big numbers, at their value from the start/);
  assert.match(md, /\*\*Logos \(`marquee`\):\*\* a still row of names/);
  const text = own(md);
  assert.match(text, /This identity has no motion: nothing moves/);
  assert.doesNotMatch(text, /```/);
});
