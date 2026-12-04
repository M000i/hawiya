// The calendar example is a Mac calendar that works (owner's request, 2026-11-30: «the computer like a real one: an
// experience close to 100%»; picker/scenes/calendar.js on the device kit, picker/scenes/devices.js): the four views
// and their keys, next, previous and today, the calendars' ticks, an event dragged to another hour and day and its
// end dragged with the mouse, the arrow keys on a selected event, the event's popover (a title typed, an end that
// must come after the start, duplicate, delete and undo), a new event's sheet with its checks, a double click on an
// empty hour, the menus (View, Edit › Undo, File › New Calendar and Import, Help), the search as it is typed, the
// notification, the window keys, both languages and a new identity, and every opened state fitting a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/calendar.js'), 'utf8'), box);
const AR = box.self.Hawiya.scenes.calendar.text.ar;
const EN = box.self.Hawiya.scenes.calendar.text.en;
const TODAY = Math.round(Date.UTC(2026, 11, 6) / 864e5); // Sunday 6 December 2026, the scene's today
const HOUR = 44; // px of an hour in the grid
const L = require('../../picker/js/core/locale.js');

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
// The identity's desktop app shell (add-ons batch 7): the tests below were written for the Mac (deskshell-mac); the
// first identity of the page may use another, so each test picks its shell.
async function useShell(page, shell, overrides) {
  const done = await page.evaluate(
    async ([s, o]) => {
      await window.Hawiya.library.load('desktop-shell');
      return window.Hawiya.state.change(
        (c) => (c.selections['desktop-shell'] = o ? { template: s, overrides: o } : { template: s }),
        ['desktop-shell']
      );
    },
    [shell, overrides || null]
  );
  expect(done).toBe(true);
}
// Opened like a user: the project type, then its example. The notification for the next event comes a moment
// after the app opens; it is closed (it has its own test) so it does not stand over the toolbar.
async function open(
  page,
  { width = 1440, height = 900, lang = 'ar', banner = false, shell = 'deskshell-mac', overrides = null } = {}
) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await useShell(page, shell, overrides);
  await page.locator('#project-type').selectOption('desktop-app');
  await page.locator('[data-preview-scene="calendar"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  if (!banner) await k(page, 'banner-close').click();
}
// The hours grid scrolled so that this hour is at its top.
const scrollTo = (page, hour) =>
  k(page, 'pane').evaluate((n, top) => {
    n.scrollTop = top;
  }, hour * HOUR);
const firstDay = (page) => scene(page, '.cal-grid > .cal-col').first().getAttribute('data-day');
// Nothing stands out of the scene's box, nor makes the scene or the page scroll sideways.
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width) out = Math.max(out, r0.left - r.left, r.right - r0.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('views: the toolbar and the View menu switch day, week, month and year; next, previous and today move', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const title = scene(page, '.cal-title');
  await expect(k(page, 'view-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(title).toHaveText(AR.months[11] + ' 2026');
  await expect(scene(page, '.cal-grid > .cal-col')).toHaveCount(7);
  await expect(scene(page, '.cal-wh[data-today="true"]')).toContainText('6');
  await expect(scene(page, `.cal-col[data-day="${TODAY}"] .cal-now`)).toHaveCount(1);
  await k(page, 'cal-next').click();
  expect(await firstDay(page)).toBe(String(TODAY + 7));
  await k(page, 'cal-prev').click();
  await k(page, 'cal-prev').click();
  expect(await firstDay(page)).toBe(String(TODAY - 7));
  await expect(title).toHaveText(AR.months[10] + ' 2026');
  await k(page, 'cal-today').click();
  expect(await firstDay(page)).toBe(String(TODAY));

  // The month: three events a day and «+2 more» in a popover; Esc closes it and gives the key its focus back.
  await k(page, 'view-2').click();
  await expect(scene(page, '.cal-mcell')).toHaveCount(35);
  await expect(scene(page, '.cal-mcell[data-today="true"] .cal-mev')).toHaveCount(3);
  await expect(k(page, 'more-' + TODAY)).toHaveText('+2 أخرى');
  await k(page, 'more-' + TODAY).click();
  await expect(scene(page, '.cal-more-pop .cal-mev')).toHaveCount(5);
  await expect(k(page, 'mo-0')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.cal-more-pop')).toHaveCount(0);
  await expect(k(page, 'more-' + TODAY)).toBeFocused();
  await k(page, 'cal-next').click();
  await expect(title).toHaveText(AR.months[0] + ' 2027');

  // The year: twelve months; a click on one opens it.
  await k(page, 'view-3').click();
  await expect(scene(page, '.cal-ym')).toHaveCount(12);
  await expect(title).toHaveText('2027');
  await k(page, 'ym-11').click();
  await expect(k(page, 'view-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(title).toHaveText(AR.months[11] + ' 2027');

  // The View menu: the views as checked items.
  await k(page, 'dv-menu-4').click();
  await expect(k(page, 'dv-item-4-2')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'dv-item-4-0')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'dv-item-4-0').click();
  await expect(k(page, 'view-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.cal-grid > .cal-col')).toHaveCount(1);
  await k(page, 'cal-today').click();
  await expect(title).toContainText(AR.days[0]);
  await expect(scene(page, '.cal-dayinfo .cal-up')).toHaveCount(5);
  await k(page, 'dv-menu-4').click();
  await k(page, 'dv-item-4-1').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('calendars: a tick hides and shows its events; the small month picks a day and turns', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const work = scene(page, '.cal-ev[data-tone="primary"]');
  const n = await work.count();
  expect(n).toBeGreaterThan(5);
  await k(page, 'cal-work').click();
  await expect(k(page, 'cal-work')).toHaveAttribute('aria-checked', 'false');
  await expect(work).toHaveCount(0);
  await expect(scene(page, '.cal-ups')).not.toContainText(AR.events[0][0]);
  await k(page, 'cal-work').click();
  await expect(work).toHaveCount(n);
  await k(page, 'cal-trips').click();
  await expect(scene(page, '.cal-ad[data-tone="warning"]')).toHaveCount(0);
  await k(page, 'cal-trips').click();
  // The small month.
  await k(page, 'mini-' + (TODAY + 14)).click();
  expect(await firstDay(page)).toBe(String(TODAY + 14));
  await expect(k(page, 'mini-' + (TODAY + 14))).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'mini-next').click();
  await expect(scene(page, '.cal-mini-head strong')).toHaveText(AR.months[0] + ' 2027');
  await k(page, 'cal-today').click();
  await expect(scene(page, '.cal-mini-head strong')).toHaveText(AR.months[11] + ' 2026');
  // Its days take the arrow keys.
  await k(page, 'mini-' + TODAY).focus();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'mini-' + (TODAY + 7))).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await firstDay(page)).toBe(String(TODAY + 7));
  expect(errors).toEqual([]);
});

test('drag: an event moves to another hour and day with the mouse, its lower edge moves its end, Undo puts it back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await scrollTo(page, 9);
  // The planning workshop, Monday 9:00 – 11:30: one hour later, on Tuesday.
  const ev = k(page, 'ev-6-' + (TODAY + 1));
  const b = await ev.boundingBox();
  const tue = await scene(page, `.cal-col[data-day="${TODAY + 2}"]`).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + 12);
  await page.mouse.down();
  await page.mouse.move(tue.x + tue.width / 2, b.y + 12 + HOUR, { steps: 8 });
  await page.mouse.up();
  await expect(ev).toHaveCount(0);
  const moved = k(page, 'ev-6-' + (TODAY + 2));
  await expect(moved).toHaveAttribute('aria-label', /10:00 ص – 12:30 م/);
  await expect(moved).toHaveAttribute('aria-pressed', 'true');
  // Its lower edge, half an hour down.
  const m = await moved.boundingBox();
  await page.mouse.move(m.x + m.width / 2, m.y + m.height - 2);
  await page.mouse.down();
  await page.mouse.move(m.x + m.width / 2, m.y + m.height - 2 + HOUR / 2, { steps: 5 });
  await page.mouse.up();
  await expect(moved).toHaveAttribute('aria-label', /10:00 ص – 1:00 م/);
  // Edit › Undo names what it undoes; ⌘Z (Ctrl Z) undoes the move.
  await k(page, 'dv-menu-3').click();
  await expect(k(page, 'dv-item-3-0')).toHaveText(AR.menus.undo.resize + '⌘Z');
  await k(page, 'dv-item-3-0').click();
  await expect(moved).toHaveAttribute('aria-label', /10:00 ص – 12:30 م/);
  await k(page, 'pane').focus();
  await page.keyboard.press('Control+z');
  await expect(k(page, 'ev-6-' + (TODAY + 1))).toHaveAttribute('aria-label', /9:00 – 11:30 ص/);
  await expect(moved).toHaveCount(0);
  // A double click on an empty hour (Thursday at two) makes an event there and opens it to be named.
  await scrollTo(page, 13);
  const thu = await scene(page, `.cal-col[data-day="${TODAY + 4}"]`).boundingBox();
  const grid = await k(page, 'pane').boundingBox();
  await page.mouse.dblclick(thu.x + thu.width / 2, grid.y + HOUR + 10);
  await expect(k(page, 'insp-title')).toBeFocused();
  await page.keyboard.type('مكالمة مع المورّد');
  await expect(
    scene(page, `.cal-col[data-day="${TODAY + 4}"] .cal-ev[aria-label^="مكالمة مع المورّد"]`)
  ).toHaveAttribute('aria-label', /2:00 – 3:00 م/);
  expect(errors).toEqual([]);
});

test('keyboard: a selected event moves with the arrows and changes its length with Shift; Enter opens it, Delete deletes it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const coffee = k(page, 'ev-3-' + TODAY);
  await coffee.click();
  await expect(coffee).toHaveAttribute('aria-pressed', 'true');
  await expect(coffee).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(coffee).toHaveAttribute('aria-label', /8:15 – 9:00 ص/);
  await expect(coffee).toBeFocused();
  // In Arabic the next day is to the left.
  await page.keyboard.press('ArrowLeft');
  const monday = k(page, 'ev-3-' + (TODAY + 1));
  await expect(monday).toBeFocused();
  // The day is written as the identity's locale writes it (core/locale.js).
  await expect(scene(page, '.cal-main > .cal-sr')).toContainText(
    L.date(new Date(2026, 11, 7), 'ar', 'latn', 'gregory', { weekday: 'long' })
  );
  await page.keyboard.press('Shift+ArrowDown');
  await expect(monday).toHaveAttribute('aria-label', /8:15 – 9:15 ص/);
  await page.keyboard.press('Enter');
  await expect(k(page, 'insp-title')).toBeFocused();
  await expect(k(page, 'insp-s')).toHaveValue('495');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.cal-pop')).toHaveCount(0);
  await expect(monday).toBeFocused();
  await page.keyboard.press('Delete');
  await expect(monday).toHaveCount(0);
  await expect(scene(page, '.cal-toast')).toContainText(AR.events[2][0]);
  await k(page, 'toast-undo').click();
  await expect(monday).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the popover: the title takes typing, the end must come after the start, calendar, duplicate, delete and undo', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const ev = k(page, 'ev-2-' + TODAY);
  await ev.dblclick();
  const pop = scene(page, '.cal-pop[role="dialog"]');
  await expect(pop).toBeVisible();
  await expect(k(page, 'insp-title')).toBeFocused();
  await expect(k(page, 'insp-title')).toHaveValue(AR.events[1][0]);
  await expect(k(page, 'insp-notes')).toHaveValue(AR.events[1][2]);
  await k(page, 'insp-title').fill('مقابلة: مصممة واجهات أولى');
  await expect(ev).toHaveAttribute('aria-label', /^مقابلة: مصممة واجهات أولى/);
  await k(page, 'insp-e').selectOption('600');
  await expect(k(page, 'insp-e')).toHaveAttribute('aria-invalid', 'true');
  await expect(pop.locator('.cal-err')).toHaveText(AR.f.badTime);
  await expect(ev).toHaveAttribute('aria-label', /10:30 – 11:30 ص/);
  await k(page, 'insp-e').selectOption('720');
  await expect(pop.locator('.cal-err')).toHaveCount(0);
  await expect(ev).toHaveAttribute('aria-label', /10:30 ص – 12:00 م/);
  await k(page, 'insp-cal').selectOption('family');
  await expect(ev).toHaveAttribute('data-tone', 'secondary');
  await k(page, 'insp-dup').click();
  const named = scene(page, '.cal-ev[aria-label^="مقابلة: مصممة واجهات أولى"]');
  await expect(named).toHaveCount(2);
  await expect(scene(page, '.cal-toast')).toContainText('مقابلة: مصممة واجهات أولى');
  // Delete from the popover, undo from the toast.
  await ev.dblclick();
  await k(page, 'insp-del').click();
  await expect(named).toHaveCount(1);
  await expect(scene(page, '.cal-toast')).toContainText(AR.toasts.removed.split('«')[0]);
  await k(page, 'toast-undo').click();
  await expect(named).toHaveCount(2);
  // A click outside closes the popover.
  await ev.dblclick();
  await expect(pop).toBeVisible();
  await scene(page, '.cal-side .cal-gh').first().click();
  await expect(pop).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a new event: the sheet checks the title and that the event ends after it starts; File › New Event opens it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'cal-add').click();
  const sheet = scene(page, '.cal-sheet[role="dialog"]');
  await expect(sheet).toBeVisible();
  await expect(k(page, 'nd-title')).toBeFocused();
  await k(page, 'nd-add').click();
  await expect(sheet.locator('.cal-err')).toHaveText([AR.f.needTitle]);
  await expect(k(page, 'nd-title')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'nd-title').fill('مراجعة العقد');
  await k(page, 'nd-loc').fill('مكتب المحامي');
  await k(page, 'nd-s').selectOption('900');
  await k(page, 'nd-e').selectOption('840');
  await k(page, 'nd-add').click();
  await expect(sheet.locator('.cal-err')).toHaveText([AR.f.badTime]);
  await expect(k(page, 'nd-e')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'nd-e')).toBeFocused();
  await expect(k(page, 'nd-title')).toHaveValue('مراجعة العقد');
  await k(page, 'nd-e').selectOption('960');
  await k(page, 'nd-add').click();
  await expect(sheet).toHaveCount(0);
  await expect(k(page, 'cal-add')).toBeFocused();
  await expect(scene(page, '.cal-toast')).toContainText('مراجعة العقد');
  await expect(scene(page, `.cal-col[data-day="${TODAY}"] .cal-ev[aria-label^="مراجعة العقد"]`)).toHaveAttribute(
    'aria-label',
    /3:00 – 4:00 م.*مكتب المحامي/
  );
  // Esc closes the sheet and gives «+» the focus back; the File menu opens it too.
  await k(page, 'cal-add').click();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(k(page, 'cal-add')).toBeFocused();
  await k(page, 'dv-menu-2').click();
  await k(page, 'dv-item-2-0').click();
  await expect(sheet).toBeVisible();
  await k(page, 'nd-cancel').click();
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('search: results as it is typed; a result opens its week with the event selected', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'cal-q').click();
  await page.keyboard.type('عشاء');
  await expect(scene(page, '.cal-res')).toHaveCount(3);
  await expect(k(page, 'cal-q')).toBeFocused();
  await expect(scene(page, '.cal-res-h')).toHaveText(AR.ui.results.replace('{n}', '3'));
  await k(page, 'cal-q').fill('zzz');
  await expect(scene(page, '.cal-res-none')).toContainText('zzz');
  await k(page, 'cal-q').fill('عشاء');
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'res-0')).toBeFocused();
  await k(page, 'res-2').click();
  expect(await firstDay(page)).toBe(String(TODAY + 7));
  const dinner = k(page, 'ev-29-' + (TODAY + 11));
  await expect(dinner).toHaveAttribute('aria-pressed', 'true');
  await expect(dinner).toBeFocused();
  await expect(scene(page, '.cal-results')).toHaveCount(0);
  await k(page, 'cal-q-x').click();
  await expect(k(page, 'cal-q')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('the desktop: the notification opens the next event; the window closes and opens again; Help and About', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { banner: true });
  const banner = scene(page, '.cal-banner');
  await expect(banner).toContainText(AR.events[0][0]);
  await expect(banner).toContainText(AR.events[0][1]);
  await k(page, 'banner-open').click();
  await expect(banner).toHaveCount(0);
  await expect(k(page, 'ev-1-' + TODAY)).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'ev-1-' + TODAY)).toBeFocused();
  // The window keys.
  await k(page, 'dv-light-close').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  await k(page, 'dv-reopen').click();
  await expect(scene(page, '.cal-win')).toBeVisible();
  await expect(k(page, 'ev-1-' + TODAY)).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'dv-light-min').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  await k(page, 'dv-reopen').click();
  await k(page, 'dv-menu-2').click();
  await k(page, 'dv-item-2-3').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  await k(page, 'dv-reopen').click();
  // Help: the keyboard shortcuts, then about.
  await k(page, 'dv-menu-6').click();
  await k(page, 'dv-item-6-0').click();
  await expect(scene(page, '.cal-keys')).toBeVisible();
  await expect(k(page, 'keys-ok')).toBeFocused();
  await k(page, 'keys-ok').click();
  await expect(scene(page, '.cal-sheet')).toHaveCount(0);
  await k(page, 'dv-menu-6').click();
  await k(page, 'dv-item-6-1').click();
  await expect(scene(page, '.dv-about')).toContainText(AR.app);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.dv-about')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('File › New Calendar is named in the sidebar; File › Import adds the trip; Edit › Undo takes it back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dv-menu-2').click();
  await k(page, 'dv-item-2-1').click();
  await expect(k(page, 'cname-u100')).toBeFocused();
  await page.keyboard.type('النادي');
  await page.keyboard.press('Enter');
  await expect(k(page, 'cal-u100')).toHaveText('النادي');
  await expect(k(page, 'cal-u100')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'dv-menu-2').click();
  await k(page, 'dv-item-2-2').click();
  const sheet = scene(page, '.cal-sheet[role="dialog"]');
  await expect(sheet).toContainText('alula-trip.ics');
  await expect(sheet.locator('.cal-imp li')).toHaveCount(3);
  await k(page, 'im-cal').selectOption('u100');
  await k(page, 'im-go').click();
  await expect(sheet).toHaveCount(0);
  await expect(scene(page, '.cal-toast')).toContainText('النادي');
  expect(await firstDay(page)).toBe(String(TODAY + 14));
  const holiday = k(page, 'ad-101-' + (TODAY + 18));
  await expect(holiday).toHaveAttribute('aria-label', new RegExp('^' + AR.events[32][0]));
  await k(page, 'dv-menu-3').click();
  await expect(k(page, 'dv-item-3-0')).toHaveText(AR.menus.undo.import + '⌘Z');
  await k(page, 'dv-item-3-0').click();
  await expect(holiday).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('English, and what was done survives a language switch and a new identity', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { lang: 'en' });
  await expect(scene(page, '.cal-title')).toHaveText('December 2026');
  await expect(k(page, 'view-1')).toHaveText(EN.views[1]);
  await expect(k(page, 'cal-today')).toHaveText(EN.ui.today);
  await expect(k(page, 'dv-menu-2')).toHaveText(EN.menus.file[0]);
  await expect(scene(page, '.cal-mini-grid > span').first()).toHaveText('S');
  // In English the next day is to the right.
  const coffee = k(page, 'ev-3-' + TODAY);
  await coffee.click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  const moved = k(page, 'ev-3-' + (TODAY + 1));
  await expect(moved).toHaveAttribute('aria-label', /^Coffee with Faisal, Monday, December 7, 2026, 8:15 – 9:00 AM/);
  await k(page, 'cal-q').click();
  await page.keyboard.type('flight');
  await expect(scene(page, '.cal-res')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await k(page, 'view-2').click();
  // Arabic, then another identity: the same view, the same moved event.
  await page.locator('[data-preview-lang="ar"]').click();
  await expect(k(page, 'view-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'mev-3-' + (TODAY + 1))).toHaveAttribute('aria-label', new RegExp('^' + AR.events[2][0]));
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'view-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'mev-3-' + (TODAY + 1))).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('at 375 px the window fills the screen, a day at a time, the calendars from the list key; every opened state fits', async ({
  page
}) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, { width: 375, height: 800 });
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('calendar'));
    await expect(k(page, 'banner-close')).toBeVisible();
    await check(lang + ' notification');
    await k(page, 'banner-close').click();
    await check(lang + ' week');
    await expect(scene(page, '.cal-strip')).toBeVisible();
    await expect(scene(page, '.cal-search').first()).toBeHidden();
    const shown = scene(page, '.cal-grid > .cal-col:visible');
    await expect(shown).toHaveCount(1);
    await k(page, 'st-' + (TODAY + 1)).click();
    await expect(shown).toHaveAttribute('data-day', String(TODAY + 1));
    await check(lang + ' another day');
    // The calendar list, in a drawer.
    await k(page, 'cal-side-key').click();
    await expect(scene(page, '.cal-drawer[role="dialog"]')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'dr-cal-home').click();
    await expect(k(page, 'dr-cal-home')).toHaveAttribute('aria-checked', 'false');
    await k(page, 'dr-cal-home').click();
    await k(page, 'dr-mini-' + TODAY).click();
    await expect(scene(page, '.cal-drawer')).toHaveCount(0);
    // The event, its popover as a sheet from the bottom.
    await k(page, 'ev-1-' + TODAY).dblclick();
    await expect(k(page, 'insp-title')).toBeFocused();
    await check(lang + ' popover');
    await k(page, 'insp-e').selectOption('600');
    await check(lang + ' popover with an error');
    await page.keyboard.press('Escape');
    // The search, in a row under the toolbar.
    await k(page, 'cal-find').click();
    await expect(k(page, 'cal-q2')).toBeFocused();
    await page.keyboard.type(lang === 'ar' ? 'عشاء' : 'dinner');
    await expect(scene(page, '.cal-res')).toHaveCount(3);
    await check(lang + ' search');
    await k(page, 'cal-find-x').click();
    // A new event with errors.
    await k(page, 'cal-add').click();
    await k(page, 'nd-add').click();
    await check(lang + ' new event with errors');
    await page.keyboard.press('Escape');
    // The month: dots, and the chosen day's list.
    await k(page, 'view-2').click();
    await check(lang + ' month');
    await k(page, 'md-' + (TODAY + 2)).click();
    await expect(scene(page, '.cal-mlist .cal-li')).toHaveCount(4);
    await check(lang + ' month, a day');
    await scene(page, '.cal-mlist .cal-li').first().click();
    await expect(k(page, 'insp-title')).toBeFocused();
    await check(lang + ' month, an event');
    await page.keyboard.press('Escape');
    await k(page, 'view-3').click();
    await check(lang + ' year');
    await k(page, 'view-0').click();
    await check(lang + ' day');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

test("the locale: the day view title and the days in the labels follow the identity's calendar and digits", async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'view-0').click();
  const day = new Date(2026, 11, 6);
  const long = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const title = scene(page, '.cal-title');
  // Modern Saudi: Gregorian, Western digits (as before).
  await expect(title.locator('strong')).toHaveText('6 ' + AR.months[11]);
  await expect(title).toContainText('2026');
  await expect(k(page, 'ev-3-' + TODAY)).toHaveAttribute(
    'aria-label',
    new RegExp(L.date(day, 'ar', 'latn', 'gregory', long))
  );
  // Classic Saudi: the Hijri calendar (Umm al-Qura) in Eastern Arabic digits.
  const pick = (template) =>
    page.evaluate((t) => {
      window.Hawiya.state.change((c) => {
        c.selections.locale = { template: t };
      });
    }, template);
  await pick('locale-sa-classic');
  await expect(title.locator('strong')).toHaveText(
    L.date(day, 'ar', 'arab', 'islamic-umalqura', { day: 'numeric', month: 'long' })
  );
  await expect(title).toContainText(L.date(day, 'ar', 'arab', 'islamic-umalqura', { year: 'numeric' }));
  await expect(k(page, 'ev-3-' + TODAY)).toHaveAttribute(
    'aria-label',
    new RegExp(L.date(day, 'ar', 'arab', 'islamic-umalqura', long))
  );
  // Official: both calendars, each whole with its year.
  await pick('locale-sa-official');
  await expect(title.locator('strong')).toHaveText(
    L.date(day, 'ar', 'arab', 'both', { day: 'numeric', month: 'long', year: 'numeric' })
  );
  expect(errors).toEqual([]);
});

/* ---------- the identity's desktop app shell (add-ons batch 7, part B2): Windows, neutral, compact ---------- */

const kit = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/desktop-kit.js'), 'utf8'), kit);
const DESK = kit.self.Hawiya.deskKit.text;
// The window keys sit at the end of the title bar: on the left in Arabic (Windows mirrors), on the right in English.
const keysAtEnd = (page) =>
  page.evaluate(() => {
    const w = document.getElementById('preview').shadowRoot.querySelector('.cal-win');
    const keys = w.querySelector('.wn-controls').getBoundingClientRect();
    const title = w.querySelector('.wn-title').getBoundingClientRect();
    return getComputedStyle(w).direction === 'rtl' ? keys.right <= title.left : keys.left >= title.right;
  });
// The events still to come today at 9:41 (the badge's count, as the tray window lists them).
const LATER = 4;

test('Windows: a Windows 11 app: the menus in the window with Ctrl keys, the keys at the end, a badge, the toast, the tray', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { shell: 'deskshell-windows', banner: true });
  await expect(scene(page, '.dv-win11')).toHaveCount(1);
  await expect(scene(page, '.dv-mac')).toHaveCount(0);
  // The menus inside the window: File first (dv-menu-0), Help last; Ctrl shortcuts; Settings and Exit in File.
  const names = await scene(page, '.cal-win .wn-menubar-key').allTextContents();
  expect(names).toEqual(['file', 'edit', 'view', 'win', 'help'].map((m) => AR.menus[m][0]));
  expect(await keysAtEnd(page)).toBe(true);
  await k(page, 'dv-menu-0').click();
  await expect(k(page, 'dv-item-0-0').locator('kbd')).toHaveText('Ctrl+N');
  await expect(k(page, 'dv-item-0-1').locator('kbd')).toHaveText('Ctrl+Alt+N');
  await expect(scene(page, '.wn-menu kbd').filter({ hasText: 'Alt+F4' })).toHaveCount(1);
  await expect(scene(page, '.wn-menu .dv-menu-item').filter({ hasText: DESK.ar.exit })).toHaveCount(1);
  await page.keyboard.press('Escape');
  // The toolbar is the command bar under the menus, with names beside the icons.
  await expect(scene(page, '.cal-tb.dk-cmdbar')).toBeVisible();
  await expect(scene(page, '[data-k="cal-add"] .dk-tool-label')).toHaveText(AR.ui.add);
  // The badge on the taskbar's calendar: the events still to come today.
  expect(LATER).toBeGreaterThan(0);
  await expect(scene(page, '.wn-task-app[data-open] .dv-badge')).toHaveText(String(LATER));
  // The notification for the next event: a toast over the taskbar, at the bottom.
  const banner = scene(page, '.cal-banner');
  await expect(banner).toContainText(AR.events[0][0]);
  const b = await banner.boundingBox();
  const bar = await scene(page, '.wn-taskbar').boundingBox();
  expect(b.y + b.height).toBeLessThanOrEqual(bar.y);
  expect(b.y).toBeGreaterThan(bar.y - 200);
  await k(page, 'banner-close').click();
  // Ctrl+N opens a new event; the shortcuts sheet says Ctrl.
  await k(page, 'cal-today').click();
  await page.keyboard.press('Control+n');
  await expect(k(page, 'nd-title')).toBeFocused();
  await page.keyboard.press('Escape');
  await k(page, 'dv-menu-4').click();
  await k(page, 'dv-item-4-0').click();
  await expect(scene(page, '.cal-keys kbd').first()).toHaveText('Ctrl+N');
  await k(page, 'keys-ok').click();
  // Help › About is the kit's about window.
  await k(page, 'dv-menu-4').click();
  await k(page, 'dv-item-4-1').click();
  await expect(k(page, 'dk-win-about')).toContainText(AR.app);
  await k(page, 'dk-about-ok').click();
  // The tray: the rest of today; an event there opens it in the week.
  await k(page, 'dk-tray-key').click();
  await expect(scene(page, '.dk-tray')).toContainText(AR.ui.tray);
  await expect(scene(page, '.dk-tray .cal-tray-ev')).toHaveCount(LATER);
  await scene(page, '.dk-tray .cal-tray-ev').first().click();
  await expect(scene(page, '.dk-tray')).toHaveCount(0);
  await expect(scene(page, '.cal-ev[aria-pressed="true"]')).toHaveCount(1);
  // English: the keys on the right.
  await page.locator('[data-preview-lang="en"]').click();
  expect(await keysAtEnd(page)).toBe(true);
  await expect(k(page, 'dv-menu-0')).toHaveText(EN.menus.file[0]);
  expect(errors).toEqual([]);
});

test('neutral and compact: the parts followed (no notification, a badge in the dock, no sidebar until its key)', async ({
  page
}) => {
  const errors = watchErrors(page);
  // Neutral: the Mac's menu bar, the identity's window with its keys at the end, no badge, no tray.
  await open(page, { shell: 'deskshell-neutral' });
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  await expect(scene(page, '.cal-win')).toHaveAttribute('data-look', 'neutral');
  expect(await keysAtEnd(page)).toBe(true);
  await expect(k(page, 'dv-menu-2')).toHaveText(AR.menus.file[0]);
  await expect(scene(page, '.dv-badge')).toHaveCount(0);
  await expect(k(page, 'dk-tray-key')).toHaveCount(0);
  await expect(scene(page, '.cal-side')).toBeVisible();
  // Compact: a Mac, tighter rows, the dock's badge, the tray from the menu bar, and no notification.
  await useShell(page, 'deskshell-compact');
  await expect(scene(page, '.cal-win .dv-lights')).toBeVisible();
  await expect(scene(page, '.cal-win')).toHaveAttribute('data-density', 'compact');
  await expect(scene(page, '.dv-dock-item[data-open="true"] .dv-badge')).toHaveText(String(LATER));
  expect((await k(page, 'cal-work').boundingBox()).height).toBeLessThan(26);
  await page.evaluate(() => window.Hawiya.preview.reset('calendar'));
  await page.waitForTimeout(1500);
  await expect(scene(page, '.cal-banner')).toHaveCount(0);
  await k(page, 'dk-tray-key').click();
  await expect(scene(page, '.dk-tray .cal-tray-ev')).toHaveCount(LATER);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.dk-tray')).toHaveCount(0);
  // A shell without a sidebar: the calendar list hides until its key shows it.
  await useShell(page, 'deskshell-mac', { sidebar: 'none' });
  await expect(scene(page, '.cal-side')).toHaveCount(0);
  await k(page, 'cal-side-key').click();
  await expect(scene(page, '.cal-side')).toBeVisible();
  expect(errors).toEqual([]);
});

test('at 375 px the Windows and neutral looks fit in both languages, without the taskbar and the window menus', async ({
  page
}) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  const seen = [];
  for (const shell of ['deskshell-windows', 'deskshell-neutral']) {
    await open(page, { width: 375, height: 800, shell, banner: true });
    for (const lang of ['ar', 'en']) {
      const check = async (what) => seen.push([shell, lang, what, await sideways(page)]);
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('calendar'));
      await expect(k(page, 'banner-close')).toBeVisible();
      await check('notification');
      await expect(scene(page, '.wn-taskbar')).toBeHidden();
      await expect(scene(page, '.wn-menubar')).toBeHidden();
      await k(page, 'banner-close').click();
      await check('week');
      await k(page, 'cal-side-key').click();
      await expect(scene(page, '.cal-drawer[role="dialog"]')).toBeVisible();
      await check('drawer');
      await k(page, 'dr-mini-' + TODAY).click();
      await k(page, 'ev-1-' + TODAY).dblclick();
      await expect(k(page, 'insp-title')).toBeFocused();
      await check('popover');
      await page.keyboard.press('Escape');
      await k(page, 'cal-add').click();
      await k(page, 'nd-add').click();
      await check('new event with errors');
      await page.keyboard.press('Escape');
      await k(page, 'view-2').click();
      await check('month');
      await k(page, 'view-3').click();
      await check('year');
      await k(page, 'view-1').click();
    }
  }
  expect(seen.filter((s) => s[3] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
