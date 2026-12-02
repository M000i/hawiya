// The operations centre (add-ons batch 4, «مركز العمليات»; picker/scenes/operations.js), the sixth dashboard
// example: the filters and the custom period, the number cards, the orders against the period before and the target,
// the gauge, the map of the 13 regions, the heatmap, the alert limit and its banner, tooltips under the pointer and
// the keyboard, the export menu, the TV mode, the sortable table; the chart style draws it; every state fits a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/operations.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.operations.text;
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
  await page.locator('[data-preview-scene="operations"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const fill = (s, map) => s.replace(/\{([a-z]+)\}/g, (all, x) => (x in map ? map[x] : all));
const choose = (page, template, element) =>
  page.evaluate(
    ([t, e]) =>
      window.Hawiya.state.change((c) => {
        c.selections[e] = { template: t };
        c.autoFilled = (c.autoFilled || []).filter((x) => x !== e);
      }),
    [template, element]
  );
// How far anything visible stands out of the scene's box (what a box that clips hides does not count).
const outside = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    const spans = new Map([[wrap, [-Infinity, Infinity]]]);
    const span = (n) => {
      if (spans.has(n)) return spans.get(n);
      const up = n.parentElement || (n.parentNode && n.parentNode.host) || wrap;
      let [l, r] = up === n ? [-Infinity, Infinity] : span(up);
      if (up !== wrap && up !== n && getComputedStyle(up).overflowX !== 'visible') {
        const b = up.getBoundingClientRect();
        l = Math.max(l, b.left);
        r = Math.min(r, b.right);
      }
      spans.set(n, [l, r]);
      return [l, r];
    };
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const [l, rt] = span(n);
      const L = Math.max(r.left, l);
      const R = Math.min(r.right, rt);
      if (R <= L) return;
      worst = Math.max(worst, box.left - L, R - box.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(worst), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('the sixth dashboard: the first state covers nothing, shows a key, the cards, the map, the heatmap and the table', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('[data-preview-scene="operations"]')).toHaveText(
    require('../../picker/i18n/ar.js')['preview.example.operations']
  );
  await expect(scene(page).locator('.sc-layer > *')).toHaveCount(0);
  await expect(scene(page).locator('.op-app .hw-btn').first()).toBeVisible();
  await expect(scene(page).locator('.op-head h2')).toHaveText(AR.title);
  await expect(scene(page).locator('.op-head .hw-live')).toHaveText(/مباشر/);
  await expect(k(page, 'range-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.op-app > .hw-kpis > .hw-kpi')).toHaveCount(4);
  await expect(scene(page).locator('.hw-kpi-label')).toHaveText(AR.kpis);
  await expect(scene(page).locator('.hw-kpi-delta').first()).toContainText(AR.ui.vsPrev);
  await expect(scene(page).locator('[data-chart="compare"] .op-col')).toHaveCount(30);
  await expect(scene(page).locator('[data-chart="compare"] .op-ghost')).toHaveCount(30);
  await expect(scene(page).locator('.op-rule[data-rule="target"]')).toBeAttached();
  await expect(scene(page).locator('.op-gauge')).toHaveAttribute('aria-label', /95/);
  await expect(scene(page).locator('.op-tile')).toHaveCount(13);
  expect(await scene(page).locator('.op-tile text').allTextContents()).toEqual(
    expect.arrayContaining(['الرياض', 'الشرقية', 'جازان', 'الجوف'])
  );
  await expect(scene(page).locator('.op-cell')).toHaveCount(84);
  await expect(scene(page).locator('.op-table tbody tr')).toHaveCount(13);
  // The alert limit's first value is crossed once: a warning banner, and one marked point.
  await expect(scene(page).locator('.hw-alert--warning')).toContainText(AR.alert.title);
  await expect(scene(page).locator('.op-dot[data-over="true"]')).toHaveCount(1);
  // The map keeps its geography whatever the direction: Tabuk (north-west) left of the Eastern Province.
  const x = (id) =>
    scene(page)
      .locator(`[data-k="map-tile-${id}"]`)
      .evaluate((g) => g.getBoundingClientRect().left);
  expect(await x('tabuk')).toBeLessThan(await x('eastern'));
  expect(errors).toEqual([]);
});

test('the filters: the period (and a custom one), the region and the service change every figure', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const orders = scene(page).locator('.hw-kpi-value').first();
  const month = await orders.textContent();
  await k(page, 'range-0').click();
  await expect(k(page, 'range-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('[data-chart="compare"] .op-col')).toHaveCount(12);
  await expect(scene(page).locator('[data-chart="compare"] .op-bar')).toHaveCount(7); // to 14:00
  await expect(orders).not.toHaveText(month);
  await k(page, 'range-1').click();
  await expect(scene(page).locator('[data-chart="compare"] .op-col')).toHaveCount(7);
  await expect(k(page, 'when')).toHaveText(/٢٤|24/);
  // A custom period: a dialog of two dates, checked.
  await k(page, 'range-3').click();
  const dialog = scene(page).locator('.op-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(k(page, 'date-from')).toBeFocused();
  await expect(scene(page).locator('.op-app')).toHaveAttribute('inert', '');
  await k(page, 'date-from').fill('2026-11-20');
  await k(page, 'date-to').fill('2026-11-10');
  await k(page, 'date-apply').click();
  await expect(dialog.locator('.op-error')).toHaveText(AR.range.bad);
  await k(page, 'date-from').fill('2026-11-10');
  await k(page, 'date-to').fill('2026-11-20');
  await k(page, 'date-apply').click();
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'range-3')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'range-3')).toBeFocused();
  await expect(scene(page).locator('[data-chart="compare"] .op-col')).toHaveCount(11);
  await expect(k(page, 'when')).toContainText('10');
  // Esc closes the dialog and changes nothing.
  await k(page, 'range-3').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(scene(page).locator('[data-chart="compare"] .op-col')).toHaveCount(11);
  // The region: the cards follow, the table marks its row, the map presses its tile.
  await k(page, 'range-2').click();
  const all = await orders.textContent();
  await k(page, 'region').selectOption({ index: 2 }); // Makkah
  await expect(orders).not.toHaveText(all);
  await expect(scene(page).locator('.op-table tr[data-on="true"]')).toHaveAttribute('data-row', 'makkah');
  await expect(k(page, 'map-tile-makkah')).toHaveAttribute('aria-pressed', 'true');
  const one = await orders.textContent();
  await k(page, 'service').selectOption({ index: 1 });
  await expect(orders).not.toHaveText(one);
  expect(errors).toEqual([]);
});

test('tooltips under the pointer and the keyboard: the bars, the map tiles, the heatmap cells, the line', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  const canvas = k(page, 'compare');
  const tip = canvas.locator('.op-tip');
  await expect(tip).toBeHidden();
  await canvas.hover({ position: { x: 3, y: 60 } });
  await expect(tip).toBeVisible();
  await expect(tip).toContainText(EN.compare.keys[0]);
  await expect(tip).toContainText(EN.compare.keys[1]);
  await expect(tip).toContainText(EN.compare.keys[2]);
  await expect(tip).toContainText(EN.ui.vsPrev);
  await expect(canvas).toHaveAttribute('aria-valuenow', '1');
  // The keyboard: the arrow keys and End move along, the value said in words.
  await canvas.focus();
  await page.keyboard.press('End');
  await expect(canvas).toHaveAttribute('aria-valuenow', '30');
  await expect(canvas).toHaveAttribute(
    'aria-valuetext',
    /^Nov 30: This period [\d,]+, Period before [\d,]+, (up|down)/
  );
  await page.keyboard.press('ArrowLeft');
  await expect(canvas).toHaveAttribute('aria-valuenow', '29');
  await expect(tip).toBeVisible();
  // A tile: its figures on focus, the arrow keys go to the next tile, Enter picks the region.
  const riyadh = k(page, 'map-tile-riyadh');
  await riyadh.focus();
  const mapTip = scene(page).locator('.op-map .op-tip');
  await expect(mapTip).toBeVisible();
  await expect(mapTip).toContainText(EN.regions.riyadh[0]);
  await expect(mapTip).toContainText(EN.tooltips.ontime);
  await page.keyboard.press('ArrowRight');
  await expect(k(page, 'map-tile-eastern')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(k(page, 'region')).toHaveValue('3');
  await expect(k(page, 'map-tile-eastern')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'map-tile-eastern')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(k(page, 'region')).toHaveValue('0');
  // The map's colours: by orders, or by on time.
  await k(page, 'map-metric-1').click();
  await expect(k(page, 'map-metric-1')).toHaveAttribute('aria-pressed', 'true');
  // A heatmap cell: one tab stop, the arrow keys move from cell to cell.
  const cell = k(page, 'heat');
  await expect(scene(page).locator('.op-cell[tabindex="0"]')).toHaveCount(1);
  await cell.focus();
  const heatTip = scene(page).locator('.op-heat .op-tip');
  await expect(heatTip).toContainText(EN.heat.days[1]);
  await page.keyboard.press('ArrowDown');
  await expect(heatTip).toContainText(EN.heat.days[2]);
  await expect(scene(page).locator('.op-cell[tabindex="0"]')).toHaveAttribute('aria-label', /^Tuesday 10:00: /);
  await page.keyboard.press('ArrowRight');
  await expect(scene(page).locator('.op-cell[tabindex="0"]')).toHaveAttribute('aria-label', /^Tuesday 12:00: /);
  // The line: the point past the limit says so.
  const line = k(page, 'line');
  await line.focus();
  await page.keyboard.press('Home');
  await expect(line).toHaveAttribute('aria-valuetext', /^Nov 1: [\d.]+ h$/);
  expect(errors).toEqual([]);
});

test('the alert limit: a warning, a danger, none; a wrong number is said next to the field', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  const banner = scene(page).locator('.op-app > .hw-alert');
  await expect(banner).toHaveClass(/hw-alert--warning/);
  await expect(banner).toContainText(fill(EN.alert.body, { n: '1', m: '30', l: '28', x: '28.8', w: 'Nov 5' }));
  await k(page, 'limit').fill('22');
  await expect(banner).toHaveClass(/hw-alert--danger/);
  const over = await scene(page).locator('.op-dot[data-over="true"]').count();
  expect(over).toBeGreaterThanOrEqual(3);
  await expect(scene(page).locator('.op-rule[data-rule="limit"]')).toContainText(fill(EN.line.limitLine, { n: '22' }));
  // «Show it on the chart» puts the keyboard on the worst point.
  await k(page, 'alert-show').click();
  await expect(k(page, 'line')).toBeFocused();
  await expect(k(page, 'line')).toHaveAttribute('aria-valuetext', new RegExp(EN.line.over));
  await k(page, 'limit').fill('40');
  await expect(banner).toHaveCount(0);
  await expect(scene(page).locator('.op-dot[data-over="true"]')).toHaveCount(0);
  await k(page, 'limit').fill('abc');
  await expect(k(page, 'limit')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page).locator('#op-limit-error')).toHaveText(EN.line.bad);
  await expect(k(page, 'limit')).toHaveValue('abc');
  await expect(k(page, 'limit')).toBeFocused();
  // Arabic-Indic digits are numbers too.
  await page.locator('[data-preview-lang="ar"]').click();
  await k(page, 'limit').fill('٢٢');
  await expect(scene(page).locator('.hw-alert--danger')).toContainText(AR.alert.title);
  expect(errors).toEqual([]);
});

test('the export menu: three files, a moment, then a toast says it is ready (nothing downloads)', async ({ page }) => {
  const errors = watchErrors(page);
  let downloads = 0;
  page.on('download', () => downloads++);
  await open(page);
  await k(page, 'export').click();
  await expect(k(page, 'export')).toHaveAttribute('aria-expanded', 'true');
  const items = scene(page).locator('.op-menu [role="menuitem"]');
  await expect(items).toHaveText(AR.ui.exportAs);
  await expect(items.first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(1)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(items).toHaveCount(0);
  await expect(k(page, 'export')).toBeFocused();
  await k(page, 'export').click();
  await items.nth(1).click();
  await expect(k(page, 'export')).toHaveAttribute('aria-busy', 'true');
  const toast = scene(page).locator('.hw-toast');
  await expect(toast).toHaveText(fill(AR.ui.ready, { f: AR.ui.files[1] }));
  await expect(k(page, 'export')).not.toHaveAttribute('aria-busy', 'true');
  expect(downloads).toBe(0);
  expect(errors).toEqual([]);
});

test('the TV mode: big numbers, the panels turn every few seconds, a pause, the dots, and Esc comes back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.clock.install();
  await open(page, 'en');
  await k(page, 'tv').click();
  const tv = scene(page).locator('.op-tv');
  await expect(tv).toBeVisible();
  await expect(tv).toHaveAttribute('role', 'dialog');
  await expect(k(page, 'tv-exit')).toBeFocused();
  await expect(scene(page).locator('.op-app')).toHaveAttribute('inert', '');
  await expect(tv.locator('.hw-kpi')).toHaveCount(4);
  await expect(tv.locator('.hw-kpi-value').first()).toHaveText(/K$/);
  const tab = (i) => k(page, 'tv-dot-' + i);
  await expect(tab(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tv.locator('[data-chart="compare"]')).toBeVisible();
  await page.clock.runFor(8100);
  await expect(tab(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tv.locator('.op-map')).toBeVisible();
  await page.clock.runFor(8100);
  await expect(tab(2)).toHaveAttribute('aria-selected', 'true');
  await expect(tv.locator('.op-heat')).toBeVisible();
  await page.clock.runFor(8100);
  await expect(tab(0)).toHaveAttribute('aria-selected', 'true');
  // Paused: it stays; a dot picks a panel.
  await k(page, 'tv-pause').click();
  await expect(k(page, 'tv-pause')).toHaveText(EN.ui.tvPlay);
  await page.clock.runFor(20000);
  await expect(tab(0)).toHaveAttribute('aria-selected', 'true');
  await tab(2).click();
  await expect(tab(2)).toHaveAttribute('aria-selected', 'true');
  await page.clock.runFor(20000);
  await expect(tab(2)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  await expect(tv).toHaveCount(0);
  await expect(k(page, 'tv')).toBeFocused();
  await expect(scene(page).locator('.op-app')).not.toHaveAttribute('inert', '');
  // A turn armed before leaving changes nothing once the mode is closed.
  await page.clock.runFor(20000);
  await expect(tv).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the table: sticky header, columns sort both ways, the state survives a new identity and English', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const th = (c) => scene(page).locator(`.op-table th:has([data-k="sort-${c}"])`);
  await expect(th('orders')).toHaveAttribute('aria-sort', 'descending');
  await expect(scene(page).locator('.op-table tbody tr').first()).toHaveAttribute('data-row', 'riyadh');
  expect(await th('orders').evaluate((n) => getComputedStyle(n).position)).toBe('sticky');
  // The header stays at the top while the rows scroll.
  await scene(page)
    .locator('.op-tablebox')
    .evaluate((b) => (b.scrollTop = 120));
  const gap = await scene(page)
    .locator('.op-tablebox')
    .evaluate((b) => Math.round(b.querySelector('th').getBoundingClientRect().top - b.getBoundingClientRect().top));
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
  await k(page, 'sort-hours').click();
  await expect(th('hours')).toHaveAttribute('aria-sort', 'descending');
  await expect(th('orders')).not.toHaveAttribute('aria-sort');
  await expect(scene(page).locator('.op-table tbody tr').first()).toHaveAttribute('data-row', 'northern');
  await expect(k(page, 'sort-hours')).toBeFocused();
  await k(page, 'sort-hours').click();
  await expect(th('hours')).toHaveAttribute('aria-sort', 'ascending');
  await expect(scene(page).locator('.op-table tbody tr').first()).toHaveAttribute('data-row', 'riyadh');
  await k(page, 'range-1').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'range-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(th('hours')).toHaveAttribute('aria-sort', 'ascending');
  await expect(scene(page).locator('.op-table tbody td').first()).toHaveText(EN.regions.riyadh[0]);
  expect(errors).toEqual([]);
});

test('the chart style and the number cards draw it: direct labels, square bars, the area; Eastern Arabic digits', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const val = scene(page).locator('.op-val');
  await expect(val).toHaveCount(0); // the clean style: labels on the axis
  expect(
    await scene(page)
      .locator('.op-bar')
      .first()
      .evaluate((n) => getComputedStyle(n).borderTopLeftRadius)
  ).toBe('4px');
  await choose(page, 'charts-bold', 'charts');
  await expect(val).toHaveCount(3); // the highest bar, the latest bar, the line's end
  expect(
    await scene(page)
      .locator('.op-bar')
      .first()
      .evaluate((n) => getComputedStyle(n).borderTopLeftRadius)
  ).toBe('0px');
  expect(
    await scene(page)
      .locator('.op-area')
      .evaluate((n) => getComputedStyle(n).fillOpacity)
  ).toBe('0.16');
  expect(
    await scene(page)
      .locator('.op-line')
      .evaluate((n) => getComputedStyle(n).strokeWidth)
  ).toBe('3px');
  // charts-bold writes numbers short and changes with a sign and the colour.
  await expect(scene(page).locator('.hw-kpi-value').first()).toHaveText(/ألف/);
  await expect(scene(page).locator('.hw-kpi-delta').first()).toHaveText(/^\u200e?\+/);
  await choose(page, 'kpi-split', 'kpi');
  await expect(scene(page).locator('.op-app > .hw-kpis .hw-kpi-spark svg')).toHaveCount(4);
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale.overrides = { numerals: 'arab' };
    })
  );
  await expect(scene(page).locator('.op-table tbody td').nth(1)).toHaveText(/^[٠-٩٬]+$/);
  expect(errors).toEqual([]);
});

test('at 375 px every state fits, in both languages, with the chart styles and number cards', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  const check = async (what) => seen.push([what, await outside(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('operations'));
    await check(lang + ' first');
    await k(page, 'export').click();
    await check(lang + ' export menu');
    await page.keyboard.press('Escape');
    await k(page, 'range-0').click();
    await check(lang + ' today');
    await k(page, 'range-3').click();
    await k(page, 'date-apply').click();
    await check(lang + ' custom period');
    await k(page, 'limit').fill('20');
    await check(lang + ' danger');
    await k(page, 'compare').focus();
    await page.keyboard.press('End');
    await check(lang + ' tooltip');
    await k(page, 'tv').click();
    for (let i = 0; i < 3; i++) {
      await k(page, 'tv-dot-' + i).click();
      await check(lang + ' tv ' + i);
    }
    await page.keyboard.press('Escape');
    for (const [style, cards] of [
      ['charts-bold', 'kpi-split'],
      ['charts-soft', 'kpi-big'],
      ['charts-technical', 'kpi-row']
    ]) {
      await choose(page, style, 'charts');
      await choose(page, cards, 'kpi');
      await check(lang + ' ' + style + ' ' + cards);
    }
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
