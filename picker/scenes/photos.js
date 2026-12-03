/*
 * Preview scene: a photo library and editor on a computer's desktop (owner's request, 2026-11-30: five examples per
 * project type, «the computer like a real one: an experience close to 100%»). Browser: window.Hawiya.scenes.photos,
 * on the device kit (scenes/devices.js: ctx.mac, ctx.macWindow).
 *
 * A photos app in its window, working:
 *   - the sidebar: Library, Favourites, Recents, People (initials), Places (a map drawn with CSS), Imports, Recently
 *     Deleted and the albums, with counts; a new album takes its name inline; photos dragged onto an album (or onto
 *     Favourites) are added to it;
 *   - the library: Years, Months and All Photos, a memories row, a zoom slider that resizes the thumbnails, day
 *     headers that select their day, selection by click, shift-click and cmd/ctrl-click (the count shows in the
 *     toolbar), a heart on hover, an info panel, add to album and share menus, a search field;
 *   - a photo opens full in the window (it grows from its thumbnail), the arrows go to the next and the previous one,
 *     Esc goes back; favourite, info (date, place with a small map, camera, size, people, albums), rotate, share and
 *     delete (to Recently Deleted, undone from the toast; there, recover or delete forever after a confirm);
 *   - the editor: Adjust (light, colour, black & white sliders that change the photo live through CSS filters, and
 *     an automatic fix), Filters (eight previews of the same photo), Crop (aspect presets, rotate, a straighten
 *     slider, a crop frame with handles that drag, or move with the arrows), Revert to Original, Cancel and Done (the
 *     grid's thumbnail then shows the edit);
 *   - a slideshow from the toolbar, the menu or a memory: full-window fades through the photos, pause, Esc ends;
 *   - the menus: File (new album, import with a progress after which new photos appear, export, slideshow), Edit
 *     (undo, select all, delete), Image (rotate, favourite, edit, revert, add to album, info), View (zoom, sidebar,
 *     Years / Months / All Photos checked), Window and Help (the shortcuts).
 * On a narrow preview the window is the grid only: a select replaces the sidebar, a tap opens a photo (a Select key
 * picks instead), the viewer and the editor take the full width.
 *
 * The photos are drawn, not loaded: layers of gradients and clipped shapes from eight recipes (dunes, sea,
 * mountains, a city at night, palms, coffee, portraits, the rocks of AlUla) with their own colours. A photo is drawn
 * for the box it fills (a square thumbnail, a card, the viewer) by mapping its shapes into that window, so nothing
 * stands out of its box. Sample content in both preview languages, text-only DOM, logical properties, only the
 * identity's CSS variables in the styles (the photos' own colours are set on them, as a photo has its own colours).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var TODAY = 20261130;
  var YESTERDAY = 20261129;
  var RECENT = 20261101;
  var SIZES = [64, 92, 124, 168, 224];
  var RATIO = { l: 1.5, w: 16 / 9, p: 2 / 3, s: 1, f: 4 / 3, v: 0.75 };
  var ROWS = ['library', 'favs', 'recents', 'people', 'places', 'imports', 'deleted'];
  var ROW_GLYPH = ['photos', 'heart', 'clock', 'people', 'pin', 'import', 'trash'];
  var SPANS = ['years', 'months', 'all'];
  var FILTERS = [
    '',
    'saturate(1.45) contrast(1.08)',
    'sepia(0.24) saturate(1.35) hue-rotate(-8deg)',
    'saturate(1.12) hue-rotate(14deg) brightness(1.03)',
    'contrast(1.4) brightness(0.9) saturate(0.85)',
    'grayscale(1)',
    'grayscale(1) contrast(0.88) brightness(1.12)',
    'grayscale(1) contrast(1.6) brightness(0.82)'
  ];
  // Crop presets: 0 free, -1 the photo's own shape, else width / height.
  var CROPS = [0, -1, 1, 16 / 9, 4 / 3, 3 / 2];
  var CROP_NAMES = [null, null, null, [16, 9], [4, 3], [3, 2]];
  var KEYS = ['⌘N', '⌘A', '⌘R', '.', '↩', '⌫', '← →', 'Esc', '⌘Z'];
  // [ISO, focal length, aperture, shutter, long side in pixels]: camera notation, the same in both languages.
  var CAMS = [
    ['ISO 64', '24 mm', 'ƒ1.78', '1/240 s', 4032],
    ['ISO 50', '13 mm', 'ƒ2.2', '1/500 s', 4032],
    ['ISO 100', '23 mm', 'ƒ1.9', '1/60 s', 3088],
    ['ISO 200', '35 mm', 'ƒ2.0', '1/320 s', 6000]
  ];
  // The places' longitude and latitude (Riyadh, Jeddah, AlUla, Abha, Umluj, Al-Ahsa, the Empty Quarter, Taif).
  var GEO = [
    [46.72, 24.69],
    [39.17, 21.54],
    [37.92, 26.61],
    [42.5, 18.22],
    [37.27, 25.02],
    [49.59, 25.38],
    [50.2, 20.3],
    [40.42, 21.27]
  ];
  // The map's land (longitude, latitude): Arabia, Africa with Sinai, and the shore across the Gulf.
  var LAND = [
    [
      [34.9, 32.5],
      [35, 29.55],
      [35.6, 28],
      [36.6, 26.3],
      [37.4, 25],
      [38.4, 23.8],
      [39.1, 22.3],
      [39.2, 21.5],
      [40, 20.2],
      [41.2, 18.6],
      [42.3, 17.1],
      [42.8, 16],
      [52.5, 16],
      [53.5, 16.7],
      [55, 17.6],
      [56, 18.4],
      [56, 24],
      [55.3, 25.2],
      [54.4, 24.4],
      [52.6, 24.2],
      [51.6, 24],
      [51.6, 25.2],
      [51.5, 26.1],
      [51.1, 26],
      [50.8, 24.9],
      [50.2, 25.6],
      [50.1, 26.3],
      [49.6, 27],
      [48.8, 27.8],
      [48, 29],
      [47.9, 30],
      [48.6, 32.5]
    ],
    [
      [34, 32.5],
      [34.9, 32.5],
      [34.9, 29.6],
      [34.5, 28.2],
      [34.25, 27.75],
      [34, 27.6],
      [34.3, 26.1],
      [34.9, 25.1],
      [35.6, 23.9],
      [36.6, 22.2],
      [37.2, 21],
      [37.3, 19.6],
      [38.5, 18.1],
      [39.4, 16],
      [34, 16]
    ],
    [
      [48.6, 30.2],
      [49.5, 30],
      [50.6, 29.2],
      [51.4, 27.9],
      [52.6, 27.3],
      [54, 26.6],
      [55.5, 26.6],
      [56, 27.1],
      [56, 32.5],
      [48.6, 32.5]
    ]
  ];

  // [id, recipe, colours, year, month, day, hour, minute, place (-1: none), people, camera, shape]
  // Recipes: 0 dunes, 1 sea, 2 mountains, 3 city, 4 palms, 5 coffee, 6 portrait, 7 rocks.
  var BASE = [
    [1, 3, 'night', 2026, 11, 29, 20, 41, 0, [], 0, 'l'],
    [2, 3, 'blue', 2026, 11, 29, 19, 58, 0, [], 0, 'p'],
    [3, 5, 'saudi', 2026, 11, 29, 8, 15, 0, [], 0, 's'],
    [4, 6, 'warm', 2026, 11, 28, 17, 30, 0, [0], 0, 'p'],
    [5, 4, 'sunset', 2026, 11, 28, 16, 52, 0, [], 1, 'l'],
    [6, 5, 'latte', 2026, 11, 21, 7, 40, 0, [], 0, 'v'],
    [7, 6, 'cool', 2026, 11, 21, 10, 5, 0, [2], 2, 'v'],
    [8, 0, 'sunset', 2026, 11, 14, 17, 22, 6, [], 3, 'w'],
    [9, 0, 'dawn', 2026, 11, 14, 6, 31, 6, [], 3, 'l'],
    [10, 0, 'night', 2026, 11, 13, 22, 10, 6, [], 3, 'l'],
    [11, 6, 'sunset', 2026, 11, 13, 15, 0, 6, [1], 3, 'p'],
    [12, 4, 'day', 2026, 10, 24, 9, 12, 5, [0], 0, 'l'],
    [13, 4, 'golden', 2026, 10, 24, 17, 45, 5, [], 1, 'w'],
    [14, 5, 'saudi', 2026, 10, 23, 12, 30, 5, [], 0, 'f'],
    [15, 2, 'green', 2026, 9, 18, 11, 20, 3, [], 3, 'w'],
    [16, 2, 'misty', 2026, 9, 18, 7, 5, 3, [3], 0, 'l'],
    [17, 2, 'dusk', 2026, 9, 17, 18, 40, 3, [], 3, 'l'],
    [18, 6, 'cool', 2026, 9, 17, 16, 10, 3, [3], 0, 'v'],
    [19, 1, 'turquoise', 2026, 8, 6, 10, 30, 4, [], 1, 'w'],
    [20, 1, 'sunset', 2026, 8, 6, 18, 55, 4, [0, 2], 0, 'l'],
    [21, 6, 'sunset', 2026, 8, 5, 16, 20, 4, [2], 0, 's'],
    [22, 1, 'day', 2026, 8, 5, 9, 40, 4, [2], 0, 'l'],
    [23, 3, 'coast', 2026, 6, 12, 21, 15, 1, [], 0, 'l'],
    [24, 1, 'sunset', 2026, 6, 12, 18, 30, 1, [], 0, 'w'],
    [25, 5, 'dark', 2026, 6, 11, 8, 0, 1, [], 0, 's'],
    [26, 2, 'misty', 2026, 3, 20, 7, 30, 7, [], 3, 'l'],
    [27, 6, 'warm', 2026, 3, 20, 15, 45, 7, [0], 2, 'p'],
    [28, 0, 'noon', 2026, 1, 9, 12, 0, 0, [], 1, 'l'],
    [29, 7, 'sunset', 2025, 12, 27, 17, 20, 2, [], 3, 'w'],
    [30, 7, 'day', 2025, 12, 27, 10, 15, 2, [1], 3, 'l'],
    [31, 7, 'night', 2025, 12, 26, 21, 40, 2, [], 3, 'l'],
    [32, 6, 'night', 2025, 12, 26, 16, 0, 2, [1], 0, 'v'],
    [33, 0, 'dawn', 2025, 12, 26, 7, 50, 2, [1, 3], 0, 'l'],
    [34, 5, 'saudi', 2025, 12, 25, 13, 10, 2, [], 0, 's'],
    [35, 3, 'blue', 2025, 10, 3, 19, 30, 0, [], 0, 'p'],
    [36, 1, 'calm', 2025, 7, 14, 17, 5, 1, [], 0, 'l'],
    [37, 4, 'day', 2025, 4, 2, 16, 30, 5, [], 1, 'l'],
    [38, 0, 'sunset', 2024, 12, 30, 18, 0, 0, [], 0, 'l'],
    [39, 6, 'warm', 2024, 11, 15, 10, 0, 0, [3], 2, 's'],
    [40, 2, 'green', 2024, 5, 8, 6, 45, 7, [], 0, 'l'],
    // In Recently Deleted when the app opens.
    [49, 3, 'night', 2026, 11, 2, 21, 5, 0, [], 0, 'l'],
    [50, 5, 'latte', 2026, 11, 2, 9, 10, 0, [], 0, 's'],
    [51, 1, 'calm', 2026, 10, 30, 16, 40, 1, [], 0, 'l']
  ];
  // On the camera card, for File ▸ Import.
  var CARD = [
    [41, 1, 'day', 2026, 11, 30, 9, 2, 1, [], 3, 'l'],
    [42, 4, 'golden', 2026, 11, 30, 9, 4, 5, [], 3, 'l'],
    [43, 5, 'latte', 2026, 11, 30, 9, 6, -1, [], 3, 's'],
    [44, 3, 'night', 2026, 11, 30, 9, 9, 0, [], 3, 'w'],
    [45, 7, 'day', 2026, 11, 30, 9, 11, 2, [], 3, 'l'],
    [46, 0, 'noon', 2026, 11, 30, 9, 14, 6, [], 3, 'l'],
    [47, 2, 'dusk', 2026, 11, 30, 9, 17, 3, [], 3, 'l'],
    [48, 6, 'warm', 2026, 11, 30, 9, 20, -1, [0], 3, 'p']
  ];
  var ALBUMS = [
    ['a1', [29, 30, 31, 32, 33, 34]],
    ['a2', [19, 20, 22, 24, 36]],
    ['a3', [4, 7, 11, 18, 21, 27, 32, 39]],
    ['a4', [3, 6, 14, 25, 34]]
  ];
  // [cover, photos]: the memories row, named in TEXT.memories.names.
  var MEMORIES = [
    [29, [29, 30, 31, 32, 33, 34]],
    [19, [19, 20, 21, 22]],
    [1, [1, 2, 23, 35]],
    [8, [8, 9, 10, 11, 28, 33, 38]]
  ];
  var FAVS = [1, 3, 8, 15, 19, 29];

  function photo(a, imported) {
    var day = a[3] * 10000 + a[4] * 100 + a[5];
    return {
      id: a[0],
      k: a[1],
      v: a[2],
      y: a[3],
      m: a[4],
      d: a[5],
      h: a[6],
      mi: a[7],
      place: a[8],
      people: a[9],
      cam: a[10],
      r: a[11],
      day: day,
      t: day * 10000 + a[6] * 100 + a[7],
      imp: !!imported
    };
  }
  var ALL = {};
  var LIB = BASE.map(function (a) {
    return (ALL[a[0]] = photo(a));
  });
  var NEW = CARD.map(function (a) {
    return (ALL[a[0]] = photo(a, true));
  });

  var TEXT = {
    ar: {
      app: 'الصور',
      win: 'مكتبة الصور',
      side: {
        label: 'أقسام المكتبة',
        groups: ['الصور', 'أدوات', 'الألبومات'],
        rows: ['المكتبة', 'المفضلة', 'الأحدث', 'الأشخاص', 'الأماكن', 'الاستيراد', 'المحذوفة مؤخرًا'],
        add: 'ألبوم جديد',
        name: 'اسم الألبوم الجديد',
        untitled: 'ألبوم بلا اسم',
        pick: 'القسم المعروض'
      },
      albums: ['رحلة العُلا', 'البحر الأحمر', 'العائلة', 'قهوة الصباح'],
      kinds: ['كثبان رملية', 'بحر', 'جبال', 'مدينة', 'نخيل', 'قهوة', 'صورة شخصية', 'صخور'],
      places: [
        ['الرياض', 'منطقة الرياض'],
        ['جدة', 'منطقة مكة المكرمة'],
        ['العُلا', 'منطقة المدينة المنورة'],
        ['أبها', 'منطقة عسير'],
        ['أملج', 'منطقة تبوك'],
        ['الأحساء', 'المنطقة الشرقية'],
        ['الربع الخالي', 'المنطقة الشرقية'],
        ['الطائف', 'منطقة مكة المكرمة']
      ],
      people: [
        ['سارة', 'س'],
        ['خالد', 'خ'],
        ['ليان', 'ل'],
        ['عمر', 'ع']
      ],
      cameras: [
        'هاتف · الكاميرا الواسعة',
        'هاتف · الكاميرا فائقة الاتساع',
        'هاتف · الكاميرا الأمامية',
        'كاميرا بلا مرآة'
      ],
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
      date: '{w}، {d} {m} {y}',
      month: '{m} {y}',
      time: '{h}:{mm} {a}',
      ampm: ['ص', 'م'],
      range: '{a} – {b}',
      today: 'اليوم',
      yesterday: 'أمس',
      photos: ['صورة واحدة', 'صورتان', '{n} صور', '{n} صورة'],
      picked: ['صورة واحدة محددة', 'صورتان محددتان', '{n} صور محددة', '{n} صورة محددة'],
      left: ['يوم واحد متبقٍ', 'يومان متبقيان', '{n} أيام متبقية', '{n} يومًا متبقيًا'],
      spans: ['السنوات', 'الأشهر', 'كل الصور'],
      spanLabel: 'طريقة العرض',
      zoom: ['تصغير الصور', 'حجم الصور', 'تكبير الصور'],
      search: ['بحث', 'ابحث في الصور', 'امسح البحث', 'نتائج «{a}»'],
      tools: {
        sidebar: 'إظهار الشريط الجانبي أو إخفاؤه',
        fav: ['أضف إلى المفضلة', 'أزل من المفضلة'],
        info: 'معلومات',
        add: 'أضف إلى ألبوم',
        share: 'مشاركة',
        del: 'احذف',
        rotate: 'تدوير',
        edit: 'تحرير',
        play: 'عرض الشرائح',
        back: 'رجوع',
        prev: 'الصورة السابقة',
        next: 'الصورة التالية',
        select: 'تحديد',
        done: 'تم',
        selectDay: 'تحديد',
        clearDay: 'إلغاء التحديد',
        dayLabel: 'تحديد صور {a}'
      },
      memories: {
        title: 'ذكريات',
        play: 'شغّل ذكرى «{a}»',
        names: ['رحلة العُلا', 'صيف أملج', 'ليالي المدينة', 'على الكثبان']
      },
      peopleView: { lead: 'تتعرّف المكتبة على الوجوه وتجمع صور كل شخص في مكان واحد.', back: 'كل الأشخاص' },
      placesView: { map: 'خريطة الأماكن', pin: '{a}: {x}', back: 'كل الأماكن', none: 'بلا مكان' },
      deleted: {
        note: 'تبقى الصور هنا {n} يومًا، ثم تُحذف نهائيًا.',
        recover: 'استعادة',
        erase: 'حذف نهائي',
        all: 'حذف الكل'
      },
      empty: {
        favs: ['لا توجد صور مفضلة', 'اضغط القلب على أي صورة لتظهر هنا.'],
        album: ['الألبوم فارغ', 'اسحب الصور إلى اسم الألبوم في الشريط الجانبي، أو اختر «أضف إلى ألبوم» بعد تحديدها.'],
        imports: ['لا توجد صور مستوردة بعد', 'اختر «استيراد…» من قائمة «ملف» لنقل الصور من بطاقة الكاميرا.'],
        deleted: ['لا توجد صور محذوفة', 'ما تحذفه يبقى هنا مدة قبل أن يُحذف نهائيًا.'],
        search: ['لا نتائج لـ«{a}»', 'جرّب اسم مكان أو شخص، أو كلمة مثل «بحر».'],
        info: 'حدّد صورة لترى معلوماتها.'
      },
      info: {
        title: 'معلومات',
        fields: ['التاريخ', 'الكاميرا', 'الحجم', 'الأشخاص', 'الألبومات', 'المكان'],
        none: 'لا يوجد',
        close: 'إغلاق المعلومات',
        many: 'من {a} إلى {b}',
        px: '{w} × {h} بكسل',
        mb: '{n} ميجابايت'
      },
      share: { title: 'مشاركة', items: ['الرسائل', 'البريد', 'الملاحظات', 'نسخ الرابط'] },
      addTo: { title: 'أضف إلى ألبوم', make: 'ألبوم جديد…', create: 'إنشاء' },
      edit: {
        tabs: ['ضبط', 'المرشحات', 'قص'],
        tabsLabel: 'أدوات التحرير',
        adjust: ['الإضاءة', 'اللون', 'أبيض وأسود'],
        auto: 'تحسين تلقائي',
        reset: 'إعادة الضبط',
        filters: ['الأصلي', 'زاهٍ', 'دافئ', 'بارد', 'درامي', 'أحادي', 'فضي', 'داكن'],
        ratio: 'نسبة الأبعاد',
        ratios: ['حر', 'الأصلي', 'مربع'],
        rotate: 'تدوير',
        straighten: 'تقويم الميل',
        resetCrop: 'إعادة ضبط القص',
        frame: 'إطار القص: اسحبه لتحريكه، أو حرّكه بالأسهم',
        handles: ['الزاوية العليا اليسرى', 'الزاوية العليا اليمنى', 'الزاوية السفلى اليسرى', 'الزاوية السفلى اليمنى'],
        revert: 'العودة إلى الأصل',
        cancel: 'إلغاء',
        done: 'تم',
        deg: '{n}°'
      },
      show: {
        title: 'عرض الشرائح',
        keys: ['السابقة', 'إيقاف مؤقت', 'تشغيل', 'التالية', 'إنهاء العرض'],
        count: '{a} من {b}'
      },
      importer: {
        title: 'استيراد من بطاقة الكاميرا',
        lead: 'في البطاقة صور جديدة لم تُستورد بعد.',
        go: 'استيراد الكل',
        cancel: 'إلغاء',
        busy: 'جارٍ الاستيراد: {a} من {b}',
        card: ['بطاقة الكاميرا متصلة', 'فيها {x} لم تُستورد بعد.', 'استيراد…', 'إخفاء التنبيه']
      },
      confirm: {
        title: ['حذف صورة واحدة نهائيًا؟', 'حذف صورتين نهائيًا؟', 'حذف {n} صور نهائيًا؟', 'حذف {n} صورة نهائيًا؟'],
        text: 'لا يمكن التراجع عن هذا، وستُحذف من كل أجهزتك.',
        yes: 'احذف نهائيًا',
        no: 'إلغاء'
      },
      help: {
        title: 'مساعدة الصور',
        lead: 'اختصارات تسرّع عملك في المكتبة.',
        items: [
          'ألبوم جديد',
          'تحديد كل الصور',
          'تدوير الصورة',
          'إضافة إلى المفضلة أو الإزالة منها',
          'أدوات التحرير',
          'نقل إلى المحذوفة مؤخرًا',
          'الصورة السابقة والتالية',
          'الرجوع إلى المكتبة',
          'تراجع'
        ],
        ok: 'حسنًا'
      },
      menus: {
        file: ['ملف', 'ألبوم جديد', 'استيراد…', 'تصدير…', 'عرض الشرائح', 'إغلاق النافذة'],
        edit: ['تحرير', 'تراجع', 'تحديد الكل', 'إلغاء التحديد', 'حذف'],
        image: ['الصورة', 'تدوير', 'المفضلة', 'إظهار أدوات التحرير', 'العودة إلى الأصل', 'أضف إلى ألبوم…', 'معلومات'],
        view: ['عرض', 'تكبير', 'تصغير', 'الشريط الجانبي', 'السنوات', 'الأشهر', 'كل الصور'],
        window: ['نافذة', 'تصغير', 'ملء الشاشة', 'مكتبة الصور', 'نافذة المعلومات'],
        help: ['مساعدة', 'مساعدة الصور', 'اختصارات لوحة المفاتيح', 'حول الصور']
      },
      toasts: {
        trashed: [
          'نُقلت صورة واحدة إلى المحذوفة مؤخرًا',
          'نُقلت صورتان إلى المحذوفة مؤخرًا',
          'نُقلت {n} صور إلى المحذوفة مؤخرًا',
          'نُقلت {n} صورة إلى المحذوفة مؤخرًا'
        ],
        recovered: ['استُعيدت صورة واحدة', 'استُعيدت صورتان', 'استُعيدت {n} صور', 'استُعيدت {n} صورة'],
        erased: ['حُذفت صورة واحدة نهائيًا', 'حُذفت صورتان نهائيًا', 'حُذفت {n} صور نهائيًا', 'حُذفت {n} صورة نهائيًا'],
        added: [
          'أُضيفت صورة واحدة إلى «{a}»',
          'أُضيفت صورتان إلى «{a}»',
          'أُضيفت {n} صور إلى «{a}»',
          'أُضيفت {n} صورة إلى «{a}»'
        ],
        removed: [
          'أُزيلت صورة واحدة من «{a}»',
          'أُزيلت صورتان من «{a}»',
          'أُزيلت {n} صور من «{a}»',
          'أُزيلت {n} صورة من «{a}»'
        ],
        exported: [
          'صُدّرت صورة واحدة إلى التنزيلات',
          'صُدّرت صورتان إلى التنزيلات',
          'صُدّرت {n} صور إلى التنزيلات',
          'صُدّرت {n} صورة إلى التنزيلات'
        ],
        imported: ['استُوردت صورة واحدة', 'استُوردت صورتان', 'استُوردت {n} صور', 'استُوردت {n} صورة'],
        faved: [
          'أُضيفت صورة واحدة إلى المفضلة',
          'أُضيفت صورتان إلى المفضلة',
          'أُضيفت {n} صور إلى المفضلة',
          'أُضيفت {n} صورة إلى المفضلة'
        ],
        exporting: 'جارٍ التصدير…',
        already: 'الصور موجودة في «{a}» من قبل',
        made: 'أُنشئ الألبوم «{a}»',
        reverted: 'أُعيدت الصورة إلى أصلها',
        shared: 'أُرسلت عبر «{a}»',
        copied: 'نُسخ رابط المشاركة',
        undo: 'تراجع',
        undone: 'تم التراجع'
      }
    },
    en: {
      app: 'Photos',
      win: 'Photos Library',
      side: {
        label: 'Library sections',
        groups: ['Photos', 'Utilities', 'Albums'],
        rows: ['Library', 'Favourites', 'Recents', 'People', 'Places', 'Imports', 'Recently Deleted'],
        add: 'New album',
        name: 'New album name',
        untitled: 'Untitled Album',
        pick: 'Showing'
      },
      albums: ['AlUla Trip', 'Red Sea', 'Family', 'Morning Coffee'],
      kinds: ['Sand dunes', 'Sea', 'Mountains', 'City', 'Palms', 'Coffee', 'Portrait', 'Rocks'],
      places: [
        ['Riyadh', 'Riyadh Province'],
        ['Jeddah', 'Makkah Province'],
        ['AlUla', 'Madinah Province'],
        ['Abha', 'Asir Province'],
        ['Umluj', 'Tabuk Province'],
        ['Al-Ahsa', 'Eastern Province'],
        ['Empty Quarter', 'Eastern Province'],
        ['Taif', 'Makkah Province']
      ],
      people: [
        ['Sara', 'S'],
        ['Khalid', 'K'],
        ['Layan', 'L'],
        ['Omar', 'O']
      ],
      cameras: ['Phone · Wide camera', 'Phone · Ultra Wide camera', 'Phone · Front camera', 'Mirrorless camera'],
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
      date: '{w}, {m} {d}, {y}',
      month: '{m} {y}',
      time: '{h}:{mm} {a}',
      ampm: ['AM', 'PM'],
      range: '{a} – {b}',
      today: 'Today',
      yesterday: 'Yesterday',
      photos: ['1 photo', '2 photos', '{n} photos', '{n} photos'],
      picked: ['1 photo selected', '2 photos selected', '{n} photos selected', '{n} photos selected'],
      left: ['1 day left', '2 days left', '{n} days left', '{n} days left'],
      spans: ['Years', 'Months', 'All Photos'],
      spanLabel: 'View by',
      zoom: ['Smaller thumbnails', 'Thumbnail size', 'Larger thumbnails'],
      search: ['Search', 'Search your photos', 'Clear search', 'Results for “{a}”'],
      tools: {
        sidebar: 'Show or hide the sidebar',
        fav: ['Add to Favourites', 'Remove from Favourites'],
        info: 'Info',
        add: 'Add to album',
        share: 'Share',
        del: 'Delete',
        rotate: 'Rotate',
        edit: 'Edit',
        play: 'Slideshow',
        back: 'Back',
        prev: 'Previous photo',
        next: 'Next photo',
        select: 'Select',
        done: 'Done',
        selectDay: 'Select',
        clearDay: 'Deselect',
        dayLabel: 'Select the photos of {a}'
      },
      memories: {
        title: 'Memories',
        play: 'Play the memory “{a}”',
        names: ['AlUla Trip', 'Summer in Umluj', 'City Nights', 'On the Dunes']
      },
      peopleView: { lead: 'The library recognises faces and keeps each person’s photos together.', back: 'All people' },
      placesView: { map: 'Map of places', pin: '{a}: {x}', back: 'All places', none: 'No location' },
      deleted: {
        note: 'Photos stay here for {n} days, then they are deleted forever.',
        recover: 'Recover',
        erase: 'Delete Forever',
        all: 'Delete All'
      },
      empty: {
        favs: ['No favourites yet', 'Click the heart on any photo to see it here.'],
        album: [
          'This album is empty',
          'Drag photos onto the album’s name in the sidebar, or select them and choose “Add to album”.'
        ],
        imports: ['No imports yet', 'Choose “Import…” in the File menu to bring photos in from the camera card.'],
        deleted: ['No recently deleted photos', 'What you delete waits here for a while before it is gone for good.'],
        search: ['No results for “{a}”', 'Try a place or a person, or a word like “sea”.'],
        info: 'Select a photo to see its info.'
      },
      info: {
        title: 'Info',
        fields: ['Date', 'Camera', 'Size', 'People', 'Albums', 'Place'],
        none: 'None',
        close: 'Close info',
        many: '{a} to {b}',
        px: '{w} × {h} pixels',
        mb: '{n} MB'
      },
      share: { title: 'Share', items: ['Messages', 'Mail', 'Notes', 'Copy Link'] },
      addTo: { title: 'Add to album', make: 'New album…', create: 'Create' },
      edit: {
        tabs: ['Adjust', 'Filters', 'Crop'],
        tabsLabel: 'Edit tools',
        adjust: ['Light', 'Colour', 'Black & White'],
        auto: 'Auto',
        reset: 'Reset',
        filters: ['Original', 'Vivid', 'Warm', 'Cool', 'Dramatic', 'Mono', 'Silvertone', 'Noir'],
        ratio: 'Aspect',
        ratios: ['Freeform', 'Original', 'Square'],
        rotate: 'Rotate',
        straighten: 'Straighten',
        resetCrop: 'Reset crop',
        frame: 'Crop frame: drag it to move it, or move it with the arrow keys',
        handles: ['Top-left corner', 'Top-right corner', 'Bottom-left corner', 'Bottom-right corner'],
        revert: 'Revert to Original',
        cancel: 'Cancel',
        done: 'Done',
        deg: '{n}°'
      },
      show: {
        title: 'Slideshow',
        keys: ['Previous', 'Pause', 'Play', 'Next', 'End slideshow'],
        count: '{a} of {b}'
      },
      importer: {
        title: 'Import from the camera card',
        lead: 'The card holds new photos that are not in your library yet.',
        go: 'Import All',
        cancel: 'Cancel',
        busy: 'Importing {a} of {b}',
        card: ['Camera card connected', 'It holds {x} not in your library yet.', 'Import…', 'Hide this notice']
      },
      confirm: {
        title: [
          'Delete 1 photo forever?',
          'Delete 2 photos forever?',
          'Delete {n} photos forever?',
          'Delete {n} photos forever?'
        ],
        text: 'This can’t be undone. They will be deleted from all your devices.',
        yes: 'Delete Forever',
        no: 'Cancel'
      },
      help: {
        title: 'Photos Help',
        lead: 'Shortcuts that speed up your work in the library.',
        items: [
          'New album',
          'Select all photos',
          'Rotate the photo',
          'Add to Favourites or remove',
          'Edit tools',
          'Move to Recently Deleted',
          'Previous and next photo',
          'Back to the library',
          'Undo'
        ],
        ok: 'OK'
      },
      menus: {
        file: ['File', 'New Album', 'Import…', 'Export…', 'Play Slideshow', 'Close Window'],
        edit: ['Edit', 'Undo', 'Select All', 'Deselect All', 'Delete'],
        image: ['Image', 'Rotate', 'Favourite', 'Show Edit Tools', 'Revert to Original', 'Add to Album…', 'Info'],
        view: ['View', 'Zoom In', 'Zoom Out', 'Sidebar', 'Years', 'Months', 'All Photos'],
        window: ['Window', 'Minimize', 'Full Screen', 'Photos Library', 'Info Window'],
        help: ['Help', 'Photos Help', 'Keyboard Shortcuts', 'About Photos']
      },
      toasts: {
        trashed: [
          'Moved 1 photo to Recently Deleted',
          'Moved 2 photos to Recently Deleted',
          'Moved {n} photos to Recently Deleted',
          'Moved {n} photos to Recently Deleted'
        ],
        recovered: ['Recovered 1 photo', 'Recovered 2 photos', 'Recovered {n} photos', 'Recovered {n} photos'],
        erased: [
          'Deleted 1 photo forever',
          'Deleted 2 photos forever',
          'Deleted {n} photos forever',
          'Deleted {n} photos forever'
        ],
        added: [
          'Added 1 photo to “{a}”',
          'Added 2 photos to “{a}”',
          'Added {n} photos to “{a}”',
          'Added {n} photos to “{a}”'
        ],
        removed: [
          'Removed 1 photo from “{a}”',
          'Removed 2 photos from “{a}”',
          'Removed {n} photos from “{a}”',
          'Removed {n} photos from “{a}”'
        ],
        exported: [
          'Exported 1 photo to Downloads',
          'Exported 2 photos to Downloads',
          'Exported {n} photos to Downloads',
          'Exported {n} photos to Downloads'
        ],
        imported: ['Imported 1 photo', 'Imported 2 photos', 'Imported {n} photos', 'Imported {n} photos'],
        faved: [
          'Added 1 photo to Favourites',
          'Added 2 photos to Favourites',
          'Added {n} photos to Favourites',
          'Added {n} photos to Favourites'
        ],
        exporting: 'Exporting…',
        already: 'Already in “{a}”',
        made: 'Created the album “{a}”',
        reverted: 'Reverted to the original',
        shared: 'Sent with {a}',
        copied: 'Share link copied',
        undo: 'Undo',
        undone: 'Undone'
      }
    }
  };

  /* ---------------------------------------------------------------- drawing the photos */

  // Each photo is a list of layers in its own space: x and y from 0 to 1 across its width and height; sizes given
  // in widths (r, rx, ry) so that a circle stays round. A layer is drawn for a window of that space (the part a
  // box shows), straightened by an angle, so every layer is exactly its box (nothing stands out).
  var DUNES = {
    sunset: {
      sky: [
        ['#2d2559', 0],
        ['#86407a', 0.26],
        ['#e2664f', 0.48],
        ['#f7b26a', 0.6]
      ],
      sun: [0.68, 0.55, 0.06, '#ffe6a6', 'rgba(255,186,110,0.55)'],
      sand: [
        ['#9a4a36', '#6d3027'],
        ['#c05d3a', '#8e4130'],
        ['#dc7a45', '#a8532f'],
        ['#eea05c', '#c76d3b']
      ]
    },
    dawn: {
      sky: [
        ['#6f86c2', 0],
        ['#d9a3a6', 0.38],
        ['#fbd7b4', 0.58]
      ],
      sun: [0.24, 0.58, 0.045, '#fff3d9', 'rgba(255,224,186,0.6)'],
      sand: [
        ['#c8968a', '#a87668'],
        ['#d7a487', '#b98568'],
        ['#e6b78f', '#c99770'],
        ['#f2cb9e', '#d9ab7c']
      ]
    },
    noon: {
      sky: [
        ['#2f7fd0', 0],
        ['#8cc6ef', 0.42],
        ['#d9eefa', 0.6]
      ],
      sun: [0.84, 0.12, 0.04, '#fffbea', 'rgba(255,255,235,0.75)'],
      sand: [
        ['#d29a55', '#b7803f'],
        ['#e0ad66', '#c4904c'],
        ['#ebbe78', '#d1a05a'],
        ['#f5cf8c', '#dfb16a']
      ]
    },
    night: {
      sky: [
        ['#050922', 0],
        ['#141d48', 0.42],
        ['#2f2c5c', 0.62]
      ],
      sun: [0.8, 0.17, 0.03, '#f3f0e1', 'rgba(210,220,255,0.35)'],
      sand: [
        ['#1d1a33', '#151226'],
        ['#27223f', '#1b172f'],
        ['#322b4c', '#231d39'],
        ['#3e3559', '#2b2442']
      ],
      stars: true,
      tent: true
    }
  };
  var SEA = {
    day: {
      sky: [
        ['#3a8bd6', 0],
        ['#9fd1f2', 0.4],
        ['#def1fb', 0.55]
      ],
      h: 0.55,
      sea: [
        ['#1a6aa3', 0.55],
        ['#2689bd', 0.68],
        ['#4fb7cf', 0.84]
      ],
      sun: [0.78, 0.14, 0.035, '#fffbe8', 'rgba(255,255,230,0.7)'],
      sand: ['#f1ddb0', '#e2c590'],
      clouds: 3
    },
    sunset: {
      sky: [
        ['#2c2356', 0],
        ['#9b4470', 0.28],
        ['#ea7350', 0.46],
        ['#f7b06a', 0.57]
      ],
      h: 0.58,
      sea: [
        ['#4a3d72', 0.58],
        ['#6b4772', 0.7],
        ['#2a2650', 1]
      ],
      sun: [0.5, 0.57, 0.075, '#ffd98c', 'rgba(255,170,100,0.6)'],
      reflect: 'rgba(255,190,120,0.5)'
    },
    calm: {
      sky: [
        ['#a6b4c4', 0],
        ['#cfd8e1', 0.35],
        ['#e4e9ee', 0.52]
      ],
      h: 0.52,
      sea: [
        ['#7690a3', 0.52],
        ['#8ea6b6', 0.75],
        ['#a8bcc8', 1]
      ],
      sand: ['#d9cdb6', '#c4b597'],
      clouds: 4
    },
    turquoise: {
      sky: [
        ['#2a8ddc', 0],
        ['#a3daf6', 0.48],
        ['#e0f4fc', 0.56]
      ],
      h: 0.56,
      sea: [
        ['#0b5c96', 0.56],
        ['#1387b3', 0.66],
        ['#2bbcc6', 0.8],
        ['#7cdfd2', 0.9]
      ],
      sun: [0.2, 0.12, 0.035, '#fffbe8', 'rgba(255,255,235,0.6)'],
      sand: ['#f6e7c6', '#ead3a2'],
      boat: true,
      clouds: 2
    }
  };
  var MOUNT = {
    green: {
      sky: [
        ['#6fa9e0', 0],
        ['#bcdcf3', 0.4],
        ['#eaf4fb', 0.6]
      ],
      ranges: [
        ['#9fb8cb', '#b7c9d6'],
        ['#6e9377', '#7fa386'],
        ['#4a7656', '#56845f'],
        ['#2f5a3c', '#376644']
      ],
      mist: 'rgba(255,255,255,0.45)',
      sun: [0.75, 0.15, 'rgba(255,255,230,0.6)']
    },
    misty: {
      sky: [
        ['#c3ccd5', 0],
        ['#e4e8ec', 0.45],
        ['#f1f3f5', 0.6]
      ],
      ranges: [
        ['#b3bcc5', '#c3cad1'],
        ['#939faa', '#a3adb7'],
        ['#6d7a86', '#7b8792'],
        ['#48535e', '#55606b']
      ],
      mist: 'rgba(250,251,252,0.65)'
    },
    dusk: {
      sky: [
        ['#232a5a', 0],
        ['#764c7e', 0.32],
        ['#d8807a', 0.5],
        ['#f2b98a', 0.6]
      ],
      ranges: [
        ['#5f4d7c', '#6c5888'],
        ['#463a63', '#514473'],
        ['#30294b', '#3a3059'],
        ['#1f1a32', '#28213d']
      ],
      mist: 'rgba(255,190,170,0.25)',
      sun: [0.3, 0.52, 'rgba(255,190,130,0.55)']
    }
  };
  var CITY = {
    night: {
      sky: [
        ['#04071a', 0],
        ['#0f1840', 0.42],
        ['#2a245a', 0.66],
        ['#5a3668', 0.82]
      ],
      glow: 'rgba(255,140,90,0.32)',
      moon: [0.82, 0.16],
      b: ['#1b2044', '#121634', '#0a0d24'],
      lit: [
        ['rgba(255,214,140,0.5)', 'rgba(255,214,140,0.25)'],
        ['rgba(255,220,150,0.85)', 'rgba(255,220,150,0.4)'],
        ['#ffd98a', 'rgba(255,217,138,0.55)']
      ]
    },
    blue: {
      sky: [
        ['#13275a', 0],
        ['#3b5596', 0.42],
        ['#9677a6', 0.68],
        ['#e0a199', 0.84]
      ],
      glow: 'rgba(255,170,140,0.35)',
      b: ['#2e3765', '#212a54', '#171e42'],
      lit: [
        ['rgba(255,220,160,0.35)', 'rgba(255,220,160,0.18)'],
        ['rgba(255,224,170,0.7)', 'rgba(255,224,170,0.35)'],
        ['#ffe0a0', 'rgba(255,224,160,0.5)']
      ]
    },
    coast: {
      sky: [
        ['#050a20', 0],
        ['#14204a', 0.45],
        ['#33305f', 0.66]
      ],
      glow: 'rgba(255,160,110,0.3)',
      moon: [0.2, 0.18],
      b: ['#1b2244', '#12183a', '#0b0f28'],
      lit: [
        ['rgba(255,214,140,0.5)', 'rgba(255,214,140,0.25)'],
        ['rgba(255,220,150,0.8)', 'rgba(255,220,150,0.35)'],
        ['#ffd98a', 'rgba(255,217,138,0.5)']
      ],
      sea: true
    }
  };
  var PALMS = {
    day: {
      sky: [
        ['#4f9fe0', 0],
        ['#b6dcf5', 0.5],
        ['#e3f2fb', 0.7]
      ],
      ground: [
        ['#b3925a', 0.8],
        ['#94733f', 1]
      ],
      hz: 0.8,
      bush: '#4d7a3a',
      trunk: '#6b4b2c',
      leaves: ['#2e6a2f', '#468b3d'],
      dates: '#c9781f',
      sun: [0.15, 0.12, 'rgba(255,255,235,0.6)']
    },
    sunset: {
      sky: [
        ['#3a2858', 0],
        ['#bf5468', 0.3],
        ['#f19758', 0.56],
        ['#f8d38a', 0.74]
      ],
      ground: [
        ['#2a1b1d', 0.8],
        ['#1c1214', 1]
      ],
      hz: 0.8,
      bush: '#24171a',
      trunk: '#1d1214',
      leaves: ['#1d1214', '#271a1c'],
      sun: [0.62, 0.68, 'rgba(255,200,120,0.6)'],
      disc: '#ffe1a0'
    },
    golden: {
      sky: [
        ['#e7a65a', 0],
        ['#f5d59a', 0.48],
        ['#fbebc5', 0.7]
      ],
      ground: [
        ['#b98b4b', 0.82],
        ['#9a6f37', 1]
      ],
      hz: 0.82,
      bush: '#5d6f2e',
      trunk: '#5c3f22',
      leaves: ['#5a7a2c', '#78983c'],
      dates: '#d2902a',
      sun: [0.8, 0.3, 'rgba(255,240,200,0.6)']
    }
  };
  var COFFEE = {
    latte: {
      table: ['#7a4b2e', '#5e371f'],
      grain: 'rgba(40,20,10,0.2)',
      saucer: '#efe8de',
      cup: '#fbf8f3',
      rim: '#e4dcd0',
      drink: ['#a5683b', '#7b4422'],
      art: '#f2dcc0',
      plate: '#f3efe8',
      dates: ['#8a4a26', '#4f2814'],
      spoon: '#c7c7c9'
    },
    saudi: {
      table: ['#ebe5dc', '#d6cdbf'],
      grain: 'rgba(150,130,110,0.14)',
      cup: '#f7f2ea',
      rim: '#e3d8c6',
      drink: ['#d8b56a', '#ad8640'],
      plate: '#ffffff',
      dates: ['#94532c', '#5a2c15'],
      two: true
    },
    dark: {
      table: ['#2e2825', '#1f1a18'],
      grain: 'rgba(0,0,0,0.28)',
      saucer: '#ddd6cc',
      cup: '#ece6de',
      rim: '#d0c7bb',
      drink: ['#5a331c', '#2c170b'],
      crema: '#b07a45',
      plate: '#e8e2d8',
      dates: ['#7a3c1e', '#3f1e0e'],
      spoon: '#b9b9bd'
    }
  };
  var PORTRAIT = {
    warm: {
      bg: [
        ['#ead6bb', 0],
        ['#cfae8a', 1]
      ],
      bokeh: ['rgba(255,240,215,0.7)', 'rgba(255,225,185,0.55)'],
      skin: ['#d3a07c', '#a87452']
    },
    cool: {
      bg: [
        ['#b5cadb', 0],
        ['#7f9bb3', 1]
      ],
      bokeh: ['rgba(240,248,255,0.6)', 'rgba(205,225,245,0.5)'],
      skin: ['#bd8a66', '#8d5d40']
    },
    sunset: {
      bg: [
        ['#f4b27a', 0],
        ['#d97a5e', 0.55],
        ['#80495b', 1]
      ],
      bokeh: ['rgba(255,220,160,0.7)', 'rgba(255,180,130,0.5)'],
      skin: ['#c68c63', '#93603f']
    },
    night: {
      bg: [
        ['#1d2142', 0],
        ['#3a2d55', 1]
      ],
      bokeh: ['rgba(255,200,120,0.55)', 'rgba(140,180,255,0.45)', 'rgba(255,120,150,0.4)'],
      skin: ['#cfa07c', '#9a6d4f']
    }
  };
  // What each person wears: a scarf, or a shemagh (red or white) over a white thobe.
  var WEAR = [
    { scarf: ['#3f4f72', '#2b3756'], cloth: ['#2f3a58', '#1e2740'] },
    { shemagh: 'rgba(185,28,40,0.85)', cloth: ['#f2eee6', '#cfc8bb'] },
    { scarf: ['#c99090', '#a86f70'], cloth: ['#efe2d6', '#cdbcab'] },
    { shemagh: null, cloth: ['#f4f1ea', '#d2cbbd'] }
  ];
  var ROCK = {
    day: {
      sky: [
        ['#3a86cf', 0],
        ['#a3d0f0', 0.48],
        ['#e3f2fb', 0.7]
      ],
      sand: [
        ['#deab70', 0.76],
        ['#c98e50', 1]
      ],
      rock: [
        ['#cf7c43', 0.28],
        ['#94482a', 0.78]
      ],
      far: '#c79a74',
      streak: 'rgba(80,30,15,0.2)'
    },
    sunset: {
      sky: [
        ['#2a2050', 0],
        ['#984268', 0.3],
        ['#ea784f', 0.55],
        ['#f7c07a', 0.72]
      ],
      sand: [
        ['#a55e39', 0.76],
        ['#764226', 1]
      ],
      rock: [
        ['#8a3c28', 0.28],
        ['#4c2018', 0.78]
      ],
      far: '#8c4c46',
      streak: 'rgba(30,10,5,0.25)',
      sun: [0.8, 0.66, 'rgba(255,180,110,0.55)']
    },
    night: {
      sky: [
        ['#04071b', 0],
        ['#18234e', 0.6],
        ['#2c2b55', 0.74]
      ],
      sand: [
        ['#3a2934', 0.76],
        ['#261c25', 1]
      ],
      rock: [
        ['#2c1e2c', 0.25],
        ['#a24c2e', 0.82]
      ],
      far: '#2a2440',
      streak: 'rgba(0,0,0,0.25)',
      stars: true,
      uplight: 'rgba(255,140,70,0.42)'
    }
  };
  // The Elephant Rock of AlUla, in a box of its own: the trunk, the arch under it, the body.
  var ELEPHANT = [
    [0.06, 1],
    [0.04, 0.8],
    [0.05, 0.55],
    [0.1, 0.33],
    [0.18, 0.18],
    [0.3, 0.06],
    [0.45, 0],
    [0.6, 0.03],
    [0.73, 0.12],
    [0.84, 0.28],
    [0.92, 0.5],
    [0.96, 0.75],
    [0.98, 1],
    [0.4, 1],
    [0.37, 0.8],
    [0.33, 0.67],
    [0.27, 0.62],
    [0.21, 0.66],
    [0.18, 0.78],
    [0.17, 1]
  ];
  var FULL = [
    [-0.5, -0.5],
    [1.5, -0.5],
    [1.5, 1.5],
    [-0.5, 1.5]
  ];

  function rng(seed) {
    var t = (seed * 2654435761) >>> 0;
    return function () {
      t = (t + 0x6d2b79f5) >>> 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function sky(stops) {
    return { t: 'fill', stops: stops };
  }
  function glow(x, y, rx, ry, c) {
    return { t: 'glow', x: x, y: y, rx: rx, ry: ry, c: c };
  }
  function disc(x, y, r, c) {
    return { t: 'ell', x: x, y: y, rx: r, ry: r, c: c };
  }
  function oval(x, y, rx, ry, c) {
    return { t: 'ell', x: x, y: y, rx: rx, ry: ry, c: c };
  }
  function poly(pts, f, pat) {
    return { t: 'poly', pts: pts, f: f, pat: pat };
  }
  // A wavy line across (a dune's crest, a shore), closed far below.
  function ridge(base, amp, f1, p1, amp2, f2, p2) {
    var pts = [];
    for (var x = -0.4; x <= 1.4001; x += 0.05)
      pts.push([x, base + amp * Math.sin((f1 * x + p1) * Math.PI * 2) + amp2 * Math.sin((f2 * x + p2) * Math.PI * 2)]);
    pts.push([1.4, 1.6], [-0.4, 1.6]);
    return pts;
  }
  function stars(rnd, top) {
    var pts = [];
    for (var i = 0; i < 36; i++) pts.push([rnd(), rnd() * top, 0.6 + rnd() * 0.9]);
    return { t: 'stars', pts: pts };
  }

  function dunes(p, rnd) {
    var P = DUNES[p.v];
    var L = [sky(P.sky)];
    if (P.stars) L.push(stars(rnd, 0.55));
    var s = P.sun;
    L.push(glow(s[0], s[1], 0.42, 0.3, s[4]));
    L.push(disc(s[0], s[1], s[2], s[3]));
    P.sand.forEach(function (c, i) {
      var base = 0.61 + i * 0.085 + rnd() * 0.03;
      var amp = 0.025 + rnd() * 0.035;
      L.push(
        poly(ridge(base, amp, 0.7 + rnd() * 0.9, rnd(), amp * 0.35, 2 + rnd() * 2, rnd()), {
          v: [
            [c[0], base - amp - 0.01],
            [c[1], base + 0.2]
          ]
        })
      );
    });
    if (P.tent) {
      L.push(glow(0.33, 0.8, 0.16, 0.08, 'rgba(255,170,80,0.45)'));
      L.push(
        poly(
          [
            [0.26, 0.87],
            [0.33, 0.74],
            [0.4, 0.87]
          ],
          {
            v: [
              ['#f0a04a', 0.74],
              ['#b8662a', 0.87]
            ]
          }
        )
      );
      L.push(
        poly(
          [
            [0.315, 0.87],
            [0.33, 0.81],
            [0.345, 0.87]
          ],
          '#ffd98a'
        )
      );
      L.push(glow(0.52, 0.87, 0.05, 0.025, 'rgba(255,150,60,0.75)'));
      L.push(disc(0.52, 0.865, 0.008, '#ffd27a'));
    }
    return L;
  }

  function sea(p, rnd) {
    var P = SEA[p.v];
    var h = P.h;
    var L = [sky(P.sky)];
    if (P.sun) {
      L.push(glow(P.sun[0], P.sun[1], 0.45, 0.32, P.sun[4]));
      L.push(disc(P.sun[0], P.sun[1], P.sun[2], P.sun[3]));
    }
    for (var i = 0; i < (P.clouds || 0); i++)
      L.push(glow(rnd(), 0.08 + rnd() * 0.3, 0.12 + rnd() * 0.12, 0.025 + rnd() * 0.02, 'rgba(255,255,255,0.8)'));
    L.push(
      poly(
        [
          [-0.5, h],
          [1.5, h],
          [1.5, 1.6],
          [-0.5, 1.6]
        ],
        { v: P.sea },
        [
          {
            a: 0,
            p: 0.028,
            s: [
              ['transparent', 0, 0.72],
              ['rgba(255,255,255,0.1)', 0.72, 1]
            ]
          }
        ]
      )
    );
    if (P.reflect) L.push(glow(P.sun[0], h + 0.17, 0.08, 0.26, P.reflect));
    if (P.boat) {
      L.push(glow(0.64, h + 0.1, 0.06, 0.01, 'rgba(0,40,60,0.35)'));
      L.push(
        poly(
          [
            [0.6, h + 0.075],
            [0.68, h + 0.075],
            [0.668, h + 0.092],
            [0.612, h + 0.092]
          ],
          '#f6f4ee'
        )
      );
      L.push(
        poly(
          [
            [0.622, h + 0.058],
            [0.65, h + 0.058],
            [0.652, h + 0.075],
            [0.622, h + 0.075]
          ],
          '#e2ddd2'
        )
      );
    }
    if (P.sand) {
      var ph = rnd();
      var f = 0.6 + rnd() * 0.5;
      var b = 0.85 + rnd() * 0.04;
      L.push(poly(ridge(b - 0.014, 0.03, f, ph, 0.008, 3, 0.2), 'rgba(255,255,255,0.55)'));
      L.push(
        poly(ridge(b, 0.03, f, ph, 0.008, 3, 0.2), {
          v: [
            [P.sand[0], b - 0.03],
            [P.sand[1], 1]
          ]
        })
      );
    }
    return L;
  }

  function mountains(p, rnd) {
    var P = MOUNT[p.v];
    var L = [sky(P.sky)];
    if (P.sun) L.push(glow(P.sun[0], P.sun[1], 0.5, 0.3, P.sun[2]));
    P.ranges.forEach(function (c, i) {
      var base = 0.5 + i * 0.12;
      var amp = 0.24 - i * 0.045;
      var n = 8 + i * 3;
      var pts = [[-0.4, base]];
      for (var k = 0; k <= n; k++) {
        var x = -0.3 + (1.6 * k) / n + (rnd() - 0.5) * (0.6 / n);
        var y = k % 2 ? base - amp * (0.45 + 0.55 * rnd()) : base - amp * (0.05 + 0.3 * rnd());
        pts.push([x, y]);
      }
      pts.push([1.4, base], [1.4, 1.6], [-0.4, 1.6]);
      L.push(
        poly(pts, {
          v: [
            [c[0], base - amp],
            [c[1], base + 0.3]
          ]
        })
      );
      if (i < 2) L.push(glow(0.5, base + 0.05, 1.1, 0.07, P.mist));
    });
    return L;
  }

  function windows(bc, lit, k) {
    var q = 1 + k * 0.45;
    return [
      {
        a: 90,
        p: 0.02 * q,
        s: [
          [bc, 0, 0.45],
          ['transparent', 0.45, 1]
        ]
      },
      {
        a: 0,
        p: 0.03 * q,
        s: [
          [lit, 0, 0.42],
          [bc, 0.42, 1]
        ]
      }
    ];
  }

  function city(p, rnd) {
    var P = CITY[p.v];
    var gy = P.sea ? 0.68 : 0.9;
    var L = [sky(P.sky)];
    L.push(stars(rnd, 0.35));
    L.push(glow(0.5, gy, 1, 0.25, P.glow));
    if (P.moon) {
      L.push(glow(P.moon[0], P.moon[1], 0.08, 0.08, 'rgba(230,235,255,0.35)'));
      L.push(disc(P.moon[0], P.moon[1], 0.026, '#f2efe2'));
    }
    for (var k = 0; k < 3; k++) {
      var bottom = gy + 0.4;
      var sets = [[[-0.2, bottom]], [[-0.2, bottom]]];
      var x = -0.08;
      while (x < 1.08) {
        var w = (0.035 + rnd() * 0.06) * (1 + k * 0.3);
        var hgt = (0.1 + rnd() * 0.22) * (1 - k * 0.25) * (P.sea ? 0.8 : 1) + 0.04;
        var top = gy - hgt;
        var set = sets[rnd() > 0.5 ? 0 : 1];
        set.push([x, bottom], [x, top], [x + w, top], [x + w, bottom]);
        x += w + (rnd() < 0.2 ? 0.012 : 0);
      }
      sets.forEach(function (s, i) {
        s.push([1.2, bottom]);
        L.push(poly(s, P.b[k], windows(P.b[k], P.lit[k][i], k)));
      });
      if (k === 1) {
        // A tower with an arch at its top and a bridge across.
        var tx = 0.62;
        var tt = P.sea ? 0.22 : 0.18;
        L.push(glow(tx, tt + 0.03, 0.05, 0.05, 'rgba(160,190,255,0.5)'));
        L.push(
          poly(
            [
              [tx - 0.045, bottom],
              [tx - 0.04, tt + 0.2],
              [tx - 0.03, tt],
              [tx - 0.012, tt + 0.07],
              [tx, tt + 0.085],
              [tx + 0.012, tt + 0.07],
              [tx + 0.03, tt],
              [tx + 0.04, tt + 0.2],
              [tx + 0.045, bottom]
            ],
            {
              v: [
                ['#2a3266', tt],
                [P.b[1], gy]
              ]
            },
            windows('transparent', 'rgba(170,200,255,0.25)', 0)
          )
        );
        L.push(
          poly(
            [
              [tx - 0.025, tt + 0.03],
              [tx + 0.025, tt + 0.03],
              [tx + 0.025, tt + 0.038],
              [tx - 0.025, tt + 0.038]
            ],
            'rgba(200,220,255,0.9)'
          )
        );
      }
    }
    if (P.sea) {
      L.push(
        poly(
          [
            [-0.5, gy],
            [1.5, gy],
            [1.5, 1.6],
            [-0.5, 1.6]
          ],
          {
            v: [
              ['#18204a', gy],
              ['#070a1c', 1]
            ]
          },
          [
            {
              a: 0,
              p: 0.014,
              s: [
                ['rgba(0,0,0,0.3)', 0, 0.5],
                ['transparent', 0.5, 1]
              ]
            },
            {
              a: 90,
              p: 0.035,
              s: [
                ['rgba(255,205,130,0.22)', 0, 0.25],
                ['transparent', 0.25, 1]
              ]
            }
          ]
        )
      );
      L.push(glow(0.5, gy, 1, 0.012, 'rgba(255,210,140,0.7)'));
    } else {
      L.push(
        poly(
          [
            [-0.5, gy],
            [1.5, gy],
            [1.5, 1.6],
            [-0.5, 1.6]
          ],
          '#070917'
        )
      );
      L.push(glow(0.5, gy + 0.03, 1, 0.03, 'rgba(255,150,90,0.4)'));
      L.push(
        poly(
          [
            [-0.5, gy + 0.034],
            [1.5, gy + 0.02],
            [1.5, gy + 0.028],
            [-0.5, gy + 0.044]
          ],
          {
            h: [
              ['rgba(255,70,60,0.9)', 0],
              ['rgba(255,190,110,0.95)', 1]
            ]
          }
        )
      );
      L.push(
        poly(
          [
            [-0.5, gy + 0.052],
            [1.5, gy + 0.045],
            [1.5, gy + 0.05],
            [-0.5, gy + 0.06]
          ],
          'rgba(255,245,220,0.75)'
        )
      );
    }
    return L;
  }

  function palm(L, P, bx, by, cx, cy, R, rnd) {
    var bend = (rnd() - 0.5) * 0.08;
    var a = [];
    var b = [];
    for (var t = 0; t <= 1.0001; t += 0.125) {
      var x = bx + (cx - bx) * t + bend * Math.sin(Math.PI * t);
      var y = by + (cy - by) * t;
      var w = 0.009 - 0.004 * t;
      a.push([x - w, y]);
      b.unshift([x + w, y]);
    }
    L.push(
      poly(a.concat(b), P.trunk, [
        {
          a: 0,
          p: 0.014,
          s: [
            ['rgba(0,0,0,0.22)', 0, 0.3],
            ['transparent', 0.3, 1]
          ]
        }
      ])
    );
    var fronds = [[], []];
    var len = 0.11 + rnd() * 0.05;
    [195, 215, 240, 262, 284, 306, 328, 348, 165, 18].forEach(function (deg, k) {
      var ang = ((deg + (rnd() - 0.5) * 12) * Math.PI) / 180;
      var l = len * (0.8 + rnd() * 0.4);
      var dx = Math.cos(ang) * l;
      var dy = Math.sin(ang) * l + Math.abs(Math.cos(ang)) * l * 0.45;
      var tip = [cx + dx, cy + dy * R];
      var mid = [cx + dx * 0.55, cy + (dy * 0.55 - l * 0.12) * R];
      var n = Math.sqrt(dx * dx + dy * dy) || 1;
      var px = (-dy / n) * 0.02;
      var py = (dx / n) * 0.02 * R;
      fronds[k % 2].push([cx, cy], [mid[0] + px, mid[1] + py], tip, [mid[0] - px, mid[1] - py]);
    });
    fronds.forEach(function (f, k) {
      f.push([cx, cy]);
      L.push(poly(f, P.leaves[k]));
    });
    if (P.dates) {
      L.push(disc(cx - 0.012, cy + 0.025 * R, 0.012, P.dates));
      L.push(disc(cx + 0.014, cy + 0.03 * R, 0.011, P.dates));
    }
  }

  function palms(p, rnd, R) {
    var P = PALMS[p.v];
    var L = [sky(P.sky)];
    if (P.sun) {
      L.push(glow(P.sun[0], P.sun[1], 0.4, 0.3, P.sun[2]));
      if (P.disc) L.push(disc(P.sun[0], P.sun[1], 0.06, P.disc));
    }
    L.push(poly(ridge(P.hz - 0.014, 0.012, 9, rnd(), 0.008, 17, rnd()), P.bush));
    L.push(
      poly(
        [
          [-0.5, P.hz],
          [1.5, P.hz],
          [1.5, 1.6],
          [-0.5, 1.6]
        ],
        { v: P.ground }
      )
    );
    var n = 2 + Math.floor(rnd() * 3);
    for (var i = 0; i < n; i++) {
      var bx = (i + 0.5) / n + (rnd() - 0.5) * 0.12;
      var by = P.hz + 0.03 + rnd() * 0.12;
      palm(L, P, bx, by, bx + (rnd() - 0.5) * 0.12, 0.16 + rnd() * 0.22, R, rnd);
    }
    return L;
  }

  function plate(L, P, cx, cy, r, R, rnd) {
    L.push(glow(cx + 0.015, cy + 0.025 * R, r * 1.25, r * 1.25, 'rgba(0,0,0,0.22)'));
    L.push(disc(cx, cy, r, P.plate));
    L.push(disc(cx, cy, r * 0.78, 'rgba(0,0,0,0.045)'));
    for (var i = 0; i < 5; i++) {
      var a = rnd() * Math.PI * 2;
      var d = rnd() * r * 0.45;
      var flat = rnd() > 0.5;
      L.push(
        oval(cx + Math.cos(a) * d, cy + Math.sin(a) * d * R, flat ? 0.034 : 0.02, flat ? 0.02 : 0.034, {
          rad: [P.dates[0], P.dates[1]]
        })
      );
    }
  }

  function coffee(p, rnd, R) {
    var P = COFFEE[p.v];
    var L = [
      sky([
        [P.table[0], 0],
        [P.table[1], 1]
      ])
    ];
    L.push(
      poly(FULL, 'transparent', [
        {
          a: 100,
          p: 0.05,
          s: [
            [P.grain, 0, 0.1],
            ['transparent', 0.1, 1]
          ]
        },
        {
          a: 97,
          p: 0.13,
          s: [
            [P.grain, 0, 0.05],
            ['transparent', 0.05, 1]
          ]
        }
      ])
    );
    function cup(cx, cy, r, handle) {
      L.push(glow(cx + 0.02, cy + 0.035 * R, r * 1.6, r * 1.6, 'rgba(0,0,0,0.3)'));
      if (P.saucer) {
        L.push(disc(cx, cy, r * 1.4, P.saucer));
        L.push(disc(cx, cy, r * 1.12, 'rgba(0,0,0,0.05)'));
      }
      if (handle) L.push(oval(cx + r * 1.05, cy, r * 0.38, r * 0.16, P.cup));
      L.push(disc(cx, cy, r, P.cup));
      L.push(disc(cx, cy, r * 0.88, P.rim));
      L.push(disc(cx, cy, r * 0.78, { rad: [P.drink[0], P.drink[1]] }));
    }
    if (P.two) {
      cup(0.34, 0.42, 0.1, false);
      cup(0.6, 0.66, 0.09, false);
      plate(L, P, 0.8, 0.3, 0.12, R, rnd);
    } else {
      var cx = 0.42 + (rnd() - 0.5) * 0.06;
      var cy = 0.5;
      var r = 0.18;
      cup(cx, cy, r, true);
      if (P.art) {
        L.push(disc(cx - 0.028, cy - 0.012 * R, 0.034, P.art));
        L.push(disc(cx + 0.028, cy - 0.012 * R, 0.034, P.art));
        L.push(
          poly(
            [
              [cx - 0.058, cy],
              [cx + 0.058, cy],
              [cx, cy + 0.075 * R]
            ],
            P.art
          )
        );
      }
      if (P.crema) L.push(disc(cx, cy, r * 0.62, { rad: [P.crema, P.drink[0]] }));
      if (P.spoon) {
        L.push(
          poly(
            [
              [cx + 0.05, cy + 0.215 * R],
              [cx + 0.2, cy + 0.13 * R],
              [cx + 0.206, cy + 0.14 * R],
              [cx + 0.056, cy + 0.225 * R]
            ],
            P.spoon
          )
        );
        L.push(oval(cx + 0.215, cy + 0.125 * R, 0.03, 0.02, P.spoon));
      }
      plate(L, P, 0.83, 0.76, 0.11, R, rnd);
    }
    return L;
  }

  function portrait(p, rnd, R) {
    var P = PORTRAIT[p.v];
    var who = WEAR[p.people.length ? p.people[0] : 0];
    var k = Math.min(1, 1 / R);
    var cx = 0.5 + (rnd() - 0.5) * 0.1;
    var hy = 0.44;
    var sh = 0.74;
    var L = [sky(P.bg)];
    for (var i = 0; i < 6; i++) {
      var r = 0.06 + rnd() * 0.08;
      L.push(glow(rnd(), rnd() * 0.75, r, r, P.bokeh[i % P.bokeh.length]));
    }
    L.push(
      oval(cx, sh + 0.34 * R * k, 0.46 * k, 0.34 * k, {
        v: [
          [who.cloth[0], sh],
          [who.cloth[1], 1]
        ]
      })
    );
    L.push(
      poly(
        [
          [cx - 0.05 * k, hy + 0.1 * R * k],
          [cx + 0.05 * k, hy + 0.1 * R * k],
          [cx + 0.055 * k, sh + 0.04],
          [cx - 0.055 * k, sh + 0.04]
        ],
        P.skin[1]
      )
    );
    if (who.scarf) {
      L.push(
        poly(
          [
            [cx - 0.19 * k, hy],
            [cx + 0.19 * k, hy],
            [cx + 0.3 * k, sh + 0.1],
            [cx - 0.3 * k, sh + 0.1]
          ],
          {
            v: [
              [who.scarf[0], hy],
              [who.scarf[1], sh + 0.1]
            ]
          }
        )
      );
      L.push(oval(cx, hy - 0.01, 0.2 * k, 0.235 * k, { rad: [who.scarf[0], who.scarf[1]] }));
      L.push(oval(cx, hy + 0.015, 0.112 * k, 0.15 * k, { rad: [P.skin[0], P.skin[1]] }));
    } else {
      var cloth = who.shemagh
        ? [
            {
              a: 45,
              p: 0.05,
              s: [
                [who.shemagh, 0, 0.18],
                ['transparent', 0.18, 1]
              ]
            },
            {
              a: 135,
              p: 0.05,
              s: [
                [who.shemagh, 0, 0.18],
                ['transparent', 0.18, 1]
              ]
            }
          ]
        : [
            {
              a: 90,
              p: 0.06,
              s: [
                ['rgba(0,0,0,0.05)', 0, 0.3],
                ['transparent', 0.3, 1]
              ]
            }
          ];
      L.push(
        poly(
          [
            [cx, hy - 0.22 * R * k],
            [cx + 0.15 * k, hy - 0.17 * R * k],
            [cx + 0.22 * k, hy + 0.02],
            [cx + 0.32 * k, sh + 0.12],
            [cx - 0.32 * k, sh + 0.12],
            [cx - 0.22 * k, hy + 0.02],
            [cx - 0.15 * k, hy - 0.17 * R * k]
          ],
          '#f4f1ea',
          cloth
        )
      );
      L.push(oval(cx, hy + 0.01, 0.112 * k, 0.15 * k, { rad: [P.skin[0], P.skin[1]] }));
      L.push(oval(cx, hy + 0.1 * R * k, 0.088 * k, 0.055 * k, 'rgba(35,22,16,0.8)'));
      L.push(
        poly(
          [
            [cx - 0.155 * k, hy - 0.12 * R * k],
            [cx, hy - 0.17 * R * k],
            [cx + 0.155 * k, hy - 0.12 * R * k],
            [cx + 0.155 * k, hy - 0.095 * R * k],
            [cx, hy - 0.145 * R * k],
            [cx - 0.155 * k, hy - 0.095 * R * k]
          ],
          '#151313'
        )
      );
    }
    L.push(glow(cx - 0.04 * k, hy - 0.03, 0.09 * k, 0.09 * k, 'rgba(255,255,255,0.16)'));
    return L;
  }

  function rock(p, rnd) {
    var P = ROCK[p.v];
    var L = [sky(P.sky)];
    if (P.stars) L.push(stars(rnd, 0.6));
    if (P.sun) L.push(glow(P.sun[0], P.sun[1], 0.5, 0.3, P.sun[2]));
    L.push(
      poly(
        [
          [-0.4, 0.77],
          [-0.05, 0.765],
          [0, 0.67],
          [0.1, 0.655],
          [0.14, 0.77],
          [0.82, 0.77],
          [0.86, 0.69],
          [0.97, 0.68],
          [1.02, 0.77],
          [1.4, 0.77],
          [1.4, 1.6],
          [-0.4, 1.6]
        ],
        P.far
      )
    );
    L.push(poly(ridge(0.77, 0.008, 1.3, rnd(), 0.004, 5, rnd()), { v: P.sand }));
    var ox = 0.1 + rnd() * 0.06;
    var sx = 0.74;
    var oy = 0.27;
    var sy = 0.51;
    L.push(glow(ox + sx * 0.5, 0.785, 0.42, 0.02, 'rgba(0,0,0,0.3)'));
    L.push(
      poly(
        ELEPHANT.map(function (q) {
          return [ox + q[0] * sx, oy + q[1] * sy];
        }),
        { v: P.rock },
        [
          {
            a: 92,
            p: 0.02,
            s: [
              [P.streak, 0, 0.22],
              ['transparent', 0.22, 1]
            ]
          }
        ]
      )
    );
    if (P.uplight) L.push(glow(ox + sx * 0.5, 0.78, 0.45, 0.12, P.uplight));
    return L;
  }

  var RECIPES = [dunes, sea, mountains, city, palms, coffee, portrait, rock];
  var CACHE = {};
  function layersOf(p) {
    if (!CACHE[p.id]) CACHE[p.id] = RECIPES[p.k](p, rng(p.id * 7919 + 13), RATIO[p.r]);
    return CACHE[p.id];
  }

  function pc(n) {
    return Math.round(n * 10000) / 100 + '%';
  }
  function turn(a, v) {
    return Math.round((a + (v.th * 180) / Math.PI) * 100) / 100 + 'deg';
  }
  // A point of the photo, straightened by the view's angle, then placed in the view's window.
  function mapPt(x, y, v) {
    if (v.th) {
      var X = x * v.R - v.R / 2;
      var Y = y - 0.5;
      var c = Math.cos(v.th);
      var s = Math.sin(v.th);
      x = (X * c - Y * s + v.R / 2) / v.R;
      y = X * s + Y * c + 0.5;
    }
    return [(x - v.x0) / v.w0, (y - v.y0) / v.h0];
  }
  function fillCss(f, v) {
    if (typeof f === 'string') return f;
    if (f.v)
      return (
        'linear-gradient(' +
        turn(180, v) +
        ', ' +
        f.v
          .map(function (s) {
            return s[0] + ' ' + pc((s[1] - v.y0) / v.h0);
          })
          .join(', ') +
        ')'
      );
    return (
      'linear-gradient(' +
      turn(90, v) +
      ', ' +
      f.h
        .map(function (s) {
          return s[0] + ' ' + pc((s[1] - v.x0) / v.w0);
        })
        .join(', ') +
      ')'
    );
  }
  function patCss(pt, v) {
    var P = pt.a % 180 === 0 ? (pt.p / v.h0) * 100 : (pt.p / v.w0) * 100;
    return (
      'repeating-linear-gradient(' +
      turn(pt.a, v) +
      ', ' +
      pt.s
        .map(function (s) {
          return s[0] + ' ' + Math.round(s[1] * P * 1000) / 1000 + '% ' + Math.round(s[2] * P * 1000) / 1000 + '%';
        })
        .join(', ') +
      ')'
    );
  }
  function layerNode(L, v) {
    var n = document.createElement('div');
    n.className = 'ph-l';
    var st = n.style;
    var q;
    if (L.t === 'fill') {
      st.background = fillCss({ v: L.stops }, v);
      return n;
    }
    if (L.t === 'stars') {
      st.background = L.pts
        .map(function (s) {
          var m = mapPt(s[0], s[1], v);
          return (
            'radial-gradient(circle ' +
            s[2] +
            'px at ' +
            pc(m[0]) +
            ' ' +
            pc(m[1]) +
            ', rgba(255,255,255,0.95), transparent)'
          );
        })
        .join(', ');
      return n;
    }
    if (L.t === 'glow') {
      q = mapPt(L.x, L.y, v);
      st.background =
        'radial-gradient(ellipse ' +
        pc(L.rx / v.w0) +
        ' ' +
        pc((L.ry * v.R) / v.h0) +
        ' at ' +
        pc(q[0]) +
        ' ' +
        pc(q[1]) +
        ', ' +
        L.c +
        ', transparent)';
      return n;
    }
    var bg = (L.pat || []).map(function (pt) {
      return patCss(pt, v);
    });
    if (L.t === 'ell') {
      q = mapPt(L.x, L.y, v);
      var rx = L.rx / v.w0;
      var ry = (L.ry * v.R) / v.h0;
      st.clipPath = 'ellipse(' + pc(rx) + ' ' + pc(ry) + ' at ' + pc(q[0]) + ' ' + pc(q[1]) + ')';
      if (L.c.rad)
        bg.push(
          'radial-gradient(ellipse ' +
            pc(rx * 1.35) +
            ' ' +
            pc(ry * 1.35) +
            ' at ' +
            pc(q[0] - rx * 0.3) +
            ' ' +
            pc(q[1] - ry * 0.3) +
            ', ' +
            L.c.rad[0] +
            ', ' +
            L.c.rad[1] +
            ')'
        );
      else bg.push(fillCss(L.c, v));
    } else {
      st.clipPath =
        'polygon(' +
        L.pts
          .map(function (pt) {
            var m = mapPt(pt[0], pt[1], v);
            return pc(m[0]) + ' ' + pc(m[1]);
          })
          .join(', ') +
        ')';
      bg.push(fillCss(L.f, v));
    }
    st.background = bg.join(', ');
    return n;
  }

  /* ---------------------------------------------------------------- edits */

  function blank() {
    return { light: 0, color: 0, bw: 0, filter: 0, rot: 0, straight: 0, crop: [0, 0, 1, 1], ratio: 0 };
  }
  function plain(e) {
    if (!e) return true;
    return (
      !e.light &&
      !e.color &&
      !e.bw &&
      !e.filter &&
      !e.rot &&
      !e.straight &&
      e.crop[0] === 0 &&
      e.crop[1] === 0 &&
      e.crop[2] === 1 &&
      e.crop[3] === 1
    );
  }
  function copyEdit(e) {
    var c = blank();
    if (e)
      Object.keys(c).forEach(function (k) {
        if (e[k] != null) c[k] = k === 'crop' ? e.crop.slice() : e[k];
      });
    return c;
  }
  function filterOf(e) {
    if (!e) return '';
    var f = [];
    if (e.filter) f.push(FILTERS[e.filter]);
    if (e.light) f.push('brightness(' + Math.round((1 + e.light / 260) * 1000) / 1000 + ')');
    if (e.light) f.push('contrast(' + Math.round((1 + e.light / 900) * 1000) / 1000 + ')');
    if (e.color) f.push('saturate(' + Math.round((1 + e.color / 100) * 1000) / 1000 + ')');
    if (e.bw) f.push('grayscale(' + e.bw / 100 + ') contrast(' + Math.round((1 + e.bw / 500) * 1000) / 1000 + ')');
    return f.join(' ');
  }
  // The window of the photo a box shows: straightened (and zoomed in so no corner is empty), cropped, then fitted
  // to the box's shape (target: width / height of the box, or none to show the whole crop).
  function viewOf(p, e, target, opts) {
    opts = opts || {};
    var R = RATIO[p.r];
    var th = (((e && e.straight) || 0) * Math.PI) / 180;
    var s = Math.abs(Math.sin(th));
    var c = Math.cos(th);
    var f = Math.min(R / (R * c + s), 1 / (R * s + c));
    var cr = opts.whole || !e ? [0, 0, 1, 1] : e.crop;
    var x0 = (1 - f) / 2 + cr[0] * f;
    var y0 = (1 - f) / 2 + cr[1] * f;
    var w0 = cr[2] * f;
    var h0 = cr[3] * f;
    var rot = opts.flat || !e ? 0 : e.rot || 0;
    var odd = rot % 180 !== 0;
    var A = (w0 * R) / h0;
    if (target) {
      var t = odd ? 1 / target : target;
      if (A > t) {
        var nw = (h0 * t) / R;
        x0 += (w0 - nw) / 2;
        w0 = nw;
      } else {
        var nh = (w0 * R) / t;
        y0 += (h0 - nh) / 2;
        h0 = nh;
      }
      A = t;
    }
    return { x0: x0, y0: y0, w0: w0, h0: h0, th: th, R: R, rot: rot, A: odd ? 1 / A : A };
  }
  // The drawing for a view: a box (absolute, inset 0) the caller sizes; rotation turns its content.
  function picture(p, v, filter) {
    var pic = document.createElement('div');
    pic.className = 'ph-pic';
    pic.setAttribute('dir', 'ltr');
    pic.setAttribute('aria-hidden', 'true');
    var art = document.createElement('div');
    art.className = 'ph-art';
    layersOf(p).forEach(function (L) {
      art.appendChild(layerNode(L, v));
    });
    if (filter) art.style.filter = filter;
    var host = pic;
    if (v.rot) {
      host = document.createElement('div');
      host.className = 'ph-rot';
      if (v.rot % 180) {
        host.style.inlineSize = Math.round((100 / v.A) * 1000) / 1000 + '%';
        host.style.blockSize = Math.round(100 * v.A * 1000) / 1000 + '%';
      }
      host.style.transform = 'translate(-50%, -50%) rotate(' + v.rot + 'deg)';
      pic.appendChild(host);
    }
    host.appendChild(art);
    pic.art = art;
    return pic;
  }

  /* ---------------------------------------------------------------- small things */

  var GLYPHS = {
    heart: ['M12 19.5s-7.5-4.6-7.5-10.1A4.1 4.1 0 0 1 12 7.1a4.1 4.1 0 0 1 7.5 2.3c0 5.5-7.5 10.1-7.5 10.1z'],
    info: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 11v5.5', 'M12 7.6h.01'],
    share: ['M12 3.8v11', 'M8.2 7.4L12 3.6l3.8 3.8', 'M7.5 10.5H5.5v9.5h13v-9.5h-2'],
    trash: ['M5 7h14', 'M9.5 7V4.5h5V7', 'M7 7l.9 13h8.2L17 7'],
    rotate: ['M5 12.5a7 7 0 1 0 2.1-5', 'M7 3.5v4h4'],
    crop: ['M7 3v14h14', 'M3 7h14v14'],
    adjust: ['M4 7h9', 'M17 7h3', 'M15 5v4', 'M4 17h4', 'M12 17h8', 'M10 15v4'],
    filters: [
      'M12 4a4.4 4.4 0 1 1 0 8.8A4.4 4.4 0 0 1 12 4z',
      'M8.3 10.6a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8z',
      'M15.7 10.6a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8z'
    ],
    people: [
      'M9 11a3.4 3.4 0 1 0 0-6.8A3.4 3.4 0 0 0 9 11z',
      'M3 19.5c0-3.3 2.7-5.7 6-5.7s6 2.4 6 5.7',
      'M15.5 4.6a3.2 3.2 0 0 1 0 6.2',
      'M17.6 14.2c1.9.8 3.4 2.6 3.4 5.3'
    ],
    pin: [
      'M12 20.5s-6.3-5.8-6.3-10.6a6.3 6.3 0 0 1 12.6 0c0 4.8-6.3 10.6-6.3 10.6z',
      'M12 7.4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'
    ],
    album: ['M4 8.5h16v11H4z', 'M6 5.5h12', 'M8 2.8h8'],
    clock: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 7.5V12l3 2'],
    import: ['M12 4v10', 'M8 10.2l4 3.8 4-3.8', 'M4.5 14.5v5h15v-5'],
    sidebar: ['M4 5.5h16v13H4z', 'M9.5 5.5v13'],
    plus: ['M12 5.5v13', 'M5.5 12h13'],
    minus: ['M6 12h12'],
    wand: ['M4.5 19.5l10-10', 'M13 8l2-2 3 3-2 2', 'M18 3.5v2.5', 'M16.75 4.75h2.5', 'M20 9.5v2', 'M19 10.5h2'],
    check: ['M5.5 12.5l4.2 4.2L18.5 7.8'],
    close: ['M7 7l10 10', 'M17 7L7 17'],
    photos: ['M4 5.5h16v13H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5 5 5', 'M15.5 9h.01'],
    search: ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z', 'M20 20l-4.8-4.8'],
    link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
    play: ['M8 5.5v13l10.5-6.5z'],
    pause: ['M7 5h3.5v14H7z', 'M13.5 5H17v14h-3.5z']
  };
  var SOLID = { play: true, pause: true };

  function glyph(name, filled) {
    var span = document.createElement('span');
    span.className = 'ph-g';
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    (GLYPHS[name] || GLYPHS.photos).forEach(function (d) {
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      var solid = SOLID[name] || filled;
      path.setAttribute('fill', solid ? 'currentColor' : 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', solid ? '1' : '1.8');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
    });
    span.appendChild(svg);
    return span;
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }
  function plural(n, lang) {
    if (lang === 'en') return n === 1 ? 0 : 2;
    if (n === 1) return 0;
    if (n === 2) return 1;
    return n % 100 >= 3 && n % 100 <= 10 ? 2 : 3;
  }
  function reduced() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }
  function weekday(p) {
    return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  }
  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  // What lives between two drawings and is no state of the example: the motion's starting points (where a photo
  // grows from, which slide was on screen), the grids' scroll while a photo is open, what is being dragged.
  var mem = {
    key: '',
    open: 0,
    dir: 1,
    slide: -1,
    flip: null,
    back: null,
    jump: null,
    scroll: {},
    drag: null,
    fresh: null,
    root: null,
    pane: '',
    seen: false,
    ws: ''
  };

  function start() {
    var items = {};
    ALBUMS.forEach(function (a) {
      items[a[0]] = a[1].slice();
    });
    var fav = {};
    FAVS.forEach(function (id) {
      fav[id] = true;
    });
    return {
      src: 'library',
      album: '',
      span: 'all',
      size: 2,
      sidebar: true,
      person: -1,
      place: -1,
      q: '',
      sel: [],
      anchor: 0,
      picking: false,
      open: 0,
      info: false,
      pop: '',
      edit: null,
      edits: {},
      fav: fav,
      trash: { 49: 3, 50: 12, 51: 26 },
      gone: {},
      albums: ALBUMS.map(function (a) {
        return { id: a[0], name: null };
      }),
      items: items,
      made: 0,
      naming: null,
      imported: false,
      card: true,
      importing: null,
      sheet: '',
      erase: [],
      show: null,
      showTick: 0,
      toast: null,
      toastN: 0,
      undo: null,
      focus: ''
    };
  }

  /* ---------------------------------------------------------------- the app */

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var motion = ctx.live && !reduced();
    // The identity's desktop app shell (ctx.desk, add-ons batch 7, part B2): a Mac (today's look), Windows or the
    // neutral look. On a Mac the info shows in the window as before (and Window › Info Window opens it in a window of
    // its own); on Windows and in the neutral look the info is always that second window, beside the viewer.
    var DK = ctx.desk;
    var PT = DK.parts;
    var onMac = DK.platform === 'macos';
    var infoOpen = DK.isOpen('info');
    var infoIn = onMac && !!S.info && !infoOpen;
    // The sidebar as the shell says (none: hidden until View › Sidebar shows it), then as the user leaves it.
    if (S.sideShell !== PT.sidebar) {
      S.sideShell = PT.sidebar;
      S.sidebar = PT.sidebar !== 'none';
    }
    function toggleInfo() {
      if (infoOpen) DK.close('info');
      else if (onMac) ctx.set({ info: !S.info });
      else DK.open('info');
    }

    function num(n, o) {
      return ctx.num(n, o);
    }
    function count(forms, n, extra) {
      var map = { n: num(n) };
      if (extra)
        Object.keys(extra).forEach(function (k) {
          map[k] = extra[k];
        });
      return fill(forms[plural(n, ctx.lang)], map);
    }
    function year(y) {
      return num(y, { useGrouping: false });
    }
    function dateText(p) {
      return fill(T.date, { w: T.days[weekday(p)], d: num(p.d), m: T.months[p.m - 1], y: year(p.y) });
    }
    function dayText(p) {
      if (p.day === TODAY) return T.today;
      if (p.day === YESTERDAY) return T.yesterday;
      return dateText(p);
    }
    function timeText(p) {
      return fill(T.time, {
        h: num(p.h % 12 || 12),
        mm: num(p.mi, { minimumIntegerDigits: 2 }),
        a: T.ampm[p.h >= 12 ? 1 : 0]
      });
    }
    function monthText(y, m) {
      return fill(T.month, { m: T.months[m - 1], y: year(y) });
    }
    function placeName(i) {
      return i >= 0 ? T.places[i][0] : T.placesView.none;
    }
    function albumName(a) {
      if (!a) return '';
      if (a.name != null) return a.name || T.side.untitled;
      for (var i = 0; i < ALBUMS.length; i++) if (ALBUMS[i][0] === a.id) return T.albums[i];
      return T.side.untitled;
    }
    function albumById(id) {
      for (var i = 0; i < S.albums.length; i++) if (S.albums[i].id === id) return S.albums[i];
      return null;
    }
    function label(p) {
      var bits = [T.kinds[p.k], placeName(p.place), dayText(p), timeText(p)];
      if (S.fav[p.id]) bits.push(T.side.rows[1]);
      return bits.join(rtl ? '، ' : ', ');
    }

    /* ---------- the data as it stands ---------- */

    function alive(id) {
      return !Object.prototype.hasOwnProperty.call(S.trash, id) && !S.gone[id];
    }
    function newest(a, b) {
      return b.t - a.t;
    }
    var library = LIB.concat(S.imported ? NEW : [])
      .filter(function (p) {
        return alive(p.id);
      })
      .sort(newest);
    function matches(p, q) {
      var words = [
        T.kinds[p.k],
        placeName(p.place),
        p.place >= 0 ? T.places[p.place][1] : '',
        T.months[p.m - 1],
        String(p.y)
      ];
      p.people.forEach(function (i) {
        words.push(T.people[i][0]);
      });
      S.albums.forEach(function (a) {
        if ((S.items[a.id] || []).indexOf(p.id) >= 0) words.push(albumName(a));
      });
      return words.join(' ').toLowerCase().indexOf(q) >= 0;
    }
    function listOf(src) {
      var l;
      if (src === 'favs')
        l = library.filter(function (p) {
          return S.fav[p.id];
        });
      else if (src === 'recents')
        l = library.filter(function (p) {
          return p.day >= RECENT || p.imp;
        });
      else if (src === 'people')
        l =
          S.person < 0
            ? []
            : library.filter(function (p) {
                return p.people.indexOf(S.person) >= 0;
              });
      else if (src === 'places')
        l =
          S.place < 0
            ? []
            : library.filter(function (p) {
                return p.place === S.place;
              });
      else if (src === 'imports')
        l = library.filter(function (p) {
          return p.imp;
        });
      else if (src === 'deleted')
        l = Object.keys(S.trash)
          .map(function (id) {
            return ALL[id];
          })
          .filter(function (p) {
            return p && !S.gone[p.id];
          })
          .sort(function (a, b) {
            return S.trash[a.id] - S.trash[b.id] || newest(a, b);
          });
      else if (src === 'album')
        l = (S.items[S.album] || [])
          .map(function (id) {
            return ALL[id];
          })
          .filter(function (p) {
            return p && alive(p.id);
          })
          .sort(newest);
      else l = library;
      return l;
    }
    var q = S.q.trim().toLowerCase();
    var list = listOf(S.src);
    if (q)
      list = list.filter(function (p) {
        return matches(p, q);
      });
    var ids = list.map(function (p) {
      return p.id;
    });
    var isLib = S.src === 'library';
    var span = isLib && !q ? S.span : 'all';
    var drill = (S.src === 'people' && S.person < 0) || (S.src === 'places' && S.place < 0);
    var gridShown = !drill && span === 'all';
    var sel = gridShown
      ? S.sel.filter(function (id) {
          return ids.indexOf(id) >= 0;
        })
      : [];
    var openP = S.open && ALL[S.open] && (ids.indexOf(S.open) >= 0 || S.edit) ? ALL[S.open] : null;
    if (S.open && !openP) S.open = 0;
    var editing = !!(openP && S.edit && S.edit.id === openP.id);
    function targets() {
      if (openP) return [openP.id];
      return sel.slice();
    }
    function allFav(list2) {
      return (
        list2.length > 0 &&
        list2.every(function (id) {
          return S.fav[id];
        })
      );
    }

    /* ---------- builders ---------- */

    function keyed(n, k) {
      if (k) n.setAttribute('data-k', k);
      return n;
    }
    function btn(cls, k, text, on, attrs) {
      var n = keyed(el('button', cls, text == null ? null : text), k);
      n.type = 'button';
      if (on) n.addEventListener('click', on);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function ib(k, name, lab, on, attrs, filled) {
      var n = btn('ph-ib', k, null, on, attrs);
      n.setAttribute('aria-label', lab);
      n.setAttribute('title', lab);
      n.appendChild(glyph(name, filled));
      return n;
    }
    function chev(back) {
      var w = el('span', 'ph-chev' + (back ? ' is-back' : ''));
      w.appendChild(ctx.icon('chevron'));
      return w;
    }
    function avatar(i, cls) {
      var a = el('span', 'ph-avatar' + (cls ? ' ' + cls : ''), T.people[i][1]);
      a.setAttribute('data-tone', String(i % 4));
      a.setAttribute('aria-hidden', 'true');
      return a;
    }
    function focusLater() {
      if (!S.focus || !ctx.live) return;
      var want = S.focus;
      Promise.resolve().then(function () {
        if (S.focus !== want) return;
        S.focus = '';
        var r = mem.root && mem.root.isConnected ? mem.root.getRootNode() : null;
        var n = r && r.querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: true });
      });
    }
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var all = Array.prototype.filter.call(box.querySelectorAll('button, input, select'), function (n) {
          return !n.disabled && n.offsetParent !== null;
        });
        if (!all.length) return;
        var a = box.getRootNode().activeElement;
        if (e.shiftKey && a === all[0]) {
          e.preventDefault();
          all[all.length - 1].focus();
        } else if (!e.shiftKey && a === all[all.length - 1]) {
          e.preventDefault();
          all[0].focus();
        }
      });
    }

    /* ---------- what the user does ---------- */

    function toast(kind, n, a, undo) {
      var id = S.toastN + 1;
      S.toast = { k: kind, n: n || 0, a: a == null ? '' : a, id: id };
      S.toastN = id;
      if (!undo) S.undo = null;
      ctx.later(5200, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    // The end of an import or an export is the app's notification (the shell's notify part): on a Mac as before, its
    // message in the window; on Windows and in the neutral look the desktop's own (a toast over the taskbar, a banner
    // at the top end); nothing when the shell shows no notifications.
    function notifyDone(kind, n) {
      if (PT.notify === 'none') return false;
      if (onMac) return true;
      DK.notify({ title: T.app, body: count(T.toasts[kind], n) });
      return false;
    }
    function go(src, album) {
      ctx.set({
        src: src,
        album: album || '',
        person: -1,
        place: -1,
        q: '',
        sel: [],
        anchor: 0,
        open: 0,
        edit: null,
        pop: '',
        picking: false,
        naming: S.naming && S.naming.at === 'side' ? S.naming : null
      });
    }
    function setSpan(i) {
      if (S.src !== 'library' || S.q) go('library');
      ctx.set({ span: SPANS[i], sel: [], open: 0, edit: null });
    }
    function narrow(node) {
      var sc = node && node.closest ? node.closest('.scene') : null;
      return !!sc && sc.getBoundingClientRect().width < 544;
    }
    function pick(id, e) {
      var list2 = sel.slice();
      var mod = e && (e.metaKey || e.ctrlKey);
      if (e && e.shiftKey && S.anchor && ids.indexOf(S.anchor) >= 0) {
        var a = ids.indexOf(S.anchor);
        var b = ids.indexOf(id);
        var range = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
        if (mod)
          range.forEach(function (x) {
            if (list2.indexOf(x) < 0) list2.push(x);
          });
        else list2 = range;
        ctx.set({ sel: list2, pop: '' });
        return;
      }
      if (mod || S.picking) {
        var at = list2.indexOf(id);
        if (at >= 0) list2.splice(at, 1);
        else list2.push(id);
        ctx.set({ sel: list2, anchor: id, pop: '' });
        return;
      }
      ctx.set({ sel: [id], anchor: id, pop: '' });
    }
    function openPhoto(id, from) {
      if (from && motion) mem.flip = { id: id, r: from.getBoundingClientRect() };
      var pane = mem.root && mem.root.querySelector('.ph-pane');
      if (pane) mem.scroll[pane.getAttribute('data-scroll')] = pane.scrollTop;
      ctx.set({ open: id, sel: [id], anchor: id, pop: '', focus: 'stage', naming: null });
    }
    function closePhoto() {
      if (!openP) return;
      var frame = mem.root && mem.root.querySelector('.ph-frame');
      mem.back = { id: openP.id, r: frame && motion ? frame.getBoundingClientRect() : null };
      ctx.set({ open: 0, edit: null, pop: '', sel: [openP.id], anchor: openP.id, focus: 't-' + openP.id });
    }
    function step(d) {
      if (!openP || editing) return;
      var i = ids.indexOf(openP.id) + d;
      if (i < 0 || i >= ids.length) return;
      mem.dir = d;
      ctx.set({ open: ids[i], sel: [ids[i]], anchor: ids[i], pop: '' });
    }
    function toggleFav(list2) {
      if (!list2.length) return;
      var on = !allFav(list2);
      ctx.set(function (s) {
        list2.forEach(function (id) {
          if (on) s.fav[id] = true;
          else delete s.fav[id];
        });
      });
    }
    function trash(list2) {
      if (!list2.length) return;
      if (S.src === 'deleted') {
        askErase(list2);
        return;
      }
      var nextOpen = 0;
      if (openP) {
        var i = ids.indexOf(openP.id);
        var rest = ids.filter(function (id) {
          return list2.indexOf(id) < 0;
        });
        nextOpen = rest[Math.min(i, rest.length - 1)] || 0;
      }
      if (S.src === 'album') {
        var album = S.album;
        var before = (S.items[album] || []).slice();
        ctx.set(function (s) {
          s.items[album] = before.filter(function (id) {
            return list2.indexOf(id) < 0;
          });
          s.sel = [];
          s.open = nextOpen;
          s.undo = { k: 'items', album: album, ids: before };
          toast('removed', list2.length, album, true);
          s.focus = nextOpen ? 'stage' : '';
        });
        return;
      }
      ctx.set(function (s) {
        list2.forEach(function (id) {
          s.trash[id] = 0;
        });
        s.sel = [];
        s.open = nextOpen;
        s.edit = null;
        s.undo = { k: 'trash', ids: list2.slice() };
        toast('trashed', list2.length, '', true);
        s.focus = nextOpen ? 'stage' : '';
      });
    }
    function recover(list2) {
      if (!list2.length) return;
      var was = {};
      ctx.set(function (s) {
        list2.forEach(function (id) {
          was[id] = s.trash[id];
          delete s.trash[id];
        });
        s.sel = [];
        s.undo = { k: 'recover', was: was };
        toast('recovered', list2.length, '', true);
      });
    }
    function askErase(list2) {
      if (!list2.length) return;
      ctx.set({ sheet: 'confirm', erase: list2.slice(), pop: '', focus: 'confirm-no' });
    }
    function erase() {
      var list2 = S.erase.slice();
      ctx.set(function (s) {
        list2.forEach(function (id) {
          s.gone[id] = true;
          delete s.trash[id];
        });
        s.sheet = '';
        s.erase = [];
        s.sel = [];
        toast('erased', list2.length);
      });
    }
    function addTo(album, list2) {
      if (!list2.length) return;
      var have = S.items[album] || [];
      var fresh = list2.filter(function (id) {
        return have.indexOf(id) < 0;
      });
      ctx.set(function (s) {
        s.pop = '';
        if (!fresh.length) {
          toast('already', 0, album);
          return;
        }
        s.items[album] = have.concat(fresh);
        s.undo = { k: 'items', album: album, ids: have.slice() };
        toast('added', fresh.length, album, true);
      });
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      ctx.set(function (s) {
        if (u.k === 'trash')
          u.ids.forEach(function (id) {
            delete s.trash[id];
          });
        else if (u.k === 'recover')
          Object.keys(u.was).forEach(function (id) {
            s.trash[id] = u.was[id];
          });
        else if (u.k === 'items') s.items[u.album] = u.ids.slice();
        else if (u.k === 'edit') {
          if (u.prev) s.edits[u.id] = u.prev;
          else delete s.edits[u.id];
        }
        s.undo = null;
        toast('undone');
      });
    }
    function startNaming(at) {
      ctx.set({ naming: { at: at, name: '' }, sidebar: at === 'side' ? true : S.sidebar, focus: 'album-name' });
    }
    function commitNaming() {
      var nm = S.naming;
      if (!nm) return;
      var id = 'u' + (S.made + 1);
      var add = nm.at === 'pop' || sel.length ? targets() : [];
      ctx.set(function (s) {
        s.made += 1;
        s.albums.push({ id: id, name: nm.name.trim() });
        s.items[id] = add;
        s.naming = null;
        s.pop = '';
        s.focus = 'side-' + id;
        toast('made', 0, id);
      });
    }
    function openEdit() {
      var id = openP ? openP.id : sel.length === 1 ? sel[0] : 0;
      if (!id) return;
      var d = copyEdit(S.edits[id]);
      d.id = id;
      d.tab = 0;
      if (!openP) openPhoto(id);
      ctx.set({ open: id, edit: d, pop: '', focus: 'etab-0' });
    }
    function saveEdit() {
      var d = S.edit;
      if (!d) return;
      var keep = copyEdit(d);
      ctx.set(function (s) {
        var prev = s.edits[d.id] ? copyEdit(s.edits[d.id]) : null;
        if (plain(keep)) delete s.edits[d.id];
        else s.edits[d.id] = keep;
        s.undo = { k: 'edit', id: d.id, prev: prev };
        s.edit = null;
        s.focus = 'tb-edit';
      });
    }
    function revertSaved(id) {
      if (!S.edits[id]) return;
      ctx.set(function (s) {
        s.undo = { k: 'edit', id: id, prev: copyEdit(s.edits[id]) };
        delete s.edits[id];
        toast('reverted', 0, '', true);
      });
    }
    function rotate(list2) {
      if (!list2.length) return;
      ctx.set(function (s) {
        list2.forEach(function (id) {
          var e = copyEdit(s.edits[id]);
          e.rot = (e.rot + 270) % 360;
          if (plain(e)) delete s.edits[id];
          else s.edits[id] = e;
        });
      });
    }
    function zoom(d) {
      var n = clamp(S.size + d, 0, SIZES.length - 1);
      if (n !== S.size) ctx.set({ size: n });
    }
    function selectAll() {
      if (!gridShown || openP) return;
      ctx.set({ sel: ids.slice(), anchor: ids[0] || 0 });
    }
    function startShow(list2, memory) {
      var l = list2.filter(function (id) {
        return ALL[id] && alive(id);
      });
      if (!l.length) return;
      var token = S.showTick + 1;
      mem.slide = -1;
      ctx.set({
        show: { ids: l, i: 0, paused: false, m: memory == null ? -1 : memory },
        showTick: token,
        pop: '',
        focus: 'show-pause'
      });
      tick(token);
    }
    function tick(token) {
      ctx.later(3400, function (s) {
        if (!s.show || s.show.paused || s.showTick !== token) return;
        if (!mem.root || !mem.root.isConnected) {
          s.show.paused = true;
          return;
        }
        s.show.i = (s.show.i + 1) % s.show.ids.length;
        s.showTick = token + 1;
        tick(token + 1);
      });
    }
    function showStep(d) {
      var token = S.showTick + 1;
      ctx.set(function (s) {
        var n = s.show.ids.length;
        s.show.i = (s.show.i + d + n) % n;
        s.showTick = token;
      });
      if (!S.show.paused) tick(token);
    }
    function showPause() {
      var token = S.showTick + 1;
      var paused = !S.show.paused;
      ctx.set(function (s) {
        s.show.paused = paused;
        s.showTick = token;
      });
      if (!paused) tick(token);
    }
    function endShow() {
      ctx.set({ show: null, showTick: S.showTick + 1, focus: openP ? 'stage' : 'tb-play' });
    }
    function playNow() {
      var l = sel.length > 1 ? sel : ids;
      if (!l.length)
        l = library.map(function (p) {
          return p.id;
        });
      var at = openP ? Math.max(0, l.indexOf(openP.id)) : 0;
      startShow(l.slice(at).concat(l.slice(0, at)));
    }
    function openImport() {
      if (S.imported) {
        go('imports');
        return;
      }
      ctx.set({ sheet: 'import', importing: null, pop: '', focus: 'imp-go' });
    }
    function runImport() {
      ctx.set({ importing: { n: 0 } });
      var stepI = function (s) {
        if (!s.importing) return;
        s.importing.n += 1;
        if (s.importing.n < NEW.length) ctx.later(300, stepI);
        else
          ctx.later(320, function (s2) {
            s2.importing = null;
            s2.sheet = '';
            s2.imported = true;
            mem.fresh = NEW.map(function (p) {
              return p.id;
            });
            if (notifyDone('imported', NEW.length)) toast('imported', NEW.length);
          });
      };
      ctx.later(300, stepI);
    }
    function exportNow() {
      var list2 = targets();
      if (!list2.length) return;
      ctx.set(function () {
        toast('exporting', list2.length);
      });
      var id = S.toastN;
      ctx.later(1400, function (s) {
        if (s.toast && s.toast.id === id) {
          s.toast = null;
        }
        if (!notifyDone('exported', list2.length)) return;
        var t2 = s.toastN + 1;
        s.toast = { k: 'exported', n: list2.length, a: '', id: t2 };
        s.toastN = t2;
        ctx.later(4200, function (s3) {
          if (s3.toast && s3.toast.id === t2) s3.toast = null;
        });
      });
    }
    function share(i) {
      var n = targets().length;
      ctx.set(function (s) {
        s.pop = '';
        if (i === 3) toast('copied', n);
        else toast('shared', n, String(i));
      });
    }
    function closeTop() {
      if (S.sheet === 'help') {
        ctx.set({ sheet: '', focus: '' });
        return true;
      }
      if (S.sheet === 'confirm') {
        ctx.set({ sheet: '', erase: [] });
        return true;
      }
      if (S.sheet === 'import') {
        if (!S.importing) ctx.set({ sheet: '' });
        return true;
      }
      if (S.pop) {
        ctx.set({
          pop: '',
          naming: S.naming && S.naming.at === 'pop' ? null : S.naming,
          focus: S.pop === 'add' ? 'tb-add' : 'tb-share'
        });
        return true;
      }
      if (S.show) {
        endShow();
        return true;
      }
      if (S.naming) {
        ctx.set({ naming: null, focus: 'side-add' });
        return true;
      }
      if (editing) {
        ctx.set({ edit: null, focus: 'tb-edit' });
        return true;
      }
      if (openP) {
        closePhoto();
        return true;
      }
      if (infoIn) {
        ctx.set({ info: false, focus: 'tb-info' });
        return true;
      }
      if (S.q) {
        ctx.set({ q: '', focus: 'q' });
        return true;
      }
      if (S.src === 'people' && S.person >= 0) {
        ctx.set({ person: -1, sel: [], focus: 'person-' + S.person });
        return true;
      }
      if (S.src === 'places' && S.place >= 0) {
        ctx.set({ place: -1, sel: [], focus: 'place-' + S.place });
        return true;
      }
      if (sel.length || S.picking) {
        ctx.set({ sel: [], picking: false });
        return true;
      }
      return false;
    }
    function onKey(e) {
      if (e.defaultPrevented) return;
      var t = e.target;
      var tag = t && t.tagName;
      var range = tag === 'INPUT' && t.type === 'range';
      var typing = (tag === 'INPUT' && !range) || tag === 'TEXTAREA' || tag === 'SELECT';
      var mod = e.metaKey || e.ctrlKey;
      var key = e.key;
      if (key === 'Escape') {
        if (closeTop()) e.preventDefault();
        return;
      }
      if (typing || S.sheet) return;
      if (S.show) {
        if (key === ' ' && tag !== 'BUTTON') {
          e.preventDefault();
          showPause();
        } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
          e.preventDefault();
          showStep((key === 'ArrowLeft') === rtl ? 1 : -1);
        }
        return;
      }
      var low = key.length === 1 ? key.toLowerCase() : key;
      // The info window (the kit's) takes its own keys; the shortcuts still work from it.
      if (!mod && t.closest && t.closest('.dk-second')) return;
      if (mod && (low === 'i' || e.code === 'KeyI')) {
        e.preventDefault();
        if (e.altKey) openInfoWindow();
        else toggleInfo();
        return;
      }
      if (mod && low === 'a') {
        e.preventDefault();
        selectAll();
      } else if (mod && low === 'z') {
        e.preventDefault();
        undo();
      } else if (mod && low === 'n') {
        e.preventDefault();
        startNaming('side');
      } else if (mod && low === 'r') {
        e.preventDefault();
        rotate(targets());
      } else if (mod && (key === '=' || key === '+')) {
        e.preventDefault();
        zoom(1);
      } else if (mod && key === '-') {
        e.preventDefault();
        zoom(-1);
      } else if (!mod && key === '.') {
        toggleFav(targets());
      } else if (!range && (key === 'Delete' || key === 'Backspace') && !editing) {
        if (targets().length) {
          e.preventDefault();
          trash(targets());
        }
      } else if (openP && !editing && !range && key === 'Enter' && t.getAttribute('data-k') === 'stage') {
        e.preventDefault();
        openEdit();
      } else if (openP && !editing && !range && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        if (t.closest && t.closest('.dv-menu, .dk-second')) return;
        e.preventDefault();
        step((key === 'ArrowLeft') === rtl ? 1 : -1);
      }
    }

    /* ---------- the menus ---------- */

    var M = T.menus;
    var tg = targets();
    var oneId = openP ? openP.id : sel.length === 1 ? sel[0] : 0;
    var menus = [
      {
        label: M.file[0],
        items: [
          {
            label: M.file[1],
            keys: '⌘N',
            run: function () {
              startNaming('side');
            }
          },
          { label: M.file[2], keys: '⇧⌘I', run: openImport },
          { label: M.file[3], keys: '⇧⌘E', run: exportNow, disabled: !tg.length },
          '-',
          { label: M.file[4], run: playNow },
          '-',
          {
            label: M.file[5],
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
          { label: M.edit[1], keys: '⌘Z', run: undo, disabled: !S.undo },
          '-',
          { label: M.edit[2], keys: '⌘A', run: selectAll, disabled: !gridShown || !!openP },
          {
            label: M.edit[3],
            keys: '⇧⌘A',
            run: function () {
              ctx.set({ sel: [] });
            },
            disabled: !sel.length || !!openP
          },
          '-',
          {
            label: M.edit[4],
            keys: '⌫',
            run: function () {
              trash(targets());
            },
            disabled: !tg.length
          }
        ]
      },
      {
        label: M.image[0],
        items: [
          {
            label: M.image[1],
            keys: '⌘R',
            run: function () {
              rotate(targets());
            },
            disabled: !tg.length
          },
          {
            label: M.image[2],
            keys: '.',
            checked: allFav(tg),
            run: function () {
              toggleFav(targets());
            },
            disabled: !tg.length
          },
          '-',
          { label: M.image[3], keys: '↩', run: openEdit, disabled: !oneId || editing },
          {
            label: M.image[4],
            run: function () {
              revertSaved(oneId);
            },
            disabled: !oneId || !S.edits[oneId]
          },
          '-',
          {
            label: M.image[5],
            run: function () {
              ctx.set({ pop: 'add', focus: 'pop-0' });
            },
            disabled: !tg.length
          },
          {
            label: M.image[6],
            keys: '⌘I',
            checked: infoIn || infoOpen,
            run: toggleInfo
          }
        ]
      },
      {
        label: M.view[0],
        items: [
          {
            label: M.view[1],
            keys: '⌘+',
            run: function () {
              zoom(1);
            },
            disabled: S.size >= SIZES.length - 1
          },
          {
            label: M.view[2],
            keys: '⌘−',
            run: function () {
              zoom(-1);
            },
            disabled: S.size <= 0
          },
          '-',
          {
            label: M.view[3],
            keys: '⌥⌘S',
            checked: !!S.sidebar,
            run: function () {
              ctx.set({ sidebar: !S.sidebar });
            }
          },
          '-'
        ].concat(
          SPANS.map(function (sp, i) {
            return {
              label: M.view[4 + i],
              keys: '⌘' + (i + 1),
              checked: isLib && !q && S.span === sp,
              run: function () {
                setSpan(i);
              }
            };
          })
        )
      },
      {
        label: M.window[0],
        items: [
          {
            label: M.window[1],
            keys: '⌘M',
            run: function () {
              ctx.set({ dvWin: 'min' });
            }
          },
          {
            label: M.window[2],
            keys: '⌃⌘F',
            run: function () {
              ctx.set({ dvWin: S.dvWin === 'full' ? 'open' : 'full' });
            }
          },
          '-',
          {
            label: M.window[3],
            checked: true,
            run: function () {
              ctx.set({ dvWin: S.dvWin === 'full' ? 'full' : 'open' });
            }
          },
          {
            // The info in a window of its own (the desktop kit's): it comes to the front when it is behind.
            label: M.window[4],
            keys: '⌥⌘I',
            checked: infoOpen,
            run: openInfoWindow
          }
        ]
      },
      {
        label: M.help[0],
        items: [
          {
            label: M.help[1],
            run: function () {
              ctx.set({ sheet: 'help', focus: 'help-ok' });
            }
          },
          {
            label: M.help[2],
            run: function () {
              ctx.set({ sheet: 'help', focus: 'help-ok' });
            }
          }
        ].concat(DK.platform === 'windows' ? ['-', { label: M.help[3], run: DK.about }] : [])
      }
    ];
    function openInfoWindow() {
      if (S.info) S.info = false;
      DK.open('info');
    }

    /* ---------- the sidebar ---------- */

    function counts() {
      var c = {
        favs: library.filter(function (p) {
          return S.fav[p.id];
        }).length,
        deleted: Object.keys(S.trash).length,
        imports: S.imported
          ? NEW.filter(function (p) {
              return alive(p.id);
            }).length
          : 0
      };
      return c;
    }
    function dropOn(row, onDrop) {
      row.addEventListener('dragover', function (e) {
        if (!mem.drag) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        row.classList.add('is-drop');
      });
      row.addEventListener('dragleave', function () {
        row.classList.remove('is-drop');
      });
      row.addEventListener('drop', function (e) {
        e.preventDefault();
        row.classList.remove('is-drop');
        var list2 = mem.drag;
        if (!list2 && e.dataTransfer) {
          var raw = e.dataTransfer.getData('text/plain');
          list2 = raw ? raw.split(',').map(Number) : null;
        }
        mem.drag = null;
        if (list2 && list2.length) onDrop(list2);
      });
    }
    function sidebar() {
      var side = el('nav', 'ph-side');
      side.setAttribute('aria-label', T.side.label);
      var c = counts();
      function row(k, name, text, current, n, on) {
        var r = btn('ph-row', k, null, on);
        if (current) r.setAttribute('aria-current', 'page');
        r.appendChild(glyph(name));
        r.appendChild(el('span', 'ph-row-name', text));
        if (n) r.appendChild(el('span', 'ph-row-n', num(n)));
        return r;
      }
      function head(text, extra) {
        var h = el('div', 'ph-side-h');
        h.appendChild(el('h2', null, text));
        if (extra) h.appendChild(extra);
        side.appendChild(h);
      }
      head(T.side.groups[0]);
      ROWS.forEach(function (src, i) {
        if (i === 5) head(T.side.groups[1]);
        var n = src === 'favs' ? c.favs : src === 'deleted' ? c.deleted : src === 'imports' ? c.imports : 0;
        var r = row('side-' + src, ROW_GLYPH[i], T.side.rows[i], S.src === src, n, function () {
          go(src);
        });
        if (src === 'favs')
          dropOn(r, function (list2) {
            ctx.set(function (s) {
              list2.forEach(function (id) {
                s.fav[id] = true;
              });
              toast('faved', list2.length);
            });
          });
        side.appendChild(r);
      });
      head(
        T.side.groups[2],
        ib('side-add', 'plus', T.side.add, function () {
          startNaming('side');
        })
      );
      if (S.naming && S.naming.at === 'side') side.appendChild(nameField());
      S.albums.forEach(function (a) {
        var n = (S.items[a.id] || []).filter(alive).length;
        var r = row('side-' + a.id, 'album', albumName(a), S.src === 'album' && S.album === a.id, n, function () {
          go('album', a.id);
        });
        r.setAttribute('data-album', a.id);
        dropOn(r, function (list2) {
          addTo(a.id, list2);
        });
        side.appendChild(r);
      });
      return side;
    }
    function nameField() {
      var wrap = el('div', 'ph-naming');
      wrap.appendChild(glyph('album'));
      var input = keyed(el('input', 'ph-name'), 'album-name');
      input.type = 'text';
      input.value = S.naming.name;
      input.placeholder = T.side.untitled;
      input.setAttribute('aria-label', T.side.name);
      input.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.naming.name = input.value;
        });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitNaming();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          ctx.set({ naming: null, focus: S.naming.at === 'pop' ? 'tb-add' : 'side-add' });
        }
      });
      wrap.appendChild(input);
      wrap.appendChild(
        ib('album-ok', 'check', T.addTo.create, function () {
          commitNaming();
        })
      );
      return wrap;
    }

    /* ---------- the toolbar ---------- */

    function sourceTitle() {
      if (S.src === 'album') return albumName(albumById(S.album));
      if (S.src === 'people' && S.person >= 0) return T.people[S.person][0];
      if (S.src === 'places' && S.place >= 0) return placeName(S.place);
      return T.side.rows[ROWS.indexOf(S.src)];
    }
    function sourceSelect() {
      var s = keyed(el('select', 'ph-src'), 'src');
      s.setAttribute('aria-label', T.side.pick);
      var opts = ROWS.map(function (src, i) {
        return ['r:' + src, T.side.rows[i]];
      }).concat(
        S.albums.map(function (a) {
          return ['a:' + a.id, albumName(a)];
        })
      );
      var cur = S.src === 'album' ? 'a:' + S.album : 'r:' + S.src;
      opts.forEach(function (o) {
        var op = el('option', null, o[1]);
        op.value = o[0];
        if (o[0] === cur) op.selected = true;
        s.appendChild(op);
      });
      s.addEventListener('change', function () {
        var v = s.value;
        if (v.indexOf('a:') === 0) go('album', v.slice(2));
        else go(v.slice(2));
      });
      return s;
    }
    function titleBlock(title, sub) {
      var t = el('div', 'ph-title');
      t.appendChild(el('strong', null, title));
      var p = el('span', 'ph-sub', sub);
      p.setAttribute('aria-live', 'polite');
      t.appendChild(p);
      return t;
    }
    function spanSeg(pre) {
      var g = el('div', 'ph-seg' + (pre ? ' ph-nseg' : ''));
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', T.spanLabel);
      SPANS.forEach(function (sp, i) {
        g.appendChild(
          btn(
            null,
            (pre || '') + 'span-' + i,
            T.spans[i],
            function () {
              setSpan(i);
            },
            { 'aria-pressed': String(isLib && !q && S.span === sp) }
          )
        );
      });
      return g;
    }
    function zoomGroup() {
      var g = el('div', 'ph-zoom');
      g.appendChild(
        ib(
          'zoom-out',
          'minus',
          T.zoom[0],
          function () {
            zoom(-1);
          },
          S.size <= 0 ? { disabled: '' } : null
        )
      );
      var r = keyed(el('input', 'ph-range'), 'zoom');
      r.type = 'range';
      r.min = '0';
      r.max = String(SIZES.length - 1);
      r.step = '1';
      r.value = String(S.size);
      r.setAttribute('aria-label', T.zoom[1]);
      r.addEventListener('input', function () {
        var v = Number(r.value);
        ctx.keep({ size: v });
        var root2 = mem.root;
        if (root2)
          Array.prototype.forEach.call(root2.querySelectorAll('.ph-grid'), function (gr) {
            gr.style.gridTemplateColumns = 'repeat(auto-fill, minmax(' + SIZES[v] + 'px, 1fr))';
          });
      });
      r.addEventListener('change', function () {
        ctx.set({});
      });
      g.appendChild(r);
      g.appendChild(
        ib(
          'zoom-in',
          'plus',
          T.zoom[2],
          function () {
            zoom(1);
          },
          S.size >= SIZES.length - 1 ? { disabled: '' } : null
        )
      );
      return g;
    }
    function searchField() {
      var lab = el('label', 'ph-search');
      lab.appendChild(glyph('search'));
      var input = keyed(el('input'), 'q');
      input.type = 'search';
      input.value = S.q;
      input.placeholder = T.search[0];
      input.setAttribute('aria-label', T.search[1]);
      input.addEventListener('input', function () {
        ctx.set({ q: input.value, sel: [], open: 0 });
      });
      lab.appendChild(input);
      return lab;
    }
    function toolbar() {
      var tb = el('div', 'ph-tb');
      var sub;
      if (editing) {
        tb.setAttribute('data-mode', 'edit');
        var E = T.edit;
        tb.appendChild(
          btn(
            'ph-tbtn',
            'e-revert',
            E.revert,
            function () {
              ctx.set(function (s) {
                var d = blank();
                d.id = s.edit.id;
                d.tab = s.edit.tab;
                s.edit = d;
              });
            },
            plain(S.edit) ? { disabled: '' } : null
          )
        );
        tb.appendChild(el('span', 'ph-gap'));
        tb.appendChild(editTabs(''));
        tb.appendChild(el('span', 'ph-gap'));
        tb.appendChild(
          btn('ph-tbtn', 'e-cancel', E.cancel, function () {
            ctx.set({ edit: null, focus: 'tb-edit' });
          })
        );
        tb.appendChild(btn('ph-tbtn ph-pri', 'e-done', E.done, saveEdit));
        return tb;
      }
      if (openP) {
        tb.setAttribute('data-mode', 'photo');
        var back = btn('ph-ib ph-back', 'tb-back', null, closePhoto);
        back.setAttribute('aria-label', T.tools.back);
        back.setAttribute('title', T.tools.back);
        back.appendChild(chev(true));
        tb.appendChild(back);
        tb.appendChild(titleBlock(dayText(openP), timeText(openP) + ' · ' + placeName(openP.place)));
        tb.appendChild(el('span', 'ph-gap'));
        var tools = el('div', 'ph-tools-row');
        tools.appendChild(
          ib('tb-info', 'info', T.tools.info, toggleInfo, { 'aria-pressed': String(infoIn || infoOpen) })
        );
        var fv = !!S.fav[openP.id];
        tools.appendChild(
          ib(
            'tb-fav',
            'heart',
            T.tools.fav[fv ? 1 : 0],
            function () {
              toggleFav([openP.id]);
            },
            { 'aria-pressed': String(fv) },
            fv
          )
        );
        tools.appendChild(
          ib(
            'tb-rotate',
            'rotate',
            T.tools.rotate,
            function () {
              rotate([openP.id]);
            },
            { 'data-wide': 'true' }
          )
        );
        tools.appendChild(popKey('add', 'tb-add', 'album', T.tools.add));
        tools.appendChild(popKey('share', 'tb-share', 'share', T.tools.share));
        tools.appendChild(
          ib('tb-del', 'trash', T.tools.del, function () {
            trash([openP.id]);
          })
        );
        tb.appendChild(tools);
        tb.appendChild(btn('ph-tbtn ph-pri', 'tb-edit', T.tools.edit, openEdit));
        return tb;
      }
      tb.setAttribute('data-mode', 'grid');
      tb.appendChild(
        ib(
          'tb-side',
          'sidebar',
          T.tools.sidebar,
          function () {
            ctx.set({ sidebar: !S.sidebar });
          },
          { 'aria-pressed': String(!!S.sidebar), 'data-wide': 'true' }
        )
      );
      tb.appendChild(sourceSelect());
      if (sel.length) sub = count(T.picked, sel.length);
      else if (S.src === 'deleted') sub = count(T.photos, list.length);
      else if (gridShown || S.src === 'library')
        sub = count(T.photos, (S.src === 'library' && !q ? library : list).length);
      else sub = '';
      tb.appendChild(titleBlock(q ? fill(T.search[3], { a: S.q.trim() }) : sourceTitle(), sub));
      tb.appendChild(el('span', 'ph-gap'));
      if (isLib && !q) tb.appendChild(spanSeg());
      if (gridShown) tb.appendChild(zoomGroup());
      var row2 = el('div', 'ph-tools-row');
      if (S.src === 'deleted') {
        var picked = sel.length ? sel : [];
        row2.appendChild(
          btn(
            'ph-tbtn',
            'del-recover',
            T.deleted.recover,
            function () {
              recover(picked);
            },
            picked.length ? null : { disabled: '' }
          )
        );
        row2.appendChild(
          btn(
            'ph-tbtn ph-danger',
            'del-erase',
            T.deleted.erase,
            function () {
              askErase(picked);
            },
            picked.length ? null : { disabled: '' }
          )
        );
        row2.appendChild(
          btn(
            'ph-tbtn',
            'del-all',
            T.deleted.all,
            function () {
              askErase(ids);
            },
            ids.length ? null : { disabled: '' }
          )
        );
        tb.appendChild(row2);
        return tb;
      }
      if (gridShown) {
        var pickK = btn(
          'ph-tbtn ph-narrow',
          'pick-mode',
          S.picking ? T.tools.done : T.tools.select,
          function () {
            ctx.set({ picking: !S.picking, sel: S.picking ? [] : S.sel });
          },
          { 'aria-pressed': String(!!S.picking) }
        );
        row2.appendChild(pickK);
      }
      if (sel.length) {
        var fv2 = allFav(sel);
        row2.appendChild(
          ib(
            'tb-fav',
            'heart',
            T.tools.fav[fv2 ? 1 : 0],
            function () {
              toggleFav(sel);
            },
            { 'aria-pressed': String(fv2), 'data-wide': 'true' },
            fv2
          )
        );
        row2.appendChild(popKey('add', 'tb-add', 'album', T.tools.add, true));
        row2.appendChild(popKey('share', 'tb-share', 'share', T.tools.share, true));
        row2.appendChild(
          ib(
            'tb-del',
            'trash',
            T.tools.del,
            function () {
              trash(sel);
            },
            { 'data-wide': 'true' }
          )
        );
      }
      if (gridShown)
        row2.appendChild(
          ib('tb-info', 'info', T.tools.info, toggleInfo, {
            'aria-pressed': String(infoIn || infoOpen),
            'data-wide': 'true'
          })
        );
      row2.appendChild(ib('tb-play', 'play', T.tools.play, playNow, ids.length || isLib ? null : { disabled: '' }));
      tb.appendChild(row2);
      tb.appendChild(searchField());
      return tb;
    }
    function editTabs(pre) {
      var E = T.edit;
      var tabs = el('div', 'ph-seg ph-etabs' + (pre ? ' ph-ntabs' : ''));
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', E.tabsLabel);
      E.tabs.forEach(function (name, i) {
        var b = btn(
          null,
          pre + 'etab-' + i,
          null,
          function () {
            ctx.set(function (s) {
              s.edit.tab = i;
            });
          },
          { role: 'tab', 'aria-selected': String(S.edit.tab === i), 'aria-controls': 'ph-tools' }
        );
        b.appendChild(glyph(['adjust', 'filters', 'crop'][i]));
        b.appendChild(el('span', null, name));
        tabs.appendChild(b);
      });
      tabs.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var d = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
        var n = (S.edit.tab + d + 3) % 3;
        ctx.set(function (s) {
          s.edit.tab = n;
          s.focus = pre + 'etab-' + n;
        });
      });
      return tabs;
    }
    function popKey(kind, k, name, lab, wide) {
      var open = S.pop === kind;
      return ib(
        k,
        name,
        lab,
        function () {
          ctx.set({
            pop: open ? '' : kind,
            focus: open ? '' : 'pop-0',
            naming: S.naming && S.naming.at === 'pop' ? null : S.naming
          });
        },
        wide
          ? { 'aria-expanded': String(open), 'aria-haspopup': 'menu', 'data-wide': 'true' }
          : { 'aria-expanded': String(open), 'aria-haspopup': 'menu' }
      );
    }
    // On a phone the selection's count and actions go to a bar under the photos.
    function actBar() {
      var bar = el('div', 'ph-actbar');
      var n = el('span', 'ph-actbar-n', count(T.picked, sel.length));
      n.setAttribute('aria-live', 'polite');
      bar.appendChild(n);
      var fv3 = allFav(sel);
      bar.appendChild(
        ib(
          'nb-fav',
          'heart',
          T.tools.fav[fv3 ? 1 : 0],
          function () {
            toggleFav(sel);
          },
          { 'aria-pressed': String(fv3) },
          fv3
        )
      );
      bar.appendChild(popKey('add', 'nb-add', 'album', T.tools.add));
      bar.appendChild(popKey('share', 'nb-share', 'share', T.tools.share));
      bar.appendChild(
        ib('nb-del', 'trash', T.tools.del, function () {
          trash(sel);
        })
      );
      return bar;
    }

    /* ---------- the grid ---------- */

    function cover(p, target, e) {
      var v = viewOf(p, e === undefined ? S.edits[p.id] : e, target);
      var ed = e === undefined ? S.edits[p.id] : e;
      return picture(p, v, filterOf(ed));
    }
    function cell(p) {
      var on = sel.indexOf(p.id) >= 0;
      var c = el('div', 'ph-cell');
      c.setAttribute('data-id', String(p.id));
      if (on) c.setAttribute('data-sel', 'true');
      if (mem.fresh && mem.fresh.indexOf(p.id) >= 0) c.classList.add('is-new');
      var b = btn('ph-thumb', 't-' + p.id, null, null, { 'aria-label': label(p), 'aria-pressed': String(on) });
      b.draggable = S.src !== 'deleted';
      b.appendChild(cover(p, 1));
      b.addEventListener('click', function (e) {
        if (narrow(b) && !S.picking && !e.shiftKey && !e.metaKey && !e.ctrlKey && S.src !== 'deleted') {
          openPhoto(p.id, b);
          return;
        }
        pick(p.id, e);
      });
      b.addEventListener('dblclick', function () {
        if (S.src !== 'deleted') openPhoto(p.id, b);
      });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && S.src !== 'deleted') {
          e.preventDefault();
          openPhoto(p.id, b);
        } else if (/^Arrow/.test(e.key) && !e.metaKey && !e.ctrlKey) {
          var all = Array.prototype.slice.call(mem.root.querySelectorAll('.ph-thumb'));
          var i = all.indexOf(b);
          var to;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            to = all[i + ((e.key === 'ArrowRight') !== rtl ? 1 : -1)];
          else {
            var r0 = b.getBoundingClientRect();
            var down = e.key === 'ArrowDown';
            var best = null;
            var bestD = Infinity;
            all.forEach(function (n) {
              var r = n.getBoundingClientRect();
              var dy = down ? r.top - r0.top : r0.top - r.top;
              if (dy < 4) return;
              var d = dy * 4 + Math.abs(r.left - r0.left);
              if (d < bestD) {
                bestD = d;
                best = n;
              }
            });
            to = best;
          }
          if (to) {
            e.preventDefault();
            to.focus();
            to.scrollIntoView({ block: 'nearest' });
          }
        }
      });
      b.addEventListener('dragstart', function (e) {
        var list2 = on ? sel.slice() : [p.id];
        mem.drag = list2;
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'copy';
          e.dataTransfer.setData('text/plain', list2.join(','));
        }
      });
      b.addEventListener('dragend', function () {
        setTimeout(function () {
          mem.drag = null;
        }, 0);
      });
      c.appendChild(b);
      if (S.src === 'deleted') {
        var left = 30 - (S.trash[p.id] || 0);
        c.appendChild(el('span', 'ph-remain', count(T.left, left)));
      } else {
        var fv = !!S.fav[p.id];
        var heart = ib(
          'h-' + p.id,
          'heart',
          T.tools.fav[fv ? 1 : 0],
          function () {
            toggleFav([p.id]);
          },
          { 'aria-pressed': String(fv) },
          fv
        );
        heart.className = 'ph-heart';
        c.appendChild(heart);
      }
      if (on) {
        var tick2 = el('span', 'ph-tick');
        tick2.appendChild(glyph('check'));
        c.appendChild(tick2);
      }
      return c;
    }
    function grid(photos) {
      var g = el('div', 'ph-grid');
      g.style.gridTemplateColumns = 'repeat(auto-fill, minmax(' + SIZES[S.size] + 'px, 1fr))';
      photos.forEach(function (p) {
        g.appendChild(cell(p));
      });
      return g;
    }
    function days(photos) {
      var box = el('div', 'ph-days');
      var groups = [];
      photos.forEach(function (p) {
        var last = groups[groups.length - 1];
        if (!last || last.day !== p.day) groups.push({ day: p.day, list: [p] });
        else last.list.push(p);
      });
      groups.forEach(function (gr) {
        var sec = el('section', 'ph-day');
        sec.setAttribute('data-day', String(gr.day));
        sec.setAttribute('data-month', String(Math.floor(gr.day / 100)));
        var h = el('header', 'ph-day-h');
        var tx = el('div');
        var name = dayText(gr.list[0]);
        tx.appendChild(el('h3', null, name));
        var places = [];
        gr.list.forEach(function (p) {
          if (p.place >= 0 && places.indexOf(p.place) < 0) places.push(p.place);
        });
        if (places.length)
          tx.appendChild(
            el(
              'p',
              null,
              places
                .map(function (i) {
                  return T.places[i][0];
                })
                .join(rtl ? '، ' : ', ')
            )
          );
        h.appendChild(tx);
        {
          var dayIds = gr.list.map(function (p) {
            return p.id;
          });
          var all = dayIds.every(function (id) {
            return sel.indexOf(id) >= 0;
          });
          h.appendChild(
            btn(
              'ph-link',
              'dsel-' + gr.day,
              all ? T.tools.clearDay : T.tools.selectDay,
              function () {
                var next = sel.filter(function (id) {
                  return dayIds.indexOf(id) < 0;
                });
                if (!all) next = next.concat(dayIds);
                ctx.set({ sel: next, anchor: dayIds[0] });
              },
              { 'aria-label': fill(T.tools.dayLabel, { a: name }) }
            )
          );
        }
        sec.appendChild(h);
        sec.appendChild(grid(gr.list));
        box.appendChild(sec);
      });
      return box;
    }
    function cardPic(p, target) {
      var f = el('span', 'ph-cover');
      f.appendChild(cover(p, target));
      return f;
    }
    function memoriesRow() {
      var sec = el('section', 'ph-mems');
      var h = el('div', 'ph-sec-h');
      h.appendChild(el('h2', null, T.memories.title));
      sec.appendChild(h);
      var row = el('div', 'ph-mem-row');
      MEMORIES.forEach(function (m, i) {
        var list2 = m[1].filter(function (id) {
          return alive(id);
        });
        if (!list2.length) return;
        var first = ALL[list2[list2.length - 1]];
        var last = ALL[list2[0]];
        var name = T.memories.names[i];
        var b = btn(
          'ph-mem',
          'mem-' + i,
          null,
          function () {
            startShow(list2, i);
          },
          { 'aria-label': fill(T.memories.play, { a: name }) }
        );
        b.appendChild(cardPic(ALL[alive(m[0]) ? m[0] : list2[0]], 1.6));
        var cap = el('span', 'ph-cap');
        cap.appendChild(el('strong', null, name));
        var a = monthText(first.y, first.m);
        var z = monthText(last.y, last.m);
        cap.appendChild(el('span', null, a === z ? a : fill(T.range, { a: a, b: z })));
        b.appendChild(cap);
        var play = el('span', 'ph-mem-play');
        play.appendChild(glyph('play'));
        b.appendChild(play);
        row.appendChild(b);
      });
      sec.appendChild(row);
      return sec;
    }
    function yearsView(photos) {
      var box = el('div', 'ph-years');
      var years = [];
      photos.forEach(function (p) {
        var last = years[years.length - 1];
        if (!last || last.y !== p.y) years.push({ y: p.y, list: [p] });
        else last.list.push(p);
      });
      years.forEach(function (yr) {
        var best =
          yr.list.filter(function (p) {
            return S.fav[p.id];
          })[0] || yr.list[0];
        var b = btn(
          'ph-year',
          'year-' + yr.y,
          null,
          function () {
            mem.jump = '[data-ym^="' + yr.y + '"]';
            setSpan(1);
          },
          { 'aria-label': year(yr.y) + (rtl ? '، ' : ', ') + count(T.photos, yr.list.length) }
        );
        b.appendChild(cardPic(best, 16 / 9));
        var cap = el('span', 'ph-cap');
        cap.appendChild(el('strong', null, year(yr.y)));
        cap.appendChild(el('span', null, count(T.photos, yr.list.length)));
        b.appendChild(cap);
        box.appendChild(b);
      });
      return box;
    }
    function monthsView(photos) {
      var box = el('div', 'ph-months');
      var months = [];
      photos.forEach(function (p) {
        var ym = p.y * 100 + p.m;
        var last = months[months.length - 1];
        if (!last || last.ym !== ym) months.push({ ym: ym, y: p.y, m: p.m, list: [p] });
        else last.list.push(p);
      });
      months.forEach(function (mo) {
        var places = [];
        mo.list.forEach(function (p) {
          if (p.place >= 0 && places.indexOf(p.place) < 0) places.push(p.place);
        });
        var best =
          mo.list.filter(function (p) {
            return S.fav[p.id];
          })[0] || mo.list[0];
        var title = monthText(mo.y, mo.m);
        var b = btn(
          'ph-month',
          'month-' + mo.ym,
          null,
          function () {
            mem.jump = '[data-month="' + mo.ym + '"]';
            setSpan(2);
          },
          { 'aria-label': title + (rtl ? '، ' : ', ') + count(T.photos, mo.list.length) }
        );
        b.setAttribute('data-ym', String(mo.ym));
        b.appendChild(cardPic(best, 4 / 3));
        var cap = el('span', 'ph-cap');
        cap.appendChild(el('strong', null, title));
        cap.appendChild(
          el(
            'span',
            null,
            places
              .slice(0, 2)
              .map(function (i) {
                return T.places[i][0];
              })
              .concat([count(T.photos, mo.list.length)])
              .join(' · ')
          )
        );
        b.appendChild(cap);
        box.appendChild(b);
      });
      return box;
    }
    function emptyState(lines, name) {
      var e = el('div', 'ph-empty');
      var g = el('span', 'ph-empty-g');
      g.appendChild(glyph(name));
      e.appendChild(g);
      e.appendChild(el('strong', null, lines[0]));
      e.appendChild(el('p', null, lines[1]));
      return e;
    }
    function paneHead(title, sub, backKey, lead) {
      var h = el('div', 'ph-phead');
      if (backKey) h.appendChild(backKey);
      var tx = el('div');
      tx.appendChild(el('h2', null, title));
      if (sub) tx.appendChild(el('p', null, sub));
      h.appendChild(tx);
      if (lead) h.appendChild(lead);
      return h;
    }
    function peopleView() {
      var box = el('div', 'ph-people');
      T.people.forEach(function (who, i) {
        var n = library.filter(function (p) {
          return p.people.indexOf(i) >= 0;
        }).length;
        var b = btn('ph-person', 'person-' + i, null, function () {
          ctx.set({ person: i, sel: [], open: 0 });
        });
        b.appendChild(avatar(i));
        b.appendChild(el('strong', null, who[0]));
        b.appendChild(el('span', null, count(T.photos, n)));
        box.appendChild(b);
      });
      return box;
    }
    function mapBox(pins, small) {
      var map = el('div', 'ph-map' + (small ? ' is-small' : ''));
      map.setAttribute('dir', 'ltr');
      var lands = el('div', 'ph-lands');
      lands.setAttribute('aria-hidden', 'true');
      LAND.forEach(function (poly2) {
        var l = el('span', 'ph-land');
        l.style.clipPath =
          'polygon(' +
          poly2
            .map(function (q2) {
              return pc((q2[0] - 34) / 22) + ' ' + pc((32.5 - q2[1]) / 16.5);
            })
            .join(', ') +
          ')';
        lands.appendChild(l);
      });
      map.appendChild(lands);
      pins.forEach(function (pin) {
        var g = GEO[pin.place];
        var n = pin.on ? btn('ph-pin', 'pin-' + pin.place, null, pin.on) : el('span', 'ph-pin is-dot');
        n.style.insetInlineStart = pc((g[0] - 34) / 22);
        n.style.insetBlockStart = pc((32.5 - g[1]) / 16.5);
        if (pin.on) {
          n.setAttribute(
            'aria-label',
            fill(T.placesView.pin, { a: T.places[pin.place][0], x: count(T.photos, pin.n) })
          );
          n.appendChild(el('span', null, num(pin.n)));
        } else n.setAttribute('aria-hidden', 'true');
        map.appendChild(n);
      });
      if (!small) map.setAttribute('aria-label', T.placesView.map);
      if (!small) map.setAttribute('role', 'group');
      return map;
    }
    function placesView() {
      var box = el('div', 'ph-places');
      var used = [];
      T.places.forEach(function (pl, i) {
        var list2 = library.filter(function (p) {
          return p.place === i;
        });
        if (list2.length) used.push({ place: i, n: list2.length, list: list2 });
      });
      box.appendChild(
        mapBox(
          used.map(function (u) {
            return {
              place: u.place,
              n: u.n,
              on: function () {
                ctx.set({ place: u.place, sel: [], open: 0 });
              }
            };
          })
        )
      );
      var cards = el('div', 'ph-place-cards');
      used.forEach(function (u) {
        var b = btn('ph-place', 'place-' + u.place, null, function () {
          ctx.set({ place: u.place, sel: [], open: 0 });
        });
        b.appendChild(cardPic(u.list[0], 4 / 3));
        var cap = el('span', 'ph-place-cap');
        cap.appendChild(el('strong', null, T.places[u.place][0]));
        cap.appendChild(el('span', null, T.places[u.place][1] + ' · ' + count(T.photos, u.n)));
        b.appendChild(cap);
        cards.appendChild(b);
      });
      box.appendChild(cards);
      return box;
    }
    // A camera card is in the computer: its new photos wait to be imported.
    function cardBanner() {
      var C = T.importer.card;
      var b = el('div', 'ph-banner');
      b.setAttribute('role', 'region');
      b.setAttribute('aria-label', C[0]);
      var g = el('span', 'ph-banner-g');
      g.appendChild(glyph('import'));
      b.appendChild(g);
      var tx = el('div', 'ph-banner-t');
      tx.appendChild(el('strong', null, C[0]));
      tx.appendChild(el('span', null, fill(C[1], { x: count(T.photos, NEW.length) })));
      b.appendChild(tx);
      var go2 = keyed(ctx.button(C[2]), 'card-import');
      go2.addEventListener('click', openImport);
      b.appendChild(go2);
      b.appendChild(
        ib('card-close', 'close', C[3], function () {
          ctx.set({ card: false, focus: 'tb-play' });
        })
      );
      return b;
    }
    function backTo(k, text, patch) {
      var b = btn('ph-tbtn ph-backto', k, null, function () {
        ctx.set(patch);
      });
      b.appendChild(chev(true));
      b.appendChild(el('span', null, text));
      return b;
    }

    function gridPane() {
      var key = 'g-' + S.src + '-' + (S.album || '') + '-' + S.person + '-' + S.place + '-' + span + (q ? '-q' : '');
      var pane = el('div', 'ph-pane');
      pane.setAttribute('data-scroll', key);
      if (mem.key !== key) {
        if (motion) pane.classList.add('is-enter');
        mem.key = key;
      }
      pane.addEventListener('scroll', function () {
        mem.scroll[key] = pane.scrollTop;
      });
      pane.addEventListener('click', function (e) {
        if (
          e.target === pane ||
          (e.target.classList && (e.target.classList.contains('ph-grid') || e.target.classList.contains('ph-days')))
        )
          if (sel.length) ctx.set({ sel: [] });
      });
      if (q) {
        if (!list.length)
          pane.appendChild(emptyState([fill(T.empty.search[0], { a: S.q.trim() }), T.empty.search[1]], 'search'));
        else pane.appendChild(days(list));
        return pane;
      }
      if (S.src === 'library') {
        if (!q) pane.appendChild(spanSeg('n'));
        if (!q && S.card && !S.imported) pane.appendChild(cardBanner());
        pane.appendChild(memoriesRow());
        if (span === 'years') pane.appendChild(yearsView(list));
        else if (span === 'months') pane.appendChild(monthsView(list));
        else pane.appendChild(days(list));
      } else if (S.src === 'people') {
        if (S.person < 0) {
          pane.appendChild(paneHead(T.side.rows[3], T.peopleView.lead));
          pane.appendChild(peopleView());
        } else {
          var who = el('span', 'ph-phead-av');
          who.appendChild(avatar(S.person, 'is-big'));
          var hd = paneHead(
            T.people[S.person][0],
            count(T.photos, list.length),
            backTo('back-list', T.peopleView.back, { person: -1, sel: [], focus: 'person-' + S.person })
          );
          hd.insertBefore(who, hd.lastChild);
          pane.appendChild(hd);
          pane.appendChild(days(list));
        }
      } else if (S.src === 'places') {
        if (S.place < 0) {
          pane.appendChild(
            paneHead(
              T.side.rows[4],
              count(
                T.photos,
                library.filter(function (p) {
                  return p.place >= 0;
                }).length
              )
            )
          );
          pane.appendChild(placesView());
        } else {
          pane.appendChild(
            paneHead(
              placeName(S.place),
              T.places[S.place][1] + ' · ' + count(T.photos, list.length),
              backTo('back-list', T.placesView.back, { place: -1, sel: [], focus: 'place-' + S.place })
            )
          );
          pane.appendChild(days(list));
        }
      } else if (S.src === 'deleted') {
        pane.appendChild(paneHead(T.side.rows[6], fill(T.deleted.note, { n: num(30) })));
        if (!list.length) pane.appendChild(emptyState(T.empty.deleted, 'trash'));
        else pane.appendChild(grid(list));
      } else {
        var title = sourceTitle();
        pane.appendChild(paneHead(title, count(T.photos, list.length)));
        if (!list.length) {
          var lines = S.src === 'favs' ? T.empty.favs : S.src === 'imports' ? T.empty.imports : T.empty.album;
          pane.appendChild(emptyState(lines, S.src === 'favs' ? 'heart' : S.src === 'imports' ? 'import' : 'album'));
        } else if (S.src === 'album') pane.appendChild(grid(list));
        else pane.appendChild(days(list));
      }
      return pane;
    }

    /* ---------- info ---------- */

    function infoBody(list2) {
      var box = el('div', 'ph-info');
      var I = T.info;
      var dl;
      if (!list2.length) {
        box.appendChild(el('p', 'ph-muted', T.empty.info));
        return box;
      }
      function row(name, value, extra) {
        var r = el('div', 'ph-irow');
        r.appendChild(el('dt', null, name));
        var d = el('dd');
        if (typeof value === 'string') d.textContent = value;
        else d.appendChild(value);
        if (extra) d.appendChild(extra);
        r.appendChild(d);
        dl.appendChild(r);
      }
      if (list2.length > 1) {
        var ps = list2
          .map(function (id) {
            return ALL[id];
          })
          .sort(newest);
        box.appendChild(el('h4', null, count(T.photos, ps.length)));
        dl = el('dl');
        row(I.fields[0], fill(I.many, { a: dateText(ps[ps.length - 1]), b: dateText(ps[0]) }));
        var places = [];
        ps.forEach(function (p) {
          if (p.place >= 0 && places.indexOf(p.place) < 0) places.push(p.place);
        });
        row(
          I.fields[5],
          places.length
            ? places
                .map(function (i) {
                  return T.places[i][0];
                })
                .join(rtl ? '، ' : ', ')
            : I.none
        );
        box.appendChild(dl);
        return box;
      }
      var p = ALL[list2[0]];
      var head = el('div', 'ph-info-h');
      head.appendChild(el('h4', null, T.kinds[p.k]));
      var fv = !!S.fav[p.id];
      head.appendChild(
        ib(
          'info-fav',
          'heart',
          T.tools.fav[fv ? 1 : 0],
          function () {
            toggleFav([p.id]);
          },
          { 'aria-pressed': String(fv) },
          fv
        )
      );
      box.appendChild(head);
      dl = el('dl');
      row(I.fields[0], dateText(p), el('span', 'ph-muted', timeText(p)));
      var cam = CAMS[p.cam];
      var ex = el('bdi', 'ph-exif', cam.slice(0, 4).join(' · '));
      ex.setAttribute('dir', 'ltr');
      row(I.fields[1], T.cameras[p.cam], ex);
      var R = RATIO[p.r];
      var long = cam[4];
      var short = Math.round(long / Math.max(R, 1 / R));
      var w = R >= 1 ? long : short;
      var h = R >= 1 ? short : long;
      var mb = Math.round(((w * h) / 1e6) * 0.28 * 10 + (p.id % 5)) / 10;
      var sz = el('bdi', null, fill(I.px, { w: num(w, { useGrouping: false }), h: num(h, { useGrouping: false }) }));
      row(I.fields[2], sz, el('span', 'ph-muted', fill(I.mb, { n: num(mb, { maximumFractionDigits: 1 }) })));
      if (p.people.length) {
        var chips = el('span', 'ph-chips');
        p.people.forEach(function (i) {
          var c = el('span', 'ph-chip');
          c.appendChild(avatar(i, 'is-small'));
          c.appendChild(el('span', null, T.people[i][0]));
          chips.appendChild(c);
        });
        row(I.fields[3], chips);
      } else row(I.fields[3], I.none);
      var inAlbums = S.albums
        .filter(function (a) {
          return (S.items[a.id] || []).indexOf(p.id) >= 0;
        })
        .map(albumName);
      row(I.fields[4], inAlbums.length ? inAlbums.join(rtl ? '، ' : ', ') : I.none);
      row(I.fields[5], p.place >= 0 ? T.places[p.place][0] + ' · ' + T.places[p.place][1] : T.placesView.none);
      box.appendChild(dl);
      if (p.place >= 0) box.appendChild(mapBox([{ place: p.place, n: 1 }], true));
      return box;
    }
    function infoFloat() {
      var f = el('aside', 'ph-float');
      f.setAttribute('aria-label', T.info.title);
      var h = el('div', 'ph-float-h');
      h.appendChild(el('h3', null, T.info.title));
      h.appendChild(
        ib('info-close', 'close', T.info.close, function () {
          ctx.set({ info: false, focus: 'tb-info' });
        })
      );
      f.appendChild(h);
      f.appendChild(infoBody(sel));
      return f;
    }

    /* ---------- the viewer and the editor ---------- */

    function frameFor(p, v, cls) {
      var fr = el('div', cls || 'ph-frame');
      fr.style.inlineSize = 'min(100cqw, ' + Math.round(v.A * 100 * 1000) / 1000 + 'cqh)';
      fr.style.blockSize = 'min(100cqh, ' + Math.round((100 / v.A) * 1000) / 1000 + 'cqw)';
      return fr;
    }
    var stageArt = null;
    var cropParts = null;
    function viewer() {
      var p = openP;
      var box = el('div', 'ph-viewer');
      if (editing) box.setAttribute('data-edit', String(S.edit.tab));
      var stage = keyed(el('div', 'ph-stage'), 'stage');
      stage.tabIndex = 0;
      stage.setAttribute('role', 'group');
      stage.setAttribute('aria-label', label(p));
      stage.setAttribute('data-id', String(p.id));
      var fit = el('div', 'ph-fit');
      var e = editing ? S.edit : S.edits[p.id];
      var fr;
      if (editing && S.edit.tab === 2) {
        fr = cropStage(p);
      } else {
        var v = viewOf(p, e || null, null);
        fr = frameFor(p, v);
        var pic = picture(p, v, filterOf(e));
        stageArt = pic.art;
        fr.appendChild(pic);
      }
      if (motion) {
        if (mem.flip && mem.flip.id === p.id) {
          var from = mem.flip.r;
          mem.flip = null;
          Promise.resolve().then(function () {
            if (!fr.isConnected || !fr.animate) return;
            var to = fr.getBoundingClientRect();
            if (!to.width || !to.height) return;
            fr.animate(
              [
                {
                  transform:
                    'translate(' +
                    (from.left + from.width / 2 - (to.left + to.width / 2)) +
                    'px, ' +
                    (from.top + from.height / 2 - (to.top + to.height / 2)) +
                    'px) scale(' +
                    from.width / to.width +
                    ', ' +
                    from.height / to.height +
                    ')',
                  opacity: 0.7
                },
                { transform: 'none', opacity: 1 }
              ],
              { duration: 340, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
            );
          });
        } else if (mem.open !== p.id && !editing)
          fr.classList.add(mem.open ? (mem.dir > 0 ? 'is-next' : 'is-prev') : 'is-zoom');
      }
      mem.open = p.id;
      fit.appendChild(fr);
      stage.appendChild(fit);
      if (!editing) {
        var i = ids.indexOf(p.id);
        var prev = btn(
          'ph-nav is-prev',
          'v-prev',
          null,
          function () {
            step(-1);
          },
          { 'aria-label': T.tools.prev, title: T.tools.prev }
        );
        prev.appendChild(chev(true));
        if (i <= 0) prev.disabled = true;
        var next = btn(
          'ph-nav is-next',
          'v-next',
          null,
          function () {
            step(1);
          },
          { 'aria-label': T.tools.next, title: T.tools.next }
        );
        next.appendChild(chev(false));
        if (i >= ids.length - 1) next.disabled = true;
        stage.appendChild(prev);
        stage.appendChild(next);
        stage.addEventListener('dblclick', function (ev) {
          if (ev.target.closest && ev.target.closest('button')) return;
          closePhoto();
        });
      }
      box.appendChild(stage);
      if (editing) box.appendChild(editTools(p));
      else if (infoIn) {
        var aside = el('aside', 'ph-aside');
        aside.setAttribute('aria-label', T.info.title);
        var h = el('div', 'ph-float-h');
        h.appendChild(el('h3', null, T.info.title));
        h.appendChild(
          ib('info-close', 'close', T.info.close, function () {
            ctx.set({ info: false, focus: 'tb-info' });
          })
        );
        aside.appendChild(h);
        aside.appendChild(infoBody([p.id]));
        box.appendChild(aside);
      }
      return box;
    }

    // The crop: the straightened photo, turned, with the frame over it.
    function cropStage(p) {
      var d = S.edit;
      var v = viewOf(p, d, null, { whole: true, flat: true });
      var A = d.rot % 180 ? 1 / v.A : v.A;
      var fr = el('div', 'ph-frame ph-cropbox');
      fr.setAttribute('data-rot', String(d.rot));
      fr.style.inlineSize = 'min(100cqw, ' + Math.round(A * 100 * 1000) / 1000 + 'cqh)';
      fr.style.blockSize = 'min(100cqh, ' + Math.round((100 / A) * 1000) / 1000 + 'cqw)';
      var turnBox = el('div', 'ph-crot');
      turnBox.setAttribute('dir', 'ltr');
      if (d.rot % 180) {
        turnBox.style.inlineSize = Math.round((100 / A) * 1000) / 1000 + '%';
        turnBox.style.blockSize = Math.round(100 * A * 1000) / 1000 + '%';
      }
      turnBox.style.transform = 'translate(-50%, -50%) rotate(' + d.rot + 'deg)';
      var pic = picture(p, v, filterOf(d));
      stageArt = pic.art;
      turnBox.appendChild(pic);
      var frame = keyed(el('div', 'ph-crop'), 'crop-move');
      frame.tabIndex = 0;
      frame.setAttribute('role', 'group');
      frame.setAttribute('aria-label', T.edit.frame);
      placeCrop(frame, d.crop);
      frame.addEventListener('pointerdown', function (ev) {
        if (ev.target !== frame) return;
        dragCrop(4, ev, frame, turnBox);
      });
      frame.addEventListener('keydown', function (ev) {
        cropKey(4, ev);
      });
      T.edit.handles.forEach(function (name, i) {
        var hd = btn('ph-handle', 'crop-h' + i, null, null, {
          'aria-label': name,
          'data-corner': ['nw', 'ne', 'sw', 'se'][i]
        });
        hd.addEventListener('pointerdown', function (ev) {
          dragCrop(i, ev, frame, turnBox);
        });
        hd.addEventListener('keydown', function (ev) {
          cropKey(i, ev);
        });
        frame.appendChild(hd);
      });
      turnBox.appendChild(frame);
      fr.appendChild(turnBox);
      cropParts = { frame: frame, box: turnBox };
      return fr;
    }
    function placeCrop(frame, c) {
      frame.style.insetInlineStart = pc(c[0]);
      frame.style.insetBlockStart = pc(c[1]);
      frame.style.inlineSize = pc(c[2]);
      frame.style.blockSize = pc(c[3]);
    }
    function lockOf(p, d) {
      var a = CROPS[d.ratio];
      if (!a) return 0;
      if (a === -1) a = RATIO[p.r];
      if (d.rot % 180) a = 1 / a;
      return a / RATIO[p.r];
    }
    function cropMove(c0, kind, fx, fy, lock) {
      var x = c0[0];
      var y = c0[1];
      var w = c0[2];
      var h = c0[3];
      var MIN = 0.12;
      if (kind === 4) return [clamp(x + fx, 0, 1 - w), clamp(y + fy, 0, 1 - h), w, h];
      var west = kind === 0 || kind === 2;
      var north = kind === 0 || kind === 1;
      var x1 = x;
      var y1 = y;
      var x2 = x + w;
      var y2 = y + h;
      if (west) x1 = clamp(x1 + fx, 0, x2 - MIN);
      else x2 = clamp(x2 + fx, x1 + MIN, 1);
      if (north) y1 = clamp(y1 + fy, 0, y2 - MIN);
      else y2 = clamp(y2 + fy, y1 + MIN, 1);
      w = x2 - x1;
      h = y2 - y1;
      if (lock) {
        var nh = w / lock;
        var room = north ? y + c0[3] : 1 - y;
        if (nh > room) {
          nh = room;
          w = nh * lock;
        }
        h = nh;
        if (west) x1 = x + c0[2] - w;
        if (north) y1 = y + c0[3] - h;
      }
      return [x1, y1, w, h];
    }
    function local(dx, dy, rot) {
      var r = (rot * Math.PI) / 180;
      return [dx * Math.cos(r) + dy * Math.sin(r), -dx * Math.sin(r) + dy * Math.cos(r)];
    }
    function dragCrop(kind, ev, frame, box) {
      ev.preventDefault();
      ev.stopPropagation();
      var t = ev.currentTarget;
      if (t.setPointerCapture)
        try {
          t.setPointerCapture(ev.pointerId);
        } catch (err) {
          /* a synthetic pointer */
        }
      var W = box.offsetWidth;
      var Hh = box.offsetHeight;
      var c0 = S.edit.crop.slice();
      var sx = ev.clientX;
      var sy = ev.clientY;
      var lock = lockOf(openP, S.edit);
      var rot = S.edit.rot;
      function move(e2) {
        var l = local(e2.clientX - sx, e2.clientY - sy, rot);
        var c = cropMove(c0, kind, l[0] / W, l[1] / Hh, lock);
        ctx.keep(function (s) {
          s.edit.crop = c;
        });
        placeCrop(frame, c);
      }
      function end() {
        t.removeEventListener('pointermove', move);
        t.removeEventListener('pointerup', end);
        t.removeEventListener('pointercancel', end);
        ctx.set({ focus: t.getAttribute('data-k') || '' });
      }
      t.addEventListener('pointermove', move);
      t.addEventListener('pointerup', end);
      t.addEventListener('pointercancel', end);
    }
    function cropKey(kind, ev) {
      var dx = { ArrowLeft: -1, ArrowRight: 1 }[ev.key] || 0;
      var dy = { ArrowUp: -1, ArrowDown: 1 }[ev.key] || 0;
      if (!dx && !dy) return;
      ev.preventDefault();
      ev.stopPropagation();
      var l = local(dx * 0.02, dy * 0.02, S.edit.rot);
      var c = cropMove(S.edit.crop, kind, l[0], l[1], lockOf(openP, S.edit));
      ctx.set(function (s) {
        s.edit.crop = c;
      });
    }
    function slider(k, name, min, max, value, onLive, unit) {
      var f = el('div', 'ph-slider');
      var top = el('div', 'ph-slider-h');
      var lab = el('label', null, name);
      lab.setAttribute('for', 'ph-' + k);
      top.appendChild(lab);
      var out = el('output', null, unit ? fill(unit, { n: num(value) }) : num(value));
      top.appendChild(out);
      f.appendChild(top);
      var r = keyed(el('input', 'ph-range'), k);
      r.id = 'ph-' + k;
      r.type = 'range';
      r.min = String(min);
      r.max = String(max);
      r.step = '1';
      r.value = String(value);
      r.addEventListener('input', function () {
        var v = Number(r.value);
        out.textContent = unit ? fill(unit, { n: num(v) }) : num(v);
        onLive(v);
      });
      r.addEventListener('change', function () {
        ctx.set({ focus: k });
      });
      f.appendChild(r);
      return f;
    }
    function editTools(p) {
      var d = S.edit;
      var E = T.edit;
      var box = el('aside', 'ph-aside ph-etools');
      box.id = 'ph-tools';
      box.setAttribute('role', 'tabpanel');
      box.setAttribute('aria-label', E.tabs[d.tab]);
      box.appendChild(editTabs('n'));
      if (d.tab === 0) {
        var auto = btn('ph-tbtn ph-auto', 'adj-auto', null, function () {
          ctx.set(function (s) {
            s.edit.light = 18;
            s.edit.color = 14;
          });
        });
        auto.appendChild(glyph('wand'));
        auto.appendChild(el('span', null, E.auto));
        box.appendChild(auto);
        [
          ['light', -100, 100],
          ['color', -100, 100],
          ['bw', 0, 100]
        ].forEach(function (a, i) {
          box.appendChild(
            slider('adj-' + i, E.adjust[i], a[1], a[2], d[a[0]], function (v) {
              ctx.keep(function (s) {
                s.edit[a[0]] = v;
              });
              if (stageArt) stageArt.style.filter = filterOf(S.edit);
            })
          );
        });
        box.appendChild(
          btn(
            'ph-tbtn',
            'adj-reset',
            E.reset,
            function () {
              ctx.set(function (s) {
                s.edit.light = 0;
                s.edit.color = 0;
                s.edit.bw = 0;
              });
            },
            d.light || d.color || d.bw ? null : { disabled: '' }
          )
        );
      } else if (d.tab === 1) {
        var strip = el('div', 'ph-filters');
        E.filters.forEach(function (name, i) {
          var b = btn(
            'ph-filter',
            'flt-' + i,
            null,
            function () {
              ctx.set(function (s) {
                s.edit.filter = i;
              });
            },
            { 'aria-pressed': String(d.filter === i) }
          );
          var tile = el('span', 'ph-cover');
          var pe = copyEdit(d);
          pe.filter = i;
          tile.appendChild(picture(p, viewOf(p, pe, 1), filterOf(pe)));
          b.appendChild(tile);
          b.appendChild(el('span', null, name));
          strip.appendChild(b);
        });
        box.appendChild(strip);
      } else {
        box.appendChild(el('h4', null, E.ratio));
        var ratios = el('div', 'ph-ratios');
        CROPS.forEach(function (c, i) {
          var name = i < 3 ? E.ratios[i] : num(CROP_NAMES[i][0]) + ':' + num(CROP_NAMES[i][1]);
          var b = btn(
            'ph-chipbtn',
            'ratio-' + i,
            null,
            function () {
              ctx.set(function (s) {
                var dd = s.edit;
                dd.ratio = i;
                var lock = lockOf(p, dd);
                if (lock) {
                  var w = 1;
                  var h = 1 / lock;
                  if (h > 1) {
                    h = 1;
                    w = lock;
                  }
                  dd.crop = [(1 - w) / 2, (1 - h) / 2, w, h];
                }
              });
            },
            { 'aria-pressed': String(d.ratio === i) }
          );
          if (i >= 3) {
            var bd = el('bdi', null, name);
            bd.setAttribute('dir', 'ltr');
            b.appendChild(bd);
          } else b.textContent = name;
          ratios.appendChild(b);
        });
        box.appendChild(ratios);
        var rot = btn('ph-tbtn ph-auto', 'crop-rotate', null, function () {
          ctx.set(function (s) {
            s.edit.rot = (s.edit.rot + 270) % 360;
          });
        });
        rot.appendChild(glyph('rotate'));
        rot.appendChild(el('span', null, E.rotate));
        box.appendChild(rot);
        box.appendChild(
          slider(
            'straighten',
            E.straighten,
            -20,
            20,
            d.straight,
            function (v) {
              ctx.keep(function (s) {
                s.edit.straight = v;
              });
              if (cropParts && cropParts.box.isConnected) {
                var pic = cropParts.box.querySelector('.ph-pic');
                var nv = viewOf(p, S.edit, null, { whole: true, flat: true });
                var np = picture(p, nv, filterOf(S.edit));
                pic.parentNode.replaceChild(np, pic);
                stageArt = np.art;
              }
            },
            E.deg
          )
        );
        box.appendChild(
          btn('ph-tbtn', 'crop-reset', E.resetCrop, function () {
            ctx.set(function (s) {
              s.edit.crop = [0, 0, 1, 1];
              s.edit.rot = 0;
              s.edit.straight = 0;
              s.edit.ratio = 0;
            });
          })
        );
      }
      return box;
    }

    /* ---------- overlays ---------- */

    function popover() {
      var box = el('div', 'ph-pop');
      box.setAttribute('role', 'menu');
      var items = [];
      if (S.pop === 'add') {
        box.setAttribute('aria-label', T.addTo.title);
        box.appendChild(el('p', 'ph-pop-h', T.addTo.title));
        S.albums.forEach(function (a) {
          items.push([
            'album',
            albumName(a),
            function () {
              addTo(a.id, targets());
            }
          ]);
        });
        if (S.naming && S.naming.at === 'pop') items.push(null);
        else
          items.push([
            'plus',
            T.addTo.make,
            function () {
              startNaming('pop');
            }
          ]);
      } else {
        box.setAttribute('aria-label', T.share.title);
        box.appendChild(el('p', 'ph-pop-h', T.share.title));
        T.share.items.forEach(function (name, i) {
          items.push([
            ['messages', 'mail', 'notes', 'link'][i],
            name,
            function () {
              share(i);
            }
          ]);
        });
      }
      var n = 0;
      items.forEach(function (it) {
        if (!it) {
          box.appendChild(nameField());
          return;
        }
        var b = btn('ph-pop-item', 'pop-' + n++, null, it[2], { role: 'menuitem' });
        var g = GLYPHS[it[0]] ? glyph(it[0]) : H.devices && H.devices.glyph ? H.devices.glyph(it[0]) : glyph('share');
        b.appendChild(g);
        b.appendChild(el('span', null, it[1]));
        box.appendChild(b);
      });
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var all = Array.prototype.slice.call(box.querySelectorAll('.ph-pop-item'));
        var i = all.indexOf(e.target);
        if (i < 0) return;
        e.preventDefault();
        var nx = all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length];
        if (nx) nx.focus();
      });
      return box;
    }
    function catcher() {
      var c = el('div', 'ph-catch');
      c.addEventListener('pointerdown', function () {
        ctx.set({ pop: '', naming: S.naming && S.naming.at === 'pop' ? null : S.naming });
      });
      return c;
    }
    function toastNode() {
      var t = S.toast;
      var box = el('div', 'ph-toast');
      box.setAttribute('role', 'status');
      var text;
      var TT = T.toasts;
      var album = albumById(t.a);
      if (t.k === 'exporting') {
        box.appendChild(el('span', 'ph-spin'));
        text = TT.exporting;
      } else {
        box.appendChild(glyph('check'));
        if (t.k === 'already') text = fill(TT.already, { a: albumName(album) });
        else if (t.k === 'made') text = fill(TT.made, { a: albumName(album) });
        else if (t.k === 'shared') text = fill(TT.shared, { a: T.share.items[Number(t.a)] });
        else if (t.k === 'added' || t.k === 'removed') text = count(TT[t.k], t.n, { a: albumName(album) });
        else if (Array.isArray(TT[t.k])) text = count(TT[t.k], t.n);
        else text = TT[t.k];
      }
      box.appendChild(el('span', null, text));
      if (S.undo && ['trashed', 'recovered', 'added', 'removed', 'reverted'].indexOf(t.k) >= 0)
        box.appendChild(btn('ph-toast-undo', 'toast-undo', TT.undo, undo));
      return box;
    }
    function sheet(win) {
      var veil = el('div', 'ph-veil');
      var box = el('div', 'ph-sheet');
      box.setAttribute('role', S.sheet === 'confirm' ? 'alertdialog' : 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'ph-sheet-title');
      var h;
      if (S.sheet === 'help') {
        h = el('h2', null, T.help.title);
        h.id = 'ph-sheet-title';
        box.appendChild(h);
        box.appendChild(el('p', 'ph-muted', T.help.lead));
        var dl = el('dl', 'ph-keys');
        T.help.items.forEach(function (it, i) {
          var r = el('div');
          var dt = el('dt');
          var kb = el('kbd', null, DK.keyText(KEYS[i]));
          kb.setAttribute('dir', 'ltr');
          dt.appendChild(kb);
          r.appendChild(dt);
          r.appendChild(el('dd', null, it));
          dl.appendChild(r);
        });
        box.appendChild(dl);
        var ok = keyed(ctx.button(T.help.ok), 'help-ok');
        ok.addEventListener('click', function () {
          ctx.set({ sheet: '' });
        });
        var acts = el('div', 'ph-acts');
        acts.appendChild(ok);
        box.appendChild(acts);
      } else if (S.sheet === 'confirm') {
        h = el('h2', null, count(T.confirm.title, S.erase.length));
        h.id = 'ph-sheet-title';
        box.appendChild(h);
        box.appendChild(el('p', 'ph-muted', T.confirm.text));
        var acts2 = el('div', 'ph-acts');
        acts2.appendChild(
          btn('ph-tbtn', 'confirm-no', T.confirm.no, function () {
            ctx.set({ sheet: '', erase: [], focus: '' });
          })
        );
        var yes = keyed(ctx.button(T.confirm.yes), 'confirm-yes');
        yes.classList.add('ph-danger-btn');
        yes.addEventListener('click', erase);
        acts2.appendChild(yes);
        box.appendChild(acts2);
      } else {
        var busy = S.importing;
        h = el('h2', null, T.importer.title);
        h.id = 'ph-sheet-title';
        box.appendChild(h);
        box.appendChild(
          el(
            'p',
            'ph-muted',
            busy
              ? fill(T.importer.busy, { a: num(busy.n), b: num(NEW.length) })
              : T.importer.lead + ' ' + count(T.photos, NEW.length) + '.'
          )
        );
        var thumbs = el('div', 'ph-card-grid');
        NEW.forEach(function (p, i) {
          var c = el('span', 'ph-card-cell');
          if (busy && i < busy.n) c.setAttribute('data-done', 'true');
          c.appendChild(cover(p, 1, null));
          var tk = el('span', 'ph-tick');
          tk.appendChild(glyph('check'));
          c.appendChild(tk);
          thumbs.appendChild(c);
        });
        box.appendChild(thumbs);
        var bar = el('div', 'ph-progress');
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-valuemin', '0');
        bar.setAttribute('aria-valuemax', String(NEW.length));
        bar.setAttribute('aria-valuenow', String(busy ? busy.n : 0));
        bar.setAttribute('aria-label', T.importer.title);
        var fillBar = el('span');
        fillBar.style.inlineSize = pc((busy ? busy.n : 0) / NEW.length);
        bar.appendChild(fillBar);
        if (busy) box.appendChild(bar);
        var acts3 = el('div', 'ph-acts');
        acts3.appendChild(
          btn(
            'ph-tbtn',
            'imp-cancel',
            T.importer.cancel,
            function () {
              ctx.set({ sheet: '' });
            },
            busy ? { disabled: '' } : null
          )
        );
        var go2 = keyed(ctx.button(T.importer.go), 'imp-go');
        if (busy) go2.disabled = true;
        go2.addEventListener('click', runImport);
        acts3.appendChild(go2);
        box.appendChild(acts3);
      }
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeTop();
        }
      });
      trap(box);
      veil.appendChild(box);
      win.appendChild(veil);
    }
    function slideshow(win) {
      var sh = S.show;
      var list2 = sh.ids.filter(function (id) {
        return ALL[id] && alive(id);
      });
      if (!list2.length) {
        S.show = null;
        return;
      }
      var i = sh.i % list2.length;
      var p = ALL[list2[i]];
      var box = el('div', 'ph-show');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', sh.m >= 0 ? T.memories.names[sh.m] : T.show.title);
      box.setAttribute('data-paused', String(!!sh.paused));
      var fit = el('div', 'ph-fit');
      var changed = mem.slide !== list2[i];
      if (changed && mem.slide > 0 && ALL[mem.slide] && motion) {
        var pv = ALL[mem.slide];
        var vv = viewOf(pv, S.edits[pv.id], null);
        var old = frameFor(pv, vv, 'ph-slide is-old');
        old.appendChild(picture(pv, vv, filterOf(S.edits[pv.id])));
        fit.appendChild(old);
      }
      var v = viewOf(p, S.edits[p.id], null);
      var cur = frameFor(p, v, 'ph-slide');
      if (changed && motion) cur.classList.add('is-in');
      if (motion && !sh.paused) cur.classList.add('is-drift');
      cur.appendChild(picture(p, v, filterOf(S.edits[p.id])));
      fit.appendChild(cur);
      mem.slide = list2[i];
      box.appendChild(fit);
      var top = el('div', 'ph-show-top');
      top.appendChild(el('strong', null, sh.m >= 0 ? T.memories.names[sh.m] : T.show.title));
      top.appendChild(el('span', null, dayText(p) + ' · ' + placeName(p.place)));
      box.appendChild(top);
      var bar = el('div', 'ph-show-bar');
      var K = T.show.keys;
      var pr = btn(
        'ph-ib',
        'show-prev',
        null,
        function () {
          showStep(-1);
        },
        { 'aria-label': K[0], title: K[0] }
      );
      pr.appendChild(chev(true));
      bar.appendChild(pr);
      bar.appendChild(
        ib('show-pause', sh.paused ? 'play' : 'pause', sh.paused ? K[2] : K[1], showPause, {
          'aria-pressed': String(!!sh.paused)
        })
      );
      var nx = btn(
        'ph-ib',
        'show-next',
        null,
        function () {
          showStep(1);
        },
        { 'aria-label': K[3], title: K[3] }
      );
      nx.appendChild(chev(false));
      bar.appendChild(nx);
      var cnt = el('span', 'ph-show-n', fill(T.show.count, { a: num(i + 1), b: num(list2.length) }));
      cnt.setAttribute('aria-live', 'polite');
      bar.appendChild(cnt);
      bar.appendChild(ib('show-end', 'close', K[4], endShow));
      box.appendChild(bar);
      var prog = el('span', 'ph-show-prog');
      if (motion && !sh.paused) prog.classList.add('is-run');
      box.appendChild(prog);
      trap(box);
      win.appendChild(box);
    }

    /* ---------- the window ---------- */

    var body = el('div', 'ph-main');
    if (openP) {
      body.appendChild(viewer());
      mem.pane = '';
    } else {
      var pane = gridPane();
      body.appendChild(pane);
      if (infoIn && gridShown) body.appendChild(infoFloat());
      // Back from the photo (or another view): the grid where it was. While it stays on screen, the engine keeps it.
      var paneKey = pane.getAttribute('data-scroll');
      var want = mem.pane !== paneKey ? mem.scroll[paneKey] : null;
      mem.pane = paneKey;
      var jump = mem.jump;
      mem.jump = null;
      var back = mem.back;
      mem.back = null;
      if (ctx.live)
        Promise.resolve().then(function () {
          if (!pane.isConnected) return;
          if (jump) {
            var target = pane.querySelector(jump);
            if (target)
              pane.scrollTop =
                target.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 4;
          } else if (want != null && Math.abs(pane.scrollTop - want) > 1) pane.scrollTop = want;
          if (back) {
            var c = pane.querySelector('.ph-cell[data-id="' + back.id + '"]');
            if (!c) return;
            var pr = pane.getBoundingClientRect();
            var cr = c.getBoundingClientRect();
            if (cr.top < pr.top + 40 || cr.bottom > pr.bottom) pane.scrollTop += cr.top - pr.top - pr.height / 3;
            cr = c.getBoundingClientRect();
            if (!back.r || !motion || !c.animate || !cr.width) return;
            var from = back.r;
            c.animate(
              [
                {
                  transform:
                    'translate(' +
                    (from.left + from.width / 2 - (cr.left + cr.width / 2)) +
                    'px, ' +
                    (from.top + from.height / 2 - (cr.top + cr.height / 2)) +
                    'px) scale(' +
                    from.width / cr.width +
                    ', ' +
                    from.height / cr.height +
                    ')',
                  zIndex: 5
                },
                { transform: 'none', zIndex: 5 }
              ],
              { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
            );
          }
        });
    }
    if (S.pop && (openP || sel.length)) {
      body.appendChild(catcher());
      body.appendChild(popover());
    } else if (S.pop) S.pop = '';
    if (!openP && gridShown && sel.length) body.appendChild(actBar());
    if (S.toast) body.appendChild(toastNode());
    mem.fresh = null;

    var side = S.sidebar && !editing ? sidebar() : null;
    var bar = DK.labels(toolbar(), '.ph-tb > .ph-ib, .ph-tools-row > .ph-ib');
    // The status bar (Windows and the neutral look, when the shell shows one; the Mac's Photos has none): how many
    // photos the view holds, how many are chosen, the thumbnails' size.
    var foot = null;
    if (!onMac && !openP && !editing) {
      var shownN = S.src === 'library' && !q ? library.length : list.length;
      foot = DK.statusbar([
        count(T.photos, shownN),
        sel.length ? count(T.picked, sel.length) : '',
        gridShown ? num((S.size + 1) / SIZES.length, { style: 'percent' }) : ''
      ]);
    }
    var win = DK.window({ title: T.win, glyph: 'photos', bar: bar, sidebar: side, body: body, statusbar: foot });
    win.classList.add('ph-win');
    var ws = S.dvWin || 'open';
    if (motion && (!mem.seen || (mem.ws !== ws && mem.ws !== 'open' && mem.ws !== 'full')))
      win.classList.add('is-first');
    mem.seen = true;
    mem.ws = ws;
    if (S.sheet) sheet(win);
    if (S.show) slideshow(win);

    var desk = DK.frame({
      app: T.app,
      glyph: 'photos',
      version: '1.0',
      menus: menus,
      help: 5,
      // No settings window: Windows' File menu leaves «Settings…» out (the Mac's app menu keeps it dimmed).
      settings: false,
      // The second window: the info of the photo in the viewer (or of the chosen ones); it follows the viewer.
      windows: [
        {
          id: 'info',
          title: T.info.title,
          glyph: 'photos',
          body: function () {
            var box = el('div', 'ph-infowin');
            box.appendChild(infoBody(openP ? [openP.id] : sel));
            return box;
          }
        }
      ],
      window: win,
      dock: [
        'files',
        'browser',
        'mail',
        'messages',
        { glyph: 'photos', open: true },
        'music',
        'calendar',
        'notes',
        'settings',
        'trash'
      ]
    });
    desk.classList.add('ph-app');
    desk.addEventListener('keydown', onKey);
    mem.root = desk;
    focusLater();
    return desk;
  }

  /* ---------------------------------------------------------------- styles */

  var CSS = [
    // The kit replays its opening on every drawing: only the first one opens.
    '.ph-win.dv-window { animation: none; }',
    '.ph-win.is-first { animation: ph-open 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes ph-open { from { transform: scale(0.96); opacity: 0; } }',
    '.ph-g { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 16px; block-size: 16px; }',
    '.ph-g svg { inline-size: 100%; block-size: 100%; }',
    '.ph-chev { display: inline-flex; flex: none; }',
    '.ph-chev.is-back { transform: rotate(180deg); }',
    '.ph-chev .hw-icon, .ph-ib .hw-icon { inline-size: 16px; block-size: 16px; padding: 0; background: none; border: 0; border-radius: 0; }',
    // The main area holds its own panes, each scrolling inside itself.
    '.ph-main.dv-win-main { position: relative; display: flex; flex-direction: column; overflow: hidden; background: var(--color-background); }',
    '.ph-pane { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; padding-block-end: 28px; }',
    // The toolbar in the title bar
    '.ph-tb { flex-wrap: wrap; row-gap: 6px; padding-block: 7px; }',
    '.ph-gap { flex: 1 1 0; min-inline-size: 0; }',
    '.ph-title { display: grid; min-inline-size: 0; line-height: 1.25; }',
    '.ph-title strong { font-size: 14px; font-family: var(--font-heading); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ph-sub { font-size: 11px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ph-tools-row { display: flex; align-items: center; gap: 2px; flex-wrap: wrap; }',
    '.ph-ib { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 28px; padding: 0; border: 0; border-radius: var(--radius-md); background: none; color: var(--color-on-surface); cursor: default; transition: background-color 0.15s, color 0.15s, transform 0.15s; }',
    '.ph-ib:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.ph-ib:active:not(:disabled) { transform: scale(0.94); }',
    '.ph-ib:disabled { opacity: 0.35; }',
    '.ph-ib[aria-pressed="true"], .ph-ib[aria-expanded="true"] { background: color-mix(in srgb, var(--color-primary) 16%, transparent); color: var(--color-primary); }',
    '.ph-ib[data-k="tb-fav"][aria-pressed="true"], .ph-ib[data-k="info-fav"][aria-pressed="true"] { background: none; color: var(--color-danger); }',
    '.ph-ib .ph-g { inline-size: 18px; block-size: 18px; }',
    '.ph-tbtn { display: inline-flex; align-items: center; gap: 6px; flex: none; min-block-size: 28px; padding: 3px 11px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); font-weight: 500; cursor: default; white-space: nowrap; transition: background-color 0.15s, transform 0.15s; }',
    '.ph-tbtn:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.ph-tbtn:active:not(:disabled) { transform: scale(0.97); }',
    '.ph-tbtn:disabled { opacity: 0.45; }',
    '.ph-tbtn[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); border-color: var(--color-primary); color: var(--color-primary); }',
    '.ph-pri { border-color: transparent; background: var(--color-primary); color: var(--color-on-primary); }',
    '.ph-pri:hover:not(:disabled) { background: color-mix(in srgb, var(--color-primary) 86%, var(--color-on-surface)); }',
    '.ph-danger { color: var(--color-danger); }',
    '.ph-tbtn .ph-g { inline-size: 15px; block-size: 15px; }',
    '.ph-seg { display: inline-flex; flex: none; padding: 2px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ph-seg > button { display: inline-flex; align-items: center; gap: 5px; min-block-size: 24px; padding: 2px 12px; border: 0; border-radius: calc(var(--radius-md) - 2px); background: none; font-size: 12px; font-weight: 500; white-space: nowrap; cursor: default; transition: background-color 0.18s, box-shadow 0.18s; }',
    '.ph-seg > button[aria-pressed="true"], .ph-seg > button[aria-selected="true"] { background: var(--color-background); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .ph-seg > button[aria-pressed="true"], .scene[data-mode="dark"] .ph-seg > button[aria-selected="true"] { background: color-mix(in srgb, var(--color-on-surface) 20%, var(--color-background)); }',
    '.ph-seg .ph-g { inline-size: 14px; block-size: 14px; }',
    '.ph-zoom { display: inline-flex; align-items: center; gap: 2px; flex: none; }',
    '.ph-range { inline-size: 92px; accent-color: var(--color-primary); }',
    '.ph-src { display: none; max-inline-size: 11rem; min-block-size: 28px; padding: 2px 6px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: var(--radius-md); background: var(--color-background); font-weight: 600; }',
    '.ph-narrow, .ph-nseg, .ph-ntabs, .ph-actbar { display: none; }',
    '.ph-actbar { position: relative; z-index: 4; flex: none; align-items: center; gap: 2px; padding: 6px 8px; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: color-mix(in srgb, var(--color-surface) 92%, transparent); animation: ph-rise 0.22s ease-out; }',
    '.ph-actbar-n { flex: 1; min-inline-size: 0; padding-inline: 4px; font-weight: 600; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ph-search { display: flex; align-items: center; gap: 6px; flex: 0 1 170px; min-inline-size: 110px; block-size: 28px; padding-inline: 8px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-muted-text); }',
    '.ph-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); background: var(--color-background); }',
    '.ph-search input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 12.5px; color: var(--color-on-surface); }',
    '.ph-search .ph-g { inline-size: 14px; block-size: 14px; }',
    // The sidebar
    '.ph-side { display: grid; align-content: start; gap: 1px; padding: 6px 8px 18px; }',
    '.ph-side-h { display: flex; align-items: center; justify-content: space-between; margin: 12px 6px 3px; }',
    '.ph-side-h h2 { margin: 0; font-size: 11px; font-weight: 600; color: var(--color-muted-text); }',
    '.ph-side-h .ph-ib { inline-size: 22px; block-size: 22px; }',
    '.ph-side-h .ph-ib .ph-g { inline-size: 14px; block-size: 14px; }',
    '.ph-row { display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 28px; padding: 3px 8px; border: 0; border-radius: var(--radius-md); background: none; color: var(--color-on-surface); text-align: start; cursor: default; transition: background-color 0.15s; }',
    '.ph-row .ph-g { color: var(--color-primary); }',
    '.ph-row:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.ph-row[aria-current="page"] { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); font-weight: 600; }',
    '.ph-row.is-drop { background: color-mix(in srgb, var(--color-primary) 20%, transparent); box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.ph-row-name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ph-row-n { flex: none; font-size: 11px; color: var(--color-muted-text); font-family: var(--font-numerals); }',
    '.dk-win[data-density="compact"] .ph-row { min-block-size: 24px; padding-block: 1px; }',
    '.dk-win[data-density="compact"] .ph-side-h { margin-block: 8px 2px; }',
    '.dk-win[data-density="compact"] .ph-tb { padding-block: 4px; }',
    '.dk-win[data-density="compact"] .ph-sec-h, .dk-win[data-density="compact"] .ph-phead { padding-block: 10px 6px; }',
    '.dk-win[data-density="compact"] .ph-day-h { padding-block: 8px 4px; }',
    '.ph-naming { display: flex; align-items: center; gap: 6px; padding: 2px 4px 2px 8px; }',
    '.ph-naming .ph-g { color: var(--color-primary); }',
    '.ph-name { flex: 1; min-inline-size: 0; block-size: 26px; padding: 2px 6px; border: 0; border-radius: var(--radius-sm); background: var(--color-background); box-shadow: 0 0 0 2px var(--color-focus-ring); outline: none; }',
    '.ph-naming .ph-ib { inline-size: 24px; block-size: 24px; }',
    // Headings inside the panes
    '.ph-sec-h, .ph-phead { display: flex; align-items: center; gap: 12px; padding: 16px 14px 8px; }',
    '.ph-sec-h h2, .ph-phead h2 { margin: 0; font-family: var(--font-heading); font-size: 20px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }',
    '.ph-phead p { margin: 2px 0 0; color: var(--color-muted-text); font-size: 12px; overflow-wrap: anywhere; }',
    '.ph-phead > div { min-inline-size: 0; }',
    '.ph-backto { gap: 2px; padding-inline: 6px 10px; }',
    '.ph-phead-av { flex: none; }',
    // Memories, years, months
    '.ph-mem-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 0 14px 6px; }',
    '.ph-mem, .ph-year, .ph-month, .ph-place { position: relative; display: block; overflow: hidden; padding: 0; border: 0; border-radius: var(--radius-lg); background: var(--color-surface); text-align: start; cursor: default; box-shadow: var(--shadow-sm); transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.3, 1), box-shadow 0.25s; }',
    '.ph-mem:hover, .ph-year:hover, .ph-month:hover, .ph-place:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }',
    '.ph-mem { aspect-ratio: 1.6; }',
    '.ph-year { aspect-ratio: 16 / 9; }',
    '.ph-month { aspect-ratio: 4 / 3; }',
    '.ph-cover { position: absolute; inset: 0; display: block; overflow: hidden; }',
    '.ph-cap { position: absolute; inset-inline: 0; inset-block-end: 0; display: grid; padding: 26px 12px 10px; color: var(--color-neutral-50); background: linear-gradient(to top, color-mix(in srgb, var(--color-neutral-950) 70%, transparent), transparent); text-shadow: 0 1px 2px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }',
    '.ph-cap strong { font-family: var(--font-heading); font-size: 15px; line-height: 1.25; overflow-wrap: anywhere; }',
    '.ph-cap span { font-size: 11.5px; opacity: 0.92; overflow-wrap: anywhere; }',
    '.ph-year .ph-cap strong { font-size: 30px; font-family: var(--font-numerals); letter-spacing: -0.01em; }',
    '.ph-mem-play { position: absolute; inset-block-start: 8px; inset-inline-end: 8px; display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: 50%; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-950) 40%, transparent); opacity: 0; transform: scale(0.85); transition: opacity 0.2s, transform 0.2s; }',
    '.ph-mem:hover .ph-mem-play, .ph-mem:focus-visible .ph-mem-play { opacity: 1; transform: none; }',
    '.ph-mem-play .ph-g { inline-size: 13px; block-size: 13px; }',
    '.ph-years { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 14px; padding: 8px 14px; }',
    '.ph-months { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr)); gap: 12px; padding: 8px 14px; }',
    // Days and the grid
    '.ph-day-h { position: sticky; inset-block-start: 0; z-index: 3; display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; padding: 12px 14px 6px; background: color-mix(in srgb, var(--color-background) 86%, transparent); -webkit-backdrop-filter: blur(14px) saturate(1.5); backdrop-filter: blur(14px) saturate(1.5); }',
    '.ph-day-h > div { min-inline-size: 0; }',
    '.ph-day-h h3 { margin: 0; font-family: var(--font-heading); font-size: 15px; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; }',
    '.ph-day-h p { margin: 0; font-size: 11.5px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ph-link { flex: none; padding: 2px 6px; border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-accent-text); font-size: 12px; font-weight: 600; cursor: default; }',
    '.ph-link:hover { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.ph-grid { display: grid; gap: 2px; padding-inline: 2px; }',
    '.ph-cell { position: relative; min-inline-size: 0; aspect-ratio: 1; overflow: hidden; background: var(--color-surface); }',
    '.ph-thumb { position: absolute; inset: 0; display: block; padding: 0; border: 0; background: none; cursor: default; }',
    '.ph-thumb::after { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--color-neutral-50) 10%, transparent); opacity: 0; transition: opacity 0.15s; pointer-events: none; }',
    '.ph-thumb:hover::after { opacity: 1; }',
    '.ph-thumb:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: -3px; z-index: 2; }',
    '.ph-cell[data-sel="true"] .ph-thumb::before { content: ""; position: absolute; z-index: 1; inset: 0; box-shadow: inset 0 0 0 3px var(--color-primary), inset 0 0 0 5px color-mix(in srgb, var(--color-background) 70%, transparent); pointer-events: none; }',
    '.ph-tick { position: absolute; z-index: 2; inset-block-end: 6px; inset-inline-end: 6px; display: grid; place-items: center; inline-size: 20px; block-size: 20px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); box-shadow: 0 0 0 2px var(--color-background); animation: ph-pop 0.2s ease-out; pointer-events: none; }',
    '.ph-tick .ph-g { inline-size: 13px; block-size: 13px; }',
    '.ph-heart { position: absolute; z-index: 2; inset-block-end: 4px; inset-inline-start: 4px; display: grid; place-items: center; inline-size: 26px; block-size: 26px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-neutral-950) 35%, transparent); color: var(--color-neutral-50); opacity: 0; transform: scale(0.85); cursor: default; transition: opacity 0.15s, transform 0.15s; }',
    '.ph-heart .ph-g { inline-size: 15px; block-size: 15px; }',
    '.ph-cell:hover .ph-heart, .ph-heart:focus-visible { opacity: 1; transform: none; }',
    '.ph-heart[aria-pressed="true"] { opacity: 1; transform: none; background: none; filter: drop-shadow(0 1px 2px color-mix(in srgb, var(--color-neutral-950) 60%, transparent)); }',
    '.ph-heart:active { transform: scale(0.85); }',
    '.ph-remain { position: absolute; inset-inline: 0; inset-block-end: 0; padding: 14px 6px 4px; font-size: 10.5px; text-align: center; color: var(--color-neutral-50); background: linear-gradient(to top, color-mix(in srgb, var(--color-neutral-950) 65%, transparent), transparent); pointer-events: none; }',
    '.ph-cell.is-new { animation: ph-pop 0.45s cubic-bezier(0.3, 0.8, 0.3, 1.2); }',
    '.ph-pane.is-enter .ph-cell, .ph-pane.is-enter .ph-mem, .ph-pane.is-enter .ph-year, .ph-pane.is-enter .ph-month, .ph-pane.is-enter .ph-person, .ph-pane.is-enter .ph-place { animation: ph-rise 0.38s cubic-bezier(0.2, 0.8, 0.3, 1) both; }',
    '.ph-pane.is-enter .ph-day:nth-child(2) .ph-cell { animation-delay: 0.04s; }',
    '.ph-pane.is-enter .ph-day:nth-child(n+3) .ph-cell { animation-delay: 0.08s; }',
    '@keyframes ph-rise { from { opacity: 0; transform: translateY(8px); } }',
    '@keyframes ph-pop { from { opacity: 0; transform: scale(0.7); } }',
    // The drawn photos
    '.ph-pic { position: absolute; inset: 0; overflow: hidden; }',
    '.ph-art { position: absolute; inset: 0; transition: filter 0.2s; }',
    '.ph-rot { position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: 100%; block-size: 100%; }',
    '.ph-l { position: absolute; inset: 0; }',
    // People and places
    '.ph-people { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; padding: 8px 14px; }',
    '.ph-person { display: grid; justify-items: center; gap: 4px; padding: 14px 8px; border: 0; border-radius: var(--radius-lg); background: none; cursor: default; transition: background-color 0.15s, transform 0.2s; }',
    '.ph-person:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); transform: translateY(-2px); }',
    '.ph-person strong { font-size: 13px; }',
    '.ph-person > span:last-child { font-size: 11.5px; color: var(--color-muted-text); }',
    '.ph-avatar { display: grid; place-items: center; flex: none; inline-size: 84px; block-size: 84px; border-radius: 50%; font-family: var(--font-heading); font-size: 32px; font-weight: 700; color: var(--color-on-primary); background: linear-gradient(150deg, color-mix(in srgb, var(--color-primary) 70%, var(--color-background)), var(--color-primary)); box-shadow: var(--shadow-sm); }',
    '.ph-avatar[data-tone="1"] { color: var(--color-on-secondary); background: linear-gradient(150deg, color-mix(in srgb, var(--color-secondary) 70%, var(--color-background)), var(--color-secondary)); }',
    '.ph-avatar[data-tone="2"] { color: var(--color-neutral-50); background: linear-gradient(150deg, color-mix(in srgb, var(--color-success) 70%, var(--color-background)), var(--color-success)); }',
    '.ph-avatar[data-tone="3"] { color: var(--color-neutral-50); background: linear-gradient(150deg, color-mix(in srgb, var(--color-warning) 70%, var(--color-background)), var(--color-warning)); }',
    '.ph-avatar.is-big { inline-size: 44px; block-size: 44px; font-size: 18px; }',
    '.ph-avatar.is-small { inline-size: 20px; block-size: 20px; font-size: 10px; box-shadow: none; }',
    '.ph-places { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 4px 14px; }',
    '.ph-map { position: relative; overflow: hidden; inline-size: 100%; max-inline-size: 640px; aspect-ratio: 1.22; border-radius: var(--radius-lg); background: repeating-linear-gradient(0deg, color-mix(in srgb, var(--color-info) 10%, transparent) 0 1px, transparent 1px 12.5%), repeating-linear-gradient(90deg, color-mix(in srgb, var(--color-info) 10%, transparent) 0 1px, transparent 1px 12.5%), color-mix(in srgb, var(--color-info) 22%, var(--color-background)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.ph-map.is-small { max-inline-size: none; aspect-ratio: auto; block-size: 130px; margin-block-start: 10px; border-radius: var(--radius-md); }',
    '.ph-lands { position: absolute; inset: 0; filter: drop-shadow(0 0 1px color-mix(in srgb, var(--color-on-surface) 35%, transparent)); }',
    '.ph-land { position: absolute; inset: 0; background: linear-gradient(160deg, color-mix(in srgb, var(--color-warning) 16%, var(--color-background)), color-mix(in srgb, var(--color-warning) 28%, var(--color-background))); }',
    '.ph-pin { position: absolute; display: grid; place-items: center; min-inline-size: 26px; block-size: 26px; padding: 0 6px; border: 2px solid var(--color-background); border-radius: 13px 13px 13px 3px; background: var(--color-primary); color: var(--color-on-primary); font-size: 11px; font-weight: 700; font-family: var(--font-numerals); transform: translate(-3px, -100%); box-shadow: var(--shadow-md); cursor: default; transition: transform 0.18s cubic-bezier(0.3, 0.8, 0.3, 1.4); }',
    '.ph-pin:hover { transform: translate(-3px, -100%) scale(1.12); }',
    '.ph-pin.is-dot { min-inline-size: 14px; inline-size: 14px; block-size: 14px; padding: 0; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 0 6px color-mix(in srgb, var(--color-primary) 25%, transparent); animation: ph-ping 1.8s ease-out infinite; }',
    '@keyframes ph-ping { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-primary) 45%, transparent); } 100% { box-shadow: 0 0 0 14px color-mix(in srgb, var(--color-primary) 0%, transparent); } }',
    '.ph-place-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr)); gap: 12px; }',
    '.ph-place { display: grid; grid-template-rows: auto auto; aspect-ratio: auto; }',
    '.ph-place .ph-cover { position: relative; inset: auto; aspect-ratio: 4 / 3; }',
    '.ph-place-cap { display: grid; padding: 8px 10px 10px; }',
    '.ph-place-cap strong { font-size: 13px; }',
    '.ph-place-cap span { font-size: 11.5px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // Empty states
    '.ph-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; margin: 12px 14px 0; padding: 10px 12px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-background)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-primary) 22%, transparent); animation: ph-rise 0.35s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.ph-banner-g { display: grid; place-items: center; flex: none; inline-size: 34px; block-size: 34px; border-radius: 50%; color: var(--color-on-primary); background: var(--color-primary); }',
    '.ph-banner-t { display: grid; flex: 1 1 12rem; min-inline-size: 0; }',
    '.ph-banner-t strong { font-size: 13px; overflow-wrap: anywhere; }',
    '.ph-banner-t span { font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ph-banner .hw-btn { flex: none; }',
    '.ph-empty { display: grid; justify-items: center; gap: 6px; max-inline-size: 26rem; margin: 40px auto; padding: 0 20px; text-align: center; }',
    '.ph-empty-g { display: grid; place-items: center; inline-size: 56px; block-size: 56px; margin-block-end: 6px; border-radius: 50%; color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.ph-empty-g .ph-g { inline-size: 26px; block-size: 26px; }',
    '.ph-empty strong { font-size: 15px; overflow-wrap: anywhere; }',
    '.ph-empty p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ph-muted { color: var(--color-muted-text); }',
    // Info
    '.ph-float { position: absolute; z-index: 20; inset-block-start: 10px; inset-inline-end: 10px; inline-size: min(270px, calc(100% - 20px)); max-block-size: calc(100% - 20px); overflow-y: auto; padding: 0 14px 14px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-background) 90%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.6); backdrop-filter: blur(24px) saturate(1.6); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 22%, transparent), var(--shadow-lg); animation: ph-slide 0.25s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes ph-slide { from { opacity: 0; transform: translateY(-6px); } }',
    '.ph-float-h { position: sticky; inset-block-start: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-block: 10px 6px; background: inherit; }',
    '.ph-float-h h3 { margin: 0; font-size: 13px; font-weight: 700; }',
    '.ph-info h4 { margin: 0; font-family: var(--font-heading); font-size: 15px; overflow-wrap: anywhere; }',
    '.ph-info-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.ph-info dl { display: grid; gap: 9px; margin: 10px 0 0; }',
    '.ph-irow { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; }',
    '.ph-irow dt { font-size: 11px; font-weight: 600; color: var(--color-muted-text); }',
    '.ph-irow dd { display: grid; margin: 0; font-size: 12.5px; overflow-wrap: anywhere; }',
    '.ph-exif { font-size: 11px; color: var(--color-muted-text); font-family: var(--font-numerals); }',
    '.ph-chips { display: flex; flex-wrap: wrap; gap: 4px; }',
    '.ph-chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 3px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    // The viewer
    '.ph-viewer { position: relative; flex: 1; min-block-size: 0; display: flex; }',
    '.ph-stage { position: relative; flex: 1; min-inline-size: 0; min-block-size: 0; overflow: hidden; background: color-mix(in srgb, var(--color-surface) 60%, var(--color-background)); outline-offset: -3px; }',
    '.scene[data-mode="dark"] .ph-stage { background: color-mix(in srgb, var(--color-neutral-950) 70%, var(--color-background)); }',
    '.ph-fit { position: absolute; inset: 18px 58px; container-type: size; display: grid; place-items: center; }',
    '.ph-frame { position: relative; overflow: hidden; box-shadow: 0 10px 30px -12px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); transform-origin: 50% 50%; }',
    '.ph-frame.is-zoom { animation: ph-zoom 0.32s cubic-bezier(0.2, 0.8, 0.2, 1); }',
    '.ph-frame.is-next { animation: ph-next 0.26s ease-out; }',
    '.ph-frame.is-prev { animation: ph-prev 0.26s ease-out; }',
    '@keyframes ph-zoom { from { opacity: 0; transform: scale(0.9); } }',
    '@keyframes ph-next { from { opacity: 0.2; translate: 24px 0; } }',
    '@keyframes ph-prev { from { opacity: 0.2; translate: -24px 0; } }',
    '.scene[dir="rtl"] .ph-frame.is-next { animation-name: ph-prev; }',
    '.scene[dir="rtl"] .ph-frame.is-prev { animation-name: ph-next; }',
    '.ph-nav { position: absolute; z-index: 2; inset-block-start: 50%; display: grid; place-items: center; inline-size: 38px; block-size: 38px; margin-block-start: -19px; padding: 0; border: 0; border-radius: 50%; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 70%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: var(--shadow-md); cursor: default; opacity: 0.8; transition: opacity 0.15s, transform 0.15s; }',
    '.ph-nav:hover:not(:disabled) { opacity: 1; transform: scale(1.06); }',
    '.ph-nav:disabled { opacity: 0; pointer-events: none; }',
    '.ph-nav.is-prev { inset-inline-start: 10px; }',
    '.ph-nav.is-next { inset-inline-end: 10px; }',
    // The info in a window of its own (the desktop kit's second window, part B2): narrow, at the start of the desktop
    // under the toolbar (the viewer's arrows and the tools at the end stay free), its content scrolling.
    '.dk-wins > .dk-second[data-k="dk-win-info"] { inset-block-start: 96px; inset-inline-start: 16px; inline-size: min(290px, calc(100% - 24px)); max-block-size: calc(100% - 110px); }',
    '.dv-win11 .dk-wins > .dk-second[data-k="dk-win-info"] { inset-block-start: 124px; max-block-size: calc(100% - 136px); }',
    '.ph-infowin { padding: 10px 14px 14px; }',
    '.ph-infowin .ph-info-h .ph-ib { inline-size: 28px; }',
    '.ph-aside { flex: none; inline-size: 272px; overflow-y: auto; padding: 0 14px 16px; border-inline-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: var(--color-surface); animation: ph-side-in 0.28s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes ph-side-in { from { opacity: 0; translate: 16px 0; } }',
    '.scene[dir="rtl"] .ph-aside { animation-name: ph-side-in-rtl; }',
    '@keyframes ph-side-in-rtl { from { opacity: 0; translate: -16px 0; } }',
    '.ph-aside .ph-float-h { background: var(--color-surface); }',
    // The editor
    '.ph-etools { display: grid; align-content: start; gap: 14px; padding-block-start: 14px; }',
    '.ph-etools h4 { margin: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.ph-auto { justify-self: start; }',
    '.ph-slider { display: grid; gap: 4px; }',
    '.ph-slider-h { display: flex; justify-content: space-between; gap: 8px; font-size: 12.5px; font-weight: 600; }',
    '.ph-slider-h output { font-family: var(--font-numerals); font-weight: 500; color: var(--color-muted-text); }',
    '.ph-slider .ph-range { inline-size: 100%; }',
    '.ph-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
    '.ph-filter { display: grid; gap: 5px; padding: 0; border: 0; background: none; font-size: 11.5px; text-align: center; cursor: default; }',
    '.ph-filter .ph-cover { position: relative; inset: auto; aspect-ratio: 1; border-radius: var(--radius-md); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 12%, transparent); transition: box-shadow 0.15s, transform 0.2s; }',
    '.ph-filter:hover .ph-cover { transform: scale(1.03); }',
    '.ph-filter[aria-pressed="true"] .ph-cover { box-shadow: 0 0 0 3px var(--color-primary); }',
    '.ph-filter[aria-pressed="true"] { color: var(--color-primary); font-weight: 600; }',
    '.ph-ratios { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.ph-chipbtn { min-block-size: 28px; padding: 3px 10px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 16%, transparent); border-radius: 999px; background: var(--color-background); font-size: 12px; cursor: default; }',
    '.ph-chipbtn[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); color: var(--color-primary); font-weight: 600; }',
    '.ph-cropbox { overflow: visible; box-shadow: none; }',
    '.ph-crot { position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: 100%; block-size: 100%; }',
    '.ph-crop { position: absolute; z-index: 2; box-shadow: 0 0 0 100vmax color-mix(in srgb, var(--color-neutral-950) 55%, transparent); outline: 1.5px solid color-mix(in srgb, var(--color-neutral-50) 90%, transparent); background: linear-gradient(90deg, transparent calc(33.33% - 0.5px), color-mix(in srgb, var(--color-neutral-50) 45%, transparent) calc(33.33% - 0.5px) calc(33.33% + 0.5px), transparent calc(33.33% + 0.5px) calc(66.66% - 0.5px), color-mix(in srgb, var(--color-neutral-50) 45%, transparent) calc(66.66% - 0.5px) calc(66.66% + 0.5px), transparent calc(66.66% + 0.5px)), linear-gradient(0deg, transparent calc(33.33% - 0.5px), color-mix(in srgb, var(--color-neutral-50) 45%, transparent) calc(33.33% - 0.5px) calc(33.33% + 0.5px), transparent calc(33.33% + 0.5px) calc(66.66% - 0.5px), color-mix(in srgb, var(--color-neutral-50) 45%, transparent) calc(66.66% - 0.5px) calc(66.66% + 0.5px), transparent calc(66.66% + 0.5px)); cursor: move; touch-action: none; }',
    '.ph-viewer[data-edit="2"] .ph-stage { background: color-mix(in srgb, var(--color-neutral-950) 82%, var(--color-background)); }',
    '.ph-handle { position: absolute; inline-size: 18px; block-size: 18px; padding: 0; border: 0 solid var(--color-neutral-50); background: none; touch-action: none; }',
    '.ph-handle::before { content: ""; position: absolute; inset: -8px; }',
    '.ph-handle[data-corner="nw"] { inset-block-start: -3px; inset-inline-start: -3px; border-block-start-width: 4px; border-inline-start-width: 4px; cursor: nwse-resize; }',
    '.ph-handle[data-corner="ne"] { inset-block-start: -3px; inset-inline-end: -3px; border-block-start-width: 4px; border-inline-end-width: 4px; cursor: nesw-resize; }',
    '.ph-handle[data-corner="sw"] { inset-block-end: -3px; inset-inline-start: -3px; border-block-end-width: 4px; border-inline-start-width: 4px; cursor: nesw-resize; }',
    '.ph-handle[data-corner="se"] { inset-block-end: -3px; inset-inline-end: -3px; border-block-end-width: 4px; border-inline-end-width: 4px; cursor: nwse-resize; }',
    '.ph-handle:focus-visible { outline: 2px solid var(--color-focus-ring); }',
    // Menus over the window: add to album, share
    '.ph-catch { position: absolute; z-index: 30; inset: 0; }',
    '.ph-pop { position: absolute; z-index: 31; inset-block-start: 6px; inset-inline-end: 10px; display: grid; gap: 1px; inline-size: min(240px, calc(100% - 20px)); max-block-size: calc(100% - 16px); overflow-y: auto; padding: 5px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-background) 88%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 22%, transparent), 0 16px 40px -8px color-mix(in srgb, var(--color-neutral-950) 35%, transparent); animation: ph-drop 0.16s ease-out; transform-origin: 90% 0; }',
    '.scene[dir="rtl"] .ph-pop { transform-origin: 10% 0; }',
    '@keyframes ph-drop { from { opacity: 0; transform: scale(0.95) translateY(-4px); } }',
    '.ph-pop-h { margin: 4px 8px 4px; font-size: 11px; font-weight: 600; color: var(--color-muted-text); }',
    '.ph-pop-item { display: flex; align-items: center; gap: 8px; min-block-size: 28px; padding: 3px 8px; border: 0; border-radius: var(--radius-md); background: none; text-align: start; cursor: default; }',
    '.ph-pop-item:hover, .ph-pop-item:focus-visible { outline: none; background: var(--color-primary); color: var(--color-on-primary); }',
    '.ph-pop-item .dv-glyph, .ph-pop-item .ph-g { inline-size: 16px; block-size: 16px; }',
    '.ph-pop .ph-naming { padding-inline: 4px; }',
    // The toast
    '.ph-toast { position: absolute; z-index: 35; inset-block-end: 16px; inset-inline: 0; display: flex; align-items: center; gap: 10px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding: 8px 10px 8px 14px; border-radius: var(--radius-lg); color: var(--color-background); background: color-mix(in srgb, var(--color-on-surface) 90%, transparent); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: var(--shadow-lg); font-size: 12.5px; animation: ph-up 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.15); }',
    '.ph-toast > span:not(.ph-spin) { overflow-wrap: anywhere; }',
    '@keyframes ph-up { from { opacity: 0; transform: translateY(12px) scale(0.98); } }',
    '.ph-toast-undo { flex: none; padding: 3px 10px; border: 0; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-background) 18%, transparent); color: inherit; font-weight: 700; cursor: default; }',
    '.ph-toast-undo:hover { background: color-mix(in srgb, var(--color-background) 30%, transparent); }',
    '.ph-spin { flex: none; inline-size: 14px; block-size: 14px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--color-background) 30%, transparent); border-block-start-color: var(--color-background); animation: ph-turn 0.8s linear infinite; }',
    '@keyframes ph-turn { to { transform: rotate(360deg); } }',
    // Sheets: help, confirm, import
    '.ph-veil { position: absolute; z-index: 60; inset: 0; display: grid; justify-items: center; align-items: start; padding: 50px 12px 12px; background: color-mix(in srgb, var(--color-neutral-950) 26%, transparent); animation: dv-fade 0.2s ease-out; }',
    '.ph-sheet { display: grid; gap: 10px; inline-size: min(420px, 100%); max-block-size: calc(100% - 8px); overflow-y: auto; padding: 20px 20px 16px; border-radius: var(--radius-lg); background: var(--color-background); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 22%, transparent), 0 24px 60px -12px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); animation: ph-sheet 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes ph-sheet { from { opacity: 0; transform: translateY(-14px); } }',
    '.ph-sheet h2 { margin: 0; font-family: var(--font-heading); font-size: 16px; line-height: 1.3; overflow-wrap: anywhere; }',
    '.ph-sheet p { margin: 0; overflow-wrap: anywhere; }',
    '.ph-acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-block-start: 6px; }',
    '.ph-danger-btn { background: var(--color-danger) !important; border-color: var(--color-danger) !important; color: var(--color-neutral-50) !important; }',
    '.ph-keys { display: grid; gap: 6px; margin: 0; }',
    '.ph-keys > div { display: grid; grid-template-columns: 70px minmax(0, 1fr); align-items: center; gap: 10px; }',
    '.ph-keys dt kbd { display: inline-block; min-inline-size: 32px; padding: 1px 7px; border-radius: var(--radius-sm); border: 1px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); box-shadow: 0 1px 0 color-mix(in srgb, var(--color-on-surface) 18%, transparent); font: inherit; font-size: 12px; text-align: center; background: var(--color-surface); }',
    '.ph-keys dd { margin: 0; }',
    '.ph-card-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }',
    '.ph-card-cell { position: relative; aspect-ratio: 1; overflow: hidden; border-radius: var(--radius-sm); }',
    '.ph-card-cell .ph-tick { opacity: 0; transform: scale(0.6); transition: opacity 0.2s, transform 0.2s; animation: none; }',
    '.ph-card-cell[data-done="true"] .ph-tick { opacity: 1; transform: none; }',
    '.ph-card-cell[data-done="true"] .ph-pic { opacity: 0.55; transition: opacity 0.3s; }',
    '.ph-progress { block-size: 6px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.ph-progress > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.3s ease-out; }',
    // The slideshow
    '.ph-show { position: absolute; z-index: 70; inset: 0; background: var(--color-neutral-950); color: var(--color-neutral-50); animation: dv-fade 0.35s ease-out; }',
    '.ph-show .ph-fit { inset: 14px; }',
    '.ph-slide { position: absolute; inset: 0; margin: auto; overflow: hidden; }',
    '.ph-slide.is-old { opacity: 0; transition: none; animation: ph-out 0.9s ease-out; }',
    '.ph-slide.is-in { animation: ph-in 0.9s ease-out; }',
    '.ph-slide.is-drift .ph-pic { animation: ph-drift 3.6s ease-out both; }',
    '@keyframes ph-in { from { opacity: 0; } }',
    '@keyframes ph-out { from { opacity: 1; } to { opacity: 0; } }',
    '@keyframes ph-drift { from { transform: scale(1); } to { transform: scale(1.06); } }',
    '.ph-show-top { position: absolute; inset-block-start: 0; inset-inline: 0; display: grid; gap: 1px; padding: 14px 18px 30px; background: linear-gradient(to bottom, color-mix(in srgb, var(--color-neutral-950) 70%, transparent), transparent); opacity: 0; transition: opacity 0.25s; }',
    '.ph-show-top strong { font-family: var(--font-heading); font-size: 16px; }',
    '.ph-show-top span { font-size: 12px; opacity: 0.85; }',
    '.ph-show-bar { position: absolute; inset-block-end: 16px; inset-inline: 0; display: flex; align-items: center; gap: 4px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding: 5px 8px; border-radius: 999px; background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-50) 20%, transparent); opacity: 0; transition: opacity 0.25s; }',
    '.ph-show:hover .ph-show-bar, .ph-show:hover .ph-show-top, .ph-show:focus-within .ph-show-bar, .ph-show:focus-within .ph-show-top, .ph-show[data-paused="true"] .ph-show-bar, .ph-show[data-paused="true"] .ph-show-top { opacity: 1; }',
    '.ph-show-bar .ph-ib { color: var(--color-neutral-50); border-radius: 50%; }',
    '.ph-show-bar .ph-ib:hover { background: color-mix(in srgb, var(--color-neutral-50) 16%, transparent); }',
    '.ph-show-bar .ph-ib[aria-pressed="true"] { background: none; color: var(--color-neutral-50); }',
    '.ph-show-n { padding-inline: 6px; font-size: 12px; font-family: var(--font-numerals); white-space: nowrap; }',
    '.ph-show-prog { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: 2px; background: color-mix(in srgb, var(--color-neutral-50) 70%, transparent); transform: scaleX(0); transform-origin: 0 0; }',
    '.scene[dir="rtl"] .ph-show-prog { transform-origin: 100% 0; }',
    '.ph-show-prog.is-run { animation: ph-prog 3.4s linear both; }',
    '@keyframes ph-prog { to { transform: scaleX(1); } }',
    // Mid-sized windows: fewer tools in the title bar.
    '@container scene (max-width: 60rem) { .ph-mem-row { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ph-mem:nth-child(n+4) { display: none; } }',
    '@container scene (max-width: 52rem) { .ph-search { display: none; } .ph-range { inline-size: 64px; } .ph-aside { inline-size: 236px; } .ph-fit { inset: 14px 50px; } }',
    '@container scene (max-width: 44rem) { .ph-zoom { display: none; } .ph-mem-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ph-mem:nth-child(n+3) { display: none; } .ph-tb[data-mode="grid"] .ph-title strong { display: none; } .ph-src { display: block; } .ph-ib[data-k="tb-side"] { display: none; } }',
    // A narrow preview: the grid alone, a select for the sections, the viewer and the editor full width.
    '@container scene (max-width: 34rem) { .dk-wins > .dk-second[data-k="dk-win-info"], .dv-win11 .dk-wins > .dk-second[data-k="dk-win-info"] { inset: 0; inline-size: auto; max-block-size: none; } .ph-side.dv-sidebar { display: none; } .ph-src { display: block; max-inline-size: 9.5rem; } .ph-narrow { display: inline-flex; } [data-wide="true"] { display: none !important; } .ph-tb { padding-block: 6px; gap: 6px; } .ph-tb .ph-ib { inline-size: 28px; } .ph-tb[data-mode="grid"] .ph-title, .ph-tb[data-mode="photo"] .ph-title { display: none; } .ph-tb .ph-seg { display: none; } .ph-nseg { display: flex; margin: 10px 10px 0; } .ph-nseg > button, .ph-ntabs > button { flex: 1; justify-content: center; } .ph-ntabs { display: flex; } .ph-tb[data-mode="edit"] .ph-gap:first-of-type { display: none; } .ph-actbar { display: flex; } .ph-viewer { flex-direction: column; } .ph-aside { inline-size: auto; max-block-size: 50%; border-inline-start: 0; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); animation-name: ph-rise; } .ph-fit { inset: 8px; } .ph-nav { inline-size: 32px; block-size: 32px; margin-block-start: -16px; } .ph-nav.is-prev { inset-inline-start: 4px; } .ph-nav.is-next { inset-inline-end: 4px; } .ph-filters { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; } .ph-etools { gap: 10px; padding-block-start: 10px; } .ph-float { inset-block-start: auto; inset-block-end: 8px; inset-inline: 8px; inline-size: auto; max-block-size: 60%; } .ph-sec-h, .ph-phead { padding: 12px 10px 6px; } .ph-mem-row, .ph-years, .ph-months, .ph-people, .ph-places { padding-inline: 10px; } .ph-mem-row { gap: 8px; } .ph-day-h { padding-inline: 10px; } .ph-people { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); } .ph-avatar { inline-size: 64px; block-size: 64px; font-size: 26px; } .ph-sheet { padding: 16px; } .ph-show-bar { gap: 0; } .ph-banner { margin: 8px 10px 0; padding: 6px 8px; gap: 8px; } .ph-banner-g { display: none; } .ph-banner-t { flex-basis: 7rem; } .ph-banner-t span { font-size: 11px; } }'
  ].join('\n');

  H.scenes.photos = { css: CSS, render: render, text: TEXT, start: start, device: 'mac' };
})(typeof self !== 'undefined' ? self : this);
