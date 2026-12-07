/*
 * Preview scene: a calendar app on a computer's desktop (owner's request, 2026-11-30: five examples per project
 * type, «the computer like a real one: an experience close to 100%»). Browser: window.Hawiya.scenes.calendar.
 *
 * The device kit (scenes/devices.js) draws the desktop, the menu bar, the window keys, the about box and the dock;
 * this file draws the app inside the window and gives the menus their items. A believable week around Sunday
 * 6 December 2026 at 9:41 (the menu bar's clock): work, home, family and a trip to Jeddah. Everything works:
 *   - the toolbar: the calendar list key, «+» (a new event in a sheet that checks its fields), Day / Week / Month /
 *     Year, the search field (results as it is typed; a result opens its day); the header: the title, ‹ Today ›;
 *   - the sidebar: the calendars with coloured ticks that show or hide their events, what is coming up, a small
 *     month that picks a day (days with events dotted; the arrow keys move in it);
 *   - the week and the day: an all-day row, the hours, events sized by their length and side by side when they
 *     overlap, the red line of the time now; an event drags to another time or day (snapping to 15 minutes) and its
 *     lower edge drags its end; a double click on an empty hour makes an event there; a selected event moves with
 *     the arrow keys (Shift with up or down changes its length), Enter opens it, Delete deletes it;
 *   - the month (three events a day, «+N more» in a popover), the year (a click on a month opens it);
 *   - an event opens in a popover: title, place, all day, date, start and end (checked), repeat, alert, calendar,
 *     notes; duplicate; delete with «Undo» in a toast; Edit › Undo (⌘Z) undoes the last move, length, delete or edit;
 *   - the menus: File (new event, a new calendar named in the sidebar, import a file), Edit, View (the four views as
 *     checked items, the calendar list), Window, Help (the keyboard shortcuts, about);
 *   - a notification at the top end of the desktop for the next event (open it, close it, snooze it).
 * On a narrow preview the window fills the screen: the week shows one day at a time under a strip of its days, the
 * month shows dots and the chosen day's list, the popover becomes a sheet, the calendars open from the list key.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 * The state (scene.start) holds indexes, ids, day numbers, minutes and what the user typed, never language text.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var HOUR = 44; // px of one hour in the day and week grids
  var NOW = 9 * 60 + 41; // the menu bar's clock (devices.js): Sunday, 9:41
  var TODAY = Math.round(Date.UTC(2026, 11, 6) / 864e5); // Sunday 6 December 2026, as a day number
  var CALS = ['work', 'home', 'family', 'trips'];
  var TONE = { work: 'primary', home: 'success', family: 'secondary', trips: 'warning' };
  var NEW_TONES = ['danger', 'info', 'primary', 'success', 'secondary', 'warning'];
  var TONES = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];
  var FILE = 'alula-trip.ics';
  var NS = 'http://www.w3.org/2000/svg';

  // [text (index in TEXT.events), calendar, day (from today), start, end (minutes), all-day days (0: timed), alert,
  //  repeat]
  var SAMPLE = [
    [0, 'work', -35, 600, 660, 0, 3, 2],
    [1, 'work', 0, 630, 690, 0, 3, 0],
    [2, 'home', 0, 480, 525, 0, 0, 0],
    [3, 'family', 0, 780, 840, 0, 3, 0],
    [4, 'home', 0, 1020, 1080, 0, 0, 2],
    [5, 'work', 1, 540, 690, 0, 3, 0],
    [6, 'work', 1, 750, 780, 0, 2, 0],
    [7, 'family', 1, 990, 1080, 0, 3, 0],
    [8, 'home', 2, 510, 555, 0, 5, 0],
    [9, 'work', 2, 660, 720, 0, 3, 0],
    [10, 'work', 2, 840, 930, 0, 3, 0],
    [11, 'family', 2, 1170, 1290, 0, 5, 0],
    [12, 'trips', 3, null, null, 2, 0, 0],
    [13, 'trips', 3, 420, 525, 0, 5, 0],
    [14, 'work', 3, 660, 780, 0, 3, 0],
    [15, 'trips', 3, 1200, 1290, 0, 0, 0],
    [16, 'work', 4, 600, 660, 0, 3, 0],
    [17, 'trips', 4, 1050, 1155, 0, 5, 0],
    [18, 'work', 4, null, null, 1, 6, 0],
    [19, 'family', 5, 810, 930, 0, 3, 2],
    [20, 'home', 6, 420, 480, 0, 0, 0],
    [21, 'home', 6, 600, 660, 0, 0, 0],
    [22, 'family', 6, 960, 1140, 0, 5, 0],
    [23, 'family', 9, null, null, 1, 6, 4],
    [24, 'work', -5, 540, 660, 0, 3, 0],
    [25, 'home', -3, 480, 540, 0, 5, 0],
    [26, 'work', 8, 660, 720, 0, 3, 0],
    [27, 'family', 10, 720, 780, 0, 5, 0],
    [28, 'work', 11, 1200, 1320, 0, 5, 0],
    [29, 'family', 12, null, null, 9, 0, 0],
    [30, 'home', 16, 570, 600, 0, 5, 0],
    [31, 'work', 17, 600, 720, 0, 3, 0]
  ];
  // The file File › Import… reads: [text, day (from today), start, end, all-day days].
  var IMPORT = [
    [32, 18, null, null, 4],
    [33, 19, 960, 1080, 0],
    [34, 20, 360, 450, 0]
  ];

  // A team's leave (the human resources blueprint's leave calendar, visit()): the leave calendars [key, tone], then
  // the leaves [text (index in TEXT.events), calendar key, day (from today), days], all day, Sunday to Thursday.
  var LEAVE_CALS = [
    ['annual', 'primary'],
    ['sick', 'danger'],
    ['other', 'secondary'],
    ['pending', 'warning']
  ];
  var LEAVE = [
    [41, 'sick', -4, 2],
    [35, 'annual', 0, 5],
    [36, 'sick', 1, 2],
    [42, 'other', 3, 2],
    [37, 'annual', 7, 12],
    [38, 'other', 9, 3],
    [39, 'other', 14, 5],
    [40, 'pending', 21, 5]
  ];

  // Line drawings the kit does not have (24 grid, stroke).
  var OWN = {
    sidebar: ['M4 5.5h16v13H4z', 'M9.5 5.5v13'],
    pin: ['M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z', 'M12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'],
    repeat: ['M17 2.5l3 3-3 3', 'M4 11.5v-1a5 5 0 0 1 5-5h11', 'M7 21.5l-3-3 3-3', 'M20 12.5v1a5 5 0 0 1-5 5H4'],
    bell: ['M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z', 'M10 20.5a2 2 0 0 0 4 0'],
    clock: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 7.5V12l3 2'],
    note: ['M6 4.5h12v15H6z', 'M9 9h6', 'M9 12.5h6', 'M9 16h3'],
    copy: ['M8.5 8.5h11v11h-11z', 'M15.5 8.5v-4h-11v11h4'],
    tick: ['M5 12.5l4.5 4.5L19 7.5']
  };

  var TEXT = {
    ar: {
      app: 'التقويم',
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
      days: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      daysShort: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      letters: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
      am: 'ص',
      pm: 'م',
      noon: 'الظهر',
      midnight: 'منتصف الليل',
      sep: '، ',
      fmt: {
        month: '{m} {y}',
        dayMonth: '{d} {m}',
        range: '{a} – {b}',
        when: '{d}، {t}'
      },
      views: ['يوم', 'أسبوع', 'شهر', 'سنة'],
      cals: { work: 'العمل', home: 'المنزل', family: 'العائلة', trips: 'الرحلات' },
      // A team's leave calendars (the human resources blueprint's leave calendar, visit()).
      leave: { annual: 'إجازات سنوية', sick: 'إجازات مرضية', other: 'إجازات أخرى', pending: 'بانتظار الموافقة' },
      ui: {
        // The tray window (the desktop app shell's tray part): the rest of today.
        tray: 'بقية اليوم',
        trayNone: 'لا أحداث أخرى اليوم.',
        views: 'طريقة العرض',
        sidebar: 'قائمة التقاويم',
        calendars: 'التقاويم',
        add: 'حدث جديد',
        search: 'بحث',
        searchLabel: 'ابحث في الأحداث',
        clear: 'امسح البحث',
        today: 'اليوم',
        tomorrow: 'غدًا',
        prev: ['اليوم السابق', 'الأسبوع السابق', 'الشهر السابق', 'السنة السابقة'],
        next: ['اليوم التالي', 'الأسبوع التالي', 'الشهر التالي', 'السنة التالية'],
        allDay: 'طوال اليوم',
        myCals: 'تقاويمي',
        upcoming: 'القادمة',
        noUpcoming: 'لا أحداث قادمة.',
        newEvent: 'حدث جديد',
        untitledCal: 'تقويم بلا اسم',
        calName: 'اسم التقويم',
        more: '+{n} أخرى',
        results: 'النتائج: {n}',
        noResults: ['لا أحداث تطابق «', '».'],
        events: 'الأحداث',
        week: 'أيام الأسبوع',
        eventDetails: 'تفاصيل الحدث',
        noSelection: 'اختر حدثًا لترى تفاصيله.',
        free: 'لا أحداث في هذا اليوم.',
        close: 'إغلاق',
        undo: 'تراجع',
        moved: 'نُقل إلى {d}، {t}',
        hint: 'انقر مرتين لفتح الحدث، واسحبه لنقله.'
      },
      f: {
        title: 'العنوان',
        loc: 'الموقع',
        locPh: 'أضف موقعًا',
        allDay: 'طوال اليوم',
        date: 'التاريخ',
        starts: 'يبدأ',
        ends: 'ينتهي',
        repeat: 'يتكرر',
        alert: 'التنبيه',
        cal: 'التقويم',
        notes: 'ملاحظات',
        notesPh: 'أضف ملاحظات',
        duplicate: 'إنشاء نسخة',
        remove: 'حذف',
        add: 'أضف الحدث',
        cancel: 'إلغاء',
        needTitle: 'اكتب عنوانًا للحدث.',
        badTime: 'يجب أن ينتهي الحدث بعد أن يبدأ.'
      },
      alerts: [
        'بلا تنبيه',
        'عند بدء الحدث',
        ['قبل {n} دقائق', 5],
        ['قبل {n} دقيقة', 15],
        ['قبل {n} دقيقة', 30],
        'قبل ساعة',
        'قبل يوم'
      ],
      repeats: ['لا يتكرر', 'كل يوم', 'كل أسبوع', 'كل شهر', 'كل سنة'],
      menus: {
        file: ['ملف', 'حدث جديد', 'تقويم جديد', 'استيراد…', 'إغلاق النافذة'],
        edit: ['تحرير', 'تراجع', 'إنشاء نسخة', 'حذف', 'بحث'],
        undo: {
          move: 'تراجع عن نقل الحدث',
          resize: 'تراجع عن تغيير المدة',
          remove: 'تراجع عن الحذف',
          add: 'تراجع عن إضافة الحدث',
          dup: 'تراجع عن النسخ',
          edit: 'تراجع عن التعديل',
          import: 'تراجع عن الاستيراد',
          cal: 'تراجع عن إضافة التقويم'
        },
        view: ['عرض', 'إظهار قائمة التقاويم', 'الانتقال إلى اليوم', 'السابق', 'التالي'],
        win: ['نافذة', 'تصغير', 'ملء الشاشة', 'التقويم'],
        help: ['مساعدة', 'اختصارات لوحة المفاتيح', 'عن التقويم']
      },
      keys: {
        title: 'اختصارات لوحة المفاتيح',
        rows: [
          ['⌘N', 'حدث جديد'],
          ['⌘1 – ⌘4', 'عرض اليوم أو الأسبوع أو الشهر أو السنة'],
          ['⌘T', 'الانتقال إلى اليوم'],
          ['⌘F', 'البحث في الأحداث'],
          ['⌘Z', 'التراجع عن آخر تغيير'],
          ['⌘D', 'إنشاء نسخة من الحدث المحدد'],
          ['⌫', 'حذف الحدث المحدد'],
          ['↑ ↓', 'نقل الحدث المحدد ربع ساعة'],
          ['← →', 'نقل الحدث المحدد يومًا'],
          ['⇧ ↑ ↓', 'تقصير الحدث المحدد أو إطالته'],
          ['↵', 'فتح الحدث المحدد']
        ],
        ok: 'تم'
      },
      imp: { title: 'استيراد أحداث', lead: 'في الملف {n} أحداث:', into: 'أضفها إلى', go: 'استورد' },
      toasts: {
        removed: 'حُذف «{t}»',
        added: 'أُضيف «{t}»',
        dup: 'أُنشئت نسخة من «{t}»',
        undone: 'تم التراجع',
        imported: 'استُوردت {n} أحداث إلى «{c}»'
      },
      banner: { label: 'إشعار من التقويم', now: 'الآن', snooze: 'غفوة', close: 'إغلاق' },
      // [title, place, notes]
      events: [
        [
          'اجتماع الفريق الأسبوعي',
          'قاعة الاجتماعات الكبرى',
          'نراجع ما أُنجز الأسبوع الماضي ونتفق على أولويات هذا الأسبوع.'
        ],
        ['مقابلة: مصممة واجهات', 'مكالمة فيديو', 'المرشحة الثانية في القائمة القصيرة، وملف أعمالها في البريد.'],
        ['قهوة مع فيصل', 'مقهى في حي الملقا', ''],
        ['غداء مع الوالدة', 'بيت الوالدة', 'نمرّ على المخبز في الطريق.'],
        ['النادي الرياضي', 'نادي الحي', ''],
        ['ورشة تخطيط الربع الأول', 'قاعة الاجتماعات الكبرى', 'يُحضر كل قسم أهدافه وميزانيته المقترحة.'],
        ['مكالمة مع العميل', 'مكالمة هاتفية', 'تأكيد موعد تسليم المرحلة الثانية.'],
        ['تمرين كرة القدم لسلمان', 'أكاديمية الكرة، حي النرجس', 'يحتاج حذاءه الجديد وقارورة ماء.'],
        ['موعد طبيب الأسنان', 'عيادة الابتسامة', ''],
        ['عرض التصميم على العميل', 'مكتب العميل، طريق الملك فهد', 'نعرض الواجهات الجديدة ونجمع الملاحظات.'],
        ['مراجعة الميزانية', 'مكتب المدير المالي', ''],
        ['عشاء عائلي عند خالد', 'بيت خالد', 'علينا الحلى.'],
        ['رحلة عمل إلى جدة', 'جدة', ''],
        ['طيران: الرياض إلى جدة', 'مطار الملك خالد الدولي', 'الوصول إلى المطار قبل الإقلاع بساعتين.'],
        ['زيارة فرع جدة', 'فرع جدة، طريق الملك عبدالعزيز', ''],
        ['عشاء على الكورنيش', 'كورنيش جدة', ''],
        ['لقاء مع شريك التوزيع', 'مكتب الشريك', ''],
        ['طيران: جدة إلى الرياض', 'مطار الملك عبدالعزيز الدولي', ''],
        ['آخر موعد لتقرير الربع', '', ''],
        ['غداء الجمعة عند الوالدين', 'بيت الوالدين', ''],
        ['مشي في وادي حنيفة', 'وادي حنيفة', ''],
        ['تسوّق أغراض البيت', 'السوق المركزي', 'حليب، خبز، فواكه، قهوة.'],
        ['حفلة عيد ميلاد ليان', 'بيت أختي سارة', 'الهدية في خزانة المدخل.'],
        ['ذكرى زواجنا', '', ''],
        ['اجتماع مجلس الإدارة', 'المقر الرئيسي', ''],
        ['صيانة السيارة', 'مركز الصيانة', ''],
        ['مراجعة الأداء مع المدير', 'مكتب المدير', ''],
        ['اجتماع أولياء الأمور', 'مدرسة الأولاد', ''],
        ['عشاء نهاية السنة للفريق', 'مطعم في حي العليا', ''],
        ['إجازة المدارس', '', ''],
        ['موعد تجديد الجواز', 'مكتب الجوازات', 'إحضار الصور والجواز القديم.'],
        ['اجتماع ختام السنة', 'قاعة الاجتماعات الكبرى', ''],
        ['إجازة في العُلا', 'العُلا', ''],
        ['جولة في البلدة القديمة', 'البلدة القديمة، العُلا', ''],
        ['رحلة منطاد عند الشروق', 'العُلا', 'الحجز مؤكد، والانطلاق من الفندق.'],
        ['سارة العتيبي: إجازة سنوية', '', 'البديلة: ريم الشهري.'],
        ['خالد الحربي: إجازة مرضية', '', 'التقرير الطبي مرفق بالطلب.'],
        ['نورة القحطاني: إجازة سنوية', '', ''],
        ['فهد الدوسري: إجازة مولود', '', ''],
        ['عبدالله الزهراني: إجازة زواج', '', ''],
        ['ماجد الشمري: إجازة سنوية', '', 'بانتظار موافقة المدير.'],
        ['لمى العنزي: إجازة مرضية', '', ''],
        ['ريم الشهري: إجازة اختبارات', '', '']
      ]
    },
    en: {
      app: 'Calendar',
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
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      letters: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      am: 'AM',
      pm: 'PM',
      noon: 'Noon',
      midnight: 'Midnight',
      sep: ', ',
      fmt: {
        month: '{m} {y}',
        dayMonth: '{m} {d}',
        range: '{a} – {b}',
        when: '{d}, {t}'
      },
      views: ['Day', 'Week', 'Month', 'Year'],
      cals: { work: 'Work', home: 'Home', family: 'Family', trips: 'Trips' },
      leave: { annual: 'Annual leave', sick: 'Sick leave', other: 'Other leave', pending: 'Awaiting approval' },
      ui: {
        // The tray window (the desktop app shell's tray part): the rest of today.
        tray: 'Rest of today',
        trayNone: 'No more events today.',
        views: 'View',
        sidebar: 'Calendar list',
        calendars: 'Calendars',
        add: 'New event',
        search: 'Search',
        searchLabel: 'Search events',
        clear: 'Clear search',
        today: 'Today',
        tomorrow: 'Tomorrow',
        prev: ['Previous day', 'Previous week', 'Previous month', 'Previous year'],
        next: ['Next day', 'Next week', 'Next month', 'Next year'],
        allDay: 'all-day',
        myCals: 'My Calendars',
        upcoming: 'Upcoming',
        noUpcoming: 'Nothing coming up.',
        newEvent: 'New Event',
        untitledCal: 'Untitled',
        calName: 'Calendar name',
        more: '+{n} more',
        results: 'Results: {n}',
        noResults: ['No events match “', '”.'],
        events: 'Events',
        week: 'Days of the week',
        eventDetails: 'Event details',
        noSelection: 'Select an event to see its details.',
        free: 'Nothing on this day.',
        close: 'Close',
        undo: 'Undo',
        moved: 'Moved to {d}, {t}',
        hint: 'Double-click to open an event, drag it to move it.'
      },
      f: {
        title: 'Title',
        loc: 'Location',
        locPh: 'Add location',
        allDay: 'All-day',
        date: 'Date',
        starts: 'Starts',
        ends: 'Ends',
        repeat: 'Repeat',
        alert: 'Alert',
        cal: 'Calendar',
        notes: 'Notes',
        notesPh: 'Add notes',
        duplicate: 'Duplicate',
        remove: 'Delete',
        add: 'Add Event',
        cancel: 'Cancel',
        needTitle: 'Give the event a title.',
        badTime: 'The event must end after it starts.'
      },
      alerts: [
        'None',
        'At time of event',
        ['{n} minutes before', 5],
        ['{n} minutes before', 15],
        ['{n} minutes before', 30],
        '1 hour before',
        '1 day before'
      ],
      repeats: ['Never', 'Every Day', 'Every Week', 'Every Month', 'Every Year'],
      menus: {
        file: ['File', 'New Event', 'New Calendar', 'Import…', 'Close Window'],
        edit: ['Edit', 'Undo', 'Duplicate', 'Delete', 'Find'],
        undo: {
          move: 'Undo Move Event',
          resize: 'Undo Change Duration',
          remove: 'Undo Delete',
          add: 'Undo New Event',
          dup: 'Undo Duplicate',
          edit: 'Undo Edit',
          import: 'Undo Import',
          cal: 'Undo New Calendar'
        },
        view: ['View', 'Show Calendar List', 'Go to Today', 'Previous', 'Next'],
        win: ['Window', 'Minimize', 'Enter Full Screen', 'Calendar'],
        help: ['Help', 'Keyboard Shortcuts', 'About Calendar']
      },
      keys: {
        title: 'Keyboard Shortcuts',
        rows: [
          ['⌘N', 'New event'],
          ['⌘1 – ⌘4', 'Day, week, month or year view'],
          ['⌘T', 'Go to today'],
          ['⌘F', 'Search events'],
          ['⌘Z', 'Undo the last change'],
          ['⌘D', 'Duplicate the selected event'],
          ['⌫', 'Delete the selected event'],
          ['↑ ↓', 'Move the selected event a quarter of an hour'],
          ['← →', 'Move the selected event a day'],
          ['⇧ ↑ ↓', 'Make the selected event shorter or longer'],
          ['↵', 'Open the selected event']
        ],
        ok: 'Done'
      },
      imp: { title: 'Import Events', lead: 'The file holds {n} events:', into: 'Add to', go: 'Import' },
      toasts: {
        removed: 'Deleted “{t}”',
        added: 'Added “{t}”',
        dup: 'Duplicated “{t}”',
        undone: 'Undone',
        imported: 'Imported {n} events to “{c}”'
      },
      banner: { label: 'Calendar notification', now: 'now', snooze: 'Snooze', close: 'Close' },
      events: [
        ['Weekly team meeting', 'Main meeting room', 'Review last week and agree on this week’s priorities.'],
        ['Interview: UI designer', 'Video call', 'Second candidate on the shortlist; her portfolio is in the email.'],
        ['Coffee with Faisal', 'A café in Al Malqa', ''],
        ['Lunch with Mom', 'Mom’s house', 'Stop by the bakery on the way.'],
        ['Gym', 'Neighborhood gym', ''],
        ['First-quarter planning workshop', 'Main meeting room', 'Each team brings its goals and proposed budget.'],
        ['Client call', 'Phone call', 'Confirm the delivery date of phase two.'],
        ['Salman’s football practice', 'Football academy, An Narjis', 'He needs his new boots and a water bottle.'],
        ['Dentist appointment', 'Smile Dental Clinic', ''],
        ['Design presentation', 'Client’s office, King Fahd Road', 'Show the new screens and collect feedback.'],
        ['Budget review', 'Finance director’s office', ''],
        ['Family dinner at Khalid’s', 'Khalid’s house', 'We bring dessert.'],
        ['Business trip to Jeddah', 'Jeddah', ''],
        ['Flight: Riyadh to Jeddah', 'King Khalid International Airport', 'Be at the airport two hours early.'],
        ['Jeddah branch visit', 'Jeddah branch, King Abdulaziz Road', ''],
        ['Dinner on the Corniche', 'Jeddah Corniche', ''],
        ['Distribution partner meeting', 'Partner’s office', ''],
        ['Flight: Jeddah to Riyadh', 'King Abdulaziz International Airport', ''],
        ['Quarterly report due', '', ''],
        ['Friday lunch at my parents’', 'My parents’ house', ''],
        ['Walk in Wadi Hanifa', 'Wadi Hanifa', ''],
        ['Grocery shopping', 'The supermarket', 'Milk, bread, fruit, coffee.'],
        ['Layan’s birthday party', 'My sister Sara’s house', 'The present is in the hall cupboard.'],
        ['Our anniversary', '', ''],
        ['Board meeting', 'Head office', ''],
        ['Car service', 'Service center', ''],
        ['Performance review with my manager', 'Manager’s office', ''],
        ['Parent–teacher meeting', 'The boys’ school', ''],
        ['Team year-end dinner', 'A restaurant in Al Olaya', ''],
        ['School holiday', '', ''],
        ['Passport renewal appointment', 'Passport office', 'Bring the photos and the old passport.'],
        ['Year-end wrap-up', 'Main meeting room', ''],
        ['Holiday in AlUla', 'AlUla', ''],
        ['Old Town walking tour', 'Old Town, AlUla', ''],
        ['Sunrise balloon ride', 'AlUla', 'Booking confirmed; pick-up from the hotel.'],
        ['Sara Al-Otaibi: annual leave', '', 'Cover: Reem Al-Shehri.'],
        ['Khalid Al-Harbi: sick leave', '', 'The sick note is attached to the request.'],
        ['Noura Al-Qahtani: annual leave', '', ''],
        ['Fahad Al-Dosari: birth of a child', '', ''],
        ['Abdullah Al-Zahrani: marriage leave', '', ''],
        ['Majed Al-Shammari: annual leave', '', 'Waiting for the manager.'],
        ['Lama Al-Anazi: sick leave', '', ''],
        ['Reem Al-Shehri: exam leave', '', '']
      ]
    }
  };

  /* ---------------------------------------------------------------- styles */

  var LINE = 'color-mix(in srgb, var(--color-on-surface) 10%, transparent)';
  var HOVER = 'color-mix(in srgb, var(--color-on-surface) 7%, transparent)';
  var GLASS =
    'background: color-mix(in srgb, var(--color-background) 92%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.6); backdrop-filter: blur(30px) saturate(1.6); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); box-shadow: 0 18px 44px -12px color-mix(in srgb, var(--color-neutral-950) 40%, transparent), 0 4px 12px -6px color-mix(in srgb, var(--color-neutral-950) 22%, transparent);';

  var CSS = [
    // The app's own keys and fields inside the kit's window (13 px, compact rows, as on the real thing).
    ':where(.cal-tb, .cal-main, .cal-side, .cal-pop, .cal-more-pop, .cal-results, .cal-sheet, .cal-drawer, .cal-toast) :where(button:not(.hw-btn)) { margin: 0; padding: 0; border: 0; background: none; text-align: inherit; cursor: default; }',
    '.cal-win :where(input, select, textarea) { margin: 0; font: inherit; }',
    '.cal-win :focus-visible, .cal-banner :focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 1px; }',
    '.cal-win .dv-titlebar { min-block-size: 52px; }',
    '.cal-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    // The toolbar.
    '.cal-tb { gap: 6px; }',
    '.cal-key { display: inline-grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 7px; color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.cal-key:hover, .cal-key[aria-expanded="true"] { color: var(--color-on-surface); background: ' + HOVER + '; }',
    '.cal-key .dv-glyph { inline-size: 17px; block-size: 17px; }',
    '.cal-gap { flex: 1 1 0; min-inline-size: 2px; }',
    '.cal-seg { display: inline-flex; flex: 0 1 auto; min-inline-size: 0; padding: 2px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.cal-seg > button { flex: 1 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-block: 3px; padding-inline: 14px; border-radius: 6px; font-size: 12px; font-weight: 500; transition: background-color 0.15s, box-shadow 0.15s; }',
    '.cal-seg > button[aria-pressed="true"] { font-weight: 600; background: var(--color-background); box-shadow: 0 1px 2px color-mix(in srgb, var(--color-on-surface) 22%, transparent), 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.scene[data-mode="dark"] .cal-seg > button[aria-pressed="true"] { background: color-mix(in srgb, var(--color-on-surface) 20%, var(--color-background)); }',
    '.cal-search { display: flex; align-items: center; gap: 5px; flex: 0 1 200px; min-inline-size: 110px; block-size: 28px; padding-inline: 8px 4px; border-radius: 7px; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); border: 0.5px solid ' +
      LINE +
      '; transition: box-shadow 0.15s, background-color 0.15s; }',
    '.cal-search:focus-within { background: var(--color-background); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 45%, transparent); }',
    '.cal-search .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.cal-search input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 12.5px; color: var(--color-on-surface); -webkit-appearance: none; appearance: none; }',
    '.cal-search input::-webkit-search-cancel-button { display: none; }',
    '.cal-search input::placeholder { color: var(--color-muted-text); }',
    '.cal-search input:focus-visible { outline: none; }',
    '.cal-x { display: inline-grid; place-items: center; flex: none; inline-size: 18px; block-size: 18px; border-radius: 50%; color: var(--color-background); background: color-mix(in srgb, var(--color-muted-text) 70%, transparent); }',
    '.cal-x .dv-glyph { inline-size: 10px; block-size: 10px; }',
    '.cal-x .dv-glyph svg path { stroke-width: 3; }',
    '.cal-find-key { display: none; }',
    '.cal-findrow { display: none; }',
    // The main area and its header.
    '.cal-main { position: relative; display: flex; flex-direction: column; overflow: hidden; background: var(--color-background); }',
    '.cal-head { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding-block: 10px 8px; padding-inline: 16px; }',
    '.cal-title { flex: 1 1 auto; min-inline-size: 0; margin: 0; font-family: var(--font-heading); font-size: 22px; font-weight: 400; line-height: 1.25; overflow-wrap: anywhere; }',
    '.cal-title strong { font-weight: 700; }',
    '.cal-title small { display: block; font-family: var(--font-body); font-size: 13px; color: var(--color-muted-text); }',
    '.cal-nav { display: flex; align-items: center; gap: 4px; flex: none; }',
    '.cal-arrow { display: inline-grid; place-items: center; flex: none; inline-size: 26px; block-size: 24px; border-radius: 6px; color: var(--color-on-surface); transition: background-color 0.15s; }',
    '.cal-arrow:hover { background: ' + HOVER + '; }',
    '.cal-arrow .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.cal-nav .hw-btn { min-block-size: 24px; padding-block: 2px; padding-inline: 12px; font-size: 12px; line-height: 1.3; }',
    // Week and day: the columns, the all-day row, the hours.
    '.cal-week { flex: 1; min-block-size: 0; min-inline-size: 0; display: flex; flex-direction: column; user-select: none; -webkit-user-select: none; }',
    '.cal-strip { display: none; }',
    '.cal-cols { display: grid; grid-template-columns: 52px repeat(7, minmax(0, 1fr)); }',
    '.cal-cols[data-n="1"] { grid-template-columns: 52px minmax(0, 1fr); }',
    '.cal-wk-head, .cal-allday { flex: none; overflow: hidden; scrollbar-gutter: stable; }',
    '.cal-wh { display: flex; align-items: center; justify-content: flex-end; min-inline-size: 0; padding-block: 2px 6px; padding-inline: 4px; overflow: hidden; }',
    '.cal-wh > button { display: inline-flex; align-items: center; gap: 5px; min-inline-size: 0; padding-block: 1px; padding-inline: 4px; border-radius: 6px; font-size: 12px; color: var(--color-muted-text); white-space: nowrap; transition: background-color 0.15s; }',
    '.cal-wh > button:hover { background: ' + HOVER + '; }',
    '.cal-wh b { display: inline-grid; place-items: center; min-inline-size: 26px; block-size: 26px; padding-inline: 4px; border-radius: 13px; font-family: var(--font-numerals); font-size: 17px; font-weight: 500; color: var(--color-on-surface); }',
    '.cal-wh[data-today="true"] > button { color: var(--color-danger); }',
    '.cal-wh[data-today="true"] b { color: var(--color-background); background: var(--color-danger); font-size: 15px; font-weight: 700; }',
    '.cal-allday { border-block: 1px solid ' + LINE + '; }',
    '.cal-ad-label { align-self: center; padding-inline: 2px 8px; font-size: 10.5px; color: var(--color-muted-text); text-align: end; overflow-wrap: anywhere; line-height: 1.2; }',
    '.cal-ad-cell { display: grid; grid-auto-rows: 18px; row-gap: 2px; align-content: start; min-inline-size: 0; min-block-size: 24px; padding-block: 3px; border-inline-start: 1px solid ' +
      LINE +
      '; }',
    '.cal-ad { display: flex; align-items: center; min-inline-size: 0; margin-inline: 2px; padding-inline: 6px; border-radius: 4px; font-size: 11.5px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; transition: box-shadow 0.15s; }',
    '.cal-ad > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }',
    '.cal-ad[data-cont-start="true"] { margin-inline-start: -1px; border-start-start-radius: 0; border-end-start-radius: 0; }',
    '.cal-ad[data-cont-end="true"] { margin-inline-end: 0; border-start-end-radius: 0; border-end-end-radius: 0; }',
    '.cal-ad:not([data-head="true"]) > span { visibility: hidden; }',
    '.cal-scroll { position: relative; flex: 1; min-block-size: 0; overflow-x: hidden; overflow-y: auto; scrollbar-gutter: stable; overscroll-behavior: contain; }',
    '.cal-scroll:focus-visible { outline-offset: -2px; }',
    '.cal-grid { position: relative; block-size: ' + 24 * HOUR + 'px; }',
    '.cal-hours { position: relative; }',
    '.cal-hours > span { position: absolute; inset-inline: 0 8px; transform: translateY(-50%); font-family: var(--font-numerals); font-size: 10.5px; color: var(--color-muted-text); text-align: end; white-space: nowrap; }',
    '.cal-hours > .cal-now-t { z-index: 2; padding-block: 1px; font-weight: 700; color: var(--color-danger); background: var(--color-background); }',
    '.cal-col { position: relative; min-inline-size: 0; border-inline-start: 1px solid ' +
      LINE +
      '; background-image: repeating-linear-gradient(to bottom, ' +
      LINE +
      ' 0 1px, transparent 1px ' +
      HOUR / 2 +
      'px, color-mix(in srgb, var(--color-on-surface) 4%, transparent) ' +
      HOUR / 2 +
      'px ' +
      (HOUR / 2 + 1) +
      'px, transparent ' +
      (HOUR / 2 + 1) +
      'px ' +
      HOUR +
      'px); }',
    '.cal-col[data-wkend="true"], .cal-mcell[data-wkend="true"] { background-color: color-mix(in srgb, var(--color-on-surface) 3%, transparent); }',
    '.cal-ev { position: absolute; z-index: 1; display: flex; flex-direction: column; min-block-size: 16px; padding-block: 2px; padding-inline: 6px 4px; border-radius: 5px; border-inline-start: 3px solid; font-size: 11.5px; line-height: 1.3; text-align: start; overflow: hidden; touch-action: none; transition: box-shadow 0.15s ease-out, opacity 0.15s ease-out, background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.cal-ev:hover { box-shadow: 0 2px 8px -2px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.cal-ev[aria-pressed="true"] { z-index: 4; box-shadow: 0 3px 10px -3px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.cal-ev.is-drag { z-index: 6; opacity: 0.92; box-shadow: var(--shadow-lg); transition: none; }',
    '.cal-ev[data-past="true"]:not([aria-pressed="true"]) { opacity: 0.6; }',
    '.cal-ev-t { flex: none; font-weight: 600; overflow: hidden; }',
    '.cal-ev-m { flex: none; font-family: var(--font-numerals); font-size: 11px; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.cal-ev[data-short="true"] { flex-direction: row; align-items: baseline; gap: 5px; padding-block: 0; }',
    '.cal-ev[data-short="true"] .cal-ev-t { flex: 0 1 auto; min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.cal-ev-grip { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: 6px; cursor: ns-resize; }',
    '.cal-now { position: absolute; z-index: 3; inset-inline: -1px 0; block-size: 2px; margin-block-start: -1px; background: var(--color-danger); pointer-events: none; }',
    '.cal-now::before { content: ""; position: absolute; inset-inline-start: -5px; inset-block-start: -4px; inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-danger); }',
    // The day view's side pane.
    '.cal-dayview { flex: 1; min-block-size: 0; display: flex; }',
    '.cal-dayinfo { flex: none; display: grid; align-content: start; gap: 10px; inline-size: 250px; overflow-y: auto; padding-block: 12px; padding-inline: 14px; border-inline-start: 1px solid ' +
      LINE +
      '; background: color-mix(in srgb, var(--color-surface) 55%, var(--color-background)); }',
    '.cal-di-date { display: flex; align-items: baseline; gap: 8px; }',
    '.cal-di-date b { font-family: var(--font-numerals); font-size: 34px; font-weight: 300; line-height: 1; }',
    '.cal-di-date[data-today="true"] b { color: var(--color-danger); font-weight: 500; }',
    '.cal-di-date span { font-size: 13px; font-weight: 600; }',
    '.cal-card { display: grid; gap: 6px; padding: 10px 12px; border-radius: 10px; background: var(--color-background); border: 0.5px solid ' +
      LINE +
      '; }',
    '.cal-card strong { font-size: 14px; overflow-wrap: anywhere; }',
    '.cal-card p { display: flex; align-items: flex-start; gap: 6px; margin: 0; font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.cal-card p .dv-glyph { inline-size: 14px; block-size: 14px; margin-block-start: 1px; }',
    // The month.
    '.cal-month { flex: 1; min-block-size: 0; display: flex; flex-direction: column; overflow-y: auto; overscroll-behavior: contain; }',
    '.cal-m-days { position: sticky; inset-block-start: 0; z-index: 2; flex: none; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); background: var(--color-background); border-block-end: 1px solid ' +
      LINE +
      '; }',
    '.cal-m-days > span { padding-block: 3px; padding-inline: 8px; font-size: 11.5px; color: var(--color-muted-text); text-align: end; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-m-grid { flex: 1 0 auto; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-auto-rows: minmax(94px, 1fr); container: calm / inline-size; }',
    // A narrow month leaves the times out, so the titles keep the room (as the real app does).
    '@container calm (max-width: 56rem) { .cal-mev > .cal-mt { display: none; } }',
    '.cal-mcell { display: flex; flex-direction: column; gap: 1px; min-inline-size: 0; padding-block: 3px; padding-inline: 4px; overflow: hidden; border-inline-start: 1px solid ' +
      LINE +
      '; border-block-end: 1px solid ' +
      LINE +
      '; }',
    '.cal-mcell:nth-child(7n + 1) { border-inline-start: 0; }',
    '.cal-mdate { align-self: flex-end; display: inline-grid; place-items: center; min-inline-size: 24px; block-size: 22px; padding-inline: 5px; border-radius: 11px; font-family: var(--font-numerals); font-size: 12.5px; font-weight: 500; white-space: nowrap; transition: background-color 0.15s; }',
    '.cal-mdate:hover { background: ' + HOVER + '; }',
    '.cal-mdate > .cal-md-num { display: none; }',
    '.cal-mcell[data-out="true"] .cal-mdate { color: var(--color-muted-text); }',
    '.cal-mcell[data-today="true"] .cal-mdate { color: var(--color-background); background: var(--color-danger); font-weight: 700; }',
    '.cal-mevs { display: flex; flex-direction: column; gap: 1px; min-inline-size: 0; }',
    '.cal-mev { display: flex; align-items: center; gap: 4px; min-inline-size: 0; padding-inline: 4px; border-radius: 4px; font-size: 11.5px; line-height: 17px; white-space: nowrap; text-align: start; transition: background-color 0.15s; }',
    '.cal-mev > span:not(.cal-dot) { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }',
    '.cal-mev > .cal-mt { flex: none; margin-inline-start: auto; font-family: var(--font-numerals); font-size: 10.5px; color: var(--color-muted-text); }',
    '.cal-mev[aria-pressed="true"] .cal-mt { color: inherit; }',
    '.cal-mev[data-all="true"] { font-weight: 600; }',
    '.cal-mev:not([data-all="true"]):not([aria-pressed="true"]) { color: var(--color-on-surface); background: none; }',
    '.cal-mev:not([data-all="true"]):not([aria-pressed="true"]):hover { background: ' + HOVER + '; }',
    '.cal-mev[data-cont-start="true"] { margin-inline-start: -4px; border-start-start-radius: 0; border-end-start-radius: 0; }',
    '.cal-mev[data-cont-end="true"] { margin-inline-end: -4px; border-start-end-radius: 0; border-end-end-radius: 0; }',
    '.cal-mev[data-all="true"]:not([data-head="true"]) > span { visibility: hidden; }',
    '.cal-dot { flex: none; inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--color-muted-text); }',
    '.cal-more { align-self: flex-start; padding-inline: 4px; border-radius: 4px; font-size: 11px; font-weight: 600; color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.cal-more:hover, .cal-more[aria-expanded="true"] { color: var(--color-on-surface); background: ' + HOVER + '; }',
    '.cal-mdots { display: none; }',
    '.cal-mlist { display: none; }',
    // The year.
    '.cal-year { flex: 1; min-block-size: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr)); align-content: start; gap: 10px 18px; padding-block: 4px 18px; padding-inline: 16px; }',
    '.cal-ym { display: grid; align-content: start; gap: 4px; min-inline-size: 0; padding: 6px; border-radius: 10px; text-align: start; transition: background-color 0.15s, transform 0.15s; }',
    '.cal-ym:hover { background: ' + HOVER + '; }',
    '.cal-ym-name { font-size: 15px; font-weight: 700; color: var(--color-on-surface); }',
    '.cal-ym[data-now="true"] .cal-ym-name { color: var(--color-danger); }',
    '.cal-ym-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 1px; font-family: var(--font-numerals); font-size: 10.5px; text-align: center; }',
    '.cal-ym-grid > span { justify-self: center; display: grid; place-items: center; inline-size: 19px; block-size: 17px; border-radius: 9px; color: var(--color-muted-text); }',
    '.cal-ym-grid > span[data-h="true"] { font-family: var(--font-body); font-size: 9.5px; font-weight: 600; }',
    '.cal-ym-grid > span[data-busy="true"] { color: var(--color-on-surface); font-weight: 700; }',
    '.cal-ym-grid > span[data-today="true"] { color: var(--color-background); background: var(--color-danger); font-weight: 700; }',
    // The sidebar (and the drawer that holds it on a narrow preview).
    // The small month sits at the foot of the sidebar; in a short window it comes first and the sidebar scrolls.
    '.cal-side.dv-sidebar { display: flex; flex-direction: column; inline-size: 212px; overflow-y: auto; overscroll-behavior: contain; container: calside / size; }',
    '@container calside (max-height: 460px) { .cal-mini { order: -1; border-block-start: 0; border-block-end: 1px solid ' +
      LINE +
      '; } }',
    '.cal-side-top { flex: 1 0 auto; padding-block: 10px 8px; padding-inline: 8px; }',
    '.cal-gh { margin-block: 10px 3px; margin-inline: 8px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.cal-gh:first-child { margin-block-start: 0; }',
    '.cal-cals, .cal-ups { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.cal-row { display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 26px; padding-block: 2px; padding-inline: 8px; border-radius: 6px; font-size: 13px; text-align: start; transition: background-color 0.15s; }',
    'button.cal-row:hover { background: ' + HOVER + '; }',
    '.cal-row > span:last-child { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-box { display: inline-grid; place-items: center; flex: none; inline-size: 14px; block-size: 14px; border-radius: 4px; border: 1.5px solid var(--color-muted-text); color: var(--color-background); transition: background-color 0.15s; }',
    '.cal-box .dv-glyph { inline-size: 11px; block-size: 11px; opacity: 0; transition: opacity 0.15s; }',
    '.cal-box[data-on="true"] .dv-glyph { opacity: 1; }',
    '.cal-box .dv-glyph svg path { stroke-width: 3.2; }',
    '.cal-name { flex: 1; min-inline-size: 0; block-size: 22px; padding-inline: 4px; border-radius: 4px; border: 1px solid var(--color-focus-ring); background: var(--color-background); color: var(--color-on-surface); font-size: 13px; outline: none; }',
    '.cal-up { display: grid; inline-size: 100%; padding-block: 4px; padding-inline: 8px; border-radius: 6px; text-align: start; transition: background-color 0.15s; }',
    '.cal-up:hover { background: ' + HOVER + '; }',
    '.cal-up[aria-pressed="true"] { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.cal-up-t { display: flex; align-items: center; gap: 6px; min-inline-size: 0; font-size: 12.5px; font-weight: 600; }',
    '.cal-up-t > span:last-child { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-up-w { padding-inline-start: 13px; font-family: var(--font-numerals); font-size: 11px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.cal-none { margin-block: 2px; margin-inline: 8px; font-size: 12px; color: var(--color-muted-text); }',
    '.cal-mini { flex: none; padding-block: 6px 10px; padding-inline: 10px; border-block-start: 1px solid ' +
      LINE +
      '; }',
    '.cal-mini-head { display: flex; align-items: center; gap: 2px; margin-block-end: 2px; }',
    '.cal-mini-head strong { flex: 1; min-inline-size: 0; padding-inline-start: 4px; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-mini-head .cal-arrow { inline-size: 22px; block-size: 22px; }',
    '.cal-mini-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 0; text-align: center; }',
    '.cal-mini-grid > span { padding-block: 1px; font-size: 10px; font-weight: 600; color: var(--color-muted-text); }',
    '.cal-mini-grid > button { position: relative; justify-self: center; inline-size: 24px; block-size: 20px; border-radius: 10px; font-family: var(--font-numerals); font-size: 11px; text-align: center; transition: background-color 0.15s; }',
    '.cal-mini-grid > button[data-out="true"] { color: var(--color-muted-text); }',
    '.cal-mini-grid > button[data-week="true"] { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.cal-mini-grid > button:hover { background: ' + HOVER + '; }',
    '.cal-mini-grid > button[data-busy="true"]::after { content: ""; position: absolute; inset-inline: 0; inset-block-end: 1px; margin-inline: auto; inline-size: 3px; block-size: 3px; border-radius: 50%; background: var(--color-muted-text); }',
    '.cal-mini-grid > button[aria-pressed="true"] { font-weight: 700; background: color-mix(in srgb, var(--color-on-surface) 16%, transparent); }',
    '.cal-mini-grid > button[data-today="true"] { color: var(--color-danger); font-weight: 700; }',
    '.cal-mini-grid > button[data-today="true"][aria-pressed="true"] { color: var(--color-background); background: var(--color-danger); }',
    '.cal-mini-grid > button[data-today="true"][aria-pressed="true"]::after { background: var(--color-background); }',
    '.cal-dveil { position: absolute; z-index: 46; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 28%, transparent); animation: cal-fade 0.2s ease-out; }',
    '.cal-drawer { position: absolute; z-index: 47; inset-block: 0; inset-inline-start: 0; display: flex; flex-direction: column; inline-size: min(290px, 86%); overflow-y: auto; overscroll-behavior: contain; container: caldrawer / size; background: var(--color-surface); box-shadow: var(--shadow-lg); animation: cal-in 0.26s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.scene[dir="rtl"] .cal-drawer { animation-name: cal-in-rtl; }',
    '@keyframes cal-in { from { transform: translateX(-100%); } }',
    '@keyframes cal-in-rtl { from { transform: translateX(100%); } }',
    '@container caldrawer (max-height: 520px) { .cal-drawer-head { order: -2; } .cal-drawer .cal-mini { order: -1; border-block-start: 0; border-block-end: 1px solid ' +
      LINE +
      '; } }',
    '.cal-drawer-head { flex: none; display: flex; align-items: center; gap: 8px; padding-block: 10px 2px; padding-inline: 16px 8px; }',
    '.cal-drawer-head h3 { flex: 1; margin: 0; font-size: 15px; }',
    // Tones: each calendar's colour on its events, dots and ticks.
    TONES.map(function (t) {
      var c = 'var(--color-' + t + ')';
      return [
        '.cal-ev[data-tone="' +
          t +
          '"], .cal-ad[data-tone="' +
          t +
          '"], .cal-mev[data-tone="' +
          t +
          '"][data-all="true"] { background: color-mix(in srgb, ' +
          c +
          ' 17%, var(--color-background)); color: color-mix(in srgb, ' +
          c +
          ' 58%, var(--color-on-surface)); border-color: ' +
          c +
          '; }',
        '.cal-ev[data-tone="' +
          t +
          '"][aria-pressed="true"], .cal-ad[data-tone="' +
          t +
          '"][aria-pressed="true"], .cal-mev[data-tone="' +
          t +
          '"][aria-pressed="true"] { background: ' +
          c +
          '; color: var(--color-background); }',
        '[data-tone="' + t + '"] > .cal-dot, .cal-dot[data-tone="' + t + '"] { background: ' + c + '; }',
        '.cal-box[data-tone="' + t + '"] { border-color: ' + c + '; }',
        '.cal-box[data-tone="' + t + '"][data-on="true"] { background: ' + c + '; }',
        '.cal-tray-ev[data-tone="' + t + '"] { border-inline-start-color: ' + c + '; }'
      ].join('\n');
    }).join('\n'),
    '.cal-mev[aria-pressed="true"] > .cal-dot { background: var(--color-background); }',
    // The event's popover, the «more» popover and the search results.
    '.cal-pop { position: absolute; z-index: 40; inset-block-start: 60px; inset-inline-start: 50%; inline-size: 304px; max-inline-size: calc(100% - 16px); max-block-size: calc(100% - 68px); overflow-y: auto; overscroll-behavior: contain; padding-block: 12px; padding-inline: 14px; border-radius: 12px; ' +
      GLASS +
      ' animation: cal-pop 0.16s ease-out; }',
    '.scene[data-mode="dark"] .cal-pop, .scene[data-mode="dark"] .cal-more-pop, .scene[data-mode="dark"] .cal-results { background: color-mix(in srgb, var(--color-surface) 94%, transparent); }',
    '@keyframes cal-pop { from { opacity: 0; transform: scale(0.96); } }',
    '.cal-pop-top { display: flex; align-items: flex-start; gap: 6px; }',
    '.cal-pop-top > .cal-dot { margin-block-start: 10px; inline-size: 10px; block-size: 10px; }',
    '.cal-pop-title { flex: 1; min-inline-size: 0; padding-block: 2px; padding-inline: 4px; border: 1px solid transparent; border-radius: 6px; background: none; color: var(--color-on-surface); font-size: 16px; font-weight: 700; transition: border-color 0.15s; }',
    '.cal-pop-title:hover { border-color: ' + LINE + '; }',
    '.cal-pop-title:focus { outline: none; border-color: var(--color-focus-ring); background: var(--color-background); }',
    '.cal-pop-x { inline-size: 24px; block-size: 24px; }',
    '.cal-pop-loc { display: flex; align-items: center; gap: 4px; margin-block-start: 2px; margin-inline-start: 12px; color: var(--color-muted-text); }',
    '.cal-pop-loc .dv-glyph { inline-size: 13px; block-size: 13px; }',
    '.cal-pop-loc input { flex: 1; min-inline-size: 0; padding-block: 1px; padding-inline: 4px; border: 1px solid transparent; border-radius: 6px; background: none; color: var(--color-on-surface); font-size: 12.5px; }',
    '.cal-pop-loc input:hover { border-color: ' + LINE + '; }',
    '.cal-pop-loc input:focus { outline: none; border-color: var(--color-focus-ring); background: var(--color-background); }',
    '.cal-rows { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 6px 8px; margin-block: 10px; padding-block: 10px; border-block: 1px solid ' +
      LINE +
      '; }',
    '.cal-lab { font-size: 12px; color: var(--color-muted-text); text-align: end; white-space: nowrap; }',
    '.cal-in { inline-size: 100%; min-inline-size: 0; block-size: 26px; padding-inline: 6px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: 6px; background: var(--color-background); color: var(--color-on-surface); font-size: 12.5px; transition: border-color 0.15s, box-shadow 0.15s; }',
    'textarea.cal-in { display: block; block-size: auto; min-block-size: 52px; padding-block: 4px; resize: vertical; line-height: 1.4; }',
    '.cal-in:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 28%, transparent); }',
    '.cal-in[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.cal-pick { display: flex; align-items: center; gap: 6px; min-inline-size: 0; }',
    '.cal-err { grid-column: 1 / -1; margin: 0; font-size: 11.5px; color: var(--color-danger); overflow-wrap: anywhere; }',
    '.cal-tick { inline-size: 14px; block-size: 14px; margin: 0; justify-self: start; accent-color: var(--color-primary); }',
    '.cal-acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; margin-block-start: 10px; }',
    '.cal-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-block-size: 26px; padding-block: 2px; padding-inline: 12px; border-radius: 6px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); box-shadow: 0 0.5px 1px color-mix(in srgb, var(--color-neutral-950) 14%, transparent); font-size: 12.5px; font-weight: 500; color: var(--color-on-surface); transition: background-color 0.15s; }',
    '.cal-btn:hover { background: color-mix(in srgb, var(--color-on-surface) 12%, var(--color-background)); }',
    '.cal-btn--danger { color: var(--color-danger); }',
    '.cal-btn .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.cal-more-pop { position: absolute; z-index: 40; inset-block-start: 60px; inset-inline-start: 50%; display: grid; gap: 1px; inline-size: 250px; max-inline-size: calc(100% - 16px); max-block-size: calc(100% - 68px); overflow-y: auto; padding: 10px; border-radius: 12px; ' +
      GLASS +
      ' animation: cal-pop 0.16s ease-out; }',
    '.cal-more-pop h3 { margin-block: 0 6px; margin-inline: 4px; font-size: 13px; }',
    '.cal-more-pop .cal-mev { line-height: 24px; font-size: 12px; }',
    '.cal-results { position: absolute; z-index: 42; inset-block-start: 56px; inset-inline-end: 12px; inline-size: 340px; max-inline-size: calc(100% - 24px); max-block-size: calc(100% - 68px); overflow-y: auto; padding: 6px; border-radius: 12px; ' +
      GLASS +
      ' animation: cal-drop 0.14s ease-out; }',
    '@keyframes cal-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '.cal-res-h { margin-block: 4px 6px; margin-inline: 8px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.cal-res { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0 8px; inline-size: 100%; padding-block: 5px; padding-inline: 8px; border-radius: 7px; text-align: start; }',
    '.cal-res:hover, .cal-res:focus-visible { outline: none; color: var(--color-on-primary); background: var(--color-primary); }',
    '.cal-res:hover small, .cal-res:focus-visible small { color: inherit; }',
    '.cal-res > .cal-dot { grid-row: 1 / 3; }',
    '.cal-res > strong { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-res > small { grid-column: 2; font-family: var(--font-numerals); font-size: 11px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-res-none { margin: 8px; font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // Sheets (a new event, import, the shortcuts), the toast.
    '.cal-veil { position: absolute; z-index: 50; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 16%, transparent); animation: cal-fade 0.18s ease-out; }',
    '@keyframes cal-fade { from { opacity: 0; } }',
    '.cal-sheet { position: absolute; z-index: 51; inset-block-start: 56px; inset-inline: 0; margin-inline: auto; inline-size: min(400px, calc(100% - 16px)); max-block-size: calc(100% - 64px); overflow-y: auto; overscroll-behavior: contain; padding-block: 16px 14px; padding-inline: 18px; border-radius: 12px; background: var(--color-background); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); box-shadow: 0 24px 60px -14px color-mix(in srgb, var(--color-neutral-950) 50%, transparent), 0 6px 16px -8px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); animation: cal-sheet 0.22s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.scene[data-mode="dark"] .cal-sheet { background: var(--color-surface); }',
    '@keyframes cal-sheet { from { opacity: 0; transform: translateY(-12px); } }',
    '.cal-sheet h3 { margin-block: 0 4px; font-size: 15px; font-weight: 700; }',
    '.cal-sheet p { margin: 0; font-size: 12.5px; color: var(--color-muted-text); }',
    '.cal-sheet .cal-rows { border-block-end: 0; padding-block-end: 0; margin-block-end: 0; }',
    '.cal-sheet .cal-acts { padding-block-start: 12px; border-block-start: 1px solid ' + LINE + '; }',
    '.cal-sheet .hw-btn { min-block-size: 28px; padding-block: 3px; padding-inline: 16px; font-size: 13px; line-height: 1.3; }',
    '.cal-file { display: flex; align-items: center; gap: 10px; margin-block: 10px 6px; padding-block: 8px; padding-inline: 10px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere; }',
    '.cal-file .dv-glyph { inline-size: 26px; block-size: 26px; color: var(--color-accent-text); }',
    '.cal-imp { display: grid; gap: 5px; margin-block: 8px 0; margin-inline: 0; padding: 0; list-style: none; }',
    '.cal-imp li { display: flex; align-items: center; gap: 8px; min-inline-size: 0; font-size: 12.5px; }',
    '.cal-imp li > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.cal-imp small { flex: none; font-family: var(--font-numerals); color: var(--color-muted-text); white-space: nowrap; }',
    '.cal-keys { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 7px 14px; margin-block: 12px 4px; font-size: 12.5px; }',
    '.cal-keys kbd { justify-self: start; padding-block: 1px; padding-inline: 6px; border-radius: 5px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font: inherit; font-family: var(--font-numerals); white-space: nowrap; }',
    // The toast lets clicks through to what is under it, except on its own key.
    '.cal-toast { pointer-events: none; position: absolute; z-index: 38; inset-block-end: 14px; inset-inline: 0; margin-inline: auto; display: flex; align-items: center; gap: 12px; inline-size: max-content; max-inline-size: calc(100% - 24px); padding-block: 6px; padding-inline: 12px 6px; border-radius: 10px; color: var(--color-background); background: color-mix(in srgb, var(--color-on-surface) 92%, transparent); box-shadow: var(--shadow-lg); font-size: 12.5px; animation: cal-rise 0.2s ease-out; }',
    '.cal-toast > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.cal-toast button { pointer-events: auto; flex: none; padding-block: 2px; padding-inline: 10px; border-radius: 6px; color: inherit; background: color-mix(in srgb, var(--color-background) 20%, transparent); font-weight: 700; }',
    '@keyframes cal-rise { from { opacity: 0; transform: translateY(8px); } }',
    // The notification on the desktop.
    '.cal-banner { position: absolute; z-index: 62; inset-block-start: 36px; inset-inline-end: 12px; display: flex; align-items: stretch; inline-size: min(344px, calc(100% - 24px)); overflow: hidden; border-radius: 16px; background: color-mix(in srgb, var(--color-background) 80%, transparent); -webkit-backdrop-filter: blur(26px) saturate(1.8); backdrop-filter: blur(26px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); box-shadow: 0 14px 36px -10px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: cal-slide 0.42s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.scene[dir="rtl"] .cal-banner { animation-name: cal-slide-rtl; }',
    '@keyframes cal-slide { from { opacity: 0; transform: translateX(48px); } }',
    '@keyframes cal-slide-rtl { from { opacity: 0; transform: translateX(-48px); } }',
    '.dv-mac[data-win="full"] .cal-banner { inset-block-start: 10px; }',
    // The desktop app shell (part B2). On Windows the notification is a toast over the taskbar at the bottom end.
    '.dv-win11 .cal-banner { inset-block-start: auto; inset-block-end: 60px; border-radius: 8px; animation-name: cal-rise; }',
    // The tray window: the rest of today, each event a key with its calendar's colour at its start.
    '.cal-tray { display: grid; gap: 4px; }',
    '.cal-tray-ev { display: grid; gap: 1px; inline-size: 100%; margin: 0; padding-block: 5px; padding-inline: 10px; border: 0; border-inline-start: 3px solid var(--color-primary); border-radius: 6px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); color: inherit; font: inherit; text-align: start; cursor: default; }',
    '.cal-tray-ev:hover { background: ' + HOVER + '; }',
    '.cal-tray-ev > small { font-family: var(--font-numerals); font-size: 11.5px; color: var(--color-muted-text); }',
    '.cal-tray-ev > span { font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }',
    '.cal-tray-none { margin: 0; color: var(--color-muted-text); }',
    // Compact: tighter rows in the calendar list and what is coming up.
    '.dk-win[data-density="compact"] .cal-row { min-block-size: 22px; padding-block: 1px; }',
    '.dk-win[data-density="compact"] .cal-up { padding-block: 2px; }',
    '.cal-banner button { margin: 0; border: 0; background: none; cursor: default; transition: background-color 0.15s; }',
    '.cal-banner-main { display: flex; align-items: center; gap: 10px; flex: 1; min-inline-size: 0; padding-block: 10px; padding-inline: 12px; text-align: start; }',
    '.cal-banner-main:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.cal-banner .dv-tile { inline-size: 36px; block-size: 36px; border-radius: 9px; }',
    '.cal-banner .dv-tile .dv-glyph { inline-size: 20px; block-size: 20px; }',
    '.cal-banner-text { display: grid; min-inline-size: 0; font-size: 12.5px; line-height: 1.35; }',
    '.cal-banner-text strong { display: flex; gap: 8px; font-size: 13px; }',
    '.cal-banner-text strong > span:first-child { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-banner-text strong > small { flex: none; margin-inline-start: auto; font-size: 11px; font-weight: 400; color: var(--color-muted-text); }',
    '.cal-banner-text > span { font-family: var(--font-numerals); color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cal-banner-acts { display: grid; grid-auto-rows: 1fr; flex: none; border-inline-start: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); }',
    '.cal-banner-acts > button { padding-inline: 14px; font-size: 12px; font-weight: 600; }',
    '.cal-banner-acts > button + button { border-block-start: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); }',
    '.cal-banner-acts > button:hover { background: ' + HOVER + '; }',
    // Smaller windows: the sidebar opens as a drawer, the search as a row under the toolbar.
    '@container scene (max-width: 44rem) {',
    '  .cal-side.dv-sidebar, .cal-dayinfo, .cal-search { display: none; }',
    '  .cal-find-key { display: inline-grid; }',
    '  .cal-findrow { display: flex; align-items: center; gap: 8px; padding-block: 8px 0; padding-inline: 12px; }',
    '  .cal-findrow .cal-search { display: flex; flex: 1 1 auto; min-inline-size: 0; }',
    '  .cal-findrow .cal-btn { flex: none; }',
    '  .cal-seg > button { padding-inline: 10px; }',
    '  .cal-results { inset-block-start: 96px; }',
    '}',
    // A phone's preview: one day at a time under the week's strip, dots in the month, sheets from the bottom.
    '@container scene (max-width: 34rem) {',
    '  .cal-tb { gap: 2px; }',
    '  .cal-seg > button { padding-inline: 7px; font-size: 11.5px; }',
    '  .cal-head { padding-block: 8px 6px; padding-inline: 12px; }',
    '  .cal-title { font-size: 18px; }',
    '  .cal-strip { flex: none; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); padding-block: 0 6px; padding-inline: 6px; }',
    '  .cal-st { display: grid; justify-items: center; gap: 2px; min-inline-size: 0; padding-block: 3px; border-radius: 10px; font-size: 10.5px; color: var(--color-muted-text); }',
    '  .cal-st b { display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: 50%; font-family: var(--font-numerals); font-size: 14px; font-weight: 500; color: var(--color-on-surface); transition: background-color 0.15s, color 0.15s; }',
    '  .cal-st[data-today="true"] b { color: var(--color-danger); font-weight: 700; }',
    '  .cal-st[aria-pressed="true"] b { color: var(--color-background); background: var(--color-on-surface); }',
    '  .cal-st[aria-pressed="true"][data-today="true"] b { background: var(--color-danger); }',
    '  .cal-wk-head { display: none; }',
    '  .cal-cols, .cal-cols[data-n="1"] { grid-template-columns: 44px minmax(0, 1fr); }',
    '  .cal-cols[data-n="7"] > .cal-col:not([data-sel="true"]), .cal-cols[data-n="7"] > .cal-ad-cell:not([data-sel="true"]) { display: none; }',
    '  .cal-ad:not([data-head="true"]) > span { visibility: visible; }',
    '  .cal-m-days > span { padding-inline: 2px; text-align: center; }',
    '  .cal-m-grid { flex: none; grid-auto-rows: minmax(50px, auto); }',
    '  .cal-mcell { align-items: center; gap: 3px; padding-inline: 2px; }',
    '  .cal-mdate { align-self: center; }',
    '  .cal-mdate > .cal-md-num { display: inline; }',
    '  .cal-mdate > .cal-md-full, .cal-mevs { display: none; }',
    '  .cal-mcell[data-sel="true"]:not([data-today="true"]) .cal-mdate { color: var(--color-background); background: var(--color-on-surface); }',
    '  .cal-mdots { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; max-inline-size: 100%; }',
    '  .cal-mdots > .cal-dot { inline-size: 5px; block-size: 5px; }',
    '  .cal-mlist { display: grid; gap: 2px; padding-block: 10px 16px; padding-inline: 12px; }',
    '  .cal-mlist h3 { margin-block: 0 4px; font-size: 13px; }',
    '  .cal-li { display: grid; grid-template-columns: auto auto minmax(0, 1fr); align-items: center; gap: 2px 8px; inline-size: 100%; padding-block: 7px; padding-inline: 8px; border-radius: 8px; text-align: start; }',
    '  .cal-li:hover { background: ' + HOVER + '; }',
    '  .cal-li > small { min-inline-size: 52px; font-family: var(--font-numerals); font-size: 11.5px; color: var(--color-muted-text); }',
    '  .cal-li > span:last-child { display: grid; min-inline-size: 0; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }',
    '  .cal-li > span:last-child > span { font-size: 11.5px; font-weight: 400; color: var(--color-muted-text); }',
    '  .cal-year { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 10px; padding-inline: 10px; }',
    '  .cal-ym-grid > span { inline-size: 18px; block-size: 17px; }',
    '  .cal-pop { inset-inline: 0 !important; inset-block: auto 0 !important; inline-size: auto; max-inline-size: none; max-block-size: 82%; border-radius: 14px 14px 0 0; animation-name: cal-up; }',
    '  .cal-more-pop { inset-inline: 8px !important; inline-size: auto; max-inline-size: none; }',
    '  .cal-results { inset-inline: 8px; inline-size: auto; max-inline-size: none; }',
    '  .cal-sheet { inset-block-start: 8px; max-block-size: calc(100% - 16px); }',
    '  .cal-banner { inset-inline: 8px; inline-size: auto; }',
    '  .dv-win11 .cal-banner { inset-block-end: 8px; }',
    '}',
    '@keyframes cal-up { from { transform: translateY(100%); } }'
  ].join('\n');

  /* ---------------------------------------------------------------- days and events */

  function dn(y, m, d) {
    return Math.round(Date.UTC(y, m, d) / 864e5);
  }
  function parts(n) {
    var t = new Date(n * 864e5);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), w: t.getUTCDay() };
  }
  function weekStart(n) {
    return n - parts(n).w;
  }
  function monthDays(y, m) {
    return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  }
  function firstOf(n) {
    var p = parts(n);
    return dn(p.y, p.m, 1);
  }
  function addMonths(n, k) {
    var p = parts(n);
    var m = p.m + k;
    var y = p.y + Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    return dn(y, m, Math.min(p.d, monthDays(y, m)));
  }
  // An event starts on day d (its own day, or a repeat of it).
  function startsOn(ev, d) {
    if (d < ev.day) return false;
    if (ev.rep === 0) return d === ev.day;
    if (ev.rep === 1) return true;
    if (ev.rep === 2) return (d - ev.day) % 7 === 0;
    var a = parts(ev.day);
    var b = parts(d);
    if (ev.rep === 3) return a.d === b.d;
    return a.d === b.d && a.m === b.m;
  }
  // How far into the event day d is (0 on its first day), or -1 when it is not on that day.
  function occurs(ev, d) {
    var span = ev.all ? ev.days : 1;
    for (var o = 0; o < span; o++) if (startsOn(ev, d - o)) return o;
    return -1;
  }
  function copyList(list) {
    return list.map(function (x) {
      var o = {};
      Object.keys(x).forEach(function (k) {
        o[k] = x[k];
      });
      return o;
    });
  }
  function findIn(s, id) {
    for (var i = 0; i < s.events.length; i++) if (s.events[i].id === id) return s.events[i];
    return null;
  }
  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }
  function norm(t) {
    return String(t).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '');
  }

  function start() {
    return {
      view: 1,
      cur: TODAY,
      mini: 0,
      events: SAMPLE.map(function (r, i) {
        return {
          id: i + 1,
          n: r[0],
          cal: r[1],
          day: TODAY + r[2],
          s: r[3] == null ? 540 : r[3],
          e: r[4] == null ? 600 : r[4],
          all: r[5] > 0,
          days: r[5] || 1,
          alert: r[6],
          rep: r[7],
          title: null,
          loc: null,
          notes: null
        };
      }),
      next: 100,
      cals: [],
      hidden: {},
      naming: null,
      sel: null,
      selDay: null,
      insp: null,
      inspDay: null,
      inspBad: null,
      more: null,
      side: true,
      drawer: false,
      q: '',
      results: false,
      find: false,
      dialog: null,
      draft: null,
      errors: {},
      impCal: 'trips',
      sample: null,
      history: [],
      lastEdit: null,
      toast: null,
      toastN: 0,
      say: null,
      banner: 0,
      bannerN: 0,
      top: Math.round(HOUR * 7.75),
      jump: null,
      focus: null,
      opener: null
    };
  }

  // What a pointer is doing between redraws (a drag, the first half of a double click).
  var drag = null;
  var lastTap = null;
  var lastSlot = null;
  var placed = {};
  // The preview's shadow root: it stays while the drawings in it are replaced, so a handler that runs after a redraw
  // (a menu's item, after the kit closed the menu) still finds the drawing on screen.
  var shadow = null;

  /* ---------------------------------------------------------------- the app */

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var M = T.menus;
    var rtl = ctx.lang === 'ar';
    var dayCache = {};
    var afters = [];
    var desk = null;
    var win = null;
    // The identity's desktop app shell (ctx.desk, add-ons batch 7, part B2): a Mac (today's look), Windows or the
    // neutral look. The scene's menus are dv-menu-2… on a Mac (after the system's and the app's), dv-menu-0… on
    // Windows (the window's own menu bar).
    var DK = ctx.desk;
    var PT = DK.parts;
    var mk = function (i) {
      return 'dv-menu-' + (DK.menuBase + i);
    };
    // The calendar list as the shell says (none: hidden until the list key shows it), then as the user leaves it.
    if (S.sideShell !== PT.sidebar) {
      S.sideShell = PT.sidebar;
      S.side = PT.sidebar !== 'none';
    }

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
    function btn(cls, k, text, on) {
      var b = key(el('button', cls, text), k);
      b.type = 'button';
      if (on) b.addEventListener('click', on);
      return b;
    }
    function glyph(name) {
      if (OWN[name]) {
        var span = el('span', 'dv-glyph');
        span.setAttribute('aria-hidden', 'true');
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        OWN[name].forEach(function (d) {
          var p = document.createElementNS(NS, 'path');
          p.setAttribute('d', d);
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', '1.8');
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
          svg.appendChild(p);
        });
        span.appendChild(svg);
        return span;
      }
      return H.devices ? H.devices.glyph(name) : el('span', 'dv-glyph');
    }
    function iconKey(cls, k, g, label, on) {
      var b = btn(cls, k, null, on);
      b.setAttribute('aria-label', label);
      b.title = label;
      b.appendChild(glyph(g));
      return b;
    }
    function dot(tone) {
      var d = el('span', 'cal-dot');
      d.setAttribute('data-tone', tone);
      d.setAttribute('aria-hidden', 'true');
      return d;
    }
    function after(fn) {
      afters.push(fn);
    }
    function rootNode() {
      var r = desk && desk.getRootNode ? desk.getRootNode() : null;
      if (r && r.host) shadow = r;
      return shadow || r || document;
    }
    function byKey(k) {
      return rootNode().querySelector('[data-k="' + k + '"]');
    }
    function sceneWidth() {
      var sc = rootNode().querySelector('.scene');
      return sc && sc.clientWidth ? sc.clientWidth : 1000;
    }
    // The container queries: 44rem (the drawer, the search row) and 34rem (a phone).
    function smallWindow() {
      return sceneWidth() <= 704;
    }
    function phone() {
      return sceneWidth() <= 544;
    }

    /* ---------- words and numbers ---------- */

    function num(x) {
      return ctx.num(x, { useGrouping: false });
    }
    function two(x) {
      return ctx.num(x, { minimumIntegerDigits: 2, useGrouping: false });
    }
    function clock(min) {
      if (min >= 1440) return T.midnight;
      var h = Math.floor(min / 60);
      return num(h % 12 || 12) + ':' + two(min % 60) + ' ' + (h < 12 ? T.am : T.pm);
    }
    function span(s, e) {
      if (e < 1440 && s >= 720 === e >= 720) {
        var h = Math.floor(s / 60);
        return fill(T.fmt.range, { a: num(h % 12 || 12) + ':' + two(s % 60), b: clock(e) });
      }
      return fill(T.fmt.range, { a: clock(s), b: clock(e) });
    }
    function hourLabel(h) {
      if (h === 12) return T.noon;
      return num(h % 12 || 12) + ' ' + (h < 12 ? T.am : T.pm);
    }
    // A day as the identity's locale writes it (its calendar and digits); one formatting per day and form a drawing.
    var DATE_FORMS = {
      long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
      short: { weekday: 'short', day: 'numeric', month: 'long' },
      opt: { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }
    };
    var dateMemo = {};
    function localDate(d) {
      var p = parts(d);
      return new Date(p.y, p.m, p.d);
    }
    function dateText(d, f) {
      var key = f + d;
      if (!dateMemo[key]) dateMemo[key] = ctx.date(localDate(d), DATE_FORMS[f]);
      return dateMemo[key];
    }
    function relDay(d) {
      if (d === TODAY) return T.ui.today;
      if (d === TODAY + 1) return T.ui.tomorrow;
      return dateText(d, 'short');
    }
    function alertText(i) {
      var a = T.alerts[i];
      return typeof a === 'string' ? a : fill(a[0], { n: num(a[1]) });
    }

    /* ---------- the calendars and the events as they stand ---------- */

    function cal(id) {
      if (TONE[id]) return { id: id, name: T.cals[id], tone: TONE[id], own: false };
      for (var i = 0; i < S.cals.length; i++)
        if (S.cals[i].id === id)
          return {
            id: id,
            name: (S.cals[i].key ? T.leave[S.cals[i].key] : S.cals[i].name.trim()) || T.ui.untitledCal,
            tone: S.cals[i].tone,
            own: true
          };
      return null;
    }
    function allCals() {
      // A team's leave (visit) shows its own calendars only.
      return (S.sample === 'leave' ? [] : CALS)
        .concat(
          S.cals.map(function (c) {
            return c.id;
          })
        )
        .map(cal);
    }
    function firstCal() {
      var list = allCals().filter(function (c) {
        return !S.hidden[c.id];
      });
      return list.length ? list[0].id : 'work';
    }
    function shown(ev) {
      return !S.hidden[ev.cal] && !!cal(ev.cal);
    }
    function find(id) {
      return findIn(S, id);
    }
    function rawTitle(ev) {
      return ev.title != null ? ev.title : ev.n >= 0 ? T.events[ev.n][0] : '';
    }
    function title(ev) {
      var t = rawTitle(ev);
      return t.trim() ? t : T.ui.newEvent;
    }
    function place(ev) {
      return ev.loc != null ? ev.loc : ev.n >= 0 ? T.events[ev.n][1] : '';
    }
    function notes(ev) {
      return ev.notes != null ? ev.notes : ev.n >= 0 ? T.events[ev.n][2] : '';
    }
    function on(d) {
      if (dayCache[d]) return dayCache[d];
      var list = [];
      S.events.forEach(function (ev) {
        if (!shown(ev)) return;
        var off = occurs(ev, d);
        if (off >= 0) list.push({ ev: ev, off: off, start: d - off });
      });
      list.sort(function (a, b) {
        if (a.ev.all !== b.ev.all) return a.ev.all ? -1 : 1;
        if (a.ev.all) return a.start - b.start || b.ev.days - a.ev.days || a.ev.id - b.ev.id;
        return a.ev.s - b.ev.s || b.ev.e - a.ev.e || a.ev.id - b.ev.id;
      });
      dayCache[d] = list;
      return list;
    }
    function visibleDays() {
      if (S.view === 0) return [S.cur];
      var out = [];
      var a;
      var n;
      if (S.view === 1) {
        a = weekStart(S.cur);
        n = 7;
      } else if (S.view === 2) {
        var f = firstOf(S.cur);
        var p = parts(f);
        a = f - p.w;
        n = Math.ceil((p.w + monthDays(p.y, p.m)) / 7) * 7;
      } else {
        a = dn(parts(S.cur).y, 0, 1);
        n = dn(parts(S.cur).y + 1, 0, 1) - a;
      }
      for (var i = 0; i < n; i++) out.push(a + i);
      return out;
    }
    function inView(d) {
      return visibleDays().indexOf(d) !== -1;
    }
    function keyFor(ev, d) {
      return (S.view === 2 ? 'mev-' : ev.all ? 'ad-' : 'ev-') + ev.id + '-' + d;
    }
    function nextOcc(ev) {
      if (ev.rep === 0) return ev.day;
      for (var d = Math.max(ev.day, TODAY); d < TODAY + 400; d++) if (startsOn(ev, d)) return d;
      return ev.day;
    }
    function upcoming() {
      var out = [];
      for (var d = TODAY; d < TODAY + 21 && out.length < 5; d++)
        on(d).forEach(function (o) {
          if (out.length >= 5) return;
          if (o.ev.all ? o.off === 0 || d === TODAY : d > TODAY || o.ev.e > NOW) out.push({ ev: o.ev, day: d });
        });
      return out;
    }
    function nextAlert() {
      var list = on(TODAY);
      for (var i = 0; i < list.length; i++)
        if (!list[i].ev.all && list[i].ev.s > NOW && list[i].ev.alert > 0) return { ev: list[i].ev, day: TODAY };
      return null;
    }
    function results() {
      var q = norm(S.q.trim());
      if (!q) return [];
      var out = [];
      S.events.forEach(function (ev) {
        if (!shown(ev)) return;
        if (norm([title(ev), place(ev), notes(ev)].join(' ')).indexOf(q) === -1) return;
        out.push({ ev: ev, day: nextOcc(ev) });
      });
      out.sort(function (a, b) {
        return a.day - b.day || (a.ev.all ? -1 : a.ev.s) - (b.ev.all ? -1 : b.ev.s);
      });
      return out.slice(0, 30);
    }

    /* ---------- changes ---------- */

    function remember(s, kind) {
      var h = s.history.slice(-29);
      h.push({ k: kind, ev: copyList(s.events), cals: copyList(s.cals) });
      s.history = h;
      s.lastEdit = null;
    }
    function toastIn(s, k, extra) {
      extra = extra || {};
      var id = s.toastN + 1;
      s.toast = { k: k, id: id, ev: extra.ev || null, c: extra.c || null, n: extra.n || 0, undo: !!extra.undo };
      s.toastN = id;
      ctx.later(6000, function (st) {
        if (st.toast && st.toast.id === id) st.toast = null;
      });
    }
    function setView(v) {
      ctx.set({ view: v, insp: null, more: null, results: false, mini: 0 });
    }
    function step(dir) {
      var c = S.cur;
      var next = S.view === 0 ? c + dir : S.view === 1 ? c + 7 * dir : addMonths(c, S.view === 2 ? dir : 12 * dir);
      ctx.set({ cur: next, mini: 0, insp: null, more: null });
    }
    function goToday() {
      ctx.set({ cur: TODAY, mini: 0, insp: null, more: null, jump: Math.round(HOUR * 7.75) });
    }
    function pick(d, extra) {
      var patch = { cur: d, mini: 0, insp: null, more: null };
      if (extra)
        Object.keys(extra).forEach(function (x) {
          patch[x] = extra[x];
        });
      ctx.set(patch);
    }
    function openInsp(id, d, k) {
      lastTap = null;
      ctx.set({
        sel: id,
        selDay: d,
        insp: id,
        inspDay: d,
        inspBad: null,
        opener: k,
        focus: 'insp-title',
        more: null,
        results: false,
        lastEdit: null
      });
    }
    function closeInsp() {
      ctx.set({ insp: null, inspBad: null, focus: S.opener, lastEdit: null });
    }
    function edit(id, patch, extra) {
      ctx.set(function (s) {
        var ev = findIn(s, id);
        if (!ev) return;
        if (s.lastEdit !== id) {
          remember(s, 'edit');
          s.lastEdit = id;
        }
        Object.keys(patch).forEach(function (k) {
          ev[k] = patch[k];
        });
        if (extra)
          Object.keys(extra).forEach(function (k) {
            s[k] = extra[k];
          });
      });
    }
    function moveEvent(id, occDay, nd, ns, ne, kind, focusKey) {
      var follow = !inView(nd);
      ctx.set(function (s) {
        var ev = findIn(s, id);
        if (!ev) return;
        remember(s, kind);
        ev.day += nd - occDay;
        ev.s = ns;
        ev.e = ne;
        s.sel = id;
        s.selDay = nd;
        s.insp = null;
        s.more = null;
        s.say = { id: id, d: nd };
        if (focusKey) s.focus = focusKey;
        if (follow) s.cur = nd;
      });
    }
    function nudge(ev, d, dd, dm, resize, prefix) {
      var dur = ev.e - ev.s;
      if (resize) {
        var ne = Math.max(ev.s + 15, Math.min(1440, ev.e + dm));
        if (ne !== ev.e) moveEvent(ev.id, d, d, ev.s, ne, 'resize', prefix + ev.id + '-' + d);
        return;
      }
      var ns = ev.all ? ev.s : Math.max(0, Math.min(1440 - dur, ev.s + dm));
      var nd = d + dd;
      if (ns !== ev.s || nd !== d) moveEvent(ev.id, d, nd, ns, ns + dur, 'move', prefix + ev.id + '-' + nd);
    }
    function removeEvent(id) {
      var ev = find(id);
      if (!ev) return;
      ctx.set(function (s) {
        remember(s, 'remove');
        s.events = s.events.filter(function (x) {
          return x.id !== id;
        });
        s.sel = null;
        s.insp = null;
        s.more = null;
        s.focus = 'pane';
        toastIn(s, 'removed', { ev: { n: ev.n, title: ev.title }, undo: true });
      });
    }
    function dupEvent(id) {
      var ev = find(id);
      if (!ev) return;
      var d = S.selDay != null && occurs(ev, S.selDay) >= 0 ? S.selDay : nextOcc(ev);
      ctx.set(function (s) {
        remember(s, 'dup');
        var copy = copyList([ev])[0];
        copy.id = s.next;
        s.next += 1;
        s.events = s.events.concat([copy]);
        s.sel = copy.id;
        s.selDay = d;
        s.insp = null;
        s.more = null;
        s.focus = keyFor(copy, d);
        toastIn(s, 'dup', { ev: { n: ev.n, title: ev.title }, undo: true });
      });
    }
    function undo() {
      if (!S.history.length) return;
      ctx.set(function (s) {
        var h = s.history[s.history.length - 1];
        s.history = s.history.slice(0, -1);
        s.events = h.ev;
        s.cals = h.cals;
        s.lastEdit = null;
        s.insp = null;
        s.inspBad = null;
        if (s.sel != null && !findIn(s, s.sel)) s.sel = null;
        if (s.naming && !cal(s.naming)) s.naming = null;
        toastIn(s, 'undone');
      });
    }
    function createAt(d, s0, prefix) {
      var id = S.next;
      var c = firstCal();
      ctx.set(function (s) {
        remember(s, 'add');
        s.events = s.events.concat([
          {
            id: id,
            n: -1,
            cal: c,
            day: d,
            s: s0,
            e: Math.min(1440, s0 + 60),
            all: false,
            days: 1,
            alert: 3,
            rep: 0,
            title: '',
            loc: null,
            notes: null
          }
        ]);
        s.hidden[c] = false;
        s.next = id + 1;
        s.sel = id;
        s.selDay = d;
        s.insp = id;
        s.inspDay = d;
        s.inspBad = null;
        s.opener = prefix + id + '-' + d;
        s.focus = 'insp-title';
        s.lastEdit = id;
        s.more = null;
      });
    }
    function toggleCal(id) {
      ctx.set(function (s) {
        s.hidden[id] = !s.hidden[id];
        var ev = s.sel != null ? findIn(s, s.sel) : null;
        if (ev && s.hidden[ev.cal]) {
          s.sel = null;
          s.insp = null;
        }
      });
    }
    function newCalendar() {
      var id = 'u' + S.next;
      var drawer = smallWindow();
      ctx.set(function (s) {
        remember(s, 'cal');
        s.cals = s.cals.concat([{ id: id, name: '', tone: NEW_TONES[s.cals.length % NEW_TONES.length] }]);
        s.next += 1;
        s.naming = id;
        s.side = true;
        if (drawer) s.drawer = true;
        s.focus = (drawer ? 'dr-' : '') + 'cname-' + id;
        s.insp = null;
        s.more = null;
      });
    }
    function openDialog(kind, opener) {
      var patch = { dialog: kind, opener: opener, errors: {}, insp: null, more: null, results: false, drawer: false };
      if (kind === 'new') {
        var st = S.cur === TODAY ? 600 : 540;
        patch.draft = {
          title: '',
          loc: '',
          cal: firstCal(),
          all: false,
          day: S.cur,
          s: st,
          e: st + 60,
          alert: 3,
          rep: 0
        };
        patch.focus = 'nd-title';
      } else patch.focus = kind === 'import' ? 'im-cal' : 'keys-ok';
      ctx.set(patch);
    }
    function closeDialog() {
      ctx.set({ dialog: null, errors: {}, focus: S.opener });
    }
    function addFromDraft() {
      var D = S.draft;
      var errs = {};
      if (!D.title.trim()) errs.title = true;
      if (!D.all && D.e <= D.s) errs.time = true;
      if (errs.title || errs.time) {
        ctx.set({ errors: errs, focus: errs.title ? 'nd-title' : 'nd-e' });
        return;
      }
      var id = S.next;
      ctx.set(function (s) {
        remember(s, 'add');
        s.events = s.events.concat([
          {
            id: id,
            n: -1,
            cal: D.cal,
            day: D.day,
            s: D.all ? 540 : D.s,
            e: D.all ? 600 : D.e,
            all: D.all,
            days: 1,
            alert: D.alert,
            rep: D.rep,
            title: D.title.trim(),
            loc: D.loc.trim() ? D.loc.trim() : null,
            notes: null
          }
        ]);
        s.next = id + 1;
        s.dialog = null;
        s.errors = {};
        s.hidden[D.cal] = false;
        s.cur = D.day;
        s.mini = 0;
        s.sel = id;
        s.selDay = D.day;
        if (s.view === 3) s.view = 1;
        if (!D.all) s.jump = Math.max(0, Math.round((D.s / 60 - 1) * HOUR));
        s.focus = s.opener;
        toastIn(s, 'added', { ev: { n: -1, title: D.title.trim() }, undo: true });
      });
    }
    function doImport() {
      var c = cal(S.impCal) ? S.impCal : 'trips';
      ctx.set(function (s) {
        remember(s, 'import');
        var add = IMPORT.map(function (r) {
          var ev = {
            id: s.next,
            n: r[0],
            cal: c,
            day: TODAY + r[1],
            s: r[2] == null ? 540 : r[2],
            e: r[3] == null ? 600 : r[3],
            all: r[4] > 0,
            days: r[4] || 1,
            alert: 3,
            rep: 0,
            title: null,
            loc: null,
            notes: null
          };
          s.next += 1;
          return ev;
        });
        s.events = s.events.concat(add);
        s.hidden[c] = false;
        s.dialog = null;
        s.cur = TODAY + 18;
        s.mini = 0;
        s.focus = s.opener;
        toastIn(s, 'imported', { n: add.length, c: c, undo: true });
      });
    }
    // Shows an event: its day in the view, selected and focused (a search result, the list of what is coming).
    function reveal(ev, d, extra) {
      var v = S.view === 3 ? 1 : S.view;
      var patch = {
        view: v,
        cur: d,
        mini: 0,
        sel: ev.id,
        selDay: d,
        insp: null,
        more: null,
        results: false,
        drawer: false,
        focus: (v === 2 ? 'mev-' : ev.all ? 'ad-' : 'ev-') + ev.id + '-' + d
      };
      if (!ev.all) patch.jump = Math.max(0, Math.round((ev.s / 60 - 1) * HOUR));
      if (extra)
        Object.keys(extra).forEach(function (x) {
          patch[x] = extra[x];
        });
      ctx.set(patch);
    }
    function findNow() {
      if (smallWindow()) ctx.set({ find: true, focus: 'cal-q2', insp: null, more: null });
      else {
        var f = byKey('cal-q');
        if (f) f.focus();
      }
    }
    function toggleSide() {
      var side = rootNode().querySelector('.cal-side');
      var vis = !!side && side.offsetWidth > 0;
      if (vis || (!side && !smallWindow())) ctx.set({ side: !S.side, drawer: false });
      else ctx.set({ drawer: !S.drawer, focus: S.drawer ? 'cal-side-key' : 'dr-close' });
    }
    function bannerLater(ms) {
      var n = S.bannerN + 1;
      ctx.keep({ banner: 1, bannerN: n });
      ctx.later(ms, function (s) {
        if (s.banner === 1 && s.bannerN === n) s.banner = 2;
      });
      ctx.later(ms + 9000, function (s) {
        if (s.banner === 2 && s.bannerN === n) s.banner = 3;
      });
    }
    // Esc closes what is on top: a sheet, the event's popover, the «more» list, the results, the drawer, the search
    // row; then it lets go of the selected event.
    function closeTop() {
      if (S.dialog) closeDialog();
      else if (S.insp != null) closeInsp();
      else if (S.more != null) ctx.set({ more: null, focus: 'more-' + S.more });
      else if (S.results && S.q) ctx.set({ results: false });
      else if (S.drawer) ctx.set({ drawer: false, focus: 'cal-side-key' });
      else if (S.find) ctx.set({ find: false, q: '', results: false, focus: 'cal-find' });
      else if (S.sel != null) ctx.set({ sel: null });
      else return false;
      return true;
    }
    // Tab stays inside an open sheet, popover or drawer.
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
    // A popover stands next to the element that opened it (the side with room), inside the window.
    function placeBy(pop, anchorKey) {
      var was = placed[anchorKey];
      if (was) {
        pop.style.insetInlineStart = was[0] + 'px';
        pop.style.insetBlockStart = was[1] + 'px';
      }
      after(function () {
        if (!pop.isConnected || !win) return;
        var a = byKey(anchorKey);
        if (!a) return;
        var W = win.getBoundingClientRect();
        var A = a.getBoundingClientRect();
        var P = pop.getBoundingClientRect();
        var from = rtl ? W.right - A.right : A.left - W.left;
        var to = rtl ? W.right - A.left : A.right - W.left;
        var x = to + 8;
        if (x + P.width > W.width - 8) x = from - P.width - 8;
        x = Math.max(8, Math.min(x, W.width - P.width - 8));
        var y = Math.max(58, Math.min(A.top - W.top - 12, W.height - P.height - 8));
        placed[anchorKey] = [Math.round(x), Math.round(y)];
        pop.style.insetInlineStart = Math.round(x) + 'px';
        pop.style.insetBlockStart = Math.round(y) + 'px';
      });
    }

    /* ---------- pointer: dragging an event, double clicks ---------- */

    function grab(e, ev, d, mode, node) {
      if (e.button !== 0 || !ctx.live) return;
      var r = node.getRootNode();
      var cols = Array.prototype.map
        .call(r.querySelectorAll('.cal-col'), function (c) {
          return { day: Number(c.getAttribute('data-day')), r: c.getBoundingClientRect() };
        })
        .filter(function (c) {
          return c.r.width > 0;
        });
      drag = {
        id: ev.id,
        all: ev.all,
        mode: mode,
        k: node.getAttribute('data-k'),
        root: r,
        x: e.clientX,
        y: e.clientY,
        s: ev.s,
        e: ev.e,
        day: d,
        ns: ev.s,
        ne: ev.e,
        nd: d,
        moved: false,
        cols: cols
      };
      node.focus({ preventScroll: true });
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    }
    function unlisten() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    }
    function onMove(e) {
      var g = drag;
      if (!g) return;
      if (!g.moved && Math.abs(e.clientX - g.x) < 4 && Math.abs(e.clientY - g.y) < 4) return;
      g.moved = true;
      var step15 = Math.round(((e.clientY - g.y) / HOUR) * 4) * 15;
      if (g.mode === 'move') {
        var dur = g.e - g.s;
        g.ns = Math.max(0, Math.min(1440 - dur, g.s + step15));
        g.ne = g.ns + dur;
        var best = null;
        g.cols.forEach(function (c) {
          var dist = e.clientX < c.r.left ? c.r.left - e.clientX : e.clientX > c.r.right ? e.clientX - c.r.right : 0;
          if (!best || dist < best.dist) best = { day: c.day, dist: dist };
        });
        if (best) g.nd = best.day;
      } else g.ne = Math.max(g.s + 15, Math.min(1440, g.e + step15));
      var node = g.root.querySelector('[data-k="' + g.k + '"]');
      if (!node) return;
      node.classList.add('is-drag');
      node.style.insetBlockStart = (g.ns / 60) * HOUR + 'px';
      node.style.blockSize = Math.max(16, ((g.ne - g.ns) / 60) * HOUR - 2) + 'px';
      node.style.insetInlineStart = '1px';
      node.style.inlineSize = 'calc(100% - 4px)';
      var target = g.root.querySelector('.cal-col[data-day="' + g.nd + '"]');
      if (target && node.parentNode !== target) target.appendChild(node);
      var meta = node.querySelector('.cal-ev-m');
      if (meta) meta.textContent = g.ne - g.ns <= 30 ? clock(g.ns) : span(g.ns, g.ne);
    }
    function onUp() {
      var g = drag;
      drag = null;
      unlisten();
      if (!g) return;
      if (!g.moved) {
        var ev = find(g.id);
        if (ev) tap(ev, g.day, g.k);
        return;
      }
      if (g.ns === g.s && g.ne === g.e && g.nd === g.day) {
        ctx.set({ sel: g.id, selDay: g.day });
        return;
      }
      moveEvent(g.id, g.day, g.nd, g.ns, g.ne, g.mode === 'move' ? 'move' : 'resize', 'ev-' + g.id + '-' + g.nd);
    }
    function onCancel() {
      drag = null;
      unlisten();
      ctx.set({});
    }
    // One click selects an event; a second one soon after on the same event opens it (the drawing in between is
    // new, so the browser's own double click cannot be trusted).
    function tap(ev, d, k) {
      var t = Date.now();
      if (lastTap && lastTap.id === ev.id && t - lastTap.t < 450) {
        openInsp(ev.id, d, k);
        return;
      }
      lastTap = { id: ev.id, t: t };
      if (S.sel !== ev.id || S.selDay !== d || (S.insp != null && S.insp !== ev.id) || S.more != null)
        ctx.set({ sel: ev.id, selDay: d, insp: S.insp === ev.id ? ev.id : null, more: null, results: false });
    }
    // A double click on an empty part of a day makes an event there.
    function slotDown(e, d, minutes, prefix) {
      if (e.button !== 0 || !ctx.live) return;
      var t = Date.now();
      var again = lastSlot && lastSlot.d === d && Math.abs(lastSlot.y - e.clientY) < 8 && t - lastSlot.t < 450;
      lastSlot = again ? null : { d: d, y: e.clientY, t: t };
      if (again) {
        e.preventDefault();
        createAt(d, minutes, prefix);
      }
    }
    function evKeys(e, ev, d, prefix, k) {
      var kk = e.key;
      if (kk === 'Enter') {
        e.preventDefault();
        openInsp(ev.id, d, k);
      } else if (kk === ' ') {
        e.preventDefault();
        if (S.sel !== ev.id) ctx.set({ sel: ev.id, selDay: d });
      } else if (kk === 'ArrowUp' || kk === 'ArrowDown') {
        if (prefix === 'ad-') return;
        e.preventDefault();
        var up = kk === 'ArrowUp';
        if (prefix === 'mev-') nudge(ev, d, up ? -7 : 7, 0, false, prefix);
        else nudge(ev, d, 0, up ? -15 : 15, e.shiftKey, prefix);
      } else if (kk === 'ArrowLeft' || kk === 'ArrowRight') {
        e.preventDefault();
        nudge(ev, d, (kk === 'ArrowRight') !== rtl ? 1 : -1, 0, false, prefix);
      } else if (kk === 'Delete' || kk === 'Backspace') {
        e.preventDefault();
        removeEvent(ev.id);
      }
    }
    function evLabel(ev, d) {
      var c = cal(ev.cal);
      return [title(ev), dateText(d, 'long'), ev.all ? T.f.allDay : span(ev.s, ev.e), place(ev), c ? c.name : '']
        .filter(Boolean)
        .join(T.sep);
    }

    /* ---------- the toolbar ---------- */

    function searchField(k, cls) {
      var box = el('label', cls);
      box.setAttribute('data-pop', 'search');
      box.appendChild(glyph('search'));
      var input = key(el('input'), k);
      input.type = 'search';
      input.value = S.q;
      input.placeholder = T.ui.search;
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.setAttribute('aria-label', T.ui.searchLabel);
      input.setAttribute('aria-controls', 'cal-res');
      input.setAttribute('aria-expanded', String(!!(S.results && S.q.trim())));
      input.addEventListener('input', function () {
        ctx.set({ q: input.value, results: true, insp: null, more: null });
      });
      input.addEventListener('focus', function () {
        if (S.q.trim() && !S.results) ctx.set({ results: true });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          var first = byKey('res-0');
          if (first) {
            e.preventDefault();
            first.focus();
          }
        } else if (e.key === 'Enter') {
          var r = results();
          if (r.length) {
            e.preventDefault();
            reveal(r[0].ev, r[0].day);
          }
        } else if (e.key === 'Escape') {
          if (S.results && S.q) {
            e.preventDefault();
            ctx.set({ results: false });
          } else if (S.q) {
            e.preventDefault();
            ctx.set({ q: '' });
          }
        }
      });
      box.appendChild(input);
      if (S.q)
        box.appendChild(
          iconKey('cal-x', k + '-x', 'close', T.ui.clear, function (e) {
            e.preventDefault();
            ctx.set({ q: '', results: false, focus: k });
          })
        );
      return box;
    }
    function toolbar() {
      var tb = el('div', 'cal-tb');
      var sideKey = iconKey('cal-key', 'cal-side-key', 'sidebar', T.ui.sidebar, toggleSide);
      sideKey.setAttribute('aria-expanded', String(S.side || S.drawer));
      after(function () {
        var side = rootNode().querySelector('.cal-side');
        sideKey.setAttribute('aria-expanded', String((!!side && side.offsetWidth > 0) || S.drawer));
      });
      tb.appendChild(sideKey);
      tb.appendChild(
        iconKey('cal-key', 'cal-add', 'plus', T.ui.add, function () {
          openDialog('new', 'cal-add');
        })
      );
      tb.appendChild(el('span', 'cal-gap'));
      var seg = el('div', 'cal-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', T.ui.views);
      T.views.forEach(function (v, i) {
        var b = btn(null, 'view-' + i, v, function () {
          setView(i);
        });
        b.setAttribute('aria-pressed', String(S.view === i));
        seg.appendChild(b);
      });
      tb.appendChild(seg);
      tb.appendChild(el('span', 'cal-gap'));
      tb.appendChild(searchField('cal-q', 'cal-search'));
      var findKey = iconKey('cal-key cal-find-key', 'cal-find', 'search', T.ui.search, function () {
        if (S.find) ctx.set({ find: false, q: '', results: false });
        else ctx.set({ find: true, focus: 'cal-q2', insp: null, more: null });
      });
      findKey.setAttribute('aria-expanded', String(S.find));
      tb.appendChild(findKey);
      return tb;
    }

    /* ---------- the sidebar ---------- */

    function tickBox(c, isOn) {
      var b = el('span', 'cal-box');
      b.setAttribute('data-tone', c.tone);
      b.setAttribute('data-on', String(isOn));
      b.setAttribute('aria-hidden', 'true');
      b.appendChild(glyph('tick'));
      return b;
    }
    function sideContent(p) {
      var top = el('div', 'cal-side-top');
      top.appendChild(el('h3', 'cal-gh', T.ui.myCals));
      var ul = el('ul', 'cal-cals');
      allCals().forEach(function (c) {
        var li = el('li');
        var showing = !S.hidden[c.id];
        if (S.naming === c.id) {
          var row = el('div', 'cal-row');
          row.appendChild(tickBox(c, showing));
          var raw = '';
          S.cals.forEach(function (x) {
            if (x.id === c.id) raw = x.name;
          });
          var input = key(el('input', 'cal-name'), p + 'cname-' + c.id);
          input.type = 'text';
          input.value = raw;
          input.placeholder = T.ui.untitledCal;
          input.setAttribute('aria-label', T.ui.calName);
          input.addEventListener('input', function () {
            var v = input.value;
            ctx.keep(function (s) {
              s.cals.forEach(function (x) {
                if (x.id === c.id) x.name = v;
              });
            });
          });
          input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === 'Escape') {
              e.preventDefault();
              ctx.set({ naming: null, focus: p + 'cal-' + c.id });
            }
          });
          input.addEventListener('blur', function () {
            if (input.isConnected && S.naming === c.id) ctx.keep({ naming: null });
          });
          row.appendChild(input);
          li.appendChild(row);
        } else {
          var r = btn('cal-row', p + 'cal-' + c.id, null, function () {
            toggleCal(c.id);
          });
          r.setAttribute('role', 'checkbox');
          r.setAttribute('aria-checked', String(showing));
          r.appendChild(tickBox(c, showing));
          r.appendChild(el('span', null, c.name));
          li.appendChild(r);
        }
        ul.appendChild(li);
      });
      top.appendChild(ul);
      top.appendChild(el('h3', 'cal-gh', T.ui.upcoming));
      var list = upcoming();
      if (!list.length) top.appendChild(el('p', 'cal-none', T.ui.noUpcoming));
      var ups = el('ul', 'cal-ups');
      list.forEach(function (u, i) {
        var li = el('li');
        var b = btn('cal-up', p + 'up-' + i, null, function () {
          reveal(u.ev, u.day);
        });
        b.setAttribute('aria-pressed', String(S.sel === u.ev.id));
        var t = el('span', 'cal-up-t');
        t.appendChild(dot(cal(u.ev.cal).tone));
        t.appendChild(el('span', null, title(u.ev)));
        b.appendChild(t);
        b.appendChild(
          el('span', 'cal-up-w', fill(T.fmt.when, { d: relDay(u.day), t: u.ev.all ? T.f.allDay : clock(u.ev.s) }))
        );
        li.appendChild(b);
        ups.appendChild(li);
      });
      top.appendChild(ups);
      return [top, miniMonth(p)];
    }
    function miniMonth(p) {
      var base = addMonths(firstOf(S.cur), S.mini);
      var bp = parts(base);
      var box = el('div', 'cal-mini');
      var head = el('div', 'cal-mini-head');
      var name = fill(T.fmt.month, { m: T.months[bp.m], y: num(bp.y) });
      head.appendChild(el('strong', null, name));
      head.appendChild(
        iconKey('cal-arrow', p + 'mini-prev', 'back', T.ui.prev[2], function () {
          ctx.set({ mini: S.mini - 1 });
        })
      );
      head.appendChild(
        iconKey('cal-arrow', p + 'mini-next', 'forward', T.ui.next[2], function () {
          ctx.set({ mini: S.mini + 1 });
        })
      );
      box.appendChild(head);
      var grid = el('div', 'cal-mini-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', name);
      T.letters.forEach(function (l) {
        var s = el('span', null, l);
        s.setAttribute('aria-hidden', 'true');
        grid.appendChild(s);
      });
      var first = base - bp.w;
      var ws = weekStart(S.cur);
      var stop = S.cur >= first && S.cur < first + 42 ? S.cur : base;
      for (var i = 0; i < 42; i++) grid.appendChild(miniDay(first + i, bp.m, ws, stop, p, first));
      box.appendChild(grid);
      return box;
    }
    function miniDay(d, m, ws, stop, p, first) {
      var q = parts(d);
      var b = btn(null, p + 'mini-' + d, num(q.d), function () {
        pick(d, p ? { drawer: false } : null);
      });
      b.setAttribute('aria-label', dateText(d, 'long'));
      b.setAttribute('aria-pressed', String(d === S.cur));
      b.tabIndex = d === stop ? 0 : -1;
      if (q.m !== m) b.setAttribute('data-out', 'true');
      if (d === TODAY) b.setAttribute('data-today', 'true');
      if (S.view === 1 && d >= ws && d < ws + 7) b.setAttribute('data-week', 'true');
      if (on(d).length) b.setAttribute('data-busy', 'true');
      // The arrow keys move between the days (a roving tab stop); past the edges the month turns.
      b.addEventListener('keydown', function (e) {
        var moves = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 };
        if (!Object.prototype.hasOwnProperty.call(moves, e.key)) return;
        e.preventDefault();
        var to = d + moves[e.key];
        var n = byKey(p + 'mini-' + to);
        if (n && to >= first && to < first + 42) {
          b.tabIndex = -1;
          n.tabIndex = 0;
          n.focus();
        } else ctx.set({ mini: S.mini + (to < d ? -1 : 1), focus: p + 'mini-' + to });
      });
      return b;
    }

    /* ---------- the header ---------- */

    function header() {
      var head = el('div', 'cal-head');
      var h = el('h2', 'cal-title');
      var p = parts(S.cur);
      if (S.view === 0) {
        // The day in the identity's calendar: day and month in bold, then the year; both calendars («Hijri الموافق
        // Gregorian») stay whole in bold, each with its own year.
        var dm = ctx.date(localDate(S.cur), { day: 'numeric', month: 'long' });
        if (ctx.dates(localDate(S.cur), { day: 'numeric' }).length === 1) {
          h.appendChild(el('strong', null, dm));
          h.appendChild(document.createTextNode(' ' + ctx.date(localDate(S.cur), { year: 'numeric' })));
        } else
          h.appendChild(
            el('strong', null, ctx.date(localDate(S.cur), { day: 'numeric', month: 'long', year: 'numeric' }))
          );
        h.appendChild(el('small', null, T.days[p.w]));
      } else if (S.view === 3) h.appendChild(el('strong', null, num(p.y)));
      else {
        h.appendChild(el('strong', null, T.months[p.m]));
        h.appendChild(document.createTextNode(' ' + num(p.y)));
      }
      head.appendChild(h);
      var nav = el('div', 'cal-nav');
      nav.appendChild(
        iconKey('cal-arrow', 'cal-prev', 'back', T.ui.prev[S.view], function () {
          step(-1);
        })
      );
      var today = key(ctx.button(T.ui.today), 'cal-today');
      today.addEventListener('click', goToday);
      nav.appendChild(today);
      nav.appendChild(
        iconKey('cal-arrow', 'cal-next', 'forward', T.ui.next[S.view], function () {
          step(1);
        })
      );
      head.appendChild(nav);
      return head;
    }

    /* ---------- week and day ---------- */

    function layout(items) {
      var sorted = items.slice().sort(function (a, b) {
        return a.ev.s - b.ev.s || b.ev.e - a.ev.e || a.ev.id - b.ev.id;
      });
      var out = [];
      var cluster = [];
      var cols = [];
      var end = -1;
      function flush() {
        var n = cols.length;
        cluster.forEach(function (c) {
          c.n = n;
        });
        cluster = [];
        cols = [];
      }
      sorted.forEach(function (o) {
        var s = o.ev.s;
        var e = Math.max(o.ev.e, o.ev.s + 20);
        if (s >= end) {
          flush();
          end = -1;
        }
        var c = 0;
        while (c < cols.length && cols[c] > s) c++;
        cols[c] = e;
        var item = { o: o, col: c, n: 1 };
        cluster.push(item);
        out.push(item);
        end = Math.max(end, e);
      });
      flush();
      return out;
    }
    function block(L, d) {
      var ev = L.o.ev;
      var c = cal(ev.cal);
      var k = 'ev-' + ev.id + '-' + d;
      var b = btn('cal-ev', k);
      var len = ev.e - ev.s;
      b.setAttribute('data-tone', c.tone);
      b.setAttribute('data-ev', String(ev.id));
      b.setAttribute('aria-pressed', String(S.sel === ev.id && (S.selDay == null || S.selDay === d)));
      b.setAttribute('aria-label', evLabel(ev, d));
      b.title = T.ui.hint;
      b.style.insetBlockStart = (ev.s / 60) * HOUR + 'px';
      b.style.blockSize = Math.max(16, (len / 60) * HOUR - 2) + 'px';
      b.style.insetInlineStart = 'calc(' + (L.col / L.n) * 100 + '% + 1px)';
      b.style.inlineSize = 'calc(' + 100 / L.n + '% - 4px)';
      if (len <= 30) b.setAttribute('data-short', 'true');
      if (d < TODAY || (d === TODAY && ev.e <= NOW)) b.setAttribute('data-past', 'true');
      var t = el('span', 'cal-ev-t', title(ev));
      t.setAttribute('aria-hidden', 'true');
      b.appendChild(t);
      var m = el('span', 'cal-ev-m', len <= 30 ? clock(ev.s) : span(ev.s, ev.e));
      m.setAttribute('aria-hidden', 'true');
      b.appendChild(m);
      if (len >= 90 && place(ev)) {
        var pl = el('span', 'cal-ev-m', place(ev));
        pl.setAttribute('aria-hidden', 'true');
        b.appendChild(pl);
      }
      var grip = el('span', 'cal-ev-grip');
      grip.setAttribute('aria-hidden', 'true');
      b.appendChild(grip);
      b.addEventListener('pointerdown', function (e) {
        grab(e, ev, d, e.target.closest('.cal-ev-grip') ? 'resize' : 'move', b);
      });
      b.addEventListener('click', function (e) {
        if (e.detail === 0) openInsp(ev.id, d, k);
      });
      b.addEventListener('keydown', function (e) {
        evKeys(e, ev, d, 'ev-', k);
      });
      return b;
    }
    function column(d) {
      var col = el('div', 'cal-col');
      var p = parts(d);
      col.setAttribute('data-day', String(d));
      col.setAttribute('role', 'group');
      col.setAttribute('aria-label', dateText(d, 'long'));
      if (p.w === 5 || p.w === 6) col.setAttribute('data-wkend', 'true');
      if (d === S.cur) col.setAttribute('data-sel', 'true');
      layout(
        on(d).filter(function (o) {
          return !o.ev.all;
        })
      ).forEach(function (L) {
        col.appendChild(block(L, d));
      });
      if (d === TODAY) {
        var line = el('span', 'cal-now');
        line.setAttribute('aria-hidden', 'true');
        line.style.insetBlockStart = (NOW / 60) * HOUR + 'px';
        col.appendChild(line);
      }
      col.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.cal-ev')) return;
        var r = col.getBoundingClientRect();
        var min = Math.max(0, Math.min(1439, ((e.clientY - r.top) / HOUR) * 60));
        slotDown(e, d, Math.min(1380, Math.floor(min / 30) * 30), 'ev-');
      });
      col.addEventListener('click', function (e) {
        if (e.target.closest('.cal-ev')) return;
        if (S.sel != null || S.insp != null) ctx.set({ sel: null, insp: null });
      });
      return col;
    }
    function allDayRow(days) {
      var row = el('div', 'cal-cols cal-allday');
      row.setAttribute('data-n', String(days.length));
      row.appendChild(el('span', 'cal-ad-label', T.ui.allDay));
      var occ = [];
      var seen = {};
      days.forEach(function (d) {
        on(d).forEach(function (o) {
          if (!o.ev.all || seen[o.ev.id + ':' + o.start]) return;
          seen[o.ev.id + ':' + o.start] = true;
          occ.push({ ev: o.ev, start: o.start, end: o.start + o.ev.days - 1 });
        });
      });
      occ.sort(function (a, b) {
        return a.start - b.start || b.end - b.start - (a.end - a.start) || a.ev.id - b.ev.id;
      });
      var slots = [];
      occ.forEach(function (o) {
        var i = 0;
        while (i < slots.length && slots[i] >= o.start) i++;
        slots[i] = o.end;
        o.slot = i;
      });
      days.forEach(function (d, i) {
        var cell = el('div', 'cal-ad-cell');
        cell.setAttribute('data-day', String(d));
        if (d === S.cur) cell.setAttribute('data-sel', 'true');
        occ.forEach(function (o) {
          if (d < o.start || d > o.end) return;
          var k = 'ad-' + o.ev.id + '-' + d;
          var b = btn('cal-ad', k);
          b.setAttribute('data-tone', cal(o.ev.cal).tone);
          b.setAttribute('data-ev', String(o.ev.id));
          b.setAttribute('aria-pressed', String(S.sel === o.ev.id));
          b.setAttribute('aria-label', evLabel(o.ev, d));
          b.style.gridRow = String(o.slot + 1);
          if (d > o.start) b.setAttribute('data-cont-start', 'true');
          if (d < o.end) b.setAttribute('data-cont-end', 'true');
          if (d === o.start || i === 0) b.setAttribute('data-head', 'true');
          b.appendChild(el('span', null, title(o.ev)));
          b.addEventListener('click', function (e) {
            if (e.detail === 0) openInsp(o.ev.id, d, k);
            else tap(o.ev, d, k);
          });
          b.addEventListener('keydown', function (e) {
            evKeys(e, o.ev, d, 'ad-', k);
          });
          cell.appendChild(b);
        });
        row.appendChild(cell);
      });
      return row;
    }
    function strip(days) {
      var s = el('div', 'cal-strip');
      s.setAttribute('role', 'group');
      s.setAttribute('aria-label', T.ui.week);
      days.forEach(function (d) {
        var p = parts(d);
        var b = btn('cal-st', 'st-' + d, null, function () {
          pick(d);
        });
        b.setAttribute('aria-pressed', String(d === S.cur));
        b.setAttribute('aria-label', dateText(d, 'long'));
        if (d === TODAY) b.setAttribute('data-today', 'true');
        b.appendChild(el('span', null, T.letters[p.w]));
        b.appendChild(el('b', null, num(p.d)));
        s.appendChild(b);
      });
      return s;
    }
    function timeGrid(days) {
      var n = days.length;
      var wrap = el('div', 'cal-week');
      if (n === 7) {
        wrap.appendChild(strip(days));
        var head = el('div', 'cal-cols cal-wk-head');
        head.setAttribute('data-n', '7');
        head.appendChild(el('span'));
        days.forEach(function (d) {
          var p = parts(d);
          var cell = el('div', 'cal-wh');
          if (d === TODAY) cell.setAttribute('data-today', 'true');
          var b = btn(null, 'wh-' + d, null, function () {
            ctx.set({ view: 0, cur: d, mini: 0, insp: null, more: null });
          });
          b.setAttribute('aria-label', dateText(d, 'long'));
          b.appendChild(el('span', null, T.daysShort[p.w]));
          b.appendChild(el('b', null, num(p.d)));
          cell.appendChild(b);
          head.appendChild(cell);
        });
        wrap.appendChild(head);
      }
      wrap.appendChild(allDayRow(days));
      var sc = key(el('div', 'cal-scroll'), 'pane');
      sc.setAttribute('data-scroll', 'grid');
      sc.setAttribute('role', 'region');
      sc.setAttribute('aria-label', T.ui.events);
      sc.tabIndex = 0;
      var grid = el('div', 'cal-cols cal-grid');
      grid.setAttribute('data-n', String(n));
      var hours = el('div', 'cal-hours');
      hours.setAttribute('aria-hidden', 'true');
      var nowShown = days.indexOf(TODAY) !== -1;
      for (var h = 1; h < 24; h++) {
        if (nowShown && Math.abs(h * 60 - NOW) < 12) continue;
        var lab = el('span', null, hourLabel(h));
        lab.style.insetBlockStart = h * HOUR + 'px';
        hours.appendChild(lab);
      }
      if (nowShown) {
        var nt = el('span', 'cal-now-t', num(Math.floor(NOW / 60) % 12 || 12) + ':' + two(NOW % 60));
        nt.style.insetBlockStart = (NOW / 60) * HOUR + 'px';
        hours.appendChild(nt);
      }
      grid.appendChild(hours);
      days.forEach(function (d) {
        grid.appendChild(column(d));
      });
      sc.appendChild(grid);
      sc.addEventListener('scroll', function () {
        ctx.keep({ top: sc.scrollTop });
      });
      // A quiet redraw keeps the scroll itself (data-scroll); a new drawing (another language, the view coming back)
      // starts at the top, so it gets the last scroll back. A change that shows an hour asks for it (jump).
      after(function () {
        if (!sc.isConnected) return;
        if (S.jump != null) {
          sc.scrollTop = S.jump;
          ctx.keep({ jump: null, top: sc.scrollTop });
        } else if (sc.scrollTop === 0 && S.top > 0) sc.scrollTop = S.top;
      });
      wrap.appendChild(sc);
      return wrap;
    }
    function dayInfo(d) {
      var p = parts(d);
      var box = el('aside', 'cal-dayinfo');
      box.setAttribute('aria-label', dateText(d, 'long'));
      var big = el('div', 'cal-di-date');
      if (d === TODAY) big.setAttribute('data-today', 'true');
      big.appendChild(el('b', null, num(p.d)));
      big.appendChild(el('span', null, T.days[p.w]));
      box.appendChild(big);
      var list = on(d);
      if (!list.length) box.appendChild(el('p', 'cal-none', T.ui.free));
      var ul = el('ul', 'cal-ups');
      list.forEach(function (o) {
        var li = el('li');
        var b = btn('cal-up', 'di-' + o.ev.id, null, function () {
          ctx.set({ sel: o.ev.id, selDay: d, insp: null });
        });
        b.setAttribute('aria-pressed', String(S.sel === o.ev.id));
        var t = el('span', 'cal-up-t');
        t.appendChild(dot(cal(o.ev.cal).tone));
        t.appendChild(el('span', null, title(o.ev)));
        b.appendChild(t);
        b.appendChild(el('span', 'cal-up-w', o.ev.all ? T.f.allDay : span(o.ev.s, o.ev.e)));
        li.appendChild(b);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      var ev = S.sel != null ? find(S.sel) : null;
      if (ev && shown(ev) && occurs(ev, d) >= 0) {
        var card = el('div', 'cal-card');
        card.appendChild(el('strong', null, title(ev)));
        [
          ['clock', ev.all ? T.f.allDay : span(ev.s, ev.e)],
          ['pin', place(ev)],
          ['repeat', ev.rep ? T.repeats[ev.rep] : ''],
          ['bell', ev.alert ? alertText(ev.alert) : ''],
          ['note', notes(ev)]
        ].forEach(function (r) {
          if (!r[1]) return;
          var line = el('p');
          line.appendChild(glyph(r[0]));
          line.appendChild(el('span', null, r[1]));
          card.appendChild(line);
        });
        var cl = el('p');
        cl.appendChild(dot(cal(ev.cal).tone));
        cl.appendChild(el('span', null, cal(ev.cal).name));
        card.appendChild(cl);
        box.appendChild(card);
      } else if (list.length) box.appendChild(el('p', 'cal-none', T.ui.noSelection));
      return box;
    }

    /* ---------- month and year ---------- */

    function fillMonthItem(b, o, d) {
      var ev = o.ev;
      var c = cal(ev.cal);
      b.setAttribute('data-tone', c.tone);
      b.setAttribute('data-ev', String(ev.id));
      b.setAttribute('aria-pressed', String(S.sel === ev.id));
      b.setAttribute('aria-label', evLabel(ev, d));
      if (ev.all) {
        var w = parts(d).w;
        b.setAttribute('data-all', 'true');
        if (d > o.start && w !== 0) b.setAttribute('data-cont-start', 'true');
        if (d < o.start + ev.days - 1 && w !== 6) b.setAttribute('data-cont-end', 'true');
        if (d === o.start || w === 0) b.setAttribute('data-head', 'true');
        b.appendChild(el('span', null, title(ev)));
      } else {
        b.appendChild(dot(c.tone));
        b.appendChild(el('span', null, title(ev)));
        b.appendChild(el('span', 'cal-mt', clock(ev.s)));
      }
      return b;
    }
    function monthCell(d, m) {
      var p = parts(d);
      var cell = el('div', 'cal-mcell');
      cell.setAttribute('data-day', String(d));
      if (p.m !== m) cell.setAttribute('data-out', 'true');
      if (d === TODAY) cell.setAttribute('data-today', 'true');
      if (d === S.cur) cell.setAttribute('data-sel', 'true');
      if (p.w === 5 || p.w === 6) cell.setAttribute('data-wkend', 'true');
      var db = btn('cal-mdate', 'md-' + d, null, function () {
        if (phone()) pick(d);
        else ctx.set({ view: 0, cur: d, mini: 0, insp: null, more: null });
      });
      db.setAttribute('aria-label', dateText(d, 'long'));
      if (d === TODAY) db.setAttribute('aria-current', 'date');
      db.appendChild(
        el('span', 'cal-md-full', p.d === 1 ? fill(T.fmt.dayMonth, { d: num(1), m: T.months[p.m] }) : num(p.d))
      );
      db.appendChild(el('span', 'cal-md-num', num(p.d)));
      cell.appendChild(db);
      var list = on(d);
      var evs = el('div', 'cal-mevs');
      list.slice(0, 3).forEach(function (o) {
        var k = 'mev-' + o.ev.id + '-' + d;
        var b = btn('cal-mev', k, null, function (e) {
          if (e.detail === 0) openInsp(o.ev.id, d, k);
          else tap(o.ev, d, k);
        });
        b.addEventListener('keydown', function (e) {
          evKeys(e, o.ev, d, 'mev-', k);
        });
        evs.appendChild(fillMonthItem(b, o, d));
      });
      if (list.length > 3) {
        var mk = 'more-' + d;
        var more = btn('cal-more', mk, fill(T.ui.more, { n: num(list.length - 3) }), function () {
          if (S.more === d) ctx.set({ more: null, focus: mk });
          else ctx.set({ more: d, opener: mk, focus: 'mo-0', insp: null });
        });
        more.setAttribute('data-pop', 'more');
        more.setAttribute('aria-haspopup', 'dialog');
        more.setAttribute('aria-expanded', String(S.more === d));
        evs.appendChild(more);
      }
      cell.appendChild(evs);
      var dots = el('span', 'cal-mdots');
      dots.setAttribute('aria-hidden', 'true');
      list.slice(0, 4).forEach(function (o) {
        dots.appendChild(dot(cal(o.ev.cal).tone));
      });
      cell.appendChild(dots);
      cell.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button') || phone()) return;
        slotDown(e, d, 540, 'mev-');
      });
      cell.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        if (phone()) pick(d);
        else if (S.sel != null || S.insp != null) ctx.set({ sel: null, insp: null });
      });
      return cell;
    }
    function monthList(d) {
      var box = el('div', 'cal-mlist');
      box.appendChild(el('h3', null, dateText(d, 'long')));
      var list = on(d);
      if (!list.length) box.appendChild(el('p', 'cal-none', T.ui.free));
      list.forEach(function (o) {
        var k = 'ml-' + o.ev.id + '-' + d;
        var b = btn('cal-li', k, null, function () {
          openInsp(o.ev.id, d, k);
        });
        b.setAttribute('aria-label', evLabel(o.ev, d));
        b.setAttribute('data-ev', String(o.ev.id));
        b.appendChild(el('small', null, o.ev.all ? T.f.allDay : clock(o.ev.s)));
        b.appendChild(dot(cal(o.ev.cal).tone));
        var t = el('span', null, title(o.ev));
        if (place(o.ev)) t.appendChild(el('span', null, place(o.ev)));
        b.appendChild(t);
        box.appendChild(b);
      });
      return box;
    }
    function monthView() {
      var f = firstOf(S.cur);
      var p = parts(f);
      var startDay = f - p.w;
      var cells = Math.ceil((p.w + monthDays(p.y, p.m)) / 7) * 7;
      var box = key(el('div', 'cal-month'), 'pane');
      box.setAttribute('data-scroll', 'month');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', fill(T.fmt.month, { m: T.months[p.m], y: num(p.y) }));
      box.tabIndex = 0;
      var names = el('div', 'cal-m-days');
      names.setAttribute('aria-hidden', 'true');
      T.daysShort.forEach(function (n) {
        names.appendChild(el('span', null, n));
      });
      box.appendChild(names);
      var grid = el('div', 'cal-m-grid');
      for (var i = 0; i < cells; i++) grid.appendChild(monthCell(startDay + i, p.m));
      box.appendChild(grid);
      box.appendChild(monthList(S.cur));
      return box;
    }
    function yearView() {
      var y = parts(S.cur).y;
      var box = key(el('div', 'cal-year'), 'pane');
      box.setAttribute('data-scroll', 'year');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', num(y));
      for (var m = 0; m < 12; m++) box.appendChild(yearMonth(y, m));
      return box;
    }
    function yearMonth(y, m) {
      var first = dn(y, m, 1);
      var w0 = parts(first).w;
      var len = monthDays(y, m);
      var tp = parts(TODAY);
      var b = btn('cal-ym', 'ym-' + m, null, function () {
        ctx.set({ view: 2, cur: dn(y, m, Math.min(parts(S.cur).d, len)), mini: 0 });
      });
      b.setAttribute('aria-label', fill(T.fmt.month, { m: T.months[m], y: num(y) }));
      if (tp.y === y && tp.m === m) b.setAttribute('data-now', 'true');
      b.appendChild(el('span', 'cal-ym-name', T.months[m]));
      var g = el('span', 'cal-ym-grid');
      g.setAttribute('aria-hidden', 'true');
      T.letters.forEach(function (l) {
        var s = el('span', null, l);
        s.setAttribute('data-h', 'true');
        g.appendChild(s);
      });
      for (var i = 0; i < w0; i++) g.appendChild(el('span'));
      for (var d = 1; d <= len; d++) {
        var day = first + d - 1;
        var s2 = el('span', null, num(d));
        if (day === TODAY) s2.setAttribute('data-today', 'true');
        else if (on(day).length) s2.setAttribute('data-busy', 'true');
        g.appendChild(s2);
      }
      b.appendChild(g);
      return b;
    }

    /* ---------- overlays inside the window ---------- */

    function label(text, control) {
      var l = el('label', 'cal-lab', text);
      var id = 'cal-f-' + control.getAttribute('data-k');
      control.id = id;
      l.setAttribute('for', id);
      return l;
    }
    function select(k, options, value, onChange) {
      var s = key(el('select', 'cal-in'), k);
      options.forEach(function (o) {
        var op = el('option', null, o[1]);
        op.value = String(o[0]);
        if (o[0] === value) op.selected = true;
        s.appendChild(op);
      });
      s.addEventListener('change', function () {
        onChange(s.value);
      });
      return s;
    }
    function times(from, to, withMidnight) {
      var out = [];
      for (var m = from; m <= to; m += 15) out.push([m, m >= 1440 && withMidnight ? T.midnight : clock(m)]);
      return out;
    }
    function dates(around) {
      var out = [];
      for (var d = around - 31; d <= around + 62; d++) out.push([d, dateText(d, 'opt')]);
      return out;
    }
    function calOptions() {
      return allCals().map(function (c) {
        return [c.id, c.name];
      });
    }
    function inspector(ev, d) {
      var c = cal(ev.cal);
      var pop = el('div', 'cal-pop');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-modal', 'true');
      pop.setAttribute('aria-labelledby', 'cal-pop-h');
      pop.setAttribute('data-scroll', 'insp');
      var h = el('h3', 'cal-sr', T.ui.eventDetails);
      h.id = 'cal-pop-h';
      pop.appendChild(h);
      var top = el('div', 'cal-pop-top');
      top.appendChild(dot(c.tone));
      var tIn = key(el('input', 'cal-pop-title'), 'insp-title');
      tIn.type = 'text';
      tIn.value = rawTitle(ev);
      tIn.placeholder = T.ui.newEvent;
      tIn.setAttribute('aria-label', T.f.title);
      tIn.addEventListener('input', function () {
        edit(ev.id, { title: tIn.value });
      });
      tIn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          closeInsp();
        }
      });
      top.appendChild(tIn);
      top.appendChild(iconKey('cal-key cal-pop-x', 'insp-close', 'close', T.ui.close, closeInsp));
      pop.appendChild(top);
      var locRow = el('div', 'cal-pop-loc');
      locRow.appendChild(glyph('pin'));
      var lIn = key(el('input'), 'insp-loc');
      lIn.type = 'text';
      lIn.value = place(ev);
      lIn.placeholder = T.f.locPh;
      lIn.setAttribute('aria-label', T.f.loc);
      lIn.addEventListener('input', function () {
        edit(ev.id, { loc: lIn.value });
      });
      locRow.appendChild(lIn);
      pop.appendChild(locRow);

      var rows = el('div', 'cal-rows');
      var all = key(el('input', 'cal-tick'), 'insp-all');
      all.type = 'checkbox';
      all.checked = ev.all;
      all.addEventListener('change', function () {
        var patch = all.checked ? { all: true, days: 1 } : { all: false, s: 540, e: 600 };
        var next = { all: all.checked, id: ev.id };
        edit(ev.id, patch, { opener: keyFor(next, d), inspBad: null });
      });
      rows.appendChild(label(T.f.allDay, all));
      rows.appendChild(all);
      var date = select('insp-day', dates(d), d, function (v) {
        var nd = Number(v);
        edit(
          ev.id,
          { day: ev.day + (nd - d) },
          { inspDay: nd, selDay: nd, cur: inView(nd) ? S.cur : nd, opener: keyFor(ev, nd) }
        );
      });
      rows.appendChild(label(T.f.date, date));
      rows.appendChild(date);
      if (!ev.all) {
        var startSel = select('insp-s', times(0, 1425), ev.s, function (v) {
          var ns = Number(v);
          edit(ev.id, { s: ns, e: Math.min(1440, ns + (ev.e - ev.s)) }, { inspBad: null });
        });
        rows.appendChild(label(T.f.starts, startSel));
        rows.appendChild(startSel);
        var bad = S.inspBad != null;
        var endSel = select('insp-e', times(15, 1440, true), bad ? S.inspBad : ev.e, function (v) {
          var ne = Number(v);
          if (ne <= ev.s) ctx.set({ inspBad: ne, focus: 'insp-e' });
          else edit(ev.id, { e: ne }, { inspBad: null });
        });
        rows.appendChild(label(T.f.ends, endSel));
        rows.appendChild(endSel);
        if (bad) {
          endSel.setAttribute('aria-invalid', 'true');
          endSel.setAttribute('aria-describedby', 'cal-insp-err');
          var err = el('p', 'cal-err', T.f.badTime);
          err.id = 'cal-insp-err';
          err.setAttribute('role', 'alert');
          rows.appendChild(err);
        }
      }
      var rep = select(
        'insp-rep',
        T.repeats.map(function (r, i) {
          return [i, r];
        }),
        ev.rep,
        function (v) {
          edit(ev.id, { rep: Number(v) });
        }
      );
      rows.appendChild(label(T.f.repeat, rep));
      rows.appendChild(rep);
      var al = select(
        'insp-alert',
        T.alerts.map(function (a, i) {
          return [i, alertText(i)];
        }),
        ev.alert,
        function (v) {
          edit(ev.id, { alert: Number(v) });
        }
      );
      rows.appendChild(label(T.f.alert, al));
      rows.appendChild(al);
      var cs = select('insp-cal', calOptions(), ev.cal, function (v) {
        ctx.keep(function (s) {
          s.hidden[v] = false;
        });
        edit(ev.id, { cal: v });
      });
      var pickRow = el('div', 'cal-pick');
      pickRow.appendChild(dot(c.tone));
      pickRow.appendChild(cs);
      rows.appendChild(label(T.f.cal, cs));
      rows.appendChild(pickRow);
      pop.appendChild(rows);
      var nt = key(el('textarea', 'cal-in'), 'insp-notes');
      nt.value = notes(ev);
      nt.rows = 3;
      nt.placeholder = T.f.notesPh;
      nt.setAttribute('aria-label', T.f.notes);
      nt.addEventListener('input', function () {
        edit(ev.id, { notes: nt.value });
      });
      pop.appendChild(nt);
      var acts = el('div', 'cal-acts');
      var dup = btn('cal-btn', 'insp-dup', null, function () {
        dupEvent(ev.id);
      });
      dup.appendChild(glyph('copy'));
      dup.appendChild(el('span', null, T.f.duplicate));
      acts.appendChild(dup);
      var del = btn('cal-btn cal-btn--danger', 'insp-del', null, function () {
        removeEvent(ev.id);
      });
      del.appendChild(glyph('trash'));
      del.appendChild(el('span', null, T.f.remove));
      acts.appendChild(del);
      pop.appendChild(acts);
      trap(pop);
      placeBy(pop, S.opener);
      return pop;
    }
    function morePop(d) {
      var pop = el('div', 'cal-more-pop');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-modal', 'true');
      pop.setAttribute('aria-labelledby', 'cal-more-h');
      pop.setAttribute('data-scroll', 'more');
      var h = el('h3', null, dateText(d, 'long'));
      h.id = 'cal-more-h';
      pop.appendChild(h);
      on(d).forEach(function (o, i) {
        var b = btn('cal-mev', 'mo-' + i, null, function () {
          openInsp(o.ev.id, d, 'more-' + d);
        });
        b.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var n = byKey('mo-' + (i + (e.key === 'ArrowDown' ? 1 : -1)));
            if (n) n.focus();
          }
        });
        pop.appendChild(fillMonthItem(b, o, d));
      });
      trap(pop);
      placeBy(pop, 'more-' + d);
      return pop;
    }
    function resultsPop() {
      var list = results();
      var pop = el('div', 'cal-results');
      pop.id = 'cal-res';
      pop.setAttribute('role', 'region');
      pop.setAttribute('aria-label', T.ui.searchLabel);
      pop.setAttribute('data-scroll', 'res');
      var head = el('p', 'cal-res-h', fill(T.ui.results, { n: num(list.length) }));
      head.setAttribute('role', 'status');
      pop.appendChild(head);
      if (!list.length) {
        var none = el('p', 'cal-res-none', T.ui.noResults[0]);
        none.appendChild(el('bdi', null, S.q.trim()));
        none.appendChild(document.createTextNode(T.ui.noResults[1]));
        pop.appendChild(none);
      }
      list.forEach(function (r, i) {
        var b = btn('cal-res', 'res-' + i, null, function () {
          reveal(r.ev, r.day);
        });
        b.appendChild(dot(cal(r.ev.cal).tone));
        b.appendChild(el('strong', null, title(r.ev)));
        b.appendChild(
          el('small', null, dateText(r.day, 'opt') + T.sep + (r.ev.all ? T.f.allDay : span(r.ev.s, r.ev.e)))
        );
        b.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var n = byKey(
              e.key === 'ArrowUp' && i === 0 ? fieldKey() : 'res-' + (i + (e.key === 'ArrowDown' ? 1 : -1))
            );
            if (n) n.focus();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            ctx.set({ results: false, focus: fieldKey() });
          }
        });
        pop.appendChild(b);
      });
      return pop;
    }
    function fieldKey() {
      return smallWindow() ? 'cal-q2' : 'cal-q';
    }
    function sheet(titleText, nodes) {
      var veil = el('div', 'cal-veil');
      var box = el('div', 'cal-sheet');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'cal-sheet-h');
      var h = el('h3', null, titleText);
      h.id = 'cal-sheet-h';
      box.appendChild(h);
      nodes.forEach(function (n) {
        if (n) box.appendChild(n);
      });
      trap(box);
      return [veil, box];
    }
    function newSheet() {
      var D = S.draft;
      var E = S.errors || {};
      var rows = el('div', 'cal-rows');
      function keep(fn) {
        return function (v) {
          ctx.keep(function (s) {
            fn(s.draft, v);
          });
        };
      }
      var t = key(el('input', 'cal-in'), 'nd-title');
      t.type = 'text';
      t.value = D.title;
      t.placeholder = T.ui.newEvent;
      t.addEventListener('input', function () {
        var v = t.value;
        ctx.keep(function (s) {
          s.draft.title = v;
        });
      });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addFromDraft();
        }
      });
      rows.appendChild(label(T.f.title, t));
      rows.appendChild(t);
      if (E.title) {
        t.setAttribute('aria-invalid', 'true');
        t.setAttribute('aria-describedby', 'cal-nd-e1');
        var e1 = el('p', 'cal-err', T.f.needTitle);
        e1.id = 'cal-nd-e1';
        rows.appendChild(e1);
      }
      var l = key(el('input', 'cal-in'), 'nd-loc');
      l.type = 'text';
      l.value = D.loc;
      l.placeholder = T.f.locPh;
      l.addEventListener('input', function () {
        var v = l.value;
        ctx.keep(function (s) {
          s.draft.loc = v;
        });
      });
      rows.appendChild(label(T.f.loc, l));
      rows.appendChild(l);
      var cs = select(
        'nd-cal',
        calOptions(),
        D.cal,
        keep(function (dr, v) {
          dr.cal = v;
        })
      );
      rows.appendChild(label(T.f.cal, cs));
      rows.appendChild(cs);
      var all = key(el('input', 'cal-tick'), 'nd-all');
      all.type = 'checkbox';
      all.checked = D.all;
      all.addEventListener('change', function () {
        var v = all.checked;
        ctx.set(function (s) {
          s.draft.all = v;
          if (s.errors) s.errors.time = false;
        });
      });
      rows.appendChild(label(T.f.allDay, all));
      rows.appendChild(all);
      var date = select(
        'nd-day',
        dates(D.day),
        D.day,
        keep(function (dr, v) {
          dr.day = Number(v);
        })
      );
      rows.appendChild(label(T.f.date, date));
      rows.appendChild(date);
      if (!D.all) {
        var s0 = select(
          'nd-s',
          times(0, 1425),
          D.s,
          keep(function (dr, v) {
            dr.s = Number(v);
          })
        );
        rows.appendChild(label(T.f.starts, s0));
        rows.appendChild(s0);
        var e0 = select(
          'nd-e',
          times(15, 1440, true),
          D.e,
          keep(function (dr, v) {
            dr.e = Number(v);
          })
        );
        rows.appendChild(label(T.f.ends, e0));
        rows.appendChild(e0);
        if (E.time) {
          e0.setAttribute('aria-invalid', 'true');
          e0.setAttribute('aria-describedby', 'cal-nd-e2');
          var e2 = el('p', 'cal-err', T.f.badTime);
          e2.id = 'cal-nd-e2';
          rows.appendChild(e2);
        }
      }
      var al = select(
        'nd-alert',
        T.alerts.map(function (a, i) {
          return [i, alertText(i)];
        }),
        D.alert,
        keep(function (dr, v) {
          dr.alert = Number(v);
        })
      );
      rows.appendChild(label(T.f.alert, al));
      rows.appendChild(al);
      var rep = select(
        'nd-rep',
        T.repeats.map(function (r, i) {
          return [i, r];
        }),
        D.rep,
        keep(function (dr, v) {
          dr.rep = Number(v);
        })
      );
      rows.appendChild(label(T.f.repeat, rep));
      rows.appendChild(rep);
      var acts = el('div', 'cal-acts');
      acts.appendChild(btn('cal-btn', 'nd-cancel', T.f.cancel, closeDialog));
      var add = key(ctx.button(T.f.add), 'nd-add');
      add.addEventListener('click', addFromDraft);
      acts.appendChild(add);
      return sheet(T.menus.file[1], [rows, acts]);
    }
    function importSheet() {
      var c = cal(S.impCal) || cal('trips');
      var lead = el('p', null, fill(T.imp.lead, { n: num(IMPORT.length) }));
      var file = el('div', 'cal-file');
      file.appendChild(glyph('files'));
      file.appendChild(el('bdi', null, FILE));
      var ul = el('ul', 'cal-imp');
      IMPORT.forEach(function (r) {
        var li = el('li');
        li.appendChild(dot(c.tone));
        li.appendChild(el('span', null, T.events[r[0]][0]));
        li.appendChild(el('small', null, dateText(TODAY + r[1], 'short') + (r[2] == null ? '' : T.sep + clock(r[2]))));
        ul.appendChild(li);
      });
      var rows = el('div', 'cal-rows');
      var cs = select('im-cal', calOptions(), c.id, function (v) {
        ctx.set({ impCal: v });
      });
      rows.appendChild(label(T.imp.into, cs));
      rows.appendChild(cs);
      var acts = el('div', 'cal-acts');
      acts.appendChild(btn('cal-btn', 'im-cancel', T.f.cancel, closeDialog));
      var go = key(ctx.button(T.imp.go), 'im-go');
      go.addEventListener('click', doImport);
      acts.appendChild(go);
      return sheet(T.imp.title, [lead, file, ul, rows, acts]);
    }
    function keysSheet() {
      var dl = el('div', 'cal-keys');
      T.keys.rows.forEach(function (r) {
        var kb = el(
          'kbd',
          null,
          r[0]
            .split(' – ')
            .map(function (x) {
              return DK.keyText(x);
            })
            .join(' – ')
        );
        kb.setAttribute('dir', 'ltr');
        dl.appendChild(kb);
        dl.appendChild(el('span', null, r[1]));
      });
      var acts = el('div', 'cal-acts');
      var ok = key(ctx.button(T.keys.ok), 'keys-ok');
      ok.addEventListener('click', closeDialog);
      acts.appendChild(ok);
      return sheet(T.keys.title, [dl, acts]);
    }
    function toastNode() {
      var t = el('div', 'cal-toast');
      t.setAttribute('role', 'status');
      var x = S.toast;
      var tt = '';
      if (x.ev) {
        var raw = x.ev.title != null ? x.ev.title : x.ev.n >= 0 ? T.events[x.ev.n][0] : '';
        tt = raw.trim() ? raw : T.ui.newEvent;
      }
      var c = x.c ? cal(x.c) : null;
      t.appendChild(el('span', null, fill(T.toasts[x.k], { t: tt, n: num(x.n), c: c ? c.name : '' })));
      if (x.undo && S.history.length) t.appendChild(btn(null, 'toast-undo', T.ui.undo, undo));
      return t;
    }
    function drawer() {
      var veil = el('div', 'cal-dveil');
      veil.addEventListener('click', function () {
        ctx.set({ drawer: false, focus: 'cal-side-key' });
      });
      var box = el('div', 'cal-drawer');
      box.setAttribute('data-scroll', 'drawer');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'cal-dr-h');
      var head = el('div', 'cal-drawer-head');
      var h = el('h3', null, T.ui.calendars);
      h.id = 'cal-dr-h';
      head.appendChild(h);
      head.appendChild(
        iconKey('cal-key', 'dr-close', 'close', T.ui.close, function () {
          ctx.set({ drawer: false, focus: 'cal-side-key' });
        })
      );
      box.appendChild(head);
      sideContent('dr-').forEach(function (n) {
        box.appendChild(n);
      });
      trap(box);
      return [veil, box];
    }
    function banner() {
      var next = nextAlert();
      if (!next) return null;
      var ev = next.ev;
      var b = el('div', 'cal-banner');
      b.setAttribute('role', 'status');
      b.setAttribute('aria-label', T.banner.label);
      var main = btn('cal-banner-main', 'banner-open', null, function () {
        reveal(ev, next.day, { banner: 3 });
      });
      var tile = el('span', 'dv-tile dv-tile--danger');
      tile.setAttribute('aria-hidden', 'true');
      tile.appendChild(glyph('calendar'));
      main.appendChild(tile);
      var tx = el('span', 'cal-banner-text');
      var head = el('strong');
      head.appendChild(el('span', null, title(ev)));
      head.appendChild(el('small', null, T.banner.now));
      tx.appendChild(head);
      tx.appendChild(el('span', null, span(ev.s, ev.e)));
      if (place(ev)) tx.appendChild(el('span', null, place(ev)));
      main.appendChild(tx);
      b.appendChild(main);
      var acts = el('div', 'cal-banner-acts');
      acts.appendChild(
        btn(null, 'banner-close', T.banner.close, function () {
          ctx.set({ banner: 3 });
        })
      );
      acts.appendChild(
        btn(null, 'banner-snooze', T.banner.snooze, function () {
          bannerLater(10000);
          ctx.set({ banner: 1 });
        })
      );
      b.appendChild(acts);
      return b;
    }

    function trayBody() {
      var box = el('div', 'cal-tray');
      var list = on(TODAY).filter(function (x) {
        return !x.ev.all && x.ev.s > NOW;
      });
      if (!list.length) box.appendChild(el('p', 'cal-tray-none', T.ui.trayNone));
      list.forEach(function (x) {
        var b = btn('cal-tray-ev', 'tray-ev-' + x.ev.id, null, function () {
          ctx.set({ dvFly: '', dkTray: false });
          reveal(x.ev, TODAY);
        });
        b.setAttribute('data-tone', cal(x.ev.cal) ? cal(x.ev.cal).tone : 'primary');
        b.appendChild(el('small', null, span(x.ev.s, x.ev.e)));
        b.appendChild(el('span', null, title(x.ev)));
        box.appendChild(b);
      });
      return box;
    }

    /* ---------- the menus ---------- */

    var selEv = S.sel != null ? find(S.sel) : null;
    var last = S.history.length ? S.history[S.history.length - 1].k : null;
    var winState = S.dvWin === 'min' || S.dvWin === 'full' || S.dvWin === 'closed' ? S.dvWin : 'open';
    var menus = [
      {
        label: M.file[0],
        items: [
          {
            label: M.file[1],
            keys: '⌘N',
            run: function () {
              openDialog('new', mk(0));
            }
          },
          { label: M.file[2], keys: '⌥⌘N', run: newCalendar },
          '-',
          {
            label: M.file[3],
            run: function () {
              openDialog('import', mk(0));
            }
          },
          '-',
          {
            label: M.file[4],
            keys: '⌘W',
            run: function () {
              ctx.set({ dvWin: 'closed' });
            }
          }
        ]
      },
      {
        label: M.edit[0],
        items: [
          { label: last ? M.undo[last] : M.edit[1], keys: '⌘Z', disabled: !last, run: undo },
          '-',
          {
            label: M.edit[2],
            keys: '⌘D',
            disabled: !selEv,
            run: function () {
              dupEvent(S.sel);
            }
          },
          {
            label: M.edit[3],
            keys: '⌫',
            disabled: !selEv,
            run: function () {
              removeEvent(S.sel);
            }
          },
          '-',
          { label: M.edit[4], keys: '⌘F', run: findNow }
        ]
      },
      {
        label: M.view[0],
        items: T.views
          .map(function (v, i) {
            return {
              label: v,
              keys: '⌘' + (i + 1),
              checked: S.view === i,
              run: function () {
                setView(i);
              }
            };
          })
          .concat([
            '-',
            {
              label: M.view[1],
              keys: '⌥⌘S',
              checked: !!S.side,
              run: function () {
                ctx.set({ side: !S.side });
              }
            },
            '-',
            { label: M.view[2], keys: '⌘T', run: goToday },
            {
              label: M.view[3],
              keys: rtl ? '⌘→' : '⌘←',
              run: function () {
                step(-1);
              }
            },
            {
              label: M.view[4],
              keys: rtl ? '⌘←' : '⌘→',
              run: function () {
                step(1);
              }
            }
          ])
      },
      {
        label: M.win[0],
        items: [
          {
            label: M.win[1],
            keys: '⌘M',
            disabled: winState === 'full',
            run: function () {
              ctx.set({ dvWin: 'min' });
            }
          },
          {
            label: M.win[2],
            keys: '⌃⌘F',
            checked: winState === 'full',
            run: function () {
              ctx.set({ dvWin: winState === 'full' ? 'open' : 'full' });
            }
          },
          '-',
          {
            label: M.win[3],
            checked: winState === 'open' || winState === 'full',
            run: function () {
              if (winState !== 'full') ctx.set({ dvWin: 'open' });
            }
          }
        ]
      },
      {
        label: M.help[0],
        items: [
          {
            label: M.help[1],
            run: function () {
              openDialog('keys', mk(4));
            }
          },
          {
            label: M.help[2],
            run: function () {
              DK.about();
            }
          }
        ]
      }
    ];

    /* ---------- the window ---------- */

    var main = el('div', 'cal-main');
    if (S.find) {
      var row = el('div', 'cal-findrow');
      row.appendChild(searchField('cal-q2', 'cal-search cal-search--row'));
      row.appendChild(
        btn('cal-btn', 'cal-find-x', T.f.cancel, function () {
          ctx.set({ find: false, q: '', results: false, focus: 'cal-find' });
        })
      );
      main.appendChild(row);
    }
    main.appendChild(header());
    if (S.view === 0) {
      var dv = el('div', 'cal-dayview');
      dv.appendChild(timeGrid([S.cur]));
      dv.appendChild(dayInfo(S.cur));
      main.appendChild(dv);
    } else if (S.view === 1) main.appendChild(timeGrid(visibleDays()));
    else if (S.view === 2) main.appendChild(monthView());
    else main.appendChild(yearView());
    var say = el('p', 'cal-sr');
    say.setAttribute('role', 'status');
    if (S.say) {
      var moved = find(S.say.id);
      if (moved)
        say.textContent = fill(T.ui.moved, {
          d: dateText(S.say.d, 'long'),
          t: moved.all ? T.f.allDay : clock(moved.s)
        });
      ctx.keep({ say: null });
    }
    main.appendChild(say);

    var side = null;
    if (S.side) {
      side = el('div', 'cal-side');
      side.setAttribute('role', 'complementary');
      side.setAttribute('aria-label', T.ui.calendars);
      side.setAttribute('data-scroll', 'side');
      sideContent('').forEach(function (n) {
        side.appendChild(n);
      });
    }
    var bar = DK.labels(toolbar(), '.cal-tb > .cal-key');
    win = DK.window({ title: T.app, glyph: 'calendar', bar: bar, sidebar: side, body: main });
    win.classList.add('cal-win');

    var insEv = S.insp != null ? find(S.insp) : null;
    if (insEv && !shown(insEv)) insEv = null;
    if (insEv) win.appendChild(inspector(insEv, S.inspDay != null ? S.inspDay : insEv.day));
    if (S.more != null && S.view === 2) win.appendChild(morePop(S.more));
    if (S.results && S.q.trim()) win.appendChild(resultsPop());
    if (S.drawer)
      drawer().forEach(function (n) {
        win.appendChild(n);
      });
    if (S.toast) win.appendChild(toastNode());
    if (S.dialog) {
      var parts2 = S.dialog === 'new' ? newSheet() : S.dialog === 'import' ? importSheet() : keysSheet();
      parts2.forEach(function (n) {
        win.appendChild(n);
      });
    }
    // A click outside a popover closes it (the popovers' own keys and the events manage themselves).
    win.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-ev], [data-pop], .cal-pop, .cal-more-pop, .cal-results, .cal-sheet, .cal-veil, .cal-drawer'))
        return;
      var patch = null;
      if (S.insp != null) (patch = patch || {}).insp = null;
      if (S.more != null) (patch = patch || {}).more = null;
      if (S.results) (patch = patch || {}).results = false;
      if (patch) ctx.set(patch);
    });

    // The dock's (or the taskbar's) badge, when the shell shows badges: the events still to come today.
    var later = on(TODAY).filter(function (x) {
      return !x.ev.all && x.ev.s > NOW;
    }).length;
    desk = DK.frame({
      app: T.app,
      glyph: 'calendar',
      menus: menus,
      help: 4,
      // No settings window: Windows' File menu leaves «Settings…» out (the Mac's app menu keeps it dimmed).
      settings: false,
      badge: later,
      // The tray window (when the shell has one): the rest of today, a key per event that opens it.
      tray: { glyph: 'calendar', label: T.ui.tray, body: trayBody },
      window: win,
      dock: [
        'files',
        'browser',
        'mail',
        'messages',
        { glyph: 'calendar', open: true },
        'photos',
        'music',
        'notes',
        'settings',
        'trash'
      ]
    });
    if (ctx.live && S.banner === 0) bannerLater(900);
    // The notification for the next event: none when the shell shows none; on Windows a toast over the taskbar.
    if (S.banner === 2 && PT.notify !== 'none') {
      var bn = banner();
      if (bn) desk.appendChild(bn);
    }

    // The keyboard: Esc closes the top layer, the menus' shortcuts work from anywhere in the app.
    desk.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      var t = e.target;
      var field = t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if (e.key === 'Escape') {
        if (closeTop()) e.preventDefault();
        return;
      }
      if (winState !== 'open' && winState !== 'full') return;
      if (!(e.metaKey || e.ctrlKey) || e.altKey) {
        if ((e.key === 'Delete' || e.key === 'Backspace') && !field && selEv && !S.dialog) {
          e.preventDefault();
          removeEvent(S.sel);
        }
        return;
      }
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      var done = true;
      if (k === 'n') openDialog('new', 'cal-add');
      else if (k === 'z' && !field) undo();
      else if (k === '1' || k === '2' || k === '3' || k === '4') setView(Number(k) - 1);
      else if (k === 't') goToday();
      else if (k === 'f') findNow();
      else if (k === 'd' && selEv && !field) dupEvent(S.sel);
      else if ((k === 'ArrowLeft' || k === 'ArrowRight') && !field) step((k === 'ArrowRight') !== rtl ? 1 : -1);
      else done = false;
      if (done) e.preventDefault();
    });

    // After the drawing is on screen: inner scrolls, popovers beside their keys, the focus a change asked for.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!desk.isConnected) return;
        afters.forEach(function (fn) {
          fn();
        });
        if (S.focus) {
          var want = S.focus;
          S.focus = null;
          var n = byKey(want);
          if (n) n.focus({ preventScroll: true });
        }
      });
    return desk;
  }

  /* Opens a screen of a project's blueprint (the «Screens» panel, picker/js/ui/screens.js). The appointment
     booking's staff schedule is this week of events; the human resources' leave calendar is a team's leave in the
     month (the leave calendars, annual, sick, other and awaiting approval, in place of the four of the sample).
     Closes what is open (sheets, the event's popover, the «more» list, the search, the drawer, a toast, the
     notification), shows every calendar and goes to today, as «Today» does. Returns false for a screen it does not
     draw. */
  var SCREENS = ['schedule', 'leaveCalendar'];
  function leaveSample(s) {
    s.events = LEAVE.map(function (r, i) {
      return {
        id: i + 1,
        n: r[0],
        cal: 'lv-' + r[1],
        day: TODAY + r[2],
        s: 540,
        e: 600,
        all: true,
        days: r[3],
        alert: 0,
        rep: 0,
        title: null,
        loc: null,
        notes: null
      };
    });
    s.cals = LEAVE_CALS.map(function (c) {
      return { id: 'lv-' + c[0], key: c[0], name: '', tone: c[1] };
    });
    s.impCal = 'lv-annual';
    s.sample = 'leave';
  }
  function visit(s, screen) {
    if (SCREENS.indexOf(screen) === -1) return false;
    s.dialog = null;
    s.draft = null;
    s.errors = {};
    s.insp = null;
    s.inspDay = null;
    s.inspBad = null;
    s.more = null;
    s.naming = null;
    s.drawer = false;
    s.find = false;
    s.q = '';
    s.results = false;
    s.toast = null;
    s.say = null;
    s.sel = null;
    s.selDay = null;
    if (s.banner === 2) s.banner = 3;
    s.hidden = {};
    s.cur = TODAY;
    s.mini = 0;
    s.jump = Math.round(HOUR * 7.75);
    if (screen === 'leaveCalendar') {
      if (s.sample !== 'leave') {
        leaveSample(s);
        s.history = [];
        s.lastEdit = null;
      }
      s.view = 2;
      return true;
    }
    // Back from a team's leave to the sample's own week.
    if (s.sample === 'leave') {
      var first = start();
      s.events = first.events;
      s.cals = first.cals;
      s.impCal = first.impCal;
      s.sample = null;
      s.history = [];
      s.lastEdit = null;
    }
    s.view = 1;
    return true;
  }

  H.scenes.calendar = { css: CSS, render: render, text: TEXT, start: start, visit: visit, device: 'mac' };
})(typeof self !== 'undefined' ? self : this);
