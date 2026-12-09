// The step bar (owner's choice, 2026-12-09), Look's tabs, the identity views and the pack step.
// Use the plain runner so these tests open each view through its real controls.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const PANELS = ['identities', 'color', 'font', 'advanced'];
const LABELS = {
  ar: ['الهوية', 'اللون', 'الخط', 'النظام'],
  en: ['Identity', 'Color', 'Font', 'System']
};
const STEPS = ['type', 'screens', 'look', 'pack'];
const STEP_PANELS = { type: '#panel-type', screens: '#panel-screens', look: '#panel-identities', pack: '#sheet' };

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
const step = (page, name) => page.locator(`#step-${name}`);
// A value placed in a text comes isolated (i18n.js), so it reads in its own direction.
const iso = (text) => '\u2068' + text + '\u2069';
const panel = (page, name) => page.locator(`#panel-${name}`);
const shown = (page) =>
  page
    .locator('#dock [role="tab"][aria-selected="true"]')
    .evaluateAll((tabs) => tabs.map((t) => t.getAttribute('data-tab')));

test('four steps over the stage; each opens its panel, says its answer, and one is current', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('#steps')).toHaveAccessibleName(ar['steps.label']);
  await expect(page.locator('#steps [data-step]')).toHaveCount(4);
  await expect(step(page, 'look')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#step-answer-type')).toHaveText(ar['steps.none']);
  await expect(page.locator('#step-answer-screens')).toHaveText(ar['steps.notYet']);
  const name = await page.evaluate(() => window.Hawiya.state.identity().name);
  await expect(page.locator('#step-answer-look')).toHaveText(name);
  await expect(page.locator('#step-answer-pack')).toContainText('6');
  for (const [i, s] of STEPS.entries()) {
    await step(page, s).click();
    await expect(step(page, s)).toHaveAttribute('aria-current', 'step');
    await expect(step(page, s)).toContainText(ar['steps.' + s]);
    await expect(step(page, s).locator('.step-mark')).toHaveText(iso(String(i + 1)));
    await expect(page.locator('#steps [aria-current]')).toHaveCount(1);
    await expect(page.locator(STEP_PANELS[s])).toBeVisible();
    for (const other of STEPS.filter((x) => x !== s)) await expect(page.locator(STEP_PANELS[other])).toBeHidden();
    // Look's tabs show with Look only.
    await expect(page.locator('#editing-dock')).toBeVisible({ visible: s === 'look' });
  }
  // Step 1: the project types as cards, the same choice as the bar's list; the answer follows.
  await step(page, 'type').click();
  await expect(page.locator('#type-cards [role="radio"]')).toHaveCount(11);
  await page.locator('#type-cards [data-type="mobile-app"]').click();
  await expect(page.locator('#project-type')).toHaveValue('mobile-app');
  await expect(page.locator('#type-cards [data-type="mobile-app"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#step-answer-type')).toHaveText(ar['projectType.mobileApp']);
  await expect(page.locator('#step-answer-pack')).toContainText('10');
  // An email project: the six files and the five ready emails.
  await page.locator('#type-cards [data-type="email"]').click();
  await expect(page.locator('#step-answer-pack')).toContainText('11');
  await expect(step(page, 'type')).not.toHaveAttribute('data-done');
  await step(page, 'look').click();
  await expect(step(page, 'type')).toHaveAttribute('data-done', '');
  expect(errors).toEqual([]);
});

test('«Next», «Back» and «Skip» move one step; Skip says so; the last step has no Next', async ({ page }) => {
  await open(page);
  await step(page, 'type').click();
  await expect(page.locator('#step-prev')).toBeHidden();
  await expect(page.locator('#step-next')).toHaveText(ar['steps.next'].replace('{step}', iso(ar['steps.screens'])));
  await page.locator('#step-skip').click();
  await expect(step(page, 'screens')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#screens-title')).toBeFocused();
  await expect(page.locator('#step-answer-type')).toHaveText(ar['steps.skipped']);
  await page.locator('#step-next').click();
  await expect(step(page, 'look')).toHaveAttribute('aria-current', 'step');
  await page.locator('#step-next').click();
  await expect(step(page, 'pack')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#step-next')).toBeHidden();
  await expect(page.locator('#step-skip')).toBeHidden();
  await expect(page.locator('#describe-title')).toBeFocused();
  await page.locator('#step-prev').click();
  await expect(step(page, 'look')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#dock [aria-selected="true"]')).toBeFocused();
  await page.locator('#lang-toggle').click();
  await expect(page.locator('#step-next')).toHaveText(en['steps.next'].replace('{step}', iso(en['steps.pack'])));
});

test('the ready identities strip: one press replaces every choice; the one in use is marked', async ({ page }) => {
  await open(page);
  const chips = page.locator('#ready-strip-list [data-strip-identity]');
  await expect(page.locator('#ready-strip-list')).toHaveAttribute('role', 'radiogroup');
  await expect(page.locator('#ready-strip-list')).toHaveAccessibleName(ar['strip.title']);
  expect(await chips.count()).toBeGreaterThan(3);
  const second = chips.nth(1);
  const id = await second.getAttribute('data-strip-identity');
  await second.click();
  await expect(page.locator(`#ready-strip-list [data-strip-identity="${id}"]`)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator(`#identity-list [data-identity="${id}"]`)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#ready-strip-list [aria-checked="true"]')).toHaveCount(1);
  await step(page, 'pack').click();
  await page.locator('#ready-strip-more').click();
  await expect(step(page, 'look')).toHaveAttribute('aria-current', 'step');
  await expect(panel(page, 'identities')).toBeVisible();
});

test('one Look panel shows at a time, picked from its tabs; the ready identities open first', async ({ page }) => {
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
    await expect(step(page, 'look')).toHaveAttribute('aria-current', 'step');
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
  await expect(tab(page, 'color')).toBeFocused();
  expect(await shown(page)).toEqual(['color']);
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
  await expect(tab(page, 'color')).toBeFocused();
  await expect(tab(page, 'color')).toHaveAccessibleName(en['dock.color']);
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

test("the pack step holds the description and the export; leaving it returns to Look's last tab", async ({ page }) => {
  await open(page);
  const sheet = page.locator('#sheet');
  await tab(page, 'font').click();
  await expect(sheet).toBeHidden();
  await step(page, 'pack').click();
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAccessibleName(ar['sheet.label']);
  await expect(page.locator('#describe-text')).toBeVisible();
  await expect(page.locator('#export-btn')).toBeVisible();
  await page.evaluate(() => window.Hawiya.dock.sheet(false));
  await expect(sheet).toBeHidden();
  expect(await shown(page)).toEqual(['font']);
  await expect(panel(page, 'font')).toBeVisible();
  await expect(step(page, 'look')).toBeFocused();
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

    test("the steps and Look's four tabs each fit in a single row without horizontal scroll", async ({ page }) => {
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
        // The step bar: one row, inside the screen, every name whole.
        const steps = await page.locator('#steps .steps-list').evaluate((row) => ({
          scrollWidth: row.scrollWidth,
          clientWidth: row.clientWidth,
          right: row.getBoundingClientRect().right,
          tops: [...row.querySelectorAll('.step')].map((b) => Math.round(b.getBoundingClientRect().top)),
          names: [...row.querySelectorAll('.step-name')].map((n) => n.scrollWidth <= n.clientWidth + 1)
        }));
        expect(steps.scrollWidth, lang).toBe(steps.clientWidth);
        expect(steps.right).toBeLessThanOrEqual(width + 1);
        expect(new Set(steps.tops).size, lang).toBe(1);
        expect(steps.names, lang).toEqual([true, true, true, true]);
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
  await expect(toggle).toHaveAttribute('aria-controls', 'editing-panels');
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
