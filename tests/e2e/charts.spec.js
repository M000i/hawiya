// Chart and number style (add-ons batch 4, «أسلوب الرسوم والأرقام»): the element's gallery shows its five presets,
// each with a small drawing in its style; below them a row for each of the nine parts (a choice is an adjustment of the
// template); the same small charts, a number, two changes and the live marker redrawn as chosen; a draft from before
// the element reopens unchanged and gains nothing until a style is chosen.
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

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const STYLES = DATA.templates.charts;
const PARTS = ['bars', 'lines', 'weight', 'area', 'grid', 'labels', 'numbers', 'delta', 'live'];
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
const panel = (page) => page.locator('#g-panel-charts');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const part = (page, p, v) => panel(page).locator(`[data-charts-${p}="${v}"]`);
// What the live sample draws (in its own shadow root).
const drawn = (page) =>
  panel(page)
    .locator('[data-charts-sample]')
    .evaluate((host) => {
      const s = host.shadowRoot.querySelector('.cg-stage');
      const bar = s.querySelector('[data-chart="bars"] path[data-series]');
      const line = s.querySelector('[data-chart="lines"] path[data-curve]');
      return {
        roundedBars: /Q/.test(bar.getAttribute('d')),
        curve: line.getAttribute('data-curve'),
        weight: line.getAttribute('stroke-width'),
        areas: s.querySelectorAll('[data-chart="lines"] path[fill-opacity]').length,
        grid: s.querySelectorAll('[data-chart="bars"] .cg-grid').length,
        values: s.querySelectorAll('[data-chart="bars"] .cg-value').length,
        ticks: s.querySelectorAll('[data-chart="bars"] .cg-tick').length,
        number: s.querySelector('[data-charts-number]').textContent,
        deltas: [...s.querySelectorAll('.hw-delta')].map((d) => ({
          cls: d.className,
          arrow: d.querySelector('.hw-delta-arrow') ? d.querySelector('.hw-delta-arrow').textContent : '',
          said: d.querySelector('.hw-sr').textContent
        })),
        live: s.querySelector('.hw-live').getAttribute('data-live')
      };
    });

async function openStyle(page) {
  await page.locator('[data-element="charts"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(STYLES.length);
}

test('the gallery: five presets with a drawing each; the clean style is the start', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="charts"] .g-toggle-label')).toHaveText(ar['element.charts']);
  await openStyle(page);
  expect(STYLES.map((t) => [t.id, t.name.ar])).toEqual([
    ['charts-clean', 'نظيف'],
    ['charts-soft', 'ناعم ومستدير'],
    ['charts-technical', 'تقني بشبكة'],
    ['charts-bold', 'جريء'],
    ['charts-minimal', 'بسيط جدًا']
  ]);
  for (const t of STYLES) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    await expect(c.locator('.cs-mini')).toHaveAttribute('aria-hidden', 'true');
    await expect(c.locator('.cs-bar')).toHaveCount(4);
  }
  // The technical preset draws a full grid; the minimal one none.
  await expect(card(page, 'charts-technical').locator('.cg-grid')).toHaveCount(4 + 5);
  await expect(card(page, 'charts-minimal').locator('.cg-grid')).toHaveCount(0);
  await expect(card(page, 'charts-clean')).toHaveAttribute('aria-checked', 'true');
  for (const p of PARTS) await expect(panel(page).locator(`[data-charts-part="${p}"]`)).toBeVisible();
  expect((await identity(page)).extensions.chart.style).toEqual({
    bars: 'rounded',
    lines: 'straight',
    weight: 'thin',
    area: 'none',
    grid: 'light',
    labels: 'axis',
    numbers: 'full',
    delta: 'arrow-color',
    live: 'dot'
  });
  expect(errors).toEqual([]);
});

test('each part is an adjustment of the template; the sample is redrawn as chosen', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openStyle(page);
  let s = await drawn(page);
  expect([s.roundedBars, s.curve, s.weight, s.areas, s.live]).toEqual([true, 'straight', '2', 0, 'dot']);
  expect(s.grid).toBe(5);
  expect(s.values).toBe(0);
  expect(s.ticks).toBeGreaterThan(4);
  // Full numbers, the identity's digits; a change with an arrow, its color and the words a screen reader says.
  expect(s.number).toMatch(/^1[,٬]250[,٬]000$|^١٬٢٥٠٬٠٠٠$/);
  expect(s.deltas[0].cls).toContain('hw-delta--up');
  expect(s.deltas[0].arrow).toBe('▲');
  expect(s.deltas[0].said).toContain('ارتفاع');
  expect(s.deltas[1].cls).toContain('hw-delta--down');

  await part(page, 'bars', 'square').click();
  await part(page, 'lines', 'smooth').click();
  await part(page, 'weight', 'bold').click();
  await part(page, 'area', 'soft').click();
  await part(page, 'grid', 'none').click();
  await part(page, 'labels', 'direct').click();
  await part(page, 'numbers', 'compact').click();
  await part(page, 'delta', 'text').click();
  await part(page, 'live', 'badge').click();
  expect((await choices(page)).selections.charts).toEqual({
    template: 'charts-clean',
    overrides: {
      bars: 'square',
      lines: 'smooth',
      weight: 'bold',
      area: 'soft',
      grid: 'none',
      labels: 'direct',
      numbers: 'compact',
      delta: 'text',
      live: 'badge'
    }
  });
  s = await drawn(page);
  expect([s.roundedBars, s.curve, s.weight, s.areas, s.grid, s.live]).toEqual([false, 'smooth', '3', 2, 0, 'badge']);
  expect(s.values).toBeGreaterThan(0);
  expect(s.ticks).toBe(4); // the quarters only: no axis numbers
  expect(s.number).toMatch(/مليون/);
  // A sign only: no arrow, no color; the words stay.
  expect(s.deltas[0].cls).toBe('hw-delta');
  expect(s.deltas[0].arrow).toBe('');
  expect(s.deltas[0].said).toContain('ارتفاع');
  for (const p of PARTS)
    await expect(panel(page).locator(`[data-charts-part="${p}"] [aria-checked="true"]`)).toHaveCount(1);
  // Back to the template's own values: the adjustments go. A card sets every part.
  await part(page, 'numbers', 'full').click();
  expect((await choices(page)).selections.charts.overrides.numbers).toBeUndefined();
  await card(page, 'charts-technical').click();
  expect((await choices(page)).selections.charts).toEqual({ template: 'charts-technical' });
  expect((await identity(page)).extensions.chart.style.grid).toBe('full');
  await page.locator('#lang-toggle').click();
  await expect(panel(page).locator('[data-charts-part="grid"] .c-title')).toHaveText(en['gallery.charts.grid.label']);
  expect((await drawn(page)).deltas[0].said).toContain('up');
  expect(errors).toEqual([]);
});

test('a draft from before the element reopens unchanged; the first choice writes the style', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  expect(asBefore((await identity(page)).extensions)).toEqual(old.extensions);
  await openStyle(page);
  await expect(card(page, 'charts-clean')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-charts-older]')).toBeVisible();
  await expect(part(page, 'grid', 'light')).toHaveAttribute('aria-checked', 'true');
  await part(page, 'delta', 'color').click();
  const id = await identity(page);
  expect(Object.keys(id.extensions.chart)).toEqual(['style']);
  expect(id.extensions.chart.style.delta).toBe('color');
  expect((await choices(page)).selections.charts).toEqual({ template: 'charts-clean', overrides: { delta: 'color' } });
  await expect(panel(page).locator('[data-charts-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
