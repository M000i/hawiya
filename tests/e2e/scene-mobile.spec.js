// The phone example works like a real app (owner's request, 2026-11-30: «as if it were a real experience»;
// picker/scenes/mobile.js): a tab bar that switches screens, a search and chips that filter, ticks that update the
// progress, a details screen with a back key, action and confirm sheets, a new-task sheet with a snackbar and
// «Undo», alerts that are read, settings that switch, signing out; and beside it the first run: onboarding, the
// phone number, a four-box code and a welcome. What the user did survives a new identity and a language switch, and
// the open states fit a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const mobile = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/mobile.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.mobile.text;
})();
const AR = mobile.ar;
const EN = mobile.en;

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
  await page.locator('[data-preview-scene="mobile"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const app = (page, css) => page.locator(`#preview .sc-phone:first-child ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const homeTitles = (page) => app(page, '.sc-list .sc-task strong').allTextContents();
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      worst = Math.max(worst, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth)
    };
  });
const cardTitle = (d, n) => AR.card[0].replace('{d}', d).replace('{n}', n);

test('the first state keeps what other tests read: Home, the check tab icon, the progress card first', async ({
  page
}) => {
  await open(page);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.sc-tabs .hw-icon[data-meaning="check"]')).toHaveCount(1);
  const first = await page.evaluate(() => {
    const card = document.getElementById('preview').shadowRoot.querySelector('.hw-card');
    return card.closest('.sc-phone') === card.getRootNode().querySelector('.sc-phone') && !!card.closest('.sc-body');
  });
  expect(first).toBe(true);
  await expect(scene(page, '.hw-card-title').first()).toHaveText(cardTitle(1, 3));
});

test('Home: the search and the chips filter, a tick moves the progress, a task opens its details and comes back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  expect(await homeTitles(page)).toEqual([AR.tasks[0][0], AR.tasks[1][0], AR.tasks[2][0]]);
  await k(page, 'search').fill('الفريق');
  expect(await homeTitles(page)).toEqual([AR.tasks[1][0]]);
  expect(await focused(page)).toBe('search');
  await k(page, 'search').fill('شيء غير موجود');
  await expect(app(page, '.sc-empty')).toContainText(AR.empty[0]);
  await k(page, 'search-clear').click();
  expect(await homeTitles(page)).toHaveLength(3);
  await k(page, 'chip-1').click();
  await expect(k(page, 'chip-1')).toHaveAttribute('aria-pressed', 'true');
  expect(await homeTitles(page)).toEqual([AR.tasks[0][0]]);
  await k(page, 'chip-0').click();
  // A tick: the card counts it.
  await k(page, 'tick-2').click();
  await expect(k(page, 'tick-2')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.hw-card-title').first()).toHaveText(cardTitle(2, 3));
  await k(page, 'tick-3').click();
  await expect(scene(page, '.hw-card-body').first()).toHaveText(AR.card[2]);
  // The details screen: subtasks, done, back.
  await k(page, 'open-2').click();
  await expect(app(page, '.sc-appbar h2')).toHaveText(AR.detail.title);
  await expect(app(page, '.sc-detail h3')).toHaveText(AR.tasks[1][0]);
  expect(await focused(page)).toBe('detail-back');
  await k(page, 'sub-1').click();
  await expect(k(page, 'sub-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'detail-done').click();
  await expect(k(page, 'detail-done')).toHaveText(AR.tick[0]);
  await k(page, 'detail-back').click();
  await expect(app(page, '.sc-hello')).toBeVisible();
  expect(await focused(page)).toBe('open-2');
  await expect(k(page, 'tick-2')).toHaveAttribute('aria-checked', 'false');
  expect(errors).toEqual([]);
});

test('Tasks: the segments; «⋯» opens the action sheet; move and delete, each with «Undo»; Esc and the veil close', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  await expect(app(page, '.sc-appbar h2')).toHaveText(AR.tasksTitle);
  await k(page, 'seg-1').click();
  await expect(k(page, 'seg-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(app(page, '.sc-list .sc-task strong')).toHaveText([AR.tasks[3][0], AR.tasks[4][0]]);
  // The sheet: focus inside, Esc closes and gives it back.
  await k(page, 'more-4').click();
  const sheet = app(page, '.sc-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAttribute('aria-modal', 'true');
  expect(await focused(page)).toBe('act-0');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('more-4');
  // The veil closes it too.
  await k(page, 'more-4').click();
  await app(page, '.sc-veil').click({ position: { x: 20, y: 20 } });
  await expect(sheet).toHaveCount(0);
  // Move to today, then undo.
  await k(page, 'more-4').click();
  await k(page, 'act-1').click();
  await expect(app(page, '.sc-snack')).toContainText(AR.snack.moved);
  await expect(app(page, '.sc-list .sc-task strong')).toHaveText([AR.tasks[4][0]]);
  await k(page, 'undo').click();
  await expect(app(page, '.sc-list .sc-task strong')).toHaveText([AR.tasks[3][0], AR.tasks[4][0]]);
  // Delete after the confirm, then undo.
  await k(page, 'more-5').click();
  await k(page, 'act-2').click();
  await expect(sheet).toHaveAttribute('role', 'alertdialog');
  await expect(sheet.locator('h3')).toHaveText(AR.confirm[0]);
  await k(page, 'confirm-delete').click();
  await expect(app(page, '.sc-list .sc-task strong')).toHaveText([AR.tasks[3][0]]);
  await expect(app(page, '.sc-snack')).toContainText(AR.snack.deleted);
  await k(page, 'undo').click();
  await expect(app(page, '.sc-list .sc-task strong')).toHaveText([AR.tasks[3][0], AR.tasks[4][0]]);
  // The snackbar goes by itself.
  await k(page, 'more-5').click();
  await k(page, 'act-1').click();
  await expect(app(page, '.sc-snack')).toHaveCount(0, { timeout: 6000 });
  expect(errors).toEqual([]);
});

test('the add key: a sheet with the form; an empty name is refused; the new task comes first; edit renames it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'fab').click();
  await expect(app(page, '.sc-sheet h3')).toHaveText(AR.form.title[0]);
  expect(await focused(page)).toBe('draft-title');
  await k(page, 'draft-save').click();
  await expect(app(page, '#sc-draft-err')).toHaveText(AR.form.error);
  await k(page, 'draft-title').fill('الاتصال بالمورد');
  await k(page, 'pri-2').click();
  await expect(k(page, 'pri-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'draft-remind').click();
  await expect(k(page, 'draft-remind')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'draft-save').click();
  await expect(app(page, '.sc-sheet')).toHaveCount(0);
  expect((await homeTitles(page))[0]).toBe('الاتصال بالمورد');
  await expect(app(page, '.sc-snack')).toContainText(AR.snack.added);
  await expect(scene(page, '.hw-card-title').first()).toHaveText(cardTitle(1, 4));
  // Undo takes it away again.
  await k(page, 'undo').click();
  expect(await homeTitles(page)).toHaveLength(3);
  // Edit a task from its sheet; for later, it moves to the upcoming list.
  await k(page, 'tab-1').click();
  await k(page, 'more-2').click();
  await k(page, 'act-0').click();
  await expect(app(page, '.sc-sheet h3')).toHaveText(AR.form.title[1]);
  await expect(k(page, 'draft-title')).toHaveValue(AR.tasks[1][0]);
  await k(page, 'draft-title').fill('اجتماع الفريق الأسبوعي');
  await k(page, 'date-1').click();
  await k(page, 'draft-save').click();
  await k(page, 'seg-1').click();
  await expect(app(page, '.sc-list .sc-task strong').first()).toHaveText('اجتماع الفريق الأسبوعي');
  expect(errors).toEqual([]);
});

test('Alerts and Account: reading alerts, switches, the language sheet, signing out and back in', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'tab-2').locator('b')).toHaveText('2');
  await k(page, 'bell').click();
  await expect(app(page, '.sc-appbar h2')).toHaveText(AR.alertsTitle);
  await k(page, 'alert-0').click();
  await expect(k(page, 'tab-2').locator('b')).toHaveText('1');
  await k(page, 'read-all').click();
  await expect(k(page, 'tab-2').locator('b')).toHaveCount(0);
  await expect(k(page, 'read-all')).toBeDisabled();
  await k(page, 'tab-3').click();
  await k(page, 'pref-dark').click();
  await expect(k(page, 'pref-dark')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'pref-notif').click();
  await expect(k(page, 'pref-notif')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'pref-lang').click();
  expect(await focused(page)).toBe('lang-0');
  await k(page, 'lang-1').click();
  await expect(k(page, 'pref-lang')).toContainText(AR.account.langs[1]);
  expect(await focused(page)).toBe('pref-lang');
  await k(page, 'sign-out').click();
  await expect(app(page, '.sc-sheet h3')).toHaveText(AR.account.outSheet[0]);
  await k(page, 'out-confirm').click();
  await expect(app(page, '.sc-out-screen')).toContainText(AR.account.signedOut[0]);
  await expect(app(page, '.sc-tabs')).toHaveCount(0);
  await k(page, 'sign-in-again').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  expect(errors).toEqual([]);
});

test('the first run: slides with dots and skip, a phone number that is checked, a code typed box by box, a welcome', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const flow = (css) => page.locator(`#preview .sc-phone:nth-child(2) ${css}`);
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.slides[0][1]);
  await k(page, 'ob-next').click();
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.slides[1][1]);
  await expect(k(page, 'ob-dot-1')).toHaveAttribute('aria-current', 'step');
  await k(page, 'ob-dot-2').click();
  await expect(k(page, 'ob-next')).toHaveText(AR.onboarding.start);
  await k(page, 'ob-next').click();
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.phone[0]);
  expect(await focused(page)).toBe('ob-phone');
  await k(page, 'ob-phone').fill('12345');
  await k(page, 'ob-send').click();
  await expect(flow('#sc-ob-err')).toHaveText(AR.onboarding.phone[4]);
  await k(page, 'ob-phone').fill('512345678');
  await k(page, 'ob-send').click();
  await expect(k(page, 'ob-send')).toContainText(AR.onboarding.phone[6]);
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.code[0]);
  await expect(flow('.sc-flow-body bdi')).toHaveText('+966 512345678');
  await expect(flow('.sc-flow-foot')).toContainText(AR.onboarding.code[5]);
  // Box by box: the focus moves on; Backspace in an empty box goes back.
  await k(page, 'code-0').click();
  await page.keyboard.type('12');
  expect(await focused(page)).toBe('code-2');
  await page.keyboard.press('Backspace');
  expect(await focused(page)).toBe('code-1');
  await expect(k(page, 'code-1')).toHaveValue('');
  await page.keyboard.type('234');
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.welcome[0]);
  await k(page, 'ob-restart').click();
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.slides[0][1]);
  await k(page, 'ob-skip').click();
  await expect(flow('.sc-flow-body h3')).toHaveText(AR.onboarding.phone[0]);
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tick-2').click();
  await k(page, 'tab-1').click();
  await k(page, 'seg-2').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'seg-2')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(app(page, '.sc-appbar h2')).toHaveText(EN.tasksTitle);
  await expect(app(page, '.sc-list .sc-task strong')).toHaveText([EN.tasks[0][0], EN.tasks[1][0]]);
  await k(page, 'tab-0').click();
  await expect(scene(page, '.hw-card-title').first()).toHaveText(EN.card[0].replace('{d}', '2').replace('{n}', '3'));
  expect(errors).toEqual([]);
});

test('at phone width the open states fit, in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page);
  const seen = [];
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('mobile'));
    seen.push([lang, 'home', await fits(page)]);
    await k(page, 'open-2').click();
    seen.push([lang, 'details', await fits(page)]);
    await k(page, 'detail-more').click();
    seen.push([lang, 'actions', await fits(page)]);
    await k(page, 'act-2').click();
    seen.push([lang, 'confirm', await fits(page)]);
    await k(page, 'confirm-cancel').click();
    await k(page, 'detail-back').click();
    await k(page, 'fab').click();
    await k(page, 'draft-save').click();
    seen.push([lang, 'new task', await fits(page)]);
    await page.keyboard.press('Escape');
    await k(page, 'tab-2').click();
    seen.push([lang, 'alerts', await fits(page)]);
    await k(page, 'tab-3').click();
    seen.push([lang, 'account', await fits(page)]);
    await k(page, 'ob-skip').click();
    await k(page, 'ob-phone').fill('512345678');
    await k(page, 'ob-send').click();
    await expect(k(page, 'code-0')).toBeVisible();
    seen.push([lang, 'code', await fits(page)]);
  }
  expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
});
