/*
 * Preview scene: a file manager on a Mac desktop (owner's request, 2026-11-30: five examples per project type, «the
 * computer like a real one: an experience close to 100%»). Browser: window.Hawiya.scenes.files. Drawn on the device
 * kit (scenes/devices.js: ctx.mac, ctx.macWindow), through the desktop app kit (scenes/desktop-kit.js: ctx.desk), so it
 * follows the identity's desktop app shell: a Mac (as before), a Windows 11 File Explorer (the menus in the window,
 * tabs in the title bar, the command bar, Ctrl keys) or the neutral look, and the shell's parts (sidebar, toolbar
 * names, status bar, tabs, density, notifications).
 *
 * The Mac's own file browser, working:
 *   - a believable folder tree (the system disk with Applications and the user's home: Desktop, Documents with Work,
 *     Personal and Projects nested three levels, Downloads, Pictures, Music), a cloud drive, an external backup drive
 *     and the Trash; file icons drawn with CSS (folders, pages with a folded corner and the type's letters, photos
 *     drawn with gradients, the apps' tiles);
 *   - the toolbar: back and forward through the visited folders, the folder's title, four views (icons, list,
 *     columns, gallery), a group-and-sort menu, share, tags, and a search field (this folder or everywhere, results
 *     as typed);
 *   - the sidebar: Favourites, the cloud drive with its storage bar, Locations (eject the backup drive), Tags that
 *     filter; files dragged onto a sidebar folder (or a folder in the view) move there;
 *   - icons with selection by click, shift and cmd click, and a rectangle dragged around them; a list with sortable
 *     columns and folders that unfold inline; columns where each folder opens the next one and the last previews
 *     the file; a gallery with a large preview and a strip;
 *   - rename in place (Enter, or a double click on a selected item's name; empty and taken names are refused), a new
 *     folder (⇧⌘N) that goes straight into renaming, duplicate, compress (a .zip after a short progress), cut, copy
 *     and paste, tags, move to Trash with undo (⌘Z), put back, and a Trash that empties after a confirm;
 *   - a real context menu at the pointer, Quick Look (space bar: images, PDF pages, sheets, slides, text, code, audio,
 *     fonts; the arrows go to the next file), Get Info (kind, size, where, dates, tags, locked, comments), Go to
 *     Folder (⇧⌘G), the shortcuts' help;
 *   - the status bar («9 items, 12.4 GB available», or how many are selected) and the path bar of the selection;
 *   - tabs (⌘T, File › New Tab; ⌘W closes the tab; ⇧⌘[ and ⇧⌘], or Ctrl+Tab, go to the previous and next): each keeps
 *     its own folder and history; on a Mac the tab bar shows once a second tab opens, on Windows the tabs are always in
 *     the title bar with «+»; a right click on a tab closes it;
 *     the menus File, Edit, View, Go, Window and Help do what they say.
 * On a narrow preview the window shows the list only, with a select for the places and a key for the actions.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 * The state holds ids, indexes and what the user typed; names are drawn from the text of the language on screen.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  // Now: Sunday 29 November 2026 at 9:41, as the menu bar's clock says. Dates below: days ago × 10000 + hhmm.
  var NOW = 941;
  var DISK_FREE = 12.4e9;
  var CLOUD_SIZE = 5e9;
  var CLOUD_USED = 3.1e9;
  // The cloud's larger plans: [bytes, price a month].
  var PLANS = [
    [50e9, 3.99],
    [200e9, 10.99],
    [2e12, 39.99]
  ];
  var BACKUP_FREE = 640.2e9;
  var TAG_N = 5;
  var VIEWS = ['icons', 'list', 'columns', 'gallery'];
  var GROUPS = ['none', 'kind', 'date', 'size', 'tags'];
  var SORTS = ['name', 'kind', 'date', 'size'];
  var CATS = [
    'folder',
    'app',
    'image',
    'pdf',
    'doc',
    'sheet',
    'slides',
    'text',
    'code',
    'audio',
    'font',
    'archive',
    'disk',
    'other'
  ];

  // extension → [category, letters on the page, tone of the band]
  var TYPES = {
    png: ['image', 'PNG', 'info'],
    jpg: ['image', 'JPG', 'info'],
    svg: ['image', 'SVG', 'warning'],
    pdf: ['pdf', 'PDF', 'danger'],
    xlsx: ['sheet', 'XLS', 'success'],
    docx: ['doc', 'DOC', 'info'],
    key: ['slides', 'KEY', 'warning'],
    txt: ['text', 'TXT', 'neutral'],
    md: ['text', 'MD', 'neutral'],
    js: ['code', 'JS', 'warning'],
    css: ['code', 'CSS', 'info'],
    html: ['code', 'HTML', 'danger'],
    json: ['code', 'JSON', 'neutral'],
    zip: ['archive', 'ZIP', 'neutral'],
    dmg: ['disk', 'DMG', 'neutral'],
    ttf: ['font', 'TTF', 'secondary'],
    m4a: ['audio', 'M4A', 'secondary']
  };
  // Photos drawn with gradients: their shape.
  var SHAPES = { phone: 'tall', phone2: 'tall', icon: 'square', logo: 'square', logo2: 'square', palette: 'wide' };

  // The file system: [id, parent, kind (v volume, d folder, a app, f file), bytes, created, modified, tags, content]
  var SEED = [
    ['disk', '', 'v', 0, 4800900, 912, [], ''],
    ['cloud', '', 'v', 0, 4800900, 11630, [], ''],
    ['backup', '', 'v', 0, 3200900, 152030, [], ''],
    ['trash', '', 'v', 0, 4800900, 30940, [], ''],
    ['apps', 'disk', 'd', 0, 4800900, 201100, [], 'apps'],
    ['library', 'disk', 'd', 0, 4800900, 401200, [], ''],
    ['users', 'disk', 'd', 0, 4800900, 1201000, [], ''],
    ['fonts', 'library', 'd', 0, 4800900, 401200, [], ''],
    ['home', 'users', 'd', 0, 4800900, 912, [], 'home'],
    ['shared', 'users', 'd', 0, 4800900, 1201000, [], ''],
    ['desktop', 'home', 'd', 0, 4800900, 845, [], 'desktop'],
    ['documents', 'home', 'd', 0, 4800900, 912, [], 'doc'],
    ['downloads', 'home', 'd', 0, 4800900, 61915, [], 'download'],
    ['pictures', 'home', 'd', 0, 4800900, 122140, [], 'photo'],
    ['music', 'home', 'd', 0, 4800900, 252000, [], 'music'],
    ['a-files', 'apps', 'a', 28403220, 4800900, 201100, [], 'files'],
    ['a-browser', 'apps', 'a', 612301144, 4800900, 91830, [], 'browser'],
    ['a-mail', 'apps', 'a', 44210331, 4800900, 201100, [], 'mail'],
    ['a-messages', 'apps', 'a', 38902117, 4800900, 201100, [], 'messages'],
    ['a-music', 'apps', 'a', 96104229, 4800900, 201100, [], 'music'],
    ['a-photos', 'apps', 'a', 72400118, 4800900, 201100, [], 'photos'],
    ['a-calendar', 'apps', 'a', 21704551, 4800900, 201100, [], 'calendar'],
    ['a-notes', 'apps', 'a', 33500912, 4800900, 201100, [], 'notes'],
    ['a-settings', 'apps', 'a', 18803006, 4800900, 201100, [], 'settings'],
    ['kufi', 'fonts', 'f', 388120, 2400930, 2400930, [], 'kufi'],
    ['naskh', 'fonts', 'f', 402233, 2400930, 2400930, [], 'naskh'],
    ['shot', 'desktop', 'f', 1834201, 11842, 11842, [], 'ui'],
    ['logo', 'desktop', 'f', 642118, 31200, 21530, [4], 'logo'],
    ['meeting', 'desktop', 'f', 2148, 845, 845, [1], 'meeting'],
    ['invoice', 'desktop', 'f', 184392, 21105, 21105, [0], 'invoice'],
    ['work', 'documents', 'd', 0, 3001000, 11630, [1], ''],
    ['personal', 'documents', 'd', 0, 3001000, 62130, [2], ''],
    ['projects', 'documents', 'd', 0, 2001000, 31620, [3], ''],
    ['resume', 'documents', 'f', 1248337, 900930, 140915, [], 'resume'],
    ['notes', 'documents', 'f', 1046, 1801100, 912, [], 'notes'],
    ['budget', 'documents', 'f', 46210, 600800, 22010, [2], 'budget'],
    ['pitch', 'documents', 'f', 24618440, 210900, 11415, [1, 4], 'pitch'],
    ['reports', 'work', 'd', 0, 1801000, 11630, [], ''],
    ['contracts', 'work', 'd', 0, 1801000, 51000, [], ''],
    ['plan', 'work', 'f', 88213, 151100, 71430, [1], 'plan'],
    ['q3', 'reports', 'f', 3412880, 41000, 11630, [1], 'report'],
    ['sales', 'reports', 'f', 131904, 91100, 50935, [], 'sales'],
    ['review', 'reports', 'f', 18204551, 101300, 91600, [], 'kpi'],
    ['lease', 'contracts', 'f', 2207114, 1200930, 51000, [0, 1], 'contract'],
    ['supplier', 'contracts', 'f', 64551, 351200, 351200, [], 'supplier'],
    ['travel', 'personal', 'f', 918223, 72000, 62130, [2], 'travel'],
    ['recipes', 'personal', 'f', 3094, 3002000, 401900, [], 'recipes'],
    ['car', 'personal', 'f', 38020, 2001000, 181700, [], 'car'],
    ['website', 'projects', 'd', 0, 900900, 41722, [3], ''],
    ['mobile', 'projects', 'd', 0, 600900, 31620, [3], ''],
    ['brand', 'projects', 'd', 0, 300900, 81210, [4], ''],
    ['src', 'website', 'd', 0, 900900, 41722, [], ''],
    ['assets', 'website', 'd', 0, 900900, 121000, [], ''],
    ['readme', 'website', 'f', 1402, 900900, 41140, [], 'readme'],
    ['pkg', 'website', 'f', 412, 900900, 201030, [], 'pkg'],
    ['index', 'src', 'f', 1108, 900900, 101500, [], 'index'],
    ['appjs', 'src', 'f', 6342, 900900, 41722, [], 'appjs'],
    ['styles', 'src', 'f', 4821, 900900, 61010, [], 'styles'],
    ['hero', 'assets', 'f', 3104552, 121000, 121000, [], 'hero'],
    ['logosvg', 'assets', 'f', 8640, 121000, 121000, [], 'logo2'],
    ['designs', 'mobile', 'd', 0, 600900, 31620, [], ''],
    ['reqs', 'mobile', 'f', 112430, 600900, 201100, [3], 'reqs'],
    ['timeline', 'mobile', 'f', 54120, 600900, 51400, [3], 'timeline'],
    ['homescr', 'designs', 'f', 1490221, 201000, 31620, [], 'phone'],
    ['onboard', 'designs', 'f', 1322017, 201000, 31605, [], 'phone2'],
    ['appicon', 'designs', 'f', 286004, 201000, 71100, [4], 'icon'],
    ['palette', 'brand', 'f', 409880, 300900, 81200, [4], 'palette'],
    ['guide', 'brand', 'f', 4630221, 300900, 81210, [4], 'guide'],
    ['setup', 'downloads', 'f', 186412004, 91830, 91830, [], ''],
    ['trip', 'downloads', 'f', 214803331, 141700, 141700, [], 48],
    ['ticket', 'downloads', 'f', 96220, 61915, 61915, [0, 2], 'ticket'],
    ['bill', 'downloads', 'f', 142118, 131100, 131100, [], 'bill'],
    ['headfont', 'downloads', 'f', 412300, 111600, 111600, [], 'display'],
    ['podcast', 'downloads', 'f', 38604112, 102230, 102230, [], 'podcast'],
    ['riyadh', 'pictures', 'f', 4201117, 122140, 122140, [], 'night'],
    ['desert', 'pictures', 'f', 3790422, 321600, 321600, [2], 'desert'],
    ['alula', 'pictures', 'f', 5122870, 451000, 451000, [], 'canyon'],
    ['jeddah', 'pictures', 'f', 2904410, 601830, 601830, [], 'sea'],
    ['abha', 'pictures', 'f', 4588003, 901100, 901100, [], 'mountain'],
    ['dinner', 'pictures', 'f', 2410337, 152000, 152000, [2], 'dinner'],
    ['palms', 'pictures', 'f', 3301128, 1101000, 1101000, [], 'palms'],
    ['oud', 'music', 'f', 6204551, 252000, 252000, [], 'oud'],
    ['family', 'cloud', 'd', 0, 1500900, 21800, [2], ''],
    ['cert', 'cloud', 'f', 1904773, 7001000, 7001000, [], 'cert'],
    ['archive', 'cloud', 'd', 0, 5000900, 3001000, [], ''],
    ['shopping', 'family', 'f', 640, 21800, 21800, [], 'shopping'],
    ['tripbudget', 'family', 'f', 41004, 101900, 52100, [2], 'trip'],
    ['oldinv', 'archive', 'f', 120441, 3001000, 3001000, [], 'invoice'],
    ['pastproj', 'backup', 'd', 0, 3200900, 152030, [], ''],
    ['lastyear', 'backup', 'd', 0, 3200900, 1600900, [], ''],
    ['fullbak', 'backup', 'f', 48210443008, 152030, 152030, [], ''],
    ['oldsite', 'pastproj', 'f', 12604211, 3200900, 3200900, [], 126],
    ['sea2', 'lastyear', 'f', 3603320, 3300900, 3300900, [], 'sea'],
    ['dunes', 'lastyear', 'f', 4402119, 3400900, 3400900, [], 'desert'],
    ['draft', 'trash', 'f', 72003, 401000, 30940, [], 'draft'],
    ['dupshot', 'trash', 'f', 1834201, 11842, 11842, [], 'ui']
  ];
  var LOCKED = { lease: true };
  var FROM = { draft: 'documents', dupshot: 'desktop' };
  // Sample numbers of the sheets, the invoice and the audio (the labels are in TEXT).
  var SHEETS = {
    sales: [
      [182400, 214900],
      [126300, 141200],
      [88700, 95100],
      [41200, 52800],
      [37900, 44600]
    ],
    budget: [
      [4500, 54000],
      [620, 7440],
      [2100, 25200],
      [900, 10800],
      [3000, 36000]
    ],
    car: [
      [45000, 280],
      [60000, 1900],
      [62000, 750],
      [65000, 150]
    ],
    timeline: [
      [2, 1],
      [4, 1],
      [6, 0.6],
      [2, 0],
      [1, 0]
    ],
    trip: [
      [5600, 1400],
      [7200, 1800],
      [1500, 375],
      [2400, 600]
    ]
  };
  var PCT = { timeline: true };
  var AUDIO = { podcast: 2530, oud: 312 };
  var WAVE = [30, 55, 42, 80, 64, 92, 48, 70, 36, 88, 58, 74, 40, 66, 84, 52, 38, 72, 60, 44, 78, 50, 34, 62];

  /* ---------------------------------------------------------------- glyphs (24 grid) */

  var G = {
    back: ['M15 18l-6-6 6-6'],
    forward: ['M9 6l6 6-6 6'],
    up: ['M6 15l6-6 6 6'],
    down: ['M6 9l6 6 6-6'],
    grid: ['M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M13.5 13.5h6v6h-6z'],
    list: ['M9 6.5h11', 'M9 12h11', 'M9 17.5h11', 'M4.5 6.5h.01', 'M4.5 12h.01', 'M4.5 17.5h.01'],
    columns: ['M4 5h16v14H4z', 'M9.3 5v14', 'M14.7 5v14'],
    gallery: ['M4 4.5h16v10H4z', 'M4 18.5h3.5', 'M10.25 18.5h3.5', 'M16.5 18.5h3.5'],
    group: ['M4 6h16', 'M4 10h10', 'M4 15h16', 'M4 19h10'],
    share: ['M12 3.5v11', 'M8 7.5l4-4 4 4', 'M7 10.5H5.5v9h13v-9H17'],
    tag: ['M3.8 12.6V4.5a.7.7 0 0 1 .7-.7h8.1l7.6 7.6-8.8 8.8z', 'M8.3 8.3h.01'],
    search: ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z', 'M20 20l-4.8-4.8'],
    close: ['M7 7l10 10', 'M17 7L7 17'],
    more: [
      'M6 10.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8z',
      'M12 10.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8z',
      'M18 10.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8z'
    ],
    clock: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 7.5V12l3 2'],
    home: ['M4 11l8-6.5 8 6.5', 'M6 9.5v10h4.5v-5h3v5H18v-10'],
    desktop: ['M3.5 5h17v11h-17z', 'M9 20h6', 'M12 16v4'],
    doc: ['M6.5 3.5h7.5l4 4v13h-11.5z', 'M14 3.5v4h4', 'M9 12h6', 'M9 15.5h6'],
    download: ['M12 4v10.5', 'M8 10.5l4 4 4-4', 'M5 19.5h14'],
    apps: ['M12 4l7.5 16', 'M12 4L4.5 20', 'M7.5 14h9'],
    cloud: ['M7 18.5h10.5a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.4 9.1 4.75 4.75 0 0 0 7 18.5z'],
    disk: ['M4 7.5h16v9H4z', 'M16.5 12h.01', 'M7 12h5'],
    drive: ['M6 5.5h12l2.5 9v4h-17v-4z', 'M3.5 14.5h17', 'M16.5 16.5h.01'],
    eject: ['M12 5.5l6.5 7.5h-13z', 'M5.5 17.5h13'],
    trash: ['M5 7h14', 'M9.5 7V4.5h5V7', 'M7 7l.9 13h8.2L17 7'],
    plus: ['M12 5v14', 'M5 12h14'],
    info: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 11v5.5', 'M12 7.8h.01'],
    eye: [
      'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z',
      'M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z'
    ],
    folder: ['M3.5 7a2 2 0 0 1 2-2h3.8l2 2h7.2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z'],
    photo: ['M4 5.5h16v13H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5 5 5', 'M15.5 9h.01'],
    music: [
      'M9 17.5V6l10-2v11.5',
      'M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
      'M19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'
    ],
    lock: ['M6.5 11h11v9h-11z', 'M9 11V8.5a3 3 0 0 1 6 0V11'],
    play: ['M8 5.5v13l10.5-6.5z'],
    pause: ['M8 5.5h3v13H8z', 'M13 5.5h3v13h-3z'],
    check: ['M5 12.5l4.5 4.5L19 7.5'],
    tri: ['M9 6.5l6.5 5.5L9 17.5z'],
    mail: ['M4 6.5h16v11H4z', 'M4.5 7l7.5 6 7.5-6'],
    messages: [
      'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z'
    ],
    nearby: ['M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M8.5 15.5a5 5 0 1 1 7 0', 'M5.6 18.4a9 9 0 1 1 12.8 0'],
    link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1']
  };
  var FILLED = { more: true, play: true, pause: true, tri: true };
  var MIRROR = { back: true, forward: true, tri: true };

  /* ---------------------------------------------------------------- sample text */

  var TEXT = {
    ar: {
      app: 'الملفات',
      names: {
        disk: 'قرص النظام',
        cloud: 'السحابة',
        backup: 'نسخ احتياطي',
        trash: 'سلة المهملات',
        apps: 'التطبيقات',
        library: 'المكتبة',
        users: 'المستخدمون',
        fonts: 'الخطوط',
        home: 'sara',
        shared: 'مشترك',
        desktop: 'سطح المكتب',
        documents: 'المستندات',
        downloads: 'التنزيلات',
        pictures: 'الصور',
        music: 'الموسيقى',
        'a-files': 'الملفات',
        'a-browser': 'المتصفح',
        'a-mail': 'البريد',
        'a-messages': 'الرسائل',
        'a-music': 'الموسيقى',
        'a-photos': 'الصور',
        'a-calendar': 'التقويم',
        'a-notes': 'الملاحظات',
        'a-settings': 'إعدادات النظام',
        kufi: 'الكوفي.ttf',
        naskh: 'النسخ.ttf',
        shot: 'لقطة شاشة - لوحة التحكم.png',
        logo: 'فكرة الشعار.png',
        meeting: 'ملاحظات الاجتماع.txt',
        invoice: 'فاتورة نوفمبر.pdf',
        work: 'العمل',
        personal: 'شخصي',
        projects: 'المشاريع',
        resume: 'السيرة الذاتية.pdf',
        notes: 'ملاحظات.txt',
        budget: 'ميزانية البيت.xlsx',
        pitch: 'عرض المستثمرين.key',
        reports: 'التقارير',
        contracts: 'العقود',
        plan: 'خطة الفريق للعام القادم.docx',
        q3: 'تقرير الربع الثالث.pdf',
        sales: 'المبيعات حسب المنطقة.xlsx',
        review: 'مراجعة الأداء.key',
        lease: 'عقد إيجار المكتب.pdf',
        supplier: 'اتفاقية المورّد.docx',
        travel: 'خطة السفر.pdf',
        recipes: 'وصفات العائلة.txt',
        car: 'صيانة السيارة.xlsx',
        website: 'الموقع',
        mobile: 'تطبيق الجوال',
        brand: 'هوية المقهى',
        src: 'src',
        assets: 'assets',
        readme: 'README.md',
        pkg: 'package.json',
        index: 'index.html',
        appjs: 'app.js',
        styles: 'styles.css',
        hero: 'hero.jpg',
        logosvg: 'logo.svg',
        designs: 'التصاميم',
        reqs: 'المتطلبات.docx',
        timeline: 'الجدول الزمني.xlsx',
        homescr: 'الشاشة الرئيسية.png',
        onboard: 'شاشات الترحيب.png',
        appicon: 'أيقونة التطبيق.png',
        palette: 'لوحة الألوان.png',
        guide: 'دليل الهوية.pdf',
        setup: 'مثبّت المحرر.dmg',
        trip: 'صور الرحلة.zip',
        ticket: 'تذكرة الطيران.pdf',
        bill: 'فاتورة الكهرباء.pdf',
        headfont: 'خط العناوين.ttf',
        podcast: 'حلقة البودكاست.m4a',
        riyadh: 'الرياض ليلًا.jpg',
        desert: 'رحلة البر.jpg',
        alula: 'العلا.jpg',
        jeddah: 'كورنيش جدة.jpg',
        abha: 'جبال أبها.jpg',
        dinner: 'عشاء العائلة.jpg',
        palms: 'مزرعة النخيل.jpg',
        oud: 'مقطوعة عود.m4a',
        family: 'مشترك مع العائلة',
        cert: 'شهادة التخرج.pdf',
        archive: 'أرشيف المستندات',
        shopping: 'قائمة المشتريات.txt',
        tripbudget: 'ميزانية رحلة الصيف.xlsx',
        oldinv: 'فاتورة قديمة.pdf',
        pastproj: 'مشاريع سابقة',
        lastyear: 'صور العام الماضي',
        fullbak: 'نسخة كاملة.dmg',
        oldsite: 'الموقع القديم.zip',
        sea2: 'شاطئ أملج.jpg',
        dunes: 'كثبان الربع الخالي.jpg',
        draft: 'مسودة قديمة.docx',
        dupshot: 'لقطة شاشة مكررة.png'
      },
      recents: 'الأحدث',
      sections: ['المفضلة', 'السحابة', 'المواقع', 'الوسوم'],
      tags: ['مهم', 'عمل', 'شخصي', 'عملاء', 'أفكار'],
      sidebar: 'الشريط الجانبي',
      eject: 'إخراج {name}',
      cloudUse: 'مستخدم {a} من {b}',
      plan: [
        'زيادة المساحة',
        'مساحة السحابة',
        'تستخدم الآن {a} من {b}. اختر مساحة أكبر لملفاتك وصورك.',
        '{p} شهريًا',
        'ترقية',
        'إلغاء'
      ],
      views: ['أيقونات', 'قائمة', 'أعمدة', 'معرض'],
      viewAs: ['كأيقونات', 'كقائمة', 'كأعمدة', 'كمعرض'],
      viewLabel: 'طريقة العرض',
      bar: ['رجوع', 'تقدّم', 'تجميع وفرز', 'مشاركة', 'الوسوم', 'المزيد', 'بحث', 'مسح البحث', 'المكان'],
      cols: ['الاسم', 'تاريخ التعديل', 'الحجم', 'النوع'],
      show: ['إظهار محتوى {name}', 'إخفاء محتوى {name}'],
      kinds: {
        folder: 'مجلد',
        app: 'تطبيق',
        volume: 'وحدة تخزين',
        png: 'صورة PNG',
        jpg: 'صورة JPEG',
        svg: 'صورة SVG',
        pdf: 'مستند PDF',
        xlsx: 'جدول بيانات',
        docx: 'مستند نصي',
        key: 'عرض تقديمي',
        txt: 'نص عادي',
        md: 'نص Markdown',
        js: 'ملف JavaScript',
        css: 'ورقة أنماط CSS',
        html: 'صفحة HTML',
        json: 'ملف JSON',
        zip: 'أرشيف ZIP',
        dmg: 'صورة قرص',
        ttf: 'خط TrueType',
        m4a: 'ملف صوتي',
        other: 'مستند'
      },
      cats: {
        folder: 'مجلدات',
        app: 'تطبيقات',
        image: 'صور',
        pdf: 'مستندات PDF',
        doc: 'مستندات نصية',
        sheet: 'جداول بيانات',
        slides: 'عروض تقديمية',
        text: 'نصوص',
        code: 'ملفات برمجية',
        audio: 'ملفات صوتية',
        font: 'خطوط',
        archive: 'أرشيفات',
        disk: 'صور أقراص',
        other: 'أخرى'
      },
      groupBy: ['تجميع حسب', 'بلا تجميع', 'النوع', 'تاريخ التعديل', 'الحجم', 'الوسوم'],
      sortBy: ['فرز حسب', 'الاسم', 'النوع', 'تاريخ التعديل', 'الحجم'],
      dateGroups: ['اليوم', 'أمس', 'آخر {n} أيام', 'آخر {n} يومًا', 'أقدم'],
      sizeGroups: ['أكبر من {a}', 'من {a} إلى {b}', 'أصغر من {a}', 'مجلدات'],
      noTags: 'بلا وسوم',
      units: ['بايت', 'ك.ب', 'م.ب', 'غ.ب', 'ت.ب'],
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
      when: ['اليوم الساعة {t}', 'أمس الساعة {t}', '{d} {m} {y} الساعة {t}'],
      ampm: ['ص', 'م'],
      items: ['لا عناصر', 'عنصر واحد', 'عنصران', '{n} عناصر', '{n} عنصرًا', '{n} عنصر'],
      itemsOf: ['لا عناصر', 'عنصر واحد', 'عنصرين', '{n} عناصر', '{n} عنصرًا', '{n} عنصر'],
      status: ['تم تحديد {n} من {m}', '{s} متاحة', '، '],
      quote: ['«', '»'],
      untitled: 'مجلد بلا عنوان',
      untitledN: 'مجلد بلا عنوان {n}',
      copy: ' نسخة',
      archive: 'أرشيف',
      search: 'بحث',
      searching: 'البحث عن {q}',
      scope: ['البحث في:', 'هذا الجهاز'],
      empty: [
        'هذا المجلد فارغ',
        'سلة المهملات فارغة',
        'لا نتائج للبحث عن {q}',
        'لا ملفات بهذا الوسم',
        'اسحب الملفات إلى هنا أو أنشئ مجلدًا جديدًا.'
      ],
      trashBar: ['تُحذف العناصر هنا نهائيًا عند إفراغ السلة.', 'إفراغ'],
      menus: ['ملف', 'تحرير', 'عرض', 'انتقال', 'نافذة', 'مساعدة'],
      file: [
        'نافذة جديدة',
        'مجلد جديد',
        'فتح',
        'نظرة سريعة',
        'إغلاق النافذة',
        'عرض المعلومات',
        'إعادة التسمية',
        'ضغط {what}',
        'تكرار',
        'نقل إلى سلة المهملات',
        'إفراغ سلة المهملات…',
        'ضغط'
      ],
      edit: ['تراجع عن {a}', 'تراجع', 'قص', 'نسخ', 'لصق', 'لصق {what}', 'تحديد الكل'],
      view: ['استخدام المجموعات', 'إظهار شريط المسار', 'إظهار شريط الحالة', 'إظهار الشريط الجانبي'],
      go: ['رجوع', 'تقدّم', 'المجلد الأعلى', 'المجلد الرئيسي', 'الانتقال إلى مجلد…'],
      win: ['تصغير', 'تكبير', 'إحضار الكل إلى الأمام'],
      help: ['دليل الملفات', 'اختصارات لوحة المفاتيح'],
      // Tabs (the desktop app shell, add-ons batch 7, part B2): new, close, previous, next, the tab bar's name.
      tabs: ['لسان جديد', 'إغلاق اللسان', 'إظهار اللسان السابق', 'إظهار اللسان التالي', 'ألسنة المجلدات'],
      undoNames: {
        trash: 'النقل إلى سلة المهملات',
        move: 'النقل',
        rename: 'تغيير الاسم',
        new: 'الإنشاء',
        tag: 'تغيير الوسوم',
        eject: 'الإخراج'
      },
      cm: [
        'فتح',
        'نظرة سريعة على {what}',
        'إظهار في المجلد',
        'إعادة التسمية',
        'تكرار',
        'ضغط {what}',
        'عرض المعلومات',
        'نسخ {what}',
        'نقل إلى سلة المهملات',
        'إرجاع',
        'حذف فورًا…',
        'مجلد جديد',
        'لصق {what}',
        'إفراغ سلة المهملات…',
        'الوسوم',
        'قائمة {what}'
      ],
      share: ['مشاركة {what}', 'البريد', 'الرسائل', 'مشاركة قريبة', 'نسخ الرابط', 'حدّد ملفًا أولًا لمشاركته.'],
      tagsPop: ['وسوم {what}', 'حدّد ملفًا أولًا لإضافة وسم.'],
      more: ['المزيد من الإجراءات', 'مشاركة…', 'الوسوم…', 'تجميع وفرز…'],
      rename: 'الاسم الجديد',
      errs: {
        empty: 'اكتب اسمًا.',
        dot: 'الأسماء التي تبدأ بنقطة محجوزة للنظام.',
        char: 'لا يمكن أن يحتوي الاسم على «:» أو «/».',
        taken: 'الاسم {name} مستخدم في هذا المجلد. اختر اسمًا آخر.'
      },
      notes: {
        trashed: 'تم نقل {what} إلى سلة المهملات.',
        moved: 'تم نقل {what} إلى {to}.',
        restored: 'تمت استعادة {what} من سلة المهملات.',
        undone: 'تم التراجع عن {a}.',
        nothing: 'لا يوجد ما يمكن التراجع عنه.',
        copied: 'تم نسخ {what}. افتح مجلدًا ثم اضغط ⌘V للصق.',
        cut: 'جاهز لنقل {what}. افتح مجلدًا ثم اضغط ⌘V.',
        pasted: 'تم لصق {what}.',
        zipping: 'جارٍ ضغط {what}…',
        zipped: 'تم إنشاء {name}.',
        emptied: 'تم إفراغ سلة المهملات وتحرير {size}.',
        deleted: 'تم حذف {what} نهائيًا.',
        shared: 'تمت مشاركة {what} عبر {via}.',
        link: 'تم نسخ رابط {what}.',
        locked: '{name} مقفل، فلا يمكن تغيير اسمه أو نقله إلى سلة المهملات.',
        opening: 'جارٍ فتح {name}…',
        ejected: 'يمكنك فصل {name} بأمان الآن.',
        plan: 'أصبحت مساحة السحابة {size}.',
        badName: 'بقي الاسم كما كان: {err}'
      },
      undoKey: 'تراجع',
      closeKey: 'إغلاق',
      info: [
        'معلومات {name}',
        'عام',
        'الوسوم',
        'التعليقات',
        'معاينة',
        'النوع',
        'الحجم',
        'المكان',
        'تاريخ الإنشاء',
        'تاريخ التعديل',
        'مقفل',
        'أضف تعليقًا',
        '{s} ({b} بايت)',
        '{s}، {items}'
      ],
      ql: [
        'إغلاق النظرة السريعة',
        'السابق',
        'التالي',
        'فتح',
        '{i} من {n}',
        'تطبيق، {s}',
        'أرشيف يحتوي على {items}',
        'مجلد يحتوي على {items}',
        'صفحة {i} من {n}',
        'شريحة {i} من {n}',
        'تشغيل',
        'إيقاف مؤقت',
        'الإصدار {v}',
        'صورة قرص، {s}',
        'وحدة تخزين، {s} متاحة',
        'معاينة {name}'
      ],
      alert: [
        'هل تريد حذف العناصر الموجودة في سلة المهملات نهائيًا؟',
        'لا يمكن التراجع عن هذا الإجراء.',
        'إلغاء',
        'إفراغ سلة المهملات',
        'هل تريد حذف {what} نهائيًا الآن؟',
        'حذف'
      ],
      goto: ['الانتقال إلى مجلد', 'المسار', 'مثل: ~/المستندات/العمل', 'لم يُعثر على المجلد {p}.', 'إلغاء', 'انتقال'],
      helpBox: [
        'دليل الملفات',
        'اسحب الملفات إلى مجلد في الشريط الجانبي لنقلها، وانقر بالزر الأيمن على أي عنصر لتظهر قائمة إجراءاته.',
        'تم'
      ],
      keys: [
        ['⇧⌘N', 'مجلد جديد'],
        ['↩', 'إعادة تسمية العنصر المحدد'],
        ['␣', 'نظرة سريعة، والأسهم للتنقل بين الملفات'],
        ['⌘I', 'عرض المعلومات'],
        ['⌘⌫', 'نقل إلى سلة المهملات'],
        ['⌘Z', 'تراجع'],
        ['⌘C ⌘X ⌘V', 'نسخ وقص ولصق الملفات'],
        ['⌘1 – ⌘4', 'طرق العرض الأربع'],
        ['⌘[ ⌘]', 'رجوع وتقدّم'],
        ['⌘F', 'بحث'],
        ['⇧⌘G', 'الانتقال إلى مجلد']
      ],
      texts: {
        notes: [
          '- مراجعة عرض المستثمرين قبل يوم الأربعاء',
          '- إرسال الفاتورة إلى عميل المقهى',
          '- حجز موعد صيانة السيارة',
          '- شراء هدية عيد ميلاد ليان',
          '',
          'أفكار:',
          'تطبيق صغير لحجز طاولات المقاهي في الرياض.'
        ],
        meeting: [
          'اجتماع الفريق — الأحد',
          'الحضور: سارة وفهد ونورة وعبدالله',
          '',
          'تقرر ما يلي:',
          '- إطلاق الموقع الجديد في منتصف ديسمبر',
          '- نورة تجهّز صور المنتجات',
          '- فهد يراجع النصوص مع العميل',
          '- الاجتماع القادم يوم الخميس صباحًا'
        ],
        recipes: [
          'كبسة الدجاج',
          'المقادير: دجاج، أرز بسمتي، بصل، طماطم، بهارات الكبسة، لومي.',
          '',
          'الطريقة:',
          'يُحمّر البصل ثم يُضاف الدجاج والبهارات،',
          'ثم الماء حتى ينضج الدجاج، ثم الأرز على نار هادئة.',
          '',
          'مطازيز جدتي في الصفحة التالية.'
        ],
        shopping: [
          'قائمة المشتريات',
          '☐ حليب وخبز',
          '☐ تمر سكري',
          '☑ قهوة عربية',
          '☐ أرز بسمتي',
          '☐ خضار للسلطة',
          '☑ مناديل'
        ],
        readme: [
          '# موقع المقهى',
          '',
          'موقع بسيط لمقهى في حي الملقا: قائمة المشروبات والمواعيد والموقع على الخريطة.',
          '',
          '## التشغيل',
          'npm install',
          'npm run dev',
          '',
          '## المهام',
          '- [x] الصفحة الرئيسية',
          '- [ ] صفحة القائمة'
        ],
        index: [
          '<!doctype html>',
          '<html lang="ar" dir="rtl">',
          '<head>',
          '  <meta charset="utf-8">',
          '  <title>مقهى الملقا</title>',
          '  <link rel="stylesheet" href="styles.css">',
          '</head>',
          '<body>',
          '  <h1>أهلًا بك في مقهى الملقا</h1>',
          '  <script src="app.js"></script>',
          '</body>',
          '</html>'
        ],
        appjs: [
          '// يفتح قائمة المشروبات عند الضغط',
          "const menu = document.querySelector('.menu');",
          "document.querySelector('.open').addEventListener('click', () => {",
          "  menu.classList.toggle('is-open');",
          '});',
          '',
          '// مواعيد العمل',
          "const hours = { friday: '4pm–1am', other: '7am–1am' };"
        ],
        styles: [
          '/* ألوان المقهى */',
          ':root {',
          '  --brand: #6f4e37;',
          '  --cream: #f6efe6;',
          '}',
          '',
          'body {',
          '  margin: 0;',
          '  font-family: system-ui, sans-serif;',
          '  background: var(--cream);',
          '}'
        ],
        pkg: [
          '{',
          '  "name": "cafe-site",',
          '  "version": "1.2.0",',
          '  "scripts": {',
          '    "dev": "vite",',
          '    "build": "vite build"',
          '  }',
          '}'
        ]
      },
      docs: {
        supplier: [
          'اتفاقية توريد',
          'يتفق الطرفان على توريد حبوب القهوة المحمّصة شهريًا، وفق الكميات والأسعار المبيّنة في الملحق.'
        ],
        plan: [
          'خطة الفريق للعام القادم',
          'نركّز في العام القادم على ثلاثة أهداف: إطلاق تطبيق الجوال، ومضاعفة عدد العملاء، والرد على الدعم أسرع.'
        ],
        reqs: [
          'متطلبات تطبيق الجوال',
          'يتيح التطبيق حجز طاولة، واختيار الوقت، والدفع مسبقًا، واستلام تذكير قبل الموعد بساعة.'
        ],
        draft: ['مسودة', 'نسخة أولى من رسالة الترحيب بالعملاء الجدد، قبل مراجعة الفريق.']
      },
      pdfs: {
        report: ['تقرير الربع الثالث', 'المبيعات والعملاء والتكاليف', 'المبيعات', 'العملاء الجدد'],
        invoice: ['فاتورة', 'استوديو الملقا للتصميم', 'تصميم الهوية', 'صفحات الموقع'],
        contract: ['عقد إيجار', 'مكتب في طريق الملك فهد، الرياض', 'الطرف الأول', 'الطرف الثاني'],
        resume: ['سارة العتيبي', 'مصممة منتجات', 'الخبرة', 'المهارات'],
        guide: ['دليل الهوية', 'مقهى الملقا', 'الألوان', 'الخطوط'],
        travel: ['خطة السفر', 'أبها والعلا في خمسة أيام', 'اليوم الأول', 'اليوم الثاني'],
        ticket: ['بطاقة صعود', 'الرياض ← جدة', 'المسافر', 'البوابة'],
        bill: ['فاتورة الكهرباء', 'شهر نوفمبر', 'الاستهلاك', 'المبلغ المستحق'],
        cert: ['شهادة تخرج', 'بكالوريوس التصميم الجرافيكي', 'كلية التصاميم', 'مع مرتبة الشرف']
      },
      total: 'الإجمالي',
      currency: 'ر.س',
      sheets: {
        sales: [
          'المبيعات حسب المنطقة',
          ['المنطقة', 'الربع الثاني', 'الربع الثالث'],
          ['الرياض', 'جدة', 'الدمام', 'أبها', 'المدينة']
        ],
        budget: [
          'ميزانية البيت',
          ['البند', 'شهريًا', 'سنويًا'],
          ['الإيجار', 'الكهرباء والماء', 'البقالة', 'المواصلات', 'الادخار']
        ],
        car: [
          'صيانة السيارة',
          ['الخدمة', 'الكيلومترات', 'التكلفة'],
          ['تغيير الزيت', 'الإطارات', 'الفرامل', 'فحص دوري']
        ],
        timeline: [
          'الجدول الزمني',
          ['المرحلة', 'الأسابيع', 'الإنجاز'],
          ['البحث', 'التصميم', 'التطوير', 'الاختبار', 'الإطلاق']
        ],
        trip: ['ميزانية رحلة الصيف', ['البند', 'المبلغ', 'لكل شخص'], ['الطيران', 'الفندق', 'السيارة', 'الأنشطة']]
      },
      sheetTab: 'الورقة الأولى',
      slides: {
        pitch: ['منصة حجوزات المقاهي', 'جولة التمويل الأولى'],
        kpi: ['مراجعة الأداء', 'الربع الثالث']
      },
      audio: {
        podcast: ['حلقة البودكاست', 'بودكاست رواد التصميم'],
        oud: ['مقطوعة عود', 'تسجيل منزلي']
      },
      fonts: { kufi: 'الكوفي', naskh: 'النسخ', display: 'خط العناوين' },
      fontSample: ['أبجد هوز', 'نص تجريبي لعرض شكل الخط في العناوين والفقرات.']
    },
    en: {
      app: 'Files',
      names: {
        disk: 'System Disk',
        cloud: 'Cloud Drive',
        backup: 'Backup',
        trash: 'Trash',
        apps: 'Applications',
        library: 'Library',
        users: 'Users',
        fonts: 'Fonts',
        home: 'sara',
        shared: 'Shared',
        desktop: 'Desktop',
        documents: 'Documents',
        downloads: 'Downloads',
        pictures: 'Pictures',
        music: 'Music',
        'a-files': 'Files',
        'a-browser': 'Browser',
        'a-mail': 'Mail',
        'a-messages': 'Messages',
        'a-music': 'Music',
        'a-photos': 'Photos',
        'a-calendar': 'Calendar',
        'a-notes': 'Notes',
        'a-settings': 'System Settings',
        kufi: 'Kufi.ttf',
        naskh: 'Naskh.ttf',
        shot: 'Screenshot - dashboard.png',
        logo: 'Logo idea.png',
        meeting: 'Meeting notes.txt',
        invoice: 'November invoice.pdf',
        work: 'Work',
        personal: 'Personal',
        projects: 'Projects',
        resume: 'Resume.pdf',
        notes: 'Notes.txt',
        budget: 'Home budget.xlsx',
        pitch: 'Investor pitch.key',
        reports: 'Reports',
        contracts: 'Contracts',
        plan: 'Team plan for next year.docx',
        q3: 'Q3 report.pdf',
        sales: 'Sales by region.xlsx',
        review: 'Performance review.key',
        lease: 'Office lease.pdf',
        supplier: 'Supplier agreement.docx',
        travel: 'Travel plan.pdf',
        recipes: 'Family recipes.txt',
        car: 'Car maintenance.xlsx',
        website: 'Website',
        mobile: 'Mobile app',
        brand: 'Café brand',
        src: 'src',
        assets: 'assets',
        readme: 'README.md',
        pkg: 'package.json',
        index: 'index.html',
        appjs: 'app.js',
        styles: 'styles.css',
        hero: 'hero.jpg',
        logosvg: 'logo.svg',
        designs: 'Designs',
        reqs: 'Requirements.docx',
        timeline: 'Timeline.xlsx',
        homescr: 'Home screen.png',
        onboard: 'Onboarding.png',
        appicon: 'App icon.png',
        palette: 'Color palette.png',
        guide: 'Brand guidelines.pdf',
        setup: 'Editor installer.dmg',
        trip: 'Trip photos.zip',
        ticket: 'Flight ticket.pdf',
        bill: 'Electricity bill.pdf',
        headfont: 'Heading font.ttf',
        podcast: 'Podcast episode.m4a',
        riyadh: 'Riyadh at night.jpg',
        desert: 'Desert trip.jpg',
        alula: 'AlUla.jpg',
        jeddah: 'Jeddah corniche.jpg',
        abha: 'Abha mountains.jpg',
        dinner: 'Family dinner.jpg',
        palms: 'Palm farm.jpg',
        oud: 'Oud piece.m4a',
        family: 'Shared with family',
        cert: 'Graduation certificate.pdf',
        archive: 'Document archive',
        shopping: 'Shopping list.txt',
        tripbudget: 'Summer trip budget.xlsx',
        oldinv: 'Old invoice.pdf',
        pastproj: 'Past projects',
        lastyear: 'Last year’s photos',
        fullbak: 'Full backup.dmg',
        oldsite: 'Old website.zip',
        sea2: 'Umluj beach.jpg',
        dunes: 'Empty Quarter dunes.jpg',
        draft: 'Old draft.docx',
        dupshot: 'Duplicate screenshot.png'
      },
      recents: 'Recents',
      sections: ['Favourites', 'Cloud', 'Locations', 'Tags'],
      tags: ['Important', 'Work', 'Personal', 'Clients', 'Ideas'],
      sidebar: 'Sidebar',
      eject: 'Eject {name}',
      cloudUse: '{a} of {b} used',
      plan: [
        'Get more storage',
        'Cloud storage',
        'You use {a} of {b} now. Pick more room for your files and photos.',
        '{p} a month',
        'Upgrade',
        'Cancel'
      ],
      views: ['Icons', 'List', 'Columns', 'Gallery'],
      viewAs: ['as Icons', 'as List', 'as Columns', 'as Gallery'],
      viewLabel: 'View',
      bar: ['Back', 'Forward', 'Group and sort', 'Share', 'Tags', 'More', 'Search', 'Clear search', 'Place'],
      cols: ['Name', 'Date Modified', 'Size', 'Kind'],
      show: ['Show the contents of {name}', 'Hide the contents of {name}'],
      kinds: {
        folder: 'Folder',
        app: 'Application',
        volume: 'Volume',
        png: 'PNG image',
        jpg: 'JPEG image',
        svg: 'SVG image',
        pdf: 'PDF document',
        xlsx: 'Spreadsheet',
        docx: 'Text document',
        key: 'Presentation',
        txt: 'Plain text',
        md: 'Markdown text',
        js: 'JavaScript file',
        css: 'CSS style sheet',
        html: 'HTML page',
        json: 'JSON file',
        zip: 'ZIP archive',
        dmg: 'Disk image',
        ttf: 'TrueType font',
        m4a: 'Audio file',
        other: 'Document'
      },
      cats: {
        folder: 'Folders',
        app: 'Applications',
        image: 'Images',
        pdf: 'PDF documents',
        doc: 'Text documents',
        sheet: 'Spreadsheets',
        slides: 'Presentations',
        text: 'Text',
        code: 'Code',
        audio: 'Audio',
        font: 'Fonts',
        archive: 'Archives',
        disk: 'Disk images',
        other: 'Other'
      },
      groupBy: ['Group by', 'None', 'Kind', 'Date Modified', 'Size', 'Tags'],
      sortBy: ['Sort by', 'Name', 'Kind', 'Date Modified', 'Size'],
      dateGroups: ['Today', 'Yesterday', 'Previous {n} days', 'Previous {n} days', 'Earlier'],
      sizeGroups: ['Larger than {a}', '{a} to {b}', 'Smaller than {a}', 'Folders'],
      noTags: 'No tags',
      units: ['bytes', 'KB', 'MB', 'GB', 'TB'],
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      when: ['Today at {t}', 'Yesterday at {t}', '{d} {m} {y} at {t}'],
      ampm: ['AM', 'PM'],
      items: ['No items', '1 item', '2 items', '{n} items', '{n} items', '{n} items'],
      itemsOf: ['no items', '1 item', '2 items', '{n} items', '{n} items', '{n} items'],
      status: ['{n} of {m} selected', '{s} available', ', '],
      quote: ['“', '”'],
      untitled: 'untitled folder',
      untitledN: 'untitled folder {n}',
      copy: ' copy',
      archive: 'Archive',
      search: 'Search',
      searching: 'Searching {q}',
      scope: ['Search:', 'This Mac'],
      empty: [
        'This folder is empty',
        'The Trash is empty',
        'No results for {q}',
        'No files with this tag',
        'Drag files here or make a new folder.'
      ],
      trashBar: ['Items here are erased for good when the Trash is emptied.', 'Empty'],
      menus: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'],
      file: [
        'New Window',
        'New Folder',
        'Open',
        'Quick Look',
        'Close Window',
        'Get Info',
        'Rename',
        'Compress {what}',
        'Duplicate',
        'Move to Trash',
        'Empty Trash…',
        'Compress'
      ],
      edit: ['Undo {a}', 'Undo', 'Cut', 'Copy', 'Paste', 'Paste {what}', 'Select All'],
      view: ['Use Groups', 'Show Path Bar', 'Show Status Bar', 'Show Sidebar'],
      go: ['Back', 'Forward', 'Enclosing Folder', 'Home', 'Go to Folder…'],
      win: ['Minimize', 'Zoom', 'Bring All to Front'],
      help: ['Files Help', 'Keyboard Shortcuts'],
      // Tabs (the desktop app shell, add-ons batch 7, part B2): new, close, previous, next, the tab bar's name.
      tabs: ['New Tab', 'Close Tab', 'Show Previous Tab', 'Show Next Tab', 'Folder tabs'],
      undoNames: {
        trash: 'Move to Trash',
        move: 'Move',
        rename: 'Rename',
        new: 'New Item',
        tag: 'Tags',
        eject: 'Eject'
      },
      cm: [
        'Open',
        'Quick Look {what}',
        'Show in Enclosing Folder',
        'Rename',
        'Duplicate',
        'Compress {what}',
        'Get Info',
        'Copy {what}',
        'Move to Trash',
        'Put Back',
        'Delete Immediately…',
        'New Folder',
        'Paste {what}',
        'Empty Trash…',
        'Tags',
        'Menu for {what}'
      ],
      share: ['Share {what}', 'Mail', 'Messages', 'Nearby Share', 'Copy Link', 'Select a file first to share it.'],
      tagsPop: ['Tags for {what}', 'Select a file first to tag it.'],
      more: ['More actions', 'Share…', 'Tags…', 'Group and Sort…'],
      rename: 'New name',
      errs: {
        empty: 'Type a name.',
        dot: 'Names that begin with a dot are reserved for the system.',
        char: 'A name can’t contain “:” or “/”.',
        taken: 'The name {name} is already taken in this folder. Please choose a different name.'
      },
      notes: {
        trashed: 'Moved {what} to the Trash.',
        moved: 'Moved {what} to {to}.',
        restored: 'Put {what} back from the Trash.',
        undone: 'Undid {a}.',
        nothing: 'There’s nothing to undo.',
        copied: 'Copied {what}. Open a folder and press ⌘V to paste.',
        cut: 'Ready to move {what}. Open a folder and press ⌘V.',
        pasted: 'Pasted {what}.',
        zipping: 'Compressing {what}…',
        zipped: 'Created {name}.',
        emptied: 'Emptied the Trash and freed {size}.',
        deleted: 'Deleted {what} for good.',
        shared: 'Shared {what} via {via}.',
        link: 'Copied a link to {what}.',
        locked: '{name} is locked, so it can’t be renamed or moved to the Trash.',
        opening: 'Opening {name}…',
        ejected: 'You can safely disconnect {name} now.',
        plan: 'Your cloud storage is now {size}.',
        badName: 'The name stayed as it was: {err}'
      },
      undoKey: 'Undo',
      closeKey: 'Close',
      info: [
        '{name} Info',
        'General',
        'Tags',
        'Comments',
        'Preview',
        'Kind',
        'Size',
        'Where',
        'Created',
        'Modified',
        'Locked',
        'Add a comment',
        '{s} ({b} bytes)',
        '{s}, {items}'
      ],
      ql: [
        'Close Quick Look',
        'Previous',
        'Next',
        'Open',
        '{i} of {n}',
        'Application, {s}',
        'Archive with {items}',
        'Folder with {items}',
        'Page {i} of {n}',
        'Slide {i} of {n}',
        'Play',
        'Pause',
        'Version {v}',
        'Disk image, {s}',
        'Volume, {s} available',
        'Preview of {name}'
      ],
      alert: [
        'Are you sure you want to permanently erase the items in the Trash?',
        'You can’t undo this action.',
        'Cancel',
        'Empty Trash',
        'Are you sure you want to delete {what} immediately?',
        'Delete'
      ],
      goto: ['Go to Folder', 'Path', 'For example: ~/Documents/Work', 'The folder {p} can’t be found.', 'Cancel', 'Go'],
      helpBox: [
        'Files Help',
        'Drag files onto a folder in the sidebar to move them, and right-click any item for its menu of actions.',
        'Done'
      ],
      keys: [
        ['⇧⌘N', 'New folder'],
        ['↩', 'Rename the selected item'],
        ['␣', 'Quick Look, and the arrows go from file to file'],
        ['⌘I', 'Get Info'],
        ['⌘⌫', 'Move to Trash'],
        ['⌘Z', 'Undo'],
        ['⌘C ⌘X ⌘V', 'Copy, cut and paste files'],
        ['⌘1 – ⌘4', 'The four views'],
        ['⌘[ ⌘]', 'Back and forward'],
        ['⌘F', 'Search'],
        ['⇧⌘G', 'Go to a folder']
      ],
      texts: {
        notes: [
          '- Review the investor pitch before Wednesday',
          '- Send the invoice to the café client',
          '- Book the car service',
          '- Buy a birthday gift for Layan',
          '',
          'Ideas:',
          'A small app to book café tables in Riyadh.'
        ],
        meeting: [
          'Team meeting — Sunday',
          'Present: Sara, Fahad, Noura and Abdullah',
          '',
          'Decided:',
          '- Launch the new website in mid-December',
          '- Noura prepares the product photos',
          '- Fahad reviews the copy with the client',
          '- Next meeting on Thursday morning'
        ],
        recipes: [
          'Chicken kabsa',
          'Ingredients: chicken, basmati rice, onion, tomato, kabsa spices, dried lime.',
          '',
          'Method:',
          'Brown the onion, then add the chicken and the spices,',
          'then water until the chicken is cooked, then the rice on a low heat.',
          '',
          'Grandma’s matazeez on the next page.'
        ],
        shopping: [
          'Shopping list',
          '☐ Milk and bread',
          '☐ Sukkari dates',
          '☑ Arabic coffee',
          '☐ Basmati rice',
          '☐ Salad vegetables',
          '☑ Tissues'
        ],
        readme: [
          '# Café website',
          '',
          'A simple site for a café in Al Malqa: the drinks menu, opening hours and the map.',
          '',
          '## Running it',
          'npm install',
          'npm run dev',
          '',
          '## To do',
          '- [x] Home page',
          '- [ ] Menu page'
        ],
        index: [
          '<!doctype html>',
          '<html lang="en" dir="ltr">',
          '<head>',
          '  <meta charset="utf-8">',
          '  <title>Al Malqa Café</title>',
          '  <link rel="stylesheet" href="styles.css">',
          '</head>',
          '<body>',
          '  <h1>Welcome to Al Malqa Café</h1>',
          '  <script src="app.js"></script>',
          '</body>',
          '</html>'
        ],
        appjs: [
          '// Opens the drinks menu on click',
          "const menu = document.querySelector('.menu');",
          "document.querySelector('.open').addEventListener('click', () => {",
          "  menu.classList.toggle('is-open');",
          '});',
          '',
          '// Opening hours',
          "const hours = { friday: '4pm–1am', other: '7am–1am' };"
        ],
        styles: [
          '/* The café colors */',
          ':root {',
          '  --brand: #6f4e37;',
          '  --cream: #f6efe6;',
          '}',
          '',
          'body {',
          '  margin: 0;',
          '  font-family: system-ui, sans-serif;',
          '  background: var(--cream);',
          '}'
        ],
        pkg: [
          '{',
          '  "name": "cafe-site",',
          '  "version": "1.2.0",',
          '  "scripts": {',
          '    "dev": "vite",',
          '    "build": "vite build"',
          '  }',
          '}'
        ]
      },
      docs: {
        supplier: [
          'Supply agreement',
          'The parties agree on a monthly supply of roasted coffee beans, in the quantities and at the prices set out in the annex.'
        ],
        plan: [
          'Team plan for next year',
          'Next year we focus on three goals: launching the mobile app, doubling the number of clients, and answering support faster.'
        ],
        reqs: [
          'Mobile app requirements',
          'The app lets people book a table, pick a time, pay in advance, and get a reminder an hour before.'
        ],
        draft: ['Draft', 'A first version of the welcome letter for new clients, before the team’s review.']
      },
      pdfs: {
        report: ['Q3 report', 'Sales, clients and costs', 'Sales', 'New clients'],
        invoice: ['Invoice', 'Al Malqa Design Studio', 'Brand design', 'Website pages'],
        contract: ['Lease agreement', 'An office on King Fahd Road, Riyadh', 'First party', 'Second party'],
        resume: ['Sara Alotaibi', 'Product designer', 'Experience', 'Skills'],
        guide: ['Brand guidelines', 'Al Malqa Café', 'Colors', 'Type'],
        travel: ['Travel plan', 'Abha and AlUla in five days', 'Day one', 'Day two'],
        ticket: ['Boarding pass', 'Riyadh → Jeddah', 'Passenger', 'Gate'],
        bill: ['Electricity bill', 'November', 'Usage', 'Amount due'],
        cert: ['Graduation certificate', 'Bachelor of Graphic Design', 'College of Design', 'With honours']
      },
      total: 'Total',
      currency: 'SAR',
      sheets: {
        sales: ['Sales by region', ['Region', 'Q2', 'Q3'], ['Riyadh', 'Jeddah', 'Dammam', 'Abha', 'Madinah']],
        budget: [
          'Home budget',
          ['Item', 'Monthly', 'Yearly'],
          ['Rent', 'Power and water', 'Groceries', 'Transport', 'Savings']
        ],
        car: ['Car maintenance', ['Service', 'Kilometres', 'Cost'], ['Oil change', 'Tyres', 'Brakes', 'Check-up']],
        timeline: ['Timeline', ['Phase', 'Weeks', 'Done'], ['Research', 'Design', 'Build', 'Testing', 'Launch']],
        trip: ['Summer trip budget', ['Item', 'Amount', 'Per person'], ['Flights', 'Hotel', 'Car', 'Activities']]
      },
      sheetTab: 'Sheet 1',
      slides: {
        pitch: ['Café booking platform', 'Seed round'],
        kpi: ['Performance review', 'Third quarter']
      },
      audio: {
        podcast: ['Podcast episode', 'Design founders podcast'],
        oud: ['Oud piece', 'Home recording']
      },
      fonts: { kufi: 'Kufi', naskh: 'Naskh', display: 'Heading font' },
      fontSample: ['Aa Bb Cc', 'Sample text to show the typeface in titles and paragraphs.']
    }
  };

  /* ---------------------------------------------------------------- styles */

  var SHADOW = 'color-mix(in srgb, var(--color-neutral-950) 45%, transparent)';
  var GLASS =
    'background: color-mix(in srgb, var(--color-background) 86%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); box-shadow: 0 16px 40px -10px ' +
    SHADOW +
    ';';
  var LINE = '1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent)';
  var PAPER = 'var(--color-neutral-50)';
  var INK = 'var(--color-neutral-900)';

  var CSS = [
    // The kit's window animates each time it is drawn; here only when it opens (the scene redraws on every change).
    '.fm-desk .dv-window { animation: none; }',
    '.fm-desk .dv-window.fm-opening { animation: dv-open 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.fm-desk { user-select: none; -webkit-user-select: none; }',
    '.fm-desk input, .fm-desk textarea { user-select: text; -webkit-user-select: text; }',
    '.fm-desk :focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 1px; }',
    '.fm-g { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.15em; block-size: 1.15em; }',
    '.fm-g svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .fm-g[data-mirror="true"] svg { transform: scaleX(-1); }',
    '.fm-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',

    // --- toolbar (in the title bar)
    '.fm-bar { display: flex; align-items: center; gap: 6px; min-inline-size: 0; }',
    '.fm-nav { display: flex; gap: 2px; flex: none; }',
    '.fm-tb { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 28px; padding: 0; border: 0; border-radius: 7px; background: none; color: var(--color-on-surface); cursor: default; transition: background-color 0.15s, opacity 0.15s; }',
    '.fm-tb:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.fm-tb:disabled { opacity: 0.3; }',
    '.fm-tb[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.fm-tb .fm-g { inline-size: 17px; block-size: 17px; }',
    '.fm-title { flex: 0 1 auto; min-inline-size: 0; margin: 0 4px; font-family: var(--font-heading); font-size: 13.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.fm-gap { flex: 1; min-inline-size: 4px; }',
    '.fm-views { display: flex; flex: none; gap: 1px; padding: 2px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fm-views > .fm-tb { inline-size: 30px; block-size: 24px; opacity: 0.75; }',
    '.fm-views > .fm-tb[aria-pressed="true"] { opacity: 1; background: var(--color-background); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 20%, transparent); }',
    '.fm-views > .fm-tb .fm-g { inline-size: 16px; block-size: 16px; }',
    '.fm-anchor { position: relative; flex: none; }',
    '.fm-search { display: flex; align-items: center; gap: 6px; flex: 0 1 200px; min-inline-size: 120px; block-size: 28px; padding-inline: 8px 4px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-muted-text); transition: box-shadow 0.15s, background-color 0.15s; }',
    '.fm-search:focus-within { background: var(--color-background); box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.fm-search > .fm-g { inline-size: 15px; block-size: 15px; }',
    '.fm-search input { flex: 1; min-inline-size: 0; block-size: 100%; padding: 0; border: 0; outline: none; background: none; font-size: 13px; color: var(--color-on-surface); }',
    '.fm-search input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '.fm-x { display: inline-grid; place-items: center; flex: none; inline-size: 20px; block-size: 20px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); color: var(--color-on-surface); cursor: default; }',
    '.fm-x .fm-g { inline-size: 12px; block-size: 12px; }',
    '.fm-place { display: none; flex: 1; min-inline-size: 0; }',
    '.fm-place select { inline-size: 100%; min-inline-size: 0; block-size: 30px; padding-inline: 8px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); border-radius: 8px; background: var(--color-background); font-size: 13px; font-weight: 600; }',
    '.fm-anchor--more, .fm-findkey { display: none; }',

    // --- popovers and menus
    '.fm-pop, .fm-ctx { min-inline-size: 210px; max-inline-size: 300px; padding: 5px; border-radius: 11px; font-size: 13px; ' +
      GLASS +
      ' }',
    '.fm-pop { position: absolute; z-index: 40; inset-block-start: calc(100% + 6px); inset-inline-end: 0; max-block-size: calc(var(--sc-view) - 120px); overflow-y: auto; animation: fm-drop 0.16s ease-out; transform-origin: 90% 0; }',
    '.fm-ctx { position: absolute; z-index: 67; animation: fm-fade 0.12s ease-out; }',
    '.fm-mhead { padding: 4px 10px 3px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.fm-mi { display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 24px; padding: 2px 10px 2px 6px; border: 0; border-radius: 6px; background: none; text-align: start; white-space: nowrap; color: inherit; cursor: default; }',
    '.fm-mi:hover:not(:disabled), .fm-mi:focus-visible { outline: none; background: var(--color-primary); color: var(--color-on-primary); }',
    '.fm-mi:disabled { opacity: 0.4; }',
    '.fm-mi > .fm-mlabel { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }',
    '.fm-mi > .fm-g { inline-size: 15px; block-size: 15px; opacity: 0.85; }',
    '.fm-mi > .fm-check { inline-size: 14px; flex: none; text-align: center; }',
    '.fm-mi kbd { margin-inline-start: 18px; font: inherit; opacity: 0.6; }',
    '.fm-pop hr, .fm-ctx hr { margin: 4px 8px; border: 0; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.fm-mnote { margin: 0; padding: 6px 10px; font-size: 12px; color: var(--color-muted-text); white-space: normal; }',
    '.fm-tagrow { display: flex; flex-wrap: wrap; gap: 7px; padding: 5px 10px 6px; }',
    '.fm-tagdot { display: grid; place-items: center; inline-size: 18px; block-size: 18px; padding: 0; border: 0; border-radius: 50%; color: var(--color-neutral-50); cursor: default; transition: transform 0.15s; }',
    '.fm-tagdot:hover { transform: scale(1.15); }',
    '.fm-tagdot .fm-g { inline-size: 11px; block-size: 11px; opacity: 0; }',
    '.fm-tagdot[aria-checked="true"] .fm-g, .fm-tagdot[aria-checked="mixed"] .fm-g { opacity: 1; }',
    '.fm-tagdot[aria-checked="mixed"] { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.fm-dot { display: inline-block; flex: none; inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-neutral-500); }',
    '[data-tag="0"] { background: var(--color-danger); }',
    '[data-tag="1"] { background: var(--color-warning); }',
    '[data-tag="2"] { background: var(--color-success); }',
    '[data-tag="3"] { background: var(--color-info); }',
    '[data-tag="4"] { background: var(--color-secondary); }',

    // --- sidebar
    '.fm-side.dv-sidebar { display: flex; flex-direction: column; gap: 10px; inline-size: 196px; padding: 10px 8px 14px; }',
    '.fm-sec { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; }',
    '.fm-sec-head { display: flex; align-items: center; gap: 4px; padding: 2px 8px; border: 0; border-radius: 5px; background: none; font-size: 11px; font-weight: 700; color: var(--color-muted-text); text-align: start; cursor: default; }',
    '.fm-sec-head > span:first-child { flex: 1; }',
    '.fm-sec-head .fm-g { inline-size: 11px; block-size: 11px; opacity: 0; transition: opacity 0.15s, transform 0.15s; transform: rotate(90deg); }',
    '.fm-sec-head[aria-expanded="false"] .fm-g { transform: none; }',
    '.scene[dir="rtl"] .fm-sec-head[aria-expanded="true"] .fm-g { transform: rotate(-90deg); }',
    '.fm-sec-head:hover .fm-g, .fm-sec-head:focus-visible .fm-g, .fm-sec-head[aria-expanded="false"] .fm-g { opacity: 1; }',
    '.fm-sec-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; margin: 0; padding: 0; list-style: none; }',
    '.fm-sec-list > li { display: flex; align-items: center; min-inline-size: 0; }',
    '.fm-si { display: flex; align-items: center; gap: 8px; flex: 1; min-inline-size: 0; min-block-size: 28px; padding: 3px 8px; border: 0; border-radius: 7px; background: none; text-align: start; font-size: 13px; color: inherit; cursor: default; transition: background-color 0.15s, box-shadow 0.15s; }',
    '.fm-si > .fm-g { inline-size: 17px; block-size: 17px; color: var(--color-primary); }',
    '.fm-si > .fm-dot { margin-inline: 3px; }',
    '.fm-si > .fm-slabel { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.fm-si:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fm-si[aria-current="true"] { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); font-weight: 600; }',
    '.is-drop.fm-si, .is-drop > .fm-tile-ic, tr.is-drop > td, .is-drop.fm-crow, .is-drop.fm-seg { background: color-mix(in srgb, var(--color-primary) 22%, transparent) !important; box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.fm-eject { display: inline-grid; place-items: center; flex: none; inline-size: 22px; block-size: 22px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-muted-text); cursor: default; }',
    '.fm-eject:hover { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.fm-eject .fm-g { inline-size: 13px; block-size: 13px; }',
    '.fm-cloudbar { display: grid; gap: 4px; margin: 4px 10px 0; font-size: 11px; color: var(--color-muted-text); }',
    '.fm-meter { display: block; block-size: 5px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.fm-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.fm-cloudbar > .hw-btn, .fm-cloudbar > button { justify-self: start; margin-block-start: 4px; font-size: 12px; }',
    '.fm-plans { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }',
    '.fm-plan { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; min-block-size: 38px; padding: 6px 12px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); border-radius: 10px; background: none; text-align: start; cursor: default; transition: background-color 0.15s, border-color 0.15s; }',
    '.fm-plan > span { font-size: 12px; color: var(--color-muted-text); }',
    '.fm-plan[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, transparent); box-shadow: inset 0 0 0 1px var(--color-primary); }',

    // --- the main area
    '.fm-main.dv-win-main { display: flex; flex-direction: column; overflow: hidden; }',
    '.fm-pane { position: relative; flex: 1; min-block-size: 0; overflow: auto; outline: none; overscroll-behavior: contain; }',
    '.fm-pane:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; }',
    '.fm-narrow { display: none; }',
    '.fm-scope, .fm-trashbar, .fm-nsearch { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px 12px; border-block-end: ' +
      LINE +
      '; font-size: 12px; }',
    '.fm-scope > span:first-child { color: var(--color-muted-text); }',
    '.fm-scope > .fm-count { margin-inline-start: auto; color: var(--color-muted-text); }',
    '.fm-chip { min-block-size: 22px; padding: 1px 10px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); font-size: 12px; cursor: default; overflow-wrap: anywhere; transition: background-color 0.15s; }',
    '.fm-chip[aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.fm-trashbar > span { flex: 1; min-inline-size: 0; color: var(--color-muted-text); }',
    '.fm-btn { min-block-size: 26px; padding: 2px 12px; border: 0; border-radius: 7px; background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); font-size: 12.5px; font-weight: 600; cursor: default; }',
    '.fm-btn:disabled { opacity: 0.45; }',
    '.fm-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.fm-nsearch .fm-search { flex: 1 1 auto; min-inline-size: 0; }',
    '.fm-empty { display: grid; place-items: center; align-content: center; gap: 4px; min-block-size: 100%; padding: 24px 16px; text-align: center; color: var(--color-muted-text); }',
    '.fm-empty strong { font-size: 14px; color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.fm-empty .fm-g { inline-size: 34px; block-size: 34px; opacity: 0.5; margin-block-end: 4px; }',
    '.fm-band { position: absolute; z-index: 5; border: 1px solid color-mix(in srgb, var(--color-primary) 75%, transparent); border-radius: 3px; background: color-mix(in srgb, var(--color-primary) 16%, transparent); pointer-events: none; }',
    '.is-cut { opacity: 0.5; }',
    '@keyframes fm-in { from { opacity: 0; transform: translateY(6px); } }',
    '@keyframes fm-fade { from { opacity: 0; } }',
    '@keyframes fm-drop { from { opacity: 0; transform: translateY(-4px) scale(0.97); } }',
    '@keyframes fm-pop { from { opacity: 0; transform: scale(0.94); } }',
    '@keyframes fm-slide { from { opacity: 0; transform: translateX(-12px); } }',
    '@keyframes fm-slide-rtl { from { opacity: 0; transform: translateX(12px); } }',
    '@keyframes fm-fill { from { inline-size: 6%; } to { inline-size: 100%; } }',
    '@keyframes fm-bars { 0%, 100% { transform: scaleY(0.45); } 50% { transform: scaleY(1); } }',
    '.fm-in { animation: fm-in 0.3s ease-out both; }',

    // --- icons view
    '.fm-icons { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 4px; min-block-size: 100%; padding: 10px 12px 18px; }',
    '.fm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 6px 4px; }',
    '.fm-ghead { padding: 8px 4px 3px; border-block-end: ' + LINE + '; font-size: 12px; font-weight: 700; }',
    '.fm-tile { position: relative; display: grid; justify-items: center; align-content: start; gap: 3px; min-inline-size: 0; padding: 4px 2px 6px; border-radius: 8px; outline: none; cursor: default; }',
    '.fm-tile-ic { display: grid; place-items: center; inline-size: 66px; block-size: 64px; border-radius: 9px; transition: background-color 0.15s, transform 0.18s cubic-bezier(0.3, 0.7, 0.4, 1.4); }',
    '.fm-tile:hover .fm-tile-ic { transform: translateY(-2px); }',
    '.fm-tile-ic > .fm-ic { font-size: 52px; }',
    '.fm-tile[aria-selected="true"] .fm-tile-ic { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); }',
    '.fm-tile:focus-visible .fm-tile-ic { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.fm-tile > .fm-name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; max-inline-size: 100%; overflow: hidden; padding: 0 5px; border-radius: 4px; font-size: 12px; line-height: 1.35; text-align: center; overflow-wrap: anywhere; }',
    '.fm-tile[aria-selected="true"] > .fm-name { background: var(--color-primary); color: var(--color-on-primary); }',
    '.fm-tdots { display: flex; gap: 2px; justify-content: center; min-block-size: 0; }',
    '.fm-tdots > .fm-dot { inline-size: 7px; block-size: 7px; box-shadow: 0 0 0 1px var(--color-background); }',
    '.fm-tile > .fm-tdots { margin-block-start: -1px; }',

    // --- list view
    '.fm-table { inline-size: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 12.5px; }',
    '.fm-table thead th { position: sticky; z-index: 2; inset-block-start: 0; padding: 0; background: var(--color-background); border-block-end: ' +
      LINE +
      '; font-weight: 400; text-align: start; }',
    '.fm-table th[data-col="date"] { inline-size: 31%; }',
    '.fm-table th[data-col="size"] { inline-size: 84px; }',
    '.fm-table th[data-col="kind"] { inline-size: 21%; }',
    '.fm-sort { display: flex; align-items: center; gap: 4px; inline-size: 100%; block-size: 26px; padding-inline: 10px 6px; border: 0; border-inline-start: ' +
      LINE +
      '; background: none; font-size: 12px; color: var(--color-muted-text); text-align: start; white-space: nowrap; overflow: hidden; cursor: default; }',
    '.fm-table thead th:first-child .fm-sort { border-inline-start: 0; padding-inline-start: 28px; }',
    '.fm-sort > span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }',
    'th[aria-sort] > .fm-sort { color: var(--color-on-surface); font-weight: 600; }',
    '.fm-sort .fm-g { inline-size: 12px; block-size: 12px; }',
    '.fm-row { outline: none; cursor: default; }',
    '.fm-row > td { block-size: 26px; padding: 0 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-muted-text); }',
    '.fm-row > td.is-renaming { overflow: visible; }',
    '.fm-row > td:first-child { padding-inline-start: 6px; color: var(--color-on-surface); border-start-start-radius: 6px; border-end-start-radius: 6px; }',
    '.fm-row > td:last-child { border-start-end-radius: 6px; border-end-end-radius: 6px; }',
    '.fm-table tbody > tr.fm-row:nth-child(even) > td { background: color-mix(in srgb, var(--color-on-surface) 3.5%, transparent); }',
    '.fm-table tbody > tr.fm-row[aria-selected="true"] > td { background: var(--color-primary); color: var(--color-on-primary); }',
    '.fm-row:focus-visible > td { box-shadow: inset 0 2px 0 var(--color-focus-ring), inset 0 -2px 0 var(--color-focus-ring); }',
    '.fm-cell { display: flex; align-items: center; gap: 5px; min-inline-size: 0; }',
    '.fm-cell > .fm-ic { font-size: 17px; }',
    '.fm-cell > .fm-name { flex: 0 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.fm-cell > .fm-tdots { flex: none; }',
    '.fm-tri { display: inline-grid; place-items: center; flex: none; inline-size: 16px; block-size: 16px; padding: 0; border: 0; background: none; color: inherit; opacity: 0.6; cursor: default; }',
    '.fm-tri .fm-g { inline-size: 10px; block-size: 10px; transition: transform 0.15s ease-out; }',
    '.fm-tri[aria-expanded="true"] .fm-g { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .fm-tri[aria-expanded="true"] .fm-g { transform: rotate(-90deg); }',
    '.fm-trigap { flex: none; inline-size: 16px; }',
    '.fm-grow > th { padding: 10px 10px 3px; font-size: 12px; font-weight: 700; text-align: start; }',
    '.fm-narrow .fm-table [data-col="date"], .fm-narrow .fm-table [data-col="kind"] { display: none; }',
    '.fm-narrow .fm-table th[data-col="size"] { inline-size: 76px; }',

    // --- columns view
    '.fm-cols { display: flex; block-size: 100%; overflow-x: auto; overflow-y: hidden; }',
    '.fm-col { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 1px; flex: none; inline-size: 210px; block-size: 100%; overflow-y: auto; padding: 4px; border-inline-end: ' +
      LINE +
      '; }',
    '.fm-col.fm-new { animation: fm-slide 0.22s ease-out; }',
    '.scene[dir="rtl"] .fm-col.fm-new { animation-name: fm-slide-rtl; }',
    '.fm-crow { display: flex; align-items: center; gap: 6px; min-block-size: 24px; padding: 2px 6px; border-radius: 6px; font-size: 12.5px; outline: none; cursor: default; }',
    '.fm-crow > .fm-ic { font-size: 17px; }',
    '.fm-crow > .fm-name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.fm-crow > .fm-chev { inline-size: 11px; block-size: 11px; opacity: 0.55; }',
    '.fm-crow[aria-selected="true"] { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.fm-crow.is-active[aria-selected="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.fm-crow:focus-visible { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.fm-colprev { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; justify-items: center; gap: 10px; flex: none; inline-size: 270px; block-size: 100%; overflow-y: auto; padding: 16px 14px; animation: fm-fade 0.2s ease-out; }',
    '.fm-colprev > .fm-stage { inline-size: 100%; block-size: 150px; }',

    // --- gallery view
    '.fm-gal { display: grid; grid-template-rows: minmax(0, 1fr) auto; block-size: 100%; }',
    '.fm-gal-top { display: grid; grid-template-columns: minmax(0, 1fr) 220px; min-block-size: 0; }',
    '.fm-gal-top > .fm-stage { padding: 14px; }',
    '.fm-gal-info { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 6px; min-block-size: 0; overflow-y: auto; padding: 14px 12px; border-inline-start: ' +
      LINE +
      '; font-size: 12px; }',
    '.fm-strip { display: flex; gap: 6px; padding: 8px 12px; overflow-x: auto; overflow-y: hidden; border-block-start: ' +
      LINE +
      '; }',
    '.fm-thumb { display: grid; place-items: center; flex: none; inline-size: 54px; block-size: 50px; border-radius: 8px; outline: none; cursor: default; transition: background-color 0.15s, box-shadow 0.15s; }',
    '.fm-thumb > .fm-ic { font-size: 40px; }',
    '.fm-thumb:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.fm-thumb[aria-selected="true"] { background: color-mix(in srgb, var(--color-primary) 14%, transparent); box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.fm-thumb:focus-visible { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',

    // --- facts (gallery info, column preview, get info)
    '.fm-facts { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 3px 10px; margin: 0; inline-size: 100%; font-size: 12px; }',
    '.fm-facts dt { color: var(--color-muted-text); text-align: end; }',
    '.fm-facts dd { margin: 0; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.fm-pvname { margin: 0; inline-size: 100%; font-size: 13px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }',
    '.fm-pvsub { margin: -6px 0 2px; inline-size: 100%; font-size: 12px; color: var(--color-muted-text); text-align: center; }',
    '.fm-gal-info .fm-pvname, .fm-gal-info .fm-pvsub { text-align: start; }',
    '.fm-gal-info .fm-btn, .fm-colprev .fm-btn { justify-self: start; }',
    '.fm-colprev .fm-btn { justify-self: center; }',

    // --- path bar, status bar
    '.fm-pathbar { flex: none; display: flex; align-items: center; gap: 1px; min-inline-size: 0; block-size: 25px; padding-inline: 8px; border-block-start: ' +
      LINE +
      '; overflow: hidden; font-size: 11.5px; }',
    '.fm-seg { display: inline-flex; align-items: center; gap: 4px; flex: 0 1 auto; min-inline-size: 0; padding: 1px 5px; border: 0; border-radius: 5px; background: none; color: var(--color-muted-text); white-space: nowrap; cursor: default; }',
    '.fm-seg:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.fm-seg > .fm-ic { font-size: 14px; }',
    '.fm-seg > bdi { overflow: hidden; text-overflow: ellipsis; }',
    '.fm-seg:last-child { color: var(--color-on-surface); font-weight: 600; }',
    '.fm-pathbar > .fm-g { inline-size: 10px; block-size: 10px; opacity: 0.45; }',
    '.fm-status { flex: none; display: flex; align-items: center; justify-content: center; block-size: 25px; padding-inline: 10px; border-block-start: ' +
      LINE +
      '; overflow: hidden; font-size: 11.5px; color: var(--color-muted-text); white-space: nowrap; text-overflow: ellipsis; }',
    '.fm-status > span { overflow: hidden; text-overflow: ellipsis; }',

    // --- rename in place
    '.fm-rnwrap { position: relative; display: block; inline-size: 100%; min-inline-size: 0; }',
    '.fm-cell > .fm-rnwrap { flex: 1; }',
    '.fm-crow > .fm-rnwrap { flex: 1; }',
    '.fm-rn { inline-size: 100%; min-inline-size: 0; margin: 0; padding: 1px 4px; border: 0; border-radius: 4px; outline: none; background: var(--color-background); color: var(--color-on-surface) !important; box-shadow: 0 0 0 2px var(--color-focus-ring); font-size: 12px; text-align: center; }',
    '.fm-cell .fm-rn, .fm-crow .fm-rn, .fm-gal-info .fm-rn { text-align: start; }',
    '.fm-rn[aria-invalid="true"] { box-shadow: 0 0 0 2px var(--color-danger); }',
    '.fm-rnerr { position: absolute; z-index: 20; inset-block-start: calc(100% + 6px); inset-inline-start: 0; inline-size: max-content; max-inline-size: 220px; padding: 6px 9px; border-radius: 8px; background: var(--color-danger); color: var(--color-neutral-50); font-size: 11.5px; line-height: 1.4; white-space: normal; text-align: start; box-shadow: 0 8px 20px -6px ' +
      SHADOW +
      '; animation: fm-drop 0.16s ease-out; }',
    '.fm-tile .fm-rnerr { inset-inline: -20px; margin-inline: auto; }',

    // --- file icons, drawn
    '.fm-ic { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 1em; block-size: 1em; line-height: 1; }',
    '.fm-folder { position: relative; display: block; inline-size: 1em; block-size: 0.78em; margin-block-start: 0.08em; }',
    '.fm-folder::before { content: ""; position: absolute; inset-block-start: 0; inset-inline-start: 0.03em; inline-size: 0.42em; block-size: 0.2em; border-radius: 0.07em 0.07em 0 0; background: color-mix(in srgb, var(--color-primary-400) 80%, var(--color-neutral-50)); }',
    '.fm-folder::after { content: ""; position: absolute; inset: 0.09em 0 0; border-radius: 0.07em; background: linear-gradient(180deg, color-mix(in srgb, var(--color-primary-300) 70%, var(--color-neutral-50)), color-mix(in srgb, var(--color-primary-400) 78%, var(--color-neutral-50))); box-shadow: inset 0 0.025em 0 color-mix(in srgb, var(--color-neutral-50) 55%, transparent), 0 0.02em 0.05em color-mix(in srgb, var(--color-neutral-950) 22%, transparent); }',
    '.fm-folder > .fm-g { position: absolute; z-index: 1; inset-inline: 0; inset-block-start: 0.26em; margin-inline: auto; inline-size: 0.38em; block-size: 0.38em; color: color-mix(in srgb, var(--color-primary-800) 55%, transparent); }',
    '.fm-ic--doc { filter: drop-shadow(0 0 0.5px color-mix(in srgb, var(--color-neutral-950) 45%, transparent)) drop-shadow(0 1px 1px color-mix(in srgb, var(--color-neutral-950) 14%, transparent)); }',
    '.fm-doc { position: relative; display: block; inline-size: 0.76em; block-size: 0.98em; border-radius: 0.04em; background: ' +
      PAPER +
      '; clip-path: polygon(0 0, 70% 0, 100% 23%, 100% 100%, 0 100%); }',
    '.scene[dir="rtl"] .fm-doc { clip-path: polygon(30% 0, 100% 0, 100% 100%, 0 100%, 0 23%); }',
    '.fm-doc::before { content: ""; position: absolute; inset-block-start: 0; inset-inline-end: 0; inline-size: 30%; block-size: 23%; background: linear-gradient(225deg, transparent 50%, var(--color-neutral-200) 50%); }',
    '.scene[dir="rtl"] .fm-doc::before { background: linear-gradient(135deg, transparent 50%, var(--color-neutral-200) 50%); }',
    '.fm-doc[data-lines="true"]::after { content: ""; position: absolute; inset-block: 30% 34%; inset-inline: 14%; background: repeating-linear-gradient(180deg, var(--color-neutral-300) 0 7%, transparent 7% 16%); }',
    '.fm-doc[data-cat="sheet"]::after { content: ""; position: absolute; inset-block: 28% 34%; inset-inline: 12%; background: linear-gradient(90deg, transparent 32%, var(--color-neutral-300) 32% 35%, transparent 35% 66%, var(--color-neutral-300) 66% 69%, transparent 69%), repeating-linear-gradient(180deg, var(--color-neutral-300) 0 6%, transparent 6% 25%); }',
    '.fm-doc[data-cat="archive"]::after { content: ""; position: absolute; inset-block: 0 38%; inset-inline-start: 45%; inline-size: 10%; background: repeating-linear-gradient(180deg, var(--color-neutral-500) 0 5%, var(--color-neutral-200) 5% 10%); }',
    '.fm-doc[data-cat="image"]::after, .fm-doc[data-cat="audio"]::after, .fm-doc[data-cat="font"]::after { content: ""; position: absolute; inset-block: 28% 36%; inset-inline: 16%; border-radius: 0.04em; background: radial-gradient(circle at 70% 30%, var(--color-warning) 0 12%, transparent 13%), linear-gradient(160deg, var(--color-info), var(--color-primary-700)); }',
    '.fm-doc[data-cat="audio"]::after { background: repeating-linear-gradient(90deg, var(--color-secondary) 0 9%, transparent 9% 16%); mask-image: linear-gradient(180deg, transparent 0 20%, #000 20% 80%, transparent 80%); -webkit-mask-image: linear-gradient(180deg, transparent 0 20%, #000 20% 80%, transparent 80%); }',
    '.fm-doc[data-cat="font"]::after { background: none; }',
    '.fm-doc-aa { position: absolute; inset-inline: 0; inset-block-start: 28%; font-family: var(--font-heading); font-size: 0.3em; font-weight: 700; text-align: center; color: ' +
      INK +
      '; }',
    '.fm-doc-band { position: absolute; inset-inline: 0.5em; inset-block-end: 0.7em; display: block; block-size: 1.55em; border-radius: 0.25em; background: var(--color-neutral-500); color: var(--color-neutral-50); font-family: var(--font-body); font-size: 0.14em; font-weight: 800; line-height: 1.55em; letter-spacing: 0.02em; text-align: center; overflow: hidden; }',
    '.fm-doc-band[data-tone="danger"] { background: var(--color-danger); }',
    '.fm-doc-band[data-tone="success"] { background: var(--color-success); }',
    '.fm-doc-band[data-tone="info"] { background: var(--color-info); }',
    '.fm-doc-band[data-tone="warning"] { background: var(--color-warning); }',
    '.fm-doc-band[data-tone="secondary"] { background: var(--color-secondary); }',
    '.fm-photo { position: relative; display: block; inline-size: 1em; block-size: 0.74em; overflow: hidden; border: 0.035em solid ' +
      PAPER +
      '; border-radius: 0.03em; box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-950) 25%, transparent), 0 0.03em 0.06em color-mix(in srgb, var(--color-neutral-950) 25%, transparent); }',
    '.fm-photo[data-shape="tall"] { inline-size: 0.6em; block-size: 1em; }',
    '.fm-photo[data-shape="square"] { inline-size: 0.88em; block-size: 0.88em; }',
    '.fm-photo[data-shape="wide"] { inline-size: 1em; block-size: 0.62em; }',
    '.fm-photo > .fm-art { position: absolute; inset: 0; }',
    '.fm-ic .dv-tile { inline-size: 0.88em; block-size: 0.88em; border-radius: 0.22em; }',
    '.fm-ic .dv-tile .dv-glyph { inline-size: 0.5em; block-size: 0.5em; }',
    '.fm-drive { position: relative; display: block; inline-size: 1em; block-size: 0.56em; border-radius: 0.1em; background: linear-gradient(180deg, var(--color-neutral-100), var(--color-neutral-300)); box-shadow: inset 0 -0.06em 0 var(--color-neutral-400), 0 0.03em 0.06em color-mix(in srgb, var(--color-neutral-950) 25%, transparent); }',
    '.fm-drive::after { content: ""; position: absolute; inset-block-end: 0.16em; inset-inline-end: 0.12em; inline-size: 0.07em; block-size: 0.07em; border-radius: 50%; background: var(--color-success); }',
    '.fm-drive[data-ext="true"] { background: linear-gradient(180deg, var(--color-neutral-600), var(--color-neutral-800)); box-shadow: inset 0 -0.06em 0 var(--color-neutral-900), 0 0.03em 0.06em color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.fm-disc { position: relative; display: block; inline-size: 0.86em; block-size: 0.86em; border-radius: 50%; background: radial-gradient(circle, var(--color-neutral-50) 0 12%, var(--color-neutral-300) 13% 16%, transparent 17%), conic-gradient(from 30deg, var(--color-neutral-200), var(--color-primary-200), var(--color-neutral-100), var(--color-secondary-200), var(--color-neutral-200)); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-950) 25%, transparent), 0 0.03em 0.06em color-mix(in srgb, var(--color-neutral-950) 25%, transparent); }',
    '.fm-vol { display: grid; place-items: center; inline-size: 0.9em; block-size: 0.9em; border-radius: 0.22em; background: linear-gradient(180deg, color-mix(in srgb, var(--color-primary-300) 60%, var(--color-neutral-50)), color-mix(in srgb, var(--color-primary-500) 75%, var(--color-neutral-50))); color: var(--color-neutral-50); }',
    '.fm-vol > .fm-g { inline-size: 0.56em; block-size: 0.56em; }',
    '.fm-vol[data-v="trash"] { background: linear-gradient(180deg, var(--color-neutral-100), var(--color-neutral-300)); color: var(--color-neutral-700); }',
    '.fm-lockb { position: absolute; inset-block-end: 0; inset-inline-start: 0.02em; display: grid; place-items: center; inline-size: 0.32em; block-size: 0.32em; border-radius: 50%; background: var(--color-neutral-700); color: var(--color-neutral-50); }',
    '.fm-lockb > .fm-g { inline-size: 70%; block-size: 70%; }',

    // --- photos drawn with gradients (pictures keep their own left and right: direction ltr inside)
    '.fm-art { position: relative; display: block; overflow: hidden; direction: ltr; background: var(--color-neutral-200); }',
    '.fm-art::before, .fm-art::after { content: ""; position: absolute; }',
    '.fm-art[data-art="night"] { background: radial-gradient(circle at 16% 18%, var(--color-neutral-50) 0 0.7%, transparent 1.3%), radial-gradient(circle at 37% 9%, var(--color-neutral-50) 0 0.5%, transparent 1%), radial-gradient(circle at 81% 22%, var(--color-neutral-50) 0 0.6%, transparent 1.2%), radial-gradient(circle at 90% 8%, var(--color-neutral-50) 0 0.4%, transparent 0.9%), radial-gradient(120% 60% at 50% 100%, color-mix(in srgb, var(--color-warning) 55%, transparent), transparent 62%), linear-gradient(180deg, var(--color-primary-950), var(--color-primary-800) 62%, var(--color-secondary-800)); }',
    '.fm-art[data-art="night"]::before { inset: auto 0 0; block-size: 36%; background: repeating-linear-gradient(90deg, var(--color-primary-950) 0 5%, color-mix(in srgb, var(--color-warning) 60%, var(--color-primary-950)) 5% 5.8%, var(--color-primary-950) 5.8% 9%); clip-path: polygon(0 44%, 7% 44%, 7% 24%, 14% 24%, 14% 56%, 22% 56%, 22% 12%, 29% 12%, 29% 48%, 40% 48%, 40% 30%, 49% 30%, 49% 62%, 66% 62%, 66% 26%, 73% 26%, 73% 50%, 82% 50%, 82% 36%, 90% 36%, 90% 58%, 100% 58%, 100% 100%, 0 100%); }',
    '.fm-art[data-art="night"]::after { inset-inline-start: 53%; inset-block-end: 18%; inline-size: 10%; block-size: 66%; background: linear-gradient(180deg, var(--color-primary-800), var(--color-primary-950)); clip-path: polygon(14% 100%, 0 0, 30% 0, 50% 22%, 70% 0, 100% 0, 86% 100%); }',
    '.fm-art[data-art="desert"] { background: radial-gradient(130% 58% at 28% 100%, color-mix(in srgb, var(--color-warning) 78%, var(--color-neutral-900)) 0 46%, transparent 47%), radial-gradient(110% 60% at 86% 100%, color-mix(in srgb, var(--color-warning) 62%, var(--color-neutral-50)) 0 54%, transparent 55%), radial-gradient(circle at 76% 24%, color-mix(in srgb, var(--color-warning) 25%, var(--color-neutral-50)) 0 7%, transparent 8%), linear-gradient(180deg, color-mix(in srgb, var(--color-info) 32%, var(--color-neutral-50)), color-mix(in srgb, var(--color-warning) 26%, var(--color-neutral-50)) 72%); }',
    '.fm-art[data-art="canyon"] { background: radial-gradient(58% 72% at 22% 98%, color-mix(in srgb, var(--color-danger) 42%, var(--color-warning)) 0 60%, transparent 61%), radial-gradient(42% 84% at 76% 100%, color-mix(in srgb, var(--color-danger) 38%, var(--color-neutral-800)) 0 62%, transparent 63%), linear-gradient(180deg, color-mix(in srgb, var(--color-info) 28%, var(--color-neutral-50)), color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-50))); }',
    '.fm-art[data-art="canyon"]::before { inset: auto 0 0; block-size: 16%; background: color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-700)); }',
    '.fm-art[data-art="sea"] { background: radial-gradient(circle at 72% 28%, color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-50)) 0 6%, transparent 7%), linear-gradient(180deg, color-mix(in srgb, var(--color-info) 30%, var(--color-neutral-50)) 0 50%, var(--color-primary-400) 50%, var(--color-primary-700) 76%, color-mix(in srgb, var(--color-warning) 28%, var(--color-neutral-50)) 76%); }',
    '.fm-art[data-art="sea"]::before { inset: 52% 0 26%; background: repeating-linear-gradient(180deg, transparent 0 18%, color-mix(in srgb, var(--color-neutral-50) 30%, transparent) 18% 24%); }',
    '.fm-art[data-art="sea"]::after { inset-inline-start: 8%; inset-block-end: 24%; inline-size: 30%; block-size: 8%; background: var(--color-primary-900); clip-path: polygon(0 100%, 10% 0, 90% 0, 100% 100%); }',
    '.fm-art[data-art="mountain"] { background: radial-gradient(circle at 24% 26%, var(--color-neutral-50) 0 8%, transparent 9%), linear-gradient(180deg, color-mix(in srgb, var(--color-info) 38%, var(--color-neutral-50)), var(--color-neutral-50)); }',
    '.fm-art[data-art="mountain"]::before { inset: 28% 0 0; background: color-mix(in srgb, var(--color-success) 50%, var(--color-neutral-400)); clip-path: polygon(0 62%, 18% 22%, 32% 46%, 52% 0, 70% 40%, 86% 16%, 100% 44%, 100% 100%, 0 100%); }',
    '.fm-art[data-art="mountain"]::after { inset: 56% 0 0; background: color-mix(in srgb, var(--color-success) 78%, var(--color-neutral-900)); clip-path: polygon(0 48%, 24% 8%, 44% 54%, 64% 18%, 100% 62%, 100% 100%, 0 100%); }',
    '.fm-art[data-art="dinner"] { background: radial-gradient(circle at 30% 40%, color-mix(in srgb, var(--color-warning) 70%, var(--color-danger)) 0 9%, transparent 9.5%), radial-gradient(circle at 70% 62%, color-mix(in srgb, var(--color-success) 60%, var(--color-warning)) 0 8%, transparent 8.5%), radial-gradient(circle at 30% 40%, var(--color-neutral-50) 0 15%, var(--color-neutral-200) 15.5% 17%, transparent 17.5%), radial-gradient(circle at 70% 62%, var(--color-neutral-50) 0 14%, var(--color-neutral-200) 14.5% 16%, transparent 16.5%), radial-gradient(circle at 82% 22%, color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-50)) 0 5%, transparent 5.5%), linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 42%, var(--color-neutral-800)), color-mix(in srgb, var(--color-warning) 28%, var(--color-neutral-900))); }',
    '.fm-art[data-art="palms"] { background: radial-gradient(16% 10% at 24% 34%, var(--color-success) 0 98%, transparent), radial-gradient(18% 11% at 58% 26%, color-mix(in srgb, var(--color-success) 80%, var(--color-neutral-900)) 0 98%, transparent), radial-gradient(15% 9% at 86% 38%, var(--color-success) 0 98%, transparent), linear-gradient(color-mix(in srgb, var(--color-warning) 50%, var(--color-neutral-800)), color-mix(in srgb, var(--color-warning) 50%, var(--color-neutral-800))) 24.6% 100% / 2.4% 58% no-repeat, linear-gradient(color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-800)), color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-800))) 58.4% 100% / 2.6% 66% no-repeat, linear-gradient(color-mix(in srgb, var(--color-warning) 50%, var(--color-neutral-800)), color-mix(in srgb, var(--color-warning) 50%, var(--color-neutral-800))) 86% 100% / 2.2% 54% no-repeat, linear-gradient(180deg, color-mix(in srgb, var(--color-info) 30%, var(--color-neutral-50)) 0 78%, color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-50)) 78%); }',
    '.fm-art[data-art="ui"] { background: linear-gradient(var(--color-primary-700), var(--color-primary-700)) 0 0 / 18% 100% no-repeat, linear-gradient(var(--color-neutral-200), var(--color-neutral-200)) 30% 14% / 22% 22% no-repeat, linear-gradient(var(--color-neutral-200), var(--color-neutral-200)) 63% 14% / 22% 22% no-repeat, linear-gradient(var(--color-neutral-200), var(--color-neutral-200)) 96% 14% / 22% 22% no-repeat, repeating-linear-gradient(90deg, var(--color-primary-400) 0 5%, transparent 5% 9%) 68% 88% / 74% 40% no-repeat, linear-gradient(var(--color-neutral-100), var(--color-neutral-100)) 68% 90% / 76% 46% no-repeat, var(--color-neutral-50); }',
    '.fm-art[data-art="ui"]::before { inset-block-end: 14%; inset-inline-start: 24%; inline-size: 70%; block-size: 30%; background: linear-gradient(180deg, transparent 40%, var(--color-neutral-50) 40% 44%, transparent 44% 70%, var(--color-neutral-50) 70% 74%, transparent 74%); }',
    '.fm-art[data-art="logo"] { background: radial-gradient(circle at 46% 54%, var(--color-neutral-50) 0 18%, var(--color-primary) 18.5% 30%, transparent 30.5%), radial-gradient(circle at 70% 52%, transparent 0 7%, var(--color-primary) 7.5% 12%, transparent 12.5%), radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--color-secondary) 25%, var(--color-neutral-50)) 0 42%, var(--color-neutral-50) 42.5%); }',
    '.fm-art[data-art="logo2"] { background: radial-gradient(circle at 50% 50%, var(--color-neutral-50) 0 14%, transparent 14.5%), conic-gradient(from 45deg, var(--color-primary), var(--color-secondary), var(--color-primary)); }',
    '.fm-art[data-art="logo2"]::before { inset: 22%; border-radius: 50%; border: 0.06em solid var(--color-neutral-50); }',
    '.fm-art[data-art="hero"] { background: radial-gradient(circle at 24% 16%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)) 0 4%, transparent 14%), radial-gradient(circle at 52% 16%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)) 0 4%, transparent 14%), radial-gradient(circle at 80% 16%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)) 0 4%, transparent 14%), linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-700)) 0 64%, color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-900)) 64%); }',
    '.fm-art[data-art="hero"]::before { inset: 58% 8% 20%; border-radius: 0.02em; background: color-mix(in srgb, var(--color-warning) 20%, var(--color-neutral-800)); box-shadow: 0 -0.02em 0 color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)); }',
    '.fm-art[data-art="phone"], .fm-art[data-art="phone2"] { background: linear-gradient(160deg, var(--color-primary-100), var(--color-secondary-100)); }',
    '.fm-art[data-art="phone"]::before, .fm-art[data-art="phone2"]::before { inset: 8% 18%; border-radius: 12% / 6%; background: linear-gradient(var(--color-primary), var(--color-primary)) 50% 10% / 70% 10% no-repeat, linear-gradient(var(--color-neutral-200), var(--color-neutral-200)) 50% 30% / 80% 14% no-repeat, linear-gradient(var(--color-neutral-200), var(--color-neutral-200)) 50% 52% / 80% 14% no-repeat, linear-gradient(var(--color-neutral-200), var(--color-neutral-200)) 50% 74% / 80% 14% no-repeat, var(--color-neutral-50); box-shadow: 0 0 0 0.03em var(--color-neutral-800); }',
    '.fm-art[data-art="phone2"]::before { background: radial-gradient(circle at 50% 36%, var(--color-secondary-300) 0 24%, transparent 25%), linear-gradient(var(--color-primary), var(--color-primary)) 50% 86% / 70% 8% no-repeat, radial-gradient(circle at 42% 70%, var(--color-primary) 0 2.5%, transparent 3%), radial-gradient(circle at 50% 70%, var(--color-neutral-300) 0 2.5%, transparent 3%), radial-gradient(circle at 58% 70%, var(--color-neutral-300) 0 2.5%, transparent 3%), var(--color-neutral-50); }',
    '.fm-art[data-art="icon"] { background: var(--color-neutral-100); }',
    '.fm-art[data-art="icon"]::before { inset: 14%; border-radius: 22%; background: radial-gradient(circle at 50% 54%, var(--color-neutral-50) 0 20%, transparent 21%), linear-gradient(145deg, var(--color-primary-400), var(--color-secondary-600)); }',
    '.fm-art[data-art="palette"] { background: linear-gradient(90deg, var(--color-primary) 0 20%, var(--color-secondary) 20% 40%, var(--color-warning) 40% 60%, var(--color-success) 60% 80%, var(--color-neutral-800) 80%); }',

    // --- previews (Quick Look, gallery, column, info): fitted to their box
    '.fm-stage { position: relative; display: grid; place-items: center; min-inline-size: 0; min-block-size: 0; overflow: hidden; container-type: size; }',
    '.fm-stage > .fm-pv { inline-size: min(100cqi, 133cqb); aspect-ratio: 4 / 3; }',
    '.fm-stage > .fm-pv[data-shape="tall"] { inline-size: min(100cqi, 60cqb); aspect-ratio: 3 / 5; }',
    '.fm-stage > .fm-pv[data-shape="square"] { inline-size: min(100cqi, 100cqb); aspect-ratio: 1; }',
    '.fm-stage > .fm-pv[data-shape="wide"] { inline-size: min(100cqi, 160cqb); aspect-ratio: 16 / 10; }',
    '.fm-stage > .fm-pv[data-shape="page"] { inline-size: min(100cqi, 70.7cqb); aspect-ratio: 1 / 1.414; }',
    '.fm-stage > .fm-pv[data-shape="slide"] { inline-size: min(100cqi, 177cqb); aspect-ratio: 16 / 9; }',
    '.fm-stage > .fm-pv[data-shape="fill"] { inline-size: 100%; block-size: 100%; }',
    '.fm-stage > .fm-pv[data-shape="icon"] { inline-size: auto; aspect-ratio: auto; }',
    '.fm-pv { position: relative; overflow: hidden; border-radius: 4px; box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-950) 22%, transparent), 0 10px 26px -12px ' +
      SHADOW +
      '; }',
    '.fm-pv[data-shape="icon"] { display: grid; justify-items: center; gap: 8px; overflow: visible; box-shadow: none; text-align: center; }',
    '.fm-pv[data-shape="icon"] > .fm-ic { font-size: min(110px, 55cqb); }',
    '.fm-pv[data-shape="icon"] > p { margin: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.fm-pv > .fm-art { position: absolute; inset: 0; }',
    '.fm-paper { container-type: inline-size; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 2.6cqi; padding: 9cqi 9cqi; background: ' +
      PAPER +
      '; color: ' +
      INK +
      '; text-align: start; }',
    '.fm-paper h4 { margin: 0; font-family: var(--font-heading); font-size: 7cqi; line-height: 1.2; overflow-wrap: anywhere; }',
    '.fm-paper p { margin: 0; font-size: 3.4cqi; line-height: 1.5; color: var(--color-neutral-600); overflow-wrap: anywhere; }',
    '.fm-paper .fm-bandh { display: flex; align-items: center; justify-content: space-between; gap: 3cqi; padding-block-end: 2cqi; border-block-end: 0.5cqi solid var(--color-primary); }',
    '.fm-paper .fm-bandh i { display: block; flex: none; inline-size: 12cqi; block-size: 12cqi; border-radius: 50%; background: linear-gradient(145deg, var(--color-primary), var(--color-secondary)); }',
    '.fm-paper b { display: block; margin-block-start: 1.5cqi; font-size: 3.6cqi; color: var(--color-primary-700); }',
    '.fm-ln { display: block; block-size: 1.6cqi; border-radius: 1cqi; background: var(--color-neutral-200); }',
    '.fm-ln:nth-child(3n) { inline-size: 86%; }',
    '.fm-ln:nth-child(4n) { inline-size: 64%; }',
    '.fm-chart { display: flex; align-items: flex-end; gap: 2.4cqi; block-size: 22cqi; padding: 2cqi; border-radius: 1.5cqi; background: var(--color-neutral-100); }',
    '.fm-chart > span { flex: 1; border-radius: 1cqi 1cqi 0 0; background: var(--color-primary-400); }',
    '.fm-chart > span:nth-child(even) { background: var(--color-secondary-400); }',
    '.fm-rows { display: grid; gap: 1.4cqi; margin: 0; padding: 0; list-style: none; font-size: 3.4cqi; }',
    '.fm-rows > li { display: flex; justify-content: space-between; gap: 3cqi; padding-block-end: 1.4cqi; border-block-end: 0.3cqi solid var(--color-neutral-200); }',
    '.fm-rows > li:last-child { font-weight: 700; border: 0; }',
    '.fm-swatches { display: flex; gap: 2cqi; }',
    '.fm-swatches > span { flex: 1; block-size: 12cqi; border-radius: 1.5cqi; }',
    '.fm-photo-ph { inline-size: 22cqi; block-size: 22cqi; border-radius: 50%; background: linear-gradient(160deg, var(--color-primary-200), var(--color-secondary-300)); }',
    '.fm-sheet { container-type: inline-size; display: flex; flex-direction: column; background: ' +
      PAPER +
      '; color: ' +
      INK +
      '; }',
    '.fm-sheet h4 { margin: 0; padding: 3cqi 4cqi 2cqi; font-size: 4.4cqi; background: color-mix(in srgb, var(--color-success) 12%, ' +
      PAPER +
      '); border-block-end: 0.4cqi solid var(--color-success); }',
    '.fm-sheet table { inline-size: 100%; border-collapse: collapse; font-size: 3.4cqi; }',
    '.fm-sheet th, .fm-sheet td { padding: 1.6cqi 2.4cqi; border: 0.3cqi solid var(--color-neutral-200); text-align: start; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.fm-sheet th { background: var(--color-neutral-100); font-weight: 700; }',
    '.fm-sheet td + td { text-align: end; font-family: var(--font-numerals); }',
    '.fm-sheet .fm-tabs { margin-block-start: auto; display: flex; gap: 2cqi; padding: 1.6cqi 3cqi; border-block-start: 0.3cqi solid var(--color-neutral-200); font-size: 3cqi; }',
    '.fm-sheet .fm-tabs > span { padding: 0.6cqi 2.4cqi; border-radius: 1cqi; background: var(--color-neutral-50); box-shadow: 0 0 0 0.3cqi var(--color-neutral-300); }',
    '.fm-slide { container-type: inline-size; display: grid; place-content: center; gap: 2cqi; padding: 6cqi; text-align: center; color: var(--color-neutral-50); background: radial-gradient(circle at 84% 18%, color-mix(in srgb, var(--color-neutral-50) 22%, transparent) 0 12%, transparent 12.5%), linear-gradient(135deg, var(--color-primary-700), var(--color-secondary-600)); }',
    '.fm-slide h4 { margin: 0; font-family: var(--font-heading); font-size: 7cqi; line-height: 1.2; }',
    '.fm-slide p { margin: 0; font-size: 3.6cqi; opacity: 0.85; }',
    '.fm-slide small { position: absolute; inset-block-end: 3cqi; inset-inline: 0; font-size: 2.6cqi; opacity: 0.75; }',
    '.fm-text { margin: 0; padding: 14px 16px; overflow: auto; background: ' +
      PAPER +
      '; color: ' +
      INK +
      '; font: 12.5px/1.6 var(--font-body); white-space: pre-wrap; overflow-wrap: anywhere; text-align: start; }',
    '.fm-text[data-code="true"] { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px; white-space: pre; }',
    '.fm-text .fm-c { color: var(--color-success); }',
    '.fm-audio { display: grid; place-items: center; align-content: center; gap: 12px; padding: 16px; background: linear-gradient(160deg, var(--color-secondary-800), var(--color-primary-900)); color: var(--color-neutral-50); text-align: center; }',
    '.fm-audio strong { font-size: 15px; }',
    '.fm-audio span { font-size: 12px; opacity: 0.8; }',
    '.fm-wave { display: flex; align-items: center; gap: 3px; block-size: 52px; }',
    '.fm-wave > i { display: block; inline-size: 4px; border-radius: 2px; background: color-mix(in srgb, var(--color-neutral-50) 80%, transparent); transform-origin: 50% 50%; }',
    '.fm-audio[data-play="true"] .fm-wave > i { animation: fm-bars 0.9s ease-in-out infinite; }',
    '.fm-play { display: inline-grid; place-items: center; inline-size: 40px; block-size: 40px; padding: 0; border: 0; border-radius: 50%; background: var(--color-neutral-50); color: var(--color-neutral-900); cursor: default; }',
    '.fm-play .fm-g { inline-size: 18px; block-size: 18px; }',
    '.fm-fontpv { display: grid; place-content: center; gap: 10px; padding: 18px; background: ' +
      PAPER +
      '; color: ' +
      INK +
      '; text-align: center; font-family: var(--font-heading); }',
    '.fm-fontpv strong { font-size: clamp(28px, 18cqi, 72px); line-height: 1.1; }',
    '.fm-fontpv span { font-size: 13px; color: var(--color-neutral-600); }',

    // --- windows over the app: Quick Look, Get Info, alerts, the context menu, notifications
    '.fm-ql { position: absolute; z-index: 62; inset-block-start: 46px; inset-inline: 0; display: flex; flex-direction: column; inline-size: min(640px, calc(100% - 32px)); block-size: min(520px, calc(100% - 70px)); margin-inline: auto; overflow: hidden; border-radius: 14px; background: color-mix(in srgb, var(--color-surface) 90%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.6); backdrop-filter: blur(30px) saturate(1.6); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 25%, transparent), 0 30px 70px -16px ' +
      SHADOW +
      '; outline: none; }',
    '.fm-ql.fm-new { animation: fm-pop 0.22s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.dv-mac[data-win="full"] .fm-ql, .dv-mac[data-win="full"] .fm-info { inset-block-start: 14px; }',
    '.fm-ql:focus-visible, .fm-info:focus-visible, .fm-alert:focus-visible { outline: none; }',
    '.fm-whead { flex: none; display: flex; align-items: center; gap: 8px; min-block-size: 40px; padding-inline: 10px; border-block-end: ' +
      LINE +
      '; }',
    '.fm-whead h3 { flex: 1; min-inline-size: 0; margin: 0; font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.fm-whead .fm-count { flex: none; font-size: 11.5px; color: var(--color-muted-text); }',
    '.fm-wx { display: inline-grid; place-items: center; flex: none; inline-size: 24px; block-size: 24px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface); cursor: default; }',
    '.fm-wx:hover { background: color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.fm-wx .fm-g { inline-size: 13px; block-size: 13px; }',
    '.fm-ql > .fm-stage { flex: 1; padding: 16px; }',
    '.fm-info { position: absolute; z-index: 61; inset-block-start: 40px; inset-inline-end: 20px; display: flex; flex-direction: column; inline-size: 280px; max-block-size: calc(100% - 52px); overflow: hidden; border-radius: 12px; background: var(--color-surface); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 25%, transparent), 0 24px 60px -14px ' +
      SHADOW +
      '; outline: none; }',
    '.fm-info.fm-new { animation: fm-pop 0.2s ease-out; transform-origin: 80% 0; }',
    '.fm-info-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; min-block-size: 0; overflow-y: auto; padding: 12px 14px 16px; }',
    '.fm-info-top { display: flex; align-items: center; gap: 12px; padding-block-end: 8px; }',
    '.fm-info-top > .fm-ic { font-size: 46px; }',
    '.fm-info-top > div { display: grid; min-inline-size: 0; }',
    '.fm-info-top strong { font-size: 13px; overflow-wrap: anywhere; }',
    '.fm-info-top > div > span { font-size: 11.5px; color: var(--color-muted-text); }',
    '.fm-disc-head { display: flex; align-items: center; gap: 4px; inline-size: 100%; padding: 6px 0 4px; border: 0; border-block-start: ' +
      LINE +
      '; background: none; font-size: 12px; font-weight: 700; text-align: start; cursor: default; }',
    '.fm-disc-head .fm-g { inline-size: 10px; block-size: 10px; transition: transform 0.15s; }',
    '.fm-disc-head[aria-expanded="true"] .fm-g { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .fm-disc-head[aria-expanded="true"] .fm-g { transform: rotate(-90deg); }',
    '.fm-check-row { display: flex; align-items: center; gap: 8px; margin-block-start: 6px; font-size: 12px; }',
    '.fm-check-row input { margin: 0; accent-color: var(--color-primary); }',
    '.fm-info textarea { inline-size: 100%; min-block-size: 56px; padding: 6px 8px; border: 1px solid var(--color-control-border); border-radius: 7px; background: var(--color-background); color: var(--color-on-surface); font: inherit; font-size: 12px; resize: vertical; }',
    '.fm-info .fm-stage { inline-size: 100%; block-size: 140px; }',
    '.fm-veil { position: absolute; z-index: 68; inset: 28px 0 0; display: grid; place-items: center; padding: 12px; background: color-mix(in srgb, var(--color-neutral-950) 16%, transparent); animation: fm-fade 0.18s ease-out; }',
    '.dv-mac[data-win="full"] .fm-veil { inset-block-start: 0; }',
    '.fm-alert { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 8px; inline-size: min(290px, 100%); max-block-size: 100%; overflow-y: auto; padding: 18px 16px 14px; border-radius: 14px; text-align: center; background: color-mix(in srgb, var(--color-background) 92%, transparent); -webkit-backdrop-filter: blur(30px); backdrop-filter: blur(30px); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 22%, transparent), 0 24px 60px -12px ' +
      SHADOW +
      '; outline: none; animation: fm-pop 0.2s ease-out; }',
    '.fm-alert--wide { inline-size: min(400px, 100%); justify-items: stretch; text-align: start; }',
    '.fm-alert h3 { margin: 0; font-size: 13px; font-weight: 700; overflow-wrap: anywhere; }',
    '.fm-alert p { margin: 0; font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.fm-alert .dv-tile { inline-size: 54px; block-size: 54px; border-radius: 13px; }',
    '.fm-alert .dv-tile .dv-glyph { inline-size: 30px; block-size: 30px; }',
    '.fm-actions { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; inline-size: 100%; margin-block-start: 6px; }',
    '.fm-actions > * { inline-size: 100%; min-inline-size: 0; justify-content: center; }',
    '.fm-actions > .fm-btn { min-block-size: 30px; }',
    '.fm-actions > * { font-size: 12.5px; }',
    '.fm-gal-info .fm-facts { grid-template-columns: minmax(0, 1fr); gap: 0 10px; }',
    '.fm-gal-info .fm-facts dt { margin-block-start: 4px; text-align: start; }',
    '.fm-field { display: grid; gap: 4px; font-size: 12px; }',
    '.fm-field input { inline-size: 100%; min-block-size: 30px; padding: 4px 8px; border: 1px solid var(--color-control-border); border-radius: 7px; background: var(--color-background); color: var(--color-on-surface); font-size: 13px; }',
    '.fm-field input[aria-invalid="true"] { border-color: var(--color-danger); box-shadow: 0 0 0 1px var(--color-danger); }',
    '.fm-field small { color: var(--color-muted-text); }',
    '.fm-field .fm-err { color: var(--color-danger); }',
    '.fm-keys { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 5px 14px; margin: 0; font-size: 12px; }',
    '.fm-keys dt { font-family: var(--font-numerals); font-weight: 700; white-space: nowrap; }',
    '.fm-keys dd { margin: 0; color: var(--color-muted-text); }',
    '.fm-note { position: absolute; z-index: 63; inset-block-start: 36px; inset-inline-end: 12px; display: flex; align-items: center; gap: 10px; inline-size: min(340px, calc(100% - 24px)); padding: 10px 10px 10px 12px; border-radius: 16px; font-size: 12.5px; ' +
      GLASS +
      ' }',
    '.fm-note.fm-new { animation: fm-drop 0.35s cubic-bezier(0.3, 0.8, 0.3, 1.1); }',
    '.fm-note .dv-tile { inline-size: 32px; block-size: 32px; border-radius: 8px; }',
    '.fm-note .dv-tile .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.fm-note-text { display: grid; flex: 1; gap: 2px; min-inline-size: 0; }',
    '.fm-note-text strong { font-size: 12px; }',
    '.fm-note-text span { overflow-wrap: anywhere; }',
    '.fm-note .fm-btn { flex: none; }',
    '.fm-progress { display: block; block-size: 5px; margin-block-start: 4px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.fm-progress > i { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); animation: fm-fill 1s linear forwards; }',

    // --- narrower windows
    '@container scene (max-width: 52rem) { .fm-anchor--group, .fm-anchor--share, .fm-anchor--tags { display: none; } .fm-anchor--more { display: block; } .fm-search { flex-basis: 160px; min-inline-size: 100px; } .fm-side.dv-sidebar { inline-size: 176px; } }',
    // The desktop app shell (part B2). Windows and the neutral look: Quick Look's and Get Info's close key at the end of
    // their bar; on Windows square-ish corners, no menu bar over the window to clear, and the notification is a toast
    // over the taskbar at the bottom end.
    '.fm-whead > .dk-controls { align-self: stretch; margin-inline: 2px -10px; }',
    '.fm-whead > .dk-controls .wn-ctl { min-block-size: 40px; }',
    '.fm-ql:has(.dk-controls) .wn-ctl--close, .fm-info:has(.dk-controls) .wn-ctl--close { border-start-end-radius: inherit; }',
    '.fm-ql:has(.dk-controls) .fm-whead, .fm-info:has(.dk-controls) .fm-whead { padding-inline-start: 14px; }',
    '.dv-win11 .fm-ql, .dv-win11 .fm-info { border-radius: 8px; }',
    '.dv-win11 .fm-ql { inset-block-start: 20px; block-size: min(520px, calc(100% - 92px)); }',
    '.dv-win11 .fm-info { inset-block-start: 14px; max-block-size: calc(100% - 76px); }',
    // The File menu is long: on a short desktop it stops above the taskbar and scrolls.
    '.fm-desk.dv-win11 .wn-menu { max-block-size: calc(max(var(--sc-view), 300px) - 146px); overflow-y: auto; }',
    '.dv-win11 .fm-note { inset-block-start: auto; inset-block-end: 60px; border-radius: 8px; }',
    '.dv-win11[data-win="full"] .fm-note { inset-block-end: 58px; }',
    // Compact: tighter rows in the sidebar and the list.
    '.dk-win[data-density="compact"] .fm-si { min-block-size: 24px; padding-block: 1px; }',
    '.dk-win[data-density="compact"] .fm-side.dv-sidebar { gap: 6px; padding-block: 6px 10px; }',
    '.dk-win[data-density="compact"] .fm-row > td { block-size: 22px; }',
    '@container scene (max-width: 44rem) { .fm-gal-top { grid-template-columns: minmax(0, 1fr); } .fm-gal-info { display: none; } .fm-title { display: none; } .fm-table th[data-col="kind"], .fm-wide .fm-table td[data-col="kind"] { display: none; } .fm-info { inset-inline-end: 10px; } }',
    '@container scene (max-width: 34rem) { .fm-gap, .fm-side.dv-sidebar, .fm-views, .fm-bar > .fm-search, .fm-wide, .fm-pathbar, .fm-fwd { display: none; } .fm-place { display: block; } .fm-findkey { display: inline-grid; } .fm-narrow { display: block; } .fm-ql, .fm-info { inset-inline: 6px; inline-size: auto; margin-inline: 0; } .fm-ql { inset-block-start: 36px; block-size: calc(100% - 44px); } .fm-info { inset-block-start: 34px; max-block-size: calc(100% - 40px); } .fm-note { inset-inline-end: 8px; inline-size: calc(100% - 16px); } .dv-win11 .fm-note { inset-block-end: 8px; } .dv-win11 .fm-ql { inset-block-start: 6px; block-size: calc(100% - 12px); } .dv-win11 .fm-info { inset-block-start: 6px; max-block-size: calc(100% - 12px); } .fm-pop { max-inline-size: calc(100cqi - 24px); } }',
    '.fm-nsearch { display: none; }',
    '@container scene (max-width: 34rem) { .fm-nsearch { display: flex; } }'
  ].join('\n');

  /* ---------------------------------------------------------------- the first state */

  function seed() {
    var fs = {};
    SEED.forEach(function (r) {
      var o = { p: r[1], k: r[2], s: r[3], c: r[4], m: r[5], t: r[6].slice(), x: r[7] };
      if (r[2] === 'f') o.e = extOf(TEXT.en.names[r[0]] || '');
      if (LOCKED[r[0]]) o.lock = true;
      if (FROM[r[0]]) o.f = FROM[r[0]];
      fs[r[0]] = o;
    });
    return fs;
  }

  function start() {
    return {
      fs: seed(),
      seq: 0,
      hist: ['documents'],
      at: 0,
      view: 'icons',
      sort: 'name',
      dir: 1,
      group: 'none',
      sel: [],
      anchor: null,
      cur: null,
      open: {},
      cols: [],
      q: '',
      scope: 'here',
      find: false,
      rename: null,
      ql: null,
      qlList: [],
      play: false,
      info: null,
      infoOpen: [true, true, false, true],
      comments: {},
      ctx: null,
      pop: null,
      popAt: null,
      alert: null,
      gotoV: '',
      gotoErr: false,
      clip: null,
      undo: [],
      note: null,
      noteN: 0,
      busy: null,
      pathBar: true,
      statusBar: true,
      sideBar: true,
      hide: {},
      ejected: false,
      plan: null,
      planPick: 0,
      focus: null,
      opener: null
    };
  }

  /* ---------------------------------------------------------------- helpers outside a drawing */

  // What the pointer did last (kept between drawings): the item a plain click picked and whether it was already
  // the selection then (a double click on its name renames it), the files being dragged, when things appeared.
  var lastPick = { id: null, was: false };
  var drag = { ids: null };
  var marks = {};
  var typed = { s: '', t: 0 };
  var seedSums = null;

  function since(key, value) {
    var now = Date.now();
    var m = marks[key];
    if (!m || m.v !== value) m = marks[key] = { v: value, t: now };
    return now - m.t;
  }

  function extOf(name) {
    var i = String(name).lastIndexOf('.');
    return i > 0
      ? String(name)
          .slice(i + 1)
          .toLowerCase()
      : '';
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  function norm(s) {
    return String(s).toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  }

  function rootIn(fs, id) {
    var n = 0;
    while (fs[id] && fs[id].p && n++ < 40) id = fs[id].p;
    return id;
  }

  function sums(fs) {
    var m = { disk: 0, cloud: 0, backup: 0 };
    Object.keys(fs).forEach(function (id) {
      var o = fs[id];
      if (o.k !== 'f' && o.k !== 'a') return;
      var v = rootIn(fs, id);
      if (v === 'trash') v = 'disk';
      m[v] = (m[v] || 0) + o.s;
    });
    return m;
  }

  function glyph(name, cls) {
    var span = document.createElement('span');
    span.className = 'fm-g' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    var filled = !!FILLED[name];
    (G[name] || G.folder).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (filled) p.setAttribute('fill', 'currentColor');
      else {
        p.setAttribute('fill', 'none');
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

  /* ---------------------------------------------------------------- the drawing */

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var FS = S.fs;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var desk = null;
    // The identity's desktop app shell (ctx.desk, add-ons batch 7, part B2): a Mac (today's look), Windows (File
    // Explorer) or the neutral look. On a Mac the menu bar starts with the system's and the app's menus (File is
    // dv-menu-2); on Windows the window's own menu bar starts with File (dv-menu-0).
    var DK = ctx.desk;
    var PT = DK.parts;
    var MAC = DK.platform === 'macos';
    // The sidebar as the shell says (none: hidden until View › Show Sidebar), then as the user leaves it.
    if (S.sideShell !== PT.sidebar) {
      S.sideShell = PT.sidebar;
      S.sideBar = PT.sidebar !== 'none';
    }
    // Tabs: each keeps its own folder and history; the one in front lives in hist and at.
    if (!Array.isArray(S.ftabs) || !S.ftabs.length) {
      S.ftabs = [{ id: 1 }];
      S.ftab = 1;
      S.ftabN = 1;
    }
    var TABS_ON = PT.tabs !== 'off';
    var MANY = TABS_ON && S.ftabs.length > 1;
    var collator =
      typeof Intl !== 'undefined' && Intl.Collator
        ? new Intl.Collator(rtl ? 'ar' : 'en', { numeric: true, sensitivity: 'base' })
        : {
            compare: function (a, b) {
              return a < b ? -1 : a > b ? 1 : 0;
            }
          };
    if (!seedSums) seedSums = sums(seed());

    var CH = {};
    Object.keys(FS).forEach(function (id) {
      var p = FS[id].p;
      if (p) (CH[p] = CH[p] || []).push(id);
    });

    /* ---------- small builders ---------- */

    function num(n, o) {
      return ctx.num(n, o);
    }
    // A name in quotes, isolated from the sentence around it (an English name in an Arabic line).
    function q(name) {
      return T.quote[0] + '\u2068' + name + '\u2069' + T.quote[1];
    }
    function bdi(text) {
      return el('bdi', null, text);
    }
    function btn(cls, k, text, on, attrs) {
      var n = el('button', cls, text == null ? null : text);
      n.type = 'button';
      if (k) n.setAttribute('data-k', k);
      if (on) n.addEventListener('click', on);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function ibtn(cls, k, name, label, on, attrs) {
      var n = btn(cls, k, null, on, attrs);
      n.setAttribute('aria-label', label);
      n.setAttribute('title', label);
      n.appendChild(glyph(name));
      return n;
    }
    function primary(label, k, on) {
      var n = ctx.button(label);
      if (n.tagName === 'BUTTON') n.type = 'button';
      if (k) n.setAttribute('data-k', k);
      if (on) n.addEventListener('click', on);
      return n;
    }
    function plural(list, n) {
      var i = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n % 100 >= 3 && n % 100 <= 10 ? 3 : n % 100 >= 11 ? 4 : 5;
      return fill(list[i], { n: num(n) });
    }
    function items(n) {
      return plural(T.items, n);
    }
    function what(ids) {
      return ids.length === 1 && FS[ids[0]] ? q(nameOf(ids[0])) : plural(T.itemsOf, ids.length);
    }
    function size(b) {
      if (b < 1000) return num(b) + ' ' + T.units[0];
      var u = 1;
      var v = b / 1000;
      while (v >= 999.5 && u < 4) {
        v /= 1000;
        u++;
      }
      return num(v, { maximumFractionDigits: v < 100 ? 1 : 0 }) + ' ' + T.units[u];
    }
    function timeText(h, m) {
      return num(h % 12 || 12) + ':' + num(m, { minimumIntegerDigits: 2 }) + ' ' + T.ampm[h >= 12 ? 1 : 0];
    }
    function dateText(v) {
      var days = Math.floor(v / 10000);
      var hm = v % 10000;
      var t = timeText(Math.floor(hm / 100), hm % 100);
      if (days === 0) return fill(T.when[0], { t: t });
      if (days === 1) return fill(T.when[1], { t: t });
      var d = new Date(Date.UTC(2026, 10, 29 - days));
      return fill(T.when[2], {
        d: num(d.getUTCDate()),
        m: T.months[d.getUTCMonth()],
        y: num(d.getUTCFullYear(), { useGrouping: false }),
        t: t
      });
    }
    function age(v) {
      return Math.floor(v / 10000) * 1440 - (Math.floor((v % 10000) / 100) * 60 + (v % 100));
    }

    /* ---------- the file system as it stands ---------- */

    function baseExt(name, dir) {
      if (dir) return [name, ''];
      var i = name.lastIndexOf('.');
      return i > 0 ? [name.slice(0, i), name.slice(i)] : [name, ''];
    }
    function copyName(name, n, dir) {
      if (!n) return name;
      var be = baseExt(name, dir);
      return be[0] + T.copy + (n > 1 ? ' ' + num(n) : '') + be[1];
    }
    function nameOf(id, depth) {
      var o = FS[id];
      if (!o) return '';
      if (o.n != null) return o.n;
      if ((depth || 0) > 30) return id;
      if (o.nf) return o.nf > 1 ? fill(T.untitledN, { n: num(o.nf) }) : T.untitled;
      if (o.cp) return copyName(nameOf(o.cp.of, (depth || 0) + 1), o.cp.n, o.k !== 'f');
      if (o.zp) {
        var base = o.zp.of.length === 1 ? nameOf(o.zp.of[0], (depth || 0) + 1) : T.archive;
        return base + (o.zp.n > 1 ? ' ' + num(o.zp.n) : '') + '.zip';
      }
      return T.names[id] != null ? T.names[id] : id;
    }
    function isDir(id) {
      var k = FS[id] && FS[id].k;
      return k === 'd' || k === 'v';
    }
    function typeOf(id) {
      var o = FS[id];
      if (!o) return 'other';
      if (o.k === 'v') return 'volume';
      if (o.k === 'd') return 'folder';
      if (o.k === 'a') return 'app';
      var e = extOf(nameOf(id));
      return TYPES[e] ? e : TYPES[o.e] ? o.e : 'other';
    }
    function cat(id) {
      var t = typeOf(id);
      if (t === 'volume' || t === 'folder') return 'folder';
      if (t === 'app') return 'app';
      return TYPES[t] ? TYPES[t][0] : 'other';
    }
    function kindName(id) {
      return T.kinds[typeOf(id)] || T.kinds.other;
    }
    function rootOf(id) {
      return rootIn(FS, id);
    }
    function inTrash(id) {
      return id !== 'trash' && rootOf(id) === 'trash';
    }
    function shown(id) {
      return !!FS[id] && !(S.ejected && rootOf(id) === 'backup');
    }
    function kids(id) {
      return (CH[id] || []).filter(shown);
    }
    function kidsNow(id) {
      return Object.keys(FS).filter(function (k) {
        return FS[k].p === id;
      });
    }
    function subtree(id) {
      var out = [id];
      for (var i = 0; i < out.length; i++) out = out.concat(kidsNow(out[i]));
      return out;
    }
    function inside(anc, id) {
      var n = 0;
      while (FS[id] && FS[id].p && n++ < 40) {
        id = FS[id].p;
        if (id === anc) return true;
      }
      return false;
    }
    function pathOf(id) {
      var out = [];
      var n = 0;
      while (FS[id] && n++ < 40) {
        out.unshift(id);
        id = FS[id].p;
      }
      return out;
    }
    function volumeOf(id) {
      var v = rootOf(id);
      return v === 'trash' || !FS[v] ? 'disk' : v;
    }
    function treeSize(id) {
      return subtree(id).reduce(function (s, k) {
        return s + (FS[k] && (FS[k].k === 'f' || FS[k].k === 'a') ? FS[k].s : 0);
      }, 0);
    }
    function cloudSize() {
      return PLANS[S.plan] ? PLANS[S.plan][0] : CLOUD_SIZE;
    }
    function free(vol) {
      var now = sums(FS);
      if (vol === 'cloud') return Math.max(0, cloudSize() - (CLOUD_USED + now.cloud - seedSums.cloud));
      if (vol === 'backup') return Math.max(0, BACKUP_FREE - (now.backup - seedSums.backup));
      return Math.max(0, DISK_FREE - (now.disk - seedSums.disk));
    }
    function cloudUsed() {
      return CLOUD_USED + sums(FS).cloud - seedSums.cloud;
    }
    function nameTaken(parent, name, except) {
      var l = String(name).toLowerCase();
      return Object.keys(FS).some(function (k) {
        return k !== except && FS[k].p === parent && nameOf(k).toLowerCase() === l;
      });
    }
    // Before a name that copies and archives are drawn from changes or goes, they keep the one they have.
    function freeze(id) {
      Object.keys(FS).forEach(function (k) {
        var o = FS[k];
        if (o.n != null) return;
        if ((o.cp && o.cp.of === id) || (o.zp && o.zp.of.indexOf(id) !== -1)) o.n = nameOf(k);
      });
    }

    /* ---------- places ---------- */

    function isVirtual(loc) {
      return loc === 'recents' || /^tag-\d$/.test(loc);
    }
    function here() {
      var l = S.hist[S.at];
      return isVirtual(l) || (FS[l] && isDir(l) && shown(l)) ? l : 'documents';
    }
    function placeName(loc) {
      if (loc === 'recents') return T.recents;
      var m = /^tag-(\d)$/.exec(loc);
      if (m) return T.tags[+m[1]];
      return nameOf(loc);
    }
    function placeGlyph(loc) {
      if (loc === 'recents') return 'clock';
      if (loc === 'cloud') return 'cloud';
      if (loc === 'disk') return 'disk';
      if (loc === 'backup') return 'drive';
      if (loc === 'trash') return 'trash';
      var x = FS[loc] && FS[loc].x;
      return typeof x === 'string' && G[x] ? x : 'folder';
    }
    function searching() {
      return !!String(S.q || '').trim();
    }
    function recents() {
      return Object.keys(FS)
        .filter(function (id) {
          return FS[id].k === 'f' && shown(id) && !inTrash(id);
        })
        .sort(function (a, b) {
          return age(FS[a].m) - age(FS[b].m);
        })
        .slice(0, 12);
    }
    function tagged(n) {
      return Object.keys(FS).filter(function (id) {
        return FS[id].k !== 'v' && FS[id].t.indexOf(n) !== -1 && shown(id) && !inTrash(id);
      });
    }
    function baseList(loc) {
      if (loc === 'recents') return recents();
      var m = /^tag-(\d)$/.exec(loc);
      if (m) return tagged(+m[1]);
      return kids(loc);
    }
    function results() {
      var nq = norm(String(S.q).trim());
      var loc = here();
      var pool;
      if (S.scope === 'all')
        pool = Object.keys(FS).filter(function (id) {
          return FS[id].k !== 'v' && shown(id) && !inTrash(id);
        });
      else if (isVirtual(loc)) pool = baseList(loc);
      else pool = subtree(loc).slice(1).filter(shown);
      return pool.filter(function (id) {
        return norm(nameOf(id)).indexOf(nq) !== -1 || norm(kindName(id)).indexOf(nq) !== -1;
      });
    }
    function creatable() {
      var loc = here();
      if (S.view === 'columns' && S.cols.length) loc = S.cols[S.cols.length - 1];
      if (isVirtual(loc) || loc === 'trash' || inTrash(loc) || !isDir(loc)) return null;
      return loc;
    }

    /* ---------- order, groups ---------- */

    function ascending(key) {
      return key === 'name' || key === 'kind' ? S.dir === 1 : S.dir === -1;
    }
    function sorted(ids, key, dir) {
      key = key || S.sort;
      dir = dir || S.dir;
      return ids.slice().sort(function (a, b) {
        var r = 0;
        if (key === 'name') {
          var da = isDir(a);
          var db = isDir(b);
          if (da !== db) return da ? -1 : 1;
          r = collator.compare(nameOf(a), nameOf(b));
        } else if (key === 'date') r = age(FS[a].m) - age(FS[b].m);
        else if (key === 'size') r = (isDir(b) ? -1 : FS[b].s) - (isDir(a) ? -1 : FS[a].s);
        else if (key === 'kind') r = collator.compare(kindName(a), kindName(b));
        if (!r) r = collator.compare(nameOf(a), nameOf(b));
        return r * dir;
      });
    }
    function groupKey(id) {
      if (S.group === 'kind') {
        var c = cat(id);
        return ['k' + c, CATS.indexOf(c), T.cats[c]];
      }
      if (S.group === 'date') {
        var d = Math.floor(FS[id].m / 10000);
        var i = d === 0 ? 0 : d === 1 ? 1 : d <= 7 ? 2 : d <= 30 ? 3 : 4;
        var label = fill(T.dateGroups[i], { n: num(i === 2 ? 7 : 30) });
        return ['d' + i, i, label];
      }
      if (S.group === 'size') {
        if (isDir(id)) return ['s3', 3, T.sizeGroups[3]];
        var s = FS[id].s;
        var j = s >= 1e8 ? 0 : s >= 1e6 ? 1 : 2;
        var labels = [
          fill(T.sizeGroups[0], { a: size(1e8) }),
          fill(T.sizeGroups[1], { a: size(1e6), b: size(1e8) }),
          fill(T.sizeGroups[2], { a: size(1e6) })
        ];
        return ['s' + j, j, labels[j]];
      }
      var t = FS[id].t.length ? Math.min.apply(null, FS[id].t) : 9;
      return ['t' + t, t, t === 9 ? T.noTags : T.tags[t]];
    }
    function grouped(ids) {
      if (S.group === 'none') return [{ key: 'all', label: null, ids: sorted(ids) }];
      var map = {};
      var out = [];
      ids.forEach(function (id) {
        var g = groupKey(id);
        if (!map[g[0]]) {
          map[g[0]] = { key: g[0], rank: g[1], label: g[2], ids: [] };
          out.push(map[g[0]]);
        }
        map[g[0]].ids.push(id);
      });
      out.sort(function (a, b) {
        return a.rank - b.rank;
      });
      out.forEach(function (g) {
        g.ids = sorted(g.ids);
      });
      return out;
    }
    function flat(groups) {
      return groups.reduce(function (all, g) {
        return all.concat(g.ids);
      }, []);
    }
    function withOpen(ids) {
      var out = [];
      function walk(id) {
        out.push(id);
        if (isDir(id) && S.open[id]) sorted(kids(id)).forEach(walk);
      }
      ids.forEach(walk);
      return out;
    }

    var LOC = here();
    var SEARCH = searching();
    var LIST = SEARCH ? results() : baseList(LOC);
    var GROUPED = grouped(LIST);
    var ORD = { icons: flat(GROUPED), list: withOpen(flat(GROUPED)), gallery: sorted(LIST) };
    var COLS = (function () {
      var cols = [{ folder: LOC, ids: sorted(LIST) }];
      for (var i = 0; i < S.cols.length; i++) {
        var f = S.cols[i];
        if (!FS[f] || !isDir(f) || cols[i].ids.indexOf(f) === -1) break;
        cols.push({ folder: f, ids: sorted(kids(f)) });
      }
      return cols;
    })();
    ORD.columns = COLS[COLS.length - 1].ids;
    var SEL = {};
    S.sel = S.sel.filter(function (id) {
      return FS[id];
    });
    S.sel.forEach(function (id) {
      SEL[id] = true;
    });
    var TITLE = SEARCH
      ? fill(T.searching, { q: q(String(S.q).trim()) })
      : placeName(S.view === 'columns' ? COLS[COLS.length - 1].folder : LOC);

    function isNarrow() {
      var w = desk && desk.querySelector('.fm-wide');
      return !w || !w.getClientRects().length;
    }
    function viewNow() {
      return isNarrow() ? 'list' : S.view;
    }
    function orderNow() {
      var v = viewNow();
      if (v === 'columns') {
        var ci = colOf(S.cur);
        return COLS[ci === -1 ? COLS.length - 1 : ci].ids;
      }
      return ORD[v];
    }
    function colOf(id) {
      for (var i = COLS.length - 1; i >= 0; i--) if (COLS[i].ids.indexOf(id) !== -1) return i;
      return -1;
    }

    /* ---------- state changes ---------- */

    function noteInto(s, n) {
      var id = (s.noteN || 0) + 1;
      n.id = id;
      s.noteN = id;
      s.note = n;
      ctx.later(5200, function (st) {
        if (st.note && st.note.id === id) st.note = null;
      });
    }
    function note(n) {
      ctx.set(function (s) {
        noteInto(s, n);
      });
    }
    function calm(s) {
      s.ctx = null;
      s.pop = null;
    }
    function go(loc, pickId) {
      if (!loc) return;
      ctx.set(function (s) {
        var hist = s.hist.slice(0, s.at + 1);
        if (hist[hist.length - 1] !== loc) hist.push(loc);
        if (hist.length > 40) hist = hist.slice(hist.length - 40);
        s.hist = hist;
        s.at = hist.length - 1;
        s.sel = pickId ? [pickId] : [];
        s.anchor = pickId || null;
        s.cur = pickId || null;
        s.cols = [];
        s.open = {};
        s.q = '';
        s.rename = null;
        calm(s);
        s.focus = pickId ? '@' + pickId : 'pane';
      });
    }
    function step(d) {
      var at = S.at + d;
      if (at < 0 || at >= S.hist.length) return;
      var from = here();
      ctx.set(function (s) {
        s.at = at;
        var back = d < 0 && FS[from] && FS[from].p === s.hist[at] ? from : null;
        s.sel = back ? [back] : [];
        s.anchor = s.cur = back;
        s.cols = [];
        s.open = {};
        s.q = '';
        s.rename = null;
        calm(s);
        s.focus = back ? '@' + back : 'pane';
      });
    }
    function up() {
      var loc = here();
      if (isVirtual(loc) || !FS[loc] || !FS[loc].p) return;
      go(FS[loc].p, loc);
    }
    function pick(id, e) {
      if (e && e.detail === 1) lastPick = { id: id, was: S.sel.length === 1 && S.sel[0] === id };
      var ord = orderNow();
      if (e && e.shiftKey && S.anchor && ord.indexOf(S.anchor) !== -1 && ord.indexOf(id) !== -1) {
        var a = ord.indexOf(S.anchor);
        var b = ord.indexOf(id);
        ctx.set({ sel: ord.slice(Math.min(a, b), Math.max(a, b) + 1), cur: id, ctx: null, pop: null });
        return;
      }
      if (e && (e.metaKey || e.ctrlKey)) {
        var sel = SEL[id]
          ? S.sel.filter(function (x) {
              return x !== id;
            })
          : S.sel.concat([id]);
        ctx.set({ sel: sel, anchor: id, cur: id, ctx: null, pop: null });
        return;
      }
      if (S.sel.length === 1 && S.sel[0] === id && S.cur === id && S.anchor === id) return;
      ctx.set({ sel: [id], anchor: id, cur: id, ctx: null, pop: null });
    }
    function colPick(i, id, e) {
      if (e && e.detail === 1) lastPick = { id: id, was: S.sel.length === 1 && S.sel[0] === id };
      var cols = S.cols.slice(0, i);
      if (isDir(id)) cols.push(id);
      if (S.sel.length === 1 && S.sel[0] === id && cols.join('/') === S.cols.join('/')) return;
      ctx.set({ cols: cols, sel: [id], anchor: id, cur: id, focus: '@' + id, ctx: null, pop: null });
    }
    function selectAll() {
      var ord = orderNow();
      ctx.set({ sel: ord.slice(), anchor: ord[0] || null, cur: ord[ord.length - 1] || null, focus: 'pane' });
    }
    function open(id) {
      if (!FS[id]) return;
      if (isDir(id)) {
        go(id);
        return;
      }
      if (FS[id].k === 'a') {
        note({ k: 'opening', ids: [id] });
        return;
      }
      openQL(id);
    }
    function openSel() {
      if (S.sel.length) open(S.cur && SEL[S.cur] ? S.cur : S.sel[0]);
    }
    function openQL(id) {
      id = id || (S.cur && SEL[S.cur] ? S.cur : S.sel[0]);
      if (!FS[id]) return;
      var ord = orderNow();
      var list =
        S.sel.length > 1 && SEL[id]
          ? ord.filter(function (x) {
              return SEL[x];
            })
          : ord.slice();
      if (list.indexOf(id) === -1) list = [id];
      ctx.set(function (s) {
        s.ql = id;
        s.qlList = list;
        s.play = false;
        calm(s);
        s.rename = null;
        if (!SEL[id]) {
          s.sel = [id];
          s.anchor = s.cur = id;
        }
        s.focus = 'fm-ql';
      });
    }
    function closeQL() {
      var id = S.ql;
      ctx.set({ ql: null, qlList: [], play: false, focus: '@' + id });
    }
    function qlStep(d) {
      var list = S.qlList.filter(function (x) {
        return FS[x];
      });
      var i = list.indexOf(S.ql);
      var j = i + d;
      if (i === -1 || j < 0 || j >= list.length) return;
      var id = list[j];
      var many = S.sel.length > 1;
      ctx.set(function (s) {
        s.ql = id;
        s.play = false;
        if (!many) {
          s.sel = [id];
          s.anchor = s.cur = id;
        } else s.cur = id;
        s.focus = 'fm-ql';
      });
    }
    function openInfo(id) {
      id = id || (S.sel.length ? (S.cur && SEL[S.cur] ? S.cur : S.sel[0]) : isVirtual(LOC) ? null : LOC);
      if (!id || !FS[id]) return;
      ctx.set(function (s) {
        s.info = id;
        calm(s);
        s.focus = 'fm-info';
      });
    }
    function rename(id) {
      id = id || (S.sel.length === 1 ? S.sel[0] : null);
      if (!id || !FS[id] || FS[id].k === 'v') return;
      if (FS[id].lock) {
        note({ k: 'locked', ids: [id] });
        return;
      }
      ctx.set(function (s) {
        s.rename = { id: id, v: null, err: null, arg: null, fresh: true };
        s.sel = [id];
        s.anchor = s.cur = id;
        calm(s);
        s.ql = null;
        s.focus = 'rn';
      });
    }
    function validate(id, v) {
      if (!v) return ['empty'];
      if (v.charAt(0) === '.') return ['dot'];
      if (/[:/]/.test(v)) return ['char'];
      if (nameTaken(FS[id].p, v, id)) return ['taken', v];
      return null;
    }
    function commitRename(fromBlur) {
      var r = S.rename;
      if (!r || !FS[r.id]) return;
      var id = r.id;
      var cur = nameOf(id);
      var v = String(r.v == null ? cur : r.v).trim();
      var err = validate(id, v);
      if (err) {
        if (fromBlur)
          ctx.set(function (s) {
            s.rename = null;
            noteInto(s, { k: 'badName', err: err[0], arg: err[1] || '' });
          });
        else ctx.set({ rename: { id: id, v: r.v, err: err[0], arg: err[1] || null, fresh: false }, focus: 'rn' });
        return;
      }
      if (v === cur) {
        ctx.set({ rename: null, focus: fromBlur ? null : '@' + id });
        return;
      }
      ctx.set(function (s) {
        freeze(id);
        s.undo.push({ t: 'rename', id: id, before: FS[id].n == null ? null : FS[id].n });
        FS[id].n = v;
        s.rename = null;
        if (!fromBlur) s.focus = '@' + id;
      });
    }
    function newFolder() {
      var target = creatable();
      if (!target) return;
      ctx.set(function (s) {
        var n = 1;
        while (nameTaken(target, n === 1 ? T.untitled : fill(T.untitledN, { n: num(n) }))) n++;
        var id = 'n' + ++s.seq;
        FS[id] = { p: target, k: 'd', s: 0, c: NOW, m: NOW, t: [], x: '', nf: n };
        s.undo.push({ t: 'new', ids: [id] });
        s.sel = [id];
        s.anchor = s.cur = id;
        s.q = '';
        calm(s);
        s.ql = null;
        s.rename = { id: id, v: null, err: null, arg: null, fresh: true };
        s.focus = 'rn';
      });
    }
    function cloneTree(s, src, parent, n) {
      var o = FS[src];
      var children = kidsNow(src);
      var id = 'n' + ++s.seq;
      FS[id] = {
        p: parent,
        k: o.k === 'v' ? 'd' : o.k,
        s: o.s,
        c: NOW,
        m: o.m,
        t: o.t.slice(),
        x: o.x,
        e: o.e,
        cp: { of: src, n: n }
      };
      children.forEach(function (k) {
        cloneTree(s, k, id, 0);
      });
      return id;
    }
    function usable(ids) {
      return ids.filter(function (id) {
        return FS[id] && FS[id].k !== 'v' && !inTrash(id);
      });
    }
    function duplicate(ids) {
      ids = usable(ids || S.sel);
      if (!ids.length) return;
      ctx.set(function (s) {
        var made = ids.map(function (id) {
          var p = FS[id].p;
          var n = 1;
          while (nameTaken(p, copyName(nameOf(id), n, isDir(id)))) n++;
          return cloneTree(s, id, p, n);
        });
        s.undo.push({ t: 'new', ids: made });
        s.sel = made;
        s.anchor = made[0];
        s.cur = made[made.length - 1];
        calm(s);
        s.focus = '@' + s.cur;
      });
    }
    function compress(ids) {
      ids = usable(ids || S.sel);
      if (!ids.length) return;
      var token = (S.noteN || 0) + 1;
      ctx.set(function (s) {
        calm(s);
        s.noteN = token;
        s.note = null;
        s.busy = { ids: ids.slice(), n: token, at: Date.now() };
      });
      ctx.later(ctx.live ? 1050 : 0, function (s) {
        if (!s.busy || s.busy.n !== token) return;
        s.busy = null;
        var alive = ids.filter(function (id) {
          return FS[id];
        });
        if (!alive.length) return;
        var p = FS[alive[0]].p;
        var count = 0;
        var bytes = 0;
        alive.forEach(function (id) {
          var t = subtree(id);
          count += t.length;
          bytes += treeSize(id);
        });
        var zid = 'n' + ++s.seq;
        FS[zid] = {
          p: p,
          k: 'f',
          s: Math.max(180, Math.round(bytes * 0.62)),
          c: NOW,
          m: NOW,
          t: [],
          x: count,
          e: 'zip',
          zp: { of: alive, n: 1 }
        };
        var k = 1;
        while (nameTaken(p, nameOf(zid), zid)) FS[zid].zp.n = ++k;
        s.undo.push({ t: 'new', ids: [zid] });
        s.sel = [zid];
        s.anchor = s.cur = zid;
        s.focus = '@' + zid;
        noteInto(s, { k: 'zipped', ids: [zid] });
      });
    }
    function toTrash(ids) {
      ids = (ids || S.sel).filter(function (id) {
        return FS[id] && FS[id].k !== 'v' && !inTrash(id);
      });
      var locked = ids.filter(function (id) {
        return FS[id].lock;
      });
      ids = ids.filter(function (id) {
        return !FS[id].lock;
      });
      if (!ids.length) {
        if (locked.length) note({ k: 'locked', ids: [locked[0]] });
        return;
      }
      ctx.set(function (s) {
        var from = {};
        ids.forEach(function (id) {
          from[id] = FS[id].p;
          FS[id].f = FS[id].p;
          FS[id].p = 'trash';
        });
        s.undo.push({ t: 'trash', from: from });
        s.sel = [];
        s.anchor = s.cur = null;
        calm(s);
        s.ql = null;
        s.rename = null;
        if (
          s.info &&
          (ids.indexOf(s.info) !== -1 ||
            ids.some(function (id) {
              return inside(id, s.info);
            }))
        )
          s.info = null;
        noteInto(s, { k: 'trashed', ids: ids, undo: true });
        s.focus = 'pane';
      });
    }
    function move(ids, target) {
      ids = ids.filter(function (id) {
        return FS[id] && FS[id].k !== 'v' && id !== target && !inside(id, target) && FS[id].p !== target;
      });
      if (!ids.length || !FS[target]) return;
      if (target === 'trash') {
        toTrash(ids);
        return;
      }
      ctx.set(function (s) {
        var from = {};
        var fs = {};
        ids.forEach(function (id) {
          from[id] = FS[id].p;
          if (FS[id].f) fs[id] = FS[id].f;
          FS[id].p = target;
          delete FS[id].f;
        });
        s.undo.push({ t: 'move', from: from, fs: fs });
        s.sel = s.sel.filter(function (id) {
          return ids.indexOf(id) === -1;
        });
        if (s.clip && s.clip.cut) s.clip = null;
        calm(s);
        noteInto(s, { k: 'moved', ids: ids, to: target, undo: true });
      });
    }
    function putBack(ids) {
      ids = (ids || S.sel).filter(function (id) {
        return FS[id] && FS[id].p === 'trash';
      });
      if (!ids.length) return;
      ctx.set(function (s) {
        var from = {};
        var fs = {};
        ids.forEach(function (id) {
          from[id] = 'trash';
          fs[id] = FS[id].f;
          var to = FS[id].f && FS[FS[id].f] && !inTrash(FS[id].f) ? FS[id].f : 'desktop';
          FS[id].p = to;
          delete FS[id].f;
        });
        s.undo.push({ t: 'move', from: from, fs: fs });
        s.sel = [];
        s.anchor = s.cur = null;
        calm(s);
        noteInto(s, { k: 'restored', ids: ids, undo: true });
        s.focus = 'pane';
      });
    }
    function removeTree(s, id) {
      if (!FS[id]) return;
      var all = subtree(id);
      all.forEach(function (k) {
        freeze(k);
      });
      all.forEach(function (k) {
        delete FS[k];
      });
      s.sel = s.sel.filter(function (k) {
        return FS[k];
      });
      if (s.clip)
        s.clip.ids = s.clip.ids.filter(function (k) {
          return FS[k];
        });
      if (s.info && !FS[s.info]) s.info = null;
      if (s.ql && !FS[s.ql]) s.ql = null;
      if (s.rename && !FS[s.rename.id]) s.rename = null;
    }
    function erase(ids, kind) {
      ctx.set(function (s) {
        var freed = 0;
        ids.forEach(function (id) {
          freed += treeSize(id);
        });
        var count = ids.length;
        ids.forEach(function (id) {
          removeTree(s, id);
        });
        s.alert = null;
        s.sel = [];
        s.anchor = s.cur = null;
        noteInto(s, kind === 'empty' ? { k: 'emptied', size: freed } : { k: 'deleted', n: count });
        s.focus = 'pane';
      });
    }
    function undo() {
      var u = S.undo[S.undo.length - 1];
      if (!u) {
        note({ k: 'nothing' });
        return;
      }
      ctx.set(function (s) {
        s.undo.pop();
        var back = [];
        if (u.t === 'trash' || u.t === 'move')
          Object.keys(u.from).forEach(function (id) {
            if (!FS[id] || !FS[u.from[id]]) return;
            FS[id].p = u.from[id];
            if (u.fs && u.fs[id]) FS[id].f = u.fs[id];
            else delete FS[id].f;
            back.push(id);
          });
        if (u.t === 'rename' && FS[u.id]) {
          freeze(u.id);
          if (u.before == null) delete FS[u.id].n;
          else FS[u.id].n = u.before;
          back.push(u.id);
        }
        if (u.t === 'new')
          u.ids.forEach(function (id) {
            removeTree(s, id);
          });
        if (u.t === 'tag')
          Object.keys(u.before).forEach(function (id) {
            if (!FS[id]) return;
            FS[id].t = u.before[id].slice();
            back.push(id);
          });
        if (u.t === 'eject') s.ejected = false;
        s.rename = null;
        calm(s);
        var loc = here();
        var visible = back.filter(function (id) {
          return FS[id] && (FS[id].p === loc || isVirtual(loc));
        });
        s.sel = visible;
        s.anchor = visible[0] || null;
        s.cur = visible[visible.length - 1] || null;
        noteInto(s, { k: 'undone', a: u.t });
        s.focus = visible.length ? '@' + visible[0] : 'pane';
      });
    }
    function toggleTag(ids, n, keep) {
      ids = (ids || S.sel).filter(function (id) {
        return FS[id] && FS[id].k !== 'v';
      });
      if (!ids.length) return;
      var all = ids.every(function (id) {
        return FS[id].t.indexOf(n) !== -1;
      });
      ctx.set(function (s) {
        var before = {};
        ids.forEach(function (id) {
          before[id] = FS[id].t.slice();
          var t = FS[id].t.filter(function (x) {
            return x !== n;
          });
          if (!all) t.push(n);
          t.sort();
          FS[id].t = t;
        });
        s.undo.push({ t: 'tag', before: before });
        if (!keep) calm(s);
      });
    }
    function copyClip(cut) {
      var ids = usable(S.sel);
      if (!ids.length) return;
      ctx.set(function (s) {
        s.clip = { ids: ids, cut: !!cut };
        calm(s);
        noteInto(s, { k: cut ? 'cut' : 'copied', ids: ids });
      });
    }
    function paste() {
      var c = S.clip;
      var target = creatable();
      if (!c || !target) return;
      var ids = c.ids.filter(function (id) {
        return FS[id] && id !== target && !inside(id, target);
      });
      if (!ids.length) return;
      if (c.cut) {
        move(ids, target);
        return;
      }
      ctx.set(function (s) {
        var made = ids.map(function (id) {
          var nm = nameOf(id);
          var n = 0;
          if (nameTaken(target, nm)) {
            n = 1;
            while (nameTaken(target, copyName(nm, n, isDir(id)))) n++;
          }
          return cloneTree(s, id, target, n);
        });
        s.undo.push({ t: 'new', ids: made });
        s.sel = made;
        s.anchor = made[0];
        s.cur = made[made.length - 1];
        calm(s);
        noteInto(s, { k: 'pasted', ids: made });
        s.focus = '@' + made[0];
      });
    }
    function eject() {
      ctx.set(function (s) {
        s.ejected = true;
        s.undo.push({ t: 'eject' });
        if (rootOf(here()) === 'backup' || s.hist[s.at] === 'backup') {
          s.hist = s.hist.slice(0, s.at + 1).concat(['home']);
          s.at = s.hist.length - 1;
          s.sel = [];
        }
        noteInto(s, { k: 'ejected', ids: ['backup'] });
      });
    }
    function askAlert(kind, ids) {
      ctx.set(function (s) {
        calm(s);
        s.alert = { k: kind, ids: ids || [] };
        s.opener = 'pane';
        s.focus =
          kind === 'goto'
            ? 'goto-v'
            : kind === 'help'
              ? 'al-ok'
              : kind === 'plan'
                ? 'plan-' + Math.max(s.planPick || 0, s.plan == null ? 0 : s.plan + 1)
                : 'al-no';
        if (kind === 'goto') {
          s.gotoV = '';
          s.gotoErr = false;
        }
      });
    }
    function closeAlert() {
      ctx.set({ alert: null, gotoErr: false, focus: S.opener || 'pane' });
    }
    function trashSel() {
      var ids = S.sel.filter(function (id) {
        return FS[id];
      });
      if (!ids.length) return;
      if (ids.every(inTrash)) askAlert('delete', ids);
      else toTrash(ids);
    }
    function resolvePath(v) {
      v = String(v).trim();
      if (v === '~' || v === '~/') return 'home';
      var parts = v
        .replace(/^~\/?/, '')
        .split('/')
        .map(function (x) {
          return norm(x.trim());
        })
        .filter(Boolean);
      if (!parts.length) return null;
      var starts = ['home', 'disk', 'cloud', 'backup'];
      for (var i = 0; i < starts.length; i++) {
        var at = starts[i];
        var ok = shown(at);
        for (var j = 0; ok && j < parts.length; j++) {
          var next = (CH[at] || []).filter(function (k) {
            return isDir(k) && shown(k) && norm(nameOf(k)) === parts[j];
          })[0];
          if (next) at = next;
          else ok = false;
        }
        if (ok) return at;
      }
      if (parts.length === 1) {
        var any = Object.keys(FS).filter(function (k) {
          return isDir(k) && shown(k) && !inTrash(k) && norm(nameOf(k)) === parts[0];
        })[0];
        if (any) return any;
      }
      return null;
    }
    function goTo() {
      var dest = resolvePath(S.gotoV);
      if (!dest) {
        ctx.set({ gotoErr: true, focus: 'goto-v' });
        return;
      }
      ctx.set({ alert: null, gotoErr: false });
      go(dest);
    }
    function setView(i) {
      var v = VIEWS[i];
      if (!v) return;
      ctx.set(function (s) {
        s.view = v;
        calm(s);
        s.rename = null;
        if (v === 'columns') {
          // The columns open on the way to the item that is selected.
          var id = s.sel[0];
          var chain = [];
          if (id && FS[id] && !isVirtual(LOC) && inside(LOC, id)) {
            var p = FS[id].p;
            while (p && p !== LOC) {
              chain.unshift(p);
              p = FS[p].p;
            }
            if (isDir(id)) chain.push(id);
          }
          s.cols = chain;
        } else s.cols = [];
        s.focus = s.cur && SEL[s.cur] ? '@' + s.cur : s.sel[0] ? '@' + s.sel[0] : 'pane';
      });
    }
    function sortBy(key) {
      ctx.set(function (s) {
        if (s.sort === key) s.dir = -s.dir;
        else {
          s.sort = key;
          s.dir = 1;
        }
      });
    }
    function toggleOpen(id, on) {
      ctx.set(function (s) {
        var open = {};
        Object.keys(s.open).forEach(function (k) {
          open[k] = s.open[k];
        });
        open[id] = on == null ? !open[id] : on;
        s.open = open;
        s.focus = '@' + id;
      });
    }
    function moveSel(ord, delta, extend) {
      if (!ord.length) return;
      var i = S.cur ? ord.indexOf(S.cur) : -1;
      var j = i === -1 ? (delta > 0 ? 0 : ord.length - 1) : Math.max(0, Math.min(ord.length - 1, i + delta));
      var id = ord[j];
      if (extend && S.anchor && ord.indexOf(S.anchor) !== -1) {
        var a = ord.indexOf(S.anchor);
        ctx.set({ sel: ord.slice(Math.min(a, j), Math.max(a, j) + 1), cur: id, focus: '@' + id });
      } else ctx.set({ sel: [id], anchor: id, cur: id, focus: '@' + id });
    }
    function gridCols() {
      var tiles = desk ? desk.querySelectorAll('.fm-wide .fm-tile') : [];
      if (!tiles.length) return 1;
      var top = tiles[0].offsetTop;
      var n = 0;
      for (var i = 0; i < tiles.length && tiles[i].offsetTop === top; i++) n++;
      return Math.max(1, n);
    }
    function arrow(e) {
      var v = viewNow();
      var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
      var bk = rtl ? 'ArrowRight' : 'ArrowLeft';
      var k = e.key;
      if (v === 'columns') {
        var ci = colOf(S.cur);
        if (ci === -1) {
          if (COLS[0].ids.length) colPick(0, COLS[0].ids[0]);
          return;
        }
        var col = COLS[ci].ids;
        var i = col.indexOf(S.cur);
        if (k === 'ArrowDown' || k === 'ArrowUp') {
          var j = Math.max(0, Math.min(col.length - 1, i + (k === 'ArrowDown' ? 1 : -1)));
          colPick(ci, col[j]);
        } else if (k === fwd) {
          if (isDir(S.cur) && COLS[ci + 1] && COLS[ci + 1].ids.length) colPick(ci + 1, COLS[ci + 1].ids[0]);
        } else if (k === bk && ci > 0) colPick(ci - 1, COLS[ci].folder);
        return;
      }
      var ord = ORD[v];
      if (v === 'list') {
        if (k === fwd || k === bk) {
          var c = S.cur;
          if (c && isDir(c) && k === fwd && !S.open[c]) toggleOpen(c, true);
          else if (c && isDir(c) && k === bk && S.open[c]) toggleOpen(c, false);
          else if (c && k === bk && FS[c] && ord.indexOf(FS[c].p) !== -1)
            moveSel(ord, ord.indexOf(FS[c].p) - ord.indexOf(c), false);
          return;
        }
        moveSel(ord, k === 'ArrowDown' ? 1 : -1, e.shiftKey);
        return;
      }
      if (v === 'icons') {
        var n = gridCols();
        moveSel(ord, k === fwd ? 1 : k === bk ? -1 : k === 'ArrowDown' ? n : -n, e.shiftKey);
        return;
      }
      moveSel(ord, k === fwd || k === 'ArrowDown' ? 1 : -1, e.shiftKey);
    }
    function typeSelect(ch) {
      var now = Date.now();
      typed.s = now - typed.t > 900 ? ch : typed.s + ch;
      typed.t = now;
      var ord = orderNow();
      var want = norm(typed.s);
      var hit = ord.filter(function (id) {
        return norm(nameOf(id)).indexOf(want) === 0;
      })[0];
      if (hit) {
        if (viewNow() === 'columns') colPick(colOf(hit), hit);
        else ctx.set({ sel: [hit], anchor: hit, cur: hit, focus: '@' + hit });
      }
    }
    // The window's own keys are the kit's: the menus press them.
    function kit(k) {
      // Windows and the neutral look: the window keys at the end of the title bar are wn-ctl-*.
      var w = /^dv-light-(close|min|zoom)$/.exec(k);
      if (w && !MAC) k = 'wn-ctl-' + { close: 'close', min: 'min', zoom: 'max' }[w[1]];
      var b = desk && desk.querySelector('[data-k="' + k + '"]');
      if (b && !b.disabled) b.click();
    }
    function newWindow() {
      kit('dv-reopen');
      ctx.set(function (s) {
        s.ftabs = [{ id: s.ftab }];
        s.hist = ['recents'];
        s.at = 0;
        s.sel = [];
        s.anchor = s.cur = null;
        s.cols = [];
        s.q = '';
        calm(s);
        s.ql = null;
        s.info = null;
        s.focus = 'pane';
      });
    }

    /* ---------- tabs ---------- */

    function tabPlace(t) {
      if (t.id === S.ftab) return LOC;
      var l = t.hist && t.hist[t.at];
      return l && (isVirtual(l) || (FS[l] && isDir(l) && shown(l))) ? l : 'documents';
    }
    // The tab in front keeps the window's place; a tab brought to the front gives it its own.
    function keepTab(s) {
      s.ftabs = s.ftabs.map(function (t) {
        return t.id === s.ftab ? { id: t.id, hist: s.hist.slice(), at: s.at } : t;
      });
    }
    function freshView(s) {
      s.sel = [];
      s.anchor = s.cur = null;
      s.cols = [];
      s.open = {};
      s.q = '';
      s.rename = null;
      s.ql = null;
      s.info = null;
      calm(s);
    }
    function newTab() {
      if (!TABS_ON) return;
      var loc = LOC;
      ctx.set(function (s) {
        keepTab(s);
        var id = (s.ftabN || 1) + 1;
        s.ftabN = id;
        var at = 0;
        s.ftabs.forEach(function (t, i) {
          if (t.id === s.ftab) at = i + 1;
        });
        s.ftabs = s.ftabs.slice(0, at).concat([{ id: id, hist: [loc], at: 0 }], s.ftabs.slice(at));
        s.ftab = id;
        s.hist = [loc];
        s.at = 0;
        freshView(s);
        s.focus = 'pane';
      });
    }
    function pickTab(id, focus) {
      if (id === S.ftab) return;
      ctx.set(function (s) {
        keepTab(s);
        var t = s.ftabs.filter(function (x) {
          return x.id === id;
        })[0];
        if (!t) return;
        s.ftab = id;
        s.hist = (t.hist || ['documents']).slice();
        s.at = Math.min(t.at || 0, s.hist.length - 1);
        freshView(s);
        s.focus = focus || 'pane';
      });
    }
    function stepTab(d) {
      if (!MANY) return;
      var ids = S.ftabs.map(function (t) {
        return t.id;
      });
      var i = ids.indexOf(S.ftab);
      pickTab(ids[(i + d + ids.length) % ids.length]);
    }
    function closeTab(id) {
      if (!MANY) {
        kit('dv-light-close');
        return;
      }
      ctx.set(function (s) {
        keepTab(s);
        var i = 0;
        s.ftabs.forEach(function (t, j) {
          if (t.id === id) i = j;
        });
        s.ftabs = s.ftabs.filter(function (t) {
          return t.id !== id;
        });
        if (s.ftab === id) {
          var t = s.ftabs[Math.min(i, s.ftabs.length - 1)];
          s.ftab = t.id;
          s.hist = (t.hist || ['documents']).slice();
          s.at = Math.min(t.at || 0, s.hist.length - 1);
          freshView(s);
        }
        s.focus = 'pane';
      });
    }
    // The tab bar (the kit's): on a Mac once a second tab opens, on Windows always (in the title bar).
    function tabBar() {
      if (!TABS_ON || (MAC && !MANY)) return null;
      var bar = DK.tabs({
        label: T.tabs[4],
        items: S.ftabs.map(function (t) {
          return { id: String(t.id), label: placeName(tabPlace(t)) };
        }),
        active: String(S.ftab),
        onPick: function (id) {
          pickTab(+id, 'dk-tab-' + id);
        },
        onNew: newTab
      });
      if (!bar) return null;
      bar.classList.add('fm-tabs-bar');
      Array.prototype.forEach.call(bar.querySelectorAll('.dk-tab'), function (node) {
        var id = +node.getAttribute('data-k').slice(7);
        node.setAttribute('title', node.textContent);
        DK.contextMenu(node, {
          k: 'dk-tab-' + id,
          label: node.textContent,
          items: [
            { label: T.tabs[0], keys: DK.keyText('⌘T'), run: newTab },
            {
              label: T.tabs[1],
              keys: DK.keyText('⌘W'),
              run: function () {
                closeTab(id);
              }
            }
          ]
        });
      });
      return bar;
    }

    /* ---------- the keyboard ---------- */

    function closeTop() {
      if (S.alert) {
        closeAlert();
        return true;
      }
      if (S.ctx) {
        ctx.set({ ctx: null, focus: S.cur ? '@' + S.cur : 'pane' });
        return true;
      }
      if (S.pop) {
        ctx.set({ pop: null, focus: 'tb-' + (S.popAt || S.pop) });
        return true;
      }
      if (S.ql) {
        closeQL();
        return true;
      }
      if (S.info) {
        ctx.set({ info: null, focus: S.cur ? '@' + S.cur : 'pane' });
        return true;
      }
      if (SEARCH) {
        ctx.set({ q: '', focus: 'pane' });
        return true;
      }
      return false;
    }
    function onKey(e) {
      if (e.defaultPrevented) return;
      var t = e.target;
      // In the menu bar's menus (the Mac's, or the window's on Windows): the arrows go to the next menu in the
      // reading direction, with the focus on its first item.
      if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        S.dvMenu >= 0 &&
        t.closest &&
        t.closest('.dv-menubar, .wn-menubar')
      ) {
        var top = t.getRootNode();
        var mkeys = Array.prototype.filter.call(top.querySelectorAll('.dv-menubar-key, .wn-menubar-key'), function (b) {
          return b.getClientRects().length;
        });
        var at = mkeys.indexOf(top.querySelector('[data-k="dv-menu-' + S.dvMenu + '"]'));
        if (at !== -1) {
          var to = mkeys[(at + ((e.key === 'ArrowRight') !== rtl ? 1 : -1) + mkeys.length) % mkeys.length];
          e.preventDefault();
          ctx.set({ dvMenu: Number(to.getAttribute('data-k').slice(8)) });
          var first = top.querySelector(':is(.dv-menubar, .wn-menubar) .dv-menu button:not(:disabled)');
          if (first) first.focus();
        }
        return;
      }
      if (t.closest && t.closest('.dv-menubar, .wn-menubar, .dv-menu, .dv-about, .dk-win.dk-second')) return;
      var key = e.key;
      var code = e.code || '';
      var mod = e.metaKey || e.ctrlKey;
      var field = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if (key === 'Escape') {
        if (closeTop()) e.preventDefault();
        return;
      }
      if (S.alert || field) return;
      var inPane = !!(t.closest && t.closest('.fm-pane')) && t.tagName !== 'BUTTON';
      if (S.ql && !mod) {
        var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
        if (key === ' ' && (inPane || t.classList.contains('fm-ql'))) {
          e.preventDefault();
          closeQL();
        } else if (key === 'ArrowDown' || key === fwd) {
          e.preventDefault();
          qlStep(1);
        } else if (key === 'ArrowUp' || key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
          e.preventDefault();
          qlStep(-1);
        }
        return;
      }
      if (S.ctx || S.pop) return;
      // Ctrl+Tab and Ctrl+Shift+Tab: the next and the previous tab.
      if (e.ctrlKey && key === 'Tab' && MANY) {
        e.preventDefault();
        stepTab(e.shiftKey ? -1 : 1);
        return;
      }
      if (mod) {
        var hit = true;
        if (code === 'KeyT' && TABS_ON) newTab();
        else if (code === 'KeyW' && MANY) closeTab(S.ftab);
        else if ((code === 'BracketLeft' || code === 'BracketRight') && e.shiftKey && MANY)
          stepTab(code === 'BracketLeft' ? -1 : 1);
        else if (code === 'KeyN' && e.shiftKey) newFolder();
        else if (code === 'KeyN') newWindow();
        else if (code === 'KeyG' && e.shiftKey) askAlert('goto');
        else if (code === 'KeyO' || (key === 'ArrowDown' && !e.shiftKey)) openSel();
        else if (key === 'ArrowUp') up();
        else if (code === 'KeyY') openQL();
        else if (code === 'KeyI') openInfo();
        else if (code === 'KeyD') duplicate();
        else if (code === 'KeyZ') undo();
        else if (code === 'KeyA') selectAll();
        else if (code === 'KeyC') copyClip(false);
        else if (code === 'KeyX') copyClip(true);
        else if (code === 'KeyV') paste();
        else if (code === 'KeyF') ctx.set({ find: true, focus: isNarrow() ? 'fm-nq' : 'fm-q' });
        else if (code === 'KeyW') kit('dv-light-close');
        else if (code === 'KeyM') kit('dv-light-min');
        else if (code === 'BracketLeft') step(-1);
        else if (code === 'BracketRight') step(1);
        else if (key === 'Backspace' && e.shiftKey) {
          if (kids('trash').length) askAlert('empty');
        } else if (key === 'Backspace') trashSel();
        else if (/^Digit[1-4]$/.test(code) && !isNarrow()) setView(+code.slice(5) - 1);
        else if (code === 'KeyP' && e.altKey) ctx.set({ pathBar: !S.pathBar });
        else if (code === 'KeyS' && e.altKey) ctx.set({ sideBar: !S.sideBar });
        else hit = false;
        if (hit) e.preventDefault();
        return;
      }
      if (!inPane) return;
      if (key === ' ') {
        e.preventDefault();
        openQL();
      } else if (key === 'Enter') {
        if (S.sel.length === 1) {
          e.preventDefault();
          rename(S.sel[0]);
        }
      } else if (/^Arrow/.test(key)) {
        e.preventDefault();
        arrow(e);
      } else if (key === 'Home' || key === 'End') {
        var ord = orderNow();
        if (!ord.length) return;
        e.preventDefault();
        var id = key === 'Home' ? ord[0] : ord[ord.length - 1];
        ctx.set({ sel: [id], anchor: id, cur: id, focus: '@' + id });
      } else if (key === 'ContextMenu' || (key === 'F10' && e.shiftKey)) {
        e.preventDefault();
        var cur = S.cur && SEL[S.cur] ? S.cur : S.sel[0];
        var node = cur && desk.querySelector('[data-id="' + cur + '"][data-k]:not([hidden])');
        var nodes = cur ? desk.querySelectorAll('[data-id="' + cur + '"][data-k]') : [];
        for (var i = 0; i < nodes.length; i++) if (nodes[i].getClientRects().length) node = nodes[i];
        var r = node ? node.getBoundingClientRect() : t.getBoundingClientRect();
        openCtx(
          {
            clientX: r.left + Math.min(40, r.width / 2),
            clientY: r.top + r.height / 2,
            preventDefault: function () {}
          },
          cur || null
        );
      } else if (key.length === 1 && !e.altKey) {
        typeSelect(key);
      }
    }

    /* ---------- focus after a change ---------- */

    function inView(node) {
      var box = node.closest && node.closest('[data-scroll]');
      if (!box || box === node) return;
      var b = box.getBoundingClientRect();
      var r = node.getBoundingClientRect();
      var head = box.querySelector('thead');
      var off = head ? head.getBoundingClientRect().height : 0;
      if (r.top < b.top + off) box.scrollTop -= b.top + off - r.top + 4;
      else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 4;
      if (r.left < b.left) box.scrollLeft -= b.left - r.left + 8;
      else if (r.right > b.right) box.scrollLeft += r.right - b.right + 8;
    }
    function afterDraw() {
      if (!ctx.live) return;
      Promise.resolve().then(function () {
        if (!desk || !desk.isConnected) return;
        var r = desk.getRootNode();
        // Columns: the last one in view; the gallery's strip: the item on screen.
        var cols = desk.querySelector('.fm-cols');
        if (cols && cols.lastElementChild) inViewH(cols, cols.lastElementChild);
        var strip = desk.querySelector('.fm-strip [aria-selected="true"]');
        if (strip) inViewH(strip.parentNode, strip);
        if (S.ctx) placeMenu();
        var want = S.focus;
        if (!want) return;
        S.focus = null;
        var cands;
        if (want === 'rn') cands = r.querySelectorAll('.fm-rn');
        else if (want === 'cm-first') cands = r.querySelectorAll('.fm-ctx button:not(:disabled)');
        else if (want === 'pop-first') cands = r.querySelectorAll('.fm-pop button:not(:disabled)');
        else if (want === 'pane') cands = r.querySelectorAll('.fm-pane');
        else if (want.charAt(0) === '@') cands = r.querySelectorAll('[data-id="' + want.slice(1) + '"][data-k]');
        else cands = r.querySelectorAll('[data-k="' + want + '"]');
        for (var i = 0; i < cands.length; i++) {
          if (!cands[i].getClientRects().length) continue;
          cands[i].focus({ preventScroll: true });
          inView(cands[i]);
          if (want === 'rn' && S.rename && S.rename.fresh) {
            var v = cands[i].value;
            var be = baseExt(v, isDir(S.rename.id));
            try {
              cands[i].setSelectionRange(0, be[0].length);
            } catch (x) {
              /* not a text field */
            }
            S.rename.fresh = false;
          }
          return;
        }
        if (want.charAt(0) === '@') {
          var panes = r.querySelectorAll('.fm-pane');
          for (var j = 0; j < panes.length; j++)
            if (panes[j].getClientRects().length) {
              panes[j].focus({ preventScroll: true });
              return;
            }
        }
      });
    }
    function inViewH(box, node) {
      var b = box.getBoundingClientRect();
      var r = node.getBoundingClientRect();
      if (r.left < b.left) box.scrollLeft -= b.left - r.left + 8;
      else if (r.right > b.right) box.scrollLeft += r.right - b.right + 8;
    }
    // Tab stays inside an open window over the app.
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(
          box.querySelectorAll('button, input, select, textarea, [tabindex="0"]'),
          function (n) {
            return !n.disabled && n.getClientRects().length;
          }
        );
        if (!list.length) return;
        var a = box.getRootNode().activeElement;
        if (e.shiftKey && (a === list[0] || a === box)) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && a === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    // The arrows go through a menu's items.
    function menuKeys(box) {
      box.addEventListener('keydown', function (e) {
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(e.key) === -1) return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button'), function (n) {
          return !n.disabled;
        });
        if (!list.length) return;
        e.preventDefault();
        var i = list.indexOf(box.getRootNode().activeElement);
        var j =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? list.length - 1
              : (i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length;
        if (i === -1) j = e.key === 'ArrowUp' || e.key === 'End' ? list.length - 1 : 0;
        list[j].focus();
      });
    }

    /* ---------- drag and drop ---------- */

    function dragStart(e, id) {
      var ids = (SEL[id] ? S.sel.slice() : [id]).filter(function (x) {
        return FS[x] && FS[x].k !== 'v';
      });
      if (!ids.length || (S.rename && S.rename.id === id)) {
        e.preventDefault();
        return;
      }
      drag.ids = ids;
      try {
        e.dataTransfer.setData('text/plain', ids.map(nameOf).join('\n'));
        e.dataTransfer.effectAllowed = 'move';
      } catch (x) {
        /* a browser without a data transfer */
      }
    }
    function canDrop(ids, target) {
      if (!ids || !ids.length) return false;
      if (/^tag-\d$/.test(target)) return true;
      if (!FS[target] || !isDir(target)) return false;
      if (target === 'trash')
        return ids.some(function (id) {
          return !inTrash(id);
        });
      if (inTrash(target)) return false;
      return (
        ids.every(function (id) {
          return id !== target && !inside(id, target);
        }) &&
        ids.some(function (id) {
          return FS[id].p !== target;
        })
      );
    }
    function dropOn(node, target) {
      node.addEventListener('dragover', function (e) {
        if (!canDrop(drag.ids, target)) return;
        e.preventDefault();
        try {
          e.dataTransfer.dropEffect = 'move';
        } catch (x) {
          /* read-only in some browsers */
        }
        node.classList.add('is-drop');
      });
      node.addEventListener('dragleave', function () {
        node.classList.remove('is-drop');
      });
      node.addEventListener('drop', function (e) {
        e.preventDefault();
        node.classList.remove('is-drop');
        var ids = drag.ids;
        drag.ids = null;
        if (!canDrop(ids, target)) return;
        var m = /^tag-(\d)$/.exec(target);
        if (m) {
          var n = +m[1];
          var need = ids.filter(function (id) {
            return FS[id].t.indexOf(n) === -1;
          });
          if (need.length) toggleTag(need, n);
        } else move(ids, target);
      });
    }

    /* ---------- the context menu ---------- */

    function openCtx(e, id) {
      e.preventDefault();
      if (!desk) return;
      var d = desk.getBoundingClientRect();
      var x = Math.round(rtl ? d.right - e.clientX : e.clientX - d.left);
      var y = Math.round(e.clientY - d.top);
      ctx.set(function (s) {
        s.ctx = { x: x, y: y, id: id || null };
        s.pop = null;
        if (s.rename) s.rename = null;
        if (id && !SEL[id]) {
          s.sel = [id];
          s.anchor = s.cur = id;
        }
        if (!id) {
          s.sel = [];
          s.anchor = s.cur = null;
        }
        s.focus = 'cm-first';
      });
    }
    function placeMenu() {
      var m = desk.querySelector('.fm-ctx');
      if (!m || !S.ctx) return;
      var d = desk.getBoundingClientRect();
      var r = m.getBoundingClientRect();
      var x = S.ctx.x;
      var y = S.ctx.y;
      if (x + r.width > d.width - 4) x = x - r.width >= 4 ? x - r.width : Math.max(4, d.width - r.width - 4);
      if (y + r.height > d.height - 4) y = y - r.height >= 30 ? y - r.height : Math.max(30, d.height - r.height - 4);
      m.style.insetInlineStart = x + 'px';
      m.style.insetBlockStart = y + 'px';
    }
    function mi(k, label, on, opts) {
      opts = opts || {};
      var b = btn('fm-mi', k, null, function () {
        if (!opts.keep) ctx.set({ ctx: null, pop: null });
        on();
      });
      b.setAttribute('role', opts.role || 'menuitem');
      if (opts.checked != null) {
        b.setAttribute('aria-checked', String(!!opts.checked));
        var c = el('span', 'fm-check', opts.checked ? '✓' : '');
        c.setAttribute('aria-hidden', 'true');
        b.appendChild(c);
      } else if (opts.glyph) b.appendChild(glyph(opts.glyph));
      b.appendChild(el('span', 'fm-mlabel', label));
      if (opts.keys) {
        var kbd = el('kbd', null, opts.keys);
        kbd.setAttribute('dir', 'ltr');
        b.appendChild(kbd);
      }
      if (opts.disabled) b.disabled = true;
      return b;
    }
    function sep() {
      var hr = el('hr');
      hr.setAttribute('role', 'separator');
      return hr;
    }
    function tagRow(ids, kp, keep) {
      var row = el('div', 'fm-tagrow');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', T.cm[14]);
      for (var n = 0; n < TAG_N; n++)
        (function (n) {
          var have = ids.filter(function (id) {
            return FS[id] && FS[id].t.indexOf(n) !== -1;
          }).length;
          var state = have === 0 ? 'false' : have === ids.length ? 'true' : 'mixed';
          var b = btn('fm-tagdot', kp + n, null, function () {
            toggleTag(ids, n, keep);
          });
          b.setAttribute('role', 'menuitemcheckbox');
          b.setAttribute('aria-checked', state);
          b.setAttribute('aria-label', T.tags[n]);
          b.setAttribute('title', T.tags[n]);
          b.setAttribute('data-tag', String(n));
          b.appendChild(glyph('check'));
          row.appendChild(b);
        })(n);
      return row;
    }
    function ctxMenu() {
      var m = S.ctx;
      var box = el('div', 'fm-ctx');
      box.setAttribute('role', 'menu');
      box.style.insetInlineStart = m.x + 'px';
      box.style.insetBlockStart = m.y + 'px';
      var list = [];
      var ids = S.sel.filter(function (id) {
        return FS[id];
      });
      var one = ids.length === 1 ? ids[0] : null;
      if (m.id && ids.length) {
        box.setAttribute('aria-label', fill(T.cm[15], { what: what(ids) }));
        if (ids.every(inTrash)) {
          list.push(
            mi('cm-back', T.cm[9], function () {
              putBack(ids);
            })
          );
          list.push(
            mi('cm-del', T.cm[10], function () {
              askAlert('delete', ids);
            })
          );
          list.push(sep());
          list.push(
            mi('cm-info', T.cm[6], function () {
              openInfo(ids[0]);
            })
          );
        } else {
          list.push(
            mi('cm-open', T.cm[0], function () {
              open(one || ids[0]);
            })
          );
          list.push(
            mi('cm-ql', fill(T.cm[1], { what: what(ids) }), function () {
              openQL(m.id);
            })
          );
          if (SEARCH || isVirtual(LOC))
            list.push(
              mi('cm-reveal', T.cm[2], function () {
                var id = one || ids[0];
                go(FS[id].p, id);
              })
            );
          list.push(sep());
          list.push(
            mi(
              'cm-rename',
              T.cm[3],
              function () {
                rename(one);
              },
              { disabled: !one }
            )
          );
          list.push(
            mi('cm-dup', T.cm[4], function () {
              duplicate(ids);
            })
          );
          list.push(
            mi('cm-zip', fill(T.cm[5], { what: what(ids) }), function () {
              compress(ids);
            })
          );
          list.push(
            mi('cm-info', T.cm[6], function () {
              openInfo(one || ids[0]);
            })
          );
          list.push(
            mi('cm-copy', fill(T.cm[7], { what: what(ids) }), function () {
              copyClip(false);
            })
          );
          list.push(sep());
          var head = el('div', 'fm-mhead', T.cm[14]);
          head.setAttribute('aria-hidden', 'true');
          list.push(head);
          list.push(tagRow(ids, 'cm-tag-'));
          list.push(sep());
          list.push(
            mi('cm-trash', T.cm[8], function () {
              toTrash(ids);
            })
          );
        }
      } else {
        box.setAttribute('aria-label', fill(T.cm[15], { what: q(TITLE) }));
        if (LOC === 'trash' && !SEARCH)
          list.push(
            mi(
              'cm-empty',
              T.cm[13],
              function () {
                askAlert('empty');
              },
              { disabled: !kids('trash').length }
            )
          );
        else {
          list.push(mi('cm-new', T.cm[11], newFolder, { disabled: !creatable() }));
          if (S.clip && S.clip.ids.length)
            list.push(mi('cm-paste', fill(T.cm[12], { what: what(S.clip.ids) }), paste, { disabled: !creatable() }));
          list.push(
            mi(
              'cm-info',
              T.cm[6],
              function () {
                openInfo(LOC);
              },
              { disabled: isVirtual(LOC) }
            )
          );
          list.push(sep());
          VIEWS.forEach(function (v, i) {
            list.push(
              mi(
                'cm-view-' + i,
                T.viewAs[i],
                function () {
                  setView(i);
                },
                { role: 'menuitemradio', checked: S.view === v }
              )
            );
          });
        }
      }
      list.forEach(function (n) {
        box.appendChild(n);
      });
      menuKeys(box);
      box.addEventListener('contextmenu', function (e) {
        e.preventDefault();
      });
      return box;
    }

    /* ---------- drawings of files ---------- */

    function icon(id) {
      var o = FS[id];
      var w = el('span', 'fm-ic');
      w.setAttribute('aria-hidden', 'true');
      if (!o) return w;
      var t = typeOf(id);
      if (t === 'volume') {
        if (id === 'disk' || id === 'backup') {
          var dr = el('span', 'fm-drive');
          if (id === 'backup') dr.setAttribute('data-ext', 'true');
          w.appendChild(dr);
        } else {
          var vol = el('span', 'fm-vol');
          vol.setAttribute('data-v', id);
          vol.appendChild(glyph(id === 'trash' ? 'trash' : 'cloud'));
          w.appendChild(vol);
        }
      } else if (t === 'folder') {
        var f = el('span', 'fm-folder');
        var x = typeof o.x === 'string' && G[o.x] ? o.x : null;
        if (x) f.appendChild(glyph(x));
        w.appendChild(f);
      } else if (t === 'app') {
        var tile = el('span', 'dv-tile dv-tile--' + appTone(o.x));
        if (H.devices && H.devices.glyph) tile.appendChild(H.devices.glyph(o.x));
        w.appendChild(tile);
      } else if (t === 'dmg') {
        w.appendChild(el('span', 'fm-disc'));
      } else if (cat(id) === 'image' && typeof o.x === 'string' && o.x) {
        var ph = el('span', 'fm-photo');
        if (SHAPES[o.x]) ph.setAttribute('data-shape', SHAPES[o.x]);
        ph.appendChild(art(o.x));
        w.appendChild(ph);
      } else {
        w.classList.add('fm-ic--doc');
        var c = cat(id);
        var page = el('span', 'fm-doc');
        page.setAttribute('data-cat', c);
        if (c === 'text' || c === 'code' || c === 'doc' || c === 'pdf' || c === 'other')
          page.setAttribute('data-lines', 'true');
        if (c === 'font') {
          var aa = el('span', 'fm-doc-aa', 'Aa');
          page.appendChild(aa);
        }
        var ty = TYPES[t];
        var band = el('span', 'fm-doc-band', ty ? ty[1] : extOf(nameOf(id)).toUpperCase().slice(0, 4));
        if (ty) band.setAttribute('data-tone', ty[2]);
        page.appendChild(band);
        w.appendChild(page);
      }
      if (o.lock) {
        var lk = el('span', 'fm-lockb');
        lk.appendChild(glyph('lock'));
        w.appendChild(lk);
      }
      return w;
    }
    function appTone(x) {
      return (
        {
          files: 'primary',
          browser: 'info',
          mail: 'secondary',
          messages: 'success',
          music: 'danger',
          photos: 'warning',
          calendar: 'danger',
          notes: 'warning',
          settings: 'neutral'
        }[x] || 'primary'
      );
    }
    function art(x) {
      var a = el('span', 'fm-art');
      a.setAttribute('data-art', x);
      return a;
    }
    function dots(id) {
      var box = el('span', 'fm-tdots');
      (FS[id].t || []).forEach(function (n) {
        var d = el('span', 'fm-dot');
        d.setAttribute('data-tag', String(n));
        box.appendChild(d);
      });
      if (FS[id].t.length) {
        box.setAttribute('role', 'img');
        box.setAttribute(
          'aria-label',
          FS[id].t
            .map(function (n) {
              return T.tags[n];
            })
            .join(T.status[2])
        );
      } else box.setAttribute('aria-hidden', 'true');
      return box;
    }
    function lines(n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push(el('span', 'fm-ln'));
      return out;
    }
    // A file's own picture: an image, a PDF page, a sheet, slides, text, audio, a font, or its icon.
    function preview(id) {
      var o = FS[id];
      var c = cat(id);
      var x = o && o.x;
      var pv;
      if (c === 'image' && typeof x === 'string' && x) {
        pv = el('div', 'fm-pv');
        if (SHAPES[x]) pv.setAttribute('data-shape', SHAPES[x]);
        pv.appendChild(art(x));
      } else if (c === 'pdf' || (c === 'doc' && T.docs[x])) {
        pv = el('div', 'fm-pv fm-paper');
        pv.setAttribute('data-shape', 'page');
        var p = c === 'pdf' ? T.pdfs[x] || T.pdfs.report : null;
        if (p) {
          var head = el('div', 'fm-bandh');
          head.appendChild(el('h4', null, p[0]));
          head.appendChild(el('i'));
          pv.appendChild(head);
          pv.appendChild(el('p', null, p[1]));
          if (x === 'report') {
            var chart = el('div', 'fm-chart');
            [42, 58, 50, 72, 66, 88].forEach(function (h) {
              var bar = el('span');
              bar.style.blockSize = h + '%';
              chart.appendChild(bar);
            });
            pv.appendChild(el('b', null, p[2]));
            pv.appendChild(chart);
            pv.appendChild(el('b', null, p[3]));
            lines(4).forEach(function (n) {
              pv.appendChild(n);
            });
          } else if (x === 'invoice' || x === 'bill') {
            var rows = el('ul', 'fm-rows');
            var amounts = x === 'invoice' ? [6500, 9800] : [1240, 386];
            [p[2], p[3]].forEach(function (label, i) {
              var li = el('li');
              li.appendChild(el('span', null, label));
              li.appendChild(el('span', null, num(amounts[i]) + ' ' + (x === 'bill' && i === 0 ? 'kWh' : T.currency)));
              rows.appendChild(li);
            });
            var tot = el('li');
            tot.appendChild(el('span', null, T.total));
            tot.appendChild(
              el(
                'span',
                null,
                num(x === 'invoice' ? (amounts[0] + amounts[1]) * 1.15 : 386, { maximumFractionDigits: 0 }) +
                  ' ' +
                  T.currency
              )
            );
            rows.appendChild(tot);
            pv.appendChild(rows);
            lines(3).forEach(function (n) {
              pv.appendChild(n);
            });
          } else if (x === 'guide') {
            pv.appendChild(el('b', null, p[2]));
            var sw = el('div', 'fm-swatches');
            ['primary', 'secondary', 'warning', 'success'].forEach(function (tone) {
              var s = el('span');
              s.style.background = 'var(--color-' + tone + ')';
              sw.appendChild(s);
            });
            pv.appendChild(sw);
            pv.appendChild(el('b', null, p[3]));
            lines(5).forEach(function (n) {
              pv.appendChild(n);
            });
          } else if (x === 'resume') {
            pv.appendChild(el('span', 'fm-photo-ph'));
            pv.appendChild(el('b', null, p[2]));
            lines(4).forEach(function (n) {
              pv.appendChild(n);
            });
            pv.appendChild(el('b', null, p[3]));
            lines(3).forEach(function (n) {
              pv.appendChild(n);
            });
          } else {
            pv.appendChild(el('b', null, p[2]));
            lines(5).forEach(function (n) {
              pv.appendChild(n);
            });
            pv.appendChild(el('b', null, p[3]));
            lines(4).forEach(function (n) {
              pv.appendChild(n);
            });
          }
        } else {
          var d = T.docs[x];
          pv.appendChild(el('h4', null, d[0]));
          pv.appendChild(el('p', null, d[1]));
          lines(9).forEach(function (n) {
            pv.appendChild(n);
          });
        }
      } else if (c === 'sheet' && T.sheets[x]) {
        var sd = T.sheets[x];
        pv = el('div', 'fm-pv fm-sheet');
        pv.appendChild(el('h4', null, sd[0]));
        var table = el('table');
        var hr = el('tr');
        sd[1].forEach(function (h) {
          hr.appendChild(el('th', null, h));
        });
        table.appendChild(hr);
        sd[2].forEach(function (label, i) {
          var tr = el('tr');
          tr.appendChild(el('td', null, label));
          (SHEETS[x][i] || []).forEach(function (v, j) {
            tr.appendChild(el('td', null, PCT[x] && j === 1 ? num(v, { style: 'percent' }) : num(v)));
          });
          table.appendChild(tr);
        });
        pv.appendChild(table);
        var tabs = el('div', 'fm-tabs');
        tabs.appendChild(el('span', null, T.sheetTab));
        pv.appendChild(tabs);
      } else if (c === 'slides' && T.slides[x]) {
        pv = el('div', 'fm-pv fm-slide');
        pv.setAttribute('data-shape', 'slide');
        pv.appendChild(el('h4', null, T.slides[x][0]));
        pv.appendChild(el('p', null, T.slides[x][1]));
        pv.appendChild(el('small', null, fill(T.ql[9], { i: num(1), n: num(12) })));
      } else if ((c === 'text' || c === 'code') && T.texts[x]) {
        pv = el('pre', 'fm-pv fm-text');
        pv.setAttribute('data-shape', 'fill');
        if (c === 'code') {
          pv.setAttribute('data-code', 'true');
          pv.setAttribute('dir', 'ltr');
          T.texts[x].forEach(function (line) {
            var isNote = /^\s*(\/\/|\/\*|<!--)/.test(line);
            pv.appendChild(isNote ? el('span', 'fm-c', line + '\n') : document.createTextNode(line + '\n'));
          });
        } else {
          pv.setAttribute('dir', 'auto');
          pv.textContent = T.texts[x].join('\n');
        }
      } else if (c === 'audio' && T.audio[x]) {
        pv = el('div', 'fm-pv fm-audio');
        pv.setAttribute('data-play', S.play && S.ql === id ? 'true' : 'false');
        var wave = el('div', 'fm-wave');
        wave.setAttribute('aria-hidden', 'true');
        WAVE.forEach(function (h, i) {
          var bar = el('i');
          bar.style.blockSize = h + '%';
          bar.style.animationDelay = (i % 6) * -0.15 + 's';
          wave.appendChild(bar);
        });
        pv.appendChild(wave);
        pv.appendChild(el('strong', null, T.audio[x][0]));
        var secs = AUDIO[x] || 0;
        pv.appendChild(
          el(
            'span',
            null,
            T.audio[x][1] + ' · ' + num(Math.floor(secs / 60)) + ':' + num(secs % 60, { minimumIntegerDigits: 2 })
          )
        );
        if (S.ql === id) {
          var playing = !!S.play;
          var pl = ibtn('fm-play', 'ql-play', playing ? 'pause' : 'play', playing ? T.ql[11] : T.ql[10], function () {
            ctx.set({ play: !S.play, focus: 'ql-play' });
          });
          pl.setAttribute('aria-pressed', String(playing));
          pv.appendChild(pl);
        }
      } else if (c === 'font') {
        pv = el('div', 'fm-pv fm-fontpv');
        pv.setAttribute('data-shape', 'fill');
        pv.appendChild(el('strong', null, T.fontSample[0]));
        pv.appendChild(el('span', null, (T.fonts[x] || nameOf(id)) + ' — ' + T.fontSample[1]));
      } else {
        pv = el('div', 'fm-pv');
        pv.setAttribute('data-shape', 'icon');
        pv.appendChild(icon(id));
        pv.appendChild(el('p', null, caption(id)));
      }
      pv.setAttribute('role', 'img');
      pv.setAttribute('aria-label', fill(T.ql[15], { name: nameOf(id) }));
      return pv;
    }
    function caption(id) {
      var t = typeOf(id);
      if (t === 'app')
        return (
          fill(T.ql[5], { s: size(FS[id].s) }) + ' · ' + fill(T.ql[12], { v: num(1.4, { minimumFractionDigits: 1 }) })
        );
      if (t === 'zip') return fill(T.ql[6], { items: plural(T.itemsOf, typeof FS[id].x === 'number' ? FS[id].x : 1) });
      if (t === 'dmg') return fill(T.ql[13], { s: size(FS[id].s) });
      if (t === 'volume') return fill(T.ql[14], { s: size(free(id)) });
      if (t === 'folder') return fill(T.ql[7], { items: plural(T.itemsOf, kids(id).length) });
      return kindName(id) + ' · ' + size(FS[id].s);
    }
    function stage(id) {
      var s = el('div', 'fm-stage');
      s.appendChild(preview(id));
      return s;
    }
    function sizeText(id) {
      return isDir(id) ? '--' : size(FS[id].s);
    }
    function facts(id, rows) {
      var dl = el('dl', 'fm-facts');
      rows.forEach(function (r) {
        dl.appendChild(el('dt', null, r[0]));
        var dd = el('dd');
        if (typeof r[1] === 'string') dd.appendChild(bdi(r[1]));
        else dd.appendChild(r[1]);
        dl.appendChild(dd);
      });
      return dl;
    }
    function whereText(id) {
      return pathOf(FS[id] ? FS[id].p : id)
        .map(nameOf)
        .join(' › ');
    }

    /* ---------- items in the views ---------- */

    var TAB = (function () {
      if (S.cur && SEL[S.cur]) return S.cur;
      if (S.sel.length) return S.sel[0];
      return null;
    })();
    // The one item of a view in the Tab order: the selection's, or the first.
    function tabFor(order) {
      return TAB && order.indexOf(TAB) !== -1 ? TAB : order[0];
    }

    function nameNode(id, p) {
      if (S.rename && S.rename.id === id) return renameInput(id, p);
      var n = el('span', 'fm-name');
      n.appendChild(bdi(nameOf(id)));
      return n;
    }
    function renameInput(id, p) {
      var r = S.rename;
      var wrap = el('span', 'fm-rnwrap');
      var inp = el('input', 'fm-rn');
      inp.type = 'text';
      inp.value = r.v != null ? r.v : nameOf(id);
      inp.setAttribute('data-k', 'rn-' + p);
      inp.setAttribute('aria-label', T.rename);
      inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('dir', 'auto');
      var er = null;
      if (r.err) {
        inp.setAttribute('aria-invalid', 'true');
        er = el('span', 'fm-rnerr', fill(T.errs[r.err], { name: q(r.arg || '') }));
        er.id = 'fm-rnerr-' + p;
        er.setAttribute('role', 'alert');
        inp.setAttribute('aria-describedby', er.id);
      }
      inp.addEventListener('input', function () {
        if (S.rename && S.rename.err)
          ctx.set(function (s) {
            s.rename.v = inp.value;
            s.rename.err = null;
          });
        else
          ctx.keep(function (s) {
            if (s.rename) s.rename.v = inp.value;
          });
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitRename(false);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          ctx.set({ rename: null, focus: '@' + id });
        }
      });
      inp.addEventListener('blur', function () {
        Promise.resolve().then(function () {
          if (!inp.isConnected || !S.rename || S.rename.id !== id) return;
          commitRename(true);
        });
      });
      ['click', 'dblclick', 'pointerdown', 'mousedown'].forEach(function (ev) {
        inp.addEventListener(ev, function (e) {
          e.stopPropagation();
        });
      });
      wrap.appendChild(inp);
      if (er) wrap.appendChild(er);
      return wrap;
    }
    function bindItem(n, id, p, opts) {
      opts = opts || {};
      n.setAttribute('data-k', p + id);
      n.setAttribute('data-id', id);
      n.classList.add('fm-pick');
      if (!opts.row) n.setAttribute('role', 'option');
      n.setAttribute('aria-selected', SEL[id] ? 'true' : 'false');
      n.tabIndex = id === (opts.tab || TAB) ? 0 : -1;
      if (S.clip && S.clip.cut && S.clip.ids.indexOf(id) !== -1) n.classList.add('is-cut');
      if (!(S.rename && S.rename.id === id)) n.draggable = true;
      n.addEventListener('click', function (e) {
        if (opts.click) opts.click(e);
        else pick(id, e);
      });
      n.addEventListener('dblclick', function (e) {
        if (e.target.closest && e.target.closest('input, .fm-tri')) return;
        var onName = !!(e.target.closest && e.target.closest('.fm-name'));
        if (onName && lastPick.id === id && lastPick.was && FS[id].k !== 'v') rename(id);
        else open(id);
      });
      n.addEventListener('contextmenu', function (e) {
        openCtx(e, id);
      });
      n.addEventListener('dragstart', function (e) {
        dragStart(e, id);
      });
      n.addEventListener('dragend', function () {
        drag.ids = null;
      });
      if (isDir(id)) dropOn(n, id);
      return n;
    }
    function enter(node, slot, i) {
      var t = since(slot, VIEWKEY);
      if (t > 420) return;
      node.classList.add('fm-in');
      node.style.animationDelay = Math.min(i * 14, 220) - t + 'ms';
    }
    var VIEWKEY = LOC + '|' + S.view + '|' + (SEARCH ? 's' : '') + '|' + S.group;

    function empty(isN) {
      var box = el('div', 'fm-empty');
      var g = 'folder';
      var title = T.empty[0];
      var sub = T.empty[4];
      if (SEARCH) {
        g = 'search';
        title = fill(T.empty[2], { q: q(String(S.q).trim()) });
        sub = '';
      } else if (LOC === 'trash') {
        g = 'trash';
        title = T.empty[1];
        sub = '';
      } else if (/^tag-/.test(LOC)) {
        g = 'tag';
        title = T.empty[3];
        sub = '';
      }
      box.appendChild(glyph(g));
      box.appendChild(el('strong', null, title));
      if (sub && !isN) box.appendChild(el('span', null, sub));
      return box;
    }

    function iconsView() {
      var wrap = el('div', 'fm-icons');
      wrap.setAttribute('role', 'listbox');
      wrap.setAttribute('aria-multiselectable', 'true');
      wrap.setAttribute('aria-label', TITLE);
      var i = 0;
      GROUPED.forEach(function (g, gi) {
        var holder = wrap;
        if (g.label) {
          holder = el('div', 'fm-group');
          holder.setAttribute('role', 'group');
          var h = el('div', 'fm-ghead', g.label);
          h.id = 'fm-g-' + gi;
          holder.setAttribute('aria-labelledby', h.id);
          holder.appendChild(h);
          wrap.appendChild(holder);
        }
        var grid = el('div', 'fm-grid');
        g.ids.forEach(function (id) {
          var tile = el('div', 'fm-tile');
          var ic = el('span', 'fm-tile-ic');
          ic.appendChild(icon(id));
          tile.appendChild(ic);
          tile.appendChild(nameNode(id, 'it'));
          if (FS[id].t.length) tile.appendChild(dots(id));
          bindItem(tile, id, 'it-', { tab: tabFor(ORD.icons) });
          enter(tile, 'icons', i++);
          grid.appendChild(tile);
        });
        holder.appendChild(grid);
      });
      return wrap;
    }

    function listView(p, isN) {
      var table = el('table', 'fm-table');
      table.setAttribute('role', 'treegrid');
      table.setAttribute('aria-multiselectable', 'true');
      table.setAttribute('aria-label', TITLE);
      var thead = el('thead');
      var hr = el('tr');
      ['name', 'date', 'size', 'kind'].forEach(function (c, i) {
        var th = el('th');
        th.setAttribute('data-col', c);
        th.setAttribute('scope', 'col');
        if (S.sort === c) th.setAttribute('aria-sort', ascending(c) ? 'ascending' : 'descending');
        var b = btn('fm-sort', p + 'sort-' + c, null, function () {
          sortBy(c);
        });
        b.appendChild(el('span', null, T.cols[i]));
        if (S.sort === c) b.appendChild(glyph(ascending(c) ? 'up' : 'down'));
        th.appendChild(b);
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tb = el('tbody');
      var n = 0;
      function row(id, level) {
        var tr = el('tr', 'fm-row');
        tr.setAttribute('aria-level', String(level));
        var dir = isDir(id);
        if (dir) tr.setAttribute('aria-expanded', S.open[id] ? 'true' : 'false');
        var td = el('td');
        td.setAttribute('data-col', 'name');
        if (S.rename && S.rename.id === id) td.className = 'is-renaming';
        var cell = el('div', 'fm-cell');
        if (level > 1) cell.style.paddingInlineStart = (level - 1) * 16 + 'px';
        if (dir) {
          var tri = btn('fm-tri', p + 'tri-' + id, null, function (e) {
            e.stopPropagation();
            toggleOpen(id);
          });
          tri.tabIndex = -1;
          tri.setAttribute('aria-expanded', S.open[id] ? 'true' : 'false');
          tri.setAttribute('aria-label', fill(T.show[S.open[id] ? 1 : 0], { name: nameOf(id) }));
          tri.addEventListener('dblclick', function (e) {
            e.stopPropagation();
          });
          tri.appendChild(glyph('tri'));
          cell.appendChild(tri);
        } else cell.appendChild(el('span', 'fm-trigap'));
        cell.appendChild(icon(id));
        cell.appendChild(nameNode(id, p.slice(0, -1)));
        if (FS[id].t.length) cell.appendChild(dots(id));
        td.appendChild(cell);
        tr.appendChild(td);
        [
          ['date', dateText(FS[id].m)],
          ['size', sizeText(id)],
          ['kind', kindName(id)]
        ].forEach(function (c) {
          var cellN = el('td', null, c[1]);
          cellN.setAttribute('data-col', c[0]);
          tr.appendChild(cellN);
        });
        bindItem(tr, id, p, { row: true, tab: tabFor(ORD.list) });
        tr.setAttribute('role', 'row');
        enter(tr, 'list' + p, n++);
        tb.appendChild(tr);
        if (dir && S.open[id])
          sorted(kids(id)).forEach(function (c) {
            row(c, level + 1);
          });
      }
      GROUPED.forEach(function (g) {
        if (g.label) {
          var gtr = el('tr', 'fm-grow');
          var gth = el('th', null, g.label);
          gth.colSpan = 4;
          gth.setAttribute('scope', 'colgroup');
          gtr.appendChild(gth);
          tb.appendChild(gtr);
        }
        g.ids.forEach(function (id) {
          row(id, 1);
        });
      });
      table.appendChild(tb);
      if (isN) table.classList.add('fm-ntable');
      return table;
    }

    function columnsView() {
      var wrap = el('div', 'fm-cols');
      var fresh = since('cols', COLS.length + '|' + LOC) < 300;
      var deepest = S.cur && SEL[S.cur] ? colOf(S.cur) : -1;
      COLS.forEach(function (c, i) {
        var col = el('div', 'fm-col');
        if (fresh && i === COLS.length - 1 && i > 0) col.classList.add('fm-new');
        col.setAttribute('role', 'listbox');
        col.setAttribute('aria-label', i === 0 ? TITLE : nameOf(c.folder));
        col.setAttribute('data-scroll', 'col-' + i);
        var next = COLS[i + 1] ? COLS[i + 1].folder : null;
        var tab = next || (i === deepest ? S.cur : null) || (i === 0 && !COLS[1] ? TAB : null);
        c.ids.forEach(function (id) {
          var r = el('div', 'fm-crow');
          r.appendChild(icon(id));
          r.appendChild(nameNode(id, 'co'));
          if (isDir(id)) r.appendChild(glyph('forward', 'fm-chev'));
          bindItem(r, id, 'co-', {
            tab: tab || c.ids[0],
            click: function (e) {
              colPick(i, id, e);
            }
          });
          var on = id === next || (i === COLS.length - 1 && SEL[id]) || (i === deepest && SEL[id]);
          r.setAttribute('aria-selected', on ? 'true' : 'false');
          if (on && i === deepest) r.classList.add('is-active');
          col.appendChild(r);
        });
        if (!c.ids.length && i === 0) col.appendChild(empty(false));
        wrap.appendChild(col);
      });
      var last = COLS[COLS.length - 1];
      var cur = S.cur && SEL[S.cur] && last.ids.indexOf(S.cur) !== -1 && !isDir(S.cur) ? S.cur : null;
      if (cur) {
        var pv = el('div', 'fm-colprev');
        pv.setAttribute('data-scroll', 'colprev');
        pv.appendChild(stage(cur));
        pv.appendChild(el('p', 'fm-pvname')).appendChild(bdi(nameOf(cur)));
        pv.appendChild(el('p', 'fm-pvsub', kindName(cur) + ' · ' + size(FS[cur].s)));
        pv.appendChild(
          facts(
            cur,
            [
              [T.info[8], dateText(FS[cur].c)],
              [T.info[9], dateText(FS[cur].m)]
            ].concat(FS[cur].t.length ? [[T.info[2], dots(cur)]] : [])
          )
        );
        pv.appendChild(
          btn('fm-btn', 'col-info', T.file[5], function () {
            openInfo(cur);
          })
        );
        wrap.appendChild(pv);
      }
      return wrap;
    }

    function galleryView() {
      var ids = ORD.gallery;
      var wrap = el('div', 'fm-gal');
      if (!ids.length) {
        wrap.appendChild(empty(false));
        return wrap;
      }
      var cur =
        S.cur && SEL[S.cur] && ids.indexOf(S.cur) !== -1
          ? S.cur
          : S.sel[0] && ids.indexOf(S.sel[0]) !== -1
            ? S.sel[0]
            : ids[0];
      var top = el('div', 'fm-gal-top');
      var st = stage(cur);
      st.addEventListener('dblclick', function () {
        open(cur);
      });
      top.appendChild(st);
      var info = el('div', 'fm-gal-info');
      info.setAttribute('data-scroll', 'galinfo');
      var nm = el('p', 'fm-pvname');
      if (S.rename && S.rename.id === cur) nm.appendChild(renameInput(cur, 'ga'));
      else nm.appendChild(bdi(nameOf(cur)));
      info.appendChild(nm);
      info.appendChild(el('p', 'fm-pvsub', kindName(cur) + ' · ' + sizeText(cur)));
      info.appendChild(
        facts(
          cur,
          [
            [T.info[8], dateText(FS[cur].c)],
            [T.info[9], dateText(FS[cur].m)],
            [T.info[7], whereText(cur)]
          ].concat(FS[cur].t.length ? [[T.info[2], dots(cur)]] : [])
        )
      );
      info.appendChild(
        btn('fm-btn', 'gal-info', T.file[5], function () {
          openInfo(cur);
        })
      );
      top.appendChild(info);
      wrap.appendChild(top);
      var strip = el('div', 'fm-strip');
      strip.setAttribute('role', 'listbox');
      strip.setAttribute('aria-label', TITLE);
      strip.setAttribute('aria-multiselectable', 'true');
      ids.forEach(function (id) {
        var th = el('div', 'fm-thumb');
        th.appendChild(icon(id));
        th.setAttribute('aria-label', nameOf(id));
        th.setAttribute('title', nameOf(id));
        bindItem(th, id, 'ga-', { tab: cur });
        if (id === cur && !S.sel.length) th.setAttribute('aria-selected', 'false');
        strip.appendChild(th);
      });
      wrap.appendChild(strip);
      return wrap;
    }

    // A rectangle dragged on the empty part of a view picks what it touches.
    function band(pane) {
      pane.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || e.fmClosed) return;
        if (e.target.closest && e.target.closest('.fm-pick, button, input, th, .fm-stage, .fm-gal-info, .fm-colprev'))
          return;
        pane.focus({ preventScroll: true });
        var x0 = e.clientX;
        var y0 = e.clientY;
        var moved = false;
        var box = null;
        var keepSel = e.shiftKey || e.metaKey || e.ctrlKey ? S.sel.slice() : [];
        var hits = [];
        var nodes = Array.prototype.slice.call(pane.querySelectorAll('.fm-pick'));
        try {
          pane.setPointerCapture(e.pointerId);
        } catch (x) {
          /* synthetic pointer */
        }
        function moveTo(ev) {
          if (!moved && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 5) return;
          if (!moved) {
            moved = true;
            box = el('div', 'fm-band');
            pane.appendChild(box);
          }
          var r = pane.getBoundingClientRect();
          var xa = Math.min(x0, ev.clientX);
          var xb = Math.max(x0, ev.clientX);
          var ya = Math.min(y0, ev.clientY);
          var yb = Math.max(y0, ev.clientY);
          box.style.insetBlockStart = ya - r.top + pane.scrollTop + 'px';
          box.style.blockSize = yb - ya + 'px';
          box.style.insetInlineStart = (rtl ? r.right - xb : xa - r.left) + 'px';
          box.style.inlineSize = xb - xa + 'px';
          hits = [];
          nodes.forEach(function (n) {
            var b = n.getBoundingClientRect();
            var on = b.right > xa && b.left < xb && b.bottom > ya && b.top < yb;
            var id = n.getAttribute('data-id');
            if (on) hits.push(id);
            n.setAttribute('aria-selected', on || keepSel.indexOf(id) !== -1 ? 'true' : 'false');
          });
        }
        function done() {
          pane.removeEventListener('pointermove', moveTo);
          pane.removeEventListener('pointerup', done);
          pane.removeEventListener('pointercancel', done);
          if (!moved) {
            if (S.sel.length || S.rename) ctx.set({ sel: [], anchor: null, cur: null });
            return;
          }
          var sel = keepSel.concat(
            hits.filter(function (id) {
              return keepSel.indexOf(id) === -1;
            })
          );
          ctx.set({
            sel: sel,
            anchor: hits[0] || null,
            cur: hits[hits.length - 1] || null,
            focus: hits.length ? '@' + hits[hits.length - 1] : 'pane'
          });
        }
        pane.addEventListener('pointermove', moveTo);
        pane.addEventListener('pointerup', done);
        pane.addEventListener('pointercancel', done);
      });
      pane.addEventListener('contextmenu', function (e) {
        if (e.target.closest && e.target.closest('.fm-pick, input')) return;
        openCtx(e, null);
      });
    }

    /* ---------- the toolbar ---------- */

    function popover(name) {
      var box = el('div', 'fm-pop');
      box.setAttribute('role', 'menu');
      var ids = S.sel.filter(function (id) {
        return FS[id];
      });
      var list = [];
      if (name === 'group') {
        box.setAttribute('aria-label', T.bar[2]);
        list.push(el('div', 'fm-mhead', T.groupBy[0]));
        GROUPS.forEach(function (g, i) {
          list.push(
            mi(
              'pop-g-' + g,
              T.groupBy[i + 1],
              function () {
                ctx.set({ group: g, focus: 'tb-' + (S.popAt || 'group') });
              },
              { role: 'menuitemradio', checked: S.group === g }
            )
          );
        });
        list.push(sep());
        list.push(el('div', 'fm-mhead', T.sortBy[0]));
        SORTS.forEach(function (k, i) {
          list.push(
            mi(
              'pop-s-' + k,
              T.sortBy[i + 1],
              function () {
                ctx.set({ sort: k, dir: 1, focus: 'tb-' + (S.popAt || 'group') });
              },
              { role: 'menuitemradio', checked: S.sort === k }
            )
          );
        });
      } else if (name === 'share') {
        box.setAttribute('aria-label', T.bar[3]);
        if (!ids.length) list.push(el('p', 'fm-mnote', T.share[5]));
        else {
          list.push(el('div', 'fm-mhead', fill(T.share[0], { what: what(ids) })));
          [
            ['mail', 1],
            ['messages', 2],
            ['nearby', 3]
          ].forEach(function (s) {
            list.push(
              mi(
                'pop-sh-' + s[1],
                T.share[s[1]],
                function () {
                  note({ k: 'shared', ids: ids, via: s[1] });
                },
                { glyph: s[0] }
              )
            );
          });
          list.push(sep());
          list.push(
            mi(
              'pop-sh-4',
              T.share[4],
              function () {
                note({ k: 'link', ids: ids });
              },
              { glyph: 'link' }
            )
          );
        }
      } else if (name === 'tags') {
        box.setAttribute('aria-label', T.bar[4]);
        if (!ids.length) list.push(el('p', 'fm-mnote', T.tagsPop[1]));
        else {
          list.push(el('div', 'fm-mhead', fill(T.tagsPop[0], { what: what(ids) })));
          for (var n = 0; n < TAG_N; n++)
            (function (n) {
              var have = ids.filter(function (id) {
                return FS[id].t.indexOf(n) !== -1;
              }).length;
              var b = mi(
                'pop-t-' + n,
                T.tags[n],
                function () {
                  toggleTag(ids, n, true);
                },
                { keep: true, role: 'menuitemcheckbox', checked: have === ids.length }
              );
              if (have && have < ids.length) b.setAttribute('aria-checked', 'mixed');
              var d = el('span', 'fm-dot');
              d.setAttribute('data-tag', String(n));
              b.insertBefore(d, b.querySelector('.fm-mlabel'));
              list.push(b);
            })(n);
        }
      } else if (name === 'more') {
        box.setAttribute('aria-label', T.more[0]);
        var one = ids.length === 1 ? ids[0] : null;
        var trashy = ids.length && ids.every(inTrash);
        list.push(mi('pop-m-new', T.file[1], newFolder, { glyph: 'plus', disabled: !creatable() }));
        list.push(
          mi(
            'pop-m-ql',
            T.file[3],
            function () {
              openQL();
            },
            { glyph: 'eye', disabled: !ids.length }
          )
        );
        list.push(
          mi(
            'pop-m-info',
            T.file[5],
            function () {
              openInfo();
            },
            { glyph: 'info', disabled: !ids.length && isVirtual(LOC) }
          )
        );
        list.push(
          mi(
            'pop-m-rename',
            T.file[6],
            function () {
              rename(one);
            },
            { glyph: 'doc', disabled: !one || trashy }
          )
        );
        list.push(
          mi(
            'pop-m-dup',
            T.file[8],
            function () {
              duplicate();
            },
            { glyph: 'folder', disabled: !ids.length || trashy }
          )
        );
        list.push(
          mi(
            'pop-m-zip',
            T.file[11],
            function () {
              compress();
            },
            { glyph: 'down', disabled: !ids.length || trashy }
          )
        );
        list.push(sep());
        list.push(
          mi(
            'pop-m-share',
            T.more[1],
            function () {
              ctx.set({ pop: 'share', popAt: 'more', focus: 'tb-more' });
            },
            { glyph: 'share', keep: true }
          )
        );
        list.push(
          mi(
            'pop-m-tags',
            T.more[2],
            function () {
              ctx.set({ pop: 'tags', popAt: 'more', focus: 'tb-more' });
            },
            { glyph: 'tag', keep: true }
          )
        );
        list.push(
          mi(
            'pop-m-group',
            T.more[3],
            function () {
              ctx.set({ pop: 'group', popAt: 'more', focus: 'tb-more' });
            },
            { glyph: 'group', keep: true }
          )
        );
        list.push(sep());
        if (LOC === 'trash' && !SEARCH)
          list.push(
            mi(
              'pop-m-empty',
              T.file[10],
              function () {
                askAlert('empty');
              },
              { glyph: 'trash', disabled: !kids('trash').length }
            )
          );
        else if (trashy)
          list.push(
            mi(
              'pop-m-back',
              T.cm[9],
              function () {
                putBack(ids);
              },
              { glyph: 'back' }
            )
          );
        else
          list.push(
            mi(
              'pop-m-trash',
              T.file[9],
              function () {
                toTrash(ids);
              },
              { glyph: 'trash', disabled: !ids.length }
            )
          );
      }
      list.forEach(function (n) {
        box.appendChild(n);
      });
      menuKeys(box);
      return box;
    }
    function anchor(name, g, label) {
      var wrap = el('div', 'fm-anchor fm-anchor--' + name);
      var on = !!S.pop && (S.popAt || S.pop) === name;
      var b = ibtn('fm-tb', 'tb-' + name, g, label, function () {
        if (on) ctx.set({ pop: null, popAt: null, focus: 'tb-' + name });
        else
          ctx.set(function (s) {
            s.pop = name;
            s.popAt = name;
            s.ctx = null;
            s.rename = null;
            s.focus = 'pop-first';
          });
      });
      b.setAttribute('aria-haspopup', 'menu');
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      wrap.appendChild(b);
      if (on) wrap.appendChild(popover(S.pop));
      return wrap;
    }
    function searchField(k) {
      var lab = el('label', 'fm-search');
      lab.appendChild(glyph('search'));
      var inp = el('input');
      inp.type = 'search';
      inp.value = S.q || '';
      inp.placeholder = T.search;
      inp.setAttribute('aria-label', T.bar[6]);
      inp.setAttribute('data-k', k);
      inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('dir', 'auto');
      inp.addEventListener('input', function () {
        ctx.set({ q: inp.value, sel: [], anchor: null, cur: null, cols: [], rename: null, ctx: null, pop: null });
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (inp.value) ctx.set({ q: '', focus: k });
          else ctx.set({ find: false, focus: 'pane' });
        } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
          var first = orderNow()[0];
          if (!first) return;
          e.preventDefault();
          ctx.set({ sel: [first], anchor: first, cur: first, focus: '@' + first });
        }
      });
      lab.appendChild(inp);
      if (S.q)
        lab.appendChild(
          ibtn('fm-x', k + 'x', 'close', T.bar[7], function () {
            ctx.set({ q: '', focus: k });
          })
        );
      return lab;
    }
    function placeSelect() {
      var wrap = el('div', 'fm-place');
      var s = el('select');
      s.setAttribute('data-k', 'fm-place');
      s.setAttribute('aria-label', T.bar[8]);
      var cur = LOC;
      var groups = [
        [T.sections[0], ['recents', 'home', 'desktop', 'documents', 'downloads', 'apps']],
        [T.sections[1], ['cloud']],
        [T.sections[2], ['disk'].concat(S.ejected ? [] : ['backup'], ['trash'])],
        [
          T.sections[3],
          [0, 1, 2, 3, 4].map(function (n) {
            return 'tag-' + n;
          })
        ]
      ];
      var listed = {};
      groups.forEach(function (g) {
        g[1].forEach(function (id) {
          listed[id] = true;
        });
      });
      if (!listed[cur]) {
        var o = el('option', null, placeName(cur));
        o.value = cur;
        o.selected = true;
        s.appendChild(o);
      }
      groups.forEach(function (g) {
        var og = el('optgroup');
        og.label = g[0];
        g[1].forEach(function (id) {
          var o = el('option', null, placeName(id));
          o.value = id;
          if (id === cur) o.selected = true;
          og.appendChild(o);
        });
        s.appendChild(og);
      });
      s.addEventListener('change', function () {
        go(s.value);
      });
      wrap.appendChild(s);
      return wrap;
    }
    function toolbar() {
      var bar = el('div', 'fm-bar');
      var nav = el('div', 'fm-nav');
      nav.appendChild(
        ibtn(
          'fm-tb',
          'tb-back',
          'back',
          T.bar[0],
          function () {
            step(-1);
          },
          null
        )
      );
      nav.appendChild(
        ibtn(
          'fm-tb fm-fwd',
          'tb-fwd',
          'forward',
          T.bar[1],
          function () {
            step(1);
          },
          null
        )
      );
      nav.firstChild.disabled = S.at <= 0;
      nav.lastChild.disabled = S.at >= S.hist.length - 1;
      bar.appendChild(nav);
      var title = el('h2', 'fm-title');
      title.appendChild(bdi(TITLE));
      bar.appendChild(title);
      bar.appendChild(placeSelect());
      bar.appendChild(el('span', 'fm-gap'));
      var views = el('div', 'fm-views');
      views.setAttribute('role', 'group');
      views.setAttribute('aria-label', T.viewLabel);
      ['grid', 'list', 'columns', 'gallery'].forEach(function (g, i) {
        var b = ibtn('fm-tb', 'view-' + i, g, T.views[i], function () {
          setView(i);
        });
        b.setAttribute('aria-pressed', S.view === VIEWS[i] ? 'true' : 'false');
        views.appendChild(b);
      });
      bar.appendChild(views);
      bar.appendChild(anchor('group', 'group', T.bar[2]));
      bar.appendChild(anchor('share', 'share', T.bar[3]));
      bar.appendChild(anchor('tags', 'tag', T.bar[4]));
      bar.appendChild(anchor('more', 'more', T.more[0]));
      bar.appendChild(searchField('fm-q'));
      var find = ibtn('fm-tb fm-findkey', 'tb-find', 'search', T.bar[6], function () {
        ctx.set({ find: !S.find, focus: S.find ? 'tb-find' : 'fm-nq' });
      });
      find.setAttribute('aria-expanded', S.find || S.q ? 'true' : 'false');
      bar.appendChild(find);
      return bar;
    }

    /* ---------- the sidebar ---------- */

    function sidebar() {
      var side = el('nav', 'fm-side');
      side.setAttribute('aria-label', T.sidebar);
      side.setAttribute('data-scroll', 'fm-side');
      function section(key, label, rows, extra) {
        var sec = el('div', 'fm-sec');
        var open = !S.hide[key];
        var head = btn('fm-sec-head', 'sec-' + key, null, function () {
          ctx.set(function (s) {
            var h = {};
            Object.keys(s.hide).forEach(function (k) {
              h[k] = s.hide[k];
            });
            h[key] = open;
            s.hide = h;
          });
        });
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        head.appendChild(el('span', null, label));
        head.appendChild(glyph('forward'));
        sec.appendChild(head);
        if (open) {
          var ul = el('ul', 'fm-sec-list');
          rows.forEach(function (r) {
            ul.appendChild(r);
          });
          sec.appendChild(ul);
          if (extra) sec.appendChild(extra);
        }
        side.appendChild(sec);
      }
      function item(id, label, g, opts) {
        opts = opts || {};
        var li = el('li');
        var b = btn('fm-si', 'side-' + id, null, function () {
          go(id);
        });
        if (opts.tag != null) {
          var d = el('span', 'fm-dot');
          d.setAttribute('data-tag', String(opts.tag));
          d.setAttribute('aria-hidden', 'true');
          b.appendChild(d);
        } else b.appendChild(glyph(g));
        b.appendChild(el('span', 'fm-slabel', label));
        if (LOC === id && !SEARCH) b.setAttribute('aria-current', 'true');
        if (opts.drop) dropOn(b, id);
        li.appendChild(b);
        if (opts.eject)
          li.appendChild(
            ibtn('fm-eject', 'eject-' + id, 'eject', fill(T.eject, { name: q(label) }), function () {
              eject();
            })
          );
        return li;
      }
      section('fav', T.sections[0], [
        item('recents', T.recents, 'clock'),
        item('home', nameOf('home'), 'home', { drop: true }),
        item('desktop', nameOf('desktop'), 'desktop', { drop: true }),
        item('documents', nameOf('documents'), 'doc', { drop: true }),
        item('downloads', nameOf('downloads'), 'download', { drop: true }),
        item('apps', nameOf('apps'), 'apps', { drop: true })
      ]);
      var used = cloudUsed();
      var bar = el('div', 'fm-cloudbar');
      var meter = el('span', 'fm-meter');
      meter.setAttribute('role', 'meter');
      meter.setAttribute('aria-valuemin', '0');
      var cap = cloudSize();
      meter.setAttribute('aria-valuemax', String(cap));
      meter.setAttribute('aria-valuenow', String(Math.round(Math.min(used, cap))));
      var label = fill(T.cloudUse, { a: size(used), b: size(cap) });
      meter.setAttribute('aria-label', label);
      var fillBar = el('span');
      fillBar.style.inlineSize = Math.max(2, Math.min(100, Math.round((used / cap) * 100))) + '%';
      meter.appendChild(fillBar);
      bar.appendChild(meter);
      var txt = el('span', null, label);
      txt.setAttribute('aria-hidden', 'true');
      bar.appendChild(txt);
      if (S.plan !== PLANS.length - 1)
        bar.appendChild(
          primary(T.plan[0], 'cloud-more', function () {
            askAlert('plan');
          })
        );
      section('cloud', T.sections[1], [item('cloud', nameOf('cloud'), 'cloud', { drop: true })], bar);
      var locs = [item('disk', nameOf('disk'), 'disk')];
      if (!S.ejected) locs.push(item('backup', nameOf('backup'), 'drive', { drop: true, eject: true }));
      locs.push(item('trash', nameOf('trash'), 'trash', { drop: true }));
      section('loc', T.sections[2], locs);
      section(
        'tags',
        T.sections[3],
        [0, 1, 2, 3, 4].map(function (n) {
          return item('tag-' + n, T.tags[n], null, { tag: n, drop: true });
        })
      );
      return side;
    }

    /* ---------- the main area ---------- */

    function pathBar() {
      var bar = el('div', 'fm-pathbar');
      var target = S.sel.length === 1 && FS[S.sel[0]] ? S.sel[0] : isVirtual(LOC) ? null : LOC;
      var list = target ? pathOf(target) : [];
      if (!list.length) {
        var only = el('span', 'fm-seg');
        only.appendChild(glyph(placeGlyph(LOC)));
        only.appendChild(bdi(placeName(LOC)));
        bar.appendChild(only);
        return bar;
      }
      list.forEach(function (id, i) {
        if (i) bar.appendChild(glyph('forward'));
        var seg = btn('fm-seg', 'path-' + id, null, function () {
          if (isDir(id)) go(id);
          else openQL(id);
        });
        seg.appendChild(icon(id));
        seg.appendChild(bdi(nameOf(id)));
        if (isDir(id)) dropOn(seg, id);
        bar.appendChild(seg);
      });
      return bar;
    }
    function statusBar() {
      var bar = el('div', 'fm-status');
      bar.setAttribute('role', 'status');
      var total = S.view === 'list' ? ORD.list.length : LIST.length;
      var nsel = S.sel.length;
      var first = nsel ? fill(T.status[0], { n: num(nsel), m: num(Math.max(total, nsel)) }) : items(LIST.length);
      var vol = isVirtual(LOC) ? 'disk' : volumeOf(LOC);
      bar.appendChild(el('span', null, first + T.status[2] + fill(T.status[1], { s: size(free(vol)) })));
      return bar;
    }
    function body() {
      var main = el('div', 'fm-main');
      if (S.find || SEARCH) {
        var ns = el('div', 'fm-nsearch');
        ns.appendChild(searchField('fm-nq'));
        main.appendChild(ns);
      }
      if (SEARCH) {
        var scope = el('div', 'fm-scope');
        scope.appendChild(el('span', null, T.scope[0]));
        [
          ['all', T.scope[1]],
          ['here', q(placeName(LOC))]
        ].forEach(function (s) {
          var b = btn('fm-chip', 'scope-' + s[0], s[1], function () {
            ctx.set({ scope: s[0], sel: [], cur: null, anchor: null });
          });
          b.setAttribute('aria-pressed', S.scope === s[0] ? 'true' : 'false');
          scope.appendChild(b);
        });
        scope.appendChild(el('span', 'fm-count', items(LIST.length)));
        main.appendChild(scope);
      }
      if (LOC === 'trash' && !SEARCH) {
        var tbar = el('div', 'fm-trashbar');
        tbar.appendChild(el('span', null, T.trashBar[0]));
        var empt = btn('fm-btn', 'trash-empty', T.trashBar[1], function () {
          askAlert('empty');
        });
        if (!kids('trash').length) empt.disabled = true;
        tbar.appendChild(empt);
        main.appendChild(tbar);
      }
      var wide = el('div', 'fm-pane fm-wide');
      wide.setAttribute('data-k', 'fm-pane');
      wide.setAttribute('data-scroll', 'fm-pane');
      wide.setAttribute('data-view', S.view);
      wide.tabIndex = LIST.length ? -1 : 0;
      if (!LIST.length && S.view !== 'columns') wide.appendChild(empty(false));
      else if (S.view === 'icons') wide.appendChild(iconsView());
      else if (S.view === 'list') wide.appendChild(listView('li-', false));
      else if (S.view === 'columns') wide.appendChild(columnsView());
      else wide.appendChild(galleryView());
      if (S.view === 'icons' || S.view === 'list') band(wide);
      else
        wide.addEventListener('contextmenu', function (e) {
          if (e.target.closest && e.target.closest('.fm-pick, input')) return;
          openCtx(e, null);
        });
      if (!isVirtual(LOC) && !SEARCH) dropOn(wide, creatable() || LOC);
      main.appendChild(wide);
      var narrow = el('div', 'fm-pane fm-narrow');
      narrow.setAttribute('data-k', 'fm-npane');
      narrow.setAttribute('data-scroll', 'fm-npane');
      narrow.tabIndex = LIST.length ? -1 : 0;
      if (!LIST.length) narrow.appendChild(empty(true));
      else narrow.appendChild(listView('nl-', true));
      band(narrow);
      main.appendChild(narrow);
      if (S.pathBar) main.appendChild(pathBar());
      if (S.statusBar && PT.statusbar !== 'off') main.appendChild(statusBar());
      return main;
    }

    /* ---------- windows over the app ---------- */

    function quickLook() {
      var id = S.ql;
      if (!FS[id]) return null;
      var list = S.qlList.filter(function (x) {
        return FS[x];
      });
      var i = list.indexOf(id);
      var box = el('section', 'fm-ql');
      if (since('ql', 'open') < 260) box.classList.add('fm-new');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'fm-ql-title');
      box.setAttribute('data-k', 'fm-ql');
      box.tabIndex = -1;
      var head = el('div', 'fm-whead');
      // The close key: a round key at the start on a Mac, the window's close key at the end elsewhere.
      if (MAC) head.appendChild(ibtn('fm-wx', 'ql-x', 'close', T.ql[0], closeQL));
      var h = el('h3');
      h.id = 'fm-ql-title';
      h.appendChild(bdi(nameOf(id)));
      head.appendChild(h);
      if (list.length > 1) {
        head.appendChild(el('span', 'fm-count', fill(T.ql[4], { i: num(i + 1), n: num(list.length) })));
        var prev = ibtn('fm-tb', 'ql-prev', 'back', T.ql[1], function () {
          qlStep(-1);
        });
        prev.disabled = i <= 0;
        var next = ibtn('fm-tb', 'ql-next', 'forward', T.ql[2], function () {
          qlStep(1);
        });
        next.disabled = i >= list.length - 1;
        head.appendChild(prev);
        head.appendChild(next);
      }
      head.appendChild(
        btn('fm-btn', 'ql-open', T.ql[3], function () {
          if (isDir(id)) {
            ctx.set({ ql: null, qlList: [] });
            go(id);
          } else note({ k: 'opening', ids: [id] });
        })
      );
      if (!MAC) head.appendChild(DK.controls({ k: 'ql-x', label: T.ql[0], onClose: closeQL }));
      box.appendChild(head);
      var st = stage(id);
      st.setAttribute('data-scroll', 'ql-stage');
      box.appendChild(st);
      trap(box);
      return box;
    }
    function infoPanel() {
      var id = S.info;
      if (!FS[id]) return null;
      var box = el('section', 'fm-info');
      if (since('info', id) < 260) box.classList.add('fm-new');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'false');
      box.setAttribute('aria-labelledby', 'fm-info-title');
      box.setAttribute('data-k', 'fm-info');
      box.tabIndex = -1;
      var head = el('div', 'fm-whead');
      var closeInfo = function () {
        ctx.set({ info: null, focus: S.cur ? '@' + S.cur : 'pane' });
      };
      if (MAC) head.appendChild(ibtn('fm-wx', 'info-x', 'close', T.closeKey, closeInfo));
      var h = el('h3');
      h.id = 'fm-info-title';
      h.appendChild(bdi(fill(T.info[0], { name: q(nameOf(id)) })));
      head.appendChild(h);
      if (!MAC) head.appendChild(DK.controls({ k: 'info-x', label: T.closeKey, onClose: closeInfo }));
      box.appendChild(head);
      var bodyN = el('div', 'fm-info-body');
      bodyN.setAttribute('data-scroll', 'fm-info');
      var top = el('div', 'fm-info-top');
      top.appendChild(icon(id));
      var tx = el('div');
      tx.appendChild(el('strong')).appendChild(bdi(nameOf(id)));
      var bytes = isDir(id) ? treeSize(id) : FS[id].s;
      tx.appendChild(el('span', null, size(bytes)));
      tx.appendChild(el('span', null, T.info[9] + ': ' + dateText(FS[id].m)));
      top.appendChild(tx);
      bodyN.appendChild(top);
      function disc(i, label, content) {
        var open = !!S.infoOpen[i];
        var b = btn('fm-disc-head', 'info-sec-' + i, null, function () {
          ctx.set(function (s) {
            var o = s.infoOpen.slice();
            o[i] = !open;
            s.infoOpen = o;
          });
        });
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        b.appendChild(glyph('tri'));
        b.appendChild(el('span', null, label));
        bodyN.appendChild(b);
        if (open) bodyN.appendChild(content());
      }
      disc(0, T.info[1], function () {
        var wrap = el('div');
        var sizeLine = isDir(id)
          ? fill(T.info[13], { s: size(bytes), items: plural(T.itemsOf, subtree(id).length - 1) })
          : fill(T.info[12], { s: size(bytes), b: num(bytes) });
        wrap.appendChild(
          facts(id, [
            [T.info[5], kindName(id)],
            [T.info[6], sizeLine],
            [T.info[7], whereText(id) || nameOf(id)],
            [T.info[8], dateText(FS[id].c)],
            [T.info[9], dateText(FS[id].m)]
          ])
        );
        if (FS[id].k !== 'v') {
          var lab = el('label', 'fm-check-row');
          var cb = el('input');
          cb.type = 'checkbox';
          cb.checked = !!FS[id].lock;
          cb.setAttribute('data-k', 'info-lock');
          cb.addEventListener('change', function () {
            ctx.set(function (s) {
              if (cb.checked) FS[id].lock = true;
              else delete FS[id].lock;
              s.focus = 'info-lock';
            });
          });
          lab.appendChild(cb);
          lab.appendChild(el('span', null, T.info[10]));
          wrap.appendChild(lab);
        }
        return wrap;
      });
      if (FS[id].k !== 'v')
        disc(1, T.info[2], function () {
          return tagRow([id], 'info-tag-', true);
        });
      disc(2, T.info[3], function () {
        var ta = el('textarea');
        ta.value = S.comments[id] || '';
        ta.placeholder = T.info[11];
        ta.setAttribute('aria-label', T.info[3]);
        ta.setAttribute('data-k', 'info-comment');
        ta.setAttribute('dir', 'auto');
        ta.addEventListener('input', function () {
          ctx.keep(function (s) {
            var c = {};
            Object.keys(s.comments).forEach(function (k) {
              c[k] = s.comments[k];
            });
            c[id] = ta.value;
            s.comments = c;
          });
        });
        return ta;
      });
      disc(3, T.info[4], function () {
        return stage(id);
      });
      box.appendChild(bodyN);
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          ctx.set({ info: null, focus: S.cur ? '@' + S.cur : 'pane' });
        }
      });
      return box;
    }
    function alertBox() {
      var a = S.alert;
      var veil = el('div', 'fm-veil');
      var box = el('section', 'fm-alert');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'fm-al-title');
      box.tabIndex = -1;
      var h = el('h3');
      h.id = 'fm-al-title';
      if (a.k === 'goto' || a.k === 'help' || a.k === 'plan') {
        box.classList.add('fm-alert--wide');
        box.setAttribute('role', 'dialog');
      } else {
        box.setAttribute('role', 'alertdialog');
        box.setAttribute('aria-describedby', 'fm-al-text');
        var tile = el('span', 'dv-tile dv-tile--primary');
        if (H.devices && H.devices.glyph) tile.appendChild(H.devices.glyph('files'));
        tile.setAttribute('aria-hidden', 'true');
        box.appendChild(tile);
      }
      box.appendChild(h);
      var acts = el('div', 'fm-actions');
      if (a.k === 'empty' || a.k === 'delete') {
        h.textContent = a.k === 'empty' ? T.alert[0] : fill(T.alert[4], { what: what(a.ids) });
        var p = el('p', null, T.alert[1]);
        p.id = 'fm-al-text';
        box.appendChild(p);
        acts.appendChild(btn('fm-btn', 'al-no', T.alert[2], closeAlert));
        var ids = a.k === 'empty' ? kids('trash') : a.ids;
        acts.appendChild(
          primary(a.k === 'empty' ? T.alert[3] : T.alert[5], 'al-yes', function () {
            erase(
              ids.filter(function (id) {
                return FS[id];
              }),
              a.k
            );
          })
        );
      } else if (a.k === 'goto') {
        h.textContent = T.goto[0];
        var f = el('div', 'fm-field');
        var lab = el('label', null, T.goto[1]);
        lab.setAttribute('for', 'fm-goto-v');
        var inp = el('input');
        inp.id = 'fm-goto-v';
        inp.type = 'text';
        inp.value = S.gotoV || '';
        inp.setAttribute('data-k', 'goto-v');
        inp.setAttribute('dir', 'auto');
        inp.setAttribute('spellcheck', 'false');
        inp.setAttribute('autocomplete', 'off');
        inp.addEventListener('input', function () {
          if (S.gotoErr) ctx.set({ gotoV: inp.value, gotoErr: false });
          else ctx.keep({ gotoV: inp.value });
        });
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            goTo();
          }
        });
        f.appendChild(lab);
        f.appendChild(inp);
        if (S.gotoErr) {
          inp.setAttribute('aria-invalid', 'true');
          var er = el('small', 'fm-err', fill(T.goto[3], { p: q(String(S.gotoV).trim()) }));
          er.id = 'fm-goto-e';
          er.setAttribute('role', 'alert');
          inp.setAttribute('aria-describedby', er.id);
          f.appendChild(er);
        } else {
          var hint = el('small', null, T.goto[2]);
          hint.id = 'fm-goto-h';
          inp.setAttribute('aria-describedby', hint.id);
          f.appendChild(hint);
        }
        box.appendChild(f);
        acts.appendChild(btn('fm-btn', 'al-no', T.goto[4], closeAlert));
        acts.appendChild(primary(T.goto[5], 'goto-go', goTo));
      } else if (a.k === 'plan') {
        h.textContent = T.plan[1];
        box.appendChild(el('p', null, fill(T.plan[2], { a: size(cloudUsed()), b: size(cloudSize()) })));
        var group = el('div', 'fm-plans');
        group.setAttribute('role', 'radiogroup');
        group.setAttribute('aria-labelledby', 'fm-al-title');
        var pick = Math.max(S.planPick || 0, S.plan == null ? 0 : S.plan + 1);
        PLANS.forEach(function (pl, i) {
          if (S.plan != null && i <= S.plan) return;
          var b = btn('fm-plan', 'plan-' + i, null, function () {
            ctx.set({ planPick: i, focus: 'plan-' + i });
          });
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-checked', i === pick ? 'true' : 'false');
          b.tabIndex = i === pick ? 0 : -1;
          b.appendChild(el('strong', null, size(pl[0])));
          b.appendChild(
            el('span', null, fill(T.plan[3], { p: num(pl[1], { minimumFractionDigits: 2 }) + ' ' + T.currency }))
          );
          group.appendChild(b);
        });
        group.addEventListener('keydown', function (e) {
          if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) === -1) return;
          e.preventDefault();
          var opts = [];
          for (var i = S.plan == null ? 0 : S.plan + 1; i < PLANS.length; i++) opts.push(i);
          var j = opts.indexOf(pick) + (e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1);
          j = (j + opts.length) % opts.length;
          ctx.set({ planPick: opts[j], focus: 'plan-' + opts[j] });
        });
        box.appendChild(group);
        acts.appendChild(btn('fm-btn', 'al-no', T.plan[5], closeAlert));
        acts.appendChild(
          primary(T.plan[4], 'plan-go', function () {
            ctx.set(function (s) {
              s.plan = pick;
              s.alert = null;
              noteInto(s, { k: 'plan', size: PLANS[pick][0] });
              s.focus = 'side-cloud';
            });
          })
        );
      } else {
        h.textContent = T.helpBox[0];
        box.appendChild(el('p', null, T.helpBox[1]));
        var dl = el('dl', 'fm-keys');
        T.keys.forEach(function (r) {
          var dt = el('dt', null, r[0].split(' ').map(DK.keyText).join(' '));
          dt.setAttribute('dir', 'ltr');
          dl.appendChild(dt);
          dl.appendChild(el('dd', null, r[1]));
        });
        box.appendChild(dl);
        acts.style.gridTemplateColumns = 'minmax(0, 1fr)';
        acts.appendChild(primary(T.helpBox[2], 'al-ok', closeAlert));
      }
      box.appendChild(acts);
      trap(box);
      veil.appendChild(box);
      veil.addEventListener('pointerdown', function (e) {
        if (e.target === veil) e.preventDefault();
      });
      return veil;
    }
    function noteBox() {
      var n = S.note;
      var busy = S.busy;
      if ((!n && !busy) || PT.notify === 'none') return null;
      var box = el('div', 'fm-note');
      box.setAttribute('role', 'status');
      if (since('note', busy ? 'b' + busy.n : n.id) < 380) box.classList.add('fm-new');
      var tile = el('span', 'dv-tile dv-tile--primary');
      tile.setAttribute('aria-hidden', 'true');
      if (H.devices && H.devices.glyph) tile.appendChild(H.devices.glyph('files'));
      box.appendChild(tile);
      var tx = el('div', 'fm-note-text');
      tx.appendChild(el('strong', null, T.app));
      var line;
      if (busy) {
        line = fill(T.notes.zipping, {
          what: what(
            busy.ids.filter(function (id) {
              return FS[id];
            })
          )
        });
      } else {
        var ids = (n.ids || []).filter(function (id) {
          return FS[id];
        });
        var w = ids.length ? what(ids) : plural(T.itemsOf, n.n || (n.ids || []).length);
        line = fill(T.notes[n.k] || '', {
          what: w,
          name: ids[0] ? q(nameOf(ids[0])) : '',
          to: n.to ? q(placeName(n.to)) : '',
          a: n.a ? T.undoNames[n.a] : '',
          size: size(n.size || 0),
          via: n.via ? T.share[n.via] : '',
          err: n.err ? fill(T.errs[n.err], { name: q(n.arg || '') }) : ''
        });
      }
      tx.appendChild(el('span', null, MAC ? line : line.replace(/[⇧⌥⌃⌘]+[^\s.,،]/g, DK.keyText)));
      if (busy) {
        var pr = el('span', 'fm-progress');
        pr.setAttribute('role', 'progressbar');
        pr.setAttribute('aria-label', line);
        var bar = el('i');
        bar.style.animationDelay = -Math.min(1000, Date.now() - busy.at) + 'ms';
        pr.appendChild(bar);
        tx.appendChild(pr);
      }
      box.appendChild(tx);
      if (n && n.undo && S.undo.length)
        box.appendChild(
          btn('fm-btn', 'note-undo', T.undoKey, function () {
            undo();
          })
        );
      return box;
    }

    /* ---------- the menus ---------- */

    function menus() {
      var ids = S.sel.filter(function (id) {
        return FS[id];
      });
      var any = ids.length > 0;
      var one = ids.length === 1 ? ids[0] : null;
      var trashy = any && ids.every(inTrash);
      var u = S.undo[S.undo.length - 1];
      return [
        {
          label: T.menus[0],
          items: [
            { label: T.file[0], keys: '⌘N', run: newWindow },
            { label: T.file[1], keys: '⇧⌘N', run: newFolder, disabled: !creatable() },
            TABS_ON ? { label: T.tabs[0], keys: '⌘T', run: newTab } : null,
            { label: T.file[2], keys: '⌘O', run: openSel, disabled: !any },
            {
              label: T.file[3],
              keys: '⌘Y',
              run: function () {
                openQL();
              },
              disabled: !any
            },
            {
              label: MANY ? T.tabs[1] : T.file[4],
              keys: '⌘W',
              run: function () {
                closeTab(S.ftab);
              }
            },
            '-',
            {
              label: T.file[5],
              keys: '⌘I',
              run: function () {
                openInfo();
              },
              disabled: !any && isVirtual(LOC)
            },
            {
              label: T.file[6],
              keys: '↩',
              run: function () {
                rename(one);
              },
              disabled: !one || trashy || FS[one].k === 'v'
            },
            {
              label: any ? fill(T.file[7], { what: what(ids) }) : T.file[11],
              run: function () {
                compress();
              },
              disabled: !any || trashy
            },
            {
              label: T.file[8],
              keys: '⌘D',
              run: function () {
                duplicate();
              },
              disabled: !any || trashy
            },
            '-',
            {
              label: T.file[9],
              keys: '⌘⌫',
              run: function () {
                toTrash();
              },
              disabled: !any || trashy
            },
            {
              label: T.file[10],
              keys: '⇧⌘⌫',
              run: function () {
                askAlert('empty');
              },
              disabled: !kids('trash').length
            }
          ]
        },
        {
          label: T.menus[1],
          items: [
            { label: u ? fill(T.edit[0], { a: T.undoNames[u.t] }) : T.edit[1], keys: '⌘Z', run: undo, disabled: !u },
            '-',
            {
              label: T.edit[2],
              keys: '⌘X',
              run: function () {
                copyClip(true);
              },
              disabled: !any || trashy
            },
            {
              label: T.edit[3],
              keys: '⌘C',
              run: function () {
                copyClip(false);
              },
              disabled: !any || trashy
            },
            {
              label: S.clip && S.clip.ids.length ? fill(T.edit[5], { what: what(S.clip.ids) }) : T.edit[4],
              keys: '⌘V',
              run: paste,
              disabled: !(S.clip && S.clip.ids.length && creatable())
            },
            { label: T.edit[6], keys: '⌘A', run: selectAll }
          ]
        },
        {
          label: T.menus[2],
          items: VIEWS.map(function (v, i) {
            return {
              label: T.viewAs[i],
              keys: '⌘' + (i + 1),
              checked: S.view === v,
              run: function () {
                setView(i);
              }
            };
          }).concat([
            '-',
            {
              label: T.view[0],
              keys: '⌃⌘0',
              checked: S.group !== 'none',
              run: function () {
                ctx.set({ group: S.group === 'none' ? 'kind' : 'none', focus: 'pane' });
              }
            },
            '-',
            {
              label: T.view[1],
              keys: '⌥⌘P',
              checked: !!S.pathBar,
              run: function () {
                ctx.set({ pathBar: !S.pathBar, focus: 'pane' });
              }
            },
            {
              label: T.view[2],
              keys: '⌘/',
              disabled: PT.statusbar === 'off',
              checked: !!S.statusBar && PT.statusbar !== 'off',
              run: function () {
                ctx.set({ statusBar: !S.statusBar, focus: 'pane' });
              }
            },
            {
              label: T.view[3],
              keys: '⌥⌘S',
              checked: !!S.sideBar,
              run: function () {
                ctx.set({ sideBar: !S.sideBar, focus: 'pane' });
              }
            }
          ])
        },
        {
          label: T.menus[3],
          items: [
            {
              label: T.go[0],
              keys: '⌘[',
              run: function () {
                step(-1);
              },
              disabled: S.at <= 0
            },
            {
              label: T.go[1],
              keys: '⌘]',
              run: function () {
                step(1);
              },
              disabled: S.at >= S.hist.length - 1
            },
            { label: T.go[2], keys: '⌘↑', run: up, disabled: isVirtual(LOC) || !FS[LOC] || !FS[LOC].p },
            '-',
            {
              label: T.recents,
              keys: '⇧⌘F',
              run: function () {
                go('recents');
              }
            },
            {
              label: nameOf('documents'),
              keys: '⇧⌘O',
              run: function () {
                go('documents');
              }
            },
            {
              label: nameOf('desktop'),
              keys: '⇧⌘D',
              run: function () {
                go('desktop');
              }
            },
            {
              label: nameOf('downloads'),
              keys: '⌥⌘L',
              run: function () {
                go('downloads');
              }
            },
            {
              label: T.go[3],
              keys: '⇧⌘H',
              run: function () {
                go('home');
              }
            },
            {
              label: nameOf('disk'),
              keys: '⇧⌘C',
              run: function () {
                go('disk');
              }
            },
            {
              label: nameOf('cloud'),
              keys: '⇧⌘I',
              run: function () {
                go('cloud');
              }
            },
            {
              label: nameOf('apps'),
              keys: '⇧⌘A',
              run: function () {
                go('apps');
              }
            },
            '-',
            {
              label: T.go[4],
              keys: '⇧⌘G',
              run: function () {
                askAlert('goto');
              }
            }
          ]
        },
        {
          label: T.menus[4],
          items: [
            {
              label: T.win[0],
              keys: '⌘M',
              run: function () {
                kit('dv-light-min');
              }
            },
            {
              label: T.win[1],
              run: function () {
                kit('dv-light-zoom');
              }
            },
            '-'
          ].concat(
            TABS_ON
              ? [
                  {
                    label: T.tabs[2],
                    keys: '⇧⌘[',
                    disabled: !MANY,
                    run: function () {
                      stepTab(-1);
                    }
                  },
                  {
                    label: T.tabs[3],
                    keys: '⇧⌘]',
                    disabled: !MANY,
                    run: function () {
                      stepTab(1);
                    }
                  },
                  '-'
                ]
              : [],
            [
              {
                label: T.win[2],
                run: function () {
                  kit('dv-reopen');
                  ctx.set({ focus: 'pane' });
                }
              },
              '-',
              {
                label: TITLE,
                checked: true,
                run: function () {
                  ctx.set({ focus: 'pane' });
                }
              }
            ]
          )
        },
        {
          label: T.menus[5],
          items: [
            {
              label: T.help[0],
              run: function () {
                askAlert('help');
              }
            },
            {
              label: T.help[1],
              run: function () {
                askAlert('help');
              }
            }
          ].concat(
            // Windows: About is in Help (a Mac has it in the app's menu).
            DK.platform === 'windows' ? ['-', { label: fill(DK.text.about, { app: T.app }), run: DK.about }] : []
          )
        }
      ].map(function (m) {
        m.items = m.items.filter(function (it) {
          return it;
        });
        return m;
      });
    }

    /* ---------- put together ---------- */

    var bar = DK.labels(toolbar(), '.fm-anchor > .fm-tb');
    var win = DK.window({
      title: TITLE,
      glyph: 'files',
      bar: bar,
      tabs: tabBar(),
      sidebar: S.sideBar ? sidebar() : null,
      body: body()
    });
    win.classList.add('fm-win');
    var winState = S.dvWin === 'min' || S.dvWin === 'full' || S.dvWin === 'closed' ? S.dvWin : 'open';
    if (since('win', winState === 'closed' || winState === 'min' ? 'away' : 'here') < 320)
      win.classList.add('fm-opening');
    desk = DK.frame({
      app: T.app,
      glyph: 'files',
      menus: menus(),
      // Help is the scene's own (the kit adds nothing to it on a Mac; About on Windows is ours, above).
      help: 5,
      window: win,
      dock: [
        { glyph: 'files', open: true, label: T.app },
        'browser',
        'mail',
        'messages',
        'music',
        'photos',
        'calendar',
        'notes',
        'settings'
      ].concat(
        // The dock's trash opens the app's Trash (Windows has no trash on the taskbar).
        DK.platform === 'windows'
          ? []
          : [
              {
                glyph: 'trash',
                run: function () {
                  kit('dv-reopen');
                  go('trash');
                }
              }
            ]
      )
    });
    // The kit adds a plain trash when it finds no 'trash' among the dock's names; this dock's own trash (above) is
    // the one that opens the Trash, so the extra one and its divider go.
    var extraTrash = desk.querySelector('[data-k="dv-dock-10"]');
    if (extraTrash) {
      if (extraTrash.previousSibling && extraTrash.previousSibling.classList.contains('dv-dock-sep'))
        extraTrash.parentNode.removeChild(extraTrash.previousSibling);
      extraTrash.parentNode.removeChild(extraTrash);
    }
    desk.classList.add('fm-desk');
    var showing = winState === 'open' || winState === 'full';
    if (showing) {
      if (!S.ql) since('ql', 'closed');
      else since('ql', 'open');
      if (!S.info) since('info', null);
      var info = S.info ? infoPanel() : null;
      if (info) desk.appendChild(info);
      var look = S.ql ? quickLook() : null;
      if (look) desk.appendChild(look);
      if (S.ctx) desk.appendChild(ctxMenu());
      if (S.alert) desk.appendChild(alertBox());
    }
    var nb = noteBox();
    if (nb) desk.appendChild(nb);
    if (!S.note && !S.busy) since('note', null);
    desk.addEventListener('keydown', onKey);
    // A press outside an open menu or popover closes it (and does nothing else).
    desk.addEventListener(
      'pointerdown',
      function (e) {
        if (!S.ctx && !S.pop) return;
        if (e.target.closest && e.target.closest('.fm-ctx, .fm-pop, .fm-anchor > .fm-tb')) return;
        e.fmClosed = true;
        ctx.set({ ctx: null, pop: null });
      },
      true
    );
    afterDraw();
    return desk;
  }

  H.scenes.files = { css: CSS, render: render, text: TEXT, start: start, device: 'mac' };
})(typeof self !== 'undefined' ? self : this);
