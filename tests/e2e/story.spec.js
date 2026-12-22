// The scroll story (phase 9, batch 2): the pack's own code, run as DESIGN.md gives it, and the same story in the
// preview's examples. What matters most: it follows the scroll forward and back, it never holds the visitor, and
// without movement it leaves no empty screens.
'use strict';
const path = require('path');
const { test, expect } = require('./stage-test');

const build = require('../../tools/build.js');
const resolve = require('../../picker/js/core/resolve.js');
const generate = require('../../picker/js/core/generate.js');
const DATA = build.select(build.load(path.join(__dirname, '../../library'))).data;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

// A page made of nothing but the story's own code, with a section before it and the one after it.
function packPage(kind, o = {}) {
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  selections.motion = { template: o.motion || 'motion-medium' };
  selections.sections = { template: ready.templates.sections, overrides: { story: kind } };
  const id = resolve.resolve({ name: 'x', project: { type: 'landing' }, selections }, DATA);
  const md = generate.designMd(id);
  const own = md.slice(md.indexOf('### The scroll story'), md.indexOf('## Numbers & Calendar'));
  const block = (lang) => (own.match(new RegExp('```' + lang + '\\n([\\s\\S]*?)```')) || ['', ''])[1];
  const picture = (c) =>
    `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="900" height="900" fill="${c}"/></svg>`)}`;
  const text = (n) => `<h3>نص ${n}</h3><p>وصف قصير لهذه الميزة.</p>`;
  let html = block('html');
  if (kind === 'steps') {
    let i = 0;
    const step = () => {
      i += 1;
      return `<div class="story-step" style="--i: ${i - 1}"><div class="story-text">${text(i)}</div><img class="story-picture" src="${picture(['red', 'green', 'blue'][i - 1])}" alt="صورة ${i}" width="900" height="900"></div>`;
    };
    html = html
      .replace(/<div class="story-step" style="--i: 0">[\s\S]*?<\/div>\n\s*<img[^>]*>\n\s*<\/div>/, step)
      .replace(/<div class="story-step" style="--i: [12]">…<\/div>/g, step);
  } else if (kind === 'turn') {
    const one = '<div class="story-text" data-picture="1"><h3>…</h3><p>…</p></div>';
    const rest = (n) => (o.rests ? ` data-picture="${o.rests[n - 1]}"` : '');
    html = html.replace(one, [1, 2, 3].map((n) => `<div class="story-text"${rest(n)}>${text(n)}</div>`).join(''));
  } else html = html.replace('src="…"', `src="${picture('teal')}"`);
  return {
    id,
    md: own,
    body: `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>x</title>
<style>${generate.valueFiles(id)['tokens.css'].replace(/@import[^;]*;/g, '')}</style>
<style>${block('css')} *, *::before { box-sizing: border-box; } body { margin: 0; } .plain, #after-story { min-block-size: 900px; }</style>
<body>${o.root ? `<style>${o.root}</style><main class="root">` : ''}<section class="plain"><h1>أول</h1><a href="#x">رابط</a></section>${html}${o.root ? '</main>' : ''}${o.script === false ? '' : `<script>${block('js')}</script>`}`
  };
}
const wide = { width: 1280, height: 800 };

async function open(page, kind, o) {
  const p = packPage(kind, o);
  await page.setViewportSize((o && o.size) || wide);
  await page.route('http://pack.test/', (route) => route.fulfill({ contentType: 'text/html', body: p.body }));
  // The turn's pictures: each its own color, so a test can read which one is drawn.
  await page.route('http://pack.test/pictures/*', (route) => {
    const n = Number(/turn-(\d+)/.exec(route.request().url())[1]);
    route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><rect width="90" height="90" fill="rgb(${n * 10},0,0)"/></svg>`
    });
  });
  await page.goto('http://pack.test/');
  return p;
}
// Scrolls to a place in the story (in windows after its top reached the window's), and reads what `read` returns.
const at = (page, windows, read) =>
  page.evaluate(
    async ([w, src]) => {
      const story = document.querySelector('.story');
      window.scrollTo(0, story.getBoundingClientRect().top + window.scrollY + w * window.innerHeight);
      // The turn passes through the pictures between two places within a few frames.
      for (let i = 0; i < 16; i++) await new Promise((r) => window.requestAnimationFrame(r));
      return new Function('story', `return (${src})(story)`)(story);
    },
    [windows, read.toString()]
  );

test('grow: the picture grows with the scroll, goes back with it, and the text comes over it', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'grow');
  const scale = (s) => Number(window.getComputedStyle(s.querySelector('.story-picture')).scale);
  expect(await at(page, 0, scale)).toBeCloseTo(0.55, 1);
  const half = await at(page, 0.5, scale);
  expect(half).toBeGreaterThan(0.72);
  expect(half).toBeLessThan(0.83);
  expect(await at(page, 1, scale)).toBeCloseTo(1, 1);
  // Back up: the same size at the same place.
  expect(await at(page, 0.5, scale)).toBeCloseTo(half, 2);
  // Full: it covers the window, and its text is not over it yet; a little later it is.
  const full = await at(page, 1, (s) => {
    const p = s.querySelector('.story-picture').getBoundingClientRect();
    const t = s.querySelector('.story-text').getBoundingClientRect();
    return [
      p.left <= 0,
      p.top <= 0,
      p.right >= window.innerWidth,
      p.bottom >= window.innerHeight,
      t.top - window.innerHeight
    ];
  });
  expect(full.slice(0, 4)).toEqual([true, true, true, true]);
  expect(Math.abs(full[4])).toBeLessThan(3);
  const over = await at(page, 1.4, (s) => {
    const t = s.querySelector('.story-text').getBoundingClientRect();
    return document.elementFromPoint((t.left + t.right) / 2, t.top + 20).closest('.story-text') !== null;
  });
  expect(over).toBe(true);
  // The text is on the start side (the right in Arabic), and nothing scrolls sideways.
  expect(
    await page.evaluate(() => {
      const t = document.querySelector('.story-text').getBoundingClientRect();
      return [t.left + t.right > window.innerWidth, document.documentElement.scrollWidth <= window.innerWidth];
    })
  ).toEqual([true, true]);
  expect(errors).toEqual([]);
});

test('in a page that pads its sections, as the ready layouts do: it stays in place, and the grown picture reaches both edges', async ({
  page
}) => {
  // The page's own rules come after the story's, with the same weight as `.story`.
  const root =
    '.root { display: grid; align-content: start; } .root > * { min-inline-size: 0; padding-inline: max(var(--space-4), calc((100% - 1120px) / 2)); }';
  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 }
  ])
    // On a phone the steps are still: each has its own picture.
    for (const kind of size.width < 700 ? ['grow', 'turn'] : ['grow', 'turn', 'steps']) {
      await open(page, kind, { root, size });
      // Where the grown picture is full: a phone's story is shorter.
      const seen = await at(page, size.width < 700 ? 0.6 : 1, (s) => {
        const pinned = s.querySelector('.story-pin') || s.querySelector('.story-picture');
        const p = s.querySelector('.story-picture').getBoundingClientRect();
        const t = pinned.getBoundingClientRect();
        return {
          stays: t.top >= -1 && t.top < window.innerHeight / 2,
          edges: p.left <= 0 && p.right >= window.innerWidth,
          sideways: document.documentElement.scrollWidth > window.innerWidth
        };
      });
      expect(seen, `${kind} ${size.width}`).toEqual({ stays: true, edges: kind === 'grow', sideways: false });
    }
});

test('steps: the picture stays and changes with each text, forward and back', async ({ page }) => {
  await open(page, 'steps');
  const state = (s) => {
    const mid = window.innerHeight / 2;
    const texts = [...s.querySelectorAll('.story-text')].map((t) => t.getBoundingClientRect());
    const pics = [...s.querySelectorAll('.story-picture')];
    return {
      text: texts.findIndex((t) => t.top <= mid && t.bottom >= mid),
      shown: pics.map((p) => Math.round(Number(window.getComputedStyle(p).opacity))).lastIndexOf(1),
      tops: pics.map((p) => Math.round(p.getBoundingClientRect().top)),
      right: texts[0].left > pics[0].getBoundingClientRect().left
    };
  };
  const steps = await page.evaluate(() => {
    const s = document.querySelector('.story-steps').getBoundingClientRect();
    return (s.top - document.querySelector('.story').getBoundingClientRect().top) / window.innerHeight;
  });
  for (const i of [0, 1, 2, 1, 0]) {
    const now = await at(page, steps + i * 0.8, state);
    expect(now.text).toBe(i);
    expect(now.shown).toBe(i);
    expect(new Set(now.tops)).toEqual(new Set([80])); // all three in one place, in the middle of the window
    expect(now.right).toBe(true);
  }
});

test('turn: it draws the picture that belongs to the scroll, rests at each text, and asks for nothing early', async ({
  page
}) => {
  const errors = watchErrors(page);
  const asked = [];
  page.on('request', (r) => {
    if (/turn-(?!1\.)/.test(r.url())) asked.push(r.url());
  });
  await open(page, 'turn');
  // One window above the story is where the pictures are asked for; the page opened further up than that.
  await page.evaluate(() => (document.querySelector('.plain').style.minBlockSize = '3000px'));
  await page.reload();
  const read = (s) => {
    const c = s.querySelector('canvas');
    return Math.round(c.getContext('2d').getImageData(20, 20, 1, 1).data[0] / 10);
  };
  await at(page, 0, () => 0);
  await expect(page.locator('.story')).toHaveAttribute('data-turning', '');
  expect(asked.length).toBeGreaterThanOrEqual(23);
  const head = await page.evaluate(() => {
    const s = document.querySelector('.story-turn').getBoundingClientRect();
    // The first text is in the middle a tenth of a window before the section's own top.
    return (s.top - document.querySelector('.story').getBoundingClientRect().top) / window.innerHeight - 0.1;
  });
  expect(await at(page, head, read)).toBe(1);
  expect(await at(page, head + 0.1, read)).toBe(1); // it rests
  const between = await at(page, head + 0.45, read);
  expect(between).toBeGreaterThan(3);
  expect(between).toBeLessThan(12);
  const middle = await at(page, head + 0.8, read);
  expect(Math.abs(middle - 12.5)).toBeLessThan(1);
  expect(await at(page, head + 0.9, read)).toBe(middle);
  expect(await at(page, head + 1.6, read)).toBe(24);
  expect(await at(page, head + 0.45, read)).toBe(between); // back to where it was
  expect(errors).toEqual([]);
});

test('turn: each text rests on the picture it names, on a wide window and on a phone', async ({ page }) => {
  const read = (s) => {
    const c = s.querySelector('canvas');
    return Math.round(c.getContext('2d').getImageData(20, 20, 1, 1).data[0] / 10);
  };
  for (const size of [wide, { width: 390, height: 844 }]) {
    await open(page, 'turn', { rests: [1, 13, 21], size });
    await at(page, 0, () => 0);
    await expect(page.locator('.story')).toHaveAttribute('data-turning', '');
    const seen = [];
    for (const n of [0, 1, 2, 1, 0]) {
      // The text in the middle of what the visitor sees of the page (under the product, on a phone).
      await page.evaluate(async (k) => {
        const t = document.querySelectorAll('.story-text')[k].getBoundingClientRect();
        const pin = document.querySelector('.story-pin').getBoundingClientRect();
        const top = window.innerWidth < 960 ? 64 + pin.height : 0;
        window.scrollBy(0, (t.top + t.bottom) / 2 - (top + window.innerHeight) / 2);
        for (let i = 0; i < 16; i++) await new Promise((r) => window.requestAnimationFrame(r));
      }, n);
      seen.push(await page.locator('.story').evaluate(read));
    }
    expect(seen).toEqual([1, 13, 21, 13, 1]);
  }
});

test('turn: a large step turns through the pictures between; the address bar of a phone moves nothing', async ({
  page
}) => {
  await open(page, 'turn', { rests: [1, 13, 23], size: { width: 390, height: 844 } });
  await at(page, 0, () => 0);
  await expect(page.locator('.story')).toHaveAttribute('data-turning', '');
  const [jump, before, after] = await page.evaluate(async () => {
    const c = document.querySelector('canvas');
    const read = () => Math.round(c.getContext('2d').getImageData(20, 20, 1, 1).data[0] / 10);
    const frame = () => new Promise((r) => window.requestAnimationFrame(r));
    const texts = document.querySelectorAll('.story-text');
    const y = (t) => t.getBoundingClientRect().top;
    for (let i = 0; i < 16; i++) await frame();
    const seen = [read()];
    window.scrollBy(0, y(texts[1]) - y(texts[0]));
    for (let i = 0; i < 16; i++) {
      await frame();
      if (read() !== seen.at(-1)) seen.push(read());
    }
    // Between two texts, where the picture is on its way: the window gets taller and shorter, svh does not.
    window.scrollBy(0, (y(texts[1]) - y(texts[0])) / 2);
    for (let i = 0; i < 16; i++) await frame();
    const was = read();
    Object.defineProperty(window, 'innerHeight', { value: 760 });
    window.dispatchEvent(new Event('resize'));
    window.scrollBy(0, 1);
    for (let i = 0; i < 16; i++) await frame();
    return [seen, was, read()];
  });
  expect(jump[0]).toBeLessThanOrEqual(5);
  expect(jump.at(-1)).toBe(13);
  expect(jump.length).toBeGreaterThan(3);
  expect(jump).toEqual([...jump].sort((a, b) => a - b));
  expect(before).toBeGreaterThan(13);
  expect(Math.abs(after - before)).toBeLessThanOrEqual(2);
});

test('turn: one picture that fails is replaced by the one before it, and a phone on its side gets the still form', async ({
  page
}) => {
  await page.route('http://pack.test/pictures/turn-13.webp', (route) => route.abort());
  await open(page, 'turn', { rests: [1, 13, 20] });
  await page.route('http://pack.test/pictures/turn-13.webp', (route) => route.abort());
  await page.reload();
  await at(page, 0, () => 0);
  await expect(page.locator('.story')).toHaveAttribute('data-turning', '');
  const read = (s) => {
    const c = s.querySelector('canvas');
    return Math.round(c.getContext('2d').getImageData(20, 20, 1, 1).data[0] / 10);
  };
  await page.evaluate(() => {
    const t = document.querySelectorAll('.story-text')[1].getBoundingClientRect();
    window.scrollBy(0, (t.top + t.bottom - window.innerHeight) / 2);
  });
  await expect.poll(() => page.locator('.story').evaluate(read)).toBe(12);

  await open(page, 'turn', { size: { width: 844, height: 390 } });
  const still = await at(page, 0.2, (s) => [
    s.hasAttribute('data-turning'),
    window.getComputedStyle(s.querySelector('.story-pin')).position,
    window.getComputedStyle(s.querySelector('.story-picture')).opacity
  ]);
  expect(still).toEqual([false, 'static', '1']);
});

test('turn: the pictures wait until the visitor is near', async ({ page }) => {
  const asked = [];
  page.on('request', (r) => {
    if (/turn-(?!1\.)/.test(r.url())) asked.push(r.url());
  });
  const p = packPage('turn');
  await page.setViewportSize(wide);
  const body = p.body.replace('.plain, #after-story { min-block-size: 900px; }', '.plain { min-block-size: 3000px; }');
  await page.route('http://pack.test/**', (route) =>
    route.request().url().endsWith('/')
      ? route.fulfill({ contentType: 'text/html', body })
      : route.fulfill({
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'
        })
  );
  await page.goto('http://pack.test/');
  await page.evaluate(() => new Promise((r) => window.requestIdleCallback(r)));
  expect(asked).toEqual([]);
  // The story right under the first screen: still nothing before the visitor begins to scroll.
  await page.evaluate(() => (document.querySelector('.plain').style.minBlockSize = '900px'));
  await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
  expect(asked).toEqual([]);
  await page.evaluate(() => (document.querySelector('.plain').style.minBlockSize = ''));
  await page.evaluate(() => window.scrollTo(0, 2000));
  await expect.poll(() => asked.length).toBe(23);
});

for (const kind of ['grow', 'turn', 'steps']) {
  test(`${kind}: without movement the section has its natural height, all of it readable`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, kind);
    const r = await page.evaluate(() => {
      const story = document.querySelector('.story');
      const kids = [...story.querySelectorAll('.story-text, .story-picture')].map((n) => {
        const b = n.getBoundingClientRect();
        const c = window.getComputedStyle(n);
        return { top: b.top, bottom: b.bottom, shown: c.opacity === '1' && c.position === 'static' && b.height > 10 };
      });
      const s = story.getBoundingClientRect();
      // The largest stretch of the section with nothing in it.
      const edges = kids.slice().sort((a, b) => a.top - b.top);
      let reach = s.top;
      let gap = 0;
      edges.forEach((k) => {
        gap = Math.max(gap, k.top - reach);
        reach = Math.max(reach, k.bottom);
      });
      return { gap: Math.max(gap, s.bottom - reach), shown: kids.every((k) => k.shown), n: kids.length };
    });
    expect(r.shown).toBe(true);
    expect(r.n).toBeGreaterThan(1);
    expect(r.gap).toBeLessThan(140);
    expect(await page.locator('.story[data-turning]').count()).toBe(0);
  });

  test(`${kind}: the keyboard scrolls through it as through any page, and can skip it`, async ({ page }) => {
    await open(page, kind);
    await page.locator('.plain a').focus();
    await page.keyboard.press('Tab');
    const skip = page.locator('.story-skip');
    await expect(skip).toBeFocused();
    expect((await skip.boundingBox()).width).toBeGreaterThan(60);
    await page.keyboard.press('Enter');
    await expect(page.locator('#after-story')).toBeFocused();
    expect(
      await page.evaluate(() => Math.round(document.querySelector('#after-story').getBoundingClientRect().top))
    ).toBeLessThan(10);
    // The space key from the top reaches the end: nothing holds the page.
    await page.evaluate(() => {
      document.activeElement.blur();
      window.scrollTo(0, 0);
    });
    const end = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    for (let i = 0; i < Math.ceil(end / 600) + 2; i++) {
      const before = await page.evaluate(() => window.scrollY);
      if (before >= end - 2) break;
      await page.keyboard.press('Space');
      await page.waitForFunction((y) => window.scrollY > y, before);
      await page.evaluate(
        () =>
          new Promise((done) => {
            let last = -1;
            const step = () => {
              if (window.scrollY === last) return done();
              last = window.scrollY;
              window.setTimeout(step, 60);
            };
            step();
          })
      );
    }
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(end - 2);
  });

  test(`${kind}: on a phone it is shorter, and fits`, async ({ page }) => {
    await open(page, kind, { size: { width: 390, height: 780 } });
    const r = await page.evaluate(() => [
      document.querySelector('.story').getBoundingClientRect().height / window.innerHeight,
      document.documentElement.scrollWidth <= window.innerWidth,
      window.getComputedStyle(document.querySelector('.story-picture')).position
    ]);
    expect(r[1]).toBe(true);
    expect(r[0]).toBeLessThan(kind === 'grow' ? 2.2 : 2.9);
    if (kind === 'steps') expect(r[2]).toBe('static');
  });
}

test('a quiet identity has a smaller story, and one without motion none', async ({ page }) => {
  await open(page, 'grow', { motion: 'motion-subtle' });
  const scale = (s) => Number(window.getComputedStyle(s.querySelector('.story-picture')).scale);
  expect(await at(page, 0, scale)).toBeCloseTo(0.84, 2);
  expect(await at(page, 0.6, scale)).toBeCloseTo(1, 1);
  expect(packPage('grow', { motion: 'motion-none' }).md).not.toContain('story');
});

// The same story in the preview's examples.
const { pathToFileURL } = require('url');
const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function example(page, scene, kind, o = {}) {
  await page.setViewportSize(o.size || { width: 1500, height: 950 });
  if (o.still) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(PAGE);
  await page.evaluate(
    ([k, motion]) =>
      window.Hawiya.state.change((c) => {
        c.project = Object.assign({}, c.project, { type: 'landing' });
        c.selections.motion = { template: motion };
        c.selections.sections = { template: 'sections-simple', overrides: { story: k } };
      }),
    [kind, o.motion || 'motion-medium']
  );
  await page.evaluate((s) => window.Hawiya.preview.setScene(s), scene);
  await expect(page.locator('#preview .scene')).toHaveAttribute('data-scene', scene);
}
// Scrolls the preview's window to a place in the story (in windows after the story's top) and reads it.
const inside = (page, windows, read) =>
  page.evaluate(
    async ([w, src]) => {
      const host = document.getElementById('preview');
      const box = host.closest('.stage-window');
      const story = host.shadowRoot.querySelector('.hw-story');
      const top = story.querySelector('.hw-story-turn, .hw-story-steps') || story;
      box.scrollTop += top.getBoundingClientRect().top - box.getBoundingClientRect().top + w * box.clientHeight;
      for (let i = 0; i < 4; i++) await new Promise((r) => window.requestAnimationFrame(r));
      return new Function('story', 'box', `return (${src})(story, box)`)(story, box);
    },
    [windows, read.toString()]
  );
const readers = {
  // How large the picture is, how far the product is turned, how much of the second picture shows.
  grow: (s) => Number(window.getComputedStyle(s.querySelector('.hw-story-art')).scale) || 1,
  turn: (s) => new window.DOMMatrix(window.getComputedStyle(s.querySelector('.hw-story-turns')).transform).m13,
  steps: (s) => Number(window.getComputedStyle(s.querySelectorAll('.hw-story-art')[1]).opacity)
};

for (const scene of ['launch', 'promo'])
  for (const kind of ['grow', 'turn', 'steps'])
    test(`${scene}, ${kind}: the example's story follows the preview's scroll, forward and back`, async ({ page }) => {
      const errors = watchErrors(page);
      await example(page, scene, kind);
      await expect(page.locator('#preview .hw-story')).toHaveCount(1);
      const read = readers[kind];
      const go = [];
      for (const w of [0, 0.9, 1.5]) go.push(await inside(page, w, read));
      if (kind === 'grow') {
        expect(go[0]).toBeCloseTo(0.55, 1);
        expect(go[1]).toBeGreaterThan(0.9);
        expect(go[2]).toBe(1);
      } else if (kind === 'turn') {
        expect(Math.sign(go[0])).toBe(-Math.sign(go[2])); // from one side to the other
        expect(Math.abs(go[0])).toBeGreaterThan(0.3);
      } else {
        expect(go[0]).toBe(0);
        expect(go[2]).toBe(1);
      }
      const back = [];
      for (const w of [1.5, 0.9, 0]) back.unshift(await inside(page, w, read));
      go.forEach((v, i) => expect(back[i]).toBeCloseTo(v, 2));
      // Nothing makes the example wider than its window, and the page's own scroll is untouched.
      const wide = await inside(page, 0.5, (s, box) => box.scrollWidth - box.clientWidth);
      expect(wide).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

test('in the examples: less motion, no motion and no story leave no empty screens', async ({ page }) => {
  const tall = (s, box) => [s.getBoundingClientRect().height / box.clientHeight, s.hasAttribute('data-moves')];
  for (const kind of ['grow', 'turn', 'steps']) {
    await example(page, 'launch', kind, { still: true });
    const [height, moves] = await inside(page, 0, tall);
    expect(moves).toBe(false);
    expect(height, kind).toBeLessThan(kind === 'steps' ? 2.6 : 1.2);
    // Every text is there, and nothing of it hidden.
    const seen = await inside(page, 0, (s) =>
      [...s.querySelectorAll('.hw-story-text, .hw-story-art')].every(
        (x) => window.getComputedStyle(x).opacity === '1' && x.getBoundingClientRect().height > 20
      )
    );
    expect(seen).toBe(true);
  }
  for (const o of [{ motion: 'motion-none' }, {}]) {
    await example(page, 'promo', o.motion ? 'grow' : 'none', o);
    await expect(page.locator('#preview .hw-story')).toHaveCount(0);
  }
});

test('in the examples: «skip» is the first stop of the section and goes to the one after it', async ({ page }) => {
  await example(page, 'launch', 'grow');
  await inside(page, 0.2, () => 0);
  const skip = page.locator('#preview .hw-story-skip');
  await skip.focus();
  await expect(skip).toHaveText('تخطَّ العرض');
  expect((await skip.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await skip.press('Enter');
  const after = await page.evaluate(() => {
    const root = document.getElementById('preview').shadowRoot;
    const story = root.querySelector('.hw-story');
    const next = story.nextElementSibling;
    return [root.activeElement === next || next.contains(root.activeElement), story.contains(root.activeElement)];
  });
  expect(after).toEqual([true, false]);
});

test('on a phone: a short window shows the turn still, and the full screen turns it under the header', async ({
  page
}) => {
  await example(page, 'launch', 'turn', { size: { width: 390, height: 800 } });
  const pin = (s) => window.getComputedStyle(s.querySelector('.hw-story-pin')).position;
  expect(await inside(page, 0, pin)).toBe('static');
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).toHaveClass(/is-full/);
  await expect.poll(() => inside(page, 0.1, pin)).toBe('sticky');
  // The product stays in view, clear of the header, while its texts pass.
  const clear = await inside(page, 0.6, (s) => {
    const head = s.getRootNode().querySelector('header').getBoundingClientRect();
    const p = s.querySelector('.hw-story-turns').getBoundingClientRect();
    return [p.top - head.bottom, window.innerHeight - p.bottom];
  });
  expect(clear[0]).toBeGreaterThan(-4);
  expect(clear[1]).toBeGreaterThan(100);
});

test('the choice: four shapes with a drawing each, what each needs, and a word when the identity has no motion', async ({
  page
}) => {
  await example(page, 'launch', 'none');
  await page.evaluate(() => {
    window.Hawiya.dock.show('advanced');
    window.Hawiya.catalog.showElement('sections');
    window.Hawiya.gallery.open('sections');
  });
  const row = page.locator('[data-site-part="story"]');
  await expect(row.locator('[data-sections-story]')).toHaveText(['بلا', 'يكبر', 'يدور', 'خطوات']);
  const films = page.locator('[data-sections-kind="story"]');
  await expect(films.locator('.st-film')).toHaveCount(4);
  await expect(films).not.toContainText('جرّبها بالتمرير');
  await row.locator('[data-sections-story="turn"]').click();
  await expect(films).toContainText('جرّبها بالتمرير');
  await expect(films).toContainText('يحتاج «يدور» في موقعك إلى مجموعة صور متتابعة');
  await expect(page.locator('#preview .hw-story')).toHaveAttribute('data-story', 'turn');
  await row.locator('[data-sections-story="grow"]').click();
  await expect(films).not.toContainText('يحتاج «يدور»');
  // The drawings stay inside the panel.
  const over = await films.evaluate((n) => n.scrollWidth - n.clientWidth);
  expect(over).toBeLessThanOrEqual(0);
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.motion = { template: 'motion-none' };
    })
  );
  await expect(films).toContainText('هويتك بلا حركة');
  await expect(page.locator('#preview .hw-story')).toHaveCount(0);
});

test('a ready product identity starts with the picture that grows; the user may take it off', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 950 });
  await page.goto(PAGE);
  const card = page.locator('[data-identity="clean-store"]');
  await card.click();
  const read = () => page.evaluate(() => window.Hawiya.state.identity().extensions.site.sections.story);
  expect(await read()).toBe('grow');
  await expect(card).toHaveAttribute('aria-checked', 'true');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.sections.overrides = { story: 'none' };
    })
  );
  expect(await read()).toBe('none');
});
