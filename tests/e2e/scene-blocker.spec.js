// The ad blocker example is a browser extension that works (owner's requests, 2026-11-30: five examples per project
// type, «an experience close to 100%»; picker/scenes/blocker.js on the device kit, picker/scenes/devices.js): Hajib in
// the kit's browser on the Mac desktop. Its key (a shield with a badge) counts what it blocked on the page in front,
// each tab its own; with protection on the ad slots fold away into traces, off (the site allowed, or all paused) the
// ads, the pop-up and the cookie wall come back and the badge goes to zero, live. The popup holds the site's big key,
// the counters, the trackers by company with allow keys, quick switches, the element picker (Esc cancels, a click
// hides and adds a rule, Undo), a report sheet that checks its answer, and a pause with its countdown. The dashboard
// (a tab of its own) holds the week in bars, the filter lists and their update, the allowed sites (checked, removed
// with undo), the rules as text (checked), backup (export asks first, import checks the file, reset can be undone).
// The browser's tabs, address field, back, forward, reload and menus work; both languages; every state fits a phone.
// It is written with the extension kit (ctx.ext, picker/scenes/ext-kit.js): the key, the popup, the extensions menu, the
// right-click menu, the side panel, the card in the page, the goodbye and welcome pages follow the identity's extension
// look (ext-shell) and pages (ext-pages); the default ones keep today's look.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const blocker = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/blocker.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.blocker;
})();
const AR = blocker.text.ar;
const EN = blocker.text.en;
// The menu bar: the system's menu (0), the browser's (1), then File (2), View, History, Window, Help (6).
const FILE = 2;
const VIEW = 3;
const WINDOW = 5;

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
// Opened like a user: the project type first, then its example; full screen gives the window room; then (pop) the
// extension's popup from its key.
async function open(page, width = 1440, height = 900, full = true, pop = true) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('browser-extension');
  await page.locator('[data-preview-scene="blocker"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
  if (full) await page.locator('#stage-full').click();
  if (pop) await page.locator('#preview [data-k="xt-action"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const menuItem = (page, label) => scene(page, '.dv-menubar .dv-menu .dv-menu-item').filter({ hasText: label });
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// A number as the example writes it (the identity's digits in Arabic).
const fmt = (page, n) =>
  page.evaluate((x) => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const id = window.Hawiya.state.identity();
    const loc = wrap.getAttribute('lang') === 'ar' ? 'ar-u-nu-' + id.extensions.numerals : 'en-u-nu-latn';
    return new Intl.NumberFormat(loc).format(x);
  }, n);
const badge = (page) => scene(page, '[data-k="xt-action"] .xt-badge');
// What covers the page now (a cover that was just blocked stays a moment as an invisible fading copy).
const COVERS = '.bk-veil:not([data-out]), .bk-wall:not([data-out]), .bk-sticky:not([data-out])';
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    let who = '';
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const o = Math.max(box.left - r.left, r.right - box.right);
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
// A template of a setting element not in the starter data, with its parts' adjustments.
async function choose(page, element, template, overrides) {
  const ok = await page.evaluate(
    async ([e, t, o]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change(
        (c) => (c.selections[e] = o ? { template: t, overrides: o } : { template: t }),
        [e]
      );
    },
    [element, template, overrides || null]
  );
  expect(ok).toBe(true);
}
const fill = (s, v) => String(s).replace(/\{([a-z]+)\}/g, (all, key) => (key in v ? v[key] : ''));
// Closes the popup (a sheet in it first).
async function closePopup(page) {
  for (let i = 0; i < 3 && (await scene(page, '.bk-pop').count()); i++) await page.keyboard.press('Escape');
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
}
async function popup(page) {
  if (!(await scene(page, '.bk-pop').count())) await k(page, 'xt-action').click();
  await expect(scene(page, '.bk-pop')).toBeVisible();
}

test('the first state: nothing covers the page; the ads folded away, the shield with its badge asks for a look; one click opens the popup', async ({
  page
}) => {
  const errors = watchErrors(page);
  // The start state's contract (the scene's header comment).
  const s = blocker.start();
  expect([s.active, s.tabs.length, !!s.xtPop, s.picking, s.pauseUntil, s.allowed.length]).toEqual([
    1,
    3,
    false,
    false,
    0,
    2
  ]);
  await open(page, 1440, 900, false, false);
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  await expect(scene(page, '.dv-browser')).toBeVisible();
  const names = await scene(page, '.dv-menubar-key').allTextContents();
  expect(names.slice(1)).toEqual([
    AR.browser,
    ...['file', 'view', 'history', 'window', 'help'].map((m) => AR.menus[m])
  ]);
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await expect(scene(page, '.dv-tab.is-on .dv-tab-title')).toHaveText(AR.sites.news[1]);
  await expect(k(page, 'dv-url')).toHaveValue('madar-news.example/tech/smart-cities');
  // Six ads on the news page, seventeen trackers: the badge says 23; the five slots in the page are traces.
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  await expect(scene(page, '.bk-slot[data-blocked="true"]')).toHaveCount(5);
  await expect(scene(page, '.bk-ad')).toHaveCount(0);
  await expect(scene(page, COVERS)).toHaveCount(0);
  // Nothing covers the page: no popup yet; the key asks for a look (the kit's rings, none without motion).
  await expect(scene(page, '.dv-popup')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, 'xt-action')).toHaveAttribute('data-hint', 'true');
  expect(await k(page, 'xt-action').evaluate((n) => getComputedStyle(n, '::after').animationName)).toBe('none');
  // The trace of a blocked ad says so on hover.
  await scene(page, '.bk-slot--top').hover();
  await expect(scene(page, '.bk-slot--top .bk-trace > span')).toHaveCSS('opacity', '1');
  await expect(scene(page, '.bk-slot--top .bk-trace')).toContainText(AR.ads.trace);
  // One click opens the popup: this site, the big key, the counters, the trackers by company; the ring is gone.
  await k(page, 'xt-action').click();
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  expect(await focused(page)).toBe('pow');
  await expect(scene(page, '.bk-pop')).toBeVisible();
  await expect(scene(page, '.bk-host bdi')).toHaveText('madar-news.example');
  await expect(k(page, 'pow')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.bk-state')).toHaveText(AR.pop.on);
  await expect(scene(page, '.bk-count strong')).toHaveText([
    await fmt(page, 6),
    await fmt(page, 17),
    await fmt(page, 3)
  ]);
  await expect(scene(page, '.bk-co')).toHaveCount(5);
  // A click on the page closes the popup, the ring does not come back; the key opens it again, Esc closes it.
  await scene(page, '.bk-n-title').click();
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  await k(page, 'xt-action').click();
  expect(await focused(page)).toBe('pow');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
  expect(await focused(page)).toBe('xt-action');
  expect(errors).toEqual([]);
});

test('turning the site off shows the ads, the pop-up and the cookie wall and zeroes the badge; on again hides them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'pow').click();
  await expect(k(page, 'pow')).toHaveAttribute('aria-pressed', 'false');
  await expect(scene(page, '.bk-state')).toHaveText(AR.pop.off);
  await expect(badge(page)).toHaveText(await fmt(page, 0));
  await expect(badge(page)).toHaveAttribute('data-zero', 'true');
  await expect(k(page, 'xt-action')).toHaveAttribute('data-on', 'false');
  await expect(scene(page, '.bk-count strong')).toHaveText([
    await fmt(page, 0),
    await fmt(page, 0),
    await fmt(page, 0)
  ]);
  await expect(scene(page, '.bk-toast')).toContainText('madar-news.example');
  // Live, under the popup: loud ads in the five slots, the sticky one, the pop-up and the cookie wall.
  await expect(scene(page, '.bk-slot[data-blocked="false"] .bk-ad')).toHaveCount(5);
  await expect(scene(page, '.bk-sticky .bk-ad')).toBeVisible();
  await expect(scene(page, '.bk-veil .bk-modal')).toBeVisible();
  await expect(scene(page, '.bk-wall')).toBeVisible();
  // On again: everything folds away, the badge counts again.
  await k(page, 'pow').click();
  await expect(k(page, 'pow')).toHaveAttribute('aria-pressed', 'true');
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  await expect(scene(page, '.bk-slot[data-blocked="true"]')).toHaveCount(5);
  await expect(scene(page, COVERS)).toHaveCount(0);
  // Off once more, then the page's own keys: the pop-up and the cookie wall close, an ad's close key closes it.
  await k(page, 'pow').click();
  await page.keyboard.press('Escape');
  await k(page, 'modal-x').click();
  await expect(scene(page, '.bk-veil')).toHaveCount(0);
  await k(page, 'cookie-no').click();
  await expect(scene(page, '.bk-wall')).toHaveCount(0);
  await k(page, 'adx-top').click();
  await expect(scene(page, '.bk-slot--top .bk-adclosed')).toHaveText(AR.ads.closed);
  // The counters since install are larger than the page's.
  await popup(page);
  await k(page, 'pow').click();
  await k(page, 'scope-all').click();
  await expect(k(page, 'scope-all')).toHaveAttribute('aria-pressed', 'true');
  const total = await scene(page, '.bk-count strong').first().textContent();
  expect(total.length).toBeGreaterThan(4);
  expect(errors).toEqual([]);
});

test('the trackers by company: allowing one changes the count, its addresses open; the quick switches act live', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'allow-lamaa').click();
  await expect(k(page, 'allow-lamaa')).toHaveAttribute('aria-pressed', 'true');
  await expect(badge(page)).toHaveText(await fmt(page, 18));
  await expect(scene(page, '.bk-count strong').nth(1)).toHaveText(await fmt(page, 12));
  await expect(scene(page, '.bk-toast')).toContainText(AR.companies.lamaa[0]);
  await k(page, 'co-lamaa').click();
  await expect(k(page, 'co-lamaa')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '#bk-dom-lamaa > li')).toHaveCount(5);
  await expect(scene(page, '#bk-dom-lamaa')).toHaveAttribute('data-state', 'loaded');
  await k(page, 'allow-lamaa').click();
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  await expect(scene(page, '#bk-dom-lamaa')).toHaveAttribute('data-state', 'blocked');
  // The quick switches: cookie banners, pop-ups and social buttons come back as they are switched off.
  await k(page, 'q-cookies').click();
  await expect(k(page, 'q-cookies')).toHaveAttribute('aria-checked', 'false');
  await expect(scene(page, '.bk-wall')).toBeVisible();
  await k(page, 'q-popups').click();
  await expect(scene(page, '.bk-veil')).toBeVisible();
  await k(page, 'q-social').click();
  await expect(scene(page, '.bk-social[data-blocked="false"]')).toHaveCount(1);
  await expect(scene(page, '.bk-count strong').nth(2)).toHaveText(await fmt(page, 0));
  await k(page, 'q-cookies').click();
  await k(page, 'q-popups').click();
  await k(page, 'q-social').click();
  await expect(scene(page, COVERS)).toHaveCount(0);
  await expect(scene(page, '.bk-social[data-blocked="true"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('hide an element: picking mode with an outline, Esc cancels, a click hides it and adds a rule, Undo brings it back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'act-pick').click();
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
  await expect(scene(page, '.bk-view')).toHaveAttribute('data-picking', 'true');
  await expect(scene(page, '.bk-pickbar')).toContainText(AR.pick.bar);
  expect(await focused(page)).toBe('pick-cancel');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.bk-pickbar')).toHaveCount(0);
  await expect(scene(page, '.bk-view')).toHaveAttribute('data-picking', 'false');
  expect(await focused(page)).toBe('xt-action');
  // Picking again: the element under the pointer is outlined; a click hides it.
  await popup(page);
  await k(page, 'act-pick').click();
  const box = scene(page, '[data-pick="newsletter"]');
  await box.hover();
  expect(await box.evaluate((n) => getComputedStyle(n).outlineColor)).not.toBe('rgba(0, 0, 0, 0)');
  await expect(box).toHaveAttribute('aria-label', AR.pick.hide.replace('{e}', AR.pick.names.newsletter));
  await box.click();
  await expect(scene(page, '[data-pick="newsletter"]')).toHaveCount(0);
  await expect(scene(page, '.bk-view')).toHaveAttribute('data-picking', 'false');
  await expect(scene(page, '.bk-toast')).toContainText(AR.toasts.hidden);
  await k(page, 'toast-undo').click();
  await expect(scene(page, '[data-pick="newsletter"]')).toHaveCount(1);
  // Hidden again from the keyboard: the rule is in «My rules», as text that can be edited (and is checked).
  await popup(page);
  await k(page, 'act-pick').click();
  await k(page, 'pk-trending').focus();
  await page.keyboard.press('Enter');
  await expect(scene(page, '[data-pick="trending"]')).toHaveCount(0);
  await popup(page);
  await k(page, 'act-dash').click();
  await k(page, 'sec-rules').click();
  await expect(k(page, 'rules-in')).toHaveValue(/madar-news\.example###most-read/);
  await k(page, 'rules-in').fill('||popunder.example^\nnot a rule');
  await k(page, 'rules-save').click();
  await expect(scene(page, '.bk-err')).toHaveText(AR.dash.rules.bad.replace('{n}', await fmt(page, 2)));
  await expect(k(page, 'rules-in')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'rules-in').fill('||popunder.example^\n! mine');
  await k(page, 'rules-save').click();
  await expect(scene(page, '.bk-err')).toHaveCount(0);
  await expect(scene(page, '.bk-toast')).toContainText(AR.plural.rules.one);
  // Without its rule, the element is back on the news page.
  await k(page, 'dv-tab-1').click();
  await expect(scene(page, '[data-pick="trending"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('pause for 30 minutes: a countdown shown in place, the ads come back, resume', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'pause').click();
  await expect(scene(page, '.bk-state')).toHaveText(AR.pop.paused);
  const time = scene(page, '.bk-paused .bk-time');
  await expect(time).toHaveText(/^[0-9٠-٩]{2}:[0-9٠-٩]{2}$/);
  const first = await time.textContent();
  await expect(k(page, 'pause')).toHaveAttribute('data-live', 'true');
  await expect(k(page, 'pause')).toContainText(AR.pop.resumeIn.split(' ')[0]);
  await expect(badge(page)).toHaveText(await fmt(page, 0));
  await expect(scene(page, '.bk-slot[data-blocked="false"]')).toHaveCount(5);
  // The countdown moves on by itself.
  await expect(time).not.toHaveText(first, { timeout: 3000 });
  // Every site is paused: the recipes too; resume brings protection back.
  await k(page, 'dv-tab-2').click();
  await expect(badge(page)).toHaveText(await fmt(page, 0));
  await expect(scene(page, '.bk-vad')).toBeVisible();
  await popup(page);
  await k(page, 'resume').click();
  await expect(scene(page, '.bk-state')).toHaveText(AR.pop.on);
  await expect(badge(page)).toHaveText(await fmt(page, 16));
  await expect(scene(page, '.bk-vad:not([data-out])')).toHaveCount(0);
  await expect(scene(page, '.bk-vtrace')).toContainText(AR.ads.traceVideo);
  expect(errors).toEqual([]);
});

test('the dashboard: the week in bars, a day picked, the filter lists update with progress then «updated»', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'act-dash').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(4);
  await expect(scene(page, '.dv-tab.is-on .dv-tab-title')).toHaveText(AR.sites.dash[1]);
  await expect(k(page, 'dv-url')).toHaveValue('extension://hajib/dashboard');
  await expect(k(page, 'sec-overview')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.bk-bar')).toHaveCount(7);
  await expect(scene(page, '.bk-kpi')).toHaveCount(4);
  await expect(k(page, 'bar-6')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'bar-2').click();
  await expect(k(page, 'bar-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.bk-dayline')).toContainText(AR.dash.overview.days[2]);
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'bar-3')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'mode-1').click();
  await expect(scene(page, '.bk-bt')).toHaveCount(0);
  await expect(scene(page, '.bk-ba')).toHaveCount(7);
  await expect(scene(page, '.bk-tops > li')).toHaveCount(6);
  // The filter lists: «Update now» shows its progress, then every list that is on says «updated».
  await k(page, 'sec-lists').click();
  await expect(scene(page, '.bk-lists > li')).toHaveCount(6);
  await k(page, 'lists-update').click();
  await expect(scene(page, '.bk-progress[role="progressbar"]')).toBeVisible();
  await expect(scene(page, '.bk-progline')).toContainText(AR.dash.lists.updating.split('…')[0]);
  await expect(scene(page, '.bk-progress')).toHaveCount(0, { timeout: 4000 });
  await expect(scene(page, '.bk-lists small[data-fresh="true"]')).toHaveCount(5);
  await expect(scene(page, '.bk-lists small[data-fresh="true"]').first()).toContainText(AR.dash.lists.now);
  await expect(scene(page, '.bk-toast')).toBeVisible();
  // A list switched off acts live: without the two ad lists the news shows its ads.
  await k(page, 'list-ads').click();
  await k(page, 'list-arabic').click();
  await expect(k(page, 'list-ads')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'dv-tab-1').click();
  await expect(badge(page)).toHaveText(await fmt(page, 17));
  await expect(scene(page, '.bk-slot[data-blocked="false"]')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('allowed sites: added with checks, removed with undo; an allowed site shows its ads', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'act-dash').click();
  await k(page, 'sec-allowed').click();
  await expect(scene(page, '.bk-sites > li')).toHaveCount(2);
  await k(page, 'allow-add').click();
  await expect(scene(page, '.bk-form .bk-err')).toHaveText(AR.dash.allowed.errs[0]);
  await expect(k(page, 'allow-in')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'allow-in').fill('not a site');
  await expect(k(page, 'allow-in')).not.toHaveAttribute('aria-invalid', 'true');
  await k(page, 'allow-in').press('Enter');
  await expect(scene(page, '.bk-form .bk-err')).toHaveText(AR.dash.allowed.errs[1]);
  await k(page, 'allow-in').fill('najm-bank.example');
  await k(page, 'allow-add').click();
  await expect(scene(page, '.bk-form .bk-err')).toHaveText(AR.dash.allowed.errs[2]);
  await k(page, 'allow-in').fill('https://www.Madar-News.example/tech');
  await k(page, 'allow-add').click();
  await expect(scene(page, '.bk-form .bk-err')).toHaveCount(0);
  await expect(scene(page, '.bk-sites > li')).toHaveCount(3);
  await expect(scene(page, '.bk-sites bdi').first()).toHaveText('madar-news.example');
  await expect(k(page, 'allow-in')).toHaveValue('');
  // The news tab: nothing blocked there now.
  await k(page, 'dv-tab-1').click();
  await expect(badge(page)).toHaveText(await fmt(page, 0));
  await expect(scene(page, '.bk-slot[data-blocked="false"]')).toHaveCount(5);
  // Removed, then back with Undo, then removed for good: the news is protected again.
  await k(page, 'dv-tab-4').click();
  await k(page, 'rm-madar-news.example').click();
  await expect(scene(page, '.bk-sites > li')).toHaveCount(2);
  await expect(scene(page, '.bk-toast')).toContainText('madar-news.example');
  await k(page, 'toast-undo').click();
  await expect(scene(page, '.bk-sites > li')).toHaveCount(3);
  await k(page, 'rm-madar-news.example').click();
  await k(page, 'dv-tab-1').click();
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  expect(errors).toEqual([]);
});

test('backup: export asks first, import checks the file, reset asks and can be undone', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'act-dash').click();
  await k(page, 'sec-backup').click();
  const dialog = scene(page, '.bk-dialog[role="dialog"]');
  await k(page, 'bk-export').click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog).toContainText('hajib-settings-2026-11-29.json');
  await k(page, 'dlg-cancel').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '.bk-toast')).toHaveCount(0);
  expect(await focused(page)).toBe('bk-export');
  await k(page, 'bk-export').click();
  expect(await focused(page)).toBe('dlg-ok');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await focused(page)).toBe('bk-export');
  await k(page, 'bk-export').click();
  await k(page, 'dlg-ok').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '.bk-toast')).toContainText('hajib-settings-2026-11-29.json');
  // Import: a file must be chosen, and it must be a Hajib file.
  await k(page, 'bk-import').click();
  await k(page, 'dlg-ok').click();
  await expect(dialog.locator('.bk-err')).toHaveText(AR.dash.backup.import[5]);
  await k(page, 'file-1').check();
  await k(page, 'dlg-ok').click();
  await expect(dialog.locator('.bk-err')).toHaveText(AR.dash.backup.import[4]);
  await k(page, 'file-0').check();
  await expect(dialog.locator('.bk-warn')).toHaveText(AR.dash.backup.import[3]);
  await k(page, 'dlg-ok').click();
  await expect(dialog).toHaveCount(0);
  await k(page, 'sec-allowed').click();
  await expect(scene(page, '.bk-sites bdi')).toContainText(['qalam-library.example']);
  // Reset: asked first; undone from the notification.
  await k(page, 'sec-backup').click();
  await k(page, 'bk-reset').click();
  expect(await focused(page)).toBe('dlg-cancel');
  await k(page, 'dlg-ok').click();
  await k(page, 'sec-allowed').click();
  await expect(scene(page, '.bk-sites > li')).toHaveCount(2);
  await k(page, 'toast-undo').click();
  await expect(scene(page, '.bk-sites > li')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('report a problem: the kind must be chosen, then it is sent; Esc goes back', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'act-report').click();
  await expect(scene(page, '.bk-sheet')).toContainText(AR.report.title);
  await expect(scene(page, '.bk-sheet')).toContainText('madar-news.example');
  expect(await focused(page)).toBe('rep-back');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.bk-sheet')).toHaveCount(0);
  expect(await focused(page)).toBe('act-report');
  await k(page, 'act-report').click();
  await k(page, 'rep-send').click();
  await expect(scene(page, '.bk-sheet .bk-err')).toHaveText(AR.report.need);
  await expect(k(page, 'rep-0')).toHaveAttribute('aria-describedby', 'bk-rep-err');
  await k(page, 'rep-1').check();
  await expect(scene(page, '.bk-sheet .bk-err')).toHaveCount(0);
  await k(page, 'rep-text').fill('The side box still shows an ad.');
  await k(page, 'rep-send').click();
  await expect(scene(page, '.bk-done')).toContainText(AR.report.sent[0], { timeout: 3000 });
  await k(page, 'rep-done').click();
  await expect(scene(page, '.bk-here')).toBeVisible();
  expect(errors).toEqual([]);
});

test('tabs switch with their own counts; a new tab, the address field, back and forward, reload, close and reopen', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dv-tab-2').click();
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
  await expect(k(page, 'dv-url')).toHaveValue('sufra-kitchen.example/recipes/chicken-kabsa');
  await expect(badge(page)).toHaveText(await fmt(page, 16));
  await expect(scene(page, '.bk-player')).toBeVisible();
  await k(page, 'dv-tab-3').click();
  await expect(badge(page)).toHaveText(await fmt(page, 17));
  await expect(scene(page, '.bk-good')).toHaveCount(6);
  await k(page, 'buy-1').click();
  await expect(k(page, 'buy-1')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'dv-tab-1').click();
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  // File → New Tab: the browser's own page, where the extension blocks nothing.
  await k(page, `dv-menu-${FILE}`).click();
  await menuItem(page, AR.items.newTab).click();
  await expect(scene(page, '.dv-tab')).toHaveCount(4);
  await expect(scene(page, '.bk-start')).toBeVisible();
  expect(await focused(page)).toBe('start-q');
  await expect(badge(page)).toHaveCount(0);
  await k(page, 'start-q').fill('waha-store.example');
  await k(page, 'start-q').press('Enter');
  await expect(scene(page, '.bk-shop')).toBeVisible();
  await expect(badge(page)).toHaveText(await fmt(page, 17));
  await k(page, 'dv-back').click();
  await expect(scene(page, '.bk-start')).toBeVisible();
  await k(page, 'dv-forward').click();
  await expect(scene(page, '.bk-shop')).toBeVisible();
  // The address field: a site that does not answer.
  await k(page, 'dv-url').fill('nowhere-site.example');
  await k(page, 'dv-url').press('Enter');
  await expect(scene(page, '.bk-none')).toContainText('nowhere-site.example');
  // View → Reload: a short skeleton, then the page.
  await k(page, 'dv-back').click();
  await k(page, `dv-menu-${VIEW}`).click();
  await menuItem(page, AR.items.reload).click();
  await expect(scene(page, '.bk-skel')).toBeVisible();
  await expect(scene(page, '.bk-shop')).toBeVisible({ timeout: 3000 });
  // Close the tab, reopen it from File.
  await k(page, 'dv-tab-x-4').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await k(page, `dv-menu-${FILE}`).click();
  await menuItem(page, AR.items.reopen).click();
  await expect(scene(page, '.dv-tab')).toHaveCount(4);
  await expect(scene(page, '.bk-shop')).toBeVisible();
  // Window: the tabs as checked items.
  await k(page, `dv-menu-${WINDOW}`).click();
  await expect(menuItem(page, AR.sites.recipes[1])).toHaveAttribute('aria-checked', 'false');
  await menuItem(page, AR.sites.recipes[1]).click();
  await expect(badge(page)).toHaveText(await fmt(page, 16));
  // The extensions menu (the kit's): its Options open the dashboard's lists.
  await k(page, 'dv-puzzle').click();
  await expect(scene(page, '.xt-extmenu')).toContainText(AR.name);
  await expect(k(page, 'dv-puzzle')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'xt-em-options').click();
  await expect(k(page, 'sec-lists')).toHaveAttribute('aria-current', 'page');
  expect(errors).toEqual([]);
});

test('both languages: English text and direction; what the user did stays through a language switch', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, false);
  await k(page, 'allow-lamaa').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
  await expect(scene(page, '.dv-app-name')).toHaveText(EN.browser);
  await expect(k(page, `dv-menu-${FILE}`)).toHaveText(EN.menus.file);
  await popup(page);
  await expect(scene(page, '.bk-state')).toHaveText(EN.pop.on);
  await expect(k(page, 'allow-lamaa')).toHaveAttribute('aria-pressed', 'true');
  await expect(badge(page)).toHaveText('18');
  await expect(k(page, 'pause')).toHaveText(EN.pop.acts[2].replace('{m}', '30 minutes'));
  await k(page, 'act-dash').click();
  await expect(k(page, 'sec-overview')).toHaveText(EN.dash.nav[0][1]);
  await expect(scene(page, '.bk-dayline')).toContainText(EN.dash.overview.days[6]);
  expect(errors).toEqual([]);
});

test('on a phone (375) every opened state fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('blocker'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    await look('start');
    await popup(page);
    await look('popup');
    await k(page, 'co-lamaa').click();
    await look('addresses');
    await k(page, 'pow').click();
    await look('off');
    await page.keyboard.press('Escape');
    await look('off page');
    await k(page, 'modal-x').click();
    await look('cookie wall');
    await popup(page);
    await k(page, 'pow').click();
    await k(page, 'act-report').click();
    await look('report');
    await k(page, 'rep-send').click();
    await look('report error');
    await k(page, 'rep-back').click();
    await k(page, 'pause').click();
    await look('paused');
    await k(page, 'resume').click();
    await k(page, 'act-pick').click();
    await look('picking');
    await page.keyboard.press('Escape');
    await k(page, 'dv-tab-2').click();
    await look('recipes');
    await k(page, 'dv-tab-3').click();
    await k(page, 'cart').click();
    await look('shop');
    await k(page, 'dv-puzzle').click();
    await look('extensions');
    await k(page, 'xt-em-options').click();
    for (const s of ['overview', 'lists', 'allowed', 'rules', 'backup', 'about']) {
      await k(page, 'sec-' + s).click();
      await look('dashboard ' + s);
    }
    await k(page, 'sec-allowed').click();
    await k(page, 'allow-add').click();
    await look('allowed error');
    await k(page, 'sec-backup').click();
    await k(page, 'bk-import').click();
    await k(page, 'dlg-ok').click();
    await look('import');
    await page.keyboard.press('Escape');
    await k(page, 'dv-tab-new').click();
    await look('new tab');
    await popup(page);
    await look('new tab popup');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});

test('the default look is the kit’s: the key and its badge, a popup of one view with no close key, the kit’s extensions menu; the right-click menu hides what is under it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, true, false);
  await expect(k(page, 'xt-action')).toHaveAttribute(
    'aria-label',
    fill(AR.keyLabel, { e: AR.name, n: await fmt(page, 23) })
  );
  await expect(badge(page)).toHaveAttribute('data-color', 'primary');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup.bk-pop')).toHaveAttribute('data-size', 'standard');
  await expect(scene(page, '.bk-pop .xt-ptabs')).toHaveCount(0);
  await expect(k(page, 'xt-pop-x')).toHaveCount(0);
  await expect(k(page, 'xt-pop-settings')).toHaveCount(0);
  await expect(scene(page, '.bk-pop .bk-pop-foot')).toContainText('v3.2.0');
  await closePopup(page);
  // The right-click menu on the page: the browser's items, then the extension's one (single): hide the newsletter box.
  await scene(page, '[data-pick="newsletter"]').click({ button: 'right' });
  const item = scene(page, '.xt-menu [data-ext="true"]');
  await expect(item).toHaveText(fill(AR.pick.hide, { e: AR.pick.names.newsletter }));
  await expect(scene(page, '.xt-menu .xt-mitem').first()).toHaveText(AR.items.back);
  await item.click();
  await expect(scene(page, '[data-pick="newsletter"]')).toHaveCount(0);
  await expect(scene(page, '.bk-toast')).toContainText(AR.toasts.hidden);
  // Elsewhere on the page, from the keyboard (Shift+F10): the item starts picking.
  await k(page, 'scroll').focus();
  await page.keyboard.press('Shift+F10');
  await expect(scene(page, '.xt-menu [data-ext="true"]')).toHaveText(AR.ext.menuPick);
  await scene(page, '.xt-menu [data-ext="true"]').click();
  await expect(scene(page, '.bk-view')).toHaveAttribute('data-picking', 'true');
  await page.keyboard.press('Escape');
  // Unpinned from the extensions menu the key leaves the toolbar; pinned again it comes back with its count.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-pin').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'xt-em-pin').click();
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  expect(errors).toEqual([]);
});

test('the compact look (English): a small popup with its views behind keys in its head, a dot on the key, the traces always said', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, true, false);
  await page.locator('[data-preview-lang="en"]').click();
  await choose(page, 'ext-shell', 'extshell-compact');
  await expect(badge(page)).toHaveAttribute('data-dot', 'true');
  await expect(badge(page)).toHaveText('');
  await expect(scene(page, '[data-k="xt-action"] .xt-tile')).toHaveAttribute('data-icon', 'glyph-on-color');
  // inline: the trace says what was blocked without a hover.
  await expect(scene(page, '.bk-slot--top .bk-trace > span')).toHaveCSS('opacity', '1');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.bk-pop')).toHaveAttribute('data-size', 'compact');
  await expect(scene(page, '.bk-pop .bk-pop-foot')).toHaveCount(0);
  await expect(k(page, 'pow')).toBeVisible();
  await expect(k(page, 'q-cookies')).toHaveCount(0);
  await k(page, 'xt-view-quick').click();
  await expect(scene(page, '.bk-pop-head')).toContainText(EN.ext.views[1]);
  await k(page, 'q-cookies').click();
  await expect(scene(page, '.bk-wall')).toBeVisible();
  await k(page, 'q-cookies').click();
  await k(page, 'xt-pop-back').click();
  await expect(k(page, 'pow')).toBeVisible();
  await k(page, 'xt-view-tools').click();
  await k(page, 'act-report').click();
  await expect(scene(page, '.bk-sheet')).toContainText(EN.report.title);
  expect(await focused(page)).toBe('rep-back');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.bk-sheet')).toHaveCount(0);
  expect(await focused(page)).toBe('act-report');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
  expect(await focused(page)).toBe('xt-action');
  // Help → Report: the popup opens on its tools with the sheet.
  await k(page, `dv-menu-6`).click();
  await menuItem(page, EN.items.report).click();
  await expect(scene(page, '.bk-sheet')).toBeVisible();
  await expect(scene(page, '.bk-pop-head')).toContainText(EN.ext.views[2]);
  expect(errors).toEqual([]);
});

test('the side panel look: a wide popup listing its views, the settings in the browser’s side panel, a card in the page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, true, false);
  await choose(page, 'ext-shell', 'extshell-sidepanel');
  await expect(badge(page)).toHaveAttribute('data-color', 'neutral');
  // card: the kit's card at the window's corner instead of the traces.
  await expect(scene(page, '.xt-card')).toContainText(fill(AR.ext.card, { n: await fmt(page, 23) }));
  await expect(scene(page, '.bk-trace').first()).toBeHidden();
  await k(page, 'xt-action').click();
  await expect(scene(page, '.bk-pop')).toHaveAttribute('data-size', 'wide');
  await expect(k(page, 'xt-view-site')).toContainText(AR.ext.views[0]);
  await k(page, 'xt-view-site').click();
  await expect(k(page, 'pow')).toBeVisible();
  // The settings key opens the side panel: the filter lists act live, an allowed site goes with undo.
  await k(page, 'xt-pop-settings').click();
  await expect(scene(page, '.xt-side')).toBeVisible();
  await expect(scene(page, '.bk-pop')).toHaveCount(0);
  await k(page, 'sd-list-trackers').click();
  await expect(k(page, 'sd-list-trackers')).toHaveAttribute('aria-checked', 'false');
  await expect(badge(page)).toHaveText(await fmt(page, 6));
  await k(page, 'sd-list-trackers').click();
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  await k(page, 'sd-rm-najm-bank.example').click();
  await expect(k(page, 'sd-rm-najm-bank.example')).toHaveCount(0);
  await k(page, 'toast-undo').click();
  await expect(k(page, 'sd-rm-najm-bank.example')).toHaveCount(1);
  await k(page, 'sd-dash').click();
  await expect(k(page, 'sec-overview')).toHaveAttribute('aria-current', 'page');
  await k(page, 'xt-side-x').click();
  await expect(scene(page, '.xt-side')).toHaveCount(0);
  // The extensions menu opens the side panel (no options page on this look).
  await k(page, 'dv-tab-1').click();
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'xt-em-options')).toHaveCount(0);
  await k(page, 'xt-em-side').click();
  await expect(scene(page, '.xt-side')).toBeVisible();
  await k(page, 'xt-side-x').click();
  // The card's keys: pick an element; turn the site off (the card goes with the blocking).
  await k(page, 'xt-in-pick').click();
  await expect(scene(page, '.bk-view')).toHaveAttribute('data-picking', 'true');
  await expect(scene(page, '.xt-card')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await k(page, 'xt-in-off').click();
  await expect(badge(page)).toHaveText(await fmt(page, 0));
  await expect(scene(page, '.xt-card')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the simple look with the light pages (English): Safari-like, a letter, no badge, nothing in the page; removed, gone with no goodbye page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, true, false);
  await page.locator('[data-preview-lang="en"]').click();
  await choose(page, 'ext-shell', 'extshell-simple');
  await choose(page, 'ext-pages', 'extpages-light');
  await expect(scene(page, '.dv-browser')).toHaveAttribute('data-xt-look', 'safari');
  await expect(scene(page, '[data-k="xt-action"] .xt-letter')).toHaveText(EN.name.charAt(0));
  await expect(badge(page)).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-label', fill(EN.keyLabel, { e: EN.name, n: '23' }));
  await expect(scene(page, '.bk-trace').first()).toBeHidden();
  await k(page, `dv-menu-${VIEW}`).click();
  await expect(menuItem(page, EN.items.trace)).toBeDisabled();
  await page.keyboard.press('Escape');
  // The right-click menu: the extension's first item only (single).
  await scene(page, '[data-pick="trending"]').click({ button: 'right' });
  await expect(scene(page, '.xt-menu [data-ext="true"]')).toHaveCount(1);
  await expect(scene(page, '.xt-sub')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // Remove: asked first; no goodbye page; the ads, the pop-up and the cookie wall are back.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.bk-toast')).toContainText(EN.toasts.gone);
  await expect(scene(page, '.bk-slot[data-blocked="false"]')).toHaveCount(5);
  await expect(scene(page, '.bk-veil')).toBeVisible();
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'xt-em-open')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the full pages: a submenu on right-click, remove with a survey, install again with the permissions explained, then the welcome steps', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, true, false);
  await choose(page, 'ext-pages', 'extpages-full');
  await scene(page, '.bk-n-title').click({ button: 'right' });
  await k(page, 'xt-ctx-ext').click();
  await expect(scene(page, '.xt-sub .xt-mitem')).toHaveText([AR.ext.menuPick, AR.ext.menuOff, AR.ext.menuReport]);
  await k(page, 'xt-sub-1').click();
  await expect(badge(page)).toHaveText(await fmt(page, 0));
  await expect(scene(page, '.bk-toast')).toContainText('madar-news.example');
  // siteToggle both: the popup's big key is there, as today.
  await k(page, 'xt-action').click();
  await expect(k(page, 'pow')).toHaveAttribute('aria-pressed', 'false');
  await k(page, 'pow').click();
  await page.keyboard.press('Escape');
  // Remove: the goodbye page with its survey; the ads are back.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'dv-url')).toHaveValue('hajib.example/goodbye');
  await expect(scene(page, '.xt-bye')).toContainText(AR.ext.bye[0]);
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'dv-tab-1').click();
  await expect(scene(page, '.bk-slot[data-blocked="false"]')).toHaveCount(5);
  // Install again: why each permission first, then the browser's dialog, then the welcome page (not pinned yet).
  await k(page, 'dv-tab-4').click();
  await k(page, 'xt-bye-again').click();
  await expect(scene(page, '.xt-explain')).toContainText(AR.ext.perms[0][1]);
  await k(page, 'xt-explain-go').click();
  await k(page, 'xt-inst-add').click();
  await expect(k(page, 'dv-url')).toHaveValue('extension://hajib/welcome');
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'xt-step-pin').click();
  await expect(k(page, 'xt-action')).toBeVisible();
  await k(page, 'xt-step-try').click();
  await expect(scene(page, '.bk-n-title')).toBeVisible();
  await expect(badge(page)).toHaveText(await fmt(page, 23));
  expect(errors).toEqual([]);
});

test('the site switch in the options (an adjustment of the pages): the popup sends to the allowed sites', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, true, false);
  await choose(page, 'ext-pages', 'extpages-medium', { 'site-toggle': 'options' });
  await k(page, 'xt-action').click();
  await expect(k(page, 'pow')).toHaveCount(0);
  await expect(scene(page, '.bk-here')).toContainText(AR.ext.siteNote);
  await k(page, 'site-opts').click();
  await expect(k(page, 'sec-allowed')).toHaveAttribute('aria-current', 'page');
  expect(await focused(page)).toBe('allow-in');
  expect(errors).toEqual([]);
});

test('on a phone (375) the other looks and pages fit too, in both languages', async ({ page }) => {
  test.setTimeout(180000);
  const errors = watchErrors(page);
  await open(page, 375, 800, true, false);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    for (const [shell, pages] of [
      ['extshell-compact', 'extpages-full'],
      ['extshell-sidepanel', 'extpages-full'],
      ['extshell-simple', 'extpages-light']
    ]) {
      await choose(page, 'ext-shell', shell);
      await choose(page, 'ext-pages', pages);
      await page.evaluate(() => window.Hawiya.preview.reset('blocker'));
      await look(shell + ' start');
      await k(page, 'xt-action').click();
      await look(shell + ' popup');
      if (await k(page, 'xt-view-tools').count()) {
        await k(page, 'xt-view-tools').click();
        await k(page, 'act-report').click();
        await look(shell + ' report');
      }
      await closePopup(page);
      await scene(page, '.bk-n-title').click({ button: 'right' });
      if (await k(page, 'xt-ctx-ext').count()) await k(page, 'xt-ctx-ext').click();
      await look(shell + ' right-click');
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      if (shell === 'extshell-sidepanel') {
        await look(shell + ' card');
        await k(page, 'dv-puzzle').click();
        await k(page, 'xt-em-side').click();
        await look(shell + ' side panel');
        await k(page, 'xt-side-x').click();
      }
      await k(page, 'dv-puzzle').click();
      await look(shell + ' extensions');
      await k(page, 'xt-em-remove').click();
      await look(shell + ' remove?');
      await k(page, 'xt-ask-yes').click();
      await look(shell + ' removed');
      if (pages === 'extpages-full') {
        await k(page, 'xt-bye-again').click();
        await look(shell + ' why');
        await k(page, 'xt-explain-go').click();
        await look(shell + ' install');
        await k(page, 'xt-inst-add').click();
        await look(shell + ' welcome');
      }
    }
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});
