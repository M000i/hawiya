// The tool's own page follows the device's light or dark setting (owner's choice, design system "Hawiya Design
// System"): light and dark each take the design system's values (step 7a), and in dark the tool's own text
// still reaches WCAG AA in both languages. The preview keeps its own light/dark switch.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ELEMENTS = require('../../picker/js/core/resolve.js').ELEMENTS;

async function start(page, colorScheme) {
  await page.emulateMedia({ colorScheme });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}

const grounds = (page) =>
  page.evaluate(() => {
    const panel = document.querySelector('.tray-panel:not([hidden])');
    const panelBackground = getComputedStyle(panel).backgroundColor;
    const group =
      panelBackground === 'rgba(0, 0, 0, 0)'
        ? getComputedStyle(panel.closest('.workspace-tools')).backgroundColor
        : panelBackground;
    return {
      scheme: getComputedStyle(document.documentElement).colorScheme,
      page: getComputedStyle(document.body).backgroundColor,
      text: getComputedStyle(document.body).color,
      group
    };
  });

test('the page follows the device: light stays light, dark turns dark', async ({ page }) => {
  await start(page, 'light');
  expect(await grounds(page)).toEqual({
    scheme: 'light dark',
    page: 'rgb(236, 238, 240)',
    text: 'rgb(20, 20, 20)',
    group: 'rgb(255, 255, 255)'
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await grounds(page)).toEqual({
    scheme: 'light dark',
    page: 'rgb(20, 20, 20)',
    text: 'rgb(239, 239, 239)',
    group: 'rgb(28, 28, 28)'
  });
});

test('the preview keeps its own light/dark switch when the page is dark', async ({ page }) => {
  await start(page, 'dark');
  await page.locator('[data-preview-mode="light"]').click();
  const mode = await page.locator('#preview').evaluate((host) => host.shadowRoot.querySelector('.scene').dataset.mode);
  expect(mode).toBe('light');
  expect((await grounds(page)).page).toBe('rgb(20, 20, 20)');
});

test('in dark, the tool’s own text reaches WCAG AA in both languages', async ({ page }) => {
  await start(page, 'dark');
  for (const e of ['identities'].concat(ELEMENTS)) {
    await page.locator(`[data-element="${e}"] > .g-toggle`).click();
  }
  for (const e of ELEMENTS) await expect(page.locator(`#g-panel-${e} [data-template]`).first()).toBeVisible();
  await page.locator('#guided-start').click();
  await page.locator('#export-btn').click();
  await expect(page.locator('#export-actions')).toBeVisible();
  for (const lang of ['ar', 'en']) {
    if (lang === 'en') await page.locator('#lang-toggle').click();
    // The same measure as a11y.spec.js: every visible text node of the tool against the ground it sits on.
    const low = await page.evaluate(() => {
      const rgb = (s) => {
        const m = s.match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const v = m[1]
          .split(/[ ,/]+/)
          .filter(Boolean)
          .map(Number);
        return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
      };
      const lum = (c) => {
        const f = (x) => ((x /= 255) <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
      };
      const mix = (c, base) => ({
        r: c.r * c.a + base.r * (1 - c.a),
        g: c.g * c.a + base.g * (1 - c.a),
        b: c.b * c.a + base.b * (1 - c.a)
      });
      const bgOf = (el) => {
        const layers = [];
        for (let n = el; n; n = n.parentElement) {
          const c = rgb(getComputedStyle(n).backgroundColor);
          if (c && c.a > 0) {
            layers.push(c);
            if (c.a >= 1) break;
          }
        }
        return layers.reduceRight((base, c) => mix(c, base), { r: 20, g: 20, b: 20 });
      };
      const out = [];
      const seen = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const el = n.parentElement;
        if (!el || seen.has(el) || !n.textContent.trim()) continue;
        seen.add(el);
        if (el.closest('#preview, .g-sample, .c-swatch, script, style, textarea')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || el.getClientRects().length === 0) continue;
        const bg = bgOf(el);
        const fg = mix(rgb(cs.color), bg);
        const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
        const size = parseFloat(cs.fontSize);
        const large = size >= 24 || (parseInt(cs.fontWeight, 10) >= 700 && size >= 18.66);
        if (ratio < (large ? 3 : 4.5)) out.push({ text: n.textContent.trim().slice(0, 30), ratio: ratio.toFixed(2) });
      }
      return { out, checked: seen.size };
    });
    expect(low.out, lang).toEqual([]);
    expect(low.checked).toBeGreaterThan(100);
  }
});
