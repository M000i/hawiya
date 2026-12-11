/*
 * Browser storage of the user's work (task 2.5, R-031). Browser: window.Hawiya.storage. Node: require (tests).
 *
 *   var s = storage.create(store, { check, resolve, now [, project] })
 *     store    localStorage-like object (getItem/setItem/removeItem/key/length), or null when the browser
 *              refuses storage; every call is guarded, a throwing store never breaks the page
 *     check    identity => boolean        (validate.check('identity', x).valid)
 *     resolve  choices => identity        (resolve.resolve; throws when the library cannot build them)
 *     now      () => milliseconds         (Date.now)
 *     project  the project id (16 lowercase hex digits): from the save server's link (task 3.0b, CHG-1 / R-101), or
 *              one of this browser's projects (projects.js, phase 6 batch 2): the draft is then kept per project
 *              ("hawiya.draft.<id>"), while the saved identities stay one list for every project. Without it the one
 *              general draft, as before (this browser's first project). A page for a project never reads, replaces or
 *              deletes the general draft or another project's.
 *
 *   s.available()            can we write right now?
 *   s.readDraft()            { status: 'none' | 'ok' | 'unreadable', choices? }
 *   s.writeDraft(identity [, openedId, openedAt, typeChosen])   { ok, reason? }   reason: 'unavailable' | 'full'
 *   s.removeDraft()          deletes this project's draft (projects.js, after the user confirms deleting the project);
 *                            true when it is gone. The general draft is never removed this way.
 *   s.list()                 [{ id, name, updatedAt, schemaVersion, status: 'ok' | 'older' | 'newer' | 'damaged' }]
 *   s.save(identity, id?, since?)  { ok, id, created, updatedAt, conflict?, reason? }   updates entry `id` when it is
 *                            a current, readable one AND was last changed at `since` (its updatedAt when this page
 *                            opened or saved it); if it changed since (another project or tab, task 3.0b), or `since`
 *                            is unknown, the identity is saved as a new entry beside it instead (conflict: true)
 *   s.open(id)               { ok, choices, updatedAt } or { ok: false, reason: 'gone' | 'older' | 'newer' | 'damaged' | 'missing' }
 *
 * The project type (owner's request, 2026-11-30): an identity always names one (web-app when nobody chose), so the
 * draft and each saved entry also say whether the user chose it (typeChosen: true). Without that mark, as in
 * everything stored before, the choices come back with no type: the page shows it as not chosen yet.
 *
 * Nothing the user saved is ever deleted or overwritten by accident:
 * - Anything read back is checked (identity checker, then rebuilt from its choices with the current library)
 *   before it is used; the stored values themselves are never used directly.
 * - Something stored before an element was added (an add-on such as status) still opens: the rebuild gives that
 *   element its default template, and the choices handed back name it and list it as filled automatically, as the
 *   rebuilt identity does (resolve.js, DEFAULTS). Nothing is upgraded in storage until the user saves again.
 *   Motion: such an identity has only its level (extensions.motion); it reopens with "motion-<level>" (a saved
 *   "strong" as motion-strong, never the default), and the choices no longer carry the level separately.
 *   Locale: such an identity's numbers and dates follow its direction (numerals and calendar, no currency, phone or
 *   address); the locale stays out of its choices, so it reopens with the same numerals and calendar and gains
 *   nothing, until the user chooses a locale (resolve.js, Locale).
 *   Account screens: such an identity has no extensions.account; the element stays out of its choices, so it reopens
 *   with the default, filled automatically, and gains nothing, until the user chooses account screens.
 *   Charts (chart colors, chart and number style, number cards): the same, each on its own: an identity without
 *   extensions.chart.colors, extensions.chart.style or extensions.components.kpi keeps that element out of its
 *   choices, and gains nothing until the user chooses it.
 *   Websites (header and menu, footer, site extras; add-ons batch 5): the same, each on its own: an identity without
 *   extensions.components.header, extensions.components.footer or extensions.site.extras keeps that element out of
 *   its choices, and gains nothing until the user chooses it. The first screen and the ready sections (part B): the
 *   same, for an identity without extensions.site.hero or extensions.site.sections; and the store and payment (part C)
 *   for one without extensions.site.commerce.
 *   Mobile apps (the app shell, the app icon; add-ons batch 6): the same, each on its own, for an identity without
 *   extensions.app.shell or extensions.app.icon; and the core app screens (part B) for one without
 *   extensions.app.flows.
 *   Web apps (the web app shell, data tables; add-ons batch 7): the same, each on its own, for an identity without
 *   extensions.webApp.shell or extensions.components.table.
 *   Desktop apps (the desktop app shell; add-ons batch 7, part B1): the same, for an identity without
 *   extensions.desktopApp.shell.
 *   Browser extensions (the extension's look and pages; add-ons batch 8): the same, each on its own, for an identity
 *   without extensions.browserExt.shell or extensions.browserExt.pages.
 * - Entries in another format version, or damaged, stay in the list exactly as they were and cannot be opened.
 * - A list or draft that cannot be read at all is copied to a backup key before anything new is written there.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.storage = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = 1; // identity schemaVersion this page reads and writes
  var DRAFT = 'hawiya.draft';
  var SAVED = 'hawiya.saved';
  var BACKUP = '.unreadable-';
  var ID = /^[a-z0-9]{1,40}$/;
  var PROJECT = /^([0-9a-f]{16}|unknown)$/; // "unknown": from the save server, but the link has no valid id

  function hasOwn(o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  }
  function isObj(x) {
    return !!x && typeof x === 'object' && !Array.isArray(x);
  }

  /* The choices an identity was built from (what the page edits); never its computed values. */
  function choicesOf(identity) {
    var c = {
      name: identity.name,
      selections: {},
      project: { type: identity.project.type, contrast: identity.project.contrast }
    };
    Object.keys(identity.selections).forEach(function (e) {
      var s = identity.selections[e];
      c.selections[e] = { template: s.template };
      if (s.overrides) {
        c.selections[e].overrides = {};
        Object.keys(s.overrides).forEach(function (k) {
          c.selections[e].overrides[k] = s.overrides[k];
        });
      }
    });
    // Made before the motion element: its level is all it has (rebuilt as "motion-<level>", resolve.js).
    if (!hasOwn(identity.selections, 'motion')) c.motion = identity.extensions.motion;
    // Its numbers and dates still follow the direction (made before the locale element, or rebuilt from such an
    // identity, which names the locale but has none of its new parts): the locale stays out of the choices, so the
    // rebuild keeps them and adds nothing (resolve.js, Locale).
    if (olderLocale(identity)) delete c.selections.locale;
    // No account screens of its own (made before the element, or rebuilt from such an identity): left out the same way.
    if (olderAccount(identity)) delete c.selections.account;
    // The charts elements (add-ons batch 4): each one the identity has nothing of, left out the same way.
    CHARTS.forEach(function (e) {
      if (olderChart(identity, e)) delete c.selections[e];
    });
    // The website elements (add-ons batch 5): each one the identity has nothing of, left out the same way.
    SITE.forEach(function (e) {
      if (olderSite(identity, e)) delete c.selections[e];
    });
    // The mobile app elements (add-ons batch 6): the same.
    APP.forEach(function (e) {
      if (olderApp(identity, e)) delete c.selections[e];
    });
    // The web app elements (add-ons batch 7): the same.
    WEB.forEach(function (e) {
      if (olderWeb(identity, e)) delete c.selections[e];
    });
    // The desktop app shell (part B1): the same.
    if (olderDesk(identity)) delete c.selections['desktop-shell'];
    // The browser extension elements (add-ons batch 8): the same, each on its own.
    EXT.forEach(function (e) {
      if (olderExt(identity, e)) delete c.selections[e];
    });
    if (identity.extensions.layout) c.layout = identity.extensions.layout;
    if (identity.extensions.interfaceFlow) c.interfaceFlow = identity.extensions.interfaceFlow;
    if (identity.extensions.details) c.details = identity.extensions.details;
    if (identity.extensions.blueprint) c.blueprint = identity.extensions.blueprint;
    c.autoFilled = identity.autoFilled.slice();
    c.leaveToAI = identity.leaveToAI.slice();
    return c;
  }

  // An identity whose numbers and dates follow the direction: no currency, phone or address of a chosen locale.
  function olderLocale(identity) {
    var ext = identity.extensions || {};
    return !hasOwn(ext, 'currency') && !hasOwn(ext, 'phone') && !hasOwn(ext, 'address');
  }

  // An identity without account screens of its own (no extensions.account).
  function olderAccount(identity) {
    return !hasOwn(identity.extensions || {}, 'account');
  }

  // The charts elements and what an identity that chose them carries (add-ons batch 4).
  var CHARTS = ['chart-colors', 'charts', 'kpi'];
  function olderChart(identity, element) {
    var ext = identity.extensions || {};
    if (element === 'kpi') return !(isObj(ext.components) && hasOwn(ext.components, 'kpi'));
    var chart = isObj(ext.chart) ? ext.chart : {};
    return !hasOwn(chart, element === 'charts' ? 'style' : 'colors');
  }

  // The website elements and what an identity that chose them carries (add-ons batch 5).
  var SITE = ['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'];
  // The parts each website element that is a setting writes in extensions.site.
  var SITE_PART = { 'site-extras': 'extras', hero: 'hero', sections: 'sections', commerce: 'commerce' };
  function olderSite(identity, element) {
    var ext = identity.extensions || {};
    if (SITE_PART[element]) return !(isObj(ext.site) && hasOwn(ext.site, SITE_PART[element]));
    return !(isObj(ext.components) && hasOwn(ext.components, element));
  }

  // The mobile app elements and the part each writes in extensions.app (add-ons batch 6).
  var APP = ['mobile-shell', 'app-icon', 'app-flows'];
  var APP_PART = { 'mobile-shell': 'shell', 'app-icon': 'icon', 'app-flows': 'flows' };
  function olderApp(identity, element) {
    var ext = identity.extensions || {};
    return !(isObj(ext.app) && hasOwn(ext.app, APP_PART[element]));
  }

  // The web app elements and what an identity that chose them carries (add-ons batch 7): the shell's parts in
  // extensions.webApp, the data tables template in extensions.components.
  var WEB = ['web-shell', 'data-table'];
  function olderWeb(identity, element) {
    var ext = identity.extensions || {};
    if (element === 'data-table') return !(isObj(ext.components) && hasOwn(ext.components, 'table'));
    return !(isObj(ext.webApp) && hasOwn(ext.webApp, 'shell'));
  }
  // The desktop app shell (part B1): an identity that chose it carries its parts in extensions.desktopApp.
  function olderDesk(identity) {
    var ext = identity.extensions || {};
    return !(isObj(ext.desktopApp) && hasOwn(ext.desktopApp, 'shell'));
  }
  // The browser extension elements (add-ons batch 8): an identity that chose one carries its parts in
  // extensions.browserExt (shell: the look, pages: the pages).
  var EXT = ['ext-shell', 'ext-pages'];
  var EXT_PART = { 'ext-shell': 'shell', 'ext-pages': 'pages' };
  function olderExt(identity, element) {
    var ext = identity.extensions || {};
    return !(isObj(ext.browserExt) && hasOwn(ext.browserExt, EXT_PART[element]));
  }

  /* The elements the rebuild filled with their default (stored before they existed): named in the choices too, and
     the autoFilled list taken from the rebuilt identity, which lists them. The locale of an older identity is the
     exception, and so are the account screens of an identity without them: they stay out of the choices (see
     choicesOf), listed as filled automatically all the same. */
  function withDefaults(choices, built) {
    if (!isObj(built) || !isObj(built.selections)) return choices;
    Object.keys(built.selections).forEach(function (e) {
      if (e === 'locale' && olderLocale(built)) return;
      if (e === 'account' && olderAccount(built)) return;
      if (CHARTS.indexOf(e) !== -1 && olderChart(built, e)) return;
      if (SITE.indexOf(e) !== -1 && olderSite(built, e)) return;
      if (APP.indexOf(e) !== -1 && olderApp(built, e)) return;
      if (WEB.indexOf(e) !== -1 && olderWeb(built, e)) return;
      if (e === 'desktop-shell' && olderDesk(built)) return;
      if (EXT.indexOf(e) !== -1 && olderExt(built, e)) return;
      if (!hasOwn(choices.selections, e)) choices.selections[e] = { template: built.selections[e].template };
    });
    if (Array.isArray(built.autoFilled)) choices.autoFilled = built.autoFilled.slice();
    // The old motion level now lives in its template (the same level): the choices carry it once.
    if (hasOwn(choices.selections, 'motion')) delete choices.motion;
    return choices;
  }

  // The type stays only where the user chose it (see the note on the project type above).
  function typeAsChosen(choices, chosen) {
    if (chosen !== true && choices.project) delete choices.project.type;
    return choices;
  }

  // Label of an entry that cannot be opened: no control or direction characters, at most 80 characters.
  function cleanLabel(name) {
    if (typeof name !== 'string') return '';
    var s = name.replace(
      /[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069\ufeff]/g,
      ''
    );
    return Array.from(s)
      .filter(function (ch) {
        return !/^[\ud800-\udfff]$/.test(ch);
      })
      .slice(0, 80)
      .join('');
  }

  function create(store, deps) {
    var check = deps.check;
    var resolve = deps.resolve;
    var now = deps.now;
    var DRAFT_KEY = typeof deps.project === 'string' && PROJECT.test(deps.project) ? DRAFT + '.' + deps.project : DRAFT;

    function get(key) {
      try {
        return store ? store.getItem(key) : null;
      } catch (e) {
        return null;
      }
    }
    // A read that fails is not "nothing stored": writes that would replace what is there are refused.
    function read(key) {
      if (!store) return { ok: false };
      try {
        return { ok: true, value: store.getItem(key) };
      } catch (e) {
        return { ok: false };
      }
    }
    function set(key, value) {
      if (!store) return 'unavailable';
      try {
        store.setItem(key, value);
        return null;
      } catch (e) {
        return e && (e.name === 'QuotaExceededError' || e.code === 22) ? 'full' : 'unavailable';
      }
    }
    function parse(text) {
      try {
        return JSON.parse(text);
      } catch (e) {
        return undefined;
      }
    }

    /* Keep an unreadable value before replacing it. Fails closed: no backup, no replacement. */
    function keepUnreadable(key, raw) {
      if (raw === null) return null;
      var name = key + BACKUP + now();
      for (var i = 0; get(name) !== null; i++) name = key + BACKUP + now() + '-' + i;
      return set(name, raw);
    }

    /* identity (as stored) → choices rebuilt with the current library, or the reason it cannot be used. */
    function usable(identity) {
      if (!isObj(identity) || !hasOwn(identity, 'schemaVersion')) return { reason: 'damaged' };
      if (identity.schemaVersion !== VERSION) {
        if (typeof identity.schemaVersion !== 'number') return { reason: 'damaged' };
        return { reason: identity.schemaVersion < VERSION ? 'older' : 'newer' };
      }
      if (!check(identity)) return { reason: 'damaged' };
      var choices = choicesOf(identity);
      var built;
      try {
        built = resolve(choices);
      } catch (e) {
        return { reason: 'missing' };
      }
      return { choices: withDefaults(choices, built) };
    }

    /* ---------- draft ---------- */

    function readDraft() {
      var raw = get(DRAFT_KEY);
      if (raw === null) return { status: 'none' };
      var d = parse(raw);
      var u = isObj(d) && d.format === 1 ? usable(d.identity) : { reason: 'damaged' };
      if (!u.choices) return { status: 'unreadable', reason: u.reason };
      var out = { status: 'ok', choices: typeAsChosen(u.choices, d.typeChosen) };
      // The saved entry the draft was opened from (and when that entry was last changed), so Save keeps updating
      // it after a reload, and never over a newer version saved elsewhere.
      if (typeof d.openedId === 'string' && ID.test(d.openedId)) {
        out.openedId = d.openedId;
        if (isTime(d.openedAt)) out.openedAt = d.openedAt;
      }
      return out;
    }

    function isTime(t) {
      return typeof t === 'number' && isFinite(t);
    }

    function writeDraft(identity, openedId, openedAt, typeChosen) {
      var r = read(DRAFT_KEY);
      if (!r.ok) return { ok: false, reason: 'unavailable' };
      if (r.value !== null && readDraft().status !== 'ok') {
        var kept = keepUnreadable(DRAFT_KEY, r.value);
        if (kept) return { ok: false, reason: kept };
      }
      var d = { format: 1, savedAt: now(), identity: identity };
      if (typeChosen === true) d.typeChosen = true;
      if (typeof openedId === 'string' && ID.test(openedId)) {
        d.openedId = openedId;
        if (isTime(openedAt)) d.openedAt = openedAt;
      }
      var err = set(DRAFT_KEY, JSON.stringify(d));
      return err ? { ok: false, reason: err } : { ok: true };
    }

    /* ---------- saved identities ---------- */

    // The container as stored: { format: 1, items: [...] }. Items are kept as raw objects so that an entry
    // this page cannot read is written back unchanged.
    function readList() {
      var r = read(SAVED);
      if (!r.ok) return { items: [], raw: null, readable: false, failed: true };
      var raw = r.value;
      if (raw === null) return { items: [], raw: null, readable: true };
      var d = parse(raw);
      if (isObj(d) && d.format === 1 && Array.isArray(d.items)) return { items: d.items, raw: raw, readable: true };
      return { items: [], raw: raw, readable: false };
    }

    function describe(item) {
      var ok = isObj(item) && typeof item.id === 'string' && ID.test(item.id);
      var u = ok ? usable(item.identity) : { reason: 'damaged' };
      return {
        id: ok ? item.id : null,
        // A readable entry shows its checked identity's name; any other shows a cleaned copy of its label.
        name: u.choices || u.reason === 'missing' ? item.identity.name : ok ? cleanLabel(item.name) : '',
        updatedAt: ok && typeof item.updatedAt === 'number' && isFinite(item.updatedAt) ? item.updatedAt : null,
        schemaVersion:
          ok && isObj(item.identity) && typeof item.identity.schemaVersion === 'number'
            ? item.identity.schemaVersion
            : null,
        status: u.choices ? 'ok' : u.reason === 'missing' ? 'ok-missing' : u.reason
      };
    }

    function list() {
      return readList()
        .items.map(describe)
        .map(function (d) {
          // A current entry whose templates left the library is still a current entry; open() explains.
          if (d.status === 'ok-missing') d.status = 'ok';
          return d;
        });
    }

    function newId(items) {
      var base = now().toString(36);
      var id = base;
      for (var i = 1; items.some(isId(id)); i++) id = base + i.toString(36);
      return id;
    }
    function isId(id) {
      return function (item) {
        return isObj(item) && item.id === id;
      };
    }

    /* Is there a saved list this page cannot read (kept aside, never deleted, on the next save)? */
    function listUnreadable() {
      var L = readList();
      return !L.readable && !L.failed;
    }

    function save(identity, id, since, typeChosen) {
      var L = readList();
      if (L.failed) return { ok: false, reason: 'unavailable' };
      if (!L.readable) {
        var kept = keepUnreadable(SAVED, L.raw);
        if (kept) return { ok: false, reason: kept };
      }
      var items = L.items.slice();
      var at = typeof id === 'string' ? items.findIndex(isId(id)) : -1;
      // Only a current, readable entry is ever replaced; anything else gets a new entry beside it.
      if (at !== -1 && describe(items[at]).status !== 'ok' && describe(items[at]).status !== 'ok-missing') at = -1;
      // Changed since this page opened or saved it (another project's draft, another tab): never replaced.
      var conflict = at !== -1 && (!isTime(since) || items[at].updatedAt !== since);
      if (conflict) at = -1;
      var entry = {
        id: at === -1 ? newId(items) : items[at].id,
        name: identity.name,
        updatedAt: now(),
        identity: identity
      };
      if (typeChosen === true) entry.typeChosen = true;
      if (at === -1) items.push(entry);
      else items[at] = entry;
      var err = set(SAVED, JSON.stringify({ format: 1, items: items }));
      if (err) return { ok: false, reason: err };
      var out = { ok: true, id: entry.id, created: at === -1, updatedAt: entry.updatedAt };
      if (conflict) out.conflict = true;
      return out;
    }

    /*
     * Which template each element of the draft / a saved entry names, read without any checking, only so the page
     * can load those elements' data files before the real read (task 2.9). Nothing else is taken from it.
     */
    function selectionsIn(identity) {
      var out = {};
      var sel = isObj(identity) && isObj(identity.selections) ? identity.selections : {};
      Object.keys(sel).forEach(function (e) {
        if (isObj(sel[e]) && typeof sel[e].template === 'string') out[e] = { template: sel[e].template };
      });
      return out;
    }
    function draftSelections() {
      var d = parse(get(DRAFT_KEY));
      return selectionsIn(isObj(d) ? d.identity : null);
    }
    function entrySelections(id) {
      var item = readList().items.find(isId(id));
      return selectionsIn(item && item.identity);
    }

    function open(id) {
      var item = readList().items.find(isId(id));
      if (!item) return { ok: false, reason: 'gone' };
      var u = usable(item.identity);
      if (!u.choices) return { ok: false, reason: u.reason };
      return {
        ok: true,
        choices: typeAsChosen(u.choices, item.typeChosen),
        updatedAt: isTime(item.updatedAt) ? item.updatedAt : null
      };
    }

    function removeDraft() {
      if (!store || DRAFT_KEY === DRAFT) return false;
      try {
        store.removeItem(DRAFT_KEY);
        return true;
      } catch (e) {
        return false;
      }
    }

    function available() {
      if (!store) return false;
      var probe = 'hawiya.probe';
      try {
        store.setItem(probe, '1');
        store.removeItem(probe);
        return true;
      } catch (e) {
        return false;
      }
    }

    return {
      draftKey: DRAFT_KEY, // the key this page's draft lives under (state.js watches it for other tabs, B-037)
      available: available,
      readDraft: readDraft,
      writeDraft: writeDraft,
      removeDraft: removeDraft,
      draftSelections: draftSelections,
      entrySelections: entrySelections,
      list: list,
      listUnreadable: listUnreadable,
      save: save,
      open: open
    };
  }

  return { create: create, choicesOf: choicesOf, VERSION: VERSION, KEYS: { draft: DRAFT, saved: SAVED } };
});
