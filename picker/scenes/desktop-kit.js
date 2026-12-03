/*
 * The desktop app kit (add-ons batch 7, «تطبيقات الويب والكمبيوتر», part B1): a computer app written once and drawn
 * as the identity's desktop app shell says: on a Mac (the Mac frame of scenes/devices.js, today's), on Windows 11
 * (devices.js's Windows frame, drawn in CSS only, no Microsoft logo or picture), or neutral (the identity's own window
 * in the Mac frame, the window keys at the end of its title bar). Browser: window.Hawiya.deskKit. Not an example:
 * preview.js gives every scene ctx.desk = deskKit.make(ctx, parts) and puts deskKit.css with the device frames'
 * styles. The panel draws its samples with the same functions.
 *
 * What the identity says (preview.js, desktopOf; DEFAULT below for an identity made before the element):
 *   desk.parts  { platform: macos | windows | neutral, window: unified | titled | frameless,
 *                 sidebar: translucent | solid | none, toolbar: icons | labels, statusbar: on | off, tabs: on | off,
 *                 density: comfortable | compact, tray: none | menubar, badge: on | off, notify: banner | none, present }
 *
 * The functions (the kit's own keys and state start with «dk»; the frames' with «dv»):
 *   desk.frame(o)      the whole desktop: o: { app, glyph, version, window (a node from desk.window, or its options),
 *                      menus: [{ label, items }] (the app's menus: on a Mac in the menu bar, on Windows inside the
 *                      window, the first one gaining Settings and Exit; a Help menu is added with «Check for
 *                      updates…», and on Windows «About»), dock: [...] (the Mac's dock / the Windows taskbar; the
 *                      app's own icon is added, with o.badge on it when the shell shows badges),
 *                      prefs: { body: function → node } (the settings window, ⌘, or Ctrl+,),
 *                      update: { version, notes: [text] } (the update window), tray: { label, glyph, body: function →
 *                      node } (a small window from the menu bar on a Mac, the notification area on Windows, when
 *                      the shell has one), badge: n, windows: [{ id, title, glyph, body: function → node }] (more
 *                      windows the scene opens with desk.open(id)) }.
 *                      Windows over windows: a click (or the focus) in one brings it to the front, and so does ⌘`
 *                      (Ctrl+`) in turn; Esc, ⌘W or the close key closes the ones the kit opened (settings, about,
 *                      update, the scene's).
 *   desk.window(o)     the app's main window: o: { title, glyph, toolbar (desk.toolbar), tabs (desk.tabs), sidebar
 *                      (desk.sidebar), body (a node), statusbar (desk.statusbar) } (its menus are the frame's).
 *                      unified: the toolbar in the title bar; titled: the title in the bar, the toolbar under it;
 *                      frameless: the content runs to the top, the window keys over it.
 *   desk.toolbar(items, o)   [{ id, label, icon (the identity's icon) or glyph (the frames'), run, pressed, end }]:
 *                      icons only (the name in a tip and for assistive technology) or icons with their names.
 *   desk.sidebar(o)    { label, groups: [{ title, items: [{ id, label, icon, count }] }], active, onPick(id) }:
 *                      translucent (the platform's material) or solid (the identity's surface); none → null.
 *   desk.statusbar(items)   texts or nodes along the window's foot (statusbar off → null)
 *   desk.tabs(o)       { label, items: [{ id, label }], active, onPick(id), onNew() } (tabs off → null); the arrow
 *                      keys move between the tabs.
 *   desk.contextMenu(node, o)   a right click (or Shift+F10, or the menu key) on node opens a menu there:
 *                      o: { k, label, items: [{ label, keys, run, disabled } | '-'] }; the arrows choose, Esc closes
 *                      and gives the focus back.
 *   desk.open(id), desk.close(id), desk.isOpen(id)   the kit's windows: 'prefs', 'about', 'update', or the scene's.
 *   desk.about(), desk.prefs(), desk.checkUpdate()   open them (on a Mac, «About» is the Mac frame's own panel).
 *                      The update: «تحديث متاح» with what is new, then the download's progress, then «أعد التشغيل»,
 *                      after which the app says it was updated (a notification).
 *   desk.notify({ title, body })   a notification: a banner at the top end on a Mac, a toast over the taskbar on
 *                      Windows; it goes after a few seconds or with its close key. notify none → nothing (false).
 *   desk.keys(k)       a shortcut in the platform's words: ⌘S on a Mac, Ctrl+S on Windows. desk.mod: ⌘ or Ctrl.
 *
 * For an example that draws its own window content (part B2: desktop, calendar, music, files, photos):
 *   desk.window({ bar, title, glyph, sidebar, body, tabs, statusbar, k })   o.bar is the scene's own toolbar row: on
 *                      a Mac the title bar (unified, today's look) or a band under the title (titled); on Windows and
 *                      in the neutral look the command bar under the window's menus (class dk-cmdbar).
 *   desk.frame(o)      also takes: o.settings (the scene's own settings, a function, when it has no o.prefs); o.help
 *                      (the index of the scene's own Help menu in o.menus: the kit's items go at its end, «Check for
 *                      updates…» only with o.update, and no About: the scene's own calls desk.about()); a dock that
 *                      marks the app's own icon (open: true) is kept as given (the badge goes on that icon; Windows
 *                      leaves the trash out). On Windows the menus' keys are said the Windows way (desk.keyText).
 *   desk.menuBase      the key number of the scene's first menu (dv-menu-N): 2 on a Mac (after the system's and the
 *                      app's menus), 0 on Windows (the window's own menu bar).
 *   desk.keyText(s)    a shortcut written the Mac way (⇧⌘N) in the platform's words (Ctrl+Shift+N on Windows).
 *   desk.controls(o)   the window keys of a window the scene draws itself: { k, label, onClose }: the Mac's lights
 *                      (close works) or the Windows close key (put it at the end of the window's bar).
 *   desk.labels(node, selector)   with toolbar «labels», each icon key there gets its name beside the icon.
 *   desk.text          the kit's words in the preview language.
 *
 * DOM by createElement and textContent only; logical properties only; the colors are the identity's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});

  // An identity made before the element: the default template's parts (deskshell-mac, «ماك أصلي»).
  var DEFAULT = {
    platform: 'macos',
    window: 'unified',
    sidebar: 'translucent',
    toolbar: 'icons',
    statusbar: 'on',
    tabs: 'on',
    density: 'comfortable',
    tray: 'none',
    badge: 'off',
    notify: 'banner'
  };

  var TEXT = {
    ar: {
      file: 'ملف',
      help: 'مساعدة',
      settings: 'الإعدادات…',
      settingsTitle: 'الإعدادات',
      about: 'حول {app}',
      version: 'الإصدار {v}',
      rights: 'جميع الحقوق محفوظة.',
      check: 'البحث عن تحديثات…',
      exit: 'خروج',
      ok: 'حسنًا',
      later: 'لاحقًا',
      update: {
        title: 'تحديث متاح',
        body: 'الإصدار {v} من {app} متاح، ولديك الإصدار {old}.',
        news: 'ما الجديد',
        get: 'نزّل التحديث',
        loading: 'جارٍ تنزيل التحديث…',
        ready: 'التحديث جاهز. أعد تشغيل {app} لإكماله.',
        restart: 'أعد التشغيل',
        done: 'حُدّث {app} إلى الإصدار {v}',
        latest: 'لديك أحدث إصدار من {app}.'
      },
      tray: 'نافذة {app} السريعة',
      notify: { label: 'الإشعارات', close: 'أغلق الإشعار', now: 'الآن' },
      tabs: 'الألسنة',
      newTab: 'لسان جديد',
      toolbar: 'شريط الأدوات',
      side: 'التنقل'
    },
    en: {
      file: 'File',
      help: 'Help',
      settings: 'Settings…',
      settingsTitle: 'Settings',
      about: 'About {app}',
      version: 'Version {v}',
      rights: 'All rights reserved.',
      check: 'Check for updates…',
      exit: 'Exit',
      ok: 'OK',
      later: 'Later',
      update: {
        title: 'Update available',
        body: '{app} {v} is available; you have version {old}.',
        news: "What's new",
        get: 'Download the update',
        loading: 'Downloading the update…',
        ready: 'The update is ready. Restart {app} to finish.',
        restart: 'Restart',
        done: '{app} was updated to version {v}',
        latest: 'You have the latest version of {app}.'
      },
      tray: '{app} quick window',
      notify: { label: 'Notifications', close: 'Close the notification', now: 'now' },
      tabs: 'Tabs',
      newTab: 'New tab',
      toolbar: 'Toolbar',
      side: 'Navigation'
    }
  };

  var NOTE_MS = 6000;
  var STEP_MS = 350;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function key(node, k) {
    if (k) node.setAttribute('data-k', k);
    return node;
  }
  function button(cls, k, text) {
    var b = key(el('button', cls, text), k);
    b.type = 'button';
    return b;
  }
  function fill(s, values) {
    return s.replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }
  function frameGlyph(name) {
    return H.devices ? H.devices.glyph(name) : el('span');
  }
  // An icon: the identity's own (a meaning of its icon set) or, failing that, the frames' line drawing.
  function iconOf(ctx, it) {
    if (it.icon && typeof ctx.glyph === 'function') {
      var n = ctx.glyph(it.icon);
      if (n) {
        n.setAttribute('aria-hidden', 'true');
        return n;
      }
    }
    return frameGlyph(it.glyph || it.icon || 'menu');
  }
  // Like the frames' settle: a banner or menu already on screen does not play its entrance again.
  function settle(ctx, rootNode, selector, slot) {
    var seen = ctx.state[slot] || [];
    var now = [];
    Array.prototype.forEach.call(rootNode.querySelectorAll(selector), function (n) {
      var name = n.className + '|' + (n.getAttribute('data-k') || '');
      now.push(name);
      if (seen.indexOf(name) !== -1) n.classList.add('dv-still');
    });
    ctx.state[slot] = now;
  }

  function parts(given) {
    var p = {};
    Object.keys(DEFAULT).forEach(function (k) {
      p[k] = given && given[k] != null ? given[k] : DEFAULT[k];
    });
    p.present = !!(given && given.present);
    return p;
  }

  function make(ctx, given) {
    var P = parts(given);
    var T = TEXT[ctx.lang === 'en' ? 'en' : 'ar'];
    var S = ctx.state;
    var win = P.platform === 'windows';
    var menusOf = {}; // the context menus of this drawing, by their key
    var desk = { parts: P, platform: P.platform, mod: win ? 'Ctrl' : '⌘', text: T };

    desk.keys = function (k) {
      return win ? 'Ctrl+' + k : '⌘' + k;
    };
    // A shortcut written the Mac way (⇧⌘N, ⌥⌘L, ⌘,) in the platform's words (Ctrl+Shift+N, Ctrl+Alt+L, Ctrl+,).
    desk.keyText = function (s) {
      if (!win || typeof s !== 'string' || !/[⌘⌃⌥⇧⌫⌦↩⎋]/.test(s)) return s;
      if (s === '⌃⌘F') return 'F11';
      var mods = [];
      if (/[⌘⌃]/.test(s)) mods.push('Ctrl');
      if (/⌥/.test(s)) mods.push('Alt');
      if (/⇧/.test(s)) mods.push('Shift');
      var rest = s.replace(/[⌘⌃⌥⇧]/g, '');
      rest = { '⌫': 'Del', '⌦': 'Del', '↩': 'Enter', '⎋': 'Esc', ' ': 'Space' }[rest] || rest;
      return mods.concat(rest ? [rest] : []).join('+');
    };
    // Where the scene's first menu sits in the menu bar's keys (dv-menu-N): after the system's menu and the app's on a
    // Mac, first in the window's menu bar on Windows.
    desk.menuBase = win ? 0 : 2;

    /* ---------- the kit's windows: which are open, which is in front ---------- */

    function order() {
      return Array.isArray(S.dkOrder) ? S.dkOrder : [];
    }
    function front() {
      var o = order();
      return S.dkFront && (S.dkFront === 'main' || o.indexOf(S.dkFront) !== -1) ? S.dkFront : 'main';
    }
    desk.isOpen = function (id) {
      return order().indexOf(id) !== -1;
    };
    desk.open = function (id) {
      ctx.set(function (s) {
        var o = (Array.isArray(s.dkOrder) ? s.dkOrder : []).filter(function (x) {
          return x !== id;
        });
        o.push(id);
        s.dkOrder = o;
        s.dkFront = id;
        s.dkFocus = 'dk-win-' + id;
        s.dkCtx = null;
        s.dvMenu = -1;
        s.dvFly = '';
        s.dkTray = false;
      });
    };
    desk.close = function (id) {
      ctx.set(function (s) {
        s.dkOrder = (Array.isArray(s.dkOrder) ? s.dkOrder : []).filter(function (x) {
          return x !== id;
        });
        var last = s.dkOrder[s.dkOrder.length - 1];
        s.dkFront = last || 'main';
        s.dkFocus = 'dk-win-' + (last || 'main');
        if (id === 'update' && s.dkUpd !== 'loading') s.dkUpd = '';
      });
    };
    desk.prefs = function () {
      desk.open('prefs');
    };
    desk.about = function () {
      if (win) desk.open('about');
      else ctx.set({ dvAbout: true, dvMenu: -1 });
    };
    desk.checkUpdate = function () {
      ctx.set({ dkUpd: S.dkVer ? 'latest' : S.dkUpd === 'loading' || S.dkUpd === 'ready' ? S.dkUpd : 'offer' });
      desk.open('update');
    };

    // Brings a window to the front without drawing again (a click in it must reach what was clicked).
    function bring(id, node) {
      if (front() === id) return;
      ctx.keep(function (s) {
        if (id !== 'main') {
          var o = order().filter(function (x) {
            return x !== id;
          });
          o.push(id);
          s.dkOrder = o;
        }
        s.dkFront = id;
      });
      var top = node.closest('.dk-root');
      if (!top) return;
      top.setAttribute('data-dk-front', id === 'main' ? 'main' : 'other');
      var list = order();
      Array.prototype.forEach.call(top.querySelectorAll('[data-dk-win]'), function (w) {
        var wid = w.getAttribute('data-dk-win');
        w.setAttribute('data-active', wid === id ? 'true' : 'false');
        if (wid !== 'main') w.style.zIndex = String(1 + list.indexOf(wid));
      });
    }
    function watch(node, id) {
      node.setAttribute('data-dk-win', id);
      node.setAttribute('data-active', front() === id ? 'true' : 'false');
      node.addEventListener('pointerdown', function () {
        bring(id, node);
      });
      node.addEventListener('focusin', function () {
        bring(id, node);
      });
    }

    /* ---------- the parts of a window ---------- */

    desk.toolbar = function (items, o) {
      o = o || {};
      var bar = el('div', 'dk-toolbar');
      bar.setAttribute('role', 'toolbar');
      bar.setAttribute('aria-label', o.label || T.toolbar);
      bar.setAttribute('data-labels', P.toolbar === 'labels' ? 'true' : 'false');
      (items || []).forEach(function (it) {
        if (!it) return;
        if (it.nodeType) {
          bar.appendChild(it);
          return;
        }
        var b = button('dk-tool' + (it.end ? ' dk-tool--end' : ''), it.k || 'dk-tool-' + it.id);
        b.appendChild(iconOf(ctx, it));
        if (P.toolbar === 'labels') b.appendChild(el('span', 'dk-tool-label', it.label));
        else {
          b.setAttribute('aria-label', it.label);
          var tip = el('span', 'dk-tip', it.label);
          tip.setAttribute('aria-hidden', 'true');
          b.appendChild(tip);
        }
        if (it.pressed != null) b.setAttribute('aria-pressed', it.pressed ? 'true' : 'false');
        if (it.disabled) b.disabled = true;
        b.addEventListener('click', function () {
          if (typeof it.run === 'function') it.run();
        });
        bar.appendChild(b);
      });
      return bar;
    };

    desk.sidebar = function (o) {
      if (P.sidebar === 'none') return null;
      o = o || {};
      var nav = el('nav', 'dk-side');
      nav.setAttribute('aria-label', o.label || T.side);
      (o.groups || []).forEach(function (g) {
        if (g.title) nav.appendChild(el('span', 'dk-side-h', g.title));
        (g.items || []).forEach(function (it) {
          var b = button('dk-side-i', 'dk-side-' + it.id);
          if (it.icon || it.glyph) b.appendChild(iconOf(ctx, it));
          b.appendChild(el('span', 'dk-side-label', it.label));
          if (it.count != null) {
            var n = el('span', 'dk-side-n', ctx.num(it.count));
            b.appendChild(n);
          }
          if (o.active === it.id) b.setAttribute('aria-current', 'page');
          b.addEventListener('click', function () {
            if (typeof o.onPick === 'function') o.onPick(it.id);
          });
          nav.appendChild(b);
        });
      });
      return nav;
    };

    desk.statusbar = function (items) {
      if (P.statusbar === 'off') return null;
      var bar = el('div', 'dk-status');
      bar.setAttribute('role', 'status');
      (items || []).forEach(function (it) {
        if (it == null || it === '') return;
        bar.appendChild(it.nodeType ? it : el('span', null, String(it)));
      });
      return bar;
    };

    desk.tabs = function (o) {
      if (P.tabs === 'off') return null;
      o = o || {};
      var box = el('div', 'dk-tabs');
      var list = el('div', 'dk-tablist');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', o.label || T.tabs);
      var items = o.items || [];
      items.forEach(function (it, i) {
        var on = o.active === it.id;
        var t = button('dk-tab', 'dk-tab-' + it.id, it.label);
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.addEventListener('click', function () {
          if (typeof o.onPick === 'function') o.onPick(it.id);
        });
        t.addEventListener('keydown', function (e) {
          var rtl = t.closest('[dir="rtl"]') !== null;
          var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
          if (e.key === 'Home') step = -i;
          if (e.key === 'End') step = items.length - 1 - i;
          if (step == null) return;
          e.preventDefault();
          var next = items[(i + step + items.length) % items.length];
          if (!next || typeof o.onPick !== 'function') return;
          ctx.keep({ dkFocus: 'dk-tab-' + next.id });
          o.onPick(next.id);
        });
        list.appendChild(t);
      });
      box.appendChild(list);
      if (typeof o.onNew === 'function') {
        var add = button('dk-tab-new', 'dk-tab-new');
        add.setAttribute('aria-label', T.newTab);
        add.appendChild(frameGlyph('plus'));
        add.addEventListener('click', o.onNew);
        box.appendChild(add);
      }
      return box;
    };

    /* ---------- the context menu ---------- */

    desk.contextMenu = function (node, o) {
      menusOf[o.k] = o;
      if (!node.getAttribute('data-k')) node.setAttribute('data-k', o.k);
      node.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        openMenu(o.k, node, e.clientX, e.clientY);
      });
      node.addEventListener('keydown', function (e) {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          openMenu(o.k, node, null, null);
        }
      });
      return node;
    };
    function openMenu(k, node, x, y) {
      var top = node.closest('.dk-root');
      if (!top) return;
      var box = top.getBoundingClientRect();
      var rtl = getComputedStyle(top).direction === 'rtl';
      if (x == null) {
        var r = node.getBoundingClientRect();
        x = rtl ? r.right - 12 : r.left + 12;
        y = r.bottom - 4;
      }
      var scale = top.offsetWidth ? box.width / top.offsetWidth : 1;
      var start = (rtl ? box.right - x : x - box.left) / (scale || 1);
      var at = (y - box.top) / (scale || 1);
      var w = top.offsetWidth || box.width;
      var h = top.offsetHeight || box.height;
      ctx.set({
        dkCtx: { k: k, x: Math.max(4, Math.min(start, w - 236)), y: Math.max(4, Math.min(at, h - 200)) },
        dvMenu: -1,
        dvFly: '',
        dkTray: false
      });
    }
    function contextMenu() {
      var open = S.dkCtx;
      var o = open && menusOf[open.k];
      if (!o) return null;
      var wrap = el('div', 'dk-ctx-layer');
      var catcher = el('div', 'dk-catch');
      catcher.addEventListener('pointerdown', function () {
        ctx.set({ dkCtx: null });
      });
      catcher.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        ctx.set({ dkCtx: null });
      });
      wrap.appendChild(catcher);
      var menu = key(el('div', 'dv-menu dk-ctx' + (win ? ' wn-menu' : '')), 'dk-ctx');
      menu.setAttribute('role', 'menu');
      if (o.label) menu.setAttribute('aria-label', o.label);
      menu.style.setProperty('inset-inline-start', open.x + 'px');
      menu.style.setProperty('inset-block-start', open.y + 'px');
      var n = 0;
      (o.items || []).forEach(function (it) {
        if (it === '-') {
          var hr = el('hr');
          hr.setAttribute('role', 'separator');
          menu.appendChild(hr);
          return;
        }
        var b = button('dv-menu-item', 'dk-ctx-' + n++);
        b.setAttribute('role', 'menuitem');
        if (it.disabled) b.disabled = true;
        var check = el('span', 'dv-menu-check');
        check.setAttribute('aria-hidden', 'true');
        b.appendChild(check);
        b.appendChild(el('span', 'dv-menu-label', it.label));
        if (it.keys) {
          var kbd = el('kbd', null, it.keys);
          kbd.setAttribute('dir', 'ltr');
          b.appendChild(kbd);
        }
        b.addEventListener('click', function () {
          ctx.set({ dkCtx: null, dkFocus: open.k });
          if (typeof it.run === 'function') it.run();
        });
        menu.appendChild(b);
      });
      menu.addEventListener('keydown', function (e) {
        var items = Array.prototype.filter.call(menu.querySelectorAll('button'), function (b) {
          return !b.disabled;
        });
        var i = items.indexOf(e.target);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var next = items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length];
          if (next) next.focus();
        } else if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          items[e.key === 'Home' ? 0 : items.length - 1].focus();
        } else if (e.key === 'Escape' || e.key === 'Tab') {
          e.preventDefault();
          e.stopPropagation();
          ctx.set({ dkCtx: null, dkFocus: open.k });
        }
      });
      wrap.appendChild(menu);
      Promise.resolve().then(function () {
        var first = menu.querySelector('button:not(:disabled)');
        if (first && first.isConnected) first.focus({ preventScroll: true });
      });
      return wrap;
    }

    /* ---------- the main window ---------- */

    desk.window = function (o) {
      o = o || {};
      if (o.bar) return ownWindow(o);
      var bar = o.toolbar || null;
      var tabs = o.tabs || null;
      var w;
      if (win || P.platform === 'neutral') {
        var opts = {
          title: o.title,
          glyph: o.glyph,
          sidebar: o.sidebar || null,
          body: o.body,
          statusbar: o.statusbar || null
        };
        if (tabs) {
          opts.tabs = tabs;
          opts.toolbar = bar;
        } else if (bar && P.window !== 'titled') opts.toolbar = bar;
        w = H.devices.winWindow(ctx, opts);
        if (bar && !tabs && P.window === 'titled') {
          bar.classList.add('wn-toolbar-band');
          var head = w.querySelector('.wn-menubar') || w.querySelector('.wn-titlebar');
          head.parentNode.insertBefore(bar, head.nextSibling);
        }
      } else {
        var unified = P.window !== 'titled';
        var lead = null;
        if (bar && unified) {
          lead = el('div', 'dk-unified');
          lead.appendChild(el('span', 'dk-wtitle', o.title || ''));
          lead.appendChild(bar);
        }
        w = H.devices.macWindow(ctx, {
          title: o.title,
          toolbar: lead,
          sidebar: o.sidebar || null,
          body: o.body
        });
        var after = w.querySelector('.dv-titlebar');
        if (tabs) {
          after.parentNode.insertBefore(tabs, after.nextSibling);
          after = tabs;
        }
        if (bar && !unified) {
          bar.classList.add('dk-band');
          after.parentNode.insertBefore(bar, after.nextSibling);
        }
        if (o.statusbar) w.appendChild(o.statusbar);
      }
      w.classList.add('dk-win');
      if (!w.getAttribute('data-k')) w.setAttribute('data-k', 'dk-win-main');
      w.setAttribute('data-frame', P.window);
      w.setAttribute('data-side', P.sidebar);
      w.setAttribute('data-density', P.density);
      w.setAttribute('data-look', P.platform);
      watch(w, 'main');
      return w;
    };

    // A window whose toolbar row the scene draws itself (o.bar: its node, with the scene's own keys, fields or player;
    // part B2, the five desktop examples): on a Mac the row is the title bar (unified, as the examples were drawn
    // before the element) or a band under the title (titled); on Windows and in the neutral look the title bar holds
    // the app's icon and title (or o.tabs) and the row is the command bar under the window's menus.
    function ownWindow(o) {
      var bar = o.bar;
      var tabs = o.tabs || null;
      var w;
      bar.classList.add('dk-own-bar');
      if (win || P.platform === 'neutral') {
        w = H.devices.winWindow(ctx, {
          title: o.title,
          glyph: o.glyph,
          tabs: tabs,
          sidebar: o.sidebar || null,
          body: o.body,
          statusbar: o.statusbar || null
        });
        bar.classList.add('wn-toolbar-band', 'dk-cmdbar');
        var head = w.querySelector('.wn-titlebar');
        head.parentNode.insertBefore(bar, head.nextSibling);
      } else {
        var titled = P.window === 'titled';
        w = H.devices.macWindow(ctx, {
          title: o.title,
          toolbar: titled ? null : bar,
          sidebar: o.sidebar || null,
          body: o.body
        });
        var after = w.querySelector('.dv-titlebar');
        if (tabs) {
          after.parentNode.insertBefore(tabs, after.nextSibling);
          after = tabs;
        }
        if (titled) {
          bar.classList.add('dv-toolbar-slot', 'dk-band');
          after.parentNode.insertBefore(bar, after.nextSibling);
        }
        if (o.statusbar) w.appendChild(o.statusbar);
      }
      w.classList.add('dk-win', 'dk-own');
      w.setAttribute('data-k', o.k || 'dk-win-main');
      w.setAttribute('data-frame', P.window);
      w.setAttribute('data-side', P.sidebar);
      w.setAttribute('data-density', P.density);
      w.setAttribute('data-look', P.platform);
      watch(w, 'main');
      return w;
    }

    // A toolbar the scene draws itself follows the toolbar part: with «labels» each icon key matching selector gets
    // its name (its aria-label) beside the icon (a phone keeps the icons only).
    desk.labels = function (rootNode, selector) {
      if (P.toolbar !== 'labels' || !rootNode) return rootNode;
      Array.prototype.forEach.call(rootNode.querySelectorAll(selector || 'button[aria-label]'), function (b) {
        var name = b.getAttribute('aria-label');
        if (!name || b.querySelector('.dk-tool-label')) return;
        b.appendChild(el('span', 'dk-tool-label', name));
        b.setAttribute('data-labelled', 'true');
        b.removeAttribute('title');
      });
      rootNode.setAttribute('data-labels', 'true');
      return rootNode;
    };

    // The window keys of a window the scene draws itself (its settings, an inspector): on a Mac the three lights
    // (close works, the other two dimmed), on Windows and in the neutral look the close key at the end of its bar.
    // o: { k (the close key's data-k), label, onClose }.
    desk.controls = function (o) {
      o = o || {};
      var box;
      if (win || P.platform === 'neutral') {
        box = el('div', 'wn-controls dk-controls');
        var x = button('wn-ctl wn-ctl--close', o.k);
        x.setAttribute('aria-label', o.label || '');
        x.appendChild(frameGlyph('close'));
        x.addEventListener('click', function () {
          if (typeof o.onClose === 'function') o.onClose();
        });
        box.appendChild(x);
        return box;
      }
      box = el('div', 'dv-lights');
      [
        ['close', 'close'],
        ['min', 'minus'],
        ['zoom', 'expand']
      ].forEach(function (d) {
        var b = button('dv-light dv-light--' + d[0], d[0] === 'close' ? o.k : null);
        if (d[0] === 'close') {
          b.setAttribute('aria-label', o.label || '');
          b.addEventListener('click', function () {
            if (typeof o.onClose === 'function') o.onClose();
          });
        } else {
          b.disabled = true;
          b.setAttribute('aria-hidden', 'true');
          b.tabIndex = -1;
        }
        b.appendChild(frameGlyph(d[1]));
        box.appendChild(b);
      });
      return box;
    };

    /* ---------- the kit's own windows ---------- */

    function actions(list) {
      // A Mac puts the main action last (at the end); Windows puts it first.
      var row = el('div', 'dk-actions');
      (win ? list.slice().reverse() : list).forEach(function (b) {
        if (b) row.appendChild(b);
      });
      return row;
    }
    function action(label, k, run, primary) {
      var b = button('dk-btn' + (primary ? ' dk-btn--primary' : ''), k, label);
      b.addEventListener('click', run);
      return b;
    }

    function secondary(id, title, glyphName, body, small) {
      var w;
      var close = function () {
        desk.close(id);
      };
      if (win || P.platform === 'neutral')
        w = H.devices.winWindow(ctx, {
          title: title,
          glyph: glyphName,
          body: body,
          secondary: true,
          k: 'dk-win-' + id,
          onClose: close
        });
      else
        w = H.devices.macWindow(ctx, { title: title, body: body, secondary: true, k: 'dk-win-' + id, onClose: close });
      w.classList.add('dk-win', 'dk-second');
      w.setAttribute('data-look', P.platform);
      w.setAttribute('data-density', P.density);
      w.setAttribute('data-k', 'dk-win-' + id);
      w.tabIndex = -1;
      if (small) w.setAttribute('data-size', 'small');
      w.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          close();
        }
      });
      watch(w, id);
      return w;
    }

    function aboutBody(o) {
      var box = el('div', 'dk-about');
      var tile = el('span', 'dv-tile dv-tile--primary dk-about-tile');
      tile.setAttribute('aria-hidden', 'true');
      tile.appendChild(frameGlyph(o.glyph || 'notes'));
      box.appendChild(tile);
      box.appendChild(el('strong', null, o.app));
      box.appendChild(el('span', null, fill(T.version, { v: S.dkVer || o.version || '1.0' })));
      box.appendChild(el('span', 'dk-muted', T.rights));
      box.appendChild(
        actions([
          action(
            T.ok,
            'dk-about-ok',
            function () {
              desk.close('about');
            },
            true
          )
        ])
      );
      return box;
    }

    function updateBody(o) {
      var u = o.update || {};
      var v = u.version || '1.1';
      var stage = S.dkUpd || 'offer';
      var box = el('div', 'dk-pane dk-update');
      box.setAttribute('data-stage', stage);
      var later = function () {
        desk.close('update');
      };
      if (stage === 'latest') {
        box.appendChild(el('p', null, fill(T.update.latest, { app: o.app })));
        box.appendChild(actions([action(T.ok, 'dk-upd-ok', later, true)]));
        return box;
      }
      if (stage === 'offer') {
        box.appendChild(el('p', null, fill(T.update.body, { app: o.app, v: v, old: o.version || '1.0' })));
        if (u.notes && u.notes.length) {
          box.appendChild(el('strong', 'dk-sub', T.update.news));
          var ul = el('ul', 'dk-notes');
          u.notes.forEach(function (n) {
            ul.appendChild(el('li', null, n));
          });
          box.appendChild(ul);
        }
        box.appendChild(
          actions([
            action(T.later, 'dk-upd-later', later),
            action(
              T.update.get,
              'dk-upd-get',
              function () {
                ctx.set({ dkUpd: 'loading', dkUpdP: 0, dkFocus: 'dk-win-update' });
                tick();
              },
              true
            )
          ])
        );
        return box;
      }
      var p = Math.max(0, Math.min(100, S.dkUpdP || 0));
      box.appendChild(el('p', null, stage === 'ready' ? fill(T.update.ready, { app: o.app }) : T.update.loading));
      var bar = el('div', 'dk-progress');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', T.update.loading);
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(stage === 'ready' ? 100 : p));
      var fillBar = el('span');
      fillBar.style.inlineSize = (stage === 'ready' ? 100 : p) + '%';
      bar.appendChild(fillBar);
      box.appendChild(bar);
      if (stage === 'ready')
        box.appendChild(
          actions([
            action(T.later, 'dk-upd-later', later),
            action(
              T.update.restart,
              'dk-upd-restart',
              function () {
                ctx.set(function (s) {
                  s.dkVer = v;
                  s.dkUpd = '';
                  s.dkOrder = order().filter(function (x) {
                    return x !== 'update';
                  });
                  s.dkFront = 'main';
                  s.dvWin = 'open';
                  s.dkFocus = 'dk-win-main';
                });
                desk.notify({ title: o.app, body: fill(T.update.done, { app: o.app, v: v }) });
              },
              true
            )
          ])
        );
      return box;
    }
    function tick() {
      if (typeof ctx.later !== 'function') return;
      ctx.later(STEP_MS, function (s) {
        if (s.dkUpd !== 'loading') return;
        s.dkUpdP = Math.min(100, (s.dkUpdP || 0) + 25);
        if (s.dkUpdP >= 100) {
          s.dkUpd = 'ready';
          s.dkFocus = 'dk-upd-restart';
        } else tick();
      });
    }

    /* ---------- notifications ---------- */

    desk.notify = function (note) {
      if (P.notify === 'none') return false;
      var id = 'n' + ((S.dkNoteN || 0) + 1);
      ctx.set(function (s) {
        s.dkNoteN = (s.dkNoteN || 0) + 1;
        s.dkNotes = (Array.isArray(s.dkNotes) ? s.dkNotes : [])
          .concat([{ id: id, title: note.title, body: note.body }])
          .slice(-3);
      });
      if (typeof ctx.later === 'function')
        ctx.later(NOTE_MS, function (s) {
          s.dkNotes = (s.dkNotes || []).filter(function (n) {
            return n.id !== id;
          });
        });
      return true;
    };
    function noteNode(n, o) {
      var box = key(el('div', 'dk-note' + (win ? ' wn-toast' : '')), 'dk-note-' + n.id);
      var tile = el('span', 'dv-tile dv-tile--primary dk-note-tile');
      tile.setAttribute('aria-hidden', 'true');
      tile.appendChild(frameGlyph(o.glyph || 'notes'));
      box.appendChild(tile);
      var text = el('div', 'dk-note-text');
      var head = el('span', 'dk-note-app');
      head.appendChild(el('span', null, o.app));
      head.appendChild(el('span', 'dk-muted', T.notify.now));
      text.appendChild(head);
      if (n.title && n.title !== o.app) text.appendChild(el('strong', null, n.title));
      text.appendChild(el('span', null, n.body));
      box.appendChild(text);
      var x = button('dk-note-x', 'dk-note-x-' + n.id);
      x.setAttribute('aria-label', T.notify.close);
      x.appendChild(frameGlyph('close'));
      x.addEventListener('click', function () {
        ctx.set(function (s) {
          s.dkNotes = (s.dkNotes || []).filter(function (m) {
            return m.id !== n.id;
          });
          s.dkFocus = 'dk-win-' + front();
        });
      });
      box.appendChild(x);
      return box;
    }
    function notes(o) {
      var list = Array.isArray(S.dkNotes) ? S.dkNotes : [];
      if (P.notify === 'none' || !list.length) return [];
      return list.map(function (n) {
        return noteNode(n, o);
      });
    }

    /* ---------- the tray window ---------- */

    function trayKey(o) {
      var open = win ? S.dvFly === 'dk-tray' : !!S.dkTray;
      var b = button(win ? 'wn-tray-key dk-tray-key' : 'dk-tray-key', 'dk-tray-key');
      b.setAttribute('aria-label', fill(T.tray, { app: o.app }));
      b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.appendChild(frameGlyph(o.tray.glyph || o.glyph || 'notes'));
      b.addEventListener('click', function () {
        if (win) ctx.set({ dvFly: open ? '' : 'dk-tray', dvMenu: -1, dkCtx: null });
        else ctx.set({ dkTray: !open, dvMenu: -1, dkCtx: null });
      });
      return b;
    }
    function trayWindow(o) {
      var box = el('div', 'dk-tray' + (win ? ' wn-flyout' : ''));
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', o.tray.label || fill(T.tray, { app: o.app }));
      box.appendChild(el('strong', 'dk-tray-h', o.tray.label || o.app));
      var body = typeof o.tray.body === 'function' ? o.tray.body() : o.tray.body;
      if (body) box.appendChild(body);
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        ctx.set(win ? { dvFly: '', dkFocus: 'dk-tray-key' } : { dkTray: false, dkFocus: 'dk-tray-key' });
      });
      if (!win)
        Promise.resolve().then(function () {
          var first = box.querySelector('input, button:not(:disabled), textarea');
          var active = box.getRootNode && box.getRootNode().activeElement;
          if (first && first.isConnected && !(active && box.contains(active))) first.focus({ preventScroll: true });
        });
      return box;
    }

    /* ---------- the desktop ---------- */

    // A dock item that is the trash: its name, or an item drawn with its glyph (one with its own run).
    function isTrash(it) {
      return (typeof it === 'string' ? it : it && it.glyph) === 'trash';
    }

    desk.frame = function (o) {
      o = o || {};
      var app = o.app || '';
      var mainWin = o.window && o.window.nodeType ? o.window : desk.window(o.window || {});
      // The kit's items of the Help menu: «Check for updates…», and on Windows «About». A scene with its own Help menu
      // names it (o.help, its index in o.menus): the items go at its end, «Check for updates…» only with o.update.
      var helpItems = [];
      if (o.help == null || o.update) helpItems.push({ label: T.check, run: desk.checkUpdate });
      // (A scene with its own Help menu has its own «About» there, which calls desk.about().)
      if (win && o.help == null) {
        if (helpItems.length) helpItems.push('-');
        helpItems.push({ label: fill(T.about, { app: app }), run: desk.about });
      }
      // The scene's settings: the kit's window (o.prefs) or the scene's own (o.settings, a function).
      var settings = o.prefs ? desk.prefs : typeof o.settings === 'function' ? o.settings : null;
      var menus = (o.menus || []).map(function (m) {
        // On Windows the shortcuts are said the Windows way (Ctrl+Shift+N for ⇧⌘N).
        if (!win || !m) return m;
        var copy = {};
        Object.keys(m).forEach(function (key) {
          copy[key] = m[key];
        });
        copy.items = (m.items || []).map(function (it) {
          if (!it || it === '-' || !it.keys) return it;
          var c = {};
          Object.keys(it).forEach(function (key) {
            c[key] = it[key];
          });
          c.keys = desk.keyText(it.keys);
          return c;
        });
        return copy;
      });
      if (win) {
        // Windows: the menus are inside the window; the first gains Settings and Exit.
        var first = menus[0]
          ? { label: menus[0].label, items: (menus[0].items || []).slice() }
          : { label: T.file, items: [] };
        if (first.items.length) first.items.push('-');
        // (An app without settings says so: o.settings === false leaves the item out.)
        if (o.settings !== false || o.prefs)
          first.items.push({ label: T.settings, keys: 'Ctrl+,', run: settings, disabled: !settings }, '-');
        first.items.push({
          label: T.exit,
          keys: 'Alt+F4',
          run: function () {
            ctx.set({ dvWin: 'closed' });
          }
        });
        menus[0] = first;
      }
      if (o.help != null && menus[o.help]) {
        var help = menus[o.help];
        if (helpItems.length)
          menus[o.help] = {
            label: help.label,
            items: (help.items || []).concat(help.items && help.items.length ? ['-'] : [], helpItems)
          };
      } else menus.push({ label: T.help, items: helpItems });
      if (win && !mainWin.querySelector('.wn-menubar')) {
        var head = mainWin.querySelector('.wn-titlebar');
        head.parentNode.insertBefore(H.devices.winMenubar(ctx, menus), head.nextSibling);
      }

      // The app's icon in the dock or on the taskbar, with its badge. A scene that lists its own dock marks its app
      // (open: true); the kit adds it otherwise.
      var given = (o.dock || ['files', 'browser', 'mail']).slice();
      var own = null;
      given.forEach(function (it) {
        if (it && typeof it === 'object' && it.open) own = it;
      });
      var dockList;
      if (own) {
        dockList = given.map(function (it) {
          if (it !== own) return it;
          var c = {};
          Object.keys(it).forEach(function (key) {
            c[key] = it[key];
          });
          if (P.badge === 'on' && o.badge > 0) c.badge = o.badge;
          return c;
        });
      } else {
        own = { glyph: o.glyph || 'notes', label: app, open: true };
        if (P.badge === 'on' && o.badge > 0) own.badge = o.badge;
        dockList = given;
        dockList.splice(Math.min(1, dockList.length), 0, own);
      }

      // The kit's windows over the main one.
      var wins = el('div', 'dk-wins');
      var list = order();
      list.forEach(function (id, i) {
        var w = null;
        if (id === 'prefs' && o.prefs) {
          var pane = el('div', 'dk-pane');
          var body = typeof o.prefs.body === 'function' ? o.prefs.body() : o.prefs.body;
          if (body) pane.appendChild(body);
          w = secondary('prefs', T.settingsTitle, 'settings', pane);
        } else if (id === 'about') w = secondary('about', fill(T.about, { app: app }), o.glyph, aboutBody(o), true);
        else if (id === 'update') w = secondary('update', T.update.title, o.glyph, updateBody(o));
        else
          (o.windows || []).forEach(function (d) {
            if (d.id !== id) return;
            var b = typeof d.body === 'function' ? d.body() : d.body;
            w = secondary(id, d.title, d.glyph || o.glyph, b || el('div'));
            w.setAttribute('data-size', 'doc');
          });
        if (!w) return;
        w.style.zIndex = String(1 + i);
        w.style.setProperty('--dk-at', String(i));
        wins.appendChild(w);
      });

      var overlay = [wins];
      var trayOn = P.tray === 'menubar' && o.tray;
      var frameNode;
      if (win) {
        frameNode = H.devices.windows(ctx, {
          app: app,
          glyph: o.glyph,
          window: mainWin,
          taskbar: dockList.filter(function (it) {
            return !isTrash(it);
          }),
          tray: trayOn ? [trayKey(o)] : [],
          flyout: trayOn && S.dvFly === 'dk-tray' ? trayWindow(o) : null,
          toasts: notes(o),
          overlay: overlay
        });
      } else {
        var banners = notes(o);
        if (banners.length) {
          var stack = el('div', 'dk-banners');
          stack.setAttribute('role', 'region');
          stack.setAttribute('aria-label', T.notify.label);
          banners.forEach(function (b) {
            stack.appendChild(b);
          });
          overlay.push(stack);
        }
        if (trayOn && S.dkTray) {
          var catcher = el('div', 'dk-catch');
          catcher.addEventListener('pointerdown', function () {
            ctx.set({ dkTray: false });
          });
          overlay.push(catcher, trayWindow(o));
        }
        frameNode = H.devices.mac(ctx, {
          app: app,
          glyph: o.glyph,
          menus: menus,
          window: mainWin,
          dock: o.dock === false ? null : dockList.some(isTrash) ? dockList : dockList.concat(['trash']),
          settings: settings,
          extras: trayOn ? [trayKey(o)] : null,
          overlay: overlay
        });
      }
      var ctxMenu = contextMenu();
      if (ctxMenu) frameNode.appendChild(ctxMenu);
      frameNode.classList.add('dk-root');
      frameNode.setAttribute('data-dk-front', front() === 'main' ? 'main' : 'other');
      frameNode.setAttribute('data-look', P.platform);
      frameNode.setAttribute('data-density', P.density);
      // ⌘, or Ctrl+, opens the settings; ⌘` brings the next window to the front; ⌘W or Ctrl+W closes the window in
      // front (one the kit opened).
      frameNode.addEventListener('keydown', function (e) {
        if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
        if (e.key === ',' && o.prefs) {
          e.preventDefault();
          desk.prefs();
        } else if (e.key === '`' && order().length) {
          // ⌘` (Ctrl+` here too): the next window comes to the front, with the focus.
          e.preventDefault();
          var ids = ['main'].concat(order());
          var next = ids[(ids.indexOf(front()) + 1) % ids.length];
          ctx.set(function (s) {
            if (next !== 'main')
              s.dkOrder = order()
                .filter(function (x) {
                  return x !== next;
                })
                .concat([next]);
            s.dkFront = next;
            s.dkFocus = 'dk-win-' + next;
          });
        } else if ((e.key === 'w' || e.key === 'W') && front() !== 'main') {
          e.preventDefault();
          desk.close(front());
        }
      });
      settle(ctx, frameNode, '.dk-note, .dk-tray, .dk-ctx', 'dkSeen');
      // The focus the last action asked for (a window just opened, a menu closed), once the drawing is on screen.
      if (S.dkFocus)
        Promise.resolve().then(function () {
          if (!frameNode.isConnected || !S.dkFocus) return;
          var want = S.dkFocus;
          S.dkFocus = null;
          var n = frameNode.querySelector('[data-k="' + want + '"]');
          if (n && /^dk-win-/.test(want))
            n =
              n.querySelector(
                '.dv-win-main :is(input, textarea, select, button:not(:disabled), [tabindex="0"]), .dk-tool, .dk-side-i'
              ) || n;
          if (n) n.focus({ preventScroll: true });
        });
      return frameNode;
    };

    return desk;
  }

  var CSS = [
    // The kit's windows over the main one (settings, about, an update, the scene's), each a little lower than the last.
    '.dk-wins { position: absolute; z-index: 55; inset: 28px 0 0; pointer-events: none; }',
    '.dv-win11 .dk-wins { inset: 0 0 48px; }',
    '.dk-root[data-dk-front="main"] .dk-wins { z-index: 0; }',
    '.dk-root[data-dk-front="main"] > .dv-desk { z-index: 1; }',
    '.dk-wins > .dk-second { position: absolute; pointer-events: auto; inset-block-start: calc(28px + var(--dk-at, 0) * 26px); inset-inline-start: calc(50% - min(220px, 50% - 12px) + var(--dk-at, 0) * 26px); inline-size: min(440px, calc(100% - 24px)); max-block-size: calc(100% - 40px); }',
    '.dk-wins > .dk-second[data-size="small"] { inline-size: min(300px, calc(100% - 24px)); inset-inline-start: calc(50% - min(150px, 50% - 12px) + var(--dk-at, 0) * 26px); }',
    '.dk-second .dv-win-main { overflow: auto; }',
    '.dk-second .dv-titlebar { min-block-size: 38px; }',
    '.dk-second:focus { outline: none; }',
    // The main window's frame: unified (the toolbar in the title bar), titled (a band under it), frameless.
    '.dk-unified { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 10px; }',
    '.dk-wtitle { flex: none; max-inline-size: 30%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }',
    // A toolbar the scene draws itself: on Windows the command bar under the menus (unified: on the window's material;
    // titled: on the surface with a line); with labels, each key's name beside its icon.
    '.dk-cmdbar { min-block-size: 42px; padding-block: 0 6px; }',
    '.wn-window[data-frame="titled"] .dk-cmdbar, .wn-window[data-look="neutral"] .dk-cmdbar { padding-block: 5px; background: var(--color-surface); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.wn-window[data-frame="frameless"] .wn-title-text { display: none; }',
    '.dk-own-bar button[data-labelled="true"] { grid-auto-flow: column; align-items: center; gap: 6px; inline-size: auto; padding-inline: 8px; white-space: nowrap; }',
    '.dk-own-bar button[data-labelled="true"] .dk-tool-label { font-size: 12px; }',
    '.dk-band { flex: none; display: flex; align-items: center; gap: 4px; padding: 6px 10px; background: var(--color-surface); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.dk-win[data-frame="frameless"] .dv-titlebar { background: var(--color-background); border-block-end: 0; }',
    '.dk-win[data-frame="frameless"] .dk-wtitle, .dk-win[data-frame="frameless"] .wn-title { display: none; }',
    '.dk-win[data-frame="frameless"] .wn-titlebar { padding-inline-start: 4px; }',
    // The toolbar: icons (the name in a tip) or icons with their names.
    '.dk-toolbar { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 4px; }',
    // As a band of its own in a Windows window's column, the toolbar keeps its height and never grows.
    '.dk-toolbar.wn-toolbar-band { flex: none; }',
    '.dk-tool { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex: none; min-block-size: 28px; min-inline-size: 30px; padding: 0 8px; border: 0; border-radius: 6px; background: none; white-space: nowrap; cursor: default; }',
    '.dk-tool:hover:not(:disabled), .dk-tool[aria-pressed="true"] { background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.dk-tool:disabled { opacity: 0.45; }',
    '.dk-tool--end { margin-inline-start: auto; }',
    '.dk-tool .dv-glyph, .dk-tool .hw-icon, .dk-side-i .dv-glyph, .dk-side-i .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.dk-tip { position: absolute; z-index: 5; inset-block-start: calc(100% + 6px); inset-inline-start: 50%; translate: -50% 0; padding: 2px 8px; border-radius: 6px; font-size: 12px; white-space: nowrap; color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-md); opacity: 0; pointer-events: none; transition: opacity 0.12s; }',
    '[dir="rtl"] .dk-tip { translate: 50% 0; }',
    '.dk-tool:hover .dk-tip, .dk-tool:focus-visible .dk-tip { opacity: 1; transition-delay: 0.4s; }',
    // The side column.
    '.dk-side { display: grid; align-content: start; gap: 2px; padding: 10px 8px; }',
    '.dk-side-h { padding: 8px 8px 2px; font-size: 11px; font-weight: 600; color: var(--color-muted-text); }',
    '.dk-side-i { position: relative; display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 28px; padding: 4px 8px; border: 0; border-radius: 6px; background: none; text-align: start; cursor: default; }',
    '.dk-side-i:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.dk-side-i[aria-current="page"] { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); font-weight: 600; }',
    '.dk-side-label { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dk-side-n { flex: none; font-family: var(--font-numerals); font-size: 12px; color: var(--color-muted-text); }',
    '.dk-win[data-side="solid"] .dv-sidebar { background: var(--color-surface); }',
    '.wn-window .dk-side-i[aria-current="page"]::before { content: ""; position: absolute; inset-inline-start: 0; inset-block: 0; margin-block: auto; inline-size: 3px; block-size: 16px; border-radius: 2px; background: var(--color-accent-text); }',
    // The status bar.
    '.dk-status { flex: none; display: flex; align-items: center; gap: 16px; min-block-size: 26px; padding: 0 12px; font-size: 12px; color: var(--color-on-surface); background: var(--color-surface); border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.dk-status > :last-child:not(:first-child) { margin-inline-start: auto; }',
    // Tabs: under the title bar on a Mac; in the title bar on Windows.
    '.dk-tabs { flex: none; display: flex; align-items: flex-end; gap: 4px; min-inline-size: 0; padding: 4px 8px 0; background: var(--color-surface); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.dk-tablist { display: flex; gap: 2px; min-inline-size: 0; overflow: hidden; }',
    '.dk-tab { flex: 0 1 auto; min-inline-size: 0; max-inline-size: 180px; min-block-size: 28px; padding: 0 14px; border: 0; border-radius: 6px 6px 0 0; background: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: default; }',
    '.dk-tab:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.dk-tab[aria-selected="true"] { background: var(--color-background); font-weight: 600; }',
    '.dk-tab-new { display: grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; margin-block-end: 2px; padding: 0; border: 0; border-radius: 6px; background: none; cursor: default; }',
    '.dk-tab-new:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.dk-tab-new .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.wn-title-tabs.dk-tabs { padding: 6px 0 0; background: none; border: 0; }',
    '.wn-title-tabs .dk-tab { border-radius: 8px 8px 0 0; min-block-size: 32px; }',
    // Compact: tighter bars, rows and keys.
    '.dk-win[data-density="compact"] { font-size: 12px; }',
    '.dk-win[data-density="compact"] .dv-titlebar { min-block-size: 38px; }',
    '.dk-win[data-density="compact"] .wn-titlebar, .dk-win[data-density="compact"] .wn-ctl { min-block-size: 34px; }',
    '.dk-win[data-density="compact"] .dk-tool { min-block-size: 24px; padding-inline: 6px; }',
    '.dk-win[data-density="compact"] .dk-side { padding: 6px; gap: 0; }',
    '.dk-win[data-density="compact"] .dk-side-i { min-block-size: 24px; padding-block: 2px; }',
    '.dk-win[data-density="compact"] .dk-status { min-block-size: 22px; }',
    '.dk-win[data-density="compact"] .dk-tab { min-block-size: 24px; padding-inline: 10px; }',
    // The neutral look: the identity's own window (its surface, its corners) with the keys at the end.
    '.wn-window[data-look="neutral"] { border-radius: var(--radius-lg); background: var(--color-background); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 0 0 1px var(--color-border), var(--shadow-lg); }',
    '.wn-window[data-look="neutral"] .wn-titlebar { background: var(--color-surface); border-block-end: 1px solid var(--color-border); }',
    '.wn-window[data-look="neutral"] .dv-sidebar { background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.wn-window[data-look="neutral"] .dv-sidebar + .dv-win-main { border-radius: 0; box-shadow: none; }',
    '.wn-window[data-look="neutral"] .wn-ctl { inline-size: 40px; border-radius: var(--radius-sm); }',
    '.wn-window[data-look="neutral"] .wn-ctl--close:hover { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); color: var(--color-on-surface); }',
    '.wn-window[data-look="neutral"] .wn-app-icon { border-radius: var(--radius-sm); }',
    '.dv-mac[data-look="neutral"] .wn-window { animation-name: dv-open; }',
    // The kit's buttons and panes.
    '.dk-pane { display: grid; gap: 12px; padding: 16px; }',
    '.dk-pane p { margin: 0; }',
    '.dk-sub { font-size: 13px; }',
    '.dk-notes { margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; }',
    '.dk-muted { color: var(--color-muted-text); }',
    '.dk-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }',
    '.dk-btn { min-block-size: 30px; padding: 4px 14px; border: 1px solid var(--color-control-border); border-radius: 7px; background: var(--color-background); font-weight: 500; cursor: default; }',
    '.dv-win11 .dk-btn { border-radius: 4px; }',
    '.wn-window[data-look="neutral"] .dk-btn { border-radius: var(--radius-sm); }',
    '.dk-btn--primary { border-color: transparent; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dk-about { display: grid; justify-items: center; gap: 4px; padding: 20px 16px 16px; text-align: center; }',
    '.dk-about strong { font-size: 15px; }',
    '.dk-about .dk-actions { margin-block-start: 10px; }',
    '.dk-about-tile { inline-size: 56px; block-size: 56px; border-radius: 14px; margin-block-end: 6px; }',
    '.dk-about-tile .dv-glyph { inline-size: 30px; block-size: 30px; }',
    '.dk-progress { block-size: 6px; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.dk-progress > span { display: block; block-size: 100%; background: var(--color-primary); transition: inline-size 0.3s ease-out; }',
    // The context menu, where it was asked for.
    '.dk-ctx-layer { position: absolute; inset: 0; z-index: 90; pointer-events: none; }',
    '.dk-ctx-layer > * { pointer-events: auto; }',
    '.dk-catch { position: absolute; inset: 0; z-index: 66; }',
    '.dk-ctx-layer > .dk-catch { z-index: 0; }',
    '.dv-menu.dk-ctx { inset-block-start: auto; inset-inline-start: auto; z-index: 1; min-inline-size: 220px; }',
    // Notifications: banners at the top end on a Mac, toasts over the taskbar on Windows.
    '.dk-banners { position: absolute; z-index: 76; inset-block-start: 36px; inset-inline-end: 10px; display: grid; gap: 8px; inline-size: min(340px, calc(100% - 20px)); }',
    '.dk-note { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 10px; padding: 10px 10px 10px 12px; border-radius: 16px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 90%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 18%, transparent), 0 12px 30px -10px rgb(0 0 0 / 0.35); animation: dk-in 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.dk-note.wn-toast { border-radius: 8px; padding: 12px; animation-name: wn-rise; }',
    '@keyframes dk-in { from { opacity: 0; transform: translateY(-10px); } }',
    '.dk-note-tile { inline-size: 32px; block-size: 32px; border-radius: 8px; }',
    '.dk-note-tile .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.dk-note-text { display: grid; gap: 1px; min-inline-size: 0; }',
    '.dk-note-app { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; }',
    '.dk-note-x { display: grid; place-items: center; inline-size: 24px; block-size: 24px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: default; }',
    '.dk-note-x:hover { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.dk-note-x .dv-glyph { inline-size: 12px; block-size: 12px; }',
    // The tray window: under its key in the menu bar on a Mac, over the notification area on Windows.
    '.dk-tray-key { display: inline-grid; place-items: center; }',
    '.dk-tray { position: absolute; z-index: 78; display: grid; gap: 10px; inline-size: min(300px, calc(100% - 20px)); padding: 14px; }',
    '.dv-mac .dk-tray { inset-block-start: 32px; inset-inline-end: 10px; border-radius: 12px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 94%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 18%, transparent), 0 16px 40px -8px rgb(0 0 0 / 0.3); animation: dv-fade 0.12s ease-out; }',
    '.dv-win11 .dk-tray { inset-inline-end: 12px; }',
    '.dk-tray-h { font-size: 13px; }',
    '@media (prefers-reduced-motion: reduce) { .dk-note, .dk-tray, .dk-progress > span { animation: none; transition: none; } }',
    // A narrow preview: the frame goes; the kit's windows fill the screen, the banners the width.
    '@container scene (max-width: 34rem) { .wn-menubar { display: none; } .dv-sidebar.dk-side { display: none; } .dk-wins { inset: 28px 0 0; } .dv-win11 .dk-wins { inset: 0; } .dk-wins > .dk-second, .dk-wins > .dk-second[data-size="small"] { inset: 0; inline-size: auto; max-block-size: none; border-radius: 0; } .dk-banners { inset-inline: 8px; inline-size: auto; } .dk-tray { inset-inline: 8px; inline-size: auto; } .dk-wtitle { display: none; } .dk-tool-label { display: none; } }'
  ].join('\n');

  H.deskKit = { make: make, css: CSS, text: TEXT, DEFAULT: DEFAULT, parts: parts };
})(typeof self !== 'undefined' ? self : this);
