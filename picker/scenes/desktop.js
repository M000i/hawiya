/*
 * Preview scene: a desktop app (owner's request, 2026-11-30: examples per project type; made complete the same day,
 * then made to work like the real thing: «as if it were a real experience»). Browser: window.Hawiya.scenes.desktop.
 *
 * A notes app in its window, working:
 *   - the menu bar: File, Edit, View and Help open their menus on a click or from the keyboard (arrows, Home, End,
 *     Enter, Esc), one at a time, closed by a click elsewhere; their items do what they say (a new note, find, export,
 *     print, undo a delete, duplicate, preferences, the sidebar and the notes list shown or hidden, zoom, full width,
 *     the shortcuts, about);
 *   - the window keys: close (a closed window with a key to open it again), minimize (the title bar only), maximize;
 *   - the folders and tags filter the notes, with counts; search filters as it is typed; the list sorts;
 *   - a note opens in the editor in its own tab; tabs switch and close (the last one closed leaves an empty editor);
 *     the title and the text take typing, the word count follows, the status bar says «saving…» then «saved»;
 *     bold, italic and underline change the text; the checklist ticks; «Share» opens a box to copy the link and
 *     invite people;
 *   - a right click on a note opens its menu: pin, duplicate, move to a folder, delete (asked first, then undone
 *     from the toast);
 *   - preferences, from the gear or the menus, in a window over the app: tabs, theme tiles, a text size slider that
 *     resizes the editor's text as it moves, switches, lists, shortcuts, the account; save or cancel;
 *   - about, in a small window.
 * On a narrow preview the notes list and the open note take turns (a back key returns to the list) and the folders
 * open from the menu key. An approximate layout, not a desktop simulation. Sample content in both preview languages,
 * text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'ملاحظات',
      win: ['إغلاق النافذة', 'تصغير النافذة', 'ملء الشاشة'],
      menus: [
        [
          'ملف',
          [
            ['new', 'ملاحظة جديدة', 'Ctrl N'],
            ['find', 'بحث في الملاحظات', 'Ctrl F'],
            ['-', '', ''],
            ['export', 'تصدير PDF', 'Ctrl E'],
            ['print', 'طباعة', 'Ctrl P'],
            ['-', '', ''],
            ['close', 'إغلاق النافذة', 'Ctrl W']
          ]
        ],
        [
          'تحرير',
          [
            ['undo', 'تراجع عن الحذف', 'Ctrl Z'],
            ['dup', 'تكرار الملاحظة', 'Ctrl D'],
            ['copy', 'نسخ رابط الملاحظة', 'Ctrl L'],
            ['-', '', ''],
            ['prefs', 'التفضيلات…', 'Ctrl ,']
          ]
        ],
        [
          'عرض',
          [
            ['side', 'الشريط الجانبي', 'Ctrl B'],
            ['list', 'قائمة الملاحظات', 'Ctrl J'],
            ['-', '', ''],
            ['zoomIn', 'تكبير النص', 'Ctrl +'],
            ['zoomOut', 'تصغير النص', 'Ctrl -'],
            ['zoom0', 'الحجم الأصلي', 'Ctrl 0'],
            ['-', '', ''],
            ['max', 'ملء الشاشة', 'F11']
          ]
        ],
        [
          'مساعدة',
          [
            ['keys', 'اختصارات لوحة المفاتيح', ''],
            ['about', 'عن ملاحظات', '']
          ]
        ]
      ],
      tools: ['البحث', 'التفضيلات', 'المجلدات'],
      action: 'ملاحظة جديدة',
      folders: [
        ['all', 'كل الملاحظات', 'home'],
        ['personal', 'شخصية', 'user'],
        ['work', 'العمل', 'settings'],
        ['archive', 'الأرشيف', 'clock']
      ],
      tagsTitle: 'الوسوم',
      tags: ['عاجل', 'أفكار', 'عملاء'],
      storage: ['المساحة المستخدمة', 2.1, 5, 'جيجابايت'],
      search: 'ابحث في الملاحظات',
      sortLabel: 'الترتيب',
      sorts: ['الأحدث أولًا', 'الأقدم أولًا', 'حسب العنوان'],
      pinned: 'مثبّتة',
      today: 'اليوم',
      month: 'نوفمبر',
      copySuffix: '(نسخة)',
      untitled: 'ملاحظة بلا عنوان',
      emptyBody: 'لا نص بعد.',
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
      emptyList: ['لا توجد ملاحظات هنا', 'غيّر البحث أو المجلد أو الوسم.'],
      emptyEditor: ['لا توجد ملاحظة مفتوحة', 'اختر ملاحظة من القائمة، أو أنشئ واحدة جديدة.'],
      back: 'الملاحظات',
      titleLabel: 'عنوان الملاحظة',
      titleHint: 'العنوان',
      bodyLabel: 'نص الملاحظة',
      bodyHint: 'اكتب هنا…',
      closeTab: 'أغلق',
      format: ['عريض', 'مائل', 'تحته خط', 'قائمة المهام'],
      share: 'مشاركة',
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
      menu: ['تثبيت', 'إلغاء التثبيت', 'تكرار', 'نقل إلى', 'حذف'],
      confirm: ['حذف الملاحظة؟', 'ستُحذف «{n}» من كل أجهزتك.', 'احذف', 'إلغاء'],
      status: ['حُفظت الآن', 'جارٍ الحفظ…', 'كلمة', 'العربية'],
      toasts: {
        copied: 'نُسخ رابط الملاحظة.',
        exported: 'جُهّز ملف PDF للتنزيل.',
        printed: 'أُرسلت الملاحظة إلى الطابعة.',
        saved: 'حُفظت التفضيلات.',
        deleted: 'حُذفت الملاحظة.',
        restored: 'أُعيدت الملاحظة.',
        nothing: 'لا شيء للتراجع عنه.',
        invited: 'أُرسلت الدعوة.',
        pinned: 'ثُبّتت الملاحظة في أعلى القائمة.',
        unpinned: 'أُلغي تثبيت الملاحظة.',
        moved: 'نُقلت الملاحظة.',
        duplicated: 'أُنشئت نسخة من الملاحظة.',
        signedOut: 'سُجّل خروجك من الحساب.'
      },
      undo: 'تراجع',
      prefs: {
        title: 'التفضيلات',
        tabs: [
          ['settings', 'عام'],
          ['home', 'المظهر'],
          ['clock', 'الاختصارات'],
          ['user', 'الحساب']
        ],
        start: ['عند الفتح', ['آخر ملاحظة فتحتها', 'ملاحظة جديدة', 'كل الملاحظات']],
        lang: ['لغة الواجهة', ['العربية', 'الإنجليزية']],
        switches: [
          ['تدقيق إملائي أثناء الكتابة', 'يضع خطًا تحت الكلمات غير المعروفة.'],
          ['حفظ تلقائي', 'يحفظ كل تغيير بعد ثانية من آخر حرف.'],
          ['إظهار عدد الكلمات', 'في شريط الحالة أسفل النافذة.']
        ],
        theme: ['السمة', ['فاتحة', 'داكنة', 'حسب الجهاز']],
        size: ['حجم نص الملاحظة', 'بكسل', 'نص للتجربة: هكذا ستبدو ملاحظاتك.'],
        keys: [
          ['ملاحظة جديدة', 'Ctrl N'],
          ['بحث', 'Ctrl F'],
          ['عريض', 'Ctrl B'],
          ['التفضيلات', 'Ctrl ,']
        ],
        account: ['سارة أحمد', 'sara@example.com', 'س', 'الخطة المجانية', 'ترقية الخطة', 'تسجيل الخروج'],
        cancel: 'إلغاء',
        save: 'احفظ التغييرات'
      },
      about: ['عن ملاحظات', 'الإصدار 2.4.1', 'ملاحظاتك في مكان واحد، على كل أجهزتك.', 'حسنًا'],
      closed: ['أُغلقت نافذة ملاحظات.', 'افتح ملاحظات']
    },
    en: {
      app: 'Notes',
      win: ['Close window', 'Minimize window', 'Full screen'],
      menus: [
        [
          'File',
          [
            ['new', 'New note', 'Ctrl N'],
            ['find', 'Find in notes', 'Ctrl F'],
            ['-', '', ''],
            ['export', 'Export PDF', 'Ctrl E'],
            ['print', 'Print', 'Ctrl P'],
            ['-', '', ''],
            ['close', 'Close window', 'Ctrl W']
          ]
        ],
        [
          'Edit',
          [
            ['undo', 'Undo delete', 'Ctrl Z'],
            ['dup', 'Duplicate note', 'Ctrl D'],
            ['copy', 'Copy note link', 'Ctrl L'],
            ['-', '', ''],
            ['prefs', 'Preferences…', 'Ctrl ,']
          ]
        ],
        [
          'View',
          [
            ['side', 'Sidebar', 'Ctrl B'],
            ['list', 'Notes list', 'Ctrl J'],
            ['-', '', ''],
            ['zoomIn', 'Larger text', 'Ctrl +'],
            ['zoomOut', 'Smaller text', 'Ctrl -'],
            ['zoom0', 'Actual size', 'Ctrl 0'],
            ['-', '', ''],
            ['max', 'Full screen', 'F11']
          ]
        ],
        [
          'Help',
          [
            ['keys', 'Keyboard shortcuts', ''],
            ['about', 'About Notes', '']
          ]
        ]
      ],
      tools: ['Search', 'Preferences', 'Folders'],
      action: 'New note',
      folders: [
        ['all', 'All notes', 'home'],
        ['personal', 'Personal', 'user'],
        ['work', 'Work', 'settings'],
        ['archive', 'Archive', 'clock']
      ],
      tagsTitle: 'Tags',
      tags: ['Urgent', 'Ideas', 'Clients'],
      storage: ['Storage used', 2.1, 5, 'GB'],
      search: 'Search notes',
      sortLabel: 'Sort',
      sorts: ['Newest first', 'Oldest first', 'By title'],
      pinned: 'Pinned',
      today: 'Today',
      month: 'Nov',
      copySuffix: '(copy)',
      untitled: 'Untitled note',
      emptyBody: 'No text yet.',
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
      emptyList: ['No notes here', 'Change the search, the folder or the tag.'],
      emptyEditor: ['No note is open', 'Pick a note from the list, or make a new one.'],
      back: 'Notes',
      titleLabel: 'Note title',
      titleHint: 'Title',
      bodyLabel: 'Note text',
      bodyHint: 'Write here…',
      closeTab: 'Close',
      format: ['Bold', 'Italic', 'Underline', 'Checklist'],
      share: 'Share',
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
      menu: ['Pin', 'Unpin', 'Duplicate', 'Move to', 'Delete'],
      confirm: ['Delete the note?', '“{n}” will be deleted from all your devices.', 'Delete', 'Cancel'],
      status: ['Saved just now', 'Saving…', 'words', 'English'],
      toasts: {
        copied: 'The note link was copied.',
        exported: 'The PDF is ready to download.',
        printed: 'The note was sent to the printer.',
        saved: 'Preferences saved.',
        deleted: 'The note was deleted.',
        restored: 'The note is back.',
        nothing: 'Nothing to undo.',
        invited: 'The invitation was sent.',
        pinned: 'The note is pinned to the top of the list.',
        unpinned: 'The note is no longer pinned.',
        moved: 'The note was moved.',
        duplicated: 'A copy of the note was made.',
        signedOut: 'You signed out of your account.'
      },
      undo: 'Undo',
      prefs: {
        title: 'Preferences',
        tabs: [
          ['settings', 'General'],
          ['home', 'Look'],
          ['clock', 'Shortcuts'],
          ['user', 'Account']
        ],
        start: ['On opening', ['The last note I opened', 'A new note', 'All notes']],
        lang: ['Interface language', ['Arabic', 'English']],
        switches: [
          ['Check spelling while typing', 'Underlines words it does not know.'],
          ['Save automatically', 'Saves every change a second after the last key.'],
          ['Show the word count', 'In the status bar at the bottom of the window.']
        ],
        theme: ['Theme', ['Light', 'Dark', 'Like the device']],
        size: ['Note text size', 'px', 'Sample text: this is how your notes will look.'],
        keys: [
          ['New note', 'Ctrl N'],
          ['Search', 'Ctrl F'],
          ['Bold', 'Ctrl B'],
          ['Preferences', 'Ctrl ,']
        ],
        account: ['Sara Ahmed', 'sara@example.com', 'S', 'Free plan', 'Upgrade the plan', 'Sign out'],
        cancel: 'Cancel',
        save: 'Save changes'
      },
      about: ['About Notes', 'Version 2.4.1', 'Your notes in one place, on all your devices.', 'OK'],
      closed: ['The Notes window is closed.', 'Open Notes']
    }
  };

  var CSS = [
    '.sc-desk-stage { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); padding: var(--space-5) var(--space-4); background: var(--color-surface); }',
    '.sc-desk-stage[data-max="true"] { padding: 0; }',
    '.sc-win { position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-block-size: 34rem; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-desk-stage[data-max="true"] .sc-win { min-block-size: 38rem; border-radius: 0; box-shadow: none; }',
    '.sc-win[data-min="true"] { grid-template-rows: auto; min-block-size: 0; }',
    '.sc-win[data-min="true"] > :not(.sc-titlebar) { display: none; }',
    // The title bar, its menus and the window keys.
    '.sc-titlebar { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); border-start-start-radius: inherit; border-start-end-radius: inherit; font-size: var(--sc-small); }',
    '.sc-win[data-min="true"] .sc-titlebar { border-block-end: 0; border-radius: inherit; }',
    '.sc-dots { display: flex; gap: var(--space-2); }',
    '.sc-dot { display: grid; place-items: center; inline-size: 0.85rem; block-size: 0.85rem; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-border); cursor: pointer; transition: transform 0.12s; }',
    '.sc-dot[data-win="close"] { background: var(--color-danger); }',
    '.sc-dot[data-win="min"] { background: var(--color-warning); }',
    '.sc-dot[data-win="max"] { background: var(--color-success); }',
    '.sc-dot:hover { transform: scale(1.15); }',
    '.sc-menus { display: flex; gap: 2px; }',
    '.sc-menuwrap { position: relative; }',
    '.sc-menukey { padding-block: 2px; padding-inline: var(--space-2); color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-sm); font: inherit; cursor: pointer; }',
    '.sc-menukey:hover, .sc-menukey[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-wintitle { flex: 1; min-inline-size: 0; text-align: center; font-weight: 700; overflow-wrap: anywhere; }',
    '.sc-wintools { display: flex; gap: var(--space-1); }',
    '.sc-iconkey { display: inline-grid; place-items: center; flex: none; inline-size: 1.9rem; block-size: 1.9rem; padding: 0; color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-sm); cursor: pointer; }',
    '.sc-iconkey:hover, .sc-iconkey[aria-pressed="true"], .sc-iconkey[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-drawerkey { display: none; }',
    // Menus: the open menu, the note's menu.
    '.sc-dropdown, .sc-ctx { position: absolute; z-index: 4; display: grid; min-inline-size: 14rem; padding: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.12s ease-out; }',
    '.sc-dropdown { inset-block-start: calc(100% + var(--space-2) + 1px); inset-inline-start: 0; }',
    '@keyframes sc-pop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }',
    '.sc-item { display: grid; grid-template-columns: 1.25em minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-sm); font: inherit; text-align: start; cursor: pointer; }',
    '.sc-item:hover, .sc-item:focus-visible { color: var(--color-on-primary); background: var(--color-primary); outline: 0; }',
    '.sc-item:hover kbd, .sc-item:focus-visible kbd { color: inherit; }',
    '.sc-item[data-danger="true"] { color: var(--color-danger); }',
    '.sc-item[data-danger="true"]:hover, .sc-item[data-danger="true"]:focus-visible { color: var(--color-background); background: var(--color-danger); }',
    '.sc-dropdown hr, .sc-ctx hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.sc-ctx small { padding-block: var(--space-1) 0; padding-inline: var(--space-2); color: var(--color-muted-text); }',
    'kbd { font: inherit; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    // The three columns.
    '.sc-desk { display: grid; grid-template-columns: minmax(11rem, 14rem) minmax(13rem, 17rem) minmax(0, 1fr); min-block-size: 0; }',
    '.sc-desk[data-side="false"][data-list="true"] { grid-template-columns: minmax(13rem, 17rem) minmax(0, 1fr); }',
    '.sc-desk[data-side="true"][data-list="false"] { grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr); }',
    '.sc-desk[data-side="false"][data-list="false"] { grid-template-columns: minmax(0, 1fr); }',
    '.sc-desk[data-side="false"] .sc-side, .sc-desk[data-list="false"] .sc-notes { display: none; }',
    '.sc-side, .sc-notes, .sc-editor { min-inline-size: 0; }',
    '.sc-side { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: 2px; padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.sc-side > .hw-btn { inline-size: 100%; margin-block-end: var(--space-3); }',
    '.sc-folder, .sc-label { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-md); font: inherit; text-align: start; cursor: pointer; }',
    '.sc-folder:hover, .sc-label:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.sc-folder > span:nth-child(2), .sc-label > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-folder[aria-current="true"], .sc-label[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.sc-count { margin-inline-start: auto; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; font-weight: 400; }',
    '.sc-side > small { margin-block: var(--space-3) var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-label { padding-block: var(--space-1); font-size: var(--sc-small); }',
    '.sc-swatch { flex: none; inline-size: 0.6rem; block-size: 0.6rem; border-radius: 50%; background: var(--color-danger); }',
    '.sc-swatch[data-tone="1"] { background: var(--color-warning); }',
    '.sc-swatch[data-tone="2"] { background: var(--color-info); }',
    '.sc-storage { display: grid; gap: var(--space-1); margin-block-start: var(--space-4); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-storage > small { color: var(--color-muted-text); }',
    '.sc-meter { display: block; block-size: 0.4em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    // The notes list.
    '.sc-notes { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); border-inline-end: 1px solid var(--color-border); }',
    '.sc-find { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-3); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-find:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sc-find input { flex: 1; min-inline-size: 0; padding-block: var(--space-1); color: var(--color-on-surface); background: transparent; border: 0; font: inherit; font-size: var(--sc-small); outline: 0; }',
    '.sc-sort { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-3); padding-block-end: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-sort select { min-inline-size: 0; max-inline-size: 100%; padding-block: 2px; padding-inline: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-sm); font: inherit; }',
    '.sc-note { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-1); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-3); color: inherit; background: transparent; border: 0; border-block-start: 1px solid var(--color-border); border-inline-start: 3px solid transparent; font: inherit; text-align: start; cursor: pointer; }',
    '.sc-note:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.sc-note[aria-current="true"] { background: var(--color-surface); border-inline-start-color: var(--color-primary); }',
    '.sc-note-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-note-head > strong { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-note > p { margin: 0; overflow: hidden; color: var(--color-muted-text); font-size: var(--sc-small); text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-note > small { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-tag { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); font-weight: 700; }',
    '.sc-tag[data-tone="1"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="2"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sc-pin { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-empty { display: grid; gap: var(--space-1); justify-items: center; padding: var(--space-6) var(--space-4); text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-empty strong { color: var(--color-on-surface); font-size: var(--sc-body); }',
    '.sc-empty .hw-btn { margin-block-start: var(--space-3); }',
    // The open note.
    '.sc-editor { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); }',
    '.sc-doctabs { display: flex; flex-wrap: wrap; align-items: end; gap: 2px; padding-block-start: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-doctab { display: inline-flex; align-items: center; gap: 2px; min-inline-size: 0; max-inline-size: 12rem; margin-block-end: -1px; color: var(--color-muted-text); border: 1px solid transparent; border-block-end: 0; border-start-start-radius: var(--radius-md); border-start-end-radius: var(--radius-md); }',
    '.sc-doctab[data-on="true"] { color: var(--color-on-surface); background: var(--color-background); border-color: var(--color-border); font-weight: 700; }',
    '.sc-doctab > button:first-child { min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3) var(--space-1); overflow: hidden; color: inherit; background: transparent; border: 0; font: inherit; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }',
    '.sc-doctab > .sc-iconkey { inline-size: 1.4rem; block-size: 1.4rem; margin-inline-end: var(--space-1); }',
    '.sc-backkey { display: none; }',
    '.sc-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sc-tool { display: grid; place-items: center; min-inline-size: 1.9rem; block-size: 1.9rem; padding-inline: var(--space-1); color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-sm); font-family: var(--font-heading); font-weight: 700; cursor: pointer; }',
    '.sc-tool:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sc-tool[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 14%, transparent); }',
    '.sc-tool[data-f="i"] { font-style: italic; }',
    '.sc-tool[data-f="u"] { text-decoration: underline; }',
    '.sc-sep { inline-size: 1px; block-size: 1.2rem; margin-inline: var(--space-1); background: var(--color-border); }',
    '.sc-sharewrap { position: relative; margin-inline-start: auto; }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; font-weight: 700; font-size: var(--sc-small); cursor: pointer; }',
    '.sc-alt:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.sc-pop { position: absolute; z-index: 4; inset-block-start: calc(100% + var(--space-2)); inset-inline-end: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); inline-size: min(19rem, 85cqi); padding: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.12s ease-out; }',
    '.sc-pop h3 { margin: 0; font-size: var(--sc-body); overflow-wrap: anywhere; }',
    '.sc-linkrow { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-linkrow > span { flex: 1 1 8rem; min-inline-size: 0; overflow: hidden; padding-block: var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); background: var(--color-surface); border-radius: var(--radius-sm); text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-people { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-people > li { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-people > li > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-people small { color: var(--color-muted-text); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 1.9em; block-size: 1.9em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-faces { display: flex; }',
    '.sc-faces > .sc-avatar { border: 2px solid var(--color-background); }',
    '.sc-faces > .sc-avatar + .sc-avatar { margin-inline-start: -0.5em; }',
    '.sc-invite { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-input { flex: 1 1 8rem; min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); font: inherit; }',
    '.sc-page { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-5); }',
    '.sc-title-input { inline-size: 100%; min-inline-size: 0; padding: 0; color: var(--color-on-surface); background: transparent; border: 0; border-block-end: 1px dashed transparent; font-family: var(--font-heading); font-size: var(--sc-h2); font-weight: 700; outline: 0; }',
    '.sc-title-input:focus { border-block-end-color: var(--color-control-border); }',
    '.sc-meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-body-input { inline-size: 100%; min-inline-size: 0; min-block-size: 7.5em; padding: 0; color: var(--color-on-surface); background: transparent; border: 0; font-family: var(--font-body); line-height: var(--line-height); resize: none; outline: 0; }',
    '.sc-body-input:focus { box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 18%, transparent); border-radius: var(--radius-sm); }',
    '.sc-checks { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }',
    '.sc-check { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-1); color: inherit; background: transparent; border: 0; font: inherit; text-align: start; cursor: pointer; }',
    '.sc-check[aria-checked="true"] > span:last-child { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.15em; block-size: 1.15em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); }',
    '.sc-check[aria-checked="true"] .sc-box { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-attach { display: inline-flex; align-items: center; gap: var(--space-2); justify-self: start; max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-attach > span:nth-child(2) { overflow-wrap: anywhere; }',
    '.sc-attach small { color: var(--color-muted-text); }',
    '.sc-statusbar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block: var(--space-1); padding-inline: var(--space-3); background: var(--color-surface); border-block-start: 1px solid var(--color-border); border-end-start-radius: inherit; border-end-end-radius: inherit; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-sync { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-sync::before { content: ""; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-success); }',
    '.sc-sync[data-busy="true"]::before { background: var(--color-warning); }',
    '.sc-facts { display: flex; flex-wrap: wrap; gap: var(--space-3); font-variant-numeric: tabular-nums; }',
    // Toasts and windows over the app.
    '.sc-toast { position: absolute; z-index: 6; inset-block-end: var(--space-6); inset-inline: var(--space-4); justify-self: center; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2) var(--space-3); inline-size: fit-content; max-inline-size: calc(100% - 2 * var(--space-4)); margin-inline: auto; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-fade 0.18s ease-out; }',
    '@keyframes sc-fade { from { opacity: 0; } to { opacity: 1; } }',
    '.sc-toast button { padding: 0; color: inherit; background: transparent; border: 0; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '.sc-veil { position: absolute; z-index: 5; inset: 0; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: start; padding: var(--space-6) var(--space-3); background: color-mix(in srgb, var(--color-neutral-950) 35%, transparent); border-radius: inherit; animation: sc-fade 0.15s ease-out; }',
    '.sc-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; grid-template-columns: minmax(0, 1fr); inline-size: min(46rem, 100%); max-block-size: 100%; overflow: hidden; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-dialog[data-size="small"] { inline-size: min(24rem, 100%); }',
    '.sc-dialog > .sc-titlebar { justify-content: space-between; }',
    '.sc-dialog h2 { margin: 0; font-size: var(--sc-body); overflow-wrap: anywhere; }',
    '.sc-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-5); overflow-y: auto; }',
    '.sc-dialog-body > p { margin: 0; color: var(--color-muted-text); }',
    '.sc-dialog-foot { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); padding-block: var(--space-3); padding-inline: var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }',
    '.sc-dialog-foot .sc-alt { padding-block: var(--space-2); }',
    '.sc-danger { display: inline-flex; align-items: center; padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-danger); border: 0; border-radius: var(--radius-md); font: inherit; font-weight: 700; cursor: pointer; }',
    '.sc-about { justify-items: center; text-align: center; }',
    '.sc-appicon { display: grid; place-items: center; inline-size: 3.5rem; block-size: 3.5rem; border-radius: var(--radius-lg); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); box-shadow: var(--shadow-md); }',
    '.sc-appicon .hw-icon { inline-size: 1.6rem; block-size: 1.6rem; padding: 0; background: none; border: 0; }',
    // Preferences.
    '.sc-prefs-body { display: grid; grid-template-columns: minmax(9rem, 11rem) minmax(0, 1fr); min-block-size: 0; }',
    '.sc-ptabs { display: grid; align-content: start; gap: 2px; padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-ptab { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-2); color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-md); font: inherit; text-align: start; cursor: pointer; }',
    '.sc-ptab:hover { color: var(--color-on-surface); }',
    '.sc-ptab[aria-selected="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-pcontent { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-4) var(--space-5); min-inline-size: 0; max-block-size: 22rem; overflow-y: auto; }',
    '.sc-pfield { display: grid; gap: var(--space-2); font-size: var(--sc-small); }',
    '.sc-pfield > label, .sc-pfield > strong { font-weight: 700; }',
    '.sc-select { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; }',
    '.sc-themes { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fit, minmax(min(6.5rem, 100%), 1fr)); }',
    '.sc-theme { display: grid; gap: var(--space-1); padding: var(--space-2); color: inherit; background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; text-align: center; cursor: pointer; }',
    '.sc-theme[aria-checked="true"] { border: 2px solid var(--color-primary); font-weight: 700; }',
    '.sc-theme > i { display: grid; grid-template-columns: 30% 1fr; gap: 3px; block-size: 2.6rem; padding: 4px; border-radius: var(--radius-sm); background: var(--color-neutral-50); border: 1px solid var(--color-neutral-200); }',
    '.sc-theme > i::before, .sc-theme > i::after { content: ""; border-radius: 2px; background: var(--color-neutral-200); }',
    '.sc-theme[data-t="1"] > i { background: var(--color-neutral-900); border-color: var(--color-neutral-900); }',
    '.sc-theme[data-t="1"] > i::before, .sc-theme[data-t="1"] > i::after { background: var(--color-neutral-700); }',
    '.sc-theme[data-t="2"] > i { background: linear-gradient(135deg, var(--color-neutral-50) 50%, var(--color-neutral-900) 50%); }',
    '.sc-slider { display: flex; align-items: center; gap: var(--space-3); }',
    '.sc-slider input { flex: 1; min-inline-size: 0; accent-color: var(--color-primary); }',
    '.sc-slider output { min-inline-size: 4.5em; padding-block: 2px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); text-align: center; font-variant-numeric: tabular-nums; }',
    '.sc-sample { margin: 0; padding: var(--space-3); color: var(--color-on-surface); background: var(--color-surface); border-radius: var(--radius-md); line-height: var(--line-height); overflow-wrap: anywhere; }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); font-size: var(--sc-small); }',
    '.sc-switch-row > span { display: grid; gap: 2px; min-inline-size: 0; }',
    '.sc-switch-row small { color: var(--color-muted-text); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-control-border); cursor: pointer; transition: background-color 0.15s; }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.15s; }',
    '.sc-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.sc-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.3em); }',
    '.sc-keys { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-keys > li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3); padding-block-end: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-keys kbd { padding-inline: var(--space-2); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); color: var(--color-on-surface); }',
    '.sc-account { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-account > .sc-avatar { inline-size: 3em; block-size: 3em; font-size: var(--sc-body); }',
    '.sc-account > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; }',
    '.sc-account small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-plan { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); font-weight: 700; }',
    '.sc-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    // The closed window.
    '.sc-closed { display: grid; gap: var(--space-3); justify-items: center; align-content: center; min-block-size: 20rem; text-align: center; color: var(--color-muted-text); }',
    '.sc-closed > p { margin: 0; }',
    '.sc-reopen { display: grid; gap: var(--space-2); justify-items: center; padding: var(--space-3); color: var(--color-on-surface); background: transparent; border: 0; border-radius: var(--radius-lg); font: inherit; font-weight: 700; cursor: pointer; }',
    '.sc-reopen:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '@container (max-width: 52rem) {',
    '  .sc-desk, .sc-desk[data-side="false"][data-list="true"], .sc-desk[data-side="true"][data-list="false"] { grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr); }',
    '  .sc-desk[data-side="false"] { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-desk[data-view="list"][data-list="true"] .sc-editor { display: none; }',
    '  .sc-desk[data-view="editor"] .sc-notes { display: none; }',
    '  .sc-desk[data-view="editor"][data-list="true"] .sc-backkey { display: inline-grid; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .sc-desk-stage { padding: var(--space-3) var(--space-2); }',
    '  .sc-desk, .sc-desk[data-side] { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-desk .sc-side { display: none; }',
    '  .sc-desk[data-drawer="true"] .sc-side { display: grid; border-inline-end: 0; border-block-end: 1px solid var(--color-border); }',
    '  .sc-desk[data-drawer="true"] .sc-notes, .sc-desk[data-drawer="true"] .sc-editor { display: none; }',
    '  .sc-menus, .sc-wintools > [data-k="w-search"] { display: none; }',
    '  .sc-drawerkey { display: inline-grid; }',
    '  .sc-prefs-body { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-ptabs { display: flex; flex-wrap: wrap; border-inline-end: 0; border-block-end: 1px solid var(--color-border); }',
    '  .sc-pcontent { padding: var(--space-3); max-block-size: 18rem; }',
    '  .sc-dialog-body { padding: var(--space-3); }',
    '  .sc-veil { padding: var(--space-3) var(--space-2); }',
    '  .sc-page { padding: var(--space-3); }',
    '  .sc-toolbar { padding-inline: var(--space-2); }',
    '}'
  ].join('\n');

  // data-k → its node in the latest drawing (handlers of an older drawing focus the new nodes through it).
  var made = {};
  var pointer = null; // where the pointer was last seen over the example

  // The notes as the app starts: n is the sample note (its text in TEXT), title and body the user's own once typed.
  function start() {
    return {
      notes: [
        { id: 1, n: 0, folder: 'work', tag: 0, day: 1, pinned: true, checks: [true, true, false] },
        { id: 2, n: 1, folder: 'personal', tag: 1, day: 3, pinned: false, checks: [] },
        { id: 3, n: 2, folder: 'personal', tag: -1, day: 4, pinned: false, checks: [false, true, false] },
        { id: 4, n: 3, folder: 'work', tag: 2, day: 6, pinned: false, checks: [] },
        { id: 5, n: 4, folder: 'archive', tag: -1, day: 12, pinned: false, checks: [] }
      ],
      next: 6,
      folder: 'all',
      tag: -1,
      q: '',
      sort: 0,
      tabs: [1, 2],
      active: 1,
      view: 'list',
      drawer: false,
      menu: -1,
      side: true,
      list: true,
      zoom: 1,
      max: false,
      min: false,
      closed: false,
      fmt: { b: false, i: false, u: false, c: true },
      share: false,
      invited: [],
      invite: '',
      ctxMenu: null,
      confirm: null,
      about: false,
      prefs: null,
      saved: { tab: 0, theme: 2, size: 16, spell: true, auto: true, words: true, start: 0, lang: 0 },
      toast: null,
      tick: 0,
      trash: null,
      saving: false,
      typed: 0
    };
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    made = {};
    var rtl = ctx.lang === 'ar';

    function k(node, name) {
      node.setAttribute('data-k', name);
      made[name] = node;
      return node;
    }
    // After ctx.set() the scene is drawn again: focus the new node with that key.
    function setThen(patch, name) {
      ctx.set(patch);
      if (name && made[name] && made[name].isConnected) made[name].focus();
    }
    function key(tag, cls, text, name) {
      var b = el(tag || 'button', cls, text);
      if (b.tagName === 'BUTTON') b.type = 'button';
      if (name) k(b, name);
      return b;
    }
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function kbd(keys) {
      var n = el('kbd', null, keys);
      n.setAttribute('dir', 'ltr');
      return n;
    }
    function toast(m, undo, focus) {
      S.tick++;
      var t = S.tick;
      setThen({ toast: { m: m, undo: !!undo, t: t } }, focus);
      ctx.later(undo ? 6000 : 3500, function (s) {
        if (s.toast && s.toast.t === t) s.toast = null;
      });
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
      if (!t) t = T.untitled;
      return n.copy ? t + ' ' + T.copySuffix : t;
    }
    function bodyOf(n) {
      return typeof n.body === 'string' ? n.body : sample(n) ? sample(n)[1] : '';
    }
    function dateOf(n) {
      return n.day === 0 ? T.today : ctx.num(30 - n.day) + ' ' + T.month;
    }
    function words(text) {
      return text.trim() ? text.trim().split(/\s+/).length : 0;
    }
    function folderName(id) {
      for (var i = 0; i < T.folders.length; i++) if (T.folders[i][0] === id) return T.folders[i][1];
      return '';
    }
    function shown() {
      var q = S.q.trim().toLowerCase();
      var list = S.notes.filter(function (n) {
        if (S.folder !== 'all' && n.folder !== S.folder) return false;
        if (S.tag >= 0 && n.tag !== S.tag) return false;
        if (q && (titleOf(n) + ' ' + bodyOf(n)).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      list.sort(function (a, b) {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (S.sort === 2) return titleOf(a).localeCompare(titleOf(b), ctx.lang);
        return S.sort === 0 ? a.day - b.day : b.day - a.day;
      });
      return list;
    }
    function open(id) {
      var tabs = S.tabs.indexOf(id) === -1 ? S.tabs.concat([id]) : S.tabs;
      setThen({ tabs: tabs, active: id, view: 'editor', ctxMenu: null, drawer: false }, 'title');
    }
    function create() {
      var id = S.next;
      var folder = S.folder === 'all' || S.folder === 'archive' ? 'personal' : S.folder;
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
      S.next = id + 1;
      S.q = '';
      S.tag = -1;
      open(id);
    }
    function duplicate(id) {
      var n = note(id);
      if (!n) return;
      var copy = JSON.parse(JSON.stringify(n));
      copy.id = S.next;
      copy.copy = true;
      copy.pinned = false;
      copy.day = 0;
      S.next++;
      S.notes.splice(S.notes.indexOf(n) + 1, 0, copy);
      S.ctxMenu = null;
      toast('duplicated', false, 'note-' + id);
    }
    function remove(id) {
      var n = note(id);
      if (!n) return;
      var at = S.notes.indexOf(n);
      S.notes.splice(at, 1);
      S.tabs = S.tabs.filter(function (t) {
        return t !== id;
      });
      if (S.active === id) S.active = S.tabs.length ? S.tabs[S.tabs.length - 1] : null;
      S.trash = { note: n, at: at };
      S.confirm = null;
      toast('deleted', true, 'toast-undo');
    }
    function undo() {
      if (!S.trash) return toast('nothing');
      var n = S.trash.note;
      S.notes.splice(Math.min(S.trash.at, S.notes.length), 0, n);
      S.trash = null;
      toast('restored', false, 'note-' + n.id);
    }
    function closeTab(id) {
      var i = S.tabs.indexOf(id);
      var tabs = S.tabs.filter(function (t) {
        return t !== id;
      });
      var active = S.active === id ? (tabs.length ? tabs[Math.max(0, i - 1)] : null) : S.active;
      setThen({ tabs: tabs, active: active }, active ? 'tab-' + active : 'new-empty');
    }
    function typedNow() {
      // The status bar says «saving…», then «saved» a moment after the last key.
      S.typed++;
      var t = S.typed;
      S.saving = true;
      ctx.later(900, function (s) {
        if (s.typed === t) s.saving = false;
      });
    }
    function openPrefs(tab) {
      var d = JSON.parse(JSON.stringify(S.saved));
      if (typeof tab === 'number') d.tab = tab;
      setThen({ prefs: d, menu: -1, share: false }, 'ptab-' + d.tab);
    }
    function run(id, from) {
      S.menu = -1;
      var back = 'm-' + from;
      if (id === 'new') return create();
      if (id === 'find') return setThen({ list: true, view: 'list', drawer: false }, 'search');
      if (id === 'export') return toast('exported', false, back);
      if (id === 'print') return toast('printed', false, back);
      if (id === 'close') return setThen({ closed: true }, 'reopen');
      if (id === 'undo') return undo();
      if (id === 'dup') return S.active ? duplicate(S.active) : toast('nothing', false, back);
      if (id === 'copy') return toast('copied', false, back);
      if (id === 'prefs') return openPrefs();
      if (id === 'side') return setThen({ side: !S.side }, back);
      if (id === 'list') return setThen({ list: !S.list }, back);
      if (id === 'zoomIn') return setThen({ zoom: Math.min(1.5, Math.round((S.zoom + 0.1) * 10) / 10) }, back);
      if (id === 'zoomOut') return setThen({ zoom: Math.max(0.8, Math.round((S.zoom - 0.1) * 10) / 10) }, back);
      if (id === 'zoom0') return setThen({ zoom: 1 }, back);
      if (id === 'max') return setThen({ max: !S.max }, back);
      if (id === 'keys') return openPrefs(2);
      if (id === 'about') return setThen({ about: true }, 'about-ok');
    }
    function checked(id) {
      if (id === 'side') return S.side;
      if (id === 'list') return S.list;
      if (id === 'max') return S.max;
      return null;
    }
    // Arrow keys through a list of menu items (Home and End to its ends).
    function arrows(items) {
      return function (e) {
        var at = items.indexOf(e.target);
        var next = null;
        if (e.key === 'ArrowDown') next = (at + 1) % items.length;
        else if (e.key === 'ArrowUp') next = (at - 1 + items.length) % items.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = items.length - 1;
        if (next === null) return false;
        e.preventDefault();
        items[next].focus();
        return true;
      };
    }

    var stage = el('div', 'sc-desk-stage');
    stage.setAttribute('data-max', String(S.max));

    // A click outside an open menu, the share box or the note's menu closes it.
    stage.addEventListener('pointermove', function (e) {
      pointer = [e.clientX, e.clientY];
    });
    stage.addEventListener('pointerdown', function (e) {
      pointer = [e.clientX, e.clientY];
      var t = e.target;
      var patch = {};
      if (S.menu >= 0 && !t.closest('.sc-menuwrap')) patch.menu = -1;
      if (S.share && !t.closest('.sc-sharewrap')) patch.share = false;
      if (S.ctxMenu && !t.closest('.sc-ctx')) patch.ctxMenu = null;
      if (Object.keys(patch).length) ctx.set(patch);
    });
    // Esc closes what is on top, and gives the focus back to what opened it.
    stage.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (S.ctxMenu) setThen({ ctxMenu: null }, 'note-' + S.ctxMenu.id);
      else if (S.menu >= 0) setThen({ menu: -1 }, 'm-' + S.menu);
      else if (S.confirm) setThen({ confirm: null }, 'note-' + S.confirm);
      else if (S.about) setThen({ about: false }, 'm-3');
      else if (S.prefs) setThen({ prefs: null }, 'w-prefs');
      else if (S.share) setThen({ share: false }, 'share');
      else return;
      e.preventDefault();
    });

    if (S.closed) {
      var gone = el('div', 'sc-closed');
      gone.appendChild(el('p', null, T.closed[0]));
      var re = key('button', 'sc-reopen', null, 'reopen');
      var icon = el('span', 'sc-appicon');
      icon.appendChild(ctx.icon('check'));
      re.appendChild(icon);
      re.appendChild(el('span', null, T.closed[1]));
      re.addEventListener('click', function () {
        setThen({ closed: false, min: false }, 'm-0');
      });
      gone.appendChild(re);
      stage.appendChild(gone);
      return stage;
    }

    var win = el('div', 'sc-win');
    win.setAttribute('data-min', String(S.min));
    win.setAttribute('role', 'group');
    win.setAttribute('aria-label', T.app);

    // The title bar.
    var bar = el('div', 'sc-titlebar');
    var dots = el('div', 'sc-dots');
    ['close', 'min', 'max'].forEach(function (w, i) {
      var d = key('button', 'sc-dot', null, 'win-' + w);
      d.setAttribute('data-win', w);
      d.setAttribute('aria-label', T.win[i]);
      if (w !== 'close') d.setAttribute('aria-pressed', String(w === 'min' ? S.min : S.max));
      d.addEventListener('click', function () {
        if (w === 'close') setThen({ closed: true, menu: -1 }, 'reopen');
        else if (w === 'min') setThen({ min: !S.min, menu: -1 }, 'win-min');
        else setThen({ max: !S.max }, 'win-max');
      });
      dots.appendChild(d);
    });
    bar.appendChild(dots);
    var drawerKey = key('button', 'sc-iconkey sc-drawerkey', null, 'drawer');
    drawerKey.setAttribute('aria-label', T.tools[2]);
    drawerKey.setAttribute('aria-expanded', String(S.drawer));
    drawerKey.appendChild(ctx.icon('menu'));
    drawerKey.addEventListener('click', function () {
      setThen({ drawer: !S.drawer }, 'drawer');
    });
    bar.appendChild(drawerKey);

    var menus = el('div', 'sc-menus');
    T.menus.forEach(function (m, i) {
      var wrap = el('div', 'sc-menuwrap');
      var mk = key('button', 'sc-menukey', m[0], 'm-' + i);
      mk.setAttribute('aria-haspopup', 'menu');
      mk.setAttribute('aria-expanded', String(S.menu === i));
      mk.addEventListener('click', function () {
        if (S.menu === i) return setThen({ menu: -1 }, 'm-' + i);
        setThen({ menu: i, share: false, ctxMenu: null }, 'mi-' + i + '-0');
      });
      mk.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setThen({ menu: i, share: false, ctxMenu: null }, 'mi-' + i + '-0');
        }
      });
      // While a menu is open, pointing at another menu opens it, as on a desktop (only a pointer that really moves:
      // a redraw puts a new key under a pointer that stays still).
      mk.addEventListener('pointermove', function (e) {
        var moved = !pointer || Math.abs(e.clientX - pointer[0]) + Math.abs(e.clientY - pointer[1]) > 2;
        if (moved && S.menu >= 0 && S.menu !== i) setThen({ menu: i }, 'm-' + i);
      });
      wrap.appendChild(mk);
      if (S.menu === i) {
        var drop = el('div', 'sc-dropdown');
        drop.setAttribute('role', 'menu');
        drop.setAttribute('aria-label', m[0]);
        var items = [];
        m[1].forEach(function (it) {
          if (it[0] === '-') return drop.appendChild(el('hr'));
          var b = key('button', 'sc-item', null, 'mi-' + i + '-' + items.length);
          var on = checked(it[0]);
          b.setAttribute('role', on === null ? 'menuitem' : 'menuitemcheckbox');
          b.setAttribute('data-action', it[0]);
          if (on !== null) b.setAttribute('aria-checked', String(on));
          b.appendChild(on ? ctx.icon('check') : el('span'));
          b.appendChild(el('span', null, it[1]));
          b.appendChild(it[2] ? kbd(it[2]) : el('span'));
          b.addEventListener('click', function () {
            run(it[0], i);
          });
          items.push(b);
          drop.appendChild(b);
        });
        var move = arrows(items);
        drop.addEventListener('keydown', function (e) {
          if (move(e)) return;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            // To the next menu in the reading direction.
            var step = (e.key === 'ArrowLeft') === rtl ? 1 : -1;
            var to = (i + step + T.menus.length) % T.menus.length;
            e.preventDefault();
            setThen({ menu: to }, 'mi-' + to + '-0');
          } else if (e.key === 'Tab') ctx.set({ menu: -1 });
        });
        wrap.appendChild(drop);
      }
      menus.appendChild(wrap);
    });
    bar.appendChild(menus);
    var open1 = S.active ? note(S.active) : null;
    bar.appendChild(el('div', 'sc-wintitle', open1 ? titleOf(open1) + ' — ' + T.app : T.app));
    var wintools = el('div', 'sc-wintools');
    var findKey = key('button', 'sc-iconkey', null, 'w-search');
    findKey.setAttribute('aria-label', T.tools[0]);
    findKey.appendChild(ctx.icon('search'));
    findKey.addEventListener('click', function () {
      run('find', 0);
    });
    wintools.appendChild(findKey);
    var gear = key('button', 'sc-iconkey', null, 'w-prefs');
    gear.setAttribute('aria-label', T.tools[1]);
    gear.setAttribute('aria-haspopup', 'dialog');
    gear.appendChild(ctx.icon('settings'));
    gear.addEventListener('click', function () {
      openPrefs();
    });
    wintools.appendChild(gear);
    bar.appendChild(wintools);
    bar.addEventListener('dblclick', function (e) {
      if (e.target === bar || e.target.classList.contains('sc-wintitle')) ctx.set({ max: !S.max });
    });
    win.appendChild(bar);

    // The columns.
    var desk = el('div', 'sc-desk');
    desk.setAttribute('data-side', String(S.side));
    desk.setAttribute('data-list', String(S.list));
    desk.setAttribute('data-view', S.active ? S.view : 'list');
    desk.setAttribute('data-drawer', String(S.drawer));

    var side = el('nav', 'sc-side');
    side.setAttribute('aria-label', T.tools[2]);
    var newKey = ctx.button(T.action);
    k(newKey, 'new');
    newKey.addEventListener('click', create);
    side.appendChild(newKey);
    T.folders.forEach(function (f) {
      var row = key('button', 'sc-folder', null, 'folder-' + f[0]);
      row.appendChild(ctx.icon(f[2]));
      row.appendChild(el('span', null, f[1]));
      var count = S.notes.filter(function (n) {
        return f[0] === 'all' || n.folder === f[0];
      }).length;
      row.appendChild(el('span', 'sc-count', ctx.num(count)));
      row.setAttribute('aria-current', String(S.folder === f[0]));
      row.addEventListener('click', function () {
        setThen({ folder: f[0], drawer: false, view: 'list' }, 'folder-' + f[0]);
      });
      side.appendChild(row);
    });
    side.appendChild(el('small', null, T.tagsTitle));
    T.tags.forEach(function (t, i) {
      var b = key('button', 'sc-label', null, 'tag-' + i);
      var sw = el('span', 'sc-swatch');
      sw.setAttribute('data-tone', String(i));
      b.appendChild(sw);
      b.appendChild(el('span', null, t));
      var count = S.notes.filter(function (n) {
        return n.tag === i;
      }).length;
      b.appendChild(el('span', 'sc-count', ctx.num(count)));
      b.setAttribute('aria-pressed', String(S.tag === i));
      b.addEventListener('click', function () {
        setThen({ tag: S.tag === i ? -1 : i, drawer: false, view: 'list' }, 'tag-' + i);
      });
      side.appendChild(b);
    });
    var storage = el('div', 'sc-storage');
    storage.appendChild(el('small', null, T.storage[0]));
    var meter = el('span', 'sc-meter');
    var fill = el('span');
    fill.style.inlineSize = Math.round((T.storage[1] / T.storage[2]) * 100) + '%';
    meter.appendChild(fill);
    storage.appendChild(meter);
    var used = ctx.num(T.storage[1], { minimumFractionDigits: 1 }) + ' / ' + ctx.num(T.storage[2]);
    storage.appendChild(el('span', null, used + ' ' + T.storage[3]));
    side.appendChild(storage);
    desk.appendChild(side);

    // The notes list.
    var notes = el('div', 'sc-notes');
    var find = el('label', 'sc-find');
    find.appendChild(ctx.icon('search'));
    var q = k(el('input'), 'search');
    q.type = 'search';
    q.value = S.q;
    q.placeholder = T.search;
    q.setAttribute('aria-label', T.search);
    q.addEventListener('input', function () {
      ctx.set({ q: q.value });
    });
    find.appendChild(q);
    notes.appendChild(find);
    var list = shown();
    var sort = el('div', 'sc-sort');
    var sl = el('label', null, T.sortLabel);
    sl.setAttribute('for', 'sc-sort-select');
    sort.appendChild(sl);
    var sel = k(el('select'), 'sort');
    sel.id = 'sc-sort-select';
    T.sorts.forEach(function (s, i) {
      var o = el('option', null, s);
      o.value = String(i);
      sel.appendChild(o);
    });
    sel.value = String(S.sort);
    sel.addEventListener('change', function () {
      ctx.set({ sort: Number(sel.value) });
    });
    sort.appendChild(sel);
    notes.appendChild(sort);
    if (!list.length) {
      var none = el('div', 'sc-empty');
      none.appendChild(el('strong', null, T.emptyList[0]));
      none.appendChild(el('span', null, T.emptyList[1]));
      notes.appendChild(none);
    }
    list.forEach(function (n) {
      var item = key('button', 'sc-note', null, 'note-' + n.id);
      item.setAttribute('aria-current', String(S.active === n.id));
      var nh = el('span', 'sc-note-head');
      nh.appendChild(el('strong', null, titleOf(n)));
      if (n.pinned) nh.appendChild(el('span', 'sc-pin', T.pinned));
      item.appendChild(nh);
      item.appendChild(el('p', null, bodyOf(n) || T.emptyBody));
      var meta = el('small');
      meta.appendChild(el('span', null, dateOf(n)));
      if (n.tag >= 0) {
        var tag = el('span', 'sc-tag', T.tags[n.tag]);
        tag.setAttribute('data-tone', String(n.tag));
        meta.appendChild(tag);
      }
      item.appendChild(meta);
      item.addEventListener('click', function () {
        open(n.id);
      });
      // The note's own menu: a right click, or the menu key / Shift+F10 on the keyboard.
      item.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        var box = win.getBoundingClientRect();
        var x = rtl ? box.right - e.clientX : e.clientX - box.left;
        setThen({ ctxMenu: { id: n.id, x: x, y: e.clientY - box.top }, menu: -1, share: false }, 'cm-0');
      });
      item.addEventListener('keydown', function (e) {
        if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return;
        e.preventDefault();
        var box = win.getBoundingClientRect();
        var r = item.getBoundingClientRect();
        var x = (rtl ? box.right - r.right : r.left - box.left) + 16;
        setThen({ ctxMenu: { id: n.id, x: x, y: r.bottom - box.top }, menu: -1 }, 'cm-0');
      });
      notes.appendChild(item);
    });
    desk.appendChild(notes);

    // The open note.
    var editor = el('div', 'sc-editor');
    var docs = el('div', 'sc-doctabs');
    var back = key('button', 'sc-iconkey sc-backkey', null, 'back');
    back.setAttribute('aria-label', T.back);
    var backIcon = ctx.icon('arrow');
    backIcon.style.transform = 'rotate(180deg)';
    back.appendChild(backIcon);
    back.addEventListener('click', function () {
      setThen({ view: 'list' }, S.active ? 'note-' + S.active : 'search');
    });
    docs.appendChild(back);
    S.tabs.forEach(function (id) {
      var n = note(id);
      if (!n) return;
      var tab = el('span', 'sc-doctab');
      tab.setAttribute('data-on', String(S.active === id));
      var tb = key('button', null, titleOf(n), 'tab-' + id);
      if (S.active === id) tb.setAttribute('aria-current', 'page');
      tb.addEventListener('click', function () {
        setThen({ active: id, view: 'editor' }, 'tab-' + id);
      });
      tab.appendChild(tb);
      var x = key('button', 'sc-iconkey', null, 'close-' + id);
      x.setAttribute('aria-label', T.closeTab + ': ' + titleOf(n));
      x.appendChild(ctx.icon('close'));
      x.addEventListener('click', function () {
        closeTab(id);
      });
      tab.appendChild(x);
      docs.appendChild(tab);
    });
    editor.appendChild(docs);

    var current = S.active ? note(S.active) : null;
    var prefs = S.prefs || S.saved;
    if (!current) {
      var blank = el('div', 'sc-empty');
      blank.appendChild(el('strong', null, T.emptyEditor[0]));
      blank.appendChild(el('span', null, T.emptyEditor[1]));
      var nb = ctx.button(T.action);
      k(nb, 'new-empty');
      nb.addEventListener('click', create);
      blank.appendChild(nb);
      editor.appendChild(blank);
    } else {
      var toolbar = el('div', 'sc-toolbar');
      toolbar.setAttribute('role', 'toolbar');
      toolbar.setAttribute('aria-label', T.format.join(', '));
      [
        ['b', 'B'],
        ['i', 'I'],
        ['u', 'U']
      ].forEach(function (f, i) {
        var b = key('button', 'sc-tool', f[1], 'fmt-' + f[0]);
        b.setAttribute('data-f', f[0]);
        b.setAttribute('aria-label', T.format[i]);
        b.setAttribute('aria-pressed', String(S.fmt[f[0]]));
        b.addEventListener('click', function () {
          S.fmt[f[0]] = !S.fmt[f[0]];
          setThen({}, 'fmt-' + f[0]);
        });
        toolbar.appendChild(b);
      });
      toolbar.appendChild(el('span', 'sc-sep'));
      var cl = key('button', 'sc-tool', null, 'fmt-c');
      cl.setAttribute('aria-label', T.format[3]);
      cl.setAttribute('aria-pressed', String(S.fmt.c));
      cl.appendChild(ctx.icon('check'));
      cl.addEventListener('click', function () {
        S.fmt.c = !S.fmt.c;
        setThen({}, 'fmt-c');
      });
      toolbar.appendChild(cl);
      var sw = el('div', 'sc-sharewrap');
      var share = key('button', 'sc-alt', null, 'share');
      share.setAttribute('aria-expanded', String(S.share));
      share.setAttribute('aria-haspopup', 'dialog');
      share.appendChild(ctx.icon('user'));
      share.appendChild(el('span', null, T.share));
      share.addEventListener('click', function () {
        setThen({ share: !S.share, menu: -1, ctxMenu: null }, S.share ? 'share' : 'copy-link');
      });
      sw.appendChild(share);
      if (S.share) {
        var B = T.shareBox;
        var pop = el('div', 'sc-pop');
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', B.title);
        pop.appendChild(el('h3', null, B.title + ': ' + titleOf(current)));
        var lr = el('div', 'sc-linkrow');
        var link = el('span', null, B.link);
        link.setAttribute('dir', 'ltr');
        lr.appendChild(link);
        var copy = key('button', 'sc-alt', B.copy, 'copy-link');
        copy.addEventListener('click', function () {
          S.share = false;
          toast('copied', false, 'share');
        });
        lr.appendChild(copy);
        pop.appendChild(lr);
        var people = el('ul', 'sc-people');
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
        var inv = el('div', 'sc-invite');
        var mail = k(el('input', 'sc-input'), 'invite');
        mail.type = 'email';
        mail.value = S.invite;
        mail.placeholder = B.inviteHint;
        mail.setAttribute('dir', 'ltr');
        mail.setAttribute('aria-label', B.inviteLabel);
        mail.addEventListener('input', function () {
          ctx.keep({ invite: mail.value });
        });
        var send = key('button', 'sc-alt', B.invite, 'invite-send');
        var invite = function () {
          var v = mail.value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
            mail.setAttribute('aria-invalid', 'true');
            return mail.focus();
          }
          S.invited = S.invited.concat([v]);
          S.invite = '';
          toast('invited', false, 'invite');
        };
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
        sw.appendChild(pop);
      }
      toolbar.appendChild(sw);
      editor.appendChild(toolbar);

      var page = el('div', 'sc-page');
      var title = k(el('input', 'sc-title-input'), 'title');
      title.value = typeof current.title === 'string' ? current.title : sample(current) ? sample(current)[0] : '';
      title.placeholder = T.titleHint;
      title.setAttribute('aria-label', T.titleLabel);
      title.addEventListener('input', function () {
        current.title = title.value;
        current.copy = false;
        typedNow();
        ctx.set({});
      });
      page.appendChild(title);
      var meta = el('div', 'sc-meta');
      meta.appendChild(el('span', null, folderName(current.folder) + ' · ' + dateOf(current)));
      var faces = el('span', 'sc-faces');
      T.shareBox.people.forEach(function (p) {
        faces.appendChild(avatar(p[2]));
      });
      meta.appendChild(faces);
      page.appendChild(meta);
      var body = k(el('textarea', 'sc-body-input'), 'body');
      body.value = bodyOf(current);
      body.placeholder = T.bodyHint;
      body.rows = 5;
      body.setAttribute('aria-label', T.bodyLabel);
      body.style.fontSize = 'calc(var(--sc-body) * ' + ((prefs.size / 16) * S.zoom).toFixed(3) + ')';
      body.style.fontWeight = S.fmt.b ? '700' : '400';
      body.style.fontStyle = S.fmt.i ? 'italic' : 'normal';
      body.style.textDecorationLine = S.fmt.u ? 'underline' : 'none';
      body.spellcheck = !!prefs.spell;
      body.addEventListener('input', function () {
        current.body = body.value;
        typedNow();
        ctx.set({});
      });
      page.appendChild(body);
      var items = sample(current) ? sample(current)[2] : [];
      if (S.fmt.c && items.length) {
        var checks = el('ul', 'sc-checks');
        items.forEach(function (c, i) {
          var li = el('li');
          var b = key('button', 'sc-check', null, 'check-' + i);
          b.setAttribute('role', 'checkbox');
          b.setAttribute('aria-checked', String(!!current.checks[i]));
          var bx = el('span', 'sc-box');
          if (current.checks[i]) bx.appendChild(ctx.icon('check'));
          b.appendChild(bx);
          b.appendChild(el('span', null, c));
          b.addEventListener('click', function () {
            current.checks[i] = !current.checks[i];
            setThen({}, 'check-' + i);
          });
          li.appendChild(b);
          checks.appendChild(li);
        });
        page.appendChild(checks);
      }
      if (current.n === 0) {
        page.appendChild(ctx.card(T.reminder[0], T.reminder[1]));
        var attach = el('span', 'sc-attach');
        attach.appendChild(ctx.icon('clock'));
        var fname = el('span');
        fname.appendChild(el('bdi', null, T.file[0]));
        attach.appendChild(fname);
        attach.appendChild(el('small', null, T.file[1]));
        page.appendChild(attach);
      }
      editor.appendChild(page);
    }
    desk.appendChild(editor);
    win.appendChild(desk);

    var status = el('div', 'sc-statusbar');
    var sync = el('span', 'sc-sync', S.saving ? T.status[1] : T.status[0]);
    sync.setAttribute('data-busy', String(S.saving));
    status.appendChild(sync);
    var facts = el('div', 'sc-facts');
    if (prefs.words && current)
      facts.appendChild(el('span', null, ctx.num(words(bodyOf(current))) + ' ' + T.status[2]));
    facts.appendChild(el('span', null, T.status[3]));
    facts.appendChild(el('span', null, ctx.num(S.zoom, { style: 'percent' })));
    status.appendChild(facts);
    win.appendChild(status);

    // The note's menu.
    if (S.ctxMenu && note(S.ctxMenu.id)) {
      var cn = note(S.ctxMenu.id);
      var cm = el('div', 'sc-ctx');
      cm.setAttribute('role', 'menu');
      cm.setAttribute('aria-label', titleOf(cn));
      // Inside the window: no farther than its width allows (the menu is about 15rem wide).
      cm.style.insetInlineStart = 'clamp(4px, ' + Math.round(S.ctxMenu.x) + 'px, calc(100% - 15.5rem))';
      cm.style.insetBlockStart = Math.max(4, Math.round(S.ctxMenu.y)) + 'px';
      var cms = [];
      var cmItem = function (label, fn, danger) {
        var b = key('button', 'sc-item', null, 'cm-' + cms.length);
        b.setAttribute('role', 'menuitem');
        if (danger) b.setAttribute('data-danger', 'true');
        b.appendChild(el('span'));
        b.appendChild(el('span', null, label));
        b.appendChild(el('span'));
        b.addEventListener('click', fn);
        cms.push(b);
        cm.appendChild(b);
      };
      cmItem(cn.pinned ? T.menu[1] : T.menu[0], function () {
        cn.pinned = !cn.pinned;
        S.ctxMenu = null;
        toast(cn.pinned ? 'pinned' : 'unpinned', false, 'note-' + cn.id);
      });
      cmItem(T.menu[2], function () {
        duplicate(cn.id);
      });
      cm.appendChild(el('hr'));
      cm.appendChild(el('small', null, T.menu[3]));
      T.folders.slice(1).forEach(function (f) {
        if (f[0] === cn.folder) return;
        cmItem(f[1], function () {
          cn.folder = f[0];
          S.ctxMenu = null;
          toast('moved', false, 'note-' + cn.id);
        });
      });
      cm.appendChild(el('hr'));
      cmItem(
        T.menu[4],
        function () {
          setThen({ confirm: cn.id, ctxMenu: null }, 'confirm-no');
        },
        true
      );
      cm.addEventListener('keydown', arrows(cms));
      win.appendChild(cm);
    }

    // Windows over the app: delete, preferences, about. Each holds the focus while it is open.
    function veil(dialog) {
      var v = el('div', 'sc-veil');
      v.appendChild(dialog);
      v.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var all = Array.prototype.filter.call(dialog.querySelectorAll('button, input, select, textarea'), function (n) {
          return n.tabIndex >= 0 || n.hasAttribute('data-pk-out');
        });
        if (!all.length) return;
        var first = all[0];
        var last = all[all.length - 1];
        if (e.shiftKey && e.target === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && e.target === last) {
          e.preventDefault();
          first.focus();
        }
      });
      win.appendChild(v);
    }
    function dialogBox(id, label, size) {
      var d = el('div', 'sc-dialog');
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', id);
      if (size) d.setAttribute('data-size', size);
      var head = el('div', 'sc-titlebar');
      var h = el('h2', null, label);
      h.id = id;
      head.appendChild(h);
      return { d: d, head: head };
    }

    if (S.confirm && note(S.confirm)) {
      var cid = S.confirm;
      var c = dialogBox('sc-confirm-title', T.confirm[0], 'small');
      c.d.appendChild(c.head);
      var cb = el('div', 'sc-dialog-body');
      cb.appendChild(el('p', null, T.confirm[1].replace('{n}', titleOf(note(cid)))));
      c.d.appendChild(cb);
      var cf = el('div', 'sc-dialog-foot');
      var no = key('button', 'sc-alt', T.confirm[3], 'confirm-no');
      no.addEventListener('click', function () {
        setThen({ confirm: null }, 'note-' + cid);
      });
      var yes = key('button', 'sc-danger', T.confirm[2], 'confirm-yes');
      yes.addEventListener('click', function () {
        remove(cid);
      });
      cf.appendChild(no);
      cf.appendChild(yes);
      c.d.appendChild(cf);
      veil(c.d);
    } else if (S.about) {
      var A = T.about;
      var a = dialogBox('sc-about-title', A[0], 'small');
      var ax = key('button', 'sc-iconkey', null, 'about-x');
      ax.setAttribute('aria-label', A[3]);
      ax.appendChild(ctx.icon('close'));
      ax.addEventListener('click', function () {
        setThen({ about: false }, 'm-3');
      });
      a.head.appendChild(ax);
      a.d.appendChild(a.head);
      var ab = el('div', 'sc-dialog-body sc-about');
      var ai = el('span', 'sc-appicon');
      ai.appendChild(ctx.icon('check'));
      ab.appendChild(ai);
      ab.appendChild(el('strong', null, T.app));
      ab.appendChild(el('span', null, A[1]));
      ab.appendChild(el('p', null, A[2]));
      a.d.appendChild(ab);
      var af = el('div', 'sc-dialog-foot');
      var ok = ctx.button(A[3]);
      k(ok, 'about-ok');
      ok.addEventListener('click', function () {
        setThen({ about: false }, 'm-3');
      });
      af.appendChild(ok);
      a.d.appendChild(af);
      veil(a.d);
    } else if (S.prefs) {
      var P = T.prefs;
      var D = S.prefs;
      var p = dialogBox('sc-prefs-title', P.title);
      var px = key('button', 'sc-iconkey', null, 'prefs-x');
      px.setAttribute('aria-label', P.cancel);
      px.appendChild(ctx.icon('close'));
      px.addEventListener('click', function () {
        setThen({ prefs: null }, 'w-prefs');
      });
      p.head.appendChild(px);
      p.d.appendChild(p.head);
      var pb = el('div', 'sc-prefs-body');
      var ptabs = el('div', 'sc-ptabs');
      ptabs.setAttribute('role', 'tablist');
      ptabs.setAttribute('aria-label', P.title);
      P.tabs.forEach(function (t, i) {
        var tb = key('button', 'sc-ptab', null, 'ptab-' + i);
        tb.setAttribute('role', 'tab');
        tb.setAttribute('aria-selected', String(D.tab === i));
        tb.setAttribute('aria-controls', 'sc-ppanel');
        tb.appendChild(ctx.icon(t[0]));
        tb.appendChild(el('span', null, t[1]));
        tb.addEventListener('click', function () {
          D.tab = i;
          setThen({}, 'ptab-' + i);
        });
        tb.addEventListener('keydown', function (e) {
          var to = null;
          var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
          var bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
          if (e.key === 'ArrowDown' || e.key === fwd) to = (i + 1) % P.tabs.length;
          else if (e.key === 'ArrowUp' || e.key === bwd) to = (i - 1 + P.tabs.length) % P.tabs.length;
          if (to === null) return;
          e.preventDefault();
          D.tab = to;
          setThen({}, 'ptab-' + to);
        });
        ptabs.appendChild(tb);
      });
      pb.appendChild(ptabs);
      var pc = el('div', 'sc-pcontent');
      pc.id = 'sc-ppanel';
      pc.setAttribute('role', 'tabpanel');
      pc.setAttribute('aria-label', P.tabs[D.tab][1]);
      pc.setAttribute('data-scroll', 'prefs');
      var selectField = function (fid, label, options, value, set) {
        var f = el('div', 'sc-pfield');
        var l = el('label', null, label);
        l.setAttribute('for', fid);
        f.appendChild(l);
        var s = k(el('select', 'sc-select'), fid);
        s.id = fid;
        options.forEach(function (o, i) {
          var op = el('option', null, o);
          op.value = String(i);
          s.appendChild(op);
        });
        s.value = String(value);
        s.addEventListener('change', function () {
          set(Number(s.value));
          ctx.set({});
        });
        f.appendChild(s);
        return f;
      };
      var switchRow = function (i, on, set) {
        var r = el('div', 'sc-switch-row');
        var tx = el('span');
        var strong = el('strong', null, P.switches[i][0]);
        strong.id = 'sc-sw-' + i;
        tx.appendChild(strong);
        tx.appendChild(el('small', null, P.switches[i][1]));
        r.appendChild(tx);
        var s = key('button', 'sc-switch', null, 'sw-' + i);
        s.setAttribute('role', 'switch');
        s.setAttribute('aria-checked', String(on));
        s.setAttribute('aria-labelledby', strong.id);
        s.addEventListener('click', function () {
          set(!on);
          setThen({}, 'sw-' + i);
        });
        r.appendChild(s);
        return r;
      };
      if (D.tab === 0) {
        pc.appendChild(
          selectField('sc-p-start', P.start[0], P.start[1], D.start, function (v) {
            D.start = v;
          })
        );
        pc.appendChild(
          selectField('sc-p-lang', P.lang[0], P.lang[1], D.lang, function (v) {
            D.lang = v;
          })
        );
        pc.appendChild(
          switchRow(0, D.spell, function (v) {
            D.spell = v;
          })
        );
        pc.appendChild(
          switchRow(1, D.auto, function (v) {
            D.auto = v;
          })
        );
        pc.appendChild(
          switchRow(2, D.words, function (v) {
            D.words = v;
          })
        );
      } else if (D.tab === 1) {
        var theme = el('div', 'sc-pfield');
        theme.appendChild(el('strong', null, P.theme[0]));
        var themes = el('div', 'sc-themes');
        themes.setAttribute('role', 'radiogroup');
        themes.setAttribute('aria-label', P.theme[0]);
        P.theme[1].forEach(function (t, i) {
          var tile = key('button', 'sc-theme', null, 'theme-' + i);
          tile.setAttribute('role', 'radio');
          tile.setAttribute('aria-checked', String(D.theme === i));
          tile.setAttribute('data-t', String(i));
          tile.appendChild(el('i'));
          tile.appendChild(el('span', null, t));
          tile.addEventListener('click', function () {
            D.theme = i;
            setThen({}, 'theme-' + i);
          });
          themes.appendChild(tile);
        });
        theme.appendChild(themes);
        pc.appendChild(theme);
        var size = el('div', 'sc-pfield');
        var sl2 = el('label', null, P.size[0]);
        sl2.setAttribute('for', 'sc-p-size');
        size.appendChild(sl2);
        var slider = el('div', 'sc-slider');
        var range = k(el('input'), 'size');
        range.type = 'range';
        range.id = 'sc-p-size';
        range.min = '12';
        range.max = '24';
        range.step = '1';
        range.value = String(D.size);
        range.addEventListener('input', function () {
          D.size = Number(range.value);
          ctx.set({});
        });
        slider.appendChild(range);
        slider.appendChild(el('output', null, ctx.num(D.size) + ' ' + P.size[1]));
        size.appendChild(slider);
        var sampleText = el('p', 'sc-sample', P.size[2]);
        sampleText.style.fontSize = 'calc(var(--sc-body) * ' + (D.size / 16).toFixed(3) + ')';
        size.appendChild(sampleText);
        pc.appendChild(size);
      } else if (D.tab === 2) {
        var keys = el('ul', 'sc-keys');
        P.keys.forEach(function (row) {
          var li = el('li');
          li.appendChild(el('span', null, row[0]));
          li.appendChild(kbd(row[1]));
          keys.appendChild(li);
        });
        pc.appendChild(keys);
      } else {
        var ac = P.account;
        var acc = el('div', 'sc-account');
        acc.appendChild(avatar(ac[2]));
        var who = el('span');
        who.appendChild(el('strong', null, ac[0]));
        var em = el('small');
        em.appendChild(el('bdi', null, ac[1]));
        who.appendChild(em);
        acc.appendChild(who);
        acc.appendChild(el('span', 'sc-plan', ac[3]));
        pc.appendChild(acc);
        var row = el('div', 'sc-row');
        row.appendChild(key('button', 'sc-alt', ac[4], 'upgrade'));
        var signOut = key('button', 'sc-alt', ac[5], 'signout');
        signOut.addEventListener('click', function () {
          S.prefs = null;
          toast('signedOut', false, 'w-prefs');
        });
        row.appendChild(signOut);
        pc.appendChild(row);
      }
      pb.appendChild(pc);
      p.d.appendChild(pb);
      var pf = el('div', 'sc-dialog-foot');
      var cancel = key('button', 'sc-alt', P.cancel, 'prefs-cancel');
      cancel.addEventListener('click', function () {
        setThen({ prefs: null }, 'w-prefs');
      });
      var save = ctx.button(P.save);
      k(save, 'prefs-save');
      save.addEventListener('click', function () {
        S.saved = S.prefs;
        S.prefs = null;
        toast('saved', false, 'w-prefs');
      });
      pf.appendChild(cancel);
      pf.appendChild(save);
      p.d.appendChild(pf);
      veil(p.d);
    }

    if (S.toast) {
      var tn = el('div', 'sc-toast');
      tn.setAttribute('role', 'status');
      tn.appendChild(ctx.icon('check'));
      tn.appendChild(el('span', null, T.toasts[S.toast.m]));
      if (S.toast.undo) {
        var u = key('button', null, T.undo, 'toast-undo');
        u.addEventListener('click', undo);
        tn.appendChild(u);
      }
      win.appendChild(tn);
    }

    stage.appendChild(win);
    return stage;
  }

  H.scenes.desktop = { css: CSS, render: render, text: TEXT, start: start, device: 'mac' };
})(typeof self !== 'undefined' ? self : this);
