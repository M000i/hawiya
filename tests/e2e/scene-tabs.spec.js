// The «tabs» example is a tab manager extension in a browser on a Mac desktop that works (owner's requests,
// 2026-11-30: five examples per project type, «an experience close to 100%»; picker/scenes/tabs.js on the device kit,
// picker/scenes/devices.js): fourteen tabs crowd the strip; the extension's badge counts them; its popup searches
// every open tab as it is typed (marks, arrows, Enter switches), closes the duplicates after asking, groups the tabs
// by site (coloured groups on the strip that fold, take a new name, take tabs moved by menu or by drag), puts tabs to
// sleep (the memory meter drops), pins them, saves and restores sessions (delete with undo) and reopens the recently
// closed; its dashboard (a page in a new tab) shows the tabs as cards to select and close, drag to reorder, the
// shortcuts and the settings (the badge, the sites that never sleep, sleep after N minutes). The page under it
// changes with the active tab, the browser's menus and keys stay in step, both languages, every opened state fits a
// phone, and nothing logs an error.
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
const tabs = load('tabs.js').scenes.tabs;
const AR = tabs.text.ar;
const EN = tabs.text.en;
// The menu bar: the system's menu (0), the browser's (1), then File (2), View, History, Tab, Window (6).
const FILE = 2;
const WINDOW = 6;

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
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('browser-extension');
  await page.locator('[data-preview-scene="tabs"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const item = (page, menu, i) => k(page, `dv-item-${menu}-${i}`);
const latin = (s) => String(s).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const badge = async (page) => latin(await scene(page, '.xt-badge').textContent());
const strip = (page) => scene(page, '.dv-tabs .dv-tab');
const order = (page) =>
  scene(page, '.dv-tabs .dv-tab-key').evaluateAll((list) => list.map((b) => b.getAttribute('data-k').slice(7)));
const meter = async (page) => Number(await scene(page, '.tt-bar').getAttribute('aria-valuenow'));
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// How far anything stands out of the scene sideways, measured where it can be seen (the crowded tab strip and the
// panes that scroll clip what they hold), as tests/e2e/scenes.spec.js measures it.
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
// A template of a setting element not in the starter data (the extension's look and pages).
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
async function popup(page) {
  await k(page, 'xt-action').click();
  await expect(scene(page, '.tt-pop')).toBeVisible();
}

test('the first state: fourteen tabs crowd the strip, the badge counts them, the menus, the active tab’s page', async ({
  page
}) => {
  const errors = watchErrors(page);
  // The start state's contract (the scene's header comment).
  const s = tabs.start();
  expect([s.tabs.length, s.active, s.other.length, s.groups.length, s.sessions.length, s.closed.length]).toEqual([
    14, 3, 2, 1, 2, 3
  ]);
  await open(page);
  await expect(scene(page, '.dv-mac .dv-browser')).toBeVisible();
  const names = await scene(page, '.dv-menubar-key').allTextContents();
  expect(names.slice(1)).toEqual([AR.browser, ...AR.menus]);
  await expect(strip(page)).toHaveCount(14);
  expect(await badge(page)).toBe('14');
  // Nothing covers the page at first: the popup is closed and its key calls for a look until it is opened once.
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('data-hint', 'true');
  // Pinned tabs first, three asleep, one group with its name before its tabs and its colour under them.
  await expect(scene(page, '.dv-tab.tt-pinned')).toHaveCount(2);
  await expect(scene(page, '.dv-tab[data-sleep="true"]')).toHaveCount(3);
  await expect(scene(page, '.tt-chip')).toHaveText([AR.groupNames[0]]);
  await expect(scene(page, '.dv-tab[data-group="primary"]')).toHaveCount(3);
  await expect(k(page, 'dv-tab-3')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'dv-url')).toHaveValue('docs.waraq.app/d/q1-plan');
  await expect(scene(page, '.tt-paper h1')).toHaveText(AR.pages.docs[0].t);
  // A click on the group's name folds it on the strip (the active tab moves out of it), a second one unfolds it.
  await k(page, 'chip-1').click();
  await expect(k(page, 'chip-1')).toHaveAttribute('aria-expanded', 'false');
  await expect(scene(page, '.dv-tab[data-fold="true"]')).toHaveCount(3);
  await expect(k(page, 'dv-tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.tt-inbox')).toBeVisible();
  await k(page, 'chip-1').click();
  await expect(scene(page, '.dv-tab[data-fold="true"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the popup: search every open tab as it is typed, the matches marked, arrows move, Enter switches the tab', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  expect(await focused(page)).toBe('pop-q');
  await page.keyboard.type('nakhla');
  const options = scene(page, '.tt-res [role="option"]');
  await expect(options).toHaveCount(2);
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await expect(options.first().locator('mark')).toHaveText(['nakhla']);
  await expect(k(page, 'pop-q')).toHaveAttribute('aria-activedescendant', 'tt-res-7');
  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'pop-q')).toHaveAttribute('aria-activedescendant', 'tt-res-10');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  // Enter: the chosen tab (asleep) wakes in front, the popup closes.
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  await expect(k(page, 'dv-tab-10')).toHaveAttribute('aria-selected', 'true');
  expect(await focused(page)).toBe('dv-tab-10');
  await expect(scene(page, '.tt-site[data-site="shop"] h1')).toHaveText(AR.pages.shop[1].t);
  await expect(scene(page, '.dv-tab[data-sleep="true"]')).toHaveCount(2);
  // Titles in Arabic, with the letters often typed one for another; Enter takes the first; nothing found says so.
  await popup(page);
  await k(page, 'pop-q').fill('الاسلوب');
  await expect(options).toHaveCount(1);
  await expect(options.first().locator('mark')).toHaveText(['الأسلوب']);
  await k(page, 'pop-q').fill('zzz');
  await expect(scene(page, '.tt-pop .tt-empty')).toContainText(AR.pop.none[0].replace('{q}', 'zzz'));
  // Esc clears the search, a second Esc closes the popup and gives the focus back to the key.
  await page.keyboard.press('Escape');
  await expect(k(page, 'pop-q')).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  expect(await focused(page)).toBe('xt-action');
  // A tab of the other window comes here when it is chosen.
  await popup(page);
  await k(page, 'pop-q').fill(AR.pages.maps[0].t);
  await page.keyboard.press('Enter');
  await expect(strip(page)).toHaveCount(15);
  expect(await badge(page)).toBe('15');
  await expect(scene(page, '.tt-trip h1')).toHaveText(AR.pages.maps[0].t);
  // A click outside the popup closes it, as in a browser.
  await popup(page);
  await scene(page, '.tt-site').first().click();
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('close duplicates counts them and asks first, then closes them: the count drops, they wait in Recently closed', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  await expect(k(page, 'act-dups').locator('b')).toHaveText(/^(3|٣)$/);
  await k(page, 'act-dups').click();
  const ask = scene(page, '.tt-confirm[role="alertdialog"]');
  await expect(ask).toBeVisible();
  await expect(ask).toHaveAttribute('aria-modal', 'true');
  expect(await focused(page)).toBe('confirm-no');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('confirm-yes');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('confirm-no');
  await page.keyboard.press('Escape');
  await expect(ask).toHaveCount(0);
  await expect(strip(page)).toHaveCount(14);
  expect(await focused(page)).toBe('act-dups');
  await k(page, 'act-dups').click();
  await k(page, 'confirm-yes').click();
  await expect(strip(page)).toHaveCount(11);
  expect(await badge(page)).toBe('11');
  await expect(k(page, 'act-dups')).toBeDisabled();
  await expect(scene(page, '.tt-toast')).toBeVisible();
  // The tab in front and the pinned one stayed; the copies went.
  for (const id of [1, 3, 8]) await expect(k(page, `dv-tab-${id}`)).toHaveCount(1);
  for (const id of [6, 12, 14]) await expect(k(page, `dv-tab-${id}`)).toHaveCount(0);
  await k(page, 'xt-ptab-closed').click();
  // The last one closed comes first.
  await expect(scene(page, '.tt-pop .tt-list .tt-t').first()).toHaveText(AR.pages.news[0].t);
  await expect(scene(page, '.tt-pop .tt-list .tt-u').first()).toContainText(AR.ago.zero);
  // Undo puts them back.
  await k(page, 'toast-undo').click();
  await expect(strip(page)).toHaveCount(14);
  expect(await badge(page)).toBe('14');
  expect(errors).toEqual([]);
});

test('group by site makes coloured groups on the strip; a group folds, takes a new name and colour, tabs move by menu and by drag', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  await k(page, 'act-group').click();
  const sites = ['docs', 'code', 'shop', 'news'].map((s) => AR.sites[s][0]);
  await expect(scene(page, '.tt-chip')).toHaveText(sites);
  await expect(scene(page, '.dv-tab[data-group]')).toHaveCount(9);
  await expect(scene(page, '.tt-pop .tt-gname')).toHaveText(sites);
  expect(await order(page)).toEqual(['1', '2', '3', '4', '6', '5', '9', '7', '10', '8', '14', '11', '12', '13']);
  const tones = await scene(page, '.tt-chip').evaluateAll((l) => l.map((c) => c.getAttribute('data-tone')));
  expect(new Set(tones).size).toBe(4);
  const ids = await scene(page, '.tt-chip').evaluateAll((l) => l.map((c) => c.getAttribute('data-k').slice(5)));
  // Rename in place: a click on the name, Enter keeps it; Esc would leave it as it was.
  await k(page, `gname-${ids[0]}`).click();
  await expect(k(page, 'gname-field')).toBeFocused();
  await k(page, 'gname-field').fill('مشروع الإطلاق');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-chip').first()).toHaveText('مشروع الإطلاق');
  expect(await focused(page)).toBe(`gname-${ids[0]}`);
  await k(page, `gname-${ids[1]}`).click();
  await k(page, 'gname-field').fill('x');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tt-chip').nth(1)).toHaveText(sites[1]);
  await expect(scene(page, '.tt-pop')).toBeVisible();
  // A new colour.
  await k(page, `gdot-${ids[1]}`).click();
  await expect(k(page, `chip-${ids[1]}`)).not.toHaveAttribute('data-tone', tones[1]);
  // Fold: its tabs leave the strip and the list.
  await k(page, `gfold-${ids[2]}`).click();
  await expect(k(page, `gfold-${ids[2]}`)).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, `chip-${ids[2]}`)).toHaveAttribute('aria-expanded', 'false');
  await expect(scene(page, '.dv-tab[data-fold="true"]')).toHaveCount(2);
  await expect(k(page, 'row-7')).toHaveCount(0);
  await k(page, `gfold-${ids[2]}`).click();
  await expect(k(page, 'row-7')).toBeVisible();
  // «Move to» from the tab's options: the shop tab goes to the first group.
  await k(page, 'more-7').click();
  await expect(k(page, 'more-7')).toHaveAttribute('aria-expanded', 'true');
  await k(page, `mto-7-${ids[0]}`).click();
  await expect(k(page, `mto-7-${ids[0]}`)).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'dv-tab-7').locator('..')).toHaveAttribute('data-group', tones[0]);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tt-more')).toHaveCount(0);
  // A new group from the options, named at once.
  await k(page, 'more-13').click();
  await k(page, 'mto-13-new').click();
  await expect(k(page, 'gname-field')).toBeFocused();
  await k(page, 'gname-field').fill('سفر');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-chip')).toHaveCount(5);
  await expect(scene(page, '.tt-chip').last()).toHaveText('سفر');
  // Drag: the video tab dropped on a tab of the news group joins it, before that tab.
  const news = await k(page, 'dv-tab-14').locator('..').getAttribute('data-group');
  await page.locator('#stage-full').click();
  await expect(scene(page, '.dv-mac')).toHaveAttribute('data-room', 'tall');
  // Both rows in the middle of the popup, clear of the notification at its foot.
  await scene(page, '.tt-row[data-tab="11"]').evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await scene(page, '.tt-row[data-tab="11"]').dragTo(scene(page, '.tt-row[data-tab="14"]'));
  await expect(k(page, 'dv-tab-11').locator('..')).toHaveAttribute('data-group', news);
  const after = await order(page);
  expect(after.indexOf('11')).toBe(after.indexOf('14') - 1);
  expect(errors).toEqual([]);
});

test('sleep lowers the memory meter, the strip dims the sleeping tabs; a tab pins to the front', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  const start = await meter(page);
  expect(start).toBeGreaterThan(1500);
  await k(page, 'act-sleep').click();
  const lower = await meter(page);
  expect(lower).toBeLessThan(start);
  // The tab in front, the sites that never sleep and the pinned tabs stay awake.
  await expect(scene(page, '.dv-tab[data-sleep="true"]')).toHaveCount(10);
  await expect(k(page, 'dv-tab-3').locator('..')).not.toHaveAttribute('data-sleep', 'true');
  await expect(k(page, 'dv-tab-11').locator('..')).not.toHaveAttribute('data-sleep', 'true');
  await expect(scene(page, '.tt-toast')).toBeVisible();
  // One tab by its options; the open one cannot sleep.
  await k(page, 'more-11').click();
  await expect(k(page, 'msleep-11')).toBeDisabled();
  await k(page, 'more-3').click();
  await expect(k(page, 'msleep-3')).toBeDisabled();
  await k(page, 'more-1').click();
  await k(page, 'msleep-1').click();
  expect(await meter(page)).toBeLessThan(lower);
  await expect(k(page, 'row-1')).toHaveAttribute('data-sleep', 'true');
  // Opening a sleeping tab wakes it.
  await k(page, 'row-1').click();
  await expect(k(page, 'dv-tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'row-1')).not.toHaveAttribute('data-sleep', 'true');
  await expect(scene(page, '.tt-inbox')).toBeVisible();
  // Pin: the travel tab goes after the pinned ones, small.
  await k(page, 'more-13').click();
  await k(page, 'mpin-13').click();
  await expect(k(page, 'mpin-13')).toHaveAttribute('aria-pressed', 'true');
  expect((await order(page)).slice(0, 3)).toEqual(['1', '2', '13']);
  await expect(k(page, 'dv-tab-13').locator('..')).toHaveClass(/tt-pinned/);
  await k(page, 'mpin-13').click();
  await expect(k(page, 'dv-tab-13').locator('..')).not.toHaveClass(/tt-pinned/);
  expect(errors).toEqual([]);
});

test('sessions: save this one by name, restore one (the strip fills again), delete with undo; reopen the recently closed', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  await k(page, 'xt-ptab-sessions').click();
  await expect(scene(page, '.tt-sess strong')).toHaveText(AR.sess.names);
  await k(page, 'sess-save').click();
  await expect(k(page, 'sess-name')).toBeFocused();
  await expect(k(page, 'sess-name')).toHaveValue(/^جلسة /);
  await k(page, 'sess-name').fill('');
  await k(page, 'sess-ok').click();
  await expect(k(page, 'sess-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '.tt-pop .tt-err')).toHaveText(AR.sess.bad);
  await k(page, 'sess-name').fill('بحث المشتريات');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-sess strong')).toHaveText(['بحث المشتريات', ...AR.sess.names]);
  await expect(scene(page, '.tt-sess small').first()).toContainText(AR.today);
  expect(latin(await scene(page, '.tt-sess small').first().textContent())).toContain('14');
  // Restore the trip: four tabs open after the others, the first of them in front.
  await k(page, 'restore-1').click();
  await expect(strip(page)).toHaveCount(18);
  expect(await badge(page)).toBe('18');
  await expect(scene(page, '.tt-site[data-site="travel"] h1')).toHaveText(AR.pages.travel[0].t);
  // Delete with undo.
  await k(page, 'sdel-2').click();
  await expect(scene(page, '.tt-sess strong')).toHaveText(['بحث المشتريات', AR.sess.names[0]]);
  await expect(scene(page, '.tt-toast')).toContainText(AR.sess.names[1]);
  await k(page, 'toast-undo').click();
  await expect(scene(page, '.tt-sess strong')).toHaveText(['بحث المشتريات', ...AR.sess.names]);
  // A tab closed on the strip comes first in Recently closed and opens again from there.
  await k(page, 'dv-tab-x-9').click();
  await expect(strip(page)).toHaveCount(17);
  await popup(page);
  await k(page, 'xt-ptab-closed').click();
  await expect(scene(page, '.tt-pop .tt-list .tt-t').first()).toHaveText(AR.pages.code[1].t);
  await expect(scene(page, '.tt-pop .tt-list .tt-t')).toHaveCount(4);
  await k(page, 'reopen-0').click();
  await expect(strip(page)).toHaveCount(18);
  await expect(scene(page, '.dv-tab.is-on .dv-tab-title')).toHaveText(AR.pages.code[1].t);
  await expect(scene(page, '.tt-pop .tt-list .tt-t')).toHaveCount(3);
  // File → Reopen Closed Tab does the same.
  await k(page, `dv-menu-${FILE}`).click();
  await item(page, FILE, 1).click();
  await expect(strip(page)).toHaveCount(19);
  await expect(scene(page, '.dv-tab.is-on .dv-tab-title')).toHaveText(AR.pages.news[1].t);
  expect(errors).toEqual([]);
});

test('the dashboard: cards by group, select several to close, drag to reorder, the shortcuts, the settings', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  await k(page, 'pop-dash').click();
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  await expect(strip(page)).toHaveCount(15);
  await expect(k(page, 'dv-url')).toHaveValue('extension://tidy-tabs/dashboard');
  await expect(scene(page, '.tt-dash h1')).toHaveText(AR.name);
  await expect(scene(page, '.tt-card')).toHaveCount(14);
  await expect(scene(page, '.tt-block h2')).toHaveText([AR.pop.pinned, AR.groupNames[0], AR.pop.loose]);
  await expect(scene(page, '.tt-card[data-sleep="true"]')).toHaveCount(3);
  // Select two and close them.
  await k(page, 'pick-7').check();
  await k(page, 'pick-8').check();
  await expect(scene(page, '.tt-card[data-sel="true"]')).toHaveCount(2);
  await expect(k(page, 'sel-all')).toHaveJSProperty('indeterminate', true);
  await k(page, 'sel-close').click();
  await expect(scene(page, '.tt-card')).toHaveCount(12);
  await expect(strip(page)).toHaveCount(13);
  expect(await badge(page)).toBe('13');
  // Select two and group them.
  await k(page, 'pick-11').check();
  await k(page, 'pick-13').check();
  await k(page, 'sel-group').click();
  await expect(scene(page, '.tt-chip')).toHaveText([AR.groupNames[0], AR.groupNames[1]]);
  await expect(scene(page, '.tt-block h2')).toHaveText([
    AR.pop.pinned,
    AR.groupNames[0],
    AR.groupNames[1],
    AR.pop.loose
  ]);
  // Drag a card onto another: it moves before it, on the strip too.
  await scene(page, '.tt-card[data-tab="10"]').dragTo(scene(page, '.tt-card[data-tab="9"]'));
  let now = await order(page);
  expect(now.indexOf('10')).toBe(now.indexOf('9') - 1);
  // Alt and an arrow move the card one place (forward is to the left in Arabic).
  await k(page, 'card-10').focus();
  await page.keyboard.press('Alt+ArrowLeft');
  now = await order(page);
  expect(now.indexOf('10')).toBe(now.indexOf('9') + 1);
  expect(await focused(page)).toBe('card-10');
  // A card opens its tab.
  await k(page, 'card-4').click();
  await expect(k(page, 'dv-tab-4')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.tt-paper h1')).toHaveText(AR.pages.docs[1].t);
  // The shortcuts and the settings, from the popup's settings key.
  await popup(page);
  await k(page, 'xt-pop-settings').click();
  await expect(k(page, 'dnav-2')).toHaveAttribute('aria-selected', 'true');
  await expect(strip(page)).toHaveCount(13);
  await k(page, 'dnav-1').click();
  await expect(scene(page, '.tt-keys').first().locator('li')).toHaveCount(AR.dash.keys.length);
  await expect(scene(page, '.tt-keys kbd').first()).toHaveText('⌥⇧T');
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'dnav-2')).toHaveAttribute('aria-selected', 'true');
  // The badge switch.
  await k(page, 'set-badge').click();
  await expect(k(page, 'set-badge')).toHaveAttribute('aria-checked', 'false');
  await expect(scene(page, '.xt-badge')).toHaveCount(0);
  await k(page, 'set-badge').click();
  expect(await badge(page)).toBe('13');
  // Sites that never sleep: a wrong address is refused, a right one added, one removed.
  await k(page, 'ex-add').fill('not a site');
  await page.keyboard.press('Enter');
  await expect(k(page, 'ex-add')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '.tt-exbox .tt-err')).toHaveText(AR.dash.set.exBad[0]);
  await k(page, 'ex-add').fill('mashhad.tv');
  await k(page, 'ex-addkey').click();
  await expect(scene(page, '.tt-exbox .tt-err')).toHaveText(AR.dash.set.exBad[1]);
  await k(page, 'ex-add').fill('https://www.Nakhla.shop/cart');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-exlist bdi')).toHaveText(['mawid.app', 'mashhad.tv', 'nakhla.shop']);
  await k(page, 'exrm-0').click();
  await expect(scene(page, '.tt-exlist bdi')).toHaveText(['mashhad.tv', 'nakhla.shop']);
  // Sleep after five minutes: the idle tabs go to sleep at once.
  const asleep = await scene(page, '.dv-tab[data-sleep="true"]').count();
  await k(page, 'set-after').selectOption('5');
  expect(await scene(page, '.dv-tab[data-sleep="true"]').count()).toBeGreaterThan(asleep);
  await expect(scene(page, '.tt-toast')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the browser stays in step: new and closed tabs move the badge, the menus list the tabs, the page follows the active tab', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dv-tab-new').click();
  await expect(strip(page)).toHaveCount(15);
  expect(await badge(page)).toBe('15');
  expect(await focused(page)).toBe('dv-url');
  await expect(scene(page, '.tt-newtab')).toBeVisible();
  // The address field: a known site opens in the tab, back and forward walk its history.
  await k(page, 'dv-url').fill('nakhla.shop/cart');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-site[data-site="shop"] h1')).toHaveText(AR.pages.shop[1].t);
  await expect(k(page, 'dv-back')).toBeEnabled();
  await k(page, 'cart-back').click();
  await expect(scene(page, '.tt-site[data-site="shop"] h1')).toHaveText(AR.pages.shop[0].t);
  await k(page, 'dv-back').click();
  await expect(scene(page, '.tt-site[data-site="shop"] h1')).toHaveText(AR.pages.shop[1].t);
  await k(page, 'dv-forward').click();
  await expect(scene(page, '.tt-site[data-site="shop"] h1')).toHaveText(AR.pages.shop[0].t);
  await k(page, 'dv-url').fill('unknown.example');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-offline h1')).toHaveText(AR.offline[0]);
  // The keyboard: ⌘W closes the tab, ⌘T opens one, ⇧⌘T brings back the closed one.
  await page.keyboard.press('Meta+KeyW');
  await expect(strip(page)).toHaveCount(14);
  expect(await badge(page)).toBe('14');
  await page.keyboard.press('Meta+KeyT');
  await expect(strip(page)).toHaveCount(15);
  await page.keyboard.press('Meta+KeyW');
  await page.keyboard.press('Meta+Shift+KeyT');
  await expect(strip(page)).toHaveCount(15);
  await expect(scene(page, '.tt-newtab')).toBeVisible();
  // The kit's close key on a tab.
  await k(page, 'dv-tab-x-4').click();
  await expect(strip(page)).toHaveCount(14);
  // Window lists the open tabs with the one in front checked; a click switches to it.
  await k(page, `dv-menu-${WINDOW}`).click();
  const listed = scene(page, '.dv-menu [role="menuitemcheckbox"]');
  await expect(listed).toHaveCount(14);
  await expect(scene(page, '.dv-menu [aria-checked="true"] .dv-menu-label')).toHaveText(AR.newtab.title);
  await listed.filter({ hasText: AR.pages.video[0].t }).click();
  await expect(k(page, 'dv-tab-11')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.tt-player')).toBeVisible();
  await k(page, 'video-play').click();
  await expect(k(page, 'video-play')).toHaveAttribute('aria-pressed', 'true');
  // Each site its own page: mail opens a message.
  await k(page, 'dv-tab-1').click();
  await k(page, 'mail-2').click();
  await expect(scene(page, '.tt-msg h1')).toHaveText(AR.pages.mail[0].rows[2][1]);
  await expect(scene(page, '.dv-tab.is-on .dv-tab-title')).toHaveText(AR.pages.mail[0].rows[2][1]);
  // The extension's own shortcuts: Alt Shift G groups by site, Alt Shift T opens the popup.
  await page.keyboard.press('Alt+Shift+KeyG');
  await expect(scene(page, '.tt-chip')).toHaveCount(4);
  await page.keyboard.press('Alt+Shift+KeyT');
  await expect(scene(page, '.tt-pop')).toBeVisible();
  expect(await focused(page)).toBe('pop-q');
  expect(errors).toEqual([]);
});

test('English: the same tool left to right, and what was done stays through a new identity and the switch', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await popup(page);
  await k(page, 'act-group').click();
  await k(page, 'act-dups').click();
  await k(page, 'confirm-yes').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
  await expect(scene(page, '.dv-app-name')).toHaveText(EN.browser);
  await expect(k(page, `dv-menu-${FILE}`)).toHaveText(EN.menus[0]);
  await expect(strip(page)).toHaveCount(11);
  expect(await badge(page)).toBe('11');
  await expect(scene(page, '.tt-chip')).toHaveText(['docs', 'code', 'shop', 'news'].map((s) => EN.sites[s][0]));
  await expect(scene(page, '.tt-paper h1')).toHaveText(EN.pages.docs[0].t);
  if (!(await scene(page, '.tt-pop').count())) await popup(page);
  await k(page, 'pop-q').fill('inbox');
  await expect(scene(page, '.tt-res [role="option"]')).toHaveCount(1);
  await expect(scene(page, '.tt-res mark')).toHaveText(['Inbox']);
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-inbox')).toBeVisible();
  await popup(page);
  await k(page, 'xt-ptab-sessions').click();
  await expect(scene(page, '.tt-sess strong')).toHaveText(EN.sess.names);
  await expect(scene(page, '.tt-sess small').first()).toHaveText('4 tabs · 27 November');
  expect(errors).toEqual([]);
});

test('on a phone (375) every opened state fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('tabs'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    await look('start');
    // The active tab keeps its title in view on the crowded strip.
    await expect(scene(page, '.dv-tab.is-on .dv-tab-title')).toBeVisible();
    await popup(page);
    await look('popup');
    await k(page, 'pop-q').fill(lang === 'ar' ? 'خطة' : 'plan');
    await look('search');
    await k(page, 'pop-q').fill('');
    await k(page, 'act-group').click();
    await look('grouped');
    await k(page, 'more-7').click();
    await look('options');
    await k(page, 'act-dups').click();
    await look('question');
    await k(page, 'confirm-no').click();
    await k(page, 'by-1').click();
    await look('by window');
    await k(page, 'xt-ptab-sessions').click();
    await k(page, 'sess-save').click();
    await look('sessions');
    await k(page, 'xt-ptab-closed').click();
    await look('closed');
    await k(page, 'pop-dash').click();
    await look('dashboard');
    await k(page, 'pick-7').check();
    await look('selected');
    await k(page, 'dnav-1').click();
    await look('shortcuts');
    await k(page, 'dnav-2').click();
    await k(page, 'ex-addkey').click();
    await look('settings');
    for (const id of [2, 4, 5, 7, 8, 10, 11, 13, 1]) {
      await k(page, `dv-tab-${id}`).evaluate((b) => b.click());
      await look('page ' + id);
    }
    await k(page, 'mail-0').evaluate((b) => b.click());
    await look('message');
    await k(page, 'dv-puzzle').click();
    await look('extensions');
    await k(page, 'dv-menu-1').click();
    await look('menu');
    await page.keyboard.press('Escape');
    await k(page, 'dv-light-close').click();
    await look('closed window');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});

// The extension on the kit (ctx.ext, ext-shell and ext-pages). The default look (standard, medium) is the one above.
test('the kit’s parts at the default look: the extensions menu, the right-click item, Remove and the goodbye page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.xt-badge')).toHaveAttribute('data-color', 'primary');
  expect(latin(await k(page, 'xt-action').getAttribute('aria-label'))).toBe(
    `${AR.name}: ${AR.count.many.replace('{n}', '14')}`
  );
  // The extensions menu: open, pin, options (the dashboard's settings), remove.
  await k(page, 'dv-puzzle').click();
  await expect(scene(page, '.xt-extmenu')).toBeVisible();
  await k(page, 'xt-em-pin').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'xt-em-pin').click();
  await expect(k(page, 'xt-action')).toHaveCount(1);
  await k(page, 'xt-em-open').click();
  await expect(scene(page, '.tt-pop')).toBeVisible();
  expect(await focused(page)).toBe('pop-q');
  await page.keyboard.press('Escape');
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-options').click();
  await expect(k(page, 'dnav-2')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'dv-url')).toHaveValue('extension://tidy-tabs/dashboard');
  // The right-click menu on a page: the browser's items, then the extension's one item (single).
  await k(page, 'dv-tab-3').click();
  await k(page, 'site').click({ button: 'right', position: { x: 40, y: 40 } });
  await expect(k(page, 'xt-ctx')).toBeVisible();
  const mine = scene(page, '.xt-mitem[data-ext="true"]');
  await expect(mine).toHaveText(AR.ext.menu[0]);
  await mine.click();
  await expect(scene(page, '.tt-pop')).toBeVisible();
  expect(await focused(page)).toBe('gname-field');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-chip')).toHaveCount(2);
  // Remove asks first, then the extension goes (its key, its dashboard) and the goodbye page opens.
  await page.keyboard.press('Escape');
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.xt-bye')).toBeVisible();
  await expect(k(page, 'dv-url')).toHaveValue('tidy-tabs.app/goodbye');
  await expect(scene(page, '.xt-survey')).toHaveCount(0);
  await page.keyboard.press('Alt+Shift+KeyT');
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  await k(page, 'dv-tab-new').click();
  await expect(scene(page, '.tt-newtab .tt-widget')).toHaveCount(0);
  // Installed again from the goodbye page: the key and the dashboard are back.
  await scene(page, '.dv-tab.is-on .dv-tab-x').click();
  await expect(scene(page, '.xt-bye')).toBeVisible();
  await k(page, 'xt-bye-again').click();
  await expect(k(page, 'xt-action')).toHaveCount(1);
  await expect(scene(page, '.tt-dash')).toBeVisible();
  expect(errors).toEqual([]);
});

test('compact look and full pages (English): one view with keys, the submenu, the address bar keyword, the new tab page, the survey', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('[data-preview-lang="en"]').click();
  await choose(page, 'ext-shell', 'extshell-compact');
  await choose(page, 'ext-pages', 'extpages-full');
  await expect(scene(page, '.xt-action .xt-tile')).toHaveAttribute('data-icon', 'glyph-on-color');
  await expect(scene(page, '.xt-badge')).toHaveAttribute('data-dot', 'true');
  await popup(page);
  await expect(scene(page, '.tt-pop')).toHaveAttribute('data-size', 'compact');
  await expect(scene(page, '.xt-ptabs')).toHaveCount(0);
  await k(page, 'xt-view-sessions').click();
  await expect(scene(page, '.tt-sess strong')).toHaveText(EN.sess.names);
  await expect(k(page, 'xt-pop-back')).toBeVisible();
  // A search from any view lists the tabs.
  await k(page, 'pop-q').fill('inbox');
  await expect(scene(page, '.tt-res [role="option"]')).toHaveCount(2);
  await k(page, 'xt-pop-back').click();
  await expect(scene(page, '.tt-meter')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  // The right-click menu: the extension's name with all its items.
  await k(page, 'site').click({ button: 'right', position: { x: 40, y: 40 } });
  await k(page, 'xt-ctx-ext').click();
  await expect(scene(page, '.xt-sub .xt-mitem')).toHaveText(EN.ext.menu);
  await k(page, 'xt-sub-1').click();
  await expect(scene(page, '.tt-toast')).toContainText('asleep');
  // The address bar: the keyword, a space, then a few letters lists the open tabs; Enter switches to one.
  await k(page, 'dv-url').fill(EN.ext.keyword + ' ');
  await page.keyboard.type('inbox');
  await expect(scene(page, '.xt-sug')).toHaveCount(2);
  await expect(scene(page, '.xt-sug').first()).toContainText('Inbox');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tt-inbox')).toBeVisible();
  // The new tab page is the extension's (dashboard); its key gives the browser's page back.
  await k(page, 'dv-tab-new').click();
  await expect(scene(page, '.xt-newtab')).toBeVisible();
  await expect(scene(page, '.xt-newtab .xt-widget h3')).toHaveText([EN.name, EN.pop.views[1], EN.pop.views[2]]);
  await k(page, 'nt-sess-1').click();
  await expect(strip(page)).toHaveCount(19);
  await k(page, 'dv-tab-new').click();
  await k(page, 'xt-nt-restore').click();
  await expect(scene(page, '.xt-newtab')).toHaveCount(0);
  await expect(scene(page, '.tt-newtab .tt-tiles')).toBeVisible();
  // Remove: the goodbye page asks why (the survey).
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(scene(page, '.xt-survey')).toBeVisible();
  await expect(scene(page, '.xt-survey .xt-radio')).toHaveText(EN.ext.reasons);
  expect(errors).toEqual([]);
});

test('side panel look and light pages: a list of views, the settings in the side panel, the browser’s own new tab, no goodbye page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-shell', 'extshell-sidepanel');
  await choose(page, 'ext-pages', 'extpages-light');
  await expect(scene(page, '.xt-badge')).toHaveAttribute('data-color', 'neutral');
  await popup(page);
  await expect(scene(page, '.tt-pop')).toHaveAttribute('data-size', 'wide');
  await expect(scene(page, '.xt-vrow')).toHaveCount(3);
  await k(page, 'xt-view-closed').click();
  await expect(scene(page, '.tt-pop [data-k^="closed-"]')).toHaveCount(3);
  // The settings key opens the side panel (no options page on this look).
  await k(page, 'xt-pop-settings').click();
  await expect(k(page, 'xt-side')).toBeVisible();
  await expect(scene(page, '.tt-pop')).toHaveCount(0);
  await k(page, 'side-set-badge').click();
  await expect(scene(page, '.xt-badge')).toHaveCount(0);
  await k(page, 'side-set-badge').click();
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'xt-em-options')).toHaveCount(0);
  await expect(k(page, 'xt-em-side')).toBeVisible();
  await page.keyboard.press('Escape');
  // The right-click menu holds the extension's first item only (light pages: single).
  await k(page, 'site').click({ button: 'right', position: { x: 40, y: 40 } });
  await expect(scene(page, '.xt-mitem[data-ext="true"]')).toHaveText(AR.ext.menu[0]);
  await page.keyboard.press('Escape');
  // The new tab is the browser's own, without the extension's widget.
  await k(page, 'dv-tab-new').click();
  await expect(scene(page, '.tt-newtab .tt-tiles')).toBeVisible();
  await expect(scene(page, '.tt-widget')).toHaveCount(0);
  // Remove: no goodbye page.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.xt-bye')).toHaveCount(0);
  await expect(k(page, 'xt-side')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('simple look (English): the compact toolbar beside the address field, a letter and no badge', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('[data-preview-lang="en"]').click();
  await choose(page, 'ext-shell', 'extshell-simple');
  await expect(scene(page, '.xt-browser')).toHaveAttribute('data-xt-look', 'safari');
  await expect(scene(page, '.xt-action .xt-letter')).toHaveText(EN.dash.letter);
  await expect(scene(page, '.xt-badge')).toHaveCount(0);
  await popup(page);
  await expect(scene(page, '.tt-pop .xt-pop-head .xt-tile')).toHaveAttribute('data-icon', 'letter');
  await k(page, 'xt-view-closed').click();
  await expect(scene(page, '.tt-pop [data-k^="closed-"]')).toHaveCount(3);
  await k(page, 'xt-pop-settings').click();
  await expect(k(page, 'dnav-2')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('on a phone (375) every look’s new states fit, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  const bad = [];
  for (const [shell, pages] of [
    ['extshell-compact', 'extpages-full'],
    ['extshell-sidepanel', 'extpages-light'],
    ['extshell-simple', 'extpages-medium']
  ]) {
    await choose(page, 'ext-shell', shell);
    await choose(page, 'ext-pages', pages);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('tabs'));
      const look = async (what) => {
        const m = await fits(page);
        if (m.outside > 0 || m.sideways > 1) bad.push([shell, lang, what, m]);
      };
      await look('start');
      await popup(page);
      await look('popup');
      const other = k(page, 'xt-view-sessions');
      if (await other.count()) {
        await other.click();
        await look('view');
      }
      await k(page, 'xt-pop-settings').click();
      await look('settings');
      await page.evaluate(() => window.Hawiya.preview.reset('tabs'));
      await k(page, 'site').click({ button: 'right', position: { x: 20, y: 20 } });
      await look('right-click');
      if (await k(page, 'xt-ctx-ext').count()) {
        await k(page, 'xt-ctx-ext').click();
        await look('submenu');
      }
      await page.keyboard.press('Escape');
      await k(page, 'dv-tab-new').click();
      await look('new tab');
      await k(page, 'dv-puzzle').click();
      await look('extensions');
      await k(page, 'xt-em-remove').click();
      await k(page, 'xt-ask-yes').click();
      await look('removed');
    }
  }
  expect(bad).toEqual([]);
  expect(errors).toEqual([]);
});
