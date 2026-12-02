/*
 * The app kit (add-ons batch 6, «تطبيقات الجوال»): one way to write a phone app's screens, drawn as iOS or as Android
 * (Material Design 3) or in the identity's own neutral look, as the identity's app shell says. Browser:
 * window.Hawiya.appKit. Load scenes/devices.js first (the iPhone and Android frames, the .ios-* and .md-* blocks).
 * Not an example: preview.js gives every scene ctx.app = appKit.make(ctx, parts) and puts appKit.css in the styles of
 * every scene in a device; a panel passes a small ctx of its own.
 *
 * What the identity says (preview.js, appOf; the defaults below for an identity made before the elements):
 *   ctx.app.shell  { platform: ios | android | unified, nav: tabbar | tabbar-fab | drawer | top-tabs,
 *                    header: large | inline | centered, sheet: half | full | card, list: inset | plain | cards,
 *                    swipe: on | off, refresh: on | off, haptics: none | light | rich, touch: 44 | 48 }
 *   ctx.app.icon   { icon: gradient | flat | glyph-on-color | letter | outline, splash: logo | brand-fill | shapes,
 *                    notification: standard | rich, glyph: check | home | bell | clock | play | user }
 * unified is the identity's own look inside the iPhone: the Material blocks' structure (.md-*) with the identity's
 * radii, borders and fills (.un-screen), neither Apple's nor Google's.
 *
 * The functions (k: the data-k of a key, so a redraw keeps the focus on it):
 *   app.frame({ screen, label, bar })      the iPhone (ios, unified) or the Android phone (android) around the screen
 *   app.screen({ grouped, className })    the app's whole screen: .ios-screen, or .md-screen (+ .un-screen), with
 *                     data-platform, data-nav, data-touch and the tonal colors (tones below) as variables
 *   app.header(title, { back, backLabel, actions: [{ label, icon, run, k }], k, size })
 *                     the bar at the top: iOS's navigation bar (the title in the middle; a large title goes in the page,
 *                     app.body), Material's top app bar (small: the title at the start; center-aligned; large: under the
 *                     bar). With the drawer nav and no back key, its first key opens the drawer.
 *   app.body(nodes, { title, k, bare, notabs, onRefresh(state) })
 *                     the page's scrolling area (data-scroll k), the large title first when the header is large; with
 *                     refresh on and onRefresh: pull to refresh (drag the page down from its top, or the «Refresh» key
 *                     that shows on keyboard focus): a spinner, then onRefresh(state) and a redraw.
 *   app.nav(items, active, onPick, { label, fab: { label, icon, run, k } })   items [{ label, icon, badge, k }]
 *                     tabbar: iOS's floating tab bar, Material's navigation bar (a pill behind the active icon) or the
 *                     identity's flat bar; tabbar-fab: the same with a floating action key; drawer: the navigation
 *                     drawer, opened by the header's menu key; top-tabs: tabs under the header. Arrow keys move.
 *   app.sheet(content, { title, onClose, k, kind, actions, label })
 *                     a sheet from the bottom: half (its handle grows it to full), full or card; a modal dialog: the
 *                     focus moves in and stays (Tab cycles), Esc and the scrim close it, dragging its handle down closes
 *                     it. → an .app-overlay node (scrim + sheet)
 *   app.list(rows, { caption, foot, k, style, label })   rows [{ title, sub, value, icon, run, k, chevron, trailing,
 *                     actions: [{ label, icon, tone: danger | primary | neutral, run }] }]
 *                     inset grouped, plain or cards. With swipe on, a row with actions shows them when swiped toward
 *                     the start, or from its «⋯» key (the same actions for the keyboard); Esc hides them.
 *   app.switch(on, { label, labelledby, k, onChange(on) }), app.segmented(items, active, onPick, { label, k }),
 *   app.chips(items, active, onPick, { label, k }), app.search(value, onInput, { label, placeholder, k }),
 *   app.button(label, { kind: filled | tonal | text, wide, run, k, icon })
 *   app.toast(text, { title, action: { label, run, k }, k })   the banner at the top (iOS) or the snackbar (Android,
 *                     unified); role status
 *   app.alert(title, body, actions, { onClose, k })   actions [{ label, run, tone: cancel | danger | default, k }]: iOS's
 *                     alert or Material's dialog. → an .app-overlay node
 *   app.fab(label, icon, run, { extended, k })
 *   app.haptic(kind, k)   kind: selection | success | impact | warning. none: nothing; light: selection and success;
 *                     rich: every kind. It shows a small pulse on the control (data-k k) so the choice can be seen on a
 *                     computer (a still ring under reduced motion), and calls navigator.vibrate only on Android, in a
 *                     real browser where it exists (never on the review page, never under automation).
 *   app.appIcon({ size, label, shape }), app.splash({ name }), app.home({ widget: { title, value, sub }, badge }),
 *   app.lock({ notification }), app.notification({ title, body, image, actions, style, time })
 *                     the app icon from the identity (its colors, a glyph of its icon set or its first letter; the iOS
 *                     squircle or Android's circle), the splash screen, the home screen with the icon and a widget, and
 *                     the lock screen with a notification (rich: a picture and actions).
 * The kit keeps its own state in ctx.state (keys starting with «app»): appDrawer, appSwipe, appSheetFull,
 * appRefreshing, appPulse.
 *
 *   (The icon's colors come from ctx.brandColors, the light mode's colors, and ctx.ramps: the same in both modes.)
 *
 *   appKit.tones(colors, ramps, mode, level)   → { vars: [[name, value]], pairs: [[text, background, name]] }
 *                     Material's tonal colors from the identity's colors and ramps (core/modes.js derives them):
 *                     primary and secondary containers, five surface containers, the inverse surface; each text color
 *                     reaches the project's contrast level (AA 4.5:1, AAA 7:1) on its backgrounds (pairs lists them).
 *
 * Sample words in both preview languages (TEXT). Text-only DOM, logical properties, only the identity's CSS variables
 * and the ones this kit sets.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});

  var TEXT = {
    ar: {
      close: 'إغلاق',
      back: 'رجوع',
      menu: 'القائمة',
      more: 'إجراءات «{name}»',
      refresh: 'تحديث',
      refreshing: 'جارٍ التحديث…',
      refreshed: 'تم التحديث',
      grow: 'كبّر الورقة',
      shrink: 'صغّر الورقة',
      now: 'الآن',
      nav: 'التنقل',
      home: 'الشاشة الرئيسية',
      lock: 'شاشة القفل',
      splash: 'شاشة البداية',
      picture: 'صورة',
      widget: 'أداة {name}',
      icon: 'أيقونة {name}'
    },
    en: {
      close: 'Close',
      back: 'Back',
      menu: 'Menu',
      more: 'Actions for “{name}”',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      refreshed: 'Updated',
      grow: 'Expand the sheet',
      shrink: 'Shrink the sheet',
      now: 'now',
      nav: 'Navigation',
      home: 'Home screen',
      lock: 'Lock screen',
      splash: 'Splash screen',
      picture: 'Picture',
      widget: '{name} widget',
      icon: '{name} icon'
    }
  };

  // The parts of the default templates (resolve.DEFAULTS: shell-ios, icon-gradient), for an identity made before the
  // elements: «آيفون أصلي», today's look.
  var SHELL_DEFAULT = {
    platform: 'ios',
    nav: 'tabbar',
    header: 'large',
    sheet: 'half',
    list: 'inset',
    swipe: 'on',
    refresh: 'on',
    haptics: 'light',
    touch: '44'
  };
  var ICON_DEFAULT = { icon: 'gradient', splash: 'logo', notification: 'standard', glyph: 'check' };
  var GLYPHS = ['check', 'home', 'bell', 'clock', 'play', 'user'];
  // Haptic patterns (ms) for navigator.vibrate, and which kinds each level plays.
  var PATTERN = { selection: 8, success: [10, 40, 12], impact: 16, warning: [20, 60, 20] };
  var PLAYS = { none: [], light: ['selection', 'success'], rich: ['selection', 'success', 'impact', 'warning'] };
  // The other apps on the home screen (the device kit's glyphs and names).
  var HOME_APPS = ['mail', 'photos', 'calendar', 'music', 'notes', 'messages', 'browser', 'settings'];
  var DOCK_APPS = ['messages', 'browser', 'mail', 'music'];
  // Their tiles take the identity's colors (the device kit's tones).
  var TONE = {
    mail: 'secondary',
    photos: 'warning',
    calendar: 'danger',
    music: 'danger',
    notes: 'warning',
    messages: 'success',
    browser: 'info',
    settings: 'neutral'
  };
  var vibrations = 0; // how many times the kit called navigator.vibrate (tests: never under automation)

  /* ---------- colors ---------- */

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function hex(c) {
    return (
      '#' +
      c
        .map(function (x) {
          var v = Math.max(0, Math.min(255, Math.round(x))).toString(16);
          return v.length === 1 ? '0' + v : v;
        })
        .join('')
    );
  }
  // b mixed into a by t (0 → a, 1 → b), in sRGB like color-mix(in srgb, ...).
  function mix(a, b, t) {
    var x = rgb(a);
    var y = rgb(b);
    return hex([0, 1, 2].map(lerp));
    function lerp(i) {
      return x[i] + (y[i] - x[i]) * t;
    }
  }
  function lum(h) {
    return rgb(h)
      .map(function (c8) {
        var c = c8 / 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      })
      .reduce(function (s, c, i) {
        return s + c * [0.2126, 0.7152, 0.0722][i];
      }, 0);
  }
  function ratio(a, b) {
    var x = lum(a);
    var y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  // The first candidate that reads on every background at the level, else black or white, whichever reads better.
  function textOn(backs, candidates, min) {
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (
        c &&
        backs.every(function (b) {
          return ratio(c, b) >= min;
        })
      )
        return c;
    }
    var worst = function (c) {
      return Math.min.apply(
        null,
        backs.map(function (b) {
          return ratio(c, b);
        })
      );
    };
    return worst('#000000') >= worst('#ffffff') ? '#000000' : '#ffffff';
  }

  /* Material's tonal colors (m3.material.io: color roles) from the identity's colors in a mode and its three ramps
     (11 steps, 50 → 950). */
  function tones(c, ramps, mode, level) {
    var min = level === 'AAA' ? 7 : 4.5;
    var P = ramps.primary;
    var S = ramps.secondary;
    var N = ramps.neutral;
    var dark = mode === 'dark';
    var bg = c.background;
    var tint = mix(dark ? N[8] : N[2], dark ? P[8] : P[2], 0.35);
    var s = dark
      ? [mix(bg, '#000000', 0.3), mix(bg, tint, 0.3), mix(bg, tint, 0.45), mix(bg, tint, 0.6), mix(bg, tint, 0.75)]
      : [bg, mix(bg, tint, 0.25), mix(bg, tint, 0.4), mix(bg, tint, 0.55), mix(bg, tint, 0.7)];
    var onSurface = textOn(s, [c.onSurface], min);
    var onSV = textOn(s, [c.mutedText].concat(dark ? [N[3], N[2], N[1]] : [N[7], N[8], N[9]], [onSurface]), min);
    var pc = dark ? P[8] : P[1];
    var onPc = textOn([pc], dark ? [P[1], P[0]] : [P[9], P[10]], min);
    var sc = dark ? S[8] : S[1];
    var onSc = textOn([sc], dark ? [S[1], S[0]] : [S[9], S[10]], min);
    var inv = dark ? N[1] : N[9];
    var onInv = textOn([inv], dark ? [N[9], N[10]] : [N[1], N[0]], min);
    var invP = textOn([inv], dark ? [P[7], P[8], P[9]] : [P[3], P[2], P[1]], min);
    var pText = textOn(s, [c.accentText].concat(dark ? [P[3], P[2], P[1]] : [P[7], P[8], P[9]], [onSurface]), min);
    // Lines that mark a control (the switch's track, an outlined chip): 3:1 on the containers (WCAG 1.4.11).
    var outline = textOn(s, dark ? [N[4], N[3], N[2]] : [N[5], N[6], N[7]], 3);
    var vars = [
      ['--md-pc', pc],
      ['--md-on-pc', onPc],
      ['--md-sc', sc],
      ['--md-on-sc', onSc],
      ['--md-s0', s[0]],
      ['--md-s1', s[1]],
      ['--md-s2', s[2]],
      ['--md-s3', s[3]],
      ['--md-s4', s[4]],
      ['--md-on-s', onSurface],
      ['--md-on-sv', onSV],
      ['--md-outline', outline],
      ['--md-outline-v', c.border],
      ['--md-inv', inv],
      ['--md-on-inv', onInv],
      ['--md-inv-p', invP],
      ['--md-p-text', pText]
    ];
    var pairs = [
      [onPc, pc, 'on primary container'],
      [onSc, sc, 'on secondary container'],
      [onInv, inv, 'inverse on surface'],
      [invP, inv, 'inverse primary']
    ];
    s.forEach(function (b, i) {
      pairs.push([onSurface, b, 'on surface / container ' + i]);
      pairs.push([onSV, b, 'on surface variant / container ' + i]);
      pairs.push([pText, b, 'primary text / container ' + i]);
    });
    return { vars: vars, pairs: pairs, outline: outline, containers: s };
  }

  // The app icon's own colors: the brand's primary and secondary (the light mode's, so the icon is the same in light and
  // dark mode: it is a picture) and tones of their ramps.
  function iconColors(light, ramps) {
    var a = light.primary;
    var b = light.secondary;
    var on = textOn([a, b], ['#ffffff', '#000000'], 3);
    return {
      '--ai-a': a,
      '--ai-b': b,
      '--ai-on': on,
      '--ai-soft': ramps.primary[1],
      '--ai-deep': textOn([ramps.primary[1]], [ramps.primary[7], ramps.primary[8], ramps.primary[9]], 3),
      '--ai-paper': ramps.neutral[0],
      '--ai-ink': textOn([ramps.neutral[0]], [ramps.primary[6], ramps.primary[7], ramps.primary[8]], 3)
    };
  }

  /* ---------- the kit for one drawing ---------- */

  function make(ctx, parts) {
    parts = parts || {};
    var shell = {};
    var icon = {};
    Object.keys(SHELL_DEFAULT).forEach(function (k) {
      shell[k] = parts.shell && parts.shell[k] != null ? String(parts.shell[k]) : SHELL_DEFAULT[k];
    });
    Object.keys(ICON_DEFAULT).forEach(function (k) {
      icon[k] = parts.icon && parts.icon[k] != null ? String(parts.icon[k]) : ICON_DEFAULT[k];
    });
    // Whether the identity's files carry them (an identity made before the elements: the defaults, not present).
    shell.present = !!(parts.shell && parts.shell.present);
    icon.present = !!(parts.icon && parts.icon.present);
    var T = TEXT[ctx.lang] || TEXT.ar;
    var P = shell.platform;
    var md = P !== 'ios'; // Android and the unified look draw Material's structure
    var st = ctx.state || {};
    var D = H.devices;
    var rtl = ctx.lang !== 'en';
    var dragAt = 0; // when a drag ended: the click that follows it is not a tap
    var tonesCache = null;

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
    function button(cls, text, k) {
      var b = key(el('button', cls, text), k);
      b.type = 'button';
      return b;
    }
    function fill(s, v) {
      return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
        return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
      });
    }
    function iconOf(x) {
      if (x && typeof x === 'object') return x;
      return x ? ctx.icon(x) : null;
    }
    function glyph(name) {
      return D ? D.glyph(name) : el('span');
    }
    function set(patch) {
      if (typeof ctx.set === 'function') ctx.set(patch);
    }
    function keep(patch) {
      if (typeof ctx.keep === 'function') ctx.keep(patch);
      else
        Object.keys(patch).forEach(function (k) {
          st[k] = patch[k];
        });
    }
    // Once the next drawing is on screen: the focus on the key named k. Called before the change that redraws, while
    // node is still on screen: the drawing that replaces it is in the same root.
    function focusLater(node, k) {
      var r = node.isConnected ? node.getRootNode() : null;
      Promise.resolve().then(function () {
        var n = r && r.querySelector ? r.querySelector('[data-k="' + k + '"]') : null;
        if (n) n.focus({ preventScroll: true });
      });
    }
    function focusables(box) {
      return Array.prototype.filter.call(
        box.querySelectorAll('button, input, select, textarea, a[href], [tabindex]'),
        function (n) {
          return !n.disabled && n.tabIndex !== -1 && !n.closest('[inert]');
        }
      );
    }
    // A modal box keeps the focus: Tab and Shift+Tab cycle inside it.
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = focusables(box);
        if (!list.length) return;
        var r = box.getRootNode();
        var at = list.indexOf(r.activeElement);
        if (e.shiftKey && at <= 0) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && at === list.length - 1) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    // A box that has just come on screen (not one drawn again) takes the focus on its first key.
    function focusFirst(box, prefer) {
      Promise.resolve().then(function () {
        if (!box.isConnected || box.classList.contains('dv-still')) return;
        var r = box.getRootNode();
        if (r.activeElement && box.contains(r.activeElement)) return;
        var n = (prefer && box.querySelector(prefer)) || focusables(box)[0];
        if (n) n.focus({ preventScroll: true });
      });
    }

    var app = {
      shell: shell,
      icon: icon,
      platform: P,
      text: T,
      tones: function () {
        if (!tonesCache && ctx.colors && ctx.ramps)
          tonesCache = tones(ctx.colors, ctx.ramps, ctx.mode, ctx.contrastLevel || 'AA');
        return tonesCache;
      }
    };

    /* ---- haptics ---- */

    app.haptic = function (kind, k) {
      if ((PLAYS[shell.haptics] || []).indexOf(kind) === -1) return false;
      if (k) keep({ appPulse: { k: k, kind: kind, at: Date.now() } });
      var nav = root.navigator;
      if (P === 'android' && ctx.live && nav && typeof nav.vibrate === 'function' && !nav.webdriver) {
        try {
          nav.vibrate(PATTERN[kind] || 10);
          vibrations++;
        } catch (e) {
          /* not allowed here */
        }
      }
      return true;
    };
    // The pulse waits for the drawing that follows the touch (the key is drawn again with the same data-k).
    function pulse(out) {
      var p = st.appPulse;
      if (!p || !ctx.live) return;
      Promise.resolve().then(function () {
        if (!out.isConnected || st.appPulse !== p) return;
        st.appPulse = null;
        if (Date.now() - p.at > 700) return;
        var n = out.querySelector('[data-k="' + p.k + '"]');
        if (!n) return;
        n.classList.add('app-pulse');
        n.setAttribute('data-haptic', p.kind);
        setTimeout(function () {
          n.classList.remove('app-pulse');
        }, 450);
      });
    }

    /* ---- the frame and the screen ---- */

    app.frame = function (o) {
      o = o || {};
      var out = P === 'android' ? ctx.android(o) : ctx.phone(o);
      pulse(out);
      return out;
    };

    app.screen = function (o) {
      o = o || {};
      var s = el(
        'div',
        (md ? 'md-screen' : 'ios-screen') +
          (P === 'unified' ? ' un-screen' : '') +
          (!md && o.grouped ? ' ios-grouped' : '') +
          ' app-screen' +
          (o.className ? ' ' + o.className : '')
      );
      s.setAttribute('data-platform', P);
      s.setAttribute('data-nav', shell.nav);
      s.setAttribute('data-touch', shell.touch);
      s.style.setProperty('--app-touch', shell.touch + 'px');
      var tn = app.tones();
      if (tn)
        tn.vars.forEach(function (v) {
          s.style.setProperty(v[0], v[1]);
        });
      // Esc closes what the kit opened: the drawer, then a row's actions.
      s.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        if (st.appDrawer) {
          e.preventDefault();
          focusLater(s, 'app-menu');
          set({ appDrawer: false });
        } else if (st.appSwipe) {
          var k = st.appSwipe;
          e.preventDefault();
          focusLater(s, k + '-more');
          set({ appSwipe: null });
        }
      });
      return s;
    };

    /* ---- the header ---- */

    function round(label, node, k, run) {
      var b = button(md ? 'md-icon-btn' : 'ios-round', null, k);
      b.setAttribute('aria-label', label);
      if (node) b.appendChild(node);
      if (typeof run === 'function')
        b.addEventListener('click', function (e) {
          run(e);
        });
      return b;
    }

    app.header = function (title, o) {
      o = o || {};
      var size = o.size || shell.header;
      var lead = el('div', md ? 'md-topbar-side' : 'ios-nav-side');
      var trail = el('div', md ? 'md-topbar-side' : 'ios-nav-side');
      if (typeof o.back === 'function') {
        lead.appendChild(round(o.backLabel || T.back, glyph('back'), o.k ? o.k + '-back' : 'app-back', o.back));
      } else if (shell.nav === 'drawer') {
        var m = round(T.menu, iconOf('menu'), 'app-menu', function () {
          set({ appDrawer: true });
        });
        m.setAttribute('aria-expanded', String(!!st.appDrawer));
        m.setAttribute('aria-haspopup', 'dialog');
        lead.appendChild(m);
      }
      (o.actions || []).forEach(function (a, i) {
        trail.appendChild(round(a.label, iconOf(a.icon), a.k || 'app-act-' + i, a.run));
      });
      var bar;
      if (!md) {
        bar = el('div', 'ios-nav app-header');
        bar.appendChild(lead);
        var t = el('h1', 'ios-nav-title', size === 'large' ? '' : title);
        if (size === 'large') t.setAttribute('aria-hidden', 'true');
        bar.appendChild(t);
        bar.appendChild(trail);
      } else {
        bar = el('div', 'md-topbar app-header');
        bar.setAttribute('data-size', size === 'centered' ? 'center' : size === 'large' ? 'large' : 'small');
        bar.appendChild(lead);
        var h = el('h1', 'md-topbar-title', size === 'large' ? '' : title);
        if (size === 'large') h.setAttribute('aria-hidden', 'true');
        bar.appendChild(h);
        bar.appendChild(trail);
      }
      bar.setAttribute('data-header', size);
      return bar;
    };

    /* ---- the page ---- */

    app.body = function (nodes, o) {
      o = o || {};
      var k = o.k || 'app-body';
      var b = el('div', (md ? 'md-scroll' : 'ios-scroll') + ' app-body');
      b.setAttribute('data-scroll', k);
      if (o.bare) b.classList.add('app-body--bare');
      if (o.notabs) b.classList.add('app-body--notabs');
      var refresh = typeof o.onRefresh === 'function' && shell.refresh === 'on';
      if (refresh) pullToRefresh(b, k, o);
      if (o.title && shell.header === 'large' && !o.bare)
        b.appendChild(el('h1', md ? 'md-large-title' : 'ios-large', o.title));
      [].concat(nodes || []).forEach(function (n) {
        if (n) b.appendChild(n);
      });
      return b;
    };

    function pullToRefresh(b, k, o) {
      var busy = st.appRefreshing === k;
      b.setAttribute('data-pull', busy ? 'busy' : 'idle');
      var ind = el('div', 'app-pull');
      ind.setAttribute('aria-hidden', 'true');
      ind.appendChild(el('span', 'app-spin'));
      b.appendChild(ind);
      var said = el('span', 'hw-sr', busy ? T.refreshing : st.appRefreshed === k ? T.refreshed : '');
      said.setAttribute('role', 'status');
      b.appendChild(said);
      var again = button('app-refresh-key', T.refresh, k + '-refresh');
      again.addEventListener('click', start);
      b.appendChild(again);
      function start() {
        if (st.appRefreshing) return;
        app.haptic('impact', k + '-refresh');
        set({ appRefreshing: k, appRefreshed: null });
        if (typeof ctx.later === 'function')
          ctx.later(900, function (s) {
            s.appRefreshing = null;
            s.appRefreshed = k;
            o.onRefresh(s);
          });
      }
      var y0 = null;
      var pulled = 0;
      var id = null;
      b.addEventListener('pointerdown', function (e) {
        if (busy || b.scrollTop > 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
        y0 = e.clientY;
        pulled = 0;
        id = e.pointerId;
      });
      b.addEventListener('pointermove', function (e) {
        if (y0 === null || e.pointerId !== id) return;
        var dy = e.clientY - y0;
        if (!pulled && dy < 8) {
          if (dy < -4) y0 = null;
          return;
        }
        if (!pulled && b.setPointerCapture) b.setPointerCapture(id);
        pulled = Math.max(1, Math.min(110, dy * 0.55));
        b.style.setProperty('--app-pull', pulled + 'px');
        b.setAttribute('data-pull', pulled >= 64 ? 'ready' : 'pulling');
      });
      function end() {
        if (y0 === null) return;
        y0 = null;
        if (!pulled) return;
        dragAt = Date.now();
        var go = pulled >= 64;
        pulled = 0;
        b.style.removeProperty('--app-pull');
        b.setAttribute('data-pull', 'idle');
        if (go) start();
      }
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      b.addEventListener(
        'click',
        function (e) {
          if (Date.now() - dragAt < 350) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true
      );
    }

    /* ---- navigation ---- */

    function arrows(keys, i, pickAt) {
      return function (e) {
        var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, Home: 'first', End: 'last' }[e.key];
        if (!by) return;
        e.preventDefault();
        var to = by === 'first' ? 0 : by === 'last' ? keys.length - 1 : (i + by + keys.length) % keys.length;
        pickAt(to);
      };
    }

    app.nav = function (items, active, onPick, o) {
      o = o || {};
      var wrap = el('div', 'app-navwrap');
      var label = o.label || T.nav;
      function pick(i) {
        if (typeof onPick === 'function') onPick(i);
      }
      if (shell.nav === 'tabbar' || shell.nav === 'tabbar-fab') {
        var bar = el('nav', md ? 'md-navbar app-nav' : 'ios-tabbar sc-tabs app-nav');
        bar.setAttribute('aria-label', label);
        items.forEach(function (it, i) {
          var b = button(md ? 'md-nav-item' : 'ios-tab', null, it.k || 'app-tab-' + i);
          var ic = el('span', md ? 'md-nav-pill' : 'app-tab-icon');
          var g = iconOf(it.icon);
          if (g) ic.appendChild(g);
          if (it.badge) ic.appendChild(el('b', md ? 'md-badge' : 'app-badge', ctx.num ? ctx.num(it.badge) : it.badge));
          b.appendChild(ic);
          b.appendChild(el('span', null, it.label));
          if (i === active) b.setAttribute('aria-current', 'page');
          b.addEventListener('click', function () {
            pick(i);
          });
          bar.appendChild(b);
        });
        wrap.appendChild(bar);
        if (shell.nav === 'tabbar-fab' && o.fab) wrap.appendChild(app.fab(o.fab.label, o.fab.icon, o.fab.run, o.fab));
        return wrap;
      }
      if (shell.nav === 'top-tabs') {
        var strip = el('div', md ? 'md-tabs app-nav' : 'app-toptabs app-nav');
        strip.setAttribute('role', 'tablist');
        strip.setAttribute('aria-label', label);
        var keys = [];
        items.forEach(function (it, i) {
          var t = button(md ? 'md-tab' : 'app-toptab', it.label, it.k || 'app-tab-' + i);
          t.setAttribute('role', 'tab');
          t.setAttribute('aria-selected', String(i === active));
          t.tabIndex = i === active ? 0 : -1;
          t.addEventListener('click', function () {
            pick(i);
          });
          t.addEventListener(
            'keydown',
            arrows(items, i, function (to) {
              focusLater(strip, items[to].k || 'app-tab-' + to);
              pick(to);
            })
          );
          keys.push(t);
          strip.appendChild(t);
        });
        wrap.appendChild(strip);
        return wrap;
      }
      // The drawer: opened by the header's menu key (app.header).
      if (!st.appDrawer) return wrap;
      var scrim = el('div', md ? 'md-scrim' : 'ios-dim');
      scrim.setAttribute('aria-hidden', 'true');
      scrim.addEventListener('click', function () {
        set({ appDrawer: false });
      });
      wrap.appendChild(scrim);
      var box = el('nav', md ? 'md-drawer app-drawer' : 'ios-drawer app-drawer');
      box.setAttribute('aria-label', label);
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      if (o.title) box.appendChild(el('p', md ? 'md-drawer-head' : 'ios-caption', o.title));
      items.forEach(function (it, i) {
        var b = button(md ? 'md-drawer-item' : 'ios-cell app-drawer-item', null, 'app-drawer-' + i);
        var g = iconOf(it.icon);
        if (g) b.appendChild(g);
        b.appendChild(el('span', null, it.label));
        if (it.badge)
          b.appendChild(el('span', md ? 'md-item-value' : 'ios-cell-value', ctx.num ? ctx.num(it.badge) : it.badge));
        if (i === active) b.setAttribute('aria-current', 'page');
        b.addEventListener('click', function () {
          keep({ appDrawer: false });
          pick(i);
          set({ appDrawer: false });
        });
        box.appendChild(b);
      });
      trap(box);
      wrap.appendChild(box);
      focusFirst(box, '[aria-current="page"]');
      return wrap;
    };

    app.fab = function (label, ic, run, o) {
      o = o || {};
      var k = o.k || 'app-fab';
      var b;
      if (md) {
        b = button('md-fab app-fab' + (o.extended ? ' md-fab--extended' : ''), null, k);
        var g = iconOf(ic || 'plus');
        if (g) b.appendChild(g);
        if (o.extended) b.appendChild(el('span', null, label));
        else b.setAttribute('aria-label', label);
      } else {
        b = round(label, iconOf(ic || 'plus'), k);
        b.classList.add('app-fab');
      }
      b.addEventListener('click', function (e) {
        app.haptic('impact', k);
        if (typeof run === 'function') run(e);
      });
      return b;
    };

    /* ---- sheets and dialogs ---- */

    app.sheet = function (content, o) {
      o = o || {};
      var kind = o.kind || shell.sheet;
      var sk = o.k || 'app-sheet';
      var full = st.appSheetFull === sk;
      var wrap = el('div', 'app-overlay');
      function close() {
        if (st.appSheetFull) keep({ appSheetFull: null });
        if (typeof o.onClose === 'function') o.onClose();
      }
      var scrim = el('div', md ? 'md-scrim' : 'ios-dim');
      scrim.setAttribute('aria-hidden', 'true');
      scrim.addEventListener('click', close);
      wrap.appendChild(scrim);
      var box = el(
        'div',
        md
          ? 'md-sheet app-sheet'
          : 'ios-sheet app-sheet' +
              (kind === 'full' || full ? ' ios-sheet--full' : kind === 'card' ? ' app-sheet--card' : '')
      );
      box.setAttribute('data-kind', kind);
      if (full) box.setAttribute('data-full', 'true');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      var hid = 'app-' + sk + '-title';
      if (o.title) box.setAttribute('aria-labelledby', hid);
      else if (o.label) box.setAttribute('aria-label', o.label);
      // The handle: a half sheet grows to full and back; others close. Dragging it (or the head) down closes.
      var handle = button(md ? 'md-handle' : 'ios-grabber app-grabber', null, sk + '-handle');
      handle.setAttribute('aria-label', kind === 'half' ? (full ? T.shrink : T.grow) : T.close);
      if (kind === 'half') handle.setAttribute('aria-expanded', String(full));
      handle.addEventListener('click', function () {
        if (Date.now() - dragAt < 350) return;
        if (kind === 'half') set({ appSheetFull: full ? null : sk });
        else close();
      });
      box.appendChild(handle);
      var head = el('div', md ? 'md-sheet-head' : 'ios-sheet-head');
      var closeKey = round(T.close, iconOf('close'), sk + '-close', close);
      if (!md) head.appendChild(closeKey);
      var h = el('h2', null, o.title || '');
      h.id = hid;
      head.appendChild(h);
      (o.actions || []).forEach(function (a, i) {
        head.appendChild(round(a.label, iconOf(a.icon), a.k || sk + '-act-' + i, a.run));
      });
      if (md) head.appendChild(closeKey);
      box.appendChild(head);
      var body = el('div', md ? 'md-sheet-body' : 'ios-sheet-body');
      body.setAttribute('data-scroll', sk + '-body');
      [].concat(content || []).forEach(function (n) {
        if (n) body.appendChild(n);
      });
      box.appendChild(body);
      drag(box, [handle, head], close, kind === 'half' && !full ? sk : null);
      trap(box);
      wrap.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        close();
      });
      wrap.appendChild(box);
      focusFirst(box, '[data-k="' + sk + '-close"]');
      return wrap;
    };

    // Dragging the sheet by its handle or head: down far enough closes it; a half sheet dragged up grows.
    function drag(box, grips, close, grow) {
      var y0 = null;
      var dy = 0;
      grips.forEach(function (g) {
        g.addEventListener('pointerdown', function (e) {
          if (e.target.closest('button') && e.target.closest('button') !== g) return;
          y0 = e.clientY;
          dy = 0;
          if (g.setPointerCapture) g.setPointerCapture(e.pointerId);
        });
        g.addEventListener('pointermove', function (e) {
          if (y0 === null) return;
          dy = e.clientY - y0;
          if (Math.abs(dy) > 4) box.style.translate = '0 ' + Math.max(0, dy) + 'px';
        });
        function end() {
          if (y0 === null) return;
          y0 = null;
          box.style.translate = '';
          if (Math.abs(dy) > 6) dragAt = Date.now();
          if (dy > 90) close();
          else if (grow && dy < -50) set({ appSheetFull: grow });
          dy = 0;
        }
        g.addEventListener('pointerup', end);
        g.addEventListener('pointercancel', end);
      });
    }

    app.alert = function (title, body, actions, o) {
      o = o || {};
      var ak = o.k || 'app-alert';
      var wrap = el('div', 'app-overlay');
      var scrim = el('div', md ? 'md-scrim' : 'ios-dim');
      scrim.setAttribute('aria-hidden', 'true');
      wrap.appendChild(scrim);
      var box = el('div', md ? 'md-dialog app-alert' : 'ios-alert app-alert');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', ak + '-title');
      if (body) box.setAttribute('aria-describedby', ak + '-text');
      var h = el('h2', null, title);
      h.id = ak + '-title';
      box.appendChild(h);
      if (body) {
        var p = el('p', null, body);
        p.id = ak + '-text';
        box.appendChild(p);
      }
      var row = el('div', md ? 'md-dialog-actions' : 'ios-alert-actions');
      var cancel = null;
      (actions || []).forEach(function (a, i) {
        var cls = md
          ? 'md-text-btn'
          : a.tone === 'danger'
            ? 'ios-btn ios-btn--danger'
            : a.tone === 'cancel'
              ? 'ios-btn app-alert-cancel'
              : 'ios-btn';
        var b = button(cls, a.label, a.k || ak + '-' + i);
        b.setAttribute('data-tone', a.tone || 'default');
        b.addEventListener('click', function () {
          if (typeof a.run === 'function') a.run();
        });
        if (a.tone === 'cancel') cancel = a;
        row.appendChild(b);
      });
      box.appendChild(row);
      trap(box);
      wrap.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        if (typeof o.onClose === 'function') o.onClose();
        else if (cancel && typeof cancel.run === 'function') cancel.run();
      });
      wrap.appendChild(box);
      focusFirst(box, '[data-tone="cancel"]');
      return wrap;
    };

    app.toast = function (text, o) {
      o = o || {};
      var b;
      if (!md) {
        b = el('div', 'ios-banner app-toast');
        b.appendChild(app.appIcon({ size: 38 }));
        var words = el('span', 'app-toast-words');
        var head = el('span', 'app-toast-head');
        head.appendChild(el('strong', null, o.title || ctx.brand || ''));
        head.appendChild(el('span', null, T.now));
        words.appendChild(head);
        words.appendChild(el('span', null, text));
        b.appendChild(words);
      } else {
        b = el('div', 'md-snackbar app-toast');
        b.appendChild(el('span', 'md-snackbar-text', text));
      }
      b.setAttribute('role', 'status');
      if (o.action) {
        var a = button(
          md ? 'md-snackbar-action' : 'app-toast-action',
          o.action.label,
          o.action.k || 'app-toast-action'
        );
        a.addEventListener('click', function () {
          if (typeof o.action.run === 'function') o.action.run();
        });
        b.appendChild(a);
      }
      return b;
    };

    /* ---- lists, with swipe actions ---- */

    app.list = function (rows, o) {
      o = o || {};
      var style = o.style || shell.list;
      var group = el('div', 'app-group');
      var lid = null;
      if (o.caption) {
        var cap = el('p', md ? 'md-list-caption' : 'ios-caption', o.caption);
        lid = 'app-' + (o.k || 'list') + '-caption';
        cap.id = lid;
        group.appendChild(cap);
      }
      var ul = el(
        'ul',
        md
          ? 'md-list app-list'
          : 'ios-list app-list' + (style === 'plain' ? ' app-list--plain' : style === 'cards' ? ' app-list--cards' : '')
      );
      ul.setAttribute('data-style', style);
      if (lid) ul.setAttribute('aria-labelledby', lid);
      else if (o.label) ul.setAttribute('aria-label', o.label);
      (rows || []).forEach(function (r, i) {
        ul.appendChild(rowNode(r, (o.k || 'row') + '-' + i));
      });
      group.appendChild(ul);
      if (o.foot) group.appendChild(el('p', md ? 'md-list-foot' : 'ios-foot', o.foot));
      return group;
    };

    function rowNode(r, fallbackK) {
      var li = el('li');
      var rk = r.k || fallbackK;
      var tag = typeof r.run === 'function' && !r.trailing ? 'button' : 'div';
      var main =
        tag === 'button' ? button(md ? 'md-item' : 'ios-cell', null, rk) : el('div', md ? 'md-item' : 'ios-cell');
      if (md && r.sub) main.classList.add('md-item--two');
      var g = iconOf(r.icon);
      if (g) {
        var lead = el('span', md ? 'md-item-lead' : 'ios-cell-icon');
        lead.setAttribute('aria-hidden', 'true');
        lead.appendChild(g);
        main.appendChild(lead);
      }
      var words = el('span', md ? 'md-item-main' : 'ios-cell-main');
      words.appendChild(el('span', md ? 'md-item-title' : null, r.title));
      if (r.sub) words.appendChild(el('span', md ? 'md-item-sub' : 'ios-cell-sub', r.sub));
      main.appendChild(words);
      if (r.value != null) {
        var v = el('span', md ? 'md-item-value' : 'ios-cell-value');
        if (typeof r.value === 'object') v.appendChild(r.value);
        else v.textContent = r.value;
        main.appendChild(v);
      }
      if (r.trailing) main.appendChild(r.trailing);
      if (!md && tag === 'button' && r.chevron !== false) {
        var ch = el('span', 'ios-chev');
        ch.setAttribute('aria-hidden', 'true');
        ch.appendChild(glyph('forward'));
        main.appendChild(ch);
      }
      if (tag === 'button')
        main.addEventListener('click', function (e) {
          if (Date.now() - dragAt < 350) return;
          r.run(e);
        });
      var acts = r.actions && r.actions.length && shell.swipe === 'on' ? r.actions : null;
      if (!acts) {
        li.appendChild(main);
        return li;
      }
      // Swipe actions: the row slides toward the start and shows its actions at the end; «⋯» does the same.
      var open = st.appSwipe === rk;
      li.className = 'app-row';
      li.setAttribute('data-open', String(open));
      li.style.setProperty('--app-actions-w', acts.length * 76 + 'px');
      var tray = el('div', 'app-row-actions');
      if (!open) tray.setAttribute('inert', '');
      acts.forEach(function (a, j) {
        var b = button('app-row-action', null, rk + '-act-' + j);
        b.setAttribute('data-tone', a.tone || 'neutral');
        var ag = iconOf(a.icon);
        if (ag) b.appendChild(ag);
        b.appendChild(el('span', null, a.label));
        b.addEventListener('click', function () {
          keep({ appSwipe: null });
          if (typeof a.run === 'function') a.run();
          else set({ appSwipe: null });
        });
        tray.appendChild(b);
      });
      li.appendChild(tray);
      var front = el('div', 'app-row-main');
      front.appendChild(main);
      var more = button('app-row-more', null, rk + '-more');
      more.setAttribute('aria-label', fill(T.more, { name: r.title }));
      more.setAttribute('aria-expanded', String(open));
      more.appendChild(glyph('more'));
      more.addEventListener('click', function () {
        if (!open) {
          app.haptic('impact', rk + '-more');
          focusLater(li, rk + '-act-0');
        }
        set({ appSwipe: open ? null : rk });
      });
      front.appendChild(more);
      li.appendChild(front);
      swipe(front, li, rk, open, acts.length * 76);
      return li;
    }

    function swipe(front, li, rk, open, width) {
      var x0 = null;
      var y0 = 0;
      var dx = 0;
      var on = false;
      var dir = rtl ? 1 : -1; // toward the start
      front.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        x0 = e.clientX;
        y0 = e.clientY;
        dx = 0;
        on = false;
      });
      front.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        var mx = e.clientX - x0;
        if (!on) {
          if (Math.abs(e.clientY - y0) > 10) {
            x0 = null;
            return;
          }
          if (Math.abs(mx) < 10) return;
          on = true;
          if (front.setPointerCapture) front.setPointerCapture(e.pointerId);
          li.setAttribute('data-drag', 'true');
        }
        dx = mx;
        var shift = Math.max(0, Math.min(width + 24, (open ? width : 0) + dir * dx));
        front.style.translate = dir * shift + 'px 0';
      });
      function end() {
        if (x0 === null) return;
        x0 = null;
        if (!on) return;
        dragAt = Date.now();
        li.removeAttribute('data-drag');
        var shift = (open ? width : 0) + dir * dx;
        front.style.translate = '';
        var now = shift > width * 0.4;
        if (now !== open) {
          if (now) app.haptic('impact', rk + '-more');
          set({ appSwipe: now ? rk : null });
        }
      }
      front.addEventListener('pointerup', end);
      front.addEventListener('pointercancel', end);
    }

    /* ---- controls ---- */

    app.switch = function (on, o) {
      o = o || {};
      var k = o.k || 'app-switch';
      var b = button(md ? 'md-switch app-switch' : 'ios-switch app-switch', null, k);
      b.setAttribute('role', 'switch');
      b.setAttribute('aria-checked', String(!!on));
      if (o.labelledby) b.setAttribute('aria-labelledby', o.labelledby);
      else if (o.label) b.setAttribute('aria-label', o.label);
      if (md) {
        var th = el('span', 'md-switch-thumb');
        th.setAttribute('aria-hidden', 'true');
        th.appendChild(glyph(on ? 'check' : 'close'));
        b.appendChild(th);
      }
      b.addEventListener('click', function () {
        app.haptic('selection', k);
        if (typeof o.onChange === 'function') o.onChange(!on);
      });
      return b;
    };

    app.segmented = function (items, active, onPick, o) {
      o = o || {};
      var k = o.k || 'app-seg';
      var box = el('div', md ? 'md-seg app-seg' : 'ios-seg app-seg');
      box.setAttribute('role', 'radiogroup');
      if (o.labelledby) box.setAttribute('aria-labelledby', o.labelledby);
      else if (o.label) box.setAttribute('aria-label', o.label);
      function pick(i, moved) {
        if (i !== active) app.haptic('selection', k + '-' + i);
        if (moved) focusLater(box, k + '-' + i);
        if (typeof onPick === 'function') onPick(i);
      }
      items.forEach(function (label, i) {
        var b = button(null, null, k + '-' + i);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(i === active));
        b.tabIndex = i === active ? 0 : -1;
        if (md) b.appendChild(glyph('check'));
        b.appendChild(el('span', null, label));
        b.addEventListener('click', function () {
          pick(i);
        });
        b.addEventListener(
          'keydown',
          arrows(items, i, function (to) {
            pick(to, true);
          })
        );
        box.appendChild(b);
      });
      return box;
    };

    app.chips = function (items, active, onPick, o) {
      o = o || {};
      var k = o.k || 'app-chip';
      var box = el('div', md ? 'md-chips app-chips' : 'app-chips');
      box.setAttribute('role', 'group');
      if (o.label) box.setAttribute('aria-label', o.label);
      items.forEach(function (label, i) {
        var b = button(md ? 'md-chip' : 'app-chip', null, k + '-' + i);
        b.setAttribute('aria-pressed', String(i === active));
        if (md) b.appendChild(glyph('check'));
        b.appendChild(el('span', null, label));
        b.addEventListener('click', function () {
          app.haptic('selection', k + '-' + i);
          if (typeof onPick === 'function') onPick(i);
        });
        box.appendChild(b);
      });
      return box;
    };

    app.search = function (value, onInput, o) {
      o = o || {};
      var box = el('label', md ? 'md-search app-search' : 'ios-search app-search');
      box.appendChild(iconOf('search'));
      var input = key(el('input'), o.k || 'app-search');
      input.type = 'search';
      input.value = value || '';
      if (o.placeholder) input.placeholder = o.placeholder;
      input.setAttribute('aria-label', o.label || o.placeholder || '');
      input.autocomplete = 'off';
      input.addEventListener('input', function () {
        if (typeof onInput === 'function') onInput(input.value);
      });
      box.appendChild(input);
      return box;
    };

    app.button = function (label, o) {
      o = o || {};
      var kind = o.kind || 'filled';
      var cls = md
        ? 'md-btn' +
          (kind === 'tonal' ? ' md-btn--tonal' : kind === 'text' ? ' md-btn--text' : '') +
          (o.wide ? ' md-btn--wide' : '')
        : 'ios-btn' +
          (kind === 'tonal' ? ' ios-btn--tinted' : kind === 'text' ? ' ios-btn--plain' : '') +
          (o.wide ? ' ios-btn--wide' : '');
      var b = button(cls + ' app-btn', null, o.k);
      var g = iconOf(o.icon);
      if (g) b.appendChild(g);
      b.appendChild(el('span', null, label));
      if (typeof o.run === 'function')
        b.addEventListener('click', function (e) {
          o.run(e);
        });
      return b;
    };

    /* ---- the app icon, the splash, the home screen, the lock screen ---- */

    app.appIcon = function (o) {
      o = o || {};
      var size = o.size || 60;
      var n = el('span', 'app-icon');
      n.setAttribute('data-style', o.style || icon.icon);
      n.setAttribute('data-shape', o.shape || (P === 'android' ? 'circle' : 'squircle'));
      n.style.setProperty('--ai-size', size + 'px');
      if (ctx.ramps && ctx.brandColors) {
        var c = iconColors(ctx.brandColors, ctx.ramps);
        Object.keys(c).forEach(function (k) {
          n.style.setProperty(k, c[k]);
        });
      }
      if ((o.style || icon.icon) === 'letter') n.appendChild(el('span', 'app-icon-letter', letter(o.name)));
      else n.appendChild(ctx.glyph ? ctx.glyph(GLYPHS.indexOf(icon.glyph) !== -1 ? icon.glyph : 'check') : el('span'));
      if (o.label) {
        n.setAttribute('role', 'img');
        n.setAttribute('aria-label', o.label);
      } else n.setAttribute('aria-hidden', 'true');
      return n;
    };
    function letter(name) {
      var s = String(name || ctx.brand || '').trim();
      var ch = Array.from(s.replace(/^(ال)(?=\S{2})/, ''))[0] || 'A';
      return ch.toUpperCase();
    }

    app.splash = function (o) {
      o = o || {};
      var name = o.name || ctx.brand || '';
      var s = el('div', 'app-splash');
      s.setAttribute('data-splash', o.style || icon.splash);
      s.setAttribute('data-platform', P);
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', T.splash + ': ' + name);
      if (ctx.ramps && ctx.brandColors) {
        var c = iconColors(ctx.brandColors, ctx.ramps);
        Object.keys(c).forEach(function (k) {
          s.style.setProperty(k, c[k]);
        });
      }
      if ((o.style || icon.splash) === 'shapes') {
        ['a', 'b', 'c'].forEach(function (x) {
          s.appendChild(el('span', 'app-splash-shape app-splash-shape--' + x));
        });
      }
      var mark = el('span', 'app-splash-mark');
      mark.appendChild(app.appIcon({ size: P === 'android' ? 112 : 104, name: name }));
      s.appendChild(mark);
      // Android 12+ shows the icon alone; iOS's launch screen may carry the name.
      if (P !== 'android') s.appendChild(el('span', 'app-splash-name', name));
      return s;
    };

    function wallpaper(cls) {
      var w = el('div', cls);
      w.setAttribute('data-platform', P);
      return w;
    }

    app.home = function (o) {
      o = o || {};
      var name = o.name || ctx.brand || '';
      var DT = D && D.text ? D.text[ctx.lang] || D.text.ar : { apps: {} };
      var w = wallpaper('app-home');
      w.setAttribute('role', 'img');
      w.setAttribute('aria-label', T.home);
      if (o.widget) {
        var wd = el('div', 'app-widget');
        var top = el('span', 'app-widget-top');
        top.appendChild(app.appIcon({ size: 22, name: name }));
        top.appendChild(el('span', null, name));
        wd.appendChild(top);
        wd.appendChild(el('strong', 'app-widget-value', o.widget.value));
        wd.appendChild(el('span', 'app-widget-title', o.widget.title));
        if (o.widget.sub) wd.appendChild(el('span', 'app-widget-sub', o.widget.sub));
        if (typeof o.widget.share === 'number') {
          var bar = el('span', 'app-widget-bar');
          var f = el('span');
          f.style.inlineSize = Math.round(Math.max(0, Math.min(1, o.widget.share)) * 100) + '%';
          bar.appendChild(f);
          wd.appendChild(bar);
        }
        w.appendChild(wd);
      }
      var grid = el('div', 'app-home-grid');
      var mine = el('span', 'app-home-app app-home-app--mine');
      var mi = app.appIcon({ size: 60, name: name });
      var ib = el('span', 'app-home-iconbox');
      ib.appendChild(mi);
      if (o.badge) ib.appendChild(el('b', 'app-home-badge', ctx.num ? ctx.num(o.badge) : o.badge));
      mine.appendChild(ib);
      mine.appendChild(el('span', 'app-home-name', name));
      grid.appendChild(mine);
      HOME_APPS.slice(0, o.apps || 7).forEach(function (a) {
        var cell = el('span', 'app-home-app');
        var tile = el(
          'span',
          'dv-tile dv-tile--' + TONE[a] + ' app-home-tile' + (P === 'android' ? ' app-home-tile--round' : '')
        );
        tile.appendChild(glyph(a));
        cell.appendChild(tile);
        cell.appendChild(el('span', 'app-home-name', DT.apps[a] || ''));
        grid.appendChild(cell);
      });
      w.appendChild(grid);
      var dock = el('div', 'app-home-dock');
      DOCK_APPS.forEach(function (a) {
        var tile = el(
          'span',
          'dv-tile dv-tile--' + TONE[a] + ' app-home-tile' + (P === 'android' ? ' app-home-tile--round' : '')
        );
        tile.appendChild(glyph(a));
        dock.appendChild(tile);
      });
      w.appendChild(dock);
      return w;
    };

    app.notification = function (o) {
      o = o || {};
      var style = o.style || icon.notification;
      var name = o.name || ctx.brand || '';
      var n = el('div', 'app-note');
      n.setAttribute('data-platform', P);
      n.setAttribute('data-note', style);
      n.setAttribute('role', 'group');
      n.setAttribute('aria-label', name + ': ' + (o.title || ''));
      var head = el('div', 'app-note-head');
      head.appendChild(app.appIcon({ size: P === 'android' ? 18 : 34, name: name }));
      head.appendChild(el('span', 'app-note-app', name));
      head.appendChild(el('span', 'app-note-time', o.time || T.now));
      n.appendChild(head);
      var body = el('div', 'app-note-body');
      var words = el('div', 'app-note-words');
      words.appendChild(el('strong', null, o.title || ''));
      if (o.body) words.appendChild(el('span', null, o.body));
      body.appendChild(words);
      if (style === 'rich') {
        var pic = el('span', 'app-note-pic');
        pic.setAttribute('role', 'img');
        pic.setAttribute('aria-label', T.picture);
        if (o.image && typeof o.image === 'object') pic.appendChild(o.image);
        body.appendChild(pic);
      }
      n.appendChild(body);
      if (style === 'rich' && o.actions && o.actions.length) {
        var row = el('div', 'app-note-actions');
        o.actions.forEach(function (a, i) {
          var b = button('app-note-action', a.label, a.k || 'app-note-' + i);
          if (typeof a.run === 'function') b.addEventListener('click', a.run);
          row.appendChild(b);
        });
        n.appendChild(row);
      }
      return n;
    };

    app.lock = function (o) {
      o = o || {};
      var w = wallpaper('app-lock');
      w.setAttribute('role', 'group');
      w.setAttribute('aria-label', T.lock);
      var clock = el('div', 'app-lock-clock');
      if (o.date) clock.appendChild(el('span', 'app-lock-date', o.date));
      clock.appendChild(el('strong', 'app-lock-time', ctx.num ? ctx.num(9) + ':' + ctx.num(41) : '9:41'));
      w.appendChild(clock);
      var list = el('div', 'app-lock-notes');
      [].concat(o.notification || []).forEach(function (x) {
        list.appendChild(app.notification(x));
      });
      w.appendChild(list);
      return w;
    };

    return app;
  }

  /* ---------------------------------------------------------------- styles */

  var CSS = [
    // Shared: the overlay that holds a scrim and its sheet or dialog, the touch target, the haptic pulse.
    '.app-overlay { position: absolute; z-index: 60; inset: 0; }',
    '.app-navwrap { display: contents; }',
    '.app-screen[data-touch="48"] :where(.ios-round, .ios-tab, .ios-cell, .md-item, .app-row-more) { min-block-size: 48px; }',
    '.app-screen[data-touch="48"] :where(.ios-round, .app-row-more) { min-inline-size: 48px; }',
    '.app-pulse { animation: app-pulse 0.42s ease-out; }',
    '.app-pulse[data-haptic="selection"], .app-pulse[data-haptic="success"] { animation-duration: 0.32s; }',
    '@keyframes app-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-primary) 45%, transparent); } 100% { box-shadow: 0 0 0 10px color-mix(in srgb, var(--color-primary) 0%, transparent); } }',
    '@media (prefers-reduced-motion: reduce) { .app-pulse { box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 40%, transparent); } }',
    // --app-head: what covers the top of the page (the bar, and the tabs under it); the page starts under it.
    '.ios-screen.app-screen { --app-head: calc(var(--dv-top) + 52px); }',
    '.md-screen.app-screen { --app-head: calc(var(--dv-top) + 64px); }',
    '.ios-screen.app-screen[data-nav="top-tabs"] { --app-head: calc(var(--dv-top) + 52px + 45px); }',
    '.md-screen.app-screen[data-nav="top-tabs"] { --app-head: calc(var(--dv-top) + 64px + 49px); }',
    '.app-body:not(.app-body--bare) { padding-block-start: var(--app-head); }',
    '.app-body--bare { padding-block-start: var(--dv-top); }',
    '.app-body--notabs, .app-screen:is([data-nav="drawer"], [data-nav="top-tabs"]) .app-body { padding-block-end: calc(var(--dv-bottom) + 88px); }',
    '.ios-seg.app-seg > button[aria-checked="true"] { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .ios-seg.app-seg > button[aria-checked="true"] { background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-background)); }',

    // iOS pieces the device kit does not have: the tab icon's badge, the floating key, the drawer, top tabs, chips,
    // the alert's cancel key, the banner's words, plain and card lists, the card sheet, the grabber as a key.
    '.app-tab-icon { position: relative; display: inline-grid; place-items: center; }',
    '.app-badge { position: absolute; inset-block-start: -5px; inset-inline-start: 58%; min-inline-size: 18px; block-size: 18px; padding-inline: 5px; border-radius: 999px; background: var(--color-danger); color: var(--color-background); font-family: var(--font-numerals); font-size: 11px; font-weight: 700; line-height: 18px; text-align: center; }',
    '.ios-screen .app-fab { position: absolute; z-index: 41; inset-inline-end: 20px; inset-block-end: calc(var(--dv-bottom) - 8px); inline-size: 62px; block-size: 62px; color: var(--color-primary); }',
    '.ios-screen .app-fab .hw-icon { inline-size: 26px; block-size: 26px; }',
    '.ios-screen[data-nav="tabbar-fab"] .ios-tabbar { inset-inline-end: 92px; }',
    '.md-screen .app-fab { position: absolute; z-index: 45; inset-inline-end: 16px; inset-block-end: calc(80px + var(--dv-bottom) + 16px); }',
    '.md-screen:is([data-nav="drawer"], [data-nav="top-tabs"]) .app-fab { inset-block-end: calc(var(--dv-bottom) + 16px); }',
    '.md-screen:is([data-nav="drawer"], [data-nav="top-tabs"]) .md-snackbar { inset-block-end: calc(var(--dv-bottom) + 12px); }',
    '.md-screen[data-nav="tabbar-fab"] .md-snackbar, .md-screen:is([data-nav="drawer"], [data-nav="top-tabs"]) .app-fab ~ .md-snackbar { inset-block-end: calc(80px + var(--dv-bottom) + 84px); }',
    '.ios-screen:is([data-nav="drawer"], [data-nav="top-tabs"]) .app-fab { inset-block-end: calc(var(--dv-bottom) + 8px); }',
    '.ios-drawer { position: absolute; z-index: 61; inset-block: 8px; inset-inline-start: 8px; display: flex; flex-direction: column; gap: 2px; inline-size: min(300px, calc(100% - 64px)); padding: calc(var(--dv-top) + 4px) 8px 12px; overflow-y: auto; border-radius: 34px; background: color-mix(in srgb, var(--color-background) 86%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.6); backdrop-filter: blur(30px) saturate(1.6); box-shadow: 0 20px 50px -10px rgb(0 0 0 / 0.35); animation: dv-fade 0.25s ease-out; }',
    '.ios-drawer .ios-caption { margin-inline: 12px; }',
    '.app-drawer-item { border-radius: 14px; }',
    '.app-drawer-item > span:nth-child(2) { flex: 1; }',
    '.app-drawer-item[aria-current="page"] { background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); font-weight: 600; }',
    '.app-drawer-item .hw-icon { inline-size: 22px; block-size: 22px; padding: 0; background: none; border: 0; }',
    '.app-toptabs { position: absolute; z-index: 29; inset-inline: 0; inset-block-start: calc(var(--dv-top) + 52px); display: flex; gap: 4px; padding-inline: 12px; background: var(--color-background); border-block-end: 0.5px solid var(--color-border); }',
    '.app-toptab { position: relative; flex: 1; min-inline-size: 0; min-block-size: 44px; border: 0; background: none; color: var(--color-muted-text); font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.app-toptab[aria-selected="true"] { color: var(--color-on-surface); }',
    '.app-toptab[aria-selected="true"]::after { content: ""; position: absolute; inset-block-end: 0; inset-inline: 20%; block-size: 2px; border-radius: 2px; background: var(--color-on-surface); }',
    '.app-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 18px; }',
    '.app-chip { min-block-size: 34px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 999px; background: var(--color-background); font-size: 15px; font-weight: 500; }',
    '.app-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary) !important; font-weight: 600; }',
    '.app-alert-cancel { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface) !important; }',
    '.app-toast-words { display: grid; flex: 1; min-inline-size: 0; }',
    '.app-toast-head { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--color-muted-text); }',
    '.app-toast-head strong { color: var(--color-on-surface); }',
    '.app-toast-action { flex: none; min-block-size: 36px; padding-inline: 12px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); font-size: 14px; font-weight: 600; }',
    '.ios-list.app-list--plain { margin-inline: 0; border-radius: 0; }',
    '.ios-list.app-list--plain > li + li::before { inset-inline-start: 16px; }',
    '.ios-list.app-list--cards { display: grid; gap: 10px; overflow: visible; background: none !important; }',
    '.ios-list.app-list--cards > li { overflow: hidden; border-radius: 20px; background: var(--color-background); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.scene[data-mode="dark"] .ios-list.app-list--cards > li { background: var(--color-surface); }',
    '.ios-list.app-list--cards > li + li::before { display: none; }',
    '.ios-list { --app-row-bg: var(--color-background); }',
    '.scene[data-mode="dark"] .ios-list { --app-row-bg: var(--color-surface); }',
    '.ios-sheet.app-sheet--card { inset-inline: 16px; inset-block-end: calc(var(--dv-bottom) + 12px); max-block-size: 70%; border-radius: 32px; }',
    '.app-grabber { display: block; padding: 0; border: 0; position: relative; cursor: grab; touch-action: none; }',
    '.app-grabber::after { content: ""; position: absolute; inset: -12px -30px; }',
    '.app-sheet .ios-sheet-head { touch-action: none; }',

    // Swipe actions on a row, and its «⋯» key
    '.app-row { position: relative; overflow: hidden; }',
    '.app-row-actions { position: absolute; inset-block: 0; inset-inline-end: 0; display: flex; inline-size: var(--app-actions-w); }',
    '.app-row:not([data-open="true"]):not([data-drag="true"]) .app-row-actions { visibility: hidden; }',
    '.app-row-action { display: grid; flex: 1; place-items: center; align-content: center; gap: 2px; padding-inline: 6px; border: 0; background: var(--color-muted-text); color: var(--color-background) !important; font-size: 12px; font-weight: 600; }',
    '.app-row-action[data-tone="danger"] { background: var(--color-danger); }',
    '.app-row-action[data-tone="primary"] { background: var(--color-primary); color: var(--color-on-primary) !important; }',
    '.app-row-action .hw-icon { inline-size: 22px; block-size: 22px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.app-row-main { position: relative; z-index: 1; display: flex; align-items: center; background: var(--app-row-bg, var(--color-background)); transition: translate 0.25s cubic-bezier(0.3, 0.7, 0.4, 1); }',
    '.app-row-main > :first-child { flex: 1; min-inline-size: 0; }',
    '.app-row[data-drag="true"] .app-row-main { transition: none; }',
    '.app-row[data-open="true"] .app-row-main { translate: calc(-1 * var(--app-actions-w)) 0; }',
    '.scene[dir="rtl"] .app-row[data-open="true"] .app-row-main { translate: var(--app-actions-w) 0; }',
    '.app-row-more { display: grid; place-items: center; flex: none; inline-size: 44px; block-size: 44px; margin-inline-end: 4px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-muted-text); }',
    '.app-row-more .dv-glyph { inline-size: 22px; block-size: 22px; }',

    // Pull to refresh: the indicator follows the pull, then turns while the page refreshes
    '.app-body { position: relative; }',
    '.app-pull { position: absolute; z-index: 2; inset-inline: 0; inset-block-start: calc(var(--app-head) - 8px); display: grid; place-items: center; block-size: 40px; pointer-events: none; opacity: 0; translate: 0 calc(var(--app-pull, 0px) - 24px); }',
    '.app-body[data-pull="pulling"] .app-pull, .app-body[data-pull="ready"] .app-pull, .app-body[data-pull="busy"] .app-pull { opacity: 1; }',
    '.app-body[data-pull="busy"] .app-pull { translate: 0 8px; }',
    '.app-body:not(.app-body--bare)[data-pull="busy"] { padding-block-start: calc(var(--app-head) + 52px); }',
    '.app-spin { inline-size: 26px; block-size: 26px; border-radius: 50%; border: 3px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); border-block-start-color: var(--color-muted-text); }',
    '.md-scroll .app-spin { inline-size: 40px; block-size: 40px; border-width: 9px; border-color: var(--md-s3); border-block-start-color: var(--color-primary); box-shadow: 0 2px 6px rgb(0 0 0 / 0.2); }',
    '.app-body[data-pull="ready"] .app-spin, .app-body[data-pull="busy"] .app-spin { border-block-start-color: var(--color-primary); }',
    '.app-body[data-pull="busy"] .app-spin { animation: app-spin 0.8s linear infinite; }',
    '@keyframes app-spin { to { transform: rotate(1turn); } }',
    '.app-refresh-key { position: absolute; z-index: 3; inset-block-start: var(--app-head); inset-inline-start: 50%; translate: -50% 0; min-block-size: 36px; padding-inline: 14px; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary) !important; font-size: 14px; font-weight: 600; opacity: 0; pointer-events: none; }',
    '.scene[dir="rtl"] .app-refresh-key { translate: 50% 0; }',
    '.app-refresh-key:focus-visible { opacity: 1; pointer-events: auto; }',

    // The unified look: Material's structure in the identity's own shapes and fills (neither Apple's nor Google's)
    '.un-screen .md-topbar-title { font-family: var(--font-heading); font-size: 20px; font-weight: 700; }',
    '.un-screen .md-large-title { font-weight: 700; }',
    '.un-screen .md-navbar { background: var(--color-background); border-block-start: 1px solid var(--color-border); }',
    '.un-screen .md-nav-item[aria-current="page"] { color: var(--color-accent-text); }',
    '.un-screen .md-nav-item[aria-current="page"] .md-nav-pill { background: none; color: var(--color-accent-text); }',
    '.un-screen .md-nav-item[aria-current="page"] .md-nav-pill::after { content: ""; position: absolute; inset-block-end: -2px; inset-inline: 26px; block-size: 3px; border-radius: 3px; background: var(--color-primary); }',
    '.un-screen .md-tab[aria-selected="true"]::after { inset-inline: 0; border-radius: 0; }',
    '.un-screen .md-fab { border-radius: var(--radius-lg); background: var(--color-primary); color: var(--color-on-primary) !important; }',
    '.un-screen .md-sheet { border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); background: var(--color-background); border-block-start: 1px solid var(--color-border); }',
    '.un-screen .md-sheet[data-kind="card"] { border-radius: var(--radius-lg); border: 1px solid var(--color-border); }',
    '.un-screen .md-sheet[data-kind="full"], .un-screen .md-sheet[data-full="true"] { border-radius: 0; }',
    '.un-screen .md-dialog { border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); }',
    '.un-screen .md-dialog h2 { font-family: var(--font-heading); font-size: 20px; font-weight: 700; }',
    '.un-screen .md-text-btn { border-radius: var(--radius-md); }',
    '.un-screen .md-snackbar { border-radius: var(--radius-md); }',
    '.un-screen .md-switch { border: 0; background: var(--color-control-border); }',
    '.un-screen .md-switch-thumb { inset-inline-start: 4px; background: var(--color-background); }',
    '.un-screen .md-switch-thumb .dv-glyph { display: none; }',
    '.un-screen .md-switch[aria-checked="true"] .md-switch-thumb { inset-inline-start: 24px; background: var(--color-on-primary); }',
    '.un-screen .md-chip { border-color: var(--color-control-border); border-radius: var(--radius-full); }',
    '.un-screen .md-chip[aria-pressed="true"] { padding-inline-start: 16px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.un-screen .md-chip .dv-glyph { display: none !important; }',
    '.un-screen .md-list[data-style="inset"] { border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); --app-row-bg: var(--color-background); }',
    '.un-screen .md-list[data-style="cards"] { --app-row-bg: var(--color-background); }',
    '.un-screen .md-list[data-style="cards"] > li { border-radius: var(--radius-md); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); }',
    '.un-screen .md-list[data-style="plain"] > li + li { border-block-start: 1px solid var(--color-border); }',
    '.un-screen .md-list-caption { color: var(--color-muted-text); }',
    '.un-screen .md-item-lead { border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-accent-text); }',
    '.un-screen .md-seg > button:first-child { border-start-start-radius: var(--radius-md); border-end-start-radius: var(--radius-md); }',
    '.un-screen .md-seg > button:last-child { border-start-end-radius: var(--radius-md); border-end-end-radius: var(--radius-md); }',
    '.un-screen .md-seg > button { border-color: var(--color-control-border); }',
    '.un-screen .md-seg > button[aria-checked="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.un-screen .md-seg > button .dv-glyph { display: none !important; }',
    '.un-screen .md-search { border-radius: var(--radius-md); background: var(--color-surface); border: 1px solid var(--color-control-border); }',
    '.un-screen .md-btn { border-radius: var(--radius-md); }',
    '.un-screen .md-drawer { border-start-end-radius: var(--radius-lg); border-end-end-radius: var(--radius-lg); background: var(--color-background); }',
    '.un-screen .md-drawer-item { border-radius: var(--radius-md); }',
    '.un-screen .md-drawer-item[aria-current="page"] { background: var(--color-surface); color: var(--color-accent-text); }',

    // The app icon: the iOS squircle, Android's adaptive icon (a circle mask, the glyph inside the safe zone)
    '.app-icon { --ai-size: 60px; position: relative; display: inline-grid; place-items: center; flex: none; inline-size: var(--ai-size); block-size: var(--ai-size); overflow: hidden; border-radius: 22.5%; background: var(--ai-a, var(--color-primary)); color: var(--ai-on, var(--color-on-primary)); font-family: var(--font-heading); font-weight: 700; font-size: calc(var(--ai-size) * 0.5); line-height: 1; box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.08); }',
    '.app-icon[data-shape="circle"] { border-radius: 50%; }',
    '.app-icon .hw-icon { inline-size: 50%; block-size: 50%; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.app-icon[data-shape="circle"] .hw-icon { inline-size: 44%; block-size: 44%; }',
    '.app-icon[data-style="gradient"] { background: linear-gradient(145deg, var(--ai-a, var(--color-primary)) 15%, var(--ai-b, var(--color-secondary))); }',
    '.app-icon[data-style="glyph-on-color"] { background: var(--ai-soft); color: var(--ai-deep); }',
    '.app-icon[data-style="outline"] { background: var(--ai-paper); color: var(--ai-ink); box-shadow: inset 0 0 0 calc(var(--ai-size) * 0.045) var(--ai-ink); }',
    '.app-icon[data-style="outline"][data-shape="circle"] { box-shadow: inset 0 0 0 calc(var(--ai-size) * 0.04) var(--ai-ink); }',
    '.app-icon-letter { display: block; transform: translateY(0.02em); }',
    // The splash screen
    '.app-splash { position: absolute; inset: 0; display: grid; place-items: center; align-content: center; gap: 16px; overflow: hidden; background: var(--color-background); color: var(--color-on-surface); }',
    '.app-splash[data-splash="brand-fill"] { background: var(--ai-a); color: var(--ai-on); }',
    '.app-splash[data-splash="brand-fill"] .app-icon { box-shadow: 0 0 0 2px color-mix(in srgb, var(--ai-on) 30%, transparent); }',
    '.app-splash-mark { position: relative; z-index: 1; display: grid; place-items: center; }',
    '.app-splash[data-platform="android"] .app-splash-mark { inline-size: 200px; block-size: 200px; border-radius: 50%; }',
    '.app-splash-name { position: relative; z-index: 1; font-family: var(--font-heading); font-size: 22px; font-weight: 700; }',
    '.app-splash-shape { position: absolute; border-radius: 50%; opacity: 0.22; }',
    '.app-splash-shape--a { inline-size: 70%; aspect-ratio: 1; inset-block-start: -12%; inset-inline-end: -20%; background: var(--ai-a); }',
    '.app-splash-shape--b { inline-size: 55%; aspect-ratio: 1; inset-block-end: -10%; inset-inline-start: -18%; background: var(--ai-b); }',
    '.app-splash-shape--c { inline-size: 24%; aspect-ratio: 1; inset-block-end: 22%; inset-inline-end: 12%; border-radius: 28%; background: var(--ai-a); opacity: 0.16; }',
    // The home screen and the lock screen: a wallpaper in the identity's colors
    '.app-home, .app-lock { position: absolute; inset: 0; display: flex; flex-direction: column; padding: calc(var(--dv-top) + 14px) 20px calc(var(--dv-bottom) + 12px); overflow: hidden; color: #fff; background: radial-gradient(110% 70% at 85% 5%, var(--color-primary-400), transparent 60%), radial-gradient(90% 70% at 0% 100%, var(--color-secondary-500), transparent 62%), linear-gradient(165deg, var(--color-primary-700), var(--color-secondary-900)); }',
    '.app-widget { display: grid; gap: 2px; align-content: start; inline-size: calc(50% - 10px); aspect-ratio: 1; padding: 14px; border-radius: 22px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 82%, transparent); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: 0 8px 24px -10px rgb(0 0 0 / 0.4); }',
    '.app-home[data-platform="android"] .app-widget { inline-size: 100%; aspect-ratio: auto; border-radius: 28px; background: var(--md-s2, var(--color-surface)); }',
    '.app-widget-top { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--color-muted-text); }',
    '.app-widget-value { margin-block-start: auto; font-family: var(--font-numerals); font-size: 30px; line-height: 1.1; }',
    '.app-widget-title { font-size: 14px; font-weight: 600; }',
    '.app-widget-sub { font-size: 12px; color: var(--color-muted-text); }',
    '.app-widget-bar { display: block; block-size: 6px; margin-block-start: 6px; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); overflow: hidden; }',
    '.app-widget-bar > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.app-home-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px 10px; margin-block-start: 22px; }',
    '.app-home-app { display: grid; justify-items: center; gap: 5px; min-inline-size: 0; }',
    '.app-home-iconbox { position: relative; display: inline-grid; }',
    '.app-home-badge { position: absolute; inset-block-start: -6px; inset-inline-end: -6px; min-inline-size: 22px; block-size: 22px; padding-inline: 6px; border-radius: 11px; background: var(--color-danger); color: var(--color-background); font-size: 13px; line-height: 22px; text-align: center; }',
    '.app-home-name { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 500; text-shadow: 0 1px 2px rgb(0 0 0 / 0.4); }',
    '.app-home-tile { inline-size: 60px !important; block-size: 60px !important; border-radius: 22.5% !important; }',
    '.app-home-tile--round { border-radius: 50% !important; }',
    '.app-home-dock { display: flex; justify-content: space-around; margin-block-start: auto; padding: 12px; border-radius: 30px; background: color-mix(in srgb, var(--color-background) 30%, transparent); -webkit-backdrop-filter: blur(24px); backdrop-filter: blur(24px); }',
    '.app-home[data-platform="android"] .app-home-dock { background: none; }',
    '.app-lock { align-items: stretch; gap: 14px; }',
    '.app-lock-clock { display: grid; justify-items: center; margin-block: 18px 26px; text-shadow: 0 2px 8px rgb(0 0 0 / 0.25); }',
    '.app-lock-date { font-size: 17px; font-weight: 600; }',
    '.app-lock-time { font-family: var(--font-numerals); font-size: 86px; font-weight: 700; line-height: 1; }',
    '.app-lock[data-platform="android"] .app-lock-clock { justify-items: start; }',
    '.app-lock[data-platform="android"] .app-lock-time { font-weight: 400; font-size: 92px; }',
    '.app-lock-notes { display: grid; gap: 8px; margin-block-start: auto; }',
    // A notification: iOS's card, or Android's (the small icon, the app's name and the time, then the words)
    '.app-note { display: grid; gap: 6px; padding: 12px 14px; border-radius: 24px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 80%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.6); backdrop-filter: blur(24px) saturate(1.6); text-align: start; }',
    '.app-note[data-platform="android"] { border-radius: 24px; background: var(--md-s2, var(--color-background)); }',
    '.app-note-head { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--color-muted-text); }',
    '.app-note-app { flex: 1; min-inline-size: 0; font-weight: 600; color: var(--color-on-surface); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.app-note[data-platform="android"] .app-note-app { flex: none; font-weight: 500; color: var(--color-muted-text); }',
    '.app-note[data-platform="android"] .app-note-time::before { content: "•"; margin-inline-end: 6px; }',
    '.app-note-body { display: flex; gap: 10px; align-items: start; }',
    '.app-note-words { display: grid; flex: 1; min-inline-size: 0; font-size: 15px; }',
    '.app-note-words > span { color: var(--color-on-surface); }',
    '.app-note-pic { display: block; flex: none; inline-size: 64px; block-size: 64px; border-radius: 12px; overflow: hidden; background: radial-gradient(60% 60% at 30% 30%, var(--color-primary-300), transparent 70%), linear-gradient(140deg, var(--color-secondary-400), var(--color-primary-600)); }',
    '.app-note-actions { display: flex; gap: 8px; }',
    '.app-note-action { flex: 1; min-block-size: 40px; border: 0; border-radius: 14px; background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); color: var(--color-on-surface); font: inherit; font-size: 14px; font-weight: 600; }',
    '.app-note[data-platform="android"] .app-note-action { flex: none; border-radius: 20px; padding-inline: 14px; background: none; color: var(--md-p-text, var(--color-accent-text)); }'
  ].join('\n');

  H.appKit = {
    make: make,
    tones: tones,
    iconColors: iconColors,
    css: CSS,
    text: TEXT,
    SHELL_DEFAULT: JSON.parse(JSON.stringify(SHELL_DEFAULT)),
    ICON_DEFAULT: JSON.parse(JSON.stringify(ICON_DEFAULT)),
    GLYPHS: GLYPHS.slice(),
    vibrations: function () {
      return vibrations;
    }
  };
})(typeof self !== 'undefined' ? self : this);
