/*
 * The «Screens» panel (catalog plan, phases 1 and 2, 2026-12-07): what a project is made of, beyond its look. The user
 * picks what they are building (the domains of the chosen project type: a store, a company website, delivery…), keeps
 * or drops its screens and features, and picks each screen's form among the ones the preview draws; «Show» opens that
 * screen in its example. The choice goes into the identity (extensions.blueprint) and the pack (DESIGN.md «Screens»,
 * the description). A screen's forms are parts of the store and payment or of the account screens, so this panel and
 * the catalog's panels set the same values. A domain's content loads the first time it is chosen (or found in the
 * saved identity); the panel and the files show it once it is there.
 * Browser only: loads after state.js, preview.js, project-type.js, the elements' panels (site.js, account.js) and
 * blueprints.js, before dock.js.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var els = {};
  var built = null; // the domain and language the lists were built for

  function t(key) {
    return H.i18n.t(key);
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
    if (scr.variants) {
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

  function build(domain) {
    var b = H.blueprints.get(domain);
    var L = uiLang();
    built = domain + ':' + L;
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
    var type = H.projectType ? H.projectType.chosen() : '';
    var offered = H.blueprints.forType(type);
    els.other.hidden = offered.length > 0;
    els.body.hidden = !offered.length;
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
    if (built !== domain + ':' + uiLang()) build(domain);
    var b = H.blueprints.get(domain);
    var identity = H.state.identity();
    b.screens.forEach(function (scr) {
      var row = els.list.querySelector('[data-screen="' + scr.id + '"]');
      if (!row) return;
      var keep = c.screens.indexOf(scr.id) !== -1;
      row.querySelector('[data-screen-keep]').checked = keep;
      row.toggleAttribute('data-dropped', !keep);
      var value = current(scr, identity);
      Array.prototype.forEach.call(row.querySelectorAll('[data-screen-form]'), function (opt) {
        H.choice.mark(opt, opt.getAttribute('data-screen-form') === value);
      });
    });
    Array.prototype.forEach.call(els.features.querySelectorAll('[data-feature]'), function (box) {
      box.checked = c.features.indexOf(box.getAttribute('data-feature')) !== -1;
    });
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
      els.domain.removeAttribute('data-for');
      sync();
    });
    sync();
  }

  H.screens = { sync: sync };
  H.state.whenReady(init);
})();
