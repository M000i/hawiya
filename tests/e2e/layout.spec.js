// The Stage design (owner's choice, 2026-11-30; it replaces the two-column layout of tasks 10.1 and 10.2, R-111):
// the live example sits in a stage that stays at the top of the screen on every device, the open panel of choices
// scrolls under it, and the dock floats at the bottom. What is measured here: the stage stays in view, nothing that
// takes the focus hides under the stage or the dock, the window scrolls by itself, and phones keep the first cards.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ELEMENTS = require('../../picker/js/core/resolve.js').ELEMENTS;
const SCREENS = [
  { width: 1440, height: 900 },
  { width: 1100, height: 600 },
  { width: 375, height: 800 }
];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

async function start(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}

// Opens every gallery, so the panel of all parts is as long as it gets.
async function openGalleries(page) {
  for (const e of ['identities'].concat(ELEMENTS)) {
    await page.locator(`[data-element="${e}"] > .g-toggle`).click();
  }
  for (const e of ELEMENTS) await expect(page.locator(`#g-panel-${e} [data-template]`).first()).toBeVisible();
}

// Where the stage, its window and the dock are on screen right now.
const frame = (page) =>
  page.evaluate(() => {
    const box = (id) => {
      const r = document.getElementById(id).getBoundingClientRect();
      return {
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        left: Math.round(r.left),
        right: Math.round(r.right)
      };
    };
    return {
      scrolled: Math.round(window.scrollY),
      height: window.innerHeight,
      width: window.innerWidth,
      stage: box('preview-wrap'),
      window: box('stage-window'),
      dock: box('dock'),
      pad: getComputedStyle(document.documentElement).scrollPaddingTop
    };
  });

for (const viewport of SCREENS) {
  test(`${viewport.width}x${viewport.height}: the stage stays in view while a long panel scrolls, in both languages`, async ({
    page
  }) => {
    await page.setViewportSize(viewport);
    const errors = watchErrors(page);
    await start(page);
    await openGalleries(page);
    for (const lang of ['ar', 'en']) {
      if (lang === 'en') await page.locator('#lang-toggle').click();
      for (const id of ['g-panel-fonts', 'g-panel-direction']) {
        await page.evaluate((target) => document.getElementById(target).scrollIntoView({ block: 'start' }), id);
        const m = await frame(page);
        expect(m.scrolled, `${lang} ${id}: the page really scrolled`).toBeGreaterThan(viewport.height);
        // The stage is at the screen's top edge and its whole window shows, above the dock.
        expect([lang, id, m.stage.top, m.window.top >= 0, m.window.bottom <= m.dock.top]).toEqual([
          lang,
          id,
          0,
          true,
          true
        ]);
        // What was scrolled to starts under the stage, not behind it (the page's scroll padding).
        const top = await page.evaluate(
          (target) => Math.round(document.getElementById(target).getBoundingClientRect().top),
          id
        );
        expect([lang, id, top >= m.stage.bottom - 1]).toEqual([lang, id, true]);
      }
      // Nothing is wider than the screen.
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect([lang, over]).toEqual([lang, 0]);
    }
    expect(errors).toEqual([]);
  });
}

test('every control that takes the focus is in the clear: not under the stage, not under the dock', async ({
  page
}) => {
  for (const viewport of [SCREENS[0], SCREENS[2]]) {
    await page.setViewportSize(viewport);
    await start(page);
    await openGalleries(page);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      if (document.activeElement) document.activeElement.blur();
    });
    const covered = [];
    let inPanel = 0;
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab');
      const hit = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || !el.closest('.tray-panel')) return null;
        const r = el.getBoundingClientRect();
        const stage = document.getElementById('preview-wrap').getBoundingClientRect();
        const dock = document.getElementById('dock').getBoundingClientRect();
        // The middle of what shows of it, between the stage and the dock.
        const y = (Math.max(r.top, stage.bottom) + Math.min(r.bottom, dock.top)) / 2;
        const at = document.elementFromPoint(r.left + r.width / 2, y);
        const clear = r.bottom > stage.bottom && r.top < dock.top && !!at && (el.contains(at) || at.contains(el));
        return {
          clear,
          what: el.tagName + '#' + el.id + '.' + el.className,
          top: Math.round(r.top),
          bottom: Math.round(r.bottom)
        };
      });
      if (!hit) continue;
      inPanel++;
      if (!hit.clear) covered.push(hit);
    }
    expect([viewport.width, covered]).toEqual([viewport.width, []]);
    expect(inPanel).toBeGreaterThan(20);
  }
});

test('the window scrolls by itself when the example is taller: a tab stop then, and the keyboard reaches its last line', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 600 });
  await start(page);
  const box = page.locator('#stage-window');
  const state = () =>
    box.evaluate((b) => ({
      inner: b.scrollHeight - b.clientHeight,
      stop: b.getAttribute('tabindex'),
      at: Math.round(b.scrollTop)
    }));
  // The landing page example is taller than a 600 px screen's window.
  await page.locator('[data-preview-scene="landing"]').click();
  await expect.poll(async () => (await state()).stop).toBe('0');
  expect((await state()).inner).toBeGreaterThan(50);
  await expect(box).toHaveAccessibleName(require('../../picker/i18n/ar.js')['preview.title']);
  await box.focus();
  await page.keyboard.press('End');
  await expect
    .poll(async () => {
      const s = await state();
      return s.inner - s.at;
    })
    .toBeLessThanOrEqual(1);
  // The page behind did not move.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // An example that fits its window: no stop. (Every scene is taller than the window since they were made complete,
  // so a short one is drawn for this.)
  await page.evaluate(() => {
    window.Hawiya.scenes.short = { css: '', text: {}, render: (ctx) => ctx.el('p', null, ctx.brand) };
    window.Hawiya.preview.setScene('short');
  });
  await expect.poll(async () => (await state()).inner).toBeLessThanOrEqual(1);
  await expect(box).not.toHaveAttribute('tabindex');
});

test('the rule messages stay with the stage while the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await openGalleries(page);
  await page.locator('[data-contrast-level="AAA"]').click(); // a blocking message with its suggestion
  await expect(page.locator('#rules [data-rules-block]')).toBeVisible();
  const m = await page.evaluate(() => {
    document.getElementById('g-panel-direction').scrollIntoView({ block: 'start' });
    const rules = document.getElementById('rules').getBoundingClientRect();
    const stage = document.getElementById('preview-wrap').getBoundingClientRect();
    return {
      scrolled: window.scrollY,
      inStage: document.getElementById('preview-wrap').contains(document.getElementById('rules')),
      shows: rules.top >= 0 && rules.bottom <= stage.bottom + 1 && rules.height > 20,
      stageFits: stage.bottom < window.innerHeight
    };
  });
  expect(m.scrolled).toBeGreaterThan(900);
  expect([m.inStage, m.shows, m.stageFits]).toEqual([true, true, true]);
});

test('phones: the first card shows on the first screen above the dock, and every card in view can be tapped', async ({
  page
}) => {
  for (const viewport of [
    { width: 375, height: 800 },
    { width: 360, height: 640 }
  ]) {
    await page.setViewportSize(viewport);
    await start(page);
    for (const lang of ['ar', 'en']) {
      if ((await page.locator('html').getAttribute('lang')) !== lang) await page.locator('#lang-toggle').click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await page.evaluate(() => window.scrollTo(0, 0));
      const m = await frame(page);
      const card = await page.locator('#identity-list [data-identity]').first().boundingBox();
      // The stage is whole on the first screen, and the first card starts above the dock.
      expect([viewport.height, lang, m.window.bottom < m.dock.top, card.y < m.dock.top]).toEqual([
        viewport.height,
        lang,
        true,
        true
      ]);
      if (viewport.height === 800) {
        expect([lang, card.y + card.height <= m.dock.top]).toEqual([lang, true]);
      }
      // Every card that shows between the stage and the dock can be tapped at the middle of what shows.
      const blocked = await page.evaluate(() => {
        const stage = document.getElementById('preview-wrap').getBoundingClientRect();
        const dock = document.getElementById('dock').getBoundingClientRect();
        return [...document.querySelectorAll('#identity-list [data-identity]')]
          .map((c) => ({ id: c.getAttribute('data-identity'), r: c.getBoundingClientRect() }))
          .filter((c) => c.r.bottom > stage.bottom + 8 && c.r.top < dock.top - 8)
          .filter((c) => {
            const y = (Math.max(c.r.top, stage.bottom) + Math.min(c.r.bottom, dock.top)) / 2;
            const at = document.elementFromPoint(c.r.left + c.r.width / 2, y);
            return !at || !at.closest('[data-identity]');
          })
          .map((c) => c.id);
      });
      expect([viewport.height, lang, blocked]).toEqual([viewport.height, lang, []]);
    }
  }
});

test('a screen too short for a pinned stage (a phone on its side) lets everything scroll', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 400 });
  await start(page);
  await openGalleries(page);
  const m = await page.evaluate(() => {
    document.getElementById('g-panel-direction').scrollIntoView({ block: 'start' });
    return {
      position: getComputedStyle(document.getElementById('preview-wrap')).position,
      stageBottom: Math.round(document.getElementById('preview-wrap').getBoundingClientRect().bottom),
      pad: getComputedStyle(document.documentElement).scrollPaddingTop,
      top: Math.round(document.getElementById('g-panel-direction').getBoundingClientRect().top)
    };
  });
  expect(m.position).toBe('static');
  expect(m.stageBottom).toBeLessThan(0); // it scrolled away with the page
  expect(m.pad).toBe('0px');
  expect(m.top).toBeLessThanOrEqual(1);
});

test('the line is at 760 px: at 760 the sheet stands beside the stage, at 759 it rises from the bottom', async ({
  page
}) => {
  await page.setViewportSize({ width: 760, height: 900 });
  await start(page);
  await page.evaluate(() => window.Hawiya.dock.sheet(true));
  const sheet = () =>
    page.evaluate(() => {
      const r = document.getElementById('sheet').getBoundingClientRect();
      return {
        left: Math.round(r.left),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
        w: window.innerWidth,
        h: window.innerHeight
      };
    });
  // (Read once the sheet has settled: it rises into place.)
  await expect.poll(async () => (await sheet()).bottom).toBeLessThan(900);
  let s = await sheet();
  expect(s.right - s.left).toBeLessThan(s.w - 100); // a side sheet
  await page.setViewportSize({ width: 759, height: 900 });
  await expect.poll(async () => (await sheet()).bottom).toBe(900);
  s = await sheet();
  expect([s.left, s.right, s.bottom]).toEqual([0, s.w, s.h]); // edge to edge, from the bottom
});
