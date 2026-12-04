// The Stage design (owner's choice, 2026-11-30): the dock, its panels, the stage's light and the description sheet
// (picker/js/ui/dock.js). These tests use the plain runner, not stage-test.js: here the dock is pressed for real.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const PANELS = ['identities', 'color', 'font', 'radius', 'advanced', 'guided', 'saved'];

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
async function open(page) {
  // A returning visitor: the welcome question (welcome.spec.js) was answered before.
  await page.addInitScript(() => localStorage.setItem('hawiya.welcome', 'answered'));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}
const tab = (page, name) => page.locator(`#tab-${name}`);
const panel = (page, name) => page.locator(`#panel-${name}`);
const shown = (page) =>
  page.locator('.tray-panel').evaluateAll((l) => l.filter((p) => !p.hidden).map((p) => p.getAttribute('data-panel')));

test('one panel shows at a time, picked from the dock; the ready identities open first', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('#dock')).toHaveAttribute('role', 'tablist');
  await expect(page.locator('#dock')).toHaveAccessibleName(ar['dock.label']);
  expect(await shown(page)).toEqual(['identities']);
  for (const name of PANELS) {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
    await expect(tab(page, name).locator('span')).toHaveText(ar['dock.' + name]);
    expect(await shown(page), name).toEqual([name]);
    await expect(panel(page, name)).toBeVisible();
    await expect(panel(page, name)).toHaveAttribute('aria-labelledby', 'tab-' + name);
    // Exactly one tab is chosen, and it is the dock's one Tab stop.
    const state = await page
      .locator('#dock [role="tab"]')
      .evaluateAll((l) => l.map((t) => [t.getAttribute('aria-selected'), t.tabIndex].join(':')));
    expect(state.filter((x) => x === 'true:0').length).toBe(1);
    expect(state.filter((x) => x === 'false:-1').length).toBe(PANELS.length - 1);
  }
  expect(errors).toEqual([]);
});

test('the arrows move between tabs and open them, in the reading direction; Home and End reach the ends', async ({
  page
}) => {
  await open(page);
  await tab(page, 'identities').focus();
  await page.keyboard.press('ArrowLeft'); // right to left: ArrowLeft is next
  await expect(tab(page, 'color')).toBeFocused();
  expect(await shown(page)).toEqual(['color']);
  await page.keyboard.press('ArrowRight');
  await expect(tab(page, 'identities')).toBeFocused();
  await page.keyboard.press('ArrowRight'); // wraps to the last
  await expect(tab(page, 'saved')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tab(page, 'identities')).toBeFocused();
  await page.keyboard.press('End');
  expect(await shown(page)).toEqual(['saved']);
  // English: left to right.
  await page.locator('#lang-toggle').click();
  await tab(page, 'saved').focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(tab(page, 'color')).toBeFocused();
  await expect(tab(page, 'color').locator('span')).toHaveText(en['dock.color']);
});

test('the dock says the current choice under each of its first four tabs, and the stage follows the identity', async ({
  page
}) => {
  await open(page);
  const values = () =>
    page
      .locator('[data-dock-value]')
      .evaluateAll((l) => Object.fromEntries(l.map((e) => [e.getAttribute('data-dock-value'), e.textContent])));
  const identity = () => page.evaluate(() => window.Hawiya.state.identity());
  const glow = () => page.locator('#stage-glow').evaluate((g) => g.style.backgroundColor);
  const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

  await page.locator('[data-identity="warm-friendly"]').click();
  let id = await identity();
  let v = await values();
  expect(v.identities).toBe(id.name);
  expect(v.color).toBe(id.tokens.color.light.primary);
  expect(v.font).toBe(id.tokens.font.body.arabic);
  expect(v.radius).toContain(String(id.tokens.radius.md));
  expect([v.advanced, v.guided, v.saved]).toEqual(['', '', '']);
  await expect(page.locator('#stage-name')).toHaveText(id.name);
  expect(await glow()).toBe(rgb(id.tokens.color.light.primary));

  // A change made in a panel shows in the dock at once.
  await tab(page, 'radius').click();
  await page.locator('#radius-input').fill('20');
  expect((await values()).radius).toContain('20');
  await tab(page, 'color').click();
  await page.locator('#swatches label').nth(2).click();
  id = await identity();
  v = await values();
  expect(v.color).toBe(id.tokens.color.light.primary);
  expect(await glow()).toBe(rgb(id.tokens.color.light.primary));
});

test('«Describe your choices» opens the sheet with the description and the export; the close key and Esc close it', async ({
  page
}) => {
  await open(page);
  const key = page.locator('#sheet-open');
  const sheet = page.locator('#sheet');
  await expect(key).toHaveText(ar['sheet.open']);
  await expect(sheet).toBeHidden();
  await expect(key).toHaveAttribute('aria-expanded', 'false');
  await key.click();
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAccessibleName(ar['sheet.label']);
  await expect(key).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#sheet-close')).toBeFocused();
  await expect(page.locator('#describe-text')).toBeVisible();
  await expect(page.locator('#export-btn')).toBeVisible();
  // The sheet does not cover the stage's window or the dock on a wide screen: the choices stay reachable.
  await tab(page, 'font').click();
  expect(await shown(page)).toEqual(['font']);
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(key).toBeFocused();
  await key.click();
  await page.locator('#sheet-close').click();
  await expect(sheet).toBeHidden();
  await expect(key).toBeFocused();
  await expect(key).toHaveAttribute('aria-expanded', 'false');
});

test('«to the detailed choices» in the guided questions opens the panel of all parts', async ({ page }) => {
  await open(page);
  await tab(page, 'guided').click();
  await page.locator('#guided-start').click();
  await page.locator('#guided-advanced').click();
  expect(await shown(page)).toEqual(['advanced']);
  await expect(page.locator('#advanced-title')).toBeFocused();
  await expect(tab(page, 'advanced')).toHaveAttribute('aria-selected', 'true');
});

test('a phone: the dock stays inside the screen and scrolls sideways to the open tab', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page);
  const box = await page.locator('#dock').boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(box.y + box.height).toBeLessThanOrEqual(800);
  await page.evaluate(() => window.Hawiya.dock.show('saved'));
  const tabBox = await tab(page, 'saved').boundingBox();
  expect(tabBox.x).toBeGreaterThanOrEqual(box.x - 1);
  expect(tabBox.x + tabBox.width).toBeLessThanOrEqual(box.x + box.width + 1);
  // Every tab is a full touch target.
  const small = await page
    .locator('#dock [role="tab"]')
    .evaluateAll((l) => l.map((t) => t.getBoundingClientRect()).filter((r) => r.height < 44 || r.width < 44).length);
  expect(small).toBe(0);
});

test('the desktop editing tools can be hidden and restored without losing the active scene or tab', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const toggle = page.locator('#editing-toggle');
  const dock = page.locator('#editing-dock');
  const panels = page.locator('#editing-panels');
  const stage = page.locator('#stage-window');
  const example = page.locator('[data-preview-scene="blog"]');

  await page.locator('#project-type').selectOption('website');
  await example.click();
  await tab(page, 'font').click();
  const original = await stage.boundingBox();

  await expect(toggle).toHaveAccessibleName(ar['dock.hide']);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAttribute('aria-controls', 'editing-dock editing-panels');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleName(ar['dock.show']);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(dock).toBeHidden();
  await expect(panels).toBeHidden();
  await expect(example).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#preview [data-scene="blog"]')).toBeVisible();
  await expect.poll(async () => (await stage.boundingBox()).width).toBeGreaterThan(original.width + 200);

  await page.locator('#lang-toggle').click();
  await expect(toggle).toHaveAccessibleName(en['dock.show']);
  await expect(dock).toBeHidden();

  await page.locator('#sheet-open').click();
  await expect(page.locator('#sheet')).toBeVisible();
  await expect(page.locator('#describe-text')).toBeVisible();
  await expect(page.locator('#export-btn')).toBeVisible();
  await expect(dock).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await toggle.press('Space');
  await expect(toggle).toHaveAccessibleName(en['dock.hide']);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(dock).toBeVisible();
  await expect(panel(page, 'font')).toBeVisible();
  await expect(tab(page, 'font')).toHaveAttribute('aria-selected', 'true');
  await expect(example).toHaveAttribute('aria-checked', 'true');
  await expect.poll(async () => (await stage.boundingBox()).width).toBeCloseTo(original.width, 0);
});

test('the editing toggle stays visible on a narrow phone when the dock is hidden', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  const toggle = page.locator('#editing-toggle');

  await expect(toggle).toBeInViewport();
  await toggle.click();
  await expect(toggle).toHaveAccessibleName(ar['dock.show']);
  await expect(toggle).toBeInViewport();
  await expect(page.locator('#editing-dock')).toBeHidden();
  await expect(page.locator('#editing-panels')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel(page, 'identities')).toBeVisible();
  await expect(tab(page, 'identities')).toBeInViewport();
});
