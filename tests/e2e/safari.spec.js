// What Safari does its own way (2026-12-22, checked on its engine and on an iPhone): what is drawn anew in a scroller
// starts from the top, a press gives a key no focus, an editor has no caret of its own, and an iPhone zooms the page into
// a field whose text is under 16px. In Chrome these tests hold what people see; they catch Safari's own faults when they run on its engine:
// HAWIYA_PW_BROWSER=webkit npx playwright test safari (playwright.config.js).
'use strict';
const { test, expect } = require('./stage-test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const top = (page) => page.evaluate(() => Math.round(document.getElementById('stage-window').scrollTop));
const focused = (page) =>
  page.evaluate(() => {
    const n = document.getElementById('preview').shadowRoot.activeElement;
    return n && n.getAttribute('data-k');
  });

async function example(page, type, scene) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption(type);
  await page.locator(`[data-preview-scene="${scene}"]`).click();
  await expect(page.locator('#preview')).not.toHaveAttribute('aria-busy', 'true');
}

test('a press in the middle of an example keeps its place, and a scroll on its way goes on', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await example(page, 'website', 'store');
  await page.locator('#preview .st-card-name').first().click();
  await k(page, 'tab-1').scrollIntoViewIfNeeded();
  const place = await top(page);
  expect(place).toBeGreaterThan(100);
  await k(page, 'tab-1').click();
  await expect(k(page, 'tab-1')).toHaveAttribute('aria-selected', 'true');
  expect(await top(page)).toBe(place);
  // The page's long scroll by the keyboard, over the drawings it causes on its way.
  await page.locator('[data-preview-scene="landing"]').click();
  const stage = page.locator('#stage-window');
  await expect.poll(() => stage.evaluate((n) => n.scrollHeight - n.clientHeight)).toBeGreaterThan(1000);
  await stage.focus();
  await page.keyboard.press('End');
  await expect.poll(() => stage.evaluate((n) => n.scrollHeight - n.clientHeight - n.scrollTop)).toBeLessThan(2);
  expect(errors).toEqual([]);
});

test('a pressed key has the focus: Esc closes what it opened, and the focus goes back to it', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await example(page, 'website', 'store');
  await k(page, 'cart').click();
  await expect(page.locator('#preview [role="dialog"]')).toBeVisible();
  expect(await focused(page)).toBe('cart-close');
  await page.keyboard.press('Escape');
  await expect(page.locator('#preview [role="dialog"]')).toHaveCount(0);
  expect(await focused(page)).toBe('cart');
  // A menu of a computer app: the arrows reach it after a press too.
  await example(page, 'desktop-app', 'desktop');
  await k(page, 'dv-menu-2').click();
  await expect.poll(() => focused(page)).toBe('dv-item-2-0');
  await page.keyboard.press('Escape');
  await expect(page.locator('#preview .dv-menu')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-menu-2');
  expect(errors).toEqual([]);
});

test('the first press after a field counts, though the field is checked and the example drawn again under it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await example(page, 'website', 'form');
  await k(page, 'f-name').click();
  // A press as a hand makes it: the key goes down, the field is left and checked, and the key comes up.
  await k(page, 'next').click({ delay: 80 });
  await expect(page.locator('#preview .sc-error')).toHaveCount(3);
  expect(await focused(page)).toBe('summary');
  // It counts once: the key that shows the password shows it, and does not hide it again.
  await k(page, 'f-email').click();
  await k(page, 'show-pass').click({ delay: 80 });
  await expect(k(page, 'show-pass')).toHaveAttribute('aria-pressed', 'true');
  // A press that slides away to be taken back does nothing.
  await k(page, 'f-pass').click();
  const at = await k(page, 'show-pass').boundingBox();
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(80);
  await page.mouse.move(at.x + 200, at.y + 150, { steps: 4 });
  await page.mouse.up();
  await expect(k(page, 'show-pass')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('an editor that a script gives the focus takes what is typed, and its keys know what is selected', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await example(page, 'web-app', 'mail');
  await k(page, 'open-1').click();
  await k(page, 'smart-1').click();
  await expect(k(page, 'rp-body')).toBeFocused();
  await page.keyboard.type('Thanks');
  await expect(k(page, 'rp-body')).toContainText('Thanks');
  await k(page, 'rp-fmt-0').click();
  await expect(k(page, 'rp-fmt-0')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 402, height: 714 }, hasTouch: true, isMobile: true });

  test('no field is under 16px, in the page and in the example; the way out of full screen fits a finger', async ({
    page
  }) => {
    const errors = watchErrors(page);
    await example(page, 'website', 'store');
    const small = () =>
      page.evaluate(() =>
        [document, document.getElementById('preview').shadowRoot]
          .flatMap((r) => [...r.querySelectorAll('input, select, textarea')])
          .filter((n) => !/checkbox|radio|range|color|hidden/.test(n.type))
          .filter((n) => parseFloat(getComputedStyle(n).fontSize) < 16)
          .map((n) => n.id || n.className)
      );
    expect(await small()).toEqual([]);
    await page.locator('#preview .st-card-name').first().click();
    await k(page, 'crumb-cat').click();
    await expect(k(page, 'sort')).toBeVisible();
    expect(await small()).toEqual([]);
    await page.locator('#stage-full').click();
    await expect(page.locator('#preview-wrap')).toHaveClass(/is-full/);
    expect((await page.locator('#stage-full').boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(errors).toEqual([]);
  });
});
