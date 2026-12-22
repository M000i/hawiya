/*
 * The description of the chosen identity, as plain text to copy into an AI builder (owner's request, 2026-11-30).
 * Browser: window.Hawiya.describe; Node: require.
 *
 *   text(identity, dict, templateName [, options]) -> the description, one line per fact, in the language of `dict`
 *     identity      a resolved identity (identity.schema.json), e.g. Hawiya.state.identity()
 *     dict          an interface dictionary (picker/i18n/ar.js or en.js); its 'describe.*' and 'element.*' texts
 *     templateName  function (element, id) -> the template's name in that language, or null when unknown
 *     options       { typeChosen: false } leaves out the project type the user has not chosen (default: said)
 *
 * Every word comes from the dictionary; this file adds only punctuation that both languages share (": ", "- ",
 * parentheses) and the values themselves (hex colors, px sizes, CSS shadows), which read the same in both.
 * Placeholders are filled as written, with no direction marks, so the copied text pastes cleanly anywhere.
 * Every key below is written out in full, so tests/i18n.test.js can see that each one exists and is used.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.describe = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  var ELEMENT = {
    colors: 'element.colors',
    modes: 'element.modes',
    fonts: 'element.fonts',
    'type-scale': 'element.typeScale',
    radius: 'element.radius',
    shadows: 'element.shadows',
    icons: 'element.icons',
    buttons: 'element.buttons',
    cards: 'element.cards',
    spacing: 'element.spacing',
    direction: 'element.direction',
    status: 'element.status',
    motion: 'element.motion',
    inputs: 'element.inputs',
    alerts: 'element.alerts',
    locale: 'element.locale',
    account: 'element.account',
    'chart-colors': 'element.chartColors',
    charts: 'element.charts',
    kpi: 'element.kpi',
    header: 'element.header',
    footer: 'element.footer',
    'site-extras': 'element.siteExtras',
    hero: 'element.hero',
    sections: 'element.sections',
    commerce: 'element.commerce',
    'mobile-shell': 'element.mobileShell',
    'app-icon': 'element.appIcon',
    'app-flows': 'element.appFlows',
    'web-shell': 'element.webShell',
    'data-table': 'element.dataTable',
    'desktop-shell': 'element.desktopShell',
    'ext-shell': 'element.extShell',
    'ext-pages': 'element.extPages'
  };
  var TYPE = {
    landing: 'describe.type.landing',
    website: 'describe.type.website',
    'web-app': 'describe.type.webApp',
    dashboard: 'describe.type.dashboard',
    'html-page': 'describe.type.htmlPage',
    'mobile-app': 'describe.type.mobileApp',
    'tablet-app': 'describe.type.tabletApp',
    'pos-kiosk': 'describe.type.posKiosk',
    'desktop-app': 'describe.type.desktopApp',
    'browser-extension': 'describe.type.browserExtension',
    email: 'describe.type.email'
  };
  // Built outside the browser: the px values are carried into the app's own styling ('describe.native').
  var NATIVE = { 'mobile-app': true, 'tablet-app': true, 'desktop-app': true };
  var LANGUAGE = { ar: 'describe.language.ar', en: 'describe.language.en', 'ar+en': 'describe.language.both' };
  var DIRECTION = { rtl: 'describe.direction.rtl', ltr: 'describe.direction.ltr', both: 'describe.direction.both' };
  var ROLE = {
    primary: 'describe.role.primary',
    onPrimary: 'describe.role.onPrimary',
    secondary: 'describe.role.secondary',
    onSecondary: 'describe.role.onSecondary',
    accentText: 'describe.role.accentText',
    background: 'describe.role.background',
    surface: 'describe.role.surface',
    onSurface: 'describe.role.onSurface',
    mutedText: 'describe.role.mutedText',
    border: 'describe.role.border',
    success: 'describe.role.success',
    warning: 'describe.role.warning',
    danger: 'describe.role.danger',
    info: 'describe.role.info'
  };
  var FONT_ROLE = { heading: 'describe.font.heading', body: 'describe.font.body', numerals: 'describe.font.numerals' };
  // 'describe.font.all' names the one line used when all three roles share their families.
  var WEIGHT = {
    thin: 'describe.weight.thin',
    light: 'describe.weight.light',
    regular: 'describe.weight.regular',
    bold: 'describe.weight.bold'
  };
  var FILL = { outline: 'describe.fill.outline', filled: 'describe.fill.filled', duotone: 'describe.fill.duotone' };
  var CONTAINER = {
    none: 'describe.container.none',
    circle: 'describe.container.circle',
    square: 'describe.container.square',
    rounded: 'describe.container.rounded'
  };
  var MOTION = {
    none: 'describe.motion.none',
    subtle: 'describe.motion.subtle',
    medium: 'describe.motion.medium',
    soft: 'describe.motion.soft',
    strong: 'describe.motion.strong'
  };
  var ICON = {
    arrow: 'describe.icon.arrow',
    chevron: 'describe.icon.chevron',
    undo: 'describe.icon.undo',
    redo: 'describe.icon.redo',
    clock: 'describe.icon.clock',
    play: 'describe.icon.play',
    check: 'describe.icon.check',
    media: 'describe.icon.media'
  };
  var DIGITS = { latn: 'describe.digits.latn', arab: 'describe.digits.arab' };
  var CALENDAR = {
    gregory: 'describe.calendar.gregory',
    'islamic-umalqura': 'describe.calendar.islamicUmalqura',
    both: 'describe.calendar.both'
  };
  var CURRENCY = {
    symbol: 'describe.currency.symbol',
    abbr: 'describe.currency.abbr',
    code: 'describe.currency.code',
    word: 'describe.currency.word'
  };
  var ADDRESS = { short: 'describe.address.short', full: 'describe.address.full' };
  var ACCOUNT_LAYOUT = {
    card: 'describe.account.layout.card',
    split: 'describe.account.layout.split',
    plain: 'describe.account.layout.plain',
    phone: 'describe.account.layout.phone',
    steps: 'describe.account.layout.steps'
  };
  var ACCOUNT_METHOD = {
    password: 'describe.account.method.password',
    otp: 'describe.account.method.otp',
    link: 'describe.account.method.link'
  };
  var PROVIDER = {
    google: 'describe.account.provider.google',
    apple: 'describe.account.provider.apple',
    nafath: 'describe.account.provider.nafath'
  };
  var SIGNUP = { short: 'describe.account.signup.short', full: 'describe.account.signup.full' };
  // The chart and number style's parts (add-ons batch 4), in words.
  var CHART_WORDS = {
    bars: { square: 'describe.charts.bars.square', rounded: 'describe.charts.bars.rounded' },
    lines: { straight: 'describe.charts.lines.straight', smooth: 'describe.charts.lines.smooth' },
    weight: { thin: 'describe.charts.weight.thin', bold: 'describe.charts.weight.bold' },
    area: { none: 'describe.charts.area.none', soft: 'describe.charts.area.soft' },
    grid: { none: 'describe.charts.grid.none', light: 'describe.charts.grid.light', full: 'describe.charts.grid.full' },
    labels: { axis: 'describe.charts.labels.axis', direct: 'describe.charts.labels.direct' },
    numbers: { full: 'describe.charts.numbers.full', compact: 'describe.charts.numbers.compact' },
    delta: {
      'arrow-color': 'describe.charts.delta.arrowColor',
      color: 'describe.charts.delta.color',
      text: 'describe.charts.delta.text'
    },
    live: { dot: 'describe.charts.live.dot', pulse: 'describe.charts.live.pulse', badge: 'describe.charts.live.badge' }
  };
  // The website elements' parts (add-ons batch 5), in words.
  var STICKY = {
    none: 'describe.header.sticky.none',
    sticky: 'describe.header.sticky.sticky',
    shrink: 'describe.header.sticky.shrink',
    'hide-on-scroll': 'describe.header.sticky.hide'
  };
  var MOBILE_MENU = {
    drawer: 'describe.header.menu.drawer',
    fullscreen: 'describe.header.menu.fullscreen',
    sheet: 'describe.header.menu.sheet'
  };
  var EXTRAS_WORDS = {
    whatsapp: {
      none: 'describe.extras.none',
      circle: 'describe.extras.whatsapp.circle',
      pill: 'describe.extras.whatsapp.pill'
    },
    announce: {
      none: 'describe.extras.none',
      static: 'describe.extras.announce.static',
      rotating: 'describe.extras.announce.rotating'
    },
    cookies: { none: 'describe.extras.none', bar: 'describe.extras.cookies.bar', card: 'describe.extras.cookies.card' },
    language: { text: 'describe.extras.language.text', short: 'describe.extras.language.short' },
    toTop: { none: 'describe.extras.none', button: 'describe.extras.toTop.button' },
    stickyCta: { none: 'describe.extras.none', mobile: 'describe.extras.stickyCta.mobile' }
  };
  // The first screen's and the ready sections' values (part B), in the gallery's words for them.
  var VALUE_WORDS = {
    split: 'gallery.v.split',
    centered: 'gallery.v.centered',
    overlay: 'gallery.v.overlay',
    product: 'gallery.v.product',
    form: 'gallery.v.form',
    type: 'gallery.v.type',
    video: 'gallery.v.video',
    start: 'gallery.v.start',
    center: 'gallery.v.center',
    shot: 'gallery.v.shot',
    shapes: 'gallery.v.shapes',
    none: 'gallery.v.none',
    one: 'gallery.v.one',
    two: 'gallery.v.two',
    logos: 'gallery.v.logos',
    rating: 'gallery.v.rating',
    grid: 'gallery.v.grid',
    list: 'gallery.v.list',
    alternating: 'gallery.v.alternating',
    cards: 'gallery.v.cards',
    quote: 'gallery.v.quote',
    accordion: 'gallery.v.accordion',
    'two-column': 'gallery.v.twoColumn',
    table: 'gallery.v.table',
    toggle: 'gallery.v.toggle',
    counters: 'gallery.v.counters',
    inline: 'gallery.v.inline',
    strip: 'gallery.v.strip',
    marquee: 'gallery.v.marquee',
    band: 'gallery.v.band',
    card: 'gallery.v.card',
    masonry: 'gallery.v.masonry',
    'before-after': 'gallery.v.beforeAfter',
    badge: 'gallery.v.badge',
    banner: 'gallery.v.banner',
    fade: 'gallery.v.fade',
    rise: 'gallery.v.rise',
    grow: 'gallery.v.grow',
    turn: 'gallery.v.turn',
    steps: 'gallery.v.steps'
  };
  var EXIT_WORDS = { none: 'describe.sections.exit.none', once: 'describe.sections.exit.once' };
  // The store and payment's values (part C), in the gallery's words for them.
  var COMMERCE_WORDS = {
    productCard: {
      classic: 'gallery.v.classic',
      minimal: 'gallery.v.minimal',
      overlay: 'gallery.v.overlayCard',
      list: 'gallery.v.row'
    },
    rating: { stars: 'gallery.v.stars', number: 'gallery.v.number' },
    cart: { drawer: 'gallery.v.drawer', page: 'gallery.v.page' },
    checkout: { 'one-page': 'gallery.v.onePage', steps: 'gallery.v.steps' },
    installments: {
      none: 'gallery.v.none',
      tabby: 'gallery.v.tabby',
      tamara: 'gallery.v.tamara',
      both: 'gallery.v.both'
    },
    invoice: { simple: 'gallery.v.simpleInvoice', vat: 'gallery.v.vatInvoice' }
  };
  var PAY_WORDS = {
    mada: 'gallery.pay.mada',
    applepay: 'gallery.pay.applepay',
    stcpay: 'gallery.pay.stcpay',
    visa: 'gallery.pay.visa',
    mastercard: 'gallery.pay.mastercard',
    cod: 'gallery.pay.cod'
  };
  // The mobile app's values (add-ons batch 6), in the gallery's words for them.
  var SHELL_WORDS = {
    platform: {
      ios: 'gallery.shell.platform.ios',
      android: 'gallery.shell.platform.android',
      unified: 'gallery.shell.platform.unified'
    },
    nav: {
      tabbar: 'gallery.shell.nav.tabbar',
      'tabbar-fab': 'gallery.shell.nav.tabbarFab',
      drawer: 'gallery.shell.nav.drawer',
      'top-tabs': 'gallery.shell.nav.topTabs'
    },
    header: {
      large: 'gallery.shell.header.large',
      inline: 'gallery.shell.header.inline',
      centered: 'gallery.shell.header.centered'
    },
    sheet: { half: 'gallery.shell.sheet.half', full: 'gallery.shell.sheet.full', card: 'gallery.shell.sheet.card' },
    list: { inset: 'gallery.shell.list.inset', plain: 'gallery.shell.list.plain', cards: 'gallery.shell.list.cards' },
    swipe: { on: 'gallery.shell.swipe.on', off: 'gallery.shell.swipe.off' },
    refresh: { on: 'gallery.shell.refresh.on', off: 'gallery.shell.refresh.off' },
    haptics: {
      none: 'gallery.shell.haptics.none',
      light: 'gallery.shell.haptics.light',
      rich: 'gallery.shell.haptics.rich'
    },
    touch: { 44: 'gallery.shell.touch.apple', 48: 'gallery.shell.touch.material' }
  };
  var ICON_WORDS = {
    icon: {
      gradient: 'gallery.appIcon.icon.gradient',
      flat: 'gallery.appIcon.icon.flat',
      'glyph-on-color': 'gallery.appIcon.icon.glyphOnColor',
      letter: 'gallery.appIcon.icon.letter',
      outline: 'gallery.appIcon.icon.outline'
    },
    splash: {
      logo: 'gallery.appIcon.splash.logo',
      'brand-fill': 'gallery.appIcon.splash.brandFill',
      shapes: 'gallery.appIcon.splash.shapes'
    },
    notification: {
      standard: 'gallery.appIcon.notification.standard',
      rich: 'gallery.appIcon.notification.rich'
    },
    glyph: {
      check: 'gallery.appIcon.glyph.check',
      home: 'gallery.appIcon.glyph.home',
      bell: 'gallery.appIcon.glyph.bell',
      clock: 'gallery.appIcon.glyph.clock',
      play: 'gallery.appIcon.glyph.play',
      user: 'gallery.appIcon.glyph.user'
    }
  };
  // The web app shell's values (add-ons batch 7), in the gallery's words for them.
  var WEB_SHELL_WORDS = {
    sidebar: {
      full: 'gallery.webShell.sidebar.full',
      rail: 'gallery.webShell.sidebar.rail',
      collapsible: 'gallery.webShell.sidebar.collapsible',
      top: 'gallery.webShell.sidebar.top'
    },
    topbar: {
      search: 'gallery.webShell.topbar.search',
      breadcrumbs: 'gallery.webShell.topbar.breadcrumbs',
      minimal: 'gallery.webShell.topbar.minimal'
    },
    density: { comfortable: 'gallery.webShell.density.comfortable', compact: 'gallery.webShell.density.compact' },
    palette: { on: 'gallery.webShell.palette.on', off: 'gallery.webShell.palette.off' },
    shortcuts: { on: 'gallery.webShell.shortcuts.on', off: 'gallery.webShell.shortcuts.off' },
    notifications: { panel: 'gallery.webShell.notifications.panel', page: 'gallery.webShell.notifications.page' },
    save: { auto: 'gallery.webShell.save.auto', manual: 'gallery.webShell.save.manual' },
    undo: { toast: 'gallery.webShell.undo.toast', none: 'gallery.webShell.undo.none' },
    offline: { banner: 'gallery.webShell.offline.banner', none: 'gallery.webShell.offline.none' }
  };
  var TABLE_PHONE_WORDS = { scroll: 'describe.dataTable.scroll', cards: 'describe.dataTable.cards' };
  // The desktop app shell's values (add-ons batch 7, part B1), in the gallery's words for them.
  var DESK_SHELL_WORDS = {
    platform: {
      macos: 'gallery.deskShell.platform.macos',
      windows: 'gallery.deskShell.platform.windows',
      neutral: 'gallery.deskShell.platform.neutral'
    },
    window: {
      unified: 'gallery.deskShell.window.unified',
      titled: 'gallery.deskShell.window.titled',
      frameless: 'gallery.deskShell.window.frameless'
    },
    sidebar: {
      translucent: 'gallery.deskShell.sidebar.translucent',
      solid: 'gallery.deskShell.sidebar.solid',
      none: 'gallery.deskShell.sidebar.none'
    },
    toolbar: {
      icons: 'gallery.deskShell.toolbar.icons',
      labels: 'gallery.deskShell.toolbar.labels'
    },
    statusbar: {
      on: 'gallery.deskShell.statusbar.on',
      off: 'gallery.deskShell.statusbar.off'
    },
    tabs: {
      on: 'gallery.deskShell.tabs.on',
      off: 'gallery.deskShell.tabs.off'
    },
    density: {
      comfortable: 'gallery.deskShell.density.comfortable',
      compact: 'gallery.deskShell.density.compact'
    },
    tray: {
      none: 'gallery.deskShell.tray.none',
      menubar: 'gallery.deskShell.tray.menubar'
    },
    badge: {
      on: 'gallery.deskShell.badge.on',
      off: 'gallery.deskShell.badge.off'
    },
    notify: {
      banner: 'gallery.deskShell.notify.banner',
      none: 'gallery.deskShell.notify.none'
    }
  };
  // The browser extension's look and pages (add-ons batch 8), in the gallery's words for them.
  var EXT_SHELL_WORDS = {
    popup: {
      standard: 'gallery.extShell.popup.standard',
      compact: 'gallery.extShell.popup.compact',
      wide: 'gallery.extShell.popup.wide'
    },
    layout: {
      tabs: 'gallery.extShell.layout.tabs',
      single: 'gallery.extShell.layout.single',
      list: 'gallery.extShell.layout.list'
    },
    icon: {
      glyph: 'gallery.extShell.icon.glyph',
      'glyph-on-color': 'gallery.extShell.icon.glyphOnColor',
      letter: 'gallery.extShell.icon.letter',
      outline: 'gallery.extShell.icon.outline'
    },
    badge: {
      count: 'gallery.extShell.badge.count',
      dot: 'gallery.extShell.badge.dot',
      none: 'gallery.extShell.badge.none'
    },
    badgeColor: {
      primary: 'gallery.extShell.badgeColor.primary',
      danger: 'gallery.extShell.badgeColor.danger',
      neutral: 'gallery.extShell.badgeColor.neutral'
    },
    settings: {
      options: 'gallery.extShell.settings.options',
      'side-panel': 'gallery.extShell.settings.sidePanel',
      both: 'gallery.extShell.settings.both'
    },
    inpage: {
      float: 'gallery.extShell.inpage.float',
      card: 'gallery.extShell.inpage.card',
      inline: 'gallery.extShell.inpage.inline',
      none: 'gallery.extShell.inpage.none'
    },
    browser: {
      chromium: 'gallery.extShell.browser.chromium',
      safari: 'gallery.extShell.browser.safari'
    }
  };
  var EXT_PAGES_WORDS = {
    welcome: {
      steps: 'gallery.extPages.welcome.steps',
      single: 'gallery.extPages.welcome.single',
      none: 'gallery.extPages.welcome.none'
    },
    permissions: {
      explain: 'gallery.extPages.permissions.explain',
      'dialog-only': 'gallery.extPages.permissions.dialogOnly'
    },
    contextMenu: {
      single: 'gallery.extPages.contextMenu.single',
      submenu: 'gallery.extPages.contextMenu.submenu'
    },
    omnibox: {
      on: 'gallery.extPages.omnibox.on',
      off: 'gallery.extPages.omnibox.off'
    },
    newtab: {
      none: 'gallery.extPages.newtab.none',
      minimal: 'gallery.extPages.newtab.minimal',
      dashboard: 'gallery.extPages.newtab.dashboard'
    },
    siteToggle: {
      popup: 'gallery.extPages.siteToggle.popup',
      options: 'gallery.extPages.siteToggle.options',
      both: 'gallery.extPages.siteToggle.both'
    },
    whatsNew: {
      page: 'gallery.extPages.whatsNew.page',
      'badge-dot': 'gallery.extPages.whatsNew.badgeDot',
      none: 'gallery.extPages.whatsNew.none'
    },
    uninstall: {
      survey: 'gallery.extPages.uninstall.survey',
      simple: 'gallery.extPages.uninstall.simple',
      none: 'gallery.extPages.uninstall.none'
    }
  };
  var FLOWS_WORDS = {
    welcome: {
      swipe: 'gallery.flows.welcome.swipe',
      single: 'gallery.flows.welcome.single',
      video: 'gallery.flows.welcome.video'
    },
    permissions: { 'pre-prompt': 'gallery.flows.permissions.prePrompt', inline: 'gallery.flows.permissions.inline' },
    biometric: {
      face: 'gallery.flows.biometric.face',
      fingerprint: 'gallery.flows.biometric.fingerprint',
      both: 'gallery.flows.biometric.both'
    },
    paywall: {
      plans: 'gallery.flows.paywall.plans',
      compare: 'gallery.flows.paywall.compare',
      single: 'gallery.flows.paywall.single'
    },
    rating: { stars: 'gallery.flows.rating.stars', thumbs: 'gallery.flows.rating.thumbs' },
    offline: { banner: 'gallery.flows.offline.banner', screen: 'gallery.flows.offline.screen' },
    update: { soft: 'gallery.flows.update.soft', forced: 'gallery.flows.update.forced' }
  };
  var SHADOW = { light: 'describe.shadow.light', dark: 'describe.shadow.dark' };
  // The formats of numbers, dates and phone numbers (core/locale.js), read when needed.
  function localeFormats() {
    if (typeof module === 'object' && module.exports && typeof require === 'function') return require('./locale.js');
    var g = typeof self !== 'undefined' ? self : this;
    return (g && g.Hawiya && g.Hawiya.locale) || null;
  }

  function designDetails() {
    if (typeof module === 'object' && module.exports) return require('./design-details.js');
    return (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).designDetails;
  }

  function interfaceSystem() {
    if (typeof module === 'object' && module.exports) return require('./interface-system.js');
    return (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).interfaceSystem;
  }

  function blueprints() {
    if (typeof module === 'object' && module.exports) return require('./blueprints.js');
    return (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).blueprints;
  }

  function patterns() {
    if (typeof module === 'object' && module.exports) return require('./patterns.js');
    return (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).patterns;
  }

  function generate() {
    if (typeof module === 'object' && module.exports) return require('./generate.js');
    return (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).generate;
  }

  function text(identity, dict, templateName, options) {
    var typeChosen = !(options && options.typeChosen === false);
    if (!identity || typeof identity !== 'object') throw new Error('Hawiya.describe: no identity');
    if (!dict || typeof dict !== 'object') throw new Error('Hawiya.describe: no dictionary');
    var nameOf =
      typeof templateName === 'function'
        ? templateName
        : function () {
            return null;
          };

    function t(key, params) {
      if (!hasOwn(dict, key)) throw new Error('Hawiya.describe: missing text ' + key);
      return dict[key].replace(/\{([a-zA-Z]+)\}/g, function (all, name) {
        return params && hasOwn(params, name) ? String(params[name]) : all;
      });
    }
    // A value from a fixed list in its words; a value the list does not know is shown as it is.
    function word(table, value) {
      return hasOwn(table, value) ? t(table[value]) : String(value);
    }
    var sep = t('export.listSeparator');
    function list(items) {
      return items.join(sep);
    }
    function px(n) {
      return String(n) + 'px';
    }

    var tokens = identity.tokens;
    var ext = identity.extensions;
    var project = identity.project;
    var out = [];
    function line(s) {
      out.push('- ' + s);
    }
    function pair(label, value) {
      line(label + ': ' + value + '.');
    }
    function chosenName(element) {
      var sel = identity.selections && identity.selections[element];
      return sel ? nameOf(element, sel.template) : null;
    }
    // "Colors — Blue and violet:", with "adjusted" when a value was changed on top of the template.
    function head(label, element) {
      out.push('');
      var name = element ? chosenName(element) : null;
      if (!name) return out.push(label + ':');
      var sel = identity.selections[element];
      var adjusted = sel.overrides && Object.keys(sel.overrides).length > 0;
      out.push(label + ' — ' + name + (adjusted ? sep + t('describe.adjusted') : '') + ':');
    }

    out.push(t('describe.intro', { name: identity.name }));

    head(t('describe.project'));
    if (typeChosen) {
      line(t('describe.projectType', { type: word(TYPE, project.type) }));
      if (NATIVE[project.type]) line(t('describe.native'));
    }
    line(
      t('describe.projectLanguage', {
        language: word(LANGUAGE, project.language),
        direction: word(DIRECTION, project.direction)
      })
    );
    line(t('describe.contrast', { level: project.contrast, ratio: project.contrast === 'AAA' ? '7' : '4.5' }));

    if (ext.layout) {
      var layoutHeading = t('describe.layout');
      var english = options && options.lang ? options.lang === 'en' : !/[\u0600-\u06FF]/.test(layoutHeading);
      var layoutLang = english ? 'en' : 'ar';
      head(layoutHeading);
      line(ext.layout.name[layoutLang] + ' — ' + ext.layout.description[layoutLang]);
    }

    var color = tokens.color;
    head(t(ELEMENT.colors), 'colors');
    Object.keys(ROLE).forEach(function (role) {
      var light = color.light[role];
      var dark = color.dark[role];
      line(
        light === dark
          ? t('describe.colorSame', { role: t(ROLE[role]), value: light })
          : t('describe.color', { role: t(ROLE[role]), light: light, dark: dark })
      );
    });
    var modes = chosenName('modes');
    if (modes) pair(t(ELEMENT.modes), modes);
    var status = chosenName('status');
    if (status) pair(t(ELEMENT.status), status);

    var font = tokens.font;
    head(t(ELEMENT.fonts), 'fonts');
    var families = function (role) {
      var f = font[role] || {};
      return [f.arabic || '', f.latin || ''].join('|');
    };
    // One line when headings, body and numbers share the same families.
    var roles =
      families('heading') === families('body') && families('body') === families('numerals')
        ? { heading: 'describe.font.all' }
        : FONT_ROLE;
    Object.keys(roles).forEach(function (role) {
      var f = font[role] || {};
      var label = t(roles[role]);
      if (f.arabic && f.latin && f.arabic !== f.latin) {
        line(t('describe.fontBoth', { role: label, arabic: f.arabic, latin: f.latin }));
      } else if (f.arabic || f.latin) {
        line(t('describe.fontOne', { role: label, family: f.arabic || f.latin }));
      }
    });
    if (font.lineHeight) line(t('describe.lineHeight', { ar: font.lineHeight.ar, en: font.lineHeight.en }));

    var scale = tokens.typeScale;
    head(t(ELEMENT['type-scale']), 'type-scale');
    line(t('describe.scaleBase', { base: scale.base, ratio: scale.ratio }));
    line(t('describe.scaleSteps', { steps: list(scale.steps.map(px)) }));

    var radius = tokens.radius;
    head(t(ELEMENT.radius), 'radius');
    line(t('describe.radius', { sm: px(radius.sm), md: px(radius.md), lg: px(radius.lg) }));

    head(t(ELEMENT.shadows), 'shadows');
    Object.keys(SHADOW).forEach(function (mode) {
      var s = tokens.shadow[mode];
      line(t(SHADOW[mode], { sm: shadowCss(s.sm), md: shadowCss(s.md), lg: shadowCss(s.lg) }));
    });
    function shadowCss(layers) {
      if (!layers || layers.length === 0) return t('describe.noShadow');
      return (
        '`' +
        layers
          .map(function (l) {
            return (
              (l.inset ? 'inset ' : '') + [l.x, l.y, l.blur, l.spread].map(px).join(' ') + ' ' + rgb(l.color, l.alpha)
            );
          })
          .join(', ') +
        '`'
      );
    }

    var spacing = tokens.spacing;
    head(t(ELEMENT.spacing), 'spacing');
    line(t('describe.spacing', { unit: px(spacing.unit), scale: list(spacing.scale.map(px)) }));

    var icons = ext.icons;
    head(t(ELEMENT.icons), 'icons');
    line(
      t('describe.icons', {
        library: icons.library,
        weight: word(WEIGHT, icons.weight),
        fill: word(FILL, icons.fill),
        container: word(CONTAINER, icons.container)
      })
    );
    // The icon size and stroke of the chosen template (catalog plan, phase 1; B-036).
    var sizes = generate().partSizes(identity); // the sizes the chosen parts draw, as the pack's files give them
    if (sizes)
      line(
        hasOwn(sizes.icon, 'strokeWidth')
          ? t('describe.iconSizeStroke', { size: px(sizes.icon.size), stroke: sizes.icon.strokeWidth })
          : t('describe.iconSize', { size: px(sizes.icon.size) })
      );

    head(t('describe.components'));
    ['buttons', 'cards', 'inputs', 'alerts'].forEach(function (element) {
      var name = chosenName(element);
      if (name) pair(t(ELEMENT[element]), name);
    });
    // Number cards (add-ons batch 4): only for an identity that chose them (older ones are described as before).
    var kpiName = ext.components && ext.components.kpi ? chosenName('kpi') : null;
    if (kpiName) line(t('describe.kpi', { name: kpiName }));
    if (sizes)
      line(
        t('describe.sizes', {
          block: px(sizes.button.paddingBlock),
          inline: px(sizes.button.paddingInline),
          card: px(sizes.card.padding)
        })
      );
    line(t('describe.motion', { motion: word(MOTION, ext.motion) }));

    head(t(ELEMENT.direction), 'direction');
    line(t('describe.logical'));
    if (project.direction !== 'ltr' && ext.rtl) {
      line(
        t('describe.mirror', {
          mirror: list(
            ext.rtl.mirror.map(function (m) {
              return word(ICON, m);
            })
          ),
          never: list(
            ext.rtl.neverMirror.map(function (m) {
              return word(ICON, m);
            })
          )
        })
      );
    }
    // An identity made before the locale element (no currency, phone or address): its digits and calendar here, as
    // before. A chosen locale has its own part below, one line for each of its parts (add-ons batch 2).
    var hasLocale = hasOwn(ext, 'currency') || hasOwn(ext, 'phone') || hasOwn(ext, 'address');
    if (!hasLocale)
      line(t('describe.numerals', { digits: word(DIGITS, ext.numerals), calendar: word(CALENDAR, ext.calendar) }));
    else {
      var L = localeFormats();
      // The samples in the dictionary's language (the Arabic one writes Arabic letters).
      var lang = /[\u0600-\u06FF]/.test(t('describe.notes')) ? 'ar' : 'en';
      head(t(ELEMENT.locale), 'locale');
      line(t('describe.locale.numerals', { digits: word(DIGITS, ext.numerals) }));
      line(
        t('describe.locale.calendar', {
          calendar: word(CALENDAR, ext.calendar),
          sample: L ? L.sampleDate(lang, ext.numerals, ext.calendar) : ''
        })
      );
      line(
        t('describe.locale.currency', {
          currency: word(CURRENCY, ext.currency),
          english: t(ext.currency === 'symbol' ? 'describe.currency.englishSymbol' : 'describe.currency.englishSar')
        })
      );
      line(
        t('describe.locale.phone', { sample: L ? L.phone('0501234567', lang, ext.numerals, ext.phone) : ext.phone })
      );
      line(t('describe.locale.address', { address: word(ADDRESS, ext.address) }));
      line(t('describe.locale.mixed'));
    }

    // The account screens (add-ons batch 3), one line, only for an identity that chose them.
    var acc = ext.account;
    if (acc && typeof acc === 'object') {
      head(t(ELEMENT.account), 'account');
      line(
        t('describe.account', {
          layout: word(ACCOUNT_LAYOUT, acc.layout),
          method: word(ACCOUNT_METHOD, acc.method),
          providers:
            Array.isArray(acc.providers) && acc.providers.length
              ? list(
                  acc.providers.map(function (p) {
                    return word(PROVIDER, p);
                  })
                )
              : t('describe.account.provider.none'),
          signup: word(SIGNUP, acc.signup)
        })
      );
    }

    // The charts (add-ons batch 4): one line each for the chart colors and the chart and number style, only for an
    // identity that chose them.
    var chart = ext.chart && typeof ext.chart === 'object' ? ext.chart : {};
    if (chart.colors) {
      var cl = chart.colors.light;
      head(t(ELEMENT['chart-colors']), 'chart-colors');
      line(
        t('describe.chartColors', {
          series: list(cl.categorical),
          low: cl.sequential[0],
          high: cl.sequential[cl.sequential.length - 1],
          divLow: cl.diverging[0],
          divMid: cl.diverging[1],
          divHigh: cl.diverging[2]
        })
      );
    }
    if (chart.style) {
      var cs = chart.style;
      head(t(ELEMENT.charts), 'charts');
      line(
        t('describe.charts', {
          bars: word(CHART_WORDS.bars, cs.bars),
          lines: word(CHART_WORDS.lines, cs.lines),
          weight: word(CHART_WORDS.weight, cs.weight),
          area: word(CHART_WORDS.area, cs.area),
          grid: word(CHART_WORDS.grid, cs.grid),
          labels: word(CHART_WORDS.labels, cs.labels),
          numbers: word(CHART_WORDS.numbers, cs.numbers),
          delta: word(CHART_WORDS.delta, cs.delta),
          live: word(CHART_WORDS.live, cs.live)
        })
      );
    }

    // The website (add-ons batch 5): one line each for the header and menu, the footer and the site extras, only for
    // an identity that chose them.
    var comp = ext.components || {};
    var site = ext.site && typeof ext.site === 'object' ? ext.site : {};
    var headerName = comp.header ? chosenName('header') : null;
    var footerName = comp.footer ? chosenName('footer') : null;
    if (headerName || footerName || site.extras || site.hero || site.sections || site.commerce)
      head(t('describe.site'));
    if (headerName && site.header)
      line(
        t('describe.header', {
          name: headerName,
          sticky: word(STICKY, site.header.sticky),
          menu: word(MOBILE_MENU, site.header.mobileMenu)
        })
      );
    if (footerName) line(t('describe.footer', { name: footerName }));
    if (site.extras) {
      var xw = {};
      Object.keys(EXTRAS_WORDS).forEach(function (k) {
        xw[k] = word(EXTRAS_WORDS[k], site.extras[k]);
      });
      line(t('describe.siteExtras', xw));
    }
    // Part B: the first screen and the ready sections, one line each, only for an identity that chose them.
    if (site.hero) {
      var hw = { name: chosenName('hero') };
      ['layout', 'align', 'media', 'cta', 'trust'].forEach(function (k) {
        hw[k] = word(VALUE_WORDS, site.hero[k]);
      });
      line(t('describe.hero', hw));
    }
    if (site.sections) {
      var sw = { name: chosenName('sections') };
      // An identity without motion: its sections are simply there, whatever their part says.
      var m = ext.motionSpec;
      var noMotion = !!(m && m.spring && !(m.spring.response > 0));
      Object.keys(site.sections).forEach(function (k) {
        var v = (k === 'reveal' || k === 'story') && noMotion ? 'none' : site.sections[k];
        sw[k] = k === 'exitOffer' ? word(EXIT_WORDS, v) : word(VALUE_WORDS, v);
      });
      line(t('describe.sections', sw));
      // The scroll story (phase 9), only where there is one.
      if (site.sections.story && site.sections.story !== 'none' && !noMotion)
        line(t('describe.sections.story', { story: sw.story }));
    }
    // Part C: the store and payment, one line, only for an identity that chose it.
    if (site.commerce) {
      var cw = { name: chosenName('commerce') };
      Object.keys(COMMERCE_WORDS).forEach(function (k) {
        cw[k] = word(COMMERCE_WORDS[k], site.commerce[k]);
      });
      var pays = Array.isArray(site.commerce.payments) ? site.commerce.payments : [];
      cw.payments = pays.length
        ? list(
            pays.map(function (p) {
              return word(PAY_WORDS, p);
            })
          )
        : t('describe.commerce.payments.none');
      line(t('describe.commerce', cw));
    }

    // The mobile app (add-ons batch 6): one line each for the app shell, the app icon and the core screens (part B),
    // only for an identity that chose them.
    var app = ext.app && typeof ext.app === 'object' ? ext.app : {};
    if (app.shell || app.icon || app.flows) head(t('describe.app'));
    [
      ['shell', 'mobile-shell', SHELL_WORDS, 'describe.mobileShell'],
      ['icon', 'app-icon', ICON_WORDS, 'describe.appIcon'],
      ['flows', 'app-flows', FLOWS_WORDS, 'describe.appFlows']
    ].forEach(function (d) {
      var parts = app[d[0]];
      if (!parts) return;
      var w = { name: chosenName(d[1]) };
      Object.keys(d[2]).forEach(function (k) {
        w[k] = word(d[2][k], parts[k]);
      });
      line(t(d[3], w));
    });

    // The web app (add-ons batch 7): one line each for the web app shell and the data tables, only for an identity
    // that chose them.
    var web = ext.webApp && typeof ext.webApp === 'object' ? ext.webApp : {};
    var tableId = ext.components && ext.components.table;
    if (web.shell || tableId) head(t('describe.webApp'));
    if (web.shell) {
      var ww = { name: chosenName('web-shell') };
      Object.keys(WEB_SHELL_WORDS).forEach(function (k) {
        ww[k] = word(WEB_SHELL_WORDS[k], web.shell[k]);
      });
      line(t('describe.webShell', ww));
    }
    if (tableId) {
      var lay = web.table || {};
      line(
        t(lay.stickyFirst ? 'describe.dataTable.sticky' : 'describe.dataTable', {
          name: chosenName('data-table'),
          phone: word(TABLE_PHONE_WORDS, lay.phone === 'cards' ? 'cards' : 'scroll')
        })
      );
    }

    // The desktop app (part B1): one line for the desktop app shell, only for an identity that chose it.
    var desk = ext.desktopApp && typeof ext.desktopApp === 'object' ? ext.desktopApp : {};
    if (desk.shell) {
      head(t('describe.desktopApp'));
      var dw = { name: chosenName('desktop-shell') };
      Object.keys(DESK_SHELL_WORDS).forEach(function (k) {
        dw[k] = word(DESK_SHELL_WORDS[k], desk.shell[k]);
      });
      dw.mod = desk.shell.platform === 'windows' ? 'Ctrl' : '\u2318';
      line(t('describe.desktopShell', dw));
    }

    // The browser extension (add-ons batch 8): one line each for its look and its pages, only for what was chosen.
    var bx = ext.browserExt && typeof ext.browserExt === 'object' ? ext.browserExt : {};
    if (bx.shell || bx.pages) head(t('describe.browserExt'));
    [
      ['shell', 'ext-shell', EXT_SHELL_WORDS, 'describe.extShell'],
      ['pages', 'ext-pages', EXT_PAGES_WORDS, 'describe.extPages']
    ].forEach(function (x) {
      var got = bx[x[0]];
      if (!got) return;
      var xw = { name: chosenName(x[1]) };
      Object.keys(x[2]).forEach(function (k) {
        xw[k] = word(x[2][k], got[k]);
      });
      line(t(x[3], xw));
    });

    if (ext.details) {
      var detailLang = options && options.lang === 'en' ? 'en' : 'ar';
      head(t('describe.details'));
      designDetails()
        .selected(ext.details)
        .forEach(function (entry) {
          line(
            entry.detail.label[detailLang] +
              ' — ' +
              entry.option.label[detailLang] +
              '. ' +
              entry.option.guidance[detailLang]
          );
        });
    }

    if (ext.interfaceFlow) {
      var flow = interfaceSystem().contract(ext.interfaceFlow, options && options.lang === 'en' ? 'en' : 'ar');
      if (flow) {
        head(flow.title);
        line(flow.summary);
        [
          [flow.labels.screens, flow.screens],
          [flow.labels.states, flow.states]
        ].forEach(function (section) {
          head(section[0]);
          section[1].forEach(function (entry) {
            line(entry.name + ' \u2014 ' + entry.rule);
          });
        });
        head(flow.labels.acceptance);
        flow.acceptance.forEach(line);
      }
    }

    // The screens and features the user kept (blueprints.js): a short list here; DESIGN.md has each screen in full.
    var plan =
      ext.blueprint && blueprints() ? blueprints().contract(ext, options && options.lang === 'en' ? 'en' : 'ar') : null;
    if (plan) {
      var comma = options && options.lang === 'en' ? ', ' : '\u060c ';
      head(plan.labels.title + ' \u2014 ' + plan.title);
      line(plan.summary);
      // A screen whose layout is a pattern (patterns.js) says the form it takes, as a bound screen says its variant.
      var shapes = patterns()
        ? patterns().contract(
            ext,
            identity.project && identity.project.type,
            options && options.lang === 'en' ? 'en' : 'ar'
          )
        : null;
      var formOf = function (id) {
        var hit = shapes
          ? shapes.screens.filter(function (x) {
              return x.screen === id;
            })[0]
          : null;
        return hit ? hit.form : null;
      };
      plan.screens.forEach(function (scr) {
        var shape = scr.variant || formOf(scr.id);
        line(scr.name + (shape ? ' (' + shape + ')' : '') + ' \u2014 ' + scr.purpose);
      });
      if (plan.left.length) line(plan.labels.left + ': ' + plan.left.join(comma) + '.');
      if (plan.features.length)
        line(
          plan.labels.features +
            ': ' +
            plan.features
              .map(function (f) {
                return f.name;
              })
              .join(comma) +
            '.'
        );
      line(t('describe.blueprintMore'));
    }

    var auto = identity.autoFilled || [];
    var leave = identity.leaveToAI || [];
    var element = function (e) {
      return word(ELEMENT, e);
    };
    head(t('describe.notes'));
    if (auto.length) line(t('describe.autoFilled', { list: list(auto.map(element)) }));
    if (leave.length) line(t('describe.leaveToAI', { list: list(leave.map(element)) }));
    line(t('describe.outro'));

    return out.join('\n') + '\n';
  }

  function rgb(hex, alpha) {
    var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex));
    if (!m) return String(hex);
    var parts = [m[1], m[2], m[3]]
      .map(function (h) {
        return parseInt(h, 16);
      })
      .join(' ');
    return typeof alpha === 'number' && alpha < 1 ? 'rgb(' + parts + ' / ' + alpha + ')' : 'rgb(' + parts + ')';
  }

  return { text: text };
});
