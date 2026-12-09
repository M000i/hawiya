/*
 * The point of sale and kiosk kit (catalog plan, phase 7, batch 2): one way to write a cashier's screen or a
 * self-service kiosk, drawn on the counter's screen (with its card reader) or in an upright kiosk (with its card
 * reader and receipt printer) from scenes/devices.js (ctx.counter, ctx.kiosk). What these screens need that an app
 * on a phone does not:
 *   - touch first, at arm's length: big targets (56px on the counter, 72px on a kiosk), no hover-only actions, no
 *     small text; a number pad on the screen;
 *   - the order always in view: product tiles on one side, the order (its lines, quantities, total) on the other;
 *   - money said exactly: prices with the VAT in them (15%), the VAT shown on the total and the receipt, the change
 *     to give back;
 *   - the payment as steps: the method, the card reader waiting and its answer (approved or declined), the receipt
 *     (a simplified tax invoice with its QR code);
 *   - working offline: sales are kept and sent when the connection comes back, and the screen says so;
 *   - on a kiosk: an attract screen that invites a touch, and an idle timer that asks «Are you still there?» and
 *     starts over for the next person.
 * Browser: window.Hawiya.posKit. Load scenes/devices.js first (loader.js, group «pos»).
 * Not an example: an example calls posKit.make(ctx) (ctx.pos) and its styles come with the device frames'.
 *
 *   pk.frame({ kind: 'counter' | 'kiosk', screen, reader: { state: 'idle' | 'wait' | 'ok' | 'fail', text }, ticket,
 *             brand, label })     the counter's screen on its stand with the card reader, or the kiosk with the reader
 *                     and the printer (ticket: a node that slides out of the printer, such as pk.ticket(...))
 *   pk.screen({ bar, main, side, kiosk, className, label })
 *                     the app's whole screen: an optional top bar, the main area (the products) and the side column
 *                     (the order); kiosk: true makes every target bigger. Overlays (pk.modal, pk.toast, pk.idle) are
 *                     appended to it by the example. On a narrow window the side column goes under the main area.
 *   pk.bar({ title, sub, start, end })   the top bar: the store or screen name, a line under it, nodes at its ends
 *   pk.status(online, queued [, o])   the connection: «Online», or «Offline · n sales waiting to send» (role status);
 *                     o.run: a key that switches it (the examples' «simulate» key), o.k
 *   pk.cats(items: [{ id, label, count }], active, onPick [, o])   the categories as tabs (role tablist; arrows move)
 *   pk.tiles(items: [{ id, label, sub, price, tone, badge, soldOut, count, mark }], { onPick, k, label, cols })
 *                     the product tiles: a key each with its name, price (ctx.money), a colored mark (tone 1–8, the
 *                     chart colors; mark: one or two letters or a node), how many are already in the order (count)
 *                     and «Sold out» (disabled); the arrows move between them
 *   pk.lines(lines: [{ id, label, note, qty, price }], { onQty(id, qty), onRemove(id), selected, onSelect, k, empty })
 *                     the order's lines: name, the choices made (note), a stepper, the line's amount; qty 0 removes
 *   pk.stepper(qty, { onChange, label, k, min, max })   − qty + (the count is said: aria-live)
 *   pk.sum(lines [, discount])   → { count, total, discount, due, vat }: prices include the VAT; vat = due × 15 / 115
 *   pk.totals(sum [, o])   the order's totals: items, discount (when any), the VAT included, the total due (big)
 *   pk.numpad({ onKey, k, label, keys })   a number pad: 1–9, 00 (or '.'), 0, ⌫; onKey('7' | '00' | 'back' | 'clear')
 *   pk.methods(list: [{ id, label, glyph }], active, onPick [, o])   the payment methods (role radiogroup)
 *   pk.quick(total, onPick [, o])   the cash amounts a customer usually hands over: exact, then rounded up
 *   pk.receipt({ title, number, when, by, lines, sum, paid, change, method, foot, store, vat })
 *                     the receipt: a simplified tax invoice (فاتورة ضريبية مبسطة) with the VAT number and a QR code
 *   pk.ticket({ title, big, sub })   a queue or order number on paper, for the kiosk's printer
 *   pk.modal(content, { title, onClose, actions: [nodes], k, wide, label })   a dialog in the middle → [scrim, box];
 *                     the focus moves in and stays (Tab cycles), Esc closes it
 *   pk.toast(text, { action, run, k })   a short message at the bottom (role status), with an optional key
 *   pk.attract({ title, sub, cta, onStart, k })   the kiosk's attract screen (the whole screen is a key)
 *   pk.idle({ left, total, onStay, onEnd, k })   «Are you still there?»: a countdown ring and two keys
 *                                              (body: the text, {t} for the seconds left; stay: the key's name)
 *   pk.secs(n)                                   «٣ ثوانٍ», "3 seconds"
 *   pk.onKeys(node, map)   keyboard shortcuts on a node: map { 'f2': fn, 'enter': fn, 'mod+k': fn }
 *   pk.focus(k)       the focus on the key named k once the next drawing is on screen (call it from a handler)
 *   pk.glyph(name)    the kit's glyphs (posKit.GLYPHS): cash, card, tap, receipt, print, wifi, offline, cart, person,
 *                     search, plus, minus, trash, close, back, check, clock, table, kitchen, note, tag, scale, barcode,
 *                     undo, hold, ticket, access, globe, split, send, star, home
 *   pk.text           the kit's own words in the preview language
 * The kit keeps nothing of its own in ctx.state: the example says what is open.
 *
 * Sample words in both preview languages (TEXT). Text-only DOM, logical properties, only the identity's CSS
 * variables and the ones this kit sets.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var NS = 'http://www.w3.org/2000/svg';
  var VAT = 15;

  var TEXT = {
    ar: {
      online: 'متصل',
      offline: 'دون اتصال',
      queued: '{n} عمليات بانتظار الإرسال',
      queuedOne: 'عملية واحدة بانتظار الإرسال',
      synced: 'أُرسلت كل العمليات',
      cats: 'الأصناف',
      products: 'المنتجات',
      soldOut: 'نفد',
      inOrder: 'في الطلب: {n}',
      order: 'الطلب',
      empty: 'الطلب فارغ',
      emptyHint: 'المس منتجًا لإضافته.',
      less: 'أنقص {item}',
      more: 'زد {item}',
      remove: 'احذف {item}',
      qty: 'الكمية: {n}',
      items: 'الأصناف ({n})',
      discount: 'الخصم',
      vat: 'منها ضريبة القيمة المضافة {r}٪',
      total: 'الإجمالي',
      numpad: 'لوحة الأرقام',
      back: 'احذف آخر رقم',
      clear: 'امسح',
      methods: 'طريقة الدفع',
      quick: 'مبالغ سريعة',
      exact: 'المبلغ نفسه',
      invoice: 'فاتورة ضريبية مبسطة',
      vatNo: 'الرقم الضريبي',
      number: 'رقم الفاتورة',
      by: 'الكاشير',
      paid: 'المدفوع',
      change: 'الباقي',
      thanks: 'شكرًا لزيارتكم',
      qr: 'رمز الفاتورة (شكل توضيحي، لا يُمسح)',
      close: 'إغلاق',
      stillThere: 'هل ما زلت هنا؟',
      idleBody: 'سنبدأ من جديد للعميل التالي بعد {t}، ويُلغى طلبك.',
      secs: {
        zero: '٠ ثانية',
        one: 'ثانية واحدة',
        two: 'ثانيتين',
        few: '{n} ثوانٍ',
        many: '{n} ثانية',
        other: '{n} ثانية'
      },
      stay: 'نعم، أكمل طلبي',
      startOver: 'ابدأ من جديد',
      touch: 'المس الشاشة للبدء'
    },
    en: {
      online: 'Online',
      offline: 'Offline',
      queued: '{n} sales waiting to send',
      queuedOne: 'One sale waiting to send',
      synced: 'All sales sent',
      cats: 'Categories',
      products: 'Products',
      soldOut: 'Sold out',
      inOrder: 'In the order: {n}',
      order: 'Order',
      empty: 'The order is empty',
      emptyHint: 'Touch a product to add it.',
      less: 'One less {item}',
      more: 'One more {item}',
      remove: 'Remove {item}',
      qty: 'Quantity: {n}',
      items: 'Items ({n})',
      discount: 'Discount',
      vat: 'Including {r}% VAT',
      total: 'Total',
      numpad: 'Number pad',
      back: 'Delete the last digit',
      clear: 'Clear',
      methods: 'Payment method',
      quick: 'Quick amounts',
      exact: 'Exact amount',
      invoice: 'Simplified tax invoice',
      vatNo: 'VAT number',
      number: 'Invoice number',
      by: 'Cashier',
      paid: 'Paid',
      change: 'Change',
      thanks: 'Thank you for your visit',
      qr: 'Invoice code (an illustration; it does not scan)',
      close: 'Close',
      stillThere: 'Are you still there?',
      idleBody: 'We will start over for the next customer in {t}, and your order will be cleared.',
      secs: {
        zero: '0 seconds',
        one: '1 second',
        two: '{n} seconds',
        few: '{n} seconds',
        many: '{n} seconds',
        other: '{n} seconds'
      },
      stay: 'Yes, keep my order',
      startOver: 'Start over',
      touch: 'Touch the screen to start'
    }
  };

  // The kit's glyphs: 24×24 strokes.
  var GLYPHS = {
    cash: ['M3 7h18v10H3z', 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', 'M6 10v4M18 10v4'],
    card: ['M3 6h18v12H3z', 'M3 10h18', 'M7 15h4'],
    tap: ['M8 9a5 5 0 0 1 0 6', 'M11 7a8 8 0 0 1 0 10', 'M14 5a11 11 0 0 1 0 14', 'M5 11.5v1'],
    receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6M9 12h6M9 16h3'],
    print: ['M7 8V3h10v5', 'M5 8h14a2 2 0 0 1 2 2v6h-4M7 16H3v-6a2 2 0 0 1 2-2', 'M7 13h10v8H7z'],
    wifi: ['M2 9a15 15 0 0 1 20 0', 'M5 12.5a10 10 0 0 1 14 0', 'M8.5 16a5 5 0 0 1 7 0', 'M12 19.5h.01'],
    offline: ['M2 9a15 15 0 0 1 6-3.6M14 5.3A15 15 0 0 1 22 9', 'M8.5 16a5 5 0 0 1 7 0', 'M12 19.5h.01', 'M3 3l18 18'],
    cart: ['M3 4h2l2.4 11h10.2L20 7H6.2', 'M9 20h.01M17 20h.01'],
    person: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
    search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'],
    plus: ['M12 5v14M5 12h14'],
    minus: ['M5 12h14'],
    trash: ['M4 7h16', 'M10 11v6M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
    close: ['M6 6l12 12M18 6L6 18'],
    back: ['M15 5l-7 7 7 7'],
    check: ['M5 12.5l4.5 4.5L19 7'],
    clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
    table: ['M3 9h18', 'M5 9l-1 10M19 9l1 10', 'M8 9v6h8V9'],
    kitchen: ['M6 13a6 6 0 1 1 12 0v6H6z', 'M6 16h12', 'M12 4V2'],
    note: ['M5 4h14v16H5z', 'M8 8h8M8 12h8M8 16h5'],
    tag: ['M3 12V4h8l10 10-8 8z', 'M7.5 8.5h.01'],
    scale: ['M4 18h16', 'M6 18l2-9h8l2 9', 'M12 9V5', 'M9 5h6'],
    barcode: ['M4 5v14M7 5v14M11 5v14M13 5v14M17 5v14M20 5v14'],
    undo: ['M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
    hold: ['M9 5v14M15 5v14'],
    ticket: ['M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z', 'M14 7v10'],
    access: ['M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M5 9h14', 'M12 9v5l-3 7M12 14l3 7'],
    globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18'],
    split: ['M12 3v18', 'M4 7h5M4 12h5M15 12h5M15 17h5'],
    send: ['M4 12l16-8-6 16-2.5-6.5z'],
    star: ['M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z'],
    home: ['M4 11l8-7 8 7', 'M6 9.5V20h12V9.5']
  };
  // Glyphs that point along the line: turned over in right-to-left text.
  var MIRROR = { back: true, undo: true, send: true };

  // Where the last screen was drawn (the preview's shadow root). A key's handler that redraws (ctx.set) and then asks
  // for the focus runs after its own drawing is gone: the new drawing is found here.
  var lastRoot = null;

  function make(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var mod = 'Ctrl';

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }
    function key(n, k) {
      if (k) n.setAttribute('data-k', k);
      return n;
    }
    function button(cls, text, k) {
      var b = key(el('button', cls, text), k);
      b.type = 'button';
      return b;
    }
    function fill(s, v) {
      return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
        return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
      });
    }
    function append(box, nodes) {
      (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) {
        if (n) box.appendChild(n);
      });
    }
    function glyph(name) {
      var span = el('span', 'ps-glyph');
      span.setAttribute('aria-hidden', 'true');
      if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      (GLYPHS[name] || GLYPHS.note).forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1.8');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    function iconOf(x) {
      if (x && typeof x === 'object') return x;
      if (x && GLYPHS[x]) return glyph(x);
      if (!x) return null;
      return typeof ctx.glyph === 'function' ? ctx.glyph(x) : ctx.icon(x);
    }
    function money(n) {
      return typeof ctx.money === 'function' ? ctx.money(n) : el('bdi', 'hw-money', ctx.num(n));
    }
    function moneyText(n) {
      return typeof ctx.moneyText === 'function' ? ctx.moneyText(n) : ctx.num(n);
    }
    function cents(n) {
      return Math.round(n * 100) / 100;
    }
    function focusables(box) {
      return Array.prototype.filter.call(
        box.querySelectorAll('button, input, select, textarea, a[href], [tabindex]'),
        function (n) {
          return !n.disabled && n.tabIndex !== -1 && !n.closest('[inert]');
        }
      );
    }
    // A modal box keeps the focus: Tab and Shift+Tab cycle inside it; Esc runs close.
    function modal(box, close) {
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && typeof close === 'function') {
          e.preventDefault();
          e.stopPropagation();
          close();
          return;
        }
        if (e.key !== 'Tab') return;
        var list = focusables(box);
        if (!list.length) return;
        var at = list.indexOf(box.getRootNode().activeElement);
        if (e.shiftKey && at <= 0) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && at === list.length - 1) {
          e.preventDefault();
          list[0].focus();
        }
      });
      // A box that has just come on screen (not one drawn again) takes the focus; again on the next frame, in case
      // the preview gave it back to the key that opened the box once the drawing was on screen.
      function take() {
        if (!box.isConnected || box.classList.contains('dv-still')) return;
        var r = box.getRootNode();
        if (r.activeElement && box.contains(r.activeElement)) return;
        var n = box.querySelector('[data-autofocus]') || focusables(box)[0];
        if (n) n.focus({ preventScroll: true });
      }
      Promise.resolve().then(take);
      if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(take);
    }
    // The arrows move between the keys of a group: along a row, or through a grid of cols columns.
    function arrows(box, selector, cols) {
      box.addEventListener('keydown', function (e) {
        var ltr = ctx.lang === 'en' || box.getAttribute('dir') === 'ltr'; // the number pad is left to right
        var prev = ltr ? 'ArrowLeft' : 'ArrowRight';
        var next = ltr ? 'ArrowRight' : 'ArrowLeft';
        var keys = [prev, next, 'Home', 'End'].concat(cols ? ['ArrowUp', 'ArrowDown'] : []);
        if (keys.indexOf(e.key) === -1) return;
        var list = Array.prototype.filter.call(box.querySelectorAll(selector), function (n) {
          return !n.disabled;
        });
        var at = list.indexOf(box.getRootNode().activeElement);
        if (at === -1) return;
        e.preventDefault();
        var step = e.key === next ? 1 : e.key === prev ? -1 : e.key === 'ArrowDown' ? cols : -cols;
        var to = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : at + step;
        list[Math.max(0, Math.min(list.length - 1, to))].focus();
      });
    }

    var pk = { text: T, glyph: glyph, mod: mod, vat: VAT, money: money, moneyText: moneyText };
    var screenNode = null;

    pk.focus = function (k) {
      var r = screenNode && screenNode.isConnected ? screenNode.getRootNode() : null;
      Promise.resolve().then(function () {
        var rr = r || (screenNode && screenNode.isConnected ? screenNode.getRootNode() : lastRoot);
        var n = rr && rr.querySelector ? rr.querySelector('[data-k="' + k + '"]') : null;
        if (n) n.focus({ preventScroll: true });
      });
    };

    pk.onKeys = function (node, map) {
      node.addEventListener('keydown', function (e) {
        var name = (e.ctrlKey || e.metaKey ? 'mod+' : '') + (e.shiftKey ? 'shift+' : '') + String(e.key).toLowerCase();
        var fn = map[name];
        if (typeof fn !== 'function') return;
        e.preventDefault();
        e.stopPropagation();
        fn(e);
      });
    };

    pk.frame = function (o) {
      o = o || {};
      var f = o.kind === 'kiosk' ? ctx.kiosk : ctx.counter;
      return typeof f === 'function'
        ? f({ screen: o.screen, reader: o.reader, ticket: o.ticket, brand: o.brand, label: o.label })
        : o.screen;
    };

    pk.screen = function (o) {
      o = o || {};
      var s = el('div', 'ps-screen' + (o.kiosk ? ' ps-screen--kiosk' : '') + (o.className ? ' ' + o.className : ''));
      if (o.label) {
        s.setAttribute('role', 'region');
        s.setAttribute('aria-label', o.label);
      }
      if (!o.side) s.classList.add('ps-screen--one');
      if (o.bar) s.appendChild(o.bar);
      var main = el('div', 'ps-main');
      append(main, o.main);
      s.appendChild(main);
      if (o.side) {
        var side = el('aside', 'ps-side');
        side.setAttribute('aria-label', T.order);
        append(side, o.side);
        s.appendChild(side);
      }
      screenNode = s;
      Promise.resolve().then(function () {
        if (s.isConnected) lastRoot = s.getRootNode();
      });
      return s;
    };

    pk.bar = function (o) {
      o = o || {};
      var b = el('header', 'ps-bar');
      var start = el('div', 'ps-bar-start');
      append(start, o.start);
      var name = el('div', 'ps-bar-name');
      name.appendChild(el('strong', 'ps-bar-title', o.title || ''));
      if (o.sub) name.appendChild(el('span', 'ps-bar-sub', o.sub));
      start.appendChild(name);
      b.appendChild(start);
      var end = el('div', 'ps-bar-end');
      append(end, o.end);
      b.appendChild(end);
      return b;
    };

    pk.status = function (online, queued, o) {
      o = o || {};
      var n = queued || 0;
      var text = online ? (n ? T.online + ' · ' + T.synced : T.online) : T.offline;
      var tag = o.run ? button('ps-status', null, o.k || 'ps-status') : el('span', 'ps-status');
      tag.classList.add(online ? 'ps-status--on' : 'ps-status--off');
      tag.setAttribute('role', o.run ? 'switch' : 'status');
      if (o.run) {
        tag.setAttribute('aria-checked', String(!!online));
        tag.addEventListener('click', o.run);
      }
      tag.appendChild(glyph(online ? 'wifi' : 'offline'));
      tag.appendChild(el('span', null, online ? T.online : T.offline));
      if (!online && n)
        tag.appendChild(el('span', 'ps-status-q', n === 1 ? T.queuedOne : fill(T.queued, { n: ctx.num(n) })));
      tag.setAttribute('title', text);
      return tag;
    };

    pk.cats = function (items, active, onPick, o) {
      o = o || {};
      var list = el('div', 'ps-cats');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', o.label || T.cats);
      items.forEach(function (it) {
        var on = it.id === active;
        var b = button('ps-cat', null, (o.k || 'ps-cat') + '-' + it.id);
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (it.glyph) b.appendChild(iconOf(it.glyph));
        b.appendChild(el('span', null, it.label));
        if (it.count) b.appendChild(el('span', 'ps-cat-n', ctx.num(it.count)));
        b.addEventListener('click', function () {
          onPick(it.id);
        });
        list.appendChild(b);
      });
      arrows(list, '.ps-cat');
      return list;
    };

    pk.tiles = function (items, o) {
      o = o || {};
      var grid = el('div', 'ps-tiles');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', o.label || T.products);
      if (o.cols) grid.style.setProperty('--ps-cols', String(o.cols));
      items.forEach(function (it, i) {
        var b = button('ps-tile', null, (o.k || 'ps-tile') + '-' + it.id);
        b.style.setProperty('--ps-tone', 'var(--color-chart-' + ((((it.tone || i + 1) - 1) % 8) + 1) + ')');
        var mark = el('span', 'ps-tile-mark');
        mark.setAttribute('aria-hidden', 'true');
        if (it.mark && typeof it.mark === 'object') mark.appendChild(it.mark);
        else mark.textContent = it.mark || String(it.label).replace(/^ال/, '').charAt(0);
        b.appendChild(mark);
        var words = el('span', 'ps-tile-words');
        words.appendChild(el('span', 'ps-tile-name', it.label));
        if (it.sub) words.appendChild(el('span', 'ps-tile-sub', it.sub));
        b.appendChild(words);
        var price = el('span', 'ps-tile-price');
        if (it.price != null) price.appendChild(money(it.price));
        b.appendChild(price);
        if (it.badge) b.appendChild(el('span', 'ps-tile-badge', it.badge));
        if (it.count) {
          var c = el('span', 'ps-tile-count', ctx.num(it.count));
          c.setAttribute('aria-label', fill(T.inOrder, { n: ctx.num(it.count) }));
          b.appendChild(c);
          b.classList.add('ps-tile--in');
        }
        if (it.soldOut) {
          b.disabled = true;
          b.appendChild(el('span', 'ps-tile-out', T.soldOut));
        }
        b.addEventListener('click', function () {
          if (typeof o.onPick === 'function') o.onPick(it.id, it);
        });
        grid.appendChild(b);
      });
      arrows(grid, '.ps-tile', o.cols || 4);
      return grid;
    };

    pk.stepper = function (qty, o) {
      o = o || {};
      var box = el('span', 'ps-step');
      var min = o.min == null ? 0 : o.min;
      var less = button('ps-step-key', null, (o.k || 'ps-step') + '-less');
      less.appendChild(glyph(qty <= 1 && min === 0 ? 'trash' : 'minus'));
      less.setAttribute('aria-label', fill(qty <= 1 && min === 0 ? T.remove : T.less, { item: o.label || '' }));
      less.disabled = qty <= min;
      less.addEventListener('click', function () {
        o.onChange(qty - 1);
      });
      var n = el('output', 'ps-step-n', ctx.num(qty));
      n.setAttribute('aria-live', 'polite');
      n.setAttribute('aria-label', fill(T.qty, { n: ctx.num(qty) }));
      var more = button('ps-step-key', null, (o.k || 'ps-step') + '-more');
      more.appendChild(glyph('plus'));
      more.setAttribute('aria-label', fill(T.more, { item: o.label || '' }));
      more.disabled = o.max != null && qty >= o.max;
      more.addEventListener('click', function () {
        o.onChange(qty + 1);
      });
      box.appendChild(less);
      box.appendChild(n);
      box.appendChild(more);
      return box;
    };

    pk.lines = function (lines, o) {
      o = o || {};
      if (!lines.length) {
        var none = el('div', 'ps-empty');
        none.appendChild(glyph('cart'));
        none.appendChild(el('strong', null, o.empty || T.empty));
        none.appendChild(el('span', null, o.emptyHint || T.emptyHint));
        return none;
      }
      var list = key(el('ul', 'ps-lines'), o.k);
      list.setAttribute('data-scroll', o.k || 'ps-lines');
      list.setAttribute('aria-label', T.order);
      lines.forEach(function (l) {
        var li = el('li', 'ps-line' + (o.selected === l.id ? ' ps-line--sel' : ''));
        var words = el('div', 'ps-line-words');
        if (typeof o.onSelect === 'function') {
          var pick = button('ps-line-name', l.label, (o.k || 'ps-line') + '-' + l.id);
          pick.setAttribute('aria-pressed', String(o.selected === l.id));
          pick.addEventListener('click', function () {
            o.onSelect(l.id);
          });
          words.appendChild(pick);
        } else words.appendChild(el('span', 'ps-line-name', l.label));
        if (l.note) words.appendChild(el('span', 'ps-line-note', l.note));
        li.appendChild(words);
        li.appendChild(
          pk.stepper(l.qty, {
            label: l.label,
            k: (o.k || 'ps-line') + '-' + l.id,
            onChange: function (q) {
              if (q <= 0 && typeof o.onRemove === 'function') o.onRemove(l.id);
              else o.onQty(l.id, q);
            }
          })
        );
        var amt = el('span', 'ps-line-amt');
        amt.appendChild(money(cents(l.qty * l.price)));
        li.appendChild(amt);
        list.appendChild(li);
      });
      return list;
    };

    pk.sum = function (lines, discount) {
      var count = 0;
      var total = 0;
      lines.forEach(function (l) {
        count += l.qty;
        total += l.qty * l.price;
      });
      total = cents(total);
      var off = cents(Math.min(total, discount || 0));
      var due = cents(total - off);
      return { count: count, total: total, discount: off, due: due, vat: cents((due * VAT) / (100 + VAT)) };
    };

    pk.totals = function (sum, o) {
      o = o || {};
      var box = el('dl', 'ps-totals');
      function row(label, value, cls) {
        var r = el('div', 'ps-tot' + (cls ? ' ' + cls : ''));
        r.appendChild(el('dt', null, label));
        var d = el('dd');
        d.appendChild(value);
        r.appendChild(d);
        box.appendChild(r);
      }
      row(fill(T.items, { n: ctx.num(sum.count) }), money(sum.total));
      if (sum.discount) {
        var off = el('span', 'ps-off');
        off.appendChild(document.createTextNode('− '));
        off.appendChild(money(sum.discount));
        row(o.discountLabel || T.discount, off);
      }
      row(fill(T.vat, { r: ctx.num(VAT) }), money(sum.vat), 'ps-tot--vat');
      row(o.totalLabel || T.total, money(sum.due), 'ps-tot--due');
      return box;
    };

    pk.numpad = function (o) {
      o = o || {};
      var pad = el('div', 'ps-pad');
      pad.setAttribute('role', 'group');
      pad.setAttribute('aria-label', o.label || T.numpad);
      // A number pad keeps the calculator's order (1 2 3 from the left) in Arabic too, like the card reader's keys.
      pad.setAttribute('dir', 'ltr');
      var keys = o.keys || ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back'];
      keys.forEach(function (kk) {
        var b = button('ps-pad-key', null, (o.k || 'ps-pad') + '-' + kk);
        if (kk === 'back') {
          b.appendChild(glyph('back'));
          b.setAttribute('aria-label', T.back);
          b.classList.add('ps-pad-key--soft');
        } else if (kk === 'clear') {
          b.textContent = T.clear;
          b.classList.add('ps-pad-key--soft');
        } else
          b.textContent = /^\d+$/.test(kk)
            ? kk.replace(/\d/g, function (d) {
                return ctx.num(+d);
              })
            : kk;
        b.addEventListener('click', function () {
          o.onKey(kk);
        });
        pad.appendChild(b);
      });
      arrows(pad, '.ps-pad-key', 3);
      return pad;
    };

    pk.methods = function (list, active, onPick, o) {
      o = o || {};
      var box = el('div', 'ps-methods');
      box.setAttribute('role', 'radiogroup');
      box.setAttribute('aria-label', o.label || T.methods);
      list.forEach(function (m) {
        var on = m.id === active;
        var b = button('ps-method', null, (o.k || 'ps-method') + '-' + m.id);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on || (!active && m === list[0]) ? 0 : -1;
        b.appendChild(iconOf(m.glyph || m.id));
        b.appendChild(el('span', null, m.label));
        if (m.sub) b.appendChild(el('span', 'ps-method-sub', m.sub));
        b.addEventListener('click', function () {
          onPick(m.id);
        });
        box.appendChild(b);
      });
      arrows(box, '.ps-method');
      return box;
    };

    pk.quick = function (total, onPick, o) {
      o = o || {};
      var seen = {};
      var amounts = [total];
      [5, 10, 50, 100, 200, 500].forEach(function (step) {
        var a = Math.ceil(total / step) * step;
        if (a > total) amounts.push(a);
      });
      amounts = amounts.filter(function (a) {
        if (seen[a]) return false;
        seen[a] = true;
        return true;
      });
      var box = el('div', 'ps-quick');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', T.quick);
      amounts.slice(0, o.max || 4).forEach(function (a, i) {
        var b = button('ps-quick-key', null, (o.k || 'ps-quick') + '-' + i);
        if (i === 0) b.appendChild(el('span', 'ps-quick-label', T.exact));
        b.appendChild(money(a));
        b.addEventListener('click', function () {
          onPick(a);
        });
        box.appendChild(b);
      });
      return box;
    };

    // A QR code's look (decorative): a fixed pattern of squares with its three finder marks.
    function qr() {
      var f = el('figure', 'ps-qr');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 21 21');
      svg.setAttribute('aria-hidden', 'true');
      var seed = 7;
      function on(x, y) {
        var finder = function (a, b) {
          var dx = x - a;
          var dy = y - b;
          if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
          return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5);
        };
        var fd = finder(0, 0);
        if (fd === null) fd = finder(14, 0);
        if (fd === null) fd = finder(0, 14);
        if (fd !== null) return fd;
        if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) return false;
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed % 7 < 3;
      }
      var d = '';
      for (var y = 0; y < 21; y++) for (var x = 0; x < 21; x++) if (on(x, y)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'currentColor');
      svg.appendChild(p);
      f.appendChild(svg);
      f.appendChild(el('figcaption', null, T.qr));
      return f;
    }

    pk.receipt = function (o) {
      o = o || {};
      var r = el('article', 'ps-receipt');
      r.setAttribute('aria-label', o.title || T.invoice);
      if (o.store) r.appendChild(el('strong', 'ps-rc-store', o.store));
      r.appendChild(el('span', 'ps-rc-title', T.invoice));
      var meta = el('dl', 'ps-rc-meta');
      function m(label, value) {
        if (value == null) return;
        var d = el('div');
        d.appendChild(el('dt', null, label));
        var v = el('dd');
        var b = el('bdi', null, String(value));
        v.appendChild(b);
        d.appendChild(v);
        meta.appendChild(d);
      }
      m(T.vatNo, o.vat || '300000000000003');
      m(T.number, o.number);
      if (o.when) m('', o.when);
      m(T.by, o.by);
      r.appendChild(meta);
      var list = el('ul', 'ps-rc-lines');
      (o.lines || []).forEach(function (l) {
        var li = el('li');
        li.appendChild(el('span', 'ps-rc-q', ctx.num(l.qty) + '×'));
        var name = el('span', 'ps-rc-name', l.label);
        li.appendChild(name);
        var a = el('span', 'ps-rc-amt');
        a.appendChild(money(cents(l.qty * l.price)));
        li.appendChild(a);
        list.appendChild(li);
        if (l.note) list.appendChild(el('li', 'ps-rc-note', l.note));
      });
      r.appendChild(list);
      if (o.sum) r.appendChild(pk.totals(o.sum));
      if (o.paid != null) {
        var pay = el('dl', 'ps-rc-pay');
        var p1 = el('div');
        p1.appendChild(el('dt', null, T.paid + (o.method ? ' · ' + o.method : '')));
        var v1 = el('dd');
        v1.appendChild(money(o.paid));
        p1.appendChild(v1);
        pay.appendChild(p1);
        if (o.change) {
          var p2 = el('div');
          p2.appendChild(el('dt', null, T.change));
          var v2 = el('dd');
          v2.appendChild(money(o.change));
          p2.appendChild(v2);
          pay.appendChild(p2);
        }
        r.appendChild(pay);
      }
      r.appendChild(qr());
      r.appendChild(el('p', 'ps-rc-foot', o.foot || T.thanks));
      return r;
    };

    pk.ticket = function (o) {
      o = o || {};
      var t = el('div', 'ps-ticket');
      if (o.title) t.appendChild(el('span', 'ps-ticket-title', o.title));
      if (o.big != null) t.appendChild(el('strong', 'ps-ticket-big', String(o.big)));
      if (o.sub) t.appendChild(el('span', 'ps-ticket-sub', o.sub));
      return t;
    };

    pk.modal = function (content, o) {
      o = o || {};
      var dim = el('div', 'ps-scrim');
      dim.setAttribute('aria-hidden', 'true');
      dim.addEventListener('click', function () {
        if (typeof o.onClose === 'function') o.onClose();
      });
      var box = key(el('div', 'ps-modal' + (o.wide ? ' ps-modal--wide' : '')), o.k || 'ps-modal');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', o.label || o.title || '');
      var head = el('div', 'ps-modal-head');
      head.appendChild(el('h3', 'ps-modal-title', o.title || ''));
      if (o.onClose) {
        var x = button('ps-icon-key', null, (o.k || 'ps-modal') + '-close');
        x.appendChild(glyph('close'));
        x.setAttribute('aria-label', T.close);
        x.addEventListener('click', o.onClose);
        head.appendChild(x);
      }
      box.appendChild(head);
      var body = el('div', 'ps-modal-body');
      append(body, content);
      box.appendChild(body);
      if (o.actions && o.actions.length) {
        var foot = el('div', 'ps-modal-foot');
        append(foot, o.actions);
        box.appendChild(foot);
      }
      modal(box, o.onClose);
      return [dim, box];
    };

    pk.toast = function (text, o) {
      o = o || {};
      var t = key(el('div', 'ps-toast'), o.k || 'ps-toast');
      t.setAttribute('role', 'status');
      t.appendChild(glyph(o.glyph || 'check'));
      t.appendChild(el('span', null, text));
      if (o.action && typeof o.run === 'function') {
        var b = button('ps-toast-key', o.action, (o.k || 'ps-toast') + '-key');
        b.addEventListener('click', o.run);
        t.appendChild(b);
      }
      return t;
    };

    pk.attract = function (o) {
      o = o || {};
      var a = button('ps-attract', null, o.k || 'ps-attract');
      a.setAttribute('aria-label', (o.title || '') + '. ' + (o.cta || T.touch));
      var art = el('span', 'ps-attract-art');
      art.setAttribute('aria-hidden', 'true');
      for (var i = 1; i <= 3; i++) art.appendChild(el('span', 'ps-attract-ring ps-attract-ring--' + i));
      if (o.art) art.appendChild(o.art);
      a.appendChild(art);
      a.appendChild(el('strong', 'ps-attract-title', o.title || ''));
      if (o.sub) a.appendChild(el('span', 'ps-attract-sub', o.sub));
      var cta = el('span', 'ps-attract-cta');
      cta.appendChild(glyph('tap'));
      cta.appendChild(el('span', null, o.cta || T.touch));
      a.appendChild(cta);
      a.addEventListener('click', function () {
        if (typeof o.onStart === 'function') o.onStart();
      });
      return a;
    };

    // «٣ ثوانٍ», «ثانيتين», "3 seconds": a count of seconds in the preview language.
    pk.secs = function (n) {
      var rule;
      try {
        rule = n === 0 ? 'zero' : new Intl.PluralRules(ctx.lang).select(n);
      } catch (e) {
        rule = n === 1 ? 'one' : 'other';
      }
      return fill(T.secs[rule] || T.secs.other, { n: ctx.num(n) });
    };

    pk.idle = function (o) {
      o = o || {};
      var total = o.total || 20;
      var left = Math.max(0, o.left == null ? total : o.left);
      var ring = el('span', 'ps-idle-ring');
      ring.style.setProperty('--ps-left', String(left / total));
      ring.setAttribute('aria-hidden', 'true');
      ring.appendChild(el('span', 'ps-idle-n', ctx.num(left)));
      var body = el('div', 'ps-idle');
      body.appendChild(ring);
      var p = el('p', 'ps-idle-body', fill(o.body || T.idleBody, { t: pk.secs(left), n: ctx.num(left) }));
      p.setAttribute('aria-live', 'polite');
      body.appendChild(p);
      var stay = ctx.button(o.stay || T.stay);
      key(stay, (o.k || 'ps-idle') + '-stay');
      stay.setAttribute('data-autofocus', '');
      stay.addEventListener('click', function () {
        o.onStay();
      });
      var end = button('ps-key ps-key--ghost', T.startOver, (o.k || 'ps-idle') + '-end');
      end.addEventListener('click', function () {
        o.onEnd();
      });
      return pk.modal(body, { title: T.stillThere, k: o.k || 'ps-idle', actions: [end, stay], onClose: o.onStay });
    };

    pk.key = function (label, o) {
      o = o || {};
      var b = button('ps-key' + (o.tone ? ' ps-key--' + o.tone : ''), null, o.k);
      if (o.glyph) b.appendChild(iconOf(o.glyph));
      b.appendChild(el('span', null, label));
      if (o.label) b.setAttribute('aria-label', o.label);
      if (o.disabled) b.disabled = true;
      if (typeof o.run === 'function') b.addEventListener('click', o.run);
      return b;
    };

    pk.iconKey = function (glyphName, label, run, k) {
      var b = button('ps-icon-key', null, k);
      b.appendChild(iconOf(glyphName));
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
      if (typeof run === 'function') b.addEventListener('click', run);
      return b;
    };

    return pk;
  }

  var CSS = [
    // the screen: the products and the order side by side
    '.ps-screen { position: absolute; inset: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 30%); grid-template-rows: auto minmax(0, 1fr); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); font-size: 16px; line-height: 1.4; overflow: hidden; --ps-hit: 56px; --ps-gap: 12px; }',
    '.ps-screen--one { grid-template-columns: minmax(0, 1fr); }',
    '.ps-screen--kiosk { --ps-hit: 72px; --ps-gap: 16px; font-size: 20px; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; }',
    '.ps-bar { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 16px; min-block-size: 64px; padding: 8px 18px; background: var(--color-surface); border-block-end: 1px solid var(--color-border); }',
    '.ps-bar-start, .ps-bar-end { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }',
    '.ps-bar-name { display: grid; min-inline-size: 0; }',
    '.ps-bar-title { font: 700 19px/1.25 var(--font-heading); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.ps-bar-sub { overflow: hidden; font-size: 14px; color: var(--color-muted-text); white-space: nowrap; text-overflow: ellipsis; }',
    '.ps-main { min-block-size: 0; display: flex; flex-direction: column; gap: var(--ps-gap); padding: 14px 18px; overflow: auto; }',
    '.ps-side { min-block-size: 0; display: flex; flex-direction: column; background: var(--color-surface); border-inline-start: 1px solid var(--color-border); }',
    '.ps-screen--kiosk .ps-side { border-inline-start: 0; border-block-start: 1px solid var(--color-border); }',
    '.ps-glyph { display: inline-grid; flex: none; inline-size: 22px; block-size: 22px; }',
    '.ps-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.ps-screen[dir="rtl"] .ps-glyph[data-mirror], .scene[dir="rtl"] .ps-glyph[data-mirror] { transform: scaleX(-1); }',
    // The number pad is left to right in Arabic too: its back key points the way the pad reads.
    '.ps-screen[dir="rtl"] .ps-pad[dir="ltr"] .ps-glyph[data-mirror], .scene[dir="rtl"] .ps-pad[dir="ltr"] .ps-glyph[data-mirror] { transform: none; }',
    // keys
    '.ps-screen button { cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    // The identity's own key (.hw-btn) keeps its font and color; the kit's keys take the screen's. :where() keeps this
    // rule as light as one class, so every key's own look (a chosen tab, a danger key) still wins over it.
    '.ps-screen :where(button:not(.hw-btn)) { font: inherit; color: inherit; }',
    '.ps-screen button:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.ps-screen button:disabled { cursor: not-allowed; }',
    '.ps-key { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-block-size: var(--ps-hit); padding-inline: 20px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font-weight: 600; transition: background var(--motion-duration-fast) var(--motion-ease-standard), transform var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.ps-key:active:not(:disabled) { transform: scale(0.97); }',
    '.ps-key--primary { border-color: transparent; background: var(--color-primary); color: var(--color-on-primary); }',
    '.ps-key--danger { border-color: color-mix(in srgb, var(--color-danger) 45%, transparent); color: var(--color-danger); }',
    '.ps-key--ghost { border-color: transparent; background: transparent; }',
    '.ps-key:disabled { opacity: 0.45; }',
    '.ps-icon-key { display: inline-grid; place-items: center; inline-size: 48px; block-size: 48px; border: 0; border-radius: var(--radius-md); background: transparent; }',
    '.ps-screen--kiosk .ps-icon-key { inline-size: 64px; block-size: 64px; }',
    '.ps-icon-key:active { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    // the connection
    '.ps-status { display: inline-flex; align-items: center; gap: 6px; min-block-size: 40px; padding: 4px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); font-size: 14px; font-weight: 600; }',
    '.ps-status .ps-glyph { inline-size: 18px; block-size: 18px; }',
    '.ps-status--on { color: var(--color-success); }',
    '.ps-status--off { border-color: color-mix(in srgb, var(--color-warning) 55%, transparent); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-surface)); color: var(--color-on-surface); }',
    '.ps-status--off .ps-glyph { color: var(--color-warning); }',
    '.ps-status-q { font-weight: 400; color: var(--color-muted-text); }',
    '.ps-status-q::before { content: "·"; margin-inline-end: 6px; }',
    // the categories
    '.ps-cats { display: flex; gap: 8px; overflow-x: auto; padding-block-end: 2px; scrollbar-width: none; flex: none; }',
    '.ps-cat { display: inline-flex; align-items: center; gap: 8px; flex: none; min-block-size: var(--ps-hit); padding-inline: 18px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); font-weight: 600; }',
    '.ps-cat[aria-selected="true"] { border-color: transparent; background: var(--color-on-surface); color: var(--color-background); }',
    '.ps-cat-n { min-inline-size: 22px; padding-inline: 6px; border-radius: var(--radius-full); background: color-mix(in srgb, currentColor 14%, transparent); font: 600 13px/22px var(--font-numerals); text-align: center; }',
    // the product tiles
    '.ps-tiles { display: grid; grid-template-columns: repeat(var(--ps-cols, 4), minmax(0, 1fr)); gap: var(--ps-gap); align-content: start; }',
    '.ps-tile { position: relative; display: grid; grid-template-rows: auto 1fr auto; gap: 8px; min-block-size: 132px; padding: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); text-align: start; box-shadow: var(--shadow-sm); transition: transform var(--motion-duration-fast) var(--motion-ease-standard), border-color var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.ps-screen--kiosk .ps-tile { min-block-size: 200px; padding: 18px; }',
    '.ps-tile:active:not(:disabled) { transform: scale(0.97); }',
    '.ps-tile--in { border-color: var(--ps-tone); box-shadow: inset 0 0 0 1px var(--ps-tone), var(--shadow-sm); }',
    '.ps-tile-mark { display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--ps-tone) 18%, var(--color-surface)); color: color-mix(in srgb, var(--ps-tone) 70%, var(--color-on-surface)); font: 700 20px var(--font-heading); }',
    '.ps-screen--kiosk .ps-tile-mark { inline-size: 100%; block-size: 92px; font-size: 40px; }',
    '.ps-tile-words { display: grid; gap: 2px; align-content: start; }',
    '.ps-tile-name { font-weight: 700; line-height: 1.3; }',
    '.ps-tile-sub { font-size: 14px; color: var(--color-muted-text); line-height: 1.35; }',
    '.ps-screen--kiosk .ps-tile-sub { font-size: 16px; }',
    '.ps-tile-price { font: 600 16px var(--font-numerals); }',
    '.ps-screen--kiosk .ps-tile-price { font-size: 20px; }',
    '.ps-tile-badge { position: absolute; inset-block-start: 10px; inset-inline-end: 10px; padding: 2px 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 22%, var(--color-surface)); font-size: 12px; font-weight: 700; }',
    '.ps-tile-count { position: absolute; inset-block-start: -8px; inset-inline-end: -8px; display: grid; place-items: center; min-inline-size: 30px; block-size: 30px; padding-inline: 6px; border-radius: var(--radius-full); background: var(--ps-tone); color: #fff; font: 700 15px var(--font-numerals); box-shadow: 0 0 0 3px var(--color-background); }',
    '.ps-tile:disabled { opacity: 0.55; box-shadow: none; }',
    '.ps-tile-out { position: absolute; inset-block-start: 10px; inset-inline-end: 10px; padding: 2px 8px; border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-background); font-size: 12px; font-weight: 700; }',
    // the order
    '.ps-empty { flex: 1; display: grid; place-content: center; justify-items: center; gap: 6px; padding: 24px; text-align: center; color: var(--color-muted-text); }',
    '.ps-empty .ps-glyph { inline-size: 40px; block-size: 40px; margin-block-end: 6px; opacity: 0.6; }',
    '.ps-empty strong { color: var(--color-on-surface); font-size: 17px; }',
    '.ps-lines { flex: 1; min-block-size: 0; margin: 0; padding: 4px 0; list-style: none; overflow: auto; }',
    '.ps-line { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "w a" "s s"; gap: 6px 10px; padding: 10px 16px; border-block-end: 1px solid var(--color-border); }',
    '.ps-line--sel { background: color-mix(in srgb, var(--color-primary) 9%, transparent); }',
    '.ps-line-words { grid-area: w; display: grid; gap: 2px; min-inline-size: 0; }',
    '.ps-line-name { padding: 0; border: 0; background: none; font-weight: 700; text-align: start; }',
    '.ps-line-note { font-size: 14px; color: var(--color-muted-text); }',
    '.ps-line .ps-step { grid-area: s; }',
    '.ps-line-amt { grid-area: a; font: 600 16px var(--font-numerals); }',
    '.ps-step { display: inline-flex; align-items: center; gap: 4px; justify-self: start; padding: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.ps-step-key { display: grid; place-items: center; inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.ps-screen--kiosk .ps-step-key { inline-size: 60px; block-size: 60px; }',
    '.ps-step-key:disabled { opacity: 0.4; box-shadow: none; }',
    '.ps-step-n { min-inline-size: 34px; text-align: center; font: 700 17px var(--font-numerals); }',
    '.ps-totals { display: grid; gap: 4px; margin: 0; padding: 12px 16px; border-block-start: 1px solid var(--color-border); }',
    '.ps-tot { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--color-muted-text); }',
    '.ps-tot dt, .ps-tot dd { margin: 0; }',
    '.ps-tot dd { font-family: var(--font-numerals); }',
    '.ps-off { color: var(--color-success); }',
    '.ps-tot--due { margin-block-start: 4px; color: var(--color-on-surface); font: 800 24px/1.3 var(--font-heading); }',
    '.ps-tot--due dd { font-weight: 800; }',
    // the number pad, the methods, the quick amounts
    '.ps-pad { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }',
    '.ps-pad-key { min-block-size: var(--ps-hit); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font: 700 22px var(--font-numerals); display: grid; place-items: center; }',
    '.ps-pad-key:active { background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); }',
    '.ps-pad-key--soft { background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-surface)); font-size: 16px; }',
    '.ps-methods { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }',
    '.ps-method { display: grid; justify-items: center; gap: 6px; padding: 16px 10px; min-block-size: 96px; border: 1.5px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); font-weight: 700; }',
    '.ps-method .ps-glyph, .ps-method .hw-icon { inline-size: 30px; block-size: 30px; }',
    '.ps-method[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); box-shadow: inset 0 0 0 1px var(--color-primary); }',
    '.ps-method-sub { font-size: 13px; font-weight: 400; color: var(--color-muted-text); }',
    '.ps-quick { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 8px; }',
    '.ps-quick-key { display: grid; justify-items: center; align-content: center; gap: 2px; min-block-size: var(--ps-hit); padding: 6px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font: 700 17px var(--font-numerals); }',
    '.ps-quick-label { font: 400 12px var(--font-body); color: var(--color-muted-text); }',
    // the receipt and the ticket (paper: they keep their light look in both modes)
    '.ps-receipt { display: grid; gap: 10px; inline-size: min(100%, 340px); margin-inline: auto; padding: 22px 20px 26px; background: #fdfdfb; color: #1b1b1d; border-radius: 4px; box-shadow: 0 12px 30px -16px rgb(0 0 0 / 0.45); font-size: 14px; text-align: center; --color-muted-text: #5d5d63; --color-border: #d9d9d4; --color-on-surface: #1b1b1d; }',
    '.ps-rc-store { font: 700 18px var(--font-heading); }',
    '.ps-rc-title { font-weight: 700; }',
    '.ps-rc-meta, .ps-rc-pay { display: grid; gap: 2px; margin: 0; padding-block: 8px; border-block: 1px dashed #b9b9b2; }',
    '.ps-rc-meta div, .ps-rc-pay div { display: flex; justify-content: space-between; gap: 10px; }',
    '.ps-rc-meta dt, .ps-rc-meta dd, .ps-rc-pay dt, .ps-rc-pay dd { margin: 0; }',
    '.ps-rc-meta dd, .ps-rc-pay dd { font-family: var(--font-numerals); }',
    '.ps-rc-lines { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; text-align: start; }',
    '.ps-rc-lines li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; }',
    '.ps-rc-q { font-family: var(--font-numerals); }',
    '.ps-rc-amt { font-family: var(--font-numerals); }',
    '.ps-rc-note { display: block; padding-inline-start: 26px; font-size: 12px; color: #5d5d63; }',
    '.ps-receipt .ps-totals { padding: 6px 0 0; border-color: #b9b9b2; }',
    '.ps-receipt .ps-tot--due { font-size: 19px; }',
    '.ps-qr { display: grid; justify-items: center; gap: 4px; margin: 4px 0 0; }',
    '.ps-qr svg { inline-size: 96px; block-size: 96px; color: #111; }',
    '.ps-qr figcaption { font-size: 11px; color: #5d5d63; }',
    '.ps-rc-foot { margin: 0; font-weight: 600; }',
    '.ps-ticket { display: grid; gap: 4px; justify-items: center; }',
    '.ps-ticket-title { font-size: 15px; font-weight: 600; }',
    '.ps-ticket-big { font: 800 54px/1.05 var(--font-numerals); letter-spacing: 0.02em; }',
    '.ps-ticket-sub { font-size: 13px; color: #5d5d63; }',
    // the dialog, the toast, the attract screen, the idle timer
    '.ps-scrim { position: absolute; inset: 0; z-index: 60; background: rgb(0 0 0 / 0.42); animation: ps-fade var(--motion-duration-base) var(--motion-ease-enter); }',
    '.ps-modal { position: absolute; z-index: 61; inset-block-start: 50%; inset-inline-start: 50%; translate: -50% -50%; inline-size: min(92%, 520px); max-block-size: 88%; display: flex; flex-direction: column; border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-lg); animation: ps-rise var(--motion-duration-base) var(--motion-ease-enter); }',
    '.scene[dir="rtl"] .ps-modal { translate: 50% -50%; }',
    '.ps-modal--wide { inline-size: min(94%, 860px); }',
    '.ps-scrim.dv-still, .ps-modal.dv-still { animation: none; }',
    '.ps-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 14px 10px 20px; }',
    '.scene[dir="rtl"] .ps-modal-head { padding: 14px 20px 10px 14px; }',
    '.ps-modal-title { margin: 0; font: 700 21px/1.3 var(--font-heading); }',
    '.ps-modal-body { padding: 4px 20px 18px; overflow: auto; display: grid; gap: 14px; }',
    '.ps-modal-foot { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 10px; padding: 12px 20px 18px; border-block-start: 1px solid var(--color-border); }',
    '.ps-modal-foot .hw-btn { min-block-size: var(--ps-hit); }',
    '.ps-toast { position: absolute; z-index: 70; inset-block-end: 22px; inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 10px; max-inline-size: 90%; padding: 12px 16px; border-radius: var(--radius-md); background: var(--color-on-surface); color: var(--color-background); box-shadow: var(--shadow-lg); font-weight: 600; animation: ps-rise var(--motion-duration-base) var(--motion-ease-enter); }',
    '.scene[dir="rtl"] .ps-toast { translate: 50% 0; }',
    '.ps-toast.dv-still { animation: none; }',
    '.ps-toast-key { min-block-size: 40px; padding-inline: 12px; border: 0; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-background) 18%, transparent); font-weight: 700; }',
    '.ps-attract { position: absolute; inset: 0; z-index: 5; display: grid; place-content: center; justify-items: center; gap: 22px; padding: 40px; border: 0; background: radial-gradient(80% 60% at 50% 35%, color-mix(in srgb, var(--color-primary) 30%, var(--color-background)), var(--color-background)); text-align: center; }',
    '.ps-attract-art { position: relative; display: grid; place-items: center; inline-size: 260px; block-size: 260px; }',
    '.ps-attract-ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--color-primary) 50%, transparent); animation: ps-ring 3.2s var(--motion-ease-standard) infinite; }',
    '.ps-attract-ring--2 { animation-delay: 1.05s; }',
    '.ps-attract-ring--3 { animation-delay: 2.1s; }',
    '@keyframes ps-ring { from { scale: 0.45; opacity: 0.9; } to { scale: 1.15; opacity: 0; } }',
    '.ps-attract-title { max-inline-size: 16ch; font: 800 54px/1.15 var(--font-heading); }',
    '.ps-attract-sub { max-inline-size: 26ch; font-size: 24px; color: var(--color-muted-text); }',
    '.ps-attract-cta { display: inline-flex; align-items: center; gap: 12px; margin-block-start: 12px; padding: 18px 34px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: 24px; font-weight: 700; animation: ps-breathe 2.4s ease-in-out infinite; }',
    '.ps-attract-cta .ps-glyph { inline-size: 30px; block-size: 30px; }',
    '@keyframes ps-breathe { 50% { scale: 1.04; } }',
    '.ps-idle { display: grid; justify-items: center; gap: 14px; text-align: center; }',
    '.ps-idle-ring { --ps-left: 1; display: grid; place-items: center; inline-size: 120px; block-size: 120px; border-radius: 50%; background: conic-gradient(var(--color-primary) calc(var(--ps-left) * 1turn), color-mix(in srgb, var(--color-on-surface) 10%, transparent) 0); }',
    '.ps-idle-n { display: grid; place-items: center; inline-size: 96px; block-size: 96px; border-radius: 50%; background: var(--color-surface); font: 800 38px var(--font-numerals); }',
    '.ps-idle-body { margin: 0; max-inline-size: 32ch; color: var(--color-muted-text); }',
    '@keyframes ps-fade { from { opacity: 0; } }',
    '@keyframes ps-rise { from { opacity: 0; transform: translateY(12px); } }',
    '@media (prefers-reduced-motion: reduce) { .ps-scrim, .ps-modal, .ps-toast, .ps-attract-ring, .ps-attract-cta { animation: none; } .ps-attract-ring--2, .ps-attract-ring--3 { display: none; } }',
    // a narrow window: the order goes under the products
    '@container dv-screen (max-width: 760px) { .ps-screen:not(.ps-screen--kiosk) { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) minmax(0, 46%); font-size: 15px; } .ps-side { min-block-size: 0; border-inline-start: 0; border-block-start: 1px solid var(--color-border); } .ps-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ps-bar { padding-inline: 12px; } .ps-main { padding: 12px; } }',
    // The kiosk is upright and 720px wide on its stand: it keeps its size there and only steps down in a phone-wide
    // window, where the frame is gone.
    '@container dv-screen (max-width: 560px) { .ps-screen--kiosk { --ps-hit: 60px; font-size: 17px; } .ps-attract-title { font-size: 34px; } .ps-attract-sub { font-size: 18px; } .ps-attract-art { inline-size: 170px; block-size: 170px; } }'
  ].join('\n');

  H.posKit = { make: make, css: CSS, text: TEXT, GLYPHS: GLYPHS };
})(typeof self !== 'undefined' ? self : this);
