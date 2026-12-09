// «Project type» (owner's request, 2026-11-30): the user says what they build, and the preview shows only that
// type's examples, five or more. «Not decided yet» (the start) shows one example of each kind. The choice is the identity's project type, kept
// in the draft and in saved identities, and said in the description text.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');

const ALL = [
  'site',
  'landing',
  'app',
  'dashboard',
  'form',
  'mobile',
  'tablet-notes',
  'pos-cafe',
  'desktop',
  'extension',
  'email-welcome'
];
const LEAD = (s) => ({ 'tablet-notes': 'tablet', 'pos-cafe': 'pos', 'email-welcome': 'email' })[s] || s;
// Five examples or more for each type (owner, 2026-11-30: «every project type at least 5 examples»); the account
// screens (add-ons batch 3) are the sixth of websites, web apps and mobile apps, the operations centre (add-ons
// batch 4) the sixth dashboard, the price tracker (add-ons batch 8) the sixth browser extension.
const SCENES = {
  '': ALL,
  website: ['site', 'store', 'blog', 'landing', 'form', 'account'],
  landing: ['landing', 'promo', 'course', 'event', 'launch'],
  'web-app': ['app', 'chat', 'mail', 'dashboard', 'form', 'account', 'workspace'],
  dashboard: ['dashboard', 'analytics', 'finance', 'sales', 'servers', 'operations'],
  'mobile-app': ['mobile', 'wallet', 'delivery', 'fitness', 'travel', 'account-mobile', 'app-flows'],
  // Catalog plan, phase 7: the tablet app.
  'tablet-app': ['tablet-notes', 'tablet-mail', 'tablet-lessons', 'tablet-clinic', 'tablet-sales'],
  // Batch 2: the points of sale and kiosks.
  'pos-kiosk': ['pos-cafe', 'pos-retail', 'pos-tables', 'kiosk-order', 'kiosk-checkin'],
  'desktop-app': ['desktop', 'calendar', 'music', 'files', 'photos'],
  'browser-extension': ['extension', 'passwords', 'translate', 'blocker', 'tabs', 'pricewatch'],
  // Batch 3: emails.
  email: ['email-welcome', 'email-order', 'email-invoice', 'email-reset', 'email-newsletter']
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
  // The list answers once the page is ready (project-type.js starts with the state); a choice made before that is
  // not taken, and «not decided» opens on the same first example, so a test would not notice it.
  await page.evaluate(() => new Promise((done) => window.Hawiya.state.whenReady(done)));
}
const list = (page) => page.locator('#project-type');
const choose = (page, value) => list(page).selectOption(value);
const shownScenes = (page) =>
  page
    .locator('[data-preview-scene]')
    .evaluateAll((l) => l.filter((b) => !b.hidden).map((b) => b.getAttribute('data-preview-scene')));
const scene = (page) => page.evaluate(() => window.Hawiya.preview.scene());
const type = (page) => page.evaluate(() => window.Hawiya.state.identity().project.type);
// The description is part of the pack's tools, which load when needed (loader.js): asked for here.
const description = async (page) => {
  await page.evaluate(() => window.Hawiya.load.group('pack'));
  return page.locator('#describe-text').inputValue();
};

test('at the start nothing is decided: one example of each kind shows and the description names no type', async ({
  page
}) => {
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

// A type's own examples are named by what they are; a shared one keeps its general name; «Not decided» names the
// kinds. The names follow the interface language.
test('the example keys are named by what they show, in the tool language', async ({ page }) => {
  const en = require('../../picker/i18n/en.js');
  await open(page);
  const names = () =>
    page
      .locator('[data-preview-scene]')
      .evaluateAll((l) => l.filter((b) => !b.hidden).map((b) => b.textContent.trim()));
  // The tablet's and the cashier's lead keys are named by the device (their first examples are the notes and the café).
  expect(await names()).toEqual(ALL.map((s) => ar['preview.scene.' + LEAD(s)]));
  await choose(page, 'tablet-app');
  expect(await names()).toEqual(
    ['Notes', 'Mail', 'Lessons', 'Clinic', 'Sales'].map((n) => ar['preview.example.tablet' + n])
  );
  await choose(page, 'pos-kiosk');
  expect(await names()).toEqual(
    ['posCafe', 'posRetail', 'posTables', 'kioskOrder', 'kioskCheckin'].map((n) => ar['preview.example.' + n])
  );
  await choose(page, 'mobile-app');
  expect(await names()).toEqual(
    SCENES['mobile-app'].map((s) => ar['preview.example.' + s.replace('-mobile', 'Mobile').replace('-flows', 'Flows')])
  );
  // The workspace (add-ons batch 7) is the seventh web app, named by what it is.
  await choose(page, 'web-app');
  expect((await names()).slice(-2)).toEqual([ar['preview.example.account'], ar['preview.example.workspace']]);
  await choose(page, 'website');
  expect(await names()).toEqual([
    ar['preview.example.site'],
    ar['preview.example.store'],
    ar['preview.example.blog'],
    ar['preview.scene.landing'],
    ar['preview.scene.form'],
    ar['preview.example.account']
  ]);
  await page.locator('#lang-toggle').click();
  expect(await names()).toEqual([
    en['preview.example.site'],
    en['preview.example.store'],
    en['preview.example.blog'],
    en['preview.scene.landing'],
    en['preview.scene.form'],
    en['preview.example.account']
  ]);
  await choose(page, '');
  expect(await names()).toEqual(ALL.map((s) => en['preview.scene.' + LEAD(s)]));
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
  expect(await shownScenes(page)).toEqual(SCENES['mobile-app']);
  expect(await scene(page)).toBe('mobile');

  // A ready identity changes the look, not what is being built.
  await page.locator('[data-identity="warm-friendly"]').click();
  expect(await type(page)).toBe('mobile-app');
  await expect(list(page)).toHaveValue('mobile-app');

  // Saved with the type; opened again after choosing another, the type comes back with it.
  await page.locator('#save-new-btn').click();
  await choose(page, 'desktop-app');
  expect(await shownScenes(page)).toEqual(SCENES['desktop-app']);
  await page.locator('#saved-list button').first().click();
  await expect(list(page)).toHaveValue('mobile-app');
  expect(await shownScenes(page)).toEqual(SCENES['mobile-app']);

  // Back to «not decided»: every example again, and the description says no type.
  await choose(page, '');
  expect(await shownScenes(page)).toEqual(ALL);
  expect(await description(page)).not.toContain('- النوع:');
});

// Catalog plan, phase 1: a chosen type keeps only its own parts in the description (scope.js); «Not decided yet»
// describes every part the identity has.
test('the description keeps only the chosen type’s parts', async ({ page }) => {
  await open(page);
  const heads = async () => {
    const s = await description(page);
    return ['describe.site', 'describe.app', 'describe.browserExt'].filter((k) => s.includes(ar[k] + ':'));
  };
  const all = await heads();
  expect(all).toEqual(['describe.site', 'describe.app', 'describe.browserExt']);
  await choose(page, 'website');
  expect(await heads()).toEqual(['describe.site']);
  await choose(page, 'mobile-app');
  expect(await heads()).toEqual(['describe.app']);
  await choose(page, 'browser-extension');
  expect(await heads()).toEqual(['describe.browserExt']);
  await choose(page, '');
  expect(await heads()).toEqual(all);
});
