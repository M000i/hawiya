// Data tables (add-ons batch 7, «جداول البيانات»): eight templates over one class contract (.hw-table, .hw-th, .hw-td,
// .hw-tr with aria-selected, .hw-table-bar, .hw-table-empty, .hw-pager); each card draws its recipe; the live table is
// ctx.table at work (scenes/webapp-kit.js): sorting with aria-sort, filter chips and a search field, row selection
// with the bulk actions bar, pages numbered in the identity's digits, the empty state, the loading skeleton, and at a
// phone's width cards or a sideways scroll as the template says; a draft from before the element reopens unchanged.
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
const TABLES = DATA.templates['data-table'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-webapp.json'), 'utf8'));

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
const panel = (page) => page.locator('#g-panel-data-table');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const live = (page) => panel(page).locator('[data-table-sample]');
const k = (page, name) => live(page).locator(`[data-k="${name}"]`);
const rows = (page) => live(page).locator('tbody .hw-tr');
const names = (page) => rows(page).locator('td[data-col="who"]').allTextContents();

async function openTables(page) {
  await page.locator('[data-element="data-table"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(TABLES.length);
  await expect(live(page).locator('.hw-table')).toHaveCount(1);
}

test('the gallery: eight templates, each card its recipe; choosing one writes it into the identity', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="data-table"] .g-toggle-label')).toHaveText(ar['element.dataTable']);
  await openTables(page);
  expect(TABLES.map((t) => t.id)).toEqual([
    'table-lined',
    'table-striped',
    'table-bordered',
    'table-borderless',
    'table-compact',
    'table-cards',
    'table-zebra-soft',
    'table-sticky'
  ]);
  for (const t of TABLES) {
    const drawn = await card(page, t.id)
      .locator('[data-table-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        return {
          inert: r.querySelector('.ws-stage').hasAttribute('inert'),
          contract: ['hw-table', 'hw-th', 'hw-td', 'hw-tr', 'hw-table-bar', 'hw-table-empty', 'hw-pager'].every((c) =>
            r.querySelector('.' + c)
          ),
          selected: r.querySelectorAll('.hw-tr[aria-selected="true"]').length,
          css: r.querySelector('style').textContent.includes('.hw-table{')
        };
      });
    expect(drawn, t.id).toEqual({ inert: true, contract: true, selected: 1, css: true });
  }
  await expect(card(page, 'table-lined')).toHaveAttribute('aria-checked', 'true');
  await card(page, 'table-zebra-soft').click();
  expect((await choices(page)).selections['data-table']).toEqual({ template: 'table-zebra-soft' });
  expect((await identity(page)).extensions.components.table).toBe('table-zebra-soft');
  // The live table takes the chosen recipe.
  await expect
    .poll(() => live(page).evaluate((h) => h.shadowRoot.querySelector('style').textContent.includes('nth-child(odd)')))
    .toBe(true);
  expect(errors).toEqual([]);
});

test('the live table: sorting, filters and search, selection and bulk actions, pages, empty and loading', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openTables(page);
  // Sorted by date, newest first; five rows a page, the pages numbered.
  await expect(live(page).locator('th[data-col="day"]')).toHaveAttribute('aria-sort', 'descending');
  await expect(live(page).locator('th[data-col="who"]')).toHaveAttribute('aria-sort', 'none');
  await expect(live(page).locator('th[data-col="status"]')).not.toHaveAttribute('aria-sort', /.*/);
  await expect(rows(page)).toHaveCount(5);
  expect((await names(page))[0]).toBe(ar['gallery.table.demo.whoLama']);
  await expect(live(page).locator('.hw-pager [aria-current="page"]')).toHaveText('1');
  await k(page, 'tdemo-page-2').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(k(page, 'tdemo-next')).toBeDisabled();
  await k(page, 'tdemo-prev').click();
  // A header key sorts; again reverses.
  await k(page, 'tdemo-sort-amount').click();
  await expect(live(page).locator('th[data-col="amount"]')).toHaveAttribute('aria-sort', 'ascending');
  await expect(live(page).locator('th[data-col="day"]')).toHaveAttribute('aria-sort', 'none');
  expect((await names(page))[0]).toBe(ar['gallery.table.demo.whoNoura']);
  await k(page, 'tdemo-sort-amount').click();
  await expect(live(page).locator('th[data-col="amount"]')).toHaveAttribute('aria-sort', 'descending');
  expect((await names(page))[0]).toBe(ar['gallery.table.demo.whoLama']);
  await expect(live(page).locator('caption')).toContainText(ar['gallery.table.demo.colAmount']);
  // The money is the identity's (the riyal sign), the dates in its calendar.
  await expect(rows(page).first().locator('td[data-col="amount"] .hw-money')).toHaveCount(1);
  // Filter chips (one pressed at a time) and the search field.
  await k(page, 'tdemo-filter-pending').click();
  await expect(k(page, 'tdemo-filter-pending')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'tdemo-filter-all')).toHaveAttribute('aria-pressed', 'false');
  await expect(rows(page)).toHaveCount(3);
  await k(page, 'tdemo-search').fill(ar['gallery.table.demo.whoKhalid'].slice(0, 3));
  await expect(rows(page)).toHaveCount(1);
  await expect(k(page, 'tdemo-search')).toBeFocused();
  await k(page, 'tdemo-search').fill('zzz');
  await expect(live(page).locator('.hw-table-empty[role="status"]')).toBeVisible();
  await k(page, 'tdemo-search').fill('');
  await k(page, 'tdemo-filter-all').click();
  // Selection: a box per row and one for the page (mixed when some are chosen); the bar says how many.
  await k(page, 'tdemo-row-g').check();
  await expect(rows(page).first()).toHaveAttribute('aria-selected', 'true');
  const bar = live(page).locator('.hw-table-bar[role="region"]');
  await expect(bar).toBeVisible();
  await expect(bar).toContainText('1');
  expect(await k(page, 'tdemo-all').evaluate((b) => b.indeterminate)).toBe(true);
  await k(page, 'tdemo-all').check();
  await expect(live(page).locator('tbody .hw-tr[aria-selected="true"]')).toHaveCount(5);
  await expect(bar).toContainText('5');
  // The bulk action archives the chosen rows; the bar goes.
  await k(page, 'tdemo-bulk-archive').click();
  await expect(bar).toHaveCount(0);
  await expect(rows(page)).toHaveCount(2);
  await expect(live(page).locator('.hw-pager')).toHaveCount(0);
  // Empty and loading, from the panel's own choice.
  await panel(page).locator('[data-table-show="empty"]').click();
  await expect(live(page).locator('.hw-table-empty')).toContainText(ar['gallery.table.demo.emptyTitle']);
  await k(page, 'tdemo-restore').click();
  await expect(rows(page)).toHaveCount(5);
  await expect(panel(page).locator('[data-table-show="rows"]')).toHaveAttribute('aria-checked', 'true');
  await panel(page).locator('[data-table-show="loading"]').click();
  await expect(live(page).locator('.hw-table[aria-busy="true"] .hw-skel').first()).toBeVisible();
  await expect(k(page, 'tdemo-all')).toBeDisabled();
  await panel(page).locator('[data-table-show="rows"]').click();
  expect(errors).toEqual([]);
});

test("at a phone's width: cards or a sideways scroll as the template says; in English; nothing sticks out", async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await openTables(page);
  await expect(live(page).locator('th[data-col="who"]')).toContainText(en['gallery.table.demo.colWho']);
  const shape = () =>
    live(page).evaluate((h) => {
      const r = h.shadowRoot;
      const tr = r.querySelector('tbody .hw-tr');
      const td = tr.querySelector('td[data-col="who"]');
      const scroll = r.querySelector('.hw-table-scroll');
      return {
        phone: r.querySelector('.hw-table-wrap').getAttribute('data-phone'),
        row: getComputedStyle(tr).display,
        label: getComputedStyle(td, '::before').content,
        head: r.querySelector('thead').getBoundingClientRect().width,
        sideways: scroll.scrollWidth > scroll.clientWidth + 1
      };
    });
  // The lined table scrolls sideways in its own box.
  let s = await shape();
  expect(s).toMatchObject({ phone: 'scroll', row: 'table-row' });
  // A cards template: each row a card, each cell named by its column; the header row only for a screen reader.
  await card(page, 'table-cards').click();
  s = await shape();
  expect(s).toMatchObject({
    phone: 'cards',
    row: 'grid',
    label: `"${en['gallery.table.demo.colWho']}"`,
    sideways: false
  });
  expect(s.head).toBeLessThanOrEqual(1);
  const over = await panel(page).evaluate((p) => {
    const w = document.documentElement.clientWidth;
    let o = 0;
    p.querySelectorAll('[data-table-sample], [data-table-template]').forEach((h) => {
      const b = h.getBoundingClientRect();
      o = Math.max(o, -b.left, b.right - w);
    });
    return { o: Math.round(o), scroll: document.documentElement.scrollWidth - w };
  });
  expect(over.o).toBeLessThanOrEqual(1);
  expect(over.scroll).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test('a draft from after the mobile apps reopens unchanged; the first choice writes the data tables', async ({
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
  expect('data-table' in (await choices(page)).selections).toBe(false);
  await openTables(page);
  await expect(card(page, 'table-lined')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-table-older]')).toBeVisible();
  await card(page, 'table-bordered').click();
  id = await identity(page);
  expect(Object.keys(id.extensions.components).slice(-1)).toEqual(['table']);
  expect(id.extensions.components.table).toBe('table-bordered');
  // Only the table's layout, for the exports: no web app shell.
  expect(id.extensions.webApp).toEqual({ table: { phone: 'scroll', stickyFirst: false } });
  await expect(panel(page).locator('[data-table-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
