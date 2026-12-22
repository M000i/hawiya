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
    // A font that arrives late changes the page's length by itself: measured once it has settled.
    await page.evaluate(() => document.fonts.ready);
    let length = -1;
    await expect
      .poll(async () => {
        const was = length;
        length = (await measure()).all;
        return length - was;
      })
      .toBe(0);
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

test('the strips of names fill their line from edge to edge all the way round, in Arabic', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(PAGE);
  const bold = { sections: { template: 'sections-bold' } };
  for (const [name, css] of [
    ['site', '.hw-marquee-line'],
    ['event', '.ev-track'],
    ['promo', '.pm-strip']
  ]) {
    await open(page, name, 'motion-medium', bold);
    const line = page.locator('#preview ' + css).first();
    await line.scrollIntoViewIfNeeded();
    await expect.poll(() => line.evaluate((n) => n.getAnimations().length)).toBe(1);
    for (const at of [0, 0.5, 0.99]) {
      const gaps = await line.evaluate((n, f) => {
        const a = n.getAnimations()[0];
        a.pause();
        a.currentTime = a.effect.getTiming().duration * f;
        const range = document.createRange();
        range.selectNodeContents(n);
        const text = range.getBoundingClientRect();
        const box = n.getBoundingClientRect();
        return [Math.round(text.left - box.left), Math.round(box.right - text.right)];
      }, at);
      expect(Math.max(...gaps), `${name} at ${at}: ${gaps}`).toBeLessThanOrEqual(1);
    }
  }
});

// A page made of nothing but the code DESIGN.md gives, as it is written there.
test("the pack's own code runs as written: links land on their section, numbers count once, the bar stays on top", async ({
  page
}) => {
  const build = require('../../tools/build.js');
  const resolve = require('../../picker/js/core/resolve.js');
  const generate = require('../../picker/js/core/generate.js');
  const data = build.select(build.load(path.join(__dirname, '../../library'))).data;
  const ready = data.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  selections.motion = { template: 'motion-strong' };
  selections.header = { template: 'header-transparent', overrides: { sticky: 'sticky' } };
  selections.sections = { template: ready.templates.sections, overrides: { reveal: 'rise' } };
  const id = resolve.resolve({ name: 'x', project: { type: 'website' }, selections }, data);
  const md = generate.designMd(id);
  const blocks = (lang) => {
    const own = md.slice(md.indexOf("### The website's own motion"), md.indexOf('## Numbers & Calendar'));
    const head = md.slice(md.indexOf('- **Nothing hides under it:**'));
    return [own, head].map((t) => t.match(new RegExp('```' + lang + '\\n([\\s\\S]*?)```'))[1]).join('\n');
  };
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>x</title>
<style>${generate.valueFiles(id)['tokens.css'].replace(/@import[^;]*;/g, '')}</style>
<style>${blocks('css')} html { scroll-padding-block-start: 80px; } body { margin: 0; } .hw-header { block-size: 64px; }
section { min-block-size: 700px; position: relative; } [id^="in-"] { position: absolute; inset-block-start: 200px; }</style>
<body><div class="hw-top" aria-hidden="true"></div><header class="hw-header"><a href="#s4">4</a> <a href="#in-6">6</a></header>
<section><b data-count="42">42</b></section>${[2, 3, 4, 5, 6, 7, 8]
    .map((n) => `<section id="s${n}" data-reveal><p id="in-${n}">نص</p><b data-count="1250">1,250</b></section>`)
    .join('')}<section><i data-count="1.2">1.2</i></section>
<script>${blocks('js')}</script>`;
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.route('http://pack.test/', (route) => route.fulfill({ contentType: 'text/html', body: html }));
  await page.goto('http://pack.test/');
  const top = (css) => page.evaluate((c) => Math.round(document.querySelector(c).getBoundingClientRect().top), css);
  const still = () => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  await expect(page.locator('#s4')).toHaveAttribute('data-wait', '');
  // The number in the first screen is never touched; the ones below count to the value the page holds.
  await expect(page.locator('b').first()).toHaveText('42');
  await page.locator('a[href="#s4"]').click();
  await expect(page.locator('#s4')).not.toHaveAttribute('data-wait', '');
  await still();
  expect(await top('#s4')).toBe(80);
  await expect(page.locator('#s4 b')).toHaveText('1,250');
  // A number with a part keeps its places while it counts, and ends as it is written.
  const said = await page.evaluate(async () => {
    const el = document.querySelector('i');
    const seen = [];
    new MutationObserver(() => seen.push(el.textContent)).observe(el, { childList: true });
    window.scrollBy(0, el.getBoundingClientRect().bottom - window.innerHeight + 40); // it comes up from below
    const end = window.performance.now() + 4000;
    while (window.performance.now() < end && !(seen.length > 1 && seen.at(-1) === '1.2'))
      await new Promise((r) => window.requestAnimationFrame(r));
    return seen;
  });
  expect(said.length).toBeGreaterThan(3);
  for (const x of said) expect(x).toMatch(/^[01]\.\d$/);
  expect(said.at(-1)).toBe('1.2');
  await page.locator('a[href="#in-6"]').click();
  await expect(page.locator('#s6')).not.toHaveAttribute('data-wait', '');
  await still();
  expect(await top('#in-6')).toBe(80);
  // The bar is over what scrolls under it, though the sections make layers of their own.
  expect(await page.evaluate(() => !!document.elementFromPoint(500, 30).closest('.hw-header'))).toBe(true);
  // Reached by a jump, a number in the middle of the window is already read: it does not start again.
  await page.reload();
  const jumped = await page.evaluate(async () => {
    const el = document.querySelector('#s5 b');
    const seen = [];
    new MutationObserver(() => seen.push(el.textContent)).observe(el, { childList: true });
    el.scrollIntoView({ block: 'start' });
    await new Promise((r) => setTimeout(r, 500));
    return seen;
  });
  expect(jumped).toEqual([]);
  // Opened by a link from another page: the same place.
  await page.goto('about:blank');
  await page.goto('http://pack.test/#s5');
  await expect(page.locator('#s5')).not.toHaveAttribute('data-wait', '');
  await still();
  expect(await top('#s5')).toBe(80);
  expect(errors).toEqual([]);
});
