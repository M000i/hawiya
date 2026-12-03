/*
 * Preview scene: a desktop app (owner's requests, 2026-11-30: examples per project type, «as if it were a real
 * experience», then «the computer, set it up like a real one: an experience close to 100%»).
 * Browser: window.Hawiya.scenes.desktop. Drawn on the device kit (scenes/devices.js): a Mac desktop with the menu bar,
 * the notes app in its window, the dock when the window is tall enough.
 *
 * A notes app, working:
 *   - the menu bar: the system's menu and the app's own (the kit's: about, settings, hide, quit), then File (new note,
 *     new folder, duplicate, share, save, export as PDF, print, close), Edit (undo and redo of what was done, copy the
 *     link, delete, find), Format (bold, italic, underline, checklist, bulleted and numbered lists), View (as list or
 *     gallery, the sidebar, the notes list, sort by, text size, full screen), Window (minimize, the previous and next
 *     tab, the open windows) and Help (a search field that finds menu items, the keyboard shortcuts, about). Menus open
 *     on a click or from the keyboard, arrows move inside and to the next menu, Esc closes. The shortcuts work too;
 *   - the window keys (the kit's): close (an empty desktop with a key to open it again; the window then opens as the
 *     settings say), minimize to the dock (the app's key brings it back), full screen (no menu bar, no dock);
 *   - the sidebar: folders with counts, folders of the user's own (named in place), Recently Deleted, tags, storage;
 *     on a narrow preview it opens over the window from the toolbar's folders key;
 *   - the toolbar: the sidebar key, the folder's name and count, list or gallery, delete, a new note, search;
 *   - the notes list grouped (pinned, today, the last seven and thirty days), sorted, filtered as it is typed; arrows
 *     move through it; a gallery of note cards instead, if chosen;
 *   - the editor: a note per tab (tabs switch and close), the title and the text take typing (the word count, «saving…»
 *     then «saved», or «edited» without autosave and File → Save), bold, italic, underline, lists, the checklist ticks,
 *     «Share» opens a box to copy the link and invite people;
 *   - a right click on a note (or the menu key) opens its menu: pin, duplicate, move to a folder, delete (to Recently
 *     Deleted, undone from the notification); there, recover or delete for good after a question;
 *   - sheets over the window: export as PDF (a name and a place), print (a printer and copies), the question above;
 *   - the settings, a second window over the main one (a click on either brings it to the front) with tabs in its
 *     title bar: General (on opening, spelling language, spelling, autosave, word count), Accounts (upgrade, sign out
 *     and in), Appearance (light, dark or automatic for the app's windows, the text size, restore defaults); all apply
 *     at once, as on a Mac; the keyboard shortcuts in a window of their own;
 *   - notifications in the corner of the screen for what was done, with «Undo» where it helps.
 * Only the window opens in its own animation (the engine draws the scene again after every change). Sample content in
 * both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'ملاحظات',
      // What is new in the update (Help › Check for updates…: the desktop kit's update window).
      update: ['البحث في نص الملاحظات المقفلة', 'تصدير أسرع بصيغة PDF', 'إصلاحات في المزامنة'],
      menus: { file: 'ملف', edit: 'تحرير', format: 'تنسيق', view: 'عرض', window: 'نافذة', help: 'مساعدة' },
      items: {
        newNote: 'ملاحظة جديدة',
        newFolder: 'مجلد جديد',
        dup: 'تكرار الملاحظة',
        share: 'مشاركة…',
        save: 'حفظ',
        exportPdf: 'تصدير بصيغة PDF…',
        print: 'طباعة…',
        close: 'إغلاق النافذة',
        undo: 'تراجع',
        redo: 'إعادة',
        undoWhat: 'تراجع عن {what}',
        redoWhat: 'إعادة {what}',
        copyLink: 'نسخ رابط الملاحظة',
        del: 'حذف الملاحظة',
        find: 'بحث…',
        bold: 'عريض',
        italic: 'مائل',
        underline: 'تحته خط',
        checklist: 'قائمة مهام',
        bullets: 'قائمة نقطية',
        numbers: 'قائمة مرقّمة',
        asList: 'كقائمة',
        asGallery: 'كمعرض',
        sidebar: 'إظهار الشريط الجانبي',
        noteList: 'إظهار قائمة الملاحظات',
        sortBy: 'الترتيب: {s}',
        bigger: 'تكبير النص',
        smaller: 'تصغير النص',
        actual: 'الحجم الفعلي',
        full: 'ملء الشاشة',
        minimize: 'تصغير',
        prevTab: 'التبويب السابق',
        nextTab: 'التبويب التالي',
        settings: 'الإعدادات…',
        shortcuts: 'اختصارات لوحة المفاتيح',
        about: 'حول ملاحظات',
        search: 'ابحث في القوائم',
        found: 'عناصر القوائم',
        none: 'لا نتائج لهذا البحث'
      },
      acts: {
        typing: 'الكتابة',
        create: 'الملاحظة الجديدة',
        folder: 'المجلد الجديد',
        dup: 'التكرار',
        del: 'الحذف',
        recover: 'الاسترجاع',
        pin: 'التثبيت',
        move: 'النقل',
        format: 'التنسيق',
        check: 'تحديد المهمة',
        list: 'القائمة'
      },
      tools: {
        sidebar: 'الشريط الجانبي',
        folders: 'المجلدات',
        list: 'عرض كقائمة',
        gallery: 'عرض كمعرض',
        views: 'طريقة العرض',
        del: 'حذف الملاحظة',
        compose: 'ملاحظة جديدة',
        search: 'ابحث في الملاحظات',
        back: 'رجوع إلى الملاحظات'
      },
      folders: [
        ['all', 'كل الملاحظات'],
        ['personal', 'شخصية'],
        ['work', 'العمل'],
        ['archive', 'الأرشيف']
      ],
      trash: 'المحذوفة مؤخرًا',
      newFolder: 'مجلد جديد',
      folderLabel: 'اسم المجلد',
      heads: ['على هذا الجهاز', 'الوسوم'],
      tags: ['عاجل', 'أفكار', 'عملاء'],
      storage: ['المساحة المستخدمة', 2.1, 5, 'جيجابايت'],
      count: {
        zero: 'لا ملاحظات',
        one: 'ملاحظة واحدة',
        two: 'ملاحظتان',
        few: '{n} ملاحظات',
        many: '{n} ملاحظة',
        other: '{n} ملاحظة'
      },
      sortLabel: 'الترتيب',
      sorts: ['الأحدث أولًا', 'الأقدم أولًا', 'حسب العنوان'],
      groups: ['مثبّتة', 'اليوم', 'الأيام السبعة الماضية', 'الأيام الثلاثون الماضية', 'الملاحظات'],
      today: 'اليوم',
      month: 'نوفمبر',
      copySuffix: '(نسخة)',
      untitled: 'ملاحظة بلا عنوان',
      emptyBody: 'لا نص إضافي',
      notes: [
        [
          'خطة الإطلاق',
          'نراجع النسخة الأخيرة يوم الأحد، ثم نرسلها إلى العملاء قبل نهاية الشهر. نحتاج صور المتجر ونصوص الإعلان قبل ذلك.',
          ['مراجعة النصوص', 'تجهيز صور المتجر', 'إرسال الدعوات']
        ],
        ['أفكار للتصميم', 'ألوان أهدأ للوحة، وخط أوضح للأرقام، ومسافات أكبر بين البطاقات.', []],
        ['قائمة المشتريات', 'أغراض المكتب لهذا الأسبوع.', ['قهوة', 'دفاتر', 'شاحن للحاسوب']],
        ['ملاحظات الاجتماع', 'اتفقنا على موعد الإطلاق، ويتابع خالد خطة التسويق مع الفريق.', []],
        ['كتب أريد قراءتها', 'كتابان عن الكتابة، وواحد عن تاريخ الخط العربي.', []]
      ],
      reminder: ['تذكير', 'اجتماع المراجعة الساعة 10 صباحًا.'],
      file: ['launch-plan.pdf', '1.4 ميجابايت'],
      emptyList: ['لا توجد ملاحظات', 'غيّر البحث أو المجلد أو الوسم.'],
      emptyTrash: ['لا شيء هنا', 'تبقى الملاحظات المحذوفة هنا ثلاثين يومًا.'],
      emptyEditor: ['لا توجد ملاحظة مفتوحة', 'اختر ملاحظة من القائمة، أو أنشئ واحدة جديدة.'],
      deletedNote: ['هذه الملاحظة محذوفة. استرجعها لتعدّلها.', 'استرجاع'],
      titleLabel: 'عنوان الملاحظة',
      titleHint: 'العنوان',
      bodyLabel: 'نص الملاحظة',
      bodyHint: 'اكتب هنا…',
      closeTab: 'إغلاق التبويب: {n}',
      tabsLabel: 'الملاحظات المفتوحة',
      formatBar: 'التنسيق',
      shareBox: {
        title: 'مشاركة الملاحظة',
        link: 'notes.example.com/s/launch-plan',
        copy: 'نسخ الرابط',
        people: [
          ['سارة أحمد', 'المالكة', 'س'],
          ['خالد العتيبي', 'يحرّر', 'خ'],
          ['منى سالم', 'تقرأ فقط', 'م']
        ],
        invited: 'مدعوّ',
        inviteLabel: 'دعوة شخص',
        inviteHint: 'name@example.com',
        invite: 'دعوة'
      },
      menu: ['تثبيت', 'إلغاء التثبيت', 'تكرار', 'نقل إلى', 'حذف', 'استرجاع', 'حذف نهائي'],
      erase: ['حذف «{n}» نهائيًا؟', 'لا يمكن التراجع عن هذا الإجراء.', 'احذف', 'إلغاء'],
      exportBox: [
        'تصدير بصيغة PDF',
        'الاسم',
        'المكان',
        ['المستندات', 'سطح المكتب', 'التنزيلات'],
        'إلغاء',
        'حفظ',
        'اكتب اسمًا للملف.'
      ],
      printBox: [
        'طباعة',
        'الطابعة',
        ['طابعة المكتب', 'طابعة الطابق الثاني'],
        'النسخ',
        'من {a} إلى {b} نسخة.',
        'إلغاء',
        'طباعة'
      ],
      status: {
        saved: 'حُفظت',
        saving: 'جارٍ الحفظ…',
        edited: 'معدّلة، لم تُحفظ بعد',
        words: {
          zero: 'لا كلمات',
          one: 'كلمة واحدة',
          two: 'كلمتان',
          few: '{n} كلمات',
          many: '{n} كلمة',
          other: '{n} كلمة'
        },
        langs: ['العربية', 'الإنجليزية']
      },
      toasts: {
        copied: 'نُسخ رابط الملاحظة.',
        exported: 'صُدّر الملف «{f}».',
        printed: 'أُرسلت الملاحظة إلى الطابعة.',
        deleted: 'نُقلت الملاحظة إلى «المحذوفة مؤخرًا».',
        recovered: 'استُرجعت الملاحظة.',
        erased: 'حُذفت الملاحظة نهائيًا.',
        invited: 'أُرسلت الدعوة.',
        pinned: 'ثُبّتت الملاحظة في أعلى القائمة.',
        unpinned: 'أُلغي تثبيت الملاحظة.',
        moved: 'نُقلت الملاحظة إلى «{f}».',
        duplicated: 'أُنشئت نسخة من الملاحظة.',
        signedOut: 'سُجّل خروجك من الحساب.',
        signedIn: 'سُجّل دخولك، وبدأت المزامنة.',
        upgraded: 'أصبحت على الخطة الاحترافية.'
      },
      undo: 'تراجع',
      prefs: {
        tabs: ['عام', 'الحسابات', 'المظهر'],
        start: ['عند فتح النافذة', ['آخر ملاحظة فتحتها', 'ملاحظة جديدة', 'كل الملاحظات']],
        spellLang: ['لغة التدقيق', ['العربية', 'الإنجليزية']],
        editing: 'أثناء الكتابة',
        checks: [
          ['تدقيق إملائي', 'يضع خطًا تحت الكلمات غير المعروفة.'],
          ['حفظ تلقائي', 'يحفظ كل تغيير بعد ثانية من آخر حرف.'],
          ['إظهار عدد الكلمات', 'في شريط الحالة أسفل الملاحظة.']
        ],
        theme: ['مظهر التطبيق', ['فاتح', 'داكن', 'تلقائي']],
        size: ['حجم نص الملاحظة', 'بكسل', 'نص للتجربة: هكذا ستبدو ملاحظاتك.'],
        reset: 'استعادة الإعدادات الأصلية',
        account: [
          'سارة أحمد',
          'sara@example.com',
          'س',
          ['الخطة المجانية', 'الخطة الاحترافية'],
          'ترقية الخطة',
          'تسجيل الخروج',
          'لم تسجّل الدخول',
          'سجّل الدخول لمزامنة ملاحظاتك على كل أجهزتك.',
          'تسجيل الدخول',
          'تُزامَن الملاحظات على أجهزتك تلقائيًا.'
        ]
      },
      keysTitle: 'اختصارات لوحة المفاتيح',
      closePanel: 'إغلاق النافذة'
    },
    en: {
      app: 'Notes',
      // What is new in the update (Help › Check for updates…: the desktop kit's update window).
      update: ['Search inside locked notes', 'Faster PDF export', 'Sync fixes'],
      menus: { file: 'File', edit: 'Edit', format: 'Format', view: 'View', window: 'Window', help: 'Help' },
      items: {
        newNote: 'New Note',
        newFolder: 'New Folder',
        dup: 'Duplicate Note',
        share: 'Share…',
        save: 'Save',
        exportPdf: 'Export as PDF…',
        print: 'Print…',
        close: 'Close Window',
        undo: 'Undo',
        redo: 'Redo',
        undoWhat: 'Undo {what}',
        redoWhat: 'Redo {what}',
        copyLink: 'Copy Note Link',
        del: 'Delete Note',
        find: 'Find…',
        bold: 'Bold',
        italic: 'Italic',
        underline: 'Underline',
        checklist: 'Checklist',
        bullets: 'Bulleted List',
        numbers: 'Numbered List',
        asList: 'as List',
        asGallery: 'as Gallery',
        sidebar: 'Show Sidebar',
        noteList: 'Show Note List',
        sortBy: 'Sort by {s}',
        bigger: 'Bigger Text',
        smaller: 'Smaller Text',
        actual: 'Actual Size',
        full: 'Enter Full Screen',
        minimize: 'Minimize',
        prevTab: 'Show Previous Tab',
        nextTab: 'Show Next Tab',
        settings: 'Settings…',
        shortcuts: 'Keyboard Shortcuts',
        about: 'About Notes',
        search: 'Search the menus',
        found: 'Menu Items',
        none: 'No results'
      },
      acts: {
        typing: 'Typing',
        create: 'New Note',
        folder: 'New Folder',
        dup: 'Duplicate',
        del: 'Delete',
        recover: 'Recover',
        pin: 'Pin',
        move: 'Move',
        format: 'Formatting',
        check: 'Check',
        list: 'List'
      },
      tools: {
        sidebar: 'Sidebar',
        folders: 'Folders',
        list: 'View as list',
        gallery: 'View as gallery',
        views: 'View',
        del: 'Delete note',
        compose: 'New note',
        search: 'Search notes',
        back: 'Back to the notes'
      },
      folders: [
        ['all', 'All Notes'],
        ['personal', 'Personal'],
        ['work', 'Work'],
        ['archive', 'Archive']
      ],
      trash: 'Recently Deleted',
      newFolder: 'New Folder',
      folderLabel: 'Folder name',
      heads: ['On My Computer', 'Tags'],
      tags: ['Urgent', 'Ideas', 'Clients'],
      storage: ['Storage used', 2.1, 5, 'GB'],
      count: {
        zero: 'No notes',
        one: '{n} note',
        two: '{n} notes',
        few: '{n} notes',
        many: '{n} notes',
        other: '{n} notes'
      },
      sortLabel: 'Sort',
      sorts: ['Newest First', 'Oldest First', 'Title'],
      groups: ['Pinned', 'Today', 'Previous 7 Days', 'Previous 30 Days', 'Notes'],
      today: 'Today',
      month: 'Nov',
      copySuffix: '(copy)',
      untitled: 'Untitled note',
      emptyBody: 'No additional text',
      notes: [
        [
          'Launch plan',
          'We review the last version on Sunday, then send it to customers before the end of the month. We need the store images and the ad copy before that.',
          ['Review the copy', 'Prepare the store images', 'Send the invitations']
        ],
        ['Design ideas', 'Calmer colors for the board, clearer numbers, and more room between the cards.', []],
        ['Shopping list', 'Office things for this week.', ['Coffee', 'Notebooks', 'A laptop charger']],
        ['Meeting notes', 'We agreed on the launch date, and Khalid follows the marketing plan with the team.', []],
        ['Books to read', 'Two books on writing, and one on the history of Arabic calligraphy.', []]
      ],
      reminder: ['Reminder', 'Review meeting at 10 am.'],
      file: ['launch-plan.pdf', '1.4 MB'],
      emptyList: ['No notes', 'Change the search, the folder or the tag.'],
      emptyTrash: ['Nothing here', 'Deleted notes stay here for thirty days.'],
      emptyEditor: ['No note is open', 'Pick a note from the list, or make a new one.'],
      deletedNote: ['This note is deleted. Recover it to edit it.', 'Recover'],
      titleLabel: 'Note title',
      titleHint: 'Title',
      bodyLabel: 'Note text',
      bodyHint: 'Write here…',
      closeTab: 'Close tab: {n}',
      tabsLabel: 'Open notes',
      formatBar: 'Formatting',
      shareBox: {
        title: 'Share the note',
        link: 'notes.example.com/s/launch-plan',
        copy: 'Copy link',
        people: [
          ['Sara Ahmed', 'Owner', 'S'],
          ['Khalid Alotaibi', 'Can edit', 'K'],
          ['Mona Salem', 'Can read', 'M']
        ],
        invited: 'Invited',
        inviteLabel: 'Invite someone',
        inviteHint: 'name@example.com',
        invite: 'Invite'
      },
      menu: ['Pin', 'Unpin', 'Duplicate', 'Move to', 'Delete', 'Recover', 'Delete for Good'],
      erase: ['Delete “{n}” for good?', 'You can’t undo this action.', 'Delete', 'Cancel'],
      exportBox: [
        'Export as PDF',
        'Name',
        'Where',
        ['Documents', 'Desktop', 'Downloads'],
        'Cancel',
        'Save',
        'Type a name for the file.'
      ],
      printBox: [
        'Print',
        'Printer',
        ['Office printer', 'Second floor printer'],
        'Copies',
        'From {a} to {b} copies.',
        'Cancel',
        'Print'
      ],
      status: {
        saved: 'Saved',
        saving: 'Saving…',
        edited: 'Edited, not saved yet',
        words: {
          zero: 'No words',
          one: '{n} word',
          two: '{n} words',
          few: '{n} words',
          many: '{n} words',
          other: '{n} words'
        },
        langs: ['Arabic', 'English']
      },
      toasts: {
        copied: 'The note link was copied.',
        exported: '“{f}” was exported.',
        printed: 'The note was sent to the printer.',
        deleted: 'The note was moved to Recently Deleted.',
        recovered: 'The note is back.',
        erased: 'The note was deleted for good.',
        invited: 'The invitation was sent.',
        pinned: 'The note is pinned to the top of the list.',
        unpinned: 'The note is no longer pinned.',
        moved: 'The note was moved to “{f}”.',
        duplicated: 'A copy of the note was made.',
        signedOut: 'You signed out of your account.',
        signedIn: 'You signed in, and syncing started.',
        upgraded: 'You are on the Pro plan now.'
      },
      undo: 'Undo',
      prefs: {
        tabs: ['General', 'Accounts', 'Appearance'],
        start: ['When the window opens', ['The last note I opened', 'A new note', 'All notes']],
        spellLang: ['Spelling language', ['Arabic', 'English']],
        editing: 'While typing',
        checks: [
          ['Check spelling', 'Underlines words it does not know.'],
          ['Save automatically', 'Saves every change a second after the last key.'],
          ['Show the word count', 'In the status bar under the note.']
        ],
        theme: ['App appearance', ['Light', 'Dark', 'Auto']],
        size: ['Note text size', 'px', 'Sample text: this is how your notes will look.'],
        reset: 'Restore Defaults',
        account: [
          'Sara Ahmed',
          'sara@example.com',
          'S',
          ['Free plan', 'Pro plan'],
          'Upgrade the plan',
          'Sign out',
          'Not signed in',
          'Sign in to sync your notes on all your devices.',
          'Sign in',
          'Your notes sync on your devices by themselves.'
        ]
      },
      keysTitle: 'Keyboard Shortcuts',
      closePanel: 'Close window'
    }
  };

  // The app's own line drawings (24 grid, stroke; a path that starts with * is filled), next to the kit's.
  var GLYPHS = {
    sidebar: ['M4 5.5h16v13H4z', 'M9.5 5.5v13'],
    list: [
      'M9.5 7h10',
      'M9.5 12h10',
      'M9.5 17h10',
      '*M5.5 5.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
      '*M5.5 10.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
      '*M5.5 15.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z'
    ],
    grid: ['M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M13.5 13.5h6v6h-6z'],
    compose: [
      'M19.5 12.5v6a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 6 4.5h6',
      'M17.6 3.9l2.5 2.5-8.4 8.4-3.3.8.8-3.3z'
    ],
    share: ['M12 14.5v-11', 'M8.5 7L12 3.5 15.5 7', 'M8.5 10H6.5v10h11V10h-2'],
    numbers: [
      'M10 7h10',
      'M10 12h10',
      'M10 17h10',
      'M4.5 5.5l1.3-.8v4.3',
      'M4.3 14.6c.3-.6.8-.9 1.4-.9.8 0 1.3.5 1.3 1.1 0 .9-2.7 1.6-2.7 3.1h2.8'
    ],
    checklist: [
      'M4 7l1.6 1.6L8.6 5.5',
      'M4 13l1.6 1.6 3-3.1',
      'M4 19l1.6 1.6 3-3.1',
      'M11.5 7h8.5',
      'M11.5 13h8.5',
      'M11.5 19h8.5'
    ],
    pin: ['M9.5 3.5h5l-.8 5.2 3.3 3.3H7l3.3-3.3z', 'M12 12v8.5'],
    at: ['M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z', 'M15.5 12v1.3a2.4 2.4 0 0 0 4.8 0V12a8.3 8.3 0 1 0-3.3 6.6'],
    look: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', '*M12 3.5a8.5 8.5 0 0 0 0 17z'],
    keyboard: ['M3.5 6.5h17v11h-17z', 'M7 10h.01', 'M10.3 10h.01', 'M13.7 10h.01', 'M17 10h.01', 'M8 14h8'],
    people: [
      'M9 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'M3.5 19a5.5 5.5 0 0 1 11 0',
      'M15.5 4.8a3 3 0 0 1 0 5.6',
      'M17 13.6a5.3 5.3 0 0 1 3.5 5.4'
    ],
    recover: ['M9 6.5L5 10.5l4 4', 'M5 10.5h9.5a4.5 4.5 0 0 1 0 9H12'],
    doc: ['M7 3.5h7l4 4v13H7z', 'M14 3.5v4h4'],
    chevron: ['M8 10l4 4 4-4']
  };
  var MIRROR = { recover: true };

  var DEFAULTS = { theme: 2, size: 14 };

  var CSS = [
    // The window: the kit's, in macOS sizes. It opens in its animation only when it opens (not on every redraw).
    '.nt-win { animation: none; z-index: 2; font-size: 13px; }',
    '.nt-win[data-enter="true"] { animation: dv-open 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.nt-win .dv-win-body { position: relative; }',
    '.nt-win .hw-icon, .nt-panel .hw-icon, .nt-toast .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.nt-win .hw-btn, .nt-panel .hw-btn { font-size: 13px; padding-block: 4px; padding-inline: 14px; }',
    '.nt-win :where(input, textarea, select), .nt-panel :where(input, select) { font: inherit; }',
    // The app's appearance setting: dark or light windows whatever the preview mode, from the identity's own ramp.
    '.nt-themed[data-force="dark"] { --color-background: var(--color-neutral-950); --color-surface: var(--color-neutral-900); --color-on-surface: var(--color-neutral-50); --color-muted-text: var(--color-neutral-300); --color-border: var(--color-neutral-700); --color-control-border: var(--color-neutral-400); --color-accent-text: var(--color-primary-300); color-scheme: dark; }',
    '.nt-themed[data-force="light"] { --color-background: var(--color-neutral-50); --color-surface: var(--color-neutral-100); --color-on-surface: var(--color-neutral-950); --color-muted-text: var(--color-neutral-600); --color-border: var(--color-neutral-200); --color-control-border: var(--color-neutral-500); --color-accent-text: var(--color-primary-700); color-scheme: light; }',

    // The menu bar's glass on a layer of its own: a bar with its own backdrop filter would keep its menus from
    // blurring the windows under them (they would show through).
    '.dv-menubar { background: none; -webkit-backdrop-filter: none; backdrop-filter: none; }',
    '.dv-menubar::before { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--color-background) 58%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); }',

    // The toolbar in the title bar.
    '.nt-bar { gap: 4px; }',
    '.nt-title { display: grid; flex: 1 1 0; min-inline-size: 0; padding-inline: 6px; line-height: 1.25; }',
    '.nt-title > strong { font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.nt-title > span { font-size: 11px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.nt-tool { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 28px; padding: 0; border: 0; border-radius: 7px; background: none; color: color-mix(in srgb, var(--color-on-surface) 75%, transparent); cursor: default; transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.nt-tool:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-on-surface); }',
    '.nt-tool:active:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.nt-tool[aria-pressed="true"], .nt-tool[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); color: var(--color-on-surface); }',
    '.nt-tool:disabled { opacity: 0.35; }',
    '.nt-tool .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.nt-drawerkey { display: none; }',
    '.nt-seg { display: inline-flex; flex: none; gap: 1px; padding: 2px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.nt-seg > .nt-tool { inline-size: 30px; block-size: 24px; border-radius: 6px; }',
    '.nt-seg > .nt-tool[aria-pressed="true"] { background: var(--color-background); box-shadow: 0 1px 2px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.nt-seg .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.nt-search { display: flex; align-items: center; gap: 5px; flex: 0 1 12rem; min-inline-size: 5rem; block-size: 28px; margin-inline-start: 4px; padding-inline: 8px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-muted-text); transition: box-shadow 0.15s ease-out; }',
    '.nt-search:focus-within { background: var(--color-background); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 55%, transparent); }',
    '.nt-search .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.nt-search input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; font-size: 13px; color: var(--color-on-surface); }',
    '.nt-search input:focus-visible, .nt-helpfind input:focus-visible { outline: none; }',
    '.nt-search input::-webkit-search-cancel-button, .nt-helpfind input::-webkit-search-cancel-button { display: none; }',

    // The sidebar (in the kit's slot).
    '.nt-side { display: flex; flex-direction: column; gap: 1px; padding: 10px 8px; font-size: 13px; }',
    '.nt-win[data-nt-side="false"] .dv-sidebar { display: none; }',
    '.nt-side > .hw-btn { inline-size: 100%; margin-block-end: 6px; }',
    '.nt-head { margin-block: 10px 3px; margin-inline: 8px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.nt-row { display: flex; align-items: center; gap: 7px; inline-size: 100%; min-block-size: 28px; padding: 3px 8px; border: 0; border-radius: 7px; background: none; text-align: start; cursor: default; transition: background-color 0.12s ease-out; }',
    '.nt-row:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.nt-row .dv-glyph { inline-size: 16px; block-size: 16px; color: var(--color-primary); }',
    '.nt-row > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.nt-row[aria-current="true"] { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); font-weight: 600; }',
    '.nt-side:focus-within .nt-row[aria-current="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.nt-side:focus-within .nt-row[aria-current="true"] .dv-glyph, .nt-side:focus-within .nt-row[aria-current="true"] .nt-count { color: inherit; }',
    '.nt-count { flex: none; font-size: 12px; font-weight: 400; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.nt-rename { flex: 1; min-inline-size: 0; padding: 1px 5px; border: 0; border-radius: 4px; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 0 0 2px var(--color-focus-ring); font-size: 13px; }',
    '.nt-rename:focus-visible { outline: none; }',
    '.nt-chips { display: flex; flex-wrap: wrap; gap: 5px; padding: 2px 6px; }',
    '.nt-chip { display: inline-flex; align-items: center; gap: 5px; max-inline-size: 100%; min-block-size: 24px; padding: 1px 10px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font-size: 12px; cursor: default; overflow-wrap: anywhere; transition: background-color 0.15s ease-out; }',
    '.nt-chip[aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.nt-chip > i { inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--color-danger); }',
    '.nt-chip[data-tone="1"] > i { background: var(--color-warning); }',
    '.nt-chip[data-tone="2"] > i { background: var(--color-info); }',
    '.nt-chip[aria-pressed="true"] > i { background: var(--color-on-primary); }',
    '.nt-storage { display: grid; gap: 4px; margin-block-start: 12px; padding: 8px 10px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); font-size: 11px; color: var(--color-muted-text); }',
    '.nt-meter { display: block; block-size: 4px; overflow: hidden; border-radius: 2px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.nt-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.nt-addfolder { display: flex; align-items: center; gap: 6px; margin-block-start: auto; padding: 8px 8px 0; border: 0; background: none; color: var(--color-muted-text); font-size: 13px; text-align: start; cursor: default; }',
    '.nt-addfolder:hover { color: var(--color-on-surface); }',
    '.nt-addfolder .dv-glyph { inline-size: 15px; block-size: 15px; }',
    '.nt-drawerdim { display: none; position: absolute; z-index: 19; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 22%, transparent); animation: dv-fade 0.2s ease-out; }',

    // The main area: the notes list (or the gallery) and the editor, each scrolling inside itself.
    '.nt-main { display: grid; grid-template-columns: minmax(13rem, 17rem) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); overflow: hidden; }',
    '.nt-main[data-list="false"], .nt-main[data-layout="gallery"] { grid-template-columns: minmax(0, 1fr); }',
    '.nt-main[data-list="false"] > .nt-list { display: none; }',
    '.nt-main[data-layout="gallery"][data-view="list"] > .nt-editor, .nt-main[data-layout="gallery"][data-view="editor"] > .nt-gallery { display: none; }',
    '.nt-list { display: flex; flex-direction: column; min-block-size: 0; min-inline-size: 0; border-inline-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.nt-listhead { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; padding: 7px 14px 5px; font-size: 12px; color: var(--color-muted-text); }',
    '.nt-pop-select { min-inline-size: 0; max-inline-size: 100%; padding: 1px 4px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); border-radius: 6px; background: var(--color-background); color: var(--color-on-surface); font-size: 12px; }',
    '.nt-notes { flex: 1; min-block-size: 0; overflow-y: auto; padding: 0 8px 12px; }',
    '.nt-group { margin-block: 10px 3px; margin-inline: 8px; font-size: 12px; font-weight: 700; }',
    '.nt-group:first-child { margin-block-start: 2px; }',
    '.nt-note { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; inline-size: 100%; padding: 7px 10px; border: 0; border-radius: 8px; background: none; text-align: start; cursor: default; transition: background-color 0.12s ease-out; }',
    '.nt-note:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.nt-note + .nt-note::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 10px; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.nt-note[aria-current="true"]::before, .nt-note[aria-current="true"] + .nt-note::before { display: none; }',
    '.nt-note[aria-current="true"] { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.nt-notes:focus-within .nt-note[aria-current="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.nt-note-title { display: flex; align-items: center; gap: 4px; min-inline-size: 0; }',
    '.nt-note-title > strong { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; }',
    '.nt-note-title .dv-glyph { inline-size: 13px; block-size: 13px; color: var(--color-warning); }',
    '.nt-note-sub { display: flex; gap: 6px; min-inline-size: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.nt-note-sub > b { flex: none; font-weight: 600; color: var(--color-on-surface); }',
    '.nt-note-sub > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.nt-notes:focus-within .nt-note[aria-current="true"] :is(.nt-note-sub, .nt-note-sub > b, .dv-glyph) { color: inherit; }',
    '.nt-pill { justify-self: start; padding-inline: 7px; border-radius: 999px; font-size: 11px; font-weight: 600; color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 13%, transparent); }',
    '.nt-pill[data-tone="1"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); }',
    '.nt-pill[data-tone="2"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 13%, transparent); }',
    '.nt-notes:focus-within .nt-note[aria-current="true"] .nt-pill { color: var(--color-on-primary); background: color-mix(in srgb, var(--color-on-primary) 22%, transparent); }',
    '.nt-empty { display: grid; justify-items: center; gap: 4px; padding: 28px 16px; text-align: center; font-size: 12px; color: var(--color-muted-text); }',
    '.nt-empty strong { font-size: 14px; color: var(--color-on-surface); }',
    '.nt-empty .hw-btn { margin-block-start: 10px; }',
    // The gallery.
    '.nt-gallery { min-block-size: 0; min-inline-size: 0; overflow-y: auto; padding: 4px 18px 18px; }',
    '.nt-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(9rem, 100%), 1fr)); gap: 16px 14px; }',
    '.nt-gallery > .nt-group { margin-inline: 2px; }',
    '.nt-card { display: grid; justify-items: center; gap: 2px; min-inline-size: 0; padding: 0; border: 0; background: none; text-align: center; cursor: default; }',
    '.nt-paper { display: grid; align-content: start; gap: 3px; inline-size: 100%; aspect-ratio: 4 / 3; overflow: hidden; margin-block-end: 6px; padding: 9px 10px; border-radius: 10px; background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 10%, transparent); text-align: start; font-size: 9px; line-height: 1.35; transition: transform 0.18s ease-out, box-shadow 0.18s ease-out; }',
    '.nt-card:hover .nt-paper { transform: translateY(-2px); box-shadow: 0 8px 18px -6px color-mix(in srgb, var(--color-on-surface) 28%, transparent); }',
    '.nt-card[aria-current="true"] .nt-paper { border-color: var(--color-primary); box-shadow: 0 0 0 2px var(--color-primary); }',
    '.nt-paper > b { font-size: 10px; overflow-wrap: anywhere; }',
    '.nt-paper > span { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.nt-paper > i { display: flex; align-items: center; gap: 4px; font-style: normal; }',
    '.nt-paper > i::before { content: ""; flex: none; inline-size: 7px; block-size: 7px; border: 1px solid var(--color-control-border); border-radius: 50%; }',
    '.nt-paper > i[data-on="true"]::before { background: var(--color-primary); border-color: var(--color-primary); }',
    '.nt-card > strong { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }',
    '.nt-card > small { font-size: 11px; color: var(--color-muted-text); }',

    // The editor: tabs, the format bar, the page, the status bar.
    '.nt-editor { display: flex; flex-direction: column; min-inline-size: 0; min-block-size: 0; background: var(--color-background); }',
    '.nt-tabs { flex: none; display: flex; align-items: stretch; min-block-size: 29px; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-surface)); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.nt-tab { position: relative; display: flex; align-items: center; flex: 1 1 0; min-inline-size: 0; max-inline-size: 15rem; border-inline-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-muted-text); transition: background-color 0.12s ease-out; }',
    '.nt-tab:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.nt-tab[data-on="true"] { background: var(--color-background); color: var(--color-on-surface); }',
    '.nt-tab > .nt-tab-key { flex: 1; min-inline-size: 0; block-size: 100%; padding-block: 0; padding-inline: 26px 10px; border: 0; background: none; font-size: 12px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: default; }',
    '.nt-tab[data-on="true"] > .nt-tab-key { font-weight: 600; }',
    '.nt-tab-x { position: absolute; inset-inline-start: 5px; display: grid; place-items: center; inline-size: 17px; block-size: 17px; padding: 0; border: 0; border-radius: 4px; background: none; opacity: 0; cursor: default; transition: opacity 0.12s ease-out; }',
    '.nt-tab-x:hover { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.nt-tab:hover .nt-tab-x, .nt-tab[data-on="true"] .nt-tab-x, .nt-tab-x:focus-visible { opacity: 1; }',
    '.nt-tab-x .dv-glyph { inline-size: 11px; block-size: 11px; }',
    '.nt-back { display: none; align-self: center; margin-inline: 4px; }',
    '.nt-tabs[data-solo="true"] { display: none; }',
    '.nt-back .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.nt-main[data-layout="gallery"][data-view="editor"] .nt-back { display: inline-grid; }',
    '.nt-main[data-layout="gallery"][data-view="editor"] .nt-tabs[data-solo="true"] { display: flex; }',
    '.nt-fmt { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 3px 10px; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.nt-fmt > .nt-tool { inline-size: 28px; block-size: 26px; font-family: var(--font-heading); font-size: 14px; font-weight: 700; }',
    '.nt-fmt > .nt-tool[data-f="i"] { font-style: italic; }',
    '.nt-fmt > .nt-tool[data-f="u"] { text-decoration: underline; }',
    '.nt-sep { inline-size: 1px; block-size: 16px; margin-inline: 4px; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.nt-sharewrap { position: relative; display: flex; align-items: center; gap: 6px; margin-inline-start: auto; }',
    '.nt-faces { display: flex; }',
    '.nt-faces > .nt-avatar { inline-size: 20px; block-size: 20px; font-size: 10px; border: 1.5px solid var(--color-background); }',
    '.nt-faces > .nt-avatar + .nt-avatar { margin-inline-start: -6px; }',
    '.nt-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; border-radius: 50%; font-size: 11px; font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.nt-page { flex: 1; min-block-size: 0; overflow-y: auto; padding: 12px 24px 24px; }',
    '.nt-page > * + * { margin-block-start: 10px; }',
    '.nt-stamp { margin: 0; text-align: center; font-size: 11px; color: var(--color-muted-text); }',
    '.nt-titlein { display: block; inline-size: 100%; padding: 0; border: 0; border-radius: 4px; background: none; color: var(--color-on-surface); font-family: var(--font-heading); font-size: 22px; font-weight: 700; line-height: 1.3; }',
    '.nt-bodyin { display: block; inline-size: 100%; min-block-size: 3em; padding: 0; border: 0; border-radius: 4px; background: none; color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); resize: none; field-sizing: content; }',
    '.nt-titlein:focus-visible, .nt-bodyin:focus-visible { outline: 2px solid color-mix(in srgb, var(--color-focus-ring) 45%, transparent); outline-offset: 4px; }',
    '.nt-titlein[readonly], .nt-bodyin[readonly] { color: var(--color-muted-text); }',
    '.nt-banner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-radius: 9px; background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); font-size: 12px; }',
    '.nt-checks { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.nt-check { display: flex; align-items: center; gap: 8px; inline-size: 100%; padding: 3px 0; border: 0; background: none; text-align: start; cursor: default; }',
    '.nt-check[aria-checked="true"] > span:last-child { color: var(--color-muted-text); text-decoration: line-through; }',
    '.nt-box { display: inline-grid; place-items: center; flex: none; inline-size: 17px; block-size: 17px; border: 1.5px solid var(--color-control-border); border-radius: 50%; transition: background-color 0.15s ease-out; }',
    '.nt-check[aria-checked="true"] .nt-box { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.nt-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.nt-attach { display: inline-flex; align-items: center; gap: 8px; max-inline-size: 100%; padding: 6px 10px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 9px; font-size: 12px; }',
    '.nt-attach .dv-glyph { inline-size: 22px; block-size: 22px; color: var(--color-danger); }',
    '.nt-attach > span { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.nt-attach small { color: var(--color-muted-text); }',
    '.nt-status { flex: none; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 12px; padding: 3px 12px; font-size: 11px; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-surface) 55%, var(--color-background)); border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.nt-sync { display: inline-flex; align-items: center; gap: 5px; }',
    '.nt-sync::before { content: ""; inline-size: 6px; block-size: 6px; border-radius: 50%; background: var(--color-success); transition: background-color 0.2s; }',
    '.nt-sync[data-state="busy"]::before { background: var(--color-warning); }',
    '.nt-sync[data-state="edited"]::before { background: var(--color-muted-text); }',
    '.nt-facts { display: flex; flex-wrap: wrap; gap: 12px; font-variant-numeric: tabular-nums; }',

    // Popovers and menus inside the window (the note's menu takes the menu bar's look).
    '.nt-ctx { inset-block-start: auto; min-inline-size: 200px; max-inline-size: calc(100% - 8px); }',
    '.nt-ctx > small { display: block; padding: 4px 10px 2px; font-size: 11px; color: var(--color-muted-text); }',
    '.nt-ctx .dv-menu-item[data-danger="true"] { color: var(--color-danger); }',
    '.nt-ctx .dv-menu-item[data-danger="true"]:hover, .nt-ctx .dv-menu-item[data-danger="true"]:focus-visible { background: var(--color-danger); color: var(--color-background); }',
    '.nt-pop { position: absolute; z-index: 30; inset-block-start: calc(100% + 8px); inset-inline-end: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; inline-size: min(18rem, 80cqi); padding: 14px; border-radius: 12px; background: color-mix(in srgb, var(--color-background) 92%, transparent); -webkit-backdrop-filter: blur(30px); backdrop-filter: blur(30px); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); box-shadow: 0 16px 40px -10px color-mix(in srgb, var(--color-neutral-950) 40%, transparent); font-size: 12px; }',
    '.nt-pop[data-enter="true"] { animation: dv-pop-in 0.18s cubic-bezier(0.2, 0.8, 0.3, 1.2); }',
    '.nt-pop h3 { margin: 0; font-size: 13px; overflow-wrap: anywhere; }',
    '.nt-linkrow { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.nt-linkrow > span { flex: 1 1 8rem; min-inline-size: 0; overflow: hidden; padding: 4px 8px; border-radius: 6px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-muted-text); text-overflow: ellipsis; white-space: nowrap; }',
    '.nt-people { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }',
    '.nt-people > li { display: flex; align-items: center; gap: 8px; }',
    '.nt-people > li > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.nt-people small { color: var(--color-muted-text); }',
    '.nt-invite { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.nt-field { flex: 1 1 8rem; min-inline-size: 0; padding: 3px 7px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 20%, transparent); border-radius: 6px; background: var(--color-background); color: var(--color-on-surface); font-size: 13px; }',
    '.nt-field[aria-invalid="true"] { border-color: var(--color-danger); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-danger) 25%, transparent); }',
    // Push buttons in the macOS way (the default one is the identity's own button).
    '.nt-push { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-block-size: 24px; padding: 2px 12px; border: 0; border-radius: 6px; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 26%, transparent), 0 1px 1.5px color-mix(in srgb, var(--color-on-surface) 14%, transparent); font-size: 13px; cursor: default; }',
    '.nt-push:active { background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-background)); }',
    '.nt-push[data-danger="true"] { background: var(--color-danger); color: var(--color-background); box-shadow: none; font-weight: 600; }',
    // Sheets over the window.
    '.nt-dim { position: absolute; z-index: 40; inset: 44px 0 0; background: color-mix(in srgb, var(--color-neutral-950) 16%, transparent); }',
    '.nt-dim[data-enter="true"] { animation: dv-fade 0.2s ease-out; }',
    '.nt-sheet { position: absolute; z-index: 41; inset-block-start: 52px; inset-inline: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; inline-size: min(23rem, calc(100% - 24px)); max-block-size: calc(100% - 60px); overflow-y: auto; margin-inline: auto; padding: 18px 20px 16px; border-radius: 14px; background: var(--color-background); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 24%, transparent), 0 22px 50px -12px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.nt-sheet[data-enter="true"] { animation: nt-drop 0.25s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes nt-drop { from { opacity: 0; transform: translateY(-14px); } }',
    '.nt-sheet h2 { margin: 0; font-size: 13px; font-weight: 700; overflow-wrap: anywhere; }',
    '.nt-sheet p { margin: 0; color: var(--color-muted-text); font-size: 12px; }',
    '.nt-sheet .nt-appicon { inline-size: 44px; block-size: 44px; border-radius: 11px; }',
    '.nt-sheet .nt-appicon .dv-glyph { inline-size: 26px; block-size: 26px; }',
    '.nt-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }',
    '.nt-form { display: grid; grid-template-columns: max-content minmax(0, 1fr); align-items: center; gap: 10px 12px; }',
    '.nt-form > label, .nt-form > .nt-label { justify-self: end; font-size: 13px; }',
    '.nt-form > .nt-label { align-self: start; padding-block-start: 1px; }',
    '.nt-form .nt-field, .nt-form .nt-pop-select { inline-size: 100%; font-size: 13px; padding-block: 3px; }',
    '.nt-hint { grid-column: 2; margin-block-start: -6px; font-size: 11px; color: var(--color-muted-text); }',
    '.nt-hint[data-bad="true"] { color: var(--color-danger); }',
    // The second window: settings, the keyboard shortcuts.
    '.nt-panel { position: absolute; z-index: 3; inset-block-start: 22px; inset-inline: 0; display: flex; flex-direction: column; inline-size: min(33rem, calc(100% - 32px)); max-block-size: calc(100% - 32px); margin-inline: auto; overflow: hidden; border-radius: 12px; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 28%, transparent), 0 24px 60px -12px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); font-size: 13px; }',
    '.nt-panel[data-front="false"] { z-index: 1; }',
    '.nt-panel[data-enter="true"] { animation: dv-open 0.25s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.nt-panelbar { position: relative; flex: none; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 5px; padding: 7px 12px 6px; background: var(--color-surface); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); user-select: none; }',
    '.nt-panelbar > .dv-lights { position: absolute; inset-block-start: 11px; inset-inline-start: 13px; }',
    '.nt-panelbar > strong { padding-inline: 64px; font-size: 13px; text-align: center; overflow-wrap: anywhere; }',
    '.nt-ptabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; }',
    '.nt-ptab { display: grid; justify-items: center; gap: 1px; min-inline-size: 66px; padding: 4px 8px 3px; border: 0; border-radius: 7px; background: none; color: var(--color-muted-text); font-size: 11px; cursor: default; transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.nt-ptab:hover { color: var(--color-on-surface); }',
    '.nt-ptab .dv-glyph { inline-size: 22px; block-size: 22px; }',
    '.nt-ptab[aria-selected="true"] { background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); color: var(--color-accent-text); }',
    '.nt-pbody { flex: 1; min-block-size: 0; overflow-y: auto; display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 18px 22px 20px; }',
    '.nt-checkrow { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 7px; align-items: start; }',
    '.nt-checkrow > input { margin: 2px 0 0; accent-color: var(--color-primary); }',
    '.nt-checkrow > small { grid-column: 2; font-size: 11px; color: var(--color-muted-text); }',
    '.nt-stack { display: grid; gap: 8px; }',
    '.nt-themes { display: flex; flex-wrap: wrap; gap: 12px; }',
    '.nt-theme { display: grid; justify-items: center; gap: 4px; padding: 0; border: 0; background: none; font-size: 12px; cursor: default; }',
    '.nt-theme > i { display: grid; grid-template-columns: 30% 1fr; gap: 3px; inline-size: 66px; block-size: 44px; padding: 5px; border-radius: 7px; background: var(--color-neutral-50); border: 1px solid var(--color-neutral-200); transition: box-shadow 0.15s ease-out; }',
    '.nt-theme > i::before, .nt-theme > i::after { content: ""; border-radius: 2px; background: var(--color-neutral-200); }',
    '.nt-theme[data-t="1"] > i { background: var(--color-neutral-900); border-color: var(--color-neutral-800); }',
    '.nt-theme[data-t="1"] > i::before, .nt-theme[data-t="1"] > i::after { background: var(--color-neutral-700); }',
    '.nt-theme[data-t="2"] > i { background: linear-gradient(135deg, var(--color-neutral-50) 50%, var(--color-neutral-900) 50%); }',
    '.nt-theme[aria-checked="true"] > i { box-shadow: 0 0 0 3px var(--color-primary); }',
    '.nt-theme[aria-checked="true"] { font-weight: 600; }',
    '.nt-slider { display: flex; align-items: center; gap: 8px; }',
    '.nt-slider > input { flex: 1; min-inline-size: 0; accent-color: var(--color-primary); }',
    '.nt-slider > span { font-family: var(--font-heading); color: var(--color-muted-text); }',
    '.nt-slider > span:last-of-type { font-size: 18px; }',
    '.nt-slider > output { min-inline-size: 4.2em; text-align: center; font-size: 12px; font-variant-numeric: tabular-nums; }',
    '.nt-sample { margin: 0; padding: 10px 12px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); line-height: var(--line-height); overflow-wrap: anywhere; }',
    '.nt-account { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px; border-radius: 10px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.nt-account > .nt-avatar { inline-size: 44px; block-size: 44px; font-size: 18px; }',
    '.nt-account > span { display: grid; flex: 1 1 10rem; min-inline-size: 0; }',
    '.nt-account small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.nt-plan { padding-inline: 8px; border-radius: 999px; font-size: 11px; font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 13%, transparent); }',
    '.nt-row-keys { display: flex; flex-wrap: wrap; gap: 8px; }',
    '.nt-keys { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.nt-keys > li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding: 5px 2px; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.nt-keys > li.nt-keyhead { padding-block-start: 10px; border: 0; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.nt-keys kbd { font: inherit; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    // The Help menu's search field (in the kit's menu).
    '.nt-helpfind { display: flex; align-items: center; gap: 6px; margin: 1px 1px 5px; padding-inline: 8px; block-size: 26px; border-radius: 7px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-muted-text); }',
    '.nt-helpfind:focus-within { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-focus-ring) 60%, transparent); }',
    '.nt-helpfind .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.nt-helpfind input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; color: var(--color-on-surface); }',
    '.nt-helphead { display: block; padding: 2px 8px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.dv-menu .nt-found > .dv-menu-label + small { margin-inline-start: 18px; color: var(--color-muted-text); font-size: 11px; }',
    '.dv-menu .nt-found:hover small, .dv-menu .nt-found:focus-visible small { color: inherit; }',
    '.dv-menu[data-still="true"] { animation: none; }',
    // Notifications in the corner of the screen.
    '.nt-toast { position: absolute; z-index: 75; inset-block-start: 36px; inset-inline-end: 12px; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; inline-size: min(22rem, calc(100% - 24px)); padding: 10px 12px; border-radius: 16px; background: color-mix(in srgb, var(--color-background) 84%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); box-shadow: 0 14px 36px -10px color-mix(in srgb, var(--color-neutral-950) 40%, transparent); font-size: 12px; }',
    '.nt-toast[data-enter="true"] { animation: nt-drop 0.35s cubic-bezier(0.2, 0.8, 0.3, 1.1); }',
    '.dv-mac[data-win="full"] .nt-toast { inset-block-start: 10px; }',
    '.nt-toast > span:nth-child(2) { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.nt-toast strong { font-size: 12px; }',
    '.nt-appicon { inline-size: 34px; block-size: 34px; border-radius: 9px; }',
    '.nt-appicon .dv-glyph { inline-size: 20px; block-size: 20px; }',

    // The desktop app shell (part B2). Windows and the neutral look: the settings window's close key at the end of its
    // bar, Windows corners; on Windows the notification is a toast over the taskbar at the bottom end.
    '.nt-panelbar > .dk-controls { position: absolute; inset-block-start: 0; inset-inline-end: 0; }',
    '.nt-panelbar > .dk-controls .wn-ctl { min-block-size: 34px; }',
    '.dv-win11 .nt-panel { border-radius: 8px; }',
    '.dv-win11 .nt-panelbar > strong { justify-self: start; padding-inline: 2px 56px; }',
    '.nt-panel:has(.dk-controls) .wn-ctl--close { border-start-end-radius: inherit; }',
    '.dv-win11 .nt-toast { inset-block-start: auto; inset-block-end: 60px; border-radius: 8px; }',
    '.dv-win11[data-win="full"] .nt-toast { inset-block-end: 58px; }',
    // Compact: tighter rows in the sidebar and the notes list.
    '.dk-win[data-density="compact"] .nt-row { min-block-size: 24px; padding-block: 1px; }',
    '.dk-win[data-density="compact"] .nt-note { padding-block: 4px; }',
    '.dk-win[data-density="compact"] .nt-group { margin-block: 6px 2px; }',
    '.dk-win[data-density="compact"] .nt-tabs { min-block-size: 25px; }',

    // Narrower: the notes list and the open note take turns (a back key returns to the list).
    '@container scene (max-width: 52rem) {',
    '  .nt-main[data-layout="list"][data-list="true"] { grid-template-columns: minmax(0, 1fr); }',
    '  .nt-main[data-layout="list"][data-list="true"][data-view="list"] > .nt-editor, .nt-main[data-layout="list"][data-list="true"][data-view="editor"] > .nt-list { display: none; }',
    '  .nt-main[data-layout="list"][data-list="true"][data-view="editor"] .nt-back { display: inline-grid; }',
    '  .nt-main[data-layout="list"][data-list="true"][data-view="editor"] .nt-tabs[data-solo="true"] { display: flex; }',
    '  .nt-search { flex-basis: 9rem; }',
    '}',
    // A phone: the kit hides the sidebar and the menus; the folders open over the window from the toolbar.
    '@container scene (max-width: 34rem) {',
    '  .nt-sidekey, .nt-seg, .nt-bar > [data-k="trash"], .nt-title > span { display: none; }',
    '  .nt-drawerkey { display: inline-grid; }',
    '  .nt-win .dv-sidebar { display: none; }',
    '  .nt-title { padding-inline: 2px; }',
    '  .nt-search { flex-basis: 6.5rem; min-inline-size: 4.5rem; margin-inline-start: 0; }',
    '  .nt-win[data-drawer="true"] .dv-sidebar { display: flex; position: absolute; z-index: 20; inset-block: 0; inset-inline-start: 0; inline-size: min(16rem, 86%); box-shadow: 0 0 30px -6px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '  .nt-win[data-drawer="true"] .nt-drawerdim { display: block; }',
    '  .nt-page { padding: 10px 14px 18px; }',
    '  .nt-fmt { padding-inline: 6px; }',
    '  .nt-faces { display: none; }',
    '  .nt-panel { inset: 0; inline-size: auto; max-block-size: none; border-radius: 0; }',
    '  .nt-pbody { padding: 14px; }',
    '  .nt-form { grid-template-columns: minmax(0, 1fr); gap: 6px; }',
    '  .nt-form > label, .nt-form > .nt-label { justify-self: start; font-weight: 600; }',
    '  .nt-hint { grid-column: 1; margin-block-start: -2px; }',
    '  .nt-sheet { inline-size: calc(100% - 16px); padding: 14px; }',
    '  .nt-toast { inset-inline: 8px; inline-size: auto; }',
    '  .dv-win11 .nt-toast { inset-block-end: 8px; }',
    '  .nt-gallery { padding-inline: 10px; }',
    '}'
  ].join('\n');

  // data-k → its node in the latest drawing (handlers of an older drawing reach the new nodes through it).
  var made = {};
  var deskNode = null; // the latest drawing's desktop (the kit's own keys are found in it)
  var pending = false; // a click closed a popover without drawing anything yet
  var pointer = null; // where the pointer was last seen moving over the desktop
  // What each state had open in its previous drawing (only what opens animates; reopening applies the settings).
  var memo = typeof WeakMap === 'function' ? new WeakMap() : null;

  // The notes as the app starts: n is the sample note (its text in TEXT), title and body the user's own once typed;
  // day is how many days ago the note was edited. The kit keeps its own keys (dv…) in this object too.
  function start() {
    return {
      notes: [
        { id: 1, n: 0, folder: 'work', tag: 0, day: 1, pinned: true, checks: [true, true, false] },
        { id: 2, n: 1, folder: 'personal', tag: 1, day: 3, pinned: false, checks: [] },
        { id: 3, n: 2, folder: 'personal', tag: -1, day: 4, pinned: false, checks: [false, true, false] },
        { id: 4, n: 3, folder: 'work', tag: 2, day: 6, pinned: false, checks: [] },
        { id: 5, n: 4, folder: 'archive', tag: -1, day: 12, pinned: false, checks: [] }
      ],
      folders: [],
      next: 6,
      nextFolder: 1,
      folder: 'all',
      tag: -1,
      q: '',
      sort: 0,
      layout: 'list',
      tabs: [1, 2],
      active: 1,
      view: 'list',
      side: true,
      list: true,
      drawer: false,
      zoom: 1,
      fmt: { b: false, i: false, u: false, c: true },
      share: false,
      invited: [],
      invite: '',
      ctxMenu: null,
      sheet: null,
      panel: null,
      paneTab: 0,
      front: 'panel',
      panelFrom: null,
      renaming: null,
      opts: { theme: 2, size: 14, spell: true, auto: true, words: true, start: 0, spellLang: -1, plan: 0, out: false },
      toast: null,
      tick: 0,
      past: [],
      future: [],
      lastAct: '',
      saving: false,
      dirty: false,
      typed: 0,
      helpQ: ''
    };
  }

  function fill(s, values) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : '';
    });
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var I = T.items;
    // The identity's desktop app shell (ctx.desk, add-ons batch 7, part B2): a Mac (today's look), Windows or the
    // neutral look. The menu bar holds the system's menu and the app's before this app's menus on a Mac (File is the
    // third, dv-menu-2); on Windows the window's own menu bar starts with File (dv-menu-0).
    var DK = ctx.desk;
    var PT = DK.parts;
    var onWin = DK.platform === 'windows';
    var FIRST = DK.menuBase;
    var HELP = FIRST + 5;
    // The sidebar as the shell says (none: hidden until View › Sidebar shows it), then as the user leaves it.
    if (S.sideShell !== PT.sidebar) {
      S.sideShell = PT.sidebar;
      S.side = PT.sidebar !== 'none';
    }
    made = {};
    pending = false;
    var prev = (memo && memo.get(S)) || {};
    var now = {};
    if (memo) memo.set(S, now);
    var win = S.dvWin === 'min' || S.dvWin === 'full' || S.dvWin === 'closed' ? S.dvWin : 'open';
    var shown = win === 'open' || win === 'full';
    now.win = win;
    now.menu = S.dvMenu;
    // The window opens again after a close: as the settings say.
    var focusLater = null;
    if (prev.win === 'closed' && shown) opening();
    if (S.dvMenu !== HELP) S.helpQ = '';
    if (!known(S.folder)) S.folder = 'all';
    if (S.active && !note(S.active)) S.active = null;

    /* ------------------------------------------------------------ helpers */

    function entering(name, on) {
      if (on) now[name] = true;
      return !!on && !prev[name] && ctx.live;
    }
    function k(node, name) {
      node.setAttribute('data-k', name);
      made[name] = node;
      return node;
    }
    // Focus the first of these keys that is on screen in the latest drawing (the kit's keys too).
    function focusK() {
      for (var i = 0; i < arguments.length; i++) {
        var name = arguments[i];
        if (!name) continue;
        var n = made[name];
        if (!n || !n.isConnected) n = deskNode && deskNode.querySelector('[data-k="' + name + '"]');
        if (n && n.isConnected && n.getClientRects().length) {
          n.focus();
          return true;
        }
      }
      return false;
    }
    function setThen(patch) {
      ctx.set(patch);
      focusK.apply(null, Array.prototype.slice.call(arguments, 1));
    }
    function key(tag, cls, text, name) {
      var b = el(tag || 'button', cls, text);
      if (b.tagName === 'BUTTON') b.type = 'button';
      if (name) k(b, name);
      return b;
    }
    function glyph(name) {
      var paths = GLYPHS[name];
      if (!paths) return H.devices ? H.devices.glyph(name) : el('span');
      var span = el('span', 'dv-glyph');
      span.setAttribute('aria-hidden', 'true');
      if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      paths.forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        var solid = d.charAt(0) === '*';
        p.setAttribute('d', solid ? d.slice(1) : d);
        p.setAttribute('fill', solid ? 'currentColor' : 'none');
        if (!solid) {
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', '1.8');
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
        }
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    function tool(name, label, kname, fn) {
      var b = key('button', 'nt-tool', null, kname);
      b.setAttribute('aria-label', label);
      b.title = label;
      b.appendChild(glyph(name));
      if (fn) b.addEventListener('click', fn);
      return b;
    }
    function avatar(letter) {
      return el('span', 'nt-avatar', letter);
    }
    function appIcon(cls) {
      var t = el('span', 'dv-tile dv-tile--primary nt-appicon' + (cls ? ' ' + cls : ''));
      t.appendChild(glyph('notes'));
      return t;
    }
    function plural(forms, n) {
      var cat = 'zero';
      if (n !== 0) {
        cat = 'other';
        try {
          cat = new Intl.PluralRules(ctx.lang).select(n);
        } catch (e) {
          /* an old browser: the general form */
        }
      }
      return fill(forms[cat] || forms.other, { n: ctx.num(n) });
    }
    function note(id) {
      for (var i = 0; i < S.notes.length; i++) if (S.notes[i].id === id) return S.notes[i];
      return null;
    }
    function sample(n) {
      return n.n >= 0 ? T.notes[n.n] : null;
    }
    function titleOf(n) {
      var t = typeof n.title === 'string' ? n.title : sample(n) ? sample(n)[0] : '';
      if (!t.trim()) t = T.untitled;
      return n.copy ? t + ' ' + T.copySuffix : t;
    }
    function bodyOf(n) {
      return typeof n.body === 'string' ? n.body : sample(n) ? sample(n)[1] : '';
    }
    function dateOf(n) {
      return n.day === 0 ? T.today : ctx.num(29 - n.day) + ' ' + T.month;
    }
    function words(text) {
      var t = text.replace(/^(• |[0-9٠-٩]+\. )/gm, '').trim();
      return t ? t.split(/\s+/).length : 0;
    }
    // The folders: the app's, the user's own, then Recently Deleted.
    function folders() {
      var list = T.folders.map(function (f) {
        return { id: f[0], name: f[1] };
      });
      S.folders.forEach(function (f) {
        list.push({ id: f.id, name: f.name.trim() || T.newFolder, own: true });
      });
      list.push({ id: 'trash', name: T.trash });
      return list;
    }
    function known(id) {
      if (id === 'all' || id === 'trash') return true;
      for (var i = 0; i < T.folders.length; i++) if (T.folders[i][0] === id) return true;
      for (var j = 0; j < S.folders.length; j++) if (S.folders[j].id === id) return true;
      return false;
    }
    function folderName(id) {
      var all = folders();
      for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i].name;
      return '';
    }
    function countIn(id) {
      return S.notes.filter(function (n) {
        if (id === 'trash') return !!n.deleted;
        return !n.deleted && (id === 'all' || n.folder === id);
      }).length;
    }
    function shownNotes() {
      var q = S.q.trim().toLowerCase();
      var list = S.notes.filter(function (n) {
        if (S.folder === 'trash') {
          if (!n.deleted) return false;
        } else if (n.deleted || (S.folder !== 'all' && n.folder !== S.folder)) return false;
        if (S.tag >= 0 && n.tag !== S.tag) return false;
        if (q && (titleOf(n) + ' ' + bodyOf(n)).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      list.sort(function (a, b) {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (S.sort === 2) return titleOf(a).localeCompare(titleOf(b), ctx.lang);
        return S.sort === 0 ? a.day - b.day || b.id - a.id : b.day - a.day || a.id - b.id;
      });
      return list;
    }
    // Pinned, then by how long ago (by title: one group).
    function grouped(list) {
      var out = [];
      function add(label, n) {
        var g = out[out.length - 1];
        if (!g || g.label !== label) out.push((g = { label: label, items: [] }));
        g.items.push(n);
      }
      list.forEach(function (n) {
        if (n.pinned) add(T.groups[0], n);
        else if (S.sort === 2) add(T.groups[4], n);
        else add(T.groups[n.day === 0 ? 1 : n.day <= 7 ? 2 : 3], n);
      });
      return out;
    }

    /* ------------------------------------------------------------ what the user does */

    function snap() {
      return JSON.stringify({
        notes: S.notes,
        folders: S.folders,
        tabs: S.tabs,
        active: S.active,
        next: S.next,
        nextFolder: S.nextFolder,
        fmt: S.fmt
      });
    }
    // Before a change: what Undo puts back (a run of typing in one note is one step).
    function remember(what, id) {
      var last = S.past[S.past.length - 1];
      if (what === 'typing' && last && last.what === 'typing' && last.id === id && S.lastAct === 'typing') return;
      S.past.push({ what: what, id: id || 0, snap: snap() });
      if (S.past.length > 40) S.past.shift();
      S.future = [];
      S.lastAct = what;
    }
    function putBack(s) {
      var o = JSON.parse(s);
      Object.keys(o).forEach(function (key) {
        S[key] = o[key];
      });
    }
    function undo(focus) {
      var step = S.past.pop();
      if (!step) return;
      S.future.push({ what: step.what, id: step.id, snap: snap() });
      putBack(step.snap);
      S.lastAct = 'undo';
      S.toast = null;
      setThen({}, focus, step.id ? 'note-' + step.id : null);
    }
    function redo(focus) {
      var step = S.future.pop();
      if (!step) return;
      S.past.push({ what: step.what, id: step.id, snap: snap() });
      putBack(step.snap);
      S.lastAct = 'redo';
      setThen({}, focus);
    }
    // A notification; then the focus goes to the first of the keys named after o that is on screen.
    function toast(m, o) {
      o = o || {};
      S.tick++;
      var t = S.tick;
      S.toast = { m: m, undo: !!o.undo, t: t, f: o.f || '', fid: o.fid || '' };
      setThen.apply(null, [{}].concat(Array.prototype.slice.call(arguments, 2)));
      ctx.later(o.undo ? 6000 : 3500, function (s) {
        if (s.toast && s.toast.t === t) s.toast = null;
      });
    }
    function typedNow() {
      S.typed++;
      var t = S.typed;
      if (!S.opts.auto) {
        S.dirty = true;
        S.saving = false;
        return;
      }
      S.saving = true;
      ctx.later(900, function (s) {
        if (s.typed === t) s.saving = false;
      });
    }
    function makeNote() {
      remember('create');
      var id = S.next++;
      var folder = S.folder === 'all' || S.folder === 'trash' ? 'personal' : S.folder;
      S.notes.unshift({
        id: id,
        n: -1,
        title: '',
        body: '',
        folder: folder,
        tag: -1,
        day: 0,
        pinned: false,
        checks: []
      });
      if (S.folder === 'trash') S.folder = 'all';
      S.q = '';
      S.tag = -1;
      S.tabs = S.tabs.concat([id]);
      S.active = id;
      S.view = 'editor';
      S.ctxMenu = null;
      S.drawer = false;
      S.share = false;
      return id;
    }
    function create() {
      makeNote();
      setThen({}, 'title');
    }
    function opening() {
      var o = S.opts.start;
      if (o === 1) {
        makeNote();
        focusLater = 'title';
      } else if (o === 2) {
        S.folder = 'all';
        S.tag = -1;
        S.q = '';
        S.view = 'list';
        S.active = null;
      }
    }
    function newFolder() {
      remember('folder');
      var id = 'f' + S.nextFolder++;
      S.folders.push({ id: id, name: '' });
      setThen({ renaming: id, folder: id, side: true, drawer: true, view: 'list', q: '', tag: -1 }, 'rename');
    }
    function commitRename() {
      var id = S.renaming;
      S.renaming = null;
      S.drawer = false;
      return id;
    }
    // Open a note in its tab (the list and the note take turns on a narrow window); select: only show it (arrows).
    function open(id, focus, select) {
      var tabs = S.tabs.indexOf(id) === -1 ? S.tabs.concat([id]) : S.tabs;
      S.lastAct = 'open';
      var patch = { tabs: tabs, active: id, ctxMenu: null, drawer: false, share: false };
      if (!select) patch.view = 'editor';
      setThen(patch, focus || 'note-' + id, 'card-' + id, 'title');
    }
    function closeTab(id) {
      var i = S.tabs.indexOf(id);
      var tabs = S.tabs.filter(function (t) {
        return t !== id;
      });
      var active = S.active === id ? (tabs.length ? tabs[Math.max(0, i - 1)] : null) : S.active;
      setThen({ tabs: tabs, active: active, share: false }, active ? 'tab-' + active : 'new-empty', 'search');
    }
    function stepTab(d, from) {
      if (S.tabs.length < 2) return;
      var i = S.tabs.indexOf(S.active);
      var to = S.tabs[(i + d + S.tabs.length) % S.tabs.length];
      setThen({ active: to, view: 'editor', share: false }, from || 'tab-' + to);
    }
    function dropFromTabs(id) {
      var i = S.tabs.indexOf(id);
      if (i === -1) return;
      S.tabs.splice(i, 1);
      if (S.active === id) S.active = S.tabs.length ? S.tabs[Math.max(0, i - 1)] : null;
    }
    function duplicate(id, focus) {
      var n = note(id);
      if (!n) return;
      remember('dup', id);
      var copy = JSON.parse(JSON.stringify(n));
      copy.id = S.next++;
      copy.copy = true;
      copy.pinned = false;
      copy.day = 0;
      S.notes.splice(S.notes.indexOf(n) + 1, 0, copy);
      S.ctxMenu = null;
      toast('duplicated', {}, focus || 'note-' + copy.id);
    }
    // Delete: to Recently Deleted, undone from the notification.
    function trash(id, focus) {
      var n = note(id);
      if (!n || n.deleted) return;
      var list = shownNotes();
      var at = list.indexOf(n);
      var after = list[at + 1] || list[at - 1];
      remember('del', id);
      n.deleted = true;
      n.pinned = false;
      dropFromTabs(id);
      S.ctxMenu = null;
      S.share = false;
      toast('deleted', { undo: true }, focus || (after ? 'note-' + after.id : null), 'search');
    }
    function recover(id) {
      var n = note(id);
      if (!n) return;
      remember('recover', id);
      n.deleted = false;
      S.ctxMenu = null;
      toast('recovered', {}, 'note-' + id);
    }
    // Deleted for good: nothing can bring it back, not even Undo.
    function erase(id) {
      var n = note(id);
      if (!n) return;
      S.notes.splice(S.notes.indexOf(n), 1);
      dropFromTabs(id);
      S.past = [];
      S.future = [];
      S.sheet = null;
      toast('erased', {}, 'search');
    }
    function pin(n) {
      remember('pin', n.id);
      n.pinned = !n.pinned;
      S.ctxMenu = null;
      toast(n.pinned ? 'pinned' : 'unpinned', {}, 'note-' + n.id);
    }
    function moveTo(n, fid) {
      remember('move', n.id);
      n.folder = fid;
      S.ctxMenu = null;
      toast('moved', { fid: fid }, 'note-' + n.id, 'search');
    }
    function editable() {
      var c = S.active ? note(S.active) : null;
      return c && !c.deleted ? c : null;
    }
    function format(f, from) {
      return function () {
        if (!editable()) return;
        remember('format');
        S.fmt[f] = !S.fmt[f];
        setThen({}, from || 'fmt-' + f);
      };
    }
    function listKind(n) {
      var lines = bodyOf(n)
        .split('\n')
        .filter(function (l) {
          return l.trim();
        });
      if (!lines.length) return '';
      if (
        lines.every(function (l) {
          return l.indexOf('• ') === 0;
        })
      )
        return 'bullets';
      if (
        lines.every(function (l) {
          return /^[0-9٠-٩]+\. /.test(l);
        })
      )
        return 'numbers';
      return '';
    }
    function listify(kind, from) {
      return function () {
        var n = editable();
        if (!n) return;
        remember('list', n.id);
        var on = listKind(n) === kind;
        var i = 0;
        n.body = bodyOf(n)
          .split('\n')
          .map(function (l) {
            var t = l.replace(/^(• |[0-9٠-٩]+\. )/, '');
            if (on || !t.trim()) return t;
            i++;
            return kind === 'bullets' ? '• ' + t : ctx.num(i, { useGrouping: false }) + '. ' + t;
          })
          .join('\n');
        typedNow();
        setThen({}, from || 'fmt-' + kind);
      };
    }
    function find() {
      setThen({ view: 'list', list: true, drawer: false, ctxMenu: null }, 'search');
    }
    function zoom(d, from) {
      var z = d === 0 ? 1 : Math.max(0.8, Math.min(1.6, Math.round((S.zoom + d) * 10) / 10));
      setThen({ zoom: z }, from);
    }
    function save(from) {
      if (!S.dirty) return;
      setThen({ dirty: false, saving: false }, from, 'body');
    }
    function copyLink(from) {
      if (!S.active) return;
      S.share = false;
      toast('copied', {}, from);
    }
    function openSheet(kind, from) {
      var c = S.active ? note(S.active) : null;
      if (!c) return;
      var first = kind === 'export' ? 'ex-name' : kind === 'print' ? 'pr-printer' : 'sheet-cancel';
      setThen(
        {
          sheet: {
            kind: kind,
            id: c.id,
            from: from || null,
            name: null,
            where: 0,
            printer: 0,
            copies: '1',
            bad: false
          },
          ctxMenu: null,
          share: false,
          dvWin: win === 'min' || win === 'closed' ? 'open' : S.dvWin
        },
        first
      );
    }
    function closeSheet() {
      var from = S.sheet && S.sheet.from;
      var id = S.sheet && S.sheet.id;
      setThen({ sheet: null }, from, 'note-' + id, 'title', 'search');
    }
    function openPanel(kind, tab, from) {
      var t = typeof tab === 'number' ? tab : S.paneTab;
      setThen(
        { panel: kind, paneTab: t, front: 'panel', panelFrom: from || null, ctxMenu: null, share: false },
        kind === 'prefs' ? 'ptab-' + t : 'panel-close'
      );
    }
    function closePanel() {
      setThen({ panel: null }, S.panelFrom, 'search', 'dv-reopen');
    }
    function openShare() {
      if (!editable()) return;
      setThen({ share: true, ctxMenu: null, view: 'editor' }, 'copy-link');
    }
    function showWin(from) {
      setThen({ dvWin: shown ? S.dvWin : 'open', front: 'main' }, from, 'search');
    }

    /* ------------------------------------------------------------ the menu bar's menus */

    function mk(i) {
      return 'dv-menu-' + (FIRST + i);
    }
    var cur = S.active ? note(S.active) : null;
    var edit = cur && !cur.deleted ? cur : null;
    var lastStep = S.past[S.past.length - 1];
    var nextStep = S.future[S.future.length - 1];
    var menus = [
      {
        label: T.menus.file,
        items: [
          { label: I.newNote, keys: '⌘N', run: create },
          { label: I.newFolder, keys: '⇧⌘N', run: newFolder },
          '-',
          {
            label: I.dup,
            keys: '⌘D',
            disabled: !edit,
            run: function () {
              if (edit) duplicate(edit.id);
            }
          },
          { label: I.share, disabled: !edit, run: openShare },
          '-',
          {
            label: I.save,
            keys: '⌘S',
            disabled: !S.dirty,
            run: function () {
              save(mk(0));
            }
          },
          {
            label: I.exportPdf,
            keys: '⌘E',
            disabled: !cur,
            run: function () {
              openSheet('export', mk(0));
            }
          },
          {
            label: I.print,
            keys: '⌘P',
            disabled: !cur,
            run: function () {
              openSheet('print', mk(0));
            }
          },
          '-',
          {
            label: I.close,
            keys: '⌘W',
            disabled: !shown,
            run: function () {
              setThen({ dvWin: 'closed', sheet: null, share: false }, 'dv-reopen');
            }
          }
        ]
      },
      {
        label: T.menus.edit,
        items: [
          {
            label: lastStep ? fill(I.undoWhat, { what: T.acts[lastStep.what] }) : I.undo,
            keys: '⌘Z',
            disabled: !lastStep,
            run: function () {
              undo(mk(1));
            }
          },
          {
            label: nextStep ? fill(I.redoWhat, { what: T.acts[nextStep.what] }) : I.redo,
            keys: '⇧⌘Z',
            disabled: !nextStep,
            run: function () {
              redo(mk(1));
            }
          },
          '-',
          {
            label: I.copyLink,
            keys: '⌥⌘L',
            disabled: !cur,
            run: function () {
              copyLink(mk(1));
            }
          },
          {
            label: I.del,
            keys: '⌫',
            disabled: !edit,
            run: function () {
              if (edit) trash(edit.id, null);
            }
          },
          '-',
          { label: I.find, keys: '⌘F', run: find }
        ]
      },
      {
        label: T.menus.format,
        items: [
          { label: I.bold, keys: '⌘B', checked: S.fmt.b, disabled: !edit, run: format('b', mk(2)) },
          { label: I.italic, keys: '⌘I', checked: S.fmt.i, disabled: !edit, run: format('i', mk(2)) },
          { label: I.underline, keys: '⌘U', checked: S.fmt.u, disabled: !edit, run: format('u', mk(2)) },
          '-',
          { label: I.checklist, keys: '⇧⌘L', checked: S.fmt.c, disabled: !edit, run: format('c', mk(2)) },
          {
            label: I.bullets,
            checked: !!edit && listKind(edit) === 'bullets',
            disabled: !edit,
            run: listify('bullets', mk(2))
          },
          {
            label: I.numbers,
            checked: !!edit && listKind(edit) === 'numbers',
            disabled: !edit,
            run: listify('numbers', mk(2))
          }
        ]
      },
      {
        label: T.menus.view,
        items: [
          {
            label: I.asList,
            checked: S.layout === 'list',
            run: function () {
              setThen({ layout: 'list', list: true }, mk(3));
            }
          },
          {
            label: I.asGallery,
            checked: S.layout === 'gallery',
            run: function () {
              setThen({ layout: 'gallery', view: 'list' }, mk(3));
            }
          },
          '-',
          {
            label: I.sidebar,
            keys: '⌃⌘S',
            checked: S.side,
            run: function () {
              setThen({ side: !S.side }, mk(3));
            }
          },
          {
            label: I.noteList,
            checked: S.list && S.layout === 'list',
            disabled: S.layout !== 'list',
            run: function () {
              setThen({ list: !S.list }, mk(3));
            }
          },
          '-'
        ]
          .concat(
            T.sorts.map(function (s, i) {
              return {
                label: fill(I.sortBy, { s: s }),
                checked: S.sort === i,
                run: function () {
                  setThen({ sort: i }, mk(3));
                }
              };
            })
          )
          .concat([
            '-',
            {
              label: I.bigger,
              keys: '⌘+',
              run: function () {
                zoom(0.1, mk(3));
              }
            },
            {
              label: I.smaller,
              keys: '⌘−',
              run: function () {
                zoom(-0.1, mk(3));
              }
            },
            {
              label: I.actual,
              keys: '⌘0',
              run: function () {
                zoom(0, mk(3));
              }
            },
            '-',
            {
              label: I.full,
              keys: '⌃⌘F',
              checked: win === 'full',
              run: function () {
                setThen({ dvWin: win === 'full' ? 'open' : 'full' }, 'search');
              }
            }
          ])
      },
      {
        label: T.menus.window,
        items: [
          {
            label: I.minimize,
            keys: '⌘M',
            disabled: !shown || win === 'full',
            run: function () {
              setThen({ dvWin: 'min' }, 'dv-reopen');
            }
          },
          '-',
          {
            label: I.prevTab,
            keys: '⇧⌘[',
            disabled: S.tabs.length < 2 || PT.tabs === 'off',
            run: function () {
              stepTab(-1, mk(4));
            }
          },
          {
            label: I.nextTab,
            keys: '⇧⌘]',
            disabled: S.tabs.length < 2 || PT.tabs === 'off',
            run: function () {
              stepTab(1, mk(4));
            }
          },
          '-',
          {
            label: cur ? titleOf(cur) : T.app,
            checked: shown && (!S.panel || S.front === 'main'),
            run: function () {
              showWin(mk(4));
            }
          }
        ].concat(
          S.panel
            ? [
                {
                  label: S.panel === 'prefs' ? T.prefs.tabs[S.paneTab] : T.keysTitle,
                  checked: S.front !== 'main',
                  run: function () {
                    openPanel(S.panel, S.paneTab, mk(4));
                  }
                }
              ]
            : []
        )
      },
      {
        label: T.menus.help,
        items: [
          {
            label: I.shortcuts,
            run: function () {
              openPanel('keys', null, mk(5));
            }
          },
          {
            label: I.about,
            run: function () {
              DK.about();
            }
          }
        ]
      }
    ];

    /* ------------------------------------------------------------ the toolbar */

    var list = shownNotes();
    var bar = el('div', 'nt-bar');
    var sideKey = tool('sidebar', T.tools.sidebar, 'side', function () {
      setThen({ side: !S.side }, 'side');
    });
    sideKey.classList.add('nt-sidekey');
    sideKey.setAttribute('aria-pressed', String(S.side));
    bar.appendChild(sideKey);
    var drawerKey = tool('sidebar', T.tools.folders, 'drawer', function () {
      setThen({ drawer: !S.drawer }, S.drawer ? 'drawer' : 'folder-' + S.folder);
    });
    drawerKey.classList.add('nt-drawerkey');
    drawerKey.setAttribute('aria-expanded', String(S.drawer));
    bar.appendChild(drawerKey);
    var title = el('div', 'nt-title');
    title.appendChild(el('strong', null, folderName(S.folder)));
    title.appendChild(el('span', null, plural(T.count, list.length)));
    bar.appendChild(title);
    var seg = el('div', 'nt-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', T.tools.views);
    [
      ['list', 'list', T.tools.list],
      ['gallery', 'grid', T.tools.gallery]
    ].forEach(function (v) {
      var b = tool(v[1], v[2], 'layout-' + v[0], function () {
        setThen({ layout: v[0], view: 'list', list: true }, 'layout-' + v[0]);
      });
      b.setAttribute('aria-pressed', String(S.layout === v[0]));
      seg.appendChild(b);
    });
    bar.appendChild(seg);
    var del = tool('trash', T.tools.del, 'trash', function () {
      if (edit) trash(edit.id, 'trash');
    });
    del.disabled = !edit;
    bar.appendChild(del);
    bar.appendChild(tool('compose', T.tools.compose, 'compose', create));
    var find1 = el('label', 'nt-search');
    find1.appendChild(glyph('search'));
    var q = k(el('input'), 'search');
    q.type = 'search';
    q.value = S.q;
    q.placeholder = T.tools.search;
    q.setAttribute('aria-label', T.tools.search);
    q.addEventListener('input', function () {
      ctx.set({ q: q.value, view: 'list' });
    });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && q.value) {
        e.preventDefault();
        ctx.set({ q: '' });
      } else if (e.key === 'ArrowDown' && list.length) {
        e.preventDefault();
        focusK('note-' + list[0].id, 'card-' + list[0].id);
      }
    });
    find1.appendChild(q);
    bar.appendChild(find1);

    /* ------------------------------------------------------------ the sidebar */

    var side = el('nav', 'nt-side');
    side.setAttribute('aria-label', T.tools.folders);
    side.setAttribute('data-scroll', 'side');
    var nb = ctx.button(I.newNote);
    k(nb, 'new');
    nb.addEventListener('click', create);
    side.appendChild(nb);
    side.appendChild(el('div', 'nt-head', T.heads[0]));
    var all = folders();
    all.forEach(function (f, fi) {
      if (S.renaming === f.id) {
        var r = el('div', 'nt-row');
        r.setAttribute('aria-current', 'true');
        r.appendChild(glyph('files'));
        var field = k(el('input', 'nt-rename'), 'rename');
        S.folders.forEach(function (x) {
          if (x.id === f.id) field.value = x.name;
        });
        field.placeholder = T.newFolder;
        field.setAttribute('aria-label', T.folderLabel);
        field.addEventListener('input', function () {
          S.folders.forEach(function (x) {
            if (x.id === f.id) x.name = field.value;
          });
          ctx.keep({});
        });
        field.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === 'Escape') {
            e.preventDefault();
            commitRename();
            setThen({}, 'folder-' + f.id);
          }
        });
        r.appendChild(field);
        side.appendChild(r);
        return;
      }
      var row = key('button', 'nt-row', null, 'folder-' + f.id);
      row.appendChild(glyph(f.id === 'trash' ? 'trash' : 'files'));
      row.appendChild(el('span', null, f.name));
      row.appendChild(el('span', 'nt-count', ctx.num(countIn(f.id))));
      row.setAttribute('aria-current', String(S.folder === f.id));
      row.addEventListener('click', function () {
        setThen({ folder: f.id, drawer: false, view: 'list', ctxMenu: null }, 'folder-' + f.id, 'search');
      });
      if (f.own)
        row.addEventListener('dblclick', function () {
          setThen({ renaming: f.id, folder: f.id }, 'rename');
        });
      row.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        var to = all[(fi + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length];
        setThen({ folder: to.id, view: 'list' }, 'folder-' + to.id);
      });
      side.appendChild(row);
    });
    side.appendChild(el('div', 'nt-head', T.heads[1]));
    var chips = el('div', 'nt-chips');
    T.tags.forEach(function (t, i) {
      var c = key('button', 'nt-chip', null, 'tag-' + i);
      c.setAttribute('data-tone', String(i));
      c.setAttribute('aria-pressed', String(S.tag === i));
      c.appendChild(el('i'));
      c.appendChild(el('span', null, t));
      c.appendChild(
        el(
          'span',
          'nt-count',
          ctx.num(
            S.notes.filter(function (n) {
              return !n.deleted && n.tag === i;
            }).length
          )
        )
      );
      c.addEventListener('click', function () {
        setThen({ tag: S.tag === i ? -1 : i, drawer: false, view: 'list' }, 'tag-' + i);
      });
      chips.appendChild(c);
    });
    side.appendChild(chips);
    var storage = el('div', 'nt-storage');
    storage.appendChild(el('span', null, T.storage[0]));
    var meter = el('span', 'nt-meter');
    var used = el('span');
    used.style.inlineSize = Math.round((T.storage[1] / T.storage[2]) * 100) + '%';
    meter.appendChild(used);
    storage.appendChild(meter);
    storage.appendChild(
      el(
        'span',
        null,
        ctx.num(T.storage[1], { minimumFractionDigits: 1 }) + ' / ' + ctx.num(T.storage[2]) + ' ' + T.storage[3]
      )
    );
    side.appendChild(storage);
    var addFolder = key('button', 'nt-addfolder', null, 'new-folder');
    addFolder.appendChild(glyph('plus'));
    addFolder.appendChild(el('span', null, I.newFolder));
    addFolder.addEventListener('click', newFolder);
    side.appendChild(addFolder);

    /* ------------------------------------------------------------ the notes list or the gallery */

    var main = el('div', 'nt-main');
    main.setAttribute('data-layout', S.layout);
    main.setAttribute('data-list', String(S.list || S.layout === 'gallery'));
    main.setAttribute('data-view', cur ? S.view : 'list');

    function ctxAt(n, x, y) {
      setThen({ ctxMenu: { id: n.id, x: x, y: y }, share: false }, 'cm-0');
    }
    function withMenu(node, n) {
      node.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        var box = node.closest('.dv-window').getBoundingClientRect();
        ctxAt(n, rtl ? box.right - e.clientX : e.clientX - box.left, e.clientY - box.top);
      });
      node.addEventListener('keydown', function (e) {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          var box = node.closest('.dv-window').getBoundingClientRect();
          var r = node.getBoundingClientRect();
          ctxAt(n, (rtl ? box.right - r.right : r.left - box.left) + 16, r.bottom - box.top);
        } else if ((e.key === 'Delete' || e.key === 'Backspace') && !n.deleted) {
          e.preventDefault();
          trash(n.id);
        }
      });
    }
    function empty(words2, withButton) {
      var none = el('div', 'nt-empty');
      none.appendChild(el('strong', null, words2[0]));
      none.appendChild(el('span', null, words2[1]));
      if (withButton) {
        var b = ctx.button(I.newNote);
        k(b, 'new-empty');
        b.addEventListener('click', create);
        none.appendChild(b);
      }
      return none;
    }

    if (S.layout === 'list') {
      var col = el('section', 'nt-list');
      col.setAttribute('aria-label', folderName(S.folder));
      var head = el('div', 'nt-listhead');
      var sl = el('label', null, T.sortLabel);
      sl.setAttribute('for', 'nt-sort');
      head.appendChild(sl);
      var sel = k(el('select', 'nt-pop-select'), 'sort');
      sel.id = 'nt-sort';
      T.sorts.forEach(function (s, i) {
        var o = el('option', null, s);
        o.value = String(i);
        sel.appendChild(o);
      });
      sel.value = String(S.sort);
      sel.addEventListener('change', function () {
        ctx.set({ sort: Number(sel.value) });
      });
      head.appendChild(sel);
      col.appendChild(head);
      var box = el('div', 'nt-notes');
      box.setAttribute('data-scroll', 'notes');
      if (!list.length) box.appendChild(empty(S.folder === 'trash' && !S.q ? T.emptyTrash : T.emptyList));
      grouped(list).forEach(function (g) {
        box.appendChild(el('div', 'nt-group', g.label));
        g.items.forEach(function (n) {
          var item = key('button', 'nt-note', null, 'note-' + n.id);
          item.setAttribute('aria-current', String(S.active === n.id));
          var top = el('span', 'nt-note-title');
          if (n.pinned) top.appendChild(glyph('pin'));
          top.appendChild(el('strong', null, titleOf(n)));
          item.appendChild(top);
          var sub = el('span', 'nt-note-sub');
          sub.appendChild(el('b', null, dateOf(n)));
          sub.appendChild(el('span', null, bodyOf(n).replace(/\s+/g, ' ') || T.emptyBody));
          item.appendChild(sub);
          if (n.tag >= 0) {
            var pill = el('span', 'nt-pill', T.tags[n.tag]);
            pill.setAttribute('data-tone', String(n.tag));
            item.appendChild(pill);
          }
          item.addEventListener('click', function () {
            open(n.id);
          });
          item.addEventListener('dblclick', function () {
            focusK('title');
          });
          item.addEventListener('keydown', function (e) {
            var at = list.indexOf(n);
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              var to = list[at + (e.key === 'ArrowDown' ? 1 : -1)];
              if (to) open(to.id, 'note-' + to.id, true);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              open(n.id, 'title');
            }
          });
          withMenu(item, n);
          box.appendChild(item);
        });
      });
      col.appendChild(box);
      main.appendChild(col);
    } else {
      var gal = el('section', 'nt-gallery');
      gal.setAttribute('aria-label', folderName(S.folder));
      gal.setAttribute('data-scroll', 'gallery');
      if (!list.length) gal.appendChild(empty(S.folder === 'trash' && !S.q ? T.emptyTrash : T.emptyList));
      grouped(list).forEach(function (g) {
        gal.appendChild(el('div', 'nt-group', g.label));
        var cards = el('div', 'nt-cards');
        g.items.forEach(function (n) {
          var card = key('button', 'nt-card', null, 'card-' + n.id);
          card.setAttribute('aria-current', String(S.active === n.id));
          var paper = el('span', 'nt-paper');
          paper.setAttribute('aria-hidden', 'true');
          paper.appendChild(el('b', null, titleOf(n)));
          paper.appendChild(el('span', null, bodyOf(n) || T.emptyBody));
          (sample(n) ? sample(n)[2] : []).slice(0, 3).forEach(function (c, i) {
            var line = el('i', null, c);
            line.setAttribute('data-on', String(!!n.checks[i]));
            paper.appendChild(line);
          });
          card.appendChild(paper);
          card.appendChild(el('strong', null, titleOf(n)));
          card.appendChild(el('small', null, dateOf(n)));
          card.addEventListener('click', function () {
            open(n.id, 'title');
          });
          withMenu(card, n);
          cards.appendChild(card);
        });
        gal.appendChild(cards);
      });
      main.appendChild(gal);
    }

    /* ------------------------------------------------------------ the editor */

    var editor = el('section', 'nt-editor');
    editor.setAttribute('aria-label', cur ? titleOf(cur) : T.emptyEditor[0]);
    var tabs = el('div', 'nt-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', T.tabsLabel);
    var back = tool('back', T.tools.back, 'back', function () {
      setThen(
        { view: 'list', share: false },
        S.active ? 'note-' + S.active : null,
        S.active ? 'card-' + S.active : null,
        'search'
      );
    });
    back.classList.add('nt-back');
    tabs.appendChild(back);
    // Tabs off (the shell): one note at a time, no strip (the narrow back key stays).
    if (PT.tabs === 'off') tabs.setAttribute('data-solo', 'true');
    (PT.tabs === 'off' ? [] : S.tabs).forEach(function (id) {
      var n = note(id);
      if (!n) return;
      var tab = el('div', 'nt-tab');
      tab.setAttribute('data-on', String(S.active === id));
      var tb = key('button', 'nt-tab-key', titleOf(n), 'tab-' + id);
      if (S.active === id) tb.setAttribute('aria-current', 'page');
      tb.addEventListener('click', function () {
        setThen({ active: id, view: 'editor', share: false }, 'tab-' + id);
      });
      tab.appendChild(tb);
      var x = key('button', 'nt-tab-x', null, 'close-' + id);
      x.setAttribute('aria-label', fill(T.closeTab, { n: titleOf(n) }));
      x.appendChild(glyph('close'));
      x.addEventListener('click', function () {
        closeTab(id);
      });
      tab.appendChild(x);
      tabs.appendChild(tab);
    });
    editor.appendChild(tabs);

    var o = S.opts;
    if (!cur) {
      editor.appendChild(empty(T.emptyEditor, true));
    } else {
      var fmt = el('div', 'nt-fmt');
      fmt.setAttribute('role', 'toolbar');
      fmt.setAttribute('aria-label', T.formatBar);
      [
        ['b', 'B', I.bold],
        ['i', 'I', I.italic],
        ['u', 'U', I.underline]
      ].forEach(function (f) {
        var b = key('button', 'nt-tool', f[1], 'fmt-' + f[0]);
        b.setAttribute('data-f', f[0]);
        b.setAttribute('aria-label', f[2]);
        b.title = f[2];
        b.setAttribute('aria-pressed', String(S.fmt[f[0]]));
        b.disabled = !edit;
        b.addEventListener('click', format(f[0]));
        fmt.appendChild(b);
      });
      fmt.appendChild(el('span', 'nt-sep'));
      var kind = listKind(cur);
      [
        ['c', 'checklist', I.checklist, S.fmt.c, format('c')],
        ['bullets', 'list', I.bullets, kind === 'bullets', listify('bullets')],
        ['numbers', 'numbers', I.numbers, kind === 'numbers', listify('numbers')]
      ].forEach(function (f) {
        var b = tool(f[1], f[2], 'fmt-' + f[0], f[4]);
        b.setAttribute('aria-pressed', String(f[3]));
        b.disabled = !edit;
        fmt.appendChild(b);
      });
      var sw = el('div', 'nt-sharewrap');
      var faces = el('span', 'nt-faces');
      faces.setAttribute('aria-hidden', 'true');
      T.shareBox.people.forEach(function (p) {
        faces.appendChild(avatar(p[2]));
      });
      sw.appendChild(faces);
      var share = tool('share', I.share.replace('…', ''), 'share', function () {
        if (S.share) setThen({ share: false }, 'share');
        else openShare();
      });
      share.setAttribute('aria-expanded', String(S.share));
      share.setAttribute('aria-haspopup', 'dialog');
      share.disabled = !edit;
      sw.appendChild(share);
      if (S.share && edit) sw.appendChild(sharePop(edit));
      fmt.appendChild(sw);
      editor.appendChild(fmt);

      var page = el('div', 'nt-page');
      page.setAttribute('data-scroll', 'page');
      page.appendChild(
        el(
          'p',
          'nt-stamp',
          folderName(cur.folder) + ' · ' + dateOf(cur) + (cur.day ? ' ' + ctx.num(2026, { useGrouping: false }) : '')
        )
      );
      if (cur.deleted) {
        var ban = el('div', 'nt-banner');
        ban.appendChild(el('span', null, T.deletedNote[0]));
        var rec = key('button', 'nt-push', T.deletedNote[1], 'recover');
        rec.addEventListener('click', function () {
          recover(cur.id);
        });
        ban.appendChild(rec);
        page.appendChild(ban);
      }
      var tin = k(el('input', 'nt-titlein'), 'title');
      tin.value = typeof cur.title === 'string' ? cur.title : sample(cur) ? sample(cur)[0] : '';
      tin.placeholder = T.titleHint;
      tin.setAttribute('aria-label', T.titleLabel);
      tin.readOnly = !!cur.deleted;
      tin.style.fontSize = Math.round(22 * S.zoom) + 'px';
      tin.addEventListener('input', function () {
        remember('typing', cur.id);
        cur.title = tin.value;
        cur.copy = false;
        typedNow();
        ctx.set({});
      });
      tin.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          focusK('body');
        }
      });
      page.appendChild(tin);
      var body = k(el('textarea', 'nt-bodyin'), 'body');
      body.value = bodyOf(cur);
      body.placeholder = T.bodyHint;
      body.rows = 5;
      body.setAttribute('aria-label', T.bodyLabel);
      body.readOnly = !!cur.deleted;
      body.style.fontSize = (o.size * S.zoom).toFixed(1) + 'px';
      body.style.fontWeight = S.fmt.b ? '700' : '400';
      body.style.fontStyle = S.fmt.i ? 'italic' : 'normal';
      body.style.textDecorationLine = S.fmt.u ? 'underline' : 'none';
      body.spellcheck = !!o.spell;
      body.addEventListener('input', function () {
        remember('typing', cur.id);
        cur.body = body.value;
        typedNow();
        ctx.set({});
      });
      page.appendChild(body);
      var items = sample(cur) ? sample(cur)[2] : [];
      if (S.fmt.c && items.length) {
        var checks = el('ul', 'nt-checks');
        items.forEach(function (c, i) {
          var li = el('li');
          var b = key('button', 'nt-check', null, 'check-' + i);
          b.setAttribute('role', 'checkbox');
          b.setAttribute('aria-checked', String(!!cur.checks[i]));
          b.disabled = !!cur.deleted;
          var bx = el('span', 'nt-box');
          if (cur.checks[i]) bx.appendChild(ctx.icon('check'));
          b.appendChild(bx);
          b.appendChild(el('span', null, c));
          b.addEventListener('click', function () {
            remember('check', cur.id);
            cur.checks[i] = !cur.checks[i];
            setThen({}, 'check-' + i);
          });
          li.appendChild(b);
          checks.appendChild(li);
        });
        page.appendChild(checks);
      }
      if (cur.n === 0) {
        page.appendChild(ctx.card(T.reminder[0], T.reminder[1]));
        var attach = el('span', 'nt-attach');
        attach.appendChild(glyph('doc'));
        var fname = el('span');
        fname.appendChild(el('bdi', null, T.file[0]));
        fname.appendChild(el('small', null, T.file[1]));
        attach.appendChild(fname);
        page.appendChild(attach);
      }
      editor.appendChild(page);

      var status = el('div', 'nt-status');
      var sync = el('span', 'nt-sync', S.dirty ? T.status.edited : S.saving ? T.status.saving : T.status.saved);
      sync.setAttribute('data-state', S.dirty ? 'edited' : S.saving ? 'busy' : 'saved');
      status.appendChild(sync);
      var facts = el('span', 'nt-facts');
      if (o.words) facts.appendChild(el('span', 'nt-words', plural(T.status.words, words(bodyOf(cur)))));
      var sl2 = o.spellLang >= 0 ? o.spellLang : ctx.lang === 'ar' ? 0 : 1;
      facts.appendChild(el('span', null, T.status.langs[sl2]));
      facts.appendChild(el('span', 'nt-zoom', ctx.num(S.zoom, { style: 'percent' })));
      status.appendChild(facts);
      // The status bar follows the shell (off: none).
      if (PT.statusbar !== 'off') editor.appendChild(status);
    }
    main.appendChild(editor);

    function sharePop(n) {
      var B = T.shareBox;
      var pop = el('div', 'nt-pop');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', B.title);
      if (entering('share', true)) pop.setAttribute('data-enter', 'true');
      pop.appendChild(el('h3', null, B.title + ': ' + titleOf(n)));
      var lr = el('div', 'nt-linkrow');
      var link = el('span', null, B.link);
      link.setAttribute('dir', 'ltr');
      lr.appendChild(link);
      var copy = key('button', 'nt-push', B.copy, 'copy-link');
      copy.addEventListener('click', function () {
        copyLink('share');
      });
      lr.appendChild(copy);
      pop.appendChild(lr);
      var people = el('ul', 'nt-people');
      B.people.forEach(function (p) {
        var li = el('li');
        li.appendChild(avatar(p[2]));
        li.appendChild(el('span', null, p[0]));
        li.appendChild(el('small', null, p[1]));
        people.appendChild(li);
      });
      S.invited.forEach(function (mail) {
        var li = el('li');
        li.appendChild(avatar(mail.charAt(0).toUpperCase()));
        var who = el('span');
        who.appendChild(el('bdi', null, mail));
        li.appendChild(who);
        li.appendChild(el('small', null, B.invited));
        people.appendChild(li);
      });
      pop.appendChild(people);
      var inv = el('div', 'nt-invite');
      var mail = k(el('input', 'nt-field'), 'invite');
      mail.type = 'email';
      mail.value = S.invite;
      mail.placeholder = B.inviteHint;
      mail.setAttribute('dir', 'ltr');
      mail.setAttribute('aria-label', B.inviteLabel);
      mail.addEventListener('input', function () {
        mail.removeAttribute('aria-invalid');
        ctx.keep({ invite: mail.value });
      });
      var send = key('button', 'nt-push', B.invite, 'invite-send');
      function invite() {
        var v = mail.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
          mail.setAttribute('aria-invalid', 'true');
          mail.focus();
          return;
        }
        S.invited = S.invited.concat([v]);
        S.invite = '';
        toast('invited', {}, 'invite');
      }
      mail.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          invite();
        }
      });
      send.addEventListener('click', invite);
      inv.appendChild(mail);
      inv.appendChild(send);
      pop.appendChild(inv);
      return pop;
    }

    /* ------------------------------------------------------------ the window */

    DK.labels(bar, '.nt-bar > .nt-tool');
    var winNode = DK.window({ title: T.app, glyph: 'notes', bar: bar, sidebar: side, body: main });
    winNode.classList.add('nt-win', 'nt-themed');
    winNode.setAttribute('data-nt-side', String(S.side));
    winNode.setAttribute('data-drawer', String(S.drawer));
    var force = o.theme === 1 && ctx.mode !== 'dark' ? 'dark' : o.theme === 0 && ctx.mode === 'dark' ? 'light' : '';
    if (force) winNode.setAttribute('data-force', force);
    if (shown && prev.win !== 'open' && prev.win !== 'full' && ctx.live) winNode.setAttribute('data-enter', 'true');
    winNode.addEventListener('pointerdown', function () {
      if (S.panel && S.front !== 'main') {
        S.front = 'main';
        var p = deskNode && deskNode.querySelector('.nt-panel');
        if (p) p.setAttribute('data-front', 'false');
      }
    });
    var dim = el('div', 'nt-drawerdim');
    dim.addEventListener('click', function () {
      setThen({ drawer: false }, 'drawer');
    });
    var winBody = winNode.querySelector('.dv-win-body');
    if (winBody) winBody.insertBefore(dim, winBody.firstChild);

    // The note's menu.
    var cn = S.ctxMenu && note(S.ctxMenu.id);
    if (cn) {
      var cm = el('div', 'dv-menu nt-ctx');
      cm.setAttribute('role', 'menu');
      cm.setAttribute('aria-label', titleOf(cn));
      cm.style.insetInlineStart = 'clamp(4px, ' + Math.round(S.ctxMenu.x) + 'px, calc(100% - 208px))';
      cm.style.insetBlockStart = 'clamp(4px, ' + Math.round(S.ctxMenu.y) + 'px, calc(100% - 230px))';
      if (!entering('ctx-' + cn.id, true)) cm.setAttribute('data-still', 'true');
      var cms = [];
      var cmItem = function (label, fn, danger) {
        var b = key('button', 'dv-menu-item', null, 'cm-' + cms.length);
        b.setAttribute('role', 'menuitem');
        if (danger) b.setAttribute('data-danger', 'true');
        b.appendChild(el('span', 'dv-menu-check'));
        b.appendChild(el('span', 'dv-menu-label', label));
        b.addEventListener('click', fn);
        cms.push(b);
        cm.appendChild(b);
      };
      var line = function () {
        var hr = el('hr');
        hr.setAttribute('role', 'separator');
        cm.appendChild(hr);
      };
      if (cn.deleted) {
        cmItem(T.menu[5], function () {
          recover(cn.id);
        });
        line();
        cmItem(
          T.menu[6],
          function () {
            setThen({ ctxMenu: null, sheet: { kind: 'erase', id: cn.id, from: 'note-' + cn.id } }, 'sheet-cancel');
          },
          true
        );
      } else {
        cmItem(cn.pinned ? T.menu[1] : T.menu[0], function () {
          pin(cn);
        });
        cmItem(T.menu[2], function () {
          duplicate(cn.id);
        });
        line();
        cm.appendChild(el('small', null, T.menu[3]));
        folders().forEach(function (f) {
          if (f.id === 'all' || f.id === 'trash' || f.id === cn.folder) return;
          cmItem(f.name, function () {
            moveTo(cn, f.id);
          });
        });
        line();
        cmItem(
          T.menu[4],
          function () {
            trash(cn.id);
          },
          true
        );
      }
      cm.addEventListener('keydown', function (e) {
        var at = cms.indexOf(e.target);
        var to = null;
        if (e.key === 'ArrowDown') to = (at + 1) % cms.length;
        else if (e.key === 'ArrowUp') to = (at - 1 + cms.length) % cms.length;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = cms.length - 1;
        else if (e.key === 'Tab') ctx.set({ ctxMenu: null });
        if (to === null) return;
        e.preventDefault();
        cms[to].focus();
      });
      winNode.appendChild(cm);
    }

    // A sheet over the window: export, print, or the question before a delete for good.
    var sh = S.sheet;
    var sn = sh && note(sh.id);
    if (sh && sn && shown) {
      var veil = el('div', 'nt-dim');
      var sheet = el('div', 'nt-sheet');
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-labelledby', 'nt-sheet-title');
      if (entering('sheet-' + sh.kind, true)) {
        sheet.setAttribute('data-enter', 'true');
        veil.setAttribute('data-enter', 'true');
      }
      var foot = el('div', 'nt-foot');
      var cancel = key('button', 'nt-push', null, 'sheet-cancel');
      cancel.addEventListener('click', closeSheet);
      var ok;
      if (sh.kind === 'erase') {
        sheet.appendChild(appIcon());
        var h = el('h2', null, fill(T.erase[0], { n: titleOf(sn) }));
        h.id = 'nt-sheet-title';
        sheet.appendChild(h);
        var desc = el('p', null, T.erase[1]);
        desc.id = 'nt-sheet-desc';
        sheet.setAttribute('aria-describedby', desc.id);
        sheet.appendChild(desc);
        cancel.textContent = T.erase[3];
        ok = key('button', 'nt-push', T.erase[2], 'sheet-ok');
        ok.setAttribute('data-danger', 'true');
        ok.addEventListener('click', function () {
          erase(sn.id);
        });
      } else if (sh.kind === 'export') {
        var E = T.exportBox;
        var h2 = el('h2', null, E[0]);
        h2.id = 'nt-sheet-title';
        sheet.appendChild(h2);
        var form = el('div', 'nt-form');
        var nl = el('label', null, E[1]);
        nl.setAttribute('for', 'nt-ex-name');
        form.appendChild(nl);
        var name = k(el('input', 'nt-field'), 'ex-name');
        name.id = 'nt-ex-name';
        name.value = sh.name != null ? sh.name : titleOf(sn) + '.pdf';
        name.setAttribute('dir', 'auto');
        if (sh.bad) {
          name.setAttribute('aria-invalid', 'true');
          name.setAttribute('aria-describedby', 'nt-ex-hint');
        }
        name.addEventListener('input', function () {
          sh.name = name.value;
          ctx.keep({});
        });
        form.appendChild(name);
        if (sh.bad) {
          var hint = el('span', 'nt-hint', E[6]);
          hint.id = 'nt-ex-hint';
          hint.setAttribute('data-bad', 'true');
          form.appendChild(hint);
        }
        var wl = el('label', null, E[2]);
        wl.setAttribute('for', 'nt-ex-where');
        form.appendChild(wl);
        var where = k(el('select', 'nt-pop-select'), 'ex-where');
        where.id = 'nt-ex-where';
        E[3].forEach(function (p, i) {
          var op = el('option', null, p);
          op.value = String(i);
          where.appendChild(op);
        });
        where.value = String(sh.where);
        where.addEventListener('change', function () {
          sh.where = Number(where.value);
          ctx.keep({});
        });
        form.appendChild(where);
        sheet.appendChild(form);
        cancel.textContent = E[4];
        ok = ctx.button(E[5]);
        k(ok, 'sheet-ok');
        var doExport = function () {
          var v = (sh.name != null ? sh.name : name.value).trim();
          if (!v) return setThen({ sheet: Object.assign({}, sh, { bad: true }) }, 'ex-name');
          S.sheet = null;
          toast('exported', { f: /\.pdf$/i.test(v) ? v : v + '.pdf' }, sh.from, 'title', 'search');
        };
        ok.addEventListener('click', doExport);
        name.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            doExport();
          }
        });
        if (entering('sheet-select-' + sh.kind, true))
          Promise.resolve().then(function () {
            if (name.isConnected && ctx.live) name.select();
          });
      } else {
        var P = T.printBox;
        var h3 = el('h2', null, P[0] + ': ' + titleOf(sn));
        h3.id = 'nt-sheet-title';
        sheet.appendChild(h3);
        var pform = el('div', 'nt-form');
        var pl = el('label', null, P[1]);
        pl.setAttribute('for', 'nt-pr-printer');
        pform.appendChild(pl);
        var printer = k(el('select', 'nt-pop-select'), 'pr-printer');
        printer.id = 'nt-pr-printer';
        P[2].forEach(function (p, i) {
          var op = el('option', null, p);
          op.value = String(i);
          printer.appendChild(op);
        });
        printer.value = String(sh.printer);
        printer.addEventListener('change', function () {
          sh.printer = Number(printer.value);
          ctx.keep({});
        });
        pform.appendChild(printer);
        var cl = el('label', null, P[3]);
        cl.setAttribute('for', 'nt-pr-copies');
        pform.appendChild(cl);
        var copies = k(el('input', 'nt-field'), 'pr-copies');
        copies.id = 'nt-pr-copies';
        copies.type = 'number';
        copies.min = '1';
        copies.max = '99';
        copies.value = sh.copies;
        copies.setAttribute('aria-describedby', 'nt-pr-hint');
        if (sh.bad) copies.setAttribute('aria-invalid', 'true');
        copies.addEventListener('input', function () {
          sh.copies = copies.value;
          ctx.keep({});
        });
        pform.appendChild(copies);
        var phint = el('span', 'nt-hint', fill(P[4], { a: ctx.num(1), b: ctx.num(99) }));
        phint.id = 'nt-pr-hint';
        if (sh.bad) phint.setAttribute('data-bad', 'true');
        pform.appendChild(phint);
        sheet.appendChild(pform);
        cancel.textContent = P[5];
        ok = ctx.button(P[6]);
        k(ok, 'sheet-ok');
        ok.addEventListener('click', function () {
          var c = Number(sh.copies);
          if (!(c >= 1 && c <= 99 && Math.floor(c) === c))
            return setThen({ sheet: Object.assign({}, sh, { bad: true }) }, 'pr-copies');
          S.sheet = null;
          toast('printed', {}, sh.from, 'title', 'search');
        });
      }
      foot.appendChild(cancel);
      foot.appendChild(ok);
      sheet.appendChild(foot);
      // The keyboard stays in the sheet while it is open.
      sheet.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var all2 = Array.prototype.filter.call(sheet.querySelectorAll('button, input, select'), function (n) {
          return !n.disabled;
        });
        var first = all2[0];
        var last = all2[all2.length - 1];
        if (e.shiftKey && e.target === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && e.target === last) {
          e.preventDefault();
          first.focus();
        }
      });
      winNode.appendChild(veil);
      winNode.appendChild(sheet);
    }

    /* ------------------------------------------------------------ the desktop */

    var desk = DK.frame({
      app: T.app,
      glyph: 'notes',
      version: '1.0',
      menus: menus,
      // The app's menu (on Windows File): «Settings…» opens the settings window.
      settings: function () {
        openPanel('prefs', null, onWin ? mk(0) : 'dv-menu-1');
      },
      // Help is the scene's own; the kit adds «Check for updates…» to it (the update window).
      help: 5,
      update: { version: '1.1', notes: T.update },
      window: winNode,
      dock: [
        'files',
        'browser',
        'mail',
        'messages',
        { glyph: 'notes', label: T.app, open: true, tone: 'primary' },
        'calendar',
        'music',
        'photos',
        'settings',
        'trash'
      ]
    });
    deskNode = desk;
    var area = desk.querySelector('.dv-desk');

    // The second window: settings or the keyboard shortcuts.
    if (S.panel) area.appendChild(panelWindow());

    // The notification (none when the shell shows none; on Windows a toast over the taskbar).
    if (S.toast && PT.notify !== 'none') {
      var tn = el('div', 'nt-toast');
      tn.setAttribute('role', 'status');
      if (entering('toast-' + S.toast.t, true)) tn.setAttribute('data-enter', 'true');
      tn.appendChild(appIcon());
      var tx = el('span');
      tx.appendChild(el('strong', null, T.app));
      tx.appendChild(
        el('span', null, fill(T.toasts[S.toast.m], { f: S.toast.fid ? folderName(S.toast.fid) : S.toast.f }))
      );
      tn.appendChild(tx);
      if (S.toast.undo) {
        var u = key('button', 'nt-push', T.undo, 'toast-undo');
        u.addEventListener('click', function () {
          undo();
        });
        tn.appendChild(u);
      }
      desk.appendChild(tn);
    }

    // The Help menu: a search field that finds menu items, on top.
    if (S.dvMenu === HELP) helpSearch();
    // The about box's OK gives the focus back to the app's menu.
    var aboutOk = S.dvAbout && desk.querySelector('[data-k="dv-about-ok"]');
    if (aboutOk)
      aboutOk.addEventListener('click', function () {
        focusK('dv-menu-1');
      });

    // Clicks outside a popover close it (and still do what they do).
    desk.addEventListener(
      'click',
      function (e) {
        var t = e.target;
        var closed = false;
        if (S.share && !(t.closest && t.closest('.nt-sharewrap'))) {
          S.share = false;
          closed = true;
        }
        if (S.ctxMenu && !(t.closest && t.closest('.nt-ctx'))) {
          S.ctxMenu = null;
          closed = true;
        }
        if (S.renaming && !(t.closest && t.closest('.nt-rename'))) {
          commitRename();
          closed = true;
        }
        if (closed) pending = true;
      },
      true
    );
    desk.addEventListener('click', function () {
      if (pending) {
        pending = false;
        ctx.set({});
      }
    });
    desk.addEventListener('keydown', onKey);
    // A redraw puts a new menu name under a pointer that stays still, and the browser says the pointer entered it:
    // only a pointer that really moves opens the menu under it (the kit opens it on any enter).
    desk.addEventListener(
      'pointermove',
      function (e) {
        pointer = [e.clientX, e.clientY];
      },
      true
    );
    desk.addEventListener(
      'pointerenter',
      function (e) {
        var still = pointer && Math.abs(e.clientX - pointer[0]) + Math.abs(e.clientY - pointer[1]) < 2;
        if (
          still &&
          e.target.classList &&
          (e.target.classList.contains('dv-menubar-key') || e.target.classList.contains('wn-menubar-key'))
        )
          e.stopPropagation();
      },
      true
    );

    if (ctx.live) {
      // The Help menu opens with its search field ready; a window opened from the settings, with its title.
      var helpOpened = S.dvMenu === HELP && prev.menu !== HELP;
      if (helpOpened || focusLater)
        Promise.resolve().then(function () {
          if (helpOpened) focusK('help-q');
          if (focusLater) focusK(focusLater);
        });
    }
    return desk;

    /* ------------------------------------------------------------ the keyboard */

    function onKey(e) {
      var t = e.target;
      if (e.defaultPrevented) {
        // The kit closed its menu or the about box: the focus goes back to the menu's name in the new drawing.
        if (e.key === 'Escape' && t.closest && t.closest('.dv-menubar, .wn-menubar, .dv-about')) {
          var was = /^dv-(?:item|menu)-(\d+)/.exec(t.getAttribute('data-k') || '');
          focusK(t.closest('.dv-about') ? 'dv-menu-1' : 'dv-menu-' + (was ? was[1] : HELP));
        }
        return;
      }
      var inField = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        var fn = shortcut(e);
        if (fn) {
          e.preventDefault();
          if (S.dvMenu >= 0) ctx.set({ dvMenu: -1 });
          fn();
        }
        return;
      }
      // In the menu bar's menus: to the next menu in the reading direction.
      if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        S.dvMenu >= 0 &&
        !inField &&
        t.closest('.dv-menubar, .wn-menubar')
      ) {
        var keys = Array.prototype.filter.call(desk.querySelectorAll('.dv-menubar-key, .wn-menubar-key'), function (b) {
          return b.getClientRects().length;
        });
        var at = keys.indexOf(desk.querySelector('[data-k="dv-menu-' + S.dvMenu + '"]'));
        if (at === -1) return;
        var step = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
        var to = Number(keys[(at + step + keys.length) % keys.length].getAttribute('data-k').slice(8));
        e.preventDefault();
        ctx.set({ dvMenu: to });
        var first =
          to !== HELP &&
          deskNode &&
          deskNode.querySelector(':is(.dv-menubar, .wn-menubar) .dv-menu button:not(:disabled)');
        if (first) first.focus();
        return;
      }
      if (e.key !== 'Escape') return;
      if (S.ctxMenu) setThen({ ctxMenu: null }, 'note-' + S.ctxMenu.id, 'card-' + S.ctxMenu.id);
      else if (S.share) setThen({ share: false }, 'share');
      else if (S.sheet) closeSheet();
      else if (S.renaming) setThen({}, 'folder-' + commitRename());
      else if (S.panel && t.closest && t.closest('.nt-panel')) closePanel();
      else if (S.drawer) setThen({ drawer: false }, 'drawer');
      else return;
      e.preventDefault();
    }
    // By the key's place on the keyboard, so the shortcuts work in an Arabic layout too.
    function shortcut(e) {
      var code = String(e.code || '');
      var c = /^Key[A-Z]$/.test(code)
        ? code.slice(3).toLowerCase()
        : { Comma: ',', Equal: '=', Minus: '-', Digit0: '0', NumpadAdd: '+', NumpadSubtract: '-' }[code] ||
          String(e.key || '').toLowerCase();
      var sh = e.shiftKey;
      if (c === 'n') return sh ? newFolder : create;
      if (c === 'f') return find;
      if (c === 'z') return sh ? redo : undo;
      if (c === ',')
        return function () {
          openPanel('prefs', null, null);
        };
      if (c === '0')
        return function () {
          zoom(0);
        };
      if (c === '=' || c === '+')
        return function () {
          zoom(0.1);
        };
      if (c === '-')
        return function () {
          zoom(-0.1);
        };
      if (!cur) return null;
      if (c === 'e')
        return function () {
          openSheet('export');
        };
      if (c === 'p')
        return function () {
          openSheet('print');
        };
      if (c === 's') return S.dirty ? save : null;
      if (!edit) return null;
      if (c === 'b' || c === 'i' || c === 'u') return format(c, 'body');
      if (c === 'l' && sh) return format('c');
      if (c === 'd')
        return function () {
          duplicate(edit.id);
        };
      return null;
    }

    /* ------------------------------------------------------------ the Help menu's search */

    function helpSearch() {
      var menu = desk.querySelector('[data-k="dv-menu-' + HELP + '"]');
      menu = menu && menu.parentNode.querySelector('.dv-menu');
      if (!menu) return;
      if (prev.menu === HELP) menu.setAttribute('data-still', 'true');
      var top = el('label', 'nt-helpfind');
      top.appendChild(glyph('search'));
      var field = k(el('input'), 'help-q');
      field.type = 'search';
      field.value = S.helpQ;
      field.placeholder = I.search;
      field.setAttribute('aria-label', I.search);
      top.appendChild(field);
      var found = [];
      var needle = S.helpQ.trim().toLowerCase();
      if (needle)
        menus.forEach(function (m) {
          m.items.forEach(function (it) {
            if (it !== '-' && it.label.toLowerCase().indexOf(needle) !== -1) found.push({ it: it, menu: m.label });
          });
        });
      var box = el('div');
      if (needle) {
        box.appendChild(el('span', 'nt-helphead', found.length ? I.found : I.none));
        found.slice(0, 6).forEach(function (f, i) {
          var b = key('button', 'dv-menu-item nt-found', null, 'help-' + i);
          b.setAttribute('role', 'menuitem');
          b.disabled = !!f.it.disabled;
          b.appendChild(el('span', 'dv-menu-check'));
          b.appendChild(el('span', 'dv-menu-label', f.it.label));
          b.appendChild(el('small', null, f.menu));
          b.addEventListener('click', function () {
            ctx.set({ dvMenu: -1, helpQ: '' });
            f.it.run();
          });
          box.appendChild(b);
        });
        var hr = el('hr');
        hr.setAttribute('role', 'separator');
        box.appendChild(hr);
      }
      field.addEventListener('input', function () {
        ctx.set({ helpQ: field.value });
      });
      field.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && found.length && !found[0].it.disabled) {
          e.preventDefault();
          ctx.set({ dvMenu: -1, helpQ: '' });
          found[0].it.run();
        }
      });
      menu.insertBefore(box, menu.firstChild);
      menu.insertBefore(top, menu.firstChild);
    }

    /* ------------------------------------------------------------ the second window */

    function panelWindow() {
      var P = T.prefs;
      var isPrefs = S.panel === 'prefs';
      var pw = el('section', 'nt-panel nt-themed');
      pw.setAttribute('role', 'dialog');
      pw.setAttribute('aria-labelledby', 'nt-panel-title');
      pw.setAttribute('data-front', String(S.front !== 'main'));
      if (force) pw.setAttribute('data-force', force);
      if (entering('panel-' + S.panel, true)) pw.setAttribute('data-enter', 'true');
      pw.addEventListener('pointerdown', function () {
        if (S.front !== 'panel') {
          S.front = 'panel';
          pw.setAttribute('data-front', 'true');
        }
      });
      var head = el('header', 'nt-panelbar');
      // The window keys: the Mac's three lights at the start, or the close key at the end on Windows.
      var lights = DK.controls({ k: 'panel-close', label: T.closePanel, onClose: closePanel });
      made['panel-close'] = lights.querySelector('[data-k="panel-close"]');
      if (DK.platform === 'macos') head.appendChild(lights);
      var name = el('strong', null, isPrefs ? P.tabs[S.paneTab] : T.keysTitle);
      name.id = 'nt-panel-title';
      head.appendChild(name);
      if (DK.platform !== 'macos') head.appendChild(lights);
      var bodyBox = el('div', 'nt-pbody');
      bodyBox.setAttribute('data-scroll', 'panel');
      if (isPrefs) {
        var tabsRow = el('div', 'nt-ptabs');
        tabsRow.setAttribute('role', 'tablist');
        tabsRow.setAttribute('aria-label', I.settings.replace('…', ''));
        ['settings', 'at', 'look'].forEach(function (g, i) {
          var tb = key('button', 'nt-ptab', null, 'ptab-' + i);
          tb.setAttribute('role', 'tab');
          tb.setAttribute('aria-selected', String(S.paneTab === i));
          tb.setAttribute('aria-controls', 'nt-ppanel');
          tb.tabIndex = S.paneTab === i ? 0 : -1;
          tb.appendChild(glyph(g));
          tb.appendChild(el('span', null, P.tabs[i]));
          tb.addEventListener('click', function () {
            setThen({ paneTab: i }, 'ptab-' + i);
          });
          tb.addEventListener('keydown', function (e) {
            var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
            var bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
            var to = null;
            if (e.key === fwd || e.key === 'ArrowDown') to = (i + 1) % 3;
            else if (e.key === bwd || e.key === 'ArrowUp') to = (i + 2) % 3;
            if (to === null) return;
            e.preventDefault();
            setThen({ paneTab: to }, 'ptab-' + to);
          });
          tabsRow.appendChild(tb);
        });
        head.appendChild(tabsRow);
        bodyBox.id = 'nt-ppanel';
        bodyBox.setAttribute('role', 'tabpanel');
        bodyBox.setAttribute('aria-label', P.tabs[S.paneTab]);
        prefsPane(bodyBox, P);
      } else {
        keysPane(bodyBox);
      }
      pw.appendChild(head);
      pw.appendChild(bodyBox);
      return pw;
    }

    function setOpt(patch, focus) {
      Object.keys(patch).forEach(function (key2) {
        S.opts[key2] = patch[key2];
      });
      setThen({}, focus);
    }
    function prefsPane(box, P) {
      if (S.paneTab === 0) {
        var form = el('div', 'nt-form');
        var choose = function (id, label, options, value, set) {
          var l = el('label', null, label);
          l.setAttribute('for', id);
          form.appendChild(l);
          var s = k(el('select', 'nt-pop-select'), id);
          s.id = id;
          options.forEach(function (op, i) {
            var oe = el('option', null, op);
            oe.value = String(i);
            s.appendChild(oe);
          });
          s.value = String(value);
          s.addEventListener('change', function () {
            set(Number(s.value));
          });
          form.appendChild(s);
        };
        choose('p-start', P.start[0], P.start[1], o.start, function (v) {
          setOpt({ start: v }, 'p-start');
        });
        choose('p-lang', P.spellLang[0], P.spellLang[1], o.spellLang >= 0 ? o.spellLang : rtl ? 0 : 1, function (v) {
          setOpt({ spellLang: v }, 'p-lang');
        });
        form.appendChild(el('span', 'nt-label', P.editing));
        var stack = el('div', 'nt-stack');
        ['spell', 'auto', 'words'].forEach(function (name, i) {
          var row = el('div', 'nt-checkrow');
          var cb = k(el('input'), 'p-' + name);
          cb.type = 'checkbox';
          cb.id = 'nt-p-' + name;
          cb.checked = !!o[name];
          cb.setAttribute('aria-describedby', 'nt-p-' + name + '-d');
          cb.addEventListener('change', function () {
            var patch = {};
            patch[name] = cb.checked;
            if (name === 'auto' && cb.checked) S.dirty = false;
            setOpt(patch, 'p-' + name);
          });
          row.appendChild(cb);
          var l = el('label', null, P.checks[i][0]);
          l.setAttribute('for', cb.id);
          row.appendChild(l);
          var d = el('small', null, P.checks[i][1]);
          d.id = 'nt-p-' + name + '-d';
          row.appendChild(d);
          stack.appendChild(row);
        });
        form.appendChild(stack);
        box.appendChild(form);
      } else if (S.paneTab === 1) {
        var A = P.account;
        var card = el('div', 'nt-account');
        card.appendChild(avatar(o.out ? '?' : A[2]));
        var who = el('span');
        if (o.out) {
          who.appendChild(el('strong', null, A[6]));
          who.appendChild(el('small', null, A[7]));
        } else {
          who.appendChild(el('strong', null, A[0]));
          var em = el('small');
          em.appendChild(el('bdi', null, A[1]));
          who.appendChild(em);
        }
        card.appendChild(who);
        if (!o.out) card.appendChild(el('span', 'nt-plan', A[3][o.plan]));
        box.appendChild(card);
        if (!o.out) box.appendChild(el('p', 'nt-hint', A[9]));
        var row2 = el('div', 'nt-row-keys');
        if (o.out) {
          var signIn = ctx.button(A[8]);
          k(signIn, 'signin');
          signIn.addEventListener('click', function () {
            S.opts.out = false;
            toast('signedIn', {}, 'signout');
          });
          row2.appendChild(signIn);
        } else {
          if (!o.plan) {
            var up = ctx.button(A[4]);
            k(up, 'upgrade');
            up.addEventListener('click', function () {
              S.opts.plan = 1;
              toast('upgraded', {}, 'signout');
            });
            row2.appendChild(up);
          }
          var out = key('button', 'nt-push', A[5], 'signout');
          out.addEventListener('click', function () {
            S.opts.out = true;
            toast('signedOut', {}, 'signin');
          });
          row2.appendChild(out);
        }
        box.appendChild(row2);
      } else {
        var form2 = el('div', 'nt-form');
        form2.appendChild(el('span', 'nt-label', P.theme[0]));
        var themes = el('div', 'nt-themes');
        themes.setAttribute('role', 'radiogroup');
        themes.setAttribute('aria-label', P.theme[0]);
        P.theme[1].forEach(function (t, i) {
          var tile = key('button', 'nt-theme', null, 'theme-' + i);
          tile.setAttribute('role', 'radio');
          tile.setAttribute('aria-checked', String(o.theme === i));
          tile.tabIndex = o.theme === i ? 0 : -1;
          tile.setAttribute('data-t', String(i));
          tile.appendChild(el('i'));
          tile.appendChild(el('span', null, t));
          tile.addEventListener('click', function () {
            setOpt({ theme: i }, 'theme-' + i);
          });
          tile.addEventListener('keydown', function (e) {
            var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
            var bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
            var to = null;
            if (e.key === fwd || e.key === 'ArrowDown') to = (i + 1) % 3;
            else if (e.key === bwd || e.key === 'ArrowUp') to = (i + 2) % 3;
            if (to === null) return;
            e.preventDefault();
            setOpt({ theme: to }, 'theme-' + to);
          });
          themes.appendChild(tile);
        });
        form2.appendChild(themes);
        var sl3 = el('label', null, P.size[0]);
        sl3.setAttribute('for', 'nt-p-size');
        form2.appendChild(sl3);
        var slider = el('div', 'nt-slider');
        slider.appendChild(el('span', null, 'A'));
        var range = k(el('input'), 'size');
        range.type = 'range';
        range.id = 'nt-p-size';
        range.min = '11';
        range.max = '24';
        range.step = '1';
        range.value = String(o.size);
        range.addEventListener('input', function () {
          S.opts.size = Number(range.value);
          ctx.set({});
        });
        slider.appendChild(range);
        slider.appendChild(el('span', null, 'A'));
        slider.appendChild(el('output', null, ctx.num(o.size) + ' ' + P.size[1]));
        form2.appendChild(slider);
        box.appendChild(form2);
        var sampleText = el('p', 'nt-sample', P.size[2]);
        sampleText.style.fontSize = o.size + 'px';
        box.appendChild(sampleText);
        var reset = key('button', 'nt-push', P.reset, 'p-reset');
        reset.style.justifySelf = 'start';
        reset.addEventListener('click', function () {
          setOpt({ theme: DEFAULTS.theme, size: DEFAULTS.size }, 'p-reset');
        });
        box.appendChild(reset);
      }
    }
    // Every menu item with a key, by menu (and the app menu's settings).
    function keysPane(box) {
      var ul = el('ul', 'nt-keys');
      var add = function (label, keys) {
        var li = el('li');
        li.appendChild(el('span', null, label));
        var kb = el('kbd', null, keys);
        kb.setAttribute('dir', 'ltr');
        li.appendChild(kb);
        ul.appendChild(li);
      };
      ul.appendChild(el('li', 'nt-keyhead', T.app));
      add(I.settings.replace('…', ''), DK.keyText('⌘,'));
      menus.forEach(function (m) {
        var withKeys = m.items.filter(function (it) {
          return it !== '-' && it.keys;
        });
        if (!withKeys.length) return;
        ul.appendChild(el('li', 'nt-keyhead', m.label));
        withKeys.forEach(function (it) {
          add(it.label, DK.keyText(it.keys));
        });
      });
      box.appendChild(ul);
    }
  }

  H.scenes.desktop = { css: CSS, render: render, text: TEXT, start: start, device: 'mac' };
})(typeof self !== 'undefined' ? self : this);
