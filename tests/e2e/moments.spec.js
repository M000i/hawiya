// Moments and states in the phone examples (phase 8, batch 4: picker/scenes/app-kit.js, picker/js/core/moments.js):
// numbers count from their old value, a badge pops, a ring draws itself once, the rows that stay move to their new
// places, a refused field shakes, a first load shows a skeleton that waits and stays, an empty list has a picture that
// floats and rests. Nothing of it moves without motion or under reduced motion, and what is said stays the same.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}
// An example with a motion; the preview is set up without motion, then «reduce motion» is what the test says.
async function open(page, scene, { motion = 'motion-soft', reduced = 'no-preference' } = {}) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('mobile-app');
  await page.locator(`[data-preview-scene="${scene}"]`).click();
  await page.locator('[data-preview-lang="ar"]').click();
  await page.emulateMedia({ reducedMotion: reduced });
  await page.evaluate(async (t) => {
    await window.Hawiya.library.load('motion');
    window.Hawiya.state.change((c) => (c.selections.motion = { template: t }), ['motion']);
  }, motion);
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
// Does something, and returns every different value a part of the example had in the time after it (frame by frame).
const during = (page, act, css, read, ms) =>
  page.evaluate(
    ([act, css, read, ms]) =>
      new Promise((done) => {
        const root = document.getElementById('preview').shadowRoot;
        const f = new Function('n', 'return ' + read);
        const seen = [];
        const look = () => {
          const n = root.querySelector(css);
          const v = n ? f(n) : null;
          if (v !== null && v !== seen[seen.length - 1]) seen.push(v);
        };
        look();
        root.querySelector(`[data-k="${act}"]`).click();
        const t0 = performance.now();
        // From the next frame on: what a drawing sets up before it is painted is not seen by anyone.
        const step = () => {
          look();
          if (performance.now() - t0 < ms) window.requestAnimationFrame(step);
          else done(seen);
        };
        window.requestAnimationFrame(step);
      }),
    [act, css, read, ms]
  );
const number = (s) => Number(s.replace(/[^\d.]/g, ''));

test('delivery: the count pops and the amount counts from its old value; at once without motion', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'delivery');
  await k(page, 'near-4').click();
  // The menu's skeleton says it is loading, then gives its place to the dishes.
  await expect(scene(page, '.app-skel')).toHaveAttribute('role', 'status');
  await expect(k(page, 'add-4-0')).toBeVisible();
  await expect(scene(page, '.app-skel')).toHaveCount(0);
  await k(page, 'add-4-0').click();
  const amount = scene(page, '.dl-cartbar .app-count');
  await expect(amount).toHaveText(/14/);
  const seen = (await during(page, 'add-4-0', '.dl-cartbar .app-count', 'n.textContent', 1100)).map(number);
  expect(seen[0]).toBe(14);
  expect(seen[seen.length - 1]).toBe(28);
  expect(seen.length).toBeGreaterThan(4);
  // It only goes up: no jump past the value, no way back.
  expect([...seen].sort((a, b) => a - b)).toEqual(seen);
  const sizes = await during(page, 'add-4-0', '.dl-cartbar-count', 'getComputedStyle(n).scale', 700);
  expect(sizes.some((s) => parseFloat(s) > 1.1)).toBe(true);
  expect(errors).toEqual([]);
});

test('delivery: the check of a sent order draws itself once', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'delivery');
  await k(page, 'near-4').click();
  await k(page, 'add-4-0').click();
  await k(page, 'add-4-1').click();
  if (await k(page, 'dish-add').count()) await k(page, 'dish-add').click();
  await k(page, 'cartbar').click();
  await expect(k(page, 'place')).toBeVisible();
  const seen = await during(page, 'place', '.dl-steps .dl-step-icon > *', 'getComputedStyle(n).clipPath', 1500);
  const cut = seen.filter((c) => /inset/.test(c)).map((c) => parseFloat(c.split(' ')[1]));
  expect(cut.length).toBeGreaterThan(4);
  // From nothing to all of it, never back.
  expect([...cut].sort((a, b) => b - a)).toEqual(cut);
  expect(seen[seen.length - 1]).toBe('none');
  expect(errors).toEqual([]);
});

test('without motion, and under reduced motion, a number is at its value and nothing pops', async ({ page }) => {
  for (const how of [{ motion: 'motion-none' }, { reduced: 'reduce' }]) {
    await open(page, 'delivery', how);
    await k(page, 'near-4').click();
    await k(page, 'add-4-0').click();
    const seen = (await during(page, 'add-4-0', '.dl-cartbar .app-count', 'n.textContent', 400)).map(number);
    expect(seen).toEqual([14, 28]);
    const sizes = await during(page, 'add-4-0', '.dl-cartbar-count', 'getComputedStyle(n).scale', 300);
    expect(sizes).toEqual(['none']);
  }
});

test('wallet: the first load waits, stays and is not shown again; the empty search floats twice, then rests', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'wallet');
  const seen = await during(
    page,
    'tab-2',
    '.app-skel',
    'getComputedStyle(n).visibility + " " + n.querySelectorAll(".app-skel-row").length',
    1200
  );
  expect(seen).toEqual(['hidden 6', 'visible 6']);
  await expect(scene(page, '.app-skel')).toHaveCount(0);
  await k(page, 'tab-0').click();
  await k(page, 'tab-2').click();
  await expect(scene(page, '.app-skel')).toHaveCount(0);
  await k(page, 'a-q').fill('zzz');
  const pic = scene(page, '.app-empty-icon');
  await expect(pic).toBeVisible();
  await expect(pic).toHaveAttribute('aria-hidden', 'true');
  const time = await pic.evaluate((n) => n.getAnimations().map((a) => a.effect.getComputedTiming().activeDuration));
  expect(time).toEqual([4800]);
  expect(errors).toEqual([]);
});

test('wallet: after a top-up the balance counts from the old amount to the new one', async ({ page }) => {
  await open(page, 'wallet');
  const before = number(await scene(page, '.wl-balance').innerText());
  await k(page, 'act-topup').click();
  await k(page, 'tp-amt-1').click();
  const seen = (await during(page, 'tp-go', '.wl-balance', 'n.textContent', 4500)).map(number);
  expect(seen[0]).toBe(before);
  expect(seen.length).toBeGreaterThan(4);
  expect(seen[seen.length - 1]).toBeGreaterThan(before);
  expect(Math.max(...seen)).toBe(seen[seen.length - 1]);
});

test('tasks: a refused title shakes on every press; the rows that stay move up; a finished day is praised', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'mobile');
  await k(page, 'tab-1').click();
  await k(page, 'add').click();
  for (let i = 0; i < 2; i++) {
    const seen = await during(page, 'draft-save', '.mb-one', 'parseFloat(getComputedStyle(n).translate) || 0', 600);
    expect(Math.min(...seen)).toBeLessThan(-3);
    expect(Math.max(...seen)).toBeGreaterThan(3);
    expect(Math.abs(seen[seen.length - 1])).toBeLessThan(0.5);
  }
  await expect(k(page, 'draft-title')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(k(page, 'draft-title')).toHaveCount(0);
  const ticks = page.locator('#preview .mb-page:not(.mb-leave) .mb-tasks [data-k^="tick-"]');
  const first = await ticks.first().getAttribute('data-k');
  const moved = await during(
    page,
    first,
    '.mb-page:not(.mb-leave) .mb-tasks > li',
    'getComputedStyle(n).translate',
    500
  );
  expect(moved.length).toBeGreaterThan(4);
  while (await ticks.count()) {
    const n = await ticks.count();
    await ticks.first().click();
    await expect(ticks).toHaveCount(n - 1);
  }
  await expect(scene(page, '.mb-page:not(.mb-leave) .app-empty-icon')).toBeVisible();
  expect(errors).toEqual([]);
});

test('travel: a new order moves the flights that stay to their new places', async ({ page }) => {
  await open(page, 'travel');
  await k(page, 'search-go').click();
  await expect(scene(page, '.app-skel')).toHaveCount(1);
  await expect(scene(page, '.tv-cards > *').first()).toBeVisible();
  const moved = await during(page, 'sort-1', '.tv-cards > *', 'getComputedStyle(n).translate', 700);
  expect(moved.length).toBeGreaterThan(4);
  await expect(scene(page, '.tv-cards')).toHaveAttribute('data-kept', 'true');
});
