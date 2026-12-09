/*
 * Projects and the share link (phase 6, batch 2, 2026-12-09; the step bar design the owner picked shows both).
 * Browser: window.Hawiya.projects. Loads after share.js and storage.js, before state.js (which asks it which
 * project's draft to keep); its menu and the share field start once the page state is ready.
 *
 * Projects: this browser keeps several, each with its own draft (storage.js, "hawiya.draft.<id>"); the first is the
 * general draft every earlier visit kept ("main"), so nothing done before is lost or moved. The list lives in
 * localStorage "hawiya.projects": { format: 1, items: [{ id, name }], current }. A name is the user's, or null: the
 * page then calls it «Project <n>» in its own language. The menu in the bar opens a project, starts a new one, renames
 * the open one, and deletes it after a confirmation (the first project cannot be deleted; deleting removes only that
 * project's draft: the saved identities are one list for every project).
 *
 * The share link (in the Pack step): the open project's choices, packed into the link (share.js). Opening such a link
 * checks the choices (state.accept) and opens them as a new project, named after the identity, whether the page
 * loads with it or it is pasted into a tab that has the page; the link's code then leaves the address, so a reload
 * does not open it twice. A code that cannot be read changes nothing and says so.
 *
 * Opened from the save server (task 3.0a), the server's link names the project: the menu and the share field stay
 * hidden there.
 *
 *   projects.storageId()   the open project's id for storage.js, or null for the first project (or no projects)
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var KEY = 'hawiya.projects';
  var MAIN = 'main';
  var ID = /^[0-9a-f]{16}$/;
  var NAME_MAX = 60;

  function t(key, params) {
    return H.i18n.t(key, params);
  }

  function store() {
    try {
      return window.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  // The same rule as state.js: from the save server, the server's link names the project.
  function fromSaveServer() {
    if (location.protocol !== 'http:' || location.hostname !== '127.0.0.1') return false;
    return location.hash
      .replace(/^#/, '')
      .split('&')
      .some(function (p) {
        return /^token=[A-Za-z0-9_-]{20,256}$/.test(p);
      });
  }

  function cleanName(name) {
    if (typeof name !== 'string') return null;
    var s = name.replace(/[\u0000-\u001f\u007f]/g, '').trim();
    return s ? s.slice(0, NAME_MAX) : null;
  }

  /* ---------- the list ---------- */

  function read() {
    var data;
    try {
      var s = store();
      data = s ? JSON.parse(s.getItem(KEY)) : null;
    } catch (e) {
      data = null;
    }
    var items = [{ id: MAIN, name: null }];
    if (data && data.format === 1 && Array.isArray(data.items)) {
      data.items.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        var name = cleanName(item.name);
        if (item.id === MAIN) items[0].name = name;
        else if (ID.test(item.id) && !items.some(same(item.id))) items.push({ id: item.id, name: name });
      });
    }
    var current = data && items.some(same(data.current)) ? data.current : MAIN;
    return { items: items, current: current };
  }

  function same(id) {
    return function (item) {
      return item.id === id;
    };
  }

  var enabled = !fromSaveServer();
  var list = read();

  function write() {
    try {
      var s = store();
      if (s) s.setItem(KEY, JSON.stringify({ format: 1, items: list.items, current: list.current }));
    } catch (e) {
      /* storage refused or full: state.js already says the work is not kept */
    }
  }

  function newId() {
    var bytes = new Uint8Array(8);
    window.crypto.getRandomValues(bytes);
    var id = Array.prototype.map
      .call(bytes, function (b) {
        return (b < 16 ? '0' : '') + b.toString(16);
      })
      .join('');
    return list.items.some(same(id)) ? newId() : id;
  }

  function storageId() {
    return enabled && list.current !== MAIN ? list.current : null;
  }

  function nameOf(item) {
    return item.name || t('projects.default', { n: list.items.indexOf(item) + 1 });
  }

  // Writes a project's name into an element: the user's, or «Project <n>» by its place in the list.
  function label(el, item) {
    el.textContent = item.name || t('projects.default', { n: list.items.indexOf(item) + 1 });
  }

  function open() {
    return list.items.filter(same(list.current))[0];
  }

  /* ---------- the menu ---------- */

  var els = {};
  var noteParts = null;

  function say(key, params) {
    noteParts = key ? [key, params] : null;
    els.note.textContent = key ? t(key, params) : '';
  }

  function render() {
    var item = open();
    label(els.keyName, item);
    els.list.textContent = '';
    list.items.forEach(function (entry) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'project-item';
      b.setAttribute('data-project', entry.id);
      if (entry.id === list.current) b.setAttribute('aria-current', 'true');
      label(b, entry);
      li.appendChild(b);
      els.list.appendChild(li);
    });
    if (document.activeElement !== els.name) els.name.value = item.name || '';
    els.name.placeholder = nameOf(item);
    els.remove.hidden = item.id === MAIN;
    els.confirm.hidden = true;
  }

  function setOpen(on, focusKey) {
    els.pop.hidden = !on;
    els.key.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) {
      render();
      var current = els.list.querySelector('[aria-current]');
      if (current) current.focus();
    } else if (focusKey) els.key.focus();
  }

  function switchTo(id, choices) {
    list.current = id;
    write();
    render();
    return H.state.useProject(storageId(), choices);
  }

  function create(name, choices) {
    var id = newId();
    list.items.push({ id: id, name: cleanName(name) });
    return switchTo(id, choices);
  }

  function remove() {
    var item = open();
    if (item.id === MAIN) return;
    var gone = H.storage
      .create(store(), {
        check: function () {
          return false;
        },
        resolve: function () {
          throw new Error('unused');
        },
        now: Date.now,
        project: item.id
      })
      .removeDraft();
    if (!gone) return;
    var name = nameOf(item);
    list.items = list.items.filter(function (entry) {
      return entry.id !== item.id;
    });
    switchTo(MAIN).then(function () {
      say('projects.deleted', { name: name });
    });
    setOpen(false, true);
  }

  /* ---------- the share link ---------- */

  var shareTurn = 0;

  function shareBase() {
    return location.href.split('#')[0];
  }

  function syncShare() {
    if (!enabled || els.sheet.hidden) return;
    var turn = ++shareTurn;
    H.share.encode({ v: 1, choices: H.state.choices() }).then(function (code) {
      if (turn !== shareTurn) return;
      els.shareLink.value = shareBase() + '#' + H.share.KEY + '=' + code;
    });
  }

  function copyShare() {
    var text = els.shareLink.value;
    if (!text) return;
    function done() {
      H.i18n.say(els.shareStatus, 'share.copied');
    }
    function fallback() {
      els.shareLink.focus();
      els.shareLink.select();
      var ok;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      H.i18n.say(els.shareStatus, ok ? 'share.copied' : 'share.selectToCopy');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  function sharedCode() {
    var parts = location.hash.replace(/^#/, '').split('&');
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].indexOf(H.share.KEY + '=') === 0) return parts[i].slice(H.share.KEY.length + 1);
    }
    return null;
  }

  // A shared link: its choices open as a new project; the code leaves the address either way.
  function openShared() {
    var code = sharedCode();
    if (code === null) return;
    try {
      history.replaceState(null, '', shareBase());
    } catch (e) {
      /* a file page may refuse: the link only opens again on a reload */
    }
    H.share
      .decode(code)
      .then(function (value) {
        return value && value.v === 1 ? H.state.accept(value.choices) : null;
      })
      .then(function (choices) {
        if (!choices) {
          say('share.broken');
          return;
        }
        return create(choices.name, choices).then(function () {
          say('share.opened', { name: choices.name });
        });
      });
  }

  function init() {
    els.menu = document.getElementById('project-menu');
    els.key = document.getElementById('project-key');
    els.keyName = document.getElementById('project-key-name');
    els.pop = document.getElementById('project-pop');
    els.list = document.getElementById('project-list');
    els.name = document.getElementById('project-name');
    els.remove = document.getElementById('project-delete');
    els.confirm = document.getElementById('project-confirm');
    els.note = document.getElementById('project-note');
    els.sheet = document.getElementById('sheet');
    els.share = document.getElementById('share');
    els.shareLink = document.getElementById('share-link');
    els.shareStatus = document.getElementById('share-status');
    if (!els.menu || !els.share) return;
    els.menu.hidden = !enabled;
    els.share.hidden = !enabled;
    if (!enabled) return;

    els.key.addEventListener('click', function () {
      setOpen(els.pop.hidden);
    });
    els.list.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-project]');
      if (!b) return;
      var id = b.getAttribute('data-project');
      setOpen(false, true);
      if (id !== list.current) switchTo(id);
    });
    document.getElementById('project-new').addEventListener('click', function () {
      setOpen(false, true);
      create(null).then(function () {
        if (H.dock) H.dock.step('type');
      });
    });
    els.name.addEventListener('input', function () {
      open().name = cleanName(els.name.value);
      write();
      label(els.keyName, open());
      var b = els.list.querySelector('[aria-current]');
      if (b) label(b, open());
    });
    els.remove.addEventListener('click', function () {
      els.confirm.hidden = false;
      document.getElementById('project-delete-no').focus();
    });
    document.getElementById('project-delete-no').addEventListener('click', function () {
      els.confirm.hidden = true;
      els.remove.focus();
    });
    document.getElementById('project-delete-yes').addEventListener('click', remove);
    // Esc or a press outside closes the menu; Esc takes the focus back to its key.
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !els.pop.hidden) setOpen(false, true);
    });
    document.addEventListener('pointerdown', function (e) {
      if (!els.pop.hidden && !els.menu.contains(e.target)) setOpen(false);
    });

    document.getElementById('share-copy').addEventListener('click', copyShare);
    document.addEventListener('hawiya:dock', syncShare);
    document.addEventListener('hawiya:state', syncShare);
    document.addEventListener('hawiya:lang', function () {
      render();
      if (noteParts) els.note.textContent = t(noteParts[0], noteParts[1]);
    });
    // Another tab added, renamed or deleted a project: the list follows; this tab keeps its open project.
    window.addEventListener('storage', function (e) {
      if (e.key !== KEY && e.key !== null) return;
      var current = list.current;
      list = read();
      if (!list.items.some(same(current))) list.items.push({ id: current, name: null });
      list.current = current;
      render();
    });
    render();
    openShared();
    // A link pasted into a tab that already has the page: only the address's fragment changes.
    window.addEventListener('hashchange', openShared);
  }

  H.projects = { storageId: storageId };

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
