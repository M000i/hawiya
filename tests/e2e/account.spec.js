// Account screens (add-ons batch 3, «شاشات الحساب»): the element's gallery shows the five templates, each with a
// drawing of its layout; below them a row for the sign-in method, the outside sign-in buttons (each on or off, none
// included) and the sign-up form; a small live sign-in sample in the identity's own form fields, buttons and alerts
// recipes; the provider guidelines note; a draft and saved identities from before the element reopen unchanged and
// gain nothing until account screens are chosen.
'use strict';
const { test, expect } = require('./stage-test.js');
const { asBefore } = require('../helpers/as-before.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const ACCOUNT = DATA.templates.account;
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-account.json'), 'utf8'));

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errors.push(m.text());
  });
  return errors;
}
const identity = (page) => page.evaluate(() => window.Hawiya.state.identity());
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const panel = (page) => page.locator('#g-panel-account');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const provider = (page, p) => panel(page).locator(`[data-account-provider="${p}"]`);
// What the live sample draws (it lives in its own shadow root).
const drawn = (page) =>
  panel(page)
    .locator('[data-account-sample]')
    .evaluate((host) => {
      const s = host.shadowRoot.querySelector('.c-stage');
      return {
        method: s.getAttribute('data-method'),
        fields: [...s.querySelectorAll('.hw-field')].map((f) => [f.textContent, f.querySelector('input').type]),
        button: s.querySelector('.hw-btn') ? s.querySelector('.hw-btn').textContent : null,
        alert: s.querySelector('.hw-alert.hw-alert--danger') ? s.querySelector('.hw-alert').textContent : null,
        providers: [...s.querySelectorAll('.ac-provider')].map((b) => [
          b.getAttribute('data-provider'),
          b.textContent,
          !!b.querySelector('svg path')
        ]),
        recipes: [...host.shadowRoot.querySelectorAll('style')].map((x) => x.textContent).join('\n')
      };
    });

async function openAccount(page) {
  await page.locator('[data-element="account"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(ACCOUNT.length);
}

test('the gallery: five templates, each with a drawing of its layout; the centred card is the start', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="account"] .g-toggle-label')).toHaveText(ar['element.account']);
  await openAccount(page);
  expect(ACCOUNT.map((t) => [t.id, t.name.ar, t.tokens.account.layout.$value])).toEqual([
    ['account-card', 'بطاقة في المنتصف', 'card'],
    ['account-split', 'نصفان: هوية ونموذج', 'split'],
    ['account-plain', 'صفحة بسيطة', 'plain'],
    ['account-phone', 'بالجوال ورمز التحقق', 'phone'],
    ['account-steps', 'خطوة بخطوة', 'steps']
  ]);
  for (const t of ACCOUNT) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    const mini = c.locator('.ac-mini');
    await expect(mini).toHaveAttribute('data-layout', t.tokens.account.layout.$value);
    await expect(mini).toHaveAttribute('aria-hidden', 'true');
    await expect(mini.locator('.ac-bar').first()).toBeVisible();
  }
  // The split drawing has its brand half; the phone one its code boxes; the steps one its progress line.
  await expect(card(page, 'account-split').locator('.ac-brand')).toBeVisible();
  await expect(card(page, 'account-phone').locator('.ac-code > span')).toHaveCount(4);
  await expect(card(page, 'account-steps').locator('.ac-progress')).toBeVisible();
  await expect(card(page, 'account-card')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-element="account"] .g-toggle-current')).toHaveText(ACCOUNT[0].name.ar);
  const id = await identity(page);
  expect(id.extensions.account).toEqual({
    layout: 'card',
    method: 'password',
    providers: ['google', 'apple'],
    signup: 'short'
  });
  expect(errors).toEqual([]);
});

test('the rows: method, providers (each on or off, none included) and sign-up; a choice is an adjustment', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openAccount(page);
  for (const p of ['method', 'providers', 'signup'])
    await expect(panel(page).locator(`[data-account-part="${p}"]`)).toBeVisible();
  await expect(panel(page).locator('[data-account-method="password"]')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-account-signup="short"]')).toHaveAttribute('aria-checked', 'true');
  // The providers are a group of checkboxes, not a single choice.
  await expect(panel(page).locator('[data-account-part="providers"] [role="group"]')).toHaveAttribute(
    'aria-labelledby',
    'ac-providers-label'
  );
  for (const [p, on] of [
    ['google', 'true'],
    ['apple', 'true'],
    ['nafath', 'false']
  ]) {
    await expect(provider(page, p)).toHaveAttribute('role', 'checkbox');
    await expect(provider(page, p)).toHaveAttribute('aria-checked', on);
  }

  await panel(page).locator('[data-account-method="otp"]').click();
  await provider(page, 'nafath').click();
  await provider(page, 'google').click();
  await panel(page).locator('[data-account-signup="full"]').click();
  let id = await identity(page);
  expect(id.extensions.account).toEqual({
    layout: 'card',
    method: 'otp',
    providers: ['apple', 'nafath'],
    signup: 'full'
  });
  expect((await choices(page)).selections.account).toEqual({
    template: 'account-card',
    overrides: { method: 'otp', providers: 'apple,nafath', signup: 'full' }
  });
  // None at all: a note says so.
  await provider(page, 'apple').click();
  await provider(page, 'nafath').click();
  await expect(panel(page).locator('[data-account-none]')).toBeVisible();
  expect((await identity(page)).extensions.account.providers).toEqual([]);
  // Back to the template's own values: the adjustments go.
  await provider(page, 'google').click();
  await provider(page, 'apple').click();
  await panel(page).locator('[data-account-method="password"]').click();
  await panel(page).locator('[data-account-signup="short"]').click();
  expect((await choices(page)).selections.account).toEqual({ template: 'account-card' });
  await expect(panel(page).locator('[data-account-none]')).toBeHidden();
  // A card sets every part.
  await card(page, 'account-steps').click();
  id = await identity(page);
  expect(id.extensions.account).toEqual({
    layout: 'steps',
    method: 'otp',
    providers: ['google', 'apple', 'nafath'],
    signup: 'full'
  });
  await expect(provider(page, 'nafath')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

test('the live sample: the identity’s own field, button and alert recipes, as the method and providers say', async ({
  page
}) => {
  await page.goto(PAGE);
  await openAccount(page);
  let s = await drawn(page);
  const id = await identity(page);
  const recipe = (element, tid) => DATA.templates[element].find((t) => t.id === tid).recipe.css;
  expect(s.recipes).toContain(recipe('buttons', id.extensions.components.button));
  expect(s.recipes).toContain(recipe('inputs', id.extensions.components.input));
  expect(s.recipes).toContain(recipe('alerts', id.extensions.components.alert));
  expect(s.method).toBe('password');
  expect(s.fields).toEqual([
    [ar['gallery.account.s.email'], 'email'],
    [ar['gallery.account.s.password'], 'password']
  ]);
  expect(s.button).toBe(ar['gallery.account.s.submit']);
  expect(s.alert).toContain(ar['gallery.account.s.errorTitle']);
  expect(s.providers).toEqual([
    ['google', ar['gallery.account.s.google'], true],
    ['apple', ar['gallery.account.s.apple'], true]
  ]);
  await panel(page).locator('[data-account-method="otp"]').click();
  await provider(page, 'nafath').click();
  s = await drawn(page);
  expect(s.fields).toEqual([[ar['gallery.account.s.phone'], 'tel']]);
  expect(s.button).toBe(ar['gallery.account.s.sendCode']);
  // Nafath: the words «الدخول عبر نفاذ» beside a neutral fingerprint, never a drawn logo.
  expect(s.providers[2]).toEqual(['nafath', 'الدخول عبر نفاذ', true]);
  await panel(page).locator('[data-account-method="link"]').click();
  expect((await drawn(page)).button).toBe(ar['gallery.account.s.sendLink']);
  await expect(panel(page).locator('[data-account-guidelines]')).toHaveText(ar['gallery.account.guidelines']);
  // In English the panel and the sample speak English.
  await page.locator('#lang-toggle').click();
  await expect(panel(page).locator('[data-account-guidelines]')).toHaveText(en['gallery.account.guidelines']);
  expect((await drawn(page)).button).toBe(en['gallery.account.s.sendLink']);
});

test('the provider glyphs follow the identity’s icons: its own library where it draws them, else Phosphor', async ({
  page
}) => {
  await page.goto(PAGE);
  const lib = (icons) =>
    page.evaluate((i) => {
      const P = window.Hawiya.providers;
      return ['google', 'apple', 'nafath'].map((p) => [P.iconName(p, i), P.glyph(document, p, i).dataset.library]);
    }, icons);
  expect(await lib({ library: 'tabler', weight: 'regular', fill: 'outline' })).toEqual([
    ['tabler:brand-google', 'tabler'],
    ['tabler:brand-apple', 'tabler'],
    ['tabler:fingerprint', 'tabler']
  ]);
  expect(await lib({ library: 'mingcute', weight: 'regular', fill: 'filled' })).toEqual([
    ['mingcute:google-fill', 'mingcute'],
    ['mingcute:apple-fill', 'mingcute'],
    ['mingcute:fingerprint-fill', 'mingcute']
  ]);
  expect(await lib({ library: 'phosphor', weight: 'bold', fill: 'outline' })).toEqual([
    ['ph:google-logo-bold', 'phosphor'],
    ['ph:apple-logo-bold', 'phosphor'],
    ['ph:fingerprint-bold', 'phosphor']
  ]);
  // Lucide draws no such marks: the fallback pack, in the identity's weight.
  expect(await lib({ library: 'lucide', weight: 'light', fill: 'outline' })).toEqual([
    ['ph:google-logo-light', 'phosphor'],
    ['ph:apple-logo-light', 'phosphor'],
    ['ph:fingerprint-light', 'phosphor']
  ]);
});

test('a draft and saved identities from before the element reopen unchanged, and gain nothing until chosen', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  let id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect(id.tokens).toEqual(old.tokens);
  expect('account' in (await choices(page)).selections).toBe(false);
  expect(id.autoFilled).toEqual([
    ...old.autoFilled,
    'account',
    'chart-colors',
    'charts',
    'kpi',
    'header',
    'footer',
    'site-extras',
    'hero',
    'sections',
    'commerce',
    'mobile-shell',
    'app-icon',
    'app-flows',
    'web-shell',
    'data-table',
    'desktop-shell',
    'ext-shell',
    'ext-pages'
  ]);
  // Its export has no account screens section.
  expect(await page.evaluate(() => window.Hawiya.generate.designMd(window.Hawiya.state.identity()))).not.toContain(
    'Account screens'
  );
  // The panel shows the template it is built with, and says the screens are not in its files yet.
  await openAccount(page);
  await expect(card(page, 'account-card')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-account-older]')).toBeVisible();
  await expect(panel(page).locator('[data-account-method="password"]')).toHaveAttribute('aria-checked', 'true');

  // A saved one opens the same way.
  const items = JSON.parse(BEFORE['hawiya.saved']).items;
  await expect(page.locator('.saved-item')).toHaveCount(items.length);
  await page.locator(`.saved-item button[data-open="${items[1].id}"]`).click();
  await expect(page.locator('#identity-name')).toHaveValue(items[1].identity.name);
  id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(items[1].identity.extensions);

  // The first choice made here writes the account screens into the choices and the files.
  await panel(page).locator('[data-account-signup="full"]').click();
  id = await identity(page);
  expect(id.extensions.account).toEqual({
    layout: 'card',
    method: 'password',
    providers: ['google', 'apple'],
    signup: 'full'
  });
  expect((await choices(page)).selections.account).toEqual({
    template: 'account-card',
    overrides: { signup: 'full' }
  });
  await expect(panel(page).locator('[data-account-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
