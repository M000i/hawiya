// The «pricewatch» example (add-ons batch 8, part A): «رَصْد», a price tracker extension in a browser on a Mac
// desktop, built only with the extension kit (picker/scenes/pricewatch.js on ctx.ext, picker/scenes/ext-kit.js). It
// starts on its store page, not installed; the install explains the permissions, then asks as the browser does; the
// welcome opens in a new tab (pin, the sites, a try); a product page carries the extension's word on its price (the
// lowest price, the history, track); a right-click on the picture adds the extension's items to the browser's own;
// a tracked price drops a little later (a notice, the badge counts it, the popup's drops clear it); the options, the
// update and its dot, the new tab, the address keyword, the side panel, the Safari-like look; remove asks first and
// opens the goodbye page, which installs it again. Both languages, every opened state fits a phone, and nothing logs
// an error.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const load = (file) => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes', file), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya;
};
const AR = load('pricewatch.js').scenes.pricewatch.text.ar;
const EN = load('pricewatch.js').scenes.pricewatch.text.en;
const KIT = load('ext-kit.js').extKit.text;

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
// Opened like a user: the project type first, then its example.
async function open(page, width = 1440, height = 900, lang = 'ar') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('browser-extension');
  await page.locator('[data-preview-scene="pricewatch"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
// A template of a setting element not in the starter data.
async function choose(page, element, template) {
  const ok = await page.evaluate(
    async ([e, t]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change((c) => (c.selections[e] = { template: t }), [e]);
    },
    [element, template]
  );
  expect(ok).toBe(true);
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const latin = (s) => String(s).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const amount = (s) =>
  Number(
    latin(s)
      .replace(/[٫]/g, '.')
      .replace(/[^\d.]/g, '')
  );
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const tabs = (page) => scene(page, '.dv-tabs .dv-tab');
const pinned = (page) => scene(page, '.dv-toolbar [data-k="xt-action"]');
// How far anything stands out of the scene sideways, measured where it can be seen, as tests/e2e/scenes.spec.js does.
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    const spans = new Map([[wrap, [-Infinity, Infinity]]]);
    const span = (n) => {
      if (spans.has(n)) return spans.get(n);
      const up = n.parentElement || wrap;
      let [l, r] = up === n ? [-Infinity, Infinity] : span(up);
      if (up !== wrap && getComputedStyle(up).overflowX !== 'visible') {
        const b = up.getBoundingClientRect();
        l = Math.max(l, b.left);
        r = Math.min(r, b.right);
      }
      spans.set(n, [l, r]);
      return [l, r];
    };
    let worst = 0;
    let who = '';
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const [l, rt] = span(n);
      const L = Math.max(r.left, l);
      const R = Math.min(r.right, rt);
      if (R <= L) return;
      const o = Math.max(box.left - L, R - box.right);
      if (o > worst) {
        worst = o;
        who = typeof n.className === 'string' ? n.className : n.tagName;
      }
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth),
      who
    };
  });

// Installed and pinned, on the first product's page.
async function installed(page) {
  await k(page, 'rs-add').click();
  await k(page, 'xt-explain-go').click();
  await k(page, 'xt-inst-add').click();
  await k(page, 'xt-step-pin').click();
  await k(page, 'xt-step-try').click();
  await expect(k(page, 'rs-price')).toBeVisible();
}

test('the first state: the store page, not installed, nothing over the page, the identity’s button', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('[data-preview-scene="pricewatch"]')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.hw-btn[data-k="rs-add"]')).toBeVisible();
  await expect(scene(page, '#rs-store-title')).toContainText(AR.name);
  for (const css of ['.xt-layer', '.xt-popup', '.xt-menu', '.xt-extmenu', '.rs-toast', '.xt-side', '.xt-card']) {
    await expect(scene(page, css), css).toHaveCount(0);
  }
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(tabs(page)).toHaveCount(1);
  // The extensions menu: none yet.
  await k(page, 'dv-puzzle').click();
  await expect(scene(page, '.xt-extnone')).toHaveText(KIT.ar.none);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.xt-extmenu')).toHaveCount(0);
  expect(await fits(page)).toMatchObject({ outside: 0 });
  expect(errors).toEqual([]);
});

test('the install explains first, then asks as the browser does; the welcome opens: pin, the sites, a try', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'rs-add').click();
  await expect(scene(page, '.xt-explain[role="dialog"]')).toBeVisible();
  await expect(scene(page, '.xt-explain li')).toHaveCount(AR.perms.length);
  // Cancel gives the focus back to the store's key.
  await k(page, 'xt-explain-no').click();
  await expect(scene(page, '.xt-explain')).toHaveCount(0);
  await expect.poll(() => focused(page)).toBe('rs-add');
  await k(page, 'rs-add').click();
  await k(page, 'xt-explain-go').click();
  await expect(scene(page, '.xt-sys[role="alertdialog"]')).toBeVisible();
  await expect.poll(() => focused(page)).toBe('xt-inst-add');
  await k(page, 'xt-inst-add').click();
  // Installed, not pinned: the welcome in a new tab.
  await expect(tabs(page)).toHaveCount(2);
  await expect(scene(page, '.xt-welcome')).toBeVisible();
  await expect(pinned(page)).toHaveCount(0);
  await k(page, 'xt-step-pin').click();
  await expect(pinned(page)).toHaveCount(1);
  await expect(scene(page, '.xt-step[data-done="true"]')).toHaveCount(1);
  // The sites: the options page in a tab of its own.
  await k(page, 'xt-step-sites').click();
  await expect(tabs(page)).toHaveCount(3);
  await expect(scene(page, '.xt-options, [data-xt-section="sites"]').first()).toBeVisible();
  // The store page now says it is added and opens the welcome again.
  await k(page, 'dv-tab-1').click();
  await expect(scene(page, '.rs-installed')).toBeVisible();
  await k(page, 'rs-open-welcome').click();
  await expect(tabs(page)).toHaveCount(3);
  await k(page, 'xt-step-try').click();
  await expect(tabs(page)).toHaveCount(4);
  await expect(scene(page, '#rs-product-title')).toHaveText(AR.products[0][0]);
  expect(errors).toEqual([]);
});

test('a product page: the word on its price, track; the price drops later, the badge counts it, the popup clears it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await installed(page);
  const before = amount(await k(page, 'rs-price').locator('.hw-money').first().innerText());
  await expect(scene(page, '.rs-pricebox .xt-float')).toBeVisible();
  // The card shows the history as well.
  await choose(page, 'ext-shell', 'extshell-sidepanel');
  await expect(scene(page, '.xt-card')).toBeVisible();
  await expect(scene(page, '.rs-hist')).toHaveCount(1);
  await choose(page, 'ext-shell', 'extshell-standard');
  await k(page, 'xt-in-track').click();
  await expect(scene(page, '.rs-toast')).toContainText(AR.products[0][0]);
  await expect.poll(() => focused(page)).toBe('xt-in-untrack');
  // A little later the price drops: a notice with a key to see it, and the badge counts one.
  await expect(k(page, 'rs-toast-view')).toBeVisible({ timeout: 8000 });
  await expect(scene(page, '.xt-badge')).toHaveText(/^⁨?[1١]⁩?$/);
  const after = amount(await k(page, 'rs-price').locator('.hw-money').first().innerText());
  expect(after).toBeLessThan(before);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-label', new RegExp(AR.name));
  await k(page, 'rs-toast-view').click();
  await expect(scene(page, '.xt-popup[role="dialog"]')).toBeVisible();
  await expect(k(page, 'xt-ptab-drops')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.xt-popup .rs-list li')).toHaveCount(1);
  await expect(scene(page, '.xt-badge')).toHaveCount(0);
  // The popup's tabs: arrows move (right to left in Arabic), Esc closes and gives the focus back to the key.
  await k(page, 'xt-ptab-tracked').click();
  await expect(scene(page, '.xt-popup .rs-list li')).toHaveCount(1);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => focused(page)).toBe('xt-ptab-drops');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  await expect.poll(() => focused(page)).toBe('xt-action');
  // Stop tracking from the page.
  await k(page, 'xt-in-untrack').click();
  await expect(k(page, 'xt-in-track')).toBeVisible();
  expect(errors).toEqual([]);
});

test('right-click the picture: the browser’s items, then the extension’s; with the full pages, a submenu', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await installed(page);
  await k(page, 'rs-pic-0').click({ button: 'right' });
  const menu = scene(page, '.xt-menu[role="menu"]');
  await expect(menu).toBeVisible();
  await expect(menu.locator('.xt-mitem')).toHaveCount(AR.image.length + 1);
  await expect(menu.locator('[data-ext="true"]')).toContainText(AR.ctxItems[0]);
  await menu.locator('[data-ext="true"]').click();
  await expect(menu).toHaveCount(0);
  await expect(scene(page, '.rs-toast')).toContainText(AR.products[0][0]);
  await expect.poll(() => focused(page)).toBe('rs-pic-0');
  // The full pages: the extension's items in a submenu of its own, opened by the arrow key.
  await choose(page, 'ext-pages', 'extpages-full');
  await k(page, 'rs-pic-0').focus();
  await page.keyboard.press('Shift+F10');
  await expect(scene(page, '.xt-menu[role="menu"]')).toBeVisible();
  await k(page, 'xt-ctx-ext').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(scene(page, '.xt-sub[role="menu"] .xt-mitem')).toHaveCount(3);
  await expect.poll(() => focused(page)).toBe('xt-sub-0');
  await k(page, 'xt-sub-2').click();
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await expect(k(page, 'xt-ptab-alerts')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('the options, the update and its dot, the new tab, the address keyword', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await installed(page);
  // The options page, from the extensions menu.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-options').click();
  await expect(scene(page, '[data-xt-section="about"]')).toBeVisible();
  await k(page, 'rs-opt-alerts-1').click();
  await expect(k(page, 'rs-opt-alerts-1')).toHaveAttribute('aria-checked', 'true');
  // The update: a dot on the key (the medium pages), named in its label.
  await k(page, 'rs-opt-update').click();
  await expect(scene(page, '.xt-newsdot')).toHaveCount(1);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-label', new RegExp(KIT.ar.news));
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-news-banner')).toBeVisible();
  await k(page, 'xt-news-ok').click();
  await expect(scene(page, '.xt-newsdot')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // The new tab: the extension's own (minimal), its widgets; give it back to the browser.
  await k(page, 'dv-tab-new').click();
  await expect(scene(page, '.xt-newtab')).toHaveAttribute('data-kind', 'minimal');
  await k(page, 'xt-nt-restore').click();
  await expect(scene(page, '.xt-newtab--browser')).toBeVisible();
  // The full pages: the address keyword offers the products.
  await choose(page, 'ext-pages', 'extpages-full');
  await k(page, 'dv-url').fill('');
  await k(page, 'dv-url').pressSequentially(`${AR.keyword} `);
  await expect(scene(page, '.xt-kw')).toBeVisible();
  await k(page, 'dv-url').pressSequentially('ساعة');
  await expect(scene(page, '.xt-sug')).toHaveCount(2);
  await page.keyboard.press('Enter');
  await expect(scene(page, '#rs-product-title')).toHaveText(AR.products[1][0]);
  expect(errors).toEqual([]);
});

test('the side panel look, the Safari-like look, and remove: asked first, the goodbye page, install again', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-shell', 'extshell-sidepanel');
  await installed(page);
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-side').click();
  await expect(scene(page, '.xt-split > .xt-side')).toBeVisible();
  await k(page, 'xt-side-x').click();
  await expect(scene(page, '.xt-side')).toHaveCount(0);
  await choose(page, 'ext-shell', 'extshell-simple');
  await expect(scene(page, '.xt-browser')).toHaveAttribute('data-xt-look', 'safari');
  await choose(page, 'ext-shell', 'extshell-standard');
  await expect(scene(page, '.xt-browser')).toHaveAttribute('data-xt-look', 'chromium');
  // Remove: the question first; no closes it.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-no').click();
  await expect(pinned(page)).toHaveCount(1);
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.xt-bye')).toBeVisible();
  await k(page, 'xt-bye-again').click();
  await expect(k(page, 'rs-add')).toBeVisible();
  expect(errors).toEqual([]);
});

test('English: the same tool left to right, no Arabic in it, the menus and ⌘T', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'en');
  await expect(scene(page, '.hw-btn[data-k="rs-add"]')).toHaveText(EN.store.add);
  await installed(page);
  await k(page, 'xt-in-track').click();
  await expect(scene(page, '.rs-toast')).toContainText(EN.products[0][0]);
  await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
  const text = await page.evaluate(
    () => document.getElementById('preview').shadowRoot.querySelector('.scene').innerText
  );
  expect(text).not.toMatch(/[؀-ۿ]/);
  const n = await tabs(page).count();
  await expect.poll(() => focused(page)).toBe('xt-in-untrack');
  await page.keyboard.press('Meta+t');
  await expect.poll(() => focused(page)).toBe('dv-url');
  await expect(tabs(page)).toHaveCount(n + 1);
  await page.keyboard.press('Meta+w');
  await expect(tabs(page)).toHaveCount(n);
  expect(errors).toEqual([]);
});

test('on a phone (375) every opened state fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('pricewatch'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    await look('start');
    await k(page, 'rs-add').click();
    await look('explain');
    await k(page, 'xt-explain-go').click();
    await look('dialog');
    await k(page, 'xt-inst-add').click();
    await look('welcome');
    await k(page, 'xt-step-pin').click();
    await k(page, 'xt-step-try').click();
    await look('product');
    await k(page, 'xt-in-track').click();
    await look('tracked');
    await k(page, 'rs-pic-0').click({ button: 'right' });
    await look('menu');
    await page.keyboard.press('Escape');
    await k(page, 'xt-action').click();
    await look('popup');
    await page.keyboard.press('Escape');
    await k(page, 'dv-puzzle').click();
    await look('extensions');
    await k(page, 'xt-em-options').click();
    await look('options');
    await k(page, 'dv-tab-new').click();
    await look('new tab');
    await k(page, 'dv-puzzle').click();
    await k(page, 'xt-em-remove').click();
    await look('ask');
    await k(page, 'xt-ask-yes').click();
    await look('goodbye');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});
