'use strict';

const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const details = require('../../picker/js/core/design-details.js');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const row = (page, id) => page.locator('[data-design-detail="' + id + '"]');

async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(() => localStorage.setItem('hawiya.welcome', 'answered'));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#tab-advanced').click();
}

test('the fifteen detail pickers render all 45 interactive presets in the app', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page);
  await expect(page.locator('[data-design-detail]')).toHaveCount(15);
  for (const definition of Object.values(details.groups).flat()) {
    const entry = row(page, definition.id);
    await entry.locator(':scope > .detail-summary').click();
    const sample = entry.locator('.detail-example .hd-demo');
    await expect(sample).toBeVisible();
    await expect(sample.locator(':scope > div > *').first()).toBeVisible();
    await expect
      .poll(() => sample.evaluate((node) => getComputedStyle(node).backgroundColor))
      .not.toBe('rgba(0, 0, 0, 0)');
    for (const option of definition.options) {
      const button = entry.locator('[data-detail-preset="' + option.id + '"]');
      await button.click();
      await expect(button).toHaveAttribute('aria-checked', 'true');
      await expect(sample).toHaveAttribute('data-variant', option.id);
      await expect(sample.locator(':scope > div > *').first()).toBeVisible();
    }
    await entry.locator(':scope > .detail-summary').click();
  }
  expect(await page.evaluate(() => Object.keys(window.Hawiya.state.identity().extensions.details))).toHaveLength(15);
  expect(errors).toEqual([]);
});

test('detail choices preserve the scene, change its visuals and survive reloading until cleared', async ({ page }) => {
  await open(page);
  await page.locator('#project-type').selectOption('website');
  const blog = page.locator('[data-preview-scene="blog"]');
  await blog.click();
  const entry = row(page, 'image-treatment');
  const photo = page.locator('#preview .bl-hero > .bl-art');
  await entry.locator(':scope > .detail-summary').click();
  const portrait = entry.locator('[data-detail-preset="portrait"]');
  await portrait.click();
  await expect(blog).toHaveAttribute('aria-checked', 'true');
  await expect(photo).toHaveCSS('aspect-ratio', '4 / 5');
  await page.reload();
  await page.locator('#tab-advanced').click();
  await entry.locator(':scope > .detail-summary').click();
  await expect(portrait).toHaveAttribute('aria-checked', 'true');
  await page.locator('#sheet-open').click();
  await expect(page.locator('#describe-text')).toHaveValue(/معالجة الصور|طريقة عرض الصور/);
  await page.locator('#sheet-close').click();
  await entry.locator('[data-detail-preset=""]').click();
  await expect(entry.locator('[data-detail-preset=""]')).toHaveAttribute('aria-checked', 'true');
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.details)).toBeUndefined();
});

test('the live examples also fit a phone and follow interface language and preview mode', async ({ page }) => {
  await open(page, 375, 800);
  const entry = row(page, 'layout-grid');
  await entry.locator(':scope > .detail-summary').click();
  const sample = entry.locator('.detail-example .hd-demo');
  await expect(sample).toHaveAttribute('dir', 'rtl');
  await page.locator('#lang-toggle').click();
  await expect(sample).toHaveAttribute('dir', 'ltr');
  await page.locator('[data-preview-mode="dark"]').click();
  await expect(sample).toHaveAttribute('data-mode', 'dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
