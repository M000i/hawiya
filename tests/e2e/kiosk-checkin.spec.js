// The clinic's self check-in kiosk (catalog plan, phase 7, batch 2; picker/scenes/kiosk-checkin.js): an appointment
// checked in on the number pad and paid by card at the reader, a walk-in's ticket for a service, and the
// accessibility mode that moves the content down and back.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function open(page, name = 'kiosk-checkin', lang = 'ar', width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('pos-kiosk');
  await page.locator(`[data-preview-scene="${name}"]`).click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  await expect(scene(page, '.ps-screen')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`).first();

async function type(page, digits) {
  for (const d of digits) await k(page, `kc-pad-${d}`).click();
}

test('kiosk-checkin: an appointment is checked in on the number pad, paid by card, and the ticket is printed', async ({
  page
}) => {
  await open(page, 'kiosk-checkin', 'en');
  // The welcome screen: the main choice is the identity's key.
  await expect(k(page, 'kc-appt')).toHaveClass(/hw-btn/);
  await expect(scene(page, '.kc-now')).toContainText('23');
  await k(page, 'kc-appt').click();

  // Too short: a clear error, and nothing is looked up.
  await type(page, '0501');
  await expect(scene(page, '.kc-field-v')).toHaveText('050 1');
  await expect(scene(page, '.kc-field-kind')).toHaveText('Mobile number');
  await k(page, 'kc-find').click();
  await expect(scene(page, '.kc-err')).toHaveText('The number is too short: enter all 10 digits.');
  await expect(k(page, 'kc-field')).toHaveClass(/kc-field--err/);

  // The full number, grouped as it is read; typing clears the error.
  await type(page, '234567');
  await expect(scene(page, '.kc-field-v')).toHaveText('050 123 4567');
  await expect(scene(page, '.kc-err')).toBeHidden();
  await k(page, 'kc-find').click();
  await expect(scene(page, '.kc-spin')).toBeVisible();

  // The appointment's card, then the copay by card at the reader.
  await expect(scene(page, '.kc-appt')).toContainText('Dr. Abdullah Alshehri');
  await expect(scene(page, '.kc-appt')).toContainText('Floor 2 · Room 214');
  await k(page, 'kc-confirm').click();
  await expect(k(page, 'kc-method-card')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'kc-paygo').click();
  await expect(scene(page, '.dv-reader')).toHaveClass(/dv-reader--wait/);
  await expect(scene(page, '.dv-reader-text')).toContainText('Present card');

  // Approved: the ticket comes out of the printer and the screen gives the number, the people ahead and the wait.
  await expect(scene(page, '.dv-reader')).toHaveClass(/dv-reader--ok/);
  await expect(scene(page, '.dv-reader-text')).toHaveText('Approved');
  await expect(scene(page, '.kc-h')).toHaveText('You are checked in');
  await expect(scene(page, '.dv-ticket .ps-ticket-big')).toContainText('A-112');
  await expect(scene(page, '.dv-ticket .ps-ticket-sub')).toHaveText('Room 214 · Floor 2');
  await expect(scene(page, '.kc-facts')).toContainText('3');
  await expect(scene(page, '.kc-facts')).toContainText('About 12 min');
  await expect(scene(page, '.kc-notes')).toContainText('Copay paid by card');

  // Done: back to the welcome screen, what was entered cleared.
  await k(page, 'kc-finish').click();
  await expect(k(page, 'kc-appt')).toBeVisible();
  await expect(scene(page, '.dv-ticket')).toHaveCount(0);
  await k(page, 'kc-appt').click();
  await expect(scene(page, '.kc-field-v')).toHaveClass(/kc-field-v--empty/);
});

test('kiosk-checkin: a walk-in picks a service and a way to pay, and gets a ticket; radiology is closed', async ({
  page
}) => {
  await open(page, 'kiosk-checkin', 'ar');
  await k(page, 'kc-walk').click();
  await expect(k(page, 'kc-svc-xray')).toBeDisabled();
  await expect(k(page, 'kc-svc-xray')).toContainText('مغلقة الآن');
  await k(page, 'kc-svc-dent').click();
  // No way to pay chosen yet: the key waits for one.
  await expect(k(page, 'kc-getno')).toBeDisabled();
  await k(page, 'kc-cover-self').click();
  await expect(k(page, 'kc-cover-self')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'kc-getno').click();
  await expect(scene(page, '.kc-h')).toHaveText('رقمك جاهز');
  await expect(scene(page, '.dv-ticket .ps-ticket-title')).toHaveText('الأسنان');
  await expect(scene(page, '.dv-ticket .ps-ticket-big')).toContainText('D-');
  await expect(scene(page, '.kc-notes')).toContainText('ادفع عند الاستقبال');
});

test('kiosk-checkin: the accessibility key moves the content down and back, on every screen', async ({ page }) => {
  await open(page, 'kiosk-checkin', 'en');
  const screen = scene(page, '.ps-screen');
  await expect(screen).not.toHaveClass(/kc-access/);
  await k(page, 'kc-access').click();
  await expect(screen).toHaveClass(/kc-access/);
  await expect(k(page, 'kc-access')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.kc-reach')).toBeVisible();
  // The choices sit in the lower part of the screen, and the text is larger.
  const low = await page.evaluate(() => {
    const r = document.getElementById('preview').shadowRoot;
    const s = r.querySelector('.ps-screen').getBoundingClientRect();
    const b = r.querySelector('[data-k="kc-appt"]').getBoundingClientRect();
    return (b.top - s.top) / s.height;
  });
  expect(low).toBeGreaterThan(0.45);
  expect(await screen.evaluate((n) => parseFloat(getComputedStyle(n).fontSize))).toBe(24);
  // It stays on through the steps, and a second press undoes it.
  await k(page, 'kc-appt').click();
  await expect(screen).toHaveClass(/kc-access/);
  await k(page, 'kc-access').click();
  await expect(screen).not.toHaveClass(/kc-access/);
  await expect(k(page, 'kc-access')).toHaveAttribute('aria-pressed', 'false');
  expect(await screen.evaluate((n) => parseFloat(getComputedStyle(n).fontSize))).toBe(20);
});
