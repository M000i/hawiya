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
    for (const k of ['sectionDistance', 'sectionDuration', 'lift', 'zoom', 'nudge', 'pageDuration', 'openDuration']) {
      assert.ok(list[i][k] >= list[i - 1][k], k);
    }
  }
  for (const x of list) {
    assert.ok(x.sectionDistance >= 12 && x.sectionDistance <= 40);
    assert.ok(x.sectionDuration >= 280 && x.sectionDuration <= 640);
    assert.ok(x.lift >= 2 && x.lift <= 6);
    assert.ok(x.zoom > 1 && x.zoom <= 1.06);
    // From page to page: short, and the picture that grows takes a little longer than the fade around it.
    assert.ok(x.pageDuration >= 120 && x.pageDuration <= 240);
    assert.ok(x.openDuration > x.pageDuration && x.openDuration <= 450);
  }
  const none = n('motion-none');
  assert.deepEqual(none, {
    still: true,
    sectionDistance: 0,
    sectionDuration: 0,
    lift: 0,
    zoom: 1,
    nudge: 0,
    storyFrom: 1,
    storyLength: 0,
    storyStop: 0,
    storyFrames: 1,
    pageDuration: 0,
    openDuration: 0
  });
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
  assert.match(text, /if \('IntersectionObserver' in window && time\('--motion-section-duration'\) && !cameBack\)/);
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
  assert.match(md, /\| Another page opens \| A short fade, `--motion-page-duration` \(220ms\)/);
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

// The scroll story (phase 9, batch 2).
const story = (v) => ({ sections: { template: ready.templates.sections, overrides: { story: v } } });
const STORIES = ['grow', 'turn', 'steps'];

test('the scroll story: its size follows the personality, and only a chosen one reaches tokens.css', () => {
  const n = (motion) => generate.siteNumbers(identity('website', motion).extensions.motionSpec);
  assert.ok(n('motion-subtle').storyFrom > n('motion-medium').storyFrom, 'a quiet picture starts larger');
  assert.ok(n('motion-subtle').storyLength < n('motion-medium').storyLength, 'and needs less scrolling');
  assert.ok(n('motion-subtle').storyFrames < n('motion-medium').storyFrames);
  for (const m of ['motion-soft', 'motion-medium', 'motion-strong']) {
    assert.ok(n(m).storyFrom >= 0.5 && n(m).storyFrom < 1, m);
    assert.ok(n(m).storyFrames <= 24, 'never more pictures than the pack says');
  }
  assert.doesNotMatch(css(identity('landing', 'motion-medium', story('none'))), /motion-story/);
  for (const kind of STORIES)
    for (const type of ['website', 'landing']) {
      const [first, still] = css(identity(type, 'motion-medium', story(kind))).split(
        '@media (prefers-reduced-motion: reduce)'
      );
      assert.equal(/--motion-story-from: 0\.55;/.test(first), kind === 'grow', kind);
      assert.match(first, /--motion-story-length: (1|0\.8);/);
      // Less motion: the final form, and no windows of empty scrolling.
      assert.match(still, /--motion-story-length: 0;/);
      if (kind === 'grow') assert.match(still, /--motion-story-from: 1;/);
    }
  for (const type of ['web-app', 'mobile-app', 'dashboard'])
    assert.doesNotMatch(css(identity(type, 'motion-medium', story('grow'))), /motion-story/, type);
});

test('the scroll story in DESIGN.md: one shape, the visitor keeps the scroll, and the keyboard and Arabic have their rules', () => {
  const none = generate.designMd(identity('landing', 'motion-medium', story('none')));
  // Said in one line, so a builder does not add one of its own.
  assert.match(none, /- \*\*Scroll story:\*\* none: no section stays in place or moves with the scroll\./);
  assert.doesNotMatch(none, /### The scroll story/);
  for (const kind of STORIES) {
    const id = identity('landing', 'motion-medium', story(kind));
    const md = generate.designMd(id);
    const text = md.slice(md.indexOf('### The scroll story (`' + kind + '`)'), md.indexOf('## Numbers & Calendar'));
    assert.ok(text.length > 1000, kind);
    assert.equal(md.match(/### The scroll story/g).length, 1, kind);
    assert.match(md, /- \*\*Scroll story:\*\* /);
    // The code never takes the scroll: no listener for the wheel or the finger, nothing prevented, nothing scrolled.
    const code = [...text.matchAll(/```(?:html|css|js)\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n');
    assert.doesNotMatch(code, /wheel|touchmove|preventDefault|scrollTo|scroll-snap|scroll-behavior|\d+d?vh\b/, kind);
    // The picture that fills the window reaches its end on a phone too, where the address bar folds while one scrolls.
    assert.equal(/\.story-pin \{[^}]*block-size: 100lvh;/.test(code), kind === 'grow', kind);
    // Only the turn needs a script, and it only listens passively.
    assert.equal(/```js/.test(text), kind === 'turn', kind);
    if (kind === 'turn') assert.match(code, /'scroll', follow, \{ passive: true \}/);
    assert.match(text, /never on a checkout, a form or an account page/);
    assert.match(code, /class="story-skip" href="#after-story">تخطَّ العرض/);
    assert.match(text, /The picture is never mirrored/);
    assert.match(text, /no empty screens to scroll through/);
    // Everything that moves is inside the condition of the visitor who wants motion.
    const rules = code.slice(code.indexOf('/* The movement'));
    assert.match(rules, /prefers-reduced-motion: no-preference/);
    const before = code.slice(0, code.indexOf('/* The movement'));
    assert.doesNotMatch(before, /sticky|animation|svh/, kind);
    // Only names tokens.css has.
    const known = css(id);
    for (const m of text.matchAll(/--(?:motion|space|radius|color)-[a-z0-9-]*[a-z0-9]/g))
      assert.ok(known.includes(m[0] + ':'), kind + ' ' + m[0]);
  }
  // The turn is honest about what it needs.
  const turn = own(generate.designMd(identity('landing', 'motion-medium', story('turn'))));
  assert.match(turn, /\*\*24 pictures\*\* of one turn, 1 MB in all at most/);
  assert.match(turn, /\*\*No such pictures\?\*\* Say so to the user/);
  assert.match(turn, /asked for only after the page has loaded/);
});

test('the scroll story: none without motion, and none for a type that is not a website', () => {
  for (const kind of STORIES) {
    const md = generate.designMd(identity('landing', 'motion-none', story(kind)));
    assert.match(md, /- \*\*Scroll story:\*\* none \(the identity has no motion\)/);
    assert.doesNotMatch(md, /### The scroll story/);
    assert.doesNotMatch(css(identity('landing', 'motion-none', story(kind))), /motion-story/);
    assert.doesNotMatch(generate.designMd(identity('web-app', 'motion-medium', story(kind))), /### The scroll story/);
  }
});

// From page to page, and inside a page (phase 9, batch 3).
const part = (md, title) => {
  const at = md.indexOf(title);
  return at < 0 ? '' : md.slice(at, md.indexOf('\n## ', at)).split('\n### ', 2).join('\n### ');
};
const blocks = (md, lang) => [...md.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1]);
const PAGES = '### From page to page, and inside a page';
const INSIDE = '### Moves inside the page';

test('from page to page: a website has it, a landing page only the moves inside it, other projects and no motion neither', () => {
  const site = generate.designMd(identity('website', 'motion-medium'));
  const own = part(site, PAGES);
  assert.match(own, /@view-transition \{ navigation: auto; \}/);
  assert.match(own, /addEventListener\('pageswap'/);
  assert.match(own, /addEventListener\('pagereveal'/);
  assert.match(own, /const turnPage = async/);
  assert.match(own, /const rearrange = /);
  // Its four conditions: it never makes anyone wait, Arabic, the keyboard, and less motion.
  assert.match(own, /It never makes the visitor wait/);
  assert.match(own, /from the left in Arabic, from the right in English/);
  assert.match(own, /on Back on the card that was opened/);
  assert.match(own, /Under reduced motion\*\* pages and lists change at once/);
  // No library, and no script that takes the scroll.
  assert.doesNotMatch(own, /import .* from|gsap|barba|swup/i);

  const land = generate.designMd(identity('landing', 'motion-medium'));
  assert.equal(part(land, PAGES), '');
  assert.match(part(land, INSIDE), /const rearrange = /);
  assert.doesNotMatch(part(land, INSIDE), /view-transition|turnPage|pageswap/);
  assert.match(land, /\| Another page opens \| As the browser opens it/);

  for (const type of ['website', 'landing']) {
    const still = generate.designMd(identity(type, 'motion-none'));
    assert.equal(part(still, PAGES) + part(still, INSIDE), '', type);
    assert.doesNotMatch(still, /view-transition|rearrange/, type);
  }
  for (const type of ['web-app', 'mobile-app', 'dashboard']) {
    const md = generate.designMd(identity(type, 'motion-medium'));
    assert.doesNotMatch(md, /view-transition|From page to page/, type);
    assert.doesNotMatch(css(identity(type, 'motion-medium')), /motion-(page|open)-duration/, type);
  }
});

test('its times are in tokens.css, a website only, and nothing under reduced motion', () => {
  const [first, still] = css(identity('website', 'motion-subtle')).split('@media (prefers-reduced-motion: reduce)');
  assert.match(first, /--motion-page-duration: 150ms;/);
  assert.match(first, /--motion-open-duration: 240ms;/);
  assert.match(still, /--motion-page-duration: 0ms;/);
  assert.match(still, /--motion-open-duration: 0ms;/);
  assert.doesNotMatch(css(identity('landing', 'motion-medium')), /motion-(page|open)-duration/);
});

test('the header keeps its place between pages only where it stays at the top', () => {
  const own = (sticky) =>
    part(generate.designMd(identity('website', 'motion-medium', header('header-classic', sticky))), PAGES);
  for (const sticky of ['sticky', 'shrink', 'hide-on-scroll']) {
    assert.match(own(sticky), /view-transition-name: header/, sticky);
    assert.match(own(sticky), /the header stays in its place through it/, sticky);
  }
  assert.doesNotMatch(own('none'), /name: header|group\(header\)|header stays/);
  assert.doesNotMatch(own('none'), /hw-header|underBar/);
  assert.match(own('none'), /return b\.bottom > 0 && b\.top < innerHeight/);
});

test('every variable it uses is in tokens.css, and its code is whole beside the rest of the part', () => {
  for (const type of ['website', 'landing'])
    for (const kind of ['none', ...STORIES]) {
      const id = identity(type, 'motion-medium', story(kind));
      const md = generate.designMd(id);
      const all = md.slice(md.indexOf("### The website's own motion"), md.indexOf('## Numbers & Calendar'));
      const tokens = css(id);
      const mine = part(md, type === 'website' ? PAGES : INSIDE);
      for (const m of mine.matchAll(/--(?:motion|radius|color|space)-[a-z0-9-]+/g))
        assert.ok(tokens.includes(m[0] + ':'), m[0] + ' is not in tokens.css');
      // One script with all of it: no name is taken twice, and nothing it calls is missing.
      const js = blocks(all, 'js').join('\n');
      assert.doesNotThrow(() => new Function(js), type + ' ' + kind);
      assert.match(js, /const time = /);
      assert.ok(js.indexOf('const time = ') < js.indexOf('const rearrange = '));
      const open = (mine.match(/\{/g) || []).length;
      assert.equal(open, (mine.match(/\}/g) || []).length, 'a brace is missing');
    }
});
