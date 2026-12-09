// This browser's projects and the share link (phase 6, batch 2): picker/js/ui/projects.js.
// Use the plain runner so these tests open each panel through its real controls.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
// A value placed in a text comes isolated (i18n.js), so it reads in its own direction.
const iso = (text) => '⁨' + text + '⁩';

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
async function open(page, url = PAGE) {
  await page.addInitScript(() => localStorage.setItem('hawiya.welcome', 'answered'));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(url);
}
const key = (page) => page.locator('#project-key');
const pop = (page) => page.locator('#project-pop');
const name = (page) => page.locator('#project-key-name');
const items = (page) => page.locator('#project-list [data-project]');
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hawiya.projects')));
async function openProject(page, index) {
  await key(page).click();
  await items(page).nth(index).click();
  await expect(pop(page)).toBeHidden();
}

test('the menu: one project at first; a new one starts empty on «What you build»; each keeps its own work', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('#project-menu')).toBeVisible();
  await expect(name(page)).toHaveText(ar['projects.default'].replace('{n}', iso('1')));
  await expect(key(page)).toHaveAttribute('aria-expanded', 'false');
  await key(page).click();
  await expect(pop(page)).toBeVisible();
  await expect(key(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(pop(page)).toHaveAccessibleName(ar['projects.title']);
  await expect(items(page)).toHaveCount(1);
  await expect(items(page).first()).toHaveAttribute('aria-current', 'true');
  await expect(items(page).first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pop(page)).toBeHidden();
  await expect(key(page)).toBeFocused();

  // Project 1: a website with a ready identity.
  await page.locator('#project-type').selectOption('website');
  await page.locator('#identity-list [data-identity="warm-friendly"]').click();
  // Project 2: new, empty, on step 1; then a mobile app.
  await key(page).click();
  await page.locator('#project-new').click();
  await expect(name(page)).toHaveText(ar['projects.default'].replace('{n}', iso('2')));
  await expect(page.locator('#step-type')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#step-answer-type')).toHaveText(ar['steps.none']);
  expect((await choices(page)).project).toBeUndefined();
  await page.locator('#type-cards [data-type="mobile-app"]').click();
  await expect(page.locator('#project-type')).toHaveValue('mobile-app');

  // Back to project 1: its own choices; and both stay after a reload.
  await openProject(page, 0);
  await expect(page.locator('#project-type')).toHaveValue('website');
  expect((await choices(page)).selections.buttons.template).toBe('button-soft');
  await page.reload();
  await expect(name(page)).toHaveText(ar['projects.default'].replace('{n}', iso('1')));
  await expect(page.locator('#project-type')).toHaveValue('website');
  await openProject(page, 1);
  await expect(page.locator('#project-type')).toHaveValue('mobile-app');
  const list = await stored(page);
  expect(list.items.map((i) => i.id)[0]).toBe('main');
  expect(list.items[1].id).toMatch(/^[0-9a-f]{16}$/);
  expect(list.current).toBe(list.items[1].id);
  // The first project is the general draft every earlier visit kept; the second has a draft of its own.
  const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('hawiya.draft')));
  expect(keys.sort()).toEqual(['hawiya.draft', 'hawiya.draft.' + list.items[1].id]);
  expect(errors).toEqual([]);
});

test('renaming the open project; deleting it asks first and removes only its draft; the first cannot go', async ({
  page
}) => {
  await open(page);
  await page.locator('#project-type').selectOption('landing'); // the first project's draft is kept from here
  await key(page).click();
  await expect(page.locator('#project-delete')).toBeHidden(); // the first project
  await page.locator('#project-new').click();
  await key(page).click();
  await page.locator('#project-name').fill('متجر العطور');
  await expect(name(page)).toHaveText('متجر العطور');
  await expect(items(page).nth(1)).toHaveText('متجر العطور');
  const id = (await stored(page)).items[1].id;
  expect((await stored(page)).items[1].name).toBe('متجر العطور');

  await page.locator('#project-delete').click();
  await expect(page.locator('#project-confirm')).toBeVisible();
  await expect(page.locator('#project-delete-no')).toBeFocused();
  await page.locator('#project-delete-no').click();
  await expect(page.locator('#project-confirm')).toBeHidden();
  await expect(items(page)).toHaveCount(2);
  await page.locator('#project-delete').click();
  await page.locator('#project-delete-yes').click();
  await expect(pop(page)).toBeHidden();
  await expect(key(page)).toBeFocused();
  await expect(page.locator('#project-note')).toHaveText(ar['projects.deleted'].replace('{name}', iso('متجر العطور')));
  await expect(name(page)).toHaveText(ar['projects.default'].replace('{n}', iso('1')));
  expect((await stored(page)).items.map((i) => i.id)).toEqual(['main']);
  expect(await page.evaluate((k) => localStorage.getItem(k), 'hawiya.draft.' + id)).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('hawiya.draft'))).not.toBeNull();
});

test('the share link carries the whole choice and opens as a new project; a damaged one changes nothing', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('#project-type').selectOption('dashboard');
  await page.locator('#identity-list [data-identity="warm-friendly"]').click();
  const before = await choices(page);
  const identity = (p) => p.evaluate(() => window.Hawiya.state.identity());
  const built = await identity(page);
  await page.locator('#step-pack').click();
  await expect(page.locator('#share')).toBeVisible();
  await expect(page.locator('#share-link')).toHaveAccessibleName(ar['share.title']);
  await expect(page.locator('#share-link')).toHaveValue(/#share=1\.[A-Za-z0-9_-]+$/);
  const link = await page.locator('#share-link').inputValue();
  expect(link.length).toBeLessThan(4000);

  // Another visitor, another project: a fresh browser opens the link.
  const other = await page.context().browser().newPage();
  await open(other, link);
  await expect(other.locator('#project-note')).toHaveText(ar['share.opened'].replace('{name}', iso(before.name)));
  // The same identity, rebuilt and checked (the choices come back with their defaults written out, as a draft does).
  expect(await identity(other)).toEqual(built);
  await expect(other.locator('#project-type')).toHaveValue('dashboard');
  await expect(other.locator('#project-key-name')).toHaveText(before.name);
  expect(other.url()).not.toContain('#share');
  expect((await stored(other)).items).toHaveLength(2);
  // A reload does not open it twice.
  await other.reload();
  expect((await stored(other)).items).toHaveLength(2);

  // Pasted into a tab that has the page: the same; a damaged code says so and adds nothing.
  await page.goto(link);
  await expect(page.locator('#project-note')).toHaveText(ar['share.opened'].replace('{name}', iso(before.name)));
  expect((await stored(page)).items).toHaveLength(2);
  await page.goto(PAGE + '#share=1.abc_damaged');
  await expect(page.locator('#project-note')).toHaveText(ar['share.broken']);
  expect((await stored(page)).items).toHaveLength(2);
  await other.close();
  expect(errors).toEqual([]);
});
