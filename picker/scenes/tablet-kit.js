/*
 * The tablet kit (catalog plan, phase 7, batch 1): one way to write a tablet app's screens, drawn in an iPad or an
 * Android tablet as the identity's app shell says (ios and unified: the iPad; android: the Android tablet), with the
 * phone app kit's blocks (ctx.app, scenes/app-kit.js) and what a big screen adds:
 *   - a sidebar instead of the phone's bottom bar (iPadOS's sidebar, Material's navigation drawer kept open), that
 *     folds away with its key;
 *   - columns: the sidebar, a list and the open item beside it (split view); on a narrow window (the app in Split
 *     View or Slide Over, or a phone-sized window) the columns fold: the sidebar slides over, and the list and the
 *     item take the screen in turn, with a back key;
 *   - popovers next to the key that opened them instead of bottom sheets, and a form sheet in the middle;
 *   - the pointer (rows and keys answer the hover) and the keyboard: shortcuts with ⌘ or Ctrl, and the panel that
 *     lists them (holding ⌘ on an iPad shows it; here the «Keyboard shortcuts» key or ⌘ /);
 *   - a floating toolbar (the pencil's tools in a notes app).
 * Browser: window.Hawiya.tabletKit. Load scenes/devices.js and scenes/app-kit.js first (loader.js, group «tablet»).
 * Not an example: a tablet example calls tabletKit.make(ctx) and puts tabletKit.css in its styles.
 *
 *   tk.frame({ screen, label, date })   the iPad or the Android tablet around the screen (ctx.ipad, ctx.androidTablet)
 *   tk.screen({ side, list, detail, sideOpen, show, cols, className, label })
 *                     the app's whole screen (the app kit's .ios-screen or .md-screen with its tonal colors): the
 *                     sidebar (side, a node from tk.sidebar), the list (list, a pane) and the item (detail, a pane).
 *                     sideOpen: the sidebar is shown (the default); show: 'list' | 'detail', the column a narrow
 *                     window shows; cols: 2 when there is no list column. Overlays (tk.popover, tk.sheet, tk.keys)
 *                     are appended to it by the example.
 *   tk.sidebar({ title, groups: [{ title, items: [{ id, label, icon, badge, k }] }], active, onPick, foot, onClose, k })
 *                     the navigation: a key per item (aria-current on the active one); the arrows move between them
 *   tk.pane({ title, sub, lead, actions: [{ label, icon, run, k, pressed, text }], body, k, foot, back, className,
 *             label, large })
 *                     a column: its bar (lead: nodes at its start, such as tk.sideKey; back: { label, run, k }, shown
 *                     only on a narrow window; the actions at its end) and its scrolling body (data-scroll k)
 *   tk.sideKey(open, onToggle, k)   the key that shows or hides the sidebar (aria-expanded); data-k k or
 *                     «tb-side-key» (the sidebar's own key is «tb-side-close»)
 *   tk.focus(k)       the focus on the key named k once the next drawing is on screen (call it from a handler)
 *   tk.rows(items, o) / tk.row({ title, sub, meta, lead, selected, unread, run, k, label })
 *                     a list of rows that answer the pointer; the selected row is marked (aria-current)
 *   tk.popover(content, { title, onClose, k, side: 'start' | 'end', top, inset, width, label })
 *                     a box beside the key that opened it, over a clear layer that closes it; Esc closes it; the focus
 *                     goes in and stays (Tab cycles) → [layer, box]
 *   tk.sheet(content, { title, onClose, onDone, done, cancel, k, label })   a form sheet in the middle → [dim, box]
 *   tk.keys(groups, { onClose, k })   the keyboard shortcuts panel: groups [{ title, items: [{ label, keys: ['⌘', 'N'] }] }]
 *   tk.onKeys(node, map)   ⌘ or Ctrl shortcuts on a node: map { 'mod+n': fn, 'mod+shift+z': fn, 'mod+/': fn };
 *                     a shortcut that runs is not passed on
 *   tk.toolbar(items, { label, k, side })   a floating bar of keys [{ label, icon, pressed, run, k, tone }] (role
 *                     toolbar; the arrows move between them)
 *   tk.glyph(name)    the kit's own glyphs (tabletKit.GLYPHS): sidebar, pencil, marker, eraser, lasso, keyboard, split,
 *                     undo, redo, more, inbox, flag, draft, send, archive, trash, reply, folder, note, book, calendar,
 *                     person, people, chart, clock, star, grid, list, plus, check, search, phone, shape, text, share, pin.
 *                     Wherever the kit takes an icon, it takes one of these names, a node, or an identity icon's meaning
 *   tk.mod            '⌘' on an iPad, 'Ctrl' on Android
 * The kit keeps nothing of its own in ctx.state: the example says what is open.
 *
 * Sample words in both preview languages (TEXT). Text-only DOM, logical properties, only the identity's CSS
 * variables, the app kit's and the ones this kit sets.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      side: 'الشريط الجانبي',
      showSide: 'أظهر الشريط الجانبي',
      hideSide: 'أخفِ الشريط الجانبي',
      back: 'رجوع',
      close: 'إغلاق',
      cancel: 'إلغاء',
      done: 'تم',
      keys: 'اختصارات لوحة المفاتيح',
      keysHint: 'اضغط {mod} / في أي وقت لعرض هذه القائمة.'
    },
    en: {
      side: 'Sidebar',
      showSide: 'Show the sidebar',
      hideSide: 'Hide the sidebar',
      back: 'Back',
      close: 'Close',
      cancel: 'Cancel',
      done: 'Done',
      keys: 'Keyboard shortcuts',
      keysHint: 'Press {mod} / at any time to show this list.'
    }
  };

  // 24 × 24, drawn with the stroke (Lucide-like shapes, written here).
  var GLYPHS = {
    sidebar: ['M4 5h16v14H4z', 'M9 5v14'],
    pencil: ['M4 20l4-1 11-11-3-3L5 16z', 'M14 7l3 3'],
    marker: ['M9 15l-4 5h5l2-2', 'M9 15l7-7 3 3-7 7z', 'M13 6l2-2 5 5-2 2'],
    eraser: ['M7 20h13', 'M4 15l9-9 6 6-7 7H8z', 'M9 10l6 6'],
    lasso: ['M5 11c0-3.3 3.1-6 7-6s7 2.7 7 6-3.1 6-7 6c-1.4 0-2.7-.3-3.8-.9', 'M8 16a2 2 0 1 0 0 4c1 0 1.5-1 1-2'],
    keyboard: ['M3 7h18v10H3z', 'M7 11h.01M11 11h.01M15 11h.01M8 14h8'],
    split: ['M4 5h16v14H4z', 'M12 5v14'],
    undo: ['M9 14l-5-5 5-5', 'M4 9h10a6 6 0 0 1 0 12h-3'],
    redo: ['M15 14l5-5-5-5', 'M20 9H10a6 6 0 0 0 0 12h3'],
    more: ['M6 12h.01M12 12h.01M18 12h.01'],
    inbox: ['M3 13l3-8h12l3 8v6H3z', 'M3 13h5l1 3h6l1-3h5'],
    flag: ['M5 21V4', 'M5 4h12l-2 4 2 4H5'],
    draft: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h7M9 17h5'],
    send: ['M4 12l16-8-6 16-3-7z', 'M11 13l9-9'],
    archive: ['M3 4h18v4H3z', 'M5 8v12h14V8', 'M10 12h4'],
    trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
    reply: ['M10 8L5 12l5 4', 'M5 12h9a5 5 0 0 1 5 5v1'],
    folder: ['M3 6h6l2 2h10v11H3z'],
    note: ['M5 3h14v18H5z', 'M9 8h6M9 12h6M9 16h4'],
    book: ['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z', 'M4 19V5', 'M9 7h6'],
    calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M9 3v4M15 3v4'],
    person: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
    people: [
      'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
      'M2 21a7 7 0 0 1 14 0',
      'M16 4a4 4 0 0 1 0 7',
      'M19 14a6 6 0 0 1 3 7'
    ],
    chart: ['M4 20h16', 'M7 16v-5M12 16V7M17 16v-8'],
    clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
    star: ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'],
    grid: ['M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
    list: ['M9 6h11M9 12h11M9 18h11', 'M4 6h.01M4 12h.01M4 18h.01'],
    plus: ['M12 5v14M5 12h14'],
    check: ['M5 12l5 5 9-10'],
    search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'],
    phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z'],
    shape: ['M4 20l6-12 6 12z', 'M14 4h6v6h-6z'],
    text: ['M5 5h14', 'M12 5v15', 'M9 20h6'],
    share: ['M12 15V3', 'M8 7l4-4 4 4', 'M5 12v8h14v-8'],
    pin: ['M9 4h6l-1 6 3 3H7l3-3z', 'M12 13v8']
  };
  var MIRROR = { sidebar: true, undo: true, redo: true, reply: true, send: true };

  function make(ctx) {
    var app = ctx.app;
    var P = app ? app.platform : 'ios';
    var md = app ? app.md : false;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var mod = P === 'android' ? 'Ctrl' : '⌘';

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
      var span = el('span', 'tb-glyph');
      span.setAttribute('aria-hidden', 'true');
      if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      (GLYPHS[name] || GLYPHS.more).forEach(function (d) {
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
    // An icon: a node, one of the kit's glyphs, or a meaning of the identity's icons (without their container).
    function iconOf(x) {
      if (x && typeof x === 'object') return x;
      if (x && GLYPHS[x]) return glyph(x);
      if (!x) return null;
      return typeof ctx.glyph === 'function' ? ctx.glyph(x) : ctx.icon(x);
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
        var r = box.getRootNode();
        var at = list.indexOf(r.activeElement);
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
    // The arrows move between the keys of a group (up and down, or along a bar).
    function arrows(box, selector, horizontal) {
      box.addEventListener('keydown', function (e) {
        var back = horizontal ? (ctx.lang === 'en' ? 'ArrowLeft' : 'ArrowRight') : 'ArrowUp';
        var fwd = horizontal ? (ctx.lang === 'en' ? 'ArrowRight' : 'ArrowLeft') : 'ArrowDown';
        if ([back, fwd, 'Home', 'End'].indexOf(e.key) === -1) return;
        var list = Array.prototype.slice.call(box.querySelectorAll(selector));
        var at = list.indexOf(box.getRootNode().activeElement);
        if (at === -1) return;
        e.preventDefault();
        var to = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : at + (e.key === fwd ? 1 : -1);
        to = Math.max(0, Math.min(list.length - 1, to));
        list[to].focus();
      });
    }

    var tk = { platform: P, md: md, mod: mod, text: T, glyph: glyph };
    var screenNode = null;
    var rootNode = null;

    // The focus on the key named k once the next drawing is on screen: call it from a handler, with or after the
    // ctx.set that redraws (a closed popover gives the focus back to the key that opened it).
    tk.focus = function (k) {
      var r = rootNode || (screenNode && screenNode.isConnected ? screenNode.getRootNode() : null);
      Promise.resolve().then(function () {
        var n = r && r.querySelector ? r.querySelector('[data-k="' + k + '"]') : null;
        if (n) n.focus({ preventScroll: true });
      });
    };

    tk.frame = function (o) {
      return P === 'android' ? ctx.androidTablet(o) : ctx.ipad(o);
    };

    tk.screen = function (o) {
      o = o || {};
      var s = app
        ? app.screen({ className: 'tb-screen' + (o.className ? ' ' + o.className : '') })
        : el('div', 'ios-screen tb-screen' + (o.className ? ' ' + o.className : ''));
      s.setAttribute('data-side', o.side && o.sideOpen !== false ? 'open' : 'closed');
      // Once on screen: the root it is drawn in, for tk.focus (the next drawing replaces this one in the same root).
      screenNode = s;
      Promise.resolve().then(function () {
        if (s.isConnected) rootNode = s.getRootNode();
      });
      s.setAttribute('data-show', o.show === 'detail' ? 'detail' : 'list');
      s.setAttribute('data-cols', o.list ? '3' : '2');
      if (o.label) s.setAttribute('aria-label', o.label);
      if (o.side) s.appendChild(o.side);
      if (o.list) {
        o.list.classList.add('tb-col--list');
        s.appendChild(o.list);
      }
      if (o.detail) {
        o.detail.classList.add('tb-col--detail');
        s.appendChild(o.detail);
      }
      if (o.side) peek(s, o.side, o.list || o.detail);
      return s;
    };

    // In a narrow window the sidebar is hidden whatever the example says, and slides over the columns from a key of
    // its own in the first column's bar (the drawing alone: a redraw hides it again). Its scrim, Esc and a choice
    // in it close it.
    function peek(s, side, first) {
      var start = first && first.querySelector('.tb-bar-start');
      if (!start) return;
      var b = button('tb-key tb-sidekey tb-peek', null, 'tb-side-peek');
      b.setAttribute('aria-label', T.showSide);
      b.setAttribute('aria-expanded', 'false');
      b.appendChild(glyph('sidebar'));
      var scrim = el('div', 'tb-side-scrim');
      scrim.setAttribute('aria-hidden', 'true');
      function show(on) {
        s.classList.toggle('tb-over', on);
        b.setAttribute('aria-expanded', String(on));
        if (on) {
          var n = side.querySelector('[aria-current]') || side.querySelector('button');
          if (n) n.focus({ preventScroll: true });
        } else b.focus({ preventScroll: true });
      }
      b.addEventListener('click', function () {
        show(!s.classList.contains('tb-over'));
      });
      scrim.addEventListener('click', function () {
        show(false);
      });
      side.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && s.classList.contains('tb-over')) {
          e.preventDefault();
          e.stopPropagation();
          show(false);
        }
      });
      start.insertBefore(b, start.firstChild);
      s.insertBefore(scrim, side);
    }

    tk.sideKey = function (open, onToggle, k) {
      var b = button('tb-key tb-sidekey', null, k || 'tb-side-key');
      b.setAttribute('aria-label', open ? T.hideSide : T.showSide);
      b.setAttribute('aria-expanded', String(!!open));
      b.appendChild(glyph('sidebar'));
      b.addEventListener('click', function () {
        if (typeof onToggle === 'function') onToggle(!open);
      });
      return b;
    };

    tk.sidebar = function (o) {
      o = o || {};
      var nav = key(el('nav', 'tb-side'), o.k);
      nav.setAttribute('aria-label', o.label || o.title || T.side);
      var head = el('div', 'tb-side-head');
      if (o.title) head.appendChild(el('h2', 'tb-side-title', o.title));
      if (o.onClose) head.appendChild(tk.sideKey(true, o.onClose, 'tb-side-close'));
      nav.appendChild(head);
      var scroll = el('div', 'tb-side-scroll');
      scroll.setAttribute('data-scroll', (o.k || 'tb-side') + '-scroll');
      (o.groups || []).forEach(function (g) {
        if (g.title) scroll.appendChild(el('p', 'tb-side-group', g.title));
        var ul = el('ul', 'tb-side-list');
        g.items.forEach(function (it) {
          var li = el('li');
          var b = button('tb-side-item', null, it.k || 'side-' + it.id);
          var on = it.id === o.active;
          if (on) b.setAttribute('aria-current', 'page');
          var ic = iconOf(it.icon);
          if (ic) {
            var lead = el('span', 'tb-side-icon');
            lead.appendChild(ic);
            b.appendChild(lead);
          }
          b.appendChild(el('span', 'tb-side-label', it.label));
          if (it.badge) {
            var badge = el('span', 'tb-side-badge', typeof it.badge === 'object' ? it.badge.text : String(it.badge));
            if (typeof it.badge === 'object' && it.badge.label) badge.setAttribute('aria-label', it.badge.label);
            b.appendChild(badge);
          }
          b.addEventListener('click', function () {
            if (typeof o.onPick === 'function') o.onPick(it.id);
          });
          li.appendChild(b);
          ul.appendChild(li);
        });
        scroll.appendChild(ul);
      });
      nav.appendChild(scroll);
      if (o.foot) {
        var foot = el('div', 'tb-side-foot');
        append(foot, o.foot);
        nav.appendChild(foot);
      }
      arrows(nav, '.tb-side-item', false);
      return nav;
    };

    tk.pane = function (o) {
      o = o || {};
      var sec = el('section', 'tb-col' + (o.className ? ' ' + o.className : ''));
      if (o.label || o.title) sec.setAttribute('aria-label', o.label || o.title);
      var bar = el('header', 'tb-bar' + (o.large ? ' tb-bar--large' : ''));
      var start = el('div', 'tb-bar-start');
      if (o.back) {
        var b = button('tb-key tb-back', null, o.back.k || 'tb-back');
        b.setAttribute('aria-label', o.back.label || T.back);
        b.appendChild(backGlyph());
        b.addEventListener('click', function () {
          o.back.run();
        });
        start.appendChild(b);
      }
      append(start, o.lead || []);
      bar.appendChild(start);
      var titles = el('div', 'tb-bar-titles');
      if (o.title) titles.appendChild(el('h2', 'tb-bar-title', o.title));
      if (o.sub) titles.appendChild(el('p', 'tb-bar-sub', o.sub));
      bar.appendChild(titles);
      var end = el('div', 'tb-bar-end');
      (o.actions || []).forEach(function (a) {
        end.appendChild(action(a));
      });
      bar.appendChild(end);
      sec.appendChild(bar);
      var body = el('div', 'tb-scroll');
      body.setAttribute('data-scroll', o.k || 'tb-scroll');
      append(body, o.body || []);
      sec.appendChild(body);
      if (o.foot) {
        var foot = el('div', 'tb-foot');
        append(foot, o.foot);
        sec.appendChild(foot);
      }
      return sec;
    };
    function backGlyph() {
      var g = el('span', 'tb-glyph');
      g.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M15 18l-6-6 6-6');
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
      g.appendChild(svg);
      g.setAttribute('data-mirror', 'true');
      return g;
    }
    // A key in a bar: an icon with its name for a screen reader (and as a tooltip), or a word (a.text).
    function action(a) {
      var b = button('tb-key' + (a.text ? ' tb-key--text' : '') + (a.tone ? ' tb-key--' + a.tone : ''), null, a.k);
      var ic = a.text ? null : iconOf(a.icon);
      if (a.swatch && !ic) {
        // A color key: the color is the face; the name is for a screen reader and the tooltip.
        b.setAttribute('aria-label', a.label);
        b.title = a.label;
      } else if (ic) {
        b.appendChild(ic);
        b.setAttribute('aria-label', a.label);
        b.title = a.label + (a.keys ? ' (' + a.keys + ')' : '');
      } else b.textContent = a.label;
      if (a.pressed != null) b.setAttribute('aria-pressed', String(!!a.pressed));
      if (a.expanded != null) b.setAttribute('aria-expanded', String(!!a.expanded));
      if (a.disabled) b.disabled = true;
      if (typeof a.run === 'function')
        b.addEventListener('click', function (e) {
          a.run(e);
        });
      return b;
    }
    tk.action = action;

    tk.row = function (o) {
      var b = button('tb-row' + (o.unread ? ' tb-row--unread' : ''), null, o.k);
      if (o.selected) b.setAttribute('aria-current', 'true');
      if (o.label) b.setAttribute('aria-label', o.label);
      if (o.lead) {
        var lead = el('span', 'tb-row-lead');
        append(lead, o.lead);
        b.appendChild(lead);
      }
      var main = el('span', 'tb-row-main');
      var top = el('span', 'tb-row-top');
      top.appendChild(el('span', 'tb-row-title', o.title));
      if (o.meta != null) {
        var meta = el('span', 'tb-row-meta');
        append(meta, typeof o.meta === 'object' ? o.meta : document.createTextNode(String(o.meta)));
        top.appendChild(meta);
      }
      main.appendChild(top);
      if (o.sub) main.appendChild(el('span', 'tb-row-sub', o.sub));
      b.appendChild(main);
      if (typeof o.run === 'function')
        b.addEventListener('click', function (e) {
          o.run(e);
        });
      return b;
    };
    tk.rows = function (items, o) {
      o = o || {};
      var ul = el('ul', 'tb-rows' + (o.className ? ' ' + o.className : ''));
      if (o.label) ul.setAttribute('aria-label', o.label);
      items.forEach(function (it) {
        var li = el('li');
        li.appendChild(it.nodeType ? it : tk.row(it));
        ul.appendChild(li);
      });
      arrows(ul, '.tb-row', false);
      return ul;
    };

    tk.popover = function (content, o) {
      o = o || {};
      var layer = el('div', 'tb-scrim tb-scrim--clear');
      layer.setAttribute('aria-hidden', 'true');
      layer.addEventListener('click', function () {
        if (typeof o.onClose === 'function') o.onClose();
      });
      var box = key(el('div', 'tb-pop' + (md ? ' tb-pop--md' : '')), o.k);
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', o.label || o.title || '');
      box.style.insetBlockStart = (o.top != null ? o.top : 64) + 'px';
      if (o.side === 'start') box.style.insetInlineStart = (o.inset != null ? o.inset : 16) + 'px';
      else box.style.insetInlineEnd = (o.inset != null ? o.inset : 16) + 'px';
      if (o.width) box.style.inlineSize = o.width + 'px';
      box.setAttribute('data-side', o.side === 'start' ? 'start' : 'end');
      if (o.title) {
        var head = el('div', 'tb-pop-head');
        head.appendChild(el('h3', 'tb-pop-title', o.title));
        box.appendChild(head);
      }
      append(box, content);
      modal(box, o.onClose);
      return [layer, box];
    };

    tk.sheet = function (content, o) {
      o = o || {};
      var dim = el('div', 'tb-scrim');
      dim.setAttribute('aria-hidden', 'true');
      var box = key(el('div', 'tb-sheet' + (md ? ' tb-sheet--md' : '')), o.k);
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', o.label || o.title || '');
      var head = el('div', 'tb-sheet-head');
      var cancel = button('tb-key tb-key--text', o.cancel || T.cancel, (o.k || 'tb-sheet') + '-cancel');
      cancel.addEventListener('click', function () {
        if (typeof o.onClose === 'function') o.onClose();
      });
      head.appendChild(cancel);
      head.appendChild(el('h3', 'tb-sheet-title', o.title || ''));
      if (o.onDone) {
        var done = button('tb-key tb-key--text tb-key--strong', o.done || T.done, (o.k || 'tb-sheet') + '-done');
        done.addEventListener('click', function () {
          o.onDone();
        });
        head.appendChild(done);
      } else head.appendChild(el('span', 'tb-sheet-gap'));
      box.appendChild(head);
      var body = el('div', 'tb-sheet-body');
      append(body, content);
      box.appendChild(body);
      modal(box, o.onClose);
      return [dim, box];
    };

    tk.keys = function (groups, o) {
      o = o || {};
      var layer = el('div', 'tb-scrim tb-scrim--clear');
      layer.setAttribute('aria-hidden', 'true');
      layer.addEventListener('click', function () {
        if (typeof o.onClose === 'function') o.onClose();
      });
      var box = key(el('div', 'tb-keys'), o.k || 'tb-keys');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', T.keys);
      var head = el('div', 'tb-keys-head');
      head.appendChild(el('h3', 'tb-keys-title', T.keys));
      var x = button('tb-key', null, (o.k || 'tb-keys') + '-close');
      x.setAttribute('aria-label', T.close);
      x.appendChild(closeGlyph());
      x.addEventListener('click', function () {
        if (typeof o.onClose === 'function') o.onClose();
      });
      head.appendChild(x);
      box.appendChild(head);
      var cols = el('div', 'tb-keys-cols');
      groups.forEach(function (g) {
        var sec = el('section', 'tb-keys-group');
        sec.appendChild(el('h4', 'tb-keys-group-title', g.title));
        var dl = el('dl', 'tb-keys-list');
        g.items.forEach(function (it) {
          var row = el('div', 'tb-keys-row');
          row.appendChild(el('dt', null, it.label));
          var dd = el('dd');
          var combo = el('span', 'tb-combo');
          combo.setAttribute('dir', 'ltr');
          it.keys.forEach(function (kk) {
            combo.appendChild(el('kbd', null, kk));
          });
          dd.appendChild(combo);
          row.appendChild(dd);
          dl.appendChild(row);
        });
        sec.appendChild(dl);
        cols.appendChild(sec);
      });
      box.appendChild(cols);
      box.appendChild(el('p', 'tb-keys-hint', fill(T.keysHint, { mod: mod })));
      modal(box, o.onClose);
      return [layer, box];
    };
    function closeGlyph() {
      var g = el('span', 'tb-glyph');
      g.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M6 6l12 12M18 6L6 18');
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round');
      svg.appendChild(p);
      g.appendChild(svg);
      return g;
    }

    tk.onKeys = function (node, map) {
      node.addEventListener('keydown', function (e) {
        if (e.defaultPrevented || !(e.metaKey || e.ctrlKey) || e.altKey) return;
        var name = 'mod+' + (e.shiftKey ? 'shift+' : '') + String(e.key).toLowerCase();
        var fn = map[name];
        if (typeof fn !== 'function') return;
        e.preventDefault();
        e.stopPropagation();
        fn(e);
      });
    };

    tk.toolbar = function (items, o) {
      o = o || {};
      var bar = key(el('div', 'tb-tools' + (o.className ? ' ' + o.className : '')), o.k);
      bar.setAttribute('role', 'toolbar');
      if (o.label) bar.setAttribute('aria-label', o.label);
      items.forEach(function (it) {
        if (it === '-') {
          bar.appendChild(el('span', 'tb-tools-gap'));
          return;
        }
        var b = action(it);
        b.classList.add('tb-tool');
        if (it.swatch) {
          b.classList.add('tb-tool--swatch');
          b.style.setProperty('--tb-swatch', it.swatch);
        }
        bar.appendChild(b);
      });
      arrows(bar, '.tb-tool', true);
      return bar;
    };

    return tk;
  }

  var CSS = [
    // The screen: columns side by side (the sidebar, the list, the item), under the status bar.
    '.tb-screen { display: grid; grid-template-columns: var(--tb-side-w, 300px) var(--tb-list-w, 360px) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); padding-block: var(--dv-top) var(--dv-bottom); }',
    '.tb-screen[data-cols="2"] { grid-template-columns: var(--tb-side-w, 300px) minmax(0, 1fr); }',
    '.tb-screen[data-side="closed"] { grid-template-columns: 0 var(--tb-list-w, 360px) minmax(0, 1fr); }',
    '.tb-screen[data-side="closed"][data-cols="2"] { grid-template-columns: 0 minmax(0, 1fr); }',
    '.tb-screen[data-side="closed"] .tb-side { visibility: hidden; }',
    '.tb-screen :where(h2, h3, h4, p, ul, ol, dl, dd) { margin: 0; }',
    '.tb-screen :where(ul, ol) { padding: 0; list-style: none; }',
    // The sidebar: iPadOS's (a tinted column, rounded keys, the current one filled) or Material's drawer.
    '.tb-side { display: flex; flex-direction: column; min-block-size: 0; overflow: hidden; background: color-mix(in srgb, var(--color-surface) 82%, var(--color-background)); border-inline-end: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.md-screen .tb-side { background: var(--md-s1, var(--color-surface)); border-inline-end: 0; }',
    '.tb-side-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-block-size: 56px; padding: 8px 12px 4px 20px; }',
    '.tb-side-title { font: 700 28px/1.15 var(--font-heading); letter-spacing: -0.01em; }',
    '.md-screen .tb-side-title { font-size: 22px; font-weight: 600; }',
    '.tb-side-scroll { flex: 1; min-block-size: 0; overflow-y: auto; padding: 4px 12px 16px; scrollbar-width: thin; }',
    '.tb-side-group { margin: 14px 10px 4px; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.tb-side-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; }',
    '.tb-side-item { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 44px; padding: 6px 12px; border: 0; border-radius: var(--radius-md, 10px); background: transparent; text-align: start; font-size: 17px; color: var(--color-on-surface); }',
    '.md-screen .tb-side-item { min-block-size: 56px; padding-inline: 16px 24px; border-radius: 28px; font-size: 15px; font-weight: 500; color: var(--md-on-sv, var(--color-muted-text)); }',
    '.tb-side-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tb-side-item[aria-current] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.md-screen .tb-side-item[aria-current] { background: var(--md-sc, var(--color-primary)); color: var(--md-on-sc, var(--color-on-primary)); font-weight: 700; }',
    '.tb-side-icon { display: inline-grid; place-items: center; inline-size: 26px; color: var(--color-primary); }',
    '.tb-side-item[aria-current] .tb-side-icon { color: inherit; }',
    '.md-screen .tb-side-icon { color: inherit; }',
    '.tb-side-icon :where(svg, .tb-glyph, .hw-icon) { inline-size: 22px; block-size: 22px; }',
    '.tb-side-label { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tb-side-badge { min-inline-size: 22px; padding: 1px 7px; border-radius: 11px; font: 600 13px/20px var(--font-numerals); text-align: center; color: var(--color-muted-text); }',
    '.tb-side-item[aria-current] .tb-side-badge { color: inherit; }',
    '.tb-side-foot { padding: 10px 12px calc(10px + var(--dv-bottom, 0px)); border-block-start: 1px solid color-mix(in srgb, var(--color-border) 50%, transparent); }',
    // A column: its bar and its body.
    '.tb-col { display: flex; flex-direction: column; min-inline-size: 0; min-block-size: 0; background: var(--color-background); }',
    '.tb-col--list { border-inline-end: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.md-screen .tb-col--list { background: var(--md-s1, var(--color-background)); border-inline-end: 0; }',
    '.tb-bar { display: flex; align-items: center; gap: 8px; min-block-size: 56px; padding: 6px 14px; }',
    '.tb-bar-start, .tb-bar-end { display: flex; align-items: center; gap: 4px; flex: none; }',
    '.tb-bar-titles { flex: 1; min-inline-size: 0; }',
    '.tb-bar-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 600 17px/1.25 var(--font-heading); }',
    '.tb-bar--large .tb-bar-title { font-size: 26px; font-weight: 700; }',
    '.md-screen .tb-bar-title { font-size: 20px; font-weight: 500; }',
    '.tb-bar-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--color-muted-text); }',
    '.tb-scroll { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }',
    '.tb-foot { padding: 10px 14px; border-block-start: 1px solid color-mix(in srgb, var(--color-border) 50%, transparent); }',
    // Keys: round icon keys that answer the pointer (iPadOS's hover lift; Material's state layer).
    '.tb-key { display: inline-grid; place-items: center; min-inline-size: 40px; block-size: 40px; padding: 0 8px; border: 0; border-radius: 20px; background: transparent; color: var(--color-primary); font-size: 16px; }',
    '.md-screen .tb-key { color: var(--md-on-sv, var(--color-on-surface)); }',
    '.tb-key:hover { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.tb-key:disabled { opacity: 0.4; cursor: default; }',
    '.tb-key[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 16%, transparent); color: var(--color-accent-text); }',
    '.tb-key--text { padding-inline: 12px; font-weight: 500; }',
    '.tb-key--strong { font-weight: 700; }',
    '.tb-key--danger { color: var(--color-danger); }',
    '.tb-key--filled { background: var(--color-primary); color: var(--color-on-primary); padding-inline: 16px; font-weight: 600; }',
    '.tb-key--filled:hover { background: color-mix(in srgb, var(--color-primary) 88%, var(--color-on-surface)); }',
    '.tb-glyph { display: inline-grid; inline-size: 22px; block-size: 22px; }',
    '.tb-glyph svg { inline-size: 100%; block-size: 100%; }',
    '[dir="rtl"] .tb-glyph[data-mirror] svg, .scene[dir="rtl"] .tb-glyph[data-mirror] svg { transform: scaleX(-1); }',
    '.tb-key :where(.hw-icon, svg) { inline-size: 22px; block-size: 22px; }',
    '.tb-back, .tb-peek, .tb-side-scrim { display: none; }',
    // Rows in a list: they answer the pointer; the selected one is filled.
    '.tb-rows { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; padding: 4px 10px 14px; }',
    '.tb-row { display: flex; align-items: flex-start; gap: 12px; inline-size: 100%; padding: 11px 12px; border: 0; border-radius: var(--radius-md, 10px); background: transparent; text-align: start; color: var(--color-on-surface); }',
    '.tb-row:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tb-row[aria-current] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.md-screen .tb-row[aria-current] { background: var(--md-sc, var(--color-primary)); color: var(--md-on-sc, var(--color-on-primary)); }',
    '.tb-row-lead { flex: none; display: inline-grid; place-items: center; }',
    '.tb-row-main { flex: 1; min-inline-size: 0; display: grid; gap: 3px; }',
    '.tb-row-top { display: flex; align-items: baseline; gap: 8px; }',
    '.tb-row-title { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }',
    '.tb-row-meta { flex: none; font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.tb-row-sub { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 14px; line-height: 1.4; color: var(--color-muted-text); }',
    '.tb-row[aria-current] :where(.tb-row-meta, .tb-row-sub) { color: inherit; opacity: 0.85; }',
    '.tb-row--unread .tb-row-title::before { content: ""; display: inline-block; inline-size: 8px; block-size: 8px; margin-inline-end: 6px; border-radius: 50%; background: var(--color-primary); vertical-align: middle; }',
    '.tb-row--unread[aria-current] .tb-row-title::before { background: currentColor; }',
    // Overlays: a clear or dim layer, a popover beside its key, a form sheet in the middle, the shortcuts panel.
    '.tb-scrim { position: absolute; z-index: 70; inset: 0; background: rgb(0 0 0 / 0.28); animation: tb-fade 0.2s ease-out; }',
    '.tb-scrim--clear { background: transparent; }',
    '.tb-pop { position: absolute; z-index: 71; inline-size: 320px; max-block-size: calc(100% - 120px); overflow-y: auto; padding: 8px 0; border-radius: 16px; background: color-mix(in srgb, var(--color-background) 92%, var(--color-surface)); color: var(--color-on-surface); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent), 0 18px 48px -12px rgb(0 0 0 / 0.35); animation: tb-pop 0.22s cubic-bezier(0.3, 0.7, 0.2, 1); transform-origin: top right; }',
    '.tb-pop[data-side="start"] { transform-origin: top left; }',
    '.tb-pop--md { border-radius: 12px; background: var(--md-s2, var(--color-surface)); }',
    '.tb-pop-head { padding: 8px 16px 6px; }',
    '.tb-pop-title { font: 600 15px/1.3 var(--font-heading); color: var(--color-muted-text); }',
    '.tb-sheet { position: absolute; z-index: 71; inset-block-start: 50%; inset-inline-start: 50%; translate: -50% -50%; display: flex; flex-direction: column; inline-size: min(560px, calc(100% - 48px)); max-block-size: calc(100% - 80px); border-radius: 22px; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 30px 80px -20px rgb(0 0 0 / 0.45); animation: tb-rise 0.3s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '.scene[dir="rtl"] .tb-sheet, [dir="rtl"] .tb-sheet { translate: 50% -50%; }',
    '.tb-sheet--md { border-radius: 28px; background: var(--md-s3, var(--color-surface)); }',
    '.tb-sheet-head { display: grid; grid-template-columns: minmax(80px, auto) minmax(0, 1fr) minmax(80px, auto); align-items: center; gap: 8px; padding: 10px 10px; border-block-end: 1px solid color-mix(in srgb, var(--color-border) 50%, transparent); }',
    '.tb-sheet-head > :last-child { justify-self: end; }',
    '.tb-sheet-title { text-align: center; font: 600 17px/1.3 var(--font-heading); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tb-sheet-body { overflow-y: auto; padding: 18px 22px 22px; }',
    '.tb-keys { position: absolute; z-index: 71; inset-block-start: 50%; inset-inline-start: 50%; translate: -50% -50%; inline-size: min(760px, calc(100% - 48px)); max-block-size: calc(100% - 80px); overflow-y: auto; padding: 18px 24px 16px; border-radius: 22px; background: color-mix(in srgb, var(--color-background) 94%, var(--color-surface)); color: var(--color-on-surface); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent), 0 30px 80px -20px rgb(0 0 0 / 0.45); animation: tb-rise 0.25s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '.scene[dir="rtl"] .tb-keys, [dir="rtl"] .tb-keys { translate: 50% -50%; }',
    '.tb-keys-head { display: flex; align-items: center; justify-content: space-between; margin-block-end: 10px; }',
    '.tb-keys-title { font: 700 20px/1.3 var(--font-heading); }',
    '.tb-keys-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px 28px; }',
    '.tb-keys-group-title { margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.tb-keys-list { display: grid; gap: 6px; margin: 0; }',
    '.tb-keys-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 15px; }',
    '.tb-keys-row dd { margin: 0; }',
    '.tb-combo { display: inline-flex; gap: 3px; }',
    '.tb-combo kbd { min-inline-size: 24px; padding: 1px 6px; border-radius: 6px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font: 600 13px/22px var(--font-numerals); text-align: center; }',
    '.tb-keys-hint { margin-block-start: 14px; font-size: 13px; color: var(--color-muted-text); }',
    // The floating toolbar (the pencil's tools).
    '.tb-tools { position: absolute; z-index: 40; inset-block-end: calc(var(--dv-bottom, 0px) + 18px); inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 4px; padding: 6px 8px; border-radius: 26px; background: color-mix(in srgb, var(--color-background) 88%, var(--color-surface)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent), 0 14px 36px -10px rgb(0 0 0 / 0.3); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); }',
    '.scene[dir="rtl"] .tb-tools, [dir="rtl"] .tb-tools { translate: 50% 0; }',
    '.tb-tools-gap { inline-size: 1px; block-size: 24px; margin-inline: 4px; background: color-mix(in srgb, var(--color-border) 80%, transparent); }',
    '.tb-tool--swatch::before { content: ""; inline-size: 18px; block-size: 18px; border-radius: 50%; background: var(--tb-swatch); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 20%, transparent); }',
    '.tb-tool--swatch[aria-pressed="true"]::before { box-shadow: 0 0 0 2px var(--color-background), 0 0 0 4px var(--tb-swatch); }',
    '@keyframes tb-fade { from { opacity: 0; } }',
    '@keyframes tb-pop { from { opacity: 0; transform: scale(0.92); } }',
    '@keyframes tb-rise { from { opacity: 0; margin-block-start: 24px; } }',
    '.dv-still, .dv-still.tb-pop, .dv-still.tb-sheet, .dv-still.tb-keys, .dv-still.tb-scrim { animation: none; }',
    '@media (prefers-reduced-motion: reduce) { .tb-scrim, .tb-pop, .tb-sheet, .tb-keys { animation: none; } }',
    // A middle-sized window (the app in Split View, or an iPad held upright): the sidebar slides over the columns.
    '@container dv-screen (max-width: 1000px) { .tb-screen, .tb-screen[data-side="closed"] { grid-template-columns: var(--tb-list-w, 320px) minmax(0, 1fr); } .tb-screen[data-cols="2"], .tb-screen[data-side="closed"][data-cols="2"] { grid-template-columns: minmax(0, 1fr); } .tb-side { display: none; position: absolute; z-index: 60; inset-block: var(--dv-top) 0; inset-inline-start: 0; inline-size: 300px; visibility: visible; box-shadow: 20px 0 50px -20px rgb(0 0 0 / 0.35); } .tb-screen.tb-over .tb-side { display: flex; } .tb-screen.tb-over .tb-side-scrim { display: block; position: absolute; z-index: 59; inset: 0; background: rgb(0 0 0 / 0.28); } .tb-peek { display: inline-grid; } .tb-bar .tb-sidekey:not(.tb-peek), .tb-side-head .tb-sidekey { display: none; } }',
    // A narrow window (Slide Over, or a phone-sized window with no frame): one column at a time, with a back key.
    '@container dv-screen (max-width: 640px) { .tb-screen, .tb-screen[data-side="closed"], .tb-screen[data-cols="2"] { grid-template-columns: minmax(0, 1fr); } .tb-screen[data-cols="3"][data-show="list"] > .tb-col--detail, .tb-screen[data-cols="3"][data-show="detail"] > .tb-col--list { display: none; } .tb-screen[data-cols="3"] .tb-col--detail .tb-back { display: inline-grid; } .tb-side { inline-size: min(300px, 86%); } .tb-tools { inset-block-end: 12px; } }'
  ].join('\n');

  H.tabletKit = { make: make, css: CSS, text: TEXT, GLYPHS: Object.keys(GLYPHS) };
})(typeof self !== 'undefined' ? self : this);
