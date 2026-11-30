/*
 * Preview scene: a phone app that works (task 2.7, R-028/R-034; a working prototype on the owner's request,
 * 2026-11-30: «as if it were a real experience»). Browser: window.Hawiya.scenes.mobile.
 *
 * Two phones, side by side where they fit and one under the other on a narrow preview:
 *   1. the app: a tab bar (Home, Tasks, Alerts with its unread count, Account) that switches screens.
 *      Home: the greeting, a search that filters the tasks as it is typed, filter chips, the progress card, today's
 *      tasks (the tick marks one done and the progress follows; a tap opens its details, with a back key).
 *      Tasks: today / upcoming / done, and «⋯» on a task for an action sheet (edit, move, delete after a confirm).
 *      The add key opens a sheet with the new task's form; adding shows a snackbar with «Undo».
 *      Alerts: unread dots, a tap marks one read, «Mark all as read». Account: the profile, settings rows with
 *      values and switches that switch, the language in a sheet, and signing out after a confirm.
 *      Sheets rise inside the phone over a veil; Esc or the veil closes them.
 *   2. the first run: three onboarding slides (dots, next, skip), the phone number, a four-box code that moves on as
 *      it is typed (with a resend timer), then a welcome screen.
 * An approximate layout in fixed-width frames (plan.md: not a device simulation); the tool shows the "approximate"
 * label next to the scene keys. Sample content in both preview languages, text-only DOM, logical properties,
 * only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var live = { root: null }; // the example's root while it is on screen (see focusKey)

  var TEXT = {
    ar: {
      time: '9:41',
      phones: ['تطبيق المهام', 'أول تشغيل'],
      hello: ['صباح الخير', 'سارة', 'س'],
      alertsKey: 'التنبيهات',
      search: 'ابحث في مهامك',
      chips: ['الكل', 'عاجل', 'العمل', 'المنجزة'],
      card: ['أنجزت {d} من {n}', 'استمر، بقي القليل.', 'أحسنت! أنجزت كل مهام اليوم.'],
      today: 'مهام اليوم',
      all: 'عرض الكل',
      empty: ['لا توجد مهام هنا', 'غيّر البحث أو الفلتر، أو أضف مهمة جديدة.'],
      tasks: [
        ['مراجعة التصميم', 'قبل الظهر'],
        ['اجتماع الفريق', 'الساعة 2 ظهرًا'],
        ['إرسال الفاتورة', 'اليوم'],
        ['تجهيز عرض العميل', 'غدًا'],
        ['تجديد اشتراك النادي', 'الأحد']
      ],
      cats: ['عاجل', 'عمل', 'مالية', 'شخصي'],
      tick: ['علّمها منجزة', 'أعد فتحها'],
      tabs: [
        ['home', 'الرئيسية'],
        ['check', 'المهام'],
        ['bell', 'التنبيهات'],
        ['user', 'الحساب']
      ],
      add: 'أضف مهمة',
      more: 'خيارات المهمة',
      detail: {
        title: 'تفاصيل المهمة',
        back: 'رجوع',
        rows: ['الموعد', 'القائمة', 'الأولوية'],
        lists: ['اليوم', 'القادمة'],
        sub: 'المهام الفرعية',
        subs: ['جهّز الملفات', 'راسل الفريق بالموعد'],
        note: 'ملاحظة: أضف رابط الملف في المحادثة قبل الاجتماع.',
        delete: 'احذف المهمة'
      },
      tasksTitle: 'المهام',
      segs: ['اليوم', 'القادمة', 'المنجزة'],
      actions: ['تعديل', 'انقلها إلى القادمة', 'انقلها إلى اليوم', 'احذف', 'إلغاء'],
      confirm: ['حذف المهمة؟', 'لا يمكن التراجع عن هذا بعد دقائق، وستُحذف معها كل ملاحظاتها.', 'احذف', 'إلغاء'],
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
        save: ['أضف المهمة', 'احفظ التغييرات'],
        cancel: 'إلغاء'
      },
      snack: { added: 'أُضيفت المهمة', deleted: 'حُذفت المهمة', moved: 'نُقلت المهمة', saved: 'حُفظت التغييرات' },
      undo: 'تراجع',
      alertsTitle: 'التنبيهات',
      readAll: 'تحديد الكل كمقروء',
      alerts: [
        ['خ', 'خالد العتيبي', 'علّق على «تجهيز عرض العميل»', 'قبل 5 دقائق'],
        ['م', 'منى سالم', 'أسندت إليك مهمة جديدة', 'قبل ساعة'],
        ['ت', 'التقويم', 'اجتماع الفريق بعد 30 دقيقة', 'قبل ساعتين'],
        ['ن', 'نورة القحطاني', 'أنجزت «تصميم الشعار»', 'أمس'],
        ['ف', 'فهد الدوسري', 'دعاك إلى مساحة «التسويق»', 'الأحد']
      ],
      unread: 'غير مقروء',
      account: {
        title: 'الحساب',
        profile: ['سارة أحمد', 'sara@example.com', 'س', 'تعديل الملف'],
        group: 'الإعدادات',
        rows: ['الإشعارات', 'المزامنة التلقائية', 'الوضع الليلي', 'اللغة'],
        langs: ['العربية', 'الإنجليزية'],
        langTitle: 'لغة التطبيق',
        out: 'تسجيل الخروج',
        outSheet: ['تسجيل الخروج؟', 'تقدر تدخل مرة أخرى برقم جوالك متى شئت.', 'سجّل خروجي', 'إلغاء'],
        signedOut: ['سجّلت خروجك', 'مهامك محفوظة، وتنتظرك عند عودتك.', 'ادخل مرة أخرى']
      },
      close: 'إغلاق',
      onboarding: {
        skip: 'تخطَّ',
        slides: [
          ['check', 'كل مهامك في مكان واحد', 'رتّب يومك في دقائق، وابدأ بالأهم.'],
          ['clock', 'تذكير في الوقت المناسب', 'تنبيه قبل كل موعد، فلا يفوتك شيء.'],
          ['user', 'اعمل مع فريقك', 'شارك المهام وتابع التقدم معًا.']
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
      time: '9:41',
      phones: ['Tasks app', 'First run'],
      hello: ['Good morning', 'Sara', 'S'],
      alertsKey: 'Alerts',
      search: 'Search your tasks',
      chips: ['All', 'Urgent', 'Work', 'Done'],
      card: ['{d} of {n} done', 'Keep going, almost there.', 'Well done! Every task of today is done.'],
      today: "Today's tasks",
      all: 'See all',
      empty: ['No tasks here', 'Change the search or the filter, or add a new task.'],
      tasks: [
        ['Review the design', 'Before noon'],
        ['Team meeting', 'At 2 pm'],
        ['Send the invoice', 'Today'],
        ['Prepare the client deck', 'Tomorrow'],
        ['Renew the gym plan', 'Sunday']
      ],
      cats: ['Urgent', 'Work', 'Finance', 'Personal'],
      tick: ['Mark as done', 'Open it again'],
      tabs: [
        ['home', 'Home'],
        ['check', 'Tasks'],
        ['bell', 'Alerts'],
        ['user', 'Account']
      ],
      add: 'Add a task',
      more: 'Task options',
      detail: {
        title: 'Task details',
        back: 'Back',
        rows: ['Due', 'List', 'Priority'],
        lists: ['Today', 'Upcoming'],
        sub: 'Subtasks',
        subs: ['Get the files ready', 'Tell the team the time'],
        note: 'Note: put the file link in the chat before the meeting.',
        delete: 'Delete the task'
      },
      tasksTitle: 'Tasks',
      segs: ['Today', 'Upcoming', 'Done'],
      actions: ['Edit', 'Move to upcoming', 'Move to today', 'Delete', 'Cancel'],
      confirm: [
        'Delete the task?',
        'After a few minutes this cannot be undone, and its notes go with it.',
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
        save: ['Add the task', 'Save the changes'],
        cancel: 'Cancel'
      },
      snack: { added: 'Task added', deleted: 'Task deleted', moved: 'Task moved', saved: 'Changes saved' },
      undo: 'Undo',
      alertsTitle: 'Alerts',
      readAll: 'Mark all as read',
      alerts: [
        ['K', 'Khalid Alotaibi', 'commented on “Prepare the client deck”', '5 minutes ago'],
        ['M', 'Mona Salem', 'gave you a new task', 'An hour ago'],
        ['C', 'Calendar', 'Team meeting in 30 minutes', 'Two hours ago'],
        ['N', 'Noura Alqahtani', 'finished “Logo design”', 'Yesterday'],
        ['F', 'Fahad Aldosari', 'invited you to the “Marketing” space', 'Sunday']
      ],
      unread: 'Unread',
      account: {
        title: 'Account',
        profile: ['Sara Ahmed', 'sara@example.com', 'S', 'Edit the profile'],
        group: 'Settings',
        rows: ['Notifications', 'Automatic sync', 'Dark mode', 'Language'],
        langs: ['Arabic', 'English'],
        langTitle: 'App language',
        out: 'Sign out',
        outSheet: ['Sign out?', 'You can sign in again with your phone number any time.', 'Sign me out', 'Cancel'],
        signedOut: ['You signed out', 'Your tasks are kept for when you come back.', 'Sign in again']
      },
      close: 'Close',
      onboarding: {
        skip: 'Skip',
        slides: [
          ['check', 'All your tasks in one place', 'Plan your day in minutes, and start with what matters.'],
          ['clock', 'A reminder at the right time', 'An alert before every date, so nothing slips.'],
          ['user', 'Work with your team', 'Share tasks and follow the progress together.']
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

  // The sample tasks: category (TEXT.cats), list (0 today, 1 upcoming) and priority; their words are in TEXT.tasks.
  var REF = [
    { cat: 0, list: 0, pri: 2 },
    { cat: 1, list: 0, pri: 1 },
    { cat: 2, list: 0, pri: 1 },
    { cat: 1, list: 1, pri: 1 },
    { cat: 3, list: 1, pri: 0 }
  ];
  var TONES = ['danger', 'info', 'success', 'warning'];

  function start() {
    return {
      tab: 0,
      detail: null,
      q: '',
      chip: 0,
      seg: 0,
      tasks: [
        { id: 1, ref: 0, done: true },
        { id: 2, ref: 1, done: false },
        { id: 3, ref: 2, done: false },
        { id: 4, ref: 3, done: false },
        { id: 5, ref: 4, done: false }
      ],
      seq: 6,
      sub: {},
      sheet: null,
      ret: null,
      draft: { title: '', pri: 1, date: 0, remind: true, tried: false, edit: 0 },
      snack: 0,
      snackKind: '',
      undo: null,
      read: [false, false, true, true, true],
      prefs: { notif: true, sync: true, dark: false, lang: 0 },
      out: false,
      flow: 0,
      slide: 0,
      phone: '',
      phoneTried: false,
      sending: false,
      code: ['', '', '', ''],
      wait: 0,
      waitId: 0,
      checking: false
    };
  }

  var CSS = [
    '.sc-phone-stage { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(17rem, 100%), 1fr)); justify-items: center; padding: var(--space-5) var(--space-3); background: var(--color-surface); }',
    '.sc-phone { position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(20rem, 100%); block-size: 37rem; overflow: hidden; background: var(--color-background); border: 7px solid var(--color-on-surface); border-radius: 2rem; }',
    // Plain keys take the screen's font and color; :where() keeps this below the identity's button recipe.
    ':where(.sc-phone button) { font: inherit; color: inherit; }',
    '.sc-phone :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.sc-status { display: flex; align-items: center; justify-content: space-between; padding-block: var(--space-1); padding-inline: var(--space-5); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.sc-signal { display: flex; align-items: end; gap: 2px; block-size: 0.7em; }',
    '.sc-signal > span { inline-size: 3px; border-radius: 1px; background: currentColor; }',
    '.sc-signal > span:nth-child(1) { block-size: 40%; } .sc-signal > span:nth-child(2) { block-size: 70%; } .sc-signal > span:nth-child(3) { block-size: 100%; }',
    '.sc-signal > b { inline-size: 1.4em; block-size: 0.7em; margin-inline-start: var(--space-1); border: 1.5px solid currentColor; border-radius: 3px; padding: 1px; background: linear-gradient(90deg, currentColor 70%, transparent 70%); background-clip: content-box; }',
    '.sc-screen { display: grid; grid-template-rows: auto minmax(0, 1fr); min-block-size: 0; animation: sc-in 0.22s ease-out; }',
    '.sc-screen[data-push="true"] { animation-name: sc-push; }',
    '@keyframes sc-in { from { opacity: 0; } }',
    // A pushed screen rises into place (a sideways slide would stand outside the frame while it moves).
    '@keyframes sc-push { from { opacity: 0; transform: translateY(10px) scale(0.98); } }',
    '.sc-appbar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); min-block-size: 3.25rem; padding-block: var(--space-2); padding-inline: var(--space-4); }',
    '.sc-appbar h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sc-appbar > div { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sc-hello > span:last-child { display: grid; line-height: 1.3; }',
    '.sc-hello small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-hello strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-round { position: relative; display: grid; place-items: center; flex: none; inline-size: 2.4rem; block-size: 2.4rem; padding: 0; background: var(--color-surface); border: 0; border-radius: var(--radius-full); cursor: pointer; transition: background-color 0.15s; }',
    '.sc-round:hover { background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); }',
    '.sc-round[data-back="true"] .hw-icon { transform: rotate(180deg); }',
    '.sc-dot { position: absolute; inset-block-start: 4px; inset-inline-end: 4px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-danger); border: 2px solid var(--color-surface); }',
    '.sc-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-3); padding-block: var(--space-1) 5.5rem; padding-inline: var(--space-4); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }',
    '.sc-search { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-surface); border-radius: var(--radius-full); }',
    '.sc-search > input { flex: 1; min-inline-size: 0; padding-block: var(--space-1); font: inherit; font-size: var(--sc-small); color: var(--color-on-surface); background: none; border: 0; outline: none; }',
    '.sc-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.sc-search > button { display: grid; place-items: center; padding: 0; background: none; border: 0; cursor: pointer; }',
    '.sc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-chips > button { padding-block: 2px; padding-inline: var(--space-3); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); cursor: pointer; transition: background-color 0.15s, color 0.15s; }',
    '.sc-chips > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-progress { display: block; block-size: 0.45em; margin-block-start: calc(-1 * var(--space-1)); overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-progress > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-success); transition: inline-size 0.3s ease-out; }',
    '.sc-section { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); }',
    '.sc-section strong { font-family: var(--font-heading); }',
    '.sc-section > button { padding: 0; color: var(--color-accent-text); background: none; border: 0; font-size: var(--sc-small); font-weight: 700; cursor: pointer; }',
    '.sc-list { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-list > li { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3) var(--space-1); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: opacity 0.2s; }',
    '.sc-list > li[data-done="true"] .sc-task strong { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-task { display: grid; flex: 1; gap: 2px; min-inline-size: 0; padding: 0; background: none; border: 0; text-align: start; cursor: pointer; }',
    '.sc-task strong { overflow-wrap: anywhere; }',
    '.sc-task small { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-tick { display: grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; padding: 0; background: none; border: 0; border-radius: 50%; cursor: pointer; }',
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.25em; block-size: 1.25em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-full); transition: background-color 0.15s, border-color 0.15s; }',
    '[aria-checked="true"] > .sc-box { color: var(--color-on-primary); background: var(--color-success); border-color: var(--color-success); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-more { display: grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; padding: 0; color: var(--color-muted-text); background: none; border: 0; border-radius: 50%; font-weight: 700; letter-spacing: 1px; cursor: pointer; }',
    '.sc-more:hover, .sc-tick:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sc-tag { padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-tag[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="info"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.sc-empty { display: grid; justify-items: center; gap: var(--space-1); padding-block: var(--space-5); text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-empty strong { color: var(--color-on-surface); }',
    '.sc-fab { position: absolute; z-index: 3; inset-block-end: 4.9rem; inset-inline-end: var(--space-4); display: grid; place-items: center; inline-size: 3.2rem; block-size: 3.2rem; padding: 0; color: var(--color-on-primary); background: var(--color-primary); border: 0; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); cursor: pointer; transition: transform 0.15s; }',
    '.sc-fab:hover { transform: scale(1.05); }',
    '.sc-fab:active { transform: scale(0.95); }',
    '.sc-tabs { display: flex; justify-content: space-around; padding-block: var(--space-2) var(--space-3); background: var(--color-background); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-tabs > button { position: relative; display: grid; justify-items: center; gap: 2px; min-inline-size: 3.5rem; padding: 0; color: var(--color-muted-text); background: none; border: 0; cursor: pointer; }',
    '.sc-tabs > button[aria-current] { color: var(--color-accent-text); font-weight: 700; }',
    '.sc-tabs > button > b { position: absolute; inset-block-start: -4px; inset-inline-start: 55%; min-inline-size: 1.3em; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); font-size: 0.75em; line-height: 1.4; text-align: center; font-variant-numeric: tabular-nums; }',
    // Details, lists, rows.
    '.sc-detail h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.sc-detail p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-detail .hw-btn { inline-size: 100%; }',
    '.sc-rows { display: grid; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-rows > * { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); background: none; border: 0; text-align: start; }',
    '.sc-rows > * + * { border-block-start: 1px solid var(--color-border); }',
    'button.sc-row { cursor: pointer; }',
    'button.sc-row:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-rows > * > span:nth-child(2) { flex: 1; min-inline-size: 0; }',
    '.sc-rows small { color: var(--color-muted-text); text-align: end; }',
    '.sc-rows .hw-icon { color: var(--color-muted-text); }',
    '.sc-rows > * > .hw-icon:first-child { color: var(--color-accent-text); }',
    '.sc-rows > .sc-danger-row, .sc-rows > .sc-danger-row .hw-icon:first-child { color: var(--color-danger); font-weight: 700; }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color 0.2s; }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s; }',
    '[aria-checked="true"] > .sc-switch { background: var(--color-primary); }',
    '[aria-checked="true"] > .sc-switch::after { inset-inline-start: calc(100% - 1.3em); }',
    '.sc-seg { display: flex; gap: 2px; padding: 3px; background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-seg > button { flex: 1; min-inline-size: 0; padding-block: var(--space-1); background: none; border: 0; border-radius: var(--radius-sm); color: var(--color-muted-text); text-align: center; cursor: pointer; }',
    '.sc-seg > button[aria-pressed="true"], .sc-seg > button[aria-checked="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-alerts > li { padding: 0; }',
    '.sc-alert { display: flex; align-items: start; gap: var(--space-2); inline-size: 100%; padding: var(--space-3); background: none; border: 0; text-align: start; cursor: pointer; }',
    '.sc-alert > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; font-size: var(--sc-small); }',
    '.sc-alert small { color: var(--color-muted-text); }',
    '.sc-alert i { flex: none; inline-size: 0.6rem; block-size: 0.6rem; margin-block-start: 0.4rem; border-radius: 50%; background: var(--color-primary); }',
    '.sc-alerts > li[data-read="true"] { background: var(--color-background); }',
    '.sc-alerts > li[data-read="true"] .sc-alert i { visibility: hidden; }',
    '.sc-text-key { padding: 0; color: var(--color-accent-text); background: none; border: 0; font-size: var(--sc-small); font-weight: 700; cursor: pointer; }',
    '.sc-text-key:disabled { color: var(--color-muted-text); cursor: default; }',
    '.sc-profile { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-profile .sc-avatar { inline-size: 3em; block-size: 3em; font-size: var(--sc-body); }',
    '.sc-profile > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; }',
    '.sc-profile small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-group-title { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    // The snackbar, the veil and the sheets.
    '.sc-snack { position: absolute; z-index: 4; inset-block-end: 4.6rem; inset-inline: var(--space-3); display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-rise 0.2s ease-out; }',
    '.sc-snack > button { padding: 0; color: inherit; background: none; border: 0; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '.sc-veil { position: absolute; z-index: 5; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: sc-in 0.2s ease-out; }',
    '.sc-sheet { position: absolute; z-index: 6; inset-inline: 0; inset-block-end: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); max-block-size: 85%; overflow-y: auto; padding: var(--space-3) var(--space-4) var(--space-5); background: var(--color-background); border-start-start-radius: 1.25rem; border-start-end-radius: 1.25rem; box-shadow: var(--shadow-lg); animation: sc-up 0.25s ease-out; }',
    '@keyframes sc-up { from { transform: translateY(100%); } }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(8px); } }',
    '.sc-handle { justify-self: center; inline-size: 2.5rem; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-sheet h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); text-align: center; overflow-wrap: anywhere; }',
    '.sc-sheet p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); text-align: center; }',
    '.sc-sheet .hw-btn { inline-size: 100%; }',
    '.sc-choice { display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-3); background: var(--color-surface); border: 0; border-radius: var(--radius-md); text-align: start; cursor: pointer; }',
    '.sc-choice:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); }',
    '.sc-choice[data-danger="true"] { color: var(--color-danger); font-weight: 700; }',
    '.sc-choice[aria-checked="true"] { color: var(--color-accent-text); font-weight: 700; }',
    '.sc-danger, .sc-cancel { inline-size: 100%; padding-block: var(--space-2); border-radius: var(--radius-md); font-weight: 700; cursor: pointer; }',
    '.sc-danger { color: var(--color-background); background: var(--color-danger); border: 0; }',
    '.sc-cancel { background: var(--color-background); border: 1px solid var(--color-control-border); }',
    '.sc-field { display: grid; gap: var(--space-1); font-size: var(--sc-small); }',
    '.sc-field > label, .sc-field > span:first-child { font-weight: 700; }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; font-size: var(--sc-body); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 30%, transparent); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.sc-error { color: var(--color-danger); }',
    '.sc-muted { color: var(--color-muted-text); }',
    '.sc-switch-line { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding: 0; background: none; border: 0; text-align: start; font-size: var(--sc-small); cursor: pointer; }',
    // The first run.
    '.sc-flow { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: var(--space-3); min-block-size: 0; padding: var(--space-2) var(--space-4) var(--space-5); animation: sc-in 0.25s ease-out; }',
    '.sc-flow-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); min-block-size: 2.4rem; }',
    '.sc-flow-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); min-block-size: 0; overflow-y: auto; }',
    '.sc-flow-body h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-flow-body p { margin: 0; color: var(--color-muted-text); }',
    '.sc-flow-foot { display: grid; gap: var(--space-2); }',
    '.sc-flow-foot .hw-btn { inline-size: 100%; }',
    '.sc-art { display: grid; place-items: center; block-size: 11rem; margin-block-end: var(--space-2); border-radius: var(--radius-lg); background: radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--color-secondary) 30%, var(--color-background)), color-mix(in srgb, var(--color-primary) 22%, var(--color-background))); }',
    '.sc-art > span { display: grid; place-items: center; inline-size: 5rem; block-size: 5rem; border-radius: 50%; color: var(--color-on-primary); background: var(--color-primary); box-shadow: var(--shadow-lg); }',
    '.sc-art .hw-icon { inline-size: 2.4rem; block-size: 2.4rem; padding: 0; background: none; border: 0; }',
    '.sc-dots { display: flex; justify-content: center; gap: var(--space-2); }',
    '.sc-dots > button { inline-size: 0.6rem; block-size: 0.6rem; padding: 0; background: var(--color-border); border: 0; border-radius: var(--radius-full); cursor: pointer; transition: inline-size 0.2s, background-color 0.2s; }',
    '.sc-dots > button[aria-current] { inline-size: 1.6rem; background: var(--color-primary); }',
    '.sc-prefix { display: flex; }',
    '.sc-prefix > span { display: grid; place-items: center; padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-surface); border: 1px solid var(--color-control-border); border-inline-end: 0; border-start-start-radius: var(--radius-md); border-end-start-radius: var(--radius-md); font-variant-numeric: tabular-nums; }',
    '.sc-prefix > .sc-input { border-start-start-radius: 0; border-end-start-radius: 0; font-variant-numeric: tabular-nums; }',
    '.sc-code { display: flex; justify-content: center; gap: var(--space-2); }',
    '.sc-code > input { inline-size: 3rem; block-size: 3.4rem; padding: 0; text-align: center; font: inherit; font-size: var(--sc-h2); font-weight: 700; color: var(--color-on-surface); background: var(--color-surface); border: 1.5px solid var(--color-control-border); border-radius: var(--radius-md); font-variant-numeric: tabular-nums; }',
    '.sc-code > input:focus { outline: none; border-color: var(--color-primary); background: var(--color-background); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 30%, transparent); }',
    '.sc-code > input[data-filled="true"] { border-color: var(--color-primary); }',
    '.sc-center { text-align: center; }',
    '.sc-big-mark { justify-self: center; display: grid; place-items: center; inline-size: 5rem; block-size: 5rem; margin-block: var(--space-5) var(--space-2); border-radius: 50%; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); animation: sc-pop 0.35s ease-out; }',
    '.sc-big-mark .hw-icon { inline-size: 2.4rem; block-size: 2.4rem; padding: 0; background: none; border: 0; }',
    '@keyframes sc-pop { from { transform: scale(0.6); opacity: 0; } }',
    '.sc-spinner { display: inline-block; inline-size: 1em; block-size: 1em; margin-inline-end: var(--space-2); vertical-align: -0.15em; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: sc-spin 0.7s linear infinite; }',
    '@keyframes sc-spin { to { transform: rotate(1turn); } }',
    '.sc-out-screen { display: grid; align-content: center; justify-items: center; gap: var(--space-3); padding: var(--space-5); text-align: center; }',
    '.sc-out-screen p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var stage = el('div', 'sc-phone-stage');
    ['pointerdown', 'keydown', 'click', 'input', 'focusin'].forEach(function (type) {
      stage.addEventListener(
        type,
        function (e) {
          live.root = e.currentTarget.getRootNode();
        },
        true
      );
    });

    /* ---------- helpers ---------- */

    function key(node, k) {
      node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (k) key(b, k);
      return b;
    }
    function recipe(label, k) {
      return key(ctx.button(label), k);
    }
    // Moves the focus to the element with that data-k in the example as it is now (a redraw replaces the
    // element the event came from, so its own root is no longer the example's).
    function focusKey(from, k) {
      var r = from.isConnected ? from.getRootNode() : live.root;
      var n = r && r.querySelector('[data-k="' + k + '"]');
      if (n) n.focus();
    }
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function fill(s, values) {
      return s.replace(/\{([a-z]+)\}/g, function (all, k) {
        return values[k];
      });
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      b.appendChild(el('span', 'sc-spinner'));
      b.appendChild(el('span', null, text));
    }
    function round(meaning, label, k, onClick) {
      var b = button('sc-round', null, k);
      b.setAttribute('aria-label', label);
      b.appendChild(ctx.icon(meaning));
      if (onClick) b.addEventListener('click', onClick);
      return b;
    }
    function toggle(on, label, k, onClick, meaning) {
      var r = button('sc-row', null, k);
      r.setAttribute('role', 'switch');
      r.setAttribute('aria-checked', String(on));
      if (meaning) r.appendChild(ctx.icon(meaning));
      r.appendChild(el('span', null, label));
      r.appendChild(el('span', 'sc-switch'));
      r.addEventListener('click', onClick);
      return r;
    }
    function frame(label) {
      var p = el('div', 'sc-phone');
      p.setAttribute('role', 'group');
      p.setAttribute('aria-label', label);
      var status = el('div', 'sc-status');
      status.setAttribute('dir', 'ltr');
      status.setAttribute('aria-hidden', 'true');
      status.appendChild(el('span', null, T.time));
      var signal = el('span', 'sc-signal');
      signal.appendChild(el('span'));
      signal.appendChild(el('span'));
      signal.appendChild(el('span'));
      signal.appendChild(el('b'));
      status.appendChild(signal);
      p.appendChild(status);
      return p;
    }

    /* ---------- the tasks ---------- */

    function task(id) {
      for (var i = 0; i < S.tasks.length; i++) if (S.tasks[i].id === id) return S.tasks[i];
      return null;
    }
    function titleOf(t) {
      return t.title !== undefined ? t.title : T.tasks[t.ref][0];
    }
    function whenOf(t) {
      return t.date !== undefined ? T.form.dates[t.date] : T.tasks[t.ref][1];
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
    function snack(kind, undo) {
      var n = S.snack + 1;
      ctx.set(function (s) {
        s.snack = n;
        s.snackKind = kind;
        s.undo = undo || null;
      });
      ctx.later(4000, function (s) {
        if (s.snack === n) {
          s.snack = 0;
          s.undo = null;
        }
      });
    }
    function openSheet(sheet, from, first) {
      var ret = from.getAttribute('data-k');
      ctx.set(function (s) {
        s.sheet = sheet;
        s.ret = ret;
      });
      focusKey(from, first);
    }
    function closeSheet(from) {
      var ret = S.ret;
      ctx.set(function (s) {
        s.sheet = null;
      });
      if (ret) focusKey(from, ret);
    }
    function removeTask(id) {
      var at = -1;
      for (var i = 0; i < S.tasks.length; i++) if (S.tasks[i].id === id) at = i;
      if (at < 0) return;
      var gone = S.tasks[at];
      ctx.set(function (s) {
        s.tasks.splice(at, 1);
        s.sheet = null;
        if (s.detail === id) s.detail = null;
      });
      snack('deleted', { kind: 'restore', at: at, task: gone });
    }
    function taskRow(t, withMore) {
      var li = el('li');
      if (t.done) li.setAttribute('data-done', 'true');
      var tk = button('sc-tick', null, 'tick-' + t.id);
      tk.setAttribute('role', 'checkbox');
      tk.setAttribute('aria-checked', String(t.done));
      tk.setAttribute('aria-label', titleOf(t));
      var box = el('span', 'sc-box');
      if (t.done) box.appendChild(ctx.icon('check'));
      tk.appendChild(box);
      tk.addEventListener('click', function () {
        ctx.set(function () {
          t.done = !t.done;
        });
      });
      li.appendChild(tk);
      var open = button('sc-task', null, 'open-' + t.id);
      open.appendChild(el('strong', null, titleOf(t)));
      var meta = el('small');
      meta.appendChild(el('span', null, whenOf(t)));
      var tag = el('span', 'sc-tag', T.cats[catOf(t)]);
      tag.setAttribute('data-tone', TONES[catOf(t)]);
      meta.appendChild(tag);
      open.appendChild(meta);
      open.addEventListener('click', function () {
        ctx.set({ detail: t.id, sheet: null });
        focusKey(open, 'detail-back');
      });
      li.appendChild(open);
      if (withMore) {
        var more = button('sc-more', '⋯', 'more-' + t.id);
        more.setAttribute('aria-label', T.more + ': ' + titleOf(t));
        more.setAttribute('aria-haspopup', 'dialog');
        more.addEventListener('click', function () {
          openSheet({ kind: 'actions', id: t.id }, more, 'act-0');
        });
        li.appendChild(more);
      }
      return li;
    }
    function empty() {
      var e = el('div', 'sc-empty');
      e.appendChild(el('strong', null, T.empty[0]));
      e.appendChild(el('span', null, T.empty[1]));
      return e;
    }

    /* ---------- 1. the app ---------- */

    var app = frame(T.phones[0]);
    var unread = S.read.filter(function (r) {
      return !r;
    }).length;

    function screen(push) {
      var s = el('div', 'sc-screen');
      if (push) s.setAttribute('data-push', 'true');
      return s;
    }
    function body(name) {
      var b = el('div', 'sc-body');
      b.setAttribute('data-scroll', name);
      return b;
    }

    var scr;
    if (S.out) {
      scr = el('div', 'sc-out-screen');
      var mark = el('span', 'sc-big-mark');
      mark.appendChild(ctx.icon('user'));
      scr.appendChild(mark);
      scr.appendChild(el('strong', null, T.account.signedOut[0]));
      scr.appendChild(el('p', null, T.account.signedOut[1]));
      var back = recipe(T.account.signedOut[2], 'sign-in-again');
      back.addEventListener('click', function () {
        ctx.set({ out: false, tab: 0 });
        focusKey(back, 'tab-0');
      });
      scr.appendChild(back);
      app.appendChild(scr);
    } else if (S.detail !== null && task(S.detail)) {
      app.appendChild(detailScreen(task(S.detail)));
      app.appendChild(tabBar());
    } else {
      app.appendChild([homeScreen, tasksScreen, alertsScreen, accountScreen][S.tab]());
      app.appendChild(tabBar());
      if (S.tab < 2) {
        var fab = button('sc-fab', null, 'fab');
        fab.setAttribute('aria-label', T.add);
        fab.setAttribute('aria-haspopup', 'dialog');
        fab.appendChild(ctx.icon('plus'));
        fab.addEventListener('click', function () {
          ctx.set(function (s) {
            s.draft = { title: '', pri: 1, date: 0, remind: true, tried: false, edit: 0 };
          });
          openSheet({ kind: 'add' }, fab, 'draft-title');
        });
        app.appendChild(fab);
      }
    }
    if (S.snack && !S.out) {
      var bar = el('div', 'sc-snack');
      bar.setAttribute('role', 'status');
      bar.appendChild(el('span', null, T.snack[S.snackKind] || ''));
      if (S.undo) {
        var undo = button('', T.undo, 'undo');
        undo.addEventListener('click', function () {
          var u = S.undo;
          ctx.set(function (s) {
            if (u.kind === 'restore') s.tasks.splice(u.at, 0, u.task);
            else if (u.kind === 'remove')
              s.tasks = s.tasks.filter(function (x) {
                return x.id !== u.id;
              });
            else if (u.kind === 'list') task(u.id).list = u.list;
            s.snack = 0;
            s.undo = null;
          });
        });
        bar.appendChild(undo);
      }
      app.appendChild(bar);
    }
    if (S.sheet) sheet(app);
    app.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !S.sheet) return;
      e.preventDefault();
      closeSheet(app);
    });
    stage.appendChild(app);

    function tabBar() {
      var tabs = el('nav', 'sc-tabs');
      tabs.setAttribute('aria-label', T.phones[0]);
      T.tabs.forEach(function (tab, i) {
        var t = button('', null, 'tab-' + i);
        t.appendChild(ctx.icon(tab[0]));
        t.appendChild(el('span', null, tab[1]));
        if (i === 2 && unread) t.appendChild(el('b', null, ctx.num(unread)));
        if (i === S.tab && S.detail === null) t.setAttribute('aria-current', 'page');
        t.addEventListener('click', function () {
          ctx.set({ tab: i, detail: null, sheet: null });
        });
        tabs.appendChild(t);
      });
      return tabs;
    }

    function homeScreen() {
      var s = screen(false);
      var head = el('header', 'sc-appbar');
      var hello = el('div', 'sc-hello');
      hello.appendChild(avatar(T.hello[2]));
      var greet = el('span');
      greet.appendChild(el('small', null, T.hello[0]));
      greet.appendChild(el('strong', null, T.hello[1]));
      hello.appendChild(greet);
      head.appendChild(hello);
      var bell = round('bell', T.alertsKey, 'bell', function () {
        ctx.set({ tab: 2 });
        focusKey(bell, 'tab-2');
      });
      if (unread) bell.appendChild(el('span', 'sc-dot'));
      head.appendChild(bell);
      s.appendChild(head);
      var b = body('home');
      var search = el('div', 'sc-search');
      search.appendChild(ctx.icon('search'));
      var q = key(el('input'), 'search');
      q.type = 'search';
      q.value = S.q;
      q.setAttribute('aria-label', T.search);
      q.placeholder = T.search;
      q.addEventListener('input', function () {
        var v = q.value;
        ctx.set({ q: v });
      });
      search.appendChild(q);
      if (S.q) {
        var clear = button('', null, 'search-clear');
        clear.setAttribute('aria-label', T.close);
        clear.appendChild(ctx.icon('close'));
        clear.addEventListener('click', function () {
          ctx.set({ q: '' });
          focusKey(clear, 'search');
        });
        search.appendChild(clear);
      }
      b.appendChild(search);
      var chips = el('div', 'sc-chips');
      T.chips.forEach(function (c, i) {
        var ch = button('', c, 'chip-' + i);
        ch.setAttribute('aria-pressed', String(S.chip === i));
        ch.addEventListener('click', function () {
          ctx.set({ chip: i });
        });
        chips.appendChild(ch);
      });
      b.appendChild(chips);
      var today = S.tasks.filter(function (t) {
        return listOf(t) === 0;
      });
      var done = today.filter(function (t) {
        return t.done;
      }).length;
      var all = done === today.length && today.length > 0;
      b.appendChild(
        ctx.card(fill(T.card[0], { d: ctx.num(done), n: ctx.num(today.length) }), all ? T.card[2] : T.card[1])
      );
      var progress = el('span', 'sc-progress');
      progress.setAttribute('role', 'progressbar');
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', String(today.length));
      progress.setAttribute('aria-valuenow', String(done));
      progress.setAttribute('aria-label', T.today);
      var bar = el('span');
      bar.style.inlineSize = (today.length ? Math.round((done / today.length) * 100) : 0) + '%';
      progress.appendChild(bar);
      b.appendChild(progress);
      var section = el('div', 'sc-section');
      section.appendChild(el('strong', null, T.today));
      var seeAll = button('', T.all, 'see-all');
      seeAll.addEventListener('click', function () {
        ctx.set({ tab: 1, seg: 0 });
        focusKey(seeAll, 'tab-1');
      });
      section.appendChild(seeAll);
      b.appendChild(section);
      var query = S.q.trim().toLowerCase();
      var shown = today.filter(function (t) {
        if (query && titleOf(t).toLowerCase().indexOf(query) === -1) return false;
        if (S.chip === 1) return catOf(t) === 0;
        if (S.chip === 2) return catOf(t) === 1;
        if (S.chip === 3) return t.done;
        return true;
      });
      if (shown.length) {
        var list = el('ul', 'sc-list');
        shown.forEach(function (t) {
          list.appendChild(taskRow(t, false));
        });
        b.appendChild(list);
      } else b.appendChild(empty());
      s.appendChild(b);
      return s;
    }

    function tasksScreen() {
      var s = screen(false);
      var head = el('header', 'sc-appbar');
      head.appendChild(el('h2', null, T.tasksTitle));
      s.appendChild(head);
      var b = body('tasks');
      var seg = el('div', 'sc-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', T.tasksTitle);
      T.segs.forEach(function (label, i) {
        var k = button('', label, 'seg-' + i);
        k.setAttribute('aria-pressed', String(S.seg === i));
        k.addEventListener('click', function () {
          ctx.set({ seg: i });
        });
        seg.appendChild(k);
      });
      b.appendChild(seg);
      var shown = S.tasks.filter(function (t) {
        if (S.seg === 2) return t.done;
        return listOf(t) === S.seg && !t.done;
      });
      if (shown.length) {
        var list = el('ul', 'sc-list');
        shown.forEach(function (t) {
          list.appendChild(taskRow(t, true));
        });
        b.appendChild(list);
      } else b.appendChild(empty());
      s.appendChild(b);
      return s;
    }

    function detailScreen(t) {
      var D = T.detail;
      var s = screen(true);
      var head = el('header', 'sc-appbar');
      var left = el('div');
      var back = round('arrow', D.back, 'detail-back', function () {
        var id = t.id;
        ctx.set({ detail: null });
        focusKey(back, 'open-' + id);
      });
      back.setAttribute('data-back', 'true');
      left.appendChild(back);
      left.appendChild(el('h2', null, D.title));
      head.appendChild(left);
      var more = button('sc-more', '⋯', 'detail-more');
      more.setAttribute('aria-label', T.more);
      more.setAttribute('aria-haspopup', 'dialog');
      more.addEventListener('click', function () {
        openSheet({ kind: 'actions', id: t.id }, more, 'act-0');
      });
      head.appendChild(more);
      s.appendChild(head);
      var b = body('detail-' + t.id);
      b.classList.add('sc-detail');
      var tag = el('span', 'sc-tag', T.cats[catOf(t)]);
      tag.setAttribute('data-tone', TONES[catOf(t)]);
      tag.style.justifySelf = 'start';
      b.appendChild(tag);
      b.appendChild(el('h3', null, titleOf(t)));
      var rows = el('div', 'sc-rows');
      [
        ['clock', D.rows[0], whenOf(t)],
        ['home', D.rows[1], D.lists[listOf(t)]],
        ['bell', D.rows[2], T.form.pris[priOf(t)]]
      ].forEach(function (r) {
        var row = el('div');
        row.appendChild(ctx.icon(r[0]));
        row.appendChild(el('span', null, r[1]));
        row.appendChild(el('small', null, r[2]));
        rows.appendChild(row);
      });
      b.appendChild(rows);
      b.appendChild(el('strong', 'sc-group-title', D.sub));
      var subs = S.sub[t.id] || [true, false];
      var sl = el('div', 'sc-rows');
      D.subs.forEach(function (label, i) {
        var r = button('sc-row', null, 'sub-' + i);
        r.setAttribute('role', 'checkbox');
        r.setAttribute('aria-checked', String(subs[i]));
        var box = el('span', 'sc-box');
        if (subs[i]) box.appendChild(ctx.icon('check'));
        r.appendChild(box);
        r.appendChild(el('span', null, label));
        r.addEventListener('click', function () {
          ctx.set(function (st) {
            var list = (st.sub[t.id] = (st.sub[t.id] || [true, false]).slice());
            list[i] = !list[i];
          });
        });
        sl.appendChild(r);
      });
      b.appendChild(sl);
      b.appendChild(el('p', null, D.note));
      var doneKey = recipe(T.tick[t.done ? 1 : 0], 'detail-done');
      doneKey.addEventListener('click', function () {
        ctx.set(function () {
          t.done = !t.done;
        });
      });
      b.appendChild(doneKey);
      var del = button('sc-text-key', D.delete, 'detail-delete');
      del.style.color = 'var(--color-danger)';
      del.style.justifySelf = 'center';
      del.addEventListener('click', function () {
        openSheet({ kind: 'confirm', id: t.id }, del, 'confirm-cancel');
      });
      b.appendChild(del);
      s.appendChild(b);
      return s;
    }

    function alertsScreen() {
      var s = screen(false);
      var head = el('header', 'sc-appbar');
      head.appendChild(el('h2', null, T.alertsTitle));
      var all = button('sc-text-key', T.readAll, 'read-all');
      all.disabled = !unread;
      all.addEventListener('click', function () {
        ctx.set(function (st) {
          st.read = st.read.map(function () {
            return true;
          });
        });
      });
      head.appendChild(all);
      s.appendChild(head);
      var b = body('alerts');
      var list = el('ul', 'sc-list sc-alerts');
      T.alerts.forEach(function (a, i) {
        var li = el('li');
        if (S.read[i]) li.setAttribute('data-read', 'true');
        var row = button('sc-alert', null, 'alert-' + i);
        row.appendChild(avatar(a[0]));
        var tx = el('span');
        var line = el('span');
        line.appendChild(el('strong', null, a[1]));
        line.appendChild(document.createTextNode(' ' + a[2]));
        tx.appendChild(line);
        tx.appendChild(el('small', null, a[3]));
        row.appendChild(tx);
        var dot = el('i');
        if (!S.read[i]) dot.setAttribute('aria-label', T.unread);
        dot.setAttribute('role', S.read[i] ? 'presentation' : 'img');
        row.appendChild(dot);
        row.addEventListener('click', function () {
          ctx.set(function (st) {
            st.read[i] = true;
          });
        });
        li.appendChild(row);
        list.appendChild(li);
      });
      b.appendChild(list);
      s.appendChild(b);
      return s;
    }

    function accountScreen() {
      var A = T.account;
      var P = S.prefs;
      var s = screen(false);
      var head = el('header', 'sc-appbar');
      head.appendChild(el('h2', null, A.title));
      head.appendChild(round('settings', A.group, 'account-settings'));
      s.appendChild(head);
      var b = body('account');
      var profile = el('div', 'sc-profile');
      profile.appendChild(avatar(A.profile[2]));
      var pt = el('span');
      pt.appendChild(el('strong', null, A.profile[0]));
      var mail = el('small');
      mail.appendChild(el('bdi', null, A.profile[1]));
      pt.appendChild(mail);
      profile.appendChild(pt);
      var edit = button('sc-text-key', A.profile[3], 'profile-edit');
      profile.appendChild(edit);
      b.appendChild(profile);
      b.appendChild(el('span', 'sc-group-title', A.group));
      var rows = el('div', 'sc-rows');
      ['notif', 'sync', 'dark'].forEach(function (name, i) {
        rows.appendChild(
          toggle(
            P[name],
            A.rows[i],
            'pref-' + name,
            function () {
              ctx.set(function (st) {
                st.prefs[name] = !st.prefs[name];
              });
            },
            ['bell', 'undo', 'clock'][i]
          )
        );
      });
      var lang = button('sc-row', null, 'pref-lang');
      lang.setAttribute('aria-haspopup', 'dialog');
      lang.appendChild(ctx.icon('settings'));
      lang.appendChild(el('span', null, A.rows[3]));
      lang.appendChild(el('small', null, A.langs[P.lang]));
      lang.appendChild(ctx.icon('chevron'));
      lang.addEventListener('click', function () {
        openSheet({ kind: 'lang' }, lang, 'lang-' + P.lang);
      });
      rows.appendChild(lang);
      b.appendChild(rows);
      var outRows = el('div', 'sc-rows');
      var out = button('sc-row sc-danger-row', null, 'sign-out');
      out.setAttribute('aria-haspopup', 'dialog');
      out.appendChild(ctx.icon('arrow'));
      out.appendChild(el('span', null, A.out));
      out.addEventListener('click', function () {
        openSheet({ kind: 'signout' }, out, 'out-cancel');
      });
      outRows.appendChild(out);
      b.appendChild(outRows);
      s.appendChild(b);
      return s;
    }

    function sheet(phone) {
      var veil = el('div', 'sc-veil');
      veil.setAttribute('aria-hidden', 'true');
      veil.addEventListener('click', function () {
        closeSheet(phone);
      });
      phone.appendChild(veil);
      var box = el('div', 'sc-sheet');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'sc-sheet-title');
      box.appendChild(el('span', 'sc-handle'));
      var kind = S.sheet.kind;
      var t = S.sheet.id ? task(S.sheet.id) : null;
      var title = el('h3');
      title.id = 'sc-sheet-title';
      box.appendChild(title);
      if (kind === 'actions' && t) {
        title.textContent = titleOf(t);
        var moveTo = listOf(t) === 0 ? 1 : 0;
        [
          [T.actions[0], 'settings', false],
          [T.actions[moveTo === 1 ? 1 : 2], 'arrow', false],
          [T.actions[3], 'close', true]
        ].forEach(function (a, i) {
          var c = button('sc-choice', null, 'act-' + i);
          if (a[2]) c.setAttribute('data-danger', 'true');
          c.appendChild(ctx.icon(a[1]));
          c.appendChild(el('span', null, a[0]));
          c.addEventListener('click', function () {
            if (i === 0) {
              ctx.set(function (s) {
                s.draft = {
                  title: titleOf(t),
                  pri: priOf(t),
                  date: t.date || 0,
                  remind: true,
                  tried: false,
                  edit: t.id
                };
                s.sheet = { kind: 'add' };
              });
              focusKey(c, 'draft-title');
            } else if (i === 1) {
              var was = listOf(t);
              ctx.set(function (s) {
                t.list = moveTo;
                s.sheet = null;
              });
              snack('moved', { kind: 'list', id: t.id, list: was });
            } else {
              ctx.set(function (s) {
                s.sheet = { kind: 'confirm', id: t.id };
              });
              focusKey(c, 'confirm-cancel');
            }
          });
          box.appendChild(c);
        });
        var cancel = button('sc-cancel', T.actions[4], 'act-cancel');
        cancel.addEventListener('click', function () {
          closeSheet(cancel);
        });
        box.appendChild(cancel);
      } else if (kind === 'confirm' && t) {
        title.textContent = T.confirm[0];
        box.setAttribute('role', 'alertdialog');
        box.appendChild(el('p', null, T.confirm[1]));
        var del = button('sc-danger', T.confirm[2], 'confirm-delete');
        del.addEventListener('click', function () {
          removeTask(t.id);
          focusKey(del, S.tab === 0 ? 'search' : 'seg-' + S.seg);
        });
        box.appendChild(del);
        var keep = button('sc-cancel', T.confirm[3], 'confirm-cancel');
        keep.addEventListener('click', function () {
          closeSheet(keep);
        });
        box.appendChild(keep);
      } else if (kind === 'add') {
        addForm(box, title);
      } else if (kind === 'lang') {
        title.textContent = T.account.langTitle;
        var group = el('div');
        group.setAttribute('role', 'radiogroup');
        group.setAttribute('aria-labelledby', 'sc-sheet-title');
        group.style.display = 'grid';
        group.style.gap = 'var(--space-2)';
        T.account.langs.forEach(function (l, i) {
          var c = button('sc-choice', null, 'lang-' + i);
          c.setAttribute('role', 'radio');
          c.setAttribute('aria-checked', String(S.prefs.lang === i));
          c.appendChild(el('span', null, l));
          if (S.prefs.lang === i) c.appendChild(ctx.icon('check'));
          c.addEventListener('click', function () {
            ctx.set(function (s) {
              s.prefs.lang = i;
              s.sheet = null;
            });
            focusKey(c, 'pref-lang');
          });
          group.appendChild(c);
        });
        box.appendChild(group);
      } else if (kind === 'signout') {
        title.textContent = T.account.outSheet[0];
        box.setAttribute('role', 'alertdialog');
        box.appendChild(el('p', null, T.account.outSheet[1]));
        var go = button('sc-danger', T.account.outSheet[2], 'out-confirm');
        go.addEventListener('click', function () {
          ctx.set({ out: true, sheet: null });
          focusKey(go, 'sign-in-again');
        });
        box.appendChild(go);
        var stay = button('sc-cancel', T.account.outSheet[3], 'out-cancel');
        stay.addEventListener('click', function () {
          closeSheet(stay);
        });
        box.appendChild(stay);
      }
      phone.appendChild(box);
    }

    function addForm(box, title) {
      var F = T.form;
      var D = S.draft;
      var editing = !!D.edit;
      title.textContent = F.title[editing ? 1 : 0];
      var nameField = el('div', 'sc-field');
      var label = el('label', null, F.name);
      label.setAttribute('for', 'sc-draft-title');
      nameField.appendChild(label);
      var input = key(el('input', 'sc-input'), 'draft-title');
      input.id = 'sc-draft-title';
      input.value = D.title;
      input.placeholder = F.hint;
      input.autocomplete = 'off';
      var bad = D.tried && !D.title.trim();
      if (bad) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'sc-draft-err');
      }
      input.addEventListener('input', function () {
        var v = input.value;
        ctx.set(function (s) {
          s.draft.title = v;
        });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          save(input);
        }
      });
      nameField.appendChild(input);
      if (bad) {
        var err = el('span', 'sc-error', F.error);
        err.id = 'sc-draft-err';
        nameField.appendChild(err);
      }
      box.appendChild(nameField);
      function choices(labelText, items, current, prefix, onPick) {
        var f = el('div', 'sc-field');
        var l = el('span', null, labelText);
        l.id = 'sc-' + prefix + '-label';
        f.appendChild(l);
        var seg = el('div', 'sc-seg');
        seg.setAttribute('role', 'radiogroup');
        seg.setAttribute('aria-labelledby', l.id);
        items.forEach(function (it, i) {
          var b = button('', it, prefix + '-' + i);
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-checked', String(current === i));
          b.tabIndex = current === i ? 0 : -1;
          b.addEventListener('click', function () {
            ctx.set(function (s) {
              onPick(s, i);
            });
          });
          b.addEventListener('keydown', function (e) {
            var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            var to = (i + by + items.length) % items.length;
            ctx.set(function (s) {
              onPick(s, to);
            });
            focusKey(b, prefix + '-' + to);
          });
          seg.appendChild(b);
        });
        f.appendChild(seg);
        return f;
      }
      box.appendChild(
        choices(F.pri, F.pris, D.pri, 'pri', function (s, i) {
          s.draft.pri = i;
        })
      );
      box.appendChild(
        choices(F.date, F.dates, D.date, 'date', function (s, i) {
          s.draft.date = i;
        })
      );
      var remind = button('sc-switch-line', null, 'draft-remind');
      remind.setAttribute('role', 'switch');
      remind.setAttribute('aria-checked', String(D.remind));
      remind.appendChild(el('span', null, F.remind));
      remind.appendChild(el('span', 'sc-switch'));
      remind.addEventListener('click', function () {
        ctx.set(function (s) {
          s.draft.remind = !s.draft.remind;
        });
      });
      box.appendChild(remind);
      var ok = recipe(F.save[editing ? 1 : 0], 'draft-save');
      ok.addEventListener('click', function () {
        save(ok);
      });
      box.appendChild(ok);
      var cancel = button('sc-cancel', F.cancel, 'draft-cancel');
      cancel.addEventListener('click', function () {
        closeSheet(cancel);
      });
      box.appendChild(cancel);
      function save(from) {
        var name = S.draft.title.trim();
        if (!name) {
          ctx.set(function (s) {
            s.draft.tried = true;
          });
          focusKey(from, 'draft-title');
          return;
        }
        var d = S.draft;
        if (d.edit) {
          ctx.set(function (s) {
            var t = task(d.edit);
            if (t) {
              t.title = name;
              t.pri = d.pri;
              t.date = d.date;
              t.list = d.date === 0 ? 0 : 1;
              t.cat = d.pri === 2 ? 0 : catOf(t) === 0 ? 1 : catOf(t);
            }
            s.sheet = null;
          });
          snack('saved');
          return;
        }
        var id = S.seq;
        ctx.set(function (s) {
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
        });
        snack('added', { kind: 'remove', id: id });
        if (S.ret) focusKey(from, S.ret);
      }
    }

    /* ---------- 2. the first run ---------- */

    var O = T.onboarding;
    var first = frame(T.phones[1]);
    var flow = el('div', 'sc-flow');
    var top = el('div', 'sc-flow-top');
    var main = el('div', 'sc-flow-body');
    main.setAttribute('data-scroll', 'flow');
    var foot = el('div', 'sc-flow-foot');
    function backTo(step, k) {
      var b = round('arrow', T.detail.back, k, function () {
        ctx.set({ flow: step });
      });
      b.setAttribute('data-back', 'true');
      return b;
    }
    function countdown() {
      var id = S.waitId + 1;
      ctx.set({ wait: 30, waitId: id });
      (function tickWait() {
        ctx.later(1000, function (s) {
          if (s.waitId !== id || s.wait <= 0) return;
          s.wait--;
          if (s.wait > 0) tickWait();
        });
      })();
    }
    if (S.flow === 0) {
      var slide = O.slides[S.slide];
      top.appendChild(el('span'));
      var skip = button('sc-text-key', O.skip, 'ob-skip');
      skip.addEventListener('click', function () {
        ctx.set({ flow: 1 });
        focusKey(skip, 'ob-phone');
      });
      top.appendChild(skip);
      var art = el('div', 'sc-art');
      art.setAttribute('aria-hidden', 'true');
      var disc = el('span');
      disc.appendChild(ctx.icon(slide[0]));
      art.appendChild(disc);
      main.appendChild(art);
      main.appendChild(el('h3', null, slide[1]));
      main.appendChild(el('p', null, slide[2]));
      var dots = el('div', 'sc-dots');
      O.slides.forEach(function (sl, i) {
        var d = button('', null, 'ob-dot-' + i);
        d.setAttribute('aria-label', O.slideLabel + ' ' + ctx.num(i + 1));
        if (i === S.slide) d.setAttribute('aria-current', 'step');
        d.addEventListener('click', function () {
          ctx.set({ slide: i });
        });
        dots.appendChild(d);
      });
      foot.appendChild(dots);
      var last = S.slide === O.slides.length - 1;
      var nextKey = recipe(last ? O.start : O.next, 'ob-next');
      nextKey.addEventListener('click', function () {
        if (last) {
          ctx.set({ flow: 1 });
          focusKey(nextKey, 'ob-phone');
        } else ctx.set({ slide: S.slide + 1 });
      });
      foot.appendChild(nextKey);
    } else if (S.flow === 1) {
      var P = O.phone;
      top.appendChild(backTo(0, 'ob-back-1'));
      main.appendChild(el('h3', null, P[0]));
      main.appendChild(el('p', null, P[1]));
      var f = el('div', 'sc-field');
      var l = el('label', null, P[2]);
      l.setAttribute('for', 'sc-ob-phone');
      f.appendChild(l);
      var wrap = el('div', 'sc-prefix');
      wrap.setAttribute('dir', 'ltr');
      wrap.appendChild(el('span', null, '+966'));
      var num = key(el('input', 'sc-input'), 'ob-phone');
      num.id = 'sc-ob-phone';
      num.type = 'tel';
      num.setAttribute('inputmode', 'numeric');
      num.maxLength = 9;
      num.placeholder = P[3];
      num.value = S.phone;
      var wrong = S.phoneTried && !/^5\d{8}$/.test(S.phone);
      if (wrong) {
        num.setAttribute('aria-invalid', 'true');
        num.setAttribute('aria-describedby', 'sc-ob-err');
      }
      num.addEventListener('input', function () {
        var v = num.value.replace(/\D/g, '');
        ctx.set({ phone: v });
      });
      num.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendCode(num);
        }
      });
      wrap.appendChild(num);
      f.appendChild(wrap);
      if (wrong) {
        var err = el('span', 'sc-error', P[4]);
        err.id = 'sc-ob-err';
        f.appendChild(err);
      }
      main.appendChild(f);
      var send = recipe(P[5], 'ob-send');
      if (S.sending) busy(send, P[6]);
      send.addEventListener('click', function () {
        sendCode(send);
      });
      foot.appendChild(send);
      foot.appendChild(el('small', 'sc-muted sc-center', P[7]));
    } else if (S.flow === 2) {
      var C = O.code;
      top.appendChild(backTo(1, 'ob-back-2'));
      main.appendChild(el('h3', null, C[0]));
      var sent = el('p', null, C[1] + ' ');
      sent.appendChild(el('bdi', null, '+966 ' + S.phone));
      main.appendChild(sent);
      var boxes = el('div', 'sc-code');
      boxes.setAttribute('dir', 'ltr');
      S.code.forEach(function (d, i) {
        var c = key(el('input'), 'code-' + i);
        c.type = 'text';
        c.setAttribute('inputmode', 'numeric');
        c.maxLength = 1;
        c.value = d;
        c.autocomplete = 'one-time-code';
        c.setAttribute('aria-label', C[2] + ' ' + ctx.num(i + 1) + ' ' + C[3] + ' ' + ctx.num(4));
        if (d) c.setAttribute('data-filled', 'true');
        c.disabled = S.checking;
        c.addEventListener('input', function () {
          var v = c.value.replace(/\D/g, '').slice(-1);
          ctx.set(function (s) {
            s.code[i] = v;
          });
          if (v && i < 3) focusKey(c, 'code-' + (i + 1));
          if (S.code.every(Boolean) && !S.checking) {
            ctx.set({ checking: true });
            ctx.later(800, function (s) {
              s.checking = false;
              s.flow = 3;
            });
          }
        });
        c.addEventListener('keydown', function (e) {
          if (e.key === 'Backspace' && !c.value && i > 0) {
            e.preventDefault();
            ctx.set(function (s) {
              s.code[i - 1] = '';
            });
            focusKey(c, 'code-' + (i - 1));
          }
        });
        boxes.appendChild(c);
      });
      main.appendChild(boxes);
      main.appendChild(el('p', 'sc-center', S.checking ? C[7] : C[4]));
      if (S.wait > 0) {
        var w = el('p', 'sc-center', C[5] + ' ' + ctx.num(0) + ':' + (S.wait < 10 ? ctx.num(0) : '') + ctx.num(S.wait));
        w.setAttribute('aria-live', 'polite');
        foot.appendChild(w);
      } else {
        var again = button('sc-text-key', C[6], 'ob-resend');
        again.style.justifySelf = 'center';
        again.addEventListener('click', countdown);
        foot.appendChild(again);
      }
      var change = button('sc-text-key', C[8], 'ob-change');
      change.style.justifySelf = 'center';
      change.addEventListener('click', function () {
        ctx.set({ flow: 1, code: ['', '', '', ''] });
        focusKey(change, 'ob-phone');
      });
      foot.appendChild(change);
    } else {
      var W = O.welcome;
      top.appendChild(el('span'));
      var big = el('span', 'sc-big-mark');
      big.appendChild(ctx.icon('check'));
      main.appendChild(big);
      var h = el('h3', 'sc-center', W[0]);
      main.appendChild(h);
      main.appendChild(el('p', 'sc-center', W[1]));
      var go = recipe(W[2], 'ob-start');
      go.addEventListener('click', function () {
        ctx.set({ tab: 0, detail: null, out: false });
        focusKey(go, 'tab-0');
      });
      foot.appendChild(go);
      var restart = button('sc-text-key', W[3], 'ob-restart');
      restart.style.justifySelf = 'center';
      restart.addEventListener('click', function () {
        ctx.set({
          flow: 0,
          slide: 0,
          phone: '',
          phoneTried: false,
          code: ['', '', '', ''],
          wait: 0,
          waitId: S.waitId + 1
        });
        focusKey(restart, 'ob-next');
      });
      foot.appendChild(restart);
    }
    function sendCode(from) {
      if (S.sending) return;
      if (!/^5\d{8}$/.test(S.phone)) {
        ctx.set({ phoneTried: true });
        focusKey(from, 'ob-phone');
        return;
      }
      ctx.set({ sending: true });
      ctx.later(700, function (s) {
        s.sending = false;
        s.flow = 2;
        s.code = ['', '', '', ''];
      });
      ctx.later(720, function () {
        countdown();
      });
    }
    flow.appendChild(top);
    flow.appendChild(main);
    flow.appendChild(foot);
    first.appendChild(flow);
    stage.appendChild(first);

    return stage;
  }

  H.scenes.mobile = { css: CSS, render: render, text: TEXT, start: start, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);
