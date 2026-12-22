/*
 * The website kit (add-ons batch 5, «المواقع وصفحات الهبوط»): the header and menu, the footer and the site extras
 * the website and landing examples build with. Browser: window.Hawiya.web. Not an example: preview.js gives every
 * scene these as ctx.header, ctx.footer, ctx.whatsapp, ctx.announce, ctx.cookies, ctx.langSwitch, ctx.toTop and
 * ctx.stickyCta, and puts web.css (the behaviors: sticky, hide on scroll, the phone menu, the floating keys) and the
 * chosen header and footer recipes in every scene. The panels draw their samples with the same functions.
 *
 * What the identity says comes in ctx.site (preview.js, siteOf):
 *   header  { template, sticky: none | sticky | shrink | hide-on-scroll, mobileMenu: drawer | fullscreen | sheet,
 *             collapse: narrow | always (where the links fold into the menu key), search: true | false }
 *   footer  { template, layout: columns | line, blocks: [{ name, optional }] }   (a block marked optional is drawn
 *             only when the page gives its content; the others are drawn with sample content when it does not)
 *   extras  { whatsapp: none | circle | pill, announce: none | static | rotating, cookies: bar | card | none,
 *             language: text | short, toTop: none | button, stickyCta: none | mobile }
 *
 * The functions (ctx is a scene's ctx; the panels pass a small one of their own: ctx.live false, no layer):
 *   header(ctx, o)    <header class="hw-header"> (class contract: .hw-brand, .hw-nav, .hw-nav-link with
 *                     aria-current, .hw-header-actions, .hw-menu-btn, .hw-drawer). o: { brand (text or node),
 *                     onBrand(ev), links: [{ id, label, current, onClick(ev) }], actions: [node], label (the menu's
 *                     name), search: { label, onOpen(ev) } (drawn when the template has a search field), menu: { open,
 *                     onOpen(ev), onClose(ev), extra: [node], into (a box for the open menu where there is no layer) },
 *                     state: 'scrolled' (a panel's sample), middle: [node] (after the brand: a store's search box),
 *                     navBefore: [node] (first in the links: a departments menu), navClass, menu.body: [node] (the
 *                     page's own lists for the open menu, in place of the links) }. Keys carry data-k: brand, nav-<id>, header-search, menu,
 *                     drawer-x, drawer-<id>. The open menu goes in ctx.layer (a side drawer from the start side, the
 *                     whole window, or a sheet from the bottom); Esc and the backdrop call o.menu.onClose, and Tab
 *                     stays inside it. On scroll the header gets data-scrolled (a transparent header turns solid) and,
 *                     for hide-on-scroll, data-hidden while the visitor scrolls down. A header that shrinks keeps its
 *                     full height in the page and slides its top edge out by --hw-shrink, so nothing under it moves.
 *   footer(ctx, o)    <footer class="hw-footer"> (contract: .hw-footer-cols, .hw-footer-col, .hw-footer-bottom,
 *                     .hw-footer-links). o: { brand, about, columns: [{ title, links: [{ id, label, onClick }] }],
 *                     social: [{ label, onClick, k }], socialTitle, newsletter: { title, text, form (node) }, contact: { title,
 *                     phone, email, address, hours }, trust: { cr, vat, payments: [mada, applepay, stcpay, visa,
 *                     mastercard, cod] }, rights, legal: [{ label, onClick }] ([] for none), bottom: [node] (the page's own
 *                     keys for the bottom row), aboutExtra: [node] (more for the about column), toTop: { label, onClick, k } }
 *   whatsapp(ctx, o)  the WhatsApp key (circle: the glyph; pill: the glyph and «تواصل معنا»), at the bottom on the end
 *                     side of the reading direction; o.onClick, or a note that it opens the chat. null for none
 *   announce(ctx, items, o)  the bar above the header: items [{ tag, text (or a function giving a node), link: { label,
 *                     onClick, k } }] (or texts); o.k names the keys (<k>-prev, <k>-next, <k>-x);
 *                     static shows the first, rotating shows them in turn (keys to go back and on; it pauses on hover
 *                     and focus and stands still under reduced motion). o.closed, o.onClose(ev). null for none
 *   cookies(ctx, o)   the cookie notice (bar or card), shown once the visitor scrolls a little, never on the review
 *                     page. o: { phase: wait | ask | done (a scene that keeps its own), onShow(), text, keys: [node]
 *                     (the scene's own), body: [node] (more of the scene's own), hidden (a dialog is open) }; with no
 *                     keys, accept and decline. null for none
 *   langSwitch(ctx, o) the language key: «English» / «العربية» (text) or «EN» / «AR» (short); it switches the
 *                     preview's language; data-k lang
 *   toTop(ctx, o)     a floating back-to-top key that appears after scrolling. null for none
 *   stickyCta(ctx, label, o)  a bottom action bar on narrow screens, with the identity's button; o.onClick, o.note.
 *                     null for none
 *   still(ctx), reveals(ctx), step(ctx, ms), countTime(ctx, ms)
 *                     the motion of a website example (phase 9): nothing moves (reduced motion, or an identity without
 *                     motion); its parts come in while scrolling (the identity's sections say so); the time between
 *                     the parts of a list, and a counting number's, from the personality (ms for an identity made
 *                     before the personalities). A hero's parts settle with the keyframes hw-settle: there from the
 *                     first paint, they only move the last few pixels.
 *
 * Sample words of the page in both preview languages (TEXT), not the tool's interface text (picker/i18n). Text-only
 * DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});

  var TEXT = {
    ar: {
      nav: 'القائمة الرئيسية',
      menu: ['القائمة', 'إغلاق القائمة'],
      search: 'ابحث في الموقع',
      whatsapp: ['تواصل معنا', 'تواصل معنا عبر واتساب', 'تُفتح المحادثة في واتساب على رقمنا.'],
      announce: ['الإعلانات', 'الإعلان السابق', 'الإعلان التالي', 'إخفاء الإعلان'],
      cookies: {
        label: 'ملفات تعريف الارتباط',
        text: 'نستخدم ملفات تعريف الارتباط لتحسين زيارتك. هل توافق؟',
        accept: 'موافق',
        decline: 'الضرورية فقط'
      },
      language: ['English', 'EN', 'عرض الموقع بالإنجليزية'],
      toTop: 'إلى الأعلى',
      footer: {
        rights: '© {year} {brand}. جميع الحقوق محفوظة.',
        legal: ['سياسة الخصوصية', 'الشروط والأحكام'],
        social: 'تابعنا',
        newsletter: {
          title: 'النشرة البريدية',
          text: 'جديدنا مرة في الشهر، بلا إزعاج.',
          label: 'بريدك الإلكتروني',
          placeholder: 'name@example.com',
          send: 'اشترك',
          error: 'اكتب بريدًا صحيحًا.',
          done: 'شكرًا، سجّلنا بريدك.'
        },
        contact: {
          title: 'تواصل معنا',
          phone: '0112345678',
          email: 'hello@example.com',
          hoursTitle: 'ساعات العمل',
          hours: 'الأحد إلى الخميس، {from} ص – {to} م'
        },
        trust: {
          cr: 'السجل التجاري: {n}',
          vat: 'الرقم الضريبي: {n}',
          payments: 'وسائل الدفع',
          names: {
            mada: 'مدى',
            applepay: 'Apple Pay',
            stcpay: 'STC Pay',
            visa: 'Visa',
            mastercard: 'Mastercard',
            cod: 'الدفع عند الاستلام'
          }
        }
      }
    },
    en: {
      nav: 'Main menu',
      menu: ['Menu', 'Close the menu'],
      search: 'Search the site',
      whatsapp: ['Chat with us', 'Chat with us on WhatsApp', 'The chat opens in WhatsApp, on our number.'],
      announce: ['Announcements', 'Previous announcement', 'Next announcement', 'Hide the announcement'],
      cookies: {
        label: 'Cookies',
        text: 'We use cookies to make your visit better. Do you agree?',
        accept: 'Accept',
        decline: 'Necessary only'
      },
      language: ['العربية', 'AR', 'Show the site in Arabic'],
      toTop: 'Back to top',
      footer: {
        rights: '© {year} {brand}. All rights reserved.',
        legal: ['Privacy policy', 'Terms'],
        social: 'Follow us',
        newsletter: {
          title: 'Newsletter',
          text: 'Our news once a month, no spam.',
          label: 'Your email',
          placeholder: 'name@example.com',
          send: 'Subscribe',
          error: 'Write a valid email.',
          done: 'Thank you, your email is in.'
        },
        contact: {
          title: 'Contact us',
          phone: '0112345678',
          email: 'hello@example.com',
          hoursTitle: 'Opening hours',
          hours: 'Sunday to Thursday, {from} am – {to} pm'
        },
        trust: {
          cr: 'Commercial registration: {n}',
          vat: 'VAT number: {n}',
          payments: 'Payment methods',
          names: {
            mada: 'mada',
            applepay: 'Apple Pay',
            stcpay: 'STC Pay',
            visa: 'Visa',
            mastercard: 'Mastercard',
            cod: 'Cash on delivery'
          }
        }
      }
    }
  };

  // Sample identifiers of a Saudi business (not real ones): a commercial registration and a VAT number.
  var SAMPLE = { cr: '1010123456', vat: '300123456700003', year: 2026 };
  var PAYMENTS = ['mada', 'applepay', 'stcpay', 'visa', 'mastercard'];
  var GLYPHS = ['visa', 'mastercard'];

  var CSS = [
    // Keys the kit builds: plain buttons the recipes and the rules below draw.
    ':where(.hw-brand, .hw-nav-link, .hw-menu-btn, .hw-header-search, .hw-drawer-x, .hw-menu-scrim, .hw-footer button, .hw-lang, .hw-announce button, .hw-whatsapp, .hw-totop, .hw-cookie button:not(.hw-btn)) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.hw-header-search, .hw-whatsapp, .hw-totop, .hw-lang, .hw-drawer-x) { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); }',
    // The header's behavior (the identity's header parts); its look is the recipe's.
    '.hw-header { position: relative; z-index: 20; min-inline-size: 0; }',
    '.hw-header[data-sticky="sticky"], .hw-header[data-sticky="hide-on-scroll"] { position: sticky; inset-block-start: var(--hw-header-top, 0px); }',
    // It shrinks (phase 9): the bar's own height never changes, its top edge slides out of the window by --hw-shrink
    // and what is in it goes back to the middle of what still shows. The floating bar gets smaller as a whole.
    '.hw-header[data-sticky="shrink"] { --hw-shrink: var(--space-3); position: sticky; inset-block-start: calc(var(--hw-header-top, 0px) - var(--hw-shrink)); }',
    '.hw-header[data-sticky="shrink"][data-header-template="header-search"] { --hw-shrink: var(--space-2); }',
    // Its links carry the line under the bar: they stay on it, so the bar slides out by half as much.
    '.hw-header[data-sticky="shrink"][data-header-template="header-underline"] { --hw-shrink: calc(var(--space-3) / 2); }',
    '.hw-header[data-sticky="shrink"] > * { transition: translate var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.hw-header[data-sticky="shrink"][data-scrolled]:not([data-header-template="header-floating"]) > * { translate: 0 calc(var(--hw-shrink) / 2); }',
    '.hw-header[data-sticky="shrink"][data-header-template="header-underline"] > .hw-nav { translate: none; }',
    '.hw-header[data-sticky="shrink"] > .hw-brand { transform-origin: 0 50%; transition: translate var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), scale var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '[dir="rtl"] .hw-header[data-sticky="shrink"] > .hw-brand { transform-origin: 100% 50%; }',
    '.hw-header[data-sticky="shrink"][data-header-template="header-centered"] > .hw-brand { transform-origin: 50% 50%; }',
    '.hw-header[data-sticky="shrink"][data-scrolled]:not([data-header-template="header-floating"]) > .hw-brand { scale: 0.9; }',
    '.hw-header[data-sticky="shrink"][data-header-template="header-floating"] { --hw-shrink: 0px; transform-origin: 50% 0; transition: scale var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.hw-header[data-sticky="shrink"][data-header-template="header-floating"][data-scrolled] { scale: 0.94; }',
    '.hw-header[data-header-template="header-transparent"] { transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.hw-header.hw-header[data-sticky="hide-on-scroll"] { transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.hw-header[data-hidden] { transform: translateY(calc(-100% - var(--hw-header-top, 0px) - 4px)); }',
    '.hw-header > .hw-drawer { display: none; }',
    '.hw-header-search > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.hw-menu-btn .hw-icon { inline-size: 1.35em; block-size: 1.35em; }',
    '@container (min-width: 44.01rem) { .hw-header[data-collapse="narrow"] .hw-menu-btn { display: none; } }',
    '@container (max-width: 44rem) { .hw-header[data-collapse] .hw-nav { display: none; } }',
    '.hw-header[data-collapse="always"] .hw-nav { display: none; }',
    // The open menu: a side drawer from the start side, the whole window, or a sheet from the bottom.
    '.hw-menu-layer { display: grid; pointer-events: auto; }',
    '.hw-menu-scrim { position: absolute; inset: 0; background: rgb(0 0 0 / 0.45); cursor: default; animation: hw-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.hw-menu-layer > .hw-drawer { position: relative; z-index: 1; display: grid; grid-auto-rows: max-content; overflow-y: auto; box-shadow: var(--shadow-lg); }',
    '.hw-menu-layer[data-menu="drawer"] > .hw-drawer { justify-self: start; inline-size: min(20rem, 86%); block-size: var(--sc-view, 100%); animation: hw-from-start var(--motion-duration-slow, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.scene[dir="rtl"] .hw-menu-layer[data-menu="drawer"] > .hw-drawer, [dir="rtl"] > .hw-menu-layer[data-menu="drawer"] > .hw-drawer { animation-name: hw-from-start-rtl; }',
    '.hw-menu-layer[data-menu="fullscreen"] > .hw-drawer { inline-size: 100%; block-size: var(--sc-view, 100%); animation: hw-fade var(--motion-duration-base, 0.2s) ease-out; }',
    '.hw-menu-layer[data-menu="sheet"] > .hw-drawer { align-self: end; inline-size: 100%; max-block-size: 85%; border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); animation: hw-from-bottom var(--motion-duration-slow, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.hw-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); margin-block-end: var(--space-2); font-family: var(--font-heading); font-weight: 700; }',
    '.hw-drawer-x { flex: none; inline-size: 2.5rem; block-size: 2.5rem; border-radius: var(--radius-full); }',
    '.hw-drawer-x:hover { background: var(--color-surface); }',
    '.hw-drawer-extra { display: grid; gap: var(--space-2); margin-block-start: var(--space-3); }',
    '@keyframes hw-settle { from { transform: translateY(var(--motion-distance, 0.75rem)); } }',
    '@keyframes hw-fade { from { opacity: 0; } }',
    '@keyframes hw-from-start { from { transform: translateX(-100%); } }',
    '@keyframes hw-from-start-rtl { from { transform: translateX(100%); } }',
    '@keyframes hw-from-bottom { from { transform: translateY(100%); } }',
    // The footer's parts the recipes leave to the page.
    '.hw-footer { min-inline-size: 0; }',
    '.hw-footer > * { min-inline-size: 0; }',
    '.hw-footer :where(h3, p, ul) { margin: 0; }',
    // A page's own brand (a mark and its name) takes the footer's text color: a dark or a brand-colored footer too.
    '.hw-footer .hw-footer-brand, .hw-footer .hw-footer-brand * { color: inherit; }',
    '.hw-footer :where(ul) { padding: 0; list-style: none; }',
    '.hw-footer-links button:hover { text-decoration: underline; text-underline-offset: 3px; }',
    '.hw-footer-social { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.hw-footer-social button { display: inline-flex; align-items: center; min-block-size: 2.25rem; padding-inline: var(--space-3); border: 1px solid currentColor; border-radius: var(--radius-full); font-size: 0.875em; }',
    '.hw-footer-news { display: grid; gap: var(--space-2); }',
    '.hw-footer-news-form { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-2); }',
    '.hw-footer-news > * { min-inline-size: 0; }',
    '.hw-footer-news-form > .hw-field { flex: 1 1 12rem; min-inline-size: 0; }',
    '.hw-footer-news-form .hw-input { inline-size: 100%; min-inline-size: 0; }',
    '.hw-footer-news-form > .hw-btn { max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere; }',
    '.hw-footer-news-note { font-weight: 700; }',
    '.hw-footer-contact { display: grid; align-content: start; gap: var(--space-2); min-inline-size: 0; }',
    '.hw-footer-contact ul { display: grid; gap: var(--space-1); }',
    '.hw-footer-contact li { overflow-wrap: anywhere; }',
    '.hw-footer-trust { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); }',
    '.hw-footer-trust p { font-variant-numeric: tabular-nums; }',
    '.hw-footer-pay { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.hw-pay { display: inline-flex; align-items: center; gap: 0.35em; min-block-size: 1.9rem; padding-inline: var(--space-2); border: 1px solid currentColor; border-radius: var(--radius-sm); font-size: 0.8em; font-weight: 700; white-space: nowrap; }',
    '.hw-pay .hw-icon { inline-size: 2.6em; block-size: 1.7em; }',
    '.hw-footer-totop { display: inline-flex; align-items: center; gap: var(--space-1); font-weight: 700; }',
    // The announcement bar.
    '.hw-announce { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-primary); background: var(--color-primary); font-size: var(--sc-small, 0.875rem); text-align: center; }',
    '.hw-announce-msg { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1) var(--space-2); min-inline-size: 0; }',
    '.hw-announce-tag { padding-inline: var(--space-2); font-weight: 700; border: 1px solid currentColor; border-radius: var(--radius-full); }',
    '.hw-announce-link { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.hw-announce-key { display: inline-grid; place-items: center; flex: none; inline-size: 1.9rem; block-size: 1.9rem; border-radius: var(--radius-full); }',
    '.hw-announce-key:hover { background: color-mix(in srgb, var(--color-on-primary) 18%, transparent); }',
    '.hw-announce-count { font-variant-numeric: tabular-nums; opacity: 0.85; }',
    // The chevron points forward (it turns around in right-to-left text): the key that goes back turns it again.
    '.hw-announce-prev .hw-icon { transform: scaleX(-1); }',
    // The floating keys and bars: a box over the window that only its keys take clicks in.
    '.hw-dock { display: flex; flex-direction: column; justify-content: flex-end; pointer-events: none; }',
    '.hw-dock-float { display: flex; flex-direction: column; align-items: end; gap: var(--space-2); padding: var(--space-3); }',
    '.hw-dock-float > *, .hw-dock-cookie > *, .hw-dock-bar > * { pointer-events: auto; }',
    // While the cookie notice asks, the floating keys wait behind it (a small window has no room for both).
    '.hw-dock:has(.hw-cookie) .hw-dock-float { visibility: hidden; }',
    '.hw-whatsapp { position: relative; min-block-size: 3rem; padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); box-shadow: var(--shadow-lg); font-weight: 700; }',
    '.hw-whatsapp[data-whatsapp="circle"] { inline-size: 3.25rem; block-size: 3.25rem; padding: 0; }',
    '.hw-whatsapp .hw-icon { inline-size: 1.6em; block-size: 1.6em; }',
    '.hw-whatsapp-note { max-inline-size: 16rem; margin: 0; padding: var(--space-2) var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-md); font-size: var(--sc-small, 0.875rem); }',
    '.hw-totop { inline-size: 2.75rem; block-size: 2.75rem; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); box-shadow: var(--shadow-md); transition: opacity var(--motion-duration-base, 0.2s) ease; }',
    '.hw-totop:not([data-shown]) { visibility: hidden; opacity: 0; }',
    '.hw-totop .hw-icon { transform: rotate(-90deg); }',
    '[dir="rtl"] .hw-totop .hw-icon { transform: rotate(90deg); }',
    '.hw-dock-cookie { display: grid; padding-inline: var(--space-3); padding-block-end: var(--space-3); }',
    '.hw-cookie { display: grid; gap: var(--space-3); max-block-size: calc(var(--sc-view, 30rem) * 0.6); overflow-y: auto; padding: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); font-size: var(--sc-small, 0.875rem); animation: hw-from-bottom var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.hw-cookie[data-cookies="bar"] { inline-size: 100%; border-radius: var(--radius-md); }',
    '.hw-cookie[data-cookies="bar"] { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }',
    '.hw-cookie[data-cookies="card"] { justify-self: start; inline-size: min(22rem, 100%); border-radius: var(--radius-lg); }',
    '.hw-cookie p { margin: 0; }',
    '.hw-cookie-title { font-weight: 700; }',
    '.hw-cookie-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.hw-cookie-alt { padding-block: var(--space-2); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; }',
    '.hw-cookie-alt:hover { background: var(--color-surface); }',
    '@container (max-width: 34rem) { .hw-cookie[data-cookies="bar"] { grid-template-columns: minmax(0, 1fr); } }',
    '.hw-dock-bar { display: none; }',
    '.hw-sticky-cta { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-background); border-block-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); }',
    '.hw-sticky-cta > .hw-btn { flex: 1 1 auto; }',
    '.hw-sticky-cta-note { min-inline-size: 0; color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '@container (max-width: 40rem) { .hw-dock-bar { display: grid; } }',
    // The language key.
    '.hw-lang { min-inline-size: 2.4rem; block-size: 2.4rem; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-weight: 700; font-size: var(--sc-small, 0.875rem); }',
    '.hw-lang:hover { background: var(--color-surface); }'
  ].join('\n');

  function words(ctx) {
    return TEXT[ctx.lang] || TEXT.ar;
  }
  function fill(text, values) {
    return String(text).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
    });
  }
  function key(node, k) {
    if (k) node.setAttribute('data-k', k);
    return node;
  }
  function button(ctx, cls, text, k, onClick) {
    var n = ctx.el('button', cls, text);
    n.type = 'button';
    key(n, k);
    if (onClick) n.addEventListener('click', onClick);
    return n;
  }
  // An icon of the identity's library, without its container: the keys here frame their icons themselves.
  function icon(ctx, meaning) {
    if (ctx.glyph) return ctx.glyph(meaning);
    return ctx.icon ? ctx.icon(meaning) : ctx.el('span', 'hw-icon');
  }
  // A glyph of the icon packs (core/brands.js) in the identity's icons, or nothing.
  function brandGlyph(ctx, name) {
    return H.brands && ctx.icons ? H.brands.glyph(document, name, ctx.icons) : null;
  }
  function part(ctx, group) {
    return (ctx.site && ctx.site[group]) || {};
  }
  function put(node, content) {
    if (content && typeof content === 'object' && content.nodeType) node.appendChild(content);
    else if (content != null) node.appendChild(document.createTextNode(String(content)));
    return node;
  }
  function num(ctx, n, opts) {
    return ctx.num ? ctx.num(n, opts) : String(n);
  }

  /* The box over the window for the floating keys, the cookie notice and the action bar (one per drawing). It goes
     first in the layer, so a dialog a scene opens later covers it. */
  function dock(ctx) {
    if (!ctx.layer) return null;
    var d = ctx.layer.querySelector(':scope > .hw-dock');
    if (!d) {
      d = ctx.el('div', 'hw-dock');
      d.appendChild(ctx.el('div', 'hw-dock-float'));
      d.appendChild(ctx.el('div', 'hw-dock-cookie'));
      d.appendChild(ctx.el('div', 'hw-dock-bar'));
      ctx.layer.insertBefore(d, ctx.layer.firstChild);
    }
    return d;
  }
  function inDock(ctx, where, node) {
    var d = dock(ctx);
    if (d) d.querySelector('.hw-dock-' + where).appendChild(node);
    return node;
  }

  // Tab stays inside an open menu or notice; Esc closes it.
  function trap(box, onEscape) {
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && onEscape) {
        e.preventDefault();
        e.stopPropagation();
        onEscape(e);
        return;
      }
      if (e.key !== 'Tab') return;
      var list = Array.prototype.filter.call(
        box.querySelectorAll('button, a[href], input, select, textarea, [tabindex]'),
        function (n) {
          return n.tabIndex >= 0 && !n.disabled && n.offsetParent !== null;
        }
      );
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      var at = box.getRootNode ? box.getRootNode().activeElement : null;
      if (e.shiftKey && at === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- the header ---------- */

  // A link of the menu. current: true (the page shown: aria-current="page"), or the value itself ("true" for the
  // section a one-page site is at).
  function navLink(ctx, cls, l, k, onClick) {
    var n = button(ctx, cls, l.label, k, onClick);
    if (l.current) n.setAttribute('aria-current', l.current === true ? 'page' : String(l.current));
    return n;
  }

  function header(ctx, o) {
    o = o || {};
    var W = words(ctx);
    var S = part(ctx, 'header');
    var menu = o.menu || {};
    var head = ctx.el('header', 'hw-header');
    head.setAttribute('data-sticky', S.sticky || 'sticky');
    head.setAttribute('data-collapse', S.collapse || 'narrow');
    head.setAttribute('data-menu', S.mobileMenu || 'drawer');
    head.setAttribute('data-header-template', S.template || '');
    var top = ctx.scrollTop ? ctx.scrollTop() : 0;
    if (o.state === 'scrolled' || top > 4) head.setAttribute('data-scrolled', '');

    var brand = button(ctx, 'hw-brand', null, 'brand', o.onBrand);
    put(brand, o.brand != null ? o.brand : ctx.brand);
    head.appendChild(brand);

    if (S.search && o.search) {
      var find = button(ctx, 'hw-header-search', null, 'header-search', o.search.onOpen);
      find.appendChild(icon(ctx, 'search'));
      find.appendChild(ctx.el('span', null, o.search.label || W.search));
      find.setAttribute('aria-label', o.search.label || W.search);
      head.appendChild(find);
    }

    // The page's own parts after the brand (a store's search box, say).
    (o.middle || []).forEach(function (n) {
      if (n) head.appendChild(n);
    });

    var links = o.links || [];
    var nav = ctx.el('nav', 'hw-nav' + (o.navClass ? ' ' + o.navClass : ''));
    nav.setAttribute('aria-label', o.label || W.nav);
    // The page's own keys at the start of the links (a store's departments menu, say).
    (o.navBefore || []).forEach(function (n) {
      if (n) nav.appendChild(n);
    });
    links.forEach(function (l) {
      nav.appendChild(navLink(ctx, 'hw-nav-link', l, 'nav-' + l.id, l.onClick));
    });
    head.appendChild(nav);

    var actions = ctx.el('div', 'hw-header-actions');
    (o.actions || []).forEach(function (a) {
      if (a) actions.appendChild(a);
    });
    var labels = menu.label || W.menu;
    var mb = button(ctx, 'hw-menu-btn', null, 'menu', menu.onOpen);
    mb.setAttribute('aria-label', labels[0]);
    mb.setAttribute('aria-expanded', String(!!menu.open));
    mb.setAttribute('aria-haspopup', 'dialog');
    mb.appendChild(icon(ctx, 'menu'));
    actions.appendChild(mb);
    head.appendChild(actions);

    // The open menu.
    if (menu.open) {
      var box = ctx.el('div', 'hw-menu-layer');
      box.setAttribute('data-menu', S.mobileMenu || 'drawer');
      var scrim = button(ctx, 'hw-menu-scrim', null, null, menu.onClose);
      scrim.setAttribute('tabindex', '-1');
      scrim.setAttribute('aria-hidden', 'true');
      box.appendChild(scrim);
      var drawer = ctx.el('nav', 'hw-drawer');
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', o.label || W.nav);
      var dh = ctx.el('div', 'hw-drawer-head');
      dh.appendChild(put(ctx.el('span'), typeof o.brand === 'string' ? o.brand : ctx.brand));
      var x = button(ctx, 'hw-drawer-x', null, 'drawer-x', menu.onClose);
      x.setAttribute('aria-label', labels[1]);
      x.appendChild(icon(ctx, 'close'));
      dh.appendChild(x);
      drawer.appendChild(dh);
      // The focus goes to the first link when the menu opens (data-first: the scene moves it there). A page with
      // lists of its own for the menu gives them as menu.body (and marks its own first key).
      if (menu.body) {
        menu.body.forEach(function (n) {
          if (n) drawer.appendChild(n);
        });
      } else {
        links.forEach(function (l, i) {
          var n = navLink(ctx, 'hw-nav-link', l, 'drawer-' + l.id, l.onClick);
          if (i === 0) n.setAttribute('data-first', '');
          drawer.appendChild(n);
        });
        if (!links.length) x.setAttribute('data-first', '');
      }
      if (menu.extra && menu.extra.length) {
        var more = ctx.el('div', 'hw-drawer-extra');
        menu.extra.forEach(function (n) {
          if (n) more.appendChild(n);
        });
        drawer.appendChild(more);
      }
      trap(drawer, menu.onClose);
      box.appendChild(drawer);
      if (ctx.layer) ctx.layer.appendChild(box);
      else if (menu.into) menu.into.appendChild(box);
    }

    // Scrolling: a solid header once the page moved (transparent headers), and hide on the way down.
    if (ctx.onScroll) {
      ctx.onScroll(function (now, before) {
        if (now > 4) head.setAttribute('data-scrolled', '');
        else head.removeAttribute('data-scrolled');
        if (S.sticky !== 'hide-on-scroll' || menu.open) return;
        if (now > before && now > head.offsetHeight) head.setAttribute('data-hidden', '');
        else if (now < before) head.removeAttribute('data-hidden');
      });
    }
    // A key inside a hidden header comes back with the focus.
    head.addEventListener('focusin', function () {
      head.removeAttribute('data-hidden');
    });
    return head;
  }

  /* ---------- the footer ---------- */

  function linkList(ctx, links, prefix) {
    var ul = ctx.el('ul', 'hw-footer-links');
    (links || []).forEach(function (l, i) {
      var li = ctx.el('li');
      li.appendChild(button(ctx, null, l.label, l.k || prefix + (l.id || i), l.onClick));
      ul.appendChild(li);
    });
    return ul;
  }

  function socialList(ctx, social, label) {
    var ul = ctx.el('ul', 'hw-footer-social');
    ul.setAttribute('aria-label', label);
    social.forEach(function (s, i) {
      var li = ctx.el('li');
      li.appendChild(button(ctx, null, s.label, s.k || 'foot-social-' + i, s.onClick));
      ul.appendChild(li);
    });
    return ul;
  }

  // The newsletter form the footer draws when the page gives none: it checks the address and thanks the visitor.
  function newsForm(ctx, N) {
    var form = ctx.el('form', 'hw-footer-news-form');
    form.setAttribute('novalidate', '');
    var field = ctx.input
      ? ctx.input('text', { label: N.label, type: 'email', placeholder: N.placeholder })
      : ctx.el('input');
    var input = field.querySelector ? field.querySelector('input') || field : field;
    key(input, 'foot-news-email');
    input.setAttribute('autocomplete', 'email');
    form.appendChild(field);
    var send = ctx.button ? ctx.button(N.send) : ctx.el('button', null, N.send);
    send.type = 'submit';
    key(send, 'foot-news-send');
    form.appendChild(send);
    var note = ctx.el('p', 'hw-footer-news-note');
    note.setAttribute('role', 'status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      input.setAttribute('aria-invalid', String(!ok));
      note.textContent = ok ? N.done : N.error;
      if (ok) {
        input.value = '';
        input.blur();
      }
    });
    var box = ctx.el('div');
    box.appendChild(form);
    box.appendChild(note);
    return box;
  }

  function contactCol(ctx, c, W) {
    var C = W.footer.contact;
    var col = ctx.el('div', 'hw-footer-col hw-footer-contact');
    col.appendChild(ctx.el('h3', 'hw-footer-title', c.title || C.title));
    var ul = ctx.el('ul');
    function row(value) {
      if (value != null) ul.appendChild(put(ctx.el('li'), value));
    }
    row(c.phone !== undefined ? c.phone : ctx.tel ? ctx.tel(C.phone) : C.phone);
    var mail = ctx.el('bdi', null, c.email || C.email);
    mail.setAttribute('dir', 'ltr');
    row(mail);
    if (c.address) row(c.address);
    col.appendChild(ul);
    col.appendChild(ctx.el('strong', null, C.hoursTitle));
    col.appendChild(
      put(ctx.el('p'), c.hours != null ? c.hours : fill(C.hours, { from: num(ctx, 9), to: num(ctx, 5) }))
    );
    return col;
  }

  function payBadge(ctx, name, W) {
    var li = ctx.el('li', 'hw-pay');
    li.setAttribute('data-pay', name);
    var label = W.footer.trust.names[name] || name;
    var glyph = GLYPHS.indexOf(name) !== -1 ? brandGlyph(ctx, name) : null;
    if (glyph) {
      li.appendChild(glyph);
      li.appendChild(ctx.el('span', 'hw-sr', label));
    } else {
      var t = ctx.el('span', null, label);
      // The brand names written in Latin letters keep an English reading in an Arabic page.
      if (name === 'applepay' || name === 'stcpay') t.setAttribute('lang', 'en');
      li.appendChild(t);
    }
    return li;
  }

  function trustRow(ctx, t, W) {
    var T = W.footer.trust;
    var box = ctx.el('div', 'hw-footer-trust');
    var ids = ctx.el('div');
    ids.appendChild(ctx.el('p', null, fill(T.cr, { n: num(ctx, Number(t.cr || SAMPLE.cr), { useGrouping: false }) })));
    ids.appendChild(
      ctx.el('p', null, fill(T.vat, { n: num(ctx, Number(t.vat || SAMPLE.vat), { useGrouping: false }) }))
    );
    box.appendChild(ids);
    // The payment names (a page that shows its own payment methods elsewhere gives an empty list).
    var payments = t.payments || PAYMENTS;
    if (payments.length) {
      var pay = ctx.el('ul', 'hw-footer-pay');
      pay.setAttribute('aria-label', T.payments);
      payments.forEach(function (p) {
        pay.appendChild(payBadge(ctx, p, W));
      });
      box.appendChild(pay);
    }
    return box;
  }

  function blocksOf(F) {
    var out = {};
    (F.blocks || []).forEach(function (b, i) {
      out[b.name] = { optional: !!b.optional, at: i };
    });
    return out;
  }

  function footer(ctx, o) {
    o = o || {};
    var W = words(ctx);
    var F = part(ctx, 'footer');
    var B = blocksOf(F);
    var foot = ctx.el('footer', 'hw-footer');
    foot.setAttribute('data-footer-template', F.template || '');
    foot.setAttribute('data-layout', F.layout || 'columns');
    var brandName = o.brand != null ? o.brand : ctx.brand;
    var columns = o.columns || [];
    var rights =
      o.rights || fill(W.footer.rights, { year: num(ctx, SAMPLE.year, { useGrouping: false }), brand: ctx.brand });
    var legal =
      o.legal ||
      W.footer.legal.map(function (l) {
        return { label: l };
      });
    // Whether a block is drawn: the template lists it, and the page gives its content unless the template draws it
    // with sample content.
    function wants(name, given) {
      return !!B[name] && (!!given || !B[name].optional);
    }

    var bottom = ctx.el('div', 'hw-footer-bottom');
    bottom.appendChild(ctx.el('small', null, rights));

    if (F.layout === 'line') {
      var cols = ctx.el('div', 'hw-footer-cols');
      var col = ctx.el('div', 'hw-footer-col');
      col.appendChild(put(ctx.el('strong', 'hw-footer-brand'), brandName));
      var flat = [];
      columns.forEach(function (c) {
        flat = flat.concat(c.links || []);
      });
      col.appendChild(linkList(ctx, flat, 'foot-'));
      cols.appendChild(col);
      foot.appendChild(cols);
      if (wants('social', o.social && o.social.length))
        bottom.appendChild(socialList(ctx, o.social, o.socialTitle || W.footer.social));
      if (legal.length) bottom.appendChild(linkList(ctx, legal, 'foot-legal-'));
    } else {
      var order = Object.keys(B).sort(function (a, b) {
        return B[a].at - B[b].at;
      });
      var grid = ctx.el('div', 'hw-footer-cols');
      // The columns box goes in where its first block comes, so the blocks keep the template's order.
      var gridIn = function () {
        if (!grid.parentNode) foot.appendChild(grid);
        return grid;
      };
      order.forEach(function (name) {
        if (name === 'newsletter' && wants('newsletter', o.newsletter)) {
          var N = o.newsletter || {};
          var DN = W.footer.newsletter;
          var news = ctx.el('div', 'hw-footer-news');
          news.appendChild(ctx.el('h3', 'hw-footer-title', N.title || DN.title));
          // (A page's own form says what it needs: text null leaves the line out.)
          var newsText = N.text !== undefined ? N.text : DN.text;
          if (newsText) news.appendChild(ctx.el('p', 'hw-footer-about', newsText));
          news.appendChild(N.form || newsForm(ctx, DN));
          foot.appendChild(news);
        } else if (name === 'about') {
          var about = ctx.el('div', 'hw-footer-col');
          about.appendChild(put(ctx.el('strong', 'hw-footer-brand'), brandName));
          if (o.about) about.appendChild(ctx.el('p', 'hw-footer-about', o.about));
          if (wants('social', o.social && o.social.length))
            about.appendChild(socialList(ctx, o.social, o.socialTitle || W.footer.social));
          // The page's own additions to its about column (its social keys drawn its way, say).
          (o.aboutExtra || []).forEach(function (n) {
            if (n) about.appendChild(n);
          });
          gridIn().appendChild(about);
        } else if (name === 'cols') {
          columns.forEach(function (c, ci) {
            var cc = ctx.el('div', 'hw-footer-col');
            cc.appendChild(ctx.el('h3', 'hw-footer-title', c.title));
            cc.appendChild(linkList(ctx, c.links, 'foot-' + ci + '-'));
            gridIn().appendChild(cc);
          });
        } else if (name === 'contact' && wants('contact', o.contact)) {
          gridIn().appendChild(contactCol(ctx, o.contact || {}, W));
        } else if (name === 'trust' && wants('trust', o.trust)) {
          foot.appendChild(trustRow(ctx, o.trust || {}, W));
        }
      });
      // Social keys with no about column to hold them go in the bottom row.
      if (!B.about && wants('social', o.social && o.social.length))
        bottom.appendChild(socialList(ctx, o.social, o.socialTitle || W.footer.social));
      if (legal.length) bottom.appendChild(linkList(ctx, legal, 'foot-legal-'));
    }
    // The page's own keys for the bottom row (a language key, say), then back to the top.
    (o.bottom || []).forEach(function (n) {
      if (n) bottom.appendChild(n);
    });
    if (o.toTop) {
      var up = button(ctx, 'hw-footer-totop', null, o.toTop.k || 'foot-top', o.toTop.onClick);
      up.appendChild(ctx.el('span', null, o.toTop.label || W.toTop));
      bottom.appendChild(up);
    }
    foot.appendChild(bottom);
    return foot;
  }

  /* ---------- the site extras ---------- */

  function whatsapp(ctx, o) {
    o = o || {};
    var X = part(ctx, 'extras');
    if (!X.whatsapp || X.whatsapp === 'none') return null;
    var W = words(ctx);
    var wrap = ctx.el('div', 'hw-whatsapp-wrap');
    var b = button(ctx, 'hw-whatsapp', null, 'whatsapp');
    b.setAttribute('data-whatsapp', X.whatsapp);
    var g = brandGlyph(ctx, 'whatsapp');
    if (g) b.appendChild(g);
    if (X.whatsapp === 'pill') b.appendChild(ctx.el('span', null, o.label || W.whatsapp[0]));
    b.setAttribute('aria-label', o.aria || W.whatsapp[1]);
    var note = ctx.el('p', 'hw-whatsapp-note', o.note || W.whatsapp[2]);
    note.setAttribute('role', 'status');
    note.hidden = true;
    b.addEventListener('click', function (e) {
      if (o.onClick) return o.onClick(e);
      note.hidden = !note.hidden;
    });
    wrap.appendChild(note);
    wrap.appendChild(b);
    return o.into ? (o.into.appendChild(wrap), wrap) : inDock(ctx, 'float', wrap);
  }

  function announce(ctx, items, o) {
    o = o || {};
    var X = part(ctx, 'extras');
    var mode = X.announce || 'static';
    if (mode === 'none' || o.closed || (ctx.state && ctx.state.hwAnnounceClosed)) return null;
    var W = words(ctx);
    var list = (items || []).map(function (it) {
      return typeof it === 'string' ? { text: it } : it;
    });
    if (!list.length) return null;
    var many = mode === 'rotating' && list.length > 1;
    var keys = o.k || 'announce'; // the keys' data-k: <k>-prev, <k>-next, <k>-x
    var st = ctx.state || {};
    var at = many ? (st.hwAnnounce || 0) % list.length : 0;
    var bar = ctx.el('div', 'hw-announce');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', W.announce[0]);
    bar.setAttribute('data-announce', mode);
    var msg = ctx.el('div', 'hw-announce-msg');
    var count = ctx.el('span', 'hw-announce-count');
    function show(i) {
      at = (i + list.length) % list.length;
      if (ctx.keep) ctx.keep({ hwAnnounce: at });
      msg.textContent = '';
      var it = list[at];
      if (it.tag) msg.appendChild(ctx.el('span', 'hw-announce-tag', it.tag));
      msg.appendChild(put(ctx.el('span', 'hw-announce-text'), typeof it.text === 'function' ? it.text() : it.text));
      if (it.link)
        msg.appendChild(button(ctx, 'hw-announce-link', it.link.label, it.link.k || 'announce-link', it.link.onClick));
      msg.setAttribute('data-at', String(at));
      count.textContent = num(ctx, at + 1) + ' / ' + num(ctx, list.length);
    }
    function arrowKey(cls, label, step) {
      var k = button(ctx, 'hw-announce-key ' + cls, null, keys + (step < 0 ? '-prev' : '-next'), function () {
        show(at + step);
        msg.setAttribute('aria-live', 'polite');
      });
      k.setAttribute('aria-label', label);
      k.appendChild(icon(ctx, 'chevron'));
      return k;
    }
    if (many) bar.appendChild(arrowKey('hw-announce-prev', W.announce[1], -1));
    bar.appendChild(msg);
    if (many) {
      bar.appendChild(count);
      bar.appendChild(arrowKey('hw-announce-next', W.announce[2], 1));
    }
    var x = button(ctx, 'hw-announce-key hw-announce-x', null, keys + '-x', function (e) {
      if (o.onClose) o.onClose(e);
      else if (ctx.set) ctx.set({ hwAnnounceClosed: true });
    });
    x.setAttribute('aria-label', o.closeLabel || W.announce[3]);
    x.appendChild(icon(ctx, 'close'));
    bar.appendChild(x);
    show(at);
    // Messages in turn, every few seconds, while the bar is on screen: paused on hover and focus, and not at all
    // where nothing moves (the keys still go back and on).
    if (many && ctx.live) {
      var calm = still(ctx);
      var paused = false;
      ['mouseenter', 'focusin'].forEach(function (ev) {
        bar.addEventListener(ev, function () {
          paused = true;
        });
      });
      ['mouseleave', 'focusout'].forEach(function (ev) {
        bar.addEventListener(ev, function () {
          paused = false;
        });
      });
      if (!calm) {
        var timer = window.setInterval(function () {
          if (!bar.isConnected) return window.clearInterval(timer);
          if (!paused) show(at + 1);
        }, 5000);
      }
    }
    return bar;
  }

  function cookies(ctx, o) {
    o = o || {};
    var X = part(ctx, 'extras');
    // Never on the review page (nothing can be clicked there); a panel's sample draws it into its own box.
    if (!X.cookies || X.cookies === 'none' || (!ctx.live && !o.into)) return null;
    var W = words(ctx);
    var st = ctx.state;
    var own = o.phase !== undefined;
    var phase = own ? o.phase : st.hwCookies || 'wait';
    if (phase === 'done') return null;
    if (phase === 'wait') {
      // Shown once the visitor scrolls a little, so it never covers the page when the example opens.
      if (ctx.onScroll) {
        var asked = false;
        ctx.onScroll(function (now) {
          // A little scroll (about 4rem), as the examples asked before the kit.
          if (asked || now < 64) return;
          asked = true;
          if (o.onShow) o.onShow();
          else ctx.set({ hwCookies: 'ask' });
        });
      }
      return null;
    }
    if (o.hidden) return null;
    var C = W.cookies;
    // A notice, not a dialog: the page stays usable around it.
    var box = ctx.el('div', 'hw-cookie');
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', o.label || C.label);
    box.setAttribute('data-cookies', X.cookies);
    box.setAttribute('data-scroll', 'cookie');
    var text = ctx.el('div', 'hw-cookie-text');
    if (X.cookies === 'card') text.appendChild(ctx.el('p', 'hw-cookie-title', o.label || C.label));
    text.appendChild(ctx.el('p', null, o.text || C.text));
    (o.body || []).forEach(function (n) {
      if (n) text.appendChild(n);
    });
    box.appendChild(text);
    var keys = ctx.el('div', 'hw-cookie-keys');
    if (o.keys) {
      o.keys.forEach(function (n) {
        if (n) keys.appendChild(n);
      });
    } else {
      var done = function () {
        ctx.set({ hwCookies: 'done' });
      };
      var yes = ctx.button ? ctx.button(C.accept) : ctx.el('button', null, C.accept);
      key(yes, 'cookie-accept');
      yes.addEventListener('click', done);
      keys.appendChild(yes);
      keys.appendChild(button(ctx, 'hw-cookie-alt', C.decline, 'cookie-decline', done));
    }
    box.appendChild(keys);
    return o.into ? (o.into.appendChild(box), box) : inDock(ctx, 'cookie', box);
  }

  function langSwitch(ctx, o) {
    o = o || {};
    var X = part(ctx, 'extras');
    var W = words(ctx);
    var short = X.language === 'short';
    var b = button(ctx, 'hw-lang', null, 'lang', function (e) {
      if (o.onClick) return o.onClick(e);
      // A real site's language key: it shows the site in the other language (the preview's own switch).
      if (ctx.live && H.preview && H.preview.setLang) H.preview.setLang(ctx.lang === 'ar' ? 'en' : 'ar');
    });
    // The key's words, then what it does for a screen reader (its name keeps the words seen: WCAG 2.5.3).
    var seen = ctx.el('span', null, short ? W.language[1] : W.language[0]);
    seen.setAttribute('lang', ctx.lang === 'ar' ? 'en' : 'ar');
    b.appendChild(seen);
    b.appendChild(ctx.el('span', 'hw-sr', ' – ' + W.language[2]));
    b.setAttribute('data-language', short ? 'short' : 'text');
    return b;
  }

  function toTop(ctx, o) {
    o = o || {};
    var X = part(ctx, 'extras');
    if (X.toTop !== 'button') return null;
    var W = words(ctx);
    var b = button(ctx, 'hw-totop', null, 'to-top', function (e) {
      if (o.onClick) return o.onClick(e);
      if (ctx.reveal) ctx.reveal(0);
    });
    b.setAttribute('aria-label', o.label || W.toTop);
    b.appendChild(icon(ctx, 'arrow'));
    var top = ctx.scrollTop ? ctx.scrollTop() : 0;
    var away = function (now) {
      return now > Math.min(400, (ctx.view || 480) * 0.6);
    };
    if (o.shown || away(top)) b.setAttribute('data-shown', '');
    if (ctx.onScroll)
      ctx.onScroll(function (now) {
        if (away(now)) b.setAttribute('data-shown', '');
        else b.removeAttribute('data-shown');
      });
    return o.into ? (o.into.appendChild(b), b) : inDock(ctx, 'float', b);
  }

  function stickyCta(ctx, label, o) {
    o = o || {};
    var X = part(ctx, 'extras');
    if (X.stickyCta !== 'mobile') return null;
    var bar = ctx.el('div', 'hw-sticky-cta');
    if (o.note) bar.appendChild(put(ctx.el('span', 'hw-sticky-cta-note'), o.note));
    var b = ctx.button ? ctx.button(label) : ctx.el('button', null, label);
    key(b, 'sticky-cta');
    if (o.onClick) b.addEventListener('click', o.onClick);
    bar.appendChild(b);
    return o.into ? (o.into.appendChild(bar), bar) : inDock(ctx, 'bar', bar);
  }

  /* ---------- the motion of a website example (phase 9) ---------- */

  function spring(ctx) {
    var m = (ctx && ctx.motion) || null;
    return m && m.spring ? m : null;
  }
  function still(ctx) {
    var m = spring(ctx);
    if (m && !(m.spring.response > 0)) return true;
    try {
      return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }
  // An identity made before the ready sections says nothing about it: its examples come in as they always did.
  function reveals(ctx) {
    var s = part(ctx, 'sections');
    return !still(ctx) && !(s.present && s.reveal === 'none');
  }
  function step(ctx, ms) {
    var m = spring(ctx);
    return m && typeof m.stagger === 'number' ? m.stagger : ms;
  }
  function countTime(ctx, ms) {
    var n = spring(ctx) && H.generate && H.generate.momentNumbers ? H.generate.momentNumbers(ctx.motion) : null;
    return n ? Math.max(1, n.count) : ms;
  }

  H.web = {
    text: TEXT,
    css: CSS,
    still: still,
    reveals: reveals,
    step: step,
    countTime: countTime,
    PAYMENTS: PAYMENTS.slice(),
    // One payment badge (<li class="hw-pay" data-pay>): Visa and Mastercard with their pack glyphs, the others in
    // words (the store and payment kit, scenes/shop.js, lists them where a page takes payment).
    payBadge: function (ctx, name) {
      return payBadge(ctx, name, words(ctx));
    },
    header: header,
    footer: footer,
    whatsapp: whatsapp,
    announce: announce,
    cookies: cookies,
    langSwitch: langSwitch,
    toTop: toTop,
    stickyCta: stickyCta
  };
})(typeof self !== 'undefined' ? self : this);
