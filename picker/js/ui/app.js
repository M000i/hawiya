/*
 * Quick controls (color and font) on top of the real choices (task 2.5): every control edits
 * H.state (one template per element plus adjustments), so each change is part of the identity that is saved
 * as the draft. The full galleries replace these controls in tasks 2.8 to 2.13.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var t = H.i18n.t;

  // Labels are i18n keys (picker/i18n/); the text follows the interface language.
  var SWATCHES = [
    { value: '#2563eb', key: 'color.blue' },
    { value: '#0f766e', key: 'color.teal' },
    { value: '#7c3aed', key: 'color.violet' },
    { value: '#b91c1c', key: 'color.red' },
    { value: '#1f2937', key: 'color.charcoal' }
  ];

  var els = {};

  /* The full-screen key (owner, 2026-11-30: «an experience close to 100%»): the preview section, with its keys, covers
     the screen, so a phone or a computer shows at a size that reads; the key again, or Esc outside the example, comes
     back. The example is drawn again for the window's new height (preview.js). */
  function wireFull() {
    var key = document.getElementById('stage-full');
    var wrap = document.getElementById('preview-wrap');
    if (!key || !wrap) return;
    function set(on) {
      wrap.classList.toggle('is-full', on);
      document.documentElement.classList.toggle('pk-full', on);
      key.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) key.setAttribute('data-i18n', 'preview.fullExit');
      else key.setAttribute('data-i18n', 'preview.full');
      key.textContent = t(key.getAttribute('data-i18n'));
    }
    key.addEventListener('click', function () {
      set(!wrap.classList.contains('is-full'));
      key.focus();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented || !wrap.classList.contains('is-full')) return;
      // Esc inside the example is the example's (a dialog closing) or lets the keyboard out of it first.
      var host = document.getElementById('preview');
      if (e.composedPath && host && e.composedPath().indexOf(host) !== -1) return;
      set(false);
      key.focus();
    });
  }

  function isHex(v) {
    return /^#[0-9a-f]{6}$/i.test(v);
  }

  function template(element, id) {
    return H.library.find(element, id);
  }

  // The families a font template names, without the spaces around them (task 9.2, CHG-8, R-109); H.fonts.load
  // skips a device font, which has no Google Fonts file.
  function families(fontTemplate) {
    var ex = fontTemplate.extras || {};
    var names = [];
    [ex.arabic, ex.latin, ex.headingArabic, ex.headingLatin, ex.numeralsFont].forEach(function (n) {
      if (typeof n === 'string' && n.trim() && names.indexOf(n.trim()) === -1) names.push(n.trim());
    });
    return names;
  }

  function cssFamily(fontTemplate) {
    var device = H.generate && H.generate.deviceFont;
    return (
      families(fontTemplate)
        .map(function (n) {
          return typeof device === 'function' && device(n) ? n : '"' + n + '"'; // a device font stays unquoted
        })
        .join(', ') + ', system-ui, sans-serif'
    );
  }

  function buildSwatches() {
    SWATCHES.forEach(function (s, i) {
      var label = document.createElement('label');
      label.className = 'swatch';
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'color';
      input.value = s.value;
      input.id = 'swatch-' + i;
      input.setAttribute('data-i18n-attr', 'aria-label:' + s.key);
      var dot = document.createElement('span');
      dot.style.background = s.value;
      dot.setAttribute('data-i18n-attr', 'title:' + s.key);
      label.appendChild(input);
      label.appendChild(dot);
      els.swatches.appendChild(label);
    });
  }

  function buildFonts() {
    // The quick font choice lists the fonts available now (the starter ones until the fonts gallery is opened).
    H.library.view().templates.fonts.forEach(function (f) {
      var label = document.createElement('label');
      label.className = 'font-option';
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'font';
      input.value = f.id;
      var sample = document.createElement('span');
      sample.className = 'font-sample';
      sample.style.fontFamily = cssFamily(f);
      sample.setAttribute('data-i18n', 'font.sample');
      var name = document.createElement('span');
      name.className = 'font-label';
      name.textContent = families(f).join(' + '); // font family names are the same in both languages
      label.appendChild(input);
      label.appendChild(sample);
      label.appendChild(name);
      els.fonts.appendChild(label);
      H.fonts.observe(label, families(f)); // its files load when it comes on screen (task 2.11)
    });
  }

  /* What the controls show, read from the built identity (never from stored values). */
  function view() {
    var c = H.state.choices();
    var id = H.state.identity();
    return {
      choices: c,
      identity: id,
      color: id.tokens.color.light.primary,
      font: c.selections.fonts.template,
      radius: id.tokens.radius.md
    };
  }

  function syncControls(v) {
    Array.prototype.forEach.call(els.swatches.querySelectorAll('input[name="color"]'), function (r) {
      r.checked = r.value.toLowerCase() === v.color;
    });
    els.colorInput.value = v.color;
    Array.prototype.forEach.call(els.fonts.querySelectorAll('input[name="font"]'), function (r) {
      r.checked = r.value === v.font;
    });
  }

  function render() {
    var v = view();
    syncControls(v);
    // The chosen font is needed for the preview right away.
    H.fonts.load(families(template('fonts', v.font)));
    H.preview.render(v.identity);
    document.dispatchEvent(new CustomEvent('hawiya:change', { detail: H.getState() }));
  }

  H.getState = function () {
    var v = view();
    return { choices: v.choices, color: v.color, font: v.font, radius: v.radius };
  };

  /* Set an adjustment, or drop it when it equals the template's own value. */
  function setOverride(c, element, key, value, templateValue) {
    var s = c.selections[element];
    var ov = s.overrides || {};
    if (value === templateValue) delete ov[key];
    else ov[key] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  function setColor(hex) {
    H.state.change(function (c) {
      var tpl = template('colors', c.selections.colors.template);
      setOverride(c, 'colors', 'primary', hex.toLowerCase(), tpl.tokens.color.primary.$value.hex.toLowerCase());
    });
  }

  function setFont(id) {
    H.state.change(function (c) {
      c.selections.fonts = { template: id };
    });
  }

  // The Stage design (owner's choice, 2026-11-30): the example sits in the stage's window, always in view on every
  // screen. An example taller than the window scrolls inside it, and can be scrolled from the keyboard: the window
  // takes a tab stop while it really scrolls (Safari does not make a scroll box focusable by itself).
  function setupStageWindow() {
    var box = document.getElementById('stage-window');
    // It is also a stop while the example has controls: Enter on it lets the keyboard into the example (preview.js).
    function syncScrollStop() {
      if (box.scrollHeight > box.clientHeight + 1 || H.preview.hasControls()) box.setAttribute('tabindex', '0');
      else box.removeAttribute('tabindex');
    }
    box.addEventListener('keydown', function (e) {
      if (e.target === box && e.key === 'Enter' && H.preview.enter()) e.preventDefault();
    });
    window.addEventListener('resize', syncScrollStop);
    document.addEventListener('hawiya:preview', syncScrollStop);
    document.addEventListener('hawiya:lang', syncScrollStop);
    document.addEventListener('hawiya:dock', syncScrollStop);
    if (window.ResizeObserver) {
      var watch = new window.ResizeObserver(syncScrollStop);
      watch.observe(document.getElementById('preview'));
      watch.observe(box);
    }
    syncScrollStop();
  }

  function init() {
    els.swatches = document.getElementById('swatches');
    els.colorInput = document.getElementById('color-input');
    els.fonts = document.getElementById('fonts');

    buildSwatches();
    buildFonts();
    H.i18n.apply(els.swatches);
    H.i18n.apply(els.fonts);
    H.preview.mount(document.getElementById('preview'));

    els.swatches.addEventListener('change', function (e) {
      if (e.target.name === 'color' && isHex(e.target.value)) setColor(e.target.value);
    });
    els.colorInput.addEventListener('input', function (e) {
      if (isHex(e.target.value)) setColor(e.target.value);
    });
    els.fonts.addEventListener('change', function (e) {
      if (e.target.name === 'font' && template('fonts', e.target.value)) setFont(e.target.value);
    });
    // Preview keys: language and light/dark of the preview only (not the tool, not the identity). Each switch and
    // the scenes are one radiogroup (choice.js).
    Array.prototype.forEach.call(document.querySelectorAll('.preview-wrap .seg'), function (seg) {
      H.choice.group(seg);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-preview-lang]'), function (b) {
      b.addEventListener('click', function () {
        H.preview.setLang(b.getAttribute('data-preview-lang'));
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-preview-mode]'), function (b) {
      b.addEventListener('click', function () {
        H.preview.setMode(b.getAttribute('data-preview-mode'));
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-preview-scene]'), function (b) {
      b.addEventListener('click', function () {
        H.preview.setScene(b.getAttribute('data-preview-scene'));
      });
    });
    wireFull();
    document.addEventListener('hawiya:preview', function (e) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-preview-scene]'), function (b) {
        H.choice.mark(b, b.getAttribute('data-preview-scene') === e.detail.scene);
      });
      // The examples in a device (a phone, a computer, a browser) are layouts in a frame, not device simulations
      // (R-034).
      var scene = H.scenes && H.scenes[e.detail.scene];
      var device = scene && scene.device;
      document.getElementById('approx-badge').hidden = !device;
      document.getElementById('mobile-notice').hidden = device !== 'phone'; // said only where it applies
      Array.prototype.forEach.call(document.querySelectorAll('[data-preview-lang]'), function (b) {
        H.choice.mark(b, b.getAttribute('data-preview-lang') === e.detail.lang);
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-preview-mode]'), function (b) {
        H.choice.mark(b, b.getAttribute('data-preview-mode') === e.detail.mode);
      });
    });
    setupStageWindow();
    // The choices live in a <form> for grouping only: Enter in a text field must not reload the page.
    document.getElementById('controls').addEventListener('submit', function (e) {
      e.preventDefault();
    });
    document.addEventListener('hawiya:state', render);
    document.addEventListener('hawiya:refused', render); // a refused pick: the controls show the identity again

    render();
  }

  /* Safari does not give the focus to a key, a link or a box that is pressed with the pointer; the other browsers do.
     Without it, Esc and the arrows after a press never reach a menu or a dialog of an example, and a dialog has no key
     to give the focus back to. So what was pressed and got no focus of its own gets it here: once the press has begun,
     and at the latest before what it does. A press whose mousedown was prevented keeps the focus where it is. */
  function wirePress() {
    var KEYS = 'a[href], button, input, select, textarea, summary, [tabindex]';
    var down = null;
    function first(e) {
      return (e.composedPath && e.composedPath()[0]) || e.target;
    }
    function give() {
      var n = down;
      down = null;
      if (n && n.isConnected && n.getRootNode().activeElement !== n)
        n.focus({ preventScroll: true, focusVisible: false });
    }
    window.addEventListener('mousedown', function (e) {
      var n = first(e);
      down = !e.defaultPrevented && e.button === 0 && n.closest ? n.closest(KEYS) : null;
      if (down && down.disabled) down = null;
      if (down) setTimeout(give, 0); // after the browser's own part of the mousedown
    });
    window.addEventListener(
      'focusin',
      function (e) {
        if (first(e) === down) down = null;
      },
      true
    );
    window.addEventListener('pointerup', give, true);
    window.addEventListener('click', give, true);
  }

  function boot() {
    wirePress();
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
