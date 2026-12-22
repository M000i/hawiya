/*
 * The «Screens» panel (catalog plan, phases 1 and 2, 2026-12-07): what a project is made of, beyond its look. The user
 * picks what they are building (the domains of the chosen project type: a store, a company website, delivery…), keeps
 * or drops its screens and features, and picks each screen's form among the ones the preview draws; «Show» opens that
 * screen in its example. The choice goes into the identity (extensions.blueprint) and the pack (DESIGN.md «Screens»,
 * the description). A screen's forms are parts of the store and payment or of the account screens, so this panel and
 * the catalog's panels set the same values. A domain's content loads the first time it is chosen (or found in the
 * saved identity); the panel and the files show it once it is there.
 * Screen patterns (catalog plan, phase 3, 2026-12-07; the owner picked the design «the strip»): a screen whose layout is
 * a pattern (patterns.js) shows its forms as a strip of live thumbnails in the identity under its row; picking one
 * draws it big in the preview and writes it in the files (extensions.blueprint.forms, or the identity part a bound
 * screen sets). The switch «My project's screens | All patterns» opens every pattern by group, with a search: each
 * pattern's forms and the screens of the project that use it.
 * Browser only: loads after state.js, preview.js, project-type.js, the elements' panels (site.js, account.js),
 * blueprints.js and patterns.js, before dock.js.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var els = {};
  var built = null; // the domain, languages, type and loaded patterns the lists were built for
  var view = 'mine'; // the switch: the project's screens, or every pattern
  var openGroup = null; // the all-patterns view: the group open, the pattern open
  var openPattern = null;
  var allBuilt = null;
  var waiting = null; // the patterns whose files are loading for the panel

  function t(key, params) {
    return H.i18n.t(key, params);
  }
  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function choice() {
    return H.state.choices().blueprint || null;
  }

  function projectType() {
    return H.projectType ? H.projectType.chosen() : '';
  }
  function previewLang() {
    return H.preview && H.preview.lang ? H.preview.lang() : uiLang();
  }
  function phoneType(type) {
    return type === 'mobile-app';
  }

  /* ---------- the thumbnails: a form drawn small, live in the identity ----------
     Each is a shadow root (the page's styles stay out) with the form's markup and CSS as the files have them; the
     identity's variables come from the panel (custom properties pass into a shadow root), set again when the
     identity, the mode or the language changes. A phone app's forms are drawn 390 wide, the rest 1200 wide (the
     second layout), then shrunk. */
  var THUMB_CSS =
    ':host { display: block; }\n' +
    '.pt-stage { container: pt / inline-size; box-sizing: border-box; overflow: hidden; display: grid; color-scheme: var(--pt-scheme, light); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n' +
    '.pt-thumb-phone { inline-size: 390px; block-size: 780px; --pt-vh: 7.8px; zoom: 0.1641; }\n' +
    '.pt-thumb-web { inline-size: 1200px; block-size: 760px; --pt-vh: 7.6px; zoom: 0.1; }\n';

  function thumb(f, phone) {
    var pic = el('span', 'screen-thumb-pic' + (phone ? ' is-phone' : ' is-web'));
    pic.setAttribute('aria-hidden', 'true');
    var root = pic.attachShadow ? pic.attachShadow({ mode: 'open' }) : pic;
    var style = document.createElement('style');
    var css = THUMB_CSS + H.patterns.frameCss(f);
    style.textContent = css;
    var stage = el('div', 'pt-stage ' + (phone ? 'pt-thumb-phone' : 'pt-thumb-web'));
    var L = previewLang();
    stage.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr');
    stage.setAttribute('lang', L);
    stage.inert = true;
    stage.appendChild(H.patterns.build(document, f, L));
    root.appendChild(style);
    root.appendChild(stage);
    return pic;
  }

  // A strip of a pattern's forms: one radiogroup of cards, each a thumbnail and the form's name.
  function strip(forms, phone, label, onPick) {
    var L = uiLang();
    var box = H.choice.group(el('div', 'screen-strip'));
    box.setAttribute('aria-label', label);
    forms.forEach(function (f) {
      var card = el('button', 'g-card screen-thumb');
      card.type = 'button';
      card.setAttribute('data-screen-form', f.id);
      card.appendChild(thumb(f, phone));
      card.appendChild(el('span', 'screen-thumb-name', f.name[L]));
      H.choice.option(card);
      card.addEventListener('click', function () {
        onPick(f);
      });
      box.appendChild(card);
    });
    return box;
  }

  // The identity's variables, for the thumbnails under the panel (the preview's mode and language).
  var varsKey = null;
  function thumbVars() {
    var identity = H.state.identity();
    if (!identity || !H.generate) return;
    var M = H.preview && H.preview.mode ? H.preview.mode() : 'light';
    var L = previewLang();
    // The variables themselves: some come from the chosen parts, not from the tokens (the corners of a key and a field).
    var vars = H.generate.cssVariables(identity, M);
    var key = JSON.stringify(vars) + M + L;
    if (key === varsKey) return;
    varsKey = key;
    vars.forEach(function (p) {
      els.panel.style.setProperty(p[0], p[1]);
    });
    els.panel.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L]));
    els.panel.style.setProperty('--pt-scheme', M);
    if (H.fonts && typeof H.fonts.declare === 'function')
      ['heading', 'body', 'numerals'].forEach(function (role) {
        H.fonts.declare(identity.tokens.font[role]);
      });
  }

  // A form drawn big in the preview: in an iPhone for a phone app, as a page for the rest.
  function showForm(pid, fid) {
    H.patterns.ensure(pid).then(
      function () {
        H.preview.visit(phoneType(projectType()) ? 'pattern-phone' : 'pattern', pid + '.' + fid);
      },
      function () {
        say('screens.loadFailed');
      }
    );
  }

  // The patterns a domain's screens take in a project type whose files are not loaded yet: loaded, then drawn again.
  function loadPatterns(b, type) {
    if (!H.patterns) return;
    var need = [];
    b.screens.forEach(function (scr) {
      var pid = H.patterns.linkOf(b.id, scr, type);
      if (pid && H.patterns.drawn(pid) && !H.patterns.loaded(pid) && need.indexOf(pid) === -1) need.push(pid);
    });
    if (!need.length) return;
    var key = need.join(',');
    if (waiting === key) return;
    waiting = key;
    Promise.all(need.map(H.patterns.ensure)).then(
      function () {
        waiting = null;
        sync();
      },
      function () {
        waiting = null;
        say('screens.loadFailed');
      }
    );
  }
  function loadedCount() {
    return H.patterns
      ? H.patterns.list().filter(function (p) {
          return H.patterns.loaded(p.id);
        }).length
      : 0;
  }

  // The value a screen's forms set, as the identity has it now (an identity made before the parts: its templates').
  function current(scr, identity) {
    var v = scr.variants;
    if (!v) return null;
    if (v.element === 'commerce') {
      var cm = H.preview.siteOf(identity).commerce;
      return cm ? cm[v.part] : null;
    }
    var acc = H.galleryParts && H.galleryParts.account && H.galleryParts.account.current(identity);
    return acc ? acc[v.part] : null;
  }

  function say(key) {
    H.i18n.say(els.status, key);
  }

  function setChoice(fn) {
    var ok = H.state.change(function (c) {
      fn(c);
      if (c.blueprint) c.blueprint = H.blueprints.normalize(c.blueprint);
      if (!c.blueprint) delete c.blueprint;
    });
    if (!ok) say('screens.refused');
    return ok;
  }

  function show(scr) {
    if (!scr.preview) return;
    H.preview.visit(scr.preview, scr.id);
  }

  // The domain's file is there: the panel, the description and the files are drawn again with its content.
  function whenLoaded(domain) {
    H.blueprints.ensure(domain).then(
      function () {
        document.dispatchEvent(new CustomEvent('hawiya:state', { detail: { choices: H.state.choices() } }));
      },
      function () {
        say('screens.loadFailed');
      }
    );
  }

  // The domains offered for the project type, after «No screens».
  function fillDomains(type) {
    var L = uiLang();
    var key = type + ':' + L;
    if (els.domain.getAttribute('data-for') === key) return;
    els.domain.setAttribute('data-for', key);
    Array.prototype.slice.call(els.domain.options, 1).forEach(function (o) {
      o.remove();
    });
    H.blueprints.forType(type).forEach(function (d) {
      var o = el('option', null, d.name[L]);
      o.value = d.id;
      els.domain.appendChild(o);
    });
  }

  function pickVariant(scr, value) {
    var v = scr.variants;
    var ok = H.state.change(
      function (c) {
        if (v.element === 'commerce') H.galleryParts.commerce.setPart(c, 'commerce', v.part, value, H.state.identity());
        else H.galleryParts.account.setPart(c, v.part, value, H.state.identity());
      },
      [v.element]
    );
    if (!ok) return say('screens.refused');
    show(scr);
  }

  function screenRow(b, scr, L) {
    var li = el('li', 'screen-row');
    li.setAttribute('data-screen', scr.id);
    var head = el('div', 'screen-head');
    var label = el('label', 'screen-check');
    var box = el('input');
    box.type = 'checkbox';
    box.name = 'screen-' + scr.id;
    box.setAttribute('data-screen-keep', scr.id);
    if (scr.required) {
      box.checked = true;
      box.disabled = true;
    }
    box.addEventListener('change', function () {
      var on = box.checked;
      setChoice(function (c) {
        var list = (c.blueprint && c.blueprint.screens) || [];
        list = list.filter(function (x) {
          return x !== scr.id;
        });
        if (on) list.push(scr.id);
        c.blueprint.screens = list;
      });
    });
    label.appendChild(box);
    label.appendChild(el('span', 'screen-name', scr.name[L]));
    head.appendChild(label);
    if (scr.required) head.appendChild(el('span', 'screen-tag', t('screens.required')));
    if (scr.preview) {
      var go = el('button', 'secondary-btn screen-show', t('screens.show'));
      go.type = 'button';
      go.setAttribute('data-screen-show', scr.id);
      go.setAttribute('aria-label', t('screens.show') + ': ' + scr.name[L]);
      go.addEventListener('click', function () {
        show(scr);
      });
      head.appendChild(go);
    } else head.appendChild(el('span', 'screen-tag', t('screens.noPreview')));
    li.appendChild(head);
    li.appendChild(el('p', 'note screen-purpose', scr.purpose[L]));
    var type = projectType();
    var o = H.patterns ? H.patterns.offered(b.id, scr, type) : null;
    if (o) {
      // Its layout is a pattern: the forms as live thumbnails. A bound screen's form is an identity part.
      li.appendChild(
        strip(o.forms, phoneType(type), t('screens.form') + ': ' + scr.name[L], function (f) {
          if (o.bound) return pickVariant(scr, f.id);
          var ok = setChoice(function (c) {
            var forms = {};
            Object.keys((c.blueprint && c.blueprint.forms) || {}).forEach(function (k) {
              forms[k] = c.blueprint.forms[k];
            });
            forms[scr.id] = f.id;
            c.blueprint.forms = forms;
          });
          if (ok) showForm(o.pattern.id, f.id);
        })
      );
      var fit = el('p', 'note screen-fit');
      fit.setAttribute('data-screen-fit', scr.id);
      li.appendChild(fit);
    } else if (scr.variants) {
      var seg = H.choice.group(el('div', 'seg screen-forms'));
      seg.setAttribute('aria-label', t('screens.form') + ': ' + scr.name[L]);
      scr.variants.values.forEach(function (x) {
        var opt = el('button', null, x[1][L]);
        opt.type = 'button';
        opt.setAttribute('data-screen-form', x[0]);
        H.choice.option(opt);
        opt.addEventListener('click', function () {
          pickVariant(scr, x[0]);
        });
        seg.appendChild(opt);
      });
      li.appendChild(seg);
    }
    return li;
  }

  function featureRow(f, L) {
    var li = el('li', 'feature-row');
    var label = el('label', 'screen-check');
    var box = el('input');
    box.type = 'checkbox';
    box.name = 'feature-' + f[0];
    box.setAttribute('data-feature', f[0]);
    box.addEventListener('change', function () {
      var on = box.checked;
      setChoice(function (c) {
        var list = (c.blueprint && c.blueprint.features) || [];
        list = list.filter(function (x) {
          return x !== f[0];
        });
        if (on) list.push(f[0]);
        c.blueprint.features = list;
      });
    });
    label.appendChild(box);
    var words = el('span', 'feature-words');
    words.appendChild(el('span', 'screen-name', f[2][L]));
    words.appendChild(el('span', 'feature-rule', f[3][L]));
    label.appendChild(words);
    li.appendChild(label);
    return li;
  }

  function buildKey(domain) {
    return [domain, uiLang(), previewLang(), projectType(), loadedCount()].join(':');
  }

  function build(domain) {
    var b = H.blueprints.get(domain);
    var L = uiLang();
    built = buildKey(domain);
    els.list.textContent = '';
    els.features.textContent = '';
    if (!b) return;
    b.screens.forEach(function (scr) {
      els.list.appendChild(screenRow(b, scr, L));
    });
    b.features.forEach(function (f) {
      els.features.appendChild(featureRow(f, L));
    });
  }

  function sync() {
    if (!els.panel) return;
    var type = projectType();
    var offered = H.blueprints.forType(type);
    Array.prototype.forEach.call(els.view.querySelectorAll('[data-screens-view]'), function (b) {
      H.choice.mark(b, b.getAttribute('data-screens-view') === view);
    });
    els.patterns.hidden = view !== 'all';
    els.other.hidden = view !== 'mine' || offered.length > 0;
    els.body.hidden = view !== 'mine' || !offered.length;
    if (H.patterns) thumbVars();
    if (view === 'all') syncAll();
    fillDomains(type);
    var c = choice();
    // A domain of another project type (the type changed after) is not shown; the files leave it out too.
    if (
      c &&
      !offered.some(function (d) {
        return d.id === c.domain;
      })
    )
      c = null;
    var domain = c ? c.domain : '';
    if (els.domain.value !== domain) els.domain.value = domain;
    if (c && !H.blueprints.loaded(domain)) {
      els.plan.hidden = true;
      return whenLoaded(domain);
    }
    els.plan.hidden = !c;
    if (!c) return;
    var b = H.blueprints.get(domain);
    loadPatterns(b, type);
    if (built !== buildKey(domain)) build(domain);
    var identity = H.state.identity();
    var L = uiLang();
    b.screens.forEach(function (scr) {
      var row = els.list.querySelector('[data-screen="' + scr.id + '"]');
      if (!row) return;
      var keep = c.screens.indexOf(scr.id) !== -1;
      row.querySelector('[data-screen-keep]').checked = keep;
      row.toggleAttribute('data-dropped', !keep);
      var o = H.patterns ? H.patterns.offered(b.id, scr, type) : null;
      var value = o && !o.bound ? H.patterns.chosen(b.id, scr, identity.extensions, type) : current(scr, identity);
      Array.prototype.forEach.call(row.querySelectorAll('[data-screen-form]'), function (opt) {
        H.choice.mark(opt, opt.getAttribute('data-screen-form') === value);
      });
      // The chosen form's name and what it suits, under the strip.
      var fit = row.querySelector('[data-screen-fit]');
      var f = o && H.patterns.form(o.pattern.id, value);
      if (fit && f) fit.textContent = t('screens.fitLine', { name: f.name[L], fit: f.fit[L] });
      else if (fit) fit.textContent = '';
    });
    Array.prototype.forEach.call(els.features.querySelectorAll('[data-feature]'), function (box) {
      box.checked = c.features.indexOf(box.getAttribute('data-feature')) !== -1;
    });
  }

  /* ---------- every pattern: by group, with a search ---------- */
  function norm(x) {
    return String(x || '')
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0649/g, '\u064A')
      .trim();
  }

  // The screens of the project (its domain, its type) that take a pattern.
  function usedIn(pid) {
    var c = choice();
    var b = c && H.blueprints.loaded(c.domain) ? H.blueprints.get(c.domain) : null;
    if (!b) return [];
    var type = projectType();
    return b.screens.filter(function (scr) {
      return c.screens.indexOf(scr.id) !== -1 && H.patterns.linkOf(b.id, scr, type) === pid;
    });
  }

  function buildAll() {
    var L = uiLang();
    allBuilt = L;
    els.groups.textContent = '';
    H.choice.group(els.groups);
    H.patterns.groups().forEach(function (g) {
      var chip = el('button', 'screens-chip');
      chip.type = 'button';
      chip.setAttribute('data-pattern-group', g.id);
      chip.appendChild(el('span', null, g.name[L]));
      // A dot: the group has patterns drawn already.
      if (g.patterns.some(H.patterns.drawn)) {
        var dot = el('span', 'screens-dot');
        dot.setAttribute('aria-hidden', 'true');
        chip.appendChild(dot);
      }
      H.choice.option(chip);
      chip.addEventListener('click', function () {
        openGroup = g.id;
        els.search.value = '';
        syncAll();
      });
      els.groups.appendChild(chip);
    });
  }

  function syncAll() {
    if (!H.patterns) return;
    if (allBuilt !== uiLang()) buildAll();
    var L = uiLang();
    var groups = H.patterns.groups();
    if (!openGroup) openGroup = groups[0].id;
    var q = norm(els.search.value);
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-pattern-group]'), function (chip) {
      H.choice.mark(chip, !q && chip.getAttribute('data-pattern-group') === openGroup);
    });
    // The patterns of the open group, or those whose name has the search.
    var shown = H.patterns.list().filter(function (p) {
      if (!q) return p.group === openGroup;
      return norm(p.name.ar).indexOf(q) !== -1 || norm(p.name.en).indexOf(q) !== -1;
    });
    var key = shown
      .map(function (p) {
        return p.id;
      })
      .join(',');
    if (els.list2.getAttribute('data-for') !== key + ':' + L) {
      els.list2.setAttribute('data-for', key + ':' + L);
      els.list2.textContent = '';
      H.choice.group(els.list2);
      shown.forEach(function (p) {
        var chip = el('button', 'screens-chip');
        chip.type = 'button';
        chip.setAttribute('data-pattern', p.id);
        chip.appendChild(el('span', null, p.name[L]));
        if (!H.patterns.drawn(p.id)) {
          chip.disabled = true;
          chip.appendChild(el('span', 'screens-soon', t('screens.soon')));
        }
        H.choice.option(chip);
        chip.addEventListener('click', function () {
          openPattern = p.id;
          syncAll();
        });
        els.list2.appendChild(chip);
      });
    }
    if (shown.length) els.allStatus.textContent = '';
    else els.allStatus.textContent = t('screens.noMatch');
    var drawnShown = shown.filter(function (p) {
      return H.patterns.drawn(p.id);
    });
    if (
      !drawnShown.some(function (p) {
        return p.id === openPattern;
      })
    )
      openPattern = drawnShown.length ? drawnShown[0].id : null;
    Array.prototype.forEach.call(els.list2.querySelectorAll('[data-pattern]'), function (chip) {
      H.choice.mark(chip, chip.getAttribute('data-pattern') === openPattern);
    });
    pickArea(openPattern);
  }

  // The open pattern: its forms (picking one draws it in the preview) and the project's screens that use it.
  var shownForm = {};
  function pickArea(pid) {
    var L = uiLang();
    var type = projectType();
    var key = [pid, L, previewLang(), type].join(':');
    if (!pid) {
      els.pick.textContent = '';
      els.pick.removeAttribute('data-for');
      return;
    }
    if (!H.patterns.loaded(pid)) {
      H.patterns.ensure(pid).then(syncAll, function () {
        say('screens.loadFailed');
      });
      return;
    }
    var p = H.patterns.get(pid);
    if (els.pick.getAttribute('data-for') !== key) {
      els.pick.setAttribute('data-for', key);
      els.pick.textContent = '';
      els.pick.appendChild(el('h3', 'screens-sub', p.name[L]));
      els.pick.appendChild(
        strip(p.forms, phoneType(type), t('screens.form') + ': ' + p.name[L], function (f) {
          shownForm[pid] = f.id;
          showForm(pid, f.id);
          syncAll();
        })
      );
      var fit = el('p', 'note screen-fit');
      fit.setAttribute('data-pattern-fit', pid);
      els.pick.appendChild(fit);
      var used = el('p', 'note screens-used');
      used.setAttribute('data-pattern-used', pid);
      els.pick.appendChild(used);
    }
    var fid = shownForm[pid] || p.forms[0].id;
    Array.prototype.forEach.call(els.pick.querySelectorAll('[data-screen-form]'), function (opt) {
      H.choice.mark(opt, opt.getAttribute('data-screen-form') === fid);
    });
    var f = H.patterns.form(pid, fid);
    els.pick.querySelector('[data-pattern-fit]').textContent = t('screens.fitLine', { name: f.name[L], fit: f.fit[L] });
    var screens = usedIn(pid).map(function (scr) {
      return scr.name[L];
    });
    var usedLine = els.pick.querySelector('[data-pattern-used]');
    if (screens.length)
      usedLine.textContent = t('screens.usedIn', { screens: screens.join(L === 'en' ? ', ' : '\u060c ') });
    else usedLine.textContent = t('screens.usedNone');
  }

  function init() {
    els.panel = document.getElementById('panel-screens');
    if (!els.panel || !H.blueprints) return;
    els.other = document.getElementById('screens-other');
    els.body = document.getElementById('screens-body');
    els.domain = document.getElementById('screens-domain');
    els.plan = document.getElementById('screens-plan');
    els.list = document.getElementById('screens-list');
    els.features = document.getElementById('screens-features');
    els.status = document.getElementById('screens-status');
    els.view = document.getElementById('screens-view');
    els.patterns = document.getElementById('screens-patterns');
    els.search = document.getElementById('screens-pattern-search');
    els.groups = document.getElementById('screens-groups');
    els.list2 = document.getElementById('screens-pattern-list');
    els.pick = document.getElementById('screens-pattern-pick');
    els.allStatus = document.getElementById('screens-pattern-status');
    H.choice.group(els.view);
    Array.prototype.forEach.call(els.view.querySelectorAll('[data-screens-view]'), function (b) {
      H.choice.option(b);
      b.addEventListener('click', function () {
        view = b.getAttribute('data-screens-view');
        sync();
      });
    });
    // Without the patterns' engine, the switch has nothing to open.
    els.view.hidden = !H.patterns;
    els.search.addEventListener('input', function () {
      syncAll();
    });
    els.domain.addEventListener('change', function () {
      var value = els.domain.value;
      function apply() {
        if (els.domain.value !== value) return; // another domain was chosen while this one loaded
        var ok = setChoice(function (c) {
          if (value) c.blueprint = H.blueprints.defaults(value);
          else delete c.blueprint;
        });
        if (!ok) return sync();
        say(value ? 'screens.added' : 'screens.removed');
        // The first screen the preview draws.
        var first = value
          ? H.blueprints.get(value).screens.filter(function (s) {
              return s.preview;
            })[0]
          : null;
        if (first) show(first);
      }
      if (!value) return apply();
      H.blueprints.ensure(value).then(apply, function () {
        say('screens.loadFailed');
        sync();
      });
    });
    document.getElementById('screens-website').addEventListener('click', function () {
      H.projectType.pick('website');
      els.domain.focus();
    });
    document.addEventListener('hawiya:state', sync);
    document.addEventListener('hawiya:lang', function () {
      built = null;
      allBuilt = null;
      els.domain.removeAttribute('data-for');
      sync();
    });
    // The preview's language or mode changed: the thumbnails follow (sync rebuilds only what changed).
    document.addEventListener('hawiya:preview', function () {
      if (els.panel.hidden) return;
      sync();
    });
    sync();
  }

  H.screens = { sync: sync };
  H.state.whenReady(init);
})();
