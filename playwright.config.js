// Browser tests of the page (tests/e2e/). Run: npm run test:e2e
// Uses the Chrome already installed on this machine (channel "chrome"), so no browser is downloaded.
// Set HAWIYA_PW_CHANNEL=chromium to use Playwright's own Chromium (after `npx playwright install chromium`).
// Set HAWIYA_PW_BROWSER=webkit for Safari's engine (after `npx playwright install webkit`, or with HAWIYA_PW_PATH, the
// path of one that is on the machine). Some tests ask Chrome's own tools, or read a date or a font's name as Chrome
// writes it, so not all of them pass there; safari.spec.js does.
'use strict';
const { defineConfig } = require('@playwright/test');

const channel = process.env.HAWIYA_PW_CHANNEL || 'chrome';
const browser = process.env.HAWIYA_PW_BROWSER || 'chromium';

module.exports = defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    browserName: browser,
    channel: browser !== 'chromium' || channel === 'chromium' ? undefined : channel,
    launchOptions: process.env.HAWIYA_PW_PATH ? { executablePath: process.env.HAWIYA_PW_PATH } : {},
    headless: true
  }
});
