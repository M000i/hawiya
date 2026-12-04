'use strict';
// The first 37 reviewed templates (tasks 1.x to 2.x) and the two identities made from them. Tests whose expected
// values were computed by hand on that library (autofill, match) run on it, so the hand computations stay true now
// that the library holds about 280 templates (task 3.14).
const FIRST = {
  colors: ['palette-blue', 'palette-teal', 'palette-rose'],
  modes: ['modes-system', 'modes-light-first', 'modes-dark-first'],
  fonts: [
    'pair-plex-arabic-plex-sans',
    'pair-noto-sans-arabic-noto-sans',
    'pair-cairo',
    'font-noto-kufi-arabic',
    'font-inter'
  ],
  'type-scale': ['scale-minor-third', 'scale-major-third', 'scale-perfect-fourth'],
  radius: ['radius-sharp', 'radius-medium', 'radius-round'],
  shadows: ['shadow-flat', 'shadow-soft', 'shadow-deep'],
  icons: [
    'icons-lucide-outline',
    'icons-lucide-light',
    'icons-phosphor-regular',
    'icons-phosphor-bold',
    'icons-tabler-outline'
  ],
  buttons: ['button-solid', 'button-outline', 'button-soft'],
  cards: ['card-bordered', 'card-elevated', 'card-filled'],
  spacing: ['spacing-compact', 'spacing-comfortable', 'spacing-airy'],
  direction: ['direction-rtl', 'direction-ltr', 'direction-both'],
  // Elements added later (add-ons): the default and the two identities' own templates (motion: every level, as the
  // guided question offers each). They do not vote in the matching (match.js ADDONS), so the hand computations stay
  // true.
  status: ['status-classic', 'status-soft'],
  motion: ['motion-none', 'motion-subtle', 'motion-medium', 'motion-strong'],
  inputs: ['input-outline', 'input-soft'],
  alerts: ['alert-edge', 'alert-floating'],
  // Every locale template: older choices take the one that holds their numerals and calendar (resolve.js, Locale).
  locale: ['locale-sa-modern', 'locale-sa-official', 'locale-sa-classic', 'locale-gulf', 'locale-arab'],
  // The account screens: the default (both identities' own) and one with other parts.
  account: ['account-card', 'account-phone'],
  // The charts elements: each default and the two identities' own templates.
  'chart-colors': ['chart-brand', 'chart-calm'],
  charts: ['charts-clean', 'charts-soft'],
  kpi: ['kpi-plain', 'kpi-edge', 'kpi-soft'],
  // The website elements: each default and the two identities' own templates.
  header: ['header-classic', 'header-floating'],
  footer: ['footer-columns', 'footer-newsletter'],
  'site-extras': ['extras-simple', 'extras-company'],
  // The first screen and the ready sections: each default and warm-friendly's own templates.
  hero: ['hero-split', 'hero-centered'],
  sections: ['sections-simple', 'sections-warm'],
  // The store and payment: the default and warm-friendly's own template.
  commerce: ['commerce-classic', 'commerce-saudi'],
  // The app shell, the app icon and the app flows: the defaults and warm-friendly's own templates.
  'mobile-shell': ['shell-ios'],
  'app-icon': ['icon-gradient', 'icon-glyph'],
  'app-flows': ['flows-standard', 'flows-quick'],
  // The web app shell and data tables: the defaults and warm-friendly's own templates.
  'web-shell': ['webshell-calm', 'webshell-simple'],
  'data-table': ['table-lined', 'table-cards'],
  // The desktop app shell: the default (both identities' own) and the Windows look, for the tests that choose it.
  'desktop-shell': ['deskshell-mac', 'deskshell-windows'],
  // The browser extension's look and pages: the defaults, one more look for the tests, and warm-friendly's pages.
  'ext-shell': ['extshell-standard', 'extshell-compact'],
  'ext-pages': ['extpages-medium', 'extpages-full']
};
const FIRST_IDENTITIES = ['calm-corporate', 'warm-friendly'];

// data (build.select(...).data) cut down to the first library, in its own file order.
function firstLibrary(data) {
  const templates = {};
  for (const [e, ids] of Object.entries(FIRST)) {
    templates[e] = data.templates[e].filter((t) => ids.includes(t.id));
    if (templates[e].length !== ids.length) throw new Error(`${e}: a template of the first library is missing`);
  }
  const identities = data.identities.filter((i) => FIRST_IDENTITIES.includes(i.id));
  // Each of the two identities must still be complete in the cut library (an element added later included).
  for (const i of identities)
    for (const [e, id] of Object.entries(i.templates))
      if (!(templates[e] || []).some((t) => t.id === id))
        throw new Error(`${i.id}: ${e} "${id}" is not in the first library`);
  return { ...data, templates, identities };
}

module.exports = { FIRST, firstLibrary };

// A copy of the picker page whose data is the first library (made once per test process), for the browser tests
// written on it: returns the file:// address of its index.html. The page code is the real one.
let firstPage = null;
function firstPickerPage() {
  if (firstPage) return firstPage;
  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const { pathToFileURL } = require('url');
  const build = require('../../tools/build.js');
  const ROOT = path.join(__dirname, '..', '..');
  const data = build.select(build.load(path.join(ROOT, 'library'))).data;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-first-'));
  fs.cpSync(path.join(ROOT, 'picker'), dir, { recursive: true });
  for (const [name, text] of Object.entries(build.render(firstLibrary(data))))
    fs.writeFileSync(path.join(dir, 'data', name), text);
  process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
  firstPage = pathToFileURL(path.join(dir, 'index.html')).href;
  return firstPage;
}

module.exports.firstPickerPage = firstPickerPage;
