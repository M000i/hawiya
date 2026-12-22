// A website's own motion in the eight website and landing examples (phase 9, batch 1: picker/scenes/web.js and the
// scenes): their speeds are the chosen personality's; the first screen is there from the first drawing; what comes in
// while scrolling shows once; an identity without motion, and a visitor who asked for less, get still pages; the
// header that shrinks never moves the page under it.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const SCENES = ['site', 'landing', 'store', 'blog', 'course', 'event', 'promo', 'launch'];
const FIXED = /spin|shimmer/; // a loading key's own turn stays with every personality

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

// The example `name` as the page draws it for these choices.
async function open(page, name, motion, more = {}) {
  await page.evaluate(
    ([m, x]) =>
      window.Hawiya.state.change((c) => {
        c.project = Object.assign({}, c.project, { type: 'website' });
        c.selections.motion = { template: m };
        Object.assign(c.selections, x);
      }),
    [motion, more]
  );
  await page.evaluate((n) => window.Hawiya.preview.setScene(n), name);
  await expect(page.locator(`#preview .scene[data-scene="${name}"]`)).toHaveCount(1);
}
const scrollTo = (page, top) =>
  page.evaluate((y) => {
    document.querySelector('#preview').closest('.stage-window').scrollTop = y;
  }, top);
// What moves now in the example, apart from the loading marks: the names of its running animations.
const running = (page) =>
  page.evaluate(
    (fixed) =>
      document
        .querySelector('#preview')
        .shadowRoot.getAnimations()
        .filter((a) => a.playState === 'running')
        .map((a) => a.animationName || a.transitionProperty || 'script')
        .filter((n) => !new RegExp(fixed).test(n)),
    FIXED.source
  );

test('the examples take their speeds from the personality', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  const time = (css) =>
    page
      .locator(`#preview .scene ${css}`)
      .first()
      .evaluate((n) => parseFloat(getComputedStyle(n).transitionDuration));
  const want = async () => {
    const m = await page.evaluate(() => window.Hawiya.state.identity().extensions.motionSpec.duration);
    return { fast: m.fast / 1000, base: m.base / 1000 };
  };
  const seen = [];
  for (const motion of ['motion-subtle', 'motion-strong']) {
    await open(page, 'store', motion);
    const d = await want();
    expect(await time('.st-card')).toBeCloseTo(d.base, 3);
    await open(page, 'event', motion);
    expect(await time('.ev-tier')).toBeCloseTo(d.base, 3);
    seen.push(d.base);
  }
  expect(seen[1]).toBeGreaterThan(seen[0]);
  expect(errors).toEqual([]);
});

test('the first screen is there from the first drawing', async ({ page }) => {
  await page.goto(PAGE);
  // Each with its first words (the store's are the banner's slide).
  for (const [name, first] of [
    ['course', 'h1'],
    ['promo', 'h1'],
    ['launch', 'h1'],
    ['store', '.st-slide[data-on="true"] .st-slide-text']
  ]) {
    // Measured in the drawing itself, before a frame passes.
    await open(page, 'site', 'motion-strong');
    const faint = await page.evaluate(
      async ([n, css]) => {
        const root = document.querySelector('#preview').shadowRoot;
        const drawn = new Promise((done) => {
          new MutationObserver((list, o) => {
            if (!root.querySelector(`.scene[data-scene="${n}"] ${css}`)) return;
            o.disconnect();
            done();
          }).observe(root, { childList: true, subtree: true });
        });
        window.Hawiya.preview.setScene(n);
        await drawn;
        const out = [];
        const words = root.querySelector(css);
        for (let e = words; e && e !== root; e = e.parentElement) {
          if (Number(getComputedStyle(e).opacity) < 1) out.push(e.className);
        }
        words.querySelectorAll('*').forEach((e) => {
          if (Number(getComputedStyle(e).opacity) < 1) out.push(e.className || e.tagName);
        });
        return out;
      },
      [name, first]
    );
    expect([name, faint]).toEqual([name, []]);
  }
});

test('without motion, and under reduced motion, the pages are still and whole', async ({ page, browser }) => {
  test.slow();
  const errors = watchErrors(page);
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const calm = await context.newPage();
  for (const [p, motion] of [
    [page, 'motion-none'],
    [calm, 'motion-strong']
  ]) {
    await p.goto(PAGE);
    for (const name of SCENES) {
      await open(p, name, motion);
      await p.waitForTimeout(80);
      expect([name, await running(p)]).toEqual([name, []]);
      await scrollTo(p, 700);
      await p.waitForTimeout(80);
      expect([name, await running(p)]).toEqual([name, []]);
      // Nothing waits for the scroll to be seen.
      const hidden = await p.evaluate(() =>
        [
          ...document
            .querySelector('#preview')
            .shadowRoot.querySelectorAll('[data-rv], [data-reveal], .ev-reveal, .pm-reveal, .hw-sec')
        ]
          .filter((n) => Number(getComputedStyle(n).opacity) < 1)
          .map((n) => n.className)
      );
      expect([name, hidden]).toEqual([name, []]);
    }
  }
  await context.close();
  expect(errors).toEqual([]);
});

test('the header that shrinks: once, back at the top, and the page under it stays', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  const measure = () =>
    page.evaluate(() => {
      const root = document.querySelector('#preview').shadowRoot;
      const box = document.querySelector('#preview').closest('.stage-window');
      const h = root.querySelector('.hw-header');
      const edge = box.getBoundingClientRect().top + box.clientTop;
      const r = h.getBoundingClientRect();
      const b = h.querySelector('.hw-brand').getBoundingClientRect();
      return {
        shown: r.bottom - edge,
        brand: b.height,
        middle: Math.abs((b.top + b.bottom) / 2 - (Math.max(r.top, edge) + r.bottom) / 2),
        next: h.nextElementSibling.getBoundingClientRect().top - edge + box.scrollTop,
        all: box.scrollHeight
      };
    });
  for (const template of ['header-classic', 'header-search', 'header-floating']) {
    await open(page, 'site', 'motion-medium', { header: { template, overrides: { sticky: 'shrink' } } });
    await scrollTo(page, 0);
    const before = await measure();
    await scrollTo(page, 240);
    await expect.poll(async () => (await measure()).brand).toBeLessThan(before.brand * 0.96);
    await page.waitForTimeout(300);
    const after = await measure();
    expect(after.shown, template).toBeLessThan(before.shown - 2);
    expect(after.middle, template).toBeLessThan(1.5);
    // The page under it has not moved, and is as long as it was.
    expect(after.next).toBeCloseTo(before.next, 0);
    expect(after.all).toBe(before.all);
    await scrollTo(page, 0);
    await expect.poll(async () => (await measure()).brand).toBeCloseTo(before.brand, 1);
  }
  expect(errors).toEqual([]);
});
