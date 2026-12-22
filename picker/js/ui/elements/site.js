/*
 * Websites and landing pages, part A (add-ons batch 5): the header and menu, the footer and the site extras.
 * Browser: window.Hawiya.galleryParts.header, .footer, ['site-extras'], .hero, .sections and .commerce. Load
 * core/brands.js, scenes/web.js, scenes/blocks.js and scenes/shop.js (H.web), library.js, state.js, preview.js and the
 * gallery (H.gallery.segment) first.
 *
 * - Header: each card draws the template's recipe as a page's header; below the cards, a row for how it behaves while
 *   scrolling and one for how the menu opens on a phone (each an adjustment of the template, dropped when it equals
 *   the template's own); then the identity's header on a phone at the top, after scrolling and with the menu open,
 *   and on a wide screen.
 * - Footer: each card draws the template's footer with sample content; then the identity's footer on a wide screen
 *   and on a phone.
 * - Site extras: each card a small drawing of a phone with the preset's extras; a row per part; then a phone screen
 *   with the announcement bar, the header, the cookie notice, the WhatsApp and back-to-top keys and the action bar.
 * - First screen (part B): each card draws the template's hero with sample content; a row per part (layout,
 *   alignment, picture, keys, trust line); then the identity's hero on a wide screen and on a phone.
 * - Ready sections (part B): each card draws three of the preset's blocks small; a row per part (a variant for each of
 *   twelve blocks, reveal on scroll, the exit offer); then every block's variants, each drawn small, the identity's own
 *   marked, and the exit offer drawn open when the identity has it.
 * - Store and payment (part C): each card draws two product cards in the preset's look with its rating, the pay-later
 *   line and the payment badges; a row per part (the payment methods as switches, any number of them); then the
 *   identity's product cards, a price with the pay-later line and the badges, the cart and the checkout drawn as
 *   sketches, and the invoice (simple or the simplified tax invoice with its decorative QR mark), with a note that the
 *   badges are names and that a real e-invoice follows ZATCA (Fatoora) rules.
 *
 * Every sample is drawn with the website kit the examples use (scenes/web.js), in a shadow root in the identity's
 * variables. An identity made before an element has nothing of it in its files (resolve.js, Websites): the panel shows
 * what its template gives, says so, and the first choice made here writes the element into the choices. Every word
 * comes from the dictionaries, or is the kit's sample content.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var HEADER_ROWS = [
    {
      id: 'sticky',
      key: 'gallery.header.sticky.label',
      items: [
        { id: 'none', key: 'gallery.header.sticky.none' },
        { id: 'sticky', key: 'gallery.header.sticky.sticky' },
        { id: 'shrink', key: 'gallery.header.sticky.shrink' },
        { id: 'hide-on-scroll', key: 'gallery.header.sticky.hide' }
      ]
    },
    {
      id: 'mobileMenu',
      key: 'gallery.header.menu.label',
      items: [
        { id: 'drawer', key: 'gallery.header.menu.drawer' },
        { id: 'fullscreen', key: 'gallery.header.menu.fullscreen' },
        { id: 'sheet', key: 'gallery.header.menu.sheet' }
      ]
    }
  ];
  var EXTRAS_ROWS = [
    {
      id: 'whatsapp',
      key: 'gallery.extras.whatsapp.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'circle', key: 'gallery.extras.whatsapp.circle' },
        { id: 'pill', key: 'gallery.extras.whatsapp.pill' }
      ]
    },
    {
      id: 'announce',
      key: 'gallery.extras.announce.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'static', key: 'gallery.extras.announce.static' },
        { id: 'rotating', key: 'gallery.extras.announce.rotating' }
      ]
    },
    {
      id: 'cookies',
      key: 'gallery.extras.cookies.label',
      items: [
        { id: 'bar', key: 'gallery.extras.cookies.bar' },
        { id: 'card', key: 'gallery.extras.cookies.card' },
        { id: 'none', key: 'gallery.extras.none' }
      ]
    },
    {
      id: 'language',
      key: 'gallery.extras.language.label',
      items: [
        { id: 'text', key: 'gallery.extras.language.text' },
        { id: 'short', key: 'gallery.extras.language.short' }
      ]
    },
    {
      id: 'toTop',
      key: 'gallery.extras.toTop.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'button', key: 'gallery.extras.toTop.button' }
      ]
    },
    {
      id: 'stickyCta',
      key: 'gallery.extras.stickyCta.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'mobile', key: 'gallery.extras.stickyCta.mobile' }
      ]
    }
  ];
  // The first screen's parts and the ready sections' parts (part B), with their values' dictionary keys.
  var HERO_ROWS = [
    {
      id: 'layout',
      key: 'gallery.hero.layout.label',
      items: [
        { id: 'split', key: 'gallery.v.split' },
        { id: 'centered', key: 'gallery.v.centered' },
        { id: 'overlay', key: 'gallery.v.overlay' },
        { id: 'product', key: 'gallery.v.product' },
        { id: 'form', key: 'gallery.v.form' },
        { id: 'type', key: 'gallery.v.type' },
        { id: 'video', key: 'gallery.v.video' }
      ]
    },
    {
      id: 'align',
      key: 'gallery.hero.align.label',
      items: [
        { id: 'start', key: 'gallery.v.start' },
        { id: 'center', key: 'gallery.v.center' }
      ]
    },
    {
      id: 'media',
      key: 'gallery.hero.media.label',
      items: [
        { id: 'shot', key: 'gallery.v.shot' },
        { id: 'shapes', key: 'gallery.v.shapes' },
        { id: 'none', key: 'gallery.v.none' }
      ]
    },
    {
      id: 'cta',
      key: 'gallery.hero.cta.label',
      items: [
        { id: 'one', key: 'gallery.v.one' },
        { id: 'two', key: 'gallery.v.two' }
      ]
    },
    {
      id: 'trust',
      key: 'gallery.hero.trust.label',
      items: [
        { id: 'none', key: 'gallery.v.none' },
        { id: 'logos', key: 'gallery.v.logos' },
        { id: 'rating', key: 'gallery.v.rating' }
      ]
    }
  ];
  var SECTION_ROWS = [
    {
      id: 'features',
      key: 'gallery.sections.features.label',
      items: [
        { id: 'grid', key: 'gallery.v.grid' },
        { id: 'list', key: 'gallery.v.list' },
        { id: 'alternating', key: 'gallery.v.alternating' }
      ]
    },
    {
      id: 'testimonials',
      key: 'gallery.sections.testimonials.label',
      items: [
        { id: 'cards', key: 'gallery.v.cards' },
        { id: 'quote', key: 'gallery.v.quote' },
        { id: 'video', key: 'gallery.v.video' }
      ]
    },
    {
      id: 'faq',
      key: 'gallery.sections.faq.label',
      items: [
        { id: 'accordion', key: 'gallery.v.accordion' },
        { id: 'two-column', key: 'gallery.v.twoColumn' }
      ]
    },
    {
      id: 'pricing',
      key: 'gallery.sections.pricing.label',
      items: [
        { id: 'cards', key: 'gallery.v.cards' },
        { id: 'table', key: 'gallery.v.table' },
        { id: 'toggle', key: 'gallery.v.toggle' }
      ]
    },
    {
      id: 'stats',
      key: 'gallery.sections.stats.label',
      items: [
        { id: 'counters', key: 'gallery.v.counters' },
        { id: 'inline', key: 'gallery.v.inline' }
      ]
    },
    {
      id: 'logos',
      key: 'gallery.sections.logos.label',
      items: [
        { id: 'strip', key: 'gallery.v.strip' },
        { id: 'marquee', key: 'gallery.v.marquee' }
      ]
    },
    {
      id: 'cta',
      key: 'gallery.sections.cta.label',
      items: [
        { id: 'band', key: 'gallery.v.band' },
        { id: 'card', key: 'gallery.v.card' }
      ]
    },
    {
      id: 'team',
      key: 'gallery.sections.team.label',
      items: [
        { id: 'grid', key: 'gallery.v.grid' },
        { id: 'list', key: 'gallery.v.list' }
      ]
    },
    {
      id: 'gallery',
      key: 'gallery.sections.gallery.label',
      items: [
        { id: 'grid', key: 'gallery.v.grid' },
        { id: 'masonry', key: 'gallery.v.masonry' }
      ]
    },
    {
      id: 'contact',
      key: 'gallery.sections.contact.label',
      items: [
        { id: 'form', key: 'gallery.v.form' },
        { id: 'split', key: 'gallery.v.split' }
      ]
    },
    {
      id: 'compare',
      key: 'gallery.sections.compare.label',
      items: [
        { id: 'table', key: 'gallery.v.table' },
        { id: 'before-after', key: 'gallery.v.beforeAfter' }
      ]
    },
    {
      id: 'guarantee',
      key: 'gallery.sections.guarantee.label',
      items: [
        { id: 'badge', key: 'gallery.v.badge' },
        { id: 'banner', key: 'gallery.v.banner' }
      ]
    },
    {
      id: 'reveal',
      key: 'gallery.sections.reveal.label',
      items: [
        { id: 'none', key: 'gallery.v.none' },
        { id: 'fade', key: 'gallery.v.fade' },
        { id: 'rise', key: 'gallery.v.rise' }
      ]
    },
    {
      id: 'story',
      key: 'gallery.sections.story.label',
      items: [
        { id: 'none', key: 'gallery.v.none' },
        { id: 'grow', key: 'gallery.v.grow' },
        { id: 'turn', key: 'gallery.v.turn' },
        { id: 'steps', key: 'gallery.v.steps' }
      ]
    },
    {
      id: 'exitOffer',
      key: 'gallery.sections.exitOffer.label',
      items: [
        { id: 'none', key: 'gallery.v.none' },
        { id: 'once', key: 'gallery.v.once' }
      ]
    }
  ];
  // The store and payment's parts (part C); the payment methods are switches (any number of them, none included).
  var COMMERCE_ROWS = [
    {
      id: 'productCard',
      key: 'gallery.commerce.productCard.label',
      items: [
        { id: 'classic', key: 'gallery.v.classic' },
        { id: 'minimal', key: 'gallery.v.minimal' },
        { id: 'overlay', key: 'gallery.v.overlayCard' },
        { id: 'list', key: 'gallery.v.row' }
      ]
    },
    {
      id: 'rating',
      key: 'gallery.commerce.rating.label',
      items: [
        { id: 'stars', key: 'gallery.v.stars' },
        { id: 'number', key: 'gallery.v.number' }
      ]
    },
    {
      id: 'cart',
      key: 'gallery.commerce.cart.label',
      items: [
        { id: 'drawer', key: 'gallery.v.drawer' },
        { id: 'page', key: 'gallery.v.page' }
      ]
    },
    {
      id: 'checkout',
      key: 'gallery.commerce.checkout.label',
      items: [
        { id: 'one-page', key: 'gallery.v.onePage' },
        { id: 'steps', key: 'gallery.v.steps' }
      ]
    },
    {
      id: 'installments',
      key: 'gallery.commerce.installments.label',
      items: [
        { id: 'none', key: 'gallery.v.none' },
        { id: 'tabby', key: 'gallery.v.tabby' },
        { id: 'tamara', key: 'gallery.v.tamara' },
        { id: 'both', key: 'gallery.v.both' }
      ]
    },
    {
      id: 'invoice',
      key: 'gallery.commerce.invoice.label',
      items: [
        { id: 'simple', key: 'gallery.v.simpleInvoice' },
        { id: 'vat', key: 'gallery.v.vatInvoice' }
      ]
    }
  ];
  var PAYMENTS = ['mada', 'applepay', 'stcpay', 'visa', 'mastercard', 'cod'];
  var PAY_KEYS = [
    { id: 'mada', key: 'gallery.pay.mada' },
    { id: 'applepay', key: 'gallery.pay.applepay' },
    { id: 'stcpay', key: 'gallery.pay.stcpay' },
    { id: 'visa', key: 'gallery.pay.visa' },
    { id: 'mastercard', key: 'gallery.pay.mastercard' },
    { id: 'cod', key: 'gallery.pay.cod' }
  ];
  var GROUP = { header: 'header', 'site-extras': 'site', hero: 'hero', sections: 'sections', commerce: 'commerce' };
  // The header's sample states, and each panel's notes (the older-identity note, the sample's title, the note).
  var STATES = [
    { id: 'top', key: 'gallery.header.top' },
    { id: 'scrolled', key: 'gallery.header.scrolled' },
    { id: 'open', key: 'gallery.header.open' }
  ];
  var NOTES = {
    header: {
      older: { key: 'gallery.header.older' },
      sample: { key: 'gallery.header.sample' },
      note: { key: 'gallery.header.note' }
    },
    footer: {
      older: { key: 'gallery.footer.older' },
      sample: { key: 'gallery.footer.sample' },
      note: { key: 'gallery.footer.note' }
    },
    'site-extras': {
      older: { key: 'gallery.extras.older' },
      sample: { key: 'gallery.extras.sample' },
      note: { key: 'gallery.extras.note' }
    },
    hero: {
      older: { key: 'gallery.hero.older' },
      sample: { key: 'gallery.hero.sample' },
      note: { key: 'gallery.hero.note' }
    },
    sections: {
      older: { key: 'gallery.sections.older' },
      sample: { key: 'gallery.sections.sample' },
      note: { key: 'gallery.sections.note' }
    },
    commerce: {
      older: { key: 'gallery.commerce.older' },
      sample: { key: 'gallery.commerce.sample' },
      note: { key: 'gallery.commerce.note' }
    }
  };

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function previewMode() {
    return H.preview && H.preview.mode ? H.preview.mode() : 'light';
  }

  // A template's own value for one part (tokens.header or tokens.site; the store's payment methods: extras.payments).
  function own(element, tpl, part) {
    if (element === 'commerce' && part === 'payments') {
      var list = tpl && tpl.extras && tpl.extras.payments;
      return Array.isArray(list) ? list.join(',') : undefined;
    }
    var g = tpl && tpl.tokens && tpl.tokens[GROUP[element]];
    return g && g[part] ? g[part].$value : undefined;
  }

  // The element in the choices: an identity made before it takes the template it is built with.
  function materialize(c, element, identity) {
    if (!c.selections[element]) {
      var built = identity && identity.selections && identity.selections[element];
      c.selections[element] = built ? JSON.parse(JSON.stringify(built)) : { template: H.resolve.DEFAULTS[element] };
    }
    return c.selections[element];
  }

  // One part set on the choices: an adjustment of the template, dropped when it is the template's own value (the store's
  // payment methods: a list, adjusted as text, "mada,visa", "" for none: resolve.js).
  function setPart(c, element, part, value, identity) {
    if (Array.isArray(value)) value = value.join(',');
    var s = materialize(c, element, identity);
    var tpl = H.library.find(element, s.template);
    var ov = s.overrides || {};
    // Adjustments are named in lowercase with hyphens (mobileMenu → mobile-menu: resolve.js).
    var name = H.resolve.adjustment(part);
    if (own(element, tpl, part) === value) delete ov[name];
    else ov[name] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  /* ---------- the stage: a shadow root in the identity's variables ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    '.st-stage{box-sizing:border-box;display:grid;gap:12px;inline-size:100%;padding:12px;overflow-x:auto;border-radius:inherit;' +
    'background:var(--color-surface);color:var(--color-on-surface);font-family:var(--font-body);' +
    'line-height:var(--line-height);font-size:16px;text-align:start}' +
    '.st-stage *,.st-stage *::before,.st-stage *::after{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '.hw-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;' +
    'clip-path:inset(50%);white-space:nowrap;border:0}' +
    '.st-row{display:flex;flex-wrap:wrap;align-items:start;gap:12px}' +
    '.st-cap{margin:0 0 4px;font-size:.8rem;font-weight:700;color:var(--color-muted-text)}' +
    '.st-page{position:relative;container-type:inline-size;display:grid;align-content:start;overflow:hidden;' +
    'background:var(--color-background);border:1px solid var(--color-border);border-radius:10px;--sc-view:100%}' +
    '.st-page[data-w="phone"]{inline-size:340px;block-size:440px;zoom:.72}' +
    '.st-page[data-w="wide"]{inline-size:800px;zoom:.74}' +
    '.st-page[data-w="card"]{inline-size:760px;zoom:.34;border-radius:18px}.st-stage-card{padding:6px}' +
    '.st-page>.hw-menu-layer{position:absolute;inset:0;z-index:30}' +
    '.st-page .hw-header[data-sticky]{position:relative;inset-block-start:auto}' +
    '.st-body{display:grid;gap:8px;padding:14px}' +
    '.st-hero{block-size:70px;border-radius:8px;background:var(--color-surface)}' +
    '.st-line{block-size:9px;border-radius:5px;background:var(--color-surface)}' +
    '.st-line:nth-child(3){inline-size:70%}' +
    '.st-page[data-state="scrolled"] .st-hero{display:none}' +
    '.st-page .hw-dock{position:absolute;inset:0;z-index:25;display:flex}' +
    '.st-stage .st-page .hw-dock .hw-dock-float{visibility:visible}' +
    '.st-page.st-tall{block-size:600px}' +
    '.st-page[data-w="mini"]{inline-size:800px;zoom:.3;border-radius:20px;padding-inline:14px}' +
    '.st-link{appearance:none;margin:0;padding:0;background:none;border:0;font:inherit;font-weight:700;' +
    'color:var(--color-accent-text)}' +
    '.st-page[data-w="card"].st-clip{block-size:620px}' +
    '.st-page[data-w="phone"].st-auto{block-size:auto}' +
    '.st-page>.hw-hero,.st-page>.hw-sec{padding-inline:14px}' +
    '.st-page>.hw-hero[data-layout="overlay"]{margin:10px}' +
    '.st-variants{display:flex;flex-wrap:wrap;align-items:start;gap:10px}' +
    '.st-variant{display:grid;gap:4px}' +
    '.st-variant[data-chosen] .st-page{outline:3px solid var(--color-focus-ring);outline-offset:2px}' +
    '.st-kind{display:grid;gap:6px;padding-block-end:10px;border-block-end:1px solid var(--color-border)}' +
    '.st-page .hw-exit{position:relative;min-block-size:100%}' +
    '.st-products{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:14px}' +
    '.st-products[data-card="list"]{grid-template-columns:minmax(0,1fr);gap:0}' +
    '.st-buy{display:grid;gap:10px;padding:14px}' +
    '.st-flow{display:flex;flex-wrap:wrap;align-items:start;gap:12px}' +
    '.st-box{display:grid;gap:6px;padding:10px;border:1px solid var(--color-border);border-radius:8px;' +
    'background:var(--color-background)}' +
    '.st-box>strong{font-size:.85rem}' +
    '.st-cartdrawer{position:absolute;inset-block:0;inset-inline-end:0;inline-size:62%;display:grid;align-content:start;' +
    'gap:8px;padding:12px;background:var(--color-background);border-inline-start:1px solid var(--color-border);' +
    'box-shadow:var(--shadow-lg)}' +
    '.st-scrim{position:absolute;inset:0;background:var(--color-on-surface);opacity:.25}' +
    '.st-costeps{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:12px 12px 0;list-style:none;font-size:.8rem}' +
    '.st-costeps li{padding:2px 8px;border:1px solid var(--color-border);border-radius:99px}' +
    '.st-costeps li[aria-current]{border-color:var(--color-primary);font-weight:700}' +
    '.st-copage{display:grid;gap:8px;padding:12px}' +
    // The scroll story's drawings: moments of it side by side, in the order they are read.
    '.st-film{display:flex;gap:6px}' +
    '.st-shot{position:relative;inline-size:98px;block-size:70px;overflow:hidden;border:1px solid var(--color-border);' +
    'border-radius:8px;background:var(--color-background)}' +
    '.st-shot>*{position:absolute;display:block}' +
    '.st-pic{inset:0;margin:auto;inline-size:56px;block-size:40px;border-radius:6px;' +
    'background:linear-gradient(150deg,color-mix(in srgb,var(--color-primary) 55%,var(--color-background)),var(--color-primary))}' +
    '.st-pic[data-at="mid"]{inline-size:80px;block-size:56px}' +
    '.st-pic[data-at="full"]{inline-size:100%;block-size:100%;border-radius:0}' +
    '.st-pic[data-at="end"]{inset-block:10px;inset-inline:auto 8px;margin:0;inline-size:44px;block-size:52px}' +
    '.st-pic[data-turn]{transform:perspective(160px) rotateY(var(--turn))}' +
    '.st-pic[data-look="b"]{background:var(--color-secondary)}' +
    '.st-pic[data-look="c"]{background:linear-gradient(150deg,var(--color-secondary),var(--color-primary))}' +
    '.st-words{display:grid;gap:4px;inset-inline-start:8px;inline-size:34px}' +
    '.st-words[data-at="up"]{inset-block-start:10px}.st-words[data-at="mid"]{inset-block-start:28px}' +
    '.st-words[data-at="low"]{inset-block-start:46px}' +
    '.st-words>span{display:block;block-size:5px;border-radius:3px;background:var(--color-on-surface);opacity:.75}' +
    '.st-words>span:last-child{inline-size:70%;opacity:.35}' +
    '.st-words[data-card]{inset-block-start:38px;inline-size:52px;padding:6px;border-radius:5px;' +
    'background:var(--color-background)}' +
    '@media (prefers-reduced-motion: reduce){.st-stage *{transition:none!important;animation:none!important}}';

  function recipeCss(element, id) {
    var tpl = H.library.find(element, id) || H.library.find(element, H.resolve.DEFAULTS[element]);
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }

  function stage(host, identity, extra) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.textContent = '';
    var mode = previewMode();
    var L = uiLang();
    var comp = identity.extensions.components || {};
    var style = document.createElement('style');
    var css = [
      STAGE,
      H.web ? H.web.css : '',
      recipeCss('buttons', comp.button),
      recipeCss('inputs', comp.input || (identity.selections.inputs && identity.selections.inputs.template)),
      extra || ''
    ].join('\n');
    style.textContent = css;
    var box = document.createElement('div');
    box.className = 'st-stage';
    box.setAttribute('inert', '');
    box.setAttribute('data-mode', mode);
    box.setAttribute('dir', L === 'en' ? 'ltr' : 'rtl');
    box.setAttribute('lang', L);
    box.style.colorScheme = mode;
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      box.style.setProperty(p[0], p[1]);
    });
    box.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L === 'en' ? 'en' : 'ar']));
    root.appendChild(style);
    root.appendChild(box);
    return box;
  }

  /* A small ctx for the website kit (scenes/web.js): the panel's language and the identity's icons, button and form
     fields; nothing to click or scroll (ctx.live false, no layer). */
  function kit(identity, site) {
    var L = uiLang();
    var ext = identity.extensions;
    var iconsTpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    var btn = H.library.find('buttons', ext.components.button);
    var numerals = ext.numerals === 'arab' ? 'arab' : 'latn';
    var draw = function (meaning, container) {
      var node =
        iconsTpl && H.icons
          ? H.icons.render(iconsTpl, meaning, { fill: ext.icons.fill, container: container, mirror: ext.rtl.mirror })
          : null;
      return node || el('span', 'hw-icon');
    };
    return {
      lang: L,
      el: function (tag, cls, text) {
        var n = el(tag, cls);
        if (text != null) n.textContent = text;
        return n;
      },
      brand: identity.name,
      live: false,
      layer: null,
      state: {},
      view: 440,
      site: site,
      icons: ext.icons,
      icon: function (m) {
        return draw(m, ext.icons.container);
      },
      glyph: function (m) {
        return draw(m, 'none');
      },
      button: function (label) {
        return btn && H.preview ? H.preview.fromRecipe(btn.recipe, { label: label }) : el('button');
      },
      input: H.preview ? H.preview.input : null,
      colors: identity.tokens.color[previewMode()],
      contrastLevel: (identity.project && identity.project.contrast) || 'AA',
      money: function (n) {
        return H.locale
          ? H.locale.moneyNode(document, n, L, numerals, ext.currency || 'symbol')
          : el('span', null, String(n));
      },
      date: function (d, opts) {
        return H.locale ? H.locale.date(d, L, numerals, ext.calendar || 'gregory', opts) : '';
      },
      num: function (n, opts) {
        try {
          return new Intl.NumberFormat(L === 'ar' ? 'ar-u-nu-' + numerals : 'en-u-nu-latn', opts).format(n);
        } catch (e) {
          return String(n);
        }
      }
    };
  }

  // The identity's website parts, with one element's parts replaced (a card's template).
  function siteWith(identity, element, tpl) {
    var site = H.preview.siteOf(identity);
    if (!tpl) return site;
    if (element === 'header') {
      var x = tpl.extras || {};
      site.header = {
        template: tpl.id,
        sticky: own('header', tpl, 'sticky'),
        mobileMenu: own('header', tpl, 'mobileMenu'),
        collapse: x.collapse === 'always' ? 'always' : 'narrow',
        search: x.search === true
      };
    } else if (element === 'footer') {
      var lay = tpl.tokens && tpl.tokens.footer && tpl.tokens.footer.layout;
      site.footer = {
        template: tpl.id,
        layout: lay && lay.$value === 'line' ? 'line' : 'columns',
        blocks: ((tpl.extras && tpl.extras.blocks) || []).map(function (b) {
          return { name: String(b).replace(/\?$/, ''), optional: /\?$/.test(String(b)) };
        })
      };
    }
    return site;
  }

  /* ---------- sample content (the dictionaries) ---------- */

  function headerOptions(K, t, o) {
    o = o || {};
    return {
      links: [
        { id: 'home', label: t('gallery.site.s.home'), current: true },
        { id: 'about', label: t('gallery.site.s.about') },
        { id: 'services', label: t('gallery.site.s.services') },
        { id: 'contact', label: t('gallery.site.s.contact') }
      ],
      actions: o.actions || [K.button(t('gallery.site.s.cta'))],
      search: { label: t('gallery.site.s.search') },
      state: o.state,
      menu: { open: !!o.into, into: o.into }
    };
  }

  function footerOptions(t) {
    return {
      about: t('gallery.site.s.aboutText'),
      columns: [
        {
          title: t('gallery.site.s.company'),
          links: [
            { label: t('gallery.site.s.about') },
            { label: t('gallery.site.s.services') },
            { label: t('gallery.site.s.contact') }
          ]
        },
        {
          title: t('gallery.site.s.help'),
          links: [
            { label: t('gallery.site.s.faq') },
            { label: t('gallery.site.s.shipping') },
            { label: t('gallery.site.s.returns') }
          ]
        }
      ],
      social: [{ label: t('gallery.site.s.x') }, { label: t('gallery.site.s.instagram') }]
    };
  }

  function page(K, width, state) {
    var p = K.el('div', 'st-page');
    p.setAttribute('data-w', width);
    if (state) p.setAttribute('data-state', state);
    return p;
  }
  function body(K) {
    var b = K.el('div', 'st-body');
    b.appendChild(K.el('div', 'st-hero'));
    b.appendChild(K.el('div', 'st-line'));
    b.appendChild(K.el('div', 'st-line'));
    return b;
  }
  function captioned(K, text, node) {
    var box = K.el('div');
    box.appendChild(K.el('p', 'st-cap', text));
    box.appendChild(node);
    return box;
  }

  /* ---------- header ---------- */

  function drawHeaderCard(host, identity, t) {
    var tpl = H.library.find('header', host.getAttribute('data-site-template'));
    var box = stage(host, identity, recipeCss('header', tpl && tpl.id));
    box.classList.add('st-stage-card');
    if (!tpl || !H.web) return;
    var K = kit(identity, siteWith(identity, 'header', tpl));
    var p = page(K, 'card');
    p.appendChild(H.web.header(K, headerOptions(K, t)));
    p.appendChild(body(K));
    box.appendChild(p);
  }

  function drawHeader(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawHeaderCard(host, identity, t);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.header.present;
    HEADER_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-header-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-header-' + row.id) === site.header[row.id]);
      });
    });
    var host = panel.querySelector('[data-header-sample]');
    if (!host || !H.web) return;
    var box = stage(host, identity, recipeCss('header', site.header.template));
    var K = kit(identity, site);
    var row = K.el('div', 'st-row');
    STATES.forEach(function (st) {
      var p = page(K, 'phone', st.id);
      p.appendChild(
        H.web.header(
          K,
          headerOptions(K, t, { state: st.id === 'scrolled' ? 'scrolled' : null, into: st.id === 'open' ? p : null })
        )
      );
      p.appendChild(body(K));
      // The open menu goes over the page, as in the examples.
      var layer = p.querySelector(':scope > .hw-menu-layer');
      if (layer) p.appendChild(layer);
      p.setAttribute('data-header-state', st.id);
      row.appendChild(captioned(K, t(st.key), p));
    });
    box.appendChild(row);
    var wide = page(K, 'wide');
    wide.appendChild(H.web.header(K, headerOptions(K, t)));
    box.appendChild(captioned(K, t('gallery.header.wide'), wide));
  }

  /* ---------- footer ---------- */

  function drawFooterCard(host, identity, t) {
    var tpl = H.library.find('footer', host.getAttribute('data-site-template'));
    var box = stage(host, identity, recipeCss('footer', tpl && tpl.id));
    box.classList.add('st-stage-card');
    if (!tpl || !H.web) return;
    var K = kit(identity, siteWith(identity, 'footer', tpl));
    var p = page(K, 'card');
    p.appendChild(H.web.footer(K, footerOptions(t)));
    box.appendChild(p);
  }

  function drawFooter(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawFooterCard(host, identity, t);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.footer.present;
    var host = panel.querySelector('[data-footer-sample]');
    if (!host || !H.web) return;
    var box = stage(host, identity, recipeCss('footer', site.footer.template));
    var K = kit(identity, site);
    var wide = page(K, 'wide');
    wide.setAttribute('data-footer-width', 'wide');
    wide.appendChild(H.web.footer(K, footerOptions(t)));
    box.appendChild(wide);
    var phone = page(K, 'phone');
    phone.setAttribute('data-footer-width', 'phone');
    phone.style.blockSize = 'auto';
    phone.appendChild(H.web.footer(K, footerOptions(t)));
    box.appendChild(phone);
  }

  /* ---------- site extras ---------- */

  // A card's drawing: a phone with the preset's extras as boxes.
  function extrasDrawing(ctx, tpl) {
    var mini = ctx.el('span', 'g-sample sx-mini');
    mini.setAttribute('aria-hidden', 'true');
    ['whatsapp', 'announce', 'cookies', 'stickyCta', 'toTop'].forEach(function (p) {
      mini.setAttribute('data-' + p.toLowerCase(), own('site-extras', tpl, p) || 'none');
    });
    ['sx-announce', 'sx-head', 'sx-body', 'sx-cookie', 'sx-whatsapp', 'sx-top', 'sx-cta'].forEach(function (c) {
      mini.appendChild(ctx.el('span', c));
    });
    return mini;
  }

  function drawExtras(panel, identity, t) {
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.extras.present;
    EXTRAS_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-extras-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-extras-' + row.id) === site.extras[row.id]);
      });
    });
    var host = panel.querySelector('[data-extras-sample]');
    if (!host || !H.web) return;
    var box = stage(host, identity, recipeCss('header', site.header.template));
    var K = kit(identity, site);
    var p = page(K, 'phone');
    p.className += ' st-tall';
    var bar = H.web.announce(K, [
      { tag: t('gallery.site.s.tag'), text: t('gallery.site.s.announceOne') },
      { text: t('gallery.site.s.announceTwo') }
    ]);
    if (bar) p.appendChild(bar);
    p.appendChild(H.web.header(K, headerOptions(K, t, { actions: [H.web.langSwitch(K)] })));
    p.appendChild(body(K));
    var dock = K.el('div', 'hw-dock');
    var float = K.el('div', 'hw-dock-float');
    var cookie = K.el('div', 'hw-dock-cookie');
    var cta = K.el('div', 'hw-dock-bar');
    dock.appendChild(float);
    dock.appendChild(cookie);
    dock.appendChild(cta);
    H.web.toTop(K, { into: float, shown: true });
    H.web.whatsapp(K, { into: float });
    H.web.cookies(K, { phase: 'ask', into: cookie });
    H.web.stickyCta(K, t('gallery.site.s.cta'), { into: cta });
    p.appendChild(dock);
    p.setAttribute('data-extras-phone', '');
    box.appendChild(p);
  }

  /* ---------- the first screen and the ready sections (part B) ---------- */

  // A template's own parts (tokens.hero or tokens.sections).
  function partsOfTpl(element, tpl) {
    var g = (tpl && tpl.tokens && tpl.tokens[GROUP[element]]) || {};
    var out = {};
    Object.keys(g).forEach(function (k) {
      out[k] = g[k].$value;
    });
    return out;
  }

  // The kit's sample content (scenes/blocks.js, TEXT.*.sample) as the hero and the blocks take it.
  function sampleOf(K) {
    return (H.web.blocksText[K.lang] || H.web.blocksText.ar).sample;
  }
  function heroContent(K, parts) {
    var S = sampleOf(K).hero;
    return {
      parts: parts,
      kicker: S.kicker,
      title: S.title,
      lead: S.lead,
      points: S.points,
      actions: [K.button(S.primary), K.el('button', 'st-link', S.secondary)],
      media: null,
      trust: { logos: S.logos, rating: { value: S.rating[0], count: S.rating[1] } }
    };
  }
  function blockContent(K, kind) {
    var S = sampleOf(K);
    var c = { title: S.title[kind] };
    if (kind === 'features')
      c.items = S.features.map(function (f, i) {
        return { title: f[0], text: f[1], icon: ['check', 'clock', 'user'][i] };
      });
    else if (kind === 'testimonials')
      c.items = S.testimonials.map(function (x) {
        return { quote: x[0], name: x[1], role: x[2] };
      });
    else if (kind === 'faq') c.items = S.faq;
    else if (kind === 'pricing')
      c.plans = S.plans.map(function (p, i) {
        return {
          name: p[0],
          text: p[1],
          monthly: p[2],
          yearly: p[3],
          features: p[4],
          featured: i === 1,
          key: S.planKey
        };
      });
    else if (kind === 'stats')
      c.items = S.stats.map(function (x) {
        return { value: x[0], label: x[1] };
      });
    else if (kind === 'logos') c.items = S.logos;
    else if (kind === 'cta') {
      c.lead = S.cta[0];
      c.actions = [K.button(S.cta[1])];
    } else if (kind === 'team')
      c.items = S.team.map(function (x) {
        return { name: x[0], role: x[1] };
      });
    else if (kind === 'gallery')
      c.items = S.gallery.map(function (x) {
        return { title: x, tag: S.galleryTag };
      });
    else if (kind === 'contact')
      c.details = {
        phone: '0112345678',
        email: 'hello@example.com',
        address: S.contact.address,
        hours: S.contact.hours
      };
    else if (kind === 'compare') {
      c.columns = S.compareColumns;
      c.rows = S.compare;
    } else if (kind === 'guarantee') {
      c.days = S.guarantee[0];
      c.title = S.guarantee[1];
      c.text = S.guarantee[2];
    }
    return c;
  }

  function drawHeroCard(host, identity) {
    var tpl = H.library.find('hero', host.getAttribute('data-site-template'));
    var box = stage(host, identity);
    box.classList.add('st-stage-card');
    if (!tpl || !H.web || !H.web.hero) return;
    var K = kit(identity, H.preview.siteOf(identity));
    var p = page(K, 'card');
    p.className += ' st-clip';
    p.appendChild(H.web.hero(K, heroContent(K, partsOfTpl('hero', tpl))));
    box.appendChild(p);
  }

  function drawHero(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawHeroCard(host, identity);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.hero.present;
    HERO_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-hero-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-hero-' + row.id) === site.hero[row.id]);
      });
    });
    var host = panel.querySelector('[data-hero-sample]');
    if (!host || !H.web || !H.web.hero) return;
    var box = stage(host, identity);
    var K = kit(identity, site);
    var wide = page(K, 'wide');
    wide.setAttribute('data-hero-width', 'wide');
    wide.appendChild(H.web.hero(K, heroContent(K)));
    box.appendChild(captioned(K, t('gallery.hero.wide'), wide));
    var phone = page(K, 'phone');
    phone.className += ' st-auto';
    phone.setAttribute('data-hero-width', 'phone');
    phone.appendChild(H.web.hero(K, heroContent(K)));
    box.appendChild(captioned(K, t('gallery.hero.phone'), phone));
  }

  // A scroll story drawn as moments side by side, in the order they are read: the picture, and the text beside or
  // over it. No story is one moment.
  var STORY_ROW = SECTION_ROWS.filter(function (row) {
    return row.id === 'story';
  })[0];
  function storyFilm(K, kind) {
    var film = K.el('div', 'st-film');
    film.setAttribute('data-story-film', kind);
    function shot(pic, words) {
      var s = K.el('div', 'st-shot');
      var p = K.el('span', 'st-pic');
      Object.keys(pic).forEach(function (k) {
        if (k === 'turn') {
          p.setAttribute('data-turn', '');
          p.style.setProperty('--turn', pic.turn + 'deg');
        } else p.setAttribute('data-' + k, pic[k]);
      });
      s.appendChild(p);
      if (words) {
        var w = K.el('span', 'st-words');
        if (words === 'card') w.setAttribute('data-card', '');
        else w.setAttribute('data-at', words);
        w.appendChild(K.el('span'));
        w.appendChild(K.el('span'));
        s.appendChild(w);
      }
      film.appendChild(s);
    }
    if (kind === 'grow') {
      shot({});
      shot({ at: 'mid' });
      shot({ at: 'full' }, 'card');
    } else if (kind === 'turn') {
      shot({ at: 'end', turn: -50 }, 'up');
      shot({ at: 'end', turn: 0 }, 'mid');
      shot({ at: 'end', turn: 50 }, 'low');
    } else if (kind === 'steps') {
      shot({ at: 'end' }, 'mid');
      shot({ at: 'end', look: 'b' }, 'mid');
      shot({ at: 'end', look: 'c' }, 'mid');
    } else shot({ at: 'end' }, 'mid');
    return film;
  }

  // A preset's card: three of its blocks drawn small (features, testimonials, prices).
  function drawSectionsCard(host, identity) {
    var tpl = H.library.find('sections', host.getAttribute('data-site-template'));
    var box = stage(host, identity);
    box.classList.add('st-stage-card');
    if (!tpl || !H.web || !H.web.section) return;
    var parts = partsOfTpl('sections', tpl);
    var K = kit(identity, H.preview.siteOf(identity));
    var p = page(K, 'card');
    p.className += ' st-clip';
    ['features', 'testimonials', 'pricing'].forEach(function (kind) {
      var c = blockContent(K, kind);
      c.variant = parts[kind];
      p.appendChild(H.web.section(K, kind, c));
    });
    box.appendChild(p);
  }

  function drawSections(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawSectionsCard(host, identity);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.sections.present;
    SECTION_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-sections-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-sections-' + row.id) === site.sections[row.id]);
      });
    });
    var host = panel.querySelector('[data-sections-sample]');
    if (!host || !H.web || !H.web.section) return;
    var box = stage(host, identity);
    var K = kit(identity, site);
    // Each block's variants, each drawn small; the identity's own is marked.
    SECTION_ROWS.slice(0, 12).forEach(function (row) {
      var kind = K.el('div', 'st-kind');
      kind.setAttribute('data-sections-kind', row.id);
      kind.appendChild(K.el('p', 'st-cap', t(row.key)));
      var list = K.el('div', 'st-variants');
      row.items.forEach(function (item) {
        var c = blockContent(K, row.id);
        c.variant = item.id;
        var p = page(K, 'mini');
        p.appendChild(H.web.section(K, row.id, c));
        var v = captioned(K, t(item.key), p);
        v.className = 'st-variant';
        v.setAttribute('data-variant-sample', item.id);
        if (site.sections[row.id] === item.id) v.setAttribute('data-chosen', '');
        list.appendChild(v);
      });
      kind.appendChild(list);
      box.appendChild(kind);
    });
    // The scroll story's shapes (phase 9), and where to see the chosen one move.
    var story = K.el('div', 'st-kind');
    story.setAttribute('data-sections-kind', 'story');
    story.appendChild(K.el('p', 'st-cap', t('gallery.sections.story.label')));
    var shapes = K.el('div', 'st-variants');
    var chosenStory = site.sections.story || 'none';
    STORY_ROW.items.forEach(function (item) {
      var v = captioned(K, t(item.key), storyFilm(K, item.id));
      v.className = 'st-variant';
      v.setAttribute('data-variant-sample', item.id);
      if (site.sections.present && chosenStory === item.id) v.setAttribute('data-chosen', '');
      shapes.appendChild(v);
    });
    story.appendChild(shapes);
    var motionless = identity.extensions.motionSpec;
    motionless = !!(motionless && motionless.spring && !(motionless.spring.response > 0));
    if (motionless) story.appendChild(K.el('p', 'st-cap', t('gallery.sections.story.still')));
    else if (chosenStory !== 'none') story.appendChild(K.el('p', 'st-cap', t('gallery.sections.story.where')));
    if (!motionless && chosenStory === 'turn')
      story.appendChild(K.el('p', 'st-cap', t('gallery.sections.story.pictures')));
    box.appendChild(story);
    // The exit offer, drawn open, when the identity has it.
    if (site.sections.exitOffer === 'once') {
      var ph = page(K, 'phone');
      ph.setAttribute('data-exit-sample', '');
      H.web.exitOffer(K, { into: ph, force: true });
      box.appendChild(captioned(K, t('gallery.sections.exitOffer.label'), ph));
    }
  }

  /* ---------- store and payment (part C) ---------- */

  // A template's parts (tokens.commerce and the list extras.payments), or the default's.
  function commerceOfTpl(tpl) {
    return H.resolve.partsOf('commerce', tpl || {}).parts;
  }
  function shopSample(K) {
    return (H.web.shopText[K.lang] || H.web.shopText.ar).sample;
  }
  function products(K, count) {
    var box = K.el('div', 'st-products');
    box.setAttribute('data-card', K.site.commerce.productCard);
    shopSample(K)
      .products.slice(0, count)
      .forEach(function (p) {
        box.appendChild(
          H.web.productCard(K, {
            name: p[0],
            cat: p[1],
            price: p[2],
            was: p[3],
            rating: p[4],
            badge: p[3] ? '−' + K.num(1 - p[2] / p[3], { style: 'percent', maximumFractionDigits: 0 }) : null
          })
        );
      });
    return box;
  }
  function buyBox(K) {
    var b = K.el('div', 'st-buy');
    var p = shopSample(K).products[0];
    b.appendChild(H.web.rating(K, p[4][0], p[4][1]));
    var price = K.el('strong');
    price.appendChild(K.money(p[2]));
    b.appendChild(price);
    var line = H.web.installments(K, p[2]);
    if (line) b.appendChild(line);
    var pays = H.web.payBadges(K);
    if (pays) b.appendChild(pays);
    return b;
  }
  // The cart (a side panel or its own page) and the checkout (steps or one page), drawn as sketches.
  function cartSketch(K) {
    var S = shopSample(K);
    var kind = K.site.commerce.cart;
    var p = page(K, 'phone');
    p.className += ' st-auto';
    p.style.blockSize = '300px';
    p.setAttribute('data-commerce-cart', kind);
    var lines = function (box) {
      box.appendChild(K.el('strong', null, S.cart));
      S.cartLines.forEach(function (n) {
        box.appendChild(K.el('span', null, n));
      });
      var t = K.el('span');
      t.appendChild(K.el('b', null, S.total + ' '));
      t.appendChild(K.money(268));
      box.appendChild(t);
      box.appendChild(K.button(S.checkout));
    };
    if (kind === 'drawer') {
      p.appendChild(body(K));
      p.appendChild(K.el('div', 'st-scrim'));
      var d = K.el('div', 'st-cartdrawer');
      lines(d);
      p.appendChild(d);
    } else {
      var pg = K.el('div', 'st-copage');
      var box = K.el('div', 'st-box');
      lines(box);
      pg.appendChild(box);
      p.appendChild(pg);
    }
    return p;
  }
  function checkoutSketch(K) {
    var S = shopSample(K);
    var kind = K.site.commerce.checkout;
    var p = page(K, 'phone');
    p.className += ' st-auto';
    p.setAttribute('data-commerce-checkout', kind);
    var pg = K.el('div', 'st-copage');
    if (kind === 'steps') {
      var ol = K.el('ol', 'st-costeps');
      S.steps.forEach(function (s, i) {
        var li = K.el('li', null, K.num(i + 1) + '. ' + s);
        if (!i) li.setAttribute('aria-current', 'step');
        ol.appendChild(li);
      });
      p.appendChild(ol);
      var one = K.el('div', 'st-box');
      one.appendChild(K.el('strong', null, S.steps[0]));
      one.appendChild(K.el('div', 'st-line'));
      one.appendChild(K.el('div', 'st-line'));
      pg.appendChild(one);
      pg.appendChild(K.button(S.next));
    } else {
      S.steps.slice(0, 3).forEach(function (s) {
        var box = K.el('div', 'st-box');
        box.appendChild(K.el('strong', null, s));
        box.appendChild(K.el('div', 'st-line'));
        pg.appendChild(box);
      });
      pg.appendChild(K.button(S.place));
    }
    p.appendChild(pg);
    return p;
  }
  function invoiceSample(K) {
    var S = shopSample(K);
    return H.web.invoice(K, {
      seller: K.brand || S.seller,
      date: new Date(2026, 11, 2, 14, 30),
      lines: [
        { name: S.products[0][0], qty: 1, amount: S.products[0][2] },
        { name: S.products[1][0], qty: 1, amount: S.products[1][2] }
      ]
    });
  }

  function drawCommerceCard(host, identity) {
    var tpl = H.library.find('commerce', host.getAttribute('data-site-template'));
    var box = stage(host, identity);
    box.classList.add('st-stage-card');
    if (!tpl || !H.web || !H.web.productCard) return;
    var site = H.preview.siteOf(identity);
    site.commerce = commerceOfTpl(tpl);
    var K = kit(identity, site);
    var p = page(K, 'card');
    p.className += ' st-clip';
    p.appendChild(products(K, 2));
    p.appendChild(buyBox(K));
    box.appendChild(p);
  }

  function drawCommerce(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawCommerceCard(host, identity);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.commerce.present;
    COMMERCE_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-commerce-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-commerce-' + row.id) === site.commerce[row.id]);
      });
    });
    var pays = site.commerce.payments || [];
    Array.prototype.forEach.call(panel.querySelectorAll('[data-commerce-pay]'), function (b) {
      b.setAttribute('aria-checked', String(pays.indexOf(b.getAttribute('data-commerce-pay')) !== -1));
    });
    var none = panel.querySelector('[data-commerce-none]');
    if (none) none.hidden = pays.length > 0;
    var host = panel.querySelector('[data-commerce-sample]');
    if (!host || !H.web || !H.web.productCard) return;
    var box = stage(host, identity);
    var K = kit(identity, site);
    var wide = page(K, 'wide');
    wide.setAttribute('data-commerce-width', 'wide');
    wide.appendChild(products(K, 3));
    box.appendChild(captioned(K, t('gallery.commerce.cards'), wide));
    var buy = page(K, 'phone');
    buy.className += ' st-auto';
    buy.setAttribute('data-commerce-buy', '');
    buy.appendChild(buyBox(K));
    box.appendChild(captioned(K, t('gallery.commerce.price'), buy));
    var flow = K.el('div', 'st-flow');
    flow.appendChild(cartSketch(K));
    flow.appendChild(checkoutSketch(K));
    box.appendChild(captioned(K, t('gallery.commerce.flow'), flow));
    var inv = page(K, 'phone');
    inv.className += ' st-auto';
    inv.setAttribute('data-commerce-invoice', site.commerce.invoice);
    var ib = K.el('div', 'st-buy');
    ib.appendChild(invoiceSample(K));
    inv.appendChild(ib);
    box.appendChild(captioned(K, t('gallery.commerce.invoiceSample'), inv));
  }

  /* ---------- the parts ---------- */

  var shown = {};
  var DRAW = {
    header: drawHeader,
    footer: drawFooter,
    'site-extras': drawExtras,
    hero: drawHero,
    sections: drawSections,
    commerce: drawCommerce
  };
  document.addEventListener('hawiya:preview', function () {
    if (!H.state) return;
    Object.keys(shown).forEach(function (e) {
      if (shown[e] && shown[e].isConnected) DRAW[e](shown[e], H.state.identity(), H.i18n.t);
    });
  });

  function rows(ctx, element, defs, prefix) {
    var box = ctx.el('div', 'i-settings st-settings');
    defs.forEach(function (def) {
      var r = H.gallery.segment(ctx, {
        key: def.key,
        items: def.items,
        attr: 'data-' + prefix + '-' + def.id,
        pick: function (v) {
          ctx.change(
            function (c) {
              setPart(c, element, def.id, v, H.state.identity());
            },
            [element]
          );
        }
      });
      r.setAttribute('data-site-part', def.id);
      box.appendChild(r);
    });
    return box;
  }

  function olderNote(ctx, key) {
    var older = ctx.el('p', 'note');
    older.setAttribute('data-site-older', '');
    older.setAttribute('data-i18n', key);
    older.textContent = ctx.t(key);
    older.hidden = true;
    return older;
  }

  function result(ctx, key, attr) {
    var box = ctx.el('div', 'c-result');
    var title = ctx.el('p', 'c-title');
    title.setAttribute('data-i18n', key);
    title.textContent = ctx.t(key);
    box.appendChild(title);
    var host = ctx.el('span', 'c-sample st-sample');
    host.setAttribute(attr, '');
    host.setAttribute('aria-hidden', 'true');
    box.appendChild(host);
    return box;
  }

  function note(ctx, key) {
    var n = ctx.el('p', 'note');
    n.setAttribute('data-i18n', key);
    n.textContent = ctx.t(key);
    return n;
  }

  function recipeSample(tpl, ctx) {
    var host = ctx.el('span', 'g-sample c-sample st-card');
    host.setAttribute('data-site-template', tpl.id);
    host.setAttribute('aria-hidden', 'true');
    return host;
  }

  H.galleryParts.header = {
    setPart: setPart,
    sample: recipeSample,
    // A card sets the template, its behavior adjustments cleared.
    pick: function (c, tpl) {
      c.selections.header = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES.header.older.key));
      box.appendChild(rows(ctx, 'header', HEADER_ROWS, 'header'));
      box.appendChild(result(ctx, NOTES.header.sample.key, 'data-header-sample'));
      box.appendChild(note(ctx, NOTES.header.note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown.header = panel;
      drawHeader(panel, ctx.identity, ctx.t);
    }
  };

  H.galleryParts.footer = {
    sample: recipeSample,
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES.footer.older.key));
      box.appendChild(result(ctx, NOTES.footer.sample.key, 'data-footer-sample'));
      box.appendChild(note(ctx, NOTES.footer.note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown.footer = panel;
      drawFooter(panel, ctx.identity, ctx.t);
    }
  };

  H.galleryParts['site-extras'] = {
    setPart: setPart,
    sample: function (tpl, ctx) {
      return extrasDrawing(ctx, tpl);
    },
    pick: function (c, tpl) {
      c.selections['site-extras'] = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES['site-extras'].older.key));
      box.appendChild(rows(ctx, 'site-extras', EXTRAS_ROWS, 'extras'));
      box.appendChild(result(ctx, NOTES['site-extras'].sample.key, 'data-extras-sample'));
      box.appendChild(note(ctx, NOTES['site-extras'].note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown['site-extras'] = panel;
      drawExtras(panel, ctx.identity, ctx.t);
    }
  };

  function partedPart(element, rowsDef, prefix, sampleAttr) {
    return {
      setPart: setPart,
      sample: recipeSample,
      // A card sets the template, its adjustments cleared.
      pick: function (c, tpl) {
        c.selections[element] = { template: tpl.id };
      },
      after: function (ctx) {
        var box = ctx.el('div', 'c-custom');
        box.appendChild(olderNote(ctx, NOTES[element].older.key));
        box.appendChild(rows(ctx, element, rowsDef, prefix));
        box.appendChild(result(ctx, NOTES[element].sample.key, sampleAttr));
        box.appendChild(note(ctx, NOTES[element].note.key));
        return box;
      },
      update: function (panel, ctx) {
        shown[element] = panel;
        DRAW[element](panel, ctx.identity, ctx.t);
      }
    };
  }
  H.galleryParts.hero = partedPart('hero', HERO_ROWS, 'hero', 'data-hero-sample');
  H.galleryParts.sections = partedPart('sections', SECTION_ROWS, 'sections', 'data-sections-sample');

  // The payment methods: each one on or off (any number, none included), so a group of checkboxes.
  function paymentSwitches(ctx) {
    var box = ctx.el('div', 'i-setting');
    box.setAttribute('data-site-part', 'payments');
    var head = ctx.el('p', 'c-title');
    head.id = 'cm-payments-label';
    head.setAttribute('data-i18n', 'gallery.commerce.payments.label');
    head.textContent = ctx.t('gallery.commerce.payments.label');
    box.appendChild(head);
    var seg = ctx.el('div', 'seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-labelledby', head.id);
    PAY_KEYS.forEach(function (item) {
      var id = item.id;
      var b = ctx.el('button');
      b.type = 'button';
      b.setAttribute('role', 'checkbox');
      b.setAttribute('aria-checked', 'false');
      b.setAttribute('data-commerce-pay', id);
      b.setAttribute('data-i18n', item.key);
      b.textContent = ctx.t(item.key);
      b.addEventListener('click', function () {
        var now = H.preview.siteOf(H.state.identity()).commerce.payments || [];
        var on = now.indexOf(id) === -1;
        var next = PAYMENTS.filter(function (p) {
          return p === id ? on : now.indexOf(p) !== -1;
        });
        ctx.change(
          function (c) {
            setPart(c, 'commerce', 'payments', next, H.state.identity());
          },
          ['commerce']
        );
      });
      seg.appendChild(b);
    });
    box.appendChild(seg);
    var none = ctx.el('p', 'note');
    none.setAttribute('data-commerce-none', '');
    none.setAttribute('data-i18n', 'gallery.commerce.payments.none');
    none.textContent = ctx.t('gallery.commerce.payments.none');
    none.hidden = true;
    box.appendChild(none);
    return box;
  }

  H.galleryParts.commerce = {
    setPart: setPart,
    sample: recipeSample,
    pick: function (c, tpl) {
      c.selections.commerce = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES.commerce.older.key));
      var r = rows(ctx, 'commerce', COMMERCE_ROWS, 'commerce');
      // The payment methods after the checkout, before the pay-later line.
      r.insertBefore(paymentSwitches(ctx), r.children[4] || null);
      box.appendChild(r);
      box.appendChild(result(ctx, NOTES.commerce.sample.key, 'data-commerce-sample'));
      box.appendChild(note(ctx, NOTES.commerce.note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown.commerce = panel;
      drawCommerce(panel, ctx.identity, ctx.t);
    }
  };
})();
