/*
 * Preview scene: a phone app that works, in an iPhone (task 2.7, R-028/R-034; a working prototype on the owner's
 * request, 2026-11-30: «as if it were a real experience», and «for the phone it matters to me that it looks close
 * to an iPhone»). Browser: window.Hawiya.scenes.mobile.
 *
 * One iPhone (ctx.phone, scenes/devices.js) holding a tasks app drawn as an iOS 26 app: large titles under glass
 * round keys, inset grouped lists, the floating glass tab bar, sheets that rise with a grabber, iOS alerts,
 * notification banners, switches, segmented controls, a search field, row actions revealed as by a swipe, and
 * screens that push and pop with a back key. Every overlay lives in the phone's own screen.
 *   Home     the greeting, a search that filters as it is typed, filter chips, the progress card (its key opens
 *            the next task), today's tasks: a tick marks one done and the progress follows; a tap pushes its details.
 *   Tasks    today / upcoming / done; «⋯» on a task (or a swipe across it) shows its row actions: More (the action
 *            sheet: edit, move, up, down, delete), Move, Delete (after an alert). Holding a task opens the same in a
 *            menu; holding it and moving the finger lifts it to another place in the list (the kit: app.swipeRow). «+» opens the new-task sheet. Adding, moving,
 *            deleting and saving say so in a banner, with «Undo» where it applies.
 *   Alerts   all / unread, unread dots, a tap reads one, «Mark all as read», the count on the tab.
 *   Account  the profile (pushed; the name typed there greets you on Home), switches that switch (one hides the
 *            tab's count), the language (a pushed list), «Show the first run», signing out after an alert.
 *   Details  (pushed) due date, list, priority, subtasks that tick, a note, done / open again, delete.
 *   The first run plays in the same phone, after signing out or from Account: three onboarding slides (dots, a
 *            swipe, next, skip), the phone number (checked), a four-box code that moves on as it is typed (with a
 *            resend timer), a welcome whose «Start» opens the app's Home.
 *
 * It follows the identity's app shell (add-ons batch 6, part C: ctx.app, scenes/app-kit.js): the iPhone as above by
 * default («آيفون أصلي», today's look), a Material 3 app on Android (the top app bar, the navigation bar and the
 * floating «Add a task», bottom sheets, dialogs, snackbars, Material's switches, chips and segments), or the
 * identity's own look in the iPhone (unified); its navigation (tab bar, with the floating key, a drawer or top tabs),
 * header (large, inline, centered), sheets, lists (inset, plain, cards), swipe (off: «⋯» opens the action sheet at
 * once), refresh (the Tasks and Alerts lists sync when pulled down, or from their «Refresh» key) and haptics.
 *
 * The state, start(): the app on Home with nothing pushed or open.
 *   tab    0 Home, 1 Tasks, 2 Alerts, 3 Account
 *   stack  screens pushed over the tab, the last on top: { to: 'task', id } | { to: 'lang' } | { to: 'profile' },
 *          each with `from`, the data-k of the key that pushed it (the focus goes back there)
 *   sheet  null | { kind: 'add' } | { kind: 'actions', id };  alert  null | { kind: 'delete', id } | { kind: 'signout' }
 *   appSwipe  the task whose row actions show ('task-<id>'), or null (the kit's)
 *   flow   null while the app shows; the first run's step: 0 slides, 1 phone number, 2 code, 3 welcome
 *   the rest is what the user did (q, chip, seg, aseg, tasks, sub, draft, read, prefs, name, the banner, the first
 *   run's fields), and fx: what the next drawing animates once (a push, a sheet rising…), so a redraw for a key
 *   press or a new identity does not play it again.
 * The tool shows the "approximate" label next to the scene keys (device: 'phone'). Sample content in both preview
 * languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var scrolls = {}; // data-scroll → where the user left it, for a screen that comes back

  var TEXT = {
    ar: {
      app: 'المهام',
      hello: ['صباح الخير، {name}', 'سارة'],
      me: 'حسابك',
      alertsKey: 'التنبيهات',
      add: 'أضف مهمة',
      search: 'ابحث في مهامك',
      clear: 'امسح البحث',
      filter: 'تصفية المهام',
      chips: ['الكل', 'عاجل', 'العمل', 'المنجزة'],
      card: [
        'أنجزت {d} من {n}',
        'استمر، بقي القليل.',
        'أحسنت! أنجزت كل مهام اليوم.',
        'افتح المهمة التالية',
        'أضف مهمة'
      ],
      today: 'مهام اليوم',
      all: 'عرض الكل',
      empty: ['لا توجد مهام هنا', 'غيّر البحث أو الفلتر، أو أضف مهمة جديدة.'],
      allDone: ['خلّصت مهام اليوم', 'استمتع ببقية يومك، أو أضف مهمة جديدة.'],
      tasks: [
        ['مراجعة التصميم', 'قبل الظهر'],
        ['اجتماع الفريق', 'الساعة {n} ظهرًا'],
        ['إرسال الفاتورة', 'اليوم'],
        ['تجهيز عرض العميل', 'غدًا'],
        ['تجديد اشتراك النادي', 'الأحد']
      ],
      cats: ['عاجل', 'عمل', 'مالية', 'شخصي'],
      tick: ['علّمها منجزة', 'أعد فتحها'],
      tabs: ['الرئيسية', 'المهام', 'التنبيهات', 'الحساب'],
      more: 'خيارات المهمة',
      swipe: ['المزيد', 'نقل', 'حذف'],
      hint: 'اسحب المهمة إلى الجانب أو اضغط ⋯ لترى ما يمكنك فعله بها، واضغطها مطوّلًا ثم حرّكها لتغيّر ترتيبها.',
      hintOff: 'اضغط ⋯ على المهمة لترى ما يمكنك فعله بها، واضغطها مطوّلًا ثم حرّكها لتغيّر ترتيبها.',
      order: ['انقلها إلى أعلى', 'انقلها إلى أسفل'],
      detail: {
        title: 'تفاصيل المهمة',
        back: 'رجوع',
        rows: ['الموعد', 'القائمة', 'الأولوية'],
        lists: ['اليوم', 'القادمة'],
        sub: 'المهام الفرعية',
        subs: ['جهّز الملفات', 'راسل الفريق بالموعد'],
        notes: 'ملاحظات',
        note: 'أضف رابط الملف في المحادثة قبل الاجتماع.',
        delete: 'احذف المهمة'
      },
      tasksTitle: 'المهام',
      segs: ['اليوم', 'القادمة', 'المنجزة'],
      actions: ['تعديل المهمة', 'انقلها إلى القادمة', 'انقلها إلى اليوم', 'احذف المهمة', 'إلغاء'],
      confirm: ['حذف المهمة؟', 'تستطيع التراجع خلال ثوانٍ، ثم تُحذف مع مهامها الفرعية وملاحظاتها.', 'احذف', 'إلغاء'],
      form: {
        title: ['مهمة جديدة', 'تعديل المهمة'],
        name: 'اسم المهمة',
        hint: 'مثل: الاتصال بالمورد',
        error: 'اكتب اسم المهمة.',
        pri: 'الأولوية',
        pris: ['منخفضة', 'متوسطة', 'عالية'],
        date: 'الموعد',
        dates: ['اليوم', 'غدًا', 'الأسبوع القادم'],
        remind: 'ذكّرني قبل ساعة',
        remindSub: 'تنبيه على جوالك قبل الموعد',
        save: ['أضف المهمة', 'احفظ التغييرات'],
        cancel: 'إلغاء'
      },
      banner: {
        added: 'أُضيفت المهمة',
        deleted: 'حُذفت المهمة',
        moved: 'نُقلت المهمة',
        saved: 'حُفظت التغييرات',
        out: 'سجّلت خروجك، ومهامك محفوظة لعودتك.',
        synced: 'تمت المزامنة، وكل شيء محدَّث.'
      },
      now: 'الآن',
      undo: 'تراجع',
      alertsTitle: 'التنبيهات',
      readAll: 'تحديد الكل كمقروء',
      aseg: ['الكل', 'غير المقروءة'],
      alerts: [
        ['خ', 'خالد العتيبي', 'علّق على «تجهيز عرض العميل»', 'قبل {n} دقائق'],
        ['م', 'منى سالم', 'أسندت إليك مهمة جديدة', 'قبل ساعة'],
        ['ت', 'التقويم', 'اجتماع الفريق بعد {n} دقيقة', 'قبل ساعتين'],
        ['ن', 'نورة القحطاني', 'أنجزت «تصميم الشعار»', 'أمس'],
        ['ف', 'فهد الدوسري', 'دعاك إلى مساحة «التسويق»', 'الأحد']
      ],
      unread: 'غير مقروء',
      noUnread: ['لا تنبيهات جديدة', 'قرأت كل شيء.'],
      account: {
        title: 'الحساب',
        profile: ['sara@example.com', 'الاسم والجوال والبريد'],
        group: 'الإعدادات',
        rows: ['الإشعارات', 'العدد على تبويب التنبيهات', 'المزامنة التلقائية', 'اللغة'],
        synced: 'آخر مزامنة قبل {n} دقائق',
        langs: ['العربية', 'الإنجليزية'],
        langTitle: 'لغة التطبيق',
        langFoot: 'تتغير لغة هذا التطبيق وحده، وتبقى لغة جوالك كما هي.',
        intro: 'اعرض أول تشغيل',
        out: 'تسجيل الخروج',
        outAlert: ['تسجيل الخروج؟', 'تستطيع الدخول مرة أخرى برقم جوالك متى شئت.', 'سجّل خروجي', 'إلغاء'],
        version: 'الإصدار {n}'
      },
      profile: {
        title: 'الملف الشخصي',
        fields: ['الاسم', 'البريد', 'الجوال'],
        foot: 'يظهر اسمك في تحية الشاشة الرئيسية.'
      },
      onboarding: {
        skip: 'تخطَّ',
        slides: [
          ['كل مهامك في مكان واحد', 'رتّب يومك في دقائق، وابدأ بالأهم.'],
          ['تذكير في الوقت المناسب', 'تنبيه قبل كل موعد، فلا يفوتك شيء.'],
          ['اعمل مع فريقك', 'شارك المهام وتابع التقدم معًا.']
        ],
        slideLabel: 'الشريحة',
        next: 'التالي',
        start: 'ابدأ الآن',
        phone: [
          'ادخل برقم جوالك',
          'نرسل لك رمز تحقق برسالة نصية.',
          'رقم الجوال',
          '5x xxx xxxx',
          'اكتب رقم جوال سعوديًا من 9 أرقام يبدأ بـ 5.',
          'أرسل الرمز',
          'جارٍ الإرسال…',
          'بالمتابعة توافق على الشروط وسياسة الخصوصية.'
        ],
        code: [
          'أدخل الرمز',
          'أرسلناه برسالة إلى',
          'الرقم',
          'من',
          'للتجربة: اكتب أي أربعة أرقام.',
          'أعد الإرسال بعد',
          'أعد إرسال الرمز',
          'جارٍ التحقق…',
          'غيّر الرقم'
        ],
        welcome: ['أهلًا بك!', 'حسابك جاهز. لنرتّب يومك الأول معًا.', 'ابدأ', 'جرّب من البداية']
      }
    },
    en: {
      app: 'Tasks',
      hello: ['Good morning, {name}', 'Sara'],
      me: 'Your account',
      alertsKey: 'Alerts',
      add: 'Add a task',
      search: 'Search your tasks',
      clear: 'Clear the search',
      filter: 'Filter the tasks',
      chips: ['All', 'Urgent', 'Work', 'Done'],
      card: [
        '{d} of {n} done',
        'Keep going, almost there.',
        'Well done! Every task of today is done.',
        'Open the next task',
        'Add a task'
      ],
      today: "Today's tasks",
      all: 'See all',
      empty: ['No tasks here', 'Change the search or the filter, or add a new task.'],
      allDone: ['Today is done', 'Enjoy the rest of your day, or add a new task.'],
      tasks: [
        ['Review the design', 'Before noon'],
        ['Team meeting', 'At {n} pm'],
        ['Send the invoice', 'Today'],
        ['Prepare the client deck', 'Tomorrow'],
        ['Renew the gym plan', 'Sunday']
      ],
      cats: ['Urgent', 'Work', 'Finance', 'Personal'],
      tick: ['Mark as done', 'Open it again'],
      tabs: ['Home', 'Tasks', 'Alerts', 'Account'],
      more: 'Task options',
      swipe: ['More', 'Move', 'Delete'],
      hint: 'Swipe a task sideways, or press ⋯, to see what you can do with it. Hold it and move it to change its place.',
      hintOff: 'Press ⋯ on a task to see what you can do with it. Hold it and move it to change its place.',
      order: ['Move up', 'Move down'],
      detail: {
        title: 'Task details',
        back: 'Back',
        rows: ['Due', 'List', 'Priority'],
        lists: ['Today', 'Upcoming'],
        sub: 'Subtasks',
        subs: ['Get the files ready', 'Tell the team the time'],
        notes: 'Notes',
        note: 'Put the file link in the chat before the meeting.',
        delete: 'Delete the task'
      },
      tasksTitle: 'Tasks',
      segs: ['Today', 'Upcoming', 'Done'],
      actions: ['Edit the task', 'Move to upcoming', 'Move to today', 'Delete the task', 'Cancel'],
      confirm: [
        'Delete the task?',
        'You can undo it for a few seconds; then it goes for good, with its subtasks and notes.',
        'Delete',
        'Cancel'
      ],
      form: {
        title: ['New task', 'Edit the task'],
        name: 'Task name',
        hint: 'Like: call the supplier',
        error: 'Type the task name.',
        pri: 'Priority',
        pris: ['Low', 'Medium', 'High'],
        date: 'Due',
        dates: ['Today', 'Tomorrow', 'Next week'],
        remind: 'Remind me an hour before',
        remindSub: 'An alert on your phone before it is due',
        save: ['Add the task', 'Save the changes'],
        cancel: 'Cancel'
      },
      banner: {
        added: 'Task added',
        deleted: 'Task deleted',
        moved: 'Task moved',
        saved: 'Changes saved',
        out: 'You signed out. Your tasks are kept for when you come back.',
        synced: 'Synced; everything is up to date.'
      },
      now: 'now',
      undo: 'Undo',
      alertsTitle: 'Alerts',
      readAll: 'Mark all as read',
      aseg: ['All', 'Unread'],
      alerts: [
        ['K', 'Khalid Alotaibi', 'commented on “Prepare the client deck”', '{n} minutes ago'],
        ['M', 'Mona Salem', 'gave you a new task', 'An hour ago'],
        ['C', 'Calendar', 'Team meeting in {n} minutes', 'Two hours ago'],
        ['N', 'Noura Alqahtani', 'finished “Logo design”', 'Yesterday'],
        ['F', 'Fahad Aldosari', 'invited you to the “Marketing” space', 'Sunday']
      ],
      unread: 'Unread',
      noUnread: ['No new alerts', 'You have read everything.'],
      account: {
        title: 'Account',
        profile: ['sara@example.com', 'Name, phone and email'],
        group: 'Settings',
        rows: ['Notifications', 'Count on the Alerts tab', 'Automatic sync', 'Language'],
        synced: 'Last synced {n} minutes ago',
        langs: ['Arabic', 'English'],
        langTitle: 'App language',
        langFoot: 'Only this app changes its language; your phone keeps its own.',
        intro: 'Show the first run',
        out: 'Sign out',
        outAlert: ['Sign out?', 'You can sign in again with your phone number any time.', 'Sign me out', 'Cancel'],
        version: 'Version {n}'
      },
      profile: {
        title: 'Profile',
        fields: ['Name', 'Email', 'Mobile'],
        foot: 'Your name greets you on the Home screen.'
      },
      onboarding: {
        skip: 'Skip',
        slides: [
          ['All your tasks in one place', 'Plan your day in minutes, and start with what matters.'],
          ['A reminder at the right time', 'An alert before every date, so nothing slips.'],
          ['Work with your team', 'Share tasks and follow the progress together.']
        ],
        slideLabel: 'Slide',
        next: 'Next',
        start: 'Get started',
        phone: [
          'Sign in with your phone',
          'We send you a code by text message.',
          'Mobile number',
          '5x xxx xxxx',
          'Type a Saudi mobile number of 9 digits starting with 5.',
          'Send the code',
          'Sending…',
          'By going on you agree to the terms and the privacy policy.'
        ],
        code: [
          'Type the code',
          'We sent it by text to',
          'Digit',
          'of',
          'To try it: type any four digits.',
          'Send again in',
          'Send the code again',
          'Checking…',
          'Change the number'
        ],
        welcome: [
          'Welcome!',
          'Your account is ready. Let us plan your first day together.',
          'Start',
          'Try from the start'
        ]
      }
    }
  };

  // The sample tasks: category (TEXT.cats), list (0 today, 1 upcoming), priority, and the number in their time
  // (TEXT.tasks, «{n}»). The numbers in the alerts' words, the icons of the tabs and of the onboarding slides.
  var REF = [
    { cat: 0, list: 0, pri: 2, n: 0 },
    { cat: 1, list: 0, pri: 1, n: 2 },
    { cat: 2, list: 0, pri: 1, n: 0 },
    { cat: 1, list: 1, pri: 1, n: 0 },
    { cat: 3, list: 1, pri: 0, n: 0 }
  ];
  var ALERT_N = [5, 0, 30, 0, 0];
  var TONES = ['danger', 'info', 'success', 'warning'];
  var FACES = ['primary', 'secondary', 'info', 'success', 'warning'];
  var TAB_ICONS = ['home', 'check', 'bell', 'user'];
  var SLIDE_ICONS = ['check', 'clock', 'user'];

  function blankDraft() {
    return { title: '', pri: 1, date: 0, remind: true, tried: false, edit: 0 };
  }
  // The first run from its first slide (a new waitId stops a resend timer that still runs).
  function resetRun(s) {
    s.flow = 0;
    s.slide = 0;
    s.phone = '';
    s.phoneTried = false;
    s.sending = false;
    s.code = ['', '', '', ''];
    s.wait = 0;
    s.waitId = (s.waitId || 0) + 1;
    s.checking = false;
  }

  function start() {
    return {
      tab: 0,
      stack: [],
      sheet: null,
      alert: null,
      appSwipe: null,
      flow: null,
      q: '',
      chip: 0,
      seg: 0,
      aseg: 0,
      tasks: [
        { id: 1, ref: 0, done: true },
        { id: 2, ref: 1, done: false },
        { id: 3, ref: 2, done: false },
        { id: 4, ref: 3, done: false },
        { id: 5, ref: 4, done: false }
      ],
      seq: 6,
      sub: {},
      draft: blankDraft(),
      ret: null,
      banner: 0,
      bannerSeq: 0,
      bannerKind: '',
      bannerOut: false,
      undo: null,
      read: [false, false, true, true, true],
      prefs: { notif: true, badge: true, sync: true, lang: 0 },
      name: null,
      slide: 0,
      phone: '',
      phoneTried: false,
      sending: false,
      code: ['', '', '', ''],
      wait: 0,
      waitId: 0,
      checking: false,
      fx: null
    };
  }

  var CSS = [
    // The kit's reset (.ios-screen button: font and color inherited) outranks one-class rules: the rules for keys
    // here name the screen too, and the kit's own keys get their weight back.
    '.mb-screen .ios-btn, .mb-screen .ios-pill, .mb-screen .ios-tab { font-weight: 600; }',
    '.mb-screen .ios-btn { font-size: 17px; }',
    '.mb-screen .ios-alert-actions > * { padding-inline: 10px; font-size: 16px; }',
    '.mb-screen .ios-pill { color: var(--color-accent-text); }',
    '.mb-screen .ios-pill:disabled { color: var(--color-muted-text); opacity: 0.6; cursor: default; }',
    '.mb-screen .ios-btn--plain { min-block-size: 44px; }',
    '.mb-screen .ios-round { position: relative; }',
    // The recipe's own face (its color and font) on a key inside the phone: see recipe().
    '.hw-btn > .mb-face { display: contents; }',
    '.mb-screen .ios-list :focus-visible, .mb-screen .ios-seg :focus-visible { outline-offset: -3px; }',
    '.mb-screen .ios-seg > button[aria-checked="true"] { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .mb-screen .ios-seg > button[aria-checked="true"] { background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-background)); }',
    '.ios-cell-icon[data-tone] { color: var(--color-background); }',
    '.ios-cell-icon[data-tone="danger"] { background: var(--color-danger); }',
    '.ios-cell-icon[data-tone="info"] { background: var(--color-info); }',
    '.ios-cell-icon[data-tone="success"] { background: var(--color-success); }',
    '.ios-cell-icon[data-tone="warning"] { background: var(--color-warning); }',
    '.ios-cell-icon[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.ios-cell-icon[data-tone="neutral"] { background: var(--color-neutral-500); }',

    // Pages. A pushed one slides in over the one it leaves; a popped one slides away from its parent. Each
    // entrance plays once (state.fx), and the page that leaves is gone after it.
    '.mb-page { position: absolute; z-index: 0; inset: 0; display: flex; flex-direction: column; background: inherit; }',
    '.mb-page[data-enter="push"], .mb-leave[data-leave="pop"] { box-shadow: 0 0 36px -6px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.mb-page[data-enter="push"] { animation: mb-in 0.45s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.mb-leave[data-leave="push"] { animation: mb-under-out 0.45s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.mb-page[data-enter="pop"] { animation: mb-under-in 0.4s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.mb-leave[data-leave="pop"] { animation: mb-out 0.4s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.scene[dir="rtl"] .mb-page[data-enter="push"] { animation-name: mb-in-rtl; }',
    '.scene[dir="rtl"] .mb-leave[data-leave="push"] { animation-name: mb-under-out-rtl; }',
    '.scene[dir="rtl"] .mb-page[data-enter="pop"] { animation-name: mb-under-in-rtl; }',
    '.scene[dir="rtl"] .mb-leave[data-leave="pop"] { animation-name: mb-out-rtl; }',
    // Tabs (phase 8, batch 2): never a slide, a short fade in the identity's own time.
    '.mb-page[data-enter="tab"], .mb-page[data-enter="fade"] { animation: mb-fade var(--motion-duration-fast, 0.25s) var(--motion-ease-enter, ease-out); }',
    // Phase 8, batch 2: each app shape moves as its platform does (DESIGN.md, «Moving between screens»). iOS: the
    // push above, the system's own. Android (Material 3): the shared axis on X, the pages sliding 30px and fading
    // through. The identity's own look (unified): the iOS slide in the identity's spring, back in its base time.
    // --mb-dir mirrors them in Arabic. A card that opens grows into the page (data-enter="zoom", drawn by script).
    '.mb-screen { --mb-dir: 1; }',
    '.scene[dir="rtl"] .mb-screen { --mb-dir: -1; }',
    '.mb-screen[data-platform="android"] :is(.mb-page[data-enter="push"], .mb-leave[data-leave="pop"]) { box-shadow: none; }',
    '.mb-screen[data-platform="android"] .mb-page[data-enter="push"] { animation: mb-axis-in 0.3s cubic-bezier(0.2, 0, 0, 1); }',
    '.mb-screen[data-platform="android"] .mb-leave[data-leave="push"] { animation: mb-axis-out 0.3s cubic-bezier(0.2, 0, 0, 1) forwards; }',
    '.mb-screen[data-platform="android"] .mb-page[data-enter="pop"] { animation: mb-axis-back-in 0.3s cubic-bezier(0.2, 0, 0, 1); }',
    '.mb-screen[data-platform="android"] .mb-leave[data-leave="pop"] { animation: mb-axis-back-out 0.3s cubic-bezier(0.2, 0, 0, 1) forwards; }',
    '.mb-screen[data-platform="unified"] :is(.mb-page[data-enter="push"], .mb-leave[data-leave="push"]) { animation-duration: var(--motion-spring-duration, 0.45s); animation-timing-function: var(--motion-spring, cubic-bezier(0.32, 0.72, 0, 1)); }',
    '.mb-screen[data-platform="unified"] :is(.mb-page[data-enter="pop"], .mb-leave[data-leave="pop"]) { animation-duration: var(--motion-duration-base, 0.4s); animation-timing-function: var(--motion-ease-exit, ease-in); }',
    '@keyframes mb-axis-in { 0% { transform: translateX(calc(30px * var(--mb-dir))); opacity: 0; } 35% { opacity: 0; } }',
    '@keyframes mb-axis-out { 35% { opacity: 0; } 100% { transform: translateX(calc(-30px * var(--mb-dir))); opacity: 0; } }',
    '@keyframes mb-axis-back-in { 0% { transform: translateX(calc(-30px * var(--mb-dir))); opacity: 0; } 35% { opacity: 0; } }',
    '@keyframes mb-axis-back-out { 35% { opacity: 0; } 100% { transform: translateX(calc(30px * var(--mb-dir))); opacity: 0; } }',
    '.mb-page[data-enter="zoom"] { z-index: 1; }',
    '.mb-leave { pointer-events: none; }',
    '@media (prefers-reduced-motion: reduce) { .mb-leave { display: none; } }',
    '@keyframes mb-in { from { transform: translateX(100%); } }',
    '@keyframes mb-in-rtl { from { transform: translateX(-100%); } }',
    '@keyframes mb-out { to { transform: translateX(100%); } }',
    '@keyframes mb-out-rtl { to { transform: translateX(-100%); } }',
    '@keyframes mb-under-out { to { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes mb-under-out-rtl { to { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes mb-under-in { from { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes mb-under-in-rtl { from { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes mb-fade { from { opacity: 0; } }',
    '@keyframes mb-up { from { transform: translateY(110%); } }',
    '@keyframes mb-pop { from { transform: scale(0.6); opacity: 0; } }',
    // The kit's overlays play their entrance whenever they are drawn: here only when they open.
    '.mb-screen > .ios-dim:not([data-enter]), .mb-screen > .app-overlay > :not([data-enter]), .mb-screen > .ios-banner:not([data-enter]), .mb-screen > .md-snackbar:not([data-enter]) { animation: none; }',
    '.mb-screen > .ios-banner[data-leave] { animation: mb-banner-out 0.4s ease-in forwards; }',
    '.mb-screen > .md-snackbar[data-leave] { animation: mb-snack-out 0.4s ease-in forwards; }',
    '@keyframes mb-banner-out { to { transform: translateY(-150%); opacity: 0; } }',
    '@keyframes mb-snack-out { to { transform: translateY(24px); opacity: 0; } }',

    // The nav bar's keys
    '.mb-screen .mb-me { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-size: 17px; font-weight: 600; }',
    '.mb-ping { position: absolute; inset-block-start: 9px; inset-inline-end: 10px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-danger); box-shadow: 0 0 0 2px var(--color-background); }',
    '.mb-back .hw-icon { transform: rotate(180deg); }',
    '.mb-ell { font-size: 20px; font-weight: 700; line-height: 1; letter-spacing: 1px; }',
    '.mb-screen .mb-confirm { background: var(--color-primary); border-color: transparent; color: var(--color-on-primary); }',

    // Home
    '.mb-kicker { margin: 0 16px; font-size: 13px; font-weight: 600; letter-spacing: 0.02em; color: var(--color-muted-text); }',
    '.mb-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.mb-search input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '.mb-screen .mb-clear { display: grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; margin-inline-end: -6px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); color: var(--color-muted-text); }',
    '.mb-clear .hw-icon { inline-size: 13px; block-size: 13px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.mb-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 18px; }',
    '.mb-screen .mb-chip { min-block-size: 34px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 999px; background: var(--color-background); font-size: 15px; font-weight: 500; transition: background-color 0.2s, color 0.2s, transform 0.15s; }',
    '.scene[data-mode="dark"] .mb-screen .mb-chip:not([aria-pressed="true"]) { background: var(--color-surface); }',
    '.mb-screen .mb-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }',
    '.mb-screen .mb-chip:active { transform: scale(0.95); }',
    '.mb-card { margin: 0 16px 24px; }',
    '.mb-card .hw-btn { inline-size: 100%; }',
    '.mb-progress { display: block; block-size: 8px; margin-block: 12px 14px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, currentColor 14%, transparent); }',
    '.mb-progress > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-success); }',
    '.mb-section { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 16px 8px; padding-inline-start: 4px; }',
    '.mb-section h3 { margin: 0; font-family: var(--font-heading); font-size: 20px; font-weight: 700; }',
    '.mb-screen .mb-link { padding: 4px 0; border: 0; background: none; color: var(--color-accent-text); font-size: 15px; font-weight: 500; }',
    '.mb-empty { display: grid; justify-items: center; gap: 4px; margin: 0 16px 22px; padding: 28px 16px; border-radius: 22px; background: var(--color-background); text-align: center; font-size: 15px; color: var(--color-muted-text); animation: mb-fade 0.3s ease-out; }',
    '.scene[data-mode="dark"] .mb-empty { background: var(--color-surface); }',
    '.mb-empty strong { font-size: 17px; color: var(--color-on-surface); }',

    // Task rows: the tick and the task (the kit's swipe rows, scenes/app-kit.js, hold the row's actions)
    '.mb-tasks > li { display: flex; align-items: stretch; overflow: hidden; user-select: none; touch-action: pan-y; }',
    '.mb-row { display: flex; flex: 1; align-items: center; min-inline-size: 0; padding-inline: 8px 4px; }',
    '.mb-screen .mb-tick { display: grid; place-items: center; flex: none; inline-size: 42px; block-size: 42px; padding: 0; border: 0; border-radius: 50%; background: none; }',
    '.mb-box { display: inline-grid; place-items: center; flex: none; inline-size: 24px; block-size: 24px; border: 1.5px solid var(--color-control-border); border-radius: 50%; transition: background-color 0.2s, border-color 0.2s; }',
    '[aria-checked="true"] > .mb-box { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
    '.mb-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.mb-screen .mb-open { display: flex; flex: 1; align-items: center; gap: 8px; min-inline-size: 0; min-block-size: 60px; padding: 8px 6px; border: 0; background: none; text-align: start; }',
    '.mb-open-text { display: grid; flex: 1; gap: 2px; min-inline-size: 0; }',
    '.mb-title { font-size: 17px; line-height: 1.3; overflow-wrap: anywhere; }',
    '.mb-tasks > li[data-done="true"] .mb-title { color: var(--color-muted-text); text-decoration: line-through; }',
    '.mb-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; font-size: 14px; line-height: 1.35; color: var(--color-muted-text); }',
    '.mb-tag { padding-inline: 8px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.6; }',
    '.mb-tag[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 13%, transparent); }',
    '.mb-tag[data-tone="info"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 13%, transparent); }',
    '.mb-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, transparent); }',
    '.mb-tag[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 13%, transparent); }',
    '.mb-screen .mb-more { display: grid; place-items: center; flex: none; inline-size: 40px; block-size: 40px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-muted-text); }',
    '.mb-screen .mb-more[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface); }',

    // Details, cells, the account
    '.mb-detail-head { display: grid; justify-items: start; gap: 8px; margin: 0 20px 18px; }',
    '.mb-detail-title { margin: 0; font-family: var(--font-heading); font-size: 28px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.mb-screen .ios-cell > .mb-box { margin-inline: 3px; }',
    '.mb-subs > li[data-done="true"] .ios-cell-main { color: var(--color-muted-text); text-decoration: line-through; }',
    '.mb-note { padding: 12px 16px; font-size: 16px; line-height: 1.45; }',
    '.mb-screen .mb-wide { margin-block-end: 22px; }',
    '.mb-screen .mb-danger { justify-content: center; color: var(--color-danger); }',
    '.mb-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 40px; block-size: 40px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); font-size: 16px; font-weight: 600; }',
    '.mb-avatar[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.mb-avatar[data-tone="info"] { background: var(--color-info); color: var(--color-background); }',
    '.mb-avatar[data-tone="success"] { background: var(--color-success); color: var(--color-background); }',
    '.mb-avatar[data-tone="warning"] { background: var(--color-warning); color: var(--color-background); }',
    '.mb-screen .mb-alert { align-items: flex-start; gap: 12px; padding-block: 12px; }',
    '.mb-alerts > li + li::before { inset-inline-start: 68px; }',
    '.mb-alert .ios-cell-main { font-size: 15px; line-height: 1.4; }',
    '.mb-alert strong { font-weight: 600; }',
    '.mb-unread { position: absolute; inset-inline-start: 4px; inset-block-start: 28px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-primary); }',
    '.mb-alerts > li[data-read="true"] .ios-cell-main { color: var(--color-muted-text); }',
    '.mb-alerts > li[data-read="true"] strong { color: var(--color-on-surface); }',
    '.mb-screen .mb-profile { gap: 14px; min-block-size: 78px; }',
    '.mb-profile .mb-avatar, .mb-hero .mb-avatar { inline-size: 58px; block-size: 58px; font-size: 24px; }',
    '.mb-profile strong { font-size: 20px; font-weight: 600; }',
    '.mb-version { margin: -8px 32px 24px; text-align: center; font-size: 13px; color: var(--color-muted-text); }',
    '.mb-gap { margin-block-start: 6px; }',
    '.mb-check { display: inline-grid; place-items: center; flex: none; color: var(--color-accent-text); }',
    '.mb-check .hw-icon { inline-size: 20px; block-size: 20px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.mb-hero { display: grid; justify-items: center; gap: 4px; margin: 8px 16px 22px; text-align: center; }',
    '.mb-hero .mb-avatar { inline-size: 96px; block-size: 96px; font-size: 40px; margin-block-end: 6px; }',
    '.mb-hero strong { font-size: 22px; font-weight: 700; overflow-wrap: anywhere; }',
    '.mb-hero-sub { font-size: 15px; color: var(--color-muted-text); }',
    '.mb-field-label { flex: none; min-inline-size: 72px; }',
    '.mb-screen .mb-input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; outline: none; font-size: 17px; }',
    '.mb-input::placeholder { color: var(--color-muted-text); opacity: 0.8; }',
    '.mb-field:focus-within { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.mb-one > *, .mb-one .mb-field { border-radius: inherit; }',
    '.mb-field[data-bad="true"] { box-shadow: inset 0 0 0 2px var(--color-danger); }',
    '.mb-error { color: var(--color-danger); }',
    '.mb-foot-gap { margin-block-start: 8px; }',
    '.mb-gap-top { margin-block-start: 12px; }',

    // Sheets, the action sheet, alerts and the banner (inside the phone)
    '.mb-screen .ios-sheet-head .ios-round { inline-size: 40px; block-size: 40px; }',
    // A form sheet is grouped: its cells stand out from it.
    '.mb-screen .app-overlay > .ios-sheet { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .mb-screen .app-overlay > .ios-sheet .ios-list { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.mb-actions { position: absolute; z-index: 61; inset-inline: 10px; inset-block-end: calc(var(--dv-bottom) + 2px); display: grid; gap: 8px; }',
    '.mb-actions[data-enter] { animation: mb-up 0.38s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.mb-actions-group { display: grid; overflow: hidden; border-radius: 28px; background: color-mix(in srgb, var(--color-background) 90%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: var(--shadow-lg); }',
    '.scene[data-mode="dark"] .mb-actions-group { background: color-mix(in srgb, var(--color-surface) 92%, transparent); }',
    '.mb-actions-title { margin: 0; padding: 14px 18px 12px; text-align: center; font-size: 13px; font-weight: 600; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.mb-screen .mb-action { min-block-size: 56px; padding: 8px 16px; border: 0; border-block-start: 0.5px solid var(--color-border); background: none; color: var(--color-accent-text); font-size: 18px; }',
    '.mb-screen .mb-action:active { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.mb-screen .mb-action[data-danger="true"] { color: var(--color-danger); }',
    '.mb-screen .mb-action--cancel { border: 0; font-weight: 600; }',
    '.mb-screen .mb-gray { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface) !important; }',
    '.mb-banner-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 10px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.mb-banner-icon .hw-icon { inline-size: 22px; block-size: 22px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.mb-banner-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.mb-banner-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.mb-banner-head > span { flex: none; font-size: 13px; color: var(--color-muted-text); }',
    '.mb-screen .mb-undo { flex: none; min-block-size: 34px; padding: 4px 14px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); font-size: 15px; font-weight: 600; }',

    // The first run
    '.mb-run { padding-block: var(--dv-top) var(--dv-bottom); background: var(--color-background); }',
    '.mb-run-top { display: flex; flex: none; align-items: center; justify-content: space-between; gap: 8px; min-block-size: 56px; padding: 4px 16px; }',
    '.mb-screen .mb-skip { min-block-size: 44px; padding: 0 6px; border: 0; background: none; color: var(--color-accent-text); font-size: 17px; }',
    '.mb-run-body { display: flex; flex: 1; flex-direction: column; gap: 12px; min-block-size: 0; overflow-y: auto; scrollbar-width: none; padding: 4px 24px 12px; }',
    '.mb-run-body > * { flex: none; }',
    '.mb-run-body[data-swipe] { touch-action: pan-y; user-select: none; }',
    '.mb-run-body[data-center] { justify-content: safe center; }',
    '.mb-run-body[data-enter] > * { animation: mb-fade 0.3s ease-out; }',
    '.mb-run-title { margin: 0; font-family: var(--font-heading); font-size: 30px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.mb-run-text { margin: 0; font-size: 17px; line-height: 1.45; color: var(--color-muted-text); }',
    '.mb-run-body .ios-list { margin-inline: 0; margin-block-end: 6px; }',
    '.mb-run-body .ios-caption, .mb-run-body .ios-foot { margin-inline: 16px; }',
    '.mb-run-body .ios-foot { margin-block: 0; }',
    '.mb-run-foot { display: grid; flex: none; gap: 10px; padding-block: 8px 12px; }',
    '.mb-art { display: grid; flex: 0 1 230px; place-items: center; min-block-size: 96px; margin-block-end: 6px; border-radius: 32px; background: radial-gradient(circle at 28% 22%, color-mix(in srgb, var(--color-secondary) 34%, var(--color-background)), color-mix(in srgb, var(--color-primary) 22%, var(--color-background))); }',
    '.mb-art > span { display: grid; place-items: center; inline-size: 96px; block-size: 96px; border-radius: 28px; background: var(--color-primary); color: var(--color-on-primary); box-shadow: var(--shadow-lg); }',
    '.mb-art[data-enter] > span { animation: mb-pop 0.45s cubic-bezier(0.3, 0.8, 0.4, 1.25); }',
    '.mb-art .hw-icon { inline-size: 48px; block-size: 48px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.mb-dots { display: flex; justify-content: center; gap: 8px; padding-block: 4px; }',
    '.mb-screen .mb-dots > button { position: relative; inline-size: 8px; block-size: 8px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); transition: inline-size 0.25s, background-color 0.25s; }',
    '.mb-dots > button::before { content: ""; position: absolute; inset: -10px -6px; }',
    '.mb-screen .mb-dots > button[aria-current="step"] { inline-size: 24px; background: var(--color-primary); }',
    '.mb-prefix { flex: none; padding-inline-end: 10px; border-inline-end: 0.5px solid var(--color-border); color: var(--color-muted-text); font-family: var(--font-numerals); }',
    '.mb-terms { margin: 0 24px; text-align: center; font-size: 13px; color: var(--color-muted-text); }',
    '.mb-code { display: flex; justify-content: center; gap: 10px; margin-block: 8px; }',
    '.mb-screen .mb-code > input { inline-size: 56px; block-size: 64px; padding: 0; border: 0; border-radius: 16px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); text-align: center; font-family: var(--font-numerals); font-size: 28px; font-weight: 600; transition: box-shadow 0.15s, background-color 0.15s; }',
    '.mb-screen .mb-code > input:focus { outline: none; box-shadow: 0 0 0 2px var(--color-primary); background: var(--color-background); }',
    '.mb-screen .mb-code > input[data-filled="true"] { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.mb-center { text-align: center; }',
    '.mb-run-foot .mb-center { margin: 0; font-size: 15px; color: var(--color-muted-text); }',
    '.mb-mark { align-self: center; display: grid; place-items: center; inline-size: 104px; block-size: 104px; margin-block: 0 6px; border-radius: 50%; background: color-mix(in srgb, var(--color-success) 15%, var(--color-background)); color: var(--color-success); animation: mb-pop 0.45s cubic-bezier(0.3, 0.8, 0.4, 1.25); }',
    '.mb-mark .hw-icon { inline-size: 52px; block-size: 52px; padding: 0; background: none; border: 0; border-radius: 0; }',
    // On Android and in the unified look (Material's blocks): a square tick box, the tonal surfaces, the avatar key
    '.md-screen .mb-box { inline-size: 18px; block-size: 18px; border-width: 2px; border-color: var(--md-on-sv); border-radius: 2px; }',
    '.md-screen [aria-checked="true"] > .mb-box { border-color: var(--color-primary); }',
    '.md-screen .mb-row { padding-inline: 4px 0; }',
    '.md-screen .mb-title { font-size: 16px; line-height: 1.5; }',
    '.md-screen .mb-meta { color: var(--md-on-sv); }',
    '.md-screen .mb-empty { border-radius: 16px; background: var(--md-s1); }',
    '.md-screen .mb-me { inline-size: 40px; block-size: 40px; margin-inline: 4px; background: var(--md-pc); color: var(--md-on-pc); font-size: 16px; font-weight: 600; }',
    '.md-screen .mb-ping { inset-block-start: 10px; inset-inline-end: 12px; }',
    '.md-screen .md-item > .mb-box { margin-inline: 11px; }',
    '.md-screen .md-item[data-danger="true"] { color: var(--color-danger); }',
    '.md-screen .mb-alert { gap: 16px; }',
    '.mb-run-body .md-list { margin-inline: 0; margin-block-end: 6px; }',
    '.md-screen .mb-code > input { border-radius: 12px; background: var(--md-s2); }',
    '.md-screen .mb-chips { margin-block-end: 18px; }',
    '.mb-spin { display: inline-block; flex: none; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: mb-turn 0.7s linear infinite; }',
    '@keyframes mb-turn { to { transform: rotate(1turn); } }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    // What this drawing animates; a later redraw (a key press, a new identity) does not play it again.
    var fx = S.fx || {};
    S.fx = null;
    var quiet = false; // true while the page that leaves is drawn: it keeps no memory of its own
    var after = []; // work for when the drawing is on screen
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    // The app kit (scenes/app-kit.js): the identity's app shell decides the platform (iOS, Android, the unified
    // look), the navigation, the header, the sheets, the lists, swipe, refresh and haptics; C names the blocks' classes.
    var kit = ctx.app;
    var C = kit.cls;
    var md = kit.md;
    var shell = kit.shell;
    var fab = shell.nav === 'tabbar-fab'; // the floating key adds a task: the bars keep no «+» of their own
    // The identity's motion (phase 8, batch 2): none keeps the platform's own push and adds nothing; the spring, as
    // CSS's linear() curve, times the unified look's moves and the cards that grow.
    var motion = ctx.motion;
    var still = !!motion && !(motion.spring ? motion.spring.response > 0 : motion.duration && motion.duration.slow > 0);
    var spring =
      motion && motion.spring && H.generate && H.generate.springCurve
        ? H.generate.springCurve(motion.spring.response, motion.spring.damping)
        : null;
    var screen = null; // the phone's screen of this drawing (below)

    /* ---------- helpers ---------- */

    function key(node, k) {
      if (k) node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      return key(b, k);
    }
    // The identity's button. The kit gives the phone's keys the text's color and font (.ios-screen button), which
    // outranks the recipe's own rule; a label inside that carries the recipe's class and draws no box of its own
    // brings the recipe's color and font back.
    function recipe(label, k) {
      var b = key(ctx.button(label), k);
      if (b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn mb-face');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      return b;
    }
    function glyph(name, fallback) {
      return H.devices && H.devices.glyph ? H.devices.glyph(name) : ctx.icon(fallback);
    }
    function round(icon, label, k, onClick) {
      return kit.round(label, icon, onClick, { k: k });
    }
    // The back key: iOS's chevron, Material's arrow.
    function backIcon() {
      return md ? glyph('back', 'chevron') : ctx.icon('chevron');
    }
    function backKey(onClick, k) {
      var b = round(backIcon(), T.detail.back, k || 'back', onClick);
      if (!md) b.classList.add('mb-back');
      return b;
    }
    function ellipsis() {
      var d = el('span', 'mb-ell', '⋯');
      d.setAttribute('aria-hidden', 'true');
      return d;
    }
    function fill(s, values) {
      return s.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
      });
    }
    function say(s, n) {
      return fill(s, { n: ctx.num(n) });
    }
    // A list in the shell's style (plain: the pushed lists that are plain on iOS too).
    function list(cls, style) {
      return kit.ul({ className: cls, style: style });
    }
    function item(ul, node) {
      var li = el('li');
      li.appendChild(node);
      ul.appendChild(li);
      return li;
    }
    function tile(icon, tone) {
      var t = el('span', C.lead);
      if (tone) t.setAttribute('data-tone', tone);
      t.setAttribute('aria-hidden', 'true');
      t.appendChild(icon);
      return t;
    }
    // iOS's chevron at the end of a row that opens something (Material's rows have none).
    function chev(node) {
      if (!C.chev) return;
      var c = el('span', C.chev);
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(ctx.icon('chevron'));
      node.appendChild(c);
    }
    function cell(tag, k, cls) {
      var c = tag === 'button' ? button(C.cell, null, k) : key(el(tag, C.cell), k);
      if (cls) c.className += ' ' + cls;
      return c;
    }
    function cellMain(text, sub, id) {
      var m = el('span', C.main);
      var l = el('span', md ? C.title : null, text);
      if (id) l.id = id;
      m.appendChild(l);
      if (sub) m.appendChild(el('span', C.sub, sub));
      return m;
    }
    function caption(text, id) {
      var c = el('p', C.caption, text);
      if (id) c.id = id;
      return c;
    }
    function avatar(letter, tone) {
      var a = el('span', 'mb-avatar', letter);
      a.setAttribute('aria-hidden', 'true');
      if (tone && tone !== 'primary') a.setAttribute('data-tone', tone);
      return a;
    }
    function switchCell(on, label, sub, k, icon, tone, onFlip) {
      var c = cell('div');
      if (icon) c.appendChild(tile(icon, tone));
      c.appendChild(cellMain(label, sub, 'mb-l-' + k));
      c.appendChild(kit.switch(on, { labelledby: 'mb-l-' + k, k: k, onChange: onFlip }));
      return c;
    }
    function empty(words, icon) {
      var e = el('div', 'mb-empty');
      e.setAttribute('role', 'status');
      if (icon) e.appendChild(kit.emptyIcon(icon, words[0]));
      e.appendChild(el('strong', null, words[0]));
      e.appendChild(el('span', null, words[1]));
      return e;
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      var s = el('span', 'mb-spin');
      s.setAttribute('aria-hidden', 'true');
      b.appendChild(s);
      b.appendChild(el('span', null, text));
    }
    // Keys in a radio group: one tab stop, the arrows move the choice.
    function radios(keys, current, onPick, vertical) {
      keys.forEach(function (b, i) {
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(current === i));
        b.tabIndex = current === i ? 0 : -1;
        b.addEventListener('keydown', function (e) {
          var by = vertical
            ? { ArrowDown: 1, ArrowUp: -1 }[e.key]
            : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          onPick((i + by + keys.length) % keys.length, true);
        });
      });
    }

    /* ---------- the tasks and the state ---------- */

    function task(id) {
      for (var i = 0; i < S.tasks.length; i++) if (S.tasks[i].id === id) return S.tasks[i];
      return null;
    }
    function titleOf(t) {
      return t.title !== undefined ? t.title : T.tasks[t.ref][0];
    }
    function whenOf(t) {
      return t.date !== undefined ? T.form.dates[t.date] : say(T.tasks[t.ref][1], REF[t.ref].n);
    }
    function listOf(t) {
      return t.list !== undefined ? t.list : REF[t.ref].list;
    }
    function priOf(t) {
      return t.pri !== undefined ? t.pri : REF[t.ref].pri;
    }
    function catOf(t) {
      return t.cat !== undefined ? t.cat : REF[t.ref].cat;
    }
    function myName() {
      return (S.name || '').trim() || T.hello[1];
    }
    function unreadCount() {
      return S.read.filter(function (r) {
        return !r;
      }).length;
    }
    function tag(t) {
      var g = el('span', 'mb-tag', T.cats[catOf(t)]);
      g.setAttribute('data-tone', TONES[catOf(t)]);
      return g;
    }
    // The page on screen: a step of the first run, the screen on top of the stack, or the tab.
    function here() {
      if (S.flow !== null) return { flow: S.flow };
      if (S.stack.length) return S.stack[S.stack.length - 1];
      return { tab: S.tab };
    }
    // One change and its effects in one drawing: { page: 'push' | 'pop' | 'tab' | 'fade', sheet, alert,
    // slide, focus: the data-k that gets the focus }.
    function go(change, effects) {
      var before = here();
      ctx.set(function (s) {
        if (typeof change === 'function') change(s);
        else if (change)
          Object.keys(change).forEach(function (k) {
            s[k] = change[k];
          });
        var f = (s.fx = s.fx || {});
        Object.keys(effects || {}).forEach(function (k) {
          f[k] = effects[k];
        });
        if (f.page === 'push' || f.page === 'pop') f.from = before;
      });
    }
    function banner(s, kind, undo) {
      s.bannerSeq = (s.bannerSeq || 0) + 1;
      var n = s.bannerSeq;
      s.banner = n;
      s.bannerKind = kind;
      s.bannerOut = false;
      s.undo = undo || null;
      s.fx = s.fx || {};
      s.fx.banner = true;
      ctx.later(3600, function (st) {
        if (st.banner === n) st.bannerOut = true;
      });
      ctx.later(4000, function (st) {
        if (st.banner === n) {
          st.banner = 0;
          st.undo = null;
          st.bannerOut = false;
        }
      });
    }
    // card: the card the screen opens from (phase 8, batch 2): the new page grows out of it, and shrinks back into it.
    function push(route, from, card) {
      route.from = from;
      var zoom = cardRect(card);
      if (zoom) route.zoom = zoom;
      go(
        function (s) {
          s.stack.push(route);
          s.appSwipe = null;
          s.sheet = null;
        },
        { page: 'push', focus: 'back', zoom: zoom }
      );
    }
    function pop() {
      var top = S.stack[S.stack.length - 1];
      go(
        function (s) {
          s.stack.pop();
        },
        { page: 'pop', focus: top && top.from, zoom: top && top.zoom }
      );
    }
    // Where a card is in the phone's screen, in the screen's own pixels (the phone may be drawn smaller), and its
    // corners; null when nothing should grow (no card, no motion, reduced motion).
    function cardRect(card) {
      if (!card || !card.getBoundingClientRect || still || reduce || !screen || !screen.isConnected) return null;
      var r = card.getBoundingClientRect();
      var b = screen.getBoundingClientRect();
      if (!r.width || !b.width || !screen.offsetWidth) return null;
      var k = b.width / screen.offsetWidth;
      var cs = root.getComputedStyle ? root.getComputedStyle(card) : null;
      return {
        top: Math.max(0, (r.top - b.top) / k),
        right: Math.max(0, (b.right - r.right) / k),
        bottom: Math.max(0, (b.bottom - r.bottom) / k),
        left: Math.max(0, (r.left - b.left) / k),
        radius: (cs && parseFloat(cs.borderTopLeftRadius)) || 0
      };
    }
    function switchTab(i, focus) {
      if (i === S.tab) {
        if (S.stack.length)
          go(
            function (s) {
              s.stack = [];
            },
            { page: 'pop', focus: focus }
          );
        return;
      }
      go(
        function (s) {
          s.tab = i;
          s.stack = [];
          s.appSwipe = null;
          s.sheet = null;
        },
        { page: 'tab', focus: focus }
      );
    }
    function openSheet(sheet, from, focus) {
      go(
        function (s) {
          s.sheet = sheet;
          s.alert = null;
          s.appSwipe = null;
          s.ret = from;
        },
        { sheet: true, focus: focus }
      );
    }
    function closeSheet() {
      go({ sheet: null }, { focus: S.ret });
    }
    function openAlert(alert, from, focus) {
      go(
        function (s) {
          s.alert = alert;
          s.sheet = null;
          s.appSwipe = null;
          if (from) s.ret = from;
        },
        { alert: true, focus: focus }
      );
    }
    function closeAlert() {
      go({ alert: null }, { focus: S.ret });
    }
    function openAdd(e) {
      var from = e && e.currentTarget ? e.currentTarget.getAttribute('data-k') : null;
      go(
        function (s) {
          s.draft = blankDraft();
          s.sheet = { kind: 'add' };
          s.alert = null;
          s.appSwipe = null;
          s.ret = from;
        },
        { sheet: true, focus: 'draft-title' }
      );
    }
    // The tasks of the segment on screen, in the user's own order.
    function segment() {
      return S.tasks.filter(function (t) {
        if (S.seg === 2) return t.done;
        return listOf(t) === S.seg && !t.done;
      });
    }
    // A task of the segment goes to another place in it; the tasks of the other segments keep theirs.
    function reorder(from, to, focus) {
      go(
        function (s) {
          var shown = segment();
          var at = shown.map(function (t) {
            return s.tasks.indexOf(t);
          });
          shown.splice(to, 0, shown.splice(from, 1)[0]);
          at.forEach(function (n, i) {
            s.tasks[n] = shown[i];
          });
          s.sheet = null;
          s.appSwipe = null;
        },
        focus ? { focus: focus } : {}
      );
    }
    // The steps a task can take in its segment (-1 up, 1 down), for those who do not drag; none on its own screen.
    function steps(t) {
      var shown = S.tab === 1 && !S.stack.length ? segment() : [];
      var at = shown.indexOf(t);
      return at < 0
        ? []
        : [-1, 1].filter(function (by) {
            return shown[at + by];
          });
    }
    function step(t, by) {
      return function () {
        var at = segment().indexOf(t);
        reorder(at, at + by, 'more-' + t.id);
      };
    }
    function editTask(t) {
      go(
        function (s) {
          s.draft = {
            title: titleOf(t),
            pri: priOf(t),
            date: t.date !== undefined ? t.date : listOf(t) === 0 ? 0 : 1,
            remind: true,
            tried: false,
            edit: t.id
          };
          s.alert = null;
          s.appSwipe = null;
          s.sheet = { kind: 'add' };
        },
        { sheet: true, focus: 'draft-title' }
      );
    }
    function moveTask(t) {
      var was = listOf(t);
      // From the details screen the focus goes back to its key; in the list, the row leaves this segment.
      var focus = S.stack.length ? S.ret : 'seg-' + S.seg;
      go(
        function (s) {
          t.list = was === 0 ? 1 : 0;
          s.sheet = null;
          s.appSwipe = null;
          banner(s, 'moved', { kind: 'list', id: t.id, list: was });
        },
        { focus: focus }
      );
    }
    function removeTask(id) {
      var shown = S.stack.some(function (r) {
        return r.to === 'task' && r.id === id;
      });
      var focus = S.tab === 0 ? 'search' : 'seg-' + S.seg;
      go(
        function (s) {
          s.alert = null;
          s.sheet = null;
          s.appSwipe = null;
          var at = -1;
          for (var i = 0; i < s.tasks.length; i++) if (s.tasks[i].id === id) at = i;
          if (at < 0) return;
          var gone = s.tasks.splice(at, 1)[0];
          s.stack = s.stack.filter(function (r) {
            return !(r.to === 'task' && r.id === id);
          });
          banner(s, 'deleted', { kind: 'restore', at: at, task: gone });
        },
        shown ? { page: 'pop', focus: focus } : { focus: focus }
      );
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      go(function (s) {
        if (u.kind === 'restore') s.tasks.splice(u.at, 0, u.task);
        else if (u.kind === 'remove')
          s.tasks = s.tasks.filter(function (x) {
            return x.id !== u.id;
          });
        else if (u.kind === 'list' && task(u.id)) task(u.id).list = u.list;
        s.banner = 0;
        s.undo = null;
      });
    }
    function startRun(withBanner) {
      go(
        function (s) {
          s.alert = null;
          s.sheet = null;
          s.appSwipe = null;
          s.stack = [];
          s.tab = 0;
          resetRun(s);
          if (withBanner) banner(s, 'out');
        },
        { page: 'fade', focus: 'ob-next' }
      );
    }

    /* ---------- the pages ---------- */

    // A page: the shell's header (iOS's glass round keys over the content, Material's top app bar) and its scrolling
    // content (app.body: pull to refresh where o.onRefresh is given). A tab's page has a large title when the shell's
    // header is large (o.large: the scene puts it in the page, large()), else its title is in the bar; a pushed page
    // (o.back) has its title in the bar.
    function page(name, o) {
      o = o || {};
      var p = el('div', 'mb-page');
      var bar = kit.header(o.title || '', {
        lead: o.lead,
        trail: o.trail,
        back: o.back,
        backK: 'back',
        backIcon: o.back ? backIcon() : null,
        backLabel: T.detail.back,
        titleId: o.titleId,
        size: o.back && shell.header === 'large' ? 'inline' : shell.header
      });
      var back = o.back && bar.querySelector('[data-k="back"]');
      if (back && !md) back.classList.add('mb-back');
      p.appendChild(bar);
      var sc = kit.body(null, { k: name, onRefresh: o.onRefresh });
      if (!quiet && ctx.live)
        sc.addEventListener(
          'scroll',
          function () {
            scrolls[name] = sc.scrollTop;
          },
          { passive: true }
        );
      p.appendChild(sc);
      return { node: p, scroll: sc };
    }
    // A tab's large title, in the page when the shell's header is large (else the bar shows it).
    function large(text) {
      return shell.header === 'large' ? el('h2', C.large, text) : null;
    }
    function put(sc, node) {
      if (node) sc.appendChild(node);
    }

    // place(from, to): the row's list is the user's to order (the Tasks tab); without it the row is a plain one.
    function taskRow(t, place) {
      var li = el('li');
      if (t.done) li.setAttribute('data-done', 'true');
      var row = el('div', 'mb-row');
      var tk = button('mb-tick', null, 'tick-' + t.id);
      tk.setAttribute('role', 'checkbox');
      tk.setAttribute('aria-checked', String(t.done));
      tk.setAttribute('aria-label', titleOf(t));
      var box = el('span', 'mb-box');
      if (t.done) box.appendChild(ctx.icon('check'));
      tk.appendChild(kit.tick(box, t.done, 'task-' + t.id));
      tk.addEventListener('click', function () {
        kit.haptic(t.done ? 'selection' : 'success', 'tick-' + t.id);
        go(function () {
          t.done = !t.done;
        });
      });
      row.appendChild(tk);
      var open = button('mb-open', null, 'open-' + t.id);
      var words = el('span', 'mb-open-text');
      words.appendChild(el('span', 'mb-title', titleOf(t)));
      var meta = el('span', 'mb-meta');
      meta.appendChild(el('span', null, whenOf(t)));
      meta.appendChild(tag(t));
      words.appendChild(meta);
      open.appendChild(words);
      if (!place) chev(open);
      open.addEventListener('click', function () {
        // A row of a list of cards grows into its screen; a plain row pushes.
        push({ to: 'task', id: t.id }, 'open-' + t.id, shell.list === 'cards' ? li : null);
      });
      row.appendChild(open);
      if (!place) {
        li.appendChild(row);
        return li;
      }

      // «⋯», a swipe and a long press (the kit's row). With swipe off in the app shell «⋯» opens the action sheet at
      // once, and the long press stays.
      var swipes = shell.swipe === 'on';
      var more = button('app-row-more mb-more', null, 'more-' + t.id);
      more.setAttribute('aria-label', T.more + ': ' + titleOf(t));
      more.appendChild(ellipsis());
      if (!swipes) {
        more.setAttribute('aria-haspopup', 'dialog');
        more.addEventListener('click', function () {
          openSheet({ kind: 'actions', id: t.id }, 'more-' + t.id, 'act-0');
        });
        row.appendChild(more);
      }
      var later = listOf(t) === 0;
      var said = ': ' + titleOf(t);
      function ask() {
        openAlert({ kind: 'delete', id: t.id }, 'more-' + t.id, 'confirm-cancel');
      }
      var menu = [
        {
          label: T.actions[0],
          icon: glyph('notes', 'settings'),
          run: function () {
            S.ret = 'more-' + t.id;
            editTask(t);
          }
        },
        {
          label: T.actions[later ? 1 : 2],
          icon: ctx.icon('arrow'),
          run: function () {
            moveTask(t);
          }
        }
      ].concat(
        steps(t).map(function (st) {
          return { label: T.order[st > 0 ? 1 : 0], icon: glyph(st > 0 ? 'down' : 'up', 'chevron'), run: step(t, st) };
        }),
        [{ label: T.actions[3], icon: glyph('trash', 'close'), tone: 'danger', run: ask }]
      );
      return kit.swipeRow(row, {
        li: li,
        k: 'task-' + t.id,
        title: titleOf(t),
        more: more,
        menu: menu,
        move: { to: place },
        actions: [
          {
            label: T.swipe[0],
            icon: ellipsis(),
            k: 'swipe-more-' + t.id,
            says: T.more + said,
            popup: true,
            run: function () {
              openSheet({ kind: 'actions', id: t.id }, 'more-' + t.id, 'act-0');
            }
          },
          {
            label: T.swipe[1],
            icon: ctx.icon('arrow'),
            tone: 'info',
            k: 'swipe-move-' + t.id,
            says: T.actions[later ? 1 : 2] + said,
            run: function () {
              moveTask(t);
            }
          },
          {
            label: T.swipe[2],
            icon: glyph('trash', 'close'),
            tone: 'danger',
            k: 'swipe-delete-' + t.id,
            says: T.actions[3] + said,
            popup: true,
            run: ask
          }
        ]
      });
    }

    function homePage() {
      var unread = unreadCount();
      var me = button(C.round + ' mb-me', myName().charAt(0), 'me');
      me.setAttribute('aria-label', T.me);
      me.addEventListener('click', function () {
        switchTab(3, 'tab-3');
      });
      var bell = round(ctx.icon('bell'), T.alertsKey, 'bell', function () {
        switchTab(2, 'tab-2');
      });
      if (unread) bell.appendChild(el('span', 'mb-ping'));
      var hello = fill(T.hello[0], { name: myName() });
      var p = page('home', { lead: [me], trail: [bell, addKey()], title: hello });
      var sc = p.scroll;
      // Today in the app: 30 November 2026, in the identity's calendar and digits.
      sc.appendChild(
        el('p', 'mb-kicker', ctx.date(new Date(2026, 10, 30), { weekday: 'long', day: 'numeric', month: 'long' }))
      );
      put(sc, large(hello));

      var search = el('label', C.search + ' mb-search');
      search.appendChild(ctx.icon('search'));
      var q = key(el('input'), 'search');
      q.type = 'search';
      q.value = S.q;
      q.placeholder = T.search;
      q.setAttribute('aria-label', T.search);
      q.setAttribute('enterkeyhint', 'search');
      q.addEventListener('input', function () {
        var v = q.value;
        ctx.set({ q: v });
      });
      search.appendChild(q);
      if (S.q) {
        var clear = button('mb-clear', null, 'search-clear');
        clear.setAttribute('aria-label', T.clear);
        clear.appendChild(ctx.icon('close'));
        clear.addEventListener('click', function (e) {
          e.preventDefault();
          go({ q: '' }, { focus: 'search' });
        });
        search.appendChild(clear);
      }
      sc.appendChild(search);

      var chips = kit.chips(
        T.chips,
        S.chip,
        function (i) {
          ctx.set({ chip: i });
        },
        { label: T.filter, k: 'chip' }
      );
      // On iOS the chips keep this example's own look (its weight, its press).
      if (!md) {
        chips.classList.add('mb-chips');
        Array.prototype.forEach.call(chips.children, function (c) {
          c.classList.add('mb-chip');
        });
      }
      sc.appendChild(chips);

      var today = S.tasks.filter(function (t) {
        return listOf(t) === 0;
      });
      var done = today.filter(function (t) {
        return t.done;
      }).length;
      var all = done === today.length && today.length > 0;
      var card = ctx.card(fill(T.card[0], { d: ctx.num(done), n: ctx.num(today.length) }), all ? T.card[2] : T.card[1]);
      card.classList.add('mb-card');
      var pct = today.length ? Math.round((done / today.length) * 100) : 0;
      var progress = el('span', 'mb-progress');
      progress.setAttribute('role', 'progressbar');
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', String(today.length));
      progress.setAttribute('aria-valuenow', String(done));
      progress.setAttribute('aria-label', T.today);
      var bar = el('span');
      progress.appendChild(quiet ? bar : kit.fill(bar, 'today', pct));
      if (quiet) bar.style.inlineSize = pct + '%';
      card.appendChild(progress);
      var next = today.filter(function (t) {
        return !t.done;
      })[0];
      var nextKey = recipe(next ? T.card[3] : T.card[4], 'card-next');
      if (next)
        nextKey.addEventListener('click', function () {
          push({ to: 'task', id: next.id }, 'card-next', card);
        });
      else {
        nextKey.setAttribute('aria-haspopup', 'dialog');
        nextKey.addEventListener('click', openAdd);
      }
      card.appendChild(nextKey);
      sc.appendChild(card);

      var section = el('div', 'mb-section');
      section.appendChild(el('h3', null, T.today));
      var seeAll = button('mb-link', T.all, 'see-all');
      seeAll.addEventListener('click', function () {
        go(
          function (s) {
            s.tab = 1;
            s.seg = 0;
          },
          { page: 'tab', focus: 'tab-1' }
        );
      });
      section.appendChild(seeAll);
      sc.appendChild(section);
      var query = S.q.trim().toLowerCase();
      var shown = today.filter(function (t) {
        if (query && titleOf(t).toLowerCase().indexOf(query) === -1) return false;
        if (S.chip === 1) return catOf(t) === 0;
        if (S.chip === 2) return catOf(t) === 1;
        if (S.chip === 3) return t.done;
        return true;
      });
      if (shown.length) {
        var ul = list('mb-tasks');
        shown.forEach(function (t) {
          ul.appendChild(taskRow(t));
        });
        if (!quiet) kit.flow(ul, 'today');
        sc.appendChild(ul);
      } else sc.appendChild(empty(T.empty, 'search'));
      return p.node;
    }

    // The «+» key in a bar (none when the shell's floating key adds a task).
    function addKey() {
      if (fab) return null;
      var add = round(ctx.icon('plus'), T.add, 'add', openAdd);
      add.setAttribute('aria-haspopup', 'dialog');
      return add;
    }
    // Segments that filter (pressed keys in a group); Material's show a check on the chosen one.
    function segs(labels, current, prefix, label, onPick) {
      var seg = el('div', C.seg);
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', label);
      labels.forEach(function (text, i) {
        var b = button(null, null, prefix + '-' + i);
        if (md) b.appendChild(glyph('check', 'check'));
        b.appendChild(el('span', null, text));
        b.setAttribute('aria-pressed', String(current === i));
        b.addEventListener('click', function () {
          if (i !== current) kit.haptic('selection', prefix + '-' + i);
          onPick(i);
        });
        seg.appendChild(b);
      });
      return seg;
    }
    // Pulling a list down (or its «Refresh» key) syncs it: a banner says so.
    function synced(s) {
      banner(s, 'synced');
    }

    function tasksPage() {
      var p = page('tasks', { trail: [addKey()], title: T.tasksTitle, onRefresh: synced });
      var sc = p.scroll;
      put(sc, large(T.tasksTitle));
      sc.appendChild(
        segs(T.segs, S.seg, 'seg', T.tasksTitle, function (i) {
          ctx.set({ seg: i, appSwipe: null });
        })
      );
      var shown = segment();
      if (shown.length) {
        var ul = list('mb-tasks');
        shown.forEach(function (t) {
          ul.appendChild(taskRow(t, reorder));
        });
        if (!quiet) kit.flow(ul, 'tasks-' + S.seg);
        sc.appendChild(ul);
        sc.appendChild(el('p', C.foot, shell.swipe === 'on' ? T.hint : T.hintOff));
      } else sc.appendChild(S.seg === 0 ? empty(T.allDone, 'check') : empty(T.empty, 'calendar'));
      return p.node;
    }

    function taskPage(t) {
      var D = T.detail;
      var more = round(ellipsis(), T.more, 'detail-more', function () {
        openSheet({ kind: 'actions', id: t.id }, 'detail-more', 'act-0');
      });
      more.setAttribute('aria-haspopup', 'dialog');
      var p = page('task-' + t.id, { back: pop, title: D.title, trail: [more] });
      var sc = p.scroll;
      var head = el('div', 'mb-detail-head');
      head.appendChild(tag(t));
      head.appendChild(el('h2', 'mb-detail-title', titleOf(t)));
      sc.appendChild(head);
      var info = list();
      [
        [ctx.icon('clock'), 'info', D.rows[0], whenOf(t)],
        [glyph('calendar', 'home'), 'success', D.rows[1], D.lists[listOf(t)]],
        [glyph('star', 'bell'), 'warning', D.rows[2], T.form.pris[priOf(t)]]
      ].forEach(function (r) {
        var c = cell('div');
        c.appendChild(tile(r[0], r[1]));
        c.appendChild(cellMain(r[2]));
        c.appendChild(el('span', C.value, r[3]));
        item(info, c);
      });
      sc.appendChild(info);
      sc.appendChild(caption(D.sub));
      var subs = S.sub[t.id] || [true, false];
      var sl = list('mb-subs');
      D.subs.forEach(function (label, i) {
        var c = cell('button', 'sub-' + i);
        c.setAttribute('role', 'checkbox');
        c.setAttribute('aria-checked', String(subs[i]));
        var box = el('span', 'mb-box');
        if (subs[i]) box.appendChild(ctx.icon('check'));
        c.appendChild(kit.tick(box, subs[i], 'sub-' + t.id + '-' + i));
        c.appendChild(cellMain(label));
        c.addEventListener('click', function () {
          kit.haptic('selection', 'sub-' + i);
          go(function (st) {
            var l = (st.sub[t.id] = (st.sub[t.id] || [true, false]).slice());
            l[i] = !l[i];
          });
        });
        var li = item(sl, c);
        if (subs[i]) li.setAttribute('data-done', 'true');
      });
      sc.appendChild(sl);
      sc.appendChild(caption(D.notes));
      var nl = list();
      item(nl, el('div', 'mb-note', D.note));
      sc.appendChild(nl);
      var done = button(
        C.btn + ' ' + C.wide + ' mb-wide' + (t.done ? ' ' + C.tonal : ''),
        T.tick[t.done ? 1 : 0],
        'detail-done'
      );
      done.addEventListener('click', function () {
        kit.haptic(t.done ? 'selection' : 'success', 'detail-done');
        go(function () {
          t.done = !t.done;
        });
      });
      sc.appendChild(done);
      var dl = list();
      var del = cell('button', 'detail-delete', 'mb-danger');
      del.textContent = D.delete;
      del.setAttribute('aria-haspopup', 'dialog');
      del.addEventListener('click', function () {
        openAlert({ kind: 'delete', id: t.id }, 'detail-delete', 'confirm-cancel');
      });
      item(dl, del);
      sc.appendChild(dl);
      return p.node;
    }

    function alertsPage() {
      var unread = unreadCount();
      var all = button(C.pill, T.readAll, 'read-all');
      all.disabled = !unread;
      all.addEventListener('click', function () {
        go(function (st) {
          st.read = st.read.map(function () {
            return true;
          });
        });
      });
      var p = page('alerts', { trail: [all], title: T.alertsTitle, onRefresh: synced });
      var sc = p.scroll;
      put(sc, large(T.alertsTitle));
      sc.appendChild(
        segs(T.aseg, S.aseg, 'aseg', T.alertsTitle, function (i) {
          ctx.set({ aseg: i });
        })
      );
      var ul = list('mb-alerts');
      T.alerts.forEach(function (a, i) {
        if (S.aseg === 1 && S.read[i]) return;
        var c = cell('button', 'alert-' + i, 'mb-alert');
        if (!S.read[i]) {
          var dot = el('span', 'mb-unread');
          dot.setAttribute('role', 'img');
          dot.setAttribute('aria-label', T.unread);
          c.appendChild(dot);
        }
        c.appendChild(avatar(a[0], FACES[i]));
        var m = el('span', C.main);
        var line = el('span');
        line.appendChild(el('strong', null, a[1]));
        line.appendChild(document.createTextNode(' ' + say(a[2], ALERT_N[i])));
        m.appendChild(line);
        m.appendChild(el('span', C.sub, say(a[3], ALERT_N[i])));
        c.appendChild(m);
        c.addEventListener('click', function () {
          go(function (st) {
            st.read[i] = true;
          });
        });
        var li = item(ul, c);
        if (S.read[i]) li.setAttribute('data-read', 'true');
      });
      if (ul.childNodes.length) sc.appendChild(ul);
      else sc.appendChild(empty(T.noUnread, 'bell'));
      return p.node;
    }

    function accountPage() {
      var A = T.account;
      var P = S.prefs;
      var p = page('account', { title: A.title });
      var sc = p.scroll;
      put(sc, large(A.title));
      var pl = list();
      var prof = cell('button', 'profile', 'mb-profile');
      prof.appendChild(avatar(myName().charAt(0)));
      var pm = el('span', C.main);
      pm.appendChild(el('strong', null, myName()));
      var mail = el('span', C.sub);
      mail.appendChild(el('bdi', null, A.profile[0]));
      pm.appendChild(mail);
      pm.appendChild(el('span', C.sub, A.profile[1]));
      prof.appendChild(pm);
      chev(prof);
      prof.addEventListener('click', function () {
        push({ to: 'profile' }, 'profile');
      });
      item(pl, prof);
      sc.appendChild(pl);
      sc.appendChild(caption(A.group));
      var sl = list();
      function flip(name) {
        return function () {
          go(function (st) {
            st.prefs[name] = !st.prefs[name];
          });
        };
      }
      item(sl, switchCell(P.notif, A.rows[0], null, 'pref-notif', ctx.icon('bell'), 'danger', flip('notif')));
      item(sl, switchCell(P.badge, A.rows[1], null, 'pref-badge', glyph('notes', 'check'), 'info', flip('badge')));
      item(sl, switchCell(P.sync, A.rows[2], say(A.synced, 3), 'pref-sync', ctx.icon('undo'), 'success', flip('sync')));
      var lang = cell('button', 'pref-lang');
      lang.appendChild(tile(glyph('browser', 'settings')));
      lang.appendChild(cellMain(A.rows[3]));
      lang.appendChild(el('span', C.value, A.langs[P.lang]));
      chev(lang);
      lang.addEventListener('click', function () {
        push({ to: 'lang' }, 'pref-lang');
      });
      item(sl, lang);
      sc.appendChild(sl);
      var il = list();
      var intro = cell('button', 'pref-intro');
      intro.appendChild(tile(ctx.icon('play'), 'secondary'));
      intro.appendChild(cellMain(A.intro));
      chev(intro);
      intro.addEventListener('click', function () {
        startRun(false);
      });
      item(il, intro);
      sc.appendChild(il);
      var ol = list();
      var out = cell('button', 'sign-out', 'mb-danger');
      out.textContent = A.out;
      out.setAttribute('aria-haspopup', 'dialog');
      out.addEventListener('click', function () {
        openAlert({ kind: 'signout' }, 'sign-out', 'out-cancel');
      });
      item(ol, out);
      sc.appendChild(ol);
      sc.appendChild(el('p', 'mb-version', say(A.version, 2.4)));
      return p.node;
    }

    function langPage() {
      var A = T.account;
      var p = page('lang', { back: pop, title: A.langTitle, titleId: 'mb-lang-title' });
      var sc = p.scroll;
      var group = el('div', 'mb-gap-top');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-labelledby', 'mb-lang-title');
      var ul = list(md ? null : 'ios-list--plain', md ? 'plain' : null);
      var keys = A.langs.map(function (l, i) {
        var c = cell('button', 'lang-' + i);
        c.appendChild(cellMain(l));
        if (S.prefs.lang === i) {
          var tick = el('span', 'mb-check');
          tick.setAttribute('aria-hidden', 'true');
          tick.appendChild(ctx.icon('check'));
          c.appendChild(tick);
        }
        c.addEventListener('click', function () {
          pick(i);
        });
        item(ul, c);
        return c;
      });
      function pick(i, moved) {
        go(
          function (st) {
            st.prefs.lang = i;
          },
          moved ? { focus: 'lang-' + i } : {}
        );
      }
      radios(keys, S.prefs.lang, pick, true);
      group.appendChild(ul);
      sc.appendChild(group);
      sc.appendChild(el('p', C.foot, A.langFoot));
      return p.node;
    }

    function profilePage() {
      var R = T.profile;
      var p = page('profile', { back: pop, title: R.title });
      var sc = p.scroll;
      var hero = el('div', 'mb-hero');
      hero.appendChild(avatar(myName().charAt(0)));
      hero.appendChild(el('strong', null, myName()));
      var mail = el('span', 'mb-hero-sub');
      mail.appendChild(el('bdi', null, T.account.profile[0]));
      hero.appendChild(mail);
      sc.appendChild(hero);
      var ul = list(md ? null : 'ios-list--plain', md ? 'plain' : null);
      var name = cell('label', null, 'mb-field');
      name.appendChild(el('span', 'mb-field-label', R.fields[0]));
      var input = key(el('input', 'mb-input'), 'me-name');
      input.type = 'text';
      input.autocomplete = 'name';
      input.value = S.name === null ? T.hello[1] : S.name;
      input.placeholder = T.hello[1];
      input.addEventListener('input', function () {
        var v = input.value;
        ctx.set({ name: v });
      });
      name.appendChild(input);
      item(ul, name);
      [
        [R.fields[1], T.account.profile[0]],
        [R.fields[2], ctx.tel('0551234567')]
      ].forEach(function (r) {
        var c = cell('div');
        c.appendChild(el('span', 'mb-field-label', r[0]));
        var v = el('span', C.value);
        v.appendChild(typeof r[1] === 'string' ? el('bdi', null, r[1]) : r[1]);
        v.setAttribute('dir', 'ltr');
        c.appendChild(v);
        item(ul, c);
      });
      sc.appendChild(ul);
      sc.appendChild(el('p', C.foot, R.foot));
      return p.node;
    }

    /* ---------- the first run ---------- */

    function runPage(step) {
      var O = T.onboarding;
      var p = el('div', 'mb-page mb-run');
      var top = el('div', 'mb-run-top');
      var body = el('div', 'mb-run-body');
      body.setAttribute('data-scroll', 'run-' + step);
      var foot = el('div', 'mb-run-foot');
      if (step === 0) {
        top.appendChild(el('span'));
        var skip = button('mb-skip', O.skip, 'ob-skip');
        skip.addEventListener('click', function () {
          go({ flow: 1 }, { page: 'push', focus: 'ob-phone' });
        });
        top.appendChild(skip);
        var slide = O.slides[S.slide];
        var art = el('div', 'mb-art');
        art.setAttribute('aria-hidden', 'true');
        if (fx.slide || fx.page) art.setAttribute('data-enter', 'true');
        var disc = el('span');
        disc.appendChild(ctx.icon(SLIDE_ICONS[S.slide]));
        art.appendChild(disc);
        body.appendChild(art);
        body.appendChild(el('h2', 'mb-run-title', slide[0]));
        body.appendChild(el('p', 'mb-run-text', slide[1]));
        if (fx.slide) body.setAttribute('data-enter', 'true');
        // A swipe across the slide turns it.
        body.setAttribute('data-swipe', 'true');
        body.setAttribute('data-center', 'true');
        var from = null;
        body.addEventListener('pointerdown', function (e) {
          from = e.clientX;
        });
        body.addEventListener('pointerup', function (e) {
          if (from === null) return;
          var dx = e.clientX - from;
          from = null;
          if (Math.abs(dx) < 40) return;
          var to = S.slide + ((rtl ? dx > 0 : dx < 0) ? 1 : -1);
          if (to >= 0 && to < O.slides.length) go({ slide: to }, { slide: true });
        });
        var dots = el('div', 'mb-dots');
        O.slides.forEach(function (sl, i) {
          var d = button(null, null, 'ob-dot-' + i);
          d.setAttribute('aria-label', O.slideLabel + ' ' + ctx.num(i + 1));
          if (i === S.slide) d.setAttribute('aria-current', 'step');
          d.addEventListener('click', function () {
            if (i !== S.slide) go({ slide: i }, { slide: true });
          });
          dots.appendChild(d);
        });
        foot.appendChild(dots);
        var last = S.slide === O.slides.length - 1;
        var next = button(C.btn + ' ' + C.wide, last ? O.start : O.next, 'ob-next');
        next.addEventListener('click', function () {
          if (last) go({ flow: 1 }, { page: 'push', focus: 'ob-phone' });
          else go({ slide: S.slide + 1 }, { slide: true });
        });
        foot.appendChild(next);
      } else if (step === 1) {
        var P = O.phone;
        top.appendChild(
          backKey(function () {
            go({ flow: 0 }, { page: 'pop', focus: 'ob-next' });
          }, 'ob-back')
        );
        body.appendChild(el('h2', 'mb-run-title', P[0]));
        body.appendChild(el('p', 'mb-run-text', P[1]));
        var lab = el('label', C.caption + ' mb-foot-gap', P[2]);
        lab.setAttribute('for', 'mb-ob-phone');
        body.appendChild(lab);
        var ul = list();
        var field = cell('div', null, 'mb-field');
        field.setAttribute('dir', 'ltr');
        field.appendChild(el('span', 'mb-prefix', '+966'));
        var num = key(el('input', 'mb-input'), 'ob-phone');
        num.id = 'mb-ob-phone';
        num.type = 'tel';
        num.setAttribute('inputmode', 'numeric');
        num.autocomplete = 'tel-national';
        num.maxLength = 9;
        num.placeholder = P[3];
        num.value = S.phone;
        var wrong = S.phoneTried && !/^5\d{8}$/.test(S.phone);
        if (wrong) {
          num.setAttribute('aria-invalid', 'true');
          num.setAttribute('aria-describedby', 'mb-ob-err');
          field.setAttribute('data-bad', 'true');
        }
        num.addEventListener('input', function () {
          var v = num.value.replace(/\D/g, '');
          ctx.set({ phone: v });
        });
        num.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            sendCode();
          }
        });
        field.appendChild(num);
        item(ul, field);
        body.appendChild(ul);
        if (wrong) {
          var err = el('p', C.foot + ' mb-error', P[4]);
          err.id = 'mb-ob-err';
          body.appendChild(err);
        }
        var send = button(C.btn + ' ' + C.wide, P[5], 'ob-send');
        if (S.sending) busy(send, P[6]);
        send.addEventListener('click', sendCode);
        foot.appendChild(send);
        foot.appendChild(el('p', 'mb-terms', P[7]));
      } else if (step === 2) {
        var CO = O.code;
        top.appendChild(
          backKey(function () {
            go(
              function (s) {
                s.flow = 1;
                s.code = ['', '', '', ''];
                s.checking = false;
                s.waitId++;
                s.wait = 0;
              },
              { page: 'pop', focus: 'ob-phone' }
            );
          }, 'ob-back')
        );
        body.appendChild(el('h2', 'mb-run-title', CO[0]));
        var sent = el('p', 'mb-run-text', CO[1] + ' ');
        sent.appendChild(ctx.tel(S.phone));
        body.appendChild(sent);
        var boxes = el('div', 'mb-code');
        boxes.setAttribute('dir', 'ltr');
        S.code.forEach(function (d, i) {
          var c = key(el('input'), 'code-' + i);
          c.type = 'text';
          c.setAttribute('inputmode', 'numeric');
          c.maxLength = 1;
          c.value = d;
          c.autocomplete = 'one-time-code';
          c.setAttribute('aria-label', CO[2] + ' ' + ctx.num(i + 1) + ' ' + CO[3] + ' ' + ctx.num(4));
          if (d) c.setAttribute('data-filled', 'true');
          c.disabled = S.checking;
          c.addEventListener('input', function () {
            var v = c.value.replace(/\D/g, '').slice(-1);
            var full = false;
            go(
              function (s) {
                s.code[i] = v;
                full = s.code.every(Boolean) && !s.checking;
                if (full) s.checking = true;
              },
              v && i < 3 ? { focus: 'code-' + (i + 1) } : {}
            );
            if (full)
              ctx.later(800, function (s) {
                if (!s.checking || s.flow !== 2) return;
                s.checking = false;
                s.flow = 3;
                s.waitId++;
                s.fx = { page: 'push', from: { flow: 2 }, focus: 'ob-start' };
              });
          });
          c.addEventListener('keydown', function (e) {
            if (e.key === 'Backspace' && !c.value && i > 0) {
              e.preventDefault();
              go(
                function (s) {
                  s.code[i - 1] = '';
                },
                { focus: 'code-' + (i - 1) }
              );
            }
          });
          boxes.appendChild(c);
        });
        body.appendChild(boxes);
        body.appendChild(el('p', 'mb-run-text mb-center', S.checking ? CO[7] : CO[4]));
        if (S.wait > 0) {
          var w = el(
            'p',
            'mb-center',
            CO[5] + ' ' + ctx.num(0) + ':' + (S.wait < 10 ? ctx.num(0) : '') + ctx.num(S.wait)
          );
          w.setAttribute('aria-live', 'polite');
          foot.appendChild(w);
        } else {
          var again = button(C.btn + ' ' + C.text, CO[6], 'ob-resend');
          again.addEventListener('click', countdown);
          foot.appendChild(again);
        }
        var change = button(C.btn + ' ' + C.text, CO[8], 'ob-change');
        change.addEventListener('click', function () {
          go(
            function (s) {
              s.flow = 1;
              s.code = ['', '', '', ''];
              s.checking = false;
              s.waitId++;
              s.wait = 0;
            },
            { page: 'pop', focus: 'ob-phone' }
          );
        });
        foot.appendChild(change);
      } else {
        var W = O.welcome;
        top.appendChild(el('span'));
        body.setAttribute('data-center', 'true');
        var mark = el('span', 'mb-mark');
        mark.setAttribute('aria-hidden', 'true');
        mark.appendChild(ctx.icon('check'));
        body.appendChild(mark);
        body.appendChild(el('h2', 'mb-run-title mb-center', W[0]));
        body.appendChild(el('p', 'mb-run-text mb-center', W[1]));
        var goKey = button(C.btn + ' ' + C.wide, W[2], 'ob-start');
        goKey.addEventListener('click', function () {
          go(
            function (s) {
              s.flow = null;
              s.tab = 0;
              s.stack = [];
              s.sheet = null;
              s.alert = null;
            },
            { page: 'fade', focus: 'tab-0' }
          );
        });
        foot.appendChild(goKey);
        var restart = button(C.btn + ' ' + C.text, W[3], 'ob-restart');
        restart.addEventListener('click', function () {
          go(resetRun, { page: 'fade', focus: 'ob-next' });
        });
        foot.appendChild(restart);
      }
      p.appendChild(top);
      p.appendChild(body);
      p.appendChild(foot);
      return p;
    }
    function countdown() {
      var id = S.waitId + 1;
      go({ wait: 30, waitId: id });
      (function tick() {
        ctx.later(1000, function (s) {
          if (s.waitId !== id || s.wait <= 0) return;
          s.wait--;
          if (s.wait > 0) tick();
        });
      })();
    }
    function sendCode() {
      if (S.sending) return;
      if (!/^5\d{8}$/.test(S.phone)) {
        go({ phoneTried: true }, { focus: 'ob-phone' });
        return;
      }
      go({ sending: true });
      ctx.later(700, function (s) {
        if (!s.sending) return;
        s.sending = false;
        s.flow = 2;
        s.code = ['', '', '', ''];
        s.fx = { page: 'push', from: { flow: 1 }, focus: 'code-0' };
      });
      ctx.later(720, function (s) {
        if (s.flow === 2) countdown();
      });
    }

    /* ---------- the overlays ---------- */

    // A task's actions: iOS's action sheet (its own scrim, a group of keys and «Cancel»), Material's bottom sheet with
    // a list. → the nodes to put on the screen
    function actionSheet() {
      var t = task(S.sheet.id);
      if (!t) return null;
      var later = listOf(t) === 0;
      var labels = [T.actions[0], T.actions[later ? 1 : 2], T.actions[3]];
      function act(i) {
        if (i === 0) editTask(t);
        else if (i === 1) moveTask(t);
        else
          go(
            function (s) {
              s.sheet = null;
              s.alert = { kind: 'delete', id: t.id };
            },
            { alert: true, focus: 'confirm-cancel' }
          );
      }
      // In the list it is opened from, the task can also go one place up or down (what dragging it does).
      var moves = steps(t).map(function (by) {
        return {
          title: T.order[by > 0 ? 1 : 0],
          icon: glyph(by > 0 ? 'down' : 'up', 'chevron'),
          k: by > 0 ? 'act-down' : 'act-up',
          run: step(t, by)
        };
      });
      var rowsOf = labels.map(function (label, i) {
        return {
          title: label,
          icon: [glyph('notes', 'settings'), ctx.icon('arrow'), glyph('trash', 'close')][i],
          k: 'act-' + i,
          run: function () {
            act(i);
          }
        };
      });
      rowsOf.splice.apply(rowsOf, [2, 0].concat(moves));
      if (md) {
        var rows = kit.list(rowsOf, { style: 'plain', k: 'act' });
        rows.querySelector('[data-k="act-2"]').setAttribute('data-danger', 'true');
        return [
          kit.sheet(rows, {
            title: titleOf(t),
            k: 'act',
            kind: 'half',
            closeK: 'act-cancel',
            closeLabel: T.actions[4],
            onClose: closeSheet
          })
        ];
      }
      var dim = el('div', 'ios-dim');
      dim.setAttribute('aria-hidden', 'true');
      if (fx.sheet) dim.setAttribute('data-enter', 'true');
      dim.addEventListener('click', closeSheet);
      var box = el('div', 'mb-actions');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'mb-sheet-title');
      if (fx.sheet) box.setAttribute('data-enter', 'true');
      var g = el('div', 'mb-actions-group');
      var head = el('p', 'mb-actions-title', titleOf(t));
      head.id = 'mb-sheet-title';
      g.appendChild(head);
      rowsOf.forEach(function (a) {
        var b = button('mb-action', a.title, a.k);
        if (a.k === 'act-2') b.setAttribute('data-danger', 'true');
        b.addEventListener('click', a.run);
        g.appendChild(b);
      });
      box.appendChild(g);
      var cg = el('div', 'mb-actions-group');
      var cancel = button('mb-action mb-action--cancel', T.actions[4], 'act-cancel');
      cancel.addEventListener('click', closeSheet);
      cg.appendChild(cancel);
      box.appendChild(cg);
      return [dim, box];
    }

    function addSheet() {
      var F = T.form;
      var D = S.draft;
      var editing = !!D.edit;
      var body = el('div', 'mb-fields');

      var lab = el('label', C.caption, F.name);
      lab.setAttribute('for', 'mb-draft-title');
      body.appendChild(lab);
      var nl = list('mb-one');
      var field = cell('div', null, 'mb-field');
      var input = key(el('input', 'mb-input'), 'draft-title');
      input.id = 'mb-draft-title';
      input.type = 'text';
      input.value = D.title;
      input.placeholder = F.hint;
      input.autocomplete = 'off';
      input.setAttribute('enterkeyhint', 'done');
      var bad = D.tried && !D.title.trim();
      if (bad) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'mb-draft-err');
        field.setAttribute('data-bad', 'true');
        if (fx.refused) kit.shake(nl);
      }
      input.addEventListener('input', function () {
        var v = input.value;
        if (bad && v.trim())
          ctx.set(function (s) {
            s.draft.title = v;
            s.draft.tried = false;
          });
        else
          ctx.keep(function (s) {
            s.draft.title = v;
          });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          save();
        }
      });
      field.appendChild(input);
      item(nl, field);
      body.appendChild(nl);
      if (bad) {
        var err = el('p', C.foot + ' mb-error', F.error);
        err.id = 'mb-draft-err';
        body.appendChild(err);
      }
      function choices(labelText, items, current, prefix, setTo) {
        var l = caption(labelText, 'mb-' + prefix + '-label');
        body.appendChild(l);
        var seg = el('div', C.seg);
        seg.setAttribute('role', 'radiogroup');
        seg.setAttribute('aria-labelledby', l.id);
        var keys = items.map(function (it, i) {
          var b = button(null, null, prefix + '-' + i);
          if (md) b.appendChild(glyph('check', 'check'));
          b.appendChild(el('span', null, it));
          b.addEventListener('click', function () {
            pick(i);
          });
          seg.appendChild(b);
          return b;
        });
        function pick(i, moved) {
          if (i !== current) kit.haptic('selection', prefix + '-' + i);
          go(
            function (s) {
              setTo(s, i);
            },
            moved ? { focus: prefix + '-' + i } : {}
          );
        }
        radios(keys, current, pick, false);
        body.appendChild(seg);
      }
      choices(F.pri, F.pris, D.pri, 'pri', function (s, i) {
        s.draft.pri = i;
      });
      choices(F.date, F.dates, D.date, 'date', function (s, i) {
        s.draft.date = i;
      });
      var rl = list();
      item(
        rl,
        switchCell(D.remind, F.remind, F.remindSub, 'draft-remind', ctx.icon('clock'), 'warning', function () {
          go(function (s) {
            s.draft.remind = !s.draft.remind;
          });
        })
      );
      body.appendChild(rl);
      var sheet = kit.sheet(body, {
        title: F.title[editing ? 1 : 0],
        k: 'draft',
        closeK: 'draft-cancel',
        closeLabel: F.cancel,
        onClose: closeSheet,
        actions: [{ label: F.save[editing ? 1 : 0], icon: 'check', k: 'draft-save', run: save }]
      });
      sheet.querySelector('[data-k="draft-save"]').classList.add('mb-confirm');
      return [entering(sheet, fx.sheet)];

      function save() {
        var name = (S.draft.title || '').trim();
        if (!name) {
          kit.haptic('warning', 'draft-save');
          go(
            function (s) {
              s.draft.tried = true;
            },
            { focus: 'draft-title', refused: true }
          );
          return;
        }
        var d = S.draft;
        if (d.edit) {
          go(
            function (s) {
              var t = task(d.edit);
              if (t) {
                t.title = name;
                t.pri = d.pri;
                t.date = d.date;
                t.list = d.date === 0 ? 0 : 1;
                t.cat = d.pri === 2 ? 0 : catOf(t) === 0 ? 1 : catOf(t);
              }
              s.sheet = null;
              banner(s, 'saved');
            },
            { focus: S.ret }
          );
          return;
        }
        var id = S.seq;
        go(
          function (s) {
            s.tasks.unshift({
              id: id,
              title: name,
              pri: d.pri,
              date: d.date,
              list: d.date === 0 ? 0 : 1,
              cat: d.pri === 2 ? 0 : 1,
              done: false
            });
            s.seq++;
            s.sheet = null;
            banner(s, 'added', { kind: 'remove', id: id });
          },
          { focus: S.ret }
        );
      }
    }
    // An overlay from the kit (its scrim and its sheet or dialog) plays its entrance only when it opens.
    function entering(overlay, on) {
      if (on)
        Array.prototype.forEach.call(overlay.children, function (n) {
          n.setAttribute('data-enter', 'true');
        });
      return overlay;
    }

    function alertBox() {
      var a = S.alert;
      var out = a.kind === 'signout';
      if (!out && !task(a.id)) return null;
      var words = out ? T.account.outAlert : T.confirm;
      // iOS's alert or Material's dialog (the kit's), with its scrim.
      return entering(
        kit.alert(
          words[0],
          words[1],
          [
            { label: words[3], tone: 'cancel', k: out ? 'out-cancel' : 'confirm-cancel', run: closeAlert },
            {
              label: words[2],
              tone: 'danger',
              k: out ? 'out-confirm' : 'confirm-delete',
              run: function () {
                kit.haptic('warning');
                if (out) startRun(true);
                else removeTask(a.id);
              }
            }
          ],
          { k: 'mb-alert', onClose: closeAlert }
        ),
        fx.alert
      );
    }

    // What was done, said once: iOS's banner at the top (with «Undo» where it applies), Material's snackbar.
    function bannerNode() {
      var said = T.banner[S.bannerKind] || '';
      if (md) {
        var snack = kit.toast(said, S.undo ? { action: { label: T.undo, k: 'undo', run: undo } } : {});
        if (fx.banner) snack.setAttribute('data-enter', 'true');
        else if (S.bannerOut) snack.setAttribute('data-leave', 'true');
        return snack;
      }
      var b = el('div', 'ios-banner');
      b.setAttribute('role', 'status');
      if (fx.banner) b.setAttribute('data-enter', 'true');
      else if (S.bannerOut) b.setAttribute('data-leave', 'true');
      var icon = el('span', 'mb-banner-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(ctx.icon('check'));
      b.appendChild(icon);
      var words = el('span', 'mb-banner-text');
      var head = el('span', 'mb-banner-head');
      head.appendChild(el('strong', null, T.app));
      head.appendChild(el('span', null, T.now));
      words.appendChild(head);
      words.appendChild(el('span', null, said));
      b.appendChild(words);
      if (S.undo) {
        var u = button('mb-undo', T.undo, 'undo');
        u.addEventListener('click', undo);
        b.appendChild(u);
      }
      return b;
    }

    // The shell's navigation: iOS's floating tab bar, Material's navigation bar (with the floating «Add a task»), a
    // drawer opened from the header, or tabs under it. The count of unread alerts sits on the Alerts tab.
    function tabBar() {
      var unread = unreadCount();
      return kit.nav(
        T.tabs.map(function (label, i) {
          return { label: label, icon: TAB_ICONS[i], k: 'tab-' + i, badge: i === 2 && S.prefs.badge ? unread : 0 };
        }),
        S.tab,
        function (i) {
          switchTab(i);
        },
        {
          label: T.app,
          title: T.app,
          fab: {
            label: T.add,
            icon: 'plus',
            k: 'add',
            run: function (e) {
              openAdd(e);
            }
          }
        }
      );
    }

    /* ---------- the screen ---------- */

    // How long a move takes and its curve, as the app shape says: iOS's own push and zoom, Material's shared axis and
    // container transform, or the identity's spring (pop: its base time and exit curve).
    function moveOf(page, zooming) {
      var P = shell.platform;
      if (P === 'android') return { ms: 300, easing: 'cubic-bezier(0.2, 0, 0, 1)' };
      if (P === 'unified' && motion && !still) {
        if (page === 'pop')
          return { ms: motion.duration.base, easing: 'cubic-bezier(' + motion.easing.exit.join(', ') + ')' };
        if (spring && spring.ms) return { ms: spring.ms, easing: spring.easing };
      }
      return { ms: zooming ? 500 : page === 'pop' ? 400 : 450, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' };
    }
    // The card's rectangle grows to the whole screen (open), or the page shrinks back into it (back); the page under
    // dims a little while it is covered.
    function grow(z, page, under, open, m) {
      if (!page || !page.animate) return;
      var card =
        'inset(' + z.top + 'px ' + z.right + 'px ' + z.bottom + 'px ' + z.left + 'px round ' + z.radius + 'px)';
      var full = 'inset(0px 0px 0px 0px round 0px)';
      // The page and the card cross-fade at the card's end of the move (its first or last third).
      var frames = open
        ? [
            { clipPath: card, opacity: 0 },
            { opacity: 1, offset: 0.3 },
            { clipPath: full, opacity: 1 }
          ]
        : [
            { clipPath: full, opacity: 1 },
            { opacity: 1, offset: 0.7 },
            { clipPath: card, opacity: 0 }
          ];
      page.animate(frames, { duration: m.ms, easing: m.easing, fill: open ? 'none' : 'forwards' });
      if (under && under.animate) {
        var dim = [{ filter: 'brightness(1)' }, { filter: 'brightness(0.9)' }];
        under.animate(open ? dim : dim.slice().reverse(), {
          duration: m.ms,
          easing: m.easing,
          fill: open ? 'forwards' : 'none'
        });
      }
    }

    function build(d) {
      if (d.flow !== undefined && d.flow !== null) return runPage(d.flow);
      if (d.to === 'task') {
        var t = task(d.id);
        return t ? taskPage(t) : null;
      }
      if (d.to === 'lang') return langPage();
      if (d.to === 'profile') return profilePage();
      return [homePage, tasksPage, alertsPage, accountPage][d.tab || 0]();
    }
    // The page that leaves keeps nothing that names it: no keys, ids or scroll names of its own.
    function silence(node) {
      [node].concat(Array.prototype.slice.call(node.querySelectorAll('*'))).forEach(function (n) {
        ['data-k', 'id', 'for', 'aria-labelledby', 'aria-describedby', 'data-scroll', 'data-enter'].forEach(
          function (a) {
            n.removeAttribute(a);
          }
        );
      });
    }

    screen = kit.screen({ grouped: S.flow === null, className: 'mb-screen' });
    var cur = build(here());
    if (!cur) {
      S.stack = [];
      cur = build(here());
    }
    // A card that opens grows into its page, and the page shrinks back into it (script below, not the slide).
    var zoom = ctx.live && !reduce && !still && fx.zoom && (fx.page === 'push' || fx.page === 'pop') ? fx.zoom : null;
    var move = moveOf(fx.page, !!zoom);
    if (fx.page) cur.setAttribute('data-enter', zoom ? (fx.page === 'push' ? 'zoom' : 'zoom-under') : fx.page);
    var curScroll = cur.querySelector('[data-scroll]');
    var curName = curScroll && curScroll.getAttribute('data-scroll');
    if (fx.page === 'push' && curName) scrolls[curName] = 0;
    var leave = null;
    var leaveScroll = null;
    if (ctx.live && fx.from && (fx.page === 'push' || fx.page === 'pop')) {
      quiet = true;
      leave = build(fx.from);
      quiet = false;
      if (leave) {
        var ls = leave.querySelector('[data-scroll]');
        if (ls) leaveScroll = [ls, ls.getAttribute('data-scroll')];
        silence(leave);
        leave.classList.add('mb-leave');
        leave.setAttribute('data-leave', zoom ? 'zoom' : fx.page);
        leave.setAttribute('aria-hidden', 'true');
        leave.setAttribute('inert', '');
        // The page that leaves goes once the move is over (a slow spring takes longer than the system's push).
        ctx.later(Math.max(480, move.ms + 60), function () {});
      }
    }
    if (leave && fx.page === 'push') screen.appendChild(leave);
    screen.appendChild(cur);
    if (leave && fx.page === 'pop') screen.appendChild(leave);
    if (S.flow === null) screen.appendChild(tabBar());

    if (S.sheet && S.flow === null)
      ((S.sheet.kind === 'actions' ? actionSheet() : addSheet()) || []).forEach(function (n) {
        screen.appendChild(n);
      });
    if (S.alert) {
      var box = alertBox();
      if (box) screen.appendChild(box);
    }
    // Material's snackbar waits while a sheet or a dialog covers the screen (iOS's banner shows over them).
    if (S.banner && !(md && (S.sheet || S.alert))) screen.appendChild(bannerNode());

    // Esc closes the top overlay (the alert, the sheet); the engine keeps it otherwise. The kit's sheets, dialogs and
    // row actions close themselves.
    screen.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (S.alert) closeAlert();
      else if (S.sheet) closeSheet();
      else return;
      e.preventDefault();
    });

    var out = kit.frame({ screen: screen, label: T.app });

    // Once the drawing is on screen: a page that comes back shows where it was left, the focus moves, the
    // progress bar grows from where it was.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!out.isConnected) return;
        if ((fx.page === 'pop' || fx.page === 'tab') && curScroll && scrolls[curName])
          curScroll.scrollTop = scrolls[curName];
        if (leaveScroll) leaveScroll[0].scrollTop = scrolls[leaveScroll[1]] || 0;
        if (zoom)
          grow(zoom, fx.page === 'push' ? cur : leave, fx.page === 'push' ? leave : cur, fx.page === 'push', move);
        if (fx.focus) {
          var n = out.getRootNode().querySelector('[data-k="' + fx.focus + '"]');
          if (n) n.focus({ preventScroll: true });
        }
        after.forEach(function (f) {
          f();
        });
      });
    return out;
  }

  H.scenes.mobile = { css: CSS, render: render, text: TEXT, start: start, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);
