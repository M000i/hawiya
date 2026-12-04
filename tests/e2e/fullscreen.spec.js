// The full-screen key (owner's request, 2026-11-30: «an experience close to 100%», app.js): under the example, it
// lets the preview section cover the screen, so a phone or a computer reads at a real size; the key again, or Esc
// once the keyboard is out of the example, comes back. The example is drawn again for the taller window, as it was.
// The plain runner: the key is on the page itself, in no panel (stage-test.js opens panels for their controls).
'use strict';
const { test, expect } = require('@playwright/test');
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

test('the full-screen key covers the screen with the example and comes back', async ({ page }) => {
  const ar = require('../../picker/i18n/ar.js');
  await page.setViewportSize({ width: 1280, height: 860 });
  const errors = watchErrors(page);
  await page.addInitScript(() => localStorage.setItem('hawiya.welcome', 'answered'));
  await page.goto(PAGE);
  const key = page.locator('#stage-full');
  const wrap = page.locator('#preview-wrap');
  await expect(key).toHaveText(ar['preview.full']);
  const stage = page.locator('#stage-window');
  const small = await stage.boundingBox();
  await key.click();
  await expect(wrap).toHaveClass(/is-full/);
  await expect(key).toHaveAttribute('aria-pressed', 'true');
  await expect(key).toHaveText(ar['preview.fullExit']);
  const box = await wrap.boundingBox();
  expect([box.x, box.y, Math.round(box.width), Math.round(box.height)]).toEqual([0, 0, 1280, 860]);
  const enlarged = await stage.boundingBox();
  expect(enlarged.width).toBeGreaterThan(small.width + 240);
  expect(enlarged.height).toBeGreaterThan(small.height);
  const stageHeight = await stage.evaluate((w) => w.clientHeight);
  // The example knows the new height (its dialogs and devices are sized by it).
  await expect
    .poll(() =>
      page.evaluate(() =>
        document.getElementById('preview').shadowRoot.querySelector('.scene').style.getPropertyValue('--sc-view')
      )
    )
    .toBe(stageHeight + 'px');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  // Esc inside the example is the example's: the keyboard leaves it first, the next Esc leaves full screen.
  await page.locator('#stage-window').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(wrap).toHaveClass(/is-full/);
  await page.keyboard.press('Escape');
  await expect(wrap).not.toHaveClass(/is-full/);
  await expect(key).toBeFocused();
  await expect(key).toHaveAttribute('aria-pressed', 'false');
  await key.click();
  await key.click();
  await expect(wrap).not.toHaveClass(/is-full/);
  expect(errors).toEqual([]);
});
