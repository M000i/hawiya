/*
 * Preview scene «passwords»: a password manager extension, «حصن» (Hisn), in a browser on a computer's desktop
 * (owner's request, 2026-11-30: five examples per project type, «an experience close to 100%»). Browser:
 * window.Hawiya.scenes.passwords. It is drawn on the extension kit (scenes/ext-kit.js: ctx.ext, add-ons batch 8):
 * its toolbar key, popup, extensions menu, right-click menu, side panel and goodbye page are the kit's, so they follow
 * the identity's extension look (ext-shell) and pages (ext-pages); under the default presets it looks as before.
 *   - ext-shell: popup (size), layout (the vault, generator, security and settings as tabs at the popup's foot, one
 *     view with keys in its head, or a list of views; the lock comes first in all three), icon (Hisn's shield, on a
 *     color, a letter, a ring), badge (the site's logins: a count, a dot or none) and its color, settings (options:
 *     the vault in a tab is the options page; side-panel: the lock, then the settings in the side panel; both),
 *     inpage (float: the key in the sign-in field, its menu, the strong password and the bar under the toolbar, as
 *     before; card: the save question as the kit's card; inline: as a chip after the page's heading; none: nothing in
 *     the page, the popup does it all), browser (the toolbar);
 *   - ext-pages: contextMenu (a right click or Shift+F10 on a sign-in field: «fill with Hisn» or «a strong password
 *     from Hisn», or Hisn's submenu with «open Hisn» too) and uninstall (Remove in the extensions menu, asked first:
 *     the goodbye page in a new tab, simple or with reasons; install again opens the vault, locked). The other pages
 *     (welcome, new tab, omnibox, what's new, the site switch) are not this example's.
 *
 * What works:
 *   - the browser: tabs (switch, close, a new tab, reopen a closed one), back and forward in each tab, reload, the
 *     address field (Enter goes to the example's pages), the extensions menu (pin or unpin Hisn), and the menu bar's
 *     File, Edit, View and History menus;
 *   - the web pages under it: a bank's sign-in page (the username field opens Hisn's inline menu with the saved
 *     logins for the site; choosing one fills both fields; signing in shows the accounts, and a login typed by hand
 *     is offered for saving or updating) and a shop's sign-up page (the password field offers a strong password;
 *     after «create account» Hisn asks to save it in a bar under the toolbar: save, never for this site, not now);
 *   - the popup: closed at first (nothing covers the page on a phone; the key pulses with the kit's data-hint
 *     until it has been opened once, and its count already shows), then locked (the sample master phrase is in a
 *     hint; the fingerprint key unlocks after a short
 *     scan), then the vault (search, the site's logins first with a fill key, categories, an item's details: copy
 *     with a «copied» state and a clipboard countdown, reveal, open the site, two-step codes, edit with checks,
 *     delete with undo), the generator (length, letters, numbers, symbols, strength, again, copy, history), the
 *     security report (weak, reused and old passwords, each with a key that changes it) and the settings
 *     (auto-lock, autofill when a page loads, the inline menu, sites never saved, lock now);
 *   - the vault page in a tab of its own: categories, folders and tools in a sidebar (a select on a phone), the
 *     items in a table, an item's panel, a new item dialog with checks, an import with a progress bar, an export
 *     that asks first, two-step codes whose ring counts down every second and renews the code every 30 seconds
 *     (updated in place, not by a redraw), the security report and the trash.
 * Everything in it is made-up sample data, and the vault says so: the visitor is never asked for a real password.
 * The fields that would hold a password are plain text fields drawn with dots, so the visitor's own browser does not
 * offer to save or fill them, and nothing is written to the visitor's clipboard.
 *
 * Sample content in both preview languages. Text-only DOM, logical properties, only the identity's CSS variables.
 * The state (scene.start) holds indexes, ids and what the user typed, never language text.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var BANK = 'online.wahabank.example';
  var SHOP = 'nakhla.example';
  var ADDR = {
    bank: 'https://online.wahabank.example/login',
    bankIn: 'https://online.wahabank.example/accounts',
    shop: 'https://nakhla.example/signup',
    shopIn: 'https://nakhla.example/welcome',
    vault: 'extension://hisn/vault.html',
    bye: 'https://hisn.example/goodbye'
  };
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
  // The time a drawing without a clock uses (the library's review page).
  var FIXED = 1764590400000;
  var RING = 62.83; // the ring's length: 2π × 10
  var LOCK_MINUTES = [1, 5, 15, 60, 0];
  var SETS = {
    lower: 'abcdefghijkmnopqrstuvwxyz',
    upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    digits: '23456789',
    symbols: '!#$%&*+-=?@^_~'
  };
  var CAT_GLYPH = { login: 'key', card: 'card', note: 'note', identity: 'id' };
  var CATS = ['login', 'card', 'note', 'identity'];
  var FOLDERS = ['personal', 'work', 'family'];
  var FIELDS = {
    login: ['user', 'pass', 'host'],
    card: ['holder', 'number', 'exp', 'cvv'],
    note: ['text'],
    identity: ['full', 'email', 'phone', 'address']
  };
  var SECRET = { pass: true, number: true, cvv: true };
  var LTR = {
    user: true,
    pass: true,
    host: true,
    holder: true,
    number: true,
    exp: true,
    cvv: true,
    email: true,
    phone: true
  };

  // The vault's sample items. Their names and the text in them are in TEXT.items (both languages).
  var ITEMS = [
    {
      id: 'waha1',
      cat: 'login',
      host: BANK,
      user: 'sara.alharbi',
      pass: 'r8#Lq2vN!x7Kp$4w',
      folder: 'personal',
      age: 34,
      totp: 'WAHA-PERSONAL',
      fav: true,
      tone: 'secondary'
    },
    {
      id: 'waha2',
      cat: 'login',
      host: BANK,
      user: 'sara@alwaha-trading.example',
      pass: 'Waha2023',
      folder: 'work',
      age: 412,
      tone: 'secondary'
    },
    {
      id: 'barq',
      cat: 'login',
      host: 'mail.barq.example',
      user: 'sara@barq.example',
      pass: 'Tm4!qZ8#cW2&yR6e',
      folder: 'personal',
      age: 96,
      totp: 'BARQ-MAIL',
      fav: true,
      tone: 'info'
    },
    {
      id: 'sirb',
      cat: 'login',
      host: 'app.sirb.example',
      user: 'sara@alwaha-trading.example',
      pass: 'Waha2023',
      folder: 'work',
      age: 180,
      totp: 'SIRB-CHAT',
      tone: 'success'
    },
    {
      id: 'shasha',
      cat: 'login',
      host: 'shasha.example',
      user: 'sara.h',
      pass: 'shasha123',
      folder: 'family',
      age: 640,
      tone: 'danger'
    },
    {
      id: 'sahab',
      cat: 'login',
      host: 'sahab-air.example',
      user: 'SA-4471829',
      pass: 'Gx7$mP2!kL9#vQ4z',
      folder: 'personal',
      age: 120,
      tone: 'info'
    },
    {
      id: 'mizan',
      cat: 'login',
      host: 'drive.mizan.example',
      user: 'sara@barq.example',
      pass: 'Tm4!qZ8#cW2&yR6e',
      folder: 'work',
      age: 75,
      tone: 'warning'
    },
    {
      id: 'nabd',
      cat: 'login',
      host: 'nabd.example',
      user: 'sara.alharbi',
      pass: 'Nabd!2019',
      folder: 'family',
      age: 900,
      tone: 'success'
    },
    {
      id: 'card1',
      cat: 'card',
      holder: 'SARA ALHARBI',
      number: '4111 1111 1111 1111',
      exp: '08/28',
      cvv: '123',
      folder: 'personal',
      age: 200,
      tone: 'primary'
    },
    {
      id: 'card2',
      cat: 'card',
      holder: 'SARA ALHARBI',
      number: '5555 5555 5555 4444',
      exp: '03/27',
      cvv: '456',
      folder: 'family',
      age: 310,
      tone: 'warning'
    },
    { id: 'wifi', cat: 'note', folder: 'family', age: 60, tone: 'neutral' },
    { id: 'codes', cat: 'note', folder: 'personal', age: 96, tone: 'neutral' },
    {
      id: 'me',
      cat: 'identity',
      email: 'sara@barq.example',
      phone: '0500000000',
      folder: 'personal',
      age: 30,
      tone: 'primary'
    },
    {
      id: 'work',
      cat: 'identity',
      email: 'sara@alwaha-trading.example',
      phone: '0110000000',
      folder: 'work',
      age: 150,
      tone: 'secondary'
    }
  ];
  // What «import» brings (named in TEXT.imported).
  var IMPORTED = [
    { host: 'taallam.example', user: 'sara.alharbi', pass: 'Lr5&wQ9!zN3#', tone: 'info' },
    { host: 'malaab.example', user: 'sara.h', pass: 'malaab2022', tone: 'success' },
    { host: 'maktaba.example', user: 'sara@barq.example', pass: 'Vb8#pK2$tM6!', tone: 'warning' }
  ];
  // The bank's sample accounts [last digits, balance] and moves [amount, day in TEXT.bank.days (or a date in
  // November 2026 for 2), day of the month].
  var ACCOUNTS = [
    [2041, 18450.75],
    [7720, 62300]
  ];
  var MOVES = [
    [-186.5, 0, 0],
    [21500, 1, 0],
    [-342.4, 2, 27],
    [-750, 2, 25]
  ];

  var TEXT = {
    ar: {
      browser: 'المتصفح',
      me: 'س',
      app: 'حصن',
      appSub: 'مدير كلمات المرور',
      version: 'حصن للمتصفح، الإصدار {v}',
      ext: {
        name: 'حصن: مدير كلمات المرور',
        locked: '{name}، مقفل',
        count: '{name}، تسجيلات الدخول لهذا الموقع: {n}'
      },
      titles: {
        bank: 'تسجيل الدخول | مصرف الواحة',
        bankIn: 'حساباتي | مصرف الواحة',
        shop: 'إنشاء حساب | نخلة',
        shopIn: 'أهلًا بك | نخلة',
        vault: 'خزنة حصن',
        new: 'تبويب جديد',
        none: 'تعذّر الوصول إلى الموقع',
        bye: 'إلى اللقاء | حصن'
      },
      letters: { bank: 'و', shop: 'ن', vault: 'ح', new: '+', none: '!', bye: 'ح' },
      // The browser's right-click menu on a sign-in field (Hisn's items) and the goodbye page's reasons.
      cm: { fill: 'املأ بحصن', gen: 'كلمة مرور قوية من حصن', open: 'افتح حصن' },
      bye: { reasons: ['لم أعد أحتاج إليها', 'أستخدم مديرًا آخر لكلمات المرور', 'لم تعمل كما توقعت'] },
      menus: {
        file: [
          'ملف',
          'تبويب جديد',
          'إعادة فتح التبويب المغلق',
          'إغلاق التبويب',
          'الانتقال إلى العنوان',
          'فتح خزنة حصن'
        ],
        edit: ['تحرير', 'تعبئة بيانات الدخول بحصن', 'اقتراح كلمة مرور قوية', 'قفل حصن'],
        view: ['عرض', 'إعادة تحميل الصفحة', 'إظهار زر حصن في الشريط', 'اقتراحات حصن داخل الحقول'],
        history: ['السجل', 'رجوع', 'تقدّم', 'زرتها مؤخرًا']
      },
      extMenu: ['الإضافات', 'تعمل في الصفحات التي تفتحها', 'تثبيت حصن في الشريط', 'فتح حصن'],
      lock: {
        title: 'حصن مقفل',
        lead: 'اكتب العبارة الرئيسية لتفتح خزنتك.',
        label: 'العبارة الرئيسية',
        hint: 'عبارة المثال: {p}',
        phrase: 'رمال نخلة قمر',
        useIt: 'اكتبها عني',
        wrong: 'العبارة غير صحيحة. جرّب عبارة المثال.',
        empty: 'اكتب العبارة الرئيسية أولًا.',
        unlock: 'افتح القفل',
        or: 'أو',
        touch: 'افتح بالبصمة',
        scanning: 'جارٍ التحقق من البصمة…',
        toSave: 'افتح القفل ليحفظ حصن بيانات الدخول إلى {host}.',
        sample: 'هذه خزنة تجريبية: لا تكتب فيها كلمة مرور حقيقية.'
      },
      pop: {
        tabs: ['الخزنة', 'المولّد', 'الأمان', 'الإعدادات'],
        search: 'ابحث في الخزنة',
        clear: 'امسح البحث',
        openVault: 'فتح الخزنة في تبويب',
        lock: 'اقفل حصن',
        add: 'عنصر جديد',
        site: 'لهذا الموقع',
        noSite: 'لا تسجيلات دخول محفوظة لهذا الموقع بعد.',
        fill: 'تعبئة',
        fillName: 'تعبئة {name}',
        identities: 'عبّئ النموذج من هويتك',
        all: 'كل العناصر',
        none: 'لا شيء يطابق «{q}».',
        back: 'رجوع إلى القائمة',
        fav: 'في المفضّلة',
        edit: 'تعديل',
        remove: 'حذف',
        save: 'حفظ',
        cancel: 'إلغاء',
        copy: 'نسخ {f}',
        copied: 'نُسخ',
        show: 'إظهار {f}',
        open: 'فتح الموقع',
        renews: 'يتجدد الرمز بعد {n} ثانية',
        clip: 'في الحافظة. ستُمسح بعد {n} ث',
        removed: 'حُذف «{name}».',
        undo: 'تراجع',
        saved: 'حُفظت التعديلات.',
        folder: 'المجلد',
        modified: 'آخر تعديل'
      },
      gen: {
        length: 'الطول',
        sets: ['حروف', 'أرقام', 'رموز'],
        setsHint: ['A–z', '0–9', '!#$'],
        again: 'ولّد كلمة أخرى',
        copy: 'نسخ',
        use: 'استخدمها في هذه الصفحة',
        history: 'كلمات ولّدتها مؤخرًا',
        noHistory: 'تظهر هنا الكلمات التي نسختها أو استبدلتها.',
        clearHistory: 'امسح السجل',
        last: 'يبقى نوع واحد على الأقل.',
        levels: ['ضعيفة', 'مقبولة', 'قوية', 'قوية جدًا'],
        crack: ['تُكسر في دقائق', 'تُكسر في أيام', 'تحتاج قرونًا لكسرها', 'لا يمكن كسرها عمليًا']
      },
      sec: {
        title: 'تقرير الأمان',
        score: 'درجة الأمان',
        verdict: ['تحتاج خزنتك إلى عناية', 'جيدة، ويمكن أن تكون أفضل', 'ممتازة، لا شيء يحتاج إلى إصلاح'],
        groups: {
          weak: 'كلمات مرور ضعيفة',
          reused: 'مستخدمة في أكثر من موقع',
          old: 'لم تتغير منذ أكثر من سنة'
        },
        tips: {
          weak: 'سهلة التخمين. ولّد بدلها كلمة قوية.',
          reused: 'إن تسرّبت من موقع، صارت المواقع الأخرى في خطر.',
          old: 'تغييرها من حين لآخر يقلل أثر أي تسريب قديم.'
        },
        fix: 'تغيير',
        fixName: 'تغيير كلمة مرور {name}',
        clean: 'لا مشكلات هنا.'
      },
      set: {
        autoLock: 'القفل التلقائي',
        lockOptions: ['بعد دقيقة', 'بعد {n} دقائق', 'بعد {n} دقيقة', 'بعد ساعة', 'عند إغلاق المتصفح'],
        autoFill: 'التعبئة عند تحميل الصفحة',
        autoFillHint: 'يعبّئ حصن أول تسجيل دخول للموقع حين تُفتح الصفحة.',
        inline: 'اقتراحات داخل الحقول',
        inlineHint: 'قائمة حصن تحت حقول الدخول والتسجيل.',
        never: 'مواقع لا يُعرض فيها الحفظ',
        noNever: 'لا مواقع مستثناة.',
        unblock: 'إزالة {host} من القائمة',
        lockNow: 'اقفل الآن'
      },
      fields: {
        name: 'الاسم',
        user: 'اسم المستخدم',
        pass: 'كلمة المرور',
        host: 'الموقع',
        holder: 'اسم حامل البطاقة',
        number: 'رقم البطاقة',
        exp: 'تاريخ الانتهاء',
        cvv: 'رمز التحقق',
        text: 'الملاحظة',
        full: 'الاسم الكامل',
        email: 'البريد الإلكتروني',
        phone: 'الجوال',
        address: 'العنوان',
        totp: 'رمز التحقق بخطوتين',
        folder: 'المجلد',
        cat: 'النوع'
      },
      cats: {
        all: 'كل العناصر',
        login: 'تسجيلات الدخول',
        card: 'البطاقات',
        note: 'الملاحظات الآمنة',
        identity: 'الهويات'
      },
      cat1: { login: 'تسجيل دخول', card: 'بطاقة', note: 'ملاحظة آمنة', identity: 'هوية' },
      folders: { personal: 'شخصي', work: 'العمل', family: 'العائلة', imported: 'مستورد' },
      items: {
        waha1: { name: 'مصرف الواحة (شخصي)' },
        waha2: { name: 'مصرف الواحة (الأعمال)' },
        barq: { name: 'بريد برق' },
        sirb: { name: 'سرب لمحادثات العمل' },
        shasha: { name: 'شاشة للبث' },
        sahab: { name: 'طيران السحاب' },
        mizan: { name: 'ميزان درايف' },
        nabd: { name: 'نادي نبض الرياضي' },
        card1: { name: 'بطاقة الواحة الائتمانية' },
        card2: { name: 'بطاقة العائلة' },
        wifi: { name: 'شبكة المنزل', text: 'اسم الشبكة: AlHarbi-Home\nالمفتاح: palm-tree-4417' },
        codes: {
          name: 'رموز استرداد بريد برق',
          text: 'احفظها في مكان آمن، وكل رمز يُستخدم مرة واحدة:\n7Q2M-9KD4\n3XHT-LL8P\n8WRC-2N6F'
        },
        me: { name: 'هويتي الشخصية', full: 'سارة الحربي', address: 'حي الياسمين، الرياض' },
        work: { name: 'هوية العمل', full: 'سارة الحربي، شركة الواحة للتجارة', address: 'طريق الملك فهد، الرياض' }
      },
      imported: ['منصة تعلّم', 'حجز الملاعب', 'المكتبة الرقمية'],
      bank: {
        name: 'مصرف الواحة',
        sub: 'الخدمات المصرفية الإلكترونية',
        secure: 'اتصال آمن',
        title: 'تسجيل الدخول',
        lead: 'ادخل إلى حساباتك وحوالاتك في أي وقت.',
        user: 'اسم المستخدم',
        pass: 'كلمة المرور',
        show: 'إظهار كلمة المرور',
        remember: 'تذكّر اسم المستخدم',
        go: 'تسجيل الدخول',
        going: 'جارٍ تسجيل الدخول…',
        errUser: 'اكتب اسم المستخدم.',
        errPass: 'اكتب كلمة المرور.',
        hisn: 'تعبئة بحصن',
        inlineLocked: 'حصن مقفل. افتحه لتعبئة بيانات الدخول.',
        inlineUnlock: 'افتح حصن',
        inlineManage: 'إدارة تسجيلات الدخول',
        inlineNone: 'لا تسجيلات دخول لهذا الموقع.',
        tipsTitle: 'نصائح للأمان',
        tips: [
          'لن نطلب منك كلمة المرور في اتصال أو رسالة.',
          'تأكد أن العنوان {host} قبل أن تكتب بياناتك.',
          'فعّل التحقق بخطوتين من إعدادات حسابك.'
        ],
        newHere: 'عميل جديد؟ افتح حسابك من أي فرع أو من التطبيق.',
        hello: 'مساء الخير، سارة',
        lastIn: 'آخر دخول: اليوم {t}',
        accounts: ['الحساب الجاري', 'حساب التوفير'],
        recent: 'آخر العمليات',
        moves: ['نخلة للتمور والقهوة', 'راتب شهر نوفمبر', 'فاتورة الكهرباء', 'تحويل إلى نورة'],
        days: ['اليوم', 'أمس'],
        out: 'تسجيل الخروج',
        foot: '© {y} مصرف الواحة. صفحة مثال لا تتصل بأي مصرف.'
      },
      shop: {
        name: 'نخلة',
        sub: 'تمور وقهوة من مزارعها',
        title: 'إنشاء حساب',
        lead: 'أنشئ حسابك لتتابع طلباتك وتحفظ عناوينك.',
        perksTitle: 'خصم {n} على أول طلب',
        perks: ['توصيل مجاني للطلبات فوق {money}', 'تتبّع طلبك خطوة بخطوة', 'إرجاع سهل خلال أسبوعين'],
        full: 'الاسم الكامل',
        email: 'البريد الإلكتروني',
        pass: 'كلمة المرور',
        show: 'إظهار كلمة المرور',
        reqs: ['{n} أحرف على الأقل', 'رقم واحد على الأقل', 'رمز واحد على الأقل'],
        offers: 'أرسلوا لي العروض الجديدة',
        go: 'إنشاء الحساب',
        going: 'جارٍ إنشاء الحساب…',
        terms: 'بإنشاء الحساب فإنك توافق على شروط الاستخدام وسياسة الخصوصية.',
        errFull: 'اكتب اسمك.',
        errEmail: 'اكتب بريدًا إلكترونيًا صحيحًا.',
        errPass: 'كلمة المرور قصيرة: {n} أحرف على الأقل.',
        suggestHead: 'حصن يقترح',
        suggest: 'استخدم كلمة مرور قوية',
        suggestNote: 'سيحفظها حصن لك، فلا داعي لتذكّرها.',
        suggestLocked: 'افتح حصن ليقترح كلمة مرور قوية.',
        welcome: 'أهلًا بك في نخلة، {name}!',
        ready: 'حسابك جاهز. استخدم هذا الرمز في أول طلب:',
        code: 'NAKHLA10',
        out: 'تسجيل الخروج',
        foot: '© {y} نخلة. متجر مثال لا يبيع شيئًا.'
      },
      offer: {
        save: 'هل يحفظ حصن بيانات الدخول إلى {host}؟',
        update: 'هل يحدّث حصن كلمة المرور المحفوظة لـ {user}؟',
        yes: 'حفظ',
        yesUpdate: 'تحديث',
        never: 'أبدًا لهذا الموقع',
        later: 'ليس الآن'
      },
      newtab: { search: 'ابحث أو اكتب عنوانًا', tiles: 'صفحات المثال' },
      none: {
        title: 'تعذّر الوصول إلى هذا الموقع',
        text: 'العنوان {url} ليس من صفحات هذا المثال.',
        back: 'رجوع',
        home: 'تبويب جديد'
      },
      vault: {
        fav: 'المفضّلة',
        foldersTitle: 'المجلدات',
        toolsTitle: 'الأدوات',
        tools: { codes: 'رموز التحقق بخطوتين', security: 'تقرير الأمان', trash: 'سلة المحذوفات' },
        section: 'القسم',
        search: 'ابحث في كل الخزنة',
        add: 'عنصر جديد',
        import: 'استيراد',
        export: 'تصدير',
        sample: 'كل ما في هذه الخزنة أمثلة مصطنعة: أسماء ومواقع وكلمات مرور لا وجود لها. لا تكتب هنا كلمة مرور حقيقية.',
        sampleTag: 'بيانات تجريبية',
        cols: ['الاسم', 'النوع', 'المجلد', 'آخر تعديل'],
        empty: 'لا عناصر هنا.',
        noMatch: 'لا شيء يطابق «{q}».',
        lock: 'اقفل الخزنة',
        close: 'إغلاق',
        move: 'نقل إلى مجلد',
        favKey: 'في المفضّلة',
        restore: 'استعادة',
        forget: 'حذف نهائي',
        emptyTrash: 'إفراغ السلة',
        trashNote: 'تبقى العناصر المحذوفة هنا حتى تُفرغ السلة.',
        codesNote: 'يتجدد كل رمز كل {n} ثانية، فانسخه قبل أن ينتهي.',
        noCodes: 'لا رموز تحقق في الخزنة.'
      },
      dialog: {
        addTitle: 'عنصر جديد',
        editTitle: 'تعديل «{name}»',
        generate: 'ولّد كلمة مرور قوية',
        show: 'إظهار كلمة المرور',
        save: 'حفظ العنصر',
        cancel: 'إلغاء',
        close: 'إغلاق',
        hostHint: 'مثل example.com',
        expHint: 'شهر/سنة، مثل 08/28',
        errName: 'اكتب اسمًا للعنصر.',
        errUser: 'اكتب اسم المستخدم أو البريد.',
        errPass: 'اكتب كلمة المرور أو ولّد واحدة.',
        errHost: 'اكتب عنوانًا صحيحًا مثل example.com.',
        errNumber: 'رقم البطاقة من {a} إلى {b} رقمًا.',
        errExp: 'اكتب التاريخ بالشكل شهر/سنة، مثل 08/28.',
        errText: 'اكتب نص الملاحظة.',
        errFull: 'اكتب الاسم الكامل.',
        errEmail: 'اكتب بريدًا إلكترونيًا صحيحًا.',
        importTitle: 'استيراد إلى حصن',
        importFrom: 'من أين؟',
        sources: ['متصفح كروم', 'متصفح سفاري', 'ملف CSV', 'مدير كلمات مرور آخر'],
        importGo: 'ابدأ الاستيراد',
        importing: 'جارٍ الاستيراد… {n}',
        importNote: 'هذا مثال: لن يُقرأ أي ملف من جهازك.',
        exportTitle: 'تصدير الخزنة؟',
        exportText: 'ملف CSV غير مشفّر: يستطيع كل من يفتحه أن يقرأ كلمات مرورك.',
        format: 'الصيغة',
        formats: ['CSV (غير مشفّر)', 'JSON مشفّر بالعبارة الرئيسية'],
        understand: 'أفهم أن الملف غير مشفّر',
        exportGo: 'تصدير',
        exporting: 'جارٍ التجهيز…',
        emptyTitle: 'إفراغ سلة المحذوفات؟',
        emptyText: 'ستُحذف العناصر نهائيًا ({n}) ولا يمكن استعادتها.',
        forgetTitle: 'حذف «{name}» نهائيًا؟',
        forgetText: 'لا يمكن التراجع عن هذا.',
        confirm: 'حذف نهائي'
      },
      toasts: {
        filled: 'عبّأ حصن بيانات الدخول.',
        autoFilled: 'عبّأ حصن بيانات الدخول حين فُتحت الصفحة.',
        identity: 'عبّأ حصن النموذج من هويتك.',
        strong: 'وضع حصن كلمة مرور قوية، وسيحفظها لك.',
        saved: 'حفظ حصن بيانات الدخول إلى {host}.',
        updated: 'حدّث حصن كلمة المرور المحفوظة.',
        never: 'لن يعرض حصن الحفظ في {host}.',
        added: 'أُضيف «{name}» إلى الخزنة.',
        edited: 'حُفظت تعديلات «{name}».',
        removed: 'نُقل «{name}» إلى سلة المحذوفات.',
        restored: 'استُعيد «{name}».',
        forgot: 'حُذف «{name}» نهائيًا.',
        emptied: 'أُفرغت سلة المحذوفات.',
        imported: 'استُورد {n} عناصر إلى مجلد «مستورد».',
        exported: 'جهز الملف {file}. هذا مثال، فلم يُحفظ شيء على جهازك.',
        fixed: 'غيّر حصن كلمة مرور «{name}». غيّرها في الموقع أيضًا.',
        locked: 'قُفل حصن.'
      }
    },
    en: {
      browser: 'Browser',
      me: 'S',
      app: 'Hisn',
      appSub: 'Password manager',
      version: 'Hisn for the browser, version {v}',
      ext: {
        name: 'Hisn: password manager',
        locked: '{name}, locked',
        count: '{name}, logins for this site: {n}'
      },
      titles: {
        bank: 'Sign in | Waha Bank',
        bankIn: 'My accounts | Waha Bank',
        shop: 'Create account | Nakhla',
        shopIn: 'Welcome | Nakhla',
        vault: 'Hisn vault',
        new: 'New tab',
        none: 'Site can’t be reached',
        bye: 'Goodbye | Hisn'
      },
      letters: { bank: 'W', shop: 'N', vault: 'H', new: '+', none: '!', bye: 'H' },
      cm: { fill: 'Fill with Hisn', gen: 'Strong password from Hisn', open: 'Open Hisn' },
      bye: { reasons: ['I don’t need it any more', 'I use another password manager', 'It didn’t work as I expected'] },
      menus: {
        file: ['File', 'New Tab', 'Reopen Closed Tab', 'Close Tab', 'Open Location', 'Open Hisn Vault'],
        edit: ['Edit', 'Fill Login with Hisn', 'Suggest a Strong Password', 'Lock Hisn'],
        view: ['View', 'Reload This Page', 'Show Hisn in the Toolbar', 'Hisn Suggestions in Fields'],
        history: ['History', 'Back', 'Forward', 'Recently Visited']
      },
      extMenu: ['Extensions', 'Works on the pages you open', 'Pin Hisn to the toolbar', 'Open Hisn'],
      lock: {
        title: 'Hisn is locked',
        lead: 'Enter your master phrase to open your vault.',
        label: 'Master phrase',
        hint: 'Sample phrase: {p}',
        phrase: 'sand palm moon',
        useIt: 'Type it for me',
        wrong: 'That phrase doesn’t match. Try the sample phrase.',
        empty: 'Enter the master phrase first.',
        unlock: 'Unlock',
        or: 'or',
        touch: 'Unlock with fingerprint',
        scanning: 'Checking your fingerprint…',
        toSave: 'Unlock so Hisn can save the login for {host}.',
        sample: 'This is a sample vault: never type a real password in it.'
      },
      pop: {
        tabs: ['Vault', 'Generator', 'Security', 'Settings'],
        search: 'Search the vault',
        clear: 'Clear the search',
        openVault: 'Open the vault in a tab',
        lock: 'Lock Hisn',
        add: 'New item',
        site: 'For this site',
        noSite: 'No logins saved for this site yet.',
        fill: 'Fill',
        fillName: 'Fill {name}',
        identities: 'Fill the form from your identity',
        all: 'All items',
        none: 'Nothing matches “{q}”.',
        back: 'Back to the list',
        fav: 'Favorite',
        edit: 'Edit',
        remove: 'Delete',
        save: 'Save',
        cancel: 'Cancel',
        copy: 'Copy {f}',
        copied: 'Copied',
        show: 'Show {f}',
        open: 'Open site',
        renews: 'The code renews in {n} seconds',
        clip: 'On the clipboard. Clears in {n} s',
        removed: '“{name}” deleted.',
        undo: 'Undo',
        saved: 'Changes saved.',
        folder: 'Folder',
        modified: 'Modified'
      },
      gen: {
        length: 'Length',
        sets: ['Letters', 'Numbers', 'Symbols'],
        setsHint: ['A–z', '0–9', '!#$'],
        again: 'Generate another',
        copy: 'Copy',
        use: 'Use it on this page',
        history: 'Recently generated',
        noHistory: 'Passwords you copied or replaced show here.',
        clearHistory: 'Clear history',
        last: 'Keep at least one kind.',
        levels: ['Weak', 'Fair', 'Strong', 'Very strong'],
        crack: ['Cracked in minutes', 'Cracked in days', 'Takes centuries to crack', 'Practically uncrackable']
      },
      sec: {
        title: 'Security report',
        score: 'Security score',
        verdict: ['Your vault needs attention', 'Good, and it could be better', 'Excellent, nothing to fix'],
        groups: {
          weak: 'Weak passwords',
          reused: 'Used on more than one site',
          old: 'Not changed in over a year'
        },
        tips: {
          weak: 'Easy to guess. Generate a strong one instead.',
          reused: 'If one site leaks it, the other sites are at risk.',
          old: 'Changing them now and then limits any old leak.'
        },
        fix: 'Change',
        fixName: 'Change the password for {name}',
        clean: 'No problems here.'
      },
      set: {
        autoLock: 'Auto-lock',
        lockOptions: [
          'After 1 minute',
          'After {n} minutes',
          'After {n} minutes',
          'After 1 hour',
          'When the browser closes'
        ],
        autoFill: 'Fill when a page loads',
        autoFillHint: 'Hisn fills the site’s first login as soon as the page opens.',
        inline: 'Suggestions in fields',
        inlineHint: 'Hisn’s menu under sign-in and sign-up fields.',
        never: 'Sites never offered for saving',
        noNever: 'No sites excluded.',
        unblock: 'Remove {host} from the list',
        lockNow: 'Lock now'
      },
      fields: {
        name: 'Name',
        user: 'Username',
        pass: 'Password',
        host: 'Website',
        holder: 'Cardholder name',
        number: 'Card number',
        exp: 'Expiry date',
        cvv: 'Security code',
        text: 'Note',
        full: 'Full name',
        email: 'Email',
        phone: 'Mobile',
        address: 'Address',
        totp: 'Two-step code',
        folder: 'Folder',
        cat: 'Type'
      },
      cats: {
        all: 'All items',
        login: 'Logins',
        card: 'Cards',
        note: 'Secure notes',
        identity: 'Identities'
      },
      cat1: { login: 'Login', card: 'Card', note: 'Secure note', identity: 'Identity' },
      folders: { personal: 'Personal', work: 'Work', family: 'Family', imported: 'Imported' },
      items: {
        waha1: { name: 'Waha Bank (personal)' },
        waha2: { name: 'Waha Bank (business)' },
        barq: { name: 'Barq Mail' },
        sirb: { name: 'Sirb work chat' },
        shasha: { name: 'Shasha streaming' },
        sahab: { name: 'Sahab Air' },
        mizan: { name: 'Mizan Drive' },
        nabd: { name: 'Nabd Gym' },
        card1: { name: 'Waha credit card' },
        card2: { name: 'Family debit card' },
        wifi: { name: 'Home Wi-Fi', text: 'Network: AlHarbi-Home\nKey: palm-tree-4417' },
        codes: {
          name: 'Barq Mail recovery codes',
          text: 'Keep them somewhere safe; each code works once:\n7Q2M-9KD4\n3XHT-LL8P\n8WRC-2N6F'
        },
        me: { name: 'Personal identity', full: 'Sara Alharbi', address: 'Al Yasmin, Riyadh' },
        work: { name: 'Work identity', full: 'Sara Alharbi, Al Waha Trading', address: 'King Fahd Road, Riyadh' }
      },
      imported: ['Taallam learning', 'Pitch booking', 'Digital library'],
      bank: {
        name: 'Waha Bank',
        sub: 'Online banking',
        secure: 'Secure connection',
        title: 'Sign in',
        lead: 'Reach your accounts and transfers at any time.',
        user: 'Username',
        pass: 'Password',
        show: 'Show password',
        remember: 'Remember my username',
        go: 'Sign in',
        going: 'Signing in…',
        errUser: 'Enter your username.',
        errPass: 'Enter your password.',
        hisn: 'Fill with Hisn',
        inlineLocked: 'Hisn is locked. Unlock it to fill your login.',
        inlineUnlock: 'Unlock Hisn',
        inlineManage: 'Manage logins',
        inlineNone: 'No logins for this site.',
        tipsTitle: 'Security tips',
        tips: [
          'We will never ask for your password in a call or a message.',
          'Check that the address is {host} before you type anything.',
          'Turn on two-step sign-in in your account settings.'
        ],
        newHere: 'New customer? Open an account at any branch or in the app.',
        hello: 'Good evening, Sara',
        lastIn: 'Last sign-in: today at {t}',
        accounts: ['Current account', 'Savings account'],
        recent: 'Recent activity',
        moves: ['Nakhla dates and coffee', 'November salary', 'Electricity bill', 'Transfer to Noura'],
        days: ['Today', 'Yesterday'],
        out: 'Sign out',
        foot: '© {y} Waha Bank. A sample page that connects to no bank.'
      },
      shop: {
        name: 'Nakhla',
        sub: 'Dates and coffee from the farm',
        title: 'Create your account',
        lead: 'Create an account to follow your orders and keep your addresses.',
        perksTitle: '{n} off your first order',
        perks: [
          'Free delivery on orders over {money}',
          'Follow your order step by step',
          'Easy returns within two weeks'
        ],
        full: 'Full name',
        email: 'Email',
        pass: 'Password',
        show: 'Show password',
        reqs: ['At least {n} characters', 'At least one number', 'At least one symbol'],
        offers: 'Send me new offers',
        go: 'Create account',
        going: 'Creating your account…',
        terms: 'By creating an account you agree to the terms of use and the privacy policy.',
        errFull: 'Enter your name.',
        errEmail: 'Enter a valid email address.',
        errPass: 'The password is too short: at least {n} characters.',
        suggestHead: 'Hisn suggests',
        suggest: 'Use a strong password',
        suggestNote: 'Hisn will save it for you, so you don’t have to remember it.',
        suggestLocked: 'Unlock Hisn to get a strong password.',
        welcome: 'Welcome to Nakhla, {name}!',
        ready: 'Your account is ready. Use this code on your first order:',
        code: 'NAKHLA10',
        out: 'Sign out',
        foot: '© {y} Nakhla. A sample shop that sells nothing.'
      },
      offer: {
        save: 'Should Hisn save the login for {host}?',
        update: 'Should Hisn update the saved password for {user}?',
        yes: 'Save',
        yesUpdate: 'Update',
        never: 'Never for this site',
        later: 'Not now'
      },
      newtab: { search: 'Search or type an address', tiles: 'The example’s pages' },
      none: {
        title: 'This site can’t be reached',
        text: 'The address {url} isn’t one of this example’s pages.',
        back: 'Back',
        home: 'New tab'
      },
      vault: {
        fav: 'Favorites',
        foldersTitle: 'Folders',
        toolsTitle: 'Tools',
        tools: { codes: 'Two-step codes', security: 'Security report', trash: 'Trash' },
        section: 'Section',
        search: 'Search the whole vault',
        add: 'New item',
        import: 'Import',
        export: 'Export',
        sample:
          'Everything in this vault is made up: names, sites and passwords that don’t exist. Never type a real password here.',
        sampleTag: 'Sample data',
        cols: ['Name', 'Type', 'Folder', 'Modified'],
        empty: 'No items here.',
        noMatch: 'Nothing matches “{q}”.',
        lock: 'Lock the vault',
        close: 'Close',
        move: 'Move to folder',
        favKey: 'Favorite',
        restore: 'Restore',
        forget: 'Delete for good',
        emptyTrash: 'Empty trash',
        trashNote: 'Deleted items stay here until you empty the trash.',
        codesNote: 'Each code renews every {n} seconds, so copy it before it runs out.',
        noCodes: 'No two-step codes in the vault.'
      },
      dialog: {
        addTitle: 'New item',
        editTitle: 'Edit “{name}”',
        generate: 'Generate a strong password',
        show: 'Show password',
        save: 'Save item',
        cancel: 'Cancel',
        close: 'Close',
        hostHint: 'Like example.com',
        expHint: 'MM/YY, like 08/28',
        errName: 'Give the item a name.',
        errUser: 'Enter a username or email.',
        errPass: 'Enter a password or generate one.',
        errHost: 'Enter a valid address like example.com.',
        errNumber: 'A card number has {a} to {b} digits.',
        errExp: 'Write the date as MM/YY, like 08/28.',
        errText: 'Write the note.',
        errFull: 'Enter the full name.',
        errEmail: 'Enter a valid email address.',
        importTitle: 'Import into Hisn',
        importFrom: 'From where?',
        sources: ['Chrome', 'Safari', 'A CSV file', 'Another password manager'],
        importGo: 'Start importing',
        importing: 'Importing… {n}',
        importNote: 'This is an example: no file on your computer is read.',
        exportTitle: 'Export the vault?',
        exportText: 'A CSV file is not encrypted: anyone who opens it can read your passwords.',
        format: 'Format',
        formats: ['CSV (not encrypted)', 'JSON encrypted with the master phrase'],
        understand: 'I understand the file is not encrypted',
        exportGo: 'Export',
        exporting: 'Preparing…',
        emptyTitle: 'Empty the trash?',
        emptyText: 'The items will be deleted for good ({n}) and can’t be restored.',
        forgetTitle: 'Delete “{name}” for good?',
        forgetText: 'This can’t be undone.',
        confirm: 'Delete for good'
      },
      toasts: {
        filled: 'Hisn filled your login.',
        autoFilled: 'Hisn filled your login when the page opened.',
        identity: 'Hisn filled the form from your identity.',
        strong: 'Hisn put in a strong password and will save it for you.',
        saved: 'Hisn saved the login for {host}.',
        updated: 'Hisn updated the saved password.',
        never: 'Hisn won’t offer to save on {host}.',
        added: '“{name}” added to the vault.',
        edited: 'Changes to “{name}” saved.',
        removed: '“{name}” moved to the trash.',
        restored: '“{name}” restored.',
        forgot: '“{name}” deleted for good.',
        emptied: 'The trash is empty.',
        imported: '{n} items imported into the “Imported” folder.',
        exported: '{file} is ready. This is an example, so nothing was saved on your computer.',
        fixed: 'Hisn changed the password for “{name}”. Change it on the site too.',
        locked: 'Hisn is locked.'
      }
    }
  };

  // Line drawings on a 24 grid for what the kit and the identity's icons do not draw.
  var GLYPHS = {
    shield: [
      'M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z',
      'M12 9.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
      'M12 12.8v2.8'
    ],
    shieldCheck: ['M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z', 'M8.7 12.2l2.3 2.3 4.4-4.6'],
    key: ['M8 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', 'M11.5 12h8.5', 'M17 12v3', 'M20 12v2.5'],
    card: ['M3.5 6.5h17v11h-17z', 'M3.5 10h17', 'M7 14.5h3'],
    note: ['M6.5 3.5h11v17h-11z', 'M9 8h6', 'M9 11.5h6', 'M9 15h4'],
    id: [
      'M4 5.5h16v13H4z',
      'M9 8.7a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
      'M6 16.2c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4',
      'M14.5 10h3',
      'M14.5 13.5h3'
    ],
    copy: ['M8.5 8.5h10v12h-10z', 'M5.5 15.5v-12h10'],
    eye: [
      'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z',
      'M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z'
    ],
    eyeOff: [
      'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z',
      'M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z',
      'M4 4l16 16'
    ],
    open: [
      'M14 4.5h5.5V10',
      'M19.5 4.5L11 13',
      'M17 13.5v5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7h5'
    ],
    pencil: ['M15.5 4.5l4 4L8 20H4v-4z', 'M13 7l4 4'],
    bin: ['M5 7h14', 'M9.5 7V4.5h5V7', 'M7 7l.9 13h8.2L17 7'],
    again: ['M19.5 12a7.5 7.5 0 1 1-2.2-5.3', 'M19.5 4.5v4h-4'],
    dice: ['M5 5h14v14H5z', 'M9 9h.01', 'M15 15h.01', 'M15 9h.01', 'M9 15h.01', 'M12 12h.01'],
    safe: ['M4 4.5h16v14H4z', 'M6.5 18.5V20', 'M17.5 18.5V20', 'M13 8.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', 'M7.5 9.5v3'],
    fingerprint: [
      'M6.2 7.6A7.5 7.5 0 0 1 19.4 12',
      'M4.6 11a7.6 7.6 0 0 0-.1 1.3v1.4',
      'M8 19.6c.9-1.9 1.4-4.2 1.4-7a2.6 2.6 0 0 1 5.2 0c0 1.1 0 2.2-.2 3.2',
      'M12 12.6c0 3.3-.7 6-2.1 8.2',
      'M17.6 15.6c-.2 1.6-.7 3.1-1.4 4.4',
      'M7 15.4c.2-1 .3-1.9.3-2.8a4.7 4.7 0 0 1 8.2-3.1'
    ],
    imports: ['M12 3.5v11', 'M7.5 10l4.5 4.5 4.5-4.5', 'M4.5 16.5v3h15v-3'],
    exports: ['M12 14.5v-11', 'M7.5 8L12 3.5 16.5 8', 'M4.5 16.5v3h15v-3'],
    warn: ['M12 4l9 16H3z', 'M12 10v4.5', 'M12 17.5h.01'],
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'],
    folder: ['M3.5 7a2 2 0 0 1 2-2h3.8l2 2h7.2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z'],
    timer: ['M12 7.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z', 'M12 10.5v3.5', 'M9.5 3.5h5'],
    grid: ['M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M13.5 13.5h6v6h-6z'],
    pin: ['M9 3.5h6l-1 5.5 3 3V14H7v-2l3-3z', 'M12 14v6.5']
  };

  var CSS = [
    // The browser window plays its opening animation only when it opens: a redraw replaces the whole scene.
    '.pw-win { animation: none; font-size: 13px; }',
    '.pw-win[data-enter="true"] { animation: dv-open 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.pw-win .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.pw-win :where(input, textarea, select) { font: inherit; }',
    '.pw-win .hw-btn { font-size: 13px; padding-block: 6px; padding-inline: 14px; }',
    '.pw-win :where(.pw-pagebox, .pw-pop) button { cursor: pointer; }',
    '.pw-win :where(.pw-pagebox, .pw-pop) button:disabled { cursor: default; }',
    // The menu bar's glass on a layer of its own, so its menus blur the window under them (as in desktop.js).
    '.dv-menubar { background: none; -webkit-backdrop-filter: none; backdrop-filter: none; }',
    '.dv-menubar::before { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--color-background) 58%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); }',

    // The extension's key in the toolbar, with its count.
    // The kit's toolbar key (ext.action) in Hisn's look: its mark in the primary color (muted while locked), a lock
    // mark, and its count with a ring of the toolbar's color.
    '.pw-win .xt-action[aria-expanded="true"] { background: color-mix(in srgb, var(--color-primary) 14%, transparent); }',
    '.pw-win .xt-action .xt-tile[data-icon="glyph"] { inline-size: 20px; block-size: 20px; color: var(--color-primary); }',
    '.pw-win .xt-action .xt-tile[data-icon="glyph"] > .dv-glyph { inline-size: 20px; block-size: 20px; }',
    '.pw-win .xt-action[data-locked="true"] .xt-tile[data-icon="glyph"] { color: var(--color-muted-text); }',
    '.pw-win .xt-badge:not([data-dot="true"]) { block-size: 17px; border-radius: 9px; border: 2px solid var(--color-background); box-shadow: none; font: 700 9.5px/13px var(--font-numerals); font-variant-numeric: normal; }',
    '.pw-win .xt-badge[data-enter="true"] { animation: pw-pop 0.3s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '.pw-lockdot { position: absolute; inset-block-end: 3px; inset-inline-end: 2px; display: grid; place-items: center; inline-size: 13px; block-size: 13px; border-radius: 50%; background: var(--color-background); color: var(--color-muted-text); }',
    '.pw-lockdot .dv-glyph { inline-size: 10px; block-size: 10px; }',

    // The page under the toolbar: a box of its own that does not scroll; its content scrolls inside it.
    '.pw-pagebox { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden; font-size: 14px; line-height: 1.5; color: var(--color-on-surface); background: var(--color-background); }',
    '.pw-scroll { position: relative; flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; }',
    '.pw-loadbar { position: absolute; z-index: 8; inset-block-start: 0; inset-inline: 0; block-size: 2px; background: var(--color-primary); transform-origin: 0 50%; animation: pw-load 0.4s ease-out both; pointer-events: none; }',
    '.scene[dir="rtl"] .pw-loadbar { transform-origin: 100% 50%; }',
    '@keyframes pw-load { from { transform: scaleX(0.08); } to { transform: scaleX(1); opacity: 0.3; } }',
    '.pw-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-block-size: 32px; padding: 4px 12px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: background-color 0.15s, border-color 0.15s, color 0.15s; }',
    '.pw-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.pw-btn:active:not(:disabled) { transform: scale(0.98); }',
    '.pw-btn:disabled { opacity: 0.5; }',
    '.pw-btn .dv-glyph, .pw-btn .hw-icon { inline-size: 15px; block-size: 15px; }',
    '.pw-btn[data-done="true"] { color: var(--color-success); border-color: var(--color-success); }',
    '.pw-btn--primary { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.pw-btn--primary:hover:not(:disabled) { background: color-mix(in srgb, var(--color-primary) 86%, var(--color-on-surface)); }',
    '.pw-btn--danger { color: var(--color-danger); }',
    '.pw-btn--solid-danger { color: var(--color-background); background: var(--color-danger); border-color: var(--color-danger); }',
    '.pw-btn--ghost { border-color: transparent; background: none; }',
    '.pw-link { padding: 2px 4px; border: 0; background: none; color: var(--color-accent-text); font-size: 12.5px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }',
    '.pw-ib { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--color-on-surface); transition: background-color 0.15s, color 0.15s; }',
    '.pw-ib:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.pw-ib[aria-pressed="true"] { color: var(--color-primary); }',
    '.pw-ib:disabled { opacity: 0.4; }',
    '.pw-ib .dv-glyph, .pw-ib .hw-icon { inline-size: 17px; block-size: 17px; }',
    '.pw-ib[data-done="true"] { display: inline-flex; gap: 4px; inline-size: auto; padding-inline: 8px; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, transparent); font-size: 11.5px; font-weight: 700; }',
    '.pw-ib[data-done="true"] .hw-icon { inline-size: 13px; block-size: 13px; }',
    '.pw-back .hw-icon { transform: rotate(180deg); }',

    // Fields, ticks and switches
    '.pw-f { display: grid; gap: 5px; min-inline-size: 0; }',
    '.pw-f > label, .pw-f > .pw-label { font-size: 13px; font-weight: 600; }',
    '.pw-fwrap { position: relative; display: flex; align-items: center; min-inline-size: 0; }',
    '.pw-in { inline-size: 100%; min-inline-size: 0; block-size: 40px; padding-inline: 12px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); font-size: 14px; transition: border-color 0.15s, box-shadow 0.15s, background-color 0.25s; }',
    '.pw-in[data-end="1"] { padding-inline-end: 42px; }',
    '.pw-in[data-end="2"] { padding-inline-end: 74px; }',
    'textarea.pw-in { block-size: auto; min-block-size: 5.5em; padding-block: 8px; resize: vertical; }',
    '.pw-in:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 22%, transparent); }',
    '.pw-in[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.pw-in[data-filled="true"] { background: color-mix(in srgb, var(--color-primary) 9%, var(--color-background)); border-color: color-mix(in srgb, var(--color-primary) 50%, var(--color-control-border)); }',
    '.pw-mask { -webkit-text-security: disc; }',
    '.pw-ends { position: absolute; inset-inline-end: 5px; display: flex; gap: 2px; }',
    '.pw-ends .pw-ib { inline-size: 30px; block-size: 30px; color: var(--color-muted-text); }',
    '.pw-ends .pw-hisn { color: var(--color-primary); }',
    '.pw-err { font-size: 12.5px; color: var(--color-danger); }',
    '.pw-hint { font-size: 12px; color: var(--color-muted-text); }',
    '.pw-check { display: inline-flex; align-items: center; gap: 8px; padding: 0; border: 0; background: none; color: inherit; font-size: 13px; text-align: start; }',
    '.pw-check > span:first-child { display: grid; place-items: center; flex: none; inline-size: 18px; block-size: 18px; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); transition: background-color 0.15s, border-color 0.15s; }',
    '.pw-check[aria-checked="true"] > span:first-child { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.pw-check .hw-icon { inline-size: 12px; block-size: 12px; }',
    '.pw-switch { position: relative; flex: none; inline-size: 36px; block-size: 21px; padding: 0; border: 0; border-radius: 999px; background: var(--color-control-border); transition: background-color 0.2s; }',
    '.pw-switch::after { content: ""; position: absolute; inset-block-start: 2.5px; inset-inline-start: 2.5px; inline-size: 16px; block-size: 16px; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s ease-out; }',
    '.pw-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.pw-switch[aria-checked="true"]::after { inset-inline-start: 17.5px; }',
    '.pw-switch[aria-disabled="true"] { opacity: 0.55; }',
    '.pw-select { min-inline-size: 0; max-inline-size: 100%; block-size: 32px; padding-inline: 8px; border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-background); color: var(--color-on-surface); font-size: 12.5px; }',

    // Tiles of the items
    '.pw-tile { display: grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; border-radius: 8px; font: 700 14px/1 var(--font-heading); color: var(--color-on-primary); background: var(--color-primary); }',
    '.pw-tile[data-tone="secondary"] { color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.pw-tile[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 16%, var(--color-background)); }',
    '.pw-tile[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-background)); }',
    '.pw-tile[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 14%, var(--color-background)); }',
    '.pw-tile[data-tone="info"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 15%, var(--color-background)); }',
    '.pw-tile[data-tone="neutral"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-background)); }',
    '.pw-tile .dv-glyph { inline-size: 16px; block-size: 16px; }',

    // A password in characters: digits and symbols in their own colors, as password managers show them.
    '.pw-pw { font-family: var(--font-numerals); letter-spacing: 0.03em; overflow-wrap: anywhere; }',
    '.pw-pw > [data-c="d"] { color: var(--color-info); }',
    '.pw-pw > [data-c="s"] { color: var(--color-danger); }',
    '.pw-meter { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; }',
    '.pw-meter > span { block-size: 4px; border-radius: 2px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); transition: background-color 0.25s; }',
    '.pw-meter[data-level="0"] > span:first-child { background: var(--color-danger); }',
    '.pw-meter[data-level="1"] > span:nth-child(-n + 2) { background: var(--color-warning); }',
    '.pw-meter[data-level="2"] > span:nth-child(-n + 3) { background: var(--color-success); }',
    '.pw-meter[data-level="3"] > span { background: var(--color-success); }',
    '.pw-strength { display: grid; gap: 5px; font-size: 12px; }',
    '.pw-strength > span { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 8px; color: var(--color-muted-text); }',
    '.pw-strength b { color: var(--color-on-surface); }',
    '.pw-strength b[data-level="0"] { color: var(--color-danger); }',
    '.pw-strength b[data-level="1"] { color: var(--color-warning); }',
    '.pw-strength b[data-level="2"], .pw-strength b[data-level="3"] { color: var(--color-success); }',

    // Two-step codes: the code and a ring that counts down the 30 seconds.
    '.pw-totp { display: flex; align-items: center; gap: 8px; }',
    '.pw-code { font: 600 16px/1.2 var(--font-numerals); letter-spacing: 0.08em; white-space: nowrap; transition: color 0.2s; }',
    '.pw-ring { position: relative; display: grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; }',
    '.pw-ring svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; transform: rotate(-90deg); }',
    '.pw-ring circle, .pw-score circle { fill: none; }',
    '.pw-ring circle { stroke-width: 2.6; }',
    '.pw-track { stroke: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.pw-ring .pw-arc { stroke: var(--color-primary); stroke-linecap: round; transition: stroke-dashoffset 1s linear, stroke 0.2s; }',
    '.pw-ring > span { font: 700 9px/1 var(--font-numerals); }',
    '.pw-totp[data-low="true"] .pw-arc { stroke: var(--color-danger); }',
    '.pw-totp[data-low="true"] .pw-code { color: var(--color-danger); }',

    // Toasts and the bar under the toolbar
    '.pw-toast { position: absolute; z-index: 30; inset-block-end: 14px; inset-inline: 0; margin-inline: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; inline-size: max-content; max-inline-size: calc(100% - 28px); padding: 8px 14px; border-radius: var(--radius-md); color: var(--color-background); background: var(--color-on-surface); box-shadow: var(--shadow-lg); font-size: 13px; }',
    '.pw-toast[data-enter="true"] { animation: pw-rise 0.24s ease-out; }',
    '.pw-toast .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.pw-toast button, .pw-pnote button { padding: 0; border: 0; background: none; color: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.pw-offer { position: relative; z-index: 9; flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 8px 14px; font-size: 13px; background: var(--color-surface); border-block-end: 1px solid var(--color-border); box-shadow: var(--shadow-sm); }',
    '.pw-offer[data-enter="true"] { animation: pw-drop 0.28s ease-out; }',
    '.pw-offer-text { flex: 1 1 14rem; min-inline-size: 0; display: grid; }',
    '.pw-offer-text > span { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.pw-offer-keys { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.pw-logo { display: grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 8px; color: var(--color-on-primary); background: var(--color-primary); }',
    '.pw-logo .dv-glyph { inline-size: 18px; block-size: 18px; }',

    // The sites: the bank
    '.pw-site { min-block-size: 100%; display: flex; flex-direction: column; }',
    '.pw-bank { background: color-mix(in srgb, var(--color-secondary) 6%, var(--color-background)); }',
    '.pw-shop { background: color-mix(in srgb, var(--color-warning) 7%, var(--color-background)); }',
    '.pw-site-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 12px 24px; background: var(--color-background); border-block-end: 1px solid var(--color-border); }',
    '.pw-brand { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }',
    '.pw-mark { display: grid; place-items: center; flex: none; inline-size: 34px; block-size: 34px; border-radius: 10px; font: 700 17px/1 var(--font-heading); color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.pw-shop .pw-mark { border-radius: 50%; color: var(--color-neutral-50); background: var(--color-neutral-900); }',
    '.pw-brand > span:last-child { display: grid; min-inline-size: 0; line-height: 1.25; }',
    '.pw-brand strong { font-family: var(--font-heading); font-size: 16px; }',
    '.pw-brand small { font-size: 12px; color: var(--color-muted-text); }',
    '.pw-site-top > :last-child:not(.pw-brand) { margin-inline-start: auto; }',
    '.pw-safe { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; font-size: 12px; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, transparent); }',
    '.pw-safe .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.pw-main { flex: 1; display: grid; grid-template-columns: minmax(0, 400px) minmax(0, 1fr); align-items: start; gap: 24px; inline-size: 100%; max-inline-size: 980px; margin-inline: auto; padding: 28px 24px; }',
    '.pw-card { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 22px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-md); }',
    '.pw-card h1 { margin: 0; font-family: var(--font-heading); font-size: 22px; line-height: 1.25; overflow-wrap: anywhere; }',
    '.pw-card > p { margin: -6px 0 0; color: var(--color-muted-text); }',
    '.pw-go { inline-size: 100%; min-block-size: 42px; border: 0; border-radius: var(--radius-md); font-size: 14px; font-weight: 700; color: var(--color-on-secondary); background: var(--color-secondary); transition: opacity 0.2s, transform 0.15s; }',
    '.pw-go:active:not(:disabled) { transform: scale(0.99); }',
    '.pw-go:disabled { opacity: 0.7; }',
    '.pw-win .pw-wide { inline-size: 100%; justify-content: center; min-block-size: 42px; font-size: 14px; }',
    '.pw-wide:disabled { opacity: 0.7; }',
    '.pw-shop .pw-go { color: var(--color-neutral-50); background: var(--color-neutral-900); }',
    '.scene[data-mode="dark"] .pw-shop .pw-go, .scene[data-mode="dark"] .pw-shop .pw-mark { color: var(--color-neutral-950); background: var(--color-neutral-100); }',
    '.pw-aside { display: grid; gap: 12px; padding: 6px 4px; }',
    '.pw-aside h2 { margin: 0; font-family: var(--font-heading); font-size: 18px; line-height: 1.3; }',
    '.pw-aside ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }',
    '.pw-aside li { display: flex; gap: 10px; align-items: flex-start; color: var(--color-muted-text); }',
    '.pw-aside li > .hw-icon, .pw-aside li > .dv-glyph { flex: none; inline-size: 18px; block-size: 18px; margin-block-start: 2px; color: var(--color-success); }',
    '.pw-foot { padding: 14px 24px; font-size: 12px; color: var(--color-muted-text); border-block-start: 1px solid var(--color-border); background: var(--color-background); }',
    '.pw-small { margin: 0; font-size: 12.5px; color: var(--color-muted-text); }',
    // The inline menu under a field (Hisn's), anchored to the field.
    '.pw-inline { position: absolute; z-index: 20; inset-block-start: calc(100% + 6px); inset-inline: 0; display: grid; padding: 6px; border-radius: 12px; background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); font-size: 13px; line-height: 1.4; }',
    '.pw-inline[data-enter="true"] { animation: pw-pop 0.16s ease-out; }',
    '.pw-inline-head { display: flex; align-items: center; gap: 6px; padding: 3px 8px 6px; font-size: 11.5px; font-weight: 700; color: var(--color-muted-text); }',
    '.pw-inline-head .dv-glyph { inline-size: 14px; block-size: 14px; color: var(--color-primary); }',
    '.pw-inline-head bdi { font-weight: 500; }',
    '.pw-opt { display: flex; align-items: center; gap: 10px; inline-size: 100%; padding: 7px 8px; border: 0; border-radius: 8px; background: none; color: inherit; text-align: start; }',
    '.pw-opt:hover, .pw-opt:focus-visible { outline: none; background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.pw-opt > span:last-child { display: grid; flex: 1; min-inline-size: 0; }',
    '.pw-opt strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-opt small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.pw-opt .pw-pw { justify-self: start; max-inline-size: 100%; font-size: 12px; color: var(--color-on-surface); }',
    '.pw-inline-foot { display: flex; flex-wrap: wrap; gap: 4px; margin-block-start: 4px; padding-block-start: 4px; border-block-start: 1px solid var(--color-border); }',
    '.pw-inline > p { margin: 0; padding: 2px 8px 6px; color: var(--color-muted-text); }',
    // The bank's accounts after signing in
    '.pw-accounts { flex: 1; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 16px; inline-size: 100%; max-inline-size: 980px; margin-inline: auto; padding: 24px; }',
    '.pw-accounts h1 { margin: 0; font-family: var(--font-heading); font-size: 22px; }',
    '.pw-balances { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); gap: 12px; }',
    '.pw-balance { display: grid; gap: 4px; padding: 16px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); }',
    '.pw-balance small { color: var(--color-muted-text); }',
    '.pw-balance strong { font: 700 22px/1.2 var(--font-numerals); overflow-wrap: anywhere; }',
    '.pw-moves { margin: 0; padding: 0; list-style: none; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); }',
    '.pw-moves > li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 10px 16px; }',
    '.pw-moves > li + li { border-block-start: 1px solid var(--color-border); }',
    '.pw-moves > li > span:first-child { flex: 1; min-inline-size: 0; display: grid; }',
    '.pw-moves small { color: var(--color-muted-text); }',
    '.pw-moves b { font-family: var(--font-numerals); }',
    '.pw-moves b[data-in="true"] { color: var(--color-success); }',
    '.pw-row-end { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }',
    // The shop
    '.pw-perks { display: grid; gap: 12px; padding: 20px; border-radius: var(--radius-lg); color: var(--color-neutral-50); background: linear-gradient(150deg, var(--color-neutral-900), color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-900))); }',
    '.pw-perks h2 { margin: 0; font-family: var(--font-heading); font-size: 20px; line-height: 1.3; }',
    '.pw-perks ul { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }',
    '.pw-perks li { display: flex; gap: 8px; align-items: flex-start; }',
    '.pw-perks .hw-icon { flex: none; inline-size: 16px; block-size: 16px; margin-block-start: 3px; }',
    '.pw-reqs { display: grid; gap: 3px; margin: 0; padding: 0; list-style: none; font-size: 12px; color: var(--color-muted-text); }',
    '.pw-reqs > li { display: flex; align-items: center; gap: 6px; }',
    '.pw-reqs > li::before { content: ""; flex: none; inline-size: 7px; block-size: 7px; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 25%, transparent); transition: background-color 0.2s; }',
    '.pw-reqs > li[data-ok="true"] { color: var(--color-success); }',
    '.pw-reqs > li[data-ok="true"]::before { background: var(--color-success); }',
    '.pw-coupon { justify-self: start; padding: 8px 16px; border: 1.5px dashed var(--color-warning); border-radius: var(--radius-md); font: 700 18px/1.3 var(--font-numerals); letter-spacing: 0.12em; }',
    '.pw-done-mark { display: grid; place-items: center; inline-size: 48px; block-size: 48px; border-radius: 50%; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, transparent); }',
    '.pw-done-mark .hw-icon { inline-size: 26px; block-size: 26px; }',
    // The new tab and the page that is not in the example
    '.pw-newtab, .pw-none { min-block-size: 100%; display: grid; place-content: center; justify-items: center; gap: 16px; padding: 28px 16px; text-align: center; background: var(--color-surface); }',
    '.pw-newtab > .dv-glyph { inline-size: 44px; block-size: 44px; color: var(--color-primary); }',
    '.pw-newsearch { inline-size: min(32rem, 100%); }',
    '.pw-newsearch .pw-in { block-size: 44px; border-radius: 999px; padding-inline: 18px; }',
    '.pw-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }',
    '.pw-tilekey { display: grid; justify-items: center; gap: 6px; inline-size: 96px; padding: 10px 6px; border: 0; border-radius: 12px; background: none; color: inherit; font-size: 12px; transition: background-color 0.15s, transform 0.15s; }',
    '.pw-tilekey:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); transform: translateY(-2px); }',
    '.pw-tilekey .pw-tile { inline-size: 44px; block-size: 44px; border-radius: 14px; font-size: 18px; }',
    '.pw-none > .dv-glyph { inline-size: 40px; block-size: 40px; color: var(--color-muted-text); }',
    '.pw-none h1 { margin: 0; font-family: var(--font-heading); font-size: 20px; }',
    '.pw-none p { margin: 0; max-inline-size: 28rem; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.pw-keys { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }',

    // The popup
    '.pw-pop { block-size: min(500px, calc(100% - 96px)); animation: none; font-size: 13px; line-height: 1.45; }',
    '.pw-pop[data-enter="true"] { animation: dv-pop-in 0.2s cubic-bezier(0.2, 0.8, 0.3, 1.2); }',
    // The kit's popup in Hisn's look: the head with a line under it, the view's own padding, the tabs at the foot.
    '.pw-pop .xt-pop-head { gap: 8px; padding-block: 9px; padding-inline: 12px 8px; border-block-end: 1px solid var(--color-border); }',
    '.pw-pop .xt-pop-keys { gap: 8px; }',
    '.pw-pop .pw-ptitle strong { display: block; overflow-wrap: normal; }',
    '.pw-ptitle { flex: 1; min-inline-size: 0; display: grid; line-height: 1.25; }',
    '.pw-ptitle strong { font-family: var(--font-heading); font-size: 14px; }',
    '.pw-ptitle small { font-size: 11.5px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-pop .xt-ppanel { position: relative; display: block; padding: 10px 12px 14px; }',
    '.pw-view[data-enter="true"] { animation: pw-in 0.22s ease-out; }',
    '.pw-pop .xt-ptabs { gap: 2px; margin: 0; padding: 4px; border-radius: 0; border-block-start: 1px solid var(--color-border); background: var(--color-surface); }',
    '.pw-pop .xt-ptabs > button { display: grid; justify-items: center; gap: 1px; padding: 5px 2px; border-radius: 8px; color: var(--color-muted-text); font-size: 11px; font-weight: 600; transition: background-color 0.15s, color 0.15s; }',
    '.pw-pop .xt-ptabs > button[aria-selected="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 11%, transparent); font-weight: 600; box-shadow: none; }',
    '.pw-pop .xt-ptabs .dv-glyph, .pw-pop .xt-ptabs .hw-icon { inline-size: 18px; block-size: 18px; }',
    '.pw-pop .xt-ptabs > button > span:last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-pnote { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 7px 12px; font-size: 12px; color: var(--color-background); background: var(--color-on-surface); }',
    '.pw-pnote[data-enter="true"] { animation: pw-rise 0.2s ease-out; }',
    '.pw-pnote > span:not(.dv-glyph) { flex: 1; min-inline-size: 0; }',
    '.pw-pnote .dv-glyph { inline-size: 14px; block-size: 14px; }',
    // Locked
    '.pw-lock { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 10px; padding-block: 6px; text-align: center; }',
    '.pw-lock-mark { position: relative; display: grid; place-items: center; inline-size: 56px; block-size: 56px; border-radius: 50%; color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.pw-lock-mark .dv-glyph { inline-size: 28px; block-size: 28px; }',
    '.pw-lock-mark[data-scan="true"]::after { content: ""; position: absolute; inset: -5px; border-radius: 50%; border: 2px solid var(--color-primary); animation: pw-ring 0.9s ease-out infinite; }',
    '.pw-lock h2 { margin: 0; font-family: var(--font-heading); font-size: 16px; }',
    '.pw-lock > p { margin: 0; color: var(--color-muted-text); }',
    '.pw-lock .pw-f, .pw-lock .hw-btn, .pw-lock .pw-touch, .pw-lock .pw-or, .pw-lock .pw-sample { justify-self: stretch; text-align: start; }',
    '.pw-lock .pw-in { block-size: 36px; font-size: 13px; }',
    '.pw-lock .hw-btn { justify-content: center; }',
    '.pw-phint { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 8px; font-size: 12px; color: var(--color-muted-text); }',
    '.pw-or { display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--color-muted-text); }',
    '.pw-or::before, .pw-or::after { content: ""; flex: 1; border-block-start: 1px solid var(--color-border); }',
    '.pw-touch { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-block-size: 36px; padding: 6px 14px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); font-weight: 600; }',
    '.pw-touch .dv-glyph { inline-size: 20px; block-size: 20px; color: var(--color-primary); }',
    '.pw-touch[data-scan="true"] .dv-glyph { animation: pw-scan 0.9s ease-in-out infinite; }',
    '.pw-shake { animation: pw-shake 0.36s ease-out; }',
    '.pw-sample { display: flex; gap: 8px; align-items: flex-start; padding: 8px 10px; border-radius: var(--radius-md); font-size: 12px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-warning) 13%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-warning) 40%, transparent); }',
    '.pw-sample .dv-glyph { flex: none; inline-size: 16px; block-size: 16px; color: var(--color-warning); }',
    '.pw-pop[data-short="true"] .pw-lock { gap: 7px; }',
    // A very short window (a phone's stage): the tabs keep their icons, their names stay for screen readers.
    '.pw-pop[data-tight="true"] .xt-pop-head { padding-block: 5px; }',
    '.pw-pop[data-tight="true"] .xt-ptabs { padding: 2px; }',
    '.pw-pop[data-tight="true"] .xt-ptabs > button { padding: 4px 2px; }',
    '.pw-pop[data-tight="true"] .xt-ptabs > button > span:last-child { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.pw-pop[data-tight="true"] .xt-ptabs > button { position: relative; }',
    '.pw-pop[data-tight="true"] .pw-pnote { padding-block: 4px; }',
    '.pw-pop[data-short="true"] .pw-lock-mark, .pw-pop[data-short="true"] .pw-lead { display: none; }',
    // The vault in the popup
    '.pw-search { display: flex; align-items: center; gap: 8px; padding-inline: 10px 4px; min-block-size: 34px; border-radius: var(--radius-md); border: 1px solid transparent; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); transition: border-color 0.15s, background-color 0.15s; }',
    '.pw-search:focus-within { border-color: var(--color-primary); background: var(--color-background); }',
    '.pw-search input { flex: 1; min-inline-size: 0; block-size: 30px; border: 0; background: none; outline: none; color: var(--color-on-surface); font-size: 13px; }',
    '.pw-search > .hw-icon { inline-size: 16px; block-size: 16px; color: var(--color-muted-text); }',
    '.pw-search .pw-ib { inline-size: 26px; block-size: 26px; }',
    '.pw-h { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 8px; margin: 14px 0 6px; font-size: 11.5px; font-weight: 700; color: var(--color-muted-text); }',
    '.pw-h bdi { font-weight: 500; }',
    '.pw-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-block: 12px 4px; }',
    '.pw-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px; border: 1px solid var(--color-border); background: var(--color-background); color: var(--color-on-surface); font-size: 12px; transition: background-color 0.15s, border-color 0.15s; }',
    '.pw-chip[aria-pressed="true"] { border-color: var(--color-primary); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); font-weight: 700; }',
    '.pw-chip small { font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.pw-list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.pw-list > li { display: flex; align-items: center; gap: 4px; min-inline-size: 0; }',
    '.pw-list > li[data-enter="true"] { animation: pw-in 0.2s ease-out; }',
    '.pw-item { display: flex; align-items: center; gap: 10px; flex: 1; min-inline-size: 0; padding: 7px 8px; border: 0; border-radius: 10px; background: none; color: inherit; text-align: start; transition: background-color 0.15s; }',
    '.pw-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.pw-item-main { flex: 1; min-inline-size: 0; display: grid; line-height: 1.3; }',
    '.pw-item-main strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-item-main small { color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-item > .dv-glyph { flex: none; inline-size: 14px; block-size: 14px; color: var(--color-warning); }',
    '.pw-fill { flex: none; padding: 4px 12px; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); font-size: 12px; font-weight: 700; transition: transform 0.15s; }',
    '.pw-fill:active { transform: scale(0.96); }',
    '.pw-empty { margin: 14px 0; text-align: center; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // An item's details
    '.pw-dhead { display: flex; align-items: center; gap: 10px; margin-block-end: 10px; }',
    '.pw-dhead .pw-tile { inline-size: 40px; block-size: 40px; border-radius: 11px; font-size: 18px; }',
    '.pw-dhead > div { flex: 1; min-inline-size: 0; display: grid; }',
    '.pw-dhead h2, .pw-dhead h3 { margin: 0; font-family: var(--font-heading); font-size: 15px; line-height: 1.3; overflow-wrap: anywhere; }',
    '.pw-dhead small { color: var(--color-muted-text); }',
    '.pw-fields { display: grid; border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }',
    '.pw-row { display: flex; align-items: center; gap: 4px; padding-block: 7px; padding-inline: 12px 6px; min-inline-size: 0; }',
    '.pw-row + .pw-row { border-block-start: 1px solid var(--color-border); }',
    '.pw-row > div { flex: 1; min-inline-size: 0; display: grid; gap: 1px; }',
    '.pw-row > div > small { font-size: 11.5px; color: var(--color-muted-text); }',
    '.pw-val { justify-self: start; max-inline-size: 100%; font-size: 13px; overflow-wrap: anywhere; }',
    '.pw-val[data-secret="true"] { font-family: var(--font-numerals); letter-spacing: 0.06em; }',
    '.pw-val--text { white-space: pre-wrap; }',
    '.pw-meta { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-block: 10px; font-size: 12px; color: var(--color-muted-text); }',
    '.pw-meta > span { display: inline-flex; align-items: center; gap: 5px; }',
    '.pw-meta .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.pw-acts { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.pw-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }',
    '.pw-form .pw-in { block-size: 34px; font-size: 13px; padding-inline: 10px; }',
    '.pw-form textarea.pw-in { block-size: auto; }',
    '.pw-form .pw-in[data-end="2"] { padding-inline-end: 70px; }',
    '.pw-form .pw-ends .pw-ib { inline-size: 28px; block-size: 28px; }',
    // The generator
    '.pw-genbox { display: grid; gap: 10px; padding: 12px; border-radius: 12px; background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.pw-genbox .pw-pw { justify-self: start; max-inline-size: 100%; min-block-size: 3em; font-size: 16px; line-height: 1.5; }',
    '.pw-opts { display: grid; margin-block-start: 10px; }',
    '.pw-opt-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; padding: 8px 2px; }',
    '.pw-opt-row + .pw-opt-row { border-block-start: 1px solid var(--color-border); }',
    '.pw-opt-row > span { display: grid; min-inline-size: 0; }',
    '.pw-opt-row small { color: var(--color-muted-text); font-family: var(--font-numerals); }',
    '.pw-len { display: grid; gap: 4px; padding: 8px 2px; }',
    '.pw-len > span { display: flex; justify-content: space-between; gap: 8px; font-weight: 600; }',
    '.pw-len output { font-family: var(--font-numerals); }',
    '.pw-range { inline-size: 100%; margin: 0; accent-color: var(--color-primary); }',
    '.pw-hist { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.pw-hist > li { display: flex; align-items: center; gap: 6px; min-inline-size: 0; padding: 2px 0; }',
    '.pw-hist .pw-pw { flex: 1; min-inline-size: 0; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    // The security report
    '.pw-score { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 12px; background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.pw-score-ring { position: relative; display: grid; place-items: center; flex: none; inline-size: 64px; block-size: 64px; }',
    '.pw-score-ring svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; transform: rotate(-90deg); }',
    '.pw-score circle { stroke-width: 6; }',
    '.pw-score .pw-arc { stroke: var(--color-success); stroke-linecap: round; transition: stroke-dashoffset 0.5s ease-out, stroke 0.3s; }',
    '.pw-score[data-tone="0"] .pw-arc { stroke: var(--color-danger); }',
    '.pw-score[data-tone="1"] .pw-arc { stroke: var(--color-warning); }',
    '.pw-score-ring > strong { font: 700 18px/1 var(--font-numerals); }',
    '.pw-score > div:last-child { display: grid; min-inline-size: 0; }',
    '.pw-score small { color: var(--color-muted-text); }',
    '.pw-group { margin-block-start: 10px; border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }',
    '.pw-group-key { display: flex; align-items: center; gap: 10px; inline-size: 100%; padding: 9px 10px; border: 0; background: none; color: inherit; text-align: start; font-weight: 600; }',
    '.pw-group-key > span:nth-child(2) { flex: 1; min-inline-size: 0; }',
    '.pw-group-key .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.pw-group-key > .hw-icon { inline-size: 14px; block-size: 14px; transition: transform 0.2s; }',
    '.pw-group-key[aria-expanded="true"] > .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .pw-group-key[aria-expanded="true"] > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.pw-group[data-tone="danger"] .pw-group-key > .dv-glyph { color: var(--color-danger); }',
    '.pw-group[data-tone="warning"] .pw-group-key > .dv-glyph { color: var(--color-warning); }',
    '.pw-group[data-tone="info"] .pw-group-key > .dv-glyph { color: var(--color-info); }',
    '.pw-count { min-inline-size: 24px; padding: 1px 7px; border-radius: 999px; font: 700 12px/1.5 var(--font-numerals); text-align: center; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.pw-group[data-tone="danger"] .pw-count[data-some="true"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, transparent); }',
    '.pw-group[data-tone="warning"] .pw-count[data-some="true"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); }',
    '.pw-group[data-tone="info"] .pw-count[data-some="true"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, transparent); }',
    '.pw-group-body { display: grid; gap: 2px; padding: 0 8px 8px; }',
    '.pw-group-body > p { margin: 0 4px 4px; font-size: 12px; color: var(--color-muted-text); }',
    '.pw-group-body .pw-item { padding: 5px 4px; }',
    // Settings
    '.pw-set { display: grid; border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }',
    '.pw-set > div { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 9px 12px; }',
    '.pw-set > div + div { border-block-start: 1px solid var(--color-border); }',
    '.pw-set > div > span, .pw-set > div > label { flex: 1 1 9rem; min-inline-size: 0; display: grid; }',
    '.pw-set small { font-size: 11.5px; color: var(--color-muted-text); }',
    '.pw-never { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; inline-size: 100%; }',
    '.pw-never > li { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.pw-about { margin: 12px 0 0; font-size: 11.5px; color: var(--color-muted-text); text-align: center; }',

    // The extensions menu

    // The vault page
    '.pw-vault { flex: 1; min-block-size: 0; display: grid; grid-template-columns: 210px minmax(0, 1fr); font-size: 13px; }',
    '.pw-vside { min-block-size: 0; overflow-y: auto; display: grid; align-content: start; gap: 1px; padding: 14px 10px; background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.pw-vbrand { display: flex; align-items: center; gap: 8px; padding: 2px 8px 10px; font-family: var(--font-heading); font-size: 15px; font-weight: 700; }',
    '.pw-vh { margin: 12px 8px 4px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.pw-vnav { display: flex; align-items: center; gap: 9px; inline-size: 100%; padding: 6px 8px; border: 0; border-radius: 8px; background: none; color: inherit; text-align: start; font-size: 13px; transition: background-color 0.15s; }',
    '.pw-vnav:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.pw-vnav[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.pw-vnav > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-vnav small { font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.pw-vnav .dv-glyph, .pw-vnav .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.pw-vside .pw-btn { margin-block-start: 12px; }',
    '.pw-vmain { position: relative; min-block-size: 0; min-inline-size: 0; overflow-y: auto; padding: 16px 20px 28px; }',
    '.pw-vtop { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }',
    '.pw-vtop h1 { flex: 1 1 auto; min-inline-size: 0; margin: 0; font-family: var(--font-heading); font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }',
    '.pw-vtop h1 small { margin-inline-start: 8px; font: 500 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.pw-vtools { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }',
    '.pw-vbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-block-start: 12px; }',
    '.pw-vbar .pw-search { flex: 1 1 14rem; }',
    '.pw-vsel { display: none; }',
    '.pw-vmain > .pw-sample { margin-block-start: 12px; }',
    '.pw-vrows { display: grid; margin-block-start: 12px; border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }',
    '.pw-vhead, .pw-vrow { display: grid; grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 0.9fr) minmax(0, 0.9fr); align-items: center; gap: 12px; padding: 8px 14px; }',
    '.pw-vhead { font-size: 11.5px; font-weight: 700; color: var(--color-muted-text); background: var(--color-surface); }',
    '.pw-vrow { inline-size: 100%; border: 0; border-block-start: 1px solid var(--color-border); background: none; color: inherit; text-align: start; font-size: 13px; transition: background-color 0.15s; }',
    '.pw-vrow:hover { background: color-mix(in srgb, var(--color-primary) 5%, transparent); }',
    '.pw-vrow[aria-current="true"] { background: color-mix(in srgb, var(--color-primary) 11%, transparent); }',
    '.pw-vrow[data-enter="true"] { animation: pw-in 0.24s ease-out; }',
    '.pw-vrow > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-muted-text); }',
    '.pw-vrow > span:first-child { display: flex; align-items: center; gap: 10px; color: var(--color-on-surface); }',
    '.pw-vrow > span:first-child > span { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.pw-vrow > span:first-child strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-vrow > span:first-child small { color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-vrow > span:nth-child(2) { display: flex; align-items: center; gap: 6px; }',
    '.pw-vrow > span:nth-child(2) .dv-glyph { inline-size: 15px; block-size: 15px; }',
    '.pw-trashrow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 8px 14px; border-block-start: 1px solid var(--color-border); }',
    '.pw-trashrow:first-child { border-block-start: 0; }',
    '.pw-trashrow > span { flex: 1 1 12rem; min-inline-size: 0; display: flex; align-items: center; gap: 10px; }',
    '.pw-trashrow > span > span { display: grid; min-inline-size: 0; }',
    '.pw-trashrow small { color: var(--color-muted-text); }',
    '.pw-codes { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: 10px; margin-block-start: 12px; }',
    '.pw-codecard { display: grid; gap: 10px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.pw-codecard > div:first-child { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }',
    '.pw-codecard > div:first-child > span { display: grid; min-inline-size: 0; }',
    '.pw-codecard small { color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pw-codecard .pw-totp { justify-content: space-between; }',
    '.pw-codecard .pw-code { font-size: 22px; }',
    '.pw-codecard .pw-ring { inline-size: 30px; block-size: 30px; }',
    '.pw-vsec { max-inline-size: 36rem; margin-block-start: 12px; }',
    '.pw-vlock { flex: 1; min-block-size: 0; overflow-y: auto; display: grid; place-items: center; padding: 20px; background: var(--color-surface); }',
    '.pw-vlock .pw-lock { inline-size: min(22rem, 100%); padding: 22px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-md); }',
    // The item's side panel and the dialogs of the vault page (inside the page's box)
    '.pw-dim { position: absolute; z-index: 20; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 28%, transparent); }',
    '.pw-dim[data-enter="true"], .pw-veil[data-enter="true"] { animation: pw-fade 0.2s ease-out; }',
    '.pw-panel { position: absolute; z-index: 21; inset-block: 0; inset-inline-end: 0; display: flex; flex-direction: column; inline-size: min(360px, 100%); background: var(--color-background); border-inline-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); }',
    '.pw-panel[data-enter="true"] { animation: pw-from-end 0.26s ease-out; }',
    '.scene[dir="rtl"] .pw-panel[data-enter="true"] { animation-name: pw-from-end-rtl; }',
    '.pw-panel-head { flex: none; display: flex; align-items: center; gap: 4px; padding: 8px 10px; border-block-end: 1px solid var(--color-border); }',
    '.pw-panel-head > span { flex: 1; }',
    '.pw-panel-body { flex: 1; min-block-size: 0; overflow-y: auto; padding: 14px; }',
    '.pw-veil { position: absolute; z-index: 40; inset: 0; display: grid; place-items: center; padding: 14px; background: color-mix(in srgb, var(--color-neutral-950) 36%, transparent); }',
    '.pw-dialog { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; inline-size: min(26rem, 100%); max-block-size: 100%; overflow-y: auto; padding: 18px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); font-size: 13px; }',
    '.pw-dialog[data-enter="true"] { animation: pw-pop 0.2s ease-out; }',
    '.pw-dialog h2 { margin: 0; font-family: var(--font-heading); font-size: 17px; line-height: 1.3; overflow-wrap: anywhere; }',
    '.pw-dialog > p { margin: 0; color: var(--color-muted-text); }',
    '.pw-dialog-keys { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }',
    '.pw-progress { block-size: 8px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.pw-progress > span { display: block; block-size: 100%; border-radius: 4px; background: var(--color-primary); transition: inline-size 0.18s linear; }',
    '.pw-radios { display: grid; gap: 4px; }',
    '.pw-radio { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: none; color: inherit; text-align: start; }',
    '.pw-radio::before { content: ""; flex: none; inline-size: 14px; block-size: 14px; border-radius: 50%; border: 1.5px solid var(--color-control-border); transition: border-width 0.15s, border-color 0.15s; }',
    '.pw-radio[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 7%, transparent); }',
    '.pw-radio[aria-checked="true"]::before { border: 4.5px solid var(--color-primary); }',

    '@keyframes pw-pop { from { opacity: 0; transform: scale(0.96) translateY(-4px); } }',
    '@keyframes pw-in { from { opacity: 0; transform: translateY(6px); } }',
    '@keyframes pw-rise { from { opacity: 0; transform: translateY(10px); } }',
    '@keyframes pw-drop { from { opacity: 0; transform: translateY(-100%); } }',
    '@keyframes pw-fade { from { opacity: 0; } }',
    '@keyframes pw-from-end { from { opacity: 0; transform: translateX(24px); } }',
    '@keyframes pw-from-end-rtl { from { opacity: 0; transform: translateX(-24px); } }',
    '@keyframes pw-scan { 50% { transform: scale(1.15); opacity: 0.55; } }',
    '@keyframes pw-ring { from { transform: scale(0.85); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }',
    '@keyframes pw-shake { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }',

    // Narrower windows
    '@container scene (max-width: 52rem) { .pw-vault { grid-template-columns: 180px minmax(0, 1fr); } .pw-vhead, .pw-vrow { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 0.9fr); } .pw-vhead > :nth-child(4), .pw-vrow > :nth-child(4) { display: none; } }',
    '@container scene (max-width: 44rem) { .pw-main { grid-template-columns: minmax(0, 1fr); padding: 20px 16px; } .pw-shop .pw-perks { order: 2; } }',
    '@container scene (max-width: 34rem) { .pw-site-top { padding: 10px 14px; } .pw-safe { display: none; } .pw-main, .pw-accounts { padding: 14px 12px; gap: 14px; } .pw-card { padding: 16px; } .pw-card h1 { font-size: 19px; } .pw-foot { padding: 12px 14px; } .pw-vault { grid-template-columns: minmax(0, 1fr); } .pw-vside { display: none; } .pw-vsel { display: block; flex: 1 1 100%; } .pw-vmain { padding: 12px; } .pw-vhead { display: none; } .pw-vrow { grid-template-columns: minmax(0, 1fr) auto; padding: 8px 10px; } .pw-vrow > :nth-child(3), .pw-vrow > :nth-child(4) { display: none; } .pw-vrow > span:nth-child(2) > span { display: none; } .pw-vrows .pw-vrow:first-of-type { border-block-start: 0; } .pw-offer { padding: 8px 10px; } .pw-dialog { padding: 14px; } .pw-vtools .pw-btn > span { display: none; } }'
  ].join('\n');

  /* ---------------------------------------------------------------- pure helpers */

  function fill(s, values) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }
  function hash(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // A password from a seed and the options (the same seed and options give the same password).
  function generate(seed, len, letters, digits, symbols) {
    var pools = [];
    if (letters) pools.push(SETS.lower, SETS.upper);
    if (digits) pools.push(SETS.digits);
    if (symbols) pools.push(SETS.symbols);
    if (!pools.length) pools.push(SETS.lower);
    var all = pools.join('');
    var r = rng(hash([seed, len, letters, digits, symbols].join(':')));
    var out = [];
    for (var i = 0; i < len; i++) out.push(all.charAt(Math.floor(r() * all.length)));
    pools.forEach(function (p, j) {
      if (j < len) out[j] = p.charAt(Math.floor(r() * p.length));
    });
    for (var n = out.length - 1; n > 0; n--) {
      var m = Math.floor(r() * (n + 1));
      var x = out[n];
      out[n] = out[m];
      out[m] = x;
    }
    return out.join('');
  }
  // How hard a password is to guess, from 0 (weak) to 3 (very strong).
  function level(pw) {
    pw = String(pw || '');
    var pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 20;
    var bits = (pw.length * Math.log(Math.max(pool, 1))) / Math.LN2;
    if (/(19|20)\d\d|123|abc|qwerty|password/i.test(pw)) bits -= 18;
    if (/(.)\1\1/.test(pw)) bits -= 8;
    return bits < 50 ? 0 : bits < 70 ? 1 : bits < 90 ? 2 : 3;
  }
  // A two-step code for a secret and a 30-second step (a stand-in for TOTP).
  function totpCode(secret, step) {
    return hash(secret + ':' + step) % 1000000;
  }
  function latinDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    });
  }
  function cleanHost(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .replace(/^[a-z]+:\/\//, '')
      .split(/[/?#]/)[0];
  }
  function norm(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .replace(/[\s\-_.]+/g, ' ');
  }

  function start() {
    return {
      tabs: [
        { id: 't1', at: 'bank', back: [], fwd: [], typed: '' },
        { id: 't2', at: 'shop', back: [], fwd: [], typed: '' }
      ],
      active: 't1',
      tabN: 2,
      closedTabs: [],
      visited: ['bank', 'shop'],
      loading: null,
      installed: true,
      locked: true,
      phrase: '',
      lockErr: '',
      shakeN: 0,
      scanning: false,
      pendingSave: false,
      item: null,
      edit: null,
      shown: {},
      q: '',
      cat: 'all',
      copied: null,
      clip: null,
      popNote: null,
      gLen: 20,
      gLetters: true,
      gDigits: true,
      gSymbols: true,
      gSeed: 2026,
      gHist: [],
      gLast: false,
      secOpen: 'weak',
      fixN: 0,
      autoLock: 1,
      autoFill: false,
      inlineOn: true,
      never: [],
      edits: {},
      added: [],
      trash: [],
      gone: [],
      newN: 0,
      imported: false,
      bank: { user: '', pass: '', by: null, err: {}, busy: false, signed: false, show: false, remember: true },
      inline: false,
      shop: {
        full: '',
        email: '',
        pass: '',
        gen: false,
        err: {},
        busy: false,
        done: false,
        show: false,
        offers: false
      },
      suggest: false,
      sugN: 0,
      offer: null,
      note: null,
      noteN: 0,
      vSec: 'all',
      vQ: '',
      vItem: null,
      vFrom: null,
      vDialog: null,
      vDraft: null,
      vErr: {},
      vShow: false,
      importFrom: 0,
      importing: -1,
      exportFmt: 0,
      exportOk: false,
      exporting: false,
      vConfirm: null,
      focus: null
    };
  }

  /* ---------------------------------------------------------------- what stays between drawings */

  var memo = typeof WeakMap === 'function' ? new WeakMap() : null;
  var pointer = null;
  // A right click on a field opens the browser's menu, not Hisn's own menu under it.
  var rightDown = false;
  // True from a drawing until its own focus restoring is over: a focus then is the redraw's, not the user's.
  var justDrew = false;
  // Nodes that change in place every second (two-step codes, the clipboard countdown) while they are on screen.
  var ticking = [];
  var timer = null;
  function every(node, fn) {
    ticking.push({ node: node, fn: fn });
    if (!timer) timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 20);
  }
  function tick() {
    timer = null;
    ticking = ticking.filter(function (t) {
      return t.node.isConnected;
    });
    ticking.slice().forEach(function (t) {
      if (t.node.isConnected) t.fn();
    });
    if (ticking.length) timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 20);
  }

  function glyph(name, cls) {
    if (!GLYPHS[name]) return H.devices ? H.devices.glyph(name, cls) : document.createElement('span');
    var span = document.createElement('span');
    span.className = 'dv-glyph' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    GLYPHS[name].forEach(function (d) {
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
  function svgEl(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (a) {
      n.setAttribute(a, String(attrs[a]));
    });
    return n;
  }

  /* ---------------------------------------------------------------- the drawing */

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var prev = (memo && memo.get(S)) || {};
    var now = {};
    if (memo) memo.set(S, now);
    var winState = S.dvWin === 'min' || S.dvWin === 'full' || S.dvWin === 'closed' ? S.dvWin : 'open';
    now.win = winState;
    var desk = null;
    var short = (ctx.view || 600) < 600;
    var tight = (ctx.view || 600) < 340;

    // Keep the state sound.
    if (!S.tabs.length) S.tabs.push({ id: 't' + ++S.tabN, at: 'new', back: [], fwd: [], typed: '' });
    if (!tabOf(S.active)) S.active = S.tabs[0].id;
    if (S.item && !isAlive(S.item)) {
      S.item = null;
      S.edit = null;
    }
    if (S.vItem && !isAlive(S.vItem)) S.vItem = null;
    var tab = tabOf(S.active);
    var at = tab.at;

    /* ---------- the extension (the kit, ctx.ext) ---------- */

    var ext = ctx.ext;
    // What shows inside the web pages (ext-shell «inpage»): the key in the sign-in field, its menu, the strong
    // password under the new one and the save question; none: the popup does it all.
    var inp = ext.shell.inpage;
    var pageParts = S.installed && inp !== 'none';
    var hereHost = hostOfTab(tab);
    ext.use({
      name: T.app,
      letter: T.letters.vault,
      version: '3.2',
      installed: S.installed,
      badge: hereHost && S.installed ? siteLogins(hereHost).length : 0,
      mark: function () {
        return glyph('shield');
      },
      // The vault in a tab of its own is the options page.
      onOptions:
        ext.shell.settings === 'side-panel'
          ? null
          : function () {
              openVault(false);
            },
      onRemove: removeHisn
    });
    // A new view of the popup leaves the item that was open; a closed popup drops its edit and its question.
    if (S.pwView !== undefined && S.pwView !== (S.xtView || '')) {
      S.item = null;
      S.edit = null;
    }
    S.pwView = S.xtView || '';
    if (!S.xtPop) {
      S.edit = null;
      S.pendingSave = false;
    }
    if (!S.installed) {
      S.inline = false;
      S.suggest = false;
    }

    /* ---------- small builders ---------- */

    function entering(name, on) {
      if (on) now[name] = true;
      return !!on && !prev[name] && ctx.live;
    }
    function k(node, name) {
      node.setAttribute('data-k', name);
      return node;
    }
    function btn(cls, name, text, fn, attrs) {
      var b = el('button', cls || null, text == null ? null : text);
      b.type = 'button';
      if (name) k(b, name);
      if (fn)
        b.addEventListener('click', function (e) {
          fn(e);
        });
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          b.setAttribute(a, attrs[a]);
        });
      return b;
    }
    function ib(name, g, label, fn, attrs) {
      var b = btn('pw-ib', name, null, fn, attrs);
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
      b.appendChild(typeof g === 'string' ? glyph(g) : g);
      return b;
    }
    function textBtn(cls, name, g, label, fn) {
      var b = btn('pw-btn' + (cls ? ' ' + cls : ''), name, null, fn);
      if (g) b.appendChild(typeof g === 'string' ? glyph(g) : g);
      b.appendChild(el('span', null, label));
      return b;
    }
    function primary(label, name, fn) {
      var b = ctx.button(label);
      if (b.tagName === 'BUTTON') b.type = 'button';
      k(b, name);
      b.addEventListener('click', function (e) {
        fn(e);
      });
      return b;
    }
    function bdi(text) {
      return el('bdi', null, text);
    }
    function ltr(node) {
      node.setAttribute('dir', 'ltr');
      return node;
    }
    function sw(name, on, label, fn, disabled) {
      var b = btn('pw-switch', name, null, fn, { role: 'switch', 'aria-checked': String(!!on) });
      b.setAttribute('aria-label', label);
      if (disabled) b.setAttribute('aria-disabled', 'true');
      return b;
    }
    function check(name, on, label, fn) {
      var b = btn('pw-check', name, null, fn, { role: 'checkbox', 'aria-checked': String(!!on) });
      var box = el('span');
      if (on) box.appendChild(ctx.icon('check'));
      b.appendChild(box);
      b.appendChild(el('span', null, label));
      return b;
    }
    function select(name, options, current, onChange, label) {
      var s = k(el('select', 'pw-select'), name);
      if (label) s.setAttribute('aria-label', label);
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
    // A text field; `secret` draws it with dots (a text field, so the visitor's browser does not offer to save it).
    function input(name, value, onInput, o) {
      o = o || {};
      var n = k(el(o.area ? 'textarea' : 'input', 'pw-in' + (o.secret ? ' pw-mask' : '')), name);
      if (!o.area) n.type = o.type || 'text';
      n.value = value || '';
      n.setAttribute('autocomplete', 'off');
      n.setAttribute('spellcheck', 'false');
      n.setAttribute('data-1p-ignore', 'true');
      n.setAttribute('data-lpignore', 'true');
      n.setAttribute('data-bwignore', 'true');
      if (o.ltr) n.setAttribute('dir', 'ltr');
      if (o.placeholder) n.placeholder = o.placeholder;
      if (o.ends) n.setAttribute('data-end', String(o.ends));
      if (onInput)
        n.addEventListener('input', function () {
          onInput(n.value);
        });
      return n;
    }
    // A labelled field with its error (or hint).
    function field(label, control, error, hint, extra) {
      var f = el('div', 'pw-f');
      var target = control.tagName === 'DIV' ? control.querySelector('input, textarea') : control;
      var id = 'pw-' + target.getAttribute('data-k');
      target.id = id;
      var l = el('label', null, label);
      l.setAttribute('for', id);
      f.appendChild(l);
      f.appendChild(control);
      if (extra) f.appendChild(extra);
      if (error) {
        target.setAttribute('aria-invalid', 'true');
        var e = el('span', 'pw-err', error);
        e.id = id + '-e';
        target.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      } else if (hint) {
        var h = el('span', 'pw-hint', hint);
        h.id = id + '-h';
        target.setAttribute('aria-describedby', h.id);
        f.appendChild(h);
      }
      return f;
    }
    function pwText(pw) {
      var s = ltr(el('span', 'pw-pw'));
      String(pw)
        .split('')
        .forEach(function (c) {
          var n = el('span', null, c);
          if (/[0-9]/.test(c)) n.setAttribute('data-c', 'd');
          else if (!/[a-zA-Z]/.test(c)) n.setAttribute('data-c', 's');
          s.appendChild(n);
        });
      return s;
    }
    function meter(lv) {
      var m = el('span', 'pw-meter');
      m.setAttribute('data-level', String(lv));
      m.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 4; i++) m.appendChild(el('span'));
      return m;
    }
    function strength(pw) {
      var lv = level(pw);
      var box = el('div', 'pw-strength');
      box.appendChild(meter(lv));
      var line = el('span');
      var b = el('b', null, T.gen.levels[lv]);
      b.setAttribute('data-level', String(lv));
      line.appendChild(b);
      line.appendChild(el('span', null, T.gen.crack[lv]));
      box.appendChild(line);
      return box;
    }
    function tile(it, big) {
      var name = nameOf(it);
      var t = el('span', 'pw-tile', Array.from(name.trim() || '?')[0].toUpperCase());
      t.setAttribute('data-tone', it.tone || 'neutral');
      t.setAttribute('aria-hidden', 'true');
      if (big) t.setAttribute('data-big', 'true');
      return t;
    }
    function ago(days) {
      var unit = 'day';
      var n = days;
      if (days >= 365) {
        unit = 'year';
        n = Math.round(days / 365);
      } else if (days >= 60) {
        unit = 'month';
        n = Math.round(days / 30);
      } else if (days >= 14) {
        unit = 'week';
        n = Math.round(days / 7);
      }
      var loc = ctx.lang === 'ar' ? 'ar-u-nu-' + (ctx.num(1) === '1' ? 'latn' : 'arab') : 'en';
      try {
        return new Intl.RelativeTimeFormat(loc, { numeric: 'auto' }).format(-n, unit);
      } catch (e) {
        return ctx.num(days);
      }
    }
    function money(n) {
      return ctx.money(n, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    /* ---------- the vault's data as it stands ---------- */

    function allItems() {
      return ITEMS.concat(S.added).filter(function (it) {
        return S.gone.indexOf(it.id) === -1;
      });
    }
    // Any item, even one deleted for good (a toast still names it).
    function findAny(id) {
      var list = ITEMS.concat(S.added);
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    }
    function find(id) {
      var list = allItems();
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    }
    function isAlive(id) {
      return !!find(id) && S.trash.indexOf(id) === -1;
    }
    function alive() {
      return allItems().filter(function (it) {
        return S.trash.indexOf(it.id) === -1;
      });
    }
    function val(it, f) {
      var e = S.edits[it.id];
      if (e && e[f] != null) return e[f];
      if (f === 'name' && it.imp != null) return T.imported[it.imp];
      // A sample phone number is written as the identity's locale says (a typed one stays as typed).
      if (f === 'phone' && it[f] != null && ITEMS.indexOf(it) !== -1) return ctx.telText(it[f]);
      if (it[f] != null) return it[f];
      var t = T.items[it.id];
      return t && t[f] != null ? t[f] : '';
    }
    function nameOf(it) {
      return String(val(it, 'name'));
    }
    function ageOf(it) {
      var e = S.edits[it.id];
      return e && e.age != null ? e.age : it.age || 0;
    }
    function favOf(it) {
      var e = S.edits[it.id];
      return e && e.fav != null ? e.fav : !!it.fav;
    }
    function folderOf(it) {
      var e = S.edits[it.id];
      return e && e.folder ? e.folder : it.folder;
    }
    function sub(it) {
      if (it.cat === 'login') return val(it, 'user');
      if (it.cat === 'card') return '•••• ' + latinDigits(val(it, 'number')).replace(/\D/g, '').slice(-4);
      if (it.cat === 'note') return String(val(it, 'text')).split('\n')[0];
      return val(it, 'email') || val(it, 'phone');
    }
    function siteLogins(host) {
      return alive().filter(function (it) {
        return it.cat === 'login' && val(it, 'host') === host;
      });
    }
    function hostOfTab(t) {
      return t.at === 'bank' ? BANK : t.at === 'shop' ? SHOP : null;
    }
    function matches(it, q) {
      if (!q) return true;
      q = q.toLowerCase();
      return [nameOf(it), val(it, 'user'), val(it, 'host'), val(it, 'email'), T.cat1[it.cat]].some(function (s) {
        return (
          String(s || '')
            .toLowerCase()
            .indexOf(q) !== -1
        );
      });
    }
    function byName(a, b) {
      return nameOf(a).localeCompare(nameOf(b), ctx.lang);
    }
    function report() {
      var logins = alive().filter(function (it) {
        return it.cat === 'login';
      });
      var count = {};
      logins.forEach(function (it) {
        var p = val(it, 'pass');
        count[p] = (count[p] || 0) + 1;
      });
      var r = {
        weak: logins.filter(function (it) {
          return level(val(it, 'pass')) === 0;
        }),
        reused: logins.filter(function (it) {
          return count[val(it, 'pass')] > 1;
        }),
        old: logins.filter(function (it) {
          return ageOf(it) > 365;
        })
      };
      r.score = Math.max(0, Math.min(100, 100 - r.weak.length * 8 - r.reused.length * 5 - r.old.length * 3));
      return r;
    }
    function genNow() {
      return generate(S.gSeed, S.gLen, S.gLetters, S.gDigits, S.gSymbols);
    }
    function suggestion() {
      return generate('shop-' + S.gSeed + '-' + S.sugN, 20, true, true, true);
    }

    /* ---------- tabs and pages ---------- */

    function tabOf(id) {
      for (var i = 0; i < S.tabs.length; i++) if (S.tabs[i].id === id) return S.tabs[i];
      return null;
    }
    function pageKey(t) {
      if (t.at === 'bank') return S.bank.signed ? 'bankIn' : 'bank';
      if (t.at === 'shop') return S.shop.done ? 'shopIn' : 'shop';
      return t.at;
    }
    function titleOf(t) {
      if (t.at === 'none') return cleanHost(t.typed) || T.titles.none;
      return T.titles[pageKey(t)];
    }
    function urlOf(t) {
      if (t.at === 'none') return t.typed;
      return ADDR[pageKey(t)] || '';
    }
    function redraw() {
      ctx.set({});
    }
    function want(name) {
      S.focus = name;
    }
    function settle() {
      S.xtPop = false;
      S.xtMenu = false;
      S.xtCtx = null;
      S.inline = false;
      S.suggest = false;
      S.vItem = null;
      S.vDialog = null;
      S.importing = -1;
      S.edit = null;
    }
    function loadFx() {
      var token = { tab: S.active, n: ++S.noteN };
      S.loading = token;
      ctx.later(380, function (s) {
        if (s.loading === token) s.loading = null;
      });
    }
    function seen(page) {
      if (page === 'new' || page === 'none') return;
      S.visited = [page].concat(
        S.visited.filter(function (p) {
          return p !== page;
        })
      );
    }
    // A page that has just opened: Hisn fills the bank's sign-in when the setting says so.
    function arrived() {
      var t = tabOf(S.active);
      seen(t.at);
      if (!S.installed || !S.autoFill || S.locked || t.at !== 'bank' || S.bank.signed || S.bank.user || S.bank.pass)
        return;
      var first = siteLogins(BANK)[0];
      if (!first) return;
      S.bank.user = val(first, 'user');
      S.bank.pass = val(first, 'pass');
      S.bank.by = first.id;
      S.bank.err = {};
      toast('autoFilled');
    }
    function navigate(page, typed) {
      var t = tabOf(S.active);
      if (t.at === page && page !== 'none') {
        reload();
        return;
      }
      t.back.push({ at: t.at, typed: t.typed });
      t.fwd = [];
      t.at = page;
      t.typed = typed || '';
      settle();
      loadFx();
      arrived();
      redraw();
    }
    function newTab(page, typed) {
      var id = 't' + ++S.tabN;
      var i = S.tabs.indexOf(tabOf(S.active));
      S.tabs.splice(i + 1, 0, { id: id, at: page, back: [], fwd: [], typed: typed || '' });
      S.active = id;
      settle();
      loadFx();
      arrived();
      want(page === 'new' ? 'nt-q' : 'dv-tab-' + id);
      redraw();
    }
    function openPage(page) {
      // A tab that already shows the page takes the focus; otherwise a new tab opens.
      for (var i = 0; i < S.tabs.length; i++)
        if (S.tabs[i].at === page) {
          switchTab(S.tabs[i].id);
          return;
        }
      newTab(page);
    }
    function switchTab(id) {
      if (S.active === id && !S.xtPop) return;
      S.active = id;
      settle();
      arrived();
      redraw();
    }
    function closeTab(id) {
      var i = S.tabs.indexOf(tabOf(id));
      if (i === -1) return;
      var gone = S.tabs.splice(i, 1)[0];
      S.closedTabs.unshift(gone);
      S.closedTabs = S.closedTabs.slice(0, 6);
      if (!S.tabs.length) S.tabs.push({ id: 't' + ++S.tabN, at: 'new', back: [], fwd: [], typed: '' });
      if (S.active === id) S.active = S.tabs[Math.max(0, i - 1)].id;
      settle();
      want('dv-tab-' + S.active);
      redraw();
    }
    function reopen() {
      var t = S.closedTabs.shift();
      if (!t) return;
      S.tabs.push(t);
      S.active = t.id;
      settle();
      loadFx();
      arrived();
      redraw();
    }
    function goBack() {
      var t = tabOf(S.active);
      if (!t.back.length) return;
      t.fwd.push({ at: t.at, typed: t.typed });
      var p = t.back.pop();
      t.at = p.at;
      t.typed = p.typed;
      settle();
      loadFx();
      arrived();
      redraw();
    }
    function goForward() {
      var t = tabOf(S.active);
      if (!t.fwd.length) return;
      t.back.push({ at: t.at, typed: t.typed });
      var p = t.fwd.pop();
      t.at = p.at;
      t.typed = p.typed;
      settle();
      loadFx();
      arrived();
      redraw();
    }
    function reload() {
      var t = tabOf(S.active);
      settle();
      if (t.at === 'bank' && !S.bank.signed) {
        S.bank.pass = '';
        if (!S.bank.remember) S.bank.user = '';
        S.bank.by = null;
        S.bank.err = {};
      }
      if (t.at === 'shop' && !S.shop.done) S.shop = blankShop();
      loadFx();
      arrived();
      redraw();
    }
    function go(value) {
      var raw = String(value || '').trim();
      if (!raw) return;
      var host = cleanHost(raw);
      var page = 'none';
      if (host.indexOf('wahabank') !== -1) page = 'bank';
      else if (host.indexOf('nakhla') !== -1) page = 'shop';
      else if (/(^|\W)(hisn|vault)(\W|$)/.test(raw.toLowerCase())) page = 'vault';
      want('dv-url');
      navigate(page, page === 'none' ? raw : '');
    }
    function blankShop() {
      return {
        full: '',
        email: '',
        pass: '',
        gen: false,
        err: {},
        busy: false,
        done: false,
        show: false,
        offers: false
      };
    }

    /* ---------- toasts ---------- */

    function toast(m, values, undo) {
      var id = S.noteN + 1;
      S.noteN = id;
      S.note = { m: m, v: values || {}, id: id, tab: S.active, undo: undo || null };
      ctx.later(undo ? 6000 : 4200, function (s) {
        if (s.note && s.note.id === id) s.note = null;
      });
    }
    // What a toast says: its values hold ids and numbers (the state holds no language text), named here.
    function noteText(n, words) {
      var v = Object.assign({}, n.v);
      if (v.id) {
        var it = findAny(v.id);
        v.name = it ? nameOf(it) : '';
      }
      if (v.count != null) v.n = ctx.num(v.count);
      return fillNodes(words, v);
    }
    // A sentence with its values in <bdi>, so a name or an address in another script keeps its place.
    function fillNodes(words, values) {
      var span = el('span');
      String(words)
        .split(/(\{[a-z]+\})/)
        .forEach(function (part) {
          var m = /^\{([a-z]+)\}$/.exec(part);
          if (m) span.appendChild(bdi(values[m[1]] == null ? '' : String(values[m[1]])));
          else if (part) span.appendChild(document.createTextNode(part));
        });
      return span;
    }
    function popNote(m, values, undo) {
      var id = S.noteN + 1;
      S.noteN = id;
      S.popNote = { m: m, v: values || {}, id: id, undo: undo || null };
      ctx.later(6000, function (s) {
        if (s.popNote && s.popNote.id === id) s.popNote = null;
      });
    }
    function copy(name, text) {
      var until = (ctx.live ? Date.now() : FIXED) + 30000;
      S.copied = name;
      S.clip = { until: until };
      if (text && S.gHist.indexOf(text) === -1 && name.indexOf('gen') === 0)
        S.gHist = [text].concat(S.gHist).slice(0, 6);
      ctx.later(1600, function (s) {
        if (s.copied === name) s.copied = null;
      });
      redraw();
    }
    function copyKey(name, label, text) {
      var done = S.copied === name;
      var b = ib(name, done ? ctx.icon('check') : 'copy', fill(T.pop.copy, { f: label }), function () {
        copy(name, typeof text === 'function' ? text() : text);
      });
      if (done) {
        b.setAttribute('data-done', 'true');
        b.appendChild(el('span', null, T.pop.copied));
      }
      return b;
    }

    /* ---------- locking ---------- */

    function lock() {
      S.locked = true;
      S.item = null;
      S.edit = null;
      S.xtView = '';
      S.vItem = null;
      S.vDialog = null;
      S.inline = false;
      S.suggest = false;
      S.phrase = '';
      S.lockErr = '';
      S.scanning = false;
      S.shown = {};
      S.vShow = false;
      if (S.xtPop) want('pop-phrase');
      else if (S.xtSide) want('sd-phrase');
      else if (at === 'vault') want('v-phrase');
      if (!S.xtPop) toast('locked');
    }
    function unlocked(prefix) {
      S.locked = false;
      S.phrase = '';
      S.lockErr = '';
      S.scanning = false;
      if (S.pendingSave && S.offer) saveOffer();
      S.pendingSave = false;
      want(prefix === 'v' ? 'v-q' : prefix === 'sd' ? 'sd-lock' : 'pop-q');
    }
    function tryUnlock(prefix) {
      var typed = norm(S.phrase);
      if (!typed) S.lockErr = 'empty';
      else if (typed !== norm(TEXT.ar.lock.phrase) && typed !== norm(TEXT.en.lock.phrase)) S.lockErr = 'wrong';
      else {
        unlocked(prefix);
        redraw();
        return;
      }
      S.shakeN++;
      want(prefix + '-phrase');
      redraw();
    }
    function touch(prefix) {
      if (S.scanning) return;
      S.scanning = prefix;
      S.lockErr = '';
      want(prefix + '-touch');
      redraw();
      ctx.later(900, function (s) {
        if (s.scanning === prefix && s.locked) unlocked(prefix);
      });
    }
    function lockForm(p) {
      var box = el('div', 'pw-lock');
      var mark = el('span', 'pw-lock-mark');
      mark.appendChild(glyph(S.scanning === p ? 'fingerprint' : 'shield'));
      if (S.scanning === p) mark.setAttribute('data-scan', 'true');
      box.appendChild(mark);
      var h = el('h2', null, T.lock.title);
      h.id = p + '-lock-title';
      box.appendChild(h);
      if (S.pendingSave && S.offer) box.appendChild(el('p', null, fill(T.lock.toSave, { host: S.offer.host })));
      else box.appendChild(el('p', 'pw-lead', T.lock.lead));
      var phrase = input(
        p + '-phrase',
        S.phrase,
        function (v) {
          ctx.keep(function (s) {
            s.phrase = v;
          });
        },
        { secret: true }
      );
      phrase.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          ctx.keep(function (s) {
            s.phrase = phrase.value;
          });
          tryUnlock(p);
        }
      });
      var err = S.lockErr ? T.lock[S.lockErr] : null;
      var f = field(T.lock.label, phrase, err, null);
      if (err && entering('shake-' + S.shakeN, true)) f.classList.add('pw-shake');
      box.appendChild(f);
      var hint = el('div', 'pw-phint');
      var said = el('span');
      said.appendChild(document.createTextNode(fill(T.lock.hint, { p: '' })));
      said.appendChild(el('b', null, T.lock.phrase));
      hint.appendChild(said);
      hint.appendChild(
        btn('pw-link', p + '-useit', T.lock.useIt, function () {
          S.phrase = T.lock.phrase;
          S.lockErr = '';
          want(p + '-unlock');
          redraw();
        })
      );
      box.appendChild(hint);
      box.appendChild(
        primary(T.lock.unlock, p + '-unlock', function () {
          tryUnlock(p);
        })
      );
      box.appendChild(el('span', 'pw-or', T.lock.or));
      var scanning = S.scanning === p;
      var t = btn('pw-touch', p + '-touch', null, function () {
        touch(p);
      });
      t.appendChild(glyph('fingerprint'));
      t.appendChild(el('span', null, scanning ? T.lock.scanning : T.lock.touch));
      if (scanning) {
        t.setAttribute('data-scan', 'true');
        t.setAttribute('aria-busy', 'true');
      }
      box.appendChild(t);
      box.appendChild(sample(T.lock.sample));
      return box;
    }
    function sample(text) {
      var s = el('p', 'pw-sample');
      s.appendChild(glyph('warn'));
      s.appendChild(el('span', null, text));
      return s;
    }

    /* ---------- filling the pages ---------- */

    function fillBank(it, how) {
      S.bank.user = val(it, 'user');
      S.bank.pass = val(it, 'pass');
      S.bank.by = it.id;
      S.bank.err = {};
      S.inline = false;
      S.xtPop = false;
      toast(how || 'filled');
      want('bank-go');
      redraw();
    }
    function fillIdentity(it) {
      S.shop.full = val(it, 'full');
      S.shop.email = val(it, 'email');
      S.shop.err = {};
      S.xtPop = false;
      toast('identity');
      want('shop-pass');
      redraw();
    }
    function useSuggestion() {
      S.shop.pass = suggestion();
      S.shop.gen = true;
      S.shop.err = {};
      S.suggest = false;
      S.sugN++;
      toast('strong');
      want('shop-go');
      redraw();
    }
    function offerFor(host, user, pass) {
      if (!pageParts || S.never.indexOf(host) !== -1) return;
      var same = siteLogins(host).filter(function (it) {
        return val(it, 'user') === user;
      })[0];
      if (same && val(same, 'pass') === pass) return;
      S.offer = {
        host: host,
        user: user,
        pass: pass,
        kind: same ? 'update' : 'save',
        id: same ? same.id : null,
        tab: S.active
      };
    }
    function saveOffer() {
      var o = S.offer;
      if (!o) return;
      if (o.kind === 'update' && o.id) {
        S.edits[o.id] = Object.assign({}, S.edits[o.id], { pass: o.pass, age: 0 });
        toast('updated');
      } else {
        S.added.push({
          id: 'n' + ++S.newN,
          cat: 'login',
          name: o.host,
          host: o.host,
          user: o.user,
          pass: o.pass,
          folder: 'personal',
          age: 0,
          tone: 'neutral'
        });
        toast('saved', { host: o.host });
      }
      S.offer = null;
    }
    function offerAction(kind) {
      if (kind === 'save') {
        if (S.locked) {
          S.pendingSave = true;
          S.xtPop = true;
          S.xtOpened = true;
          S.xtMenu = false;
          S.xtView = '';
          S.item = null;
          want('pop-phrase');
          redraw();
          return;
        }
        saveOffer();
      } else if (kind === 'never') {
        S.never.push(S.offer.host);
        toast('never', { host: S.offer.host });
        S.offer = null;
      } else S.offer = null;
      want(at === 'bank' ? 'bank-out' : 'shop-out');
      redraw();
    }

    /* ---------- the popup ---------- */

    // The popup is the kit's (ext.popup): its state is the kit's (xtPop, xtView, xtOpened, xtMenu, xtPin).
    function openPop(view) {
      S.xtPop = true;
      S.xtOpened = true;
      S.xtMenu = false;
      S.xtCtx = null;
      S.inline = false;
      S.suggest = false;
      if (view) {
        S.xtView = view;
        S.item = null;
        S.edit = null;
      }
      S.xtFocus = 'xt-pop';
      redraw();
    }
    function closePop() {
      S.edit = null;
      S.pendingSave = false;
      ext.close();
    }
    // The view the popup shows: '' is the list of views (layout list), otherwise the first (the vault).
    function popView() {
      return S.xtView || (ext.shell.layout === 'list' ? '' : 'list');
    }
    // The control that takes the focus when the popup opens.
    function popFocus() {
      if (S.locked) return 'pop-phrase';
      var v = popView();
      if (v === 'list' && !S.item) return 'pop-q';
      return v && ext.shell.layout === 'tabs' ? 'xt-ptab-' + v : null;
    }
    function openItem(id) {
      S.item = id;
      S.edit = null;
      S.shown = {};
      want('pop-back');
      redraw();
    }
    function removeItem(id, where) {
      if (!find(id)) return;
      S.trash.push(id);
      if (where === 'pop') {
        S.item = null;
        S.edit = null;
        popNote('removed', { id: id }, id);
        want('pop-q');
      } else {
        S.vItem = null;
        toast('removed', { id: id }, id);
        want('v-q');
      }
      redraw();
    }
    function undoRemove(id) {
      S.trash = S.trash.filter(function (x) {
        return x !== id;
      });
      S.popNote = null;
      S.note = null;
      redraw();
    }
    function fix(id) {
      if (!find(id)) return;
      S.fixN++;
      S.edits[id] = Object.assign({}, S.edits[id], {
        pass: generate('fix-' + id + '-' + S.fixN, 20, true, true, true),
        age: 0
      });
      var msg = { id: id };
      if (S.xtPop) popNote('fixed', msg);
      else toast('fixed', msg);
      redraw();
    }

    // The fields of an item, for the popup (prefix p) and the vault's panel (prefix vp).
    function details(it, p) {
      var box = el('div', 'pw-fields');
      FIELDS[it.cat].forEach(function (f) {
        var v = val(it, f);
        if (!v) return;
        var row = el('div', 'pw-row');
        var main = el('div');
        main.appendChild(el('small', null, T.fields[f]));
        var shown = !SECRET[f] || S.shown[p + f];
        var text = shown
          ? v
          : f === 'number'
            ? '•••• •••• •••• ' + latinDigits(v).replace(/\D/g, '').slice(-4)
            : '••••••••••';
        var value;
        if (f === 'pass' && shown) value = pwText(v);
        else value = el('span', null, text);
        value.classList.add('pw-val');
        if (f === 'text' || f === 'address' || f === 'full') value.classList.add('pw-val--text');
        if (LTR[f]) ltr(value);
        if (SECRET[f]) value.setAttribute('data-secret', 'true');
        value.setAttribute('data-f', f);
        main.appendChild(value);
        row.appendChild(main);
        if (SECRET[f])
          row.appendChild(
            ib(
              p + '-show-' + f,
              shown ? 'eyeOff' : 'eye',
              fill(T.pop.show, { f: T.fields[f] }),
              function () {
                S.shown[p + f] = !S.shown[p + f];
                redraw();
              },
              { 'aria-pressed': String(!!shown) }
            )
          );
        if (f === 'host')
          row.appendChild(
            ib(p + '-open', 'open', T.pop.open, function () {
              openSite(v);
            })
          );
        else row.appendChild(copyKey(p + '-copy-' + f, T.fields[f], v));
        box.appendChild(row);
        if (f === 'pass') {
          var srow = el('div', 'pw-row');
          var sm = el('div');
          sm.appendChild(strength(v));
          srow.appendChild(sm);
          box.appendChild(srow);
        }
      });
      if (it.totp) {
        var trow = el('div', 'pw-row');
        var tm = el('div');
        tm.appendChild(el('small', null, T.fields.totp));
        var code = totp(it);
        tm.appendChild(code.node);
        trow.appendChild(tm);
        trow.appendChild(copyKey(p + '-copy-totp', T.fields.totp, code.now));
        box.appendChild(trow);
      }
      return box;
    }
    function meta(it) {
      var m = el('div', 'pw-meta');
      var f = el('span');
      f.appendChild(glyph('folder'));
      f.appendChild(el('span', null, T.pop.folder + ': ' + T.folders[folderOf(it)]));
      m.appendChild(f);
      var a = el('span');
      a.appendChild(ctx.icon('clock'));
      a.appendChild(el('span', null, T.pop.modified + ': ' + ago(ageOf(it))));
      m.appendChild(a);
      return m;
    }
    // A two-step code with its ring; it changes in place every second while it is on screen.
    function totp(it) {
      var box = el('div', 'pw-totp');
      var codeN = ltr(el('span', 'pw-code'));
      var ring = el('span', 'pw-ring');
      ring.setAttribute('role', 'img');
      var svg = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
      svg.appendChild(svgEl('circle', { class: 'pw-track', cx: 12, cy: 12, r: 10 }));
      var arc = svgEl('circle', { class: 'pw-arc', cx: 12, cy: 12, r: 10, 'stroke-dasharray': RING });
      svg.appendChild(arc);
      ring.appendChild(svg);
      var secs = el('span');
      secs.setAttribute('aria-hidden', 'true');
      ring.appendChild(secs);
      box.appendChild(codeN);
      box.appendChild(ring);
      var digits = '';
      function update() {
        var t = Math.floor((ctx.live ? Date.now() : FIXED) / 1000);
        var left = 30 - (t % 30);
        var c = totpCode(it.totp, Math.floor(t / 30));
        var o = { minimumIntegerDigits: 3, useGrouping: false };
        digits = String(1000000 + c).slice(1);
        codeN.textContent = ctx.num(Math.floor(c / 1000), o) + ' ' + ctx.num(c % 1000, o);
        secs.textContent = ctx.num(left);
        arc.setAttribute('stroke-dashoffset', String(Math.round(RING * (1 - left / 30) * 100) / 100));
        box.setAttribute('data-low', left <= 5 ? 'true' : 'false');
        box.setAttribute('data-left', String(left));
        ring.setAttribute('aria-label', fill(T.pop.renews, { n: ctx.num(left) }));
      }
      update();
      if (ctx.live) every(box, update);
      return {
        node: box,
        now: function () {
          return digits;
        }
      };
    }
    function openSite(host) {
      if (host === BANK) openPage('bank');
      else if (host === SHOP) openPage('shop');
      else newTab('none', 'https://' + host);
    }

    // The popup is the kit's (ext.popup: sized by the shell's popup part, its views reached by its layout) with Hisn's
    // own head (its mark, its name and the site, its keys), its tabs at the foot with their marks, and the lock first.
    var VIEWS = [
      ['list', 'safe', 'home'],
      ['gen', 'dice', 'plus'],
      ['sec', 'shieldCheck', 'check'],
      ['set', null, 'settings']
    ];
    function viewBody(id) {
      var view = el('div', 'pw-view');
      var viewName = S.item ? 'item-' + S.item + (S.edit ? '-edit' : '') : id;
      if (entering('view-' + viewName, true) && prev.pop) view.setAttribute('data-enter', 'true');
      if (S.item) view.appendChild(S.edit ? editForm() : itemView(find(S.item)));
      else if (id === 'gen') view.appendChild(generator());
      else if (id === 'sec') view.appendChild(security('pop'));
      else if (id === 'set') view.appendChild(settings('set'));
      else view.appendChild(vaultList());
      return view;
    }
    function popup() {
      var title = document.createDocumentFragment();
      // Hisn's own mark on a color (the shell's glyph look); the kit's tile for the other looks.
      var logo = ext.tile('xt-tile--head');
      if (ext.shell.icon === 'glyph') {
        logo = el('span', 'pw-logo');
        logo.appendChild(glyph('shield'));
      }
      title.appendChild(logo);
      var name = el('span', 'pw-ptitle');
      name.appendChild(el('strong', null, T.app));
      var host = hostOfTab(tab);
      var subline = el('small');
      if (host && !S.locked) subline.appendChild(bdi(host));
      else subline.textContent = T.appSub;
      name.appendChild(subline);
      title.appendChild(name);
      var keys = [];
      var gate = null;
      var after = [];
      if (S.locked) {
        gate = el('div', 'pw-view');
        if (entering('view-lock', true) && prev.pop) gate.setAttribute('data-enter', 'true');
        gate.appendChild(lockForm('pop'));
      } else {
        keys.push(
          ib('pop-add', ctx.icon('plus'), T.pop.add, function () {
            openVault(true);
          }),
          ib('pop-vault', 'open', T.pop.openVault, function () {
            openVault(false);
          }),
          ib('pop-lock', 'lock', T.pop.lock, function () {
            lock();
            redraw();
          })
        );
        if (S.popNote) after.push(noteBar(S.popNote, 'pn'));
        else if (S.clip) after.push(clipBar());
      }
      var pop = ext.popup(
        VIEWS.map(function (d, i) {
          return {
            id: d[0],
            label: T.pop.tabs[i],
            icon: d[2],
            mark: function () {
              return d[1] ? glyph(d[1]) : ctx.icon('settings');
            },
            body: function () {
              return viewBody(d[0]);
            }
          };
        }),
        {
          title: title,
          keys: keys,
          close: false,
          // The settings are a view of their own; the key in the head opens the side panel, where there is one.
          settings: ext.shell.settings === 'options' ? false : undefined,
          gate: gate,
          tabsEnd: true,
          after: after,
          focus: popFocus()
        }
      );
      pop.classList.add('pw-pop');
      if (short) pop.setAttribute('data-short', 'true');
      if (tight) pop.setAttribute('data-tight', 'true');
      if (entering('pop', true)) pop.setAttribute('data-enter', 'true');
      var panel = pop.querySelector('.xt-ppanel');
      if (panel)
        panel.setAttribute('data-scroll', 'pw-pop-' + (S.locked ? 'lock' : S.item ? 'item' : popView() || 'views'));
      // Tab stays inside the popup (it is a window of its own); Esc closes it (the kit).
      pop.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(pop.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.getClientRects().length;
        });
        if (!list.length) return;
        var a = pop.getRootNode().activeElement;
        if (e.shiftKey && a === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && a === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
      return pop;
    }
    function noteBar(n, p) {
      var bar = el('div', 'pw-pnote');
      bar.setAttribute('role', 'status');
      if (entering('note-' + n.id, true)) bar.setAttribute('data-enter', 'true');
      bar.appendChild(noteText(n, T.pop[n.m] || T.toasts[n.m]));
      if (n.undo)
        bar.appendChild(
          btn(null, p + '-undo', T.pop.undo, function () {
            undoRemove(n.undo);
          })
        );
      return bar;
    }
    function clipBar(cls) {
      var bar = el('div', cls || 'pw-pnote');
      bar.setAttribute('role', 'status');
      if (entering('clip-' + (cls || '') + S.clip.until, true)) bar.setAttribute('data-enter', 'true');
      bar.appendChild(glyph('timer'));
      var text = el('span');
      bar.appendChild(text);
      var until = S.clip.until;
      var over = false;
      function update() {
        var left = Math.max(0, Math.ceil((until - (ctx.live ? Date.now() : FIXED)) / 1000));
        text.textContent = fill(T.pop.clip, { n: ctx.num(left) });
        bar.setAttribute('data-left', String(left));
        if (left <= 0 && !over) {
          over = true;
          ctx.set(function (s) {
            if (s.clip && s.clip.until === until) s.clip = null;
          });
        }
      }
      update();
      if (ctx.live) every(bar, update);
      return bar;
    }
    function openVault(adding) {
      S.xtPop = false;
      openPage('vault');
      if (adding && !S.locked) {
        S.vSec = 'all';
        openAdd('v-add');
      }
    }

    function itemRow(it, p, extra, onOpen) {
      var li = el('li');
      var b = btn('pw-item', p + it.id, null, function () {
        if (onOpen) onOpen();
        else openItem(it.id);
      });
      b.appendChild(tile(it));
      var main = el('span', 'pw-item-main');
      main.appendChild(el('strong', null, nameOf(it)));
      var s = el('small');
      s.appendChild(bdi(sub(it)));
      main.appendChild(s);
      b.appendChild(main);
      if (favOf(it)) {
        var star = glyph('star');
        b.appendChild(star);
      }
      li.appendChild(b);
      if (extra) li.appendChild(extra);
      return li;
    }
    function vaultList() {
      var box = el('div');
      var q = S.q.trim();
      var search = el('label', 'pw-search');
      search.appendChild(ctx.icon('search'));
      var field_ = input('pop-q', S.q, function (v) {
        S.q = v;
        redraw();
      });
      field_.type = 'search';
      field_.setAttribute('aria-label', T.pop.search);
      field_.placeholder = T.pop.search;
      search.appendChild(field_);
      if (q)
        search.appendChild(
          ib('pop-clear-q', ctx.icon('close'), T.pop.clear, function () {
            S.q = '';
            want('pop-q');
            redraw();
          })
        );
      box.appendChild(search);

      // This site's logins first (or the identities on a sign-up form).
      var host = hostOfTab(tab);
      if (host && !q) {
        var h = el('h3', 'pw-h');
        h.appendChild(el('span', null, T.pop.site));
        h.appendChild(bdi(host));
        box.appendChild(h);
        var mine = siteLogins(host);
        var list = el('ul', 'pw-list');
        var canFill = at === 'bank' && !S.bank.signed;
        mine.forEach(function (it) {
          var f = canFill
            ? btn('pw-fill', 'pop-fill-' + it.id, T.pop.fill, function () {
                fillBank(it);
              })
            : null;
          if (f) f.setAttribute('aria-label', fill(T.pop.fillName, { name: nameOf(it) }));
          list.appendChild(itemRow(it, 'pop-site-', f));
        });
        if (!mine.length) box.appendChild(el('p', 'pw-empty', T.pop.noSite));
        else box.appendChild(list);
        if (at === 'shop' && !S.shop.done) {
          var hi = el('h3', 'pw-h', T.pop.identities);
          box.appendChild(hi);
          var ids = el('ul', 'pw-list');
          alive()
            .filter(function (it) {
              return it.cat === 'identity';
            })
            .forEach(function (it) {
              var f2 = btn('pw-fill', 'pop-fillid-' + it.id, T.pop.fill, function () {
                fillIdentity(it);
              });
              f2.setAttribute('aria-label', fill(T.pop.fillName, { name: nameOf(it) }));
              ids.appendChild(itemRow(it, 'pop-id-', f2));
            });
          box.appendChild(ids);
        }
      }

      // Categories with their counts, then the items.
      var items = alive();
      var chips = el('div', 'pw-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', T.fields.cat);
      ['all'].concat(CATS).forEach(function (c) {
        var n = items.filter(function (it) {
          return c === 'all' || it.cat === c;
        }).length;
        var b = btn(
          'pw-chip',
          'pop-cat-' + c,
          null,
          function () {
            S.cat = c;
            redraw();
          },
          { 'aria-pressed': String(S.cat === c) }
        );
        b.appendChild(el('span', null, T.cats[c]));
        b.appendChild(el('small', null, ctx.num(n)));
        chips.appendChild(b);
      });
      box.appendChild(chips);
      var shown = items
        .filter(function (it) {
          return (S.cat === 'all' || it.cat === S.cat) && matches(it, q);
        })
        .sort(byName);
      var all = el('ul', 'pw-list pw-all');
      shown.forEach(function (it) {
        var li = itemRow(it, 'pop-it-');
        if (entering('row-' + it.id, true) && prev.pop && prev['row-' + it.id] === undefined && prev.listed)
          li.setAttribute('data-enter', 'true');
        all.appendChild(li);
      });
      now.listed = true;
      if (shown.length) box.appendChild(all);
      else box.appendChild(el('p', 'pw-empty', q ? fill(T.pop.none, { q: q }) : T.vault.empty));
      return box;
    }
    function itemView(it) {
      var box = el('div');
      var head = el('div', 'pw-dhead');
      var back = ib('pop-back', ctx.icon('arrow'), T.pop.back, function () {
        var id = S.item;
        S.item = null;
        S.edit = null;
        want('pop-it-' + id);
        redraw();
      });
      back.classList.add('pw-back');
      head.appendChild(back);
      head.appendChild(tile(it, true));
      var t = el('div');
      t.appendChild(el('h2', null, nameOf(it)));
      t.appendChild(el('small', null, T.cat1[it.cat]));
      head.appendChild(t);
      head.appendChild(
        ib(
          'pop-fav',
          'star',
          T.pop.fav,
          function () {
            S.edits[it.id] = Object.assign({}, S.edits[it.id], { fav: !favOf(it) });
            redraw();
          },
          { 'aria-pressed': String(favOf(it)) }
        )
      );
      box.appendChild(head);
      box.appendChild(details(it, 'p'));
      box.appendChild(meta(it));
      var acts = el('div', 'pw-acts');
      acts.appendChild(
        textBtn(null, 'pop-edit', 'pencil', T.pop.edit, function () {
          S.edit = { id: it.id, d: draftOf(it), err: {}, show: false };
          want('pe-name');
          redraw();
        })
      );
      acts.appendChild(
        textBtn('pw-btn--danger', 'pop-remove', 'bin', T.pop.remove, function () {
          removeItem(it.id, 'pop');
        })
      );
      box.appendChild(acts);
      return box;
    }

    /* ---------- forms for an item (the popup's edit, the vault's dialog) ---------- */

    function draftOf(it) {
      var d = { cat: it ? it.cat : 'login', name: it ? nameOf(it) : '', folder: it ? folderOf(it) : 'personal' };
      ['user', 'pass', 'host', 'holder', 'number', 'exp', 'cvv', 'text', 'full', 'email', 'phone', 'address'].forEach(
        function (f) {
          d[f] = it ? String(val(it, f) || '') : '';
        }
      );
      return d;
    }
    function checkDraft(d) {
      var e = {};
      var t = function (s) {
        return String(s || '').trim();
      };
      if (!t(d.name)) e.name = 'errName';
      if (d.cat === 'login') {
        if (!t(d.user)) e.user = 'errUser';
        if (!d.pass) e.pass = 'errPass';
        if (t(d.host) && !HOST.test(cleanHost(d.host))) e.host = 'errHost';
      } else if (d.cat === 'card') {
        if (!/^\d{12,19}$/.test(latinDigits(d.number).replace(/[\s-]/g, ''))) e.number = 'errNumber';
        if (!/^(0[1-9]|1[0-2])\/\d\d$/.test(latinDigits(t(d.exp)))) e.exp = 'errExp';
      } else if (d.cat === 'note') {
        if (!t(d.text)) e.text = 'errText';
      } else if (!t(d.full)) e.full = 'errFull';
      if (d.cat === 'identity' && t(d.email) && !EMAIL.test(t(d.email))) e.email = 'errEmail';
      return e;
    }
    // Only what differs from what is shown is kept (a sample's own text stays in both languages).
    function applyDraft(it, d) {
      var keys = ['name', 'folder'].concat(FIELDS[it.cat]);
      var e = Object.assign({}, S.edits[it.id]);
      keys.forEach(function (f) {
        var v = f === 'host' ? cleanHost(d[f]) : f === 'number' || f === 'exp' ? latinDigits(d[f]).trim() : d[f];
        var was = f === 'folder' ? folderOf(it) : String(val(it, f) || '');
        if (v !== was) {
          if (it.id.charAt(0) === 'n') it[f] = v;
          else e[f] = v;
          if (f === 'pass') e.age = 0;
        }
      });
      S.edits[it.id] = e;
    }
    function draftFields(d, err, p, onPass) {
      var box = el('div', 'pw-form');
      function msg(f) {
        if (!err[f]) return null;
        return fill(T.dialog[err[f]], { a: ctx.num(12), b: ctx.num(19) });
      }
      var name = input(p + '-name', d.name, function (v) {
        d.name = v;
      });
      box.appendChild(field(T.fields.name, name, msg('name')));
      FIELDS[d.cat].forEach(function (f) {
        var showing = f === 'pass' ? !!S.vShow : true;
        var n = input(
          p + '-' + f,
          d[f],
          function (v) {
            d[f] = v;
            if (f === 'pass' && onPass) onPass();
          },
          {
            ltr: !!LTR[f],
            area: f === 'text' || f === 'address',
            secret: (f === 'pass' && !showing) || f === 'cvv',
            ends: f === 'pass' ? 2 : 0,
            placeholder: f === 'exp' ? 'MM/YY' : f === 'host' ? 'example.com' : ''
          }
        );
        var control = n;
        if (f === 'pass') {
          control = el('div', 'pw-fwrap');
          control.appendChild(n);
          var ends = el('div', 'pw-ends');
          ends.appendChild(
            ib(p + '-gen', 'dice', T.dialog.generate, function () {
              d.pass = generate('draft-' + S.gSeed + '-' + S.fixN++, 20, true, true, true);
              S.vShow = true;
              if (onPass) onPass();
              want(p + '-pass');
              redraw();
            })
          );
          ends.appendChild(
            ib(
              p + '-showpass',
              showing ? 'eyeOff' : 'eye',
              T.dialog.show,
              function () {
                S.vShow = !S.vShow;
                redraw();
              },
              { 'aria-pressed': String(showing) }
            )
          );
          control.appendChild(ends);
        }
        var hint = f === 'host' ? T.dialog.hostHint : f === 'exp' ? T.dialog.expHint : null;
        box.appendChild(field(T.fields[f], control, msg(f), hint, f === 'pass' && d.pass ? strength(d.pass) : null));
      });
      return box;
    }
    function editForm() {
      var E = S.edit;
      var it = find(E.id);
      var box = el('div');
      var head = el('div', 'pw-dhead');
      head.appendChild(tile(it, true));
      var t = el('div');
      t.appendChild(el('h2', null, fill(T.dialog.editTitle, { name: nameOf(it) })));
      t.appendChild(el('small', null, T.cat1[it.cat]));
      head.appendChild(t);
      box.appendChild(head);
      box.appendChild(
        draftFields(E.d, E.err, 'pe', function () {
          redraw();
        })
      );
      var acts = el('div', 'pw-acts');
      acts.style.marginBlockStart = '12px';
      acts.appendChild(
        primary(T.pop.save, 'pe-save', function () {
          var e = checkDraft(E.d);
          E.err = e;
          var first = Object.keys(e)[0];
          if (first) {
            want('pe-' + first);
            redraw();
            return;
          }
          applyDraft(it, E.d);
          S.edit = null;
          S.vShow = false;
          popNote('saved');
          want('pop-edit');
          redraw();
        })
      );
      acts.appendChild(
        textBtn(null, 'pe-cancel', null, T.pop.cancel, function () {
          S.edit = null;
          S.vShow = false;
          want('pop-edit');
          redraw();
        })
      );
      box.appendChild(acts);
      return box;
    }

    /* ---------- the generator ---------- */

    function generator() {
      var box = el('div');
      var pw = genNow();
      var out = el('div', 'pw-genbox');
      var text = pwText(pw);
      text.setAttribute('aria-live', 'polite');
      text.setAttribute('data-k', 'gen-out');
      out.appendChild(text);
      var st = strength(pw);
      out.appendChild(st);
      var keys = el('div', 'pw-acts');
      keys.appendChild(
        textBtn(null, 'gen-again', 'again', T.gen.again, function () {
          S.gHist = [genNow()]
            .concat(
              S.gHist.filter(function (x) {
                return x !== genNow();
              })
            )
            .slice(0, 6);
          S.gSeed = (hash(S.gSeed + ':' + (ctx.live ? Date.now() : 1)) % 1000000) + 1;
          redraw();
        })
      );
      var done = S.copied === 'gen-copy';
      var c = textBtn(
        null,
        'gen-copy',
        done ? ctx.icon('check') : 'copy',
        done ? T.pop.copied : T.gen.copy,
        function () {
          copy('gen-copy', genNow());
        }
      );
      if (done) c.setAttribute('data-done', 'true');
      keys.appendChild(c);
      if (at === 'shop' && !S.shop.done)
        keys.appendChild(
          textBtn('pw-btn--primary', 'gen-use', null, T.gen.use, function () {
            S.shop.pass = genNow();
            S.shop.gen = true;
            S.shop.err = {};
            S.xtPop = false;
            toast('strong');
            want('shop-go');
            redraw();
          })
        );
      out.appendChild(keys);
      box.appendChild(out);

      var opts = el('div', 'pw-opts');
      var len = el('div', 'pw-len');
      var lab = el('span');
      var l = el('label', null, T.gen.length);
      l.setAttribute('for', 'pw-gen-len');
      lab.appendChild(l);
      var outN = el('output', null, ctx.num(S.gLen));
      outN.setAttribute('for', 'pw-gen-len');
      lab.appendChild(outN);
      len.appendChild(lab);
      var range = k(el('input', 'pw-range'), 'gen-len');
      range.type = 'range';
      range.id = 'pw-gen-len';
      range.min = '8';
      range.max = '64';
      range.value = String(S.gLen);
      // While the slider moves, the password changes in place; when it stops, the scene redraws.
      range.addEventListener('input', function () {
        var n = Number(range.value);
        ctx.keep({ gLen: n });
        outN.textContent = ctx.num(n);
        var p2 = genNow();
        var t2 = pwText(p2);
        t2.setAttribute('aria-live', 'polite');
        t2.setAttribute('data-k', 'gen-out');
        text.replaceWith(t2);
        text = t2;
        var s2 = strength(p2);
        st.replaceWith(s2);
        st = s2;
      });
      range.addEventListener('change', function () {
        S.gLen = Number(range.value);
        redraw();
      });
      len.appendChild(range);
      opts.appendChild(len);
      var on = [S.gLetters, S.gDigits, S.gSymbols];
      var count = on.filter(Boolean).length;
      ['gLetters', 'gDigits', 'gSymbols'].forEach(function (key, i) {
        var row = el('div', 'pw-opt-row');
        var lt = el('span');
        lt.appendChild(el('span', null, T.gen.sets[i]));
        lt.appendChild(ltr(el('small', null, T.gen.setsHint[i])));
        row.appendChild(lt);
        var last = on[i] && count === 1;
        row.appendChild(
          sw(
            'gen-' + ['letters', 'digits', 'symbols'][i],
            on[i],
            T.gen.sets[i],
            function () {
              if (last) {
                S.gLast = true;
                redraw();
                return;
              }
              S.gLast = false;
              S[key] = !S[key];
              redraw();
            },
            last
          )
        );
        opts.appendChild(row);
      });
      if (S.gLast && count === 1) opts.appendChild(el('p', 'pw-hint', T.gen.last));
      box.appendChild(opts);

      var h = el('h3', 'pw-h');
      h.appendChild(el('span', null, T.gen.history));
      if (S.gHist.length)
        h.appendChild(
          btn('pw-link', 'gen-clear', T.gen.clearHistory, function () {
            S.gHist = [];
            want('gen-again');
            redraw();
          })
        );
      box.appendChild(h);
      if (!S.gHist.length) box.appendChild(el('p', 'pw-hint', T.gen.noHistory));
      else {
        var list = el('ul', 'pw-hist');
        S.gHist.forEach(function (p3, i) {
          var li = el('li');
          li.appendChild(pwText(p3));
          li.appendChild(copyKey('gen-h-' + i, T.fields.pass, p3));
          list.appendChild(li);
        });
        box.appendChild(list);
      }
      return box;
    }

    /* ---------- the security report ---------- */

    function security(p) {
      var r = report();
      var box = el('div');
      var score = el('div', 'pw-score');
      var tone = r.score < 60 ? 0 : r.score < 90 ? 1 : 2;
      score.setAttribute('data-tone', String(tone));
      var ringBox = el('span', 'pw-score-ring');
      var svg = svgEl('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' });
      svg.appendChild(svgEl('circle', { class: 'pw-track', cx: 32, cy: 32, r: 27 }));
      var c = 2 * Math.PI * 27;
      svg.appendChild(
        svgEl('circle', {
          class: 'pw-arc',
          cx: 32,
          cy: 32,
          r: 27,
          'stroke-dasharray': c.toFixed(2),
          'stroke-dashoffset': (c * (1 - r.score / 100)).toFixed(2)
        })
      );
      ringBox.appendChild(svg);
      var n = el('strong', null, ctx.num(r.score));
      n.setAttribute('data-k', p + '-score');
      ringBox.appendChild(n);
      score.appendChild(ringBox);
      var words = el('div');
      words.appendChild(el('small', null, T.sec.score));
      words.appendChild(el('strong', null, T.sec.verdict[tone]));
      score.appendChild(words);
      box.appendChild(score);
      [
        ['weak', 'warn', 'danger'],
        ['reused', 'copy', 'warning'],
        ['old', 'timer', 'info']
      ].forEach(function (g) {
        var list = r[g[0]];
        var group = el('section', 'pw-group');
        group.setAttribute('data-tone', g[2]);
        var open = S.secOpen === g[0];
        var key = btn(
          'pw-group-key',
          p + '-g-' + g[0],
          null,
          function () {
            S.secOpen = open ? null : g[0];
            redraw();
          },
          { 'aria-expanded': String(open) }
        );
        key.appendChild(glyph(g[1]));
        key.appendChild(el('span', null, T.sec.groups[g[0]]));
        var cnt = el('span', 'pw-count', ctx.num(list.length));
        cnt.setAttribute('data-some', String(list.length > 0));
        cnt.setAttribute('data-k', p + '-n-' + g[0]);
        key.appendChild(cnt);
        key.appendChild(ctx.icon('chevron'));
        group.appendChild(key);
        if (open) {
          var gb = el('div', 'pw-group-body');
          gb.appendChild(el('p', null, list.length ? T.sec.tips[g[0]] : T.sec.clean));
          var ul = el('ul', 'pw-list');
          list.forEach(function (it) {
            var f = textBtn(null, p + '-fix-' + g[0] + '-' + it.id, null, T.sec.fix, function () {
              fix(it.id);
            });
            f.setAttribute('aria-label', fill(T.sec.fixName, { name: nameOf(it) }));
            // In the popup the row opens the item; in the vault page, its panel.
            var rowK = (p === 'pop' ? 'pop-sec-' : 'v-sg-') + g[0] + '-';
            var li = itemRow(
              it,
              rowK,
              f,
              p === 'pop'
                ? null
                : function () {
                    openPanel(it.id, rowK + it.id);
                  }
            );
            ul.appendChild(li);
          });
          gb.appendChild(ul);
          group.appendChild(gb);
        }
        box.appendChild(group);
      });
      return box;
    }

    /* ---------- the settings ---------- */

    // The settings: a view of the popup (p «set») and the side panel's (p «sd-set»).
    function settings(p) {
      var box = el('div');
      var set = el('div', 'pw-set');
      var r1 = el('div');
      var l1 = el('label', null, T.set.autoLock);
      l1.setAttribute('for', 'pw-' + p + '-lock');
      r1.appendChild(l1);
      var opts = LOCK_MINUTES.map(function (m, i) {
        return fill(T.set.lockOptions[i], { n: ctx.num(m) });
      });
      var s1 = select(p + '-lock', opts, S.autoLock, function (i) {
        S.autoLock = i;
        redraw();
      });
      s1.id = 'pw-' + p + '-lock';
      r1.appendChild(s1);
      set.appendChild(r1);
      [
        ['autoFill', p + '-fill', T.set.autoFill, T.set.autoFillHint],
        ['inlineOn', p + '-inline', T.set.inline, T.set.inlineHint]
      ].forEach(function (d) {
        var r = el('div');
        var t = el('span');
        t.appendChild(el('span', null, d[2]));
        t.appendChild(el('small', null, d[3]));
        r.appendChild(t);
        r.appendChild(
          sw(d[1], S[d[0]], d[2], function () {
            S[d[0]] = !S[d[0]];
            redraw();
          })
        );
        set.appendChild(r);
      });
      var r4 = el('div');
      var t4 = el('span');
      t4.appendChild(el('span', null, T.set.never));
      if (!S.never.length) t4.appendChild(el('small', null, T.set.noNever));
      r4.appendChild(t4);
      if (S.never.length) {
        var ul = el('ul', 'pw-never');
        S.never.forEach(function (h, i) {
          var li = el('li');
          li.appendChild(bdi(h));
          li.appendChild(
            ib(p + '-never-' + i, ctx.icon('close'), fill(T.set.unblock, { host: h }), function () {
              S.never.splice(i, 1);
              want(p + '-fill');
              redraw();
            })
          );
          ul.appendChild(li);
        });
        r4.appendChild(ul);
      }
      set.appendChild(r4);
      box.appendChild(set);
      var acts = el('div', 'pw-acts');
      acts.style.marginBlockStart = '12px';
      acts.appendChild(
        textBtn(null, p + '-locknow', 'lock', T.set.lockNow, function () {
          lock();
          redraw();
        })
      );
      box.appendChild(acts);
      box.appendChild(el('p', 'pw-about', fill(T.version, { v: ctx.num(3.2) })));
      box.appendChild(sample(T.lock.sample));
      return box;
    }

    /* ---------- the extension's key (the kit's ext.action) ---------- */

    // The key's own words and its lock mark; its count (the site's logins) is the kit's badge.
    function actionOpts() {
      var host = hostOfTab(tab);
      var n = host ? siteLogins(host).length : 0;
      var label = S.locked
        ? fill(T.ext.locked, { name: T.ext.name })
        : n
          ? fill(T.ext.count, { name: T.ext.name, n: ctx.num(n) })
          : T.ext.name;
      var extra = [];
      if (S.locked) {
        var dot = el('span', 'pw-lockdot');
        dot.appendChild(glyph('lock'));
        extra.push(dot);
      }
      return { label: label, title: label, extra: extra };
    }

    /* ---------- the browser's right-click menu, the side panel, the removal ---------- */

    // A right click (or Shift+F10) on a sign-in field: the browser's menu with Hisn's items (the kit's).
    function rightClick(field) {
      field.addEventListener('pointerdown', function (e) {
        rightDown = e.button === 2;
      });
    }
    function fieldMenu(node, key, first) {
      var items = [];
      if (first === 'fill')
        items.push({
          id: 'fill',
          label: T.cm.fill,
          run: function () {
            S.xtFocus = null;
            if (S.locked || !pageParts || !S.inlineOn || at !== 'bank' || S.bank.signed) openPop('list');
            else {
              S.inline = true;
              want('inl-first');
              redraw();
            }
          }
        });
      else
        items.push({
          id: 'gen',
          label: T.cm.gen,
          run: function () {
            S.xtFocus = null;
            if (!S.locked && pageParts && S.inlineOn && !S.shop.pass && !S.shop.done) {
              S.suggest = true;
              want('sug-use');
              redraw();
            } else openPop(S.locked ? null : 'gen');
          }
        });
      items.push({
        id: 'open',
        label: T.cm.open,
        run: function () {
          S.xtFocus = null;
          openPop();
        }
      });
      ext.contextMenu(node, { k: key, items: items });
    }

    // The side panel (ext-shell settings side-panel or both): the lock first, then the settings and the vault.
    function sideContent() {
      var box = el('div', 'pw-sidepanel');
      if (S.locked) box.appendChild(lockForm('sd'));
      else {
        box.appendChild(settings('sd'));
        var acts = el('div', 'pw-acts');
        acts.appendChild(
          textBtn(null, 'sd-vault', 'open', T.pop.openVault, function () {
            openVault(false);
          })
        );
        box.appendChild(acts);
      }
      return box;
    }

    // Removed from the browser (the kit's extensions menu asks first): the goodbye page (ext-pages uninstall) in a new
    // tab; installing it again opens the vault, locked.
    function removeHisn() {
      S.installed = false;
      S.inline = false;
      S.suggest = false;
      S.offer = null;
      S.xtSide = false;
      if (ext.pages.uninstall !== 'none') newTab('bye');
      else redraw();
    }
    function reinstall() {
      S.installed = true;
      S.xtPin = true;
      S.locked = true;
      S.phrase = '';
      S.lockErr = '';
      navigate('vault');
    }
    function byePage() {
      var bye = ext.uninstall({ reasons: T.bye.reasons, onReinstall: reinstall });
      if (!bye) return newPage();
      var P = pageBox('bye');
      P.scroll.appendChild(bye);
      pageToast(P.box);
      return P.box;
    }

    /* ---------- the pages ---------- */

    function pageBox(kind, scroll) {
      var box = el('div', 'pw-pagebox');
      box.setAttribute('data-page', kind);
      if (S.loading && S.loading.tab === S.active) box.appendChild(el('span', 'pw-loadbar'));
      if (S.offer && S.offer.tab === S.active && pageParts) {
        if (inp === 'card') offerCard();
        else if (inp === 'float') box.appendChild(offerBar());
      }
      var sc = null;
      if (scroll !== false) {
        sc = el('div', 'pw-scroll');
        sc.setAttribute('data-scroll', 'pw-page-' + S.active + '-' + pageKey(tab));
        box.appendChild(sc);
      }
      return { box: box, scroll: sc };
    }
    function pageToast(box) {
      var n = S.note;
      // The bar under the toolbar asks something: it is not covered by a toast.
      if (!n || n.tab !== S.active || (S.offer && S.offer.tab === S.active)) return;
      var t = el('div', 'pw-toast');
      t.setAttribute('role', 'status');
      if (entering('toast-' + n.id, true)) t.setAttribute('data-enter', 'true');
      t.appendChild(glyph('shield'));
      t.appendChild(noteText(n, T.toasts[n.m]));
      if (n.undo)
        t.appendChild(
          btn(null, 'toast-undo', T.pop.undo, function () {
            undoRemove(n.undo);
          })
        );
      box.appendChild(t);
    }
    // The save question: a bar under the toolbar (float, today's), the kit's card at the window's end corner (card) or
    // a chip after the page's heading (inline); none asks nothing in the page.
    function offerKey() {
      return inp === 'float' ? 'offer-save' : 'xt-in-save';
    }
    function offerActions() {
      var o = S.offer;
      var a = [
        {
          id: 'save',
          label: o.kind === 'update' ? T.offer.yesUpdate : T.offer.yes,
          primary: true,
          run: function () {
            offerAction('save');
          }
        }
      ];
      if (o.kind === 'save')
        a.push({
          id: 'never',
          label: T.offer.never,
          run: function () {
            offerAction('never');
          }
        });
      a.push({
        id: 'later',
        label: T.offer.later,
        run: function () {
          offerAction('later');
        }
      });
      return a;
    }
    function offerCard() {
      var o = S.offer;
      var q = el('p', 'xt-card-title');
      q.appendChild(fillNodes(o.kind === 'update' ? T.offer.update : T.offer.save, { host: o.host, user: o.user }));
      var who = el('p', 'xt-muted');
      who.appendChild(bdi(o.user));
      who.appendChild(document.createTextNode(' · '));
      who.appendChild(ltr(el('span', null, '••••••••••')));
      ext.inPage(el('span'), {
        k: 'offer-' + o.host + '-' + o.user,
        lines: [q, who],
        actions: offerActions(),
        host: o.host
      });
    }
    function offerMark(h) {
      var o = S.offer;
      if (!o || o.tab !== S.active || !pageParts || inp !== 'inline') return h;
      return ext.inPage(h, {
        k: 'offer-' + o.host + '-' + o.user,
        title: fill(o.kind === 'update' ? T.offer.update : T.offer.save, { host: o.host, user: o.user }),
        actions: offerActions(),
        host: o.host
      });
    }
    function offerBar() {
      var o = S.offer;
      var bar = el('div', 'pw-offer');
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-labelledby', 'pw-offer-q');
      if (entering('offer-' + o.host + o.user, true)) bar.setAttribute('data-enter', 'true');
      var logo = el('span', 'pw-logo');
      logo.appendChild(glyph('shield'));
      bar.appendChild(logo);
      var text = el('div', 'pw-offer-text');
      var q = el('strong');
      q.appendChild(fillNodes(o.kind === 'update' ? T.offer.update : T.offer.save, { host: o.host, user: o.user }));
      q.id = 'pw-offer-q';
      text.appendChild(q);
      var who = el('span');
      who.appendChild(bdi(o.user));
      who.appendChild(document.createTextNode(' · '));
      who.appendChild(ltr(el('span', null, '••••••••••')));
      text.appendChild(who);
      bar.appendChild(text);
      var keys = el('div', 'pw-offer-keys');
      keys.appendChild(
        textBtn(
          'pw-btn--primary',
          'offer-save',
          null,
          o.kind === 'update' ? T.offer.yesUpdate : T.offer.yes,
          function () {
            offerAction('save');
          }
        )
      );
      if (o.kind === 'save')
        keys.appendChild(
          textBtn(null, 'offer-never', null, T.offer.never, function () {
            offerAction('never');
          })
        );
      keys.appendChild(
        textBtn('pw-btn--ghost', 'offer-later', null, T.offer.later, function () {
          offerAction('later');
        })
      );
      bar.appendChild(keys);
      return bar;
    }
    function siteTop(kind, end) {
      var B = kind === 'bank' ? T.bank : T.shop;
      var top = el('header', 'pw-site-top');
      var brand = el('div', 'pw-brand');
      var mark = el('span', 'pw-mark', T.letters[kind]);
      mark.setAttribute('aria-hidden', 'true');
      brand.appendChild(mark);
      var words = el('span');
      words.appendChild(el('strong', null, B.name));
      words.appendChild(el('small', null, B.sub));
      brand.appendChild(words);
      top.appendChild(brand);
      if (end) top.appendChild(end);
      return top;
    }
    function siteFoot(kind) {
      return el(
        'footer',
        'pw-foot',
        fill((kind === 'bank' ? T.bank : T.shop).foot, { y: ctx.num(2026, { useGrouping: false }) })
      );
    }

    function bankPage() {
      var P = pageBox('bank');
      var site = el('div', 'pw-site pw-bank');
      var safe = el('span', 'pw-safe');
      safe.appendChild(glyph('lock'));
      safe.appendChild(el('span', null, T.bank.secure));
      if (S.bank.signed) {
        var out = textBtn(null, 'bank-out', null, T.bank.out, function () {
          S.bank = {
            user: S.bank.remember ? S.bank.user : '',
            pass: '',
            by: null,
            err: {},
            busy: false,
            signed: false,
            show: false,
            remember: S.bank.remember
          };
          S.offer = null;
          loadFx();
          arrived();
          want('bank-user');
          redraw();
        });
        site.appendChild(siteTop('bank', out));
        site.appendChild(accounts());
      } else {
        site.appendChild(siteTop('bank', safe));
        site.appendChild(bankForm());
      }
      site.appendChild(siteFoot('bank'));
      P.scroll.appendChild(site);
      pageToast(P.box);
      return P.box;
    }
    function bankForm() {
      var B = S.bank;
      var main = el('div', 'pw-main');
      var card = el('section', 'pw-card');
      card.setAttribute('aria-labelledby', 'pw-bank-title');
      var h = el('h1', null, T.bank.title);
      h.id = 'pw-bank-title';
      card.appendChild(h);
      card.appendChild(el('p', null, T.bank.lead));
      // The username, with Hisn's key in the field and its inline menu under it.
      var user = input(
        'bank-user',
        B.user,
        function (v) {
          ctx.keep(function (s) {
            s.bank.user = v;
            s.bank.by = null;
          });
        },
        { ltr: true, ends: 1 }
      );
      if (B.by) user.setAttribute('data-filled', 'true');
      function openInline() {
        if (!pageParts || !S.inlineOn || S.inline || B.busy) return;
        S.inline = true;
        S.xtPop = false;
        redraw();
      }
      user.addEventListener('focus', function () {
        if (!justDrew && !rightDown) openInline();
        rightDown = false;
      });
      user.addEventListener('click', openInline);
      rightClick(user);
      fieldMenu(user, 'bank-user', 'fill');
      user.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && pageParts) {
          e.preventDefault();
          if (!S.inline) {
            S.inline = true;
            redraw();
          }
          focusFirst('.pw-inline button');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          signIn();
        }
      });
      var uwrap = el('div', 'pw-fwrap');
      uwrap.appendChild(user);
      var ends = el('div', 'pw-ends');
      var hk = !pageParts
        ? null
        : ib(
            'bank-hisn',
            'shield',
            T.bank.hisn,
            function () {
              S.inline = !S.inline;
              if (S.inline) want('inl-first');
              redraw();
            },
            { 'aria-expanded': String(!!S.inline) }
          );
      if (hk) {
        hk.classList.add('pw-hisn');
        ends.appendChild(hk);
        uwrap.appendChild(ends);
      }
      if (S.inline && pageParts) uwrap.appendChild(inlineMenu());
      card.appendChild(field(T.bank.user, uwrap, B.err.user ? T.bank.errUser : null));
      // The password.
      var pass = input(
        'bank-pass',
        B.pass,
        function (v) {
          ctx.keep(function (s) {
            s.bank.pass = v;
            s.bank.by = null;
          });
        },
        { ltr: true, secret: !B.show, ends: 1 }
      );
      if (B.by) pass.setAttribute('data-filled', 'true');
      fieldMenu(pass, 'bank-pass', 'fill');
      pass.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          signIn();
        }
      });
      var pwrap = el('div', 'pw-fwrap');
      pwrap.appendChild(pass);
      var pe = el('div', 'pw-ends');
      pe.appendChild(
        ib(
          'bank-show',
          B.show ? 'eyeOff' : 'eye',
          T.bank.show,
          function () {
            B.show = !B.show;
            redraw();
          },
          { 'aria-pressed': String(!!B.show) }
        )
      );
      pwrap.appendChild(pe);
      card.appendChild(field(T.bank.pass, pwrap, B.err.pass ? T.bank.errPass : null));
      card.appendChild(
        check('bank-remember', B.remember, T.bank.remember, function () {
          B.remember = !B.remember;
          redraw();
        })
      );
      // The page's main key is drawn with the identity's own button recipe.
      var go = primary(B.busy ? T.bank.going : T.bank.go, 'bank-go', function () {
        signIn();
      });
      go.classList.add('pw-wide');
      if (B.busy) {
        go.disabled = true;
        go.setAttribute('aria-busy', 'true');
      }
      card.appendChild(go);
      card.appendChild(el('p', 'pw-small', T.bank.newHere));
      main.appendChild(card);
      var aside = el('aside', 'pw-aside');
      aside.appendChild(el('h2', null, T.bank.tipsTitle));
      var ul = el('ul');
      T.bank.tips.forEach(function (tip) {
        var li = el('li');
        li.appendChild(glyph('shieldCheck'));
        li.appendChild(el('span', null, fill(tip, { host: BANK })));
        ul.appendChild(li);
      });
      aside.appendChild(ul);
      main.appendChild(aside);
      return main;
    }
    function focusFirst(sel) {
      Promise.resolve().then(function () {
        var n = desk && desk.isConnected ? desk.querySelector(sel) : null;
        if (!n) {
          var root = ctx.layer.getRootNode && ctx.layer.getRootNode();
          n = root && root.querySelector ? root.querySelector(sel) : null;
        }
        if (n) n.focus();
      });
    }
    function inlineMenu() {
      var m = el('div', 'pw-inline');
      m.setAttribute('role', 'group');
      m.setAttribute('aria-label', T.ext.name);
      if (entering('inline', true)) m.setAttribute('data-enter', 'true');
      var head = el('div', 'pw-inline-head');
      head.appendChild(glyph('shield'));
      head.appendChild(el('span', null, T.app));
      head.appendChild(bdi(BANK));
      m.appendChild(head);
      var first = true;
      function opt(node, name) {
        if (first) {
          node.setAttribute('data-first', 'true');
          first = false;
        }
        k(node, name);
        m.appendChild(node);
      }
      if (S.locked) {
        m.appendChild(el('p', null, T.bank.inlineLocked));
        var u = btn('pw-opt', null, null, function () {
          openPop();
        });
        var lg = el('span', 'pw-logo');
        lg.appendChild(glyph('lock'));
        u.appendChild(lg);
        u.appendChild(el('span', null, T.bank.inlineUnlock));
        opt(u, 'inl-unlock');
      } else {
        var list = siteLogins(BANK);
        if (!list.length) m.appendChild(el('p', null, T.bank.inlineNone));
        list.forEach(function (it) {
          var b = btn('pw-opt', null, null, function () {
            fillBank(it);
          });
          b.appendChild(tile(it));
          var t = el('span');
          t.appendChild(el('strong', null, nameOf(it)));
          var s = el('small');
          s.appendChild(bdi(val(it, 'user')));
          t.appendChild(s);
          b.appendChild(t);
          opt(b, 'inl-' + it.id);
        });
        var foot = el('div', 'pw-inline-foot');
        foot.appendChild(
          btn('pw-link', 'inl-manage', T.bank.inlineManage, function () {
            S.inline = false;
            openPop('list');
          })
        );
        m.appendChild(foot);
      }
      // Arrows move through the menu; Esc closes it and goes back to the field.
      m.addEventListener('keydown', function (e) {
        var keys = Array.prototype.slice.call(m.querySelectorAll('button'));
        var i = keys.indexOf(e.target);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var n = keys[(i + (e.key === 'ArrowDown' ? 1 : keys.length - 1)) % keys.length];
          if (n) n.focus();
        }
      });
      if (S.focus === 'inl-first') {
        S.focus = null;
        focusFirst('.pw-inline [data-first="true"]');
      }
      return m;
    }
    function signIn() {
      var B = S.bank;
      if (B.busy) return;
      var e = {};
      if (!B.user.trim()) e.user = true;
      if (!B.pass) e.pass = true;
      B.err = e;
      S.inline = false;
      if (e.user || e.pass) {
        want(e.user ? 'bank-user' : 'bank-pass');
        redraw();
        return;
      }
      B.busy = true;
      redraw();
      ctx.later(700, function () {
        B = S.bank;
        B.busy = false;
        B.signed = true;
        if (!B.by) offerFor(BANK, B.user.trim(), B.pass);
        S.loading = null;
        S.focus = S.offer ? offerKey() : 'bank-out';
      });
    }
    function accounts() {
      var box = el('div', 'pw-accounts');
      var top = el('div', 'pw-row-end');
      var hgroup = el('div');
      hgroup.appendChild(offerMark(el('h1', null, T.bank.hello)));
      hgroup.appendChild(el('p', 'pw-small', fill(T.bank.lastIn, { t: ctx.num(9) + ':' + ctx.num(41) })));
      top.appendChild(hgroup);
      box.appendChild(top);
      var bal = el('div', 'pw-balances');
      ACCOUNTS.forEach(function (a, i) {
        var c = el('div', 'pw-balance');
        c.appendChild(el('small', null, T.bank.accounts[i]));
        var amount = el('strong');
        amount.appendChild(money(a[1]));
        c.appendChild(amount);
        c.appendChild(ltr(el('small', null, '•••• ' + ctx.num(a[0], { useGrouping: false }))));
        bal.appendChild(c);
      });
      box.appendChild(bal);
      box.appendChild(el('h2', 'pw-h', T.bank.recent));
      var ul = el('ul', 'pw-moves');
      MOVES.forEach(function (m, i) {
        var li = el('li');
        var t = el('span');
        t.appendChild(el('span', null, T.bank.moves[i]));
        t.appendChild(
          el(
            'small',
            null,
            m[1] < 2 ? T.bank.days[m[1]] : ctx.date(new Date(2026, 10, m[2]), { day: 'numeric', month: 'short' })
          )
        );
        li.appendChild(t);
        var b = el('b', null, m[0] > 0 ? '+' : '−');
        b.appendChild(money(Math.abs(m[0])));
        ltr(b);
        if (m[0] > 0) b.setAttribute('data-in', 'true');
        li.appendChild(b);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      return box;
    }

    function shopPage() {
      var P = pageBox('shop');
      var site = el('div', 'pw-site pw-shop');
      if (S.shop.done) {
        site.appendChild(
          siteTop(
            'shop',
            textBtn(null, 'shop-out', null, T.shop.out, function () {
              S.shop = blankShop();
              S.offer = null;
              loadFx();
              want('shop-full');
              redraw();
            })
          )
        );
        site.appendChild(shopDone());
      } else {
        site.appendChild(siteTop('shop'));
        site.appendChild(shopForm());
      }
      site.appendChild(siteFoot('shop'));
      P.scroll.appendChild(site);
      pageToast(P.box);
      return P.box;
    }
    function shopForm() {
      var F = S.shop;
      var main = el('div', 'pw-main');
      var card = el('section', 'pw-card');
      card.setAttribute('aria-labelledby', 'pw-shop-title');
      var h = el('h1', null, T.shop.title);
      h.id = 'pw-shop-title';
      card.appendChild(h);
      card.appendChild(el('p', null, T.shop.lead));
      var full = input('shop-full', F.full, function (v) {
        ctx.keep(function (s) {
          s.shop.full = v;
        });
      });
      card.appendChild(field(T.shop.full, full, F.err.full ? T.shop.errFull : null));
      var email = input(
        'shop-email',
        F.email,
        function (v) {
          ctx.keep(function (s) {
            s.shop.email = v;
          });
        },
        { ltr: true, type: 'email' }
      );
      card.appendChild(field(T.shop.email, email, F.err.email ? T.shop.errEmail : null));
      // The password: Hisn offers a strong one under it.
      var pass = input(
        'shop-pass',
        F.pass,
        function (v) {
          S.shop.pass = v;
          S.shop.gen = false;
          S.suggest = false;
          redraw();
        },
        { ltr: true, secret: !F.show, ends: 1 }
      );
      if (F.gen) pass.setAttribute('data-filled', 'true');
      function openSuggest() {
        if (!pageParts || !S.inlineOn || S.suggest || F.pass || F.busy) return;
        S.suggest = true;
        S.xtPop = false;
        redraw();
      }
      pass.addEventListener('focus', function () {
        if (!justDrew && !rightDown) openSuggest();
        rightDown = false;
      });
      pass.addEventListener('click', openSuggest);
      rightClick(pass);
      fieldMenu(pass, 'shop-pass', 'gen');
      pass.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && S.suggest) {
          e.preventDefault();
          focusFirst('.pw-inline [data-first="true"]');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          signUp();
        }
      });
      var pwrap = el('div', 'pw-fwrap');
      pwrap.appendChild(pass);
      var pe = el('div', 'pw-ends');
      pe.appendChild(
        ib(
          'shop-show',
          F.show ? 'eyeOff' : 'eye',
          T.shop.show,
          function () {
            F.show = !F.show;
            redraw();
          },
          { 'aria-pressed': String(!!F.show) }
        )
      );
      pwrap.appendChild(pe);
      if (S.suggest && pageParts) pwrap.appendChild(suggestMenu());
      var reqs = el('ul', 'pw-reqs');
      [F.pass.length >= 8, /\d/.test(F.pass), /[^a-zA-Z0-9\s]/.test(F.pass)].forEach(function (ok, i) {
        var li = el('li', null, fill(T.shop.reqs[i], { n: ctx.num(8) }));
        li.setAttribute('data-ok', String(ok));
        reqs.appendChild(li);
      });
      card.appendChild(
        field(T.shop.pass, pwrap, F.err.pass ? fill(T.shop.errPass, { n: ctx.num(8) }) : null, null, reqs)
      );
      card.appendChild(
        check('shop-offers', F.offers, T.shop.offers, function () {
          F.offers = !F.offers;
          redraw();
        })
      );
      var go = btn('pw-go', 'shop-go', F.busy ? T.shop.going : T.shop.go, function () {
        signUp();
      });
      if (F.busy) {
        go.disabled = true;
        go.setAttribute('aria-busy', 'true');
      }
      card.appendChild(go);
      card.appendChild(el('p', 'pw-small', T.shop.terms));
      main.appendChild(card);
      var perks = el('aside', 'pw-perks');
      perks.appendChild(el('h2', null, fill(T.shop.perksTitle, { n: ctx.num(0.1, { style: 'percent' }) })));
      var ul = el('ul');
      T.shop.perks.forEach(function (p) {
        var li = el('li');
        li.appendChild(ctx.icon('check'));
        var line = el('span');
        line.appendChild(ctx.rich(p, { money: ctx.money(200) }));
        li.appendChild(line);
        ul.appendChild(li);
      });
      perks.appendChild(ul);
      main.appendChild(perks);
      return main;
    }
    function suggestMenu() {
      var m = el('div', 'pw-inline');
      m.setAttribute('role', 'group');
      m.setAttribute('aria-label', T.shop.suggestHead);
      if (entering('suggest', true)) m.setAttribute('data-enter', 'true');
      var head = el('div', 'pw-inline-head');
      head.appendChild(glyph('shield'));
      head.appendChild(el('span', null, T.shop.suggestHead));
      m.appendChild(head);
      var b;
      if (S.locked) {
        m.appendChild(el('p', null, T.shop.suggestLocked));
        b = btn('pw-opt', 'sug-unlock', null, function () {
          openPop();
        });
        var lg = el('span', 'pw-logo');
        lg.appendChild(glyph('lock'));
        b.appendChild(lg);
        b.appendChild(el('span', null, T.bank.inlineUnlock));
      } else {
        b = btn('pw-opt', 'sug-use', null, function () {
          useSuggestion();
        });
        var lg2 = el('span', 'pw-logo');
        lg2.appendChild(glyph('dice'));
        b.appendChild(lg2);
        var t = el('span');
        t.appendChild(el('strong', null, T.shop.suggest));
        t.appendChild(pwText(suggestion()));
        t.appendChild(el('small', null, T.shop.suggestNote));
        b.appendChild(t);
      }
      b.setAttribute('data-first', 'true');
      m.appendChild(b);
      return m;
    }
    function signUp() {
      var F = S.shop;
      if (F.busy) return;
      var e = {};
      if (!F.full.trim()) e.full = true;
      if (!EMAIL.test(F.email.trim())) e.email = true;
      if (F.pass.length < 8) e.pass = true;
      F.err = e;
      S.suggest = false;
      var first = e.full ? 'full' : e.email ? 'email' : e.pass ? 'pass' : null;
      if (first) {
        want('shop-' + first);
        redraw();
        return;
      }
      F.busy = true;
      redraw();
      ctx.later(700, function () {
        F = S.shop;
        F.busy = false;
        F.done = true;
        offerFor(SHOP, F.email.trim(), F.pass);
        S.focus = S.offer ? offerKey() : 'shop-out';
      });
    }
    function shopDone() {
      var main = el('div', 'pw-main');
      var card = el('section', 'pw-card');
      var mark = el('span', 'pw-done-mark');
      mark.appendChild(ctx.icon('check'));
      card.appendChild(mark);
      var hello = el('h1');
      hello.appendChild(fillNodes(T.shop.welcome, { name: S.shop.full.trim().split(/\s+/)[0] }));
      card.appendChild(offerMark(hello));
      card.appendChild(el('p', null, T.shop.ready));
      card.appendChild(ltr(el('span', 'pw-coupon', T.shop.code)));
      main.appendChild(card);
      return main;
    }

    function newPage() {
      var P = pageBox('new');
      var box = el('div', 'pw-newtab');
      box.appendChild(glyph('browser'));
      var wrap = el('div', 'pw-newsearch');
      var q = input('nt-q', '', null, { placeholder: T.newtab.search });
      q.setAttribute('aria-label', T.newtab.search);
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          go(q.value);
        }
      });
      wrap.appendChild(q);
      box.appendChild(wrap);
      var tiles = el('div', 'pw-tiles');
      tiles.setAttribute('role', 'group');
      tiles.setAttribute('aria-label', T.newtab.tiles);
      ['bank', 'shop', 'vault'].forEach(function (p) {
        var b = btn('pw-tilekey', 'nt-' + p, null, function () {
          navigate(p);
        });
        var t = el('span', 'pw-tile', T.letters[p]);
        t.setAttribute('data-tone', p === 'bank' ? 'secondary' : p === 'shop' ? 'warning' : 'primary');
        t.setAttribute('aria-hidden', 'true');
        b.appendChild(t);
        b.appendChild(el('span', null, T.titles[p].split(' | ').pop()));
        tiles.appendChild(b);
      });
      box.appendChild(tiles);
      P.scroll.appendChild(box);
      pageToast(P.box);
      return P.box;
    }
    function nonePage(url) {
      var P = pageBox('none');
      var box = el('div', 'pw-none');
      box.appendChild(glyph('warn'));
      box.appendChild(el('h1', null, T.none.title));
      var p = el('p');
      var parts = T.none.text.split('{url}');
      p.appendChild(document.createTextNode(parts[0]));
      var where = el('b');
      where.appendChild(bdi(url || cleanHost(tab.typed) || tab.typed));
      p.appendChild(where);
      p.appendChild(document.createTextNode(parts[1] || ''));
      box.appendChild(p);
      var keys = el('div', 'pw-keys');
      if (tab.back.length) keys.appendChild(textBtn(null, 'none-back', null, T.none.back, goBack));
      keys.appendChild(
        textBtn(null, 'none-new', null, T.none.home, function () {
          navigate('new');
        })
      );
      box.appendChild(keys);
      P.scroll.appendChild(box);
      pageToast(P.box);
      return P.box;
    }

    /* ---------- the vault page ---------- */

    function sectionName(sec) {
      if (sec === 'fav') return T.vault.fav;
      if (sec.indexOf('f:') === 0) return T.folders[sec.slice(2)];
      if (T.vault.tools[sec]) return T.vault.tools[sec];
      return T.cats[sec];
    }
    function sectionItems(sec) {
      var list = alive();
      if (sec === 'all') return list;
      if (sec === 'fav') return list.filter(favOf);
      if (sec.indexOf('f:') === 0)
        return list.filter(function (it) {
          return folderOf(it) === sec.slice(2);
        });
      if (CATS.indexOf(sec) !== -1)
        return list.filter(function (it) {
          return it.cat === sec;
        });
      if (sec === 'codes')
        return list.filter(function (it) {
          return !!it.totp;
        });
      if (sec === 'trash')
        return allItems().filter(function (it) {
          return S.trash.indexOf(it.id) !== -1;
        });
      return [];
    }
    function sections() {
      var folders = FOLDERS.concat(S.imported ? ['imported'] : []);
      return [
        { head: null, list: ['all', 'fav'].concat(CATS) },
        {
          head: T.vault.foldersTitle,
          list: folders.map(function (f) {
            return 'f:' + f;
          })
        },
        { head: T.vault.toolsTitle, list: ['codes', 'security', 'trash'] }
      ];
    }
    function secGlyph(sec) {
      if (sec === 'all') return glyph('grid');
      if (sec === 'fav') return glyph('star');
      if (CAT_GLYPH[sec]) return glyph(CAT_GLYPH[sec]);
      if (sec.indexOf('f:') === 0) return glyph('folder');
      return glyph({ codes: 'timer', security: 'shieldCheck', trash: 'bin' }[sec]);
    }
    function pickSection(sec) {
      S.vSec = sec;
      S.vItem = null;
      S.vQ = '';
      want('v-sec-' + sec);
      redraw();
    }
    function openPanel(id, from) {
      S.vItem = id;
      S.vFrom = from || 'v-row-' + id;
      S.shown = {};
      want('v-panel-close');
      redraw();
    }
    function closePanel() {
      var from = S.vFrom;
      S.vItem = null;
      want(from);
      redraw();
    }
    function openAdd(from) {
      S.vDialog = 'add';
      S.vDraft = draftOf(null);
      if (CATS.indexOf(S.vSec) !== -1) S.vDraft.cat = S.vSec;
      if (S.vSec.indexOf('f:') === 0 && S.vSec !== 'f:imported') S.vDraft.folder = S.vSec.slice(2);
      S.vErr = {};
      S.vShow = false;
      S.vFrom = from;
      want('v-d-name');
      redraw();
    }
    function closeDialog() {
      var from = S.vFrom;
      S.vDialog = null;
      S.importing = -1;
      S.exporting = false;
      S.vConfirm = null;
      want(from);
      redraw();
    }

    function vaultPage() {
      var P = pageBox('vault', false);
      if (S.locked) {
        var lk = el('div', 'pw-vlock');
        lk.setAttribute('data-scroll', 'pw-vlock');
        lk.appendChild(lockForm('v'));
        P.box.appendChild(lk);
        return P.box;
      }
      var v = el('div', 'pw-vault');
      var side = el('nav', 'pw-vside');
      side.setAttribute('aria-label', T.vault.section);
      side.setAttribute('data-scroll', 'pw-vside');
      var brand = el('div', 'pw-vbrand');
      var logo = el('span', 'pw-logo');
      logo.appendChild(glyph('shield'));
      brand.appendChild(logo);
      brand.appendChild(el('span', null, T.titles.vault));
      side.appendChild(brand);
      var options = [];
      sections().forEach(function (g) {
        if (g.head) side.appendChild(el('span', 'pw-vh', g.head));
        g.list.forEach(function (sec) {
          options.push(sec);
          var b = btn('pw-vnav', 'v-sec-' + sec, null, function () {
            pickSection(sec);
          });
          if (S.vSec === sec) b.setAttribute('aria-current', 'page');
          b.appendChild(secGlyph(sec));
          b.appendChild(el('span', null, sectionName(sec)));
          if (sec !== 'security') b.appendChild(el('small', null, ctx.num(sectionItems(sec).length)));
          side.appendChild(b);
        });
      });
      side.appendChild(
        textBtn(null, 'v-lock', 'lock', T.vault.lock, function () {
          lock();
          redraw();
        })
      );
      v.appendChild(side);

      var main = el('main', 'pw-vmain');
      main.setAttribute('data-scroll', 'pw-vmain-' + S.vSec);
      var top = el('div', 'pw-vtop');
      var secSel = select(
        'v-secsel',
        options.map(sectionName),
        options.indexOf(S.vSec),
        function (i) {
          S.vSec = options[i];
          S.vItem = null;
          S.vQ = '';
          want('v-secsel');
          redraw();
        },
        T.vault.section
      );
      secSel.classList.add('pw-vsel');
      top.appendChild(secSel);
      var h = el('h1', null, sectionName(S.vSec));
      var list = sectionItems(S.vSec);
      if (S.vSec !== 'security') h.appendChild(el('small', null, ctx.num(list.length)));
      top.appendChild(h);
      var tools = el('div', 'pw-vtools');
      tools.appendChild(
        textBtn(null, 'v-import', 'imports', T.vault.import, function () {
          S.vDialog = 'import';
          S.importing = -1;
          S.vFrom = 'v-import';
          want('v-imp-0');
          redraw();
        })
      );
      tools.appendChild(
        textBtn(null, 'v-export', 'exports', T.vault.export, function () {
          S.vDialog = 'export';
          S.exportOk = false;
          S.exportFmt = 0;
          S.vFrom = 'v-export';
          want('v-exp-fmt');
          redraw();
        })
      );
      tools.appendChild(
        primary(T.vault.add, 'v-add', function () {
          openAdd('v-add');
        })
      );
      top.appendChild(tools);
      main.appendChild(top);
      main.appendChild(sample(T.vault.sample));

      if (S.vSec === 'security') {
        var sb = el('div', 'pw-vsec');
        sb.appendChild(security('v'));
        main.appendChild(sb);
      } else if (S.vSec === 'codes') main.appendChild(codesView(list));
      else if (S.vSec === 'trash') main.appendChild(trashView(list));
      else main.appendChild(tableView(list));
      v.appendChild(main);
      P.box.appendChild(v);

      if (S.vItem) {
        var dim = el('div', 'pw-dim');
        if (entering('vdim', true)) dim.setAttribute('data-enter', 'true');
        dim.addEventListener('click', closePanel);
        P.box.appendChild(dim);
        P.box.appendChild(panel(find(S.vItem)));
      }
      if (S.vDialog) P.box.appendChild(dialog());
      if (S.clip && !S.xtPop && !(S.note && S.note.tab === S.active)) {
        P.box.appendChild(clipBar('pw-toast'));
      }
      pageToast(P.box);
      return P.box;
    }
    function tableView(list) {
      var box = el('div');
      var bar = el('div', 'pw-vbar');
      var search = el('label', 'pw-search');
      search.appendChild(ctx.icon('search'));
      var q = input('v-q', S.vQ, function (val_) {
        S.vQ = val_;
        redraw();
      });
      q.type = 'search';
      q.placeholder = T.vault.search;
      q.setAttribute('aria-label', T.vault.search);
      search.appendChild(q);
      if (S.vQ)
        search.appendChild(
          ib('v-clear-q', ctx.icon('close'), T.pop.clear, function () {
            S.vQ = '';
            want('v-q');
            redraw();
          })
        );
      bar.appendChild(search);
      box.appendChild(bar);
      var shown = list
        .filter(function (it) {
          return matches(it, S.vQ.trim());
        })
        .sort(byName);
      if (!shown.length) {
        box.appendChild(el('p', 'pw-empty', S.vQ.trim() ? fill(T.vault.noMatch, { q: S.vQ.trim() }) : T.vault.empty));
        return box;
      }
      var rows = el('div', 'pw-vrows');
      var head = el('div', 'pw-vhead');
      head.setAttribute('aria-hidden', 'true');
      T.vault.cols.forEach(function (c) {
        head.appendChild(el('span', null, c));
      });
      rows.appendChild(head);
      shown.forEach(function (it) {
        var b = btn('pw-vrow', 'v-row-' + it.id, null, function () {
          openPanel(it.id);
        });
        b.setAttribute('aria-haspopup', 'dialog');
        if (S.vItem === it.id) b.setAttribute('aria-current', 'true');
        if (entering('vrow-' + it.id, true) && prev.vlisted && !prev['vrow-' + it.id])
          b.setAttribute('data-enter', 'true');
        var c1 = el('span');
        c1.appendChild(tile(it));
        var w = el('span');
        w.appendChild(el('strong', null, nameOf(it)));
        var s = el('small');
        s.appendChild(bdi(sub(it)));
        w.appendChild(s);
        c1.appendChild(w);
        b.appendChild(c1);
        var c2 = el('span');
        c2.appendChild(glyph(CAT_GLYPH[it.cat]));
        c2.appendChild(el('span', null, T.cat1[it.cat]));
        b.appendChild(c2);
        b.appendChild(el('span', null, T.folders[folderOf(it)]));
        b.appendChild(el('span', null, ago(ageOf(it))));
        rows.appendChild(b);
      });
      now.vlisted = true;
      box.appendChild(rows);
      return box;
    }
    function codesView(list) {
      var box = el('div');
      box.appendChild(el('p', 'pw-hint', fill(T.vault.codesNote, { n: ctx.num(30) })));
      if (!list.length) {
        box.appendChild(el('p', 'pw-empty', T.vault.noCodes));
        return box;
      }
      var grid = el('div', 'pw-codes');
      list.sort(byName).forEach(function (it) {
        var card = el('div', 'pw-codecard');
        var top = el('div');
        top.appendChild(tile(it));
        var w = el('span');
        w.appendChild(el('strong', null, nameOf(it)));
        var s = el('small');
        s.appendChild(bdi(val(it, 'user')));
        w.appendChild(s);
        top.appendChild(w);
        card.appendChild(top);
        var code = totp(it);
        code.node.appendChild(copyKey('v-code-copy-' + it.id, T.fields.totp, code.now));
        card.appendChild(code.node);
        grid.appendChild(card);
      });
      box.appendChild(grid);
      return box;
    }
    function trashView(list) {
      var box = el('div');
      var bar = el('div', 'pw-row-end');
      bar.style.marginBlockStart = '12px';
      bar.appendChild(el('p', 'pw-hint', T.vault.trashNote));
      if (list.length)
        bar.appendChild(
          textBtn('pw-btn--danger', 'v-empty', 'bin', T.vault.emptyTrash, function () {
            S.vDialog = 'confirm';
            S.vConfirm = { kind: 'empty' };
            S.vFrom = 'v-empty';
            want('v-confirm-no');
            redraw();
          })
        );
      box.appendChild(bar);
      if (!list.length) {
        box.appendChild(el('p', 'pw-empty', T.vault.empty));
        return box;
      }
      var rows = el('div', 'pw-vrows');
      list.forEach(function (it) {
        var r = el('div', 'pw-trashrow');
        var c = el('span');
        c.appendChild(tile(it));
        var w = el('span');
        w.appendChild(el('strong', null, nameOf(it)));
        w.appendChild(el('small', null, T.cat1[it.cat]));
        c.appendChild(w);
        r.appendChild(c);
        var keys = el('div', 'pw-acts');
        keys.appendChild(
          textBtn(null, 'v-restore-' + it.id, ctx.icon('undo'), T.vault.restore, function () {
            S.trash = S.trash.filter(function (x) {
              return x !== it.id;
            });
            toast('restored', { id: it.id });
            want('v-sec-trash');
            redraw();
          })
        );
        keys.appendChild(
          textBtn('pw-btn--danger', 'v-forget-' + it.id, null, T.vault.forget, function () {
            S.vDialog = 'confirm';
            S.vConfirm = { kind: 'forget', id: it.id };
            S.vFrom = 'v-forget-' + it.id;
            want('v-confirm-no');
            redraw();
          })
        );
        r.appendChild(keys);
        rows.appendChild(r);
      });
      box.appendChild(rows);
      return box;
    }
    function panel(it) {
      var p = el('aside', 'pw-panel');
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-modal', 'true');
      p.setAttribute('aria-labelledby', 'pw-panel-title');
      if (entering('vpanel', true)) p.setAttribute('data-enter', 'true');
      var head = el('div', 'pw-panel-head');
      head.appendChild(
        ib(
          'v-fav',
          'star',
          T.vault.favKey,
          function () {
            S.edits[it.id] = Object.assign({}, S.edits[it.id], { fav: !favOf(it) });
            redraw();
          },
          { 'aria-pressed': String(favOf(it)) }
        )
      );
      head.appendChild(
        ib('v-edit', 'pencil', T.pop.edit, function () {
          S.vDialog = 'edit';
          S.vDraft = draftOf(it);
          S.vDraft.id = it.id;
          S.vErr = {};
          S.vShow = false;
          S.vFrom = 'v-edit';
          want('v-d-name');
          redraw();
        })
      );
      head.appendChild(
        ib('v-remove', 'bin', T.pop.remove, function () {
          removeItem(it.id, 'vault');
        })
      );
      head.appendChild(el('span'));
      head.appendChild(ib('v-panel-close', ctx.icon('close'), T.vault.close, closePanel));
      p.appendChild(head);
      var body = el('div', 'pw-panel-body');
      body.setAttribute('data-scroll', 'pw-vpanel');
      var dh = el('div', 'pw-dhead');
      dh.appendChild(tile(it, true));
      var t = el('div');
      var h = el('h3', null, nameOf(it));
      h.id = 'pw-panel-title';
      t.appendChild(h);
      t.appendChild(el('small', null, T.cat1[it.cat]));
      dh.appendChild(t);
      body.appendChild(dh);
      body.appendChild(details(it, 'vp'));
      body.appendChild(meta(it));
      var mv = el('div', 'pw-f');
      var ml = el('label', null, T.vault.move);
      ml.setAttribute('for', 'pw-v-move');
      mv.appendChild(ml);
      var folders = FOLDERS.concat(S.imported ? ['imported'] : []);
      var ms = select(
        'v-move',
        folders.map(function (f) {
          return T.folders[f];
        }),
        folders.indexOf(folderOf(it)),
        function (i) {
          S.edits[it.id] = Object.assign({}, S.edits[it.id], { folder: folders[i] });
          redraw();
        }
      );
      ms.id = 'pw-v-move';
      mv.appendChild(ms);
      body.appendChild(mv);
      p.appendChild(body);
      trap(p);
      return p;
    }
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.getClientRects().length;
        });
        if (!list.length) return;
        var a = box.getRootNode().activeElement;
        if (e.shiftKey && a === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && a === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    function dialog() {
      var veil = el('div', 'pw-veil');
      if (entering('veil', true)) veil.setAttribute('data-enter', 'true');
      var d = el('div', 'pw-dialog');
      d.setAttribute('role', S.vDialog === 'confirm' || S.vDialog === 'export' ? 'alertdialog' : 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'pw-dialog-title');
      if (entering('dialog-' + S.vDialog, true)) d.setAttribute('data-enter', 'true');
      var h = el('h2');
      h.id = 'pw-dialog-title';
      d.appendChild(h);
      var keys = el('div', 'pw-dialog-keys');
      function cancel(label) {
        return textBtn('pw-btn--ghost', 'v-d-cancel', null, label || T.dialog.cancel, closeDialog);
      }
      if (S.vDialog === 'add' || S.vDialog === 'edit') {
        var D = S.vDraft;
        var editing = S.vDialog === 'edit';
        var it = editing ? find(D.id) : null;
        h.textContent = editing ? fill(T.dialog.editTitle, { name: nameOf(it) }) : T.dialog.addTitle;
        if (!editing) {
          var cf = el('div', 'pw-f');
          var cl = el('label', null, T.fields.cat);
          cl.setAttribute('for', 'pw-v-d-cat');
          cf.appendChild(cl);
          var cs = select(
            'v-d-cat',
            CATS.map(function (c) {
              return T.cat1[c];
            }),
            CATS.indexOf(D.cat),
            function (i) {
              D.cat = CATS[i];
              S.vErr = {};
              redraw();
            }
          );
          cs.id = 'pw-v-d-cat';
          cf.appendChild(cs);
          d.appendChild(cf);
        }
        d.appendChild(
          draftFields(D, S.vErr, 'v-d', function () {
            redraw();
          })
        );
        var ff = el('div', 'pw-f');
        var fl = el('label', null, T.fields.folder);
        fl.setAttribute('for', 'pw-v-d-folder');
        ff.appendChild(fl);
        var folders = FOLDERS.concat(S.imported ? ['imported'] : []);
        var fs = select(
          'v-d-folder',
          folders.map(function (f) {
            return T.folders[f];
          }),
          Math.max(0, folders.indexOf(D.folder)),
          function (i) {
            D.folder = folders[i];
          }
        );
        fs.id = 'pw-v-d-folder';
        ff.appendChild(fs);
        d.appendChild(ff);
        keys.appendChild(cancel());
        keys.appendChild(
          primary(T.dialog.save, 'v-d-save', function () {
            var e = checkDraft(D);
            S.vErr = e;
            var first = Object.keys(e)[0];
            if (first) {
              want('v-d-' + first);
              redraw();
              return;
            }
            if (editing) {
              applyDraft(it, D);
              toast('edited', { id: it.id });
              S.vDialog = null;
              S.vShow = false;
              want('v-edit');
            } else {
              var id = 'n' + ++S.newN;
              var item = { id: id, cat: D.cat, name: D.name.trim(), folder: D.folder, age: 0, tone: 'primary' };
              FIELDS[D.cat].forEach(function (f) {
                var v = D[f];
                if (f === 'host') v = cleanHost(v);
                if (f === 'number' || f === 'exp') v = latinDigits(v).trim();
                item[f] = v;
              });
              S.added.push(item);
              S.vDialog = null;
              S.vShow = false;
              if (S.vSec !== 'all' && sectionItems(S.vSec).indexOf(item) === -1) S.vSec = 'all';
              toast('added', { id: id });
              want('v-row-' + id);
            }
            redraw();
          })
        );
      } else if (S.vDialog === 'import') {
        h.textContent = T.dialog.importTitle;
        var busy = S.importing >= 0;
        var rl = el('span', 'pw-label', T.dialog.importFrom);
        rl.id = 'pw-imp-label';
        d.appendChild(rl);
        var radios = el('div', 'pw-radios');
        radios.setAttribute('role', 'radiogroup');
        radios.setAttribute('aria-labelledby', 'pw-imp-label');
        T.dialog.sources.forEach(function (s, i) {
          var r = btn(
            'pw-radio',
            'v-imp-' + i,
            s,
            function () {
              S.importFrom = i;
              redraw();
            },
            { role: 'radio', 'aria-checked': String(S.importFrom === i) }
          );
          if (busy) r.disabled = true;
          radios.appendChild(r);
        });
        d.appendChild(radios);
        if (busy) {
          var bar = el('div', 'pw-progress');
          bar.setAttribute('role', 'progressbar');
          bar.setAttribute('aria-valuemin', '0');
          bar.setAttribute('aria-valuemax', '100');
          bar.setAttribute('aria-valuenow', String(S.importing));
          bar.setAttribute('aria-labelledby', 'pw-imp-state');
          var fillBar = el('span');
          fillBar.style.inlineSize = S.importing + '%';
          bar.appendChild(fillBar);
          d.appendChild(bar);
          var st = el('p', null, fill(T.dialog.importing, { n: ctx.num(S.importing / 100, { style: 'percent' }) }));
          st.id = 'pw-imp-state';
          d.appendChild(st);
        } else d.appendChild(el('p', null, T.dialog.importNote));
        keys.appendChild(cancel());
        var goI = primary(T.dialog.importGo, 'v-imp-go', function () {
          if (S.importing >= 0) return;
          S.importing = 0;
          want('v-d-cancel');
          redraw();
          step();
        });
        if (busy) goI.disabled = true;
        keys.appendChild(goI);
      } else if (S.vDialog === 'export') {
        h.textContent = T.dialog.exportTitle;
        var fx = el('div', 'pw-f');
        var xl = el('label', null, T.dialog.format);
        xl.setAttribute('for', 'pw-v-exp-fmt');
        fx.appendChild(xl);
        var xs = select('v-exp-fmt', T.dialog.formats, S.exportFmt, function (i) {
          S.exportFmt = i;
          redraw();
        });
        xs.id = 'pw-v-exp-fmt';
        fx.appendChild(xs);
        d.appendChild(fx);
        if (S.exportFmt === 0) {
          d.appendChild(sample(T.dialog.exportText));
          d.appendChild(
            check('v-exp-ok', S.exportOk, T.dialog.understand, function () {
              S.exportOk = !S.exportOk;
              redraw();
            })
          );
        }
        keys.appendChild(cancel());
        var goX = primary(S.exporting ? T.dialog.exporting : T.dialog.exportGo, 'v-exp-go', function () {
          if (S.exporting) return;
          S.exporting = true;
          redraw();
          var fmt = S.exportFmt;
          ctx.later(900, function (s) {
            if (s.vDialog !== 'export' || !s.exporting) return;
            s.exporting = false;
            s.vDialog = null;
            s.focus = 'v-export';
            toast('exported', { file: fmt === 0 ? 'hisn-export.csv' : 'hisn-export.json' });
          });
        });
        if (S.exporting || (S.exportFmt === 0 && !S.exportOk)) goX.disabled = true;
        keys.appendChild(goX);
      } else if (S.vDialog === 'confirm') {
        var C = S.vConfirm || {};
        var target = C.id ? find(C.id) : null;
        if (C.kind === 'forget' && target) {
          h.textContent = fill(T.dialog.forgetTitle, { name: nameOf(target) });
          d.appendChild(el('p', null, T.dialog.forgetText));
        } else {
          h.textContent = T.dialog.emptyTitle;
          d.appendChild(el('p', null, fill(T.dialog.emptyText, { n: ctx.num(S.trash.length) })));
        }
        keys.appendChild(textBtn('pw-btn--ghost', 'v-confirm-no', null, T.dialog.cancel, closeDialog));
        keys.appendChild(
          textBtn('pw-btn--solid-danger', 'v-confirm-yes', null, T.dialog.confirm, function () {
            if (C.kind === 'forget' && target) {
              S.gone.push(C.id);
              S.trash = S.trash.filter(function (x) {
                return x !== C.id;
              });
              toast('forgot', { id: C.id });
            } else {
              S.gone = S.gone.concat(S.trash);
              S.trash = [];
              toast('emptied');
            }
            S.vDialog = null;
            S.vConfirm = null;
            want('v-sec-trash');
            redraw();
          })
        );
      }
      d.appendChild(keys);
      trap(d);
      veil.appendChild(d);
      return veil;
    }
    // The import's progress: a step every 160 ms until it is done.
    function step() {
      ctx.later(160, function (s) {
        if (s.vDialog !== 'import' || s.importing < 0) return;
        s.importing = Math.min(100, s.importing + 9 + ((s.importing * 7) % 11));
        if (s.importing < 100) {
          step();
          return;
        }
        IMPORTED.forEach(function (d, i) {
          s.added.push({
            id: 'n' + ++s.newN,
            cat: 'login',
            imp: i,
            host: d.host,
            user: d.user,
            pass: d.pass,
            folder: 'imported',
            age: 0,
            tone: d.tone
          });
        });
        s.imported = true;
        s.importing = -1;
        s.vDialog = null;
        s.vSec = 'f:imported';
        s.focus = 'v-sec-f:imported';
        toast('imported', { count: IMPORTED.length });
      });
    }

    /* ---------- the menu bar's menus ---------- */

    var M = T.menus;
    var canFillMenu = S.installed && at === 'bank' && !S.bank.signed;
    var menus = [
      {
        label: M.file[0],
        items: [
          {
            label: M.file[1],
            keys: '⌘T',
            run: function () {
              newTab('new');
            }
          },
          { label: M.file[2], keys: '⇧⌘T', disabled: !S.closedTabs.length, run: reopen },
          {
            label: M.file[3],
            keys: '⌘W',
            run: function () {
              closeTab(S.active);
            }
          },
          '-',
          {
            label: M.file[4],
            keys: '⌘L',
            run: function () {
              want('dv-url');
              redraw();
            }
          },
          {
            label: M.file[5],
            disabled: !S.installed,
            run: function () {
              openVault(false);
            }
          }
        ]
      },
      {
        label: M.edit[0],
        items: [
          {
            label: M.edit[1],
            keys: '⇧⌘L',
            disabled: !canFillMenu,
            run: function () {
              var first = siteLogins(BANK)[0];
              if (S.locked || !first) openPop();
              else fillBank(first);
            }
          },
          {
            label: M.edit[2],
            disabled: !S.installed,
            run: function () {
              if (at === 'shop' && !S.shop.done && !S.locked && pageParts) {
                S.suggest = true;
                want('shop-pass');
                redraw();
              } else openPop('gen');
            }
          },
          '-',
          {
            label: M.edit[3],
            disabled: S.locked || !S.installed,
            run: function () {
              lock();
              redraw();
            }
          }
        ]
      },
      {
        label: M.view[0],
        items: [
          { label: M.view[1], keys: '⌘R', run: reload },
          '-',
          {
            label: M.view[2],
            checked: S.installed && ext.isPinned(),
            disabled: !S.installed,
            run: function () {
              S.xtPin = !ext.isPinned();
              S.xtPop = false;
              redraw();
            }
          },
          {
            label: M.view[3],
            checked: !!S.inlineOn,
            disabled: !pageParts,
            run: function () {
              S.inlineOn = !S.inlineOn;
              S.inline = false;
              S.suggest = false;
              redraw();
            }
          }
        ]
      },
      {
        label: M.history[0],
        items: [
          { label: M.history[1], keys: '⌘[', disabled: !tab.back.length, run: goBack },
          { label: M.history[2], keys: '⌘]', disabled: !tab.fwd.length, run: goForward },
          '-',
          { label: M.history[3], disabled: true }
        ].concat(
          S.visited.slice(0, 5).map(function (p) {
            return {
              label: T.titles[p === 'bank' && S.bank.signed ? 'bankIn' : p === 'shop' && S.shop.done ? 'shopIn' : p],
              run: function () {
                navigate(p);
              }
            };
          })
        )
      }
    ];

    /* ---------- the whole ---------- */

    var page =
      at === 'bank'
        ? bankPage()
        : at === 'shop'
          ? shopPage()
          : at === 'vault'
            ? S.installed
              ? vaultPage()
              : nonePage(ADDR.vault)
            : at === 'none'
              ? nonePage()
              : at === 'bye'
                ? byePage()
                : newPage();
    var win = ext.browser({
      label: T.browser,
      tabs: S.tabs.map(function (t) {
        var key = t.at === 'none' ? 'none' : t.at;
        return {
          id: t.id,
          title: titleOf(t),
          letter: T.letters[key],
          tone: key === 'bank' ? 'secondary' : key === 'shop' || key === 'new' || key === 'none' ? 'neutral' : null
        };
      }),
      active: S.active,
      onTab: switchTab,
      onClose: closeTab,
      onNew: function () {
        newTab('new');
      },
      url: urlOf(tab),
      onGo: go,
      secure: at === 'bank' || at === 'shop' || at === 'bye',
      onBack: goBack,
      onForward: goForward,
      onReload: reload,
      canBack: tab.back.length > 0,
      canForward: tab.fwd.length > 0,
      me: T.me,
      page: page,
      k: 'pw-dvpage',
      action: actionOpts(),
      popup: popup,
      side: sideContent,
      sideTitle: T.app
    });
    win.classList.add('pw-win');
    var shown = winState === 'open' || winState === 'full';
    if (shown && prev.win !== 'open' && prev.win !== 'full' && ctx.live) win.setAttribute('data-enter', 'true');
    // The key says it is locked; a new count springs in.
    var actKey = win.querySelector('[data-k="xt-action"]');
    if (actKey) {
      if (S.locked) actKey.setAttribute('data-locked', 'true');
      var badgeHost = hostOfTab(tab);
      var badgeN = badgeHost ? siteLogins(badgeHost).length : 0;
      var badge = actKey.querySelector('.xt-badge');
      if (
        badge &&
        badgeN &&
        entering('badge-' + badgeHost + '-' + badgeN, true) &&
        prev['badge-' + badgeHost + '-' + (badgeN - 1)]
      )
        badge.setAttribute('data-enter', 'true');
    }

    desk = ext.frame({
      app: T.browser,
      menus: menus,
      window: win,
      dock: [
        'files',
        { glyph: 'browser', label: T.browser, open: true, tone: 'info' },
        'mail',
        'messages',
        'calendar',
        'notes',
        'settings',
        'trash'
      ]
    });

    /* ---------- the keyboard and the pointer ---------- */

    function focusK(name) {
      Promise.resolve().then(function () {
        var n = desk.isConnected ? desk.querySelector('[data-k="' + name + '"]') : null;
        if (!n) {
          var root = ctx.layer.getRootNode && ctx.layer.getRootNode();
          n = root && root.querySelector ? root.querySelector('[data-k="' + name + '"]') : null;
        }
        if (n) n.focus({ preventScroll: true });
      });
    }
    // Esc closes what is on top: a vault dialog, the item's panel, the popup, the extensions menu, a field's menu.
    function closeTop() {
      if (S.vDialog) {
        closeDialog();
        return true;
      }
      if (S.vItem) {
        closePanel();
        return true;
      }
      if (S.xtPop) {
        closePop();
        return true;
      }
      if (S.xtMenu) {
        S.xtMenu = false;
        want('dv-puzzle');
        redraw();
        return true;
      }
      if (S.inline || S.suggest) {
        var fieldK = S.inline ? 'bank-user' : 'shop-pass';
        S.inline = false;
        S.suggest = false;
        want(fieldK);
        redraw();
        return true;
      }
      return false;
    }
    desk.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) {
        // The kit closed its menu: the focus goes back to the menu's name in the new drawing.
        if (e.key === 'Escape' && e.target.closest && e.target.closest('.dv-menubar')) {
          var was = /^dv-(?:item|menu)-(\d+)/.exec(e.target.getAttribute('data-k') || '');
          if (was) focusK('dv-menu-' + was[1]);
        }
        return;
      }
      if (e.key === 'Escape' && closeTop()) e.preventDefault();
    });
    // A click outside an open popup or menu closes it (and still does what it does).
    var pending = false;
    desk.addEventListener(
      'click',
      function (e) {
        var t = e.target;
        var inside = function (sel) {
          return t.closest && t.closest(sel);
        };
        var closed = false;
        // The popup and the extensions menu close themselves (the kit).
        if (S.inline && !inside('.pw-inline, [data-k="bank-user"], [data-k="bank-hisn"]')) {
          S.inline = false;
          closed = true;
        }
        if (S.suggest && !inside('.pw-inline, [data-k="shop-pass"]')) {
          S.suggest = false;
          closed = true;
        }
        if (closed) pending = true;
      },
      true
    );
    desk.addEventListener('click', function () {
      if (pending) {
        pending = false;
        redraw();
      }
    });
    // A redraw puts a new menu name under a pointer that stays still: only a pointer that moves opens it.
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
        if (still && e.target.classList && e.target.classList.contains('dv-menubar-key')) e.stopPropagation();
      },
      true
    );

    // The element an action asked for takes the focus once this drawing is on screen.
    if (S.focus && ctx.live) {
      var wantK = S.focus;
      Promise.resolve().then(function () {
        if (!desk.isConnected || S.focus !== wantK) return;
        S.focus = null;
        var n = desk.querySelector('[data-k="' + wantK + '"]');
        if (n && n.getClientRects().length) n.focus({ preventScroll: true });
      });
    }
    if (ctx.live) {
      justDrew = true;
      Promise.resolve().then(function () {
        justDrew = false;
      });
    }
    return desk;
  }

  H.scenes.passwords = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
