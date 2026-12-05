'use strict';

const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const interfaceSystem = require('../../picker/js/core/interface-system.js');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const step = (page, id) => page.locator(`[data-system-screen="${id}"]`);
const demo = (page) => page.locator('#system-demo .shipping-demo');
const outcome = (page) => page.locator('#system-outcome');
const city = (page) => page.locator('#shipping-demo-city');
const street = (page) => page.locator('#shipping-demo-street');
const offline = (page) => page.locator('#shipping-demo-offline');
const save = (page) => page.locator('#shipping-demo-save');
const status = (page) => page.locator('#shipping-demo-status');
const savedFlow = (page) => page.evaluate(() => window.Hawiya.state.identity().extensions.interfaceFlow);

test.use({ reducedMotion: 'reduce' });

async function open(page) {
  await page.addInitScript(() => localStorage.setItem('hawiya.welcome', 'answered'));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}

test('System links the screen map, the live example and the existing details catalog', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.locator('#project-type').selectOption('website');
  const blog = page.locator('[data-preview-scene="blog"]');
  await blog.click();
  const system = page.locator('#tab-advanced');
  await expect(system).toHaveAccessibleName('النظام');
  await system.press('Enter');
  await expect(system).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'نظام الواجهة' })).toBeVisible();
  await expect(page.locator('#system-catalog-view')).toBeHidden();
  await expect(step(page, 'shipping')).toHaveAttribute('aria-current', 'step');
  for (const id of ['cart', 'review', 'shipping']) {
    await step(page, id).press('Enter');
    await expect(step(page, id)).toHaveAttribute('aria-current', 'step');
    await expect(demo(page)).toHaveAttribute('data-shipping-screen', id);
  }

  const define = interfaceSystem.contract('shipping-review', 'ar');
  const states = page.locator('#system-states');
  await states.locator('summary').press('Enter');
  await expect(
    states.getByText(define.states.find((state) => state.id === 'offline').rule, { exact: true })
  ).toBeVisible();
  await page.locator('#system-criteria summary').press('Enter');
  await expect(page.locator('#system-acceptance li').first()).toBeVisible();
  await expect(page.locator('#system-acceptance')).toContainText(define.acceptance[0]);

  await page.locator('#system-catalog-tab').click();
  await expect(page.locator('#catalog-group')).toBeVisible();
  await expect(demo(page)).toBeHidden();
  const launcher = page.getByRole('button', { name: 'اختبر المسار' });
  await launcher.press('Enter');
  await expect(demo(page)).toBeVisible();
  await expect(blog).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#preview [data-scene="blog"]')).toBeVisible();
});

for (const lang of ['ar', 'en']) {
  test(`the 320px shipping example keeps edits through a simulated outage and retries (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.clock.install();
    await open(page);
    if (lang === 'en') await page.locator('#lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    await page.getByRole('button', { name: lang === 'en' ? 'Test flow' : 'اختبر المسار' }).click();
    await expect(demo(page)).toHaveAttribute('data-shipping-state', 'ready');
    await expect(page.locator('#tab-advanced')).toHaveAccessibleName(lang === 'en' ? 'System' : 'النظام');
    await expect(status(page)).toHaveAttribute('role', 'status');

    await city(page).fill('');
    await save(page).press('Enter');
    await expect(demo(page)).toHaveAttribute('data-shipping-state', 'invalid');
    await expect(city(page)).toBeFocused();
    await expect(city(page)).toHaveAttribute('aria-invalid', 'true');

    const address = lang === 'ar' ? ['مدينة الاختبار', 'شارع تجريبي 10'] : ['Example City', '10 Demo Street'];
    await city(page).fill(address[0]);
    await street(page).fill(address[1]);
    await offline(page).check();
    await page.clock.pauseAt(Date.now() + 1000);
    await save(page).click();
    await expect(demo(page)).toHaveAttribute('data-shipping-state', 'saving');
    await expect(save(page)).toBeDisabled();
    await page.clock.runFor(1000);
    await expect(demo(page)).toHaveAttribute('data-shipping-state', 'offline');
    await expect(step(page, 'shipping')).toHaveAttribute('aria-current', 'step');
    await expect(save(page)).toHaveAccessibleName(lang === 'en' ? 'Try again' : 'إعادة المحاولة');
    await expect(city(page)).toHaveValue(address[0]);
    await expect(street(page)).toHaveValue(address[1]);

    await offline(page).uncheck();
    await save(page).click();
    await page.clock.runFor(1000);
    await expect(demo(page)).toHaveAttribute('data-shipping-state', 'saved');
    await expect(demo(page)).toHaveAttribute('data-shipping-screen', 'review');
    await expect(step(page, 'review')).toHaveAttribute('aria-current', 'step');
    const reviewedAddress = demo(page).locator('[data-shipping-view="review"] .shipping-demo-address');
    await expect(reviewedAddress).toBeVisible();
    await expect(reviewedAddress).toContainText(address[0]);
    await expect(reviewedAddress).toContainText(address[1]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await page.locator('#shipping-demo-reset').click();
    await expect(demo(page)).toHaveAttribute('data-shipping-screen', 'shipping');
    await expect(demo(page)).toHaveAttribute('data-shipping-state', 'ready');
    expect(await savedFlow(page)).toBeUndefined();
  });
}

test('opting in exports the tested behavior and survives a reload and identity change', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.locator('#tab-advanced').click();
  expect(await savedFlow(page)).toBeUndefined();
  await outcome(page).selectOption('shipping-stay');
  await street(page).fill('Example Input Never Exported');
  await save(page).click();
  await expect(demo(page)).toHaveAttribute('data-shipping-state', 'saved');
  await expect(demo(page)).toHaveAttribute('data-shipping-screen', 'shipping');
  expect(await savedFlow(page)).toBeUndefined();

  await page.getByRole('button', { name: 'أضف المسار للتصدير' }).click();
  expect(await savedFlow(page)).toBe('shipping-stay');
  await outcome(page).selectOption('shipping-review');
  expect(await savedFlow(page)).toBe('shipping-review');
  await outcome(page).selectOption('shipping-stay');
  await page.locator('#tab-identities').click();
  await page.locator('#identity-list [data-identity="warm-friendly"]').click();
  expect(await savedFlow(page)).toBe('shipping-stay');

  await page.locator('#sheet-open').click();
  const ar = interfaceSystem.contract('shipping-stay', 'ar');
  const en = interfaceSystem.contract('shipping-stay', 'en');
  const description = page.locator('#describe-text');
  expect(await description.inputValue()).toContain(ar.title);
  expect(await description.inputValue()).toContain(ar.acceptance[0]);
  await page.locator('#lang-toggle').click();
  expect(await description.inputValue()).toContain(en.title);
  expect(await description.inputValue()).toContain(en.acceptance[0]);

  await page.locator('#export-btn').click();
  await expect(page.locator('html')).toHaveAttribute('data-hawiya-export', 'ready');
  const files = await page.evaluate(() => window.hawiyaExport.files);
  const identity = JSON.parse(files['identity.json']);
  expect(identity.extensions.interfaceFlow).toBe('shipping-stay');
  expect(files['DESIGN.md']).toContain(en.acceptance[0]);
  expect(files['style-guide.html']).toContain(identity.project.language === 'en' ? en.title : ar.title);
  expect(Object.values(files).join('\n')).not.toContain('Example Input Never Exported');

  await page.reload();
  await page.locator('#tab-advanced').click();
  await expect(outcome(page)).toHaveValue('shipping-stay');
  const remove = page.locator('#system-remove');
  await expect(remove).toBeVisible();
  await remove.click();
  expect(await savedFlow(page)).toBeUndefined();
  await page.locator('#sheet-open').click();
  expect(await description.inputValue()).not.toContain(ar.title);
  expect(await description.inputValue()).not.toContain(en.title);
});
