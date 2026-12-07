/*
 * Preview scene: a team's project space, «سَنَد» / "Sanad" (add-ons batch 7, the seventh web-app example). Built only
 * with the web app kit (ctx.shell, ctx.table), so it follows the identity's web app shell and data tables.
 * Browser: window.Hawiya.scenes.workspace.
 *
 * - Board: four columns (to do, in progress, review, done). A card moves by a drag to another column, from its «نقل
 *   إلى» (move to) menu, or from the keyboard: Alt with the arrows (left and right between columns, in the reading
 *   direction; up and down within one). Each move is said aloud (a status line), saved and logged. A quick add in
 *   each column; deleting a card goes through the shell (undo, or a confirmation).
 * - Calendar: a month or a week, in the identity's calendar (Hijri when it says so, both with «both»), the tasks on
 *   their days; previous, next, today.
 * - Table: the tasks in the identity's data tables template: sort, filter by status, search, select and move to done or
 *   delete, pages.
 * - Members: roles (owner, editor, viewer); an invite by email, checked (empty, not an address, already in); a role
 *   changed from a list; removal after a confirmation.
 * - Activity: a timeline of what happened, filtered (all, tasks, members).
 * - Settings: tabs (general, notifications, danger zone); in general the workspace name and «work offline (to try)»,
 *   which shows the shell's offline banner and keeps the changes waiting.
 * - The shell: the notifications (a panel or a page, as the shell says), the command palette (Ctrl+K / ⌘K), the
 *   shortcuts («?»), the save state, undo after deleting, offline.
 * - Onboarding: a checklist on the board, then the spotlight tour from its «ابدأ الجولة» key (the identity's button).
 *   Nothing covers the page in the first state.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties, only
 * the identity's CSS variables. The state (scene.start) holds ids, indexes and what the user typed, never language
 * text. Today is 3 December 2026 in this example.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var COLS = ['todo', 'doing', 'review', 'done'];
  var PAGES = ['board', 'calendar', 'table', 'members', 'activity', 'settings'];
  var PAGE_ICON = {
    board: 'home',
    calendar: 'clock',
    table: 'menu',
    members: 'user',
    activity: 'undo',
    settings: 'settings'
  };
  var YEAR = 2026;
  var MONTH = 11; // December
  var TODAY = 3;
  // [task text, column, person, due day, label]
  var TASKS = [
    [0, 'todo', 1, 8, 'dev'],
    [1, 'todo', 2, 10, 'content'],
    [2, 'doing', 0, 4, 'design'],
    [3, 'doing', 3, 5, 'dev'],
    [4, 'review', 2, 3, 'content'],
    [5, 'done', 0, 1, 'design'],
    [6, 'todo', 3, 15, 'design']
  ];
  // [person, role] (the owner first)
  var MEMBERS = [
    [0, 'owner'],
    [1, 'editor'],
    [2, 'editor'],
    [3, 'viewer']
  ];

  var TEXT = {
    ar: {
      brand: 'سَنَد',
      group: 'مساحة المنتج',
      pages: {
        board: 'اللوحة',
        calendar: 'التقويم',
        table: 'الجدول',
        members: 'الأعضاء',
        activity: 'النشاط',
        settings: 'الإعدادات',
        notifications: 'الإشعارات'
      },
      project: 'إطلاق التطبيق',
      cols: { todo: 'للتنفيذ', doing: 'قيد العمل', review: 'مراجعة', done: 'تم' },
      labels: { design: 'تصميم', dev: 'برمجة', content: 'محتوى' },
      roles: { owner: 'مالك', editor: 'محرر', viewer: 'مشاهد' },
      tasks: [
        'ربط بوابة الدفع',
        'كتابة نصوص المتجر',
        'تصميم شاشة البداية',
        'إصلاح خطأ تسجيل الدخول',
        'مراجعة سياسة الخصوصية',
        'اختيار ألوان الهوية',
        'تصميم أيقونة التطبيق'
      ],
      people: [
        ['سارة أحمد', 'س', 'sara@sanad.example'],
        ['خالد العتيبي', 'خ', 'khalid@sanad.example'],
        ['منى سالم', 'م', 'mona@sanad.example'],
        ['فهد الدوسري', 'ف', 'fahd@sanad.example']
      ],
      untitled: 'مهمة بلا عنوان',
      newTask: 'مهمة جديدة',
      addTask: 'أضف مهمة',
      addLabel: 'عنوان المهمة في «{col}»',
      add: 'إضافة',
      cancel: 'إلغاء',
      moveTo: 'نقل إلى',
      moveMenu: 'نقل «{name}»',
      deleteTask: 'حذف المهمة',
      deleteTitle: 'حذف «{name}»؟',
      deleteBody: 'ستختفي المهمة من اللوحة والجدول والتقويم.',
      deleted: 'حُذفت «{name}»',
      moved: 'نُقلت «{name}» إلى «{col}»',
      movedUp: 'صارت «{name}» أعلى في «{col}»',
      movedDown: 'صارت «{name}» أسفل في «{col}»',
      cardHint: 'اسحب البطاقة إلى عمود آخر، أو اضغط Alt مع الأسهم لنقلها.',
      due: 'تستحق {date}',
      count: '{n} مهام',
      checklist: 'لنبدأ',
      steps: { task: 'أنشئ مهمة', move: 'انقل بطاقة إلى عمود آخر', invite: 'ادعُ زميلًا', palette: 'افتح لوحة الأوامر' },
      tourStart: 'ابدأ الجولة',
      tour: [
        ['التنقل', 'كل صفحات المساحة من هنا: اللوحة والتقويم والجدول والأعضاء.'],
        ['البحث والأوامر', 'ابحث أو نفّذ أي أمر من لوحة الأوامر، أو اضغط Ctrl+K.'],
        ['الأعمدة', 'اسحب البطاقات بين الأعمدة، أو انقلها بلوحة المفاتيح.'],
        ['الإشعارات', 'ما يخصك من الفريق يصلك هنا.']
      ],
      month: 'شهر',
      week: 'أسبوع',
      view: 'العرض',
      prev: 'السابق',
      next: 'التالي',
      today: 'اليوم',
      noTasks: 'لا مهام',
      more: '+{n}',
      table: {
        caption: 'مهام «إطلاق التطبيق»',
        title: 'المهمة',
        status: 'الحالة',
        owner: 'المسؤول',
        due: 'الاستحقاق',
        search: 'ابحث في المهام',
        filters: 'تصفية حسب الحالة',
        toDone: 'نقل إلى «تم»',
        remove: 'حذف',
        removedMany: 'حُذفت {n} مهام',
        removeTitle: 'حذف {n} مهام محددة؟',
        emptyTitle: 'لا مهام هنا',
        emptyBody: 'غيّر التصفية أو أضف مهمة جديدة.'
      },
      members: {
        title: 'أعضاء المساحة',
        role: 'دور {name}',
        you: 'أنت',
        pending: 'بانتظار القبول',
        remove: 'إزالة',
        removeName: 'إزالة {name}',
        removeTitle: 'إزالة {name} من المساحة؟',
        removeBody: 'لن يرى {name} المهام بعد الآن. يمكنك دعوته من جديد.',
        removed: 'أُزيل {name}',
        roleChanged: 'صار {name} {role}',
        invite: 'ادعُ زميلًا',
        email: 'البريد الإلكتروني',
        emailHint: 'name@example.com',
        inviteRole: 'الدور',
        send: 'أرسل الدعوة',
        sent: 'أُرسلت الدعوة إلى {email}',
        empty: 'اكتب البريد الإلكتروني أولًا.',
        invalid: 'هذا البريد غير صحيح: مثاله name@example.com',
        taken: 'صاحب هذا البريد عضو في المساحة.',
        roles: 'الأدوار: المالك يدير كل شيء، والمحرر يضيف المهام ويعدلها، والمشاهد يقرأ فقط.'
      },
      activity: {
        title: 'ما حدث في المساحة',
        filters: 'تصفية النشاط',
        all: 'الكل',
        tasks: 'المهام',
        people: 'الأعضاء',
        now: 'الآن',
        times: ['قبل 10 دقائق', 'قبل ساعة', 'أمس', 'قبل يومين'],
        add: '{who} أضاف «{task}»',
        move: '{who} نقل «{task}» إلى «{col}»',
        remove: '{who} حذف «{task}»',
        comment: '{who} علّق على «{task}»',
        invite: '{who} دعا {email}',
        role: '{who} جعل {name} {role}',
        out: '{who} أزال {name}',
        none: 'لا نشاط من هذا النوع.'
      },
      settings: {
        title: 'إعدادات المساحة',
        tabs: { general: 'عام', notifications: 'الإشعارات', danger: 'منطقة الخطر' },
        tabsLabel: 'أقسام الإعدادات',
        name: 'اسم المساحة',
        about: 'وصف قصير',
        aboutValue: 'نطلق تطبيق المتجر قبل رمضان.',
        offline: 'العمل دون اتصال (للتجربة)',
        offlineHint: 'يقطع الاتصال في هذا المثال: يظهر شريط الحال وتنتظر تغييراتك.',
        mentions: 'حين يذكرني أحد',
        dueSoon: 'قبل موعد الاستحقاق بيوم',
        digest: 'ملخص أسبوعي بالبريد',
        dangerNote: 'هذه الإجراءات لا رجعة فيها.',
        archive: 'أرشفة المساحة',
        archiveTitle: 'أرشفة «{name}»؟',
        archiveBody: 'تصير المساحة للقراءة فقط، ويمكن استعادتها لاحقًا.',
        destroy: 'حذف المساحة',
        destroyTitle: 'حذف «{name}» نهائيًا؟',
        destroyBody: 'تُحذف المهام والأعضاء والنشاط كلها، ولا يمكن التراجع.',
        example: 'هذا مثال: لم يتغير شيء.'
      },
      notes: [
        ['ذكرتك منى في «مراجعة سياسة الخصوصية»', 'قبل 5 دقائق'],
        ['«ربط بوابة الدفع» تستحق بعد خمسة أيام', 'قبل ساعة'],
        ['قبل فهد الدعوة إلى المساحة', 'أمس']
      ],
      shortcutNew: 'مهمة جديدة',
      shortcutMove: 'نقل البطاقة بين الأعمدة',
      cmd: {
        group: 'إجراءات',
        go: 'الصفحات',
        newTask: 'مهمة جديدة',
        invite: 'دعوة زميل',
        tour: 'ابدأ الجولة التعريفية',
        offline: 'جرّب العمل دون اتصال',
        online: 'أعد الاتصال',
        goTo: 'انتقل إلى {page}'
      }
    },
    en: {
      brand: 'Sanad',
      group: 'Product space',
      pages: {
        board: 'Board',
        calendar: 'Calendar',
        table: 'Table',
        members: 'Members',
        activity: 'Activity',
        settings: 'Settings',
        notifications: 'Notifications'
      },
      project: 'App launch',
      cols: { todo: 'To do', doing: 'In progress', review: 'Review', done: 'Done' },
      labels: { design: 'Design', dev: 'Development', content: 'Content' },
      roles: { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' },
      tasks: [
        'Connect the payment gateway',
        'Write the store copy',
        'Design the welcome screen',
        'Fix the sign-in bug',
        'Review the privacy policy',
        'Choose the brand colours',
        'Design the app icon'
      ],
      people: [
        ['Sara Ahmed', 'S', 'sara@sanad.example'],
        ['Khalid Alotaibi', 'K', 'khalid@sanad.example'],
        ['Mona Salem', 'M', 'mona@sanad.example'],
        ['Fahd Aldosari', 'F', 'fahd@sanad.example']
      ],
      untitled: 'Untitled task',
      newTask: 'New task',
      addTask: 'Add a task',
      addLabel: 'Task title in “{col}”',
      add: 'Add',
      cancel: 'Cancel',
      moveTo: 'Move to',
      moveMenu: 'Move “{name}”',
      deleteTask: 'Delete the task',
      deleteTitle: 'Delete “{name}”?',
      deleteBody: 'The task leaves the board, the table and the calendar.',
      deleted: '“{name}” deleted',
      moved: '“{name}” moved to “{col}”',
      movedUp: '“{name}” moved up in “{col}”',
      movedDown: '“{name}” moved down in “{col}”',
      cardHint: 'Drag the card to another column, or press Alt with the arrows to move it.',
      due: 'Due {date}',
      count: '{n} tasks',
      checklist: 'Get started',
      steps: {
        task: 'Create a task',
        move: 'Move a card to another column',
        invite: 'Invite a teammate',
        palette: 'Open the command palette'
      },
      tourStart: 'Start the tour',
      tour: [
        ['Navigation', 'Every page of the space is here: the board, calendar, table and members.'],
        ['Search and commands', 'Search or run any command from the command palette, or press Ctrl+K.'],
        ['Columns', 'Drag the cards between the columns, or move them with the keyboard.'],
        ['Notifications', 'What the team sends you arrives here.']
      ],
      month: 'Month',
      week: 'Week',
      view: 'View',
      prev: 'Previous',
      next: 'Next',
      today: 'Today',
      noTasks: 'No tasks',
      more: '+{n}',
      table: {
        caption: 'Tasks of “App launch”',
        title: 'Task',
        status: 'Status',
        owner: 'Owner',
        due: 'Due',
        search: 'Search the tasks',
        filters: 'Filter by status',
        toDone: 'Move to “Done”',
        remove: 'Delete',
        removedMany: '{n} tasks deleted',
        removeTitle: 'Delete {n} selected tasks?',
        emptyTitle: 'No tasks here',
        emptyBody: 'Change the filter or add a new task.'
      },
      members: {
        title: 'Members of the space',
        role: 'Role of {name}',
        you: 'You',
        pending: 'Invited, waiting',
        remove: 'Remove',
        removeName: 'Remove {name}',
        removeTitle: 'Remove {name} from the space?',
        removeBody: '{name} will no longer see the tasks. You can invite them again.',
        removed: '{name} removed',
        roleChanged: '{name} is now {role}',
        invite: 'Invite a teammate',
        email: 'Email',
        emailHint: 'name@example.com',
        inviteRole: 'Role',
        send: 'Send the invite',
        sent: 'Invite sent to {email}',
        empty: 'Type the email address first.',
        invalid: 'This address is not valid: for example name@example.com',
        taken: 'The owner of this address is already in the space.',
        roles: 'Roles: the owner runs everything, an editor adds and edits tasks, a viewer only reads.'
      },
      activity: {
        title: 'What happened in the space',
        filters: 'Filter the activity',
        all: 'All',
        tasks: 'Tasks',
        people: 'Members',
        now: 'Just now',
        times: ['10 minutes ago', 'An hour ago', 'Yesterday', 'Two days ago'],
        add: '{who} added “{task}”',
        move: '{who} moved “{task}” to “{col}”',
        remove: '{who} deleted “{task}”',
        comment: '{who} commented on “{task}”',
        invite: '{who} invited {email}',
        role: '{who} made {name} {role}',
        out: '{who} removed {name}',
        none: 'No activity of this kind.'
      },
      settings: {
        title: 'Space settings',
        tabs: { general: 'General', notifications: 'Notifications', danger: 'Danger zone' },
        tabsLabel: 'Settings sections',
        name: 'Space name',
        about: 'Short description',
        aboutValue: 'We launch the store app before Ramadan.',
        offline: 'Work offline (to try)',
        offlineHint: 'Drops the connection in this example: the status banner shows and your changes wait.',
        mentions: 'When someone mentions me',
        dueSoon: 'A day before a due date',
        digest: 'A weekly email summary',
        dangerNote: 'These actions cannot be undone.',
        archive: 'Archive the space',
        archiveTitle: 'Archive “{name}”?',
        archiveBody: 'The space becomes read-only, and can be restored later.',
        destroy: 'Delete the space',
        destroyTitle: 'Delete “{name}” for good?',
        destroyBody: 'Every task, member and activity is deleted; this cannot be undone.',
        example: 'This is an example: nothing changed.'
      },
      notes: [
        ['Mona mentioned you in “Review the privacy policy”', '5 minutes ago'],
        ['“Connect the payment gateway” is due in five days', 'An hour ago'],
        ['Fahd accepted the invite to the space', 'Yesterday']
      ],
      shortcutNew: 'New task',
      shortcutMove: 'Move the card between the columns',
      cmd: {
        group: 'Actions',
        go: 'Pages',
        newTask: 'New task',
        invite: 'Invite a teammate',
        tour: 'Start the tour',
        offline: 'Try working offline',
        online: 'Go back online',
        goTo: 'Go to {page}'
      }
    }
  };

  function start() {
    return {
      page: 'board',
      tasks: TASKS.map(function (t, i) {
        return { id: 't' + i, t: t[0], text: null, col: t[1], who: t[2], due: t[3], label: t[4] };
      }),
      nextId: 1,
      members: MEMBERS.map(function (m) {
        return { id: 'p' + m[0], p: m[0], email: null, role: m[1], pending: false };
      }),
      log: [
        { k: 'comment', who: 2, task: 't4', at: 0 },
        { k: 'move', who: 0, task: 't2', col: 'doing', at: 1 },
        { k: 'invite', who: 0, email: 'fahd@sanad.example', at: 2 },
        { k: 'add', who: 1, task: 't0', at: 3 }
      ],
      logFilter: 'all',
      read: [],
      adding: null,
      addText: '',
      menuFor: null,
      say: null,
      calView: 'month',
      calShift: 0,
      tab: 'general',
      wsName: null,
      about: null,
      prefs: { mentions: true, dueSoon: true, digest: false },
      inviteEmail: '',
      inviteRole: 'editor',
      inviteError: null,
      steps: { task: false, move: false, invite: false, palette: false },
      hideCheck: false,
      focus: null
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var shell = ctx.shell;
    var rtl = ctx.lang !== 'en';

    /* ---------- small builders ---------- */

    function b(cls, k, text, on) {
      var n = el('button', cls, text == null ? null : text);
      n.type = 'button';
      if (k) n.setAttribute('data-k', k);
      if (on) n.addEventListener('click', on);
      return n;
    }
    function avatar(p, small) {
      var a = el('span', 'wk-avatar' + (small ? ' wk-avatar--small' : ''), p == null ? '@' : T.people[p][1]);
      a.setAttribute('data-p', String(p == null ? 0 : p));
      a.setAttribute('aria-hidden', 'true');
      return a;
    }
    function taskTitle(t) {
      return t.text != null ? t.text || T.untitled : T.tasks[t.t];
    }
    function taskById(id) {
      return S.tasks.filter(function (t) {
        return t.id === id;
      })[0];
    }
    function day(n) {
      return new Date(YEAR, MONTH, n);
    }
    function dueText(t) {
      return ctx.date(day(t.due), { day: 'numeric', month: 'short' });
    }
    function memberName(m) {
      return m.p != null ? T.people[m.p][0] : m.email;
    }
    function step(name) {
      if (!S.steps[name]) S.steps[name] = true;
    }
    function logIt(entry) {
      entry.at = -1;
      S.log.unshift(entry);
    }
    function change() {
      if (shell) shell.changed();
    }
    function go(page) {
      ctx.set({ page: page, menuFor: null, adding: null });
      if (ctx.reveal) ctx.reveal(0);
    }

    /* ---------- tasks: add, move, delete ---------- */

    function openAdd(col) {
      ctx.set({ page: 'board', adding: col, addText: '', focus: 'add-input-' + col });
    }
    function addTask(col) {
      var text = String(S.addText || '').trim();
      ctx.set(function (s) {
        var id = 'n' + s.nextId++;
        s.tasks.push({ id: id, t: null, text: text, col: col, who: 0, due: TODAY + 7, label: 'dev' });
        s.adding = null;
        s.addText = '';
        s.focus = 'card-' + id;
        logIt({ k: 'add', who: 0, task: id });
        step('task');
      });
      change();
    }
    function moveTask(id, col, focusK) {
      var t = taskById(id);
      if (!t || t.col === col) return;
      ctx.set(function (s) {
        var task = s.tasks.filter(function (x) {
          return x.id === id;
        })[0];
        // To the end of the column it goes to.
        s.tasks = s.tasks.filter(function (x) {
          return x.id !== id;
        });
        task.col = col;
        s.tasks.push(task);
        s.menuFor = null;
        s.say = { k: 'moved', id: id, col: col };
        s.focus = focusK || 'card-' + id;
        logIt({ k: 'move', who: 0, task: id, col: col });
        step('move');
      });
      change();
    }
    function shift(id, d) {
      var t = taskById(id);
      var same = S.tasks.filter(function (x) {
        return x.col === t.col;
      });
      var i = same.indexOf(t);
      var j = i + d;
      if (j < 0 || j >= same.length) return;
      ctx.set(function (s) {
        var a = s.tasks.indexOf(same[i]);
        var c = s.tasks.indexOf(same[j]);
        s.tasks[a] = same[j];
        s.tasks[c] = same[i];
        s.say = { k: d < 0 ? 'movedUp' : 'movedDown', id: id, col: t.col };
        s.focus = 'card-' + id;
      });
      change();
    }
    function removeTask(id, opener) {
      var t = taskById(id);
      var at = S.tasks.indexOf(t);
      var name = taskTitle(t);
      shell.remove({
        title: fill(T.deleteTitle, { name: name }),
        body: T.deleteBody,
        confirm: T.deleteTask,
        label: fill(T.deleted, { name: name }),
        opener: opener,
        run: function () {
          ctx.set(function (s) {
            s.tasks = s.tasks.filter(function (x) {
              return x.id !== id;
            });
            s.menuFor = null;
            logIt({ k: 'remove', who: 0, task: id, name: name });
          });
        },
        restore: function () {
          ctx.set(function (s) {
            if (
              !s.tasks.some(function (x) {
                return x.id === id;
              })
            )
              s.tasks.splice(Math.min(at, s.tasks.length), 0, t);
            s.focus = 'card-' + id;
          });
        }
      });
    }

    /* ---------- the board ---------- */

    function card(t) {
      var c = el('article', 'wk-card');
      c.setAttribute('data-k', 'card-' + t.id);
      c.setAttribute('data-card', t.id);
      c.tabIndex = 0;
      c.setAttribute('aria-label', taskTitle(t));
      c.setAttribute('aria-describedby', 'wk-card-hint');
      c.setAttribute('aria-keyshortcuts', 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown');
      var top = el('div', 'wk-card-top');
      var lab = el('span', 'wk-label', T.labels[t.label]);
      lab.setAttribute('data-label', t.label);
      top.appendChild(lab);
      // The «move to» menu (the keyboard's and the pointer's other way to move a card).
      var wrap = el('div', 'wk-menu-wrap');
      wrap.setAttribute('data-menu', t.id);
      var open = S.menuFor === t.id;
      var mk = b('wk-menu-key', 'menu-' + t.id, T.moveTo, function () {
        ctx.set({ menuFor: open ? null : t.id, focus: open ? 'menu-' + t.id : 'move-' + t.id + '-0' });
      });
      mk.setAttribute('aria-haspopup', 'menu');
      mk.setAttribute('aria-expanded', String(open));
      mk.setAttribute('aria-label', fill(T.moveMenu, { name: taskTitle(t) }));
      wrap.appendChild(mk);
      if (open) {
        var menu = el('div', 'wk-menu');
        menu.setAttribute('role', 'menu');
        menu.setAttribute('aria-label', fill(T.moveMenu, { name: taskTitle(t) }));
        var items = [];
        COLS.filter(function (col) {
          return col !== t.col;
        }).forEach(function (col, i) {
          var it = b('wk-menu-item', 'move-' + t.id + '-' + i, T.cols[col], function () {
            moveTask(t.id, col, 'menu-' + t.id);
          });
          it.setAttribute('role', 'menuitem');
          items.push(it);
          menu.appendChild(it);
        });
        var del = b('wk-menu-item', 'move-' + t.id + '-del', T.deleteTask, function () {
          ctx.set({ menuFor: null });
          removeTask(t.id, 'menu-' + t.id);
        });
        del.setAttribute('role', 'menuitem');
        del.setAttribute('data-tone', 'danger');
        items.push(del);
        menu.appendChild(del);
        menu.addEventListener('keydown', function (e) {
          var i = items.indexOf(e.target);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var n = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
            if (n) n.focus();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            ctx.set({ menuFor: null, focus: 'menu-' + t.id });
          }
        });
        wrap.appendChild(menu);
      }
      top.appendChild(wrap);
      c.appendChild(top);
      c.appendChild(el('h3', 'wk-card-title', taskTitle(t)));
      var meta = el('div', 'wk-card-meta');
      var due = el('span', 'wk-due', fill(T.due, { date: dueText(t) }));
      if (t.due < TODAY && t.col !== 'done') due.setAttribute('data-late', 'true');
      meta.appendChild(due);
      meta.appendChild(avatar(t.who, true));
      c.appendChild(meta);
      c.addEventListener('keydown', function (e) {
        if (e.target !== c || !e.altKey) return;
        var i = COLS.indexOf(t.col);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          // In the reading direction: the next column is at the end side.
          var d = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
          var col = COLS[i + d];
          if (col) moveTask(t.id, col);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          shift(t.id, e.key === 'ArrowUp' ? -1 : 1);
        }
      });
      dragOf(c, t);
      return c;
    }

    // A drag with the pointer: the card follows it; let go over another column, it moves there.
    function dragOf(c, t) {
      c.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || (e.target.closest && e.target.closest('button, input, select, textarea'))) return;
        var x0 = e.clientX;
        var y0 = e.clientY;
        var moving = false;
        var over = null;
        var board = c.closest('.wk-board');
        var cols = board ? Array.prototype.slice.call(board.querySelectorAll('.wk-col')) : [];
        try {
          c.setPointerCapture(e.pointerId);
        } catch (err) {
          /* a synthetic pointer */
        }
        function colAt(x, y) {
          for (var i = 0; i < cols.length; i++) {
            var r = cols[i].getBoundingClientRect();
            if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return cols[i];
          }
          return null;
        }
        function move(ev) {
          var dx = ev.clientX - x0;
          var dy = ev.clientY - y0;
          if (!moving && Math.abs(dx) + Math.abs(dy) < 6) return;
          moving = true;
          c.setAttribute('data-dragging', 'true');
          c.style.translate = dx + 'px ' + dy + 'px';
          var now = colAt(ev.clientX, ev.clientY);
          if (now !== over) {
            if (over) over.removeAttribute('data-over');
            if (now) now.setAttribute('data-over', 'true');
            over = now;
          }
        }
        function end(ev, cancel) {
          c.removeEventListener('pointermove', move);
          c.removeEventListener('pointerup', up);
          c.removeEventListener('pointercancel', stop);
          if (over) over.removeAttribute('data-over');
          c.removeAttribute('data-dragging');
          c.style.translate = '';
          if (!moving || cancel) return;
          var col = over && over.getAttribute('data-col');
          if (col && col !== t.col) moveTask(t.id, col);
        }
        function up(ev) {
          end(ev, false);
        }
        function stop(ev) {
          end(ev, true);
        }
        c.addEventListener('pointermove', move);
        c.addEventListener('pointerup', up);
        c.addEventListener('pointercancel', stop);
      });
    }

    function column(col) {
      var list = S.tasks.filter(function (t) {
        return t.col === col;
      });
      var sec = el('section', 'wk-col');
      sec.setAttribute('data-col', col);
      sec.setAttribute('data-k', 'col-' + col);
      var hid = 'wk-col-' + col;
      sec.setAttribute('aria-labelledby', hid);
      var head = el('div', 'wk-col-head');
      var h = el('h3', null, T.cols[col]);
      h.id = hid;
      head.appendChild(h);
      head.appendChild(el('small', null, ctx.num(list.length)));
      sec.appendChild(head);
      var ul = el('div', 'wk-cards');
      list.forEach(function (t) {
        ul.appendChild(card(t));
      });
      sec.appendChild(ul);
      if (S.adding === col) {
        var form = el('form', 'wk-add');
        var input = el('input', 'hw-input');
        input.type = 'text';
        input.setAttribute('data-k', 'add-input-' + col);
        input.setAttribute('aria-label', fill(T.addLabel, { col: T.cols[col] }));
        input.placeholder = T.untitled;
        input.value = S.addText || '';
        input.addEventListener('input', function () {
          ctx.keep({ addText: input.value });
        });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            ctx.set({ adding: null, focus: 'add-' + col });
          }
        });
        form.appendChild(input);
        var row = el('div', 'wk-add-keys');
        var ok = b('wk-alt', 'add-ok-' + col, T.add);
        ok.type = 'submit';
        row.appendChild(ok);
        row.appendChild(
          b('wk-alt wk-alt--plain', 'add-cancel-' + col, T.cancel, function () {
            ctx.set({ adding: null, focus: 'add-' + col });
          })
        );
        form.appendChild(row);
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          addTask(col);
        });
        sec.appendChild(form);
      } else {
        var add = b('wk-add-key', 'add-' + col, null, function () {
          openAdd(col);
        });
        add.appendChild(ctx.icon('plus'));
        add.appendChild(el('span', null, T.addTask));
        sec.appendChild(add);
      }
      return sec;
    }

    function boardPage() {
      var out = [];
      if (!S.hideCheck && shell) {
        // The palette counts as tried once it was opened.
        if (S.waPalette) step('palette');
        out.push(
          shell.checklist(
            [
              {
                id: 'task',
                label: T.steps.task,
                done: S.steps.task,
                run: function () {
                  openAdd('todo');
                }
              },
              { id: 'move', label: T.steps.move, done: S.steps.move },
              {
                id: 'invite',
                label: T.steps.invite,
                done: S.steps.invite,
                run: function () {
                  ctx.set({ page: 'members', focus: 'invite-email' });
                }
              },
              {
                id: 'palette',
                label: T.steps.palette,
                done: S.steps.palette,
                run: function () {
                  step('palette');
                  shell.openPalette('wa-check-palette');
                }
              }
            ],
            {
              title: T.checklist,
              tour: { label: T.tourStart },
              onDismiss: function () {
                ctx.set({ hideCheck: true, focus: 'new-task' });
              }
            }
          )
        );
      }
      var board = el('div', 'wk-board');
      COLS.forEach(function (col) {
        board.appendChild(column(col));
      });
      out.push(board);
      var hint = el('p', 'hw-sr', T.cardHint);
      hint.id = 'wk-card-hint';
      out.push(hint);
      return out;
    }

    /* ---------- the calendar ---------- */

    function calendarPage() {
      var out = [];
      var bar = el('div', 'wk-bar');
      var seg = el('div', 'wk-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', T.view);
      ['month', 'week'].forEach(function (v) {
        var k = b('wk-seg-key', 'cal-' + v, T[v], function () {
          ctx.set({ calView: v, calShift: 0 });
        });
        k.setAttribute('aria-pressed', String(S.calView === v));
        seg.appendChild(k);
      });
      bar.appendChild(seg);
      var nav = el('div', 'wk-cal-nav');
      var prev = b('wk-alt', 'cal-prev', T.prev, function () {
        ctx.set({ calShift: S.calShift - 1 });
      });
      var today = b('wk-alt', 'cal-today', T.today, function () {
        ctx.set({ calShift: 0 });
      });
      var next = b('wk-alt', 'cal-next', T.next, function () {
        ctx.set({ calShift: S.calShift + 1 });
      });
      nav.appendChild(prev);
      nav.appendChild(today);
      nav.appendChild(next);
      bar.appendChild(nav);
      out.push(bar);
      // The days shown: a month's weeks (Sunday first), or one week.
      var first;
      var count;
      if (S.calView === 'week') {
        var base = day(TODAY + S.calShift * 7);
        first = new Date(base.getFullYear(), base.getMonth(), base.getDate() - base.getDay());
        count = 7;
      } else {
        var m1 = new Date(YEAR, MONTH + S.calShift, 1);
        first = new Date(m1.getFullYear(), m1.getMonth(), 1 - m1.getDay());
        var last = new Date(m1.getFullYear(), m1.getMonth() + 1, 0);
        count = Math.ceil((last.getDate() + m1.getDay()) / 7) * 7;
      }
      var days = [];
      for (var i = 0; i < count; i++) days.push(new Date(first.getFullYear(), first.getMonth(), first.getDate() + i));
      // The title: the range in the identity's calendar (a Hijri month can span two Gregorian ones, and the other
      // way round).
      var inRange =
        S.calView === 'week'
          ? days
          : days.filter(function (d) {
              return d.getMonth() === new Date(YEAR, MONTH + S.calShift, 1).getMonth();
            });
      var a = ctx.date(inRange[0], { month: 'long', year: 'numeric' });
      var z = ctx.date(inRange[inRange.length - 1], { month: 'long', year: 'numeric' });
      var title = el('h3', 'wk-cal-title', a === z ? a : a + ' – ' + z);
      title.setAttribute('aria-live', 'polite');
      title.setAttribute('data-k', 'cal-title');
      out.push(title);
      var grid = el('div', 'wk-cal');
      grid.setAttribute('data-view', S.calView);
      grid.setAttribute('role', 'list');
      days.forEach(function (d) {
        var cell = el('div', 'wk-cal-day');
        cell.setAttribute('role', 'listitem');
        var outside = S.calView === 'month' && d.getMonth() !== new Date(YEAR, MONTH + S.calShift, 1).getMonth();
        if (outside) cell.setAttribute('data-outside', 'true');
        var isToday = d.getFullYear() === YEAR && d.getMonth() === MONTH && d.getDate() === TODAY;
        if (isToday) cell.setAttribute('aria-current', 'date');
        var head = el('div', 'wk-cal-head');
        var dates = ctx.dates ? ctx.dates(d, { day: 'numeric' }) : [ctx.date(d, { day: 'numeric' })];
        var wd = ctx.date(d, { weekday: S.calView === 'week' ? 'long' : 'short' });
        var num = el('strong', 'wk-cal-num', dates[0]);
        num.setAttribute('aria-label', ctx.date(d));
        head.appendChild(el('span', 'wk-cal-wd', wd));
        head.appendChild(num);
        if (dates[1]) head.appendChild(el('small', 'wk-cal-alt', dates[1]));
        cell.appendChild(head);
        var due = S.tasks.filter(function (t) {
          return d.getFullYear() === YEAR && d.getMonth() === MONTH && t.due === d.getDate();
        });
        var shown = S.calView === 'week' ? due : due.slice(0, 2);
        shown.forEach(function (t) {
          var chip = el('span', 'wk-cal-task', taskTitle(t));
          chip.setAttribute('data-col', t.col);
          cell.appendChild(chip);
        });
        if (due.length > shown.length)
          cell.appendChild(el('small', 'wk-cal-more', fill(T.more, { n: ctx.num(due.length - shown.length) })));
        if (S.calView === 'week' && !due.length) cell.appendChild(el('small', 'wk-cal-none', T.noTasks));
        grid.appendChild(cell);
      });
      out.push(grid);
      return out;
    }

    /* ---------- the table ---------- */

    function tablePage() {
      var who = function (t) {
        return T.people[t.who][0];
      };
      return [
        ctx.table({
          k: 'tasks',
          caption: T.table.caption,
          columns: [
            { id: 'title', label: T.table.title, sortable: true, value: taskTitle },
            {
              id: 'status',
              label: T.table.status,
              sortable: true,
              value: function (t) {
                return COLS.indexOf(t.col);
              },
              cell: function (t) {
                var s = el('span', 'wk-status', T.cols[t.col]);
                s.setAttribute('data-col', t.col);
                return s;
              }
            },
            { id: 'owner', label: T.table.owner, sortable: true, value: who },
            {
              id: 'due',
              label: T.table.due,
              sortable: true,
              type: 'date',
              value: function (t) {
                return day(t.due);
              }
            }
          ],
          rows: S.tasks,
          sort: { col: 'due', dir: 'asc' },
          filters: COLS.map(function (col) {
            return {
              id: col,
              label: T.cols[col],
              test: function (t) {
                return t.col === col;
              }
            };
          }),
          filterLabel: T.table.filters,
          search: {
            label: T.table.search,
            text: function (t) {
              return taskTitle(t) + ' ' + who(t);
            }
          },
          select: true,
          bulk: [
            {
              id: 'done',
              label: T.table.toDone,
              run: function (ids) {
                ctx.set(function (s) {
                  s.tasks.forEach(function (t) {
                    if (ids.indexOf(t.id) !== -1 && t.col !== 'done') {
                      t.col = 'done';
                      logIt({ k: 'move', who: 0, task: t.id, col: 'done' });
                    }
                  });
                });
                change();
              }
            },
            {
              id: 'remove',
              label: T.table.remove,
              tone: 'danger',
              run: function (ids) {
                var kept = S.tasks.slice();
                shell.remove({
                  title: fill(T.table.removeTitle, { n: ctx.num(ids.length) }),
                  body: T.deleteBody,
                  confirm: T.table.remove,
                  label: fill(T.table.removedMany, { n: ctx.num(ids.length) }),
                  opener: 'tasks-search',
                  run: function () {
                    ctx.set(function (s) {
                      s.tasks = s.tasks.filter(function (t) {
                        return ids.indexOf(t.id) === -1;
                      });
                    });
                  },
                  restore: function () {
                    ctx.set({ tasks: kept });
                  }
                });
              }
            }
          ],
          pageSize: 6,
          empty: { title: T.table.emptyTitle, body: T.table.emptyBody }
        })
      ];
    }

    /* ---------- members ---------- */

    function sendInvite() {
      var email = String(S.inviteEmail || '').trim();
      var known = S.members.some(function (m) {
        return (m.p != null ? T.people[m.p][2] : m.email) === email.toLowerCase();
      });
      var error = !email ? 'empty' : !EMAIL.test(email) ? 'invalid' : known ? 'taken' : null;
      if (error) {
        ctx.set({ inviteError: error, focus: 'invite-email' });
        return;
      }
      ctx.set(function (s) {
        s.members.push({
          id: 'i' + s.nextId++,
          p: null,
          email: email.toLowerCase(),
          role: s.inviteRole,
          pending: true
        });
        s.inviteEmail = '';
        s.inviteError = null;
        s.focus = 'invite-email';
        logIt({ k: 'invite', who: 0, email: email.toLowerCase() });
        step('invite');
      });
      change();
      shell.toast(fill(T.members.sent, { email: email.toLowerCase() }));
    }

    function membersPage() {
      var M = T.members;
      var out = [];
      var list = el('ul', 'wk-members');
      list.setAttribute('aria-label', M.title);
      S.members.forEach(function (m) {
        var li = el('li', 'wk-member');
        li.setAttribute('data-member', m.id);
        li.appendChild(avatar(m.p));
        var who = el('div', 'wk-member-who');
        var name = el('strong', null, memberName(m));
        who.appendChild(name);
        var sub = el('span');
        // An address reads left to right inside Arabic text.
        if (m.p != null) sub.appendChild(el('bdi', null, T.people[m.p][2]));
        else sub.textContent = M.pending;
        who.appendChild(sub);
        li.appendChild(who);
        if (m.role === 'owner') {
          var own = el('span', 'wk-role', T.roles.owner + (m.p === 0 ? ' · ' + M.you : ''));
          li.appendChild(own);
        } else {
          var sel = ctx.input('select', {
            bare: true,
            options: ['editor', 'viewer'].map(function (r) {
              return T.roles[r];
            }),
            selected: m.role === 'viewer' ? 1 : 0
          });
          sel.setAttribute('data-k', 'role-' + m.id);
          sel.setAttribute('aria-label', fill(M.role, { name: memberName(m) }));
          sel.addEventListener('change', function () {
            var role = sel.value === '1' ? 'viewer' : 'editor';
            ctx.set(function (s) {
              var x = s.members.filter(function (y) {
                return y.id === m.id;
              })[0];
              x.role = role;
              logIt({ k: 'role', who: 0, member: m.id, role: role });
            });
            change();
            shell.toast(fill(M.roleChanged, { name: memberName(m), role: T.roles[role] }));
          });
          li.appendChild(sel);
          var rm = b('wk-alt wk-alt--danger', 'remove-' + m.id, M.remove, function () {
            ctx.set({ askRemove: m.id });
          });
          rm.setAttribute('aria-label', fill(M.removeName, { name: memberName(m) }));
          li.appendChild(rm);
        }
        list.appendChild(li);
      });
      out.push(list);
      out.push(el('p', 'wk-note', M.roles));
      // The invite: an email checked before it is sent, and a role.
      var form = el('form', 'wk-invite');
      form.setAttribute('novalidate', '');
      var h = el('h3', null, M.invite);
      h.id = 'wk-invite-title';
      form.setAttribute('aria-labelledby', h.id);
      form.appendChild(h);
      var fields = el('div', 'wk-invite-fields');
      var emailField = ctx.input('text', {
        label: M.email,
        type: 'email',
        placeholder: M.emailHint,
        value: S.inviteEmail
      });
      var input = emailField.querySelector('input');
      input.setAttribute('data-k', 'invite-email');
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('dir', 'ltr');
      if (S.inviteError) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'wk-invite-error');
      }
      input.addEventListener('input', function () {
        ctx.keep({ inviteEmail: input.value });
      });
      fields.appendChild(emailField);
      var roleField = ctx.input('select', {
        label: M.inviteRole,
        options: ['editor', 'viewer'].map(function (r) {
          return T.roles[r];
        }),
        selected: S.inviteRole === 'viewer' ? 1 : 0
      });
      var rs = roleField.querySelector('select');
      rs.setAttribute('data-k', 'invite-role');
      rs.addEventListener('change', function () {
        ctx.keep({ inviteRole: rs.value === '1' ? 'viewer' : 'editor' });
      });
      fields.appendChild(roleField);
      form.appendChild(fields);
      if (S.inviteError) {
        var err = el('p', 'wk-error', M[S.inviteError]);
        err.id = 'wk-invite-error';
        err.setAttribute('role', 'alert');
        form.appendChild(err);
      }
      var send = ctx.button(M.send);
      send.setAttribute('data-k', 'invite-send');
      if (send.tagName === 'BUTTON') send.type = 'submit';
      form.appendChild(send);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        sendInvite();
      });
      out.push(form);
      return out;
    }

    /* ---------- activity ---------- */

    function logText(entry) {
      var A = T.activity;
      var t = entry.task ? taskById(entry.task) : null;
      var task = t ? taskTitle(t) : entry.name || T.untitled;
      var member = entry.member
        ? S.members.filter(function (m) {
            return m.id === entry.member;
          })[0]
        : null;
      return fill(A[entry.k === 'remove' && !entry.task ? 'out' : entry.k], {
        who: T.people[entry.who][0],
        task: task,
        col: entry.col ? T.cols[entry.col] : '',
        email: entry.email || '',
        name: member ? memberName(member) : entry.name || '',
        role: entry.role ? T.roles[entry.role] : ''
      });
    }
    var TASK_KINDS = ['add', 'move', 'remove', 'comment'];
    function activityPage() {
      var A = T.activity;
      var out = [];
      var chips = el('div', 'wk-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', A.filters);
      ['all', 'tasks', 'people'].forEach(function (f) {
        var c = b('wk-chip', 'log-' + f, A[f], function () {
          ctx.set({ logFilter: f });
        });
        c.setAttribute('aria-pressed', String(S.logFilter === f));
        chips.appendChild(c);
      });
      out.push(chips);
      var shown = S.log.filter(function (e) {
        var isTask = TASK_KINDS.indexOf(e.k) !== -1 && !(e.k === 'remove' && !e.task);
        return S.logFilter === 'all' || (S.logFilter === 'tasks') === isTask;
      });
      var ol = el('ol', 'wk-log');
      ol.setAttribute('aria-label', A.title);
      shown.forEach(function (e) {
        var li = el('li');
        li.setAttribute('data-kind', e.k);
        li.appendChild(avatar(e.who, true));
        var txt = el('div', 'wk-log-text');
        txt.appendChild(el('span', null, logText(e)));
        txt.appendChild(el('small', null, e.at < 0 ? A.now : A.times[e.at]));
        li.appendChild(txt);
        ol.appendChild(li);
      });
      if (!shown.length) ol.appendChild(el('li', 'wk-log-none', A.none));
      out.push(ol);
      return out;
    }

    /* ---------- settings ---------- */

    var TABS = ['general', 'notifications', 'danger'];
    function settingsPage() {
      var X = T.settings;
      var out = [];
      var list = el('div', 'wk-tabs');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', X.tabsLabel);
      TABS.forEach(function (tab) {
        var on = S.tab === tab;
        var k = b('wk-tab', 'tab-' + tab, X.tabs[tab], function () {
          ctx.set({ tab: tab });
        });
        k.setAttribute('role', 'tab');
        k.id = 'wk-tab-' + tab;
        k.setAttribute('aria-selected', String(on));
        k.setAttribute('aria-controls', 'wk-panel-' + tab);
        k.tabIndex = on ? 0 : -1;
        k.addEventListener('keydown', function (e) {
          var i = TABS.indexOf(tab);
          var d = 0;
          if (e.key === 'ArrowLeft') d = rtl ? 1 : -1;
          else if (e.key === 'ArrowRight') d = rtl ? -1 : 1;
          else if (e.key === 'Home') d = -i;
          else if (e.key === 'End') d = TABS.length - 1 - i;
          if (!d) return;
          e.preventDefault();
          var nt = TABS[(i + d + TABS.length) % TABS.length];
          ctx.set({ tab: nt, focus: 'tab-' + nt });
        });
        list.appendChild(k);
      });
      out.push(list);
      var panel = el('div', 'wk-panel');
      panel.setAttribute('role', 'tabpanel');
      panel.id = 'wk-panel-' + S.tab;
      panel.setAttribute('aria-labelledby', 'wk-tab-' + S.tab);
      if (S.tab === 'general') {
        var name = ctx.input('text', { label: X.name, value: S.wsName != null ? S.wsName : T.project });
        var ni = name.querySelector('input');
        ni.setAttribute('data-k', 'ws-name');
        ni.addEventListener('input', function () {
          ctx.keep({ wsName: ni.value });
        });
        ni.addEventListener('change', change);
        panel.appendChild(name);
        var about = ctx.input('textarea', { label: X.about, value: S.about != null ? S.about : X.aboutValue });
        var ta = about.querySelector('textarea');
        ta.setAttribute('data-k', 'ws-about');
        ta.addEventListener('input', function () {
          ctx.keep({ about: ta.value });
        });
        ta.addEventListener('change', change);
        panel.appendChild(about);
        var off = ctx.input('switch', { label: X.offline, checked: shell && shell.isOffline() });
        var sw = off.querySelector('input');
        sw.setAttribute('data-k', 'ws-offline');
        sw.setAttribute('aria-describedby', 'wk-offline-hint');
        sw.addEventListener('change', function () {
          if (shell) shell.setOffline(sw.checked);
          ctx.set({ focus: 'ws-offline' });
        });
        panel.appendChild(off);
        var hint = el('p', 'wk-note', X.offlineHint);
        hint.id = 'wk-offline-hint';
        panel.appendChild(hint);
      } else if (S.tab === 'notifications') {
        ['mentions', 'dueSoon', 'digest'].forEach(function (p) {
          var f = ctx.input('switch', { label: X[p], checked: !!S.prefs[p] });
          var input = f.querySelector('input');
          input.setAttribute('data-k', 'pref-' + p);
          input.addEventListener('change', function () {
            var on = input.checked;
            ctx.set(function (s) {
              s.prefs[p] = on;
            });
            change();
          });
          panel.appendChild(f);
        });
      } else {
        panel.setAttribute('data-tone', 'danger');
        panel.appendChild(el('p', 'wk-note', X.dangerNote));
        var keys = el('div', 'wk-danger');
        [
          ['archive', X.archive, X.archiveTitle, X.archiveBody],
          ['destroy', X.destroy, X.destroyTitle, X.destroyBody]
        ].forEach(function (d) {
          keys.appendChild(
            b('wk-alt wk-alt--danger', 'danger-' + d[0], d[1], function () {
              ctx.set({ askDanger: d[0] });
            })
          );
        });
        panel.appendChild(keys);
      }
      out.push(panel);
      return out;
    }

    /* ---------- the page ---------- */

    var page = PAGES.indexOf(S.page) !== -1 || S.page === 'notifications' ? S.page : 'board';
    var head = el('div', 'wk-head');
    var titles = el('div', 'wk-titles');
    titles.appendChild(el('small', 'wk-project', S.wsName != null && S.wsName.trim() ? S.wsName : T.project));
    var h2 = el('h2', 'wk-title', T.pages[page]);
    h2.setAttribute('data-k', 'page-title');
    h2.tabIndex = -1;
    titles.appendChild(h2);
    head.appendChild(titles);
    var headKeys = el('div', 'wk-head-keys');
    var faces = el('span', 'wk-faces');
    faces.setAttribute('aria-hidden', 'true');
    S.members
      .filter(function (m) {
        return m.p != null;
      })
      .forEach(function (m) {
        faces.appendChild(avatar(m.p));
      });
    headKeys.appendChild(faces);
    var nb = ctx.button(T.newTask);
    nb.setAttribute('data-k', 'new-task');
    nb.setAttribute('aria-keyshortcuts', 'N');
    nb.addEventListener('click', function () {
      openAdd('todo');
    });
    headKeys.appendChild(nb);
    head.appendChild(headKeys);

    var body;
    if (page === 'calendar') body = calendarPage();
    else if (page === 'table') body = tablePage();
    else if (page === 'members') body = membersPage();
    else if (page === 'activity') body = activityPage();
    else if (page === 'settings') body = settingsPage();
    else if (page === 'notifications') body = [shell.notificationsPage(notes(), notesOpts())];
    else body = boardPage();
    // What the board just did, said aloud.
    var said = el('p', 'hw-sr');
    said.setAttribute('role', 'status');
    if (S.say) {
      var st = taskById(S.say.id);
      if (st) said.textContent = fill(T[S.say.k], { name: taskTitle(st), col: T.cols[S.say.col] });
    }

    function notes() {
      return T.notes.map(function (n, i) {
        return { id: 'n' + i, title: n[0], time: n[1], unread: S.read.indexOf(i) === -1 };
      });
    }
    function notesOpts() {
      return {
        onOpen: function (n) {
          var i = Number(n.id.slice(1));
          ctx.set(function (s) {
            if (s.read.indexOf(i) === -1) s.read.push(i);
            s.page = i === 0 ? 'activity' : i === 1 ? 'table' : 'members';
          });
        }
      };
    }

    // The palette's commands: the actions, then every page.
    var commands = [
      {
        id: 'new',
        label: T.cmd.newTask,
        group: T.cmd.group,
        icon: 'plus',
        hint: 'N',
        run: function () {
          openAdd('todo');
        }
      },
      {
        id: 'invite',
        label: T.cmd.invite,
        group: T.cmd.group,
        icon: 'user',
        run: function () {
          ctx.set({ page: 'members', focus: 'invite-email' });
        }
      },
      {
        id: 'tour',
        label: T.cmd.tour,
        group: T.cmd.group,
        icon: 'play',
        run: function () {
          ctx.set({ page: 'board', hideCheck: false });
          shell.startTour();
        }
      },
      {
        id: 'offline',
        label: shell && shell.isOffline() ? T.cmd.online : T.cmd.offline,
        group: T.cmd.group,
        icon: 'bell',
        run: function () {
          shell.setOffline(!shell.isOffline());
        }
      }
    ].concat(
      PAGES.map(function (p) {
        return {
          id: 'go-' + p,
          label: fill(T.cmd.goTo, { page: T.pages[p] }),
          group: T.cmd.go,
          icon: PAGE_ICON[p],
          run: function () {
            go(p);
          }
        };
      })
    );

    if (!shell) return el('div', 'wk-none');
    var unreadNotes = notes();
    var frame = shell.frame({
      label: T.brand,
      brand: { name: T.brand, mark: T.brand.slice(0, 1) },
      groups: [
        {
          title: T.group,
          items: PAGES.map(function (p) {
            return {
              id: p,
              label: T.pages[p],
              icon: PAGE_ICON[p],
              badge:
                p === 'board'
                  ? S.tasks.filter(function (t) {
                      return t.col !== 'done';
                    }).length
                  : null
            };
          })
        }
      ],
      active: page,
      onNav: go,
      title: T.pages[page],
      crumbs: [
        {
          label: T.brand,
          run: function () {
            go('board');
          }
        },
        {
          label: S.wsName != null && S.wsName.trim() ? S.wsName : T.project,
          run: function () {
            go('board');
          }
        },
        { label: T.pages[page] }
      ],
      save: true,
      notifications: {
        items: unreadNotes,
        current: page === 'notifications',
        onOpen: notesOpts().onOpen,
        onReadAll: function () {
          ctx.set({ read: [0, 1, 2] });
        },
        onPage: function () {
          go('notifications');
        }
      },
      commands: commands,
      shortcuts: [
        { keys: ['N'], label: T.shortcutNew },
        { keys: ['Alt', '←', '→'], label: T.shortcutMove }
      ],
      onKey: function (e) {
        var tag = e.target && e.target.tagName;
        var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
          if (S.waPalette || S.waKeys || S.waTour != null) return false;
          e.preventDefault();
          openAdd('todo');
          return true;
        }
        if (e.key === 'Escape' && S.menuFor) {
          e.preventDefault();
          ctx.set({ menuFor: null, focus: 'menu-' + S.menuFor });
          return true;
        }
        return false;
      },
      main: [head].concat(body, [said])
    });
    // A click outside an open card menu closes it.
    frame.addEventListener('click', function (e) {
      if (S.menuFor && !(e.target.closest && e.target.closest('[data-menu]'))) ctx.set({ menuFor: null });
    });

    // Confirmations of the members and the danger zone (the kit's dialog).
    if (S.askRemove) {
      var m = S.members.filter(function (x) {
        return x.id === S.askRemove;
      })[0];
      if (m) {
        var M = T.members;
        var closeR = function () {
          ctx.set({ askRemove: null, focus: 'remove-' + m.id });
        };
        shell.dialog({
          title: fill(M.removeTitle, { name: memberName(m) }),
          alert: true,
          k: 'ask-remove',
          body: [fill(M.removeBody, { name: memberName(m) })],
          actions: [
            { label: T.cancel, k: 'ask-remove-no', run: closeR },
            {
              label: M.remove,
              tone: 'danger',
              k: 'ask-remove-yes',
              run: function () {
                ctx.set(function (s) {
                  s.members = s.members.filter(function (x) {
                    return x.id !== m.id;
                  });
                  s.askRemove = null;
                  s.focus = 'invite-email';
                  logIt({ k: 'remove', who: 0, name: memberName(m) });
                });
                change();
                shell.toast(fill(M.removed, { name: memberName(m) }));
              }
            }
          ],
          onClose: closeR
        });
        if (!S.focus) S.focus = 'ask-remove-no';
      }
    }
    if (S.askDanger) {
      var X = T.settings;
      var which = S.askDanger;
      var nameNow = S.wsName != null && S.wsName.trim() ? S.wsName : T.project;
      var closeD = function () {
        ctx.set({ askDanger: null, focus: 'danger-' + which });
      };
      shell.dialog({
        title: fill(which === 'archive' ? X.archiveTitle : X.destroyTitle, { name: nameNow }),
        alert: true,
        k: 'ask-danger',
        body: [which === 'archive' ? X.archiveBody : X.destroyBody],
        actions: [
          { label: T.cancel, k: 'ask-danger-no', run: closeD },
          {
            label: which === 'archive' ? X.archive : X.destroy,
            tone: 'danger',
            k: 'ask-danger-yes',
            run: function () {
              ctx.set({ askDanger: null, focus: 'danger-' + which });
              shell.toast(X.example);
            }
          }
        ],
        onClose: closeD
      });
      if (!S.focus) S.focus = 'ask-danger-no';
    }

    shell.tour([
      { k: ['wa-nav-board', 'wa-t-board', 'wa-menu'], title: T.tour[0][0], body: T.tour[0][1] },
      { k: 'wa-search', title: T.tour[1][0], body: T.tour[1][1] },
      { k: 'col-doing', title: T.tour[2][0], body: T.tour[2][1] },
      { k: 'wa-bell', title: T.tour[3][0], body: T.tour[3][1] }
    ]);

    // The focus goes where the last action asked, once the drawing is on screen.
    if (S.focus && ctx.live) {
      var want = S.focus;
      var lay = ctx.layer;
      Promise.resolve().then(function () {
        if (!lay.isConnected || S.focus !== want) return;
        S.focus = null;
        var n = lay.getRootNode().querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: false });
      });
    }
    return frame;
  }

  var CSS = [
    '.wk-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.wk-titles { display: grid; gap: 2px; min-inline-size: 0; }',
    '.wk-project { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 600; }',
    '.wk-title { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; overflow-wrap: anywhere; }',
    '.wk-title:focus { outline: none; }',
    '.wk-head-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.wk-faces { display: inline-flex; }',
    '.wk-faces > .wk-avatar + .wk-avatar { margin-inline-start: -0.5em; }',
    '.wk-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2em; block-size: 2em; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); border: 2px solid var(--color-background); font-size: var(--sc-small); font-weight: 700; }',
    '.wk-avatar[data-p="1"] { color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.wk-avatar[data-p="2"], .wk-avatar[data-p="3"] { color: var(--color-accent-text); background: var(--color-surface); border-color: var(--color-border); }',
    '.wk-avatar--small { inline-size: 1.7em; block-size: 1.7em; font-size: 0.75rem; }',
    '.wk-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); }',
    '.wk-alt:hover { background: var(--color-surface); }',
    '.wk-alt--plain { border-color: transparent; }',
    '.wk-alt--danger { color: var(--color-danger); }',
    // The board.
    '.wk-board { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(9.5rem, 100%), 1fr)); align-items: start; }',
    '.wk-col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); min-inline-size: 0; padding: var(--space-2); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: border-color 0.15s; }',
    '.wk-col[data-over="true"] { border-color: var(--color-primary); outline: 2px dashed var(--color-primary); outline-offset: 2px; }',
    '.wk-col-head { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.wk-col-head h3 { margin: 0; font-size: var(--sc-small); font-weight: 700; }',
    '.wk-col-head::before { content: ""; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-muted-text); }',
    '.wk-col[data-col="doing"] .wk-col-head::before { background: var(--color-warning); }',
    '.wk-col[data-col="review"] .wk-col-head::before { background: var(--color-info); }',
    '.wk-col[data-col="done"] .wk-col-head::before { background: var(--color-success); }',
    '.wk-col-head small { margin-inline-start: auto; padding-inline: var(--space-2); border-radius: var(--radius-full); background: var(--color-background); border: 1px solid var(--color-border); font-variant-numeric: tabular-nums; }',
    '.wk-cards { display: grid; gap: var(--space-2); }',
    '.wk-card { position: relative; display: grid; gap: var(--space-2); min-inline-size: 0; padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); cursor: grab; touch-action: none; transition: box-shadow 0.15s; }',
    '.wk-card:hover { box-shadow: var(--shadow-md); }',
    '.wk-card[data-dragging="true"] { z-index: 5; cursor: grabbing; box-shadow: var(--shadow-lg); opacity: 0.92; }',
    '.wk-card-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.wk-card-title { margin: 0; font-size: var(--sc-small); font-weight: 700; line-height: 1.45; overflow-wrap: anywhere; }',
    '.wk-card-meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.wk-due[data-late="true"] { color: var(--color-danger); font-weight: 700; }',
    '.wk-label { display: inline-block; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: 0.75rem; font-weight: 700; color: var(--color-on-surface); border: 1px solid var(--color-border); }',
    '.wk-label[data-label="design"] { color: var(--color-accent-text); }',
    '.wk-label[data-label="content"] { color: var(--color-success); }',
    '.wk-menu-wrap { position: relative; }',
    '.wk-menu-key { padding-block: 2px; padding-inline: var(--space-2); color: var(--color-accent-text); border: 1px solid transparent; border-radius: var(--radius-sm); font-size: 0.75rem; font-weight: 700; }',
    '.wk-menu-key:hover, .wk-menu-key[aria-expanded="true"] { border-color: var(--color-control-border); }',
    '.wk-menu { position: absolute; z-index: 7; inset-block-start: calc(100% + 4px); inset-inline-end: 0; display: grid; gap: 2px; min-inline-size: 10rem; padding: var(--space-1); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); }',
    '.wk-menu-item { padding: var(--space-2); border-radius: var(--radius-sm); font-size: var(--sc-small); text-align: start; }',
    '.wk-menu-item:hover, .wk-menu-item:focus-visible { background: var(--color-surface); }',
    '.wk-menu-item[data-tone="danger"] { color: var(--color-danger); border-block-start: 1px solid var(--color-border); }',
    '.wk-add-key { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); color: var(--color-muted-text); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.wk-add-key:hover { color: var(--color-on-surface); background: var(--color-background); }',
    '.wk-add { display: grid; gap: var(--space-2); }',
    '.wk-add-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    // The calendar.
    '.wk-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.wk-seg { display: inline-flex; padding: 2px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.wk-seg-key { padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-sm); font-size: var(--sc-small); }',
    '.wk-seg-key[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.wk-cal-nav { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.wk-cal-title { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.wk-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-block-start: 1px solid var(--color-border); border-inline-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.wk-cal-day { display: grid; align-content: start; gap: 2px; min-block-size: 5.5rem; min-inline-size: 0; padding: var(--space-1); border-block-end: 1px solid var(--color-border); border-inline-end: 1px solid var(--color-border); }',
    '.wk-cal[data-view="week"] .wk-cal-day { min-block-size: 9rem; }',
    '.wk-cal-day[data-outside="true"] { color: var(--color-muted-text); background: var(--color-surface); }',
    '.wk-cal-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-1); }',
    '.wk-cal-wd { flex-basis: 100%; color: var(--color-muted-text); font-size: 0.75rem; }',
    '.wk-cal-num { font-variant-numeric: tabular-nums; }',
    '.wk-cal-day[aria-current="date"] .wk-cal-num { padding-inline: 0.35em; color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); }',
    '.wk-cal-alt, .wk-cal-more, .wk-cal-none { color: var(--color-muted-text); font-size: 0.7rem; }',
    '.wk-cal-task { display: block; padding-inline: var(--space-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-inline-start: 3px solid var(--color-primary); border-radius: 2px; background: var(--color-surface); font-size: 0.75rem; }',
    '.wk-cal-task[data-col="done"] { color: var(--color-muted-text); text-decoration: line-through; border-inline-start-color: var(--color-success); }',
    '.wk-cal[data-view="week"] .wk-cal-task { white-space: normal; }',
    // The table, members, activity, settings.
    '.wk-status { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.wk-status::before { content: ""; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-muted-text); }',
    '.wk-status[data-col="doing"]::before { background: var(--color-warning); }',
    '.wk-status[data-col="review"]::before { background: var(--color-info); }',
    '.wk-status[data-col="done"]::before { background: var(--color-success); }',
    '.wk-members { display: grid; margin: 0; padding: 0; list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.wk-member { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.wk-member:last-child { border-block-end: 0; }',
    '.wk-member-who { display: grid; flex: 1 1 10rem; min-inline-size: 0; }',
    '.wk-member-who span { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.wk-member .hw-select { inline-size: auto; }',
    '.wk-role { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.wk-note { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.wk-invite { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.wk-invite h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.wk-invite-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--space-3); }',
    '.wk-invite > .hw-btn { justify-self: start; }',
    '.wk-error { margin: 0; color: var(--color-danger); font-size: var(--sc-small); font-weight: 700; }',
    '.wk-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.wk-chip { padding-block: 2px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.wk-chip[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.wk-log { position: relative; display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.wk-log li { position: relative; display: flex; align-items: start; gap: var(--space-3); }',
    '.wk-log li:not(:last-child)::after { content: ""; position: absolute; inset-block: 2.2em calc(-1 * var(--space-3)); inset-inline-start: 0.82em; border-inline-start: 2px solid var(--color-border); }',
    '.wk-log-text { display: grid; gap: 2px; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.wk-log-text small, .wk-log-none { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.wk-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.wk-tab { padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; font-size: var(--sc-small); }',
    '.wk-tab[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.wk-panel { display: grid; gap: var(--space-4); max-inline-size: 34rem; }',
    '.wk-panel[data-tone="danger"] { padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius-lg); }',
    '.wk-danger { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '@container (max-width: 34rem) { .wk-cal-day { min-block-size: 3.6rem; } .wk-cal-task { font-size: 0; block-size: 0.4rem; padding: 0; } .wk-cal[data-view="week"] .wk-cal-task { font-size: 0.75rem; block-size: auto; } .wk-cal-wd { font-size: 0.65rem; } .wk-faces { display: none; } }'
  ].join('\n');

  // The screens of the projects domain (picker/blueprints/projects.js) this example draws: the «Screens» panel opens
  // them here. visit moves the state to the page (closing what is open over it first) and returns true; false for a
  // screen it does not draw.
  var SCREENS = { members: 'members', activity: 'activity', settings: 'settings' };
  function visit(s, screen) {
    if (!Object.prototype.hasOwnProperty.call(SCREENS, screen)) return false;
    s.page = SCREENS[screen];
    s.menuFor = null;
    s.adding = null;
    s.addText = '';
    s.say = null;
    s.askRemove = null;
    s.askDanger = null;
    s.inviteError = null;
    s.focus = null;
    // The kit's layers and messages (the palette, the shortcuts, the alerts panel, a confirmation, the tour, the drawer).
    s.waPalette = null;
    s.waPq = '';
    s.waPsel = 0;
    s.waKeys = null;
    s.waBell = false;
    s.waConfirm = null;
    s.waTour = null;
    s.waDrawer = false;
    s.waToast = null;
    s.waUndo = null;
    s.waFocus = null;
    if (screen === 'activity') s.logFilter = 'all';
    else if (screen === 'settings') s.tab = 'general';
    return true;
  }

  H.scenes.workspace = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
