// The editor dock, the identity views and the description and export sheet.
// Use the plain runner so these tests open each view through its real controls.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const PANELS = ['identities', 'screens', 'color', 'font', 'advanced'];
const LABELS = {
  ar: ['الهوية', 'الشاشات', 'اللون', 'الخط', 'النظام'],
  en: ['Identity', 'Screens', 'Color', 'Font', 'System']
};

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
  page
    .locator('#dock [role="tab"][aria-selected="true"]')
    .evaluateAll((tabs) => tabs.map((t) => t.getAttribute('data-tab')));

test('one panel shows at a time, picked from the dock; the ready identities open first', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('#dock')).toHaveAttribute('role', 'tablist');
  await expect(page.locator('#dock')).toHaveAccessibleName(ar['dock.label']);
  await expect(page.locator('#dock [role="tab"]')).toHaveCount(PANELS.length);
  expect(await shown(page)).toEqual(['identities']);
  for (const name of PANELS) {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
    await expect(tab(page, name)).toHaveAccessibleName(ar['dock.' + name]);
    expect(await shown(page), name).toEqual([name]);
    await expect(panel(page, name)).toBeVisible();
    await expect(panel(page, name)).toHaveAttribute('aria-labelledby', 'tab-' + name);
    for (const other of PANELS.filter((candidate) => candidate !== name)) {
      await expect(panel(page, other)).toBeHidden();
    }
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
  await expect(tab(page, 'screens')).toBeFocused();
  expect(await shown(page)).toEqual(['screens']);
  await page.keyboard.press('ArrowRight');
  await expect(tab(page, 'identities')).toBeFocused();
  await page.keyboard.press('ArrowRight'); // wraps to the last
  await expect(tab(page, 'advanced')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tab(page, 'identities')).toBeFocused();
  await page.keyboard.press('End');
  expect(await shown(page)).toEqual(['advanced']);
  // English: left to right.
  await page.locator('#lang-toggle').click();
  await tab(page, 'advanced').focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(tab(page, 'screens')).toBeFocused();
  await expect(tab(page, 'screens')).toHaveAccessibleName(en['dock.screens']);
});

test('panels show full choices, and the dock swatch follows the preview mode', async ({ page }) => {
  await open(page);
  const identity = () => page.evaluate(() => window.Hawiya.state.identity());
  const glow = () => page.locator('#stage-glow').evaluate((g) => g.style.backgroundColor);
  const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
  const swatch = page.locator('.dock-swatch');

  await page.locator('[data-preview-mode="light"]').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  let id = await identity();
  await expect(page.locator('#current-identity')).toHaveText(id.name);
  await expect(page.locator('#stage-name')).toHaveText(id.name);
  expect(await glow()).toBe(rgb(id.tokens.color.light.primary));
  await expect(swatch).toHaveCSS('background-color', rgb(id.tokens.color.light.primary));

  await tab(page, 'font').click();
  const bodyFonts = [...new Set([id.tokens.font.body.arabic, id.tokens.font.body.latin].filter(Boolean))];
  await expect(page.locator('#current-font')).toHaveText(bodyFonts.join(' + '));
  await tab(page, 'color').click();
  await page.locator('#swatches label').nth(2).click();
  id = await identity();
  await expect(page.locator('#current-primary-color')).toHaveText(id.tokens.color.light.primary);
  expect(await glow()).toBe(rgb(id.tokens.color.light.primary));
  await expect(swatch).toHaveCSS('background-color', rgb(id.tokens.color.light.primary));
  await page.locator('[data-preview-mode="dark"]').click();
  await expect(page.locator('#current-primary-color')).toHaveText(id.tokens.color.dark.primary);
  await expect(swatch).toHaveCSS('background-color', rgb(id.tokens.color.dark.primary));
});

test('«Describe & export» opens the sheet with the description and the export; the close key and Esc close it', async ({
  page
}) => {
  await open(page);
  const key = page.locator('#sheet-open');
  const sheet = page.locator('#sheet');
  await expect(key).toHaveText('وصف وتصدير');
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
  await page.locator('#lang-toggle').click();
  await expect(key).toHaveText('Describe & export');
});

test('«to the detailed choices» in the guided questions opens the panel of all parts', async ({ page }) => {
  await open(page);
  await page.locator('#identity-guided').click();
  await page.locator('#guided-start').click();
  await page.locator('#guided-advanced').click();
  expect(await shown(page)).toEqual(['advanced']);
  await expect(page.locator('#advanced-title')).toBeFocused();
  await expect(tab(page, 'advanced')).toHaveAttribute('aria-selected', 'true');
});

test('identity actions keep their tab and preview scene selected when opening and returning', async ({ page }) => {
  await open(page);
  await page.locator('#project-type').selectOption('website');
  const scene = page.locator('[data-preview-scene="blog"]');
  await scene.click();
  const choices = () => page.evaluate(() => window.Hawiya.state.choices());
  const before = await choices();

  for (const name of ['guided', 'saved']) {
    const action = page.locator(`#identity-${name}`);
    await action.press('Enter');
    await expect(page.locator(`#${name}-title`)).toBeFocused();
    await expect(page.locator('#identity-list')).toBeHidden();
    await expect(tab(page, 'identities')).toHaveAttribute('aria-selected', 'true');
    expect(await choices()).toEqual(before);
    await expect(scene).toHaveAttribute('aria-checked', 'true');
    await page.locator(`#${name}-back-to-identities`).press('Enter');
    await expect(page.locator('#identity-list')).toBeVisible();
    await expect(action).toBeFocused();
    await expect(scene).toHaveAttribute('aria-checked', 'true');
  }
});

test('the corners gallery remains editable under System, the catalog and the foundation group', async ({ page }) => {
  await open(page);
  await tab(page, 'advanced').click();
  await page.locator('#system-catalog-tab').click();
  await page.locator('#catalog-group').selectOption('foundation');
  await page.locator('#element-list [data-element="radius"] > .g-toggle').click();
  const radius = page.locator('#g-panel-radius');
  await expect(radius).toBeVisible();
  for (const name of ['sm', 'md', 'lg']) {
    await expect(radius.locator(`input[data-adjust="${name}"]`)).toBeVisible();
  }
  await radius.locator('input[data-adjust="md"]').fill('20');
  expect(await page.evaluate(() => window.Hawiya.state.identity().tokens.radius.md)).toBe(20);
});

for (const [width, height] of [
  [320, 640],
  [375, 800],
  [1120, 720],
  [1440, 900]
]) {
  test.describe(`editor dock at ${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 760, isMobile: width < 760 });

    test('all five labels fit in a single row without horizontal scroll in Arabic and English', async ({ page }) => {
      await open(page);
      for (const lang of ['ar', 'en']) {
        if (lang === 'en') await page.locator('#lang-toggle').click();
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        const dock = page.locator('#dock');
        await expect(dock.getByRole('tab')).toHaveCount(PANELS.length);
        for (const [index, label] of LABELS[lang].entries()) {
          await expect(dock.getByRole('tab').nth(index)).toHaveAccessibleName(label);
        }
        const layout = await dock.evaluate((row) => ({
          bounds: row.getBoundingClientRect().toJSON(),
          scrollWidth: row.scrollWidth,
          clientWidth: row.clientWidth,
          pageScrollWidth: document.documentElement.scrollWidth,
          pageClientWidth: document.documentElement.clientWidth,
          tabs: [...row.querySelectorAll('[role="tab"]')].map((tab) => {
            const range = document.createRange();
            range.selectNodeContents(tab.querySelector('[data-i18n]'));
            return { bounds: tab.getBoundingClientRect().toJSON(), text: range.getBoundingClientRect().toJSON() };
          })
        }));
        expect(layout.scrollWidth, lang).toBe(layout.clientWidth);
        expect(layout.pageScrollWidth, lang).toBe(layout.pageClientWidth);
        expect(layout.bounds.left).toBeGreaterThanOrEqual(0);
        expect(layout.bounds.right).toBeLessThanOrEqual(width + 1);
        expect(layout.bounds.bottom).toBeLessThanOrEqual(height + 1);
        for (const [index, { bounds, text }] of layout.tabs.entries()) {
          expect(bounds.top).toBeCloseTo(layout.tabs[0].bounds.top, 0);
          expect(bounds.left).toBeGreaterThanOrEqual(layout.bounds.left - 1);
          expect(bounds.right).toBeLessThanOrEqual(layout.bounds.right + 1);
          expect(text.left).toBeGreaterThanOrEqual(bounds.left - 1);
          expect(text.right).toBeLessThanOrEqual(bounds.right + 1);
          if (width < 760) {
            expect(bounds.width).toBeGreaterThanOrEqual(44);
            expect(bounds.height).toBeGreaterThanOrEqual(44);
          }
          if (index > 0) {
            const previous = layout.tabs[index - 1].bounds;
            if (lang === 'ar') expect(bounds.right).toBeLessThanOrEqual(previous.left + 1);
            else expect(bounds.left).toBeGreaterThanOrEqual(previous.right - 1);
          }
        }
      }
    });
  });
}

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
