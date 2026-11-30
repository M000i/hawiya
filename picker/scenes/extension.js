/*
 * Preview scene: a browser extension (owner's request, 2026-11-30: examples per project type; made complete the same
 * day, then made to work like the real thing: «as if it were a real experience»).
 * Browser: window.Hawiya.scenes.extension.
 *
 * A reading-list extension in a browser, working:
 *   - the browser: tabs that switch, close and open (the article, the extension's options page, a new tab page),
 *     back and forward through the tabs visited, reload, and the address of the tab in front;
 *   - the extension's key opens and closes its popup; its badge counts the saved pages;
 *   - the popup: Save (the page, a title to edit, tags to toggle and new ones typed with Enter, a folder, a reminder
 *     switch; saving adds the page to the list, raises the badge, shows a toast on the page, and turns the key into
 *     «Saved» with «Remove»), List (search as typed, folders, open and delete with undo, an empty state), Settings
 *     (switches, the shortcut, the options page, sign out and in);
 *   - on the page: the extension's small toolbar over the highlighted sentence (highlight in another color, save,
 *     share), and a right click on the text opens the browser's menu with the extension's own item;
 *   - the options page: switches, the sites to skip (add and remove), export of the list, deleting it all (asked
 *     first), the account;
 *   - the new tab page: search, the most visited sites, and «from your reading list».
 * An approximate layout, not a browser simulation. Sample content in both preview languages, text-only DOM, logical
 * properties, only the identity's CSS variables. On a narrow preview the popup stands above the page.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      name: 'قائمة القراءة',
      tabs: {
        article: ['أساسيات التصميم', 'example.com/design/basics'],
        options: ['قائمة القراءة: الخيارات', 'extension://reading-list/options'],
        newtab: ['لسان جديد', 'newtab']
      },
      keys: ['رجوع', 'تقدّم', 'إعادة تحميل', 'لسان جديد', 'أغلق اللسان', 'إضافة أخرى', 'قائمة المتصفح'],
      article: {
        kicker: 'تصميم',
        title: 'أساسيات التصميم للواجهات العربية',
        meta: 'قراءة في 6 دقائق',
        before: 'تبدأ الواجهة الجيدة من النص: خط واضح، ومسافات مريحة، واتجاه صحيح من اليمين لليسار.',
        mark: 'التباين الكافي بين النص والخلفية يجعل القراءة أسهل للجميع.',
        after: 'ثم تأتي الألوان والأزرار والبطاقات، وكلها تتبع هوية واحدة.',
        more: 'وحين تتفق هذه الأجزاء، يشعر القارئ أن الصفحة صُنعت له، فيبقى فيها ويعود إليها.'
      },
      float: ['احفظ', 'أبرز', 'شارك', 'محفوظة'],
      shareMenu: ['انسخ الرابط', 'أرسل بالبريد', 'انشر في حسابك'],
      browserMenu: ['رجوع', 'إعادة تحميل', 'احفظ في قائمة القراءة', 'افحص العنصر'],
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
      items: [
        ['دليل الألوان والتباين', 'colors.example.com'],
        ['كتابة نصوص الأزرار', 'ux.example.com'],
        ['الخطوط العربية على الويب', 'type.example.com'],
        ['تصميم النماذج الطويلة', 'forms.example.com'],
        ['قراءة الأرقام في الجداول', 'data.example.com'],
        ['أساسيات الحركة في الواجهات', 'motion.example.com']
      ],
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
        sites: ['البريد', 'الأخبار', 'الخرائط', 'التقويم', 'الصور', 'المتجر'],
        fromList: 'من قائمة القراءة'
      },
      toasts: {
        saved: 'حُفظت في قائمة القراءة.',
        unsaved: 'أُزيلت من القائمة.',
        deleted: 'حُذفت من القائمة.',
        restored: 'أُعيدت إلى القائمة.',
        copied: 'نُسخ الرابط.',
        mailed: 'جُهّزت رسالة بالرابط.',
        posted: 'نُشر الرابط في حسابك.',
        opened: 'فُتحت الصفحة في لسان جديد.',
        reloaded: 'أُعيد تحميل الصفحة.',
        exported: 'صُدّرت القائمة في ملف.',
        cleared: 'حُذفت كل المحفوظات.',
        added: 'أُضيف الموقع.',
        signedIn: 'سجّلت دخولك من جديد.'
      },
      undo: 'تراجع'
    },
    en: {
      name: 'Reading list',
      tabs: {
        article: ['Design basics', 'example.com/design/basics'],
        options: ['Reading list: options', 'extension://reading-list/options'],
        newtab: ['New tab', 'newtab']
      },
      keys: ['Back', 'Forward', 'Reload', 'New tab', 'Close tab', 'Another extension', 'Browser menu'],
      article: {
        kicker: 'Design',
        title: 'Design basics for Arabic interfaces',
        meta: '6 minute read',
        before: 'A good interface starts with the text: a clear font, comfortable spacing, and the right direction.',
        mark: 'Enough contrast between text and background makes reading easier for everyone.',
        after: 'Then come the colors, the buttons and the cards, all following one identity.',
        more: 'When these parts agree, readers feel the page was made for them, so they stay and come back.'
      },
      float: ['Save', 'Highlight', 'Share', 'Saved'],
      shareMenu: ['Copy the link', 'Send by email', 'Post to your account'],
      browserMenu: ['Back', 'Reload', 'Save to reading list', 'Inspect'],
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
      items: [
        ['A guide to color and contrast', 'colors.example.com'],
        ['Writing button labels', 'ux.example.com'],
        ['Arabic fonts on the web', 'type.example.com'],
        ['Designing long forms', 'forms.example.com'],
        ['Reading numbers in tables', 'data.example.com'],
        ['Motion basics for interfaces', 'motion.example.com']
      ],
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
        sites: ['Mail', 'News', 'Maps', 'Calendar', 'Photos', 'Store'],
        fromList: 'From your reading list'
      },
      toasts: {
        saved: 'Saved to your reading list.',
        unsaved: 'Removed from the list.',
        deleted: 'Deleted from the list.',
        restored: 'Back in the list.',
        copied: 'The link was copied.',
        mailed: 'An email with the link is ready.',
        posted: 'The link was posted to your account.',
        opened: 'The page opened in a new tab.',
        reloaded: 'The page was reloaded.',
        exported: 'The list was exported to a file.',
        cleared: 'Everything saved was deleted.',
        added: 'The site was added.',
        signedIn: 'You signed in again.'
      },
      undo: 'Undo'
    }
  };

  var CSS = [
    '.sc-ext-stage { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto 1fr; min-block-size: 36rem; background: var(--color-background); }',
    // The browser.
    '.sc-tabstrip { display: flex; flex-wrap: wrap; align-items: end; gap: 2px; padding-block-start: var(--space-2); padding-inline: var(--space-3); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--sc-small); }',
    '.sc-btab { display: flex; align-items: center; gap: var(--space-1); min-inline-size: 0; max-inline-size: 14rem; padding-inline-end: var(--space-1); color: var(--color-muted-text); border-start-start-radius: var(--radius-md); border-start-end-radius: var(--radius-md); }',
    '.sc-btab:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.sc-btab[data-on="true"] { color: var(--color-on-surface); background: var(--color-surface); }',
    '.sc-btab > button:first-child { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3) var(--space-1); color: inherit; background: transparent; border: 0; font: inherit; cursor: pointer; }',
    '.sc-btab > button:first-child > span:last-child { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-fav { flex: none; inline-size: 0.9rem; block-size: 0.9rem; border-radius: 3px; background: var(--color-secondary); }',
    '.sc-fav[data-of="options"] { background: var(--color-primary); }',
    '.sc-fav[data-of="newtab"] { background: var(--color-border); }',
    '.sc-iconkey { display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; padding: 0; color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-md); cursor: pointer; }',
    '.sc-iconkey:hover:not(:disabled) { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.sc-iconkey:disabled { opacity: 0.4; cursor: default; }',
    '.sc-btab .sc-iconkey { inline-size: 1.5rem; block-size: 1.5rem; }',
    '.sc-browser { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); color: var(--color-muted-text); }',
    '.sc-nav-keys { display: flex; gap: 2px; }',
    '.sc-back .hw-icon { transform: rotate(180deg); }',
    '.sc-address { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3); font-size: var(--sc-small); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-address > input { flex: 1; min-inline-size: 0; color: var(--color-on-surface); background: transparent; border: 0; font: inherit; outline: 0; }',
    '.sc-address > span:last-child { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-on-surface); }',
    '.sc-ext-buttons { display: flex; gap: 2px; }',
    '.sc-extkey { position: relative; }',
    '.sc-extkey[aria-expanded="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-extkey[aria-expanded="true"]:hover { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-badge { position: absolute; inset-block-start: -4px; inset-inline-end: -4px; min-inline-size: 1.25rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-background); background: var(--color-danger); border: 2px solid var(--color-surface); font-size: 0.7rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    // The viewport and the page in it.
    '.sc-viewport { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-3); }',
    '.sc-viewport > * { grid-area: 1 / 1; }',
    '.sc-viewport > .sc-menu, .sc-viewport > .sc-toast { grid-area: auto; }',
    '.sc-viewport[data-popup="false"] .sc-article { padding-inline-end: var(--space-5); }',
    '.sc-article { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); max-inline-size: 40rem; padding: var(--space-5); padding-inline-end: calc(min(22rem, 100%) + var(--space-5)); box-sizing: content-box; }',
    '.sc-article > small { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-article h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-article .sc-meta { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-article p { margin: 0; }',
    '.sc-marked { position: relative; display: grid; gap: var(--space-2); }',
    '.sc-marked[data-bar="true"] { padding-block-start: 3rem; }',
    '.sc-marked mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 30%, transparent); border-radius: 2px; box-decoration-break: clone; padding-inline: 2px; transition: background-color 0.2s; }',
    '.sc-marked mark[data-hue="1"] { background: color-mix(in srgb, var(--color-success) 26%, transparent); }',
    '.sc-marked mark[data-hue="2"] { background: color-mix(in srgb, var(--color-info) 24%, transparent); }',
    '.sc-marked mark[data-hue="3"] { background: transparent; }',
    '.sc-float { display: flex; flex-wrap: wrap; gap: 2px; max-inline-size: 100%; padding: 3px; color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sc-float > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-sm); font: inherit; white-space: nowrap; cursor: pointer; }',
    '.sc-float > button:hover { background: color-mix(in srgb, var(--color-background) 18%, transparent); }',
    '.sc-float > button:first-child { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.sc-float-wrap { position: absolute; z-index: 2; inset-block-start: 0; inset-inline-start: 0; max-inline-size: 100%; }',
    '.sc-lines { display: grid; gap: var(--space-2); }',
    '.sc-lines > span { block-size: 0.7rem; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-lines > span:nth-child(2n) { inline-size: 85%; }',
    // Menus: the share menu, the browser's menu.
    '.sc-menu { position: absolute; z-index: 6; display: grid; min-inline-size: 13rem; padding: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.12s ease-out; }',
    '.sc-share { inset-block-start: calc(100% + var(--space-1)); inset-inline-start: 0; }',
    '@keyframes sc-pop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }',
    '.sc-mitem { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-sm); font: inherit; text-align: start; cursor: pointer; }',
    '.sc-mitem:hover, .sc-mitem:focus-visible { color: var(--color-on-primary); background: var(--color-primary); outline: 0; }',
    '.sc-mitem[data-ext="true"] { font-weight: 700; }',
    '.sc-menu hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    // The popup.
    '.sc-popup { position: relative; z-index: 3; justify-self: end; align-self: start; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); inline-size: min(22rem, 100%); padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.14s ease-out; }',
    '.sc-pop-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-pop-head strong { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-pop-head strong .hw-icon { color: var(--color-accent-text); }',
    '.sc-ptabs { display: flex; gap: 2px; padding: 3px; background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-ptabs > button { flex: 1; padding-block: var(--space-1); color: var(--color-muted-text); background: transparent; border: 0; border-radius: var(--radius-sm); font: inherit; text-align: center; cursor: pointer; }',
    '.sc-ptabs > button[aria-selected="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-ppanel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }',
    '.sc-pop-page { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-pop-page .sc-fav { inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); }',
    '.sc-pop-page > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-pop-page > span:last-child > span { overflow-wrap: anywhere; }',
    '.sc-muted, .sc-pop-page small, .sc-recent small, .sc-pop-foot { color: var(--color-muted-text); }',
    '.sc-field { display: grid; gap: var(--space-1); }',
    '.sc-field > label, .sc-field > span:first-child { font-weight: 700; }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; font-size: var(--sc-body); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.sc-error { color: var(--color-danger); }',
    '.sc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-chips > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-3); color: inherit; background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font: inherit; cursor: pointer; }',
    '.sc-chips > button[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); border-color: var(--color-accent-text); font-weight: 700; }',
    '.sc-chips .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; }',
    '.sc-tagfield { flex: 1 1 7rem; min-inline-size: 0; padding-block: 2px; padding-inline: var(--space-3); color: var(--color-on-surface); background: transparent; border: 1px dashed var(--color-control-border); border-radius: var(--radius-full); font: inherit; }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.sc-switch-row > span { display: grid; gap: 2px; min-inline-size: 0; }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.4em; block-size: 1.4em; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-control-border); cursor: pointer; transition: background-color 0.15s; }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1em; block-size: 1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.15s; }',
    '.sc-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.sc-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.2em); }',
    '.sc-popup .hw-btn { inline-size: 100%; }',
    '.sc-done { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-success); background: color-mix(in srgb, var(--color-success) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-success) 35%, var(--color-background)); border-radius: var(--radius-md); font-weight: 700; }',
    '.sc-done > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-link { padding: 0; color: var(--color-accent-text); background: transparent; border: 0; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '.sc-popup h3 { margin: 0; font-size: var(--sc-body); }',
    '.sc-recent { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sc-recent > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-recent > li > span:first-child { display: grid; flex: 1 1 9rem; min-inline-size: 0; }',
    '.sc-recent > li > span:first-child > span { overflow-wrap: anywhere; }',
    '.sc-row-keys { display: flex; gap: var(--space-1); }',
    '.sc-small-key { padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); font: inherit; cursor: pointer; }',
    '.sc-small-key:hover { background: var(--color-surface); }',
    '.sc-small-key[data-danger="true"] { color: var(--color-danger); }',
    '.sc-empty { display: grid; gap: var(--space-1); justify-items: center; padding-block: var(--space-4); text-align: center; color: var(--color-muted-text); }',
    '.sc-empty strong { color: var(--color-on-surface); }',
    '.sc-pop-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); }',
    'kbd { padding-inline: var(--space-2); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font: inherit; font-variant-numeric: tabular-nums; }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; font-weight: 700; cursor: pointer; }',
    '.sc-alt:hover { background: var(--color-surface); }',
    '.sc-alt[data-danger="true"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-background)); }',
    '.sc-danger { display: inline-flex; align-items: center; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-danger); border: 0; border-radius: var(--radius-md); font: inherit; font-weight: 700; cursor: pointer; }',
    '.sc-out { display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-4); text-align: center; }',
    // The options page.
    '.sc-options { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-inline-size: 44rem; padding: var(--space-5); }',
    '.sc-options-head { display: flex; align-items: center; gap: var(--space-3); }',
    '.sc-options-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-options-head p { margin: 0; color: var(--color-muted-text); }',
    '.sc-appicon { display: grid; place-items: center; flex: none; inline-size: 3rem; block-size: 3rem; border-radius: var(--radius-lg); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sc-appicon .hw-icon { padding: 0; background: none; border: 0; }',
    '.sc-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.sc-section h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-select { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font: inherit; }',
    '.sc-sites { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sc-sites > li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-addrow { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-addrow .sc-input { flex: 1 1 10rem; inline-size: auto; }',
    '.sc-keysrow { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    // The new tab page.
    '.sc-newtab { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); justify-items: center; padding: var(--space-6) var(--space-4); }',
    '.sc-newtab .sc-address { inline-size: min(32rem, 100%); flex: none; padding-block: var(--space-2); box-shadow: var(--shadow-sm); }',
    '.sc-sites-grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(4.5rem, 1fr)); inline-size: min(32rem, 100%); }',
    '.sc-site { display: grid; gap: var(--space-1); justify-items: center; padding: var(--space-2); color: inherit; background: transparent; border: 0; border-radius: var(--radius-md); font: inherit; font-size: var(--sc-small); cursor: pointer; }',
    '.sc-site:hover { background: var(--color-surface); }',
    '.sc-site > span:first-child { display: grid; place-items: center; inline-size: 2.6rem; block-size: 2.6rem; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); font-weight: 700; }',
    '.sc-widget { display: grid; gap: var(--space-2); inline-size: min(32rem, 100%); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); font-size: var(--sc-small); }',
    '.sc-widget > strong { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-widget > button { display: flex; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-1); color: inherit; background: transparent; border: 0; border-block-end: 1px solid var(--color-border); font: inherit; text-align: start; cursor: pointer; }',
    '.sc-widget > button:hover { color: var(--color-accent-text); }',
    '.sc-widget > button > span:first-child { min-inline-size: 0; overflow-wrap: anywhere; }',
    // The toast.
    '.sc-toast { position: absolute; z-index: 7; inset-block-end: var(--space-4); inset-inline-start: var(--space-4); display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: calc(100% - 2 * var(--space-4)); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-pop 0.16s ease-out; }',
    '.sc-toast button { padding: 0; color: inherit; background: transparent; border: 0; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    // A narrow preview: the popup above the page.
    '@container (max-width: 44rem) {',
    '  .sc-viewport { grid-template-rows: auto auto; }',
    '  .sc-viewport > .sc-popup { grid-area: 1 / 1; justify-self: stretch; inline-size: auto; }',
    '  .sc-viewport > .sc-article { grid-area: 2 / 1; max-inline-size: none; box-sizing: border-box; padding: var(--space-3); }',
    '  .sc-viewport[data-popup="false"] > .sc-article { grid-area: 1 / 1; }',
    '  .sc-btab { max-inline-size: 9rem; }',
    '  .sc-options { padding: var(--space-3); }',
    '  .sc-section { padding: var(--space-3); }',
    '}'
  ].join('\n');

  // data-k → its node in the latest drawing (handlers of an older drawing focus the new nodes through it).
  var made = {};

  // The saved pages as the extension starts: n is the sample page (TEXT.items), w when it was saved (TEXT.when).
  function start() {
    return {
      tabs: ['article', 'newtab'],
      tab: 'article',
      history: ['article'],
      at: 0,
      popup: true,
      ptab: 0,
      items: [
        { id: 1, n: 0, folder: 0, w: 1 },
        { id: 2, n: 1, folder: 0, w: 2 },
        { id: 3, n: 2, folder: 1, w: 3 },
        { id: 4, n: 3, folder: 2, w: 4 },
        { id: 5, n: 4, folder: 1, w: 5 },
        { id: 6, n: 5, folder: 2, w: 6 }
      ],
      next: 7,
      title: null,
      tags: [true, true, false],
      extra: [],
      tagText: '',
      folder: 1,
      remind: true,
      q: '',
      lfolder: -1,
      hue: 0,
      share: false,
      menu: null,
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
    made = {};
    var rtl = ctx.lang === 'ar';

    function k(node, name) {
      node.setAttribute('data-k', name);
      made[name] = node;
      return node;
    }
    function setThen(patch, name) {
      ctx.set(patch);
      if (name && made[name] && made[name].isConnected) made[name].focus();
    }
    function key(cls, text, name) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (name) k(b, name);
      return b;
    }
    function iconKey(meaning, label, name, cls) {
      var b = key('sc-iconkey' + (cls ? ' ' + cls : ''), null, name);
      b.setAttribute('aria-label', label);
      b.appendChild(ctx.icon(meaning));
      return b;
    }
    function toggle(on, name, label) {
      var s = key('sc-switch', null, name);
      s.setAttribute('role', 'switch');
      s.setAttribute('aria-checked', String(on));
      if (label) s.setAttribute('aria-labelledby', label);
      return s;
    }
    function toast(m, undo, focus) {
      S.tick++;
      var t = S.tick;
      setThen({ toast: { m: m, undo: !!undo, t: t } }, focus);
      ctx.later(undo ? 6000 : 3500, function (s) {
        if (s.toast && s.toast.t === t) s.toast = null;
      });
    }
    function item(id) {
      for (var i = 0; i < S.items.length; i++) if (S.items[i].id === id) return S.items[i];
      return null;
    }
    function pageItem() {
      for (var i = 0; i < S.items.length; i++) if (S.items[i].n === -1) return S.items[i];
      return null;
    }
    function titleOf(it) {
      if (it.n === -1) return it.title || T.article.title;
      return T.items[it.n][0];
    }
    function domainOf(it) {
      return it.n === -1 ? T.tabs.article[1].split('/')[0] : T.items[it.n][1];
    }
    function go(tab, push) {
      var patch = { tab: tab, menu: null, share: false };
      if (push !== false) {
        var h = S.history.slice(0, S.at + 1);
        if (h[h.length - 1] !== tab) h.push(tab);
        patch.history = h;
        patch.at = h.length - 1;
      }
      if (S.tabs.indexOf(tab) === -1) patch.tabs = S.tabs.concat([tab]);
      setThen(patch, 'btab-' + tab);
    }
    function savePage(focus) {
      if (pageItem()) return;
      S.items.unshift({ id: S.next, n: -1, folder: S.folder, w: 0, title: S.title });
      S.next++;
      toast('saved', false, focus);
    }
    function unsave(focus) {
      var it = pageItem();
      if (!it) return;
      S.items.splice(S.items.indexOf(it), 1);
      toast('unsaved', false, focus);
    }
    function remove(id) {
      var it = item(id);
      if (!it) return;
      var at = S.items.indexOf(it);
      S.items.splice(at, 1);
      S.trash = { item: it, at: at };
      toast('deleted', true, 'toast-undo');
    }
    function undo() {
      if (!S.trash) return;
      S.items.splice(Math.min(S.trash.at, S.items.length), 0, S.trash.item);
      S.trash = null;
      toast('restored', false, 'search');
    }
    function arrows(items) {
      return function (e) {
        var at = items.indexOf(e.target);
        var next = null;
        if (e.key === 'ArrowDown') next = (at + 1) % items.length;
        else if (e.key === 'ArrowUp') next = (at - 1 + items.length) % items.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = items.length - 1;
        if (next === null) return;
        e.preventDefault();
        items[next].focus();
      };
    }
    function menuItem(list, label, name, fn, ext) {
      var b = key('sc-mitem', null, name);
      b.setAttribute('role', 'menuitem');
      if (ext) {
        b.setAttribute('data-ext', 'true');
        b.appendChild(ctx.icon('check'));
      }
      b.appendChild(el('span', null, label));
      b.addEventListener('click', fn);
      list.push(b);
      return b;
    }

    var stage = el('div', 'sc-ext-stage');
    stage.addEventListener('pointerdown', function (e) {
      var t = e.target;
      var patch = {};
      if (S.menu && !t.closest('.sc-menu')) patch.menu = null;
      if (S.share && !t.closest('.sc-float-wrap')) patch.share = false;
      if (Object.keys(patch).length) ctx.set(patch);
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (S.menu) setThen({ menu: null }, 'page');
      else if (S.share) setThen({ share: false }, 'f-share');
      else if (S.popup) setThen({ popup: false }, 'ext');
      else return;
      e.preventDefault();
    });

    // The tab strip.
    var strip = el('div', 'sc-tabstrip');
    S.tabs.forEach(function (name) {
      var tab = el('span', 'sc-btab');
      tab.setAttribute('data-on', String(S.tab === name));
      var b = key(null, null, 'btab-' + name);
      if (S.tab === name) b.setAttribute('aria-current', 'page');
      var fav = el('span', 'sc-fav');
      fav.setAttribute('data-of', name);
      b.appendChild(fav);
      b.appendChild(el('span', null, T.tabs[name][0]));
      b.addEventListener('click', function () {
        go(name);
      });
      tab.appendChild(b);
      var x = iconKey('close', T.keys[4] + ': ' + T.tabs[name][0], 'bclose-' + name);
      x.addEventListener('click', function () {
        var tabs = S.tabs.filter(function (t) {
          return t !== name;
        });
        if (!tabs.length) tabs = ['newtab'];
        var front = S.tab === name ? tabs[tabs.length - 1] : S.tab;
        var h = S.history.filter(function (t) {
          return tabs.indexOf(t) !== -1;
        });
        if (h[h.length - 1] !== front) h.push(front);
        setThen({ tabs: tabs, tab: front, history: h, at: h.length - 1 }, 'btab-' + front);
      });
      tab.appendChild(x);
      strip.appendChild(tab);
    });
    var plus = iconKey('plus', T.keys[3], 'bnew');
    plus.addEventListener('click', function () {
      go('newtab');
    });
    strip.appendChild(plus);
    stage.appendChild(strip);

    // The toolbar.
    var bar = el('div', 'sc-browser');
    var keys = el('span', 'sc-nav-keys');
    var back = iconKey('arrow', T.keys[0], 'bback', 'sc-back');
    back.disabled = S.at <= 0;
    back.addEventListener('click', function () {
      if (S.at <= 0) return;
      S.at--;
      go(S.history[S.at], false);
      focusKey('bback');
    });
    var fwd = iconKey('arrow', T.keys[1], 'bfwd');
    fwd.disabled = S.at >= S.history.length - 1;
    fwd.addEventListener('click', function () {
      if (S.at >= S.history.length - 1) return;
      S.at++;
      go(S.history[S.at], false);
      focusKey('bfwd');
    });
    var reload = iconKey('undo', T.keys[2], 'breload');
    reload.addEventListener('click', function () {
      toast('reloaded', false, 'breload');
    });
    keys.appendChild(back);
    keys.appendChild(fwd);
    keys.appendChild(reload);
    bar.appendChild(keys);
    var address = el('div', 'sc-address');
    address.setAttribute('dir', 'ltr');
    address.appendChild(ctx.icon('search'));
    address.appendChild(el('span', null, T.tabs[S.tab][1]));
    bar.appendChild(address);
    var buttons = el('div', 'sc-ext-buttons');
    buttons.appendChild(iconKey('bell', T.keys[5], 'other'));
    var ext = iconKey('check', T.name, 'ext', 'sc-extkey');
    ext.setAttribute('aria-expanded', String(S.popup));
    ext.setAttribute('aria-haspopup', 'dialog');
    ext.appendChild(el('span', 'sc-badge', ctx.num(S.items.length)));
    ext.addEventListener('click', function () {
      setThen({ popup: !S.popup, menu: null }, S.popup ? 'ext' : 'ptab-' + S.ptab);
    });
    buttons.appendChild(ext);
    buttons.appendChild(iconKey('menu', T.keys[6], 'bmenu'));
    bar.appendChild(buttons);
    stage.appendChild(bar);

    function focusKey(name) {
      if (made[name] && made[name].isConnected && !made[name].disabled) made[name].focus();
    }

    var view = el('div', 'sc-viewport');
    view.setAttribute('data-popup', String(S.popup));

    // The tab in front.
    if (S.tab === 'article') view.appendChild(articlePage());
    else if (S.tab === 'options') view.appendChild(optionsPage());
    else view.appendChild(newTabPage());

    function articlePage() {
      var A = T.article;
      var article = k(el('article', 'sc-article'), 'page');
      article.tabIndex = -1;
      article.appendChild(el('small', null, A.kicker));
      article.appendChild(el('h2', null, A.title));
      article.appendChild(el('span', 'sc-meta', A.meta));
      article.appendChild(el('p', null, A.before));
      var marked = el('div', 'sc-marked');
      marked.setAttribute('data-bar', String(S.set[0]));
      if (S.set[0]) {
        var fw = el('div', 'sc-float-wrap');
        var float = el('div', 'sc-float');
        float.setAttribute('role', 'toolbar');
        float.setAttribute('aria-label', T.name);
        var saved = !!pageItem();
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
        marked.appendChild(fw);
        if (S.share) {
          var sm = el('div', 'sc-menu sc-share');
          sm.setAttribute('role', 'menu');
          var list = [];
          ['copied', 'mailed', 'posted'].forEach(function (m, i) {
            sm.appendChild(
              menuItem(list, T.shareMenu[i], 'sh-' + i, function () {
                S.share = false;
                toast(m, false, 'f-share');
              })
            );
          });
          sm.addEventListener('keydown', arrows(list));
          fw.appendChild(sm);
        }
      }
      var p = el('p');
      var mark = el('mark', null, A.mark);
      mark.setAttribute('data-hue', String(S.hue));
      p.appendChild(mark);
      p.appendChild(document.createTextNode(' ' + A.after));
      marked.appendChild(p);
      article.appendChild(marked);
      article.appendChild(el('p', null, A.more));
      var lines = el('div', 'sc-lines');
      for (var i = 0; i < 5; i++) lines.appendChild(el('span'));
      article.appendChild(lines);
      // A right click on the page opens the browser's menu, with the extension's own item.
      article.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        var box = view.getBoundingClientRect();
        var x = rtl ? box.right - e.clientX : e.clientX - box.left;
        setThen({ menu: { x: x, y: e.clientY - box.top }, share: false }, 'bm-0');
      });
      return article;
    }

    function optionsPage() {
      var O = T.options;
      var page = el('div', 'sc-options');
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
        toast('added', false, 'site-field');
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
        toast('exported', false, 'export');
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
          toast('cleared', false, 'export');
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
      var page = el('div', 'sc-newtab');
      var box = el('label', 'sc-address');
      box.appendChild(ctx.icon('search'));
      var input = k(el('input'), 'nt-search');
      input.placeholder = N.search;
      input.setAttribute('aria-label', N.search);
      box.appendChild(input);
      page.appendChild(box);
      var grid = el('div', 'sc-sites-grid');
      grid.setAttribute('aria-label', N.sitesTitle);
      grid.setAttribute('role', 'group');
      N.sites.forEach(function (s, i) {
        var b = key('sc-site', null, 'nt-site-' + i);
        b.appendChild(el('span', null, s.charAt(0)));
        b.appendChild(el('span', null, s));
        b.addEventListener('click', function () {
          toast('opened', false, 'nt-site-' + i);
        });
        grid.appendChild(b);
      });
      page.appendChild(grid);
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
          if (it.n === -1) go('article');
          else toast('opened', false, 'nt-item-' + it.id);
        });
        widget.appendChild(b);
      });
      page.appendChild(widget);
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
          toast('signedIn', false, 'signout-' + where);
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

    // The popup.
    if (S.popup) {
      var pop = el('div', 'sc-popup');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', T.name);
      var head = el('div', 'sc-pop-head');
      var name = el('strong');
      name.appendChild(ctx.icon('check'));
      name.appendChild(el('span', null, T.name));
      head.appendChild(name);
      var px = iconKey('close', T.keys[4], 'pop-x');
      px.addEventListener('click', function () {
        setThen({ popup: false }, 'ext');
      });
      head.appendChild(px);
      pop.appendChild(head);

      var ptabs = el('div', 'sc-ptabs');
      ptabs.setAttribute('role', 'tablist');
      T.ptabs.forEach(function (t, i) {
        var b = key(null, t, 'ptab-' + i);
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(S.ptab === i));
        b.setAttribute('aria-controls', 'sc-ppanel');
        b.addEventListener('click', function () {
          setThen({ ptab: i }, 'ptab-' + i);
        });
        b.addEventListener('keydown', function (e) {
          var fwd2 = rtl ? 'ArrowLeft' : 'ArrowRight';
          var bwd2 = rtl ? 'ArrowRight' : 'ArrowLeft';
          var to = e.key === fwd2 ? (i + 1) % 3 : e.key === bwd2 ? (i + 2) % 3 : -1;
          if (to < 0) return;
          e.preventDefault();
          setThen({ ptab: to }, 'ptab-' + to);
        });
        ptabs.appendChild(b);
      });
      pop.appendChild(ptabs);
      var panel = el('div', 'sc-ppanel');
      panel.id = 'sc-ppanel';
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-label', T.ptabs[S.ptab]);

      if (S.signedOut) {
        var out = el('div', 'sc-out');
        out.appendChild(el('span', 'sc-muted', T.account[2]));
        var si = ctx.button(T.account[3]);
        k(si, 'signin-p');
        si.addEventListener('click', function () {
          S.signedOut = false;
          toast('signedIn', false, 'ptab-' + S.ptab);
        });
        out.appendChild(si);
        panel.appendChild(out);
      } else if (S.ptab === 0) {
        if (S.tab !== 'article') {
          var cannot = el('div', 'sc-empty');
          cannot.appendChild(el('strong', null, T.cannot[0]));
          cannot.appendChild(el('span', null, T.cannot[1]));
          panel.appendChild(cannot);
        } else {
          var saved = pageItem();
          var pageCard = el('div', 'sc-pop-page');
          pageCard.appendChild(el('span', 'sc-fav'));
          var pt = el('span');
          pt.appendChild(el('small', null, T.page));
          var dom = el('span');
          dom.appendChild(el('bdi', null, T.tabs.article[1]));
          pt.appendChild(dom);
          pageCard.appendChild(pt);
          panel.appendChild(pageCard);
          var tf = el('div', 'sc-field');
          var tl = el('label', null, T.titleLabel);
          tl.setAttribute('for', 'sc-pop-title');
          tf.appendChild(tl);
          var ti = k(el('input', 'sc-input'), 'p-title');
          ti.id = 'sc-pop-title';
          ti.value = typeof S.title === 'string' ? S.title : T.article.title;
          ti.addEventListener('input', function () {
            ctx.keep({ title: ti.value });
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
          fsel.value = String(S.folder);
          fsel.addEventListener('change', function () {
            S.folder = Number(fsel.value);
            if (saved) saved.folder = S.folder;
            ctx.set({});
          });
          ff.appendChild(fsel);
          panel.appendChild(ff);
          var remind = el('div', 'sc-switch-row');
          var rl = el('span');
          rl.id = 'sc-remind';
          rl.appendChild(document.createTextNode(T.remind));
          remind.appendChild(rl);
          var rs = toggle(S.remind, 'remind', 'sc-remind');
          rs.addEventListener('click', function () {
            setThen({ remind: !S.remind }, 'remind');
          });
          remind.appendChild(rs);
          panel.appendChild(remind);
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
            panel.appendChild(done);
          } else {
            var sv = ctx.button(T.save);
            k(sv, 'p-save');
            sv.addEventListener('click', function () {
              savePage('unsave');
            });
            panel.appendChild(sv);
          }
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
      } else if (S.ptab === 1) {
        var sf = el('label', 'sc-address');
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
            if (it.n === -1) go('article');
            else toast('opened', false, 'open-' + it.id);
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
      } else {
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
        ok2.addEventListener('click', function () {
          S.popup = false;
          go('options');
        });
        panel.appendChild(ok2);
        panel.appendChild(accountRow('p'));
      }
      pop.appendChild(panel);

      var foot = el('div', 'sc-pop-foot');
      foot.appendChild(el('span', null, T.total + ': ' + ctx.num(S.items.length)));
      var allKey = key('sc-link', T.all, 'all');
      allKey.addEventListener('click', function () {
        setThen({ ptab: 1 }, 'search');
      });
      foot.appendChild(allKey);
      pop.appendChild(foot);
      view.appendChild(pop);
    }

    // The browser's own menu, at the pointer.
    if (S.menu && S.tab === 'article') {
      var bm = el('div', 'sc-menu');
      bm.setAttribute('role', 'menu');
      bm.style.insetInlineStart = 'clamp(4px, ' + Math.round(S.menu.x) + 'px, calc(100% - 14rem))';
      bm.style.insetBlockStart = Math.max(4, Math.round(S.menu.y)) + 'px';
      var list = [];
      bm.appendChild(
        menuItem(list, T.browserMenu[0], 'bm-0', function () {
          S.menu = null;
          if (S.at > 0) {
            S.at--;
            go(S.history[S.at], false);
          } else ctx.set({});
        })
      );
      bm.appendChild(
        menuItem(list, T.browserMenu[1], 'bm-1', function () {
          S.menu = null;
          toast('reloaded', false, 'page');
        })
      );
      bm.appendChild(el('hr'));
      bm.appendChild(
        menuItem(
          list,
          T.browserMenu[2],
          'bm-2',
          function () {
            S.menu = null;
            if (pageItem()) setThen({}, 'page');
            else savePage('page');
          },
          true
        )
      );
      bm.appendChild(el('hr'));
      bm.appendChild(
        menuItem(list, T.browserMenu[3], 'bm-3', function () {
          setThen({ menu: null }, 'page');
        })
      );
      bm.addEventListener('keydown', arrows(list));
      view.appendChild(bm);
    }

    if (S.toast) {
      var tn = el('div', 'sc-toast');
      tn.setAttribute('role', 'status');
      tn.appendChild(ctx.icon('check'));
      tn.appendChild(el('span', null, T.toasts[S.toast.m]));
      if (S.toast.undo) {
        var u = key(null, T.undo, 'toast-undo');
        u.addEventListener('click', undo);
        tn.appendChild(u);
      }
      view.appendChild(tn);
    }

    stage.appendChild(view);
    return stage;
  }

  H.scenes.extension = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
