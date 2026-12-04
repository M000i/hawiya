/*
 * Preview scene: a price tracker for online shops, «رَصْد» (add-ons batch 8, part A: the sixth browser extension
 * example). Browser: window.Hawiya.scenes.pricewatch. Built only with the extension kit (scenes/ext-kit.js, ctx.ext):
 * every part of the extension follows the identity's extension look (ext-shell) and extension pages (ext-pages).
 *
 * The whole life of an extension, in a browser on a Mac desktop:
 *   - the extensions store's page of «رَصْد» → «إضافة إلى المتصفح» → why each permission is needed (explain) → the
 *     browser's install dialog; the first state is this page, nothing over it;
 *   - the welcome page (steps: pin the key, the sites it reads, a first try; or one card; or none);
 *   - a shop's product page: beside the price, the extension's part (a floating bar, a card at the window's corner or
 *     a chip in the text) with the lowest price of the month and «تتبّع السعر»; a right click on the product's picture
 *     (or Shift+F10) opens the browser's menu with «تتبّع هذا المنتج» (one item, or a submenu);
 *   - the popup: the tracked products, the price drops (the badge counts the ones not seen yet), the alerts; the switch
 *     «on this site»; a tracked product's price drops a little later, with a notice on the page;
 *   - the settings: the options page or the side panel (or both): the products, the alerts, the sites, the version;
 *   - the address bar: type «رصد» and a space, then a product's name: the extension's suggestions (when on);
 *   - the new tab page (minimal or a dashboard, saying it is the extension's, with a key back to the usual page);
 *   - an update to 1.1: a page of news, or a dot on the key and the news in the popup, or a short notice;
 *   - the extensions menu: pin, options, remove (asked first) → the goodbye page (a short survey, or a thank-you).
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      name: 'رَصْد',
      letter: 'ر',
      keyword: 'رصد',
      browser: 'المتصفح',
      me: 'س',
      menus: ['ملف', 'السجل', 'مساعدة'],
      file: ['تبويب جديد', 'إغلاق التبويب'],
      history: ['رجوع', 'تقدّم'],
      help: 'متجر الإضافات',
      store: {
        site: 'متجر الإضافات',
        url: 'addons.example/rasd',
        tag: 'تسوّق',
        lead: 'تابع أسعار المنتجات في المتاجر، ونبّهك حين تنخفض.',
        rating: '{r} من {max} · {n} ألف مستخدم',
        add: 'إضافة إلى المتصفح',
        added: 'مثبّتة في متصفحك',
        open: 'افتح صفحة الترحيب',
        about: 'عن الإضافة',
        body: 'يقرأ رَصْد سعر المنتج حين تفتح صفحته في متجر، ويحفظ سجلّه على جهازك. تختار ما تتابعه، ويخبرك حين ينخفض السعر.',
        perms: 'ما تحتاجه',
        reviews: 'آراء المستخدمين',
        review: ['«وفّر عليّ متابعة الأسعار كل يوم.» — نورة', '«تنبيه واحد حين ينخفض السعر، لا أكثر.» — خالد']
      },
      perms: [
        ['قراءة الأسعار في مواقع المتاجر', 'لنعرف سعر المنتج الذي تفتحه، ولا نقرأ شيئًا غيره.'],
        ['عرض الإشعارات', 'لنخبرك حين ينخفض سعر منتج تتابعه.'],
        ['التخزين', 'لنحفظ قائمة منتجاتك على جهازك وحده.']
      ],
      welcome: {
        title: 'أهلًا بك في رَصْد',
        lead: 'ثلاث خطوات قصيرة وتبدأ.',
        steps: [
          ['ثبّت المفتاح في الشريط', 'ليبقى رَصْد على بُعد ضغطة، ويظهر عليه عدد الانخفاضات.', 'ثبّت الآن'],
          ['المواقع التي يقرؤها', 'يعمل رَصْد في المتاجر فقط، ويمكنك إيقافه في أي موقع.', 'راجع المواقع'],
          ['جرّبه على منتج', 'افتح صفحة منتج واضغط «تتبّع السعر».', 'افتح منتجًا']
        ],
        url: 'extension://rasd/welcome'
      },
      shops: [
        ['متجر النخلة', 'nakhla.example'],
        ['سوق الواحة', 'waha.example']
      ],
      products: [
        ['سماعات لاسلكية', 'عزل للضوضاء، وبطارية تكفي أيامًا من الاستماع.'],
        ['ساعة ذكية', 'شاشة واضحة في الشمس، وتقيس نبضك ونومك.'],
        ['غلاية كهربائية', 'سعة لتر ونصف، وتنطفئ وحدها حين يغلي الماء.']
      ],
      shop: {
        nav: ['الأقسام', 'العروض', 'السلة'],
        cart: 'أضف إلى السلة',
        inCart: 'في السلة',
        stock: 'متوفر · التوصيل خلال يومين',
        more: 'منتجات أخرى',
        was: 'كان',
        picture: 'صورة {name}'
      },
      inpage: {
        low: 'أقل سعر خلال {n} يومًا: {price}',
        track: 'تتبّع السعر',
        tracked: 'تتابعه الآن',
        history: 'السعر في آخر {n} أسابيع',
        untrack: 'أوقف التتبّع'
      },
      image: ['افتح الصورة في تبويب جديد', 'احفظ الصورة باسم…', 'انسخ الصورة'],
      ctxItems: ['تتبّع هذا المنتج', 'قارن السعر في متاجر أخرى', 'نبّهني عند سعر أريده'],
      views: ['المتابَعة', 'الانخفاضات', 'التنبيهات'],
      viewSum: ['العدد: {n}', 'جديدة: {n}', ''],
      empty: ['لا منتجات بعد', 'افتح صفحة منتج في متجر واضغط «تتبّع السعر».'],
      noDrops: 'لا انخفاضات بعد. سنخبرك حين ينخفض سعر منتج تتابعه.',
      trackHere: 'تتبّع هذا المنتج',
      open: 'افتح',
      remove: 'أزل',
      down: 'انخفض {n}',
      badge: 'انخفاضات جديدة: {n}',
      total: 'المتابَعة: {n}',
      all: 'كل المنتجات',
      alerts: [
        ['نبّهني عند أي انخفاض', 'إشعار واحد لكل منتج'],
        ['فقط تحت السعر الذي أريده', 'تختاره لكل منتج'],
        ['ملخص أسبوعي', 'كل يوم أحد صباحًا']
      ],
      options: {
        url: 'extension://rasd/options',
        lead: 'ما تتابعه، ومتى ننبّهك، وأين نعمل.',
        tracked: 'المنتجات المتابَعة',
        alerts: 'التنبيهات',
        sites: 'المواقع',
        about: 'عن رَصْد',
        version: 'الإصدار {v}',
        check: 'تحقّق من التحديثات',
        latest: 'لديك أحدث إصدار.'
      },
      side: 'رَصْد',
      news: {
        version: '1.1',
        notes: [
          'رسم لسعر المنتج في الأشهر الثلاثة الأخيرة',
          'تنبيه حين يصل السعر إلى رقم تختاره',
          'يعمل في متاجر أكثر'
        ],
        url: 'extension://rasd/news'
      },
      omni: { search: 'ابحث في رَصْد عن «{q}»' },
      newtab: {
        greeting: 'صباح الخير',
        prices: 'أسعارك اليوم',
        drops: 'آخر الانخفاضات',
        shops: 'متاجرك',
        none: 'لا شيء بعد.',
        title: 'تبويب جديد'
      },
      bye: {
        url: 'rasd.example/bye',
        reasons: ['لم أعد أحتاجها', 'تنبيهات كثيرة', 'لم تعمل في متجري', 'سبب آخر']
      },
      search: { title: 'نتائج «{q}»', none: 'لا نتائج لـ«{q}».', url: 'search.example/?q=' },
      oops: ['تعذّر الوصول إلى هذا الموقع', 'تحقّق من العنوان: {url}'],
      toasts: {
        tracked: 'يتابع رَصْد سعر «{name}» الآن.',
        drop: 'انخفض سعر «{name}» إلى {price}.',
        view: 'اعرض',
        added: 'أُضيف رَصْد. تجده في قائمة الإضافات.',
        removed: 'أُزيل رَصْد من المتصفح.',
        done: 'حُدّث رَصْد إلى الإصدار 1.1.',
        close: 'أغلق التنبيه'
      },
      siteOff: 'رَصْد متوقف في هذا الموقع.'
    },
    en: {
      name: 'Rasd',
      letter: 'R',
      keyword: 'rasd',
      browser: 'Browser',
      me: 'S',
      menus: ['File', 'History', 'Help'],
      file: ['New tab', 'Close tab'],
      history: ['Back', 'Forward'],
      help: 'Extensions store',
      store: {
        site: 'Extensions store',
        url: 'addons.example/rasd',
        tag: 'Shopping',
        lead: 'Follows product prices in online shops and tells you when they drop.',
        rating: '{r} out of {max} · {n}K users',
        add: 'Add to browser',
        added: 'Installed in your browser',
        open: 'Open the welcome page',
        about: 'About this extension',
        body: 'Rasd reads a product’s price when you open its page in a shop and keeps its history on your device. You choose what to follow; it tells you when the price drops.',
        perms: 'What it needs',
        reviews: 'Reviews',
        review: [
          '“It saves me checking prices every day.” — Noura',
          '“One alert when the price drops, nothing more.” — Khalid'
        ]
      },
      perms: [
        ['Read prices on shop sites', 'To know the price of the product you open, and nothing else.'],
        ['Show notifications', 'To tell you when a product you follow gets cheaper.'],
        ['Storage', 'To keep your list of products on your device only.']
      ],
      welcome: {
        title: 'Welcome to Rasd',
        lead: 'Three short steps and you are ready.',
        steps: [
          [
            'Pin the key to the toolbar',
            'Rasd stays one click away, with the number of price drops on it.',
            'Pin it now'
          ],
          ['The sites it reads', 'Rasd works on shops only, and you can turn it off on any site.', 'Review the sites'],
          ['Try it on a product', 'Open a product page and press “Track price”.', 'Open a product']
        ],
        url: 'extension://rasd/welcome'
      },
      shops: [
        ['Nakhla Store', 'nakhla.example'],
        ['Waha Market', 'waha.example']
      ],
      products: [
        ['Wireless headphones', 'Noise cancelling, with a battery that lasts for days of listening.'],
        ['Smart watch', 'A screen you can read in the sun; tracks your pulse and sleep.'],
        ['Electric kettle', 'Holds a litre and a half and turns itself off when the water boils.']
      ],
      shop: {
        nav: ['Departments', 'Deals', 'Cart'],
        cart: 'Add to cart',
        inCart: 'In your cart',
        stock: 'In stock · Delivery in two days',
        more: 'More products',
        was: 'Was',
        picture: 'Picture of {name}'
      },
      inpage: {
        low: 'Lowest price in {n} days: {price}',
        track: 'Track price',
        tracked: 'Tracking',
        history: 'Price over the last {n} weeks',
        untrack: 'Stop tracking'
      },
      image: ['Open image in new tab', 'Save image as…', 'Copy image'],
      ctxItems: ['Track this product', 'Compare prices in other shops', 'Alert me at a price I choose'],
      views: ['Tracking', 'Price drops', 'Alerts'],
      viewSum: ['Count: {n}', 'New: {n}', ''],
      empty: ['No products yet', 'Open a product page in a shop and press “Track price”.'],
      noDrops: 'No price drops yet. We will tell you when a product you follow gets cheaper.',
      trackHere: 'Track this product',
      open: 'Open',
      remove: 'Remove',
      down: '{n} less',
      badge: 'new price drops: {n}',
      total: 'Tracked: {n}',
      all: 'All products',
      alerts: [
        ['Alert me on any drop', 'One notification per product'],
        ['Only below the price I want', 'You choose it for each product'],
        ['Weekly summary', 'Every Sunday morning']
      ],
      options: {
        url: 'extension://rasd/options',
        lead: 'What you follow, when we alert you, and where we work.',
        tracked: 'Tracked products',
        alerts: 'Alerts',
        sites: 'Sites',
        about: 'About Rasd',
        version: 'Version {v}',
        check: 'Check for updates',
        latest: 'You have the latest version.'
      },
      side: 'Rasd',
      news: {
        version: '1.1',
        notes: [
          'A chart of the price over the last three months',
          'An alert when the price reaches a number you choose',
          'Works in more shops'
        ],
        url: 'extension://rasd/news'
      },
      omni: { search: 'Search Rasd for “{q}”' },
      newtab: {
        greeting: 'Good morning',
        prices: 'Your prices today',
        drops: 'Latest drops',
        shops: 'Your shops',
        none: 'Nothing yet.',
        title: 'New tab'
      },
      bye: {
        url: 'rasd.example/bye',
        reasons: ['I no longer need it', 'Too many alerts', 'It did not work in my shop', 'Another reason']
      },
      search: { title: 'Results for “{q}”', none: 'No results for “{q}”.', url: 'search.example/?q=' },
      oops: ['This site can’t be reached', 'Check the address: {url}'],
      toasts: {
        tracked: 'Rasd is tracking the price of “{name}” now.',
        drop: 'The price of “{name}” dropped to {price}.',
        view: 'View',
        added: 'Rasd was added. Find it in the extensions menu.',
        removed: 'Rasd was removed from the browser.',
        done: 'Rasd was updated to version 1.1.',
        close: 'Close the notice'
      },
      siteOff: 'Rasd is off on this site.'
    }
  };

  // The products: their shop, price, the price over the last six weeks, and the picture's icon.
  var PRODUCTS = [
    { shop: 0, slug: 'headphones', price: 349, was: 399, history: [399, 379, 379, 329, 299, 349], icon: 'play' },
    { shop: 0, slug: 'watch', price: 899, was: 999, history: [999, 949, 949, 899, 869, 899], icon: 'clock' },
    { shop: 1, slug: 'kettle', price: 189, was: 219, history: [219, 219, 199, 189, 179, 189], icon: 'home' }
  ];
  // The price a tracked product drops to, a little after it is tracked.
  var DROP = 0.9;
  var DROP_MS = 2500;
  var TOAST_MS = 6000;

  var CSS = [
    '.rs-view { position: relative; min-block-size: 100%; }',
    '.rs-web { min-block-size: 100%; font-size: var(--sc-body); line-height: var(--line-height); color: var(--color-on-surface); background: var(--color-background); }',
    '.rs-web:focus { outline: none; }',
    '.rs-web .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    // The store's page and a shop's bar.
    '.rs-bar { position: sticky; z-index: 3; inset-block-start: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); padding-block: var(--space-2); padding-inline: var(--space-5); background: color-mix(in srgb, var(--color-background) 92%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.rs-brand { display: flex; align-items: center; gap: var(--space-2); margin-inline-end: auto; font-family: var(--font-heading); font-size: var(--sc-body); font-weight: 700; }',
    '.rs-brand > span:first-child { display: grid; place-items: center; inline-size: 1.8em; block-size: 1.8em; border-radius: var(--radius-md); color: var(--color-on-primary); background: var(--color-primary); }',
    '.rs-brand[data-tone="secondary"] > span:first-child { color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.rs-brand[data-tone="neutral"] > span:first-child { color: var(--color-background); background: var(--color-on-surface); }',
    '.rs-nav { display: flex; flex-wrap: wrap; gap: var(--space-3); color: var(--color-muted-text); }',
    '.rs-main { display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-inline-size: 60rem; margin-inline: auto; padding: var(--space-5); }',
    '.rs-hero { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.rs-hero .xt-tile { inline-size: 4rem !important; block-size: 4rem !important; }',
    '.rs-hero-text { display: grid; gap: var(--space-1); flex: 1 1 14rem; min-inline-size: 0; }',
    '.rs-hero h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; }',
    '.rs-hero p { margin: 0; }',
    '.rs-tag { justify-self: start; padding-inline: var(--space-2); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.rs-muted { color: var(--color-muted-text); }',
    '.rs-hero-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.rs-installed { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-success); font-weight: 700; }',
    '.rs-cols { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: var(--space-4); }',
    '.rs-box { display: grid; align-content: start; gap: var(--space-2); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.rs-box h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.rs-box p, .rs-box ul { margin: 0; }',
    '.rs-box ul { display: grid; gap: var(--space-2); padding-inline-start: 1.2em; }',
    '.rs-box blockquote { margin: 0; padding-inline-start: var(--space-3); border-inline-start: 3px solid var(--color-border); color: var(--color-muted-text); }',
    // A product page.
    '.rs-product { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: var(--space-5); align-items: start; }',
    '.rs-img { position: relative; display: grid; place-items: center; aspect-ratio: 1; border-radius: var(--radius-lg); color: var(--color-on-primary); background: radial-gradient(70% 70% at 30% 25%, color-mix(in srgb, var(--color-primary) 55%, var(--color-background)), var(--color-primary)); cursor: context-menu; }',
    '.rs-img[data-tone="1"] { background: radial-gradient(70% 70% at 30% 25%, color-mix(in srgb, var(--color-secondary) 55%, var(--color-background)), var(--color-secondary)); color: var(--color-on-secondary); }',
    '.rs-img[data-tone="2"] { background: radial-gradient(70% 70% at 30% 25%, color-mix(in srgb, var(--color-on-surface) 30%, var(--color-background)), color-mix(in srgb, var(--color-on-surface) 70%, var(--color-background))); color: var(--color-background); }',
    '.rs-img .hw-icon { inline-size: 38%; block-size: 38%; }',
    '.rs-img:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 3px; }',
    '.rs-info { display: grid; align-content: start; justify-items: start; gap: var(--space-3); min-inline-size: 0; }',
    '.rs-info h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; overflow-wrap: anywhere; }',
    '.rs-info p { margin: 0; }',
    '.rs-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); font-family: var(--font-numerals); font-size: var(--sc-h2); font-weight: 700; }',
    // A floating bar under the price keeps a line of room, so it covers nothing.
    '.rs-pricebox[data-inpage="float"] { padding-block-end: 2.9rem; }',
    '.rs-was { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 400; text-decoration: line-through; }',
    '.rs-cart { min-block-size: 40px; padding-inline: var(--space-5); color: var(--color-background); background: var(--color-on-surface); border: 0; border-radius: var(--radius-md); font: inherit; font-weight: 700; cursor: pointer; }',
    '.rs-cart[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-surface); box-shadow: inset 0 0 0 1px var(--color-border); }',
    '.rs-more { display: grid; gap: var(--space-2); }',
    '.rs-more h2 { margin: 0; font-size: var(--sc-h3); font-family: var(--font-heading); }',
    '.rs-more-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: var(--space-3); }',
    '.rs-mini { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); color: inherit; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); text-align: start; font: inherit; cursor: pointer; }',
    '.rs-mini:hover { background: var(--color-surface); }',
    '.rs-mini .rs-img { inline-size: 3rem; flex: none; cursor: pointer; }',
    '.rs-mini > span:last-child { display: grid; min-inline-size: 0; }',
    // The price history in the card: six bars, the last one now.
    '.rs-hist { display: grid; gap: var(--space-1); }',
    '.rs-bars { display: flex; align-items: flex-end; gap: 4px; block-size: 3rem; }',
    '.rs-bars > span { flex: 1; min-block-size: 4px; border-radius: 3px 3px 0 0; background: color-mix(in srgb, var(--color-primary) 35%, var(--color-background)); }',
    '.rs-bars > span:last-child { background: var(--color-primary); }',
    // The popup's rows.
    '.rs-list { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.rs-list > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.rs-list > li:last-child { border-block-end: 0; }',
    '.rs-list .rs-img { inline-size: 2.2rem; flex: none; border-radius: var(--radius-md); cursor: default; }',
    '.rs-row-text { display: grid; flex: 1 1 8rem; min-inline-size: 0; }',
    '.rs-row-text > span { font-weight: 700; overflow-wrap: anywhere; }',
    '.rs-row-text small { color: var(--color-muted-text); }',
    '.rs-row-price { display: grid; justify-items: end; font-family: var(--font-numerals); font-weight: 700; }',
    '.rs-down { color: var(--color-success); font-size: var(--sc-small); }',
    '.rs-row-keys { display: flex; gap: var(--space-1); }',
    '.rs-small { padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); font: inherit; cursor: pointer; }',
    '.rs-small:hover { background: var(--color-surface); }',
    '.rs-empty { display: grid; gap: var(--space-2); justify-items: center; padding-block: var(--space-4); text-align: center; color: var(--color-muted-text); }',
    '.rs-empty strong { color: var(--color-on-surface); }',
    '.rs-stack { display: grid; gap: var(--space-3); }',
    '.rs-stack > .xt-btn { justify-self: start; }',
    '.rs-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); inline-size: 100%; }',
    // The notice on the page (a price dropped, the extension tracks a product).
    '.rs-toast { position: absolute; z-index: 42; inset-block-end: 14px; inset-inline-start: 14px; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: min(26rem, calc(100% - 28px)); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: rs-pop 0.16s ease-out; }',
    '.rs-toast .xt-tile { color: inherit; }',
    '.rs-toast > span:nth-child(2) { flex: 1 1 10rem; }',
    '.rs-toast button { padding: 0; color: inherit; background: transparent; border: 0; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    '@keyframes rs-pop { from { opacity: 0; transform: translateY(6px); } }',
    // A site the extension is off on, the search results, the «cannot reach» page.
    '.rs-off { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.rs-results { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.rs-results button { display: grid; gap: 2px; padding: 0; color: inherit; background: none; border: 0; text-align: start; font: inherit; cursor: pointer; }',
    '.rs-results button > span { color: var(--color-accent-text); font-size: var(--sc-h3); }',
    '.rs-results button:hover > span { text-decoration: underline; text-underline-offset: 3px; }',
    '.rs-main h1.rs-title { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '@media (prefers-reduced-motion: reduce) { .rs-toast { animation: none; } }',
    '@container scene (max-width: 52rem) { .rs-cols, .rs-product { grid-template-columns: minmax(0, 1fr); } .rs-product .rs-img { max-inline-size: 18rem; } }',
    '@container scene (max-width: 44rem) { .rs-main { padding: var(--space-3); gap: var(--space-4); } .rs-bar { padding-inline: var(--space-3); } .rs-hero { padding: var(--space-4); } .rs-nav { display: none; } }'
  ].join('\n');

  function start() {
    return {
      tabs: [{ id: 1, h: ['store'], at: 0 }],
      active: 1,
      next: 2,
      installed: false,
      tracked: [],
      prices: PRODUCTS.map(function (p) {
        return p.price;
      }),
      dropped: [],
      unseen: 0,
      cart: [],
      alerts: [true, false, false],
      version: '1.0',
      checked: false,
      toast: null,
      ntOff: false
    };
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var ext = ctx.ext;

    function fill(s, values) {
      return String(s).replace(/\{([a-z]+)\}/g, function (all, k) {
        return values[k] != null ? values[k] : '';
      });
    }
    function key(cls, text, k) {
      var b = el('button', cls || null, text);
      b.type = 'button';
      if (k) b.setAttribute('data-k', k);
      return b;
    }
    function glyph(meaning) {
      var n = (ctx.glyph && ctx.glyph(meaning)) || ctx.icon(meaning);
      n.setAttribute('aria-hidden', 'true');
      return n;
    }

    /* ------------------------------------------------------------ pages and tabs */

    // A page is a key: store, welcome, options, news, bye, newtab, product:N, search:<words>, error:<address>.
    function kind(p) {
      return String(p).split(':')[0];
    }
    function arg(p) {
      var i = String(p).indexOf(':');
      return i === -1 ? '' : String(p).slice(i + 1);
    }
    function tabOf(id) {
      return S.tabs.filter(function (t) {
        return t.id === id;
      })[0];
    }
    if (!S.tabs.length) {
      S.tabs = [{ id: S.next, h: ['newtab'], at: 0 }];
      S.active = S.next;
      S.next += 1;
    }
    if (!tabOf(S.active)) S.active = S.tabs[0].id;
    var tab = tabOf(S.active);
    var here = tab.h[tab.at];
    // The extension's own pages close when it is removed.
    if (!S.installed && ['welcome', 'options', 'news'].indexOf(kind(here)) !== -1) {
      tab.h = ['store'];
      tab.at = 0;
      here = 'store';
    }
    function product(p) {
      return kind(p) === 'product' ? Number(arg(p)) : -1;
    }
    function hostOf(p) {
      var i = product(p);
      return i === -1 ? '' : T.shops[PRODUCTS[i].shop][1];
    }
    function urlOf(p) {
      var k = kind(p);
      if (k === 'store') return T.store.url;
      if (k === 'welcome') return T.welcome.url;
      if (k === 'options') return T.options.url;
      if (k === 'news') return T.news.url;
      if (k === 'bye') return T.bye.url;
      if (k === 'product') return hostOf(p) + '/p/' + PRODUCTS[product(p)].slug;
      if (k === 'search') return T.search.url + arg(p);
      if (k === 'error') return arg(p);
      return '';
    }
    function titleOf(p) {
      var k = kind(p);
      if (k === 'store') return T.name + ' · ' + T.store.site;
      if (k === 'welcome') return T.welcome.title;
      if (k === 'options') return T.name + ': ' + ext.text.options;
      if (k === 'news') return fill(ext.text.whats.title, { name: T.name, v: T.news.version });
      if (k === 'bye') return fill(ext.text.bye.title, { name: T.name });
      if (k === 'product') return T.products[product(p)][0];
      if (k === 'search') return fill(T.search.title, { q: arg(p) });
      if (k === 'error') return T.oops[0];
      return T.newtab.title;
    }
    function letterOf(p) {
      var k = kind(p);
      if (k === 'product') return T.shops[PRODUCTS[product(p)].shop][0].charAt(0);
      if (k === 'welcome' || k === 'options' || k === 'news' || k === 'bye') return T.letter;
      return titleOf(p).charAt(0);
    }
    function toneOf(p) {
      var k = kind(p);
      if (k === 'product') return PRODUCTS[product(p)].shop ? 'secondary' : null;
      if (k === 'store' || k === 'search' || k === 'newtab' || k === 'error') return 'neutral';
      return null;
    }

    function go(p, focus) {
      ctx.set(function (s) {
        var t = s.tabs.filter(function (x) {
          return x.id === s.active;
        })[0];
        t.h = t.h.slice(0, t.at + 1).concat([p]);
        t.at = t.h.length - 1;
        s.toast = s.toast && s.toast.keep ? s.toast : null;
      });
      if (focus !== false) ext.focus('rs-page');
    }
    function openTab(p) {
      ctx.set(function (s) {
        var id = s.next;
        s.next += 1;
        s.tabs.push({ id: id, h: [p], at: 0 });
        s.active = id;
      });
      ext.focus(p === 'newtab' ? 'dv-url' : 'rs-page');
    }
    // A page of the extension's: the tab already showing it comes to the front, else a new tab opens.
    function openOwn(p) {
      var found = S.tabs.filter(function (t) {
        return t.h[t.at] === p;
      })[0];
      if (found) {
        ctx.set({ active: found.id });
        ext.focus('rs-page');
      } else openTab(p);
    }
    function switchTab(id) {
      ctx.set({ active: id });
    }
    function closeTab(id) {
      ctx.set(function (s) {
        var i = s.tabs
          .map(function (t) {
            return t.id;
          })
          .indexOf(id);
        s.tabs = s.tabs.filter(function (t) {
          return t.id !== id;
        });
        if (s.active === id && s.tabs.length) s.active = s.tabs[Math.max(0, i - 1)].id;
      });
    }
    function back() {
      if (tab.at > 0)
        ctx.set(function (s) {
          tabOf(s.active).at -= 1;
        });
    }
    function forward() {
      if (tab.at < tab.h.length - 1)
        ctx.set(function (s) {
          tabOf(s.active).at += 1;
        });
    }
    function onGo(text) {
      var v = String(text || '').trim();
      if (!v) return;
      var bare = v.replace(/^https?:\/\//, '').replace(/\/$/, '');
      var pages = ['store', 'welcome', 'options', 'news', 'bye', 0, 1, 2].map(function (x) {
        return typeof x === 'number' ? 'product:' + x : x;
      });
      var hit = pages.filter(function (p) {
        return urlOf(p) === bare && (S.installed || ['welcome', 'options', 'news'].indexOf(p) === -1);
      })[0];
      if (hit) go(hit);
      else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(bare)) go('error:' + bare);
      else go('search:' + v);
    }

    /* ------------------------------------------------------------ the extension's doings */

    function trackedOf(i) {
      return S.tracked.filter(function (t) {
        return t.p === i;
      })[0];
    }
    function say(m, values) {
      return fill(T.toasts[m], values || {});
    }
    function toast(m, values, o) {
      o = o || {};
      ctx.set({ toast: { m: m, v: values || {}, view: !!o.view, keep: true } });
      var stamp = Date.now();
      S.toastAt = stamp;
      ctx.later(TOAST_MS, function (s) {
        if (s.toastAt === stamp) s.toast = null;
      });
    }
    function track(i) {
      if (trackedOf(i)) return;
      ctx.set(function (s) {
        s.tracked.push({ p: i, at: s.prices[i] });
      });
      toast('tracked', { name: T.products[i][0] });
      if (S.dropped.indexOf(i) !== -1) return;
      S.dropped.push(i);
      ctx.later(DROP_MS, function (s) {
        if (
          !s.installed ||
          !s.tracked.some(function (t) {
            return t.p === i;
          })
        )
          return;
        s.prices[i] = Math.round(s.prices[i] * DROP);
        s.unseen += 1;
        var stamp = Date.now();
        s.toastAt = stamp;
        s.toast = {
          m: 'drop',
          v: { name: T.products[i][0], amount: s.prices[i] },
          view: true,
          keep: true
        };
        ctx.later(TOAST_MS, function (z) {
          if (z.toastAt === stamp) z.toast = null;
        });
      });
    }
    function untrack(i) {
      ctx.set(function (s) {
        s.tracked = s.tracked.filter(function (t) {
          return t.p !== i;
        });
      });
    }
    function install() {
      ctx.set({ installed: true, xtPin: false, xtOpened: false, version: '1.0', checked: false, xtNews: false });
      if (ext.pages.welcome !== 'none') openTab('welcome');
      else toast('added');
    }
    function removeIt() {
      ctx.set(function (s) {
        // The extension's own pages close with it.
        s.tabs = s.tabs.filter(function (t) {
          return ['welcome', 'options', 'news'].indexOf(kind(t.h[t.at])) === -1;
        });
        if (
          s.tabs.length &&
          !s.tabs.some(function (t) {
            return t.id === s.active;
          })
        )
          s.active = s.tabs[s.tabs.length - 1].id;
        s.installed = false;
        s.tracked = [];
        s.unseen = 0;
        s.dropped = [];
        s.prices = PRODUCTS.map(function (p) {
          return p.price;
        });
        s.toast = null;
        s.xtBye = false;
        s.xtWhy = null;
        s.xtWhyMore = '';
      });
      if (ext.pages.uninstall !== 'none') openTab('bye');
      else toast('removed');
    }
    function update() {
      if (S.version === T.news.version) {
        ctx.set({ checked: true });
        return;
      }
      ctx.set({ version: T.news.version, checked: true });
      var how = ext.updated();
      if (how === 'page') openTab('news');
      else if (how === 'none') toast('done');
    }
    function openOptions() {
      openOwn('options');
    }

    // The price of the current product shown on the page and in the popup, and the drops not seen yet.
    var shownDrops = S.xtPop && S.xtView === 'drops';
    if (shownDrops && S.unseen) S.unseen = 0;

    ext.use({
      name: T.name,
      icon: 'bell',
      letter: T.letter,
      version: S.version,
      installed: S.installed,
      badge: S.unseen,
      badgeLabel: fill(T.badge, { n: ctx.num(S.unseen) }),
      news: { version: T.news.version, notes: T.news.notes },
      onOptions: ext.shell.settings === 'side-panel' ? null : openOptions,
      onRemove: removeIt
    });

    /* ------------------------------------------------------------ shared pieces */

    function picture(i, k, small) {
      var p = PRODUCTS[i];
      var pic = el('div', 'rs-img');
      pic.setAttribute('data-tone', String(i));
      pic.setAttribute('role', 'img');
      pic.setAttribute('aria-label', fill(T.shop.picture, { name: T.products[i][0] }));
      pic.appendChild(glyph(p.icon));
      if (k) {
        pic.setAttribute('data-k', k);
        pic.tabIndex = 0;
      }
      if (small) pic.setAttribute('aria-hidden', 'true');
      return pic;
    }
    function priceRow(i) {
      var row = el('span', 'rs-row-price');
      row.appendChild(ctx.money(S.prices[i]));
      var t = trackedOf(i);
      if (t && S.prices[i] < t.at) {
        var down = el('small', 'rs-down');
        down.appendChild(ctx.rich(T.down, { n: ctx.money(t.at - S.prices[i]) }));
        row.appendChild(down);
      }
      return row;
    }
    function trackedList(where) {
      if (!S.tracked.length) {
        var empty = el('div', 'rs-empty');
        empty.appendChild(el('strong', null, T.empty[0]));
        empty.appendChild(el('span', null, T.empty[1]));
        var i = product(here);
        if (i !== -1 && ext.isOn(hostOf(here))) {
          var t = key('xt-btn', T.trackHere, 'rs-' + where + '-track');
          t.addEventListener('click', function () {
            track(i);
          });
          empty.appendChild(t);
        }
        return empty;
      }
      var ul = el('ul', 'rs-list');
      S.tracked.forEach(function (t) {
        var li = el('li');
        li.appendChild(picture(t.p, null, true));
        var txt = el('span', 'rs-row-text');
        txt.appendChild(el('span', null, T.products[t.p][0]));
        txt.appendChild(el('small', null, T.shops[PRODUCTS[t.p].shop][0]));
        li.appendChild(txt);
        li.appendChild(priceRow(t.p));
        var keys = el('span', 'rs-row-keys');
        var o = key('rs-small', T.open, 'rs-' + where + '-open-' + t.p);
        o.setAttribute('aria-label', T.open + ': ' + T.products[t.p][0]);
        o.addEventListener('click', function () {
          ctx.set({ xtPop: false });
          go('product:' + t.p);
        });
        keys.appendChild(o);
        var r = key('rs-small', T.remove, 'rs-' + where + '-rm-' + t.p);
        r.setAttribute('aria-label', T.remove + ': ' + T.products[t.p][0]);
        r.addEventListener('click', function () {
          untrack(t.p);
          ext.focus(where === 'pop' ? 'xt-pop' : 'rs-' + where + '-alerts-0');
        });
        keys.appendChild(r);
        li.appendChild(keys);
        ul.appendChild(li);
      });
      return ul;
    }
    function dropsList() {
      var drops = S.tracked.filter(function (t) {
        return S.prices[t.p] < t.at;
      });
      if (!drops.length) return el('p', 'rs-muted', T.noDrops);
      var ul = el('ul', 'rs-list');
      drops.forEach(function (t) {
        var li = el('li');
        li.appendChild(picture(t.p, null, true));
        var txt = el('span', 'rs-row-text');
        txt.appendChild(el('span', null, T.products[t.p][0]));
        txt.appendChild(el('small', null, T.shops[PRODUCTS[t.p].shop][0]));
        li.appendChild(txt);
        li.appendChild(priceRow(t.p));
        ul.appendChild(li);
      });
      return ul;
    }
    function alertsList(where) {
      var box = el('div', 'rs-stack');
      T.alerts.forEach(function (a, i) {
        box.appendChild(
          ext.switchRow(
            'rs-' + where + '-alerts-' + i,
            a[0],
            S.alerts[i],
            function () {
              ctx.set(function (s) {
                s.alerts[i] = !s.alerts[i];
              });
              ext.focus('rs-' + where + '-alerts-' + i);
            },
            a[1]
          )
        );
      });
      return box;
    }
    function aboutBox(where) {
      var box = el('div', 'rs-stack');
      box.appendChild(el('p', 'rs-muted', fill(T.options.version, { v: S.version })));
      var b = key('xt-btn xt-btn--quiet', T.options.check, 'rs-' + where + '-update');
      b.addEventListener('click', update);
      box.appendChild(b);
      if (S.checked && S.version === T.news.version) {
        var ok = el('p', 'rs-muted', T.options.latest);
        ok.setAttribute('role', 'status');
        box.appendChild(ok);
      }
      return box;
    }

    /* ------------------------------------------------------------ the pages */

    function webPage(cls) {
      var w = el('div', 'rs-web' + (cls ? ' ' + cls : ''));
      w.setAttribute('data-k', 'rs-page');
      w.tabIndex = -1;
      return w;
    }
    function bar(name, letter, tone, nav) {
      var b = el('header', 'rs-bar');
      var brand = el('span', 'rs-brand');
      if (tone) brand.setAttribute('data-tone', tone);
      brand.appendChild(el('span', null, letter));
      brand.appendChild(el('span', null, name));
      b.appendChild(brand);
      if (nav) {
        var n = el('nav', 'rs-nav');
        n.setAttribute('aria-label', name);
        nav.forEach(function (x) {
          n.appendChild(el('span', null, x));
        });
        b.appendChild(n);
      }
      return b;
    }

    function storePage() {
      var w = webPage();
      w.appendChild(bar(T.store.site, T.store.site.charAt(0), 'neutral'));
      var main = el('main', 'rs-main');
      var hero = el('section', 'rs-hero');
      hero.setAttribute('aria-labelledby', 'rs-store-title');
      hero.appendChild(ext.tile('xt-tile--big'));
      var txt = el('div', 'rs-hero-text');
      txt.appendChild(el('span', 'rs-tag', T.store.tag));
      var h = el('h1', null, T.name);
      h.id = 'rs-store-title';
      txt.appendChild(h);
      txt.appendChild(el('p', null, T.store.lead));
      txt.appendChild(el('p', 'rs-muted', fill(T.store.rating, { r: ctx.num(4.8), max: ctx.num(5), n: ctx.num(12) })));
      hero.appendChild(txt);
      var keys = el('div', 'rs-hero-keys');
      if (!S.installed) {
        var add = ctx.button(T.store.add);
        add.setAttribute('data-k', 'rs-add');
        if (add.tagName === 'BUTTON') add.type = 'button';
        add.addEventListener('click', ext.askInstall);
        keys.appendChild(add);
      } else {
        var done = el('span', 'rs-installed');
        done.appendChild(glyph('check'));
        done.appendChild(el('span', null, T.store.added));
        keys.appendChild(done);
        if (ext.pages.welcome !== 'none') {
          var w2 = key('xt-btn xt-btn--quiet', T.store.open, 'rs-open-welcome');
          w2.addEventListener('click', function () {
            openOwn('welcome');
          });
          keys.appendChild(w2);
        }
      }
      hero.appendChild(keys);
      main.appendChild(hero);
      var cols = el('div', 'rs-cols');
      var about = el('section', 'rs-box');
      about.appendChild(el('h2', null, T.store.about));
      about.appendChild(el('p', null, T.store.body));
      about.appendChild(el('h2', null, T.store.reviews));
      T.store.review.forEach(function (r) {
        about.appendChild(el('blockquote', null, r));
      });
      cols.appendChild(about);
      var perms = el('section', 'rs-box');
      perms.appendChild(el('h2', null, T.store.perms));
      var ul = el('ul');
      T.perms.forEach(function (p) {
        ul.appendChild(el('li', null, p[0]));
      });
      perms.appendChild(ul);
      cols.appendChild(perms);
      main.appendChild(cols);
      w.appendChild(main);
      return w;
    }

    function welcomePage() {
      var w = webPage();
      var steps = T.welcome.steps;
      var page = ext.welcome({
        title: T.welcome.title,
        lead: T.welcome.lead,
        steps: [
          {
            id: 'pin',
            title: steps[0][0],
            body: steps[0][1],
            done: ext.isPinned(),
            action: {
              label: steps[0][2],
              run: function () {
                ext.pin();
              }
            }
          },
          {
            id: 'sites',
            title: steps[1][0],
            body: steps[1][1],
            done: !!S.reviewed,
            action: {
              label: steps[1][2],
              run: function () {
                ctx.keep({ reviewed: true });
                ext.openSettings();
              }
            }
          },
          {
            id: 'try',
            title: steps[2][0],
            body: steps[2][1],
            done: S.tracked.length > 0,
            action: {
              label: steps[2][2],
              run: function () {
                openTab('product:0');
              }
            }
          }
        ]
      });
      if (page) w.appendChild(page);
      return w;
    }

    function history(i) {
      var box = el('div', 'rs-hist');
      box.appendChild(el('small', 'rs-muted', fill(T.inpage.history, { n: ctx.num(6) })));
      var bars = el('div', 'rs-bars');
      bars.setAttribute('aria-hidden', 'true');
      var hist = PRODUCTS[i].history.slice(0, -1).concat([S.prices[i]]);
      var top = Math.max.apply(null, hist);
      var low = Math.min.apply(null, hist) * 0.8;
      hist.forEach(function (v) {
        var b = el('span');
        b.style.blockSize = Math.round(((v - low) / (top - low)) * 100) + '%';
        bars.appendChild(b);
      });
      box.appendChild(bars);
      return box;
    }

    function productPage(i) {
      var p = PRODUCTS[i];
      var shop = T.shops[p.shop];
      var host = shop[1];
      var w = webPage();
      w.appendChild(bar(shop[0], shop[0].charAt(0), p.shop ? 'secondary' : null, T.shop.nav));
      var main = el('main', 'rs-main');
      if (S.installed && !ext.isOn(host)) {
        var off = el('p', 'rs-off');
        off.appendChild(ext.tile());
        off.appendChild(el('span', null, T.siteOff));
        main.appendChild(off);
      }
      var grid = el('div', 'rs-product');
      var pic = picture(i, 'rs-pic-' + i);
      ext.contextMenu(pic, {
        k: 'rs-pic-' + i,
        host: host,
        label: ext.text.menu,
        browser: [{ label: T.image[0] }, { label: T.image[1] }, { label: T.image[2] }],
        items: [
          {
            id: 'track',
            label: T.ctxItems[0],
            run: function () {
              track(i);
            }
          },
          {
            id: 'compare',
            label: T.ctxItems[1],
            run: function () {
              ext.open('tracked');
            }
          },
          {
            id: 'alert',
            label: T.ctxItems[2],
            run: function () {
              ext.open('alerts');
            }
          }
        ]
      });
      grid.appendChild(pic);
      var info = el('div', 'rs-info');
      var h = el('h1', null, T.products[i][0]);
      h.id = 'rs-product-title';
      info.appendChild(h);
      info.appendChild(el('p', 'rs-muted', T.products[i][1]));
      var price = el('span', 'rs-price');
      price.setAttribute('data-k', 'rs-price');
      price.appendChild(ctx.money(S.prices[i]));
      var was = el('span', 'rs-was');
      was.appendChild(el('span', null, T.shop.was + ' '));
      was.appendChild(ctx.money(p.was));
      price.appendChild(was);
      var t = trackedOf(i);
      var low = Math.min.apply(null, p.history.concat([S.prices[i]]));
      // The sentence carries the money with the riyal sign, as the price above it does.
      var lowText = ctx.rich(T.inpage.low, { n: ctx.num(30), price: ctx.money(low) });
      var priceBox = el('div', 'rs-pricebox');
      priceBox.setAttribute('data-inpage', ext.shell.inpage);
      priceBox.appendChild(
        ext.inPage(price, {
          k: 'rs-in-' + i,
          host: host,
          title: lowText,
          lines: [history(i)],
          actions: [
            t
              ? {
                  id: 'untrack',
                  label: T.inpage.untrack,
                  run: function () {
                    untrack(i);
                    ext.focus('xt-in-track');
                  }
                }
              : {
                  id: 'track',
                  label: T.inpage.track,
                  primary: true,
                  run: function () {
                    track(i);
                    ext.focus('xt-in-untrack');
                  }
                }
          ]
        })
      );
      info.appendChild(priceBox);
      info.appendChild(el('p', 'rs-muted', T.shop.stock));
      var inCart = S.cart.indexOf(i) !== -1;
      var cart = key('rs-cart', inCart ? T.shop.inCart : T.shop.cart, 'rs-cart');
      cart.setAttribute('aria-pressed', String(inCart));
      cart.addEventListener('click', function () {
        ctx.set(function (s) {
          s.cart = inCart
            ? s.cart.filter(function (x) {
                return x !== i;
              })
            : s.cart.concat([i]);
        });
      });
      info.appendChild(cart);
      grid.appendChild(info);
      main.appendChild(grid);
      var more = el('section', 'rs-more');
      more.setAttribute('aria-labelledby', 'rs-more-title');
      var mh = el('h2', null, T.shop.more);
      mh.id = 'rs-more-title';
      more.appendChild(mh);
      var row = el('div', 'rs-more-row');
      PRODUCTS.forEach(function (q, j) {
        if (j === i) return;
        var b = key('rs-mini', null, 'rs-more-' + j);
        b.appendChild(picture(j, null, true));
        var txt = el('span');
        txt.appendChild(el('strong', null, T.products[j][0]));
        var pr = el('small');
        pr.appendChild(ctx.money(S.prices[j]));
        txt.appendChild(pr);
        b.appendChild(txt);
        b.addEventListener('click', function () {
          go('product:' + j);
        });
        row.appendChild(b);
      });
      more.appendChild(row);
      main.appendChild(more);
      w.appendChild(main);
      return w;
    }

    function optionsPage() {
      var w = webPage();
      w.appendChild(
        ext.optionsPage(
          [
            { id: 'tracked', title: T.options.tracked, body: trackedList('opt') },
            { id: 'alerts', title: T.options.alerts, body: alertsList('opt') },
            ext.siteList({
              hosts: T.shops.map(function (s) {
                return s[1];
              })
            })
              ? {
                  id: 'sites',
                  title: T.options.sites,
                  body: ext.siteList({
                    hosts: T.shops.map(function (s) {
                      return s[1];
                    })
                  })
                }
              : null,
            { id: 'about', title: T.options.about, body: aboutBox('opt') }
          ],
          { lead: T.options.lead }
        )
      );
      return w;
    }

    function newsPage() {
      var w = webPage();
      var page = ext.whatsNew({
        onDone: function () {
          closeTab(S.active);
        }
      });
      if (page) w.appendChild(page);
      return w;
    }

    function byePage() {
      var w = webPage();
      var page = ext.uninstall({
        reasons: T.bye.reasons,
        onReinstall: function () {
          go('store');
          ext.focus('rs-add');
        }
      });
      if (page) w.appendChild(page);
      return w;
    }

    function newTabPage() {
      var w = webPage();
      var shops = T.shops.map(function (s, j) {
        return {
          label: s[0],
          run: function () {
            go('product:' + (j ? 2 : 0));
          }
        };
      });
      var page = null;
      if (S.installed && !S.ntOff) {
        var drops = dropsList();
        var prices = el('div');
        if (S.tracked.length) {
          var ul = el('ul', 'rs-list');
          S.tracked.forEach(function (t) {
            var li = el('li');
            var txt = el('span', 'rs-row-text');
            txt.appendChild(el('span', null, T.products[t.p][0]));
            li.appendChild(txt);
            li.appendChild(priceRow(t.p));
            ul.appendChild(li);
          });
          prices.appendChild(ul);
        } else prices.appendChild(el('p', 'rs-muted', T.newtab.none));
        var shopList = el('div', 'rs-stack');
        shops.forEach(function (s, j) {
          var b = key('xt-link', s.label, 'rs-nt-shop-' + j);
          b.addEventListener('click', s.run);
          shopList.appendChild(b);
        });
        page = ext.newTab({
          greeting: T.newtab.greeting,
          search: { onSearch: onGo },
          widgets: [
            { id: 'prices', title: T.newtab.prices, body: prices },
            { id: 'drops', title: T.newtab.drops, body: drops },
            { id: 'shops', title: T.newtab.shops, body: shopList }
          ],
          onRestore: function () {
            ctx.set({ ntOff: true });
            ext.focus('xt-nt-search');
          }
        });
      }
      w.appendChild(page || ext.browserNewTab({ search: { onSearch: onGo }, sites: shops }));
      return w;
    }

    function searchPage(q) {
      var w = webPage();
      var main = el('main', 'rs-main');
      main.appendChild(el('h1', 'rs-title', fill(T.search.title, { q: q })));
      var found = PRODUCTS.map(function (p, i) {
        return i;
      }).filter(function (i) {
        return T.products[i][0].toLowerCase().indexOf(q.toLowerCase()) !== -1;
      });
      if (!found.length) main.appendChild(el('p', 'rs-muted', fill(T.search.none, { q: q })));
      else {
        var ul = el('ul', 'rs-results');
        found.forEach(function (i) {
          var li = el('li');
          var b = key(null, null, 'rs-result-' + i);
          b.appendChild(el('span', null, T.products[i][0]));
          b.appendChild(el('small', 'rs-muted', urlOf('product:' + i)));
          b.addEventListener('click', function () {
            go('product:' + i);
          });
          li.appendChild(b);
          ul.appendChild(li);
        });
        main.appendChild(ul);
      }
      w.appendChild(main);
      return w;
    }

    function errorPage(url) {
      var w = webPage();
      var main = el('main', 'rs-main');
      main.appendChild(el('h1', 'rs-title', T.oops[0]));
      main.appendChild(el('p', 'rs-muted', fill(T.oops[1], { url: url })));
      w.appendChild(main);
      return w;
    }

    function pageFor(p) {
      var k = kind(p);
      if (k === 'store') return storePage();
      if (k === 'welcome') return welcomePage();
      if (k === 'product') return productPage(product(p));
      if (k === 'options') return optionsPage();
      if (k === 'news') return newsPage();
      if (k === 'bye') return byePage();
      if (k === 'search') return searchPage(arg(p));
      if (k === 'error') return errorPage(arg(p));
      return newTabPage();
    }

    /* ------------------------------------------------------------ the popup and the side panel */

    function popup() {
      var foot = el('span', 'rs-foot');
      foot.appendChild(el('span', null, fill(T.total, { n: ctx.num(S.tracked.length) })));
      var all = key('xt-link', T.all, 'rs-all');
      all.addEventListener('click', ext.openSettings);
      foot.appendChild(all);
      var drops = S.tracked.filter(function (t) {
        return S.prices[t.p] < t.at;
      }).length;
      return ext.popup(
        [
          {
            id: 'tracked',
            label: T.views[0],
            icon: 'menu',
            summary: fill(T.viewSum[0], { n: ctx.num(S.tracked.length) }),
            body: function () {
              return trackedList('pop');
            }
          },
          {
            id: 'drops',
            label: T.views[1],
            icon: 'bell',
            summary: fill(T.viewSum[1], { n: ctx.num(drops) }),
            body: dropsList
          },
          {
            id: 'alerts',
            label: T.views[2],
            icon: 'clock',
            body: function () {
              return alertsList('pop');
            }
          }
        ],
        { foot: foot, host: hostOf(here) || null }
      );
    }

    function sideContent() {
      var box = el('div', 'rs-stack');
      box.appendChild(el('h3', null, T.options.tracked));
      box.appendChild(trackedList('side'));
      box.appendChild(el('h3', null, T.options.alerts));
      box.appendChild(alertsList('side'));
      var sites = ext.siteList({
        hosts: T.shops.map(function (s) {
          return s[1];
        })
      });
      if (sites) {
        box.appendChild(el('h3', null, T.options.sites));
        box.appendChild(sites);
      }
      box.appendChild(el('h3', null, T.options.about));
      box.appendChild(aboutBox('side'));
      return box;
    }

    /* ------------------------------------------------------------ the browser */

    var view = el('div', 'rs-view');
    view.appendChild(pageFor(here));
    var overlay = [];
    if (S.toast && T.toasts[S.toast.m]) {
      var tn = el('div', 'rs-toast');
      tn.setAttribute('role', 'status');
      tn.appendChild(ext.tile());
      var tv = S.toast.v || {};
      var told = el('span');
      told.appendChild(
        ctx.rich(T.toasts[S.toast.m], tv.amount != null ? Object.assign({}, tv, { price: ctx.money(tv.amount) }) : tv)
      );
      tn.appendChild(told);
      if (S.toast.view && S.installed) {
        var v = key(null, T.toasts.view, 'rs-toast-view');
        v.addEventListener('click', function () {
          ctx.set({ toast: null });
          ext.open('drops');
        });
        tn.appendChild(v);
      }
      overlay.push(tn);
    }

    var win = ext.browser({
      label: T.browser,
      tabs: S.tabs.map(function (t) {
        var p = t.h[t.at];
        return { id: t.id, title: titleOf(p), letter: letterOf(p), tone: toneOf(p) };
      }),
      active: tab.id,
      onTab: switchTab,
      onClose: closeTab,
      onNew: function () {
        openTab('newtab');
      },
      url: urlOf(here),
      onGo: onGo,
      secure: kind(here) !== 'error' && kind(here) !== 'newtab',
      onBack: back,
      onForward: forward,
      onReload: function () {
        ctx.set({});
      },
      canBack: tab.at > 0,
      canForward: tab.at < tab.h.length - 1,
      me: T.me,
      page: view,
      overlay: overlay,
      k: 'page-' + tab.id,
      popup: popup,
      side: sideContent,
      sideTitle: T.side,
      omnibox: {
        keyword: T.keyword,
        suggest: function (q) {
          var words = String(q || '')
            .trim()
            .toLowerCase();
          var out = PRODUCTS.map(function (p, i) {
            return i;
          })
            .filter(function (i) {
              return !words || T.products[i][0].toLowerCase().indexOf(words) !== -1;
            })
            .map(function (i) {
              return {
                label: T.products[i][0],
                detail: ctx.moneyText(S.prices[i]) + ' · ' + T.shops[PRODUCTS[i].shop][0],
                run: function () {
                  go('product:' + i);
                }
              };
            });
          if (words)
            out.push({
              label: fill(T.omni.search, { q: q.trim() }),
              run: function () {
                go('search:' + q.trim());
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
        k: 'rs-add'
      }
    });
    if (kind(here) === 'newtab') {
      var field = win.querySelector('[data-k="dv-url"]');
      if (field && !field.value) field.placeholder = ext.text.newtab.search;
    }

    var M = T.menus;
    var desk = ext.frame({
      app: T.browser,
      window: win,
      menus: [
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
            {
              label: T.file[1],
              keys: '⌘W',
              run: function () {
                closeTab(S.active);
              }
            }
          ]
        },
        {
          label: M[1],
          items: [
            { label: T.history[0], keys: '⌘[', disabled: tab.at === 0, run: back },
            { label: T.history[1], keys: '⌘]', disabled: tab.at >= tab.h.length - 1, run: forward }
          ]
        },
        {
          label: M[2],
          items: [
            {
              label: T.help,
              run: function () {
                openOwn('store');
              }
            }
          ]
        }
      ]
    });
    desk.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      if (e.code === 'KeyT') {
        e.preventDefault();
        openTab('newtab');
      } else if (e.code === 'KeyW') {
        e.preventDefault();
        closeTab(S.active);
      }
    });
    return desk;
  }

  H.scenes.pricewatch = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
