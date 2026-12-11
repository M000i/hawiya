/*
 * Fonts gallery and the project language setting (task 2.11, R-043/R-030/R-090/R-094).
 * Browser: window.Hawiya.fonts (the font loader) and window.Hawiya.galleryParts.fonts.
 *
 * Font loader:
 *   fonts.load(families)          adds the Google Fonts stylesheet of each family once (the chosen font, for the preview)
 *   fonts.observe(node, families) loads them only when the node comes on screen (cards)
 *   fonts.requested()             families requested so far
 *   fonts.declare(ref)            (task 6.3, R-103) the size-adjusted Latin family of a font role or pair
 *                                 ({ arabic, latin, latinSizeAdjust }): its @font-face rules are added to the page
 *                                 once (generate.fontFace: the same rules the exported CSS writes) and its name is
 *                                 returned, or null (value 1, one family, no recorded rules). Declared in the
 *                                 document, so the preview's shadow root uses them too.
 * If a stylesheet cannot load (no internet, blocked), the page shows a notice once; text keeps the system fonts
 * that follow every family in the stacks. Family names are checked (letters, digits, spaces, hyphens) before
 * they are put in a URL. A device font (generate.deviceFont: system-ui, BlinkMacSystemFont, ...) has no Google Fonts
 * file, so it is never requested, and names are read without the spaces around them (task 9.2, CHG-8, R-109).
 *
 * Gallery part:
 *   before  the project language setting: Arabic only / English only / bilingual. It chooses the direction
 *           template with that direction (rtl / ltr / both), which sets the identity's language (resolve.js).
 *   cards   only the fonts for the project language: Arabic → fonts for Arabic; English → fonts for English;
 *           bilingual → fonts for both. Each card shows its specimen in the families it names (the Latin part
 *           drawn at the pair's size adjustment, R-090) and its numerals font with the digits it draws (R-094).
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var NAME = /^[A-Za-z0-9](?:[A-Za-z0-9 -]{0,58}[A-Za-z0-9])?$/;
  var requested = {};
  var observer = null;
  var failed = false;

  // The generator's device-font rule (task 9.2, R-109): generate.js loads before any font is requested.
  function deviceFont(name) {
    var g = H.generate && H.generate.deviceFont;
    return typeof g === 'function' && g(name);
  }

  function trimmed(name) {
    return typeof name === 'string' ? name.trim() : name;
  }

  function notify() {
    H.i18n.say(document.getElementById('fonts-offline'), 'fonts.offline');
  }

  function load(families) {
    (families || []).forEach(function (raw) {
      var name = trimmed(raw);
      if (typeof name !== 'string' || !NAME.test(name) || deviceFont(name) || requested[name]) return;
      requested[name] = true;
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      // The weights the family has (400 and 700, and 600 where it exists: labels use it, B-119). One request asks for
      // all of them, so it names only weights that exist: a missing one would fail the whole request.
      var rec = H.data && H.data.fontFaces && H.data.fontFaces[name];
      var weights = [400, 600, 700].filter(function (w) {
        return rec && Array.isArray(rec.weights) ? rec.weights.indexOf(w) !== -1 : w !== 600;
      });
      if (weights.indexOf(400) === -1) weights.unshift(400);
      link.href =
        'https://fonts.googleapis.com/css2?family=' +
        name.replace(/ /g, '+') +
        ':wght@' +
        weights.join(';') +
        '&display=swap';
      link.setAttribute('data-font', name);
      link.addEventListener('error', function () {
        failed = true;
        notify();
      });
      document.head.appendChild(link);
    });
  }

  var declared = {};
  function declare(ref) {
    var g = H.generate && H.generate.fontFace;
    if (typeof g !== 'function') return null;
    var face = g(ref);
    if (!face) return null;
    if (!declared[face.name]) {
      declared[face.name] = true;
      var sheet = document.getElementById('hawiya-font-faces');
      if (!sheet) {
        sheet = document.createElement('style');
        sheet.id = 'hawiya-font-faces';
        document.head.appendChild(sheet);
      }
      sheet.appendChild(document.createTextNode(face.css + '\n'));
    }
    return face.name;
  }

  function observe(node, families) {
    if (typeof IntersectionObserver !== 'function') return load(families);
    if (!observer) {
      observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            observer.unobserve(e.target);
            load(e.target.__hawiyaFamilies);
          });
        },
        { rootMargin: '64px' }
      );
    }
    node.__hawiyaFamilies = families;
    observer.observe(node);
  }

  H.fonts = {
    load: load,
    observe: observe,
    declare: declare,
    requested: function () {
      return Object.keys(requested);
    },
    failed: function () {
      return failed;
    }
  };

  window.addEventListener('offline', notify);

  /* ---------- gallery part ---------- */

  var LANGS = [
    { id: 'ar', dir: 'rtl', key: 'fonts.project.ar' },
    { id: 'en', dir: 'ltr', key: 'fonts.project.en' },
    { id: 'ar+en', dir: 'both', key: 'fonts.project.both' }
  ];

  // A template's extras with its font names read without the spaces around them (task 9.2, R-109).
  var FONT_KEYS = ['arabic', 'latin', 'numeralsFont', 'headingArabic', 'headingLatin'];
  function fontExtras(tpl) {
    var raw = tpl.extras || {};
    var ex = {};
    Object.keys(raw).forEach(function (k) {
      ex[k] = FONT_KEYS.indexOf(k) !== -1 ? trimmed(raw[k]) : raw[k];
    });
    return ex;
  }

  // Every family a font template names: body, heading (task 3.8) and numerals; their files load together (the
  // loader skips a device font).
  function families(tpl) {
    var ex = fontExtras(tpl);
    return [ex.arabic, ex.latin, ex.headingArabic, ex.headingLatin, ex.numeralsFont].filter(function (n, i, all) {
      return typeof n === 'string' && NAME.test(n) && all.indexOf(n) === i;
    });
  }

  // A device font stays unquoted, as CSS reads it (a quoted "system-ui" names no font; task 9.2, like cssFont).
  function stack(names) {
    return names
      .map(function (n) {
        return deviceFont(n) ? n : '"' + n + '"';
      })
      .concat(['system-ui', 'sans-serif'])
      .join(', ');
  }

  /* Is this font for the project language? */
  function fits(tpl, language) {
    var l = (tpl.extras && tpl.extras.languages) || [];
    if (language === 'ar') return l.indexOf('ar') !== -1;
    if (language === 'en') return l.indexOf('en') !== -1;
    return l.indexOf('ar') !== -1 && l.indexOf('en') !== -1;
  }

  function eastern() {
    var s = '';
    for (var i = 0; i < 10; i++) s += String.fromCharCode(0x0660 + i);
    return s;
  }

  function setProjectLanguage(ctx, lang) {
    // The direction templates live in their own data file; load it before choosing one.
    return H.library.load('direction').then(function () {
      var target = null;
      H.library.view().templates.direction.forEach(function (t) {
        if (!target && t.tokens && t.tokens.direction && t.tokens.direction.$value === lang.dir) target = t;
      });
      if (!target) return false;
      return ctx.change(function (c) {
        var keep = c.selections.direction.overrides; // numerals and calendar stay as chosen
        c.selections.direction = { template: target.id };
        if (keep) c.selections.direction.overrides = keep;
      });
    });
  }

  H.galleryParts.fonts = {
    sample: function (tpl, ctx) {
      var ex = fontExtras(tpl);
      var box = ctx.el('span', 'g-sample f-sample');
      var names = families(tpl);
      // A pair with its own heading families shows them first, bold, on the same specimen text (task 3.8).
      [
        [ex.headingArabic, 'ar', 'fonts.specimen.ar'],
        [ex.headingLatin, 'en', 'fonts.specimen.latin']
      ].forEach(function (h) {
        if (typeof h[0] !== 'string' || !NAME.test(h[0])) return;
        var head = ctx.el('span', 'f-heading', ctx.t(h[2]));
        head.setAttribute('lang', h[1]);
        head.setAttribute('data-heading', h[0]);
        head.style.fontFamily = stack([h[0]]);
        box.appendChild(head);
      });
      if (ex.arabic) {
        var a = ctx.el('span', 'f-ar', ctx.t('fonts.specimen.ar'));
        a.setAttribute('lang', 'ar');
        a.style.fontFamily = stack([ex.arabic]);
        box.appendChild(a);
      }
      if (ex.latin && ex.latin !== ex.arabic) {
        var l = ctx.el('span', 'f-latin', ctx.t('fonts.specimen.latin'));
        l.setAttribute('lang', 'en');
        // R-090, R-103 (task 6.3): the Latin family drawn at the pair's size adjustment through the same @font-face
        // rules the exported CSS writes; only without them (no recorded rules) by scaling the font size, never both.
        var adjusted = declare({ arabic: ex.arabic, latin: ex.latin, latinSizeAdjust: ex.latinSizeAdjust });
        l.style.fontFamily = stack(adjusted ? [adjusted, ex.latin] : [ex.latin]);
        if (adjusted) l.setAttribute('data-adjusted-family', adjusted);
        else if (typeof ex.latinSizeAdjust === 'number') l.style.setProperty('--f-adjust', String(ex.latinSizeAdjust));
        l.setAttribute('data-size-adjust', String(ex.latinSizeAdjust));
        box.appendChild(l);
      } else if (ex.latin) {
        var same = ctx.el('span', 'f-latin', ctx.t('fonts.specimen.latin'));
        same.setAttribute('lang', 'en');
        same.style.fontFamily = stack([ex.latin]);
        box.appendChild(same);
      }
      // R-094: the numerals font, with the digits it draws.
      var numerals = typeof ex.numeralsFont === 'string' && NAME.test(ex.numeralsFont) ? ex.numeralsFont : names[0];
      var latinDigits = '0123456789';
      var digits = ctx.el('span', 'f-digits', latinDigits + (ex.easternArabicDigits ? ' ' + eastern() : ''));
      digits.setAttribute('dir', 'ltr');
      digits.style.fontFamily = stack([numerals]);
      digits.setAttribute('data-numerals', numerals);
      box.appendChild(digits);
      var meta = ctx.el('span', 'f-meta', ctx.t('fonts.numerals', { font: numerals }));
      meta.setAttribute('dir', 'auto');
      box.appendChild(meta);
      var fam = ctx.el('span', 'f-families', names.join(' + '));
      fam.setAttribute('dir', 'ltr');
      box.appendChild(fam);
      // Load this font's files only when its card is on screen.
      observe(box, names);
      return box;
    },

    before: function (ctx) {
      var box = ctx.el('div', 'f-project');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'fonts.project.label');
      title.textContent = ctx.t('fonts.project.label');
      box.appendChild(title);
      var seg = H.choice.group(ctx.el('div', 'seg f-langs'));
      seg.setAttribute('data-i18n-attr', 'aria-label:fonts.project.label');
      seg.setAttribute('aria-label', ctx.t('fonts.project.label'));
      LANGS.forEach(function (lang) {
        var b = ctx.el('button');
        b.type = 'button';
        b.setAttribute('data-project-lang', lang.id);
        H.choice.option(b);
        b.setAttribute('data-i18n', lang.key);
        b.textContent = ctx.t(lang.key);
        b.addEventListener('click', function () {
          setProjectLanguage(ctx, lang);
        });
        seg.appendChild(b);
      });
      box.appendChild(seg);
      return box;
    },

    after: function (ctx) {
      var empty = ctx.el('p', 'note f-empty');
      empty.setAttribute('data-i18n', 'fonts.none');
      empty.textContent = ctx.t('fonts.none');
      return empty;
    },

    update: function (panel, ctx) {
      var language = ctx.identity.project.language;
      Array.prototype.forEach.call(panel.querySelectorAll('[data-project-lang]'), function (b) {
        H.choice.mark(b, b.getAttribute('data-project-lang') === language);
      });
      var shown = 0;
      Array.prototype.forEach.call(panel.querySelectorAll('[data-template]'), function (card) {
        var tpl = ctx.template(card.getAttribute('data-template'));
        var ok = !!tpl && fits(tpl, language);
        card.hidden = !ok;
        if (ok) shown++;
      });
      var empty = panel.querySelector('.f-empty');
      if (empty) empty.hidden = shown > 0;
    }
  };
})();
