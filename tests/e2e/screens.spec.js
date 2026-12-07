// The «Screens» panel (catalog plan, phase 1): a website can carry the screens and features of an online store. The
// user keeps or drops them, picks each screen's form, and «Show» opens the screen in the example; the identity and
// the description follow.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const bp = require('../../picker/js/core/blueprints.js');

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
  await page.evaluate(() => new Promise((done) => window.Hawiya.state.whenReady(done)));
}
const blueprint = (page) => page.evaluate(() => window.Hawiya.state.identity().extensions.blueprint || null);
const scene = (page) => page.evaluate(() => window.Hawiya.preview.scene());
const storePage = (page) =>
  page.evaluate(() => {
    const sh = document.getElementById('preview').shadowRoot;
    return sh.querySelector('h1') ? sh.querySelector('h1').textContent : '';
  });
async function openPanel(page) {
  await page.locator('#tab-screens').click();
  await expect(page.locator('#panel-screens')).toBeVisible();
}

test('the tab sits between the identity and the color, and offers the screens to a website only', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const tabs = await page.locator('#dock [role="tab"]').evaluateAll((l) => l.map((t) => t.getAttribute('data-tab')));
  expect(tabs.slice(0, 3)).toEqual(['identities', 'screens', 'color']);
  await openPanel(page);
  await expect(page.locator('#screens-title')).toHaveText(ar['screens.title']);
  // No type chosen: a note and a key that makes it a website.
  await expect(page.locator('#screens-other')).toBeVisible();
  await expect(page.locator('#screens-body')).toBeHidden();
  await page.locator('#screens-website').click();
  expect(await page.evaluate(() => window.Hawiya.state.identity().project.type)).toBe('website');
  await expect(page.locator('#screens-body')).toBeVisible();
  await expect(page.locator('#screens-domain')).toBeFocused();
  await expect(page.locator('#screens-plan')).toBeHidden();
  expect(await blueprint(page)).toBe(null);
  expect(errors).toEqual([]);
});

test('choosing the store adds its screens and features, and opens the store', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('website');
  await openPanel(page);
  await page.locator('#screens-domain').selectOption('store');
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.added']);
  expect(await blueprint(page)).toEqual(bp.defaults('store'));
  const store = bp.get('store');
  await expect(page.locator('#screens-list > li')).toHaveCount(store.screens.length);
  await expect(page.locator('#screens-features > li')).toHaveCount(store.features.length);
  expect(await scene(page)).toBe('store');
  // The core screens cannot be dropped; the others can.
  for (const s of store.screens) {
    const box = page.locator(`[data-screen-keep="${s.id}"]`);
    await expect(box).toBeChecked();
    if (s.required) await expect(box).toBeDisabled();
    else await expect(box).toBeEnabled();
  }
  // The description says it.
  await expect(page.locator('#describe-text')).toHaveValue(/الشاشات والميزات — متجر إلكتروني/);
  expect(errors).toEqual([]);
});

test('a screen and a feature dropped or added reach the identity, and stay after a reload', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('website');
  await openPanel(page);
  await page.locator('#screens-domain').selectOption('store');
  await page.locator('[data-screen-keep="admin"]').uncheck();
  await expect(page.locator('[data-screen="admin"]')).toHaveAttribute('data-dropped', '');
  await page.locator('[data-feature="newsletter"]').check();
  await page.locator('[data-feature="coupon"]').uncheck();
  let b = await blueprint(page);
  expect(b.screens).not.toContain('admin');
  expect(b.features).toContain('newsletter');
  expect(b.features).not.toContain('coupon');
  await page.reload();
  await page.evaluate(() => new Promise((done) => window.Hawiya.state.whenReady(done)));
  b = await blueprint(page);
  expect(b.screens).not.toContain('admin');
  expect(b.features).toContain('newsletter');
  await openPanel(page);
  await expect(page.locator('[data-screen-keep="admin"]')).not.toBeChecked();
  await expect(page.locator('[data-feature="newsletter"]')).toBeChecked();
  // «No screens» takes them out; the look stays.
  await page.locator('#screens-domain').selectOption('');
  expect(await blueprint(page)).toBe(null);
  await expect(page.locator('#screens-plan')).toBeHidden();
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.removed']);
  expect(errors).toEqual([]);
});

test('a screen form changes the identity and opens that screen; «Show» opens each screen', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('website');
  await openPanel(page);
  await page.locator('#screens-domain').selectOption('store');

  const category = page.locator('[data-screen="category"]');
  await category.locator('[data-screen-form="list"]').click();
  await expect(category.locator('[data-screen-form="list"]')).toHaveAttribute('aria-checked', 'true');
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.site.commerce.productCard)).toBe('list');
  expect(await page.evaluate(() => window.Hawiya.state.chosen().includes('commerce'))).toBe(true);
  expect(await scene(page)).toBe('store');
  await expect.poll(() => storePage(page)).toBe('كل المنتجات');

  await page.locator('[data-screen="checkout"] [data-screen-form="one-page"]').click();
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.site.commerce.checkout)).toBe('one-page');
  await expect.poll(() => storePage(page)).toBe('إتمام الطلب');

  await page.locator('[data-screen="signin"] [data-screen-form="phone"]').click();
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.account.layout)).toBe('phone');
  expect(await scene(page)).toBe('account');

  await page.locator('[data-screen-show="wishlist"]').click();
  await expect.poll(() => scene(page)).toBe('store');
  await expect.poll(() => storePage(page)).toBe('قائمة الأمنيات');
  await page.locator('[data-screen-show="orders"]').click();
  await expect.poll(() => storePage(page)).toBe('تتبّع طلبك');
  // The admin dashboard is written in the files but has no example.
  await expect(page.locator('[data-screen-show="admin"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the panel follows the language', async ({ page }) => {
  await open(page);
  await page.locator('#project-type').selectOption('website');
  await openPanel(page);
  await page.locator('#screens-domain').selectOption('store');
  await expect(page.locator('[data-screen="home"] .screen-name')).toHaveText('الرئيسية');
  await page.evaluate(() => window.Hawiya.i18n.setLang('en'));
  await expect(page.locator('[data-screen="home"] .screen-name')).toHaveText('Home');
  await expect(page.locator('#screens-title')).toHaveText('Screens and features');
  await expect(page.locator('[data-screen="home"] [data-screen-keep]')).toBeChecked();
});
