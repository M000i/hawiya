/*
 * From choices to a complete identity (task 2.4, R-070/R-091).
 * Browser: window.Hawiya.resolve (load color.js, contrast.js, ramp.js, modes.js, scale.js, schemas.js and
 * validate.js first; the published library is read from window.Hawiya.data unless `data` is given).
 * Node: require.
 *
 *   resolve(choices [, data]) → identity (identity.schema.json), or throws ResolveError with .problems
 *
 *   choices = {
 *     name: string,                                    the identity's display name
 *     selections: { <element>: { template: id, overrides?: { key: value } } }   every element; an add-on element
 *                                                      (DEFAULTS: status, motion, inputs, alerts, locale, account,
 *                                                      chart-colors, charts, kpi, header, footer, site-extras, hero,
 *                                                      sections, commerce, mobile-shell, app-icon, app-flows,
 *                                                      web-shell, data-table, desktop-shell, ext-shell, ext-pages)
 *                                                      may be left out
 *     project?: { type?: 'web-app' | ..., contrast?: 'AA' | 'AAA' },            defaults web-app, AA
 *                                                      (mobile-app, desktop-app, browser-extension: owner's request, 2026-11-30;
 *                                                      tablet-app, pos-kiosk: catalog plan, phase 7)
 *     motion?: 'none' | 'subtle' | 'medium' | 'strong',                        the level, as written before the
 *                                                      motion element existed (see Motion below)
 *     autoFilled?: [element], leaveToAI?: [id]
 *   }
 *   data = { templates: { <element>: [template, ...] } }   (picker/data, reviewed templates only)
 *
 * Adjustments allowed on top of a template (anything else is refused, never ignored):
 *   colors      primary, secondary              #rrggbb (any case; written lowercase)
 *   fonts       latin-size-adjust                0.5 .. 2
 *   type-scale  base 10..32, ratio >1..2, steps 3..12 (integer), below 0..steps-1 (integer),
 *               line-height-ar, line-height-en   1 .. 2.5
 *   radius      sm, md, lg                       integer 0 .. 64
 *   shadows     strength                         0 .. 2: every layer's opacity × strength (capped at 1, 2 decimals, half up)
 *   icons       fill (outline|filled|duotone), container (none|circle|square|rounded)
 *   spacing     unit                             integer 2 .. 8 (the template's scale is resized to it)
 *   direction   numerals (latn|arab), calendar (gregory|islamic-umalqura)    (older choices; now the locale's)
 *   locale      numerals (latn|arab), calendar (gregory|islamic-umalqura|both), currency (symbol|abbr|code|word),
 *               phone (local|intl), address (short|full)
 *   account     layout (card|split|plain|phone|steps), method (password|otp|link), signup (short|full),
 *               providers ("google,apple": google, apple and nafath, each once, comma-separated, "" for none;
 *               written in that order; an adjustment holds one plain value, so the list is a text)
 *   charts      bars (square|rounded), lines (straight|smooth), weight (thin|bold), area (none|soft),
 *               grid (none|light|full), labels (axis|direct), numbers (full|compact), delta (arrow-color|color|text),
 *               live (dot|pulse|badge)
 *   header      sticky (none|sticky|shrink|hide-on-scroll), mobile-menu (drawer|fullscreen|sheet)
 *   site-extras whatsapp (none|circle|pill), announce (none|static|rotating), cookies (bar|card|none),
 *               language (text|short), to-top (none|button), sticky-cta (none|mobile)
 *   hero        layout (split|centered|overlay|product|form|type|video), align (start|center),
 *               media (shot|shapes|none), cta (one|two), trust (none|logos|rating)
 *   sections    features (grid|list|alternating), testimonials (cards|quote|video), faq (accordion|two-column),
 *               pricing (cards|table|toggle), stats (counters|inline), logos (strip|marquee), cta (band|card),
 *               team (grid|list), gallery (grid|masonry), contact (form|split), compare (table|before-after),
 *               guarantee (badge|banner), reveal (none|fade|rise), story (none|grow|turn|steps),
 *               exit-offer (none|once)
 *   commerce    product-card (classic|minimal|overlay|list), rating (stars|number), cart (drawer|page),
 *               checkout (one-page|steps), installments (none|tabby|tamara|both), invoice (simple|vat),
 *               payments ("mada,visa": mada, applepay, stcpay, visa, mastercard and cod, each once, comma-separated,
 *               "" for none; written in that order, like the account's providers)
 *   mobile-shell platform (ios|android|unified), nav (tabbar|tabbar-fab|drawer|top-tabs),
 *               header (large|inline|centered), sheet (half|full|card), list (inset|plain|cards), swipe (on|off),
 *               refresh (on|off), haptics (none|light|rich), touch (44|48, as text)
 *   app-icon    icon (gradient|flat|glyph-on-color|letter|outline), splash (logo|brand-fill|shapes),
 *               notification (standard|rich), glyph (check|home|bell|clock|play|user)
 *   app-flows   welcome (swipe|single|video), permissions (pre-prompt|inline), biometric (face|fingerprint|both),
 *               paywall (plans|compare|single), rating (stars|thumbs), offline (banner|screen), update (soft|forced)
 *   web-shell   sidebar (full|rail|collapsible|top), topbar (search|breadcrumbs|minimal), density (comfortable|compact),
 *               palette (on|off), shortcuts (on|off), notifications (panel|page), save (auto|manual), undo (toast|none),
 *               offline (banner|none)
 *   desktop-shell platform (macos|windows|neutral), window (unified|titled|frameless), sidebar
 *               (translucent|solid|none), toolbar (icons|labels), statusbar (on|off), tabs (on|off), density
 *               (comfortable|compact), tray (none|menubar), badge (on|off), notify (banner|none)
 *   ext-shell   popup (standard|compact|wide), layout (tabs|single|list), icon (glyph|glyph-on-color|letter|outline),
 *               badge (count|dot|none), badgeColor (primary|danger|neutral), settings (options|side-panel|both),
 *               inpage (float|card|inline|none), browser (chromium|safari)
 *   ext-pages   welcome (steps|single|none), permissions (explain|dialog-only), contextMenu (single|submenu), omnibox
 *               (on|off), newtab (none|minimal|dashboard), siteToggle (popup|options|both), whatsNew
 *               (page|badge-dot|none), uninstall (survey|simple|none)
 *               (an adjustment's name is written in lowercase with hyphens; the identity names the part mobileMenu,
 *               toTop, stickyCta, exitOffer, productCard, badgeColor, contextMenu, siteToggle, whatsNew)
 *
 * Add-on elements (added after the first eleven) have a default template (DEFAULTS). An add-on whose key is absent
 * from the selections gets it, is written into the identity's selections and is added to autoFilled, so choices and
 * saved identities made before it existed still build, to the same tokens. A key that is present but names no
 * template is still an error.
 *
 * Status (add-on): the template's four seeds (tokens.color.success / warning / danger / info) go to modes.derive,
 * which picks each mode's readable step from their ramps; "status-classic" holds the seeds used before, so its
 * colors are exactly the earlier ones.
 *
 * Motion (add-on, a setting): the template's extras.level becomes extensions.motion (none | subtle | medium |
 * strong, as before) and its tokens (three durations, three cubic-bezier easings, the largest movement) become
 * extensions.motionSpec, from which the exports write the --motion-* variables. Choices made before the element
 * existed name a level in choices.motion (or nothing: subtle); with no selections.motion they take "motion-<level>",
 * filled automatically like any add-on, so a saved "strong" reopens as motion-strong. When both are given they must
 * agree, or the choices are refused.
 *
 * Inputs and alerts (add-ons, composite like buttons and cards): their template ids go to
 * extensions.components.input and .alert, and the preview draws their recipes. Their defaults ("input-outline",
 * "alert-edge") hold the look the preview's form fields and toasts had before.
 *
 * Locale (add-on, a setting: numbers, dates and currency): the template's five parts (tokens.locale.numerals,
 * calendar, currency, phone, address), each adjustable, become extensions.numerals and .calendar (as before) and the
 * optional extensions.currency, .phone and .address. Choices made before the element have no selections.locale: they
 * keep the numerals and calendar the direction gives (its template and adjustments), take the locale template that
 * holds them (legacyLocale: the default when it does, else the first that does, else the default with adjustments),
 * filled automatically, and gain none of the three new parts, so their exports stay byte for byte. With a chosen
 * locale, an older adjustment of the direction's numerals or calendar must agree with it, or the choices are refused.
 *
 * Account screens (add-on, a setting: sign in, sign up and the account pages): the template's four parts
 * (tokens.account.layout, method, signup and extras.providers), each adjustable, become the optional
 * extensions.account. Choices without selections.account (made before the element) take the default template,
 * filled automatically, and gain no extensions.account, so their exports stay byte for byte.
 *
 * Charts (add-ons batch 4, «لوحات المعلومات»): three elements. Chart colors (curated): the template's seeds
 * (tokens.chart, extras.derive "brand" to start from the primary) go to modes.chart, which derives each mode's
 * categorical, sequential and diverging colors → extensions.chart.colors. Chart and number style (a setting): nine
 * parts (tokens.charts: bars, lines, weight, area, grid, labels, numbers, delta, live), each adjustable →
 * extensions.chart.style. Number cards (composite): the template id → extensions.components.kpi. Choices that do not
 * name one of them (made before it) take its default template, filled automatically, and gain nothing in their
 * files, so their exports stay byte for byte.
 *
 * Websites and landing pages (add-ons batch 5, «المواقع وصفحات الهبوط»), part A: three elements. Header and menu
 * (composite, with two adjustable behavior parts in tokens.header: sticky, mobileMenu): the template id →
 * extensions.components.header, its parts → extensions.site.header. Footer (composite): the template id →
 * extensions.components.footer. Site extras (a setting: six parts in tokens.site) → extensions.site.extras. As with
 * the charts, choices that do not name one of them take its default template, filled automatically, and gain nothing
 * in their files.
 * Part B: two settings. First screen (five parts in tokens.hero) → extensions.site.hero; ready sections (a variant for
 * each of twelve blocks, plus reveal on scroll, the scroll story and the exit offer, in tokens.sections) →
 * extensions.site.sections (story is absent from an identity made before it, 2026-12-22). The
 * same: only for a chosen template.
 * Part C: one setting. Store and payment (six parts in tokens.commerce, the payment methods as a list in
 * extras.payments) → extensions.site.commerce, only for a chosen template.
 *
 * Mobile apps (add-ons batch 6, «تطبيقات الجوال»): two settings. App shell (nine parts in tokens.shell: the platform,
 * the navigation, the header, sheets, lists, swipe actions, pull to refresh, haptics, the touch target) →
 * extensions.app.shell; app icon and splash (four parts in tokens.appIcon) → extensions.app.icon. The same: only for a
 * chosen template; choices that do not name them take the defaults (shell-ios, icon-gradient) and gain nothing.
 * Part B: one setting. The app's core screens (seven parts in tokens.flows: the welcome pages, how permissions are
 * asked, the biometric sign-in, the paywall, the rating prompt, offline and the update prompt) → extensions.app.flows,
 * the same way (default flows-standard).
 *
 * Web apps (add-ons batch 7, «تطبيقات الويب والكمبيوتر»), part A1: two elements. The web app shell (a setting: nine
 * parts in tokens.webShell: the sidebar, the top bar, density, the command palette, shortcuts, notifications, saving,
 * undo and offline) → extensions.webApp.shell; data tables (composite, a class contract: .hw-table, .hw-th, .hw-td,
 * .hw-tr, .hw-table-bar, .hw-table-empty, .hw-pager) → the template id in extensions.components.table, and how it lays
 * a table out (extras.phone: scroll | cards, extras.stickyFirst) in extensions.webApp.table. The same: only
 * for a chosen template; choices that do not name them take the defaults (webshell-calm, table-lined) and gain nothing.
 * Part B1: the desktop app shell (a setting: ten parts in tokens.desktopShell: the platform, the window, the side
 * column, the toolbar, the status bar, tabs, density, the tray window, the badge and notifications) →
 * extensions.desktopApp.shell (after webApp), the same way (default deskshell-mac, today’s Mac look).
 * Browser extensions (add-ons batch 8): the extension's look (a setting: eight parts in tokens.extShell) and its
 * pages (a setting: eight parts in tokens.extPages) → extensions.browserExt.shell and .pages (after desktopApp),
 * each the same way (defaults extshell-standard, today’s look, and extpages-medium).
 *
 * The language and direction come from the direction template; colors are derived by modes.derive (both
 * modes, text at the project's contrast level); the type scale by scale.generate. The result is checked with the identity checker before it
 * is returned, so a returned identity always passes it. Same choices (in any key order) give the same identity.
 */
(function (root, factory) {
  var node = typeof module === 'object' && module.exports;
  var H = node ? null : root.Hawiya || {};
  var modes = node ? require('./modes.js') : H.modes;
  var scale = node ? require('./scale.js') : H.scale;
  var validate = node ? require('./validate.js') : H.validate;
  if (!modes || !scale || !validate) throw new Error('Hawiya.resolve: load modes.js, scale.js and validate.js first');
  var api = factory(modes, scale, validate, function () {
    return node ? null : root.Hawiya && root.Hawiya.data;
  });
  if (node) module.exports = api;
  else root.Hawiya.resolve = api;
})(typeof self !== 'undefined' ? self : this, function (modes, scale, validate, pageData) {
  'use strict';

  var ELEMENTS = [
    'colors',
    'modes',
    'fonts',
    'type-scale',
    'radius',
    'shadows',
    'icons',
    'buttons',
    'cards',
    'spacing',
    'direction',
    'status',
    'motion',
    'inputs',
    'alerts',
    'locale',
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
  ];
  // The default template of each add-on element, used when the choices do not name the element at all.
  var DEFAULTS = {
    status: 'status-classic',
    motion: 'motion-subtle',
    inputs: 'input-outline',
    alerts: 'alert-edge',
    locale: 'locale-sa-modern',
    account: 'account-card',
    'chart-colors': 'chart-brand',
    charts: 'charts-clean',
    kpi: 'kpi-plain',
    header: 'header-classic',
    footer: 'footer-columns',
    'site-extras': 'extras-simple',
    hero: 'hero-split',
    sections: 'sections-simple',
    commerce: 'commerce-classic',
    'mobile-shell': 'shell-ios',
    'app-icon': 'icon-gradient',
    'app-flows': 'flows-standard',
    'web-shell': 'webshell-calm',
    'data-table': 'table-lined',
    'desktop-shell': 'deskshell-mac',
    'ext-shell': 'extshell-standard',
    'ext-pages': 'extpages-medium'
  };
  // The locale element's parts (add-ons batch 2) and their values; numerals and calendar were the direction's.
  var LOCALE = {
    numerals: ['latn', 'arab'],
    calendar: ['gregory', 'islamic-umalqura', 'both'],
    currency: ['symbol', 'abbr', 'code', 'word'],
    phone: ['local', 'intl'],
    address: ['short', 'full']
  };
  var LOCALE_PARTS = ['numerals', 'calendar', 'currency', 'phone', 'address'];
  // The account screens element's parts (add-ons batch 3) and their values; providers is a list of PROVIDERS.
  var ACCOUNT = {
    layout: ['card', 'split', 'plain', 'phone', 'steps'],
    method: ['password', 'otp', 'link'],
    signup: ['short', 'full']
  };
  var PROVIDERS = ['google', 'apple', 'nafath'];
  // The chart and number style element's parts (add-ons batch 4) and their values (first = the listing order).
  var CHARTS = {
    bars: ['square', 'rounded'],
    lines: ['straight', 'smooth'],
    weight: ['thin', 'bold'],
    area: ['none', 'soft'],
    grid: ['none', 'light', 'full'],
    labels: ['axis', 'direct'],
    numbers: ['full', 'compact'],
    delta: ['arrow-color', 'color', 'text'],
    live: ['dot', 'pulse', 'badge']
  };
  var CHART_PARTS = ['bars', 'lines', 'weight', 'area', 'grid', 'labels', 'numbers', 'delta', 'live'];
  // The header's behavior parts and the site extras' parts (add-ons batch 5) and their values.
  var HEADER = {
    sticky: ['none', 'sticky', 'shrink', 'hide-on-scroll'],
    mobileMenu: ['drawer', 'fullscreen', 'sheet']
  };
  var HEADER_PARTS = ['sticky', 'mobileMenu'];
  var SITE_EXTRAS = {
    whatsapp: ['none', 'circle', 'pill'],
    announce: ['none', 'static', 'rotating'],
    cookies: ['bar', 'card', 'none'],
    language: ['text', 'short'],
    toTop: ['none', 'button'],
    stickyCta: ['none', 'mobile']
  };
  var EXTRAS_PARTS = ['whatsapp', 'announce', 'cookies', 'language', 'toTop', 'stickyCta'];
  // The first screen's parts and the ready sections' parts (add-ons batch 5, part B) and their values.
  var HERO = {
    layout: ['split', 'centered', 'overlay', 'product', 'form', 'type', 'video'],
    align: ['start', 'center'],
    media: ['shot', 'shapes', 'none'],
    cta: ['one', 'two'],
    trust: ['none', 'logos', 'rating']
  };
  var HERO_PARTS = ['layout', 'align', 'media', 'cta', 'trust'];
  var SECTIONS = {
    features: ['grid', 'list', 'alternating'],
    testimonials: ['cards', 'quote', 'video'],
    faq: ['accordion', 'two-column'],
    pricing: ['cards', 'table', 'toggle'],
    stats: ['counters', 'inline'],
    logos: ['strip', 'marquee'],
    cta: ['band', 'card'],
    team: ['grid', 'list'],
    gallery: ['grid', 'masonry'],
    contact: ['form', 'split'],
    compare: ['table', 'before-after'],
    guarantee: ['badge', 'banner'],
    reveal: ['none', 'fade', 'rise'],
    story: ['none', 'grow', 'turn', 'steps'],
    exitOffer: ['none', 'once']
  };
  var SECTION_PARTS = [
    'features',
    'testimonials',
    'faq',
    'pricing',
    'stats',
    'logos',
    'cta',
    'team',
    'gallery',
    'contact',
    'compare',
    'guarantee',
    'reveal',
    'story',
    'exitOffer'
  ];
  // The store and payment parts (add-ons batch 5, part C) and their values; payments is a list of PAYMENTS (a
  // template keeps it in extras.payments, like the account's providers).
  var COMMERCE = {
    productCard: ['classic', 'minimal', 'overlay', 'list'],
    rating: ['stars', 'number'],
    cart: ['drawer', 'page'],
    checkout: ['one-page', 'steps'],
    installments: ['none', 'tabby', 'tamara', 'both'],
    invoice: ['simple', 'vat']
  };
  var COMMERCE_PARTS = ['productCard', 'rating', 'cart', 'checkout', 'payments', 'installments', 'invoice'];
  var PAYMENTS = ['mada', 'applepay', 'stcpay', 'visa', 'mastercard', 'cod'];
  // The app shell's and the app icon's parts (add-ons batch 6) and their values (the touch target as text).
  var SHELL = {
    platform: ['ios', 'android', 'unified'],
    nav: ['tabbar', 'tabbar-fab', 'drawer', 'top-tabs'],
    header: ['large', 'inline', 'centered'],
    sheet: ['half', 'full', 'card'],
    list: ['inset', 'plain', 'cards'],
    swipe: ['on', 'off'],
    refresh: ['on', 'off'],
    haptics: ['none', 'light', 'rich'],
    touch: ['44', '48']
  };
  var SHELL_PARTS = ['platform', 'nav', 'header', 'sheet', 'list', 'swipe', 'refresh', 'haptics', 'touch'];
  var APP_ICON = {
    icon: ['gradient', 'flat', 'glyph-on-color', 'letter', 'outline'],
    splash: ['logo', 'brand-fill', 'shapes'],
    notification: ['standard', 'rich'],
    glyph: ['check', 'home', 'bell', 'clock', 'play', 'user']
  };
  var APP_ICON_PARTS = ['icon', 'splash', 'notification', 'glyph'];
  // The app's core screens (add-ons batch 6, part B) and their values.
  var FLOWS = {
    welcome: ['swipe', 'single', 'video'],
    permissions: ['pre-prompt', 'inline'],
    biometric: ['face', 'fingerprint', 'both'],
    paywall: ['plans', 'compare', 'single'],
    rating: ['stars', 'thumbs'],
    offline: ['banner', 'screen'],
    update: ['soft', 'forced']
  };
  var FLOWS_PARTS = ['welcome', 'permissions', 'biometric', 'paywall', 'rating', 'offline', 'update'];
  // The web app shell's parts (add-ons batch 7, part A1) and their values (the first is the listing order).
  var WEB_SHELL = {
    sidebar: ['full', 'rail', 'collapsible', 'top'],
    topbar: ['search', 'breadcrumbs', 'minimal'],
    density: ['comfortable', 'compact'],
    palette: ['on', 'off'],
    shortcuts: ['on', 'off'],
    notifications: ['panel', 'page'],
    save: ['auto', 'manual'],
    undo: ['toast', 'none'],
    offline: ['banner', 'none']
  };
  var TABLE_PHONE = ['scroll', 'cards'];
  var WEB_SHELL_PARTS = [
    'sidebar',
    'topbar',
    'density',
    'palette',
    'shortcuts',
    'notifications',
    'save',
    'undo',
    'offline'
  ];
  // The desktop app shell's parts (add-ons batch 7, part B1) and their values (the first is the listing order).
  var DESKTOP_SHELL = {
    platform: ['macos', 'windows', 'neutral'],
    window: ['unified', 'titled', 'frameless'],
    sidebar: ['translucent', 'solid', 'none'],
    toolbar: ['icons', 'labels'],
    statusbar: ['on', 'off'],
    tabs: ['on', 'off'],
    density: ['comfortable', 'compact'],
    tray: ['none', 'menubar'],
    badge: ['on', 'off'],
    notify: ['banner', 'none']
  };
  var DESKTOP_SHELL_PARTS = [
    'platform',
    'window',
    'sidebar',
    'toolbar',
    'statusbar',
    'tabs',
    'density',
    'tray',
    'badge',
    'notify'
  ];
  // The browser extension's look and pages (add-ons batch 8) and their values (the first is the listing order).
  var EXT_SHELL = {
    popup: ['standard', 'compact', 'wide'],
    layout: ['tabs', 'single', 'list'],
    icon: ['glyph', 'glyph-on-color', 'letter', 'outline'],
    badge: ['count', 'dot', 'none'],
    badgeColor: ['primary', 'danger', 'neutral'],
    settings: ['options', 'side-panel', 'both'],
    inpage: ['float', 'card', 'inline', 'none'],
    browser: ['chromium', 'safari']
  };
  var EXT_SHELL_PARTS = ['popup', 'layout', 'icon', 'badge', 'badgeColor', 'settings', 'inpage', 'browser'];
  var EXT_PAGES = {
    welcome: ['steps', 'single', 'none'],
    permissions: ['explain', 'dialog-only'],
    contextMenu: ['single', 'submenu'],
    omnibox: ['on', 'off'],
    newtab: ['none', 'minimal', 'dashboard'],
    siteToggle: ['popup', 'options', 'both'],
    whatsNew: ['page', 'badge-dot', 'none'],
    uninstall: ['survey', 'simple', 'none']
  };
  var EXT_PAGES_PARTS = [
    'welcome',
    'permissions',
    'contextMenu',
    'omnibox',
    'newtab',
    'siteToggle',
    'whatsNew',
    'uninstall'
  ];
  // An adjustment's name for a part (adjustments are named in lowercase with hyphens): mobileMenu → mobile-menu.
  function kebab(part) {
    return part.replace(/[A-Z]/g, function (c) {
      return '-' + c.toLowerCase();
    });
  }
  // Each element whose parts the identity holds: its parts, their values and where its templates keep them.
  var PARTED = {
    header: { parts: HEADER_PARTS, values: HEADER, group: 'header' },
    'site-extras': { parts: EXTRAS_PARTS, values: SITE_EXTRAS, group: 'site' },
    hero: { parts: HERO_PARTS, values: HERO, group: 'hero' },
    sections: { parts: SECTION_PARTS, values: SECTIONS, group: 'sections' },
    commerce: { parts: COMMERCE_PARTS, values: COMMERCE, group: 'commerce', lists: { payments: PAYMENTS } },
    'mobile-shell': { parts: SHELL_PARTS, values: SHELL, group: 'shell' },
    'app-icon': { parts: APP_ICON_PARTS, values: APP_ICON, group: 'appIcon' },
    'app-flows': { parts: FLOWS_PARTS, values: FLOWS, group: 'flows' },
    'web-shell': { parts: WEB_SHELL_PARTS, values: WEB_SHELL, group: 'webShell' },
    'desktop-shell': { parts: DESKTOP_SHELL_PARTS, values: DESKTOP_SHELL, group: 'desktopShell' },
    'ext-shell': { parts: EXT_SHELL_PARTS, values: EXT_SHELL, group: 'extShell' },
    'ext-pages': { parts: EXT_PAGES_PARTS, values: EXT_PAGES, group: 'extPages' }
  };
  var STATUS = ['success', 'warning', 'danger', 'info'];
  var GENERIC = ['system-ui', 'sans-serif', 'serif', 'monospace', 'ui-sans-serif', 'ui-serif', 'ui-monospace'];
  var FONT_KEYS = ['arabic', 'latin', 'numeralsFont', 'headingArabic', 'headingLatin']; // a fonts template's families
  var PROJECT_TYPES = [
    'landing',
    'website',
    'web-app',
    'dashboard',
    'html-page',
    'mobile-app',
    'tablet-app',
    'pos-kiosk',
    'desktop-app',
    'browser-extension',
    'email'
  ];
  var CONTRAST = ['AA', 'AAA'];
  var MOTION = ['none', 'subtle', 'medium', 'soft', 'strong'];
  var DURATIONS = ['fast', 'base', 'slow'];
  var EASINGS = ['standard', 'enter', 'exit'];
  var LANGUAGE = { rtl: 'ar', ltr: 'en', both: 'ar+en' };
  var HEX = /^#[0-9a-fA-F]{6}$/;

  function ResolveError(problems) {
    var e = new Error('cannot build the identity: ' + problems.join('; '));
    e.name = 'ResolveError';
    e.problems = problems;
    Object.setPrototypeOf(e, ResolveError.prototype);
    return e;
  }
  ResolveError.prototype = Object.create(Error.prototype);
  ResolveError.prototype.constructor = ResolveError;

  function hasOwn(o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  }
  function isNum(x) {
    return typeof x === 'number' && isFinite(x);
  }
  function isInt(x) {
    return isNum(x) && Math.floor(x) === x;
  }

  /* ---------- allowed adjustments ---------- */

  function hexValue(v) {
    return typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : undefined;
  }
  function range(lo, hi, integer, openLo) {
    return function (v) {
      if (!(integer ? isInt(v) : isNum(v))) return undefined;
      if (openLo ? !(v > lo) : v < lo) return undefined;
      if (v > hi) return undefined;
      return v === 0 ? 0 : v; // -0 becomes 0, as it would after a JSON round trip
    };
  }
  function oneOf(list) {
    return function (v) {
      return list.indexOf(v) === -1 ? undefined : v;
    };
  }
  // A list of sign-in providers: known ones only, each once (may be empty); written in PROVIDERS' order.
  function providerList(v) {
    if (!Array.isArray(v)) return undefined;
    for (var i = 0; i < v.length; i++) {
      if (PROVIDERS.indexOf(v[i]) === -1 || v.indexOf(v[i]) !== i) return undefined;
    }
    return PROVIDERS.filter(function (p) {
      return v.indexOf(p) !== -1;
    });
  }
  // The providers adjustment: the list as text ("google,nafath"; "" for none), written in PROVIDERS' order.
  function providerText(v) {
    var list = typeof v === 'string' ? providerList(v === '' ? [] : v.split(',')) : undefined;
    return list ? list.join(',') : undefined;
  }
  // A list of known values (each once; may be empty), written in the order of `known` (the store's payment methods).
  function knownList(known, v) {
    if (!Array.isArray(v)) return undefined;
    for (var i = 0; i < v.length; i++) {
      if (known.indexOf(v[i]) === -1 || v.indexOf(v[i]) !== i) return undefined;
    }
    return known.filter(function (p) {
      return v.indexOf(p) !== -1;
    });
  }
  // A list adjustment: the list as text ("mada,visa"; "" for none), written in the order of `known`.
  function listText(known) {
    return function (v) {
      var list = typeof v === 'string' ? knownList(known, v === '' ? [] : v.split(',')) : undefined;
      return list ? list.join(',') : undefined;
    };
  }

  var OVERRIDES = {
    colors: { primary: [hexValue, '#rrggbb'], secondary: [hexValue, '#rrggbb'] },
    fonts: { 'latin-size-adjust': [range(0.5, 2), 'a number from 0.5 to 2'] },
    'type-scale': {
      base: [range(10, 32), 'a number from 10 to 32'],
      ratio: [range(1, 2, false, true), 'a number above 1 and at most 2'],
      steps: [range(3, 12, true), 'an integer from 3 to 12'],
      below: [range(0, 11, true), 'an integer from 0 to 11'],
      'line-height-ar': [range(1, 2.5), 'a number from 1 to 2.5'],
      'line-height-en': [range(1, 2.5), 'a number from 1 to 2.5']
    },
    radius: {
      sm: [range(0, 64, true), 'an integer from 0 to 64'],
      md: [range(0, 64, true), 'an integer from 0 to 64'],
      lg: [range(0, 64, true), 'an integer from 0 to 64']
    },
    shadows: { strength: [range(0, 2), 'a number from 0 to 2'] },
    icons: {
      fill: [oneOf(['outline', 'filled', 'duotone']), 'outline, filled or duotone'],
      container: [oneOf(['none', 'circle', 'square', 'rounded']), 'none, circle, square or rounded']
    },
    spacing: { unit: [range(2, 8, true), 'an integer from 2 to 8'] },
    direction: {
      numerals: [oneOf(['latn', 'arab']), 'latn or arab'],
      calendar: [oneOf(['gregory', 'islamic-umalqura']), 'gregory or islamic-umalqura']
    },
    locale: {
      numerals: [oneOf(LOCALE.numerals), LOCALE.numerals.join(' or ')],
      calendar: [oneOf(LOCALE.calendar), 'gregory, islamic-umalqura or both'],
      currency: [oneOf(LOCALE.currency), 'symbol, abbr, code or word'],
      phone: [oneOf(LOCALE.phone), 'local or intl'],
      address: [oneOf(LOCALE.address), 'short or full']
    },
    account: {
      layout: [oneOf(ACCOUNT.layout), 'card, split, plain, phone or steps'],
      method: [oneOf(ACCOUNT.method), 'password, otp or link'],
      providers: [providerText, 'google, apple and nafath, each once, separated by commas ("" for none)'],
      signup: [oneOf(ACCOUNT.signup), 'short or full']
    },
    charts: (function () {
      var out = {};
      CHART_PARTS.forEach(function (p) {
        out[p] = [oneOf(CHARTS[p]), CHARTS[p].join(', ')];
      });
      return out;
    })(),
    header: (function () {
      var out = {};
      HEADER_PARTS.forEach(function (p) {
        out[kebab(p)] = [oneOf(HEADER[p]), HEADER[p].join(', ')];
      });
      return out;
    })(),
    'site-extras': (function () {
      var out = {};
      EXTRAS_PARTS.forEach(function (p) {
        out[kebab(p)] = [oneOf(SITE_EXTRAS[p]), SITE_EXTRAS[p].join(', ')];
      });
      return out;
    })(),
    hero: (function () {
      var out = {};
      HERO_PARTS.forEach(function (p) {
        out[kebab(p)] = [oneOf(HERO[p]), HERO[p].join(', ')];
      });
      return out;
    })(),
    sections: (function () {
      var out = {};
      SECTION_PARTS.forEach(function (p) {
        out[kebab(p)] = [oneOf(SECTIONS[p]), SECTIONS[p].join(', ')];
      });
      return out;
    })(),
    commerce: (function () {
      var out = {};
      COMMERCE_PARTS.forEach(function (p) {
        out[kebab(p)] =
          p === 'payments'
            ? [listText(PAYMENTS), PAYMENTS.join(', ') + ', each once, separated by commas ("" for none)']
            : [oneOf(COMMERCE[p]), COMMERCE[p].join(', ')];
      });
      return out;
    })(),
    'mobile-shell': (function () {
      var out = {};
      SHELL_PARTS.forEach(function (p) {
        out[p] = [oneOf(SHELL[p]), SHELL[p].join(', ')];
      });
      return out;
    })(),
    'app-icon': (function () {
      var out = {};
      APP_ICON_PARTS.forEach(function (p) {
        out[p] = [oneOf(APP_ICON[p]), APP_ICON[p].join(', ')];
      });
      return out;
    })(),
    'app-flows': (function () {
      var out = {};
      FLOWS_PARTS.forEach(function (p) {
        out[p] = [oneOf(FLOWS[p]), FLOWS[p].join(', ')];
      });
      return out;
    })(),
    'web-shell': (function () {
      var out = {};
      WEB_SHELL_PARTS.forEach(function (p) {
        out[p] = [oneOf(WEB_SHELL[p]), WEB_SHELL[p].join(', ')];
      });
      return out;
    })(),
    'desktop-shell': (function () {
      var out = {};
      DESKTOP_SHELL_PARTS.forEach(function (p) {
        out[p] = [oneOf(DESKTOP_SHELL[p]), DESKTOP_SHELL[p].join(', ')];
      });
      return out;
    })(),
    'ext-shell': (function () {
      var out = {};
      EXT_SHELL_PARTS.forEach(function (p) {
        out[kebab(p)] = [oneOf(EXT_SHELL[p]), EXT_SHELL[p].join(', ')];
      });
      return out;
    })(),
    'ext-pages': (function () {
      var out = {};
      EXT_PAGES_PARTS.forEach(function (p) {
        out[kebab(p)] = [oneOf(EXT_PAGES[p]), EXT_PAGES[p].join(', ')];
      });
      return out;
    })()
  };

  /* ---------- reading template values (DTCG) ---------- */

  function px(tok, where, problems) {
    if (tok && tok.$type === 'dimension' && tok.$value && tok.$value.unit === 'px' && isNum(tok.$value.value))
      return tok.$value.value;
    problems.push(where + ': expected a px dimension');
    return 0;
  }
  function plain(tok, where, problems) {
    if (tok && hasOwn(tok, '$value') && tok.$value !== null && typeof tok.$value !== 'object') return tok.$value;
    problems.push(where + ': expected a value');
    return undefined;
  }
  function shadowLayers(tok, where, problems) {
    if (!tok || tok.$type !== 'shadow' || !Array.isArray(tok.$value)) {
      problems.push(where + ': expected a shadow');
      return [];
    }
    return tok.$value.map(function (l, i) {
      var at = where + '[' + i + ']';
      var c = l && l.color;
      if (!c || typeof c.hex !== 'string') problems.push(at + ': expected a color with hex');
      var layer = {
        x: px({ $type: 'dimension', $value: l && l.offsetX }, at + '.offsetX', problems),
        y: px({ $type: 'dimension', $value: l && l.offsetY }, at + '.offsetY', problems),
        blur: px({ $type: 'dimension', $value: l && l.blur }, at + '.blur', problems),
        spread: px({ $type: 'dimension', $value: l && l.spread }, at + '.spread', problems),
        color: c && typeof c.hex === 'string' ? c.hex.toLowerCase() : '#000000',
        alpha: c && hasOwn(c, 'alpha') ? c.alpha : 1
      };
      // Checked here, not only by the final identity check: strength would otherwise turn a broken value into a
      // valid-looking one (review of task 2.9).
      if (!isNum(layer.alpha) || layer.alpha < 0 || layer.alpha > 1)
        problems.push(at + ': opacity must be a number from 0 to 1');
      if (l && l.inset === true) layer.inset = true;
      return layer;
    });
  }

  // Half-up to an integer in decimal terms, like scale.js does for sizes.
  function roundInt(x) {
    return Math.floor(Number(x.toFixed(6)) + 0.5);
  }

  // Shadow strength: opacity × strength, at most 1, two decimals half up (0.05 × 1.3 = 0.065 → 0.07).
  function strengthen(layers, strength) {
    return layers.map(function (l) {
      var out = {};
      Object.keys(l).forEach(function (k) {
        out[k] = l[k];
      });
      // Strength 1 changes nothing; otherwise half up in decimal terms. Nine decimals absorb float noise
      // (0.12 × 1.5 × 100 = 18.000000000000004) without rounding up a value that is truly below a half.
      if (strength !== 1)
        out.alpha = Math.min(1, Math.floor(Number((l.alpha * strength * 100).toFixed(9)) + 0.5) / 100);
      return out;
    });
  }

  /* ---------- per element ---------- */

  function fontRoles(t, ov, problems) {
    // The font names without the spaces around them (task 9.1, CHG-8, R-109): the identity's familyName allows none.
    var ex = {};
    Object.keys(t.extras || {}).forEach(function (k) {
      var v = t.extras[k];
      ex[k] = FONT_KEYS.indexOf(k) !== -1 && typeof v === 'string' ? v.trim() : v;
    });
    if (typeof ex.arabic !== 'string' && typeof ex.latin !== 'string')
      problems.push('fonts: the template names no font family');
    // The generic families after the named ones, for each role from its own list in the template (B-071): a fixed-width
    // numerals font falls back to ui-monospace, a serif heading to serif; a role the template does not list takes the
    // body's.
    function genericOf(roleName) {
      var fam = t.tokens && t.tokens.font && t.tokens.font[roleName] && t.tokens.font[roleName].$value;
      return (Array.isArray(fam) ? fam : [])
        .filter(function (f, i, all) {
          return GENERIC.indexOf(f) !== -1 && all.indexOf(f) === i;
        })
        .slice(0, 3);
    }
    var fallback = genericOf('body');
    if (fallback.length === 0) fallback = ['system-ui', 'sans-serif'];
    var fallbacks = { body: fallback, heading: genericOf('heading'), numerals: genericOf('numerals') };
    if (!fallbacks.heading.length) fallbacks.heading = fallback;
    if (!fallbacks.numerals.length) fallbacks.numerals = fallback;
    var adjust = hasOwn(ov, 'latin-size-adjust') ? ov['latin-size-adjust'] : ex.latinSizeAdjust;
    // A size adjustment only means something between two different families (R-090): refused, not ignored.
    var twoFamilies = typeof ex.arabic === 'string' && typeof ex.latin === 'string' && ex.arabic !== ex.latin;
    if (hasOwn(ov, 'latin-size-adjust') && !twoFamilies)
      problems.push('fonts: latin-size-adjust has no effect, the template does not pair two different families');

    // withAdjust: the size adjustment was measured for the body pair, so it goes only with those two families.
    function role(arabic, latin, withAdjust, roleName) {
      var r = {};
      if (typeof arabic === 'string') r.arabic = arabic;
      if (typeof latin === 'string') r.latin = latin;
      r.fallback = fallbacks[roleName || 'body'].slice();
      // A size adjustment only means something between two different families (R-090).
      if (withAdjust && r.arabic && r.latin && r.arabic !== r.latin && isNum(adjust)) r.latinSizeAdjust = adjust;
      return r;
    }
    // A pair may name its own heading families (task 3.8): headingArabic / headingLatin; each defaults to the body's.
    var hArabic = typeof ex.headingArabic === 'string' ? ex.headingArabic : ex.arabic;
    var hLatin = typeof ex.headingLatin === 'string' ? ex.headingLatin : ex.latin;
    var sameAsBody = hArabic === ex.arabic && hLatin === ex.latin;
    // The numerals font. The same as the body's Arabic or Latin family (or none): the body's pair. A family of its own
    // (IBM Plex Mono beside Readex Pro and IBM Plex Sans) takes the Latin place, which comes first in every font stack,
    // so it draws the digits; Arabic letters, which it lacks, fall through to the body's Arabic family. (It used to take
    // the Arabic place, after the Latin body, which drew every digit first: the numerals font never showed, B-120,
    // B-035.) In a Latin-only template (an English pair, e.g. Geist with Geist Mono) it is the Latin family.
    var hasNumerals = typeof ex.numeralsFont === 'string';
    var ownNumerals = hasNumerals && ex.numeralsFont !== ex.arabic && ex.numeralsFont !== ex.latin;
    var numerals =
      typeof ex.arabic !== 'string' && hasNumerals
        ? role(undefined, ex.numeralsFont, false, 'numerals')
        : ownNumerals
          ? role(ex.arabic, ex.numeralsFont, false, 'numerals')
          : role(ex.arabic, ex.latin, true, 'numerals');
    if (typeof ex.easternArabicDigits === 'boolean') numerals.easternArabicDigits = ex.easternArabicDigits;
    return {
      heading: role(hArabic, hLatin, sameAsBody, 'heading'),
      body: role(ex.arabic, ex.latin, true, 'body'),
      numerals: numerals
    };
  }

  function typeScale(t, ov, problems) {
    var ts = (t.tokens && t.tokens.typeScale) || {};
    var base = hasOwn(ov, 'base') ? ov.base : px(ts.base, 'type-scale.base', problems);
    var ratio = hasOwn(ov, 'ratio') ? ov.ratio : plain(ts.ratio, 'type-scale.ratio', problems);
    var steps = hasOwn(ov, 'steps') ? ov.steps : plain(ts.steps, 'type-scale.steps', problems);
    var below = hasOwn(ov, 'below') ? ov.below : ts.below ? plain(ts.below, 'type-scale.below', problems) : 0;
    try {
      return {
        base: base,
        ratio: ratio,
        steps: scale.generate({ base: base, ratio: ratio, steps: steps, below: below })
      };
    } catch (e) {
      problems.push('type-scale: ' + e.message);
      return null;
    }
  }

  function spacing(t, ov, problems) {
    var sp = (t.tokens && t.tokens.spacing) || {};
    var unit = px(sp.unit, 'spacing.unit', problems);
    // Step names are numbers ("0", "0.5", "1", ...); JavaScript lists whole-number keys first, so sort them.
    var keys = (sp.scale ? Object.keys(sp.scale) : []).sort(function (a, b) {
      return Number(a) - Number(b);
    });
    keys.forEach(function (k) {
      if (!isNum(Number(k)) || k.trim() === '') problems.push('spacing.scale: "' + k + '" is not a step number');
    });
    var list = keys.map(function (k) {
      return px(sp.scale[k], 'spacing.scale.' + k, problems);
    });
    if (hasOwn(ov, 'unit') && unit > 0) {
      var to = ov.unit;
      list = list.map(function (v) {
        return roundInt((v * to) / unit);
      });
      unit = to;
    }
    return { unit: unit, scale: list };
  }

  // The four status seeds of a status template (#rrggbb, lowercase).
  function statusSeeds(t, problems) {
    var c = (t.tokens && t.tokens.color) || {};
    var out = {};
    STATUS.forEach(function (k) {
      var v = c[k] && c[k].$value && hexValue(c[k].$value.hex);
      if (v) out[k] = v;
      else problems.push('status: the template has no ' + k + ' color (#rrggbb)');
    });
    return out;
  }

  // A motion template's tokens → extensions.motionSpec: durations in whole ms (0..2000), easings as four numbers
  // (x1 and x2 from 0 to 1), the largest movement in whole px (0..64).
  function motionSpec(t, problems) {
    var m = (t.tokens && t.tokens.motion) || {};
    var out = { duration: {}, easing: {}, distance: 0 };
    DURATIONS.forEach(function (k) {
      var v = m.duration && m.duration[k] && m.duration[k].$value;
      var ms = v && isNum(v.value) ? (v.unit === 's' ? v.value * 1000 : v.unit === 'ms' ? v.value : NaN) : NaN;
      if (isInt(ms) && ms >= 0 && ms <= 2000) out.duration[k] = ms;
      else problems.push('motion: duration.' + k + ' must be a whole number of ms from 0 to 2000');
    });
    EASINGS.forEach(function (k) {
      var v = m.easing && m.easing[k] && m.easing[k].$value;
      var ok =
        Array.isArray(v) &&
        v.length === 4 &&
        v.every(isNum) &&
        v[0] >= 0 &&
        v[0] <= 1 &&
        v[2] >= 0 &&
        v[2] <= 1 &&
        v[1] >= -2 &&
        v[1] <= 3 &&
        v[3] >= -2 &&
        v[3] <= 3;
      if (ok) out.easing[k] = v.slice();
      else problems.push('motion: easing.' + k + ' must be a cubic-bezier (four numbers, x1 and x2 from 0 to 1)');
    });
    var d = m.distance && m.distance.$value;
    if (d && d.unit === 'px' && isInt(d.value) && d.value >= 0 && d.value <= 64)
      out.distance = d.value === 0 ? 0 : d.value;
    else problems.push('motion: distance must be a whole number of px from 0 to 64');
    // The personality (phase 8): a spring for what opens, closes and follows a finger (response in ms, 0 = at once;
    // damping 1 = no bounce, lower bounces), how far a pressed control shrinks, and the step between the items of a
    // list that comes in. Each is optional: a template without them (an older library) gives none.
    var ms = function (x) {
      var v = x && x.$value;
      return v && isNum(v.value) ? (v.unit === 's' ? v.value * 1000 : v.unit === 'ms' ? v.value : NaN) : NaN;
    };
    if (m.spring !== undefined) {
      var resp = ms(m.spring && m.spring.response);
      var damp = m.spring && m.spring.damping && m.spring.damping.$value;
      if (isInt(resp) && resp >= 0 && resp <= 2000 && isNum(damp) && damp >= 0.3 && damp <= 1)
        out.spring = { response: resp, damping: damp };
      else problems.push('motion: spring needs response (whole ms, 0 to 2000) and damping (0.3 to 1)');
    }
    if (m.press !== undefined) {
      var press = m.press && m.press.$value;
      if (isNum(press) && press >= 0.8 && press <= 1) out.press = press;
      else problems.push('motion: press must be a scale from 0.8 to 1');
    }
    if (m.stagger !== undefined) {
      var st = ms(m.stagger);
      if (isInt(st) && st >= 0 && st <= 200) out.stagger = st;
      else problems.push('motion: stagger must be a whole number of ms from 0 to 200');
    }
    return out;
  }

  // A locale template's own value for one part (tokens.locale.<part>.$value), or undefined.
  function localeOwn(t, part) {
    var l = t && t.tokens && t.tokens.locale;
    return l && l[part] && typeof l[part] === 'object' ? l[part].$value : undefined;
  }

  // The locale choice of an identity made before the element, from its numerals and calendar (the direction's): the
  // default template when it holds both, else the first template in the library's order that does, else the default
  // with adjustments carrying them. Its other parts are never written for such an identity (see Locale above).
  function legacyLocale(list, numerals, calendar) {
    var ordered = (list || []).filter(function (t) {
      return t.id === DEFAULTS.locale;
    });
    (list || []).forEach(function (t) {
      if (t.id !== DEFAULTS.locale) ordered.push(t);
    });
    for (var i = 0; i < ordered.length; i++) {
      if (localeOwn(ordered[i], 'numerals') === numerals && localeOwn(ordered[i], 'calendar') === calendar)
        return { template: ordered[i].id };
    }
    var s = { template: DEFAULTS.locale };
    var def = ordered[0] && ordered[0].id === DEFAULTS.locale ? ordered[0] : null;
    var ov = {};
    if (LOCALE.numerals.indexOf(numerals) !== -1 && localeOwn(def, 'numerals') !== numerals) ov.numerals = numerals;
    if (LOCALE.calendar.indexOf(calendar) !== -1 && localeOwn(def, 'calendar') !== calendar) ov.calendar = calendar;
    if (Object.keys(ov).length) s.overrides = ov;
    return s;
  }

  // A chosen locale template's five parts, each adjusted or the template's own; a value it cannot hold is refused.
  function localeParts(t, ov, problems) {
    var out = {};
    LOCALE_PARTS.forEach(function (p) {
      var v = hasOwn(ov, p) ? ov[p] : localeOwn(t, p);
      if (LOCALE[p].indexOf(v) === -1)
        problems.push('locale: the template has no ' + p + ' (tokens.locale.' + p + ': ' + LOCALE[p].join(', ') + ')');
      else out[p] = v;
    });
    return out;
  }

  // An account template's four parts (each adjusted or the template's own) → extensions.account; a value the identity
  // cannot hold is refused.
  function accountParts(t, ov, problems) {
    var a = (t && t.tokens && t.tokens.account) || {};
    var out = {};
    ['layout', 'method', 'providers', 'signup'].forEach(function (p) {
      var v;
      if (hasOwn(ov, p)) v = p === 'providers' ? providerList(ov[p] === '' ? [] : ov[p].split(',')) : ov[p];
      else if (p === 'providers') v = providerList(t && t.extras && t.extras.providers);
      else v = a[p] && typeof a[p] === 'object' ? a[p].$value : undefined;
      var ok = p === 'providers' ? Array.isArray(v) : ACCOUNT[p].indexOf(v) !== -1;
      if (!ok)
        problems.push(
          'account: the template has no ' +
            p +
            (p === 'providers'
              ? ' (extras.providers: a list of ' + PROVIDERS.join(', ') + ')'
              : ' (tokens.account.' + p + ': ' + ACCOUNT[p].join(', ') + ')')
        );
      else out[p] = p === 'providers' ? v.slice() : v;
    });
    return out;
  }

  /* A chart colors template's seeds (tokens.chart: categorical "1".."8", sequential start / end, diverging low / mid /
     high, each a #rrggbb color; extras.derive "brand" or nothing) as modes.chart takes them; a missing or unreadable
     seed is a problem. */
  function chartSpec(t, problems) {
    var c = (t && t.tokens && t.tokens.chart) || {};
    var seed = function (group, key) {
      var g = c[group];
      var v = g && g[key] && g[key].$value && hexValue(g[key].$value.hex);
      if (!v) problems.push('chart-colors: the template has no ' + group + '.' + key + ' color (#rrggbb)');
      return v;
    };
    var spec = { categorical: [], sequential: {}, diverging: {} };
    for (var i = 1; i <= 8; i++) spec.categorical.push(seed('categorical', String(i)));
    var extra = c.categorical
      ? Object.keys(c.categorical).filter(function (k) {
          return !/^[1-8]$/.test(k);
        })
      : [];
    if (extra.length)
      problems.push('chart-colors: the categorical colors are "1" to "8" (not ' + extra.join(', ') + ')');
    spec.sequential.start = seed('sequential', 'start');
    spec.sequential.end = seed('sequential', 'end');
    spec.diverging.low = seed('diverging', 'low');
    spec.diverging.mid = seed('diverging', 'mid');
    spec.diverging.high = seed('diverging', 'high');
    var derive = t && t.extras ? t.extras.derive : undefined;
    if (derive !== undefined && derive !== 'brand')
      problems.push('chart-colors: extras.derive must be "brand" (or left out)');
    if (derive === 'brand') spec.derive = 'brand';
    return spec;
  }

  // A chart and number style template's nine parts (each adjusted or the template's own); a value the identity cannot
  // hold is refused.
  function chartStyle(t, ov, problems) {
    var a = (t && t.tokens && t.tokens.charts) || {};
    var out = {};
    CHART_PARTS.forEach(function (p) {
      var v = hasOwn(ov, p) ? ov[p] : a[p] && typeof a[p] === 'object' ? a[p].$value : undefined;
      if (CHARTS[p].indexOf(v) === -1)
        problems.push('charts: the template has no ' + p + ' (tokens.charts.' + p + ': ' + CHARTS[p].join(', ') + ')');
      else out[p] = v;
    });
    return out;
  }

  /* The parts of a header template (tokens.header: sticky, mobileMenu) or a site extras template (tokens.site: whatsapp,
     announce, cookies, language, toTop, stickyCta), a first screen template (tokens.hero), a ready sections template
     (tokens.sections) or a store and payment template (tokens.commerce, and the list extras.payments), each adjusted or
     the template's own; a value the identity cannot hold is refused. */
  function partsOf(element, t, ov, problems) {
    var def = PARTED[element];
    var a = (t && t.tokens && t.tokens[def.group]) || {};
    var out = {};
    def.parts.forEach(function (p) {
      var k = kebab(p);
      var known = def.lists && def.lists[p];
      if (known) {
        // A list part: the adjustment is the list as text, the template's own is a list in extras.
        var lv = hasOwn(ov, k)
          ? knownList(known, ov[k] === '' ? [] : String(ov[k]).split(','))
          : knownList(known, t && t.extras && t.extras[p]);
        if (!lv)
          problems.push(
            element + ': the template has no ' + p + ' (extras.' + p + ': a list of ' + known.join(', ') + ')'
          );
        else out[p] = lv;
        return;
      }
      var v = hasOwn(ov, k) ? ov[k] : a[p] && typeof a[p] === 'object' ? a[p].$value : undefined;
      if (def.values[p].indexOf(v) === -1)
        problems.push(
          element +
            ': the template has no ' +
            p +
            ' (tokens.' +
            def.group +
            '.' +
            p +
            ': ' +
            def.values[p].join(', ') +
            ')'
        );
      else out[p] = v;
    });
    return out;
  }

  // A data tables template's layout (add-ons batch 7): on a narrow screen, cards or a sideways scroll; whether the
  // first column stays.
  function tableOf(t, problems) {
    var x = (t && t.extras) || {};
    if (TABLE_PHONE.indexOf(x.phone) === -1 || typeof x.stickyFirst !== 'boolean') {
      problems.push(
        'data-table: the template has no layout (extras.phone: scroll, cards; extras.stickyFirst: true, false)'
      );
      return null;
    }
    return { phone: x.phone, stickyFirst: x.stickyFirst };
  }

  // The choices' list, plus the add-ons that took their default (each once, in element order).
  function autoFilled(given, defaulted) {
    if (given !== undefined && !Array.isArray(given)) return given; // the identity checker names it
    var out = given ? given.slice() : [];
    defaulted.forEach(function (e) {
      if (out.indexOf(e) === -1) out.push(e);
    });
    return out;
  }

  /* ---------- main ---------- */

  function find(templates, element, id, problems) {
    var list = (templates && templates[element]) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    for (var e = 0; e < ELEMENTS.length; e++) {
      var other = (templates && templates[ELEMENTS[e]]) || [];
      for (var j = 0; j < other.length; j++) {
        if (other[j].id === id) {
          problems.push(element + ': "' + id + '" is a ' + ELEMENTS[e] + ' template');
          return null;
        }
      }
    }
    problems.push(element + ': "' + id + '" is not a published template');
    return null;
  }

  function readOverrides(element, given, problems) {
    var out = {};
    if (given === undefined) return out;
    if (!given || typeof given !== 'object' || Array.isArray(given)) {
      problems.push(element + ': overrides must be an object');
      return out;
    }
    var allowed = OVERRIDES[element] || {};
    Object.keys(given)
      .sort()
      .forEach(function (k) {
        if (!hasOwn(allowed, k)) {
          problems.push(
            element +
              ': "' +
              k +
              '" cannot be adjusted' +
              (Object.keys(allowed).length ? ' (only ' + Object.keys(allowed).join(', ') + ')' : '')
          );
          return;
        }
        var v = allowed[k][0](given[k]);
        if (v === undefined) problems.push(element + '.' + k + ': expected ' + allowed[k][1]);
        else out[k] = v;
      });
    return out;
  }

  function resolve(choices, data) {
    var problems = [];
    var lib = data || pageData();
    if (!lib || !lib.templates) throw ResolveError(['no library data (load picker/data or pass it)']);
    if (!choices || typeof choices !== 'object') throw ResolveError(['expected the choices object']);
    Object.keys(choices).forEach(function (k) {
      if (
        [
          'name',
          'selections',
          'project',
          'motion',
          'autoFilled',
          'leaveToAI',
          'layout',
          'details',
          'interfaceFlow',
          'blueprint'
        ].indexOf(k) === -1
      )
        problems.push('unknown choice "' + k + '"');
    });
    var project = choices.project === undefined ? {} : choices.project;
    if (!project || typeof project !== 'object' || Array.isArray(project)) {
      problems.push('project must be an object');
      project = {};
    }
    Object.keys(project).forEach(function (k) {
      if (k !== 'type' && k !== 'contrast') problems.push('project: unknown setting "' + k + '"');
    });
    var type = project.type === undefined ? 'web-app' : project.type;
    var level = project.contrast === undefined ? 'AA' : project.contrast;
    var motion = choices.motion === undefined ? 'subtle' : choices.motion;
    if (PROJECT_TYPES.indexOf(type) === -1) problems.push('project.type: expected one of ' + PROJECT_TYPES.join(', '));
    if (CONTRAST.indexOf(level) === -1) problems.push('project.contrast: expected AA or AAA');
    if (MOTION.indexOf(motion) === -1) problems.push('motion: expected one of ' + MOTION.join(', '));

    var sel = choices.selections;
    if (!sel || typeof sel !== 'object' || Array.isArray(sel))
      throw ResolveError(problems.concat(['selections must be an object']));
    Object.keys(sel).forEach(function (k) {
      if (ELEMENTS.indexOf(k) === -1) problems.push('selections: "' + k + '" is not an element');
    });

    var T = {};
    var O = {};
    var selections = {};
    var defaulted = [];
    var localeLegacy = false;
    var accountLegacy = false;
    // Charts (add-ons batch 4): an element the choices do not name gains nothing in the identity's files.
    var chartLegacy = {};
    // Websites (add-ons batch 5): the same, each of header, footer and site extras on its own.
    var siteLegacy = {};
    // Mobile apps (add-ons batch 6): the same, each of the app shell, the app icon and the app flows on its own.
    var appLegacy = {};
    // Web apps (add-ons batch 7): the same, each of the web app shell and the data tables on its own.
    var webLegacy = {};
    // Desktop apps (add-ons batch 7, part B1): the same for the desktop app shell.
    var deskLegacy = false;
    // Browser extensions (add-ons batch 8): the same, each of the look and the pages on its own.
    var extLegacy = {};
    ELEMENTS.forEach(function (element) {
      var s = sel[element];
      // An add-on the choices do not name at all (made before it existed): its default, filled automatically.
      if (!hasOwn(sel, element) && hasOwn(DEFAULTS, element)) {
        // Motion: the level the choices name (written before the element existed), else the default.
        var legacy = element === 'motion' && MOTION.indexOf(motion) !== -1 ? 'motion-' + motion : null;
        s = { template: legacy || DEFAULTS[element] };
        // Locale: the template that holds the numerals and calendar the direction gives (as before the element).
        if (element === 'locale' && T.direction) {
          var dx0 = T.direction.extras || {};
          s = legacyLocale(
            lib.templates.locale,
            O.direction.numerals || dx0.numerals,
            O.direction.calendar || dx0.calendar
          );
          localeLegacy = true;
        }
        // Account screens: the default, with no extensions.account (an identity made before the element).
        if (element === 'account') accountLegacy = true;
        if (element === 'chart-colors' || element === 'charts' || element === 'kpi') chartLegacy[element] = true;
        if (['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'].indexOf(element) !== -1)
          siteLegacy[element] = true;
        if (element === 'mobile-shell' || element === 'app-icon' || element === 'app-flows') appLegacy[element] = true;
        if (element === 'web-shell' || element === 'data-table') webLegacy[element] = true;
        if (element === 'desktop-shell') deskLegacy = true;
        if (element === 'ext-shell' || element === 'ext-pages') extLegacy[element] = true;
        defaulted.push(element);
      }
      if (!s || typeof s !== 'object' || typeof s.template !== 'string') {
        problems.push(element + ': no template chosen');
        return;
      }
      Object.keys(s).forEach(function (k) {
        if (k !== 'template' && k !== 'overrides') problems.push(element + ': unknown field "' + k + '"');
      });
      T[element] = find(lib.templates, element, s.template, problems);
      O[element] = readOverrides(element, s.overrides, problems);
      selections[element] = { template: s.template };
      if (Object.keys(O[element]).length) selections[element].overrides = O[element];
    });
    if (problems.length) throw ResolveError(problems);

    // Colors: both modes and the three ramps from the primary (and secondary) color.
    var c = T.colors.tokens.color || {};
    var primary = O.colors.primary || (c.primary && c.primary.$value && hexValue(c.primary.$value.hex));
    var secondary = O.colors.secondary || (c.secondary && c.secondary.$value && hexValue(c.secondary.$value.hex));
    if (!primary) problems.push('colors: the template has no primary color');
    // No secondary in the template means "derive one"; a secondary that cannot be read is an error.
    if (!O.colors.secondary && c.secondary !== undefined && !secondary)
      problems.push('colors: the template secondary color is not #rrggbb');
    var colorTokens = null;
    if (primary) {
      // The project's contrast level decides how far the derived text colors must reach (AA 4.5:1, AAA 7:1).
      var deriveOpts = { level: level, status: statusSeeds(T.status, problems) };
      if (secondary) deriveOpts.secondary = secondary;
      var d = modes.derive(primary, deriveOpts);
      colorTokens = { light: d.light, dark: d.dark, ramps: d.ramps };
    }
    // Chart colors: each mode's, from the template's seeds (and the primary, for "brand"), only when chosen.
    var chartColors = null;
    if (!chartLegacy['chart-colors']) {
      var spec = chartSpec(T['chart-colors'], problems);
      if (colorTokens && !problems.length) chartColors = modes.chart(spec, colorTokens);
    }

    var fonts = fontRoles(T.fonts, O.fonts, problems);
    var lh = (T['type-scale'].tokens && T['type-scale'].tokens.lineHeight) || {};
    // The template's own Arabic line height must be a default R-091 allows; only an explicit adjustment may leave 1.6..1.8.
    var arDefault = lh.ar && lh.ar.$value;
    if (!hasOwn(O['type-scale'], 'line-height-ar') && !(isNum(arDefault) && arDefault >= 1.6 && arDefault <= 1.8)) {
      problems.push('type-scale: the template Arabic line height must be from 1.6 to 1.8 (R-091)');
    }
    fonts.lineHeight = {
      ar: hasOwn(O['type-scale'], 'line-height-ar')
        ? O['type-scale']['line-height-ar']
        : plain(lh.ar, 'type-scale.lineHeight.ar', problems),
      en: hasOwn(O['type-scale'], 'line-height-en')
        ? O['type-scale']['line-height-en']
        : plain(lh.en, 'type-scale.lineHeight.en', problems)
    };

    var r = T.radius.tokens.radius || {};
    var radius = {};
    ['sm', 'md', 'lg'].forEach(function (k) {
      radius[k] = hasOwn(O.radius, k) ? O.radius[k] : px(r[k], 'radius.' + k, problems);
    });
    radius.full = 9999;

    var sh = T.shadows.tokens.shadow || {};
    var shadow = {};
    ['light', 'dark'].forEach(function (m) {
      shadow[m] = {};
      ['sm', 'md', 'lg'].forEach(function (k) {
        var layers = shadowLayers(sh[m] && sh[m][k], 'shadows.' + m + '.' + k, problems);
        shadow[m][k] = hasOwn(O.shadows, 'strength') ? strengthen(layers, O.shadows.strength) : layers;
      });
    });

    var dir = T.direction;
    var dx = dir.extras || {};
    var direction = plain(dir.tokens.direction, 'direction', problems);
    if (!hasOwn(LANGUAGE, direction)) problems.push('direction: expected rtl, ltr or both');
    var ix = T.icons.extras || {};

    // Motion: the template's level (the old enum) and its values; a level the choices also name must agree.
    var motionLevel = (T.motion.extras || {}).level;
    if (MOTION.indexOf(motionLevel) === -1)
      problems.push('motion: the template has no level (extras.level: ' + MOTION.join(', ') + ')');
    else if (choices.motion !== undefined && hasOwn(sel, 'motion') && choices.motion !== motionLevel)
      problems.push(
        'motion: the choices say "' +
          choices.motion +
          '" but the motion template "' +
          T.motion.id +
          '" is "' +
          motionLevel +
          '"'
      );
    var motionValues = motionSpec(T.motion, problems);

    // Numbers, dates and currency: an identity made before the locale element keeps the direction's numerals and
    // calendar, and gains none of the new parts (its files stay as they were); a chosen locale gives all five. An
    // older adjustment of the direction's numerals or calendar must then agree with it.
    var numerals = O.direction.numerals || dx.numerals;
    var calendar = O.direction.calendar || dx.calendar;
    var loc = null;
    if (!localeLegacy) {
      loc = localeParts(T.locale, O.locale, problems);
      ['numerals', 'calendar'].forEach(function (p) {
        if (hasOwn(O.direction, p) && hasOwn(loc, p) && O.direction[p] !== loc[p])
          problems.push(
            'direction.' +
              p +
              ' says "' +
              O.direction[p] +
              '" but the locale says "' +
              loc[p] +
              '" (choose it in the locale)'
          );
      });
      numerals = loc.numerals;
      calendar = loc.calendar;
    }

    // Account screens: only for a chosen account template (older choices gain nothing).
    var account = accountLegacy ? null : accountParts(T.account, O.account, problems);
    // Chart and number style: only for a chosen template.
    var style = chartLegacy.charts ? null : chartStyle(T.charts, O.charts, problems);
    // The header's behavior and the site extras: only for a chosen template.
    var headerParts = siteLegacy.header ? null : partsOf('header', T.header, O.header, problems);
    var extrasParts = siteLegacy['site-extras']
      ? null
      : partsOf('site-extras', T['site-extras'], O['site-extras'], problems);
    // The first screen and the ready sections (part B): only for a chosen template.
    var heroParts = siteLegacy.hero ? null : partsOf('hero', T.hero, O.hero, problems);
    var sectionParts = siteLegacy.sections ? null : partsOf('sections', T.sections, O.sections, problems);
    // Store and payment (part C): only for a chosen template.
    var commerceParts = siteLegacy.commerce ? null : partsOf('commerce', T.commerce, O.commerce, problems);
    // The app shell and the app icon (add-ons batch 6): only for a chosen template.
    var shellParts = appLegacy['mobile-shell']
      ? null
      : partsOf('mobile-shell', T['mobile-shell'], O['mobile-shell'], problems);
    var iconParts = appLegacy['app-icon'] ? null : partsOf('app-icon', T['app-icon'], O['app-icon'], problems);
    // The app's core screens (part B): the same.
    var flowsParts = appLegacy['app-flows'] ? null : partsOf('app-flows', T['app-flows'], O['app-flows'], problems);
    // The web app shell (add-ons batch 7): only for a chosen template.
    var webShellParts = webLegacy['web-shell'] ? null : partsOf('web-shell', T['web-shell'], O['web-shell'], problems);
    // How the data tables template lays a table out (its id goes in components.table): only for a chosen template.
    var tableLayout = webLegacy['data-table'] ? null : tableOf(T['data-table'], problems);
    // The desktop app shell (part B1): only for a chosen template.
    var deskShellParts = deskLegacy ? null : partsOf('desktop-shell', T['desktop-shell'], O['desktop-shell'], problems);
    // The browser extension's look and pages (batch 8): only for a chosen template.
    var extShellParts = extLegacy['ext-shell'] ? null : partsOf('ext-shell', T['ext-shell'], O['ext-shell'], problems);
    var extPagesParts = extLegacy['ext-pages'] ? null : partsOf('ext-pages', T['ext-pages'], O['ext-pages'], problems);
    // Light and dark (catalog plan, phase 1; B-032, B-072): the mode the app opens in and whether it offers a switch.
    // The default «follow the device, switch offered» is what the files always said, so it adds nothing.
    var modeTok = (T.modes.tokens && T.modes.tokens.mode) || {};
    var modeParts = {
      default: plain(modeTok.default, 'modes.default', problems),
      switch: plain(modeTok.switch, 'modes.switch', problems)
    };
    if (['system', 'light', 'dark'].indexOf(modeParts.default) === -1)
      problems.push('modes: the template default is not system, light or dark');
    if (['offered', 'none'].indexOf(modeParts.switch) === -1)
      problems.push('modes: the template switch is not offered or none');
    if (modeParts.default === 'system' && modeParts.switch === 'offered') modeParts = null;
    // The sizes the buttons, cards and icons templates draw with (B-036), so a builder does not guess them.
    var bt = (T.buttons.tokens && T.buttons.tokens.button) || {};
    var ct = (T.cards.tokens && T.cards.tokens.card) || {};
    var it = (T.icons.tokens && T.icons.tokens.icon) || {};
    var sizes = {
      button: {
        paddingBlock: px(bt.paddingBlock, 'buttons.paddingBlock', problems),
        paddingInline: px(bt.paddingInline, 'buttons.paddingInline', problems)
      },
      card: { padding: px(ct.padding, 'cards.padding', problems) },
      icon: { size: px(it.size, 'icons.size', problems) }
    };
    if (it.strokeWidth) sizes.icon.strokeWidth = plain(it.strokeWidth, 'icons.strokeWidth', problems);

    var identity = {
      schemaVersion: 1,
      name: choices.name,
      project: { language: LANGUAGE[direction], direction: direction, platform: 'web', type: type, contrast: level },
      tokens: {
        color: colorTokens,
        font: fonts,
        typeScale: typeScale(T['type-scale'], O['type-scale'], problems),
        radius: radius,
        shadow: shadow,
        spacing: spacing(T.spacing, O.spacing, problems)
      },
      extensions: {
        icons: {
          library: ix.library,
          weight: ix.weight,
          fill: O.icons.fill || ix.fill,
          container: O.icons.container || ix.container
        },
        components: { button: T.buttons.id, card: T.cards.id, input: T.inputs.id, alert: T.alerts.id },
        motion: motionLevel,
        motionSpec: motionValues,
        numerals: numerals,
        calendar: calendar,
        rtl: {
          logicalProperties: true,
          mirror: Array.isArray(dx.mirror) ? dx.mirror.slice() : dx.mirror,
          neverMirror: Array.isArray(dx.neverMirror) ? dx.neverMirror.slice() : dx.neverMirror
        }
      },
      selections: selections,
      autoFilled: autoFilled(choices.autoFilled, defaulted),
      leaveToAI: Array.isArray(choices.leaveToAI)
        ? choices.leaveToAI.slice()
        : choices.leaveToAI === undefined
          ? []
          : choices.leaveToAI
    };
    if (problems.length) throw ResolveError(problems);
    // Number cards: only for a chosen template (after the alerts, the schema's order).
    if (!chartLegacy.kpi) identity.extensions.components.kpi = T.kpi.id;
    // Header and footer: only for a chosen template (after the number cards, the schema's order).
    if (!siteLegacy.header) identity.extensions.components.header = T.header.id;
    if (!siteLegacy.footer) identity.extensions.components.footer = T.footer.id;
    // Data tables (add-ons batch 7): only for a chosen template (after the footer, the schema's order).
    if (!webLegacy['data-table']) identity.extensions.components.table = T['data-table'].id;
    // The three new parts sit after the calendar (the identity schema's order), only for a chosen locale; the account
    // screens after them, only for a chosen account template; then the charts, only for what was chosen.
    var chart = null;
    if (chartColors || style) {
      chart = {};
      if (chartColors) chart.colors = chartColors;
      if (style) chart.style = style;
    }
    var site = null;
    if (headerParts || extrasParts || heroParts || sectionParts || commerceParts) {
      site = {};
      if (headerParts) site.header = headerParts;
      if (extrasParts) site.extras = extrasParts;
      if (heroParts) site.hero = heroParts;
      if (sectionParts) site.sections = sectionParts;
      if (commerceParts) site.commerce = commerceParts;
    }
    var appExt = null;
    if (shellParts || iconParts || flowsParts) {
      appExt = {};
      if (shellParts) appExt.shell = shellParts;
      if (iconParts) appExt.icon = iconParts;
      if (flowsParts) appExt.flows = flowsParts;
    }
    var webApp = null;
    if (webShellParts || tableLayout) {
      webApp = {};
      if (webShellParts) webApp.shell = webShellParts;
      if (tableLayout) webApp.table = tableLayout;
    }
    var desktopApp = deskShellParts ? { shell: deskShellParts } : null;
    var browserExt = null;
    if (extShellParts || extPagesParts) {
      browserExt = {};
      if (extShellParts) browserExt.shell = extShellParts;
      if (extPagesParts) browserExt.pages = extPagesParts;
    }
    // The chosen parts' code (catalog plan, phase 5): builds from the pack drew a generic filled button, a boxed field
    // and a plain card whatever the user chose, because only the styles' ids reached the files. Their recipes (the
    // code the preview draws them with) now travel with the identity, for DESIGN.md and the style guide.
    var recipes = null;
    [
      ['button', 'buttons'],
      ['card', 'cards'],
      ['input', 'inputs'],
      ['alert', 'alerts']
    ].forEach(function (pair) {
      var t = T[pair[1]];
      if (!t || !t.recipe || typeof t.recipe.html !== 'string' || typeof t.recipe.css !== 'string') return;
      if (!t.recipe.html || !t.recipe.css) return;
      var r = { name: { ar: t.name.ar, en: t.name.en }, html: t.recipe.html, css: t.recipe.css };
      if (t.a11y && typeof t.a11y.reducedMotion === 'string' && t.a11y.reducedMotion)
        r.reducedMotion = t.a11y.reducedMotion;
      (recipes = recipes || {})[pair[0]] = r;
    });
    if (
      loc ||
      account ||
      chart ||
      site ||
      appExt ||
      webApp ||
      desktopApp ||
      browserExt ||
      modeParts ||
      sizes ||
      choices.layout !== undefined ||
      choices.details !== undefined ||
      choices.interfaceFlow !== undefined ||
      choices.blueprint !== undefined ||
      recipes
    ) {
      var ext = identity.extensions;
      var rtl = ext.rtl;
      delete ext.rtl;
      if (loc) {
        ext.currency = loc.currency;
        ext.phone = loc.phone;
        ext.address = loc.address;
      }
      if (account) ext.account = account;
      if (chart) ext.chart = chart;
      if (site) ext.site = site;
      if (appExt) ext.app = appExt;
      if (webApp) ext.webApp = webApp;
      if (desktopApp) ext.desktopApp = desktopApp;
      if (browserExt) ext.browserExt = browserExt;
      if (modeParts) ext.modes = modeParts;
      ext.sizes = sizes;
      if (choices.layout !== undefined) ext.layout = JSON.parse(JSON.stringify(choices.layout));
      if (choices.interfaceFlow !== undefined) ext.interfaceFlow = choices.interfaceFlow;
      if (choices.details !== undefined) ext.details = JSON.parse(JSON.stringify(choices.details));
      if (choices.blueprint !== undefined) ext.blueprint = JSON.parse(JSON.stringify(choices.blueprint));
      if (recipes) ext.recipes = recipes;
      ext.rtl = rtl;
    }

    // The returned identity always passes the identity checker (what the save servers also run).
    var verdict = validate.check('identity', identity);
    if (!verdict.valid) {
      throw ResolveError(
        verdict.errors.slice(0, 10).map(function (e) {
          return (e.instancePath || '/') + ': ' + e.message;
        })
      );
    }
    return identity;
  }

  return {
    resolve: resolve,
    ResolveError: ResolveError,
    ELEMENTS: ELEMENTS,
    DEFAULTS: DEFAULTS,
    MOTION: MOTION.slice(),
    // A motion template's values as extensions.motionSpec takes them, and what keeps it from being built.
    motionSpec: function (template) {
      var problems = [];
      var spec = motionSpec(template || {}, problems);
      return { spec: spec, problems: problems };
    },
    OVERRIDES: Object.keys(OVERRIDES),
    LOCALE: JSON.parse(JSON.stringify(LOCALE)),
    ACCOUNT: JSON.parse(JSON.stringify(ACCOUNT)),
    CHARTS: JSON.parse(JSON.stringify(CHARTS)),
    CHART_PARTS: CHART_PARTS.slice(),
    HEADER: JSON.parse(JSON.stringify(HEADER)),
    HEADER_PARTS: HEADER_PARTS.slice(),
    SITE_EXTRAS: JSON.parse(JSON.stringify(SITE_EXTRAS)),
    EXTRAS_PARTS: EXTRAS_PARTS.slice(),
    HERO: JSON.parse(JSON.stringify(HERO)),
    HERO_PARTS: HERO_PARTS.slice(),
    SECTIONS: JSON.parse(JSON.stringify(SECTIONS)),
    SECTION_PARTS: SECTION_PARTS.slice(),
    COMMERCE: JSON.parse(JSON.stringify(COMMERCE)),
    COMMERCE_PARTS: COMMERCE_PARTS.slice(),
    PAYMENTS: PAYMENTS.slice(),
    SHELL: JSON.parse(JSON.stringify(SHELL)),
    SHELL_PARTS: SHELL_PARTS.slice(),
    APP_ICON: JSON.parse(JSON.stringify(APP_ICON)),
    APP_ICON_PARTS: APP_ICON_PARTS.slice(),
    FLOWS: JSON.parse(JSON.stringify(FLOWS)),
    FLOWS_PARTS: FLOWS_PARTS.slice(),
    WEB_SHELL: JSON.parse(JSON.stringify(WEB_SHELL)),
    WEB_SHELL_PARTS: WEB_SHELL_PARTS.slice(),
    DESKTOP_SHELL: JSON.parse(JSON.stringify(DESKTOP_SHELL)),
    DESKTOP_SHELL_PARTS: DESKTOP_SHELL_PARTS.slice(),
    EXT_SHELL: JSON.parse(JSON.stringify(EXT_SHELL)),
    EXT_SHELL_PARTS: EXT_SHELL_PARTS.slice(),
    EXT_PAGES: JSON.parse(JSON.stringify(EXT_PAGES)),
    EXT_PAGES_PARTS: EXT_PAGES_PARTS.slice(),
    // A part's adjustment name (mobileMenu → mobile-menu).
    adjustment: kebab,
    // A header, site extras, first screen, ready sections, store and payment, app shell, app icon, app flows, web app
    // shell, desktop app shell, browser extension look or pages template's parts
    // (each adjusted or its own) and what keeps them from being read.
    partsOf: function (element, template, overrides) {
      var problems = [];
      var parts = PARTED[element] ? partsOf(element, template || {}, overrides || {}, problems) : {};
      if (!PARTED[element]) problems.push(element + ': has no parts');
      return { parts: parts, problems: problems };
    },
    // A chart colors template's seeds as modes.chart takes them, and what keeps them from being read.
    chartSpec: function (template) {
      var problems = [];
      var spec = chartSpec(template || {}, problems);
      return { spec: spec, problems: problems };
    },
    PROVIDERS: PROVIDERS.slice(),
    // A list of sign-in providers as the identity holds it (known ones, each once, in PROVIDERS' order), or undefined.
    providerList: providerList,
    // The providers adjustment as the choices hold it ("google,apple"; "" for none), or undefined.
    providerText: providerText,
    // The locale choice an identity made before the element is built with (its numerals and calendar).
    legacyLocale: legacyLocale
  };
});
