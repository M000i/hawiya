/*
 * App theme files (catalog plan, phase 4). Browser: window.Hawiya.native (load generate.js and its dependencies
 * first); Node: require.
 *
 *   files(identity) -> { 'hawiya_theme.dart', 'HawiyaTheme.swift', 'HawiyaTheme.kt', 'hawiya-theme.ts' }
 *                      the identity's values for Flutter, SwiftUI, Jetpack Compose and React Native (text, each
 *                      ending with one newline), from generate.nativeSpec: the same values as tokens.css and
 *                      DESIGN.md (1px there = 1 pt / dp here). Throws on an invalid identity.
 *   NAMES           -> the four file names, in that order.
 *   forType(type)   -> true for the project types built outside the browser (mobile, tablet and desktop apps): only their
 *                      export carries these files.
 *
 * No clock and no randomness: the same identity always gives the same bytes.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports && typeof require === 'function') {
    module.exports = factory(function () {
      return require('./generate.js');
    });
  } else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.native = factory(function () {
      return root.Hawiya.generate;
    });
  }
})(typeof self !== 'undefined' ? self : this, function (getGenerate) {
  'use strict';

  var NAMES = ['hawiya_theme.dart', 'HawiyaTheme.swift', 'HawiyaTheme.kt', 'hawiya-theme.ts'];
  var ROLES = [
    'primary',
    'onPrimary',
    'secondary',
    'onSecondary',
    'accentText',
    'background',
    'surface',
    'onSurface',
    'mutedText',
    'border',
    'success',
    'warning',
    'danger',
    'info',
    'focusRing',
    'controlBorder',
    'onDanger'
  ];
  var ROLE_NOTE = {
    primary: 'main action fill (one main action per screen), selected states',
    onPrimary: 'text and icons on primary',
    secondary: 'second accent: badges, secondary highlights',
    onSecondary: 'text and icons on secondary',
    accentText: 'links and accent-colored text on background and surface',
    background: 'screen background',
    surface: 'cards, inputs, panels and secondary buttons',
    onSurface: 'body text and headings',
    mutedText: 'captions, helper text, metadata',
    border: 'dividers and decorative borders (not control boundaries)',
    success: 'success state: icons, borders, fills',
    warning: 'warning state: icons, borders, fills',
    danger: 'error and destructive state: icons, borders, fills',
    info: 'information state: icons, borders, fills',
    focusRing: 'keyboard focus outline',
    controlBorder: 'boundaries of inputs and secondary buttons',
    onDanger: 'text on a danger fill (white or black, whichever reads better)'
  };
  // A role's words: with the chosen parts that take it, when the identity carries them.
  function roleNote(s, role) {
    return (s.parts && s.parts.uses[role]) || ROLE_NOTE[role];
  }
  function roleSentence(s, role) {
    var t = roleNote(s, role);
    return t.charAt(0).toUpperCase() + t.slice(1) + '.';
  }
  var SIZES = ['sm', 'md', 'lg'];
  var RAMP_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

  function spec(identity) {
    var g = getGenerate();
    if (!g || typeof g.nativeSpec !== 'function') throw new Error('Hawiya.native: load generate.js before native.js');
    return g.nativeSpec(identity);
  }

  /* ---------- shared helpers ---------- */

  // A spring (phase 8) as mass 1, stiffness and damping: response is the period in ms of the undamped spring,
  // damping the damping fraction (1 = no bounce). Null when it has no response (no motion: everything is instant).
  function springOf(mo) {
    if (!mo.spring || !(mo.spring.response > 0)) return null;
    var k = Math.pow((2 * Math.PI) / (mo.spring.response / 1000), 2);
    return {
      response: mo.spring.response / 1000,
      ratio: mo.spring.damping,
      stiffness: k,
      damping: 2 * mo.spring.damping * Math.sqrt(k),
      // How long it takes to settle, in ms (tokens.css --motion-spring-duration), for APIs that want a duration.
      ms: getGenerate().springCurve(mo.spring.response, mo.spring.damping).ms
    };
  }
  // The plain fade under reduced motion (phase 8, batch 2): under 100ms; none when nothing moves at all.
  function reducedFadeOf(mo) {
    return springOf(mo) ? 90 : 0;
  }

  // Moving between screens (phase 8, batch 2): the one-line head of the HawiyaScreens block.
  function screensHead(sc) {
    return (
      'Moving between screens' +
      (sc.platform === 'system' ? '' : ' (the mobile shell: ' + sc.platform + ')') +
      ', as DESIGN.md says under Motion.'
    );
  }

  // Gestures and small feedback (phase 8, batch 3): each value of the HawiyaGestures block with its words, the same in
  // the four files. kind: ratio | speed (points a second) | length (points) | time (ms).
  function gestureValues(g) {
    var list = [
      ['fling', 'speed', g.fling, 'A release faster than this goes where it was thrown, however short the drag'],
      ['sheetDismiss', 'ratio', g.sheetDismiss, 'A sheet let go past this part of its height closes'],
      ['hold', 'time', g.hold, 'How long a press is held, the finger still, before it opens a menu or lifts a row'],
      ['lift', 'ratio', g.lift, 'The scale of a row lifted for reordering (1: it does not grow)'],
      [
        'tabPulse',
        'ratio',
        g.tabPulse,
        "The scale the chosen tab's icon grows to before it springs back (1: no pulse)"
      ],
      ['tick', 'time', g.tick, 'How long a check mark takes to draw itself (0: at once)']
    ];
    if (g.refresh)
      list.splice(2, 0, ['refreshAt', 'length', g.refreshAt, 'A list pulled down past this refreshes when let go']);
    if (g.swipe)
      list.splice(1, 0, [
        'swipeOpen',
        'ratio',
        g.swipeOpen,
        "A row let go past this part of its actions' width stays open"
      ]);
    return list;
  }
  var GESTURES_HEAD = 'Gestures and small feedback, as DESIGN.md says under Motion.';
  // Moments and states (phase 8, batch 4): the HawiyaMoments block; its values and their words come from moments.js.
  var MOMENTS_HEAD = 'Moments and states (counts, pops, skeletons, a refused field), as DESIGN.md says under Motion.';
  var RUBBER_HEAD =
    'How far something moves when the finger is `past` its edge: less and less, like rubber. `size`: the height or width of the thing dragged.';

  // A number as code: at most 2 decimals, no float noise (39.06, 66.4, 16).
  function n(x) {
    return String(Math.round(x * 100) / 100);
  }
  function hex6(hex) {
    return hex.slice(1).toUpperCase();
  }
  function argb(hex, alpha) {
    var a = alpha === undefined ? 255 : Math.round(alpha * 255);
    return '0x' + ('0' + a.toString(16).toUpperCase()).slice(-2) + hex6(hex);
  }
  // 'headline-3xl' -> 'headline3xl', 'body-md' -> 'bodyMd'
  function camel(name) {
    return name.replace(/-([a-z0-9])/g, function (_, ch) {
      return ch.toUpperCase();
    });
  }
  // The identity name inside a one-line comment: no line breaks, no direction controls, no comment closers.
  function plain(s) {
    return String(s)
      .replace(/[\u0000-\u001f\u007f\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
      .replace(/\*\//g, '* /')
      .replace(/\s+/g, ' ')
      .trim();
  }
  // A type style's own line height (the chosen button's label), else the identity's.
  function lhOf(s, t) {
    return t.lineHeight || s.lineHeight;
  }

  var LANG = { ar: 'Arabic', en: 'English', 'ar+en': 'Arabic and English' };
  var DIR = {
    rtl: 'right to left',
    ltr: 'left to right',
    both: 'Arabic screens right to left, English screens left to right'
  };

  function header(s, framework) {
    return [
      'Hawiya theme for ' +
        framework +
        ': the identity "' +
        plain(s.name) +
        '" (' +
        s.typeLabel +
        ', ' +
        LANG[s.language] +
        ', ' +
        DIR[s.direction] +
        ').',
      'Generated by Hawiya from identity.json. Do not edit by hand: change the identity and export again.',
      'The values are those of DESIGN.md and tokens.css (1px there = 1 pt / dp here); DESIGN.md says how to use them.'
    ];
  }

  // The chosen parts in words, the same in the four files: none of the frameworks draws them so by itself, and only
  // Flutter's theme has slots for them. unit: pt or dp.
  function partLines(s, unit) {
    if (!s.parts) return [];
    var g = getGenerate();
    var L = s.parts.looks;
    var on = s.parts.onCard;
    var o = {
      role: g.camelRole,
      token: function (x) {
        return x;
      },
      unit: unit
    };
    var out = [
      '',
      'The chosen parts, as DESIGN.md draws them ("The chosen parts in code"); not the look the framework gives by default:'
    ];
    [
      ['Main button', L.button],
      ['Secondary button', L.secondary],
      ['Card', L.card],
      ["The card's head", L.head && { fill: L.head.fill, text: L.head.text, edges: [] }],
      ['Form field', L.input]
    ].forEach(function (p) {
      if (p[1]) out.push('- ' + p[0] + (p[1].style ? ' (' + p[1].style + ')' : '') + ': ' + g.lookWords(p[1], o) + '.');
    });
    if (on)
      out.push(
        '- On ' +
          (on.part === 'card' ? 'this card' : "the card's head") +
          ' (' +
          g.camelRole(on.fill) +
          ') focusRing and controlBorder are too weak: a 2' +
          unit +
          ' ring in ' +
          g.camelRole(on.on) +
          ' around a switch, check box or radio, and ' +
          g.camelRole(on.on) +
          ' for the focus outline, a field\'s line and label; the rest is in DESIGN.md, "On a colored card".'
      );
    return out;
  }

  function modeLine(s) {
    var m = s.mode;
    if (m.only === 'light') return 'Modes: light only. Build no dark mode and no switch, whatever the device prefers.';
    if (m.only === 'dark') return 'Modes: dark only. Build no light mode and no switch, whatever the device prefers.';
    if (!m.offersSwitch) return 'Modes: follow the device (dark when it prefers dark). Build no light/dark switch.';
    if (m.open === 'light')
      return 'Modes: the app opens in light, whatever the device prefers, and offers a light/dark switch that remembers the choice.';
    if (m.open === 'dark')
      return 'Modes: the app opens in dark, whatever the device prefers, and offers a light/dark switch that remembers the choice.';
    return 'Modes: follow the device (dark when it prefers dark), and offer a light/dark switch that remembers the choice.';
  }

  function fontNames(s) {
    var out = [];
    ['heading', 'body', 'numerals'].forEach(function (r) {
      var f = s.fonts[r];
      if (!f.device && out.indexOf(f.name) === -1) out.push(f.name);
    });
    return out;
  }

  function fontLine(s, how) {
    var names = fontNames(s);
    if (!names.length) return ["Fonts: the identity uses the device's own font; there is no font file to add."];
    return [
      'Fonts: add the files of ' +
        names.join(' and ') +
        ' (Google Fonts, weights 400, 600 and 700) to the app ' +
        how +
        '.',
      'Until they are added the text falls back to the device font.'
    ];
  }

  function digitsLine(s) {
    return s.easternArabicDigits
      ? 'Numbers: the identity writes Eastern Arabic digits in Arabic text: format numbers with the Arabic locale (ar).'
      : 'Numbers: the identity writes Western digits (0-9), also in Arabic text: format numbers with a Latin-digit locale (ar-u-nu-latn or en).';
  }

  function headlineSlots(s) {
    // The headline styles from the smallest up, onto Material's slots from titleLarge up.
    var heads = s.text
      .filter(function (t) {
        return t.role === 'heading';
      })
      .reverse();
    var slots = [
      'titleLarge',
      'headlineSmall',
      'headlineMedium',
      'headlineLarge',
      'displaySmall',
      'displayMedium',
      'displayLarge'
    ];
    var out = [];
    heads.forEach(function (h, i) {
      if (i < slots.length) out.push([slots[i], camel(h.name)]);
    });
    return out;
  }

  // Material's body and label slots: body-md for the body, label-md for titles and labels, the first smaller body
  // style (body-sm, else the next) for the small slots.
  function bodySlots(s) {
    var small = s.text.filter(function (t) {
      return t.role === 'body' && ['body-md', 'label-md', 'button-label'].indexOf(t.name) === -1;
    });
    var sm = small.length ? camel(small[0].name) : 'bodyMd';
    var xs = small.length ? camel(small[small.length - 1].name) : 'bodyMd';
    return [
      ['bodyLarge', 'bodyMd'],
      ['bodyMedium', 'bodyMd'],
      ['bodySmall', sm],
      ['titleMedium', 'labelMd'],
      ['titleSmall', 'labelMd'],
      ['labelLarge', 'labelMd'],
      ['labelMedium', sm],
      ['labelSmall', xs]
    ];
  }

  function layers(s, mode, sz) {
    return s.shadows[mode][sz].filter(function (l) {
      return !l.inset;
    });
  }
  function hasInset(s) {
    return s.modes.some(function (mode) {
      return SIZES.some(function (sz) {
        return s.shadows[mode][sz].some(function (l) {
          return l.inset;
        });
      });
    });
  }

  /* =========================================================================================
   * Flutter (Dart)
   * ========================================================================================= */

  function dart(s) {
    var o = [];
    var has = function (mode) {
      return s.modes.indexOf(mode) !== -1;
    };
    var c = function (line) {
      o.push(line === '' ? '//' : '// ' + line);
    };
    header(s, 'Flutter').forEach(c);
    c('');
    fontLine(
      s,
      'and declare each family in pubspec.yaml under flutter: fonts:, with the family name used in HawiyaFonts'
    ).forEach(c);
    if (s.direction === 'both')
      c(
        'Direction: give MaterialApp the locales ar and en (flutter_localizations): Arabic screens lay out right to left.'
      );
    else if (s.direction === 'rtl')
      c(
        "Direction: right to left. Give MaterialApp locale: Locale('ar') with flutter_localizations, so every screen lays out right to left."
      );
    else c('Direction: left to right.');
    c(digitsLine(s));
    c(modeLine(s));
    partLines(s, 'pt').forEach(c);
    c('');
    var use =
      'Use: MaterialApp(' +
      (has('light') ? 'theme: hawiyaLightTheme, ' : 'theme: hawiyaDarkTheme, ') +
      (has('light') && has('dark') ? 'darkTheme: hawiyaDarkTheme, ' : '') +
      'themeMode: hawiyaThemeMode, ...);';
    c(use);
    c(
      'the roles Material has no slot for come from HawiyaColors.of(context), the shadows from HawiyaShadows.of(context).'
    );
    o.push('');
    // The iOS push (CupertinoPageTransitionsBuilder) lives in the Cupertino library.
    if (s.screens) o.push("import 'package:flutter/cupertino.dart';");
    o.push("import 'package:flutter/material.dart';");
    o.push('');

    // Colors
    o.push('/// The color roles of DESIGN.md for one mode.');
    o.push('class HawiyaColors {');
    o.push('  const HawiyaColors({');
    ROLES.forEach(function (r) {
      o.push('    required this.' + r + ',');
    });
    o.push('  });');
    o.push('');
    ROLES.forEach(function (r) {
      o.push('  /// ' + roleSentence(s, r));
      o.push('  final Color ' + r + ';');
    });
    s.modes.forEach(function (mode) {
      o.push('');
      o.push('  static const HawiyaColors ' + mode + ' = HawiyaColors(');
      ROLES.forEach(function (r) {
        o.push('    ' + r + ': Color(' + argb(s.colors[mode][r]) + '),');
      });
      o.push('  );');
    });
    o.push('');
    o.push('  static HawiyaColors of(BuildContext context) =>');
    o.push(
      s.modes.length === 2
        ? '      Theme.of(context).brightness == Brightness.dark ? dark : light;'
        : '      ' + s.modes[0] + ';'
    );
    o.push('}');
    o.push('');

    // Ramps
    o.push('/// Eleven-step ramps, the same in both modes: index 0 is 50 (lightest), index 10 is 950 (darkest).');
    o.push('class HawiyaRamps {');
    Object.keys(s.ramps).forEach(function (r) {
      o.push('  static const List<Color> ' + r + ' = [');
      s.ramps[r].forEach(function (h, i) {
        o.push('    Color(' + argb(h) + '), // ' + RAMP_STEPS[i]);
      });
      o.push('  ];');
    });
    o.push('}');
    o.push('');

    if (s.chart) {
      o.push('/// Chart colors: series in this order, never cycled; sequential from the lowest value to the highest;');
      o.push('/// diverging low, mid (the baseline) and high.');
      o.push('class HawiyaChartColors {');
      o.push('  const HawiyaChartColors({required this.series, required this.sequential, required this.diverging});');
      o.push('  final List<Color> series;');
      o.push('  final List<Color> sequential;');
      o.push('  final List<Color> diverging;');
      s.modes.forEach(function (mode) {
        var ch = s.chart[mode];
        var list = function (a) {
          return (
            '[' +
            a
              .map(function (h) {
                return 'Color(' + argb(h) + ')';
              })
              .join(', ') +
            ']'
          );
        };
        o.push('');
        o.push('  static const HawiyaChartColors ' + mode + ' = HawiyaChartColors(');
        o.push('    series: ' + list(ch.series) + ',');
        o.push('    sequential: ' + list(ch.sequential) + ',');
        o.push('    diverging: ' + list(ch.diverging) + ',');
        o.push('  );');
      });
      o.push('');
      o.push('  static HawiyaChartColors of(BuildContext context) =>');
      o.push(
        s.modes.length === 2
          ? '      Theme.of(context).brightness == Brightness.dark ? dark : light;'
          : '      ' + s.modes[0] + ';'
      );
      o.push('}');
      o.push('');
    }

    // Fonts and text
    o.push('/// Font families (null = the device font).');
    o.push('class HawiyaFonts {');
    ['heading', 'body', 'numerals'].forEach(function (r) {
      var f = s.fonts[r];
      o.push(
        f.device
          ? '  static const String? ' + r + ' = null;'
          : '  static const String ' + r + ' = ' + JSON.stringify(f.name) + ';'
      );
    });
    o.push('}');
    o.push('');
    o.push('/// The type styles of DESIGN.md. Use only these sizes.');
    o.push('class HawiyaText {');
    o.push('  static const double lineHeight = ' + n(s.lineHeight) + ';');
    s.text.forEach(function (t) {
      var parts = [
        'fontFamily: HawiyaFonts.' + t.role,
        'fontSize: ' + n(t.size),
        'fontWeight: FontWeight.w' + t.weight,
        'height: ' + (t.lineHeight ? n(t.lineHeight) : 'lineHeight')
      ];
      if (t.tabular) parts.push('fontFeatures: [FontFeature.tabularFigures()]');
      o.push('  static const TextStyle ' + camel(t.name) + ' = TextStyle(' + parts.join(', ') + ');');
    });
    o.push('}');
    o.push('');

    // Radius, spacing, sizes, motion
    o.push('/// Corner radius.');
    o.push('class HawiyaRadius {');
    ['sm', 'md', 'lg', 'full'].forEach(function (r) {
      o.push('  static const double ' + r + ' = ' + n(s.radius[r]) + ';');
    });
    o.push('}');
    o.push('');
    o.push('/// Spacing: the unit and the allowed steps (use only these).');
    o.push('class HawiyaSpace {');
    o.push('  static const double unit = ' + n(s.spacing.unit) + ';');
    s.spacing.scale.forEach(function (px, i) {
      o.push('  static const double space' + i + ' = ' + n(px) + ';');
    });
    o.push('}');
    o.push('');
    if (s.sizes) {
      o.push('/// Sizes of the chosen buttons, cards and icons.');
      o.push('class HawiyaSizes {');
      o.push(
        '  static const EdgeInsets buttonPadding = EdgeInsets.symmetric(vertical: ' +
          n(s.sizes.button.paddingBlock) +
          ', horizontal: ' +
          n(s.sizes.button.paddingInline) +
          ');'
      );
      o.push('  static const EdgeInsets cardPadding = EdgeInsets.all(' + n(s.sizes.card.padding) + ');');
      o.push('  static const double iconSize = ' + n(s.sizes.icon.size) + ';');
      if (s.sizes.icon.strokeWidth !== undefined)
        o.push('  static const double iconStrokeWidth = ' + n(s.sizes.icon.strokeWidth) + ';');
      o.push('}');
      o.push('');
    }
    if (s.motion) {
      var mo = s.motion;
      o.push('/// Motion. When HawiyaMotion.reduced(context) is true, use HawiyaMotion.of(context, ...)');
      o.push('/// (Duration.zero) and no movement.');
      o.push('class HawiyaMotion {');
      ['fast', 'base', 'slow'].forEach(function (k) {
        o.push('  static const Duration ' + k + ' = Duration(milliseconds: ' + mo.duration[k] + ');');
      });
      ['standard', 'enter', 'exit'].forEach(function (k) {
        o.push('  static const Curve ' + k + ' = Cubic(' + mo.easing[k].map(n).join(', ') + ');');
      });
      o.push('  /// The largest movement.');
      o.push('  static const double distance = ' + n(mo.distance) + ';');
      if (mo.spring) {
        var fsp = springOf(mo);
        if (fsp) {
          o.push(
            '  /// The spring for what opens, closes and follows a finger (SpringSimulation, AnimationController.animateWith).'
          );
          o.push(
            '  static const SpringDescription spring = SpringDescription(mass: 1, stiffness: ' +
              n(fsp.stiffness) +
              ', damping: ' +
              n(fsp.damping) +
              ');'
          );
        } else o.push('  /// No spring: sheets, screens and dragged things move to their place at once.');
        o.push('  /// The scale of a pressed control (1 = it does not shrink).');
        o.push('  static const double press = ' + n(mo.press) + ';');
        o.push('  /// The step between the items of a list that comes in.');
        o.push('  static const Duration stagger = Duration(milliseconds: ' + mo.stagger + ');');
        if (springOf(mo)) {
          o.push(
            "  /// How long the spring takes to settle, for APIs that want a duration (a sheet's AnimationStyle)."
          );
          o.push('  static const Duration springDuration = Duration(milliseconds: ' + springOf(mo).ms + ');');
        }
        o.push('  /// Under reduced motion: a plain fade this long in place of a move (zero: change at once).');
        o.push('  static const Duration reducedFade = Duration(milliseconds: ' + reducedFadeOf(mo) + ');');
      }
      // MediaQuery.disableAnimations is Android's setting only: iOS's Reduce Motion has its own flag, which MediaQuery
      // leaves out (its documentation says so).
      o.push(
        "  /// Whether the user asks for less motion: Android's Remove animations, or iOS's Reduce Motion (which MediaQuery.disableAnimations leaves out)."
      );
      o.push('  static bool reduced(BuildContext context) =>');
      o.push('      MediaQuery.disableAnimationsOf(context) ||');
      o.push('      View.of(context).platformDispatcher.accessibilityFeatures.reduceMotion;');
      if (mo.spring)
        o.push(
          '  /// [d], or no time at all under reduced motion. AnimatedSize takes no zero duration: leave it out then.'
        );
      o.push('  static Duration of(BuildContext context, Duration d) => reduced(context) ? Duration.zero : d;');
      o.push('}');
      o.push('');
    }
    if (s.screens) {
      var fs = s.screens;
      var droid = fs.platform === 'ios' ? 'CupertinoPageTransitionsBuilder' : 'PredictiveBackPageTransitionsBuilder';
      o.push('/// ' + screensHead(fs));
      o.push('class HawiyaScreens {');
      o.push('  /// The push and the back swipe, set in hawiyaTheme (ThemeData.pageTransitionsTheme).');
      o.push(
        '  static const PageTransitionsTheme pageTransitions = PageTransitionsTheme(builders: <TargetPlatform, PageTransitionsBuilder>{'
      );
      o.push('    TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),');
      o.push('    TargetPlatform.android: ' + droid + '(),');
      o.push('  });');
      o.push("  /// Where a sheet stops, as parts of the screen's height (DraggableScrollableSheet).");
      o.push(
        '  static const List<double> sheetStops = <double>[' +
          fs.sheetStops
            .map(function (x) {
              return x.toFixed(1);
            })
            .join(', ') +
          '];'
      );
      o.push('  /// A card grows into its screen (Hero).');
      o.push('  static const bool zoom = ' + fs.zoom + ';');
      o.push(
        '  /// How much slower than the content a picture at the head of a screen scrolls (0: with it, 0.5: at half its speed).'
      );
      o.push('  static const double parallax = ' + n(fs.parallax) + ';');
      o.push('  /// The picture stretches when the page is pulled down past its top.');
      o.push('  static const bool stretch = ' + fs.stretch + ';');
      o.push('  /// The fade between tabs.');
      o.push('  static const Duration tabFade = Duration(milliseconds: ' + fs.tabFade + ');');
      o.push('}');
      o.push('');
    }
    if (s.gestures) {
      o.push('/// ' + GESTURES_HEAD);
      o.push('class HawiyaGestures {');
      gestureValues(s.gestures).forEach(function (v) {
        o.push('  /// ' + v[3] + (v[1] === 'speed' ? ' (points a second).' : '.'));
        o.push(
          v[1] === 'time'
            ? '  static const Duration ' + v[0] + ' = Duration(milliseconds: ' + v[2] + ');'
            : '  static const double ' + v[0] + ' = ' + n(v[2]) + ';'
        );
      });
      o.push('  /// ' + RUBBER_HEAD);
      o.push('  static double rubberBand(double past, double size) {');
      o.push('    if (size <= 0) return 0;');
      o.push('    final double pull = past.abs();');
      o.push('    final double moved = (1 - 1 / (pull * ' + n(s.gestures.rubber) + ' / size + 1)) * size;');
      o.push('    return past < 0 ? -moved : moved;');
      o.push('  }');
      o.push('}');
      o.push('');
    }
    if (s.moments) {
      o.push('/// ' + MOMENTS_HEAD);
      o.push('class HawiyaMoments {');
      s.moments.forEach(function (v) {
        o.push('  /// ' + v[3] + '.');
        o.push(
          v[1] === 'time'
            ? '  static const Duration ' + v[0] + ' = Duration(milliseconds: ' + v[2] + ');'
            : '  static const double ' + v[0] + ' = ' + n(v[2]) + ';'
        );
      });
      o.push('}');
      o.push('');
    }

    // Shadows
    o.push(
      '/// Shadows sm, md and lg of one mode' +
        (hasInset(s) ? ' (inner layers are left out: Flutter draws no inset shadow)' : '') +
        '.'
    );
    o.push('class HawiyaShadows {');
    o.push('  const HawiyaShadows({required this.sm, required this.md, required this.lg});');
    o.push('  final List<BoxShadow> sm;');
    o.push('  final List<BoxShadow> md;');
    o.push('  final List<BoxShadow> lg;');
    s.modes.forEach(function (mode) {
      o.push('');
      o.push('  static const HawiyaShadows ' + mode + ' = HawiyaShadows(');
      SIZES.forEach(function (sz) {
        var ls = layers(s, mode, sz);
        if (!ls.length) return o.push('    ' + sz + ': [],');
        o.push('    ' + sz + ': [');
        ls.forEach(function (l) {
          o.push(
            '      BoxShadow(color: Color(' +
              argb(l.color, l.alpha) +
              '), offset: Offset(' +
              n(l.x) +
              ', ' +
              n(l.y) +
              '), blurRadius: ' +
              n(l.blur) +
              ', spreadRadius: ' +
              n(l.spread) +
              '),'
          );
        });
        o.push('    ],');
      });
      o.push('  );');
    });
    o.push('');
    o.push('  static HawiyaShadows of(BuildContext context) =>');
    o.push(
      s.modes.length === 2
        ? '      Theme.of(context).brightness == Brightness.dark ? dark : light;'
        : '      ' + s.modes[0] + ';'
    );
    o.push('}');
    o.push('');

    // Modes and theme
    var themeMode = s.mode.only ? s.mode.only : s.mode.open === 'system' ? 'system' : s.mode.open;
    o.push(
      '/// The mode the app opens in' +
        (s.mode.offersSwitch ? "; the app's light/dark switch changes it and remembers the choice." : '.')
    );
    o.push('const ThemeMode hawiyaThemeMode = ThemeMode.' + themeMode + ';');
    o.push('const bool hawiyaOffersModeSwitch = ' + (s.mode.offersSwitch ? 'true' : 'false') + ';');
    o.push('');
    if (s.direction !== 'both') {
      o.push('const TextDirection hawiyaTextDirection = TextDirection.' + s.direction + ';');
      o.push('');
    }
    o.push('TextTheme _hawiyaTextTheme() => const TextTheme(');
    headlineSlots(s)
      .concat(bodySlots(s))
      .forEach(function (p) {
        o.push('      ' + p[0] + ': HawiyaText.' + p[1] + ',');
      });
    o.push('    );');
    o.push('');
    o.push('ThemeData _hawiyaTheme(HawiyaColors c, Brightness brightness) {');
    o.push('  final scheme = ColorScheme(');
    o.push('    brightness: brightness,');
    o.push('    primary: c.primary,');
    o.push('    onPrimary: c.onPrimary,');
    o.push('    secondary: c.secondary,');
    o.push('    onSecondary: c.onSecondary,');
    o.push('    error: c.danger,');
    o.push('    onError: c.onDanger,');
    o.push('    surface: c.background,');
    o.push('    onSurface: c.onSurface,');
    o.push('    onSurfaceVariant: c.mutedText,');
    o.push('    surfaceContainerLowest: c.surface,');
    o.push('    surfaceContainerLow: c.surface,');
    o.push('    surfaceContainer: c.surface,');
    o.push('    surfaceContainerHigh: c.surface,');
    o.push('    surfaceContainerHighest: c.surface,');
    o.push('    outline: c.controlBorder,');
    o.push('    outlineVariant: c.border,');
    o.push('    surfaceTint: const Color(0x00000000),');
    o.push('  );');
    var L = s.parts ? s.parts.looks : {};
    var col = function (role) {
      return role === 'transparent' ? 'Colors.transparent' : 'c.' + getGenerate().camelRole(role);
    };
    var side = function (line) {
      return 'BorderSide(color: ' + col(line.color) + (line.width === 1 ? '' : ', width: ' + n(line.width)) + ')';
    };
    var corners = function (look, fallback) {
      var r = (look && look.radius) || fallback;
      if (r === 'none') return 'BorderRadius.zero';
      if (look && look.topOnly) return 'const BorderRadius.vertical(top: Radius.circular(HawiyaRadius.' + r + '))';
      return 'BorderRadius.circular(HawiyaRadius.' + r + ')';
    };
    o.push('  final shape = RoundedRectangleBorder(borderRadius: ' + corners(L.button, 'md') + ');');
    // A field with a line under it only (its bottom edge) takes Material's underline border.
    var under =
      L.input &&
      !L.input.border &&
      L.input.edges.filter(function (e) {
        return e.side === 'block-end';
      })[0];
    var fieldLine = under || (L.input && L.input.border) || { width: 1, color: 'control-border' };
    o.push('  final fieldBorder = ' + (under ? 'UnderlineInputBorder(' : 'OutlineInputBorder('));
    o.push('    borderRadius: ' + corners(L.input, 'md') + ',');
    o.push('    borderSide: ' + side(fieldLine) + ',');
    o.push('  );');
    // What a button's style takes from its look: the fill, the text, the line; `old` for an identity without the code.
    var buttonStyle = function (look, old) {
      if (!look) return old;
      var text = 'HawiyaText.buttonLabel' + (look.underline ? '.copyWith(decoration: TextDecoration.underline)' : '');
      return (
        'backgroundColor: ' +
        col(look.fill || 'primary') +
        ', foregroundColor: ' +
        col(look.text || 'on-primary') +
        ', side: ' +
        (look.border ? side(look.border) : 'BorderSide.none') +
        ', textStyle: ' +
        text
      );
    };
    // What Material's slots cannot hold: a line on one edge, a dashed or double line, a shadow, the text on the card.
    var beyond = function (look, extra) {
      if (!look) return [];
      var out = extra || [];
      if (look.edges.length) out.push('its line on one edge');
      if (look.border && look.border.style !== 'solid') out.push('its ' + look.border.style + ' line (solid here)');
      if (typeof look.shadow === 'string')
        out.push('its shadow (HawiyaShadows.of(context).' + look.shadow + ', in a DecoratedBox)');
      else if (look.shadow) out.push('its hard shadow');
      return out.length ? ['      // Draw yourself, as in the head of this file: ' + out.join('; ') + '.'] : [];
    };
    var pushAll = function (lines) {
      lines.forEach(function (l) {
        o.push(l);
      });
    };
    var pad = s.sizes ? ', padding: HawiyaSizes.buttonPadding' : '';
    o.push('  return ThemeData(');
    o.push('    useMaterial3: true,');
    o.push('    brightness: brightness,');
    o.push('    colorScheme: scheme,');
    o.push('    scaffoldBackgroundColor: c.background,');
    o.push('    fontFamily: HawiyaFonts.body,');
    o.push('    textTheme: _hawiyaTextTheme().apply(bodyColor: c.onSurface, displayColor: c.onSurface),');
    if (s.screens) o.push('    pageTransitionsTheme: HawiyaScreens.pageTransitions,');
    o.push('    dividerTheme: DividerThemeData(color: c.border, thickness: 1, space: 1),');
    o.push('    cardTheme: CardThemeData(');
    pushAll(
      beyond(
        L.card,
        L.head
          ? ['its head (' + col(L.head.fill) + ')']
          : L.card && L.card.text !== 'on-surface'
            ? ['its text color (' + col(L.card.text) + ')']
            : []
      )
    );
    o.push('      color: ' + col((L.card && L.card.fill) || 'surface') + ',');
    o.push('      elevation: 0,');
    o.push(
      '      shape: RoundedRectangleBorder(borderRadius: ' +
        corners(L.card, 'lg') +
        (L.card && L.card.border ? ', side: ' + side(L.card.border) : '') +
        '),'
    );
    o.push('    ),');
    var mainStyle = buttonStyle(
      L.button,
      'backgroundColor: c.primary, foregroundColor: c.onPrimary, textStyle: HawiyaText.labelMd'
    );
    o.push('    filledButtonTheme: FilledButtonThemeData(');
    pushAll(beyond(L.button));
    o.push('      style: FilledButton.styleFrom(' + mainStyle + ', shape: shape' + pad + '),');
    o.push('    ),');
    o.push('    elevatedButtonTheme: ElevatedButtonThemeData(');
    o.push('      style: ElevatedButton.styleFrom(' + mainStyle + ', shape: shape, elevation: 0' + pad + '),');
    o.push('    ),');
    if (L.secondary) o.push('    // The secondary button.');
    o.push('    outlinedButtonTheme: OutlinedButtonThemeData(');
    o.push(
      '      style: OutlinedButton.styleFrom(' +
        buttonStyle(
          L.secondary,
          'backgroundColor: c.surface, foregroundColor: c.accentText, side: BorderSide(color: c.controlBorder), textStyle: HawiyaText.labelMd'
        ) +
        ', shape: shape' +
        pad +
        '),'
    );
    o.push('    ),');
    o.push('    textButtonTheme: TextButtonThemeData(');
    // Every button kind gets the chosen padding (phase 4 measurement: a text button left on Material's default).
    o.push(
      '      style: TextButton.styleFrom(foregroundColor: c.accentText, textStyle: HawiyaText.' +
        (L.button ? 'buttonLabel' : 'labelMd') +
        ', shape: shape' +
        pad +
        '),'
    );
    o.push('    ),');
    o.push('    inputDecorationTheme: InputDecorationTheme(');
    pushAll(beyond(L.input && { edges: [], border: null, shadow: L.input.shadow }));
    var fieldFill = (L.input && L.input.fill) || 'surface';
    o.push('      filled: ' + (fieldFill === 'transparent' ? 'false' : 'true') + ',');
    if (fieldFill !== 'transparent') o.push('      fillColor: ' + col(fieldFill) + ',');
    o.push('      hintStyle: TextStyle(color: c.mutedText),');
    o.push('      helperStyle: TextStyle(color: c.mutedText),');
    o.push('      border: fieldBorder,');
    o.push('      enabledBorder: fieldBorder,');
    o.push('      focusedBorder: fieldBorder.copyWith(borderSide: BorderSide(color: c.focusRing, width: 2)),');
    o.push('      errorBorder: fieldBorder.copyWith(borderSide: BorderSide(color: c.danger)),');
    o.push('      focusedErrorBorder: fieldBorder.copyWith(borderSide: BorderSide(color: c.danger, width: 2)),');
    o.push('    ),');
    o.push('  );');
    o.push('}');
    s.modes.forEach(function (mode) {
      o.push('');
      var cap = mode === 'light' ? 'Light' : 'Dark';
      o.push(
        'final ThemeData hawiya' + cap + 'Theme = _hawiyaTheme(HawiyaColors.' + mode + ', Brightness.' + mode + ');'
      );
    });
    return o.join('\n') + '\n';
  }

  /* =========================================================================================
   * SwiftUI
   * ========================================================================================= */

  function swift(s) {
    var o = [];
    var c = function (line) {
      o.push(line === '' ? '//' : '// ' + line);
    };
    header(s, 'SwiftUI').forEach(c);
    c('');
    fontLine(s, 'target and list each file under "Fonts provided by application" (UIAppFonts) in Info.plist').forEach(
      c
    );
    if (s.direction === 'both')
      c(
        'Direction: SwiftUI lays out Arabic screens right to left from the locale (ar); keep leading/trailing, never left/right.'
      );
    else if (s.direction === 'rtl')
      c(
        "Direction: right to left. Set the app's language to Arabic, or put .environment(\\.layoutDirection, HawiyaLayout.direction) on the root view."
      );
    else c('Direction: left to right.');
    c(digitsLine(s));
    c(modeLine(s));
    partLines(s, 'pt').forEach(c);
    c('');
    c('Use: HawiyaColor.primary, .hawiyaText(.bodyMd), HawiyaRadius.md, HawiyaSpace.space4, .hawiyaShadow(.md);');
    c('on the root view: .preferredColorScheme(HawiyaMode.opensIn) (nil follows the device).');
    o.push('');
    o.push('import SwiftUI');
    o.push('#if canImport(UIKit)');
    o.push('import UIKit');
    o.push('#elseif canImport(AppKit)');
    o.push('import AppKit');
    o.push('#endif');
    o.push('');
    o.push('fileprivate func hawiyaRGB(_ hex: UInt32, _ alpha: Double = 1) -> Color {');
    o.push(
      '    Color(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: alpha)'
    );
    o.push('}');
    var two = s.modes.length === 2;
    if (two) {
      o.push('');
      o.push('// A color that follows the light or dark appearance of the view it is drawn in.');
      o.push('fileprivate func hawiyaDynamic(_ light: UInt32, _ dark: UInt32) -> Color {');
      o.push('    #if canImport(UIKit) && !os(watchOS)');
      o.push('    return Color(UIColor { traits in');
      o.push('        let hex = traits.userInterfaceStyle == .dark ? dark : light');
      o.push(
        '        return UIColor(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255, alpha: 1)'
      );
      o.push('    })');
      o.push('    #elseif canImport(AppKit)');
      o.push('    return Color(NSColor(name: nil) { appearance in');
      o.push('        let hex = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? dark : light');
      o.push(
        '        return NSColor(srgbRed: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255, alpha: 1)'
      );
      o.push('    })');
      o.push('    #else');
      o.push('    return hawiyaRGB(light)');
      o.push('    #endif');
      o.push('}');
    }
    var col = function (getter) {
      if (two) return 'hawiyaDynamic(0x' + hex6(getter('light')) + ', 0x' + hex6(getter('dark')) + ')';
      return 'hawiyaRGB(0x' + hex6(getter(s.modes[0])) + ')';
    };
    o.push('');
    o.push(
      '/// The color roles of DESIGN.md' +
        (two ? '; each one follows the light or dark appearance.' : ' (' + s.modes[0] + ' only).')
    );
    o.push('public enum HawiyaColor {');
    ROLES.forEach(function (r) {
      o.push('    /// ' + roleSentence(s, r));
      o.push(
        '    public static let ' +
          r +
          ' = ' +
          col(function (mode) {
            return s.colors[mode][r];
          })
      );
    });
    o.push('}');
    o.push('');
    o.push('/// Eleven-step ramps, the same in both modes: index 0 is 50 (lightest), index 10 is 950 (darkest).');
    o.push('public enum HawiyaRamp {');
    Object.keys(s.ramps).forEach(function (r) {
      o.push('    public static let ' + r + ': [Color] = [');
      s.ramps[r].forEach(function (h, i) {
        o.push('        hawiyaRGB(0x' + hex6(h) + '), // ' + RAMP_STEPS[i]);
      });
      o.push('    ]');
    });
    o.push('}');
    if (s.chart) {
      o.push('');
      o.push('/// Chart colors: series in this order, never cycled; sequential from the lowest value to the highest;');
      o.push('/// diverging low, mid (the baseline) and high.');
      o.push('public enum HawiyaChartColor {');
      ['series', 'sequential', 'diverging'].forEach(function (k) {
        o.push('    public static let ' + k + ': [Color] = [');
        s.chart[s.modes[0]][k].forEach(function (_, i) {
          o.push(
            '        ' +
              col(function (mode) {
                return s.chart[mode][k][i];
              }) +
              ','
          );
        });
        o.push('    ]');
      });
      o.push('}');
    }
    o.push('');
    o.push('/// Font families (nil = the device font).');
    o.push('public enum HawiyaFontName {');
    ['heading', 'body', 'numerals'].forEach(function (r) {
      var f = s.fonts[r];
      o.push('    public static let ' + r + ': String? = ' + (f.device ? 'nil' : JSON.stringify(f.name)));
    });
    o.push('}');
    o.push('');
    o.push(
      'fileprivate func hawiyaFont(_ name: String?, _ size: CGFloat, _ weight: Font.Weight, _ style: Font.TextStyle) -> Font {'
    );
    o.push('    guard let name else { return .system(size: size, weight: weight) }');
    o.push('    return .custom(name, size: size, relativeTo: style).weight(weight)');
    o.push('}');
    o.push('');
    o.push(
      '/// One type style of DESIGN.md: its font, size and the extra space between lines (line height ' +
        n(s.lineHeight) +
        ').'
    );
    o.push('public struct HawiyaTextStyle: Sendable {');
    o.push('    public let font: Font');
    o.push('    public let size: CGFloat');
    o.push('    public let lineSpacing: CGFloat');
    o.push('}');
    o.push('');
    o.push('/// The type styles of DESIGN.md. Use only these sizes.');
    o.push('public extension HawiyaTextStyle {');
    var WEIGHT = { 400: '.regular', 600: '.semibold', 700: '.bold' };
    s.text.forEach(function (t) {
      var style =
        t.role === 'heading'
          ? '.title'
          : ['body-md', 'label-md', 'numeric-md', 'button-label'].indexOf(t.name) !== -1
            ? '.body'
            : '.footnote';
      var font =
        'hawiyaFont(HawiyaFontName.' +
        t.role +
        ', ' +
        n(t.size) +
        ', ' +
        WEIGHT[t.weight] +
        ', ' +
        style +
        ')' +
        (t.tabular ? '.monospacedDigit()' : '');
      o.push(
        '    static let ' +
          camel(t.name) +
          ' = HawiyaTextStyle(font: ' +
          font +
          ', size: ' +
          n(t.size) +
          ', lineSpacing: ' +
          n(t.size * (lhOf(s, t) - 1)) +
          ')'
      );
    });
    o.push('}');
    o.push('');
    o.push('public extension View {');
    o.push('    /// Sets the font and line spacing of a DESIGN.md type style.');
    o.push('    func hawiyaText(_ style: HawiyaTextStyle) -> some View {');
    o.push('        font(style.font).lineSpacing(style.lineSpacing)');
    o.push('    }');
    o.push('');
    o.push('    /// Draws a DESIGN.md shadow in the current light or dark appearance.');
    o.push('    func hawiyaShadow(_ shadow: HawiyaShadow) -> some View {');
    o.push('        modifier(HawiyaShadowModifier(shadow: shadow))');
    o.push('    }');
    o.push('}');
    o.push('');
    o.push('/// Corner radius.');
    o.push('public enum HawiyaRadius {');
    ['sm', 'md', 'lg', 'full'].forEach(function (r) {
      o.push('    public static let ' + r + ': CGFloat = ' + n(s.radius[r]));
    });
    o.push('}');
    o.push('');
    o.push('/// Spacing: the unit and the allowed steps (use only these).');
    o.push('public enum HawiyaSpace {');
    o.push('    public static let unit: CGFloat = ' + n(s.spacing.unit));
    s.spacing.scale.forEach(function (px, i) {
      o.push('    public static let space' + i + ': CGFloat = ' + n(px));
    });
    o.push('}');
    if (s.sizes) {
      o.push('');
      o.push('/// Sizes of the chosen buttons, cards and icons.');
      o.push('public enum HawiyaSize {');
      o.push('    public static let buttonPaddingBlock: CGFloat = ' + n(s.sizes.button.paddingBlock));
      o.push('    public static let buttonPaddingInline: CGFloat = ' + n(s.sizes.button.paddingInline));
      o.push('    public static let cardPadding: CGFloat = ' + n(s.sizes.card.padding));
      o.push('    public static let iconSize: CGFloat = ' + n(s.sizes.icon.size));
      if (s.sizes.icon.strokeWidth !== undefined)
        o.push('    public static let iconStrokeWidth: CGFloat = ' + n(s.sizes.icon.strokeWidth));
      o.push('}');
    }
    if (s.motion) {
      var mo = s.motion;
      o.push('');
      o.push(
        '/// Motion, in seconds. When @Environment(\\.accessibilityReduceMotion) is true, animate nothing and move nothing.'
      );
      o.push('public enum HawiyaMotion {');
      ['fast', 'base', 'slow'].forEach(function (k) {
        o.push('    public static let ' + k + ': Double = ' + n(mo.duration[k] / 1000));
      });
      ['standard', 'enter', 'exit'].forEach(function (k) {
        o.push(
          '    public static func ' +
            k +
            '(_ duration: Double) -> Animation { .timingCurve(' +
            mo.easing[k].map(n).join(', ') +
            ', duration: duration) }'
        );
      });
      o.push('    /// The largest movement.');
      o.push('    public static let distance: CGFloat = ' + n(mo.distance));
      if (mo.spring) {
        var ssp = springOf(mo);
        if (ssp) {
          o.push('    /// The spring for what opens, closes and follows a finger.');
          o.push(
            '    public static let spring: Animation = .spring(response: ' +
              n(ssp.response) +
              ', dampingFraction: ' +
              n(ssp.ratio) +
              ')'
          );
          // .spring() takes no starting speed; an interpolating spring takes it as a part of the way left to go.
          o.push(
            '    /// The same spring for something a finger lets go of, at the speed it had: `velocity` in points a second (DragGesture.Value.velocity), `distance` from where it is now to where it goes.'
          );
          o.push('    public static func release(_ velocity: CGFloat, over distance: CGFloat) -> Animation {');
          o.push('        guard abs(distance) > 0.5 else { return spring }');
          o.push(
            '        return .interpolatingSpring(Spring(response: ' +
              n(ssp.response) +
              ', dampingRatio: ' +
              n(ssp.ratio) +
              '), initialVelocity: velocity / distance)'
          );
          o.push('    }');
        } else o.push('    /// No spring: sheets, screens and dragged things move to their place at once.');
        o.push('    /// The scale of a pressed control (1 = it does not shrink).');
        o.push('    public static let press: CGFloat = ' + n(mo.press));
        o.push('    /// The step between the items of a list that comes in, in seconds.');
        o.push('    public static let stagger: Double = ' + String(mo.stagger / 1000));
        if (springOf(mo)) {
          o.push('    /// How long the spring takes to settle, in seconds.');
          o.push('    public static let springDuration: Double = ' + String(springOf(mo).ms / 1000));
        }
        o.push(
          '    /// Under reduced motion: a plain fade this long in place of a move, in seconds (0: change at once).'
        );
        o.push('    public static let reducedFade: Double = ' + String(reducedFadeOf(mo) / 1000));
      }
      o.push('}');
    }
    if (s.screens) {
      var ss = s.screens;
      var detents = ss.sheetStops.map(function (x) {
        return x === 1 ? '.large' : '.medium';
      });
      o.push('');
      o.push('/// ' + screensHead(ss) + " The push and the back swipe are NavigationStack's own.");
      o.push('public enum HawiyaScreens {');
      o.push('    /// Where a sheet stops (.presentationDetents).');
      o.push('    public static let sheetDetents: Set<PresentationDetent> = [' + detents.join(', ') + ']');
      o.push('    /// A card grows into its screen (.navigationTransition(.zoom), iOS 18).');
      o.push('    public static let zoom: Bool = ' + ss.zoom);
      o.push(
        '    /// How much slower than the content a picture at the head of a screen scrolls (0: with it, 0.5: at half its speed).'
      );
      o.push('    public static let parallax: CGFloat = ' + n(ss.parallax));
      o.push('    /// The picture stretches when the page is pulled down past its top.');
      o.push('    public static let stretch: Bool = ' + ss.stretch);
      o.push('    /// The fade between tabs, in seconds.');
      o.push('    public static let tabFade: Double = ' + String(ss.tabFade / 1000));
      o.push('}');
    }
    if (s.gestures) {
      o.push('');
      o.push('/// ' + GESTURES_HEAD);
      o.push('public enum HawiyaGestures {');
      gestureValues(s.gestures).forEach(function (v) {
        o.push(
          '    /// ' + v[3] + (v[1] === 'speed' ? ' (points a second).' : v[1] === 'time' ? ', in seconds.' : '.')
        );
        o.push(
          v[1] === 'time'
            ? '    public static let ' + v[0] + ': Double = ' + String(v[2] / 1000)
            : '    public static let ' + v[0] + ': CGFloat = ' + n(v[2])
        );
      });
      o.push('    /// ' + RUBBER_HEAD);
      o.push('    public static func rubberBand(_ past: CGFloat, size: CGFloat) -> CGFloat {');
      o.push('        guard size > 0 else { return 0 }');
      o.push('        let moved = (1 - 1 / (abs(past) * ' + n(s.gestures.rubber) + ' / size + 1)) * size');
      o.push('        return past < 0 ? -moved : moved');
      o.push('    }');
      o.push('}');
    }
    if (s.moments) {
      o.push('');
      o.push('/// ' + MOMENTS_HEAD);
      o.push('public enum HawiyaMoments {');
      s.moments.forEach(function (v) {
        o.push('    /// ' + v[3] + (v[1] === 'time' ? ', in seconds.' : '.'));
        o.push(
          v[1] === 'time'
            ? '    public static let ' + v[0] + ': Double = ' + String(v[2] / 1000)
            : '    public static let ' + v[0] + ': CGFloat = ' + n(v[2])
        );
      });
      o.push('}');
    }
    // Shadows
    var most = 0;
    s.modes.forEach(function (mode) {
      SIZES.forEach(function (sz) {
        most = Math.max(most, layers(s, mode, sz).length);
      });
    });
    o.push('');
    o.push(
      "/// One shadow layer: SwiftUI's radius is half the CSS blur; the CSS spread has no SwiftUI equivalent" +
        (hasInset(s) ? ', and inner layers are left out' : '') +
        '.'
    );
    o.push('public struct HawiyaShadowLayer: Sendable {');
    o.push('    public let color: Color');
    o.push('    public let radius: CGFloat');
    o.push('    public let x: CGFloat');
    o.push('    public let y: CGFloat');
    o.push('    static let none = HawiyaShadowLayer(color: .clear, radius: 0, x: 0, y: 0)');
    o.push('}');
    o.push('');
    o.push('/// Shadows sm, md and lg.');
    o.push('public enum HawiyaShadow: Sendable {');
    o.push('    case sm, md, lg');
    o.push('');
    o.push('    public func layers(_ scheme: ColorScheme) -> [HawiyaShadowLayer] {');
    var layerList = function (mode, sz) {
      return (
        '[' +
        layers(s, mode, sz)
          .map(function (l) {
            return (
              'HawiyaShadowLayer(color: hawiyaRGB(0x' +
              hex6(l.color) +
              ', ' +
              n(l.alpha) +
              '), radius: ' +
              n(l.blur / 2) +
              ', x: ' +
              n(l.x) +
              ', y: ' +
              n(l.y) +
              ')'
            );
          })
          .join(', ') +
        ']'
      );
    };
    if (two) {
      o.push('        switch (self, scheme == .dark) {');
      SIZES.forEach(function (sz) {
        o.push('        case (.' + sz + ', false): return ' + layerList('light', sz));
        o.push('        case (.' + sz + ', true): return ' + layerList('dark', sz));
      });
      o.push('        }');
    } else {
      o.push('        switch self {');
      SIZES.forEach(function (sz) {
        o.push('        case .' + sz + ': return ' + layerList(s.modes[0], sz));
      });
      o.push('        }');
    }
    o.push('    }');
    o.push('}');
    o.push('');
    o.push('private struct HawiyaShadowModifier: ViewModifier {');
    o.push('    @Environment(\\.colorScheme) private var scheme');
    o.push('    let shadow: HawiyaShadow');
    o.push('');
    o.push('    func body(content: Content) -> some View {');
    if (most === 0) {
      o.push('        content');
    } else {
      o.push('        let l = shadow.layers(scheme) + Array(repeating: HawiyaShadowLayer.none, count: ' + most + ')');
      var chain = 'content';
      for (var i = 0; i < most; i++)
        chain +=
          '\n            .shadow(color: l[' +
          i +
          '].color, radius: l[' +
          i +
          '].radius, x: l[' +
          i +
          '].x, y: l[' +
          i +
          '].y)';
      o.push('        return ' + chain);
    }
    o.push('    }');
    o.push('}');
    o.push('');
    var opens = s.mode.only ? '.' + s.mode.only : s.mode.open === 'system' ? 'nil' : '.' + s.mode.open;
    o.push(
      '/// The mode the app opens in (nil follows the device)' +
        (s.mode.offersSwitch ? "; the app's light/dark switch changes it and remembers the choice." : '.')
    );
    o.push('public enum HawiyaMode {');
    o.push('    public static let opensIn: ColorScheme? = ' + opens);
    o.push('    public static let offersSwitch = ' + (s.mode.offersSwitch ? 'true' : 'false'));
    o.push('}');
    if (s.direction !== 'both') {
      o.push('');
      o.push('public enum HawiyaLayout {');
      o.push(
        '    public static let direction: LayoutDirection = ' +
          (s.direction === 'rtl' ? '.rightToLeft' : '.leftToRight')
      );
      o.push('}');
    }
    return o.join('\n') + '\n';
  }

  /* =========================================================================================
   * Jetpack Compose (Kotlin)
   * ========================================================================================= */

  function kotlin(s) {
    var o = [];
    var c = function (line) {
      o.push(line === '' ? '//' : '// ' + line);
    };
    header(s, 'Jetpack Compose (Material 3)').forEach(c);
    c('');
    var names = fontNames(s);
    if (names.length) {
      c(
        'Fonts: add the files of ' +
          names.join(' and ') +
          ' (Google Fonts, weights 400, 600 and 700) to res/font, then set'
      );
      c(
        'each family in HawiyaFonts to FontFamily(Font(R.font.<file>, FontWeight.Normal), Font(..., FontWeight.SemiBold),'
      );
      c('Font(..., FontWeight.Bold)). Until then the text uses the device font.');
    } else {
      c("Fonts: the identity uses the device's own font; there is no font file to add.");
    }
    if (s.direction === 'both')
      c(
        'Direction: Compose lays out Arabic screens right to left from the locale (ar); use start/end, never left/right.'
      );
    else if (s.direction === 'rtl')
      c(
        'Direction: right to left. Set android:supportsRtl="true" and the Arabic locale, or provide LocalLayoutDirection provides HawiyaLayoutDirection.'
      );
    else c('Direction: left to right.');
    c(digitsLine(s));
    c(modeLine(s));
    partLines(s, 'dp').forEach(c);
    c('');
    c(
      'Use: HawiyaTheme { ... } around the app; HawiyaTheme.colors.primary, HawiyaText.bodyMd, HawiyaRadius.md, HawiyaSpace.space4.'
    );
    c("Change the package line to your app's package.");
    o.push('');
    o.push('package hawiya.design');
    o.push('');
    var imports = [
      'androidx.compose.foundation.shape.RoundedCornerShape',
      'androidx.compose.material3.ColorScheme',
      'androidx.compose.material3.MaterialTheme',
      'androidx.compose.material3.Shapes',
      'androidx.compose.material3.Typography',
      'androidx.compose.runtime.Composable',
      'androidx.compose.runtime.CompositionLocalProvider',
      'androidx.compose.runtime.Immutable',
      'androidx.compose.runtime.ReadOnlyComposable',
      'androidx.compose.runtime.staticCompositionLocalOf',
      'androidx.compose.ui.graphics.Color',
      'androidx.compose.ui.text.TextStyle',
      'androidx.compose.ui.text.font.FontFamily',
      'androidx.compose.ui.text.font.FontWeight',
      'androidx.compose.ui.unit.Dp',
      'androidx.compose.ui.unit.dp',
      'androidx.compose.ui.unit.sp'
    ];
    var two = s.modes.length === 2;
    if (two)
      imports.push(
        'androidx.compose.foundation.isSystemInDarkTheme',
        'androidx.compose.material3.darkColorScheme',
        'androidx.compose.material3.lightColorScheme'
      );
    else imports.push('androidx.compose.material3.' + s.modes[0] + 'ColorScheme');
    if (s.motion) imports.push('androidx.compose.animation.core.CubicBezierEasing');
    if (s.motion && springOf(s.motion))
      imports.push('androidx.compose.animation.core.FiniteAnimationSpec', 'androidx.compose.animation.core.spring');
    if (s.direction !== 'both') imports.push('androidx.compose.ui.unit.LayoutDirection');
    imports.sort().forEach(function (i) {
      o.push('import ' + i);
    });
    o.push('');
    var kc = function (hex, alpha) {
      return 'Color(' + argb(hex, alpha) + ')';
    };
    o.push('/** The color roles of DESIGN.md for one mode. */');
    o.push('@Immutable');
    o.push('data class HawiyaColors(');
    ROLES.forEach(function (r) {
      o.push('    /** ' + roleSentence(s, r) + ' */');
      o.push('    val ' + r + ': Color,');
    });
    o.push(')');
    s.modes.forEach(function (mode) {
      o.push('');
      o.push('val Hawiya' + (mode === 'light' ? 'Light' : 'Dark') + 'Colors = HawiyaColors(');
      ROLES.forEach(function (r) {
        o.push('    ' + r + ' = ' + kc(s.colors[mode][r]) + ',');
      });
      o.push(')');
    });
    o.push('');
    o.push('/** Eleven-step ramps, the same in both modes: index 0 is 50 (lightest), index 10 is 950 (darkest). */');
    o.push('object HawiyaRamps {');
    Object.keys(s.ramps).forEach(function (r) {
      o.push('    val ' + r + ' = listOf(');
      s.ramps[r].forEach(function (h, i) {
        o.push('        ' + kc(h) + ', // ' + RAMP_STEPS[i]);
      });
      o.push('    )');
    });
    o.push('}');
    if (s.chart) {
      o.push('');
      o.push(
        '/** Chart colors: series in this order, never cycled; sequential low to high; diverging low, mid, high. */'
      );
      o.push('@Immutable');
      o.push(
        'data class HawiyaChartColors(val series: List<Color>, val sequential: List<Color>, val diverging: List<Color>)'
      );
      s.modes.forEach(function (mode) {
        var ch = s.chart[mode];
        var list = function (a) {
          return (
            'listOf(' +
            a
              .map(function (h) {
                return kc(h);
              })
              .join(', ') +
            ')'
          );
        };
        o.push('');
        o.push('val Hawiya' + (mode === 'light' ? 'Light' : 'Dark') + 'ChartColors = HawiyaChartColors(');
        o.push('    series = ' + list(ch.series) + ',');
        o.push('    sequential = ' + list(ch.sequential) + ',');
        o.push('    diverging = ' + list(ch.diverging) + ',');
        o.push(')');
      });
    }
    o.push('');
    o.push('/** Font families: FontFamily.Default until the font files are added (see the top of this file). */');
    o.push('object HawiyaFonts {');
    ['heading', 'body', 'numerals'].forEach(function (r) {
      var f = s.fonts[r];
      o.push(
        '    val ' + r + ': FontFamily = FontFamily.Default' + (f.device ? ' // the device font' : ' // ' + f.name)
      );
    });
    o.push('}');
    o.push('');
    o.push('/** The type styles of DESIGN.md (line height ' + n(s.lineHeight) + '). Use only these sizes. */');
    o.push('object HawiyaText {');
    s.text.forEach(function (t) {
      var parts = [
        'fontFamily = HawiyaFonts.' + t.role,
        'fontSize = ' + n(t.size) + '.sp',
        'fontWeight = FontWeight.W' + t.weight,
        'lineHeight = ' + n(t.size * lhOf(s, t)) + '.sp'
      ];
      if (t.tabular) parts.push('fontFeatureSettings = "tnum"');
      o.push('    val ' + camel(t.name) + ' = TextStyle(' + parts.join(', ') + ')');
    });
    o.push('}');
    o.push('');
    o.push('val HawiyaTypography = Typography(');
    headlineSlots(s)
      .concat(bodySlots(s))
      .forEach(function (p) {
        o.push('    ' + p[0] + ' = HawiyaText.' + p[1] + ',');
      });
    o.push(')');
    o.push('');
    o.push('/** Corner radius. */');
    o.push('object HawiyaRadius {');
    ['sm', 'md', 'lg', 'full'].forEach(function (r) {
      o.push('    val ' + r + ': Dp = ' + n(s.radius[r]) + '.dp');
    });
    o.push('}');
    o.push('');
    o.push('val HawiyaShapes = Shapes(');
    o.push('    small = RoundedCornerShape(HawiyaRadius.sm),');
    o.push('    medium = RoundedCornerShape(HawiyaRadius.md),');
    o.push('    large = RoundedCornerShape(HawiyaRadius.lg),');
    o.push(')');
    o.push('');
    o.push('/** Spacing: the unit and the allowed steps (use only these). */');
    o.push('object HawiyaSpace {');
    o.push('    val unit: Dp = ' + n(s.spacing.unit) + '.dp');
    s.spacing.scale.forEach(function (px, i) {
      o.push('    val space' + i + ': Dp = ' + n(px) + '.dp');
    });
    o.push('}');
    if (s.sizes) {
      o.push('');
      o.push('/** Sizes of the chosen buttons, cards and icons. */');
      o.push('object HawiyaSizes {');
      o.push('    val buttonPaddingBlock: Dp = ' + n(s.sizes.button.paddingBlock) + '.dp');
      o.push('    val buttonPaddingInline: Dp = ' + n(s.sizes.button.paddingInline) + '.dp');
      o.push('    val cardPadding: Dp = ' + n(s.sizes.card.padding) + '.dp');
      o.push('    val iconSize: Dp = ' + n(s.sizes.icon.size) + '.dp');
      if (s.sizes.icon.strokeWidth !== undefined)
        o.push('    const val iconStrokeWidth: Float = ' + n(s.sizes.icon.strokeWidth) + 'f');
      o.push('}');
    }
    if (s.motion) {
      var mo = s.motion;
      o.push('');
      o.push(
        "/** Motion, in milliseconds. When the system's animator duration scale is 0, animate nothing and move nothing. */"
      );
      o.push('object HawiyaMotion {');
      ['fast', 'base', 'slow'].forEach(function (k) {
        o.push('    const val ' + k + ': Int = ' + mo.duration[k]);
      });
      ['standard', 'enter', 'exit'].forEach(function (k) {
        o.push(
          '    val ' +
            k +
            'Easing = CubicBezierEasing(' +
            mo.easing[k]
              .map(function (x) {
                return n(x) + 'f';
              })
              .join(', ') +
            ')'
        );
      });
      o.push('    /** The largest movement. */');
      o.push('    val distance: Dp = ' + n(mo.distance) + '.dp');
      if (mo.spring) {
        var ksp = springOf(mo);
        if (ksp) {
          o.push('    /** The spring for what opens, closes and follows a finger. */');
          o.push(
            '    fun <T> springSpec(): FiniteAnimationSpec<T> = spring(dampingRatio = ' +
              n(ksp.ratio) +
              'f, stiffness = ' +
              n(ksp.stiffness) +
              'f)'
          );
        } else o.push('    /** No spring: sheets, screens and dragged things move to their place at once. */');
        o.push('    /** The scale of a pressed control (1 = it does not shrink). */');
        o.push('    const val press: Float = ' + n(mo.press) + 'f');
        o.push('    /** The step in milliseconds between the items of a list that comes in. */');
        o.push('    const val stagger: Int = ' + mo.stagger);
        if (springOf(mo)) {
          o.push('    /** How long the spring takes to settle, in milliseconds. */');
          o.push('    const val springDuration: Int = ' + springOf(mo).ms);
        }
        o.push(
          '    /** Under reduced motion: a plain fade this long in place of a move, in milliseconds (0: change at once). */'
        );
        o.push('    const val reducedFade: Int = ' + reducedFadeOf(mo));
      }
      o.push('}');
    }
    if (s.screens) {
      var ks = s.screens;
      o.push('');
      o.push('/** ' + screensHead(ks) + ' */');
      o.push('object HawiyaScreens {');
      o.push('    /** The sheet opens straight at the full height (ModalBottomSheet skipPartiallyExpanded). */');
      o.push('    const val sheetFullOnly: Boolean = ' + (ks.sheetStops.length === 1 && ks.sheetStops[0] === 1));
      o.push('    /** A card grows into its screen (SharedTransitionLayout, Modifier.sharedBounds). */');
      o.push('    const val zoom: Boolean = ' + ks.zoom);
      o.push(
        '    /** How much slower than the content a picture at the head of a screen scrolls (0: with it, 0.5: at half its speed). */'
      );
      o.push('    const val parallax: Float = ' + n(ks.parallax) + 'f');
      o.push('    /** The picture stretches when the page is pulled down past its top. */');
      o.push('    const val stretch: Boolean = ' + ks.stretch);
      o.push('    /** The fade between tabs, in milliseconds. */');
      o.push('    const val tabFade: Int = ' + ks.tabFade);
      o.push('}');
    }
    if (s.gestures) {
      o.push('');
      o.push('/** ' + GESTURES_HEAD + ' */');
      o.push('object HawiyaGestures {');
      gestureValues(s.gestures).forEach(function (v) {
        o.push(
          '    /** ' +
            v[3] +
            (v[1] === 'speed' ? ' (dp a second)' : v[1] === 'time' ? ', in milliseconds' : '') +
            '. */'
        );
        o.push(
          v[1] === 'time'
            ? '    const val ' + v[0] + ': Int = ' + v[2]
            : v[1] === 'ratio'
              ? '    const val ' + v[0] + ': Float = ' + n(v[2]) + 'f'
              : '    val ' + v[0] + ': Dp = ' + n(v[2]) + '.dp'
        );
      });
      o.push('    /** ' + RUBBER_HEAD + ' */');
      o.push('    fun rubberBand(past: Float, size: Float): Float {');
      o.push('        if (size <= 0f) return 0f');
      o.push('        val pull = if (past < 0f) -past else past');
      o.push('        val moved = (1f - 1f / (pull * ' + n(s.gestures.rubber) + 'f / size + 1f)) * size');
      o.push('        return if (past < 0f) -moved else moved');
      o.push('    }');
      o.push('}');
    }
    if (s.moments) {
      o.push('');
      o.push('/** ' + MOMENTS_HEAD + ' */');
      o.push('object HawiyaMoments {');
      s.moments.forEach(function (v) {
        o.push('    /** ' + v[3] + (v[1] === 'time' ? ', in milliseconds' : '') + '. */');
        o.push(
          v[1] === 'time'
            ? '    const val ' + v[0] + ': Int = ' + v[2]
            : v[1] === 'ratio'
              ? '    const val ' + v[0] + ': Float = ' + n(v[2]) + 'f'
              : '    val ' + v[0] + ': Dp = ' + n(v[2]) + '.dp'
        );
      });
      o.push('}');
    }
    o.push('');
    o.push(
      '/** One shadow layer, as in CSS (draw it with Modifier.dropShadow, Compose UI 1.9 or later)' +
        (hasInset(s) ? '; inner layers are left out' : '') +
        '. */'
    );
    o.push('@Immutable');
    o.push('data class HawiyaShadowLayer(val x: Dp, val y: Dp, val blur: Dp, val spread: Dp, val color: Color)');
    o.push('');
    o.push('/** Shadows sm, md and lg of one mode. */');
    o.push('@Immutable');
    o.push(
      'data class HawiyaShadows(val sm: List<HawiyaShadowLayer>, val md: List<HawiyaShadowLayer>, val lg: List<HawiyaShadowLayer>)'
    );
    s.modes.forEach(function (mode) {
      o.push('');
      o.push('val Hawiya' + (mode === 'light' ? 'Light' : 'Dark') + 'Shadows = HawiyaShadows(');
      SIZES.forEach(function (sz) {
        var ls = layers(s, mode, sz);
        o.push(
          '    ' +
            sz +
            ' = listOf(' +
            ls
              .map(function (l) {
                return (
                  'HawiyaShadowLayer(' +
                  n(l.x) +
                  '.dp, ' +
                  n(l.y) +
                  '.dp, ' +
                  n(l.blur) +
                  '.dp, ' +
                  n(l.spread) +
                  '.dp, ' +
                  kc(l.color, l.alpha) +
                  ')'
                );
              })
              .join(', ') +
            '),'
        );
      });
      o.push(')');
    });
    o.push('');
    var opens = s.mode.only ? s.mode.only : s.mode.open;
    o.push(
      '/** The mode the app opens in' +
        (s.mode.offersSwitch ? "; the app's light/dark switch changes it and remembers the choice." : '.') +
        ' */'
    );
    o.push('object HawiyaMode {');
    o.push('    /** "system" follows the device. */');
    o.push('    const val opensIn: String = "' + opens + '"');
    o.push('    const val offersSwitch: Boolean = ' + (s.mode.offersSwitch ? 'true' : 'false'));
    o.push('}');
    if (s.direction !== 'both') {
      o.push('');
      o.push('val HawiyaLayoutDirection = LayoutDirection.' + (s.direction === 'rtl' ? 'Rtl' : 'Ltr'));
    }
    o.push('');
    var first = s.modes[0] === 'light' ? 'Light' : 'Dark';
    o.push('val LocalHawiyaColors = staticCompositionLocalOf { Hawiya' + first + 'Colors }');
    o.push('val LocalHawiyaShadows = staticCompositionLocalOf { Hawiya' + first + 'Shadows }');
    if (s.chart) o.push('val LocalHawiyaChartColors = staticCompositionLocalOf { Hawiya' + first + 'ChartColors }');
    o.push('');
    o.push('private fun hawiyaColorScheme(c: HawiyaColors' + (two ? ', dark: Boolean' : '') + '): ColorScheme =');
    var args = [
      'primary = c.primary',
      'onPrimary = c.onPrimary',
      'secondary = c.secondary',
      'onSecondary = c.onSecondary',
      'background = c.background',
      'onBackground = c.onSurface',
      'surface = c.background',
      'onSurface = c.onSurface',
      'onSurfaceVariant = c.mutedText',
      'surfaceTint = Color.Transparent',
      'error = c.danger',
      'onError = c.onDanger',
      'outline = c.controlBorder',
      'outlineVariant = c.border',
      'surfaceContainerLowest = c.surface',
      'surfaceContainerLow = c.surface',
      'surfaceContainer = c.surface',
      'surfaceContainerHigh = c.surface',
      'surfaceContainerHighest = c.surface'
    ];
    var schemeCall = function (fn) {
      return [fn + '('].concat(
        args.map(function (a) {
          return '        ' + a + ',';
        }),
        ['    )']
      );
    };
    if (two) {
      o.push('    if (dark) ' + schemeCall('darkColorScheme').join('\n'));
      o.push('    else ' + schemeCall('lightColorScheme').join('\n'));
    } else {
      o.push('    ' + schemeCall(s.modes[0] + 'ColorScheme').join('\n'));
    }
    o.push('');
    var darkDefault = s.mode.open === 'system' ? 'isSystemInDarkTheme()' : s.mode.open === 'dark' ? 'true' : 'false';
    o.push(
      '/** Wrap the app in it' +
        (two ? "; pass the user's choice as darkTheme when the app offers a light/dark switch" : '') +
        '. */'
    );
    o.push('@Composable');
    if (two) {
      o.push('fun HawiyaTheme(darkTheme: Boolean = ' + darkDefault + ', content: @Composable () -> Unit) {');
      o.push('    val colors = if (darkTheme) HawiyaDarkColors else HawiyaLightColors');
      o.push('    CompositionLocalProvider(');
      o.push('        LocalHawiyaColors provides colors,');
      o.push('        LocalHawiyaShadows provides (if (darkTheme) HawiyaDarkShadows else HawiyaLightShadows),');
      if (s.chart)
        o.push(
          '        LocalHawiyaChartColors provides (if (darkTheme) HawiyaDarkChartColors else HawiyaLightChartColors),'
        );
      o.push('    ) {');
      o.push(
        '        MaterialTheme(colorScheme = hawiyaColorScheme(colors, darkTheme), typography = HawiyaTypography, shapes = HawiyaShapes, content = content)'
      );
    } else {
      o.push('fun HawiyaTheme(content: @Composable () -> Unit) {');
      o.push('    CompositionLocalProvider(');
      o.push('        LocalHawiyaColors provides Hawiya' + first + 'Colors,');
      o.push('        LocalHawiyaShadows provides Hawiya' + first + 'Shadows,');
      if (s.chart) o.push('        LocalHawiyaChartColors provides Hawiya' + first + 'ChartColors,');
      o.push('    ) {');
      o.push(
        '        MaterialTheme(colorScheme = hawiyaColorScheme(Hawiya' +
          first +
          'Colors), typography = HawiyaTypography, shapes = HawiyaShapes, content = content)'
      );
    }
    o.push('    }');
    o.push('}');
    o.push('');
    o.push("/** The current mode's colors and shadows inside HawiyaTheme. */");
    o.push('object HawiyaTheme {');
    o.push('    val colors: HawiyaColors');
    o.push('        @Composable @ReadOnlyComposable get() = LocalHawiyaColors.current');
    o.push('    val shadows: HawiyaShadows');
    o.push('        @Composable @ReadOnlyComposable get() = LocalHawiyaShadows.current');
    if (s.chart) {
      o.push('    val chartColors: HawiyaChartColors');
      o.push('        @Composable @ReadOnlyComposable get() = LocalHawiyaChartColors.current');
    }
    o.push('}');
    return o.join('\n') + '\n';
  }

  /* =========================================================================================
   * React Native (TypeScript)
   * ========================================================================================= */

  function ts(s) {
    var o = [];
    var c = function (line) {
      o.push(line === '' ? '//' : '// ' + line);
    };
    header(s, 'React Native (TypeScript)').forEach(c);
    c('');
    fontLine(
      s,
      '(with Expo: useFonts from expo-font, one entry per weight; without Expo: react-native.config.js assets)'
    ).forEach(c);
    c(
      'On Android a custom font needs one family name per weight: name the files so these family names and weights resolve.'
    );
    if (s.direction === 'both')
      c(
        'Direction: Arabic screens right to left (I18nManager follows the device language); use start/end, never left/right.'
      );
    else if (s.direction === 'rtl')
      c(
        'Direction: right to left. Call I18nManager.allowRTL(true) and I18nManager.forceRTL(true) once, then restart the app.'
      );
    else c('Direction: left to right.');
    c(digitsLine(s));
    c(modeLine(s));
    partLines(s, 'pt').forEach(c);
    c('');
    c(
      'Use: const t = hawiyaTheme(useColorScheme());  (useColorScheme from react-native' +
        (s.mode.offersSwitch ? ", or the user's own choice" : '') +
        ')'
    );
    c(
      'then t.colors.primary, t.text.bodyMd, t.radius.md, t.space[4], t.shadows.md (boxShadow: React Native 0.76 or later).'
    );
    o.push('');
    o.push("export type HawiyaScheme = 'light' | 'dark';");
    o.push('');
    o.push('/** The color roles of DESIGN.md for each mode. */');
    o.push('export const hawiyaColors = {');
    s.modes.forEach(function (mode) {
      o.push('  ' + mode + ': {');
      ROLES.forEach(function (r) {
        o.push('    ' + r + ": '" + s.colors[mode][r] + "', // " + roleNote(s, r));
      });
      o.push('  },');
    });
    o.push('} as const;');
    o.push('');
    o.push('/** Eleven-step ramps, the same in both modes: index 0 is 50 (lightest), index 10 is 950 (darkest). */');
    o.push('export const hawiyaRamps = {');
    Object.keys(s.ramps).forEach(function (r) {
      o.push(
        '  ' +
          r +
          ': [' +
          s.ramps[r]
            .map(function (h) {
              return "'" + h + "'";
            })
            .join(', ') +
          '],'
      );
    });
    o.push('} as const;');
    if (s.chart) {
      o.push('');
      o.push(
        '/** Chart colors: series in this order, never cycled; sequential low to high; diverging low, mid, high. */'
      );
      o.push('export const hawiyaChartColors = {');
      s.modes.forEach(function (mode) {
        var ch = s.chart[mode];
        var list = function (a) {
          return (
            '[' +
            a
              .map(function (h) {
                return "'" + h + "'";
              })
              .join(', ') +
            ']'
          );
        };
        o.push(
          '  ' +
            mode +
            ': { series: ' +
            list(ch.series) +
            ', sequential: ' +
            list(ch.sequential) +
            ', diverging: ' +
            list(ch.diverging) +
            ' },'
        );
      });
      o.push('} as const;');
    }
    o.push('');
    o.push('/** Font families (undefined = the device font). */');
    o.push('export const hawiyaFonts: { heading?: string; body?: string; numerals?: string } = {');
    ['heading', 'body', 'numerals'].forEach(function (r) {
      var f = s.fonts[r];
      if (!f.device) o.push('  ' + r + ': ' + JSON.stringify(f.name).replace(/^"|"$/g, "'") + ',');
    });
    o.push('};');
    o.push('');
    o.push(
      '/** The type styles of DESIGN.md (line height ' +
        n(s.lineHeight) +
        ', written in points). Use only these sizes. */'
    );
    o.push('export const hawiyaText = {');
    s.text.forEach(function (t) {
      var parts = [
        'fontFamily: hawiyaFonts.' + t.role,
        'fontSize: ' + n(t.size),
        "fontWeight: '" + t.weight + "' as const",
        'lineHeight: ' + n(t.size * lhOf(s, t))
      ];
      if (t.tabular) parts.push("fontVariant: ['tabular-nums' as const]");
      o.push('  ' + camel(t.name) + ': { ' + parts.join(', ') + ' },');
    });
    o.push('};');
    o.push('');
    o.push('/** Corner radius. */');
    o.push(
      'export const hawiyaRadius = { ' +
        ['sm', 'md', 'lg', 'full']
          .map(function (r) {
            return r + ': ' + n(s.radius[r]);
          })
          .join(', ') +
        ' } as const;'
    );
    o.push('');
    o.push(
      '/** Spacing: the unit and the allowed steps (use only these): space[0] .. space[' +
        (s.spacing.scale.length - 1) +
        ']. */'
    );
    o.push(
      'export const hawiyaSpace = { unit: ' +
        n(s.spacing.unit) +
        ', space: [' +
        s.spacing.scale.map(n).join(', ') +
        '] } as const;'
    );
    if (s.sizes) {
      o.push('');
      o.push('/** Sizes of the chosen buttons, cards and icons. */');
      var sz = [
        'buttonPaddingBlock: ' + n(s.sizes.button.paddingBlock),
        'buttonPaddingInline: ' + n(s.sizes.button.paddingInline),
        'cardPadding: ' + n(s.sizes.card.padding),
        'iconSize: ' + n(s.sizes.icon.size)
      ];
      if (s.sizes.icon.strokeWidth !== undefined) sz.push('iconStrokeWidth: ' + n(s.sizes.icon.strokeWidth));
      o.push('export const hawiyaSizes = { ' + sz.join(', ') + ' } as const;');
    }
    if (s.motion) {
      var mo = s.motion;
      o.push('');
      o.push(
        '/** Motion: durations in ms, easings for Easing.bezier(...e). When AccessibilityInfo.isReduceMotionEnabled() is true, animate nothing and move nothing. */'
      );
      o.push('export const hawiyaMotion = {');
      o.push(
        '  duration: { fast: ' +
          mo.duration.fast +
          ', base: ' +
          mo.duration.base +
          ', slow: ' +
          mo.duration.slow +
          ' },'
      );
      o.push(
        '  easing: { ' +
          ['standard', 'enter', 'exit']
            .map(function (k) {
              return k + ': [' + mo.easing[k].map(n).join(', ') + ']';
            })
            .join(', ') +
          ' },'
      );
      o.push('  distance: ' + n(mo.distance) + ',');
      if (mo.spring) {
        var rsp = springOf(mo);
        if (rsp) {
          o.push(
            '  /** The spring for what opens, closes and follows a finger: withSpring(value, hawiyaMotion.spring) (Reanimated). */'
          );
          o.push('  spring: { mass: 1, stiffness: ' + n(rsp.stiffness) + ', damping: ' + n(rsp.damping) + ' },');
        } else o.push('  /** No spring: sheets, screens and dragged things move to their place at once. */');
        o.push('  /** The scale of a pressed control (1 = it does not shrink). */');
        o.push('  press: ' + n(mo.press) + ',');
        o.push('  /** The step in ms between the items of a list that comes in. */');
        o.push('  stagger: ' + mo.stagger + ',');
        if (springOf(mo)) {
          o.push('  /** How long the spring takes to settle, in ms. */');
          o.push('  springDuration: ' + springOf(mo).ms + ',');
        }
        o.push('  /** Under reduced motion: a plain fade this long in place of a move, in ms (0: change at once). */');
        o.push('  reducedFade: ' + reducedFadeOf(mo) + ',');
      }
      o.push('} as const;');
    }
    if (s.screens) {
      var ts = s.screens;
      o.push('');
      o.push('/** ' + screensHead(ts) + ' For the native stack, the sheets and the bottom tabs. */');
      o.push('export const hawiyaScreens = {');
      o.push('  /** Where a sheet stops (sheetAllowedDetents). */');
      o.push('  sheetStops: [' + ts.sheetStops.map(n).join(', ') + '],');
      o.push('  /** A card grows into its screen. */');
      o.push('  zoom: ' + ts.zoom + ',');
      o.push(
        '  /** How much slower than the content a picture at the head of a screen scrolls (0: with it, 0.5: at half its speed). */'
      );
      o.push('  parallax: ' + n(ts.parallax) + ',');
      o.push('  /** The picture stretches when the page is pulled down past its top. */');
      o.push('  stretch: ' + ts.stretch + ',');
      o.push('  /** The fade between tabs, in ms. */');
      o.push('  tabFade: ' + ts.tabFade + ',');
      o.push('} as const;');
    }
    if (s.gestures) {
      o.push('');
      o.push('/** ' + GESTURES_HEAD + ' */');
      o.push('export const hawiyaGestures = {');
      gestureValues(s.gestures).forEach(function (v) {
        o.push('  /** ' + v[3] + (v[1] === 'speed' ? ' (points a second)' : v[1] === 'time' ? ', in ms' : '') + '. */');
        o.push('  ' + v[0] + ': ' + n(v[2]) + ',');
      });
      o.push('} as const;');
      o.push('');
      o.push('/** ' + RUBBER_HEAD + ' */');
      o.push('export function hawiyaRubberBand(past: number, size: number): number {');
      o.push("  'worklet';");
      o.push('  if (size <= 0) return 0;');
      o.push('  const moved = (1 - 1 / ((Math.abs(past) * ' + n(s.gestures.rubber) + ') / size + 1)) * size;');
      o.push('  return past < 0 ? -moved : moved;');
      o.push('}');
    }
    if (s.moments) {
      o.push('');
      o.push('/** ' + MOMENTS_HEAD + ' */');
      o.push('export const hawiyaMoments = {');
      s.moments.forEach(function (v) {
        o.push('  /** ' + v[3] + (v[1] === 'time' ? ', in ms' : '') + '. */');
        o.push('  ' + v[0] + ': ' + n(v[2]) + ',');
      });
      o.push('} as const;');
    }
    o.push('');
    o.push(
      '/** Shadows sm, md and lg of each mode, as boxShadow values' +
        (hasInset(s) ? ' (inner layers included as inset)' : '') +
        '. */'
    );
    o.push('export const hawiyaShadows = {');
    s.modes.forEach(function (mode) {
      o.push('  ' + mode + ': {');
      SIZES.forEach(function (sz) {
        var ls = s.shadows[mode][sz];
        var v = ls.length
          ? ls
              .map(function (l) {
                var r = parseInt(l.color.slice(1, 3), 16),
                  g = parseInt(l.color.slice(3, 5), 16),
                  b = parseInt(l.color.slice(5, 7), 16);
                return (
                  (l.inset ? 'inset ' : '') +
                  n(l.x) +
                  'px ' +
                  n(l.y) +
                  'px ' +
                  n(l.blur) +
                  'px ' +
                  n(l.spread) +
                  'px rgba(' +
                  r +
                  ', ' +
                  g +
                  ', ' +
                  b +
                  ', ' +
                  n(l.alpha) +
                  ')'
                );
              })
              .join(', ')
          : '0px 0px 0px 0px rgba(0, 0, 0, 0)';
        o.push('    ' + sz + ": '" + v + "',");
      });
      o.push('  },');
    });
    o.push('} as const;');
    o.push('');
    var opens = s.mode.only ? s.mode.only : s.mode.open;
    o.push(
      "/** The mode the app opens in ('system' follows the device), and whether it offers a light/dark switch. */"
    );
    o.push(
      "export const hawiyaMode = { opensIn: '" +
        opens +
        "', offersSwitch: " +
        (s.mode.offersSwitch ? 'true' : 'false') +
        ' } as const;'
    );
    o.push('');
    o.push("export const hawiyaDirection = '" + s.direction + "' as const;");
    o.push('');
    var pick;
    if (s.mode.only) pick = "const mode: HawiyaScheme = '" + s.mode.only + "';";
    else if (s.mode.open === 'system') pick = "const mode: HawiyaScheme = scheme === 'dark' ? 'dark' : 'light';";
    else pick = "const mode: HawiyaScheme = scheme === 'dark' || scheme === 'light' ? scheme : '" + s.mode.open + "';";
    o.push(
      '/** Everything for one mode: pass useColorScheme()' +
        (s.mode.offersSwitch ? " or the user's choice" : '') +
        (s.mode.only ? ' (ignored: the app has one mode)' : '') +
        '. */'
    );
    o.push('export function hawiyaTheme(scheme?: string | null) {');
    o.push('  ' + pick);
    if (s.mode.only) o.push('  void scheme;');
    var parts = ['mode', 'colors: hawiyaColors[mode]', 'shadows: hawiyaShadows[mode]'];
    if (s.chart) parts.push('chart: hawiyaChartColors[mode]');
    parts.push(
      'ramps: hawiyaRamps',
      'fonts: hawiyaFonts',
      'text: hawiyaText',
      'radius: hawiyaRadius',
      'space: hawiyaSpace.space'
    );
    if (s.sizes) parts.push('sizes: hawiyaSizes');
    if (s.motion) parts.push('motion: hawiyaMotion');
    if (s.screens) parts.push('screens: hawiyaScreens');
    if (s.gestures) parts.push('gestures: hawiyaGestures');
    if (s.moments) parts.push('moments: hawiyaMoments');
    o.push('  return { ' + parts.join(', ') + ' };');
    o.push('}');
    return o.join('\n') + '\n';
  }

  /* ---------- module ---------- */

  function files(identity) {
    var s = spec(identity);
    return {
      'hawiya_theme.dart': dart(s),
      'HawiyaTheme.swift': swift(s),
      'HawiyaTheme.kt': kotlin(s),
      'hawiya-theme.ts': ts(s)
    };
  }

  function forType(type) {
    var g = getGenerate();
    return !!(g && g.NATIVE_TYPES && g.NATIVE_TYPES.indexOf(type) !== -1);
  }

  return { NAMES: NAMES, files: files, forType: forType };
});
