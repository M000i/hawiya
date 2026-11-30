// A fingerprint of how the tool's own page looks: the computed style of every element outside the preview's shadow
// roots, in five states (both languages, wide and narrow, the description sheet open on a phone), everything opened.
// A step that must not change the look keeps every fingerprint the same (design system "Hawiya Design System",
// section Migration). A step that changes the look on purpose updates them, after the owner agreed:
//   npx playwright test ui-style --update-snapshots
// Each run also writes the full style text to test-results/, to compare two runs line by line.
'use strict';
const { test, expect } = require('./stage-test.js');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ELEMENTS = require('../../picker/js/core/resolve.js').ELEMENTS;

// A fixed list, so a new property in a newer browser does not change the fingerprint. Sizes that come from the
// layout (width, height, auto margins, track sizes) are left out for the same reason.
const PROPS = [
  'display',
  'position',
  'z-index',
  'float',
  'clear',
  'box-sizing',
  'overflow-x',
  'overflow-y',
  'visibility',
  'opacity',
  'color',
  'background-color',
  'background-image',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-left-radius',
  'border-bottom-right-radius',
  'box-shadow',
  'outline-color',
  'outline-style',
  'outline-width',
  'outline-offset',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'margin-top',
  'margin-bottom',
  'row-gap',
  'column-gap',
  'align-items',
  'justify-content',
  'flex-direction',
  'flex-wrap',
  'flex-grow',
  'flex-shrink',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-transform',
  'text-decoration-line',
  'font-variant-numeric',
  'white-space',
  'overflow-wrap',
  'direction',
  'unicode-bidi',
  'list-style-type',
  'cursor',
  'transform',
  'accent-color',
  'color-scheme'
];

const STATES = [
  { name: 'ar-1440', width: 1440, height: 900, lang: 'ar' },
  { name: 'en-1440', width: 1440, height: 900, lang: 'en' },
  { name: 'ar-375', width: 375, height: 800, lang: 'ar' },
  { name: 'en-375', width: 375, height: 800, lang: 'en' },
  { name: 'ar-375-sheet', width: 375, height: 800, lang: 'ar', sheet: true },
  // The device set to dark: the page follows it.
  { name: 'ar-1440-dark', width: 1440, height: 900, lang: 'ar', dark: true },
  { name: 'en-375-dark', width: 375, height: 800, lang: 'en', dark: true }
];

for (const st of STATES) {
  test(`the page looks the same as its fingerprint: ${st.name}`, async ({ page }, testInfo) => {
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
    // Every opened gallery has finished loading its cards (gallery.js shows a loading note until then).
    await expect(page.locator('[data-i18n="gallery.loading"]')).toHaveCount(0);
    if (st.sheet) {
      // The description sheet open over the page (the Stage design; the phone-only preview sheet is gone).
      await page.evaluate(() => window.Hawiya.dock.sheet(true));
      await expect(page.locator('#sheet')).toBeVisible();
    } else {
      await page.evaluate(() => window.Hawiya.dock.sheet(false, true));
    }
    // The pointer rests in an empty corner: where the last click left it, a control would show its «under the
    // pointer» look or not, depending on when the browser rechecks it.
    await page.mouse.move(0, 0);
    // body only: the font links fonts.js adds to head arrive in an order that depends on timing.
    const text = await page.evaluate((props) => {
      const lines = [];
      for (const el of [document.body, ...document.body.querySelectorAll('*')]) {
        const cs = getComputedStyle(el);
        const cls =
          typeof el.className === 'string' && el.className.trim()
            ? '.' + el.className.trim().split(/\s+/).join('.')
            : '';
        lines.push(
          el.tagName.toLowerCase() +
            (el.id ? '#' + el.id : '') +
            cls +
            ' { ' +
            props.map((p) => p + ': ' + cs.getPropertyValue(p)).join('; ') +
            ' }'
        );
      }
      return lines.join('\n');
    }, PROPS);
    fs.writeFileSync(testInfo.outputPath(`styles-${st.name}.txt`), text);
    const hash = crypto.createHash('sha256').update(text).digest('hex');
    expect(hash).toMatchSnapshot(`${st.name}.txt`);
  });
}
