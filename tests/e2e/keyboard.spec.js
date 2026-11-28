// Single choices from the keyboard (design system "Hawiya Design System", Focus and keyboard; Migration step 8): every
// set where one option is chosen is a radiogroup with one Tab stop, on the chosen option. The arrows move the choice
// (on the Arabic page ArrowLeft is next), Home and End go to the ends, disabled options are skipped, and the ready
// identities move only the focus, since choosing one replaces every choice.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ELEMENTS = require('../../picker/js/core/resolve.js').ELEMENTS;

async function start(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}

test('every radiogroup has a name and exactly one Tab stop, on its chosen option', async ({ page }) => {
  await start(page);
  for (const e of ['identities'].concat(ELEMENTS)) await page.locator(`[data-element="${e}"] > .g-toggle`).click();
  for (const e of ELEMENTS) await expect(page.locator(`#g-panel-${e} [data-template]`).first()).toBeVisible();
  await page.locator('#guided-start').click();
  await expect(page.locator('#guided-body')).toBeVisible();
  const groups = await page.evaluate(() =>
    [...document.querySelectorAll('[role="radiogroup"]')].map((g) => {
      const own = [...g.querySelectorAll('[role="radio"]')].filter((o) => o.closest('[role="radiogroup"]') === g);
      const name =
        g.getAttribute('aria-label') || document.getElementById(g.getAttribute('aria-labelledby') || '')?.textContent;
      const stops = own.filter((o) => o.tabIndex === 0);
      const chosen = own.filter((o) => o.getAttribute('aria-checked') === 'true');
      return {
        where: g.className || g.id,
        named: !!(name && name.trim()),
        options: own.length,
        stops: stops.length,
        onChosen: chosen.length === 0 || stops[0] === chosen[0]
      };
    })
  );
  expect(groups.length).toBeGreaterThan(20);
  for (const g of groups) {
    expect(g.named, g.where).toBe(true);
    expect(g.options, g.where).toBeGreaterThan(1);
    expect(g.stops, g.where).toBe(1);
    expect(g.onChosen, g.where).toBe(true);
  }
});

test('the preview switch: ArrowLeft is next on the Arabic page, ArrowRight on the English one', async ({ page }) => {
  await start(page);
  const ar = page.locator('[data-preview-lang="ar"]');
  const en = page.locator('[data-preview-lang="en"]');
  await expect(ar).toHaveAttribute('aria-checked', 'true');
  await ar.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(en).toBeFocused();
  await expect(en).toHaveAttribute('aria-checked', 'true');
  await expect(ar).toHaveAttribute('tabindex', '-1');
  expect(await page.evaluate(() => window.Hawiya.preview.lang())).toBe('en');
  await page.keyboard.press('ArrowLeft'); // past the last, back to the first
  await expect(ar).toHaveAttribute('aria-checked', 'true');

  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await ar.focus();
  await page.keyboard.press('ArrowRight');
  await expect(en).toHaveAttribute('aria-checked', 'true');
});

test('a gallery is one Tab stop; the arrows choose, Home and End go to the ends', async ({ page }) => {
  await start(page);
  await page.locator('[data-element="radius"] > .g-toggle').click();
  const cards = page.locator('#g-panel-radius [data-template]');
  await expect(cards.first()).toBeVisible();
  const chosen = () => page.evaluate(() => window.Hawiya.state.choices().selections.radius.template);
  const stop = page.locator('#g-panel-radius [data-template][tabindex="0"]');
  await expect(stop).toHaveCount(1);
  await expect(stop).toHaveAttribute('aria-checked', 'true');
  const ids = await cards.evaluateAll((all) => all.map((c) => c.getAttribute('data-template')));
  await stop.focus();
  await page.keyboard.press('Home');
  expect(await chosen()).toBe(ids[0]);
  await page.keyboard.press('ArrowDown');
  expect(await chosen()).toBe(ids[1]);
  await expect(cards.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  expect(await chosen()).toBe(ids[ids.length - 1]);
  // Tab leaves the gallery at once: the next stop is outside the cards.
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement.closest('#g-panel-radius .g-cards'))).toBe(false);
});

test('disabled options are skipped by the arrows', async ({ page }) => {
  await start(page);
  // Lucide has no filled icons, so its «filled» fill is disabled (icons.spec.js).
  await page.locator('[data-element="icons"] > .g-toggle').click();
  await page.locator('#g-panel-icons [data-template="icons-lucide-light"]').click();
  const fills = page.locator('#g-panel-icons [data-icon-fill]');
  await expect(page.locator('#g-panel-icons [data-icon-fill="filled"]')).toBeDisabled();
  const state = await fills.evaluateAll((all) => all.map((b) => [b.getAttribute('data-icon-fill'), b.disabled]));
  const open = state.filter(([, d]) => !d).map(([f]) => f);
  expect(open.length).toBeLessThan(state.length);
  await page.locator('#g-panel-icons [data-icon-fill][tabindex="0"]').focus();
  for (let i = 0; i < state.length; i++) {
    await page.keyboard.press('ArrowLeft');
    const now = await page.evaluate(() => document.activeElement.getAttribute('data-icon-fill'));
    expect(open).toContain(now);
  }
});

test('the ready identities: the arrows move only the focus; Space chooses', async ({ page }) => {
  await start(page);
  const list = page.locator('#identity-list');
  await expect(list).toHaveAttribute('role', 'radiogroup');
  const before = await page.evaluate(() => JSON.stringify(window.Hawiya.state.choices()));
  const first = list.locator('[data-identity][tabindex="0"]');
  await expect(first).toHaveCount(1);
  await first.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  const focusedId = await page.evaluate(() => document.activeElement.getAttribute('data-identity'));
  expect(focusedId).toBeTruthy();
  expect(await page.evaluate(() => JSON.stringify(window.Hawiya.state.choices()))).toBe(before);
  await page.keyboard.press('Space');
  await expect(page.locator(`[data-identity="${focusedId}"]`)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator(`[data-identity="${focusedId}"]`)).toHaveAttribute('tabindex', '0');
});
