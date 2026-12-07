// Number cards (add-ons batch 4, «بطاقات الأرقام»): the element's gallery draws each of its eight templates with its
// real recipe (a rise and a fall, a sparkline in each); below them four live cards built as the scenes build them
// (ctx.kpi): a value, a change, a sparkline and a target; the chosen template's recipe reaches every scene; a draft from
// before the element reopens unchanged and gains nothing until number cards are chosen.
'use strict';
const { test, expect } = require('./stage-test.js');
const { asBefore } = require('../helpers/as-before.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const KPI = DATA.templates.kpi;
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
const panel = (page) => page.locator('#g-panel-kpi');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);

async function openKpi(page) {
  await page.locator('[data-element="kpi"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(KPI.length);
}

test('the gallery: eight templates, each drawn with its real recipe, a rise and a fall', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  await expect(page.locator('[data-element="kpi"] .g-toggle-label')).toHaveText(ar['element.kpi']);
  await openKpi(page);
  expect(KPI.map((t) => t.id)).toEqual([
    'kpi-plain',
    'kpi-edge',
    'kpi-big',
    'kpi-icon',
    'kpi-soft',
    'kpi-outline',
    'kpi-row',
    'kpi-split'
  ]);
  for (const t of KPI) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    const s = await c.locator('[data-recipe]').evaluate((host) => {
      const st = host.shadowRoot.querySelector('.cg-stage');
      const k = [...st.querySelectorAll('.hw-kpi')];
      return {
        cards: k.length,
        text: st.textContent,
        up: st.querySelectorAll('.hw-kpi-delta--up').length,
        down: st.querySelectorAll('.hw-kpi-delta--down').length,
        sparks: st.querySelectorAll('.hw-kpi-spark svg path').length,
        css: host.shadowRoot.querySelector('style').textContent,
        icon: getComputedStyle(st.querySelector('.hw-kpi-icon')).display
      };
    });
    expect([s.cards, s.up, s.down], t.id).toEqual([2, 1, 1]);
    expect(s.text, t.id).not.toContain('{');
    expect(s.text, t.id).toContain(ar['gallery.kpi.s.revenue']);
    expect(s.sparks, t.id).toBeGreaterThanOrEqual(2);
    expect(s.css, t.id).toContain(t.recipe.css);
    // Only the icon template shows its icon.
    expect(s.icon === 'none', t.id).toBe(t.id !== 'kpi-icon');
  }
  expect(errors).toEqual([]);
});

test('four live cards: a value, a change in the status colors, a sparkline and a target; a card changes them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  await openKpi(page);
  const live = () =>
    panel(page)
      .locator('[data-kpi-sample]')
      .evaluate((host) => {
        const st = host.shadowRoot.querySelector('.cg-stage');
        return {
          css: [...host.shadowRoot.querySelectorAll('style')].map((x) => x.textContent).join('\n'),
          cards: [...st.querySelectorAll('.hw-kpi')].map((k) => ({
            label: k.querySelector('.hw-kpi-label').textContent,
            value: k.querySelector('.hw-kpi-value').textContent,
            delta: k.querySelector('.hw-kpi-delta') ? k.querySelector('.hw-kpi-delta').className : null,
            said: k.querySelector('.hw-kpi-delta .hw-sr') ? k.querySelector('.hw-kpi-delta .hw-sr').textContent : null,
            spark: !!k.querySelector('.hw-kpi-spark svg[aria-hidden="true"] path'),
            target: k.querySelector('.hw-kpi-target')
              ? k.querySelector('.hw-kpi-target').getAttribute('aria-label')
              : null,
            icon: !!k.querySelector('.hw-kpi-icon svg, .hw-kpi-icon .hw-icon')
          }))
        };
      });
  let s = await live();
  expect(s.cards.map((c) => c.label)).toEqual([
    ar['gallery.kpi.s.revenue'],
    ar['gallery.kpi.s.orders'],
    ar['gallery.kpi.s.returns'],
    ar['gallery.kpi.s.conversion']
  ]);
  // A rise in green, a fall that is good news (returns) in green too, no change in no color; the words are said.
  expect(s.cards.map((c) => c.delta)).toEqual([
    'hw-kpi-delta hw-kpi-delta--up',
    'hw-kpi-delta hw-kpi-delta--up',
    'hw-kpi-delta hw-kpi-delta--up',
    'hw-kpi-delta'
  ]);
  expect(s.cards[2].said).toContain('انخفاض');
  expect(s.cards.every((c) => c.spark)).toBe(true);
  expect(s.cards[0].target).toMatch(/72/);
  expect(s.cards[1].target).toBeNull();
  const id = await identity(page);
  const chosen = KPI.find((t) => t.id === id.extensions.components.kpi);
  expect(s.css).toContain(chosen.recipe.css);
  await card(page, 'kpi-split').click();
  expect((await identity(page)).extensions.components.kpi).toBe('kpi-split');
  expect((await choices(page)).selections.kpi).toEqual({ template: 'kpi-split' });
  s = await live();
  expect(s.css).toContain(KPI.find((t) => t.id === 'kpi-split').recipe.css);
  // The scenes get the chosen recipe too.
  const sceneCss = await page.evaluate(() => {
    const H = window.Hawiya;
    return H.preview.sceneNodes(H.state.identity(), 'ar', 'light', 'dashboard', false)[0].textContent;
  });
  expect(sceneCss).toContain(KPI.find((t) => t.id === 'kpi-split').recipe.css);
  expect(errors).toEqual([]);
});

test('a draft from before the element reopens unchanged; the first choice writes the cards', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  expect(asBefore((await identity(page)).extensions)).toEqual(old.extensions);
  await openKpi(page);
  await expect(card(page, 'kpi-plain')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-kpi-older]')).toBeVisible();
  // The scenes draw the default's recipe all the same (the look an older identity is built with).
  const sceneCss = await page.evaluate(() => {
    const H = window.Hawiya;
    return H.preview.sceneNodes(H.state.identity(), 'ar', 'light', 'dashboard', false)[0].textContent;
  });
  expect(sceneCss).toContain(KPI.find((t) => t.id === 'kpi-plain').recipe.css);
  await card(page, 'kpi-soft').click();
  expect((await identity(page)).extensions.components.kpi).toBe('kpi-soft');
  await expect(panel(page).locator('[data-kpi-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
