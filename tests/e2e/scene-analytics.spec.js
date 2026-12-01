// The web analytics example works like a real analytics product (owner's request, 2026-11-30: five examples per
// project type, «an experience close to 100%»; picker/scenes/analytics.js): the period, the comparison and the
// numbers that pick the chart change what it shows, the chart says its points under the keyboard, a click on a row
// adds a filter every panel follows (and a filter with no visits shows an empty state), the tabs, the pages, the
// calendar, the live count, the tracking code's copy key, goals, invites and the export work; what the user did
// survives a language switch, and every opened state fits a phone's preview in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/analytics.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.analytics.text;
const AR = TEXT.ar;
const EN = TEXT.en;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
async function open(page, lang = 'ar') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('dashboard');
  await page.locator('[data-preview-scene="analytics"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const kpi = (page, i) => k(page, 'kpi-' + i).locator('strong');
const toast = (page) => scene(page).locator('.an-toast');
const fill = (s, map) => s.replace(/\{([a-z]+)\}/g, (all, x) => (x in map ? map[x] : all));
// Nothing stands out of the scene's box, nor makes the scene or the page scroll sideways.
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width) out = Math.max(out, r0.left - r.left, r.right - r0.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });
const number = (text) => Number(text.replace(/[^\d.]/g, ''));

test('the period changes every number and the chart; the interval switch; the comparison draws the previous period dashed; a number picks the chart', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const chart = k(page, 'chart');
  await expect(k(page, 'pop-range')).toContainText(AR.ranges[2]);
  await expect(chart).toHaveAttribute('aria-valuemax', '30');
  const month = await kpi(page, 0).textContent();
  const pagesMonth = await k(page, 'page-0').locator('b').textContent();
  // Today: hours up to now, and every panel follows.
  await k(page, 'pop-range').click();
  await expect(k(page, 'pop-range')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'range-0').click();
  await expect(k(page, 'pop-range')).toContainText(AR.ranges[0]);
  await expect(kpi(page, 0)).not.toHaveText(month);
  await expect(k(page, 'page-0').locator('b')).not.toHaveText(pagesMonth);
  await expect(chart).toHaveAttribute('aria-valuemax', '17');
  await expect(k(page, 'iv-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'iv-1')).toBeDisabled();
  // Seven days, hour by hour.
  await k(page, 'pop-range').click();
  await k(page, 'range-1').click();
  await expect(chart).toHaveAttribute('aria-valuemax', '7');
  await k(page, 'iv-0').click();
  await expect(chart).toHaveAttribute('aria-valuemax', '168');
  // Twelve months, by month or by week.
  await k(page, 'pop-range').click();
  await k(page, 'range-3').click();
  await expect(chart).toHaveAttribute('aria-valuemax', '12');
  await k(page, 'iv-2').click();
  await expect(chart).toHaveAttribute('aria-valuemax', '52');
  await k(page, 'pop-range').click();
  await k(page, 'range-2').click();
  await expect(kpi(page, 0)).toHaveText(month);
  // The comparison: a dashed line and a second key.
  await expect(scene(page).locator('.an-prev')).toHaveCount(0);
  await k(page, 'compare').click();
  await expect(k(page, 'compare')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page).locator('.an-prev')).toHaveCount(1);
  const dash = await scene(page)
    .locator('.an-prev')
    .evaluate((n) => getComputedStyle(n).strokeDasharray);
  expect(dash).not.toBe('none');
  await expect(scene(page).locator('.an-legend > span')).toHaveCount(2);
  // A number picks what the chart shows.
  await k(page, 'kpi-2').click();
  await expect(k(page, 'kpi-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'kpi-0')).toHaveAttribute('aria-pressed', 'false');
  await expect(scene(page).locator('.an-chart h3')).toHaveText(
    fill(AR.chartTitle, { metric: AR.kpis[2], interval: AR.byInterval[1] })
  );
  await expect(scene(page).locator('.an-y > span').first()).toContainText('%');
  expect(errors).toEqual([]);
});

test('the chart says its points under the keyboard and the pointer, with the previous period when comparing', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  const chart = k(page, 'chart');
  const tip = scene(page).locator('.an-tip');
  await expect(tip).toBeHidden();
  await chart.hover();
  await expect(tip).toBeVisible();
  await chart.focus();
  await page.keyboard.press('Home');
  await expect(tip.locator('strong')).toHaveText('Sat, October 31');
  await expect(chart).toHaveAttribute('aria-valuenow', '1');
  await page.keyboard.press('ArrowRight');
  await expect(tip.locator('strong')).toHaveText('Sun, November 1');
  await expect(chart).toHaveAttribute('aria-valuetext', /^Sun, November 1: Visitors \d/);
  await page.keyboard.press('End');
  await expect(chart).toHaveAttribute('aria-valuenow', '30');
  await expect(tip.locator('strong')).toHaveText('Sun, November 29');
  // Esc hides the tooltip, not the example.
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await expect(chart).toBeFocused();
  // Comparing: the tooltip also says the previous period's day.
  await k(page, 'compare').click();
  await chart.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(tip.locator('.an-tip-row').nth(1)).toContainText('Fri, October 2');
  await expect(tip.locator('.an-tip-change')).toContainText(EN.ui.vsPrev);
  // In Arabic the time runs from the right: the left arrow goes forward.
  await page.locator('[data-preview-lang="ar"]').click();
  await k(page, 'chart').focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'chart')).toHaveAttribute('aria-valuenow', '2');
  expect(errors).toEqual([]);
});

test('a click on a row adds a filter every panel follows; chips come off; a filter with no visits shows an empty state', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  const all = await kpi(page, 0).textContent();
  const google = number(await k(page, 'src-google').locator('b').textContent());
  await k(page, 'page-1').click();
  await expect(k(page, 'chip-x-page')).toBeVisible();
  await expect(scene(page).locator('.an-chip').first()).toContainText('/products/sukkari-dates');
  await expect(k(page, 'page-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.an-rows').first().locator('li')).toHaveCount(1);
  const filtered = number(await kpi(page, 0).textContent());
  expect(filtered).toBeGreaterThan(1000);
  expect(filtered).toBeLessThan(number(all) * 1000);
  // Every panel follows: the source rows add up to the filtered visitors, more or less.
  const google2 = number(await k(page, 'src-google').locator('b').textContent());
  expect(google2).toBeLessThan(google);
  // A second filter, from another panel; then «Clear all».
  await k(page, 'src-instagram').click();
  await expect(scene(page).locator('.an-chip')).toHaveCount(2);
  await expect(k(page, 'clear-filters')).toBeVisible();
  await k(page, 'chip-x-page').click();
  await expect(scene(page).locator('.an-chip')).toHaveCount(1);
  await expect(k(page, 'add-filter')).toBeFocused();
  await k(page, 'src-instagram').click();
  await expect(scene(page).locator('.an-chip')).toHaveCount(0);
  await expect(kpi(page, 0)).toHaveText(all);
  // The filter menu, a country from the map's list.
  await k(page, 'add-filter').click();
  await k(page, 'fdim-2').click();
  await k(page, 'fval-country-3').click();
  await expect(scene(page).locator('.an-chip')).toContainText(EN.countries.eg);
  await k(page, 'chip-x-country').click();
  // The store's page filter on the news site: no visits.
  await k(page, 'page-1').click();
  await k(page, 'pop-site').click();
  await k(page, 'site-1').click();
  await expect(k(page, 'pop-site')).toContainText('rewaq.news');
  await expect(scene(page).locator('.an-empty h3')).toHaveText(EN.empty[0]);
  await expect(k(page, 'chart')).toHaveCount(0);
  await k(page, 'empty-clear').click();
  await expect(k(page, 'chart')).toBeVisible();
  // Campaign visitors that came direct: none either.
  await k(page, 'src-direct').click();
  await k(page, 'pop-segment').click();
  await k(page, 'seg-4').click();
  await expect(scene(page).locator('.an-empty')).toBeVisible();
  await k(page, 'chip-x-segment').click();
  await expect(scene(page).locator('.an-empty')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('tabs, a custom period from the calendar, and the export with its progress', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  const firstPage = () => scene(page).locator('.an-rows').first().locator('.an-name').first();
  await expect(firstPage()).toHaveText('/');
  await k(page, 'ptab-1').click();
  await expect(k(page, 'ptab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'page-6')).toBeVisible(); // the White Friday offer brings people in
  await k(page, 'ptab-2').click();
  await expect(k(page, 'page-5')).toBeVisible(); // the checkout is where many leave
  await k(page, 'ptab-0').click();
  await expect(scene(page).locator('.an-rows').first().locator('li')).toHaveCount(6);
  await k(page, 'more-pages').click();
  await expect(scene(page).locator('.an-rows').first().locator('li')).toHaveCount(10);
  await expect(k(page, 'more-pages')).toHaveText(EN.ui.showLess);
  await k(page, 'stab-1').click();
  await expect(scene(page).locator('.an-panel').nth(1)).toContainText(EN.channels.social);
  await k(page, 'dtab-1').click();
  await expect(scene(page).locator('.an-panel').nth(3)).toContainText(EN.browsers.safari);
  await k(page, 'dtab-2').click();
  await expect(scene(page).locator('.an-panel').nth(3)).toContainText(EN.os.android);
  // A custom period: two days in the calendar.
  await k(page, 'pop-range').click();
  await k(page, 'range-4').click();
  await expect(scene(page).locator('.an-cal')).toBeVisible();
  await expect(k(page, 'day-2026-12-1')).toHaveCount(0);
  await expect(k(page, 'day-2026-11-30')).toBeEnabled();
  await k(page, 'day-2026-11-5').click();
  await expect(scene(page).locator('.an-cal-note')).toContainText(EN.ui.pickEnd);
  await k(page, 'day-2026-11-20').click();
  await expect(k(page, 'day-2026-11-12')).toHaveAttribute('data-in', 'true');
  await k(page, 'cal-prev').click();
  await expect(scene(page).locator('.an-cal-head strong')).toHaveText('October 2026');
  await k(page, 'cal-next').click();
  await k(page, 'cal-apply').click();
  await expect(k(page, 'pop-range')).toContainText('November 5 – November 20');
  await expect(k(page, 'chart')).toHaveAttribute('aria-valuemax', '16');
  // Esc closes an open menu and gives the focus back to its key.
  await k(page, 'pop-segment').click();
  await page.keyboard.press('Escape');
  await expect(k(page, 'pop-segment')).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, 'pop-segment')).toBeFocused();
  // The export takes a moment and says where the file is.
  await k(page, 'export').click();
  await expect(toast(page)).toContainText(EN.ui.preparing);
  await expect(k(page, 'export')).toBeDisabled();
  await expect(toast(page)).toContainText('nakhla.sa-2026-11-05_2026-11-20.csv');
  await expect(toast(page)).toContainText(EN.toasts.exported);
  await expect(k(page, 'export')).toBeEnabled();
  expect(errors).toEqual([]);
});

test('realtime counts live, funnels show the drop-off, settings copy the code, add goals and invite', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  // The live count changes in place every few seconds.
  await k(page, 'live').click();
  await expect(k(page, 'nav-realtime')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page).locator('.an-head h2')).toHaveText(AR.pages[1]);
  const big = scene(page).locator('[data-live="count"]');
  const first = await big.textContent();
  await expect(big).not.toHaveText(first, { timeout: 12000 });
  await expect(k(page, 'live').locator('strong')).toHaveText((await big.textContent()).trim());
  // Funnels.
  await k(page, 'nav-funnels').click();
  await expect(scene(page).locator('.an-head h2')).toHaveText(AR.pages[2]);
  await expect(scene(page).locator('.an-fcol')).toHaveCount(5);
  await k(page, 'funnel-1').click();
  await expect(scene(page).locator('.an-fcol')).toHaveCount(4);
  await k(page, 'fstep-2').click();
  await expect(k(page, 'fstep-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.an-panel .an-hint')).toContainText(AR.funnels[0][1][1][2]);
  // Settings: the tracking code.
  await k(page, 'nav-settings').click();
  await k(page, 'set-tab-1').click();
  await expect(scene(page).locator('.an-code pre')).toContainText('data-domain="nakhla.sa"');
  await k(page, 'opt-0').click();
  await expect(scene(page).locator('.an-code pre')).toContainText('script.outbound-links.js');
  await k(page, 'copy-code').click();
  await expect(k(page, 'copy-code')).toHaveText(AR.settings.tracking.copied);
  await expect(k(page, 'copy-code')).toHaveText(AR.settings.tracking.copy, { timeout: 5000 });
  await k(page, 'verify').click();
  await expect(scene(page).locator('.an-status')).toContainText(AR.settings.tracking.ok);
  // Goals: checks, then added; deleted, then brought back.
  await k(page, 'set-tab-2').click();
  await expect(scene(page).locator('.an-list > li')).toHaveCount(4);
  await k(page, 'goal-add').click();
  await expect(k(page, 'goal-name')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'goal-name').fill('حجز موعد');
  await k(page, 'goal-name').press('Enter');
  await expect(scene(page).locator('.an-list > li')).toHaveCount(5);
  await expect(toast(page)).toContainText(AR.toasts.goalAdded);
  await k(page, 'goal-x-0').click();
  await expect(scene(page).locator('.an-list > li')).toHaveCount(4);
  await k(page, 'toast-undo').click();
  await expect(scene(page).locator('.an-list > li')).toHaveCount(5);
  await expect(scene(page).locator('.an-list > li').first()).toContainText(AR.goals[0][0][0]);
  // The new goal shows on the overview too.
  await k(page, 'nav-overview').click();
  await expect(scene(page).locator('.an-table')).toContainText('حجز موعد');
  // The team: an invite.
  await k(page, 'nav-settings').click();
  await k(page, 'set-tab-3').click();
  await k(page, 'inv-email').fill('reem@');
  await k(page, 'inv-send').click();
  await expect(k(page, 'inv-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'inv-email').fill('reem@example.com');
  await k(page, 'inv-send').click();
  await expect(scene(page).locator('.an-list')).toContainText('reem@example.com');
  await expect(scene(page).locator('.an-list')).toContainText(AR.settings.team.pending);
  // English keeps the page, the tab and what was added.
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'set-tab-3')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page).locator('.an-list')).toContainText(EN.settings.team.pending);
  await expect(scene(page).locator('.an-head h2')).toHaveText(EN.settings.title);
  expect(errors).toEqual([]);
});

test('what was picked survives a new identity and the language; numbers use the identity digits in Arabic', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'src-instagram').click();
  await k(page, 'kpi-1').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'chip-x-source')).toBeVisible();
  await expect(k(page, 'kpi-1')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale.overrides = { numerals: 'arab' }; // Eastern Arabic digits (the locale element)
    })
  );
  await expect(kpi(page, 1)).toHaveText(/[٠-٩]/);
  await page.locator('[data-preview-lang="en"]').click();
  await expect(kpi(page, 1)).toHaveText(/^[\d.,K]+$/);
  await expect(scene(page).locator('.an-chip')).toContainText(EN.sources.instagram[0]);
  await expect(scene(page).locator('.an-chart h3')).toHaveText(
    fill(EN.chartTitle, { metric: EN.kpis[1], interval: EN.byInterval[1] })
  );
  expect(errors).toEqual([]);
});

test('at 375 px every page and every opened menu, calendar, filter and toast fits, in both languages', async ({
  page
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('analytics'));
    await check(lang + ' overview');
    await expect(k(page, 'menu')).toBeVisible();
    await expect(k(page, 'nav-overview')).toBeHidden();
    await k(page, 'menu').click();
    await expect(scene(page).locator('.an-drawer')).toBeVisible();
    await expect(k(page, 'drawer-overview')).toBeFocused();
    await check(lang + ' menu');
    await page.keyboard.press('Escape');
    await expect(scene(page).locator('.an-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'pop-site').click();
    await check(lang + ' sites');
    await k(page, 'pop-site').click();
    await k(page, 'pop-range').click();
    await check(lang + ' periods');
    await k(page, 'range-4').click();
    await k(page, 'day-2026-11-3').click();
    await check(lang + ' calendar');
    await k(page, 'cal-cancel').click();
    await k(page, 'pop-range').click();
    await k(page, 'pop-segment').click();
    await check(lang + ' segments');
    await k(page, 'pop-segment').click();
    await k(page, 'add-filter').click();
    await check(lang + ' filter menu');
    await k(page, 'add-filter').click();
    await k(page, 'compare').click();
    await k(page, 'chart').focus();
    await page.keyboard.press('Home');
    await check(lang + ' tooltip at the start');
    await page.keyboard.press('End');
    await check(lang + ' tooltip at the end');
    await k(page, 'page-2').click();
    await k(page, 'src-snapchat').click();
    await k(page, 'pop-segment').click();
    await k(page, 'seg-1').click();
    await check(lang + ' three filters');
    await k(page, 'dtab-1').click();
    await k(page, 'stab-1').click();
    await check(lang + ' other tabs');
    await k(page, 'export').click();
    await check(lang + ' export');
    await k(page, 'pop-site').click();
    await k(page, 'site-2').click();
    await expect(scene(page).locator('.an-empty')).toBeVisible();
    await check(lang + ' empty');
    await k(page, 'empty-clear').click();
    for (const p of ['realtime', 'funnels', 'settings']) {
      await k(page, 'menu').click();
      await k(page, 'drawer-' + p).click();
      await check(lang + ' ' + p);
    }
    for (let i = 0; i <= 3; i++) {
      await k(page, 'set-tab-' + i).click();
      await check(lang + ' settings tab ' + i);
    }
    await k(page, 'inv-send').click();
    await check(lang + ' invite with an error');
    await k(page, 'set-tab-2').click();
    await k(page, 'goal-add').click();
    await check(lang + ' goal with an error');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
