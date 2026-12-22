// Task 2.8 (R-020): the first screen shows the ready identities, each in Arabic and English; one click fills
// every element with a complete identity that passes the checker, and the preview follows.
'use strict';
const { test, expect, mediumRadius } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ELEMENTS = [
  'colors',
  'modes',
  'fonts',
  'type-scale',
  'radius',
  'shadows',
  'icons',
  'buttons',
  'cards',
  'spacing',
  'direction',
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
];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
const library = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.Hawiya.data.identities)));

test('the first thing shown is the ready identity cards, each with its Arabic and English name', async ({ page }) => {
  for (const viewport of [
    { width: 1200, height: 800 },
    { width: 375, height: 800 }
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(PAGE);
    const ready = await library(page);
    const cards = page.locator('#identity-list [data-identity]');
    await expect(cards).toHaveCount(ready.length);
    // The panel open at the start (the Stage design, 2026-11-30). The strip of ready identities is in view without
    // scrolling (the step bar, 2026-12-09), and on a wide screen the panel's first card too.
    const first = await page.evaluate(() => {
      const open = document.querySelector('#controls > .tray-panel:not([hidden])');
      return open.id === 'panel-identities' && open.contains(document.getElementById('identity-list'));
    });
    expect(first).toBe(true);
    const chip = await page.locator('#ready-strip-list [data-strip-identity]').first().boundingBox();
    expect(chip.y + chip.height).toBeLessThan(viewport.height);
    const top = await cards.first().boundingBox();
    if (viewport.width >= 1120) expect(top.y + top.height).toBeLessThan(viewport.height);

    for (const lang of ['ar', 'en']) {
      for (const r of ready) {
        const card = page.locator(`[data-identity="${r.id}"]`);
        await expect(card.locator('.identity-name')).toHaveText(r.name.ar);
        await expect(card.locator('.identity-name')).toHaveAttribute('lang', 'ar');
        await expect(card.locator('.identity-name-en')).toHaveText(r.name.en);
        await expect(card.locator('.identity-name-en')).toHaveAttribute('lang', 'en');
        if (r.description) await expect(card.locator('.identity-desc')).toHaveText(r.description[lang]);
      }
      if (lang === 'ar') await page.locator('#lang-toggle').click();
    }
    await page.evaluate(() => localStorage.clear());
  }
});

test('the catalog filter shows exactly the 40 new identities and still lets them be applied', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(PAGE);

  const filter = page.locator('#identity-filter');
  const all = filter.locator('[data-identity-filter="all"]');
  const recent = filter.locator('[data-identity-filter="new"]');
  const catalog = page.locator('#identity-list');
  const cards = catalog.locator('[data-identity]');
  const newIds = (await library(page))
    .filter((entry) => entry.isNew === true)
    .map((entry) => entry.id)
    .sort();
  const displayedIds = () => cards.evaluateAll((items) => items.map((item) => item.dataset.identity).sort());
  const appliedName = () => page.evaluate(() => window.Hawiya.state.identity().name);

  expect(newIds).toHaveLength(40);
  await expect(cards).toHaveCount(85);
  await expect(all).toContainText('كل الهويات');
  await expect(recent).toContainText('الهويات الجديدة');
  await expect(all).toHaveAttribute('aria-checked', 'true');
  const originalName = await appliedName();

  await all.press('End');
  await expect(recent).toBeFocused();
  await expect(recent).toHaveAttribute('aria-checked', 'true');
  await expect(cards).toHaveCount(40);
  expect(await displayedIds()).toEqual(newIds);
  expect(await appliedName()).toBe(originalName);

  await page.locator('#lang-toggle').click();
  await expect(all).toContainText('All identities');
  await expect(recent).toContainText('New identities');
  await expect(recent).toHaveAttribute('aria-checked', 'true');
  await expect(cards).toHaveCount(40);
  expect(await displayedIds()).toEqual(newIds);

  const station = catalog.locator('[data-identity="station-route"]');
  await station.click();
  await expect(station).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-preview-scene="landing"]')).toHaveAttribute('aria-checked', 'true');
  await page.locator('[data-preview-scene="identity-layout"]').click();
  await expect(page.locator('#preview [data-layout="station-route"]')).toBeVisible();

  await all.click();
  await expect(all).toHaveAttribute('aria-checked', 'true');
  await expect(cards).toHaveCount(85);
  await expect(station).toHaveAttribute('aria-checked', 'true');
});

test('one click fills all elements with a complete, valid identity and the preview follows', async ({ page }) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('[data-preview-mode="light"]').click();
  const ready = await library(page);
  const landing = page.locator('[data-preview-scene="landing"]');
  const layoutTab = page.locator('[data-preview-scene="identity-layout"]');
  for (const r of [...ready].reverse()) {
    await page.locator(`[data-identity="${r.id}"]`).click();
    const result = await page.evaluate(() => {
      const id = window.Hawiya.state.identity();
      return { id, verdict: window.Hawiya.validate.check('identity', id) };
    });
    expect(result.verdict.valid, JSON.stringify(result.verdict.errors)).toBe(true);
    expect(Object.keys(result.id.selections)).toEqual(ELEMENTS);
    for (const e of ELEMENTS) {
      // What the identity adjusts of its templates comes with it (the scroll story of the product ones, phase 9).
      const own = (r.overrides || {})[e];
      expect(result.id.selections[e]).toEqual({ template: r.templates[e], ...(own ? { overrides: own } : {}) });
    }
    await expect(page.locator(`[data-identity="${r.id}"]`)).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#identity-list [data-identity][aria-checked="true"]')).toHaveCount(1);
    await expect(landing).toHaveAttribute('aria-checked', 'true');
    if (r.layout) {
      expect(result.id.extensions.layout).toEqual({ id: r.id, name: r.name, description: r.description });
      await layoutTab.click();
      const layout = page.locator(`#preview [data-layout="${r.id}"]`);
      await expect(layout.locator('h2').first()).toHaveText(r.name.ar);
      await expect(layout.locator('.identity-layout-body > *')).toHaveCount(1);
      await landing.click();
    } else {
      expect(result.id.extensions.layout).toBeUndefined();
    }
    // The preview shows this identity: its button corners and fill.
    const scene = await page.evaluate(() => {
      const b = document.getElementById('preview').shadowRoot.querySelector('.hw-btn');
      const cs = getComputedStyle(b);
      return { radius: cs.borderTopLeftRadius, fill: cs.backgroundColor, outline: cs.borderTopColor };
    });
    // Its button: the corners its recipe names (an identity radius or none) and the fill its recipe names, in the
    // identity's light colors (task 3.14: ten identities, buttons of every kind).
    const recipe = await page.evaluate(
      (id) => window.Hawiya.library.find('buttons', id).recipe.css,
      r.templates.buttons
    );
    const own = /\.hw-btn\{([^}]*)\}/.exec(recipe)[1];
    const corner = /border-radius:(?:var\(--radius-([a-z]+)\)|0)/.exec(own);
    const radii = result.id.tokens.radius;
    expect(scene.radius).toBe(corner[1] ? (corner[1] === 'full' ? `${radii.full}px` : `${radii[corner[1]]}px`) : '0px');
    const light = result.id.tokens.color.light;
    const fillRole = (/(?:^|;)background:var\(--color-([a-z-]+)\)/.exec(own) || [])[1];
    const want = fillRole ? light[fillRole.replace(/-([a-z])/g, (m, c) => c.toUpperCase())] : null;
    if (want) expect(scene.fill).toBe(rgb(want));
    else expect(scene.fill).toBe('rgba(0, 0, 0, 0)'); // transparent: the page shows through
    // The prototype controls follow too.
    // (Read from the page: the quick font list is in another panel, and opening it for every identity would only slow this.)
    const fontChecked = await page.evaluate(
      (value) => document.querySelector(`#fonts input[value="${value}"]`).checked,
      r.templates.fonts
    );
    expect(fontChecked).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('changing a ready identity keeps the chosen preview scene', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('website');
  const catalog = page.locator('#identity-list');
  const layoutTab = page.locator('[data-preview-scene="identity-layout"]');
  for (const [scene, id] of [
    ['store', 'station-route'],
    ['landing', 'glass-navigation'],
    ['blog', 'dot-matrix-display']
  ]) {
    const sceneTab = page.locator(`[data-preview-scene="${scene}"]`);
    const identity = catalog.locator(`[data-identity="${id}"]`);
    await sceneTab.click();
    await identity.click();
    await expect(identity).toHaveAttribute('aria-checked', 'true');
    await expect(sceneTab).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator(`#preview [data-scene="${scene}"]`)).toBeVisible();
  }

  await layoutTab.click();
  await expect(page.locator('#preview [data-layout="dot-matrix-display"]')).toBeVisible();
  await catalog.locator('[data-identity="station-route"]').click();
  await expect(layoutTab).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#preview [data-layout="station-route"]')).toBeVisible();

  await catalog.locator('[data-identity="calm-corporate"]').click();
  await expect(layoutTab).toBeHidden();
  await expect(page.locator('[data-preview-scene="blog"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#preview [data-scene="blog"]')).toBeVisible();
});

test('a layout stays with the identity through project type, language, editing, reload and export', async ({
  page
}) => {
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('mobile-app');
  const route = page.locator('[data-identity="station-route"]');
  const mobileTab = page.locator('[data-preview-scene="mobile"]');
  const layoutTab = page.locator('[data-preview-scene="identity-layout"]');
  await route.click();
  await expect(mobileTab).toHaveAttribute('aria-checked', 'true');
  await layoutTab.click();
  const preview = page.locator('#preview [data-layout="station-route"]');
  await expect(preview.locator('h2').first()).toHaveText('محطة ومسار');
  await expect(layoutTab).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#describe-text')).toHaveValue(/تكوين الواجهة/);

  await page.locator('#lang-toggle').click();
  await page.locator('[data-preview-lang="en"]').click();
  const title = (await library(page)).find((entry) => entry.id === 'station-route').name.en;
  await expect(preview.locator('h2').first()).toHaveText(title);
  await expect(page.locator('#describe-text')).toHaveValue(/Interface layout/);

  await page.reload();
  await expect(route).toHaveAttribute('aria-checked', 'true');
  await expect(mobileTab).toHaveAttribute('aria-checked', 'true');
  await layoutTab.click();
  await expect(preview).toBeVisible();
  await page.locator('#export-btn').click();
  await expect(page.locator('html')).toHaveAttribute('data-hawiya-export', 'ready');
  const files = await page.evaluate(() => window.hawiyaExport.files);
  expect(JSON.parse(files['identity.json']).extensions.layout.id).toBe('station-route');
  expect(files['DESIGN.md']).toContain(title);
  expect(files['style-guide.html']).toContain('data-section="layout"');

  await page.locator('[data-identity="calm-corporate"]').click();
  await expect(layoutTab).toBeHidden();
  await expect(page.locator('#preview [data-layout]')).toHaveCount(0);
});

test('one click gives a valid exported file', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('#export-btn').click();
  await expect(page.locator('html')).toHaveAttribute('data-hawiya-export', 'ready');
  const name = await page.evaluate(() => JSON.parse(window.hawiyaExport.files['identity.json']).name);
  expect(name).toBe('ودود ناعم');
});

test('adjustments are cleared by a click; a name the user typed is kept', async ({ page }) => {
  await page.goto(PAGE);
  const calm = page.locator('[data-identity="calm-corporate"]');
  await expect(calm).toHaveAttribute('aria-checked', 'true');
  const radius = await mediumRadius(page);
  await radius.fill('22');
  await expect(calm).toHaveAttribute('aria-checked', 'false');
  await calm.click();
  await expect(calm).toHaveAttribute('aria-checked', 'true');
  expect(await page.evaluate(() => window.Hawiya.state.choices().selections.radius)).toEqual({
    template: 'radius-medium'
  });

  // The default name follows the identity picked…
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(page.locator('#identity-name')).toHaveValue('ودود ناعم');
  // …but a name the user typed is theirs.
  await page.locator('#identity-name').fill('متجر الورد');
  await calm.click();
  await expect(page.locator('#identity-name')).toHaveValue('متجر الورد');
  // The choice is saved as the draft like any other.
  await page.reload();
  await expect(calm).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#identity-name')).toHaveValue('متجر الورد');
});
