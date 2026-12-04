/*
 * Preview scene: a browser extension (owner's requests, 2026-11-30: examples per project type, «as if it were a real
 * experience», then «the computer like a real one: an experience close to 100%»). Browser: window.Hawiya.scenes.extension.
 *
 * A reading-list extension in a browser on a Mac desktop, on the device kit (scenes/devices.js: ctx.mac, ctx.browser):
 *   - the desktop: the menu bar with the browser's menus (File: new tab ⌘T, reopen the closed tab ⇧⌘T, close the tab
 *     ⌘W, close the window; Edit: undo a delete; View: reload ⌘R, actual size, zoom in and out, full screen; History:
 *     back, forward and the pages visited; Bookmarks: bookmark this page ⌘D and the bookmarks; Window: minimize and the
 *     tabs; Help), the window keys, the dock; the shortcuts work from the keyboard too;
 *   - the browser: tabs that switch, close (the last one closes the window) and open; back and forward per tab;
 *     reload with a progress bar; the address field (a known address opens its page, another one the «cannot reach»
 *     page, words a search); the star bookmarks the page; the zoom shows in the address field; the extensions menu
 *     (the puzzle key) opens the extension and pins or unpins its key;
 *   - the extension's key opens and closes its popup (under the key; across the window on a narrow preview); a click
 *     outside closes it, as in a real browser; its badge counts the saved pages; the example opens with the popup
 *     closed (it would cover half of a phone's window) and the key pulses (data-hint) until it has been opened once;
 *   - the popup: Save (the page, a title to edit, tags to toggle and new ones typed with Enter, a folder, a reminder
 *     switch; saving adds the page to the list, raises the badge, shows a toast on the page, and turns the key into
 *     «Saved» with «Remove»), List (search as typed, folders, open in a new tab, delete with undo, an empty state),
 *     Settings (switches, the shortcut Alt S, the options page, sign out and in);
 *   - on the article: the extension's small toolbar over the highlighted sentence (highlight in another color, save,
 *     share), and a right click on the page opens the browser's menu with the extension's own item;
 *   - the options page: switches, the sites to skip (add and remove), export of the list, deleting it all (asked
 *     first), the account; the new tab page: search, the most visited sites, «from your reading list».
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      name: 'قائمة القراءة',
      browser: 'المتصفح',
      me: 'س',
      close: 'إغلاق',
      menus: ['ملف', 'تحرير', 'عرض', 'السجل', 'الإشارات', 'نافذة', 'مساعدة'],
      file: ['تبويب جديد', 'إعادة فتح التبويب المغلق', 'إغلاق التبويب', 'إغلاق النافذة'],
      edit: ['تراجع', 'إعادة', 'قص', 'نسخ', 'لصق'],
      view: ['إعادة تحميل الصفحة', 'الحجم الفعلي', 'تكبير', 'تصغير', 'ملء الشاشة'],
      history: ['رجوع', 'تقدّم', 'زرتها مؤخرًا'],
      bookmarks: ['أضف هذه الصفحة إلى الإشارات', 'لا إشارات بعد'],
      windowMenu: ['تصغير إلى الشريط'],
      help: 'مساعدة قائمة القراءة',
      zoom: ['حجم الصفحة', 'اضغط للعودة إلى الحجم الفعلي'],
      extMenu: ['الإضافات', 'ثبّت في شريط الأدوات', 'أزل من شريط الأدوات'],
      pages: {
        article: ['أساسيات التصميم', 'example.com/design/basics'],
        options: ['قائمة القراءة: الخيارات', 'extension://reading-list/options'],
        newtab: ['تبويب جديد', ''],
        welcome: ['أهلًا بك في قائمة القراءة', 'extension://reading-list/welcome'],
        bye: ['أُزيلت قائمة القراءة', 'reading-list.example.com/bye']
      },
      site: ['مدونة التصميم', 'اشترك', 'مشترك'],
      aside: 'اقرأ أيضًا',
      article: {
        kicker: 'تصميم',
        title: 'أساسيات التصميم للواجهات العربية',
        meta: 'قراءة في 6 دقائق',
        before: 'تبدأ الواجهة الجيدة من النص: خط واضح، ومسافات مريحة، واتجاه صحيح من اليمين لليسار.',
        mark: 'التباين الكافي بين النص والخلفية يجعل القراءة أسهل للجميع.',
        after: 'ثم تأتي الألوان والأزرار والبطاقات، وكلها تتبع هوية واحدة.',
        more: 'وحين تتفق هذه الأجزاء، يشعر القارئ أن الصفحة صُنعت له، فيبقى فيها ويعود إليها.'
      },
      items: [
        [
          'دليل الألوان والتباين',
          'colors.example.com',
          'كيف تختار ألوانًا يقرؤها الجميع، ومتى يكفي التباين ومتى لا يكفي.'
        ],
        ['كتابة نصوص الأزرار', 'ux.example.com', 'كلمات قليلة واضحة تقول للمستخدم ماذا سيحدث حين يضغط.'],
        [
          'الخطوط العربية على الويب',
          'type.example.com',
          'اختيار خط عربي مريح، وضبط حجمه ومسافة أسطره بجانب الخط اللاتيني.'
        ],
        ['تصميم النماذج الطويلة', 'forms.example.com', 'قسّم النموذج إلى خطوات، واحفظ ما كتبه المستخدم، وأخبره أين هو.'],
        ['قراءة الأرقام في الجداول', 'data.example.com', 'محاذاة الأرقام وتوحيد خاناتها تجعل المقارنة بينها أسرع.'],
        ['أساسيات الحركة في الواجهات', 'motion.example.com', 'حركة قصيرة تشرح ما تغيّر، ولا تؤخّر المستخدم عن عمله.']
      ],
      tiles: [
        ['البريد', 'mail.example.com', 'صندوق الوارد: ثلاث رسائل جديدة.'],
        ['الأخبار', 'news.example.com', 'أهم أخبار اليوم في دقيقة.'],
        ['الخرائط', 'maps.example.com', 'ابحث عن مكان أو خطّط لطريقك.'],
        ['التقويم', 'calendar.example.com', 'لديك اجتماعان اليوم.'],
        ['الصور', 'photos.example.com', 'ذكريات من هذا اليوم قبل عام.'],
        ['المتجر', 'shop.example.com', 'عروض الأسبوع على الكتب والأدوات.']
      ],
      error: ['لا يمكن الوصول إلى هذا الموقع', 'تأكّد من كتابة العنوان:', 'أعد المحاولة'],
      results: ['نتائج البحث عن', 'لا نتائج لهذا البحث.', 'بحث'],
      float: ['احفظ', 'أبرز', 'شارك', 'محفوظة'],
      shareMenu: ['انسخ الرابط', 'أرسل بالبريد', 'انشر في حسابك'],
      browserMenu: ['رجوع', 'تقدّم', 'إعادة تحميل', 'احفظ في قائمة القراءة', 'افحص العنصر'],
      ptabs: ['احفظ', 'القائمة', 'الإعدادات'],
      page: 'هذه الصفحة',
      cannot: ['لا يمكن حفظ هذه الصفحة', 'افتح مقالًا أو صفحة على الويب لتحفظها.'],
      titleLabel: 'العنوان',
      tagsLabel: 'الوسوم',
      tags: ['تصميم', 'عربي', 'لاحقًا'],
      newTag: ['وسم جديد', 'اكتب واضغط Enter'],
      folderLabel: 'المجلد',
      folders: ['للعمل', 'للقراءة لاحقًا', 'دروس'],
      remind: 'ذكّرني بها غدًا',
      save: 'احفظها للقراءة لاحقًا',
      saved: ['محفوظة في قائمتك', 'إزالة'],
      recentTitle: 'المحفوظة مؤخرًا',
      when: ['الآن', 'قبل ساعة', 'أمس', 'الأحد', 'الأسبوع الماضي', 'قبل أسبوعين', 'الشهر الماضي'],
      search: 'ابحث في قائمتك',
      allFolders: 'الكل',
      open: 'افتح',
      remove: 'احذف',
      empty: ['لا نتائج', 'جرّب كلمة أخرى أو مجلدًا آخر.', 'امسح البحث'],
      total: 'في القائمة',
      all: 'افتح القائمة كاملة',
      settings: [
        ['شريط الأدوات فوق النص', 'يظهر حين تظلل جملة في أي صفحة.'],
        ['حفظ تلقائي للمقالات الطويلة', 'يحفظ ما تقرؤه أكثر من خمس دقائق.'],
        ['مزامنة بين أجهزتك', 'قائمتك نفسها على الحاسوب والجوال.']
      ],
      shortcut: ['اختصار الحفظ', 'Alt S'],
      optionsKey: 'صفحة الخيارات',
      account: ['sara@example.com', 'تسجيل الخروج', 'سجّلت خروجك من قائمة القراءة.', 'سجّل الدخول'],
      options: {
        title: 'خيارات قائمة القراءة',
        lead: 'غيّر طريقة عمل الإضافة في كل الصفحات.',
        general: 'عام',
        digest: ['ملخص بالبريد', ['كل يوم', 'كل أسبوع', 'أبدًا']],
        skip: ['مواقع لا تظهر فيها الإضافة', 'example.org', 'أضف', 'احذف'],
        skipError: 'اكتب نطاقًا صحيحًا، مثل example.org',
        sites: ['mail.example.com', 'bank.example.com'],
        data: ['بياناتك', 'صدّر القائمة', 'احذف كل المحفوظات', 'متأكد؟ لا يمكن التراجع.', 'نعم، احذف الكل', 'إلغاء'],
        account: 'الحساب'
      },
      newtab: {
        search: 'ابحث في الويب أو اكتب عنوانًا',
        sitesTitle: 'الأكثر زيارة',
        fromList: 'من قائمة القراءة',
        greeting: 'ماذا ستقرأ اليوم؟'
      },
      toasts: {
        saved: 'حُفظت في قائمة القراءة.',
        unsaved: 'أُزيلت من القائمة.',
        deleted: 'حُذفت من القائمة.',
        restored: 'أُعيدت إلى القائمة.',
        copied: 'نُسخ الرابط.',
        mailed: 'جُهّزت رسالة بالرابط.',
        posted: 'نُشر الرابط في حسابك.',
        exported: 'صُدّرت القائمة في ملف.',
        cleared: 'حُذفت كل المحفوظات.',
        added: 'أُضيف الموقع.',
        signedIn: 'سجّلت دخولك من جديد.',
        removed: 'أُزيلت قائمة القراءة من المتصفح.',
        installed: 'أُضيفت قائمة القراءة إلى المتصفح.'
      },
      undo: 'تراجع',
      // The extension kit's parts (add-ons batch 8, part B): the right-click items, the side panel, the address bar's
      // keyword, the install, the welcome page and the goodbye page.
      ctxItems: ['احفظ في قائمة القراءة', 'افتح قائمتك'],
      keyword: 'قراءة',
      omni: 'ابحث في الويب عن «{q}»',
      perms: [
        ['قراءة الصفحة التي تحفظها', 'لتأخذ عنوانها ورابطها حين تضغط «احفظ».'],
        ['الظهور فوق النص', 'ليظهر شريطها الصغير حين تظلّل جملة.']
      ],
      welcome: {
        lead: 'خطوتان قصيرتان وتبدأ.',
        steps: [
          ['ثبّت مفتاحها في شريط الأدوات', 'لتبقى في متناولك في كل صفحة.', 'ثبّته'],
          ['احفظ أول مقال', 'افتح مقالًا واضغط «احفظها للقراءة لاحقًا».', 'جرّب الآن']
        ]
      },
      bye: ['لم أعد أحتاجها', 'أبطأت المتصفح', 'لم أجد ما أريد']
    },
    en: {
      name: 'Reading list',
      browser: 'Browser',
      me: 'S',
      close: 'Close',
      menus: ['File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help'],
      file: ['New Tab', 'Reopen Closed Tab', 'Close Tab', 'Close Window'],
      edit: ['Undo', 'Redo', 'Cut', 'Copy', 'Paste'],
      view: ['Reload This Page', 'Actual Size', 'Zoom In', 'Zoom Out', 'Enter Full Screen'],
      history: ['Back', 'Forward', 'Recently Visited'],
      bookmarks: ['Bookmark This Page', 'No bookmarks yet'],
      windowMenu: ['Minimize'],
      help: 'Reading list Help',
      zoom: ['Page size', 'press to go back to actual size'],
      extMenu: ['Extensions', 'Pin to the toolbar', 'Unpin from the toolbar'],
      pages: {
        article: ['Design basics', 'example.com/design/basics'],
        options: ['Reading list: options', 'extension://reading-list/options'],
        newtab: ['New Tab', ''],
        welcome: ['Welcome to Reading list', 'extension://reading-list/welcome'],
        bye: ['Reading list was removed', 'reading-list.example.com/bye']
      },
      site: ['The Design Blog', 'Subscribe', 'Subscribed'],
      aside: 'Read next',
      article: {
        kicker: 'Design',
        title: 'Design basics for Arabic interfaces',
        meta: '6 minute read',
        before: 'A good interface starts with the text: a clear font, comfortable spacing, and the right direction.',
        mark: 'Enough contrast between text and background makes reading easier for everyone.',
        after: 'Then come the colors, the buttons and the cards, all following one identity.',
        more: 'When these parts agree, readers feel the page was made for them, so they stay and come back.'
      },
      items: [
        [
          'A guide to color and contrast',
          'colors.example.com',
          'How to pick colors everyone can read, and when contrast is enough.'
        ],
        ['Writing button labels', 'ux.example.com', 'A few clear words that tell people what happens when they press.'],
        [
          'Arabic fonts on the web',
          'type.example.com',
          'Choosing a comfortable Arabic font, and sizing it next to the Latin one.'
        ],
        [
          'Designing long forms',
          'forms.example.com',
          'Split the form into steps, keep what people typed, and show where they are.'
        ],
        [
          'Reading numbers in tables',
          'data.example.com',
          'Aligned numbers with the same digits make them quicker to compare.'
        ],
        [
          'Motion basics for interfaces',
          'motion.example.com',
          'Short motion that explains what changed, and never holds people up.'
        ]
      ],
      tiles: [
        ['Mail', 'mail.example.com', 'Your inbox: three new messages.'],
        ['News', 'news.example.com', 'Today’s top stories in a minute.'],
        ['Maps', 'maps.example.com', 'Find a place or plan your route.'],
        ['Calendar', 'calendar.example.com', 'You have two meetings today.'],
        ['Photos', 'photos.example.com', 'Memories from this day a year ago.'],
        ['Store', 'shop.example.com', 'This week’s offers on books and tools.']
      ],
      error: ['This site can’t be reached', 'Check the address you typed:', 'Try again'],
      results: ['Results for', 'Nothing matches this search.', 'Search'],
      float: ['Save', 'Highlight', 'Share', 'Saved'],
      shareMenu: ['Copy the link', 'Send by email', 'Post to your account'],
      browserMenu: ['Back', 'Forward', 'Reload', 'Save to reading list', 'Inspect'],
      ptabs: ['Save', 'List', 'Settings'],
      page: 'This page',
      cannot: ['This page cannot be saved', 'Open an article or a web page to save it.'],
      titleLabel: 'Title',
      tagsLabel: 'Tags',
      tags: ['Design', 'Arabic', 'Later'],
      newTag: ['New tag', 'Type and press Enter'],
      folderLabel: 'Folder',
      folders: ['Work', 'Read later', 'Lessons'],
      remind: 'Remind me tomorrow',
      save: 'Save it for later',
      saved: ['Saved in your list', 'Remove'],
      recentTitle: 'Saved recently',
      when: ['Just now', 'An hour ago', 'Yesterday', 'Sunday', 'Last week', 'Two weeks ago', 'Last month'],
      search: 'Search your list',
      allFolders: 'All',
      open: 'Open',
      remove: 'Delete',
      empty: ['No results', 'Try another word or another folder.', 'Clear the search'],
      total: 'In the list',
      all: 'Open the whole list',
      settings: [
        ['Toolbar over selected text', 'Shows when you select a sentence on any page.'],
        ['Save long articles by itself', 'Saves what you read for more than five minutes.'],
        ['Sync across your devices', 'The same list on your computer and phone.']
      ],
      shortcut: ['Save shortcut', 'Alt S'],
      optionsKey: 'Options page',
      account: ['sara@example.com', 'Sign out', 'You signed out of Reading list.', 'Sign in'],
      options: {
        title: 'Reading list options',
        lead: 'Change how the extension works on every page.',
        general: 'General',
        digest: ['Email digest', ['Every day', 'Every week', 'Never']],
        skip: ['Sites where the extension stays hidden', 'example.org', 'Add', 'Remove'],
        skipError: 'Type a valid domain, like example.org',
        sites: ['mail.example.com', 'bank.example.com'],
        data: [
          'Your data',
          'Export the list',
          'Delete everything saved',
          'Sure? This cannot be undone.',
          'Yes, delete it all',
          'Cancel'
        ],
        account: 'Account'
      },
      newtab: {
        search: 'Search the web or type an address',
        sitesTitle: 'Most visited',
        fromList: 'From your reading list',
        greeting: 'What will you read today?'
      },
      toasts: {
        saved: 'Saved to your reading list.',
        unsaved: 'Removed from the list.',
        deleted: 'Deleted from the list.',
        restored: 'Back in the list.',
        copied: 'The link was copied.',
        mailed: 'An email with the link is ready.',
        posted: 'The link was posted to your account.',
        exported: 'The list was exported to a file.',
        cleared: 'Everything saved was deleted.',
        added: 'The site was added.',
        signedIn: 'You signed in again.',
        removed: 'Reading list was removed from the browser.',
        installed: 'Reading list was added to the browser.'
      },
      undo: 'Undo',
      ctxItems: ['Save to reading list', 'Open your list'],
      keyword: 'read',
      omni: 'Search the web for “{q}”',
      perms: [
        ['Read the page you save', 'To take its title and address when you press Save.'],
        ['Show over the text', 'So its small toolbar shows when you select a sentence.']
      ],
      welcome: {
        lead: 'Two short steps and you are ready.',
        steps: [
          ['Pin its key to the toolbar', 'So it is at hand on every page.', 'Pin it'],
          ['Save your first article', 'Open an article and press “Save it for later”.', 'Try it now']
        ]
      },
      bye: ['I do not need it any more', 'It slowed the browser', 'It did not do what I wanted']
    }
  };

  // Page zoom steps (View → Zoom In / Zoom Out); index 2 is the actual size.
  var ZOOM = [0.8, 0.9, 1, 1.1, 1.25, 1.5];
  var ACTUAL = 2;

  var CSS = [
    // Icons in small boxes keep to the text, without the identity's icon frame.
    '.xt-ppanel .hw-icon, .sc-ptoast .hw-icon, .sc-side .hw-icon, .sc-float .hw-icon, .sc-menu .hw-icon, .sc-toast .hw-icon, .sc-chips .hw-icon, .sc-search .hw-icon, .sc-widget .hw-icon, .sc-appicon .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    // The browser's toolbar: the extension's key (the kit's) with its badge at its foot, the zoom in the address
    // field, a bookmarked star.
    '.xt-badge:not([data-dot="true"]) { inset-block-start: auto; inset-block-end: 0; min-inline-size: 16px; padding-inline: 3px; }',
    '.sc-zoom { flex: none; padding-block: 2px; padding-inline: 8px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); font-size: 12px; cursor: default; }',
    // The address field shows its focus by its box (the kit's ring), not a second outline on the field itself.
    '.dv-omni .dv-url:focus-visible { outline: none; }',
    '.dv-star[aria-pressed="true"] { color: var(--color-warning); }',
    '.dv-star[aria-pressed="true"] path { fill: currentColor; }',
    // A page loading: a thin bar under the toolbar.
    '.sc-view { position: relative; min-block-size: 100%; }',
    '.sc-progress { position: sticky; z-index: 6; inset-block-start: 0; block-size: 0; }',
    '.sc-progress::after { content: ""; position: absolute; inset-block-start: 0; inset-inline: 0; block-size: 3px; background: var(--color-primary); transform-origin: 0 50%; animation: sc-load 0.42s ease-out both; }',
    '.scene[dir="rtl"] .sc-progress::after { transform-origin: 100% 50%; }',
    '@keyframes sc-load { from { transform: scaleX(0.08); } 70% { transform: scaleX(0.8); } to { transform: scaleX(1); } }',

    // The web pages: the identity's own sizes, as on a real site.
    '.sc-web { min-block-size: 100%; font-size: var(--sc-body); line-height: var(--line-height); color: var(--color-on-surface); background: var(--color-background); }',
    '.sc-web:focus { outline: none; }',
    '.sc-sitebar { position: sticky; z-index: 3; inset-block-start: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-5); background: color-mix(in srgb, var(--color-background) 90%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); border-block-end: 1px solid var(--color-border); }',
    '.sc-brand { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; margin-inline-end: auto; font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.sc-brand > span:first-child { display: grid; place-items: center; flex: none; inline-size: 1.9em; block-size: 1.9em; border-radius: var(--radius-md); color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-brand[data-tone="secondary"] > span:first-child { color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.sc-sitebar .hw-btn { font-size: var(--sc-small); }',
    '.sc-read { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 15rem); gap: var(--space-6); max-inline-size: 64rem; margin-inline: auto; padding-block: var(--space-6); padding-inline: var(--space-5); }',
    '.sc-read--one { grid-template-columns: minmax(0, 1fr); max-inline-size: 44rem; }',
    '.sc-article { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); min-inline-size: 0; animation: sc-rise 0.3s ease-out; }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(6px); } }',
    '.sc-article > small { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-article h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.sc-article .sc-meta { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-article p { margin: 0; }',
    '.sc-article .sc-lead { font-size: var(--sc-h3); color: var(--color-muted-text); }',
    '.sc-marked { position: relative; display: grid; gap: var(--space-2); }',
    '.sc-marked[data-bar="true"] { padding-block-start: 3rem; }',
    '.sc-marked mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 30%, transparent); border-radius: 2px; box-decoration-break: clone; -webkit-box-decoration-break: clone; padding-inline: 2px; transition: background-color 0.2s ease-out; }',
    '.sc-marked mark[data-hue="1"] { background: color-mix(in srgb, var(--color-success) 26%, transparent); }',
    '.sc-marked mark[data-hue="2"] { background: color-mix(in srgb, var(--color-info) 24%, transparent); }',
    '.sc-marked mark[data-hue="3"] { background: transparent; }',
    '.sc-float-wrap { position: absolute; z-index: 2; inset-block-start: 0; inset-inline-start: 0; max-inline-size: 100%; }',
    '.sc-float { display: flex; flex-wrap: wrap; gap: 2px; max-inline-size: 100%; padding: 3px; color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.16s ease-out; }',
    '.sc-float > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-sm); white-space: nowrap; cursor: pointer; transition: background-color 0.15s ease-out; }',
    '.sc-float > button:hover { background: color-mix(in srgb, var(--color-background) 18%, transparent); }',
    '.sc-float > button:first-child { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.sc-lines { display: grid; gap: var(--space-2); margin-block-start: var(--space-2); }',
    '.sc-lines > span { block-size: 0.7rem; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.sc-lines > span:nth-child(2n) { inline-size: 86%; }',
    '.sc-lines > span:last-child { inline-size: 60%; }',
    '.sc-aside { align-self: start; display: grid; align-content: start; gap: var(--space-1); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); font-size: var(--sc-small); }',
    '.sc-aside h3 { margin: 0 0 var(--space-1); font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.sc-aside > button { display: grid; gap: 2px; padding-block: var(--space-2); text-align: start; border: 0; border-block-start: 1px solid var(--color-border); background: none; cursor: pointer; }',
    '.sc-aside > button > span { font-weight: 700; overflow-wrap: anywhere; }',
    '.sc-aside > button:hover > span { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-aside small, .sc-muted { color: var(--color-muted-text); }',
    // The «cannot reach» page and the search results.
    '.sc-oops { display: grid; align-content: center; justify-items: start; gap: var(--space-3); max-inline-size: 34rem; margin-inline: auto; padding: var(--space-6) var(--space-5); }',
    '.sc-oops-icon { inline-size: 3rem; block-size: 3rem; color: var(--color-muted-text); }',
    '.sc-oops h2, .sc-results h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.sc-oops p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-results { display: grid; align-content: start; gap: var(--space-3); max-inline-size: 44rem; padding: var(--space-5); }',
    '.sc-results > ul { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.sc-results > ul button { display: grid; gap: 2px; padding: 0; text-align: start; border: 0; background: none; cursor: pointer; }',
    '.sc-results > ul button > span { color: var(--color-accent-text); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sc-results > ul button:hover > span { text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-results > ul small { color: var(--color-muted-text); }',

    // Menus: the share menu over the sentence, the browser's menu at the pointer (in the computer's own look).
    '.sc-menu { position: absolute; z-index: 6; display: grid; min-inline-size: 13rem; padding: 5px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 88%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: 10px; box-shadow: 0 16px 40px -8px color-mix(in srgb, var(--color-neutral-950) 32%, transparent); font-size: 13px; line-height: 1.45; animation: sc-pop 0.12s ease-out; }',
    '.sc-share { inset-block-start: calc(100% + var(--space-1)); inset-inline-start: 0; }',
    '@keyframes sc-pop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }',
    // The browser's menu is the kit's; the extension's item keeps its icon at the text's size, as before the kit.
    '.xt-menu .xt-tile--menu[data-icon="glyph"] { transform: none; inline-size: 1.1em; block-size: 1.1em; color: inherit; }',
    '.xt-menu .xt-tile--menu[data-icon="glyph"] > .hw-icon { inline-size: 100%; block-size: 100%; }',
    '.sc-mitem { display: flex; align-items: center; gap: var(--space-2); padding-block: 3px; padding-inline: 8px; border: 0; border-radius: 5px; background: transparent; text-align: start; white-space: nowrap; cursor: default; }',
    '.sc-mitem:hover:not(:disabled), .sc-mitem:focus-visible { color: var(--color-on-primary); background: var(--color-primary); outline: 0; }',
    '.sc-mitem:disabled { opacity: 0.4; }',
    '.sc-mitem[data-ext="true"] { font-weight: 700; }',
    '.sc-menu hr { inline-size: calc(100% - 16px); margin-block: 4px; margin-inline: 8px; border: 0; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',

    // The popup (the kit's: its head, tabs and foot); its own parts below. The head's icon keeps the text's size.
    '.xt-popup .xt-tile--head[data-icon="glyph"], .xt-popup .xt-tile--head[data-icon="glyph"] > .hw-icon { inline-size: 1.1em; block-size: 1.1em; }',
    '.sc-pop-page { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-pop-page .dv-fav { inline-size: 26px; block-size: 26px; border-radius: 7px; font-size: 13px; }',
    '.sc-pop-page > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-pop-page > span:last-child > span { overflow-wrap: anywhere; }',
    '.sc-pop-page small, .sc-recent small { color: var(--color-muted-text); }',
    '.sc-field { display: grid; gap: var(--space-1); }',
    '.sc-field > label, .sc-field > span:first-child { font-weight: 700; }',
    '.sc-input, .sc-select { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.sc-error { color: var(--color-danger); }',
    '.sc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-chips > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-3); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); cursor: pointer; transition: background-color 0.15s ease-out; }',
    '.sc-chips > button[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); border-color: var(--color-accent-text); font-weight: 700; }',
    '.sc-tagfield { flex: 1 1 7rem; min-inline-size: 0; padding-block: 2px; padding-inline: var(--space-3); color: var(--color-on-surface); background: transparent; border: 1px dashed var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.sc-switch-row > span { display: grid; gap: 2px; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.4em; block-size: 1.4em; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-control-border); cursor: pointer; transition: background-color 0.15s ease-out; }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1em; block-size: 1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.15s ease-out; }',
    '.sc-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.sc-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.2em); }',
    // The save key stays in sight at the bottom of the panel while the fields scroll.
    '.sc-pop-action { position: sticky; z-index: 1; inset-block-end: calc(-1 * var(--space-3)); display: grid; margin-block: calc(-1 * var(--space-1)) calc(-1 * var(--space-3)); padding-block: var(--space-2) var(--space-3); background: var(--color-background); box-shadow: 0 -10px 12px -10px color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.sc-pop-action .hw-btn { inline-size: 100%; }',
    '.sc-done { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-success); background: color-mix(in srgb, var(--color-success) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-success) 35%, var(--color-background)); border-radius: var(--radius-md); font-weight: 700; animation: sc-pop 0.16s ease-out; }',
    '.sc-done > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-link { padding: 0; color: var(--color-accent-text); background: transparent; border: 0; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '.xt-popup h3 { margin: 0; font-size: var(--sc-small); }',
    '.sc-recent { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sc-recent > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-recent > li > span:first-child { display: grid; flex: 1 1 9rem; min-inline-size: 0; }',
    '.sc-recent > li > span:first-child > span { overflow-wrap: anywhere; }',
    '.sc-row-keys { display: flex; gap: var(--space-1); }',
    '.sc-small-key { padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); cursor: pointer; }',
    '.sc-small-key:hover { background: var(--color-surface); }',
    '.sc-small-key[data-danger="true"] { color: var(--color-danger); }',
    '.sc-empty { display: grid; gap: var(--space-1); justify-items: center; padding-block: var(--space-4); text-align: center; color: var(--color-muted-text); }',
    '.sc-empty strong { color: var(--color-on-surface); }',
    '.sc-search { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-search > input { flex: 1; min-inline-size: 0; color: var(--color-on-surface); background: transparent; border: 0; outline: 0; }',
    '.sc-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.sc-ptoast { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); margin-inline: var(--space-3); margin-block-end: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); animation: sc-pop 0.16s ease-out; }',
    '.sc-ptoast button, .sc-toast button { padding: 0; color: inherit; background: transparent; border: 0; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '.xt-popup kbd, .sc-side kbd { padding-inline: var(--space-2); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font: inherit; font-variant-numeric: tabular-nums; }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; cursor: pointer; }',
    '.sc-alt:hover { background: var(--color-surface); }',
    '.sc-alt[data-danger="true"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-background)); }',
    '.sc-danger { display: inline-flex; align-items: center; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-danger); border: 0; border-radius: var(--radius-md); font-weight: 700; cursor: pointer; }',
    '.sc-out { display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-4); text-align: center; }',

    // The side panel's settings, and the extension's own new tab page's lists.
    '.sc-side { display: grid; gap: var(--space-3); }',
    '.sc-stack { display: grid; justify-items: start; gap: var(--space-2); }',
    // The options page.
    '.sc-options { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-inline-size: 44rem; margin-inline: auto; padding: var(--space-5); }',
    '.sc-options-head { display: flex; align-items: center; gap: var(--space-3); }',
    '.sc-options-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-options-head p { margin: 0; color: var(--color-muted-text); }',
    '.sc-appicon { display: grid; place-items: center; flex: none; inline-size: 3rem; block-size: 3rem; border-radius: var(--radius-lg); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sc-appicon .hw-icon { inline-size: 1.5rem; block-size: 1.5rem; }',
    '.sc-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.sc-section h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-sites { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sc-sites > li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-addrow { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-addrow .sc-input { flex: 1 1 10rem; inline-size: auto; }',
    '.sc-keysrow { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    // The new tab page.
    '.sc-newtab { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); justify-items: center; align-content: start; padding: var(--space-6) var(--space-4); }',
    '.sc-newtab > .sc-search { inline-size: min(32rem, 100%); padding-block: var(--space-2); box-shadow: var(--shadow-sm); }',
    '.sc-sites-grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(4.5rem, 1fr)); inline-size: min(32rem, 100%); }',
    '.sc-site { display: grid; gap: var(--space-1); justify-items: center; padding: var(--space-2); background: transparent; border: 0; border-radius: var(--radius-md); font-size: var(--sc-small); cursor: pointer; transition: background-color 0.15s ease-out, transform 0.15s ease-out; }',
    '.sc-site:hover { background: var(--color-surface); transform: translateY(-2px); }',
    '.sc-site > span:first-child { display: grid; place-items: center; inline-size: 2.6rem; block-size: 2.6rem; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); font-weight: 700; }',
    '.sc-widget { display: grid; gap: var(--space-2); inline-size: min(32rem, 100%); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); font-size: var(--sc-small); }',
    '.sc-widget > strong { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-widget > button { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-1); background: transparent; border: 0; border-block-end: 1px solid var(--color-border); text-align: start; cursor: pointer; }',
    '.sc-widget > button:hover { color: var(--color-accent-text); }',
    '.sc-widget > button > span:first-child { min-inline-size: 0; overflow-wrap: anywhere; }',
    // The extension's toast on the page (under the popup, as page content is).
    '.sc-toast { position: absolute; z-index: 40; inset-block-end: 14px; inset-inline-start: 14px; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: calc(100% - 28px); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.16s ease-out; }',
    // Narrower previews.
    '@container scene (max-width: 52rem) { .sc-read { grid-template-columns: minmax(0, 1fr); } }',
    '@container scene (max-width: 44rem) { .sc-read { padding: var(--space-4) var(--space-3); gap: var(--space-4); } .sc-sitebar { padding-inline: var(--space-3); } .sc-options { padding: var(--space-3); } .sc-section { padding: var(--space-3); } .sc-newtab { padding: var(--space-4) var(--space-3); } .sc-oops, .sc-results { padding: var(--space-4) var(--space-3); } }',
    '@container scene (max-width: 34rem) { .sc-menu { min-inline-size: 11rem; } }'
  ].join('\n');

  // data-k → its node in the latest drawing (handlers of an older drawing focus the new nodes through it), and the
  // latest desktop (for the kit's own keys: the tabs, the address field, the window's «open again»).
  var made = {};
  var deskNode = null;

  // Tabs: { id, h: the pages visited in it, at: the page in front }. A page is a key: article, options, newtab,
  // item:N (a saved page, TEXT.items), site:N (a most visited site, TEXT.tiles), error:<address>, search:<words>.
  // Saved pages: p is the page, w when it was saved (TEXT.when).
  function start() {
    return {
      tabs: [
        { id: 1, h: ['article'], at: 0 },
        { id: 2, h: ['newtab'], at: 0 }
      ],
      active: 1,
      nextTab: 3,
      closed: [],
      visits: ['article'],
      loading: null,
      zoom: ACTUAL,
      marks: ['site:0', 'site:1'],
      // The popup, its view, the key pinned, the menus: the extension kit's state (xtPop, xtView, xtPin, xtMenu, xtCtx).
      installed: true,
      ntOff: false,
      items: [
        { id: 1, p: 'item:0', folder: 0, w: 1 },
        { id: 2, p: 'item:1', folder: 0, w: 2 },
        { id: 3, p: 'item:2', folder: 1, w: 3 },
        { id: 4, p: 'item:3', folder: 2, w: 4 },
        { id: 5, p: 'item:4', folder: 1, w: 5 },
        { id: 6, p: 'item:5', folder: 2, w: 6 }
      ],
      next: 7,
      titles: {},
      tags: [true, true, false],
      extra: [],
      tagText: '',
      folder: 1,
      remind: true,
      q: '',
      lfolder: -1,
      hue: 0,
      share: false,
      subscribed: false,
      set: [true, false, true],
      digest: 1,
      sites: [0, 1],
      added: [],
      site: '',
      siteError: false,
      clearAsk: false,
      signedOut: false,
      toast: null,
      tick: 0,
      trash: null
    };
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var ext = ctx.ext;
    made = {};

    /* ------------------------------------------------------------ helpers */

    function k(node, name) {
      node.setAttribute('data-k', name);
      made[name] = node;
      return node;
    }
    function find(name) {
      var n = made[name];
      if (n && n.isConnected) return n;
      return deskNode && deskNode.isConnected ? deskNode.querySelector('[data-k="' + name + '"]') : null;
    }
    function focusK(name) {
      var n = name ? find(name) : null;
      if (!n || n.disabled) return false;
      n.focus();
      return true;
    }
    function setThen(patch, name, alt) {
      ctx.set(patch);
      if (!focusK(name) && alt) focusK(alt);
    }
    function key(cls, text, name) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (name) k(b, name);
      return b;
    }
    function toggle(on, name, label) {
      var s = key('sc-switch', null, name);
      s.setAttribute('role', 'switch');
      s.setAttribute('aria-checked', String(on));
      if (label) s.setAttribute('aria-labelledby', label);
      return s;
    }
    function glyph(name, cls) {
      return H.devices ? H.devices.glyph(name, cls) : el('span', cls);
    }
    // A toast on the page (at: 'page') or in the popup (at: 'popup', where the user acted there).
    function toast(m, o) {
      o = o || {};
      S.tick++;
      var t = S.tick;
      S.toast = { m: m, undo: !!o.undo, t: t, at: o.at || 'page' };
      setThen({}, o.focus, o.alt);
      ctx.later(o.undo ? 6000 : 3500, function (s) {
        if (s.toast && s.toast.t === t) s.toast = null;
      });
    }
    function arrows(items) {
      return function (e) {
        var list = items.filter(function (b) {
          return !b.disabled;
        });
        var at = list.indexOf(e.target);
        var next = null;
        if (e.key === 'ArrowDown') next = (at + 1) % list.length;
        else if (e.key === 'ArrowUp') next = (at - 1 + list.length) % list.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = list.length - 1;
        if (next === null || !list.length) return;
        e.preventDefault();
        list[next].focus();
      };
    }

    /* ------------------------------------------------------------ pages and tabs */

    function kind(p) {
      return String(p).split(':')[0];
    }
    function arg(p) {
      var i = String(p).indexOf(':');
      return i === -1 ? '' : String(p).slice(i + 1);
    }
    function isWeb(p) {
      var x = kind(p);
      return x === 'article' || x === 'item' || x === 'site';
    }
    function pageTitle(p) {
      var x = kind(p);
      if (x === 'article') return T.article.title;
      if (x === 'item') return T.items[Number(arg(p))][0];
      if (x === 'site') return T.tiles[Number(arg(p))][0];
      if (x === 'options' || x === 'newtab' || x === 'welcome' || x === 'bye') return T.pages[x][0];
      if (x === 'search') return arg(p) + ' - ' + T.results[2];
      return arg(p);
    }
    function tabTitle(p) {
      return kind(p) === 'article' ? T.pages.article[0] : pageTitle(p);
    }
    function pageUrl(p) {
      var x = kind(p);
      if (x === 'article' || x === 'options' || x === 'newtab' || x === 'welcome' || x === 'bye') return T.pages[x][1];
      if (x === 'item') return T.items[Number(arg(p))][1];
      if (x === 'site') return T.tiles[Number(arg(p))][1];
      if (x === 'search') return 'search.example.com/?q=' + arg(p);
      return arg(p);
    }
    function letter(p) {
      var x = kind(p);
      if (x === 'article') return T.site[0].charAt(0);
      if (x === 'item') return T.items[Number(arg(p))][1].charAt(0).toUpperCase();
      if (x === 'site') return initial(T.tiles[Number(arg(p))][0]);
      if (x === 'options' || x === 'welcome' || x === 'bye') return T.name.charAt(0);
      if (x === 'error') return '!';
      return '';
    }
    // A site's letter: its name's first, past the Arabic article (البريد → ب).
    function initial(name) {
      return name.replace(/^ال(?=..)/, '').charAt(0);
    }
    function tone(p) {
      var x = kind(p);
      if (x === 'item' || x === 'site') return 'secondary';
      if (x === 'error' || x === 'newtab' || x === 'search') return 'neutral';
      return '';
    }
    // Every page with an address of its own, for the address field and the search.
    function known() {
      var list = ['article', 'options'];
      T.items.forEach(function (x, i) {
        list.push('item:' + i);
      });
      T.tiles.forEach(function (x, i) {
        list.push('site:' + i);
      });
      return list;
    }
    function bare(u) {
      return String(u)
        .trim()
        .toLowerCase()
        .replace(/^[a-z-]+:\/\//, '')
        .replace(/^www\./, '')
        .replace(/\/+$/, '');
    }
    // What the address field (or the new tab's search) opens: a known page, «cannot reach» for another address, or a
    // search for words.
    function resolve(text) {
      var v = String(text || '').trim();
      if (!v) return null;
      var b = bare(v);
      var all = known();
      for (var i = 0; i < all.length; i++) {
        var u = bare(pageUrl(all[i]));
        if (b === u || b === u.split('/')[0]) return all[i];
      }
      if (/^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(b)) return 'error:' + v;
      return 'search:' + v;
    }

    function tabOf(id) {
      for (var i = 0; i < S.tabs.length; i++) if (S.tabs[i].id === id) return S.tabs[i];
      return null;
    }
    function front() {
      return tabOf(S.active) || S.tabs[0];
    }
    function current() {
      var t = front();
      return t.h[t.at];
    }
    function visit(p) {
      if (kind(p) === 'newtab') return;
      S.visits = [p]
        .concat(
          S.visits.filter(function (x) {
            return x !== p;
          })
        )
        .slice(0, 6);
    }
    function load(id) {
      S.tick++;
      var t = S.tick;
      S.loading = { id: id, t: t };
      ctx.later(420, function (s) {
        if (s.loading && s.loading.t === t) s.loading = null;
      });
    }
    function calm() {
      S.xtCtx = null;
      S.share = false;
      S.xtTyped = null;
    }
    // The tab in front goes to a page (a link, the address field, History, Bookmarks).
    function nav(p, focus) {
      var t = front();
      var h = t.h.slice(0, t.at + 1);
      if (h[h.length - 1] !== p) h.push(p);
      t.h = h;
      t.at = h.length - 1;
      visit(p);
      load(t.id);
      calm();
      setThen({}, focus || 'page');
    }
    // A new tab in front, right after the current one (⌘T, the + key, «Open» in the list, the options page).
    function openTab(p, focus) {
      var t = { id: S.nextTab, h: [p], at: 0 };
      S.nextTab++;
      S.tabs.splice(S.tabs.indexOf(front()) + 1, 0, t);
      S.active = t.id;
      visit(p);
      if (p !== 'newtab') load(t.id);
      calm();
      S.xtPop = false;
      S.xtMenu = false;
      setThen({}, focus || (p === 'newtab' ? 'dv-url' : 'page'));
    }
    function switchTab(id) {
      if (!tabOf(id)) return;
      S.active = id;
      calm();
      setThen({}, 'dv-tab-' + id);
    }
    function closeTab(id) {
      var t = tabOf(id);
      if (!t) return;
      var at = S.tabs.indexOf(t);
      S.closed = [t].concat(S.closed).slice(0, 5);
      var rest = S.tabs.filter(function (x) {
        return x.id !== id;
      });
      calm();
      if (!rest.length) {
        // The last tab closes the window, as in a real browser; it opens again on a new tab.
        var fresh = { id: S.nextTab, h: ['newtab'], at: 0 };
        S.nextTab++;
        S.tabs = [fresh];
        S.active = fresh.id;
        S.xtPop = false;
        S.xtMenu = false;
        setThen({ dvWin: 'closed' }, 'dv-reopen');
        return;
      }
      if (S.active === id) S.active = (rest[at] || rest[at - 1]).id;
      S.tabs = rest;
      setThen({}, 'dv-tab-' + S.active);
    }
    function reopenTab() {
      if (!S.closed.length) return;
      var t = S.closed[0];
      S.closed = S.closed.slice(1);
      S.tabs = S.tabs.concat([t]);
      S.active = t.id;
      load(t.id);
      calm();
      setThen({}, 'dv-tab-' + t.id);
    }
    function back() {
      var t = front();
      if (t.at <= 0) return;
      t.at--;
      load(t.id);
      calm();
      setThen({}, 'dv-back', 'dv-forward');
    }
    function forward() {
      var t = front();
      if (t.at >= t.h.length - 1) return;
      t.at++;
      load(t.id);
      calm();
      setThen({}, 'dv-forward', 'dv-back');
    }
    function reload(focus) {
      load(front().id);
      calm();
      setThen({}, typeof focus === 'string' ? focus : 'dv-reload', 'page');
    }
    function go(text) {
      var p = resolve(text);
      if (!p) return setThen({ xtTyped: null }, 'dv-url');
      nav(p);
    }
    function zoomTo(i, focus) {
      setThen({ zoom: Math.max(0, Math.min(ZOOM.length - 1, i)) }, focus);
    }
    function marked(p) {
      return S.marks.indexOf(p) !== -1;
    }
    function toggleMark() {
      var p = current();
      if (!isWeb(p)) return;
      S.marks = marked(p)
        ? S.marks.filter(function (x) {
            return x !== p;
          })
        : S.marks.concat([p]);
      setThen({}, 'dv-star');
    }
    function openOptions() {
      var t = null;
      S.tabs.forEach(function (x) {
        if (x.h[x.at] === 'options') t = x;
      });
      if (!t) return openTab('options');
      S.active = t.id;
      S.xtPop = false;
      S.xtMenu = false;
      calm();
      setThen({}, 'page');
    }
    // The settings surface the identity's extension look says: the options page, or the side panel.
    function openSettings() {
      if (ext.shell.settings === 'side-panel') ext.openSide();
      else openOptions();
    }
    function closeWindow() {
      calm();
      setThen({ dvWin: 'closed', xtPop: false, xtMenu: false }, 'dv-reopen');
    }

    /* ------------------------------------------------------------ the reading list */

    function item(id) {
      for (var i = 0; i < S.items.length; i++) if (S.items[i].id === id) return S.items[i];
      return null;
    }
    function savedOf(p) {
      for (var i = 0; i < S.items.length; i++) if (S.items[i].p === p) return S.items[i];
      return null;
    }
    function titleOf(it) {
      return it.title || pageTitle(it.p);
    }
    function domainOf(it) {
      return pageUrl(it.p).split('/')[0];
    }
    function savePage(focus) {
      var p = current();
      if (!isWeb(p) || savedOf(p)) return;
      var typed = S.titles[p];
      S.items.unshift({ id: S.next, p: p, folder: S.folder, w: 0, title: typed || null });
      S.next++;
      toast('saved', { focus: focus });
    }
    function unsave(focus) {
      var it = savedOf(current());
      if (!it) return;
      S.items.splice(S.items.indexOf(it), 1);
      toast('unsaved', { focus: focus });
    }
    function remove(id) {
      var it = item(id);
      if (!it) return;
      var at = S.items.indexOf(it);
      S.items.splice(at, 1);
      S.trash = { item: it, at: at };
      toast('deleted', { undo: true, focus: 'toast-undo', at: S.xtPop ? 'popup' : 'page' });
    }
    function undo() {
      if (!S.trash) return;
      S.items.splice(Math.min(S.trash.at, S.items.length), 0, S.trash.item);
      S.trash = null;
      toast('restored', { at: S.xtPop ? 'popup' : 'page', focus: S.xtPop && popView() === 'list' ? 'search' : null });
    }
    // Remove (the kit's extensions menu, asked first): its own pages close, the goodbye page opens.
    function removeIt() {
      S.tabs.forEach(function (t) {
        if (t.h[t.at] === 'options' || t.h[t.at] === 'welcome') t.h[t.at] = 'newtab';
      });
      S.installed = false;
      S.share = false;
      if (ext.pages.uninstall !== 'none') openTab('bye');
      else toast('removed', { focus: 'dv-puzzle' });
    }
    function install() {
      S.installed = true;
      S.xtPin = true;
      S.xtOpened = false;
      if (ext.pages.welcome !== 'none') {
        var at = null;
        S.tabs.forEach(function (t) {
          if (t.h[t.at] === 'bye') at = t;
        });
        if (at) {
          at.h = at.h.slice(0, at.at + 1).concat(['welcome']);
          at.at = at.h.length - 1;
          S.active = at.id;
          calm();
          setThen({}, 'page');
        } else openTab('welcome');
      } else toast('installed', { focus: 'xt-action' });
    }
    // The popup's views: Save, List and Settings (on the options look; elsewhere the settings are in the side panel).
    var VIEWS = ['save', 'list', 'settings'];
    function popView() {
      var v = S.xtView;
      if (VIEWS.indexOf(v) === -1) v = ext.shell.layout === 'list' ? '' : 'save';
      if (v === 'settings' && ext.shell.settings !== 'options') v = 'save';
      return v;
    }

    ext.use({
      name: T.name,
      icon: 'check',
      letter: T.name.charAt(0),
      installed: S.installed,
      badge: S.items.length,
      onOptions: ext.shell.settings === 'side-panel' ? null : openOptions,
      onRemove: removeIt,
      // Its badge is in the danger color at the key's foot (the CSS), as it was before the kit.
      own: { badgeColor: 'danger' }
    });

    var tab = front();
    var here = current();
    var canBack = tab.at > 0;
    var canForward = tab.at < tab.h.length - 1;

    /* ------------------------------------------------------------ the page in front */

    function web(cls) {
      var n = k(el('div', 'sc-web' + (cls ? ' ' + cls : '')), 'page');
      n.tabIndex = -1;
      return n;
    }
    // A right click on a web page opens the browser's menu at the pointer (the kit's), with the extension's own item
    // (or, with the full extension pages, its name and its items).
    function withMenu(page) {
      return ext.contextMenu(page, {
        k: 'page',
        label: T.browser,
        browser: [
          { label: T.browserMenu[0], disabled: !canBack, run: back },
          { label: T.browserMenu[1], disabled: !canForward, run: forward },
          {
            label: T.browserMenu[2],
            run: function () {
              reload('page');
            }
          }
        ],
        items: [
          {
            id: 'save',
            label: T.ctxItems[0],
            run: function () {
              if (savedOf(current())) setThen({}, 'page');
              else savePage('page');
            }
          },
          {
            id: 'list',
            label: T.ctxItems[1],
            run: function () {
              ext.open('list');
            }
          }
        ],
        after: [
          {
            label: T.browserMenu[4],
            run: function () {
              setThen({}, 'page');
            }
          }
        ]
      });
    }
    function siteBar(p, name, ltr, subscribe) {
      var bar = el('header', 'sc-sitebar');
      var brand = el('span', 'sc-brand');
      if (tone(p)) brand.setAttribute('data-tone', tone(p));
      var tile = el('span', null, letter(p));
      tile.setAttribute('aria-hidden', 'true');
      brand.appendChild(tile);
      brand.appendChild(el(ltr ? 'bdi' : 'span', null, name));
      bar.appendChild(brand);
      if (subscribe) {
        var sub = ctx.button(S.subscribed ? T.site[2] : T.site[1]);
        k(sub, 'subscribe');
        if (sub.tagName === 'BUTTON') sub.type = 'button';
        sub.setAttribute('aria-pressed', String(S.subscribed));
        sub.addEventListener('click', function () {
          setThen({ subscribed: !S.subscribed }, 'subscribe');
        });
        bar.appendChild(sub);
      }
      return bar;
    }
    function lines(box, n) {
      var l = el('div', 'sc-lines');
      l.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < n; i++) l.appendChild(el('span'));
      box.appendChild(l);
    }
    function menuItem(list, label, name, fn, own) {
      var b = key('sc-mitem', null, name);
      b.setAttribute('role', 'menuitem');
      if (own) {
        b.setAttribute('data-ext', 'true');
        b.appendChild(ctx.icon('check'));
      }
      b.appendChild(el('span', null, label));
      b.addEventListener('click', fn);
      list.push(b);
      return b;
    }

    function articlePage() {
      var A = T.article;
      var page = web();
      page.appendChild(siteBar('article', T.site[0], false, true));
      var read = el('div', 'sc-read');
      var article = el('article', 'sc-article');
      article.appendChild(el('small', null, A.kicker));
      article.appendChild(el('h2', null, A.title));
      article.appendChild(el('span', 'sc-meta', A.meta));
      article.appendChild(el('p', null, A.before));
      var marked = el('div', 'sc-marked');
      // Over the highlighted sentence: the extension's own small toolbar (inpage float, today's), a chip after it
      // (inline) or a card at the window's corner (card) through the kit; nothing with none or the setting off.
      var inpage = S.installed && S.set[0] ? ext.shell.inpage : 'none';
      marked.setAttribute('data-bar', String(inpage === 'float'));
      if (inpage === 'float') {
        var fw = el('div', 'sc-float-wrap');
        var float = el('div', 'sc-float');
        float.setAttribute('role', 'toolbar');
        float.setAttribute('aria-label', T.name);
        var saved = !!savedOf('article');
        var fs = key(null, null, 'f-save');
        fs.appendChild(ctx.icon('check'));
        fs.appendChild(el('span', null, saved ? T.float[3] : T.float[0]));
        fs.setAttribute('aria-pressed', String(saved));
        fs.addEventListener('click', function () {
          if (saved) unsave('f-save');
          else savePage('f-save');
        });
        var fh = key(null, null, 'f-mark');
        fh.appendChild(ctx.icon('plus'));
        fh.appendChild(el('span', null, T.float[1]));
        fh.addEventListener('click', function () {
          setThen({ hue: (S.hue + 1) % 4 }, 'f-mark');
        });
        var fsh = key(null, null, 'f-share');
        fsh.appendChild(ctx.icon('user'));
        fsh.appendChild(el('span', null, T.float[2]));
        fsh.setAttribute('aria-expanded', String(S.share));
        fsh.setAttribute('aria-haspopup', 'menu');
        fsh.addEventListener('click', function () {
          setThen({ share: !S.share }, S.share ? 'f-share' : 'sh-0');
        });
        float.appendChild(fs);
        float.appendChild(fh);
        float.appendChild(fsh);
        fw.appendChild(float);
        if (S.share) {
          var sm = el('div', 'sc-menu sc-share');
          sm.setAttribute('role', 'menu');
          sm.setAttribute('aria-label', T.float[2]);
          var list = [];
          ['copied', 'mailed', 'posted'].forEach(function (m, i) {
            sm.appendChild(
              menuItem(list, T.shareMenu[i], 'sh-' + i, function () {
                S.share = false;
                toast(m, { focus: 'f-share' });
              })
            );
          });
          sm.addEventListener('keydown', arrows(list));
          fw.appendChild(sm);
        }
        marked.appendChild(fw);
      }
      var p = el('p');
      var mark = el('mark', null, A.mark);
      mark.setAttribute('data-hue', String(S.hue));
      var isSaved = !!savedOf('article');
      p.appendChild(
        inpage === 'inline' || inpage === 'card'
          ? ext.inPage(mark, {
              k: 'in-article',
              title: isSaved ? T.saved[0] : T.save,
              actions: [
                isSaved
                  ? {
                      id: 'unsave',
                      label: T.saved[1],
                      run: function () {
                        unsave('xt-in-save');
                      }
                    }
                  : {
                      id: 'save',
                      label: T.float[0],
                      primary: true,
                      run: function () {
                        savePage('xt-in-unsave');
                      }
                    },
                {
                  id: 'mark',
                  label: T.float[1],
                  run: function () {
                    setThen({ hue: (S.hue + 1) % 4 }, 'xt-in-mark');
                  }
                }
              ]
            })
          : mark
      );
      p.appendChild(document.createTextNode(' ' + A.after));
      marked.appendChild(p);
      article.appendChild(marked);
      article.appendChild(el('p', null, A.more));
      lines(article, 5);
      read.appendChild(article);

      var aside = el('aside', 'sc-aside');
      aside.setAttribute('aria-labelledby', 'sc-aside-title');
      var ah = el('h3', null, T.aside);
      ah.id = 'sc-aside-title';
      aside.appendChild(ah);
      [0, 2, 3].forEach(function (n) {
        var b = key(null, null, 'rel-' + n);
        b.appendChild(el('span', null, T.items[n][0]));
        var d = el('small');
        d.appendChild(el('bdi', null, T.items[n][1]));
        b.appendChild(d);
        b.addEventListener('click', function () {
          nav('item:' + n);
        });
        aside.appendChild(b);
      });
      read.appendChild(aside);
      page.appendChild(read);
      return withMenu(page);
    }

    // A saved page (item:N) or a most visited site (site:N): a plain page of that site.
    function plainPage(p) {
      var n = Number(arg(p));
      var isItem = kind(p) === 'item';
      var row = isItem ? T.items[n] : T.tiles[n];
      var page = web();
      page.appendChild(siteBar(p, isItem ? row[1] : row[0], isItem, false));
      var read = el('div', 'sc-read sc-read--one');
      var art = el('article', 'sc-article');
      if (isItem) {
        var kick = el('small');
        kick.appendChild(el('bdi', null, row[1]));
        art.appendChild(kick);
      }
      art.appendChild(el('h2', null, row[0]));
      art.appendChild(el('p', 'sc-lead', row[2]));
      lines(art, 7);
      read.appendChild(art);
      page.appendChild(read);
      return withMenu(page);
    }

    function errorPage(p) {
      var page = web('sc-oops');
      page.appendChild(glyph('browser', 'sc-oops-icon'));
      page.appendChild(el('h2', null, T.error[0]));
      var line = el('p', null, T.error[1] + ' ');
      line.appendChild(el('bdi', null, arg(p)));
      page.appendChild(line);
      var again = ctx.button(T.error[2]);
      k(again, 'retry');
      if (again.tagName === 'BUTTON') again.type = 'button';
      again.addEventListener('click', function () {
        reload('retry');
      });
      page.appendChild(again);
      return page;
    }

    function searchPage(p) {
      var q = arg(p);
      var needle = q.toLowerCase();
      var page = web('sc-results');
      var h = el('h2', null, T.results[0] + ' ');
      h.appendChild(el('bdi', null, q));
      page.appendChild(h);
      var found = known().filter(function (x) {
        return (pageTitle(x) + ' ' + pageUrl(x)).toLowerCase().indexOf(needle) !== -1;
      });
      if (!found.length) page.appendChild(el('p', 'sc-muted', T.results[1]));
      var ul = el('ul');
      found.forEach(function (x, i) {
        var li = el('li');
        var b = key(null, null, 'res-' + i);
        b.appendChild(el('span', null, pageTitle(x)));
        var u = el('small');
        u.appendChild(el('bdi', null, pageUrl(x)));
        b.appendChild(u);
        b.addEventListener('click', function () {
          nav(x);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      page.appendChild(ul);
      return page;
    }

    function optionsPage() {
      var O = T.options;
      var page = web('sc-options');
      var head = el('div', 'sc-options-head');
      var icon = el('span', 'sc-appicon');
      icon.appendChild(ctx.icon('check'));
      head.appendChild(icon);
      var ht = el('div');
      ht.appendChild(el('h2', null, O.title));
      ht.appendChild(el('p', null, O.lead));
      head.appendChild(ht);
      page.appendChild(head);

      var general = el('section', 'sc-section');
      general.appendChild(el('h3', null, O.general));
      T.settings.forEach(function (s, i) {
        general.appendChild(settingRow(i, 'o'));
      });
      var dg = el('div', 'sc-field');
      var dl = el('label', null, O.digest[0]);
      dl.setAttribute('for', 'sc-digest');
      dg.appendChild(dl);
      var ds = k(el('select', 'sc-select'), 'digest');
      ds.id = 'sc-digest';
      O.digest[1].forEach(function (o, i) {
        var op = el('option', null, o);
        op.value = String(i);
        ds.appendChild(op);
      });
      ds.value = String(S.digest);
      ds.addEventListener('change', function () {
        ctx.set({ digest: Number(ds.value) });
      });
      dg.appendChild(ds);
      general.appendChild(dg);
      page.appendChild(general);

      var skip = el('section', 'sc-section');
      skip.appendChild(el('h3', null, O.skip[0]));
      var sites = el('ul', 'sc-sites');
      var all = S.sites
        .map(function (i) {
          return { at: i, name: O.sites[i], own: false };
        })
        .concat(
          S.added.map(function (name, i) {
            return { at: i, name: name, own: true };
          })
        );
      all.forEach(function (s, n) {
        var li = el('li');
        var name = el('span');
        name.appendChild(el('bdi', null, s.name));
        li.appendChild(name);
        var rm = key('sc-small-key', O.skip[3], 'site-rm-' + n);
        rm.setAttribute('data-danger', 'true');
        rm.setAttribute('aria-label', O.skip[3] + ': ' + s.name);
        rm.addEventListener('click', function () {
          if (s.own) S.added.splice(s.at, 1);
          else S.sites.splice(S.sites.indexOf(s.at), 1);
          setThen({}, 'site-field');
        });
        li.appendChild(rm);
        sites.appendChild(li);
      });
      skip.appendChild(sites);
      var add = el('div', 'sc-addrow');
      var field = k(el('input', 'sc-input'), 'site-field');
      field.value = S.site;
      field.placeholder = O.skip[1];
      field.setAttribute('dir', 'ltr');
      field.setAttribute('aria-label', O.skip[0]);
      if (S.siteError) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', 'sc-site-error');
      }
      field.addEventListener('input', function () {
        ctx.keep({ site: field.value });
      });
      var addKey = key('sc-alt', O.skip[2], 'site-add');
      var addSite = function () {
        var v = field.value.trim().toLowerCase();
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v))
          return setThen({ siteError: true, site: field.value }, 'site-field');
        S.added = S.added.concat([v]);
        S.site = '';
        S.siteError = false;
        toast('added', { focus: 'site-field' });
      };
      field.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addSite();
        }
      });
      addKey.addEventListener('click', addSite);
      add.appendChild(field);
      add.appendChild(addKey);
      skip.appendChild(add);
      if (S.siteError) {
        var err = el('span', 'sc-error', O.skipError);
        err.id = 'sc-site-error';
        skip.appendChild(err);
      }
      page.appendChild(skip);

      var data = el('section', 'sc-section');
      data.appendChild(el('h3', null, O.data[0]));
      var dk = el('div', 'sc-keysrow');
      var exp = key('sc-alt', O.data[1], 'export');
      exp.addEventListener('click', function () {
        toast('exported', { focus: 'export' });
      });
      dk.appendChild(exp);
      if (!S.clearAsk) {
        var clear = key('sc-alt', O.data[2], 'clear');
        clear.setAttribute('data-danger', 'true');
        clear.addEventListener('click', function () {
          setThen({ clearAsk: true }, 'clear-no');
        });
        dk.appendChild(clear);
      }
      data.appendChild(dk);
      if (S.clearAsk) {
        var ask = el('div', 'sc-keysrow');
        ask.setAttribute('role', 'alert');
        ask.appendChild(el('span', null, O.data[3]));
        var yes = key('sc-danger', O.data[4], 'clear-yes');
        yes.addEventListener('click', function () {
          S.items = [];
          S.clearAsk = false;
          toast('cleared', { focus: 'export' });
        });
        var no = key('sc-alt', O.data[5], 'clear-no');
        no.addEventListener('click', function () {
          setThen({ clearAsk: false }, 'clear');
        });
        ask.appendChild(yes);
        ask.appendChild(no);
        data.appendChild(ask);
      }
      page.appendChild(data);

      var acc = el('section', 'sc-section');
      acc.appendChild(el('h3', null, O.account));
      acc.appendChild(accountRow('o'));
      page.appendChild(acc);
      return page;
    }

    function newTabPage() {
      var N = T.newtab;
      // The full extension pages: the extension's own new tab page (the kit's), until the usual one is asked back.
      if (S.installed && !S.ntOff && ext.pages.newtab === 'dashboard') return ownNewTab();
      var page = web('sc-newtab');
      var box = el('label', 'sc-search');
      box.appendChild(ctx.icon('search'));
      var input = k(el('input'), 'nt-search');
      input.placeholder = N.search;
      input.setAttribute('aria-label', N.search);
      input.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        go(input.value);
      });
      box.appendChild(input);
      page.appendChild(box);
      var grid = el('div', 'sc-sites-grid');
      grid.setAttribute('aria-label', N.sitesTitle);
      grid.setAttribute('role', 'group');
      T.tiles.forEach(function (s, i) {
        var b = key('sc-site', null, 'nt-site-' + i);
        var dot = el('span', null, initial(s[0]));
        dot.setAttribute('aria-hidden', 'true');
        b.appendChild(dot);
        b.appendChild(el('span', null, s[0]));
        b.addEventListener('click', function () {
          nav('site:' + i);
        });
        grid.appendChild(b);
      });
      page.appendChild(grid);
      // The reading list's corner of the usual page (newtab minimal, today's); none: the browser's page alone.
      if (S.items.length && S.installed && ext.pages.newtab !== 'none') {
        var widget = el('div', 'sc-widget');
        var wt = el('strong');
        wt.appendChild(ctx.icon('check'));
        wt.appendChild(el('span', null, N.fromList));
        widget.appendChild(wt);
        S.items.slice(0, 3).forEach(function (it) {
          var b = key(null, null, 'nt-item-' + it.id);
          b.appendChild(el('span', null, titleOf(it)));
          b.appendChild(el('small', 'sc-muted', T.when[it.w]));
          b.addEventListener('click', function () {
            nav(it.p);
          });
          widget.appendChild(b);
        });
        page.appendChild(widget);
      }
      return page;
    }

    function ownNewTab() {
      var N = T.newtab;
      var page = web();
      var list = el('div', 'sc-stack');
      S.items.slice(0, 4).forEach(function (it) {
        var b = key('xt-link', titleOf(it), 'nt-item-' + it.id);
        b.addEventListener('click', function () {
          nav(it.p);
        });
        list.appendChild(b);
      });
      if (!S.items.length) list.appendChild(el('p', 'sc-muted', T.empty[0]));
      var sites = el('div', 'sc-stack');
      T.tiles.slice(0, 4).forEach(function (s, i) {
        var b = key('xt-link', s[0], 'nt-site-' + i);
        b.addEventListener('click', function () {
          nav('site:' + i);
        });
        sites.appendChild(b);
      });
      var recent = el('div', 'sc-stack');
      S.items.slice(0, 3).forEach(function (it) {
        var line = el('span');
        line.appendChild(el('span', null, titleOf(it) + ' · '));
        line.appendChild(el('small', 'sc-muted', T.when[it.w]));
        recent.appendChild(line);
      });
      page.appendChild(
        ext.newTab({
          greeting: N.greeting,
          search: { placeholder: N.search, onSearch: go },
          widgets: [
            { id: 'list', title: N.fromList, body: list },
            { id: 'sites', title: N.sitesTitle, body: sites },
            { id: 'recent', title: T.recentTitle, body: recent }
          ],
          onRestore: function () {
            ctx.set({ ntOff: true });
            ext.focus('nt-search');
          }
        })
      );
      return page;
    }

    function welcomePage() {
      var W = T.welcome;
      var page = web();
      var node = ext.welcome({
        title: T.pages.welcome[0],
        lead: W.lead,
        steps: [
          {
            id: 'pin',
            title: W.steps[0][0],
            body: W.steps[0][1],
            done: ext.isPinned(),
            action: {
              label: W.steps[0][2],
              run: function () {
                ext.pin(true);
              }
            }
          },
          {
            id: 'try',
            title: W.steps[1][0],
            body: W.steps[1][1],
            action: {
              label: W.steps[1][2],
              run: function () {
                nav('article');
                ext.open('save');
              }
            }
          }
        ]
      });
      if (node) page.appendChild(node);
      return page;
    }

    function byePage() {
      var page = web();
      var node = ext.uninstall({ reasons: T.bye, onReinstall: ext.askInstall });
      if (node) page.appendChild(node);
      return page;
    }

    function settingRow(i, where) {
      var row = el('div', 'sc-switch-row');
      var tx = el('span');
      var label = el('strong', null, T.settings[i][0]);
      label.id = 'sc-set-' + where + i;
      tx.appendChild(label);
      tx.appendChild(el('small', 'sc-muted', T.settings[i][1]));
      row.appendChild(tx);
      var sw = toggle(S.set[i], 'set-' + where + i, label.id);
      sw.addEventListener('click', function () {
        S.set[i] = !S.set[i];
        setThen({}, 'set-' + where + i);
      });
      row.appendChild(sw);
      return row;
    }

    function accountRow(where) {
      var row = el('div', 'sc-switch-row');
      if (S.signedOut) {
        row.appendChild(el('span', 'sc-muted', T.account[2]));
        var inKey = key('sc-alt', T.account[3], 'signin-' + where);
        inKey.addEventListener('click', function () {
          S.signedOut = false;
          toast('signedIn', { focus: 'signout-' + where, at: where === 'p' ? 'popup' : 'page' });
        });
        row.appendChild(inKey);
        return row;
      }
      var mail = el('span');
      mail.appendChild(el('bdi', null, T.account[0]));
      row.appendChild(mail);
      var outKey = key('sc-alt', T.account[1], 'signout-' + where);
      outKey.addEventListener('click', function () {
        setThen({ signedOut: true }, 'signin-' + where);
      });
      row.appendChild(outKey);
      return row;
    }

    function pageFor(p) {
      var x = kind(p);
      if (x === 'article') return articlePage();
      if (x === 'item' || x === 'site') return plainPage(p);
      if (x === 'options') return optionsPage();
      if (x === 'error') return errorPage(p);
      if (x === 'search') return searchPage(p);
      if (x === 'welcome') return welcomePage();
      if (x === 'bye') return byePage();
      return newTabPage();
    }

    /* ------------------------------------------------------------ the extension: its key, popup and menu */

    function toastNode(cls) {
      var tn = el('div', cls);
      tn.setAttribute('role', 'status');
      tn.appendChild(ctx.icon('check'));
      tn.appendChild(el('span', null, T.toasts[S.toast.m]));
      if (S.toast.undo) {
        var u = key(null, T.undo, 'toast-undo');
        u.addEventListener('click', undo);
        tn.appendChild(u);
      }
      return tn;
    }

    // The popup (the kit's): Save, List and Settings, its total and «the whole list» at its foot, its own toast.
    function popupNode() {
      function view(fill) {
        return function () {
          var f = document.createDocumentFragment();
          if (S.signedOut) {
            var out = el('div', 'sc-out');
            out.appendChild(el('span', 'sc-muted', T.account[2]));
            var si = ctx.button(T.account[3]);
            k(si, 'signin-p');
            if (si.tagName === 'BUTTON') si.type = 'button';
            si.addEventListener('click', function () {
              S.signedOut = false;
              toast('signedIn', { focus: 'xt-ptab-' + popView(), at: 'popup' });
            });
            out.appendChild(si);
            f.appendChild(out);
          } else fill(f);
          return f;
        };
      }
      var views = [
        { id: 'save', label: T.ptabs[0], icon: 'check', body: view(savePanel) },
        { id: 'list', label: T.ptabs[1], icon: 'search', body: view(listPanel) }
      ];
      if (ext.shell.settings === 'options')
        views.push({ id: 'settings', label: T.ptabs[2], icon: 'settings', body: view(settingsPanel) });
      var foot = el('span');
      foot.appendChild(el('span', null, T.total + ': ' + ctx.num(S.items.length)));
      var allKey = key('sc-link', T.all, 'all');
      allKey.addEventListener('click', function () {
        setThen({ xtView: 'list' }, 'search');
      });
      foot.appendChild(allKey);
      S.xtView = popView();
      var pop = ext.popup(views, {
        foot: foot,
        // On the options look its settings are a view of the popup; elsewhere the kit's key opens the side panel.
        settings: ext.shell.settings === 'options' ? false : undefined,
        after: S.toast && S.toast.at === 'popup' ? toastNode('sc-ptoast') : null
      });
      return pop;
    }

    function savePanel(panel) {
      if (!isWeb(here)) {
        var cannot = el('div', 'sc-empty');
        cannot.appendChild(el('strong', null, T.cannot[0]));
        cannot.appendChild(el('span', null, T.cannot[1]));
        panel.appendChild(cannot);
      } else {
        var saved = savedOf(here);
        var pageCard = el('div', 'sc-pop-page');
        var fav = el('span', 'dv-fav', letter(here));
        fav.setAttribute('aria-hidden', 'true');
        if (tone(here)) fav.setAttribute('data-tone', tone(here));
        pageCard.appendChild(fav);
        var pt = el('span');
        pt.appendChild(el('small', null, T.page));
        var dom = el('span');
        dom.appendChild(el('bdi', null, pageUrl(here)));
        pt.appendChild(dom);
        pageCard.appendChild(pt);
        panel.appendChild(pageCard);

        var tf = el('div', 'sc-field');
        var tl = el('label', null, T.titleLabel);
        tl.setAttribute('for', 'sc-pop-title');
        tf.appendChild(tl);
        var ti = k(el('input', 'sc-input'), 'p-title');
        ti.id = 'sc-pop-title';
        ti.value = saved ? titleOf(saved) : typeof S.titles[here] === 'string' ? S.titles[here] : pageTitle(here);
        ti.addEventListener('input', function () {
          S.titles[here] = ti.value;
          if (saved) saved.title = ti.value;
        });
        tf.appendChild(ti);
        panel.appendChild(tf);

        var tags = el('div', 'sc-field');
        var tlab = el('span', null, T.tagsLabel);
        tlab.id = 'sc-tags-label';
        tags.appendChild(tlab);
        var chips = el('div', 'sc-chips');
        chips.setAttribute('role', 'group');
        chips.setAttribute('aria-labelledby', 'sc-tags-label');
        var all = T.tags
          .map(function (t, i) {
            return { label: t, on: S.tags[i], set: S.tags, at: i };
          })
          .concat(
            S.extra.map(function (x, i) {
              return { label: x.label, on: x.on, set: null, at: i };
            })
          );
        all.forEach(function (t, n) {
          var c = key(null, null, 'tag-' + n);
          c.setAttribute('aria-pressed', String(t.on));
          if (t.on) c.appendChild(ctx.icon('check'));
          c.appendChild(el('span', null, t.label));
          c.addEventListener('click', function () {
            if (t.set) t.set[t.at] = !t.on;
            else S.extra[t.at].on = !t.on;
            setThen({}, 'tag-' + n);
          });
          chips.appendChild(c);
        });
        var tagField = k(el('input', 'sc-tagfield'), 'tag-new');
        tagField.value = S.tagText;
        tagField.placeholder = T.newTag[1];
        tagField.setAttribute('aria-label', T.newTag[0]);
        tagField.addEventListener('input', function () {
          ctx.keep({ tagText: tagField.value });
        });
        tagField.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          var v = tagField.value.trim();
          if (!v) return;
          S.extra = S.extra.concat([{ label: v, on: true }]);
          setThen({ tagText: '' }, 'tag-new');
        });
        chips.appendChild(tagField);
        tags.appendChild(chips);
        panel.appendChild(tags);

        var ff = el('div', 'sc-field');
        var fl = el('label', null, T.folderLabel);
        fl.setAttribute('for', 'sc-pop-folder');
        ff.appendChild(fl);
        var fsel = k(el('select', 'sc-select'), 'p-folder');
        fsel.id = 'sc-pop-folder';
        T.folders.forEach(function (f, i) {
          var o = el('option', null, f);
          o.value = String(i);
          fsel.appendChild(o);
        });
        fsel.value = String(saved ? saved.folder : S.folder);
        fsel.addEventListener('change', function () {
          S.folder = Number(fsel.value);
          if (saved) saved.folder = S.folder;
          ctx.set({});
        });
        ff.appendChild(fsel);
        panel.appendChild(ff);

        var remind = el('div', 'sc-switch-row');
        var rl = el('span', null, T.remind);
        rl.id = 'sc-remind';
        remind.appendChild(rl);
        var rs = toggle(S.remind, 'remind', 'sc-remind');
        rs.addEventListener('click', function () {
          setThen({ remind: !S.remind }, 'remind');
        });
        remind.appendChild(rs);
        panel.appendChild(remind);

        var action = el('div', 'sc-pop-action');
        if (saved) {
          var done = el('div', 'sc-done');
          done.setAttribute('role', 'status');
          var dt = el('span');
          dt.appendChild(ctx.icon('check'));
          dt.appendChild(el('span', null, T.saved[0]));
          done.appendChild(dt);
          var rm = key('sc-link', T.saved[1], 'unsave');
          rm.addEventListener('click', function () {
            unsave('p-save');
          });
          done.appendChild(rm);
          action.appendChild(done);
        } else {
          var sv = ctx.button(T.save);
          k(sv, 'p-save');
          if (sv.tagName === 'BUTTON') sv.type = 'button';
          sv.addEventListener('click', function () {
            savePage('unsave');
          });
          action.appendChild(sv);
        }
        panel.appendChild(action);
      }
      panel.appendChild(el('h3', null, T.recentTitle));
      var recent = el('ul', 'sc-recent');
      S.items.slice(0, 3).forEach(function (it) {
        var li = el('li');
        li.appendChild(el('span', null, titleOf(it)));
        li.appendChild(el('small', null, T.when[it.w]));
        recent.appendChild(li);
      });
      panel.appendChild(recent);
    }

    function listPanel(panel) {
      var sf = el('label', 'sc-search');
      sf.appendChild(ctx.icon('search'));
      var q = k(el('input'), 'search');
      q.type = 'search';
      q.value = S.q;
      q.placeholder = T.search;
      q.setAttribute('aria-label', T.search);
      q.addEventListener('input', function () {
        ctx.set({ q: q.value });
      });
      sf.appendChild(q);
      panel.appendChild(sf);
      var fchips = el('div', 'sc-chips');
      fchips.setAttribute('role', 'group');
      fchips.setAttribute('aria-label', T.folderLabel);
      [T.allFolders].concat(T.folders).forEach(function (f, i) {
        var c = key(null, f, 'lf-' + i);
        c.setAttribute('aria-pressed', String(S.lfolder === i - 1));
        c.addEventListener('click', function () {
          setThen({ lfolder: i - 1 }, 'lf-' + i);
        });
        fchips.appendChild(c);
      });
      panel.appendChild(fchips);
      var needle = S.q.trim().toLowerCase();
      var found = S.items.filter(function (it) {
        if (S.lfolder >= 0 && it.folder !== S.lfolder) return false;
        return !needle || (titleOf(it) + ' ' + domainOf(it)).toLowerCase().indexOf(needle) !== -1;
      });
      if (!found.length) {
        var empty = el('div', 'sc-empty');
        empty.appendChild(el('strong', null, T.empty[0]));
        empty.appendChild(el('span', null, T.empty[1]));
        var clr = key('sc-link', T.empty[2], 'clear-search');
        clr.addEventListener('click', function () {
          setThen({ q: '', lfolder: -1 }, 'search');
        });
        empty.appendChild(clr);
        panel.appendChild(empty);
      }
      var listEl = el('ul', 'sc-recent');
      found.forEach(function (it) {
        var li = el('li');
        var tx = el('span');
        tx.appendChild(el('span', null, titleOf(it)));
        var meta = el('small');
        meta.appendChild(el('bdi', null, domainOf(it)));
        meta.appendChild(document.createTextNode(' · ' + T.folders[it.folder] + ' · ' + T.when[it.w]));
        tx.appendChild(meta);
        li.appendChild(tx);
        var rk = el('span', 'sc-row-keys');
        var ok = key('sc-small-key', T.open, 'open-' + it.id);
        ok.setAttribute('aria-label', T.open + ': ' + titleOf(it));
        ok.addEventListener('click', function () {
          openTab(it.p);
        });
        var dk = key('sc-small-key', T.remove, 'del-' + it.id);
        dk.setAttribute('data-danger', 'true');
        dk.setAttribute('aria-label', T.remove + ': ' + titleOf(it));
        dk.addEventListener('click', function () {
          remove(it.id);
        });
        rk.appendChild(ok);
        rk.appendChild(dk);
        li.appendChild(rk);
        listEl.appendChild(li);
      });
      panel.appendChild(listEl);
    }

    function settingsPanel(panel) {
      T.settings.forEach(function (s, i) {
        panel.appendChild(settingRow(i, 'p'));
      });
      var sc = el('div', 'sc-switch-row');
      sc.appendChild(el('span', null, T.shortcut[0]));
      var kb = el('kbd', null, T.shortcut[1]);
      kb.setAttribute('dir', 'ltr');
      sc.appendChild(kb);
      panel.appendChild(sc);
      var ok2 = key('sc-alt', T.optionsKey, 'options');
      ok2.addEventListener('click', openOptions);
      panel.appendChild(ok2);
      panel.appendChild(accountRow('p'));
    }

    // The side panel (the side panel and both looks): the settings, the shortcut and the account.
    function sideContent() {
      var box = el('div', 'sc-side');
      T.settings.forEach(function (s, i) {
        box.appendChild(settingRow(i, 's'));
      });
      var sc = el('div', 'sc-switch-row');
      sc.appendChild(el('span', null, T.shortcut[0]));
      var kb = el('kbd', null, T.shortcut[1]);
      kb.setAttribute('dir', 'ltr');
      sc.appendChild(kb);
      box.appendChild(sc);
      box.appendChild(accountRow('s'));
      return box;
    }

    /* ------------------------------------------------------------ the browser window */

    var view = el('div', 'sc-view');
    if (S.loading && S.loading.id === tab.id) view.appendChild(el('div', 'sc-progress'));
    var pageNode = pageFor(here);
    if (S.zoom !== ACTUAL) pageNode.style.zoom = String(ZOOM[S.zoom]);
    view.appendChild(pageNode);

    var overlay = [];
    if (S.toast && S.toast.at === 'page') overlay.push(toastNode('sc-toast'));

    var win = ext.browser({
      label: T.browser,
      tabs: S.tabs.map(function (t) {
        var p = t.h[t.at];
        return { id: t.id, title: tabTitle(p), letter: letter(p), tone: tone(p) };
      }),
      active: tab.id,
      onTab: switchTab,
      onClose: closeTab,
      onNew: function () {
        openTab('newtab');
      },
      // What is typed in the address field is the kit's (xtTyped), shown over the address until Enter or Esc.
      url: pageUrl(here),
      onGo: go,
      secure: isWeb(here) || kind(here) === 'search',
      onBack: back,
      onForward: forward,
      onReload: reload,
      canBack: canBack,
      canForward: canForward,
      me: T.me,
      page: view,
      overlay: overlay,
      k: 'page-' + tab.id,
      // Its key is named by its name alone, as before the kit (the count is on the page's list).
      action: { label: T.name },
      popup: popupNode,
      side: sideContent,
      sideTitle: T.name,
      // The full extension pages: «قراءة» / «read» and a space in the address field looks in the list.
      omnibox: {
        keyword: T.keyword,
        suggest: function (q) {
          var needle = String(q || '')
            .trim()
            .toLowerCase();
          var out = S.items
            .filter(function (it) {
              return !needle || (titleOf(it) + ' ' + domainOf(it)).toLowerCase().indexOf(needle) !== -1;
            })
            .slice(0, 5)
            .map(function (it) {
              return {
                label: titleOf(it),
                detail: domainOf(it),
                run: function () {
                  nav(it.p);
                }
              };
            });
          if (needle)
            out.push({
              label: T.omni.replace('{q}', String(q).trim()),
              run: function () {
                nav('search:' + String(q).trim());
              }
            });
          return out;
        }
      },
      install: {
        perms: T.perms.map(function (p) {
          return { label: p[0], why: p[1] };
        }),
        onAdd: install,
        k: 'xt-bye-again'
      }
    });

    // The kit's own keys, made to do what they say here.
    var field = win.querySelector('[data-k="dv-url"]');
    if (field && kind(here) === 'newtab' && !field.value) field.placeholder = T.newtab.search;
    S.tabs.forEach(function (t) {
      var x = win.querySelector('[data-k="dv-tab-x-' + t.id + '"]');
      if (x) x.setAttribute('aria-label', T.file[2] + ': ' + tabTitle(t.h[t.at]));
    });
    var star = win.querySelector('[data-k="dv-star"]');
    if (star) {
      star.setAttribute('aria-pressed', String(marked(here)));
      if (!isWeb(here)) star.disabled = true;
      star.addEventListener('click', toggleMark);
    }
    if (S.zoom !== ACTUAL && star && star.parentNode) {
      var pct = ctx.num(ZOOM[S.zoom], { style: 'percent' });
      var zb = key('sc-zoom', pct, 'zoom');
      zb.setAttribute('aria-label', T.zoom[0] + ' ' + pct + ': ' + T.zoom[1]);
      zb.addEventListener('click', function () {
        zoomTo(ACTUAL, 'dv-url');
      });
      star.parentNode.insertBefore(zb, star);
    }

    /* ------------------------------------------------------------ the menu bar */

    function menuBar() {
      var M = T.menus;
      var web0 = isWeb(here);
      var visited = S.visits.map(function (p) {
        return {
          label: tabTitle(p),
          run: function () {
            nav(p);
          }
        };
      });
      var marks = S.marks.length
        ? S.marks.map(function (p) {
            return {
              label: tabTitle(p),
              run: function () {
                nav(p);
              }
            };
          })
        : [{ label: T.bookmarks[1], disabled: true }];
      var tabsList = S.tabs.map(function (t) {
        return {
          label: tabTitle(t.h[t.at]),
          checked: t.id === tab.id,
          run: function () {
            switchTab(t.id);
          }
        };
      });
      return [
        {
          label: M[0],
          items: [
            {
              label: T.file[0],
              keys: '⌘T',
              run: function () {
                openTab('newtab');
              }
            },
            { label: T.file[1], keys: '⇧⌘T', disabled: !S.closed.length, run: reopenTab },
            '-',
            {
              label: T.file[2],
              keys: '⌘W',
              run: function () {
                closeTab(front().id);
              }
            },
            { label: T.file[3], keys: '⇧⌘W', run: closeWindow }
          ]
        },
        {
          label: M[1],
          items: [
            { label: T.edit[0], keys: '⌘Z', disabled: !S.trash, run: undo },
            { label: T.edit[1], keys: '⇧⌘Z', disabled: true },
            '-',
            { label: T.edit[2], keys: '⌘X', disabled: true },
            { label: T.edit[3], keys: '⌘C', disabled: true },
            { label: T.edit[4], keys: '⌘V', disabled: true }
          ]
        },
        {
          label: M[2],
          items: [
            { label: T.view[0], keys: '⌘R', run: reload },
            '-',
            {
              label: T.view[1],
              keys: '⌘0',
              disabled: S.zoom === ACTUAL,
              run: function () {
                zoomTo(ACTUAL);
              }
            },
            {
              label: T.view[2],
              keys: '⌘+',
              disabled: S.zoom >= ZOOM.length - 1,
              run: function () {
                zoomTo(S.zoom + 1);
              }
            },
            {
              label: T.view[3],
              keys: '⌘−',
              disabled: S.zoom <= 0,
              run: function () {
                zoomTo(S.zoom - 1);
              }
            },
            '-',
            {
              label: T.view[4],
              keys: '⌃⌘F',
              run: function () {
                ctx.set({ dvWin: 'full' });
              }
            }
          ]
        },
        {
          label: M[3],
          items: [
            { label: T.history[0], keys: '⌘[', disabled: !canBack, run: back },
            { label: T.history[1], keys: '⌘]', disabled: !canForward, run: forward },
            '-',
            { label: T.history[2], disabled: true }
          ].concat(visited)
        },
        {
          label: M[4],
          items: [
            { label: T.bookmarks[0], keys: '⌘D', checked: marked(here), disabled: !web0, run: toggleMark },
            '-'
          ].concat(marks)
        },
        {
          label: M[5],
          items: [
            {
              label: T.windowMenu[0],
              keys: '⌘M',
              run: function () {
                ctx.set({ dvWin: 'min' });
              }
            },
            '-'
          ].concat(tabsList)
        },
        { label: M[6], items: [{ label: T.help, run: S.installed ? openSettings : openOptions }] }
      ];
    }

    /* ------------------------------------------------------------ the desktop */

    var desk = ctx.mac({
      app: T.browser,
      glyph: 'browser',
      menus: menuBar(),
      window: win,
      dock: [
        'files',
        'mail',
        'messages',
        { glyph: 'browser', label: T.browser, open: true, tone: 'info' },
        'calendar',
        'music',
        'photos',
        'notes',
        'settings',
        'trash'
      ]
    });
    deskNode = desk;

    // A click outside the popup, a menu or the extensions menu closes it, as in a real browser (after the click has
    // done what it does: a tab switches, a link opens).
    desk.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var patch = {};
      if (S.share && !t.closest('.sc-float-wrap')) patch.share = false;
      // Outside the browser (the menu bar, the dock): its popup and extensions menu close too.
      if (!t.closest('.dv-browser')) {
        if (S.xtPop) patch.xtPop = false;
        if (S.xtMenu) patch.xtMenu = false;
      }
      if (Object.keys(patch).length) ctx.set(patch);
    });

    desk.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      var t = e.target;
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        var fn = shortcut(e);
        if (!fn) return;
        e.preventDefault();
        if (S.dvMenu >= 0) ctx.set({ dvMenu: -1 });
        fn();
        return;
      }
      // The extension's own shortcut (Settings: Alt S) saves the page.
      if (e.altKey && !e.metaKey && !e.ctrlKey && e.code === 'KeyS') {
        e.preventDefault();
        if (S.installed && isWeb(current()) && !savedOf(current()))
          savePage(t.getAttribute && t.getAttribute('data-k'));
        return;
      }
      if (e.key !== 'Escape') return;
      if (S.share) setThen({ share: false }, 'f-share');
      else return;
      e.preventDefault();
    });

    // By the key's place on the keyboard, so the shortcuts work in an Arabic layout too.
    function shortcut(e) {
      var c = String(e.code || '');
      var sh = e.shiftKey;
      if (c === 'KeyT')
        return sh
          ? reopenTab
          : function () {
              openTab('newtab');
            };
      if (c === 'KeyW')
        return sh
          ? closeWindow
          : function () {
              closeTab(front().id);
            };
      if (c === 'KeyR') return reload;
      if (c === 'BracketLeft') return back;
      if (c === 'BracketRight') return forward;
      if (c === 'KeyD') return toggleMark;
      if (c === 'KeyL')
        return function () {
          var f = find('dv-url');
          if (f) {
            f.focus();
            f.select();
          }
        };
      if (c === 'Digit0')
        return function () {
          zoomTo(ACTUAL);
        };
      if (c === 'Equal' || c === 'NumpadAdd')
        return function () {
          zoomTo(S.zoom + 1);
        };
      if (c === 'Minus' || c === 'NumpadSubtract')
        return function () {
          zoomTo(S.zoom - 1);
        };
      return null;
    }

    return desk;
  }

  H.scenes.extension = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
