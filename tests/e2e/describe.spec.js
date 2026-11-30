// «Describe your choices» (owner's request, 2026-11-30): the last part of the page always shows a text that
// describes the identity on screen, in the page's language, follows every choice, and copies with one press.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');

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
const box = (page) => page.locator('#describe-text');
// The text the page itself would build for the identity on screen, in the current language.
const expected = (page) =>
  page.evaluate(() => {
    const H = window.Hawiya;
    const lang = H.i18n.lang();
    const project = H.state.choices().project || {};
    return H.describe.text(
      H.state.identity(),
      H.i18nData[lang],
      (e, id) => {
        const t = H.library.find(e, id);
        return t ? t.name[lang] : null;
      },
      { typeChosen: typeof project.type === 'string' }
    );
  });

test('the description is there from the start, in Arabic, and follows a choice and a language switch', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(box(page)).toHaveAttribute('dir', 'rtl');
  await expect(box(page)).toHaveAttribute('lang', 'ar');
  await expect(box(page)).toHaveValue(await expected(page));
  const first = await box(page).inputValue();
  expect(first).toContain('#'); // real color values, not names only

  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(box(page)).not.toHaveValue(first);
  const primary = await page.evaluate(() => window.Hawiya.state.identity().tokens.color.light.primary);
  await expect(box(page)).toHaveValue(new RegExp(primary));
  await expect(box(page)).toHaveValue(await expected(page));

  await page.locator('#lang-toggle').click();
  await expect(box(page)).toHaveAttribute('dir', 'ltr');
  await expect(box(page)).toHaveAttribute('lang', 'en');
  await expect(box(page)).toHaveValue(await expected(page));
  await expect(box(page)).toHaveValue(new RegExp(en['describe.outro'].replace(/[.;]/g, '\\$&')));
  expect(errors).toEqual([]);
});

test('«Copy the description» copies exactly the text on screen; a new choice clears «copied»', async ({
  page,
  context
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  await page.locator('#describe-copy').click();
  await expect(page.locator('#describe-status')).toHaveText(ar['describe.copied']);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(await box(page).inputValue());
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(page.locator('#describe-status')).toHaveText('');
});

test('a blocked clipboard: the description is selected for copying by hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) }
    });
  });
  await open(page);
  await page.locator('#describe-copy').click();
  await expect(page.locator('#describe-status')).toHaveText(ar['describe.copyManual']);
  await expect(box(page)).toBeFocused();
  const selected = await page.evaluate(() => {
    const t = document.getElementById('describe-text');
    return t.value.length > 0 && t.selectionEnd - t.selectionStart === t.value.length;
  });
  expect(selected).toBe(true);
});
