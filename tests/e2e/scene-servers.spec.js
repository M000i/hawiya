// The operations console example works like a real one (owner's request, 2026-11-30: five examples per project
// type, «an experience close to 100%»; picker/scenes/servers.js): the live charts move on every refresh in place and
// the pause key stops them, a server restarts after a confirm and comes back healthy, the console answers its
// commands, incidents move between open, acknowledged and resolved with their counts, the log stream adds lines and
// pauses, the level chips filter, an alert threshold is checked, a deploy rolls back, the environment switch changes
// the figures, both languages work, and every opened state fits a phone's preview.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/servers.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.servers.text;
const AR = TEXT.ar;
const EN = TEXT.en;
const locale = require('../../picker/js/core/locale.js');

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
// Like a user: the dashboard project type shows its examples, then the key of this one.
async function open(page, lang) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  if (lang) await page.locator(`[data-preview-lang="${lang}"]`).click();
  await page.locator('#project-type').selectOption('dashboard');
  await page.locator('[data-preview-scene="servers"]').click();
  await expect(scene(page).locator('.sv-app')).toBeVisible();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const toast = (page) => scene(page).locator('.sv-toast');
const rows = (page) => scene(page).locator('.sv-table tbody tr');
const fill = (s, x) => s.replace('{x}', x);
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

test('overview: the live charts move in place on every refresh and the pause key stops them; range, refresh, region and the uptime days', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const banner = scene(page).locator('.sv-banner');
  await expect(banner).toHaveAttribute('data-tone', 'down');
  await expect(banner).toContainText(AR.overview.banner.down[0]);
  await expect(banner).toContainText(AR.services[2]);
  // The line moves while the scene stays the same drawing (only the path changes).
  await scene(page)
    .locator('.sv-app')
    .evaluate((n) => (n.dataset.seen = 'yes'));
  const cpu = scene(page).locator('.sv-plot[data-metric="cpu"] .sv-line');
  const p95 = scene(page).locator('.sv-plot[data-metric="p95"] .sv-line');
  const first = await cpu.getAttribute('d');
  const firstP95 = await p95.getAttribute('d');
  const clock = await scene(page).locator('.sv-top p bdi').textContent();
  await expect.poll(() => cpu.getAttribute('d'), { timeout: 7000 }).not.toBe(first);
  expect(await p95.getAttribute('d')).not.toBe(firstP95);
  expect(await scene(page).locator('.sv-top p bdi').textContent()).not.toBe(clock);
  await expect(scene(page).locator('.sv-app')).toHaveAttribute('data-seen', 'yes');
  await expect(scene(page).locator('.sv-plot[data-metric="cpu"]')).toHaveAccessibleName(
    new RegExp('^' + AR.overview.charts[0][0])
  );
  // Pause: nothing moves any more; resume: it moves again.
  await k(page, 'pause').click();
  await expect(k(page, 'pause')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'pause')).toContainText(AR.overview.resume);
  await expect(scene(page).locator('.sv-live')).toHaveAttribute('data-on', 'false');
  const held = await cpu.getAttribute('d');
  await page.waitForTimeout(2600);
  expect(await cpu.getAttribute('d')).toBe(held);
  await k(page, 'pause').click();
  await expect(scene(page).locator('.sv-live')).toHaveAttribute('data-on', 'true');
  await expect.poll(() => cpu.getAttribute('d'), { timeout: 7000 }).not.toBe(held);
  // The time range redraws the charts with their own axis.
  const before = await cpu.getAttribute('d');
  await k(page, 'range').selectOption('3');
  await expect(scene(page).locator('.sv-plot[data-metric="cpu"] .sv-xaxis span').first()).toHaveText(
    AR.overview.since[3]
  );
  expect(await cpu.getAttribute('d')).not.toBe(before);
  // No auto refresh: the pause key has nothing to pause and the header says so.
  await k(page, 'refresh').selectOption('0');
  await expect(k(page, 'pause')).toBeDisabled();
  await expect(scene(page).locator('.sv-live')).toContainText(AR.ui.paused);
  await k(page, 'refresh').selectOption('1');
  // A region: its servers and its share.
  await k(page, 'region').selectOption('1');
  await expect(scene(page).locator('.sv-stat').nth(3)).toContainText('7');
  await expect(scene(page).locator('.sv-plot[data-metric="cpu"]').locator('..')).toContainText(AR.regions[1]);
  await k(page, 'region').selectOption('0');
  // The uptime days: under the pointer, and with the arrow keys (a slider over 90 days).
  const bar = k(page, 'up-2');
  await expect(bar).toHaveAttribute('role', 'slider');
  await bar.locator('span').nth(40).hover();
  const tip = bar.locator('xpath=..').locator('.sv-tip');
  await expect(tip).toHaveAttribute('data-show', 'true');
  await expect(tip).toContainText('·');
  await bar.focus();
  await expect(bar).toHaveAttribute('aria-valuenow', '90');
  await page.keyboard.press('ArrowRight');
  await expect(bar).toHaveAttribute('aria-valuenow', '89');
  await page.keyboard.press('End');
  await expect(bar).toHaveAttribute('aria-valuenow', '90');
  // The last day, 30 November 2026, as the identity's calendar writes it: Gregorian, then Hijri with the classic locale.
  const last = (numerals, calendar) =>
    locale.date(new Date(2026, 10, 30), 'ar', numerals, calendar, { day: 'numeric', month: 'short' });
  await expect(bar).toHaveAttribute('aria-valuetext', new RegExp('^' + last('latn', 'gregory') + ' · '));
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(k(page, 'up-2')).toHaveAttribute(
    'aria-valuetext',
    new RegExp('^' + last('arab', 'islamic-umalqura') + ' · ')
  );
  expect(errors).toEqual([]);
});

test('servers: search, status filter, sorting; a down server restarts after a confirm and comes back healthy; the console answers', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-servers').click();
  await expect(scene(page).locator('.sv-top h2')).toHaveText(AR.pages.servers);
  await expect(rows(page)).toHaveCount(12);
  await k(page, 'srv-q').click();
  await page.keyboard.type('db');
  await expect(rows(page)).toHaveCount(2);
  await expect(k(page, 'srv-q')).toBeFocused();
  await k(page, 'srv-q').fill('');
  await expect(k(page, 'sst-2')).toContainText('3');
  await k(page, 'sst-2').click();
  await expect(rows(page)).toHaveCount(3);
  await k(page, 'sst-0').click();
  // Sorting by CPU: the busiest first, then the other way.
  await k(page, 'sort-cpu').click();
  const cpus = () =>
    rows(page).evaluateAll((list) =>
      list.map((r) => {
        const t = r.querySelectorAll('td')[2].textContent.replace(/[^0-9]/g, '');
        return t ? Number(t) : -1;
      })
    );
  let c = await cpus();
  expect(c).toEqual([...c].sort((a, b) => b - a));
  await k(page, 'sort-cpu').click();
  c = await cpus();
  expect(c).toEqual([...c].sort((a, b) => a - b));
  await k(page, 'sort-name').click();
  // A down server: no console, and a restart that asks first.
  await k(page, 'srv-pay-prod-01').click();
  const panel = scene(page).locator('.sv-side');
  await expect(panel).toHaveAttribute('role', 'dialog');
  await expect(k(page, 'panel-close')).toBeFocused();
  const state = panel.locator('.sv-side-bar .sv-pill');
  await expect(state).toHaveText(AR.srv.down);
  await expect(k(page, 'srv-console')).toHaveAttribute('aria-disabled', 'true');
  await k(page, 'srv-restart').click();
  const confirm = scene(page).locator('[role="alertdialog"]');
  await expect(confirm).toBeVisible();
  await expect(confirm).toContainText('pay-prod-01');
  await expect(k(page, 'restart-no')).toBeFocused();
  await k(page, 'restart-yes').click();
  await expect(confirm).toHaveCount(0);
  await expect(state).toHaveText(AR.srv.restarting);
  await expect(panel.locator('.sv-progress')).toBeVisible();
  await expect(k(page, 'srv-restart')).toHaveAttribute('aria-busy', 'true');
  await expect(state).toHaveText(AR.srv.ok, { timeout: 6000 });
  await expect(toast(page)).toContainText('pay-prod-01');
  await expect(k(page, 'srv-console')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(panel.locator('.sv-table tbody tr').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(k(page, 'srv-pay-prod-01')).toBeFocused();
  await expect(k(page, 'sst-1')).toContainText('9');
  // The console of a healthy server.
  await k(page, 'srv-api-prod-01').click();
  await k(page, 'srv-console').click();
  const term = scene(page).locator('.sv-term');
  const out = term.locator('.sv-term-out');
  await expect(term).toHaveAttribute('role', 'dialog');
  await expect(k(page, 'term-in')).toBeFocused();
  await page.keyboard.type('help');
  await page.keyboard.press('Enter');
  await expect(out).toContainText('uptime');
  await expect(out).toContainText(AR.term.cmds[2][1]);
  await expect(k(page, 'term-in')).toBeFocused();
  await page.keyboard.type('uptime');
  await page.keyboard.press('Enter');
  await expect(out).toContainText('load average');
  await page.keyboard.type('df');
  await page.keyboard.press('Enter');
  await expect(out).toContainText('/dev/nvme0n1p1');
  await page.keyboard.type('reboot');
  await page.keyboard.press('Enter');
  await expect(out.locator('p[data-kind="err"]')).toContainText('reboot');
  await page.keyboard.type('clear');
  await page.keyboard.press('Enter');
  await expect(out.locator('p')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(term).toHaveCount(0);
  await expect(k(page, 'srv-console')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('incidents: acknowledge and resolve move an incident and its counts; an update is checked and posted; assign; the status page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-incidents').click();
  await expect(k(page, 'itab-0')).toContainText('2');
  await expect(k(page, 'itab-1')).toContainText('1');
  await expect(k(page, 'itab-2')).toContainText('2');
  await expect(k(page, 'nav-incidents').locator('.sv-count')).toHaveText('2');
  const detail = scene(page).locator('.sv-detail');
  await expect(detail.locator('h3')).toHaveText(AR.incidents.titles[0]);
  await expect(detail.locator('.sv-sev')).toContainText('SEV1');
  await k(page, 'inc-ack').click();
  await expect(k(page, 'itab-0')).toContainText('1');
  await expect(k(page, 'itab-1')).toContainText('2');
  await expect(k(page, 'itab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(toast(page)).toContainText('INC-2041');
  await expect(k(page, 'inc-resolve')).toBeFocused();
  await expect(detail.locator('.sv-steps > li').first()).toContainText(AR.incidents.events.acked);
  // An empty update is refused; a written one goes to the timeline.
  await k(page, 'inc-post').click();
  await expect(k(page, 'inc-text')).toHaveAttribute('aria-invalid', 'true');
  await expect(detail.locator('.sv-error')).toHaveText(AR.incidents.required);
  await k(page, 'inc-text').fill('أعدنا تشغيل خادم الدفع، والعمليات تعود تدريجيًا.');
  await k(page, 'inc-phase').selectOption('2');
  await k(page, 'inc-post').click();
  await expect(detail.locator('.sv-steps > li').first()).toContainText('أعدنا تشغيل خادم الدفع');
  await expect(detail.locator('.sv-steps > li').first()).toContainText(AR.incidents.phases[2]);
  await expect(k(page, 'inc-text')).toHaveValue('');
  // Another on-call.
  await k(page, 'inc-who').selectOption('2');
  await k(page, 'inc-assign').click();
  await expect(toast(page)).toContainText(AR.people[2][0]);
  await expect(detail.locator('.sv-facts')).toContainText(AR.people[2][0]);
  // The status page shows the update as customers see it.
  await k(page, 'status-page').click();
  const sp = scene(page).locator('.sv-modal[role="dialog"]');
  await expect(sp).toContainText(AR.statusPage.issues);
  await expect(sp).toContainText('أعدنا تشغيل خادم الدفع');
  await page.keyboard.press('Escape');
  await expect(sp).toHaveCount(0);
  await expect(k(page, 'status-page')).toBeFocused();
  // Resolve: the incident leaves for the third tab, and Payments works again.
  await k(page, 'inc-resolve').click();
  await expect(k(page, 'itab-1')).toContainText('1');
  await expect(k(page, 'itab-2')).toContainText('3');
  await expect(k(page, 'itab-2')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'inc-reopen')).toBeFocused();
  await k(page, 'nav-overview').click();
  await expect(scene(page).locator('.sv-banner')).toHaveAttribute('data-tone', 'degraded');
  await expect(scene(page).locator('.sv-svc').nth(2).locator('.sv-state')).toHaveText(AR.svc.ok);
  await expect(scene(page).locator('.sv-feed li').first()).toContainText('INC-2041');
  expect(errors).toEqual([]);
});

test('logs: the stream adds lines and pauses; level chips, search marks, wrapped lines, a line opens its details', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-logs').click();
  const lines = scene(page).locator('.sv-logline');
  const newest = () => lines.first().getAttribute('data-n');
  const n0 = await newest();
  await expect.poll(newest, { timeout: 5000 }).not.toBe(n0);
  await k(page, 'tail').click();
  await expect(k(page, 'tail')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'tail')).toContainText(AR.logs.resume);
  const n1 = await newest();
  await page.waitForTimeout(1600);
  expect(await newest()).toBe(n1);
  // Level chips.
  await k(page, 'lvl-0').click();
  await expect(k(page, 'lvl-0')).toHaveAttribute('aria-pressed', 'false');
  await expect(scene(page).locator('.sv-logline[data-level="info"]')).toHaveCount(0);
  await k(page, 'lvl-1').click();
  const levels = await lines.evaluateAll((l) => [...new Set(l.map((n) => n.getAttribute('data-level')))]);
  expect(levels).toEqual(['error']);
  await k(page, 'lvl-0').click();
  await k(page, 'lvl-1').click();
  // The search keeps the lines that have it, and marks it.
  await k(page, 'log-q').fill('payments');
  expect(await lines.count()).toBeGreaterThan(0);
  const texts = await lines.allTextContents();
  expect(texts.every((t) => t.toLowerCase().includes('payments'))).toBe(true);
  expect(await scene(page).locator('.sv-logline mark').count()).toBeGreaterThan(0);
  await expect(scene(page).locator('.sv-count-line')).toContainText(String(texts.length));
  // Wrapped lines.
  await k(page, 'wrap').click();
  await expect(k(page, 'wrap')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page).locator('.sv-logbox')).toHaveAttribute('data-wrap', 'true');
  // A line's details, and «only this service».
  await lines.first().click();
  const panel = scene(page).locator('.sv-side');
  await expect(panel.locator('h3')).toHaveText(AR.logs.detail);
  await expect(panel.locator('.sv-code')).toContainText('trace_id');
  await k(page, 'line-only').click();
  await expect(panel).toHaveCount(0);
  await expect(k(page, 'log-svc')).not.toHaveValue('0');
  // Resume.
  await k(page, 'log-q').fill('');
  await k(page, 'log-svc').selectOption('0');
  await k(page, 'tail').click();
  const n2 = await newest();
  await expect.poll(newest, { timeout: 5000 }).not.toBe(n2);
  expect(errors).toEqual([]);
});

test('alerts: a threshold is edited in place and checked, the chart draws it; switches, a channel test; a deploy rolls back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-alerts').click();
  // The on-call texts' number is written as the identity's locale says.
  await expect(scene(page).locator('.sv-channel .hw-tel')).toHaveText(locale.phone('0550102030', 'ar', 'latn', 'intl'));
  await k(page, 'limit-0').click();
  await expect(k(page, 'limit-in')).toBeFocused();
  await k(page, 'limit-in').fill('150');
  await page.keyboard.press('Enter');
  await expect(k(page, 'limit-in')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page).locator('.sv-cond .sv-error')).toHaveText(
    AR.alerts.range.replace('{x}', '1').replace('{y}', '100')
  );
  await k(page, 'limit-in').fill('٧٠');
  await page.keyboard.press('Enter');
  await expect(k(page, 'limit-in')).toHaveCount(0);
  await expect(k(page, 'limit-0')).toContainText('70');
  await expect(k(page, 'limit-0')).toBeFocused();
  await expect(toast(page)).toContainText('70');
  // Esc leaves an edit as it was.
  await k(page, 'limit-2').click();
  await k(page, 'limit-in').fill('9');
  await page.keyboard.press('Escape');
  await expect(k(page, 'limit-in')).toHaveCount(0);
  await expect(k(page, 'limit-2')).toContainText('500');
  // A rule switch, a channel switch and its test.
  await expect(k(page, 'rule-4')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'rule-4').click();
  await expect(k(page, 'rule-4')).toHaveAttribute('aria-checked', 'true');
  await expect(toast(page)).toContainText(AR.alerts.names[4]);
  await expect(k(page, 'ch-test-3')).toHaveAttribute('aria-disabled', 'true');
  await k(page, 'ch-3').click();
  await k(page, 'ch-test-3').click();
  await expect(toast(page)).toContainText('hooks.example.com/ops');
  // The CPU chart draws the new line.
  await k(page, 'nav-overview').click();
  await expect(scene(page).locator('.sv-plot[data-metric="cpu"] .sv-limit-tag')).toContainText('70');
  // Deploys: roll back the API gateway to its version before.
  await k(page, 'nav-deploys').click();
  await expect(rows(page)).toHaveCount(7);
  await expect(rows(page).first()).toContainText(AR.deploys.current);
  await k(page, 'rollback-d2').click();
  const confirm = scene(page).locator('[role="alertdialog"]');
  await expect(confirm).toContainText('v2.14.2');
  await expect(confirm).toContainText('v2.14.3');
  await expect(k(page, 'rb-no')).toBeFocused();
  await k(page, 'rb-yes').click();
  await expect(confirm).toHaveCount(0);
  await expect(rows(page)).toHaveCount(8);
  await expect(rows(page).first()).toContainText('v2.14.2');
  await expect(rows(page).first().locator('.sv-pill')).toHaveText(AR.deploys.status.running);
  await expect(rows(page).first().locator('.sv-pill')).toHaveText(AR.deploys.status.ok, { timeout: 5000 });
  await expect(rows(page).first()).toContainText(AR.deploys.current);
  await expect(toast(page)).toContainText('v2.14.2');
  await expect(rows(page).nth(1).locator('.sv-pill')).toHaveText(AR.deploys.status.rolled);
  expect(errors).toEqual([]);
});

test('the environment switch changes servers, incidents and figures; the header menus; what was done survives a language switch (English)', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await expect(scene(page).locator('.sv-top h2')).toHaveText(EN.pages.overview);
  await expect(scene(page).locator('.sv-stat').nth(3)).toContainText(fill(EN.overview.stats[3][1], '12'));
  const rps = scene(page).locator('.sv-plot[data-metric="rps"]').locator('..').locator('.sv-value strong');
  const prodRps = Number((await rps.textContent()).replace(/,/g, ''));
  await k(page, 'env-1').click();
  await expect(k(page, 'env-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(toast(page)).toContainText(fill(EN.toasts.env, EN.envNames[1]));
  await expect(scene(page).locator('.sv-stat').nth(3)).toContainText(fill(EN.overview.stats[3][1], '5'));
  await expect(scene(page).locator('.sv-banner')).toHaveAttribute('data-tone', 'degraded');
  expect(Number((await rps.textContent()).replace(/,/g, ''))).toBeLessThan(prodRps / 10);
  await k(page, 'nav-servers').click();
  await expect(rows(page)).toHaveCount(5);
  await expect(rows(page).first()).toContainText('stg');
  await k(page, 'nav-incidents').click();
  await expect(k(page, 'itab-0')).toContainText('1');
  await expect(scene(page).locator('.sv-detail h3')).toHaveText(EN.incidents.titles[5]);
  await k(page, 'env-0').click();
  await expect(k(page, 'itab-0')).toContainText('2');
  // Notifications: read, and one leads to its server.
  await expect(k(page, 'pop-notes')).toContainText('3');
  await k(page, 'pop-notes').click();
  await expect(k(page, 'pop-notes')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'mark-read').click();
  await expect(scene(page).locator('.sv-badge')).toHaveCount(0);
  await k(page, 'note-1').click();
  await expect(scene(page).locator('.sv-side-bar h3')).toHaveText('api-prod-03');
  await expect(k(page, 'nav-servers')).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  // A click outside closes the account menu; signing out and back.
  await k(page, 'pop-me').click();
  await expect(scene(page).locator('.sv-pop[role="menu"]')).toBeVisible();
  await scene(page).locator('.sv-top h2').click();
  await expect(scene(page).locator('.sv-pop[role="menu"]')).toHaveCount(0);
  await k(page, 'pop-me').click();
  await k(page, 'me-out').click();
  await expect(scene(page).locator('.sv-out h2')).toHaveText(EN.ui.out[0]);
  await k(page, 'sign-in').click();
  await expect(toast(page)).toContainText(EN.toasts.welcome);
  // A new identity, then Arabic: the same page.
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'nav-servers')).toHaveAttribute('aria-current', 'page');
  await page.locator('[data-preview-lang="ar"]').click();
  await expect(scene(page).locator('.sv-top h2')).toHaveText(AR.pages.servers);
  await expect(scene(page).locator('.scene')).toHaveAttribute('dir', 'rtl');
  expect(errors).toEqual([]);
});

test('at 375 px every page and every opened panel, dialog, console and menu fits, in both languages', async ({
  page
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  const to = async (p) => {
    await k(page, 'menu').click();
    await k(page, 'drawer-' + p).click();
  };
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('servers'));
    await check(lang + ' overview');
    await k(page, 'pop-notes').click();
    await check(lang + ' notifications');
    await k(page, 'pop-notes').click();
    await k(page, 'pop-me').click();
    await check(lang + ' account');
    await k(page, 'pop-me').click();
    await k(page, 'menu').click();
    await expect(scene(page).locator('.sv-drawer')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'drawer-servers').click();
    await check(lang + ' servers');
    await k(page, 'srv-pay-prod-01').click();
    await check(lang + ' server panel');
    await k(page, 'srv-restart').click();
    await check(lang + ' restart confirm');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'srv-api-prod-01').click();
    await k(page, 'srv-console').click();
    await page.keyboard.type('help');
    await page.keyboard.press('Enter');
    await page.keyboard.type('df');
    await page.keyboard.press('Enter');
    await check(lang + ' console');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'srv-q').fill('zzz');
    await check(lang + ' servers, none');
    await k(page, 'clear-q').click();
    await to('incidents');
    await check(lang + ' incidents');
    await k(page, 'inc-post').click();
    await check(lang + ' update with an error');
    await k(page, 'status-page').click();
    await check(lang + ' status page');
    await page.keyboard.press('Escape');
    await to('logs');
    await check(lang + ' logs');
    await k(page, 'wrap').click();
    await check(lang + ' logs wrapped');
    await scene(page).locator('.sv-logline').first().click();
    await check(lang + ' log line');
    await page.keyboard.press('Escape');
    await to('alerts');
    await check(lang + ' alerts');
    await k(page, 'limit-2').click();
    await k(page, 'limit-in').fill('x');
    await page.keyboard.press('Enter');
    await check(lang + ' threshold error');
    await page.keyboard.press('Escape');
    await to('deploys');
    await check(lang + ' deploys');
    await k(page, 'rollback-d2').click();
    await check(lang + ' rollback confirm');
    await page.keyboard.press('Escape');
    await k(page, 'env-1').click();
    await check(lang + ' staging');
    await k(page, 'pop-me').click();
    await k(page, 'me-out').click();
    await check(lang + ' signed out');
    await k(page, 'sign-in').click();
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
