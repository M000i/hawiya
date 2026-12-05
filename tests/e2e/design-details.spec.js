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
  await enterCatalog(page);
}

async function enterCatalog(page) {
  await page.locator('#tab-advanced').click();
  await page.locator('#system-catalog-tab').click();
}

const definitions = Object.values(details.groups).flat();
const groupFor = (id) => Object.keys(details.groups).find((key) => details.groups[key].some((item) => item.id === id));
const showGroup = (page, id) => page.locator('#catalog-group').selectOption(groupFor(id));
const secondWave = new Set(details.secondWave);
for (const [wave, includes] of [
  ['first', (id) => !secondWave.has(id)],
  ['second', (id) => secondWave.has(id)]
]) {
  test(`the ${wave} wave renders all 45 interactive presets in the app`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await open(page);
    await expect(page.locator('[data-design-detail]')).toHaveCount(30);
    const registered = await page
      .locator('[data-design-detail]')
      .evaluateAll((rows) => rows.map((entry) => entry.dataset.designDetail));
    expect(registered.filter((id) => secondWave.has(id))).toEqual(details.secondWave);

    for (const definition of definitions.filter(({ id }) => includes(id))) {
      await showGroup(page, definition.id);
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
}

test('earlier and second-wave choices can be saved together and described after a reload', async ({ page }) => {
  await open(page);
  const photo = row(page, 'image-treatment');
  await showGroup(page, 'image-treatment');
  await photo.locator(':scope > .detail-summary').click();
  await photo.locator('[data-detail-preset="portrait"]').click();
  const tone = row(page, 'interface-tone');
  const friendly = tone.locator('[data-detail-preset="friendly"]');
  await showGroup(page, 'interface-tone');
  await tone.locator(':scope > .detail-summary').click();
  await friendly.click();
  await page.reload();
  await enterCatalog(page);
  await showGroup(page, 'interface-tone');
  await tone.locator(':scope > .detail-summary').click();
  await expect(friendly).toHaveAttribute('aria-checked', 'true');
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.details)).toEqual({
    'image-treatment': 'portrait',
    'interface-tone': 'friendly'
  });
  await page.locator('#sheet-open').click();
  expect(await page.locator('#describe-text').inputValue()).toContain(
    definitions.find(({ id }) => id === 'interface-tone').label.ar
  );
});

test('detail choices preserve the scene, change its visuals and survive reloading until cleared', async ({ page }) => {
  await open(page);
  await page.locator('#project-type').selectOption('website');
  const blog = page.locator('[data-preview-scene="blog"]');
  await blog.click();
  const entry = row(page, 'image-treatment');
  const photo = page.locator('#preview .bl-hero > .bl-art');
  await showGroup(page, 'image-treatment');
  await entry.locator(':scope > .detail-summary').click();
  const portrait = entry.locator('[data-detail-preset="portrait"]');
  await portrait.click();
  await expect(blog).toHaveAttribute('aria-checked', 'true');
  await expect(photo).toHaveCSS('aspect-ratio', '4 / 5');
  await page.reload();
  await enterCatalog(page);
  await showGroup(page, 'image-treatment');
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
  await showGroup(page, 'layout-grid');
  await entry.locator(':scope > .detail-summary').click();
  const sample = entry.locator('.detail-example .hd-demo');
  await expect(sample).toHaveAttribute('dir', 'rtl');
  await page.locator('#lang-toggle').click();
  await expect(sample).toHaveAttribute('dir', 'ltr');
  await page.locator('[data-preview-mode="dark"]').click();
  await expect(sample).toHaveAttribute('data-mode', 'dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('second-wave calendar, attachments and result navigation respond to real in-app actions', async ({ page }) => {
  await open(page);
  await showGroup(page, 'date-time-picker');
  const calendar = row(page, 'date-time-picker');
  await calendar.locator(':scope > .detail-summary').click();
  await calendar.locator('[data-detail-preset="range"]').click();
  const dates = calendar.locator('.detail-example button[data-date]:enabled');
  await expect(calendar.locator('.detail-example button[data-date]:disabled').first()).toBeDisabled();
  await dates.nth(0).click();
  await dates.nth(1).click();
  await expect(calendar.locator('.detail-example button[data-date][aria-pressed="true"]')).toHaveCount(2);
  await calendar.locator(':scope > .detail-summary').click();

  await showGroup(page, 'file-attachments');
  const attachment = row(page, 'file-attachments');
  await attachment.locator(':scope > .detail-summary').click();
  const demo = attachment.locator('.detail-example');
  await demo.locator('input[type="file"]').setInputFiles({
    name: 'review.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Local demo')
  });
  await expect(demo.getByText('review.txt', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'إيقاف', exact: true }).click();
  await demo.getByRole('button', { name: 'إعادة المحاولة', exact: true }).click();
  await expect(demo.getByText('جاهز في المثال', { exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'إزالة', exact: true }).click();
  await expect(demo.getByText('review.txt', { exact: true })).toHaveCount(0);
  await attachment.locator(':scope > .detail-summary').click();

  await showGroup(page, 'result-pagination');
  const pagination = row(page, 'result-pagination');
  await pagination.locator(':scope > .detail-summary').click();
  await pagination.locator('[data-detail-preset="load-more"]').click();
  const results = pagination.locator('.detail-example .hdn-results > li');
  await expect(results).toHaveCount(3);
  await pagination.locator('.detail-example').getByRole('button', { name: 'اعرض المزيد', exact: true }).click();
  await expect(results).toHaveCount(6);
});

test('reordering has a keyboard alternative and tone changes the text of interactive states', async ({ page }) => {
  await open(page);
  await showGroup(page, 'drag-reorder');
  const reorder = row(page, 'drag-reorder');
  await reorder.locator(':scope > .detail-summary').click();
  await reorder.locator('[data-detail-preset="buttons"]').click();
  const tasks = reorder.locator('.hdp-task-name');
  const original = await tasks.allTextContents();
  await reorder.getByRole('button', { name: /حرّك لأسفل.*جمع الملاحظات/ }).press('Enter');
  await expect(tasks).toHaveText([original[1], original[0], ...original.slice(2)]);
  await reorder.locator(':scope > .detail-summary').click();

  const tone = row(page, 'interface-tone');
  await showGroup(page, 'interface-tone');
  await tone.locator(':scope > .detail-summary').click();
  await tone.locator('[data-detail-preset="friendly"]').click();
  await tone.locator('.detail-example').getByRole('button', { name: 'خطأ', exact: true }).click();
  const card = tone.locator('.hdp-tone-card');
  await expect(card).toHaveAttribute('data-message', 'error');
  await expect(card.locator('h4')).toHaveText('ما قدرنا نحفظ التغييرات');
});
