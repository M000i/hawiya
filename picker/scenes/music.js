/*
 * Preview scene: a music player on a Mac desktop (owner's request, 2026-11-30: five examples per project type, «the
 * computer like a real one: an experience close to 100%»). Browser: window.Hawiya.scenes.music. Drawn in the device
 * kit (picker/scenes/devices.js): ctx.mac with the menu bar, the window keys and the dock, ctx.macWindow for the window.
 *
 * «Maqam», a music app that works (nothing is heard: the playback is simulated, the clock moves while it plays):
 *   - the player in the window's toolbar: the art, the song and its artist, previous / play-pause / next, shuffle and
 *     repeat (off, all, one), a seek bar to click, drag or move with the arrow keys, the elapsed and remaining time,
 *     the volume, the sound output (a popover of devices), the lyrics and the queue;
 *   - the sidebar: search (results grouped as they are typed: top result, songs, albums, artists, playlists,
 *     podcasts), Listen Now, Browse, Radio, the library (recently added, artists, albums, songs) and the playlists
 *     (a new one named in place, renamed by a double click or from its page, deleted after a question, undone);
 *   - Listen Now: picks with their Play keys, rails that scroll sideways (arrow keys, the two chevrons), mixes;
 *     Browse: banners, new releases, genres, podcasts; Radio: a live station on air and the stations;
 *   - an album page (the art, Play, Shuffle, add to the library, the tracks: a double click or Enter plays, the
 *     current row shows moving bars, a heart, a ⋯ menu: play next, play later, add to a playlist (a submenu), love,
 *     go to the album or the artist, remove from a playlist), the total time; artist, podcast, playlist, mix and
 *     genre pages; the songs table sorts by its columns;
 *   - the queue (moved with keys or by dragging, removed, cleared) and the lyrics that follow the song line by line
 *     (a line seeks to its time), in a panel at the window's side; a mini player from the View menu;
 *   - the menus (File, Edit, Song, View, Controls, Window, Help) do what they say, with checked items; Space, ⌘→ and
 *     ⌘← and the keyboard's media keys play; the window goes to the dock and comes back from the app's key there.
 * On a narrow preview one column: a menu key opens the sidebar as a drawer, a player bar at the bottom opens the
 * now playing screen. Sample content in both preview languages (invented artists, albums and podcasts), text-only
 * DOM, logical properties, only the identity's CSS variables; album art is drawn with gradients. The state
 * (scene.start) holds indexes, ids, numbers and what the user typed, never language text. The first state shows
 * Listen Now (the real app's first page), with «ليالي الرياض» (Riyadh Nights), the album's second song, paused
 * at 0:41.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------------------------------------------------------------- the catalog (numbers only) */

  // A song's id is its album's index × 100 + its place on the album.
  var ARTISTS = [
    { art: 'a0', like: [4, 7, 1] },
    { art: 'a1', like: [6, 0, 3] },
    { art: 'a2', like: [5, 7, 4] },
    { art: 'a3', like: [1, 5, 6] },
    { art: 'a4', like: [0, 7, 2] },
    { art: 'a5', like: [2, 3, 4] },
    { art: 'a6', like: [1, 3, 0] },
    { art: 'a7', like: [4, 0, 2] }
  ];
  // bare: no words (instrumental); ep: a short release; pod: a podcast (its tracks are episodes, dated [day, month]).
  var ALBUMS = [
    { artist: 0, year: 2025, genre: 0, art: 'a0', times: [201, 228, 185, 178, 214, 242, 220] },
    { artist: 1, year: 2024, genre: 1, art: 'a1', times: [251, 207, 235, 270, 169, 302] },
    { artist: 2, year: 2023, genre: 2, art: 'a2', times: [340, 255, 365, 230, 262, 312], bare: true },
    { artist: 3, year: 2025, genre: 3, art: 'a3', times: [210, 284, 318, 241, 372, 195], bare: true },
    { artist: 4, year: 2024, genre: 4, art: 'a4', times: [224, 249, 217, 260, 238, 305] },
    { artist: 5, year: 2022, genre: 7, art: 'a5', times: [390, 288, 320, 245, 422], bare: true },
    { artist: 6, year: 2025, genre: 5, art: 'a6', times: [171, 199, 182, 160, 213, 228] },
    { artist: 7, year: 2023, genre: 6, art: 'a7', times: [232, 194, 177, 266, 219, 250] },
    { artist: 0, year: 2022, genre: 0, art: 'a8', times: [209, 191, 237, 183, 254] },
    { artist: 1, year: 2021, genre: 1, art: 'a9', times: [216, 242, 225, 288], ep: true },
    {
      pod: true,
      art: 'a10',
      times: [2530, 2325, 3080, 2105],
      dates: [
        [27, 10],
        [20, 10],
        [13, 10],
        [6, 10]
      ]
    },
    {
      pod: true,
      art: 'a11',
      times: [1470, 1872, 1720],
      dates: [
        [25, 10],
        [11, 10],
        [28, 9]
      ]
    },
    {
      pod: true,
      art: 'a12',
      times: [1100, 1325, 1185],
      dates: [
        [29, 10],
        [15, 10],
        [1, 10]
      ]
    }
  ];
  var MUSIC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  var PODS = [10, 11, 12];
  var STATIONS = ['s0', 's1', 's2', 's3', 's4', 's5'];
  var MIXES = [
    [1, 101, 400, 203, 600, 702, 801, 4, 300, 503],
    [200, 302, 404, 701, 501, 205, 305, 802, 902],
    [0, 2, 301, 603, 104, 401, 605, 704, 3],
    [600, 104, 300, 602, 5, 901, 100, 604, 403]
  ];
  var GENRE_ART = ['m0', 'a1', 'a2', 'a3', 'a4', 'a6', 'a7', 'a5'];
  var HERO = [
    { t: 'mix', i: 0 },
    { t: 'al', i: 3 },
    { t: 'st', i: 0 }
  ];
  var NEW_RELEASES = [6, 3, 0, 1, 4, 7, 2, 5, 8, 9];
  var BANNERS = [6, 3];
  // When each line of a song's words starts (seconds); the words are in TEXT.words.
  var WORDS = {
    1: [0, 9, 16, 23, 30, 37, 44, 51, 58, 66, 74, 81, 88, 95, 103, 110, 117, 124, 140],
    100: [0, 12, 19, 26, 33, 41, 48, 55, 63, 78, 86, 93, 100, 108],
    400: [0, 10, 17, 24, 31, 39, 46, 53, 61, 75, 83, 90, 97]
  };
  var OUTPUT_GLYPHS = ['laptop', 'speaker', 'tv', 'headphones'];
  var SEEK_STEP = 5;
  var VOL_STEP = 10;

  /* ---------------------------------------------------------------- sample text */

  var TEXT = {
    ar: {
      app: 'مقام',
      space: 'مسافة',
      sep: '، ',
      nav: {
        search: 'بحث',
        hint: 'فنانون، أغانٍ، ألبومات',
        clear: 'مسح البحث',
        groups: ['مقام', 'المكتبة', 'قوائم التشغيل'],
        pages: {
          listen: 'استمع الآن',
          browse: 'تصفّح',
          radio: 'راديو',
          recent: 'أُضيف مؤخرًا',
          artists: 'الفنانون',
          albums: 'الألبومات',
          songs: 'الأغاني',
          search: 'بحث'
        },
        newPl: 'قائمة تشغيل جديدة',
        plName: 'اسم قائمة التشغيل',
        untitled: 'قائمة بلا عنوان {n}',
        menu: 'القائمة',
        close: 'إغلاق القائمة',
        back: 'رجوع إلى {p}'
      },
      player: {
        play: 'تشغيل',
        pause: 'إيقاف مؤقت',
        next: 'التالي',
        prev: 'السابق',
        shuffle: 'ترتيب عشوائي',
        repeat: ['التكرار متوقف', 'تكرار الكل', 'تكرار الأغنية'],
        seek: 'موضع التشغيل',
        at: '{a} من {b}',
        volume: 'مستوى الصوت',
        mute: 'كتم الصوت',
        unmute: 'إلغاء الكتم',
        output: 'مخرج الصوت',
        outputs: [
          ['هذا الجهاز', 'مكبّر الصوت المدمج'],
          ['سمّاعة الصالة', 'بث لاسلكي'],
          ['تلفاز المجلس', 'بث لاسلكي'],
          ['سمّاعات الرأس', 'بلوتوث']
        ],
        lyrics: 'الكلمات',
        queue: 'قائمة الانتظار',
        love: 'إعجاب',
        live: 'مباشر',
        onAir: 'على الهواء',
        np: 'قيد التشغيل',
        open: 'فتح شاشة التشغيل',
        close: 'إغلاق شاشة التشغيل',
        mini: 'المشغّل المصغّر',
        full: 'العودة إلى النافذة الكاملة'
      },
      kinds: {
        album: 'ألبوم',
        ep: 'إصدار قصير',
        pod: 'بودكاست',
        pl: 'قائمة تشغيل',
        mix: 'مزيج',
        st: 'محطة راديو',
        artist: 'فنان',
        song: 'أغنية',
        genre: 'نوع موسيقي',
        episode: 'حلقة'
      },
      count: {
        songs: ['أغنية واحدة', 'أغنيتان', '{n} أغانٍ', '{n} أغنية'],
        minutes: ['دقيقة واحدة', 'دقيقتان', '{n} دقائق', '{n} دقيقة'],
        episodes: ['حلقة واحدة', 'حلقتان', '{n} حلقات', '{n} حلقة'],
        albums: ['ألبوم واحد', 'ألبومان', '{n} ألبومات', '{n} ألبومًا']
      },
      min: '{n} د',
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
      date: '{d} {m}',
      listen: {
        top: 'مختارات لك',
        tags: ['صُنع لك', 'إصدار جديد', 'بث مباشر'],
        recent: 'شُغّل مؤخرًا',
        mixes: 'صُنعت لك',
        updated: 'يُحدَّث كل أحد',
        prev: 'تمرير إلى الخلف',
        next: 'تمرير إلى الأمام'
      },
      browse: {
        tag: 'إصدار مميّز',
        banners: ['عودة هادي نصر بعد غياب ثلاث سنوات', 'رحلة إلكترونية ليلية بين أضواء المدن'],
        newRel: 'إصدارات جديدة',
        genres: 'الأنواع الموسيقية',
        pods: 'بودكاست مختار'
      },
      radio: {
        live: 'على الهواء الآن',
        listen: 'استمع مباشرة',
        stations: 'المحطات',
        note: 'بثّ متواصل على مدار اليوم بإشراف محرّري مقام.'
      },
      library: {
        sortBy: 'ترتيب حسب',
        sorts: ['العنوان', 'الفنان', 'السنة'],
        empty: ['المكتبة فارغة', 'أضف ألبومات من صفحاتها لتظهر هنا.']
      },
      cols: ['العنوان', 'الفنان', 'الألبوم', 'المدة', 'خيارات'],
      album: {
        play: 'تشغيل',
        shuffle: 'عشوائي',
        add: 'إضافة إلى المكتبة',
        inLib: 'في المكتبة',
        released: 'صدر عام {y}',
        more: 'خيارات أخرى',
        follow: 'متابعة',
        following: 'تتابعه',
        host: 'تقديم {h}',
        latest: 'تشغيل أحدث حلقة'
      },
      artist: {
        top: 'أبرز الأغاني',
        albums: 'الألبومات',
        about: 'نبذة',
        like: 'فنانون مشابهون'
      },
      pl: {
        by: 'من إعدادك',
        empty: ['قائمة التشغيل فارغة', 'أضف أغاني من زر الخيارات بجانب أي أغنية، ثم «إضافة إلى قائمة تشغيل».'],
        more: 'خيارات قائمة التشغيل'
      },
      row: {
        play: 'تشغيل {t}',
        love: 'إعجاب بـ«{t}»',
        more: 'خيارات «{t}»'
      },
      menu: {
        next: 'تشغيل التالي',
        later: 'تشغيل لاحقًا',
        add: 'إضافة إلى قائمة تشغيل',
        love: 'أحببتها',
        unlove: 'إلغاء الإعجاب',
        album: 'الانتقال إلى الألبوم',
        artist: 'الانتقال إلى الفنان',
        remove: 'إزالة من قائمة التشغيل',
        newPl: 'قائمة تشغيل جديدة',
        back: 'رجوع',
        lib: 'إضافة إلى المكتبة',
        unlib: 'إزالة من المكتبة',
        copy: 'نسخ الرابط',
        rename: 'إعادة التسمية',
        del: 'حذف قائمة التشغيل'
      },
      search: {
        groups: ['أفضل نتيجة', 'الأغاني', 'الألبومات', 'الفنانون', 'قوائم التشغيل', 'البودكاست'],
        none: ['لا نتائج لـ«{q}»', 'جرّب كلمة أخرى أو تحقّق من الإملاء.'],
        start: 'تصفّح حسب النوع',
        tip: 'ابحث باسم فنان أو أغنية أو ألبوم أو بودكاست.'
      },
      queue: {
        now: 'قيد التشغيل',
        next: 'التالي',
        clear: 'مسح',
        up: 'تحريك «{t}» للأعلى',
        down: 'تحريك «{t}» للأسفل',
        remove: 'إزالة «{t}»',
        empty: ['لا شيء بعد هذه الأغنية', 'اختر «تشغيل التالي» من خيارات أي أغنية لتضيفها هنا.'],
        close: 'إغلاق'
      },
      words: {
        none: ['الكلمات غير متاحة', 'لم تُضف كلمات هذه الأغنية بعد.'],
        bare: ['مقطوعة موسيقية', 'هذه المقطوعة بلا كلمات، استمتع بالموسيقى.'],
        live: ['بث مباشر', 'لا تتوفر الكلمات أثناء البث المباشر.'],
        pod: ['حلقة بودكاست', 'لا يتوفر نص هذه الحلقة بعد.']
      },
      toasts: {
        added: 'أُضيفت إلى «{p}»',
        already: 'الأغنية موجودة في «{p}»',
        next: 'ستُشغَّل «{t}» بعد الحالية',
        later: 'أُضيفت «{t}» إلى قائمة الانتظار',
        created: 'أُنشئت «{p}»',
        renamed: 'صار الاسم «{p}»',
        deleted: 'حُذفت «{p}»',
        restored: 'أُعيدت «{p}»',
        output: 'يُشغَّل الآن على {o}',
        lib: 'أُضيف «{a}» إلى المكتبة',
        unlib: 'أُزيل «{a}» من المكتبة',
        copied: 'نُسخ رابط «{t}»',
        cleared: 'مُسحت قائمة الانتظار',
        removed: 'أُزيلت «{t}» من قائمة الانتظار',
        followed: 'تتابع الآن «{a}»',
        unfollowed: 'ألغيت متابعة «{a}»',
        removedPl: 'أُزيلت «{t}» من «{p}»',
        report: 'شكرًا لك، وصلنا بلاغك وسنراجعه.',
        undo: 'تراجع'
      },
      dialogs: {
        del: ['حذف «{p}»؟', 'ستُحذف قائمة التشغيل من مكتبتك، أما أغانيها فتبقى في مكانها.', 'إلغاء', 'حذف'],
        keys: [
          'اختصارات لوحة المفاتيح',
          [
            ['مسافة', 'تشغيل أو إيقاف مؤقت'],
            ['⌘ →', 'الأغنية التالية'],
            ['⌘ ←', 'الأغنية السابقة'],
            ['⌘ ↑ / ⌘ ↓', 'رفع الصوت وخفضه'],
            ['⌘ F', 'البحث'],
            ['→ / ←', 'التقديم والرجوع في شريط التشغيل'],
            ['Esc', 'إغلاق القوائم والنوافذ']
          ],
          'تم'
        ],
        news: [
          'ما الجديد في مقام',
          [
            'كلمات تتحرّك مع الأغنية سطرًا بعد سطر، والضغط على سطر ينقلك إليه.',
            'قائمة انتظار ترتّبها بالسحب أو بأزرار الأسهم.',
            'مشغّل مصغّر يبقى صغيرًا على سطح المكتب.'
          ],
          'تم'
        ]
      },
      menus: {
        file: ['ملف', 'قائمة تشغيل جديدة', 'إعادة تسمية قائمة التشغيل', 'حذف قائمة التشغيل', 'إغلاق النافذة'],
        edit: ['تحرير', 'تراجع', 'نسخ رابط الأغنية', 'تحديد الكل', 'بحث'],
        song: [
          'الأغنية',
          'تشغيل',
          'إيقاف مؤقت',
          'التالية',
          'السابقة',
          'أحببتها',
          'الانتقال إلى الألبوم',
          'الانتقال إلى الفنان'
        ],
        view: ['عرض', 'الشريط الجانبي', 'المشغّل المصغّر', 'الكلمات', 'قائمة الانتظار'],
        controls: [
          'التحكم',
          'ترتيب عشوائي',
          'بلا تكرار',
          'تكرار الكل',
          'تكرار الأغنية',
          'رفع الصوت',
          'خفض الصوت',
          'الانتقال إلى الأغنية الحالية'
        ],
        window: ['نافذة', 'تصغير', 'تكبير', 'مقام'],
        help: ['مساعدة', 'اختصارات لوحة المفاتيح', 'ما الجديد في مقام', 'الإبلاغ عن مشكلة']
      },
      genres: ['بوب', 'روك مستقل', 'عود وطرب', 'إلكتروني', 'سول وجاز', 'هيب هوب', 'فولك', 'أوركسترا'],
      playlists: ['للطريق', 'تركيز', 'سهرة الخميس'],
      mixes: [
        ['مزيج المفضّلة', 'أغانٍ تعود إليها دائمًا'],
        ['مزيج الهدوء', 'لمساءٍ بلا عجلة'],
        ['مزيج الجديد', 'إصدارات تناسب ذوقك'],
        ['مزيج النشاط', 'إيقاع يرفع طاقتك']
      ],
      mixWith: '{a} و{b} وغيرهم',
      stations: [
        ['إذاعة مقام', 'صباح مقام مع سارة المطيري'],
        ['محطة العود', 'أوتار هادئة طوال اليوم'],
        ['ليل إلكتروني', 'إيقاعات لما بعد منتصف الليل'],
        ['خليجي اليوم', 'أحدث الأغاني الخليجية'],
        ['هدوء', 'موسيقى للتركيز والقراءة'],
        ['هيب هوب عربي', 'أصوات الشارع من الرياض إلى الرباط']
      ],
      artists: [
        [
          'ريم السالم',
          'صوت خليجي معاصر',
          'مغنية من الرياض تمزج اللحن الخليجي بإيقاع البوب الحديث، وتكتب معظم كلماتها بنفسها.'
        ],
        [
          'مدار',
          'فرقة روك مستقلة',
          'فرقة من جدة تكوّنت في مرآب صغير قرب البحر، تُعرف بحفلاتها الحيّة الطويلة وأغانيها عن الطرق والمدن.'
        ],
        [
          'زياد الشمري',
          'عازف عود',
          'عازف ومؤلف من حائل، يعيد تقديم المقامات الشرقية بروحٍ هادئة تناسب الاستماع اليومي.'
        ],
        [
          'سديم',
          'منتج موسيقى إلكترونية',
          'منتج يصنع موسيقاه من أصوات المدن ليلًا: الطرق السريعة والمطارات وأضواء النيون.'
        ],
        [
          'لمى العتيبي',
          'مغنية سول وجاز',
          'صوت دافئ يجمع السول والجاز بالكلمة العربية، وتكتب عن الرسائل والذكريات الصغيرة.'
        ],
        ['فرقة الأفق', 'أوركسترا', 'أوركسترا شابة تؤلّف موسيقى مستوحاة من الصحراء ورحلات القوافل القديمة.'],
        ['هادي نصر', 'مغني راب', 'يكتب عن الحي القديم والطموح والعمل، على إيقاع ثقيل وبكلمات واضحة.'],
        ['جود الحربي', 'مغنية فولك', 'تغنّي بالعود والغيتار عن البيوت القديمة والأسواق والجدّات.']
      ],
      albums: [
        {
          title: 'ليالي الرياض',
          note: 'ألبوم عن المدينة حين تنام الشوارع وتبقى النوافذ مضاءة، بإنتاج هادئ وصوت قريب.',
          tracks: [
            'مدينة لا تنام',
            'ليالي الرياض',
            'قهوة الفجر',
            'رسالة صوتية',
            'على مهلك',
            'نجمة الشمال',
            'حتى الصباح'
          ]
        },
        {
          title: 'طريق الساحل',
          note: 'غيتارات عالية ونوافذ مفتوحة: أغانٍ كُتبت في رحلات بين جدة وينبع.',
          tracks: ['طريق الساحل', 'ملح وحديد', 'البلد', 'موجة أخيرة', 'إشارة حمراء', 'نوارس']
        },
        {
          title: 'مقامات الفجر',
          note: 'ستّ مقطوعات للعود المنفرد، سُجّلت في ساعات الصباح الأولى.',
          tracks: ['تقاسيم بياتي', 'حجاز الصباح', 'سماعي نهاوند', 'رست', 'لونغا الرياض', 'صبا المساء']
        },
        {
          title: 'مدن من ضوء',
          note: 'رحلة ليلية من الإقلاع إلى الهبوط، بين أضواء الطرق والمطارات.',
          tracks: ['إقلاع', 'نيون', 'طريق المطار', 'مدار منخفض', 'شفق', 'هبوط']
        },
        {
          title: 'رسائل لم تُرسل',
          note: 'أغانٍ كتبتها لمى على هيئة رسائل، كلّ أغنية لشخصٍ لم تصله رسالته.',
          tracks: ['رسالة أولى', 'مقعد فارغ', 'أزرق', 'لو تعرف', 'مطر في جدة', 'الأخيرة']
        },
        {
          title: 'ما وراء الكثبان',
          note: 'عمل أوركسترالي في خمس حركات عن عبور الصحراء ليلًا.',
          tracks: ['الربع الخالي', 'قافلة', 'واحة', 'عاصفة رملية', 'نجوم العلا']
        },
        {
          title: 'حبر وأسفلت',
          note: 'عودة هادي نصر بألبوم عن الحي الذي كبر فيه والطريق الذي اختاره.',
          tracks: ['سطر أول', 'حي قديم', 'ضوء الشارع', 'ثقيل', 'صوت الحي', 'آخر محطة']
        },
        {
          title: 'بيت الطين',
          note: 'أغانٍ دافئة بالعود والغيتار عن الطفولة والبيوت القديمة.',
          tracks: ['بيت الطين', 'نخلة', 'سوق الخميس', 'جدّتي', 'غيم', 'طريق العودة']
        },
        {
          title: 'سماء ثانية',
          note: 'الألبوم الأول لريم السالم، وفيه أغنيتها الأشهر «ضحكتك».',
          tracks: ['سماء ثانية', 'ورد', 'بعيد', 'ضحكتك', 'وعد']
        },
        {
          title: 'كهرباء ساكنة',
          note: 'أول إصدار لفرقة مدار: أربع أغانٍ سُجّلت في ليلة واحدة.',
          tracks: ['كهرباء ساكنة', 'مروحة سقف', 'صيف طويل', 'تردّد']
        },
        {
          title: 'خلف الكواليس',
          note: 'حوارات أسبوعية مع صنّاع الموسيقى عن كل ما لا تسمعه في الأغنية.',
          host: 'سارة المطيري',
          tracks: [
            ['كيف تُصنع أغنية في أسبوع؟', 'نتابع فرقة مدار من الفكرة الأولى حتى التسجيل الأخير.'],
            ['عازف العود الذي درس الهندسة', 'زياد الشمري يحكي كيف ترك المكتب واختار المسرح.'],
            ['الاستوديو المنزلي: من أين أبدأ؟', 'أدوات بسيطة وأخطاء شائعة ونصائح من منتجين محترفين.'],
            ['ماذا يسمع المنتجون؟', 'سديم يشاركنا قائمته اليومية ولماذا يعود إليها.']
          ]
        },
        {
          title: 'حكاية لحن',
          note: 'قصص قصيرة عن ألحان نعرفها جميعًا وكيف وُلدت.',
          host: 'عبدالله الزهراني',
          tracks: [
            ['لحن وُلد في سيارة أجرة', 'قصة لحن كُتب على منديل في الطريق إلى المطار.'],
            ['المقامات ببساطة', 'دليل سريع لأشهر المقامات وكيف تميّزها بأذنك.'],
            ['أغاني الأعراس القديمة', 'رحلة في أغاني الأعراس بين الحجاز ونجد.']
          ]
        },
        {
          title: 'أصوات المدينة',
          note: 'تسجيلات ميدانية من شوارع المدن السعودية وأسواقها.',
          host: 'منى الدوسري',
          tracks: [
            ['الرياض في السادسة صباحًا', 'المدينة قبل الزحام: مخابز ومساجد وطرق هادئة.'],
            ['أسواق جدة القديمة', 'أصوات الباعة والبحر بين أزقّة البلد.'],
            ['البحر في الخبر', 'الكورنيش في المساء، والموج، وضحكات الأطفال.']
          ]
        }
      ],
      lines: {
        1: [
          '♪',
          'على الطريق الطويل أمشي والضوء يسبقني',
          'وليل الرياض طويلٌ لكنه لا يتعبني',
          'أعدّ النوافذ المضاءة واحدةً واحدة',
          'وأسأل كلّ نافذةٍ: هل ما زلتِ تنتظرينني؟',
          'ليالي الرياض',
          'تمرّ كأنها حلمٌ قصير',
          'ليالي الرياض',
          'وقلبي على الشبّاك ينتظر',
          '♪',
          'نسيم الشتاء يمرّ على المقاهي',
          'وصوتكِ في الهاتف أقرب من القريب',
          'أقول: غدًا نلتقي عند الممشى',
          'فيضحك الوقت ويقول: غدًا بعيد',
          'ليالي الرياض',
          'تمرّ كأنها حلمٌ قصير',
          'ليالي الرياض',
          'وقلبي على الشبّاك ينتظر',
          '♪'
        ],
        100: [
          '♪',
          'فتحنا النوافذ وتركنا المدينة خلفنا',
          'والبحر بجانبنا يغنّي معنا',
          'لا خريطة ولا موعد ولا سؤال',
          'فقط طريق الساحل وأغنية قديمة',
          'خذنا يا طريق',
          'إلى حيث ينام الموج',
          'خذنا يا طريق',
          'ولا تُرجعنا قبل الفجر',
          '♪',
          'الملح على الزجاج والشمس في عيوننا',
          'وصديقي يقول: هذه أجمل رحلة',
          'خذنا يا طريق',
          'ولا تُرجعنا قبل الفجر'
        ],
        400: [
          '♪',
          'كتبتُ لك أول رسالة على ورقٍ أزرق',
          'ثم خبّأتها في درجٍ لا يُفتح',
          'قلتُ: ربما غدًا أجد الشجاعة',
          'وجاء غدٌ ثم غدٌ آخر',
          'هذه رسالتي الأولى',
          'لم تصل إليك',
          'هذه رسالتي الأولى',
          'وما زلتُ أحفظها',
          '♪',
          'ربما تقرؤها يومًا في أغنية',
          'وتعرف أنها كانت لك',
          'من البداية'
        ]
      }
    },
    en: {
      app: 'Maqam',
      space: 'Space',
      sep: ', ',
      nav: {
        search: 'Search',
        hint: 'Artists, songs, albums',
        clear: 'Clear search',
        groups: ['Maqam', 'Library', 'Playlists'],
        pages: {
          listen: 'Listen Now',
          browse: 'Browse',
          radio: 'Radio',
          recent: 'Recently Added',
          artists: 'Artists',
          albums: 'Albums',
          songs: 'Songs',
          search: 'Search'
        },
        newPl: 'New Playlist',
        plName: 'Playlist name',
        untitled: 'Untitled Playlist {n}',
        menu: 'Menu',
        close: 'Close menu',
        back: 'Back to {p}'
      },
      player: {
        play: 'Play',
        pause: 'Pause',
        next: 'Next',
        prev: 'Previous',
        shuffle: 'Shuffle',
        repeat: ['Repeat off', 'Repeat all', 'Repeat one'],
        seek: 'Playback position',
        at: '{a} of {b}',
        volume: 'Volume',
        mute: 'Mute',
        unmute: 'Unmute',
        output: 'Sound output',
        outputs: [
          ['This computer', 'Built-in speakers'],
          ['Living room speaker', 'Wireless'],
          ['Majlis TV', 'Wireless'],
          ['Headphones', 'Bluetooth']
        ],
        lyrics: 'Lyrics',
        queue: 'Playing Next',
        love: 'Love',
        live: 'Live',
        onAir: 'On air',
        np: 'Now Playing',
        open: 'Open Now Playing',
        close: 'Close Now Playing',
        mini: 'Mini Player',
        full: 'Back to the full window'
      },
      kinds: {
        album: 'Album',
        ep: 'EP',
        pod: 'Podcast',
        pl: 'Playlist',
        mix: 'Mix',
        st: 'Radio station',
        artist: 'Artist',
        song: 'Song',
        genre: 'Genre',
        episode: 'Episode'
      },
      count: {
        songs: ['1 song', '2 songs', '{n} songs', '{n} songs'],
        minutes: ['1 minute', '2 minutes', '{n} minutes', '{n} minutes'],
        episodes: ['1 episode', '2 episodes', '{n} episodes', '{n} episodes'],
        albums: ['1 album', '2 albums', '{n} albums', '{n} albums']
      },
      min: '{n} min',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      date: '{m} {d}',
      listen: {
        top: 'Top Picks for You',
        tags: ['Made for you', 'New release', 'Live now'],
        recent: 'Recently Played',
        mixes: 'Made for You',
        updated: 'Updated every Sunday',
        prev: 'Scroll back',
        next: 'Scroll forward'
      },
      browse: {
        tag: 'Featured release',
        banners: ['Hadi Nasr is back after three years away', 'A night drive through the lights of the city'],
        newRel: 'New Releases',
        genres: 'Genres',
        pods: 'Podcasts We Love'
      },
      radio: {
        live: 'On Air Now',
        listen: 'Listen live',
        stations: 'Stations',
        note: 'Around the clock, hosted by the Maqam editors.'
      },
      library: {
        sortBy: 'Sort by',
        sorts: ['Title', 'Artist', 'Year'],
        empty: ['Your library is empty', 'Add albums from their pages to see them here.']
      },
      cols: ['Title', 'Artist', 'Album', 'Time', 'Options'],
      album: {
        play: 'Play',
        shuffle: 'Shuffle',
        add: 'Add to Library',
        inLib: 'In Library',
        released: 'Released {y}',
        more: 'More options',
        follow: 'Follow',
        following: 'Following',
        host: 'Hosted by {h}',
        latest: 'Play the latest episode'
      },
      artist: {
        top: 'Top Songs',
        albums: 'Albums',
        about: 'About',
        like: 'Similar Artists'
      },
      pl: {
        by: 'By you',
        empty: ['This playlist is empty', 'Add songs from the options key next to any song, then “Add to Playlist”.'],
        more: 'Playlist options'
      },
      row: {
        play: 'Play {t}',
        love: 'Love “{t}”',
        more: 'Options for “{t}”'
      },
      menu: {
        next: 'Play Next',
        later: 'Play Later',
        add: 'Add to Playlist',
        love: 'Love',
        unlove: 'Unlove',
        album: 'Go to Album',
        artist: 'Go to Artist',
        remove: 'Remove from Playlist',
        newPl: 'New Playlist',
        back: 'Back',
        lib: 'Add to Library',
        unlib: 'Remove from Library',
        copy: 'Copy Link',
        rename: 'Rename',
        del: 'Delete Playlist'
      },
      search: {
        groups: ['Top Result', 'Songs', 'Albums', 'Artists', 'Playlists', 'Podcasts'],
        none: ['No results for “{q}”', 'Try another word or check the spelling.'],
        start: 'Browse by Genre',
        tip: 'Search for an artist, a song, an album or a podcast.'
      },
      queue: {
        now: 'Now Playing',
        next: 'Playing Next',
        clear: 'Clear',
        up: 'Move “{t}” up',
        down: 'Move “{t}” down',
        remove: 'Remove “{t}”',
        empty: ['Nothing after this song', 'Choose “Play Next” from any song’s options to add it here.'],
        close: 'Close'
      },
      words: {
        none: ['Lyrics not available', 'The lyrics of this song have not been added yet.'],
        bare: ['Instrumental', 'This piece has no words: enjoy the music.'],
        live: ['Live radio', 'Lyrics are not available on live radio.'],
        pod: ['Podcast episode', 'A transcript of this episode is not available yet.']
      },
      toasts: {
        added: 'Added to “{p}”',
        already: 'Already in “{p}”',
        next: '“{t}” will play next',
        later: '“{t}” was added to the queue',
        created: 'Created “{p}”',
        renamed: 'Renamed to “{p}”',
        deleted: 'Deleted “{p}”',
        restored: 'Restored “{p}”',
        output: 'Now playing on {o}',
        lib: 'Added “{a}” to your library',
        unlib: 'Removed “{a}” from your library',
        copied: 'Copied the link to “{t}”',
        cleared: 'The queue was cleared',
        removed: 'Removed “{t}” from the queue',
        followed: 'You follow “{a}”',
        unfollowed: 'You no longer follow “{a}”',
        removedPl: 'Removed “{t}” from “{p}”',
        report: 'Thank you, we got your report and will look into it.',
        undo: 'Undo'
      },
      dialogs: {
        del: ['Delete “{p}”?', 'The playlist leaves your library; its songs stay where they are.', 'Cancel', 'Delete'],
        keys: [
          'Keyboard Shortcuts',
          [
            ['Space', 'Play or pause'],
            ['⌘ →', 'Next song'],
            ['⌘ ←', 'Previous song'],
            ['⌘ ↑ / ⌘ ↓', 'Volume up and down'],
            ['⌘ F', 'Search'],
            ['→ / ←', 'Move along the seek bar'],
            ['Esc', 'Close menus and windows']
          ],
          'Done'
        ],
        news: [
          'What’s New in Maqam',
          [
            'Lyrics that move with the song line by line; click a line to jump to it.',
            'A queue you reorder by dragging or with the arrow keys.',
            'A mini player that stays small on your desktop.'
          ],
          'Done'
        ]
      },
      menus: {
        file: ['File', 'New Playlist', 'Rename Playlist', 'Delete Playlist', 'Close Window'],
        edit: ['Edit', 'Undo', 'Copy Song Link', 'Select All', 'Find'],
        song: ['Song', 'Play', 'Pause', 'Next', 'Previous', 'Love', 'Go to Album', 'Go to Artist'],
        view: ['View', 'Sidebar', 'Mini Player', 'Lyrics', 'Playing Next'],
        controls: [
          'Controls',
          'Shuffle',
          'Repeat Off',
          'Repeat All',
          'Repeat One',
          'Increase Volume',
          'Decrease Volume',
          'Go to Current Song'
        ],
        window: ['Window', 'Minimize', 'Zoom', 'Maqam'],
        help: ['Help', 'Keyboard Shortcuts', 'What’s New in Maqam', 'Report a Problem']
      },
      genres: ['Pop', 'Indie Rock', 'Oud & Tarab', 'Electronic', 'Soul & Jazz', 'Hip-Hop', 'Folk', 'Orchestral'],
      playlists: ['Road Trip', 'Deep Focus', 'Thursday Night'],
      mixes: [
        ['Favorites Mix', 'Songs you keep coming back to'],
        ['Chill Mix', 'For an evening with no rush'],
        ['New Music Mix', 'New releases picked for you'],
        ['Get Up! Mix', 'A beat to lift your energy']
      ],
      mixWith: '{a}, {b} and more',
      stations: [
        ['Maqam Radio', 'Maqam Mornings with Sarah Al-Mutairi'],
        ['Oud Radio', 'Calm strings all day long'],
        ['Night Electronic', 'Beats for after midnight'],
        ['Khaleeji Today', 'The newest songs from the Gulf'],
        ['Calm', 'Music for focus and reading'],
        ['Arab Hip-Hop', 'Street voices from Riyadh to Rabat']
      ],
      artists: [
        [
          'Reem Al-Salem',
          'Contemporary Gulf pop',
          'A singer from Riyadh who blends Gulf melody with a modern pop beat, and writes most of her own lyrics.'
        ],
        [
          'Madar',
          'Indie rock band',
          'A Jeddah band formed in a small garage by the sea, known for long live shows and songs about roads and cities.'
        ],
        [
          'Ziyad Al-Shammari',
          'Oud player',
          'A player and composer from Hail who brings the classic maqamat back with a calm feel for everyday listening.'
        ],
        [
          'Sadeem',
          'Electronic producer',
          'A producer who builds his music from the sounds of cities at night: highways, airports and neon lights.'
        ],
        [
          'Lama Al-Otaibi',
          'Soul and jazz singer',
          'A warm voice that brings soul and jazz together with Arabic words about letters and small memories.'
        ],
        [
          'Al-Ofuq Ensemble',
          'Orchestra',
          'A young orchestra writing music inspired by the desert and the old caravan journeys.'
        ],
        [
          'Hadi Nasr',
          'Rapper',
          'Writes about the old neighborhood, ambition and hard work, over heavy beats with clear words.'
        ],
        ['Jood Al-Harbi', 'Folk singer', 'Sings with oud and guitar about old houses, markets and grandmothers.']
      ],
      albums: [
        {
          title: 'Riyadh Nights',
          note: 'An album about the city when the streets fall asleep and the windows stay lit, with a quiet sound and a close voice.',
          tracks: [
            'A City That Never Sleeps',
            'Riyadh Nights',
            'Dawn Coffee',
            'Voice Note',
            'Take It Slow',
            'North Star',
            'Until Morning'
          ]
        },
        {
          title: 'Coast Road',
          note: 'Loud guitars and open windows: songs written on drives between Jeddah and Yanbu.',
          tracks: ['Coast Road', 'Salt and Iron', 'Al-Balad', 'Last Wave', 'Red Light', 'Gulls']
        },
        {
          title: 'Dawn Maqamat',
          note: 'Six pieces for solo oud, recorded in the first hours of the morning.',
          tracks: ['Bayati Taqasim', 'Morning Hijaz', 'Nahawand Sama’i', 'Rast', 'Riyadh Longa', 'Evening Saba']
        },
        {
          title: 'Cities of Light',
          note: 'A night flight from takeoff to landing, between the lights of highways and airports.',
          tracks: ['Takeoff', 'Neon', 'Airport Road', 'Low Orbit', 'Afterglow', 'Landing']
        },
        {
          title: 'Unsent Letters',
          note: 'Songs Lama wrote as letters, each one for someone who never got it.',
          tracks: ['First Letter', 'Empty Seat', 'Blue', 'If You Knew', 'Rain in Jeddah', 'The Last One']
        },
        {
          title: 'Beyond the Dunes',
          note: 'An orchestral work in five movements about crossing the desert at night.',
          tracks: ['The Empty Quarter', 'Caravan', 'Oasis', 'Sandstorm', 'AlUla Stars']
        },
        {
          title: 'Ink & Asphalt',
          note: 'Hadi Nasr returns with an album about the neighborhood he grew up in and the road he chose.',
          tracks: ['First Line', 'Old Neighborhood', 'Streetlight', 'Heavy', 'Voice of the Block', 'Last Stop']
        },
        {
          title: 'Mud House',
          note: 'Warm songs on oud and guitar about childhood and old houses.',
          tracks: ['Mud House', 'Palm Tree', 'Thursday Market', 'Grandmother', 'Clouds', 'The Way Home']
        },
        {
          title: 'Second Sky',
          note: 'Reem Al-Salem’s first album, with her best-known song, “Your Laugh”.',
          tracks: ['Second Sky', 'Roses', 'Far Away', 'Your Laugh', 'A Promise']
        },
        {
          title: 'Static',
          note: 'Madar’s first release: four songs recorded in a single night.',
          tracks: ['Static', 'Ceiling Fan', 'Long Summer', 'Frequency']
        },
        {
          title: 'Behind the Mix',
          note: 'Weekly talks with music makers about everything you don’t hear in the song.',
          host: 'Sarah Al-Mutairi',
          tracks: [
            ['How does a song get made in a week?', 'We follow Madar from the first idea to the final recording.'],
            ['The oud player who studied engineering', 'Ziyad Al-Shammari on leaving the office for the stage.'],
            ['The home studio: where to start?', 'Simple tools, common mistakes and tips from working producers.'],
            ['What do producers listen to?', 'Sadeem shares his daily playlist and why he keeps going back to it.']
          ]
        },
        {
          title: 'Story of a Melody',
          note: 'Short stories about melodies we all know and how they were born.',
          host: 'Abdullah Al-Zahrani',
          tracks: [
            ['A melody born in a taxi', 'A tune written on a napkin on the way to the airport.'],
            ['Maqamat, simply', 'A quick guide to the best-known maqamat and how to hear them.'],
            ['Old wedding songs', 'A trip through wedding songs from Hejaz to Najd.']
          ]
        },
        {
          title: 'City Sounds',
          note: 'Field recordings from the streets and markets of Saudi cities.',
          host: 'Mona Al-Dosari',
          tracks: [
            ['Riyadh at six in the morning', 'The city before the rush: bakeries, mosques and quiet roads.'],
            ['The old markets of Jeddah', 'Sellers’ voices and the sea in the alleys of Al-Balad.'],
            ['The sea at Khobar', 'The corniche in the evening, the waves and the children laughing.']
          ]
        }
      ],
      lines: {
        1: [
          '♪',
          'Down the long road I walk, the lights ahead of me',
          'The Riyadh night is long, but it never wears me down',
          'I count the lit-up windows, one by one',
          'And ask each one: are you still waiting up for me?',
          'Riyadh nights',
          'Go by like a short dream',
          'Riyadh nights',
          'And my heart waits by the window',
          '♪',
          'The winter breeze drifts past the cafés',
          'Your voice on the phone is closer than close',
          'I say: tomorrow we’ll meet on the walkway',
          'And time just laughs: tomorrow is far away',
          'Riyadh nights',
          'Go by like a short dream',
          'Riyadh nights',
          'And my heart waits by the window',
          '♪'
        ],
        100: [
          '♪',
          'We rolled the windows down and left the city behind',
          'The sea beside us singing along',
          'No map, no plans, no questions',
          'Just the coast road and an old song',
          'Take us, road',
          'To where the waves fall asleep',
          'Take us, road',
          'And don’t bring us back before dawn',
          '♪',
          'Salt on the glass and the sun in our eyes',
          'My friend says: this is the best trip yet',
          'Take us, road',
          'And don’t bring us back before dawn'
        ],
        400: [
          '♪',
          'I wrote you my first letter on blue paper',
          'Then hid it in a drawer that never opens',
          'I said: maybe tomorrow I’ll be brave',
          'And tomorrow came, then another one',
          'This is my first letter',
          'It never reached you',
          'This is my first letter',
          'And I still know it by heart',
          '♪',
          'Maybe one day you’ll read it in a song',
          'And know it was for you',
          'From the very start'
        ]
      }
    }
  };

  /* ---------------------------------------------------------------- line drawings */

  // On a 24 grid like the kit's (stroke 1.8); the transport keys are filled, as on the real thing.
  var GL = {
    play: ['M7.5 4.8v14.4a.8.8 0 0 0 1.2.7l11.4-7.2a.8.8 0 0 0 0-1.4L8.7 4.1a.8.8 0 0 0-1.2.7z'],
    pause: ['M6.5 4.5h3.6v15H6.5z', 'M13.9 4.5h3.6v15h-3.6z'],
    next: ['M3.5 6v12l8.2-6z', 'M12 6v12l8.2-6z'],
    prev: ['M20.5 6v12l-8.2-6z', 'M12 6v12l-8.2-6z'],
    heartOn: ['M12 20.2s-7.6-4.6-7.6-10.1a4.3 4.3 0 0 1 7.6-2.8 4.3 4.3 0 0 1 7.6 2.8c0 5.5-7.6 10.1-7.6 10.1z'],
    dot: ['M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z'],
    shuffle: [
      'M3.5 7h3.2c2.1 0 3.4 1.1 4.5 3l1.6 2.9c1.1 2 2.5 3.1 4.6 3.1h3.1',
      'M3.5 17h3.2c1.3 0 2.3-.4 3.1-1.2',
      'M13.6 8.2c.8-.8 1.8-1.2 3.1-1.2h3.1',
      'M18 4.5L20.5 7 18 9.5',
      'M18 14.5l2.5 2.5-2.5 2.5'
    ],
    repeat: ['M17 3.5l3 3-3 3', 'M4 11.5v-1a4 4 0 0 1 4-4h12', 'M7 20.5l-3-3 3-3', 'M20 12.5v1a4 4 0 0 1-4 4H4'],
    repeatOne: [
      'M17 3.5l3 3-3 3',
      'M4 11.5v-1a4 4 0 0 1 4-4h12',
      'M7 20.5l-3-3 3-3',
      'M20 12.5v1a4 4 0 0 1-4 4H4',
      'M11 10.6l1.4-1v5'
    ],
    volume: ['M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z', 'M15.5 9.2a3.9 3.9 0 0 1 0 5.6', 'M18.2 6.6a7.6 7.6 0 0 1 0 10.8'],
    muted: ['M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z', 'M16 9.5l5 5', 'M21 9.5l-5 5'],
    output: [
      'M6.5 16.5H5a1.5 1.5 0 0 1-1.5-1.5V5.5A1.5 1.5 0 0 1 5 4h14a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5h-1.5',
      'M12 14l4.6 6H7.4z'
    ],
    lyrics: [
      'M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7.5l-5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z',
      'M9 9.5v2',
      'M12 8.5v4',
      'M15 9.5v2'
    ],
    queue: ['M4 6.5h16', 'M4 11.5h16', 'M4 16.5h9', 'M16 14.3l4.3 2.7-4.3 2.7z'],
    heart: ['M12 20.2s-7.6-4.6-7.6-10.1a4.3 4.3 0 0 1 7.6-2.8 4.3 4.3 0 0 1 7.6 2.8c0 5.5-7.6 10.1-7.6 10.1z'],
    more: ['M6 12h.01', 'M12 12h.01', 'M18 12h.01'],
    listen: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M10.2 8.8v6.4l5-3.2z'],
    browse: ['M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M13.5 13.5h6v6h-6z'],
    radio: [
      'M12 11.2a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z',
      'M8.6 8.6a4.8 4.8 0 0 0 0 6.8',
      'M15.4 8.6a4.8 4.8 0 0 1 0 6.8',
      'M5.8 5.8a8.8 8.8 0 0 0 0 12.4',
      'M18.2 5.8a8.8 8.8 0 0 1 0 12.4'
    ],
    recent: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 7.5V12l3 2'],
    mic: ['M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z', 'M6.5 11.5a5.5 5.5 0 0 0 11 0', 'M12 17v3.5'],
    album: ['M4.5 4.5h15v15h-15z', 'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', 'M12 12h.01'],
    note: [
      'M9 17.5V6l10-2v11.5',
      'M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
      'M19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'
    ],
    playlist: [
      'M4 6.5h11',
      'M4 11h11',
      'M4 15.5h6',
      'M17.5 17.5V8.2l3-.9',
      'M17.5 17.5a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0z'
    ],
    podcast: [
      'M12 10.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
      'M12 14.1v6.4',
      'M8.2 16a5.6 5.6 0 1 1 7.6 0',
      'M5.6 18.6a9.2 9.2 0 1 1 12.8 0'
    ],
    check: ['M5 12.5l4.4 4.4L19 7.4'],
    up: ['M12 19V5.5', 'M6.5 11l5.5-5.5 5.5 5.5'],
    down: ['M12 5v13.5', 'M6.5 13l5.5 5.5 5.5-5.5'],
    mini: ['M3.5 5.5h17v13h-17z', 'M12 12h6v4.5h-6z'],
    full: ['M3.5 5.5h17v13h-17z', 'M7 9h10', 'M7 12.5h10', 'M7 16h6'],
    pencil: ['M4.5 19.5l1-4.2L15.8 5a2 2 0 0 1 2.9 0l.3.3a2 2 0 0 1 0 2.9L8.7 18.5z', 'M14 6.8l3.2 3.2'],
    chevDown: ['M6 9.5l6 6 6-6'],
    laptop: ['M5.5 6h13v9h-13z', 'M3 18h18'],
    speaker: ['M7 3.5h10v17H7z', 'M12 13a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z', 'M12 7.5h.01'],
    tv: ['M3.5 5.5h17v11h-17z', 'M8.5 20h7', 'M12 16.5V20'],
    headphones: [
      'M4.5 15.5v-3.5a7.5 7.5 0 0 1 15 0v3.5',
      'M4.5 14.5h3v5h-1.5a1.5 1.5 0 0 1-1.5-1.5z',
      'M19.5 14.5h-3v5h1.5a1.5 1.5 0 0 0 1.5-1.5z'
    ],
    waves: ['M3 12h2', 'M7 8.5v7', 'M11 5v14', 'M15 8v8', 'M19 10.5v3'],
    share: ['M12 14.5V4', 'M8 7.5l4-4 4 4', 'M6.5 11H5.5v9h13v-9h-1']
  };
  var FILLED = { play: true, pause: true, next: true, prev: true, heartOn: true, dot: true };
  var THICK = { more: 3.2 };

  /* ---------------------------------------------------------------- helpers (no language) */

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  // A shuffle that gives the same order for the same seed (the tests read the queue).
  function mix(arr, seed) {
    var a = arr.slice();
    var x = (Math.abs(seed) * 9301 + 49297) % 233280;
    for (var i = a.length - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      var j = Math.floor((x / 233280) * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function albumIds(i) {
    var al = ALBUMS[i];
    return al
      ? al.times.map(function (d, t) {
          return i * 100 + t;
        })
      : [];
  }

  // For searching: no diacritics, one form of alef, ta marbuta and ya, lower case.
  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/[ً-ْٰـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[’'“”«»]/g, '')
      .trim();
  }

  // What the scene remembers between drawings (not the user's state): what was on screen, for the motion of
  // things that appear, the ticking clock, a drag in the queue, the seek bar under the pointer.
  var was = {};
  var ticker = null;
  var dragU = null;
  var seeking = false;
  var rootNode = null;

  function start() {
    var list = ALBUMS[0].times.map(function (d, t) {
      return { s: t, u: t + 1 };
    });
    return {
      view: { p: 'listen', id: null },
      hist: [],
      q: '',
      list: list,
      at: 1,
      pos: 41,
      playing: false,
      shuffle: false,
      repeat: 0,
      unshuf: null,
      seed: 7,
      uidN: list.length,
      vol: 70,
      muted: false,
      out: 0,
      panel: null,
      mini: false,
      side: true,
      np: false,
      drawer: false,
      love: { 1: true, 101: true, 203: true, 400: true, 600: true, 702: true, 801: true },
      playlists: [
        { id: 'p1', n: 0, name: null, u: null, songs: [100, 0, 601, 902, 5, 103, 704, 300] },
        { id: 'p2', n: 1, name: null, u: null, songs: [200, 301, 203, 503, 304, 202] },
        { id: 'p3', n: 2, name: null, u: null, songs: [1, 403, 802, 605, 6] }
      ],
      plN: 3,
      untN: 0,
      lib: [6, 0, 3, 4, 1, 2, 8, 7],
      recent: [
        { t: 'al', i: 0 },
        { t: 'mix', i: 1 },
        { t: 'al', i: 4 },
        { t: 'pl', id: 'p1' },
        { t: 'st', i: 0 },
        { t: 'al', i: 7 },
        { t: 'al', i: 2 },
        { t: 'al', i: 10 },
        { t: 'al', i: 3 }
      ],
      follow: { 10: true },
      sel: null,
      sort: { c: 'title', d: 1 },
      asort: 0,
      menu: null,
      pop: null,
      popK: null,
      dialog: null,
      creating: false,
      renaming: null,
      draft: '',
      toast: null,
      toastN: 0,
      undo: null,
      focus: null,
      opener: null,
      rail: {}
    };
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var live = ctx.live;
    var rtl = ctx.lang === 'ar';
    var P = T.player;
    var keyed = {};
    var rails = [];
    var placed = []; // menus and popovers placed next to their key once on screen
    var desk = null;
    var win = null;
    // The identity's desktop app shell (ctx.desk, add-ons batch 7, part B2): a Mac (today's look), Windows or the
    // neutral look; its parts (the sidebar, the toolbar's names, density, the tray window, notifications).
    var DK = ctx.desk;
    var PT = DK.parts;
    var onWin = DK.platform === 'windows';

    tidy();
    // The sidebar as the shell says (none: hidden until View › Sidebar shows it), then as the user leaves it.
    if (S.sideShell !== PT.sidebar) {
      S.sideShell = PT.sidebar;
      S.side = PT.sidebar !== 'none';
    }

    /* ---------- small builders ---------- */

    function b(cls, k, text, on, attrs) {
      var n = el('button', cls, text == null ? null : text);
      n.type = 'button';
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function g(name) {
      if (!GL[name]) return H.devices ? H.devices.glyph(name, 'mu-g') : el('span', 'mu-g');
      var span = el('span', 'mu-g');
      span.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      GL[name].forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        if (FILLED[name]) p.setAttribute('fill', 'currentColor');
        else {
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', String(THICK[name] || 1.8));
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
        }
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    // An icon-only key: named for screen readers, with the same words as its tooltip.
    function ib(cls, k, name, label, on, attrs) {
      var n = b('mu-ib' + (cls ? ' ' + cls : ''), k, null, on, attrs);
      n.setAttribute('aria-label', label);
      n.title = label;
      n.appendChild(g(name));
      return n;
    }
    function primary(label, k, on) {
      var n = ctx.button(label);
      n.setAttribute('data-k', k);
      keyed[k] = n;
      n.addEventListener('click', on);
      return n;
    }
    function soft(name, label, k, on) {
      var n = b('mu-soft', k, null, on);
      n.appendChild(g(name));
      n.appendChild(el('span', null, label));
      return n;
    }
    function sec(title, extra) {
      var s = el('section', 'mu-sec');
      var h = el('div', 'mu-sec-head');
      h.appendChild(el('h2', null, title));
      if (extra) h.appendChild(extra);
      s.appendChild(h);
      return s;
    }
    function empty(words, glyph) {
      var box = el('div', 'mu-empty');
      box.appendChild(g(glyph || 'note'));
      box.appendChild(el('strong', null, words[0]));
      box.appendChild(el('span', null, words[1]));
      return box;
    }
    function two() {
      return { minimumIntegerDigits: 2, useGrouping: false };
    }
    function clock(sec) {
      sec = Math.max(0, Math.floor(sec));
      var h = Math.floor(sec / 3600);
      var m = Math.floor((sec % 3600) / 60);
      var s = sec % 60;
      return (h ? ctx.num(h) + ':' + ctx.num(m, two()) : ctx.num(m)) + ':' + ctx.num(s, two());
    }
    function plural(forms, n) {
      var f = n === 1 ? forms[0] : n === 2 ? forms[1] : n % 100 >= 3 && n % 100 <= 10 ? forms[2] : forms[3];
      return fill(f, { n: ctx.num(n) });
    }
    function minutes(sec) {
      return plural(T.count.minutes, Math.max(1, Math.round(sec / 60)));
    }
    function year(y) {
      return ctx.num(y, { useGrouping: false });
    }
    function sum(ids) {
      return ids.reduce(function (t, id) {
        var s = song(id);
        return t + (s ? s.dur : 0);
      }, 0);
    }
    function reduced() {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) {
        return false;
      }
    }

    /* ---------- the catalog in this language ---------- */

    function song(id) {
      var a = Math.floor(id / 100);
      var t = id % 100;
      var al = ALBUMS[a];
      if (!al || t >= al.times.length) return null;
      var tx = T.albums[a];
      return {
        id: id,
        a: a,
        t: t,
        title: al.pod ? tx.tracks[t][0] : tx.tracks[t],
        who: al.pod ? tx.host : T.artists[al.artist][0],
        artist: al.pod ? -1 : al.artist,
        album: tx.title,
        dur: al.times[t],
        art: al.art,
        pod: !!al.pod,
        bare: !!al.bare
      };
    }
    function info(e) {
      if (!e) return null;
      if (e.r != null) {
        var st = T.stations[e.r];
        return { live: true, r: e.r, id: -1, a: -1, artist: -1, title: st[0], who: st[1], album: T.kinds.st, dur: 0 };
      }
      return song(e.s);
    }
    function plById(id) {
      for (var i = 0; i < S.playlists.length; i++) if (S.playlists[i].id === id) return S.playlists[i];
      return null;
    }
    function plName(p) {
      if (!p) return '';
      if (p.name) return p.name;
      if (p.n != null) return T.playlists[p.n];
      return fill(T.nav.untitled, { n: ctx.num(p.u || 1) });
    }
    function mixIds(i) {
      return MIXES[i].slice();
    }
    function inLib(i) {
      return S.lib.indexOf(i) !== -1;
    }
    function libSongs() {
      var out = [];
      S.lib.forEach(function (i) {
        if (!ALBUMS[i].pod) out = out.concat(albumIds(i));
      });
      return out;
    }
    function artistAlbums(a) {
      return MUSIC.filter(function (i) {
        return ALBUMS[i].artist === a;
      }).sort(function (x, y) {
        return ALBUMS[y].year - ALBUMS[x].year;
      });
    }
    function artistTop(a) {
      var out = [];
      artistAlbums(a).forEach(function (i) {
        out = out.concat(albumIds(i).slice(0, 3));
      });
      return out.slice(0, 6);
    }
    function mixSub(i) {
      var who = [];
      MIXES[i].forEach(function (id) {
        var s = song(id);
        if (s && who.indexOf(s.who) === -1) who.push(s.who);
      });
      return fill(T.mixWith, { a: who[0], b: who[1] });
    }
    function refKey(r) {
      return r.t + '-' + (r.t === 'pl' ? r.id : r.i);
    }
    function viewTitle(v) {
      if (!v) return '';
      if (T.nav.pages[v.p]) return T.nav.pages[v.p];
      if (v.p === 'al') return T.albums[v.id].title;
      if (v.p === 'artist') return T.artists[v.id][0];
      if (v.p === 'pl') return plName(plById(v.id));
      if (v.p === 'mix') return T.mixes[v.id][0];
      if (v.p === 'genre') return T.genres[v.id];
      return '';
    }

    // The state as drawn: a playlist that is gone leaves its page, the place in the queue stays in it.
    function tidy() {
      if (!S.list.length) {
        S.uidN += 1;
        S.list = [{ s: 1, u: S.uidN }];
        S.at = 0;
      }
      S.at = Math.max(0, Math.min(S.at, S.list.length - 1));
      if (S.view.p === 'pl' && !plById(S.view.id)) S.view = { p: 'listen', id: null };
      S.hist = S.hist.filter(function (v) {
        return v.p !== 'pl' || plById(v.id);
      });
      S.recent = S.recent.filter(function (r) {
        return r.t !== 'pl' || plById(r.id);
      });
      if (S.renaming && !plById(S.renaming.id)) S.renaming = null;
    }

    var cur = S.list[S.at];
    var now = info(cur);
    var nowId = now && !now.live ? now.id : -1;

    /* ---------- state changes ---------- */

    function toast(k, v, undo, patch) {
      var id = S.toastN + 1;
      patch = patch || {};
      patch.toast = { k: k, v: v || {}, id: id, undo: !!undo };
      patch.toastN = id;
      ctx.set(patch);
      ctx.later(undo ? 6500 : 3400, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    // A change of place closes what was open over the page (unless the change says otherwise).
    function calm(patch) {
      var shut = { menu: null, pop: null, drawer: false, np: false, sel: null };
      Object.keys(shut).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(patch, k)) patch[k] = shut[k];
      });
      return patch;
    }
    function go(p, id, push) {
      var patch = calm({ view: { p: p, id: id == null ? null : id } });
      patch.hist = push ? S.hist.concat([S.view]).slice(-20) : [];
      if (!push && p !== 'search') patch.q = '';
      ctx.set(patch);
    }
    function back() {
      var hist = S.hist.slice();
      var v = hist.pop();
      if (!v) return;
      var patch = calm({ view: v, hist: hist });
      if (S.view.p === 'search') patch.q = '';
      ctx.set(patch);
    }
    function openRef(r) {
      if (r.t === 'st') playStation(r.i);
      else go(r.t, r.t === 'pl' ? r.id : r.i, true);
    }
    function remember(r) {
      if (!r) return S.recent;
      var key = refKey(r);
      return [r]
        .concat(
          S.recent.filter(function (x) {
            return refKey(x) !== key;
          })
        )
        .slice(0, 12);
    }
    function playIds(ids, index, r, patch) {
      if (!ids.length) return;
      var n = S.uidN;
      var list = ids.map(function (id) {
        n += 1;
        return { s: id, u: n };
      });
      var at = Math.max(0, Math.min(index || 0, list.length - 1));
      var unshuf = null;
      var shuffle = patch && patch.shuffle != null ? patch.shuffle : S.shuffle;
      if (shuffle && list.length > 1) {
        unshuf = list.slice();
        var first = list[at];
        list = [first].concat(
          mix(
            list.filter(function (e, i) {
              return i !== at;
            }),
            S.seed
          )
        );
        at = 0;
      }
      patch = patch || {};
      patch.list = list;
      patch.at = at;
      patch.pos = 0;
      patch.playing = true;
      patch.uidN = n;
      patch.unshuf = unshuf;
      patch.seed = S.seed + 1;
      patch.recent = remember(r);
      ctx.set(patch);
    }
    function shufflePlay(ids, r) {
      var order = mix(
        ids.map(function (x, i) {
          return i;
        }),
        S.seed
      );
      playIds(ids, order[0], r, { shuffle: true });
    }
    function playStation(i) {
      var n = S.uidN + 1;
      ctx.set({
        list: [{ r: i, u: n }],
        at: 0,
        pos: 0,
        playing: true,
        uidN: n,
        unshuf: null,
        recent: remember({ t: 'st', i: i })
      });
    }
    function toggle() {
      ctx.set({ playing: !S.playing });
    }
    function canNext() {
      return !!now && !now.live && (S.at < S.list.length - 1 || S.repeat === 1);
    }
    function canPrev() {
      return !!now && !now.live;
    }
    function next(auto) {
      if (!now || now.live) return;
      var to = -1;
      if (auto && S.repeat === 2) ctx.set({ pos: 0 });
      else if (S.at < S.list.length - 1) ctx.set({ at: (to = S.at + 1), pos: 0 });
      else if (S.repeat === 1) ctx.set({ at: (to = 0), pos: 0 });
      else ctx.set({ pos: 0, playing: false });
      // A song that comes on its own while the window is away (in the dock, closed) or small (the mini player): the
      // system's notification says what plays now (the shell's notify part; none: nothing).
      var away = S.mini || S.dvWin === 'min' || S.dvWin === 'closed';
      var comes = auto && to !== -1 ? info(S.list[to]) : null;
      if (comes && away) DK.notify({ title: comes.title, body: comes.who });
    }
    function prev() {
      if (!now || now.live) return;
      if (S.pos > 3) ctx.set({ pos: 0 });
      else if (S.at > 0) ctx.set({ at: S.at - 1, pos: 0 });
      else if (S.repeat === 1) ctx.set({ at: S.list.length - 1, pos: 0 });
      else ctx.set({ pos: 0 });
    }
    function setShuffle(on) {
      if (on === S.shuffle) return;
      var head = S.list.slice(0, S.at + 1);
      var rest = S.list.slice(S.at + 1);
      if (on)
        ctx.set({ shuffle: true, unshuf: S.list.slice(), list: head.concat(mix(rest, S.seed)), seed: S.seed + 1 });
      else {
        var order = S.unshuf || [];
        var place = function (e) {
          for (var i = 0; i < order.length; i++) if (order[i].u === e.u) return i;
          return 1e6;
        };
        rest.sort(function (x, y) {
          return place(x) - place(y);
        });
        ctx.set({ shuffle: false, unshuf: null, list: head.concat(rest) });
      }
    }
    function setRepeat(r) {
      ctx.set({ repeat: r });
    }
    function seekTo(sec) {
      if (!now || now.live) return;
      ctx.set({ pos: Math.max(0, Math.min(now.dur - 1, sec)) });
    }
    function setVol(v) {
      ctx.set({ vol: Math.max(0, Math.min(100, Math.round(v))), muted: false });
    }
    function entries(ids) {
      var n = S.uidN;
      var list = ids.map(function (id) {
        n += 1;
        return { s: id, u: n };
      });
      return { list: list, n: n };
    }
    function playNext(ids, what) {
      var add = entries(ids);
      var list = S.list.slice();
      Array.prototype.splice.apply(list, [S.at + 1, 0].concat(add.list));
      toast('next', what, false, { list: list, uidN: add.n });
    }
    function playLater(ids, what) {
      var add = entries(ids);
      toast('later', what, false, { list: S.list.concat(add.list), uidN: add.n });
    }
    function qIndex(u) {
      for (var i = 0; i < S.list.length; i++) if (S.list[i].u === u) return i;
      return -1;
    }
    function moveQ(u, d, keyBase) {
      var i = qIndex(u);
      var j = i + d;
      if (i <= S.at || j <= S.at || j >= S.list.length) return;
      var list = S.list.slice();
      var e = list.splice(i, 1)[0];
      list.splice(j, 0, e);
      var patch = { list: list };
      // At the first or last place the key that moved it is off: the other one takes the focus.
      if (j === S.at + 1 && d < 0) patch.focus = keyBase + 'dn-' + u;
      if (j === list.length - 1 && d > 0) patch.focus = keyBase + 'up-' + u;
      ctx.set(patch);
    }
    function dropQ(u, beforeU) {
      var i = qIndex(u);
      if (i <= S.at || u === beforeU) return;
      var list = S.list.slice();
      var e = list.splice(i, 1)[0];
      var j = beforeU == null ? list.length : -1;
      if (beforeU != null)
        for (var x = 0; x < list.length; x++)
          if (list[x].u === beforeU) {
            j = x;
            break;
          }
      if (j < 0 || j <= S.at) j = S.at + 1;
      list.splice(j, 0, e);
      ctx.set({ list: list });
    }
    function removeQ(u, keyBase) {
      var i = qIndex(u);
      if (i <= S.at) return;
      var e = S.list[i];
      var list = S.list.slice();
      list.splice(i, 1);
      var j = list[i] ? i : i - 1;
      var focus = j > S.at ? keyBase + 'rm-' + list[j].u : 'side-close';
      toast('removed', { t: e.s }, false, { list: list, focus: focus });
    }
    function clearQ() {
      toast('cleared', null, false, { list: S.list.slice(0, S.at + 1) });
    }
    function jumpQ(u) {
      var i = qIndex(u);
      if (i < 0) return;
      ctx.set({ at: i, pos: 0, playing: true });
    }
    function toggleLove(id) {
      var love = Object.assign({}, S.love);
      if (love[id]) delete love[id];
      else love[id] = true;
      ctx.set({ love: love });
    }
    function toggleLib(i) {
      var on = inLib(i);
      var lib = on
        ? S.lib.filter(function (x) {
            return x !== i;
          })
        : [i].concat(S.lib);
      toast(on ? 'unlib' : 'lib', { a: i }, false, { lib: lib });
    }
    function toggleFollow(i) {
      var follow = Object.assign({}, S.follow);
      var on = !!follow[i];
      if (on) delete follow[i];
      else follow[i] = true;
      toast(on ? 'unfollowed' : 'followed', { a: i }, false, { follow: follow });
    }
    function setOutput(i) {
      toast('output', { o: i }, false, { out: i, pop: null, focus: S.popK });
    }
    function addToPl(plId, ids) {
      var p = plById(plId);
      if (!p) return;
      var fresh = ids.filter(function (id) {
        return p.songs.indexOf(id) === -1;
      });
      if (!fresh.length) {
        toast('already', { p: plId });
        return;
      }
      var lists = S.playlists.map(function (x) {
        return x.id === plId ? Object.assign({}, x, { songs: x.songs.concat(fresh) }) : x;
      });
      toast('added', { p: plId }, false, { playlists: lists });
    }
    function removeFromPl(plId, id) {
      var lists = S.playlists.map(function (x) {
        return x.id === plId
          ? Object.assign({}, x, {
              songs: x.songs.filter(function (s) {
                return s !== id;
              })
            })
          : x;
      });
      toast('removedPl', { t: id, p: plId }, false, { playlists: lists });
    }
    // A narrow preview (the kit's 34rem): the sidebar is hidden there and its content opens in a drawer.
    function narrow() {
      if (!desk || !desk.offsetWidth) return false;
      var rem;
      try {
        rem = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
      } catch (e) {
        rem = 16;
      }
      return desk.offsetWidth <= 34 * rem;
    }
    function sidebarShown() {
      return !!S.side && !narrow();
    }
    // A new playlist: its name is typed in place in the sidebar (or the drawer on a narrow preview).
    function startCreate(withIds) {
      var at = narrow() ? 'dr' : 'sb';
      ctx.set(
        calm({
          creating: at,
          renaming: null,
          draft: '',
          pending: withIds || null,
          drawer: at === 'dr',
          side: true,
          focus: 'pl-new-' + at
        })
      );
    }
    function commitCreate(v) {
      var name = String(v || '').trim();
      var id = 'p' + (S.plN + 1);
      var u = name ? null : S.untN + 1;
      var p = { id: id, n: null, name: name || null, u: u, songs: (S.pending || []).slice() };
      var patch = calm({
        playlists: S.playlists.concat([p]),
        plN: S.plN + 1,
        untN: u || S.untN,
        creating: false,
        draft: '',
        pending: null,
        view: { p: 'pl', id: id },
        hist: []
      });
      toast(p.songs.length ? 'added' : 'created', { p: id }, false, patch);
    }
    function startRename(id, at) {
      var p = plById(id);
      if (!p) return;
      if (at !== 'head' && !sidebarShown()) at = 'head';
      ctx.set(calm({ renaming: { id: id, at: at }, creating: false, draft: plName(p), focus: 'pl-edit-' + at }));
    }
    function commitRename(v) {
      var r = S.renaming;
      if (!r) return;
      var name = String(v || '').trim();
      var p = plById(r.id);
      if (!name || !p || name === plName(p)) {
        ctx.set({ renaming: null, draft: '' });
        return;
      }
      var lists = S.playlists.map(function (x) {
        return x.id === r.id ? Object.assign({}, x, { name: name }) : x;
      });
      toast('renamed', { p: r.id }, false, { playlists: lists, renaming: null, draft: '' });
    }
    function askDelete(id, opener) {
      ctx.set(calm({ dialog: { t: 'del', id: id }, focus: 'dlg-cancel', opener: opener || null }));
    }
    function confirmDelete(id) {
      var i = -1;
      S.playlists.forEach(function (p, x) {
        if (p.id === id) i = x;
      });
      if (i < 0) return;
      var copy = Object.assign({}, S.playlists[i]);
      var patch = {
        playlists: S.playlists.filter(function (p) {
          return p.id !== id;
        }),
        dialog: null,
        undo: { pl: copy, at: i },
        focus: null
      };
      if (S.view.p === 'pl' && S.view.id === id) {
        patch.view = { p: 'recent', id: null };
        patch.hist = [];
      }
      toast('deleted', { pl: copy }, true, patch);
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      var lists = S.playlists.slice();
      lists.splice(Math.min(u.at, lists.length), 0, u.pl);
      toast('restored', { p: u.pl.id }, false, { playlists: lists, undo: null });
    }
    function find() {
      if (sidebarShown()) ctx.set(calm({ focus: 'q' }));
      else {
        var patch = calm({ focus: 'q2' });
        if (S.view.p !== 'search') {
          patch.view = { p: 'search', id: null };
          patch.hist = S.hist.concat([S.view]);
        }
        ctx.set(patch);
      }
    }
    function search(v) {
      if (S.view.p === 'search') ctx.set({ q: v });
      else if (v.trim()) ctx.set(calm({ q: v, view: { p: 'search', id: null }, hist: S.hist.concat([S.view]) }));
      else ctx.set({ q: v });
    }
    function clearSearch(focusK) {
      if (S.view.p === 'search' && S.hist.length) {
        var hist = S.hist.slice();
        var v = hist.pop();
        ctx.set(calm({ q: '', view: v, hist: hist, focus: focusK }));
      } else ctx.set({ q: '', focus: focusK });
    }
    function goCurrent() {
      if (!now) return;
      if (now.live) go('radio', null, false);
      else {
        var patch = calm({ view: { p: 'al', id: now.a }, hist: S.hist.concat([S.view]).slice(-20) });
        patch.sel = now.id;
        patch.focus = 'tr-' + now.id;
        ctx.set(patch);
      }
    }
    function openMenu(m) {
      if (S.menu && S.menu.k === m.k) {
        ctx.set({ menu: null, focus: m.k });
        return;
      }
      m.sub = false;
      var first = { song: 'mm-next', album: 'mm-next', pl: 'mm-rename' }[m.kind];
      ctx.set({ menu: m, pop: null, focus: first });
    }
    function openPop(k) {
      if (S.pop === 'out' && S.popK === k) ctx.set({ pop: null, focus: k });
      else ctx.set({ pop: 'out', popK: k, menu: null, focus: 'out-' + S.out });
    }
    function togglePanel(name, focusK) {
      var patch = { panel: S.panel === name ? null : name, menu: null, pop: null, np: false };
      if (focusK) patch.focus = focusK;
      ctx.set(patch);
    }
    // Esc closes what is on top.
    function closeTop() {
      if (S.dialog) {
        ctx.set({ dialog: null, focus: S.opener });
        return true;
      }
      if (S.menu) {
        if (S.menu.sub) ctx.set({ menu: Object.assign({}, S.menu, { sub: false }), focus: 'mm-add' });
        else ctx.set({ menu: null, focus: S.menu.k });
        return true;
      }
      if (S.pop) {
        ctx.set({ pop: null, focus: S.popK });
        return true;
      }
      if (S.drawer) {
        ctx.set({ drawer: false, creating: S.creating === 'dr' ? false : S.creating, focus: 'tb-menu' });
        return true;
      }
      if (S.np) {
        ctx.set({ np: false, focus: 'bp-open' });
        return true;
      }
      return false;
    }

    /* ---------- art ---------- */

    function art(style, cls) {
      var a = el('span', 'mu-art' + (cls ? ' ' + cls : ''));
      a.setAttribute('data-art', style);
      a.setAttribute('aria-hidden', 'true');
      return a;
    }
    function artFor(r, cls) {
      var a;
      if (r.t === 'al') {
        a = art(ALBUMS[r.i].art, cls);
        if (ALBUMS[r.i].pod) a.appendChild(g(['mic', 'note', 'waves'][r.i - 10]));
      } else if (r.t === 'mix') {
        a = art('m' + r.i, cls);
        var words = el('span', 'mu-art-words');
        words.appendChild(el('small', null, T.kinds.mix));
        words.appendChild(el('strong', null, T.mixes[r.i][0]));
        a.appendChild(words);
      } else if (r.t === 'st') {
        a = art(STATIONS[r.i], cls);
        a.appendChild(g('radio'));
        var name = el('span', 'mu-art-words');
        name.appendChild(el('strong', null, T.stations[r.i][0]));
        a.appendChild(name);
      } else if (r.t === 'artist') {
        a = art(ARTISTS[r.i].art, 'mu-art--round' + (cls ? ' ' + cls : ''));
        a.appendChild(el('span', 'mu-art-letter', T.artists[r.i][0].replace(/^(ال|Al-)/, '').charAt(0)));
      } else if (r.t === 'genre') {
        a = art(GENRE_ART[r.i], cls);
      } else {
        var p = plById(r.id);
        var arts = [];
        (p ? p.songs : []).forEach(function (id) {
          var s = song(id);
          if (s && arts.indexOf(s.art) === -1) arts.push(s.art);
        });
        a = art(arts.length ? 'grid' : 'blank', cls);
        if (arts.length >= 4)
          arts.slice(0, 4).forEach(function (st) {
            a.appendChild(art(st, 'mu-art--tile'));
          });
        else if (arts.length) {
          a.setAttribute('data-art', arts[0]);
        } else a.appendChild(g('playlist'));
      }
      return a;
    }
    function songArt(s, cls) {
      if (!s) return art('blank', cls);
      if (s.live) return artFor({ t: 'st', i: s.r }, cls);
      return artFor({ t: 'al', i: s.a }, cls);
    }
    function eq() {
      var e = el('span', 'mu-eq');
      e.setAttribute('aria-hidden', 'true');
      e.setAttribute('data-on', String(!!S.playing));
      for (var i = 0; i < 4; i++) e.appendChild(el('span'));
      return e;
    }

    /* ---------- the player's parts (toolbar, bottom bar, now playing, mini player) ---------- */

    function playKey(k, cls) {
      return ib(
        'mu-play' + (cls ? ' ' + cls : ''),
        k,
        S.playing ? 'pause' : 'play',
        S.playing ? P.pause : P.play,
        toggle
      );
    }
    function transport(kp, full) {
      var box = el('div', 'mu-transport');
      box.setAttribute('dir', 'ltr');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', P.np);
      if (full !== false) {
        var sh = ib('mu-toggle', kp + 'shuffle', 'shuffle', P.shuffle, function () {
          setShuffle(!S.shuffle);
        });
        sh.setAttribute('aria-pressed', String(S.shuffle));
        if (now && now.live) sh.disabled = true;
        box.appendChild(sh);
      }
      var pv = ib(null, kp + 'prev', 'prev', P.prev, prev);
      pv.disabled = !canPrev();
      box.appendChild(pv);
      box.appendChild(playKey(kp + 'play'));
      var nx = ib(null, kp + 'next', 'next', P.next, function () {
        next(false);
      });
      nx.disabled = !canNext();
      box.appendChild(nx);
      if (full !== false) {
        var rp = ib(
          'mu-toggle',
          kp + 'repeat',
          S.repeat === 2 ? 'repeatOne' : 'repeat',
          P.repeat[S.repeat],
          function () {
            setRepeat((S.repeat + 1) % 3);
          }
        );
        rp.setAttribute('aria-pressed', String(S.repeat > 0));
        rp.setAttribute('data-mode', ['off', 'all', 'one'][S.repeat]);
        if (now && now.live) rp.disabled = true;
        box.appendChild(rp);
      }
      return box;
    }
    function rangeFill(input, share) {
      var pct = Math.max(0, Math.min(100, share * 100));
      input.style.backgroundSize = pct.toFixed(2) + '% 4px, 100% 4px';
    }
    function seekBar(k) {
      var d = now ? now.dur : 0;
      var row = el('div', 'mu-seek');
      row.setAttribute('dir', 'ltr');
      var e1 = el('span', 'mu-time', clock(S.pos));
      e1.setAttribute('data-mu', 'el');
      row.appendChild(e1);
      var r = el('input', 'mu-range');
      r.type = 'range';
      r.setAttribute('data-k', k);
      r.setAttribute('data-mu', 'seek');
      r.setAttribute('aria-label', P.seek);
      keyed[k] = r;
      if (!now || now.live) {
        r.min = '0';
        r.max = '1';
        r.value = '1';
        r.disabled = true;
        rangeFill(r, now && now.live ? 1 : 0);
      } else {
        r.min = '0';
        r.max = String(d);
        r.step = '1';
        r.value = String(Math.floor(S.pos));
        r.setAttribute('aria-valuetext', fill(P.at, { a: clock(S.pos), b: clock(d) }));
        rangeFill(r, S.pos / d);
        r.addEventListener('pointerdown', function () {
          seeking = true;
        });
        r.addEventListener('input', function () {
          seeking = true;
          ctx.keep({ pos: Number(r.value) });
          paint();
        });
        r.addEventListener('change', function () {
          seeking = false;
          seekTo(Number(r.value));
        });
        r.addEventListener('pointerup', function () {
          seeking = false;
        });
        r.addEventListener('keydown', function (e) {
          var step = {
            ArrowRight: SEEK_STEP,
            ArrowUp: SEEK_STEP,
            ArrowLeft: -SEEK_STEP,
            ArrowDown: -SEEK_STEP,
            PageUp: 30,
            PageDown: -30
          }[e.key];
          if (e.key === 'Home') step = -S.pos;
          if (e.key === 'End') step = d;
          if (step == null || e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          seekTo(Math.floor(S.pos) + step);
        });
      }
      row.appendChild(r);
      var e2 = el('span', 'mu-time mu-time--end', now && now.live ? P.live : '−' + clock(d - Math.floor(S.pos)));
      if (now && now.live) e2.classList.add('mu-live');
      else e2.setAttribute('data-mu', 'rm');
      row.appendChild(e2);
      return row;
    }
    function volume(kp) {
      var box = el('div', 'mu-vol');
      box.setAttribute('dir', 'ltr');
      var off = S.muted || S.vol === 0;
      box.appendChild(
        ib(null, kp + 'mute', off ? 'muted' : 'volume', off ? P.unmute : P.mute, function () {
          ctx.set({ muted: !S.muted });
        })
      );
      var r = el('input', 'mu-range mu-range--vol');
      r.type = 'range';
      r.min = '0';
      r.max = '100';
      r.step = '5';
      r.value = String(S.muted ? 0 : S.vol);
      r.setAttribute('data-k', kp + 'vol');
      r.setAttribute('aria-label', P.volume);
      r.setAttribute('aria-valuetext', ctx.num((S.muted ? 0 : S.vol) / 100, { style: 'percent' }));
      rangeFill(r, (S.muted ? 0 : S.vol) / 100);
      r.addEventListener('input', function () {
        rangeFill(r, Number(r.value) / 100);
      });
      r.addEventListener('change', function () {
        setVol(Number(r.value));
      });
      box.appendChild(r);
      return box;
    }
    function outKey(k) {
      var o = ib('mu-out', k, 'output', P.output, function () {
        openPop(k);
      });
      o.setAttribute('aria-haspopup', 'menu');
      o.setAttribute('aria-expanded', String(S.pop === 'out' && S.popK === k));
      o.setAttribute('aria-pressed', String(S.out !== 0));
      return o;
    }
    function panelKeys(kp) {
      var box = el('div', 'mu-panel-keys');
      var ly = ib('mu-toggle', kp + 'ly', 'lyrics', P.lyrics, function () {
        togglePanel('lyrics');
      });
      ly.setAttribute('aria-pressed', String(S.panel === 'lyrics'));
      var qu = ib('mu-toggle', kp + 'qu', 'queue', P.queue, function () {
        togglePanel('queue');
      });
      qu.setAttribute('aria-pressed', String(S.panel === 'queue'));
      box.appendChild(ly);
      box.appendChild(qu);
      return box;
    }
    function loveKey(k) {
      if (!now || now.live) return null;
      var on = !!S.love[now.id];
      var h = ib(
        'mu-heart mu-heart--lcd',
        k,
        on ? 'heartOn' : 'heart',
        fill(T.row.love, { t: now.title }),
        function () {
          toggleLove(now.id);
        }
      );
      h.setAttribute('aria-pressed', String(on));
      return h;
    }

    function toolbar() {
      var tb = el('div', 'mu-tb');
      // A narrow preview: the menu key (the sidebar as a drawer), the page's name, search.
      var nav = el('div', 'mu-tb-nav');
      var menuKey = ib(null, 'tb-menu', 'menu', T.nav.menu, function () {
        ctx.set(calm({ drawer: !S.drawer, focus: S.drawer ? 'tb-menu' : 'dr-listen' }));
      });
      menuKey.setAttribute('aria-expanded', String(!!S.drawer));
      nav.appendChild(menuKey);
      nav.appendChild(el('span', 'mu-tb-title', S.view.p === 'search' ? T.nav.pages.search : viewTitle(S.view)));
      nav.appendChild(ib(null, 'tb-search', 'search', T.nav.search, find));
      tb.appendChild(nav);

      tb.appendChild(transport(''));
      var lcd = el('div', 'mu-lcd');
      var artKey = b('mu-lcd-art', 'lcd-art', null, goCurrent, { 'aria-label': P.np + ': ' + (now ? now.title : '') });
      artKey.title = T.menus.controls[7];
      artKey.appendChild(songArt(now, 'mu-art--thumb'));
      lcd.appendChild(artKey);
      var text = el('div', 'mu-lcd-text');
      var line = el('div', 'mu-lcd-line');
      var title = b('mu-lcd-title', 'lcd-title', now ? now.title : '', goCurrent);
      line.appendChild(title);
      var love = loveKey('lcd-love');
      if (love) line.appendChild(love);
      text.appendChild(line);
      var who = el('div', 'mu-lcd-who');
      if (now && now.artist >= 0)
        who.appendChild(
          b('mu-link', 'lcd-artist', now.who, function () {
            go('artist', now.artist, true);
          })
        );
      else who.appendChild(el('span', null, now ? now.who : ''));
      if (now) {
        who.appendChild(el('span', 'mu-dot', ' — '));
        who.appendChild(el('span', 'mu-lcd-album', now.album));
      }
      text.appendChild(who);
      text.appendChild(seekBar('seek'));
      lcd.appendChild(text);
      tb.appendChild(lcd);

      var end = el('div', 'mu-tb-end');
      end.appendChild(volume(''));
      end.appendChild(outKey('out-key'));
      end.appendChild(panelKeys(''));
      tb.appendChild(end);
      return tb;
    }

    function bottomBar() {
      var bar = el('div', 'mu-bottom');
      var line = el('span', 'mu-bp-line');
      line.setAttribute('dir', 'ltr');
      var fillN = el('span');
      fillN.setAttribute('data-mu', 'bar');
      fillN.style.inlineSize =
        (now && now.dur ? Math.min(100, (S.pos / now.dur) * 100) : now && now.live ? 100 : 0) + '%';
      line.appendChild(fillN);
      bar.appendChild(line);
      var open = b('mu-bp-open', 'bp-open', null, function () {
        ctx.set({ np: true, focus: 'np-close', menu: null, pop: null });
      });
      open.setAttribute('aria-label', P.open + ': ' + (now ? now.title : ''));
      open.appendChild(songArt(now, 'mu-art--thumb'));
      var tx = el('span', 'mu-bp-text');
      tx.appendChild(el('strong', null, now ? now.title : ''));
      tx.appendChild(el('span', null, now ? now.who : ''));
      open.appendChild(tx);
      bar.appendChild(open);
      bar.appendChild(playKey('bp-play'));
      var nx = ib(null, 'bp-next', 'next', P.next, function () {
        next(false);
      });
      nx.disabled = !canNext();
      bar.appendChild(nx);
      return bar;
    }

    function nowPlaying() {
      var sheet = el('div', 'mu-np');
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-labelledby', 'mu-np-title');
      if (was.np !== true) sheet.setAttribute('data-enter', 'true');
      var top = el('div', 'mu-np-top');
      var close = ib(null, 'np-close', 'chevDown', P.close, function () {
        ctx.set({ np: false, focus: 'bp-open' });
      });
      top.appendChild(close);
      var h = el('span', 'mu-np-head', P.np);
      h.id = 'mu-np-title';
      top.appendChild(h);
      top.appendChild(outKey('np-out'));
      sheet.appendChild(top);
      sheet.appendChild(songArt(now, 'mu-art--np'));
      var meta = el('div', 'mu-np-meta');
      var tx = el('div', 'mu-np-text');
      tx.appendChild(el('strong', null, now ? now.title : ''));
      if (now && now.artist >= 0)
        tx.appendChild(
          b('mu-link', 'np-artist', now.who, function () {
            go('artist', now.artist, true);
          })
        );
      else tx.appendChild(el('span', null, now ? now.who : ''));
      meta.appendChild(tx);
      var love = loveKey('np-love');
      if (love) meta.appendChild(love);
      sheet.appendChild(meta);
      sheet.appendChild(seekBar('np-seek'));
      sheet.appendChild(transport('np-'));
      sheet.appendChild(volume('np-'));
      var keys = el('div', 'mu-np-keys');
      keys.appendChild(
        soft('lyrics', P.lyrics, 'np-ly', function () {
          togglePanel('lyrics', 'side-close');
        })
      );
      keys.appendChild(
        soft('queue', P.queue, 'np-qu', function () {
          togglePanel('queue', 'side-close');
        })
      );
      sheet.appendChild(keys);
      trap(sheet);
      return sheet;
    }

    function miniBody() {
      var body = el('div', 'mu-mini-body');
      body.appendChild(songArt(now, 'mu-art--mini'));
      var side = el('div', 'mu-mini-side');
      var tx = el('div', 'mu-mini-text');
      tx.appendChild(el('strong', null, now ? now.title : ''));
      tx.appendChild(el('span', null, now ? now.who : ''));
      side.appendChild(tx);
      var row = el('div', 'mu-mini-row');
      row.appendChild(transport('mi-', false));
      var love = loveKey('mi-love');
      if (love) row.appendChild(love);
      row.appendChild(outKey('mi-out'));
      row.appendChild(
        ib(null, 'mi-full', 'full', P.full, function () {
          ctx.set({ mini: false, focus: 'play' });
        })
      );
      side.appendChild(row);
      side.appendChild(seekBar('mi-seek'));
      body.appendChild(side);
      return body;
    }

    // The tray window's small player (the shell's tray part «menubar»): the song, previous / play-pause / next. The
    // key pressed keeps the focus through the drawing that follows.
    function trayBody() {
      var box = el('div', 'mu-tray');
      var top = el('div', 'mu-tray-top');
      top.appendChild(songArt(now, 'mu-art--thumb'));
      var tx = el('div', 'mu-mini-text');
      tx.appendChild(el('strong', null, now ? now.title : ''));
      tx.appendChild(el('span', null, now ? now.who : ''));
      top.appendChild(tx);
      box.appendChild(top);
      box.appendChild(transport('mt-', false));
      box.addEventListener(
        'click',
        function (e) {
          var key = e.target.closest && e.target.closest('[data-k]');
          if (key) ctx.keep({ focus: key.getAttribute('data-k') });
        },
        true
      );
      return box;
    }

    /* ---------- the sidebar (and the drawer on a narrow preview) ---------- */

    function nameField(k, commit, cancel) {
      var inp = el('input', 'mu-name');
      inp.type = 'text';
      inp.value = S.draft;
      inp.setAttribute('data-k', k);
      inp.setAttribute('aria-label', T.nav.plName);
      inp.placeholder = fill(T.nav.untitled, { n: ctx.num(S.untN + 1) });
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('spellcheck', 'false');
      keyed[k] = inp;
      var editing = JSON.stringify([S.creating, S.renaming]);
      inp.addEventListener('input', function () {
        ctx.keep({ draft: inp.value });
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit(inp.value);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
      });
      // Leaving the field keeps what was typed, as on the real sidebar (a redraw that keeps the focus does not).
      inp.addEventListener('blur', function () {
        window.setTimeout(function () {
          var a = rootNode && rootNode.activeElement;
          if (a && a.getAttribute && a.getAttribute('data-k') === k) return;
          if (JSON.stringify([S.creating, S.renaming]) !== editing) return;
          commit(S.draft);
        }, 0);
      });
      return inp;
    }
    function sidebar(pre) {
      var nav = el('div', 'mu-sidebar');
      nav.setAttribute('data-scroll', pre + '-scroll');
      var rootP = S.hist.length ? S.hist[0].p : S.view.p;
      var rootId = S.hist.length ? S.hist[0].id : S.view.id;
      if (pre === 'sb') {
        var lab = el('label', 'mu-search');
        lab.appendChild(g('search'));
        var q = el('input');
        q.type = 'text';
        q.value = S.q;
        q.placeholder = T.nav.hint;
        q.setAttribute('data-k', 'q');
        q.setAttribute('aria-label', T.nav.search);
        q.setAttribute('autocomplete', 'off');
        q.setAttribute('spellcheck', 'false');
        keyed.q = q;
        q.addEventListener('input', function () {
          search(q.value);
        });
        q.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && q.value) {
            e.preventDefault();
            clearSearch('q');
          }
        });
        lab.appendChild(q);
        if (S.q)
          lab.appendChild(
            ib('mu-clear', 'q-clear', 'close', T.nav.clear, function () {
              clearSearch('q');
            })
          );
        nav.appendChild(lab);
      }
      function item(p, glyph, label) {
        var on = rootP === p && S.view.p !== 'search';
        var n = b('mu-nav-item', pre + '-' + p, null, function () {
          go(p, null, false);
        });
        if (on) n.setAttribute('aria-current', 'page');
        n.appendChild(g(glyph));
        n.appendChild(el('span', null, label));
        return n;
      }
      var groups = [
        [
          ['listen', 'listen'],
          ['browse', 'browse'],
          ['radio', 'radio']
        ],
        [
          ['recent', 'recent'],
          ['artists', 'mic'],
          ['albums', 'album'],
          ['songs', 'note']
        ]
      ];
      groups.forEach(function (list, gi) {
        var box = el('div', 'mu-group');
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', T.nav.groups[gi]);
        box.appendChild(el('div', 'mu-group-head', T.nav.groups[gi]));
        list.forEach(function (it) {
          box.appendChild(item(it[0], it[1], T.nav.pages[it[0]]));
        });
        nav.appendChild(box);
      });
      var pls = el('div', 'mu-group');
      pls.setAttribute('role', 'group');
      pls.setAttribute('aria-label', T.nav.groups[2]);
      var head = el('div', 'mu-group-head');
      head.appendChild(el('span', null, T.nav.groups[2]));
      head.appendChild(
        ib('mu-ib--small', pre + '-plnew', 'plus', T.nav.newPl, function () {
          startCreate(null);
        })
      );
      pls.appendChild(head);
      S.playlists.forEach(function (p) {
        if (S.renaming && S.renaming.id === p.id && S.renaming.at === pre) {
          pls.appendChild(
            nameField('pl-edit-' + pre, commitRename, function () {
              ctx.set({ renaming: null, draft: '', focus: pre + '-pl-' + p.id });
            })
          );
          return;
        }
        var on = rootP === 'pl' && rootId === p.id && S.view.p !== 'search';
        var n = b('mu-nav-item', pre + '-pl-' + p.id, null, function () {
          go('pl', p.id, false);
        });
        if (on) n.setAttribute('aria-current', 'page');
        n.appendChild(g('playlist'));
        n.appendChild(el('span', null, plName(p)));
        n.addEventListener('dblclick', function () {
          startRename(p.id, pre);
        });
        n.addEventListener('keydown', function (e) {
          if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            askDelete(p.id, pre + '-pl-' + p.id);
          } else if (e.key === 'F2') {
            e.preventDefault();
            startRename(p.id, pre);
          }
        });
        pls.appendChild(n);
      });
      if (S.creating === pre)
        pls.appendChild(
          nameField('pl-new-' + pre, commitCreate, function () {
            ctx.set({ creating: false, draft: '', pending: null, focus: pre + '-plnew' });
          })
        );
      nav.appendChild(pls);
      return nav;
    }

    function drawer() {
      var veil = el('div', 'mu-drawer-veil');
      veil.addEventListener('pointerdown', function (e) {
        if (e.target === veil)
          ctx.set({ drawer: false, creating: S.creating === 'dr' ? false : S.creating, focus: 'tb-menu' });
      });
      var box = el('div', 'mu-drawer');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', T.nav.menu);
      if (was.drawer !== true) box.setAttribute('data-enter', 'true');
      var top = el('div', 'mu-drawer-top');
      top.appendChild(el('strong', null, T.app));
      top.appendChild(
        ib(null, 'dr-close', 'close', T.nav.close, function () {
          ctx.set({ drawer: false, creating: S.creating === 'dr' ? false : S.creating, focus: 'tb-menu' });
        })
      );
      box.appendChild(top);
      box.appendChild(sidebar('dr'));
      trap(box);
      veil.appendChild(box);
      return veil;
    }

    /* ---------- cards, rails, grids ---------- */

    function refData(r) {
      if (r.t === 'al') {
        var al = ALBUMS[r.i];
        var ids = albumIds(r.i);
        return {
          title: T.albums[r.i].title,
          sub: al.pod ? T.albums[r.i].host : T.artists[al.artist][0],
          play: function () {
            playIds(al.pod ? ids.slice(0, 1) : ids, 0, r);
          }
        };
      }
      if (r.t === 'mix')
        return {
          title: T.mixes[r.i][0],
          sub: T.mixes[r.i][1],
          play: function () {
            playIds(mixIds(r.i), 0, r);
          }
        };
      if (r.t === 'st')
        return {
          title: T.stations[r.i][0],
          sub: T.stations[r.i][1],
          play: function () {
            playStation(r.i);
          }
        };
      if (r.t === 'artist')
        return {
          title: T.artists[r.i][0],
          sub: T.artists[r.i][1],
          play: function () {
            playIds(artistTop(r.i), 0, r);
          }
        };
      var p = plById(r.id);
      return {
        title: plName(p),
        sub: p && p.songs.length ? plural(T.count.songs, p.songs.length) : T.kinds.pl,
        play:
          p && p.songs.length
            ? function () {
                playIds(p.songs, 0, r);
              }
            : null
      };
    }
    function playingRef(r) {
      if (!S.playing || !now) return false;
      if (r.t === 'st') return !!now.live && now.r === r.i;
      if (r.t === 'al') return !now.live && now.a === r.i;
      return false;
    }
    function card(r, kp, round) {
      var d = refData(r);
      var li = el('li', 'mu-card' + (round ? ' mu-card--round' : ''));
      var open = b('mu-card-open', kp + refKey(r), null, function () {
        if (r.t === 'artist') go('artist', r.i, true);
        else openRef(r);
      });
      open.appendChild(artFor(r));
      var tx = el('span', 'mu-card-text');
      tx.appendChild(el('span', 'mu-card-title', d.title));
      if (d.sub) tx.appendChild(el('span', 'mu-card-sub', d.sub));
      open.appendChild(tx);
      li.appendChild(open);
      if (d.play && r.t !== 'artist') {
        var on = playingRef(r);
        var spot = el('span', 'mu-card-spot');
        var pk = ib(
          'mu-card-play' + (on ? ' is-on' : ''),
          kp + 'play-' + refKey(r),
          on ? 'pause' : 'play',
          on ? P.pause : fill(T.row.play, { t: d.title }),
          on ? toggle : d.play
        );
        spot.appendChild(pk);
        li.appendChild(spot);
      }
      if (r.t === 'st') li.appendChild(el('span', 'mu-live-pill', P.live));
      return li;
    }
    function grid(refs, kp, round) {
      var ul = el('ul', 'mu-grid' + (round ? ' mu-grid--round' : ''));
      refs.forEach(function (r) {
        ul.appendChild(card(r, kp, round));
      });
      return ul;
    }
    function rail(name, title, refs) {
      var prevK = ib('mu-rail-key', 'rail-' + name + '-prev', 'back', T.listen.prev, function () {
        slide(-1);
      });
      var nextK = ib('mu-rail-key', 'rail-' + name + '-next', 'forward', T.listen.next, function () {
        slide(1);
      });
      var keys = el('div', 'mu-rail-keys');
      keys.appendChild(prevK);
      keys.appendChild(nextK);
      var s = sec(title, keys);
      var list = el('ul', 'mu-rail');
      list.setAttribute('data-hscroll', name);
      list.setAttribute('aria-label', title);
      refs.forEach(function (r) {
        list.appendChild(card(r, 'rc-' + name + '-'));
      });
      function slide(d) {
        if ((d < 0 ? prevK : nextK).getAttribute('aria-disabled') === 'true') return;
        list.scrollBy({ left: d * (rtl ? -1 : 1) * list.clientWidth * 0.85, behavior: reduced() ? 'auto' : 'smooth' });
      }
      // The arrow keys move from card to card (the rail follows); Home and End go to its ends.
      list.addEventListener('keydown', function (e) {
        var opens = Array.prototype.slice.call(list.querySelectorAll('.mu-card-open'));
        var i = opens.indexOf(e.target);
        if (i < 0) return;
        var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
        var bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
        var j =
          e.key === fwd
            ? i + 1
            : e.key === bwd
              ? i - 1
              : e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? opens.length - 1
                  : null;
        if (j == null) return;
        e.preventDefault();
        j = Math.max(0, Math.min(opens.length - 1, j));
        opens[j].focus({ preventScroll: true });
        bring(list, opens[j].parentNode);
      });
      list.addEventListener('scroll', function () {
        S.rail[name] = list.scrollLeft;
        edges(list, prevK, nextK);
      });
      rails.push({ list: list, name: name, prev: prevK, next: nextK });
      s.appendChild(list);
      return s;
    }
    function bring(list, item) {
      var a = list.getBoundingClientRect();
      var r = item.getBoundingClientRect();
      var d = 0;
      if (r.left < a.left) d = r.left - a.left - 4;
      else if (r.right > a.right) d = r.right - a.right + 4;
      if (d) list.scrollBy({ left: d, behavior: reduced() ? 'auto' : 'smooth' });
    }
    function edges(list, prevK, nextK) {
      var max = list.scrollWidth - list.clientWidth;
      var at = Math.abs(list.scrollLeft);
      prevK.setAttribute('aria-disabled', String(at <= 1));
      nextK.setAttribute('aria-disabled', String(at >= max - 1));
    }

    /* ---------- track lists ---------- */

    function select(li, id) {
      ctx.keep({ sel: id });
      var box = li.parentNode;
      if (!box) return;
      Array.prototype.forEach.call(box.querySelectorAll('.is-sel'), function (n) {
        n.classList.remove('is-sel');
      });
      li.classList.add('is-sel');
    }
    function heart(kp, s) {
      var on = !!S.love[s.id];
      var h = ib(
        'mu-heart',
        kp + 'lv-' + s.id,
        on ? 'heartOn' : 'heart',
        fill(T.row.love, { t: s.title }),
        function () {
          toggleLove(s.id);
        }
      );
      h.setAttribute('aria-pressed', String(on));
      return h;
    }
    function moreKey(kp, s, pl) {
      var k = kp + 'mr-' + s.id;
      var m = ib('mu-more', k, 'more', fill(T.row.more, { t: s.title }), function () {
        openMenu({ kind: 'song', id: s.id, k: k, pl: pl || null });
      });
      m.setAttribute('aria-haspopup', 'menu');
      m.setAttribute('aria-expanded', String(!!(S.menu && S.menu.k === k)));
      return m;
    }
    // o: { kp, num (album numbers), sub ('artist' | 'album'), ids to play, ref, pl }
    function trackList(ids, o) {
      var kp = o.kp || '';
      var list = el('ol', 'mu-tracks');
      if (!o.num) list.setAttribute('data-art', 'true');
      ids.forEach(function (id, i) {
        var s = song(id);
        if (!s) return;
        var li = el('li', 'mu-row');
        li.setAttribute('data-row', String(id));
        var isNow = id === nowId;
        if (isNow) li.setAttribute('data-now', 'true');
        if (S.sel === id) li.classList.add('is-sel');
        function play() {
          playIds(o.play || ids, i, o.ref);
        }
        var main = b('mu-row-main', kp + 'tr-' + id, null, function () {
          select(li, id);
        });
        if (isNow) main.setAttribute('aria-current', 'true');
        var lead = el('span', 'mu-lead');
        if (o.num) lead.appendChild(isNow ? eq() : el('span', 'mu-num', ctx.num(i + 1)));
        else {
          lead.appendChild(songArt(s, 'mu-art--thumb'));
          if (isNow) lead.appendChild(eq());
        }
        main.appendChild(lead);
        var tx = el('span', 'mu-row-text');
        tx.appendChild(el('span', 'mu-row-title', s.title));
        if (o.sub) tx.appendChild(el('span', 'mu-row-sub', o.sub === 'album' ? s.album : s.who));
        main.appendChild(tx);
        main.addEventListener('dblclick', play);
        main.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            play();
          }
        });
        li.appendChild(main);
        li.appendChild(heart(kp, s));
        li.appendChild(el('span', 'mu-row-time', clock(s.dur)));
        li.appendChild(moreKey(kp, s, o.pl));
        list.appendChild(li);
      });
      return list;
    }

    /* ---------- pages ---------- */

    function backKey() {
      if (!S.hist.length) return null;
      var v = S.hist[S.hist.length - 1];
      var name = viewTitle(v) || T.nav.pages.search;
      var k = b('mu-back', 'back', null, back, { 'aria-label': fill(T.nav.back, { p: name }) });
      k.appendChild(g('back'));
      k.appendChild(el('span', null, name));
      return k;
    }
    function page(cls) {
      var p = el('div', 'mu-page' + (cls ? ' ' + cls : ''));
      var bk = backKey();
      if (bk) p.appendChild(bk);
      return p;
    }
    function h1(text) {
      return el('h1', 'mu-h1', text);
    }
    function heroes() {
      var ul = el('ul', 'mu-heroes');
      HERO.forEach(function (r, i) {
        var d = refData(r);
        var li = el('li', 'mu-hero');
        li.appendChild(artFor(r, 'mu-art--fill'));
        li.appendChild(el('span', 'mu-hero-tag', T.listen.tags[i]));
        li.appendChild(
          b('mu-hero-title', 'hero-' + i, d.title, function () {
            openRef(r);
          })
        );
        li.appendChild(el('span', 'mu-hero-sub', r.t === 'mix' ? mixSub(r.i) : d.sub));
        var on = playingRef(r);
        li.appendChild(primary(on ? P.pause : T.album.play, 'hero-play-' + i, on ? toggle : d.play));
        ul.appendChild(li);
      });
      return ul;
    }
    function pageListen() {
      var p = page();
      p.appendChild(h1(T.nav.pages.listen));
      var top = sec(T.listen.top);
      top.appendChild(heroes());
      p.appendChild(top);
      p.appendChild(rail('recent', T.listen.recent, S.recent.slice(0, 10)));
      p.appendChild(
        rail(
          'mixes',
          T.listen.mixes,
          MIXES.map(function (m, i) {
            return { t: 'mix', i: i };
          })
        )
      );
      return p;
    }
    function genreTiles(kp) {
      var ul = el('ul', 'mu-genres');
      T.genres.forEach(function (name, i) {
        var li = el('li');
        var n = b('mu-genre', kp + i, null, function () {
          go('genre', i, true);
        });
        n.appendChild(art(GENRE_ART[i], 'mu-art--fill'));
        n.appendChild(el('span', null, name));
        li.appendChild(n);
        ul.appendChild(li);
      });
      return ul;
    }
    function pageBrowse() {
      var p = page();
      p.appendChild(h1(T.nav.pages.browse));
      var ban = el('ul', 'mu-banners');
      BANNERS.forEach(function (i, x) {
        var li = el('li');
        var n = b('mu-banner', 'banner-' + i, null, function () {
          go('al', i, true);
        });
        var tx = el('span', 'mu-banner-text');
        tx.appendChild(el('small', null, T.browse.tag));
        tx.appendChild(el('strong', null, T.albums[i].title));
        tx.appendChild(el('span', null, T.browse.banners[x]));
        n.appendChild(tx);
        n.appendChild(artFor({ t: 'al', i: i }));
        li.appendChild(n);
        ban.appendChild(li);
      });
      p.appendChild(ban);
      p.appendChild(
        rail(
          'new',
          T.browse.newRel,
          NEW_RELEASES.map(function (i) {
            return { t: 'al', i: i };
          })
        )
      );
      var gs = sec(T.browse.genres);
      gs.appendChild(genreTiles('genre-'));
      p.appendChild(gs);
      var ps = sec(T.browse.pods);
      ps.appendChild(
        grid(
          PODS.map(function (i) {
            return { t: 'al', i: i };
          }),
          'pod-'
        )
      );
      p.appendChild(ps);
      return p;
    }
    function pageRadio() {
      var p = page();
      p.appendChild(h1(T.nav.pages.radio));
      var hero = el('div', 'mu-onair');
      hero.appendChild(artFor({ t: 'st', i: 0 }));
      var tx = el('div', 'mu-onair-text');
      var pill = el('span', 'mu-live-pill mu-live-pill--static');
      pill.appendChild(g('dot'));
      pill.appendChild(el('span', null, T.radio.live));
      tx.appendChild(pill);
      tx.appendChild(el('h2', null, T.stations[0][0]));
      tx.appendChild(el('p', null, T.stations[0][1]));
      tx.appendChild(el('p', 'mu-muted', T.radio.note));
      var on = playingRef({ t: 'st', i: 0 });
      tx.appendChild(
        primary(
          on ? P.pause : T.radio.listen,
          'onair-play',
          on
            ? toggle
            : function () {
                playStation(0);
              }
        )
      );
      hero.appendChild(tx);
      p.appendChild(hero);
      var s = sec(T.radio.stations);
      s.appendChild(
        grid(
          STATIONS.map(function (x, i) {
            return { t: 'st', i: i };
          }).slice(1),
          'st-'
        )
      );
      p.appendChild(s);
      return p;
    }
    function pageRecent() {
      var p = page();
      p.appendChild(h1(T.nav.pages.recent));
      if (!S.lib.length) p.appendChild(empty(T.library.empty, 'album'));
      else
        p.appendChild(
          grid(
            S.lib.map(function (i) {
              return { t: 'al', i: i };
            }),
            'lib-'
          )
        );
      return p;
    }
    function pageArtists() {
      var p = page();
      p.appendChild(h1(T.nav.pages.artists));
      var who = [];
      S.lib.forEach(function (i) {
        var a = ALBUMS[i].artist;
        if (a != null && who.indexOf(a) === -1) who.push(a);
      });
      who.sort(function (x, y) {
        return T.artists[x][0].localeCompare(T.artists[y][0], ctx.lang);
      });
      if (!who.length) p.appendChild(empty(T.library.empty, 'mic'));
      else
        p.appendChild(
          grid(
            who.map(function (a) {
              return { t: 'artist', i: a };
            }),
            'ar-',
            true
          )
        );
      return p;
    }
    function pageAlbums() {
      var p = page();
      var head = el('div', 'mu-pagehead');
      head.appendChild(h1(T.nav.pages.albums));
      var seg = el('div', 'mu-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', T.library.sortBy);
      T.library.sorts.forEach(function (name, i) {
        seg.appendChild(
          b(
            null,
            'asort-' + i,
            name,
            function () {
              ctx.set({ asort: i });
            },
            { 'aria-pressed': String(S.asort === i) }
          )
        );
      });
      head.appendChild(seg);
      p.appendChild(head);
      var list = S.lib.filter(function (i) {
        return !ALBUMS[i].pod;
      });
      list.sort(function (x, y) {
        if (S.asort === 2) return ALBUMS[y].year - ALBUMS[x].year;
        if (S.asort === 1)
          return T.artists[ALBUMS[x].artist][0].localeCompare(T.artists[ALBUMS[y].artist][0], ctx.lang);
        return T.albums[x].title.localeCompare(T.albums[y].title, ctx.lang);
      });
      if (!list.length) p.appendChild(empty(T.library.empty, 'album'));
      else
        p.appendChild(
          grid(
            list.map(function (i) {
              return { t: 'al', i: i };
            }),
            'alb-'
          )
        );
      return p;
    }
    function sortedSongs() {
      var ids = libSongs();
      var c = S.sort.c;
      var d = S.sort.d;
      var by = function (id) {
        var s = song(id);
        return c === 'artist' ? s.who : c === 'album' ? s.album : s.title;
      };
      return ids.slice().sort(function (x, y) {
        var r = c === 'time' ? song(x).dur - song(y).dur : by(x).localeCompare(by(y), ctx.lang);
        return (r || x - y) * d;
      });
    }
    function pageSongs() {
      var p = page();
      var ids = sortedSongs();
      p.appendChild(h1(T.nav.pages.songs));
      p.appendChild(el('p', 'mu-sub', plural(T.count.songs, ids.length) + T.sep + minutes(sum(ids))));
      if (!ids.length) {
        p.appendChild(empty(T.library.empty, 'note'));
        return p;
      }
      var table = el('table', 'mu-table');
      var thead = el('thead');
      var tr = el('tr');
      [
        ['title', 0],
        ['artist', 1],
        ['album', 2],
        ['time', 3]
      ].forEach(function (c) {
        var th = el('th', 'mu-c-' + c[0]);
        th.setAttribute('scope', 'col');
        if (S.sort.c === c[0]) th.setAttribute('aria-sort', S.sort.d > 0 ? 'ascending' : 'descending');
        var key = b('mu-sort', 'sort-' + c[0], null, function () {
          ctx.set({ sort: S.sort.c === c[0] ? { c: c[0], d: -S.sort.d } : { c: c[0], d: 1 } });
        });
        key.appendChild(el('span', null, T.cols[c[1]]));
        key.appendChild(g('up'));
        th.appendChild(key);
        tr.appendChild(th);
      });
      var thx = el('th', 'mu-c-act');
      thx.setAttribute('scope', 'col');
      thx.appendChild(el('span', 'mu-sr', T.cols[4]));
      tr.appendChild(thx);
      thead.appendChild(tr);
      table.appendChild(thead);
      var tbody = el('tbody');
      ids.forEach(function (id, i) {
        var s = song(id);
        var row = el('tr', 'mu-trow');
        row.setAttribute('data-row', String(id));
        var isNow = id === nowId;
        if (isNow) row.setAttribute('data-now', 'true');
        if (S.sel === id) row.classList.add('is-sel');
        function play() {
          playIds(ids, i, null);
        }
        var td = el('td', 'mu-c-title');
        td.setAttribute('data-col', 'title');
        var main = b('mu-row-main', 'tr-' + id, null, function () {
          select(row, id);
        });
        if (isNow) main.setAttribute('aria-current', 'true');
        var lead = el('span', 'mu-lead');
        lead.appendChild(songArt(s, 'mu-art--thumb'));
        if (isNow) lead.appendChild(eq());
        main.appendChild(lead);
        var tx = el('span', 'mu-row-text');
        tx.appendChild(el('span', 'mu-row-title', s.title));
        tx.appendChild(el('span', 'mu-row-sub mu-row-sub--narrow', s.who));
        main.appendChild(tx);
        main.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            play();
          }
        });
        td.appendChild(main);
        row.appendChild(td);
        var ta = el('td', 'mu-c-artist', s.who);
        ta.setAttribute('data-col', 'artist');
        row.appendChild(ta);
        var tb = el('td', 'mu-c-album', s.album);
        tb.setAttribute('data-col', 'album');
        row.appendChild(tb);
        var tt = el('td', 'mu-c-time', clock(s.dur));
        tt.setAttribute('data-col', 'time');
        tt.setAttribute('data-sec', String(s.dur));
        row.appendChild(tt);
        var tk = el('td', 'mu-c-act');
        tk.appendChild(heart('', s));
        tk.appendChild(moreKey('', s, null));
        row.appendChild(tk);
        row.addEventListener('dblclick', play);
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
      p.appendChild(table);
      return p;
    }
    function detailHead(r, kicker, title, lines, actions) {
      var head = el('header', 'mu-dhead');
      head.appendChild(artFor(r, 'mu-art--big'));
      var meta = el('div', 'mu-dmeta');
      meta.appendChild(el('span', 'mu-kicker', kicker));
      if (title.nodeType) meta.appendChild(title);
      else meta.appendChild(el('h1', 'mu-dtitle', title));
      lines.forEach(function (l) {
        if (l) meta.appendChild(l.nodeType ? l : el('span', 'mu-dsub', l));
      });
      var acts = el('div', 'mu-acts');
      actions.forEach(function (a) {
        if (a) acts.appendChild(a);
      });
      meta.appendChild(acts);
      head.appendChild(meta);
      return head;
    }
    function playPair(ids, r, k) {
      var on = !!(
        S.playing &&
        now &&
        r &&
        S.recent[0] &&
        refKey(S.recent[0]) === refKey(r) &&
        ids.indexOf(nowId) !== -1
      );
      return [
        primary(
          on ? P.pause : T.album.play,
          k + '-play',
          on
            ? toggle
            : function () {
                playIds(ids, 0, r);
              }
        ),
        soft('shuffle', T.album.shuffle, k + '-shuffle', function () {
          shufflePlay(ids, r);
        })
      ];
    }
    function headMore(kind, id, k) {
      var m = ib('mu-round', k, 'more', kind === 'pl' ? T.pl.more : T.album.more, function () {
        openMenu({ kind: kind, id: id, k: k });
      });
      m.setAttribute('aria-haspopup', 'menu');
      m.setAttribute('aria-expanded', String(!!(S.menu && S.menu.k === k)));
      return m;
    }
    function pageAlbum(i) {
      var al = ALBUMS[i];
      if (al.pod) return pagePod(i);
      var tx = T.albums[i];
      var ids = albumIds(i);
      var r = { t: 'al', i: i };
      var p = page('mu-detail');
      var who = b('mu-link mu-dartist', 'al-artist', T.artists[al.artist][0], function () {
        go('artist', al.artist, true);
      });
      var on = inLib(i);
      var lib = ib('mu-round', 'al-lib', on ? 'check' : 'plus', on ? T.album.inLib : T.album.add, function () {
        toggleLib(i);
      });
      lib.setAttribute('aria-pressed', String(on));
      var pair = playPair(ids, r, 'al');
      p.appendChild(
        detailHead(
          r,
          al.ep ? T.kinds.ep : T.kinds.album,
          tx.title,
          [who, T.genres[al.genre] + ' · ' + year(al.year)],
          [pair[0], pair[1], lib, headMore('album', i, 'al-more')]
        )
      );
      p.appendChild(el('p', 'mu-note', tx.note));
      p.appendChild(trackList(ids, { num: true, ref: r }));
      p.appendChild(
        el(
          'p',
          'mu-foot',
          fill(T.album.released, { y: year(al.year) }) +
            T.sep +
            plural(T.count.songs, ids.length) +
            T.sep +
            minutes(sum(ids))
        )
      );
      var more = artistAlbums(al.artist).filter(function (x) {
        return x !== i;
      });
      if (more.length) {
        var s = sec(T.artist.albums + ' · ' + T.artists[al.artist][0]);
        s.appendChild(
          grid(
            more.map(function (x) {
              return { t: 'al', i: x };
            }),
            'more-'
          )
        );
        p.appendChild(s);
      }
      return p;
    }
    function pagePod(i) {
      var tx = T.albums[i];
      var al = ALBUMS[i];
      var ids = albumIds(i);
      var p = page('mu-detail');
      var on = !!S.follow[i];
      var fol = soft(on ? 'check' : 'plus', on ? T.album.following : T.album.follow, 'pod-follow', function () {
        toggleFollow(i);
      });
      fol.setAttribute('aria-pressed', String(on));
      var latest = primary(T.album.latest, 'pod-play', function () {
        playIds([ids[0]], 0, { t: 'al', i: i });
      });
      p.appendChild(
        detailHead(
          { t: 'al', i: i },
          T.kinds.pod,
          tx.title,
          [fill(T.album.host, { h: tx.host }), plural(T.count.episodes, ids.length)],
          [latest, fol]
        )
      );
      p.appendChild(el('p', 'mu-note', tx.note));
      var list = el('ol', 'mu-eps');
      ids.forEach(function (id, t) {
        var s = song(id);
        var li = el('li', 'mu-ep');
        var isNow = id === nowId;
        if (isNow) li.setAttribute('data-now', 'true');
        var on2 = isNow && S.playing;
        var k = ib(
          'mu-ep-play',
          'ep-' + id,
          on2 ? 'pause' : 'play',
          on2 ? P.pause : fill(T.row.play, { t: s.title }),
          isNow
            ? toggle
            : function () {
                playIds(ids.slice(t), 0, { t: 'al', i: i });
              }
        );
        li.appendChild(k);
        var body = el('div', 'mu-ep-text');
        var dt = al.dates[t];
        body.appendChild(el('small', null, fill(T.date, { d: ctx.num(dt[0]), m: T.months[dt[1]] })));
        body.appendChild(el('strong', null, s.title));
        body.appendChild(el('span', null, tx.tracks[t][1]));
        li.appendChild(body);
        li.appendChild(el('span', 'mu-row-time', fill(T.min, { n: ctx.num(Math.round(s.dur / 60)) })));
        li.appendChild(moreKey('', s, null));
        list.appendChild(li);
      });
      p.appendChild(list);
      return p;
    }
    function pageArtist(a) {
      var tx = T.artists[a];
      var top = artistTop(a);
      var r = { t: 'artist', i: a };
      var p = page('mu-detail');
      var pair = playPair(top, r, 'artist');
      p.appendChild(detailHead(r, T.kinds.artist, tx[0], [tx[1]], [pair[0], pair[1]]));
      var s1 = sec(T.artist.top);
      s1.appendChild(trackList(top, { kp: 'top-', sub: 'album', ref: r }));
      p.appendChild(s1);
      var s2 = sec(T.artist.albums);
      s2.appendChild(
        grid(
          artistAlbums(a).map(function (i) {
            return { t: 'al', i: i };
          }),
          'aa-'
        )
      );
      p.appendChild(s2);
      var s3 = sec(T.artist.about);
      s3.appendChild(el('p', 'mu-note', tx[2]));
      p.appendChild(s3);
      var s4 = sec(T.artist.like);
      s4.appendChild(
        grid(
          ARTISTS[a].like.map(function (x) {
            return { t: 'artist', i: x };
          }),
          'like-',
          true
        )
      );
      p.appendChild(s4);
      return p;
    }
    function pagePlaylist(id) {
      var pl = plById(id);
      var r = { t: 'pl', id: id };
      var p = page('mu-detail');
      var title;
      if (S.renaming && S.renaming.id === id && S.renaming.at === 'head') {
        title = nameField('pl-edit-head', commitRename, function () {
          ctx.set({ renaming: null, draft: '', focus: 'pl-more' });
        });
        title.classList.add('mu-name--head');
      } else {
        title = el('h1', 'mu-dtitle', plName(pl));
        title.addEventListener('dblclick', function () {
          startRename(id, 'head');
        });
      }
      var pair = playPair(pl.songs, r, 'pl');
      if (!pl.songs.length) {
        pair[0].disabled = true;
        pair[1].disabled = true;
      }
      var line = pl.songs.length
        ? T.pl.by + ' · ' + plural(T.count.songs, pl.songs.length) + T.sep + minutes(sum(pl.songs))
        : T.pl.by;
      p.appendChild(detailHead(r, T.kinds.pl, title, [line], [pair[0], pair[1], headMore('pl', id, 'pl-more')]));
      if (!pl.songs.length) p.appendChild(empty(T.pl.empty, 'playlist'));
      else p.appendChild(trackList(pl.songs, { kp: '', sub: 'artist', ref: r, pl: id }));
      return p;
    }
    function pageMix(i) {
      var r = { t: 'mix', i: i };
      var ids = mixIds(i);
      var p = page('mu-detail');
      var pair = playPair(ids, r, 'mix');
      p.appendChild(
        detailHead(
          r,
          T.kinds.mix,
          T.mixes[i][0],
          [T.mixes[i][1], T.listen.updated + ' · ' + mixSub(i)],
          [pair[0], pair[1]]
        )
      );
      p.appendChild(trackList(ids, { sub: 'artist', ref: r }));
      p.appendChild(el('p', 'mu-foot', plural(T.count.songs, ids.length) + T.sep + minutes(sum(ids))));
      return p;
    }
    function pageGenre(i) {
      var p = page();
      var head = el('div', 'mu-genre-head');
      head.appendChild(art(GENRE_ART[i], 'mu-art--fill'));
      head.appendChild(el('span', 'mu-kicker', T.kinds.genre));
      head.appendChild(el('h1', 'mu-h1', T.genres[i]));
      p.appendChild(head);
      var list = MUSIC.filter(function (x) {
        return ALBUMS[x].genre === i;
      });
      p.appendChild(
        grid(
          list.map(function (x) {
            return { t: 'al', i: x };
          }),
          'gen-'
        )
      );
      return p;
    }
    function results(q) {
      var n = norm(q);
      var has = function (s) {
        return norm(s).indexOf(n) !== -1;
      };
      var songs = [];
      MUSIC.forEach(function (a) {
        albumIds(a).forEach(function (id) {
          var s = song(id);
          if (has(s.title) || has(s.who)) songs.push(id);
        });
      });
      var albums = MUSIC.filter(function (a) {
        return has(T.albums[a].title) || has(T.artists[ALBUMS[a].artist][0]);
      });
      var artists = ARTISTS.map(function (x, a) {
        return a;
      }).filter(function (a) {
        return has(T.artists[a][0]) || has(T.artists[a][1]);
      });
      var pls = S.playlists.filter(function (pl) {
        return has(plName(pl));
      });
      var pods = PODS.filter(function (a) {
        return has(T.albums[a].title) || has(T.albums[a].host);
      });
      return { songs: songs.slice(0, 6), albums: albums.slice(0, 6), artists: artists, pls: pls, pods: pods };
    }
    function pageSearch() {
      var p = page('mu-searchpage');
      p.appendChild(h1(T.nav.pages.search));
      var lab = el('label', 'mu-search mu-search--page');
      lab.appendChild(g('search'));
      var q2 = el('input');
      q2.type = 'text';
      q2.value = S.q;
      q2.placeholder = T.nav.hint;
      q2.setAttribute('data-k', 'q2');
      q2.setAttribute('aria-label', T.nav.search);
      q2.setAttribute('autocomplete', 'off');
      q2.addEventListener('input', function () {
        ctx.set({ q: q2.value });
      });
      q2.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && q2.value) {
          e.preventDefault();
          ctx.set({ q: '', focus: 'q2' });
        }
      });
      lab.appendChild(q2);
      p.appendChild(lab);
      var q = S.q.trim();
      if (!q) {
        p.appendChild(el('p', 'mu-sub', T.search.tip));
        var s0 = sec(T.search.start);
        s0.appendChild(genreTiles('sgenre-'));
        p.appendChild(s0);
        return p;
      }
      var R = results(q);
      var G = T.search.groups;
      var top = R.artists.length
        ? { t: 'artist', i: R.artists[0] }
        : R.albums.length
          ? { t: 'al', i: R.albums[0] }
          : R.pls.length
            ? { t: 'pl', id: R.pls[0].id }
            : R.pods.length
              ? { t: 'al', i: R.pods[0] }
              : null;
      if (!top && !R.songs.length) {
        p.appendChild(empty([fill(T.search.none[0], { q: q }), T.search.none[1]], 'search'));
        return p;
      }
      var lead = el('div', 'mu-results-top');
      if (top) {
        var st = sec(G[0]);
        st.setAttribute('data-group', 'top');
        var d = refData(top);
        var box = b('mu-top', 'top-result', null, function () {
          if (top.t === 'artist') go('artist', top.i, true);
          else openRef(top);
        });
        box.appendChild(artFor(top, top.t === 'artist' ? null : 'mu-art--top'));
        var tx = el('span', 'mu-top-text');
        tx.appendChild(el('strong', null, d.title));
        tx.appendChild(
          el(
            'span',
            null,
            (top.t === 'artist'
              ? T.kinds.artist
              : top.t === 'pl'
                ? T.kinds.pl
                : ALBUMS[top.i].pod
                  ? T.kinds.pod
                  : T.kinds.album) + (top.t === 'artist' || top.t === 'pl' ? '' : ' · ' + d.sub)
          )
        );
        box.appendChild(tx);
        st.appendChild(box);
        lead.appendChild(st);
      }
      if (R.songs.length) {
        var ss = sec(G[1]);
        ss.setAttribute('data-group', 'songs');
        ss.appendChild(trackList(R.songs, { kp: 's-', sub: 'artist' }));
        lead.appendChild(ss);
      }
      p.appendChild(lead);
      [
        ['albums', 2, R.albums, 'al'],
        ['artists', 3, R.artists, 'artist'],
        ['pls', 4, R.pls, 'pl'],
        ['pods', 5, R.pods, 'al']
      ].forEach(function (grp) {
        if (!grp[2].length) return;
        var s = sec(G[grp[1]]);
        s.setAttribute('data-group', grp[0]);
        s.appendChild(
          grid(
            grp[2].map(function (x) {
              return grp[3] === 'pl' ? { t: 'pl', id: x.id } : { t: grp[3], i: x };
            }),
            'sr-' + grp[0] + '-',
            grp[3] === 'artist'
          )
        );
        p.appendChild(s);
      });
      return p;
    }
    function currentPage() {
      var v = S.view;
      if (v.p === 'search') return pageSearch();
      if (v.p === 'browse') return pageBrowse();
      if (v.p === 'radio') return pageRadio();
      if (v.p === 'recent') return pageRecent();
      if (v.p === 'artists') return pageArtists();
      if (v.p === 'albums') return pageAlbums();
      if (v.p === 'songs') return pageSongs();
      if (v.p === 'al' && ALBUMS[v.id]) return pageAlbum(v.id);
      if (v.p === 'artist' && ARTISTS[v.id]) return pageArtist(v.id);
      if (v.p === 'pl' && plById(v.id)) return pagePlaylist(v.id);
      if (v.p === 'mix' && MIXES[v.id]) return pageMix(v.id);
      if (v.p === 'genre' && T.genres[v.id]) return pageGenre(v.id);
      return pageListen();
    }

    /* ---------- the side panel: queue and lyrics ---------- */

    function sidePanel() {
      var box = el('aside', 'mu-side');
      box.setAttribute('aria-labelledby', 'mu-side-title');
      if (was.panel !== S.panel) box.setAttribute('data-enter', 'true');
      var head = el('div', 'mu-side-head');
      var seg = el('div', 'mu-seg mu-seg--side');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', P.np);
      [
        ['queue', P.queue],
        ['lyrics', P.lyrics]
      ].forEach(function (x) {
        seg.appendChild(
          b(
            null,
            'side-' + x[0],
            x[1],
            function () {
              ctx.set({ panel: x[0] });
            },
            { 'aria-pressed': String(S.panel === x[0]) }
          )
        );
      });
      head.appendChild(seg);
      var t = el('h2', 'mu-sr', S.panel === 'queue' ? P.queue : P.lyrics);
      t.id = 'mu-side-title';
      head.appendChild(t);
      head.appendChild(
        ib(null, 'side-close', 'close', T.queue.close, function () {
          ctx.set({ panel: null, focus: S.panel === 'queue' ? 'qu' : 'ly' });
        })
      );
      box.appendChild(head);
      box.appendChild(S.panel === 'queue' ? queuePanel() : lyricsPanel());
      return box;
    }
    function queuePanel() {
      var wrap = el('div', 'mu-side-body');
      wrap.setAttribute('data-scroll', 'queue');
      var kp = 'q-';
      wrap.appendChild(el('h3', 'mu-side-h', T.queue.now));
      var nowRow = el('div', 'mu-qnow');
      nowRow.appendChild(songArt(now, 'mu-art--thumb'));
      var tx = el('div', 'mu-q-text');
      tx.appendChild(el('strong', null, now ? now.title : ''));
      tx.appendChild(el('span', null, now ? now.who : ''));
      nowRow.appendChild(tx);
      if (now) nowRow.appendChild(eq());
      wrap.appendChild(nowRow);
      var upcoming = S.list.slice(S.at + 1);
      var head = el('div', 'mu-side-row');
      head.appendChild(el('h3', 'mu-side-h', T.queue.next));
      var clr = b('mu-textkey', kp + 'clear', T.queue.clear, clearQ);
      if (!upcoming.length) clr.disabled = true;
      head.appendChild(clr);
      wrap.appendChild(head);
      if (!upcoming.length) {
        wrap.appendChild(empty(T.queue.empty, 'queue'));
        return wrap;
      }
      var ul = el('ol', 'mu-queue');
      ul.setAttribute('aria-label', T.queue.next);
      upcoming.forEach(function (e, x) {
        var s = info(e);
        if (!s) return;
        var li = el('li', 'mu-q');
        li.setAttribute('data-u', String(e.u));
        li.setAttribute('draggable', 'true');
        var jump = b('mu-q-main', kp + 'go-' + e.u, null, function () {
          jumpQ(e.u);
        });
        jump.appendChild(songArt(s, 'mu-art--thumb'));
        var t2 = el('span', 'mu-q-text');
        t2.appendChild(el('strong', null, s.title));
        t2.appendChild(el('span', null, s.who));
        jump.appendChild(t2);
        li.appendChild(jump);
        var up = ib('mu-ib--small', kp + 'up-' + e.u, 'up', fill(T.queue.up, { t: s.title }), function () {
          moveQ(e.u, -1, kp);
        });
        up.disabled = x === 0;
        var dn = ib('mu-ib--small', kp + 'dn-' + e.u, 'down', fill(T.queue.down, { t: s.title }), function () {
          moveQ(e.u, 1, kp);
        });
        dn.disabled = x === upcoming.length - 1;
        var rm = ib('mu-ib--small', kp + 'rm-' + e.u, 'close', fill(T.queue.remove, { t: s.title }), function () {
          removeQ(e.u, kp);
        });
        li.appendChild(up);
        li.appendChild(dn);
        li.appendChild(rm);
        // Dragging a song to another place in the queue.
        li.addEventListener('dragstart', function (ev) {
          dragU = e.u;
          li.classList.add('is-drag');
          try {
            ev.dataTransfer.effectAllowed = 'move';
            ev.dataTransfer.setData('text/plain', String(e.u));
          } catch (err) {
            /* some browsers keep the data to themselves */
          }
        });
        li.addEventListener('dragend', function () {
          dragU = null;
          li.classList.remove('is-drag');
        });
        li.addEventListener('dragover', function (ev) {
          if (dragU == null || dragU === e.u) return;
          ev.preventDefault();
          li.classList.add('is-over');
        });
        li.addEventListener('dragleave', function () {
          li.classList.remove('is-over');
        });
        li.addEventListener('drop', function (ev) {
          ev.preventDefault();
          var from = dragU;
          dragU = null;
          if (from == null || from === e.u) return;
          var fi = qIndex(from);
          var ti = qIndex(e.u);
          // Dropped on a song: it goes in that song's place (below it when it came from above).
          var all = S.list.filter(function (x) {
            return x.u !== from;
          });
          var j = -1;
          for (var y = 0; y < all.length; y++) if (all[y].u === e.u) j = y;
          var before = fi < ti ? (all[j + 1] ? all[j + 1].u : null) : e.u;
          dropQ(from, before);
        });
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      return wrap;
    }
    function lineAt(times, pos) {
      var at = -1;
      for (var i = 0; i < times.length; i++) if (times[i] <= pos) at = i;
      return at;
    }
    function lyricsPanel() {
      var wrap = el('div', 'mu-side-body mu-ly');
      wrap.setAttribute('data-scroll', 'lyrics');
      var times = now && !now.live ? WORDS[now.id] : null;
      if (!times) {
        var w = T.words;
        wrap.appendChild(empty(!now || now.live ? w.live : now.pod ? w.pod : now.bare ? w.bare : w.none, 'lyrics'));
        return wrap;
      }
      var at = lineAt(times, S.pos);
      var lines = T.lines[now.id];
      var ol = el('ol', 'mu-lines');
      ol.setAttribute('aria-label', P.lyrics + ': ' + now.title);
      times.forEach(function (t, i) {
        var li = el('li');
        var n = b('mu-ly-line', 'ly-' + i, lines[i], function () {
          seekTo(t);
        });
        n.setAttribute('data-t', String(t));
        n.setAttribute('data-i', String(i));
        if (i === at) n.setAttribute('aria-current', 'true');
        else if (i < at) n.setAttribute('data-past', 'true');
        li.appendChild(n);
        ol.appendChild(li);
      });
      wrap.appendChild(ol);
      return wrap;
    }

    /* ---------- menus, popovers, dialogs, toasts (inside the window) ---------- */

    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.offsetParent !== null;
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
    function menuNav(box, onSide) {
      box.addEventListener('keydown', function (e) {
        var items = Array.prototype.filter.call(box.querySelectorAll(':scope > .mu-mi'), function (n) {
          return !n.disabled && n.offsetParent !== null;
        });
        var i = items.indexOf(e.target);
        if (i < 0) return;
        var into = rtl ? 'ArrowLeft' : 'ArrowRight';
        var out = rtl ? 'ArrowRight' : 'ArrowLeft';
        var j = null;
        if (e.key === 'ArrowDown') j = (i + 1) % items.length;
        else if (e.key === 'ArrowUp') j = (i - 1 + items.length) % items.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = items.length - 1;
        else if (e.key === 'Tab') {
          e.preventDefault();
          closeTop();
          return;
        } else if (onSide && (e.key === into || e.key === out)) {
          if (onSide(e.key === into, e.target)) e.preventDefault();
          return;
        }
        if (j == null) return;
        e.preventDefault();
        items[j].focus();
      });
    }
    function mi(k, label, run, opts) {
      opts = opts || {};
      var n = b('mu-mi' + (opts.danger ? ' mu-mi--danger' : ''), k, null, function () {
        if (opts.keep) {
          run();
          return;
        }
        var back = S.menu && S.menu.k;
        ctx.keep({ menu: null, focus: back });
        run();
      });
      n.setAttribute('role', opts.role || (opts.radio ? 'menuitemradio' : 'menuitem'));
      if (opts.radio) n.setAttribute('aria-checked', String(!!opts.checked));
      if (opts.sub) {
        n.setAttribute('aria-haspopup', 'menu');
        n.setAttribute('aria-expanded', String(!!(S.menu && S.menu.sub)));
      }
      if (opts.glyph) n.appendChild(g(opts.glyph));
      else if (opts.radio) {
        var c = el('span', 'mu-mi-check');
        if (opts.checked) c.appendChild(g('check'));
        n.appendChild(c);
      }
      n.appendChild(el('span', 'mu-mi-label', label));
      if (opts.sub) n.appendChild(g('forward'));
      if (opts.disabled) n.disabled = true;
      return n;
    }
    function hr() {
      var h = el('hr');
      h.setAttribute('role', 'separator');
      return h;
    }
    function menuNode() {
      var m = S.menu;
      var box = el('div', 'mu-menu');
      box.setAttribute('role', 'menu');
      if (was.menu !== m.k) box.setAttribute('data-enter', 'true');
      var items = [];
      var add = null;
      var ids = [];
      var label;
      if (m.kind === 'song') {
        var s = song(m.id);
        if (!s) return null;
        ids = [m.id];
        label = s.title;
        items.push(
          mi(
            'mm-next',
            T.menu.next,
            function () {
              playNext(ids, { t: m.id });
            },
            { glyph: 'next' }
          )
        );
        items.push(
          mi(
            'mm-later',
            T.menu.later,
            function () {
              playLater(ids, { t: m.id });
            },
            { glyph: 'queue' }
          )
        );
        if (!s.pod) add = mi('mm-add', T.menu.add, openSub, { glyph: 'playlist', sub: true, keep: true });
        if (add) items.push(add);
        items.push(hr());
        if (!s.pod)
          items.push(
            mi(
              'mm-love',
              S.love[m.id] ? T.menu.unlove : T.menu.love,
              function () {
                toggleLove(m.id);
              },
              { glyph: S.love[m.id] ? 'heartOn' : 'heart' }
            )
          );
        if (!(S.view.p === 'al' && S.view.id === s.a))
          items.push(
            mi(
              'mm-album',
              T.menu.album,
              function () {
                go('al', s.a, true);
              },
              { glyph: 'album' }
            )
          );
        if (s.artist >= 0)
          items.push(
            mi(
              'mm-artist',
              T.menu.artist,
              function () {
                go('artist', s.artist, true);
              },
              { glyph: 'mic' }
            )
          );
        if (m.pl) {
          items.push(hr());
          items.push(
            mi(
              'mm-remove',
              T.menu.remove,
              function () {
                removeFromPl(m.pl, m.id);
              },
              { glyph: 'close', danger: true }
            )
          );
        }
        items.push(hr());
        items.push(
          mi(
            'mm-copy',
            T.menu.copy,
            function () {
              toast('copied', { t: m.id });
            },
            { glyph: 'share' }
          )
        );
      } else if (m.kind === 'album') {
        ids = albumIds(m.id);
        label = T.albums[m.id].title;
        items.push(
          mi(
            'mm-next',
            T.menu.next,
            function () {
              playNext(ids, { t: ids[0] });
            },
            { glyph: 'next' }
          )
        );
        items.push(
          mi(
            'mm-later',
            T.menu.later,
            function () {
              playLater(ids, { t: ids[0] });
            },
            { glyph: 'queue' }
          )
        );
        add = mi('mm-add', T.menu.add, openSub, { glyph: 'playlist', sub: true, keep: true });
        items.push(add);
        items.push(hr());
        items.push(
          mi(
            'mm-lib',
            inLib(m.id) ? T.menu.unlib : T.menu.lib,
            function () {
              toggleLib(m.id);
            },
            { glyph: inLib(m.id) ? 'close' : 'plus' }
          )
        );
        items.push(
          mi(
            'mm-artist',
            T.menu.artist,
            function () {
              go('artist', ALBUMS[m.id].artist, true);
            },
            { glyph: 'mic' }
          )
        );
      } else {
        var pl = plById(m.id);
        if (!pl) return null;
        ids = pl.songs;
        label = plName(pl);
        items.push(
          mi(
            'mm-rename',
            T.menu.rename,
            function () {
              startRename(m.id, 'head');
            },
            { glyph: 'pencil' }
          )
        );
        items.push(
          mi(
            'mm-next',
            T.menu.next,
            function () {
              playNext(ids, { t: ids[0] });
            },
            { glyph: 'next', disabled: !ids.length }
          )
        );
        items.push(
          mi(
            'mm-later',
            T.menu.later,
            function () {
              playLater(ids, { t: ids[0] });
            },
            { glyph: 'queue', disabled: !ids.length }
          )
        );
        items.push(hr());
        items.push(
          mi(
            'mm-delete',
            T.menu.del,
            function () {
              askDelete(m.id, 'pl-more');
            },
            { glyph: 'trash', danger: true }
          )
        );
      }
      box.setAttribute('aria-label', label);
      items.forEach(function (n) {
        box.appendChild(n);
      });
      function openSub() {
        ctx.set({ menu: Object.assign({}, S.menu, { sub: true }), focus: 'ms-first' });
      }
      if (m.sub && add) {
        var sub = el('div', 'mu-menu mu-sub');
        sub.setAttribute('role', 'menu');
        sub.setAttribute('aria-label', T.menu.add);
        if (was.sub !== m.k) sub.setAttribute('data-enter', 'true');
        var bk = mi(
          'ms-back',
          T.menu.back,
          function () {
            ctx.set({ menu: Object.assign({}, S.menu, { sub: false }), focus: 'mm-add' });
          },
          { glyph: 'back', keep: true }
        );
        bk.classList.add('mu-mi--back');
        sub.appendChild(bk);
        S.playlists.forEach(function (p, x) {
          var n = mi(
            'ms-' + p.id,
            plName(p),
            function () {
              addToPl(p.id, ids);
            },
            { glyph: 'playlist' }
          );
          if (x === 0) n.setAttribute('data-first', 'true');
          sub.appendChild(n);
        });
        sub.appendChild(hr());
        var nw = mi(
          'ms-new',
          T.menu.newPl,
          function () {
            startCreate(ids);
          },
          { glyph: 'plus' }
        );
        if (!S.playlists.length) nw.setAttribute('data-first', 'true');
        sub.appendChild(nw);
        menuNav(sub, function (into, target) {
          if (into) return false;
          ctx.set({ menu: Object.assign({}, S.menu, { sub: false }), focus: 'mm-add' });
          return true;
        });
        box.appendChild(sub);
      }
      menuNav(box, function (into, target) {
        if (target !== add) return false;
        if (into) openSub();
        return into;
      });
      // The pointer moving onto «Add to Playlist» opens its submenu, onto another item closes it (a move, not a
      // redraw under a still pointer, so the keyboard's Esc is not undone).
      // (Only where the submenu opens beside the menu: on a narrow window it covers the menu, and opens on a click.)
      function beside() {
        var w = win.getBoundingClientRect();
        var r = box.getBoundingClientRect();
        return Math.max(r.left - w.left, w.right - r.right) >= 214;
      }
      if (add)
        add.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'mouse' && S.menu && !S.menu.sub && beside())
            ctx.set({ menu: Object.assign({}, S.menu, { sub: true }) });
        });
      items.forEach(function (n) {
        if (n !== add && n.tagName === 'BUTTON')
          n.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'mouse' && S.menu && S.menu.sub)
              ctx.set({ menu: Object.assign({}, S.menu, { sub: false }) });
          });
      });
      placed.push({ node: box, k: m.k, sub: m.sub && add ? box.querySelector('.mu-sub') : null, add: add });
      return box;
    }
    function outPop() {
      // A popover (not a menu): the devices are a group of radios, the volume a slider under them.
      var box = el('div', 'mu-menu mu-pop');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-labelledby', 'mu-pop-title');
      if (was.pop !== S.popK) box.setAttribute('data-enter', 'true');
      var head = el('div', 'mu-pop-head', P.output);
      head.id = 'mu-pop-title';
      box.appendChild(head);
      var list = el('div', 'mu-out-list');
      list.setAttribute('role', 'radiogroup');
      list.setAttribute('aria-labelledby', 'mu-pop-title');
      P.outputs.forEach(function (o, i) {
        var n = mi(
          'out-' + i,
          o[0],
          function () {
            setOutput(i);
          },
          { radio: true, role: 'radio', checked: S.out === i, keep: true }
        );
        n.classList.add('mu-mi--out');
        var dev = el('span', 'mu-dev');
        dev.appendChild(g(OUTPUT_GLYPHS[i]));
        n.insertBefore(dev, n.querySelector('.mu-mi-label'));
        n.querySelector('.mu-mi-label').appendChild(el('small', null, o[1]));
        list.appendChild(n);
      });
      box.appendChild(list);
      var line = el('hr');
      line.setAttribute('aria-hidden', 'true');
      box.appendChild(line);
      var v = volume('out-');
      v.classList.add('mu-vol--pop');
      box.appendChild(v);
      menuNav(list);
      placed.push({ node: box, k: S.popK });
      return box;
    }
    function dialog() {
      var d = S.dialog;
      var veil = el('div', 'mu-veil');
      var box = el('div', 'mu-dialog');
      box.setAttribute('role', d.t === 'del' ? 'alertdialog' : 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'mu-dlg-title');
      if (was.dialog !== d.t) box.setAttribute('data-enter', 'true');
      function close() {
        ctx.set({ dialog: null, focus: S.opener });
      }
      var acts = el('div', 'mu-dlg-acts');
      if (d.t === 'del') {
        var pl = plById(d.id);
        var W = T.dialogs.del;
        var tile = el('span', 'mu-dlg-icon');
        tile.appendChild(g('trash'));
        box.appendChild(tile);
        var h = el('h2', null, fill(W[0], { p: plName(pl) }));
        h.id = 'mu-dlg-title';
        box.appendChild(h);
        var body = el('p', null, W[1]);
        body.id = 'mu-dlg-body';
        box.setAttribute('aria-describedby', body.id);
        box.appendChild(body);
        acts.appendChild(b('mu-dlg-key', 'dlg-cancel', W[2], close));
        acts.appendChild(
          b('mu-dlg-key mu-dlg-key--danger', 'dlg-ok', W[3], function () {
            confirmDelete(d.id);
          })
        );
      } else {
        var D = d.t === 'keys' ? T.dialogs.keys : T.dialogs.news;
        var h2 = el('h2', null, D[0]);
        h2.id = 'mu-dlg-title';
        box.appendChild(h2);
        if (d.t === 'keys') {
          var dl = el('dl', 'mu-keys');
          D[1].forEach(function (row) {
            var dt = el('dt');
            var kbd = el('kbd', null, onWin ? row[0].replace(/⌘ /g, 'Ctrl+') : row[0]);
            kbd.setAttribute('dir', 'ltr');
            dt.appendChild(kbd);
            dl.appendChild(dt);
            dl.appendChild(el('dd', null, row[1]));
          });
          box.appendChild(dl);
        } else {
          var ul = el('ul', 'mu-news');
          D[1].forEach(function (line) {
            var li = el('li');
            li.appendChild(g('check'));
            li.appendChild(el('span', null, line));
            ul.appendChild(li);
          });
          box.appendChild(ul);
        }
        acts.appendChild(b('mu-dlg-key mu-dlg-key--main', 'dlg-cancel', D[2], close));
      }
      box.appendChild(acts);
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      });
      trap(box);
      veil.appendChild(box);
      return veil;
    }
    function drawToast(host) {
      if (!S.toast) return;
      var t = S.toast;
      var v = t.v || {};
      var map = {};
      if (v.t != null) map.t = song(v.t) ? song(v.t).title : '';
      if (v.p != null) map.p = plName(plById(v.p));
      if (v.pl) map.p = plName(v.pl);
      if (v.a != null) map.a = T.albums[v.a] ? T.albums[v.a].title : '';
      if (v.o != null) map.o = P.outputs[v.o][0];
      var box = el('div', 'mu-toast');
      box.setAttribute('role', 'status');
      if (was.toast !== t.id) box.setAttribute('data-enter', 'true');
      box.appendChild(g('check'));
      box.appendChild(el('span', null, fill(T.toasts[t.k], map)));
      if (t.undo && S.undo) box.appendChild(b('mu-toast-key', 'toast-undo', T.toasts.undo, undo));
      host.appendChild(box);
    }

    /* ---------- the window, the menu bar, the dock ---------- */

    var M = T.menus;
    var plOpen = S.view.p === 'pl' ? S.view.id : null;
    var menus = [
      {
        label: M.file[0],
        items: [
          {
            label: M.file[1],
            keys: '⌘N',
            run: function () {
              startCreate(null);
            }
          },
          '-',
          {
            label: M.file[2],
            disabled: !plOpen,
            run: function () {
              startRename(plOpen, 'head');
            }
          },
          {
            label: M.file[3],
            disabled: !plOpen,
            run: function () {
              askDelete(plOpen, 'pl-more');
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
          { label: M.edit[1], keys: '⌘Z', disabled: !S.undo, run: undo },
          '-',
          {
            label: M.edit[2],
            keys: '⌘C',
            disabled: !now || !!now.live,
            run: function () {
              toast('copied', { t: nowId });
            }
          },
          { label: M.edit[3], keys: '⌘A', disabled: true },
          '-',
          { label: M.edit[4], keys: '⌘F', run: find }
        ]
      },
      {
        label: M.song[0],
        items: [
          { label: S.playing ? M.song[2] : M.song[1], keys: T.space, run: toggle },
          {
            label: M.song[3],
            keys: '⌘→',
            disabled: !canNext(),
            run: function () {
              next(false);
            }
          },
          { label: M.song[4], keys: '⌘←', disabled: !canPrev(), run: prev },
          '-',
          {
            label: M.song[5],
            checked: !!(now && !now.live && S.love[now.id]),
            disabled: !now || !!now.live,
            run: function () {
              toggleLove(nowId);
            }
          },
          '-',
          { label: M.song[6], disabled: !now || !!now.live, run: goCurrent },
          {
            label: M.song[7],
            disabled: !now || now.artist < 0,
            run: function () {
              go('artist', now.artist, true);
            }
          }
        ]
      },
      {
        label: M.view[0],
        items: [
          {
            label: M.view[1],
            keys: '⌥⌘S',
            checked: !!S.side,
            run: function () {
              ctx.set({
                side: !S.side,
                creating: false,
                renaming: S.renaming && S.renaming.at === 'sb' ? null : S.renaming
              });
            }
          },
          {
            label: M.view[2],
            keys: '⌥⌘M',
            checked: !!S.mini,
            run: function () {
              ctx.set(calm({ mini: !S.mini, focus: S.mini ? 'play' : 'mi-play' }));
            }
          },
          '-',
          {
            label: M.view[3],
            keys: '⌘L',
            checked: S.panel === 'lyrics' && !S.mini,
            run: function () {
              ctx.set({ panel: S.panel === 'lyrics' ? null : 'lyrics', mini: false });
            }
          },
          {
            label: M.view[4],
            keys: '⌥⌘U',
            checked: S.panel === 'queue' && !S.mini,
            run: function () {
              ctx.set({ panel: S.panel === 'queue' ? null : 'queue', mini: false });
            }
          }
        ]
      },
      {
        label: M.controls[0],
        items: [
          {
            label: M.controls[1],
            checked: !!S.shuffle,
            disabled: !!(now && now.live),
            run: function () {
              setShuffle(!S.shuffle);
            }
          },
          '-',
          {
            label: M.controls[2],
            checked: S.repeat === 0,
            run: function () {
              setRepeat(0);
            }
          },
          {
            label: M.controls[3],
            checked: S.repeat === 1,
            run: function () {
              setRepeat(1);
            }
          },
          {
            label: M.controls[4],
            checked: S.repeat === 2,
            run: function () {
              setRepeat(2);
            }
          },
          '-',
          {
            label: M.controls[5],
            keys: '⌘↑',
            disabled: S.vol >= 100 && !S.muted,
            run: function () {
              setVol((S.muted ? 0 : S.vol) + VOL_STEP);
            }
          },
          {
            label: M.controls[6],
            keys: '⌘↓',
            disabled: S.vol <= 0 || S.muted,
            run: function () {
              setVol(S.vol - VOL_STEP);
            }
          },
          '-',
          { label: M.controls[7], disabled: !now, run: goCurrent }
        ]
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
            run: function () {
              ctx.set({ dvWin: ctx.state.dvWin === 'full' ? 'open' : 'full' });
            }
          },
          '-',
          {
            label: M.window[3],
            checked: ctx.state.dvWin !== 'min' && ctx.state.dvWin !== 'closed',
            run: function () {
              ctx.set({ dvWin: 'open' });
            }
          }
        ]
      },
      {
        label: M.help[0],
        items: [
          {
            label: M.help[1],
            keys: '⌘/',
            run: function () {
              ctx.set(calm({ dialog: { t: 'keys' }, focus: 'dlg-cancel', opener: 'play' }));
            }
          },
          {
            label: M.help[2],
            run: function () {
              ctx.set(calm({ dialog: { t: 'news' }, focus: 'dlg-cancel', opener: 'play' }));
            }
          },
          '-',
          {
            label: M.help[3],
            run: function () {
              toast('report');
            }
          }
        ].concat(
          // On Windows «About» is in Help (on a Mac it is in the app's menu).
          onWin ? ['-', { label: DK.text.about.replace('{app}', T.app), run: DK.about }] : []
        )
      }
    ];

    if (S.mini) {
      win = DK.window({ title: P.mini, glyph: 'music', body: miniBody() });
      win.classList.add('mu-win', 'mu-mini');
    } else {
      var main = el('div', 'mu-main');
      var split = el('div', 'mu-split');
      var pane = el('div', 'mu-pane');
      var vk = S.view.p + '-' + (S.view.id == null ? '' : S.view.id);
      pane.setAttribute('data-scroll', 'pane-' + vk);
      pane.tabIndex = -1;
      var pg = currentPage();
      if (was.view !== vk) pg.setAttribute('data-enter', 'true');
      pane.appendChild(pg);
      split.appendChild(pane);
      if (S.panel) split.appendChild(sidePanel());
      main.appendChild(split);
      main.appendChild(bottomBar());
      if (S.np) main.appendChild(nowPlaying());
      drawToast(main);
      // The player is the window's toolbar: in the title bar on a Mac; on Windows and in the neutral look under the
      // window's menus, and at its foot on a wide window (the player bar of a Windows media app). With the toolbar
      // part's names, the lyrics, queue and output keys say their names (the transport keeps its icons).
      var tbar = DK.labels(toolbar(), '.mu-tb-end .mu-panel-keys > button, .mu-tb-end .mu-out');
      win = DK.window({
        title: T.app,
        glyph: 'music',
        bar: tbar,
        sidebar: S.side ? sidebar('sb') : null,
        body: main
      });
      win.classList.add('mu-win');
      win.setAttribute('data-mu-side', String(!!S.side));
      if (S.drawer) win.appendChild(drawer());
    }
    if (S.mini) drawToast(win);
    if (S.menu || S.pop) {
      var catcher = el('div', 'mu-catch');
      catcher.addEventListener('pointerdown', function () {
        ctx.set({ menu: null, pop: null });
      });
      win.appendChild(catcher);
    }
    if (S.menu) {
      var mn = menuNode();
      if (mn) win.appendChild(mn);
    }
    if (S.pop === 'out') win.appendChild(outPop());
    if (S.dialog) win.appendChild(dialog());
    var shownWin = ctx.state.dvWin === 'min' || ctx.state.dvWin === 'closed' ? 'away' : 'here';
    if (was.win !== 'here' && shownWin === 'here') win.setAttribute('data-enter', 'true');

    desk = DK.frame({
      app: T.app,
      glyph: 'music',
      menus: menus,
      // Help is the scene's own (the seventh menu). The app has no settings (Windows' File leaves the item out).
      help: 6,
      settings: false,
      // The tray window (the shell's tray part «menubar»): a small player from the menu bar on a Mac, from the
      // notification area on Windows.
      tray: { label: T.app, glyph: 'music', body: trayBody },
      window: win,
      dock: [
        'files',
        'browser',
        'mail',
        'messages',
        { glyph: 'music', label: T.app, open: true },
        'photos',
        'calendar',
        'notes',
        'settings',
        'trash'
      ]
    });
    desk.classList.add('mu-desk');
    // The mini player stays small on Windows too: no menus in it (its key brings the full window back).
    if (S.mini) {
      var miniMenus = win.querySelector('.wn-menubar');
      if (miniMenus) miniMenus.parentNode.removeChild(miniMenus);
    }

    // The keyboard anywhere in the example: Space plays or pauses (not in a field), ⌘→ ⌘← move through the songs,
    // ⌘↑ ⌘↓ the volume, ⌘F searches, the keyboard's media keys work, Esc closes what is on top.
    desk.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      var t = e.target;
      var tag = t && t.tagName;
      var typing = (tag === 'INPUT' && t.type !== 'range') || tag === 'TEXTAREA' || tag === 'SELECT';
      var mod = e.metaKey || e.ctrlKey;
      if (e.key === 'Escape') {
        if (closeTop()) e.preventDefault();
        return;
      }
      if (e.key === 'MediaPlayPause') {
        e.preventDefault();
        toggle();
        return;
      }
      if (e.key === 'MediaTrackNext') {
        e.preventDefault();
        next(false);
        return;
      }
      if (e.key === 'MediaTrackPrevious') {
        e.preventDefault();
        prev();
        return;
      }
      if (e.key === 'MediaStop') {
        e.preventDefault();
        ctx.set({ playing: false, pos: 0 });
        return;
      }
      if (mod && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        find();
        return;
      }
      if (typing) return;
      if (e.key === ' ' && !mod) {
        var key = t.closest && t.closest('button');
        if (!key || key.classList.contains('mu-row-main')) {
          e.preventDefault();
          toggle();
        }
        return;
      }
      if (!mod || e.altKey) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setVol((S.muted ? 0 : S.vol) + VOL_STEP);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setVol(S.vol - VOL_STEP);
      }
    });

    /* ---------- once on screen ---------- */

    function paint() {
      if (!desk || !now) return;
      var d = now.dur;
      var p = S.pos;
      Array.prototype.forEach.call(desk.querySelectorAll('[data-mu="el"]'), function (n) {
        n.textContent = clock(p);
      });
      Array.prototype.forEach.call(desk.querySelectorAll('[data-mu="rm"]'), function (n) {
        n.textContent = '−' + clock(d - Math.floor(p));
      });
      Array.prototype.forEach.call(desk.querySelectorAll('input[data-mu="seek"]'), function (n) {
        if (now.live) return;
        if (!seeking || n !== (rootNode && rootNode.activeElement)) n.value = String(Math.floor(p));
        n.setAttribute('aria-valuetext', fill(P.at, { a: clock(p), b: clock(d) }));
        rangeFill(n, p / d);
      });
      Array.prototype.forEach.call(desk.querySelectorAll('[data-mu="bar"]'), function (n) {
        n.style.inlineSize = (now.live ? 100 : Math.min(100, (p / d) * 100)) + '%';
      });
      var times = !now.live && WORDS[now.id];
      if (!times) return;
      var at = lineAt(times, p);
      var box = desk.querySelector('.mu-ly');
      if (!box) return;
      var moved = null;
      Array.prototype.forEach.call(box.querySelectorAll('.mu-ly-line'), function (n) {
        var i = Number(n.getAttribute('data-i'));
        var was2 = n.getAttribute('aria-current') === 'true';
        if (i === at) {
          if (!was2) moved = n;
          n.setAttribute('aria-current', 'true');
          n.removeAttribute('data-past');
        } else {
          n.removeAttribute('aria-current');
          if (i < at) n.setAttribute('data-past', 'true');
          else n.removeAttribute('data-past');
        }
      });
      if (moved) follow(box, moved, true);
    }
    function follow(box, line, smooth) {
      var top = line.offsetTop - box.clientHeight * 0.32;
      box.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduced() ? 'smooth' : 'auto' });
    }

    if (live) {
      // What appeared in this drawing moves in once; the next drawing knows it was there.
      var shown = {
        view: S.mini ? was.view : S.view.p + '-' + (S.view.id == null ? '' : S.view.id),
        menu: S.menu ? S.menu.k : null,
        sub: S.menu && S.menu.sub ? S.menu.k : null,
        pop: S.pop ? S.popK : null,
        dialog: S.dialog ? S.dialog.t : null,
        panel: S.mini ? null : S.panel,
        np: !!S.np && !S.mini,
        drawer: !!S.drawer && !S.mini,
        toast: S.toast ? S.toast.id : null,
        win: shownWin
      };
      var lyBefore = was.lyFor;
      shown.lyFor = lyBefore;
      was = shown;

      Promise.resolve().then(function () {
        if (!desk.isConnected) return;
        rootNode = desk.getRootNode();
        // The rails come back where they were left.
        rails.forEach(function (r) {
          if (S.rail[r.name]) r.list.scrollLeft = S.rail[r.name];
          edges(r.list, r.prev, r.next);
        });
        // Menus and popovers stand next to their key, inside the window.
        placed.forEach(function (m) {
          place(m);
        });
        // The lyrics show the line being sung.
        var box = desk.querySelector('.mu-ly');
        var line = box && box.querySelector('.mu-ly-line[aria-current="true"]');
        if (line && lyBefore !== now.id + ':' + S.panel) follow(box, line, false);
        was.lyFor = box ? now.id + ':' + S.panel : null;
        // The element a change asked for takes the focus.
        if (S.focus) {
          var want = S.focus;
          S.focus = null;
          var n =
            want === 'ms-first'
              ? desk.querySelector('.mu-sub [data-first="true"]')
              : desk.querySelector('[data-k="' + want + '"]');
          if (n && !n.disabled && n.offsetParent !== null) n.focus({ preventScroll: true });
        }
      });

      // The clock of the song: the times, the seek bars and the lyrics move in place (no redraw); at the end the
      // next song comes.
      if (ticker) window.clearInterval(ticker);
      ticker = null;
      if (S.playing && now) {
        var last = Date.now();
        var id = window.setInterval(function () {
          if (!desk.isConnected) {
            window.clearInterval(id);
            if (ticker === id) ticker = null;
            return;
          }
          var t = Date.now();
          var dt = (t - last) / 1000;
          last = t;
          if (seeking) return;
          var p = S.pos + dt;
          if (!now.live && p >= now.dur) {
            window.clearInterval(id);
            ticker = null;
            next(true);
            return;
          }
          ctx.keep({ pos: p });
          paint();
        }, 250);
        ticker = id;
      }
    }

    function place(m) {
      var opener = desk.querySelector('[data-k="' + m.k + '"]');
      var node = m.node;
      var w = win.getBoundingClientRect();
      var box = node.getBoundingClientRect();
      var top;
      var end;
      // The mini player is smaller than its popover: there it may stand out of the window, inside the desktop.
      var d = S.mini ? desk.getBoundingClientRect() : w;
      var bar = S.mini ? desk.querySelector('.dv-menubar') : null;
      var lo = d.top - w.top + 8 + (bar ? bar.offsetHeight : 0);
      var hi = d.bottom - w.top - box.height - 8;
      var endLo = (rtl ? d.left - w.left : w.right - d.right) + 8;
      var endHi = (rtl ? d.left - w.left : w.right - d.right) + d.width - box.width - 8;
      if (opener && opener.offsetParent !== null) {
        var o = opener.getBoundingClientRect();
        top = o.bottom - w.top + 4;
        if (top > hi) top = o.top - w.top - box.height - 4;
        end = rtl ? o.left - w.left : w.right - o.right;
      } else {
        top = (w.height - box.height) / 2;
        end = (w.width - box.width) / 2;
      }
      top = Math.max(lo, Math.min(top, hi));
      end = Math.max(endLo, Math.min(end, endHi));
      node.style.insetBlockStart = Math.round(top) + 'px';
      node.style.insetInlineEnd = Math.round(end) + 'px';
      if (m.sub && m.add) {
        // The submenu opens beside the menu, on the side that has room (over it when neither has).
        var sub = m.sub;
        var sb = sub.getBoundingClientRect();
        var room = w.width - end - box.width;
        sub.style.insetBlockStart = Math.max(0, m.add.offsetTop - 5) + 'px';
        if (room >= sb.width + 4) sub.setAttribute('data-side', 'start');
        else if (end >= sb.width + 4) sub.setAttribute('data-side', 'end');
        else {
          sub.setAttribute('data-side', 'over');
          sub.style.insetBlockStart = '0px';
        }
        var s2 = sub.getBoundingClientRect();
        if (s2.bottom > w.bottom - 8 && sub.getAttribute('data-side') !== 'over')
          sub.style.insetBlockStart =
            Math.max(8 - top, parseFloat(sub.style.insetBlockStart) - (s2.bottom - w.bottom + 8)) + 'px';
        sub.setAttribute('data-placed', 'true');
      }
      node.setAttribute('data-placed', 'true');
    }

    return desk;
  }

  /* ---------------------------------------------------------------- styles */

  var CSS = [
    // Plain keys take the app's look; the identity's button recipe keeps its own (low specificity on purpose).
    ':where(.mu-win, .mu-tray) button:where(:not(.hw-btn)) { cursor: default; background: none; border: 0; padding: 0; margin: 0; color: inherit; font: inherit; text-align: inherit; }',
    ':where(.mu-win) input { font: inherit; color: inherit; }',
    '.mu-win :focus-visible, .mu-tray :focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 1px; }',
    // The kit's window opens with a small zoom on every drawing; this one only when it comes on screen.
    '.mu-win.dv-window { animation: none; }',
    '.mu-win[data-enter] { animation: mu-open 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes mu-open { from { transform: scale(0.96); opacity: 0; } }',
    '@keyframes mu-fade { from { opacity: 0; } }',
    '.mu-win .dv-titlebar { min-block-size: 54px; gap: 12px; padding-inline: 14px 10px; }',
    // Windows and the neutral look (the desktop app shell, part B2): the player under the window's menus, and at the
    // window's foot when the window is wide (a Windows media app's player bar); tighter rows when compact.
    '.wn-window > .mu-tb { flex: none; min-block-size: 54px; gap: 12px; padding-block: 4px 8px; padding-inline: 12px; }',
    '@container scene (min-width: 34.0625rem) { .wn-window.mu-win:not(.mu-mini) > .mu-tb { order: 5; padding-block: 8px; background: var(--color-surface); border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); border-block-end: 0; } }',
    '.wn-window.mu-mini { overflow: visible; }',
    '.dk-win[data-density="compact"] .mu-row { min-block-size: 30px; }',
    '.dk-win[data-density="compact"] .mu-sidebar { gap: 10px; }',
    '.dk-win[data-density="compact"] .mu-nav-item { min-block-size: 24px; }',
    // The tray window's small player.
    '.mu-tray { display: grid; gap: 10px; }',
    '.mu-tray-top { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }',
    '.mu-tray .mu-transport { justify-content: center; }',
    '.mu-win .dv-sidebar { inline-size: 218px; }',
    '.mu-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.mu-g { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 18px; block-size: 18px; }',
    '.mu-g svg { inline-size: 100%; block-size: 100%; }',

    // Keys
    '.mu-ib { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; border-radius: 7px; color: var(--color-on-surface); transition: background-color 0.15s, color 0.15s, transform 0.15s, opacity 0.15s; }',
    '.mu-ib:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.mu-ib:active:not(:disabled) { transform: scale(0.92); }',
    '.mu-ib:disabled { opacity: 0.35; }',
    '.mu-ib[aria-pressed="true"] { color: var(--color-accent-text); }',
    '.mu-toggle[aria-pressed="true"]::after { content: ""; position: absolute; inset-block-end: 1px; inset-inline: 0; margin-inline: auto; inline-size: 4px; block-size: 4px; border-radius: 50%; background: currentColor; }',
    '.mu-ib--small { inline-size: 24px; block-size: 24px; border-radius: 6px; }',
    '.mu-ib--small .mu-g { inline-size: 15px; block-size: 15px; }',
    '.mu-play { inline-size: 36px; block-size: 36px; border-radius: 50%; }',
    '.mu-play .mu-g { inline-size: 24px; block-size: 24px; }',
    '.mu-link { color: inherit; border-radius: 3px; }',
    '.mu-link:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.mu-soft { display: inline-flex; align-items: center; gap: 6px; min-block-size: 34px; padding-inline: 12px 14px; border-radius: 8px; font-weight: 600; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); transition: background-color 0.15s, transform 0.15s; }',
    '.mu-soft:hover:not(:disabled) { background: color-mix(in srgb, var(--color-primary) 19%, transparent); }',
    '.mu-soft:active:not(:disabled) { transform: scale(0.97); }',
    '.mu-soft:disabled { opacity: 0.4; }',
    '.mu-soft .mu-g { inline-size: 16px; block-size: 16px; }',
    '.mu-round { inline-size: 34px; block-size: 34px; border-radius: 50%; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.mu-round:hover:not(:disabled) { background: color-mix(in srgb, var(--color-primary) 19%, transparent); }',
    '.mu-textkey { padding-block: 2px; padding-inline: 6px; border-radius: 5px; font-size: 12px; font-weight: 600; color: var(--color-accent-text); }',
    '.mu-textkey:disabled { opacity: 0.4; }',

    // The toolbar: the player
    '.mu-tb { display: flex; align-items: center; gap: 10px; flex: 1; min-inline-size: 0; }',
    '.mu-tb-nav { display: none; align-items: center; gap: 4px; flex: 1; min-inline-size: 0; }',
    '.mu-tb-title { flex: 1; min-inline-size: 0; text-align: center; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-transport { display: flex; align-items: center; gap: 2px; flex: none; }',
    '.mu-lcd { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 8px; flex: 1 1 0; min-inline-size: 0; max-inline-size: 34rem; margin-inline: auto; padding-block: 3px; padding-inline: 3px 10px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.mu-lcd-art { display: block; border-radius: 6px; }',
    '.mu-lcd-art .mu-art { inline-size: 40px; border-radius: 6px; }',
    '.mu-lcd-text { display: grid; min-inline-size: 0; }',
    '.mu-lcd-line { display: flex; align-items: center; justify-content: center; gap: 2px; min-inline-size: 0; }',
    '.mu-lcd-title { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; line-height: 1.35; }',
    '.mu-lcd-title:hover { text-decoration: underline; }',
    '.mu-lcd-who { display: flex; justify-content: center; min-inline-size: 0; overflow: hidden; font-size: 11px; line-height: 1.35; white-space: nowrap; color: var(--color-muted-text); }',
    '.mu-lcd-who > * { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }',
    '.mu-lcd-who > .mu-link { flex: none; max-inline-size: 60%; }',
    '.mu-dot { flex: none; white-space: pre; }',
    '.mu-seek { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 6px; }',
    '.mu-time { min-inline-size: 2.8em; font-family: var(--font-numerals); font-size: 10.5px; line-height: 1; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.mu-time--end { text-align: end; }',
    '.mu-live { color: var(--color-danger); font-weight: 700; }',
    '.mu-range { -webkit-appearance: none; appearance: none; display: block; inline-size: 100%; min-inline-size: 0; block-size: 14px; margin: 0; padding: 0; border-radius: 2px; cursor: pointer; background: linear-gradient(var(--color-on-surface), var(--color-on-surface)) 0 50% / 0% 4px no-repeat, linear-gradient(color-mix(in srgb, var(--color-on-surface) 17%, transparent), color-mix(in srgb, var(--color-on-surface) 17%, transparent)) 0 50% / 100% 4px no-repeat; }',
    '.mu-range:disabled { cursor: default; }',
    '.mu-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 11px; height: 11px; border-radius: 50%; background: var(--color-on-surface); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 40%, transparent); opacity: 0; transition: opacity 0.15s; }',
    '.mu-range::-moz-range-thumb { width: 11px; height: 11px; border: 0; border-radius: 50%; background: var(--color-on-surface); opacity: 0; }',
    '.mu-range:hover::-webkit-slider-thumb, .mu-range:focus-visible::-webkit-slider-thumb, .mu-range:active::-webkit-slider-thumb { opacity: 1; }',
    '.mu-range:hover::-moz-range-thumb, .mu-range:focus-visible::-moz-range-thumb { opacity: 1; }',
    '.mu-range:disabled::-webkit-slider-thumb { opacity: 0; }',
    '.mu-range--vol { flex: none; inline-size: 84px; }',
    '.mu-vol { display: flex; align-items: center; gap: 2px; }',
    '.mu-tb-end { display: flex; align-items: center; gap: 4px; flex: none; }',
    '.mu-panel-keys { display: flex; gap: 2px; }',
    '.mu-out[aria-pressed="true"] { color: var(--color-accent-text); }',

    // The sidebar
    '.mu-sidebar { display: grid; align-content: start; gap: 16px; padding-block: 10px 18px; padding-inline: 10px; }',
    '.mu-search { display: flex; align-items: center; gap: 6px; min-block-size: 30px; padding-inline: 8px 4px; border-radius: 8px; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.mu-search:focus-within { box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 45%, transparent); }',
    '.mu-search .mu-g { inline-size: 15px; block-size: 15px; }',
    '.mu-search input { flex: 1; min-inline-size: 0; block-size: 28px; padding: 0; border: 0; outline: none; background: none; color: var(--color-on-surface); }',
    '.mu-search input::placeholder { color: var(--color-muted-text); }',
    '.mu-search input:focus-visible { outline: none; }',
    '.mu-clear { inline-size: 22px; block-size: 22px; border-radius: 50%; }',
    '.mu-clear .mu-g { inline-size: 13px; block-size: 13px; }',
    '.mu-search--page { display: none; min-block-size: 38px; margin-block-end: 16px; }',
    '.mu-win[data-mu-side="false"] .mu-search--page { display: flex; }',
    '.mu-group { display: grid; gap: 1px; }',
    '.mu-group-head { display: flex; align-items: center; justify-content: space-between; min-block-size: 22px; padding-inline: 8px 2px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.mu-nav-item { display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 30px; padding-inline: 8px; border-radius: 7px; transition: background-color 0.12s; }',
    '.mu-nav-item .mu-g { inline-size: 17px; block-size: 17px; color: var(--color-accent-text); }',
    '.mu-nav-item > span:last-child { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-nav-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.mu-nav-item[aria-current="page"] { font-weight: 600; background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); }',
    '.mu-name { inline-size: 100%; min-inline-size: 0; min-block-size: 30px; padding-inline: 8px; border: 1px solid var(--color-focus-ring); border-radius: 7px; outline: none; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 30%, transparent); }',
    '.mu-name--head { min-block-size: 40px; font-family: var(--font-heading); font-size: 22px; font-weight: 700; }',

    // The main area: the page, the side panel, the bottom bar (narrow)
    '.mu-main.dv-win-main { position: relative; display: flex; flex-direction: column; overflow: hidden; }',
    '.mu-split { position: relative; display: flex; flex: 1; min-block-size: 0; }',
    '.mu-pane { position: relative; flex: 1; min-inline-size: 0; overflow-x: hidden; overflow-y: auto; container: mu-pane / inline-size; padding-block: 14px 28px; padding-inline: 24px; }',
    '.mu-pane:focus { outline: none; }',
    '.mu-page[data-enter] { animation: mu-rise 0.32s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes mu-rise { from { opacity: 0; transform: translateY(8px); } }',
    '.mu-h1 { margin-block: 0 14px; font-family: var(--font-heading); font-size: 26px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.mu-back { display: inline-flex; align-items: center; gap: 2px; max-inline-size: 100%; margin-block-end: 6px; padding-block: 2px; padding-inline: 2px 8px; border-radius: 6px; font-size: 12.5px; font-weight: 600; color: var(--color-accent-text); }',
    '.mu-back > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-back .mu-g { inline-size: 16px; block-size: 16px; }',
    '.mu-back:hover { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.mu-sec { margin-block-end: 24px; }',
    '.mu-sec-head { display: flex; align-items: center; gap: 8px; margin-block-end: 10px; }',
    '.mu-sec-head h2 { flex: 1; min-inline-size: 0; margin: 0; font-family: var(--font-heading); font-size: 17px; font-weight: 700; overflow-wrap: anywhere; }',
    '.mu-sub { margin-block: -8px 14px; color: var(--color-muted-text); }',
    '.mu-muted { color: var(--color-muted-text); }',
    '.mu-pagehead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-block-end: 14px; }',
    '.mu-pagehead .mu-h1 { margin: 0; }',
    '.mu-seg { display: inline-flex; flex-wrap: wrap; padding: 2px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.mu-seg > button { min-block-size: 24px; padding-inline: 10px; border-radius: 6px; font-size: 12px; font-weight: 600; color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.mu-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.mu-empty { display: grid; justify-items: center; gap: 4px; padding-block: 28px; padding-inline: 12px; text-align: center; color: var(--color-muted-text); }',
    '.mu-empty .mu-g { inline-size: 34px; block-size: 34px; margin-block-end: 6px; color: color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.mu-empty strong { font-size: 14px; color: var(--color-on-surface); }',
    '.mu-note { max-inline-size: 46rem; margin-block: 0 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.mu-foot { margin-block: 12px 22px; font-size: 12px; color: var(--color-muted-text); }',

    // Album art: drawn from the identity's colors (no pictures)
    '.mu-art { position: relative; display: block; flex: none; inline-size: 100%; aspect-ratio: 1; overflow: hidden; isolation: isolate; container-type: inline-size; border-radius: 8px; color: var(--color-primary-50); background: var(--color-neutral-700); box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-950) 18%, transparent); }',
    '.mu-art::before, .mu-art::after { content: ""; position: absolute; pointer-events: none; }',
    '.mu-art[data-art="a0"] { background: radial-gradient(circle at 74% 24%, var(--color-warning) 0 7%, transparent 7.6%), linear-gradient(180deg, var(--color-primary-900), var(--color-secondary-700) 70%, var(--color-secondary-500)); }',
    '.mu-art[data-art="a0"]::after { inset-inline: 0; inset-block-end: 0; block-size: 46%; background: var(--color-neutral-950); clip-path: polygon(0 45%, 10% 45%, 10% 22%, 14% 22%, 14% 58%, 23% 58%, 23% 8%, 27% 0, 31% 8%, 31% 38%, 41% 38%, 41% 18%, 50% 18%, 50% 52%, 58% 52%, 58% 28%, 66% 28%, 66% 12%, 72% 12%, 72% 44%, 80% 44%, 80% 30%, 90% 30%, 90% 60%, 100% 60%, 100% 100%, 0 100%); }',
    '.mu-art[data-art="a0"]::before { inset-inline: 0; inset-block-end: 0; z-index: 1; block-size: 30%; background: radial-gradient(circle, var(--color-warning) 0 1px, transparent 1.6px) 0 0 / 7% 14%; opacity: 0.8; }',
    '.mu-art[data-art="a1"] { background: radial-gradient(circle at 30% 30%, var(--color-warning) 0 12%, transparent 12.6%), linear-gradient(180deg, var(--color-primary-200) 0 50%, var(--color-primary-500) 50% 68%, var(--color-primary-700) 68% 70%, color-mix(in srgb, var(--color-warning) 45%, var(--color-primary-50)) 70%); }',
    '.mu-art[data-art="a1"]::after { inset-inline: 0; inset-block-end: 0; block-size: 30%; background: var(--color-neutral-800); clip-path: polygon(46% 0, 54% 0, 86% 100%, 14% 100%); }',
    '.mu-art[data-art="a1"]::before { inset-inline: 0; inset-block-end: 0; z-index: 1; block-size: 30%; background: linear-gradient(180deg, var(--color-warning) 0 12%, transparent 12% 30%, var(--color-warning) 30% 46%, transparent 46% 68%, var(--color-warning) 68% 88%, transparent 88%); clip-path: polygon(49.5% 0, 50.5% 0, 52% 100%, 48% 100%); }',
    '.mu-art[data-art="a2"] { background: repeating-radial-gradient(circle at 50% 100%, var(--color-warning) 0 7%, var(--color-danger) 7% 14%, var(--color-secondary-800) 14% 21%); }',
    '.mu-art[data-art="a2"]::after { inset-inline: 0; inset-block-start: 0; block-size: 34%; background: linear-gradient(180deg, var(--color-secondary-900), transparent); }',
    '.mu-art[data-art="a3"] { background: radial-gradient(circle, var(--color-primary-300) 0 1.2px, transparent 1.8px) 0 0 / 12.5% 12.5%, radial-gradient(circle at 70% 76%, var(--color-secondary-500), transparent 55%), linear-gradient(160deg, var(--color-neutral-950), var(--color-primary-900)); }',
    '.mu-art[data-art="a3"]::after { inset-inline: 18%; inset-block: 18%; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--color-primary-300) 80%, transparent); box-shadow: 0 0 18px color-mix(in srgb, var(--color-primary-300) 60%, transparent), inset 0 0 18px color-mix(in srgb, var(--color-primary-300) 40%, transparent); }',
    '.mu-art[data-art="a4"] { background: radial-gradient(circle at 26% 28%, var(--color-secondary-300), transparent 42%), radial-gradient(circle at 76% 74%, var(--color-primary-300), transparent 48%), linear-gradient(135deg, var(--color-secondary-100), var(--color-primary-100)); }',
    '.mu-art[data-art="a4"]::after { inset-inline: 22%; inset-block: 32% 30%; border: 2px solid var(--color-secondary-700); border-radius: 4px; }',
    '.mu-art[data-art="a4"]::before { inset-inline: 22%; inset-block-start: 32%; block-size: 22%; background: var(--color-secondary-700); clip-path: polygon(0 0, 100% 0, 50% 100%); opacity: 0.85; }',
    '.mu-art[data-art="a5"] { background: radial-gradient(ellipse 70% 38% at 28% 100%, var(--color-warning) 0 98%, transparent 100%), radial-gradient(ellipse 80% 44% at 86% 106%, color-mix(in srgb, var(--color-warning) 70%, var(--color-danger)) 0 98%, transparent 100%), radial-gradient(circle at 68% 28%, var(--color-primary-50) 0 6%, transparent 6.6%), linear-gradient(180deg, var(--color-secondary-900), var(--color-primary-700)); }',
    '.mu-art[data-art="a5"]::after { inset: 0; background: radial-gradient(circle, var(--color-primary-50) 0 0.8px, transparent 1.4px) 0 0 / 11% 9%; opacity: 0.6; clip-path: inset(0 0 55% 0); }',
    '.mu-art[data-art="a6"] { background: linear-gradient(118deg, transparent 0 46%, var(--color-danger) 46% 58%, transparent 58%), repeating-linear-gradient(0deg, color-mix(in srgb, var(--color-neutral-50) 7%, transparent) 0 2px, transparent 2px 9px), var(--color-neutral-950); }',
    '.mu-art[data-art="a6"]::after { inset-inline: 24%; inset-block: 24%; border-radius: 50%; border: 3px solid var(--color-neutral-50); opacity: 0.9; }',
    '.mu-art[data-art="a7"] { background: radial-gradient(circle at 50% 30%, var(--color-warning) 0 13%, transparent 13.6%), linear-gradient(180deg, var(--color-primary-100) 0 62%, color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-700)) 62%); }',
    '.mu-art[data-art="a7"]::after { inset-inline: 26%; inset-block: 44% 22%; background: color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-800)); clip-path: polygon(0 18%, 14% 18%, 14% 0, 28% 0, 28% 18%, 72% 18%, 72% 0, 86% 0, 86% 18%, 100% 18%, 100% 100%, 60% 100%, 60% 62%, 40% 62%, 40% 100%, 0 100%); }',
    '.mu-art[data-art="a8"] { background: radial-gradient(circle at 64% 34%, var(--color-primary-50) 0 15%, transparent 15.6%), radial-gradient(circle at 64% 34%, color-mix(in srgb, var(--color-primary-50) 45%, transparent) 0 20%, transparent 40%), linear-gradient(200deg, var(--color-primary-400), var(--color-secondary-400) 60%, var(--color-secondary-600)); }',
    '.mu-art[data-art="a9"] { background: repeating-linear-gradient(0deg, color-mix(in srgb, var(--color-neutral-950) 24%, transparent) 0 1px, transparent 1px 4px), conic-gradient(from 210deg at 50% 50%, var(--color-success), var(--color-info), var(--color-secondary), var(--color-danger), var(--color-warning), var(--color-success)); }',
    '.mu-art[data-art="a10"] { background: radial-gradient(circle at 80% 18%, var(--color-primary-300), transparent 50%), linear-gradient(150deg, var(--color-primary-500), var(--color-primary-900)); }',
    '.mu-art[data-art="a11"] { background: radial-gradient(circle at 20% 80%, var(--color-secondary-300), transparent 50%), linear-gradient(150deg, var(--color-secondary-500), var(--color-secondary-900)); }',
    '.mu-art[data-art="a12"] { background: radial-gradient(circle at 78% 22%, color-mix(in srgb, var(--color-success) 70%, transparent), transparent 55%), linear-gradient(150deg, var(--color-neutral-600), var(--color-neutral-900)); }',
    '.mu-art[data-art^="a1"] > .mu-g { position: absolute; inset: 0; margin: auto; inline-size: 44%; block-size: 44%; }',
    '.mu-art[data-art="m0"] { background: radial-gradient(circle at 80% 15%, var(--color-secondary-300), transparent 50%), linear-gradient(160deg, var(--color-danger), var(--color-secondary-700)); }',
    '.mu-art[data-art="m1"] { background: radial-gradient(circle at 20% 20%, var(--color-primary-200), transparent 50%), linear-gradient(160deg, var(--color-primary-400), var(--color-primary-800)); }',
    '.mu-art[data-art="m2"] { background: radial-gradient(circle at 80% 80%, var(--color-secondary-400), transparent 55%), linear-gradient(160deg, var(--color-warning), var(--color-danger)); }',
    '.mu-art[data-art="m3"] { background: radial-gradient(circle at 25% 75%, var(--color-primary-300), transparent 50%), linear-gradient(160deg, var(--color-success), var(--color-primary-700)); }',
    '.mu-art[data-art^="s"] { background: linear-gradient(160deg, var(--color-primary-600), var(--color-neutral-950)); }',
    '.mu-art[data-art="s0"] { background: radial-gradient(circle at 50% 120%, var(--color-danger) 0 32%, transparent 72%), linear-gradient(160deg, var(--color-neutral-800), var(--color-neutral-950)); }',
    '.mu-art[data-art="s1"] { background: radial-gradient(circle at 80% 20%, var(--color-warning), transparent 60%), linear-gradient(160deg, color-mix(in srgb, var(--color-warning) 60%, var(--color-neutral-900)), var(--color-neutral-950)); }',
    '.mu-art[data-art="s2"] { background: radial-gradient(circle at 20% 80%, var(--color-secondary-500), transparent 60%), linear-gradient(160deg, var(--color-secondary-800), var(--color-neutral-950)); }',
    '.mu-art[data-art="s3"] { background: radial-gradient(circle at 80% 80%, var(--color-primary-400), transparent 60%), linear-gradient(160deg, var(--color-primary-700), var(--color-neutral-950)); }',
    '.mu-art[data-art="s4"] { background: radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--color-success) 80%, transparent), transparent 60%), linear-gradient(160deg, var(--color-neutral-700), var(--color-neutral-950)); }',
    '.mu-art[data-art="s5"] { background: radial-gradient(circle at 75% 25%, var(--color-danger), transparent 60%), linear-gradient(160deg, var(--color-neutral-800), var(--color-neutral-950)); }',
    '.mu-art[data-art^="s"] > .mu-g { position: absolute; inset-block-start: 10%; inset-inline-start: 10%; inline-size: 24%; block-size: 24%; }',
    '.mu-art-words { position: absolute; inset-inline: 10%; inset-block-end: 9%; display: grid; line-height: 1.1; text-align: start; text-shadow: 0 1px 2px color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.mu-art-words small { font-size: 8cqi; font-weight: 600; opacity: 0.9; }',
    '.mu-art-words strong { font-family: var(--font-heading); font-size: 12cqi; font-weight: 800; overflow-wrap: anywhere; }',
    '.mu-art-letter { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-heading); font-size: 40cqi; font-weight: 700; line-height: 1; text-shadow: 0 2px 8px color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.mu-art[data-art="grid"] { display: grid; grid-template-columns: 1fr 1fr; background: var(--color-neutral-800); }',
    '.mu-art--tile { border-radius: 0; box-shadow: none; }',
    '.mu-art[data-art="blank"] { color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.mu-art[data-art="blank"] > .mu-g { position: absolute; inset: 0; margin: auto; inline-size: 38%; block-size: 38%; }',
    '.mu-art--round { border-radius: 50%; }',
    '.mu-art--round::before, .mu-art--round::after, .mu-genre > .mu-art::before, .mu-genre > .mu-art::after, .mu-genre-head > .mu-art::before, .mu-genre-head > .mu-art::after { display: none; }',
    '.mu-art--thumb { inline-size: 32px; border-radius: 5px; }',
    '.mu-art--thumb > :not(.mu-art) { display: none; }',
    '.mu-art--big { max-inline-size: 190px; border-radius: 10px; box-shadow: 0 18px 40px -14px color-mix(in srgb, var(--color-neutral-950) 55%, transparent); }',
    '.mu-art--big.mu-art--round { border-radius: 50%; }',
    '.mu-art--fill { position: absolute; inset: 0; z-index: -2; inline-size: auto; aspect-ratio: auto; border-radius: 0; box-shadow: none; }',
    '.mu-art--fill > *, .mu-art--fill::before, .mu-art--fill::after { display: none; }',
    '.mu-art--np { inline-size: min(240px, 72%); border-radius: 12px; box-shadow: 0 22px 44px -18px color-mix(in srgb, var(--color-neutral-950) 60%, transparent); }',
    '.mu-art--mini { inline-size: 84px; border-radius: 8px; }',
    '.mu-art--top { inline-size: 88px; }',

    // Cards, grids, rails, the picks
    '.mu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 136px), 1fr)); gap: 18px 16px; margin: 0; padding: 0; list-style: none; }',
    '.mu-card { position: relative; min-inline-size: 0; }',
    '.mu-card-open { display: grid; gap: 7px; inline-size: 100%; border-radius: 9px; text-align: start; }',
    '.mu-card-open > .mu-art { transition: transform 0.25s ease-out, box-shadow 0.25s ease-out; }',
    '.mu-card-open:hover > .mu-art { transform: translateY(-3px); box-shadow: 0 14px 28px -14px color-mix(in srgb, var(--color-neutral-950) 60%, transparent); }',
    '.mu-card-text { display: grid; min-inline-size: 0; }',
    '.mu-card-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }',
    '.mu-card-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--color-muted-text); }',
    '.mu-card-spot { position: absolute; inset-block-start: 0; inset-inline: 0; aspect-ratio: 1; pointer-events: none; }',
    '.mu-card-play { position: absolute; inset-block-end: 8px; inset-inline-end: 8px; inline-size: 34px; block-size: 34px; border-radius: 50%; pointer-events: auto; color: var(--color-on-primary); background: var(--color-primary); box-shadow: var(--shadow-md); opacity: 0; transform: translateY(4px) scale(0.9); transition: opacity 0.18s ease-out, transform 0.18s ease-out; }',
    '.mu-card-play:hover:not(:disabled) { background: var(--color-primary); }',
    '.mu-card-play .mu-g { inline-size: 16px; block-size: 16px; }',
    '.mu-card:hover .mu-card-play, .mu-card:focus-within .mu-card-play, .mu-card-play.is-on { opacity: 1; transform: none; }',
    '.mu-live-pill { position: absolute; inset-block-start: 8px; inset-inline-end: 8px; display: inline-flex; align-items: center; gap: 4px; padding-block: 1px; padding-inline: 7px; border-radius: 999px; font-size: 10px; font-weight: 700; color: var(--color-primary-50); background: var(--color-danger); }',
    '.mu-live-pill .mu-g { inline-size: 8px; block-size: 8px; animation: mu-blink 1.4s ease-in-out infinite; }',
    '.mu-live-pill--static { position: static; justify-self: start; }',
    '@keyframes mu-blink { 50% { opacity: 0.3; } }',
    '.mu-grid--round .mu-card-open { justify-items: center; text-align: center; }',
    '.mu-grid--round .mu-card-text { justify-items: center; inline-size: 100%; }',
    '.mu-rail-keys { display: flex; gap: 2px; }',
    '.mu-rail-key[aria-disabled="true"] { opacity: 0.3; }',
    '.mu-rail { display: grid; grid-auto-flow: column; grid-auto-columns: 146px; gap: 16px; margin: 0; padding-block: 6px 8px; padding-inline: 0; list-style: none; overflow-x: auto; overflow-y: hidden; overscroll-behavior-inline: contain; scroll-snap-type: inline proximity; scrollbar-width: none; }',
    '.mu-rail::-webkit-scrollbar { display: none; }',
    '.mu-rail > li { scroll-snap-align: start; }',
    '.mu-heroes { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 14px; margin: 0; padding: 0; list-style: none; }',
    '.mu-hero { position: relative; isolation: isolate; display: grid; align-content: end; justify-items: start; gap: 4px; min-block-size: 186px; padding: 14px; border-radius: 12px; overflow: hidden; color: var(--color-primary-50); transition: transform 0.25s ease-out, box-shadow 0.25s ease-out; }',
    '.mu-hero:hover { transform: translateY(-2px); box-shadow: 0 18px 34px -18px color-mix(in srgb, var(--color-neutral-950) 70%, transparent); }',
    '.mu-hero::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, color-mix(in srgb, var(--color-neutral-950) 78%, transparent), color-mix(in srgb, var(--color-neutral-950) 8%, transparent) 72%); }',
    '.mu-hero-tag { font-size: 11px; font-weight: 700; opacity: 0.88; }',
    '.mu-hero-title { max-inline-size: 100%; font-family: var(--font-heading); font-size: 19px; font-weight: 700; line-height: 1.2; text-align: start; overflow-wrap: anywhere; }',
    '.mu-hero-title:hover { text-decoration: underline; }',
    '.mu-hero-sub { max-inline-size: 100%; font-size: 12px; opacity: 0.88; overflow-wrap: anywhere; }',
    '.mu-hero .hw-btn { margin-block-start: 6px; }',
    '.mu-banners { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 14px; margin: 0 0 24px; padding: 0; list-style: none; }',
    '.mu-banner { display: grid; grid-template-columns: minmax(0, 1fr) 96px; align-items: center; gap: 14px; inline-size: 100%; padding: 14px; border-radius: 12px; text-align: start; background: color-mix(in srgb, var(--color-primary) 9%, var(--color-surface)); transition: transform 0.2s ease-out, box-shadow 0.2s ease-out; }',
    '.mu-banner:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }',
    '.mu-banner-text { display: grid; gap: 2px; min-inline-size: 0; }',
    '.mu-banner-text small { font-size: 11px; font-weight: 700; color: var(--color-accent-text); }',
    '.mu-banner-text strong { font-family: var(--font-heading); font-size: 18px; overflow-wrap: anywhere; }',
    '.mu-banner-text span { font-size: 12px; color: var(--color-muted-text); }',
    '.mu-genres { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }',
    '.mu-genre { position: relative; isolation: isolate; display: flex; align-items: flex-end; inline-size: 100%; min-block-size: 72px; padding-block: 10px; padding-inline: 12px; border-radius: 10px; overflow: hidden; text-align: start; color: var(--color-primary-50); font-family: var(--font-heading); font-size: 14px; font-weight: 700; transition: transform 0.2s ease-out; }',
    '.mu-genre::after, .mu-genre-head::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, color-mix(in srgb, var(--color-neutral-950) 60%, transparent), transparent 80%); }',
    '.mu-genre:hover { transform: translateY(-2px); }',
    '.mu-genre-head { position: relative; isolation: isolate; display: grid; align-content: end; min-block-size: 130px; margin-block-end: 18px; padding-block: 16px; padding-inline: 18px; border-radius: 12px; overflow: hidden; color: var(--color-primary-50); }',
    '.mu-genre-head .mu-h1 { margin: 0; }',
    '.mu-genre-head .mu-kicker { color: inherit; opacity: 0.88; }',
    '.mu-onair { display: grid; grid-template-columns: minmax(110px, 170px) minmax(0, 1fr); align-items: center; gap: 20px; margin-block-end: 24px; padding: 16px; border-radius: 14px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-danger) 12%, var(--color-surface)), var(--color-surface)); }',
    '.mu-onair-text { display: grid; justify-items: start; gap: 4px; min-inline-size: 0; }',
    '.mu-onair-text h2 { margin: 0; font-family: var(--font-heading); font-size: 22px; overflow-wrap: anywhere; }',
    '.mu-onair-text p { margin: 0; overflow-wrap: anywhere; }',
    '.mu-onair-text .hw-btn { margin-block-start: 8px; }',

    // Detail pages
    '.mu-dhead { display: grid; grid-template-columns: minmax(120px, 190px) minmax(0, 1fr); align-items: end; gap: 22px; margin-block: 4px 16px; }',
    '.mu-dmeta { display: grid; justify-items: start; gap: 3px; min-inline-size: 0; }',
    '.mu-kicker { font-size: 11px; font-weight: 700; letter-spacing: 0.03em; color: var(--color-muted-text); }',
    '.mu-dtitle { margin: 0; font-family: var(--font-heading); font-size: 26px; font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }',
    '.mu-dartist { font-size: 17px; font-weight: 600; color: var(--color-accent-text); }',
    '.mu-dsub { font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.mu-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-block-start: 10px; }',
    '.mu-tracks { margin: 0; padding: 0; list-style: none; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.mu-row { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto auto auto; align-items: center; gap: 4px; min-block-size: 36px; padding-inline: 4px; border-radius: 7px; transition: background-color 0.15s; }',
    '.mu-row:nth-child(even) { background: color-mix(in srgb, var(--color-on-surface) 3%, transparent); }',
    '.mu-row:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.mu-row.is-sel { background: color-mix(in srgb, var(--color-primary) 16%, transparent); }',
    '.mu-row-main { display: flex; align-items: center; gap: 10px; min-inline-size: 0; min-block-size: 36px; border-radius: 6px; text-align: start; }',
    '.mu-lead { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 26px; font-family: var(--font-numerals); font-size: 12px; font-variant-numeric: tabular-nums; color: var(--color-muted-text); }',
    '.mu-tracks[data-art="true"] .mu-lead, .mu-table .mu-lead { inline-size: 32px; }',
    '.mu-lead > .mu-art + .mu-eq { position: absolute; inset: 0; margin: auto; }',
    '.mu-lead > .mu-art:has(+ .mu-eq) { opacity: 0.45; }',
    '.mu-lead > .mu-art + .mu-eq > span { background: var(--color-primary-50); }',
    '.mu-row-text { display: grid; min-inline-size: 0; }',
    '.mu-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; color: var(--color-muted-text); }',
    '.mu-row[data-now="true"] .mu-row-title, .mu-trow[data-now="true"] .mu-row-title { font-weight: 600; color: var(--color-accent-text); }',
    '.mu-row-time { min-inline-size: 3.2em; font-family: var(--font-numerals); font-size: 12px; font-variant-numeric: tabular-nums; text-align: end; color: var(--color-muted-text); }',
    '.mu-heart, .mu-more { inline-size: 26px; block-size: 26px; color: var(--color-muted-text); opacity: 0; }',
    '.mu-heart .mu-g, .mu-more .mu-g { inline-size: 16px; block-size: 16px; }',
    '.mu-row:hover :is(.mu-heart, .mu-more), .mu-row:focus-within :is(.mu-heart, .mu-more), .mu-trow:hover :is(.mu-heart, .mu-more), .mu-trow:focus-within :is(.mu-heart, .mu-more), .is-sel :is(.mu-heart, .mu-more), .mu-more[aria-expanded="true"], .mu-heart[aria-pressed="true"], .mu-ep .mu-more { opacity: 1; }',
    '.mu-heart[aria-pressed="true"] { color: var(--color-danger); }',
    '.mu-heart--lcd { inline-size: 20px; block-size: 20px; opacity: 1; }',
    '.mu-heart--lcd .mu-g { inline-size: 13px; block-size: 13px; }',
    '.mu-eq { display: inline-flex; align-items: flex-end; gap: 2px; inline-size: 14px; block-size: 12px; }',
    '.mu-eq > span { flex: 1; block-size: 100%; border-radius: 1px; background: var(--color-accent-text); transform-origin: 50% 100%; transform: scaleY(0.4); }',
    '.mu-eq > span:nth-child(2) { transform: scaleY(0.85); }',
    '.mu-eq > span:nth-child(3) { transform: scaleY(0.6); }',
    '.mu-eq > span:nth-child(4) { transform: scaleY(0.3); }',
    '.mu-eq[data-on="true"] > span { animation: mu-eq 0.8s ease-in-out infinite alternate; }',
    '.mu-eq[data-on="true"] > span:nth-child(2) { animation-duration: 0.55s; animation-delay: -0.2s; }',
    '.mu-eq[data-on="true"] > span:nth-child(3) { animation-duration: 0.7s; animation-delay: -0.45s; }',
    '.mu-eq[data-on="true"] > span:nth-child(4) { animation-duration: 0.6s; animation-delay: -0.1s; }',
    '@keyframes mu-eq { from { transform: scaleY(0.2); } to { transform: scaleY(1); } }',
    '.mu-table { inline-size: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 12.5px; }',
    '.mu-table th { position: sticky; inset-block-start: 0; z-index: 1; padding-block: 6px; padding-inline: 6px; text-align: start; font-size: 11.5px; font-weight: 600; color: var(--color-muted-text); background: var(--color-background); border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.mu-table td { block-size: 38px; padding-block: 0; padding-inline: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-table .mu-c-title { inline-size: 40%; padding-inline-start: 4px; }',
    '.mu-table .mu-c-artist, .mu-table .mu-c-album { inline-size: 23%; color: var(--color-muted-text); }',
    '.mu-table .mu-c-time { inline-size: 5.4em; text-align: end; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; color: var(--color-muted-text); }',
    '.mu-table .mu-c-act { inline-size: 64px; text-align: end; }',
    '.mu-table th.mu-c-time .mu-sort { flex-direction: row-reverse; }',
    '.mu-c-act > * { vertical-align: middle; }',
    '.mu-trow > td:first-child { border-start-start-radius: 7px; border-end-start-radius: 7px; }',
    '.mu-trow > td:last-child { border-start-end-radius: 7px; border-end-end-radius: 7px; }',
    '.mu-trow:nth-child(even) > td { background: color-mix(in srgb, var(--color-on-surface) 3%, transparent); }',
    '.mu-trow:hover > td { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.mu-trow.is-sel > td { background: color-mix(in srgb, var(--color-primary) 16%, transparent); }',
    '.mu-trow .mu-row-main { inline-size: 100%; }',
    '.mu-sort { display: inline-flex; align-items: center; gap: 4px; max-inline-size: 100%; border-radius: 4px; font-weight: inherit; }',
    '.mu-sort > span:first-child { overflow: hidden; text-overflow: ellipsis; }',
    '.mu-sort .mu-g { display: none; inline-size: 12px; block-size: 12px; transition: transform 0.2s; }',
    '.mu-table th[aria-sort] .mu-sort { color: var(--color-on-surface); }',
    '.mu-table th[aria-sort] .mu-sort .mu-g { display: inline-flex; }',
    '.mu-table th[aria-sort="descending"] .mu-sort .mu-g { transform: rotate(180deg); }',
    '.mu-row-sub--narrow { display: none; }',
    '@container mu-pane (max-width: 34rem) { .mu-table .mu-c-artist, .mu-table .mu-c-album { display: none; } .mu-table .mu-c-title { inline-size: auto; } .mu-row-sub--narrow { display: block; } }',
    '@container mu-pane (max-width: 30rem) { .mu-dhead { grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 14px; text-align: center; } .mu-dhead > .mu-art { inline-size: min(170px, 62%); } .mu-dmeta { justify-items: center; } .mu-acts { justify-content: center; } .mu-dtitle { font-size: 22px; } .mu-onair { grid-template-columns: minmax(0, 1fr); } .mu-onair > .mu-art { inline-size: 120px; } }',
    '.mu-eps { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.mu-ep { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 12px; padding-block: 10px; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.mu-ep-play { inline-size: 34px; block-size: 34px; border-radius: 50%; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.mu-ep-text { display: grid; gap: 1px; min-inline-size: 0; }',
    '.mu-ep-text small { font-size: 11px; color: var(--color-muted-text); }',
    '.mu-ep-text strong { overflow-wrap: anywhere; }',
    '.mu-ep-text span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12px; color: var(--color-muted-text); }',
    '.mu-ep[data-now="true"] strong { color: var(--color-accent-text); }',
    '.mu-results-top { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.4fr); gap: 0 24px; }',
    '.mu-results-top > :only-child { grid-column: 1 / -1; }',
    '@container mu-pane (max-width: 40rem) { .mu-results-top { grid-template-columns: minmax(0, 1fr); } }',
    '.mu-top { display: grid; justify-items: start; gap: 10px; inline-size: 100%; padding: 16px; border-radius: 12px; text-align: start; background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-surface)); transition: background-color 0.15s; }',
    '.mu-top:hover { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.mu-top > .mu-art { inline-size: 88px; }',
    '.mu-top-text { display: grid; min-inline-size: 0; }',
    '.mu-top-text strong { font-family: var(--font-heading); font-size: 19px; overflow-wrap: anywhere; }',
    '.mu-top-text span { color: var(--color-muted-text); overflow-wrap: anywhere; }',

    // The side panel: the queue and the lyrics
    '.mu-side { display: flex; flex-direction: column; flex: none; inline-size: 300px; min-block-size: 0; border-inline-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: color-mix(in srgb, var(--color-surface) 60%, var(--color-background)); }',
    '.mu-side[data-enter] { animation: mu-slide 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.scene[dir="rtl"] .mu-side[data-enter] { animation-name: mu-slide-rtl; }',
    '@keyframes mu-slide { from { opacity: 0; transform: translateX(24px); } }',
    '@keyframes mu-slide-rtl { from { opacity: 0; transform: translateX(-24px); } }',
    '.mu-side-head { display: flex; align-items: center; gap: 8px; padding-block: 10px 6px; padding-inline: 10px; }',
    '.mu-seg--side { flex: 1; }',
    '.mu-seg--side > button { flex: 1; }',
    '.mu-side-body { position: relative; flex: 1; min-block-size: 0; overflow-y: auto; padding-block: 2px 18px; padding-inline: 12px; }',
    '.mu-side-h { margin-block: 10px 6px; font-size: 12px; font-weight: 700; color: var(--color-muted-text); }',
    '.mu-side-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.mu-qnow { display: flex; align-items: center; gap: 10px; padding: 6px; border-radius: 8px; background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.mu-q-text { display: grid; flex: 1; min-inline-size: 0; }',
    '.mu-q-text > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-q-text > strong { font-weight: 600; }',
    '.mu-q-text > span { font-size: 11.5px; color: var(--color-muted-text); }',
    '.mu-queue { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.mu-q { display: flex; align-items: center; gap: 1px; padding-inline-end: 2px; border-radius: 8px; transition: background-color 0.12s, opacity 0.12s, box-shadow 0.12s; }',
    '.mu-q:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.mu-q.is-drag { opacity: 0.45; }',
    '.mu-q.is-over { box-shadow: inset 0 2px 0 var(--color-focus-ring); }',
    '.mu-q-main { display: flex; align-items: center; gap: 10px; flex: 1; min-inline-size: 0; padding: 5px; border-radius: 8px; text-align: start; }',
    '.mu-q .mu-ib--small { opacity: 0; }',
    '.mu-q:hover .mu-ib--small, .mu-q:focus-within .mu-ib--small { opacity: 1; }',
    '.mu-q:hover .mu-ib--small:disabled, .mu-q:focus-within .mu-ib--small:disabled { opacity: 0.3; }',
    '.mu-ly { padding-block: 16px 45%; }',
    '.mu-lines { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.mu-ly-line { display: block; inline-size: 100%; padding-block: 4px; padding-inline: 6px; border-radius: 8px; text-align: start; font-family: var(--font-heading); font-size: 19px; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; color: color-mix(in srgb, var(--color-on-surface) 30%, transparent); transition: color 0.35s ease-out, background-color 0.15s; }',
    '.mu-ly-line[data-past="true"] { color: color-mix(in srgb, var(--color-on-surface) 50%, transparent); }',
    '.mu-ly-line[aria-current="true"] { color: var(--color-on-surface); }',
    '.mu-ly-line:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',

    // The narrow preview: the player bar at the bottom and the now playing screen
    '.mu-bottom { position: relative; display: none; flex: none; align-items: center; gap: 2px; min-block-size: 58px; padding-block: 6px; padding-inline: 8px 6px; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); background: color-mix(in srgb, var(--color-surface) 75%, var(--color-background)); }',
    '.mu-bp-line { position: absolute; inset-block-start: -1px; inset-inline: 0; block-size: 2px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.mu-bp-line > span { display: block; block-size: 100%; background: var(--color-accent-text); }',
    '.mu-bp-open { display: flex; align-items: center; gap: 10px; flex: 1; min-inline-size: 0; padding: 2px; border-radius: 8px; text-align: start; }',
    '.mu-bp-open .mu-art { inline-size: 42px; }',
    '.mu-bp-text { display: grid; min-inline-size: 0; }',
    '.mu-bp-text > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-bp-text > span { font-size: 12px; color: var(--color-muted-text); }',
    '.mu-np { position: absolute; z-index: 20; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; overflow-y: auto; padding-block: 8px 18px; padding-inline: 18px; background: linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 16%, var(--color-background)), var(--color-background) 70%); }',
    '.mu-np[data-enter] { animation: mu-up 0.38s cubic-bezier(0.32, 0.72, 0, 1); }',
    '@keyframes mu-up { from { transform: translateY(100%); } }',
    '.mu-np-top { display: flex; align-items: center; gap: 8px; align-self: stretch; }',
    '.mu-np-head { flex: 1; min-inline-size: 0; text-align: center; font-size: 13px; font-weight: 700; }',
    '.mu-np-meta { display: flex; align-items: center; gap: 10px; align-self: stretch; }',
    '.mu-np-text { display: grid; flex: 1; min-inline-size: 0; }',
    '.mu-np-text > strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 17px; }',
    '.mu-np-text > :not(strong) { justify-self: start; max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-muted-text); }',
    '.mu-np .mu-seek, .mu-np .mu-vol { align-self: stretch; }',
    '.mu-np .mu-transport { gap: 10px; }',
    '.mu-np .mu-play { inline-size: 52px; block-size: 52px; color: var(--color-on-primary); background: var(--color-primary); }',
    '.mu-np .mu-play:hover:not(:disabled) { background: var(--color-primary); }',
    '.mu-np .mu-play .mu-g { inline-size: 28px; block-size: 28px; }',
    '.mu-np .mu-vol .mu-range { flex: 1; inline-size: auto; }',
    '.mu-np-keys { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }',
    '.mu-np .mu-heart { opacity: 1; }',

    // The mini player
    '.mu-desk .dv-desk > .mu-mini { justify-self: center; align-self: center; inline-size: min(26rem, 100%); }',
    '.mu-win.mu-mini { overflow: visible; }',
    '.mu-mini .dv-titlebar { min-block-size: 36px; border-start-start-radius: 14px; border-start-end-radius: 14px; }',
    '.mu-mini-body { display: flex; align-items: center; gap: 14px; padding: 14px; }',
    '.mu-mini-side { display: grid; gap: 4px; flex: 1; min-inline-size: 0; }',
    '.mu-mini-text { display: grid; min-inline-size: 0; }',
    '.mu-mini-text > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.mu-mini-text > strong { font-size: 14px; }',
    '.mu-mini-text > span { color: var(--color-muted-text); }',
    '.mu-mini-row { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; }',
    '.mu-mini .mu-heart { opacity: 1; }',

    // The drawer (narrow), menus, popovers, dialogs, toasts
    '.mu-drawer-veil { position: absolute; z-index: 30; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.mu-drawer-veil[data-enter] { animation: mu-fade 0.2s ease-out; }',
    '.mu-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: flex; flex-direction: column; inline-size: min(280px, 86%); background: var(--color-surface); box-shadow: 0 0 40px -10px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }',
    '.mu-drawer[data-enter] { animation: mu-in 0.3s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '.scene[dir="rtl"] .mu-drawer[data-enter] { animation-name: mu-in-rtl; }',
    '@keyframes mu-in { from { transform: translateX(-100%); } }',
    '@keyframes mu-in-rtl { from { transform: translateX(100%); } }',
    '.mu-drawer-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-block: 10px 0; padding-inline: 14px 8px; }',
    '.mu-drawer .mu-sidebar { flex: 1; min-block-size: 0; overflow-y: auto; }',
    '.mu-catch { position: absolute; z-index: 34; inset: 0; }',
    '.mu-menu { position: absolute; z-index: 35; inset-block-start: 0; inset-inline-end: 0; display: grid; min-inline-size: 216px; max-inline-size: calc(100% - 16px); padding: 5px; border-radius: 11px; background: color-mix(in srgb, var(--color-background) 92%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); box-shadow: 0 18px 44px -10px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.mu-menu:not([data-placed]) { visibility: hidden; }',
    '.mu-menu[data-enter] { animation: mu-pop 0.16s ease-out; }',
    '@keyframes mu-pop { from { opacity: 0; transform: scale(0.96); } }',
    '.mu-mi { display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 26px; padding-inline: 8px; border-radius: 6px; text-align: start; white-space: nowrap; }',
    '.mu-mi .mu-g { inline-size: 15px; block-size: 15px; color: var(--color-muted-text); }',
    '.mu-mi-label { display: grid; flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }',
    '.mu-mi-label small { font-size: 11px; color: var(--color-muted-text); }',
    '.mu-mi:hover:not(:disabled), .mu-mi:focus-visible, .mu-mi[aria-expanded="true"] { outline: none; color: var(--color-on-primary); background: var(--color-primary); }',
    '.mu-mi:hover:not(:disabled) .mu-g, .mu-mi:focus-visible .mu-g, .mu-mi[aria-expanded="true"] .mu-g, .mu-mi:hover:not(:disabled) small, .mu-mi:focus-visible small { color: inherit; }',
    '.mu-mi:disabled { opacity: 0.4; }',
    '.mu-mi--danger, .mu-mi--danger .mu-g { color: var(--color-danger); }',
    '.mu-mi-check { display: inline-grid; place-items: center; flex: none; inline-size: 15px; }',
    '.mu-mi--out { min-block-size: 40px; }',
    '.mu-dev { display: grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.mu-mi:hover .mu-dev, .mu-mi:focus-visible .mu-dev { background: color-mix(in srgb, var(--color-on-primary) 20%, transparent); }',
    '.mu-pop-head { padding-block: 4px 6px; padding-inline: 8px; font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.mu-vol--pop { padding-inline: 2px 8px; }',
    '.mu-vol--pop .mu-range { flex: 1; inline-size: auto; }',
    '.mu-out-list { display: grid; }',
    '.mu-menu hr { margin-block: 4px; margin-inline: 8px; border: 0; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.mu-sub { z-index: 36; inset-inline-end: auto; }',
    '.mu-sub[data-side="start"] { inset-inline-start: auto; inset-inline-end: calc(100% - 2px); }',
    '.mu-sub[data-side="end"] { inset-inline-end: auto; inset-inline-start: calc(100% - 2px); }',
    '.mu-sub[data-side="over"] { inset-inline: 0; inset-block: 0 !important; align-content: start; overflow-y: auto; min-inline-size: 0; max-inline-size: none; }',
    '.mu-sub:not([data-side="over"]) .mu-mi--back { display: none; }',
    '.mu-veil { position: absolute; z-index: 40; inset: 0; display: grid; justify-items: center; align-items: start; padding-block: 56px 8px; padding-inline: 12px; background: color-mix(in srgb, var(--color-neutral-950) 25%, transparent); }',
    '.mu-dialog { display: grid; justify-items: center; gap: 6px; inline-size: min(340px, 100%); max-block-size: 100%; overflow-y: auto; padding-block: 18px 14px; padding-inline: 16px; border-radius: 14px; text-align: center; background: color-mix(in srgb, var(--color-background) 95%, transparent); -webkit-backdrop-filter: blur(24px); backdrop-filter: blur(24px); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--color-on-surface) 20%, transparent), 0 24px 60px -14px color-mix(in srgb, var(--color-neutral-950) 55%, transparent); }',
    '.mu-dialog[data-enter] { animation: mu-drop 0.28s cubic-bezier(0.2, 0.8, 0.3, 1.1); }',
    '@keyframes mu-drop { from { transform: translateY(-14px); opacity: 0; } }',
    '.mu-dialog h2 { margin-block: 4px 0; font-size: 15px; font-weight: 700; overflow-wrap: anywhere; }',
    '.mu-dialog p { margin: 0; font-size: 12.5px; color: var(--color-muted-text); }',
    '.mu-dlg-icon { display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: 12px; color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, transparent); }',
    '.mu-dlg-icon .mu-g { inline-size: 24px; block-size: 24px; }',
    '.mu-dlg-acts { display: flex; gap: 8px; align-self: stretch; margin-block-start: 10px; }',
    '.mu-dlg-key { flex: 1; min-block-size: 30px; padding-inline: 12px; border-radius: 8px; font-weight: 600; text-align: center; background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); transition: background-color 0.15s; }',
    '.mu-dlg-key:hover { background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.mu-dlg-key--danger { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 14%, transparent); }',
    '.mu-dlg-key--danger:hover { background: color-mix(in srgb, var(--color-danger) 22%, transparent); }',
    '.mu-dlg-key--main { color: var(--color-on-primary); background: var(--color-primary); }',
    '.mu-dlg-key--main:hover { background: color-mix(in srgb, var(--color-primary) 88%, var(--color-on-surface)); }',
    '.mu-keys { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 7px 14px; align-self: stretch; margin-block: 8px 0; text-align: start; }',
    '.mu-keys dt, .mu-keys dd { margin: 0; }',
    '.mu-keys dd { color: var(--color-muted-text); }',
    '.mu-keys kbd { display: inline-block; min-inline-size: 2em; padding-block: 1px; padding-inline: 6px; border-radius: 5px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 20%, transparent); border-block-end-width: 2px; font: inherit; font-size: 12px; text-align: center; white-space: nowrap; }',
    '.mu-news { display: grid; gap: 8px; align-self: stretch; margin-block: 8px 0; padding: 0; list-style: none; text-align: start; }',
    '.mu-news li { display: flex; align-items: flex-start; gap: 8px; }',
    '.mu-news .mu-g { inline-size: 16px; block-size: 16px; color: var(--color-success); }',
    '.mu-toast { position: absolute; z-index: 26; inset-block-end: 14px; inset-inline: 0; display: flex; align-items: center; gap: 8px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding-block: 8px; padding-inline: 12px 14px; border-radius: 10px; font-size: 12.5px; overflow-wrap: anywhere; color: var(--color-background); background: var(--color-on-surface); box-shadow: var(--shadow-lg); }',
    '.mu-toast[data-enter] { animation: mu-toast 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2); }',
    '@keyframes mu-toast { from { opacity: 0; transform: translateY(10px) scale(0.97); } }',
    '.mu-toast .mu-g { inline-size: 16px; block-size: 16px; }',
    '.mu-toast-key { margin-inline-start: 6px; padding-block: 2px; padding-inline: 8px; border-radius: 6px; font-weight: 700; color: inherit; background: color-mix(in srgb, var(--color-background) 20%, transparent); }',
    '.mu-mini-body ~ .mu-toast, .mu-mini > .mu-toast { inset-block-end: 8px; }',

    // Narrower windows
    '@media (hover: none) { .mu-heart, .mu-more, .mu-card-play, .mu-q .mu-ib--small { opacity: 1; transform: none; } }',
    '@container scene (max-width: 64rem) { .mu-range--vol { inline-size: 64px; } }',
    '@container scene (max-width: 52rem) { .mu-tb .mu-vol .mu-range { display: none; } .mu-pane { padding-inline: 18px; } .mu-side { position: absolute; z-index: 6; inset-block: 0; inset-inline-end: 0; inline-size: min(300px, 92%); box-shadow: 0 0 40px -12px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); } }',
    '@container scene (max-width: 44rem) { .mu-tb .mu-transport .mu-toggle, .mu-lcd-art { display: none; } .mu-win .dv-sidebar { inline-size: 190px; } }',
    '@container scene (max-width: 34rem) { .mu-win .dv-sidebar { display: none; } .mu-win .dv-titlebar { min-block-size: 46px; gap: 10px; } .mu-tb-nav { display: flex; } .mu-tb > .mu-transport, .mu-tb > .mu-lcd, .mu-tb > .mu-tb-end { display: none; } .mu-bottom { display: flex; } .mu-pane { padding-block: 12px 20px; padding-inline: 14px; } .mu-h1 { font-size: 22px; } .mu-heart, .mu-more, .mu-q .mu-ib--small, .mu-card-play { opacity: 1; transform: none; } .mu-search--page { display: flex; } .mu-toast { inset-block-end: 68px; } .mu-rail { grid-auto-columns: 128px; gap: 12px; } .mu-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 120px), 1fr)); gap: 14px 12px; } .mu-hero { min-block-size: 150px; } .mu-side { inline-size: auto; inset-inline: 0; z-index: 22; border: 0; } .mu-banner { grid-template-columns: minmax(0, 1fr) 72px; } }'
  ].join('\n');

  H.scenes.music = { css: CSS, render: render, text: TEXT, start: start, device: 'mac' };
})(typeof self !== 'undefined' ? self : this);
