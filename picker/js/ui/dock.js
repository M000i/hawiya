/*
 * The step bar (owner's choice, 2026-12-09): the project in four steps over the stage, after the Stage design
 * (2026-11-30). Browser: window.Hawiya.dock. Loads after state.js, app.js, project-type.js and identities.js.
 *
 * The steps, each with its panel, its name and its answer under the name:
 *   1 «What you build»  the project type as cards (the bar's list says the same);
 *   2 «Screens»         the screens panel (screens.js);
 *   3 «Look»            the identity, color, font and system panels, picked from the step's tabs (the old dock);
 *   4 «Pack»            the export and the description (until 2026-12-09 a sheet over the page).
 * None has to be done: «Skip» goes on and the step says so; «Back» and «Next» move one step; a step key opens its
 * step at once. The ready identities stay under the stage at every step (identities.js draws the strip).
 *   - «Next», «Back» and «Skip» take the focus to the new step's panel; a step key keeps it;
 *   - the Look tabs: one Tab stop; the arrows move between tabs and open them (ArrowLeft is next on a right-to-left
 *     page), Home and End go to the first and the last;
 *   - the stage's floor light takes the identity's primary color, and the caption its name.
 *
 *   dock.show(name)   opens a panel (type, screens, identities, color, font, advanced, pack), an identity subview
 *                     (guided, saved) or the system's workflow (system), with its step
 *   dock.step(name)   opens a step (type, screens, look, pack): Look opens its last tab
 *   dock.current()    the open panel's name
 *   dock.sheet(on [, quiet])   opens step 4 or leaves it (for its last Look tab); quiet leaves the focus as it is
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var STEPS = ['type', 'screens', 'look', 'pack'];
  var LOOK = ['identities', 'color', 'font', 'advanced'];
  var tabs = [];
  var els = {};
  var open = 'identities';
  var lookTab = 'identities';
  var identityView = 'presets';
  var skipped = {};

  function t(key, params) {
    return H.i18n.t(key, params);
  }

  function panelOf(name) {
    return name === 'pack' ? els.sheet : document.getElementById('panel-' + name);
  }

  function stepOf(name) {
    return LOOK.indexOf(name) !== -1 ? 'look' : name;
  }

  function setToolsVisible(visible) {
    els.panels.hidden = !visible;
    els.toolsToggle.setAttribute('aria-expanded', visible ? 'true' : 'false');
    H.i18n.say(els.toolsToggle, visible ? 'dock.hide' : 'dock.show');
    syncPad();
  }

  function setIdentityView(name) {
    if (identityView === name) return;
    identityView = name;
    els.identityViews.forEach(function (view) {
      view.hidden = view.dataset.identityView !== name;
    });
  }

  /* The pack's tools load the first time they are needed (loader.js): when the Pack step opens, or as soon as the
     pointer or the keyboard is on the key that opens it, or once the page is quiet after its first example. Opened
     from the save server, at once: if that server stops, «Export» still copies and downloads. The panel says it is
     busy until they are in. */
  function loadPack() {
    if (!H.load) return;
    var wait = H.load.group('pack');
    if (H.load.loaded('js/ui/export.js')) return;
    els.sheet.setAttribute('aria-busy', 'true');
    wait.then(
      function () {
        els.sheet.removeAttribute('aria-busy');
      },
      function () {
        els.sheet.removeAttribute('aria-busy'); // tried again the next time
      }
    );
  }
  // Same rule as state.js and export.js: a token of 20 to 256 URL-safe characters, wherever it sits in the link.
  function fromSaveServer() {
    if (location.protocol !== 'http:' || location.hostname !== '127.0.0.1') return false;
    return location.hash
      .replace(/^#/, '')
      .split('&')
      .some(function (p) {
        return /^token=[A-Za-z0-9_-]{20,256}$/.test(p);
      });
  }
  function packWhenQuiet() {
    if (fromSaveServer()) return loadPack();
    function later() {
      var soon = window.requestIdleCallback || setTimeout;
      soon(loadPack, window.requestIdleCallback ? { timeout: 4000 } : 1500);
    }
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
  }
  function packSoon(e) {
    var key = e.target && e.target.closest ? e.target.closest('#step-pack, #step-next') : null;
    if (!key) return;
    if (key === els.next && STEPS[STEPS.indexOf(stepOf(open)) + 1] !== 'pack') return;
    loadPack();
  }

  function show(name, focus, view) {
    if (!panelOf(name)) return;
    if (name === 'pack') loadPack();
    if (name === 'identities') setIdentityView(view || 'presets');
    if (name === 'advanced' && view) H.interfaceSystemView.show(view);
    if (els.panels.hidden) setToolsVisible(true);
    open = name;
    var step = stepOf(name);
    if (step === 'look') lookTab = name;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-tab') === lookTab;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.setAttribute('tabindex', on ? '0' : '-1');
      if (on && focus) tab.focus();
    });
    els.nav.hidden = step !== 'look';
    ['type', 'screens', 'pack'].concat(LOOK).forEach(function (n) {
      panelOf(n).hidden = n !== name;
    });
    syncSteps();
    syncPad();
    document.dispatchEvent(new CustomEvent('hawiya:dock', { detail: { panel: name } }));
  }

  function showStep(step) {
    show(step === 'look' ? lookTab : step);
  }

  function onKey(e) {
    var at = tabs.indexOf(e.target.closest ? e.target.closest('[role="tab"]') : null);
    if (at === -1 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var rtl = getComputedStyle(els.dock).direction === 'rtl';
    var to = null;
    if (e.key === 'ArrowRight') to = at + (rtl ? -1 : 1);
    else if (e.key === 'ArrowLeft') to = at + (rtl ? 1 : -1);
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = tabs.length - 1;
    if (to === null) return;
    e.preventDefault();
    show(tabs[(to + tabs.length) % tabs.length].getAttribute('data-tab'), true);
  }

  function setValue(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }

  /* ---------- the steps: their answers, the current one, the keys under the panel ---------- */

  function typeAnswer() {
    var type = H.projectType.chosen();
    var option = H.projectType.options.filter(function (o) {
      return o.value === type;
    })[0];
    return type && option ? t(option.key) : skipped.type ? t('steps.skipped') : t('steps.none');
  }

  function screensAnswer() {
    var b = H.state.choices().blueprint;
    if (b && Array.isArray(b.screens)) return H.i18n.plural('steps.screenCount', b.screens.length);
    return skipped.screens ? t('steps.skipped') : t('steps.notYet');
  }

  function packAnswer() {
    var type = (H.state.identity().project || {}).type;
    // The six files, and four theme files more for an app (generate.js, native.js), five emails more for an email
    // project (email.js).
    var count =
      type === 'mobile-app' || type === 'tablet-app' || type === 'desktop-app' ? 10 : type === 'email' ? 11 : 6;
    return H.i18n.plural('steps.fileCount', count);
  }

  function answered(step) {
    if (step === 'type') return !!H.projectType.chosen();
    if (step === 'screens') return !!H.state.choices().blueprint;
    if (step === 'look') return true;
    return false;
  }

  function syncSteps() {
    var current = stepOf(open);
    var answers = { type: typeAnswer(), screens: screensAnswer(), look: H.state.identity().name, pack: packAnswer() };
    els.steps.forEach(function (b) {
      var step = b.getAttribute('data-step');
      var on = step === current;
      if (on) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      b.toggleAttribute('data-done', !on && answered(step));
      setValue(document.getElementById('step-answer-' + step), answers[step]);
    });
    var at = STEPS.indexOf(current);
    els.prev.hidden = at === 0;
    els.next.hidden = els.skip.hidden = at === STEPS.length - 1;
    if (at < STEPS.length - 1) setValue(els.next, t('steps.next', { step: t('steps.' + STEPS[at + 1]) }));
    syncTypeCards();
  }

  /* Moves one step: the focus goes to the new step's panel (its heading, or Look's open tab), so the keyboard goes on
     from there and does not cross the example again. */
  function move(by, skip) {
    var at = STEPS.indexOf(stepOf(open));
    if (skip) skipped[STEPS[at]] = true;
    var to = STEPS[Math.max(0, Math.min(STEPS.length - 1, at + by))];
    showStep(to);
    var target = to === 'look' ? document.getElementById('tab-' + lookTab) : panelOf(to).querySelector('h2');
    if (to !== 'look' && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus();
  }

  /* Step 1's cards: the project types, with the welcome question's notes; the bar's list stays the same choice. */
  function buildTypeCards() {
    els.typeCards.textContent = '';
    H.projectType.options.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'type-card';
      b.setAttribute('data-type', o.value);
      H.choice.option(b);
      var name = document.createElement('span');
      name.className = 'type-card-name';
      name.textContent = t(o.key);
      var note = document.createElement('span');
      note.className = 'type-card-note';
      note.textContent = t('welcome.note.' + o.key.split('.')[1]);
      b.appendChild(name);
      b.appendChild(note);
      b.addEventListener('click', function () {
        if (H.projectType.chosen() !== o.value) H.projectType.pick(o.value);
      });
      els.typeCards.appendChild(b);
    });
    syncTypeCards();
  }

  function syncTypeCards() {
    var type = H.projectType.chosen();
    Array.prototype.forEach.call(els.typeCards.querySelectorAll('[data-type]'), function (b) {
      H.choice.mark(b, b.getAttribute('data-type') === type);
    });
  }

  function syncPreviewColor() {
    var color = H.state.identity().tokens.color[H.preview.mode()].primary;
    els.swatch.style.setProperty('--pk-dock-swatch', color);
    setValue(els.currentColor, color);
  }

  function sync() {
    var id = H.state.identity();
    var font = id.tokens.font.body;
    var families = [font.arabic, font.latin].filter(Boolean);
    setValue(els.currentIdentity, id.name);
    setValue(els.currentFont, Array.from(new Set(families)).join(' + '));
    setValue(els.name, id.name);
    els.glow.style.backgroundColor = id.tokens.color.light.primary;
    syncPreviewColor();
    syncSteps();
  }

  function wireIdentityViews() {
    ['guided', 'saved'].forEach(function (name) {
      var opener = document.getElementById('identity-' + name);
      var heading = document.getElementById(name + '-title');
      var back = document.getElementById(name + '-back-to-identities');
      opener.addEventListener('click', function () {
        setIdentityView(name);
        heading.focus();
      });
      back.addEventListener('click', function () {
        setIdentityView('presets');
        opener.focus();
      });
    });
  }

  /* The pinned stage's height, for the page's scroll padding (picker.css): 0 where the stage is not pinned. */
  function syncPad() {
    var pinned = getComputedStyle(els.wrap).position === 'sticky';
    document.documentElement.style.setProperty('--pk-size-stage-pad', (pinned ? els.wrap.offsetHeight : 0) + 'px');
  }

  /* Step 4 (the former sheet): on opens it; off leaves it for Look's last tab. */
  function setSheet(on, quiet) {
    if (on === (open === 'pack')) return;
    if (on) show('pack');
    else show(lookTab);
    if (!quiet) document.getElementById('step-' + stepOf(open)).focus({ preventScroll: true });
  }

  function init() {
    els.dock = document.getElementById('dock');
    els.nav = document.getElementById('editing-dock');
    els.panels = document.getElementById('editing-panels');
    els.toolsToggle = document.getElementById('editing-toggle');
    els.name = document.getElementById('stage-name');
    els.glow = document.getElementById('stage-glow');
    els.wrap = document.getElementById('preview-wrap');
    els.sheet = document.getElementById('sheet');
    els.typeCards = document.getElementById('type-cards');
    els.prev = document.getElementById('step-prev');
    els.next = document.getElementById('step-next');
    els.skip = document.getElementById('step-skip');
    if (!els.dock || !els.sheet || !els.typeCards) return;
    els.steps = Array.prototype.slice.call(document.querySelectorAll('#steps [data-step]'));
    els.steps.forEach(function (b, i) {
      b.querySelector('.step-mark').textContent = t('gallery.number', { value: i + 1 });
    });
    els.identityViews = Array.prototype.slice.call(panelOf('identities').querySelectorAll('[data-identity-view]'));
    els.swatch = els.dock.querySelector('.dock-swatch');
    els.currentIdentity = document.getElementById('current-identity');
    els.currentColor = document.getElementById('current-primary-color');
    els.currentFont = document.getElementById('current-font');
    H.choice.group(els.typeCards, { labelledby: 'type-title' });
    buildTypeCards();
    wireIdentityViews();
    tabs = Array.prototype.slice.call(els.dock.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.getAttribute('data-tab');
        show(name);
        if (name === 'advanced' && getComputedStyle(els.wrap).position === 'static') {
          document.getElementById('system-title').scrollIntoView({ block: 'start' });
        }
      });
    });
    els.dock.addEventListener('keydown', onKey);
    document.addEventListener('pointerover', packSoon, { passive: true });
    document.addEventListener('focusin', packSoon);
    els.steps.forEach(function (b) {
      b.addEventListener('click', function () {
        showStep(b.getAttribute('data-step'));
      });
    });
    els.prev.addEventListener('click', function () {
      move(-1);
    });
    els.next.addEventListener('click', function () {
      move(1);
    });
    els.skip.addEventListener('click', function () {
      move(1, true);
    });
    document.getElementById('ready-strip-more').addEventListener('click', function () {
      show('identities');
      document.getElementById('identity-title').scrollIntoView({ block: 'start' });
    });
    els.toolsToggle.addEventListener('click', function () {
      setToolsVisible(els.panels.hidden);
    });
    document.addEventListener('hawiya:state', sync);
    document.addEventListener('hawiya:project', function () {
      skipped = {}; // another project: its steps say their own answers
    });
    document.addEventListener('hawiya:lang', function () {
      buildTypeCards();
      sync();
    });
    document.addEventListener('hawiya:preview', syncPreviewColor);
    window.addEventListener('resize', syncPad);
    if (window.ResizeObserver) new window.ResizeObserver(syncPad).observe(els.wrap);
    show(open);
    sync();
    packWhenQuiet();
  }

  H.dock = {
    show: function (name) {
      if (name === 'guided' || name === 'saved') show('identities', false, name);
      else if (name === 'advanced') show('advanced', false, 'catalog');
      else if (name === 'system') show('advanced', false, 'workflow');
      else if (name === 'look') showStep('look');
      else show(name);
    },
    step: showStep,
    current: function () {
      return open;
    },
    sheet: setSheet
  };

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
