/*
 * Preview engine (task 2.6, R-028/R-029). Browser: window.Hawiya.preview.
 * Load generate.js, the scenes (picker/scenes/*.js) and the library data first.
 *
 *   preview.mount(hostElement)   creates the Shadow DOM (tool styles and scene styles never mix)
 *   preview.render(identity)     redraws the current scene with that identity (call on every change)
 *   preview.setLang('ar'|'en')   preview language (independent of the tool's interface language)
 *   preview.setMode('light'|'dark')
 *   preview.lang() / preview.mode() / preview.scene()
 *   preview.visit(scene, screen)  opens a screen of an example (the «Screens» panel)
 *
 * The identity reaches the scene only as the CSS variables tokens.css would hold (generate.cssVariables), so
 * the preview shows what the exported files say. Button and card come from the chosen library recipes by id;
 * recipe placeholders ({label}, {title}, {body}) are filled as text, never parsed as HTML (in a value, placeholder
 * or aria-label attribute too, as plain attribute text).
 * Form fields and alerts (add-ons batch 1) follow the chosen inputs and alerts templates: their recipe CSS is in every
 * scene, and a scene builds the controls with ctx.input and the messages with ctx.alert (below), whose class names
 * the recipes style (.hw-field, .hw-input, .hw-select, .hw-check, .hw-radio, .hw-switch; .hw-alert, .hw-toast).
 * Until the user picks a preview language or mode, they follow the identity: its project language, and the
 * default mode of its "modes" template (system = the device's setting).
 *
 * The examples work like the products they show (owner's request, 2026-11-30: «as if it were a real experience»):
 * pages switch, menus and windows open, fields take typing, switches switch. A scene keeps what the user did in it
 * (its state) while the page is open: a new identity, language or mode redraws it as it was. What a scene gets for
 * that, besides the drawing helpers:
 *   ctx.state         the scene's own object (scene.start() makes the first one); the review page gets a fresh one
 *   ctx.set(patch)    merges into the state (or runs patch(state)) and redraws the scene; the element with the focus
 *                     (found again by its data-k), the caret in a field and inner scrolls (data-scroll) are kept
 *   ctx.keep(patch)   merges into the state without redrawing (what a field holds while it is typed into)
 *   ctx.later(ms, fn) runs fn(state) after a while and redraws, if the scene is still on screen (a toast fading)
 *   ctx.layer         a box that stays at the top of the stage's window while the example scrolls: dialogs, side
 *                     panels and toasts go in it, sized by var(--sc-view), the height of the window
 *   ctx.live          false where nothing can be clicked (the library review page)
 *   ctx.reveal(sel)   scrolls the stage's window (only it, never the page) to the scene's element that matches the
 *                     selector, or to the top for 0: a menu link to a section, a new page shown from its start
 *   ctx.view          the window's height in pixels (also var(--sc-view), and var(--sc-view-n) as a plain number)
 *   ctx.input(kind, o) a form control in the identity's inputs template. kind: 'text' | 'textarea' | 'select' give
 *                     <label class="hw-field"><span>o.label</span><control></label> (o.bare: the control alone, for
 *                     a scene with its own label), the control an <input class="hw-input" type="o.type">, a
 *                     <textarea class="hw-input"> or a <select class="hw-select"> of o.options (texts; o.selected:
 *                     the chosen index); o.value, o.placeholder. 'check' | 'radio' | 'switch' give
 *                     <label class="hw-check"><input type="checkbox"><span>o.label</span></label> (a radio with
 *                     o.name, a switch with role="switch"), ticked with o.checked. The scene finds the control in it.
 *   ctx.alert(kind, title, body [, o])
 *                     a message in the identity's alerts template. kind 'success' | 'warning' | 'danger' | 'info':
 *                     <div class="hw-alert hw-alert--kind" role="status|alert"> with the identity's icon for it, the
 *                     title (strong) and the body (p), each left out when empty; 'toast': <div class="hw-toast"
 *                     role="status"> with an icon (o.icon, a check by default) and the title as its text: the scene
 *                     adds its keys (class hw-toast-action). o.role overrides the role.
 *   ctx.money(n [, opts]) an amount in the identity's currency (add-ons batch 2): <bdi class="hw-money"> with the
 *                     number in the identity's digits and the unit on its left (the riyal sign as SAMA's SVG with a
 *                     name, ر.س, SAR or ريال; SAR on English pages); opts go to Intl.NumberFormat
 *   ctx.moneyText(n [, opts]) the same as plain text (an aria-label, a placeholder: the sign is written ر.س / SAR)
 *   ctx.date(d [, opts])  a Date in the identity's calendar and digits (dateStyle long unless opts names fields);
 *                     the calendar "both" gives the Hijri date, «الموافق» (" / " in English), then the
 *                     Gregorian one; ctx.dates(d [, opts]) gives them as a list, ctx.dateSeparator joins them
 *   ctx.tel(sample)   a Saudi phone number (0501234567, +966…) as the identity writes it (050 123 4567 or
 *                     +966 50 123 4567) in <bdi dir="ltr">, so it stays left to right in Arabic text; ctx.telText(sample)
 *                     the same as text. (ctx.phone is the iPhone frame, below.)
 *   ctx.address(sample) a national address ({ short, building, street, district, city, postal, extra }, names as
 *                     { ar, en }): the short code in <bdi dir="ltr">, or the full address, as the identity chooses
 *   ctx.rich(text, values) a sentence with {placeholders} whose values may be nodes (ctx.money...), as a fragment
 *   ctx.account       the identity's account screens (add-ons batch 3): { layout, method, providers, signup }, its own
 *                     or, for an identity made before the element, the ones the template it is built with gives
 *   ctx.provider(p)   a sign-in provider's glyph (google, apple, nafath; core/providers.js) for the identity's icons
 *   ctx.chart         the identity's charts (add-ons batch 4): { colors: { categorical: [8], sequential: [5],
 *                     diverging: [low, mid, high] } of the scene's mode, style: { bars, lines, weight, area, grid,
 *                     labels, numbers, delta, live } } (its own, or for an identity made before the elements the
 *                     defaults', as the galleries show). The scene also gets them as CSS variables: --color-chart-1..8,
 *                     --color-chart-seq-1..5, --color-chart-div-low / -mid / -high
 *   ctx.compact(n [, opts]) a number as the chart style writes numbers: compact (1.25M, «١٫٢٥ مليون») when its numbers
 *                     part says so, else in full; in the identity's digits (core/locale.js)
 *   ctx.delta(pct [, o]) a change in percent (12.5 = 12.5%) as the chart style marks it: <span class="hw-delta"> with
 *                     ▲ / ▼ and the status color (arrow-color), a sign and the color (color) or a sign only (text), and
 *                     hidden words for a screen reader («ارتفاع ١٢٫٥٪»); o.inverse: a fall is the good news (costs).
 *                     ctx.deltaText(pct) gives { dir, arrow, text, colored, label } as text
 *   ctx.kpi(label, value, delta, opts) a number card in the identity's number cards template (class contract .hw-kpi,
 *                     -label, -value, -delta --up/--down, -spark, -target, -icon): value a number (ctx.compact), a text
 *                     or a node (ctx.money); delta a percent or null; opts.icon a meaning (ctx.icon), opts.spark a list of
 *                     numbers (a small line in the chart style), opts.target 0..1 (a bar to the target, with
 *                     opts.targetLabel), opts.inverse as for ctx.delta
 *   ctx.liveMark([o]) the «مباشر» / "Live" marker as the chart style draws it (dot, pulse or badge): <span
 *                     class="hw-live" data-live>; o.label replaces the word. (ctx.live stays the boolean above.)
 *   ctx.chartPath(points [, digits]) an SVG path's d through [[x, y], ...], straight or smooth as the chart style says
 *                     (a smooth curve never overshoots a value). The scene's wrapper also carries the style's drawing
 *                     parts (data-chart-bars, -lines, -weight, -area, -grid, -labels) and these variables: --chart-end
 *                     (a bar's value-end corner: 4px or 0), --chart-stroke (2px or 3px), --chart-area (0 or 0.16, the
 *                     opacity of the area under a line), --chart-grid (value grid lines; transparent for none) and
 *                     --chart-grid-x (category grid lines, only for the full grid). Direct labels: ctx.chart.style.labels
 *   ctx.site          the identity's website parts (add-ons batch 5): { header: { template, sticky, mobileMenu,
 *                     collapse, search }, footer: { template, layout, blocks: [{ name, optional }] }, extras: { whatsapp,
 *                     announce, cookies, language, toTop, stickyCta }, hero: { layout, align, media, cta, trust },
 *                     sections: { features, testimonials, faq, pricing, stats, logos, cta, team, gallery, contact,
 *                     compare, guarantee, reveal, exitOffer }, commerce: { productCard, rating, cart, checkout,
 *                     payments: [..], installments, invoice } } (its own, or for an identity made before the elements
 *                     the ones its templates would give)
 *   ctx.hero(c), ctx.section(kind, c), ctx.sectionNav(items, o), ctx.exitOffer(o)
 *                     the website kit's part B (scenes/blocks.js): the first screen and the twelve ready sections in the
 *                     identity's looks, the sticky in-page nav and the exit offer
 *   ctx.story(o)      the scroll story in the identity's shape, or null (scenes/story.js; launch and promo)
 *   ctx.pages(seen)   from page to page: a card's picture that grows into its page, the way back, a list whose things
 *                     go to their new places (scenes/pages.js; store, blog and site)
 *   ctx.rating(value, count, o), ctx.payBadges(o), ctx.installments(total, o), ctx.productCard(c), ctx.invoice(o),
 *   ctx.qr(), ctx.shareCard(o), ctx.emailPreview(o)
 *                     the website kit's part C (scenes/shop.js): the store and payment pieces in the identity's looks,
 *                     and the extra pages' share card and email preview
 *   ctx.colors        the identity's colors in the scene's mode (tokens.color.light / .dark); ctx.contrastLevel AA | AAA
 *   ctx.header(o), ctx.footer(o), ctx.whatsapp(o), ctx.announce(items, o), ctx.cookies(o), ctx.langSwitch(o),
 *   ctx.toTop(o), ctx.stickyCta(label, o)
 *                     the website kit (scenes/web.js): the header and menu and the footer in the identity's recipes
 *                     (their CSS is in every scene, with the kit's behaviors), and the site extras as it chooses them
 *   ctx.onScroll(fn)  fn(top, before) each time the stage's window scrolls while this drawing is on screen (the
 *                     header's solid and hidden states, the cookie notice, the back-to-top key); ctx.scrollTop() is
 *                     where the window is now (0 on the review page)
 *   ctx.icons         the identity's icons (extensions.icons), for the brand glyphs (core/brands.js); ctx.glyph(meaning)
 *                     an icon of the identity's library without its container (for a key that frames it itself)
 *   ctx.phone(o), ctx.android(o), ctx.mac(o), ctx.macWindow(o), ctx.browser(o)
 *                     device frames (scenes/devices.js: an iPhone, an Android phone, a computer's desktop and window, a
 *                     browser) for a scene that says scene.device ('phone', 'mac' or 'browser'): it then gets their
 *                     styles, and is drawn again when the window's height changes (the full-screen key)
 *   ctx.motion        the identity's motion (extensions.motionSpec: durations, easings, distance, and since phase 8 the
 *                     spring, press and stagger), or null; the scene also has them as --motion-* CSS variables
 *   ctx.app           the app kit (add-ons batch 6, scenes/app-kit.js): a phone app's screens written once and drawn as
 *                     iOS, Android (Material Design 3) or the identity's own look, as the identity's app shell says;
 *                     ctx.app.shell, ctx.app.icon and ctx.app.flows are the identity's app shell, app icon and core app
 *                     screens (its own, or for an identity made before the elements the ones their default templates
 *                     give); the core screens are drawn by ctx.app.welcome, prePrompt, systemAsk, bioSignIn,
 *                     biometric, passcode, paywall, ratePrompt, offline and updatePrompt. Its styles come with
 *                     the device frames'. ctx.ramps: the identity's three color ramps (tokens.color.ramps); ctx.brandColors: its
 *                     light mode's colors (the app icon's, the same in both modes)
 *   ctx.pos           the point of sale and kiosk kit (catalog plan, phase 7, scenes/pos-kit.js): product tiles, the
 *                     order, the number pad, payment, the receipt, offline sales, a kiosk's attract screen and idle
 *                     timer, on the counter's screen with its card reader or an upright kiosk (ctx.counter, ctx.kiosk)
 *   ctx.email         the email kit (catalog plan, phase 7, scenes/email-kit.js): a mail app with its inbox, on a
 *                     computer or in an iPhone, pictures shown or blocked, and the email's parts as the pack's ready
 *                     emails (js/core/email.js) draw them
 *   ctx.tablet        the tablet kit (catalog plan, phase 7, scenes/tablet-kit.js): a tablet app's sidebar, columns,
 *                     popovers, form sheets, keyboard shortcuts and floating toolbar, in an iPad or an Android tablet
 *                     as the identity's app shell says (ctx.ipad, ctx.androidTablet)
 *   ctx.shell         the web app kit (add-ons batch 7, scenes/webapp-kit.js): a web app's frame (sidebar, top bar,
 *                     main area) and its behaviours (command palette, shortcuts, notifications, the save state, undo,
 *                     offline, a spotlight tour, an onboarding checklist), drawn as the identity's web app shell says;
 *                     ctx.shell.parts is that shell (its own, or for an identity made before the element the one its
 *                     template gives). Its styles are in every scene.
 *   ctx.windows(o), ctx.winWindow(o)
 *                     a Windows 11 desktop and window (add-ons batch 7, part B1; scenes/devices.js), in CSS only
 *   ctx.desk          the desktop app kit (add-ons batch 7, part B1, scenes/desktop-kit.js): a computer app's frame,
 *                     window, toolbar, side column, status bar, tabs, context menus, settings, about and update
 *                     windows, a tray window, a badge and notifications, drawn on a Mac, on Windows or neutral as the
 *                     identity's desktop app shell says; ctx.desk.parts is that shell (its own, or for an identity
 *                     made before the element the default template's). Its styles come with the device frames'.
 *   ctx.ext           the browser extension kit (add-ons batch 8, part A, scenes/ext-kit.js): an extension's toolbar
 *                     key and badge, popup, side panel, options page, in-page parts, right-click item, install,
 *                     welcome, new tab, address-bar suggestions, news, site switch and goodbye page, drawn as the
 *                     identity's extension look and pages say; ctx.ext.shell and ctx.ext.pages are those (their own,
 *                     or for an identity made before the elements the ones their templates give). Its styles come
 *                     with the device frames'.
 *   ctx.table(o)      a data table in the identity's data tables template (class contract .hw-table, .hw-th, .hw-td,
 *                     .hw-tr, .hw-table-bar, .hw-table-empty, .hw-pager; the recipe's CSS is in every scene): sorting,
 *                     filters and search, row selection with bulk actions, pages, an empty state, a loading skeleton,
 *                     a sticky header, cards or a sideways scroll on a narrow screen (scenes/webapp-kit.js)
 *
 * The keyboard (so the choices under the stage stay a few Tab presses away): the example's keys and fields are out of
 * the page's Tab order until the user enters the example: a click in it, or Enter on the stage's window (which is a
 * tab stop while the example has controls, app.js). Inside, Tab goes through the example; Esc (when nothing in the
 * example used it, a dialog closing say) or leaving it puts them out of the order again.
 *   preview.hasControls()   true when the scene on screen has something to press or type into
 *   preview.enter()         lets the keyboard into the example and focuses its first control
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});

  var BASE = [
    ':host { all: initial; display: block; }',
    '.scene { box-sizing: border-box; min-block-size: 100%; container: scene / inline-size; font-family: var(--font-body); font-size: var(--sc-body);',
    '  line-height: var(--line-height); color: var(--color-on-surface); background: var(--color-background);',
    // The frame (edge, corner, clipping) is the tool's, on the host element (picker.css .preview); nothing here
    // reads a --pk- name. Rules the tool puts on the host element itself win over :host, so the scene resets what
    // it would inherit.
    '  font-style: normal; font-weight: 400; letter-spacing: normal; word-spacing: normal; text-transform: none;',
    '  text-align: start; text-indent: 0; white-space: normal; visibility: visible; }',
    '.scene *, .scene *::before, .scene *::after { box-sizing: border-box; }',
    // Icons (task 2.12): sized to the text; meanings in the mirror list turn around in right-to-left text (R-093).
    '.hw-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.25em; block-size: 1.25em; vertical-align: -0.25em; }',
    '.hw-icon svg { inline-size: 100%; block-size: 100%; }',
    '.hw-icon--circle, .hw-icon--square, .hw-icon--rounded { inline-size: 2em; block-size: 2em; padding: 0.4em; background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.hw-icon--circle { border-radius: 50%; }',
    '.hw-icon--rounded { border-radius: var(--radius-md); }',
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg { transform: scaleX(-1); }',
    // Keyboard focus is always visible, in the identity's own focus-ring color (3:1 or more; task 2.22).
    '.scene :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    // The layer for dialogs, side panels and toasts: it takes no room and stays at the top of the stage's window.
    '.sc-layer { position: sticky; inset-block-start: 0; z-index: 30; block-size: 0; }',
    '.sc-layer > * { position: absolute; inset-inline: 0; inset-block-start: 0; block-size: var(--sc-view); }',
    // Charts (add-ons batch 4): a change mark (ctx.delta), the live marker (ctx.liveMark) and text only a screen reader
    // says. Colors for meaning are the status colors, which read as text on the page in both modes.
    '.hw-sr { position: absolute; inline-size: 1px; block-size: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }',
    '.hw-delta { display: inline-flex; align-items: center; gap: 0.2em; font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.hw-delta-arrow { font-size: 0.75em; }',
    '.hw-delta--up { color: var(--color-success); }',
    '.hw-delta--down { color: var(--color-danger); }',
    '.hw-live { display: inline-flex; align-items: center; gap: 0.4em; font-size: 0.85em; font-weight: 600; color: var(--color-on-surface); white-space: nowrap; }',
    '.hw-live-dot { position: relative; flex: none; inline-size: 0.55em; block-size: 0.55em; border-radius: 50%; background: var(--color-success); }',
    '.hw-live[data-live="pulse"] .hw-live-dot::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--color-success); animation: hw-live-pulse 1.6s ease-out infinite; }',
    '@keyframes hw-live-pulse { from { transform: scale(1); opacity: 0.6; } to { transform: scale(2.6); opacity: 0; } }',
    '.hw-live[data-live="badge"] { padding-block: 0.1em; padding-inline: 0.55em; color: var(--color-danger); border: 1px solid currentColor; border-radius: var(--radius-full); text-transform: none; }',
    '.hw-live[data-live="badge"] .hw-live-dot { background: currentColor; }',
    // The chart style's parts as variables a scene draws with (the wrapper carries data-chart-bars, -lines, -weight,
    // -area, -grid and -labels): the corner of a bar's value end, a line's width, the opacity of the area under a
    // line, the color of the value grid lines and of the category grid lines (drawn only by the full grid).
    '.scene { --chart-end: 4px; --chart-stroke: 2px; --chart-area: 0; --chart-grid: var(--color-border); --chart-grid-x: transparent; }',
    '.scene[data-chart-bars="square"] { --chart-end: 0px; }',
    '.scene[data-chart-weight="bold"] { --chart-stroke: 3px; }',
    '.scene[data-chart-area="soft"] { --chart-area: 0.16; }',
    '.scene[data-chart-grid="none"] { --chart-grid: transparent; }',
    '.scene[data-chart-grid="full"] { --chart-grid: var(--color-control-border); --chart-grid-x: var(--color-border); }',
    // The page's own «reduce motion» rule does not reach inside this shadow root: the scene repeats it.
    '@media (prefers-reduced-motion: reduce) { .scene *, .scene *::before, .scene *::after { transition: none !important; animation: none !important; } }'
  ].join('\n');

  var host = null;
  var shadow = null;
  var identity = null;
  var sceneName = 'landing';
  var regularScene = sceneName;
  var chosen = { lang: null, mode: null }; // null = follow the identity
  var memory = {}; // scene name → what the user did in it, kept while the page is open
  var inside = false; // the keyboard is inside the example: its controls are in the Tab order
  var drawing = false; // a redraw is replacing the example (its focus moves on without leaving)
  // The main scenes use matching visual choices. Behavioral variants have independent interactive examples
  // in the detail picker so exploring a success, error or modal leaves the current scene's state alone.
  var DETAIL_STYLES = {
    'layout-grid': [
      '.scene :is(.sc-main, .sc-page, .st-main, .bl-main) { inline-size: 100%; max-inline-size: var(--detail-layout-grid-content-max); margin-inline: auto; }',
      '.scene :is(.hw-grid, .st-grid, .hw-hero-in, .bl-hero) { gap: var(--detail-layout-grid-gutter); }'
    ],
    'surface-layers': [
      '.scene :is(.hw-card, .st-card, .hw-feature-card) { border-color: var(--detail-surface-layers-card-border); box-shadow: var(--detail-surface-layers-card-shadow); }'
    ],
    'image-treatment': [
      '.scene :is(.bl-hero > .bl-art, .bl-card > .bl-art, .st-card-pic .st-art, .hw-product-pic) { aspect-ratio: var(--detail-image-treatment-aspect-ratio); }',
      '.scene :is(.hw-hero-media, .st-card-pic, .bl-figure) img { object-fit: var(--detail-image-treatment-object-fit); object-position: var(--detail-image-treatment-object-position); }'
    ],
    'interaction-states': [
      '.scene :is(button, a[href], input, select, textarea, [tabindex]):focus-visible { outline: var(--detail-interaction-states-focus-width) solid var(--color-focus-ring); outline-offset: var(--detail-interaction-states-focus-offset); }'
    ],
    'borders-dividers': [
      '.scene :is(.hw-card, .st-card, .hw-feature-card) { border-width: var(--detail-borders-dividers-width); border-style: var(--detail-borders-dividers-style); }',
      '.scene hr { border-width: 0; border-block-start: var(--detail-borders-dividers-divider-width) var(--detail-borders-dividers-divider-style) var(--color-border); }'
    ],
    'section-backgrounds': [
      '.scene :is(.hw-cta, .st-news) { background-image: var(--detail-section-backgrounds-image); background-size: var(--detail-section-backgrounds-size); }'
    ],
    'badges-tags': [
      '.scene :is(.st-badges, .bl-taglist) { gap: var(--detail-badges-tags-gap); }',
      '.scene :is(.st-badge, .hw-product-badge, .bl-taglist > button) { border-radius: var(--detail-badges-tags-radius); }'
    ],
    'long-form-content': [
      '.scene .bl-text { max-inline-size: var(--detail-long-form-content-measure); gap: var(--detail-long-form-content-paragraph-gap); }',
      '.scene .bl-text .bl-quote { border-inline-start-width: var(--detail-long-form-content-quote-border); }'
    ]
  };

  // The brand on the examples, in the preview's language (B-093): a ready identity's Arabic name shows as its English
  // name in an English preview; a name the user typed shows as typed.
  function brandName(name, lang) {
    if (lang !== 'en') return name;
    var ready = (H.data && H.data.identities) || [];
    for (var i = 0; i < ready.length; i++) if (ready[i].name && ready[i].name.ar === name) return ready[i].name.en;
    return name;
  }

  function detailCss(settings) {
    return Object.keys(DETAIL_STYLES)
      .filter(function (id) {
        return settings && settings[id];
      })
      .flatMap(function (id) {
        return DETAIL_STYLES[id];
      })
      .join('\n');
  }

  var FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';
  // What the drawing on screen asked to hear when the stage's window scrolls (ctx.onScroll), and where it was.
  var scrollFns = [];
  var lastTop = 0;

  function template(element, id) {
    return H.library.find(element, id);
  }

  function autoLang(id) {
    return id && id.project.language === 'en' ? 'en' : 'ar';
  }

  function autoMode(id) {
    var m = id && template('modes', id.selections.modes && id.selections.modes.template);
    var d = m && m.tokens && m.tokens.mode && m.tokens.mode.default && m.tokens.mode.default.$value;
    if (d === 'light' || d === 'dark') return d;
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function lang() {
    return chosen.lang || autoLang(identity);
  }
  function mode() {
    return chosen.mode || autoMode(identity);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* A library recipe as DOM, rebuilt node by node from the allow-list (recipe.js): the recipe's markup is never
     inserted as such (parsed in an inert document, so nothing in it can load or run). Values go in as text only.
     A recipe outside the allow-list is not drawn: a plain element with the label stands in. */
  var FILLED = ['value', 'placeholder', 'aria-label']; // attributes whose {placeholders} are filled (as text)
  function fill(text, values) {
    return text.replace(/\{([a-z]+)\}/gi, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }
  function fromRecipe(recipe, values) {
    var plain = el('span', null, values.label || values.title || '');
    if (!H.recipe || !recipe || H.recipe.check(recipe).length) return plain;
    var doc = document.implementation.createHTMLDocument('');
    var box = doc.createElement('div');
    box.innerHTML = recipe.html; // an inert document: no image loads, no handler runs
    function copy(src) {
      if (src.nodeType === 3) return document.createTextNode(fill(src.nodeValue, values));
      if (src.nodeType !== 1 || src.namespaceURI !== 'http://www.w3.org/1999/xhtml') return null;
      var name = src.localName;
      if (!H.recipe.isTag(name)) return null;
      var n = document.createElement(name);
      Array.prototype.forEach.call(src.attributes, function (a) {
        if (H.recipe.isAttribute(a.name))
          n.setAttribute(a.name, FILLED.indexOf(a.name) !== -1 ? fill(a.value, values) : a.value);
      });
      Array.prototype.forEach.call(src.childNodes, function (c) {
        var k = copy(c);
        if (k) n.appendChild(k);
      });
      return n;
    }
    var first = box.firstElementChild ? copy(box.firstElementChild) : null;
    return first || plain;
  }

  /* The icon of each message in an alerts recipe (or ctx.alert): the identity's icon library, without its container
     (the alerts template frames its icons itself). A meaning for each status; a toast shows a check. */
  var ALERT_ICON = { success: 'check', warning: 'bell', danger: 'close', info: 'bell', toast: 'check' };
  function alertIcon(id, meaning) {
    var tpl = id && template('icons', id.selections.icons && id.selections.icons.template);
    var ext = id && id.extensions;
    var node =
      tpl && H.icons
        ? H.icons.render(tpl, meaning, { fill: ext.icons.fill, container: 'none', mirror: ext.rtl.mirror })
        : null;
    return node || el('span', 'hw-icon');
  }
  function alertIcons(node, id) {
    if (!node || !node.querySelectorAll) return node;
    Array.prototype.forEach.call(node.querySelectorAll('.hw-alert'), function (a) {
      var box = a.querySelector('.hw-alert-icon');
      var kind = (/(?:^|\s)hw-alert--([a-z]+)/.exec(a.className) || [])[1];
      if (box && !box.firstChild && ALERT_ICON[kind]) box.appendChild(alertIcon(id, ALERT_ICON[kind]));
    });
    Array.prototype.forEach.call(node.querySelectorAll('.hw-toast-icon'), function (box) {
      if (!box.firstChild) box.appendChild(alertIcon(id, ALERT_ICON.toast));
    });
    return node;
  }

  // The identity's inputs or alerts template (or the default one, for an identity made before the element).
  function addon(id, element, key) {
    var ext = id.extensions.components || {};
    var chosen = ext[key] || (id.selections[element] && id.selections[element].template);
    var t = chosen ? template(element, chosen) : null;
    if (!t && H.resolve && H.resolve.DEFAULTS) t = template(element, H.resolve.DEFAULTS[element]);
    return t;
  }

  // A form control (ctx.input): built from the class contract the inputs recipes style, as DOM, text as text.
  function inputNode(kind, o) {
    o = o || {};
    var control;
    if (kind === 'check' || kind === 'radio' || kind === 'switch') {
      var box = el('label', 'hw-' + kind);
      control = el('input');
      control.type = kind === 'radio' ? 'radio' : 'checkbox';
      if (kind === 'switch') control.setAttribute('role', 'switch');
      if (o.name) control.name = o.name;
      control.checked = !!o.checked;
      if (o.checked) control.setAttribute('checked', '');
      box.appendChild(control);
      if (o.label != null) box.appendChild(el('span', null, o.label));
      return box;
    }
    if (kind === 'select') {
      control = el('select', 'hw-select');
      (o.options || []).forEach(function (text, i) {
        var opt = el('option', null, text);
        opt.value = String(i);
        if (i === o.selected) opt.selected = true;
        control.appendChild(opt);
      });
    } else if (kind === 'textarea') {
      control = el('textarea', 'hw-input');
    } else {
      control = el('input', 'hw-input');
      control.type = o.type || 'text';
    }
    if (o.value != null && kind !== 'select') control.value = o.value;
    if (o.placeholder != null) control.placeholder = o.placeholder;
    if (o.bare) return control;
    var field = el('label', 'hw-field');
    field.appendChild(el('span', null, o.label == null ? '' : o.label));
    field.appendChild(control);
    return field;
  }

  // A message (ctx.alert): the class contract the alerts recipes style.
  function alertNode(id, kind, title, body, o) {
    o = o || {};
    if (kind === 'toast') {
      var toast = el('div', 'hw-toast');
      toast.setAttribute('role', o.role || 'status');
      var ti = el('span', 'hw-toast-icon');
      ti.appendChild(alertIcon(id, o.icon || ALERT_ICON.toast));
      toast.appendChild(ti);
      toast.appendChild(el('span', 'hw-toast-text', title == null ? '' : title));
      return toast;
    }
    var k = ALERT_ICON[kind] && kind !== 'toast' ? kind : 'info';
    var a = el('div', 'hw-alert hw-alert--' + k);
    a.setAttribute('role', o.role || (k === 'danger' ? 'alert' : 'status'));
    var icon = el('span', 'hw-alert-icon');
    icon.appendChild(alertIcon(id, o.icon || ALERT_ICON[k]));
    a.appendChild(icon);
    var text = el('div', 'hw-alert-text');
    if (title) text.appendChild(el('strong', 'hw-alert-title', title));
    if (body) text.appendChild(el('p', 'hw-alert-body', body));
    a.appendChild(text);
    return a;
  }

  // The identity's numbers, dates and currency (core/locale.js): its own parts, or for an identity made before the
  // locale element the ones its locale template would give (elements/locale.js), as the gallery shows them.
  function localeParts(id) {
    var part = H.galleryParts && H.galleryParts.locale;
    if (part && part.current) return part.current(id);
    return H.locale
      ? H.locale.of(id.extensions)
      : { numerals: id.extensions.numerals, calendar: id.extensions.calendar };
  }

  // The identity's account screens (elements/account.js): its own, or the ones its account template would give.
  function accountParts(id) {
    var part = H.galleryParts && H.galleryParts.account;
    if (part && part.current) return part.current(id);
    var a = id.extensions.account;
    return a
      ? JSON.parse(JSON.stringify(a))
      : { layout: 'card', method: 'password', providers: ['google', 'apple'], signup: 'short' };
  }

  // A sentence with {placeholders} whose values may be nodes (ctx.money, ctx.tel...): text stays text.
  function rich(text, values) {
    var frag = document.createDocumentFragment();
    String(text)
      .split(/(\{[a-zA-Z]+\})/)
      .forEach(function (piece) {
        var m = /^\{([a-zA-Z]+)\}$/.exec(piece);
        var v = m && values && Object.prototype.hasOwnProperty.call(values, m[1]) ? values[m[1]] : null;
        if (v && typeof v === 'object' && v.nodeType) frag.appendChild(v);
        else if (m && v != null) frag.appendChild(document.createTextNode(String(v)));
        else if (piece) frag.appendChild(document.createTextNode(piece));
      });
    return frag;
  }

  // A recipe's CSS, only when the recipe passes the allow-list.
  function recipeCss(tpl) {
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }

  /* ---------- charts (add-ons batch 4) ---------- */

  var CHART_STYLE = {
    bars: 'rounded',
    lines: 'straight',
    weight: 'thin',
    area: 'none',
    grid: 'light',
    labels: 'axis',
    numbers: 'full',
    delta: 'arrow-color',
    live: 'dot'
  };
  function chartTemplate(id, element) {
    var s = id.selections && id.selections[element];
    var t = s ? template(element, s.template) : null;
    if (!t && H.resolve && H.resolve.DEFAULTS) t = template(element, H.resolve.DEFAULTS[element]);
    return t;
  }
  /* The identity's charts in a mode: its own colors and style (extensions.chart), or for an identity made before the
     elements the ones its templates would give (the defaults, with any adjustments), as the galleries show them.
     → { colors: { categorical, sequential, diverging }, style: {...}, present: { colors, style } } */
  function chartOf(id, M) {
    var own = (id.extensions && id.extensions.chart) || {};
    var out = { present: { colors: !!own.colors, style: !!own.style } };
    var colors = own.colors;
    if (!colors && H.modes && H.resolve && H.resolve.chartSpec) {
      var t = chartTemplate(id, 'chart-colors');
      var read = t ? H.resolve.chartSpec(t) : null;
      try {
        if (read && !read.problems.length) colors = H.modes.chart(read.spec, id.tokens.color);
      } catch (e) {
        colors = null;
      }
    }
    out.colors = colors ? JSON.parse(JSON.stringify(colors[M === 'dark' ? 'dark' : 'light'])) : null;
    var style = own.style;
    if (!style) {
      style = {};
      var st = chartTemplate(id, 'charts');
      var tok = (st && st.tokens && st.tokens.charts) || {};
      var ov = (id.selections && id.selections.charts && id.selections.charts.overrides) || {};
      Object.keys(CHART_STYLE).forEach(function (k) {
        style[k] = Object.prototype.hasOwnProperty.call(ov, k)
          ? ov[k]
          : tok[k] && tok[k].$value !== undefined
            ? tok[k].$value
            : CHART_STYLE[k];
      });
    }
    out.style = JSON.parse(JSON.stringify(style));
    return out;
  }

  // The chart colors as CSS variables (a scene draws with var(--color-chart-1) ...).
  function chartVars(chart) {
    var out = [];
    if (!chart.colors) return out;
    chart.colors.categorical.forEach(function (c, i) {
      out.push(['--color-chart-' + (i + 1), c]);
    });
    chart.colors.sequential.forEach(function (c, i) {
      out.push(['--color-chart-seq-' + (i + 1), c]);
    });
    ['low', 'mid', 'high'].forEach(function (k, i) {
      out.push(['--color-chart-div-' + k, chart.colors.diverging[i]]);
    });
    return out;
  }

  var SVG = 'http://www.w3.org/2000/svg';
  /* A line through points ([[x, y], ...]) as the chart style draws lines (ctx.chartPath): straight segments, or a smooth
     curve whose control points keep each point's height, so it never overshoots a value (no false peak or dip). */
  function linePath(points, lines, digits) {
    var f = typeof digits === 'number' ? digits : 2;
    var pts = (points || []).filter(function (p) {
      return p && isFinite(p[0]) && isFinite(p[1]);
    });
    if (!pts.length) return '';
    var d = 'M' + pts[0][0].toFixed(f) + ' ' + pts[0][1].toFixed(f);
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1];
      var p1 = pts[i];
      if (lines === 'smooth') {
        var mx = ((p0[0] + p1[0]) / 2).toFixed(f);
        d +=
          ' C' +
          mx +
          ' ' +
          p0[1].toFixed(f) +
          ' ' +
          mx +
          ' ' +
          p1[1].toFixed(f) +
          ' ' +
          p1[0].toFixed(f) +
          ' ' +
          p1[1].toFixed(f);
      } else d += ' L' + p1[0].toFixed(f) + ' ' + p1[1].toFixed(f);
    }
    return d;
  }
  // A small line of values (a sparkline) in the chart style: straight or smooth, thin or bold, a soft area under it
  // or none; drawn in currentColor, decorative (the card says the number).
  function sparkline(values, style) {
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 100 32');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var list = (values || []).filter(function (v) {
      return typeof v === 'number' && isFinite(v);
    });
    if (list.length < 2) return svg;
    var lo = Math.min.apply(null, list);
    var hi = Math.max.apply(null, list);
    var span = hi - lo || 1;
    var pts = list.map(function (v, i) {
      return [(i / (list.length - 1)) * 100, 29 - ((v - lo) / span) * 26];
    });
    var d = linePath(pts, style.lines);
    if (style.area === 'soft') {
      var area = document.createElementNS(SVG, 'path');
      area.setAttribute('d', d + ' L100 32 L0 32 Z');
      area.setAttribute('fill', 'currentColor');
      area.setAttribute('fill-opacity', '0.14');
      area.setAttribute('stroke', 'none');
      svg.appendChild(area);
    }
    var line = document.createElementNS(SVG, 'path');
    line.setAttribute('d', d);
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-width', style.weight === 'bold' ? '2.5' : '1.75');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-linejoin', 'round');
    line.setAttribute('vector-effect', 'non-scaling-stroke');
    line.setAttribute('data-spark', style.lines);
    svg.appendChild(line);
    return svg;
  }

  // A change as text (core/locale.js), in a language and the identity's digits, as the chart style writes it.
  function deltaText(pct, L, numerals, style) {
    return H.locale
      ? H.locale.delta(pct, L, numerals, style.delta)
      : { dir: 'flat', arrow: '', text: String(pct) + '%', colored: false, label: String(pct) + '%' };
  }

  // A change mark (ctx.delta): the arrow is decoration; the words a screen reader says carry the meaning.
  function deltaNode(pct, L, numerals, style, o) {
    o = o || {};
    var d = deltaText(pct, L, numerals, style);
    var node = el('span', 'hw-delta');
    node.setAttribute('data-dir', d.dir);
    node.setAttribute('data-style', style.delta);
    // A fall that is good news (costs, errors) takes the success color, a rise the danger color.
    var tone = d.dir === 'flat' ? null : (d.dir === 'up') !== !!o.inverse ? 'up' : 'down';
    if (d.colored && tone) node.className += ' hw-delta--' + tone;
    if (d.arrow) {
      var a = el('span', 'hw-delta-arrow', d.arrow);
      a.setAttribute('aria-hidden', 'true');
      node.appendChild(a);
    }
    var text = el('span', null, d.text);
    text.setAttribute('aria-hidden', 'true');
    node.appendChild(text);
    node.appendChild(el('span', 'hw-sr', d.label));
    return node;
  }

  // The «مباشر» marker (ctx.liveMark): a dot, a pulsing dot (still under reduced motion) or a badge.
  function liveNode(L, style, o) {
    o = o || {};
    var node = el('span', 'hw-live');
    node.setAttribute('data-live', style.live);
    var dot = el('span', 'hw-live-dot');
    dot.setAttribute('aria-hidden', 'true');
    node.appendChild(dot);
    node.appendChild(el('span', null, o.label != null ? o.label : H.locale ? H.locale.words(L).live : 'Live'));
    return node;
  }

  /* A number card (ctx.kpi), built from the class contract the number cards recipes style. tools: { L, numerals,
     style, icon(meaning) }. */
  function kpiNode(label, value, delta, opts, tools) {
    opts = opts || {};
    var card = el('div', 'hw-kpi');
    if (opts.icon && tools.icon) {
      var ic = el('span', 'hw-kpi-icon');
      ic.setAttribute('aria-hidden', 'true');
      ic.appendChild(tools.icon(opts.icon));
      card.appendChild(ic);
    }
    card.appendChild(el('span', 'hw-kpi-label', label == null ? '' : label));
    var v = el('strong', 'hw-kpi-value');
    if (value && typeof value === 'object' && value.nodeType) v.appendChild(value);
    else v.textContent = typeof value === 'number' ? tools.compact(value) : value == null ? '' : String(value);
    card.appendChild(v);
    if (typeof delta === 'number' && isFinite(delta)) {
      var dn = deltaNode(delta, tools.L, tools.numerals, tools.style, { inverse: opts.inverse });
      // The card's own delta classes: the recipe colors --up / --down (only when the style colors a change).
      var mark = / hw-delta--(up|down)/.exec(dn.className);
      dn.className = 'hw-kpi-delta' + (mark ? ' hw-kpi-delta--' + mark[1] : '');
      card.appendChild(dn);
    }
    if (opts.spark) {
      var sp = el('span', 'hw-kpi-spark');
      sp.appendChild(sparkline(opts.spark, tools.style));
      card.appendChild(sp);
    }
    if (typeof opts.target === 'number' && isFinite(opts.target)) {
      var share = Math.max(0, Math.min(1, opts.target));
      var tg = el('span', 'hw-kpi-target');
      tg.setAttribute('role', 'img');
      tg.setAttribute(
        'aria-label',
        opts.targetLabel != null
          ? String(opts.targetLabel)
          : H.locale
            ? H.locale.number(share, tools.L, tools.numerals, { style: 'percent' })
            : Math.round(share * 100) + '%'
      );
      var bar = el('span');
      bar.style.inlineSize = 'calc(' + (share * 100).toFixed(1) + '% + 3px)';
      tg.appendChild(bar);
      card.appendChild(tg);
    }
    return card;
  }

  /* ---------- websites (add-ons batch 5) ---------- */

  function siteTemplate(id, element, key) {
    var comp = (id.extensions && id.extensions.components) || {};
    var s = id.selections && id.selections[element];
    var t = (key && comp[key] && template(element, comp[key])) || (s ? template(element, s.template) : null);
    if (!t && H.resolve && H.resolve.DEFAULTS) t = template(element, H.resolve.DEFAULTS[element]);
    return t;
  }
  // A header or site extras template's parts with the identity's adjustments (an identity made before the element).
  function partsFrom(id, element, t) {
    var ov = (id.selections && id.selections[element] && id.selections[element].overrides) || {};
    return H.resolve && H.resolve.partsOf ? H.resolve.partsOf(element, t, ov).parts : {};
  }
  /* The identity's website parts: its own (extensions.site, extensions.components.header / .footer), or for an
     identity made before the elements the ones its templates would give, as the galleries show them.
     → { header: {...}, footer: {...}, extras: {...}, hero: {...}, sections: {...}, commerce: {...} }, each with present:
     whether the identity's files carry it. */
  function siteOf(id) {
    var own = (id.extensions && id.extensions.site) || {};
    var comp = (id.extensions && id.extensions.components) || {};
    var ht = siteTemplate(id, 'header', 'header');
    var hx = (ht && ht.extras) || {};
    var header = JSON.parse(JSON.stringify(own.header || partsFrom(id, 'header', ht)));
    header.template = ht ? ht.id : null;
    header.collapse = hx.collapse === 'always' ? 'always' : 'narrow';
    header.search = hx.search === true;
    header.present = !!own.header && !!comp.header;
    var ft = siteTemplate(id, 'footer', 'footer');
    var fl = ft && ft.tokens && ft.tokens.footer && ft.tokens.footer.layout;
    var footer = {
      template: ft ? ft.id : null,
      layout: fl && fl.$value === 'line' ? 'line' : 'columns',
      blocks: ((ft && ft.extras && ft.extras.blocks) || []).map(function (b) {
        return { name: String(b).replace(/\?$/, ''), optional: /\?$/.test(String(b)) };
      }),
      present: !!comp.footer
    };
    var extras = JSON.parse(
      JSON.stringify(own.extras || partsFrom(id, 'site-extras', siteTemplate(id, 'site-extras')))
    );
    extras.present = !!own.extras;
    // The first screen and the ready sections (part B), the same way.
    var hero = JSON.parse(JSON.stringify(own.hero || partsFrom(id, 'hero', siteTemplate(id, 'hero'))));
    hero.present = !!own.hero;
    var sections = JSON.parse(JSON.stringify(own.sections || partsFrom(id, 'sections', siteTemplate(id, 'sections'))));
    sections.present = !!own.sections;
    // The store and payment (part C), the same way.
    var commerce = JSON.parse(JSON.stringify(own.commerce || partsFrom(id, 'commerce', siteTemplate(id, 'commerce'))));
    commerce.present = !!own.commerce;
    return { header: header, footer: footer, extras: extras, hero: hero, sections: sections, commerce: commerce };
  }

  /* ---------- mobile apps (add-ons batch 6) ---------- */

  // An app element's parts: the identity's own (extensions.app.shell / .icon), else the ones its template (or the
  // default) gives, else the kit's defaults. → { ...parts, present }
  function appPart(id, element, key) {
    var own = id.extensions && id.extensions.app && id.extensions.app[key];
    var out = own ? JSON.parse(JSON.stringify(own)) : null;
    if (!out && H.resolve && H.resolve.partsOf) {
      var read = H.resolve.partsOf(
        element,
        siteTemplate(id, element),
        (id.selections && id.selections[element] && id.selections[element].overrides) || {}
      );
      if (!read.problems.length) out = read.parts;
    }
    var fallback = { shell: 'SHELL_DEFAULT', icon: 'ICON_DEFAULT', flows: 'FLOWS_DEFAULT' }[key];
    if (!out && H.appKit && H.appKit[fallback]) out = JSON.parse(JSON.stringify(H.appKit[fallback]));
    out = out || {};
    out.present = !!own;
    return out;
  }
  /* The identity's app shell, app icon and app flows. → { shell: {...}, icon: {...}, flows: {...} } */
  function appOf(id) {
    return {
      shell: appPart(id, 'mobile-shell', 'shell'),
      icon: appPart(id, 'app-icon', 'icon'),
      flows: appPart(id, 'app-flows', 'flows')
    };
  }

  /* ---------- web apps (add-ons batch 7) ---------- */

  /* The identity's web app shell and data tables: its own (extensions.webApp.shell, extensions.components.table), or
     for an identity made before the elements the ones their templates (or the defaults) give.
     → { shell: { ...parts, present }, table: { template, phone, stickyFirst, present } } */
  function webAppOf(id) {
    var own = id.extensions && id.extensions.webApp && id.extensions.webApp.shell;
    var shell = own ? JSON.parse(JSON.stringify(own)) : null;
    if (!shell && H.resolve && H.resolve.partsOf) {
      var read = H.resolve.partsOf(
        'web-shell',
        siteTemplate(id, 'web-shell'),
        (id.selections && id.selections['web-shell'] && id.selections['web-shell'].overrides) || {}
      );
      if (!read.problems.length) shell = read.parts;
    }
    if (!shell && H.webApp) shell = JSON.parse(JSON.stringify(H.webApp.SHELL_DEFAULT));
    shell = shell || {};
    shell.present = !!own;
    var comp = (id.extensions && id.extensions.components) || {};
    var tt = siteTemplate(id, 'data-table', 'table');
    // The layout the identity carries (extensions.webApp.table), else the template's own.
    var tx = (id.extensions && id.extensions.webApp && id.extensions.webApp.table) || (tt && tt.extras) || {};
    var table = {
      template: tt ? tt.id : null,
      phone: tx.phone === 'cards' ? 'cards' : 'scroll',
      stickyFirst: tx.stickyFirst === true,
      present: !!comp.table
    };
    return { shell: shell, table: table };
  }

  /* The identity's desktop app shell (add-ons batch 7, part B1): its own (extensions.desktopApp.shell), or for an
     identity made before the element the one its template (or the default) gives. → { ...parts, present } */
  function desktopOf(id) {
    var own = id.extensions && id.extensions.desktopApp && id.extensions.desktopApp.shell;
    var shell = own ? JSON.parse(JSON.stringify(own)) : null;
    if (!shell && H.resolve && H.resolve.partsOf) {
      var read = H.resolve.partsOf(
        'desktop-shell',
        siteTemplate(id, 'desktop-shell'),
        (id.selections && id.selections['desktop-shell'] && id.selections['desktop-shell'].overrides) || {}
      );
      if (!read.problems.length) shell = read.parts;
    }
    if (!shell && H.deskKit) shell = JSON.parse(JSON.stringify(H.deskKit.DEFAULT));
    shell = shell || {};
    shell.present = !!own;
    return shell;
  }

  /* The identity's extension look and pages (add-ons batch 8, part A): its own (extensions.browserExt.shell / .pages),
     or for an identity made before the elements the ones their templates (or the defaults) give.
     → { shell: { ...parts, present }, pages: { ...parts, present } } */
  function extOf(id) {
    var own = (id.extensions && id.extensions.browserExt) || {};
    function one(key, element, fallback) {
      var out = own[key] ? JSON.parse(JSON.stringify(own[key])) : null;
      if (!out && H.resolve && H.resolve.partsOf) {
        var read = H.resolve.partsOf(
          element,
          siteTemplate(id, element),
          (id.selections && id.selections[element] && id.selections[element].overrides) || {}
        );
        if (!read.problems.length) out = read.parts;
      }
      if (!out && H.extKit) out = JSON.parse(JSON.stringify(H.extKit[fallback]));
      out = out || {};
      out.present = !!own[key];
      return out;
    }
    return {
      shell: one('shell', 'ext-shell', 'DEFAULT_SHELL'),
      pages: one('pages', 'ext-pages', 'DEFAULT_PAGES')
    };
  }

  /* Scene sizes picked from the type scale around the base size (the names vary with the number of steps). */
  function sizes(id) {
    var ts = id.tokens.typeScale;
    var steps = ts.steps;
    var b = steps.indexOf(ts.base);
    if (b === -1) b = 0;
    var at = function (d) {
      return steps[Math.max(0, Math.min(steps.length - 1, b + d))] / 16 + 'rem';
    };
    return { '--sc-small': at(-1), '--sc-body': at(0), '--sc-h3': at(1), '--sc-h2': at(2), '--sc-h1': at(3) };
  }

  function fresh(scene) {
    return typeof scene.start === 'function' ? scene.start() : {};
  }

  // A window under this many pixels is too short for a picture that stays while its text passes (the scroll story).
  var SHORT = 420;
  // The height of the stage's window the scene is seen through (or of the host where there is no stage).
  function viewHeight() {
    var box = host && host.closest ? host.closest('.stage-window') : null;
    var h = box ? box.clientHeight : host ? host.clientHeight : 0;
    return h > 0 ? h : 480;
  }

  /* The nodes of one scene for an identity, a language and a mode: [style, scene]. Shared with the library review
     page (tools/review/), which draws every template in the four states (R-065); there (live false) the scene starts
     from its first state every time and nothing redraws it. */
  function sceneNodes(identity, L, M, name, live) {
    var scene = H.scenes && H.scenes[name];
    if (!scene || !identity) return null;
    var state = live ? memory[name] || (memory[name] = fresh(scene)) : fresh(scene);
    function current() {
      return live && sceneName === name && shadow;
    }
    function merge(patch) {
      if (typeof patch === 'function') patch(state);
      else if (patch)
        Object.keys(patch).forEach(function (k) {
          state[k] = patch[k];
        });
    }
    var parts = localeParts(identity);
    var button = template('buttons', identity.extensions.components.button);
    var card = template('cards', identity.extensions.components.card);
    var inputs = addon(identity, 'inputs', 'input');
    var alerts = addon(identity, 'alerts', 'alert');
    var kpis = addon(identity, 'kpi', 'kpi');
    var chart = chartOf(identity, M);
    var site = siteOf(identity);
    var headerTpl = site.header.template ? template('header', site.header.template) : null;
    var footerTpl = site.footer.template ? template('footer', site.footer.template) : null;
    // Web apps (add-ons batch 7): the web app shell and the data tables template.
    var web = webAppOf(identity);
    var tableTpl = web.table.template ? template('data-table', web.table.template) : null;
    // A new drawing on screen: the scroll watchers of the one it replaces stop.
    if (live) scrollFns = [];

    var style = el('style');
    // A scene in a device (scene.device: phone, mac or browser) gets the frames' styles too (scenes/devices.js), and
    // so does a page that shows a device in itself (scene.kit: a phone in an app's landing page).
    var kit =
      (scene.device || scene.kit) && H.devices
        ? H.devices.css +
          (H.appKit ? '\n' + H.appKit.css : '') +
          (H.tabletKit ? '\n' + H.tabletKit.css : '') +
          (H.posKit ? '\n' + H.posKit.css : '') +
          (H.deskKit ? '\n' + H.deskKit.css : '') +
          (H.extKit ? '\n' + H.extKit.css : '') +
          (H.emailKit ? '\n' + H.emailKit.css : '')
        : '';
    style.textContent = [
      BASE,
      kit,
      recipeCss(button),
      recipeCss(card),
      recipeCss(inputs),
      recipeCss(alerts),
      recipeCss(kpis),
      // The website kit's behaviors, then the chosen header and footer (add-ons batch 5).
      H.web ? H.web.css : '',
      recipeCss(headerTpl),
      recipeCss(footerTpl),
      // The web app kit's structure, then the chosen data tables (add-ons batch 7).
      H.webApp ? H.webApp.css : '',
      recipeCss(tableTpl),
      scene.css
    ]
      .concat(identity.extensions.details ? [detailCss(identity.extensions.details)] : [])
      .join('\n');

    var wrap = el('div', 'scene');
    wrap.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr');
    wrap.setAttribute('lang', L);
    wrap.setAttribute('data-mode', M);
    wrap.setAttribute('data-scene', name);
    wrap.style.colorScheme = M;
    H.generate.cssVariables(identity, M).forEach(function (p) {
      wrap.style.setProperty(p[0], p[1]);
    });
    chartVars(chart).forEach(function (p) {
      wrap.style.setProperty(p[0], p[1]);
    });
    ['bars', 'lines', 'weight', 'area', 'grid', 'labels'].forEach(function (k) {
      wrap.setAttribute('data-chart-' + k, chart.style[k]);
    });
    // The stacks start with the size-adjusted Latin family (task 6.3, R-103): declare its @font-face rules in the
    // page, as the exported CSS does. The review page (tools/review) has no font loader and no rules: stacks as before.
    if (H.fonts && typeof H.fonts.declare === 'function')
      ['heading', 'body', 'numerals'].forEach(function (role) {
        H.fonts.declare(identity.tokens.font[role]);
      });
    // A website example's own motion (phase 9): how its parts come in while scrolling (they rise by the section distance,
    // or only fade), and an identity without motion stops what loops behind its pages.
    var comeIn = site.sections.present ? site.sections.reveal : null;
    if (comeIn) wrap.style.setProperty('--hw-rise', comeIn === 'rise' ? 'var(--motion-section-distance)' : '0px');
    var own = identity.extensions.motionSpec;
    if (own && own.spring && !(own.spring.response > 0)) wrap.style.setProperty('--hw-loops', '0');
    // The scene's language decides the line height (Arabic needs more), like the exported pages do.
    wrap.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L]));
    var sz = sizes(identity);
    Object.keys(sz).forEach(function (k) {
      wrap.style.setProperty(k, sz[k]);
    });
    var view = live ? viewHeight() : 600;
    wrap.style.setProperty('--sc-view', view + 'px');
    wrap.style.setProperty('--sc-view-n', String(view)); // the same height as a plain number (a device's scale)
    wrap.toggleAttribute('data-short', view < SHORT); // too short for a picture that stays with its text (scenes/story.js)
    var layer = el('div', 'sc-layer');
    wrap.appendChild(layer);

    var ctx = {
      lang: L,
      mode: M,
      el: el,
      brand: brandName(identity.name, L),
      layout: identity.extensions.layout,
      motion: identity.extensions.motionSpec || null,
      state: state,
      live: !!live,
      layer: layer,
      set: function (patch) {
        merge(patch);
        if (current()) draw(true);
      },
      keep: merge,
      reveal: function (sel) {
        var box = live && host && host.closest ? host.closest('.stage-window') : null;
        if (!box || !current()) return;
        var top = 0;
        if (sel) {
          var n = shadow.querySelector(sel);
          if (!n) return;
          top = n.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop + box.scrollTop - 8;
        }
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        box.scrollTo({ top: Math.max(0, top), behavior: still ? 'auto' : 'smooth' });
      },
      later: function (ms, fn) {
        if (!live) return;
        setTimeout(function () {
          fn(state);
          if (current()) draw(true);
        }, ms);
      },
      // Money, dates, phone numbers and addresses as the identity's locale writes them (core/locale.js), in the
      // preview language (see the head of this file).
      money: function (n, opts) {
        return H.locale
          ? H.locale.moneyNode(document, n, L, parts.numerals, parts.currency, opts)
          : el('span', null, String(n));
      },
      moneyText: function (n, opts) {
        return H.locale ? H.locale.money(n, L, parts.numerals, parts.currency, opts).text : String(n);
      },
      date: function (d, opts) {
        return H.locale ? H.locale.date(d, L, parts.numerals, parts.calendar, opts) : '';
      },
      dates: function (d, opts) {
        return H.locale ? H.locale.dates(d, L, parts.numerals, parts.calendar, opts) : [];
      },
      dateSeparator: H.locale ? H.locale.bothSeparator(L) : ' / ',
      tel: function (sample) {
        var text = H.locale ? H.locale.phone(sample, L, parts.numerals, parts.phone) : String(sample);
        return H.locale ? H.locale.phoneNode(document, text) : el('span', null, text);
      },
      telText: function (sample) {
        return H.locale ? H.locale.phone(sample, L, parts.numerals, parts.phone) : String(sample);
      },
      address: function (sample) {
        if (!H.locale) return el('span', null, sample && sample.short ? sample.short : '');
        return H.locale.addressNode(document, H.locale.address(sample, L, parts.numerals, parts.address));
      },
      rich: rich,
      account: accountParts(identity),
      chart: chart,
      compact: function (n, opts) {
        return H.locale ? H.locale.compact(n, L, parts.numerals, chart.style.numbers, opts) : String(n);
      },
      delta: function (pct, o) {
        return deltaNode(pct, L, parts.numerals, chart.style, o);
      },
      deltaText: function (pct) {
        return deltaText(pct, L, parts.numerals, chart.style);
      },
      liveMark: function (o) {
        return liveNode(L, chart.style, o);
      },
      // A line through points ([[x, y], ...]) as the chart style draws lines: straight or smooth (an SVG path's d).
      chartPath: function (points, digits) {
        return linePath(points, chart.style.lines, digits);
      },
      site: site,
      // The identity's colors in the scene's mode and its contrast level (a band in the primary color takes them, and
      // a picture behind text is veiled as much as they need).
      colors: identity.tokens.color[M],
      ramps: identity.tokens.color.ramps,
      brandColors: identity.tokens.color.light,
      contrastLevel: (identity.project && identity.project.contrast) || 'AA',
      icons: identity.extensions.icons,
      // An icon without the identity's container (a key that frames it itself: the menu key, the close key).
      glyph: function (meaning) {
        return alertIcon(identity, meaning);
      },
      onScroll: function (fn) {
        if (live && typeof fn === 'function') scrollFns.push(fn);
      },
      scrollTop: function () {
        var box = live && host && host.closest ? host.closest('.stage-window') : null;
        return box ? box.scrollTop : 0;
      },
      provider: function (p) {
        return H.providers ? H.providers.glyph(document, p, identity.extensions.icons) : el('span', 'hw-icon');
      },
      // Numbers in the preview language; Arabic uses the identity's digits (latn or arab).
      num: function (n, opts) {
        var locale = L === 'ar' ? 'ar-u-nu-' + identity.extensions.numerals : 'en-u-nu-latn';
        try {
          return new Intl.NumberFormat(locale, opts).format(n);
        } catch (e) {
          return String(n);
        }
      },
      icon: function (meaning) {
        var tpl = template('icons', identity.selections.icons && identity.selections.icons.template);
        var ext = identity.extensions;
        var node =
          tpl && H.icons
            ? H.icons.render(tpl, meaning, {
                fill: ext.icons.fill,
                container: ext.icons.container,
                mirror: ext.rtl.mirror
              })
            : null;
        return node || el('span', 'hw-icon');
      },
      button: function (label) {
        return button ? fromRecipe(button.recipe, { label: label }) : el('button', null, label);
      },
      card: function (title, body) {
        return card ? fromRecipe(card.recipe, { title: title, body: body }) : el('div', null, title);
      },
      input: inputNode,
      alert: function (kind, title, body, o) {
        return alertNode(identity, kind, title, body, o);
      },
      view: view
    };
    ctx.kpi = function (label, value, delta, opts) {
      return kpiNode(label, value, delta, opts, {
        L: L,
        numerals: parts.numerals,
        style: chart.style,
        compact: ctx.compact,
        icon: function (meaning) {
          var tpl = template('icons', identity.selections.icons && identity.selections.icons.template);
          var ext = identity.extensions;
          var node =
            tpl && H.icons
              ? H.icons.render(tpl, meaning, { fill: ext.icons.fill, container: 'none', mirror: ext.rtl.mirror })
              : null;
          return node || el('span', 'hw-icon');
        }
      });
    };
    // The website kit (scenes/web.js): header, footer and the site extras, as the identity chooses them.
    ['header', 'footer', 'whatsapp', 'cookies', 'langSwitch', 'toTop'].forEach(function (name) {
      ctx[name] = function (o) {
        return H.web ? H.web[name](ctx, o) : null;
      };
    });
    ctx.announce = function (items, o) {
      return H.web ? H.web.announce(ctx, items, o) : null;
    };
    ctx.stickyCta = function (label, o) {
      return H.web ? H.web.stickyCta(ctx, label, o) : null;
    };
    // Part B (scenes/blocks.js): the first screen, the ready sections, the in-page nav and the exit offer.
    ctx.hero = function (c) {
      return H.web && H.web.hero ? H.web.hero(ctx, c) : null;
    };
    ctx.section = function (kind, c) {
      return H.web && H.web.section ? H.web.section(ctx, kind, c) : null;
    };
    ctx.sectionNav = function (items, o) {
      return H.web && H.web.sectionNav ? H.web.sectionNav(ctx, items, o) : null;
    };
    ctx.exitOffer = function (o) {
      return H.web && H.web.exitOffer ? H.web.exitOffer(ctx, o) : null;
    };
    // The scroll story (scenes/story.js, with the examples that show one): the section, or null.
    ctx.story = function (o) {
      return H.web && H.web.story ? H.web.story(ctx, o) : null;
    };
    // From page to page (scenes/pages.js, with the examples that have pages of their own).
    ctx.pages = function (seen) {
      return H.web && H.web.pages ? H.web.pages(ctx, seen) : null;
    };
    // Part C (scenes/shop.js): the store and payment pieces.
    ['rating', 'payBadges', 'installments', 'productCard', 'invoice', 'qr', 'shareCard', 'emailPreview'].forEach(
      function (name) {
        ctx[name] = function (a, b, c) {
          return H.web && H.web[name] ? H.web[name](ctx, a, b, c) : null;
        };
      }
    );
    // The device frames (scenes/devices.js): an iPhone, an Android phone, the tablets, the cashier's counter and the
    // kiosk, a computer's desktop and window, a browser.
    [
      'phone',
      'android',
      'ipad',
      'androidTablet',
      'counter',
      'kiosk',
      'mac',
      'macWindow',
      'windows',
      'winWindow',
      'browser'
    ].forEach(function (name) {
      ctx[name] = function (o) {
        return H.devices ? H.devices[name](ctx, o) : el('div');
      };
    });
    // The app kit (scenes/app-kit.js): iOS, Android or the identity's own look, as its app shell says.
    ctx.app = H.appKit ? H.appKit.make(ctx, appOf(identity)) : null;
    // The tablet kit (catalog plan, phase 7): the app kit's blocks in a tablet's columns, popovers and keys.
    ctx.tablet = H.tabletKit && ctx.app ? H.tabletKit.make(ctx) : null;
    // The point of sale and kiosk kit (catalog plan, phase 7): product tiles, the order, the number pad, the payment,
    // the receipt, offline sales and the kiosk's attract screen and idle timer, on the counter's screen or a kiosk.
    ctx.pos = H.posKit ? H.posKit.make(ctx) : null;
    // The email kit (catalog plan, phase 7): a mail app on a computer or in a phone, and the email's parts as the
    // pack's ready emails draw them.
    ctx.email = H.emailKit ? H.emailKit.make(ctx) : null;
    // The web app kit (scenes/webapp-kit.js): the shell as the identity's web app shell says, and its data tables.
    ctx.shell = H.webApp ? H.webApp.make(ctx, web.shell) : null;
    ctx.table = function (o) {
      return H.webApp ? H.webApp.table(ctx, o, tableTpl) : el('div');
    };
    // The desktop app kit (scenes/desktop-kit.js): a computer app as the identity's desktop app shell says.
    ctx.desk = H.deskKit && H.devices ? H.deskKit.make(ctx, desktopOf(identity)) : null;
    // The browser extension kit (scenes/ext-kit.js): an extension as the identity's extension look and pages say.
    ctx.ext = H.extKit && H.devices ? H.extKit.make(ctx, extOf(identity)) : null;
    wrap.appendChild(scene.render(ctx));

    return [style, wrap];
  }

  /* What a redraw must keep: the focused element (by its data-k), the caret in a field, and the inner scrolls. */
  function snapshot() {
    var s = { k: null, sel: null, scroll: {} };
    var a = shadow.activeElement;
    if (a) {
      s.k = a.getAttribute('data-k');
      try {
        if (typeof a.selectionStart === 'number') s.sel = [a.selectionStart, a.selectionEnd];
      } catch (e) {
        /* a field without a caret (a checkbox) */
      }
    }
    Array.prototype.forEach.call(shadow.querySelectorAll('[data-scroll]'), function (n) {
      s.scroll[n.getAttribute('data-scroll')] = n.scrollTop;
    });
    return s;
  }

  function restore(s) {
    Object.keys(s.scroll).forEach(function (k) {
      var n = shadow.querySelector('[data-scroll="' + k + '"]');
      if (n) n.scrollTop = s.scroll[k];
    });
    if (!s.k) return;
    var n = shadow.querySelector('[data-k="' + s.k + '"]');
    if (!n) return;
    n.focus({ preventScroll: true });
    if (s.sel)
      try {
        n.setSelectionRange(s.sel[0], s.sel[1]);
      } catch (e) {
        /* not a text field any more */
      }
  }

  /* Outside the example, its controls leave the Tab order (marked, so entering puts them back as they were). */
  function syncTabOrder() {
    if (!shadow) return;
    Array.prototype.forEach.call(shadow.querySelectorAll(FOCUSABLE), function (n) {
      if (inside) {
        if (n.hasAttribute('data-pk-out')) {
          var was = n.getAttribute('data-pk-out');
          if (was) n.setAttribute('tabindex', was);
          else n.removeAttribute('tabindex');
          n.removeAttribute('data-pk-out');
        }
      } else if (!n.hasAttribute('data-pk-out') && n.tabIndex >= 0) {
        n.setAttribute('data-pk-out', n.getAttribute('tabindex') || '');
        n.setAttribute('tabindex', '-1');
      }
    });
  }

  function setInside(on) {
    if (inside === on) return;
    inside = on;
    syncTabOrder();
  }

  function firstControl() {
    var list = shadow ? shadow.querySelectorAll(FOCUSABLE) : [];
    for (var i = 0; i < list.length; i++) if (list[i].tabIndex >= 0 && !list[i].disabled) return list[i];
    return null;
  }

  /* On an iPhone Safari zooms the whole page into a field whose text is under 16px, and leaves it so. The pack asks for
     16px there too (generate.js, «Fields under a finger»). */
  var NO_TEXT = /^(checkbox|radio|range|color|hidden|button|submit|file)$/;
  function growFields() {
    if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
    Array.prototype.forEach.call(shadow.querySelectorAll('input, select, textarea'), function (n) {
      if (NO_TEXT.test(n.type)) return;
      if (parseFloat(window.getComputedStyle(n).fontSize) < 16) n.style.fontSize = '16px';
    });
  }

  /* A press that is under way when the example is drawn again (a field is checked as the press leaves it, a toast
     fades) ends on another node than it began on, and the browser gives no click: the key had to be pressed twice. The
     press counts all the same when it is let go on the same key (its data-k). Not for a press that is a drag, that a
     scene answered itself on the way down, or that has been held for something else (a long press). */
  var press = null;
  function keyOf(e) {
    var n = e.composedPath()[0];
    return n.closest ? n.closest('[data-k]') : null;
  }
  function wirePress() {
    window.addEventListener('mousedown', function (e) {
      var n = !e.defaultPrevented && e.button === 0 ? keyOf(e) : null;
      press = n && n.getRootNode() === shadow ? { node: n, at: e.timeStamp, x: e.clientX, y: e.clientY } : null;
    });
    window.addEventListener(
      'pointerup',
      function () {
        if (press && !press.lost) press = null; // what is drawn from here on is the answer to it
      },
      true
    );
    window.addEventListener('mouseup', function (e) {
      var p = press;
      press = null;
      if (!p || !p.lost || Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) > 8) return;
      var n = keyOf(e);
      if (!n || n === p.node || n.getAttribute('data-k') !== p.node.getAttribute('data-k')) return;
      n.focus({ preventScroll: true, focusVisible: false });
      n.dispatchEvent(
        new window.MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          composed: true,
          view: window,
          detail: 1,
          clientX: e.clientX,
          clientY: e.clientY
        })
      );
    });
  }

  /* quiet: a redraw after something the user did inside the example; the rest of the tool is not told. */
  function draw(quiet) {
    if (!shadow || !identity) return;
    // An example whose file is not loaded yet (scene-loader.js): the one on screen stays, marked busy, until it is.
    var loader = H.sceneLoader;
    if (loader && !loader.ready(sceneName) && loader.known(sceneName)) {
      var wanted = sceneName;
      host.setAttribute('aria-busy', 'true');
      loader.ensure(wanted).then(
        function () {
          if (sceneName !== wanted) return;
          host.removeAttribute('aria-busy');
          draw();
        },
        function () {
          if (sceneName === wanted) host.removeAttribute('aria-busy');
        }
      );
      return;
    }
    host.removeAttribute('aria-busy');
    var L = lang();
    var M = mode();
    var keep = quiet ? snapshot() : null;
    var nodes = sceneNodes(identity, L, M, sceneName, true);
    if (!nodes) return;
    drawing = true;
    if (press && press.node.isConnected && window.performance.now() - press.at < 300) press.lost = true;
    // The example keeps its height until the new one is laid out: without it Safari finds nothing to scroll in between,
    // and the stage's window starts again from the top (or a scroll that is on its way stops).
    host.style.minBlockSize = host.offsetHeight + 'px';
    shadow.textContent = '';
    shadow.appendChild(nodes[0]);
    shadow.appendChild(nodes[1]);
    growFields();
    void host.offsetHeight;
    host.style.minBlockSize = '';
    host.setAttribute('data-lang', L);
    host.setAttribute('data-mode', M);
    syncTabOrder();
    if (keep) restore(keep);
    drawing = false;
    if (keep) return;
    document.dispatchEvent(new CustomEvent('hawiya:preview', { detail: { lang: L, mode: M, scene: sceneName } }));
  }

  /* What is selected around a node of an example, as a Range, or null. The selection of a shadow tree has its own way
     in each browser: Chrome asks the tree for it, Safari hands out its ranges when the tree is named. */
  H.selection = function (node) {
    var root = node.getRootNode();
    var sel = root.getSelection ? root.getSelection() : document.getSelection();
    if (!sel) return null;
    if (root.getSelection || root === document || !sel.getComposedRanges)
      return sel.rangeCount ? sel.getRangeAt(0) : null;
    var c = sel.getComposedRanges({ shadowRoots: [root] })[0];
    if (!c) return null;
    var range = document.createRange();
    range.setStart(c.startContainer, c.startOffset);
    range.setEnd(c.endContainer, c.endOffset);
    return range;
  };
  H.select = function (range) {
    var root = range.startContainer.getRootNode();
    var sel = root.getSelection ? root.getSelection() : document.getSelection();
    // addRange leaves out a range of a shadow tree in Safari.
    if (sel) sel.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset);
  };

  H.preview = {
    mount: function (elm) {
      host = elm;
      shadow = elm.attachShadow({ mode: 'open' });
      wirePress();
      // A click inside lets the keyboard in too (Tab then goes on inside the example); leaving puts it out.
      shadow.addEventListener('pointerdown', function () {
        setInside(true);
      });
      // In Safari the pressed key gets the focus only now (app.js, wirePress), after it left for the stage's window.
      shadow.addEventListener(
        'click',
        function () {
          if (shadow.activeElement) setInside(true);
        },
        true
      );
      // Focus that moves to another node of the example stays inside; anything else leaves (not a redraw's own).
      shadow.addEventListener('focusout', function (e) {
        if (!drawing && (!e.relatedTarget || !shadow.contains(e.relatedTarget))) setInside(false);
      });
      shadow.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented || !inside) return;
        setInside(false);
        var box = host.closest ? host.closest('.stage-window') : null;
        if (box && box.hasAttribute('tabindex')) box.focus();
      });
      // The scroll of the stage's window, for the drawing on screen (ctx.onScroll).
      var scroller = elm.closest ? elm.closest('.stage-window') : null;
      if (scroller)
        scroller.addEventListener(
          'scroll',
          function () {
            var top = scroller.scrollTop;
            var before = lastTop;
            lastTop = top;
            scrollFns.slice().forEach(function (fn) {
              fn(top, before);
            });
          },
          { passive: true }
        );
      // The layer for dialogs follows the window's height.
      if (window.ResizeObserver) {
        var box = elm.closest ? elm.closest('.stage-window') : null;
        var seen = 0;
        var again = null;
        new window.ResizeObserver(function () {
          var wrap = shadow.querySelector('.scene');
          var h = viewHeight();
          if (wrap) {
            wrap.style.setProperty('--sc-view', h + 'px');
            wrap.style.setProperty('--sc-view-n', String(h));
            wrap.toggleAttribute('data-short', h < SHORT);
          }
          // A device lays itself out for the window's height (the computer's dock, say): draw it again, as it was.
          var scene = H.scenes && H.scenes[sceneName];
          if (seen && h !== seen && scene && scene.device) {
            clearTimeout(again);
            again = setTimeout(function () {
              draw(true);
            }, 120);
          }
          seen = h;
        }).observe(box || elm);
      }
    },
    render: function (id) {
      var previous = identity && identity.extensions.layout;
      var layout = id.extensions.layout;
      var layoutScene = H.scenes && H.scenes['identity-layout'];
      var available = layout && layoutScene && layoutScene.has(layout.id);
      if (available && (!previous || previous.id !== layout.id)) delete memory['identity-layout'];
      // The selected scene stays in place while the identity changes. Only a layout the new identity cannot show
      // needs to fall back, and it returns to the user's last regular example.
      if (!available && sceneName === 'identity-layout') sceneName = regularScene;
      identity = id;
      draw();
    },
    setLang: function (l) {
      if (l !== 'ar' && l !== 'en') return;
      chosen.lang = l;
      draw();
    },
    setScene: function (name) {
      var loadable = H.sceneLoader ? H.sceneLoader.known(name) : false;
      if (!loadable && (!H.scenes || !Object.prototype.hasOwnProperty.call(H.scenes, name))) return;
      if (name === 'identity-layout') {
        var layout = identity && identity.extensions.layout;
        if (!layout || !H.scenes[name].has(layout.id)) return;
      } else {
        regularScene = name;
      }
      sceneName = name;
      draw();
    },
    setMode: function (m) {
      if (m !== 'light' && m !== 'dark') return;
      chosen.mode = m;
      draw();
    },
    // The gallery's button and card samples draw recipes the same way (elements/components.js).
    fromRecipe: fromRecipe,
    // The identity's icons in an alerts recipe drawn with fromRecipe (the gallery's samples, the review page).
    alertIcons: alertIcons,
    // A form control and a message as ctx.input and ctx.alert build them (the account panel's sample).
    input: inputNode,
    alert: alertNode,
    // The charts helpers (the charts galleries' samples): the identity's charts in a mode, a sparkline, a change mark,
    // the live marker and a number card, as the scenes get them.
    chartOf: chartOf,
    chartVars: chartVars,
    sparkline: sparkline,
    chartPath: linePath,
    delta: deltaNode,
    live: liveNode,
    kpi: kpiNode,
    // The identity's website parts (the website panels' samples).
    siteOf: siteOf,
    // The identity's app shell and app icon (the mobile app panels' samples).
    appOf: appOf,
    // The identity's web app shell and data tables (the web app panels' samples).
    webAppOf: webAppOf,
    // The identity's desktop app shell (the desktop app panel's samples).
    desktopOf: desktopOf,
    // The identity's extension look and pages (the extension panels' samples).
    extOf: extOf,
    sceneNodes: sceneNodes,
    hasControls: function () {
      return !!(shadow && shadow.querySelector(FOCUSABLE));
    },
    enter: function () {
      setInside(true);
      var first = firstControl();
      if (first) first.focus();
      return !!first;
    },
    /* Opens a screen of an example (the «Screens» panel): the example's own visit(state, screen, opts) moves its
       state to that screen; an example without one starts again from its first state. Loads the example's file
       first when needed. Returns a promise that is done once it is drawn. */
    visit: function (name, screen) {
      var loader = H.sceneLoader;
      function go() {
        var scene = H.scenes && H.scenes[name];
        if (!scene) return;
        if (typeof scene.visit === 'function') {
          var state = memory[name] || (memory[name] = fresh(scene));
          scene.visit(state, screen, { commerce: identity ? siteOf(identity).commerce : null, lang: lang() });
        } else delete memory[name];
        H.preview.setScene(name);
      }
      if (loader && !loader.ready(name) && loader.known(name)) return loader.ensure(name).then(go);
      go();
      return Promise.resolve();
    },
    // Starts a scene again from its first state (and the next draw shows it so).
    reset: function (name) {
      delete memory[name || sceneName];
      draw();
    },
    lang: lang,
    mode: mode,
    scene: function () {
      return sceneName;
    }
  };
})();
