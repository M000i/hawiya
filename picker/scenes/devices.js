/*
 * Device frames for the preview examples (owner's request, 2026-11-30: «the phone close to an iPhone in shape, the
 * computer like a real one: an experience close to 100%»). Browser: window.Hawiya.devices. Loads before the scenes;
 * the engine (preview.js) adds devices.css to every scene's styles and gives every scene:
 *
 *   ctx.phone({ screen, bar, label })
 *       An iPhone: titanium edge, side keys, Dynamic Island, status bar (time, signal, Wi-Fi, battery), home
 *       indicator. `screen` is the app's whole screen (an .ios-screen node, see the classes below), drawn 393 × 852
 *       and scaled to fit the window (never under 0.42; the full-screen key shows it larger). In a narrow preview
 *       (a phone's own browser) the frame goes and the screen fills the window, as the phone itself would. `bar`: 'light' for white status text over a dark screen top.
 *       Inside the screen, var(--dv-top) is the status bar's height and var(--dv-bottom) the home indicator's.
 *       `island` (add-ons batch 6, part B): a live activity in the Dynamic Island, { lead, trail, body, open, label,
 *       k, onToggle(open) }: compact, the pill grows with lead (a node at the start) and trail (a node at the end);
 *       open, it expands into a card holding body. The island is then a key (aria-expanded; Esc folds it), and it
 *       stays as a pill under the status bar on a narrow preview, where the frame goes.
 *
 *   ctx.android({ screen, bar, label })
 *       A modern Android phone (add-ons batch 6): slim even bezels, a centred punch-hole camera, the status bar
 *       (the time at the start, Wi-Fi, signal and battery at the end) and the gesture handle at the bottom. The same
 *       rules as the iPhone: the screen is drawn 412 × 915 and scaled to fit the window (never under 0.42), and in a
 *       narrow preview the frame goes. Inside, var(--dv-top) and var(--dv-bottom) are its status bar and gesture
 *       area. `shade` (add-ons batch 6, part B): the notification shade, { icon, notes: [node], open, label, k,
 *       onToggle(open) }: icon shows in the status bar after the time (an ongoing notification), a key over the status
 *       bar (or a drag down from it) pulls the shade open over the screen, with the quick settings and the notes; the
 *       scrim, Esc or the handle close it. Its screen is usually an .md-screen: the Material Design 3 blocks below (.md-*), drawn in CSS only
 *       with the identity's colors (no Google asset), whose tonal colors the app kit sets (scenes/app-kit.js).
 *
 *   ctx.ipad({ screen, bar, label, date }), ctx.androidTablet({ screen, bar, label })
 *       A tablet on its side (catalog plan, phase 7): an iPad (even slim bezels, the camera on the long top edge, the
 *       status bar with the time and the date at the start and Wi-Fi and the battery at the end, the home indicator)
 *       or an Android tablet (the same shape, its own status bar and gesture handle). The screen is drawn 1180 × 820
 *       (iPad) or 1280 × 800 (Android) and scaled to fit the window's width and height (never under 0.3). Below a
 *       48rem window the frame goes and the screen fills it, as the app would in a narrow window of its own; the
 *       app's own layout then folds its columns (scenes/tablet-kit.js). Inside, var(--dv-top) and var(--dv-bottom)
 *       are the status bar and the home indicator. date: the date beside the time (a text; none by default).
 *
 *   ctx.mac({ app, glyph, menus, window, dock, settings })
 *       A computer desktop: a wallpaper from the identity's colors, the menu bar (system menu, the app's name and
 *       menu, the scene's menus with their items, Wi-Fi, battery, search, the clock), the window, and the dock when
 *       the window is tall enough. The kit keeps its own state in ctx.state (keys starting with «dv»): which menu is
 *       open, and whether the window is open, minimized to the dock, full screen or closed (the dock's app key and
 *       a key on the empty desktop open it again).
 *         menus: [{ label, items: [{ label, keys, run, disabled, checked } | '-'] }]
 *         dock:  ['files', 'browser', 'mail', ...] or { glyph, label, tone, open, run } (the scene's own app gets
 *                open: true; a click on it brings the window back).
 *         settings: what the app menu's «Settings…» does (the item is dimmed without it); glyph: the app's icon.
 *       A sheet, dialog, popup or window on screen already does not play its entrance again when the example is
 *       drawn again (class dv-still).
 *       Optional (add-ons batch 7, part B1; nothing changes without them): extras, keys at the end of the menu bar
 *       before the system's icons (a tray window's icon); overlay, nodes over the desktop (banners, a tray window);
 *       a dock item's badge, a count on its icon (its name says it too).
 *   ctx.macWindow({ title, toolbar, sidebar, body, k })
 *       A window for ctx.mac: the three keys (close, minimize, full screen) work through the kit's state.
 *       secondary: true (part B1): a second window (settings, about, an update): its close key runs onClose, the
 *       other two are dimmed, and the title bar never fills the screen.
 *   ctx.windows({ app, glyph, window, taskbar, tray, flyout, toasts, overlay, user })
 *       A Windows 11 desktop (add-ons batch 7, part B1), drawn in CSS only with the identity's colors (no Microsoft
 *       logo, wordmark or picture): a wallpaper, the window, the taskbar centred at the bottom (the start key, a
 *       neutral four-square glyph; search; the apps, each with its running mark and an optional badge), the
 *       notification area at the taskbar's end (o.tray: the scene's icon keys, then Wi-Fi, volume, battery and the
 *       clock, whose key opens a calendar), the start menu (search, the pinned apps, the person, power), toasts at
 *       the bottom end (o.toasts: nodes), and o.flyout, a node shown over the tray while ctx.state.dvFly names it.
 *       The same window state as the Mac (dvWin: open, min, full, closed); maximize keeps the taskbar.
 *         taskbar: ['files', ...] or { glyph, label, tone, open, run, badge } (open: the scene's own app).
 *   ctx.winWindow({ title, glyph, toolbar, tabs, menus, sidebar, body, statusbar, k, secondary, onClose })
 *       A window for ctx.windows: the app's icon and title at the start of the title bar (or the tabs, with the
 *       toolbar in a band under it), minimize, maximize (restore) and close at its end, mirrored in right-to-left
 *       as Windows does; menus: a menu bar inside the window (the Mac's menus, the same keys). Mica-like: the
 *       window is a translucent, blurred tint of the desktop and its content an opaque layer beside the side column.
 *   ctx.browser({ tabs, active, onTab, onClose, onNew, url, secure, onBack, onForward, onReload, canBack,
 *                 canForward, tools, page, overlay, k })
 *       A browser window (tabs, the toolbar, the address field, the extensions' keys `tools`, the extensions menu,
 *       the profile), for ctx.mac({ window: ... }) or alone. `page` is the page; `overlay` nodes (an extension's
 *       popup: class dv-popup) stand over it under the toolbar. The popup starts closed (on a phone it would cover
 *       the page); an extension's key that was never opened has data-hint="true" (a few soft rings).
 *
 * In a narrow preview the Windows frame goes too: the window fills the screen, without the taskbar.
 *
 * Sample text of the frames themselves (the day in the clock, the names of the dock's apps, key names) is below in
 * both preview languages. DOM by createElement and textContent only; logical properties only; the colors are the
 * identity's, except the hardware: the phone's edge, the window keys' red, amber and green, the switch's white knob.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      day: 'الأحد',
      system: 'قائمة النظام',
      systemItems: ['حول هذا الجهاز', 'إعدادات النظام…', 'إسبات', 'إعادة التشغيل…', 'إيقاف التشغيل…'],
      appItems: ['حول {app}', 'الإعدادات…', 'إخفاء {app}', 'إنهاء {app}'],
      about: ['الإصدار 1.0', 'حسنًا'],
      keys: ['إغلاق النافذة', 'تصغير النافذة إلى الشريط', 'ملء الشاشة', 'الخروج من ملء الشاشة'],
      closed: ['النافذة مغلقة', 'افتحها من جديد من أيقونة التطبيق في الشريط أسفل الشاشة.', 'فتح النافذة'],
      minimized: ['النافذة في الشريط', 'أعدها من أيقونة التطبيق في الشريط أسفل الشاشة.', 'إعادة النافذة'],
      status: ['الواي فاي', 'البطارية', 'البحث', 'مركز التحكم'],
      dock: 'شريط التطبيقات',
      shade: ['الإشعارات', 'إغلاق الإشعارات'],
      badge: '{app}، {n} بانتظارك',
      win: {
        start: 'ابدأ',
        search: 'بحث',
        find: 'ابحث عن تطبيقات وإعدادات ومستندات',
        pinned: 'المثبّتة',
        power: 'تشغيل وإيقاف',
        taskbar: 'شريط المهام',
        hidden: 'إظهار الأيقونات المخفية',
        clock: 'التاريخ والوقت',
        calendar: 'التقويم',
        month: ['الشهر السابق', 'الشهر التالي'],
        keys: ['تصغير', 'تكبير', 'استعادة الحجم', 'إغلاق'],
        closed: ['النافذة مغلقة', 'افتحها من جديد من أيقونة التطبيق في شريط المهام.', 'فتح النافذة'],
        minimized: ['النافذة مصغّرة', 'أعدها من أيقونة التطبيق في شريط المهام.', 'إعادة النافذة']
      },
      apps: {
        files: 'الملفات',
        browser: 'المتصفح',
        mail: 'البريد',
        messages: 'الرسائل',
        music: 'الموسيقى',
        photos: 'الصور',
        calendar: 'التقويم',
        notes: 'الملاحظات',
        settings: 'إعدادات النظام',
        trash: 'سلة المهملات'
      },
      browser: [
        'رجوع',
        'تقدّم',
        'إعادة تحميل',
        'تبويب جديد',
        'إغلاق التبويب',
        'اتصال آمن',
        'إضافة إلى المفضلة',
        'الإضافات',
        'الملف الشخصي',
        'العنوان',
        'التبويبات'
      ]
    },
    en: {
      day: 'Sun',
      system: 'System menu',
      systemItems: ['About This Computer', 'System Settings…', 'Sleep', 'Restart…', 'Shut Down…'],
      appItems: ['About {app}', 'Settings…', 'Hide {app}', 'Quit {app}'],
      about: ['Version 1.0', 'OK'],
      keys: ['Close window', 'Minimize to the dock', 'Enter full screen', 'Exit full screen'],
      closed: ['The window is closed', 'Open it again from the app’s icon in the dock at the bottom.', 'Open window'],
      minimized: [
        'The window is in the dock',
        'Bring it back from the app’s icon in the dock at the bottom.',
        'Restore'
      ],
      status: ['Wi-Fi', 'Battery', 'Search', 'Control Center'],
      dock: 'Dock',
      shade: ['Notifications', 'Close the notifications'],
      badge: '{app}, {n} waiting',
      win: {
        start: 'Start',
        search: 'Search',
        find: 'Search for apps, settings and documents',
        pinned: 'Pinned',
        power: 'Power',
        taskbar: 'Taskbar',
        hidden: 'Show hidden icons',
        clock: 'Date and time',
        calendar: 'Calendar',
        month: ['Previous month', 'Next month'],
        keys: ['Minimize', 'Maximize', 'Restore down', 'Close'],
        closed: ['The window is closed', 'Open it again from the app’s icon on the taskbar.', 'Open window'],
        minimized: ['The window is minimized', 'Bring it back from the app’s icon on the taskbar.', 'Restore']
      },
      apps: {
        files: 'Files',
        browser: 'Browser',
        mail: 'Mail',
        messages: 'Messages',
        music: 'Music',
        photos: 'Photos',
        calendar: 'Calendar',
        notes: 'Notes',
        settings: 'System Settings',
        trash: 'Trash'
      },
      browser: [
        'Back',
        'Forward',
        'Reload',
        'New tab',
        'Close tab',
        'Secure connection',
        'Bookmark this page',
        'Extensions',
        'Profile',
        'Address',
        'Tabs'
      ]
    }
  };

  // Line drawings on a 24 grid (stroke), and two filled ones (signal, logo).
  var GLYPHS = {
    back: ['M15 18l-6-6 6-6'],
    forward: ['M9 6l6 6-6 6'],
    reload: ['M19.5 12a7.5 7.5 0 1 1-2.2-5.3', 'M19.5 4.5v4h-4'],
    lock: ['M6.5 11h11v9h-11z', 'M9 11V8.5a3 3 0 0 1 6 0V11'],
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'],
    puzzle: [
      'M10 4.5a2 2 0 0 1 4 0V6h4v4h-1.5a2 2 0 0 0 0 4H18v4h-4v-1.5a2 2 0 0 0-4 0V18H6v-4h1.5a2 2 0 0 0 0-4H6V6h4z'
    ],
    plus: ['M12 5v14', 'M5 12h14'],
    close: ['M7 7l10 10', 'M17 7L7 17'],
    minus: ['M6 12h12'],
    expand: ['M8 4H4v4', 'M16 20h4v-4'],
    search: ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z', 'M20 20l-4.8-4.8'],
    wifi: [
      'M2.8 9.2a13 13 0 0 1 18.4 0',
      'M5.8 12.6a8.7 8.7 0 0 1 12.4 0',
      'M8.9 15.9a4.4 4.4 0 0 1 6.2 0',
      'M12 19.2h.01'
    ],
    control: ['M6 5.5h12a2.5 2.5 0 0 1 0 5H6a2.5 2.5 0 0 1 0-5z', 'M6 13.5h12a2.5 2.5 0 0 1 0 5H6a2.5 2.5 0 0 1 0-5z'],
    files: ['M3.5 7a2 2 0 0 1 2-2h3.8l2 2h7.2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z', 'M3.5 10h17'],
    browser: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M3.5 12h17',
      'M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z'
    ],
    mail: ['M4 6.5h16v11H4z', 'M4.5 7l7.5 6 7.5-6'],
    messages: [
      'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z'
    ],
    music: [
      'M9 17.5V6l10-2v11.5',
      'M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
      'M19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'
    ],
    photos: ['M4 5.5h16v13H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5 5 5', 'M15.5 9h.01'],
    calendar: ['M4.5 6h15v13.5h-15z', 'M4.5 10h15', 'M8.5 3.5v4', 'M15.5 3.5v4'],
    notes: ['M6.5 3.5h11v17h-11z', 'M9 8h6', 'M9 11.5h6', 'M9 15h4'],
    settings: [
      'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
      'M12 2.5v3',
      'M12 18.5v3',
      'M2.5 12h3',
      'M18.5 12h3',
      'M5.3 5.3l2.1 2.1',
      'M16.6 16.6l2.1 2.1',
      'M5.3 18.7l2.1-2.1',
      'M16.6 7.4l2.1-2.1'
    ],
    trash: ['M5 7h14', 'M9.5 7V4.5h5V7', 'M7 7l.9 13h8.2L17 7'],
    menu: ['M5 7h14', 'M5 12h14', 'M5 17h14'],
    // The Material switch's thumb icons (the app kit, scenes/app-kit.js).
    check: ['M5.5 12.5l4.2 4.2 8.8-9.2'],
    more: ['M6 12h.01', 'M12 12h.01', 'M18 12h.01'],
    // Windows (add-ons batch 7, part B1): the window keys, the tray, the calendar's steps.
    maximize: ['M6.5 6.5h11v11h-11z'],
    restore: ['M6.5 9.5h8v8h-8z', 'M9.5 9.5v-3h8v8h-3'],
    up: ['M6 15l6-6 6 6'],
    down: ['M6 9l6 6 6-6'],
    power: ['M12 3.5v8', 'M17.7 6.8a8 8 0 1 1-11.4 0'],
    volume: [
      'M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z',
      'M16 9a5 5 0 0 1 0 6',
      'M19.4 18.4a9 9 0 0 0 0-12.8'
    ]
  };
  var FILLED = {
    signal: ['M2 15h3.2v5H2z', 'M7 11.5h3.2V20H7z', 'M12 8h3.2v12H12z', 'M17 4h3.2v16H17z'],
    logo: ['M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z'],
    // The Windows start key: a neutral four-square glyph (the four squares of Lucide's layout-grid, ISC, filled).
    squares: [
      'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
      'M15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
      'M15 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z',
      'M4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z'
    ]
  };
  // Glyphs that point forward or back: they turn around in right-to-left text.
  var MIRROR = { back: true, forward: true };
  // The dock's tiles take the identity's colors.
  var TONES = {
    files: 'primary',
    browser: 'info',
    mail: 'secondary',
    messages: 'success',
    music: 'danger',
    photos: 'warning',
    calendar: 'danger',
    notes: 'warning',
    settings: 'neutral',
    trash: 'glass'
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function glyph(name, cls) {
    var span = el('span', 'dv-glyph' + (cls ? ' ' + cls : ''));
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    var filled = !!FILLED[name];
    (FILLED[name] || GLYPHS[name] || GLYPHS.menu).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (filled) p.setAttribute('fill', 'currentColor');
      else {
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1.8');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
      }
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }

  function fill(s, values) {
    return s.replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }

  function key(node, k) {
    if (k) node.setAttribute('data-k', k);
    return node;
  }

  function clock(ctx) {
    return ctx.num(9) + ':' + ctx.num(41);
  }

  /* A redraw (anything the visitor does) builds the example again: a sheet, dialog, popup or window that was on
     screen already must not play its entrance again. Each one is named by its class, its data-k and its place
     among its like; the names of the last drawing are kept in ctx.state[slot]. */
  function settle(ctx, root, selector, slot) {
    var seen = ctx.state[slot] || [];
    var now = [];
    var count = {};
    Array.prototype.forEach.call(root.querySelectorAll(selector), function (n) {
      var base = n.className + '|' + (n.getAttribute('data-k') || '');
      count[base] = (count[base] || 0) + 1;
      var name = base + '|' + count[base];
      now.push(name);
      if (seen.indexOf(name) !== -1) n.classList.add('dv-still');
    });
    ctx.state[slot] = now; // kept without a redraw
  }

  function battery() {
    var b = el('span', 'dv-battery');
    b.appendChild(el('span', 'dv-battery-level'));
    return b;
  }

  /* ---------------------------------------------------------------- the phone */

  function phone(ctx, o) {
    o = o || {};
    var stage = el('div', 'dv-phone-stage');
    var dev = el('div', 'dv-phone');
    dev.setAttribute('role', 'group');
    if (o.label) dev.setAttribute('aria-label', o.label);
    ['dv-key dv-key--action', 'dv-key dv-key--up', 'dv-key dv-key--down', 'dv-key dv-key--power'].forEach(function (c) {
      var k = el('span', c);
      k.setAttribute('aria-hidden', 'true');
      dev.appendChild(k);
    });
    var glass = el('div', 'dv-glass');
    glass.setAttribute('data-bar', o.bar === 'light' ? 'light' : 'dark');
    if (o.screen) glass.appendChild(o.screen);

    var bar = el('div', 'dv-status');
    bar.setAttribute('aria-hidden', 'true');
    bar.appendChild(el('span', 'dv-time', clock(ctx)));
    bar.appendChild(el('span', 'dv-status-gap'));
    var icons = el('span', 'dv-status-icons');
    icons.appendChild(glyph('signal'));
    icons.appendChild(glyph('wifi'));
    icons.appendChild(battery());
    bar.appendChild(icons);
    glass.appendChild(bar);

    glass.appendChild(o.island ? liveIsland(ctx, o.island) : decorIsland());
    var home = el('span', 'dv-home');
    home.setAttribute('aria-hidden', 'true');
    glass.appendChild(home);

    dev.appendChild(glass);
    stage.appendChild(dev);
    settle(
      ctx,
      glass,
      '.ios-dim, .ios-sheet, .ios-alert, .ios-banner, .md-scrim, .md-sheet, .md-dialog, .md-snackbar, .md-drawer, .dv-island-body, .dv-shade, .dv-shade-scrim',
      'dvSeenPhone'
    );
    return stage;
  }

  function decorIsland() {
    var island = el('span', 'dv-island');
    island.setAttribute('aria-hidden', 'true');
    return island;
  }

  // The Dynamic Island holding a live activity: a key that grows the pill into its card and folds it back.
  function liveIsland(ctx, o) {
    var open = !!o.open;
    var b = key(el('button', 'dv-island dv-island--live' + (open ? ' dv-island--open' : '')), o.k || 'dv-island');
    b.type = 'button';
    b.setAttribute('aria-expanded', String(open));
    if (o.label) b.setAttribute('aria-label', o.label);
    function toggle(to) {
      if (typeof o.onToggle === 'function') o.onToggle(to);
    }
    b.addEventListener('click', function () {
      toggle(!open);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        e.stopPropagation();
        toggle(false);
      }
    });
    if (open) {
      var body = el('span', 'dv-island-body');
      if (o.body) body.appendChild(o.body);
      b.appendChild(body);
    } else {
      var lead = el('span', 'dv-island-lead');
      if (o.lead) lead.appendChild(o.lead);
      var trail = el('span', 'dv-island-trail');
      if (o.trail) trail.appendChild(o.trail);
      b.appendChild(lead);
      b.appendChild(el('span', 'dv-island-cam'));
      b.appendChild(trail);
    }
    return b;
  }

  /* ---------------------------------------------------------------- the Android phone */

  function android(ctx, o) {
    o = o || {};
    var stage = el('div', 'dv-phone-stage dv-droid-stage');
    var dev = el('div', 'dv-phone dv-droid');
    dev.setAttribute('role', 'group');
    if (o.label) dev.setAttribute('aria-label', o.label);
    ['dv-key dv-dkey--power', 'dv-key dv-dkey--volume'].forEach(function (c) {
      var k = el('span', c);
      k.setAttribute('aria-hidden', 'true');
      dev.appendChild(k);
    });
    var glass = el('div', 'dv-glass dv-droid-glass');
    glass.setAttribute('data-bar', o.bar === 'light' ? 'light' : 'dark');
    if (o.screen) glass.appendChild(o.screen);

    var bar = el('div', 'dv-status dv-droid-status');
    bar.setAttribute('aria-hidden', 'true');
    var start = el('span', 'dv-droid-start');
    start.appendChild(el('span', 'dv-time', clock(ctx)));
    if (o.shade && o.shade.icon) {
      var si = el('span', 'dv-status-note');
      si.appendChild(o.shade.icon);
      start.appendChild(si);
    }
    bar.appendChild(start);
    var icons = el('span', 'dv-status-icons');
    icons.appendChild(glyph('wifi'));
    icons.appendChild(glyph('signal'));
    icons.appendChild(battery());
    bar.appendChild(icons);
    glass.appendChild(bar);

    var cam = el('span', 'dv-punch');
    cam.setAttribute('aria-hidden', 'true');
    glass.appendChild(cam);
    if (o.shade) shade(ctx, glass, o.shade);
    var handle = el('span', 'dv-home dv-gesture');
    handle.setAttribute('aria-hidden', 'true');
    glass.appendChild(handle);

    dev.appendChild(glass);
    stage.appendChild(dev);
    settle(
      ctx,
      glass,
      '.ios-dim, .ios-sheet, .ios-alert, .ios-banner, .md-scrim, .md-sheet, .md-dialog, .md-snackbar, .md-drawer, .dv-island-body, .dv-shade, .dv-shade-scrim',
      'dvSeenPhone'
    );
    return stage;
  }

  /* ---------------------------------------------------------------- the tablets (catalog plan, phase 7) */

  var TABLET = { ipad: { w: 1180, h: 820, edge: 18 }, droid: { w: 1280, h: 800, edge: 14 } };

  function tablet(ctx, o, kind) {
    o = o || {};
    var size = TABLET[kind];
    var stage = el('div', 'dv-tab-stage');
    var dev = el('div', 'dv-tablet dv-tablet--' + kind);
    dev.setAttribute('role', 'group');
    if (o.label) dev.setAttribute('aria-label', o.label);
    ['dv-tkey dv-tkey--top', 'dv-tkey dv-tkey--vol'].forEach(function (c) {
      var k = el('span', c);
      k.setAttribute('aria-hidden', 'true');
      dev.appendChild(k);
    });
    var cam = el('span', 'dv-tcam');
    cam.setAttribute('aria-hidden', 'true');
    dev.appendChild(cam);
    var glass = el('div', 'dv-glass dv-tglass');
    glass.setAttribute('data-bar', o.bar === 'light' ? 'light' : 'dark');
    if (o.screen) glass.appendChild(o.screen);

    var bar = el('div', 'dv-status dv-tstatus');
    bar.setAttribute('aria-hidden', 'true');
    var start = el('span', 'dv-tstatus-start');
    start.appendChild(el('span', 'dv-time', clock(ctx)));
    if (o.date) start.appendChild(el('span', 'dv-tdate', o.date));
    bar.appendChild(start);
    var icons = el('span', 'dv-status-icons');
    if (kind === 'droid') icons.appendChild(glyph('signal'));
    icons.appendChild(glyph('wifi'));
    if (kind === 'ipad') icons.appendChild(el('span', 'dv-tpct', ctx.num(82) + '%'));
    icons.appendChild(battery());
    bar.appendChild(icons);
    glass.appendChild(bar);
    var home = el('span', 'dv-home dv-thome');
    home.setAttribute('aria-hidden', 'true');
    glass.appendChild(home);

    dev.appendChild(glass);
    stage.appendChild(dev);
    // The scale: the whole tablet in the window, by its width and its height (a window wider than tall fits the
    // height; a narrow one, the width). Measured once on screen and again when the window changes.
    var full = { w: size.w + 2 * size.edge, h: size.h + 2 * size.edge };
    function fit() {
      var w = stage.clientWidth - 24;
      var h = (ctx.view || 760) - 32;
      if (w <= 0) return;
      var z = Math.max(0.3, Math.min(1, w / full.w, h / full.h));
      dev.style.setProperty('--dv-tzoom', String(Math.round(z * 1000) / 1000));
    }
    var Watch = root.ResizeObserver;
    if (ctx.live && typeof Watch === 'function') {
      var ro = new Watch(function () {
        if (!stage.isConnected) return ro.disconnect();
        fit();
      });
      Promise.resolve().then(function () {
        if (stage.isConnected) {
          fit();
          ro.observe(stage);
        }
      });
    }
    settle(
      ctx,
      glass,
      '.ios-dim, .ios-sheet, .ios-alert, .ios-banner, .md-scrim, .md-sheet, .md-dialog, .md-snackbar, .md-drawer, .tb-pop, .tb-keys, .tb-scrim',
      'dvSeenTablet'
    );
    return stage;
  }
  function ipad(ctx, o) {
    return tablet(ctx, o, 'ipad');
  }
  function androidTablet(ctx, o) {
    return tablet(ctx, o, 'droid');
  }

  /* ------------------------------------------- the cashier's counter and the kiosk (catalog plan, phase 7) */

  // Both are drawn at their size and scaled to the window like the tablets (--dv-tzoom). Neither is an iPad or an
  // Android device: a point of sale or a kiosk runs one app full screen, so there is no status bar.
  var STAND = { counter: { w: 1366, h: 768, pad: 16, foot: 176 }, kiosk: { w: 720, h: 1280, pad: 22, foot: 250 } };

  // The card reader: its little screen says what it waits for (o.reader: { state: 'idle' | 'wait' | 'ok' | 'fail',
  // text }); its light follows the state.
  function reader(o) {
    var r = el('div', 'dv-reader dv-reader--' + ((o && o.state) || 'idle'));
    r.setAttribute('aria-hidden', 'true');
    var scr = el('span', 'dv-reader-screen');
    scr.appendChild(el('span', 'dv-reader-text', (o && o.text) || ''));
    r.appendChild(scr);
    var pad = el('span', 'dv-reader-pad');
    for (var i = 0; i < 12; i++) pad.appendChild(el('span', 'dv-reader-key'));
    r.appendChild(pad);
    r.appendChild(el('span', 'dv-reader-light'));
    return r;
  }

  function stand(ctx, o, kind) {
    o = o || {};
    var size = STAND[kind];
    var stage = el('div', 'dv-tab-stage dv-pos-stage dv-pos-stage--' + kind);
    var unit = el('div', 'dv-pos dv-pos--' + kind);
    unit.setAttribute('role', 'group');
    if (o.label) unit.setAttribute('aria-label', o.label);
    if (kind === 'kiosk') {
      var crown = el('div', 'dv-kiosk-crown');
      crown.setAttribute('aria-hidden', 'true');
      if (o.brand) crown.appendChild(el('span', 'dv-kiosk-brand', o.brand));
      unit.appendChild(crown);
    }
    var bezel = el('div', 'dv-pos-bezel');
    var glass = el('div', 'dv-glass dv-pglass');
    if (o.screen) glass.appendChild(o.screen);
    bezel.appendChild(glass);
    unit.appendChild(bezel);
    var foot = el('div', 'dv-pos-foot');
    if (kind === 'counter') {
      var neck = el('span', 'dv-pos-neck');
      neck.setAttribute('aria-hidden', 'true');
      foot.appendChild(neck);
      var base = el('span', 'dv-pos-base');
      base.setAttribute('aria-hidden', 'true');
      foot.appendChild(base);
      foot.appendChild(reader(o.reader));
    } else {
      var panel = el('div', 'dv-kiosk-panel');
      panel.appendChild(reader(o.reader));
      var slot = el('div', 'dv-printer' + (o.ticket ? ' dv-printer--out' : ''));
      var mouth = el('span', 'dv-printer-mouth');
      mouth.setAttribute('aria-hidden', 'true');
      slot.appendChild(mouth);
      // The printed ticket slides out of the slot: it is the example's node (a number, a receipt), readable.
      if (o.ticket) {
        var paper = el('div', 'dv-ticket');
        paper.appendChild(o.ticket);
        slot.appendChild(paper);
      }
      panel.appendChild(slot);
      foot.appendChild(panel);
    }
    unit.appendChild(foot);
    stage.appendChild(unit);
    var full = { w: size.w + 2 * size.pad + (kind === 'counter' ? 0 : 0), h: size.h + 2 * size.pad + size.foot };
    function fit() {
      var w = stage.clientWidth - 24;
      var h = (ctx.view || 760) - 32;
      if (w <= 0) return;
      var z = Math.max(0.25, Math.min(1, w / full.w, h / full.h));
      unit.style.setProperty('--dv-tzoom', String(Math.round(z * 1000) / 1000));
    }
    var Watch = root.ResizeObserver;
    if (ctx.live && typeof Watch === 'function') {
      var ro = new Watch(function () {
        if (!stage.isConnected) return ro.disconnect();
        fit();
      });
      Promise.resolve().then(function () {
        if (stage.isConnected) {
          fit();
          ro.observe(stage);
        }
      });
    }
    settle(ctx, unit, '.ps-scrim, .ps-modal, .ps-toast, .ps-idle, .dv-ticket', 'dvSeenPos');
    return stage;
  }
  function counter(ctx, o) {
    return stand(ctx, o, 'counter');
  }
  function kiosk(ctx, o) {
    return stand(ctx, o, 'kiosk');
  }

  // Android's notification shade: a key over the status bar (and a drag down from it) opens it over the screen.
  function shade(ctx, glass, o) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var open = !!o.open;
    var k = o.k || 'dv-shade';
    function toggle(to) {
      if (typeof o.onToggle === 'function') o.onToggle(to);
    }
    var pull = key(el('button', 'dv-shade-key'), k + '-key');
    pull.type = 'button';
    pull.setAttribute('aria-expanded', String(open));
    pull.setAttribute('aria-label', o.label || T.shade[0]);
    pull.addEventListener('click', function () {
      toggle(!open);
    });
    var y0 = null;
    pull.addEventListener('pointerdown', function (e) {
      y0 = e.clientY;
    });
    pull.addEventListener('pointerup', function (e) {
      if (y0 !== null && e.clientY - y0 > 30 && !open) toggle(true);
      y0 = null;
    });
    glass.appendChild(pull);
    if (!open) return;
    var scrim = el('div', 'dv-shade-scrim');
    scrim.setAttribute('aria-hidden', 'true');
    scrim.addEventListener('click', function () {
      toggle(false);
    });
    glass.appendChild(scrim);
    var box = el('div', 'dv-shade');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', o.label || T.shade[0]);
    var head = el('div', 'dv-shade-head');
    head.appendChild(el('span', 'dv-shade-time', clock(ctx)));
    head.appendChild(el('span', 'dv-shade-date', T.day));
    box.appendChild(head);
    var tiles = el('div', 'dv-shade-tiles');
    tiles.setAttribute('aria-hidden', 'true');
    ['wifi', 'signal', 'settings', 'control'].forEach(function (g, i) {
      var t = el('span', 'dv-shade-tile' + (i < 2 ? ' dv-shade-tile--on' : ''));
      t.appendChild(glyph(g));
      tiles.appendChild(t);
    });
    box.appendChild(tiles);
    var list = el('div', 'dv-shade-notes');
    (o.notes || []).forEach(function (n) {
      if (n) list.appendChild(n);
    });
    box.appendChild(list);
    var close = key(el('button', 'dv-shade-close'), k + '-close');
    close.type = 'button';
    close.setAttribute('aria-label', T.shade[1]);
    box.appendChild(close);
    close.addEventListener('click', function () {
      toggle(false);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        toggle(false);
      }
    });
    glass.appendChild(box);
    // The focus moves in once, when the shade has just opened.
    Promise.resolve().then(function () {
      if (!box.isConnected || box.classList.contains('dv-still')) return;
      var r = box.getRootNode();
      if (r.activeElement && box.contains(r.activeElement)) return;
      var first = box.querySelector('button, [tabindex]');
      if (first) first.focus({ preventScroll: true });
    });
  }

  /* ---------------------------------------------------------------- the computer */

  function winState(ctx) {
    var w = ctx.state.dvWin;
    return w === 'min' || w === 'full' || w === 'closed' ? w : 'open';
  }

  function macWindow(ctx, o) {
    o = o || {};
    var T = TEXT[ctx.lang];
    var state = o.secondary ? 'open' : winState(ctx);
    var win = el('section', 'dv-window');
    if (o.title) win.setAttribute('aria-label', o.title);
    if (o.secondary && o.k) win.setAttribute('data-k', o.k);
    win.appendChild(titlebar(ctx, T, state, o));
    var body = el('div', 'dv-win-body');
    if (o.sidebar) {
      o.sidebar.classList.add('dv-sidebar');
      body.appendChild(o.sidebar);
    }
    if (o.body) {
      o.body.classList.add('dv-win-main');
      body.appendChild(o.body);
    }
    win.appendChild(body);
    return win;
  }

  function lights(ctx, T, state, o) {
    var box = el('div', 'dv-lights');
    var second = !!(o && o.secondary);
    var full = state === 'full';
    [
      ['close', T.keys[0], 'closed', 'close'],
      ['min', T.keys[1], 'min', 'minus'],
      ['zoom', full ? T.keys[3] : T.keys[2], full ? 'open' : 'full', 'expand']
    ].forEach(function (d) {
      var b = key(
        el('button', 'dv-light dv-light--' + d[0]),
        second && o.k ? o.k + '-light-' + d[0] : 'dv-light-' + d[0]
      );
      b.type = 'button';
      b.setAttribute('aria-label', d[1]);
      if ((d[0] === 'min' && full) || (second && d[0] !== 'close')) b.disabled = true;
      b.appendChild(glyph(d[3]));
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (second) {
          if (typeof o.onClose === 'function') o.onClose();
          return;
        }
        ctx.set({ dvWin: d[2], dvMenu: -1 });
      });
      box.appendChild(b);
    });
    return box;
  }

  function titlebar(ctx, T, state, o) {
    var bar = el('header', 'dv-titlebar');
    bar.appendChild(lights(ctx, T, state, o));
    if (o.toolbar) {
      o.toolbar.classList.add('dv-toolbar-slot');
      bar.appendChild(o.toolbar);
    } else bar.appendChild(el('span', 'dv-title', o.title || ''));
    // A double click on the bar fills the screen, as on the real thing.
    bar.addEventListener('dblclick', function (e) {
      if (o.secondary) return;
      if (e.target.closest && e.target.closest('button, input, select, textarea, [role="tab"]')) return;
      ctx.set({ dvWin: state === 'full' ? 'open' : 'full' });
    });
    return bar;
  }

  function menuItems(ctx, list, mi) {
    var menu = el('div', 'dv-menu');
    menu.setAttribute('role', 'menu');
    var n = 0;
    list.forEach(function (it) {
      if (it === '-') {
        var hr = el('hr');
        hr.setAttribute('role', 'separator');
        menu.appendChild(hr);
        return;
      }
      var b = key(el('button', 'dv-menu-item'), 'dv-item-' + mi + '-' + n++);
      b.type = 'button';
      b.setAttribute('role', it.checked == null ? 'menuitem' : 'menuitemcheckbox');
      if (it.checked != null) b.setAttribute('aria-checked', it.checked ? 'true' : 'false');
      if (it.disabled) b.disabled = true;
      var check = el('span', 'dv-menu-check');
      check.setAttribute('aria-hidden', 'true');
      if (it.checked) check.textContent = '✓';
      b.appendChild(check);
      b.appendChild(el('span', 'dv-menu-label', it.label));
      if (it.keys) {
        var kbd = el('kbd', null, it.keys);
        kbd.setAttribute('dir', 'ltr');
        b.appendChild(kbd);
      }
      b.addEventListener('click', function () {
        ctx.set({ dvMenu: -1 });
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
      } else if (e.key === 'Escape') {
        e.preventDefault();
        var root = menu.getRootNode(); // the drawing is replaced: find the menu's name in the new one
        ctx.set({ dvMenu: -1 });
        var opener = root.querySelector && root.querySelector('[data-k="dv-menu-' + mi + '"]');
        if (opener) opener.focus();
      }
    });
    return menu;
  }

  function mac(ctx, o) {
    o = o || {};
    var T = TEXT[ctx.lang];
    var state = winState(ctx);
    var open = typeof ctx.state.dvMenu === 'number' ? ctx.state.dvMenu : -1;
    var roomy = (ctx.view || 600) >= 470;
    var app = o.app || '';
    var desk = el('div', 'dv-mac');
    desk.setAttribute('data-win', state);
    desk.setAttribute('data-room', roomy ? 'tall' : 'short');

    // The menus: the system's, the app's own (named after it), then the scene's.
    var menus = [
      {
        logo: true,
        label: T.system,
        items: [
          { label: T.systemItems[0], run: about },
          '-',
          { label: T.systemItems[1] },
          '-',
          { label: T.systemItems[2] },
          { label: T.systemItems[3] },
          { label: T.systemItems[4] }
        ]
      },
      {
        app: true,
        label: app,
        items: [
          { label: fill(T.appItems[0], { app: app }), run: about },
          '-',
          { label: T.appItems[1], keys: '⌘,', run: o.settings, disabled: typeof o.settings !== 'function' },
          '-',
          {
            label: fill(T.appItems[2], { app: app }),
            keys: '⌘H',
            run: function () {
              ctx.set({ dvWin: 'min' });
            }
          },
          {
            label: fill(T.appItems[3], { app: app }),
            keys: '⌘Q',
            run: function () {
              ctx.set({ dvWin: 'closed' });
            }
          }
        ]
      }
    ].concat(o.menus || []);

    function about() {
      ctx.set({ dvAbout: true });
    }

    var bar = el('div', 'dv-menubar');
    bar.setAttribute('role', 'menubar');
    var lead = el('div', 'dv-menubar-lead');
    menus.forEach(function (m, i) {
      var b = key(
        el('button', 'dv-menubar-key' + (m.app ? ' dv-app-name' : '') + (m.logo ? ' dv-logo' : '')),
        'dv-menu-' + i
      );
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.setAttribute('aria-haspopup', 'menu');
      b.setAttribute('aria-expanded', open === i ? 'true' : 'false');
      if (m.logo) {
        b.setAttribute('aria-label', m.label);
        b.appendChild(glyph('logo'));
      } else b.textContent = m.label;
      b.addEventListener('click', function () {
        ctx.set({ dvMenu: open === i ? -1 : i });
      });
      // While a menu is open, the pointer moving over another name opens that one (as on the real menu bar). Only a
      // real move: a redraw puts a new name under a pointer that stands still, which must not open anything.
      b.addEventListener('pointermove', function (e) {
        if (open !== -1 && open !== i && (e.movementX || e.movementY)) ctx.set({ dvMenu: i });
      });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && open !== i) {
          e.preventDefault();
          ctx.set({ dvMenu: i });
        } else if (e.key === 'Escape' && open === i) {
          e.preventDefault();
          ctx.set({ dvMenu: -1 });
        }
      });
      var cell = el('div', 'dv-menubar-cell');
      if (!m.logo && !m.app) cell.classList.add('dv-menubar-extra');
      cell.appendChild(b);
      if (open === i) {
        var list = menuItems(ctx, m.items || [], i);
        cell.appendChild(list);
      }
      lead.appendChild(cell);
    });
    bar.appendChild(lead);
    // Keys of the scene at the end of the menu bar (a tray window's icon; part B1), only when given.
    if (o.extras && o.extras.length) {
      var extras = el('div', 'dv-menubar-extras');
      o.extras.forEach(function (n) {
        if (n) extras.appendChild(n);
      });
      bar.appendChild(extras);
    }
    var end = el('div', 'dv-menubar-end');
    end.setAttribute('aria-hidden', 'true');
    end.appendChild(glyph('wifi'));
    end.appendChild(battery());
    end.appendChild(glyph('search'));
    end.appendChild(glyph('control'));
    end.appendChild(el('span', 'dv-clock', T.day + ' ' + clock(ctx)));
    bar.appendChild(end);
    desk.appendChild(bar);

    // A click outside an open menu closes it.
    if (open !== -1) {
      var catcher = el('div', 'dv-catch');
      catcher.addEventListener('pointerdown', function () {
        ctx.set({ dvMenu: -1 });
      });
      desk.appendChild(catcher);
      // The open menu takes the focus when it came from the keyboard.
      Promise.resolve().then(function () {
        var first = desk.querySelector('.dv-menu button:not(:disabled)');
        var active = desk.getRootNode && desk.getRootNode().activeElement;
        if (first && active && active.classList && active.classList.contains('dv-menubar-key')) first.focus();
      });
    }

    var area = el('div', 'dv-desk');
    if (state === 'open' || state === 'full') {
      if (o.window) area.appendChild(o.window);
    } else {
      var note = el('div', 'dv-empty');
      var words = state === 'min' ? T.minimized : T.closed;
      note.appendChild(el('strong', null, words[0]));
      note.appendChild(el('span', null, words[1]));
      var again = key(el('button', 'dv-empty-key', words[2]), 'dv-reopen');
      again.type = 'button';
      again.addEventListener('click', function () {
        ctx.set({ dvWin: 'open' });
      });
      note.appendChild(again);
      area.appendChild(note);
    }
    desk.appendChild(area);
    // Nodes over the desktop (banners, a tray window; part B1), only when given.
    (o.overlay || []).forEach(function (n) {
      if (n) desk.appendChild(n);
    });

    if (ctx.state.dvAbout) {
      var veil = el('div', 'dv-about-veil');
      var box = el('div', 'dv-about');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'dv-about-name');
      var tile = el('span', 'dv-tile dv-tile--primary dv-about-tile');
      tile.appendChild(glyph(o.glyph || 'notes'));
      box.appendChild(tile);
      var name = el('strong', null, app);
      name.id = 'dv-about-name';
      box.appendChild(name);
      box.appendChild(el('span', null, T.about[0]));
      var ok = key(el('button', 'dv-about-ok', T.about[1]), 'dv-about-ok');
      ok.type = 'button';
      function shut() {
        ctx.set({ dvAbout: false });
      }
      ok.addEventListener('click', shut);
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          shut();
        }
      });
      box.appendChild(ok);
      veil.appendChild(box);
      desk.appendChild(veil);
      Promise.resolve().then(function () {
        if (ok.isConnected) ok.focus();
      });
    }

    if (o.dock && o.dock.length) desk.appendChild(dock(ctx, T, o.dock, state));
    settle(ctx, desk, '.dv-window, .dv-popup, .dv-about, .ios-sheet, .ios-alert', 'dvSeenMac');
    return desk;
  }

  function dock(ctx, T, items, state) {
    var bar = el('nav', 'dv-dock');
    bar.setAttribute('aria-label', T.dock);
    items.forEach(function (it, i) {
      var d = typeof it === 'string' ? { glyph: it } : it;
      if (d.glyph === 'trash') bar.appendChild(el('span', 'dv-dock-sep'));
      var label = d.label || T.apps[d.glyph] || '';
      var b = key(
        el('button', 'dv-dock-item dv-tile dv-tile--' + (d.tone || TONES[d.glyph] || 'primary')),
        'dv-dock-' + i
      );
      b.type = 'button';
      b.appendChild(glyph(d.glyph));
      b.setAttribute('aria-label', badgeOn(ctx, T, b, label, d.badge));
      if (d.open) b.setAttribute('data-open', 'true');
      if (d.open && state === 'min') b.setAttribute('data-bounce', 'true');
      var tip = el('span', 'dv-tip', label);
      tip.setAttribute('aria-hidden', 'true');
      b.appendChild(tip);
      b.addEventListener('click', function () {
        if (d.open && state !== 'open' && state !== 'full') ctx.set({ dvWin: 'open' });
        if (typeof d.run === 'function') d.run();
      });
      bar.appendChild(b);
    });
    return bar;
  }

  /* ---------------------------------------------------------------- Windows (add-ons batch 7, part B1) */

  // The date the frames show: Sunday 6 December 2026 (the clock says 9:41, as everywhere in the kit).
  var TODAY = [2026, 11, 6];

  function today() {
    return new Date(TODAY[0], TODAY[1], TODAY[2]);
  }

  // The short date under the clock: the identity's calendar and digits when the scene gives them (ctx.date).
  function shortDate(ctx) {
    var d = today();
    var s = typeof ctx.date === 'function' ? ctx.date(d, { day: 'numeric', month: 'numeric', year: 'numeric' }) : '';
    return s || ctx.num(TODAY[2]) + '/' + ctx.num(TODAY[1] + 1) + '/' + ctx.num(TODAY[0]);
  }

  // A count on a dock or taskbar icon; its name carries the number too.
  function badgeOn(ctx, T, b, label, n) {
    if (!(n > 0)) return label;
    var dot = el('span', 'dv-badge', ctx.num(Math.min(n, 99)));
    dot.setAttribute('aria-hidden', 'true');
    b.appendChild(dot);
    return fill(T.badge, { app: label, n: ctx.num(n) });
  }

  // Opens one of the frame's flyouts (dvFly: start, calendar, or a tray icon's key) and puts the focus in it.
  function flyout(ctx, name) {
    ctx.set({ dvFly: ctx.state.dvFly === name ? '' : name, dvMenu: -1 });
  }
  function flyoutFocus(root, box) {
    Promise.resolve().then(function () {
      var active = root.getRootNode && root.getRootNode().activeElement;
      if (active && box.contains(active)) return;
      var first = box.querySelector('input, button:not(:disabled), [tabindex="0"]');
      if (first && first.isConnected) first.focus({ preventScroll: true });
    });
  }
  // Esc in a flyout: it closes and the focus goes back to the key that opened it.
  function flyoutKeys(ctx, box, opener) {
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      var root = box.getRootNode();
      ctx.set({ dvFly: '' });
      var back = root.querySelector && root.querySelector('[data-k="' + opener + '"]');
      if (back) back.focus();
    });
  }

  // The window keys of a Windows title bar: minimize, maximize (restore), close, at the end of the bar.
  function winControls(ctx, T, state, o) {
    var box = el('div', 'wn-controls');
    var full = state === 'full';
    var keys = o.secondary
      ? [['close', T.keys[3], 'close']]
      : [
          ['min', T.keys[0], 'minus'],
          ['max', full ? T.keys[2] : T.keys[1], full ? 'restore' : 'maximize'],
          ['close', T.keys[3], 'close']
        ];
    keys.forEach(function (d) {
      var b = key(el('button', 'wn-ctl wn-ctl--' + d[0]), (o.k ? o.k + '-' : 'wn-') + 'ctl-' + d[0]);
      b.type = 'button';
      b.setAttribute('aria-label', d[1]);
      b.appendChild(glyph(d[2]));
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (o.secondary) {
          if (typeof o.onClose === 'function') o.onClose();
          return;
        }
        ctx.set({ dvWin: d[0] === 'min' ? 'min' : d[0] === 'close' ? 'closed' : full ? 'open' : 'full', dvMenu: -1 });
      });
      box.appendChild(b);
    });
    return box;
  }

  // A menu bar inside a Windows window (File, Edit, View...): the same menus and keys as the Mac's menu bar.
  function winMenubar(ctx, menus) {
    var open = typeof ctx.state.dvMenu === 'number' ? ctx.state.dvMenu : -1;
    var bar = el('div', 'wn-menubar');
    bar.setAttribute('role', 'menubar');
    menus.forEach(function (m, i) {
      var b = key(el('button', 'wn-menubar-key', m.label), 'dv-menu-' + i);
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.setAttribute('aria-haspopup', 'menu');
      b.setAttribute('aria-expanded', open === i ? 'true' : 'false');
      b.addEventListener('click', function () {
        ctx.set({ dvMenu: open === i ? -1 : i });
      });
      b.addEventListener('pointermove', function (e) {
        if (open !== -1 && open !== i && (e.movementX || e.movementY)) ctx.set({ dvMenu: i });
      });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && open !== i) {
          e.preventDefault();
          ctx.set({ dvMenu: i });
        } else if (e.key === 'Escape' && open === i) {
          e.preventDefault();
          ctx.set({ dvMenu: -1 });
        }
      });
      var cell = el('div', 'dv-menubar-cell');
      cell.appendChild(b);
      if (open === i) {
        var list = menuItems(ctx, m.items || [], i);
        list.classList.add('wn-menu');
        cell.appendChild(list);
        Promise.resolve().then(function () {
          var first = list.querySelector('button:not(:disabled)');
          var active = list.getRootNode && list.getRootNode().activeElement;
          if (first && active && active.classList && active.classList.contains('wn-menubar-key')) first.focus();
        });
      }
      bar.appendChild(cell);
    });
    return bar;
  }

  /* A Windows 11 window: the app's icon and title (or the toolbar, or tabs) at the start of the title bar, the window
     keys at its end; the menus inside the window; the side column and the content. o: { title, glyph, toolbar, tabs,
     menus, sidebar, body, statusbar, k, secondary, onClose } */
  function winWindow(ctx, o) {
    o = o || {};
    var T = TEXT[ctx.lang].win;
    var state = o.secondary ? 'open' : winState(ctx);
    var win = el('section', 'dv-window wn-window');
    if (o.title) win.setAttribute('aria-label', o.title);
    if (o.k) win.setAttribute('data-k', o.k);
    var bar = el('header', 'wn-titlebar');
    if (o.tabs) {
      o.tabs.classList.add('wn-title-tabs');
      bar.appendChild(o.tabs);
    } else {
      var head = el('div', 'wn-title');
      var icon = el('span', 'wn-app-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(glyph(o.glyph || 'notes'));
      head.appendChild(icon);
      head.appendChild(el('span', 'wn-title-text', o.title || ''));
      bar.appendChild(head);
      if (o.toolbar) {
        o.toolbar.classList.add('wn-toolbar-slot');
        bar.appendChild(o.toolbar);
      }
    }
    bar.appendChild(winControls(ctx, T, state, o));
    if (!o.secondary)
      bar.addEventListener('dblclick', function (e) {
        if (e.target.closest && e.target.closest('button, input, select, textarea, [role="tab"]')) return;
        ctx.set({ dvWin: state === 'full' ? 'open' : 'full' });
      });
    win.appendChild(bar);
    if (o.menus && o.menus.length) {
      win.appendChild(winMenubar(ctx, o.menus));
      // A menu open: a click elsewhere in the window closes it (the window sits over the desktop's catcher then).
      if (typeof ctx.state.dvMenu === 'number' && ctx.state.dvMenu !== -1) {
        var inside = el('div', 'dv-catch wn-catch');
        inside.addEventListener('pointerdown', function () {
          ctx.set({ dvMenu: -1 });
        });
        win.appendChild(inside);
      }
    }
    if (o.tabs && o.toolbar) {
      o.toolbar.classList.add('wn-toolbar-band');
      win.appendChild(o.toolbar);
    }
    var body = el('div', 'dv-win-body');
    if (o.sidebar) {
      o.sidebar.classList.add('dv-sidebar');
      body.appendChild(o.sidebar);
    }
    if (o.body) {
      o.body.classList.add('dv-win-main');
      body.appendChild(o.body);
    }
    win.appendChild(body);
    if (o.statusbar) win.appendChild(o.statusbar);
    return win;
  }

  // The calendar under the clock: the month of today, today marked, the previous and next months.
  function calendarFlyout(ctx, T) {
    var box = el('div', 'wn-flyout wn-cal');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.calendar);
    var shift = typeof ctx.state.dvCalM === 'number' ? ctx.state.dvCalM : 0;
    var first = new Date(TODAY[0], TODAY[1] + shift, 1);
    var long =
      typeof ctx.date === 'function' ? ctx.date(today(), { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    box.appendChild(el('strong', 'wn-cal-today', long || T.calendar));
    var head = el('div', 'wn-cal-head');
    var month;
    try {
      month = new Intl.DateTimeFormat(ctx.lang === 'ar' ? 'ar-u-ca-gregory' : 'en', { month: 'long' }).format(first);
    } catch (e) {
      month = String(first.getMonth() + 1);
    }
    var title = el('span', 'wn-cal-month', month + ' ' + ctx.num(first.getFullYear(), { useGrouping: false }));
    title.setAttribute('aria-live', 'polite');
    head.appendChild(title);
    [
      ['back', T.month[0], -1, 'wn-cal-prev'],
      ['forward', T.month[1], 1, 'wn-cal-next']
    ].forEach(function (d) {
      var b = key(el('button', 'wn-cal-step'), d[3]);
      b.type = 'button';
      b.setAttribute('aria-label', d[1]);
      b.appendChild(glyph(d[0] === 'back' ? 'up' : 'down'));
      b.addEventListener('click', function () {
        ctx.set({ dvCalM: shift + d[2] });
      });
      head.appendChild(b);
    });
    box.appendChild(head);
    var grid = el('table', 'wn-cal-grid');
    grid.setAttribute('aria-label', title.textContent);
    var thead = el('thead');
    var row = el('tr');
    for (var w = 0; w < 7; w++) {
      var name;
      try {
        name = new Intl.DateTimeFormat(ctx.lang === 'ar' ? 'ar' : 'en', { weekday: 'narrow' }).format(
          new Date(2026, 10, 29 + w)
        );
      } catch (e) {
        name = String(w);
      }
      var th = el('th', 'wn-cal-wd', name);
      th.setAttribute('scope', 'col');
      row.appendChild(th);
    }
    thead.appendChild(row);
    grid.appendChild(thead);
    var tbody = el('tbody');
    var start = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay());
    for (var r = 0; r < 6; r++) {
      row = el('tr');
      for (var c = 0; c < 7; c++) {
        var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + r * 7 + c);
        var cell = el('td', 'wn-cal-day', ctx.num(d.getDate()));
        if (d.getMonth() !== first.getMonth()) cell.setAttribute('data-out', 'true');
        if (d.getFullYear() === TODAY[0] && d.getMonth() === TODAY[1] && d.getDate() === TODAY[2])
          cell.setAttribute('aria-current', 'date');
        row.appendChild(cell);
      }
      tbody.appendChild(row);
    }
    grid.appendChild(tbody);
    box.appendChild(grid);
    flyoutKeys(ctx, box, 'wn-clock');
    return box;
  }

  // The start menu: a search field, the pinned apps, the person and the power key.
  function startMenu(ctx, T, o) {
    var box = el('div', 'wn-flyout wn-start');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.start);
    var field = key(el('input', 'wn-start-search'), 'wn-start-q');
    field.type = 'search';
    field.setAttribute('aria-label', T.find);
    field.placeholder = T.find;
    box.appendChild(field);
    box.appendChild(el('strong', 'wn-start-h', T.pinned));
    var grid = el('div', 'wn-start-grid');
    (o.taskbar || []).concat(['settings']).forEach(function (it, i) {
      var d = typeof it === 'string' ? { glyph: it } : it;
      var label = d.label || TEXT[ctx.lang].apps[d.glyph] || '';
      var b = key(el('button', 'wn-start-app'), 'wn-start-' + i);
      b.type = 'button';
      var tile = el('span', 'dv-tile dv-tile--' + (d.tone || TONES[d.glyph] || 'primary'));
      tile.setAttribute('aria-hidden', 'true');
      tile.appendChild(glyph(d.glyph));
      b.appendChild(tile);
      b.appendChild(el('span', null, label));
      b.addEventListener('click', function () {
        ctx.set({ dvFly: '' });
        if (d.open && winState(ctx) !== 'open' && winState(ctx) !== 'full') ctx.set({ dvWin: 'open' });
        if (typeof d.run === 'function') d.run();
      });
      grid.appendChild(b);
    });
    box.appendChild(grid);
    var foot = el('div', 'wn-start-foot');
    var me = el('span', 'wn-start-me');
    var face = el('span', 'dv-me', (o.user || ctx.brand || 'S').charAt(0));
    face.setAttribute('aria-hidden', 'true');
    me.appendChild(face);
    me.appendChild(el('span', null, o.user || ctx.brand || ''));
    foot.appendChild(me);
    var power = key(el('button', 'dv-tool wn-power'), 'wn-power');
    power.type = 'button';
    power.setAttribute('aria-label', T.power);
    power.appendChild(glyph('power'));
    power.addEventListener('click', function () {
      ctx.set({ dvFly: '' });
    });
    foot.appendChild(power);
    box.appendChild(foot);
    flyoutKeys(ctx, box, 'wn-start');
    return box;
  }

  /* A Windows 11 desktop: a wallpaper from the identity's colors, the window, the taskbar centred at the bottom (the
     start key, a neutral four-square glyph, search, the apps), the notification area at its end (o.tray's icons, the
     system's, the clock with its calendar), toasts at the bottom end. o: { app, glyph, window, taskbar, tray, flyout,
     toasts, overlay, badge, user } (see the head of this file). */
  function windows(ctx, o) {
    o = o || {};
    var T = TEXT[ctx.lang].win;
    var state = winState(ctx);
    var fly = typeof ctx.state.dvFly === 'string' ? ctx.state.dvFly : '';
    var desk = el('div', 'dv-win11');
    desk.setAttribute('data-win', state);

    var area = el('div', 'dv-desk wn-area');
    if (state === 'open' || state === 'full') {
      if (o.window) area.appendChild(o.window);
    } else {
      var note = el('div', 'dv-empty');
      var words = state === 'min' ? T.minimized : T.closed;
      note.appendChild(el('strong', null, words[0]));
      note.appendChild(el('span', null, words[1]));
      var again = key(el('button', 'dv-empty-key', words[2]), 'dv-reopen');
      again.type = 'button';
      again.addEventListener('click', function () {
        ctx.set({ dvWin: 'open' });
      });
      note.appendChild(again);
      area.appendChild(note);
    }
    desk.appendChild(area);

    (o.overlay || []).forEach(function (n) {
      if (n) desk.appendChild(n);
    });

    // A click outside an open menu or flyout closes it.
    var menuOpen = typeof ctx.state.dvMenu === 'number' && ctx.state.dvMenu !== -1;
    if (menuOpen) desk.setAttribute('data-menu', 'open');
    if (fly || menuOpen) {
      var catcher = el('div', 'dv-catch');
      catcher.addEventListener('pointerdown', function () {
        ctx.set({ dvFly: '', dvMenu: -1 });
      });
      desk.appendChild(catcher);
    }

    if (o.toasts && o.toasts.length) {
      var toasts = el('div', 'wn-toasts');
      o.toasts.forEach(function (n) {
        if (n) toasts.appendChild(n);
      });
      desk.appendChild(toasts);
    }

    var bar = el('nav', 'wn-taskbar');
    bar.setAttribute('aria-label', T.taskbar);
    var mid = el('div', 'wn-task-mid');
    var start = key(el('button', 'wn-task wn-start-key'), 'wn-start');
    start.type = 'button';
    start.setAttribute('aria-label', T.start);
    start.setAttribute('aria-haspopup', 'dialog');
    start.setAttribute('aria-expanded', fly === 'start' ? 'true' : 'false');
    start.appendChild(glyph('squares'));
    start.addEventListener('click', function () {
      flyout(ctx, 'start');
    });
    mid.appendChild(start);
    var find = key(el('button', 'wn-task wn-find'), 'wn-search');
    find.type = 'button';
    find.setAttribute('aria-label', T.search);
    find.appendChild(glyph('search'));
    find.addEventListener('click', function () {
      flyout(ctx, 'start');
    });
    mid.appendChild(find);
    (o.taskbar || []).forEach(function (it, i) {
      var d = typeof it === 'string' ? { glyph: it } : it;
      var label = d.label || TEXT[ctx.lang].apps[d.glyph] || '';
      var b = key(el('button', 'wn-task wn-task-app'), 'wn-task-' + i);
      b.type = 'button';
      var tile = el('span', 'dv-tile dv-tile--' + (d.tone || TONES[d.glyph] || 'primary'));
      tile.setAttribute('aria-hidden', 'true');
      tile.appendChild(glyph(d.glyph));
      b.appendChild(tile);
      if (d.open) b.setAttribute('data-open', state === 'open' || state === 'full' ? 'active' : 'true');
      b.setAttribute('aria-label', badgeOn(ctx, TEXT[ctx.lang], b, label, d.badge));
      var tip = el('span', 'dv-tip', label);
      tip.setAttribute('aria-hidden', 'true');
      b.appendChild(tip);
      b.addEventListener('click', function () {
        if (d.open) ctx.set({ dvWin: state === 'open' || state === 'full' ? 'min' : 'open', dvFly: '' });
        if (typeof d.run === 'function') d.run();
      });
      mid.appendChild(b);
    });
    bar.appendChild(mid);

    var tray = el('div', 'wn-tray');
    var more = key(el('button', 'wn-tray-key'), 'wn-hidden');
    more.type = 'button';
    more.setAttribute('aria-label', T.hidden);
    more.appendChild(glyph('up'));
    tray.appendChild(more);
    (o.tray || []).forEach(function (n) {
      if (n) tray.appendChild(n);
    });
    var sys = el('span', 'wn-sys');
    sys.setAttribute('aria-hidden', 'true');
    sys.appendChild(glyph('wifi'));
    sys.appendChild(glyph('volume'));
    sys.appendChild(battery());
    tray.appendChild(sys);
    var clockKey = key(el('button', 'wn-tray-key wn-clock'), 'wn-clock');
    clockKey.type = 'button';
    clockKey.setAttribute('aria-haspopup', 'dialog');
    clockKey.setAttribute('aria-expanded', fly === 'calendar' ? 'true' : 'false');
    clockKey.setAttribute('aria-label', T.clock + ': ' + clock(ctx) + ' ' + shortDate(ctx));
    var time = el('span', 'wn-time', clock(ctx));
    time.setAttribute('aria-hidden', 'true');
    var date = el('span', 'wn-date', shortDate(ctx));
    date.setAttribute('aria-hidden', 'true');
    clockKey.appendChild(time);
    clockKey.appendChild(date);
    clockKey.addEventListener('click', function () {
      flyout(ctx, 'calendar');
    });
    tray.appendChild(clockKey);
    bar.appendChild(tray);
    desk.appendChild(bar);

    var box = null;
    if (fly === 'start') box = startMenu(ctx, T, o);
    else if (fly === 'calendar') box = calendarFlyout(ctx, T);
    else if (fly && o.flyout) box = o.flyout;
    if (box) {
      desk.appendChild(box);
      flyoutFocus(desk, box);
    }
    settle(ctx, desk, '.dv-window, .wn-flyout, .dv-popup, .dv-about, .wn-toast', 'dvSeenWin');
    return desk;
  }

  /* ---------------------------------------------------------------- the browser */

  function round(name, label, k, fn, disabled) {
    var b = key(el('button', 'dv-tool'), k);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.appendChild(glyph(name));
    if (disabled) b.disabled = true;
    if (typeof fn === 'function')
      b.addEventListener('click', function () {
        fn();
      });
    return b;
  }

  function browser(ctx, o) {
    o = o || {};
    var T = TEXT[ctx.lang].browser;
    var state = winState(ctx);
    var win = el('section', 'dv-window dv-browser');
    if (o.label) win.setAttribute('aria-label', o.label);

    var strip = el('header', 'dv-tabstrip');
    strip.appendChild(lights(ctx, TEXT[ctx.lang], state));
    var tabs = el('div', 'dv-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', T[10]);
    (o.tabs || []).forEach(function (tab) {
      var on = tab.id === o.active;
      var cell = el('div', 'dv-tab' + (on ? ' is-on' : ''));
      var b = key(el('button', 'dv-tab-key'), 'dv-tab-' + tab.id);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      var fav = el('span', 'dv-fav', tab.letter || (tab.title || ' ').charAt(0));
      fav.setAttribute('aria-hidden', 'true');
      if (tab.tone) fav.setAttribute('data-tone', tab.tone);
      b.appendChild(fav);
      b.appendChild(el('span', 'dv-tab-title', tab.title || ''));
      b.addEventListener('click', function () {
        if (typeof o.onTab === 'function') o.onTab(tab.id);
      });
      cell.appendChild(b);
      if (typeof o.onClose === 'function') {
        var x = round('close', T[4], 'dv-tab-x-' + tab.id, function () {
          o.onClose(tab.id);
        });
        x.classList.add('dv-tab-x');
        cell.appendChild(x);
      }
      tabs.appendChild(cell);
    });
    if (typeof o.onNew === 'function') {
      var add = round('plus', T[3], 'dv-tab-new', o.onNew);
      add.classList.add('dv-tab-new');
      tabs.appendChild(add);
    }
    strip.appendChild(tabs);
    win.appendChild(strip);

    var bar = el('div', 'dv-toolbar');
    bar.appendChild(round('back', T[0], 'dv-back', o.onBack, !o.canBack));
    bar.appendChild(round('forward', T[1], 'dv-forward', o.onForward, !o.canForward));
    bar.appendChild(round('reload', T[2], 'dv-reload', o.onReload));
    var omni = el('div', 'dv-omni');
    var lock = glyph(o.secure === false ? 'browser' : 'lock', 'dv-lock');
    omni.appendChild(lock);
    if (typeof o.onGo === 'function') {
      var field = key(el('input', 'dv-url'), 'dv-url');
      field.type = 'text';
      field.value = o.url || '';
      field.setAttribute('aria-label', T[9]);
      field.setAttribute('dir', 'ltr');
      field.setAttribute('spellcheck', 'false');
      field.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          o.onGo(field.value);
        }
      });
      omni.appendChild(field);
    } else {
      var url = el('span', 'dv-url', o.url || '');
      url.setAttribute('dir', 'ltr');
      url.setAttribute('aria-label', T[9]);
      url.setAttribute('role', 'textbox');
      url.setAttribute('aria-readonly', 'true');
      omni.appendChild(url);
    }
    var star = round('star', T[6], 'dv-star');
    star.classList.add('dv-star');
    omni.appendChild(star);
    bar.appendChild(omni);
    var tools = el('div', 'dv-tools');
    (o.tools || []).forEach(function (t) {
      tools.appendChild(t);
    });
    tools.appendChild(round('puzzle', T[7], 'dv-puzzle', o.onExtensions));
    var me = el('span', 'dv-me', o.me || 'S');
    me.setAttribute('aria-label', T[8]);
    me.setAttribute('role', 'img');
    tools.appendChild(me);
    bar.appendChild(tools);
    win.appendChild(bar);

    var page = el('div', 'dv-page');
    page.setAttribute('data-scroll', o.k || 'dv-page');
    if (o.page) page.appendChild(o.page);
    win.appendChild(page);
    (o.overlay || []).forEach(function (n) {
      if (n) win.appendChild(n);
    });
    return win;
  }

  /* ---------------------------------------------------------------- styles */

  var CSS = [
    // --- the phone
    '.dv-phone-stage { display: grid; place-items: center; min-block-size: var(--sc-view); padding: 20px 12px; background: radial-gradient(60% 55% at 50% 45%, color-mix(in srgb, var(--color-primary) 14%, transparent), transparent 70%), var(--color-surface); }',
    '.dv-phone { zoom: 0.5; zoom: clamp(0.42, (var(--sc-view-n) - 40) / 880, 1); position: relative; flex: none; inline-size: 417px; block-size: 876px; padding: 12px; border-radius: 68px; background: linear-gradient(145deg, #4a4a4f, #1d1d20 35%, #2e2e32 70%, #4a4a4f); box-shadow: inset 0 0 0 1.5px #6a6a70, inset 0 0 0 4px #0b0b0d, 0 0 0 1px #111114, 0 40px 80px -30px rgb(0 0 0 / 0.55), 0 18px 30px -18px rgb(0 0 0 / 0.4); }',
    '.dv-key { position: absolute; inline-size: 4px; border-radius: 2px; background: linear-gradient(90deg, #2a2a2e, #55555b); }',
    '.dv-key--action { inset-inline-start: -3px; inset-block-start: 150px; block-size: 34px; }',
    '.dv-key--up { inset-inline-start: -3px; inset-block-start: 210px; block-size: 62px; }',
    '.dv-key--down { inset-inline-start: -3px; inset-block-start: 286px; block-size: 62px; }',
    '.dv-key--power { inset-inline-end: -3px; inset-block-start: 236px; block-size: 98px; }',
    '.dv-glass { --dv-top: 54px; --dv-bottom: 34px; position: relative; block-size: 100%; overflow: hidden; border-radius: 56px; background: var(--color-background); color: var(--color-on-surface); isolation: isolate; container: dv-screen / inline-size; font-size: 17px; line-height: 1.35; }',
    '.dv-status { position: absolute; z-index: 90; inset-block-start: 0; inset-inline: 0; display: grid; grid-template-columns: minmax(0, 1fr) 126px minmax(0, 1fr); align-items: center; block-size: var(--dv-top); padding-block-start: 4px; pointer-events: none; color: var(--color-on-surface); font-family: var(--font-numerals); font-weight: 600; font-size: 17px; }',
    '.dv-glass[data-bar="light"] .dv-status, .dv-glass[data-bar="light"] .dv-home { color: #fff; }',
    '.dv-time { justify-self: center; letter-spacing: -0.01em; }',
    '.dv-status-icons { justify-self: center; display: inline-flex; align-items: center; gap: 6px; }',
    '.dv-status-icons .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.dv-battery { position: relative; display: inline-block; inline-size: 26px; block-size: 13px; padding: 1.5px; border-radius: 4px; border: 1.2px solid color-mix(in srgb, currentColor 45%, transparent); }',
    '.dv-battery::after { content: ""; position: absolute; inset-inline-end: -4px; inset-block-start: 3.5px; inline-size: 2px; block-size: 4px; border-radius: 0 1px 1px 0; background: color-mix(in srgb, currentColor 45%, transparent); }',
    '.dv-battery-level { display: block; block-size: 100%; inline-size: 82%; border-radius: 2px; background: currentColor; }',
    '.dv-island { position: absolute; z-index: 91; inset-block-start: 11px; inset-inline: 0; margin-inline: auto; inline-size: 126px; block-size: 37px; border-radius: 20px; background: #000; pointer-events: none; }',
    '.dv-home { position: absolute; z-index: 91; inset-block-end: 8px; inset-inline: 0; margin-inline: auto; inline-size: 139px; block-size: 5px; border-radius: 3px; background: currentColor; color: var(--color-on-surface); opacity: 0.85; pointer-events: none; }',
    // On a narrow preview (a phone's own browser) the frame goes: the screen fills the window. The query names the
    // scene's box: inside the phone, the screen itself is a box of its own (393 wide).
    '@container scene (max-width: 34rem) { .dv-phone-stage { padding: 0; min-block-size: 0; background: none; } .dv-phone { zoom: 1; inline-size: 100%; block-size: var(--sc-view); min-block-size: 360px; padding: 0; border-radius: 0; background: none; box-shadow: none; } .dv-key, .dv-island { display: none; } .dv-glass { border-radius: 0; --dv-top: 44px; --dv-bottom: 26px; } .dv-status { grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr); font-size: 15px; } }',
    // A live activity in the Dynamic Island (add-ons batch 6, part B): the pill grows; open, it is a card
    '.dv-island--live { display: flex; align-items: center; justify-content: space-between; gap: 8px; inline-size: 210px; padding: 0 12px; border: 0; color: #fff; font: inherit; font-family: var(--font-numerals); font-size: 14px; font-weight: 600; line-height: 1; pointer-events: auto; cursor: pointer; transition: inline-size 0.3s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '.dv-island--live:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.dv-glass:has(> .dv-island--live) .dv-status { grid-template-columns: minmax(0, 1fr) 210px minmax(0, 1fr); }',
    '.dv-glass:has(> .dv-island--open) .dv-status { visibility: hidden; }',
    '.dv-island-lead, .dv-island-trail { display: inline-flex; flex: none; align-items: center; gap: 4px; min-inline-size: 0; }',
    '.dv-island-cam { flex: 1; }',
    '.dv-island--open { display: block; inset-block-start: 8px; inline-size: calc(100% - 16px); block-size: auto; min-block-size: 37px; padding: 16px 18px; border-radius: 40px; text-align: start; font-family: var(--font-body); font-weight: 400; line-height: 1.3; }',
    '.dv-island-body { display: block; animation: dv-island-in 0.35s cubic-bezier(0.3, 0.7, 0.2, 1); transform-origin: 50% 0; }',
    '@keyframes dv-island-in { from { opacity: 0; transform: scale(0.6, 0.3); } }',
    '@container scene (max-width: 34rem) { .dv-island.dv-island--live { display: flex; inset-block-start: 5px; block-size: 30px; inline-size: min(56%, 210px); } .dv-island.dv-island--open { display: block; inset-block-start: 6px; block-size: auto; inline-size: calc(100% - 12px); } .dv-glass:has(> .dv-island--live) .dv-status { grid-template-columns: minmax(0, 1fr) min(56%, 210px) minmax(0, 1fr); } }',

    // --- the tablets (catalog plan, phase 7): drawn at their size and scaled (--dv-tzoom, set once on screen; until
    // then by the window's height)
    '.dv-tab-stage { display: grid; place-items: center; min-block-size: var(--sc-view); padding: 16px 12px; background: radial-gradient(60% 55% at 50% 45%, color-mix(in srgb, var(--color-primary) 12%, transparent), transparent 70%), var(--color-surface); }',
    '.dv-tablet { zoom: 0.5; zoom: var(--dv-tzoom, clamp(0.3, (var(--sc-view-n) - 40) / 880, 0.7)); position: relative; flex: none; padding: 18px; border-radius: 42px; background: linear-gradient(150deg, #48494e, #1c1c1f 40%, #2c2c30 75%, #48494e); box-shadow: inset 0 0 0 1.5px #66676c, inset 0 0 0 4px #0b0b0d, 0 0 0 1px #111114, 0 50px 90px -36px rgb(0 0 0 / 0.55), 0 20px 34px -20px rgb(0 0 0 / 0.4); }',
    '.dv-tablet--ipad { inline-size: 1216px; block-size: 856px; }',
    '.dv-tablet--droid { inline-size: 1308px; block-size: 828px; padding: 14px; border-radius: 34px; background: linear-gradient(150deg, #3a3b3f, #17181a 40%, #26272a 75%, #3a3b3f); }',
    '.dv-tkey { position: absolute; block-size: 4px; border-radius: 2px; background: linear-gradient(180deg, #2a2a2e, #55555b); }',
    '.dv-tkey--top { inset-block-start: -3px; inset-inline-end: 90px; inline-size: 70px; }',
    '.dv-tkey--vol { inset-block-start: -3px; inset-inline-start: 120px; inline-size: 110px; }',
    '.dv-tcam { position: absolute; inset-block-start: 6px; inset-inline: 0; margin-inline: auto; inline-size: 7px; block-size: 7px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #3a4a6a, #07080c 60%); }',
    '.dv-tablet--droid .dv-tcam { inset-block-start: 4px; }',
    '.dv-tglass { border-radius: 24px; --dv-top: 28px; --dv-bottom: 22px; font-size: 16px; }',
    '.dv-tablet--droid .dv-tglass { border-radius: 20px; --dv-top: 30px; --dv-bottom: 20px; }',
    '.dv-tstatus { display: flex; justify-content: space-between; padding: 4px 22px 0; font-size: 14px; }',
    '.dv-tstatus-start { display: inline-flex; gap: 8px; align-items: center; }',
    '.dv-tdate { font-weight: 600; }',
    '.dv-tpct { font-size: 13px; }',
    '.dv-tstatus .dv-status-icons { gap: 7px; }',
    '.dv-tstatus .dv-status-icons .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.dv-thome { inline-size: 320px; inset-block-end: 7px; }',
    '.dv-tablet--droid .dv-thome { inline-size: 120px; block-size: 4px; }',
    '@container scene (max-width: 48rem) { .dv-tab-stage { padding: 0; min-block-size: 0; background: none; } .dv-tablet, .dv-tablet--droid { zoom: 1; inline-size: 100%; block-size: var(--sc-view); min-block-size: 420px; padding: 0; border-radius: 0; background: none; box-shadow: none; } .dv-tkey, .dv-tcam, .dv-thome { display: none; } .dv-tglass, .dv-tablet--droid .dv-tglass { border-radius: 0; --dv-top: 0px; --dv-bottom: 0px; } .dv-tstatus { display: none; } }',

    // --- the cashier's counter and the kiosk (catalog plan, phase 7): a screen on a stand with a card reader, and an
    // upright kiosk with its reader and receipt printer; scaled like the tablets
    '.dv-pos-stage { background: radial-gradient(60% 55% at 50% 40%, color-mix(in srgb, var(--color-primary) 10%, transparent), transparent 70%), linear-gradient(180deg, var(--color-surface) 70%, color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface))); }',
    '.dv-pos { zoom: 0.5; zoom: var(--dv-tzoom, clamp(0.25, (var(--sc-view-n) - 40) / 1100, 0.6)); position: relative; flex: none; display: grid; justify-items: center; }',
    '.dv-pos-bezel { position: relative; z-index: 1; padding: 16px; border-radius: 22px; background: linear-gradient(160deg, #2b2c30, #111214 55%, #222326); box-shadow: inset 0 0 0 1.5px #4a4b50, 0 40px 80px -36px rgb(0 0 0 / 0.55), 0 16px 30px -18px rgb(0 0 0 / 0.4); }',
    '.dv-pos--counter .dv-pos-bezel { inline-size: 1398px; block-size: 800px; }',
    '.dv-pglass { border-radius: 8px; --dv-top: 0px; --dv-bottom: 0px; font-size: 16px; }',
    '.dv-pos-foot { position: relative; inline-size: 100%; display: grid; justify-items: center; }',
    '.dv-pos-neck { inline-size: 120px; block-size: 150px; background: linear-gradient(90deg, #1a1b1e, #3d3e43 45%, #1a1b1e); }',
    '.dv-pos-base { inline-size: 420px; block-size: 26px; border-radius: 14px 14px 8px 8px; background: linear-gradient(180deg, #45464b, #1c1d20); box-shadow: 0 18px 30px -14px rgb(0 0 0 / 0.5); }',
    '.dv-pos--counter .dv-reader { position: absolute; inset-block-end: 0; inset-inline-start: 60px; inline-size: 112px; block-size: 168px; padding: 10px; gap: 8px; }',
    '.dv-pos--counter .dv-reader-screen { block-size: 54px; font-size: 12px; }',
    '.dv-reader { inline-size: 132px; block-size: 214px; padding: 12px; display: grid; grid-template-rows: auto 1fr auto; gap: 10px; border-radius: 20px; background: linear-gradient(170deg, #34353a, #141518); box-shadow: inset 0 0 0 1.5px #55565c, 0 20px 30px -16px rgb(0 0 0 / 0.55); }',
    '.dv-reader-screen { block-size: 68px; display: grid; place-items: center; padding: 6px; border-radius: 8px; background: #0b1a16; color: #b9f3dc; font: 600 13px/1.25 var(--font-body); text-align: center; overflow: hidden; }',
    '.dv-reader-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }',
    '.dv-reader-key { border-radius: 5px; background: #4a4b51; box-shadow: inset 0 -2px 0 #222; }',
    '.dv-reader-light { justify-self: center; inline-size: 40px; block-size: 5px; border-radius: 3px; background: #3a3b40; }',
    '.dv-reader--wait .dv-reader-light { background: #f5b942; box-shadow: 0 0 10px #f5b942; animation: dv-reader-blink 1s ease-in-out infinite; }',
    '.dv-reader--ok .dv-reader-light { background: #3fd68b; box-shadow: 0 0 12px #3fd68b; }',
    '.dv-reader--fail .dv-reader-light { background: #ff5a5a; box-shadow: 0 0 12px #ff5a5a; }',
    '.dv-reader--ok .dv-reader-screen { color: #3fd68b; }',
    '.dv-reader--fail .dv-reader-screen { color: #ff8a8a; }',
    '@keyframes dv-reader-blink { 50% { opacity: 0.35; } }',
    '@media (prefers-reduced-motion: reduce) { .dv-reader--wait .dv-reader-light { animation: none; } }',
    '.dv-kiosk-crown { inline-size: 800px; block-size: 70px; display: grid; place-items: center; border-radius: 26px 26px 0 0; background: linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 80%, #000), color-mix(in srgb, var(--color-primary) 55%, #000)); color: #fff; font: 700 26px var(--font-heading); }',
    '.dv-pos--kiosk .dv-pos-bezel { inline-size: 800px; block-size: 1324px; border-radius: 0; padding: 22px 40px; }',
    '.dv-kiosk-panel { inline-size: 800px; block-size: 250px; display: flex; justify-content: center; align-items: start; gap: 90px; padding-block-start: 22px; border-radius: 0 0 26px 26px; background: linear-gradient(180deg, #26272b, #141518); box-shadow: 0 50px 80px -40px rgb(0 0 0 / 0.6); }',
    '.dv-kiosk-panel .dv-reader { block-size: 200px; }',
    '.dv-printer { position: relative; inline-size: 240px; display: grid; justify-items: center; }',
    '.dv-printer-mouth { inline-size: 240px; block-size: 18px; border-radius: 9px; background: #050506; box-shadow: inset 0 3px 6px #000, 0 1px 0 #4a4b50; }',
    '.dv-ticket { position: relative; inline-size: 210px; margin-block-start: -9px; padding: 22px 16px 18px; background: #fbfbf8; color: #1b1b1d; font: 15px/1.4 var(--font-body); text-align: center; box-shadow: 0 14px 24px -12px rgb(0 0 0 / 0.6); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 90% 100%, 80% calc(100% - 8px), 70% 100%, 60% calc(100% - 8px), 50% 100%, 40% calc(100% - 8px), 30% 100%, 20% calc(100% - 8px), 10% 100%, 0 calc(100% - 8px)); animation: dv-ticket-out 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) both; transform-origin: 50% 0; }',
    '.dv-ticket.dv-still { animation: none; }',
    '@keyframes dv-ticket-out { from { clip-path: inset(0 0 100% 0); translate: 0 -30px; } }',
    '@media (prefers-reduced-motion: reduce) { .dv-ticket { animation: none; } }',
    '@container scene (max-width: 48rem) { .dv-pos { zoom: 1; inline-size: 100%; } .dv-pos-bezel, .dv-pos--counter .dv-pos-bezel, .dv-pos--kiosk .dv-pos-bezel { inline-size: 100%; block-size: var(--sc-view); min-block-size: 480px; padding: 0; border-radius: 0; background: none; box-shadow: none; } .dv-pglass { border-radius: 0; } .dv-kiosk-crown, .dv-pos-neck, .dv-pos-base, .dv-reader { display: none; } .dv-pos-foot, .dv-kiosk-panel { position: static; inline-size: 100%; block-size: auto; padding: 0; gap: 0; background: none; box-shadow: none; } .dv-printer-mouth { display: none; } .dv-ticket { margin: 12px auto; } }',

    // --- iOS building blocks (the app's screen is an .ios-screen)
    '.ios-screen { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); }',
    '.ios-screen :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    '.ios-screen :where(button) { cursor: pointer; }',
    '.ios-screen :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.ios-grouped { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .ios-grouped { background: var(--color-background); }',
    '.ios-scroll { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding-block: calc(var(--dv-top) + 52px) calc(var(--dv-bottom) + 96px); }',
    '.ios-scroll::-webkit-scrollbar { display: none; }',
    '.ios-scroll--bare { padding-block-start: var(--dv-top); }',
    '.ios-scroll--notabs { padding-block-end: calc(var(--dv-bottom) + 24px); }',
    '.ios-nav { position: absolute; z-index: 30; inset-block-start: 0; inset-inline: 0; display: flex; align-items: center; gap: 10px; min-block-size: calc(var(--dv-top) + 52px); padding: var(--dv-top) 16px 6px; background: linear-gradient(to bottom, var(--color-background) 62%, color-mix(in srgb, var(--color-background) 0%, transparent)); }',
    '.ios-grouped .ios-nav { background: linear-gradient(to bottom, color-mix(in srgb, var(--color-surface) 70%, var(--color-background)) 62%, transparent); }',
    '.scene[data-mode="dark"] .ios-grouped .ios-nav { background: linear-gradient(to bottom, var(--color-background) 62%, transparent); }',
    '.ios-nav-title { flex: 1; min-inline-size: 0; text-align: center; font-weight: 600; font-size: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ios-nav-side { display: flex; gap: 8px; min-inline-size: 44px; }',
    '.ios-nav-side:last-child { justify-content: flex-end; }',
    '.ios-large { margin: 4px 16px 14px; font-family: var(--font-heading); font-weight: 700; font-size: 34px; line-height: 1.15; letter-spacing: -0.01em; overflow-wrap: anywhere; }',
    '.ios-round { display: inline-grid; place-items: center; flex: none; inline-size: 44px; block-size: 44px; padding: 0; border-radius: 50%; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: color-mix(in srgb, var(--color-background) 72%, transparent); -webkit-backdrop-filter: blur(16px) saturate(1.6); backdrop-filter: blur(16px) saturate(1.6); box-shadow: 0 2px 10px -2px color-mix(in srgb, var(--color-on-surface) 16%, transparent); color: var(--color-on-surface); transition: transform 0.15s; }',
    '.ios-round:active { transform: scale(0.92); }',
    '.ios-round .hw-icon, .ios-round .dv-glyph { inline-size: 22px; block-size: 22px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ios-pill { display: inline-flex; align-items: center; gap: 6px; min-block-size: 44px; padding-inline: 16px; border-radius: 999px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: color-mix(in srgb, var(--color-background) 72%, transparent); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); font-weight: 600; }',
    // The floating tab bar of today's iPhone: a glass capsule over the content.
    '.ios-tabbar { position: absolute; z-index: 40; inset-inline: 20px; inset-block-end: calc(var(--dv-bottom) - 8px); display: flex; padding: 4px; border-radius: 999px; background: color-mix(in srgb, var(--color-background) 70%, transparent); -webkit-backdrop-filter: blur(20px) saturate(1.8); backdrop-filter: blur(20px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); box-shadow: 0 10px 30px -10px color-mix(in srgb, var(--color-on-surface) 35%, transparent); }',
    '.ios-tab { flex: 1; min-inline-size: 0; display: grid; justify-items: center; gap: 1px; padding: 6px 2px 5px; border: 0; border-radius: 999px; background: none; font-size: 10px !important; font-weight: 600; line-height: 1.2; color: var(--color-on-surface); transition: background-color 0.2s, color 0.2s; }',
    '.ios-tab[aria-selected="true"], .ios-tab[aria-current="page"] { color: var(--color-primary); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ios-tab .hw-icon, .ios-tab .dv-glyph { inline-size: 26px; block-size: 26px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ios-tab > span:last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    // Inset grouped lists
    '.ios-caption { margin: 0 32px 7px; font-size: 13px; color: var(--color-muted-text); text-transform: none; }',
    '.ios-foot { margin: -14px 32px 22px; font-size: 13px; color: var(--color-muted-text); }',
    '.ios-list { margin: 0 16px 22px; padding: 0; list-style: none; border-radius: 22px; overflow: hidden; background: var(--color-background); }',
    '.ios-grouped .ios-list { background: var(--color-background); }',
    '.scene[data-mode="dark"] .ios-list { background: var(--color-surface); }',
    '.ios-list > li { position: relative; }',
    '.ios-list > li + li::before { content: ""; position: absolute; z-index: 1; inset-block-start: 0; inset-inline: 58px 0; border-block-start: 0.5px solid var(--color-border); pointer-events: none; }',
    '.ios-list--plain > li + li::before { inset-inline-start: 16px; }',
    '.ios-cell { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 52px; margin: 0; padding: 8px 16px; border: 0; background: none; text-align: start; font-size: 17px; color: inherit; }',
    'button.ios-cell:active { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ios-cell-icon { display: grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; border-radius: 8px; color: var(--color-on-primary); background: var(--color-primary); }',
    '.ios-cell-icon .hw-icon, .ios-cell-icon .dv-glyph { inline-size: 18px; block-size: 18px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ios-cell-main { display: grid; flex: 1; min-inline-size: 0; }',
    '.ios-cell-main > * { overflow-wrap: anywhere; }',
    '.ios-cell-sub { font-size: 14px; color: var(--color-muted-text); }',
    '.ios-cell-value { flex: none; color: var(--color-muted-text); }',
    '.ios-chev { flex: none; inline-size: 14px; block-size: 14px; color: color-mix(in srgb, var(--color-muted-text) 70%, transparent); }',
    '.ios-chev .hw-icon { inline-size: 14px; block-size: 14px; padding: 0; background: none; border: 0; }',
    // Switch, segmented control, search field, buttons
    '.ios-switch { position: relative; flex: none; inline-size: 51px; block-size: 31px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 16%, transparent); transition: background-color 0.25s; }',
    '.ios-switch::after { content: ""; position: absolute; inset-block-start: 2px; inset-inline-start: 2px; inline-size: 27px; block-size: 27px; border-radius: 50%; background: #fff; box-shadow: 0 3px 8px rgb(0 0 0 / 0.15), 0 1px 1px rgb(0 0 0 / 0.16); transition: translate 0.25s cubic-bezier(0.3, 0.7, 0.4, 1); }',
    '.ios-switch[aria-checked="true"] { background: var(--color-success); }',
    '.ios-switch[aria-checked="true"]::after { translate: 20px 0; }',
    '.scene[dir="rtl"] .ios-switch[aria-checked="true"]::after { translate: -20px 0; }',
    '.ios-seg { display: flex; margin: 0 16px 16px; padding: 3px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ios-seg > button { flex: 1; min-inline-size: 0; min-block-size: 32px; padding: 4px 8px; border: 0; border-radius: 999px; background: none; font-size: 14px; font-weight: 600; transition: background-color 0.2s, box-shadow 0.2s; }',
    '.ios-seg > button[aria-pressed="true"], .ios-seg > button[aria-selected="true"] { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .ios-seg > button[aria-pressed="true"], .scene[data-mode="dark"] .ios-seg > button[aria-selected="true"] { background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-background)); }',
    '.ios-search { display: flex; align-items: center; gap: 8px; margin: 0 16px 14px; padding-inline: 14px; min-block-size: 44px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-muted-text); }',
    '.ios-search input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 17px; color: var(--color-on-surface); }',
    '.ios-search .hw-icon, .ios-search .dv-glyph { inline-size: 20px; block-size: 20px; padding: 0; background: none; border: 0; }',
    '.ios-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-block-size: 52px; padding-inline: 22px; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary) !important; font-size: 17px; font-weight: 600; transition: transform 0.15s, opacity 0.2s; }',
    '.ios-btn:active { transform: scale(0.97); }',
    '.ios-btn:disabled { opacity: 0.45; }',
    '.ios-btn--wide { display: flex; inline-size: calc(100% - 32px); margin-inline: 16px; }',
    '.ios-btn--tinted { background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-primary) !important; }',
    '.ios-btn--plain { background: none; color: var(--color-primary) !important; }',
    '.ios-btn--danger { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger) !important; }',
    // Sheets, alerts, banners
    '.ios-dim { position: absolute; z-index: 60; inset: 0; background: rgb(0 0 0 / 0.32); animation: dv-fade 0.25s ease-out; }',
    '.ios-sheet { position: absolute; z-index: 61; inset-inline: 8px; inset-block-end: 8px; display: flex; flex-direction: column; max-block-size: calc(100% - var(--dv-top) - 16px); overflow: hidden; border-radius: 42px; background: var(--color-background); box-shadow: 0 -10px 40px -10px rgb(0 0 0 / 0.3); animation: dv-up 0.42s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.scene[data-mode="dark"] .ios-sheet { background: var(--color-surface); }',
    '.ios-sheet--full { inset-block-start: calc(var(--dv-top) + 8px); }',
    '.ios-sheet-body { flex: 1; min-block-size: 0; overflow-y: auto; padding: 0 0 calc(var(--dv-bottom) + 8px); }',
    '.ios-grabber { flex: none; inline-size: 36px; block-size: 5px; margin: 8px auto 6px; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.ios-sheet-head { display: flex; align-items: center; gap: 10px; padding: 4px 16px 10px; }',
    '.ios-sheet-head h2, .ios-sheet-head h3 { flex: 1; margin: 0; text-align: center; font-size: 17px; font-weight: 600; }',
    '.ios-alert { position: absolute; z-index: 62; inset-inline: 0; inset-block-start: 50%; translate: 0 -50%; margin-inline: auto; inline-size: min(300px, calc(100% - 48px)); padding: 22px 18px 16px; border-radius: 34px; text-align: center; background: color-mix(in srgb, var(--color-background) 86%, transparent); -webkit-backdrop-filter: blur(30px); backdrop-filter: blur(30px); box-shadow: 0 20px 50px -10px rgb(0 0 0 / 0.35); animation: dv-pop 0.3s cubic-bezier(0.3, 0.8, 0.4, 1.1); }',
    '.ios-alert h2, .ios-alert h3 { margin: 0 0 6px; font-size: 17px; font-weight: 600; }',
    '.ios-alert p { margin: 0 0 16px; font-size: 14px; color: var(--color-muted-text); }',
    '.ios-alert-actions { display: flex; gap: 8px; }',
    '.ios-alert-actions > * { flex: 1; min-block-size: 46px; font-size: 16px; }',
    '.ios-banner { position: absolute; z-index: 80; inset-inline: 10px; inset-block-start: calc(var(--dv-top) - 2px); display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 26px; background: color-mix(in srgb, var(--color-background) 80%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); box-shadow: 0 12px 36px -8px rgb(0 0 0 / 0.32); animation: dv-drop 0.45s cubic-bezier(0.3, 0.8, 0.3, 1.1); font-size: 15px; }',
    '.ios-banner strong { display: block; font-size: 15px; }',
    '.dv-still { animation: none !important; }',
    '@keyframes dv-fade { from { opacity: 0; } }',
    '@keyframes dv-up { from { transform: translateY(105%); } }',
    '@keyframes dv-drop { from { transform: translateY(-140%); opacity: 0.4; } }',
    '@keyframes dv-pop { from { transform: scale(1.12); opacity: 0; } }',

    // --- the Android phone (add-ons batch 6): slim even bezels, a punch-hole camera, the gesture handle
    '.dv-droid { zoom: 0.5; zoom: clamp(0.42, (var(--sc-view-n) - 40) / 940, 1); inline-size: 430px; block-size: 933px; padding: 9px; border-radius: 52px; background: linear-gradient(150deg, #3a3b3f, #17181a 40%, #26272a 75%, #3a3b3f); box-shadow: inset 0 0 0 1.5px #55565b, inset 0 0 0 3px #0a0a0b, 0 0 0 1px #101012, 0 40px 80px -30px rgb(0 0 0 / 0.55), 0 18px 30px -18px rgb(0 0 0 / 0.4); }',
    '.dv-dkey--power { inset-inline-end: -3px; inset-block-start: 190px; block-size: 64px; }',
    '.dv-dkey--volume { inset-inline-end: -3px; inset-block-start: 290px; block-size: 110px; }',
    '.dv-droid .dv-glass { --dv-top: 40px; --dv-bottom: 22px; border-radius: 43px; font-size: 16px; }',
    '.dv-droid-status { display: flex; justify-content: space-between; padding-block-start: 2px; padding-inline: 26px 24px; font-size: 14px; font-weight: 500; }',
    '.dv-droid-status .dv-time { justify-self: auto; }',
    '.dv-droid-status .dv-status-icons { justify-self: auto; gap: 5px; }',
    '.dv-droid-status .dv-status-icons .dv-glyph { inline-size: 15px; block-size: 15px; }',
    '.dv-droid-status .dv-battery { inline-size: 22px; block-size: 11px; border-radius: 3px; }',
    '.dv-punch { position: absolute; z-index: 91; inset-block-start: 11px; inset-inline: 0; margin-inline: auto; inline-size: 22px; block-size: 22px; border-radius: 50%; background: radial-gradient(circle at 40% 38%, #2b3a55 0 18%, #07080a 30%); box-shadow: 0 0 0 1.5px #000; pointer-events: none; }',
    '.dv-gesture { inset-block-end: 7px; inline-size: 108px; block-size: 4px; border-radius: 2px; opacity: 0.7; }',
    '@container scene (max-width: 34rem) { .dv-droid { zoom: 1; inline-size: 100%; block-size: var(--sc-view); min-block-size: 360px; padding: 0; border-radius: 0; background: none; box-shadow: none; } .dv-droid .dv-glass { border-radius: 0; --dv-top: 36px; --dv-bottom: 20px; } .dv-punch { display: none; } .dv-droid-status { padding-inline: 16px; } }',
    // The status bar's notification icon, and the notification shade (add-ons batch 6, part B)
    '.dv-droid-start { display: inline-flex; align-items: center; gap: 8px; }',
    '.dv-status-note { display: inline-grid; place-items: center; inline-size: 16px; block-size: 16px; }',
    '.dv-status-note > * { inline-size: 100%; block-size: 100%; }',
    '.dv-shade-key { position: absolute; z-index: 92; inset-block-start: 0; inset-inline: 0; block-size: var(--dv-top); padding: 0; border: 0; background: none; cursor: pointer; touch-action: none; }',
    '.dv-shade-key:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: -3px; }',
    '.dv-shade-scrim { position: absolute; z-index: 93; inset: 0; background: rgb(0 0 0 / 0.4); animation: dv-fade 0.25s ease-out; }',
    '.dv-shade { position: absolute; z-index: 94; inset-block-start: 0; inset-inline: 0; display: grid; gap: 14px; max-block-size: 88%; overflow-y: auto; padding: calc(var(--dv-top) + 4px) 14px 8px; border-end-start-radius: 28px; border-end-end-radius: 28px; background: var(--md-s1, var(--color-surface)); color: var(--color-on-surface); box-shadow: 0 10px 30px rgb(0 0 0 / 0.3); animation: dv-shade-in 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }',
    '@keyframes dv-shade-in { from { transform: translateY(-100%); } }',
    '.dv-shade-head { display: flex; align-items: baseline; gap: 10px; padding-inline: 8px; }',
    '.dv-shade-time { font-family: var(--font-numerals); font-size: 30px; }',
    '.dv-shade-date { font-size: 14px; color: var(--md-on-sv, var(--color-muted-text)); }',
    '.dv-shade-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }',
    '.dv-shade-tile { display: grid; place-items: center; block-size: 52px; border-radius: 18px; background: var(--md-s3, var(--color-surface)); color: var(--color-on-surface); }',
    '.dv-shade-tile--on { background: var(--md-pc, var(--color-primary)); color: var(--md-on-pc, var(--color-on-primary)); }',
    '.dv-shade-tile .dv-glyph { inline-size: 22px; block-size: 22px; }',
    '.dv-shade-notes { display: grid; gap: 6px; }',
    '.dv-shade-close { position: relative; justify-self: center; inline-size: 64px; block-size: 24px; padding: 0; border: 0; background: none; }',
    '.dv-shade-close::before { content: ""; position: absolute; inset-block-start: 10px; inset-inline: 16px; block-size: 4px; border-radius: 2px; background: var(--md-on-sv, var(--color-muted-text)); }',
    '.dv-shade-close:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',

    // --- Material Design 3 blocks (m3.material.io), in CSS only, with the identity's colors. The app kit sets the
    // tonal colors on the screen (--md-pc / --md-on-pc primary container, --md-sc / --md-on-sc secondary container,
    // --md-s1..--md-s4 surface containers low to highest, --md-on-sv on surface variant, --md-outline, --md-outline-v,
    // --md-inv / --md-on-inv / --md-inv-p inverse surface, its text and primary, --md-p-text primary as text); these
    // fallbacks keep a screen readable without them.
    '.md-screen { --md-pc: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); --md-on-pc: var(--color-on-surface); --md-sc: color-mix(in srgb, var(--color-secondary) 16%, var(--color-background)); --md-on-sc: var(--color-on-surface); --md-s1: var(--color-surface); --md-s2: var(--color-surface); --md-s3: var(--color-surface); --md-s4: var(--color-surface); --md-on-sv: var(--color-muted-text); --md-outline: var(--color-control-border); --md-outline-v: var(--color-border); --md-inv: var(--color-on-surface); --md-on-inv: var(--color-background); --md-inv-p: var(--color-background); --md-p-text: var(--color-accent-text); position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); font-size: 16px; line-height: 1.45; }',
    '.md-screen :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    '.md-screen :where(button) { cursor: pointer; }',
    '.md-screen :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.md-screen .hw-icon, .md-screen .dv-glyph { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.md-scroll { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding-block: calc(var(--dv-top) + 64px) calc(var(--dv-bottom) + 104px); }',
    '.md-scroll::-webkit-scrollbar { display: none; }',
    // Top app bar: small (the title at the start), center-aligned, or large (the title under the bar, in the page)
    '.md-topbar { position: absolute; z-index: 30; inset-block-start: 0; inset-inline: 0; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 4px; min-block-size: calc(var(--dv-top) + 64px); padding: var(--dv-top) 4px 0; background: var(--color-background); transition: background-color 0.2s; }',
    '.md-topbar[data-size="center"] { grid-template-columns: minmax(48px, 1fr) auto minmax(48px, 1fr); }',
    '.md-topbar[data-scrolled="true"] { background: var(--md-s2); }',
    '.md-topbar-side { display: flex; align-items: center; }',
    '.md-topbar-side:last-child { justify-content: flex-end; }',
    '.md-topbar-title { min-inline-size: 0; margin: 0; padding-inline: 12px 4px; font-size: 22px; font-weight: 400; line-height: 28px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.md-topbar[data-size="center"] .md-topbar-title { padding-inline: 4px; text-align: center; }',
    '.md-large-title { margin: 0 16px 20px; padding-block-start: 28px; font-family: var(--font-heading); font-size: 28px; font-weight: 400; line-height: 36px; overflow-wrap: anywhere; }',
    '.md-icon-btn { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 48px; block-size: 48px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--md-on-sv); }',
    '.md-icon-btn:hover, .md-icon-btn:active { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.md-icon-btn .hw-icon, .md-icon-btn .dv-glyph { inline-size: 24px; block-size: 24px; }',
    // Navigation bar: the pill indicator behind the active icon
    '.md-navbar { position: absolute; z-index: 40; inset-inline: 0; inset-block-end: 0; display: flex; gap: 8px; min-block-size: calc(80px + var(--dv-bottom)); padding: 12px 8px var(--dv-bottom); background: var(--md-s2); }',
    '.md-nav-item { flex: 1; min-inline-size: 0; display: grid; justify-items: center; align-content: start; gap: 4px; padding: 0; border: 0; background: none; color: var(--md-on-sv); font-size: 12px; font-weight: 500; line-height: 16px; }',
    '.md-nav-item > span:last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.md-nav-pill { position: relative; display: grid; place-items: center; inline-size: 64px; block-size: 32px; border-radius: 16px; transition: background-color 0.2s; }',
    '.md-nav-pill .hw-icon, .md-nav-pill .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.md-nav-item[aria-current="page"] { color: var(--color-on-surface); font-weight: 700; }',
    '.md-nav-item[aria-current="page"] .md-nav-pill { background: var(--md-sc); color: var(--md-on-sc); }',
    '.md-badge { position: absolute; inset-block-start: 0; inset-inline-start: calc(50% + 4px); min-inline-size: 16px; block-size: 16px; padding-inline: 4px; border-radius: 8px; background: var(--color-danger); color: var(--color-background); font-size: 11px; font-weight: 700; line-height: 16px; text-align: center; }',
    // Primary tabs under the top app bar
    '.md-tabs { position: absolute; z-index: 29; inset-inline: 0; inset-block-start: calc(var(--dv-top) + 64px); display: flex; background: var(--color-background); border-block-end: 1px solid var(--md-outline-v); }',
    '.md-tab { position: relative; flex: 1; min-inline-size: 0; min-block-size: 48px; padding-inline: 8px; border: 0; background: none; color: var(--md-on-sv); font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.md-tab[aria-selected="true"] { color: var(--md-p-text); }',
    '.md-tab[aria-selected="true"]::after { content: ""; position: absolute; inset-block-end: 0; inset-inline: 22%; block-size: 3px; border-start-start-radius: 3px; border-start-end-radius: 3px; background: var(--color-primary); }',
    // Navigation drawer (modal) and the scrim
    '.md-scrim { position: absolute; z-index: 60; inset: 0; background: rgb(0 0 0 / 0.32); animation: dv-fade 0.25s ease-out; }',
    '.md-drawer { position: absolute; z-index: 61; inset-block: 0; inset-inline-start: 0; display: flex; flex-direction: column; gap: 2px; inline-size: min(360px, calc(100% - 56px)); padding: calc(var(--dv-top) + 12px) 12px 12px; overflow-y: auto; background: var(--md-s1); border-start-end-radius: 16px; border-end-end-radius: 16px; animation: md-drawer-in 0.35s cubic-bezier(0.05, 0.7, 0.1, 1); }',
    '.scene[dir="rtl"] .md-drawer { animation-name: md-drawer-in-rtl; }',
    '@keyframes md-drawer-in { from { transform: translateX(-100%); } }',
    '@keyframes md-drawer-in-rtl { from { transform: translateX(100%); } }',
    '.md-drawer-head { margin: 0; padding: 14px 16px 16px; font-size: 14px; font-weight: 600; color: var(--md-on-sv); }',
    '.md-drawer-item { display: flex; align-items: center; gap: 12px; min-block-size: 56px; padding-inline: 16px 24px; border: 0; border-radius: 28px; background: none; color: var(--md-on-sv); font-size: 14px; font-weight: 500; text-align: start; }',
    '.md-drawer-item[aria-current="page"] { background: var(--md-sc); color: var(--md-on-sc); font-weight: 700; }',
    '.md-drawer-item .hw-icon, .md-drawer-item .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.md-drawer-item > span:nth-child(2) { flex: 1; }',
    // FAB and extended FAB
    '.md-fab { display: inline-flex; align-items: center; justify-content: center; gap: 12px; min-inline-size: 56px; block-size: 56px; padding-inline: 16px; border: 0; border-radius: 16px; background: var(--md-pc); color: var(--md-on-pc); font-size: 14px; font-weight: 600; box-shadow: 0 4px 8px 3px rgb(0 0 0 / 0.15), 0 1px 3px rgb(0 0 0 / 0.3); transition: transform 0.15s; }',
    '.md-fab:active { transform: scale(0.96); }',
    '.md-fab .hw-icon, .md-fab .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.md-fab--extended { padding-inline: 16px 20px; }',
    // Bottom sheet with its drag handle: half (expands to full), full or card
    '.md-sheet { position: absolute; z-index: 61; inset-inline: 0; inset-block-end: 0; display: flex; flex-direction: column; max-block-size: calc(100% - var(--dv-top) - 56px); overflow: hidden; border-start-start-radius: 28px; border-start-end-radius: 28px; background: var(--md-s1); color: var(--color-on-surface); box-shadow: 0 -2px 12px rgb(0 0 0 / 0.16); animation: dv-up 0.4s cubic-bezier(0.05, 0.7, 0.1, 1); }',
    '.md-sheet[data-kind="half"]:not([data-full="true"]) { max-block-size: 62%; }',
    '.md-sheet[data-kind="full"], .md-sheet[data-full="true"] { inset-block-start: 0; max-block-size: none; padding-block-start: var(--dv-top); border-radius: 0; }',
    '.md-sheet[data-kind="card"] { inset-inline: 12px; inset-block-end: calc(var(--dv-bottom) + 8px); border-radius: 28px; }',
    '.md-handle { flex: none; align-self: center; display: grid; place-items: center; inline-size: 48px; block-size: 36px; padding: 0; border: 0; border-radius: 18px; background: none; touch-action: none; cursor: grab; }',
    '.md-handle::before { content: ""; inline-size: 32px; block-size: 4px; border-radius: 2px; background: var(--md-on-sv); opacity: 0.45; }',
    '.md-sheet-head { display: flex; align-items: center; gap: 8px; padding-block: 0 8px; padding-inline: 24px 12px; touch-action: none; }',
    '.md-sheet-head h2, .md-sheet-head h3 { flex: 1; margin: 0; font-size: 22px; font-weight: 400; line-height: 28px; }',
    '.md-sheet-body { flex: 1; min-block-size: 0; overflow-y: auto; padding-block-end: calc(var(--dv-bottom) + 16px); }',
    // Snackbar
    '.md-snackbar { position: absolute; z-index: 80; inset-inline: 12px; inset-block-end: calc(80px + var(--dv-bottom) + 12px); display: flex; align-items: center; gap: 8px; min-block-size: 48px; padding-block: 6px; padding-inline: 16px 8px; border-radius: 4px; background: var(--md-inv); color: var(--md-on-inv); font-size: 14px; line-height: 20px; box-shadow: 0 3px 8px rgb(0 0 0 / 0.22); animation: md-snack-in 0.3s cubic-bezier(0.2, 0, 0, 1); }',
    '@keyframes md-snack-in { from { opacity: 0; transform: translateY(12px); } }',
    '.md-snackbar-text { flex: 1; min-inline-size: 0; }',
    '.md-snackbar-action { flex: none; min-block-size: 40px; padding-inline: 12px; border: 0; border-radius: 20px; background: none; color: var(--md-inv-p) !important; font-size: 14px; font-weight: 700; }',
    // Switch (the thumb shows a check when on, a cross when off)
    '.md-switch { position: relative; flex: none; inline-size: 52px; block-size: 32px; padding: 0; border: 2px solid var(--md-outline); border-radius: 16px; background: var(--md-s4); transition: background-color 0.2s, border-color 0.2s; }',
    '.md-switch-thumb { position: absolute; inset-block-start: 50%; inset-inline-start: 2px; display: grid; place-items: center; inline-size: 24px; block-size: 24px; margin-block-start: -12px; border-radius: 50%; background: var(--md-outline); color: var(--md-s4); transition: inset-inline-start 0.25s cubic-bezier(0.2, 0, 0, 1), background-color 0.2s; }',
    '.md-switch-thumb .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.md-switch[aria-checked="true"] { background: var(--color-primary); border-color: var(--color-primary); }',
    '.md-switch[aria-checked="true"] .md-switch-thumb { inset-inline-start: 22px; background: var(--color-on-primary); color: var(--color-primary); }',
    // Chips (filter chips: a check before the label when selected)
    '.md-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 14px; }',
    '.md-chip { position: relative; display: inline-flex; align-items: center; gap: 8px; block-size: 32px; padding-inline: 16px; border: 1px solid var(--md-outline); border-radius: 8px; background: none; color: var(--md-on-sv); font-size: 14px; font-weight: 500; }',
    '.md-chip::after { content: ""; position: absolute; inset-block: -8px; inset-inline: 0; }',
    '.md-chip .dv-glyph { display: none; inline-size: 18px; block-size: 18px; }',
    '.md-chip[aria-pressed="true"] { padding-inline-start: 8px; border-color: transparent; background: var(--md-sc); color: var(--md-on-sc); }',
    '.md-chip[aria-pressed="true"] .dv-glyph { display: inline-flex; }',
    // Lists: plain rows, rows in a rounded container, or one card per row
    '.md-list { margin: 0 0 16px; padding: 0; list-style: none; --app-row-bg: var(--color-background); }',
    '.md-list[data-style="inset"] { margin-inline: 16px; overflow: hidden; border-radius: 16px; background: var(--md-s1); --app-row-bg: var(--md-s1); }',
    '.md-list[data-style="cards"] { display: grid; gap: 8px; margin-inline: 16px; --app-row-bg: var(--md-s2); }',
    '.md-list[data-style="cards"] > li { overflow: hidden; border-radius: 12px; background: var(--md-s2); }',
    '.md-list-caption { margin: 8px 16px 6px; font-size: 14px; font-weight: 600; color: var(--md-p-text); }',
    '.md-list-foot { margin: -8px 16px 18px; font-size: 13px; color: var(--md-on-sv); }',
    '.md-item { display: flex; align-items: center; gap: 16px; inline-size: 100%; min-block-size: 56px; margin: 0; padding-block: 8px; padding-inline: 16px 24px; border: 0; background: none; color: inherit; text-align: start; font-size: 16px; }',
    '.md-item--two { min-block-size: 72px; }',
    'button.md-item:active { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.md-item-lead { display: grid; place-items: center; flex: none; inline-size: 40px; block-size: 40px; border-radius: 50%; background: var(--md-pc); color: var(--md-on-pc); }',
    '.md-item-lead .hw-icon, .md-item-lead .dv-glyph { inline-size: 22px; block-size: 22px; }',
    '.md-item-main { display: grid; flex: 1; min-inline-size: 0; }',
    '.md-item-main > * { overflow-wrap: anywhere; }',
    '.md-item-title { font-size: 16px; line-height: 24px; }',
    '.md-item-sub { font-size: 14px; line-height: 20px; color: var(--md-on-sv); }',
    '.md-item-value { flex: none; font-size: 14px; color: var(--md-on-sv); }',
    // Dialogs
    '.md-dialog { position: absolute; z-index: 62; inset-inline: 0; inset-block-start: 50%; translate: 0 -50%; margin-inline: auto; inline-size: min(312px, calc(100% - 48px)); padding: 24px; border-radius: 28px; background: var(--md-s3); color: var(--color-on-surface); box-shadow: 0 8px 24px rgb(0 0 0 / 0.22); animation: md-dialog-in 0.3s cubic-bezier(0.05, 0.7, 0.1, 1); }',
    '@keyframes md-dialog-in { from { opacity: 0; transform: scale(0.9); } }',
    '.md-dialog h2, .md-dialog h3 { margin: 0 0 16px; font-size: 24px; font-weight: 400; line-height: 32px; }',
    '.md-dialog p { margin: 0 0 24px; font-size: 14px; line-height: 20px; color: var(--md-on-sv); }',
    '.md-dialog-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }',
    '.md-text-btn { min-block-size: 40px; padding-inline: 12px; border: 0; border-radius: 20px; background: none; color: var(--md-p-text) !important; font-size: 14px; font-weight: 700; }',
    '.md-text-btn:hover { background: color-mix(in srgb, var(--color-primary) 8%, transparent); }',
    // Segmented buttons
    '.md-seg { display: flex; margin: 0 16px 16px; }',
    '.md-seg > button { position: relative; display: inline-flex; flex: 1; align-items: center; justify-content: center; gap: 6px; min-inline-size: 0; min-block-size: 40px; padding-inline: 12px; border: 1px solid var(--md-outline); background: none; color: var(--color-on-surface); font-size: 14px; font-weight: 500; }',
    '.md-seg > button + button { margin-inline-start: -1px; }',
    '.md-seg > button:first-child { border-start-start-radius: 20px; border-end-start-radius: 20px; }',
    '.md-seg > button:last-child { border-start-end-radius: 20px; border-end-end-radius: 20px; }',
    '.md-seg > button[aria-checked="true"] { background: var(--md-sc); color: var(--md-on-sc); }',
    '.md-seg > button .dv-glyph { display: none; inline-size: 18px; block-size: 18px; }',
    '.md-seg > button[aria-checked="true"] .dv-glyph { display: inline-flex; }',
    // Search bar
    '.md-search { display: flex; align-items: center; gap: 14px; margin: 0 16px 16px; padding-inline: 16px; min-block-size: 56px; border-radius: 28px; background: var(--md-s3); color: var(--md-on-sv); }',
    '.md-search:focus-within { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.md-search input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 16px; color: var(--color-on-surface); }',
    '.md-search .hw-icon, .md-search .dv-glyph { inline-size: 24px; block-size: 24px; }',
    // Buttons
    '.md-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-block-size: 40px; padding-inline: 24px; border: 0; border-radius: 20px; background: var(--color-primary); color: var(--color-on-primary) !important; font-size: 14px; font-weight: 600; }',
    '.md-btn--tonal { background: var(--md-sc); color: var(--md-on-sc) !important; }',
    '.md-btn--text { padding-inline: 12px; background: none; color: var(--md-p-text) !important; }',
    '.md-btn--wide { display: flex; inline-size: calc(100% - 32px); min-block-size: 48px; margin-inline: 16px; }',
    '.md-btn:disabled { opacity: 0.4; }',

    // --- the computer
    '.dv-mac { position: relative; display: flex; flex-direction: column; block-size: max(var(--sc-view), 300px); overflow: hidden; font-family: var(--font-body); font-size: 13px; line-height: 1.45; color: var(--color-on-surface); background: radial-gradient(120% 85% at 88% 0%, var(--color-primary-300), transparent 58%), radial-gradient(95% 80% at 0% 100%, var(--color-secondary-400), transparent 60%), radial-gradient(70% 60% at 40% 55%, var(--color-primary-200), transparent 70%), linear-gradient(160deg, var(--color-primary-600), var(--color-secondary-700)); }',
    '.scene[data-mode="dark"] .dv-mac { background: radial-gradient(120% 85% at 88% 0%, var(--color-primary-700), transparent 58%), radial-gradient(95% 80% at 0% 100%, var(--color-secondary-800), transparent 60%), radial-gradient(70% 60% at 40% 55%, var(--color-primary-800), transparent 70%), linear-gradient(160deg, var(--color-primary-950), var(--color-secondary-950)); }',
    '.dv-mac :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    '.dv-menubar { position: relative; z-index: 70; flex: none; display: flex; align-items: center; gap: 6px; block-size: 28px; padding-inline: 10px; font-size: 13px; }',
    // The bar's glass is drawn behind it, so its menus can blur what is under them too (a blurred box would stop that).
    '.dv-menubar::before { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--color-background) 58%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); box-shadow: 0 0.5px 0 color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.dv-mac[data-win="full"] .dv-menubar { display: none; }',
    '.dv-menubar-lead { display: flex; align-items: center; min-inline-size: 0; }',
    '.dv-menubar-cell { position: relative; flex: none; }',
    '.dv-menubar-key { display: inline-flex; align-items: center; block-size: 22px; padding: 0 9px; border: 0; border-radius: 6px; background: none; cursor: default; white-space: nowrap; }',
    '.dv-menubar-key[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.dv-app-name { font-weight: 700; }',
    '.dv-logo .dv-glyph { inline-size: 15px; block-size: 15px; }',
    '.dv-menubar-end { display: flex; align-items: center; gap: 12px; margin-inline-start: auto; flex: none; white-space: nowrap; }',
    '.dv-menubar-end .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.dv-menubar-end .dv-battery { inline-size: 24px; block-size: 12px; }',
    '.dv-clock { font-family: var(--font-numerals); font-weight: 500; }',
    '.dv-menu { position: absolute; z-index: 80; inset-block-start: calc(100% + 3px); inset-inline-start: 0; min-inline-size: 230px; padding: 5px; border-radius: 12px; background: color-mix(in srgb, var(--color-background) 84%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); box-shadow: 0 16px 40px -8px rgb(0 0 0 / 0.3); animation: dv-fade 0.12s ease-out; }',
    '.dv-menu-item { display: flex; align-items: center; gap: 4px; inline-size: 100%; padding: 3px 8px 3px 4px; border: 0; border-radius: 6px; background: none; text-align: start; cursor: default; white-space: nowrap; }',
    '.dv-menu-item:hover:not(:disabled), .dv-menu-item:focus-visible { outline: none; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dv-menu-item:hover:not(:disabled) kbd, .dv-menu-item:focus-visible kbd { color: inherit; }',
    '.dv-menu-item:disabled { opacity: 0.4; }',
    '.dv-menu-check { inline-size: 14px; text-align: center; flex: none; }',
    '.dv-menu-label { flex: 1; }',
    '.dv-menu kbd { margin-inline-start: 24px; font: inherit; color: var(--color-muted-text); }',
    '.dv-menu hr { margin: 5px 8px; border: 0; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.dv-catch { position: absolute; z-index: 65; inset: 0; }',
    '.dv-desk { position: relative; flex: 1; min-block-size: 0; display: grid; grid-template-columns: minmax(0, 1fr); padding: 12px 16px 12px; }',
    '.dv-mac[data-room="tall"] .dv-desk { padding-block-end: 84px; }',
    '.dv-mac[data-win="full"] .dv-desk { padding: 0; }',
    '.dv-window { position: relative; display: flex; flex-direction: column; min-block-size: 0; min-inline-size: 0; overflow: hidden; border-radius: 14px; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 28%, transparent), 0 24px 60px -12px rgb(0 0 0 / 0.5), 0 8px 18px -8px rgb(0 0 0 / 0.3); animation: dv-open 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.dv-mac[data-win="full"] .dv-window { border-radius: 0; box-shadow: none; }',
    '@keyframes dv-open { from { transform: scale(0.96); opacity: 0; } }',
    '.dv-titlebar { flex: none; display: flex; align-items: center; gap: 14px; min-block-size: 44px; padding-inline: 14px; background: var(--color-surface); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); user-select: none; }',
    '.dv-title { flex: 1; min-inline-size: 0; text-align: center; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-inline-end: 52px; }',
    '.dv-toolbar-slot { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 8px; }',
    '.dv-lights { display: flex; gap: 8px; flex: none; }',
    '.dv-light { position: relative; display: grid; place-items: center; inline-size: 12px; block-size: 12px; padding: 0; border: 0; border-radius: 50%; background: #ff5f57; box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.22); cursor: default; }',
    '.dv-light--min { background: #febc2e; }',
    '.dv-light--zoom { background: #28c840; }',
    '.dv-light:disabled { background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    // A larger target than the 12 px dot, for touch and for the pointer.
    '.dv-light::before { content: ""; position: absolute; inset: -6px; }',
    '.dv-light .dv-glyph { inline-size: 9px; block-size: 9px; color: rgb(0 0 0 / 0.6); opacity: 0; transition: opacity 0.12s; }',
    '.dv-light .dv-glyph svg path { stroke-width: 3; }',
    '.dv-lights:hover .dv-glyph, .dv-light:focus-visible .dv-glyph { opacity: 1; }',
    '.dv-win-body { flex: 1; min-block-size: 0; display: flex; }',
    '.dv-sidebar { flex: none; align-content: start; inline-size: 230px; overflow-y: auto; background: color-mix(in srgb, var(--color-surface) 80%, var(--color-background)); border-inline-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.dv-win-main { flex: 1; min-inline-size: 0; min-block-size: 0; overflow: auto; }',
    '.dv-empty { align-self: center; justify-self: center; display: grid; justify-items: center; gap: 6px; max-inline-size: 22rem; padding: 18px 22px; border-radius: 18px; text-align: center; background: color-mix(in srgb, var(--color-background) 72%, transparent); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: var(--shadow-lg); }',
    '.dv-empty strong { font-size: 15px; }',
    '.dv-empty span { color: var(--color-muted-text); }',
    '.dv-empty-key, .dv-about-ok { margin-block-start: 6px; min-block-size: 30px; padding: 4px 16px; border: 0; border-radius: 8px; background: var(--color-primary); color: var(--color-on-primary) !important; font-weight: 600; cursor: pointer; }',
    '.dv-about-veil { position: absolute; z-index: 85; inset: 28px 0 0; display: grid; place-items: center; }',
    '.dv-about { display: grid; justify-items: center; gap: 4px; inline-size: 260px; padding: 22px 18px 16px; border-radius: 16px; text-align: center; background: color-mix(in srgb, var(--color-background) 88%, transparent); -webkit-backdrop-filter: blur(30px); backdrop-filter: blur(30px); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 22%, transparent), 0 24px 60px -12px rgb(0 0 0 / 0.5); animation: dv-open 0.2s ease-out; }',
    '.dv-about strong { font-size: 15px; }',
    '.dv-about span { color: var(--color-muted-text); }',
    '.dv-about-tile { inline-size: 64px !important; block-size: 64px !important; border-radius: 16px !important; margin-block-end: 6px; }',
    '.dv-about-tile .dv-glyph { inline-size: 34px; block-size: 34px; }',
    // The dock
    '.dv-dock { position: absolute; z-index: 60; inset-block-end: 8px; inset-inline: 0; display: flex; align-items: flex-end; gap: 6px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding: 6px 8px; border-radius: 24px; background: color-mix(in srgb, var(--color-background) 34%, transparent); -webkit-backdrop-filter: blur(26px) saturate(1.8); backdrop-filter: blur(26px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-background) 45%, transparent); box-shadow: 0 10px 30px -10px rgb(0 0 0 / 0.35); }',
    '.dv-mac[data-room="short"] .dv-dock, .dv-mac[data-win="full"] .dv-dock { display: none; }',
    '.dv-dock-sep { align-self: stretch; inline-size: 1px; margin-block: 6px; margin-inline: 2px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.dv-tile { display: grid; place-items: center; flex: none; inline-size: 50px; block-size: 50px; padding: 0; border: 0; border-radius: 13px; color: #fff; --dv-tone: var(--color-primary); background: linear-gradient(180deg, color-mix(in srgb, var(--dv-tone) 62%, #fff), var(--dv-tone) 55%, color-mix(in srgb, var(--dv-tone) 82%, #000)); box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.25), 0 2px 6px -2px rgb(0 0 0 / 0.35); }',
    '.dv-tile--secondary { --dv-tone: var(--color-secondary); }',
    '.dv-tile--success { --dv-tone: var(--color-success); }',
    '.dv-tile--warning { --dv-tone: var(--color-warning); }',
    '.dv-tile--danger { --dv-tone: var(--color-danger); }',
    '.dv-tile--info { --dv-tone: var(--color-info); }',
    '.dv-tile--neutral { --dv-tone: var(--color-neutral-500); }',
    '.dv-tile--glass { background: color-mix(in srgb, var(--color-background) 55%, transparent); color: var(--color-on-surface); }',
    '.dv-tile .dv-glyph { inline-size: 28px; block-size: 28px; }',
    '.dv-dock-item { position: relative; cursor: default; transition: transform 0.18s cubic-bezier(0.3, 0.7, 0.4, 1.4); transform-origin: 50% 100%; }',
    '.dv-dock-item:hover { transform: translateY(-6px) scale(1.14); }',
    '.dv-dock-item[data-open="true"]::after { content: ""; position: absolute; inset-block-end: -5px; inset-inline: 0; margin-inline: auto; inline-size: 4px; block-size: 4px; border-radius: 50%; background: var(--color-on-surface); }',
    '.dv-dock-item[data-bounce="true"] { animation: dv-bounce 0.9s ease-out 2; }',
    '@keyframes dv-bounce { 0%, 100% { transform: none; } 30% { transform: translateY(-14px); } 60% { transform: translateY(-3px); } }',
    '.dv-tip { position: absolute; inset-block-end: calc(100% + 12px); inset-inline: -40px; margin-inline: auto; inline-size: max-content; max-inline-size: 180px; padding: 3px 10px; border-radius: 8px; font-size: 12px; white-space: nowrap; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 85%, transparent); box-shadow: var(--shadow-md); opacity: 0; pointer-events: none; transition: opacity 0.12s; }',
    '.dv-dock-item:hover .dv-tip, .dv-dock-item:focus-visible .dv-tip { opacity: 1; }',
    '.scene[dir="rtl"] .dv-glyph[data-mirror="true"] svg { transform: scaleX(-1); }',
    '.dv-glyph { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.2em; block-size: 1.2em; }',
    '.dv-glyph svg { inline-size: 100%; block-size: 100%; }',

    // --- the browser
    '.dv-browser { block-size: 100%; }',
    '.dv-tabstrip { flex: none; display: flex; align-items: flex-end; gap: 14px; min-block-size: 42px; padding: 8px 12px 0; background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); user-select: none; }',
    '.dv-tabstrip .dv-lights { align-self: center; margin-block-end: 6px; }',
    '.dv-tabs { display: flex; align-items: flex-end; gap: 2px; flex: 1; min-inline-size: 0; overflow: hidden; }',
    '.dv-tab { position: relative; display: flex; align-items: center; flex: 0 1 220px; min-inline-size: 44px; block-size: 34px; padding-inline: 10px 4px; border-radius: 10px 10px 0 0; color: var(--color-muted-text); }',
    '.dv-tab:not(.is-on):hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.dv-tab.is-on { color: var(--color-on-surface); background: var(--color-background); box-shadow: 0 -0.5px 0 color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.dv-tab-key { display: flex; align-items: center; gap: 8px; flex: 1; min-inline-size: 0; block-size: 100%; padding: 0; border: 0; background: none; text-align: start; cursor: default; }',
    '.dv-tab-title { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; }',
    '.dv-fav { display: grid; place-items: center; flex: none; inline-size: 16px; block-size: 16px; border-radius: 4px; font-size: 10px; font-weight: 700; color: var(--color-on-primary); background: var(--color-primary); }',
    '.dv-fav[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.dv-fav[data-tone="neutral"] { background: var(--color-neutral-500); color: #fff; }',
    '.dv-tab-x { inline-size: 22px !important; block-size: 22px !important; }',
    '.dv-tab-new { align-self: center; margin-block-end: 4px; }',
    '.dv-toolbar { flex: none; display: flex; align-items: center; gap: 4px; padding: 6px 10px; background: var(--color-background); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.dv-tool { display: inline-grid; place-items: center; flex: none; inline-size: 32px; block-size: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-on-surface); cursor: default; transition: background-color 0.12s; }',
    '.dv-tool:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.dv-tool:disabled { opacity: 0.35; }',
    '.dv-tool .dv-glyph { inline-size: 18px; block-size: 18px; }',
    // An extension's key that was never opened calls for a look with a few soft rings (data-hint="true"); nothing
    // covers the page when the example opens.
    '.dv-tool { position: relative; }',
    '.dv-tool[data-hint="true"]::after { content: ""; position: absolute; inset: 2px; border-radius: 50%; box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-primary) 55%, transparent); animation: dv-hint 1.6s ease-out 3; pointer-events: none; }',
    '@keyframes dv-hint { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-primary) 55%, transparent); } 100% { box-shadow: 0 0 0 12px color-mix(in srgb, var(--color-primary) 0%, transparent); } }',
    '.dv-omni { display: flex; align-items: center; gap: 8px; flex: 1; min-inline-size: 0; block-size: 36px; padding-inline: 12px 4px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.dv-omni:focus-within { background: var(--color-background); box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    // The address box shows the ring when its field has the focus: the field itself needs none of its own.
    '.dv-url:focus-visible { outline: none; }',
    '.dv-lock { inline-size: 15px; block-size: 15px; color: var(--color-muted-text); }',
    '.dv-url { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border: 0; background: none; outline: none; font-size: 14px; text-align: start; }',
    '.dv-star { inline-size: 28px !important; block-size: 28px !important; }',
    '.dv-tools { display: flex; align-items: center; gap: 2px; flex: none; }',
    '.dv-me { display: grid; place-items: center; inline-size: 26px; block-size: 26px; margin-inline-start: 4px; border-radius: 50%; font-size: 12px; font-weight: 700; color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.dv-page { position: relative; flex: 1; min-block-size: 0; overflow-y: auto; background: var(--color-background); }',
    '.dv-popup { position: absolute; z-index: 50; inset-block-start: 86px; inset-inline-end: 10px; display: flex; flex-direction: column; inline-size: min(370px, calc(100% - 20px)); max-block-size: calc(100% - 96px); overflow: hidden; border-radius: 14px; background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); box-shadow: 0 18px 50px -12px rgb(0 0 0 / 0.4); animation: dv-pop-in 0.18s cubic-bezier(0.2, 0.8, 0.3, 1.2); transform-origin: 90% 0; }',
    '.scene[dir="rtl"] .dv-popup { transform-origin: 10% 0; }',
    '@keyframes dv-pop-in { from { opacity: 0; transform: scale(0.94) translateY(-6px); } }',

    // --- the Mac's additions (add-ons batch 7, part B1): keys at the end of the menu bar, a count on a dock icon
    '.dv-menubar-extras { display: flex; align-items: center; gap: 2px; flex: none; margin-inline-start: auto; }',
    '.dv-menubar-extras + .dv-menubar-end { margin-inline-start: 10px; }',
    '.dv-menubar-extras button { display: inline-grid; place-items: center; block-size: 22px; min-inline-size: 28px; padding: 0 5px; border: 0; border-radius: 6px; background: none; cursor: default; }',
    '.dv-menubar-extras button[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.dv-menubar-extras .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.dv-badge { position: absolute; z-index: 1; inset-block-start: -5px; inset-inline-end: -5px; display: grid; place-items: center; min-inline-size: 20px; block-size: 20px; padding-inline: 5px; border-radius: 10px; font-family: var(--font-numerals); font-size: 11px; font-weight: 700; line-height: 1; color: var(--color-background); background: var(--color-danger); box-shadow: 0 1px 3px rgb(0 0 0 / 0.3); }',
    // --- Windows 11: the desktop
    '.dv-win11 { position: relative; display: flex; flex-direction: column; block-size: max(var(--sc-view), 300px); overflow: hidden; font-family: var(--font-body); font-size: 13px; line-height: 1.45; color: var(--color-on-surface); background: radial-gradient(70% 80% at 50% 115%, var(--color-primary-400), transparent 68%), radial-gradient(60% 70% at 22% 100%, var(--color-secondary-300), transparent 70%), radial-gradient(55% 65% at 80% 96%, var(--color-primary-300), transparent 70%), linear-gradient(180deg, var(--color-primary-50), var(--color-primary-200)); }',
    '.scene[data-mode="dark"] .dv-win11 { background: radial-gradient(70% 80% at 50% 115%, var(--color-primary-700), transparent 68%), radial-gradient(60% 70% at 22% 100%, var(--color-secondary-800), transparent 70%), radial-gradient(55% 65% at 80% 96%, var(--color-primary-800), transparent 70%), linear-gradient(180deg, var(--color-neutral-950), var(--color-primary-950)); }',
    '.dv-win11 :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    '.dv-win11 .wn-area { padding-block-end: 60px; }',
    '.dv-win11[data-win="full"] .wn-area { padding: 0 0 48px; }',
    // The window: Mica-like (a tinted, blurred backdrop of the desktop), the content an opaque layer beside the side column.
    '.wn-window { border-radius: 8px; background: color-mix(in srgb, var(--color-background) 88%, transparent); -webkit-backdrop-filter: blur(60px) saturate(1.6); backdrop-filter: blur(60px) saturate(1.6); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 14%, transparent), 0 32px 64px -16px rgb(0 0 0 / 0.42), 0 2px 20px rgb(0 0 0 / 0.14); animation: wn-open 0.22s cubic-bezier(0.1, 0.9, 0.2, 1); }',
    '.dv-win11[data-win="full"] .wn-window { border-radius: 0; box-shadow: none; }',
    '@keyframes wn-open { from { transform: scale(0.94); opacity: 0; } }',
    '.wn-titlebar { flex: none; display: flex; align-items: stretch; gap: 10px; min-block-size: 40px; padding-inline-start: 12px; user-select: none; }',
    '.wn-title { display: flex; align-items: center; gap: 10px; min-inline-size: 0; font-size: 12px; }',
    '.wn-title-text { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.wn-app-icon { display: grid; place-items: center; flex: none; inline-size: 18px; block-size: 18px; border-radius: 4px; color: var(--color-on-primary); background: var(--color-primary); }',
    '.wn-app-icon .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.wn-toolbar-slot { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 6px; }',
    '.wn-title-tabs { flex: 1; min-inline-size: 0; align-self: flex-end; }',
    '.wn-toolbar-band { flex: none; display: flex; align-items: center; gap: 4px; padding-block: 2px 8px; padding-inline: 10px; }',
    '.wn-controls { display: flex; flex: none; margin-inline-start: auto; }',
    '.wn-ctl { display: grid; place-items: center; inline-size: 46px; min-block-size: 40px; padding: 0; border: 0; background: none; color: var(--color-on-surface); cursor: default; }',
    '.wn-ctl--close { border-start-end-radius: 8px; }',
    '.dv-win11[data-win="full"] .wn-ctl--close { border-radius: 0; }',
    '.wn-ctl .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.wn-ctl .dv-glyph svg path { stroke-width: 1.3; }',
    '.wn-ctl:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.wn-ctl--close:hover { background: #c42b1c; color: #fff; }',
    '.dv-win11 .wn-ctl:focus-visible { outline-offset: -3px; }',
    '.wn-window[data-active="false"] .wn-titlebar { color: var(--color-muted-text); }',
    // Menus inside the window, and their lists with Windows 11's rounded corners.
    '.dv-win11[data-menu="open"] > .dv-desk.wn-area { z-index: 66; }',
    '.wn-catch { z-index: 5; }',
    '.wn-menubar { position: relative; z-index: 6; flex: none; display: flex; gap: 2px; padding-block: 0 4px; padding-inline: 6px; }',
    '.wn-menubar-key { display: inline-flex; align-items: center; block-size: 28px; padding: 0 10px; border: 0; border-radius: 4px; background: none; cursor: default; white-space: nowrap; }',
    '.wn-menubar-key:hover, .wn-menubar-key[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.dv-menu.wn-menu { inset-block-start: calc(100% + 2px); padding: 4px; border-radius: 8px; background: color-mix(in srgb, var(--color-background) 95%, transparent); border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); box-shadow: 0 8px 16px rgb(0 0 0 / 0.14); animation: wn-drop 0.16s cubic-bezier(0.1, 0.9, 0.2, 1); }',
    '.wn-menu .dv-menu-item { min-block-size: 30px; padding-block: 5px; padding-inline: 6px 12px; border-radius: 4px; }',
    '.wn-menu .dv-menu-item:hover:not(:disabled), .wn-menu .dv-menu-item:focus-visible { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-on-surface); }',
    '.wn-menu .dv-menu-item:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; }',
    '.wn-menu .dv-menu-item:hover:not(:disabled) kbd, .wn-menu .dv-menu-item:focus-visible kbd { color: var(--color-muted-text); }',
    '@keyframes wn-drop { from { transform: translateY(-8px); opacity: 0; } }',
    '.wn-window .dv-win-body { background: none; }',
    '.wn-window .dv-sidebar { background: none; border-inline-end: 0; }',
    '.wn-window .dv-win-main { background: var(--color-background); }',
    '.wn-window .dv-sidebar + .dv-win-main { border-start-start-radius: 8px; box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.wn-window[data-side="solid"] { background: var(--color-surface); -webkit-backdrop-filter: none; backdrop-filter: none; }',
    '.wn-window[data-side="solid"] .dv-sidebar + .dv-win-main { border-start-start-radius: 0; box-shadow: none; border-inline-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    // The taskbar: the start key, search and the apps in the middle; the notification area at its end.
    '.wn-taskbar { position: absolute; z-index: 60; inset-block-end: 0; inset-inline: 0; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; block-size: 48px; padding-inline: 12px 8px; background: color-mix(in srgb, var(--color-background) 82%, transparent); -webkit-backdrop-filter: blur(40px) saturate(1.8); backdrop-filter: blur(40px) saturate(1.8); border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.wn-task-mid { grid-column: 2; display: flex; align-items: center; gap: 4px; }',
    '.wn-task { position: relative; display: grid; place-items: center; inline-size: 40px; block-size: 40px; padding: 0; border: 0; border-radius: 4px; background: none; cursor: default; }',
    '.wn-task:hover, .wn-task[aria-expanded="true"], .wn-tray-key:hover, .wn-tray-key[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.wn-start-key { color: var(--color-accent-text); }',
    '.wn-start-key .dv-glyph { inline-size: 22px; block-size: 22px; }',
    '.wn-find .dv-glyph { inline-size: 20px; block-size: 20px; }',
    '.wn-task .dv-tile { inline-size: 26px; block-size: 26px; border-radius: 6px; }',
    '.wn-task .dv-tile .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.wn-task-app[data-open]::after { content: ""; position: absolute; inset-block-end: 2px; inset-inline: 0; margin-inline: auto; inline-size: 6px; block-size: 3px; border-radius: 2px; background: var(--color-muted-text); }',
    '.wn-task-app[data-open="active"]::after { inline-size: 16px; background: var(--color-accent-text); }',
    '.wn-task-app .dv-badge { inset-block-start: 0; inset-inline-end: 0; min-inline-size: 16px; block-size: 16px; font-size: 10px; }',
    '.wn-task-app .dv-tip { inset-block-end: calc(100% + 10px); }',
    '.wn-task-app:hover .dv-tip, .wn-task-app:focus-visible .dv-tip { opacity: 1; }',
    '.wn-tray { grid-column: 3; justify-self: end; display: flex; align-items: center; gap: 2px; min-inline-size: 0; }',
    '.wn-tray-key { position: relative; display: grid; place-items: center; min-inline-size: 32px; block-size: 40px; padding: 0 6px; border: 0; border-radius: 4px; background: none; cursor: default; }',
    '.wn-tray-key .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.wn-sys { display: flex; align-items: center; gap: 8px; padding-inline: 8px; }',
    '.wn-sys .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.wn-sys .dv-battery { inline-size: 22px; block-size: 11px; }',
    '.wn-clock { justify-items: end; align-content: center; padding-inline: 8px; font-family: var(--font-numerals); font-size: 12px; line-height: 1.3; white-space: nowrap; }',
    // The flyouts over the taskbar: the start menu, the calendar, a tray window.
    '.wn-flyout { position: absolute; z-index: 80; inset-block-end: 56px; border-radius: 8px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 94%, transparent); -webkit-backdrop-filter: blur(60px) saturate(1.6); backdrop-filter: blur(60px) saturate(1.6); border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); box-shadow: 0 32px 64px -16px rgb(0 0 0 / 0.36); animation: wn-rise 0.22s cubic-bezier(0.1, 0.9, 0.2, 1); }',
    '@keyframes wn-rise { from { transform: translateY(16px); opacity: 0; } }',
    '.wn-cal { inset-inline-end: 12px; display: grid; gap: 10px; inline-size: min(300px, calc(100% - 24px)); padding: 14px; }',
    '.wn-cal-today { font-size: 14px; }',
    '.wn-cal-head { display: flex; align-items: center; gap: 4px; }',
    '.wn-cal-month { flex: 1; font-weight: 600; }',
    '.wn-cal-step { display: grid; place-items: center; inline-size: 32px; block-size: 32px; padding: 0; border: 0; border-radius: 4px; background: none; cursor: default; }',
    '.wn-cal-step:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.wn-cal-step .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.wn-cal-grid { inline-size: 100%; border-collapse: collapse; table-layout: fixed; text-align: center; font-family: var(--font-numerals); }',
    '.wn-cal-wd { padding-block: 4px; font-size: 12px; font-weight: 600; }',
    '.wn-cal-day { block-size: 36px; padding: 0; }',
    '.wn-cal-day[data-out="true"] { color: var(--color-muted-text); }',
    '.wn-cal-day[aria-current="date"] { font-weight: 700; color: var(--color-on-primary); background: radial-gradient(circle closest-side, var(--color-primary) 94%, transparent 100%); }',
    '.wn-start { inset-inline: 0; display: grid; gap: 14px; inline-size: min(540px, calc(100% - 24px)); margin-inline: auto; padding: 20px 24px 0; overflow: hidden; }',
    '.wn-start-search { block-size: 36px; padding-inline: 14px; border: 1px solid var(--color-control-border); border-radius: 18px; background: var(--color-background); }',
    '.wn-start-h { font-size: 13px; }',
    '.wn-start-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 4px; }',
    '.wn-start-app { display: grid; justify-items: center; gap: 6px; padding: 10px 4px; border: 0; border-radius: 4px; background: none; font-size: 12px; cursor: default; }',
    '.wn-start-app:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.wn-start-app .dv-tile { inline-size: 34px; block-size: 34px; border-radius: 8px; }',
    '.wn-start-app .dv-tile .dv-glyph { inline-size: 20px; block-size: 20px; }',
    '.wn-start-foot { display: flex; align-items: center; justify-content: space-between; margin-inline: -24px; padding: 10px 24px; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.wn-start-me { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }',
    '.wn-start-me .dv-me { margin: 0; }',
    '.wn-toasts { position: absolute; z-index: 75; inset-block-end: 60px; inset-inline-end: 12px; display: grid; gap: 8px; inline-size: min(364px, calc(100% - 24px)); }',
    // Not much room: the notification area keeps the tray icons and the clock.
    '@container scene (max-width: 48rem) { .wn-sys, .wn-date, .wn-tray-key[data-k="wn-hidden"] { display: none; } .wn-task-mid { gap: 2px; } }',
    // A narrow preview: the Windows frame goes, the window fills the screen.
    '@container scene (max-width: 34rem) { .wn-taskbar, .wn-flyout { display: none; } .dv-win11 .wn-area { padding: 0; } .wn-window { border-radius: 0; } .wn-ctl--min, .wn-ctl--max { display: none; } .wn-ctl--close { border-radius: 0; } .wn-toasts { inset-block-end: 8px; inset-inline: 8px; inline-size: auto; } }',

    // A narrow preview: the window fills the screen; the menu bar keeps the app's name and the clock.
    '@container scene (max-width: 34rem) { .dv-desk { padding: 0 !important; } .dv-window { border-radius: 0; } .dv-menubar-extra, .dv-menubar-end > :not(.dv-clock):not(.dv-battery) { display: none; } .dv-dock { display: none; } .dv-sidebar { display: none; } .dv-title { padding-inline-end: 0; } .dv-tab { flex-basis: 44px; } .dv-tab.is-on { flex: 1 1 140px; } .dv-tab:not(.is-on) .dv-tab-title, .dv-tab:not(.is-on) .dv-tab-x { display: none; } .dv-toolbar .dv-tool[data-k="dv-forward"], .dv-toolbar .dv-tool[data-k="dv-reload"], .dv-star { display: none; } .dv-popup { inset-inline: 8px; inline-size: auto; } }'
  ].join('\n');

  H.devices = {
    phone: phone,
    android: android,
    ipad: ipad,
    androidTablet: androidTablet,
    counter: counter,
    kiosk: kiosk,
    mac: mac,
    macWindow: macWindow,
    windows: windows,
    winWindow: winWindow,
    winMenubar: winMenubar,
    browser: browser,
    glyph: glyph,
    css: CSS,
    text: TEXT
  };
})(typeof self !== 'undefined' ? self : this);
