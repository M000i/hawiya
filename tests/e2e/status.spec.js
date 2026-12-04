// Status colors (add-ons batch 1): the status element's gallery pictures each style by its four colors; choosing one
// changes the identity's success, warning, danger and info colors in both modes, the preview and the colors
// gallery follow; a ready identity brings its own style; a draft saved before the element existed still opens,
// with the classic style filled in automatically.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const STATUS = DATA.templates.status;
const KEYS = ['success', 'warning', 'danger', 'info'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-status.json'), 'utf8'));

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}
const identity = (page) => page.evaluate(() => window.Hawiya.state.identity());
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const panel = (page) => page.locator('#g-panel-status');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const shown = (locator) =>
  locator.evaluateAll((n) => n.map((x) => [x.getAttribute('data-status'), x.getAttribute('data-hex')]));
const sceneVar = (page, name) =>
  page.evaluate(
    (n) => document.getElementById('preview').shadowRoot.querySelector('.scene').style.getPropertyValue(n),
    name
  );

async function openStatus(page) {
  await page.locator('[data-element="status"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(STATUS.length);
}

test('the gallery shows every status style by its four colors, and the colors the identity uses', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="status"] .g-toggle-label')).toHaveText(ar['element.status']);
  await openStatus(page);
  for (const t of STATUS) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    expect(await shown(c.locator('.c-swatch'))).toEqual(KEYS.map((k) => [k, t.tokens.color[k].$value.hex]));
  }
  // The starting identity uses the classic style; its toggle names it.
  await expect(card(page, 'status-classic')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-element="status"] .g-toggle-current')).toHaveText(
    STATUS.find((t) => t.id === 'status-classic').name.ar
  );
  const id = await identity(page);
  for (const mode of ['light', 'dark']) {
    expect(await shown(panel(page).locator(`[data-status-mode="${mode}"] .c-swatch`))).toEqual(
      KEYS.map((k) => [k, id.tokens.color[mode][k]])
    );
  }
  await expect(panel(page).locator('.note')).toHaveText(ar['gallery.status.note']);
  expect(errors).toEqual([]);
});

test('choosing a style changes the four status colors in both modes; the preview and the colors gallery follow', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('[data-preview-mode="light"]').click();
  const before = await identity(page);
  await openStatus(page);
  await card(page, 'status-vivid').click();
  await expect(card(page, 'status-vivid')).toHaveAttribute('aria-checked', 'true');
  await expect(card(page, 'status-classic')).toHaveAttribute('aria-checked', 'false');
  expect((await choices(page)).selections.status).toEqual({ template: 'status-vivid' });
  const id = await identity(page);
  expect(id.autoFilled).not.toContain('status');
  for (const mode of ['light', 'dark']) {
    for (const k of Object.keys(id.tokens.color[mode])) {
      if (KEYS.includes(k))
        expect([mode, k, id.tokens.color[mode][k]]).not.toEqual([mode, k, before.tokens.color[mode][k]]);
      else expect([mode, k, id.tokens.color[mode][k]]).toEqual([mode, k, before.tokens.color[mode][k]]);
    }
    await expect
      .poll(() => shown(panel(page).locator(`[data-status-mode="${mode}"] .c-swatch`)))
      .toEqual(KEYS.map((k) => [k, id.tokens.color[mode][k]]));
  }
  // The preview's scene reads the new colors.
  expect(await sceneVar(page, '--color-success')).toBe(id.tokens.color.light.success);
  await page.locator('[data-preview-mode="dark"]').click();
  expect(await sceneVar(page, '--color-danger')).toBe(id.tokens.color.dark.danger);
  // The colors gallery's status row shows the same light colors.
  await page.locator('[data-element="colors"] > .g-toggle').click();
  await expect
    .poll(() => shown(page.locator('#g-panel-colors [data-ramp="status"] .c-swatch')))
    .toEqual(KEYS.map((k) => [k, id.tokens.color.light[k]]));
  // Back to classic: exactly the colors of before.
  await card(page, 'status-classic').click();
  expect((await identity(page)).tokens.color).toEqual(before.tokens.color);
  expect(errors).toEqual([]);
});

test('a ready identity brings its own status style', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('[data-identity="earthy-natural"]').click();
  const ready = DATA.identities.find((i) => i.id === 'earthy-natural');
  expect(ready.templates.status).toBe('status-earthy');
  expect((await choices(page)).selections.status).toEqual({ template: 'status-earthy' });
  await openStatus(page);
  await expect(card(page, 'status-earthy')).toHaveAttribute('aria-checked', 'true');
});

test('a draft and saved identities from before the status element still open, with the classic style', async ({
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
  expect(await page.locator('#saved-note').textContent()).toBe('');
  const c = await choices(page);
  expect(c.selections.status).toEqual({ template: 'status-classic' });
  const id = await identity(page);
  expect(id.tokens).toEqual(old.tokens);
  // (motion, inputs, alerts, locale, account and the charts too: that draft is from before those elements as well; its level
  // stays: motion.spec.js; its numerals and calendar stay: locale.spec.js)
  expect(id.autoFilled).toEqual([
    ...old.autoFilled,
    'status',
    'motion',
    'inputs',
    'alerts',
    'locale',
    'account',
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
  // Filled automatically: the status entry carries the mark, and is not counted as chosen.
  await expect(page.locator('[data-element="status"] [data-auto-filled]')).toHaveCount(1);
  expect(await page.evaluate(() => window.Hawiya.state.chosen())).not.toContain('status');
  await openStatus(page);
  await expect(card(page, 'status-classic')).toHaveAttribute('aria-checked', 'true');

  // The saved ones are listed and open the same way.
  await expect(page.locator('.saved-item')).toHaveCount(2);
  await page.locator('.saved-item button[data-open="old2"]').click();
  const saved = JSON.parse(BEFORE['hawiya.saved']).items.find((i) => i.id === 'old2').identity;
  await expect(page.locator('#identity-name')).toHaveValue(saved.name);
  expect((await identity(page)).tokens).toEqual(saved.tokens);
  expect((await choices(page)).selections.status).toEqual({ template: 'status-classic' });

  // Choosing a style now makes it the user's choice.
  await card(page, 'status-deep').click();
  expect((await identity(page)).autoFilled).not.toContain('status');
  expect(errors).toEqual([]);
});
