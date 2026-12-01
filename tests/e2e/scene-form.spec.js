// The form example works like a real sign-up (owner's request, 2026-11-30: «as if it were a real experience»;
// picker/scenes/form.js): four steps with checks, a summary that links to each problem, lists and a calendar that
// open from the keyboard, an upload with progress, a review with «Edit», a wait and a success screen; a sign-in tab
// with a reset view. What the user did survives a new identity and a language switch, and the open states fit a
// phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const form = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/form.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.form.text;
})();
const AR = form.ar;
const EN = form.en;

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
  await page.locator('[data-preview-scene="form"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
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

// Fills step 1 and goes on to step 2.
async function account(page) {
  await k(page, 'f-email').fill('sara@example.com');
  await k(page, 'f-pass').fill('Hawiya-2026!');
  await k(page, 'f-pass2').fill('Hawiya-2026!');
  await k(page, 'next').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[1]);
}
async function work(page) {
  await k(page, 'f-size').click();
  await k(page, 'size-1').click();
  await k(page, 'f-phone').fill('512345678');
  await k(page, 'f-date').click();
  await k(page, 'day-15').click();
  await k(page, 'next').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[2]);
}

test('step 1: the first error shows, «Next» lists the problems and each link takes the focus there; checks are live', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The sample email is wrong from the start: the field says so.
  await expect(k(page, 'f-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '#sc-email-err')).toHaveText(AR.errors.email);
  await expect(k(page, 'summary')).toHaveCount(0);
  await k(page, 'next').click();
  await expect(k(page, 'summary')).toBeVisible();
  expect(await focused(page)).toBe('summary');
  await expect(scene(page, '.sc-summary .sc-jump')).toHaveText([AR.errors.email, AR.errors.pass, AR.errors.pass2]);
  await k(page, 'jump-pass').click();
  expect(await focused(page)).toBe('f-pass');
  // The strength follows the typing; show/hide switches the field.
  await page.keyboard.type('abc');
  await expect(scene(page, '.sc-strength')).toHaveAttribute('data-level', '1');
  await k(page, 'f-pass').fill('Hawiya-2026!');
  await expect(scene(page, '.sc-strength')).toHaveAttribute('data-level', '4');
  await expect(scene(page, '.sc-strength > span:last-child')).toHaveText(AR.strength[3]);
  await expect(k(page, 'f-pass')).toHaveAttribute('type', 'password');
  await k(page, 'show-pass').click();
  await expect(k(page, 'f-pass')).toHaveAttribute('type', 'text');
  await expect(k(page, 'show-pass')).toHaveAttribute('aria-pressed', 'true');
  // Fixing a field takes it off the list at once.
  await k(page, 'f-email').fill('sara@example.com');
  await expect(scene(page, '#sc-email-err')).toHaveCount(0);
  await expect(scene(page, '.sc-summary .sc-jump')).toHaveText([AR.errors.pass2]);
  await k(page, 'f-pass2').fill('Hawiya-2026!');
  await expect(scene(page, '.sc-ok')).toHaveText(AR.match);
  await k(page, 'next').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[1]);
  expect(await focused(page)).toBe('heading');
  expect(errors).toEqual([]);
});

test('step 2: the team-size list and the country codes open from the keyboard, the calendar picks a day, the counter counts', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await account(page);
  await k(page, 'next').click();
  await expect(scene(page, '.sc-summary .sc-jump')).toHaveText([AR.errors.size, AR.errors.phone, AR.errors.date]);
  // The list: ArrowDown opens it on its first option, the arrows move, Enter chooses, the focus goes back.
  await k(page, 'f-size').focus();
  await page.keyboard.press('ArrowDown');
  await expect(scene(page, '#sc-size-list')).toBeVisible();
  await expect(k(page, 'f-size')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('size-0');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe('size-2');
  await page.keyboard.press('Enter');
  await expect(scene(page, '#sc-size-list')).toHaveCount(0);
  await expect(k(page, 'f-size')).toContainText(AR.sizes[2]);
  expect(await focused(page)).toBe('f-size');
  // Esc closes it without choosing.
  await page.keyboard.press('Enter');
  await expect(scene(page, '#sc-size-list')).toBeVisible();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Escape');
  await expect(scene(page, '#sc-size-list')).toHaveCount(0);
  await expect(k(page, 'f-size')).toContainText(AR.sizes[2]);
  // The country code, with the mouse; a click elsewhere closes a list.
  await k(page, 'f-code').click();
  await k(page, 'code-2').click();
  await expect(k(page, 'f-code')).toContainText('+965');
  await k(page, 'f-code').click();
  await expect(scene(page, '#sc-code-list')).toBeVisible();
  await scene(page, '.sc-head h2').click();
  await expect(scene(page, '#sc-code-list')).toHaveCount(0);
  await k(page, 'f-phone').fill('512345678');
  // The calendar: the arrows move between days (backwards in Arabic for ArrowRight), Enter picks one.
  await k(page, 'f-date').click();
  await expect(scene(page, '.sc-cal')).toBeVisible();
  expect(await focused(page)).toBe('day-1');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe('day-9');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.sc-cal')).toHaveCount(0);
  await expect(k(page, 'f-date')).toContainText('9 ' + AR.months[1] + ' 2026');
  await k(page, 'f-date').click();
  await k(page, 'cal-next').click();
  await expect(scene(page, '.sc-cal-head')).toContainText(AR.months[2] + ' 2027');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.sc-cal')).toHaveCount(0);
  // The counter.
  await k(page, 'f-about').fill('متابعة العملاء');
  await expect(scene(page, '.sc-counter')).toHaveText(AR.left + ': ' + (200 - 'متابعة العملاء'.length));
  await expect(scene(page, '.sc-summary')).toHaveCount(0);
  await k(page, 'next').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[2]);
  expect(errors).toEqual([]);
});

test('steps 3 and 4: ticks, plans, switches and an upload; the review edits a step; the terms; a wait, then success', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await account(page);
  await work(page);
  // No interest: an error.
  await k(page, 'interest-0').click();
  await expect(scene(page, '#sc-interests-err')).toHaveText(AR.errors.interests);
  await k(page, 'interest-1').click();
  await expect(k(page, 'interest-1')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '#sc-interests-err')).toHaveCount(0);
  // The plans are one radio group: the arrows move the choice.
  await k(page, 'plan-1').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'plan-2')).toHaveAttribute('aria-checked', 'true');
  expect(await focused(page)).toBe('plan-2');
  await k(page, 'sw-1').click();
  await expect(k(page, 'sw-1')).toHaveAttribute('role', 'switch');
  await expect(k(page, 'sw-1')).toHaveAttribute('aria-checked', 'true');
  // The upload runs, ends, and the file can be removed.
  await k(page, 'file-pick').click();
  await expect(scene(page, '.sc-file .sc-meter')).toBeVisible();
  await expect(scene(page, '.sc-file')).toHaveAttribute('data-done', 'true', { timeout: 5000 });
  await expect(scene(page, '.sc-file small')).toContainText(AR.upload[3]);
  await expect(scene(page, '#sc-locked')).toBeDisabled();
  await k(page, 'next').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[3]);
  // The review says what was typed; «Edit» goes back to that step, and the step bar brings it back.
  await expect(scene(page, '.sc-review')).toContainText('sara@example.com');
  await expect(scene(page, '.sc-review')).toContainText(AR.sizes[1]);
  await expect(scene(page, '.sc-review')).toContainText(AR.plans[2][0]);
  await k(page, 'edit-1').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[1]);
  await k(page, 'step-3').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[3]);
  // The terms are needed.
  await k(page, 'next').click();
  await expect(scene(page, '.sc-summary .sc-jump')).toHaveText([AR.errors.terms]);
  await k(page, 'f-terms').click();
  await k(page, 'next').click();
  await expect(k(page, 'next')).toHaveAttribute('aria-busy', 'true');
  await expect(k(page, 'next')).toContainText(AR.sending);
  await expect(k(page, 'heading')).toHaveText(AR.done[0]);
  await expect(scene(page, '.sc-success')).toContainText('sara@example.com');
  await k(page, 'done-again').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[0]);
  await expect(k(page, 'f-email')).toHaveValue('sara@example');
  expect(errors).toEqual([]);
});

test('«Save as draft» shows a toast that fades; a help key shows its tip on focus', async ({ page }) => {
  await open(page);
  await k(page, 'draft').click();
  const toast = page.locator('#preview .sc-layer .sc-toast');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText(AR.toast);
  await expect(toast).toHaveCount(0, { timeout: 6000 });
  await k(page, 'draft').click();
  await expect(toast).toBeVisible();
  await k(page, 'toast-close').click();
  await expect(toast).toHaveCount(0);
  // (A click lets the keyboard into the example; Tab from the email reaches the help key.)
  await k(page, 'f-email').click();
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('help-pass');
  await expect(scene(page, '#sc-pass-tip')).toBeVisible();
  await expect(scene(page, '#sc-pass-tip')).toHaveText(AR.help[1]);
});

test('sign in: empty and wrong fields, show the password, remember me, the reset link, then success', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  await expect(k(page, 'tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  await k(page, 'in-submit').click();
  await expect(scene(page, '#sc-in-email-err')).toHaveText(AR.signin.emailError);
  await expect(scene(page, '#sc-in-pass-err')).toHaveText(AR.signin.passError);
  expect(await focused(page)).toBe('in-email');
  await k(page, 'in-email').fill('sara@example.com');
  await k(page, 'in-pass').fill('short');
  await k(page, 'in-show').click();
  await expect(k(page, 'in-pass')).toHaveAttribute('type', 'text');
  await k(page, 'in-remember').click();
  await expect(k(page, 'in-remember')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'in-submit').click();
  await expect(k(page, 'in-submit')).toContainText(AR.signin.sending);
  await expect(scene(page, '.sc-wrong')).toHaveText(AR.signin.wrong);
  await k(page, 'in-pass').fill('Hawiya-2026!');
  await k(page, 'in-pass').press('Enter');
  await expect(k(page, 'heading')).toHaveText(AR.signin.ok[0]);
  await k(page, 'ok-out').click();
  // Forgot the password: the email carries over, a wrong one is refused, then «link sent».
  await k(page, 'in-forgot').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.reset[0]);
  await expect(k(page, 'reset-email')).toHaveValue('sara@example.com');
  await k(page, 'reset-email').fill('sara@');
  await k(page, 'reset-submit').click();
  await expect(scene(page, '#sc-reset-email-err')).toBeVisible();
  await k(page, 'reset-email').fill('sara@example.com');
  await k(page, 'reset-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.sent[0]);
  await expect(scene(page, '.sc-success bdi')).toHaveText('sara@example.com');
  await k(page, 'sent-back').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  await k(page, 'in-create').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await account(page);
  await k(page, 'f-company').fill('Nakhla');
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'heading')).toHaveText(AR.titles[1]);
  await expect(k(page, 'f-company')).toHaveValue('Nakhla');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'heading')).toHaveText(EN.titles[1]);
  await expect(k(page, 'f-company')).toHaveValue('Nakhla');
  await expect(scene(page, '.sc-steps')).toContainText(EN.steps[0]);
  // English: ArrowRight goes forward in the calendar.
  await k(page, 'f-date').click();
  await page.keyboard.press('ArrowRight');
  expect(await focused(page)).toBe('day-2');
  await page.keyboard.press('Enter');
  await expect(k(page, 'f-date')).toContainText('2 ' + EN.months[1] + ' 2026');
  expect(errors).toEqual([]);
});

test('at phone width the open states fit, in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page);
  const seen = [];
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('form'));
    await k(page, 'next').click();
    seen.push([lang, 'summary', await fits(page)]);
    await k(page, 'f-email').fill('sara@example.com');
    await k(page, 'f-pass').fill('Hawiya-2026!');
    await k(page, 'f-pass2').fill('Hawiya-2026!');
    await k(page, 'help-pass').hover();
    seen.push([lang, 'tip', await fits(page)]);
    await k(page, 'next').click();
    await k(page, 'f-size').click();
    seen.push([lang, 'list', await fits(page)]);
    await k(page, 'size-3').click();
    await k(page, 'f-code').click();
    seen.push([lang, 'codes', await fits(page)]);
    await k(page, 'code-1').click();
    await k(page, 'f-date').click();
    seen.push([lang, 'calendar', await fits(page)]);
    await k(page, 'day-20').click();
    await k(page, 'f-phone').fill('512345678');
    await k(page, 'next').click();
    await k(page, 'file-pick').click();
    seen.push([lang, 'upload', await fits(page)]);
    await k(page, 'next').click();
    seen.push([lang, 'review', await fits(page)]);
    await k(page, 'f-terms').click();
    await k(page, 'next').click();
    await expect(scene(page, '.sc-success')).toBeVisible();
    seen.push([lang, 'success', await fits(page)]);
    await k(page, 'tab-1').click();
    await k(page, 'in-submit').click();
    seen.push([lang, 'sign in', await fits(page)]);
  }
  expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
});

test('the locale: the phone sample and the review number follow the identity, the plan price has the riyal sign', async ({
  page
}) => {
  const L = require('../../picker/js/core/locale.js');
  const errors = watchErrors(page);
  await open(page);
  await account(page);
  // The starting identity (modern Saudi): +966 written in the list beside the field, the rest as a sample.
  await expect(k(page, 'f-phone')).toHaveAttribute('placeholder', L.phone('0501234567', 'ar', 'latn', 'intl').slice(5));
  await work(page);
  await expect(k(page, 'plan-1').locator('.hw-money svg.hw-riyal')).toHaveCount(1);
  await expect(k(page, 'plan-1').locator('.hw-money-n')).toHaveText('49');
  await k(page, 'next').click();
  await expect(scene(page, '.sc-review .hw-tel')).toHaveText(L.phone('512345678', 'ar', 'latn', 'intl'));
  // Classic Saudi: Eastern Arabic digits, the local form, «ر.س».
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(scene(page, '.sc-review .hw-tel')).toHaveText(L.phone('512345678', 'ar', 'arab', 'local'));
  await k(page, 'step-1').click();
  await expect(k(page, 'f-phone')).toHaveAttribute('placeholder', L.phone('0501234567', 'ar', 'arab', 'local'));
  await k(page, 'step-2').click();
  await expect(k(page, 'plan-1').locator('.hw-money')).toHaveText(L.money(49, 'ar', 'arab', 'abbr').text);
  expect(errors).toEqual([]);
});
