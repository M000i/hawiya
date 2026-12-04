/*
 * The browser extension kit (add-ons batch 8, «إضافة متصفح», part A): an extension written once and drawn as the
 * identity's extension look (ext-shell) and extension pages (ext-pages) say. Browser: window.Hawiya.extKit. Not an
 * example: preview.js gives every scene ctx.ext = extKit.make(ctx, { shell, pages }) and puts extKit.css with the
 * device frames' styles. The panels draw their samples with the same functions.
 *
 * What the identity says (preview.js, extOf; DEFAULT_SHELL and DEFAULT_PAGES below for an identity made before them):
 *   ext.shell  { popup: standard | compact | wide, layout: tabs | single | list, icon: glyph | glyph-on-color | letter
 *                | outline, badge: count | dot | none, badgeColor: primary | danger | neutral, settings: options |
 *                side-panel | both, inpage: float | card | inline | none, browser: chromium | safari, present }
 *   ext.pages  { welcome: steps | single | none, permissions: explain | dialog-only, contextMenu: single | submenu,
 *                omnibox: on | off, newtab: none | minimal | dashboard, siteToggle: popup | options | both,
 *                whatsNew: page | badge-dot | none, uninstall: survey | simple | none, present }
 *
 * The functions (the kit's own keys and state start with «xt»; the frames' with «dv»):
 *   ext.use(o)          the extension, once per drawing, before the rest: { name, icon (a meaning of the identity's
 *                       icons), letter, version, installed (default true), badge (a number), badgeLabel (what the
 *                       number means, for assistive technology), news: { version, notes: [text] }, onOptions (open
 *                       the options page), onRemove (after «Remove» is confirmed), own ({ part: value }: the example's
 *                       own look for a part of ext-shell or ext-pages wherever the identity leaves that part at the
 *                       kit's default, so an example made before the kit keeps its look under the default presets:
 *                       e.g. { badgeColor: 'danger' }), mark (a function → the extension's own drawn mark, used in
 *                       its icon instead of the identity's icon for every look but letter), badgeZero (true: a count
 *                       badge shows 0 too, marked data-zero, instead of going away) }.
 *   ext.browser(o)      ctx.browser's options (tabs, url, onGo, page, overlay, k …) and: popup (a function → the node
 *                       of ext.popup, drawn while the popup is open), side (a function → the side panel's content),
 *                       omnibox ({ keyword, suggest(query) → [{ label, detail, run }] }), install ({ perms, onAdd }:
 *                       drawn after ext.askInstall()), onType(text) (the address field typed in), action (the options of
 *                       ext.action for the toolbar key). The extension's key
 *                       (ext.action) is in the toolbar while it is pinned; the extensions menu (the puzzle key) opens
 *                       it, pins it and has Options and Remove (asked first); opened, it takes the focus on its first
 *                       key. On «safari» the toolbar is one compact
 *                       row (the window keys, the address field with the extensions beside it) over the tabs. A click
 *                       outside closes the popup and the menus; Esc closes the one on top and gives the focus back.
 *   ext.frame(o)        the computer around it: ctx.mac({ app, menus, window, dock }) with a browser's dock.
 *   ext.action(o)       the toolbar key: the icon as the shell says, its badge (count: at most 4 characters, 999+;
 *                       dot; none) in badgeColor, a dot for news (whatsNew badge-dot), soft rings until first opened.
 *                       o: { label (the key's name, instead of the name and the badge's meaning), title, extra (nodes
 *                       added to the key: a lock mark), quiet (no rings) }.
 *   ext.popup(views, o) views: [{ id, label, icon, body: function → node }]; o: { foot (a node), host (the page's
 *                       site, for the site switch), settings (false: no settings key), after (nodes after the view: a
 *                       toast of the popup's own), title (a node: the example's own head, its mark and name, in place
 *                       of the kit's icon and name on the first view), keys (nodes: the example's own keys in the head,
 *                       before the kit's), close (false: no close key; Esc and a click outside still close it),
 *                       before (nodes between the head and the views: a search of all of them), focus (the data-k
 *                       that takes the focus when the popup opens or changes view, instead of its tab or first
 *                       control), gate (a node, or a function → one: shown in place of the views, without tabs, the
 *                       list of views or a back key: a lock first), tabsEnd (true: the row of tabs after the view and
 *                       the after nodes, a bar at the popup's foot) }. A view's mark (a node, or a function → one: its
 *                       own icon, instead of its icon meaning) is drawn in its tab before the label (which then sits
 *                       in a span), in its row (list) and in its key (single).
 *                       Sized by popup; the views
 *                       reached by layout: tabs (a row of tabs), single (the first view, the others from keys in its
 *                       head, with a back key), list (a list of the views, each opening with a back key). The
 *                       focus goes in when it opens; Esc closes it.
 *   ext.open(view), ext.close(), ext.show(view), ext.view()   the popup and its view.
 *   ext.openSettings()  the settings surface: the side panel (side-panel, both) or the options page (options).
 *   ext.openSide(), ext.closeSide(), ext.sideOpen()
 *   ext.sidePanel(content, o)   the browser's side panel (its own header, the extension's content): o: { title }.
 *   ext.optionsPage(sections, o)   the options page: sections [{ id, title, body (a node or nodes), note }]; o: {
 *                       lead }.
 *   ext.inPage(anchor, o)   what shows inside a web page beside anchor: float (a small bar under it), card (a card
 *                       at the window's end corner), inline (a chip after it), none (anchor alone). o: { k, title,
 *                       lines: [text or node], actions: [{ id, label, run, primary }], host }. Nothing shows on a
 *                       site the extension is turned off on.
 *   ext.contextMenu(node, o)   a right click (or Shift+F10, or the menu key) on node opens the browser's menu there:
 *                       o: { k, label, browser: [{ label, run, disabled } | '-'] (the browser's own items),
 *                       items: [{ id, label, run }] (the extension's: single → its first item; submenu → its name
 *                       with all of them), after: [items] (the browser's own items after the extension's) }. The arrows
 *                       choose (and open the submenu), Esc closes.
 *   ext.askInstall()    the install: the permissions explained first (explain), then the browser's dialog.
 *   ext.installDialog(perms, o), ext.permissionExplain(perms, o)   the two as nodes: perms [{ id, label, why }];
 *                       o: { onAdd, onCancel } / { onGo, onCancel }. permissionExplain is null on dialog-only.
 *   ext.welcome(o)      the page after the install: o: { title, lead, steps: [{ id, title, body, action: { label,
 *                       run }, done }] }: steps (numbered, each with its key), single (one card) or none (null).
 *   ext.newTab(o)       the extension's new tab page: o: { greeting, search: { placeholder, onSearch }, widgets:
 *                       [{ id, title, body: node }], onRestore }; it says it is the extension's and how to go back.
 *                       none → null (ext.browserNewTab(o) is the browser's own).
 *   ext.updated()       after an update: page → 'page' (the scene opens ext.whatsNew()); badge-dot → a dot on the
 *                       key and the notes in the popup; none → nothing.
 *   ext.whatsNew(o)     the page of news (page) or null: o: { onDone }.
 *   ext.siteToggle(o)   the switch «on this site» for the popup (popup, both) or null: o: { host }.
 *   ext.siteList(o)     the sites list for the options page (options, both) or null: o: { hosts: [host] }.
 *   ext.isOn(host), ext.setOn(host, on)
 *   ext.pin(), ext.isPinned()
 *   ext.uninstall(o)    the goodbye page: survey (reasons, a note, send, reinstall), simple, none (null).
 *                       o: { reasons: [text], onReinstall }.
 *   ext.focus(k)        the node to focus after the next drawing (by its data-k).
 *   ext.text            the kit's words in the preview language.
 *
 * DOM by createElement and textContent only; logical properties only; the colors are the identity's. The browser's
 * own parts (the install dialog, the right-click menu, the suggestions, the side panel's frame) are drawn neutral,
 * with no browser maker's logo.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});

  // An identity made before the elements: the default templates' parts (extshell-standard «قياسي», extpages-medium
  // «متوسطة»).
  var DEFAULT_SHELL = {
    popup: 'standard',
    layout: 'tabs',
    icon: 'glyph',
    badge: 'count',
    badgeColor: 'primary',
    settings: 'options',
    inpage: 'float',
    browser: 'chromium'
  };
  var DEFAULT_PAGES = {
    welcome: 'steps',
    permissions: 'explain',
    contextMenu: 'single',
    omnibox: 'off',
    newtab: 'minimal',
    siteToggle: 'popup',
    whatsNew: 'badge-dot',
    uninstall: 'simple'
  };

  var TEXT = {
    ar: {
      extensions: 'الإضافات',
      none: 'لا إضافات مثبّتة بعد.',
      pin: 'ثبّت في شريط الأدوات',
      unpin: 'أزل من شريط الأدوات',
      options: 'الخيارات',
      side: 'افتح اللوحة الجانبية',
      remove: 'أزل من المتصفح',
      close: 'إغلاق',
      back: 'رجوع',
      settings: 'الإعدادات',
      views: 'أقسام {name}',
      news: 'تحديث جديد',
      ask: {
        title: 'إزالة «{name}»؟',
        body: 'ستُحذف الإضافة وإعداداتها من هذا المتصفح.',
        yes: 'إزالة',
        no: 'إلغاء'
      },
      panel: { label: 'اللوحة الجانبية', close: 'أغلق اللوحة الجانبية', all: 'كل الخيارات' },
      install: {
        title: 'إضافة «{name}»؟',
        can: 'يمكنها:',
        add: 'إضافة الإضافة',
        cancel: 'إلغاء',
        label: 'المتصفح'
      },
      explain: {
        title: 'لماذا يطلب {name} هذه الأذونات؟',
        lead: 'سيسألك المتصفح بعد قليل. هذا ما تعنيه كل واحدة بكلمات بسيطة:',
        go: 'متابعة',
        cancel: 'ليس الآن'
      },
      welcome: { step: 'الخطوة {n} من {all}', done: 'تمّ', label: 'خطوات البدء' },
      newtab: {
        notice: 'صفحة التبويب الجديد هذه من {name}.',
        restore: 'أعد الصفحة المعتادة',
        search: 'ابحث في الويب أو اكتب عنوانًا',
        label: 'تبويب جديد',
        sites: 'المواقع الأكثر زيارة'
      },
      omni: {
        hint: 'اضغط مسافة للبحث في {name}',
        label: 'اقتراحات {name}',
        mode: 'البحث في {name}'
      },
      whats: { title: 'الجديد في {name} {v}', ok: 'حسنًا', banner: 'الجديد في الإصدار {v}' },
      site: {
        on: 'تشغيل على هذا الموقع',
        off: 'متوقفة على {host}',
        list: 'المواقع',
        lead: 'شغّل الإضافة أو أوقفها على كل موقع.'
      },
      bye: {
        title: 'تمّت إزالة {name}',
        lead: 'شكرًا لأنك جرّبتها.',
        why: 'لماذا تغادر؟ (اختياري)',
        more: 'شيء آخر تودّ قوله؟',
        send: 'أرسل',
        sent: 'وصلنا رأيك. شكرًا لك.',
        again: 'أعد تثبيتها'
      },
      menu: 'قائمة المتصفح',
      browser: ['رجوع', 'إعادة تحميل', 'حفظ باسم…', 'فحص']
    },
    en: {
      extensions: 'Extensions',
      none: 'No extensions installed yet.',
      pin: 'Pin to the toolbar',
      unpin: 'Unpin from the toolbar',
      options: 'Options',
      side: 'Open the side panel',
      remove: 'Remove from the browser',
      close: 'Close',
      back: 'Back',
      settings: 'Settings',
      views: '{name} sections',
      news: 'new update',
      ask: {
        title: 'Remove “{name}”?',
        body: 'The extension and its settings will be deleted from this browser.',
        yes: 'Remove',
        no: 'Cancel'
      },
      panel: { label: 'Side panel', close: 'Close the side panel', all: 'All options' },
      install: {
        title: 'Add “{name}”?',
        can: 'It can:',
        add: 'Add extension',
        cancel: 'Cancel',
        label: 'Browser'
      },
      explain: {
        title: 'Why does {name} ask for these permissions?',
        lead: 'The browser will ask you in a moment. Here is what each one means, in plain words:',
        go: 'Continue',
        cancel: 'Not now'
      },
      welcome: { step: 'Step {n} of {all}', done: 'Done', label: 'Getting started' },
      newtab: {
        notice: 'This new tab page is from {name}.',
        restore: 'Bring back the usual page',
        search: 'Search the web or type an address',
        label: 'New tab',
        sites: 'Most visited'
      },
      omni: {
        hint: 'Press Space to search {name}',
        label: '{name} suggestions',
        mode: 'Search {name}'
      },
      whats: { title: "What's new in {name} {v}", ok: 'Got it', banner: "What's new in version {v}" },
      site: {
        on: 'On for this site',
        off: 'Off on {host}',
        list: 'Sites',
        lead: 'Turn the extension on or off for each site.'
      },
      bye: {
        title: '{name} was removed',
        lead: 'Thank you for trying it.',
        why: 'Why are you leaving? (optional)',
        more: 'Anything else you would like to say?',
        send: 'Send',
        sent: 'We got your answer. Thank you.',
        again: 'Install it again'
      },
      menu: 'Browser menu',
      browser: ['Back', 'Reload', 'Save as…', 'Inspect']
    }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    // A sentence built as nodes (ctx.rich: money with the riyal sign) goes in as it is.
    if (text != null && typeof text === 'object' && text.nodeType) n.appendChild(text);
    else if (text != null) n.textContent = text;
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
    return String(s).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }
  function frameGlyph(name) {
    return H.devices ? H.devices.glyph(name) : el('span');
  }
  // An icon: the identity's own (a meaning of its icon set, without its frame) or, failing that, the frames' drawing.
  function iconOf(ctx, meaning, fallback) {
    if (meaning && typeof ctx.glyph === 'function') {
      var n = ctx.glyph(meaning);
      if (n) {
        n.setAttribute('aria-hidden', 'true');
        return n;
      }
    }
    var g = frameGlyph(fallback || meaning || 'puzzle');
    g.setAttribute('aria-hidden', 'true');
    return g;
  }
  function list(v) {
    return Array.isArray(v) ? v : [];
  }

  function parts(given, base) {
    base = base || DEFAULT_SHELL;
    var p = {};
    Object.keys(base).forEach(function (k) {
      p[k] = given && given[k] != null ? given[k] : base[k];
    });
    p.present = !!(given && given.present);
    return p;
  }

  // The browser last drawn for a state: a focus asked for after the drawing (ext.focus) lands there.
  var LAST = typeof WeakMap === 'function' ? new WeakMap() : null;

  function make(ctx, given) {
    given = given || {};
    var P = parts(given.shell, DEFAULT_SHELL);
    var G = parts(given.pages, DEFAULT_PAGES);
    var T = TEXT[ctx.lang === 'en' ? 'en' : 'ar'];
    var S = ctx.state;
    var app = { name: '', icon: 'check', letter: '', installed: true, badge: 0 };
    var menusOf = {}; // the right-click menus of this drawing, by their key
    var cards = []; // in-page cards waiting for the browser's window
    var ext = { shell: P, parts: P, pages: G, text: T };

    function say(s, values) {
      var v = { name: app.name, v: app.version || '' };
      Object.keys(values || {}).forEach(function (k) {
        v[k] = values[k];
      });
      return fill(s, v);
    }

    ext.use = function (o) {
      o = o || {};
      Object.keys(o).forEach(function (k) {
        app[k] = o[k];
      });
      if (!app.letter) app.letter = String(app.name || ' ').charAt(0);
      if (app.installed == null) app.installed = true;
      // The example's own look where the identity keeps the kit's default.
      Object.keys(o.own || {}).forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(DEFAULT_SHELL, k) && P[k] === DEFAULT_SHELL[k]) P[k] = o.own[k];
        if (Object.prototype.hasOwnProperty.call(DEFAULT_PAGES, k) && G[k] === DEFAULT_PAGES[k]) G[k] = o.own[k];
      });
      return ext;
    };

    /* ---------- state ---------- */

    ext.focus = function (k) {
      ctx.keep({ xtFocus: k });
      // Asked after a redraw (ctx.set, then ext.focus): no drawing follows, so it is placed once this turn ends.
      var win = LAST && LAST.get(S);
      if (win) focusLater(win);
    };
    ext.isPinned = function () {
      return S.xtPin !== false;
    };
    ext.pin = function (on) {
      ctx.set({ xtPin: on !== false, xtFocus: on !== false ? 'xt-action' : 'dv-puzzle' });
    };
    ext.isOn = function (host) {
      return !host || list(S.xtOff).indexOf(host) === -1;
    };
    ext.setOn = function (host, on) {
      ctx.set(function (s) {
        var off = list(s.xtOff).filter(function (h) {
          return h !== host;
        });
        if (!on) off.push(host);
        s.xtOff = off;
      });
    };
    function back() {
      return ext.isPinned() ? 'xt-action' : 'dv-puzzle';
    }
    ext.view = function () {
      return S.xtView || '';
    };
    ext.open = function (view) {
      ctx.set({
        xtPop: true,
        xtOpened: true,
        xtMenu: false,
        xtCtx: null,
        xtView: view != null ? view : S.xtView || '',
        xtFocus: 'xt-pop'
      });
    };
    ext.close = function () {
      ctx.set({ xtPop: false, xtFocus: back() });
    };
    ext.show = function (view) {
      ctx.set({ xtView: view, xtFocus: 'xt-pop' });
    };
    ext.sideOpen = function () {
      return !!S.xtSide;
    };
    ext.openSide = function () {
      ctx.set({ xtSide: true, xtPop: false, xtMenu: false, xtFocus: 'xt-side' });
    };
    ext.closeSide = function () {
      ctx.set({ xtSide: false, xtFocus: back() });
    };
    ext.openOptions = function () {
      ctx.set({ xtPop: false, xtMenu: false });
      if (typeof app.onOptions === 'function') app.onOptions();
    };
    ext.openSettings = function () {
      if (P.settings === 'options') ext.openOptions();
      else ext.openSide();
    };
    ext.askInstall = function () {
      ctx.set({ xtInst: G.permissions === 'explain' ? 'explain' : 'dialog', xtFocus: null });
    };
    ext.updated = function () {
      if (G.whatsNew === 'badge-dot') ctx.set({ xtNews: true });
      return G.whatsNew;
    };

    /* ---------- the toolbar key ---------- */

    // The extension's icon as the shell draws it (small: the toolbar's 16 px look; a tile elsewhere).
    function tile(cls) {
      var t = el('span', 'xt-tile' + (cls ? ' ' + cls : ''));
      t.setAttribute('data-icon', P.icon);
      t.setAttribute('aria-hidden', 'true');
      if (P.icon === 'letter') t.appendChild(el('span', 'xt-letter', app.letter));
      else if (typeof app.mark === 'function') t.appendChild(app.mark());
      else t.appendChild(iconOf(ctx, app.icon, 'puzzle'));
      return t;
    }
    ext.tile = tile;
    function badgeText(n) {
      return n > 999 ? ctx.num(999) + '+' : ctx.num(n);
    }
    ext.badgeText = badgeText;

    ext.action = function (o) {
      o = o || {};
      var b = button('dv-tool xt-action', 'xt-action');
      var label = app.name;
      var n = Number(app.badge) || 0;
      var comma = ctx.lang === 'en' ? ', ' : '، ';
      if (n > 0 && P.badge !== 'none' && app.badgeLabel) label += comma + app.badgeLabel;
      if (S.xtNews && G.whatsNew === 'badge-dot') label += comma + say(T.news);
      if (o.label) label = o.label;
      b.setAttribute('aria-label', label);
      if (o.title) b.setAttribute('title', o.title);
      b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-expanded', String(!!S.xtPop));
      if (!S.xtOpened && !o.quiet) b.setAttribute('data-hint', 'true');
      b.appendChild(tile());
      [].concat(o.extra || []).forEach(function (x) {
        if (x) b.appendChild(x);
      });
      var zero = n === 0 && app.badgeZero && P.badge === 'count';
      if ((n > 0 || zero) && P.badge !== 'none') {
        var badge = el('span', 'xt-badge', P.badge === 'count' ? badgeText(n) : '');
        if (zero) badge.setAttribute('data-zero', 'true');
        badge.setAttribute('data-color', P.badgeColor);
        if (P.badge === 'dot') badge.setAttribute('data-dot', 'true');
        badge.setAttribute('aria-hidden', 'true');
        b.appendChild(badge);
      }
      if (S.xtNews && G.whatsNew === 'badge-dot') {
        var dot = el('span', 'xt-newsdot');
        dot.setAttribute('aria-hidden', 'true');
        b.appendChild(dot);
      }
      b.addEventListener('click', function () {
        if (S.xtPop) ext.close();
        else ext.open();
      });
      return b;
    };

    /* ---------- the popup ---------- */

    function iconKey(meaning, fallback, label, k) {
      var b = button('xt-iconkey', k);
      b.setAttribute('aria-label', label);
      b.appendChild(iconOf(ctx, meaning, fallback));
      return b;
    }
    ext.iconKey = iconKey;

    ext.popup = function (views, o) {
      o = o || {};
      views = list(views).filter(Boolean);
      var ids = views.map(function (v) {
        return v.id;
      });
      var cur = ids.indexOf(S.xtView) !== -1 ? S.xtView : '';
      // tabs and single always show a view; list starts on its list of views.
      if (!cur && P.layout !== 'list') cur = ids[0];
      var view = views[ids.indexOf(cur)] || null;
      var first = P.layout === 'single' ? ids[0] : '';
      var inside = P.layout === 'list' ? !!view : P.layout === 'single' && cur !== ids[0];
      // A gate (a lock first): in place of the views, without tabs, a list of views or a back key.
      var gate = o.gate ? (typeof o.gate === 'function' ? o.gate() : o.gate) : null;
      if (gate) inside = false;

      var pop = el('div', 'dv-popup xt-popup');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', app.name);
      pop.setAttribute('data-size', P.popup);
      pop.setAttribute('data-layout', P.layout);
      if (o.focus) pop.setAttribute('data-xt-focus', o.focus);
      var head = el('div', 'xt-pop-head');
      if (inside) {
        var bk = iconKey('arrow', 'back', T.back, 'xt-pop-back');
        bk.classList.add('xt-back');
        bk.addEventListener('click', function () {
          ext.show(first);
        });
        head.appendChild(bk);
      }
      if (o.title && !inside) head.appendChild(o.title);
      else {
        var name = el('strong');
        name.appendChild(tile('xt-tile--head'));
        name.appendChild(el('span', null, inside && view ? view.label : app.name));
        head.appendChild(name);
      }
      var keys = el('span', 'xt-pop-keys');
      [].concat(o.keys || []).forEach(function (x) {
        if (x) keys.appendChild(x);
      });
      // single: the other views open from keys in the head.
      if (P.layout === 'single' && !inside && !gate)
        views.slice(1).forEach(function (v) {
          var vk = iconKey(v.icon, 'menu', v.label, 'xt-view-' + v.id);
          var vm = typeof v.mark === 'function' ? v.mark() : v.mark;
          if (vm) vk.replaceChild(vm, vk.firstChild);
          vk.addEventListener('click', function () {
            ext.show(v.id);
          });
          keys.appendChild(vk);
        });
      if (o.settings !== false && (P.settings !== 'options' || typeof app.onOptions === 'function')) {
        var gear = iconKey('settings', 'settings', T.settings, 'xt-pop-settings');
        gear.addEventListener('click', ext.openSettings);
        keys.appendChild(gear);
      }
      if (o.close !== false) {
        var px = iconKey('close', 'close', T.close, 'xt-pop-x');
        px.addEventListener('click', ext.close);
        keys.appendChild(px);
      }
      head.appendChild(keys);
      pop.appendChild(head);
      [].concat(o.before || []).forEach(function (x) {
        if (x) pop.appendChild(x);
      });

      var tabs = null;
      if (P.layout === 'tabs' && views.length > 1 && !gate) {
        tabs = el('div', 'xt-ptabs');
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', say(T.views));
        views.forEach(function (v, i) {
          var on = v.id === cur;
          var mark = typeof v.mark === 'function' ? v.mark() : v.mark;
          var b = button(null, 'xt-ptab-' + v.id, mark ? null : v.label);
          if (mark) {
            b.appendChild(mark);
            b.appendChild(el('span', null, v.label));
          }
          b.setAttribute('role', 'tab');
          b.setAttribute('aria-selected', String(on));
          b.setAttribute('aria-controls', 'xt-ppanel');
          b.tabIndex = on ? 0 : -1;
          b.addEventListener('click', function () {
            ctx.set({ xtView: v.id, xtFocus: 'xt-ptab-' + v.id });
          });
          b.addEventListener('keydown', function (e) {
            var rtl = !!b.closest('[dir="rtl"]');
            var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
            if (e.key === 'Home') step = -i;
            if (e.key === 'End') step = views.length - 1 - i;
            if (step == null) return;
            e.preventDefault();
            var next = views[(i + step + views.length) % views.length];
            ctx.set({ xtView: next.id, xtFocus: 'xt-ptab-' + next.id });
          });
          tabs.appendChild(b);
        });
        if (!o.tabsEnd) pop.appendChild(tabs);
      }

      // The notes of an update (badge-dot) and the site switch, over the view.
      if (S.xtNews && G.whatsNew === 'badge-dot' && app.news) pop.appendChild(newsBanner());
      if (!inside && o.host) {
        var sw = ext.siteToggle({ host: o.host });
        if (sw) {
          sw.classList.add('xt-pop-site');
          pop.appendChild(sw);
        }
      }

      var panel = el('div', 'xt-ppanel');
      panel.id = 'xt-ppanel';
      if (tabs) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-label', view ? view.label : app.name);
      }
      panel.setAttribute('data-scroll', 'xt-pop-' + (gate ? 'gate' : cur || 'list'));
      if (gate) panel.appendChild(gate);
      else if (view) {
        var body = typeof view.body === 'function' ? view.body() : view.body;
        if (body) panel.appendChild(body);
      } else {
        // list: the views, each a row that opens it.
        var rows = el('div', 'xt-vlist');
        rows.setAttribute('role', 'list');
        views.forEach(function (v) {
          var item = el('div');
          item.setAttribute('role', 'listitem');
          var b = button('xt-vrow', 'xt-view-' + v.id);
          var ic = el('span', 'xt-vrow-icon');
          var rm = typeof v.mark === 'function' ? v.mark() : v.mark;
          ic.appendChild(rm || iconOf(ctx, v.icon, 'menu'));
          b.appendChild(ic);
          var txt = el('span', 'xt-vrow-text');
          txt.appendChild(el('span', null, v.label));
          if (v.summary) txt.appendChild(el('small', null, v.summary));
          b.appendChild(txt);
          var ch = iconOf(ctx, 'chevron', 'forward');
          ch.classList.add('xt-vrow-go');
          ch.setAttribute('data-mirror', 'true');
          b.appendChild(ch);
          b.addEventListener('click', function () {
            ext.show(v.id);
          });
          item.appendChild(b);
          rows.appendChild(item);
        });
        panel.appendChild(rows);
      }
      pop.appendChild(panel);
      [].concat(o.after || []).forEach(function (x) {
        if (x) pop.appendChild(x);
      });
      if (tabs && o.tabsEnd) pop.appendChild(tabs);
      if (o.foot && P.popup !== 'compact') {
        var foot = el('div', 'xt-pop-foot');
        foot.appendChild(o.foot);
        pop.appendChild(foot);
      }
      return pop;
    };

    function newsBanner() {
      var box = el('div', 'xt-news-banner');
      box.setAttribute('role', 'status');
      box.appendChild(el('strong', null, say(T.whats.banner, { v: app.news.version || app.version || '' })));
      var ul = el('ul');
      list(app.news.notes).forEach(function (n) {
        ul.appendChild(el('li', null, n));
      });
      box.appendChild(ul);
      var ok = button('xt-link', 'xt-news-ok', T.whats.ok);
      ok.addEventListener('click', function () {
        ctx.set({ xtNews: false, xtFocus: 'xt-pop' });
      });
      box.appendChild(ok);
      return box;
    }

    /* ---------- the extensions menu (the puzzle key) ---------- */

    function extMenu() {
      var box = el('div', 'xt-extmenu');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', T.extensions);
      box.appendChild(el('strong', null, T.extensions));
      var keys = [];
      if (!app.installed) {
        box.appendChild(el('p', 'xt-extnone', T.none));
      } else {
        var row = el('div', 'xt-extrow');
        var open = button(null, 'xt-em-open');
        open.appendChild(tile('xt-tile--box'));
        open.appendChild(el('span', null, app.name));
        open.addEventListener('click', function () {
          ext.open();
        });
        row.appendChild(open);
        var pin = button('xt-pin', 'xt-em-pin');
        pin.setAttribute('aria-pressed', String(ext.isPinned()));
        pin.setAttribute('aria-label', ext.isPinned() ? T.unpin : T.pin);
        pin.appendChild(pinGlyph());
        pin.addEventListener('click', function () {
          ctx.set({ xtPin: !ext.isPinned(), xtFocus: 'xt-em-pin' });
        });
        row.appendChild(pin);
        box.appendChild(row);
        keys.push(open, pin);
        box.appendChild(el('hr'));
        if (P.settings !== 'options') {
          var side = button(null, 'xt-em-side', T.side);
          side.addEventListener('click', ext.openSide);
          box.appendChild(side);
          keys.push(side);
        }
        if (P.settings !== 'side-panel' && typeof app.onOptions === 'function') {
          var opt = button(null, 'xt-em-options', T.options);
          opt.addEventListener('click', ext.openOptions);
          box.appendChild(opt);
          keys.push(opt);
        }
        if (typeof app.onRemove === 'function') {
          var rm = button(null, 'xt-em-remove', T.remove);
          rm.addEventListener('click', function () {
            ctx.set({ xtMenu: false, xtAsk: true });
          });
          box.appendChild(rm);
          keys.push(rm);
        }
      }
      box.addEventListener('keydown', function (e) {
        var i = keys.indexOf(e.target);
        if (i === -1 || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
        e.preventDefault();
        keys[(i + (e.key === 'ArrowDown' ? 1 : keys.length - 1)) % keys.length].focus();
      });
      return box;
    }
    function pinGlyph() {
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      ['M9 3.5h6l-.8 5.5 3.3 3.5v1.5h-11V12.5L9.8 9z', 'M12 14v6.5'].forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1.7');
        p.setAttribute('stroke-linejoin', 'round');
        p.setAttribute('stroke-linecap', 'round');
        svg.appendChild(p);
      });
      return svg;
    }

    /* ---------- the browser's dialogs: remove, install; the permissions explained ---------- */

    function sysDialog(k, title, body, keys, onEsc) {
      var layer = el('div', 'xt-layer');
      var scrim = el('div', 'xt-scrim');
      layer.appendChild(scrim);
      var d = key(el('div', 'xt-dialog xt-sys'), k);
      d.setAttribute('role', 'alertdialog');
      d.setAttribute('aria-modal', 'true');
      d.id = k + '-box';
      var h = el('h2', 'xt-dialog-title', title);
      h.id = k + '-title';
      d.setAttribute('aria-labelledby', h.id);
      d.appendChild(h);
      if (body) d.appendChild(body);
      var row = el('div', 'xt-dialog-keys');
      keys.forEach(function (b) {
        row.appendChild(b);
      });
      d.appendChild(row);
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onEsc();
        } else if (e.key === 'Tab') {
          // The focus stays in the dialog.
          var all = Array.prototype.slice.call(d.querySelectorAll('button:not(:disabled), input, textarea'));
          var i = all.indexOf(e.target);
          if (e.shiftKey && i === 0) {
            e.preventDefault();
            all[all.length - 1].focus();
          } else if (!e.shiftKey && i === all.length - 1) {
            e.preventDefault();
            all[0].focus();
          }
        }
      });
      layer.appendChild(d);
      return layer;
    }
    function sysKey(k, text, main) {
      return button('xt-sysbtn' + (main ? ' xt-sysbtn--main' : ''), k, text);
    }

    function removeAsk() {
      var no = sysKey('xt-ask-no', T.ask.no);
      var yes = sysKey('xt-ask-yes', T.ask.yes, true);
      function cancel() {
        ctx.set({ xtAsk: false, xtFocus: 'dv-puzzle' });
      }
      no.addEventListener('click', cancel);
      yes.addEventListener('click', function () {
        ctx.set({ xtAsk: false, xtPop: false, xtSide: false, xtMenu: false, xtFocus: null });
        if (typeof app.onRemove === 'function') app.onRemove();
      });
      var body = el('p', 'xt-dialog-text', T.ask.body);
      return sysDialog('xt-ask', say(T.ask.title), body, [no, yes], cancel);
    }

    ext.installDialog = function (perms, o) {
      o = o || {};
      var body = el('div', 'xt-dialog-body');
      var head = el('div', 'xt-dialog-app');
      head.appendChild(tile('xt-tile--box'));
      head.appendChild(el('span', null, app.name));
      body.appendChild(head);
      body.appendChild(el('p', 'xt-dialog-text', T.install.can));
      var ul = el('ul', 'xt-perms-plain');
      list(perms).forEach(function (p) {
        ul.appendChild(el('li', null, p.label));
      });
      body.appendChild(ul);
      var no = sysKey('xt-inst-no', T.install.cancel);
      var yes = sysKey('xt-inst-add', T.install.add, true);
      no.addEventListener('click', function () {
        if (typeof o.onCancel === 'function') o.onCancel();
      });
      yes.addEventListener('click', function () {
        if (typeof o.onAdd === 'function') o.onAdd();
      });
      return sysDialog('xt-inst', say(T.install.title), body, [no, yes], function () {
        if (typeof o.onCancel === 'function') o.onCancel();
      });
    };

    ext.permissionExplain = function (perms, o) {
      if (G.permissions !== 'explain') return null;
      o = o || {};
      var layer = el('div', 'xt-layer');
      layer.appendChild(el('div', 'xt-scrim'));
      var d = key(el('div', 'xt-dialog xt-explain'), 'xt-explain');
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      var h = el('h2', 'xt-dialog-title');
      h.id = 'xt-explain-title';
      h.appendChild(tile('xt-tile--box'));
      h.appendChild(el('span', null, say(T.explain.title)));
      d.setAttribute('aria-labelledby', h.id);
      d.appendChild(h);
      d.appendChild(el('p', 'xt-dialog-text', T.explain.lead));
      var ul = el('ul', 'xt-perms');
      list(perms).forEach(function (p) {
        var li = el('li');
        var mark = el('span', 'xt-perm-mark');
        mark.appendChild(iconOf(ctx, p.icon || 'check', 'check'));
        li.appendChild(mark);
        var txt = el('span');
        txt.appendChild(el('strong', null, p.label));
        if (p.why) txt.appendChild(el('span', null, p.why));
        li.appendChild(txt);
        ul.appendChild(li);
      });
      d.appendChild(ul);
      var row = el('div', 'xt-dialog-keys');
      var no = button('xt-btn xt-btn--quiet', 'xt-explain-no', T.explain.cancel);
      var go = button('xt-btn', 'xt-explain-go', T.explain.go);
      no.addEventListener('click', function () {
        if (typeof o.onCancel === 'function') o.onCancel();
      });
      go.addEventListener('click', function () {
        if (typeof o.onGo === 'function') o.onGo();
      });
      row.appendChild(no);
      row.appendChild(go);
      d.appendChild(row);
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (typeof o.onCancel === 'function') o.onCancel();
        } else if (e.key === 'Tab' && (e.target === go || e.target === no)) {
          if (!e.shiftKey && e.target === go) {
            e.preventDefault();
            no.focus();
          } else if (e.shiftKey && e.target === no) {
            e.preventDefault();
            go.focus();
          }
        }
      });
      layer.appendChild(d);
      return layer;
    };

    // The install, as the browser asks it (drawn by ext.browser while S.xtInst is set).
    function installLayer(o) {
      if (S.xtInst === 'explain') {
        var ex = ext.permissionExplain(o.perms, {
          onGo: function () {
            ctx.set({ xtInst: 'dialog' });
          },
          onCancel: function () {
            ctx.set({ xtInst: '', xtFocus: o.k || null });
          }
        });
        if (ex) return ex;
      }
      return ext.installDialog(o.perms, {
        onAdd: function () {
          ctx.set({ xtInst: '', xtFocus: null });
          if (typeof o.onAdd === 'function') o.onAdd();
        },
        onCancel: function () {
          ctx.set({ xtInst: '', xtFocus: o.k || null });
        }
      });
    }

    /* ---------- the side panel and the extension's pages ---------- */

    ext.sidePanel = function (content, o) {
      o = o || {};
      var side = key(el('aside', 'xt-side'), 'xt-side');
      side.setAttribute('aria-label', T.panel.label + ': ' + app.name);
      side.tabIndex = -1;
      var head = el('div', 'xt-side-head');
      var who = el('span', 'xt-side-who');
      who.appendChild(tile('xt-tile--box'));
      who.appendChild(el('span', null, o.title || app.name));
      head.appendChild(who);
      var x = iconKey('close', 'close', T.panel.close, 'xt-side-x');
      x.addEventListener('click', ext.closeSide);
      head.appendChild(x);
      side.appendChild(head);
      var body = el('div', 'xt-side-body');
      body.setAttribute('data-scroll', 'xt-side');
      if (content) body.appendChild(content);
      if (P.settings === 'both' && typeof app.onOptions === 'function') {
        var all = button('xt-link', 'xt-side-all', T.panel.all);
        all.addEventListener('click', ext.openOptions);
        body.appendChild(all);
      }
      side.appendChild(body);
      return side;
    };

    function docHead(cls, title, lead) {
      var head = el('header', cls || 'xt-doc-head');
      head.appendChild(tile('xt-tile--big'));
      var txt = el('div');
      txt.appendChild(el('h2', null, title));
      if (lead) txt.appendChild(el('p', null, lead));
      head.appendChild(txt);
      return head;
    }

    ext.optionsPage = function (sections, o) {
      o = o || {};
      var page = el('main', 'xt-doc xt-options');
      page.setAttribute('aria-label', app.name + ': ' + T.options);
      page.appendChild(docHead(null, app.name + ': ' + T.options, o.lead));
      list(sections).forEach(function (s) {
        if (!s) return;
        var sec = el('section', 'xt-section');
        if (s.id) sec.setAttribute('data-xt-section', s.id);
        var h = el('h3', null, s.title);
        h.id = 'xt-sec-' + s.id;
        sec.setAttribute('aria-labelledby', h.id);
        sec.appendChild(h);
        if (s.note) sec.appendChild(el('p', 'xt-muted', s.note));
        (Array.isArray(s.body) ? s.body : [s.body]).forEach(function (n) {
          if (n) sec.appendChild(n);
        });
        page.appendChild(sec);
      });
      return page;
    };

    function switchRow(k, label, on, flip, sub) {
      var row = el('div', 'xt-switch-row');
      var txt = el('span');
      var name = el('span', null, label);
      name.id = k + '-label';
      txt.appendChild(name);
      if (sub) txt.appendChild(el('small', 'xt-muted', sub));
      row.appendChild(txt);
      var sw = button('xt-switch', k);
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', String(!!on));
      sw.setAttribute('aria-labelledby', name.id);
      sw.addEventListener('click', flip);
      row.appendChild(sw);
      return row;
    }
    ext.switchRow = switchRow;

    ext.siteToggle = function (o) {
      if (G.siteToggle === 'options' || !o || !o.host) return null;
      var host = o.host;
      var on = ext.isOn(host);
      return switchRow(
        'xt-site',
        T.site.on,
        on,
        function () {
          ext.setOn(host, !ext.isOn(host));
          ext.focus('xt-site');
        },
        on ? host : say(T.site.off, { host: host })
      );
    };

    ext.siteList = function (o) {
      if (G.siteToggle === 'popup') return null;
      o = o || {};
      var box = el('div', 'xt-sites');
      box.appendChild(el('p', 'xt-muted', T.site.lead));
      var ul = el('ul');
      list(o.hosts).forEach(function (host, i) {
        var li = el('li');
        li.appendChild(
          switchRow('xt-site-' + i, host, ext.isOn(host), function () {
            ext.setOn(host, !ext.isOn(host));
            ext.focus('xt-site-' + i);
          })
        );
        ul.appendChild(li);
      });
      box.appendChild(ul);
      return box;
    };

    ext.welcome = function (o) {
      if (G.welcome === 'none') return null;
      o = o || {};
      var steps = list(o.steps);
      var page = el('main', 'xt-doc xt-welcome');
      page.setAttribute('data-kind', G.welcome);
      page.setAttribute('aria-label', o.title || app.name);
      page.appendChild(docHead(null, o.title || app.name, o.lead));
      if (G.welcome === 'single') {
        // One card: the last step's key (the first try), the others as short tips.
        var card = el('section', 'xt-section xt-welcome-one');
        var tips = el('ul', 'xt-tips');
        steps.slice(0, -1).forEach(function (s) {
          var li = el('li', null, s.title);
          if (s.done) li.setAttribute('data-done', 'true');
          tips.appendChild(li);
        });
        card.appendChild(tips);
        var last = steps[steps.length - 1];
        if (last && last.action) {
          var go = button('xt-btn', 'xt-step-' + last.id, last.action.label);
          go.addEventListener('click', last.action.run);
          card.appendChild(go);
        }
        page.appendChild(card);
        return page;
      }
      var ol = el('ol', 'xt-steps');
      ol.setAttribute('aria-label', T.welcome.label);
      steps.forEach(function (s, i) {
        var li = el('li', 'xt-step');
        if (s.done) li.setAttribute('data-done', 'true');
        var num = el('span', 'xt-step-n', s.done ? '' : ctx.num(i + 1));
        num.setAttribute('aria-hidden', 'true');
        if (s.done) num.appendChild(iconOf(ctx, 'check', 'check'));
        li.appendChild(num);
        var txt = el('div', 'xt-step-text');
        txt.appendChild(el('small', null, fill(T.welcome.step, { n: ctx.num(i + 1), all: ctx.num(steps.length) })));
        txt.appendChild(el('h3', null, s.title));
        if (s.body) txt.appendChild(el('p', null, s.body));
        if (s.done) txt.appendChild(el('span', 'xt-done', T.welcome.done));
        else if (s.action) {
          var b = button('xt-btn' + (i ? ' xt-btn--quiet' : ''), 'xt-step-' + s.id, s.action.label);
          b.addEventListener('click', s.action.run);
          txt.appendChild(b);
        }
        li.appendChild(txt);
        ol.appendChild(li);
      });
      page.appendChild(ol);
      return page;
    };

    function searchBox(o, k) {
      var form = el('form', 'xt-search');
      form.setAttribute('role', 'search');
      form.appendChild(iconOf(ctx, 'search', 'search'));
      var field = key(el('input'), k);
      field.type = 'search';
      field.placeholder = (o && o.placeholder) || T.newtab.search;
      field.setAttribute('aria-label', field.placeholder);
      form.appendChild(field);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (o && typeof o.onSearch === 'function') o.onSearch(field.value);
      });
      return form;
    }

    ext.newTab = function (o) {
      if (G.newtab === 'none') return null;
      o = o || {};
      var page = el('main', 'xt-doc xt-newtab');
      page.setAttribute('data-kind', G.newtab);
      page.setAttribute('aria-label', T.newtab.label);
      var notice = el('div', 'xt-notice');
      notice.setAttribute('role', 'note');
      notice.appendChild(tile('xt-tile--box'));
      notice.appendChild(el('span', null, say(T.newtab.notice)));
      if (typeof o.onRestore === 'function') {
        var r = button('xt-link', 'xt-nt-restore', T.newtab.restore);
        r.addEventListener('click', o.onRestore);
        notice.appendChild(r);
      }
      page.appendChild(notice);
      if (o.greeting) page.appendChild(el('h2', 'xt-greet', o.greeting));
      page.appendChild(searchBox(o.search, 'xt-nt-search'));
      var widgets = list(o.widgets);
      if (G.newtab === 'minimal') widgets = widgets.slice(0, 1);
      var grid = el('div', 'xt-widgets');
      widgets.forEach(function (w) {
        var box = el('section', 'xt-widget');
        var h = el('h3', null, w.title);
        h.id = 'xt-w-' + w.id;
        box.setAttribute('aria-labelledby', h.id);
        box.appendChild(h);
        if (w.body) box.appendChild(w.body);
        grid.appendChild(box);
      });
      page.appendChild(grid);
      return page;
    };

    // The browser's own new tab page: a search and the most visited sites (letters, no logos).
    ext.browserNewTab = function (o) {
      o = o || {};
      var page = el('main', 'xt-doc xt-newtab xt-newtab--browser');
      page.setAttribute('aria-label', T.newtab.label);
      page.appendChild(searchBox(o.search, 'xt-nt-search'));
      var sites = list(o.sites);
      if (sites.length) {
        var grid = el('div', 'xt-tiles');
        grid.setAttribute('role', 'list');
        grid.setAttribute('aria-label', T.newtab.sites);
        sites.forEach(function (s, i) {
          var item = el('div');
          item.setAttribute('role', 'listitem');
          var b = button('xt-tilekey', 'xt-nt-site-' + i);
          b.appendChild(el('span', null, String(s.label || ' ').charAt(0)));
          b.appendChild(el('small', null, s.label));
          b.addEventListener('click', function () {
            if (typeof s.run === 'function') s.run();
          });
          item.appendChild(b);
          grid.appendChild(item);
        });
        page.appendChild(grid);
      }
      return page;
    };

    ext.whatsNew = function (o) {
      if (G.whatsNew !== 'page') return null;
      o = o || {};
      var news = app.news || { notes: [] };
      var page = el('main', 'xt-doc xt-whatsnew');
      var title = say(T.whats.title, { v: news.version || app.version || '' });
      page.setAttribute('aria-label', title);
      page.appendChild(docHead(null, title));
      var sec = el('section', 'xt-section');
      var ul = el('ul', 'xt-tips');
      list(news.notes).forEach(function (n) {
        ul.appendChild(el('li', null, n));
      });
      sec.appendChild(ul);
      if (typeof o.onDone === 'function') {
        var ok = button('xt-btn', 'xt-news-done', T.whats.ok);
        ok.addEventListener('click', o.onDone);
        sec.appendChild(ok);
      }
      page.appendChild(sec);
      return page;
    };

    ext.uninstall = function (o) {
      if (G.uninstall === 'none') return null;
      o = o || {};
      var page = el('main', 'xt-doc xt-bye');
      page.setAttribute('data-kind', G.uninstall);
      page.setAttribute('aria-label', say(T.bye.title));
      page.appendChild(docHead(null, say(T.bye.title), T.bye.lead));
      if (G.uninstall === 'survey') {
        var sec = el('section', 'xt-section');
        if (S.xtBye) {
          var done = el('p', 'xt-done', T.bye.sent);
          done.setAttribute('role', 'status');
          sec.appendChild(done);
        } else {
          var form = el('form', 'xt-survey');
          var set = el('fieldset');
          set.appendChild(el('legend', null, T.bye.why));
          list(o.reasons).forEach(function (r, i) {
            var lab = el('label', 'xt-radio');
            var input = key(el('input'), 'xt-why-' + i);
            input.type = 'radio';
            input.name = 'xt-why';
            input.checked = S.xtWhy === i;
            input.addEventListener('change', function () {
              ctx.keep({ xtWhy: i });
            });
            lab.appendChild(input);
            lab.appendChild(el('span', null, r));
            set.appendChild(lab);
          });
          form.appendChild(set);
          var more = el('label', 'xt-field');
          more.appendChild(el('span', null, T.bye.more));
          var area = key(el('textarea', 'xt-input'), 'xt-why-more');
          area.rows = 2;
          area.value = S.xtWhyMore || '';
          area.addEventListener('input', function () {
            ctx.keep({ xtWhyMore: area.value });
          });
          more.appendChild(area);
          form.appendChild(more);
          var send = key(el('button', 'xt-btn', T.bye.send), 'xt-why-send');
          send.type = 'submit';
          form.appendChild(send);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            ctx.set({ xtBye: true, xtFocus: 'xt-bye-again' });
          });
          sec.appendChild(form);
        }
        page.appendChild(sec);
      }
      if (typeof o.onReinstall === 'function') {
        var again = button('xt-btn xt-btn--quiet', 'xt-bye-again', T.bye.again);
        again.addEventListener('click', o.onReinstall);
        page.appendChild(again);
      }
      return page;
    };

    /* ---------- what shows inside a web page ---------- */

    ext.inPage = function (anchor, o) {
      o = o || {};
      if (P.inpage === 'none' || !app.installed || !ext.isOn(o.host)) return anchor;
      if (o.k && list(S.xtHid).indexOf(o.k) !== -1) return anchor;
      var actions = list(o.actions);
      function actionKey(a, cls) {
        var b = button(cls || (a.primary ? 'xt-btn' : 'xt-btn xt-btn--quiet'), 'xt-in-' + a.id, a.label);
        b.addEventListener('click', a.run);
        return b;
      }
      function hide() {
        ctx.set(function (s) {
          s.xtHid = list(s.xtHid).concat([o.k || 'in']);
        });
      }
      if (P.inpage === 'inline') {
        var span = el('span', 'xt-inline');
        span.appendChild(anchor);
        var chip = el('span', 'xt-chip');
        chip.appendChild(tile('xt-tile--chip'));
        chip.appendChild(el('span', null, o.title));
        if (actions[0]) chip.appendChild(actionKey(actions[0], 'xt-chip-key'));
        span.appendChild(chip);
        return span;
      }
      if (P.inpage === 'float') {
        var wrap = el('span', 'xt-float-wrap');
        wrap.appendChild(anchor);
        var bar = el('span', 'xt-float');
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', app.name);
        bar.appendChild(tile('xt-tile--chip'));
        bar.appendChild(el('span', 'xt-float-text', o.title));
        actions.forEach(function (a) {
          bar.appendChild(actionKey(a, 'xt-float-key' + (a.primary ? ' xt-float-key--main' : '')));
        });
        var fx = iconKey('close', 'close', T.close, 'xt-in-x');
        fx.classList.add('xt-float-x');
        fx.addEventListener('click', hide);
        bar.appendChild(fx);
        wrap.appendChild(bar);
        return wrap;
      }
      // card: at the window's end corner, drawn by ext.browser.
      var card = el('section', 'xt-card');
      card.setAttribute('aria-label', app.name);
      var head = el('div', 'xt-card-head');
      head.appendChild(tile('xt-tile--box'));
      head.appendChild(el('strong', null, app.name));
      var x = iconKey('close', 'close', T.close, 'xt-in-x');
      x.addEventListener('click', hide);
      head.appendChild(x);
      card.appendChild(head);
      if (o.title) card.appendChild(el('p', 'xt-card-title', o.title));
      list(o.lines).forEach(function (line) {
        card.appendChild(line && line.nodeType ? line : el('p', 'xt-muted', line));
      });
      if (actions.length) {
        var row = el('div', 'xt-card-keys');
        actions.forEach(function (a) {
          row.appendChild(actionKey(a));
        });
        card.appendChild(row);
      }
      cards.push(card);
      return anchor;
    };

    /* ---------- the right-click menu ---------- */

    ext.contextMenu = function (node, o) {
      menusOf[o.k] = o;
      if (!node.getAttribute('data-k')) node.setAttribute('data-k', o.k);
      node.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        e.stopPropagation();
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
      var top = node.closest('.dv-browser');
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
        xtCtx: {
          k: k,
          x: Math.max(4, Math.min(start, w - 228)),
          y: Math.max(4, Math.min(at, h - 220)),
          flip: start > w - 460,
          sub: false
        },
        xtPop: false,
        xtMenu: false
      });
    }
    function menuLayer() {
      var open = S.xtCtx;
      var o = open && menusOf[open.k];
      if (!o) return null;
      var wrap = el('div', 'xt-ctx-layer');
      var catcher = el('div', 'xt-catch');
      function shut() {
        ctx.set({ xtCtx: null, xtFocus: open.k });
      }
      catcher.addEventListener('pointerdown', function () {
        ctx.set({ xtCtx: null });
      });
      catcher.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        ctx.set({ xtCtx: null });
      });
      wrap.appendChild(catcher);
      var menu = key(el('div', 'xt-menu'), 'xt-ctx');
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', o.label || T.menu);
      menu.style.setProperty('inset-inline-start', open.x + 'px');
      menu.style.setProperty('inset-block-start', open.y + 'px');
      var n = 0;
      function item(it, into) {
        if (it === '-') {
          var hr = el('hr');
          hr.setAttribute('role', 'separator');
          into.appendChild(hr);
          return null;
        }
        var b = button('xt-mitem', 'xt-ctx-' + n++);
        b.setAttribute('role', 'menuitem');
        if (it.disabled) b.disabled = true;
        b.appendChild(el('span', 'xt-mlabel', it.label));
        b.addEventListener('click', function () {
          ctx.set({ xtCtx: null, xtFocus: open.k });
          if (typeof it.run === 'function') it.run();
        });
        into.appendChild(b);
        return b;
      }
      var browserItems = o.browser || [{ label: T.browser[0] }, { label: T.browser[1] }, '-', { label: T.browser[2] }];
      browserItems.forEach(function (it) {
        item(it, menu);
      });
      var mine = app.installed && ext.isOn(o.host) ? list(o.items) : [];
      if (mine.length) {
        menu.appendChild(el('hr'));
        if (G.contextMenu === 'single') {
          var one = item(mine[0], menu);
          one.setAttribute('data-ext', 'true');
          one.insertBefore(tile('xt-tile--menu'), one.firstChild);
        } else {
          var holder = el('div', 'xt-subwrap');
          var parent = button('xt-mitem', 'xt-ctx-ext');
          parent.setAttribute('role', 'menuitem');
          parent.setAttribute('aria-haspopup', 'menu');
          parent.setAttribute('aria-expanded', String(!!open.sub));
          parent.setAttribute('data-ext', 'true');
          parent.appendChild(tile('xt-tile--menu'));
          parent.appendChild(el('span', 'xt-mlabel', app.name));
          var arrow = iconOf(ctx, 'chevron', 'forward');
          arrow.classList.add('xt-mgo');
          arrow.setAttribute('data-mirror', 'true');
          parent.appendChild(arrow);
          function openSub() {
            ctx.set(function (s) {
              s.xtCtx = JSON.parse(JSON.stringify(open));
              s.xtCtx.sub = true;
              s.xtFocus = 'xt-sub-0';
            });
          }
          parent.addEventListener('click', openSub);
          holder.appendChild(parent);
          if (open.sub) {
            var sub = key(el('div', 'xt-menu xt-sub'), 'xt-sub');
            sub.setAttribute('role', 'menu');
            sub.setAttribute('aria-label', app.name);
            if (open.flip) sub.setAttribute('data-flip', 'true');
            mine.forEach(function (it, i) {
              var b = button('xt-mitem', 'xt-sub-' + i);
              b.setAttribute('role', 'menuitem');
              b.appendChild(el('span', 'xt-mlabel', it.label));
              b.addEventListener('click', function () {
                ctx.set({ xtCtx: null, xtFocus: open.k });
                if (typeof it.run === 'function') it.run();
              });
              sub.appendChild(b);
            });
            sub.addEventListener('keydown', function (e) {
              var rtl = !!sub.closest('[dir="rtl"]');
              var closeKey = (rtl ? !open.flip : open.flip) ? 'ArrowRight' : 'ArrowLeft';
              if (e.key === closeKey) {
                e.preventDefault();
                e.stopPropagation();
                ctx.set(function (s) {
                  s.xtCtx = JSON.parse(JSON.stringify(open));
                  s.xtCtx.sub = false;
                  s.xtFocus = 'xt-ctx-ext';
                });
              }
            });
            holder.appendChild(sub);
          }
          parent.addEventListener('keydown', function (e) {
            var rtl = !!parent.closest('[dir="rtl"]');
            var openKey = (rtl ? !open.flip : open.flip) ? 'ArrowLeft' : 'ArrowRight';
            if (e.key === openKey || e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              openSub();
            }
          });
          menu.appendChild(holder);
        }
      }
      if (list(o.after).length) {
        menu.appendChild(el('hr'));
        list(o.after).forEach(function (it) {
          item(it, menu);
        });
      }
      menu.addEventListener('keydown', function (e) {
        var inSub = !!(e.target.closest && e.target.closest('.xt-sub'));
        var scope = inSub ? e.target.closest('.xt-sub') : menu;
        var items = Array.prototype.filter.call(scope.querySelectorAll('.xt-mitem'), function (b) {
          return !b.disabled && (inSub || !b.closest('.xt-sub'));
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
          shut();
        }
      });
      wrap.appendChild(menu);
      if (!S.xtFocus || S.xtFocus === open.k)
        Promise.resolve().then(function () {
          if (!menu.isConnected || menu.contains(menu.ownerDocument.activeElement)) return;
          var root = menu.getRootNode();
          if (root && root.activeElement && menu.contains(root.activeElement)) return;
          var first = menu.querySelector('.xt-mitem:not(:disabled)');
          if (first) first.focus({ preventScroll: true });
        });
      return wrap;
    }

    /* ---------- the address bar's suggestions ---------- */

    function omniParts(win, o) {
      var field = win.querySelector('[data-k="dv-url"]');
      if (!field) return;
      var omni = field.parentNode;
      var kw = o.omnibox && G.omnibox === 'on' && app.installed ? o.omnibox : null;
      var on = !!(kw && S.xtOmni);
      var sugs = [];
      if (on) {
        field.value = S.xtQuery || '';
        field.setAttribute('aria-label', say(T.omni.mode));
        var chip = el('span', 'xt-kw');
        chip.appendChild(tile('xt-tile--chip'));
        chip.appendChild(el('span', null, app.name));
        omni.insertBefore(chip, field);
        sugs = typeof kw.suggest === 'function' ? list(kw.suggest(S.xtQuery || '')) : [];
      } else if (typeof S.xtTyped === 'string') field.value = S.xtTyped;
      var hint = kw && !on && typeof S.xtTyped === 'string' && S.xtTyped.trim() === kw.keyword;
      if (on || hint) {
        var box = el('div', 'xt-sugs');
        var lb = key(el('ul'), 'xt-sugs');
        lb.id = 'xt-sugs';
        lb.setAttribute('role', 'listbox');
        lb.setAttribute('aria-label', say(T.omni.label));
        if (hint) {
          var li = el('li', 'xt-sug xt-sug--hint');
          li.setAttribute('role', 'option');
          li.setAttribute('aria-selected', 'false');
          li.id = 'xt-sug-hint';
          li.appendChild(tile('xt-tile--chip'));
          li.appendChild(el('span', null, say(T.omni.hint)));
          lb.appendChild(li);
        }
        var at = Math.min(Number(S.xtSug) || 0, Math.max(0, sugs.length - 1));
        sugs.forEach(function (s, i) {
          var row = el('li', 'xt-sug');
          row.id = 'xt-sug-' + i;
          row.setAttribute('role', 'option');
          row.setAttribute('aria-selected', String(i === at));
          row.appendChild(iconOf(ctx, 'search', 'search'));
          var txt = el('span', 'xt-sug-text');
          txt.appendChild(el('span', null, s.label));
          if (s.detail) txt.appendChild(el('small', null, s.detail));
          row.appendChild(txt);
          row.addEventListener('pointerdown', function (e) {
            e.preventDefault();
          });
          row.addEventListener('click', function () {
            ctx.set({ xtOmni: false, xtQuery: '', xtTyped: null, xtSug: 0, xtFocus: null });
            if (typeof s.run === 'function') s.run();
          });
          lb.appendChild(row);
        });
        box.appendChild(lb);
        omni.appendChild(box);
        field.setAttribute('role', 'combobox');
        field.setAttribute('aria-expanded', 'true');
        field.setAttribute('aria-controls', 'xt-sugs');
        field.setAttribute('aria-autocomplete', 'list');
        if (on && sugs.length) field.setAttribute('aria-activedescendant', 'xt-sug-' + at);
      }
      field.addEventListener('input', function () {
        var v = field.value;
        if (on) {
          ctx.set({ xtQuery: v, xtSug: 0 });
          return;
        }
        if (kw && v.indexOf(kw.keyword + ' ') === 0) {
          ctx.set({ xtOmni: true, xtQuery: v.slice(kw.keyword.length + 1), xtTyped: null, xtSug: 0 });
          return;
        }
        var wasHint = typeof S.xtTyped === 'string' && kw && S.xtTyped.trim() === kw.keyword;
        var isHint = !!(kw && v.trim() === kw.keyword);
        if (isHint !== !!wasHint) ctx.set({ xtTyped: v });
        else ctx.keep({ xtTyped: v });
        if (typeof o.onType === 'function') o.onType(v);
      });
      field.addEventListener('keydown', function (e) {
        if (!on) {
          if (e.key === 'Escape' && typeof S.xtTyped === 'string') {
            e.preventDefault();
            e.stopPropagation();
            ctx.set({ xtTyped: null });
          }
          return;
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!sugs.length) return;
          var cur = Math.min(Number(S.xtSug) || 0, sugs.length - 1);
          ctx.set({ xtSug: (cur + (e.key === 'ArrowDown' ? 1 : sugs.length - 1)) % sugs.length });
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          ctx.set({ xtOmni: false, xtQuery: '', xtTyped: null, xtSug: 0 });
        } else if (e.key === 'Backspace' && !field.value) {
          e.preventDefault();
          ctx.set({ xtOmni: false, xtQuery: '', xtTyped: kw.keyword, xtSug: 0 });
        }
      });
    }

    /* ---------- the browser ---------- */

    ext.browser = function (o) {
      o = o || {};
      var opts = {};
      Object.keys(o).forEach(function (k) {
        opts[k] = o[k];
      });
      var tools = list(o.tools).slice();
      if (app.installed && ext.isPinned()) tools.unshift(ext.action(o.action));
      opts.tools = tools;
      opts.onExtensions = function () {
        // Opened, the menu takes the focus on its first key (the arrows move in it, Esc gives it back).
        ctx.set({ xtMenu: !S.xtMenu, xtPop: false, xtCtx: null, xtFocus: S.xtMenu ? 'dv-puzzle' : 'xt-em-open' });
      };
      opts.onGo = function (text) {
        if (S.xtOmni && o.omnibox) {
          var sugs = typeof o.omnibox.suggest === 'function' ? list(o.omnibox.suggest(S.xtQuery || '')) : [];
          var s = sugs[Math.min(Number(S.xtSug) || 0, sugs.length - 1)];
          ctx.set({ xtOmni: false, xtQuery: '', xtTyped: null, xtSug: 0, xtFocus: null });
          if (s && typeof s.run === 'function') s.run();
          return;
        }
        ctx.keep({ xtTyped: null });
        if (typeof o.onGo === 'function') o.onGo(text);
      };
      var overlay = list(o.overlay).slice();
      cards.forEach(function (c) {
        overlay.push(c);
      });
      if (app.installed && S.xtPop && typeof o.popup === 'function') overlay.push(o.popup());
      if (S.xtMenu) overlay.push(extMenu());
      var cm = menuLayer();
      if (cm) overlay.push(cm);
      if (S.xtAsk && app.installed) overlay.push(removeAsk());
      if (S.xtInst && o.install) overlay.push(installLayer(o.install));
      opts.overlay = overlay;
      var win = H.devices ? H.devices.browser(ctx, opts) : el('section', 'dv-window dv-browser');
      win.classList.add('xt-browser');
      win.setAttribute('data-xt-look', P.browser);
      var puzzle = win.querySelector('[data-k="dv-puzzle"]');
      if (puzzle) {
        puzzle.setAttribute('aria-haspopup', 'dialog');
        puzzle.setAttribute('aria-expanded', String(!!S.xtMenu));
      }

      // The side panel beside the page (over it on a narrow window).
      var page = win.querySelector('.dv-page');
      if (page && app.installed && S.xtSide && typeof o.side === 'function') {
        var split = el('div', 'xt-split');
        page.parentNode.insertBefore(split, page);
        split.appendChild(page);
        split.appendChild(ext.sidePanel(o.side(), { title: o.sideTitle }));
      }

      // «safari»: one compact row (the window keys, back and forward, the address field with the extensions beside
      // it, a new tab) over a row of tabs.
      if (P.browser === 'safari') {
        var strip = win.querySelector('.dv-tabstrip');
        var bar = win.querySelector('.dv-toolbar');
        if (strip && bar) {
          var lights = strip.querySelector('.dv-lights');
          if (lights) bar.insertBefore(lights, bar.firstChild);
          var add = strip.querySelector('[data-k="dv-tab-new"]');
          var omniBox = bar.querySelector('.dv-omni');
          var reload = bar.querySelector('[data-k="dv-reload"]');
          if (reload && omniBox) omniBox.appendChild(reload);
          var tl = bar.querySelector('.dv-tools');
          if (tl && omniBox) bar.insertBefore(tl, omniBox.nextSibling);
          if (add) bar.appendChild(add);
          win.insertBefore(bar, strip);
        }
      }

      omniParts(win, o);

      // A click outside closes the popup and the extensions menu, as in a real browser; only what was open when the
      // click began (a menu item that opens the popup keeps it open).
      var atStart = null;
      win.addEventListener(
        'click',
        function () {
          atStart = { pop: !!S.xtPop, menu: !!S.xtMenu };
        },
        true
      );
      win.addEventListener('click', function (e) {
        var t = e.target;
        var was = atStart || { pop: true, menu: true };
        atStart = null;
        if (!t || !t.closest) return;
        var patch = {};
        if (was.menu && S.xtMenu && !t.closest('.xt-extmenu') && !t.closest('[data-k="dv-puzzle"]'))
          patch.xtMenu = false;
        if (
          was.pop &&
          S.xtPop &&
          !t.closest('.xt-popup') &&
          !t.closest('[data-k="xt-action"]') &&
          !t.closest('.xt-extmenu') &&
          !t.closest('.xt-layer')
        )
          patch.xtPop = false;
        if (S.xtOmni && !t.closest('.dv-omni')) {
          patch.xtOmni = false;
          patch.xtQuery = '';
        }
        if (Object.keys(patch).length) ctx.set(patch);
      });
      win.addEventListener('keydown', function (e) {
        if (e.defaultPrevented || e.key !== 'Escape') return;
        if (S.xtMenu) ctx.set({ xtMenu: false, xtFocus: 'dv-puzzle' });
        else if (S.xtPop) ext.close();
        else return;
        e.preventDefault();
      });

      settleAll(win);
      if (LAST) LAST.set(S, win);
      focusLater(win);
      return win;
    };

    // A menu, a card or a dialog already on screen does not play its entrance again.
    function settleAll(win) {
      var seen = list(S.xtSeen);
      var now = [];
      var fresh = [];
      Array.prototype.forEach.call(
        win.querySelectorAll('.xt-extmenu, .xt-menu, .xt-card, .xt-dialog, .xt-side, .xt-sugs, .xt-float'),
        function (n) {
          var name = n.className + '|' + (n.getAttribute('data-k') || '');
          now.push(name);
          if (seen.indexOf(name) !== -1) n.classList.add('dv-still');
          else fresh.push(n);
        }
      );
      S.xtSeen = now;
      // A dialog that has just opened takes the focus (its main key).
      fresh.forEach(function (n) {
        if (!n.classList.contains('xt-dialog')) return;
        Promise.resolve().then(function () {
          if (!n.isConnected) return;
          var main = n.querySelector('.xt-sysbtn--main, .xt-btn:not(.xt-btn--quiet)') || n.querySelector('button');
          if (main) main.focus({ preventScroll: true });
        });
      });
    }

    // The focus the last action asked for (the popup just opened, a menu closed), once the drawing is on screen.
    function focusLater(win) {
      if (!S.xtFocus) return;
      Promise.resolve().then(function () {
        if (!win.isConnected || !S.xtFocus) return;
        var want = S.xtFocus;
        S.xtFocus = null;
        var n;
        if (want === 'xt-pop') {
          var pop = win.querySelector('.xt-popup');
          var own = pop && pop.getAttribute('data-xt-focus');
          n =
            (own && pop.querySelector('[data-k="' + own + '"]')) ||
            (pop &&
              (pop.querySelector('.xt-ptabs [aria-selected="true"]') ||
                pop.querySelector('.xt-ppanel :is(input, textarea, select, button:not(:disabled))') ||
                pop.querySelector('button')));
        } else if (want === 'xt-side') {
          n = win.querySelector('.xt-side');
        } else n = win.querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: true });
      });
    }

    /* ---------- the computer around it ---------- */

    ext.frame = function (o) {
      o = o || {};
      var mac = H.devices ? H.devices.mac : null;
      if (!mac) return o.window || el('div');
      return mac(ctx, {
        app: o.app,
        glyph: 'browser',
        menus: o.menus || [],
        window: o.window,
        dock: o.dock || [
          'files',
          'mail',
          'messages',
          { glyph: 'browser', label: o.app, open: true, tone: 'info' },
          'calendar',
          'music',
          'photos',
          'notes',
          'settings',
          'trash'
        ]
      });
    };

    return ext;
  }

  var CSS = [
    // Icons in the kit's small boxes keep to the text, without the identity's icon frame.
    '.xt-browser .hw-icon, .xt-doc .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    // The extension's icon: a line icon (glyph, today's), on a color, a letter, or drawn in a ring (outline).
    '.xt-tile { display: inline-grid; place-items: center; flex: none; inline-size: 18px; block-size: 18px; color: var(--color-accent-text); }',
    '.xt-tile > .hw-icon, .xt-tile > .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.xt-tile[data-icon="glyph-on-color"], .xt-tile[data-icon="letter"] { inline-size: 22px; block-size: 22px; border-radius: 6px; color: var(--color-on-primary); background: var(--color-primary); }',
    '.xt-tile[data-icon="outline"] { inline-size: 22px; block-size: 22px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px currentColor; }',
    '.xt-tile:not([data-icon="glyph"]) > .hw-icon, .xt-tile:not([data-icon="glyph"]) > .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.xt-letter { font-family: var(--font-heading); font-size: 13px; font-weight: 700; line-height: 1; }',
    '.xt-tile--box[data-icon="glyph"] { inline-size: 22px; block-size: 22px; border-radius: 6px; color: var(--color-on-primary); background: var(--color-primary); }',
    '.xt-tile--box[data-icon="glyph"] > .hw-icon, .xt-tile--box[data-icon="glyph"] > .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.xt-tile--big { inline-size: 3rem !important; block-size: 3rem !important; border-radius: var(--radius-lg) !important; color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.xt-tile--big[data-icon="outline"] { color: var(--color-accent-text); background: var(--color-background); }',
    '.xt-tile--big > .hw-icon, .xt-tile--big > .dv-glyph { inline-size: 1.5rem !important; block-size: 1.5rem !important; }',
    '.xt-tile--big .xt-letter { font-size: 1.4rem; }',
    '.xt-tile--chip, .xt-tile--menu { transform: scale(0.82); }',
    // The toolbar key, its badge (count or dot) and the news dot.
    '.xt-action { position: relative; }',
    '.xt-action[aria-expanded="true"], .xt-browser .dv-tool[data-k="dv-puzzle"][aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.xt-badge { position: absolute; inset-block-start: 0; inset-inline-end: -3px; min-inline-size: 17px; block-size: 15px; padding-inline: 4px; border-radius: 8px; color: var(--color-on-primary); background: var(--color-primary); box-shadow: 0 0 0 1.5px var(--color-background); font-family: var(--font-numerals); font-size: 10px; font-weight: 700; line-height: 15px; text-align: center; font-variant-numeric: tabular-nums; pointer-events: none; }',
    '.xt-badge[data-color="danger"] { color: var(--color-background); background: var(--color-danger); }',
    '.xt-badge[data-color="neutral"] { color: var(--color-background); background: var(--color-on-surface); }',
    '.xt-badge[data-dot="true"] { inset-block-start: 3px; inset-inline-end: 3px; min-inline-size: 0; inline-size: 9px; block-size: 9px; padding: 0; border-radius: 50%; }',
    '.xt-newsdot { position: absolute; inset-block-end: 3px; inset-inline-start: 3px; inline-size: 8px; block-size: 8px; border-radius: 50%; background: var(--color-info); box-shadow: 0 0 0 1.5px var(--color-background); pointer-events: none; }',
    // The popup (the frames' .dv-popup: under its key, its own scrolling panel): standard (today's), compact, wide.
    '.xt-popup { font-size: var(--sc-small, 0.875rem); line-height: 1.45; color: var(--color-on-surface); }',
    '.xt-popup[data-size="compact"] { inline-size: min(300px, calc(100% - 20px)); }',
    '.xt-popup[data-size="wide"] { inline-size: min(460px, calc(100% - 20px)); }',
    '.xt-pop-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-3) var(--space-2); padding-inline: var(--space-4) var(--space-3); }',
    '.xt-popup[data-size="compact"] .xt-pop-head { padding-block: var(--space-2) var(--space-1); padding-inline: var(--space-3) var(--space-2); }',
    '.xt-pop-head strong { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-body, 1rem); overflow-wrap: anywhere; }',
    '.xt-pop-keys { display: flex; align-items: center; gap: 2px; flex: none; }',
    '.xt-iconkey { display: inline-grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; padding: 0; color: var(--color-muted-text); background: transparent; border: 0; border-radius: 50%; cursor: pointer; transition: background-color 0.15s ease-out; }',
    '.xt-iconkey:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.xt-iconkey .hw-icon, .xt-iconkey .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.scene[dir="rtl"] .xt-back .hw-icon, .scene[dir="rtl"] .xt-back .dv-glyph, .scene[dir="rtl"] .xt-mgo, .scene[dir="rtl"] .xt-vrow-go { transform: scaleX(-1); }',
    '.xt-ptabs { flex: none; display: flex; gap: 2px; margin-inline: var(--space-4); padding: 3px; background: var(--color-surface); border-radius: var(--radius-md); }',
    '.xt-ptabs > button { flex: 1; min-inline-size: 0; padding-block: var(--space-1); color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-sm); text-align: center; cursor: pointer; transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.xt-ptabs > button[aria-selected="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.xt-ppanel { flex: 1 1 auto; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); }',
    '.xt-popup[data-size="compact"] .xt-ppanel { gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); }',
    '.xt-pop-foot { flex: none; display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-muted-text); border-block-start: 1px solid var(--color-border); }',
    '.xt-pop-foot > * { display: contents; }',
    '.xt-pop-site { flex: none; margin-inline: var(--space-4); margin-block-start: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.xt-popup[data-size="compact"] .xt-pop-site { margin-inline: var(--space-3); }',
    // list: the views as rows.
    '.xt-vlist { display: grid; gap: 2px; }',
    '.xt-vrow { display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-2); color: inherit; background: none; border: 0; border-radius: var(--radius-md); text-align: start; cursor: pointer; }',
    '.xt-vrow:hover { background: var(--color-surface); }',
    '.xt-vrow-icon { display: grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; border-radius: var(--radius-md); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.xt-vrow-icon .hw-icon, .xt-vrow-icon .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.xt-vrow-text { display: grid; flex: 1; min-inline-size: 0; font-weight: 700; }',
    '.xt-vrow-text small { color: var(--color-muted-text); font-weight: 400; }',
    '.xt-vrow-go { inline-size: 14px; block-size: 14px; color: var(--color-muted-text); }',
    // The notes of an update in the popup.
    '.xt-news-banner { flex: none; display: grid; gap: var(--space-1); margin-inline: var(--space-4); margin-block-start: var(--space-2); padding: var(--space-2) var(--space-3); background: color-mix(in srgb, var(--color-info) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-info) 35%, var(--color-background)); border-radius: var(--radius-md); }',
    '.xt-news-banner ul { margin: 0; padding-inline-start: 1.2em; }',
    '.xt-news-banner .xt-link { justify-self: start; }',
    // The extensions menu under the puzzle key.
    '.xt-extmenu { position: absolute; z-index: 55; inset-block-start: 86px; inset-inline-end: 10px; display: grid; gap: 2px; inline-size: min(18rem, calc(100% - 20px)); padding: 8px; border-radius: 14px; color: var(--color-on-surface); background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); box-shadow: 0 18px 50px -12px color-mix(in srgb, var(--color-neutral-950) 40%, transparent); font-size: 13px; animation: dv-pop-in 0.18s cubic-bezier(0.2, 0.8, 0.3, 1.2); }',
    '.xt-extmenu > strong { padding-block: 4px 6px; padding-inline: 8px; }',
    '.xt-extnone { margin: 0; padding: 4px 8px 8px; color: var(--color-muted-text); }',
    '.xt-extrow { display: flex; align-items: center; gap: 4px; }',
    '.xt-extrow > button:first-child, .xt-extmenu > button { display: flex; align-items: center; gap: 8px; flex: 1; min-inline-size: 0; padding-block: 6px; padding-inline: 8px; color: inherit; border: 0; border-radius: 8px; background: none; text-align: start; cursor: default; }',
    '.xt-extrow > button:first-child:hover, .xt-extmenu > button:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.xt-pin { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-muted-text); cursor: default; }',
    '.xt-pin:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.xt-pin[aria-pressed="true"] { color: var(--color-accent-text); }',
    '.xt-pin[aria-pressed="true"] path { fill: currentColor; }',
    '.xt-pin svg { inline-size: 17px; block-size: 17px; }',
    '.xt-extmenu hr { inline-size: 100%; margin-block: 4px; border: 0; border-block-start: 1px solid var(--color-border); }',
    // The browser's right-click menu, in the computer's own look, the extension's item(s) after a line.
    '.xt-ctx-layer { position: absolute; z-index: 70; inset: 0; pointer-events: none; }',
    '.xt-catch { position: absolute; inset: 0; pointer-events: auto; }',
    '.xt-menu { position: absolute; z-index: 1; display: grid; min-inline-size: 13rem; max-inline-size: calc(100% - 8px); padding: 5px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 88%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: 10px; box-shadow: 0 16px 40px -8px color-mix(in srgb, var(--color-neutral-950) 32%, transparent); font-size: 13px; line-height: 1.45; pointer-events: auto; animation: xt-pop 0.12s ease-out; }',
    '@keyframes xt-pop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }',
    '.xt-mitem { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: 3px; padding-inline: 8px; color: inherit; border: 0; border-radius: 5px; background: transparent; text-align: start; white-space: nowrap; cursor: default; }',
    '.xt-mitem:hover:not(:disabled), .xt-mitem:focus-visible, .xt-mitem[aria-expanded="true"] { color: var(--color-on-primary); background: var(--color-primary); outline: 0; }',
    '.xt-mitem:hover .xt-tile, .xt-mitem:focus-visible .xt-tile, .xt-mitem[aria-expanded="true"] .xt-tile { color: inherit; }',
    '.xt-mitem:disabled { opacity: 0.4; }',
    '.xt-mitem[data-ext="true"] { font-weight: 700; }',
    '.xt-mlabel { flex: 1; }',
    '.xt-mgo { inline-size: 12px; block-size: 12px; }',
    '.xt-menu hr { inline-size: calc(100% - 16px); margin-block: 4px; margin-inline: 8px; border: 0; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.xt-subwrap { position: relative; }',
    '.xt-sub { inset-block-start: -5px; inset-inline-start: calc(100% + 4px); min-inline-size: 12rem; }',
    '.xt-sub[data-flip="true"] { inset-inline-start: auto; inset-inline-end: calc(100% + 4px); }',
    // The browser's dialogs (neutral: no color of the extension's) and the extension's own (the permissions).
    '.xt-layer { position: absolute; z-index: 80; inset: 0; display: grid; justify-items: center; align-items: start; padding: 64px 12px 12px; }',
    '.xt-scrim { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 28%, transparent); }',
    '.xt-dialog { position: relative; display: grid; gap: var(--space-3); inline-size: min(380px, 100%); max-block-size: 100%; overflow: auto; padding: 20px; color: var(--color-on-surface); background: var(--color-background); border-radius: 12px; box-shadow: 0 24px 60px -12px rgb(0 0 0 / 0.45); font-size: 14px; line-height: 1.45; animation: dv-pop-in 0.18s cubic-bezier(0.2, 0.8, 0.3, 1.2); }',
    '.xt-dialog-title { display: flex; align-items: center; gap: var(--space-2); margin: 0; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }',
    '.xt-dialog-text { margin: 0; color: var(--color-muted-text); }',
    '.xt-dialog-body { display: grid; gap: var(--space-2); }',
    '.xt-dialog-app { display: flex; align-items: center; gap: var(--space-2); font-weight: 600; }',
    '.xt-perms-plain { margin: 0; padding-inline-start: 1.2em; }',
    '.xt-dialog-keys { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); }',
    '.xt-sysbtn { min-block-size: 34px; padding-inline: 16px; color: var(--color-on-surface); background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-on-surface) 30%, transparent); border-radius: 999px; font: inherit; font-weight: 600; cursor: default; }',
    '.xt-sysbtn--main { color: var(--color-background); background: var(--color-on-surface); border-color: var(--color-on-surface); }',
    '.xt-explain { inline-size: min(440px, 100%); padding: var(--space-5); font-size: var(--sc-small, 0.875rem); border-radius: var(--radius-lg); }',
    '.xt-explain .xt-dialog-title { font-family: var(--font-heading); font-size: var(--sc-h3, 1.15rem); font-weight: 700; }',
    '.xt-perms { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.xt-perms > li { display: flex; gap: var(--space-3); align-items: flex-start; }',
    '.xt-perms > li > span:last-child { display: grid; gap: 2px; min-inline-size: 0; }',
    '.xt-perms > li > span:last-child > span { color: var(--color-muted-text); }',
    '.xt-perm-mark { display: grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 50%; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.xt-perm-mark .hw-icon, .xt-perm-mark .dv-glyph { inline-size: 15px; block-size: 15px; }',
    // The extension's keys and fields (its own look: the identity's).
    '.xt-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-block-size: 36px; padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-primary); background: var(--color-primary); border: 1px solid var(--color-primary); border-radius: var(--radius-md); font: inherit; font-weight: 700; cursor: pointer; transition: filter 0.15s ease-out; }',
    '.xt-btn:hover { filter: brightness(1.06); }',
    '.xt-btn--quiet { color: var(--color-on-surface); background: var(--color-background); border-color: var(--color-control-border); }',
    '.xt-btn--quiet:hover { filter: none; background: var(--color-surface); }',
    '.xt-link { padding: 0; color: var(--color-accent-text); background: transparent; border: 0; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '.xt-muted { color: var(--color-muted-text); }',
    '.xt-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.xt-switch-row > span { display: grid; gap: 2px; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.xt-switch { position: relative; flex: none; inline-size: 2.4em; block-size: 1.4em; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-control-border); cursor: pointer; transition: background-color 0.15s ease-out; }',
    '.xt-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1em; block-size: 1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.15s ease-out; }',
    '.xt-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.xt-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.2em); }',
    '.xt-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; }',
    '.xt-field { display: grid; gap: var(--space-1); }',
    '.xt-field > span { font-weight: 700; }',
    // The side panel: the browser's header (neutral), the extension's content.
    '.xt-split { position: relative; display: flex; flex: 1; min-block-size: 0; }',
    '.xt-split > .dv-page { flex: 1; min-inline-size: 0; }',
    '.xt-side { display: flex; flex-direction: column; flex: none; inline-size: min(320px, 45%); min-block-size: 0; color: var(--color-on-surface); background: var(--color-background); border-inline-start: 1px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); font-size: var(--sc-small, 0.875rem); line-height: 1.45; animation: xt-side-in 0.2s ease-out; }',
    '.xt-side:focus { outline: none; }',
    '@keyframes xt-side-in { from { opacity: 0; transform: translateX(12px); } }',
    '.xt-side-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px 6px 12px; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-surface)); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); font-size: 13px; }',
    '.xt-side-who { display: flex; align-items: center; gap: 8px; min-inline-size: 0; font-weight: 600; }',
    '.xt-side-body { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); }',
    '.xt-side-body > .xt-link { justify-self: start; }',
    // The extension's pages: options, welcome, new tab, news, goodbye.
    '.xt-doc { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-inline-size: 44rem; min-block-size: 100%; margin-inline: auto; padding: var(--space-5); font-size: var(--sc-body, 1rem); line-height: var(--line-height); color: var(--color-on-surface); background: var(--color-background); }',
    '.xt-welcome, .xt-newtab[data-kind="dashboard"] { max-inline-size: 60rem; }',
    '.xt-doc-head { display: flex; align-items: center; gap: var(--space-3); }',
    '.xt-doc-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2, 1.5rem); line-height: 1.3; overflow-wrap: anywhere; }',
    '.xt-doc-head p { margin: 0; color: var(--color-muted-text); }',
    '.xt-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.xt-section h3 { margin: 0; font-size: var(--sc-h3, 1.15rem); }',
    '.xt-section > .xt-btn { justify-self: start; }',
    '.xt-sites { display: grid; gap: var(--space-2); }',
    '.xt-sites > p { margin: 0; }',
    '.xt-sites ul { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.xt-sites li { padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.xt-sites li:last-child { border-block-end: 0; }',
    '.xt-steps { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); margin: 0; padding: 0; list-style: none; }',
    '.xt-step { display: flex; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.xt-step[data-done="true"] { border-color: color-mix(in srgb, var(--color-success) 45%, var(--color-border)); }',
    '.xt-step-n { display: grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: 50%; color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; font-family: var(--font-numerals); }',
    '.xt-step[data-done="true"] .xt-step-n { color: var(--color-background); background: var(--color-success); }',
    '.xt-step-n .hw-icon, .xt-step-n .dv-glyph { inline-size: 1rem; block-size: 1rem; }',
    '.xt-step-text { display: grid; align-content: start; justify-items: start; gap: var(--space-2); min-inline-size: 0; }',
    '.xt-step-text small { color: var(--color-muted-text); }',
    '.xt-step-text h3 { margin: 0; font-size: var(--sc-h3, 1.15rem); }',
    '.xt-step-text p { margin: 0; color: var(--color-muted-text); }',
    '.xt-done { color: var(--color-success); font-weight: 700; }',
    '.xt-tips { display: grid; gap: var(--space-2); margin: 0; padding-inline-start: 1.2em; }',
    '.xt-tips li[data-done="true"] { color: var(--color-muted-text); text-decoration: line-through; }',
    '.xt-notice { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small, 0.875rem); }',
    '.xt-notice > span:nth-child(2) { flex: 1 1 12rem; }',
    '.xt-greet { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2, 1.5rem); text-align: center; }',
    '.xt-search { display: flex; align-items: center; gap: var(--space-2); inline-size: min(32rem, 100%); justify-self: center; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); box-shadow: var(--shadow-sm); }',
    '.xt-search .hw-icon, .xt-search .dv-glyph { inline-size: 1.1em; block-size: 1.1em; }',
    '.xt-search > input { flex: 1; min-inline-size: 0; color: var(--color-on-surface); background: transparent; border: 0; outline: 0; font: inherit; }',
    '.xt-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.xt-widgets { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }',
    '.xt-newtab[data-kind="minimal"] .xt-widgets { inline-size: min(32rem, 100%); justify-self: center; grid-template-columns: minmax(0, 1fr); }',
    '.xt-widget { display: grid; align-content: start; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); font-size: var(--sc-small, 0.875rem); }',
    '.xt-widget h3 { margin: 0; font-size: var(--sc-body, 1rem); }',
    '.xt-newtab--browser { align-content: center; justify-items: center; }',
    '.xt-tiles { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(4.5rem, 1fr)); inline-size: min(32rem, 100%); }',
    '.xt-tilekey { display: grid; gap: var(--space-1); justify-items: center; inline-size: 100%; padding: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-md); font-size: var(--sc-small, 0.875rem); cursor: pointer; }',
    '.xt-tilekey:hover { background: var(--color-surface); }',
    '.xt-tilekey > span { display: grid; place-items: center; inline-size: 2.6rem; block-size: 2.6rem; border-radius: 50%; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-background)); font-weight: 700; }',
    '.xt-survey { display: grid; gap: var(--space-3); }',
    '.xt-survey fieldset { display: grid; gap: var(--space-2); margin: 0; padding: 0; border: 0; }',
    '.xt-survey legend { margin-block-end: var(--space-2); padding: 0; font-weight: 700; }',
    '.xt-radio { display: flex; align-items: center; gap: var(--space-2); }',
    '.xt-radio input { inline-size: 1.05em; block-size: 1.05em; margin: 0; accent-color: var(--color-primary); }',
    '.xt-survey > .xt-btn, .xt-bye > .xt-btn { justify-self: start; }',
    // What shows inside a page: a floating bar under its anchor, a card at the window's end corner, a chip inline.
    '.xt-float-wrap { position: relative; display: inline-block; }',
    '.xt-float { position: absolute; z-index: 5; inset-block-start: calc(100% + 6px); inset-inline-start: 0; display: flex; align-items: center; gap: 4px; inline-size: max-content; max-inline-size: min(26rem, 80cqi); padding: 4px; color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-family: var(--font-body); font-size: var(--sc-small, 0.875rem); font-weight: 400; line-height: 1.4; animation: xt-pop 0.16s ease-out; }',
    '.xt-float .xt-tile { color: inherit; margin-inline: 4px 2px; }',
    '.xt-float-text { padding-inline: 2px 6px; white-space: normal; }',
    '.xt-float-key { flex: none; padding-block: 3px; padding-inline: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-sm); font: inherit; white-space: nowrap; cursor: pointer; }',
    '.xt-float-key:hover { background: color-mix(in srgb, var(--color-background) 18%, transparent); }',
    '.xt-float-key--main { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.xt-float-key--main:hover { background: var(--color-primary); filter: brightness(1.08); }',
    '.xt-float-x { inline-size: 24px; block-size: 24px; color: inherit; }',
    '.xt-float-x:hover { color: inherit; background: color-mix(in srgb, var(--color-background) 18%, transparent); }',
    '.xt-card { position: absolute; z-index: 40; inset-block-end: 14px; inset-inline-end: 14px; display: grid; gap: var(--space-2); inline-size: min(300px, calc(100% - 28px)); padding: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small, 0.875rem); line-height: 1.45; animation: xt-pop 0.18s ease-out; }',
    '.xt-browser:has(.xt-split > .xt-side) .xt-card { inset-inline-end: calc(min(320px, 45%) + 14px); }',
    '.xt-card-head { display: flex; align-items: center; gap: var(--space-2); }',
    '.xt-card-head strong { flex: 1; min-inline-size: 0; font-family: var(--font-heading); }',
    '.xt-card-title { margin: 0; font-weight: 700; }',
    '.xt-card p { margin: 0; }',
    '.xt-card-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.xt-inline { display: inline; }',
    '.xt-chip { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-inline-start: 8px; padding-block: 2px; padding-inline: 6px 10px; vertical-align: middle; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-background)); border-radius: var(--radius-full); font-family: var(--font-body); font-size: var(--sc-small, 0.875rem); font-weight: 400; line-height: 1.4; }',
    '.xt-chip-key { padding: 0; margin-inline-start: 4px; color: var(--color-accent-text); background: transparent; border: 0; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    // The address bar: the keyword's chip, the suggestions under the field.
    '.xt-browser .dv-omni { position: relative; }',
    '.xt-kw { display: inline-flex; align-items: center; gap: 4px; flex: none; padding-block: 2px; padding-inline: 4px 8px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); border-radius: 999px; font-size: 12.5px; font-weight: 600; }',
    '.xt-sugs { position: absolute; z-index: 60; inset-block-start: calc(100% + 4px); inset-inline: 0; padding: 6px; color: var(--color-on-surface); background: var(--color-background); border-radius: 14px; box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 12%, transparent), 0 18px 40px -12px rgb(0 0 0 / 0.35); font-size: 14px; animation: xt-pop 0.12s ease-out; }',
    '.xt-sugs ul { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.xt-sug { display: flex; align-items: center; gap: 10px; padding-block: 6px; padding-inline: 10px; border-radius: 8px; cursor: default; }',
    '.xt-sug .hw-icon, .xt-sug .dv-glyph { inline-size: 15px; block-size: 15px; color: var(--color-muted-text); }',
    '.xt-sug[aria-selected="true"], .xt-sug:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.xt-sug--hint { color: var(--color-muted-text); }',
    '.xt-sug-text { display: flex; flex-wrap: wrap; gap: 0 8px; min-inline-size: 0; }',
    '.xt-sug-text small { color: var(--color-muted-text); }',
    // «safari»: one compact row over the tabs; the extensions beside the address field.
    '.xt-browser[data-xt-look="safari"] .dv-toolbar { gap: 6px; padding-block: 8px; padding-inline: 12px; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-surface)); border-block-end: 0; }',
    '.xt-browser[data-xt-look="safari"] .dv-toolbar > .dv-lights { margin-inline-end: 10px; }',
    '.xt-browser[data-xt-look="safari"] .dv-omni { block-size: 32px; border-radius: 9px; background: var(--color-background); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.xt-browser[data-xt-look="safari"] .dv-omni .dv-tool { inline-size: 26px; block-size: 26px; }',
    '.xt-browser[data-xt-look="safari"] .dv-me { display: none; }',
    '.xt-browser[data-xt-look="safari"] .dv-tabstrip { align-items: center; gap: 0; min-block-size: 34px; padding-block: 4px; padding-inline: 12px; background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.xt-browser[data-xt-look="safari"] .dv-tabs { align-items: stretch; gap: 4px; }',
    '.xt-browser[data-xt-look="safari"] .dv-tab { flex: 1 1 0; block-size: 26px; border-radius: 7px; justify-content: center; }',
    '.xt-browser[data-xt-look="safari"] .dv-tab.is-on { box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 14%, transparent), 0 1px 2px rgb(0 0 0 / 0.08); }',
    '.xt-browser[data-xt-look="safari"] .dv-tab-key { justify-content: center; }',
    '.xt-browser[data-xt-look="safari"] .dv-tab-title { flex: 0 1 auto; }',
    '.xt-browser[data-xt-look="safari"] .dv-popup, .xt-browser[data-xt-look="safari"] .xt-extmenu { inset-block-start: 52px; inset-inline-end: 52px; }',
    '@media (prefers-reduced-motion: reduce) { .xt-menu, .xt-card, .xt-float, .xt-side, .xt-sugs, .xt-dialog, .xt-extmenu { animation: none; } }',
    // Narrower windows: the doc pages tighter; on a phone-wide preview the menus and the panel span the window.
    '@container scene (max-width: 44rem) { .xt-doc { padding: var(--space-3); gap: var(--space-4); } .xt-section { padding: var(--space-3); } }',
    '@container scene (max-width: 34rem) { .xt-pop-foot { display: none; } .xt-pop-head { padding-block: var(--space-2) var(--space-1); } .xt-ppanel { padding-block: var(--space-2) var(--space-3); } .xt-extmenu, .xt-browser[data-xt-look="safari"] .xt-extmenu { inset-inline: 8px; inline-size: auto; } .xt-browser[data-xt-look="safari"] .dv-popup { inset-inline: 8px; } .xt-menu { min-inline-size: 11rem; } .xt-sub, .xt-sub[data-flip="true"] { position: static; margin-block-start: 4px; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; } .xt-side { position: absolute; z-index: 45; inset: 0; inline-size: auto; border-inline-start: 0; } .xt-card { inset-inline: 8px; inset-block-end: 8px; inline-size: auto; } .xt-float { position: static; margin-block-start: 6px; inline-size: auto; max-inline-size: 100%; flex-wrap: wrap; } .xt-float-wrap { display: inline-grid; } .xt-layer { padding-block-start: 24px; } .xt-browser[data-xt-look="safari"] .dv-toolbar > .dv-lights { display: none; } }'
  ].join('\n');

  H.extKit = {
    make: make,
    css: CSS,
    text: TEXT,
    DEFAULT_SHELL: DEFAULT_SHELL,
    DEFAULT_PAGES: DEFAULT_PAGES,
    parts: parts
  };
})(typeof self !== 'undefined' ? self : this);
