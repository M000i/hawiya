/*
 * Numbers, dates and currency (add-ons batch 2, Arabic and Saudi). Browser: window.Hawiya.galleryParts.locale.
 * Load core/locale.js (H.locale), library.js, state.js and icons.js first.
 *
 * - Cards: one per template (modern Saudi, official Saudi, classic Saudi, Gulf, Arab), each with a small sample in
 *   its own parts: a price, a date and a phone number, as Arabic text writes them.
 * - Below the cards, one row of choices per part (numerals, calendar, currency, phone, address), each with a live
 *   sample line in the identity's values: a choice is an adjustment of the template (dropped when it equals the
 *   template's own value).
 * - What turns around in Arabic: the identity's mirror and never-mirror lists as icon pairs (as in left-to-right
 *   text, then as in right-to-left text), drawn with the identity's own icons where the set has them.
 * - A note on mixed text: numbers, links, emails and phone numbers stay left to right inside Arabic text.
 *
 * An identity made before the element follows its direction's numerals and calendar and has no currency, phone or
 * address yet (resolve.js, Locale): the panel shows the parts its locale template would give, says so, and the first
 * choice made here writes the locale into the choices (with the numerals and calendar it already had).
 * Every word comes from the dictionaries; values are written as text, the riyal sign as SAMA's SVG (H.locale).
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var PARTS = [
    {
      id: 'numerals',
      key: 'direction.numerals.label',
      sample: { key: 'gallery.locale.sample.number' },
      items: [
        { id: 'latn', key: 'direction.numerals.latn' },
        { id: 'arab', key: 'direction.numerals.arab' }
      ]
    },
    {
      id: 'calendar',
      key: 'direction.calendar.label',
      sample: { key: 'gallery.locale.sample.date' },
      items: [
        { id: 'gregory', key: 'direction.calendar.gregory' },
        { id: 'islamic-umalqura', key: 'direction.calendar.islamic' },
        { id: 'both', key: 'gallery.locale.calendar.both' }
      ]
    },
    {
      id: 'currency',
      key: 'gallery.locale.currency.label',
      sample: { key: 'gallery.locale.sample.price' },
      items: [
        { id: 'symbol', key: 'gallery.locale.currency.symbol' },
        { id: 'abbr', key: 'gallery.locale.currency.abbr' },
        { id: 'code', key: 'gallery.locale.currency.code' },
        { id: 'word', key: 'gallery.locale.currency.word' }
      ]
    },
    {
      id: 'phone',
      key: 'gallery.locale.phone.label',
      sample: { key: 'gallery.locale.sample.phone' },
      items: [
        { id: 'local', key: 'gallery.locale.phone.local' },
        { id: 'intl', key: 'gallery.locale.phone.intl' }
      ]
    },
    {
      id: 'address',
      key: 'gallery.locale.address.label',
      sample: { key: 'gallery.locale.sample.address' },
      items: [
        { id: 'short', key: 'gallery.locale.address.short' },
        { id: 'full', key: 'gallery.locale.address.full' }
      ]
    }
  ];
  // The icon meanings the lists name, with the words for each (the description's own words).
  var MEANING = {
    arrow: 'describe.icon.arrow',
    chevron: 'describe.icon.chevron',
    undo: 'describe.icon.undo',
    redo: 'describe.icon.redo',
    clock: 'describe.icon.clock',
    play: 'describe.icon.play',
    check: 'describe.icon.check',
    media: 'describe.icon.media'
  };

  function own(tpl, part) {
    var l = tpl && tpl.tokens && tpl.tokens.locale;
    return l && l[part] ? l[part].$value : undefined;
  }

  // The five parts as the identity has them; for an identity made before the element, the three new ones its locale
  // template (with its adjustments) would give. present: the identity carries them (they are in its files).
  function current(identity) {
    var out = H.locale.of(identity.extensions);
    if (out.present) return out;
    var s = identity.selections.locale;
    var tpl = s && H.library.find('locale', s.template);
    ['currency', 'phone', 'address'].forEach(function (p) {
      var ov = s && s.overrides && Object.prototype.hasOwnProperty.call(s.overrides, p) ? s.overrides[p] : undefined;
      var v = ov !== undefined ? ov : own(tpl, p);
      if (H.locale.PARTS[p].indexOf(v) !== -1) out[p] = v;
    });
    return out;
  }

  // The locale in the choices: an identity made before the element takes the one it was built with (its numerals and
  // calendar), and the direction's older adjustments of those two go, so the two never disagree (resolve.js).
  function materialize(c, identity) {
    if (!c.selections.locale) {
      var built = identity && identity.selections && identity.selections.locale;
      c.selections.locale = built ? JSON.parse(JSON.stringify(built)) : { template: H.resolve.DEFAULTS.locale };
    }
    var d = c.selections.direction;
    if (d && d.overrides) {
      delete d.overrides.numerals;
      delete d.overrides.calendar;
      if (!Object.keys(d.overrides).length) delete d.overrides;
    }
    return c.selections.locale;
  }

  // One part set on the choices: an adjustment of the template, dropped when it is the template's own value.
  function setPart(c, part, value, identity) {
    var s = materialize(c, identity);
    var tpl = H.library.find('locale', s.template);
    var ov = s.overrides || {};
    if (tpl && own(tpl, part) === value) delete ov[part];
    else ov[part] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  // A sample value as Arabic text writes it, for one part.
  function sampleNode(part, parts) {
    var X = H.locale;
    var S = X.SAMPLE;
    var span;
    if (part === 'currency') return X.moneyNode(document, S.price, 'ar', parts.numerals, parts.currency);
    if (part === 'phone') return X.phoneNode(document, X.phone(S.phone, 'ar', parts.numerals, parts.phone));
    if (part === 'address') return X.addressNode(document, X.address(S.address, 'ar', parts.numerals, parts.address));
    span = document.createElement('span');
    var text =
      part === 'numerals'
        ? X.number(S.number, 'ar', parts.numerals)
        : X.date(new Date(S.date), 'ar', parts.numerals, parts.calendar, { dateStyle: 'long', timeZone: 'UTC' });
    span.textContent = text;
    return span;
  }

  function arabic(node) {
    var b = document.createElement('bdi');
    b.setAttribute('lang', 'ar');
    b.setAttribute('dir', 'rtl');
    b.appendChild(node);
    return b;
  }

  function iconOf(identity, meaning) {
    var tpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    if (!tpl || !H.icons) return null;
    var ext = identity.extensions;
    return H.icons.render(tpl, meaning, { fill: ext.icons.fill, container: 'none', mirror: ext.rtl.mirror });
  }

  // One meaning: its icon as left-to-right text shows it, then as right-to-left text does, and its name.
  function pair(ctx, identity, meaning, mirrored) {
    var box = ctx.el('span', 'lc-pair');
    box.setAttribute('data-meaning', meaning);
    box.setAttribute('data-mirrored', String(mirrored));
    ['ltr', 'rtl'].forEach(function (dir) {
      var icon = iconOf(identity, meaning);
      if (!icon) return;
      var side = ctx.el('span', 'lc-side');
      side.setAttribute('dir', dir);
      side.setAttribute('aria-hidden', 'true');
      side.appendChild(icon);
      box.appendChild(side);
    });
    box.appendChild(ctx.el('span', 'lc-pair-name', ctx.t(MEANING[meaning] || 'describe.icon.media')));
    return box;
  }

  H.galleryParts.locale = {
    setPart: setPart,
    current: current,

    sample: function (tpl, ctx) {
      var box = ctx.el('span', 'g-sample lc-sample');
      box.setAttribute('aria-hidden', 'true');
      box.setAttribute('lang', 'ar');
      box.setAttribute('dir', 'rtl');
      var parts = {};
      H.locale.PART_NAMES.forEach(function (p) {
        parts[p] = own(tpl, p);
      });
      ['currency', 'calendar', 'phone'].forEach(function (p) {
        var line = ctx.el('span', 'lc-line');
        line.setAttribute('data-locale-card', p);
        line.appendChild(sampleNode(p, parts));
        box.appendChild(line);
      });
      return box;
    },

    // A card sets every part (its adjustments cleared); the direction's older numerals and calendar go with it.
    pick: function (c, tpl) {
      c.selections.locale = { template: tpl.id };
      materialize(c, null);
    },

    after: function (ctx) {
      var box = ctx.el('div', 'i-settings lc-settings');
      var older = ctx.el('p', 'note');
      older.setAttribute('data-locale-older', '');
      older.setAttribute('data-i18n', 'gallery.locale.older');
      older.textContent = ctx.t('gallery.locale.older');
      older.hidden = true;
      box.appendChild(older);
      PARTS.forEach(function (part) {
        var row = H.gallery.segment(ctx, {
          key: part.key,
          items: part.items,
          attr: 'data-locale-' + part.id,
          pick: function (v) {
            ctx.change(
              function (c) {
                setPart(c, part.id, v, H.state.identity());
              },
              ['locale']
            );
          }
        });
        row.setAttribute('data-locale-part', part.id);
        var line = ctx.el('p', 'lc-live');
        line.setAttribute('data-locale-sample', part.id);
        var label = ctx.el('span', 'lc-label');
        label.setAttribute('data-i18n', part.sample.key);
        label.textContent = ctx.t(part.sample.key);
        line.appendChild(label);
        line.appendChild(ctx.el('span', 'lc-value'));
        row.appendChild(line);
        box.appendChild(row);
      });

      var mirror = ctx.el('div', 'c-result lc-mirror');
      mirror.setAttribute('data-locale-mirror', '');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'gallery.locale.mirror');
      title.textContent = ctx.t('gallery.locale.mirror');
      mirror.appendChild(title);
      [
        { id: 'mirror', key: 'gallery.locale.mirrored' },
        { id: 'neverMirror', key: 'gallery.locale.notMirrored' }
      ].forEach(function (g) {
        var head = ctx.el('p', 'lc-group');
        head.setAttribute('data-i18n', g.key);
        head.textContent = ctx.t(g.key);
        mirror.appendChild(head);
        var list = ctx.el('div', 'lc-pairs');
        list.setAttribute('data-locale-pairs', g.id);
        mirror.appendChild(list);
      });
      box.appendChild(mirror);

      var mixed = ctx.el('p', 'note');
      mixed.setAttribute('data-locale-mixed', '');
      mixed.setAttribute('data-i18n', 'gallery.locale.mixed');
      mixed.textContent = ctx.t('gallery.locale.mixed');
      box.appendChild(mixed);
      return box;
    },

    update: function (panel, ctx) {
      var identity = ctx.identity;
      var parts = current(identity);
      var older = panel.querySelector('[data-locale-older]');
      if (older) older.hidden = parts.present;
      PARTS.forEach(function (part) {
        Array.prototype.forEach.call(panel.querySelectorAll('[data-locale-' + part.id + ']'), function (b) {
          H.choice.mark(b, b.getAttribute('data-locale-' + part.id) === parts[part.id]);
        });
        var value = panel.querySelector('[data-locale-sample="' + part.id + '"] .lc-value');
        if (!value) return;
        value.textContent = '';
        value.appendChild(arabic(sampleNode(part.id, parts)));
      });
      ['mirror', 'neverMirror'].forEach(function (k) {
        var list = panel.querySelector('[data-locale-pairs="' + k + '"]');
        if (!list) return;
        list.textContent = '';
        (identity.extensions.rtl[k] || []).forEach(function (m) {
          list.appendChild(pair(ctx, identity, m, k === 'mirror'));
        });
      });
    }
  };
})();
