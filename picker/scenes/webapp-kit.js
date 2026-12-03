/*
 * The web app kit (add-ons batch 7, «تطبيقات الويب والكمبيوتر», part A1): the frame of a web app (its sidebar, top
 * bar and main area) and the behaviours a web app has (a command palette, keyboard shortcuts, notifications, the save
 * state, undo after deleting, offline, a spotlight tour and an onboarding checklist), drawn as the identity's web app
 * shell says; and data tables in the identity's data tables template. Browser: window.Hawiya.webApp. Not an example:
 * preview.js gives every scene ctx.shell = webApp.make(ctx, parts) and ctx.table(o), and puts webApp.css (the
 * structure; the looks are the identity's variables and recipes) in every scene. The panels draw their samples with the
 * same functions.
 *
 * What the identity says (preview.js, webAppOf; the defaults below for an identity made before the elements):
 *   ctx.shell.parts  { sidebar: full | rail | collapsible | top, topbar: search | breadcrumbs | minimal,
 *                      density: comfortable | compact, palette: on | off, shortcuts: on | off,
 *                      notifications: panel | page, save: auto | manual, undo: toast | none, offline: banner | none,
 *                      present }
 *   the data tables template's extras: phone (scroll | cards: how a table shows on a narrow screen) and stickyFirst.
 *
 * The functions (k: the data-k of a key, so a redraw keeps the focus on it; the kit's own keys start with «wa-»):
 *   shell.frame(o)    the whole app: <div class="wa-app"> with the sidebar (<nav class="wa-side">), the top bar
 *                     (<header class="wa-top">) and the main area (<main class="wa-main">), data-sidebar, data-density
 *                     and data-folded. o: { brand: { name, mark }, head (a node in place of the brand: a workspace
 *                     switcher; or a function(where: side | top | drawer) giving one for each place),
 *                     groups: [{ title, action, items: [{ id, label, icon, badge, color, pressed }] }] (pressed: a
 *                     toggle, aria-pressed, drawn as the current item), active, onNav(id),
 *                     foot: [nodes] (under the navigation), drawerFoot: [nodes], title, crumbs: [{ label, run }] (the last one is the page),
 *                     search: { label } (the search key's words, and the palette field's), onSearch(q) (with the palette off, the top bar's
 *                     search field), notifications: { items, title, onOpen(item), onReadAll(), onPage(), current },
 *                     save: true (the save state in the top bar), actions: [nodes] (the top bar's own keys, after the
 *                     shell's), commands: [...] (the palette's, see palette), shortcuts: [...] (see shortcuts), paletteHint (the palette's foot words),
 *                     onPalette() (called when the palette opens),
 *                     onKey(e) (the scene's own keys first; return true when it used the key), main: node or [nodes],
 *                     label (the app's name for the landmarks) }.
 *                     sidebar full: icons and names; rail: icons, the name in a tip on hover and on keyboard focus;
 *                     collapsible: full, the menu key folds it to the rail; top: no side column, the navigation
 *                     in the top bar. The menu key (wa-menu) at the start of the top bar folds the collapsible side
 *                     column (as today's app does); on a narrow screen (up to 34rem) the side column (or the top
 *                     navigation) moves into a drawer from the start side, opened by that key; Esc and the scrim close
 *                     it.
 *                     The keys: Ctrl+K and ⌘K open the palette (palette on), «?» opens the shortcuts (shortcuts on, not
 *                     while typing), Ctrl+S and ⌘S save (save manual), Esc closes what is open, the newest first.
 *                     A new message replaces an undo still showing (and an undo a message).
 *   shell.attach(node, o)   for an example that draws its own frame (a top bar across the whole app, its own narrow
 *                     screens): the palette, the shortcuts, the confirmation, the messages and the keys of the frame
 *                     (same o: commands, shortcuts, onKey, search, paletteHint, onPalette), without the frame. → node.
 *   shell.sidebar(o), shell.topbar(o), shell.crumbs(o)   the parts alone (the frame builds them from the same o)
 *   shell.isOpen()    true while the shell shows something over the page (palette, shortcuts, confirmation, tour)
 *   shell.palette(commands)   the command palette, opened by Ctrl+K / ⌘K or the search key: a dialog with a search
 *                     field (a combobox) over a list of commands [{ id, label, group, icon, hint, keywords, run }]
 *                     grouped by group (query: listed only once something is typed; any: listed whatever is typed, its label
 *                     may be a function of the query, run(q) gets it; lead: a node in place of the icon; extra: a node
 *                     after the label); typing filters, the arrow keys choose, Enter runs, Esc closes and gives the
 *                     focus back. → the open palette (in ctx.layer), or null. shell.openPalette()
 *   shell.shortcuts(list)     the shortcuts dialog, opened by «?»: [{ keys: ['Ctrl', 'K'], label }] (the kit adds its own:
 *                     the palette, «?», Esc). → the open dialog (in ctx.layer), or null. shell.openShortcuts()
 *   shell.notifications(items, o)   the bell key with the unread count: panel opens a panel under it (each item opens,
 *                     «mark all as read»); page calls o.onPage() (aria-current when o.current). items [{ id, title,
 *                     body, time, unread, icon, lead (a node before the text: a face), inline (title and body on one
 *                     line) }]. shell.notificationsPage(items, o) is that page's list.
 *   shell.saveState()  auto: «كل التغييرات محفوظة», then «حُفظ قبل لحظات» / "Saved just now" after a change, or a spinner
 *                     and «جارٍ الحفظ…» while saving;
 *                     manual: a dot and «تغييرات غير محفوظة» while there are some, and the Save key (wa-save).
 *                     Offline: «بانتظار الاتصال» with the number of changes waiting. role status.
 *   shell.changed()   a change was made: auto saves it (the spinner, then saved), manual marks it unsaved; offline, it
 *                     waits in the queue. shell.save() saves now (the manual key).
 *   shell.undo(label, fn)   a deletion done: with undo toast, a message with «تراجع» (undo) for a few seconds, fn runs on
 *                     undo; with none, the message alone. shell.remove({ title, body, confirm, label, run, restore })
 *                     deletes the way the shell says: toast → run() at once, then undo(label, restore); none → a
 *                     confirmation dialog first, then run() and the message.
 *   shell.toast(text, { action: { label, run }, k })   a message at the bottom (the identity's toast, ctx.alert)
 *   shell.offline()   the offline banner (banner, while offline), or null; shell.setOffline(on), shell.isOffline().
 *                     Changes made offline wait (shell.queued()); back online they are sent, with a message.
 *   shell.dialog({ title, body: [nodes], actions: [{ label, run, tone: primary | danger | neutral, k }], onClose, k })
 *                     a modal dialog in ctx.layer (the focus moves in and stays; Esc and the scrim close it)
 *   shell.tour(steps)  a spotlight tour: steps [{ k (the data-k of what it shows, or a list: the first on screen),
 *                     title, body }]. While it runs
 *                     (shell.startTour()), the page is dimmed except a hole around the step's target, and a card says
 *                     the step with «السابق», «التالي» (or «إنهاء») and «تخطَّ الجولة»; Esc skips, the focus stays in the
 *                     card. → the open tour (in ctx.layer), or null. The tour never opens by itself.
 *   shell.checklist(items, o)   an onboarding checklist: items [{ id, label, done, run }], the progress (n of m, a bar),
 *                     o: { title, tour: { label } (the identity's button: «ابدأ الجولة», data-k wa-tour-start), onDismiss }
 *   shell.parts, shell.text (the kit's words in the preview language), shell.mod (⌘ or Ctrl), shell.narrow() (true on a narrow screen)
 *
 *   ctx.table(o)      a data table in the identity's data tables template (class contract .hw-table, .hw-th, .hw-td,
 *                     .hw-tr with aria-selected, .hw-table-bar, .hw-table-empty, .hw-pager). o: { k, caption,
 *                     columns: [{ id, label, sortable, align: start | end, type: text | number | money | date,
 *                     value(row) (what it sorts by), cell(row) (a node or a text; else the value as its type writes
 *                     it), open (the cell is a key that calls o.onOpen(row)) }], rows: [{ id, ... }],
 *                     sort: { col, dir: asc | desc }, filters: [{ id, label, test(row) }], filterLabel,
 *                     search: { label, text(row) }, select: true, bulk: [{ id, label, tone, run(ids) }],
 *                     group: { of(row), order: [...], label(group, rows) } (a header row per group, in that order),
 *                     foot: [{ label, value }] (rows under the table: totals, the value in the last column), pageSize, empty: { title, body, action (a node) }, loading, onOpen(row), height (the scroll
 *                     box's height: the header row stays) }. Sorting by a column (a key in its header, aria-sort),
 *                     filter chips and a search field, row selection with the bulk actions bar (a box per row and one
 *                     for the page), pages (their numbers through ctx.num), an empty state, a loading skeleton
 *                     (aria-busy), a sticky header; on a narrow screen the rows become cards (phone: cards) or the
 *                     table scrolls sideways in its own box (scroll). Money through ctx.money, dates through ctx.date.
 *                     Its state lives in ctx.state['table-' + k]: { sort, filter, q, sel, page }.
 *
 * The kit keeps its own state in ctx.state (keys starting with «wa»): waFolded, waDrawer, waPalette, waPq, waPsel,
 * waKeys, waBell, waSaving, waDirty, waSaved, waUndo, waToast, waConfirm, waOffline, waQueue, waTour, waFocus, waN, waSaveN.
 *
 * Sample words in both preview languages (TEXT). Text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});

  var TEXT = {
    ar: {
      app: 'التطبيق',
      nav: 'التنقل الرئيسي',
      menu: 'القائمة',
      close: 'إغلاق',
      fold: 'طيّ القائمة الجانبية',
      crumbs: 'مسار الصفحة',
      search: 'ابحث أو اكتب أمرًا…',
      searchField: 'بحث',
      palette: 'لوحة الأوامر',
      paletteHint: '↑ ↓ للتنقل · Enter للتنفيذ · Esc للإغلاق',
      noResults: 'لا نتائج. جرّب كلمة أخرى.',
      commands: 'الأوامر',
      shortcuts: 'اختصارات لوحة المفاتيح',
      shortcutPalette: 'فتح لوحة الأوامر',
      shortcutHelp: 'عرض الاختصارات',
      shortcutClose: 'إغلاق ما هو مفتوح',
      shortcutSave: 'حفظ التغييرات',
      notifications: 'الإشعارات',
      unread: '{n} غير مقروءة',
      readAll: 'تحديد الكل كمقروء',
      noNotifications: 'لا إشعارات جديدة.',
      saving: 'جارٍ الحفظ…',
      saved: 'حُفظ قبل لحظات',
      unsaved: 'تغييرات غير محفوظة',
      allSaved: 'كل التغييرات محفوظة',
      save: 'حفظ',
      savedToast: 'حُفظت التغييرات',
      waiting: 'بانتظار الاتصال · {n} تغييرات',
      waitingNone: 'بانتظار الاتصال',
      offline: 'أنت غير متصل الآن. نحفظ تغييراتك على هذا الجهاز ونرسلها حين يعود الاتصال.',
      queued: 'في الانتظار: {n}',
      online: 'عاد الاتصال، وأُرسلت تغييراتك ({n}).',
      onlineNone: 'عاد الاتصال.',
      undo: 'تراجع',
      undone: 'تم التراجع',
      cancel: 'إلغاء',
      remove: 'حذف',
      tourStep: 'الخطوة {n} من {total}',
      tourBack: 'السابق',
      tourNext: 'التالي',
      tourDone: 'إنهاء',
      tourSkip: 'تخطَّ الجولة',
      progress: '{n} من {total} مكتملة',
      hide: 'إخفاء',
      done: 'تم',
      table: {
        all: 'الكل',
        filters: 'تصفية',
        search: 'ابحث في الجدول',
        selected: '{n} محددة',
        clear: 'إلغاء التحديد',
        selectAll: 'تحديد كل صفوف الصفحة',
        selectRow: 'تحديد «{name}»',
        sortBy: 'رتّب حسب {name}',
        sortedAsc: 'مرتبة حسب {name} تصاعديًا',
        sortedDesc: 'مرتبة حسب {name} تنازليًا',
        pages: 'صفحات الجدول',
        prev: 'السابق',
        next: 'التالي',
        page: 'الصفحة {n}',
        showing: 'عرض {from}–{to} من {total}',
        loading: 'جارٍ التحميل…',
        bulk: 'إجراءات على المحدد',
        emptyTitle: 'لا شيء هنا',
        emptyBody: 'لا صفوف تطابق ما اخترت.'
      }
    },
    en: {
      app: 'The app',
      nav: 'Main navigation',
      menu: 'Menu',
      close: 'Close',
      fold: 'Fold the sidebar',
      crumbs: 'Breadcrumbs',
      search: 'Search or type a command…',
      searchField: 'Search',
      palette: 'Command palette',
      paletteHint: '↑ ↓ to move · Enter to run · Esc to close',
      noResults: 'No results. Try another word.',
      commands: 'Commands',
      shortcuts: 'Keyboard shortcuts',
      shortcutPalette: 'Open the command palette',
      shortcutHelp: 'Show the shortcuts',
      shortcutClose: 'Close what is open',
      shortcutSave: 'Save the changes',
      notifications: 'Notifications',
      unread: '{n} unread',
      readAll: 'Mark all as read',
      noNotifications: 'No new notifications.',
      saving: 'Saving…',
      saved: 'Saved just now',
      unsaved: 'Unsaved changes',
      allSaved: 'All changes saved',
      save: 'Save',
      savedToast: 'Changes saved',
      waiting: 'Waiting for a connection · {n} changes',
      waitingNone: 'Waiting for a connection',
      offline: 'You are offline. Your changes are kept on this device and sent when the connection is back.',
      queued: 'Waiting: {n}',
      online: 'Back online: your changes ({n}) were sent.',
      onlineNone: 'Back online.',
      undo: 'Undo',
      undone: 'Undone',
      cancel: 'Cancel',
      remove: 'Delete',
      tourStep: 'Step {n} of {total}',
      tourBack: 'Back',
      tourNext: 'Next',
      tourDone: 'Finish',
      tourSkip: 'Skip the tour',
      progress: '{n} of {total} done',
      hide: 'Hide',
      done: 'Done',
      table: {
        all: 'All',
        filters: 'Filter',
        search: 'Search the table',
        selected: '{n} selected',
        clear: 'Clear the selection',
        selectAll: 'Select every row on this page',
        selectRow: 'Select “{name}”',
        sortBy: 'Sort by {name}',
        sortedAsc: 'Sorted by {name}, ascending',
        sortedDesc: 'Sorted by {name}, descending',
        pages: 'Table pages',
        prev: 'Previous',
        next: 'Next',
        page: 'Page {n}',
        showing: 'Showing {from}–{to} of {total}',
        loading: 'Loading…',
        bulk: 'Actions on the selection',
        emptyTitle: 'Nothing here',
        emptyBody: 'No rows match what you chose.'
      }
    }
  };

  // The calm office preset (webshell-calm, the default): an identity made before the element is drawn with it.
  var SHELL_DEFAULT = {
    sidebar: 'collapsible',
    topbar: 'search',
    density: 'comfortable',
    palette: 'on',
    shortcuts: 'on',
    notifications: 'panel',
    save: 'auto',
    undo: 'toast',
    offline: 'none'
  };
  // How a data table shows on a narrow screen, for an identity made before the element (table-lined).
  var TABLE_DEFAULT = { phone: 'scroll', stickyFirst: false };

  var UNDO_MS = 6000;
  // A narrow app (rem): the side column goes into the drawer (the CSS's container query says the same).
  var NARROW = 34;
  var TOAST_MS = 4000;
  var SAVE_MS = 900;
  var FOCUSABLE = 'button, input, select, textarea, [tabindex]';

  function fill(s, v) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
      return v && Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
    });
  }
  function isMac() {
    try {
      return /Mac|iPhone|iPad/.test((root.navigator && root.navigator.platform) || '');
    } catch (e) {
      return false;
    }
  }

  function make(ctx, parts) {
    var p = {};
    Object.keys(SHELL_DEFAULT).forEach(function (k) {
      p[k] = parts && parts[k] != null ? String(parts[k]) : SHELL_DEFAULT[k];
    });
    p.present = !!(parts && parts.present);
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state || {};
    var rtl = ctx.lang !== 'en';
    var mod = isMac() ? '⌘' : 'Ctrl';
    // What this drawing registered (the frame reads them).
    var reg = { commands: null, shortcuts: null, palette: null, keys: null, tour: null, o: {} };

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
    function button(cls, text, k, run) {
      var b = key(el('button', cls, text), k);
      b.type = 'button';
      if (run)
        b.addEventListener('click', function (e) {
          run(e);
        });
      return b;
    }
    function iconKey(cls, meaning, label, k, run) {
      var b = button(cls, null, k, run);
      b.setAttribute('aria-label', label);
      b.appendChild(ctx.icon ? glyph(meaning) : el('span'));
      return b;
    }
    // An icon of the identity's set without its container (the kit's keys frame their icons themselves).
    function glyph(meaning) {
      var g = ctx.glyph ? ctx.glyph(meaning) : ctx.icon ? ctx.icon(meaning) : el('span', 'hw-icon');
      if (g && g.setAttribute) g.setAttribute('aria-hidden', 'true');
      return g;
    }
    function set(patch) {
      if (typeof ctx.set === 'function') ctx.set(patch);
    }
    function later(ms, fn) {
      if (typeof ctx.later === 'function') ctx.later(ms, fn);
    }
    function layer(node) {
      if (ctx.layer && node) ctx.layer.appendChild(node);
      return node;
    }
    // The focus goes to a key once the drawing is on screen (after the engine's own restore).
    function focusLater() {
      if (!S.waFocus || !ctx.live || !ctx.layer) return;
      var want = S.waFocus;
      var lay = ctx.layer;
      Promise.resolve().then(function () {
        if (!lay.isConnected || S.waFocus !== want) return;
        S.waFocus = null;
        var n = lay.getRootNode().querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: true });
      });
    }
    // Tab stays inside a dialog.
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll(FOCUSABLE), function (n) {
          return !n.disabled && n.tabIndex >= 0 && n.getClientRects().length;
        });
        if (!list.length) return;
        var active = box.getRootNode().activeElement;
        if (e.shiftKey && active === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && active === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    function scrim(cls, close) {
      var v = el('div', 'wa-scrim' + (cls ? ' ' + cls : ''));
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function inField(e) {
      var t = e.target;
      return (
        !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      );
    }
    var uid = 0;
    function newId(prefix) {
      uid++;
      return 'wa-' + prefix + '-' + uid;
    }

    /* ---------- saving, undo, messages, offline ---------- */

    function changed() {
      if (S.waOffline) {
        set(function (s) {
          s.waQueue = (s.waQueue || 0) + 1;
          if (p.save === 'manual') s.waDirty = true;
        });
        return;
      }
      if (p.save === 'manual') {
        set({ waDirty: true });
        return;
      }
      var n = (S.waSaveN || 0) + 1;
      set({ waSaving: true, waSaveN: n });
      later(SAVE_MS, function (s) {
        if (s.waSaveN !== n) return;
        s.waSaving = false;
        s.waSaved = true;
      });
    }
    function save() {
      if (S.waOffline) {
        set({ waFocus: 'wa-save' });
        return;
      }
      var n = (S.waSaveN || 0) + 1;
      set({ waSaving: true, waSaveN: n });
      later(SAVE_MS / 2, function (s) {
        if (s.waSaveN !== n) return;
        s.waSaving = false;
        s.waDirty = false;
        s.waSaved = true;
        s.waToast = { text: T.savedToast, id: 'save-' + n };
        s.waUndo = null;
        later(TOAST_MS, function (s2) {
          if (s2.waToast && s2.waToast.id === 'save-' + n) s2.waToast = null;
        });
      });
    }
    function toast(text, o) {
      o = o || {};
      var n = (S.waN || 0) + 1;
      // The newest message wins: it replaces an undo still showing, as an undo replaces a message.
      set({ waToast: { text: text, action: o.action || null, k: o.k || null, id: n }, waUndo: null, waN: n });
      later(TOAST_MS, function (s) {
        if (s.waToast && s.waToast.id === n) s.waToast = null;
      });
    }
    function undo(label, fn) {
      if (p.undo !== 'toast' || typeof fn !== 'function') {
        toast(label);
        return;
      }
      var n = (S.waN || 0) + 1;
      set({ waUndo: { text: label, run: fn, id: n }, waToast: null, waN: n });
      later(UNDO_MS, function (s) {
        if (s.waUndo && s.waUndo.id === n) s.waUndo = null;
      });
    }
    function remove(o) {
      if (p.undo === 'toast') {
        o.run();
        changed();
        undo(o.label, function () {
          if (typeof o.restore === 'function') o.restore();
        });
        return;
      }
      set({ waConfirm: o, waFocus: 'wa-confirm-yes' });
    }
    function setOffline(on) {
      if (on) {
        set({ waOffline: true, waSaving: false });
        return;
      }
      var q = S.waQueue || 0;
      set(function (s) {
        s.waOffline = false;
        s.waQueue = 0;
      });
      if (q && p.save === 'auto') changed();
      toast(q ? fill(T.online, { n: ctx.num ? ctx.num(q) : q }) : T.onlineNone);
    }

    function saveState() {
      var box = el('div', 'wa-save');
      box.setAttribute('data-save', p.save);
      var status = el('span', 'wa-save-status');
      status.setAttribute('role', 'status');
      if (S.waOffline) {
        var q = S.waQueue || 0;
        status.appendChild(glyph('bell'));
        status.appendChild(el('span', null, q ? fill(T.waiting, { n: ctx.num ? ctx.num(q) : q }) : T.waitingNone));
        box.setAttribute('data-state', 'waiting');
      } else if (S.waSaving) {
        var spin = el('span', 'wa-spin');
        spin.setAttribute('aria-hidden', 'true');
        status.appendChild(spin);
        status.appendChild(el('span', null, T.saving));
        box.setAttribute('data-state', 'saving');
      } else if (p.save === 'manual') {
        var dirty = !!S.waDirty;
        if (dirty) {
          var dot = el('span', 'wa-dot');
          dot.setAttribute('aria-hidden', 'true');
          status.appendChild(dot);
        }
        status.appendChild(el('span', null, dirty ? T.unsaved : T.allSaved));
        box.setAttribute('data-state', dirty ? 'dirty' : 'clean');
      } else {
        // Saved: «just now» after a change, else everything is.
        status.appendChild(glyph('check'));
        status.appendChild(el('span', null, S.waSaved ? T.saved : T.allSaved));
        box.setAttribute('data-state', 'saved');
      }
      box.appendChild(status);
      if (p.save === 'manual') {
        var b = button('wa-btn wa-save-key', T.save, 'wa-save', save);
        b.setAttribute('aria-keyshortcuts', 'Control+S Meta+S');
        if (!S.waDirty || S.waOffline || S.waSaving) b.disabled = true;
        box.appendChild(b);
      }
      return box;
    }

    function offline() {
      if (!S.waOffline || p.offline !== 'banner') return null;
      var bar = el('div', 'wa-offline');
      bar.setAttribute('role', 'status');
      bar.appendChild(glyph('bell'));
      bar.appendChild(el('span', null, T.offline));
      if (S.waQueue)
        bar.appendChild(el('strong', null, fill(T.queued, { n: ctx.num ? ctx.num(S.waQueue) : S.waQueue })));
      return bar;
    }

    // The message at the bottom: an undo after a deletion, else a toast. The identity's toast look (ctx.alert).
    function messages() {
      var m = S.waUndo || S.waToast;
      if (!m) return null;
      var wrap = el('div', 'wa-toasts');
      var t = ctx.alert ? ctx.alert('toast', m.text) : el('div', 'hw-toast', m.text);
      t.classList.add('wa-toast');
      if (S.waUndo) {
        t.appendChild(
          button('hw-toast-action', T.undo, 'wa-undo', function () {
            var fn = S.waUndo && S.waUndo.run;
            set(function (s) {
              s.waUndo = null;
            });
            if (fn) fn();
            changed();
            toast(T.undone);
          })
        );
      } else if (m.action) {
        t.appendChild(
          button('hw-toast-action', m.action.label, m.k || 'wa-toast-action', function () {
            set({ waToast: null });
            m.action.run();
          })
        );
      }
      wrap.appendChild(t);
      return wrap;
    }

    /* ---------- dialogs ---------- */

    function dialog(o) {
      var close = function () {
        if (o.onClose) o.onClose();
      };
      var wrap = scrim('wa-modal-wrap', close);
      var box = key(el('div', 'wa-modal'), o.k || null);
      box.setAttribute('role', o.alert ? 'alertdialog' : 'dialog');
      box.setAttribute('aria-modal', 'true');
      var h = el('h2', 'wa-modal-title', o.title);
      h.id = newId('dlg');
      box.setAttribute('aria-labelledby', h.id);
      var head = el('div', 'wa-modal-head');
      head.appendChild(h);
      head.appendChild(iconKey('wa-icon-key', 'close', T.close, (o.k || 'wa-dlg') + '-close', close));
      box.appendChild(head);
      var body = el('div', 'wa-modal-body');
      (o.body || []).forEach(function (n) {
        if (n) body.appendChild(typeof n === 'string' ? el('p', null, n) : n);
      });
      box.appendChild(body);
      if (o.actions && o.actions.length) {
        var keys = el('div', 'wa-modal-keys');
        o.actions.forEach(function (a) {
          var b = button('wa-btn', a.label, a.k || null, a.run);
          b.setAttribute('data-tone', a.tone || 'neutral');
          keys.appendChild(b);
        });
        box.appendChild(keys);
      }
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      });
      trap(box);
      wrap.appendChild(box);
      return wrap;
    }

    function confirmDialog() {
      var c = S.waConfirm;
      if (!c) return null;
      var opener = c.opener || null;
      return dialog({
        title: c.title,
        alert: true,
        k: 'wa-confirm',
        body: [c.body],
        actions: [
          {
            label: T.cancel,
            k: 'wa-confirm-no',
            run: function () {
              set({ waConfirm: null, waFocus: opener });
            }
          },
          {
            label: c.confirm || T.remove,
            tone: 'danger',
            k: 'wa-confirm-yes',
            run: function () {
              set({ waConfirm: null, waFocus: opener });
              c.run();
              changed();
              undo(c.label, null);
            }
          }
        ],
        onClose: function () {
          set({ waConfirm: null, waFocus: opener });
        }
      });
    }

    /* ---------- the command palette ---------- */

    function openPalette(from) {
      if (p.palette !== 'on') return;
      set({ waPalette: from || 'wa-search', waPq: '', waPsel: 0, waBell: false, waDrawer: false, waFocus: 'wa-pal-q' });
      if (typeof reg.o.onPalette === 'function') reg.o.onPalette();
    }
    function paletteResults() {
      var q = String(S.waPq || '')
        .trim()
        .toLowerCase();
      return (reg.commands || []).filter(function (c) {
        if (c.any) return true;
        if (!q) return !c.query;
        var hay = [labelOf(c), c.group || '', (c.keywords || []).join(' ')].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }
    // A command's label may follow what is typed (a function of the query); so may what it does (run(q)).
    function labelOf(c) {
      return typeof c.label === 'function' ? c.label(String(S.waPq || '').trim()) : c.label;
    }
    function runCommand(c) {
      var back = S.waPalette;
      var q = String(S.waPq || '').trim();
      set({ waPalette: null, waPq: '', waPsel: 0, waFocus: back && back !== true ? back : null });
      if (c && typeof c.run === 'function') c.run(q);
    }
    function palette(commands) {
      reg.commands = commands || [];
      if (p.palette !== 'on' || !S.waPalette) return null;
      var close = function () {
        var back = S.waPalette;
        set({ waPalette: null, waPq: '', waPsel: 0, waFocus: back && back !== true ? back : 'wa-search' });
      };
      var wrap = scrim('wa-palette-wrap', close);
      var box = el('div', 'wa-palette');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', T.palette);
      var results = paletteResults();
      var sel = Math.max(0, Math.min(results.length - 1, S.waPsel || 0));
      var qrow = el('label', 'wa-palette-q');
      qrow.appendChild(glyph('search'));
      var input = key(el('input'), 'wa-pal-q');
      input.type = 'text';
      input.value = S.waPq || '';
      input.placeholder = (reg.o.search && reg.o.search.label) || T.search;
      input.setAttribute('aria-label', (reg.o.search && reg.o.search.label) || T.palette);
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-expanded', 'true');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-controls', 'wa-pal-list');
      if (results.length) input.setAttribute('aria-activedescendant', 'wa-pal-' + sel);
      input.addEventListener('input', function () {
        set({ waPq: input.value, waPsel: 0 });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!results.length) return;
          var d = e.key === 'ArrowDown' ? 1 : -1;
          set({ waPsel: (sel + d + results.length) % results.length });
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (results[sel]) runCommand(results[sel]);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      });
      qrow.appendChild(input);
      var kbd = el('kbd', 'wa-kbd', 'Esc');
      kbd.setAttribute('aria-hidden', 'true');
      qrow.appendChild(kbd);
      box.appendChild(qrow);
      var list = el('div', 'wa-palette-list');
      list.id = 'wa-pal-list';
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', T.commands);
      list.setAttribute('data-scroll', 'wa-palette');
      var last = null;
      results.forEach(function (c, i) {
        var g = c.group || T.commands;
        if (g !== last) {
          var head = el('div', 'wa-palette-group', g);
          head.setAttribute('role', 'presentation');
          list.appendChild(head);
          last = g;
        }
        var o = el('div', 'wa-option');
        o.id = 'wa-pal-' + i;
        o.setAttribute('role', 'option');
        o.setAttribute('aria-selected', String(i === sel));
        o.setAttribute('data-command', c.id);
        o.appendChild(c.lead || glyph(c.icon || 'arrow'));
        o.appendChild(el('span', 'wa-option-label', labelOf(c)));
        if (c.extra) o.appendChild(c.extra);
        if (c.hint) {
          var h = el('kbd', 'wa-kbd', c.hint);
          h.setAttribute('aria-hidden', 'true');
          o.appendChild(h);
        }
        o.addEventListener('mousemove', function () {
          if (S.waPsel !== i) set({ waPsel: i });
        });
        o.addEventListener('click', function () {
          runCommand(c);
        });
        list.appendChild(o);
      });
      if (!results.length) list.appendChild(el('p', 'wa-palette-none', T.noResults));
      box.appendChild(list);
      box.appendChild(el('div', 'wa-palette-foot', reg.o.paletteHint || T.paletteHint));
      trap(box);
      wrap.appendChild(box);
      reg.palette = wrap;
      return layer(wrap);
    }

    /* ---------- shortcuts ---------- */

    function openShortcuts(from) {
      if (p.shortcuts !== 'on') return;
      set({ waKeys: from || true, waBell: false, waFocus: 'wa-keys-close' });
    }
    function shortcutList(list) {
      var all = [];
      if (p.palette === 'on') all.push({ keys: [mod, 'K'], label: T.shortcutPalette });
      if (p.save === 'manual') all.push({ keys: [mod, 'S'], label: T.shortcutSave });
      all = all.concat(list || []);
      all.push({ keys: ['?'], label: T.shortcutHelp });
      all.push({ keys: ['Esc'], label: T.shortcutClose });
      return all;
    }
    function shortcuts(list) {
      reg.shortcuts = list || [];
      if (p.shortcuts !== 'on' || !S.waKeys) return null;
      var back = S.waKeys;
      var close = function () {
        set({ waKeys: null, waFocus: back && back !== true ? back : null });
      };
      var ul = el('dl', 'wa-keys');
      shortcutList(list).forEach(function (s) {
        var row = el('div', 'wa-keys-row');
        var dt = el('dt');
        dt.setAttribute('dir', 'ltr');
        (s.keys || []).forEach(function (k, i) {
          if (i) dt.appendChild(el('span', 'wa-plus', '+'));
          dt.appendChild(el('kbd', 'wa-kbd', k));
        });
        row.appendChild(dt);
        row.appendChild(el('dd', null, s.label));
        ul.appendChild(row);
      });
      var d = dialog({ title: T.shortcuts, k: 'wa-keys', body: [ul], onClose: close });
      reg.keys = d;
      return layer(d);
    }

    /* ---------- notifications ---------- */

    function unreadOf(items) {
      return (items || []).filter(function (n) {
        return n.unread;
      }).length;
    }
    function notificationList(items, o, inPanel) {
      var list = el('ul', 'wa-notes');
      (items || []).forEach(function (n) {
        var li = el('li');
        var b = button('wa-note', null, (inPanel ? 'wa-bell-' : 'wa-note-') + n.id, function () {
          if (inPanel) set({ waBell: false });
          if (o && o.onOpen) o.onOpen(n);
        });
        b.setAttribute('data-unread', String(!!n.unread));
        var dot = el('span', 'wa-unread');
        dot.setAttribute('aria-hidden', 'true');
        b.appendChild(dot);
        if (n.lead) b.appendChild(n.lead);
        var text = el('span', 'wa-note-text');
        if (n.inline) {
          // The title and the words after it on one line (who did what).
          var line = el('span');
          line.appendChild(el('strong', null, n.title));
          if (n.body) line.appendChild(document.createTextNode(' ' + n.body));
          text.appendChild(line);
        } else {
          text.appendChild(el('strong', null, n.title));
          if (n.body) text.appendChild(el('span', null, n.body));
        }
        if (n.time) text.appendChild(el('small', null, n.time));
        b.appendChild(text);
        li.appendChild(b);
        list.appendChild(li);
      });
      if (!items || !items.length) {
        var none = el('li', 'wa-notes-none', T.noNotifications);
        list.appendChild(none);
      }
      return list;
    }
    function notifications(items, o) {
      o = o || {};
      var count = unreadOf(items);
      var wrap = el('div', 'wa-bell-wrap');
      wrap.setAttribute('data-pop', 'bell');
      var title = o.title || T.notifications;
      var label = title + (count ? ' — ' + fill(T.unread, { n: ctx.num ? ctx.num(count) : count }) : '');
      var bell = iconKey('wa-icon-key wa-bell', 'bell', label, 'wa-bell', function () {
        if (p.notifications === 'page') {
          if (o.onPage) o.onPage();
          return;
        }
        set({ waBell: !S.waBell, waPalette: null });
      });
      if (count) {
        var badge = el('span', 'wa-badge', ctx.num ? ctx.num(count) : String(count));
        badge.setAttribute('aria-hidden', 'true');
        bell.appendChild(badge);
      }
      if (p.notifications === 'panel') {
        bell.setAttribute('aria-expanded', String(!!S.waBell));
        bell.setAttribute('aria-controls', 'wa-bell-panel');
      } else if (o.current) bell.setAttribute('aria-current', 'page');
      wrap.appendChild(bell);
      if (p.notifications === 'panel' && S.waBell) {
        var pop = el('div', 'wa-pop');
        pop.id = 'wa-bell-panel';
        pop.setAttribute('role', 'region');
        pop.setAttribute('aria-label', title);
        var head = el('div', 'wa-pop-head');
        head.appendChild(el('strong', null, title));
        if (count && o.onReadAll)
          head.appendChild(
            button('wa-link', T.readAll, 'wa-bell-all', function () {
              o.onReadAll();
              set({ waFocus: 'wa-bell' });
            })
          );
        pop.appendChild(head);
        pop.appendChild(notificationList(items, o, true));
        wrap.appendChild(pop);
      }
      return wrap;
    }
    function notificationsPage(items, o) {
      return notificationList(items, o, false);
    }

    /* ---------- the sidebar and the top bar ---------- */

    function navItem(it, o, where) {
      var k = (where === 'drawer' ? 'wa-d-' : where === 'top' ? 'wa-t-' : 'wa-nav-') + it.id;
      var b = button('wa-nav-item', null, k, function () {
        set({ waDrawer: false });
        if (o.onNav) o.onNav(it.id);
      });
      b.setAttribute('data-nav', it.id);
      if (it.color) b.setAttribute('data-color', it.color);
      if (o.active === it.id) b.setAttribute('aria-current', 'page');
      // A key that turns a view on and off (a filter in the navigation): pressed, drawn as the current page.
      if (it.pressed != null) b.setAttribute('aria-pressed', String(!!it.pressed));
      if (it.color) {
        var sw = el('span', 'wa-swatch');
        sw.setAttribute('aria-hidden', 'true');
        b.appendChild(sw);
      } else b.appendChild(glyph(it.icon || 'arrow'));
      var name = el('span', 'wa-nav-label', it.label);
      b.appendChild(name);
      if (it.badge != null && it.badge !== '') {
        var badge = el('small', 'wa-nav-badge', typeof it.badge === 'number' && ctx.num ? ctx.num(it.badge) : it.badge);
        b.appendChild(badge);
      }
      // The rail shows icons only: the name is the key's name, and shows in a tip on hover and keyboard focus.
      if (where === 'side' && railNow()) {
        b.setAttribute(
          'aria-label',
          it.label + (it.badge != null && it.badge !== '' ? ' (' + badge.textContent + ')' : '')
        );
        name.setAttribute('aria-hidden', 'true');
      }
      return b;
    }
    function railNow() {
      return p.sidebar === 'rail' || (p.sidebar === 'collapsible' && !!S.waFolded);
    }
    function brandNode(o, where) {
      if (o.head) return typeof o.head === 'function' ? o.head(where || 'side') : o.head;
      var b = el('div', 'wa-brand');
      var mark = el('span', 'wa-mark', (o.brand && o.brand.mark) || ((o.brand && o.brand.name) || T.app).slice(0, 1));
      mark.setAttribute('aria-hidden', 'true');
      b.appendChild(mark);
      b.appendChild(el('span', 'wa-brand-name', (o.brand && o.brand.name) || T.app));
      return b;
    }
    function navGroups(o, where) {
      var frag = document.createDocumentFragment();
      (o.groups || []).forEach(function (g, gi) {
        var group = el('div', 'wa-group');
        if (g.title) {
          var head = el('div', 'wa-group-head');
          var hid = newId('g' + gi);
          var ht = el('span', null, g.title);
          ht.id = hid;
          head.appendChild(ht);
          if (g.action)
            head.appendChild(
              iconKey(
                'wa-mini',
                g.action.icon || 'plus',
                g.action.label,
                (where === 'drawer' ? 'wa-d-' : 'wa-') + 'group-' + gi,
                g.action.run
              )
            );
          group.appendChild(head);
          group.setAttribute('role', 'group');
          group.setAttribute('aria-labelledby', hid);
        }
        (g.items || []).forEach(function (it) {
          group.appendChild(navItem(it, o, where));
        });
        frag.appendChild(group);
      });
      return frag;
    }
    function sidebar(o) {
      o = o || {};
      if (p.sidebar === 'top') return null;
      var side = el('nav', 'wa-side');
      side.setAttribute('aria-label', o.label || T.nav);
      var top = el('div', 'wa-side-head');
      top.appendChild(brandNode(o, 'side'));
      side.appendChild(top);
      side.appendChild(navGroups(o, 'side'));
      if (o.foot && o.foot.length) {
        var foot = el('div', 'wa-side-foot');
        o.foot.forEach(function (n) {
          if (n) foot.appendChild(n);
        });
        side.appendChild(foot);
      }
      return side;
    }
    function crumbs(o) {
      var nav = el('nav', 'wa-crumbs');
      nav.setAttribute('aria-label', T.crumbs);
      var ol = el('ol');
      var list = (o.crumbs || []).slice();
      if (!list.length && o.title) list.push({ label: o.title });
      list.forEach(function (c, i) {
        var li = el('li');
        if (i === list.length - 1) {
          var here = el('span', null, c.label);
          here.setAttribute('aria-current', 'page');
          li.appendChild(here);
        } else if (c.run) li.appendChild(button('wa-crumb', c.label, 'wa-crumb-' + i, c.run));
        else li.appendChild(el('span', null, c.label));
        ol.appendChild(li);
      });
      nav.appendChild(ol);
      return nav;
    }
    function topbar(o) {
      o = o || {};
      var bar = el('header', 'wa-top');
      // The menu key: on a narrow screen the navigation is in a drawer; on a wide one it folds the collapsible side
      // column to its icons and back (as today's app does).
      var folds = p.sidebar === 'collapsible';
      var menu = iconKey('wa-icon-key wa-menu', 'menu', folds ? T.fold : T.menu, 'wa-menu', function (e) {
        var appNode = e.currentTarget.closest('.wa-app');
        var narrow = appNode && appNode.getBoundingClientRect().width <= NARROW * 16;
        if (folds && !narrow) set({ waFolded: !S.waFolded, waFocus: 'wa-menu' });
        else set({ waDrawer: true, waFocus: 'wa-drawer-close' });
      });
      menu.setAttribute('aria-expanded', String(!!S.waDrawer || (folds && !S.waFolded)));
      bar.appendChild(menu);
      if (p.sidebar === 'top') {
        bar.appendChild(brandNode(o, 'top'));
        var tn = el('nav', 'wa-topnav');
        tn.setAttribute('aria-label', o.label || T.nav);
        (o.groups || []).forEach(function (g) {
          (g.items || []).forEach(function (it) {
            tn.appendChild(navItem(it, o, 'top'));
          });
        });
        bar.appendChild(tn);
      }
      var lead = el('div', 'wa-top-lead');
      if (p.topbar === 'search') {
        if (p.palette === 'on') {
          var find = button('wa-find', null, 'wa-search', function () {
            openPalette('wa-search');
          });
          find.setAttribute('aria-haspopup', 'dialog');
          find.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
          find.appendChild(glyph('search'));
          find.appendChild(el('span', 'wa-find-text', (o.search && o.search.label) || T.search));
          var kb = el('kbd', 'wa-kbd', mod + ' K');
          kb.setAttribute('dir', 'ltr');
          kb.setAttribute('aria-hidden', 'true');
          find.appendChild(kb);
          lead.appendChild(find);
        } else {
          var field = el('label', 'wa-find wa-find--field');
          field.appendChild(glyph('search'));
          var inp = key(el('input'), 'wa-search');
          inp.type = 'search';
          inp.placeholder = (o.search && o.search.label) || T.searchField;
          inp.setAttribute('aria-label', T.searchField);
          inp.value = S.waQ || '';
          inp.addEventListener('input', function () {
            ctx.keep({ waQ: inp.value });
            if (o.onSearch) o.onSearch(inp.value);
          });
          field.appendChild(inp);
          lead.appendChild(field);
        }
      } else if (p.topbar === 'breadcrumbs') {
        lead.appendChild(crumbs(o));
      } else if (o.title) {
        lead.appendChild(el('span', 'wa-top-title', o.title));
      }
      bar.appendChild(lead);
      var tools = el('div', 'wa-tools');
      if (p.topbar !== 'search' && p.palette === 'on') {
        var sk = iconKey('wa-icon-key', 'search', T.palette, 'wa-search', function () {
          openPalette('wa-search');
        });
        sk.setAttribute('aria-haspopup', 'dialog');
        sk.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
        tools.appendChild(sk);
      }
      if (o.save) tools.appendChild(saveState());
      if (o.notifications) tools.appendChild(notifications(o.notifications.items, o.notifications));
      (o.actions || []).forEach(function (n) {
        if (n) tools.appendChild(n);
      });
      bar.appendChild(tools);
      return bar;
    }
    function drawer(o) {
      if (!S.waDrawer) return null;
      var close = function () {
        set({ waDrawer: false, waFocus: 'wa-menu' });
      };
      var wrap = scrim('wa-drawer-wrap', close);
      var box = el('nav', 'wa-drawer');
      box.setAttribute('aria-label', o.label || T.nav);
      box.setAttribute('data-density', p.density);
      var head = el('div', 'wa-side-head');
      head.appendChild(brandNode(o, 'drawer'));
      head.appendChild(iconKey('wa-icon-key', 'close', T.close, 'wa-drawer-close', close));
      box.appendChild(head);
      box.appendChild(navGroups(o, 'drawer'));
      if (o.drawerFoot && o.drawerFoot.length) {
        var foot = el('div', 'wa-side-foot');
        o.drawerFoot.forEach(function (n) {
          if (n) foot.appendChild(n);
        });
        box.appendChild(foot);
      }
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      });
      trap(box);
      wrap.appendChild(box);
      return wrap;
    }

    /* ---------- the tour and the checklist ---------- */

    function startTour() {
      set({ waTour: 0, waBell: false, waPalette: null, waDrawer: false, waFocus: 'wa-tour-next' });
    }
    function tour(steps) {
      reg.tour = steps || [];
      if (S.waTour == null || !steps || !steps.length || !ctx.live) return null;
      var i = Math.max(0, Math.min(steps.length - 1, S.waTour));
      var step = steps[i];
      var end = function () {
        set({ waTour: null, waFocus: 'wa-tour-start' });
      };
      var box = el('div', 'wa-tour');
      box.setAttribute('data-step', String(i));
      var hole = el('div', 'wa-tour-hole');
      hole.setAttribute('aria-hidden', 'true');
      box.appendChild(hole);
      var card = el('div', 'wa-tour-card');
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      var h = el('h2', 'wa-tour-title', step.title);
      h.id = newId('tour');
      var b = el('p', 'wa-tour-body', step.body);
      b.id = newId('tourb');
      card.setAttribute('aria-labelledby', h.id);
      card.setAttribute('aria-describedby', b.id);
      card.appendChild(
        el(
          'small',
          'wa-tour-step',
          fill(T.tourStep, {
            n: ctx.num ? ctx.num(i + 1) : i + 1,
            total: ctx.num ? ctx.num(steps.length) : steps.length
          })
        )
      );
      card.appendChild(h);
      card.appendChild(b);
      var keys = el('div', 'wa-tour-keys');
      keys.appendChild(button('wa-link', T.tourSkip, 'wa-tour-skip', end));
      var nav = el('div', 'wa-tour-nav');
      var back = button('wa-btn', T.tourBack, 'wa-tour-back', function () {
        set({ waTour: i - 1, waFocus: i - 1 > 0 ? 'wa-tour-back' : 'wa-tour-next' });
      });
      if (!i) back.disabled = true;
      nav.appendChild(back);
      var last = i === steps.length - 1;
      var next = button('wa-btn', last ? T.tourDone : T.tourNext, 'wa-tour-next', function () {
        if (last) end();
        else set({ waTour: i + 1, waFocus: 'wa-tour-next' });
      });
      next.setAttribute('data-tone', 'primary');
      nav.appendChild(next);
      keys.appendChild(nav);
      card.appendChild(keys);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          end();
        }
      });
      trap(card);
      box.appendChild(card);
      // A click on the dimmed page does nothing: the tour goes on with its keys.
      box.addEventListener('click', function (e) {
        if (e.target === box || e.target === hole) {
          var n = card.querySelector('[data-k="wa-tour-next"]');
          if (n) n.focus();
        }
      });
      layer(box);
      // The step's target: the first of its keys that is on screen (a key the narrow screen hides is skipped).
      function targetOf(node) {
        var rootNode = node.getRootNode();
        var list = [].concat(step.k || []);
        for (var j = 0; j < list.length; j++) {
          var n = rootNode.querySelector && rootNode.querySelector('[data-k="' + list[j] + '"]');
          if (n && n.getClientRects().length) return n;
        }
        return null;
      }
      // Where the target is: measured once the drawing is on screen, and again when the window scrolls.
      var place = function () {
        if (!box.isConnected) return;
        var target = targetOf(box);
        var frame = box.getBoundingClientRect();
        if (!target || !frame.width) {
          box.setAttribute('data-alone', 'true');
          return;
        }
        box.removeAttribute('data-alone');
        var r = target.getBoundingClientRect();
        var pad = 6;
        var top = r.top - frame.top - pad;
        var start = rtl ? frame.right - r.right - pad : r.left - frame.left - pad;
        hole.style.insetBlockStart = top + 'px';
        hole.style.insetInlineStart = start + 'px';
        hole.style.inlineSize = r.width + pad * 2 + 'px';
        hole.style.blockSize = r.height + pad * 2 + 'px';
        var below = top + r.height + pad * 2 + 12;
        var cardH = card.offsetHeight || 180;
        var room = frame.height - below;
        var cardTop = room >= cardH || top < cardH + 12 ? below : top - cardH - 12;
        cardTop = Math.max(8, Math.min(cardTop, Math.max(8, frame.height - cardH - 8)));
        var cardW = card.offsetWidth || 300;
        var cardStart = Math.max(8, Math.min(start, frame.width - cardW - 8));
        card.style.insetBlockStart = cardTop + 'px';
        card.style.insetInlineStart = cardStart + 'px';
      };
      Promise.resolve().then(function () {
        if (!box.isConnected) return;
        var target = targetOf(box);
        if (target && target.scrollIntoView) {
          var frame = box.getBoundingClientRect();
          var r = target.getBoundingClientRect();
          if (r.top < frame.top || r.bottom > frame.bottom)
            target.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
        place();
      });
      if (ctx.onScroll) ctx.onScroll(place);
      return box;
    }

    function checklist(items, o) {
      o = o || {};
      var list = items || [];
      var done = list.filter(function (x) {
        return x.done;
      }).length;
      var box = el('section', 'wa-check');
      box.setAttribute('data-k', 'wa-checklist');
      var hid = newId('check');
      box.setAttribute('aria-labelledby', hid);
      var head = el('div', 'wa-check-head');
      var tt = el('div');
      var h = el('h2', 'wa-check-title', o.title || '');
      h.id = hid;
      tt.appendChild(h);
      var total = list.length;
      var progressText = fill(T.progress, {
        n: ctx.num ? ctx.num(done) : done,
        total: ctx.num ? ctx.num(total) : total
      });
      tt.appendChild(el('small', null, progressText));
      head.appendChild(tt);
      if (o.onDismiss) head.appendChild(button('wa-link', T.hide, 'wa-check-hide', o.onDismiss));
      box.appendChild(head);
      var meter = el('div', 'wa-meter');
      meter.setAttribute('role', 'progressbar');
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', String(total));
      meter.setAttribute('aria-valuenow', String(done));
      meter.setAttribute('aria-valuetext', progressText);
      meter.setAttribute('aria-labelledby', hid);
      meter.setAttribute('data-full', String(total > 0 && done === total));
      var bar = el('span');
      bar.style.inlineSize = (total ? Math.round((done / total) * 100) : 0) + '%';
      meter.appendChild(bar);
      box.appendChild(meter);
      var ol = el('ol', 'wa-check-list');
      list.forEach(function (x) {
        var li = el('li');
        li.setAttribute('data-done', String(!!x.done));
        var mark = el('span', 'wa-check-mark');
        mark.setAttribute('aria-hidden', 'true');
        if (x.done) mark.appendChild(glyph('check'));
        li.appendChild(mark);
        if (x.done || !x.run) {
          var s = el('span', null, x.label);
          li.appendChild(s);
          if (x.done) li.appendChild(el('span', 'hw-sr', ' — ' + T.done));
        } else li.appendChild(button('wa-link', x.label, 'wa-check-' + x.id, x.run));
        ol.appendChild(li);
      });
      box.appendChild(ol);
      if (o.tour) {
        var go = ctx.button ? ctx.button(o.tour.label) : button('wa-btn', o.tour.label);
        go.setAttribute('data-k', 'wa-tour-start');
        if (go.tagName === 'BUTTON') go.type = 'button';
        go.addEventListener('click', function () {
          startTour();
          if (o.tour.run) o.tour.run();
        });
        var row = el('div', 'wa-check-go');
        row.appendChild(go);
        box.appendChild(row);
      }
      return box;
    }

    /* ---------- the frame ---------- */

    function closeTop() {
      if (S.waTour != null) {
        set({ waTour: null, waFocus: 'wa-tour-start' });
        return true;
      }
      if (S.waPalette) {
        var back = S.waPalette;
        set({ waPalette: null, waPq: '', waPsel: 0, waFocus: back !== true ? back : 'wa-search' });
        return true;
      }
      if (S.waKeys) {
        var kb = S.waKeys;
        set({ waKeys: null, waFocus: kb !== true ? kb : null });
        return true;
      }
      if (S.waConfirm) {
        set({ waConfirm: null, waFocus: S.waConfirm.opener || null });
        return true;
      }
      if (S.waBell) {
        set({ waBell: false, waFocus: 'wa-bell' });
        return true;
      }
      if (S.waDrawer) {
        set({ waDrawer: false, waFocus: 'wa-menu' });
        return true;
      }
      return false;
    }

    // What the kit draws over a page (the palette, the shortcuts, a confirmation, the messages) and the keys it
    // answers, on the app's node and on the layer. The frame does it; a scene that draws its own frame calls
    // shell.attach(node, o) with the same o (commands, shortcuts, search, paletteHint, onPalette, onKey).
    function wire(app, o) {
      reg.o = o;
      if (o.commands) palette(o.commands);
      if (o.shortcuts) shortcuts(o.shortcuts);
      else if (p.shortcuts === 'on') shortcuts([]);
      layer(confirmDialog());
      layer(messages());
      function onKey(e) {
        if (o.onKey && o.onKey(e)) return;
        var cmd = e.ctrlKey || e.metaKey;
        if (e.key === 'Escape') {
          if (!e.defaultPrevented && closeTop()) e.preventDefault();
        } else if (cmd && !e.altKey && (e.key === 'k' || e.key === 'K')) {
          if (p.palette !== 'on') return;
          e.preventDefault();
          if (S.waPalette) closeTop();
          else openPalette(e.target && e.target.getAttribute ? e.target.getAttribute('data-k') : null);
        } else if (cmd && !e.altKey && (e.key === 's' || e.key === 'S')) {
          if (p.save !== 'manual') return;
          e.preventDefault();
          save();
        } else if (e.key === '?' && !cmd && !e.altKey && !inField(e)) {
          if (p.shortcuts !== 'on' || S.waPalette || S.waTour != null) return;
          e.preventDefault();
          openShortcuts(e.target && e.target.getAttribute ? e.target.getAttribute('data-k') : null);
        }
      }
      app.addEventListener('keydown', onKey);
      if (ctx.layer) ctx.layer.addEventListener('keydown', onKey);
      // A click outside the notifications panel closes it.
      app.addEventListener('click', function (e) {
        if (S.waBell && !(e.target.closest && e.target.closest('[data-pop="bell"]'))) set({ waBell: false });
      });
      focusLater();
      return app;
    }
    function attach(node, o) {
      return wire(node, o || {});
    }

    function frame(o) {
      o = o || {};
      reg.o = o;
      var app = el('div', 'wa-app');
      app.setAttribute('data-sidebar', p.sidebar);
      app.setAttribute('data-topbar', p.topbar);
      app.setAttribute('data-density', p.density);
      if (p.sidebar === 'collapsible' && S.waFolded) app.setAttribute('data-folded', 'true');
      var side = sidebar(o);
      if (side) app.appendChild(side);
      var col = el('div', 'wa-col');
      col.appendChild(topbar(o));
      var main = el('main', 'wa-main');
      main.setAttribute('data-scroll', o.k ? o.k + '-main' : 'wa-main');
      var off = offline();
      if (off) main.appendChild(off);
      [].concat(o.main || []).forEach(function (n) {
        if (n) main.appendChild(n);
      });
      col.appendChild(main);
      app.appendChild(col);
      layer(drawer(o));
      return wire(app, o);
    }

    return {
      parts: p,
      text: T,
      // The modifier key's name on this computer (⌘ on a Mac, else Ctrl), as the shell's keys write it.
      mod: mod,
      frame: frame,
      attach: attach,
      sidebar: sidebar,
      topbar: topbar,
      crumbs: crumbs,
      palette: palette,
      openPalette: openPalette,
      shortcuts: shortcuts,
      openShortcuts: openShortcuts,
      notifications: notifications,
      notificationsPage: notificationsPage,
      saveState: saveState,
      changed: changed,
      save: save,
      undo: undo,
      remove: remove,
      toast: toast,
      offline: offline,
      setOffline: setOffline,
      isOffline: function () {
        return !!S.waOffline;
      },
      queued: function () {
        return S.waQueue || 0;
      },
      // True while the shell shows something over the page (the palette, the shortcuts, a confirmation, the tour):
      // Esc is the shell's then.
      isOpen: function () {
        return !!(S.waPalette || S.waKeys || S.waConfirm || S.waTour != null);
      },
      dialog: function (o) {
        return layer(dialog(o));
      },
      tour: tour,
      startTour: startTour,
      checklist: checklist,
      // The kit's focus request, for a scene that closes something of its own and gives the focus back.
      focus: function (k) {
        S.waFocus = k;
        focusLater();
      }
    };
  }

  /* ---------- data tables ---------- */

  function table(ctx, o, tpl) {
    o = o || {};
    var T = (TEXT[ctx.lang] || TEXT.ar).table;
    var extras = (tpl && tpl.extras) || TABLE_DEFAULT;
    var k = o.k || 'table';
    var skey = 'table-' + k;
    var S = ctx.state || {};
    var st = S[skey] || (S[skey] = {});
    if (!st.sort && o.sort) st.sort = { col: o.sort.col, dir: o.sort.dir || 'asc' };
    if (!st.filter) st.filter = 'all';
    if (typeof st.q !== 'string') st.q = '';
    if (!Array.isArray(st.sel)) st.sel = [];
    if (typeof st.page !== 'number') st.page = 0;
    var cols = o.columns || [];
    var num = function (n) {
      return ctx.num ? ctx.num(n) : String(n);
    };

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }
    function button(cls, text, kk, run) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (kk) b.setAttribute('data-k', kk);
      if (run) b.addEventListener('click', run);
      return b;
    }
    function update(fn) {
      if (typeof ctx.set === 'function')
        ctx.set(function (s) {
          var t = s[skey] || (s[skey] = {});
          fn(t);
        });
    }
    function valueOf(col, row) {
      return col.value ? col.value(row) : row[col.id];
    }
    function cellOf(col, row) {
      if (col.cell) return col.cell(row);
      var v = valueOf(col, row);
      if (v == null) return '';
      if (col.type === 'money') return ctx.money ? ctx.money(v) : String(v);
      if (col.type === 'date')
        return ctx.date ? ctx.date(v, { day: 'numeric', month: 'short', year: 'numeric' }) : String(v);
      if (col.type === 'number') return num(v);
      return String(v);
    }
    function textOf(row) {
      if (o.search && o.search.text) return String(o.search.text(row));
      return cols
        .map(function (c) {
          var v = valueOf(c, row);
          return v == null ? '' : String(v);
        })
        .join(' ');
    }
    // Rows under group heads (o.group: { of(row) → its group, order: [groups], label(group, rows) → a text or a node }):
    // a head row (tr.hw-tr-group, data-group) before each group's rows, in the group order; empty groups are left out.
    function grouped(list) {
      if (!o.group || !o.group.of) return list;
      var order = (o.group.order || []).slice();
      list.forEach(function (r) {
        var g = o.group.of(r);
        if (order.indexOf(g) === -1) order.push(g);
      });
      var out = [];
      order.forEach(function (g) {
        var rows = list.filter(function (r) {
          return o.group.of(r) === g;
        });
        if (!rows.length) return;
        var gr = el('tr', 'hw-tr-group');
        gr.setAttribute('data-group', g);
        var th = el('th', 'hw-th hw-th--group');
        th.setAttribute('colspan', String(cols.length + (o.select ? 1 : 0)));
        th.setAttribute('scope', 'colgroup');
        var label = o.group.label ? o.group.label(g, rows) : g;
        th.appendChild(label && typeof label === 'object' && label.nodeType ? label : document.createTextNode(label));
        gr.appendChild(th);
        out.push({ groupHead: gr });
        out = out.concat(rows);
      });
      return out;
    }
    function nameOf(row) {
      var first = cols[0];
      var v = first ? valueOf(first, row) : row.id;
      return v == null ? '' : String(v);
    }

    // The rows: filtered by the chip and the search, sorted, then cut into pages.
    var all = o.rows || [];
    var chip = (o.filters || []).filter(function (f) {
      return f.id === st.filter;
    })[0];
    var q = st.q.trim().toLowerCase();
    var shown = all.filter(function (r) {
      if (chip && chip.test && !chip.test(r)) return false;
      return !q || textOf(r).toLowerCase().indexOf(q) !== -1;
    });
    var sortCol = st.sort
      ? cols.filter(function (c) {
          return c.id === st.sort.col;
        })[0]
      : null;
    if (sortCol) {
      var dir = st.sort.dir === 'desc' ? -1 : 1;
      shown = shown.slice().sort(function (a, b) {
        var x = valueOf(sortCol, a);
        var y = valueOf(sortCol, b);
        if (x instanceof Date) x = x.getTime();
        if (y instanceof Date) y = y.getTime();
        if (typeof x === 'string' || typeof y === 'string')
          return String(x).localeCompare(String(y), ctx.lang === 'en' ? 'en' : 'ar') * dir;
        return ((x > y) - (x < y)) * dir;
      });
    }
    var size = o.pageSize || shown.length || 1;
    var pages = Math.max(1, Math.ceil(shown.length / size));
    var page = Math.min(st.page, pages - 1);
    var slice = o.pageSize ? shown.slice(page * size, page * size + size) : shown;
    var known = {};
    all.forEach(function (r) {
      known[r.id] = true;
    });
    var sel = st.sel.filter(function (id) {
      return known[id];
    });

    var wrap = el('div', 'hw-table-wrap');
    wrap.setAttribute('data-phone', extras.phone === 'cards' ? 'cards' : 'scroll');
    if (extras.stickyFirst) wrap.setAttribute('data-sticky-first', 'true');
    wrap.setAttribute('data-table', k);
    // A name a tour step can point at (it is not a key).
    wrap.setAttribute('data-k', k + '-table');

    // The tools: filter chips and the search field.
    if ((o.filters && o.filters.length) || o.search) {
      var tools = el('div', 'hw-table-tools');
      if (o.filters && o.filters.length) {
        var chips = el('div', 'hw-table-chips');
        chips.setAttribute('role', 'group');
        chips.setAttribute('aria-label', o.filterLabel || T.filters);
        [{ id: 'all', label: T.all }].concat(o.filters).forEach(function (f) {
          var c = button('hw-table-chip', f.label, k + '-filter-' + f.id, function () {
            update(function (t) {
              t.filter = f.id;
              t.page = 0;
            });
          });
          c.setAttribute('aria-pressed', String(st.filter === f.id));
          chips.appendChild(c);
        });
        tools.appendChild(chips);
      }
      if (o.search) {
        var field = el('label', 'hw-table-search');
        var sl = el('span', 'hw-sr', o.search.label || T.search);
        field.appendChild(sl);
        var inp = el('input');
        inp.type = 'search';
        inp.setAttribute('data-k', k + '-search');
        inp.placeholder = o.search.label || T.search;
        inp.value = st.q;
        inp.addEventListener('input', function () {
          var v = inp.value;
          update(function (t) {
            t.q = v;
            t.page = 0;
          });
        });
        field.appendChild(inp);
        tools.appendChild(field);
      }
      wrap.appendChild(tools);
    }

    // The bulk actions bar, while rows are selected.
    if (o.select && sel.length) {
      var bar = el('div', 'hw-table-bar');
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', T.bulk);
      var count = el('span', 'hw-table-count', fill(T.selected, { n: num(sel.length) }));
      count.setAttribute('role', 'status');
      bar.appendChild(count);
      (o.bulk || []).forEach(function (a) {
        var b = button('hw-table-action', a.label, k + '-bulk-' + a.id, function () {
          var ids = sel.slice();
          update(function (t) {
            t.sel = [];
          });
          a.run(ids);
        });
        if (a.tone) b.setAttribute('data-tone', a.tone);
        bar.appendChild(b);
      });
      bar.appendChild(
        button('hw-table-action', T.clear, k + '-clear', function () {
          update(function (t) {
            t.sel = [];
          });
        })
      );
      wrap.appendChild(bar);
    }

    var scroll = el('div', 'hw-table-scroll');
    scroll.setAttribute('data-scroll', k);
    if (o.height) scroll.style.maxBlockSize = o.height;
    // The box scrolls sideways (and down, with a height): it takes the keyboard so the arrows scroll it.
    scroll.setAttribute('tabindex', '0');
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', o.caption || T.search);
    var tbl = el('table', 'hw-table');
    if (o.loading) tbl.setAttribute('aria-busy', 'true');
    var cap = el('caption', 'hw-sr', o.caption || '');
    if (sortCol)
      cap.textContent +=
        (o.caption ? ' — ' : '') + fill(st.sort.dir === 'desc' ? T.sortedDesc : T.sortedAsc, { name: sortCol.label });
    tbl.appendChild(cap);
    var thead = el('thead');
    var hr = el('tr', 'hw-tr');
    var pageIds = slice.map(function (r) {
      return r.id;
    });
    if (o.select) {
      var th0 = el('th', 'hw-th hw-th--check');
      th0.setAttribute('scope', 'col');
      var allBox = el('input', 'hw-table-check');
      allBox.type = 'checkbox';
      allBox.setAttribute('data-k', k + '-all');
      allBox.setAttribute('aria-label', T.selectAll);
      var onPage = pageIds.filter(function (id) {
        return sel.indexOf(id) !== -1;
      }).length;
      allBox.checked = !!pageIds.length && onPage === pageIds.length;
      allBox.indeterminate = onPage > 0 && onPage < pageIds.length;
      if (!pageIds.length || o.loading) allBox.disabled = true;
      allBox.addEventListener('change', function () {
        var on = allBox.checked;
        update(function (t) {
          var keep = (t.sel || []).filter(function (id) {
            return pageIds.indexOf(id) === -1;
          });
          t.sel = on ? keep.concat(pageIds) : keep;
        });
      });
      th0.appendChild(allBox);
      hr.appendChild(th0);
    }
    cols.forEach(function (c) {
      var th = el('th', 'hw-th');
      th.setAttribute('scope', 'col');
      th.setAttribute('data-col', c.id);
      if (c.align === 'end') th.setAttribute('data-align', 'end');
      if (c.sortable) {
        var on = sortCol === c;
        th.setAttribute('aria-sort', on ? (st.sort.dir === 'desc' ? 'descending' : 'ascending') : 'none');
        var sb = button('hw-th-sort', null, k + '-sort-' + c.id, function () {
          update(function (t) {
            var same = t.sort && t.sort.col === c.id;
            t.sort = { col: c.id, dir: same && t.sort.dir === 'asc' ? 'desc' : 'asc' };
            t.page = 0;
          });
        });
        sb.appendChild(el('span', null, c.label));
        var arrow = el('span', 'hw-sort-mark', on ? (st.sort.dir === 'desc' ? '↓' : '↑') : '↕');
        arrow.setAttribute('aria-hidden', 'true');
        sb.appendChild(arrow);
        sb.setAttribute('title', fill(T.sortBy, { name: c.label }));
        th.appendChild(sb);
      } else th.textContent = c.label;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);
    var tbody = el('tbody');
    if (o.loading) {
      for (var i = 0; i < Math.min(size, 5); i++) {
        var sr = el('tr', 'hw-tr hw-tr--skeleton');
        if (o.select) sr.appendChild(el('td', 'hw-td hw-td--check'));
        cols.forEach(function (c) {
          var td = el('td', 'hw-td');
          td.setAttribute('data-label', c.label);
          var bone = el('span', 'hw-skel');
          bone.setAttribute('aria-hidden', 'true');
          td.appendChild(bone);
          sr.appendChild(td);
        });
        tbody.appendChild(sr);
      }
    } else
      grouped(slice).forEach(function (r) {
        if (r.groupHead) {
          tbody.appendChild(r.groupHead);
          return;
        }
        var tr = el('tr', 'hw-tr');
        tr.setAttribute('data-row', r.id);
        if (o.select) {
          var picked = sel.indexOf(r.id) !== -1;
          tr.setAttribute('aria-selected', String(picked));
          var td0 = el('td', 'hw-td hw-td--check');
          var box = el('input', 'hw-table-check');
          box.type = 'checkbox';
          box.checked = picked;
          box.setAttribute('data-k', k + '-row-' + r.id);
          box.setAttribute('aria-label', fill(T.selectRow, { name: nameOf(r) }));
          box.addEventListener('change', function () {
            var on = box.checked;
            update(function (t) {
              var list = (t.sel || []).filter(function (id) {
                return id !== r.id;
              });
              t.sel = on ? list.concat([r.id]) : list;
            });
          });
          td0.appendChild(box);
          tr.appendChild(td0);
        }
        cols.forEach(function (c, ci) {
          var td = el(ci === 0 && !o.select ? 'td' : 'td', 'hw-td');
          td.setAttribute('data-label', c.label);
          td.setAttribute('data-col', c.id);
          if (c.align === 'end') td.setAttribute('data-align', 'end');
          var content = cellOf(c, r);
          var node =
            content && typeof content === 'object' && content.nodeType
              ? content
              : document.createTextNode(String(content));
          if (c.open && o.onOpen) {
            var ob = button('hw-cell-open', null, k + '-open-' + r.id, function () {
              o.onOpen(r);
            });
            ob.appendChild(node);
            td.appendChild(ob);
          } else td.appendChild(node);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    tbl.appendChild(tbody);
    // Rows under the body (totals): [{ label, value (a node or a text), total }]; the value in the last column.
    if (o.foot && o.foot.length) {
      var tfoot = el('tfoot');
      o.foot.forEach(function (f) {
        var tr = el('tr', 'hw-tr hw-tr--foot');
        if (f.total) tr.setAttribute('data-total', 'true');
        var th = el('th', 'hw-td');
        th.setAttribute('scope', 'row');
        th.setAttribute('colspan', String(cols.length - 1 + (o.select ? 1 : 0)));
        th.textContent = f.label;
        tr.appendChild(th);
        var last = cols[cols.length - 1] || {};
        var td = el('td', 'hw-td');
        td.setAttribute('data-label', f.label);
        if (last.align === 'end') td.setAttribute('data-align', 'end');
        var v = f.value;
        td.appendChild(v && typeof v === 'object' && v.nodeType ? v : document.createTextNode(String(v)));
        tr.appendChild(td);
        tfoot.appendChild(tr);
      });
      tbl.appendChild(tfoot);
    }
    scroll.appendChild(tbl);
    wrap.appendChild(scroll);

    if (!o.loading && !shown.length) {
      var empty = el('div', 'hw-table-empty');
      empty.setAttribute('role', 'status');
      var e = o.empty || {};
      empty.appendChild(el('strong', null, e.title || T.emptyTitle));
      empty.appendChild(el('p', null, e.body || T.emptyBody));
      if (e.action) empty.appendChild(e.action);
      wrap.appendChild(empty);
      wrap.setAttribute('data-empty', 'true');
    }
    if (o.loading) {
      var load = el('p', 'hw-sr', T.loading);
      load.setAttribute('role', 'status');
      wrap.appendChild(load);
    }

    if (o.pageSize && shown.length > size) {
      var pager = el('nav', 'hw-pager');
      pager.setAttribute('aria-label', T.pages);
      var from = page * size + 1;
      var to = Math.min(shown.length, from + size - 1);
      pager.appendChild(
        el('span', 'hw-pager-info', fill(T.showing, { from: num(from), to: num(to), total: num(shown.length) }))
      );
      var go = function (n) {
        return function () {
          update(function (t) {
            t.page = n;
          });
        };
      };
      var prev = button('hw-pager-step', T.prev, k + '-prev', go(page - 1));
      if (page === 0) prev.disabled = true;
      pager.appendChild(prev);
      for (var pi = 0; pi < pages; pi++) {
        var pb = button('hw-pager-n', num(pi + 1), k + '-page-' + (pi + 1), go(pi));
        pb.setAttribute('aria-label', fill(T.page, { n: num(pi + 1) }));
        if (pi === page) pb.setAttribute('aria-current', 'page');
        pager.appendChild(pb);
      }
      var nxt = button('hw-pager-step', T.next, k + '-next', go(page + 1));
      if (page >= pages - 1) nxt.disabled = true;
      pager.appendChild(nxt);
      wrap.appendChild(pager);
    }
    return wrap;
  }

  /* ---------- the structure (the looks are the identity's) ---------- */

  var CSS = [
    // The app's frame: the side column and the column with the top bar and the main area.
    '.wa-app { --wa-pad: var(--space-3); --wa-item: var(--space-2); --wa-main: var(--space-5); --wa-top: var(--space-4); --wa-gap: var(--space-4); display: grid; grid-template-columns: 13rem minmax(0, 1fr); min-block-size: 40rem; color: var(--color-on-surface); background: var(--color-background); }',
    '.wa-app[data-density="compact"] { --wa-pad: var(--space-2); --wa-item: var(--space-1); --wa-main: var(--space-3); --wa-top: var(--space-3); --wa-gap: var(--space-3); font-size: 0.94em; }',
    '.wa-app[data-sidebar="rail"], .wa-app[data-folded="true"] { grid-template-columns: 4.25rem minmax(0, 1fr); }',
    '.wa-app[data-sidebar="top"] { grid-template-columns: minmax(0, 1fr); }',
    // (The layer is every scene's: only the kit's own overlays are reset.)
    ':where(.wa-app, .wa-scrim, .wa-toasts, .wa-tour) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.wa-app, .wa-scrim, .wa-toasts, .wa-tour) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    '.wa-side { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--wa-gap); padding: var(--wa-pad); min-inline-size: 0; background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.wa-side-head { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.wa-brand { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; padding: var(--space-2); font-family: var(--font-heading); font-weight: 700; }',
    '.wa-brand-name { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.wa-mark { flex: none; display: grid; place-items: center; inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); color: var(--color-on-primary); background: var(--color-primary); font-size: var(--sc-small, 0.875rem); }',
    '.wa-group { display: grid; gap: 2px; }',
    '.wa-group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-2); margin-block-end: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); font-weight: 700; }',
    '.wa-nav-item { position: relative; display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--wa-item); padding-inline: var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); transition: background-color 0.15s, color 0.15s; }',
    '.wa-nav-item:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.wa-nav-item:is([aria-current="page"], [aria-pressed="true"]) { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.wa-nav-label { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.wa-nav-badge { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.wa-swatch { flex: none; inline-size: 0.7rem; block-size: 0.7rem; margin-inline: 0.3rem; border-radius: 3px; background: var(--color-primary); }',
    '[data-color="secondary"] > .wa-swatch { background: var(--color-secondary); }',
    '[data-color="success"] > .wa-swatch { background: var(--color-success); }',
    '[data-color="warning"] > .wa-swatch { background: var(--color-warning); }',
    '.wa-side-foot { display: grid; gap: var(--space-2); }',
    '.wa-mini { display: inline-grid; place-items: center; inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); color: var(--color-muted-text); }',
    '.wa-mini:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    // The rail (and the folded side column): icons only; the name in a tip on hover and on keyboard focus.
    ':is(.wa-app[data-sidebar="rail"], .wa-app[data-folded="true"]) .wa-side .wa-nav-item { justify-content: center; }',
    ':is(.wa-app[data-sidebar="rail"], .wa-app[data-folded="true"]) .wa-side :is(.wa-brand-name, .wa-group-head, .wa-nav-badge, .wa-side-foot) { display: none; }',
    ':is(.wa-app[data-sidebar="rail"], .wa-app[data-folded="true"]) .wa-side-head { flex-direction: column; }',
    ':is(.wa-app[data-sidebar="rail"], .wa-app[data-folded="true"]) .wa-side .wa-nav-label { position: absolute; z-index: 8; inset-block-start: 50%; inset-inline-start: calc(100% + var(--space-2)); translate: 0 -50%; inline-size: max-content; max-inline-size: 12rem; padding-block: var(--space-1); padding-inline: var(--space-2); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-sm); font-weight: 600; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity 0.12s; }',
    ':is(.wa-app[data-sidebar="rail"], .wa-app[data-folded="true"]) .wa-side .wa-nav-item:is(:hover, :focus-visible) .wa-nav-label { opacity: 1; visibility: visible; }',
    // The column: the top bar and the main area.
    '.wa-col { display: grid; grid-template-rows: auto minmax(0, 1fr); min-inline-size: 0; }',
    '.wa-top { position: relative; z-index: 5; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding-block: var(--wa-top) 0; padding-inline: var(--wa-main); }',
    '.wa-app[data-sidebar="top"] .wa-top .wa-brand { flex: none; padding-inline: 0; }',
    '.wa-topnav { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); }',
    '.wa-topnav .wa-nav-item { inline-size: auto; padding-inline: var(--space-3); }',
    '.wa-top-lead { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; }',
    '.wa-top-title { font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.wa-find { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; max-inline-size: 26rem; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small, 0.875rem); transition: border-color 0.15s; }',
    '.wa-find:hover { border-color: var(--color-primary); }',
    '.wa-find-text { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.wa-find--field input { flex: 1; min-inline-size: 0; background: none; border: 0; outline: none; color: var(--color-on-surface); }',
    '.wa-find--field:focus-within { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.wa-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-family: var(--font-numerals); font-size: var(--sc-small, 0.875rem); white-space: nowrap; }',
    '.wa-crumbs ol { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small, 0.875rem); }',
    '.wa-crumbs li { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); }',
    '.wa-crumbs li + li::before { content: "/"; color: var(--color-muted-text); }',
    '.wa-crumbs [aria-current="page"] { color: var(--color-on-surface); font-weight: 700; }',
    '.wa-crumb { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.wa-tools { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.wa-icon-key { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.15s, color 0.15s; }',
    '.wa-icon-key:hover, .wa-icon-key[aria-expanded="true"], .wa-icon-key[aria-current="page"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.wa-fold { inline-size: 2rem; block-size: 2rem; border-color: transparent; }',
    '.wa-menu { display: none; }',
    '.wa-app[data-sidebar="collapsible"] .wa-menu { display: inline-grid; }',
    '.wa-badge { position: absolute; inset-block-start: -5px; inset-inline-end: -5px; min-inline-size: 1.2rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); border: 2px solid var(--color-background); font-size: 0.7rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    '.wa-link { color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.wa-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small, 0.875rem); line-height: 1.3; }',
    '.wa-btn:hover:not(:disabled) { background: var(--color-surface); }',
    '.wa-btn:disabled { color: var(--color-muted-text); cursor: default; }',
    '.wa-btn[data-tone="primary"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.wa-btn[data-tone="danger"] { color: var(--color-on-primary); background: var(--color-danger); border-color: var(--color-danger); }',
    // The save state.
    '.wa-save { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.wa-save-status { display: inline-flex; align-items: center; gap: var(--space-1); white-space: nowrap; }',
    '.wa-save[data-state="saved"] .hw-icon { color: var(--color-success); }',
    '.wa-dot { inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-warning); }',
    '.wa-spin { inline-size: 0.9rem; block-size: 0.9rem; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: wa-spin 0.8s linear infinite; }',
    '@keyframes wa-spin { to { transform: rotate(360deg); } }',
    // The notifications panel.
    '.wa-bell-wrap { display: inline-flex; }',
    '.wa-pop { position: absolute; z-index: 6; inset-block-start: calc(100% + var(--space-2)); inset-inline-end: 0; display: grid; gap: var(--space-1); inline-size: min(20rem, 90cqi); padding: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small, 0.875rem); }',
    '.wa-pop-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.wa-pop-head .wa-link { text-decoration: none; }',
    '.wa-notes { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.wa-note { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); }',
    '.wa-note:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.wa-note-text { display: grid; flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.wa-note-text small { color: var(--color-muted-text); }',
    '.wa-unread { flex: none; align-self: start; inline-size: 0.55rem; block-size: 0.55rem; margin-block-start: 0.5em; border-radius: 50%; background: var(--color-primary); }',
    '.wa-note[data-unread="false"] .wa-unread { background: transparent; }',
    '.wa-notes-none { padding: var(--space-3); color: var(--color-muted-text); }',
    // The main area and the offline banner.
    '.wa-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--wa-gap); padding-block: var(--wa-top) var(--space-5); padding-inline: var(--wa-main); min-inline-size: 0; }',
    '.wa-offline { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-surface); border: 1px solid var(--color-warning); border-inline-start-width: 4px; border-radius: var(--radius-md); font-size: var(--sc-small, 0.875rem); }',
    '.wa-offline > span { flex: 1 1 14rem; min-inline-size: 0; }',
    '.wa-offline > .hw-icon { color: var(--color-warning); }',
    // Overlays (in the layer): the scrim, dialogs, the palette, the drawer, the messages.
    '.wa-scrim { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950, #000) 45%, transparent); }',
    '.wa-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.wa-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(30rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.wa-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.wa-modal-title { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3, 1.25rem); line-height: 1.3; }',
    '.wa-modal-body { display: grid; gap: var(--space-3); }',
    '.wa-modal-body p { margin: 0; }',
    '.wa-modal-keys { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); }',
    '.wa-keys { display: grid; gap: var(--space-2); margin: 0; font-size: var(--sc-small, 0.875rem); }',
    '.wa-keys-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.wa-keys dt { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.wa-keys dd { order: -1; margin: 0; }',
    '.wa-plus { color: var(--color-muted-text); }',
    '.wa-palette-wrap { display: grid; justify-items: center; align-content: start; padding: var(--space-5) var(--space-3); }',
    '.wa-palette { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(34rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.wa-palette-q { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); color: var(--color-muted-text); }',
    '.wa-palette-q input { flex: 1; min-inline-size: 0; background: none; border: 0; outline: none; font-size: var(--sc-body, 1rem); color: var(--color-on-surface); }',
    // The field's focus is the line under it (the page's focus ring would box the field inside the dialog).
    '.wa-palette-q input:focus-visible { outline: none; }',
    '.wa-palette-q:focus-within { box-shadow: inset 0 -2px 0 var(--color-focus-ring); }',
    '.wa-palette-list { display: grid; align-content: start; gap: 2px; padding: var(--space-2); overflow-y: auto; font-size: var(--sc-small, 0.875rem); }',
    '.wa-palette-group { padding: var(--space-2) var(--space-2) var(--space-1); color: var(--color-muted-text); font-size: smaller; font-weight: 700; }',
    '.wa-palette-none { margin: 0; padding: var(--space-3); color: var(--color-muted-text); }',
    '.wa-option { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); border-radius: var(--radius-md); cursor: pointer; }',
    '.wa-option-label { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.wa-option[aria-selected="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.wa-option[aria-selected="true"] .wa-kbd { border-color: currentColor; }',
    '.wa-palette-foot { padding: var(--space-2) var(--space-4); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.wa-drawer { --wa-item: var(--space-2); --wa-gap: var(--space-4); position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); inline-size: min(17rem, 85%); padding: var(--space-3); overflow-y: auto; color: var(--color-on-surface); background: var(--color-surface); box-shadow: var(--shadow-lg); }',
    '.wa-drawer[data-density="compact"] { --wa-item: var(--space-1); --wa-gap: var(--space-3); font-size: 0.94em; }',
    '.wa-toasts { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.wa-toast { pointer-events: auto; flex-wrap: wrap; gap: var(--space-2) var(--space-3); max-inline-size: 100%; }',
    '.wa-toast button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    // The tour: the page dimmed except a hole around the step's target, and the step's card.
    '.wa-tour { position: absolute; inset: 0; overflow: hidden; }',
    '.wa-tour-hole { position: absolute; border-radius: var(--radius-md); box-shadow: 0 0 0 200vmax rgb(0 0 0 / 0.55); outline: 3px solid var(--color-focus-ring); transition: inset 0.2s, inline-size 0.2s, block-size 0.2s; }',
    '.wa-tour[data-alone="true"] .wa-tour-hole { inset: 50% auto auto 50%; inline-size: 0; block-size: 0; outline: 0; }',
    '.wa-tour-card { position: absolute; inset-block-start: var(--space-5); inset-inline-start: var(--space-4); display: grid; gap: var(--space-2); inline-size: min(20rem, calc(100% - 2 * var(--space-3))); padding: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.wa-tour-step { color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.wa-tour-title { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3, 1.25rem); line-height: 1.3; }',
    '.wa-tour-body { margin: 0; }',
    '.wa-tour-keys { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.wa-tour-nav { display: flex; gap: var(--space-2); }',
    // The onboarding checklist.
    '.wa-check { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.wa-check-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.wa-check-head > div { display: grid; gap: 2px; }',
    '.wa-check-title { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3, 1.25rem); line-height: 1.3; }',
    '.wa-check-head small { color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.wa-meter { display: block; block-size: 0.45em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.wa-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.3s ease-out; }',
    '.wa-meter[data-full="true"] > span { background: var(--color-success); }',
    '.wa-check-list { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small, 0.875rem); }',
    '.wa-check-list li { display: flex; align-items: center; gap: var(--space-2); }',
    '.wa-check-list li[data-done="true"] > span:not(.wa-check-mark) { color: var(--color-muted-text); text-decoration: line-through; }',
    '.wa-check-mark { display: inline-grid; place-items: center; flex: none; inline-size: 1.2em; block-size: 1.2em; border: 1.5px solid var(--color-control-border); border-radius: 50%; color: var(--color-on-primary); }',
    'li[data-done="true"] > .wa-check-mark { background: var(--color-success); border-color: var(--color-success); }',
    '.wa-check-mark .hw-icon { inline-size: 0.8em; block-size: 0.8em; }',
    '.wa-check-go { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    // Data tables: the structure (the identity's data tables template draws the look).
    '.hw-table-wrap { container-type: inline-size; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); min-inline-size: 0; }',
    '.hw-table-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.hw-table-chips { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.hw-table-chip { padding-block: 2px; padding-inline: var(--space-3); color: var(--color-on-surface); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small, 0.875rem); }',
    '.hw-table-chip:hover { border-color: var(--color-primary); }',
    '.hw-table-chip[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.hw-table-search { display: flex; flex: 0 1 16rem; min-inline-size: 0; }',
    '.hw-table-search input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small, 0.875rem); }',
    '.hw-table-bar { margin: 0; }',
    '.hw-table-count { margin-inline-end: auto; }',
    '.hw-table-action { cursor: pointer; }',
    '.hw-table-scroll { min-inline-size: 0; overflow: auto; border-radius: var(--radius-md); }',
    ':where(.hw-table-scroll) .hw-th { position: sticky; inset-block-start: 0; z-index: 2; background: var(--color-background); }',
    '.hw-th[data-align="end"], .hw-td[data-align="end"] { text-align: end; font-variant-numeric: tabular-nums; }',
    '.hw-th--check, .hw-td--check { inline-size: 2.5rem; }',
    '.hw-table-check { inline-size: 1.05rem; block-size: 1.05rem; margin: 0; accent-color: var(--color-primary); }',
    '.hw-th-sort { display: inline-flex; align-items: center; gap: var(--space-1); padding: 0; color: inherit; background: none; border: 0; font: inherit; cursor: pointer; }',
    '.hw-th[data-align="end"] .hw-th-sort { flex-direction: row-reverse; }',
    '.hw-sort-mark { color: var(--color-muted-text); font-size: 0.85em; }',
    '.hw-th[aria-sort="ascending"] .hw-sort-mark, .hw-th[aria-sort="descending"] .hw-sort-mark { color: var(--color-accent-text); }',
    '.hw-cell-open { padding: 0; color: var(--color-on-surface); background: none; border: 0; font: inherit; font-weight: 600; text-align: start; cursor: pointer; text-decoration: underline; text-decoration-color: var(--color-border); text-underline-offset: 3px; }',
    '.hw-cell-open:hover { color: var(--color-accent-text); }',
    '.hw-skel { display: block; inline-size: 70%; block-size: 0.75em; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); animation: wa-pulse 1.2s ease-in-out infinite; }',
    '@keyframes wa-pulse { 50% { opacity: 0.45; } }',
    '.hw-tr-group > .hw-th { padding-block-start: var(--space-4); color: var(--color-on-surface); }',
    // Totals under a table: tight rows without lines, the total under a strong line, larger.
    '.hw-tr--foot > .hw-td { padding-block: var(--space-1); border-block: 0; background: none; }',
    '.hw-tr--foot:first-child > .hw-td { padding-block-start: var(--space-2); }',
    '.hw-tr--foot > th.hw-td { font-weight: 400; text-align: start; }',
    '.hw-tr--foot[data-total="true"] > .hw-td { padding-block-start: var(--space-2); border-block-start: 2px solid var(--color-on-surface); font-size: var(--sc-body, 1rem); font-weight: 800; }',
    '.hw-pager-info { margin-inline-end: auto; color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.wa-app[data-density="compact"] :is(.hw-td, .hw-th) { padding-block: var(--space-1); }',
    // A narrow table: the rows become cards (phone: cards), or the table scrolls in its own box.
    '@container (max-width: 34rem) {',
    '  .hw-table-wrap[data-phone="cards"] .hw-table, .hw-table-wrap[data-phone="cards"] .hw-table > tbody { display: grid; gap: var(--space-2); background: transparent; border: 0; }',
    '  .hw-table-wrap[data-phone="cards"] .hw-table > thead { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }',
    '  .hw-table-wrap[data-phone="cards"] .hw-tr { display: grid; grid-template-columns: minmax(0, 1fr); padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '  .hw-table-wrap[data-phone="cards"] .hw-tr[aria-selected="true"] { border-color: var(--color-primary); }',
    '  .hw-table-wrap[data-phone="cards"] .hw-td { display: grid; grid-template-columns: minmax(0, 7rem) minmax(0, 1fr); gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); text-align: start; background: transparent; border: 0; border-radius: 0; }',
    '  .hw-table-wrap[data-phone="cards"] .hw-td::before { content: attr(data-label); color: var(--color-muted-text); font-weight: 600; }',
    '  .hw-table-wrap[data-phone="cards"] .hw-td--check { grid-template-columns: minmax(0, 1fr); }',
    '  .hw-table-wrap[data-phone="cards"] .hw-td--check::before { content: none; }',
    '  .hw-table-wrap[data-phone="cards"] .hw-table-scroll { overflow: visible; }',
    '  .hw-table-tools { align-items: stretch; }',
    '  .hw-table-search { flex: 1 1 100%; }',
    '  .hw-pager { justify-content: center; }',
    '  .hw-pager-info { flex: 1 1 100%; margin: 0; text-align: center; }',
    '}',
    // A narrow app: the side column (or the top navigation) goes into the drawer behind the menu key.
    '@container (max-width: 34rem) {',
    '  .wa-app, .wa-app[data-sidebar="rail"], .wa-app[data-folded="true"] { grid-template-columns: minmax(0, 1fr); }',
    '  .wa-app > .wa-side, .wa-topnav { display: none; }',
    '  .wa-menu { display: inline-grid; }',
    '  .wa-top { padding-block-start: var(--space-3); padding-inline: var(--space-3); }',
    '  .wa-main { padding-block: var(--wa-gap) var(--space-3); padding-inline: var(--space-3); }',
    '  .wa-find .wa-kbd { display: none; }',
    // The save state keeps its mark (and the Save key); its words are read, not shown.
    '  .wa-save-status > span:last-child:not(.wa-spin) { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '  .wa-find, .wa-top-lead { flex-basis: 7rem; }',
    '  .wa-modal { padding: var(--space-4); }',
    '}',
    '@media (prefers-reduced-motion: reduce) { .wa-spin, .hw-skel { animation: none !important; } .wa-tour-hole { transition: none !important; } }'
  ].join('\n');

  H.webApp = {
    make: make,
    table: table,
    css: CSS,
    text: TEXT,
    SHELL_DEFAULT: JSON.parse(JSON.stringify(SHELL_DEFAULT)),
    TABLE_DEFAULT: JSON.parse(JSON.stringify(TABLE_DEFAULT))
  };
})(typeof self !== 'undefined' ? self : this);
