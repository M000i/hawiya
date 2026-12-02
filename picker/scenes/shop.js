/*
 * The website kit, part C (add-ons batch 5, «المواقع وصفحات الهبوط»): the store and payment pieces the store example
 * and the panel build with. Browser: window.Hawiya.web (it adds to scenes/web.js and scenes/blocks.js, loaded first).
 * Not an example: preview.js gives every scene these as ctx.rating, ctx.payBadges, ctx.installments,
 * ctx.productCard, ctx.invoice and ctx.qr, and puts their CSS (H.web.css, after parts A and B) in every scene.
 *
 * What the identity says comes in ctx.site.commerce (preview.js, siteOf):
 *   { productCard: classic | minimal | overlay | list, rating: stars | number, cart: drawer | page,
 *     checkout: one-page | steps, payments: [mada, applepay, stcpay, visa, mastercard, cod], installments: none | tabby |
 *     tamara | both, invoice: simple | vat }
 *
 * The functions (ctx is a scene's ctx; a panel passes a small one):
 *   rating(ctx, value, count, o)   <span class="hw-rating" data-rating> in the identity's style: five stars filled to
 *                     the score, then the score and the count; or one star, the score and the count (★ 4.6 (128)).
 *                     A screen reader hears one sentence (role img). o.style forces a style.
 *   payBadges(ctx, o)  <ul class="hw-pays"> of the identity's payment methods (o.list in place of them): Visa and
 *                     Mastercard with their glyphs copied from the icon packs (core/brands.js), mada, Apple Pay, STC Pay
 *                     and cash on delivery in words, never a drawn or imitated logo nor an invented brand colour.
 *                     o.label names the list. null when the list is empty
 *   installments(ctx, total, o)  <p class="hw-install" data-install>: «أو قسّمها على ٤ دفعات بـ …» with the amount
 *                     in the identity's money (ctx.money: the riyal sign) and the providers' names as text badges
 *                     (tabby, tamara). o.style forces one. null for none
 *   productCard(ctx, c)  <article class="hw-product" data-card> in the identity's card (or c.variant): c { name, cat,
 *                     price, was, rating: [value, count], art (node; a soft placeholder otherwise), badge, add (the
 *                     key's words), onAdd(ev), k (the keys' data-k prefix) }
 *   invoice(ctx, o)    <section class="hw-invoice" data-invoice>: simple (a receipt: the store, the number, the date,
 *                     the lines and the total) or vat (the look of a Saudi simplified tax invoice: the seller and its VAT
 *                     number, the date and time, the lines, the total before VAT, the VAT amount, the total with VAT and
 *                     a QR mark). o: { seller, vat, number, date (a Date), lines: [{ name, qty, amount (with VAT) }],
 *                     rate (15), style }. A note says it is the look only: a real e-invoice follows ZATCA (Fatoora)
 *                     rules and comes from a certified solution.
 *   qr(ctx)            <figure class="hw-qr">: the QR mark (ph:qr-code or tabler:qrcode, from core/brands.js) labelled
 *                     «رمز QR» as an illustration. It is decorative and never claims to scan.
 *
 * The extra pages' pieces (part C), for a website's own pages:
 *   shareCard(ctx, o)  <figure class="hw-share">: how a link looks when it is sent in a chat (a message bubble with the
 *                     address, then the preview card: the picture, the title, a line and the domain). o: { url, domain,
 *                     title, text, art (node; a soft picture in the identity's colors otherwise), message }
 *   emailPreview(ctx, o)  <article class="hw-email">: how the site's email looks (the envelope: from, to and the
 *                     subject; then the message in the identity's colors: a band with the brand, a title, the text,
 *                     the identity's key, a list of links and the footer with the address and «unsubscribe»). o: {
 *                     brand, from (text, or { name, email }), to, subject, preheader, title, text: [paragraphs], action (the key's words), items:
 *                     [{ title, text }], address, why }
 *
 * Sample words of the page in both preview languages (TEXT), not the tool's interface text (picker/i18n);
 * TEXT.*.sample is the content the panel draws. Text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var W0 = (H.web = H.web || {});

  var TEXT = {
    ar: {
      rating: 'التقييم {value} من {max} في {count} تقييم',
      payments: 'وسائل الدفع',
      install: {
        line: 'أو قسّمها على {n} دفعات بـ {money} دون فوائد مع ',
        or: ' أو ',
        label: 'الدفع لاحقًا',
        names: { tabby: 'tabby', tamara: 'tamara' }
      },
      card: { add: 'أضف إلى السلة', addLabel: 'أضف {name} إلى السلة', off: 'خصم' },
      invoice: {
        simple: 'فاتورة',
        vat: 'فاتورة ضريبية مبسطة',
        seller: 'البائع',
        vatNo: 'الرقم الضريبي',
        number: 'رقم الفاتورة',
        date: 'التاريخ والوقت',
        item: 'الصنف',
        qty: 'الكمية',
        amount: 'المبلغ',
        net: 'المجموع دون الضريبة',
        tax: 'ضريبة القيمة المضافة ({n}٪)',
        total: 'الإجمالي شامل الضريبة',
        totalSimple: 'الإجمالي',
        qr: 'رمز QR (شكل توضيحي، لا يُمسح)',
        note: 'هذا شكل الفاتورة فقط: الفاتورة الإلكترونية الحقيقية تتبع متطلبات هيئة الزكاة والضريبة والجمارك (فاتورة) ويصدرها حل معتمد.'
      },
      share: { note: 'هكذا يظهر الرابط حين يُرسل في محادثة', picture: 'صورة المعاينة' },
      email: {
        label: 'معاينة رسالة البريد',
        from: 'من',
        to: 'إلى',
        subject: 'الموضوع',
        web: 'عرض الرسالة في المتصفح',
        unsubscribe: 'إلغاء الاشتراك',
        more: 'اقرأ المزيد'
      },
      sample: {
        seller: 'متجر البيت',
        vat: '300123456700003',
        number: 'INV-48213',
        products: [
          ['دلة قهوة نحاسية', 'القهوة والضيافة', 189, 229, [4.6, 128]],
          ['طقم فناجين', 'أدوات المائدة', 79, null, [4.8, 64]],
          ['مبخرة خشب', 'البخور والديكور', 149, null, [4.3, 31]]
        ],
        cart: 'السلة',
        cartLines: ['دلة قهوة نحاسية', 'طقم فناجين'],
        checkout: 'إتمام الطلب',
        steps: ['العنوان', 'الشحن', 'الدفع', 'المراجعة'],
        place: 'أكمل الطلب',
        next: 'التالي',
        total: 'الإجمالي'
      }
    },
    en: {
      rating: 'Rated {value} out of {max} from {count} reviews',
      payments: 'Payment methods',
      install: {
        line: 'Or split it into {n} interest-free payments of {money} with ',
        or: ' or ',
        label: 'Pay later',
        names: { tabby: 'tabby', tamara: 'tamara' }
      },
      card: { add: 'Add to cart', addLabel: 'Add {name} to the cart', off: 'Off' },
      invoice: {
        simple: 'Invoice',
        vat: 'Simplified tax invoice',
        seller: 'Seller',
        vatNo: 'VAT number',
        number: 'Invoice number',
        date: 'Date and time',
        item: 'Item',
        qty: 'Qty',
        amount: 'Amount',
        net: 'Total before VAT',
        tax: 'VAT ({n}%)',
        total: 'Total with VAT',
        totalSimple: 'Total',
        qr: 'QR code (an illustration; it does not scan)',
        note: 'The look of the invoice only: a real e-invoice follows the ZATCA (Fatoora) rules and is produced by a certified solution.'
      },
      share: { note: 'How the link looks when it is sent in a chat', picture: 'The preview picture' },
      email: {
        label: 'A preview of the email',
        from: 'From',
        to: 'To',
        subject: 'Subject',
        web: 'View it in the browser',
        unsubscribe: 'Unsubscribe',
        more: 'Read more'
      },
      sample: {
        seller: 'Home Store',
        vat: '300123456700003',
        number: 'INV-48213',
        products: [
          ['Brass coffee pot', 'Coffee and serving', 189, 229, [4.6, 128]],
          ['Cup set', 'Tableware', 79, null, [4.8, 64]],
          ['Wooden incense burner', 'Incense and decor', 149, null, [4.3, 31]]
        ],
        cart: 'Cart',
        cartLines: ['Brass coffee pot', 'Cup set'],
        checkout: 'Checkout',
        steps: ['Address', 'Shipping', 'Payment', 'Review'],
        place: 'Place order',
        next: 'Next',
        total: 'Total'
      }
    }
  };

  // The defaults when the identity says nothing (the part C default: commerce-classic).
  var COMMERCE_DEFAULT = {
    productCard: 'classic',
    rating: 'stars',
    cart: 'drawer',
    checkout: 'steps',
    payments: ['mada', 'applepay', 'stcpay', 'visa', 'mastercard', 'cod'],
    installments: 'both',
    invoice: 'vat'
  };
  var SPLIT = 4; // the pay-later providers split a price into four payments
  var VAT = 15;

  var CSS = [
    // Ratings: the stars take the warning color (as the first screen's do), the rest the muted text.
    '.hw-rating { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.35em; font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-rating-stars { position: relative; display: inline-block; line-height: 1; white-space: nowrap; color: var(--color-border); }',
    '.hw-rating-on { position: absolute; inset-block-start: 0; inset-inline-start: 0; overflow: hidden; white-space: nowrap; color: var(--color-warning); }',
    '.hw-rating-star { color: var(--color-warning); }',
    '.hw-rating b { color: var(--color-on-surface); font-weight: 700; }',
    // Payment badges (part A draws the same .hw-pay in the footer).
    '.hw-pays { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    // The pay-later line: the amount in the identity's money, the providers in words.
    '.hw-install { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3em; margin: 0; font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-install .hw-money { color: var(--color-on-surface); font-weight: 700; }',
    '.hw-bnpl { display: inline-flex; align-items: center; min-block-size: 1.6rem; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-weight: 700; color: var(--color-on-surface); }',
    // The product card: four looks of one structure.
    '.hw-product { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-2); min-inline-size: 0; color: var(--color-on-surface); }',
    '.hw-product-pic { position: relative; display: block; aspect-ratio: 1; overflow: hidden; border-radius: var(--radius-md); background: var(--color-surface); }',
    '.hw-product-art { position: absolute; inset: 14%; border-radius: var(--radius-lg); background: linear-gradient(150deg, var(--color-primary-200), var(--color-secondary-300)); }',
    '.hw-product-badge { position: absolute; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: 0.1em 0.5em; border-radius: var(--radius-sm); background: var(--color-background); color: var(--color-on-surface); font-size: var(--sc-small, 0.875rem); font-weight: 700; }',
    '.hw-product-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-1); min-inline-size: 0; }',
    '.hw-product-cat { font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-product-name { margin: 0; font-size: 1rem; font-weight: 700; line-height: 1.4; }',
    '.hw-product-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; }',
    '.hw-product-price s { color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.hw-product-add { justify-self: start; }',
    '.hw-product[data-card="classic"] { padding: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); }',
    '.hw-product[data-card="minimal"] .hw-product-add { opacity: 0; transition: opacity var(--motion-duration-fast, 120ms) var(--motion-ease-standard, ease); }',
    '.hw-product[data-card="minimal"]:hover .hw-product-add, .hw-product[data-card="minimal"]:focus-within .hw-product-add, .hw-product[data-card="minimal"][data-shown] .hw-product-add { opacity: 1; }',
    '.hw-product[data-card="overlay"] .hw-product-body { position: absolute; inset-inline: var(--space-2); inset-block-end: var(--space-2); padding: var(--space-2); border-radius: var(--radius-md); background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.hw-product[data-card="overlay"] .hw-product-pic { aspect-ratio: 3 / 4; }',
    '.hw-product[data-card="list"] { grid-template-columns: minmax(4.5rem, 7rem) minmax(0, 1fr); align-items: center; padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '@media (hover: none) { .hw-product[data-card="minimal"] .hw-product-add { opacity: 1; } }',
    // The invoice.
    '.hw-invoice { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); }',
    '.hw-invoice h3 { margin: 0; font-size: 1.1rem; }',
    '.hw-invoice-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); gap: var(--space-2) var(--space-4); margin: 0; }',
    '.hw-invoice-meta div { display: grid; gap: 2px; min-inline-size: 0; }',
    '.hw-invoice-meta dt { font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-invoice-meta dd { margin: 0; font-weight: 700; overflow-wrap: anywhere; }',
    '.hw-invoice table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small, 0.875rem); }',
    '.hw-invoice th, .hw-invoice td { padding-block: var(--space-1); text-align: start; border-block-end: 1px solid var(--color-border); }',
    '.hw-invoice th:last-child, .hw-invoice td:last-child { text-align: end; }',
    '.hw-invoice th { color: var(--color-muted-text); font-weight: 600; }',
    '.hw-invoice-sum { display: grid; gap: var(--space-1); margin: 0; }',
    '.hw-invoice-sum div { display: flex; justify-content: space-between; gap: var(--space-3); }',
    '.hw-invoice-sum dd { margin: 0; }',
    '.hw-invoice-sum [data-row="total"] { font-weight: 700; padding-block-start: var(--space-1); border-block-start: 1px solid var(--color-border); }',
    '.hw-invoice-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.hw-invoice-note { flex: 1 1 14rem; margin: 0; font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-qr { display: grid; justify-items: center; gap: var(--space-1); margin: 0; color: var(--color-on-surface); }',
    '.hw-qr .hw-icon { inline-size: 4.5rem; block-size: 4.5rem; }',
    '.hw-qr figcaption { max-inline-size: 9rem; font-size: 0.75rem; text-align: center; color: var(--color-muted-text); }',
    // The share card: a chat bubble, then the link's preview.
    '.hw-share { display: grid; justify-items: end; gap: var(--space-2); margin: 0; padding: var(--space-3); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.hw-share-bubble { display: grid; gap: var(--space-2); inline-size: min(20rem, 100%); padding: var(--space-2); border-radius: var(--radius-lg); border-end-end-radius: var(--radius-sm); background: var(--color-background); box-shadow: var(--shadow-sm); color: var(--color-on-surface); }',
    '.hw-share-msg { margin: 0; overflow-wrap: anywhere; }',
    '.hw-share-url { color: var(--color-accent-text); text-decoration: underline; overflow-wrap: anywhere; }',
    '.hw-share-card { display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-background); }',
    '.hw-share-pic { display: block; aspect-ratio: 1.91; background: linear-gradient(135deg, var(--color-primary-300), var(--color-secondary-200)); }',
    '.hw-share-text { display: grid; gap: 2px; padding: var(--space-2); }',
    '.hw-share-text strong { line-height: 1.35; }',
    '.hw-share-text span { font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-share-domain { font-size: 0.75rem; color: var(--color-muted-text); text-transform: lowercase; }',
    '.hw-share figcaption, .hw-share > figcaption { justify-self: stretch; font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    // The email preview: the envelope, then the message.
    '.hw-email { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); inline-size: min(40rem, 100%); color: var(--color-on-surface); }',
    '.hw-email-env { display: grid; gap: var(--space-1); margin: 0; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); font-size: var(--sc-small, 0.875rem); }',
    '.hw-email-env div { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.hw-email-env dt { min-inline-size: 4.5rem; color: var(--color-muted-text); }',
    '.hw-email-env dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }',
    '.hw-email-pre { color: var(--color-muted-text); font-weight: 400; }',
    '.hw-email-body { display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.hw-email-band { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-3) var(--space-4); background: var(--color-primary); color: var(--color-on-primary); }',
    '.hw-email-band strong { font-family: var(--font-heading); font-size: 1.15rem; }',
    '.hw-email-band span { font-size: 0.75rem; text-decoration: underline; }',
    '.hw-email-main { display: grid; gap: var(--space-3); padding: var(--space-4); }',
    '.hw-email-main h3 { margin: 0; font-family: var(--font-heading); font-size: 1.35rem; line-height: 1.3; }',
    '.hw-email-main p { margin: 0; }',
    '.hw-email-main > :where(button, a) { justify-self: start; }',
    '.hw-email-items { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.hw-email-items li { display: grid; gap: 2px; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); }',
    '.hw-email-items span { font-size: var(--sc-small, 0.875rem); color: var(--color-muted-text); }',
    '.hw-email-items em { font-style: normal; font-weight: 700; color: var(--color-accent-text); font-size: var(--sc-small, 0.875rem); }',
    '.hw-email-foot { display: grid; gap: var(--space-1); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--color-border); font-size: 0.75rem; color: var(--color-muted-text); }',
    '.hw-email-foot u { color: var(--color-on-surface); }',
    '@media (prefers-reduced-motion: reduce) { .hw-product-add { transition: none; } }'
  ].join('\n');

  /* ---------- small tools ---------- */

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
  function num(ctx, n, opts) {
    return ctx.num ? ctx.num(n, opts) : String(n);
  }
  function money(ctx, n, opts) {
    return ctx.money ? ctx.money(n, opts) : ctx.el('span', null, num(ctx, n, opts));
  }
  // A sentence with {placeholders} whose values are nodes or text, appended to a node.
  function rich(node, text, values) {
    String(text)
      .split(/(\{[a-z]+\})/)
      .forEach(function (part) {
        var m = /^\{([a-z]+)\}$/.exec(part);
        var v = m && Object.prototype.hasOwnProperty.call(values, m[1]) ? values[m[1]] : part;
        if (v && typeof v === 'object' && v.nodeType) node.appendChild(v);
        else if (v !== '') node.appendChild(document.createTextNode(String(v)));
      });
    return node;
  }
  function cents(n) {
    return Math.round(n * 100) / 100;
  }
  function twoDigits(n) {
    return n === Math.round(n) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  }
  function parts(ctx) {
    var c = ctx.site && ctx.site.commerce;
    return c && typeof c === 'object' ? c : COMMERCE_DEFAULT;
  }
  // A brand name written in Latin letters keeps an English reading in an Arabic page.
  function latin(ctx, cls, text) {
    var n = ctx.el('span', cls, text);
    n.setAttribute('lang', 'en');
    n.setAttribute('dir', 'ltr');
    return n;
  }

  /* ---------- the pieces ---------- */

  function rating(ctx, value, count, o) {
    o = o || {};
    var W = words(ctx);
    var style = o.style || parts(ctx).rating || 'stars';
    var v = num(ctx, value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    var box = ctx.el('span', 'hw-rating');
    box.setAttribute('data-rating', style);
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', fill(W.rating, { value: v, max: num(ctx, 5), count: num(ctx, count) }));
    if (style === 'number') {
      var star = ctx.el('span', 'hw-rating-star', '★');
      star.setAttribute('aria-hidden', 'true');
      box.appendChild(star);
      box.appendChild(ctx.el('b', null, v));
      box.appendChild(ctx.el('span', null, '(' + num(ctx, count) + ')'));
      return box;
    }
    var stars = ctx.el('span', 'hw-rating-stars');
    stars.setAttribute('aria-hidden', 'true');
    stars.appendChild(document.createTextNode('★★★★★'));
    var on = ctx.el('span', 'hw-rating-on', '★★★★★');
    on.style.inlineSize = Math.max(0, Math.min(100, (value / 5) * 100)) + '%';
    stars.appendChild(on);
    box.appendChild(stars);
    box.appendChild(ctx.el('b', null, v));
    box.appendChild(ctx.el('span', null, '(' + num(ctx, count) + ')'));
    return box;
  }

  function payBadges(ctx, o) {
    o = o || {};
    var list = o.list || parts(ctx).payments || [];
    if (!list.length || !W0.payBadge) return null;
    var ul = ctx.el('ul', 'hw-pays');
    ul.setAttribute('aria-label', o.label || words(ctx).payments);
    list.forEach(function (p) {
      ul.appendChild(W0.payBadge(ctx, p));
    });
    return ul;
  }

  function installments(ctx, total, o) {
    o = o || {};
    var style = o.style || parts(ctx).installments || 'none';
    if (style === 'none') return null;
    var I = words(ctx).install;
    var each = cents(total / SPLIT);
    var p = ctx.el('p', 'hw-install');
    p.setAttribute('data-install', style);
    p.setAttribute('data-each', String(each));
    rich(p, I.line, { n: num(ctx, SPLIT), money: money(ctx, each, twoDigits(each)) });
    var names = style === 'both' ? ['tabby', 'tamara'] : [style];
    names.forEach(function (name, i) {
      if (i) p.appendChild(document.createTextNode(I.or));
      var b = latin(ctx, 'hw-bnpl', I.names[name]);
      b.setAttribute('data-bnpl', name);
      p.appendChild(b);
    });
    return p;
  }

  function productCard(ctx, c) {
    c = c || {};
    var W = words(ctx);
    var variant = c.variant || parts(ctx).productCard || 'classic';
    var card = ctx.el('article', 'hw-product');
    card.setAttribute('data-card', variant);
    var pic = ctx.el('span', 'hw-product-pic');
    if (c.art) pic.appendChild(c.art);
    else {
      var art = ctx.el('span', 'hw-product-art');
      art.setAttribute('aria-hidden', 'true');
      pic.appendChild(art);
    }
    if (c.badge) pic.appendChild(ctx.el('span', 'hw-product-badge', c.badge));
    card.appendChild(pic);
    var body = ctx.el('div', 'hw-product-body');
    if (c.cat && variant !== 'minimal') body.appendChild(ctx.el('span', 'hw-product-cat', c.cat));
    body.appendChild(ctx.el('h3', 'hw-product-name', c.name || ''));
    if (c.rating && variant !== 'minimal') body.appendChild(rating(ctx, c.rating[0], c.rating[1]));
    var price = ctx.el('p', 'hw-product-price');
    var now = ctx.el('b');
    now.appendChild(money(ctx, c.price || 0, twoDigits(c.price || 0)));
    price.appendChild(now);
    if (c.was) {
      var was = ctx.el('s');
      was.appendChild(money(ctx, c.was, twoDigits(c.was)));
      price.appendChild(was);
    }
    body.appendChild(price);
    var add = ctx.button ? ctx.button(c.add || W.card.add) : ctx.el('button', null, c.add || W.card.add);
    if (add.tagName === 'BUTTON' && !add.getAttribute('type')) add.type = 'button';
    add.classList.add('hw-product-add');
    add.setAttribute('aria-label', fill(W.card.addLabel, { name: c.name || '' }));
    key(add, c.k ? c.k + '-add' : null);
    if (c.onAdd) add.addEventListener('click', c.onAdd);
    body.appendChild(add);
    card.appendChild(body);
    return card;
  }

  function qr(ctx) {
    var I = words(ctx).invoice;
    var f = ctx.el('figure', 'hw-qr');
    f.setAttribute('data-decorative', 'true');
    var g = H.brands && ctx.icons ? H.brands.glyph(document, 'qr', ctx.icons) : null;
    if (g) f.appendChild(g);
    f.appendChild(ctx.el('figcaption', null, I.qr));
    return f;
  }

  function invoice(ctx, o) {
    o = o || {};
    var W = words(ctx);
    var I = W.invoice;
    var S = W.sample;
    var style = o.style || parts(ctx).invoice || 'vat';
    var rate = o.rate || VAT;
    var lines = o.lines || [];
    var total = cents(
      lines.reduce(function (t, l) {
        return t + l.amount;
      }, 0)
    );
    var tax = cents((total * rate) / (100 + rate));
    var box = ctx.el('section', 'hw-invoice');
    box.setAttribute('data-invoice', style);
    box.setAttribute('data-total', String(total));
    box.setAttribute('data-vat', String(tax));
    var head = ctx.el('h3', null, style === 'vat' ? I.vat : I.simple);
    if (o.headId) {
      head.id = o.headId;
      box.setAttribute('aria-labelledby', o.headId);
    }
    box.appendChild(head);
    var meta = ctx.el('dl', 'hw-invoice-meta');
    function row(name, label, value, ltr) {
      var d = ctx.el('div');
      d.setAttribute('data-row', name);
      d.appendChild(ctx.el('dt', null, label));
      var dd = ctx.el('dd');
      var v = ctx.el('bdi', null, value);
      if (ltr) v.setAttribute('dir', 'ltr');
      dd.appendChild(v);
      d.appendChild(dd);
      meta.appendChild(d);
    }
    row('seller', I.seller, o.seller || S.seller);
    if (style === 'vat') row('vat-number', I.vatNo, num(ctx, Number(o.vat || S.vat), { useGrouping: false }), true);
    row('number', I.number, o.number || S.number, true);
    var d = o.date instanceof Date ? o.date : new Date();
    var day = ctx.date ? ctx.date(d, { year: 'numeric', month: 'long', day: 'numeric' }) : d.toISOString().slice(0, 10);
    var time =
      num(ctx, d.getHours(), { minimumIntegerDigits: 2 }) + ':' + num(ctx, d.getMinutes(), { minimumIntegerDigits: 2 });
    row('date', I.date, style === 'vat' ? day + ' ' + time : day);
    box.appendChild(meta);
    var table = ctx.el('table');
    var thead = ctx.el('thead');
    var hr = ctx.el('tr');
    [I.item, I.qty, I.amount].forEach(function (h) {
      var th = ctx.el('th', null, h);
      th.setAttribute('scope', 'col');
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = ctx.el('tbody');
    lines.forEach(function (l) {
      var tr = ctx.el('tr');
      tr.appendChild(ctx.el('td', null, l.name));
      tr.appendChild(ctx.el('td', null, num(ctx, l.qty)));
      var td = ctx.el('td');
      td.appendChild(money(ctx, l.amount, twoDigits(l.amount)));
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    box.appendChild(table);
    var sum = ctx.el('dl', 'hw-invoice-sum');
    function srow(name, label, n) {
      var r = ctx.el('div');
      r.setAttribute('data-row', name);
      r.setAttribute('data-amount', String(n));
      r.appendChild(ctx.el('dt', null, label));
      var dd = ctx.el('dd');
      dd.appendChild(money(ctx, n, twoDigits(n)));
      r.appendChild(dd);
      sum.appendChild(r);
    }
    if (style === 'vat') {
      srow('net', I.net, cents(total - tax));
      srow('tax', fill(I.tax, { n: num(ctx, rate) }), tax);
      srow('total', I.total, total);
    } else srow('total', I.totalSimple, total);
    box.appendChild(sum);
    if (style === 'vat') {
      var foot = ctx.el('div', 'hw-invoice-foot');
      foot.appendChild(qr(ctx));
      foot.appendChild(ctx.el('p', 'hw-invoice-note', I.note));
      box.appendChild(foot);
    }
    return box;
  }

  function shareCard(ctx, o) {
    o = o || {};
    var W = words(ctx);
    var f = ctx.el('figure', 'hw-share');
    var bubble = ctx.el('div', 'hw-share-bubble');
    var msg = ctx.el('p', 'hw-share-msg');
    if (o.message) msg.appendChild(document.createTextNode(o.message + ' '));
    var url = ctx.el('bdi', 'hw-share-url', o.url || 'https://' + (o.domain || 'example.com'));
    url.setAttribute('dir', 'ltr');
    msg.appendChild(url);
    bubble.appendChild(msg);
    var card = ctx.el('div', 'hw-share-card');
    if (o.art) card.appendChild(o.art);
    else {
      var pic = ctx.el('span', 'hw-share-pic');
      pic.setAttribute('role', 'img');
      pic.setAttribute('aria-label', W.share.picture);
      card.appendChild(pic);
    }
    var t = ctx.el('div', 'hw-share-text');
    t.appendChild(ctx.el('strong', null, o.title || ''));
    if (o.text) t.appendChild(ctx.el('span', null, o.text));
    var d = ctx.el('bdi', 'hw-share-domain', o.domain || 'example.com');
    d.setAttribute('dir', 'ltr');
    t.appendChild(d);
    card.appendChild(t);
    bubble.appendChild(card);
    f.appendChild(bubble);
    f.appendChild(ctx.el('figcaption', null, W.share.note));
    return f;
  }

  function emailPreview(ctx, o) {
    o = o || {};
    var E = words(ctx).email;
    var box = ctx.el('article', 'hw-email');
    box.setAttribute('aria-label', E.label);
    var env = ctx.el('dl', 'hw-email-env');
    function row(name, label, value, ltr) {
      var d = ctx.el('div');
      d.setAttribute('data-row', name);
      d.appendChild(ctx.el('dt', null, label));
      var dd = ctx.el('dd');
      if (value && value.nodeType) dd.appendChild(value);
      else {
        var v = ctx.el('bdi', null, value || '');
        if (ltr) v.setAttribute('dir', 'ltr');
        dd.appendChild(v);
      }
      d.appendChild(dd);
      env.appendChild(d);
      return dd;
    }
    // The sender: a name and an address (the address a left-to-right island).
    var from = o.from;
    if (from && typeof from === 'object' && !from.nodeType) {
      var fx = ctx.el('span');
      fx.appendChild(document.createTextNode((from.name || '') + ' '));
      var addr = ctx.el('bdi', null, '<' + (from.email || '') + '>');
      addr.setAttribute('dir', 'ltr');
      fx.appendChild(addr);
      from = fx;
    }
    row('from', E.from, from, false);
    row('to', E.to, o.to, true);
    var sub = row('subject', E.subject, o.subject);
    if (o.preheader) sub.appendChild(ctx.el('span', 'hw-email-pre', ' — ' + o.preheader));
    box.appendChild(env);
    var body = ctx.el('div', 'hw-email-body');
    var band = ctx.el('div', 'hw-email-band');
    band.appendChild(ctx.el('strong', null, o.brand || ctx.brand || ''));
    band.appendChild(ctx.el('span', null, E.web));
    body.appendChild(band);
    var main = ctx.el('div', 'hw-email-main');
    main.appendChild(ctx.el('h3', null, o.title || ''));
    (o.text || []).forEach(function (p) {
      main.appendChild(ctx.el('p', null, p));
    });
    if (o.action) {
      var key = ctx.button ? ctx.button(o.action) : ctx.el('button', null, o.action);
      if (key.tagName === 'BUTTON' && !key.getAttribute('type')) key.type = 'button';
      main.appendChild(key);
    }
    if (o.items && o.items.length) {
      var ul = ctx.el('ul', 'hw-email-items');
      o.items.forEach(function (it) {
        var li = ctx.el('li');
        li.appendChild(ctx.el('strong', null, it.title));
        if (it.text) li.appendChild(ctx.el('span', null, it.text));
        li.appendChild(ctx.el('em', null, E.more));
        ul.appendChild(li);
      });
      main.appendChild(ul);
    }
    body.appendChild(main);
    var foot = ctx.el('div', 'hw-email-foot');
    if (o.why) foot.appendChild(ctx.el('span', null, o.why));
    if (o.address) foot.appendChild(ctx.el('span', null, o.address));
    foot.appendChild(ctx.el('u', null, E.unsubscribe));
    body.appendChild(foot);
    box.appendChild(body);
    return box;
  }

  W0.shopText = TEXT;
  W0.css = (W0.css ? W0.css + '\n' : '') + CSS;
  W0.shopCss = CSS;
  W0.COMMERCE_DEFAULT = JSON.parse(JSON.stringify(COMMERCE_DEFAULT));
  W0.SPLIT = SPLIT;
  W0.rating = rating;
  W0.payBadges = payBadges;
  W0.installments = installments;
  W0.productCard = productCard;
  W0.invoice = invoice;
  W0.qr = qr;
  W0.shareCard = shareCard;
  W0.emailPreview = emailPreview;
})(typeof self !== 'undefined' ? self : this);
