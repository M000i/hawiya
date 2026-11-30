/*
 * Preview scene: a web app that works, a team's task manager (owner's request, 2026-11-30: «as if it were a real
 * experience», with most of what a web app has). Browser: window.Hawiya.scenes.app.
 *
 * - The side column: the workspace switcher, home, my tasks and the calendar, the projects with their colors and
 *   counts, a new project (dialog), an invite; it folds to its icons (a drawer on a narrow preview).
 * - The top bar: a search key and Ctrl/Cmd+K that open a command palette (it filters commands and tasks, the arrows
 *   choose, Enter runs), the alerts (unread, «mark all as read», each opens its task) and the account menu
 *   (shortcuts dialog, sign out).
 * - Three views of the project: the board (four columns with counts; cards with a label, the title, checklist
 *   progress, the due date, comments and people; a card menu that moves the card or deletes it; a quick add at the
 *   bottom of each column), the list (grouped by status, sortable, ticks with a bulk bar) and the calendar (a month
 *   grid, previous and next).
 * - Filter chips (mine, due this week, a label), empty states, and a getting-started card that ticks itself.
 * - A task opens in a side panel: the title, the status, people, the date, the priority, the label, the description,
 *   the checklist (ticks update the progress everywhere, items can be added), comments with a composer, activity,
 *   and delete with undo. «New task» is a dialog with checks; N opens it from the keyboard.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties,
 * only the identity's CSS variables. The state (scene.start) holds ids, indexes and what the user typed, never
 * language text. Today is 1 December 2026 in this example.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var COLUMNS = ['todo', 'doing', 'review', 'done'];
  var LABELS = ['design', 'dev', 'content', 'bug'];
  var PRIORITIES = ['low', 'mid', 'high'];
  var COLORS = ['primary', 'secondary', 'success', 'warning'];
  var YEAR = 2026;
  var MONTH = 11; // December
  var TODAY = 1;

  // [task text, status, label, priority, people, due day, project, checklist done, comments]
  var TASKS = [
    [0, 'doing', 'design', 'high', [0, 2], 4, 0, [true, true, false], [0, 1]],
    [1, 'todo', 'dev', 'high', [1], 8, 0, [false, false, false, false], []],
    [2, 'review', 'content', 'mid', [2], 3, 0, [true, false], [2]],
    [3, 'doing', 'bug', 'high', [3, 0], 2, 0, [true, false, false], []],
    [4, 'todo', 'design', 'low', [2], 12, 0, [false, false], []],
    [5, 'done', 'content', 'low', [0], 1, 0, [true, true], []],
    [6, 'todo', 'dev', 'mid', [1, 3], 15, 0, [false, false, false], []],
    [7, 'todo', 'content', 'mid', [2], 6, 1, [false], []],
    [8, 'review', 'dev', 'mid', [3], 9, 0, [true, false], []],
    [9, 'doing', 'design', 'low', [0], 5, 1, [true, false], []]
  ];

  var TEXT = {
    ar: {
      ws: ['فريق التسويق', 'مساحتي الشخصية'],
      wsNew: 'مساحة عمل جديدة',
      wsLabel: 'مساحات العمل',
      nav: ['الرئيسية', 'مهامي', 'التقويم'],
      projectsTitle: 'المشاريع',
      projects: ['إطلاق المتجر', 'حملة رمضان', 'الموقع الجديد'],
      addProject: 'مشروع جديد',
      invite: 'ادعُ زملاءك',
      people: [
        ['سارة أحمد', 'س'],
        ['خالد العتيبي', 'خ'],
        ['منى سالم', 'م'],
        ['فهد الدوسري', 'ف']
      ],
      email: 'sara@example.com',
      columns: { todo: 'للتنفيذ', doing: 'قيد العمل', review: 'مراجعة', done: 'تم' },
      labels: { design: 'تصميم', dev: 'برمجة', content: 'محتوى', bug: 'خلل' },
      priorities: { low: 'منخفضة', mid: 'متوسطة', high: 'عالية' },
      months: [
        'يناير',
        'فبراير',
        'مارس',
        'أبريل',
        'مايو',
        'يونيو',
        'يوليو',
        'أغسطس',
        'سبتمبر',
        'أكتوبر',
        'نوفمبر',
        'ديسمبر'
      ],
      days: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      views: ['اللوحة', 'القائمة', 'التقويم'],
      viewLabel: 'طريقة العرض',
      filters: ['مهامي', 'تستحق هذا الأسبوع'],
      filterLabel: 'المرشحات',
      tasks: [
        [
          'تصميم الصفحة الرئيسية',
          'صفحة تعرض المنتج وتدعو للتسجيل، بالعربية أولًا ثم الإنجليزية.',
          ['مخطط أولي', 'اختيار الصور', 'مراجعة الألوان مع الفريق']
        ],
        [
          'ربط بوابة الدفع',
          'نربط مدى وأبل باي، ونختبر الاسترجاع قبل الإطلاق.',
          ['مفاتيح الاختبار', 'صفحة الدفع', 'اختبار الاسترجاع', 'توثيق الخطوات']
        ],
        ['كتابة نصوص الحملة', 'خمس رسائل قصيرة للحملة، بنبرة ودودة وواضحة.', ['الرسالة الأولى', 'الرسالة الثانية']],
        [
          'إصلاح خطأ تسجيل الدخول',
          'بعض المستخدمين يخرجون بعد دقيقة من الدخول.',
          ['إعادة الخطأ', 'الإصلاح', 'اختبار على الجوال']
        ],
        ['صور المنتجات الجديدة', 'تصوير عشرة منتجات بخلفية بيضاء وإضاءة طبيعية.', ['قائمة المنتجات', 'جلسة التصوير']],
        ['مراجعة نصوص الأزرار', 'نتأكد أن كل زر يقول ما يفعله بالضبط.', ['صفحة الدفع', 'صفحة الحساب']],
        ['إعداد التحليلات', 'نقيس التسجيل والشراء من أول يوم.', ['اختيار الأداة', 'أحداث التسجيل', 'لوحة المتابعة']],
        ['خطة النشر على الشبكات', 'جدول أسبوعي للنشر خلال الحملة.', ['تقويم المحتوى']],
        ['تحسين سرعة الموقع', 'الصفحة الرئيسية تفتح في أقل من ثانيتين على الجوال.', ['ضغط الصور', 'تأجيل السكربتات']],
        ['اختيار ألوان الحملة', 'لوحة ألوان تناسب الحملة وتبقى قريبة من الهوية.', ['ثلاثة اقتراحات', 'اعتماد واحد']]
      ],
      comments: [
        [1, 'أضفت نسختين للعنوان، أيهما أوضح؟', 'قبل ساعتين'],
        [0, 'الثانية أوضح، نعتمدها.', 'قبل ساعة'],
        [3, 'النص الثالث طويل قليلًا على الجوال.', 'أمس']
      ],
      alerts: [
        [1, 'علّق على «تصميم الصفحة الرئيسية»', 'قبل 5 دقائق', 0],
        [3, 'أسند إليك «إصلاح خطأ تسجيل الدخول»', 'قبل ساعة', 3],
        [2, 'أنهت «مراجعة نصوص الأزرار»', 'أمس', 5]
      ],
      commands: [
        ['plus', 'مهمة جديدة'],
        ['home', 'اذهب إلى اللوحة'],
        ['menu', 'اذهب إلى القائمة'],
        ['clock', 'اذهب إلى التقويم'],
        ['settings', 'مشروع جديد'],
        ['user', 'ادعُ زملاءك']
      ],
      onboarding: {
        title: 'ابدأ مع فريقك',
        lead: 'أربع خطوات وتصبح المساحة جاهزة.',
        done: 'أحسنت، المساحة جاهزة.',
        steps: ['أنشئ مشروعًا', 'ادعُ زملاءك', 'أضف أول مهمة', 'جرّب لوحة الأوامر (Ctrl K)'],
        hide: 'أخفِ هذه البطاقة'
      },
      ui: {
        search: 'ابحث أو نفّذ أمرًا',
        keys: 'Ctrl K',
        fold: 'إظهار القائمة أو طيّها',
        alerts: 'التنبيهات',
        markRead: 'تحديد الكل كمقروء',
        account: 'حسابك',
        profile: 'الملف الشخصي',
        shortcuts: 'اختصارات لوحة المفاتيح',
        signOut: 'تسجيل الخروج',
        newTask: 'مهمة جديدة',
        share: 'مشاركة',
        close: 'إغلاق',
        cancel: 'إلغاء',
        add: 'أضف',
        addCard: 'أضف مهمة',
        addCardPh: 'عنوان المهمة، ثم Enter',
        more: 'خيارات المهمة {name}',
        moveTo: 'انقل إلى',
        open: 'افتح المهمة',
        remove: 'احذف المهمة',
        today: 'اليوم',
        noDate: 'بلا موعد',
        comments: 'التعليقات',
        commentsCount: 'التعليقات: {n}',
        write: 'اكتب تعليقًا…',
        send: 'أرسل',
        activity: 'النشاط',
        checklist: 'قائمة التحقق',
        addItem: 'أضف بندًا ثم Enter',
        description: 'الوصف',
        status: 'الحالة',
        priority: 'الأولوية',
        label: 'التصنيف',
        title: 'العنوان',
        due: 'الموعد',
        assignees: 'المسؤولون',
        addPerson: 'أضف أو أزل شخصًا',
        prevMonth: 'الشهر السابق',
        nextMonth: 'الشهر التالي',
        more2: '+{n}',
        now: 'الآن',
        undo: 'تراجع',
        picked: 'المحدد: {n}',
        markDone: 'علّمها كمنجزة',
        clear: 'إلغاء التحديد',
        pick: 'اختر {name}',
        pickAll: 'اختر كل المهام',
        sortBy: 'رتّب حسب {name}',
        head: ['المهمة', 'المسؤولون', 'الموعد', 'الأولوية'],
        empty: ['لا مهام هنا بعد', 'أضف أول مهمة لهذا المشروع، وستظهر في اللوحة.'],
        noMatch: ['لا مهام تطابق المرشحات', 'جرّب مرشحًا آخر، أو امسحها.', 'امسح المرشحات'],
        commandsTitle: 'أوامر',
        tasksTitle: 'مهام',
        noResults: 'لا نتائج لهذا البحث.',
        paletteHint: 'الأسهم للتنقل، Enter للتنفيذ، Esc للإغلاق',
        required: 'اكتب عنوانًا للمهمة.',
        nameRequired: 'اكتب اسمًا للمشروع.',
        color: 'اللون',
        colors: ['أزرق', 'بنفسجي', 'أخضر', 'برتقالي'],
        projectName: 'اسم المشروع',
        create: 'أنشئ المشروع',
        deleteTitle: 'حذف المهمة؟',
        deleteText: 'تُحذف المهمة وتعليقاتها. يمكنك التراجع خلال ثوانٍ.',
        deleteYes: 'نعم، احذف',
        members: 'أعضاء المشروع',
        shortcutList: [
          ['Ctrl K', 'لوحة الأوامر'],
          ['N', 'مهمة جديدة'],
          ['Esc', 'إغلاق النافذة المفتوحة']
        ]
      },
      log: {
        created: 'أنشأ المهمة',
        moved: 'نقلها إلى «{col}»',
        commented: 'أضاف تعليقًا',
        checked: 'أنجز بندًا من القائمة',
        renamed: 'غيّر العنوان'
      },
      toasts: {
        added: 'أُضيفت المهمة إلى «{col}»',
        moved: 'نُقلت المهمة إلى «{col}»',
        removed: 'حُذفت المهمة',
        project: 'أُنشئ المشروع',
        invited: 'أُرسل رابط الدعوة إلى فريقك',
        doneMany: 'علّمنا المهام المحددة كمنجزة',
        commented: 'أُضيف تعليقك',
        ws: 'انتقلت إلى المساحة',
        profile: 'فُتح ملفك الشخصي',
        signedOut: 'هذا مثال: بقيت داخل الحساب',
        wsNew: 'أنشئ مساحة جديدة من إعدادات الفريق'
      }
    },
    en: {
      ws: ['Marketing team', 'My own space'],
      wsNew: 'New workspace',
      wsLabel: 'Workspaces',
      nav: ['Home', 'My tasks', 'Calendar'],
      projectsTitle: 'Projects',
      projects: ['Store launch', 'Ramadan campaign', 'New website'],
      addProject: 'New project',
      invite: 'Invite your team',
      people: [
        ['Sara Ahmed', 'S'],
        ['Khalid Alotaibi', 'K'],
        ['Mona Salem', 'M'],
        ['Fahad Aldosari', 'F']
      ],
      email: 'sara@example.com',
      columns: { todo: 'To do', doing: 'In progress', review: 'Review', done: 'Done' },
      labels: { design: 'Design', dev: 'Code', content: 'Content', bug: 'Bug' },
      priorities: { low: 'Low', mid: 'Medium', high: 'High' },
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December'
      ],
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      views: ['Board', 'List', 'Calendar'],
      viewLabel: 'View',
      filters: ['Mine', 'Due this week'],
      filterLabel: 'Filters',
      tasks: [
        [
          'Home page design',
          'A page that shows the product and asks people to sign up, Arabic first.',
          ['First layout', 'Pick the images', 'Review the colors with the team']
        ],
        [
          'Connect the payment gateway',
          'We connect mada and Apple Pay, and test refunds before launch.',
          ['Test keys', 'Payment page', 'Refund test', 'Write down the steps']
        ],
        [
          'Write the campaign copy',
          'Five short messages for the campaign, friendly and clear.',
          ['First message', 'Second message']
        ],
        [
          'Fix the sign-in bug',
          'Some users are signed out a minute after they sign in.',
          ['Reproduce it', 'Fix it', 'Test on a phone']
        ],
        ['New product photos', 'Ten products on white, in natural light.', ['Product list', 'Photo session']],
        [
          'Review the button labels',
          'Make sure every button says exactly what it does.',
          ['Payment page', 'Account page']
        ],
        [
          'Set up analytics',
          'Measure sign-ups and purchases from day one.',
          ['Pick the tool', 'Sign-up events', 'Tracking board']
        ],
        ['Social posting plan', 'A weekly posting calendar for the campaign.', ['Content calendar']],
        [
          'Speed up the website',
          'The home page opens in under two seconds on a phone.',
          ['Compress the images', 'Defer the scripts']
        ],
        [
          'Pick the campaign colors',
          'A palette that fits the campaign and stays close to the identity.',
          ['Three proposals', 'Approve one']
        ]
      ],
      comments: [
        [1, 'I added two versions of the headline. Which is clearer?', '2 hours ago'],
        [0, 'The second one. Let us go with it.', 'An hour ago'],
        [3, 'The third text is a bit long on a phone.', 'Yesterday']
      ],
      alerts: [
        [1, 'commented on “Home page design”', '5 minutes ago', 0],
        [3, 'assigned you “Fix the sign-in bug”', 'An hour ago', 3],
        [2, 'finished “Review the button labels”', 'Yesterday', 5]
      ],
      commands: [
        ['plus', 'New task'],
        ['home', 'Go to the board'],
        ['menu', 'Go to the list'],
        ['clock', 'Go to the calendar'],
        ['settings', 'New project'],
        ['user', 'Invite your team']
      ],
      onboarding: {
        title: 'Get started with your team',
        lead: 'Four steps and the space is ready.',
        done: 'Well done, the space is ready.',
        steps: ['Create a project', 'Invite your team', 'Add your first task', 'Try the command palette (Ctrl K)'],
        hide: 'Hide this card'
      },
      ui: {
        search: 'Search or run a command',
        keys: 'Ctrl K',
        fold: 'Show or fold the menu',
        alerts: 'Alerts',
        markRead: 'Mark all as read',
        account: 'Your account',
        profile: 'Profile',
        shortcuts: 'Keyboard shortcuts',
        signOut: 'Sign out',
        newTask: 'New task',
        share: 'Share',
        close: 'Close',
        cancel: 'Cancel',
        add: 'Add',
        addCard: 'Add a task',
        addCardPh: 'Task title, then Enter',
        more: 'Options for {name}',
        moveTo: 'Move to',
        open: 'Open the task',
        remove: 'Delete the task',
        today: 'Today',
        noDate: 'No date',
        comments: 'Comments',
        commentsCount: 'Comments: {n}',
        write: 'Write a comment…',
        send: 'Send',
        activity: 'Activity',
        checklist: 'Checklist',
        addItem: 'Add an item, then Enter',
        description: 'Description',
        status: 'Status',
        priority: 'Priority',
        label: 'Label',
        title: 'Title',
        due: 'Due',
        assignees: 'People',
        addPerson: 'Add or remove a person',
        prevMonth: 'Previous month',
        nextMonth: 'Next month',
        more2: '+{n}',
        now: 'Just now',
        undo: 'Undo',
        picked: 'Selected: {n}',
        markDone: 'Mark as done',
        clear: 'Clear selection',
        pick: 'Select {name}',
        pickAll: 'Select every task',
        sortBy: 'Sort by {name}',
        head: ['Task', 'People', 'Due', 'Priority'],
        empty: ['No tasks here yet', 'Add the first task of this project, and it shows on the board.'],
        noMatch: ['No tasks match the filters', 'Try another filter, or clear them.', 'Clear the filters'],
        commandsTitle: 'Commands',
        tasksTitle: 'Tasks',
        noResults: 'Nothing matches this search.',
        paletteHint: 'Arrows to move, Enter to run, Esc to close',
        required: 'Type a title for the task.',
        nameRequired: 'Type a name for the project.',
        color: 'Color',
        colors: ['Blue', 'Violet', 'Green', 'Orange'],
        projectName: 'Project name',
        create: 'Create the project',
        deleteTitle: 'Delete the task?',
        deleteText: 'The task and its comments go. You can undo it for a few seconds.',
        deleteYes: 'Yes, delete',
        members: 'Project members',
        shortcutList: [
          ['Ctrl K', 'Command palette'],
          ['N', 'New task'],
          ['Esc', 'Close what is open']
        ]
      },
      log: {
        created: 'created the task',
        moved: 'moved it to “{col}”',
        commented: 'added a comment',
        checked: 'ticked a checklist item',
        renamed: 'changed the title'
      },
      toasts: {
        added: 'Task added to “{col}”',
        moved: 'Task moved to “{col}”',
        removed: 'Task deleted',
        project: 'Project created',
        invited: 'An invite link was sent to your team',
        doneMany: 'The selected tasks are marked as done',
        commented: 'Your comment was added',
        ws: 'You moved to the workspace',
        profile: 'Your profile is open',
        signedOut: 'This is an example: you stay signed in',
        wsNew: 'Create a new workspace from the team settings'
      }
    }
  };

  var CSS = [
    ':where(.sc-app, .sc-layer) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.sc-app, .sc-layer) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.sc-app, .sc-layer) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.sc-app { display: grid; grid-template-columns: 13rem minmax(0, 1fr); min-block-size: 40rem; }',
    '.sc-app[data-folded="true"] { grid-template-columns: 4.25rem minmax(0, 1fr); }',
    // The side column.
    '.sc-side { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); min-inline-size: 0; }',
    '.sc-ws { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); font-weight: 700; }',
    '.sc-ws:hover, .sc-ws[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.sc-ws > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; font-family: var(--font-heading); }',
    '.sc-ws > .hw-icon { transform: rotate(90deg); color: var(--color-muted-text); }',
    '.scene[dir="rtl"] .sc-ws > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-mark { flex: none; display: grid; place-items: center; inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-size: var(--sc-small); }',
    '.sc-group { display: grid; gap: 2px; }',
    '.sc-group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-2); margin-block-end: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.sc-item > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-item:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-item[aria-current="page"], .sc-item[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.sc-item small { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.sc-swatch { flex: none; inline-size: 0.7rem; block-size: 0.7rem; margin-inline: 0.3rem; border-radius: 3px; background: var(--color-primary); }',
    '[data-color="secondary"] > .sc-swatch, .sc-swatch[data-color="secondary"] { background: var(--color-secondary); }',
    '[data-color="success"] > .sc-swatch, .sc-swatch[data-color="success"] { background: var(--color-success); }',
    '[data-color="warning"] > .sc-swatch, .sc-swatch[data-color="warning"] { background: var(--color-warning); }',
    '.sc-mini { display: inline-grid; place-items: center; inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); color: var(--color-muted-text); }',
    '.sc-mini:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sc-invite { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3); border: 1px dashed var(--color-control-border); border-radius: var(--radius-md); color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-app[data-folded="true"] .sc-side .sc-item > span:not(.hw-icon):not(.sc-swatch), .sc-app[data-folded="true"] .sc-side .sc-item small, .sc-app[data-folded="true"] .sc-side .sc-group-head, .sc-app[data-folded="true"] .sc-side .sc-ws > :not(.sc-mark), .sc-app[data-folded="true"] .sc-invite > span:last-child { display: none; }',
    '.sc-app[data-folded="true"] .sc-side .sc-item, .sc-app[data-folded="true"] .sc-invite { justify-content: center; }',
    // The main column, the top bar and menus.
    '.sc-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4) var(--space-5) var(--space-5); min-inline-size: 0; }',
    '.sc-bar-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.sc-find { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; max-inline-size: 26rem; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); transition: border-color 0.15s; }',
    '.sc-find:hover { border-color: var(--color-primary); }',
    '.sc-find > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-size: var(--sc-small); white-space: nowrap; font-family: var(--font-numerals); }',
    '.sc-tools { position: relative; display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.sc-iconbtn { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.15s, color 0.15s; }',
    '.sc-iconbtn:hover, .sc-iconbtn[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.sc-dot { position: absolute; inset-block-start: -5px; inset-inline-end: -5px; min-inline-size: 1.2rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); border: 2px solid var(--color-background); font-size: 0.7rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    '.sc-me-btn { display: inline-flex; border-radius: var(--radius-full); }',
    '.sc-pop { position: absolute; z-index: 6; inset-block-start: calc(100% + var(--space-2)); inset-inline-end: 0; display: grid; gap: var(--space-1); inline-size: min(20rem, 90cqi); padding: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-drop 0.16s ease-out; }',
    '.sc-pop[data-side="start"] { inset-inline: 0 auto; }',
    '@keyframes sc-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '.sc-pop-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.sc-pop-head button { color: var(--color-accent-text); font-weight: 700; }',
    '.sc-pop-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); }',
    '.sc-pop-item:hover, .sc-pop-item[aria-checked="true"] { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-pop-item > span:last-child { display: grid; flex: 1; min-inline-size: 0; }',
    '.sc-pop-item small { color: var(--color-muted-text); }',
    '.sc-pop-item[data-tone="danger"] { color: var(--color-danger); font-weight: 700; }',
    '.sc-pop-item[data-tone="danger"] .hw-icon { transform: rotate(180deg); }',
    '.sc-unread { flex: none; align-self: start; inline-size: 0.55rem; block-size: 0.55rem; margin-block-start: 0.5em; border-radius: 50%; background: var(--color-primary); }',
    '.sc-pop-item[data-read="true"] .sc-unread { background: transparent; }',
    '.sc-pop hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 1.9em; block-size: 1.9em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); border: 2px solid var(--color-background); }',
    '.sc-avatar[data-p="1"] { color: var(--color-secondary); background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-background)); }',
    '.sc-avatar[data-p="2"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); }',
    '.sc-avatar[data-p="3"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-background)); }',
    '.sc-faces { display: inline-flex; }',
    '.sc-faces > .sc-avatar + .sc-avatar { margin-inline-start: -0.5em; }',
    // The project bar, views, filters.
    '.sc-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.sc-title { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); min-inline-size: 0; }',
    '.sc-title h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; overflow-wrap: anywhere; }',
    '.sc-top-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); line-height: 1.3; transition: background-color 0.15s; }',
    '.sc-alt:hover { background: var(--color-surface); }',
    '.sc-alt[data-tone="danger"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 50%, var(--color-background)); }',
    '.sc-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-tabs > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; }',
    '.sc-tabs > button:hover { color: var(--color-on-surface); }',
    '.sc-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.sc-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-chip { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color 0.15s, border-color 0.15s; }',
    '.sc-chip:hover { border-color: var(--color-primary); }',
    '.sc-chip[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-chip .hw-icon { inline-size: 1em; block-size: 1em; }',
    '.sc-link { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    // Labels and priorities.
    '.sc-label { display: inline-block; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; white-space: nowrap; }',
    '.sc-label[data-label="design"] { color: var(--color-secondary); background: color-mix(in srgb, var(--color-secondary) 13%, var(--color-background)); }',
    '.sc-label[data-label="dev"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 13%, var(--color-background)); }',
    '.sc-label[data-label="content"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, var(--color-background)); }',
    '.sc-label[data-label="bug"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 13%, var(--color-background)); }',
    '.sc-pri { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); }',
    '.sc-pri::before { content: ""; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 2px; background: var(--color-muted-text); }',
    '.sc-pri[data-pri="mid"]::before { background: var(--color-warning); }',
    '.sc-pri[data-pri="high"]::before { background: var(--color-danger); }',
    // The getting-started card.
    '.sc-start { display: grid; gap: var(--space-3); padding: var(--space-4); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 28%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.sc-start-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.sc-start-head > div { display: grid; gap: 2px; }',
    '.sc-start-head strong { font-family: var(--font-heading); }',
    '.sc-start-head small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-start ol { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-start li { display: inline-flex; align-items: center; gap: var(--space-2); }',
    '.sc-start li[data-done="true"] > span:last-child { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-start li button { color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-meter { display: block; block-size: 0.4em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.3s ease-out; }',
    '.sc-meter[data-full="true"] > span { background: var(--color-success); }',
    // Ticks and switches.
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.15em; block-size: 1.15em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-background); transition: background-color 0.15s; }',
    '.sc-box[aria-checked="true"], .sc-box[aria-checked="mixed"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-box[aria-checked="mixed"]::after { content: ""; inline-size: 0.55em; block-size: 2px; background: currentColor; }',
    // The board.
    '.sc-board { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(9.5rem, 100%), 1fr)); align-items: start; }',
    '.sc-col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding: var(--space-2); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.sc-col-head { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-2); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-col-head::before { content: ""; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-muted-text); }',
    '.sc-col[data-col="doing"] .sc-col-head::before { background: var(--color-warning); }',
    '.sc-col[data-col="review"] .sc-col-head::before { background: var(--color-info); }',
    '.sc-col[data-col="done"] .sc-col-head::before { background: var(--color-success); }',
    '.sc-col-head small { margin-inline-start: auto; padding-inline: var(--space-2); border-radius: var(--radius-full); background: var(--color-background); border: 1px solid var(--color-border); font-variant-numeric: tabular-nums; font-weight: 400; }',
    '.sc-card { position: relative; display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); cursor: pointer; transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s; }',
    '.sc-card:hover { border-color: var(--color-control-border); box-shadow: var(--shadow-md); transform: translateY(-1px); }',
    '.sc-card[data-done="true"] .sc-card-title { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-card-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-card-title { font-weight: 700; font-size: var(--sc-small); line-height: 1.45; overflow-wrap: anywhere; }',
    '.sc-card-title:hover { color: var(--color-accent-text); }',
    '.sc-card-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-card-meta > span { display: inline-flex; align-items: center; gap: 3px; }',
    '.sc-card-meta .sc-faces { margin-inline-start: auto; }',
    '.sc-card-meta .hw-icon { inline-size: 1em; block-size: 1em; }',
    '.sc-due[data-today="true"] { color: var(--color-danger); font-weight: 700; }',
    '.sc-progress { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.sc-progress .sc-meter { flex: 1; }',
    '.sc-bubble { position: relative; inline-size: 0.95em; block-size: 0.75em; border: 1.5px solid currentColor; border-radius: 3px; }',
    '.sc-card .sc-pop { inline-size: min(13rem, 90cqi); }',
    '.sc-card[data-menu-open="true"] { z-index: 7; }',
    '.sc-add { display: flex; align-items: center; gap: var(--space-1); padding: var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-add:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-add-form { display: grid; gap: var(--space-2); }',
    '.sc-add-form > div { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    // The list.
    '.sc-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.sc-table th, .sc-table td { padding-block: var(--space-2); padding-inline: var(--space-2); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; }',
    '.sc-table th { color: var(--color-muted-text); font-weight: 700; }',
    '.sc-table th button { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; }',
    '.sc-table th button .hw-icon { inline-size: 1em; block-size: 1em; transform: rotate(90deg); opacity: 0.35; }',
    '.scene[dir="rtl"] .sc-table th button .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-table th[aria-sort] button .hw-icon { opacity: 1; }',
    '.sc-table th[aria-sort="ascending"] button .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .sc-table th[aria-sort="ascending"] button .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.sc-table tr[data-group] th { padding-block-start: var(--space-4); color: var(--color-on-surface); font-size: var(--sc-small); }',
    '.sc-table tr[data-group] th span { display: inline-flex; align-items: center; gap: var(--space-2); }',
    '.sc-table tr[data-on="true"] td { background: color-mix(in srgb, var(--color-primary) 8%, transparent); }',
    '.sc-table td[data-col="due"] { font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.sc-row-title { font-weight: 700; color: var(--color-on-surface); }',
    '.sc-row-title:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sc-bulk { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-md); font-size: var(--sc-small); animation: sc-drop 0.16s ease-out; }',
    '.sc-bulk strong { margin-inline-end: auto; }',
    '.sc-bulk button { padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); font-weight: 700; border: 1px solid color-mix(in srgb, var(--color-on-primary) 45%, transparent); }',
    // The calendar.
    '.sc-cal-head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-cal-head strong { min-inline-size: 9rem; text-align: center; font-family: var(--font-heading); }',
    '.sc-cal-head .sc-iconbtn:first-child .hw-icon { transform: rotate(180deg); }',
    '.sc-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-block-start: 1px solid var(--color-border); border-inline-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-cal-day-name, .sc-cal-cell { min-inline-size: 0; border-block-end: 1px solid var(--color-border); border-inline-end: 1px solid var(--color-border); }',
    '.sc-cal-day-name { padding: var(--space-1); color: var(--color-muted-text); font-weight: 700; text-align: center; background: var(--color-surface); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-cal-cell { display: grid; align-content: start; gap: 2px; min-block-size: 5.5rem; padding: var(--space-1); overflow: hidden; }',
    '.sc-cal-cell[data-out="true"] { background: color-mix(in srgb, var(--color-on-surface) 3%, transparent); color: var(--color-muted-text); }',
    '.sc-cal-cell > b { justify-self: start; min-inline-size: 1.6em; padding-inline: 3px; border-radius: var(--radius-full); text-align: center; font-weight: 400; font-variant-numeric: tabular-nums; }',
    '.sc-cal-cell[data-today="true"] > b { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.sc-cal-chip { display: block; inline-size: 100%; padding-inline: var(--space-1); border-radius: var(--radius-sm); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-size: 0.8em; text-align: start; }',
    '.sc-cal-chip:hover { background: color-mix(in srgb, var(--color-primary) 22%, transparent); }',
    '.sc-cal-chip[data-done="true"] { color: var(--color-muted-text); text-decoration: line-through; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-cal-more { color: var(--color-muted-text); font-size: 0.8em; }',
    // Empty states.
    '.sc-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-7); padding-inline: var(--space-4); text-align: center; border: 1px dashed var(--color-control-border); border-radius: var(--radius-lg); }',
    '.sc-empty-art { position: relative; inline-size: 5rem; block-size: 3.6rem; margin-block-end: var(--space-2); }',
    '.sc-empty-art span { position: absolute; inline-size: 3.2rem; block-size: 2.4rem; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.sc-empty-art span:nth-child(1) { inset-block-start: 0; inset-inline-start: 0; transform: rotate(-6deg); }',
    '.sc-empty-art span:nth-child(2) { inset-block-end: 0; inset-inline-end: 0; background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); transform: rotate(5deg); }',
    '.sc-empty p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Fields, dialogs, the side panel, the palette, toasts, the drawer.
    '.sc-field { display: grid; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.sc-field > label, .sc-field > .sc-label-text { font-weight: 700; }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sc-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.sc-input { resize: vertical; min-block-size: 4.5em; }',
    '.sc-error { color: var(--color-danger); }',
    '.sc-row2 { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.sc-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-seg > button { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-colors { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-colors > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.sc-colors > button[aria-pressed="true"] { border: 2px solid var(--color-primary); font-weight: 700; }',
    '.sc-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: sc-fade 0.18s ease-out; }',
    '@keyframes sc-fade { from { opacity: 0; } }',
    '@keyframes sc-in-plus { from { opacity: 0; transform: translateX(24px); } }',
    '@keyframes sc-in-minus { from { opacity: 0; transform: translateX(-24px); } }',
    '@keyframes sc-pop { from { opacity: 0; transform: scale(0.97); } }',
    '.sc-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.sc-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(30rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: sc-pop 0.2s ease-out; }',
    '.sc-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.sc-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-modal p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-modal-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.sc-danger-btn { padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-danger); border-radius: var(--radius-md); font-weight: 700; }',
    '.sc-keys { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-keys li { display: flex; justify-content: space-between; gap: var(--space-3); }',
    '.sc-side-panel { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(30rem, 100%); background: var(--color-background); border-inline-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); animation: sc-in-plus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sc-side-panel { animation-name: sc-in-minus; }',
    '.sc-panel-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sc-panel-bar select { inline-size: auto; padding-block: var(--space-1); font-size: var(--sc-small); }',
    '.sc-panel-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.sc-panel-title { inline-size: 100%; padding: var(--space-1) var(--space-2); margin-inline: calc(-1 * var(--space-2)); font-family: var(--font-heading); font-size: var(--sc-h3); font-weight: 700; background: none; border: 1px solid transparent; border-radius: var(--radius-sm); }',
    '.sc-panel-title:hover { border-color: var(--color-border); }',
    '.sc-panel-title:focus { outline: none; border-color: var(--color-primary); }',
    '.sc-props { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-2) var(--space-4); margin: 0; font-size: var(--sc-small); }',
    '.sc-props dt { color: var(--color-muted-text); }',
    '.sc-props dd { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin: 0; min-inline-size: 0; position: relative; }',
    '.sc-props select { inline-size: auto; max-inline-size: 100%; padding-block: var(--space-1); font-size: var(--sc-small); }',
    '.sc-props .sc-pop { position: static; inline-size: 100%; box-shadow: var(--shadow-sm); }',
    '.sc-sub { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-check-list { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-check-list li { display: flex; align-items: center; gap: var(--space-2); padding-block: 2px; }',
    '.sc-check-list li[data-done="true"] > span { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-comments { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-comments li { display: flex; align-items: start; gap: var(--space-2); }',
    '.sc-comments li > div { display: grid; gap: 2px; flex: 1; min-inline-size: 0; padding: var(--space-2) var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-comments small { color: var(--color-muted-text); }',
    '.sc-comments p { margin: 0; overflow-wrap: anywhere; }',
    '.sc-composer { display: grid; gap: var(--space-2); }',
    '.sc-composer > div { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-log { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-log li { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-log b { color: var(--color-on-surface); }',
    '.sc-panel-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--color-border); background: var(--color-surface); }',
    '.sc-palette-wrap { display: grid; justify-items: center; align-content: start; padding: var(--space-5) var(--space-3); }',
    '.sc-palette { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(34rem, 100%); max-block-size: 100%; overflow: hidden; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: sc-pop 0.16s ease-out; }',
    '.sc-palette-q { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); color: var(--color-muted-text); }',
    '.sc-palette-q input { flex: 1; min-inline-size: 0; background: none; border: 0; outline: none; font-size: var(--sc-body); color: var(--color-on-surface); }',
    '.sc-palette-list { display: grid; align-content: start; gap: 2px; padding: var(--space-2); overflow-y: auto; font-size: var(--sc-small); }',
    '.sc-palette-list > small { padding: var(--space-2) var(--space-2) var(--space-1); color: var(--color-muted-text); font-weight: 700; }',
    '.sc-option { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); border-radius: var(--radius-md); cursor: pointer; }',
    '.sc-option > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-option[aria-selected="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-option[aria-selected="true"] .sc-label { color: var(--color-on-primary); background: color-mix(in srgb, var(--color-on-primary) 18%, transparent); }',
    '.sc-palette-foot { padding: var(--space-2) var(--space-4); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-toasts { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.sc-toast { pointer-events: auto; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-rise 0.22s ease-out; }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(8px); } }',
    '.sc-toast button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); inline-size: min(17rem, 85%); padding: var(--space-3); background: var(--color-surface); box-shadow: var(--shadow-lg); overflow-y: auto; animation: sc-in-minus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sc-drawer { animation-name: sc-in-plus; }',
    '@container (max-width: 44rem) { .sc-table [data-col="who"] { display: none; } }',
    '@container (max-width: 34rem) {',
    '  .sc-app, .sc-app[data-folded="true"] { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-app > .sc-side { display: none; }',
    '  .sc-main { padding: var(--space-3); }',
    '  .sc-find .sc-kbd, .sc-top .sc-faces { display: none; }',
    '  .sc-find { flex-basis: 7rem; }',
    '  .sc-table [data-col="pri"], .sc-table [data-col="check"] { display: none; }',
    '  .sc-cal-cell { min-block-size: 3.2rem; }',
    '  .sc-cal-chip { font-size: 0; block-size: 0.4rem; padding: 0; }',
    '  .sc-cal-more { display: none; }',
    '  .sc-modal { padding: var(--space-4); }',
    '}'
  ].join('\n');

  function start() {
    return {
      folded: false,
      drawer: false,
      pop: null,
      ws: 0,
      project: 0,
      projects: [0, 1, 2].map(function (p) {
        return { p: p, name: null, color: COLORS[p] };
      }),
      view: 0,
      mine: false,
      week: false,
      flabel: null,
      tasks: TASKS.map(function (t, i) {
        return {
          id: i + 1,
          t: t[0],
          title: null,
          desc: null,
          status: t[1],
          label: t[2],
          pri: t[3],
          who: t[4].slice(),
          due: t[5],
          project: t[6],
          checks: t[7].map(function (done, j) {
            return { t: j, text: null, done: done };
          }),
          comments: t[8].map(function (c) {
            return { c: c, who: null, text: null };
          }),
          log: [{ k: 'created', who: t[4][0], v: null }]
        };
      }),
      nextId: 100,
      open: null,
      people: false,
      menuFor: null,
      adding: null,
      addText: '',
      palette: false,
      pq: '',
      psel: 0,
      unread: [true, true, false],
      dialog: null,
      draft: null,
      errors: {},
      comment: '',
      newItem: '',
      sort: 'due',
      dir: 1,
      picked: [],
      month: 0,
      onboarding: true,
      steps: [true, false, false, false],
      toast: null,
      toastN: 0,
      undo: null,
      focus: null,
      opener: null
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var U = T.ui;
    var keyed = {};

    /* ---------- small builders ---------- */

    function b(cls, k, text, on, attrs) {
      var n = el('button', cls, text == null ? null : text);
      n.type = 'button';
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function ib(cls, k, meaning, label, on, attrs) {
      var n = b(cls || 'sc-iconbtn', k, null, on, attrs);
      n.setAttribute('aria-label', label);
      n.setAttribute('title', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function primary(label, k, on) {
      var n = ctx.button(label);
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      return n;
    }
    function avatar(p) {
      var a = el('span', 'sc-avatar', T.people[p][1]);
      a.setAttribute('data-p', String(p));
      a.setAttribute('title', T.people[p][0]);
      return a;
    }
    function faces(list) {
      var f = el('span', 'sc-faces');
      f.setAttribute(
        'aria-label',
        list
          .map(function (p) {
            return T.people[p][0];
          })
          .join('، ')
      );
      f.setAttribute('role', 'img');
      list.forEach(function (p) {
        f.appendChild(avatar(p));
      });
      return f;
    }
    function tick(k, on, label, click) {
      var n = b('sc-box', k, null, click, { role: 'checkbox', 'aria-checked': String(on), 'aria-label': label });
      if (on === true) n.appendChild(ctx.icon('check'));
      return n;
    }
    function meter(done, total) {
      var m = el('span', 'sc-meter');
      if (total && done === total) m.setAttribute('data-full', 'true');
      var f = el('span');
      f.style.inlineSize = total ? Math.round((done / total) * 100) + '%' : '0%';
      m.appendChild(f);
      return m;
    }
    function label(key) {
      var l = el('span', 'sc-label', T.labels[key]);
      l.setAttribute('data-label', key);
      return l;
    }
    function pri(key) {
      var p = el('span', 'sc-pri', T.priorities[key]);
      p.setAttribute('data-pri', key);
      return p;
    }
    function date(day) {
      if (day == null) return U.noDate;
      if (day === TODAY) return U.today;
      return ctx.num(day) + ' ' + T.months[MONTH];
    }
    function select(k, options, current, onChange, aria) {
      var s = el('select', 'sc-input');
      s.setAttribute('data-k', k);
      keyed[k] = s;
      if (aria) s.setAttribute('aria-label', aria);
      options.forEach(function (o, i) {
        var op = el('option', null, o);
        op.value = String(i);
        if (i === current) op.selected = true;
        s.appendChild(op);
      });
      s.addEventListener('change', function () {
        onChange(Number(s.value));
      });
      return s;
    }
    function field(labelText, control, error) {
      var f = el('div', 'sc-field');
      var id = 'sc-a-' + control.getAttribute('data-k');
      var l = el('label', null, labelText);
      l.setAttribute('for', id);
      control.id = id;
      f.appendChild(l);
      f.appendChild(control);
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'sc-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      }
      return f;
    }
    function input(k, value, onInput, placeholder) {
      var n = el('input', 'sc-input');
      n.type = 'text';
      n.value = value;
      n.setAttribute('data-k', k);
      keyed[k] = n;
      if (placeholder) n.placeholder = placeholder;
      if (onInput)
        n.addEventListener('input', function () {
          onInput(n.value);
        });
      return n;
    }

    /* ---------- the data as it stands ---------- */

    function titleOf(t) {
      return t.title != null ? t.title : t.t != null ? T.tasks[t.t][0] : '';
    }
    function descOf(t) {
      return t.desc != null ? t.desc : t.t != null ? T.tasks[t.t][1] : '';
    }
    function checkText(t, c) {
      return c.text != null ? c.text : T.tasks[t.t][2][c.t];
    }
    function projectName(i) {
      var p = S.projects[i];
      return p.name != null ? p.name : T.projects[p.p];
    }
    function task(id) {
      for (var i = 0; i < S.tasks.length; i++) if (S.tasks[i].id === id) return S.tasks[i];
      return null;
    }
    function inProject() {
      return S.tasks.filter(function (t) {
        return t.project === S.project;
      });
    }
    function filtered() {
      return inProject().filter(function (t) {
        if (S.mine && t.who.indexOf(0) === -1) return false;
        if (S.week && !(t.due != null && t.due >= TODAY && t.due < TODAY + 7)) return false;
        if (S.flabel && t.label !== S.flabel) return false;
        return true;
      });
    }
    function done(t) {
      return t.checks.filter(function (c) {
        return c.done;
      }).length;
    }

    /* ---------- state changes ---------- */

    function toast(key, value, undo) {
      var id = S.toastN + 1;
      ctx.set({ toast: { k: key, v: value == null ? null : value, id: id }, toastN: id, undo: undo || null });
      ctx.later(4500, function (s) {
        if (s.toast && s.toast.id === id) {
          s.toast = null;
          s.undo = null;
        }
      });
    }
    function update(id, fn) {
      ctx.set(function (s) {
        s.tasks = s.tasks.map(function (t) {
          if (t.id !== id) return t;
          var copy = JSON.parse(JSON.stringify(t));
          fn(copy);
          return copy;
        });
      });
    }
    function move(id, col) {
      var t = task(id);
      if (!t || t.status === col) return;
      var from = t.status;
      update(id, function (c) {
        c.status = col;
        c.log.push({ k: 'moved', who: 0, v: col });
      });
      ctx.set({ menuFor: null, focus: 'open-' + id });
      toast('moved', col, { k: 'move', id: id, v: from });
    }
    function step(i) {
      if (S.steps[i]) return;
      ctx.set(function (s) {
        s.steps = s.steps.slice();
        s.steps[i] = true;
      });
    }
    function openTask(id, opener) {
      ctx.set({
        open: id,
        people: false,
        menuFor: null,
        pop: null,
        palette: false,
        comment: '',
        newItem: '',
        focus: 'panel-close',
        opener: opener || null
      });
    }
    function newTask(status, opener) {
      ctx.set({
        dialog: 'new',
        draft: { title: '', status: COLUMNS.indexOf(status || 'todo'), who: 0, due: null, label: 0, pri: 1 },
        errors: {},
        pop: null,
        palette: false,
        focus: 'nt-title',
        opener: opener || null
      });
    }
    function addTask(fields) {
      var id = S.nextId;
      var t = {
        id: id,
        t: null,
        title: fields.title,
        desc: '',
        status: fields.status,
        label: fields.label,
        pri: fields.pri,
        who: fields.who,
        due: fields.due,
        project: S.project,
        checks: [],
        comments: [],
        log: [{ k: 'created', who: 0, v: null }]
      };
      ctx.set(function (s) {
        s.tasks = s.tasks.concat([t]);
        s.nextId = id + 1;
        s.steps = s.steps.slice();
        s.steps[2] = true;
      });
      toast('added', fields.status, { k: 'add', id: id });
      return id;
    }
    function removeTask(id) {
      var at = -1;
      S.tasks.forEach(function (t, i) {
        if (t.id === id) at = i;
      });
      if (at === -1) return;
      var gone = S.tasks[at];
      ctx.set(function (s) {
        s.tasks = s.tasks.filter(function (t) {
          return t.id !== id;
        });
        s.open = null;
        s.dialog = null;
        s.menuFor = null;
        s.picked = s.picked.filter(function (x) {
          return x !== id;
        });
        s.focus = 'new-task';
      });
      toast('removed', null, { k: 'remove', task: gone, at: at });
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      if (u.k === 'add')
        ctx.set(function (s) {
          s.tasks = s.tasks.filter(function (t) {
            return t.id !== u.id;
          });
        });
      else if (u.k === 'move')
        update(u.id, function (c) {
          c.status = u.v;
          c.log.pop();
        });
      else if (u.k === 'remove')
        ctx.set(function (s) {
          var list = s.tasks.slice();
          list.splice(Math.min(u.at, list.length), 0, u.task);
          s.tasks = list;
        });
      else if (u.k === 'many')
        ctx.set(function (s) {
          s.tasks = s.tasks.map(function (t) {
            var was = u.was[t.id];
            if (!was) return t;
            var c = JSON.parse(JSON.stringify(t));
            c.status = was;
            return c;
          });
        });
      ctx.set({ toast: null, undo: null });
    }
    function closeTop() {
      if (S.palette) {
        ctx.set({ palette: false, focus: S.opener || 'find' });
        return true;
      }
      if (S.dialog) {
        ctx.set({ dialog: null, errors: {}, focus: S.opener });
        return true;
      }
      if (S.open != null) {
        if (S.people) {
          ctx.set({ people: false, focus: 'people' });
          return true;
        }
        ctx.set({ open: null, focus: S.opener });
        return true;
      }
      if (S.adding) {
        ctx.set({ adding: null, addText: '', focus: 'add-' + S.adding });
        return true;
      }
      if (S.menuFor != null) {
        ctx.set({ menuFor: null, focus: 'menu-' + S.menuFor });
        return true;
      }
      if (S.pop || S.drawer) {
        ctx.set({ pop: null, drawer: false, focus: S.pop ? 'pop-' + S.pop : 'fold' });
        return true;
      }
      return false;
    }
    function inField(e) {
      var t = e.target;
      return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        if (closeTop()) e.preventDefault();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        openPalette();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'n' || e.key === 'N') && !inField(e)) {
        if (!S.dialog && !S.palette && S.open == null) {
          e.preventDefault();
          newTask('todo', 'new-task');
        }
      }
    }
    function openPalette() {
      ctx.set(function (s) {
        s.palette = true;
        s.pq = '';
        s.psel = 0;
        s.pop = null;
        s.focus = 'pal-q';
        s.steps = s.steps.slice();
        s.steps[3] = true;
      });
    }
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.offsetParent !== null;
        });
        if (!list.length) return;
        var active = box.getRootNode().activeElement;
        if (e.shiftKey && active === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && active === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    function focusLater() {
      if (!S.focus || !ctx.live) return;
      var want = S.focus;
      var layer = ctx.layer;
      // A later redraw may replace this one before it is on screen: whichever drawing is on screen moves the focus.
      Promise.resolve().then(function () {
        if (!layer.isConnected || S.focus !== want) return;
        S.focus = null;
        var n = layer.getRootNode().querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: true });
      });
    }

    /* ---------- the frame ---------- */

    var root = el('div', 'sc-app');
    if (S.folded) root.setAttribute('data-folded', 'true');
    root.addEventListener('keydown', onKey);
    ctx.layer.addEventListener('keydown', onKey);
    // A click outside an open menu closes it (in the page and in the layer over it).
    function outside(e) {
      if (S.pop && !e.target.closest('[data-pop]')) ctx.set({ pop: null });
      else if (S.menuFor != null && !e.target.closest('[data-menu]')) ctx.set({ menuFor: null });
      else if (S.people && !e.target.closest('[data-pop="people"]')) ctx.set({ people: false });
    }
    root.addEventListener('click', outside);
    ctx.layer.addEventListener('click', outside);

    function sideContent(inDrawer) {
      var box = document.createDocumentFragment();
      var wsWrap = el('div');
      wsWrap.style.position = 'relative';
      wsWrap.setAttribute('data-pop', 'ws');
      var ws = b(
        'sc-ws',
        (inDrawer ? 'd-' : '') + 'pop-ws',
        null,
        function () {
          ctx.set({ pop: S.pop === 'ws' ? null : 'ws' });
        },
        {
          'aria-expanded': String(S.pop === 'ws'),
          'aria-haspopup': 'true',
          'aria-label': T.wsLabel + ': ' + T.ws[S.ws]
        }
      );
      ws.appendChild(el('span', 'sc-mark', T.ws[S.ws].charAt(0)));
      ws.appendChild(el('span', null, T.ws[S.ws]));
      ws.appendChild(ctx.icon('chevron'));
      wsWrap.appendChild(ws);
      if (S.pop === 'ws') {
        var wp = el('div', 'sc-pop');
        wp.setAttribute('data-side', 'start');
        wp.setAttribute('role', 'menu');
        wp.setAttribute('aria-label', T.wsLabel);
        T.ws.forEach(function (w, i) {
          var it = b(
            'sc-pop-item',
            'ws-' + i,
            null,
            function () {
              ctx.set({ ws: i, pop: null, focus: 'pop-ws' });
              toast('ws');
            },
            { role: 'menuitemradio', 'aria-checked': String(i === S.ws) }
          );
          it.appendChild(el('span', 'sc-mark', w.charAt(0)));
          var tx = el('span');
          tx.appendChild(el('span', null, w));
          it.appendChild(tx);
          if (i === S.ws) it.appendChild(ctx.icon('check'));
          wp.appendChild(it);
        });
        wp.appendChild(el('hr'));
        var nw = b(
          'sc-pop-item',
          'ws-new',
          null,
          function () {
            ctx.set({ pop: null });
            toast('wsNew');
          },
          { role: 'menuitem' }
        );
        nw.appendChild(ctx.icon('plus'));
        nw.appendChild(el('span', null, T.wsNew));
        wp.appendChild(nw);
        wsWrap.appendChild(wp);
      }
      box.appendChild(wsWrap);

      var nav = el('div', 'sc-group');
      [
        [
          'home',
          function () {
            ctx.set({ view: 0, mine: false, drawer: false });
          },
          S.view === 0 && !S.mine
        ],
        [
          'check',
          function () {
            ctx.set({ mine: !S.mine, drawer: false });
          },
          S.mine
        ],
        [
          'clock',
          function () {
            ctx.set({ view: 2, drawer: false });
          },
          S.view === 2
        ]
      ].forEach(function (n, i) {
        var it = b('sc-item', (inDrawer ? 'd-' : '') + 'nav-' + i, null, n[1], { 'aria-pressed': String(n[2]) });
        if (S.folded && !inDrawer) it.setAttribute('aria-label', T.nav[i]);
        it.appendChild(ctx.icon(n[0]));
        it.appendChild(el('span', null, T.nav[i]));
        if (i === 1) {
          var mine = S.tasks.filter(function (t) {
            return t.who.indexOf(0) !== -1 && t.status !== 'done';
          }).length;
          it.appendChild(el('small', null, ctx.num(mine)));
        }
        nav.appendChild(it);
      });
      box.appendChild(nav);

      var projects = el('div', 'sc-group');
      var ph = el('div', 'sc-group-head');
      ph.appendChild(el('span', null, T.projectsTitle));
      ph.appendChild(
        ib('sc-mini', (inDrawer ? 'd-' : '') + 'add-project', 'plus', T.addProject, function () {
          ctx.set({
            dialog: 'project',
            draft: { name: '', color: 0 },
            errors: {},
            drawer: false,
            focus: 'np-name',
            opener: 'add-project'
          });
        })
      );
      projects.appendChild(ph);
      S.projects.forEach(function (p, i) {
        var it = b('sc-item', (inDrawer ? 'd-' : '') + 'project-' + i, null, function () {
          ctx.set({ project: i, drawer: false, picked: [], open: null });
          ctx.reveal(0);
        });
        it.setAttribute('data-color', p.color);
        if (i === S.project) it.setAttribute('aria-current', 'page');
        if (S.folded && !inDrawer) it.setAttribute('aria-label', projectName(i));
        it.appendChild(el('span', 'sc-swatch'));
        it.appendChild(el('span', null, projectName(i)));
        var count = S.tasks.filter(function (t) {
          return t.project === i && t.status !== 'done';
        }).length;
        it.appendChild(el('small', null, ctx.num(count)));
        projects.appendChild(it);
      });
      box.appendChild(projects);

      var inv = b('sc-invite', (inDrawer ? 'd-' : '') + 'invite', null, function () {
        step(1);
        toast('invited');
      });
      if (S.folded && !inDrawer) inv.setAttribute('aria-label', T.invite);
      inv.appendChild(ctx.icon('user'));
      inv.appendChild(el('span', null, T.invite));
      box.appendChild(inv);
      return box;
    }

    var side = el('nav', 'sc-side');
    side.setAttribute('aria-label', T.projectsTitle);
    side.appendChild(sideContent(false));
    root.appendChild(side);

    var main = el('main', 'sc-main');
    var bar = el('div', 'sc-bar-top');
    bar.appendChild(
      ib(
        'sc-iconbtn',
        'fold',
        'menu',
        U.fold,
        function () {
          if (root.getBoundingClientRect().width < 34 * 16) ctx.set({ drawer: true, focus: 'd-nav-0', opener: 'fold' });
          else ctx.set({ folded: !S.folded });
        },
        { 'aria-expanded': String(S.drawer || !S.folded) }
      )
    );
    var find = b(
      'sc-find',
      'find',
      null,
      function () {
        ctx.set({ opener: 'find' });
        openPalette();
      },
      { 'aria-haspopup': 'dialog' }
    );
    find.appendChild(ctx.icon('search'));
    find.appendChild(el('span', null, U.search));
    var kb = el('span', 'sc-kbd', U.keys);
    kb.setAttribute('dir', 'ltr');
    kb.setAttribute('aria-hidden', 'true');
    find.appendChild(kb);
    bar.appendChild(find);

    var tools = el('div', 'sc-tools');
    var unread = S.unread.filter(Boolean).length;
    var bellWrap = el('div');
    bellWrap.setAttribute('data-pop', 'alerts');
    var bell = ib(
      'sc-iconbtn',
      'pop-alerts',
      'bell',
      U.alerts,
      function () {
        ctx.set({ pop: S.pop === 'alerts' ? null : 'alerts' });
      },
      { 'aria-expanded': String(S.pop === 'alerts'), 'aria-haspopup': 'true' }
    );
    if (unread) {
      var dot = el('span', 'sc-dot', ctx.num(unread));
      dot.setAttribute('aria-hidden', 'true');
      bell.appendChild(dot);
    }
    bellWrap.appendChild(bell);
    if (S.pop === 'alerts') {
      var ap = el('div', 'sc-pop');
      ap.setAttribute('role', 'dialog');
      ap.setAttribute('aria-label', U.alerts);
      var aph = el('div', 'sc-pop-head');
      aph.appendChild(el('strong', null, U.alerts));
      if (unread)
        aph.appendChild(
          b(null, 'mark-read', U.markRead, function () {
            ctx.set({ unread: [false, false, false], focus: 'pop-alerts' });
          })
        );
      ap.appendChild(aph);
      T.alerts.forEach(function (a, i) {
        var it = b('sc-pop-item', 'alert-' + i, null, function () {
          var read = S.unread.slice();
          read[i] = false;
          var target = S.tasks.filter(function (t) {
            return t.t === a[3];
          })[0];
          ctx.set({ unread: read, pop: null });
          if (target) {
            ctx.set({ project: target.project });
            openTask(target.id, 'pop-alerts');
          }
        });
        if (!S.unread[i]) it.setAttribute('data-read', 'true');
        it.appendChild(el('span', 'sc-unread'));
        it.appendChild(avatar(a[0]));
        var tx = el('span');
        var line = el('span');
        line.appendChild(el('strong', null, T.people[a[0]][0]));
        line.appendChild(document.createTextNode(' ' + a[1]));
        tx.appendChild(line);
        tx.appendChild(el('small', null, a[2]));
        it.appendChild(tx);
        ap.appendChild(it);
      });
      bellWrap.appendChild(ap);
    }
    tools.appendChild(bellWrap);
    var meWrap = el('div');
    meWrap.setAttribute('data-pop', 'me');
    var meBtn = b(
      'sc-me-btn',
      'pop-me',
      null,
      function () {
        ctx.set({ pop: S.pop === 'me' ? null : 'me' });
      },
      { 'aria-label': U.account, 'aria-expanded': String(S.pop === 'me'), 'aria-haspopup': 'true' }
    );
    meBtn.appendChild(avatar(0));
    meWrap.appendChild(meBtn);
    if (S.pop === 'me') {
      var mp = el('div', 'sc-pop');
      mp.setAttribute('role', 'menu');
      mp.setAttribute('aria-label', U.account);
      var who = el('div', 'sc-pop-item');
      who.appendChild(avatar(0));
      var whoT = el('span');
      whoT.appendChild(el('strong', null, T.people[0][0]));
      var mail = el('small');
      mail.appendChild(el('bdi', null, T.email));
      whoT.appendChild(mail);
      who.appendChild(whoT);
      mp.appendChild(who);
      mp.appendChild(el('hr'));
      [
        [
          'user',
          U.profile,
          function () {
            ctx.set({ pop: null });
            toast('profile');
          }
        ],
        [
          'settings',
          U.shortcuts,
          function () {
            ctx.set({ pop: null, dialog: 'keys', focus: 'modal-close', opener: 'pop-me' });
          }
        ]
      ].forEach(function (m, i) {
        var it = b('sc-pop-item', 'me-' + i, null, m[2], { role: 'menuitem' });
        it.appendChild(ctx.icon(m[0]));
        it.appendChild(el('span', null, m[1]));
        mp.appendChild(it);
      });
      mp.appendChild(el('hr'));
      var out = b(
        'sc-pop-item',
        'me-out',
        null,
        function () {
          ctx.set({ pop: null, focus: 'pop-me' });
          toast('signedOut');
        },
        { role: 'menuitem', 'data-tone': 'danger' }
      );
      out.appendChild(ctx.icon('arrow'));
      out.appendChild(el('span', null, U.signOut));
      mp.appendChild(out);
      meWrap.appendChild(mp);
    }
    tools.appendChild(meWrap);
    bar.appendChild(tools);
    main.appendChild(bar);

    /* ---------- the project ---------- */

    var top = el('div', 'sc-top');
    var title = el('div', 'sc-title');
    var pdot = el('span', 'sc-swatch');
    pdot.setAttribute('data-color', S.projects[S.project].color);
    title.appendChild(pdot);
    title.appendChild(el('h2', null, projectName(S.project)));
    var members = faces([0, 1, 2, 3]);
    members.setAttribute('aria-label', U.members + ': ' + members.getAttribute('aria-label'));
    title.appendChild(members);
    top.appendChild(title);
    var acts = el('div', 'sc-top-actions');
    acts.appendChild(
      b('sc-alt', 'share', U.share, function () {
        step(1);
        toast('invited');
      })
    );
    acts.appendChild(
      primary(U.newTask, 'new-task', function () {
        newTask('todo', 'new-task');
      })
    );
    top.appendChild(acts);
    main.appendChild(top);

    if (S.onboarding) {
      var O = T.onboarding;
      var all = S.steps.every(Boolean);
      var card = el('section', 'sc-start');
      card.setAttribute('aria-label', O.title);
      var sh = el('div', 'sc-start-head');
      var st = el('div');
      st.appendChild(el('strong', null, all ? O.done : O.title));
      st.appendChild(el('small', null, O.lead));
      sh.appendChild(st);
      sh.appendChild(
        ib('sc-mini', 'hide-start', 'close', O.hide, function () {
          ctx.set({ onboarding: false, focus: 'new-task' });
        })
      );
      card.appendChild(sh);
      var doneCount = S.steps.filter(Boolean).length;
      card.appendChild(meter(doneCount, 4));
      var ol = el('ol');
      O.steps.forEach(function (s, i) {
        var li = el('li');
        if (S.steps[i]) li.setAttribute('data-done', 'true');
        var bx = el('span', 'sc-box');
        bx.setAttribute('aria-hidden', 'true');
        if (S.steps[i]) {
          bx.setAttribute('aria-checked', 'true');
          bx.appendChild(ctx.icon('check'));
        }
        li.appendChild(bx);
        if (S.steps[i]) li.appendChild(el('span', null, s));
        else
          li.appendChild(
            b(null, 'step-' + i, s, function () {
              if (i === 1) {
                step(1);
                toast('invited');
              } else if (i === 2) newTask('todo', 'step-2');
              else if (i === 3) {
                ctx.set({ opener: 'step-3' });
                openPalette();
              }
            })
          );
        ol.appendChild(li);
      });
      card.appendChild(ol);
      main.appendChild(card);
    }

    var views = el('div', 'sc-tabs');
    views.setAttribute('role', 'tablist');
    views.setAttribute('aria-label', T.viewLabel);
    T.views.forEach(function (v, i) {
      var tb = b(
        null,
        'view-' + i,
        null,
        function () {
          ctx.set({ view: i, picked: [] });
        },
        { role: 'tab', 'aria-selected': String(i === S.view) }
      );
      tb.appendChild(ctx.icon(['home', 'menu', 'clock'][i]));
      tb.appendChild(el('span', null, v));
      views.appendChild(tb);
    });
    main.appendChild(views);

    var chips = el('div', 'sc-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', T.filterLabel);
    [
      ['mine', S.mine],
      ['week', S.week]
    ].forEach(function (f, i) {
      var c = b(
        'sc-chip',
        'f-' + f[0],
        null,
        function () {
          var patch = {};
          patch[f[0]] = !S[f[0]];
          ctx.set(patch);
        },
        { 'aria-pressed': String(f[1]) }
      );
      c.appendChild(ctx.icon(i ? 'clock' : 'user'));
      c.appendChild(el('span', null, T.filters[i]));
      chips.appendChild(c);
    });
    LABELS.forEach(function (l) {
      var c = b(
        'sc-chip',
        'f-label-' + l,
        T.labels[l],
        function () {
          ctx.set({ flabel: S.flabel === l ? null : l });
        },
        { 'aria-pressed': String(S.flabel === l) }
      );
      chips.appendChild(c);
    });
    main.appendChild(chips);

    var list = filtered();
    var anyFilter = S.mine || S.week || S.flabel;
    if (!inProject().length) {
      var empty = el('div', 'sc-empty');
      var art = el('div', 'sc-empty-art');
      art.setAttribute('aria-hidden', 'true');
      art.appendChild(el('span'));
      art.appendChild(el('span'));
      empty.appendChild(art);
      empty.appendChild(el('strong', null, U.empty[0]));
      empty.appendChild(el('p', null, U.empty[1]));
      empty.appendChild(
        primary(U.newTask, 'empty-new', function () {
          newTask('todo', 'empty-new');
        })
      );
      main.appendChild(empty);
    } else if (!list.length && anyFilter) {
      var none = el('div', 'sc-empty');
      none.appendChild(ctx.icon('search'));
      none.appendChild(el('strong', null, U.noMatch[0]));
      none.appendChild(el('p', null, U.noMatch[1]));
      none.appendChild(
        b('sc-alt', 'clear-filters', U.noMatch[2], function () {
          ctx.set({ mine: false, week: false, flabel: null, focus: 'f-mine' });
        })
      );
      main.appendChild(none);
    } else if (S.view === 0) main.appendChild(board(list));
    else if (S.view === 1) main.appendChild(table(list));
    else main.appendChild(calendar(list));

    root.appendChild(main);

    /* ---------- the three views ---------- */

    function board(list) {
      var box = el('div', 'sc-board');
      COLUMNS.forEach(function (col) {
        var items = list.filter(function (t) {
          return t.status === col;
        });
        var c = el('section', 'sc-col');
        c.setAttribute('data-col', col);
        c.setAttribute('aria-label', T.columns[col]);
        var h = el('div', 'sc-col-head');
        h.appendChild(el('span', null, T.columns[col]));
        h.appendChild(el('small', null, ctx.num(items.length)));
        c.appendChild(h);
        items.forEach(function (t) {
          c.appendChild(cardOf(t));
        });
        if (S.adding === col) {
          var form = el('div', 'sc-add-form');
          var inp = input(
            'add-input',
            S.addText,
            function (v) {
              ctx.keep({ addText: v });
            },
            U.addCardPh
          );
          inp.setAttribute('aria-label', U.addCard + ': ' + T.columns[col]);
          function commit() {
            var text = S.addText.trim();
            if (!text) return ctx.set({ focus: 'add-input' });
            addTask({ title: text, status: col, label: 'content', pri: 'mid', who: [0], due: null });
            ctx.set({ addText: '', focus: 'add-input' });
          }
          inp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            }
          });
          form.appendChild(inp);
          var row = el('div');
          row.appendChild(primary(U.add, 'add-commit', commit));
          row.appendChild(
            b('sc-alt', 'add-cancel', U.cancel, function () {
              ctx.set({ adding: null, addText: '', focus: 'add-' + col });
            })
          );
          form.appendChild(row);
          c.appendChild(form);
        } else {
          var add = b('sc-add', 'add-' + col, null, function () {
            ctx.set({ adding: col, addText: '', focus: 'add-input' });
          });
          add.appendChild(ctx.icon('plus'));
          add.appendChild(el('span', null, U.addCard));
          c.appendChild(add);
        }
        box.appendChild(c);
      });
      return box;
    }

    function cardOf(t) {
      var c = el('article', 'sc-card');
      if (t.status === 'done') c.setAttribute('data-done', 'true');
      if (S.menuFor === t.id) c.setAttribute('data-menu-open', 'true');
      c.addEventListener('click', function (e) {
        if (e.target.closest('[data-menu]')) return;
        openTask(t.id, 'open-' + t.id);
      });
      var topRow = el('div', 'sc-card-top');
      topRow.appendChild(label(t.label));
      var mw = el('div');
      mw.setAttribute('data-menu', String(t.id));
      mw.style.position = 'relative';
      var mb = ib(
        'sc-mini',
        'menu-' + t.id,
        'menu',
        fill(U.more, { name: titleOf(t) }),
        function () {
          ctx.set({ menuFor: S.menuFor === t.id ? null : t.id, pop: null });
        },
        { 'aria-expanded': String(S.menuFor === t.id), 'aria-haspopup': 'true' }
      );
      mw.appendChild(mb);
      if (S.menuFor === t.id) {
        var pop = el('div', 'sc-pop');
        pop.setAttribute('role', 'menu');
        pop.setAttribute('aria-label', fill(U.more, { name: titleOf(t) }));
        pop.appendChild(el('small', 'sc-sub', U.moveTo));
        COLUMNS.forEach(function (col) {
          if (col === t.status) return;
          var it = b(
            'sc-pop-item',
            'move-' + t.id + '-' + col,
            null,
            function () {
              move(t.id, col);
            },
            { role: 'menuitem' }
          );
          it.appendChild(ctx.icon('arrow'));
          it.appendChild(el('span', null, T.columns[col]));
          pop.appendChild(it);
        });
        pop.appendChild(el('hr'));
        var op = b(
          'sc-pop-item',
          'cm-open-' + t.id,
          null,
          function () {
            openTask(t.id, 'open-' + t.id);
          },
          { role: 'menuitem' }
        );
        op.appendChild(ctx.icon('search'));
        op.appendChild(el('span', null, U.open));
        pop.appendChild(op);
        var rm = b(
          'sc-pop-item',
          'cm-remove-' + t.id,
          null,
          function () {
            removeTask(t.id);
          },
          { role: 'menuitem', 'data-tone': 'danger' }
        );
        rm.appendChild(ctx.icon('close'));
        rm.appendChild(el('span', null, U.remove));
        pop.appendChild(rm);
        mw.appendChild(pop);
      }
      topRow.appendChild(mw);
      c.appendChild(topRow);
      c.appendChild(
        b('sc-card-title', 'open-' + t.id, titleOf(t), function () {
          openTask(t.id, 'open-' + t.id);
        })
      );
      if (t.checks.length) {
        var pr = el('div', 'sc-progress');
        pr.appendChild(meter(done(t), t.checks.length));
        pr.appendChild(el('span', null, ctx.num(done(t)) + '/' + ctx.num(t.checks.length)));
        c.appendChild(pr);
      }
      var meta = el('div', 'sc-card-meta');
      var due = el('span', 'sc-due');
      if (t.due === TODAY && t.status !== 'done') due.setAttribute('data-today', 'true');
      due.appendChild(ctx.icon('clock'));
      due.appendChild(el('span', null, date(t.due)));
      meta.appendChild(due);
      if (t.comments.length) {
        var cm = el('span');
        cm.setAttribute('aria-label', fill(U.commentsCount, { n: ctx.num(t.comments.length) }));
        var bubble = el('span', 'sc-bubble');
        bubble.setAttribute('aria-hidden', 'true');
        cm.appendChild(bubble);
        var cn = el('span', null, ctx.num(t.comments.length));
        cn.setAttribute('aria-hidden', 'true');
        cm.appendChild(cn);
        meta.appendChild(cm);
      }
      meta.appendChild(faces(t.who));
      c.appendChild(meta);
      return c;
    }

    function table(list) {
      var box = el('div');
      box.style.display = 'grid';
      box.style.gap = 'var(--space-3)';
      if (S.picked.length) {
        var bulk = el('div', 'sc-bulk');
        bulk.setAttribute('role', 'status');
        bulk.appendChild(el('strong', null, fill(U.picked, { n: ctx.num(S.picked.length) })));
        bulk.appendChild(
          b(null, 'bulk-done', U.markDone, function () {
            var was = {};
            S.picked.forEach(function (id) {
              was[id] = task(id).status;
            });
            ctx.set(function (s) {
              s.tasks = s.tasks.map(function (t) {
                if (s.picked.indexOf(t.id) === -1) return t;
                var c = JSON.parse(JSON.stringify(t));
                c.status = 'done';
                return c;
              });
              s.picked = [];
              s.focus = 'pick-all';
            });
            toast('doneMany', null, { k: 'many', was: was });
          })
        );
        bulk.appendChild(
          b(null, 'bulk-clear', U.clear, function () {
            ctx.set({ picked: [], focus: 'pick-all' });
          })
        );
        box.appendChild(bulk);
      }
      var tb = el('table', 'sc-table');
      var thead = el('thead');
      var hr = el('tr');
      var th0 = el('th');
      th0.setAttribute('data-col', 'check');
      var ids = list.map(function (t) {
        return t.id;
      });
      var allOn =
        ids.length &&
        ids.every(function (id) {
          return S.picked.indexOf(id) !== -1;
        });
      var someOn = ids.some(function (id) {
        return S.picked.indexOf(id) !== -1;
      });
      th0.appendChild(
        tick('pick-all', allOn ? true : someOn ? 'mixed' : false, U.pickAll, function () {
          ctx.set({ picked: allOn ? [] : ids });
        })
      );
      hr.appendChild(th0);
      [
        ['title', null],
        [null, 'who'],
        ['due', null],
        ['pri', 'pri']
      ].forEach(function (c, i) {
        var th = el('th');
        if (c[1]) th.setAttribute('data-col', c[1]);
        if (!c[0]) th.textContent = U.head[i];
        else {
          if (S.sort === c[0]) th.setAttribute('aria-sort', S.dir > 0 ? 'ascending' : 'descending');
          var sb = b(
            null,
            'sort-' + c[0],
            null,
            function () {
              ctx.set({ sort: c[0], dir: S.sort === c[0] ? -S.dir : 1 });
            },
            { 'aria-label': fill(U.sortBy, { name: U.head[i] }) }
          );
          sb.appendChild(el('span', null, U.head[i]));
          sb.appendChild(ctx.icon('chevron'));
          th.appendChild(sb);
        }
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      tb.appendChild(thead);
      var tbody = el('tbody');
      var by = S.sort;
      COLUMNS.forEach(function (col) {
        var rows = list
          .filter(function (t) {
            return t.status === col;
          })
          .sort(function (a, c) {
            var x =
              by === 'title'
                ? titleOf(a).localeCompare(titleOf(c))
                : by === 'pri'
                  ? PRIORITIES.indexOf(a.pri) - PRIORITIES.indexOf(c.pri)
                  : (a.due == null ? 99 : a.due) - (c.due == null ? 99 : c.due);
            return (x || a.id - c.id) * S.dir;
          });
        if (!rows.length) return;
        var gr = el('tr');
        gr.setAttribute('data-group', col);
        var gth = el('th');
        gth.setAttribute('colspan', '5');
        gth.setAttribute('scope', 'colgroup');
        var gs = el('span');
        gs.appendChild(el('span', null, T.columns[col]));
        gs.appendChild(el('small', null, ctx.num(rows.length)));
        gth.appendChild(gs);
        gr.appendChild(gth);
        tbody.appendChild(gr);
        rows.forEach(function (t) {
          var tr = el('tr');
          var on = S.picked.indexOf(t.id) !== -1;
          if (on) tr.setAttribute('data-on', 'true');
          var c0 = el('td');
          c0.setAttribute('data-col', 'check');
          c0.appendChild(
            tick('pick-' + t.id, on, fill(U.pick, { name: titleOf(t) }), function () {
              ctx.set(function (s) {
                s.picked =
                  s.picked.indexOf(t.id) === -1
                    ? s.picked.concat([t.id])
                    : s.picked.filter(function (x) {
                        return x !== t.id;
                      });
              });
            })
          );
          tr.appendChild(c0);
          var c1 = el('td');
          c1.appendChild(
            b('sc-row-title', 'open-' + t.id, titleOf(t), function () {
              openTask(t.id, 'open-' + t.id);
            })
          );
          c1.appendChild(document.createTextNode(' '));
          c1.appendChild(label(t.label));
          tr.appendChild(c1);
          var c2 = el('td');
          c2.setAttribute('data-col', 'who');
          c2.appendChild(faces(t.who));
          tr.appendChild(c2);
          var c3 = el('td', 'sc-due', date(t.due));
          c3.setAttribute('data-col', 'due');
          if (t.due === TODAY && t.status !== 'done') c3.setAttribute('data-today', 'true');
          tr.appendChild(c3);
          var c4 = el('td');
          c4.setAttribute('data-col', 'pri');
          c4.appendChild(pri(t.pri));
          tr.appendChild(c4);
          tbody.appendChild(tr);
        });
      });
      tb.appendChild(tbody);
      box.appendChild(tb);
      return box;
    }

    function calendar(list) {
      var box = el('div');
      box.style.display = 'grid';
      box.style.gap = 'var(--space-3)';
      var first = new Date(YEAR, MONTH + S.month, 1);
      var y = first.getFullYear();
      var m = first.getMonth();
      var head = el('div', 'sc-cal-head');
      head.appendChild(
        ib('sc-iconbtn', 'cal-prev', 'arrow', U.prevMonth, function () {
          ctx.set({ month: S.month - 1 });
        })
      );
      var mt = el('strong', null, T.months[m] + ' ' + ctx.num(y, { useGrouping: false }));
      mt.setAttribute('aria-live', 'polite');
      head.appendChild(mt);
      head.appendChild(
        ib('sc-iconbtn', 'cal-next', 'arrow', U.nextMonth, function () {
          ctx.set({ month: S.month + 1 });
        })
      );
      if (S.month)
        head.appendChild(
          b('sc-link', 'cal-today', U.today, function () {
            ctx.set({ month: 0, focus: 'cal-next' });
          })
        );
      box.appendChild(head);
      var grid = el('div', 'sc-cal');
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', T.months[m] + ' ' + y);
      var names = el('div');
      names.style.display = 'contents';
      names.setAttribute('role', 'row');
      T.days.forEach(function (d) {
        var n = el('div', 'sc-cal-day-name', d);
        n.setAttribute('role', 'columnheader');
        names.appendChild(n);
      });
      grid.appendChild(names);
      var lead = first.getDay();
      var daysIn = new Date(y, m + 1, 0).getDate();
      var cells = Math.ceil((lead + daysIn) / 7) * 7;
      var row = null;
      for (var i = 0; i < cells; i++) {
        if (i % 7 === 0) {
          row = el('div');
          row.style.display = 'contents';
          row.setAttribute('role', 'row');
          grid.appendChild(row);
        }
        var day = i - lead + 1;
        var cell = el('div', 'sc-cal-cell');
        cell.setAttribute('role', 'gridcell');
        if (day < 1 || day > daysIn) {
          cell.setAttribute('data-out', 'true');
          row.appendChild(cell);
          continue;
        }
        if (S.month === 0 && day === TODAY) cell.setAttribute('data-today', 'true');
        cell.appendChild(el('b', null, ctx.num(day)));
        var due =
          S.month === 0
            ? list.filter(function (t) {
                return t.due === day;
              })
            : [];
        due.slice(0, 2).forEach(function (t) {
          var chip = b('sc-cal-chip', 'cal-' + t.id, titleOf(t), function () {
            openTask(t.id, 'cal-' + t.id);
          });
          if (t.status === 'done') chip.setAttribute('data-done', 'true');
          chip.setAttribute('title', titleOf(t));
          cell.appendChild(chip);
        });
        if (due.length > 2) cell.appendChild(el('span', 'sc-cal-more', fill(U.more2, { n: ctx.num(due.length - 2) })));
        row.appendChild(cell);
      }
      box.appendChild(grid);
      return box;
    }

    /* ---------- overlays ---------- */

    function veil(close, cls) {
      var v = el('div', 'sc-veil' + (cls ? ' ' + cls : ''));
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function modal(titleText, k) {
      var wrap = veil(function () {
        ctx.set({ dialog: null, errors: {}, focus: S.opener });
      }, 'sc-modal-wrap');
      var m = el('div', 'sc-modal');
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'sc-modal-title');
      m.setAttribute('data-scroll', k);
      var head = el('div', 'sc-modal-head');
      var h = el('h3', null, titleText);
      h.id = 'sc-modal-title';
      head.appendChild(h);
      head.appendChild(
        ib('sc-iconbtn', 'modal-close', 'close', U.close, function () {
          ctx.set({ dialog: null, errors: {}, focus: S.opener });
        })
      );
      m.appendChild(head);
      wrap.appendChild(m);
      trap(m);
      ctx.layer.appendChild(wrap);
      return m;
    }
    function dialogKeys(box, go) {
      var a = el('div', 'sc-modal-actions');
      a.appendChild(
        b('sc-alt', 'dlg-cancel', U.cancel, function () {
          ctx.set({ dialog: null, errors: {}, focus: S.opener });
        })
      );
      a.appendChild(go);
      box.appendChild(a);
    }

    if (S.drawer) {
      var dv = veil(function () {
        ctx.set({ drawer: false, focus: 'fold' });
      });
      var drawer = el('nav', 'sc-drawer');
      drawer.setAttribute('aria-label', T.projectsTitle);
      drawer.appendChild(
        ib('sc-iconbtn', 'drawer-close', 'close', U.close, function () {
          ctx.set({ drawer: false, focus: 'fold' });
        })
      );
      drawer.appendChild(sideContent(true));
      dv.appendChild(drawer);
      trap(drawer);
      ctx.layer.appendChild(dv);
    }

    var open = S.open != null ? task(S.open) : null;
    if (open) {
      var t = open;
      var pv = veil(function () {
        ctx.set({ open: null, focus: S.opener });
      });
      var p = el('aside', 'sc-side-panel');
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-modal', 'true');
      p.setAttribute('aria-label', titleOf(t));
      var pbar = el('div', 'sc-panel-bar');
      var status = select(
        't-status',
        COLUMNS.map(function (c) {
          return T.columns[c];
        }),
        COLUMNS.indexOf(t.status),
        function (v) {
          var col = COLUMNS[v];
          update(t.id, function (c) {
            c.status = col;
            c.log.push({ k: 'moved', who: 0, v: col });
          });
          ctx.set({ focus: 't-status' });
        },
        U.status
      );
      pbar.appendChild(status);
      pbar.appendChild(
        ib('sc-iconbtn', 'panel-close', 'close', U.close, function () {
          ctx.set({ open: null, focus: S.opener });
        })
      );
      p.appendChild(pbar);
      var body = el('div', 'sc-panel-body');
      body.setAttribute('data-scroll', 'task');
      var ti = el('input', 'sc-panel-title');
      ti.value = titleOf(t);
      ti.setAttribute('data-k', 't-title');
      ti.setAttribute('aria-label', U.title);
      keyed['t-title'] = ti;
      ti.addEventListener('change', function () {
        var v = ti.value.trim();
        if (!v || v === titleOf(t)) return;
        update(t.id, function (c) {
          c.title = v;
          c.log.push({ k: 'renamed', who: 0, v: null });
        });
      });
      ti.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') ti.blur();
      });
      body.appendChild(ti);

      var props = el('dl', 'sc-props');
      function prop(name, content) {
        props.appendChild(el('dt', null, name));
        var dd = el('dd');
        dd.appendChild(content);
        props.appendChild(dd);
        return dd;
      }
      var whoBox = document.createDocumentFragment();
      whoBox.appendChild(faces(t.who));
      var dd = prop(U.assignees, whoBox);
      dd.setAttribute('data-pop', 'people');
      dd.appendChild(
        ib(
          'sc-mini',
          'people',
          'plus',
          U.addPerson,
          function () {
            ctx.set({ people: !S.people });
          },
          { 'aria-expanded': String(S.people), 'aria-haspopup': 'true' }
        )
      );
      if (S.people) {
        var pp = el('div', 'sc-pop');
        pp.setAttribute('data-side', 'start');
        pp.setAttribute('role', 'menu');
        pp.setAttribute('aria-label', U.addPerson);
        T.people.forEach(function (person, i) {
          var on = t.who.indexOf(i) !== -1;
          var it = b(
            'sc-pop-item',
            'person-' + i,
            null,
            function () {
              update(t.id, function (c) {
                c.who = on
                  ? c.who.filter(function (x) {
                      return x !== i;
                    })
                  : c.who.concat([i]);
              });
            },
            { role: 'menuitemcheckbox', 'aria-checked': String(on) }
          );
          it.appendChild(avatar(i));
          var tx = el('span');
          tx.appendChild(el('span', null, person[0]));
          it.appendChild(tx);
          if (on) it.appendChild(ctx.icon('check'));
          pp.appendChild(it);
        });
        dd.appendChild(pp);
      }
      var days = [U.noDate];
      for (var dday = 1; dday <= 31; dday++) days.push(date(dday));
      prop(
        U.due,
        select(
          't-due',
          days,
          t.due == null ? 0 : t.due,
          function (v) {
            update(t.id, function (c) {
              c.due = v || null;
            });
            ctx.set({ focus: 't-due' });
          },
          U.due
        )
      );
      var priSeg = el('div', 'sc-seg');
      priSeg.setAttribute('role', 'group');
      priSeg.setAttribute('aria-label', U.priority);
      PRIORITIES.forEach(function (k) {
        priSeg.appendChild(
          b(
            null,
            't-pri-' + k,
            T.priorities[k],
            function () {
              update(t.id, function (c) {
                c.pri = k;
              });
              ctx.set({ focus: 't-pri-' + k });
            },
            { 'aria-pressed': String(t.pri === k) }
          )
        );
      });
      prop(U.priority, priSeg);
      var labs = el('div', 'sc-chips');
      labs.setAttribute('role', 'group');
      labs.setAttribute('aria-label', U.label);
      LABELS.forEach(function (l) {
        labs.appendChild(
          b(
            'sc-chip',
            't-label-' + l,
            T.labels[l],
            function () {
              update(t.id, function (c) {
                c.label = l;
              });
              ctx.set({ focus: 't-label-' + l });
            },
            { 'aria-pressed': String(t.label === l) }
          )
        );
      });
      prop(U.label, labs);
      body.appendChild(props);

      var desc = el('textarea', 'sc-input');
      desc.value = descOf(t);
      desc.setAttribute('data-k', 't-desc');
      keyed['t-desc'] = desc;
      desc.addEventListener('change', function () {
        var v = desc.value;
        update(t.id, function (c) {
          c.desc = v;
        });
      });
      body.appendChild(field(U.description, desc));

      var ch = el('div', 'sc-field');
      var chh = el('div', 'sc-progress');
      chh.appendChild(el('span', 'sc-sub', U.checklist));
      chh.appendChild(meter(done(t), t.checks.length));
      chh.appendChild(el('span', null, ctx.num(done(t)) + '/' + ctx.num(t.checks.length)));
      ch.appendChild(chh);
      var cl = el('ul', 'sc-check-list');
      t.checks.forEach(function (c, i) {
        var li = el('li');
        if (c.done) li.setAttribute('data-done', 'true');
        var text = checkText(t, c);
        li.appendChild(
          tick('check-' + i, c.done, text, function () {
            update(t.id, function (x) {
              x.checks[i].done = !x.checks[i].done;
              if (x.checks[i].done) x.log.push({ k: 'checked', who: 0, v: null });
            });
            ctx.set({ focus: 'check-' + i });
          })
        );
        li.appendChild(el('span', null, text));
        cl.appendChild(li);
      });
      ch.appendChild(cl);
      var ni = input(
        'new-item',
        S.newItem,
        function (v) {
          ctx.keep({ newItem: v });
        },
        U.addItem
      );
      ni.setAttribute('aria-label', U.addItem);
      ni.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var v = S.newItem.trim();
        if (!v) return;
        update(t.id, function (x) {
          x.checks.push({ t: null, text: v, done: false });
        });
        ctx.set({ newItem: '', focus: 'new-item' });
      });
      ch.appendChild(ni);
      body.appendChild(ch);

      body.appendChild(el('h4', 'sc-sub', U.comments));
      if (t.comments.length) {
        var cms = el('ul', 'sc-comments');
        t.comments.forEach(function (c) {
          var who = c.c != null ? T.comments[c.c][0] : c.who;
          var li = el('li');
          li.appendChild(avatar(who));
          var box2 = el('div');
          var line = el('span');
          line.appendChild(el('strong', null, T.people[who][0]));
          line.appendChild(document.createTextNode(' · '));
          line.appendChild(el('small', null, c.c != null ? T.comments[c.c][2] : U.now));
          box2.appendChild(line);
          box2.appendChild(el('p', null, c.c != null ? T.comments[c.c][1] : c.text));
          li.appendChild(box2);
          cms.appendChild(li);
        });
        body.appendChild(cms);
      }
      var comp = el('div', 'sc-composer');
      var ta = el('textarea', 'sc-input');
      ta.value = S.comment;
      ta.placeholder = U.write;
      ta.setAttribute('aria-label', U.write);
      ta.setAttribute('data-k', 'comment');
      keyed.comment = ta;
      ta.addEventListener('input', function () {
        ctx.keep({ comment: ta.value });
      });
      function send() {
        var v = S.comment.trim();
        if (!v) return ctx.set({ focus: 'comment' });
        update(t.id, function (x) {
          x.comments.push({ c: null, who: 0, text: v });
          x.log.push({ k: 'commented', who: 0, v: null });
        });
        ctx.set({ comment: '', focus: 'comment' });
        toast('commented');
      }
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          send();
        }
      });
      comp.appendChild(ta);
      var crow = el('div');
      var hint = el('span', null, 'Ctrl Enter');
      hint.setAttribute('dir', 'ltr');
      crow.appendChild(hint);
      crow.appendChild(primary(U.send, 'send', send));
      comp.appendChild(crow);
      body.appendChild(comp);

      body.appendChild(el('h4', 'sc-sub', U.activity));
      var log = el('ul', 'sc-log');
      t.log
        .slice()
        .reverse()
        .forEach(function (l) {
          var li = el('li');
          li.appendChild(avatar(l.who));
          var tx = el('span');
          tx.appendChild(el('b', null, T.people[l.who][0]));
          tx.appendChild(document.createTextNode(' ' + fill(T.log[l.k], { col: l.v ? T.columns[l.v] : '' })));
          li.appendChild(tx);
          log.appendChild(li);
        });
      body.appendChild(log);
      p.appendChild(body);
      var foot = el('div', 'sc-panel-foot');
      var del = b('sc-alt', 't-remove', U.remove, function () {
        ctx.set({ dialog: 'remove', focus: 'dlg-cancel', opener: 't-remove' });
      });
      del.setAttribute('data-tone', 'danger');
      foot.appendChild(del);
      p.appendChild(foot);
      pv.appendChild(p);
      trap(p);
      ctx.layer.appendChild(pv);
    }

    if (S.dialog === 'new') {
      var d = S.draft;
      var m = modal(U.newTask, 'dlg-new');
      var tt = input('nt-title', d.title, function (v) {
        ctx.keep(function (s) {
          s.draft = Object.assign({}, s.draft, { title: v });
        });
      });
      m.appendChild(field(U.title, tt, S.errors.title ? U.required : null));
      var row = el('div', 'sc-row2');
      row.appendChild(
        field(
          U.status,
          select(
            'nt-status',
            COLUMNS.map(function (c) {
              return T.columns[c];
            }),
            d.status,
            function (v) {
              ctx.keep(function (s) {
                s.draft = Object.assign({}, s.draft, { status: v });
              });
            }
          )
        )
      );
      row.appendChild(
        field(
          U.assignees,
          select(
            'nt-who',
            T.people.map(function (p) {
              return p[0];
            }),
            d.who,
            function (v) {
              ctx.keep(function (s) {
                s.draft = Object.assign({}, s.draft, { who: v });
              });
            }
          )
        )
      );
      var ndays = [U.noDate];
      for (var nd = 1; nd <= 31; nd++) ndays.push(date(nd));
      row.appendChild(
        field(
          U.due,
          select('nt-due', ndays, d.due == null ? 0 : d.due, function (v) {
            ctx.keep(function (s) {
              s.draft = Object.assign({}, s.draft, { due: v || null });
            });
          })
        )
      );
      row.appendChild(
        field(
          U.label,
          select(
            'nt-label',
            LABELS.map(function (l) {
              return T.labels[l];
            }),
            d.label,
            function (v) {
              ctx.keep(function (s) {
                s.draft = Object.assign({}, s.draft, { label: v });
              });
            }
          )
        )
      );
      m.appendChild(row);
      var ps = el('div', 'sc-field');
      ps.appendChild(el('span', 'sc-label-text', U.priority));
      var seg = el('div', 'sc-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', U.priority);
      PRIORITIES.forEach(function (k, i) {
        seg.appendChild(
          b(
            null,
            'nt-pri-' + k,
            T.priorities[k],
            function () {
              ctx.set(function (s) {
                s.draft = Object.assign({}, s.draft, { pri: i });
                s.focus = 'nt-pri-' + k;
              });
            },
            { 'aria-pressed': String(d.pri === i) }
          )
        );
      });
      ps.appendChild(seg);
      m.appendChild(ps);
      dialogKeys(
        m,
        primary(U.add, 'nt-add', function () {
          var text = S.draft.title.trim();
          if (!text) return ctx.set({ errors: { title: true }, focus: 'nt-title' });
          var col = COLUMNS[S.draft.status];
          var id = S.nextId;
          ctx.set({
            dialog: null,
            errors: {},
            view: S.view === 2 ? 0 : S.view,
            mine: false,
            week: false,
            flabel: null
          });
          addTask({
            title: text,
            status: col,
            label: LABELS[S.draft.label],
            pri: PRIORITIES[S.draft.pri],
            who: [S.draft.who],
            due: S.draft.due
          });
          ctx.set({ focus: 'open-' + id });
        })
      );
      tt.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') keyed['nt-add'].click();
      });
    }

    if (S.dialog === 'project') {
      var pd = S.draft;
      var pm = modal(T.addProject, 'dlg-project');
      var pn = input('np-name', pd.name, function (v) {
        ctx.keep(function (s) {
          s.draft = Object.assign({}, s.draft, { name: v });
        });
      });
      pm.appendChild(field(U.projectName, pn, S.errors.name ? U.nameRequired : null));
      var cf = el('div', 'sc-field');
      cf.appendChild(el('span', 'sc-label-text', U.color));
      var colors = el('div', 'sc-colors');
      colors.setAttribute('role', 'group');
      colors.setAttribute('aria-label', U.color);
      COLORS.forEach(function (c, i) {
        var cb = b(
          null,
          'np-color-' + i,
          null,
          function () {
            ctx.set(function (s) {
              s.draft = Object.assign({}, s.draft, { color: i });
              s.focus = 'np-color-' + i;
            });
          },
          { 'aria-pressed': String(pd.color === i) }
        );
        var sw = el('span', 'sc-swatch');
        sw.setAttribute('data-color', c);
        cb.appendChild(sw);
        cb.appendChild(el('span', null, U.colors[i]));
        colors.appendChild(cb);
      });
      cf.appendChild(colors);
      pm.appendChild(cf);
      dialogKeys(
        pm,
        primary(U.create, 'np-add', function () {
          var name = S.draft.name.trim();
          if (!name) return ctx.set({ errors: { name: true }, focus: 'np-name' });
          ctx.set(function (s) {
            s.projects = s.projects.concat([{ p: null, name: name, color: COLORS[s.draft.color] }]);
            s.project = s.projects.length - 1;
            s.dialog = null;
            s.errors = {};
            s.steps = s.steps.slice();
            s.steps[0] = true;
            s.focus = 'empty-new';
          });
          toast('project');
        })
      );
      pn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') keyed['np-add'].click();
      });
    }

    if (S.dialog === 'remove' && open) {
      var rmd = modal(U.deleteTitle, 'dlg-remove');
      rmd.setAttribute('role', 'alertdialog');
      rmd.appendChild(el('p', null, U.deleteText));
      dialogKeys(
        rmd,
        b('sc-danger-btn', 'remove-yes', U.deleteYes, function () {
          removeTask(open.id);
        })
      );
    }

    if (S.dialog === 'keys') {
      var km = modal(U.shortcuts, 'dlg-keys');
      var kl = el('ul', 'sc-keys');
      U.shortcutList.forEach(function (k) {
        var li = el('li');
        li.appendChild(el('span', null, k[1]));
        var kbd = el('kbd', 'sc-kbd', k[0]);
        kbd.setAttribute('dir', 'ltr');
        li.appendChild(kbd);
        kl.appendChild(li);
      });
      km.appendChild(kl);
    }

    if (S.palette) {
      var q = S.pq.trim().toLowerCase();
      var results = [];
      T.commands.forEach(function (c, i) {
        if (!q || c[1].toLowerCase().indexOf(q) !== -1) results.push({ kind: 'cmd', i: i, icon: c[0], text: c[1] });
      });
      S.tasks.forEach(function (t) {
        var name = titleOf(t);
        if (q && name.toLowerCase().indexOf(q) !== -1)
          results.push({ kind: 'task', id: t.id, text: name, label: t.label });
      });
      if (!q)
        S.tasks
          .filter(function (t) {
            return t.project === S.project && t.status !== 'done';
          })
          .slice(0, 3)
          .forEach(function (t) {
            results.push({ kind: 'task', id: t.id, text: titleOf(t), label: t.label });
          });
      var sel = Math.max(0, Math.min(S.psel, results.length - 1));
      function run(r) {
        if (!r) return;
        if (r.kind === 'task') {
          var tk = task(r.id);
          ctx.set({ palette: false, project: tk.project });
          openTask(r.id, 'find');
          return;
        }
        ctx.set({ palette: false });
        if (r.i === 0) newTask('todo', 'find');
        else if (r.i <= 3) ctx.set({ view: r.i - 1, focus: 'view-' + (r.i - 1) });
        else if (r.i === 4)
          ctx.set({ dialog: 'project', draft: { name: '', color: 0 }, errors: {}, focus: 'np-name', opener: 'find' });
        else {
          step(1);
          ctx.set({ focus: 'find' });
          toast('invited');
        }
      }
      var pw = veil(function () {
        ctx.set({ palette: false, focus: S.opener || 'find' });
      }, 'sc-palette-wrap');
      var pal = el('div', 'sc-palette');
      pal.setAttribute('role', 'dialog');
      pal.setAttribute('aria-modal', 'true');
      pal.setAttribute('aria-label', U.search);
      var pqb = el('div', 'sc-palette-q');
      pqb.appendChild(ctx.icon('search'));
      var pin = el('input');
      pin.type = 'text';
      pin.value = S.pq;
      pin.placeholder = U.search;
      pin.setAttribute('data-k', 'pal-q');
      keyed['pal-q'] = pin;
      pin.setAttribute('role', 'combobox');
      pin.setAttribute('aria-expanded', 'true');
      pin.setAttribute('aria-controls', 'sc-pal-list');
      pin.setAttribute('aria-autocomplete', 'list');
      pin.setAttribute('aria-label', U.search);
      if (results.length) pin.setAttribute('aria-activedescendant', 'sc-pal-' + sel);
      pin.addEventListener('input', function () {
        ctx.set({ pq: pin.value, psel: 0 });
      });
      pin.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var n = results.length;
          if (!n) return;
          ctx.set({ psel: (sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n });
        } else if (e.key === 'Enter') {
          e.preventDefault();
          run(results[sel]);
        }
      });
      pqb.appendChild(pin);
      pal.appendChild(pqb);
      var plist = el('div', 'sc-palette-list');
      plist.id = 'sc-pal-list';
      plist.setAttribute('role', 'listbox');
      plist.setAttribute('aria-label', U.search);
      plist.setAttribute('data-scroll', 'palette');
      var lastKind = null;
      results.forEach(function (r, i) {
        if (r.kind !== lastKind) {
          var g = el('small', null, r.kind === 'cmd' ? U.commandsTitle : U.tasksTitle);
          g.setAttribute('role', 'presentation');
          plist.appendChild(g);
          lastKind = r.kind;
        }
        var o = el('div', 'sc-option');
        o.id = 'sc-pal-' + i;
        o.setAttribute('role', 'option');
        o.setAttribute('aria-selected', String(i === sel));
        o.appendChild(ctx.icon(r.kind === 'cmd' ? r.icon : 'check'));
        o.appendChild(el('span', null, r.text));
        if (r.kind === 'task') o.appendChild(label(r.label));
        o.addEventListener('mousemove', function () {
          if (S.psel !== i) ctx.set({ psel: i });
        });
        o.addEventListener('click', function () {
          run(r);
        });
        plist.appendChild(o);
      });
      if (!results.length) plist.appendChild(el('p', 'sc-sub', U.noResults));
      pal.appendChild(plist);
      var pf = el('div', 'sc-palette-foot', U.paletteHint);
      pal.appendChild(pf);
      pw.appendChild(pal);
      trap(pal);
      ctx.layer.appendChild(pw);
    }

    if (S.toast) {
      var tw = el('div', 'sc-toasts');
      var to = el('div', 'sc-toast');
      to.setAttribute('role', 'status');
      to.appendChild(ctx.icon('check'));
      to.appendChild(el('span', null, fill(T.toasts[S.toast.k], { col: S.toast.v ? T.columns[S.toast.v] : '' })));
      if (S.undo) to.appendChild(b(null, 'toast-undo', U.undo, undo));
      tw.appendChild(to);
      ctx.layer.appendChild(tw);
    }

    focusLater();
    return root;
  }

  H.scenes.app = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
