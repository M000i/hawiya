// «Project type» (owner's request, 2026-11-30): the user says what they build, and the preview shows only that
// type's examples. «Not decided yet» (the start) shows them all. The choice is the identity's project type, kept
// in the draft and in saved identities, and said in the description text.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');

const ALL = ['site', 'landing', 'app', 'dashboard', 'form', 'mobile', 'desktop', 'extension'];
const SCENES = {
  '': ALL,
  website: ['site', 'landing', 'form'],
  landing: ['landing'],
  'web-app': ['app', 'dashboard', 'form'],
  dashboard: ['dashboard'],
  'mobile-app': ['mobile'],
  'desktop-app': ['desktop'],
  'browser-extension': ['extension']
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
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}
const list = (page) => page.locator('#project-type');
const choose = (page, value) => list(page).selectOption(value);
const shownScenes = (page) =>
  page
    .locator('[data-preview-scene]')
    .evaluateAll((l) => l.filter((b) => !b.hidden).map((b) => b.getAttribute('data-preview-scene')));
const scene = (page) => page.evaluate(() => window.Hawiya.preview.scene());
const type = (page) => page.evaluate(() => window.Hawiya.state.identity().project.type);
const description = (page) => page.locator('#describe-text').inputValue();

test('at the start nothing is decided: every example shows and the description names no type', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(list(page)).toHaveValue('');
  expect(await list(page).evaluate((s) => s.selectedOptions[0].textContent)).toBe(ar['projectType.any']);
  await expect(list(page)).toHaveAccessibleName(ar['projectType.title']);
  expect(await list(page).locator('option').count()).toBe(Object.keys(SCENES).length);
  expect(await shownScenes(page)).toEqual(ALL);
  expect(await scene(page)).toBe('landing');
  expect(await description(page)).not.toContain('- النوع:');
  expect(errors).toEqual([]);
});

test('each type shows only its own examples, and the preview opens on its first one', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  for (const [value, scenes] of Object.entries(SCENES)) {
    await choose(page, value);
    await expect(list(page)).toHaveValue(value);
    expect(await shownScenes(page), value).toEqual(scenes);
    if (value) expect(await scene(page), value).toBe(scenes[0]);
    else expect(scenes, value).toContain(await scene(page));
    expect(await type(page), value).toBe(value || 'web-app');
  }
  // Within a type the user can still move between its examples.
  await choose(page, 'website');
  await page.locator('[data-preview-scene="form"]').click();
  expect(await scene(page)).toBe('form');
  expect(errors).toEqual([]);
});

test('a website opens on the multi-page site, also when the page is opened again', async ({ page }) => {
  await open(page);
  await choose(page, 'website');
  expect(await scene(page)).toBe('site');
  await page.locator('[data-preview-scene="landing"]').click();
  expect(await scene(page)).toBe('landing');
  await page.reload();
  await expect(list(page)).toHaveValue('website');
  expect(await scene(page)).toBe('site');
});

test('the type is said in the description, survives a reload and a ready identity, and is saved', async ({ page }) => {
  await open(page);
  await choose(page, 'mobile-app');
  expect(await description(page)).toContain('- النوع: ' + ar['describe.type.mobileApp'] + '.');
  expect(await description(page)).toContain(ar['describe.native']);
  await expect(page.locator('#approx-badge')).toBeVisible();

  await page.reload();
  await expect(list(page)).toHaveValue('mobile-app');
  expect(await shownScenes(page)).toEqual(['mobile']);
  expect(await scene(page)).toBe('mobile');

  // A ready identity changes the look, not what is being built.
  await page.locator('[data-identity="warm-friendly"]').click();
  expect(await type(page)).toBe('mobile-app');
  await expect(list(page)).toHaveValue('mobile-app');

  // Saved with the type; opened again after choosing another, the type comes back with it.
  await page.locator('#save-new-btn').click();
  await choose(page, 'desktop-app');
  expect(await shownScenes(page)).toEqual(['desktop']);
  await page.locator('#saved-list button').first().click();
  await expect(list(page)).toHaveValue('mobile-app');
  expect(await shownScenes(page)).toEqual(['mobile']);

  // Back to «not decided»: every example again, and the description says no type.
  await choose(page, '');
  expect(await shownScenes(page)).toEqual(ALL);
  expect(await description(page)).not.toContain('- النوع:');
});
