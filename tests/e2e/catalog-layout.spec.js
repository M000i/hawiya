'use strict';

const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
// Read settled panels: since the step bar (2026-12-09) Look's tabs are in the page's flow, so a press can land while
// the panel it opened still rises into place.
test.use({ reducedMotion: 'reduce' });
const detail = (page, id) => page.locator('[data-design-detail="' + id + '"]');
const summary = (page, id) => detail(page, id).locator('.detail-summary');
const visibleDetails = (page) => page.locator('[data-design-detail]:visible');

async function enterCatalog(page, width, height, language) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(() => localStorage.setItem('hawiya.welcome', 'answered'));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  if (language === 'en') await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  await page.locator('#tab-advanced').click();
  await page.locator('#system-catalog-tab').click();
  return page.locator('#catalog-group');
}

for (const { width, height, language } of [
  { width: 1440, height: 900, language: 'ar' },
  { width: 320, height: 800, language: 'en' }
]) {
  test(`the catalog isolates categories and keeps a single detail open at ${width}px (${language})`, async ({
    page
  }) => {
    const category = await enterCatalog(page, width, height, language);
    const heading = page.locator('#advanced-title');
    await expect(heading).toBeInViewport();
    expect(
      await heading.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
      })
    ).toBe(true);
    await expect(category).toHaveValue('foundation');
    await expect(category.locator('optgroup')).toHaveCount(3);
    expect(
      await category.locator('optgroup option').evaluateAll((options) => options.map((option) => option.value))
    ).toEqual([
      'foundation',
      'components',
      'sites',
      'apps',
      'data',
      'visual',
      'states',
      'flows',
      'content',
      'navigation',
      'product'
    ]);
    await expect(page.locator('#element-list [data-element="colors"]')).toBeVisible();
    await expect(page.locator('#element-list [data-element="buttons"]')).toBeHidden();
    await expect(visibleDetails(page)).toHaveCount(0);

    await category.selectOption('content');
    await expect(page.locator('#element-list [data-element="colors"]')).toBeHidden();
    expect(await visibleDetails(page).evaluateAll((rows) => rows.map((row) => row.dataset.designDetail))).toEqual([
      'badges-tags',
      'long-form-content',
      'content-tabs',
      'selection-controls',
      'date-time-picker'
    ]);
    await summary(page, 'badges-tags').click();
    await expect(detail(page, 'badges-tags').locator('.detail-example')).toBeVisible();
    await summary(page, 'long-form-content').click();
    await expect(detail(page, 'long-form-content').locator('.detail-example')).toBeVisible();
    await expect(detail(page, 'badges-tags').locator('.detail-example')).toBeHidden();
    expect(await visibleDetails(page).evaluateAll((rows) => rows.filter((row) => row.open).length)).toBe(1);

    const layout = await visibleDetails(page).evaluateAll((rows) => {
      const rectangles = rows.map((row) => row.getBoundingClientRect());
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        overlap: rectangles.some((rect, index) => index > 0 && rect.top < rectangles[index - 1].bottom - 1),
        outsideViewport: rectangles.some((rect) => rect.left < -1 || rect.right > window.innerWidth + 1)
      };
    });
    expect(layout).toEqual({ overflow: false, overlap: false, outsideViewport: false });

    await category.selectOption('product');
    expect(await visibleDetails(page).evaluateAll((rows) => rows.map((row) => row.dataset.designDetail))).toEqual([
      'avatars-team',
      'breadcrumbs',
      'drag-reorder',
      'item-actions',
      'interface-tone'
    ]);
    await page.evaluate(() => window.Hawiya.gallery.open('buttons'));
    await expect(category).toHaveValue('components');
    await expect(page.locator('#g-panel-buttons')).toBeVisible();
    await expect(visibleDetails(page)).toHaveCount(0);

    if (width === 320) {
      const stage = page.locator('.preview-wrap');
      await expect(stage).not.toHaveCSS('position', 'sticky');
      await page.locator('#tab-color').click();
      await expect(stage).toHaveCSS('position', 'sticky');
    }
  });
}

test('expanding a live example moves the same host and returns focus and state on Escape', async ({ page }) => {
  const category = await enterCatalog(page, 320, 800, 'ar');
  await category.selectOption('visual');
  await summary(page, 'layout-grid').click();
  const row = detail(page, 'layout-grid');
  const opener = row.locator('[data-expand-example]');
  const inline = row.locator('.detail-example');
  await inline.locator('button[data-width="tablet"]').click();
  await expect(inline.locator('.dv-grid-frame')).toHaveAttribute('data-width', 'tablet');
  const original = await inline.elementHandle();

  await opener.press('Enter');
  const dialog = page.locator('#detail-preview-dialog');
  const expanded = dialog.locator('.detail-example');
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await expect(dialog.locator('#detail-preview-close')).toBeVisible();
  await expect(inline).toHaveCount(0);
  expect(await expanded.evaluate((node, original) => node === original, original)).toBe(true);
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  await expect(expanded.locator('.dv-grid-frame')).toHaveAttribute('data-width', 'tablet');
  await expanded.locator('button[data-width="mobile"]').click();
  await expect(expanded.locator('.dv-grid-frame')).toHaveAttribute('data-width', 'mobile');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  expect(await inline.evaluate((node, original) => node === original, original)).toBe(true);
  await expect(inline.locator('.dv-grid-frame')).toHaveAttribute('data-width', 'mobile');
  await original.dispose();
});
