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
 *   ctx.app.flows  { welcome: swipe | single | video, permissions: pre-prompt | inline, biometric: face | fingerprint |
 *                    both, paywall: plans | compare | single, rating: stars | thumbs, offline: banner | screen,
 *                    update: soft | forced }   (part B: the app's core screens)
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
 *   Moments and states (phase 8, batch 4; their numbers are core/moments.js's):
 *   app.count(node, name, value, write, kept)   a number that counts to its new value (write(v): its text or node)
 *   app.fill(bar, name, part, show)   a bar or a ring that goes from its old part to its new one
 *   app.draw(node, name, frame)       a chart or a ring that draws itself the first time it is seen (frame(0..1))
 *   app.bump(node, name, value)       a badge pops when its number goes up; app.pop(node): a heart, a seat just chosen
 *   app.check(node, name)             the check of something finished draws itself, once
 *   app.flow(list, name)              the rows that stay move to their new places
 *   app.shake(node)                   what was refused swings; app.changed(name, value): a value is new in this drawing
 *   app.loading(name)                 true while a screen loads for the first time: app.skeleton({ rows, media, at,
 *                                     lines, tall, label }) stands in, then app.loaded(node, name) fades the content in
 *   app.emptyIcon(icon, name)         an empty state's picture, which floats twice, then rests
 *   app.toast(text, { title, action: { label, run, k }, k })   the banner at the top (iOS) or the snackbar (Android,
 *                     unified); role status
 *   app.alert(title, body, actions, { onClose, k })   actions [{ label, run, tone: cancel | danger | default, k }]: iOS's
 *                     alert or Material's dialog. → an .app-overlay node
 *   app.fab(label, icon, run, { extended, k })
 *   app.swipeRow(main, { k, title, actions })   an li holding a row the scene drew itself, with app.list's swipe
 *                     actions (the tray, the «⋯» key <k>-more, the drag) when the shell's swipe is on
 *   app.round(label, icon, run, { k })   a round key with an icon: iOS's glass key or Material's icon button
 *   app.ul({ style, label, className })   an empty list in the shell's list style, for rows a scene draws itself
 *   app.cls           the blocks' classes by role (scroll, large, list, cell, main, title, sub, value, lead, caption,
 *                     foot, chev, round, pill, btn, wide, tonal, text, danger, seg, search, scrim): .ios-* or .md-*
 *                     (chev is null on Material); app.md is true on Android and in the unified look
 *   (header also takes lead and trail: nodes beside its keys, backK and backIcon: the back key's data-k and icon, titleId;
 *   sheet takes closeK, closeLabel and trail (nodes in its head); toast takes icon: a node in place of the app icon on iOS. Part C: the phone
 *   examples.)
 *   app.haptic(kind, k)   kind: selection | success | impact | warning. none: nothing; light: selection and success;
 *                     rich: every kind. It shows a small pulse on the control (data-k k) so the choice can be seen on a
 *                     computer (a still ring under reduced motion), and calls navigator.vibrate only on Android, in a
 *                     real browser where it exists (never on the review page, never under automation).
 *   app.appIcon({ size, label, shape }), app.splash({ name }), app.home({ widget: { title, value, sub }, badge }),
 *   app.lock({ notification }), app.notification({ title, body, image, actions, style, time })
 *                     the app icon from the identity (its colors, a glyph of its icon set or its first letter; the iOS
 *                     squircle or Android's circle), the splash screen, the home screen with the icon and a widget, and
 *                     the lock screen with a notification (rich: a picture and actions).
 * The app's core screens (part B, the app flows element; each draws as ctx.app.flows says unless o.style names one;
 * a flow fills the screen, .app-flow, and its main key is o.button(label, k, run) when given: the identity's button):
 *   app.welcome({ pages: [{ title, body, art }], page, onPage, onDone, onSkip, playing, onPlay, poster, k })
 *                     swipe (pages turned by a drag, the arrow keys or the dots; skip), single, or video (a poster with
 *                     a play key and a time bar: no file plays)
 *   app.prePrompt({ glyph, title, body, points, allow, later, onAllow, onLater, k })   the card before the system asks
 *   app.systemAsk('location' | 'notifications', { app, reason, onAnswer(answer), k })   the system's dialog, true to
 *                     the platform's shape (iOS's alert, Android's dialog with its icon and stacked keys), no OS logo;
 *                     answers once | while | deny (location), allow | deny (notifications). → .app-overlay
 *   app.bioSignIn({ name, greeting, onStart(method), onFallback, k })   the sign-in with face or fingerprint (both: the
 *                     platform's usual one, and the other), always with «Use passcode»; app.bioMethod(), bioOther()
 *   app.biometric({ method, phase: scan | ok | fail, name, onCancel, onFallback, onTouch, k })   the system's check:
 *                     iOS's panel in the middle, Android's bottom sheet. → .app-overlay
 *   app.passcode({ value, length, title, error, onDigit, onErase, onCancel, k })   the fallback's number pad
 *   app.paywall({ title, sub, name, plans: [{ id, name, price, period: month | year, note, badge }], features:
 *                     [{ label, free, paid }], chosen, onChoose, onBuy, onRestore, onTerms, onClose, cta, k })
 *                     plans, compare or single; the price and period, how to cancel in the platform's store (named in
 *                     words: app.storeName()), restore purchases and the terms always show
 *   app.ratePrompt({ stage: ask | store | feedback | thanks, value, title, text, onRate, onSubmit, onStore, onLater,
 *                     textValue, onText, onSend, k })   stars or thumbs in the app first; a good answer leads to «Rate
 *                     us in the store» (the store's own prompt, named in words), a poor one to what to improve
 *   app.offline({ onRetry, busy, title, body, k })   banner (under the bar, over what was saved) or screen
 *   app.updatePrompt({ version, notes, onUpdate, onLater, k })   soft (a card sheet) or forced (a blocking screen)
 *   app.liveActivity({ title, status, eta, short, progress, steps, step, glyph, open, onToggle, actions, k })
 *                     an order or a workout followed live: app.frame({ screen, live }) draws it in the Dynamic Island
 *                     (a pill that opens into a card; ctx.phone's island) or as Android's ongoing notification (its
 *                     icon in the status bar, the shade with a progress bar and its keys; ctx.android's shade)
 *   app.glyph(name)   a neutral glyph from the installed Lucide pack (appKit.PACK: face, fingerprint, offline, ...)
 * The kit keeps its own state in ctx.state (keys starting with «app»): appDrawer, appSwipe, appSheetFull, appRateSeen,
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
      loading: 'جارٍ التحميل',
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
      icon: 'أيقونة {name}',
      flows: {
        skip: 'تخطَّ',
        next: 'التالي',
        start: 'ابدأ',
        page: 'الصفحة {n} من {total}',
        pagesKind: 'صفحات ترحيب',
        video: 'مقطع تعريفي، صورة الغلاف فقط',
        play: 'شغّل المقطع التعريفي',
        pause: 'أوقف المقطع التعريفي',
        continue: 'متابعة',
        notNow: 'ليس الآن',
        later: 'لاحقًا',
        ok: 'حسنًا',
        close: 'إغلاق',
        cancel: 'إلغاء',
        appStore: 'App Store',
        playStore: 'Google Play',
        system: {
          location: {
            ios: {
              title: 'السماح لـ «{app}» باستخدام موقعك؟',
              keys: ['السماح مرة واحدة', 'السماح أثناء استخدام التطبيق', 'عدم السماح']
            },
            android: {
              title: 'هل تريد السماح لتطبيق {app} بالوصول إلى الموقع الجغرافي لهذا الجهاز؟',
              keys: ['أثناء استخدام التطبيق', 'هذه المرة فقط', 'عدم السماح']
            }
          },
          notifications: {
            ios: {
              title: '«{app}» يودّ أن يرسل إليك إشعارات',
              body: 'قد تشمل الإشعارات تنبيهات وأصواتًا وشارات على الأيقونة، وتُضبط من الإعدادات.',
              keys: ['عدم السماح', 'السماح']
            },
            android: { title: 'هل تريد السماح لتطبيق {app} بإرسال إشعارات إليك؟', keys: ['السماح', 'عدم السماح'] }
          }
        },
        bio: {
          face: 'الوجه',
          fingerprint: 'البصمة',
          lead: 'ادخل بأمان وسرعة ب{method}.',
          with: 'الدخول ب{method}',
          instead: 'أو الدخول ب{method}',
          passcode: 'استخدم رمز الدخول',
          title: 'تسجيل الدخول إلى {app}',
          look: 'انظر إلى الشاشة',
          touch: 'المس مستشعر البصمة',
          scan: 'جارٍ التحقق…',
          ok: 'تم التحقق',
          fail: 'لم يُتعرّف عليك، حاول مجددًا',
          enter: 'أدخل رمز الدخول',
          typed: '{n} من {total} أرقام',
          erase: 'احذف رقمًا'
        },
        pay: {
          feature: 'الميزة',
          free: 'مجاني',
          yes: 'متاح',
          no: 'غير متاح',
          choose: 'اختر الخطة',
          month: 'شهريًا',
          year: 'سنويًا',
          subscribe: 'اشترك',
          cancel: 'يتجدّد الاشتراك تلقائيًا. ألغِه متى شئت من {store} قبل التجديد بيوم على الأقل.',
          restore: 'استعادة المشتريات',
          terms: 'الشروط والخصوصية'
        },
        rate: {
          stars: '{n} من ٥ نجوم',
          up: 'نعم، أعجبني',
          down: 'ليس كثيرًا',
          storeTitle: 'سعيدون بذلك!',
          storeNote: 'يفتح {store} لتكتب تقييمك هناك، بنافذة المتجر نفسه.',
          storeKey: 'قيّمنا في المتجر',
          feedback: 'شكرًا لك. ماذا نحسّن؟',
          send: 'أرسل',
          thanks: 'شكرًا على رأيك'
        },
        off: {
          title: 'لا يوجد اتصال بالإنترنت',
          body: 'تحقّق من الواي فاي أو بيانات الجوال ثم حاول مجددًا.',
          banner: 'أنت غير متصل. نعرض آخر ما حُفظ.',
          retry: 'حاول مجددًا',
          busy: 'جارٍ الاتصال…'
        },
        live: { label: 'نشاط مباشر من {app}: {status}', shade: 'الإشعارات' },
        upd: {
          soft: 'إصدار جديد متاح',
          forced: 'حدّث التطبيق للمتابعة',
          forcedBody: 'هذا الإصدار لم يعد مدعومًا، ويلزم الإصدار الجديد لمتابعة الاستخدام.',
          version: 'الإصدار {v}',
          opens: 'يفتح {store} لتنزيل التحديث.',
          now: 'حدّث الآن'
        }
      }
    },
    en: {
      close: 'Close',
      back: 'Back',
      menu: 'Menu',
      more: 'Actions for “{name}”',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      loading: 'Loading',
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
      icon: '{name} icon',
      flows: {
        skip: 'Skip',
        next: 'Next',
        start: 'Get started',
        page: 'Page {n} of {total}',
        pagesKind: 'welcome pages',
        video: 'Intro video, poster only',
        play: 'Play the intro video',
        pause: 'Pause the intro video',
        continue: 'Continue',
        notNow: 'Not now',
        later: 'Later',
        ok: 'OK',
        close: 'Close',
        cancel: 'Cancel',
        appStore: 'App Store',
        playStore: 'Google Play',
        system: {
          location: {
            ios: {
              title: 'Allow “{app}” to use your location?',
              keys: ['Allow Once', 'Allow While Using App', 'Don’t Allow']
            },
            android: {
              title: 'Allow {app} to access this device’s location?',
              keys: ['While using the app', 'Only this time', 'Don’t allow']
            }
          },
          notifications: {
            ios: {
              title: '“{app}” Would Like to Send You Notifications',
              body: 'Notifications may include alerts, sounds and icon badges. These can be set in Settings.',
              keys: ['Don’t Allow', 'Allow']
            },
            android: { title: 'Allow {app} to send you notifications?', keys: ['Allow', 'Don’t allow'] }
          }
        },
        bio: {
          face: 'your face',
          fingerprint: 'your fingerprint',
          lead: 'Sign in safely and quickly with {method}.',
          with: 'Sign in with {method}',
          instead: 'Or sign in with {method}',
          passcode: 'Use passcode',
          title: 'Sign in to {app}',
          look: 'Look at the screen',
          touch: 'Touch the fingerprint sensor',
          scan: 'Checking…',
          ok: 'Verified',
          fail: 'Not recognized, try again',
          enter: 'Enter your passcode',
          typed: '{n} of {total} digits',
          erase: 'Delete a digit'
        },
        pay: {
          feature: 'Feature',
          free: 'Free',
          yes: 'Included',
          no: 'Not included',
          choose: 'Choose a plan',
          month: 'a month',
          year: 'a year',
          subscribe: 'Subscribe',
          cancel: 'Renews automatically. Cancel any time in {store} at least a day before it renews.',
          restore: 'Restore purchases',
          terms: 'Terms and privacy'
        },
        rate: {
          stars: '{n} of 5 stars',
          up: 'Yes, I like it',
          down: 'Not really',
          storeTitle: 'Glad to hear it!',
          storeNote: '{store} opens for your review, in the store’s own window.',
          storeKey: 'Rate us in the store',
          feedback: 'Thank you. What should we improve?',
          send: 'Send',
          thanks: 'Thanks for your feedback'
        },
        off: {
          title: 'No internet connection',
          body: 'Check Wi-Fi or mobile data, then try again.',
          banner: 'You’re offline. Showing what was saved last.',
          retry: 'Try again',
          busy: 'Connecting…'
        },
        live: { label: 'Live activity from {app}: {status}', shade: 'Notifications' },
        upd: {
          soft: 'A new version is available',
          forced: 'Update to continue',
          forcedBody: 'This version is no longer supported; the new one is needed to keep using the app.',
          version: 'Version {v}',
          opens: '{store} opens to download the update.',
          now: 'Update now'
        }
      }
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
  // The app flows' default template (flows-standard), for an identity made before the element.
  var FLOWS_DEFAULT = {
    welcome: 'swipe',
    permissions: 'pre-prompt',
    biometric: 'both',
    paywall: 'plans',
    rating: 'stars',
    offline: 'banner',
    update: 'soft'
  };
  var SVG_NS = 'http://www.w3.org/2000/svg';
  // Neutral glyphs for the core screens, copied unchanged from the installed Lucide pack (@iconify-json/lucide
  // 1.2.155, ISC; the icons element's source): scan-face, fingerprint-pattern, wifi-off, star, thumbs-up, thumbs-down,
  // map-pin, bell-ring, circle-arrow-up, crown, rotate-ccw, coffee, key-round, delete, circle-check, play, pause,
  // refresh-cw, shield-check, gift, timer, store; rebuilt node by node (never parsed as markup). No Apple or Google
  // asset: the sign-in shows a face or a fingerprint, never a system's own symbol.
  var PACK = {
    face: [
      [
        'path',
        {
          d: 'M3 7V5a2 2 0 0 1 2-2h2m10 0h2a2 2 0 0 1 2 2v2m0 10v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2m5-3s1.5 2 4 2s4-2 4-2M9 9h.01M15 9h.01'
        }
      ]
    ],
    fingerprint: [
      [
        'path',
        {
          d: 'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4M14 13.12c0 2.38 0 6.38-1 8.88m4.29-.98c.12-.6.43-2.3.5-3.02M2 12a10 10 0 0 1 18-6M2 16h.01m19.79 0c.2-2 .131-5.354 0-6'
        }
      ],
      ['path', { d: 'M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2m2.31 12c.21-.66.45-1.32.57-2M9 6.8a6 6 0 0 1 9 5.2v2' }]
    ],
    offline: [
      [
        'path',
        {
          d: 'M12 20h.01M8.5 16.429a5 5 0 0 1 7 0M5 12.859a10 10 0 0 1 5.17-2.69m8.83 2.69a10 10 0 0 0-2.007-1.523M2 8.82a15 15 0 0 1 4.177-2.643M22 8.82a15 15 0 0 0-11.288-3.764M2 2l20 20'
        }
      ]
    ],
    star: [
      [
        'path',
        {
          d: 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z'
        }
      ]
    ],
    up: [
      [
        'path',
        {
          d: 'M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12'
        }
      ]
    ],
    down: [
      [
        'path',
        {
          d: 'M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2'
        }
      ]
    ],
    pin: [
      [
        'path',
        { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }
      ],
      ['circle', { cx: '12', cy: '10', r: '3' }]
    ],
    bell: [
      [
        'path',
        {
          d: 'M10.268 21a2 2 0 0 0 3.464 0M22 8c0-2.3-.8-4.3-2-6M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326M4 2C2.8 3.7 2 5.7 2 8'
        }
      ]
    ],
    update: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['path', { d: 'm16 12l-4-4l-4 4m4 4V8' }]
    ],
    crown: [
      [
        'path',
        {
          d: 'M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294zM5 21h14'
        }
      ]
    ],
    restore: [
      ['path', { d: 'M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8' }],
      ['path', { d: 'M3 3v5h5' }]
    ],
    coffee: [
      [
        'path',
        {
          d: 'M10 2v2m4-2v2m2 4a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2'
        }
      ]
    ],
    key: [
      [
        'path',
        {
          d: 'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z'
        }
      ],
      ['circle', { cx: '16.5', cy: '7.5', r: '.5', fill: 'currentColor' }]
    ],
    erase: [
      [
        'path',
        {
          d: 'M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm2 4l6 6m0-6l-6 6'
        }
      ]
    ],
    done: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['path', { d: 'm16 9l-5.5 5.5L8 12' }]
    ],
    play: [['path', { d: 'M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z' }]],
    pause: [
      ['rect', { width: '5', height: '18', x: '14', y: '3', rx: '1' }],
      ['rect', { width: '5', height: '18', x: '5', y: '3', rx: '1' }]
    ],
    retry: [
      ['path', { d: 'M3 12a9 9 0 0 1 9-9a9.75 9.75 0 0 1 6.74 2.74L21 8' }],
      ['path', { d: 'M21 3v5h-5m5 4a9 9 0 0 1-9 9a9.75 9.75 0 0 1-6.74-2.74L3 16' }],
      ['path', { d: 'M8 16H3v5' }]
    ],
    shield: [
      [
        'path',
        {
          d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'
        }
      ],
      ['path', { d: 'm9 12l2 2l4-4' }]
    ],
    gift: [
      [
        'path',
        {
          d: 'M12 7v14m8-10v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8m3.5-4a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5a1 1 0 0 1 0 5'
        }
      ],
      ['rect', { width: '18', height: '4', x: '3', y: '7', rx: '1' }]
    ],
    timer: [
      ['path', { d: 'M10 2h4m-2 12l3-3' }],
      ['circle', { cx: '12', cy: '14', r: '8' }]
    ],
    store: [
      [
        'path',
        {
          d: 'M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5m8.774-10.69a1.12 1.12 0 0 0-1.549 0a2.5 2.5 0 0 1-3.451 0a1.12 1.12 0 0 0-1.548 0a2.5 2.5 0 0 1-3.452 0a1.12 1.12 0 0 0-1.549 0a2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244'
        }
      ],
      ['path', { d: 'M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05' }]
    ]
  };
  var GLYPHS = ['check', 'home', 'bell', 'clock', 'play', 'user'];
  // The blocks' classes by role (app.cls): iOS's (.ios-*, devices.js) and Material's (.md-*), so a scene's own rows,
  // keys and captions follow the platform. chev is null on Material (its list rows have no chevron).
  var CLS = {
    ios: {
      scroll: 'ios-scroll',
      large: 'ios-large',
      list: 'ios-list',
      cell: 'ios-cell',
      main: 'ios-cell-main',
      title: 'ios-cell-title',
      sub: 'ios-cell-sub',
      value: 'ios-cell-value',
      lead: 'ios-cell-icon',
      caption: 'ios-caption',
      foot: 'ios-foot',
      chev: 'ios-chev',
      round: 'ios-round',
      pill: 'ios-pill',
      btn: 'ios-btn',
      wide: 'ios-btn--wide',
      tonal: 'ios-btn--tinted',
      text: 'ios-btn--plain',
      danger: 'ios-btn--danger',
      seg: 'ios-seg',
      search: 'ios-search',
      scrim: 'ios-dim'
    },
    md: {
      scroll: 'md-scroll',
      large: 'md-large-title',
      list: 'md-list',
      cell: 'md-item',
      main: 'md-item-main',
      title: 'md-item-title',
      sub: 'md-item-sub',
      value: 'md-item-value',
      lead: 'md-item-lead',
      caption: 'md-list-caption',
      foot: 'md-list-foot',
      chev: null,
      round: 'md-icon-btn',
      pill: 'md-btn md-btn--text',
      btn: 'md-btn',
      wide: 'md-btn--wide',
      tonal: 'md-btn--tonal',
      text: 'md-btn--text',
      danger: 'md-btn--danger',
      seg: 'md-seg',
      search: 'md-search',
      scrim: 'md-scrim'
    }
  };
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
  // What the last drawing of a scene showed (its state → { was, now, all: the last value each name ever had }): the
  // switch that has just changed slides, the mark just ticked draws itself, the row or the pull that was moving goes on
  // from where it was (app.make: before()).
  var DRAWS = typeof WeakMap === 'function' ? new WeakMap() : null;
  function drawingOf(st) {
    if (!DRAWS) return { was: {}, all: {}, now: {} };
    var d = DRAWS.get(st);
    if (d && !d.closed) return d;
    d = { was: d ? d.now : {}, all: d ? Object.assign({}, d.all, d.now) : {}, now: {}, closed: false };
    DRAWS.set(st, d);
    // Two phones drawn together (the shell's page) share one drawing.
    Promise.resolve().then(function () {
      d.closed = true;
    });
    return d;
  }
  // What a state has loaded and what has drawn itself in it: each happens once (app.loading, app.draw).
  var LOADS = typeof WeakMap === 'function' ? new WeakMap() : null;
  var droppedAt = 0; // when a row was let go in its new place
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
    var flows = {};
    Object.keys(SHELL_DEFAULT).forEach(function (k) {
      shell[k] = parts.shell && parts.shell[k] != null ? String(parts.shell[k]) : SHELL_DEFAULT[k];
    });
    Object.keys(ICON_DEFAULT).forEach(function (k) {
      icon[k] = parts.icon && parts.icon[k] != null ? String(parts.icon[k]) : ICON_DEFAULT[k];
    });
    // Whether the identity's files carry them (an identity made before the elements: the defaults, not present).
    shell.present = !!(parts.shell && parts.shell.present);
    icon.present = !!(parts.icon && parts.icon.present);
    Object.keys(FLOWS_DEFAULT).forEach(function (k) {
      flows[k] = parts.flows && parts.flows[k] != null ? String(parts.flows[k]) : FLOWS_DEFAULT[k];
    });
    flows.present = !!(parts.flows && parts.flows.present);
    var T = TEXT[ctx.lang] || TEXT.ar;
    var F = T.flows;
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

    /* ---- what follows a finger (phase 8, batch 3; DESIGN.md, «Gestures and small feedback») ----
       While the finger is down the thing is under it, point for point; on release the identity's spring takes it on
       from where it is, at the speed it had; a finger that comes down while it still moves catches it. */

    var motion = ctx.motion || null;
    var G =
      motion && motion.spring && H.generate && H.generate.gestureNumbers
        ? H.generate.gestureNumbers(motion, shell)
        : {
            still: false,
            rubber: 0.55,
            fling: 500,
            swipeOpen: 0.4,
            refreshAt: 64,
            hold: 450,
            lift: 1.03,
            tabPulse: 1.1,
            tick: 220
          };
    if (G.sheetDismiss === undefined) G.sheetDismiss = shell.sheet === 'full' ? 0.33 : 0.5;
    var spring = motion && motion.spring && motion.spring.response > 0 ? motion.spring : { response: 280, damping: 1 };
    // No motion in the identity, or reduced motion: what is let go is in its place at once, and nothing pulses.
    var calm =
      G.still || !ctx.live || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    // The moments' numbers (phase 8, batch 4: moments.js); without a spring in the identity, the crisp ones.
    var Q =
      (H.moments &&
        H.moments.numbers(
          motion && motion.spring
            ? motion
            : { duration: { slow: 250 }, distance: 8, spring: { response: 280, damping: 1 } }
        )) ||
      null;
    var drawn = ctx.live ? drawingOf(st) : { was: {}, all: {}, now: {} };
    var openRows = {}; // the swipe rows of this drawing, by key: { show(open, speed), more }

    // The value the last drawing had under this name (undefined when it did not draw it); keeps this one's.
    function before(name, value) {
      drawn.now[name] = value;
      return drawn.was[name];
    }
    function mounted(node, fn) {
      if (!ctx.live) return;
      Promise.resolve().then(function () {
        if (node.isConnected) fn();
      });
    }
    // The phone may be drawn smaller than its own pixels: a finger's distance on the page in the phone's pixels.
    function scaleOf(node) {
      var s = node.closest('.app-screen') || node;
      return s.offsetWidth ? s.getBoundingClientRect().width / s.offsetWidth || 1 : 1;
    }
    function rubber(past, size) {
      return size > 0 && past > 0 ? (1 - 1 / ((past * G.rubber) / size + 1)) * size : 0;
    }
    // The speed of a finger over its last 80ms, in points a second; 0 when it had stopped before it was lifted.
    function speedometer(k) {
      var s = [];
      return {
        add: function (at, t) {
          s.push([at / k, t]);
          while (s.length > 2 && t - s[0][1] > 80) s.shift();
        },
        read: function (t) {
          var a = s[0];
          var b = s[s.length - 1];
          if (!b || t - b[1] > 60 || b[1] <= a[1]) return 0;
          return Math.max(-4000, Math.min(4000, ((b[0] - a[0]) / (b[1] - a[1])) * 1000));
        }
      };
    }
    // One number that a finger sets and the spring finishes; put(x) draws it. to(x, speed, done, leaves): leaves ends
    // it as soon as it is past its place (a sheet gone off the screen).
    function mover(put) {
      var raf = 0;
      var timer = 0;
      var turn = 0;
      var m = { x: 0 };
      m.moving = function () {
        return raf !== 0;
      };
      m.stop = function () {
        turn++;
        if (raf) root.cancelAnimationFrame(raf);
        clearTimeout(timer);
        raf = 0;
      };
      m.set = function (x) {
        m.stop();
        m.x = x;
        put(x);
      };
      m.to = function (target, speed, done, leaves) {
        m.stop();
        var mine = turn;
        var from = m.x;
        var v = speed || 0;
        var last = 0;
        var T0 = spring.response / 1000;
        var k = Math.pow((2 * Math.PI) / T0, 2);
        var c = 2 * spring.damping * Math.sqrt(k);
        function finish() {
          if (mine !== turn) return;
          m.set(target);
          if (done) done();
        }
        if (calm) return finish();
        function step(now) {
          var dt = last ? Math.min(0.034, (now - last) / 1000) : 0.016;
          last = now;
          for (var t = 0; t < dt; t += 0.001) {
            v += (-k * (m.x - target) - c * v) * 0.001;
            m.x += v * 0.001;
          }
          if (Math.abs(m.x - target) < 0.4 && Math.abs(v) < 8) return finish();
          if (leaves && (target > from ? m.x >= target : m.x <= target)) return finish();
          put(m.x);
          raf = root.requestAnimationFrame(step);
        }
        raf = root.requestAnimationFrame(step);
        timer = setTimeout(finish, 2000); // a page in the background draws no frames
      };
      return m;
    }
    // A small answer once: grows to a scale and comes back with the spring.
    function throb(node, to) {
      if (calm || !node || !node.animate || to === 1) return;
      var curve = H.generate && H.generate.springCurve ? H.generate.springCurve(spring.response, spring.damping) : null;
      var up = motion ? motion.duration.fast : 150;
      var back = curve ? curve.ms : 280;
      node.animate(
        [
          { scale: '1', easing: 'ease-out' },
          { scale: String(to), offset: up / (up + back), easing: curve ? curve.easing : 'ease-out' },
          { scale: '1' }
        ],
        { duration: up + back }
      );
    }

    var app = {
      shell: shell,
      icon: icon,
      flows: flows,
      platform: P,
      text: T,
      tones: function () {
        if (!tonesCache && ctx.colors && ctx.ramps)
          tonesCache = tones(ctx.colors, ctx.ramps, ctx.mode, ctx.contrastLevel || 'AA');
        return tonesCache;
      }
    };

    /* ---- the blocks' classes, for a scene that builds its own rows and keys (part C) ---- */

    app.md = md;
    app.cls = {};
    Object.keys(CLS.ios).forEach(function (n) {
      app.cls[n] = (md ? CLS.md : CLS.ios)[n];
    });
    // A round key with an icon (a node or an icon's meaning): iOS's glass key or Material's icon button.
    app.round = function (label, ic, run, o) {
      return round(label, iconOf(ic), (o || {}).k, run);
    };
    // An empty list in the shell's style (o.style overrides it), for rows the scene draws itself.
    app.ul = function (o) {
      o = o || {};
      var style = o.style || shell.list;
      var ul = el(
        'ul',
        (md
          ? 'md-list app-list'
          : 'ios-list app-list' +
            (style === 'plain' ? ' app-list--plain' : style === 'cards' ? ' app-list--cards' : '')) +
          (o.className ? ' ' + o.className : '')
      );
      ul.setAttribute('data-style', style);
      if (o.label) ul.setAttribute('aria-label', o.label);
      return ul;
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
        pulseNode(out.querySelector('[data-k="' + p.k + '"]'), p.kind);
      });
    }
    function pulseNode(n, kind) {
      if (!n) return;
      n.classList.add('app-pulse');
      n.setAttribute('data-haptic', kind);
      setTimeout(function () {
        n.classList.remove('app-pulse');
      }, 450);
    }
    // The haptic of a gesture that changes the row in its place (no drawing follows it): its pulse shows at once.
    function feel(kind, node) {
      if (app.haptic(kind)) pulseNode(node, kind);
    }

    /* ---- the frame and the screen ---- */

    app.frame = function (o) {
      o = o || {};
      var opts = o;
      // A live activity (app.liveActivity): the Dynamic Island on an iPhone, an ongoing notification on Android.
      if (o.live) {
        opts = {};
        Object.keys(o).forEach(function (x) {
          opts[x] = o[x];
        });
        if (P === 'android') opts.shade = o.live.shade;
        else opts.island = o.live.island;
      }
      var out = P === 'android' ? ctx.android(opts) : ctx.phone(opts);
      // The shade sits over the screen, outside it: it takes the screen's tonal colors.
      var tn = o.live && P === 'android' ? app.tones() : null;
      var glass = tn ? out.querySelector('.dv-glass') : null;
      if (glass)
        tn.vars.forEach(function (v) {
          glass.style.setProperty(v[0], v[1]);
        });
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
          var row = openRows[st.appSwipe];
          e.preventDefault();
          if (!row) set({ appSwipe: null });
          else {
            row.more.focus({ preventScroll: true });
            row.show(false, 0);
          }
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
        lead.appendChild(
          round(
            o.backLabel || T.back,
            o.backIcon || glyph('back'),
            o.backK || (o.k ? o.k + '-back' : 'app-back'),
            o.back
          )
        );
      } else if (shell.nav === 'drawer') {
        var m = round(T.menu, iconOf('menu'), 'app-menu', function () {
          set({ appDrawer: true });
        });
        m.setAttribute('aria-expanded', String(!!st.appDrawer));
        m.setAttribute('aria-haspopup', 'dialog');
        lead.appendChild(m);
      }
      [].concat(o.lead || []).forEach(function (n) {
        if (n) lead.appendChild(n);
      });
      [].concat(o.trail || []).forEach(function (n) {
        if (n) trail.appendChild(n);
      });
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
      if (o.titleId) bar.querySelector('h1').id = o.titleId;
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
      if (shell.header === 'large' && !o.bare)
        b.addEventListener(
          'scroll',
          function () {
            titleFollows(b);
          },
          { passive: true }
        );
      return b;
    };

    // A large title (phase 8, batch 2): once the page's large title has scrolled under the bar, the bar shows it
    // (iOS's inline title, Material's small top app bar); back at the top the bar is empty again. The bar's copy is
    // hidden from screen readers (the page's own heading stays the one they read).
    function titleFollows(b) {
      var bar = b.previousElementSibling;
      if (!bar || !bar.classList.contains('app-header') || bar.getAttribute('data-header') !== 'large') return;
      var big = b.querySelector('.ios-large, .md-large-title');
      var t = bar.querySelector('h1');
      if (!big || !t) return;
      var under = big.getBoundingClientRect().bottom <= bar.getBoundingClientRect().bottom + 2;
      if (under === bar.hasAttribute('data-collapsed')) return;
      if (under) bar.setAttribute('data-collapsed', '');
      else bar.removeAttribute('data-collapsed');
      t.textContent = under ? big.textContent : '';
    }

    function pullToRefresh(b, k, o) {
      var busy = st.appRefreshing === k;
      b.setAttribute('data-pull', busy ? 'busy' : 'idle');
      var ind = el('div', 'app-pull');
      ind.setAttribute('aria-hidden', 'true');
      var spin = el('span', 'app-spin');
      ind.appendChild(spin);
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
      // The pull, as it shows: the finger's distance through the rubber. On iOS the page makes room for the spinner;
      // Material's sits over the page. While the page refreshes it rests at 52.
      var rest = busy ? 52 : 0;
      var m = mover(function (x) {
        drawn.now['pull:' + k] = x;
        var none = x <= 0;
        ind.style.translate = none ? '' : '0 ' + (md ? x - 24 : x / 2 - 12) + 'px';
        ind.style.opacity = none ? '' : String(Math.min(1, x / 36));
        spin.style.rotate = none || busy ? '' : x * 3 + 'deg';
        if (!md && !o.bare) b.style.paddingBlockStart = none ? '' : 'calc(var(--app-head) + ' + x + 'px)';
      });
      var shown = before('pull:' + k, rest);
      m.set(shown === undefined ? rest : shown);
      if (m.x !== rest)
        mounted(b, function () {
          m.to(rest, 0);
        });
      var y0 = null;
      var on = false;
      var base = 0;
      var id = null;
      var scale = 1;
      var speed = null;
      b.addEventListener('pointerdown', function (e) {
        if (busy || b.scrollTop > 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
        y0 = e.clientY;
        id = e.pointerId;
        scale = scaleOf(b);
        speed = speedometer(scale);
        on = m.moving(); // caught on its way back
        if (on) m.stop();
        base = m.x;
      });
      b.addEventListener('pointermove', function (e) {
        if (y0 === null || e.pointerId !== id) return;
        // The finger is a row's: swiping it, or holding it to move it.
        if (b.querySelector('[data-drag="true"], [data-held]')) {
          y0 = null;
          return;
        }
        var dy = (e.clientY - y0) / scale;
        if (!on) {
          if (dy < -4) y0 = null;
          if (dy < 8) return;
          on = true;
          y0 = e.clientY;
          dy = 0;
          if (b.setPointerCapture) b.setPointerCapture(id);
        }
        speed.add(e.clientY, e.timeStamp);
        m.set(Math.max(1, base + rubber(dy, b.offsetHeight)));
        b.setAttribute('data-pull', m.x >= G.refreshAt ? 'ready' : 'pulling');
      });
      // A finger pulls the page down only while it is at its top: the browser must not take that move for a scroll.
      b.addEventListener(
        'touchmove',
        function (e) {
          if (y0 !== null && e.cancelable && (on || e.touches[0].clientY > y0)) e.preventDefault();
        },
        { passive: false }
      );
      function end(e) {
        if (y0 === null) return;
        y0 = null;
        if (!on) return;
        on = false;
        dragAt = Date.now();
        b.setAttribute('data-pull', 'idle');
        if (e.type === 'pointerup' && m.x >= G.refreshAt) start();
        else m.to(0, 0);
      }
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      noTap(b);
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
          var badge = it.badge
            ? ic.appendChild(el('b', md ? 'md-badge' : 'app-badge', ctx.num ? ctx.num(it.badge) : it.badge))
            : null;
          app.bump(badge, 'badge:' + label + i, Number(it.badge) || 0);
          b.appendChild(ic);
          b.appendChild(el('span', null, it.label));
          if (i === active) b.setAttribute('aria-current', 'page');
          b.addEventListener('click', function () {
            pick(i);
          });
          bar.appendChild(b);
        });
        wrap.appendChild(bar);
        // The icon of the tab just chosen answers once (never on the first drawing).
        var was = before('nav:' + label, active);
        if (was !== undefined && was !== active && bar.children[active])
          mounted(bar, function () {
            throb(bar.children[active].querySelector('.hw-icon, .dv-glyph'), G.tabPulse);
          });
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
        if (kind === 'half') hand.grow(!hand.full());
        else close();
      });
      box.appendChild(handle);
      var head = el('div', md ? 'md-sheet-head' : 'ios-sheet-head');
      var closeKey = round(o.closeLabel || T.close, iconOf('close'), o.closeK || sk + '-close', close);
      if (!md) head.appendChild(closeKey);
      var h = el('h2', null, o.title || '');
      h.id = hid;
      head.appendChild(h);
      (o.actions || []).forEach(function (a, i) {
        head.appendChild(round(a.label, iconOf(a.icon), a.k || sk + '-act-' + i, a.run));
      });
      [].concat(o.trail || []).forEach(function (n) {
        if (n) head.appendChild(n);
      });
      if (md) head.appendChild(closeKey);
      box.appendChild(head);
      var body = el('div', md ? 'md-sheet-body' : 'ios-sheet-body');
      body.setAttribute('data-scroll', sk + '-body');
      [].concat(content || []).forEach(function (n) {
        if (n) body.appendChild(n);
      });
      box.appendChild(body);
      var hand = drag(box, scrim, handle, head, close, kind, sk, full);
      trap(box);
      wrap.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        close();
      });
      wrap.appendChild(box);
      focusFirst(box, '[data-k="' + (o.closeK || sk + '-close') + '"]');
      return wrap;
    };

    // The sheet under a finger (its handle or its head). Its one number is its top edge in the screen: above its low
    // stop it grows, below it goes down and the dimming behind it lightens with it; above its top stop it gives like
    // rubber. Let go: past G.sheetDismiss of its height or with a flick down it closes from where it is, else the
    // spring takes it to the nearest stop. → { full(), grow(on) }
    function drag(box, scrim, handle, head, close, kind, sk, full) {
      var half = kind === 'half';
      var low = 0; // the top edge at the low stop (half, card, or the one stop of a full sheet)
      var high = 0; // at the top stop
      var bottom = 0;
      var m = mover(function (t) {
        box.style.insetBlockStart = Math.min(t, low) + 'px';
        box.style.maxBlockSize = 'none';
        box.style.translate = t > low ? '0 ' + (t - low) + 'px' : '';
        scrim.style.opacity = t > low ? String(Math.max(0, 1 - (t - low) / (bottom - low))) : '';
      });
      function dress(on) {
        if (md) {
          if (on) box.setAttribute('data-full', 'true');
          else box.removeAttribute('data-full');
        } else box.classList.toggle('ios-sheet--full', on);
      }
      function bare() {
        box.style.insetBlockStart = box.style.maxBlockSize = box.style.translate = '';
        scrim.style.opacity = '';
      }
      // Both stops, read from the sheet's own styles; m.x is where it shows now, its entrance included.
      function measure() {
        var frame = box.offsetParent;
        if (!frame || m.moving()) return;
        var now = (box.getBoundingClientRect().top - frame.getBoundingClientRect().top) / scaleOf(box);
        box.getAnimations().forEach(function (a) {
          a.cancel();
        });
        bare();
        bottom = frame.offsetHeight;
        if (half) {
          dress(true);
          high = box.offsetTop;
          dress(false);
          low = box.offsetTop;
          dress(full);
        } else low = high = box.offsetTop;
        m.x = now;
      }
      function rest(speed) {
        m.set(m.x);
        m.to(full ? high : low, speed || 0, bare);
      }
      function grow(on, speed) {
        if (!m.moving() && speed === undefined) measure();
        full = on;
        dress(on);
        handle.setAttribute('aria-label', on ? T.shrink : T.grow);
        handle.setAttribute('aria-expanded', String(on));
        keep({ appSheetFull: on ? sk : null });
        rest(speed);
      }
      [handle, head].forEach(function (g) {
        var y0 = null;
        var base = 0;
        var moved = false;
        var caught = false;
        var k = 1;
        var speed = null;
        g.addEventListener('pointerdown', function (e) {
          var b = e.target.closest('button');
          if ((b && b !== g) || (e.pointerType === 'mouse' && e.button !== 0)) return;
          caught = m.moving();
          measure();
          m.stop();
          y0 = e.clientY;
          base = m.x;
          caught = caught || Math.abs(base - (full ? high : low)) > 1;
          if (caught) m.set(base);
          moved = false;
          k = scaleOf(box);
          speed = speedometer(k);
          speed.add(y0, e.timeStamp);
          if (g.setPointerCapture) g.setPointerCapture(e.pointerId);
        });
        g.addEventListener('pointermove', function (e) {
          if (y0 === null) return;
          var dy = (e.clientY - y0) / k;
          if (!moved && Math.abs(dy) < 4) return;
          moved = true;
          speed.add(e.clientY, e.timeStamp);
          var t = base + dy;
          m.set(t < high ? high - rubber(high - t, bottom - high) : t);
        });
        function end(e) {
          if (y0 === null) return;
          y0 = null;
          if (!moved) {
            if (caught) rest();
            return;
          }
          dragAt = Date.now();
          var v = e.type === 'pointerup' ? speed.read(e.timeStamp) : 0;
          if (v > G.fling || (v > -G.fling && m.x - low > (bottom - low) * G.sheetDismiss))
            m.to(bottom + 24, Math.max(v, 0), close, true);
          else if (half) grow(v < -G.fling || Math.abs(m.x - high) < Math.abs(m.x - low), v);
          else rest(v);
        }
        g.addEventListener('pointerup', end);
        g.addEventListener('pointercancel', end);
      });
      return {
        full: function () {
          return full;
        },
        grow: grow
      };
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
      if (o.icon) {
        var hero = el('span', 'app-alert-icon');
        hero.appendChild(o.icon);
        box.appendChild(hero);
      }
      if (o.system) box.setAttribute('data-system', 'true');
      var h = el('h2', null, title);
      h.id = ak + '-title';
      box.appendChild(h);
      if (body) {
        var p = el('p', null, body);
        p.id = ak + '-text';
        box.appendChild(p);
      }
      var row = el('div', md ? 'md-dialog-actions' : 'ios-alert-actions');
      if (o.stack) row.setAttribute('data-stack', 'true');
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
        b.appendChild(o.icon || app.appIcon({ size: 38 }));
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
      return rowOf(li, main, { k: rk, title: r.title, actions: r.actions });
    }
    // A row with its actions: a swipe and the «⋯» key when the shell's swipe is on, and a long press either way.
    function rowOf(li, main, o) {
      var acts = o.actions && o.actions.length ? o.actions : null;
      if (acts && shell.swipe === 'on') swipeRow(li, main, o, acts);
      else li.appendChild(main);
      if (acts || o.menu) holdable(li, o, o.menu || acts);
      return li;
    }

    // A row the scene drew itself (main: its key or box, with its data-k), with the same actions as app.list's rows:
    // o: { k, title, actions: [{ label, icon, tone, run, k, says, popup }], menu: the long press's own list (else the
    // actions), more: the scene's own «⋯» key, li: its own li, move: { to(from, to) } for a list whose order is the
    // user's }. The keys: <k>-more, <k>-act-N, <k>-menu-N. → the li
    app.swipeRow = function (main, o) {
      o = o || {};
      return rowOf(o.li || el('li'), main, {
        k: o.k || main.getAttribute('data-k') || 'row',
        title: o.title || '',
        actions: o.actions,
        menu: o.menu,
        more: o.more,
        move: o.move
      });
    };

    // The click that ends a drag or a long press is not a tap; one from a new press or from the keyboard is.
    function noTap(li) {
      var downAt = 0;
      li.addEventListener(
        'pointerdown',
        function () {
          downAt = Date.now();
        },
        true
      );
      li.addEventListener(
        'click',
        function (e) {
          if (e.detail > 0 && dragAt >= downAt && Date.now() - dragAt < 350) {
            e.stopImmediatePropagation();
            e.preventDefault();
          }
        },
        true
      );
    }

    // Swipe actions: the row slides toward the start and shows its actions at the end; «⋯» does the same. It opens and
    // closes in its place, so a finger can catch it on its way; one row is open at a time, and a tap elsewhere or a
    // scroll closes it.
    function swipeRow(li, main, o, acts) {
      var rk = o.k;
      var width = acts.length * 76;
      var dir = rtl ? 1 : -1; // toward the start
      var open = st.appSwipe === rk;
      li.classList.add('app-row');
      li.style.setProperty('--app-actions-w', width + 'px');
      var tray = el('div', 'app-row-actions');
      acts.forEach(function (a, j) {
        var b = button('app-row-action', null, a.k || rk + '-act-' + j);
        b.setAttribute('data-tone', a.tone || 'neutral');
        if (a.says) b.setAttribute('aria-label', a.says);
        if (a.popup) b.setAttribute('aria-haspopup', 'dialog');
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
      var more = o.more;
      if (!more) {
        more = button('app-row-more', null, rk + '-more');
        more.setAttribute('aria-label', fill(T.more, { name: o.title }));
        more.appendChild(glyph('more'));
      }
      front.appendChild(more);
      li.appendChild(front);

      var m = mover(function (x) {
        drawn.now['row:' + rk] = x;
        front.style.translate = x || open ? dir * x + 'px 0' : '';
        tray.style.visibility = x > 0 ? 'visible' : '';
        tray.style.inlineSize = x > width ? x + 'px' : '';
      });
      function dress() {
        li.setAttribute('data-open', String(open));
        more.setAttribute('aria-expanded', String(open));
        if (open) tray.removeAttribute('inert');
        else tray.setAttribute('inert', '');
      }
      function show(on, speed) {
        if (on !== open) {
          open = on;
          Object.keys(openRows).forEach(function (k) {
            if (on && k !== rk) openRows[k].show(false, 0);
          });
          if (on) keep({ appSwipe: rk });
          else if (st.appSwipe === rk) keep({ appSwipe: null });
          // The focus does not stay in a tray that closes.
          if (!on && tray.contains(li.getRootNode().activeElement)) more.focus({ preventScroll: true });
          dress();
          if (on) watch();
        }
        m.to(on ? width : 0, speed || 0);
      }
      function watch() {
        var r = li.getRootNode();
        var page = li.closest('.app-body');
        var at = page ? page.scrollTop : 0;
        function off() {
          r.removeEventListener('pointerdown', away, true);
          if (page) page.removeEventListener('scroll', rolled);
        }
        function away(e) {
          if (open && li.isConnected && li.contains(e.target)) return;
          off();
          if (open && li.isConnected) show(false, 0);
        }
        function rolled() {
          if (open && li.isConnected && Math.abs(page.scrollTop - at) < 8) return;
          off();
          if (open && li.isConnected) show(false, 0);
        }
        r.addEventListener('pointerdown', away, true);
        if (page) page.addEventListener('scroll', rolled, { passive: true });
      }
      openRows[rk] = { show: show, more: more };
      dress();
      var shown = before('row:' + rk, open ? width : 0);
      m.set(shown === undefined ? (open ? width : 0) : shown);
      mounted(li, function () {
        if (open) watch();
        if (m.x !== (open ? width : 0)) m.to(open ? width : 0, 0);
      });
      more.addEventListener('click', function () {
        show(!open, 0);
        if (!open) return;
        feel('impact', more);
        tray.firstChild.focus({ preventScroll: true });
      });

      var x0 = null;
      var y0 = 0;
      var base = 0;
      var on = false;
      var scale = 1;
      var speed = null;
      front.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        x0 = e.clientX;
        y0 = e.clientY;
        scale = scaleOf(front);
        speed = speedometer(scale);
        speed.add(x0, e.timeStamp);
        on = m.moving(); // caught on its way
        if (on) {
          m.stop();
          hold(e);
        }
        base = m.x;
      });
      function hold(e) {
        li.setAttribute('data-drag', 'true');
        if (front.setPointerCapture) front.setPointerCapture(e.pointerId);
      }
      front.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        var dx = (e.clientX - x0) / scale;
        if (!on) {
          if (Math.abs(e.clientY - y0) / scale > 10 || li.hasAttribute('data-held')) x0 = null;
          if (x0 === null || Math.abs(dx) < 10) return;
          if (!open && dir * dx < 0) {
            x0 = null;
            return;
          }
          // It starts from under the finger, without the first 10 points.
          on = true;
          x0 = e.clientX;
          dx = 0;
          hold(e);
        }
        speed.add(e.clientX, e.timeStamp);
        var x = Math.max(0, base + dir * dx);
        m.set(x > width ? width + rubber(x - width, front.offsetWidth) : x);
      });
      function end(e) {
        if (x0 === null) return;
        x0 = null;
        if (!on) return;
        dragAt = Date.now();
        li.removeAttribute('data-drag');
        var v = e.type === 'pointerup' ? dir * speed.read(e.timeStamp) : 0;
        var was = open;
        show(v > G.fling || (v > -G.fling && m.x > width * G.swipeOpen), v);
        if (open && !was) feel('impact', more);
      }
      front.addEventListener('pointerup', end);
      front.addEventListener('pointercancel', end);
      noTap(li);
    }

    /* A long press (G.hold, the finger still) on a row opens a menu of its actions beside it; a secondary click and
       the keyboard's menu key do the same. In a list whose order is the user's (o.move), moving the finger after it
       closes the menu and lifts the row to another place. items: [{ label, icon, tone, run }]. */
    function holdable(li, o, items) {
      var from = null;
      var timer = 0;
      var held = false;
      var lifted = null;
      var menu = null;
      var scale = 1;
      var speed = null;
      li.setAttribute('data-holds', o.move ? 'move' : 'menu');
      function open(quiet) {
        if (menu) return;
        drawn.now['menu:' + o.k] = true;
        menu = rowMenu(li, o, items, quiet, function () {
          menu = null;
          drawn.now['menu:' + o.k] = false;
        });
      }
      if (before('menu:' + o.k, false))
        mounted(li, function () {
          open(true);
        });
      function drop() {
        clearTimeout(timer);
        from = null;
        if (held) dragAt = Date.now();
        held = false;
        li.removeAttribute('data-held');
      }
      li.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        if (!held && !lifted) open(false);
      });
      li.addEventListener('pointerdown', function (e) {
        if ((e.pointerType === 'mouse' && e.button !== 0) || li.getAttribute('data-open') === 'true') return;
        if (li.getAttribute('data-drag') === 'true') return; // caught on its way: it is being swiped
        from = { x: e.clientX, y: e.clientY, id: e.pointerId };
        scale = scaleOf(li);
        speed = speedometer(scale);
        if (lifted) {
          // Let go and caught again before it settled: the finger has it at once.
          lifted.take();
          grab(e.pointerId);
          return;
        }
        timer = setTimeout(function () {
          if (!from || !li.isConnected) return;
          grab(from.id);
          feel('impact', li);
          open(false);
        }, G.hold);
      });
      function grab(id) {
        held = true;
        li.setAttribute('data-held', '');
        try {
          li.setPointerCapture(id);
        } catch (x) {
          /* the finger is gone already */
        }
      }
      li.addEventListener('pointermove', function (e) {
        if (!from || e.pointerId !== from.id) return;
        var dy = (e.clientY - from.y) / scale;
        if (!held) {
          if (Math.hypot((e.clientX - from.x) / scale, dy) > 10) {
            clearTimeout(timer);
            from = null;
          }
          return;
        }
        if (!o.move) return;
        if (!lifted) {
          if (Math.abs(dy) < 6) return;
          if (menu) menu();
          lifted = lift(li, o.move, function () {
            lifted = null;
          });
          from.y = e.clientY;
          dy = 0;
        }
        speed.add(e.clientY, e.timeStamp);
        lifted.follow(dy);
      });
      li.addEventListener('pointerup', function (e) {
        if (held && lifted) lifted.settle(speed.read(e.timeStamp), true);
        drop();
      });
      li.addEventListener('pointercancel', function () {
        if (held && lifted) lifted.settle(0, false);
        drop();
      });
      // Held, the finger moves the row: the browser must not take its move for a scroll.
      li.addEventListener(
        'touchmove',
        function (e) {
          if (held && e.cancelable) e.preventDefault();
        },
        { passive: false }
      );
      if (!li.classList.contains('app-row')) noTap(li);
    }

    // The corners a row shows: its list's when that is rounded, else its own card's, else a soft 16px.
    function cornerOf(li) {
      var wide = li.offsetWidth * 0.9;
      var own = [li.parentNode, li].concat(Array.prototype.slice.call(li.querySelectorAll('*'))).filter(function (n) {
        return n.offsetWidth >= wide && parseFloat(root.getComputedStyle(n).borderTopLeftRadius) > 0;
      })[0];
      return own ? root.getComputedStyle(own).borderTopLeftRadius : '16px';
    }

    // The menu of a long press: over the screen, beside the row it belongs to (its copy stands out of the dimming).
    // → a function that closes it
    function rowMenu(li, o, items, quiet, onClose) {
      var scr = li.closest('.app-screen');
      var back = li.getRootNode().activeElement;
      var k = scaleOf(li);
      var b = scr.getBoundingClientRect();
      var r = li.getBoundingClientRect();
      var top = (r.top - b.top) / k;
      var tall = r.height / k;
      var wrap = el('div', 'app-overlay app-menu-wrap');
      var dim = el('div', 'app-menu-dim');
      dim.setAttribute('aria-hidden', 'true');
      dim.addEventListener('pointerdown', function () {
        close(true);
      });
      wrap.appendChild(dim);
      var ghost = li.parentNode.cloneNode(false);
      ghost.appendChild(li.cloneNode(true));
      ghost.classList.add('app-menu-row');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      [ghost].concat(Array.prototype.slice.call(ghost.querySelectorAll('*'))).forEach(function (n) {
        ['data-k', 'id', 'aria-labelledby', 'aria-label', 'data-held', 'data-holds'].forEach(function (a) {
          n.removeAttribute(a);
        });
      });
      ghost.style.insetBlockStart = top + 'px';
      ghost.style.left = (r.left - b.left) / k + 'px';
      ghost.style.inlineSize = r.width / k + 'px';
      ghost.style.borderRadius = cornerOf(li);
      wrap.appendChild(ghost);
      var box = el('div', 'app-menu');
      box.setAttribute('role', 'menu');
      box.setAttribute('aria-label', fill(T.more, { name: o.title }));
      var keys = items.map(function (a, i) {
        var it = button('app-menu-item', null, o.k + '-menu-' + i);
        it.setAttribute('role', 'menuitem');
        it.setAttribute('data-tone', a.tone || 'neutral');
        it.tabIndex = i ? -1 : 0;
        // An icon a row's action shows too: its own copy here.
        var g = a.icon && typeof a.icon === 'object' ? a.icon.cloneNode(true) : iconOf(a.icon);
        if (g) it.appendChild(g);
        it.appendChild(el('span', null, a.long || a.label));
        it.addEventListener('click', function () {
          close(true);
          if (typeof a.run === 'function') a.run();
        });
        box.appendChild(it);
        return it;
      });
      wrap.appendChild(box);
      wrap.addEventListener('keydown', function (e) {
        var at = keys.indexOf(e.target);
        var to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: keys.length - 1 }[e.key];
        if (e.key === 'Escape' || e.key === 'Tab') {
          e.preventDefault();
          e.stopPropagation();
          close(true);
        } else if (to !== undefined) {
          e.preventDefault();
          keys[(to + keys.length) % keys.length].focus({ preventScroll: true });
        }
      });
      scr.appendChild(wrap);
      // Under the row, or over it when there is no room.
      var under = top + tall + 8;
      var fits = under + box.offsetHeight <= scr.offsetHeight - 24;
      box.style.insetBlockStart = (fits ? under : Math.max(8, top - 8 - box.offsetHeight)) + 'px';
      box.style.insetInlineStart = (rtl ? b.right - r.right : r.left - b.left) / k + 8 + 'px';
      box.style.transformOrigin = (rtl ? '88%' : '12%') + (fits ? ' 0%' : ' 100%');
      keys[0].focus({ preventScroll: true });
      if (!quiet && !calm && box.animate) {
        var curve =
          H.generate && H.generate.springCurve ? H.generate.springCurve(spring.response, spring.damping) : null;
        var how = { duration: curve ? curve.ms : 280, easing: curve ? curve.easing : 'ease-out' };
        box.animate([{ scale: '0.7' }, { scale: '1' }], how);
        box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
        dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
        ghost.animate([{ scale: '1' }, { scale: String(G.lift) }], {
          duration: how.duration,
          easing: how.easing,
          fill: 'forwards'
        });
      }
      function close(refocus) {
        if (!wrap.isConnected && !onClose) return;
        wrap.remove();
        if (onClose) onClose();
        onClose = null;
        if (refocus && back && back.isConnected) back.focus({ preventScroll: true });
      }
      return close;
    }

    // A row lifted out of its list: it follows the finger, the others make room, and it settles where it is let go.
    // Its new place is told once it is there (move.to(from, to)). → { follow(dy), settle(speed, keep), take() }
    function lift(li, move, onDone) {
      var ul = li.parentNode;
      var rows = Array.prototype.slice.call(ul.children);
      var from = rows.indexOf(li);
      var to = from;
      var tops = rows.map(function (n) {
        return n.offsetTop;
      });
      var tall = li.offsetHeight;
      var last = rows.length - 1;
      var room = last > 0 ? tops[1] - tops[0] - rows[0].offsetHeight : 0; // the space between two rows
      var first = tops[0] - tops[from];
      var end = tops[last] + rows[last].offsetHeight - tall - tops[from];
      var base = 0;
      var me = mover(function (y) {
        li.style.translate = '0 ' + y + 'px';
      });
      var others = rows.map(function (n, i) {
        var o = { at: 0, m: null };
        if (i !== from)
          o.m = mover(function (y) {
            n.style.translate = y ? '0 ' + y + 'px' : '';
          });
        return o;
      });
      ul.setAttribute('data-lifting', 'true');
      li.setAttribute('data-lifted', 'true');
      li.style.setProperty('--app-lift', String(G.lift));
      li.style.setProperty('--app-corner', cornerOf(li));
      function placeOf(i) {
        if (i === from) return 0;
        return i > from ? tops[i] + rows[i].offsetHeight - tall - tops[from] : tops[i] - tops[from];
      }
      function arrange(next) {
        if (next === to) return;
        to = next;
        app.haptic('selection');
        others.forEach(function (o, i) {
          if (!o.m) return;
          var at = i > from && i <= to ? -(tall + room) : i < from && i >= to ? tall + room : 0;
          if (at === o.at) return;
          o.at = at;
          o.m.to(at, 0);
        });
      }
      return {
        follow: function (dy) {
          var y = base + dy;
          y = y < first ? first - rubber(first - y, tall * 2) : y > end ? end + rubber(y - end, tall * 2) : y;
          me.set(y);
          // The row it is over: the last one whose middle it has passed.
          var next = from;
          rows.forEach(function (n, i) {
            var mid = tops[i] + n.offsetHeight / 2;
            if (i > from && tops[from] + y + tall > mid) next = Math.max(next, i);
            if (i < from && tops[from] + y < mid) next = Math.min(next, i);
          });
          arrange(next);
        },
        settle: function (speed, keeps) {
          if (!keeps) arrange(from);
          li.setAttribute('data-lifted', 'settling');
          me.to(placeOf(to), speed, function () {
            ul.removeAttribute('data-lifting');
            others.concat([{ m: me }]).forEach(function (o) {
              if (o.m) o.m.stop();
            });
            rows.forEach(function (n) {
              n.style.translate = '';
            });
            li.removeAttribute('data-lifted');
            onDone();
            droppedAt = Date.now(); // its rows are in their places already (app.flow)
            if (to !== from) move.to(from, to);
          });
        },
        take: function () {
          me.stop();
          base = me.x;
          li.setAttribute('data-lifted', 'true');
        }
      };
    }

    // A check box's mark that has just been ticked draws itself, from its short stroke to its long one (left to right
    // in Arabic too), while the box fills. box holds the icon when it is on.
    app.tick = function (box, on, k) {
      var was = before('tick:' + k, !!on);
      if (!on || was !== false || calm) return box;
      mounted(box, function () {
        var g = box.querySelector('.hw-icon, .dv-glyph, svg');
        if (!g || !g.animate) return;
        box.animate([{ backgroundColor: 'transparent' }, {}], {
          duration: motion ? motion.duration.fast : 150,
          easing: 'ease-out'
        });
        g.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
          duration: G.tick,
          easing: 'ease-out'
        });
      });
      return box;
    };

    /* ---- moments and states (phase 8, batch 4; DESIGN.md, «Moments and states») ----
       Each answers a change the user has just seen or caused: the first drawing of a screen shows its values as they
       are. Nothing moves in an identity without motion or under reduced motion (calm). */

    // A value on its way from what was on screen to what it is now: show(v) draws it. was: undefined when there was
    // nothing to go from. A new change goes on from the value on screen; places: the decimals it passes through.
    function run(node, name, was, value, show, places) {
      show(value);
      var now = drawn.now;
      now[name] = value;
      if (was === undefined || was === value || calm || !Q) return;
      now[name] = was;
      mounted(node, function () {
        var t0 = root.performance.now();
        show(was);
        (function step() {
          var k = Math.min(1, (root.performance.now() - t0) / Q.count);
          var v = k === 1 ? value : was + (value - was) * (1 - Math.pow(1 - k, 3));
          now[name] = places === undefined || k === 1 ? v : Number(v.toFixed(places));
          if (!node.isConnected) return;
          show(now[name]);
          if (k < 1) root.requestAnimationFrame(step);
        })();
        // A page in the background draws no frames: the value is right all the same.
        setTimeout(function () {
          if (now[name] === value) return;
          now[name] = value;
          if (node.isConnected) show(value);
        }, Q.count + 400);
      });
    }
    // A number that counts: write(v) gives its text or its node. kept: it also counts when its screen comes back with
    // another value than it left with (a balance after a payment).
    app.count = function (node, name, value, write, kept) {
      name = 'count:' + name;
      node.classList.add('app-count');
      run(
        node,
        name,
        (kept ? drawn.all : drawn.was)[name],
        value,
        function (v) {
          var x = write(v);
          node.textContent = '';
          node.appendChild(typeof x === 'object' ? x : document.createTextNode(String(x)));
        },
        Math.max(decimals(drawn.all[name] || 0), decimals(value))
      );
      return node;
    };
    // A bar or a ring goes from where it was, the last time it was on screen, to where it is: show(part) draws it (the
    // bar's own width in % when there is none).
    app.fill = function (node, name, part, show) {
      name = 'fill:' + name;
      run(
        node,
        name,
        drawn.all[name],
        part,
        show ||
          function (v) {
            node.style.inlineSize = v + '%';
          }
      );
      return node;
    };
    function decimals(v) {
      var part = String(v).split('.')[1];
      return part ? Math.min(2, part.length) : 0;
    }
    // A badge or a mark whose number has gone up pops once; pop(node) at once, for a heart or a seat just chosen.
    app.pop = function (node) {
      if (node && Q)
        mounted(node, function () {
          throb(node, Q.bump);
        });
      return node;
    };
    app.bump = function (node, name, value) {
      var was = before('bump:' + name, value);
      return node && was !== undefined && value > was ? app.pop(node) : node;
    };
    // The check of something finished (an order sent, a stage passed) draws itself, once for this state and name, from its
    // short leg on: the same in both directions, for a check is not mirrored in Arabic.
    app.check = function (node, name) {
      if (!node || !ctx.live || calm || !motion || !LOADS) return node;
      var seen = LOADS.get(st);
      if (!seen) LOADS.set(st, (seen = {}));
      var id = 'check:' + name;
      if (seen[id] === undefined) seen[id] = Date.now();
      var time = motion.duration.slow;
      mounted(node, function () {
        var gone = Date.now() - seen[id];
        if (!node.animate || gone >= time + 120) return;
        var a = node.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
          duration: time,
          delay: 120,
          fill: 'backwards',
          easing: 'ease-out'
        });
        a.currentTime = gone;
      });
      return node;
    };
    // Whether a value is not the one the last drawing had (a count of refusals, for a scene without its own effects).
    app.changed = function (name, value) {
      var was = before('value:' + name, value);
      return was !== undefined && was !== value;
    };
    // What was refused swings sideways twice (a field, a code, an amount). Called by the drawing that follows it.
    app.shake = function (node) {
      if (node && !calm && Q)
        mounted(node, function () {
          if (!node.animate) return;
          var x = Q.shake + 'px 0';
          node.animate(
            [
              { translate: '0 0' },
              { translate: '-' + x },
              { translate: x },
              { translate: '-' + x },
              { translate: x },
              { translate: '0 0' }
            ],
            { duration: Q.shakeTime, easing: 'ease-out' }
          );
        });
      return node;
    };
    // A list whose rows moved (one left, one came, a new order or filter): the rows that stay go from their old places to
    // their new ones with the spring, and a new one fades into the place that opened. Rows are known by their data-k.
    // Returns true when the list was not in the last drawing (its rows are new: an entrance of its own may play).
    app.flow = function (list, name) {
      var was = drawn.was['flow:' + name];
      var places = {};
      drawn.now['flow:' + name] = places;
      if (!ctx.live) return true;
      mounted(list, function () {
        var rows = Array.prototype.map.call(list.children, function (n) {
          var k = n.getAttribute('data-k') || (n.querySelector('[data-k]') || n).getAttribute('data-k');
          if (k) places[k] = n.offsetTop;
          return [n, k];
        });
        var stays = rows.some(function (r) {
          return r[1] && was && was[r[1]] !== undefined;
        });
        if (!stays || calm || Date.now() - droppedAt < 200) return;
        var curve =
          H.generate && H.generate.springCurve ? H.generate.springCurve(spring.response, spring.damping) : null;
        var how = { duration: curve ? curve.ms : 280, easing: curve ? curve.easing : 'ease-out' };
        rows.forEach(function (r) {
          if (!r[1] || !r[0].animate) return;
          var from = was[r[1]];
          if (from === undefined) r[0].animate([{ opacity: 0 }, {}], { duration: motion ? motion.duration.base : 220 });
          else if (Math.abs(from - places[r[1]]) > 1)
            r[0].animate([{ translate: '0 ' + (from - places[r[1]]) + 'px' }, { translate: '0 0' }], how);
        });
      });
      return !was;
    };
    // True while a screen that comes from a server is loading: the first time this state shows it, for as long as a
    // skeleton that has appeared must stay. Pictures and tests that draw without a page never load.
    app.loading = function (name) {
      if (!ctx.live || !Q || typeof ctx.later !== 'function' || !LOADS) return false;
      var seen = LOADS.get(st);
      if (!seen) LOADS.set(st, (seen = {}));
      if (seen[name] === undefined) seen[name] = Date.now();
      // Asked again by every drawing in the meantime: a timer that was dropped with a scene leaves nothing waiting.
      var left = seen[name] ? seen[name] + app.loadTime - Date.now() : 0;
      if (left > 0) ctx.later(left, function () {});
      else seen[name] = 0;
      drawn.now['load:' + name] = left > 0;
      return left > 0;
    };
    app.loadTime = Q ? Q.skeletonAfter + Q.skeletonStay + 100 : 900;
    // Rows in the shape of what is coming. o: { rows, media: 'round' | 'square' | null, at: 'start' | 'end', lines: [the
    // widths in %], tall (the picture's side in px), label, className }
    app.skeleton = function (o) {
      o = o || {};
      var box = el('div', 'app-skel' + (o.className ? ' ' + o.className : ''));
      box.setAttribute('role', 'status');
      box.setAttribute('aria-busy', 'true');
      box.appendChild(el('span', 'hw-sr', o.label || T.loading));
      for (var i = 0; i < (o.rows || 5); i++) {
        var row = el('div', 'app-skel-row');
        row.setAttribute('aria-hidden', 'true');
        var words = el('span', 'app-skel-words');
        (o.lines || [62, 38]).forEach(function (w, j) {
          var bar = el('span', 'app-skel-bar');
          // The lengths differ from row to row, as real words do.
          bar.style.inlineSize = Math.max(18, w - ((i * 13 + j * 7) % 24)) + '%';
          words.appendChild(bar);
        });
        var pic = o.media ? el('span', 'app-skel-pic') : null;
        if (pic) {
          pic.setAttribute('data-shape', o.media);
          if (o.tall) pic.style.inlineSize = pic.style.blockSize = o.tall + 'px';
        }
        if (pic && o.at !== 'end') row.appendChild(pic);
        row.appendChild(words);
        if (pic && o.at === 'end') row.appendChild(pic);
        box.appendChild(row);
      }
      if (Q) {
        // A drawing in the middle of the wait goes on with it: the delay does not start again.
        var since = 'skel:' + (o.label || o.className || 'rows');
        var t0 = drawn.was[since] || Date.now();
        drawn.now[since] = t0;
        box.style.setProperty('--app-skel-after', Q.skeletonAfter - (Date.now() - t0) + 'ms');
        if (!calm) box.style.setProperty('--app-skel-pulse', Q.skeletonPulse + 'ms');
      }
      return box;
    };
    // What a skeleton gave its place to: it fades in once.
    app.loaded = function (node, name) {
      if (drawn.was['load:' + name] === true && !calm)
        mounted(node, function () {
          if (node.animate) node.animate([{ opacity: 0 }, {}], { duration: motion ? motion.duration.base : 220 });
        });
      return node;
    };
    // An empty state's picture: the section's icon, large. It floats twice when it appears, then rests; a drawing in
    // the middle of it goes on from where it was.
    app.emptyIcon = function (ic, name) {
      var pic = el('span', 'app-empty-icon');
      pic.setAttribute('aria-hidden', 'true');
      var g = iconOf(ic);
      if (g) pic.appendChild(g);
      var t0 = drawn.was['float:' + name];
      if (t0 === undefined) t0 = Date.now();
      drawn.now['float:' + name] = t0;
      if (!calm && Q)
        mounted(pic, function () {
          var gone = Date.now() - t0;
          if (!pic.animate || gone >= Q.emptyCycle * 2) return;
          var a = pic.animate(
            [{ translate: '0 0' }, { translate: '0 -' + Q.emptyDrift + 'px' }, { translate: '0 0' }],
            {
              duration: Q.emptyCycle,
              iterations: 2,
              easing: 'ease-in-out'
            }
          );
          a.currentTime = gone;
        });
      return pic;
    };
    // A chart or a ring that draws itself the first time it is seen (scrolled into view), once for this state:
    // frame(part) puts it at a part of itself, 0 to 1. It is whole until then, for a drawing without motion.
    app.draw = function (node, name, frame) {
      frame(1);
      if (!ctx.live || calm || !Q || !LOADS || typeof root.IntersectionObserver !== 'function') return node;
      var seen = LOADS.get(st);
      if (!seen) LOADS.set(st, (seen = {}));
      var id = 'draw:' + name;
      if (seen[id]) return node;
      mounted(node, function () {
        frame(0);
        var eye = new root.IntersectionObserver(
          function (hits) {
            if (!node.isConnected) return eye.disconnect();
            if (
              !hits.some(function (h) {
                return h.isIntersecting;
              })
            )
              return;
            eye.disconnect();
            seen[id] = true;
            var t0 = root.performance.now();
            (function step() {
              var k = Math.min(1, (root.performance.now() - t0) / Q.draw);
              frame(1 - Math.pow(1 - k, 3));
              if (k < 1 && node.isConnected) root.requestAnimationFrame(step);
            })();
            setTimeout(function () {
              frame(1);
            }, Q.draw + 400);
          },
          { threshold: 0.6 }
        );
        eye.observe(node);
      });
      return node;
    };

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
      // Just changed: it is drawn as it was for an instant, so its thumb slides across (its own transition).
      var was = before('switch:' + k, !!on);
      if (was !== undefined && was !== !!on && !calm)
        mounted(b, function () {
          b.classList.add('app-switch--was');
          b.setAttribute('aria-checked', String(!on));
          void b.offsetWidth;
          root.getComputedStyle(b, '::after').translate;
          b.classList.remove('app-switch--was');
          b.setAttribute('aria-checked', String(!!on));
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
      if (o.ongoing) n.setAttribute('data-ongoing', 'true');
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
      if (typeof o.progress === 'number') {
        var pb = el('span', 'app-note-progress');
        var pct = Math.round(Math.max(0, Math.min(1, o.progress)) * 100);
        pb.setAttribute('role', 'progressbar');
        pb.setAttribute('aria-valuemin', '0');
        pb.setAttribute('aria-valuemax', '100');
        pb.setAttribute('aria-valuenow', String(pct));
        if (o.title) pb.setAttribute('aria-label', o.title);
        var pf = el('span');
        pf.style.inlineSize = pct + '%';
        pb.appendChild(pf);
        n.appendChild(pb);
      }
      if ((style === 'rich' || o.ongoing) && o.actions && o.actions.length) {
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

    /* A live activity: an order or a workout followed as it happens. On an iPhone it lives in the Dynamic Island (the
       pill shows a glyph and the time left; a press opens it into a card with the status and the steps), on Android it
       is an ongoing notification (its icon in the status bar; the shade shows it with a progress bar and its keys).
       o: { title, status, eta, short, progress (0..1), steps: [label], step, glyph, open, onToggle(open),
       actions: [{ label, run, k }], name, k } → { island, shade, open } for app.frame({ live }) */
    app.liveActivity = function (o) {
      o = o || {};
      var name = o.name || ctx.brand || '';
      var k = o.k || 'live';
      var steps = o.steps || [];
      var at = Math.max(0, Math.min(steps.length - 1, o.step || 0));
      var progress = typeof o.progress === 'number' ? o.progress : steps.length > 1 ? at / (steps.length - 1) : 0;
      var label = fill(F.live.label, { app: name, status: o.status || '' });
      var lead = el('span', 'app-live-dot');
      lead.appendChild(app.glyph(o.glyph || 'timer'));
      var trail = el('span', 'app-live-short', o.short || o.eta || '');
      var card = el('span', 'app-live');
      var head = el('span', 'app-live-head');
      head.appendChild(app.appIcon({ size: 34, name: name }));
      var words = el('span', 'app-live-words');
      words.appendChild(el('span', 'app-live-name', name));
      words.appendChild(el('span', 'app-live-title', o.title || ''));
      head.appendChild(words);
      if (o.eta) head.appendChild(el('span', 'app-live-eta', o.eta));
      card.appendChild(head);
      if (o.status) card.appendChild(el('span', 'app-live-status', o.status));
      if (steps.length) {
        var bar = el('span', 'app-live-bar');
        steps.forEach(function (x, i) {
          var seg = el('span');
          if (i <= at) seg.setAttribute('data-on', 'true');
          bar.appendChild(seg);
        });
        card.appendChild(bar);
        var names = el('span', 'app-live-steps');
        steps.forEach(function (x, i) {
          var w = el('span', null, x);
          if (i === at) w.setAttribute('data-now', 'true');
          names.appendChild(w);
        });
        card.appendChild(names);
      }
      var note = app.notification({
        title: o.title,
        body: o.status,
        time: o.eta,
        ongoing: true,
        progress: progress,
        actions: o.actions,
        name: name,
        style: 'standard'
      });
      var icon = app.glyph(o.glyph || 'timer');
      return {
        open: !!o.open,
        island: { lead: lead, trail: trail, body: card, open: !!o.open, label: label, k: k, onToggle: o.onToggle },
        shade: { icon: icon, notes: [note], open: !!o.open, label: F.live.shade, k: k, onToggle: o.onToggle }
      };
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

    /* ---- the app's core screens (part B: the app flows element) ---- */

    // A neutral glyph from the installed Lucide pack (PACK): face, fingerprint, offline, star...
    app.glyph = function (name, cls) {
      var span = el('span', 'app-glyph' + (cls ? ' ' + cls : ''));
      span.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      (PACK[name] || PACK.done).forEach(function (s) {
        var n = document.createElementNS(SVG_NS, s[0]);
        Object.keys(s[1]).forEach(function (a) {
          n.setAttribute(a, s[1][a]);
        });
        svg.appendChild(n);
      });
      span.appendChild(svg);
      return span;
    };
    // The method a sign-in shows first: face or fingerprint as chosen, or for both the platform's usual one (an
    // iPhone's face, an Android phone's fingerprint); other() is the second one, only for both.
    app.bioMethod = function () {
      if (flows.biometric === 'face' || flows.biometric === 'fingerprint') return flows.biometric;
      return P === 'android' ? 'fingerprint' : 'face';
    };
    app.bioOther = function () {
      if (flows.biometric !== 'both') return null;
      return app.bioMethod() === 'face' ? 'fingerprint' : 'face';
    };
    // The store, named in words only (never a logo): the App Store on an iPhone, Google Play on Android.
    app.storeName = function () {
      return P === 'android' ? F.playStore : F.appStore;
    };
    // The main key of a flow: the caller's own (the identity's button, o.button(label, k, run)), else the kit's.
    function mainKey(o, label, k, run) {
      if (typeof o.button === 'function') {
        var b = o.button(label, k, run);
        if (b) return b;
      }
      return app.button(label, { kind: 'filled', wide: true, k: k, run: run });
    }
    function flowBox(cls, o) {
      var box = el('div', 'app-flow ' + cls);
      box.setAttribute('data-platform', P);
      if (o && o.k) box.setAttribute('data-k-flow', o.k);
      return box;
    }
    function art(name, cls) {
      var a = el('span', 'app-flow-art' + (cls ? ' ' + cls : ''));
      a.appendChild(typeof name === 'object' && name ? name : app.glyph(name || 'sparkles'));
      return a;
    }
    function skipKey(o, k) {
      var s = button('app-flow-skip', F.skip, k);
      s.addEventListener('click', function () {
        if (typeof o.onSkip === 'function') o.onSkip();
      });
      return s;
    }

    /* The welcome pages (flows.welcome, or o.style): swipe (pages with dots and a skip key; a drag or the arrow keys
       turn them), single (one page) or video (a poster with a play key: no file plays, a bar shows the time).
       o: { pages: [{ title, body, art }], page, onPage(i), onDone(), onSkip(), playing, onPlay(on), poster: { title,
       length }, secondary: { label, run }, button(label, k, run), k } → .app-flow.app-welcome */
    app.welcome = function (o) {
      o = o || {};
      var style = o.style || flows.welcome;
      var k = o.k || 'welcome';
      var pages = o.pages || [];
      var box = flowBox('app-welcome', o);
      box.setAttribute('data-welcome', style);
      var top = el('div', 'app-flow-top');
      if (style !== 'single') top.appendChild(skipKey(o, k + '-skip'));
      box.appendChild(top);
      var at = style === 'swipe' ? Math.max(0, Math.min(pages.length - 1, o.page || 0)) : 0;
      var page = pages[at] || {};
      var stage = el('div', 'app-welcome-stage');
      if (style === 'video') {
        var poster = el('div', 'app-welcome-poster');
        poster.setAttribute('data-playing', String(!!o.playing));
        poster.appendChild(art(page.art || 'play', 'app-welcome-poster-art'));
        var play = button('app-welcome-play', null, k + '-play');
        play.setAttribute('aria-label', o.playing ? F.pause : F.play);
        play.setAttribute('aria-pressed', String(!!o.playing));
        play.appendChild(app.glyph(o.playing ? 'pause' : 'play'));
        play.addEventListener('click', function () {
          if (typeof o.onPlay === 'function') o.onPlay(!o.playing);
        });
        poster.appendChild(play);
        var time = el('span', 'app-welcome-time');
        var bar = el('span', 'app-welcome-bar');
        bar.appendChild(el('span'));
        time.appendChild(bar);
        var p = o.poster || {};
        time.appendChild(el('span', 'app-welcome-length', p.length || ''));
        poster.appendChild(time);
        if (p.title) poster.appendChild(el('span', 'app-welcome-caption', p.title));
        // No file: a still poster that says what the clip would show.
        poster.setAttribute('role', 'group');
        poster.setAttribute('aria-label', F.video + (p.title ? ': ' + p.title : ''));
        stage.appendChild(poster);
      } else stage.appendChild(art(page.art, 'app-welcome-art'));
      var words = el('div', 'app-welcome-words');
      var h = el('h1', null, page.title || '');
      h.id = 'app-' + k + '-title';
      words.appendChild(h);
      if (page.body) words.appendChild(el('p', null, page.body));
      stage.appendChild(words);
      box.appendChild(stage);
      box.setAttribute('role', 'group');
      box.setAttribute('aria-labelledby', h.id);
      var foot = el('div', 'app-flow-foot');
      if (style === 'swipe' && pages.length > 1) {
        box.setAttribute('aria-roledescription', F.pagesKind);
        var dots = el('div', 'app-welcome-dots');
        pages.forEach(function (pg, i) {
          var d = button('app-welcome-dot', null, k + '-dot-' + i);
          d.setAttribute(
            'aria-label',
            fill(F.page, { n: ctx.num ? ctx.num(i + 1) : i + 1, total: ctx.num ? ctx.num(pages.length) : pages.length })
          );
          if (i === at) d.setAttribute('aria-current', 'step');
          d.addEventListener('click', function () {
            turn(i);
          });
          dots.appendChild(d);
        });
        foot.appendChild(dots);
        stage.tabIndex = 0;
        stage.setAttribute('data-k', k + '-pages');
        stage.setAttribute(
          'aria-label',
          fill(F.page, { n: ctx.num ? ctx.num(at + 1) : at + 1, total: ctx.num ? ctx.num(pages.length) : pages.length })
        );
        stage.addEventListener('keydown', function (e) {
          var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
          var bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
          if (e.key === fwd && at < pages.length - 1) {
            e.preventDefault();
            turn(at + 1);
          } else if (e.key === bwd && at > 0) {
            e.preventDefault();
            turn(at - 1);
          }
        });
        dragPages(stage, at, pages.length, turn);
      }
      var last = style !== 'swipe' || at >= pages.length - 1;
      foot.appendChild(
        mainKey(o, last ? o.start || F.start : F.next, k + '-next', function () {
          if (last) {
            app.haptic('success', k + '-next');
            if (typeof o.onDone === 'function') o.onDone();
          } else turn(at + 1);
        })
      );
      if (o.secondary)
        foot.appendChild(app.button(o.secondary.label, { kind: 'text', k: k + '-secondary', run: o.secondary.run }));
      box.appendChild(foot);
      function turn(i) {
        if (i === at || i < 0 || i >= pages.length) return;
        app.haptic('selection', k + '-pages');
        if (typeof o.onPage === 'function') o.onPage(i);
      }
      return box;
    };
    // Dragging the welcome pages sideways turns them (toward the start: the next page).
    function dragPages(stage, at, count, turn) {
      var x0 = null;
      var dx = 0;
      stage.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button')) return;
        x0 = e.clientX;
        dx = 0;
        if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
      });
      stage.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        dx = e.clientX - x0;
        if (Math.abs(dx) > 6) stage.style.translate = dx * 0.4 + 'px 0';
      });
      function end() {
        if (x0 === null) return;
        x0 = null;
        stage.style.translate = '';
        if (Math.abs(dx) > 50) {
          dragAt = Date.now();
          var next = (rtl ? dx > 0 : dx < 0) ? at + 1 : at - 1;
          if (next >= 0 && next < count) turn(next);
        }
      }
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);
    }

    /* The card that explains a permission before the system asks (flows.permissions pre-prompt).
       o: { glyph, title, body, points: [text], allow, later, onAllow(), onLater(), button, k } → .app-flow */
    app.prePrompt = function (o) {
      o = o || {};
      var k = o.k || 'pre';
      var box = flowBox('app-preprompt', o);
      box.setAttribute('role', 'group');
      var stage = el('div', 'app-welcome-stage');
      stage.appendChild(art(o.glyph || 'pin', 'app-pre-art'));
      var words = el('div', 'app-welcome-words');
      var h = el('h1', null, o.title || '');
      h.id = 'app-' + k + '-title';
      box.setAttribute('aria-labelledby', h.id);
      words.appendChild(h);
      if (o.body) words.appendChild(el('p', null, o.body));
      stage.appendChild(words);
      if (o.points && o.points.length) {
        var ul = el('ul', 'app-pre-points');
        o.points.forEach(function (x) {
          var li = el('li');
          li.appendChild(app.glyph('done'));
          li.appendChild(el('span', null, x));
          ul.appendChild(li);
        });
        stage.appendChild(ul);
      }
      box.appendChild(stage);
      var foot = el('div', 'app-flow-foot');
      foot.appendChild(mainKey(o, o.allow || F.continue, k + '-allow', o.onAllow));
      foot.appendChild(app.button(o.later || F.notNow, { kind: 'text', k: k + '-later', run: o.onLater }));
      box.appendChild(foot);
      return box;
    };

    /* The system's permission dialog, drawn true to the platform's shape (no OS logo): kind 'location' |
       'notifications'. o: { app, reason, onAnswer(answer), k }; answers: location once | while | deny, notifications
       allow | deny. → an .app-overlay node (app.alert) */
    app.systemAsk = function (kind, o) {
      o = o || {};
      var name = o.app || ctx.brand || '';
      var S = F.system[kind] || F.system.location;
      var droid = P === 'android';
      var words = droid ? S.android : S.ios;
      var ids =
        kind === 'notifications'
          ? droid
            ? ['allow', 'deny']
            : ['deny', 'allow']
          : droid
            ? ['while', 'once', 'deny']
            : ['once', 'while', 'deny'];
      var actions = ids.map(function (id, i) {
        return {
          label: words.keys[i],
          tone: id === 'deny' ? 'cancel' : 'default',
          k: (o.k || 'sys') + '-' + id,
          run: function () {
            if (typeof o.onAnswer === 'function') o.onAnswer(id);
          }
        };
      });
      var body = kind === 'location' ? o.reason || '' : droid ? '' : words.body;
      return app.alert(fill(words.title, { app: name }), body, actions, {
        k: o.k || 'sys',
        stack: ids.length > 2 || droid,
        icon: droid ? app.glyph(kind === 'notifications' ? 'bell' : 'pin') : null,
        system: true,
        onClose: function () {
          if (typeof o.onAnswer === 'function') o.onAnswer('deny');
        }
      });
    };

    /* The sign-in screen with the biometric key (flows.biometric) and its fallback, always there.
       o: { name, greeting, onStart(method), onFallback(), button, k } → .app-flow */
    app.bioSignIn = function (o) {
      o = o || {};
      var k = o.k || 'bio';
      var m = app.bioMethod();
      var other = app.bioOther();
      var box = flowBox('app-signin', o);
      box.setAttribute('role', 'group');
      var stage = el('div', 'app-welcome-stage');
      stage.appendChild(app.appIcon({ size: 84, name: o.name }));
      var words = el('div', 'app-welcome-words');
      var h = el('h1', null, o.greeting || '');
      h.id = 'app-' + k + '-title';
      box.setAttribute('aria-labelledby', h.id);
      words.appendChild(h);
      words.appendChild(el('p', null, fill(F.bio.lead, { method: F.bio[m] })));
      stage.appendChild(words);
      var big = button('app-bio-key', null, k + '-start');
      big.setAttribute('aria-label', fill(F.bio.with, { method: F.bio[m] }));
      big.appendChild(app.glyph(m));
      big.addEventListener('click', function () {
        if (typeof o.onStart === 'function') o.onStart(m);
      });
      stage.appendChild(big);
      box.appendChild(stage);
      var foot = el('div', 'app-flow-foot');
      foot.appendChild(
        mainKey(o, fill(F.bio.with, { method: F.bio[m] }), k + '-main', function () {
          if (typeof o.onStart === 'function') o.onStart(m);
        })
      );
      if (other)
        foot.appendChild(
          app.button(fill(F.bio.instead, { method: F.bio[other] }), {
            kind: 'tonal',
            wide: true,
            k: k + '-other',
            run: function () {
              if (typeof o.onStart === 'function') o.onStart(other);
            }
          })
        );
      foot.appendChild(app.button(F.bio.passcode, { kind: 'text', k: k + '-fallback', run: o.onFallback }));
      box.appendChild(foot);
      return box;
    };

    /* The system's biometric check over the app: on an iPhone a small panel in the middle with the face (or finger)
       glyph; on Android (and the unified look) the bottom sheet with the app's name, the glyph, a passcode key and
       cancel. o: { method, phase: 'scan' | 'ok' | 'fail', name, onCancel(), onFallback(), onTouch(), k }
       → an .app-overlay node */
    app.biometric = function (o) {
      o = o || {};
      var k = o.k || 'bio-sys';
      var m = o.method || app.bioMethod();
      var phase = o.phase || 'scan';
      var wrap = el('div', 'app-overlay');
      var state = phase === 'ok' ? F.bio.ok : phase === 'fail' ? F.bio.fail : F.bio.scan;
      if (!md) {
        var hud = el('div', 'app-bio-hud');
        hud.setAttribute('data-phase', phase);
        hud.setAttribute('role', 'status');
        hud.appendChild(app.glyph(phase === 'ok' ? 'done' : m));
        hud.appendChild(el('span', 'app-bio-state', state));
        wrap.appendChild(hud);
        return wrap;
      }
      var scrim = el('div', 'md-scrim');
      scrim.setAttribute('aria-hidden', 'true');
      wrap.appendChild(scrim);
      var box = el('div', 'md-sheet app-sheet app-bio-sheet');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', k + '-title');
      box.setAttribute('data-phase', phase);
      var head = el('div', 'app-bio-head');
      head.appendChild(app.appIcon({ size: 36, name: o.name }));
      var h = el('h2', null, fill(F.bio.title, { app: o.name || ctx.brand || '' }));
      h.id = k + '-title';
      head.appendChild(h);
      box.appendChild(head);
      box.appendChild(el('p', 'app-bio-sub', m === 'face' ? F.bio.look : F.bio.touch));
      var sensor = button('app-bio-sensor', null, k + '-sensor');
      sensor.setAttribute('aria-label', m === 'face' ? F.bio.look : F.bio.touch);
      sensor.appendChild(app.glyph(phase === 'ok' ? 'done' : m));
      sensor.addEventListener('click', function () {
        if (typeof o.onTouch === 'function') o.onTouch();
      });
      box.appendChild(sensor);
      var live = el('p', 'app-bio-state', state);
      live.setAttribute('role', 'status');
      box.appendChild(live);
      var row = el('div', 'md-dialog-actions app-bio-actions');
      var fb = button('md-text-btn', F.bio.passcode, k + '-fallback');
      fb.addEventListener('click', function () {
        if (typeof o.onFallback === 'function') o.onFallback();
      });
      row.appendChild(fb);
      var cancel = button('md-text-btn', F.cancel, k + '-cancel');
      cancel.setAttribute('data-tone', 'cancel');
      cancel.addEventListener('click', function () {
        if (typeof o.onCancel === 'function') o.onCancel();
      });
      row.appendChild(cancel);
      box.appendChild(row);
      trap(box);
      wrap.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        if (typeof o.onCancel === 'function') o.onCancel();
      });
      wrap.appendChild(box);
      focusFirst(box, '[data-k="' + k + '-sensor"]');
      return wrap;
    };

    /* The passcode pad (the biometric's fallback). o: { value, length, title, error, onDigit(d), onErase(),
       onCancel(), k } → .app-flow */
    app.passcode = function (o) {
      o = o || {};
      var k = o.k || 'pass';
      var n = o.length || 6;
      var v = String(o.value || '');
      var box = flowBox('app-passcode', o);
      box.setAttribute('role', 'group');
      var h = el('h1', null, o.title || F.bio.enter);
      h.id = 'app-' + k + '-title';
      box.setAttribute('aria-labelledby', h.id);
      box.appendChild(h);
      var dots = el('div', 'app-pass-dots');
      dots.setAttribute('role', 'img');
      dots.setAttribute(
        'aria-label',
        fill(F.bio.typed, { n: ctx.num ? ctx.num(v.length) : v.length, total: ctx.num ? ctx.num(n) : n })
      );
      for (var i = 0; i < n; i++) {
        var d = el('span', 'app-pass-dot');
        if (i < v.length) d.setAttribute('data-on', 'true');
        dots.appendChild(d);
      }
      box.appendChild(dots);
      var err = el('p', 'app-pass-error', o.error || '');
      err.setAttribute('role', 'alert');
      box.appendChild(err);
      var pad = el('div', 'app-pass-pad');
      pad.setAttribute('dir', 'ltr');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'erase'].forEach(function (x) {
        if (!x) {
          pad.appendChild(el('span'));
          return;
        }
        var b = button('app-pass-key', null, k + '-' + x);
        if (x === 'erase') {
          b.setAttribute('aria-label', F.bio.erase);
          b.appendChild(app.glyph('erase'));
          b.addEventListener('click', function () {
            if (typeof o.onErase === 'function') o.onErase();
          });
        } else {
          b.textContent = ctx.num ? ctx.num(Number(x)) : x;
          b.addEventListener('click', function () {
            if (v.length < n && typeof o.onDigit === 'function') o.onDigit(x);
          });
        }
        pad.appendChild(b);
      });
      box.appendChild(pad);
      box.appendChild(app.button(F.cancel, { kind: 'text', k: k + '-cancel', run: o.onCancel }));
      // Digits typed on a keyboard count too.
      box.addEventListener('keydown', function (e) {
        if (/^[0-9]$/.test(e.key) && v.length < n && typeof o.onDigit === 'function') {
          e.preventDefault();
          o.onDigit(e.key);
        } else if (e.key === 'Backspace' && typeof o.onErase === 'function') {
          e.preventDefault();
          o.onErase();
        }
      });
      return box;
    };

    /* The paywall (flows.paywall, or o.style): plans (a choice of periods), compare (free and paid, feature by
       feature) or single (one offer). Always the price and the period, how to cancel, restore purchases and the terms.
       o: { title, sub, name, plans: [{ id, name, price (node or text), period: 'month' | 'year', note, badge }],
       features: [{ label, free, paid }], chosen, onChoose(id), onBuy(plan), onRestore(), onClose(), onTerms(),
       cta, button, k } → .app-flow.app-paywall */
    app.paywall = function (o) {
      o = o || {};
      var style = o.style || flows.paywall;
      var k = o.k || 'paywall';
      var plans = o.plans || [];
      var chosen = plans.filter(function (p) {
        return p.id === o.chosen;
      })[0];
      if (style === 'single' || !chosen) chosen = style === 'single' ? plans[plans.length - 1] || {} : plans[0] || {};
      var box = flowBox('app-paywall', o);
      box.setAttribute('data-paywall', style);
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      var top = el('div', 'app-flow-top');
      var close = round(F.close, iconOf('close'), k + '-close', o.onClose);
      top.appendChild(close);
      box.appendChild(top);
      var body = el('div', 'app-paywall-body');
      body.setAttribute('data-scroll', k + '-body');
      body.appendChild(art('crown', 'app-paywall-art'));
      var h = el('h1', null, o.title || '');
      h.id = 'app-' + k + '-title';
      box.setAttribute('aria-labelledby', h.id);
      body.appendChild(h);
      if (o.sub) body.appendChild(el('p', 'app-paywall-sub', o.sub));
      var feats = o.features || [];
      if (style === 'compare') {
        var table = el('table', 'app-compare');
        var cap = el('caption', 'hw-sr', o.title || '');
        table.appendChild(cap);
        var thead = el('thead');
        var tr = el('tr');
        [F.pay.feature, F.pay.free, o.name || ''].forEach(function (x, i) {
          var th = el('th', null, x);
          th.setAttribute('scope', 'col');
          if (i === 2) th.setAttribute('data-paid', 'true');
          tr.appendChild(th);
        });
        thead.appendChild(tr);
        table.appendChild(thead);
        var tb = el('tbody');
        feats.forEach(function (f) {
          var r = el('tr');
          var th = el('th', null, f.label);
          th.setAttribute('scope', 'row');
          r.appendChild(th);
          [f.free, f.paid].forEach(function (yes, i) {
            var td = el('td');
            if (i === 1) td.setAttribute('data-paid', 'true');
            var mark = yes ? app.glyph('done') : glyph('minus');
            mark.classList.add(yes ? 'app-yes' : 'app-no');
            td.appendChild(mark);
            td.appendChild(el('span', 'hw-sr', yes ? F.pay.yes : F.pay.no));
            r.appendChild(td);
          });
          tb.appendChild(r);
        });
        table.appendChild(tb);
        body.appendChild(table);
      } else if (feats.length) {
        var ul = el('ul', 'app-pre-points app-paywall-feats');
        feats.forEach(function (f) {
          if (!f.paid) return;
          var li = el('li');
          li.appendChild(app.glyph('done'));
          li.appendChild(el('span', null, f.label));
          ul.appendChild(li);
        });
        body.appendChild(ul);
      }
      if (style === 'plans' || style === 'compare') {
        var group = el('div', 'app-plans');
        group.setAttribute('role', 'radiogroup');
        group.setAttribute('aria-label', F.pay.choose);
        plans.forEach(function (p, i) {
          var b = button('app-plan', null, k + '-plan-' + p.id);
          b.setAttribute('role', 'radio');
          var on = p.id === chosen.id;
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
          var mark = el('span', 'app-plan-mark');
          mark.setAttribute('aria-hidden', 'true');
          b.appendChild(mark);
          var w = el('span', 'app-plan-words');
          w.appendChild(el('strong', null, p.name));
          if (p.note) w.appendChild(el('span', 'app-plan-note', p.note));
          b.appendChild(w);
          b.appendChild(priceLine(p, 'app-plan-price'));
          if (p.badge) b.appendChild(el('span', 'app-plan-badge', p.badge));
          b.addEventListener('click', function () {
            app.haptic('selection', k + '-plan-' + p.id);
            if (typeof o.onChoose === 'function') o.onChoose(p.id);
          });
          b.addEventListener(
            'keydown',
            radioKeys(plans, i, function (to) {
              focusLater(group, k + '-plan-' + plans[to].id);
              if (typeof o.onChoose === 'function') o.onChoose(plans[to].id);
            })
          );
          group.appendChild(b);
        });
        body.appendChild(group);
      } else {
        var offer = el('div', 'app-offer');
        offer.appendChild(el('strong', 'app-offer-name', chosen.name || ''));
        offer.appendChild(priceLine(chosen, 'app-offer-price'));
        if (chosen.note) offer.appendChild(el('span', 'app-plan-note', chosen.note));
        body.appendChild(offer);
      }
      box.appendChild(body);
      var foot = el('div', 'app-flow-foot app-paywall-foot');
      foot.appendChild(
        mainKey(o, o.cta || F.pay.subscribe, k + '-buy', function () {
          app.haptic('success', k + '-buy');
          if (typeof o.onBuy === 'function') o.onBuy(chosen);
        })
      );
      // How to cancel, where: the platform's store, in words.
      foot.appendChild(el('p', 'app-paywall-cancel', fill(F.pay.cancel, { store: app.storeName() })));
      var links = el('div', 'app-paywall-links');
      var restore = button('app-link', F.pay.restore, k + '-restore');
      restore.addEventListener('click', function () {
        if (typeof o.onRestore === 'function') o.onRestore();
      });
      links.appendChild(restore);
      var terms = button('app-link', F.pay.terms, k + '-terms');
      terms.addEventListener('click', function () {
        if (typeof o.onTerms === 'function') o.onTerms();
      });
      links.appendChild(terms);
      foot.appendChild(links);
      box.appendChild(foot);
      trap(box);
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        if (typeof o.onClose === 'function') o.onClose();
      });
      return box;
    };
    // A plan's price and its period («٢٩ ر.س شهريًا»): the caller's node or text, then the period's word.
    function priceLine(p, cls) {
      var s = el('span', cls);
      if (p.price && typeof p.price === 'object') s.appendChild(p.price);
      else if (p.price != null) s.appendChild(document.createTextNode(String(p.price)));
      if (p.period) s.appendChild(el('span', 'app-period', ' ' + (F.pay[p.period] || p.period)));
      return s;
    }

    /* The in-app rating prompt (flows.rating, or o.style): stars or thumbs. A good answer leads to the store's own
       prompt (named in words, «Rate us in the store»); a poor one asks what to improve, in the app.
       o: { stage: 'ask' | 'store' | 'feedback' | 'thanks', value, title, text, onRate(v), onSubmit() (stars: the send
       key once a star is chosen), onStore(), onLater(), textValue, onText(t), onSend(), k } → an .app-overlay node */
    app.ratePrompt = function (o) {
      o = o || {};
      var style = o.style || flows.rating;
      var k = o.k || 'rate';
      var stage = o.stage || 'ask';
      var wrap = el('div', 'app-overlay');
      var scrim = el('div', md ? 'md-scrim' : 'ios-dim');
      scrim.setAttribute('aria-hidden', 'true');
      wrap.appendChild(scrim);
      var box = el('div', (md ? 'md-dialog' : 'ios-alert') + ' app-alert app-rate');
      box.setAttribute('data-rating', style);
      box.setAttribute('data-stage', stage);
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', k + '-title');
      box.appendChild(app.appIcon({ size: 52 }));
      var title =
        stage === 'store'
          ? F.rate.storeTitle
          : stage === 'feedback'
            ? F.rate.feedback
            : stage === 'thanks'
              ? F.rate.thanks
              : o.title || '';
      var h = el('h2', null, title);
      h.id = k + '-title';
      box.appendChild(h);
      var v = o.value || 0;
      if (stage === 'ask') {
        if (o.text) box.appendChild(el('p', null, o.text));
        if (style === 'stars') {
          var stars = el('div', 'app-stars');
          stars.setAttribute('role', 'radiogroup');
          stars.setAttribute('aria-label', title);
          [1, 2, 3, 4, 5].forEach(function (n, i, all) {
            var s = button('app-star', null, k + '-star-' + n);
            s.setAttribute('role', 'radio');
            s.setAttribute('aria-checked', String(n === v));
            s.setAttribute('aria-label', fill(F.rate.stars, { n: ctx.num ? ctx.num(n) : n }));
            s.tabIndex = n === (v || 1) ? 0 : -1;
            if (n <= v) s.setAttribute('data-on', 'true');
            s.appendChild(app.glyph('star'));
            s.addEventListener('click', function () {
              app.haptic('selection', k + '-star-' + n);
              if (typeof o.onRate === 'function') o.onRate(n);
            });
            s.addEventListener(
              'keydown',
              radioKeys(all, i, function (to) {
                focusLater(stars, k + '-star-' + (to + 1));
                if (typeof o.onRate === 'function') o.onRate(to + 1);
              })
            );
            stars.appendChild(s);
          });
          box.appendChild(stars);
        } else {
          var thumbs = el('div', 'app-thumbs');
          [
            ['up', F.rate.up, 5],
            ['down', F.rate.down, 1]
          ].forEach(function (x) {
            var b = button('app-thumb', null, k + '-' + x[0]);
            b.setAttribute('data-thumb', x[0]);
            b.appendChild(app.glyph(x[0]));
            b.appendChild(el('span', null, x[1]));
            b.addEventListener('click', function () {
              app.haptic('selection', k + '-' + x[0]);
              if (typeof o.onRate === 'function') o.onRate(x[2]);
            });
            thumbs.appendChild(b);
          });
          box.appendChild(thumbs);
        }
      } else if (stage === 'store') {
        box.appendChild(el('p', null, fill(F.rate.storeNote, { store: app.storeName() })));
      } else if (stage === 'feedback') {
        var field = el('textarea', 'app-rate-field');
        field.setAttribute('aria-label', F.rate.feedback);
        field.setAttribute('data-k', k + '-text');
        field.rows = 3;
        field.value = o.textValue || '';
        field.addEventListener('input', function () {
          if (typeof o.onText === 'function') o.onText(field.value);
        });
        box.appendChild(field);
      }
      var row = el('div', (md ? 'md-dialog-actions' : 'ios-alert-actions') + ' app-rate-actions');
      function act(label, tone, kk, run, primary) {
        var b = button(md ? 'md-text-btn' : 'ios-btn' + (primary ? '' : ' app-alert-cancel'), label, kk);
        b.setAttribute('data-tone', tone);
        b.addEventListener('click', function () {
          if (typeof run === 'function') run();
        });
        row.appendChild(b);
      }
      if (stage === 'store') {
        act(F.later, 'cancel', k + '-later', o.onLater);
        act(F.rate.storeKey, 'default', k + '-store', o.onStore, true);
      } else if (stage === 'feedback') {
        act(F.later, 'cancel', k + '-later', o.onLater);
        act(F.rate.send, 'default', k + '-send', o.onSend, true);
      } else if (stage === 'thanks') {
        act(F.ok, 'cancel', k + '-later', o.onLater, true);
      } else {
        act(F.notNow, 'cancel', k + '-later', o.onLater);
        // Stars: a star chooses, the send key answers (thumbs answer at once).
        if (style === 'stars') {
          act(F.rate.send, 'default', k + '-send', o.onSubmit, true);
          if (!v) row.lastChild.disabled = true;
        }
      }
      box.appendChild(row);
      trap(box);
      wrap.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        if (typeof o.onLater === 'function') o.onLater();
      });
      wrap.appendChild(box);
      var prefer = stage === 'store' ? '[data-k="' + k + '-store"]' : stage === 'feedback' ? 'textarea' : null;
      // A new stage takes the focus to its main control, even over the key that led to it.
      if (st.appRateSeen !== k + ':' + stage) {
        keep({ appRateSeen: k + ':' + stage });
        if (prefer)
          Promise.resolve().then(function () {
            var n = box.isConnected ? box.querySelector(prefer) : null;
            if (n) n.focus({ preventScroll: true });
          });
      }
      focusFirst(box, prefer);
      return wrap;
    };

    /* No connection (flows.offline, or o.style): banner (a strip under the bar, over what was saved) or screen (a
       full screen with a retry key). o: { onRetry(), busy, title, body, k } → .app-offline-banner or .app-flow */
    app.offline = function (o) {
      o = o || {};
      var style = o.style || flows.offline;
      var k = o.k || 'offline';
      var retry = function () {
        if (typeof o.onRetry === 'function') o.onRetry();
      };
      if (style === 'banner') {
        var b = el('div', 'app-offline-banner');
        b.setAttribute('role', 'status');
        b.appendChild(app.glyph('offline'));
        b.appendChild(el('span', 'app-offline-words', o.body || F.off.banner));
        var key = button('app-offline-retry', o.busy ? F.off.busy : F.off.retry, k + '-retry');
        key.disabled = !!o.busy;
        key.addEventListener('click', retry);
        b.appendChild(key);
        return b;
      }
      var box = flowBox('app-offline', o);
      box.setAttribute('role', 'group');
      var stage = el('div', 'app-welcome-stage');
      stage.appendChild(art('offline', 'app-offline-art'));
      var words = el('div', 'app-welcome-words');
      var h = el('h1', null, o.title || F.off.title);
      h.id = 'app-' + k + '-title';
      box.setAttribute('aria-labelledby', h.id);
      words.appendChild(h);
      words.appendChild(el('p', null, o.body || F.off.body));
      stage.appendChild(words);
      box.appendChild(stage);
      var foot = el('div', 'app-flow-foot');
      var status = el('p', 'app-flow-status', o.busy ? F.off.busy : '');
      status.setAttribute('role', 'status');
      foot.appendChild(status);
      var r = app.button(F.off.retry, { kind: 'filled', wide: true, k: k + '-retry', icon: null, run: retry });
      r.disabled = !!o.busy;
      foot.appendChild(r);
      box.appendChild(foot);
      return box;
    };

    /* A new version (flows.update, or o.style): soft (a sheet that can wait) or forced (a screen that blocks until
       the update). o: { version, notes: [text], onUpdate(), onLater(), k } → .app-overlay (soft) or .app-flow */
    app.updatePrompt = function (o) {
      o = o || {};
      var style = o.style || flows.update;
      var k = o.k || 'update';
      var ver = fill(F.upd.version, { v: o.version || '' });
      var content = [];
      var lead = el('div', 'app-update-lead');
      lead.appendChild(art('update', 'app-update-art'));
      lead.appendChild(el('span', 'app-update-ver', ver));
      content.push(lead);
      if (o.notes && o.notes.length) {
        var ul = el('ul', 'app-pre-points');
        o.notes.forEach(function (x) {
          var li = el('li');
          li.appendChild(app.glyph('sparkles'));
          li.appendChild(el('span', null, x));
          ul.appendChild(li);
        });
        content.push(ul);
      }
      var note = el('p', 'app-update-note', fill(F.upd.opens, { store: app.storeName() }));
      content.push(note);
      if (style === 'soft') {
        var keys = el('div', 'app-update-keys');
        keys.appendChild(app.button(F.upd.now, { kind: 'filled', wide: true, k: k + '-now', run: o.onUpdate }));
        keys.appendChild(app.button(F.later, { kind: 'text', wide: true, k: k + '-later', run: o.onLater }));
        content.push(keys);
        return app.sheet(content, { title: F.upd.soft, k: k, kind: 'card', onClose: o.onLater });
      }
      var box = flowBox('app-update', o);
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      var stage = el('div', 'app-welcome-stage');
      var words = el('div', 'app-welcome-words');
      var h = el('h1', null, F.upd.forced);
      h.id = 'app-' + k + '-title';
      box.setAttribute('aria-labelledby', h.id);
      words.appendChild(h);
      words.appendChild(el('p', null, F.upd.forcedBody));
      content.forEach(function (n, i) {
        if (i === 0) stage.appendChild(n);
      });
      stage.appendChild(words);
      content.slice(1).forEach(function (n) {
        stage.appendChild(n);
      });
      box.appendChild(stage);
      var foot = el('div', 'app-flow-foot');
      foot.appendChild(app.button(F.upd.now, { kind: 'filled', wide: true, k: k + '-now', run: o.onUpdate }));
      box.appendChild(foot);
      trap(box);
      focusFirst(box, '[data-k="' + k + '-now"]');
      return box;
    };

    // Arrow keys move a radio group's choice (up and down too, for a column of plans), Home and End its ends.
    function radioKeys(keys, i, pickAt) {
      return function (e) {
        var by = {
          ArrowRight: rtl ? -1 : 1,
          ArrowLeft: rtl ? 1 : -1,
          ArrowDown: 1,
          ArrowUp: -1,
          Home: 'first',
          End: 'last'
        }[e.key];
        if (!by) return;
        e.preventDefault();
        var to = by === 'first' ? 0 : by === 'last' ? keys.length - 1 : (i + by + keys.length) % keys.length;
        pickAt(to);
      };
    }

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
    // Material's keys for what a scene draws itself: a destructive key, segments pressed (aria-pressed)
    '.md-btn--danger { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger) !important; }',
    '.md-seg > button[aria-pressed="true"] { background: var(--md-sc); color: var(--md-on-sc); }',
    '.md-seg > button[aria-pressed="true"] .dv-glyph { display: inline-flex; }',
    '.un-screen .md-seg > button[aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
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
    '.app-row:not([data-open="true"]) .app-row-actions { visibility: hidden; }',
    '.app-row-action { display: grid; flex: 1; place-items: center; align-content: center; gap: 2px; padding-inline: 6px; border: 0; background: var(--color-muted-text); color: var(--color-background) !important; font-size: 12px; font-weight: 600; }',
    '.app-row-action[data-tone="danger"] { background: var(--color-danger); }',
    '.app-row-action[data-tone="info"] { background: var(--color-info); }',
    '.app-row-action[data-tone="primary"] { background: var(--color-primary); color: var(--color-on-primary) !important; }',
    '.app-row-action :is(.hw-icon, .dv-glyph, svg) { inline-size: 22px; block-size: 22px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.app-row-main { position: relative; z-index: 1; display: flex; align-items: center; flex: 1; min-inline-size: 0; background: var(--app-row-bg, var(--color-background)); touch-action: pan-y; -webkit-user-select: none; user-select: none; }',
    '.app-row-main > :first-child { flex: 1; min-inline-size: 0; }',
    '.app-row[data-open="true"] .app-row-main { translate: calc(-1 * var(--app-actions-w)) 0; }',
    '.scene[dir="rtl"] .app-row[data-open="true"] .app-row-main { translate: var(--app-actions-w) 0; }',
    '.app-row-more { display: grid; place-items: center; flex: none; inline-size: 44px; block-size: 44px; margin-inline-end: 4px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-muted-text); }',
    '.app-row-more .dv-glyph { inline-size: 22px; block-size: 22px; }',

    // A long press: the row's menu over a light dimming, and the row lifted out of its list to another place
    '[data-holds] { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }',
    '.app-menu-dim { position: absolute; inset: 0; background: rgb(0 0 0 / 0.18); }',
    '.app-menu-row { position: absolute; margin: 0 !important; overflow: hidden; background: var(--app-row-bg, var(--color-background)); box-shadow: var(--shadow-lg); }',
    '.app-menu { position: absolute; inline-size: 250px; padding: 6px; border-radius: 26px; background: color-mix(in srgb, var(--app-menu-base, var(--color-background)) 92%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: 0 16px 48px -8px rgb(0 0 0 / 0.32); }',
    '.scene[data-mode="dark"] { --app-menu-base: var(--color-surface); }',
    '.app-screen .app-menu-item { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 44px; padding: 8px 14px; border: 0; border-radius: 20px; background: none; color: var(--color-on-surface); font-size: 17px; text-align: start; }',
    '.app-menu-item :is(.hw-icon, .dv-glyph, svg) { flex: none; inline-size: 20px; block-size: 20px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.app-screen .app-menu-item:active { background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.app-screen .app-menu-item[data-tone="danger"] { color: var(--color-danger); }',
    '.app-screen .app-menu-item:focus-visible { outline-offset: -3px; }',
    '.md-screen .app-menu { inline-size: 220px; padding: 4px; border-radius: 16px; background: var(--md-s2); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 2px 6px 2px rgb(0 0 0 / 0.15), 0 1px 2px rgb(0 0 0 / 0.3); }',
    '.md-screen .app-menu-item { min-block-size: 48px; border-radius: 12px; font-size: 16px; }',
    '.un-screen .app-menu { border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); box-shadow: var(--shadow-lg); }',
    '.un-screen .app-menu-item { border-radius: var(--radius-md); }',
    '[data-lifting="true"] { overflow: visible !important; }',
    '[data-lifting="true"] > li { position: relative; background: var(--app-row-bg, var(--color-background)); transition: scale 0.18s ease-out, box-shadow 0.18s ease-out; }',
    '[data-lifting="true"] > li[data-lifted] { z-index: 3; }',
    '[data-lifted="true"] { scale: var(--app-lift, 1.03); border-radius: var(--app-corner, 14px); box-shadow: var(--shadow-lg); cursor: grabbing; }',

    // Pull to refresh: the indicator follows the pull, then turns while the page refreshes
    '.app-body { position: relative; }',
    ':is(.app-body, .app-skel) > .hw-sr { inset-block-start: 1px; inset-inline-start: 1px; }',
    '.app-pull { position: absolute; z-index: 2; inset-inline: 0; inset-block-start: calc(var(--app-head) - 8px); display: grid; place-items: center; block-size: 40px; pointer-events: none; opacity: 0; }',
    '.app-spin { inline-size: 26px; block-size: 26px; border-radius: 50%; border: 3px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); border-block-start-color: var(--color-muted-text); }',
    '.md-scroll .app-spin { inline-size: 40px; block-size: 40px; border-width: 9px; border-color: var(--md-s3); border-block-start-color: var(--color-primary); box-shadow: 0 2px 6px rgb(0 0 0 / 0.2); }',
    '.app-body[data-pull="ready"] .app-spin, .app-body[data-pull="busy"] .app-spin { border-block-start-color: var(--color-primary); }',
    '.app-body[data-pull="busy"] .app-spin { animation: app-spin 0.8s linear infinite; }',
    '@keyframes app-spin { to { transform: rotate(1turn); } }',
    // The moments and states (phase 8, batch 4).
    '.app-count { font-variant-numeric: tabular-nums; }',
    '.app-skel { position: relative; display: grid; animation: app-appear 1ms linear var(--app-skel-after, 300ms) backwards; }',
    '.app-skel-row { display: flex; align-items: center; gap: 12px; padding: 12px 16px; animation: app-breath var(--app-skel-pulse, 0s) ease-in-out var(--app-skel-after, 0s) infinite; }',
    '.app-skel-words { display: grid; flex: 1; gap: 8px; min-inline-size: 0; }',
    '.app-skel-bar, .app-skel-pic { display: block; background: color-mix(in srgb, var(--color-muted-text) 18%, transparent); }',
    '.app-skel-bar { block-size: 12px; border-radius: 6px; }',
    '.app-skel-bar:first-child { block-size: 15px; }',
    '.app-skel-pic { flex: none; inline-size: 42px; block-size: 42px; border-radius: 12px; }',
    '.app-skel-pic[data-shape="round"] { border-radius: 50%; }',
    '@keyframes app-appear { from { visibility: hidden; } }',
    '@keyframes app-breath { 50% { opacity: 0.5; } }',
    '.app-empty-icon { display: grid; place-items: center; margin-block-end: 6px; color: var(--color-muted-text); }',
    '.app-empty-icon :is(.hw-icon, .dv-glyph, svg) { inline-size: 40px; block-size: 40px; }',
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
    // Its switch slides in the identity's own spring; the platforms' switches keep their own time.
    '.un-screen .app-switch .md-switch-thumb { transition: inset-inline-start var(--motion-spring-duration, 0.25s) var(--motion-spring, ease-out), background-color 0.2s; }',
    '.app-switch.app-switch--was, .app-switch.app-switch--was::after, .app-switch.app-switch--was .md-switch-thumb { transition: none !important; }',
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
    '.app-note[data-platform="android"] .app-note-action { flex: none; border-radius: 20px; padding-inline: 14px; background: none; color: var(--md-p-text, var(--color-accent-text)); }',
    // The app's core screens (part B): a flow fills the screen (welcome, permission, sign-in, passcode, paywall,
    // offline, forced update); its keys sit at the foot, over the home indicator
    '.app-flow { position: absolute; z-index: 50; inset: 0; display: flex; flex-direction: column; padding: var(--dv-top) 0 calc(var(--dv-bottom) + 10px); overflow: hidden; background: var(--color-background); color: var(--color-on-surface); text-align: center; }',
    '.app-flow-top { display: flex; flex: none; align-items: center; justify-content: flex-end; gap: 8px; min-block-size: 52px; padding-inline: 16px; }',
    '.app-flow-skip { min-block-size: 44px; padding-inline: 16px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font-size: 15px; font-weight: 600; }',
    '.app-welcome-stage { display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: safe center; gap: 20px; min-block-size: 0; padding: 8px 28px 16px; overflow-y: auto; scrollbar-width: none; touch-action: pan-y; transition: translate 0.2s ease-out; }',
    '.app-welcome-stage:focus-visible { outline-offset: -4px; }',
    '.app-flow-art { display: grid; flex: none; place-items: center; inline-size: 148px; block-size: 148px; border-radius: 40px; background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); color: var(--color-accent-text); }',
    '.md-screen .app-flow-art { border-radius: 50%; background: var(--md-pc); color: var(--md-on-pc); }',
    '.un-screen .app-flow-art { border-radius: var(--radius-lg); }',
    '.app-flow-art .app-glyph { inline-size: 64px; block-size: 64px; }',
    '.app-glyph { display: inline-grid; flex: none; place-items: center; inline-size: 24px; block-size: 24px; }',
    '.app-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.app-welcome-words { display: grid; gap: 10px; max-inline-size: 330px; }',
    '.app-welcome-words h1, .app-passcode h1, .app-paywall-body h1 { margin: 0; font-family: var(--font-heading); font-size: 28px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.md-screen .app-welcome-words h1, .md-screen .app-paywall-body h1 { font-weight: 400; }',
    '.un-screen .app-welcome-words h1, .un-screen .app-paywall-body h1 { font-weight: 700; }',
    '.app-welcome-words p { margin: 0; font-size: 16px; color: var(--color-muted-text); }',
    '.md-screen .app-welcome-words p { color: var(--md-on-sv); }',
    '.app-flow-foot { display: grid; flex: none; gap: 10px; padding: 8px 16px 0; }',
    '.app-flow-foot > :is(button, a) { inline-size: 100%; margin-inline: 0; justify-content: center; }',
    '.app-welcome-dots { display: flex; justify-content: center; gap: 2px; }',
    '.app-welcome-dot { display: grid; place-items: center; inline-size: 24px; block-size: 24px; padding: 0; border: 0; background: none; }',
    '.app-welcome-dot::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: 4px; background: color-mix(in srgb, var(--color-on-surface) 28%, transparent); transition: inline-size 0.2s; }',
    '.app-welcome-dot[aria-current="step"]::before { inline-size: 22px; background: var(--color-primary); }',
    // The intro video: a poster (no file), its play key and its time bar
    '.app-welcome-poster { position: relative; display: grid; flex: none; place-items: center; inline-size: 100%; max-inline-size: 320px; aspect-ratio: 4 / 5; max-block-size: 52%; overflow: hidden; border-radius: 28px; color: #fff; background: radial-gradient(80% 60% at 70% 20%, var(--color-primary-400), transparent 65%), linear-gradient(160deg, var(--color-primary-700), var(--color-secondary-900)); }',
    '.app-welcome-poster .app-flow-art { inline-size: 120px; block-size: 120px; background: rgb(255 255 255 / 0.14); color: #fff; }',
    '.app-welcome-poster[data-playing="true"] .app-flow-art { animation: app-breathe 2.4s ease-in-out infinite; }',
    '@keyframes app-breathe { 50% { transform: scale(1.08); } }',
    '.app-welcome-play { position: absolute; display: grid; place-items: center; inline-size: 64px; block-size: 64px; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.92); color: #161616 !important; box-shadow: 0 8px 24px rgb(0 0 0 / 0.3); }',
    '.app-welcome-play .app-glyph { inline-size: 28px; block-size: 28px; }',
    '.app-welcome-poster[data-playing="true"] .app-welcome-play { inset-block-end: 40px; inset-inline-end: 14px; inline-size: 44px; block-size: 44px; }',
    '.app-welcome-poster[data-playing="true"] .app-welcome-play .app-glyph { inline-size: 20px; block-size: 20px; }',
    '.app-welcome-caption { position: absolute; inset-block-start: 12px; inset-inline-start: 12px; padding: 4px 10px; border-radius: 999px; background: rgb(0 0 0 / 0.58); color: #fff; font-size: 13px; font-weight: 600; }',
    '.app-welcome-time { position: absolute; inset-inline: 14px; inset-block-end: 12px; display: flex; align-items: center; gap: 10px; padding: 4px 10px; border-radius: 999px; background: rgb(0 0 0 / 0.58); color: #fff; font-family: var(--font-numerals); font-size: 13px; }',
    '.app-welcome-bar { display: block; flex: 1; block-size: 4px; overflow: hidden; border-radius: 2px; background: rgb(255 255 255 / 0.35); }',
    '.app-welcome-bar > span { display: block; block-size: 100%; inline-size: 0; border-radius: inherit; background: #fff; }',
    '.app-welcome-poster[data-playing="true"] .app-welcome-bar > span { animation: app-play 14s linear forwards; }',
    '@keyframes app-play { to { inline-size: 100%; } }',
    // A permission's card before the system asks, and the points it lists
    '.app-pre-points { display: grid; gap: 10px; inline-size: 100%; max-inline-size: 330px; margin: 0; padding: 0; list-style: none; text-align: start; font-size: 15px; }',
    '.app-pre-points li { display: flex; align-items: flex-start; gap: 10px; }',
    '.app-pre-points .app-glyph { inline-size: 20px; block-size: 20px; margin-block-start: 2px; color: var(--color-accent-text); }',
    '.md-screen .app-pre-points .app-glyph { color: var(--md-p-text); }',
    // The system's dialogs: Material's hero icon, keys stacked when there are three or on Android
    '.app-overlay > .app-alert { max-block-size: calc(100% - 16px); overflow-y: auto; scrollbar-width: none; }',
    '.app-alert-icon { display: grid; justify-items: center; margin-block-end: 16px; color: var(--md-p-text, var(--color-accent-text)); }',
    '.ios-alert-actions[data-stack="true"] { flex-direction: column; }',
    '.ios-alert-actions[data-stack="true"] > * { flex: none; }',
    '.md-dialog[data-system="true"] { text-align: center; }',
    '.md-dialog[data-system="true"] h2 { font-size: 20px; line-height: 28px; }',
    '.md-dialog-actions[data-stack="true"] { flex-direction: column; flex-wrap: nowrap; gap: 4px; }',
    '.md-dialog-actions[data-stack="true"] > * { inline-size: 100%; min-block-size: 48px; justify-content: center; border-radius: 20px; background: var(--md-s4); }',
    // The biometric sign-in: the key, the iPhone's panel in the middle, Android's sheet
    '.app-bio-key { display: grid; flex: none; place-items: center; inline-size: 88px; block-size: 88px; padding: 0; border: 0; border-radius: 28px; background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); }',
    '.md-screen .app-bio-key { border-radius: 50%; background: var(--md-pc); color: var(--md-on-pc); }',
    '.app-bio-key .app-glyph { inline-size: 48px; block-size: 48px; }',
    '.app-bio-hud { position: absolute; z-index: 70; inset-inline: 0; inset-block-start: 50%; translate: 0 -50%; display: grid; place-items: center; align-content: center; gap: 12px; inline-size: 168px; aspect-ratio: 1; margin-inline: auto; border-radius: 34px; background: color-mix(in srgb, var(--color-background) 84%, transparent); -webkit-backdrop-filter: blur(30px); backdrop-filter: blur(30px); box-shadow: 0 20px 50px -12px rgb(0 0 0 / 0.35); color: var(--color-on-surface); animation: dv-pop 0.25s ease-out; }',
    '.app-bio-hud .app-glyph { inline-size: 64px; block-size: 64px; }',
    '.app-bio-state { margin: 0; font-size: 15px; font-weight: 600; }',
    ':is(.app-bio-hud, .app-bio-sheet)[data-phase="scan"] .app-glyph { animation: app-scan 1s ease-in-out infinite; }',
    '@keyframes app-scan { 50% { opacity: 0.45; transform: scale(0.94); } }',
    ':is(.app-bio-hud, .app-bio-sheet)[data-phase="ok"] .app-glyph { color: var(--color-success); animation: dv-pop 0.3s ease-out; }',
    '.app-bio-sheet { align-items: center; gap: 4px; padding: 8px 24px calc(var(--dv-bottom) + 12px); text-align: center; }',
    '.app-bio-head { display: flex; align-items: center; justify-content: center; gap: 12px; margin-block-start: 8px; }',
    '.app-bio-head h2 { margin: 0; font-size: 22px; font-weight: 400; line-height: 28px; }',
    '.app-bio-sub { margin: 4px 0 0; color: var(--md-on-sv); font-size: 14px; }',
    '.app-bio-sensor { display: grid; place-items: center; inline-size: 72px; block-size: 72px; margin-block: 18px 4px; padding: 0; border: 0; border-radius: 50%; background: var(--md-pc); color: var(--md-on-pc); }',
    '.app-bio-sensor .app-glyph { inline-size: 40px; block-size: 40px; }',
    '.app-bio-sheet .app-bio-state { min-block-size: 1.5em; color: var(--md-on-sv); font-size: 14px; font-weight: 500; }',
    '.app-bio-actions { inline-size: 100%; justify-content: space-between; margin-block-start: 8px; }',
    // The passcode pad
    '.app-passcode { align-items: center; justify-content: safe center; overflow-y: auto; gap: 16px; padding-inline: 24px; }',
    '.app-passcode h1 { font-size: 22px; }',
    '.app-pass-dots { display: flex; gap: 14px; }',
    '.app-pass-dot { inline-size: 14px; block-size: 14px; border-radius: 50%; border: 1.5px solid currentColor; }',
    '.app-pass-dot[data-on="true"] { background: currentColor; }',
    '.app-pass-error { min-block-size: 1.4em; margin: 0; color: var(--color-danger); font-size: 14px; }',
    '.app-pass-pad { display: grid; grid-template-columns: repeat(3, 72px); gap: 14px 24px; justify-content: center; }',
    '.app-pass-key { display: grid; place-items: center; inline-size: 72px; block-size: 72px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); font-family: var(--font-numerals); font-size: 28px; }',
    '.md-screen .app-pass-key { background: var(--md-s2); }',
    '.app-pass-key[data-k$="-erase"] { background: none; }',
    // The paywall: its plans (a radio group), the comparison, the single offer, the foot with how to cancel
    '.app-paywall { padding-block-end: calc(var(--dv-bottom) + 6px); }',
    '.app-paywall .app-flow-top { position: absolute; inset-block-start: var(--dv-top); inset-inline: 0; z-index: 2; }',
    '.app-paywall-body { display: flex; flex: 1; flex-direction: column; align-items: center; gap: 14px; min-block-size: 0; padding: 20px 20px 16px; overflow-y: auto; scrollbar-width: none; }',
    '.app-paywall-body .app-flow-art { inline-size: 92px; block-size: 92px; border-radius: 28px; }',
    '.app-paywall-body .app-flow-art .app-glyph { inline-size: 44px; block-size: 44px; }',
    '.app-paywall-body h1 { font-size: 26px; }',
    '.app-paywall-sub { margin: 0; color: var(--color-muted-text); font-size: 15px; }',
    '.app-compare { inline-size: 100%; border-collapse: collapse; font-size: 14px; }',
    '.app-compare th, .app-compare td { padding: 9px 6px; border-block-end: 1px solid var(--color-border); text-align: center; }',
    '.app-compare thead th { font-size: 13px; color: var(--color-muted-text); }',
    '.app-compare tbody th { font-weight: 500; text-align: start; }',
    '.app-compare [data-paid="true"] { background: color-mix(in srgb, var(--color-primary) 8%, transparent); color: var(--color-on-surface); }',
    '.app-compare .app-glyph, .app-compare .dv-glyph { inline-size: 20px; block-size: 20px; }',
    '.app-yes { color: var(--color-accent-text); }',
    '.md-screen .app-yes { color: var(--md-p-text); }',
    '.app-no { color: var(--color-muted-text); }',
    '.app-plans { display: grid; gap: 12px; inline-size: 100%; padding-block-start: 6px; }',
    '.app-plan { position: relative; display: flex; align-items: center; gap: 12px; min-block-size: 64px; padding: 12px 14px; border: 1.5px solid var(--color-border); border-radius: 18px; background: var(--color-background); text-align: start; }',
    '.md-screen .app-plan { border-color: var(--md-outline); border-radius: 16px; }',
    '.un-screen .app-plan { border-radius: var(--radius-md); }',
    '.app-plan[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.app-plan-mark { flex: none; inline-size: 22px; block-size: 22px; border-radius: 50%; border: 2px solid var(--color-control-border); }',
    '.app-plan[aria-checked="true"] .app-plan-mark { border: 7px solid var(--color-primary); }',
    '.app-plan-words { display: grid; flex: 1; min-inline-size: 0; }',
    '.app-plan-note { font-size: 13px; color: var(--color-muted-text); }',
    '.app-plan-price { flex: none; font-size: 15px; font-weight: 700; white-space: nowrap; }',
    '.app-period { font-size: 13px; font-weight: 400; color: var(--color-muted-text); }',
    '.app-plan-badge { position: absolute; inset-block-start: -11px; inset-inline-end: 14px; padding: 1px 10px; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); font-size: 12px; font-weight: 700; }',
    '.app-offer { display: grid; justify-items: center; gap: 4px; inline-size: 100%; padding: 16px; border-radius: 22px; background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.app-offer-name { font-size: 16px; }',
    '.app-offer-price { font-size: 26px; font-weight: 700; }',
    '.app-paywall-foot { padding-block-start: 10px; border-block-start: 1px solid var(--color-border); background: var(--color-background); }',
    '.app-paywall-cancel { margin: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.app-paywall-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }',
    '.app-link { min-block-size: 44px; padding-inline: 10px; border: 0; background: none; color: var(--color-accent-text) !important; font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }',
    '.md-screen .app-link { color: var(--md-p-text) !important; }',
    // The rating prompt: stars or thumbs, the store's key, a few words to improve
    '.app-rate { display: grid; justify-items: center; }',
    '.app-rate .app-icon { margin-block-end: 12px; }',
    '.app-stars { display: flex; justify-content: center; gap: 2px; margin-block: 2px 16px; }',
    '.app-star { display: grid; place-items: center; inline-size: 44px; block-size: 44px; padding: 0; border: 0; background: none; color: var(--color-control-border); }',
    '.app-star .app-glyph { inline-size: 30px; block-size: 30px; }',
    '.app-star[data-on="true"] { color: var(--color-warning); }',
    '.app-star[data-on="true"] svg { fill: currentColor; }',
    '.app-thumbs { display: flex; gap: 10px; inline-size: 100%; margin-block: 2px 16px; }',
    '.app-thumb { display: grid; flex: 1; justify-items: center; gap: 6px; padding: 12px 8px; border: 1px solid var(--color-border); border-radius: 18px; background: none; font-size: 14px; font-weight: 600; }',
    '.app-thumb .app-glyph { inline-size: 28px; block-size: 28px; color: var(--color-accent-text); }',
    '.md-screen .app-thumb .app-glyph { color: var(--md-p-text); }',
    '.app-rate-field { inline-size: 100%; margin-block: 2px 16px; padding: 10px 12px; border: 1px solid var(--color-control-border); border-radius: 14px; background: var(--color-background); color: var(--color-on-surface); font: inherit; font-size: 15px; resize: none; }',
    '.app-rate-actions { inline-size: 100%; }',
    // Offline: the banner under the bar, or the screen
    '.app-offline-banner { position: absolute; z-index: 35; inset-inline: 10px; inset-block-start: calc(var(--app-head) + 4px); display: flex; align-items: center; gap: 10px; padding-block: 6px; padding-inline: 12px 6px; border-radius: 14px; background: var(--color-on-surface); color: var(--color-background); font-size: 14px; box-shadow: 0 6px 18px -6px rgb(0 0 0 / 0.3); }',
    '.md-screen .app-offline-banner { border-radius: 8px; background: var(--md-inv); color: var(--md-on-inv); }',
    '.app-screen:has(> .app-offline-banner) .app-body:not(.app-body--bare) { padding-block-start: calc(var(--app-head) + 56px); }',
    '.md-screen .app-flow ~ .md-snackbar { inset-block-end: calc(var(--dv-bottom) + 96px); }',
    '.app-offline-banner .app-glyph { inline-size: 20px; block-size: 20px; }',
    '.app-offline-words { flex: 1; min-inline-size: 0; }',
    '.app-offline-retry { flex: none; min-block-size: 36px; padding-inline: 12px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-background) 18%, transparent); color: inherit !important; font-size: 13px; font-weight: 600; }',
    '.md-screen .app-offline-retry { background: none; color: var(--md-inv-p) !important; }',
    '.app-offline .app-flow-art { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-muted-text); }',
    '.app-flow-status { min-block-size: 1.4em; margin: 0; font-size: 14px; color: var(--color-muted-text); }',
    // A new version: the lead (glyph and version), the notes, the keys
    '.app-update-lead { display: grid; justify-items: center; gap: 8px; }',
    '.app-update-lead .app-flow-art { inline-size: 96px; block-size: 96px; border-radius: 28px; }',
    '.app-update-lead .app-flow-art .app-glyph { inline-size: 48px; block-size: 48px; }',
    '.app-update-ver { font-family: var(--font-numerals); font-size: 13px; color: var(--color-muted-text); }',
    '.app-update-note { margin: 0; font-size: 13px; color: var(--color-muted-text); text-align: center; }',
    '.app-sheet :is(.app-update-lead, .app-pre-points, .app-update-note) { margin-inline: auto; margin-block-end: 14px; padding-inline: 20px; }',
    '.app-update-keys { display: grid; gap: 8px; padding: 0 16px 12px; }',
    '.app-update-keys > * { inline-size: 100%; margin-inline: 0; justify-content: center; }',
    // A live activity: the island's pill and card (white on the island's black), Android's ongoing notification
    '.app-live-dot { display: inline-grid; place-items: center; inline-size: 22px; block-size: 22px; border-radius: 50%; background: var(--color-primary-300); color: #000; }',
    '.app-live-dot .app-glyph { inline-size: 14px; block-size: 14px; }',
    '.app-live-short { color: var(--color-primary-300); white-space: nowrap; }',
    '.app-live { display: grid; gap: 10px; color: #fff; }',
    '.app-live-head { display: flex; align-items: center; gap: 10px; }',
    '.app-live-words { display: grid; flex: 1; min-inline-size: 0; }',
    '.app-live-name { font-size: 12px; color: rgb(255 255 255 / 0.72); }',
    '.app-live-title { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }',
    '.app-live-eta { flex: none; font-family: var(--font-numerals); font-size: 22px; font-weight: 700; color: var(--color-primary-300); }',
    '.app-live-status { font-size: 14px; color: rgb(255 255 255 / 0.88); }',
    '.app-live-bar { display: flex; gap: 4px; }',
    '.app-live-bar > span { flex: 1; block-size: 6px; border-radius: 3px; background: rgb(255 255 255 / 0.24); }',
    '.app-live-bar > span[data-on="true"] { background: var(--color-primary-300); }',
    '.app-live-steps { display: flex; justify-content: space-between; gap: 6px; font-size: 11px; color: rgb(255 255 255 / 0.72); }',
    '.app-live-steps > [data-now="true"] { color: #fff; font-weight: 600; }',
    '.app-note-progress { display: block; block-size: 6px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.app-note-progress > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.app-note[data-ongoing="true"] .app-note-action { flex: none; }',
    '@media (prefers-reduced-motion: reduce) { .app-welcome-poster .app-flow-art, :is(.app-bio-hud, .app-bio-sheet) .app-glyph { animation: none !important; } .app-welcome-bar > span { animation-duration: 0.01s !important; } }'
  ].join('\n');

  H.appKit = {
    make: make,
    tones: tones,
    iconColors: iconColors,
    css: CSS,
    text: TEXT,
    SHELL_DEFAULT: JSON.parse(JSON.stringify(SHELL_DEFAULT)),
    ICON_DEFAULT: JSON.parse(JSON.stringify(ICON_DEFAULT)),
    FLOWS_DEFAULT: JSON.parse(JSON.stringify(FLOWS_DEFAULT)),
    PACK: Object.keys(PACK),
    GLYPHS: GLYPHS.slice(),
    vibrations: function () {
      return vibrations;
    }
  };
})(typeof self !== 'undefined' ? self : this);
