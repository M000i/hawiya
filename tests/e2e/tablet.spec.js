// The tablet app (catalog plan, phase 7, batch 1): a project type of its own with five examples drawn in an iPad (or
// an Android tablet, as the identity's app shell says) by the tablet kit (picker/scenes/tablet-kit.js): the sidebar,
// the list and the open item side by side; a popover beside its key and a form sheet in the middle, both closed by
// Esc with the focus back on their key; the keyboard shortcuts and their panel; the sidebar that folds away; and, in
// a phone-wide window, the frame gone and the columns taken in turn with a back key. The mail example is the one the
// kit's behaviours are checked on.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/tablet-mail.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes['tablet-mail'].text;
const AR = TEXT.ar;
const EN = TEXT.en;
const EXAMPLES = ['tablet-notes', 'tablet-mail', 'tablet-lessons', 'tablet-clinic', 'tablet-sales'];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
async function open(page, scene = 'tablet-mail', lang = 'ar', width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('tablet-app');
  await page.locator(`[data-preview-scene="${scene}"]`).click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });

test('the tablet type offers its five examples, the first one leading, each drawn in a tablet', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'tablet-notes');
  const shown = await page
    .locator('[data-preview-scene]:visible')
    .evaluateAll((list) => list.map((b) => b.getAttribute('data-preview-scene')));
  expect(shown.filter((s) => s.startsWith('tablet-'))).toEqual(EXAMPLES);
  for (const name of EXAMPLES) {
    await page.locator(`[data-preview-scene="${name}"]`).click();
    await expect(page.locator(`[data-preview-scene="${name}"]`)).toHaveAttribute('aria-checked', 'true');
    await expect(scene(page, '.dv-tablet--ipad')).toHaveCount(1);
    await expect(scene(page, '.tb-screen')).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test('mail: the list and the message side by side; opening one marks it read', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.tb-side')).toBeVisible();
  await expect(scene(page, '.tb-col--list')).toBeVisible();
  await expect(scene(page, '.tb-col--detail')).toBeVisible();
  await expect(scene(page, '.tm-subject')).toHaveText(AR.mails[0].subject);
  await expect(k(page, 'side-inbox')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'row-2')).toHaveClass(/tb-row--unread/);
  await k(page, 'row-2').click();
  // (the sample's digits are shown in the identity's digits)
  const plain = (t) => t.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
  expect(plain(await scene(page, '.tm-subject').innerText())).toBe(plain(AR.mails[1].subject));
  await expect(k(page, 'row-2')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'row-2')).not.toHaveClass(/tb-row--unread/);
  // The arrows move along the list.
  await k(page, 'row-2').focus();
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe('row-3');
  // The search filters as it is typed.
  await k(page, 'mail-search').fill(AR.mails[2].from.split(' ')[0]);
  await expect(scene(page, '.tb-row')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('mail: Move opens a popover beside its key; Esc closes it and the focus goes back', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'mail-move').click();
  await expect(scene(page, '.tb-pop[role="dialog"]')).toBeVisible();
  await expect(k(page, 'mail-move')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toMatch(/^move-/);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tb-pop')).toHaveCount(0);
  expect(await focused(page)).toBe('mail-move');
  // Moving to the archive takes it out of the inbox, with an undo.
  await k(page, 'mail-move').click();
  await k(page, 'move-archive').click();
  await expect(scene(page, '.tm-toast')).toContainText(AR.box.archive);
  await expect(scene(page, '.tb-col--list .tb-row')).toHaveCount(5);
  await k(page, 'mail-undo').click();
  await expect(scene(page, '.tb-col--list .tb-row')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('mail: the keyboard: a new message in a form sheet, a reply filled in, the shortcuts panel', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'tablet-mail', 'en');
  await k(page, 'row-1').focus();
  await page.keyboard.press('Control+n');
  const sheet = scene(page, '.tb-sheet[role="dialog"][aria-modal="true"]');
  await expect(sheet).toBeVisible();
  expect(await focused(page)).toBe('mail-to');
  // Sending with no address says so next to the field.
  await k(page, 'mail-sheet-done').click();
  await expect(scene(page, '.tm-error')).toHaveText(EN.needTo);
  await k(page, 'mail-to').fill('sara@example.com');
  await k(page, 'mail-subject').fill('Hello');
  await k(page, 'mail-sheet-done').click();
  await expect(sheet).toHaveCount(0);
  await expect(scene(page, '.tm-toast')).toContainText(EN.sentToast);
  await k(page, 'side-sent').click();
  await expect(scene(page, '.tb-col--list .tb-row').first()).toContainText('Hello');

  await k(page, 'side-inbox').click();
  await k(page, 'row-3').click();
  await page.keyboard.press('Control+r');
  await expect(k(page, 'mail-to')).toHaveValue(EN.mails[2].addr);
  await expect(k(page, 'mail-subject')).toHaveValue(EN.re + EN.mails[2].subject);
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);

  await k(page, 'mail-keys').click();
  const keys = scene(page, '.tb-keys[role="dialog"]');
  await expect(keys).toBeVisible();
  await expect(keys.locator('kbd').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(keys).toHaveCount(0);
  expect(await focused(page)).toBe('mail-keys');
  expect(errors).toEqual([]);
});

test('mail: the sidebar folds away and comes back', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tb-side-close').click();
  await expect(scene(page, '.tb-screen')).toHaveAttribute('data-side', 'closed');
  expect(await focused(page)).toBe('tb-side-key');
  await expect(scene(page, '.tb-side')).toBeHidden();
  await k(page, 'tb-side-key').click();
  await expect(scene(page, '.tb-screen')).toHaveAttribute('data-side', 'open');
  await expect(scene(page, '.tb-side')).toBeVisible();
  expect(await focused(page)).toBe('side-inbox');
  expect(errors).toEqual([]);
});

test('at a phone’s width the frame goes and the list and the message take the screen in turn', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'tablet-mail', 'ar', 375, 800);
  await expect(scene(page, '.dv-tablet')).toHaveCSS('padding-top', '0px');
  await expect(scene(page, '.tb-col--list')).toBeVisible();
  await expect(scene(page, '.tb-col--detail')).toBeHidden();
  // The sidebar waits behind its key and slides over the list; Esc puts it away.
  await expect(scene(page, '.tb-side')).toBeHidden();
  await k(page, 'tb-side-peek').click();
  await expect(scene(page, '.tb-side')).toBeVisible();
  expect(await focused(page)).toBe('side-inbox');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tb-side')).toBeHidden();
  expect(await focused(page)).toBe('tb-side-peek');
  await k(page, 'row-2').click();
  await expect(scene(page, '.tb-col--list')).toBeHidden();
  await expect(scene(page, '.tb-col--detail')).toBeVisible();
  await expect(k(page, 'mail-back')).toBeVisible();
  await k(page, 'mail-back').click();
  await expect(scene(page, '.tb-col--list')).toBeVisible();
  const wide = await page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    return (
      wrap.scrollWidth -
      wrap.clientWidth +
      (document.documentElement.scrollWidth - document.documentElement.clientWidth)
    );
  });
  expect(wide).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('an Android app shell draws the Android tablet and Material’s columns', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('[data-element="mobile-shell"] > .g-toggle').click();
  await page.locator('#g-panel-mobile-shell [data-shell-platform="android"]').click();
  await expect(scene(page, '.dv-tablet--droid')).toHaveCount(1);
  await expect(scene(page, '.tb-screen.md-screen')).toHaveCount(1);
  expect(errors).toEqual([]);
});
