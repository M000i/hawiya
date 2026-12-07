// Chart colors (add-ons batch 4, «ألوان الرسوم البيانية»): the element's gallery shows its six templates, each card
// with the eight series as this identity would draw them; under the cards the identity's colors in light and dark
// (series, sequential steps, diverging low / mid / high), a live bar chart, line chart and donut in them, and a note
// on color vision; a draft and saved identities from before the element reopen unchanged and gain nothing until chart
// colors are chosen.
'use strict';
const { test, expect } = require('./stage-test.js');
const { asBefore } = require('../helpers/as-before.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const build = require('../../tools/build.js');
const contrast = require('../../picker/js/core/contrast.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const COLORS = DATA.templates['chart-colors'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-charts.json'), 'utf8'));

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errors.push(m.text());
  });
  return errors;
}
const identity = (page) => page.evaluate(() => window.Hawiya.state.identity());
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const panel = (page) => page.locator('#g-panel-chart-colors');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const swatches = (locator) =>
  locator.locator('.c-swatch').evaluateAll((list) => list.map((s) => s.getAttribute('data-hex')));
// What the live sample draws (in its own shadow root).
const drawn = (page) =>
  panel(page)
    .locator('[data-chart-sample]')
    .evaluate((host) => {
      const s = host.shadowRoot.querySelector('.cg-stage');
      return {
        mode: s.getAttribute('data-mode'),
        charts: [...s.querySelectorAll('svg[data-chart]')].map((c) => c.getAttribute('data-chart')),
        bars: [...s.querySelectorAll('[data-chart="bars"] path[data-series]')].map((p) => p.getAttribute('fill')),
        slices: [...s.querySelectorAll('[data-chart="donut"] path')].map((p) => p.getAttribute('fill')),
        legends: [...s.querySelectorAll('.cg-legend')].map((l) => l.textContent),
        vars: Object.fromEntries(
          [1, 2, 3, 4, 5, 6, 7, 8].map((i) => [i, s.style.getPropertyValue('--color-chart-' + i)])
        ),
        inert: s.hasAttribute('inert')
      };
    });

async function openColors(page) {
  await page.locator('[data-element="chart-colors"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(COLORS.length);
}

test('the gallery: six templates, each card showing its eight series as this identity draws them', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="chart-colors"] .g-toggle-label')).toHaveText(ar['element.chartColors']);
  await openColors(page);
  expect(COLORS.map((t) => [t.id, t.name.ar])).toEqual([
    ['chart-brand', 'من لون هويتك'],
    ['chart-okabe-ito', 'أوكابي وإيتو (آمنة لعمى الألوان)'],
    ['chart-calm', 'هادئة'],
    ['chart-vivid', 'زاهية'],
    ['chart-desert', 'صحراوية'],
    ['chart-red-sea', 'البحر الأحمر']
  ]);
  const id = await identity(page);
  for (const t of COLORS) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    const got = await swatches(c);
    expect(got).toHaveLength(8);
    // Each one a mark color that reaches 3:1 on the identity's light background and surface.
    for (const hex of got)
      for (const bg of ['background', 'surface'])
        expect(contrast.ratio(hex, id.tokens.color.light[bg]), `${t.id} ${hex} on ${bg}`).toBeGreaterThanOrEqual(3);
  }
  // "From your brand" starts with a step of the identity's own primary.
  const brand = await swatches(card(page, 'chart-brand'));
  expect(id.tokens.color.ramps.primary).toContain(brand[0]);
  await expect(card(page, 'chart-brand').locator('[data-brand="true"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the result: the identity’s colors in light and dark, as its files hold them; a card changes them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openColors(page);
  const row = (mode, kind) => panel(page).locator(`[data-chart-mode="${mode}"][data-chart-kind="${kind}"]`);
  await card(page, 'chart-okabe-ito').click();
  await expect(card(page, 'chart-okabe-ito')).toHaveAttribute('aria-checked', 'true');
  let id = await identity(page);
  expect((await choices(page)).selections['chart-colors']).toEqual({ template: 'chart-okabe-ito' });
  for (const mode of ['light', 'dark']) {
    const own = id.extensions.chart.colors[mode];
    expect(await swatches(row(mode, 'categorical'))).toEqual(own.categorical);
    expect(await swatches(row(mode, 'sequential'))).toEqual(own.sequential);
    expect(await swatches(row(mode, 'diverging'))).toEqual(own.diverging);
  }
  // The colors are the template's, whatever the brand: the series do not follow the primary.
  await card(page, 'chart-brand').click();
  id = await identity(page);
  expect(id.extensions.chart.colors.light.categorical[0]).not.toBe('#0072b2');
  expect(id.tokens.color.ramps.primary).toContain(id.extensions.chart.colors.light.categorical[0]);
  await expect(panel(page).locator('[data-chart-older]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the live sample: a bar chart, a line chart and a donut in the identity’s colors, with legends; the mode follows', async ({
  page
}) => {
  await page.goto(PAGE);
  await openColors(page);
  let s = await drawn(page);
  expect(s.inert).toBe(true);
  expect(s.charts).toEqual(['bars', 'lines', 'donut']);
  // The series are assigned in order: bars take the first three, the donut the first five.
  expect([...new Set(s.bars)]).toEqual(['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)']);
  expect(s.slices).toEqual([1, 2, 3, 4, 5].map((i) => `var(--color-chart-${i})`));
  const light = await page.evaluate(() => window.Hawiya.preview.chartOf(window.Hawiya.state.identity(), 'light'));
  expect(Object.values(s.vars)).toEqual(light.colors.categorical);
  expect(s.legends[0]).toContain(ar['gallery.chart.s.riyadh']);
  expect(s.mode).toBe(await page.evaluate(() => window.Hawiya.preview.mode()));
  await page.locator('[data-preview-mode="dark"]').click();
  s = await drawn(page);
  expect(s.mode).toBe('dark');
  const dark = await page.evaluate(() => window.Hawiya.preview.chartOf(window.Hawiya.state.identity(), 'dark'));
  expect(Object.values(s.vars)).toEqual(dark.colors.categorical);
  // The color-vision note gives the smallest distance between neighbours, and asks for names on the chart.
  const note = panel(page).locator('[data-chart-cvd]');
  await expect(note).toBeVisible();
  expect(Number(await note.getAttribute('data-cvd'))).toBeGreaterThanOrEqual(6);
  await page.locator('#lang-toggle').click();
  await expect(panel(page).locator('[data-chart-result="light"] .c-title')).toHaveText(en['gallery.chartColors.light']);
  expect((await drawn(page)).legends[0]).toContain(en['gallery.chart.s.riyadh']);
});

test('a draft and saved identities from before the element reopen unchanged, and gain nothing until chosen', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  let id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect(id.tokens).toEqual(old.tokens);
  for (const e of ['chart-colors', 'charts', 'kpi']) expect(e in (await choices(page)).selections).toBe(false);
  expect(id.autoFilled).toEqual([
    ...old.autoFilled,
    'chart-colors',
    'charts',
    'kpi',
    'header',
    'footer',
    'site-extras',
    'hero',
    'sections',
    'commerce',
    'mobile-shell',
    'app-icon',
    'app-flows',
    'web-shell',
    'data-table',
    'desktop-shell',
    'ext-shell',
    'ext-pages'
  ]);
  // The panel shows the default it is built with, and says the colors are not in its files yet.
  await openColors(page);
  await expect(card(page, 'chart-brand')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-chart-older]')).toBeVisible();
  // A saved one opens the same way.
  const items = JSON.parse(BEFORE['hawiya.saved']).items;
  await page.locator(`.saved-item button[data-open="${items[2].id}"]`).click();
  await expect(page.locator('#identity-name')).toHaveValue(items[2].identity.name);
  id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(items[2].identity.extensions);
  // The first choice made here writes the colors into the choices and the files.
  await card(page, 'chart-desert').click();
  id = await identity(page);
  expect(Object.keys(id.extensions.chart)).toEqual(['colors']);
  expect((await choices(page)).selections['chart-colors']).toEqual({ template: 'chart-desert' });
  await expect(panel(page).locator('[data-chart-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
