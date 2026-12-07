// The «Screens» panel (catalog plan, phases 1 and 2): a website, a web app or a mobile app can carry the screens and
// features of a domain (an online store, delivery…). The user keeps or drops them, picks each screen's form, and
// «Show» opens the screen in its example; the identity and the description follow. A domain's file loads when chosen.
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
  // The website's domains, after «No screens».
  const offered = await page.locator('#screens-domain option').evaluateAll((l) => l.map((o) => o.value));
  expect(offered).toEqual([''].concat(bp.forType('website').map((d) => d.id)));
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
  await expect.poll(() => scene(page)).toBe('account');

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

test('a mobile app offers its own domains; a domain loads when chosen and leaves the files of another type', async ({
  page
}) => {
  const errors = watchErrors(page);
  const loads = [];
  page.on('request', (r) => {
    if (/\/blueprints\/[a-z]+\.js$/.test(r.url())) loads.push(r.url().split('/').pop());
  });
  await open(page);
  expect(loads).toEqual([]);
  await page.locator('#project-type').selectOption('mobile-app');
  await openPanel(page);
  const offered = await page.locator('#screens-domain option').evaluateAll((l) => l.map((o) => o.value));
  expect(offered).toEqual([''].concat(bp.forType('mobile-app').map((d) => d.id)));
  await page.locator('#screens-domain').selectOption('delivery');
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.added']);
  expect(loads).toEqual(['delivery.js']);
  expect(await blueprint(page)).toEqual(bp.defaults('delivery'));
  const delivery = bp.get('delivery');
  await expect(page.locator('#screens-list > li')).toHaveCount(delivery.screens.length);
  const first = delivery.screens.find((x) => x.preview);
  await expect.poll(() => scene(page)).toBe(first.preview);
  await expect(page.locator('#describe-text')).toHaveValue(new RegExp('الشاشات والميزات — ' + delivery.name.ar));
  // Every «Show» opens its example.
  for (const x of delivery.screens.filter((y) => y.preview)) {
    await page.locator(`[data-screen-show="${x.id}"]`).click();
    await expect.poll(() => scene(page)).toBe(x.preview);
  }
  // A website is not offered delivery: the panel and the description leave it out, the identity keeps it.
  await page.locator('#project-type').selectOption('website');
  await expect(page.locator('#screens-domain')).toHaveValue('');
  await expect(page.locator('#screens-plan')).toBeHidden();
  await expect(page.locator('#describe-text')).not.toHaveValue(/الشاشات والميزات/);
  expect((await blueprint(page)).domain).toBe('delivery');
  // Back to a mobile app: it is there again, with no second load.
  await page.locator('#project-type').selectOption('mobile-app');
  await expect(page.locator('#screens-domain')).toHaveValue('delivery');
  await expect(page.locator('#screens-plan')).toBeVisible();
  expect(loads).toEqual(['delivery.js']);
  expect(errors).toEqual([]);
});

test('a saved domain loads after a reload, and its screens reach the files', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('website');
  await openPanel(page);
  await page.locator('#screens-domain').selectOption('news');
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.added']);
  await page.reload();
  await page.evaluate(() => new Promise((done) => window.Hawiya.state.whenReady(done)));
  await expect(page.locator('#describe-text')).toHaveValue(new RegExp('الشاشات والميزات — ' + bp.info('news').name.ar));
  await openPanel(page);
  await expect(page.locator('#screens-domain')).toHaveValue('news');
  await expect(page.locator('#screens-list > li')).toHaveCount(bp.get('news').screens.length);
  expect(errors).toEqual([]);
});

test('a dashboard offers the work tools; every «Show» of the CRM opens its example', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('dashboard');
  await openPanel(page);
  const offered = await page.locator('#screens-domain option').evaluateAll((l) => l.map((o) => o.value));
  expect(offered).toEqual([''].concat(bp.forType('dashboard').map((d) => d.id)));
  await page.locator('#screens-domain').selectOption('crm');
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.added']);
  expect(await blueprint(page)).toEqual(bp.defaults('crm'));
  const crm = bp.get('crm');
  await expect(page.locator('#screens-list > li')).toHaveCount(crm.screens.length);
  for (const x of crm.screens.filter((y) => y.preview)) {
    await page.locator(`[data-screen-show="${x.id}"]`).click();
    await expect.poll(() => scene(page)).toBe(x.preview);
  }
  await expect(page.locator('#describe-text')).toHaveValue(
    new RegExp('الشاشات والميزات — ' + crm.name.ar.replace(/[()]/g, '\\$&'))
  );
  // A web app offers it too, and keeps it.
  await page.locator('#project-type').selectOption('web-app');
  await expect(page.locator('#screens-domain')).toHaveValue('crm');
  expect(errors).toEqual([]);
});

test('a mobile app offers the restaurant; every «Show» opens its example, and a website keeps it', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('mobile-app');
  await openPanel(page);
  await page.locator('#screens-domain').selectOption('restaurant');
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.added']);
  expect(await blueprint(page)).toEqual(bp.defaults('restaurant'));
  const r = bp.get('restaurant');
  await expect(page.locator('#screens-list > li')).toHaveCount(r.screens.length);
  for (const x of r.screens.filter((y) => y.preview)) {
    await page.locator(`[data-screen-show="${x.id}"]`).click();
    await expect.poll(() => scene(page)).toBe(x.preview);
  }
  await page.locator('#project-type').selectOption('website');
  await expect(page.locator('#screens-domain')).toHaveValue('restaurant');
  await expect(page.locator('#describe-text')).toHaveValue(new RegExp('الشاشات والميزات — ' + r.name.ar));
  expect(errors).toEqual([]);
});
