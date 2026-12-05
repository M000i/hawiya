// The desktop workspace puts the live example beside a scrollable catalog. Smaller screens keep the stacked
// stage and bottom dock. Check independent scrolling, keyboard visibility and the first mobile cards.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

// Geometry checks should read settled panels, regardless of how quickly their galleries load.
test.use({ reducedMotion: 'reduce' });

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const DESKTOP = { width: 1440, height: 900 };
const STACKED = [
  { width: 1100, height: 600 },
  { width: 375, height: 800 }
];
const TOOLS_PANE = '.workspace-tools .layout';
const FOUNDATION_TARGETS = ['g-panel-fonts', 'g-panel-direction'];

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

// Opens the galleries in one category so their controls can be reached in a single scroll range.
async function openFoundationGalleries(page) {
  await page.locator('#tab-advanced').click();
  await page.locator('#system-catalog-tab').click();
  await page.locator('#catalog-group').selectOption('foundation');
  const entries = await page
    .locator('#element-list [data-element]:visible')
    .evaluateAll((rows) => rows.map((row) => row.dataset.element));
  expect(entries).toEqual(expect.arrayContaining(['fonts', 'direction', 'colors']));
  await page.evaluate(async (ids) => {
    for (const id of ids) await window.Hawiya.gallery.open(id);
  }, entries);
  for (const id of FOUNDATION_TARGETS) {
    await expect(page.locator('#' + id + ' [data-template]').first()).toBeVisible();
  }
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
      stagePosition: getComputedStyle(document.getElementById('preview-wrap')).position,
      window: box('stage-window'),
      dock: box('dock'),
      pad: getComputedStyle(document.documentElement).scrollPaddingTop
    };
  });

for (const viewport of STACKED) {
  const mobile = viewport.width < 760;
  test(`${viewport.width}x${viewport.height}: the catalog scrolls with the ${mobile ? 'unpinned' : 'pinned'} stage in both languages`, async ({
    page
  }) => {
    await page.setViewportSize(viewport);
    const errors = watchErrors(page);
    await start(page);
    await openFoundationGalleries(page);
    for (const lang of ['ar', 'en']) {
      if (lang === 'en') await page.locator('#lang-toggle').click();
      for (const id of FOUNDATION_TARGETS) {
        await page.evaluate((target) => document.getElementById(target).scrollIntoView({ block: 'start' }), id);
        const m = await frame(page);
        expect(m.scrolled, `${lang} ${id}: the page really scrolled`).toBeGreaterThan(viewport.height);
        const top = await page.evaluate(
          (target) => Math.round(document.getElementById(target).getBoundingClientRect().top),
          id
        );
        if (mobile) {
          // Advanced tools use the space otherwise taken by the pinned preview on a phone.
          expect(m.stagePosition).toBe('static');
          expect(m.stage.bottom, `${lang} ${id}: the preview scrolls away`).toBeLessThanOrEqual(0);
          expect(top).toBeGreaterThanOrEqual(-1);
          expect(top).toBeLessThan(m.dock.top);
        } else {
          expect(m.stagePosition).toBe('sticky');
          expect(m.stage.top).toBe(0);
          expect(m.window.top).toBeGreaterThanOrEqual(0);
          expect(m.window.bottom).toBeLessThanOrEqual(m.dock.top);
          // The requested control starts below the preview when the stage stays pinned.
          expect(top).toBeGreaterThanOrEqual(m.stage.bottom - 1);
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      ).toBe(0);
    }
    if (mobile) {
      await page.locator('#tab-color').click();
      await expect(page.locator('#preview-wrap')).toHaveCSS('position', 'sticky');
    }
    expect(errors).toEqual([]);
  });
}

test('on desktop, the catalog scrolls beside the stage in both languages', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  const errors = watchErrors(page);
  await start(page);
  await openFoundationGalleries(page);
  const pane = page.locator(TOOLS_PANE);
  const stage = page.locator('#stage-window');
  for (const lang of ['ar', 'en']) {
    if (lang === 'en') await page.locator('#lang-toggle').click();
    await pane.evaluate((el) => {
      el.scrollTop = 0;
    });
    const [desktop, toolBox] = await Promise.all([frame(page), pane.boundingBox()]);
    expect(desktop.stage.right, lang).toBeLessThanOrEqual(toolBox.x + 1);
    expect(desktop.dock.bottom, lang).toBeLessThanOrEqual(toolBox.y + 1);
    expect(desktop.window.bottom - desktop.window.top, lang).toBeGreaterThan(DESKTOP.height * 0.75);
    expect(desktop.window.top, lang).toBeGreaterThanOrEqual(0);
    expect(desktop.window.bottom, lang).toBeLessThanOrEqual(DESKTOP.height);
    await stage.evaluate((el) => {
      el.scrollTop = 0;
    });

    for (const id of FOUNDATION_TARGETS) {
      await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ block: 'start' }));
      const [after, toolScroll, target] = await Promise.all([
        frame(page),
        pane.evaluate((el) => el.scrollTop),
        page.locator('#' + id).boundingBox()
      ]);
      expect(toolScroll, `${lang} ${id}`).toBeGreaterThan(0);
      expect(target.y, `${lang} ${id}`).toBeGreaterThanOrEqual(toolBox.y - 1);
      expect(target.y, `${lang} ${id}`).toBeLessThan(toolBox.y + toolBox.height);
      expect(after.scrolled, lang).toBe(0);
      expect(after.window, lang).toEqual(desktop.window);
      expect(after.dock, lang).toEqual(desktop.dock);
      expect(await stage.evaluate((el) => el.scrollTop)).toBe(0);
    }
    const toolScroll = await pane.evaluate((el) => el.scrollTop);
    await stage.evaluate((el) => {
      el.scrollTop = 100;
    });
    expect(await stage.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await pane.evaluate((el) => el.scrollTop)).toBe(toolScroll);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0
    );
  }
  expect(errors).toEqual([]);
});

test('desktop sidebar choices keep the selected website preview', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await start(page);
  await page.locator('#project-type').selectOption('website');
  const blog = page.locator('[data-preview-scene="blog"]');
  await blog.click();

  for (const tab of ['color', 'font', 'identities']) {
    await page.locator('#tab-' + tab).click();
    await expect(page.locator('#panel-' + tab)).toBeVisible();
    await expect(blog).toHaveAttribute('aria-checked', 'true');
  }
  const identity = page.locator('#identity-list [data-identity="station-route"]');
  await identity.click();
  await expect(identity).toHaveAttribute('aria-checked', 'true');
  await expect(blog).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#preview [data-scene="blog"]')).toBeVisible();
});

test('focused controls stay within the visible catalog on desktop and mobile', async ({ page }) => {
  for (const [viewport, desktop] of [
    [DESKTOP, true],
    [STACKED[1], false]
  ]) {
    await page.setViewportSize(viewport);
    await start(page);
    await openFoundationGalleries(page);
    await page.evaluate((selector) => {
      window.scrollTo(0, 0);
      document.querySelector(selector).scrollTop = 0;
      if (document.activeElement) document.activeElement.blur();
    }, TOOLS_PANE);
    const covered = [];
    let inPanel = 0;
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab');
      const hit = await page.evaluate(
        ({ desktop, selector }) => {
          const el = document.activeElement;
          if (!el || !el.closest('.tray-panel')) return null;
          const r = el.getBoundingClientRect();
          const area = desktop
            ? document.querySelector(selector).getBoundingClientRect()
            : {
                top: Math.max(0, document.getElementById('preview-wrap').getBoundingClientRect().bottom),
                bottom: document.getElementById('dock').getBoundingClientRect().top,
                left: 0,
                right: window.innerWidth
              };
          const top = Math.max(r.top, area.top);
          const bottom = Math.min(r.bottom, area.bottom);
          const left = Math.max(r.left, area.left);
          const right = Math.min(r.right, area.right);
          const at = top < bottom && left < right && document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
          return {
            clear: !!at && (el.contains(at) || at.contains(el)),
            what: el.tagName + '#' + el.id + '.' + el.className,
            top: Math.round(r.top),
            bottom: Math.round(r.bottom)
          };
        },
        { desktop, selector: TOOLS_PANE }
      );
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
  // The complete landing page example is taller than the preview window.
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

test('the rule messages stay with the stage while the desktop catalog scrolls', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await start(page);
  await openFoundationGalleries(page);
  await page.locator('[data-contrast-level="AAA"]').click(); // a blocking message with its suggestion
  await expect(page.locator('#rules [data-rules-block]')).toBeVisible();
  const pane = page.locator(TOOLS_PANE);
  await pane.evaluate((el) => {
    el.scrollTop = 0;
  });
  await page.locator('#g-panel-direction').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const m = await page.evaluate(() => {
    const rules = document.getElementById('rules');
    const stage = document.getElementById('preview-wrap');
    const r = rules.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return {
      scrolled: window.scrollY,
      inStage: stage.contains(rules),
      shows: r.top >= s.top - 1 && r.bottom <= s.bottom + 1 && r.height > 20,
      stageFits: s.top >= 0 && s.bottom <= window.innerHeight + 1
    };
  });
  expect(await pane.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(m.scrolled).toBe(0);
  expect([m.inStage, m.shows, m.stageFits]).toEqual([true, true, true]);
});

test('phones: the first card shows on the first screen above the dock, and every card in view can be tapped', async ({
  page
}) => {
  for (const viewport of [
    { width: 375, height: 800 },
    { width: 360, height: 640 },
    { width: 320, height: 800 }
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
        // Leave a full touch target visible even when localized text needs extra lines.
        expect(Math.min(card.height, m.dock.top - card.y), lang).toBeGreaterThanOrEqual(44);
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
  await openFoundationGalleries(page);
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
  expect(m.top).toBeGreaterThanOrEqual(0);
  expect(m.top).toBeLessThanOrEqual(8); // the target reaches the top without any space reserved for the preview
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
