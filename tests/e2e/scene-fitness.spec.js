// The health and fitness example is an iPhone app that works (owner's requests, 2026-11-30: five examples per project
// type, «the phone close to an iPhone in shape … an experience close to 100%»; picker/scenes/fitness.js on the device
// kit, picker/scenes/devices.js): the frame on a wide preview and none on a phone; the tab bar; Today's activity rings
// with their values, a week whose days show their numbers, water glasses that fill (the goal reached says so in a
// banner) and a heart-rate line that moves while it reads; a workout started, timed, paused, locked and ended after an
// alert into its summary, then shared; the sleep schedule's steppers; the trends' week and month; goals with steppers
// inside their limits; devices; signing out and back in. Both languages, the open states fit a phone, no errors.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const fitness = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/fitness.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.fitness;
})();
const AR = fitness.text.ar;
const EN = fitness.text.en;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text())) {
      errors.push(m.text());
    }
  });
  return errors;
}
// Opened like a user: the project type first, then its example (the transitions are quick without motion).
async function open(page, width = 1440, height = 900, motion = 'reduce') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('mobile-app');
  await page.locator('[data-preview-scene="fitness"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
// The page on screen (with motion, the page that leaves is still drawn under it for a moment).
const cur = (page, css) => page.locator(`#preview .ft-page:not(.ft-leave) ${css}`);
const large = (page) => cur(page, '.ios-large');
// A sheet: iOS's, or Material's bottom sheet (the app shell's platform).
const sheetOf = (page) => scene(page, ':is(.ios-sheet, .md-sheet)[role="dialog"]');
// The identity's app shell (add-ons batch 6): a preset of «شكل تطبيق الجوال» (its templates load on demand).
async function useShell(page, shell) {
  const ok = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('mobile-shell');
    return window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: s }), ['mobile-shell']);
  }, shell);
  expect(ok).toBe(true);
}
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const clock = (page) => cur(page, '.ft-clock').textContent();
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      worst = Math.max(worst, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth)
    };
  });
const box = (page, css) =>
  page.evaluate((sel) => {
    const n = document.getElementById('preview').shadowRoot.querySelector(sel);
    const r = n.getBoundingClientRect();
    const cs = getComputedStyle(n);
    return { width: r.width, height: r.height, display: cs.display, radius: cs.borderTopLeftRadius };
  }, css);

test('the first state: Today in one iPhone, three rings with their values, the identity card and button', async ({
  page
}) => {
  const s = fitness.start();
  expect([s.tab, s.stack.length, s.sheet, s.alert, s.session, s.day, s.water]).toEqual([0, 0, null, null, null, 6, 5]);
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(scene(page, '.dv-phone .ios-screen')).toHaveCount(1);
  await expect(large(page)).toHaveText(AR.today.title);
  // The tab bar: five tabs, Today chosen.
  await expect(scene(page, '.ios-tabbar .ios-tab')).toHaveCount(5);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'tab-0')).toHaveAccessibleName(AR.tabs[0]);
  // The rings: three arcs drawn in SVG with their values (312/600, 22/30, 5/12), the legend says the same.
  const arcs = cur(page, '.ft-rings-big .ft-arc');
  await expect(arcs).toHaveCount(3);
  expect(await arcs.evaluateAll((ns) => ns.map((n) => n.getAttribute('data-value')))).toEqual(['52', '73', '42']);
  await expect(cur(page, '.ft-legend > li')).toHaveText([
    AR.rings[0] + '312/600 ' + AR.ringUnits[0],
    AR.rings[1] + '22/30 ' + AR.ringUnits[1],
    AR.rings[2] + '5/12 ' + AR.ringUnits[2]
  ]);
  // Seven days, each with its own small rings; today is chosen.
  await expect(cur(page, '.ft-week .ft-day')).toHaveCount(7);
  await expect(cur(page, '.ft-day .ft-rings')).toHaveCount(7);
  await expect(k(page, 'day-6')).toHaveAttribute('aria-pressed', 'true');
  // The coaching card is the identity's card, with the identity's button in it (the button's own colors).
  await expect(cur(page, '.ft-coach.hw-card .hw-card-title')).toHaveText(
    AR.today.coach[0][0].replace('{t}', AR.m.replace('{m}', '8'))
  );
  const colors = await page.evaluate(() => {
    const b = document.getElementById('preview').shadowRoot.querySelector('.hw-btn');
    return [getComputedStyle(b).backgroundColor, getComputedStyle(b.firstElementChild).color];
  });
  expect(colors[0]).not.toBe(colors[1]);
  expect(errors).toEqual([]);
});

test('the frame: an iPhone on a wide preview, larger in full screen; on a 375 page the screen fills the window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const part of ['.dv-phone', '.dv-island', '.dv-status', '.dv-home'])
    await expect(scene(page, part)).toBeVisible();
  await expect(scene(page, '.dv-key')).toHaveCount(4);
  const small = await box(page, '.dv-phone');
  expect(parseFloat(small.radius)).toBeGreaterThan(20);
  // Since the preview got wider and taller (0ef5dcc, «Expand the desktop preview»), the phone is already large in the
  // page, so full screen no longer makes it 1.4× taller. The promise stays: full screen gives the stage more height,
  // and the phone, sized by that height, grows with it.
  const room = () => page.locator('#stage-window').evaluate((w) => w.clientHeight);
  const before = await room();
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).toHaveClass(/is-full/);
  await expect.poll(room).toBeGreaterThan(before);
  const grown = (await room()) - before;
  await expect.poll(async () => (await box(page, '.dv-phone')).height).toBeGreaterThan(small.height + grown * 0.9);
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).not.toHaveClass(/is-full/);
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(async () => (await box(page, '.dv-island')).display).toBe('none');
  await expect(scene(page, '.dv-key').first()).toBeHidden();
  expect((await box(page, '.dv-phone')).radius).toBe('0px');
  const glass = await box(page, '.dv-glass');
  const win = await page.locator('#stage-window').evaluate((w) => ({ width: w.clientWidth, height: w.clientHeight }));
  expect(Math.abs(glass.width - win.width)).toBeLessThanOrEqual(1);
  expect(glass.height).toBeGreaterThanOrEqual(win.height - 1);
  await expect(scene(page, '.ios-tabbar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Today: a day shows its numbers; the heart line moves while it reads; glasses fill and the water goal says so', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const steps = cur(page, '[data-metric="steps"]');
  await expect(steps).toContainText('5,840');
  await k(page, 'day-3').click();
  await expect(k(page, 'day-3')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'day-6')).toHaveAttribute('aria-pressed', 'false');
  await expect(steps).toContainText('11,870');
  await expect(cur(page, '.ft-section h3').first()).toHaveText(
    AR.today.activity[1].replace('{day}', AR.date.replace('{day}', AR.days[3]).replace('{n}', '27'))
  );
  // Thursday closed all three rings: full arcs, and the legend says so.
  await expect(cur(page, '.ft-legend > li[data-closed]')).toHaveCount(3);
  expect(await cur(page, '.ft-rings-big .ft-arc').first().getAttribute('stroke-dashoffset')).toBe('0.00');
  await k(page, 'day-6').click();
  await expect(steps).toContainText('5,840');

  // The heart rate: with reduced motion the live reading waits for its key; then the line itself moves, in place.
  const live = k(page, 'hr-live');
  await expect(live).toHaveAccessibleName(AR.today.live[1]);
  await live.click();
  await expect(live).toHaveAccessibleName(AR.today.live[0]);
  await expect(cur(page, '.ft-status')).toContainText(AR.today.linked.split('{name}')[0].trim());
  const line = cur(page, '[data-live="line"]');
  const first = await line.getAttribute('d');
  await expect.poll(() => line.getAttribute('d'), { timeout: 4000 }).not.toBe(first);
  // The same node moved: nothing was drawn again.
  await line.evaluate((n) => (n.dataset.mark = 'kept'));
  await page.waitForTimeout(1000);
  await expect(line).toHaveAttribute('data-mark', 'kept');
  await live.click();
  await expect(live).toHaveAccessibleName(AR.today.live[1]);
  const still = await line.getAttribute('d');
  await page.waitForTimeout(1200);
  expect(await line.getAttribute('d')).toBe(still);
  // Water: 5 of 8; a tap on an empty glass fills up to it; the eighth reaches the goal: a banner says so.
  const count = cur(page, '.ft-water [data-water]');
  await expect(count).toHaveAttribute('data-water', '5');
  await k(page, 'glass-5').click();
  await expect(count).toHaveAttribute('data-water', '6');
  await expect(k(page, 'glass-5')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'glass-5')).toHaveAccessibleName(AR.today.glass.replace('{n}', '6').replace('{g}', '8'));
  await k(page, 'water-add').click();
  await expect(scene(page, '.ios-banner')).toHaveCount(0);
  await k(page, 'glass-7').click();
  await expect(count).toHaveAttribute('data-water', '8');
  const banner = scene(page, '.ios-banner');
  await expect(banner).toHaveAttribute('role', 'status');
  await expect(banner).toContainText(AR.banner.water[0]);
  // Past the goal one more glass waits (dashed); a tap on the last full one empties it.
  await expect(k(page, 'glass-8')).toHaveAttribute('data-extra', 'true');
  await k(page, 'glass-7').click();
  await expect(count).toHaveAttribute('data-water', '7');
  await k(page, 'water-remove').click();
  await expect(count).toHaveAttribute('data-water', '6');

  expect(errors).toEqual([]);
});

test('a workout: its goal screen, the live session ticks, pauses, locks, ends after an alert into its summary', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  await expect(large(page)).toHaveText(AR.workouts.title);
  // The categories filter the workouts.
  await k(page, 'cat-5').click();
  await expect(k(page, 'cat-5')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.ft-wrow > .ios-cell')).toHaveCount(2);
  await k(page, 'cat-0').click();
  await expect(cur(page, '.ft-wrow > .ios-cell')).toHaveCount(10);
  // A row pushes its goal screen: a back key, the distance goal with a stepper.
  await k(page, 'w-0').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.workouts.list[0][0]);
  expect(await focused(page)).toBe('back');
  await k(page, 'goal-2').click();
  await expect(k(page, 'goal-2')).toHaveAttribute('aria-checked', 'true');
  await expect(cur(page, '[data-amount]')).toHaveAttribute('data-amount', '5');
  await k(page, 'amount-more').click();
  await expect(cur(page, '[data-amount]')).toHaveAttribute('data-amount', '5.5');
  // Start: the live session covers the tabs; its clock ticks.
  await k(page, 'setup-start').click();
  await expect(scene(page, '.ft-live')).toHaveCount(1);
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  expect(await focused(page)).toBe('live-pause');
  await expect(cur(page, '.ft-clock')).toHaveAttribute('role', 'timer');
  const t0 = await clock(page);
  await expect.poll(() => clock(page), { timeout: 4000 }).not.toBe(t0);
  await expect(cur(page, '.ft-pill')).toHaveText(AR.live.running);
  await expect(cur(page, '[data-live="km"]')).toBeVisible();
  await expect(cur(page, '.ft-goal .ft-progress')).toHaveCount(1);
  // Pause: the clock stops; resume: it goes on.
  await k(page, 'live-pause').click();
  await expect(k(page, 'live-pause')).toHaveAccessibleName(AR.live.resume);
  await expect(cur(page, '.ft-pill')).toHaveText(AR.live.paused);
  const held = await clock(page);
  await page.waitForTimeout(1300);
  expect(await clock(page)).toBe(held);
  await k(page, 'live-pause').click();
  await expect(k(page, 'live-pause')).toHaveAccessibleName(AR.live.pause);
  await expect.poll(() => clock(page), { timeout: 4000 }).not.toBe(held);
  // The lock: the keys stop answering until it is undone.
  await k(page, 'live-lock').click();
  await expect(k(page, 'live-end')).toBeDisabled();
  await expect(k(page, 'live-pause')).toBeDisabled();
  expect(await focused(page)).toBe('live-unlock');
  await k(page, 'live-unlock').click();
  await expect(k(page, 'live-end')).toBeEnabled();
  expect(await focused(page)).toBe('live-lock');
  // End: an iOS alert first; «Keep going» gives the focus back; «End» opens the summary.
  await k(page, 'live-end').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert).toHaveAttribute('role', 'alertdialog');
  await expect(alert.locator('h3')).toHaveText(AR.live.endAlert[0]);
  expect(await focused(page)).toBe('end-cancel');
  await k(page, 'end-cancel').click();
  await expect(alert).toHaveCount(0);
  expect(await focused(page)).toBe('live-end');
  await k(page, 'live-end').click();
  await k(page, 'end-confirm').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.summary.title);
  await expect(cur(page, '.ft-sum-head h2')).toHaveText(AR.workouts.list[0][0]);
  await expect(cur(page, '.ft-map .ft-route')).toHaveCount(1);
  await expect(cur(page, '[data-stat="0"]')).not.toHaveText('00:00');
  await expect(cur(page, '.ft-splits > li')).toHaveCount(1);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.saved[0]);
  await expect(scene(page, '.ios-tabbar')).toBeVisible();
  expect(await focused(page)).toBe('sum-done');
  // Share: a sheet with a grabber, the focus inside; a target sends it and says so.
  await k(page, 'sum-share').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet).toHaveAttribute('aria-modal', 'true');
  await expect(sheet.locator('.ios-grabber')).toBeVisible();
  expect(await focused(page)).toBe('share-close');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('sum-share');
  await k(page, 'sum-share').click();
  await k(page, 'target-0').click();
  await expect(sheet).toHaveCount(0);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.sent[0]);
  // Done: back to the workouts, the new one first in the recent list.
  await k(page, 'sum-done').click();
  await expect(large(page)).toHaveText(AR.workouts.title);
  expect(await focused(page)).toBe('rec-100');
  // A recent workout pushes its own summary, with a back key.
  await k(page, 'rec-4').click();
  await expect(cur(page, '.ft-sum-head h2')).toHaveText(AR.workouts.list[4][0]);
  await expect(cur(page, '.ft-splits > li')).toHaveCount(10);
  await k(page, 'back').click();
  expect(await focused(page)).toBe('rec-4');
  expect(errors).toEqual([]);
});

test('Sleep: the stages, the schedule by a quarter hour inside its limits, the switches', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-2').click();
  await expect(large(page)).toHaveText(AR.sleep.title);
  await expect(cur(page, '.ft-stages .ft-st')).toHaveCount(15);
  await k(page, 'stage-3').click();
  await expect(k(page, 'stage-3')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.ft-stages')).toHaveAttribute('data-pick', '3');
  await expect(cur(page, '.ft-st[data-on]')).toHaveCount(3);
  const bed = cur(page, '[data-time="bed"]');
  const plan = cur(page, '[data-plan]');
  await expect(bed).toHaveText('11:00 ' + AR.ampm[1]);
  await expect(plan).toHaveAttribute('data-plan', '450');
  await k(page, 'bed-more').click();
  await expect(bed).toHaveText('11:15 ' + AR.ampm[1]);
  await expect(plan).toHaveAttribute('data-plan', '435');
  await expect(k(page, 'sleep-wind')).toHaveAccessibleName(AR.sleep.wind);
  await expect(cur(page, '#ft-l-sleep-wind + .ios-cell-sub')).toContainText('10:45');
  await k(page, 'bed-less').click();
  // Wake-up stops at 10 am: its «+» turns off and the focus moves to «−».
  for (let i = 0; i < 14; i++) await k(page, 'wake-more').click();
  await expect(cur(page, '[data-time="wake"]')).toHaveText('10:00 ' + AR.ampm[0]);
  await expect(k(page, 'wake-more')).toBeDisabled();
  expect(await focused(page)).toBe('wake-less');
  await k(page, 'wake-less').click();
  await expect(k(page, 'wake-more')).toBeEnabled();
  // A short plan warns.
  for (let i = 0; i < 17; i++) await k(page, 'wake-less').click();
  await expect(plan).toHaveAttribute('data-plan', '390');
  await expect(cur(page, '.ft-warn')).toHaveText(AR.sleep.short);
  await k(page, 'sleep-wind').click();
  await expect(k(page, 'sleep-wind')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'sleep-alarm').click();
  await expect(k(page, 'sleep-alarm')).toHaveAttribute('aria-checked', 'false');
  expect(errors).toEqual([]);
});

test('Trends: week and month change the chart, the measure changes the numbers, a bar tells its day; a badge sheet', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-3').click();
  await expect(large(page)).toHaveText(AR.trends.title);
  const bars = cur(page, '.ft-trend .ft-bar');
  const value = cur(page, '[data-trend="value"]');
  await expect(bars).toHaveCount(7);
  await expect(value).toContainText('8,687');
  await k(page, 'tseg-1').click();
  await expect(k(page, 'tseg-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(bars).toHaveCount(30);
  await expect(cur(page, '.ft-trend')).toHaveAttribute('data-n', '30');
  const month = await value.textContent();
  await k(page, 'metric-1').click();
  await expect(k(page, 'metric-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(value).not.toHaveText(month);
  await expect(value).toContainText(AR.trends.units[1]);
  await k(page, 'tseg-0').click();
  await expect(bars).toHaveCount(7);
  // A bar: its day and its number; again, the average.
  await k(page, 'bar-3').click();
  await expect(k(page, 'bar-3')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.ft-trend-head .ft-sub').first()).toHaveText(
    AR.date.replace('{day}', AR.days[3]).replace('{n}', '27')
  );
  await expect(value).toContainText('655');
  await k(page, 'bar-3').click();
  await expect(cur(page, '.ft-trend-head .ft-sub').first()).toHaveText(AR.trends.avg);
  // Achievements: a tap opens a sheet; Esc closes it and the focus comes back.
  await expect(cur(page, '.ft-badges .ft-badge')).toHaveCount(6);
  await k(page, 'badge-5').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet.locator('#ft-sheet-title')).toHaveText(AR.trends.badges);
  await expect(sheet.locator('.ft-badge-big h3')).toHaveText(AR.trends.list[5][0]);
  await expect(sheet.locator('.ft-progress')).toHaveAttribute('aria-valuenow', '62');
  expect(await focused(page)).toBe('sheet-close');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('badge-5');
  await k(page, 'badge-0').click();
  await expect(sheet.locator('.ft-badge-big h3')).toHaveText(AR.trends.list[0][0].replace('{n}', '5'));
  await k(page, 'sheet-close').click();
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Profile: goal steppers stop at their limits and the rings follow; units; devices; signing out and back in', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'me').click();
  await expect(large(page)).toHaveText(AR.profile.title);
  expect(await focused(page)).toBe('tab-4');
  // Stand: 12 up to 16 and no further (the focus moves to «−»), then down to 6.
  const stand = cur(page, '[data-goal="stand"]');
  for (let i = 0; i < 4; i++) await k(page, 'goal-stand-more').click();
  await expect(stand).toHaveText('16 ' + AR.profile.goalUnits[2]);
  await expect(k(page, 'goal-stand-more')).toBeDisabled();
  expect(await focused(page)).toBe('goal-stand-less');
  for (let i = 0; i < 10; i++) await k(page, 'goal-stand-less').click();
  await expect(stand).toHaveText('6 ' + AR.profile.goalUnits[2]);
  await expect(k(page, 'goal-stand-less')).toBeDisabled();
  await expect(k(page, 'goal-stand-more')).toBeEnabled();
  await expect(k(page, 'goal-stand-more')).toHaveAccessibleName(AR.more.replace('{name}', AR.profile.goalNames[2]));
  // A lower exercise goal closes today's ring: a banner says so.
  await k(page, 'goal-ex-less').click();
  await expect(scene(page, '.ios-banner')).toHaveCount(0);
  await k(page, 'goal-ex-less').click();
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.ring[0].replace('{name}', AR.rings[1]));
  // Miles: Today's distance follows.
  await k(page, 'unit-1').click();
  await expect(k(page, 'unit-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'tab-0').click();
  await expect(cur(page, '[data-metric="distance"]')).toHaveText('2.5 ' + AR.units[1]);
  await expect(cur(page, '.ft-legend > li').nth(1)).toContainText('22/20');
  await expect(cur(page, '.ft-legend > li[data-closed]')).toHaveCount(1);
  // Devices: the band connects; the watch's own screen syncs and disconnects after an alert.
  await k(page, 'tab-4').click();
  await k(page, 'device-1').click();
  await expect(k(page, 'device-1')).toHaveAttribute('aria-busy', 'true');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.connected[0]);
  await expect(k(page, 'device-1')).not.toHaveAttribute('aria-busy', 'true');
  await expect(k(page, 'device-1').locator('.ios-chev')).toHaveCount(1);
  await k(page, 'device-0').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.device.names[0].replace('{n}', '2'));
  await k(page, 'dev-sync').click();
  await expect(k(page, 'dev-sync')).toHaveAttribute('aria-busy', 'true');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.synced[0]);
  await expect(cur(page, '[data-sync]')).toHaveText(AR.device.ago[0]);
  await k(page, 'dev-forget').click();
  await expect(scene(page, '.ios-alert')).toHaveAttribute('role', 'alertdialog');
  expect(await focused(page)).toBe('forget-cancel');
  await k(page, 'forget-confirm').click();
  await expect(large(page)).toHaveText(AR.profile.title);
  expect(await focused(page)).toBe('device-0');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.disconnected[0]);
  // Without the watch, Today asks to connect it instead of reading the heart.
  await k(page, 'tab-0').click();
  await expect(k(page, 'hr-live')).toHaveCount(0);
  await expect(k(page, 'hr-connect')).toBeVisible();
  // Sign out after an alert: the sign-in screen in the same phone; signing in brings Today back.
  await k(page, 'tab-4').click();
  await k(page, 'sign-out').click();
  await expect(scene(page, '.ios-alert h3')).toHaveText(AR.profile.outAlert[0]);
  expect(await focused(page)).toBe('out-cancel');
  await k(page, 'out-confirm').click();
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(cur(page, '.ft-signin-body h2')).toHaveText(AR.signin[0]);
  expect(await focused(page)).toBe('sign-in');
  await k(page, 'sign-in').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.welcome[0]);
  expect(await focused(page)).toBe('tab-0');
  expect(errors).toEqual([]);
});

test('motion: the rings fill and the heart reads at once; with reduced motion nothing moves until asked', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'no-preference');
  const arc = cur(page, '.ft-rings-big .ft-arc').first();
  const motion = () => arc.evaluate((n) => getComputedStyle(n).animationName);
  await expect(k(page, 'hr-live')).toHaveAccessibleName(AR.today.live[0]);
  // Today opened again, or another day: the rings fill to their values; a mere redraw does not play it again.
  await k(page, 'tab-1').click();
  await k(page, 'tab-0').click();
  expect(await motion()).toBe('ft-ring');
  await k(page, 'glass-5').click();
  expect(await motion()).toBe('none');
  await k(page, 'day-2').click();
  expect(await motion()).toBe('ft-ring');
  // With reduced motion: no filling, and the live reading waits for its key.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.Hawiya.preview.reset('fitness'));
  await k(page, 'tab-1').click();
  await k(page, 'tab-0').click();
  expect(await motion()).toBe('none');
  await expect(k(page, 'hr-live')).toHaveAccessibleName(AR.today.live[1]);
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'glass-5').click();
  await k(page, 'tab-2').click();
  await k(page, 'stage-1').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'stage-1')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(large(page)).toHaveText(EN.sleep.title);
  await expect(k(page, 'stage-1')).toContainText(EN.sleep.stages[1]);
  await expect(k(page, 'tab-2')).toHaveAccessibleName(EN.tabs[2]);
  await k(page, 'tab-0').click();
  await expect(large(page)).toHaveText(EN.today.title);
  await expect(cur(page, '.ft-water [data-water]')).toHaveAttribute('data-water', '6');
  await expect(cur(page, '.ft-legend > li').first()).toHaveText(EN.rings[0] + '312/600 ' + EN.ringUnits[0]);
  await k(page, 'tab-1').click();
  await k(page, 'go-8').click();
  await expect(cur(page, '.ft-live-name strong')).toHaveText(EN.workouts.list[8][0]);
  await expect(k(page, 'live-end')).toHaveAccessibleName(EN.live.end);
  expect(errors).toEqual([]);
});

for (const shell of [null, 'shell-android', 'shell-unified'])
  test(`at phone width the open states fit, in both languages${shell ? ': ' + shell : ''}`, async ({ page }) => {
    test.setTimeout(120000);
    await open(page, 375, 800);
    if (shell) await useShell(page, shell);
    const seen = [];
    const note = async (lang, name) => seen.push([lang, name, await fits(page)]);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('fitness'));
      await note(lang, 'today');
      await k(page, 'day-3').click();
      await note(lang, 'a day');
      await k(page, 'day-6').click();
      for (let i = 0; i < 3; i++) await k(page, 'water-add').click();
      await expect(scene(page, ':is(.ios-banner, .md-snackbar)')).toBeVisible();
      await note(lang, 'water goal');
      await k(page, 'hr-live').click();
      await note(lang, 'heart live');
      await k(page, 'tab-1').click();
      await note(lang, 'workouts');
      await k(page, 'w-0').click();
      await k(page, 'goal-2').click();
      await note(lang, 'goal screen');
      await k(page, 'setup-start').click();
      await note(lang, 'live');
      await k(page, 'live-lock').click();
      await note(lang, 'locked');
      await k(page, 'live-unlock').click();
      await k(page, 'live-end').click();
      await note(lang, 'end alert');
      await k(page, 'end-confirm').click();
      await note(lang, 'summary');
      await k(page, 'sum-share').click();
      await note(lang, 'share');
      await page.keyboard.press('Escape');
      await k(page, 'sum-done').click();
      await k(page, 'rec-4').click();
      await note(lang, 'ride summary');
      await k(page, 'tab-1').click();
      await k(page, 'go-6').click();
      await note(lang, 'strength live');
      await k(page, 'live-end').click();
      await k(page, 'end-confirm').click();
      await note(lang, 'strength summary');
      await k(page, 'tab-2').click();
      await k(page, 'stage-1').click();
      await note(lang, 'sleep');
      await k(page, 'tab-3').click();
      await k(page, 'tseg-1').click();
      await k(page, 'bar-12').click();
      await note(lang, 'month');
      await k(page, 'badge-3').click();
      await note(lang, 'badge');
      await page.keyboard.press('Escape');
      await k(page, 'tab-4').click();
      await note(lang, 'profile');
      await k(page, 'device-0').click();
      await note(lang, 'device');
      await k(page, 'back').click();
      await k(page, 'sign-out').click();
      await note(lang, 'sign-out alert');
      await k(page, 'out-confirm').click();
      await note(lang, 'sign in');
    }
    expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
  });

// Add-ons batch 6, part C: the example follows the identity's app shell («شكل تطبيق الجوال»).
test('on Android: a Material 3 fitness app, its top app bar, navigation bar, floating key, chips, sheets, a dialog', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-android');
  await expect(scene(page, '.dv-phone.dv-droid .md-screen.ft-screen')).toHaveCount(1);
  await expect(scene(page, '.ios-screen, .ios-tabbar, .ios-nav, .ios-sheet')).toHaveCount(0);
  await expect(scene(page, '.md-navbar .md-nav-item')).toHaveCount(5);
  await expect(scene(page, '.md-navbar [aria-current="page"]')).toHaveAttribute('data-k', 'tab-0');
  // The shell's header is inline: Today's title in the top app bar.
  await expect(cur(page, '.md-topbar h1')).toHaveText(AR.today.title);
  await expect(cur(page, '.ios-large, .md-large-title')).toHaveCount(0);
  // The floating key starts a workout: its goal screen, a Material back key, no floating key over it.
  await expect(k(page, 'fab-start')).toHaveClass(/md-fab/);
  await expect(k(page, 'fab-start')).toHaveAccessibleName(AR.workouts.start);
  await k(page, 'fab-start').click();
  await expect(cur(page, '.md-topbar h1')).toHaveText(AR.workouts.list[0][0]);
  await expect(k(page, 'back')).toHaveClass(/md-icon-btn/);
  await expect(k(page, 'fab-start')).toHaveCount(0);
  await expect(scene(page, '.md-switch .md-switch-thumb').first()).toBeVisible();
  await k(page, 'back').click();
  // The categories are Material's filter chips.
  await k(page, 'tab-1').click();
  await expect(k(page, 'cat-5')).toHaveClass(/md-chip/);
  await k(page, 'cat-5').click();
  await expect(k(page, 'cat-5')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.ft-wrow > .md-item')).toHaveCount(2);
  await k(page, 'cat-0').click();
  // Ending a workout asks in a Material dialog; saving it says so in a snackbar.
  await k(page, 'go-0').click();
  await k(page, 'live-end').click();
  const dialog = scene(page, '.md-dialog');
  await expect(dialog).toHaveAttribute('role', 'alertdialog');
  await expect(dialog.locator('.md-text-btn')).toHaveCount(2);
  expect(await focused(page)).toBe('end-cancel');
  await k(page, 'end-confirm').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '.md-snackbar')).toContainText(AR.banner.saved[0]);
  // The share sheet is a half bottom sheet with its handle; Esc closes it and the focus goes back.
  await k(page, 'sum-share').click();
  await expect(sheetOf(page)).toHaveAttribute('data-kind', 'half');
  await expect(sheetOf(page).locator('.md-handle')).toHaveCount(1);
  expect(await focused(page)).toBe('share-close');
  await page.keyboard.press('Escape');
  await expect(sheetOf(page)).toHaveCount(0);
  expect(await focused(page)).toBe('sum-share');
  expect(errors).toEqual([]);
});

test('the unified look: the identity’s own shapes in the iPhone, a centered header, card sheets', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-unified');
  await expect(scene(page, '.dv-phone:not(.dv-droid) .md-screen.un-screen')).toHaveCount(1);
  await expect(cur(page, '.md-topbar[data-size="center"] h1')).toHaveText(AR.today.title);
  await k(page, 'tab-3').click();
  await expect(cur(page, '.md-topbar[data-size="center"] h1')).toHaveText(AR.trends.title);
  await k(page, 'badge-0').click();
  await expect(sheetOf(page)).toHaveAttribute('data-kind', 'card');
  expect(errors).toEqual([]);
});

test('swipe and refresh follow the app shell: a recent workout’s actions by swipe or «⋯»; a pull or its key syncs', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  // «⋯» on a recent workout: do it again, share it.
  await k(page, 'rec-4-more').click();
  await expect(k(page, 'rec-4-more')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('rec-4-act-0');
  await expect(k(page, 'rec-4-act-0')).toHaveText(AR.workouts.swipe[0]);
  await expect(k(page, 'rec-4-act-1')).toHaveText(AR.workouts.swipe[1]);
  // Share opens its summary's share sheet; Esc gives the focus back to the row's «⋯».
  await k(page, 'rec-4-act-1').click();
  await expect(sheetOf(page)).toHaveAttribute('aria-modal', 'true');
  await expect(sheetOf(page).locator('.ft-card-line strong')).toHaveText(AR.workouts.list[4][0]);
  await page.keyboard.press('Escape');
  await expect(sheetOf(page)).toHaveCount(0);
  expect(await focused(page)).toBe('rec-4-more');
  await expect(k(page, 'rec-4-more')).toHaveAttribute('aria-expanded', 'false');
  // A swipe toward the start shows the actions too; «Again» starts the same workout at once.
  const row = k(page, 'rec-4');
  await row.scrollIntoViewIfNeeded();
  const b = await row.boundingBox();
  const y = b.y + b.height / 2;
  await page.mouse.move(b.x + 40, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + 40 + i * 25, y);
  await page.mouse.up();
  await expect(k(page, 'rec-4-more')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'rec-4-act-0').click();
  await expect(scene(page, '.ft-live')).toHaveCount(1);
  await expect(cur(page, '.ft-live-name strong')).toHaveText(AR.workouts.list[4][0]);
  await k(page, 'live-end').click();
  await k(page, 'end-confirm').click();
  await k(page, 'sum-done').click();
  // Pulling Today down (or its «Refresh» key) syncs it with the watch.
  await k(page, 'tab-0').click();
  await k(page, 'today-refresh').focus();
  await page.keyboard.press('Enter');
  await expect(cur(page, '[data-scroll="today"]')).toHaveAttribute('data-pull', 'busy');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.synced[0]);
  await expect(cur(page, '[data-scroll="today"]')).toHaveAttribute('data-pull', 'idle');
  await expect(k(page, 'workouts-refresh')).toHaveCount(0);
  await k(page, 'tab-1').click();
  await expect(k(page, 'workouts-refresh')).toHaveCount(1);
  // «بسيط»: no swipe and no refresh; the row still opens its summary.
  await useShell(page, 'shell-simple');
  await expect(k(page, 'rec-4-more')).toHaveCount(0);
  await expect(k(page, 'workouts-refresh')).toHaveCount(0);
  await k(page, 'rec-4').click();
  await expect(cur(page, '.ft-sum-head h2')).toHaveText(AR.workouts.list[4][0]);
  expect(errors).toEqual([]);
});
