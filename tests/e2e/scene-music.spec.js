// The music example is a Mac music app that works (owner's request, 2026-11-30: «the computer like a real one: an
// experience close to 100%»; picker/scenes/music.js on the device kit, picker/scenes/devices.js): the player in the
// toolbar plays and pauses (the clock moves), goes to the next and previous songs, seeks by a click and the keys,
// shuffles and repeats; an album's rows play on a double click or Enter, with moving bars, hearts and a ⋯ menu that
// adds to a playlist (a submenu), plays next and goes to the artist; playlists are made, renamed and deleted (after a
// question, with Undo); the songs table sorts; search groups its results as it is typed; the queue moves, loses and
// clears its songs; the lyrics follow the time; the menu bar's items toggle what they say; the window goes to the dock
// and comes back. Both languages, and every opened state fits a phone's preview.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const music = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/music.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.music;
})();
const AR = music.text.ar;
const EN = music.text.en;
const fill = (s, map) => s.replace(/\{([a-z]+)\}/g, (all, key) => (key in map ? map[key] : all));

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
// Opened like a user: the project type first, then its example (the transitions are quick without motion).
async function open(page, { width = 1440, height = 900, lang = 'ar' } = {}) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('desktop-app');
  await page.locator('[data-preview-scene="music"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const title = (page) => k(page, 'lcd-title');
const elapsed = (page) => scene(page, '.mu-tb [data-mu="el"]');
const toast = (page) => scene(page, '.mu-toast');
// Nothing that can be seen stands out of the scene's box, nor makes the scene or the page scroll sideways (the rule
// of scenes.spec.js: what a box that clips sideways hides, the cards beyond a rail's edge say, is not counted).
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    const spans = new Map([[wrap, [-Infinity, Infinity]]]);
    const span = (n) => {
      if (spans.has(n)) return spans.get(n);
      const up = n.parentElement || (n.parentNode && n.parentNode.host) || wrap;
      let [l, r] = up === n ? [-Infinity, Infinity] : span(up);
      if (up !== wrap && up !== n && getComputedStyle(up).overflowX !== 'visible') {
        const b = up.getBoundingClientRect();
        l = Math.max(l, b.left);
        r = Math.min(r, b.right);
      }
      spans.set(n, [l, r]);
      return [l, r];
    };
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const [l, rt] = span(n);
      const L = Math.max(r.left, l);
      const R = Math.min(r.right, rt);
      if (R <= L) return;
      out = Math.max(out, box.left - L, R - box.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('the player: play and pause move the clock, next and previous, seeking by a click and the keys, shuffle and repeat', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The app opens on Listen Now; the song in the player opens its album.
  await expect(scene(page, '.mu-h1')).toHaveText(AR.nav.pages.listen);
  await expect(k(page, 'sb-listen')).toHaveAttribute('aria-current', 'page');
  await expect(title(page)).toHaveText(AR.albums[0].tracks[1]);
  await k(page, 'lcd-title').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.albums[0].title);
  await expect(scene(page, '.mu-row[data-row="1"]')).toHaveClass(/is-sel/);
  await expect(k(page, 'back')).toHaveAccessibleName(fill(AR.nav.back, { p: AR.nav.pages.listen }));
  await expect(k(page, 'play')).toHaveAccessibleName(AR.player.play);
  await expect(elapsed(page)).toHaveText('0:41');
  // Playing: the key says pause, the time moves, the bars on the row move.
  await k(page, 'play').click();
  await expect(k(page, 'play')).toHaveAccessibleName(AR.player.pause);
  await expect(elapsed(page)).not.toHaveText('0:41', { timeout: 4000 });
  await expect(scene(page, '.mu-row[data-now="true"] .mu-eq')).toHaveAttribute('data-on', 'true');
  await expect(scene(page, '.mu-row[data-now="true"]')).toHaveAttribute('data-row', '1');
  // Paused: the time stands still.
  await k(page, 'play').click();
  await expect(k(page, 'play')).toHaveAccessibleName(AR.player.play);
  const still = await elapsed(page).textContent();
  await page.waitForTimeout(1300);
  await expect(elapsed(page)).toHaveText(still);
  await expect(scene(page, '.mu-row[data-now="true"] .mu-eq')).toHaveAttribute('data-on', 'false');
  // Next and previous (under three seconds in, previous goes back a song).
  await k(page, 'next').click();
  await expect(title(page)).toHaveText(AR.albums[0].tracks[2]);
  await expect(elapsed(page)).toHaveText('0:00');
  await expect(scene(page, '.mu-row[data-now="true"]')).toHaveAttribute('data-row', '2');
  await k(page, 'prev').click();
  await expect(title(page)).toHaveText(AR.albums[0].tracks[1]);
  // A click in the middle of the seek bar goes to the middle of the song; the keys move five seconds.
  const seek = k(page, 'seek');
  const box = await seek.boundingBox();
  await seek.click({ position: { x: box.width / 2, y: box.height / 2 } });
  const at = Number(await seek.inputValue());
  expect(Math.abs(at - 114)).toBeLessThan(12);
  await expect(seek).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(seek).toHaveValue(String(at + 5));
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(seek).toHaveValue(String(at - 5));
  const mm = Math.floor((at - 5) / 60);
  const ss = String((at - 5) % 60).padStart(2, '0');
  await expect(elapsed(page)).toHaveText(`${mm}:${ss}`);
  await expect(seek).toHaveAttribute('aria-valuetext', fill(AR.player.at, { a: `${mm}:${ss}`, b: '3:48' }));
  // Past three seconds, previous starts the song again.
  await k(page, 'prev').click();
  await expect(title(page)).toHaveText(AR.albums[0].tracks[1]);
  await expect(elapsed(page)).toHaveText('0:00');
  await seek.focus();
  await page.keyboard.press('End');
  await expect(elapsed(page)).toHaveText('3:47');
  await page.keyboard.press('Home');
  await expect(elapsed(page)).toHaveText('0:00');
  // Shuffle on and off; repeat goes off → all → one → off.
  await k(page, 'shuffle').click();
  await expect(k(page, 'shuffle')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'shuffle').click();
  await expect(k(page, 'shuffle')).toHaveAttribute('aria-pressed', 'false');
  for (const [mode, name] of [
    ['all', AR.player.repeat[1]],
    ['one', AR.player.repeat[2]],
    ['off', AR.player.repeat[0]]
  ]) {
    await k(page, 'repeat').click();
    await expect(k(page, 'repeat')).toHaveAttribute('data-mode', mode);
    await expect(k(page, 'repeat')).toHaveAccessibleName(name);
  }
  // At the last song, next is off unless repeat is on.
  await k(page, 'tr-6').dblclick();
  await expect(title(page)).toHaveText(AR.albums[0].tracks[6]);
  await expect(k(page, 'next')).toBeDisabled();
  await k(page, 'repeat').click();
  await expect(k(page, 'next')).toBeEnabled();
  await k(page, 'next').click();
  await expect(title(page)).toHaveText(AR.albums[0].tracks[0]);
  // Space on a row plays and pauses; ⌘→ / Ctrl+→ goes to the next song.
  await k(page, 'tr-3').focus();
  const playing = await k(page, 'play').getAttribute('aria-label');
  await page.keyboard.press('Space');
  await expect(k(page, 'play')).not.toHaveAccessibleName(playing);
  await page.keyboard.press('ControlOrMeta+ArrowRight');
  await expect(title(page)).toHaveText(AR.albums[0].tracks[1]);
  await page.keyboard.press('ControlOrMeta+ArrowLeft');
  await expect(title(page)).toHaveText(AR.albums[0].tracks[0]);
  expect(errors).toEqual([]);
});

test('an album: rows play on a double click and Enter with moving bars, a heart, and the ⋯ menu adds, queues and goes to the artist', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'sb-albums').click();
  await expect(scene(page, '.mu-h1')).toHaveText(AR.nav.pages.albums);
  await expect(k(page, 'sb-albums')).toHaveAttribute('aria-current', 'page');
  await k(page, 'alb-al-1').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.albums[1].title);
  await expect(scene(page, '.mu-foot')).toContainText(fill(AR.count.songs[2], { n: '6' }));
  await expect(scene(page, '.mu-foot')).toContainText(fill(AR.count.minutes[3], { n: '24' }));
  // A double click plays a row; the playing row shows moving bars.
  await k(page, 'tr-101').dblclick();
  await expect(title(page)).toHaveText(AR.albums[1].tracks[1]);
  await expect(k(page, 'play')).toHaveAccessibleName(AR.player.pause);
  await expect(scene(page, '.mu-row[data-row="101"]')).toHaveAttribute('data-now', 'true');
  await expect(scene(page, '.mu-row[data-row="101"] .mu-eq')).toHaveAttribute('data-on', 'true');
  // Enter on a row plays it; a single click only selects.
  await k(page, 'tr-105').click();
  await expect(scene(page, '.mu-row[data-row="105"]')).toHaveClass(/is-sel/);
  await expect(title(page)).toHaveText(AR.albums[1].tracks[1]);
  await k(page, 'tr-103').focus();
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText(AR.albums[1].tracks[3]);
  // The heart.
  await k(page, 'lv-102').click();
  await expect(k(page, 'lv-102')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'lv-102').click();
  await expect(k(page, 'lv-102')).toHaveAttribute('aria-pressed', 'false');
  // ⋯ → Add to Playlist → a playlist.
  await k(page, 'mr-104').click();
  await expect(k(page, 'mr-104')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'mm-next')).toBeFocused();
  await k(page, 'mm-add').click();
  await expect(k(page, 'mm-add')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'ms-p1')).toBeFocused();
  await k(page, 'ms-p2').click();
  await expect(scene(page, '.mu-menu')).toHaveCount(0);
  await expect(toast(page)).toContainText(fill(AR.toasts.added, { p: AR.playlists[1] }));
  await k(page, 'sb-pl-p2').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.playlists[1]);
  await expect(scene(page, '.mu-row[data-row="104"]')).toHaveCount(1);
  // The same from the keyboard: Enter opens the menu, the arrow into the submenu, Esc back out, Esc closes.
  await k(page, 'mr-200').focus();
  await page.keyboard.press('Enter');
  await expect(k(page, 'mm-next')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'mm-add')).toBeFocused();
  await page.keyboard.press('ArrowLeft'); // into the submenu (it opens towards the start in Arabic)
  await expect(k(page, 'ms-p1')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(k(page, 'mm-add')).toBeFocused();
  await expect(k(page, 'ms-p1')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.mu-menu')).toHaveCount(0);
  await expect(k(page, 'mr-200')).toBeFocused();
  // Play next: the song is first in the queue.
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(toast(page)).toContainText(fill(AR.toasts.next, { t: AR.albums[2].tracks[0] }));
  await k(page, 'qu').click();
  await expect(scene(page, '.mu-queue .mu-q').first()).toContainText(AR.albums[2].tracks[0]);
  // Remove from this playlist.
  await k(page, 'mr-104').click();
  await k(page, 'mm-remove').click();
  await expect(scene(page, '.mu-row[data-row="104"]')).toHaveCount(0);
  // Go to the artist.
  await k(page, 'mr-301').click();
  await k(page, 'mm-artist').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.artists[3][0]);
  await expect(k(page, 'back')).toBeVisible();
  // The album's own menu: add it to the library.
  await k(page, 'aa-al-3').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.albums[3].title);
  await expect(k(page, 'al-lib')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'al-lib').click();
  await expect(k(page, 'al-lib')).toHaveAttribute('aria-pressed', 'false');
  await expect(toast(page)).toContainText(fill(AR.toasts.unlib, { a: AR.albums[3].title }));
  await k(page, 'al-more').click();
  await k(page, 'mm-lib').click();
  await expect(k(page, 'al-lib')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('playlists: one is made and named in place, renamed from its page or the sidebar, deleted after a question and undone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'sb-plnew').click();
  await expect(k(page, 'pl-new-sb')).toBeFocused();
  await page.keyboard.type('رحلة الدمام');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.mu-dtitle')).toHaveText('رحلة الدمام');
  await expect(k(page, 'sb-pl-p4')).toHaveText('رحلة الدمام');
  await expect(k(page, 'sb-pl-p4')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.mu-empty')).toContainText(AR.pl.empty[0]);
  await expect(toast(page)).toContainText(fill(AR.toasts.created, { p: 'رحلة الدمام' }));
  // Renamed from its page's menu.
  await k(page, 'pl-more').click();
  await k(page, 'mm-rename').click();
  await expect(k(page, 'pl-edit-head')).toBeFocused();
  await k(page, 'pl-edit-head').fill('رحلة الشرقية');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.mu-dtitle')).toHaveText('رحلة الشرقية');
  await expect(k(page, 'sb-pl-p4')).toHaveText('رحلة الشرقية');
  // A double click in the sidebar renames too; Esc leaves the name as it was.
  await k(page, 'sb-pl-p1').dblclick();
  await expect(k(page, 'pl-edit-sb')).toBeFocused();
  await expect(k(page, 'pl-edit-sb')).toHaveValue(AR.playlists[0]);
  await page.keyboard.press('Escape');
  await expect(k(page, 'sb-pl-p1')).toHaveText(AR.playlists[0]);
  await k(page, 'sb-pl-p1').dblclick();
  await k(page, 'pl-edit-sb').fill('طريق الرياض');
  await page.keyboard.press('Enter');
  await expect(k(page, 'sb-pl-p1')).toHaveText('طريق الرياض');
  // A new one left without a name is numbered; File › New Playlist starts one too.
  await k(page, 'dv-menu-2').click();
  await k(page, 'dv-item-2-0').click();
  await expect(k(page, 'pl-new-sb')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(k(page, 'sb-pl-p5')).toHaveText(fill(AR.nav.untitled, { n: '1' }));
  // Deleting asks first (Cancel and Esc keep it), then Undo brings it back.
  await k(page, 'sb-pl-p4').click();
  await k(page, 'pl-more').click();
  await k(page, 'mm-delete').click();
  const question = scene(page, '[role="alertdialog"]');
  await expect(question).toBeVisible();
  await expect(question).toContainText(fill(AR.dialogs.del[0], { p: 'رحلة الشرقية' }));
  await expect(k(page, 'dlg-cancel')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(question).toHaveCount(0);
  await expect(k(page, 'pl-more')).toBeFocused();
  await k(page, 'pl-more').click();
  await k(page, 'mm-delete').click();
  await k(page, 'dlg-ok').click();
  await expect(k(page, 'sb-pl-p4')).toHaveCount(0);
  await expect(scene(page, '.mu-h1')).toHaveText(AR.nav.pages.recent);
  await expect(toast(page)).toContainText(fill(AR.toasts.deleted, { p: 'رحلة الشرقية' }));
  await k(page, 'toast-undo').click();
  await expect(k(page, 'sb-pl-p4')).toHaveText('رحلة الشرقية');
  // Delete from the keyboard in the sidebar, then Edit › Undo.
  await k(page, 'sb-pl-p5').focus();
  await page.keyboard.press('Delete');
  await k(page, 'dlg-ok').click();
  await expect(k(page, 'sb-pl-p5')).toHaveCount(0);
  await k(page, 'dv-menu-3').click();
  await k(page, 'dv-item-3-0').click();
  await expect(k(page, 'sb-pl-p5')).toBeVisible();
  // What the user made survives another language (the typed names stay, the samples change language).
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'sb-pl-p4')).toHaveText('رحلة الشرقية');
  await expect(k(page, 'sb-pl-p2')).toHaveText(EN.playlists[1]);
  await expect(k(page, 'sb-pl-p5')).toHaveText(fill(EN.nav.untitled, { n: '1' }));
  expect(errors).toEqual([]);
});

test('the songs table sorts by its columns; search groups its results as it is typed', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'sb-songs').click();
  const titles = () => scene(page, '.mu-table td[data-col="title"] .mu-row-title').allTextContents();
  const artists = () => scene(page, '.mu-table td[data-col="artist"]').allTextContents();
  const times = () =>
    scene(page, '.mu-table td[data-col="time"]').evaluateAll((l) => l.map((n) => Number(n.getAttribute('data-sec'))));
  const ordered = (list, sign) => list.every((x, i) => i === 0 || sign * list[i - 1].localeCompare(x, 'ar') <= 0);
  await expect(scene(page, 'th[aria-sort="ascending"]')).toHaveClass(/mu-c-title/);
  expect(ordered(await titles(), 1)).toBe(true);
  await k(page, 'sort-title').click();
  await expect(scene(page, 'th.mu-c-title')).toHaveAttribute('aria-sort', 'descending');
  expect(ordered(await titles(), -1)).toBe(true);
  await k(page, 'sort-time').click();
  await expect(scene(page, 'th.mu-c-time')).toHaveAttribute('aria-sort', 'ascending');
  let t = await times();
  expect(t).toEqual([...t].sort((x, y) => x - y));
  await k(page, 'sort-time').click();
  t = await times();
  expect(t).toEqual([...t].sort((x, y) => y - x));
  await k(page, 'sort-artist').click();
  expect(ordered(await artists(), 1)).toBe(true);
  await k(page, 'sort-album').click();
  await expect(scene(page, 'th.mu-c-album')).toHaveAttribute('aria-sort', 'ascending');
  // A double click on a row of the table plays it.
  const third = await scene(page, '.mu-trow').nth(2).locator('.mu-row-title').textContent();
  await scene(page, '.mu-trow').nth(2).locator('td[data-col="artist"]').dblclick();
  await expect(title(page)).toHaveText(third);
  // Search: an artist's name gives the artist on top, their songs and their albums, as it is typed.
  await k(page, 'q').click();
  await page.keyboard.type('ريم');
  await expect(k(page, 'q')).toBeFocused();
  await expect(scene(page, '[data-group="top"]')).toContainText(AR.artists[0][0]);
  await expect(scene(page, '[data-group="songs"] .mu-row')).toHaveCount(6);
  await expect(scene(page, '[data-group="albums"] .mu-card')).toHaveCount(2);
  await expect(scene(page, '[data-group="artists"] .mu-card')).toHaveCount(1);
  await k(page, 'q').fill('طريق');
  await expect(scene(page, '[data-group="songs"] .mu-row')).toHaveCount(3);
  await expect(scene(page, '[data-group="top"]')).toContainText(AR.albums[1].title);
  await expect(scene(page, '[data-group="artists"]')).toHaveCount(0);
  // Without its hamza or diacritics a word is still found.
  await k(page, 'q').fill('اقلاع');
  await expect(scene(page, '[data-group="songs"] .mu-row')).toHaveCount(1);
  await expect(scene(page, '[data-group="songs"]')).toContainText(AR.albums[3].tracks[0]);
  // Playlists and podcasts are found too; the top result opens.
  await k(page, 'q').fill('سارة');
  await expect(scene(page, '[data-group="pods"] .mu-card')).toHaveCount(1);
  await k(page, 'q').fill('تركيز');
  await expect(scene(page, '[data-group="pls"] .mu-card')).toHaveCount(1);
  await k(page, 'q').fill('zzzz');
  await expect(scene(page, '.mu-empty')).toContainText(fill(AR.search.none[0], { q: 'zzzz' }));
  // Esc clears the field and goes back where the search started.
  await page.keyboard.press('Escape');
  await expect(k(page, 'q')).toHaveValue('');
  await expect(scene(page, '.mu-h1')).toHaveText(AR.nav.pages.songs);
  await k(page, 'q').fill('خلف');
  await k(page, 'top-result').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.albums[10].title);
  await k(page, 'back').click();
  await expect(k(page, 'q')).toHaveValue('خلف');
  expect(errors).toEqual([]);
});

test('the queue moves, drops, removes and clears its songs; the lyrics follow the time and a line seeks', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const tr = AR.albums[0].tracks;
  await k(page, 'qu').click();
  await expect(k(page, 'qu')).toHaveAttribute('aria-pressed', 'true');
  const items = () => scene(page, '.mu-queue .mu-q .mu-q-text strong').allTextContents();
  expect(await items()).toEqual(tr.slice(2));
  const u = await scene(page, '.mu-queue .mu-q').first().getAttribute('data-u');
  // Down with the key (the focus stays on it), again with Enter, then up to the top (the focus moves to «down»).
  await k(page, 'q-dn-' + u).click();
  await expect.poll(items).toEqual([tr[3], tr[2], tr[4], tr[5], tr[6]]);
  await expect(k(page, 'q-dn-' + u)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(items).toEqual([tr[3], tr[4], tr[2], tr[5], tr[6]]);
  await k(page, 'q-up-' + u).click();
  await k(page, 'q-up-' + u).click();
  await expect.poll(items).toEqual([tr[2], tr[3], tr[4], tr[5], tr[6]]);
  await expect(k(page, 'q-up-' + u)).toBeDisabled();
  await expect(k(page, 'q-dn-' + u)).toBeFocused();
  // Removed.
  await k(page, 'q-rm-' + u).click();
  await expect.poll(items).toEqual([tr[3], tr[4], tr[5], tr[6]]);
  await expect(toast(page)).toContainText(fill(AR.toasts.removed, { t: tr[2] }));
  // Dragged: the last one onto the first.
  await scene(page, '.mu-queue .mu-q').last().dragTo(scene(page, '.mu-queue .mu-q').first());
  await expect.poll(items).toEqual([tr[6], tr[3], tr[4], tr[5]]);
  // Cleared.
  await k(page, 'q-clear').click();
  await expect(scene(page, '.mu-side .mu-empty')).toContainText(AR.queue.empty[0]);
  await expect(k(page, 'q-clear')).toBeDisabled();
  await expect(k(page, 'next')).toBeDisabled();
  // The lyrics: the line being sung, then the next one as the song plays.
  await k(page, 'side-lyrics').click();
  await expect(k(page, 'ly')).toHaveAttribute('aria-pressed', 'true');
  const sung = scene(page, '.mu-ly-line[aria-current="true"]');
  await expect(sung).toHaveText(AR.lines[1][5]);
  await k(page, 'play').click();
  await expect(sung).toHaveText(AR.lines[1][6], { timeout: 6000 });
  await expect(scene(page, '.mu-ly-line[data-i="5"]')).toHaveAttribute('data-past', 'true');
  // A line takes the song to its time.
  await k(page, 'ly-10').click();
  await expect(sung).toHaveAttribute('data-i', '10');
  await expect(elapsed(page)).toHaveText(/^1:1[4-6]$/);
  await k(page, 'play').click();
  // A piece with no words says so.
  await k(page, 'sb-albums').click();
  await k(page, 'alb-al-2').click();
  await k(page, 'tr-200').dblclick();
  await expect(scene(page, '.mu-side .mu-empty')).toContainText(AR.words.bare[0]);
  expect(errors).toEqual([]);
});

test('the menu bar: View, Controls, Song, Edit and Help items toggle and do what they say; the mini player', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const item = (m, i) => k(page, `dv-item-${m}-${i}`);
  // View › Sidebar.
  await k(page, 'dv-menu-5').click();
  await expect(item(5, 0)).toHaveAttribute('aria-checked', 'true');
  await expect(item(5, 0)).toContainText(AR.menus.view[1]);
  await item(5, 0).click();
  await expect(scene(page, '.mu-sidebar')).toHaveCount(0);
  await k(page, 'dv-menu-5').click();
  await expect(item(5, 0)).toHaveAttribute('aria-checked', 'false');
  await item(5, 0).click();
  await expect(scene(page, '.mu-sidebar')).toBeVisible();
  // View › Lyrics and View › Playing Next.
  await k(page, 'dv-menu-5').click();
  await item(5, 2).click();
  await expect(scene(page, '.mu-side .mu-ly')).toBeVisible();
  await expect(k(page, 'ly')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'dv-menu-5').click();
  await expect(item(5, 2)).toHaveAttribute('aria-checked', 'true');
  await item(5, 3).click();
  await expect(scene(page, '.mu-side .mu-queue')).toBeVisible();
  await k(page, 'dv-menu-5').click();
  await expect(item(5, 2)).toHaveAttribute('aria-checked', 'false');
  await expect(item(5, 3)).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  // Controls › Shuffle and Controls › Repeat All.
  await k(page, 'dv-menu-6').click();
  await item(6, 0).click();
  await expect(k(page, 'shuffle')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'dv-menu-6').click();
  await expect(item(6, 0)).toHaveAttribute('aria-checked', 'true');
  await expect(item(6, 1)).toHaveAttribute('aria-checked', 'true');
  await item(6, 2).click();
  await expect(k(page, 'repeat')).toHaveAttribute('data-mode', 'all');
  await k(page, 'dv-menu-6').click();
  await expect(item(6, 1)).toHaveAttribute('aria-checked', 'false');
  await expect(item(6, 2)).toHaveAttribute('aria-checked', 'true');
  // Controls › Decrease Volume.
  await item(6, 5).click();
  await expect(k(page, 'vol')).toHaveValue('60');
  // Song › Play, then the item says Pause; Song › Love.
  await k(page, 'dv-menu-4').click();
  await expect(item(4, 0)).toContainText(AR.menus.song[1]);
  await item(4, 0).click();
  await expect(k(page, 'play')).toHaveAccessibleName(AR.player.pause);
  await k(page, 'dv-menu-4').click();
  await expect(item(4, 0)).toContainText(AR.menus.song[2]);
  await expect(item(4, 3)).toHaveAttribute('aria-checked', 'true');
  await item(4, 3).click();
  await expect(k(page, 'lcd-love')).toHaveAttribute('aria-pressed', 'false');
  // Song › Next.
  await k(page, 'dv-menu-4').click();
  await item(4, 1).click();
  await expect(title(page)).not.toHaveText(AR.albums[0].tracks[1]);
  // Edit › Find puts the cursor in the search field.
  await k(page, 'dv-menu-3').click();
  await item(3, 3).click();
  await expect(k(page, 'q')).toBeFocused();
  // Help › Keyboard Shortcuts: a dialog that Esc closes.
  await k(page, 'dv-menu-8').click();
  await item(8, 0).click();
  const dlg = scene(page, '[role="dialog"][aria-modal="true"]');
  await expect(dlg).toContainText(AR.dialogs.keys[0]);
  await expect(k(page, 'dlg-cancel')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dlg).toHaveCount(0);
  // View › Mini Player: a small window that plays; its key brings the full window back.
  await k(page, 'dv-menu-5').click();
  await item(5, 1).click();
  await expect(scene(page, '.mu-mini')).toBeVisible();
  await expect(scene(page, '.mu-sidebar')).toHaveCount(0);
  await expect(k(page, 'mi-play')).toHaveAccessibleName(AR.player.pause);
  await k(page, 'mi-play').click();
  await expect(k(page, 'mi-play')).toHaveAccessibleName(AR.player.play);
  await k(page, 'dv-menu-5').click();
  await expect(item(5, 1)).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await k(page, 'mi-full').click();
  await expect(scene(page, '.mu-mini')).toHaveCount(0);
  await expect(scene(page, '.mu-sidebar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the window: it goes to the dock and comes back from its key there, closes and reopens, in English; the media keys', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { height: 1100, lang: 'en' });
  await expect(scene(page, '.dv-dock')).toBeVisible();
  await expect(title(page)).toHaveText(EN.albums[0].tracks[1]);
  await expect(scene(page, '.mu-h1')).toHaveText(EN.nav.pages.listen);
  await expect(k(page, 'sb-listen')).toHaveText(EN.nav.pages.listen);
  await k(page, 'play').click();
  // Minimized: the window leaves, the dock's key bounces; the music goes on.
  await k(page, 'dv-light-min').click();
  await expect(scene(page, '.mu-win')).toHaveCount(0);
  const dockKey = scene(page, '.dv-dock-item[data-open="true"]');
  await expect(dockKey).toHaveAccessibleName(EN.app);
  await expect(dockKey).toHaveAttribute('data-bounce', 'true');
  await page.waitForTimeout(1200);
  await dockKey.click();
  await expect(scene(page, '.mu-win')).toBeVisible();
  await expect(k(page, 'play')).toHaveAccessibleName(EN.player.pause);
  await expect(elapsed(page)).not.toHaveText('0:41');
  // Window › Minimize, then the dock again; the red key closes it and the desktop's key reopens it.
  await k(page, 'dv-menu-7').click();
  await k(page, 'dv-item-7-0').click();
  await expect(scene(page, '.mu-win')).toHaveCount(0);
  await dockKey.click();
  await expect(scene(page, '.mu-win')).toBeVisible();
  await k(page, 'dv-light-close').click();
  await expect(scene(page, '.mu-win')).toHaveCount(0);
  await k(page, 'dv-reopen').click();
  await expect(scene(page, '.mu-win')).toBeVisible();
  // The keyboard's media keys.
  await k(page, 'play').focus();
  await page.keyboard.press('MediaPlayPause');
  await expect(k(page, 'play')).toHaveAccessibleName(EN.player.play);
  await page.keyboard.press('MediaTrackNext');
  await expect(title(page)).toHaveText(EN.albums[0].tracks[2]);
  await page.keyboard.press('MediaTrackPrevious');
  await expect(title(page)).toHaveText(EN.albums[0].tracks[1]);
  // English everywhere in the example (the menu bar too).
  await expect(k(page, 'dv-menu-4')).toHaveText(EN.menus.song[0]);
  const text = await page.evaluate(
    () => document.getElementById('preview').shadowRoot.querySelector('.scene').innerText
  );
  expect(text).not.toMatch(/[؀-ۿ]/);
  expect(errors).toEqual([]);
});

test('Listen Now, Browse and Radio: picks that play, rails that scroll sideways with the arrow keys, live radio, a podcast, the output', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'sb-listen').click();
  await expect(scene(page, '.mu-hero')).toHaveCount(3);
  await k(page, 'hero-play-1').click();
  await expect(title(page)).toHaveText(AR.albums[3].tracks[0]);
  await expect(scene(page, '[data-hscroll="recent"] .mu-card-title').first()).toHaveText(AR.albums[3].title);
  // The arrow keys move from card to card (towards the left in Arabic) and the rail follows.
  const rail = scene(page, '[data-hscroll="recent"]');
  await rail.locator('.mu-card-open').first().focus();
  for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowLeft');
  await expect(rail.locator('.mu-card-open').nth(7)).toBeFocused();
  await expect.poll(() => rail.evaluate((n) => Math.abs(n.scrollLeft))).toBeGreaterThan(0);
  await expect(k(page, 'rail-recent-prev')).toHaveAttribute('aria-disabled', 'false');
  await page.keyboard.press('Home');
  await expect(rail.locator('.mu-card-open').first()).toBeFocused();
  await expect.poll(() => rail.evaluate((n) => Math.abs(n.scrollLeft))).toBeLessThan(2);
  await expect(k(page, 'rail-recent-prev')).toHaveAttribute('aria-disabled', 'true');
  // The chevron scrolls it; the rail keeps its place when the example is drawn again.
  await k(page, 'rail-recent-next').click();
  await expect.poll(() => rail.evaluate((n) => Math.abs(n.scrollLeft))).toBeGreaterThan(50);
  const kept = await rail.evaluate((n) => n.scrollLeft);
  await k(page, 'play').click();
  await expect.poll(() => rail.evaluate((n) => n.scrollLeft)).toBe(kept);
  // Enter on a card opens it.
  await rail.locator('.mu-card-open').nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.mixes[1][0]);
  // Browse: a genre opens its page; a podcast is followed and its episode plays.
  await k(page, 'sb-browse').click();
  await k(page, 'genre-2').click();
  await expect(scene(page, '.mu-h1')).toHaveText(AR.genres[2]);
  await expect(scene(page, '.mu-grid .mu-card')).toHaveCount(1);
  await k(page, 'sb-browse').click();
  await k(page, 'pod-al-10').click();
  await expect(scene(page, '.mu-dtitle')).toHaveText(AR.albums[10].title);
  await expect(k(page, 'pod-follow')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'pod-follow').click();
  await expect(k(page, 'pod-follow')).toHaveAttribute('aria-pressed', 'false');
  await k(page, 'ep-1001').click();
  await expect(title(page)).toHaveText(AR.albums[10].tracks[1][0]);
  await expect(scene(page, '.mu-tb [data-mu="rm"]')).toHaveText('−38:45');
  // Radio: live, so no seeking and no next song; the time counts up.
  await k(page, 'sb-radio').click();
  await k(page, 'onair-play').click();
  await expect(title(page)).toHaveText(AR.stations[0][0]);
  await expect(k(page, 'seek')).toBeDisabled();
  await expect(k(page, 'next')).toBeDisabled();
  await expect(scene(page, '.mu-tb .mu-live')).toHaveText(AR.player.live);
  await expect(elapsed(page)).not.toHaveText('0:00', { timeout: 4000 });
  // The sound output: another device from the popover (keys), then the key shows it.
  await k(page, 'out-key').click();
  await expect(k(page, 'out-0')).toBeFocused();
  await expect(k(page, 'out-0')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(toast(page)).toContainText(fill(AR.toasts.output, { o: AR.player.outputs[1][0] }));
  await expect(k(page, 'out-key')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'out-key')).toBeFocused();
  // ⌘↓ lowers the volume.
  await page.keyboard.press('ControlOrMeta+ArrowDown');
  await expect(k(page, 'vol')).toHaveValue('60');
  expect(errors).toEqual([]);
});

test('at 375 px every page and every opened drawer, menu, sheet, panel and dialog fits, in both languages', async ({
  page
}) => {
  test.setTimeout(150000);
  const errors = watchErrors(page);
  await open(page, { width: 375, height: 800 });
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('music'));
    await expect(scene(page, '.mu-bottom')).toBeVisible();
    await expect(scene(page, '.mu-sidebar')).toBeHidden();
    await check(lang + ' listen now');
    await k(page, 'tb-menu').click();
    await expect(scene(page, '.mu-drawer')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'dr-plnew').click();
    await expect(k(page, 'pl-new-dr')).toBeFocused();
    await check(lang + ' new playlist in the drawer');
    await page.keyboard.press('Escape');
    await expect(k(page, 'dr-plnew')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(scene(page, '.mu-drawer')).toHaveCount(0);
    for (const p of ['listen', 'browse', 'radio', 'recent', 'albums', 'songs', 'artists']) {
      await k(page, 'tb-menu').click();
      await k(page, 'dr-' + p).click();
      await check(lang + ' ' + p);
    }
    await k(page, 'ar-artist-0').click();
    await check(lang + ' artist');
    await k(page, 'aa-al-0').click();
    await expect(scene(page, '.mu-dtitle')).toHaveText((lang === 'ar' ? AR : EN).albums[0].title);
    await check(lang + ' album');
    await k(page, 'tb-menu').click();
    await k(page, 'dr-pl-p1').click();
    await check(lang + ' playlist');
    await k(page, 'mr-0').click();
    await check(lang + ' song menu');
    await k(page, 'mm-add').click();
    await expect(k(page, 'ms-back')).toBeVisible();
    await check(lang + ' add to playlist');
    await k(page, 'ms-back').click();
    await page.keyboard.press('Escape');
    await k(page, 'pl-more').click();
    await k(page, 'mm-rename').click();
    await check(lang + ' rename');
    await page.keyboard.press('Escape');
    await k(page, 'pl-more').click();
    await k(page, 'mm-delete').click();
    await check(lang + ' delete question');
    await page.keyboard.press('Escape');
    await k(page, 'bp-open').click();
    await expect(scene(page, '.mu-np')).toBeVisible();
    await check(lang + ' now playing');
    await k(page, 'np-out').click();
    await check(lang + ' output');
    await page.keyboard.press('Escape');
    await k(page, 'np-qu').click();
    await expect(scene(page, '.mu-side .mu-queue')).toBeVisible();
    await check(lang + ' queue');
    await k(page, 'side-lyrics').click();
    await check(lang + ' lyrics');
    await k(page, 'side-close').click();
    await k(page, 'tb-search').click();
    await expect(k(page, 'q2')).toBeFocused();
    await check(lang + ' search');
    await page.keyboard.type(lang === 'ar' ? 'ري' : 're');
    await check(lang + ' search results');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
