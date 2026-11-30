// axe-core's automatic accessibility checks (about 90 rules: names of buttons and fields, valid ARIA, labels, roles,
// landmarks, languages, contrast…) on the tool's own page, in the same seven states as ui-style.spec.js, everything
// opened. Added with the owner's approval (design system "Hawiya Design System", Frontend setup). It runs only in the
// tests; the published page never loads it.
//
// The identity's own samples are product content and are checked by the library's rules instead, the same as in
// a11y.spec.js: contrast skips #preview, .g-sample and .c-swatch, and heading order skips them too, because the card
// templates the identities export bring their own heading level (h3) into the preview.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ELEMENTS = require('../../picker/js/core/resolve.js').ELEMENTS;
const AXE = require.resolve('axe-core/axe.min.js');
const SAMPLES = ['#preview', '.g-sample', '.c-swatch'];
const ON_THE_TOOL_ONLY = ['heading-order', 'color-contrast'];

const STATES = [
  { name: 'ar-1440', width: 1440, height: 900, lang: 'ar' },
  { name: 'en-1440', width: 1440, height: 900, lang: 'en' },
  { name: 'ar-375', width: 375, height: 800, lang: 'ar' },
  { name: 'en-375', width: 375, height: 800, lang: 'en' },
  { name: 'ar-375-sheet', width: 375, height: 800, lang: 'ar', sheet: true },
  { name: 'ar-1440-dark', width: 1440, height: 900, lang: 'ar', dark: true },
  { name: 'en-375-dark', width: 375, height: 800, lang: 'en', dark: true }
];

for (const st of STATES) {
  test(`axe-core finds no accessibility problem in the tool's own page: ${st.name}`, async ({ page }) => {
    await page.setViewportSize({ width: st.width, height: st.height });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: st.dark ? 'dark' : 'light' });
    await page.route('https://fonts.googleapis.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    await page.goto(PAGE);
    if (st.lang === 'en') await page.locator('#lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', st.lang);
    for (const e of ['identities'].concat(ELEMENTS)) {
      await page.locator(`[data-element="${e}"] > .g-toggle`).click();
    }
    await page.locator('#guided-start').click();
    await expect(page.locator('#guided-body')).toBeVisible();
    await page.locator('#export-btn').click();
    await expect(page.locator('#export-actions')).toBeVisible();
    await expect(page.locator('[data-i18n="gallery.loading"]')).toHaveCount(0);
    if (st.sheet) {
      // The description sheet open over the page (the Stage design; the phone-only preview sheet is gone).
      await page.evaluate(() => window.Hawiya.dock.sheet(true));
      await expect(page.locator('#sheet')).toBeVisible();
    } else {
      await page.evaluate(() => window.Hawiya.dock.sheet(false, true));
    }
    await page.addScriptTag({ path: AXE });
    const problems = await page.evaluate(
      async ({ samples, toolOnly }) => {
        const all = await window.axe.run(document, {
          rules: Object.fromEntries(toolOnly.map((id) => [id, { enabled: false }]))
        });
        const tool = await window.axe.run(
          { include: [document], exclude: samples.map((s) => [s]) },
          { runOnly: { type: 'rule', values: toolOnly } }
        );
        return all.violations.concat(tool.violations).map((v) => ({
          rule: v.id,
          impact: v.impact,
          help: v.help,
          where: v.nodes.slice(0, 5).map((n) => n.target.join(' > '))
        }));
      },
      { samples: SAMPLES, toolOnly: ON_THE_TOOL_ONLY }
    );
    expect(problems).toEqual([]);
  });
}
