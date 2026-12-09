// «What are you building?» (owner's request, 2026-11-30; picker/js/ui/welcome.js): the first visit asks the project
// type before the page, in a modal dialog, and opens the page on that type's examples. The bar's list stays. Any
// answer is remembered, and a draft that holds a chosen type never asks.
// These tests use the plain runner and open the page as …/index.html?welcome: the other spec files mark the welcome
// as answered before the page loads (stage-test.js) unless the address asks for it.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href + '?welcome';
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const AXE = require.resolve('axe-core/axe.min.js');

const TYPES = [
  'website',
  'landing',
  'web-app',
  'dashboard',
  'mobile-app',
  'tablet-app',
  'pos-kiosk',
  'desktop-app',
  'browser-extension',
  'email',
  ''
];
const NAME = {
  website: 'projectType.website',
  landing: 'projectType.landing',
  'web-app': 'projectType.webApp',
  dashboard: 'projectType.dashboard',
  'mobile-app': 'projectType.mobileApp',
  'tablet-app': 'projectType.tabletApp',
  'pos-kiosk': 'projectType.posKiosk',
  'desktop-app': 'projectType.desktopApp',
  'browser-extension': 'projectType.browserExtension',
  email: 'projectType.email',
  '': 'projectType.any'
};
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
// The page has started (the welcome, when it asks, is up by then: both start on the same «ready»).
const started = (page) => expect(page.locator('#project-type option')).toHaveCount(TYPES.length);
const dialog = (page) => page.locator('#welcome');
const option = (page, type) => page.locator(`#welcome .welcome-option[data-type="${type}"]`);
const shownScenes = (page) =>
  page
    .locator('[data-preview-scene]')
    .evaluateAll((l) => l.filter((b) => !b.hidden).map((b) => b.getAttribute('data-preview-scene')));

test('the first visit asks the project type before anything else, in a dialog that keeps the focus', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await started(page);
  await expect(dialog(page)).toBeVisible();
  expect(await dialog(page).evaluate((d) => d.open && d.matches(':modal'))).toBe(true);
  await expect(dialog(page)).toHaveAccessibleName(ar['welcome.title']);
  await expect(dialog(page)).toHaveAccessibleDescription(ar['welcome.lead']);
  await expect(page.locator('#welcome-title')).toBeFocused();

  // Eight answers: the bar list's names, each with its line, «Not decided yet» last.
  const cards = await page
    .locator('#welcome .welcome-option')
    .evaluateAll((l) =>
      l.map((b) => [
        b.getAttribute('data-type'),
        b.querySelector('.welcome-name').textContent,
        b.querySelector('.welcome-note').textContent
      ])
    );
  expect(cards.map((c) => c[0])).toEqual(TYPES);
  for (const [type, name, note] of cards) {
    expect(name).toBe(ar[NAME[type]]);
    expect(note).toBe(ar['welcome.note.' + NAME[type].split('.')[1]]);
  }
  // Named by all it shows (what voice control users read out): the type, then its line.
  const name = await option(page, 'mobile-app').evaluate((b) => b.textContent);
  expect(name).toBe(ar['projectType.mobileApp'] + ar['welcome.note.mobileApp']);
  await expect(option(page, 'mobile-app')).toHaveAccessibleName(
    new RegExp('^' + ar['projectType.mobileApp'] + '\\s*' + ar['welcome.note.mobileApp'].replace('.', '\\.'))
  );

  // From the question, Tab goes through the eight answers in order; Shift+Tab goes back to the language key.
  const order = [];
  for (let i = 0; i < TYPES.length; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => document.activeElement.getAttribute('data-type')));
  }
  expect(order).toEqual(TYPES);
  for (let i = 0; i < TYPES.length; i++) await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#welcome-lang')).toBeFocused();
  // The page behind cannot be reached.
  const hit = await page.locator('#project-type').evaluate((s) => {
    const r = s.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return at === s || s.contains(at);
  });
  expect(hit).toBe(false);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  expect(errors).toEqual([]);
});

test('a website opens on its first example, the multi-page site, not on the landing page', async ({ page }) => {
  await open(page);
  await option(page, 'website').click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await shownScenes(page)).toEqual(['site', 'store', 'blog', 'landing', 'form', 'account']);
  expect(await page.evaluate(() => window.Hawiya.preview.scene())).toBe('site');
});

test('choosing a type opens the page on its examples, points at the bar list, and is not asked again', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await option(page, 'mobile-app').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator('#project-type')).toHaveValue('mobile-app');
  await expect(page.locator('#project-type')).toBeFocused();
  expect(await shownScenes(page)).toEqual([
    'mobile',
    'wallet',
    'delivery',
    'fitness',
    'travel',
    'account-mobile',
    'app-flows'
  ]);
  expect(await page.evaluate(() => window.Hawiya.preview.scene())).toBe('mobile');
  expect(await page.locator('#describe-text').inputValue()).toContain(ar['describe.type.mobileApp']);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');

  await page.reload();
  await started(page);
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator('#project-type')).toHaveValue('mobile-app');
  // The chosen type alone keeps it closed (a draft from before the welcome existed, say).
  await page.evaluate(() => localStorage.removeItem('hawiya.welcome'));
  await page.reload();
  await started(page);
  await expect(dialog(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('«Not decided yet» and Esc open every example, and are remembered as answers', async ({ page }) => {
  await open(page);
  await option(page, '').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator('#project-type')).toHaveValue('');
  expect(await shownScenes(page)).toEqual(ALL);
  await page.reload();
  await started(page);
  await expect(dialog(page)).toHaveCount(0);

  await page.evaluate(() => localStorage.removeItem('hawiya.welcome'));
  await page.reload();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator('#project-type')).toHaveValue('');
  expect(await shownScenes(page)).toEqual(ALL);
  expect(await page.evaluate(() => localStorage.getItem('hawiya.welcome'))).toBe('answered');
});

test('the language key inside it switches the whole page; the drawings turn with the reading direction and take the identity color', async ({
  page
}) => {
  await open(page);
  const turn = () =>
    option(page, 'dashboard')
      .locator('svg')
      .evaluate((s) => getComputedStyle(s).transform);
  expect(await turn()).toBe('matrix(-1, 0, 0, 1, 0, 0)');
  await page.locator('#welcome-lang').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#welcome-title')).toHaveText(en['welcome.title']);
  await expect(option(page, 'dashboard').locator('.welcome-name')).toHaveText(en['projectType.dashboard']);
  await expect(option(page, 'dashboard').locator('.welcome-note')).toHaveText(en['welcome.note.dashboard']);
  await expect(page.locator('#welcome-lang')).toHaveText(en['lang.switchTo']);
  await expect(page.locator('#welcome-lang')).toHaveAttribute('lang', 'ar');
  expect(await turn()).toBe('none');

  const primary = await page.evaluate(() => window.Hawiya.state.identity().tokens.color.light.primary);
  const rgb = `rgb(${[1, 3, 5].map((i) => parseInt(primary.slice(i, i + 2), 16)).join(', ')})`;
  const fill = await option(page, 'landing')
    .locator('.wf-accent')
    .first()
    .evaluate((r) => getComputedStyle(r).fill);
  expect(fill).toBe(rgb);
  // The choice keeps the language.
  await option(page, 'landing').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#project-type')).toHaveValue('landing');
});

test('it fits every screen: four columns on a wide one, two in between, one list on a phone', async ({ page }) => {
  for (const [width, height, columns] of [
    [1440, 900, 4],
    [1000, 700, 4],
    [800, 900, 2],
    [375, 800, 1],
    [360, 640, 1]
  ]) {
    await page.setViewportSize({ width, height });
    await open(page);
    await expect(dialog(page)).toBeVisible();
    // (Measured once it has risen into place.)
    await page.evaluate(() =>
      Promise.all(
        document
          .getElementById('welcome')
          .getAnimations({ subtree: true })
          .map((a) => a.finished)
      )
    );
    const m = await page.evaluate(() => {
      const d = document.getElementById('welcome');
      const boxes = [...d.querySelectorAll('.welcome-option')].map((b) => b.getBoundingClientRect());
      const r = d.getBoundingClientRect();
      return {
        columns: new Set(boxes.map((b) => Math.round(b.left))).size,
        over: d.scrollWidth - d.clientWidth,
        outside: boxes.filter((b) => b.left < r.left - 1 || b.right > r.right + 1).length,
        short: boxes.filter((b) => b.height < 44).length,
        dialog: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
        screen: [window.innerWidth, window.innerHeight]
      };
    });
    expect([width, m.columns, m.over, m.outside, m.short]).toEqual([width, columns, 0, 0, 0]);
    // A phone: the question takes the whole screen.
    if (width < 760) expect(m.dialog).toEqual([0, 0].concat(m.screen));
    // Every answer can be reached: the last one scrolls into view inside the dialog.
    await option(page, '').scrollIntoViewIfNeeded();
    await expect(option(page, '')).toBeInViewport();
  }
});

for (const st of [
  { name: 'ar light 1440', width: 1440, height: 900, lang: 'ar', scheme: 'light' },
  { name: 'en dark 375', width: 375, height: 800, lang: 'en', scheme: 'dark' }
]) {
  test(`axe-core finds no accessibility problem in the welcome: ${st.name}`, async ({ page }) => {
    await page.setViewportSize({ width: st.width, height: st.height });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: st.scheme });
    await open(page);
    await expect(dialog(page)).toBeVisible();
    if (st.lang === 'en') await page.locator('#welcome-lang').click();
    await expect(page.locator('html')).toHaveAttribute('lang', st.lang);
    await page.addScriptTag({ path: AXE });
    const problems = await page.evaluate(async () => {
      const r = await window.axe.run({ include: [['#welcome']] });
      return r.violations.map((v) => ({ rule: v.id, where: v.nodes.slice(0, 5).map((n) => n.target.join(' > ')) }));
    });
    expect(problems).toEqual([]);
  });
}
