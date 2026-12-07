/*
 * Preview scene «app-flows»: a coffee loyalty app's core screens, from the first launch to the store's rating (add-ons
 * batch 6, part B, «شاشات التطبيق الأساسية»). Browser: window.Hawiya.scenes['app-flows'].
 *
 * «Habba» (حبّة), built only with the app kit (ctx.app, scenes/app-kit.js): it follows the identity's app shell (iOS,
 * Android or the unified look, its navigation, header, sheets and lists), its app icon (the splash) and its app flows
 * (how each core screen is drawn). It walks through:
 *   welcome      the welcome pages (swipe, one page or a video poster), «I have an account» to the sign-in
 *   permissions  with the pre-prompt flows: a card that explains the location, then the system's own dialog (iOS's alert
 *                or Android's), then the notifications the same way; «Not now» skips the system's dialog. Asked in
 *                context instead (inline), the home screen's branch row and the order's «Tell me when it's ready»
 *                switch ask the system at the moment they are used
 *   sign-in      face or fingerprint (both: the platform's own first), the system's check and its success, or the
 *                passcode pad, always there
 *   the app      Home (the order under way, the stamps card, the nearest branch, «Order your coffee»), Order (the
 *                menu; a drink opens the order sheet: size, «Tell me when it's ready», «Order now»), Rewards (stamps,
 *                perks, the club and its paywall, the widget) and Account (permissions, and the screens to try:
 *                the home screen with the widget, offline, a new version, starting over from the splash, signing out)
 *   live         an order placed is followed live: the Dynamic Island on an iPhone (the pill, opened into its card),
 *                an ongoing notification on Android (its icon in the status bar, the shade); it moves from received
 *                to being made to ready, then «I picked it up» adds a stamp and the rating prompt asks, once, after
 *                that good moment: in the app first, then the store's own prompt named in words
 *   home screen  the phone's home screen with the app icon and the stamps widget; the icon opens the app again
 *   paywall      the club: plans, a comparison or one offer, the price and period, how to cancel, restore purchases
 *   offline      a key in Account turns the connection off: a banner over what was saved, or a full screen; retry
 *                connects again
 *   update       a key in Account: a prompt that can wait, or a screen that blocks until the update
 *
 * visit(state, screen) opens home, menu, item, tracking or rewards for the «Screens» panel (see visit() at the end).
 * The state, start(): the welcome pages, page one; nothing open. step: splash | welcome | permissions | signin | app;
 * page, playing (the video poster); askStep (0 location, 1 notifications), ask (the system dialog on screen), perms
 * { location, notifications } (null not asked yet, later, once, while, allow, deny); bio { method, phase }, pass (the
 * passcode typed, or null); tab 0 Home, 1 Order, 2 Rewards, 3 Account; sheet (the drink being ordered), size, notify;
 * order { item, step, id } (the order under way), live (its island or shade open); stamps, rated, rate, stars, text;
 * home (the phone's home screen), paywall, plan, member; offline, retry; update (soft | forced on screen); toast.
 * Timers run only where the example can be used (ctx.live): the review page draws the first state, still.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'حبّة',
      me: 'سارة',
      tabs: ['الرئيسية', 'اطلب', 'المكافآت', 'حسابي'],
      tabsLabel: 'أقسام التطبيق',
      pages: [
        { title: 'قهوتك بلا انتظار', body: 'اطلب من التطبيق واستلم من الفرع حين يجهز طلبك.' },
        { title: 'اجمع الأختام', body: 'لكل كوب ختم، والعاشر علينا.' },
        { title: 'تابع طلبك لحظة بلحظة', body: 'من أعلى الشاشة أو من الإشعارات، دون أن تفتح التطبيق.' }
      ],
      video: 'جولة في نصف دقيقة',
      have: 'لديّ حساب',
      perm: {
        location: {
          title: 'اسمح بالموقع لنقترح أقرب فرع',
          body: 'نستخدم موقعك فقط حين تفتح التطبيق، لنقترح أقرب فرع ونقدّر وقت وصولك.',
          points: ['أقرب فرع إليك', 'وقت وصول أدق', 'تغيّره متى شئت من الإعدادات'],
          allow: 'اسمح بالموقع',
          reason: 'لنقترح عليك أقرب فرع ونقدّر وقت وصولك.'
        },
        notifications: {
          title: 'نخبرك حين يجهز طلبك',
          body: 'إشعار حين يجهز طلبك، وآخر حين تكسب كوبًا مجانيًا. لا إعلانات.',
          points: ['حين يجهز طلبك', 'حين تكسب كوبًا مجانيًا', 'تُطفئها متى شئت'],
          allow: 'اسمح بالإشعارات'
        }
      },
      hello: 'مرحبًا بعودتك، {name}',
      greeting: 'صباح الخير، {name}',
      signedIn: 'أهلًا {name}، دخلت بأمان',
      refreshed: 'تم التحديث',
      stamps: {
        title: 'بطاقة الأختام',
        count: '{n} من {total}',
        left: 'باقي {n} وتحصل على كوب مجاني',
        free: 'كوبك المجاني جاهز!',
        label: '{n} أختام من {total}'
      },
      branch: {
        title: 'أقرب فرع',
        ask: 'اسمح بالموقع لنقترح فرعًا قريبًا',
        use: 'استخدم موقعي',
        name: 'فرع العليا',
        near: 'على بُعد {n} م',
        denied: 'اختر فرعًا من القائمة'
      },
      cta: 'اطلب قهوتك',
      menu: {
        caption: 'المشروبات',
        items: [
          ['قهوة سعودية', 'بالهيل والزعفران', 12],
          ['لاتيه', 'حليب طازج', 18],
          ['كورتادو', 'جرعتان', 16],
          ['كولد برو', 'منقوع ١٢ ساعة', 21]
        ]
      },
      order: {
        sheet: 'طلبك',
        size: 'الحجم',
        sizes: ['صغير', 'وسط', 'كبير'],
        notify: 'أبلغني حين يجهز',
        notifyOff: 'الإشعارات غير مسموحة، فتابع طلبك من التطبيق',
        place: 'اطلب الآن',
        placed: 'استلمنا طلبك',
        steps: ['استلمناه', 'يُحضَّر', 'جاهز'],
        status: ['استلم الفرع طلبك', 'يُحضَّر الآن', 'جاهز للاستلام'],
        title: 'طلبك: {item}',
        eta: '{n} د',
        ready: 'طلبك جاهز في {branch}',
        pick: 'استلمت طلبي',
        card: 'طلبك الحالي',
        hint: ['تابعه من الجزيرة أعلى الشاشة', 'تابعه من شريط الإشعارات'],
        open: 'عرض الطلب',
        stamp: 'أضفنا ختمًا إلى بطاقتك'
      },
      rewards: {
        perksCaption: 'المزايا',
        perks: [
          ['كوب مجاني', 'كل ١٠ أختام'],
          ['هدية عيد ميلادك', 'في شهر ميلادك']
        ],
        club: 'نادي حبّة',
        clubBody: 'كوب يومي بنصف السعر وتوصيل مجاني.',
        join: 'انضم إلى النادي',
        member: 'أنت عضو في النادي',
        widget: 'شاهد الأداة على الشاشة الرئيسية'
      },
      pay: {
        title: 'نادي حبّة',
        sub: 'كوب يومي بنصف السعر وتوصيل مجاني وأختام مضاعفة.',
        name: 'النادي',
        month: 'شهري',
        year: 'سنوي',
        yearNote: 'وفّر ٢٠٪ عن الشهري',
        best: 'الأوفر',
        feats: ['الطلب من التطبيق', 'كوب يومي بنصف السعر', 'توصيل مجاني', 'أختام مضاعفة'],
        joined: 'مرحبًا بك في النادي (مثال، لا دفع)',
        restored: 'لا مشتريات سابقة لاستعادتها',
        terms: 'هنا تُفتح الشروط والخصوصية (مثال)'
      },
      rate: {
        title: 'كيف كانت قهوتك؟',
        text: 'رأيك يساعدنا، ولن نسألك كثيرًا.',
        store: 'هنا تُفتح نافذة المتجر للتقييم (مثال)',
        sent: 'وصل رأيك، شكرًا'
      },
      account: {
        name: 'سارة القحطاني',
        sub: 'عضو منذ ٢٠٢٤',
        perms: 'الأذونات',
        location: 'الموقع',
        notifications: 'الإشعارات',
        states: { none: 'لم يُطلب بعد', on: 'مسموح', once: 'مرة واحدة', off: 'غير مسموح' },
        tryCaption: 'جرّب الشاشات',
        home: 'الشاشة الرئيسية والأداة',
        offline: 'دون اتصال',
        update: 'تحقّق من التحديثات',
        restart: 'شغّل التطبيق من البداية',
        signout: 'سجّل الخروج'
      },
      widget: { title: 'أختامك', sub: 'باقي {n} للكوب المجاني', open: 'افتح {app}' },
      online: 'عاد الاتصال',
      update: { notes: ['طلب أسرع بلمسة واحدة', 'أداة جديدة للأختام'], opened: 'هنا يُفتح المتجر للتحديث (مثال)' }
    },
    en: {
      app: 'Habba',
      me: 'Sara',
      tabs: ['Home', 'Order', 'Rewards', 'Account'],
      tabsLabel: 'App sections',
      pages: [
        { title: 'Your coffee, no queue', body: 'Order in the app and pick it up at the branch when it’s ready.' },
        { title: 'Collect stamps', body: 'Every cup earns a stamp; the tenth is on us.' },
        {
          title: 'Follow your order live',
          body: 'From the top of the screen or your notifications, without opening the app.'
        }
      ],
      video: 'A half-minute tour',
      have: 'I have an account',
      perm: {
        location: {
          title: 'Allow location to suggest the nearest branch',
          body: 'We use your location only while the app is open, to suggest the nearest branch and estimate when you’ll arrive.',
          points: ['The branch nearest you', 'A closer arrival time', 'Change it any time in Settings'],
          allow: 'Allow location',
          reason: 'To suggest the branch nearest you and estimate when you’ll arrive.'
        },
        notifications: {
          title: 'We’ll tell you when it’s ready',
          body: 'One notification when your order is ready, another when you earn a free cup. No ads.',
          points: ['When your order is ready', 'When you earn a free cup', 'Turn them off any time'],
          allow: 'Allow notifications'
        }
      },
      hello: 'Welcome back, {name}',
      greeting: 'Good morning, {name}',
      signedIn: 'Hello {name}, you’re signed in safely',
      refreshed: 'Updated',
      stamps: {
        title: 'Stamp card',
        count: '{n} of {total}',
        left: '{n} more for a free cup',
        free: 'Your free cup is ready!',
        label: '{n} stamps of {total}'
      },
      branch: {
        title: 'Nearest branch',
        ask: 'Allow location to suggest a branch nearby',
        use: 'Use my location',
        name: 'Olaya branch',
        near: '{n} m away',
        denied: 'Choose a branch from the list'
      },
      cta: 'Order your coffee',
      menu: {
        caption: 'Drinks',
        items: [
          ['Saudi coffee', 'With cardamom and saffron', 12],
          ['Latte', 'Fresh milk', 18],
          ['Cortado', 'Double shot', 16],
          ['Cold brew', 'Steeped 12 hours', 21]
        ]
      },
      order: {
        sheet: 'Your order',
        size: 'Size',
        sizes: ['Small', 'Medium', 'Large'],
        notify: 'Tell me when it’s ready',
        notifyOff: 'Notifications are off, so follow your order in the app',
        place: 'Order now',
        placed: 'We got your order',
        steps: ['Received', 'Making', 'Ready'],
        status: ['The branch got your order', 'Being made now', 'Ready to pick up'],
        title: 'Your order: {item}',
        eta: '{n} min',
        ready: 'Your order is ready at {branch}',
        pick: 'I picked it up',
        card: 'Your current order',
        hint: ['Follow it in the island at the top', 'Follow it in your notifications'],
        open: 'View order',
        stamp: 'A stamp was added to your card'
      },
      rewards: {
        perksCaption: 'Perks',
        perks: [
          ['A free cup', 'Every 10 stamps'],
          ['A birthday treat', 'In your birthday month']
        ],
        club: 'Habba Club',
        clubBody: 'A daily cup at half price and free delivery.',
        join: 'Join the club',
        member: 'You’re a club member',
        widget: 'See the widget on the home screen'
      },
      pay: {
        title: 'Habba Club',
        sub: 'A daily cup at half price, free delivery and double stamps.',
        name: 'Club',
        month: 'Monthly',
        year: 'Yearly',
        yearNote: 'Save 20% on monthly',
        best: 'Best value',
        feats: ['Ordering in the app', 'A daily cup at half price', 'Free delivery', 'Double stamps'],
        joined: 'Welcome to the club (an example: nothing is paid)',
        restored: 'No earlier purchases to restore',
        terms: 'The terms and privacy open here (example)'
      },
      rate: {
        title: 'How was your coffee?',
        text: 'Your opinion helps us, and we won’t ask often.',
        store: 'The store’s own review window opens here (example)',
        sent: 'Got your feedback, thank you'
      },
      account: {
        name: 'Sara Alqahtani',
        sub: 'Member since 2024',
        perms: 'Permissions',
        location: 'Location',
        notifications: 'Notifications',
        states: { none: 'Not asked yet', on: 'Allowed', once: 'Once', off: 'Not allowed' },
        tryCaption: 'Try the screens',
        home: 'Home screen and widget',
        offline: 'Offline',
        update: 'Check for updates',
        restart: 'Start the app from the beginning',
        signout: 'Sign out'
      },
      widget: { title: 'Your stamps', sub: '{n} more for a free cup', open: 'Open {app}' },
      online: 'Back online',
      update: {
        notes: ['Faster ordering in one tap', 'A new stamps widget'],
        opened: 'The store opens here to update (example)'
      }
    }
  };

  var STAMPS = 10;
  var ETA = [6, 4, 0]; // minutes left at each step of an order
  var STEP_MS = [3500, 4500]; // how long an order stays received, then being made (a live drawing only)

  var CSS = [
    // The identity's button carries the app's main keys (a face inside keeps the recipe's colours over the kit's).
    '.hw-btn > .af-face { display: contents; }',
    '.af-cta { margin: 4px 16px 24px; }',
    '.af-cta > .hw-btn, .af-cta > button { inline-size: 100%; }',
    // The stamps card
    '.af-stamps { display: grid; gap: 10px; margin: 0 16px 18px; padding: 16px; border-radius: 22px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.af-stamps-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.af-stamps-head strong { font-family: var(--font-heading); font-size: 17px; }',
    '.af-stamps-head span { font-family: var(--font-numerals); font-size: 15px; }',
    '.af-dots { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 6px; }',
    '.af-dot { aspect-ratio: 1; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--color-on-primary) 55%, transparent); }',
    '.af-dot[data-on="true"] { border-color: var(--color-on-primary); background: var(--color-on-primary); }',
    '.af-stamps p { margin: 0; font-size: 14px; }',
    // The order under way
    '.af-order { display: grid; gap: 8px; margin: 0 16px 18px; padding: 14px 16px; border: 1px solid var(--color-border); border-radius: 22px; background: var(--color-background); }',
    '.af-order-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.af-order-head strong { font-size: 16px; }',
    '.af-eta { flex: none; font-family: var(--font-numerals); font-weight: 700; color: var(--color-accent-text); }',
    '.af-order p { margin: 0; font-size: 14px; color: var(--color-muted-text); }',
    '.af-order .af-now { color: var(--color-on-surface); font-weight: 600; }',
    '.af-bar { display: flex; gap: 4px; }',
    '.af-bar > span { flex: 1; block-size: 6px; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.af-bar > span[data-on="true"] { background: var(--color-primary); }',
    '.af-order > :is(button, .hw-btn) { inline-size: 100%; }',
    // The club card
    '.af-club { display: grid; gap: 8px; margin: 0 16px 18px; padding: 16px; border: 1px solid var(--color-border); border-radius: 22px; background: var(--color-background); }',
    '.af-club h2 { margin: 0; font-family: var(--font-heading); font-size: 18px; }',
    '.af-club p { margin: 0; font-size: 14px; color: var(--color-muted-text); }',
    '.af-club > :is(button, .hw-btn) { inline-size: 100%; }',
    '.af-note { margin: 0 16px 16px; font-size: 13px; color: var(--color-muted-text); }',
    // The home screen: the app's icon and the widget are keys
    '.af-key { padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }',
    '.af-key:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 3px; }',
    // Under a sheet: the order's lines
    '.af-sheet-body { display: grid; gap: 4px; padding-block-end: 12px; }',
    '.af-sheet-body > .af-cta { margin-block: 8px 4px; }'
  ].join('\n');

  function start() {
    return {
      step: 'welcome',
      page: 0,
      playing: false,
      askStep: 0,
      ask: null,
      perms: { location: null, notifications: null },
      bio: null,
      pass: null,
      tab: 0,
      sheet: null,
      size: 1,
      notify: false,
      order: null,
      live: false,
      stamps: 7,
      rated: false,
      rate: null,
      stars: 0,
      text: '',
      home: false,
      paywall: false,
      plan: 'year',
      member: false,
      offline: false,
      retry: false,
      update: null,
      toast: null
    };
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var a = ctx.app;
    var el = ctx.el;
    var droid = a.platform === 'android';

    function key(n, k) {
      if (k) n.setAttribute('data-k', k);
      return n;
    }
    function fill(s, v) {
      return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
        return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
      });
    }
    function n0(v) {
      return ctx.num(v);
    }
    // The identity's button (the app's main keys). The kit gives the phone's keys the text's colour and font, which
    // outranks the recipe's own rule; a label inside that carries the recipe's class brings them back.
    function recipe(label, k, run) {
      var b = key(ctx.button(label), k);
      if (b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn af-face');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      if (b.tagName === 'BUTTON') b.type = 'button';
      if (typeof run === 'function')
        b.addEventListener('click', function (e) {
          run(e);
        });
      return b;
    }
    function toast(text, ms) {
      ctx.set({ toast: text });
      var t0 = text;
      ctx.later(ms || 3200, function (s) {
        if (s.toast === t0) s.toast = null;
      });
    }
    function money(n) {
      return ctx.money(n);
    }

    /* ---------- the first launch ---------- */

    function welcome() {
      var screen = a.screen({});
      screen.appendChild(
        a.welcome({
          pages: T.pages.map(function (p, i) {
            return { title: p.title, body: p.body, art: ['coffee', 'gift', 'timer'][i] };
          }),
          page: S.page,
          playing: S.playing,
          poster: { title: T.video, length: n0(0) + ':' + n0(30) },
          k: 'af-welcome',
          button: recipe,
          secondary: {
            label: T.have,
            run: function () {
              ctx.set({ step: 'signin', playing: false });
            }
          },
          onPage: function (i) {
            ctx.set({ page: i });
          },
          onPlay: function (on) {
            ctx.set({ playing: on });
          },
          onSkip: afterWelcome,
          onDone: afterWelcome
        })
      );
      return screen;
    }
    function afterWelcome() {
      ctx.set({ step: a.flows.permissions === 'pre-prompt' ? 'permissions' : 'signin', playing: false, askStep: 0 });
    }

    var KINDS = ['location', 'notifications'];
    function permissions() {
      var screen = a.screen({});
      var kind = KINDS[S.askStep] || 'location';
      var P = T.perm[kind];
      screen.appendChild(
        a.prePrompt({
          glyph: kind === 'location' ? 'pin' : 'bell',
          title: P.title,
          body: P.body,
          points: P.points,
          allow: P.allow,
          k: 'af-pre',
          button: recipe,
          onAllow: function () {
            ctx.set({ ask: kind });
          },
          onLater: function () {
            answered(kind, 'later');
          }
        })
      );
      return screen;
    }
    // A permission answered (in the system's dialog, or «Not now» on the card): the next card, or the sign-in.
    function answered(kind, answer) {
      ctx.set(function (s) {
        s.perms[kind] = answer;
        s.ask = null;
        // Asked from the order's switch: the switch follows the answer.
        if (kind === 'notifications' && s.sheet != null) s.notify = answer === 'allow';
        if (s.step === 'permissions') {
          if (s.askStep < KINDS.length - 1) s.askStep++;
          else s.step = 'signin';
        }
      });
    }
    function systemAsk() {
      return a.systemAsk(S.ask, {
        app: T.app,
        reason: T.perm.location.reason,
        k: 'af-sys',
        onAnswer: function (answer) {
          answered(S.ask, answer);
        }
      });
    }

    function signin() {
      var screen = a.screen({});
      if (S.pass != null) {
        screen.appendChild(
          a.passcode({
            value: S.pass,
            k: 'af-pass',
            onDigit: function (d) {
              var v = S.pass + d;
              if (v.length >= 6) signedIn();
              else ctx.set({ pass: v });
            },
            onErase: function () {
              ctx.set({ pass: S.pass.slice(0, -1) });
            },
            onCancel: function () {
              ctx.set({ pass: null });
            }
          })
        );
        return screen;
      }
      screen.appendChild(
        a.bioSignIn({
          name: T.app,
          greeting: fill(T.hello, { name: T.me }),
          k: 'af-bio',
          button: recipe,
          onStart: function (m) {
            ctx.set({ bio: { method: m, phase: 'scan' } });
            ctx.later(1000, function (s) {
              if (s.bio && s.bio.phase === 'scan') s.bio.phase = 'ok';
            });
            ctx.later(1800, function (s) {
              if (s.bio && s.bio.phase === 'ok') enter(s);
            });
          },
          onFallback: function () {
            ctx.set({ pass: '', bio: null });
          }
        })
      );
      if (S.bio)
        screen.appendChild(
          a.biometric({
            method: S.bio.method,
            phase: S.bio.phase,
            name: T.app,
            k: 'af-bio-sys',
            onTouch: function () {
              if (S.bio && S.bio.phase === 'scan') ctx.set({ bio: { method: S.bio.method, phase: 'ok' } });
            },
            onCancel: function () {
              ctx.set({ bio: null });
            },
            onFallback: function () {
              ctx.set({ bio: null, pass: '' });
            }
          })
        );
      return screen;
    }
    function enter(s) {
      s.step = 'app';
      s.bio = null;
      s.pass = null;
      s.tab = 0;
      s.toast = fill(T.signedIn, { name: T.me });
    }
    function signedIn() {
      a.haptic('success');
      ctx.set(enter);
      ctx.later(3200, function (s) {
        if (s.toast === fill(T.signedIn, { name: T.me })) s.toast = null;
      });
    }

    /* ---------- the app ---------- */

    function stampsCard() {
      var box = el('div', 'af-stamps');
      var head = el('div', 'af-stamps-head');
      head.appendChild(el('strong', null, T.stamps.title));
      head.appendChild(el('span', null, fill(T.stamps.count, { n: n0(S.stamps), total: n0(STAMPS) })));
      box.appendChild(head);
      var dots = el('div', 'af-dots');
      dots.setAttribute('role', 'img');
      dots.setAttribute('aria-label', fill(T.stamps.label, { n: n0(S.stamps), total: n0(STAMPS) }));
      for (var i = 0; i < STAMPS; i++) {
        var d = el('span', 'af-dot');
        if (i < S.stamps) d.setAttribute('data-on', 'true');
        dots.appendChild(d);
      }
      box.appendChild(dots);
      box.appendChild(
        el('p', null, S.stamps >= STAMPS ? T.stamps.free : fill(T.stamps.left, { n: n0(STAMPS - S.stamps) }))
      );
      return box;
    }
    function orderCard() {
      var o = S.order;
      var item = T.menu.items[o.item][0];
      var box = el('section', 'af-order');
      box.setAttribute('aria-label', T.order.card);
      var head = el('div', 'af-order-head');
      head.appendChild(el('strong', null, fill(T.order.title, { item: item })));
      if (ETA[o.step]) head.appendChild(el('span', 'af-eta', fill(T.order.eta, { n: n0(ETA[o.step]) })));
      box.appendChild(head);
      var now = el('p', 'af-now', T.order.status[o.step]);
      now.setAttribute('role', 'status');
      box.appendChild(now);
      var bar = el('div', 'af-bar');
      bar.setAttribute('aria-hidden', 'true');
      T.order.steps.forEach(function (x, i) {
        var seg = el('span');
        if (i <= o.step) seg.setAttribute('data-on', 'true');
        bar.appendChild(seg);
      });
      box.appendChild(bar);
      box.appendChild(el('p', null, T.order.hint[droid ? 1 : 0]));
      if (o.step >= 2) box.appendChild(recipe(T.order.pick, 'af-pick', pickedUp));
      return box;
    }
    function branchRow() {
      var loc = S.perms.location;
      var allowed = loc === 'once' || loc === 'while';
      var row = { title: T.branch.title, icon: 'home', k: 'af-branch' };
      if (allowed) row.sub = T.branch.name + ' · ' + fill(T.branch.near, { n: n0(400) });
      else if (loc === 'deny') row.sub = T.branch.denied;
      else {
        row.sub = T.branch.ask;
        // Asked in context: the key asks the system at once (with the pre-prompt flows, the card asked before).
        row.trailing = a.button(T.branch.use, {
          kind: 'tonal',
          k: 'af-branch-ask',
          run: function () {
            ctx.set({ ask: 'location' });
          }
        });
      }
      return a.list([row], { k: 'af-branch-list' });
    }
    function homeNodes() {
      var nodes = [];
      if (S.order) nodes.push(orderCard());
      nodes.push(stampsCard());
      nodes.push(branchRow());
      var cta = el('div', 'af-cta');
      cta.appendChild(
        recipe(T.cta, 'af-cta', function () {
          ctx.set({ tab: 1 });
        })
      );
      nodes.push(cta);
      return nodes;
    }
    function menuNodes() {
      return [
        a.list(
          T.menu.items.map(function (it, i) {
            return {
              title: it[0],
              sub: it[1],
              icon: 'plus',
              value: money(it[2]),
              k: 'af-drink-' + i,
              run: function () {
                ctx.set({ sheet: i, size: 1, notify: notifyOn() });
              }
            };
          }),
          { k: 'af-menu', caption: T.menu.caption }
        )
      ];
    }
    function notifyOn() {
      var n = S.perms.notifications;
      return n === 'allow';
    }
    function rewardsNodes() {
      var club = el('section', 'af-club');
      var h = el('h2', null, T.rewards.club);
      h.id = 'af-club-title';
      club.setAttribute('aria-labelledby', h.id);
      club.appendChild(h);
      club.appendChild(el('p', null, S.member ? T.rewards.member : T.rewards.clubBody));
      if (!S.member)
        club.appendChild(
          recipe(T.rewards.join, 'af-join', function () {
            ctx.set({ paywall: true });
          })
        );
      return [
        stampsCard(),
        a.list(
          T.rewards.perks.map(function (p, i) {
            return { title: p[0], sub: p[1], icon: i ? 'bell' : 'check', k: 'af-perk-' + i };
          }),
          { k: 'af-perks', caption: T.rewards.perksCaption }
        ),
        club,
        a.list(
          [
            {
              title: T.rewards.widget,
              icon: 'home',
              k: 'af-widget-row',
              run: function () {
                ctx.set({ home: true });
              }
            }
          ],
          { k: 'af-widget-list' }
        )
      ];
    }
    function permWord(v) {
      var W = T.account.states;
      if (v === 'while' || v === 'allow') return W.on;
      if (v === 'once') return W.once;
      if (v === 'deny') return W.off;
      return W.none;
    }
    function accountNodes() {
      var off = a.switch(S.offline, {
        k: 'af-offline',
        labelledby: 'af-offline-label',
        onChange: function (v) {
          ctx.set({ offline: v, retry: false });
        }
      });
      var tryList = a.list(
        [
          {
            title: T.account.home,
            icon: 'home',
            k: 'af-try-home',
            run: function () {
              ctx.set({ home: true });
            }
          },
          { title: T.account.offline, icon: 'bell', trailing: off, k: 'af-try-offline' },
          {
            title: T.account.update,
            icon: 'clock',
            k: 'af-try-update',
            run: function () {
              ctx.set({ update: a.flows.update });
            }
          },
          {
            title: T.account.restart,
            icon: 'play',
            k: 'af-try-restart',
            run: function () {
              var fresh = start();
              fresh.step = 'splash';
              ctx.set(function (s) {
                Object.keys(s).forEach(function (x) {
                  delete s[x];
                });
                Object.keys(fresh).forEach(function (x) {
                  s[x] = fresh[x];
                });
              });
            }
          },
          {
            title: T.account.signout,
            icon: 'user',
            k: 'af-try-signout',
            run: function () {
              ctx.set({ step: 'signin', bio: null, pass: null, order: null, live: false, sheet: null });
            }
          }
        ],
        { k: 'af-try', caption: T.account.tryCaption }
      );
      // The offline row's title names its switch.
      var li = tryList.querySelectorAll('li')[1];
      var t = li && li.querySelector('.ios-cell-main > span, .md-item-title');
      if (t) t.id = 'af-offline-label';
      return [
        a.list([{ title: T.account.name, sub: T.account.sub, icon: 'user', k: 'af-me' }], { k: 'af-me-list' }),
        a.list(
          [
            { title: T.account.location, icon: 'home', value: permWord(S.perms.location), k: 'af-perm-loc' },
            { title: T.account.notifications, icon: 'bell', value: permWord(S.perms.notifications), k: 'af-perm-note' }
          ],
          { k: 'af-perms', caption: T.account.perms }
        ),
        tryList
      ];
    }

    function orderSheet() {
      var i = S.sheet;
      var it = T.menu.items[i];
      var body = el('div', 'af-sheet-body');
      body.appendChild(
        a.list([{ title: it[0], sub: it[1], icon: 'check', value: money(it[2]), k: 'af-sheet-item' }], {
          k: 'af-sheet-list'
        })
      );
      body.appendChild(
        a.segmented(
          T.order.sizes,
          S.size,
          function (n) {
            ctx.set({ size: n });
          },
          { label: T.order.size, k: 'af-size' }
        )
      );
      var denied = S.perms.notifications === 'deny';
      if (denied) body.appendChild(el('p', 'af-note', T.order.notifyOff));
      else {
        var sw = a.switch(S.notify, {
          k: 'af-notify',
          labelledby: 'af-notify-label',
          onChange: function (v) {
            // Asked in context: turning it on asks the system the first time (once allowed, it simply turns on).
            if (v && S.perms.notifications !== 'allow') ctx.set({ ask: 'notifications' });
            else ctx.set({ notify: v });
          }
        });
        var notifyList = a.list([{ title: T.order.notify, icon: 'bell', trailing: sw, k: 'af-notify-row' }], {
          k: 'af-notify-list'
        });
        var title = notifyList.querySelector('.ios-cell-main > span, .md-item-title');
        if (title) title.id = 'af-notify-label';
        body.appendChild(notifyList);
      }
      var cta = el('div', 'af-cta');
      cta.appendChild(recipe(T.order.place, 'af-place', placeOrder));
      body.appendChild(cta);
      return a.sheet([body], {
        title: T.order.sheet,
        k: 'af-order',
        onClose: function () {
          ctx.set({ sheet: null });
        }
      });
    }
    function placeOrder() {
      var id = Date.now();
      a.haptic('success', 'af-place');
      ctx.set({ order: { item: S.sheet, step: 0, id: id }, sheet: null, tab: 0, toast: T.order.placed });
      advance(id);
    }
    // The order's clocks: received, then being made, then ready (a live drawing only).
    function advance(id) {
      ctx.later(STEP_MS[0], function (s) {
        if (s.order && s.order.id === id && s.order.step === 0) s.order.step = 1;
        if (s.toast === T.order.placed) s.toast = null;
      });
      ctx.later(STEP_MS[0] + STEP_MS[1], function (s) {
        if (!s.order || s.order.id !== id || s.order.step !== 1) return;
        s.order.step = 2;
        s.toast = fill(T.order.ready, { branch: T.branch.name });
      });
    }
    // The good moment: the coffee picked up. A stamp, then the rating prompt, once.
    function pickedUp() {
      a.haptic('success', 'af-pick');
      ctx.set(function (s) {
        s.order = null;
        s.live = false;
        s.stamps = Math.min(STAMPS, s.stamps + 1);
        s.toast = T.order.stamp;
        if (!s.rated) {
          s.rate = 'ask';
          s.stars = 0;
        }
      });
    }

    function paywall() {
      return a.paywall({
        title: T.pay.title,
        sub: T.pay.sub,
        name: T.pay.name,
        plans: [
          { id: 'month', name: T.pay.month, price: money(29), period: 'month' },
          { id: 'year', name: T.pay.year, price: money(279), period: 'year', note: T.pay.yearNote, badge: T.pay.best }
        ],
        features: T.pay.feats.map(function (f, i) {
          return { label: f, free: i === 0, paid: true };
        }),
        chosen: S.plan,
        k: 'af-pay',
        button: recipe,
        onChoose: function (id) {
          ctx.set({ plan: id });
        },
        onBuy: function () {
          ctx.set({ paywall: false, member: true });
          toast(T.pay.joined);
        },
        onRestore: function () {
          toast(T.pay.restored);
        },
        onTerms: function () {
          toast(T.pay.terms);
        },
        onClose: function () {
          ctx.set({ paywall: false });
        }
      });
    }

    function ratePrompt() {
      return a.ratePrompt({
        stage: S.rate,
        value: S.stars,
        title: T.rate.title,
        text: T.rate.text,
        textValue: S.text,
        k: 'af-rate',
        onRate: function (v) {
          if (a.flows.rating === 'stars') ctx.set({ stars: v });
          else ctx.set({ stars: v, rate: v >= 4 ? 'store' : 'feedback' });
        },
        onSubmit: function () {
          ctx.set({ rate: S.stars >= 4 ? 'store' : 'feedback' });
        },
        onStore: function () {
          ctx.set({ rate: null, rated: true });
          toast(T.rate.store);
        },
        onText: function (v) {
          ctx.keep({ text: v });
        },
        onSend: function () {
          ctx.set({ rate: null, rated: true });
          toast(T.rate.sent);
        },
        onLater: function () {
          ctx.set({ rate: null, rated: true });
        }
      });
    }

    function offline() {
      return a.offline({
        k: 'af-off',
        busy: S.retry,
        onRetry: function () {
          ctx.set({ retry: true });
          ctx.later(1200, function (s) {
            s.retry = false;
            s.offline = false;
            s.toast = T.online;
          });
        }
      });
    }

    function updatePrompt() {
      return a.updatePrompt({
        style: S.update,
        version: '2.4',
        notes: T.update.notes,
        k: 'af-upd',
        onUpdate: function () {
          ctx.set({ update: null });
          toast(T.update.opened);
        },
        onLater: function () {
          ctx.set({ update: null });
        }
      });
    }

    function appScreen() {
      var screen = a.screen({ grouped: true });
      var title = S.tab === 0 ? fill(T.greeting, { name: T.me }) : T.tabs[S.tab];
      var nodes = [homeNodes, menuNodes, rewardsNodes, accountNodes][S.tab]();
      screen.appendChild(
        a.body(nodes, {
          title: title,
          k: 'af-body-' + S.tab,
          onRefresh:
            S.tab === 0
              ? function (s) {
                  s.toast = T.refreshed;
                }
              : null
        })
      );
      screen.appendChild(a.header(title, {}));
      screen.appendChild(
        a.nav(
          T.tabs.map(function (label, i) {
            return {
              label: label,
              icon: ['home', 'plus', 'check', 'user'][i],
              k: 'af-tab-' + i,
              badge: i === 0 && S.order ? 1 : 0
            };
          }),
          S.tab,
          function (i) {
            ctx.set({ tab: i, appDrawer: false, appSwipe: null });
          },
          {
            label: T.tabsLabel,
            title: T.app,
            fab: {
              label: T.cta,
              icon: 'plus',
              k: 'af-fab',
              run: function () {
                ctx.set({ tab: 1 });
              }
            }
          }
        )
      );
      if (S.offline) screen.appendChild(offline());
      if (S.sheet != null) screen.appendChild(orderSheet());
      if (S.paywall) screen.appendChild(paywall());
      if (S.rate) screen.appendChild(ratePrompt());
      if (S.update) screen.appendChild(updatePrompt());
      return screen;
    }

    // The phone's home screen: the app icon (a key back into the app) and the stamps widget.
    function homeScreen() {
      var screen = a.screen({});
      var w = a.home({
        name: T.app,
        widget: {
          title: T.widget.title,
          value: n0(S.stamps) + ' / ' + n0(STAMPS),
          sub: fill(T.widget.sub, { n: n0(Math.max(0, STAMPS - S.stamps)) }),
          share: S.stamps / STAMPS
        },
        badge: S.order ? 1 : 0
      });
      w.setAttribute('role', 'group');
      var mine = w.querySelector('.app-home-app--mine');
      if (mine) {
        var b = key(el('button', 'app-home-app app-home-app--mine af-key'), 'af-open-app');
        b.type = 'button';
        b.setAttribute('aria-label', fill(T.widget.open, { app: T.app }));
        while (mine.firstChild) b.appendChild(mine.firstChild);
        mine.parentNode.replaceChild(b, mine);
        b.addEventListener('click', function () {
          ctx.set({ home: false });
        });
      }
      var wd = w.querySelector('.app-widget');
      if (wd) {
        var wb = key(el('button', 'app-widget af-key'), 'af-open-widget');
        wb.type = 'button';
        while (wd.firstChild) wb.appendChild(wd.firstChild);
        wd.parentNode.replaceChild(wb, wd);
        wb.addEventListener('click', function () {
          ctx.set({ home: false, tab: 2 });
        });
      }
      screen.appendChild(w);
      return screen;
    }

    /* ---------- the drawing ---------- */

    // An order that visit() put under way has no clocks yet: they start with its first live drawing.
    if (ctx.live && S.order && S.order.resume) {
      delete S.order.resume;
      advance(S.order.id);
    }
    var screen;
    if (S.step === 'splash') {
      screen = a.screen({});
      screen.appendChild(a.splash({ name: T.app }));
      if (ctx.live && !S.splashTimer) {
        S.splashTimer = true;
        ctx.later(1500, function (s) {
          s.splashTimer = false;
          if (s.step === 'splash') s.step = 'welcome';
        });
      }
    } else if (S.step === 'welcome') screen = welcome();
    else if (S.step === 'permissions') screen = permissions();
    else if (S.step === 'signin') screen = signin();
    else if (S.home) screen = homeScreen();
    else screen = appScreen();
    if (S.ask) screen.appendChild(systemAsk());
    // A message waits while a sheet, a dialog or the paywall is open over the app.
    var covered = S.sheet != null || S.paywall || S.rate || S.update || S.ask;
    if (S.toast && S.step === 'app' && !covered) screen.appendChild(a.toast(S.toast, { title: T.app }));

    var live = null;
    if (S.order && S.step === 'app') {
      var o = S.order;
      live = a.liveActivity({
        name: T.app,
        title: fill(T.order.title, { item: T.menu.items[o.item][0] }),
        status: T.order.status[o.step],
        eta: ETA[o.step] ? fill(T.order.eta, { n: n0(ETA[o.step]) }) : '',
        short: ETA[o.step] ? fill(T.order.eta, { n: n0(ETA[o.step]) }) : T.order.steps[2],
        steps: T.order.steps,
        step: o.step,
        glyph: 'coffee',
        open: S.live,
        k: 'af-live',
        actions: [
          {
            label: T.order.open,
            k: 'af-live-open',
            run: function () {
              ctx.set({ live: false, home: false, tab: 0 });
            }
          }
        ],
        onToggle: function (v) {
          ctx.set({ live: v });
        }
      });
    }
    var light = S.home || (S.step === 'splash' && a.icon.splash === 'brand-fill');
    return a.frame({ screen: screen, label: T.app, live: live, bar: light ? 'light' : 'dark' });
  }

  /* The screens the «Screens» panel opens here (the restaurant blueprint, picker/blueprints/restaurant.js): visit()
     moves the state to one of them, signed in, with nothing open over it, and returns true (false for a screen it
     does not know). home: the Home tab; menu: the Order tab; item: the order sheet of the first drink; tracking: an
     order just received, its clocks starting with the next live drawing (an order already under way stays);
     rewards: the Rewards tab. */
  var SCREENS = ['home', 'menu', 'item', 'tracking', 'rewards'];
  function visit(s, screen) {
    if (SCREENS.indexOf(screen) === -1) return false;
    s.step = 'app';
    s.playing = false;
    s.ask = null;
    s.bio = null;
    s.pass = null;
    s.sheet = null;
    s.live = false;
    s.rate = null;
    s.home = false;
    s.paywall = false;
    s.offline = false;
    s.retry = false;
    s.update = null;
    s.toast = null;
    if (screen === 'home') s.tab = 0;
    else if (screen === 'menu') s.tab = 1;
    else if (screen === 'item') {
      s.tab = 1;
      s.sheet = 0;
      s.size = 1;
      s.notify = s.perms.notifications === 'allow';
    } else if (screen === 'tracking') {
      s.tab = 0;
      if (!s.order) s.order = { item: 0, step: 0, id: Date.now(), resume: true };
    } else if (screen === 'rewards') s.tab = 2;
    return true;
  }

  H.scenes['app-flows'] = { css: CSS, render: render, text: TEXT, start: start, visit: visit, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);
