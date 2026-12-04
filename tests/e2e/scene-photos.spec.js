// The photos example works like a real photo library on a computer (owner's request, 2026-11-30: five examples per
// project type, «the computer like a real one: an experience close to 100%»; picker/scenes/photos.js on the device
// kit, picker/scenes/devices.js): Years, Months and All Photos, a zoom slider that resizes the thumbnails, selection
// by click, shift-click and cmd/ctrl-click with its count in the toolbar, a photo that opens full with the arrows and
// Esc, favourites, delete with undo and Recently Deleted (recover, delete forever after a confirm), the editor
// (sliders that change the photo's CSS filter live, filters, crop with rotate, a dragged frame and presets, revert,
// Done that shows the edit on the thumbnail), albums (a new one named inline, photos dragged onto it, «Add to album»
// from the keyboard), a slideshow that fades, pauses and ends, the File, Edit, View and Help menus (import with a
// progress, export, the shortcuts), both languages, and every opened state fits a phone's preview.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/photos.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.photos.text;
const AR = TEXT.ar;
const EN = TEXT.en;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
// The identity's desktop app shell (add-ons batch 7): the tests below were written for the Mac (deskshell-mac); the
// first identity of the page may use another, so each test picks its shell.
async function useShell(page, shell) {
  const done = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('desktop-shell');
    return window.Hawiya.state.change((c) => (c.selections['desktop-shell'] = { template: s }), ['desktop-shell']);
  }, shell);
  expect(done).toBe(true);
}
// Like a user: the desktop app project type shows its examples, then the key of this one.
async function open(page, lang, width = 1440, height = 900, shell = 'deskshell-mac') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await useShell(page, shell);
  await page.locator(`[data-preview-lang="${lang || 'ar'}"]`).click();
  await page.locator('#project-type').selectOption('desktop-app');
  await page.locator('[data-preview-scene="photos"]').click();
  await expect(scene(page).locator('.ph-app')).toBeVisible();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const cell = (page, id) => scene(page).locator(`.ph-cell[data-id="${id}"]`);
const toast = (page) => scene(page).locator('.ph-toast');
const sub = (page) => scene(page).locator('.ph-tb .ph-sub');
const sideCount = (page, row) => k(page, 'side-' + row).locator('.ph-row-n');
const stageArt = (page) => scene(page).locator('.ph-stage .ph-art').first();
const filterOf = (loc) => loc.evaluate((n) => n.style.filter);
// The scene's plural forms: one, two, three to ten, the rest (English: one, the rest).
const plural = (n, lang) =>
  lang === 'en' ? (n === 1 ? 0 : 2) : n === 1 ? 0 : n === 2 ? 1 : n % 100 >= 3 && n % 100 <= 10 ? 2 : 3;
const count = (forms, n, lang = 'ar', a = '') => forms[plural(n, lang)].replace('{n}', String(n)).replace('{a}', a);
// A menu of the menu bar (0 the system's, 1 the app's, then File, Edit, Image, View, Window, Help), then one item.
const MENUS = { file: 2, edit: 3, image: 4, view: 5, window: 6, help: 7 };
async function menu(page, name, label) {
  await k(page, 'dv-menu-' + MENUS[name]).click();
  await scene(page)
    .locator('.dv-menu .dv-menu-label')
    .filter({ hasText: new RegExp('^' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') })
    .click();
}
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

test('the library: Years, Months and All Photos, a month opens its days, the zoom slider resizes the thumbnails', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'span-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(sub(page)).toHaveText(count(AR.photos, 40));
  await expect(scene(page).locator('.ph-mem').first()).toContainText(AR.memories.names[0]);
  await expect(scene(page).locator('.ph-day').first().locator('h3')).toHaveText(AR.yesterday);
  // Years, then a year opens its months, and a month its days.
  await k(page, 'span-0').click();
  await expect(k(page, 'span-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.ph-year')).toHaveCount(3);
  await expect(scene(page).locator('.ph-day')).toHaveCount(0);
  await k(page, 'year-2025').click();
  await expect(k(page, 'span-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.ph-month')).toHaveCount(14);
  await expect(k(page, 'month-202512')).toBeInViewport();
  await k(page, 'month-202609').click();
  await expect(k(page, 'span-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.ph-day[data-day="20260918"]')).toBeInViewport();
  // The zoom: the keys and the slider (the arrows of the keyboard move it) change the thumbnails' size.
  const width = async () => (await cell(page, 1).boundingBox()).width;
  const w0 = await width();
  await k(page, 'zoom-in').click();
  await expect(k(page, 'zoom')).toHaveValue('3');
  const w1 = await width();
  expect(w1).toBeGreaterThan(w0 + 10);
  await k(page, 'zoom').focus();
  await page.keyboard.press('ArrowUp');
  await expect(k(page, 'zoom')).toHaveValue('4');
  expect(await width()).toBeGreaterThan(w1 + 10);
  await expect(k(page, 'zoom-in')).toBeDisabled();
  await menu(page, 'view', AR.menus.view[2]);
  await menu(page, 'view', AR.menus.view[2]);
  await expect(k(page, 'zoom')).toHaveValue('2');
  expect(Math.abs((await width()) - w0)).toBeLessThan(2);
  // The View menu checks the way the library is shown.
  await k(page, 'dv-menu-5').click();
  const checked = scene(page).locator('.dv-menu [role="menuitemcheckbox"][aria-checked="true"]');
  await expect(checked.filter({ hasText: AR.menus.view[6] })).toHaveCount(1);
  await scene(page).locator('.dv-menu .dv-menu-label').filter({ hasText: AR.menus.view[4] }).click();
  await expect(k(page, 'span-0')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('selection: click, shift-click and cmd/ctrl-click, the count in the toolbar, a day header, Select All, Esc', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 't-1').click();
  await expect(sub(page)).toHaveText(AR.picked[0]);
  await expect(k(page, 't-1')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 't-5').click({ modifiers: ['Shift'] });
  await expect(sub(page)).toHaveText(count(AR.picked, 5));
  await k(page, 't-8').click({ modifiers: ['ControlOrMeta'] });
  await expect(sub(page)).toHaveText(count(AR.picked, 6));
  await expect(scene(page).locator('.ph-cell[data-sel="true"]')).toHaveCount(6);
  await expect(cell(page, 8).locator('.ph-tick')).toBeVisible();
  await k(page, 't-3').click({ modifiers: ['ControlOrMeta'] });
  await expect(sub(page)).toHaveText(count(AR.picked, 5));
  await page.keyboard.press('Escape');
  await expect(scene(page).locator('.ph-cell[data-sel="true"]')).toHaveCount(0);
  await expect(sub(page)).toHaveText(count(AR.photos, 40));
  // A day header selects its day, then takes it back.
  await k(page, 'dsel-20261129').click();
  await expect(sub(page)).toHaveText(count(AR.picked, 3));
  await expect(k(page, 'dsel-20261129')).toHaveText(AR.tools.clearDay);
  await k(page, 'dsel-20261129').click();
  await expect(scene(page).locator('.ph-cell[data-sel="true"]')).toHaveCount(0);
  await menu(page, 'edit', AR.menus.edit[2]);
  await expect(sub(page)).toHaveText(count(AR.picked, 40));
  await menu(page, 'edit', AR.menus.edit[3]);
  await expect(sub(page)).toHaveText(count(AR.photos, 40));
  // The info of a selection.
  await k(page, 't-4').click();
  await k(page, 'tb-info').click();
  await expect(scene(page).locator('.ph-float')).toContainText(AR.people[0][0]);
  await expect(scene(page).locator('.ph-float')).toContainText(AR.albums[2]);
  await k(page, 'info-close').click();
  await expect(scene(page).locator('.ph-float')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a photo opens full in the window: arrows for next and previous, info with a map, favourite, Esc back to the grid', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 't-1').dblclick();
  const stage = k(page, 'stage');
  await expect(scene(page).locator('.ph-viewer')).toBeVisible();
  await expect(stage).toHaveAttribute('data-id', '1');
  await expect(stage).toBeFocused();
  await expect(scene(page).locator('.ph-tb .ph-title strong')).toHaveText(AR.yesterday);
  // Arabic reads from the right: the left arrow goes to the next photo.
  await page.keyboard.press('ArrowLeft');
  await expect(stage).toHaveAttribute('data-id', '2');
  await page.keyboard.press('ArrowLeft');
  await expect(stage).toHaveAttribute('data-id', '3');
  await page.keyboard.press('ArrowRight');
  await expect(stage).toHaveAttribute('data-id', '2');
  await k(page, 'v-next').click();
  await expect(stage).toHaveAttribute('data-id', '3');
  await k(page, 'v-prev').click();
  await k(page, 'v-prev').click();
  await expect(stage).toHaveAttribute('data-id', '1');
  await expect(k(page, 'v-prev')).toBeDisabled();
  // Info: date, camera, size, place on a small map.
  await k(page, 'tb-info').click();
  const info = scene(page).locator('.ph-aside .ph-info');
  await expect(info).toContainText(AR.cameras[0]);
  await expect(info).toContainText(AR.places[0][0]);
  await expect(info.locator('.ph-map.is-small .ph-pin')).toHaveCount(1);
  await expect(info.locator('.ph-exif')).toHaveText('ISO 64 · 24 mm · ƒ1.78 · 1/240 s');
  // Favourite: photo 1 is one; taking it out changes the count in the sidebar.
  await expect(sideCount(page, 'favs')).toHaveText('6');
  await expect(k(page, 'tb-fav')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'tb-fav').click();
  await expect(k(page, 'tb-fav')).toHaveAttribute('aria-pressed', 'false');
  await expect(sideCount(page, 'favs')).toHaveText('5');
  await stage.focus();
  await page.keyboard.press('.');
  await expect(k(page, 'tb-fav')).toHaveAttribute('aria-pressed', 'true');
  // Rotate from the Image menu turns the photo.
  await menu(page, 'image', AR.menus.image[1]);
  await expect(scene(page).locator('.ph-frame .ph-rot')).toHaveCount(1);
  await menu(page, 'image', AR.menus.image[4]);
  await expect(scene(page).locator('.ph-frame .ph-rot')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.reverted);
  // Esc goes back to the grid, with the photo selected and focused.
  await stage.focus();
  await page.keyboard.press('Escape');
  await expect(scene(page).locator('.ph-viewer')).toHaveCount(0);
  await expect(k(page, 't-1')).toBeFocused();
  await expect(k(page, 't-1')).toHaveAttribute('aria-pressed', 'true');
  // Enter on a thumbnail opens it too.
  await page.keyboard.press('Enter');
  await expect(stage).toHaveAttribute('data-id', '1');
  expect(errors).toEqual([]);
});

test('the heart on hover adds to Favourites; photos dragged onto Favourites are added too', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const heart = k(page, 'h-2');
  await expect(heart).toHaveCSS('opacity', '0');
  await cell(page, 2).hover();
  await expect(heart).toHaveCSS('opacity', '1');
  await expect(heart).toHaveAccessibleName(AR.tools.fav[0]);
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await expect(sideCount(page, 'favs')).toHaveText('7');
  await k(page, 't-6').dragTo(k(page, 'side-favs'));
  await expect(sideCount(page, 'favs')).toHaveText('8');
  await expect(toast(page)).toContainText(AR.toasts.faved[0]);
  await k(page, 'side-favs').click();
  await expect(scene(page).locator('.ph-cell')).toHaveCount(8);
  await expect(cell(page, 2)).toBeVisible();
  expect(errors).toEqual([]);
});

test('delete moves to Recently Deleted with undo; there, recover, or delete forever after a confirm', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(sideCount(page, 'deleted')).toHaveText('3');
  await k(page, 't-2').click();
  await page.keyboard.press('Delete');
  await expect(cell(page, 2)).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.trashed[0]);
  await expect(sideCount(page, 'deleted')).toHaveText('4');
  await k(page, 'toast-undo').click();
  await expect(cell(page, 2)).toHaveCount(1);
  await expect(sideCount(page, 'deleted')).toHaveText('3');
  // From the toolbar, two at once; then Edit ▸ Undo.
  await k(page, 't-2').click();
  await k(page, 't-3').click({ modifiers: ['Shift'] });
  await k(page, 'tb-del').click();
  await expect(toast(page)).toContainText(AR.toasts.trashed[1]);
  await menu(page, 'edit', AR.menus.edit[1]);
  await expect(cell(page, 3)).toHaveCount(1);
  await expect(toast(page)).toContainText(AR.toasts.undone);
  // From the viewer: the next photo shows.
  await k(page, 't-3').dblclick();
  await k(page, 'tb-del').click();
  await expect(k(page, 'stage')).toHaveAttribute('data-id', '4');
  await page.keyboard.press('Escape');
  // Recently Deleted: days left, recover, delete forever.
  await k(page, 'side-deleted').click();
  await expect(scene(page).locator('.ph-cell')).toHaveCount(4);
  await expect(cell(page, 3).locator('.ph-remain')).toHaveText(count(AR.left, 30));
  await expect(cell(page, 51).locator('.ph-remain')).toHaveText(count(AR.left, 4));
  await expect(k(page, 'del-recover')).toBeDisabled();
  await k(page, 't-3').click();
  await k(page, 'del-recover').click();
  await expect(toast(page)).toContainText(AR.toasts.recovered[0]);
  await expect(scene(page).locator('.ph-cell')).toHaveCount(3);
  await k(page, 't-49').click();
  await k(page, 'del-erase').click();
  const confirm = scene(page).locator('[role="alertdialog"]');
  await expect(confirm).toBeVisible();
  await expect(confirm).toContainText(AR.confirm.title[0]);
  await expect(k(page, 'confirm-no')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(confirm).toHaveCount(0);
  await expect(scene(page).locator('.ph-cell')).toHaveCount(3);
  await k(page, 'del-erase').click();
  await k(page, 'confirm-yes').click();
  await expect(scene(page).locator('.ph-cell')).toHaveCount(2);
  await expect(toast(page)).toContainText(AR.toasts.erased[0]);
  await k(page, 'del-all').click();
  await expect(confirm).toContainText(AR.confirm.title[1]);
  await k(page, 'confirm-yes').click();
  await expect(scene(page).locator('.ph-empty')).toContainText(AR.empty.deleted[0]);
  await expect(sideCount(page, 'deleted')).toHaveCount(0);
  await k(page, 'side-library').click();
  await expect(sub(page)).toHaveText(count(AR.photos, 40));
  expect(errors).toEqual([]);
});

test('the editor: sliders change the CSS filter live, a filter applies, crop rotates and drags, revert, Done shows the edit on the thumbnail', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 't-12').dblclick();
  await k(page, 'tb-edit').click();
  await expect(scene(page).locator('.ph-viewer[data-edit="0"]')).toBeVisible();
  await expect(k(page, 'etab-0')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'e-revert')).toBeDisabled();
  expect(await filterOf(stageArt(page))).toBe('');
  // Adjust: light, colour, black & white.
  await k(page, 'adj-0').focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowUp');
  await expect(k(page, 'adj-0')).toHaveValue('5');
  expect(await filterOf(stageArt(page))).toContain('brightness(1.019)');
  await k(page, 'adj-2').focus();
  await page.keyboard.press('ArrowUp');
  expect(await filterOf(stageArt(page))).toContain('grayscale(0.01)');
  await k(page, 'adj-auto').click();
  expect(await filterOf(stageArt(page))).toContain('saturate(1.14)');
  await expect(k(page, 'e-revert')).toBeEnabled();
  // Filters: eight previews of the same photo; picking one applies it.
  await k(page, 'etab-1').click();
  await expect(scene(page).locator('.ph-filter')).toHaveCount(8);
  await k(page, 'flt-5').click();
  await expect(k(page, 'flt-5')).toHaveAttribute('aria-pressed', 'true');
  expect(await filterOf(stageArt(page))).toContain('grayscale(1)');
  // Crop: the frame's handle drags, the arrows move it, a preset makes it square, rotate turns the photo.
  await k(page, 'etab-2').click();
  const frame = scene(page).locator('.ph-crop');
  const f0 = await frame.boundingBox();
  const h0 = await k(page, 'crop-h0').boundingBox();
  await page.mouse.move(h0.x + h0.width / 2, h0.y + h0.height / 2);
  await page.mouse.down();
  await page.mouse.move(h0.x + h0.width / 2 + 60, h0.y + h0.height / 2 + 40, { steps: 6 });
  await page.mouse.up();
  const f1 = await frame.boundingBox();
  expect(Math.round(f0.width - f1.width)).toBeGreaterThan(50);
  expect(Math.round(f0.height - f1.height)).toBeGreaterThan(30);
  await k(page, 'crop-h3').focus();
  await page.keyboard.press('ArrowLeft');
  expect((await frame.boundingBox()).width).toBeLessThan(f1.width - 4);
  await k(page, 'ratio-2').click();
  await expect(k(page, 'ratio-2')).toHaveAttribute('aria-pressed', 'true');
  const sq = await frame.boundingBox();
  expect(Math.abs(sq.width - sq.height)).toBeLessThan(2);
  await expect(scene(page).locator('.ph-cropbox')).toHaveAttribute('data-rot', '0');
  await k(page, 'crop-rotate').click();
  await expect(scene(page).locator('.ph-cropbox')).toHaveAttribute('data-rot', '270');
  await k(page, 'straighten').focus();
  await page.keyboard.press('ArrowUp');
  await expect(k(page, 'straighten')).toHaveValue('1');
  // Revert to Original brings everything back.
  await k(page, 'e-revert').click();
  await expect(scene(page).locator('.ph-cropbox')).toHaveAttribute('data-rot', '0');
  await expect(k(page, 'straighten')).toHaveValue('0');
  expect(await filterOf(stageArt(page))).toBe('');
  await expect(k(page, 'e-revert')).toBeDisabled();
  // Mono, then Done: the viewer and the grid's thumbnail show the edit.
  await k(page, 'etab-1').click();
  await k(page, 'flt-5').click();
  await k(page, 'e-done').click();
  await expect(scene(page).locator('.ph-viewer[data-edit]')).toHaveCount(0);
  await expect(k(page, 'tb-edit')).toBeFocused();
  expect(await filterOf(stageArt(page))).toContain('grayscale(1)');
  await page.keyboard.press('Escape');
  expect(await filterOf(k(page, 't-12').locator('.ph-art'))).toContain('grayscale(1)');
  // Cancel leaves the photo as it was; Esc in the editor cancels too.
  await k(page, 't-12').dblclick();
  await stageArt(page).click();
  await page.keyboard.press('Enter');
  await expect(scene(page).locator('.ph-viewer[data-edit="0"]')).toBeVisible();
  await k(page, 'etab-1').click();
  await k(page, 'flt-1').click();
  await k(page, 'e-cancel').click();
  expect(await filterOf(stageArt(page))).toBe('grayscale(1)');
  expect(errors).toEqual([]);
});

test('albums: a new album named inline, photos dragged onto it, «Add to album» from the keyboard, removed with undo', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await menu(page, 'file', AR.menus.file[1]);
  await expect(k(page, 'album-name')).toBeFocused();
  await page.keyboard.type('رحلة جدة');
  await page.keyboard.press('Enter');
  await expect(k(page, 'side-u1')).toContainText('رحلة جدة');
  await expect(toast(page)).toContainText(AR.toasts.made.replace('{a}', 'رحلة جدة'));
  // Dragged onto the album's name in the sidebar.
  await k(page, 't-23').dragTo(k(page, 'side-u1'));
  await expect(k(page, 'side-u1').locator('.ph-row-n')).toHaveText('1');
  await expect(toast(page)).toContainText(count(AR.toasts.added, 1, 'ar', 'رحلة جدة'));
  // The keyboard: «Add to album» opens a menu whose items the arrows walk through.
  await k(page, 't-24').click();
  await k(page, 'tb-add').focus();
  await page.keyboard.press('Enter');
  await expect(scene(page).locator('.ph-pop[role="menu"]')).toBeVisible();
  await expect(k(page, 'tb-add')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'pop-0')).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  await expect(k(page, 'pop-4')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(scene(page).locator('.ph-pop')).toHaveCount(0);
  await expect(k(page, 'side-u1').locator('.ph-row-n')).toHaveText('2');
  // The same photo again: already there.
  await k(page, 'tb-add').click();
  await k(page, 'pop-4').click();
  await expect(toast(page)).toContainText(AR.toasts.already.replace('{a}', 'رحلة جدة'));
  // A new album from that menu takes the selection.
  await k(page, 'tb-add').click();
  await k(page, 'pop-5').click();
  await expect(k(page, 'album-name')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(k(page, 'side-u2')).toContainText(AR.side.untitled);
  await expect(k(page, 'side-u2').locator('.ph-row-n')).toHaveText('1');
  // In the album, delete takes the photo out of the album only, with undo.
  await k(page, 'side-u1').click();
  await expect(scene(page).locator('.ph-cell')).toHaveCount(2);
  await k(page, 't-23').click();
  await page.keyboard.press('Delete');
  await expect(scene(page).locator('.ph-cell')).toHaveCount(1);
  await expect(toast(page)).toContainText(count(AR.toasts.removed, 1, 'ar', 'رحلة جدة'));
  await k(page, 'toast-undo').click();
  await expect(scene(page).locator('.ph-cell')).toHaveCount(2);
  await expect(sideCount(page, 'deleted')).toHaveText('3');
  expect(errors).toEqual([]);
});

test('the slideshow from the toolbar, a memory and the menu: it fades on by itself, pauses, and Esc ends it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tb-play').click();
  const show = scene(page).locator('.ph-show');
  await expect(show).toBeVisible();
  await expect(show).toHaveAttribute('role', 'dialog');
  const n = show.locator('.ph-show-n');
  await expect(n).toHaveText(AR.show.count.replace('{a}', '1').replace('{b}', '40'));
  await expect(k(page, 'show-pause')).toBeFocused();
  await k(page, 'show-next').click();
  await expect(n).toHaveText(AR.show.count.replace('{a}', '2').replace('{b}', '40'));
  await k(page, 'show-pause').click();
  await expect(k(page, 'show-pause')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'show-pause')).toHaveAccessibleName(AR.show.keys[2]);
  await expect(show).toHaveAttribute('data-paused', 'true');
  await page.keyboard.press('Escape');
  await expect(show).toHaveCount(0);
  await expect(k(page, 'tb-play')).toBeFocused();
  // A memory plays its own photos and moves on by itself.
  await k(page, 'mem-1').click();
  await expect(show).toHaveAttribute('aria-label', AR.memories.names[1]);
  await expect(n).toHaveText(AR.show.count.replace('{a}', '1').replace('{b}', '4'));
  await expect(n).toHaveText(AR.show.count.replace('{a}', '2').replace('{b}', '4'), { timeout: 6000 });
  await k(page, 'show-end').click();
  await expect(show).toHaveCount(0);
  // From File ▸ Play Slideshow, with a selection.
  await k(page, 't-1').click();
  await k(page, 't-3').click({ modifiers: ['Shift'] });
  await menu(page, 'file', AR.menus.file[4]);
  await expect(n).toHaveText(AR.show.count.replace('{a}', '1').replace('{b}', '3'));
  await page.keyboard.press(' ');
  await expect(show).toHaveAttribute('data-paused', 'true');
  await page.keyboard.press('Escape');
  await expect(show).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('File: import shows a progress, then the new photos appear; export; Help lists the shortcuts', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(sideCount(page, 'imports')).toHaveCount(0);
  // The camera card's notice opens the import too.
  const banner = scene(page).locator('.ph-banner');
  await expect(banner).toContainText(AR.importer.card[0]);
  await expect(banner).toContainText(count(AR.photos, 8));
  await k(page, 'card-import').click();
  const sheet = scene(page).locator('.ph-sheet[role="dialog"]');
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await menu(page, 'file', AR.menus.file[2]);
  await expect(sheet).toContainText(AR.importer.title);
  await expect(sheet.locator('.ph-card-cell')).toHaveCount(8);
  await expect(k(page, 'imp-go')).toBeFocused();
  await k(page, 'imp-go').click();
  await expect(sheet.locator('[role="progressbar"]')).toBeVisible();
  await expect(k(page, 'imp-cancel')).toBeDisabled();
  await expect(sheet.locator('.ph-card-cell[data-done="true"]').first()).toBeVisible();
  await expect(sheet).toHaveCount(0, { timeout: 6000 });
  await expect(toast(page)).toContainText(count(AR.toasts.imported, 8));
  await expect(sub(page)).toHaveText(count(AR.photos, 48));
  await expect(banner).toHaveCount(0);
  await expect(scene(page).locator('.ph-day').first().locator('h3')).toHaveText(AR.today);
  await expect(cell(page, 41)).toBeVisible();
  await expect(sideCount(page, 'imports')).toHaveText('8');
  // Import again opens what was imported.
  await menu(page, 'file', AR.menus.file[2]);
  await expect(k(page, 'side-imports')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page).locator('.ph-cell')).toHaveCount(8);
  // Export takes a moment.
  await k(page, 't-41').click();
  await k(page, 't-42').click({ modifiers: ['ControlOrMeta'] });
  await menu(page, 'file', AR.menus.file[3]);
  await expect(toast(page)).toContainText(AR.toasts.exporting);
  await expect(toast(page)).toContainText(count(AR.toasts.exported, 2));
  // Share.
  await k(page, 'tb-share').click();
  await k(page, 'pop-1').click();
  await expect(toast(page)).toContainText(AR.toasts.shared.replace('{a}', AR.share.items[1]));
  // Help: the shortcuts.
  await menu(page, 'help', AR.menus.help[2]);
  const help = scene(page).locator('.ph-sheet[role="dialog"]');
  await expect(help).toContainText(AR.help.title);
  await expect(help.locator('kbd')).toHaveCount(9);
  await expect(k(page, 'help-ok')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(help).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('People and Places open their photos; search filters; in English, and what was done survives a new identity', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await expect(k(page, 'side-library')).toContainText(EN.side.rows[0]);
  await expect(sub(page)).toHaveText(count(EN.photos, 40, 'en'));
  await k(page, 'side-people').click();
  await expect(scene(page).locator('.ph-person')).toHaveCount(4);
  await expect(k(page, 'person-1')).toContainText(EN.people[1][0]);
  await k(page, 'person-1').click();
  await expect(scene(page).locator('.ph-phead h2')).toHaveText(EN.people[1][0]);
  await expect(scene(page).locator('.ph-cell')).toHaveCount(4);
  await k(page, 'back-list').click();
  await expect(k(page, 'person-1')).toBeFocused();
  await k(page, 'side-places').click();
  await expect(scene(page).locator('.ph-map .ph-pin')).toHaveCount(8);
  await k(page, 'pin-2').click();
  await expect(scene(page).locator('.ph-phead h2')).toHaveText(EN.places[2][0]);
  await expect(scene(page).locator('.ph-cell')).toHaveCount(6);
  // Search.
  await k(page, 'side-library').click();
  await k(page, 'q').fill('Coffee');
  await expect(scene(page).locator('.ph-cell')).toHaveCount(5);
  await expect(k(page, 'q')).toBeFocused();
  await k(page, 'q').fill('zzz');
  await expect(scene(page).locator('.ph-empty')).toContainText(EN.empty.search[0].replace('{a}', 'zzz'));
  await page.keyboard.press('Escape');
  await expect(sub(page)).toHaveText(count(EN.photos, 40, 'en'));
  // English words, then a new identity and Arabic: the same state.
  await k(page, 't-1').click();
  await expect(sub(page)).toHaveText(EN.picked[0]);
  await page.keyboard.press('Delete');
  await expect(toast(page)).toContainText(EN.toasts.trashed[0]);
  await k(page, 't-12').dblclick();
  await k(page, 'tb-info').click();
  await expect(scene(page).locator('.ph-info')).toContainText(EN.places[5][0]);
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'stage')).toHaveAttribute('data-id', '12');
  await page.locator('[data-preview-lang="ar"]').click();
  await expect(scene(page).locator('.ph-info')).toContainText(AR.places[5][0]);
  await expect(sideCount(page, 'deleted')).toHaveText('4');
  await expect(k(page, 'side-deleted')).toContainText(AR.side.rows[6]);
  expect(errors).toEqual([]);
});

test('at 375 px every opened state fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('photos'));
    await check(lang + ' grid');
    await expect(scene(page).locator('.ph-side')).toBeHidden();
    await k(page, 'nspan-0').click();
    await check(lang + ' years');
    await k(page, 'nspan-1').click();
    await check(lang + ' months');
    await k(page, 'nspan-2').click();
    // On a phone a tap opens the photo; Select picks instead, with a bar of actions under the photos.
    await k(page, 'pick-mode').click();
    await k(page, 't-1').click();
    await k(page, 't-2').click();
    await expect(scene(page).locator('.ph-actbar')).toContainText(count(TEXT[lang].picked, 2, lang));
    await check(lang + ' selected');
    await k(page, 'nb-add').click();
    await check(lang + ' add to album');
    await page.keyboard.press('Escape');
    await k(page, 'nb-share').click();
    await check(lang + ' share');
    await page.keyboard.press('Escape');
    await k(page, 'pick-mode').click();
    await k(page, 't-1').click();
    await expect(scene(page).locator('.ph-viewer')).toBeVisible();
    await check(lang + ' viewer');
    await k(page, 'tb-info').click();
    await check(lang + ' info');
    await k(page, 'tb-info').click();
    await k(page, 'tb-edit').click();
    await check(lang + ' adjust');
    await k(page, 'netab-1').click();
    await check(lang + ' filters');
    await k(page, 'netab-2').click();
    await check(lang + ' crop');
    await k(page, 'crop-rotate').click();
    await check(lang + ' crop rotated');
    await k(page, 'e-cancel').click();
    await page.keyboard.press('Escape');
    for (const src of ['people', 'places', 'deleted', 'favs', 'imports']) {
      await k(page, 'src').selectOption('r:' + src);
      await check(lang + ' ' + src);
    }
    await k(page, 'src').selectOption('r:people');
    await k(page, 'person-0').click();
    await check(lang + ' a person');
    await k(page, 'src').selectOption('r:places');
    await k(page, 'place-2').click();
    await check(lang + ' a place');
    await k(page, 'src').selectOption('r:deleted');
    await k(page, 't-49').click();
    await k(page, 'del-erase').click();
    await check(lang + ' confirm');
    await page.keyboard.press('Escape');
    await k(page, 'src').selectOption('a:a1');
    await check(lang + ' album');
    await k(page, 'src').selectOption('r:library');
    await k(page, 'mem-0').click();
    await check(lang + ' slideshow');
    await page.keyboard.press('Escape');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

// Windows and the neutral look (add-ons batch 7, the identity's desktop app shell).
// The window's menus on Windows: File (0), Edit, Image, View, Window, Help (5); a menu, then one of its items.
const WIN = { file: 0, edit: 1, image: 2, view: 3, window: 4, help: 5 };
const winItem = (page, label) =>
  scene(page)
    .locator('.wn-menu .dv-menu-item')
    .filter({ has: page.locator('.dv-menu-label', { hasText: label }) });
// The window's own keys (minimize, maximize, close) stand at its end: on the left in Arabic, on the right in English.
const keysAtEnd = (page) =>
  page.evaluate(() => {
    const r = document.getElementById('preview').shadowRoot;
    const w = r.querySelector('.ph-win');
    const keys = w.querySelector('.wn-controls').getBoundingClientRect();
    const title = w.querySelector('.wn-title').getBoundingClientRect();
    return getComputedStyle(w).direction === 'rtl' ? keys.right <= title.left : keys.left >= title.right;
  });
const front = (page) => scene(page).locator('[data-dk-front]').first();
const infoWin = (page) => k(page, 'dk-win-info');

test('Windows: a Windows 11 app, the menus in the window with Ctrl keys, the keys at the end, a status bar', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 1440, 900, 'deskshell-windows');
  await expect(scene(page).locator('.dv-win11')).toHaveCount(1);
  await expect(scene(page).locator('.dv-mac')).toHaveCount(0);
  await expect(scene(page).locator('.wn-taskbar')).toBeVisible();
  // The menus inside the window: File first, Help last; the window's keys at its end.
  const names = await scene(page).locator('.wn-menubar-key').allTextContents();
  expect(names).toEqual(['file', 'edit', 'image', 'view', 'window', 'help'].map((m) => AR.menus[m][0]));
  expect(await keysAtEnd(page)).toBe(true);
  // The toolbar is the command bar under the menus, its keys with their names (the Windows preset shows labels).
  await expect(scene(page).locator('.ph-tb.dk-cmdbar, .dk-cmdbar .ph-tb').first()).toBeVisible();
  await expect(k(page, 'tb-info').locator('.dk-tool-label')).toHaveText(AR.tools.info);
  // Ctrl keys in the menus.
  await k(page, 'dv-menu-' + WIN.file).click();
  await expect(winItem(page, AR.menus.file[2]).locator('kbd')).toHaveText('Ctrl+Shift+I');
  await page.keyboard.press('Escape');
  await k(page, 'dv-menu-' + WIN.image).click();
  await expect(winItem(page, AR.menus.image[6]).locator('kbd')).toHaveText('Ctrl+I');
  await page.keyboard.press('Escape');
  // A status bar: the number of photos, then the picked ones.
  const status = scene(page).locator('.dk-status');
  await expect(status).toContainText(count(AR.photos, 40));
  await k(page, 't-1').click();
  await expect(status).toContainText(count(AR.picked, 1));
  // Ctrl+A picks all (the shortcuts are Ctrl on Windows).
  await page.keyboard.press('Control+a');
  await expect(status).toContainText(count(AR.picked, 40));
  await page.keyboard.press('Escape');
  // Help › About Photos is the kit's about window.
  await k(page, 'dv-menu-' + WIN.help).click();
  await winItem(page, AR.menus.help[3]).click();
  await expect(k(page, 'dk-win-about')).toBeVisible();
  await k(page, 'dk-about-ok').click();
  await expect(k(page, 'dk-win-about')).toHaveCount(0);
  // An import ends with a notification over the taskbar, not a toast in the window.
  await k(page, 'dv-menu-' + WIN.file).click();
  await winItem(page, AR.menus.file[2]).click();
  await k(page, 'imp-go').click();
  await expect(scene(page).locator('.wn-toasts .dk-note')).toBeVisible({ timeout: 8000 });
  await expect(toast(page)).toHaveCount(0);
  // English: the keys at the end are on the right, the menus in English.
  await page.locator('[data-preview-lang="en"]').click();
  expect(await keysAtEnd(page)).toBe(true);
  await expect(k(page, 'dv-menu-' + WIN.file)).toHaveText(EN.menus.file[0]);
  expect(errors).toEqual([]);
});

test('Windows: Info is a second window that follows the photo, in front or behind the main window, Esc closes it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 1440, 900, 'deskshell-windows');
  await k(page, 't-3').dblclick();
  await expect(scene(page).locator('.ph-viewer')).toBeVisible();
  // Info opens the second window (no panel inside the viewer), in front.
  await k(page, 'tb-info').click();
  await expect(infoWin(page)).toBeVisible();
  await expect(scene(page).locator('.ph-aside')).toHaveCount(0);
  await expect(k(page, 'tb-info')).toHaveAttribute('aria-pressed', 'true');
  await expect(front(page)).toHaveAttribute('data-dk-front', 'other');
  const first = await infoWin(page).locator('.ph-info').textContent();
  // It follows the photo of the viewer.
  await k(page, 'v-next').click();
  await expect(infoWin(page).locator('.ph-info')).not.toHaveText(first);
  // A click in the main window brings it to the front; Ctrl+` brings the info window back.
  await k(page, 'stage').click();
  await expect(front(page)).toHaveAttribute('data-dk-front', 'main');
  await page.keyboard.press('Control+`');
  await expect(front(page)).toHaveAttribute('data-dk-front', 'other');
  // Esc in the info window closes it, not the viewer.
  await infoWin(page).locator('.ph-info').click();
  await page.keyboard.press('Escape');
  await expect(infoWin(page)).toHaveCount(0);
  await expect(scene(page).locator('.ph-viewer')).toBeVisible();
  await expect(k(page, 'tb-info')).toHaveAttribute('aria-pressed', 'false');
  // Ctrl+I opens it again; Window › Info Window is checked, and closes it.
  await page.keyboard.press('Control+i');
  await expect(infoWin(page)).toBeVisible();
  await k(page, 'dv-menu-' + WIN.window).click();
  await expect(winItem(page, AR.menus.window[4])).toHaveAttribute('aria-checked', 'true');
  await winItem(page, AR.menus.window[4]).click();
  await expect(infoWin(page)).toBeVisible();
  await k(page, 'tb-info').click();
  await expect(infoWin(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Mac: Info stays in the window; Window › Info Window opens it as a second window as well', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'ar');
  await k(page, 't-3').dblclick();
  await k(page, 'tb-info').click();
  await expect(scene(page).locator('.ph-aside')).toBeVisible();
  await expect(infoWin(page)).toHaveCount(0);
  await menu(page, 'window', AR.menus.window[4]);
  await expect(infoWin(page)).toBeVisible();
  await expect(scene(page).locator('.ph-aside')).toHaveCount(0);
  await page.keyboard.press('Meta+`');
  await expect(front(page)).toHaveAttribute('data-dk-front', 'main');
  await page.keyboard.press('Meta+`');
  await expect(front(page)).toHaveAttribute('data-dk-front', 'other');
  await infoWin(page).locator('.ph-info').click();
  await page.keyboard.press('Escape');
  await expect(infoWin(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('neutral and compact: the identity window in the Mac frame, the shell parts followed (labels, status bar, sidebar)', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 1440, 900, 'deskshell-neutral');
  // The Mac's menu bar and dock; the window is the identity's own, its keys at the end; labels; no status bar.
  await expect(scene(page).locator('.dv-mac')).toHaveCount(1);
  await expect(scene(page).locator('.ph-win')).toHaveAttribute('data-look', 'neutral');
  expect(await keysAtEnd(page)).toBe(true);
  await expect(k(page, 'dv-menu-' + MENUS.file)).toHaveText(AR.menus.file[0]);
  await expect(k(page, 'tb-info').locator('.dk-tool-label')).toHaveText(AR.tools.info);
  await expect(scene(page).locator('.dk-status')).toHaveCount(0);
  // Info is the second window here too.
  await k(page, 't-1').click();
  await k(page, 'tb-info').click();
  await expect(infoWin(page)).toBeVisible();
  await page.keyboard.press('Meta+i');
  await expect(infoWin(page)).toHaveCount(0);
  // Compact (a Mac): the Mac window, the sidebar rows tighter than the comfortable 28px.
  await useShell(page, 'deskshell-compact');
  await expect(scene(page).locator('.ph-win')).toHaveAttribute('data-density', 'compact');
  expect((await k(page, 'side-library').boundingBox()).height).toBeLessThan(28);
  // A shell without a sidebar: the side column is hidden until View › Sidebar shows it.
  const none = await page.evaluate(async () =>
    window.Hawiya.state.change(
      (c) => (c.selections['desktop-shell'] = { template: 'deskshell-mac', overrides: { sidebar: 'none' } }),
      ['desktop-shell']
    )
  );
  expect(none).toBe(true);
  await expect(scene(page).locator('.ph-side')).toBeHidden();
  await menu(page, 'view', AR.menus.view[3]);
  await expect(scene(page).locator('.ph-side')).toBeVisible();
  expect(errors).toEqual([]);
});

test('on a phone (375) the Windows and neutral looks fit, with the info window, in both languages', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  for (const shell of ['deskshell-windows', 'deskshell-neutral']) {
    await open(page, 'ar', 375, 800, shell);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('photos'));
      const seen = [['grid', await sideways(page)]];
      await expect(scene(page).locator('.wn-taskbar')).toBeHidden();
      await k(page, 't-1').click();
      await expect(scene(page).locator('.ph-viewer')).toBeVisible();
      seen.push(['viewer', await sideways(page)]);
      await k(page, 'tb-info').click();
      await expect(infoWin(page)).toBeVisible();
      seen.push(['info', await sideways(page)]);
      await infoWin(page).locator('.ph-info').click();
      await page.keyboard.press('Escape');
      await expect(infoWin(page)).toHaveCount(0);
      await k(page, 'tb-edit').click();
      seen.push(['edit', await sideways(page)]);
      await k(page, 'e-cancel').click();
      const bad = seen.filter(([, n]) => n > 1);
      expect([shell, lang, bad]).toEqual([shell, lang, []]);
    }
  }
  expect(errors).toEqual([]);
});
