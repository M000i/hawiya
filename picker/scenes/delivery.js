/*
 * Preview scene «delivery»: a food delivery app on an iPhone (owner's request, 2026-11-30: «every project type at
 * least five examples», «the phone close to an iPhone in shape», «an experience close to 100%»).
 * Browser: window.Hawiya.scenes.delivery.
 *
 * One iPhone (ctx.app.frame, scenes/devices.js) holding «Sufra», a Saudi delivery app drawn as an iOS 26 app: large
 * titles under glass round keys, the floating glass tab bar, sheets that rise with a grabber, iOS alerts,
 * notification banners, and screens that push and pop with a back key. Every overlay lives in the phone's screen.
 *   Home        the delivery address (a sheet: saved addresses, «add» with a checked form), a search that shows
 *               restaurants and dishes as it is typed, category tiles that scroll sideways and filter the list,
 *               offers that turn by themselves (dots, a swipe), the last order with «Reorder», «near you» and
 *               «fastest» rows (previous / next keys), every restaurant with a sort and a favourite heart.
 *   Restaurant  (pushed) the cover, the facts, a sticky row of the menu's sections that scrolls to each and follows
 *               the reading; dishes with «+»; a dish opens a sheet: size (radio), extras (checkboxes with prices),
 *               quantity, a note, and a live total. The menu shows a skeleton the first time it loads.
 *   Cart        a floating bar (count and total) once something is in it; the cart screen: quantities, removing
 *               with «Undo» in a banner, a promo code (SUFRA20 works), the courier's tip, the payment method (a
 *               sheet), fees and the VAT included, «Place order». A dish from another restaurant asks first.
 *   Tracking    after ordering: received → preparing → on the way → delivered, moved on by timers; a map drawn in
 *               SVG where the courier rides the route, the minutes left counting down, call (an alert) and chat (a
 *               sheet that answers), and the rating sheet at the end (stars, tags, a note).
 *   Orders, Favourites, Account: past orders (reorder, rate), the hearts, settings with switches, signing out
 *               after an alert and back in.
 * Rows that scroll sideways run from edge to edge of the screen, the next card peeking in, and snap card by card.
 *
 * It follows the identity's app shell (add-ons batch 6, part C: ctx.app, scenes/app-kit.js): the iPhone as above by
 * default («آيفون أصلي», today's look), a Material 3 app on Android (the top app bar, the navigation bar, bottom
 * sheets, dialogs, snackbars, Material's switches and segments), or the identity's own look in the iPhone (unified);
 * its navigation, header, sheets (half, full, card), lists, swipe (a past order's actions: order again, rate, hide,
 * by a swipe or «⋯»), refresh (Home and Orders sync when pulled down, or from their «Refresh» key) and haptics.
 *
 * The state, start(): Home with nothing pushed or open.
 *   tab    0 Home, 1 Orders, 2 Favourites, 3 Account
 *   stack  screens over the tab, the last on top: { to: 'rest', id } | { to: 'cart' } | { to: 'track' }, each with
 *          `from`, the data-k of the key that pushed it (the focus goes back there)
 *   sheet  null | { kind: 'dish', rest, dish, size, extras, qty, note } | { kind: 'addr', view, draft } |
 *          { kind: 'pay' } | { kind: 'chat', text } | { kind: 'rate', order, stars, tags, note }
 *   alert  null | { kind: 'newcart', rest, lines } | { kind: 'call' } | { kind: 'signout' }
 *   cart   { rest: -1 or a restaurant, lines: [{ id, dish, size, extras, qty, note }] }
 *   order  null | the order on its way: { id, rest, lines, tip, promo, pay, at, step 0–3, rideAt, chat, ... }
 *          (resume: true on an order visit() made: its clocks start with the next live drawing)
 *   the rest is what the user did (q, cat, sort, favs, addr, addrs, promo, tip, pay, orders, prefs, out, the
 *   banner), and fx: what the next drawing animates once (a push, a sheet rising…).
 * The tool shows the "approximate" label next to the scene keys (device: 'phone'). Sample content in both preview
 * languages, text-only DOM, logical properties, only the identity's CSS variables (the food is drawn with them).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';
  var scrolls = {}; // data-scroll → where the user left a page, for a page that comes back
  var railAt = {}; // a sideways row → its first card in view
  var run = { timers: [] }; // the drawing's own clocks (the offers turning, the minutes left), stopped at each drawing

  var CODE = 'SUFRA20';
  var TIPS = [0, 5, 10, 15];
  var SERVICE = 2;
  var VAT = 0.15;
  var CREDIT = 35;
  var CARD = 4281;
  var ORDER_NO = 48213;
  var VERSION = 3.4;
  // The order's clock (ms): received, preparing at AT_PREP, on the way at AT_WAY, delivered RIDE later.
  var AT_PREP = 4000;
  var AT_WAY = 9000;
  var RIDE = 15000;

  // The restaurants: the picture (tone, dish), rating, reviews, minutes, delivery fee, km, minimum order, the
  // categories they show in, and a tag (-1 none, 0 popular, 1 new).
  var RESTS = [
    {
      tone: 'warning',
      art: 'rice',
      rating: 4.7,
      count: 2300,
      time: [30, 40],
      fee: 9,
      km: 2.4,
      min: 30,
      cats: [0, 3, 8],
      tag: 0
    },
    {
      tone: 'danger',
      art: 'burger',
      rating: 4.5,
      count: 1800,
      time: [20, 30],
      fee: 7,
      km: 1.1,
      min: 25,
      cats: [1, 9],
      tag: -1
    },
    {
      tone: 'success',
      art: 'wrap',
      rating: 4.6,
      count: 3100,
      time: [15, 25],
      fee: 5,
      km: 0.8,
      min: 15,
      cats: [2, 8, 9],
      tag: 0
    },
    {
      tone: 'secondary',
      art: 'bowl',
      rating: 4.8,
      count: 950,
      time: [35, 45],
      fee: 10,
      km: 3.2,
      min: 30,
      cats: [3, 6],
      tag: -1
    },
    {
      tone: 'info',
      art: 'cup',
      rating: 4.9,
      count: 4200,
      time: [10, 20],
      fee: 4,
      km: 0.6,
      min: 15,
      cats: [4, 5, 9],
      tag: 1
    },
    {
      tone: 'primary',
      art: 'fish',
      rating: 4.4,
      count: 780,
      time: [35, 50],
      fee: 12,
      km: 4.5,
      min: 40,
      cats: [7, 8],
      tag: -1
    },
    {
      tone: 'danger',
      art: 'balls',
      rating: 4.7,
      count: 1200,
      time: [20, 30],
      fee: 6,
      km: 1.9,
      min: 20,
      cats: [5],
      tag: -1
    },
    {
      tone: 'warning',
      art: 'pie',
      rating: 4.3,
      count: 640,
      time: [20, 30],
      fee: 0,
      km: 2.0,
      min: 15,
      cats: [6],
      tag: -1
    }
  ];
  var CAT_ART = ['rice', 'burger', 'wrap', 'bowl', 'cup', 'cake', 'pie', 'fish', 'grill', 'glass'];
  var CAT_TONE = [
    'warning',
    'danger',
    'success',
    'secondary',
    'info',
    'danger',
    'warning',
    'primary',
    'secondary',
    'success'
  ];
  // The menus: [section, options (-1 none, or an OPTS index), price, picture], eight dishes each.
  var MENUS = [
    [
      [0, 0, 32, 'rice'],
      [0, 0, 58, 'grill'],
      [1, 0, 62, 'rice'],
      [1, 0, 30, 'rice'],
      [2, -1, 9, 'salad'],
      [2, -1, 12, 'bowl'],
      [3, 8, 4, 'glass'],
      [3, -1, 5, 'cup']
    ],
    [
      [0, 1, 34, 'burger'],
      [0, 1, 28, 'burger'],
      [1, 1, 36, 'burger'],
      [1, 1, 26, 'burger'],
      [2, -1, 14, 'fries'],
      [2, -1, 12, 'fries'],
      [3, 8, 16, 'glass'],
      [3, 8, 12, 'glass']
    ],
    [
      [0, 2, 12, 'wrap'],
      [0, 2, 26, 'wrap'],
      [1, 2, 14, 'wrap'],
      [1, 2, 15, 'wrap'],
      [2, -1, 79, 'grill'],
      [2, -1, 10, 'balls'],
      [3, -1, 4, 'glass'],
      [3, 8, 9, 'glass']
    ],
    [
      [0, 7, 27, 'bowl'],
      [0, 7, 29, 'bowl'],
      [1, 7, 34, 'rice'],
      [1, 7, 31, 'bowl'],
      [2, -1, 18, 'bowl'],
      [2, -1, 14, 'pie'],
      [3, 4, 16, 'cake'],
      [3, -1, 19, 'cake']
    ],
    [
      [0, -1, 14, 'cup'],
      [0, 3, 19, 'cup'],
      [1, 3, 18, 'cup'],
      [1, 3, 15, 'cup'],
      [2, 3, 18, 'glass'],
      [2, 8, 12, 'glass'],
      [3, -1, 22, 'dates'],
      [3, -1, 17, 'cake']
    ],
    [
      [0, 6, 65, 'fish'],
      [0, 6, 48, 'fish'],
      [1, 6, 55, 'fish'],
      [1, 6, 52, 'fish'],
      [2, 6, 58, 'shrimp'],
      [2, -1, 54, 'bowl'],
      [3, -1, 12, 'rice'],
      [3, -1, 8, 'salad']
    ],
    [
      [0, 4, 18, 'balls'],
      [0, 4, 24, 'cake'],
      [1, 4, 21, 'balls'],
      [1, 4, 22, 'balls'],
      [2, 4, 26, 'cake'],
      [2, 4, 15, 'cake'],
      [3, -1, 6, 'cup'],
      [3, -1, 9, 'cup']
    ],
    [
      [0, 5, 9, 'pie'],
      [0, 5, 18, 'pie'],
      [1, 5, 7, 'pie'],
      [1, 5, 10, 'pie'],
      [2, 5, 15, 'pie'],
      [2, 5, 13, 'pie'],
      [3, -1, 11, 'bowl'],
      [3, -1, 3, 'pie']
    ]
  ];
  // The options a dish may take: what each size adds, and what each extra costs.
  var OPTS = [
    { sizes: [0, 28, 70], extras: [8, 2, 7, 4] },
    { sizes: [0, 9], extras: [3, 8, 2, 5] },
    { sizes: [0, 5], extras: [2, 3, 3, 1] },
    { sizes: [0, 3, 6], extras: [4, 3, 0, 2] },
    { sizes: [0, 12], extras: [2, 3, 1, 4] },
    { sizes: [0, 4], extras: [3, 2, 1, 3] },
    { sizes: [0, 30], extras: [9, 2, 1, 7] },
    { sizes: [0, 24], extras: [3, 2, 1, 4] },
    { sizes: [0, 3, 6], extras: [0, 0, 1, 2] }
  ];
  // How many parts each picture is drawn with.
  var PARTS = {
    rice: 5,
    grill: 5,
    burger: 5,
    fries: 3,
    wrap: 4,
    bowl: 4,
    salad: 4,
    cup: 5,
    glass: 4,
    balls: 7,
    cake: 4,
    dates: 6,
    pie: 4,
    fish: 5,
    shrimp: 5
  };
  // The courier's road on the map (SVG units), from the restaurant to the door.
  // The map is narrower than any screen it is drawn in (260 × 270): it is scaled to the width and only its top and
  // bottom are cut, so nothing of it stands beyond the phone's sides; the road keeps to the band between the nav bar
  // and the card.
  var ROUTE = [
    [55, 105],
    [95, 105],
    [95, 160],
    [165, 160],
    [165, 215],
    [210, 215]
  ];
  var LENGTHS = (function () {
    var c = [0];
    for (var i = 1; i < ROUTE.length; i++)
      c.push(c[i - 1] + Math.abs(ROUTE[i][0] - ROUTE[i - 1][0]) + Math.abs(ROUTE[i][1] - ROUTE[i - 1][1]));
    return c;
  })();
  var ROAD = LENGTHS[LENGTHS.length - 1];
  function along(f) {
    var d = Math.max(0, Math.min(1, f)) * ROAD;
    for (var i = 1; i < ROUTE.length; i++) {
      if (d <= LENGTHS[i] || i === ROUTE.length - 1) {
        var t = Math.min(1, (d - LENGTHS[i - 1]) / (LENGTHS[i] - LENGTHS[i - 1] || 1));
        return [
          ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * t,
          ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * t
        ];
      }
    }
    return ROUTE[0];
  }
  // The ride as keyframes: the same speed on every street.
  var RIDE_KEYS =
    '@keyframes dl-ride { ' +
    ROUTE.map(function (p, i) {
      return (
        Math.round((LENGTHS[i] / ROAD) * 10000) / 100 + '% { transform: translate(' + p[0] + 'px, ' + p[1] + 'px); }'
      );
    }).join(' ') +
    ' }';

  // Line drawings on a 24 grid, for what the identity's icons (ctx.icon) have no meaning for.
  var GLYPHS = {
    heart: ['M12 19.5s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 6.9a4.1 4.1 0 0 1 7.5 2.4c0 5.6-7.5 10.2-7.5 10.2z'],
    bag: ['M5.5 8.5h13l-1 11.5h-11z', 'M9 8.5V7a3 3 0 0 1 6 0v1.5'],
    receipt: ['M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z', 'M9 8.5h6', 'M9 12h6', 'M9 15.5h3'],
    pin: [
      'M12 21s-6.5-6-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21z',
      'M12 7.3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'
    ],
    phone: [
      'M7 3.8h2.8l1.4 3.9-1.9 1.4a11 11 0 0 0 5.6 5.6l1.4-1.9 3.9 1.4v2.8a2 2 0 0 1-2.1 2A15.8 15.8 0 0 1 5 5.9a2 2 0 0 1 2-2.1z'
    ],
    chat: [
      'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z'
    ],
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'],
    minus: ['M6 12h12'],
    trash: ['M5 7h14', 'M9.5 7V4.5h5V7', 'M7 7l.9 13h8.2L17 7'],
    tag: ['M3.5 12.3V4.5h7.8l9.2 9.2-7.8 7.8z', 'M8 8.3h.01'],
    card: ['M3.5 6.5h17v11h-17z', 'M3.5 10h17', 'M7 14.5h3.5'],
    wallet: ['M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H4z', 'M4 7.5l11-3v3', 'M16.5 13.5h.01'],
    cash: ['M3.5 7h17v10h-17z', 'M12 9.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4z', 'M6.5 12h.01', 'M17.5 12h.01'],
    tap: ['M8 3.5h8a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z', 'M11 17.5h2'],
    bike: [
      'M6 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
      'M18 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
      'M6 16h5.5l3-6.5H17',
      'M14.5 9.5l3.5 6.5',
      'M8.5 7h4'
    ],
    pot: [
      'M5 11h14v2.5a5.5 5.5 0 0 1-5.5 5.5h-3A5.5 5.5 0 0 1 5 13.5z',
      'M3 11h18',
      'M9.5 8c0-1.2 1-1.3 1-2.5',
      'M14 8c0-1.2 1-1.3 1-2.5'
    ],
    house: ['M4 11.2l8-6.7 8 6.7', 'M6.5 9.5V19.5h11V9.5', 'M10 19.5v-5h4v5'],
    work: ['M4 8h16v11H4z', 'M9 8V5.5h6V8', 'M4 12.5h16'],
    help: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6',
      'M12 16.9h.01'
    ],
    logout: ['M13.5 4.5H6.5v15h7', 'M10.5 12h9', 'M16.5 9l3 3-3 3'],
    send: ['M4.5 12L19.5 4.5l-4 15-3.6-6z', 'M11.9 13.5l7.6-9'],
    locate: ['M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z', 'M12 3.5v3', 'M12 17.5v3', 'M3.5 12h3', 'M17.5 12h3'],
    copy: ['M8.5 8.5h11v11h-11z', 'M5 15.5V4.5h11'],
    bowl: ['M4 11h16a8 8 0 0 1-16 0z', 'M9 7.5c0-1.2 1-1.3 1-2.5', 'M14 7.5c0-1.2 1-1.3 1-2.5'],
    sort: ['M7 5v14', 'M4 16l3 3 3-3', 'M17 19V5', 'M14 8l3-3 3 3']
  };
  var FILLED = { star: true, heartFill: true };
  GLYPHS.heartFill = GLYPHS.heart;
  var MIRROR = { send: true };

  function glyph(name) {
    var span = document.createElement('span');
    span.className = 'dl-glyph';
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    var filled = !!FILLED[name];
    (GLYPHS[name] || GLYPHS.bag).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (filled) {
        p.setAttribute('fill', 'currentColor');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1');
        p.setAttribute('stroke-linejoin', 'round');
      } else {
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

  var TEXT = {
    ar: {
      app: 'سُفرة',
      now: 'الآن',
      undo: 'تراجع',
      close: 'إغلاق',
      back: 'رجوع',
      join: '، ',
      free: 'مجانًا',
      minutes: '{a}–{b} د',
      km: '{n} كم',
      rating: 'التقييم {n} من {max}',
      reviews: '({n})',
      tabs: ['الرئيسية', 'الطلبات', 'المفضلة', 'حسابي'],
      home: {
        hello: 'مساء الخير، نورة',
        sub: 'ماذا تشتهي اليوم؟',
        deliver: 'التوصيل إلى',
        addrKey: 'عنوان التوصيل: {name}. غيّره',
        me: 'حسابي',
        search: 'ابحث عن مطعم أو طبق',
        clear: 'امسح البحث',
        cancel: 'إلغاء',
        cats: 'التصنيفات',
        offers: 'العروض',
        dot: 'العرض {n} من {total}',
        prev: 'السابق',
        next: 'التالي',
        near: 'بالقرب منك',
        fast: 'الأسرع توصيلًا',
        all: 'كل المطاعم',
        sortLabel: 'ترتيب المطاعم',
        sorts: ['المقترحة', 'الأعلى تقييمًا', 'الأسرع', 'الأقرب'],
        filtered: 'تصنيف {name}',
        unfilter: 'أزل التصنيف',
        none: ['لا مطاعم في هذا التصنيف الآن', 'جرّب تصنيفًا آخر.'],
        last: ['طلبك الأخير', 'أعد الطلب'],
        live: ['طلبك من {name}', 'يصل خلال {n} دقيقة', 'تتبّع طلبك']
      },
      results: ['المطاعم', 'الأطباق', 'لا نتائج لـ «{q}»', 'جرّب اسم طبق أو مطعم آخر.'],
      cats: ['مندي', 'برجر', 'شاورما', 'شعبي', 'قهوة', 'حلى', 'فطائر', 'بحري', 'مشويات', 'عصائر'],
      banners: [
        ['خصم {p} على طلبك', 'استخدم الرمز {code} في السلة', 'انسخ الرمز'],
        ['توصيل مجاني', 'من فطائر الحجاز طوال الأسبوع', 'اطلب الآن'],
        ['جديد بالقرب منك', 'قهوة الصباح: قهوة مختصة وحلى', 'جرّبه']
      ],
      tags: ['الأكثر طلبًا', 'جديد', 'توصيل مجاني'],
      favKey: 'احفظ {name} في المفضلة',
      fee: 'التوصيل {n}',
      rests: [
        ['مندي الديرة', 'مندي ومظبي · مشويات', 'د'],
        ['برجر الحارة', 'برجر · وجبات سريعة', 'ب'],
        ['شاورما الركن', 'شاورما · سندويشات', 'ش'],
        ['مطبخ جدّتي', 'أكلات شعبية · فطور', 'ج'],
        ['قهوة الصباح', 'قهوة مختصة · حلى', 'ق'],
        ['بحر جدة', 'مأكولات بحرية', 'ب'],
        ['حلى الريم', 'لقيمات · كنافة', 'ر'],
        ['فطائر الحجاز', 'فطائر · مطبق · فطور', 'ف']
      ],
      menus: [
        {
          sections: ['الأشهر', 'المندي', 'المقبلات', 'المشروبات'],
          dishes: [
            ['مندي دجاج', 'دجاج مدخّن في التنور على رز بسمتي بالبهارات'],
            ['مظبي لحم', 'لحم غنم مشوي على الحجر مع رز أبيض'],
            ['مندي لحم', 'لحم غنم طري مطهو ببطء فوق رز المندي'],
            ['كبسة دجاج', 'رز بالطماطم والبهارات مع دجاج ومكسرات'],
            ['سلطة دقوس', 'طماطم وفلفل حار وكزبرة، تقدَّم مع المندي'],
            ['شوربة لحم', 'مرق لحم بالشعيرية والليمون الأسود'],
            ['لبن', 'لبن بارد طازج'],
            ['شاي بالنعناع', 'إبريق شاي أحمر بالنعناع الطازج']
          ]
        },
        {
          sections: ['الأشهر', 'البرجر', 'الجانبية', 'المشروبات'],
          dishes: [
            ['برجر الحارة', 'لحم بقري مشوي وجبن شيدر وبصل مكرمل وصوص الحارة'],
            ['برجر دجاج مقرمش', 'صدر دجاج مقرمش وخس ومايونيز حار'],
            ['برجر المشروم', 'لحم بقري ومشروم سوتيه وجبن سويسري'],
            ['برجر كلاسيك', 'لحم بقري وخس وطماطم ومخلل'],
            ['بطاطس بالجبن', 'بطاطس مقرمشة مع صوص الجبن الساخن'],
            ['حلقات البصل', 'حلقات بصل مقرمشة مع صوص الرانش'],
            ['ميلك شيك فانيلا', 'آيس كريم فانيلا وحليب طازج'],
            ['ليموناضة بالنعناع', 'ليمون طازج ونعناع وثلج مجروش']
          ]
        },
        {
          sections: ['الأشهر', 'الشاورما', 'الوجبات', 'المشروبات'],
          dishes: [
            ['شاورما دجاج صاروخ', 'خبز صاج رقيق ودجاج متبّل وثومية ومخلل'],
            ['صحن شاورما عربي', 'شاورما مقطّعة مع بطاطس وثومية ومخلل'],
            ['شاورما لحم', 'لحم متبّل وطحينة وبقدونس وطماطم'],
            ['شاورما دجاج بالجبن', 'دجاج متبّل مع جبن موزاريلا ذائب'],
            ['وجبة عائلية مشكّلة', 'شاورما وكباب وشيش طاووق لأربعة أشخاص'],
            ['فلافل', 'فلافل مقرمشة مع طحينة وخضار'],
            ['عيران', 'لبن زبادي بارد بالملح'],
            ['عصير برتقال', 'برتقال طازج يُعصر عند الطلب']
          ]
        },
        {
          sections: ['الأشهر', 'الشعبي', 'الفطور', 'الحلى'],
          dishes: [
            ['جريش', 'قمح مجروش مطبوخ باللبن ومزيّن بالبصل المحمّر'],
            ['مرقوق', 'رقائق عجين في مرق لحم بالخضار'],
            ['سليق', 'رز مطبوخ بالحليب والمرق مع دجاج'],
            ['قرصان', 'خبز رقيق مقطّع في مرق الخضار'],
            ['شكشوكة', 'بيض مع طماطم وبصل وفلفل'],
            ['فول وتميس', 'فول بالكمون وزيت الزيتون مع خبز تميس'],
            ['كليجا', 'كعك القصيم بالهيل والتمر'],
            ['معصوب', 'خبز بالموز والعسل والقشطة']
          ]
        },
        {
          sections: ['الأشهر', 'القهوة', 'الباردة', 'الحلى'],
          dishes: [
            ['قهوة سعودية', 'دلّة قهوة بالهيل والزعفران مع تمر'],
            ['لاتيه بالزعفران', 'إسبريسو وحليب مبخّر وزعفران'],
            ['قهوة مقطّرة', 'حبوب إثيوبية محمّصة يدويًا'],
            ['كورتادو', 'إسبريسو مزدوج مع قليل من الحليب'],
            ['لاتيه مثلّج', 'إسبريسو وحليب بارد على الثلج'],
            ['كركديه بارد', 'كركديه منقوع بالنعناع والليمون'],
            ['تمر سكري محشي', 'تمر سكري محشو باللوز والطحينة'],
            ['كيكة التمر', 'كيكة طرية بالتمر وصوص الكراميل']
          ]
        },
        {
          sections: ['الأشهر', 'الأسماك', 'الروبيان', 'الجانبية'],
          dishes: [
            ['صيادية هامور', 'هامور مقلي على رز الصيادية بالبصل'],
            ['سمك مقلي', 'سمك طازج من سوق جدة بتتبيلة البيت'],
            ['سمك بالفرن', 'سمك بالفرن مع الخضار والليمون'],
            ['سمك مشوي حار', 'سمك على الفحم بالبهارات الحارة'],
            ['روبيان مقلي', 'روبيان مقرمش مع صوص الكوكتيل'],
            ['روبيان بالكاري', 'روبيان في صلصة الكاري وحليب جوز الهند'],
            ['رز صيادية', 'رز بني بالبصل المكرمل والبهارات'],
            ['سلطة طحينة', 'طحينة بالليمون والبقدونس']
          ]
        },
        {
          sections: ['الأشهر', 'اللقيمات', 'الكنافة', 'المشروبات'],
          dishes: [
            ['لقيمات بدبس التمر', 'لقيمات ذهبية مقرمشة مع دبس وسمسم'],
            ['كنافة بالقشطة', 'كنافة خشنة محشوة بالقشطة ومزيّنة بالفستق'],
            ['لقيمات بالشوكولاتة', 'لقيمات مع صوص الشوكولاتة البلجيكية'],
            ['لقيمات بالزعفران', 'لقيمات بشراب الزعفران والهيل'],
            ['كنافة نابلسية', 'كنافة ناعمة بالجبن والقطر'],
            ['بسبوسة بالقشطة', 'بسبوسة طرية محشوة بالقشطة'],
            ['شاي كرك', 'شاي بالحليب والهيل والزعفران'],
            ['حليب بالزعفران', 'حليب دافئ بالزعفران والعسل']
          ]
        },
        {
          sections: ['الأشهر', 'الفطائر', 'المطبق', 'الفطور'],
          dishes: [
            ['فطيرة جبن وزعتر', 'عجينة طرية بالجبن الأبيض والزعتر'],
            ['مطبق لحم', 'رقائق مقرمشة محشوة باللحم المفروم والبيض'],
            ['فطيرة سبانخ', 'سبانخ بالبصل والسماق والليمون'],
            ['فطيرة لبنة وعسل', 'لبنة كريمية مع عسل السدر'],
            ['مطبق موز', 'موز وحليب محلّى في رقائق مقرمشة'],
            ['مطبق بيض', 'بيض وكرّاث وبهارات حجازية'],
            ['فول بالسمن', 'فول مدمّس بالسمن البلدي والكمون'],
            ['تميس', 'خبز تميس ساخن من التنور']
          ]
        }
      ],
      opts: [
        { sizes: ['لشخص', 'لشخصين', 'للعائلة'], extras: ['رز إضافي', 'صلصة دقوس', 'سلطة خضراء', 'لبن'] },
        { sizes: ['مفرد', 'دبل'], extras: ['جبن إضافي', 'بطاطس', 'هالبينو', 'مشروب غازي'] },
        { sizes: ['عادي', 'كبير'], extras: ['ثومية إضافية', 'بطاطس داخل الساندويتش', 'جبن', 'مخلل إضافي'] },
        { sizes: ['صغير', 'وسط', 'كبير'], extras: ['شوت إسبريسو', 'حليب الشوفان', 'بدون سكر', 'كريمة'] },
        { sizes: ['علبة صغيرة', 'علبة كبيرة'], extras: ['دبس تمر إضافي', 'صوص شوكولاتة', 'سمسم محمّص', 'قشطة'] },
        { sizes: ['عادي', 'كبير'], extras: ['جبن إضافي', 'بيض', 'زعتر', 'عسل'] },
        { sizes: ['نصف كيلو', 'كيلو'], extras: ['رز صيادية', 'طحينة', 'خبز', 'سلطة'] },
        { sizes: ['فردي', 'عائلي'], extras: ['سمن بري', 'بصل محمّر', 'خبز تميس', 'لبن'] },
        { sizes: ['صغير', 'وسط', 'كبير'], extras: ['ثلج إضافي', 'بدون سكر', 'نعناع', 'عسل'] }
      ],
      rest: {
        open: 'مفتوح الآن',
        min: 'الحد الأدنى {n}',
        facts: ['التقييم', 'التوصيل خلال', 'رسوم التوصيل'],
        sections: 'أقسام القائمة',
        loading: 'جارٍ تحميل القائمة',
        add: 'أضف {name} إلى السلة',
        inCart: 'في السلة {n}',
        from: 'يبدأ من {n}'
      },
      dish: {
        size: 'اختر الحجم',
        required: 'مطلوب',
        extras: 'إضافات',
        optional: 'اختياري',
        plus: '+{n}',
        qty: 'الكمية',
        more: 'زد الكمية',
        less: 'أنقص الكمية',
        note: 'ملاحظة للمطعم',
        notePh: 'مثلًا: بدون بصل، والصلصة جانبًا',
        add: 'أضف إلى السلة'
      },
      cartbar: ['عرض السلة', 'في السلة {n}'],
      cart: {
        title: 'السلة',
        addMore: 'أضف أطباقًا',
        remove: 'احذف {name}',
        deliver: 'التوصيل إلى',
        eta: 'يصل خلال {a}–{b} دقيقة',
        promo: ['رمز الخصم', 'اكتب الرمز', 'طبّق', 'وفّرت {n} بالرمز', 'هذا الرمز غير صالح. جرّب {code}.', 'أزل الرمز'],
        tip: ['إكرامية للمندوب', 'تذهب كاملة إلى مندوبك.', 'بدون'],
        pay: 'طريقة الدفع',
        options: 'خيارات الطلب',
        summary: [
          'المجموع',
          'رسوم التوصيل',
          'رسوم الخدمة',
          'الخصم',
          'الإكرامية',
          'الإجمالي',
          'شامل ضريبة القيمة المضافة {n}'
        ],
        min: 'أضف ما قيمته {n} لتصل إلى الحد الأدنى للطلب.',
        place: 'أرسل الطلب',
        placing: 'جارٍ إرسال طلبك…',
        empty: ['سلتك فارغة', 'أضف أطباقًا من مطعمك المفضل وستظهر هنا.', 'تصفّح المطاعم']
      },
      pays: [
        ['البطاقة البنكية', 'تنتهي بـ {n}'],
        ['محفظة الجوال', 'ادفع بلمسة واحدة'],
        ['رصيد سُفرة', 'المتاح {n}'],
        ['الدفع عند الاستلام', 'نقدًا أو بالبطاقة عند الباب']
      ],
      payTitle: 'اختر طريقة الدفع',
      track: {
        title: 'طلب {n}',
        map: 'خريطة الطلب: المطعم، ومندوب التوصيل، وموقعك',
        steps: [
          ['استلمنا طلبك', 'المطعم يراجع طلبك الآن'],
          ['يُحضَّر طلبك', '{name} يجهّز أطباقك'],
          ['في الطريق إليك', 'فهد يحمل طلبك إليك'],
          ['وصل طلبك', 'بالعافية! نتمنى أن يعجبك']
        ],
        eta: 'يصل خلال',
        unit: 'دقيقة',
        progress: 'مراحل الطلب',
        courier: ['فهد', 'مندوب التوصيل · دراجة نارية', 'ف'],
        call: 'اتصل بفهد',
        chat: 'راسل فهد',
        details: 'تفاصيل الطلب',
        rate: 'قيّم طلبك',
        rated: 'قيّمته {n} من {max}',
        home: 'العودة إلى الرئيسية',
        paid: 'الدفع: {name}'
      },
      call: ['الاتصال بفهد؟', 'سنصلك بالمندوب عبر رقم مخفي يحمي خصوصيتكما.', 'اتصال', 'إلغاء'],
      chat: {
        sub: 'يرد عادة خلال دقيقة',
        first: 'السلام عليكم، أنا فهد مندوب طلبك. سأوصله إليك فور تجهيزه.',
        quick: ['أنا عند الباب', 'اترك الطلب عند الباب', 'كم باقي وتوصل؟'],
        replies: ['أبشر، دقائق وأكون عندك.', 'تم، سأتركه عند الباب وأرسل لك صورة.', 'تقريبًا خمس دقائق إن شاء الله.'],
        ph: 'اكتب رسالة',
        send: 'أرسل',
        label: 'المحادثة مع المندوب',
        typing: 'فهد يكتب…'
      },
      rate: {
        title: 'كيف كان طلبك؟',
        sub: 'رأيك يساعد {name} ويساعدنا.',
        words: ['اختر عدد النجوم', 'سيئ', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'],
        star: '{n} من {max}',
        label: 'التقييم بالنجوم',
        tags: ['أكل لذيذ', 'وصل ساخنًا', 'تغليف مرتّب', 'مندوب لطيف', 'في الوقت'],
        tagsLabel: 'ما الذي أعجبك؟',
        note: 'أخبرنا أكثر (اختياري)',
        send: 'أرسل التقييم',
        later: 'لاحقًا'
      },
      orders: {
        title: 'الطلبات',
        active: 'الطلب الحالي',
        past: 'الطلبات السابقة',
        delivered: 'تم التوصيل',
        reorder: 'أعد الطلب',
        rate: 'قيّم',
        track: 'تتبّع الطلب',
        days: ['اليوم', 'أمس', 'الخميس', 'الإثنين'],
        empty: ['لا طلبات بعد', 'ستظهر طلباتك هنا بعد أول طلب.'],
        hide: 'إخفاء'
      },
      favs: {
        title: 'المفضلة',
        empty: ['لا مطاعم مفضلة بعد', 'اضغط القلب في أي مطعم ليظهر هنا.', 'تصفّح المطاعم']
      },
      account: {
        title: 'حسابي',
        name: 'نورة العتيبي',
        initial: 'ن',
        rows: ['عناويني', 'طرق الدفع', 'رصيد سُفرة'],
        prefsTitle: 'التفضيلات',
        prefs: [
          ['تحديثات الطلب', 'تنبيه عند كل مرحلة من طلبك'],
          ['العروض والخصومات', 'عروض المطاعم القريبة منك'],
          ['بدون أدوات مائدة', 'نقلّل البلاستيك في طلباتك']
        ],
        help: 'المساعدة والدعم',
        signout: 'تسجيل الخروج',
        version: 'الإصدار {n}',
        outAlert: ['تسجيل الخروج؟', 'ستحتاج إلى رقم جوالك لتدخل مرة أخرى.', 'خروج', 'إلغاء']
      },
      out: ['سجّل دخولك', 'تابع طلباتك وعناوينك المحفوظة ورصيدك.', 'تسجيل الدخول'],
      addr: {
        title: 'عنوان التوصيل',
        saved: 'العناوين المحفوظة',
        list: [
          ['المنزل', 'حي النرجس، شارع الأمير سعود بن محمد'],
          ['العمل', 'طريق الملك فهد، برج الأعمال'],
          ['بيت أهلي', 'حي الملقا، شارع أنس بن مالك']
        ],
        add: 'أضف عنوانًا جديدًا',
        newTitle: 'عنوان جديد',
        kindLabel: 'نوع العنوان',
        kinds: ['المنزل', 'العمل', 'أخرى'],
        district: 'الحي',
        districtPh: 'مثلًا: حي الياسمين',
        details: 'الشارع والمبنى',
        detailsPh: 'مثلًا: شارع الثمامة، بجانب المسجد',
        need: 'اكتب اسم الحي ليصل المندوب إليك.',
        pin: 'ثبّتنا الدبوس على موقعك الحالي',
        save: 'احفظ العنوان'
      },
      newCart: ['تبدأ سلة جديدة؟', 'في سلتك أطباق من {name}. إضافة هذا تُفرغ السلة أولًا.', 'سلة جديدة', 'إلغاء'],
      banner: {
        added: 'أضيف {name} إلى السلة',
        removed: 'حُذف {name} من السلة',
        fresh: 'بدأت سلة جديدة من {name}',
        promo: 'جهّزنا الرمز {code} في سلتك',
        placed: 'استلم {name} طلبك',
        preparing: '{name} يحضّر طلبك الآن',
        way: 'فهد في الطريق إليك',
        delivered: 'وصل طلبك. بالعافية!',
        rated: 'شكرًا لتقييمك',
        addr: 'سنوصل طلباتك إلى {name}',
        reorder: 'أضفنا طلبك من {name} إلى السلة',
        fav: 'أضيف {name} إلى المفضلة',
        unfav: 'أزيل {name} من المفضلة',
        calling: 'جارٍ الاتصال بفهد…',
        out: 'سجّلت خروجك',
        in: 'أهلًا بعودتك يا نورة',
        pay: 'ستدفع عبر {name}',
        help: 'سيتواصل معك فريق الدعم خلال دقائق',
        hidden: 'أُخفي طلب {name} من السجل',
        synced: 'المطاعم وطلباتك محدّثة'
      }
    },
    en: {
      app: 'Sufra',
      now: 'now',
      undo: 'Undo',
      close: 'Close',
      back: 'Back',
      join: ', ',
      free: 'Free',
      minutes: '{a}–{b} min',
      km: '{n} km',
      rating: 'Rated {n} out of {max}',
      reviews: '({n})',
      tabs: ['Home', 'Orders', 'Favourites', 'Account'],
      home: {
        hello: 'Good evening, Noura',
        sub: 'What are you craving today?',
        deliver: 'Deliver to',
        addrKey: 'Delivery address: {name}. Change it',
        me: 'Account',
        search: 'Search restaurants or dishes',
        clear: 'Clear the search',
        cancel: 'Cancel',
        cats: 'Categories',
        offers: 'Offers',
        dot: 'Offer {n} of {total}',
        prev: 'Previous',
        next: 'Next',
        near: 'Near you',
        fast: 'Fastest delivery',
        all: 'All restaurants',
        sortLabel: 'Sort restaurants',
        sorts: ['Suggested', 'Top rated', 'Fastest', 'Nearest'],
        filtered: 'Category: {name}',
        unfilter: 'Remove the category',
        none: ['No restaurants in this category right now', 'Try another category.'],
        last: ['Your last order', 'Reorder'],
        live: ['Your order from {name}', 'Arriving in {n} min', 'Track your order']
      },
      results: ['Restaurants', 'Dishes', 'No results for “{q}”', 'Try another dish or restaurant name.'],
      cats: ['Mandi', 'Burgers', 'Shawarma', 'Home-style', 'Coffee', 'Sweets', 'Pies', 'Seafood', 'Grills', 'Juices'],
      banners: [
        ['{p} off your order', 'Use the code {code} in your cart', 'Copy the code'],
        ['Free delivery', 'From Hejaz Pies all week long', 'Order now'],
        ['New near you', 'Sabah Coffee: specialty coffee and sweets', 'Try it']
      ],
      tags: ['Popular', 'New', 'Free delivery'],
      favKey: 'Save {name} to favourites',
      fee: 'Delivery {n}',
      rests: [
        ['Al Deerah Mandi', 'Mandi and madhbi · Grills', 'D'],
        ['Hara Burger', 'Burgers · Fast food', 'H'],
        ['The Corner Shawarma', 'Shawarma · Sandwiches', 'C'],
        ['Grandma’s Kitchen', 'Home-style dishes · Breakfast', 'G'],
        ['Sabah Coffee', 'Specialty coffee · Sweets', 'S'],
        ['Jeddah Sea', 'Seafood', 'J'],
        ['Reem Sweets', 'Luqaimat · Kunafa', 'R'],
        ['Hejaz Pies', 'Pies · Mutabbaq · Breakfast', 'P']
      ],
      menus: [
        {
          sections: ['Popular', 'Mandi', 'Sides', 'Drinks'],
          dishes: [
            ['Chicken mandi', 'Chicken smoked in a clay oven, on spiced basmati rice'],
            ['Lamb madhbi', 'Lamb grilled on hot stone, with white rice'],
            ['Lamb mandi', 'Tender lamb slow-cooked over mandi rice'],
            ['Chicken kabsa', 'Rice with tomato and spices, chicken and nuts'],
            ['Daqoos salsa', 'Tomato, chili and coriander, served with mandi'],
            ['Lamb soup', 'Lamb broth with vermicelli and dried lime'],
            ['Laban', 'Fresh cold buttermilk'],
            ['Mint tea', 'A pot of black tea with fresh mint']
          ]
        },
        {
          sections: ['Popular', 'Burgers', 'Sides', 'Drinks'],
          dishes: [
            ['Hara burger', 'Grilled beef, cheddar, caramelised onion and Hara sauce'],
            ['Crispy chicken burger', 'Crispy chicken breast, lettuce and spicy mayo'],
            ['Mushroom burger', 'Beef, sautéed mushrooms and Swiss cheese'],
            ['Classic burger', 'Beef, lettuce, tomato and pickles'],
            ['Cheese fries', 'Crispy fries with hot cheese sauce'],
            ['Onion rings', 'Crispy onion rings with ranch dip'],
            ['Vanilla milkshake', 'Vanilla ice cream and fresh milk'],
            ['Mint lemonade', 'Fresh lemon, mint and crushed ice']
          ]
        },
        {
          sections: ['Popular', 'Shawarma', 'Meals', 'Drinks'],
          dishes: [
            ['Chicken shawarma roll', 'Thin saj bread, marinated chicken, garlic sauce and pickles'],
            ['Arabic shawarma plate', 'Sliced shawarma with fries, garlic sauce and pickles'],
            ['Beef shawarma', 'Marinated beef, tahini, parsley and tomato'],
            ['Cheesy chicken shawarma', 'Marinated chicken with melted mozzarella'],
            ['Family mixed meal', 'Shawarma, kebab and shish tawook for four'],
            ['Falafel', 'Crispy falafel with tahini and vegetables'],
            ['Ayran', 'Cold salted yogurt drink'],
            ['Orange juice', 'Fresh oranges, squeezed to order']
          ]
        },
        {
          sections: ['Popular', 'Classics', 'Breakfast', 'Sweets'],
          dishes: [
            ['Jareesh', 'Cracked wheat cooked with laban, topped with fried onion'],
            ['Margoog', 'Thin dough in a lamb and vegetable stew'],
            ['Saleeg', 'Rice cooked with milk and broth, with chicken'],
            ['Gursan', 'Thin bread torn into a vegetable stew'],
            ['Shakshuka', 'Eggs with tomato, onion and peppers'],
            ['Foul and tamees', 'Fava beans with cumin and olive oil, with tamees bread'],
            ['Kleija', 'Qassim cookies with cardamom and dates'],
            ['Masoub', 'Bread with banana, honey and cream']
          ]
        },
        {
          sections: ['Popular', 'Coffee', 'Iced', 'Sweets'],
          dishes: [
            ['Saudi coffee', 'A dallah of coffee with cardamom and saffron, with dates'],
            ['Saffron latte', 'Espresso, steamed milk and saffron'],
            ['Pour-over coffee', 'Hand-roasted Ethiopian beans'],
            ['Cortado', 'Double espresso with a little milk'],
            ['Iced latte', 'Espresso and cold milk over ice'],
            ['Iced hibiscus', 'Hibiscus steeped with mint and lemon'],
            ['Stuffed sukkari dates', 'Sukkari dates stuffed with almonds and tahini'],
            ['Date cake', 'Soft date cake with caramel sauce']
          ]
        },
        {
          sections: ['Popular', 'Fish', 'Shrimp', 'Sides'],
          dishes: [
            ['Hamour sayadiyah', 'Fried hamour on onion sayadiyah rice'],
            ['Fried fish', 'Fresh fish from the Jeddah market in our house spices'],
            ['Baked fish', 'Oven-baked fish with vegetables and lemon'],
            ['Spicy grilled fish', 'Charcoal-grilled fish in hot spices'],
            ['Fried shrimp', 'Crispy shrimp with cocktail sauce'],
            ['Shrimp curry', 'Shrimp in curry and coconut milk'],
            ['Sayadiyah rice', 'Brown rice with caramelised onion and spices'],
            ['Tahini salad', 'Tahini with lemon and parsley']
          ]
        },
        {
          sections: ['Popular', 'Luqaimat', 'Kunafa', 'Drinks'],
          dishes: [
            ['Luqaimat with date syrup', 'Crispy golden dumplings with date syrup and sesame'],
            ['Cream kunafa', 'Crunchy kunafa filled with cream, topped with pistachio'],
            ['Chocolate luqaimat', 'Luqaimat with Belgian chocolate sauce'],
            ['Saffron luqaimat', 'Luqaimat in saffron and cardamom syrup'],
            ['Nabulsi kunafa', 'Fine kunafa with cheese and syrup'],
            ['Cream basbousa', 'Soft semolina cake filled with cream'],
            ['Karak tea', 'Tea with milk, cardamom and saffron'],
            ['Saffron milk', 'Warm milk with saffron and honey']
          ]
        },
        {
          sections: ['Popular', 'Pies', 'Mutabbaq', 'Breakfast'],
          dishes: [
            ['Cheese and zaatar pie', 'Soft dough with white cheese and zaatar'],
            ['Meat mutabbaq', 'Crisp layers filled with minced meat and egg'],
            ['Spinach pie', 'Spinach with onion, sumac and lemon'],
            ['Labneh and honey pie', 'Creamy labneh with sidr honey'],
            ['Banana mutabbaq', 'Banana and sweet milk in crisp layers'],
            ['Egg mutabbaq', 'Egg, leek and Hejazi spices'],
            ['Foul with ghee', 'Slow-cooked fava beans with ghee and cumin'],
            ['Tamees', 'Hot tamees bread from the clay oven']
          ]
        }
      ],
      opts: [
        { sizes: ['For one', 'For two', 'Family'], extras: ['Extra rice', 'Daqoos salsa', 'Green salad', 'Laban'] },
        { sizes: ['Single', 'Double'], extras: ['Extra cheese', 'Fries', 'Jalapeños', 'Soft drink'] },
        { sizes: ['Regular', 'Large'], extras: ['Extra garlic sauce', 'Fries inside', 'Cheese', 'Extra pickles'] },
        { sizes: ['Small', 'Medium', 'Large'], extras: ['Espresso shot', 'Oat milk', 'No sugar', 'Whipped cream'] },
        {
          sizes: ['Small box', 'Large box'],
          extras: ['Extra date syrup', 'Chocolate sauce', 'Toasted sesame', 'Cream']
        },
        { sizes: ['Regular', 'Large'], extras: ['Extra cheese', 'Egg', 'Zaatar', 'Honey'] },
        { sizes: ['Half kilo', 'One kilo'], extras: ['Sayadiyah rice', 'Tahini', 'Bread', 'Salad'] },
        { sizes: ['Single', 'Family'], extras: ['Wild ghee', 'Fried onion', 'Tamees bread', 'Laban'] },
        { sizes: ['Small', 'Medium', 'Large'], extras: ['Extra ice', 'No sugar', 'Mint', 'Honey'] }
      ],
      rest: {
        open: 'Open now',
        min: 'Minimum {n}',
        facts: ['Rating', 'Delivers in', 'Delivery fee'],
        sections: 'Menu sections',
        loading: 'Loading the menu',
        add: 'Add {name} to the cart',
        inCart: '{n} in the cart',
        from: 'From {n}'
      },
      dish: {
        size: 'Choose a size',
        required: 'Required',
        extras: 'Extras',
        optional: 'Optional',
        plus: '+{n}',
        qty: 'Quantity',
        more: 'More',
        less: 'Fewer',
        note: 'Note for the restaurant',
        notePh: 'For example: no onion, sauce on the side',
        add: 'Add to cart'
      },
      cartbar: ['View cart', '{n} in the cart'],
      cart: {
        title: 'Cart',
        addMore: 'Add dishes',
        remove: 'Remove {name}',
        deliver: 'Deliver to',
        eta: 'Arrives in {a}–{b} min',
        promo: [
          'Promo code',
          'Enter the code',
          'Apply',
          'You saved {n} with the code',
          'This code is not valid. Try {code}.',
          'Remove the code'
        ],
        tip: ['Tip for the courier', 'All of it goes to your courier.', 'None'],
        pay: 'Payment method',
        options: 'Order options',
        summary: ['Subtotal', 'Delivery fee', 'Service fee', 'Discount', 'Tip', 'Total', 'Includes VAT of {n}'],
        min: 'Add {n} more to reach the minimum order.',
        place: 'Place order',
        placing: 'Sending your order…',
        empty: [
          'Your cart is empty',
          'Add dishes from your favourite restaurant and they will show here.',
          'Browse restaurants'
        ]
      },
      pays: [
        ['Bank card', 'Ending in {n}'],
        ['Phone wallet', 'Pay with one tap'],
        ['Sufra credit', '{n} available'],
        ['Pay on delivery', 'Cash or card at the door']
      ],
      payTitle: 'Choose a payment method',
      track: {
        title: 'Order {n}',
        map: 'Order map: the restaurant, the courier and your place',
        steps: [
          ['Order received', 'The restaurant is checking your order'],
          ['Being prepared', '{name} is preparing your food'],
          ['On the way', 'Fahad is bringing your order'],
          ['Delivered', 'Enjoy your meal! We hope you like it']
        ],
        eta: 'Arriving in',
        unit: 'min',
        progress: 'Order progress',
        courier: ['Fahad', 'Courier · Motorbike', 'F'],
        call: 'Call Fahad',
        chat: 'Message Fahad',
        details: 'Order details',
        rate: 'Rate your order',
        rated: 'You rated it {n} of {max}',
        home: 'Back to Home',
        paid: 'Paid with: {name}'
      },
      call: ['Call Fahad?', 'We connect you through a hidden number that keeps you both private.', 'Call', 'Cancel'],
      chat: {
        sub: 'Usually replies within a minute',
        first: 'Hello, I am Fahad, your courier. I will bring your order as soon as it is ready.',
        quick: ['I am at the door', 'Leave it at the door', 'How long until you arrive?'],
        replies: [
          'Sure, I will be there in a few minutes.',
          'Done, I will leave it at the door and send you a photo.',
          'About five minutes.'
        ],
        ph: 'Write a message',
        send: 'Send',
        label: 'Chat with the courier',
        typing: 'Fahad is typing…'
      },
      rate: {
        title: 'How was your order?',
        sub: 'Your opinion helps {name} and us.',
        words: ['Choose the stars', 'Bad', 'Fair', 'Good', 'Very good', 'Excellent'],
        star: '{n} of {max}',
        label: 'Star rating',
        tags: ['Tasty food', 'Arrived hot', 'Neat packing', 'Kind courier', 'On time'],
        tagsLabel: 'What did you like?',
        note: 'Tell us more (optional)',
        send: 'Send rating',
        later: 'Later'
      },
      orders: {
        title: 'Orders',
        active: 'Current order',
        past: 'Past orders',
        delivered: 'Delivered',
        reorder: 'Reorder',
        rate: 'Rate',
        track: 'Track the order',
        days: ['Today', 'Yesterday', 'Thursday', 'Monday'],
        empty: ['No orders yet', 'Your orders will show here after the first one.'],
        hide: 'Hide'
      },
      favs: {
        title: 'Favourites',
        empty: [
          'No favourite restaurants yet',
          'Tap the heart on any restaurant to keep it here.',
          'Browse restaurants'
        ]
      },
      account: {
        title: 'Account',
        name: 'Noura Alotaibi',
        initial: 'N',
        rows: ['My addresses', 'Payment methods', 'Sufra credit'],
        prefsTitle: 'Preferences',
        prefs: [
          ['Order updates', 'A notice at every step of your order'],
          ['Offers and discounts', 'Deals from restaurants near you'],
          ['No cutlery', 'Less plastic in your orders']
        ],
        help: 'Help and support',
        signout: 'Sign out',
        version: 'Version {n}',
        outAlert: ['Sign out?', 'You will need your mobile number to sign in again.', 'Sign out', 'Cancel']
      },
      out: ['Sign in', 'Follow your orders, saved addresses and credit.', 'Sign in'],
      addr: {
        title: 'Delivery address',
        saved: 'Saved addresses',
        list: [
          ['Home', 'Al Narjis, Prince Saud bin Mohammed St'],
          ['Work', 'King Fahd Rd, Business Tower'],
          ['Family home', 'Al Malqa, Anas bin Malik St']
        ],
        add: 'Add a new address',
        newTitle: 'New address',
        kindLabel: 'Address type',
        kinds: ['Home', 'Work', 'Other'],
        district: 'District',
        districtPh: 'For example: Al Yasmin',
        details: 'Street and building',
        detailsPh: 'For example: Al Thumamah St, next to the mosque',
        need: 'Enter the district so the courier can find you.',
        pin: 'We pinned your current location',
        save: 'Save the address'
      },
      newCart: [
        'Start a new cart?',
        'Your cart has dishes from {name}. Adding this empties the cart first.',
        'New cart',
        'Cancel'
      ],
      banner: {
        added: '{name} added to the cart',
        removed: '{name} removed from the cart',
        fresh: 'A new cart from {name}',
        promo: 'The code {code} is ready in your cart',
        placed: '{name} received your order',
        preparing: '{name} is preparing your order',
        way: 'Fahad is on the way to you',
        delivered: 'Your order has arrived. Enjoy!',
        rated: 'Thanks for your rating',
        addr: 'We will deliver to {name}',
        reorder: 'Your order from {name} is in the cart',
        fav: '{name} saved to favourites',
        unfav: '{name} removed from favourites',
        calling: 'Calling Fahad…',
        out: 'You signed out',
        in: 'Welcome back, Noura',
        pay: 'You will pay with {name}',
        help: 'Our support team will contact you in a few minutes',
        hidden: 'The order from {name} is hidden from your history',
        synced: 'Restaurants and orders are up to date'
      }
    }
  };

  // Past orders at the start: [dish, size, extras, qty] per line.
  function pastOrders() {
    return [
      {
        id: ORDER_NO - 6,
        rest: 0,
        lines: [
          { id: 0, dish: 0, size: 1, extras: [1], qty: 1, note: '' },
          { id: 0, dish: 6, size: 0, extras: [], qty: 2, note: '' }
        ],
        tip: 1,
        promo: false,
        day: 1,
        rating: 5
      },
      {
        id: ORDER_NO - 22,
        rest: 4,
        lines: [
          { id: 0, dish: 1, size: 1, extras: [], qty: 2, note: '' },
          { id: 0, dish: 6, size: 0, extras: [], qty: 1, note: '' }
        ],
        tip: 0,
        promo: false,
        day: 2,
        rating: 0
      },
      {
        id: ORDER_NO - 53,
        rest: 1,
        lines: [
          { id: 0, dish: 0, size: 1, extras: [0, 1], qty: 1, note: '' },
          { id: 0, dish: 4, size: 0, extras: [], qty: 1, note: '' }
        ],
        tip: 2,
        promo: false,
        day: 3,
        rating: 4
      }
    ];
  }

  function start() {
    return {
      tab: 0,
      stack: [],
      sheet: null,
      alert: null,
      q: '',
      cat: -1,
      sort: 0,
      favs: [0, 4],
      addr: 0,
      addrs: [
        { ref: 0, kind: 0 },
        { ref: 1, kind: 1 },
        { ref: 2, kind: 2 }
      ],
      cart: { rest: -1, lines: [] },
      seq: 1,
      promo: '',
      promoOn: false,
      promoBad: false,
      tip: 1,
      pay: 0,
      placing: false,
      order: null,
      orderSeq: 1,
      orders: pastOrders(),
      seen: [],
      section: 0,
      banner: 0,
      bannerSeq: 0,
      bannerKind: '',
      bannerRef: null,
      bannerOut: false,
      undo: null,
      prefs: { updates: true, offers: false, cutlery: true },
      out: false,
      ret: null,
      fx: null
    };
  }

  /* ---------------------------------------------------------------- styles */

  // The food is drawn with the identity's colors: its amber (warning) for bread, rice and coffee, its green for
  // herbs, its red for tomato, the light end of its neutral scale for plates and cream.
  var C = {
    plate: 'var(--color-neutral-50)',
    rim: 'color-mix(in srgb, var(--color-neutral-200) 55%, var(--color-neutral-50))',
    shade: 'color-mix(in srgb, var(--color-neutral-950) 30%, transparent)',
    cream: 'color-mix(in srgb, var(--color-warning) 12%, var(--color-neutral-50))',
    rice: 'color-mix(in srgb, var(--color-warning) 26%, var(--color-neutral-50))',
    gold: 'color-mix(in srgb, var(--color-warning) 60%, var(--color-neutral-50))',
    crust: 'var(--color-warning)',
    brown: 'color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-900))',
    dark: 'color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-950))',
    green: 'var(--color-success)',
    leaf: 'color-mix(in srgb, var(--color-success) 70%, var(--color-neutral-50))',
    tomato: 'color-mix(in srgb, var(--color-danger) 80%, var(--color-warning))',
    juice: 'color-mix(in srgb, var(--color-warning) 55%, var(--color-danger))',
    lemon: 'color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-50))',
    glass: 'color-mix(in srgb, var(--color-neutral-50) 50%, transparent)'
  };
  function A(kind, part, css) {
    return '.dl-art[data-art="' + kind + '"] .dl-p' + part + ' { ' + css + ' }';
  }
  function dots(color, size, at) {
    return 'radial-gradient(circle, ' + color + ' 0 30%, transparent 34%) ' + (at || '0 0') + ' / ' + size + ' ' + size;
  }
  var PLATE =
    'inset: 0; border-radius: 50%; background: radial-gradient(circle, ' +
    C.plate +
    ' 0 55%, ' +
    C.rim +
    ' 57%, ' +
    C.plate +
    ' 64%, ' +
    C.rim +
    ' 100%); box-shadow: 0 4cqmin 8cqmin -3cqmin ' +
    C.shade +
    ';';
  var BALL =
    'border-radius: 50%; background: radial-gradient(circle at 35% 30%, ' +
    C.cream +
    ', ' +
    C.gold +
    ' 45%, ' +
    C.crust +
    ' 100%); box-shadow: 0 1.5cqmin 2.5cqmin -1cqmin ' +
    C.shade +
    ';';
  var DATE =
    'border-radius: 50%; background: radial-gradient(circle at 35% 28%, ' +
    C.crust +
    ', ' +
    C.brown +
    ' 55%, ' +
    C.dark +
    ' 100%);';
  var LEMON =
    'border-radius: 50%; background: repeating-conic-gradient(' +
    C.lemon +
    ' 0 10%, ' +
    C.plate +
    ' 10% 12.5%); box-shadow: inset 0 0 0 1.5cqmin ' +
    C.gold +
    ';';

  var ART = [
    '.dl-art { position: relative; display: block; overflow: hidden; container-type: size; }',
    '.dl-food { position: absolute; inset-block-start: 9%; inset-inline: 0; block-size: 82%; aspect-ratio: 1; margin-inline: auto; }',
    '.dl-p { position: absolute; display: block; }',
    // rice: mandi and kabsa on a plate
    A('rice', 1, PLATE),
    A(
      'rice',
      2,
      'inset-block: 16% 18%; inset-inline: 14%; border-radius: 50%; background: ' +
        dots(C.cream, '12%') +
        ', radial-gradient(circle at 40% 35%, ' +
        C.cream +
        ', ' +
        C.rice +
        ' 55%, ' +
        C.gold +
        ');'
    ),
    A(
      'rice',
      3,
      'inset-block: 23% 40%; inset-inline: 27% 31%; border-radius: 48% 52% 44% 56% / 55% 50% 50% 45%; background: radial-gradient(circle at 35% 30%, ' +
        C.gold +
        ', ' +
        C.crust +
        ' 55%, ' +
        C.brown +
        '); rotate: -14deg; box-shadow: 0 1.5cqmin 3cqmin ' +
        C.shade +
        ';'
    ),
    A(
      'rice',
      4,
      'inset-block: 43% 25%; inset-inline: 47% 19%; border-radius: 50% 45% 55% 50%; background: radial-gradient(circle at 35% 30%, ' +
        C.gold +
        ', ' +
        C.crust +
        ' 60%, ' +
        C.brown +
        '); rotate: 22deg;'
    ),
    A('rice', 5, 'inset-block: 60% 22%; inset-inline: 22% 56%; background: ' + dots(C.green, '50%') + ';'),
    // grill: skewers on rice
    A('grill', 1, PLATE),
    A(
      'grill',
      2,
      'inset: 18%; border-radius: 50%; background: ' +
        dots(C.cream, '12%') +
        ', radial-gradient(circle at 40% 40%, ' +
        C.cream +
        ', ' +
        C.rice +
        ');'
    ),
    A(
      'grill',
      3,
      'inset-block: 34% 52%; inset-inline: 6%; border-radius: 3cqmin; rotate: -18deg; background: linear-gradient(90deg, transparent 0 6%, ' +
        C.brown +
        ' 6% 20%, transparent 20% 23%, ' +
        C.crust +
        ' 23% 37%, transparent 37% 40%, ' +
        C.tomato +
        ' 40% 50%, transparent 50% 53%, ' +
        C.brown +
        ' 53% 67%, transparent 67% 70%, ' +
        C.crust +
        ' 70% 84%, transparent 84%), linear-gradient(transparent 44%, ' +
        C.dark +
        ' 44% 56%, transparent 56%);'
    ),
    A(
      'grill',
      4,
      'inset-block: 52% 34%; inset-inline: 8%; border-radius: 3cqmin; rotate: -18deg; background: linear-gradient(90deg, transparent 0 8%, ' +
        C.crust +
        ' 8% 22%, transparent 22% 25%, ' +
        C.brown +
        ' 25% 39%, transparent 39% 42%, ' +
        C.leaf +
        ' 42% 50%, transparent 50% 53%, ' +
        C.crust +
        ' 53% 67%, transparent 67% 70%, ' +
        C.brown +
        ' 70% 84%, transparent 84%), linear-gradient(transparent 44%, ' +
        C.dark +
        ' 44% 56%, transparent 56%);'
    ),
    A('grill', 5, 'inset-block: 70% 14%; inset-inline: 30% 40%; background: ' + dots(C.green, '34%') + ';'),
    // burger: a side view
    A(
      'burger',
      1,
      'inset-block: 14% 52%; inset-inline: 12%; border-radius: 50% 50% 16% 16% / 90% 90% 22% 22%; background: ' +
        dots(C.cream, '16%', '4% 10%') +
        ', radial-gradient(circle at 40% 20%, ' +
        C.gold +
        ', ' +
        C.crust +
        ' 75%);'
    ),
    A(
      'burger',
      2,
      'inset-block: 46% 45%; inset-inline: 8%; border-radius: 50%; background: radial-gradient(circle at 10% 50%, ' +
        C.leaf +
        ' 0 30%, transparent 32%) 0 0 / 16% 100%, ' +
        C.green +
        ';'
    ),
    A(
      'burger',
      3,
      'inset-block: 52% 40%; inset-inline: 11%; clip-path: polygon(0 0, 100% 0, 92% 100%, 70% 40%, 40% 100%, 18% 40%, 6% 100%); background: ' +
        C.gold +
        ';'
    ),
    A(
      'burger',
      4,
      'inset-block: 56% 28%; inset-inline: 10%; border-radius: 4cqmin; background: radial-gradient(circle at 30% 30%, ' +
        C.brown +
        ', ' +
        C.dark +
        ');'
    ),
    A(
      'burger',
      5,
      'inset-block: 71% 14%; inset-inline: 13%; border-radius: 12% 12% 40% 40% / 20% 20% 80% 80%; background: linear-gradient(' +
        C.gold +
        ', ' +
        C.crust +
        ');'
    ),
    // fries in a carton
    A(
      'fries',
      1,
      'inset-block: 10% 40%; inset-inline: 26%; background: repeating-linear-gradient(90deg, ' +
        C.gold +
        ' 0 9%, ' +
        C.lemon +
        ' 9% 11%, transparent 11% 14%); clip-path: polygon(0 30%, 12% 8%, 26% 22%, 40% 0, 56% 18%, 70% 4%, 86% 20%, 100% 10%, 100% 100%, 0 100%);'
    ),
    A(
      'fries',
      2,
      'inset-block: 42% 8%; inset-inline: 20%; clip-path: polygon(0 0, 100% 0, 88% 100%, 12% 100%); background: linear-gradient(160deg, ' +
        C.tomato +
        ', color-mix(in srgb, var(--color-danger) 70%, var(--color-neutral-950)));'
    ),
    A(
      'fries',
      3,
      'inset-block: 58% 22%; inset-inline: 40%; border-radius: 50%; background: ' + C.plate + '; opacity: 0.85;'
    ),
    // wrap: a shawarma roll in paper
    A(
      'wrap',
      1,
      'inset-block: 6% 10%; inset-inline: 33%; border-radius: 40% 40% 12% 12% / 22% 22% 8% 8%; rotate: -32deg; background: repeating-linear-gradient(170deg, transparent 0 13%, ' +
        C.crust +
        ' 13% 15%), linear-gradient(90deg, ' +
        C.gold +
        ', ' +
        C.cream +
        ' 50%, ' +
        C.gold +
        ');'
    ),
    A(
      'wrap',
      2,
      'inset-block: 50% 6%; inset-inline: 30%; border-radius: 6% 6% 14% 14%; rotate: -32deg; translate: 10% -6%; background: linear-gradient(90deg, ' +
        C.plate +
        ', ' +
        C.rim +
        '); box-shadow: 0 2cqmin 4cqmin -2cqmin ' +
        C.shade +
        ';'
    ),
    A(
      'wrap',
      3,
      'inset-block: 6% 76%; inset-inline: 33% 47%; border-radius: 50%; background: ' +
        dots(C.tomato, '45%') +
        ', ' +
        dots(C.leaf, '40%', '30% 40%') +
        ', ' +
        C.cream +
        ';'
    ),
    A(
      'wrap',
      4,
      'inset-block: 2% 82%; inset-inline: 46% 30%; border-radius: 50%; background: ' +
        dots(C.leaf, '45%') +
        ', ' +
        C.cream +
        ';'
    ),
    // bowl: soup, jareesh, curry
    A('bowl', 1, PLATE),
    A(
      'bowl',
      2,
      'inset: 14%; border-radius: 50%; background: radial-gradient(circle, transparent 0 62%, color-mix(in srgb, var(--color-secondary) 55%, var(--color-neutral-50)) 64% 100%);'
    ),
    A(
      'bowl',
      3,
      'inset: 22%; border-radius: 50%; background: radial-gradient(circle at 40% 35%, ' +
        C.cream +
        ', ' +
        C.gold +
        ' 70%, ' +
        C.crust +
        ');'
    ),
    A(
      'bowl',
      4,
      'inset: 32%; border-radius: 50%; background: ' +
        dots(C.brown, '30%') +
        ', ' +
        dots(C.green, '26%', '40% 30%') +
        ';'
    ),
    // salad
    A('salad', 1, PLATE),
    A(
      'salad',
      2,
      'inset: 14%; border-radius: 50%; background: radial-gradient(circle at 30% 35%, ' +
        C.leaf +
        ' 0 16%, transparent 17%), radial-gradient(circle at 65% 30%, ' +
        C.green +
        ' 0 18%, transparent 19%), radial-gradient(circle at 55% 68%, ' +
        C.leaf +
        ' 0 20%, transparent 21%), radial-gradient(circle at 28% 66%, ' +
        C.green +
        ' 0 15%, transparent 16%), radial-gradient(circle at 50% 50%, ' +
        C.green +
        ', ' +
        C.leaf +
        ');'
    ),
    A('salad', 3, 'inset: 24%; border-radius: 50%; background: ' + dots(C.tomato, '34%') + ';'),
    A('salad', 4, 'inset: 40%; border-radius: 50%; background: ' + C.cream + '; opacity: 0.9;'),
    // cup: coffee and tea, a side view
    A(
      'cup',
      1,
      'inset-block: 74% 12%; inset-inline: 8%; border-radius: 50%; background: radial-gradient(circle, ' +
        C.rim +
        ' 0 40%, ' +
        C.plate +
        ' 42%); box-shadow: 0 2cqmin 4cqmin -2cqmin ' +
        C.shade +
        ';'
    ),
    A(
      'cup',
      2,
      'inset-block: 34% 20%; inset-inline: 22% 30%; border-radius: 6% 6% 42% 42% / 6% 6% 55% 55%; background: linear-gradient(90deg, ' +
        C.plate +
        ', ' +
        C.rim +
        ');'
    ),
    A(
      'cup',
      3,
      'inset-block: 29% 62%; inset-inline: 22% 30%; border-radius: 50%; background: radial-gradient(circle at 40% 40%, ' +
        C.gold +
        ', ' +
        C.brown +
        ' 70%); box-shadow: inset 0 0 0 1.2cqmin ' +
        C.plate +
        ';'
    ),
    A(
      'cup',
      4,
      'inset-block: 40% 38%; inset-inline: 66% 14%; border-radius: 50%; border: 3.5cqmin solid ' +
        C.rim +
        '; border-inline-start-color: transparent;'
    ),
    A(
      'cup',
      5,
      'inset-block: 6% 72%; inset-inline: 36% 44%; border-inline-start: 2.5cqmin solid ' +
        C.glass +
        '; border-radius: 50%;'
    ),
    // glass: juice, laban, milkshake
    A(
      'glass',
      1,
      'inset-block: 22% 8%; inset-inline: 30%; border-radius: 6% 6% 18% 18%; background: linear-gradient(' +
        C.glass +
        ' 0 18%, ' +
        C.juice +
        ' 18%); box-shadow: inset 0 0 0 1.4cqmin ' +
        C.glass +
        ', 0 3cqmin 5cqmin -3cqmin ' +
        C.shade +
        ';'
    ),
    A(
      'glass',
      2,
      'inset-block: 6% 50%; inset-inline: 50% 46%; rotate: 16deg; border-radius: 2cqmin; background: repeating-linear-gradient(' +
        C.tomato +
        ' 0 12%, ' +
        C.plate +
        ' 12% 24%);'
    ),
    A('glass', 3, 'inset-block: 16% 62%; inset-inline: 58% 20%; ' + LEMON),
    A('glass', 4, 'inset-block: 44% 18%; inset-inline: 36%; background: ' + dots(C.glass, '35%') + ';'),
    // balls: luqaimat and falafel
    A('balls', 1, PLATE),
    A('balls', 2, 'inset-block: 22% 52%; inset-inline: 22% 52%; ' + BALL),
    A('balls', 3, 'inset-block: 20% 54%; inset-inline: 50% 24%; ' + BALL),
    A('balls', 4, 'inset-block: 44% 30%; inset-inline: 16% 58%; ' + BALL),
    A('balls', 5, 'inset-block: 42% 32%; inset-inline: 40% 34%; ' + BALL),
    A('balls', 6, 'inset-block: 46% 28%; inset-inline: 62% 12%; ' + BALL),
    A(
      'balls',
      7,
      'inset-block: 28% 30%; inset-inline: 24%; border-radius: 50%; border-block-start: 2cqmin solid ' +
        C.dark +
        '; rotate: 14deg; opacity: 0.8;'
    ),
    // cake: kunafa, basbousa
    A('cake', 1, PLATE),
    A(
      'cake',
      2,
      'inset: 15%; border-radius: 50%; background: repeating-radial-gradient(circle, ' +
        C.gold +
        ' 0 3%, ' +
        C.crust +
        ' 3% 5%), ' +
        C.gold +
        '; box-shadow: inset 0 0 0 2cqmin ' +
        C.crust +
        ';'
    ),
    A('cake', 3, 'inset: 36%; border-radius: 50%; background: ' + dots(C.leaf, '30%') + ', ' + C.cream + ';'),
    A(
      'cake',
      4,
      'inset: 15%; border-radius: 50%; background: linear-gradient(transparent 49%, ' +
        C.brown +
        ' 49% 51%, transparent 51%), linear-gradient(90deg, transparent 49%, ' +
        C.brown +
        ' 49% 51%, transparent 51%); opacity: 0.45;'
    ),
    // dates
    A('dates', 1, PLATE),
    A('dates', 2, 'inset-block: 22% 50%; inset-inline: 28% 52%; rotate: 30deg; ' + DATE),
    A('dates', 3, 'inset-block: 24% 48%; inset-inline: 52% 28%; rotate: -24deg; ' + DATE),
    A('dates', 4, 'inset-block: 44% 28%; inset-inline: 20% 60%; rotate: -10deg; ' + DATE),
    A('dates', 5, 'inset-block: 46% 26%; inset-inline: 42% 38%; rotate: 12deg; ' + DATE),
    A('dates', 6, 'inset-block: 42% 30%; inset-inline: 62% 18%; rotate: 40deg; ' + DATE),
    // pie: fatayer and mutabbaq on a board
    A(
      'pie',
      1,
      'inset: 6%; border-radius: 18%; rotate: 8deg; background: repeating-linear-gradient(90deg, ' +
        C.brown +
        ' 0 2%, ' +
        C.crust +
        ' 2% 12%); box-shadow: 0 4cqmin 8cqmin -3cqmin ' +
        C.shade +
        ';'
    ),
    A(
      'pie',
      2,
      'inset-block: 16% 40%; inset-inline: 14% 42%; border-radius: 14%; rotate: 45deg; background: linear-gradient(135deg, transparent 48%, ' +
        C.crust +
        ' 48% 52%, transparent 52%), radial-gradient(circle at 40% 35%, ' +
        C.cream +
        ', ' +
        C.gold +
        ' 70%);'
    ),
    A(
      'pie',
      3,
      'inset-block: 40% 14%; inset-inline: 40% 14%; border-radius: 10%; background: repeating-linear-gradient(0deg, transparent 0 30%, ' +
        C.crust +
        ' 30% 33%), repeating-linear-gradient(90deg, transparent 0 30%, ' +
        C.crust +
        ' 30% 33%), radial-gradient(circle at 40% 35%, ' +
        C.cream +
        ', ' +
        C.gold +
        ' 75%);'
    ),
    A(
      'pie',
      4,
      'inset-block: 22% 46%; inset-inline: 20% 48%; rotate: 45deg; background: ' + dots(C.green, '28%') + ';'
    ),
    // fish on an oval plate
    A(
      'fish',
      1,
      'inset-block: 14%; inset-inline: 0; border-radius: 50%; background: radial-gradient(closest-side, ' +
        C.plate +
        ' 0 78%, ' +
        C.rim +
        ' 82%, ' +
        C.plate +
        ' 90%, ' +
        C.rim +
        '); box-shadow: 0 4cqmin 8cqmin -3cqmin ' +
        C.shade +
        ';'
    ),
    A(
      'fish',
      2,
      'inset-block: 33% 33%; inset-inline: 14% 28%; border-radius: 50% 60% 60% 50% / 50%; background: repeating-linear-gradient(115deg, transparent 0 11%, ' +
        C.brown +
        ' 11% 13%), linear-gradient(' +
        C.gold +
        ', ' +
        C.crust +
        ' 70%, ' +
        C.brown +
        ');'
    ),
    A(
      'fish',
      3,
      'inset-block: 34%; inset-inline: 68% 12%; clip-path: polygon(0 50%, 100% 0, 85% 50%, 100% 100%); background: ' +
        C.crust +
        ';'
    ),
    A('fish', 4, 'inset-block: 22% 58%; inset-inline: 62% 18%; ' + LEMON),
    A('fish', 5, 'inset-block: 60% 22%; inset-inline: 20% 60%; background: ' + dots(C.green, '40%') + ';'),
    // shrimp
    A('shrimp', 1, PLATE),
    A(
      'shrimp',
      2,
      'inset-block: 20% 46%; inset-inline: 20% 46%; border-radius: 50%; border: 6cqmin solid ' +
        C.juice +
        '; border-block-end-color: transparent; border-inline-end-color: transparent; rotate: 20deg;'
    ),
    A(
      'shrimp',
      3,
      'inset-block: 22% 44%; inset-inline: 46% 20%; border-radius: 50%; border: 6cqmin solid ' +
        C.juice +
        '; border-block-end-color: transparent; border-inline-start-color: transparent; rotate: -20deg;'
    ),
    A(
      'shrimp',
      4,
      'inset-block: 46% 20%; inset-inline: 32%; border-radius: 50%; border: 6cqmin solid ' +
        C.juice +
        '; border-block-start-color: transparent; border-inline-start-color: transparent; rotate: 30deg;'
    ),
    A('shrimp', 5, 'inset-block: 58% 22%; inset-inline: 18% 64%; ' + LEMON)
  ];
  ['primary', 'secondary', 'success', 'warning', 'danger', 'info'].forEach(function (t) {
    var c = 'var(--color-' + t + ')';
    ART.push(
      '.dl-art[data-tone="' +
        t +
        '"] { background: radial-gradient(130% 110% at 65% 40%, color-mix(in srgb, ' +
        c +
        ' 16%, var(--color-neutral-50)), color-mix(in srgb, ' +
        c +
        ' 40%, var(--color-neutral-100))); }',
      '.dl-art--cover[data-tone="' +
        t +
        '"] { background: radial-gradient(70% 90% at 72% 55%, color-mix(in srgb, ' +
        c +
        ' 30%, var(--color-neutral-50)) 0 30%, transparent 70%), linear-gradient(135deg, color-mix(in srgb, ' +
        c +
        ' 78%, var(--color-neutral-900)), color-mix(in srgb, ' +
        c +
        ' 55%, var(--color-neutral-700))); }',
      '.dl-logo[data-tone="' + t + '"] { background: color-mix(in srgb, ' + c + ' 82%, var(--color-neutral-950)); }'
    );
  });

  var CSS = [
    // The kit's reset (.ios-screen button: font and color inherited) outranks one-class rules: the rules for keys
    // here name the screen too.
    '.dl-screen .ios-btn, .dl-screen .ios-pill, .dl-screen .ios-tab { font-weight: 600; }',
    '.dl-screen .ios-btn { font-size: 17px; }',
    '.dl-screen .ios-alert-actions > * { padding-inline: 10px; font-size: 16px; }',
    '.dl-screen .ios-btn--plain { min-block-size: 44px; }',
    '.dl-screen .ios-round { position: relative; }',
    '.hw-btn > .dl-face { display: contents; }',
    '.dl-screen .ios-list :focus-visible, .dl-screen .ios-seg :focus-visible, .dl-rail :focus-visible, .dl-secs :focus-visible { outline-offset: -3px; }',
    '.dl-screen .dl-gray { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface) !important; }',
    '.dl-glyph { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.2em; block-size: 1.2em; }',
    '.dl-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .dl-glyph[data-mirror="true"] svg { transform: scaleX(-1); }',
    '.dl-back .hw-icon { transform: rotate(180deg); }',
    '.dl-down .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .dl-down .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.dl-screen .ios-round .dl-glyph { inline-size: 22px; block-size: 22px; }',
    '.dl-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.dl-num { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.dl-screen .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ios-cell-icon[data-tone] { color: var(--color-background); }',
    '.ios-cell-icon[data-tone="danger"] { background: var(--color-danger); }',
    '.ios-cell-icon[data-tone="info"] { background: var(--color-info); }',
    '.ios-cell-icon[data-tone="success"] { background: var(--color-success); }',
    '.ios-cell-icon[data-tone="warning"] { background: var(--color-warning); }',
    '.ios-cell-icon[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.ios-cell-icon[data-tone="neutral"] { background: var(--color-neutral-500); }',
    '.ios-cell-icon .dl-glyph { inline-size: 18px; block-size: 18px; }',
    '.ios-tab .dl-glyph { inline-size: 26px; block-size: 26px; }',

    // Pages. A pushed one slides in over the one it leaves; a popped one slides away; the tracking screen rises.
    '.dl-page { position: absolute; z-index: 0; inset: 0; display: flex; flex-direction: column; background: var(--color-background); }',
    '.dl-page.ios-grouped { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .dl-page.ios-grouped { background: var(--color-background); }',
    '.dl-page .ios-scroll { position: relative; }',
    '.dl-screen .ios-scroll.dl-roomy { padding-block-end: calc(var(--dv-bottom) + 160px); }',
    '.dl-screen .ios-scroll.dl-roomy-low { padding-block-end: calc(var(--dv-bottom) + 96px); }',
    '.dl-page[data-enter="push"], .dl-leave[data-leave="pop"] { box-shadow: 0 0 36px -6px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.dl-page[data-enter="push"] { animation: dl-in 0.45s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.dl-leave[data-leave="push"] { animation: dl-under-out 0.45s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.dl-page[data-enter="pop"] { animation: dl-under-in 0.4s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.dl-leave[data-leave="pop"] { animation: dl-out 0.4s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.scene[dir="rtl"] .dl-page[data-enter="push"] { animation-name: dl-in-rtl; }',
    '.scene[dir="rtl"] .dl-leave[data-leave="push"] { animation-name: dl-under-out-rtl; }',
    '.scene[dir="rtl"] .dl-page[data-enter="pop"] { animation-name: dl-under-in-rtl; }',
    '.scene[dir="rtl"] .dl-leave[data-leave="pop"] { animation-name: dl-out-rtl; }',
    '.dl-page[data-enter="tab"], .dl-page[data-enter="fade"] { animation: dl-fade 0.25s ease-out; }',
    '.dl-page[data-enter="rise"] { animation: dl-rise 0.45s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.dl-leave { pointer-events: none; }',
    '@media (prefers-reduced-motion: reduce) { .dl-leave { display: none; } }',
    '@keyframes dl-in { from { transform: translateX(100%); } }',
    '@keyframes dl-in-rtl { from { transform: translateX(-100%); } }',
    '@keyframes dl-out { to { transform: translateX(100%); } }',
    '@keyframes dl-out-rtl { to { transform: translateX(-100%); } }',
    '@keyframes dl-under-out { to { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes dl-under-out-rtl { to { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes dl-under-in { from { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes dl-under-in-rtl { from { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes dl-fade { from { opacity: 0; } }',
    '@keyframes dl-rise { from { transform: translateY(100%); } }',
    '@keyframes dl-up { from { transform: translateY(110%); } }',
    '@keyframes dl-pop { 40% { transform: scale(1.3); } }',
    '@keyframes dl-bump { 40% { transform: scale(1.25); } }',
    '@keyframes dl-shimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    '@keyframes dl-pulse { from { transform: scale(0.7); opacity: 0.9; } to { transform: scale(2.4); opacity: 0; } }',
    '@keyframes dl-flow { from { transform: translateX(-100%); } to { transform: translateX(100%); } }',
    '@keyframes dl-blink { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }',
    '@keyframes dl-turn { to { transform: rotate(1turn); } }',
    // The kit's overlays play their entrance whenever they are drawn: here only when they open.
    '.dl-screen > .ios-dim:not([data-enter]), .dl-screen > .ios-sheet:not([data-enter]), .dl-screen > .ios-alert:not([data-enter]), .dl-screen > .ios-banner:not([data-enter]) { animation: none; }',
    '.dl-screen > .ios-banner[data-leave] { animation: dl-banner-out 0.4s ease-in forwards; }',
    '.dl-screen > .md-scrim:not([data-enter]), .dl-screen > .md-sheet:not([data-enter]), .dl-screen > .app-overlay > :not([data-enter]), .dl-screen > .md-snackbar:not([data-enter]) { animation: none; }',
    '.dl-screen > .md-snackbar[data-leave] { animation: dl-snack-out 0.4s ease-in forwards; }',
    '@keyframes dl-snack-out { to { transform: translateY(24px); opacity: 0; } }',
    // On Android and in the unified look (Material's blocks): the glyphs' sizes, the floating bars over the navigation
    // bar, the restaurant's and the tracking's bar over the picture, the pages' room at the foot
    '.dl-screen :is(.md-nav-pill, .md-icon-btn, .md-item-lead, .md-fab) .dl-glyph { inline-size: 24px; block-size: 24px; }',
    '.md-screen .dl-float { inset-block-end: calc(80px + var(--dv-bottom) + 12px); }',
    '.app-screen:is([data-nav="drawer"], [data-nav="top-tabs"]) .dl-float, .md-screen .dl-float--low { inset-block-end: calc(var(--dv-bottom) + 12px); }',
    '.dl-screen .app-body--notabs { padding-block-end: calc(var(--dv-bottom) + 24px); }',
    '.dl-screen .md-scroll.dl-roomy { padding-block-end: calc(var(--dv-bottom) + 180px); }',
    '.dl-screen .md-scroll.dl-roomy-low { padding-block-end: calc(var(--dv-bottom) + 96px); }',
    '.md-topbar.dl-nav-wide { grid-template-columns: minmax(0, 1fr) 0 auto; }',
    '.dl-rest .md-topbar { transition: background-color 0.2s; }',
    '.dl-rest[data-solid="false"] .md-topbar, .dl-track .md-topbar { background: none; }',
    '.dl-rest[data-solid="false"] .md-topbar-title { opacity: 0; }',
    '.md-screen .dl-handle { margin-block-end: 4px; }',
    '@keyframes dl-banner-out { to { transform: translateY(-150%); opacity: 0; } }',

    // The nav bar: the address key, the account key
    '.dl-nav-wide .ios-nav-side:first-child { flex: 1; min-inline-size: 0; }',
    '.dl-nav-wide .ios-nav-title { flex: 0 0 0; }',
    '.dl-screen .dl-where { display: grid; justify-items: start; min-inline-size: 0; max-inline-size: 100%; padding: 2px 6px; border: 0; border-radius: 12px; background: none; text-align: start; line-height: 1.25; }',
    '.dl-where > small { font-size: 12px; color: var(--color-muted-text); }',
    '.dl-where > span { display: flex; align-items: center; gap: 4px; max-inline-size: 100%; font-size: 16px; font-weight: 600; color: var(--color-accent-text); }',
    '.dl-where b { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }',
    '.dl-where .hw-icon { inline-size: 14px; block-size: 14px; }',
    '.dl-screen .dl-me { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-size: 17px; font-weight: 600; }',
    '.dl-sub { margin: -10px 16px 14px; font-size: 15px; color: var(--color-muted-text); }',

    // The search
    '.dl-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.dl-screen .dl-search input:focus-visible { outline: none; }',
    '.dl-hits > li + li::before { inset-inline-start: 74px; }',
    '.dl-search input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '.dl-find { display: flex; align-items: center; gap: 6px; margin: 0 16px 18px; }',
    '.dl-find > :is(.ios-search, .md-search) { flex: 1; min-inline-size: 0; margin: 0; }',
    '.dl-screen .dl-cancel { flex: none; min-block-size: 44px; padding: 0 4px; border: 0; background: none; color: var(--color-accent-text); font-size: 17px; }',
    '.dl-screen .dl-clear { display: grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; margin-inline-end: -6px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); color: var(--color-muted-text); }',
    '.dl-clear .hw-icon { inline-size: 13px; block-size: 13px; }',
    '.dl-results { animation: dl-fade 0.2s ease-out; }',
    '.dl-screen .dl-hit { gap: 12px; min-block-size: 64px; }',
    '.dl-hit > .dl-art, .dl-hit > .dl-logo { flex: none; inline-size: 46px; block-size: 46px; border-radius: 12px; }',
    '.dl-hit mark { background: color-mix(in srgb, var(--color-warning) 26%, transparent); color: inherit; border-radius: 3px; }',

    // Rows that scroll sideways from edge to edge, the next card peeking in, snapping card by card.
    '.dl-rail { position: relative; display: flex; gap: 10px; margin: 0 0 20px; padding: 5px 16px 6px; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scroll-padding-inline: 16px; scrollbar-width: none; }',
    '.dl-rail::-webkit-scrollbar { display: none; }',
    '.dl-rail > * { flex: none; min-inline-size: 0; scroll-snap-align: start; }',
    '.dl-rail--1 > * { inline-size: 100%; }',
    '.dl-rail--2 > * { inline-size: calc((100% - 10px) / 2.15); }',
    '.dl-rail--3 > * { inline-size: calc((100% - 20px) / 3.25); }',
    '.dl-rail--5 > * { inline-size: calc((100% - 40px) / 5.35); }',
    '.dl-head { display: flex; align-items: center; gap: 6px; margin: 0 16px 10px; }',
    '.dl-head h2 { flex: 1; min-inline-size: 0; margin: 0; font-family: var(--font-heading); font-size: 20px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }',
    '.dl-screen .dl-step { display: grid; place-items: center; flex: none; inline-size: 34px; block-size: 34px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-on-surface); transition: opacity 0.2s, transform 0.15s; }',
    '.dl-screen .dl-step:active { transform: scale(0.9); }',
    '.dl-step[aria-disabled="true"] { opacity: 0.35; cursor: default; }',
    '.dl-step .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.dl-step--prev .hw-icon { transform: rotate(180deg); }',

    // Category tiles
    '.dl-screen .dl-cat { display: grid; justify-items: center; align-content: start; gap: 6px; padding: 4px 0; border: 0; background: none; font-size: 13px; font-weight: 500; line-height: 1.25; text-align: center; }',
    '.dl-cat > .dl-art { inline-size: calc(100% - 8px); max-inline-size: 62px; aspect-ratio: 1; border-radius: 50%; transition: box-shadow 0.2s, transform 0.2s; }',
    '.dl-cat > span:last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-screen .dl-cat[aria-pressed="true"] { color: var(--color-accent-text); font-weight: 700; }',
    '.dl-cat[aria-pressed="true"] > .dl-art { box-shadow: 0 0 0 2px var(--color-background), 0 0 0 4px var(--color-primary); }',
    '@media (hover: hover) { .dl-cat:hover > .dl-art { transform: translateY(-2px); } }',

    // Offers
    '.dl-offer { position: relative; display: grid; align-content: center; justify-items: start; gap: 3px; block-size: 136px; padding: 16px 18px; overflow: hidden; border-radius: 24px; color: var(--color-neutral-50); }',
    '.dl-offer[data-tone="primary"] { background: linear-gradient(120deg, var(--color-primary-800), var(--color-primary-500)); }',
    '.dl-offer[data-tone="warning"] { background: linear-gradient(120deg, color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-950)), var(--color-warning)); }',
    '.dl-offer[data-tone="secondary"] { background: linear-gradient(120deg, var(--color-secondary-800), var(--color-secondary-500)); }',
    '.dl-offer > strong { position: relative; z-index: 1; max-inline-size: 64%; font-family: var(--font-heading); font-size: 21px; line-height: 1.2; overflow-wrap: anywhere; }',
    '.dl-offer > span { position: relative; z-index: 1; max-inline-size: 60%; font-size: 13px; line-height: 1.35; opacity: 0.92; overflow-wrap: anywhere; }',
    '.dl-screen .dl-offer-key { position: relative; z-index: 1; margin-block-start: 6px; min-block-size: 32px; padding: 4px 14px; border: 0; border-radius: 999px; background: var(--color-neutral-50); color: var(--color-neutral-950); font-size: 14px; font-weight: 600; }',
    '.dl-offer > .dl-art { position: absolute; inset-block: 8px; inset-inline-end: -10px; inline-size: 44%; background: none; }',
    '.dl-dots { display: flex; justify-content: center; gap: 6px; margin: -14px 0 20px; }',
    '.dl-screen .dl-dots > button { position: relative; inline-size: 7px; block-size: 7px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); transition: inline-size 0.25s, background-color 0.25s; }',
    '.dl-dots > button::before { content: ""; position: absolute; inset: -10px -5px; }',
    '.dl-screen .dl-dots > button[aria-current="true"] { inline-size: 20px; background: var(--color-primary); }',

    // The last order, the order on its way
    '.dl-again { display: flex; align-items: center; gap: 12px; margin: 0 16px 24px; padding: 12px; border-radius: 22px; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-background)); }',
    '.scene[data-mode="dark"] .dl-again { background: var(--color-surface); }',
    '.dl-again > .dl-art { flex: none; inline-size: 58px; block-size: 58px; border-radius: 16px; }',
    '.dl-again-text { display: grid; flex: 1; min-inline-size: 0; gap: 1px; line-height: 1.3; }',
    '.dl-again-text > small { font-size: 12px; color: var(--color-muted-text); }',
    '.dl-again-text > strong { font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-again-text > span { font-size: 13px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-again .hw-btn { flex: none; max-inline-size: 42%; white-space: nowrap; }',

    // Cards in the rows
    '.dl-screen .dl-tile { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 6px; padding: 0; border: 0; background: none; text-align: start; transition: translate 0.2s; }',
    '.dl-tile > .dl-art { block-size: 104px; border-radius: 18px; }',
    '.dl-tile-name { font-size: 15px; font-weight: 600; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-screen .dl-fast { display: grid; justify-items: center; gap: 6px; padding: 10px 4px; border: 0; border-radius: 20px; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-background)); text-align: center; transition: translate 0.2s; }',
    '.scene[data-mode="dark"] .dl-screen .dl-fast { background: var(--color-surface); }',
    '.dl-fast > .dl-art { inline-size: 64px; block-size: 64px; border-radius: 50%; }',
    '.dl-fast > strong { max-inline-size: 100%; font-size: 13px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-chip { display: inline-flex; align-items: center; gap: 3px; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.6; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, transparent); }',
    '.dl-chip .hw-icon { inline-size: 12px; block-size: 12px; }',
    '@media (hover: hover) { .dl-rail > :hover { translate: 0 -2px; } }',
    '.dl-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; font-size: 13px; line-height: 1.35; color: var(--color-muted-text); }',
    '.dl-meta b { color: var(--color-on-surface); font-weight: 600; }',
    '.dl-meta .dl-glyph, .dl-meta .hw-icon { inline-size: 13px; block-size: 13px; }',
    '.dl-star { color: var(--color-warning); }',
    '.dl-free { color: var(--color-success); font-weight: 600; }',

    // Every restaurant: the sort, the filter, the cards with a heart
    '.dl-screen .dl-seg { margin: 0 16px 12px; }',
    '.dl-screen .dl-seg > button[aria-checked="true"] { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .dl-screen .dl-seg > button[aria-checked="true"] { background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-background)); }',
    '.dl-screen .dl-seg > button { font-size: 13px; padding-inline: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-screen .dl-filter { display: inline-flex; align-items: center; gap: 6px; margin: 0 16px 12px; min-block-size: 34px; padding: 4px 8px 4px 14px; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); font-size: 14px; font-weight: 600; }',
    '.dl-filter .hw-icon { inline-size: 14px; block-size: 14px; }',
    '.dl-rcards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; margin: 0 16px 24px; padding: 0; list-style: none; }',
    '.dl-rcard { position: relative; }',
    '.dl-rcard[data-enter] { animation: dl-fade 0.3s ease-out; }',
    '.dl-screen .dl-rcard-open { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; inline-size: 100%; padding: 0; border: 0; border-radius: 22px; background: none; text-align: start; }',
    '.dl-cover { position: relative; display: block; }',
    '.dl-cover > .dl-art { block-size: 148px; border-radius: 22px; }',
    '.dl-rcard-info { display: grid; gap: 1px; padding-inline: 4px; }',
    '.dl-rcard-name { font-size: 17px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }',
    '.dl-rcard-sub { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-badges { position: absolute; z-index: 1; inset-block-start: 12px; inset-inline-start: 12px; display: flex; flex-wrap: wrap; gap: 6px; max-inline-size: calc(100% - 70px); }',
    '.dl-badge { padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.6; color: var(--color-neutral-950); background: color-mix(in srgb, var(--color-neutral-50) 88%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }',
    '.dl-badge[data-tone="free"] { color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-success) 85%, var(--color-neutral-950)); }',
    '.dl-time { position: absolute; z-index: 1; inset-block-end: 10px; inset-inline-end: 10px; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--color-neutral-950); background: var(--color-neutral-50); box-shadow: var(--shadow-md); }',
    '.dl-screen .dl-heart { position: absolute; z-index: 2; inset-block-start: 8px; inset-inline-end: 8px; display: grid; place-items: center; inline-size: 40px; block-size: 40px; padding: 0; border: 0; border-radius: 50%; color: var(--color-neutral-950); background: color-mix(in srgb, var(--color-neutral-50) 82%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: var(--shadow-sm); transition: transform 0.15s; }',
    '.dl-screen .dl-heart:active { transform: scale(0.9); }',
    '.dl-screen .dl-heart[aria-pressed="true"] { color: var(--color-danger); }',
    '.dl-heart .dl-glyph { inline-size: 22px; block-size: 22px; }',
    '.dl-heart[data-pop] .dl-glyph { animation: dl-pop 0.35s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '.dl-empty { display: grid; justify-items: center; gap: 6px; margin: 8px 16px 22px; padding: 28px 18px; border-radius: 22px; text-align: center; font-size: 15px; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); animation: dl-fade 0.3s ease-out; }',
    '.ios-grouped .dl-empty { background: var(--color-background); }',
    '.scene[data-mode="dark"] .dl-empty { background: var(--color-surface); }',
    '.dl-empty > strong { font-size: 17px; color: var(--color-on-surface); }',
    '.dl-empty .ios-btn { margin-block-start: 8px; min-block-size: 44px; }',

    // Floating bars over the content: the order on its way, the cart
    '.dl-float { position: absolute; z-index: 45; inset-inline: 12px; inset-block-end: calc(var(--dv-bottom) + 62px); display: grid; gap: 8px; pointer-events: none; }',
    '.dl-float--low { inset-block-end: calc(var(--dv-bottom) + 4px); }',
    '.dl-float > * { pointer-events: auto; }',
    '.dl-screen .dl-cartbar { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 54px; padding-block: 6px; padding-inline: 8px 18px; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); box-shadow: 0 14px 30px -12px color-mix(in srgb, var(--color-primary) 80%, transparent); font-size: 16px; font-weight: 600; transition: transform 0.15s; }',
    '.dl-screen .dl-cartbar:active { transform: scale(0.98); }',
    '.dl-cartbar[data-enter] { animation: dl-up 0.42s cubic-bezier(0.3, 0.8, 0.4, 1.1); }',
    '.dl-cartbar-count { display: grid; place-items: center; flex: none; min-inline-size: 38px; block-size: 38px; padding-inline: 8px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-primary) 22%, transparent); font-family: var(--font-numerals); }',
    '.dl-cartbar[data-bump] .dl-cartbar-count { animation: dl-bump 0.35s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '.dl-cartbar > span:nth-child(2) { flex: 1; min-inline-size: 0; text-align: start; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-cartbar > span:last-child { flex: none; font-family: var(--font-numerals); }',
    '.dl-screen .dl-live { display: flex; align-items: center; gap: 10px; inline-size: 100%; min-block-size: 54px; padding: 7px 14px 7px 8px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--color-background) 80%, transparent); -webkit-backdrop-filter: blur(20px) saturate(1.8); backdrop-filter: blur(20px) saturate(1.8); box-shadow: 0 10px 30px -12px color-mix(in srgb, var(--color-on-surface) 40%, transparent); text-align: start; }',
    '.dl-live-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-live-icon .dl-glyph { inline-size: 22px; block-size: 22px; }',
    '.dl-live-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.dl-live-text > strong { font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-live-text > span { font-size: 13px; color: var(--color-muted-text); }',
    '.dl-live .ios-chev { flex: none; }',

    // The restaurant
    '.dl-rest .ios-nav { transition: background-color 0.2s; }',
    '.dl-rest[data-solid="false"] .ios-nav { background: none; }',
    '.dl-rest[data-solid="false"] .ios-nav-title { opacity: 0; }',
    '.dl-rest .ios-nav-title { transition: opacity 0.2s; }',
    '.dl-hero { position: relative; flex: none; block-size: calc(var(--dv-top) + 190px); }',
    '.dl-hero > .dl-art { position: absolute; inset: 0; }',
    '.dl-hero .dl-food { inset-block-start: 20%; block-size: 76%; translate: 36% 0; }',
    '.dl-rest-head { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; margin: -40px 16px 14px; padding: 16px; border-radius: 26px; background: var(--color-background); box-shadow: 0 10px 30px -14px color-mix(in srgb, var(--color-neutral-950) 40%, transparent); }',
    '.scene[data-mode="dark"] .dl-rest-head { background: var(--color-surface); }',
    '.dl-rest-top { display: flex; align-items: center; gap: 12px; }',
    '.dl-logo { display: grid; place-items: center; flex: none; inline-size: 52px; block-size: 52px; border-radius: 16px; color: var(--color-neutral-50); font-family: var(--font-heading); font-size: 22px; font-weight: 700; }',
    '.dl-rest-name { margin: 0; font-family: var(--font-heading); font-size: 24px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.dl-rest-sub { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-open { color: var(--color-success); font-weight: 600; }',
    '.dl-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-block-start: 10px; padding-block-start: 10px; border-block-start: 0.5px solid var(--color-border); }',
    '.dl-facts > div { display: grid; justify-items: center; gap: 1px; padding-inline: 4px; text-align: center; }',
    '.dl-facts > div + div { border-inline-start: 0.5px solid var(--color-border); }',
    '.dl-facts strong { display: inline-flex; align-items: center; gap: 3px; font-size: 15px; }',
    // (not the number of an amount: it keeps the size and color of the line that holds it)
    '.dl-facts span:not(.hw-money-n) { font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-facts .dl-glyph { inline-size: 14px; block-size: 14px; }',
    // Sticky inside a scroller is measured from its padding (the status bar's height): 52 more is under the nav.
    '.dl-secs { position: sticky; z-index: 5; inset-block-start: 52px; display: flex; gap: 4px; padding: 6px 16px 8px; background: var(--color-background); box-shadow: 0 6px 10px -10px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }',
    '.dl-screen .dl-secs > button { flex: 1 1 0; min-inline-size: 0; min-block-size: 36px; padding: 4px 6px; border: 0; border-radius: 999px; background: none; color: var(--color-muted-text); font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: background-color 0.2s, color 0.2s; }',
    '.dl-screen .dl-secs > button[aria-current="true"] { background: var(--color-on-surface); color: var(--color-background); }',
    '.dl-sec { margin: 0; padding: 18px 16px 2px; font-family: var(--font-heading); font-size: 19px; font-weight: 700; }',
    '.dl-dishes { margin: 0; padding: 0; list-style: none; }',
    '.dl-dish { position: relative; margin-inline: 16px; border-block-end: 0.5px solid var(--color-border); }',
    '.dl-screen .dl-dish-open { display: flex; align-items: center; gap: 12px; inline-size: 100%; padding: 14px 0; border: 0; background: none; text-align: start; }',
    '.dl-dish-text { display: grid; flex: 1; gap: 3px; min-inline-size: 0; }',
    '.dl-dish-name { font-size: 16px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }',
    '.dl-dish-desc { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: 13px; line-height: 1.4; color: var(--color-muted-text); }',
    '.dl-dish-price { font-family: var(--font-numerals); font-size: 15px; font-weight: 600; }',
    '.dl-dish-open > .dl-art { flex: none; inline-size: 92px; block-size: 92px; border-radius: 18px; }',
    '.dl-screen .dl-add { position: absolute; z-index: 1; inset-block-end: 8px; inset-inline-end: -6px; display: grid; place-items: center; min-inline-size: 36px; block-size: 36px; padding-inline: 8px; border: 0; border-radius: 999px; background: var(--color-background); color: var(--color-accent-text); font-family: var(--font-numerals); font-size: 15px; font-weight: 700; box-shadow: var(--shadow-md); transition: transform 0.15s; }',
    '.dl-screen .dl-add:active { transform: scale(0.9); }',
    '.dl-screen .dl-add[data-count] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-add[data-pop] { animation: dl-bump 0.35s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '.dl-add .hw-icon { inline-size: 18px; block-size: 18px; }',
    '.dl-skel { display: block; border-radius: 10px; background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 30%, color-mix(in srgb, var(--color-on-surface) 13%, transparent) 50%, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 70%); background-size: 200% 100%; animation: dl-shimmer 1.2s linear infinite; }',
    '.dl-skel-row { display: flex; align-items: center; gap: 12px; margin-inline: 16px; padding-block: 14px; border-block-end: 0.5px solid var(--color-border); }',
    '.dl-skel-row > div { display: grid; flex: 1; gap: 8px; }',

    // Sheets: the dish, the address, payment, chat, rating
    '.dl-screen .ios-sheet-head .ios-round { inline-size: 40px; block-size: 40px; }',
    '.dl-screen > .ios-sheet { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .dl-screen > .ios-sheet .ios-list { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.dl-screen > .dl-dish-sheet { background: var(--color-background); }',
    '.scene[data-mode="dark"] .dl-screen > .dl-dish-sheet { background: var(--color-surface); }',
    '.dl-sheet-body { padding-block-end: 12px; }',
    '.dl-dish-sheet .ios-sheet-body { padding-block-end: 12px; }',
    '.dl-dish-hero { position: relative; block-size: 210px; }',
    '.dl-dish-hero > .dl-art { position: absolute; inset: 0; }',
    '.dl-dish-hero > .ios-grabber { position: absolute; z-index: 1; inset-inline: 0; inset-block-start: 0; background: color-mix(in srgb, var(--color-neutral-50) 70%, transparent); }',
    '.dl-screen .dl-x { position: absolute; z-index: 2; inset-block-start: 14px; inset-inline-end: 14px; inline-size: 38px; block-size: 38px; }',
    '.dl-dish-info { display: grid; gap: 4px; padding: 16px 20px 4px; }',
    '.dl-dish-info h2 { margin: 0; font-family: var(--font-heading); font-size: 24px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.dl-dish-info p { margin: 0; font-size: 15px; line-height: 1.45; color: var(--color-muted-text); }',
    '.dl-dish-info .dl-dish-price { font-size: 17px; }',
    '.dl-opt-head { display: flex; align-items: center; gap: 8px; margin: 18px 20px 8px; }',
    '.dl-opt-head h3 { flex: 1; min-inline-size: 0; margin: 0; font-size: 17px; font-weight: 700; }',
    '.dl-req { flex: none; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.6; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.dl-req[data-need="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 13%, transparent); }',
    '.dl-dish-sheet .ios-list { background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }',
    '.scene[data-mode="dark"] .dl-dish-sheet .ios-list { background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); }',
    '.dl-screen .dl-opt { gap: 12px; }',
    '.dl-mark { display: inline-grid; place-items: center; flex: none; inline-size: 22px; block-size: 22px; border: 1.5px solid var(--color-control-border); border-radius: 50%; transition: border-width 0.15s, background-color 0.15s; }',
    '.dl-opt[role="radio"][aria-checked="true"] > .dl-mark { border: 7px solid var(--color-primary); }',
    '.dl-opt[role="checkbox"] > .dl-mark { border-radius: 7px; }',
    '.dl-opt[role="checkbox"][aria-checked="true"] > .dl-mark { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-mark .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.dl-opt-price { flex: none; font-family: var(--font-numerals); font-size: 15px; color: var(--color-muted-text); }',
    '.dl-screen .dl-note { display: block; inline-size: calc(100% - 32px); min-block-size: 72px; margin: 0 16px 16px; padding: 12px 14px; border: 0; border-radius: 18px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font-size: 16px; line-height: 1.4; resize: none; }',
    '.dl-note:focus { outline: none; box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.dl-label { display: block; margin: 18px 20px 8px; font-size: 17px; font-weight: 700; }',
    '.dl-sheet-foot { flex: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px calc(var(--dv-bottom) + 4px); border-block-start: 0.5px solid var(--color-border); }',
    '.dl-stepper { display: inline-flex; align-items: center; gap: 2px; flex: none; padding: 3px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.dl-screen .dl-stepper > button { display: grid; place-items: center; inline-size: 38px; block-size: 38px; padding: 0; border: 0; border-radius: 50%; background: var(--color-background); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }',
    '.dl-screen .dl-stepper > button:disabled { opacity: 0.4; cursor: default; }',
    '.dl-stepper > output { min-inline-size: 28px; text-align: center; font-family: var(--font-numerals); font-weight: 700; }',
    '.dl-stepper .dl-glyph, .dl-stepper .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.dl-stepper--small > button { inline-size: 30px !important; block-size: 30px !important; }',
    '.dl-stepper--small > output { min-inline-size: 22px; font-size: 15px; }',
    '.dl-screen .dl-cta { display: flex; flex: 1; justify-content: space-between; min-inline-size: 0; padding-inline: 20px; }',
    '.dl-cta > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.dl-cta > span:last-child { flex: none; font-family: var(--font-numerals); }',
    '.dl-screen .dl-cta[aria-busy="true"] { justify-content: center; gap: 10px; }',
    '.dl-spin { display: inline-block; flex: none; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: dl-turn 0.7s linear infinite; }',
    '.dl-check { display: inline-grid; place-items: center; flex: none; color: var(--color-accent-text); }',
    '.dl-check .hw-icon { inline-size: 20px; block-size: 20px; }',
    '.dl-screen .dl-field { gap: 10px; }',
    '.dl-field-label { flex: none; min-inline-size: 76px; font-size: 16px; }',
    '.dl-screen .dl-input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; outline: none; font-size: 17px; }',
    '.dl-input::placeholder, .dl-note::placeholder { color: var(--color-muted-text); opacity: 0.85; }',
    '.dl-field:focus-within { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.dl-field[data-bad="true"] { box-shadow: inset 0 0 0 2px var(--color-danger); }',
    '.dl-error { color: var(--color-danger); }',
    '.dl-minimap { position: relative; block-size: 120px; margin: 0 16px 16px; overflow: hidden; border-radius: 22px; background: repeating-linear-gradient(0deg, transparent 0 34px, var(--color-background) 34px 40px), repeating-linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)) 0 52px, var(--color-background) 52px 58px); }',
    '.dl-minimap > .dl-glyph { position: absolute; inset-block-start: 26px; inset-inline-start: 50%; inline-size: 40px; block-size: 40px; translate: -50% 0; color: var(--color-danger); filter: drop-shadow(0 4px 4px color-mix(in srgb, var(--color-neutral-950) 30%, transparent)); }',
    '.scene[dir="rtl"] .dl-minimap > .dl-glyph { translate: 50% 0; }',
    '.dl-minimap > span:last-child { position: absolute; inset-block-end: 10px; inset-inline: 10px; padding: 4px 10px; border-radius: 999px; text-align: center; font-size: 13px; font-weight: 600; background: color-mix(in srgb, var(--color-background) 85%, transparent); }',

    // The cart
    '.dl-cart-rest { display: flex; align-items: center; gap: 12px; margin: 0 16px 12px; }',
    '.dl-cart-rest > .dl-logo { inline-size: 44px; block-size: 44px; border-radius: 14px; font-size: 18px; }',
    '.dl-cart-rest > div { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.dl-cart-rest strong { font-size: 17px; overflow-wrap: anywhere; }',
    '.dl-cart-rest span { font-size: 13px; color: var(--color-muted-text); }',
    '.dl-screen .dl-link { flex: none; min-block-size: 36px; padding: 4px 2px; border: 0; background: none; color: var(--color-accent-text); font-size: 15px; font-weight: 600; }',
    '.dl-line { align-items: flex-start; gap: 12px; padding-block: 12px; }',
    '.dl-line > .dl-art { flex: none; inline-size: 56px; block-size: 56px; border-radius: 14px; }',
    '.dl-line-main { display: grid; flex: 1; gap: 2px; min-inline-size: 0; line-height: 1.35; }',
    '.dl-line-main > strong { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }',
    '.dl-line-main > span { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-line-main > b { font-family: var(--font-numerals); font-size: 15px; font-weight: 600; }',
    '.dl-line-side { display: grid; justify-items: end; gap: 6px; flex: none; }',
    '.dl-lines > li + li::before { inset-inline-start: 84px; }',
    '.dl-promo { display: flex; align-items: center; gap: 8px; margin: 0 16px 8px; padding-block: 5px; padding-inline: 14px 5px; border-radius: 22px; background: var(--color-background); }',
    '.scene[data-mode="dark"] .dl-promo { background: var(--color-surface); }',
    '.dl-promo:focus-within { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.dl-promo[data-bad="true"] { box-shadow: inset 0 0 0 2px var(--color-danger); }',
    '.dl-promo > .dl-glyph { inline-size: 20px; block-size: 20px; color: var(--color-muted-text); }',
    '.dl-promo[data-on="true"] > .dl-glyph { color: var(--color-success); }',
    '.dl-promo > .dl-input { text-transform: uppercase; }',
    '.dl-promo > .dl-input::placeholder { text-transform: none; }',
    '.dl-promo-on { display: grid; flex: 1; min-inline-size: 0; padding-block: 6px; line-height: 1.3; }',
    '.dl-promo-on > strong { font-size: 16px; }',
    '.dl-promo-on > span { font-size: 13px; color: var(--color-success); }',
    '.dl-screen .dl-promo .ios-btn { flex: none; min-block-size: 40px; padding-inline: 16px; font-size: 15px; }',
    '.dl-promo-msg { margin: 0 32px 16px; font-size: 13px; }',
    '.dl-promo-gap { block-size: 14px; }',
    '.dl-sum > li { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 9px 16px; font-size: 15px; }',
    '.dl-sum > li + li::before { display: none; }',
    '.dl-sum > li > span:last-child { flex: none; font-family: var(--font-numerals); }',
    '.dl-sum > li[data-off] > span:last-child { color: var(--color-success); }',
    '.dl-sum > li[data-total] { padding-block: 12px; border-block-start: 0.5px solid var(--color-border); font-size: 17px; font-weight: 700; }',
    '.dl-min { margin: -10px 32px 18px; font-size: 13px; color: var(--color-warning); }',
    '.dl-checkout { position: absolute; z-index: 30; inset-inline: 0; inset-block-end: 0; padding: 14px 16px calc(var(--dv-bottom) + 4px); background: linear-gradient(to top, color-mix(in srgb, var(--color-surface) 70%, var(--color-background)) 70%, transparent); }',
    '.scene[data-mode="dark"] .dl-checkout { background: linear-gradient(to top, var(--color-background) 70%, transparent); }',
    '.dl-checkout .dl-cta { inline-size: 100%; }',

    // Tracking
    '.dl-track .ios-nav { background: none; }',
    '.dl-map { position: relative; flex: none; block-size: calc(var(--dv-top) + 280px); overflow: hidden; background: color-mix(in srgb, var(--color-success) 6%, var(--color-surface)); }',
    '.dl-map > svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }',
    '.dl-m-block { fill: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); }',
    '.dl-m-park { fill: color-mix(in srgb, var(--color-success) 24%, var(--color-surface)); }',
    '.dl-m-tree { fill: color-mix(in srgb, var(--color-success) 45%, var(--color-surface)); }',
    '.dl-m-road { fill: none; stroke: var(--color-background); stroke-width: 8; }',
    '.dl-m-main { stroke-width: 13; stroke: color-mix(in srgb, var(--color-warning) 20%, var(--color-background)); }',
    '.dl-m-way { fill: none; stroke: color-mix(in srgb, var(--color-primary) 28%, transparent); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }',
    '.dl-m-route { fill: none; stroke: var(--color-primary); stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 9; }',
    '.dl-m-pin { stroke: var(--color-background); stroke-width: 3; }',
    '.dl-m-rest { fill: var(--color-on-surface); }',
    '.dl-m-home { fill: var(--color-danger); }',
    '.dl-m-letter { fill: var(--color-background); font-family: var(--font-heading); font-size: 13px; font-weight: 700; }',
    '.dl-m-glyph { fill: none; stroke: var(--color-neutral-50); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }',
    '.dl-m-dot { fill: var(--color-primary); stroke: var(--color-background); stroke-width: 3; }',
    '.dl-m-pulse { fill: color-mix(in srgb, var(--color-primary) 40%, transparent); transform-box: fill-box; transform-origin: center; animation: dl-pulse 1.8s ease-out infinite; }',
    '.dl-courier[data-ride] { animation-name: dl-ride; animation-timing-function: linear; animation-fill-mode: both; }',
    RIDE_KEYS,
    '.dl-track-card { position: relative; z-index: 1; margin-block-start: -28px; padding: 20px 16px 6px; border-radius: 30px 30px 0 0; background: var(--color-background); box-shadow: 0 -10px 24px -14px color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.dl-status { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }',
    '.dl-status-text { display: grid; flex: 1; gap: 2px; min-inline-size: 0; }',
    '.dl-status-text h2 { margin: 0; font-family: var(--font-heading); font-size: 24px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.dl-status-text p { margin: 0; font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-eta { display: grid; justify-items: end; flex: none; text-align: end; line-height: 1.15; }',
    '.dl-eta > small { font-size: 12px; color: var(--color-muted-text); }',
    '.dl-eta > strong { font-family: var(--font-numerals); font-size: 32px; font-weight: 700; }',
    '.dl-eta > span { font-size: 13px; font-weight: 600; }',
    '.dl-eta[data-done] > strong { color: var(--color-success); }',
    '.dl-eta[data-done] .dl-glyph { inline-size: 34px; block-size: 34px; }',
    '.dl-bars { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin: 16px 0 14px; }',
    '.dl-bars > span { position: relative; block-size: 6px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.dl-bars > span[data-state="done"] { background: var(--color-primary); }',
    '.dl-bars > span[data-state="now"] { background: color-mix(in srgb, var(--color-primary) 30%, transparent); }',
    '.dl-bars > span[data-state="now"]::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, var(--color-primary), transparent); animation: dl-flow 1.4s linear infinite; }',
    '.dl-steps { display: grid; margin: 0 0 14px; padding: 0; list-style: none; }',
    '.dl-steps > li { position: relative; display: flex; align-items: center; gap: 12px; min-block-size: 44px; font-size: 15px; color: var(--color-muted-text); }',
    '.dl-steps > li + li::before { content: ""; position: absolute; inset-block-start: -14px; inset-inline-start: 15px; block-size: 16px; border-inline-start: 2px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.dl-steps > li[data-state="done"]::before, .dl-steps > li[data-state="now"]::before { border-color: var(--color-primary); }',
    '.dl-steps > li[data-state="done"], .dl-steps > li[data-state="now"] { color: var(--color-on-surface); }',
    '.dl-steps > li[data-state="now"] { font-weight: 700; }',
    '.dl-step-icon { display: grid; place-items: center; flex: none; inline-size: 32px; block-size: 32px; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '[data-state="done"] > .dl-step-icon { background: var(--color-primary); color: var(--color-on-primary); }',
    '[data-state="now"] > .dl-step-icon { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); box-shadow: 0 0 0 2px var(--color-primary); }',
    '.dl-step-icon .dl-glyph, .dl-step-icon .hw-icon { inline-size: 18px; block-size: 18px; }',
    '.dl-person { display: flex; align-items: center; gap: 12px; margin-block-end: 14px; padding: 12px; border-radius: 22px; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-background)); }',
    '.scene[data-mode="dark"] .dl-person { background: var(--color-surface); }',
    '.dl-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 46px; block-size: 46px; border-radius: 50%; background: var(--color-secondary); color: var(--color-on-secondary); font-size: 18px; font-weight: 700; }',
    '.dl-person-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.dl-person-text > strong { font-size: 16px; }',
    '.dl-person-text > span { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-screen .dl-person .ios-round { inline-size: 44px; block-size: 44px; background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); color: var(--color-accent-text); }',
    '.dl-screen .dl-disclose { justify-content: space-between; font-weight: 600; }',
    '.dl-disclose .hw-icon { transition: transform 0.2s; }',
    '.dl-screen .dl-disclose[aria-expanded="true"] .dl-down .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .dl-screen .dl-disclose[aria-expanded="true"] .dl-down .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.dl-track-card .ios-list { margin-inline: 0; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-background)); }',
    '.scene[data-mode="dark"] .dl-track-card .ios-list { background: var(--color-surface); }',
    '.dl-track-card .ios-btn--wide { inline-size: 100%; margin-inline: 0; margin-block-end: 10px; }',
    '.dl-detail { display: flex; justify-content: space-between; gap: 12px; padding: 8px 16px; font-size: 14px; }',
    '.dl-detail > span:last-child { flex: none; font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.dl-detail[data-total] { font-weight: 700; font-size: 15px; }',
    '.dl-detail[data-total] > span:last-child { color: var(--color-on-surface); }',

    // Chat
    '.dl-chat { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 8px 16px 12px; }',
    '.dl-msg { justify-self: start; max-inline-size: 82%; padding: 8px 14px; border-radius: 20px; font-size: 16px; line-height: 1.35; overflow-wrap: anywhere; background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); animation: dl-fade 0.25s ease-out; }',
    '.dl-msg[data-me="true"] { justify-self: end; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-typing { justify-self: start; display: inline-flex; gap: 4px; padding: 12px 14px; border-radius: 20px; background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.dl-typing > span { inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--color-muted-text); animation: dl-blink 1.2s infinite; }',
    '.dl-typing > span:nth-child(2) { animation-delay: 0.2s; }',
    '.dl-typing > span:nth-child(3) { animation-delay: 0.4s; }',
    '.dl-quick { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px 10px; }',
    '.dl-screen .dl-quick > button { min-block-size: 36px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-primary) 40%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); color: var(--color-accent-text); font-size: 14px; font-weight: 600; }',
    '.dl-compose { flex: none; display: flex; align-items: center; gap: 8px; padding: 8px 12px calc(var(--dv-bottom) + 2px); border-block-start: 0.5px solid var(--color-border); }',
    '.dl-compose > input { flex: 1; min-inline-size: 0; min-block-size: 42px; padding: 0 16px; border: 0.5px solid var(--color-border); border-radius: 999px; background: var(--color-background); font-size: 16px; }',
    '.dl-compose > input:focus { outline: none; box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.dl-screen .dl-send { display: grid; place-items: center; flex: none; inline-size: 42px; block-size: 42px; padding: 0; border: 0; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-screen .dl-send:disabled { opacity: 0.4; cursor: default; }',
    '.dl-send .dl-glyph { inline-size: 20px; block-size: 20px; }',

    // Rating
    '.dl-rate-head { display: grid; justify-items: center; gap: 4px; padding: 4px 20px 8px; text-align: center; }',
    '.dl-rate-head > .dl-logo { inline-size: 60px; block-size: 60px; border-radius: 20px; margin-block-end: 6px; font-size: 26px; }',
    '.dl-rate-head h2 { margin: 0; font-family: var(--font-heading); font-size: 22px; font-weight: 700; }',
    '.dl-rate-head p { margin: 0; font-size: 15px; color: var(--color-muted-text); }',
    '.dl-stars { display: flex; justify-content: center; gap: 4px; margin-block: 6px 2px; }',
    '.dl-screen .dl-stars > button { display: grid; place-items: center; inline-size: 48px; block-size: 48px; padding: 0; border: 0; border-radius: 50%; background: none; color: color-mix(in srgb, var(--color-on-surface) 22%, transparent); transition: transform 0.15s, color 0.15s; }',
    '.dl-screen .dl-stars > button[data-on="true"] { color: var(--color-warning); }',
    '.dl-screen .dl-stars > button:active { transform: scale(0.88); }',
    '.dl-stars .dl-glyph { inline-size: 36px; block-size: 36px; }',
    '.dl-star-word { margin: 0 0 12px; text-align: center; font-size: 15px; font-weight: 600; color: var(--color-muted-text); }',
    '.dl-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 0 16px 14px; }',
    '.dl-screen .dl-tags > button { min-block-size: 36px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); border-radius: 999px; background: var(--color-background); font-size: 14px; font-weight: 500; transition: background-color 0.2s, color 0.2s; }',
    '.dl-screen .dl-tags > button[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }',
    '.dl-rate-keys { display: grid; gap: 4px; padding: 0 0 4px; }',

    // Orders, favourites, account
    '.dl-order { margin: 0 16px 14px; padding: 14px; border-radius: 22px; background: var(--color-background); }',
    '.scene[data-mode="dark"] .dl-order { background: var(--color-surface); }',
    '.dl-order-top { display: flex; align-items: center; gap: 12px; }',
    // The past orders: each a row that a swipe (or its «⋯» key) slides to show its actions
    '.dl-orders { margin: 0; padding: 0; list-style: none; }',
    '.dl-orders > li { margin: 0 16px 14px; border-radius: 22px; }',
    '.dl-orders .dl-order { margin: 0; }',
    '.dl-orders .app-row-main { gap: 4px; background: none; }',
    '.md-screen .dl-order { border-radius: 16px; background: var(--md-s1); }',
    '.md-screen .dl-order[data-live] { box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.dl-order-top > .dl-logo { inline-size: 46px; block-size: 46px; border-radius: 14px; font-size: 19px; }',
    '.dl-order-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.dl-order-text > strong { font-size: 16px; overflow-wrap: anywhere; }',
    '.dl-order-text > span { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-order-total { flex: none; font-family: var(--font-numerals); font-weight: 700; }',
    '.dl-order-items { margin: 10px 0 12px; font-size: 14px; line-height: 1.45; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.dl-order-keys { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
    '.dl-screen .dl-order-keys .ios-btn { min-block-size: 38px; padding-inline: 16px; font-size: 15px; }',
    '.dl-done { display: inline-flex; align-items: center; gap: 4px; margin-inline-end: auto; font-size: 13px; font-weight: 600; color: var(--color-success); }',
    '.dl-done .hw-icon { inline-size: 14px; block-size: 14px; }',
    '.dl-mini-stars { display: inline-flex; gap: 1px; margin-inline-end: auto; color: var(--color-warning); }',
    '.dl-mini-stars .dl-glyph { inline-size: 15px; block-size: 15px; }',
    '.dl-mini-stars > [data-off] { color: color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.dl-order[data-live] { box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.dl-screen .dl-profile { gap: 14px; min-block-size: 78px; }',
    '.dl-profile .dl-avatar { inline-size: 58px; block-size: 58px; font-size: 24px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-profile strong { font-size: 20px; font-weight: 600; }',
    '.dl-screen .dl-danger { justify-content: center; color: var(--color-danger); }',
    '.dl-version { margin: -8px 32px 24px; text-align: center; font-size: 13px; color: var(--color-muted-text); }',
    '.dl-signin { justify-content: safe center; align-items: center; gap: 12px; padding: var(--dv-top) 28px var(--dv-bottom); text-align: center; }',
    '.dl-signin > .dl-art { inline-size: 150px; block-size: 150px; border-radius: 44px; margin-block-end: 10px; box-shadow: var(--shadow-lg); }',
    '.dl-signin h1 { margin: 0; font-family: var(--font-heading); font-size: 30px; font-weight: 700; }',
    '.dl-signin p { margin: 0 0 10px; font-size: 17px; color: var(--color-muted-text); }',
    '.dl-signin .ios-btn { inline-size: 100%; }',

    // The banner and alerts
    '.dl-banner-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 10px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.dl-banner-icon .hw-icon, .dl-banner-icon .dl-glyph { inline-size: 22px; block-size: 22px; }',
    '.dl-banner-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.dl-banner-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.dl-banner-head > span { flex: none; font-size: 13px; color: var(--color-muted-text); }',
    '.dl-banner-text > span:last-child { overflow-wrap: anywhere; }',
    '.dl-screen .dl-undo { flex: none; min-block-size: 34px; padding: 4px 14px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); font-size: 15px; font-weight: 600; }'
  ]
    .concat(ART)
    .join('\n');

  /* ---------------------------------------------------------------- the drawing */

  function stopClocks() {
    run.timers.forEach(function (t) {
      root.clearInterval(t);
    });
    run.timers = [];
  }
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[ً-ْٰـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function copyLines(lines) {
    return lines.map(function (l) {
      return { id: l.id, dish: l.dish, size: l.size, extras: l.extras.slice(), qty: l.qty, note: l.note || '' };
    });
  }
  function unitPrice(ri, line) {
    var d = MENUS[ri][line.dish];
    var p = d[2];
    if (d[1] >= 0) {
      p += OPTS[d[1]].sizes[line.size] || 0;
      line.extras.forEach(function (e) {
        p += OPTS[d[1]].extras[e] || 0;
      });
    }
    return p;
  }
  function count(lines) {
    return lines.reduce(function (n, l) {
      return n + l.qty;
    }, 0);
  }
  function bill(ri, lines, tip, promoOn) {
    var sub = lines.reduce(function (n, l) {
      return n + unitPrice(ri, l) * l.qty;
    }, 0);
    var fee = ri >= 0 ? RESTS[ri].fee : 0;
    var off = promoOn ? Math.min(Math.round(sub * 0.2), 25) : 0;
    var t = TIPS[tip] || 0;
    var total = sub + fee + SERVICE - off + t;
    return {
      sub: sub,
      fee: fee,
      service: SERVICE,
      off: off,
      tip: t,
      total: total,
      vat: ((total - t) * VAT) / (1 + VAT)
    };
  }
  // Minutes left for an order (the whole wait is drawn quicker than life: about a minute a second).
  function minutesLeft(o, now) {
    var r = RESTS[o.rest];
    var whole = Math.round((r.time[0] + r.time[1]) / 2);
    var span = AT_WAY + RIDE;
    var left = Math.max(0, o.at + span - now);
    return Math.max(1, Math.ceil((whole * left) / span));
  }
  function rideShare(o, now) {
    if (o.step < 2) return 0;
    if (o.step > 2) return 1;
    return Math.max(0, Math.min(1, (now - o.rideAt) / RIDE));
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    // What this drawing animates; a later redraw (a key press, a new identity) does not play it again.
    var fx = S.fx || {};
    S.fx = null;
    var quiet = false; // true while the page that leaves is drawn: it keeps no memory of its own
    var after = []; // work for when the drawing is on screen
    var etas = []; // the minutes left, counted down in place
    var rider = null; // the courier on the map
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var now = Date.now();
    stopClocks();
    // The app kit (scenes/app-kit.js): the identity's app shell decides the platform (iOS, Android, the unified
    // look), the navigation, the header, the sheets, the lists, swipe, refresh and haptics; CL names the blocks' classes.
    var kit = ctx.app;
    var CL = kit.cls;
    var md = kit.md;
    var shell = kit.shell;

    /* ---------- helpers ---------- */

    function key(node, k) {
      if (k) node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      return key(b, k);
    }
    // The identity's button; a face inside brings the recipe's color and font back over the kit's reset.
    function recipe(label, k) {
      var b = key(ctx.button(label), k);
      if (b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn dl-face');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      b.type = 'button';
      return b;
    }
    function fill(s, values) {
      return s.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
      });
    }
    function num(n, o) {
      return ctx.num(n, o);
    }
    // An amount in the identity's currency (ctx.money, a node), halalas shown only when there are some;
    // priceText is the same as text, for an aria-label.
    function cents(n) {
      var r = Math.round(n * 100) / 100;
      return [r, { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }];
    }
    function price(n) {
      var c = cents(n);
      return ctx.money(c[0], c[1]);
    }
    function priceText(n) {
      var c = cents(n);
      return ctx.moneyText(c[0], c[1]);
    }
    // An element holding text or a node (an amount, a sentence with one: ctx.rich).
    function holds(tag, cls, content) {
      var n = el(tag, cls);
      if (content != null) n.append(content);
      return n;
    }
    function round(ic, label, k, onClick) {
      return kit.round(label, ic, onClick, { k: k });
    }
    // The back key: iOS's chevron, Material's arrow.
    function backKey(onClick, k) {
      var b = round(md && H.devices ? H.devices.glyph('back') : ctx.icon('chevron'), T.back, k || 'back', onClick);
      if (!md) b.classList.add('dl-back');
      return b;
    }
    // A tab's large title, in the page when the shell's header is large (else the bar shows the title).
    function large(text) {
      return shell.header === 'large' ? el('h1', CL.large, text) : el('span', 'dl-nolarge');
    }
    // A sheet's grabber: iOS's, or Material's drag handle.
    function grabber() {
      var g = el('div', md ? 'md-handle dl-handle' : 'ios-grabber');
      g.setAttribute('aria-hidden', 'true');
      return g;
    }
    function down() {
      var s = el('span', 'dl-down');
      s.setAttribute('aria-hidden', 'true');
      s.appendChild(ctx.icon('chevron'));
      return s;
    }
    // A list in the shell's style.
    function list(cls) {
      return kit.ul({ className: cls });
    }
    function item(ul, node) {
      var li = el('li');
      li.appendChild(node);
      ul.appendChild(li);
      return li;
    }
    function caption(text, id) {
      var c = el('p', CL.caption, text);
      if (id) c.id = id;
      return c;
    }
    // iOS's chevron at the end of a row that opens something (Material's rows have none).
    function chev() {
      if (!CL.chev) return document.createTextNode('');
      var c = el('span', CL.chev);
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(ctx.icon('chevron'));
      return c;
    }
    function tile(ic, tone) {
      var t = el('span', CL.lead);
      if (tone) t.setAttribute('data-tone', tone);
      t.setAttribute('aria-hidden', 'true');
      t.appendChild(ic);
      return t;
    }
    function cellMain(text, sub, id) {
      var m = el('span', CL.main);
      var l = el('span', md ? CL.title : null, text);
      if (id) l.id = id;
      m.appendChild(l);
      if (sub) m.appendChild(holds('span', CL.sub, sub));
      return m;
    }
    function switchCell(on, label, sub, k, ic, tone, onFlip) {
      var c = el('div', CL.cell);
      if (ic) c.appendChild(tile(ic, tone));
      c.appendChild(cellMain(label, sub, 'dl-l-' + k));
      c.appendChild(kit.switch(on, { labelledby: 'dl-l-' + k, k: k, onChange: onFlip }));
      return c;
    }
    function empty(words, action) {
      var e = el('div', 'dl-empty');
      e.setAttribute('role', 'status');
      e.appendChild(el('strong', null, words[0]));
      e.appendChild(el('span', null, words[1]));
      if (action) e.appendChild(action);
      return e;
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      var s = el('span', 'dl-spin');
      s.setAttribute('aria-hidden', 'true');
      b.appendChild(s);
      b.appendChild(el('span', null, text));
    }
    // Keys in a radio group: one tab stop, the arrows move the choice.
    function radios(keys, current, onPick, vertical) {
      keys.forEach(function (b, i) {
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(current === i));
        b.tabIndex = current === i ? 0 : -1;
        b.addEventListener('keydown', function (e) {
          var by = vertical
            ? { ArrowDown: 1, ArrowUp: -1 }[e.key]
            : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          onPick((i + by + keys.length) % keys.length, true);
        });
      });
    }
    function svg(tag, attrs, cls) {
      var n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (a) {
        n.setAttribute(a, attrs[a]);
      });
      if (cls) n.setAttribute('class', cls);
      return n;
    }
    // A picture of a dish: the food drawn in parts over the restaurant's tone (none: the food alone).
    function art(kind, tone, cls) {
      var a = el('span', 'dl-art' + (cls ? ' ' + cls : ''));
      a.setAttribute('data-art', kind);
      if (tone) a.setAttribute('data-tone', tone);
      a.setAttribute('aria-hidden', 'true');
      var f = el('span', 'dl-food');
      f.setAttribute('dir', 'ltr');
      for (var i = 1; i <= (PARTS[kind] || 3); i++) f.appendChild(el('span', 'dl-p dl-p' + i));
      a.appendChild(f);
      return a;
    }
    function logo(ri) {
      var l = el('span', 'dl-logo', T.rests[ri][2]);
      l.setAttribute('data-tone', RESTS[ri].tone);
      l.setAttribute('aria-hidden', 'true');
      return l;
    }
    function rating(ri) {
      var s = el('span', 'dl-rating');
      var star = glyph('star');
      star.classList.add('dl-star');
      s.appendChild(star);
      s.appendChild(el('b', null, num(RESTS[ri].rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })));
      return s;
    }
    function minutes(ri) {
      return fill(T.minutes, { a: num(RESTS[ri].time[0]), b: num(RESTS[ri].time[1]) });
    }
    function feeText(ri) {
      return RESTS[ri].fee ? ctx.rich(T.fee, { n: price(RESTS[ri].fee) }) : T.tags[2];
    }
    function meta(ri, full) {
      var m = el('span', 'dl-meta');
      var r = rating(ri);
      if (full) r.appendChild(el('span', null, ' ' + fill(T.reviews, { n: num(RESTS[ri].count) })));
      m.appendChild(r);
      m.appendChild(el('span', null, '·'));
      m.appendChild(el('span', null, minutes(ri)));
      m.appendChild(el('span', null, '·'));
      m.appendChild(holds('span', RESTS[ri].fee ? null : 'dl-free', feeText(ri)));
      return m;
    }
    function dishName(ri, di) {
      return T.menus[ri].dishes[di][0];
    }
    function optsText(ri, line) {
      var kind = MENUS[ri][line.dish][1];
      if (kind < 0) return line.note || '';
      var O = T.opts[kind];
      var parts = [];
      if (OPTS[kind].sizes.length > 1) parts.push(O.sizes[line.size]);
      line.extras.forEach(function (e) {
        parts.push(O.extras[e]);
      });
      if (line.note) parts.push('«' + line.note + '»');
      return parts.join(T.join);
    }
    function linesText(ri, lines) {
      return lines
        .map(function (l) {
          return (l.qty > 1 ? num(l.qty) + '× ' : '') + dishName(ri, l.dish);
        })
        .join(T.join);
    }
    function addrOf(i) {
      var a = S.addrs[i] || S.addrs[0];
      if (a.ref !== undefined) return { name: T.addr.list[a.ref][0], line: T.addr.list[a.ref][1], kind: a.kind };
      var name = a.kind === 2 ? a.district : T.addr.kinds[a.kind];
      return { name: name, line: [a.district, a.details].filter(Boolean).join(T.join), kind: a.kind };
    }
    function addrIcon(kind) {
      return glyph(kind === 0 ? 'house' : kind === 1 ? 'work' : 'pin');
    }
    function payIcon(i) {
      return glyph(['card', 'tap', 'wallet', 'cash'][i]);
    }
    function paySub(i) {
      if (i === 0) return fill(T.pays[0][1], { n: num(CARD, { useGrouping: false }) });
      if (i === 2) return ctx.rich(T.pays[2][1], { n: price(CREDIT) });
      return T.pays[i][1];
    }
    function orderNo(id) {
      return '#' + num(id, { useGrouping: false });
    }
    function eta(o) {
      var s = el('span', 'dl-num', num(minutesLeft(o, now)));
      s.setAttribute('data-eta', '');
      etas.push(s);
      return s;
    }
    function isFav(ri) {
      return S.favs.indexOf(ri) >= 0;
    }
    function pastOrder(id) {
      for (var i = 0; i < S.orders.length; i++) if (S.orders[i].id === id) return S.orders[i];
      return null;
    }
    function live() {
      return S.order && S.order.step < 3 ? S.order : null;
    }

    /* ---------- the state: pages, sheets, alerts, the banner ---------- */

    // The page on screen: the top of the stack, or the tab.
    function here() {
      if (S.out) return { out: true };
      if (S.stack.length) return S.stack[S.stack.length - 1];
      return { tab: S.tab };
    }
    // One change and its effects in one drawing: { page: 'push' | 'pop' | 'tab' | 'fade' | 'rise', sheet, alert,
    // bump, heart, focus: the data-k that gets the focus }.
    function go(change, effects) {
      var before = here();
      ctx.set(function (s) {
        if (typeof change === 'function') change(s);
        else if (change)
          Object.keys(change).forEach(function (k) {
            s[k] = change[k];
          });
        var f = (s.fx = s.fx || {});
        Object.keys(effects || {}).forEach(function (k) {
          f[k] = effects[k];
        });
        if (f.page === 'push' || f.page === 'pop') f.from = before;
      });
    }
    // The notification banner: it slides down, stays a while and goes up again. ref names what it is about.
    function banner(s, kind, ref, undo) {
      s.bannerSeq = (s.bannerSeq || 0) + 1;
      var n = s.bannerSeq;
      s.banner = n;
      s.bannerKind = kind;
      s.bannerRef = ref || null;
      s.bannerOut = false;
      s.undo = undo || null;
      s.fx = s.fx || {};
      s.fx.banner = true;
      ctx.later(3600, function (st) {
        if (st.banner === n) st.bannerOut = true;
      });
      ctx.later(4000, function (st) {
        if (st.banner === n) {
          st.banner = 0;
          st.undo = null;
          st.bannerOut = false;
        }
      });
    }
    function push(route, from) {
      route.from = from || null;
      go(
        function (s) {
          s.stack.push(route);
          s.sheet = null;
        },
        { page: 'push', focus: 'back' }
      );
    }
    function pop() {
      var top = S.stack[S.stack.length - 1];
      go(
        function (s) {
          s.stack.pop();
        },
        { page: 'pop', focus: top && top.from }
      );
    }
    function home(focus) {
      go(
        function (s) {
          s.stack = [];
          s.tab = 0;
          s.sheet = null;
        },
        { page: S.stack.length ? 'pop' : 'tab', focus: focus || 'tab-0' }
      );
    }
    function switchTab(i) {
      if (i === S.tab) {
        if (S.stack.length)
          go(
            function (s) {
              s.stack = [];
            },
            { page: 'pop', focus: 'tab-' + i }
          );
        return;
      }
      go(
        function (s) {
          s.tab = i;
          s.stack = [];
          s.sheet = null;
        },
        { page: 'tab', focus: 'tab-' + i }
      );
    }
    function opener(e) {
      return e && e.currentTarget && e.currentTarget.getAttribute ? e.currentTarget.getAttribute('data-k') : null;
    }
    function openSheet(sheet, e, focus) {
      var from = opener(e);
      go(
        function (s) {
          s.sheet = sheet;
          s.alert = null;
          s.ret = from;
        },
        { sheet: true, focus: focus }
      );
    }
    function closeSheet() {
      go({ sheet: null }, { focus: S.ret });
    }
    function openAlert(alert, e, focus) {
      var from = opener(e);
      go(
        function (s) {
          s.alert = alert;
          if (from) s.ret = from;
        },
        { alert: true, focus: focus }
      );
    }
    function closeAlert() {
      go({ alert: null }, { focus: S.ret });
    }
    function snapshot() {
      return { rest: S.cart.rest, lines: copyLines(S.cart.lines) };
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      go(function (s) {
        if (u.cart) s.cart = { rest: u.cart.rest, lines: copyLines(u.cart.lines) };
        if (u.orders) s.orders = u.orders.slice();
        s.banner = 0;
        s.undo = null;
      });
    }

    /* ---------- what the user does ---------- */

    function openRest(ri, e, dish) {
      var from = opener(e);
      var seen = S.seen.indexOf(ri) >= 0 || dish !== undefined;
      go(
        function (s) {
          s.stack.push({ to: 'rest', id: ri, from: from });
          s.section = 0;
          s.sheet = dish !== undefined ? dishSheetState(ri, dish) : null;
          if (dish !== undefined) s.ret = 'dish-' + ri + '-' + dish;
          if (seen && s.seen.indexOf(ri) < 0) s.seen.push(ri);
        },
        dish !== undefined ? { page: 'push', sheet: true, focus: 'dish-add' } : { page: 'push', focus: 'back' }
      );
      scrolls['rest-' + ri] = 0;
      if (!seen)
        ctx.later(650, function (s) {
          if (s.seen.indexOf(ri) < 0) s.seen.push(ri);
        });
    }
    function dishSheetState(ri, di) {
      var kind = MENUS[ri][di][1];
      return {
        kind: 'dish',
        rest: ri,
        dish: di,
        size: 0,
        extras:
          kind >= 0
            ? OPTS[kind].extras.map(function () {
                return false;
              })
            : [],
        qty: 1,
        note: ''
      };
    }
    function openDish(ri, di, e) {
      openSheet(dishSheetState(ri, di), e, 'dish-add');
    }
    function toggleFav(ri, k) {
      var on = isFav(ri);
      go(
        function (s) {
          if (on)
            s.favs = s.favs.filter(function (x) {
              return x !== ri;
            });
          else s.favs.push(ri);
          banner(s, on ? 'unfav' : 'fav', { rest: ri });
        },
        { heart: on ? null : k }
      );
    }
    // Adding to the cart: a line like one already there adds to its count; another restaurant's dish asks first.
    function addLines(ri, lines, kind, focus) {
      if (S.cart.lines.length && S.cart.rest !== ri) {
        go(
          function (s) {
            s.alert = { kind: 'newcart', rest: ri, lines: lines, why: kind };
            s.sheet = null;
          },
          { alert: true, focus: 'newcart-ok' }
        );
        return;
      }
      go(
        function (s) {
          commit(s, ri, lines, kind);
          s.sheet = null;
        },
        {
          bump: true,
          cartbar: !S.cart.lines.length,
          focus: focus || S.ret,
          page: kind === 'reorder' ? 'push' : undefined
        }
      );
    }
    function commit(s, ri, lines, kind, was) {
      var before = was || { rest: s.cart.rest, lines: copyLines(s.cart.lines) };
      if (s.cart.rest !== ri) s.cart = { rest: ri, lines: [] };
      lines.forEach(function (l) {
        var same = null;
        s.cart.lines.forEach(function (x) {
          if (x.dish === l.dish && x.size === l.size && x.note === l.note && x.extras.join() === l.extras.join())
            same = x;
        });
        if (same) same.qty = Math.min(20, same.qty + l.qty);
        else
          s.cart.lines.push({
            id: s.seq++,
            dish: l.dish,
            size: l.size,
            extras: l.extras.slice(),
            qty: l.qty,
            note: l.note || ''
          });
      });
      if (kind === 'reorder') {
        banner(s, 'reorder', { rest: ri }, { cart: before });
        if (!s.stack.length || s.stack[s.stack.length - 1].to !== 'cart') s.stack.push({ to: 'cart', from: null });
      } else if (kind === 'fresh') banner(s, 'fresh', { rest: ri }, { cart: before });
      else banner(s, 'added', { rest: ri, dish: lines[0].dish }, { cart: before });
    }
    function quickAdd(ri, di, e) {
      S.ret = opener(e);
      addLines(ri, [{ dish: di, size: 0, extras: [], qty: 1, note: '' }], 'add', opener(e));
    }
    function changeQty(id, by) {
      var line = null;
      S.cart.lines.forEach(function (l) {
        if (l.id === id) line = l;
      });
      if (!line) return;
      if (line.qty + by <= 0) {
        var at = S.cart.lines.indexOf(line);
        var before = snapshot();
        var next = S.cart.lines[at + 1] || S.cart.lines[at - 1];
        go(
          function (s) {
            s.cart.lines = s.cart.lines.filter(function (l) {
              return l.id !== id;
            });
            if (!s.cart.lines.length) {
              s.cart.rest = -1;
              s.promoOn = false;
            }
            banner(s, 'removed', { rest: before.rest, dish: line.dish }, { cart: before });
          },
          { focus: next ? 'minus-' + next.id : 'browse' }
        );
        return;
      }
      go(function (s) {
        s.cart.lines.forEach(function (l) {
          if (l.id === id) l.qty = Math.min(20, l.qty + by);
        });
      });
    }
    function applyPromo() {
      var v = norm(S.promo).toUpperCase().replace(/\s/g, '');
      go(
        function (s) {
          s.promoOn = v === CODE;
          s.promoBad = v !== CODE;
        },
        { focus: v === CODE ? 'promo-remove' : 'promo' }
      );
    }
    // The order's steps move on by themselves; the last one asks for a rating. `gone` (ms) is how much of the order's
    // clock has already run (an order the «Screens» panel opened on its way, see visit()).
    function schedule(id, gone) {
      gone = gone || 0;
      ctx.later(Math.max(0, AT_PREP - gone), function (s) {
        var o = s.order;
        if (o && o.id === id && o.step < 1) {
          o.step = 1;
          if (s.prefs.updates) banner(s, 'preparing', { rest: o.rest });
        }
      });
      ctx.later(Math.max(0, AT_WAY - gone), function (s) {
        var o = s.order;
        if (o && o.id === id && o.step < 2) {
          o.step = 2;
          o.rideAt = Date.now();
          if (s.prefs.updates) banner(s, 'way');
        }
      });
      ctx.later(Math.max(0, AT_WAY + RIDE - gone), function (s) {
        var o = s.order;
        if (o && o.id === id && o.step < 3) {
          arrive(s, o);
          banner(s, 'delivered');
          ctx.later(1400, function (st) {
            var top = st.stack[st.stack.length - 1];
            var past = null;
            st.orders.forEach(function (x) {
              if (x.id === id) past = x;
            });
            if (top && top.to === 'track' && !st.sheet && !st.alert && past && !past.rating) {
              st.sheet = { kind: 'rate', order: id, stars: 0, tags: [], note: '' };
              st.ret = 'track-rate';
              st.fx = { sheet: true, focus: 'star-0' };
            }
          });
        }
      });
    }
    function arrive(s, o) {
      o.step = 3;
      if (
        !s.orders.some(function (x) {
          return x.id === o.id;
        })
      )
        s.orders.unshift({
          id: o.id,
          rest: o.rest,
          lines: copyLines(o.lines),
          tip: o.tip,
          promo: o.promo,
          day: 0,
          rating: 0
        });
    }
    function place() {
      if (S.placing) return;
      go({ placing: true });
      ctx.later(900, function (s) {
        if (!s.placing || !s.cart.lines.length) {
          s.placing = false;
          return;
        }
        s.placing = false;
        if (s.order && s.order.step < 3) arrive(s, s.order);
        var id = ORDER_NO + s.orderSeq++;
        s.order = {
          id: id,
          rest: s.cart.rest,
          lines: copyLines(s.cart.lines),
          tip: s.tip,
          promo: s.promoOn,
          pay: s.pay,
          addr: s.addr,
          at: Date.now(),
          step: 0,
          rideAt: 0,
          chat: [],
          typing: false,
          open: false
        };
        banner(s, 'placed', { rest: s.cart.rest });
        s.cart = { rest: -1, lines: [] };
        s.promo = '';
        s.promoOn = false;
        s.promoBad = false;
        s.undo = null;
        s.stack = [{ to: 'track', from: null }];
        s.sheet = null;
        s.alert = null;
        s.fx.page = 'rise';
        s.fx.focus = 'back';
        schedule(id);
      });
    }
    function reorder(id, e) {
      var o = pastOrder(id);
      if (!o) return;
      S.ret = opener(e);
      addLines(o.rest, copyLines(o.lines), 'reorder', 'back');
    }
    function openRate(id, e) {
      openSheet({ kind: 'rate', order: id, stars: 0, tags: [], note: '' }, e, 'star-0');
    }
    function sendChat(text, q) {
      var o = S.order;
      if (!o || (!text && q === undefined)) return;
      var id = o.id;
      go(
        function (s) {
          s.order.chat.push(q !== undefined ? { me: true, q: q } : { me: true, text: text });
          s.order.typing = true;
          if (s.sheet && s.sheet.kind === 'chat') s.sheet.text = '';
        },
        { focus: 'chat-input' }
      );
      ctx.later(1500, function (s) {
        if (!s.order || s.order.id !== id) return;
        s.order.typing = false;
        s.order.chat.push({ me: false, r: q !== undefined ? q : 0 });
      });
    }

    /* ---------- rows that scroll sideways ---------- */

    // About `per` cards in view (the next one peeks in), snapping card by card; every card is always drawn. The row
    // remembers where it was left (a redraw builds it anew), and tells its keys and dots where it is.
    function rail(name, nodes, per, o) {
      o = o || {};
      var first = Math.max(0, Math.min(railAt[name] || 0, nodes.length - 1));
      var box = el('div', 'dl-rail dl-rail--' + per + (o.cls ? ' ' + o.cls : ''));
      box.setAttribute('data-rail', name);
      if (o.label) {
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', o.label);
      }
      nodes.forEach(function (n) {
        box.appendChild(n);
      });
      after.push(function () {
        wireRail(box, name, first, o.onSettle, quiet);
      });
      return box;
    }
    function wireRail(box, name, first, onSettle, still) {
      var items = Array.prototype.slice.call(box.children);
      if (items.length < 2 || !box.isConnected) return;
      var sign = getComputedStyle(box).direction === 'rtl' ? -1 : 1;
      function stride() {
        return Math.abs(items[1].offsetLeft - items[0].offsetLeft) || box.clientWidth;
      }
      function end() {
        return Math.abs(box.scrollLeft) >= box.scrollWidth - box.clientWidth - 2;
      }
      if (first) box.scrollLeft = sign * first * stride();
      if (still || !ctx.live) return;
      var wait = 0;
      function settle() {
        clearTimeout(wait);
        var at = Math.max(0, Math.min(Math.round(Math.abs(box.scrollLeft) / stride()), items.length - 1));
        railAt[name] = at;
        if (onSettle) onSettle(at, end());
      }
      box.addEventListener(
        'scroll',
        function () {
          clearTimeout(wait);
          wait = setTimeout(settle, 160);
        },
        { passive: true }
      );
      box.addEventListener('scrollend', settle);
      // A key outside the row moves it: to card i.
      box.dlGo = function (i) {
        var to = Math.max(0, Math.min(i, items.length - 1));
        box.scrollTo({ left: sign * to * stride(), behavior: reduce ? 'auto' : 'smooth' });
      };
      box.dlAt = function () {
        return Math.round(Math.abs(box.scrollLeft) / stride());
      };
      if (onSettle) onSettle(first, end());
    }
    // The previous / next keys of a row (they stay focusable at the ends: a disabled key would drop the focus).
    function railKeys(name, per) {
      var at = railAt[name] || 0;
      var keys = [];
      ['prev', 'next'].forEach(function (d, j) {
        var b = button('dl-step' + (j ? '' : ' dl-step--prev'), null, name + '-' + d);
        b.setAttribute('aria-label', T.home[d]);
        b.appendChild(ctx.icon('chevron'));
        b.setAttribute('aria-disabled', String(j ? false : at <= 0));
        b.addEventListener('click', function () {
          var box = b.getRootNode().querySelector('[data-rail="' + name + '"]');
          if (!box || !box.dlGo || b.getAttribute('aria-disabled') === 'true') return;
          box.dlGo(box.dlAt() + (j ? per : -per));
        });
        keys.push(b);
      });
      return {
        keys: keys,
        settle: function (s, last) {
          keys[0].setAttribute('aria-disabled', String(s <= 0));
          keys[1].setAttribute('aria-disabled', String(!!last));
        }
      };
    }
    function head(title, extra) {
      var h = el('div', 'dl-head');
      h.appendChild(el('h2', null, title));
      (extra || []).forEach(function (n) {
        h.appendChild(n);
      });
      return h;
    }

    /* ---------- pages ---------- */

    // A page: the shell's header (iOS's glass round keys over the content, its title in the bar; Material's top app
    // bar, the title in the page when the shell's header is large) and its scrolling content (app.body: pull to refresh
    // where o.onRefresh is given).
    function page(name, o) {
      o = o || {};
      var p = el('div', 'dl-page' + (o.grouped && !md ? ' ios-grouped' : '') + (o.cls ? ' ' + o.cls : ''));
      var bar = kit.header(o.title || '', {
        lead: o.lead,
        trail: o.trail,
        size: md ? shell.header : shell.header === 'large' ? 'inline' : shell.header
      });
      if (o.wide) bar.classList.add('dl-nav-wide');
      var title = bar.querySelector('h1');
      p.appendChild(bar);
      var sc = kit.body(null, { k: name, bare: o.bare, notabs: o.notabs, onRefresh: o.onRefresh });
      if (o.bare) sc.classList.add('ios-scroll--bare');
      if (o.notabs) sc.classList.add('ios-scroll--notabs');
      if (o.roomy) sc.classList.add(o.roomy);
      if (!quiet && ctx.live)
        sc.addEventListener(
          'scroll',
          function () {
            scrolls[name] = sc.scrollTop;
          },
          { passive: true }
        );
      p.appendChild(sc);
      return { node: p, scroll: sc, nav: bar, title: title };
    }
    function roomFor(tabs) {
      var floats = (S.cart.lines.length ? 1 : 0) + (live() ? 1 : 0);
      if (!floats) return '';
      return tabs ? 'dl-roomy' : 'dl-roomy-low';
    }

    /* ---------- Home ---------- */

    function heart(ri, prefix) {
      var k = 'fav-' + prefix + '-' + ri;
      var b = button('dl-heart', null, k);
      b.setAttribute('aria-pressed', String(isFav(ri)));
      b.setAttribute('aria-label', fill(T.favKey, { name: T.rests[ri][0] }));
      b.appendChild(glyph(isFav(ri) ? 'heartFill' : 'heart'));
      if (fx.heart === k) b.setAttribute('data-pop', 'true');
      b.addEventListener('click', function () {
        toggleFav(ri, k);
      });
      return b;
    }
    function restCard(ri, prefix) {
      var r = RESTS[ri];
      var t = T.rests[ri];
      var box = el('li', 'dl-rcard');
      if (fx.list) box.setAttribute('data-enter', 'true');
      var open = button('dl-rcard-open', null, prefix + '-' + ri);
      var pic = el('span', 'dl-cover');
      pic.appendChild(art(r.art, r.tone, 'dl-art--cover'));
      open.appendChild(pic);
      var badges = el('span', 'dl-badges');
      if (r.tag >= 0) badges.appendChild(el('span', 'dl-badge', T.tags[r.tag]));
      if (!r.fee) {
        var fb = el('span', 'dl-badge', T.tags[2]);
        fb.setAttribute('data-tone', 'free');
        badges.appendChild(fb);
      }
      if (badges.firstChild) pic.appendChild(badges);
      pic.appendChild(el('span', 'dl-time', minutes(ri)));
      var info = el('span', 'dl-rcard-info');
      info.appendChild(el('span', 'dl-rcard-name', t[0]));
      info.appendChild(
        el('span', 'dl-rcard-sub', t[1] + ' · ' + fill(T.km, { n: num(r.km, { maximumFractionDigits: 1 }) }))
      );
      info.appendChild(meta(ri, true));
      open.appendChild(info);
      open.addEventListener('click', function (e) {
        openRest(ri, e);
      });
      box.appendChild(open);
      box.appendChild(heart(ri, prefix));
      return box;
    }
    function nearTile(ri) {
      var b = button('dl-tile', null, 'near-' + ri);
      b.appendChild(art(RESTS[ri].art, RESTS[ri].tone, 'dl-art--cover'));
      b.appendChild(el('span', 'dl-tile-name', T.rests[ri][0]));
      var m = el('span', 'dl-meta');
      m.appendChild(rating(ri));
      m.appendChild(el('span', null, '·'));
      m.appendChild(el('span', null, fill(T.km, { n: num(RESTS[ri].km, { maximumFractionDigits: 1 }) })));
      b.appendChild(m);
      b.addEventListener('click', function (e) {
        openRest(ri, e);
      });
      return b;
    }
    function fastTile(ri) {
      var b = button('dl-fast', null, 'fast-' + ri);
      b.appendChild(art(RESTS[ri].art, RESTS[ri].tone));
      b.appendChild(el('strong', null, T.rests[ri][0]));
      var c = el('span', 'dl-chip');
      c.appendChild(ctx.icon('clock'));
      c.appendChild(el('span', null, minutes(ri)));
      b.appendChild(c);
      b.addEventListener('click', function (e) {
        openRest(ri, e);
      });
      return b;
    }
    function sorted(ids, by) {
      var a = ids.slice();
      if (by === 1)
        a.sort(function (x, y) {
          return RESTS[y].rating - RESTS[x].rating;
        });
      else if (by === 2)
        a.sort(function (x, y) {
          return RESTS[x].time[0] - RESTS[y].time[0] || RESTS[x].time[1] - RESTS[y].time[1];
        });
      else if (by === 3)
        a.sort(function (x, y) {
          return RESTS[x].km - RESTS[y].km;
        });
      return a;
    }
    function allIds() {
      return RESTS.map(function (r, i) {
        return i;
      });
    }

    function homePage() {
      var where = button('dl-where', null, 'addr');
      var a = addrOf(S.addr);
      where.setAttribute('aria-label', fill(T.home.addrKey, { name: a.name }));
      where.setAttribute('aria-haspopup', 'dialog');
      where.appendChild(el('small', null, T.home.deliver));
      var line = el('span');
      line.appendChild(el('b', null, a.name));
      line.appendChild(down());
      where.appendChild(line);
      where.addEventListener('click', function (e) {
        openSheet({ kind: 'addr', view: 'list', draft: null }, e, 'addr-' + S.addr);
      });
      var me = round(el('span', null, T.account.initial), T.home.me, 'me', function () {
        switchTab(3);
      });
      me.classList.add('dl-me');
      var p = page('home', { lead: [where], trail: [me], wide: true, roomy: roomFor(true), onRefresh: synced });
      var sc = p.scroll;
      // Home's greeting stays in the page whatever the header (the bar holds the address).
      sc.appendChild(el('h1', CL.large, T.home.hello));
      sc.appendChild(el('p', 'dl-sub', T.home.sub));

      // The search: results as it is typed.
      var find = el('div', 'dl-find');
      var field = el('label', CL.search + ' dl-search');
      field.appendChild(ctx.icon('search'));
      var q = el('input');
      q.type = 'search';
      q.value = S.q;
      q.placeholder = T.home.search;
      q.setAttribute('aria-label', T.home.search);
      q.setAttribute('enterkeyhint', 'search');
      q.setAttribute('autocomplete', 'off');
      key(q, 'search');
      q.addEventListener('input', function () {
        ctx.set({ q: q.value });
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && S.q) {
          e.preventDefault();
          e.stopPropagation();
          go({ q: '' }, { focus: 'search' });
        }
      });
      field.appendChild(q);
      if (S.q) {
        var clear = button('dl-clear', null, 'search-clear');
        clear.setAttribute('aria-label', T.home.clear);
        clear.appendChild(ctx.icon('close'));
        clear.addEventListener('click', function (e) {
          e.preventDefault();
          go({ q: '' }, { focus: 'search' });
        });
        field.appendChild(clear);
      }
      find.appendChild(field);
      if (S.q) {
        var cancel = button('dl-cancel', T.home.cancel, 'search-cancel');
        cancel.addEventListener('click', function () {
          go({ q: '' }, { focus: 'search' });
        });
        find.appendChild(cancel);
      }
      sc.appendChild(find);
      if (norm(S.q)) {
        sc.appendChild(results(norm(S.q)));
        return p.node;
      }

      // The categories: a tap filters every restaurant below (and again: all of them).
      sc.appendChild(el('h2', 'dl-hide', T.home.cats));
      var cats = CAT_ART.map(function (kind, i) {
        var b = button('dl-cat', null, 'cat-' + i);
        b.setAttribute('aria-pressed', String(S.cat === i));
        b.appendChild(art(kind, CAT_TONE[i]));
        b.appendChild(el('span', null, T.cats[i]));
        b.addEventListener('click', function () {
          go(
            function (s) {
              s.cat = s.cat === i ? -1 : i;
            },
            { list: true }
          );
        });
        return b;
      });
      sc.appendChild(rail('cats', cats, 5, { label: T.home.cats }));

      // The offers: they turn by themselves; the dots and a swipe move them too.
      var offers = T.banners.map(function (bn, i) {
        var tone = ['primary', 'warning', 'secondary'][i];
        var card = el('div', 'dl-offer');
        card.setAttribute('data-tone', tone);
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', T.home.offers);
        card.setAttribute('aria-label', fill(T.home.dot, { n: num(i + 1), total: num(T.banners.length) }));
        card.appendChild(el('strong', null, fill(bn[0], { p: num(0.2, { style: 'percent' }) })));
        var sub = el('span');
        var parts = bn[1].split('{code}');
        sub.appendChild(document.createTextNode(parts[0]));
        if (parts.length > 1) {
          var code = el('bdi', null, CODE);
          sub.appendChild(code);
          sub.appendChild(document.createTextNode(parts[1]));
        }
        card.appendChild(sub);
        var cta = button('dl-offer-key', bn[2], 'offer-' + i);
        cta.addEventListener('click', function (e) {
          if (i === 0)
            go(function (s) {
              s.promo = CODE;
              s.promoBad = false;
              banner(s, 'promo');
            });
          else openRest(i === 1 ? 7 : 4, e);
        });
        card.appendChild(cta);
        card.appendChild(art(['cake', 'pie', 'cup'][i], null));
        return card;
      });
      var at = Math.max(0, Math.min(railAt.offers || 0, offers.length - 1));
      var dots = el('div', 'dl-dots');
      var dotKeys = offers.map(function (o, i) {
        var d = button(null, null, 'dot-' + i);
        d.setAttribute('aria-label', fill(T.home.dot, { n: num(i + 1), total: num(offers.length) }));
        d.setAttribute('aria-current', String(i === at));
        d.addEventListener('click', function () {
          var box = d.getRootNode().querySelector('[data-rail="offers"]');
          if (box && box.dlGo) box.dlGo(i);
        });
        dots.appendChild(d);
        return d;
      });
      var offerRail = rail('offers', offers, 1, {
        label: T.home.offers,
        onSettle: function (s) {
          dotKeys.forEach(function (d, i) {
            d.setAttribute('aria-current', String(i === s));
          });
        }
      });
      sc.appendChild(offerRail);
      sc.appendChild(dots);
      if (!quiet && ctx.live && !reduce)
        after.push(function () {
          var t = root.setInterval(function () {
            if (!offerRail.isConnected) return root.clearInterval(t);
            if (!offerRail.dlGo || S.sheet || S.alert) return;
            var rootNode = offerRail.getRootNode();
            if (offerRail.matches(':hover') || offerRail.contains(rootNode.activeElement)) return;
            var n = offerRail.dlAt() + 1;
            offerRail.dlGo(n >= offers.length ? 0 : n);
          }, 5000);
          run.timers.push(t);
        });

      // The last order, ready to order again (the identity's own button).
      var last = S.orders[0];
      if (last) {
        var again = el('div', 'dl-again');
        again.appendChild(art(RESTS[last.rest].art, RESTS[last.rest].tone));
        var tx = el('span', 'dl-again-text');
        tx.appendChild(el('small', null, T.home.last[0]));
        tx.appendChild(el('strong', null, T.rests[last.rest][0]));
        tx.appendChild(el('span', null, linesText(last.rest, last.lines)));
        again.appendChild(tx);
        var re = recipe(T.home.last[1], 'reorder-last');
        re.addEventListener('click', function (e) {
          reorder(last.id, e);
        });
        again.appendChild(re);
        sc.appendChild(again);
      }

      // Near you, the fastest
      var near = sorted(allIds(), 3).slice(0, 6);
      var nk = railKeys('near', 2);
      sc.appendChild(head(T.home.near, nk.keys));
      sc.appendChild(rail('near', near.map(nearTile), 2, { label: T.home.near, onSettle: nk.settle }));
      var fast = sorted(allIds(), 2).slice(0, 6);
      var fk = railKeys('fast', 3);
      sc.appendChild(head(T.home.fast, fk.keys));
      sc.appendChild(rail('fast', fast.map(fastTile), 3, { label: T.home.fast, onSettle: fk.settle }));

      // Every restaurant: a sort, the category's filter, the cards.
      sc.appendChild(head(T.home.all));
      var seg = el('div', CL.seg + ' dl-seg');
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-label', T.home.sortLabel);
      var sortKeys = T.home.sorts.map(function (label, i) {
        var b = button(null, label, 'sort-' + i);
        b.addEventListener('click', function () {
          pick(i);
        });
        seg.appendChild(b);
        return b;
      });
      function pick(i, moved) {
        go({ sort: i }, moved ? { focus: 'sort-' + i, list: true } : { list: true });
      }
      radios(sortKeys, S.sort, pick, false);
      sc.appendChild(seg);
      if (S.cat >= 0) {
        var f = button('dl-filter', null, 'unfilter');
        f.setAttribute('aria-label', T.home.unfilter + ': ' + T.cats[S.cat]);
        f.appendChild(el('span', null, fill(T.home.filtered, { name: T.cats[S.cat] })));
        f.appendChild(ctx.icon('close'));
        f.addEventListener('click', function () {
          go({ cat: -1 }, { focus: 'sort-' + S.sort, list: true });
        });
        sc.appendChild(f);
      }
      var shown = sorted(allIds(), S.sort).filter(function (ri) {
        return S.cat < 0 || RESTS[ri].cats.indexOf(S.cat) >= 0;
      });
      if (!shown.length) sc.appendChild(empty(T.home.none));
      else {
        var ul = el('ul', 'dl-rcards');
        shown.forEach(function (ri) {
          ul.appendChild(restCard(ri, 'rest'));
        });
        sc.appendChild(ul);
      }
      return p.node;
    }

    // What the search finds: restaurants (their name, kind, categories) and dishes, as it is typed.
    function results(q) {
      var box = el('div', 'dl-results');
      var rests = allIds().filter(function (ri) {
        var words = [T.rests[ri][0], T.rests[ri][1]].concat(
          RESTS[ri].cats.map(function (c) {
            return T.cats[c];
          })
        );
        return words.some(function (w) {
          return norm(w).indexOf(q) >= 0;
        });
      });
      var dishes = [];
      allIds().forEach(function (ri) {
        T.menus[ri].dishes.forEach(function (d, di) {
          if (norm(d[0]).indexOf(q) >= 0) dishes.push([ri, di]);
        });
      });
      dishes = dishes.slice(0, 8);
      box.setAttribute('aria-live', 'polite');
      if (!rests.length && !dishes.length) {
        box.appendChild(empty([fill(T.results[2], { q: S.q.trim() }), T.results[3]]));
        return box;
      }
      if (rests.length) {
        box.appendChild(caption(T.results[0]));
        var ul = list('dl-hits');
        rests.forEach(function (ri) {
          var b = button(CL.cell + ' dl-hit', null, 'hit-rest-' + ri);
          b.appendChild(logo(ri));
          var m = cellMain(T.rests[ri][0], null);
          m.appendChild(meta(ri));
          b.appendChild(m);
          b.appendChild(chev());
          b.addEventListener('click', function (e) {
            openRest(ri, e);
          });
          item(ul, b);
        });
        box.appendChild(ul);
      }
      if (dishes.length) {
        box.appendChild(caption(T.results[1]));
        var dl = list('dl-hits');
        dishes.forEach(function (x) {
          var b = button(CL.cell + ' dl-hit', null, 'hit-dish-' + x[0] + '-' + x[1]);
          b.appendChild(art(MENUS[x[0]][x[1]][3], RESTS[x[0]].tone));
          b.appendChild(cellMain(dishName(x[0], x[1]), T.rests[x[0]][0]));
          b.appendChild(holds('span', CL.value + ' dl-num', price(MENUS[x[0]][x[1]][2])));
          b.addEventListener('click', function (e) {
            openRest(x[0], e, x[1]);
          });
          item(dl, b);
        });
        box.appendChild(dl);
      }
      return box;
    }

    /* ---------- the restaurant ---------- */

    function inCart(ri, di) {
      if (S.cart.rest !== ri) return 0;
      return S.cart.lines.reduce(function (n, l) {
        return n + (l.dish === di ? l.qty : 0);
      }, 0);
    }
    function restPage(ri) {
      var r = RESTS[ri];
      var t = T.rests[ri];
      var M = T.menus[ri];
      var fav = round(
        glyph(isFav(ri) ? 'heartFill' : 'heart'),
        fill(T.favKey, { name: t[0] }),
        'rest-fav',
        function () {
          toggleFav(ri, 'rest-fav');
        }
      );
      fav.setAttribute('aria-pressed', String(isFav(ri)));
      if (fx.heart === 'rest-fav') fav.setAttribute('data-pop', 'true');
      var p = page('rest-' + ri, {
        lead: [backKey(pop)],
        trail: [fav],
        title: t[0],
        bare: true,
        notabs: true,
        roomy: roomFor(false),
        cls: 'dl-rest'
      });
      var name = 'rest-' + ri;
      p.node.setAttribute('data-solid', String((scrolls[name] || 0) > 120));
      var sc = p.scroll;
      var hero = el('div', 'dl-hero');
      hero.appendChild(art(r.art, r.tone, 'dl-art--cover'));
      sc.appendChild(hero);
      var headBox = el('div', 'dl-rest-head');
      var top = el('div', 'dl-rest-top');
      top.appendChild(logo(ri));
      var names = el('div');
      var h = el('h1', 'dl-rest-name', t[0]);
      h.id = 'dl-rest-title';
      names.appendChild(h);
      var sub = el('div', 'dl-rest-sub');
      sub.appendChild(el('span', 'dl-open', T.rest.open));
      sub.appendChild(document.createTextNode(' · ' + t[1]));
      names.appendChild(sub);
      top.appendChild(names);
      headBox.appendChild(top);
      var facts = el('div', 'dl-facts');
      [
        [rating(ri), fill(T.reviews, { n: num(r.count) })],
        [el('strong', null, minutes(ri)), T.rest.facts[1]],
        [
          holds('strong', r.fee ? null : 'dl-free', r.fee ? price(r.fee) : T.free),
          ctx.rich(T.rest.min, { n: price(r.min) })
        ]
      ].forEach(function (f) {
        var d = el('div');
        var s = f[0];
        if (s.tagName !== 'STRONG') {
          var w = el('strong');
          w.appendChild(s);
          s = w;
        }
        d.appendChild(s);
        d.appendChild(holds('span', null, f[1]));
        facts.appendChild(d);
      });
      headBox.appendChild(facts);
      sc.appendChild(headBox);

      // The sections: a sticky row that scrolls to each one, and follows the reading.
      var secs = el('nav', 'dl-secs');
      secs.setAttribute('aria-label', T.rest.sections);
      var current = Math.max(0, Math.min(S.section || 0, 3));
      var tabs = M.sections.map(function (label, i) {
        var b = button(null, label, 'sec-' + i);
        b.setAttribute('aria-current', String(i === current));
        secs.appendChild(b);
        return b;
      });
      sc.appendChild(secs);
      var heads = [];
      var loaded = S.seen.indexOf(ri) >= 0;
      if (!loaded) {
        var sk = el('div');
        sk.setAttribute('role', 'status');
        sk.appendChild(el('span', 'dl-hide', T.rest.loading));
        for (var n = 0; n < 4; n++) {
          var row = el('div', 'dl-skel-row');
          var lines = el('div');
          [70, 92, 40].forEach(function (w, j) {
            var bar = el('span', 'dl-skel');
            bar.style.inlineSize = w + '%';
            bar.style.blockSize = j === 0 ? '16px' : '12px';
            lines.appendChild(bar);
          });
          row.appendChild(lines);
          var pic = el('span', 'dl-skel');
          pic.style.inlineSize = '92px';
          pic.style.blockSize = '92px';
          pic.style.borderRadius = '18px';
          row.appendChild(pic);
          sk.appendChild(row);
        }
        sc.appendChild(sk);
      } else {
        M.sections.forEach(function (label, si) {
          var hd = el('h2', 'dl-sec', label);
          hd.setAttribute('data-sec', String(si));
          heads.push(hd);
          sc.appendChild(hd);
          var ul = el('ul', 'dl-dishes');
          MENUS[ri].forEach(function (d, di) {
            if (d[0] !== si) return;
            ul.appendChild(dishRow(ri, di));
          });
          sc.appendChild(ul);
        });
      }
      function mark(i) {
        tabs.forEach(function (b, j) {
          b.setAttribute('aria-current', String(i === j));
        });
        if (S.section !== i) ctx.keep({ section: i });
      }
      // A tapped section stays marked while the scroll it asked for runs (a short last section cannot reach the top).
      var held = 0;
      tabs.forEach(function (b, i) {
        b.addEventListener('click', function () {
          if (!heads[i]) return;
          mark(i);
          var y = Math.max(
            0,
            Math.min(heads[i].offsetTop - p.nav.offsetHeight - secs.offsetHeight + 6, sc.scrollHeight - sc.clientHeight)
          );
          if (Math.abs(y - sc.scrollTop) < 1) return;
          clearTimeout(held);
          held = setTimeout(
            function () {
              held = 0;
            },
            reduce ? 150 : 900
          );
          sc.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
        });
      });
      if (!quiet && ctx.live)
        sc.addEventListener(
          'scroll',
          function () {
            var y = sc.scrollTop;
            p.node.setAttribute('data-solid', String(y > hero.offsetHeight - p.nav.offsetHeight - 20));
            if (!heads.length || held) return;
            var line = y + p.nav.offsetHeight + secs.offsetHeight + 16;
            var at = 0;
            heads.forEach(function (hd, i) {
              if (hd.offsetTop <= line) at = i;
            });
            if (y + sc.clientHeight >= sc.scrollHeight - 4) at = heads.length - 1;
            if (at !== S.section) mark(at);
          },
          { passive: true }
        );
      return p.node;
    }
    function dishRow(ri, di) {
      var d = MENUS[ri][di];
      var t = T.menus[ri].dishes[di];
      var li = el('li', 'dl-dish');
      var open = button('dl-dish-open', null, 'dish-' + ri + '-' + di);
      open.setAttribute('aria-haspopup', 'dialog');
      var tx = el('span', 'dl-dish-text');
      tx.appendChild(el('span', 'dl-dish-name', t[0]));
      tx.appendChild(el('span', 'dl-dish-desc', t[1]));
      tx.appendChild(
        holds('span', 'dl-dish-price', d[1] >= 0 ? ctx.rich(T.rest.from, { n: price(d[2]) }) : price(d[2]))
      );
      open.appendChild(tx);
      open.appendChild(art(d[3], RESTS[ri].tone));
      open.addEventListener('click', function (e) {
        openDish(ri, di, e);
      });
      li.appendChild(open);
      var k = 'add-' + ri + '-' + di;
      var add = button('dl-add', null, k);
      var n = inCart(ri, di);
      add.setAttribute(
        'aria-label',
        fill(T.rest.add, { name: t[0] }) + (n ? ' (' + fill(T.rest.inCart, { n: num(n) }) + ')' : '')
      );
      if (n) {
        add.setAttribute('data-count', String(n));
        add.appendChild(el('span', null, num(n)));
      } else add.appendChild(ctx.icon('plus'));
      if (fx.bump && S.ret === k) add.setAttribute('data-pop', 'true');
      add.addEventListener('click', function (e) {
        quickAdd(ri, di, e);
      });
      li.appendChild(add);
      return li;
    }

    /* ---------- the cart ---------- */

    function stepper(line, small) {
      var box = el('div', 'dl-stepper' + (small ? ' dl-stepper--small' : ''));
      var name = dishName(S.cart.rest, line.dish);
      var minus = button(null, null, 'minus-' + line.id);
      minus.setAttribute('aria-label', line.qty > 1 ? T.dish.less + ': ' + name : fill(T.cart.remove, { name: name }));
      minus.appendChild(glyph(line.qty > 1 ? 'minus' : 'trash'));
      minus.addEventListener('click', function () {
        changeQty(line.id, -1);
      });
      var out = el('output', null, num(line.qty));
      out.setAttribute('aria-live', 'polite');
      out.setAttribute('aria-label', T.dish.qty + ': ' + num(line.qty));
      var plus = button(null, null, 'plus-' + line.id);
      plus.setAttribute('aria-label', T.dish.more + ': ' + name);
      plus.appendChild(ctx.icon('plus'));
      plus.disabled = line.qty >= 20;
      plus.addEventListener('click', function () {
        changeQty(line.id, 1);
      });
      box.appendChild(minus);
      box.appendChild(out);
      box.appendChild(plus);
      return box;
    }
    function cartPage() {
      var p = page('cart', {
        lead: [backKey(pop)],
        title: T.cart.title,
        grouped: true,
        notabs: true,
        roomy: 'dl-roomy-low'
      });
      var sc = p.scroll;
      sc.appendChild(large(T.cart.title));
      var C2 = S.cart;
      if (!C2.lines.length) {
        var browse = button(CL.btn, T.cart.empty[2], 'browse');
        browse.addEventListener('click', function () {
          home('tab-0');
        });
        sc.appendChild(empty(T.cart.empty, browse));
        return p.node;
      }
      var ri = C2.rest;
      var b = bill(ri, C2.lines, S.tip, S.promoOn);
      var top = el('div', 'dl-cart-rest');
      top.appendChild(logo(ri));
      var nm = el('div');
      nm.appendChild(el('strong', null, T.rests[ri][0]));
      nm.appendChild(el('span', null, fill(T.cart.eta, { a: num(RESTS[ri].time[0]), b: num(RESTS[ri].time[1]) })));
      top.appendChild(nm);
      var more = button('dl-link', T.cart.addMore, 'add-more');
      more.addEventListener('click', function (e) {
        var below = S.stack[S.stack.length - 2];
        if (below && below.to === 'rest' && below.id === ri) pop();
        else openRest(ri, e);
      });
      top.appendChild(more);
      sc.appendChild(top);
      var ul = list('dl-lines');
      C2.lines.forEach(function (l) {
        var c = el('div', CL.cell + ' dl-line');
        c.appendChild(art(MENUS[ri][l.dish][3], RESTS[ri].tone));
        var m = el('span', 'dl-line-main');
        m.appendChild(el('strong', null, dishName(ri, l.dish)));
        var o = optsText(ri, l);
        if (o) m.appendChild(el('span', null, o));
        m.appendChild(holds('b', null, price(unitPrice(ri, l) * l.qty)));
        c.appendChild(m);
        var side = el('div', 'dl-line-side');
        side.appendChild(stepper(l, true));
        c.appendChild(side);
        item(ul, c);
      });
      sc.appendChild(ul);

      // Where it goes
      sc.appendChild(caption(T.cart.deliver));
      var al = list();
      var a = addrOf(S.addr);
      var ac = button(CL.cell, null, 'cart-addr');
      ac.setAttribute('aria-haspopup', 'dialog');
      ac.appendChild(tile(addrIcon(a.kind), 'danger'));
      ac.appendChild(cellMain(a.name, a.line));
      ac.appendChild(chev());
      ac.addEventListener('click', function (e) {
        openSheet({ kind: 'addr', view: 'list', draft: null }, e, 'addr-' + S.addr);
      });
      item(al, ac);
      sc.appendChild(al);

      // The promo code
      sc.appendChild(caption(T.cart.promo[0], 'dl-promo-label'));
      var pr = el('div', 'dl-promo');
      pr.appendChild(glyph('tag'));
      if (S.promoOn) {
        pr.setAttribute('data-on', 'true');
        var on = el('div', 'dl-promo-on');
        var code = el('strong');
        code.appendChild(el('bdi', null, CODE));
        on.appendChild(code);
        on.appendChild(holds('span', null, ctx.rich(T.cart.promo[3], { n: price(b.off) })));
        pr.appendChild(on);
        var rm = button(CL.btn + ' ' + CL.tonal, T.cart.promo[5], 'promo-remove');
        rm.addEventListener('click', function () {
          go({ promoOn: false, promo: '' }, { focus: 'promo' });
        });
        pr.appendChild(rm);
        sc.appendChild(pr);
        sc.appendChild(el('div', 'dl-promo-gap'));
      } else {
        if (S.promoBad) pr.setAttribute('data-bad', 'true');
        var input = el('input', 'dl-input');
        key(input, 'promo');
        input.value = S.promo;
        input.placeholder = T.cart.promo[1];
        input.setAttribute('aria-labelledby', 'dl-promo-label');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocapitalize', 'characters');
        input.setAttribute('spellcheck', 'false');
        input.dir = 'ltr';
        if (S.promoBad) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', 'dl-promo-msg');
        }
        input.addEventListener('input', function () {
          ctx.keep({ promo: input.value });
          if (S.promoBad) ctx.set({ promoBad: false });
        });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            applyPromo();
          }
        });
        pr.appendChild(input);
        var ap = button(CL.btn + ' ' + CL.tonal, T.cart.promo[2], 'promo-apply');
        ap.addEventListener('click', applyPromo);
        pr.appendChild(ap);
        sc.appendChild(pr);
        if (S.promoBad) {
          var msg = el('p', 'dl-promo-msg dl-error');
          msg.id = 'dl-promo-msg';
          msg.setAttribute('role', 'alert');
          var parts = T.cart.promo[4].split('{code}');
          msg.appendChild(document.createTextNode(parts[0]));
          msg.appendChild(el('bdi', null, CODE));
          msg.appendChild(document.createTextNode(parts[1] || ''));
          sc.appendChild(msg);
        } else sc.appendChild(el('div', 'dl-promo-gap'));
      }

      // The tip
      sc.appendChild(caption(T.cart.tip[0], 'dl-tip-label'));
      var seg = el('div', CL.seg + ' dl-seg');
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-labelledby', 'dl-tip-label');
      var tipKeys = TIPS.map(function (v, i) {
        var tb = button(null, i ? null : T.cart.tip[2], 'tip-' + i);
        if (i) tb.appendChild(price(v));
        tb.addEventListener('click', function () {
          pickTip(i);
        });
        seg.appendChild(tb);
        return tb;
      });
      function pickTip(i, moved) {
        go({ tip: i }, moved ? { focus: 'tip-' + i } : {});
      }
      radios(tipKeys, S.tip, pickTip, false);
      sc.appendChild(seg);
      sc.appendChild(el('p', CL.foot, T.cart.tip[1])).style.marginBlockStart = '-6px';

      // Payment, options
      sc.appendChild(caption(T.cart.pay));
      var pl = list();
      var pc = button(CL.cell, null, 'cart-pay');
      pc.setAttribute('aria-haspopup', 'dialog');
      pc.appendChild(tile(payIcon(S.pay), 'info'));
      pc.appendChild(cellMain(T.pays[S.pay][0], paySub(S.pay)));
      pc.appendChild(chev());
      pc.addEventListener('click', function (e) {
        openSheet({ kind: 'pay' }, e, 'pay-' + S.pay);
      });
      item(pl, pc);
      item(
        pl,
        switchCell(
          S.prefs.cutlery,
          T.account.prefs[2][0],
          T.account.prefs[2][1],
          'cart-cutlery',
          glyph('bowl'),
          'success',
          function () {
            go(function (s) {
              s.prefs.cutlery = !s.prefs.cutlery;
            });
          }
        )
      );
      sc.appendChild(pl);

      // The bill
      var sum = list('dl-sum');
      [
        [T.cart.summary[0], price(b.sub)],
        [T.cart.summary[1], b.fee ? price(b.fee) : T.free],
        [T.cart.summary[2], price(b.service)],
        b.off ? [T.cart.summary[3], price(-b.off), 'off'] : null,
        b.tip ? [T.cart.summary[4], price(b.tip)] : null,
        [T.cart.summary[5], price(b.total), 'total']
      ].forEach(function (row) {
        if (!row) return;
        var li = el('li');
        if (row[2]) li.setAttribute('data-' + row[2], '');
        li.appendChild(el('span', null, row[0]));
        li.appendChild(holds('span', null, row[1]));
        sum.appendChild(li);
      });
      sc.appendChild(sum);
      sc.appendChild(holds('p', CL.foot, ctx.rich(T.cart.summary[6], { n: price(b.vat) })));
      var short = RESTS[ri].min - b.sub;
      if (short > 0) sc.appendChild(holds('p', 'dl-min', ctx.rich(T.cart.min, { n: price(short) })));

      var bar = el('div', 'dl-checkout');
      var go2 = button(CL.btn + ' dl-cta', null, 'place');
      if (S.placing) busy(go2, T.cart.placing);
      else {
        go2.appendChild(el('span', null, T.cart.place));
        go2.appendChild(holds('span', null, price(b.total)));
        if (short > 0) go2.disabled = true;
      }
      go2.addEventListener('click', place);
      bar.appendChild(go2);
      p.node.appendChild(bar);
      return p.node;
    }

    /* ---------- tracking ---------- */

    function mapNode(o) {
      var box = el('div', 'dl-map');
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', T.track.map);
      var s = svg('svg', {
        viewBox: '0 0 260 270',
        preserveAspectRatio: 'xMidYMid slice',
        'aria-hidden': 'true',
        focusable: 'false'
      });
      var xs = [0, 25, 95, 165, 235, 260];
      var ys = [0, 45, 105, 160, 215, 270];
      for (var i = 0; i < xs.length - 1; i++)
        for (var j = 0; j < ys.length - 1; j++) {
          var w = xs[i + 1] - xs[i] - 14;
          var hh = ys[j + 1] - ys[j] - 14;
          if (w <= 0 || hh <= 0) continue;
          var park = i === 3 && j === 2;
          s.appendChild(
            svg('rect', { x: xs[i] + 7, y: ys[j] + 7, width: w, height: hh, rx: 7 }, park ? 'dl-m-park' : 'dl-m-block')
          );
          if (park)
            [
              [184, 124],
              [204, 142],
              [222, 122],
              [186, 145]
            ].forEach(function (c) {
              s.appendChild(svg('circle', { cx: c[0], cy: c[1], r: 7 }, 'dl-m-tree'));
            });
        }
      [25, 95, 165, 235].forEach(function (x) {
        s.appendChild(svg('line', { x1: x, y1: 0, x2: x, y2: 270 }, 'dl-m-road'));
      });
      [45, 105, 215].forEach(function (y) {
        s.appendChild(svg('line', { x1: 0, y1: y, x2: 260, y2: y }, 'dl-m-road'));
      });
      s.appendChild(svg('line', { x1: 0, y1: 160, x2: 260, y2: 160 }, 'dl-m-road dl-m-main'));
      var pts = ROUTE.map(function (p) {
        return p.join(',');
      }).join(' ');
      s.appendChild(svg('polyline', { points: pts }, 'dl-m-way'));
      s.appendChild(svg('polyline', { points: pts }, 'dl-m-route'));
      // The restaurant, the door
      var r0 = svg('g', { transform: 'translate(' + ROUTE[0].join(' ') + ')' });
      r0.appendChild(svg('circle', { r: 14 }, 'dl-m-pin dl-m-rest'));
      var letter = svg('text', { 'text-anchor': 'middle', y: 4.5 }, 'dl-m-letter');
      letter.textContent = T.rests[o.rest][2];
      r0.appendChild(letter);
      s.appendChild(r0);
      var end = ROUTE[ROUTE.length - 1];
      var h0 = svg('g', { transform: 'translate(' + end.join(' ') + ')' });
      h0.appendChild(svg('circle', { r: 14 }, 'dl-m-pin dl-m-home'));
      var hg = svg('g', { transform: 'translate(-8.4 -8.4) scale(0.7)' });
      GLYPHS.house.forEach(function (d) {
        hg.appendChild(svg('path', { d: d }, 'dl-m-glyph'));
      });
      h0.appendChild(hg);
      s.appendChild(h0);
      // The courier, from the moment the order is being prepared
      if (o.step >= 1) {
        var c = svg('g', {}, 'dl-courier');
        var at = along(rideShare(o, now));
        c.style.transform = 'translate(' + at[0] + 'px, ' + at[1] + 'px)';
        if (o.step === 2 && ctx.live) {
          c.setAttribute('data-ride', 'true');
          c.style.animationDuration = RIDE + 'ms';
          c.style.animationDelay = -Math.max(0, now - o.rideAt) + 'ms';
        }
        if (o.step < 3) c.appendChild(svg('circle', { r: 13 }, 'dl-m-pulse'));
        c.appendChild(svg('circle', { r: 13 }, 'dl-m-dot'));
        var bg = svg('g', { transform: 'translate(-8.4 -8.4) scale(0.7)' });
        GLYPHS.bike.forEach(function (d) {
          bg.appendChild(svg('path', { d: d }, 'dl-m-glyph'));
        });
        c.appendChild(bg);
        s.appendChild(c);
        if (o.step === 2) rider = c;
      }
      box.appendChild(s);
      return box;
    }
    function trackPage() {
      var o = S.order;
      if (!o) return null;
      var p = page('track', {
        lead: [backKey(pop)],
        title: fill(T.track.title, { n: orderNo(o.id) }),
        bare: true,
        notabs: true,
        cls: 'dl-track'
      });
      var sc = p.scroll;
      sc.appendChild(mapNode(o));
      var card = el('div', 'dl-track-card');
      var st = el('div', 'dl-status');
      var words = el('div', 'dl-status-text');
      words.setAttribute('role', 'status');
      var h = el('h2', null, T.track.steps[o.step][0]);
      h.id = 'dl-track-title';
      words.appendChild(h);
      words.appendChild(el('p', null, fill(T.track.steps[o.step][1], { name: T.rests[o.rest][0] })));
      st.appendChild(words);
      var e = el('div', 'dl-eta');
      if (o.step < 3) {
        e.appendChild(el('small', null, T.track.eta));
        var big = el('strong');
        big.appendChild(eta(o));
        e.appendChild(big);
        e.appendChild(el('span', null, T.track.unit));
      } else {
        e.setAttribute('data-done', 'true');
        var ok = el('strong');
        ok.appendChild(ctx.icon('check'));
        e.appendChild(ok);
      }
      st.appendChild(e);
      card.appendChild(st);
      var bars = el('div', 'dl-bars');
      bars.setAttribute('role', 'progressbar');
      bars.setAttribute('aria-label', T.track.progress);
      bars.setAttribute('aria-valuemin', '0');
      bars.setAttribute('aria-valuemax', '3');
      bars.setAttribute('aria-valuenow', String(o.step));
      bars.setAttribute('aria-valuetext', T.track.steps[o.step][0]);
      for (var i = 0; i < 4; i++) {
        var seg = el('span');
        seg.setAttribute('data-state', i < o.step || o.step === 3 ? 'done' : i === o.step ? 'now' : 'next');
        bars.appendChild(seg);
      }
      card.appendChild(bars);
      var steps = el('ol', 'dl-steps');
      steps.setAttribute('aria-label', T.track.progress);
      var icons = [ctx.icon('check'), glyph('pot'), glyph('bike'), ctx.icon('home')];
      T.track.steps.forEach(function (sp, i) {
        var li = el('li');
        var state = i < o.step || o.step === 3 ? 'done' : i === o.step ? 'now' : 'next';
        li.setAttribute('data-state', state);
        if (state === 'now') li.setAttribute('aria-current', 'step');
        var ic = el('span', 'dl-step-icon');
        ic.setAttribute('aria-hidden', 'true');
        ic.appendChild(state === 'done' ? ctx.icon('check') : icons[i]);
        li.appendChild(ic);
        li.appendChild(el('span', null, sp[0]));
        steps.appendChild(li);
      });
      card.appendChild(steps);
      if (o.step >= 1) {
        var who = el('div', 'dl-person');
        who.appendChild(el('span', 'dl-avatar', T.track.courier[2]));
        var wt = el('div', 'dl-person-text');
        wt.appendChild(el('strong', null, T.track.courier[0]));
        wt.appendChild(el('span', null, T.track.courier[1]));
        who.appendChild(wt);
        who.appendChild(
          round(glyph('chat'), T.track.chat, 'chat', function (ev) {
            openSheet({ kind: 'chat', text: '' }, ev, 'chat-input');
          })
        );
        who.appendChild(
          round(glyph('phone'), T.track.call, 'call', function (ev) {
            openAlert({ kind: 'call' }, ev, 'call-cancel');
          })
        );
        card.appendChild(who);
      }
      var past = pastOrder(o.id);
      if (o.step === 3) {
        if (past && !past.rating) {
          var rb = button(CL.btn + ' ' + CL.wide, T.track.rate, 'track-rate');
          rb.addEventListener('click', function (ev) {
            openRate(o.id, ev);
          });
          card.appendChild(rb);
        } else if (past)
          card.appendChild(el('p', 'dl-star-word', fill(T.track.rated, { n: num(past.rating), max: num(5) })));
      }
      // The order's details
      var dl = list();
      var dk = button(CL.cell + ' dl-disclose', null, 'track-details');
      dk.setAttribute('aria-expanded', String(!!o.open));
      dk.setAttribute('aria-controls', 'dl-track-items');
      dk.appendChild(el('span', null, T.track.details));
      dk.appendChild(down());
      dk.addEventListener('click', function () {
        go(function (s) {
          s.order.open = !s.order.open;
        });
      });
      item(dl, dk);
      if (o.open) {
        var b = bill(o.rest, o.lines, o.tip, o.promo);
        var li = el('li');
        li.id = 'dl-track-items';
        o.lines.forEach(function (l) {
          var d = el('div', 'dl-detail');
          d.appendChild(el('span', null, num(l.qty) + '× ' + dishName(o.rest, l.dish)));
          d.appendChild(holds('span', null, price(unitPrice(o.rest, l) * l.qty)));
          li.appendChild(d);
        });
        var tot = el('div', 'dl-detail');
        tot.setAttribute('data-total', '');
        tot.appendChild(el('span', null, T.cart.summary[5]));
        tot.appendChild(holds('span', null, price(b.total)));
        li.appendChild(tot);
        var paid = el('div', 'dl-detail');
        paid.appendChild(el('span', null, fill(T.track.paid, { name: T.pays[o.pay][0] })));
        paid.appendChild(el('span'));
        li.appendChild(paid);
        dl.appendChild(li);
      }
      card.appendChild(dl);
      var bk = button(CL.btn + ' ' + CL.tonal + ' ' + CL.wide, T.track.home, 'track-home');
      bk.addEventListener('click', function () {
        home('tab-0');
      });
      card.appendChild(bk);
      sc.appendChild(card);
      return p.node;
    }

    /* ---------- Orders, Favourites, Account ---------- */

    function stars(n) {
      var s = el('span', 'dl-mini-stars');
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', fill(T.rating, { n: num(n), max: num(5) }));
      for (var i = 1; i <= 5; i++) {
        var g = glyph('star');
        if (i > n) g.setAttribute('data-off', 'true');
        s.appendChild(g);
      }
      return s;
    }
    // A past order's row actions (swipe on in the app shell; the keys order-<id>-more and order-<id>-act-N): order it
    // again, rate it (once), hide it from the history (with «Undo»).
    function orderActions(x) {
      var from = { currentTarget: key(el('span'), 'order-' + x.id + '-more') };
      var acts = [
        {
          label: T.orders.reorder,
          icon: glyph('bag'),
          tone: 'primary',
          run: function () {
            reorder(x.id, from);
          }
        }
      ];
      if (!x.rating)
        acts.push({
          label: T.orders.rate,
          icon: glyph('star'),
          run: function () {
            openRate(x.id, from);
          }
        });
      acts.push({
        label: T.orders.hide,
        icon: ctx.icon('close'),
        tone: 'danger',
        run: function () {
          kit.haptic('warning');
          go(
            function (s) {
              var was = s.orders.slice();
              s.orders = s.orders.filter(function (y) {
                return y.id !== x.id;
              });
              banner(s, 'hidden', { rest: x.rest }, { orders: was });
            },
            { focus: 'tab-1' }
          );
        }
      });
      return acts;
    }
    // Pulling Home or Orders down (or its «Refresh» key) brings them up to date.
    function synced(s) {
      banner(s, 'synced');
    }
    function ordersPage() {
      var p = page('orders', { title: T.orders.title, grouped: true, roomy: roomFor(true), onRefresh: synced });
      var sc = p.scroll;
      sc.appendChild(large(T.orders.title));
      var o = live();
      if (o) {
        sc.appendChild(caption(T.orders.active));
        var card = el('div', 'dl-order');
        card.setAttribute('data-live', 'true');
        var top = el('div', 'dl-order-top');
        top.appendChild(logo(o.rest));
        var tx = el('div', 'dl-order-text');
        tx.appendChild(el('strong', null, T.track.steps[o.step][0]));
        var when = el('span');
        var parts = T.home.live[1].split('{n}');
        when.appendChild(document.createTextNode(parts[0]));
        when.appendChild(eta(o));
        when.appendChild(document.createTextNode(parts[1] || ''));
        tx.appendChild(when);
        top.appendChild(tx);
        card.appendChild(top);
        card.appendChild(el('p', 'dl-order-items', linesText(o.rest, o.lines)));
        var keys = el('div', 'dl-order-keys');
        keys.appendChild(el('span', 'dl-done'));
        var tr = button(CL.btn, T.orders.track, 'orders-track');
        tr.addEventListener('click', function (e) {
          push({ to: 'track' }, opener(e));
        });
        keys.appendChild(tr);
        card.appendChild(keys);
        sc.appendChild(card);
      }
      sc.appendChild(caption(T.orders.past));
      if (!S.orders.length) sc.appendChild(empty(T.orders.empty));
      var past = el('ul', 'dl-orders');
      past.setAttribute('aria-label', T.orders.past);
      S.orders.forEach(function (x) {
        var b = bill(x.rest, x.lines, x.tip, x.promo);
        var card = el('div', 'dl-order');
        var top = el('div', 'dl-order-top');
        top.appendChild(logo(x.rest));
        var tx = el('div', 'dl-order-text');
        tx.appendChild(el('strong', null, T.rests[x.rest][0]));
        tx.appendChild(el('span', null, T.orders.days[x.day] + ' · ' + orderNo(x.id)));
        top.appendChild(tx);
        top.appendChild(holds('span', 'dl-order-total', price(b.total)));
        card.appendChild(top);
        card.appendChild(el('p', 'dl-order-items', linesText(x.rest, x.lines)));
        var keys = el('div', 'dl-order-keys');
        if (x.rating) keys.appendChild(stars(x.rating));
        else {
          var done = el('span', 'dl-done');
          done.appendChild(ctx.icon('check'));
          done.appendChild(el('span', null, T.orders.delivered));
          keys.appendChild(done);
          var rt = button(CL.btn + ' ' + CL.tonal, T.orders.rate, 'rate-' + x.id);
          rt.addEventListener('click', function (e) {
            openRate(x.id, e);
          });
          keys.appendChild(rt);
        }
        var re = button(CL.btn, T.orders.reorder, 'reorder-' + x.id);
        re.addEventListener('click', function (e) {
          reorder(x.id, e);
        });
        keys.appendChild(re);
        card.appendChild(keys);
        past.appendChild(
          kit.swipeRow(card, { k: 'order-' + x.id, title: T.rests[x.rest][0], actions: orderActions(x) })
        );
      });
      if (S.orders.length) sc.appendChild(past);
      return p.node;
    }
    function favsPage() {
      var p = page('favs', { title: T.favs.title, roomy: roomFor(true) });
      var sc = p.scroll;
      sc.appendChild(large(T.favs.title));
      if (!S.favs.length) {
        var b = button(CL.btn, T.favs.empty[2], 'favs-browse');
        b.addEventListener('click', function () {
          switchTab(0);
        });
        sc.appendChild(empty(T.favs.empty, b));
        return p.node;
      }
      var ul = el('ul', 'dl-rcards');
      S.favs.forEach(function (ri) {
        ul.appendChild(restCard(ri, 'favs'));
      });
      sc.appendChild(ul);
      return p.node;
    }
    function accountPage() {
      var A = T.account;
      var p = page('account', { title: A.title, grouped: true, roomy: roomFor(true) });
      var sc = p.scroll;
      sc.appendChild(large(A.title));
      var pl = list();
      var prof = el('div', CL.cell + ' dl-profile');
      prof.appendChild(el('span', 'dl-avatar', A.initial));
      var pm = el('span', CL.main);
      pm.appendChild(el('strong', null, A.name));
      var ph = el(
        'bdi',
        CL.sub + ' dl-num',
        '+' +
          num(966, { useGrouping: false }) +
          ' ' +
          num(55, { useGrouping: false }) +
          ' ' +
          num(123, { useGrouping: false }) +
          ' ' +
          num(4567, { useGrouping: false })
      );
      ph.dir = 'ltr';
      pm.appendChild(ph);
      prof.appendChild(pm);
      item(pl, prof);
      sc.appendChild(pl);
      var rows = list();
      var a = addrOf(S.addr);
      [
        [
          A.rows[0],
          a.name,
          glyph('pin'),
          'danger',
          function (e) {
            openSheet({ kind: 'addr', view: 'list', draft: null }, e, 'addr-' + S.addr);
          },
          'acc-addr'
        ],
        [
          A.rows[1],
          T.pays[S.pay][0],
          glyph('card'),
          'info',
          function (e) {
            openSheet({ kind: 'pay' }, e, 'pay-' + S.pay);
          },
          'acc-pay'
        ],
        [A.rows[2], price(CREDIT), glyph('wallet'), 'success', null, 'acc-credit']
      ].forEach(function (r) {
        var c = button(CL.cell, null, r[5]);
        c.appendChild(tile(r[2], r[3]));
        c.appendChild(cellMain(r[0]));
        c.appendChild(holds('span', CL.value, r[1]));
        if (r[4]) {
          c.setAttribute('aria-haspopup', 'dialog');
          c.appendChild(chev());
          c.addEventListener('click', r[4]);
        } else c.disabled = false;
        item(rows, c);
      });
      sc.appendChild(rows);
      sc.appendChild(caption(A.prefsTitle));
      var prefs = list();
      [
        ['updates', ctx.icon('bell'), 'danger'],
        ['offers', glyph('tag'), 'warning'],
        ['cutlery', glyph('bowl'), 'success']
      ].forEach(function (x, i) {
        item(
          prefs,
          switchCell(S.prefs[x[0]], A.prefs[i][0], A.prefs[i][1], 'pref-' + x[0], x[1], x[2], function () {
            go(function (s) {
              s.prefs[x[0]] = !s.prefs[x[0]];
            });
          })
        );
      });
      sc.appendChild(prefs);
      var more = list();
      var help = button(CL.cell, null, 'help');
      help.appendChild(tile(glyph('help'), 'secondary'));
      help.appendChild(cellMain(A.help));
      help.appendChild(chev());
      help.addEventListener('click', function () {
        go(function (s) {
          banner(s, 'help');
        });
      });
      item(more, help);
      sc.appendChild(more);
      var outL = list();
      var out = button(CL.cell + ' dl-danger', A.signout, 'signout');
      out.addEventListener('click', function (e) {
        openAlert({ kind: 'signout' }, e, 'out-cancel');
      });
      item(outL, out);
      sc.appendChild(outL);
      sc.appendChild(el('p', 'dl-version', fill(A.version, { n: num(VERSION, { minimumFractionDigits: 1 }) })));
      return p.node;
    }
    function outPage() {
      var p = el('div', 'dl-page dl-signin');
      p.setAttribute('data-scroll', 'out');
      p.appendChild(art('rice', 'warning'));
      var h = el('h1', null, T.out[0]);
      p.appendChild(h);
      p.appendChild(el('p', null, T.out[1]));
      var b = button(CL.btn, T.out[2], 'signin');
      b.addEventListener('click', function () {
        go(
          function (s) {
            s.out = false;
            s.tab = 0;
            s.stack = [];
            banner(s, 'in');
          },
          { page: 'fade', focus: 'tab-0' }
        );
      });
      p.appendChild(b);
      return p;
    }

    /* ---------- sheets ---------- */

    // A sheet in the shell's kind: iOS's (full when the sheet asks for it or the shell's sheets are full, a card),
    // or Material's bottom sheet (data-kind).
    function sheetBox(titleId, cls) {
      var full = / ios-sheet--full|^ios-sheet--full/.test(cls || '') || shell.sheet === 'full';
      var rest = (cls || '').replace('ios-sheet--full', '').trim();
      var box = md
        ? el('div', 'md-sheet' + (rest ? ' ' + rest : ''))
        : el(
            'div',
            'ios-sheet' +
              (full ? ' ios-sheet--full' : shell.sheet === 'card' ? ' app-sheet--card' : '') +
              (rest ? ' ' + rest : '')
          );
      if (md) box.setAttribute('data-kind', full ? 'full' : shell.sheet);
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', titleId);
      if (fx.sheet) box.setAttribute('data-enter', 'true');
      return box;
    }
    function sheetHead(box, title, titleId, lead) {
      box.appendChild(grabber());
      var hd = el('div', md ? 'md-sheet-head' : 'ios-sheet-head');
      var l = el('div', 'ios-nav-side');
      if (lead) l.appendChild(lead);
      if (lead || !md) hd.appendChild(l);
      var h = el('h2', null, title);
      h.id = titleId;
      hd.appendChild(h);
      var x = round(ctx.icon('close'), T.close, 'sheet-close', closeSheet);
      var r = el('div', 'ios-nav-side');
      r.appendChild(x);
      hd.appendChild(r);
      box.appendChild(hd);
    }
    function dishSheet() {
      var sh = S.sheet;
      var ri = sh.rest;
      var d = MENUS[ri][sh.dish];
      var t = T.menus[ri].dishes[sh.dish];
      var kind = d[1];
      var box = sheetBox('dl-dish-title', 'ios-sheet--full dl-dish-sheet');
      var body = el('div', md ? 'md-sheet-body' : 'ios-sheet-body');
      var hero = el('div', 'dl-dish-hero');
      hero.appendChild(art(d[3], RESTS[ri].tone, 'dl-art--cover'));
      hero.appendChild(grabber());
      var x = round(ctx.icon('close'), T.close, 'sheet-close', closeSheet);
      x.classList.add('dl-x');
      hero.appendChild(x);
      body.appendChild(hero);
      var info = el('div', 'dl-dish-info');
      var h = el('h2', null, t[0]);
      h.id = 'dl-dish-title';
      info.appendChild(h);
      info.appendChild(el('p', null, t[1]));
      info.appendChild(holds('span', 'dl-dish-price', price(d[2])));
      body.appendChild(info);
      var line = { dish: sh.dish, size: sh.size, extras: [], qty: sh.qty, note: sh.note };
      sh.extras.forEach(function (on, i) {
        if (on) line.extras.push(i);
      });
      if (kind >= 0) {
        var O = T.opts[kind];
        if (OPTS[kind].sizes.length > 1) {
          var hd = el('div', 'dl-opt-head');
          var ht = el('h3', null, T.dish.size);
          ht.id = 'dl-size-label';
          hd.appendChild(ht);
          var req = el('span', 'dl-req', T.dish.required);
          req.setAttribute('data-need', 'true');
          hd.appendChild(req);
          body.appendChild(hd);
          var ul = list();
          ul.setAttribute('role', 'radiogroup');
          ul.setAttribute('aria-labelledby', 'dl-size-label');
          var keys = O.sizes.map(function (label, i) {
            var b = button(CL.cell + ' dl-opt', null, 'size-' + i);
            var m = el('span', 'dl-mark');
            m.setAttribute('aria-hidden', 'true');
            b.appendChild(m);
            b.appendChild(cellMain(label));
            var add = OPTS[kind].sizes[i];
            if (add) b.appendChild(holds('span', 'dl-opt-price', ctx.rich(T.dish.plus, { n: price(add) })));
            b.addEventListener('click', function () {
              pickSize(i);
            });
            item(ul, b);
            return b;
          });
          function pickSize(i, moved) {
            go(
              function (s) {
                s.sheet.size = i;
              },
              moved ? { focus: 'size-' + i } : {}
            );
          }
          radios(keys, sh.size, pickSize, true);
          body.appendChild(ul);
        }
        var he = el('div', 'dl-opt-head');
        var het = el('h3', null, T.dish.extras);
        het.id = 'dl-extras-label';
        he.appendChild(het);
        he.appendChild(el('span', 'dl-req', T.dish.optional));
        body.appendChild(he);
        var el2 = list();
        el2.setAttribute('role', 'group');
        el2.setAttribute('aria-labelledby', 'dl-extras-label');
        O.extras.forEach(function (label, i) {
          var b = button(CL.cell + ' dl-opt', null, 'extra-' + i);
          b.setAttribute('role', 'checkbox');
          b.setAttribute('aria-checked', String(!!sh.extras[i]));
          var m = el('span', 'dl-mark');
          m.setAttribute('aria-hidden', 'true');
          if (sh.extras[i]) m.appendChild(ctx.icon('check'));
          b.appendChild(m);
          b.appendChild(cellMain(label));
          var c = OPTS[kind].extras[i];
          b.appendChild(holds('span', 'dl-opt-price', c ? ctx.rich(T.dish.plus, { n: price(c) }) : T.free));
          b.addEventListener('click', function () {
            go(function (s) {
              s.sheet.extras[i] = !s.sheet.extras[i];
            });
          });
          item(el2, b);
        });
        body.appendChild(el2);
      }
      var nl = el('label', 'dl-label', T.dish.note);
      nl.htmlFor = 'dl-dish-note';
      body.appendChild(nl);
      var note = el('textarea', 'dl-note');
      note.id = 'dl-dish-note';
      key(note, 'dish-note');
      note.rows = 2;
      note.maxLength = 120;
      note.placeholder = T.dish.notePh;
      note.value = sh.note;
      note.addEventListener('input', function () {
        ctx.keep(function (s) {
          if (s.sheet) s.sheet.note = note.value;
        });
      });
      body.appendChild(note);
      box.appendChild(body);
      var foot = el('div', 'dl-sheet-foot');
      var st = el('div', 'dl-stepper');
      st.setAttribute('role', 'group');
      st.setAttribute('aria-label', T.dish.qty);
      var minus = button(null, null, 'qty-minus');
      minus.setAttribute('aria-label', T.dish.less);
      minus.appendChild(glyph('minus'));
      minus.disabled = sh.qty <= 1;
      minus.addEventListener('click', function () {
        go(function (s) {
          s.sheet.qty = Math.max(1, s.sheet.qty - 1);
        });
      });
      var out = el('output', null, num(sh.qty));
      out.setAttribute('aria-live', 'polite');
      var plus = button(null, null, 'qty-plus');
      plus.setAttribute('aria-label', T.dish.more);
      plus.appendChild(ctx.icon('plus'));
      plus.disabled = sh.qty >= 20;
      plus.addEventListener('click', function () {
        go(function (s) {
          s.sheet.qty = Math.min(20, s.sheet.qty + 1);
        });
      });
      st.appendChild(minus);
      st.appendChild(out);
      st.appendChild(plus);
      foot.appendChild(st);
      var add = button(CL.btn + ' dl-cta', null, 'dish-add');
      add.appendChild(el('span', null, T.dish.add));
      var total = holds('span', null, price(unitPrice(ri, line) * sh.qty));
      total.setAttribute('data-total', '');
      add.appendChild(total);
      add.addEventListener('click', function () {
        var l = {
          dish: sh.dish,
          size: sh.size,
          extras: line.extras.slice(),
          qty: sh.qty,
          note: (note.value || '').trim()
        };
        addLines(ri, [l], 'add', S.ret);
      });
      foot.appendChild(add);
      box.appendChild(foot);
      return box;
    }
    function addrSheet() {
      var sh = S.sheet;
      var A = T.addr;
      if (sh.view === 'add') {
        var d = sh.draft;
        var box = sheetBox('dl-addr-title', 'ios-sheet--full');
        var bk = backKey(function () {
          go(
            function (s) {
              s.sheet.view = 'list';
            },
            { focus: 'addr-new' }
          );
        }, 'addr-back');
        sheetHead(box, A.newTitle, 'dl-addr-title', bk);
        var body = el('div', (md ? 'md-sheet-body ' : 'ios-sheet-body ') + 'dl-sheet-body');
        var mm = el('div', 'dl-minimap');
        mm.setAttribute('aria-hidden', 'true');
        mm.appendChild(glyph('pin'));
        mm.appendChild(el('span', null, A.pin));
        body.appendChild(mm);
        body.appendChild(caption(A.kindLabel, 'dl-kind-label'));
        var seg = el('div', CL.seg + ' dl-seg');
        seg.setAttribute('role', 'radiogroup');
        seg.setAttribute('aria-labelledby', 'dl-kind-label');
        var keys = A.kinds.map(function (label, i) {
          var b = button(null, label, 'kind-' + i);
          b.addEventListener('click', function () {
            pickKind(i);
          });
          seg.appendChild(b);
          return b;
        });
        function pickKind(i, moved) {
          go(
            function (s) {
              s.sheet.draft.kind = i;
            },
            moved ? { focus: 'kind-' + i } : {}
          );
        }
        radios(keys, d.kind, pickKind, false);
        body.appendChild(seg);
        var bad = d.tried && !d.district.trim();
        var fl = list();
        [
          ['district', A.district, A.districtPh],
          ['details', A.details, A.detailsPh]
        ].forEach(function (f) {
          var row = el('label', CL.cell + ' dl-field');
          if (f[0] === 'district' && bad) row.setAttribute('data-bad', 'true');
          row.appendChild(el('span', 'dl-field-label', f[1]));
          var input = el('input', 'dl-input');
          key(input, 'addr-' + f[0]);
          input.value = d[f[0]];
          input.placeholder = f[2];
          input.setAttribute('autocomplete', 'off');
          if (f[0] === 'district' && bad) {
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', 'dl-addr-err');
          }
          input.addEventListener('input', function () {
            ctx.keep(function (s) {
              if (s.sheet && s.sheet.draft) s.sheet.draft[f[0]] = input.value;
            });
          });
          input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              save();
            }
          });
          row.appendChild(input);
          item(fl, row);
        });
        body.appendChild(fl);
        if (bad) {
          var err = el('p', CL.foot + ' dl-error', A.need);
          err.id = 'dl-addr-err';
          err.setAttribute('role', 'alert');
          body.appendChild(err);
        }
        var sv = button(CL.btn + ' ' + CL.wide, A.save, 'addr-save');
        sv.addEventListener('click', save);
        body.appendChild(sv);
        box.appendChild(body);
        function save() {
          var dd = S.sheet.draft;
          if (!dd.district.trim()) {
            go(
              function (s) {
                s.sheet.draft.tried = true;
              },
              { focus: 'addr-district' }
            );
            return;
          }
          go(
            function (s) {
              s.addrs.push({ kind: dd.kind, district: dd.district.trim(), details: dd.details.trim() });
              s.addr = s.addrs.length - 1;
              s.sheet = null;
              banner(s, 'addr', { addr: s.addr });
            },
            { focus: S.ret }
          );
        }
        return box;
      }
      var lb = sheetBox('dl-addr-title');
      sheetHead(lb, A.title, 'dl-addr-title');
      var lbody = el('div', (md ? 'md-sheet-body ' : 'ios-sheet-body ') + 'dl-sheet-body');
      lbody.appendChild(caption(A.saved, 'dl-saved-label'));
      var ul = list();
      ul.setAttribute('role', 'radiogroup');
      ul.setAttribute('aria-labelledby', 'dl-saved-label');
      var keys2 = S.addrs.map(function (x, i) {
        var a = addrOf(i);
        var b = button(CL.cell, null, 'addr-' + i);
        b.appendChild(tile(addrIcon(a.kind), a.kind === 0 ? 'danger' : a.kind === 1 ? 'info' : 'success'));
        b.appendChild(cellMain(a.name, a.line));
        var ck = el('span', 'dl-check');
        ck.setAttribute('aria-hidden', 'true');
        if (i === S.addr) ck.appendChild(ctx.icon('check'));
        b.appendChild(ck);
        b.addEventListener('click', function () {
          choose(i);
        });
        item(ul, b);
        return b;
      });
      function choose(i, moved) {
        if (moved) {
          go({ addr: i }, { focus: 'addr-' + i });
          return;
        }
        go(
          function (s) {
            s.addr = i;
            s.sheet = null;
            banner(s, 'addr', { addr: i });
          },
          { focus: S.ret }
        );
      }
      radios(keys2, S.addr, choose, true);
      lbody.appendChild(ul);
      var nl = list();
      var add = button(CL.cell, null, 'addr-new');
      add.appendChild(tile(ctx.icon('plus'), 'neutral'));
      add.appendChild(cellMain(A.add));
      add.appendChild(chev());
      add.addEventListener('click', function () {
        go(
          function (s) {
            s.sheet.view = 'add';
            if (!s.sheet.draft) s.sheet.draft = { kind: 0, district: '', details: '', tried: false };
          },
          { focus: 'addr-district' }
        );
      });
      item(nl, add);
      lbody.appendChild(nl);
      lb.appendChild(lbody);
      return lb;
    }
    function paySheet() {
      var box = sheetBox('dl-pay-title');
      sheetHead(box, T.payTitle, 'dl-pay-title');
      var body = el('div', (md ? 'md-sheet-body ' : 'ios-sheet-body ') + 'dl-sheet-body');
      var ul = list();
      ul.setAttribute('role', 'radiogroup');
      ul.setAttribute('aria-labelledby', 'dl-pay-title');
      var keys = T.pays.map(function (p, i) {
        var b = button(CL.cell, null, 'pay-' + i);
        b.appendChild(tile(payIcon(i), ['info', 'neutral', 'success', 'warning'][i]));
        b.appendChild(cellMain(p[0], paySub(i)));
        var ck = el('span', 'dl-check');
        ck.setAttribute('aria-hidden', 'true');
        if (i === S.pay) ck.appendChild(ctx.icon('check'));
        b.appendChild(ck);
        b.addEventListener('click', function () {
          choose(i);
        });
        item(ul, b);
        return b;
      });
      function choose(i, moved) {
        if (moved) {
          go({ pay: i }, { focus: 'pay-' + i });
          return;
        }
        go(
          function (s) {
            s.pay = i;
            s.sheet = null;
            banner(s, 'pay', { pay: i });
          },
          { focus: S.ret }
        );
      }
      radios(keys, S.pay, choose, true);
      body.appendChild(ul);
      box.appendChild(body);
      return box;
    }
    function chatSheet() {
      var o = S.order;
      var box = sheetBox('dl-chat-title', 'ios-sheet--full');
      var lead = el('span', 'dl-avatar', T.track.courier[2]);
      lead.setAttribute('aria-hidden', 'true');
      sheetHead(box, T.track.courier[0], 'dl-chat-title', lead);
      var body = el('div', (md ? 'md-sheet-body ' : 'ios-sheet-body ') + 'dl-sheet-body');
      body.setAttribute('data-scroll', 'chat');
      var ch = el('div', 'dl-chat');
      ch.setAttribute('role', 'log');
      ch.setAttribute('aria-label', T.chat.label);
      ch.appendChild(el('p', CL.caption, T.chat.sub)).style.textAlign = 'center';
      ch.appendChild(el('div', 'dl-msg', T.chat.first));
      (o ? o.chat : []).forEach(function (m) {
        var b = el(
          'div',
          'dl-msg',
          m.me ? (m.q !== undefined ? T.chat.quick[m.q] : m.text) : T.chat.replies[m.r] || T.chat.replies[0]
        );
        if (m.me) b.setAttribute('data-me', 'true');
        ch.appendChild(b);
      });
      if (o && o.typing) {
        var ty = el('div', 'dl-typing');
        ty.setAttribute('aria-label', T.chat.typing);
        ty.setAttribute('role', 'status');
        for (var i = 0; i < 3; i++) ty.appendChild(el('span'));
        ch.appendChild(ty);
      }
      body.appendChild(ch);
      box.appendChild(body);
      var quick = el('div', 'dl-quick');
      T.chat.quick.forEach(function (q, i) {
        var b = button(null, q, 'quick-' + i);
        b.addEventListener('click', function () {
          sendChat(null, i);
        });
        quick.appendChild(b);
      });
      box.appendChild(quick);
      var comp = el('div', 'dl-compose');
      var input = el('input');
      key(input, 'chat-input');
      input.value = S.sheet.text || '';
      input.placeholder = T.chat.ph;
      input.setAttribute('aria-label', T.chat.ph);
      input.setAttribute('enterkeyhint', 'send');
      input.setAttribute('autocomplete', 'off');
      var send = button('dl-send', null, 'chat-send');
      send.setAttribute('aria-label', T.chat.send);
      send.appendChild(glyph('send'));
      function fire() {
        var v = input.value.trim();
        if (v) sendChat(v);
      }
      input.addEventListener('input', function () {
        ctx.keep(function (s) {
          if (s.sheet) s.sheet.text = input.value;
        });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          fire();
        }
      });
      send.addEventListener('click', fire);
      comp.appendChild(input);
      comp.appendChild(send);
      box.appendChild(comp);
      after.push(function () {
        body.scrollTop = body.scrollHeight;
      });
      return box;
    }
    function rateSheet() {
      var sh = S.sheet;
      var x = pastOrder(sh.order);
      if (!x) return null;
      var R = T.rate;
      var box = sheetBox('dl-rate-title');
      box.appendChild(grabber());
      var body = el('div', (md ? 'md-sheet-body ' : 'ios-sheet-body ') + 'dl-sheet-body');
      var hd = el('div', 'dl-rate-head');
      hd.appendChild(logo(x.rest));
      var h = el('h2', null, R.title);
      h.id = 'dl-rate-title';
      hd.appendChild(h);
      hd.appendChild(el('p', null, fill(R.sub, { name: T.rests[x.rest][0] })));
      body.appendChild(hd);
      var row = el('div', 'dl-stars');
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-label', R.label);
      var keys = [1, 2, 3, 4, 5].map(function (n, i) {
        var b = button(null, null, 'star-' + i);
        b.setAttribute('aria-label', fill(R.star, { n: num(n), max: num(5) }) + ' · ' + R.words[n]);
        b.setAttribute('data-on', String(n <= sh.stars));
        b.appendChild(glyph('star'));
        b.addEventListener('click', function () {
          pickStar(i);
        });
        row.appendChild(b);
        return b;
      });
      function pickStar(i, moved) {
        go(
          function (s) {
            s.sheet.stars = i + 1;
          },
          moved ? { focus: 'star-' + i } : {}
        );
      }
      radios(keys, sh.stars - 1, pickStar, false);
      if (sh.stars < 1) keys[0].tabIndex = 0;
      body.appendChild(row);
      var word = el('p', 'dl-star-word', R.words[sh.stars] || R.words[0]);
      word.setAttribute('aria-live', 'polite');
      body.appendChild(word);
      body.appendChild(caption(R.tagsLabel, 'dl-tags-label')).style.textAlign = 'center';
      var tags = el('div', 'dl-tags');
      tags.setAttribute('role', 'group');
      tags.setAttribute('aria-labelledby', 'dl-tags-label');
      R.tags.forEach(function (label, i) {
        var on = sh.tags.indexOf(i) >= 0;
        var b = button(null, label, 'tag-' + i);
        b.setAttribute('aria-pressed', String(on));
        b.addEventListener('click', function () {
          go(function (s) {
            var at = s.sheet.tags.indexOf(i);
            if (at >= 0) s.sheet.tags.splice(at, 1);
            else s.sheet.tags.push(i);
          });
        });
        tags.appendChild(b);
      });
      body.appendChild(tags);
      var note = el('textarea', 'dl-note');
      key(note, 'rate-note');
      note.rows = 2;
      note.maxLength = 200;
      note.placeholder = R.note;
      note.setAttribute('aria-label', R.note);
      note.value = sh.note;
      note.addEventListener('input', function () {
        ctx.keep(function (s) {
          if (s.sheet) s.sheet.note = note.value;
        });
      });
      body.appendChild(note);
      var keysBox = el('div', 'dl-rate-keys');
      var send = button(CL.btn + ' ' + CL.wide, R.send, 'rate-send');
      send.disabled = sh.stars < 1;
      send.addEventListener('click', function () {
        go(
          function (s) {
            var o = null;
            s.orders.forEach(function (y) {
              if (y.id === sh.order) o = y;
            });
            if (o) o.rating = s.sheet.stars;
            s.sheet = null;
            banner(s, 'rated');
          },
          { focus: S.ret }
        );
      });
      keysBox.appendChild(send);
      var later = button(CL.btn + ' ' + CL.text + ' ' + CL.wide, R.later, 'rate-later');
      later.addEventListener('click', closeSheet);
      keysBox.appendChild(later);
      body.appendChild(keysBox);
      box.appendChild(body);
      return box;
    }

    /* ---------- alerts, the banner, the tab bar, the floating bars ---------- */

    function alertBox() {
      var a = S.alert;
      var words;
      if (a.kind === 'newcart')
        words = [
          T.newCart[0],
          fill(T.newCart[1], { name: T.rests[S.cart.rest] ? T.rests[S.cart.rest][0] : '' }),
          T.newCart[2],
          T.newCart[3]
        ];
      else if (a.kind === 'call') words = T.call;
      else words = T.account.outAlert;
      var prefix = a.kind === 'newcart' ? 'newcart' : a.kind === 'call' ? 'call' : 'out';
      // Material: the kit's dialog (its scrim included).
      if (md) {
        var dialog = kit.alert(
          words[0],
          words[1],
          [
            { label: words[3], tone: 'cancel', k: prefix + '-cancel', run: closeAlert },
            { label: words[2], tone: a.kind === 'signout' ? 'danger' : 'default', k: prefix + '-ok', run: yes }
          ],
          { k: 'dl-alert', onClose: closeAlert }
        );
        if (fx.alert)
          Array.prototype.forEach.call(dialog.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return dialog;
      }
      var box = el('div', 'ios-alert');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'dl-alert-title');
      box.setAttribute('aria-describedby', 'dl-alert-text');
      if (fx.alert) box.setAttribute('data-enter', 'true');
      var h = el('h3', null, words[0]);
      h.id = 'dl-alert-title';
      box.appendChild(h);
      var p = el('p', null, words[1]);
      p.id = 'dl-alert-text';
      box.appendChild(p);
      var keys = el('div', 'ios-alert-actions');
      var cancel = button('ios-btn dl-gray', words[3], prefix + '-cancel');
      cancel.addEventListener('click', closeAlert);
      keys.appendChild(cancel);
      var ok = button('ios-btn' + (a.kind === 'signout' ? ' ios-btn--danger' : ''), words[2], prefix + '-ok');
      ok.addEventListener('click', yes);
      keys.appendChild(ok);
      box.appendChild(keys);
      return box;
      function yes() {
        if (a.kind === 'newcart')
          go(
            function (s) {
              var was = { rest: s.cart.rest, lines: copyLines(s.cart.lines) };
              s.alert = null;
              s.cart = { rest: -1, lines: [] };
              s.promoOn = false;
              commit(s, a.rest, a.lines, a.why === 'reorder' ? 'reorder' : 'fresh', was);
            },
            a.why === 'reorder'
              ? { page: 'push', bump: true, focus: 'back' }
              : { bump: true, cartbar: true, focus: S.ret }
          );
        else if (a.kind === 'call')
          go(
            function (s) {
              s.alert = null;
              banner(s, 'calling');
            },
            { focus: S.ret }
          );
        else
          go(
            function (s) {
              s.alert = null;
              s.sheet = null;
              s.out = true;
              s.stack = [];
              s.tab = 0;
              banner(s, 'out');
            },
            { page: 'fade', focus: 'signin' }
          );
      }
    }
    function bannerText() {
      var r = S.bannerRef || {};
      var name = '';
      if (r.dish !== undefined && r.rest >= 0) name = dishName(r.rest, r.dish);
      else if (r.rest !== undefined && r.rest >= 0) name = T.rests[r.rest][0];
      else if (r.addr !== undefined) name = addrOf(r.addr).name;
      else if (r.pay !== undefined) name = T.pays[r.pay][0];
      return fill(T.banner[S.bannerKind] || '', { name: name, code: CODE });
    }
    // What was done, said once: iOS's banner at the top (with «Undo» where it applies), Material's snackbar.
    function bannerNode() {
      if (md) {
        var snack = kit.toast(bannerText(), S.undo ? { action: { label: T.undo, k: 'undo', run: undo } } : {});
        if (fx.banner) snack.setAttribute('data-enter', 'true');
        else if (S.bannerOut) snack.setAttribute('data-leave', 'true');
        return snack;
      }
      var b = el('div', 'ios-banner');
      b.setAttribute('role', 'status');
      if (fx.banner) b.setAttribute('data-enter', 'true');
      else if (S.bannerOut) b.setAttribute('data-leave', 'true');
      var ic = el('span', 'dl-banner-icon');
      ic.setAttribute('aria-hidden', 'true');
      var kind = S.bannerKind;
      ic.appendChild(
        kind === 'way' || kind === 'calling'
          ? glyph(kind === 'way' ? 'bike' : 'phone')
          : kind === 'preparing'
            ? glyph('pot')
            : kind === 'fav'
              ? glyph('heartFill')
              : kind === 'added' || kind === 'reorder' || kind === 'fresh'
                ? glyph('bag')
                : ctx.icon('check')
      );
      b.appendChild(ic);
      var words = el('span', 'dl-banner-text');
      var hd = el('span', 'dl-banner-head');
      hd.appendChild(el('strong', null, T.app));
      hd.appendChild(el('span', null, T.now));
      words.appendChild(hd);
      var tx = el('span');
      var text = bannerText();
      var parts = text.split(CODE);
      tx.appendChild(document.createTextNode(parts[0]));
      if (parts.length > 1) {
        tx.appendChild(el('bdi', null, CODE));
        tx.appendChild(document.createTextNode(parts[1]));
      }
      words.appendChild(tx);
      b.appendChild(words);
      if (S.undo) {
        var u = button('dl-undo', T.undo, 'undo');
        u.addEventListener('click', undo);
        b.appendChild(u);
      }
      return b;
    }
    // The shell's navigation: iOS's floating tab bar, Material's navigation bar, a drawer opened from the header, or
    // tabs under it (the cart's floating bar is the app's main key: no floating action key).
    function tabBar() {
      var icons = [ctx.icon('home'), glyph('receipt'), glyph('heart'), ctx.icon('user')];
      var nav = kit.nav(
        T.tabs.map(function (label, i) {
          return { label: label, icon: icons[i], k: 'tab-' + i };
        }),
        S.tab,
        function (i) {
          switchTab(i);
        },
        { label: T.app, title: T.app }
      );
      // iOS's tab bar keeps this example's look: the icons stand alone in the key.
      Array.prototype.forEach.call(nav.querySelectorAll('.ios-tab > .app-tab-icon'), function (ic) {
        while (ic.firstChild) ic.parentNode.insertBefore(ic.firstChild, ic);
        ic.parentNode.removeChild(ic);
      });
      return nav;
    }
    function floats(tabs, onCart) {
      var o = live();
      var showCart = S.cart.lines.length && !onCart;
      if (!o && !showCart) return null;
      var box = el('div', 'dl-float' + (tabs ? '' : ' dl-float--low'));
      if (o) {
        var lv = button('dl-live', null, 'live');
        var ic = el('span', 'dl-live-icon');
        ic.setAttribute('aria-hidden', 'true');
        ic.appendChild(glyph(o.step >= 2 ? 'bike' : 'pot'));
        lv.appendChild(ic);
        var tx = el('span', 'dl-live-text');
        tx.appendChild(el('strong', null, T.track.steps[o.step][0]));
        var when = el('span');
        var parts = T.home.live[1].split('{n}');
        when.appendChild(document.createTextNode(parts[0]));
        when.appendChild(eta(o));
        when.appendChild(document.createTextNode(parts[1] || ''));
        tx.appendChild(when);
        lv.appendChild(tx);
        lv.appendChild(chev());
        lv.setAttribute('aria-label', T.home.live[2] + ': ' + T.track.steps[o.step][0]);
        lv.addEventListener('click', function (e) {
          push({ to: 'track' }, opener(e));
        });
        box.appendChild(lv);
      }
      if (showCart) {
        var n = count(S.cart.lines);
        var b = bill(S.cart.rest, S.cart.lines, S.tip, S.promoOn);
        var cb = button('dl-cartbar', null, 'cartbar');
        if (fx.cartbar) cb.setAttribute('data-enter', 'true');
        if (fx.bump) cb.setAttribute('data-bump', 'true');
        var c = el('span', 'dl-cartbar-count', num(n));
        c.setAttribute('aria-hidden', 'true');
        cb.appendChild(c);
        cb.appendChild(el('span', null, T.cartbar[0]));
        cb.appendChild(holds('span', null, price(b.sub)));
        cb.setAttribute(
          'aria-label',
          T.cartbar[0] + ', ' + fill(T.cartbar[1], { n: num(n) }) + ', ' + priceText(b.sub)
        );
        cb.addEventListener('click', function (e) {
          push({ to: 'cart' }, opener(e));
        });
        box.appendChild(cb);
      }
      return box;
    }

    /* ---------- the screen ---------- */

    function build(d) {
      if (d.out) return outPage();
      if (d.to === 'rest') return restPage(d.id);
      if (d.to === 'cart') return cartPage();
      if (d.to === 'track') return trackPage();
      return [homePage, ordersPage, favsPage, accountPage][d.tab || 0]();
    }
    // The page that leaves keeps nothing that names it: no keys, ids or scroll names of its own.
    function silence(node) {
      [node].concat(Array.prototype.slice.call(node.querySelectorAll('*'))).forEach(function (n) {
        [
          'data-k',
          'id',
          'for',
          'aria-labelledby',
          'aria-describedby',
          'data-scroll',
          'data-enter',
          'data-rail'
        ].forEach(function (a) {
          n.removeAttribute(a);
        });
      });
    }

    // An order that visit() put on its way has no clocks yet: they start with its first live drawing.
    if (ctx.live && S.order && S.order.resume) {
      delete S.order.resume;
      schedule(S.order.id, Math.max(0, now - S.order.at));
    }
    // A cart that empties itself of a restaurant that is gone, a sheet about a dish that is not there: back to sense.
    if (!S.cart.lines.length) S.cart.rest = -1;
    var screen = kit.screen({ className: 'dl-screen' });
    var d = here();
    var cur = build(d);
    if (!cur) {
      S.stack = [];
      d = here();
      cur = build(d);
    }
    var tabs = !S.out && !S.stack.length;
    if (fx.page) cur.setAttribute('data-enter', fx.page);
    var curScroll = cur.querySelector('[data-scroll]');
    var curName = curScroll && curScroll.getAttribute('data-scroll');
    var leave = null;
    var leaveScroll = null;
    if (ctx.live && fx.from && (fx.page === 'push' || fx.page === 'pop')) {
      quiet = true;
      leave = build(fx.from);
      quiet = false;
      if (leave) {
        var ls = leave.querySelector('[data-scroll]');
        if (ls) leaveScroll = [ls, ls.getAttribute('data-scroll')];
        silence(leave);
        leave.classList.add('dl-leave');
        leave.setAttribute('data-leave', fx.page);
        leave.setAttribute('aria-hidden', 'true');
        leave.setAttribute('inert', '');
        ctx.later(480, function () {});
      }
    }
    if (leave && fx.page === 'push') screen.appendChild(leave);
    screen.appendChild(cur);
    if (leave && fx.page === 'pop') screen.appendChild(leave);
    var onCart = d.to === 'cart';
    var fl = d.out || d.to === 'track' ? null : floats(tabs, onCart);
    if (fl) screen.appendChild(fl);
    if (tabs) screen.appendChild(tabBar());

    if (S.sheet && !S.out) {
      var k = S.sheet.kind;
      var sheet =
        k === 'dish'
          ? dishSheet()
          : k === 'addr'
            ? addrSheet()
            : k === 'pay'
              ? paySheet()
              : k === 'chat' && S.order
                ? chatSheet()
                : k === 'rate'
                  ? rateSheet()
                  : null;
      if (sheet) {
        var dim = el('div', CL.scrim);
        dim.setAttribute('aria-hidden', 'true');
        if (fx.sheet) dim.setAttribute('data-enter', 'true');
        dim.addEventListener('click', closeSheet);
        screen.appendChild(dim);
        screen.appendChild(sheet);
      } else S.sheet = null;
    }
    if (S.alert && md) screen.appendChild(alertBox());
    else if (S.alert) {
      var veil = el('div', 'ios-dim');
      veil.setAttribute('aria-hidden', 'true');
      if (fx.alert) veil.setAttribute('data-enter', 'true');
      screen.appendChild(veil);
      screen.appendChild(alertBox());
    }
    // Material's snackbar waits while a sheet or a dialog covers the screen (iOS's banner shows over them).
    if (S.banner && !(md && (S.sheet || S.alert))) screen.appendChild(bannerNode());

    // Esc closes the top overlay (the alert, then the sheet); the engine keeps it otherwise.
    screen.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (S.alert) closeAlert();
      else if (S.sheet) closeSheet();
      else return;
      e.preventDefault();
    });

    var out = kit.frame({ screen: screen, label: T.app });

    // Once the drawing is on screen: a page that comes back shows where it was left, the rows go back to where
    // they were, the focus moves, and the minutes left count down in place.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!out.isConnected) return;
        if ((fx.page === 'pop' || fx.page === 'tab' || fx.page === 'fade') && curScroll && scrolls[curName])
          curScroll.scrollTop = scrolls[curName];
        if (leaveScroll) leaveScroll[0].scrollTop = scrolls[leaveScroll[1]] || 0;
        after.forEach(function (f) {
          f();
        });
        if (fx.focus) {
          var n = out.getRootNode().querySelector('[data-k="' + fx.focus + '"]');
          if (n) n.focus({ preventScroll: true });
        }
        var o = live();
        if (o && (etas.length || rider)) {
          var t = root.setInterval(function () {
            if (!out.isConnected || !live()) return root.clearInterval(t);
            var at = Date.now();
            etas.forEach(function (n) {
              n.textContent = num(minutesLeft(o, at));
            });
            if (rider && o.step === 2) {
              var p = along(rideShare(o, at));
              rider.style.transform = 'translate(' + p[0] + 'px, ' + p[1] + 'px)';
            }
          }, 1000);
          run.timers.push(t);
        }
      });
    else
      after.forEach(function (f) {
        f();
      });
    return out;
  }

  /* ---------------------------------------------------------------- the «Screens» panel */

  // Opens one of the order delivery blueprint's screens (blueprints/delivery.js) from whatever the user did: closes
  // the sheet, the alert and the banner, signs back in, and sets the tab, the stack and sample data so the screen
  // shows something. Returns false for a screen this example does not draw.
  var SCREENS = ['home', 'search', 'restaurant', 'dish', 'cart', 'tracking', 'orders', 'rating', 'addresses'];
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var lang = opts && opts.lang === 'en' ? 'en' : 'ar';
    // The sample: Al Deerah Mandi's chicken mandi for two with daqoos, and two laban.
    var REST = 0;
    var DISH = 0;
    function sampleLines() {
      return [
        { id: 0, dish: 0, size: 1, extras: [1], qty: 1, note: '' },
        { id: 0, dish: 6, size: 0, extras: [], qty: 2, note: '' }
      ];
    }
    function fillCart() {
      if (s.cart.lines.length) return;
      s.cart = {
        rest: REST,
        lines: sampleLines().map(function (l) {
          l.id = s.seq++;
          return l;
        })
      };
    }
    function pastList() {
      if (!s.orders.length) s.orders = pastOrders();
    }
    s.sheet = null;
    s.alert = null;
    s.out = false;
    s.placing = false;
    s.banner = 0;
    s.bannerOut = false;
    s.undo = null;
    s.ret = null;
    s.fx = null;
    s.q = '';
    s.stack = [];
    if (screen === 'home') {
      s.tab = 0;
    } else if (screen === 'search') {
      // A word that finds a restaurant and its dishes.
      s.tab = 0;
      s.q = lang === 'en' ? 'shawarma' : 'شاورما';
    } else if (screen === 'restaurant' || screen === 'dish') {
      s.tab = 0;
      s.stack = [{ to: 'rest', id: REST, from: null }];
      s.section = 0;
      if (s.seen.indexOf(REST) < 0) s.seen.push(REST);
      scrolls['rest-' + REST] = 0;
      if (screen === 'dish') {
        var kind = MENUS[REST][DISH][1];
        s.sheet = {
          kind: 'dish',
          rest: REST,
          dish: DISH,
          size: 0,
          extras:
            kind >= 0
              ? OPTS[kind].extras.map(function () {
                  return false;
                })
              : [],
          qty: 1,
          note: ''
        };
      }
    } else if (screen === 'cart') {
      fillCart();
      s.stack = [{ to: 'cart', from: null }];
    } else if (screen === 'tracking') {
      // The live order, or a new one already on its way (render starts its clocks: it arrives, then asks to rate).
      if (!s.order || s.order.step >= 3) {
        var at = Date.now();
        s.order = {
          id: ORDER_NO + s.orderSeq++,
          rest: REST,
          lines: sampleLines(),
          tip: s.tip,
          promo: false,
          pay: s.pay,
          addr: s.addr,
          at: at - AT_WAY,
          step: 2,
          rideAt: at,
          chat: [],
          typing: false,
          open: false,
          resume: true
        };
      }
      s.stack = [{ to: 'track', from: null }];
    } else if (screen === 'orders') {
      pastList();
      s.tab = 1;
    } else if (screen === 'rating') {
      // The rating sheet over My orders, for the first past order not rated yet (or the first one).
      pastList();
      s.tab = 1;
      var o = s.orders[0];
      s.orders.forEach(function (x) {
        if (!x.rating && o.rating) o = x;
      });
      s.sheet = { kind: 'rate', order: o.id, stars: 0, tags: [], note: '' };
    } else if (screen === 'addresses') {
      s.tab = 0;
      s.sheet = { kind: 'addr', view: 'list', draft: null };
    }
    return true;
  }

  H.scenes.delivery = { css: CSS, render: render, text: TEXT, start: start, visit: visit, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);
