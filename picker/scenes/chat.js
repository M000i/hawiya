/*
 * Preview scene «chat»: a team chat web app (owner's request, 2026-11-30: five examples per project type, «an
 * experience close to 100%»). Browser: window.Hawiya.scenes.chat.
 *
 * Nakhla Studio, a product studio in Riyadh, talks about launching the Masar app. Everything works:
 *   - The side column: the workspace switcher (its menu, the shortcuts dialog), threads and mentions (with a badge),
 *     three sections that fold (channels, direct messages, apps), unread names in bold with counts, presence dots,
 *     muted channels, a «+» that creates a channel (name checks, a private switch) or opens the channel browser
 *     (search, join, open).
 *   - The top bar: search (also Ctrl/Cmd+K) and the account menu with the status picker (active, away, do not
 *     disturb).
 *   - A conversation: its header (topic, members that open a panel, pinned messages, search in it, notifications for
 *     it: all, mentions, nothing, and a huddle that starts a call bar with a running clock); messages by day under
 *     sticky dividers, one person's run grouped, edited marks, reactions drawn as icons (click to add or remove),
 *     threads (a side panel to reply), mentions highlighted, link previews, files, a code block, a poll that counts
 *     votes; each message has its actions (react, reply, edit, pin, copy a link, delete with a confirmation).
 *   - The composer: bold, italic, code and list keys; @ opens people and / opens commands (arrows and Enter pick);
 *     Enter sends, Shift+Enter breaks the line, ArrowUp edits your last message; a file uploads with its progress;
 *     /poll opens a poll dialog, /remind gets the assistant's answer, /huddle and /mute do what they say. After you
 *     send, someone types and answers; the assistant (Rafiq) answers in its own chat and when mentioned.
 *   - Search across messages with filters (from, in, has a file or a link); a result opens its conversation and
 *     lights the message up.
 * Narrow preview: the side column is the first screen; a conversation pushes over it with a back key, and panels
 * cover the screen.
 *
 * Sample content in both preview languages. Text-only DOM, logical properties, only the identity's CSS variables;
 * numbers through ctx.num; Latin words inside Arabic lines are isolated (bdi). The state (scene.start) holds ids,
 * indexes, booleans and what the user typed. Today is Tuesday 1 December 2026, 10:20 in the morning, in this example.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var ME = 0;
  var BOT = 6;
  var DEPLOY = 7;
  var NOW = 620; // 10:20, in minutes
  var LIMIT = 24; // the longest channel name
  var PRESENCE = ['online', 'online', 'away', 'dnd', 'online', 'offline', 'bot', 'bot'];
  var TONES = ['primary', 'info', 'secondary', 'warning', 'success', 'danger', 'primary', 'neutral'];
  var REACTS = ['up', 'heart', 'tick', 'eye', 'star', 'idea'];
  var COMMANDS = ['/poll', '/remind', '/huddle', '/mute'];
  var COMMAND_GLYPHS = ['poll', 'clock', 'headset', 'belloff'];
  var NOTIF = ['all', 'mentions', 'none'];
  var STATUS = ['online', 'away', 'dnd'];
  var HAS = ['', 'file', 'link'];
  var DOMAINS = ['nakhla.chat', 'riyadh-designers.chat'];
  var CHANNELS = [
    { id: 'general', who: [0, 1, 2, 3, 4, 5], priv: false, joined: true },
    { id: 'design', who: [0, 1, 2, 4], priv: false, joined: true },
    { id: 'launch', who: [0, 1, 2, 3, 4, 5], priv: false, joined: true },
    { id: 'dev', who: [0, 1, 3, 5], priv: true, joined: true },
    { id: 'random', who: [0, 1, 2, 3, 4, 5], priv: false, joined: true },
    { id: 'research', who: [2, 4, 5], priv: false, joined: false },
    { id: 'clients', who: [1, 3, 4], priv: false, joined: false },
    { id: 'hiring', who: [3, 4], priv: false, joined: false }
  ];
  var DMS = ['dm1', 'dm2', 'dm3', 'dm4', 'dm5'];
  var APPS = ['dm6', 'dm7'];
  var FILES = [
    { n: 'masar-onboarding-v3.fig', s: 4.2, u: 'mb', kind: 'design' },
    { n: 'trips-screen.png', s: 840, u: 'kb', kind: 'image' },
    { n: 'masar-colors.pdf', s: 1.1, u: 'mb', kind: 'pdf' },
    { n: 'interviews-summary.pdf', s: 2.4, u: 'mb', kind: 'pdf' },
    { n: 'masar-brief.pdf', s: 1.2, u: 'mb', kind: 'pdf' },
    { n: 'home-screen.png', s: 640, u: 'kb', kind: 'image' },
    { n: 'release-notes.docx', s: 96, u: 'kb', kind: 'doc' }
  ];
  var UPLOADS = [4, 5, 6];
  var CODE = [
    {
      lang: 'JavaScript',
      lines: [
        "const res = await fetch('/api/v2/routes?city=riyadh');",
        'if (!res.ok) {',
        "  return cache.get('routes') ?? [];",
        '}',
        'return res.json();'
      ]
    }
  ];

  // [id, conversation, who, day (0 Sunday, 1 yesterday, 2 today), minutes, text, extras]
  var SEED = [
    [1, 'launch', 4, 0, 980, 0, { r: [['heart', [0, 1, 2, 3]]] }],
    [
      2,
      'launch',
      3,
      1,
      602,
      1,
      {
        l: 0,
        r: [
          ['up', [1, 2, 4]],
          ['tick', [5]]
        ],
        th: [
          [3, 1, 1, 615],
          [4, 3, 1, 621]
        ]
      }
    ],
    [3, 'launch', 3, 1, 603, 2, {}],
    [
      4,
      'launch',
      2,
      1,
      700,
      5,
      {
        f: 0,
        r: [
          ['heart', [0, 4]],
          ['star', [1]]
        ]
      }
    ],
    [5, 'launch', 1, 1, 912, 6, { e: true }],
    [6, 'launch', 1, 2, 554, 7, { code: 0, pin: true, th: [[8, 3, 2, 560]] }],
    [7, 'launch', 4, 2, 570, 9, { poll: 0, votes: [[4, 2], [1], []] }],
    [8, 'launch', 5, 2, 605, 10, { r: [['tick', [3]]] }],
    [9, 'design', 2, 1, 785, 11, { f: 1, r: [['up', [0, 1]]] }],
    [10, 'design', 2, 2, 542, 12, { u: true, mu: true }],
    [11, 'design', 1, 2, 550, 13, { u: true }],
    [12, 'design', 2, 2, 551, 14, { u: true }],
    [13, 'general', 4, 0, 660, 15, { pin: true }],
    [
      14,
      'general',
      1,
      1,
      750,
      16,
      {
        r: [
          ['heart', [0, 2, 3, 4, 5]],
          ['up', [1]]
        ]
      }
    ],
    [15, 'general', 4, 2, 525, 17, { l: 1, u: true }],
    [16, 'general', 3, 2, 545, 18, { u: true }],
    [17, 'dev', 7, 1, 1060, 19, {}],
    [18, 'dev', 1, 1, 1065, 20, {}],
    [19, 'dev', 3, 2, 510, 21, { r: [['eye', [1]]] }],
    [
      20,
      'random',
      5,
      1,
      1090,
      22,
      {
        th: [
          [23, 2, 1, 1100],
          [24, 4, 1, 1111]
        ]
      }
    ],
    [21, 'random', 4, 2, 475, 25, {}],
    [22, 'dm1', 1, 2, 580, 26, {}],
    [23, 'dm1', 0, 2, 582, 27, {}],
    [24, 'dm2', 2, 2, 560, 28, { f: 2, u: true }],
    [25, 'dm3', 0, 1, 960, 29, {}],
    [26, 'dm3', 3, 1, 964, 30, {}],
    [27, 'dm4', 4, 1, 660, 31, {}],
    [28, 'dm6', 6, 2, 480, 32, {}],
    [29, 'dm6', 6, 2, 480, 33, {}],
    [30, 'dm7', 7, 1, 1060, 34, {}],
    [31, 'research', 2, 0, 840, 35, { f: 3 }],
    [32, 'clients', 3, 1, 570, 36, {}],
    [33, 'hiring', 4, 0, 600, 37, {}]
  ];

  // Line drawings on a 24 grid (stroke); dots are filled.
  var GLYPHS = {
    hash: ['M5 9h14', 'M4 15h14', 'M10.5 4l-2 16', 'M15.5 4l-2 16'],
    lock: ['M6.5 11h11v9h-11z', 'M9 11V8.5a3 3 0 0 1 6 0V11'],
    at: ['M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z', 'M15.5 12v1.3a2.6 2.6 0 0 0 5.2 0V12a8.7 8.7 0 1 0-3.4 6.9'],
    clip: [
      'M19.5 11.5l-7.8 7.8a4.8 4.8 0 0 1-6.8-6.8l8.4-8.4a3.2 3.2 0 0 1 4.5 4.5l-8.3 8.3a1.6 1.6 0 0 1-2.3-2.3l7.6-7.6'
    ],
    send: ['M4.5 12L20 4.5 16.5 20l-4-5.5z', 'M12.5 14.5L20 4.5'],
    smile: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M8.5 14.2c1.9 2.1 5.1 2.1 7 0',
      'M9 9.8h.01',
      'M15 9.8h.01'
    ],
    thread: [
      'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z',
      'M8 9.5h8',
      'M8 12.5h5'
    ],
    pin: ['M9 3.5h6', 'M10 3.5v5.5L7 13h10l-3-4V3.5', 'M12 13v7.5'],
    headset: [
      'M4.5 15.5V12a7.5 7.5 0 0 1 15 0v3.5',
      'M4.5 14.5h3v5H6a1.5 1.5 0 0 1-1.5-1.5z',
      'M19.5 14.5h-3v5H18a1.5 1.5 0 0 0 1.5-1.5z'
    ],
    mic: ['M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z', 'M6 11a6 6 0 0 0 12 0', 'M12 17v3.5'],
    micoff: [
      'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z',
      'M6 11a6 6 0 0 0 12 0',
      'M12 17v3.5',
      'M4.5 4.5l15 15'
    ],
    edit: ['M4.5 19.5h4l10-10-4-4-10 10z', 'M13 7l4 4'],
    trash: ['M5 7h14', 'M9.5 7V4.5h5V7', 'M7 7l.9 13h8.2L17 7'],
    file: ['M6.5 3.5H14l4 4v13H6.5z', 'M14 3.5v4h4'],
    image: ['M4 5.5h16v13H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5 5 5', 'M15.5 9h.01'],
    link: [
      'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1',
      'M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1'
    ],
    bot: [
      'M6 9h12a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 18 19H6a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 6 9z',
      'M12 9V5.5',
      'M12 4.5h.01',
      'M9.5 13.5h.01',
      'M14.5 13.5h.01',
      'M10 16.5h4'
    ],
    rocket: [
      'M12 3c3.2 2.2 4.6 5.4 4.4 9.6L14.5 15h-5l-1.9-2.4C7.4 8.4 8.8 5.2 12 3z',
      'M9.5 15l-2.3 3.5',
      'M14.5 15l2.3 3.5',
      'M12 9h.01',
      'M12 15v5'
    ],
    bell: ['M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z', 'M10 20.5a2 2 0 0 0 4 0'],
    belloff: ['M6.5 16v-5a5.5 5.5 0 0 1 9.2-4.1', 'M17.5 10.5V16l1.5 2H8', 'M10 20.5a2 2 0 0 0 4 0', 'M4.5 4.5l15 15'],
    people: [
      'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
      'M2.5 20a6.5 6.5 0 0 1 13 0',
      'M15.5 4.3a3.5 3.5 0 0 1 0 6.4',
      'M18 14a6.5 6.5 0 0 1 3.5 6'
    ],
    bold: ['M7 4.5h6a3.5 3.5 0 0 1 0 7H7z', 'M7 11.5h7a4 4 0 0 1 0 8H7z'],
    italic: ['M10 4.5h8', 'M6 19.5h8', 'M14 4.5l-4 15'],
    code: ['M8.5 7.5L4 12l4.5 4.5', 'M15.5 7.5L20 12l-4.5 4.5', 'M13.5 5l-3 14'],
    list: ['M9.5 7h10', 'M9.5 12h10', 'M9.5 17h10', 'M5 7h.01', 'M5 12h.01', 'M5 17h.01'],
    slash: ['M15.5 4l-7 16'],
    up: [
      'M7.5 10.5v9h-3v-9z',
      'M7.5 10.5l3.6-6.6a2 2 0 0 1 3.7 1.3l-.8 4.3h4.8a2 2 0 0 1 2 2.4l-1.2 6a2 2 0 0 1-2 1.6H7.5'
    ],
    heart: ['M12 19.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10z'],
    tick: ['M5 12.5l4.5 4.5L19 7.5'],
    eye: [
      'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z',
      'M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'
    ],
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'],
    idea: [
      'M9.5 17.5h5',
      'M10.5 20.5h3',
      'M12 3.5a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.4-1.1 2.2v1h-5v-1c0-.8-.4-1.6-1.1-2.2A6 6 0 0 1 12 3.5z'
    ],
    poll: ['M5.5 20v-9', 'M12 20V5', 'M18.5 20v-6'],
    clock: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M12 8v4.5l3 2'],
    download: ['M12 4v11', 'M7.5 10.5L12 15l4.5-4.5', 'M5 19.5h14'],
    copy: ['M8.5 8.5h11v11h-11z', 'M15.5 8.5v-4h-11v11h4']
  };
  var FILLED = {
    dots: [
      'M6 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
      'M12 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
      'M18 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z'
    ]
  };
  // Glyphs that point to the end of the line, or start from its beginning, turn around in right-to-left text.
  var MIRROR = { send: true, list: true };

  // What the last drawing on screen showed (an overlay seen already does not play its entrance again), the messages
  // already seen once (a new one slides in once), and the message pane on screen.
  var SHOWN = {};
  var SEEN = {};
  var VIEW = { pane: null, screen: null };

  var TEXT = {
    ar: {
      ws: ['استوديو نخلة', 'مجتمع مصممي الرياض'],
      people: [
        ['نورة القحطاني', 'نورة', 'ن', 'مديرة المشروع', 'نورة تكتب…'],
        ['فيصل الحربي', 'فيصل', 'ف', 'مهندس الواجهات', 'فيصل يكتب…'],
        ['ريم الشهري', 'ريم', 'ر', 'مصممة المنتج', 'ريم تكتب…'],
        ['عبدالله المطيري', 'عبدالله', 'ع', 'مهندس الخوادم', 'عبدالله يكتب…'],
        ['لمى الزهراني', 'لمى', 'ل', 'مسؤولة التسويق', 'لمى تكتب…'],
        ['ماجد السبيعي', 'ماجد', 'م', 'مهندس ضمان الجودة', 'ماجد يكتب…'],
        ['رفيق', 'رفيق', 'ر', 'مساعد الفريق', 'رفيق يكتب…'],
        ['النشر', 'النشر', 'ن', 'تنبيهات الإصدارات', 'النشر يكتب…']
      ],
      channels: {
        general: ['عام', 'أخبار الاستوديو والإعلانات'],
        design: ['التصميم', 'مراجعات التصميم والملفات والملاحظات'],
        launch: ['إطلاق-مسار', 'إطلاق تطبيق مسار يوم 15 ديسمبر'],
        dev: ['البرمجة', 'مراجعة الكود والإصدارات'],
        random: ['استراحة', 'كل ما هو خارج العمل'],
        research: ['أبحاث-المستخدمين', 'نتائج المقابلات واختبارات الاستخدام'],
        clients: ['العملاء', 'طلبات العملاء ومواعيد التسليم'],
        hiring: ['التوظيف', 'المقابلات والمرشحون الجدد']
      },
      msgs: [
        'نرحب بانضمام @{5} إلى الفريق! سيتولى اختبارات الجودة لتطبيق مسار.',
        'صباح الخير يا فريق. خطة الإطلاق النهائية جاهزة، راجعوها قبل اجتماع الخميس: docs.nakhla.studio/masar-launch',
        'وأي ملاحظة اكتبوها في المحادثة الفرعية.',
        'قرأتها. أقترح أن نضيف يومًا احتياطيًا قبل النشر في المتجر.',
        'فكرة ممتازة، أضفته إلى الخطة.',
        'رفعت الشاشات النهائية لرحلة التسجيل، وفيها كل تعديلات *الوضع الداكن*.',
        'جربت التطبيق على أجهزة Android القديمة، وصار الأداء أفضل بكثير بعد التعديل الأخير.',
        'وجدت خطأً بسيطًا في `api/v2/routes` يظهر عند انقطاع الشبكة. هذا هو الإصلاح:',
        'ممتاز، سأضيف الإصلاح نفسه في الخادم اليوم.',
        'تصويت سريع قبل اجتماع التسويق:',
        '@{0} جهزت قائمة اختبارات القبول:\n- التسجيل والدخول\n- البحث عن رحلة\n- الدفع (لم يكتمل بعد)',
        'نسخة جديدة من شاشة الرحلات: غيرت ترتيب البطاقات لتظهر الرحلة القادمة أولًا.',
        '@{0} نحتاج رأيك في لون زر الحجز قبل الظهر.',
        'أفضّل اللون الداكن، فهو أوضح على الخلفيات الفاتحة.',
        'حسنًا، سأجهز نسختين ونقارن بينهما.',
        'تذكير: اجتماع الاستوديو الشهري يوم الأربعاء الساعة 10 صباحًا في القاعة الكبيرة.',
        'وصل غداء الفريق، والكبسة على الطاولة!',
        'حدّثنا صفحة أعمالنا بمشاريع هذا العام: nakhla.studio/work',
        'جميل! صور مشروع مسار رائعة.',
        'نُشر الإصدار build 1.4.2 على بيئة staging.',
        'جربوه وأخبروني بأي ملاحظة.',
        'رفعت تعديل الخادم إلى الفرع `fix/offline-routes`، ويحتاج إلى مراجعة.',
        'هل يعرف أحدكم مقهى هادئًا قريبًا من المكتب للعمل يوم السبت؟',
        'جرّب مقهى «بُنّ وورق» في حي الملقا، فهو هادئ في الصباح.',
        'أؤيد، وقهوتهم ممتازة.',
        'صباح الخير! الجو اليوم مناسب للمشي، من يمشي معي بعد الغداء؟',
        'هل يمكنك مراجعة طلب الدمج قبل الظهر؟',
        'بالتأكيد، سأراجعه بعد اجتماع التصميم.',
        'أرسلت إليك ملف الألوان، هل وصلك؟',
        'شكرًا على الخطة، واضحة جدًا.',
        'العفو، وأنا حاضر لأي تعديل.',
        'نحتاج صور الشاشات لصفحة المتجر قبل يوم الأحد.',
        'صباح الخير يا نورة! لديك اليوم اجتماعان: مراجعة التصميم الساعة 11 صباحًا، واجتماع الإطلاق الساعة 2 ظهرًا.',
        'اكتبي /remind وسأذكّرك بما تريدين.',
        'نُشر build 1.4.2 على staging، ونجحت كل الاختبارات.',
        'لخّصت نتائج خمس مقابلات مع مستخدمي المترو.',
        'طلب العميل عرضًا تجريبيًا يوم الأحد القادم.',
        'لدينا مقابلتان لوظيفة مصمم واجهات هذا الأسبوع.'
      ],
      links: [
        ['docs.nakhla.studio', 'خطة إطلاق مسار', 'المراحل والمسؤولون وقائمة التحقق قبل النشر في المتجر.'],
        ['nakhla.studio', 'أعمال استوديو نخلة', 'تطبيقات ومواقع صممناها مع عملائنا في الرياض.']
      ],
      polls: [['أي عبارة نعتمد لحملة الإطلاق؟', ['مسارك أسهل', 'الرياض بخطوة', 'وصّلني بسرعة']]],
      replies: ['تمام، واضح.', 'شكرًا يا نورة!', 'أتابعها الآن.', 'ممتاز، نكمل على هذا.'],
      bot: {
        hello: 'أنا رفيق، مساعد الفريق. اكتبي /remind لأذكّرك بشيء، أو /poll لتصويت سريع.',
        remind: 'حسنًا، سأذكّرك بـ«{text}» غدًا الساعة {time}.',
        remindEmpty: 'اكتبي ما تريدين أن أذكّرك به بعد الأمر، مثل: /remind مراجعة الشاشات',
        mention: 'أنا هنا! اكتبوا /remind لأذكّركم بشيء، أو /poll لتصويت سريع.'
      },
      reacts: { up: 'أؤيد', heart: 'أحببته', tick: 'تم', eye: 'أتابع', star: 'رائع', idea: 'فكرة جيدة' },
      commands: [
        ['أنشئ تصويتًا سريعًا', 'السؤال'],
        ['ذكّرني بشيء غدًا', 'بماذا'],
        ['ابدأ اجتماعًا صوتيًا هنا', ''],
        ['أوقف تنبيهات هذه المحادثة', '']
      ],
      kinds: { design: 'ملف تصميم', image: 'صورة', pdf: 'مستند PDF', doc: 'مستند نصي' },
      units: { kb: 'كيلوبايت', mb: 'ميغابايت' },
      days: {
        weekday: 'الأحد',
        month: 'نوفمبر',
        format: '{d}، {n} {m}',
        yesterday: 'أمس',
        today: 'اليوم',
        am: 'ص',
        pm: 'م',
        at: '{day} الساعة {time}'
      },
      plural: {
        members: {
          zero: 'لا أعضاء',
          one: 'عضو واحد',
          two: 'عضوان',
          few: '{n} أعضاء',
          many: '{n} عضوًا',
          other: '{n} عضو'
        },
        replies: { zero: 'لا ردود', one: 'رد واحد', two: 'ردّان', few: '{n} ردود', many: '{n} ردًّا', other: '{n} رد' },
        votes: {
          zero: 'لا أصوات بعد',
          one: 'صوت واحد',
          two: 'صوتان',
          few: '{n} أصوات',
          many: '{n} صوتًا',
          other: '{n} صوت'
        },
        results: {
          zero: 'لا نتائج',
          one: 'نتيجة واحدة',
          two: 'نتيجتان',
          few: '{n} نتائج',
          many: '{n} نتيجة',
          other: '{n} نتيجة'
        }
      },
      ui: {
        sep: '، ',
        side: 'التنقل في المساحة',
        wsMenu: 'قائمة {ws}',
        wsList: 'مساحات العمل',
        invite: 'ادعُ أشخاصًا إلى {ws}',
        prefs: 'الإعدادات والإدارة',
        shortcuts: 'اختصارات لوحة المفاتيح',
        addWs: 'أضف مساحة عمل',
        search: 'ابحث في {ws}',
        keys: 'Ctrl K',
        searchMsgs: 'ابحث في الرسائل',
        searchFor: 'ابحث في الرسائل عن «{q}»',
        palSearch: 'البحث',
        palConvs: 'المحادثات',
        palActs: 'إجراءات',
        offline: 'اعمل دون اتصال',
        online: 'عُد إلى الاتصال',
        waitSend: 'بانتظار الاتصال',
        threads: 'المحادثات الفرعية',
        mentions: 'الإشارات',
        channels: 'القنوات',
        dms: 'الرسائل المباشرة',
        apps: 'التطبيقات',
        addChannel: 'أضف قناة',
        createChannel: 'أنشئ قناة',
        browse: 'تصفّح القنوات',
        moreChannels: 'أضف قنوات',
        unread: 'غير مقروءة: {n}',
        mentionsCount: 'إشارات جديدة: {n}',
        muted: 'التنبيهات متوقفة',
        inHuddle: 'اجتماع صوتي جارٍ',
        account: 'حسابك',
        status: { online: 'متاح', away: 'بعيد', dnd: 'لا تزعجني', offline: 'غير متصل', bot: 'تطبيق' },
        statusTitle: 'حالتك',
        profile: 'الملف الشخصي',
        prefsMe: 'التفضيلات',
        signOut: 'تسجيل الخروج',
        you: 'أنت',
        back: 'رجوع إلى المحادثات',
        details: 'تفاصيل {name}',
        members: 'الأعضاء: {n}',
        membersOf: 'أعضاء {name}',
        pins: 'الرسائل المثبتة',
        pinsCount: 'الرسائل المثبتة: {n}',
        searchHere: 'ابحث في هذه المحادثة',
        notif: 'تنبيهات هذه المحادثة',
        notifOpts: [
          ['كل الرسائل', 'تنبيه لكل رسالة جديدة'],
          ['الإشارات فقط', 'تنبيه حين يذكرك أحد'],
          ['لا شيء', 'لا تنبيهات من هذه المحادثة']
        ],
        huddle: 'ابدأ اجتماعًا صوتيًا',
        huddleIn: 'اجتماع صوتي في {name}',
        huddleWho: 'معك: {names}',
        huddleAlone: 'بانتظار انضمام الآخرين…',
        mic: 'كتم الميكروفون',
        leave: 'غادر',
        beginning: 'هذه بداية قناة {name}',
        beginningDm: 'هذه بداية محادثتك مع {name}',
        noTopic: 'لا وصف لهذه القناة بعد.',
        newMessages: 'رسائل جديدة',
        edited: '(معدّلة)',
        botTag: 'تطبيق',
        onlyYou: 'لا يراها غيرك',
        sys: { joined: 'انضمت إلى القناة.', created: 'أنشأت هذه القناة.' },
        actions: 'إجراءات الرسالة',
        react: 'أضف تفاعلًا',
        reactLabel: '«{name}» من {who}',
        reply: 'رد في محادثة فرعية',
        edit: 'عدّل الرسالة',
        more: 'خيارات أخرى',
        pin: 'ثبّت في المحادثة',
        unpin: 'ألغِ التثبيت',
        copyLink: 'انسخ رابط الرسالة',
        remove: 'احذف الرسالة',
        pinned: 'مثبّتة',
        save: 'احفظ',
        cancel: 'إلغاء',
        editHint: 'Enter للحفظ، Esc للإلغاء',
        lastReply: 'آخر رد {when}',
        download: 'نزّل {name}',
        copyCode: 'انسخ الكود',
        voteLabel: '{name}: {votes}',
        pollBy: 'تصويت',
        yourVote: 'صوّتّ',
        message: 'رسالة إلى {name}',
        format: 'التنسيق والمرفقات',
        bold: 'غامق',
        italic: 'مائل',
        code: 'كود',
        list: 'قائمة نقطية',
        attach: 'أرفق ملفًا',
        mention: 'أشِر إلى شخص',
        command: 'الأوامر',
        send: 'أرسل',
        sendHint: 'Shift + Enter لسطر جديد',
        recent: 'ملفات حديثة على جهازك',
        uploading: 'يُرفع… {p}',
        uploaded: 'جاهز للإرسال',
        removeFile: 'أزل الملف',
        acPeople: 'الأشخاص',
        acCommands: 'الأوامر',
        noReply: 'هذا التطبيق يرسل التنبيهات فقط، ولا يستقبل الرسائل.',
        thread: 'المحادثة الفرعية',
        replyPh: 'اكتب ردًّا…',
        close: 'إغلاق',
        findMember: 'ابحث عن عضو',
        addPeople: 'أضف أشخاصًا',
        noPins: ['لا رسائل مثبتة بعد', 'ثبّت رسالة مهمة من «خيارات أخرى» لتجدها هنا.'],
        searchTitle: 'البحث',
        searchPh: 'ابحث في الرسائل والملفات',
        closeSearch: 'أغلق البحث',
        clear: 'امسح البحث',
        from: 'من',
        in: 'في',
        has: 'يحتوي',
        anyone: 'أي شخص',
        anywhere: 'كل المحادثات',
        hasOpts: ['أي شيء', 'ملفًا', 'رابطًا'],
        searchLead: ['ابحث في كل محادثاتك', 'اكتب كلمة، أو اختر من المرشحات أعلاه.'],
        noResults: ['لا رسائل تطابق بحثك', 'جرّب كلمة أخرى أو وسّع المرشحات.'],
        mentionsLead: 'الرسائل التي ذُكرت فيها',
        mentionsNone: 'لم يذكرك أحد بعد.',
        threadsLead: 'المحادثات الفرعية في قنواتك',
        browseTitle: 'تصفّح القنوات',
        browseFind: 'ابحث عن قناة',
        join: 'انضم',
        open: 'افتح',
        joinName: 'انضم إلى {name}',
        openName: 'افتح {name}',
        joinedTag: 'منضم',
        privTag: 'خاصة',
        browseNone: 'لا قناة بهذا الاسم.',
        createTitle: 'أنشئ قناة',
        createLead: 'القنوات مكان العمل المشترك حول موضوع واحد.',
        name: 'الاسم',
        nameHint: 'حروف وأرقام وشَرطات، بلا مسافات.',
        left: 'متبقٍ: {n}',
        desc: 'الوصف (اختياري)',
        descPh: 'عمّ تتحدث هذه القناة؟',
        priv: 'اجعلها خاصة',
        privOn: 'يراها ويدخلها المدعوون فقط.',
        privOff: 'يجدها كل من في المساحة وينضم إليها.',
        create: 'أنشئ',
        errors: {
          empty: 'اكتب اسمًا للقناة.',
          space: 'لا مسافات في الاسم؛ استخدم الشَرطة (-) بدلًا منها.',
          chars: 'استخدم حروفًا وأرقامًا وشَرطات فقط.',
          long: 'الاسم أطول من {n} حرفًا.',
          taken: 'توجد قناة بهذا الاسم.'
        },
        pollTitle: 'تصويت جديد',
        pollQ: 'السؤال',
        pollQPh: 'عمّ تسأل الفريق؟',
        pollOpt: 'الخيار {n}',
        removeOpt: 'أزل الخيار {n}',
        addOpt: 'أضف خيارًا',
        pollCreate: 'انشر التصويت',
        pollErrors: { q: 'اكتب سؤال التصويت.', o: 'أضف خيارين على الأقل.' },
        deleteTitle: 'حذف الرسالة؟',
        deleteText: 'تختفي الرسالة من المحادثة عند الجميع، ولا يمكن استرجاعها.',
        deleteYes: 'نعم، احذف',
        keysTitle: 'اختصارات لوحة المفاتيح',
        keyList: [
          ['Ctrl K', 'البحث في المساحة'],
          ['Enter', 'أرسل الرسالة'],
          ['Shift Enter', 'سطر جديد'],
          ['↑', 'عدّل آخر رسالة لك'],
          ['@', 'أشِر إلى شخص'],
          ['/', 'الأوامر'],
          ['Esc', 'أغلق ما هو مفتوح']
        ]
      },
      toasts: {
        ws: 'انتقلت إلى {ws}',
        wsAdd: 'تُضاف المساحات من إعدادات حسابك',
        invite: 'أُرسل رابط الدعوة إلى {ws}',
        prefs: 'هذا مثال: الإعدادات لا تُفتح هنا',
        profile: 'فُتح الملف الشخصي',
        signOut: 'هذا مثال: بقيت داخل الحساب',
        status: 'حالتك الآن: {s}',
        joined: 'انضممت إلى {name}',
        created: 'أُنشئت القناة {name}',
        notif: 'تنبيهات {name}: {v}',
        muted: 'أوقفت تنبيهات {name}',
        pinned: 'ثُبّتت الرسالة في المحادثة',
        unpinned: 'أُلغي تثبيت الرسالة',
        copied: 'نُسخ رابط الرسالة',
        codeCopied: 'نُسخ الكود',
        deleted: 'حُذفت الرسالة',
        download: 'بدأ تنزيل {file}',
        link: 'هذا مثال: الرابط يُفتح في تبويب جديد في التطبيق الحقيقي',
        huddleEnd: 'انتهى الاجتماع الصوتي بعد {t}',
        unknown: 'لا يوجد أمر باسم {cmd}',
        people: 'أُرسلت الدعوة إلى {name}',
        poll: 'نُشر التصويت'
      }
    },
    en: {
      ws: ['Nakhla Studio', 'Riyadh Designers'],
      people: [
        ['Noura Alqahtani', 'Noura', 'N', 'Project manager', 'Noura is typing…'],
        ['Faisal Alharbi', 'Faisal', 'F', 'Front-end engineer', 'Faisal is typing…'],
        ['Reem Alshehri', 'Reem', 'R', 'Product designer', 'Reem is typing…'],
        ['Abdullah Almutairi', 'Abdullah', 'A', 'Back-end engineer', 'Abdullah is typing…'],
        ['Lama Alzahrani', 'Lama', 'L', 'Marketing lead', 'Lama is typing…'],
        ['Majed Alsubaie', 'Majed', 'M', 'QA engineer', 'Majed is typing…'],
        ['Rafiq', 'Rafiq', 'R', 'Team assistant', 'Rafiq is typing…'],
        ['Deploys', 'Deploys', 'D', 'Release alerts', 'Deploys is typing…']
      ],
      channels: {
        general: ['general', 'Studio news and announcements'],
        design: ['design', 'Design reviews, files and feedback'],
        launch: ['masar-launch', 'Launching the Masar app on 15 December'],
        dev: ['dev', 'Code reviews and releases'],
        random: ['random', 'Anything that is not work'],
        research: ['user-research', 'Interview notes and usability tests'],
        clients: ['clients', 'Client requests and delivery dates'],
        hiring: ['hiring', 'Interviews and new candidates']
      },
      msgs: [
        'Please welcome @{5} to the team! He will run quality testing for the Masar app.',
        'Morning, team. The final launch plan is ready; please read it before Thursday’s meeting: docs.nakhla.studio/masar-launch',
        'Put any comments in the thread.',
        'Read it. I suggest we add a spare day before the store release.',
        'Good idea, it is in the plan now.',
        'I uploaded the final sign-up screens, with all the *dark mode* changes.',
        'I tried the app on older Android phones, and it runs much better after the last change.',
        'I found a small bug in `api/v2/routes` when the network drops. Here is the fix:',
        'Great, I will add the same fix on the server today.',
        'A quick vote before the marketing meeting:',
        '@{0} the acceptance test list is ready:\n- Sign-up and sign-in\n- Finding a trip\n- Payment (not done yet)',
        'A new version of the trips screen: I moved the cards so the next trip comes first.',
        '@{0} we need your view on the booking button color before noon.',
        'I prefer the dark one; it reads better on light backgrounds.',
        'OK, I will make two versions and compare them.',
        'Reminder: the monthly studio meeting is on Wednesday at 10 AM in the big room.',
        'Team lunch is here, and the kabsa is on the table!',
        'Our work page now has this year’s projects: nakhla.studio/work',
        'Lovely! The Masar shots look great.',
        'Build 1.4.2 was deployed to staging.',
        'Give it a try and tell me what you find.',
        'I pushed the server change to `fix/offline-routes`; it needs a review.',
        'Does anyone know a quiet café near the office to work from on Saturday?',
        'Try “Bunn & Waraq” in Al Malqa; it is quiet in the morning.',
        'Agreed, and their coffee is excellent.',
        'Good morning! The weather is great for a walk. Who is walking with me after lunch?',
        'Could you review the pull request before noon?',
        'Sure, I will review it after the design meeting.',
        'I sent you the color file. Did you get it?',
        'Thanks for the plan, it is very clear.',
        'You are welcome. I am here for any change.',
        'We need the screenshots for the store page before Sunday.',
        'Good morning, Noura! You have two meetings today: the design review at 11 AM and the launch meeting at 2 PM.',
        'Type /remind and I will remind you of anything.',
        'Build 1.4.2 is on staging, and every test passed.',
        'I summed up five interviews with metro riders.',
        'The client asked for a demo next Sunday.',
        'We have two interviews for a UI designer this week.'
      ],
      links: [
        ['docs.nakhla.studio', 'Masar launch plan', 'Phases, owners and the checklist before the store release.'],
        ['nakhla.studio', 'Nakhla Studio work', 'Apps and websites we made with our clients in Riyadh.']
      ],
      polls: [
        ['Which line should the launch campaign use?', ['Your easier way', 'Riyadh in one step', 'Get me there fast']]
      ],
      replies: ['Got it, clear.', 'Thanks, Noura!', 'On it now.', 'Great, let us go with that.'],
      bot: {
        hello:
          'I am Rafiq, the team assistant. Type /remind and I will remind you of something, or /poll for a quick vote.',
        remind: 'OK, I will remind you about “{text}” tomorrow at {time}.',
        remindEmpty: 'Type what I should remind you about after the command, like: /remind review the screens',
        mention: 'I am here! Type /remind for a reminder, or /poll for a quick vote.'
      },
      reacts: { up: 'Agree', heart: 'Love it', tick: 'Done', eye: 'Looking', star: 'Great', idea: 'Good idea' },
      commands: [
        ['Start a quick poll', 'question'],
        ['Remind me of something tomorrow', 'what'],
        ['Start a huddle here', ''],
        ['Mute this conversation', '']
      ],
      kinds: { design: 'Design file', image: 'Image', pdf: 'PDF document', doc: 'Text document' },
      units: { kb: 'KB', mb: 'MB' },
      days: {
        weekday: 'Sunday',
        month: 'November',
        format: '{d}, {m} {n}',
        yesterday: 'Yesterday',
        today: 'Today',
        am: 'AM',
        pm: 'PM',
        at: '{day} at {time}'
      },
      plural: {
        members: {
          zero: 'No members',
          one: '{n} member',
          two: '{n} members',
          few: '{n} members',
          many: '{n} members',
          other: '{n} members'
        },
        replies: {
          zero: 'No replies',
          one: '{n} reply',
          two: '{n} replies',
          few: '{n} replies',
          many: '{n} replies',
          other: '{n} replies'
        },
        votes: {
          zero: 'No votes yet',
          one: '{n} vote',
          two: '{n} votes',
          few: '{n} votes',
          many: '{n} votes',
          other: '{n} votes'
        },
        results: {
          zero: 'No results',
          one: '{n} result',
          two: '{n} results',
          few: '{n} results',
          many: '{n} results',
          other: '{n} results'
        }
      },
      ui: {
        sep: ', ',
        side: 'Workspace navigation',
        wsMenu: '{ws} menu',
        wsList: 'Workspaces',
        invite: 'Invite people to {ws}',
        prefs: 'Settings and admin',
        shortcuts: 'Keyboard shortcuts',
        addWs: 'Add a workspace',
        search: 'Search {ws}',
        keys: 'Ctrl K',
        searchMsgs: 'Search messages',
        searchFor: 'Search messages for “{q}”',
        palSearch: 'Search',
        palConvs: 'Conversations',
        palActs: 'Actions',
        offline: 'Work offline',
        online: 'Go back online',
        waitSend: 'Waiting to send',
        threads: 'Threads',
        mentions: 'Mentions',
        channels: 'Channels',
        dms: 'Direct messages',
        apps: 'Apps',
        addChannel: 'Add a channel',
        createChannel: 'Create a channel',
        browse: 'Browse channels',
        moreChannels: 'Add channels',
        unread: 'Unread: {n}',
        mentionsCount: 'New mentions: {n}',
        muted: 'Muted',
        inHuddle: 'Huddle on',
        account: 'Your account',
        status: { online: 'Active', away: 'Away', dnd: 'Do not disturb', offline: 'Offline', bot: 'App' },
        statusTitle: 'Your status',
        profile: 'Profile',
        prefsMe: 'Preferences',
        signOut: 'Sign out',
        you: 'You',
        back: 'Back to conversations',
        details: '{name} details',
        members: 'Members: {n}',
        membersOf: 'Members of {name}',
        pins: 'Pinned messages',
        pinsCount: 'Pinned messages: {n}',
        searchHere: 'Search this conversation',
        notif: 'Notifications for this conversation',
        notifOpts: [
          ['Every message', 'Notify me of every new message'],
          ['Mentions only', 'Notify me when someone mentions me'],
          ['Nothing', 'No notifications from this conversation']
        ],
        huddle: 'Start a huddle',
        huddleIn: 'Huddle in {name}',
        huddleWho: 'With you: {names}',
        huddleAlone: 'Waiting for others to join…',
        mic: 'Mute the microphone',
        leave: 'Leave',
        beginning: 'This is the very beginning of {name}',
        beginningDm: 'This is the start of your conversation with {name}',
        noTopic: 'This channel has no description yet.',
        newMessages: 'New messages',
        edited: '(edited)',
        botTag: 'App',
        onlyYou: 'Only you can see this',
        sys: { joined: 'joined the channel.', created: 'created this channel.' },
        actions: 'Message actions',
        react: 'Add a reaction',
        reactLabel: '“{name}” from {who}',
        reply: 'Reply in a thread',
        edit: 'Edit the message',
        more: 'More options',
        pin: 'Pin to the conversation',
        unpin: 'Unpin',
        copyLink: 'Copy a link to the message',
        remove: 'Delete the message',
        pinned: 'Pinned',
        save: 'Save',
        cancel: 'Cancel',
        editHint: 'Enter to save, Esc to cancel',
        lastReply: 'Last reply {when}',
        download: 'Download {name}',
        copyCode: 'Copy the code',
        voteLabel: '{name}: {votes}',
        pollBy: 'Poll',
        yourVote: 'You voted',
        message: 'Message {name}',
        format: 'Formatting and attachments',
        bold: 'Bold',
        italic: 'Italic',
        code: 'Code',
        list: 'Bulleted list',
        attach: 'Attach a file',
        mention: 'Mention someone',
        command: 'Commands',
        send: 'Send',
        sendHint: 'Shift + Enter for a new line',
        recent: 'Recent files on your computer',
        uploading: 'Uploading… {p}',
        uploaded: 'Ready to send',
        removeFile: 'Remove the file',
        acPeople: 'People',
        acCommands: 'Commands',
        noReply: 'This app only sends alerts; it does not take messages.',
        thread: 'Thread',
        replyPh: 'Reply…',
        close: 'Close',
        findMember: 'Find a member',
        addPeople: 'Add people',
        noPins: ['No pinned messages yet', 'Pin an important message from «More options» to find it here.'],
        searchTitle: 'Search',
        searchPh: 'Search messages and files',
        closeSearch: 'Close the search',
        clear: 'Clear the search',
        from: 'From',
        in: 'In',
        has: 'Has',
        anyone: 'Anyone',
        anywhere: 'All conversations',
        hasOpts: ['Anything', 'A file', 'A link'],
        searchLead: ['Search all your conversations', 'Type a word, or pick one of the filters above.'],
        noResults: ['No messages match your search', 'Try another word, or widen the filters.'],
        mentionsLead: 'Messages that mention you',
        mentionsNone: 'Nobody has mentioned you yet.',
        threadsLead: 'Threads in your channels',
        browseTitle: 'Browse channels',
        browseFind: 'Find a channel',
        join: 'Join',
        open: 'Open',
        joinName: 'Join {name}',
        openName: 'Open {name}',
        joinedTag: 'Joined',
        privTag: 'Private',
        browseNone: 'No channel has that name.',
        createTitle: 'Create a channel',
        createLead: 'Channels are where a team works together on one topic.',
        name: 'Name',
        nameHint: 'Letters, numbers and hyphens, no spaces.',
        left: 'Left: {n}',
        desc: 'Description (optional)',
        descPh: 'What is this channel about?',
        priv: 'Make it private',
        privOn: 'Only people who are invited can see and join it.',
        privOff: 'Anyone in the workspace can find and join it.',
        create: 'Create',
        errors: {
          empty: 'Type a name for the channel.',
          space: 'Names cannot have spaces; use a hyphen (-) instead.',
          chars: 'Use only letters, numbers and hyphens.',
          long: 'The name is longer than {n} characters.',
          taken: 'A channel already has this name.'
        },
        pollTitle: 'New poll',
        pollQ: 'Question',
        pollQPh: 'What do you want to ask the team?',
        pollOpt: 'Option {n}',
        removeOpt: 'Remove option {n}',
        addOpt: 'Add an option',
        pollCreate: 'Post the poll',
        pollErrors: { q: 'Type the poll question.', o: 'Add at least two options.' },
        deleteTitle: 'Delete the message?',
        deleteText: 'The message goes for everyone in the conversation, and it cannot be brought back.',
        deleteYes: 'Yes, delete',
        keysTitle: 'Keyboard shortcuts',
        keyList: [
          ['Ctrl K', 'Search the workspace'],
          ['Enter', 'Send the message'],
          ['Shift Enter', 'New line'],
          ['↑', 'Edit your last message'],
          ['@', 'Mention someone'],
          ['/', 'Commands'],
          ['Esc', 'Close what is open']
        ]
      },
      toasts: {
        ws: 'You moved to {ws}',
        wsAdd: 'Workspaces are added from your account settings',
        invite: 'An invite link to {ws} was sent',
        prefs: 'This is an example: settings do not open here',
        profile: 'Your profile is open',
        signOut: 'This is an example: you stay signed in',
        status: 'Your status: {s}',
        joined: 'You joined {name}',
        created: 'Channel {name} created',
        notif: '{name} notifications: {v}',
        muted: 'You muted {name}',
        pinned: 'Message pinned to the conversation',
        unpinned: 'Message unpinned',
        copied: 'Link to the message copied',
        codeCopied: 'Code copied',
        deleted: 'Message deleted',
        download: 'Downloading {file}',
        link: 'This is an example: the real app opens the link in a new tab',
        huddleEnd: 'The huddle ended after {t}',
        unknown: 'There is no command called {cmd}',
        people: 'The invite to {name} was sent',
        poll: 'Poll posted'
      }
    }
  };

  var CSS = [
    ':where(.ch-app, .sc-layer) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.ch-app, .sc-layer) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.ch-app, .sc-layer) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.ch-g { display: inline-flex; flex: none; inline-size: 1.15em; block-size: 1.15em; }',
    '.ch-g svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .ch-g[data-mirror="true"] svg { transform: scaleX(-1); }',
    // The frame: the top bar, the side column, the conversation, a side panel.
    '.ch-app { position: relative; display: grid; grid-template-columns: 15rem minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); block-size: max(20rem, var(--sc-view)); overflow: clip; color: var(--color-on-surface); background: var(--color-background); font-size: var(--sc-small); }',
    '.ch-app[data-panel="true"] { grid-template-columns: 15rem minmax(0, 1fr) minmax(15rem, 19rem); }',
    '.ch-top { grid-column: 1 / -1; display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); border-block-end: 1px solid var(--color-border); }',
    '.ch-find { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 auto; min-inline-size: 0; max-inline-size: 32rem; margin-inline: auto; padding: 0.35rem var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: border-color 0.15s; }',
    '.ch-find:hover { border-color: var(--color-primary); }',
    '.ch-find > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-family: var(--font-numerals); font-size: 0.72rem; white-space: nowrap; }',
    '.ch-me-wrap { position: relative; flex: none; }',
    '.ch-me { display: inline-flex; border-radius: var(--radius-md); }',
    '.ch-side { position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr); min-block-size: 0; min-inline-size: 0; background: color-mix(in srgb, var(--color-primary) 5%, var(--color-surface)); border-inline-end: 1px solid var(--color-border); }',
    '.ch-side-head { position: relative; display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.ch-ws { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; padding: var(--space-1) var(--space-2); border-radius: var(--radius-md); font-family: var(--font-heading); font-size: var(--sc-body); font-weight: 700; transition: background-color 0.15s; }',
    '.ch-ws:hover, .ch-ws[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.ch-ws > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-ws > .hw-icon { inline-size: 0.9em; block-size: 0.9em; transform: rotate(90deg); color: var(--color-muted-text); }',
    '.scene[dir="rtl"] .ch-ws > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.ch-mark { display: grid; place-items: center; flex: none; inline-size: 1.75rem; block-size: 1.75rem; border-radius: var(--radius-md); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-size: var(--sc-small); }',
    '.ch-side-scroll { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); padding: var(--space-3) var(--space-2) var(--space-5); overflow-y: auto; overscroll-behavior: contain; }',
    '.ch-group { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; }',
    '.ch-sec-head { display: flex; align-items: center; gap: var(--space-1); margin-block-end: 2px; }',
    '.ch-sec-toggle { display: flex; align-items: center; gap: var(--space-1); flex: 1; min-inline-size: 0; padding: 2px var(--space-1); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.ch-sec-toggle:hover { color: var(--color-on-surface); }',
    '.ch-sec-toggle > .hw-icon { inline-size: 0.85em; block-size: 0.85em; transition: transform 0.18s ease-out; }',
    '.ch-sec-toggle[aria-expanded="true"] > .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .ch-sec-toggle[aria-expanded="true"] > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.ch-sec-toggle > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; }',
    '.ch-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; min-block-size: 2rem; padding: 0.2rem var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.ch-item:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.ch-item > .ch-g { color: inherit; opacity: 0.85; }',
    '.ch-item-name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-item[data-unread="true"] { color: var(--color-on-surface); font-weight: 700; }',
    '.ch-item[aria-current="page"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.ch-item[data-muted="true"] { opacity: 0.7; }',
    '.ch-item[data-add="true"] { color: var(--color-accent-text); }',
    '.ch-item[aria-current="page"][data-add="true"] { color: var(--color-on-primary); }',
    '.ch-live { color: var(--color-success); }',
    '.ch-item[aria-current="page"] .ch-live { color: inherit; }',
    '.ch-badge { flex: none; min-inline-size: 1.5em; padding-inline: 0.4em; border-radius: var(--radius-full); color: var(--color-background); background: var(--color-danger); font-size: 0.72rem; font-weight: 700; line-height: 1.55; text-align: center; font-variant-numeric: tabular-nums; }',
    '.ch-mini-menu { display: grid; gap: 1px; margin-block-end: var(--space-1); padding: var(--space-1); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); animation: ch-drop 0.16s ease-out; }',
    // Avatars and presence.
    '.ch-av { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-md); font-family: var(--font-heading); font-size: 0.9rem; font-weight: 700; line-height: 1; color: color-mix(in srgb, var(--color-primary) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-background)); }',
    '.ch-av[data-size="s"] { inline-size: 1.35rem; block-size: 1.35rem; border-radius: var(--radius-sm); font-size: 0.66rem; }',
    '.ch-av[data-size="l"] { inline-size: 3.5rem; block-size: 3.5rem; border-radius: var(--radius-lg); font-size: 1.35rem; }',
    '.ch-av[data-tone="secondary"] { color: color-mix(in srgb, var(--color-secondary) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-secondary) 18%, var(--color-background)); }',
    '.ch-av[data-tone="success"] { color: color-mix(in srgb, var(--color-success) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-success) 18%, var(--color-background)); }',
    '.ch-av[data-tone="warning"] { color: color-mix(in srgb, var(--color-warning) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-background)); }',
    '.ch-av[data-tone="info"] { color: color-mix(in srgb, var(--color-info) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-info) 18%, var(--color-background)); }',
    '.ch-av[data-tone="danger"] { color: color-mix(in srgb, var(--color-danger) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-danger) 15%, var(--color-background)); }',
    '.ch-av[data-tone="neutral"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 12%, var(--color-background)); }',
    '.ch-av > .ch-g { inline-size: 62%; block-size: 62%; }',
    '.ch-pres { position: absolute; inset-block-end: -3px; inset-inline-end: -3px; inline-size: 0.72rem; block-size: 0.72rem; border-radius: 50%; border: 2px solid var(--color-background); background: var(--color-success); }',
    '.ch-av[data-size="s"] > .ch-pres { inset-block-end: -2px; inset-inline-end: -2px; inline-size: 0.56rem; block-size: 0.56rem; border-width: 1.5px; }',
    '.ch-side .ch-pres { border-color: color-mix(in srgb, var(--color-primary) 5%, var(--color-surface)); }',
    '.ch-top .ch-pres { border-color: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); }',
    '.ch-item[aria-current="page"] .ch-pres { border-color: var(--color-primary); }',
    '.ch-pres[data-p="away"] { background: var(--color-warning); }',
    '.ch-pres[data-p="dnd"] { background: var(--color-danger); }',
    '.ch-pres[data-p="dnd"]::after { content: ""; position: absolute; inset-inline: 18%; inset-block-start: calc(50% - 1px); block-size: 2px; border-radius: 1px; background: var(--color-background); }',
    '.ch-pres[data-p="offline"] { background: var(--color-background); box-shadow: inset 0 0 0 1.5px var(--color-muted-text); }',
    '.ch-faces { display: inline-flex; }',
    '.ch-faces > .ch-av { box-shadow: 0 0 0 2px var(--color-background); }',
    '.ch-faces > .ch-av + .ch-av { margin-inline-start: -0.35rem; }',
    // Icon keys, menus.
    '.ch-ib { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-md); color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s; }',
    '.ch-ib:hover, .ch-ib[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ch-ib[aria-pressed="true"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, transparent); }',
    '.ch-ib:disabled { opacity: 0.4; cursor: default; }',
    '.ch-ib > .hw-icon { inline-size: 1.1em; block-size: 1.1em; }',
    '.ch-count { display: inline-flex; align-items: center; gap: var(--space-1); flex: none; block-size: 2rem; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-muted-text); font-variant-numeric: tabular-nums; font-weight: 700; transition: background-color 0.15s, border-color 0.15s; }',
    '.ch-count:hover, .ch-count[aria-expanded="true"] { color: var(--color-on-surface); border-color: var(--color-control-border); background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.ch-pop { position: absolute; z-index: 20; inset-block-start: calc(100% + 4px); inset-inline-end: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; inline-size: min(17rem, 86cqi); max-block-size: max(10rem, calc(var(--sc-view) - 7rem)); overflow-y: auto; overscroll-behavior: contain; padding: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: ch-drop 0.16s ease-out; }',
    '.ch-pop[data-up="true"] { inset-block: auto calc(100% + 4px); animation-name: ch-rise; }',
    '.ch-pop[data-side="start"] { inset-inline: 0 auto; }',
    '.ch-pop hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.ch-pop-label { padding: var(--space-1) var(--space-2); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.ch-pop-who { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); }',
    '.ch-pop-who > span:last-child { display: grid; min-inline-size: 0; }',
    '.ch-pop-who strong, .ch-pop-who small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-pop-who small { color: var(--color-muted-text); }',
    '.ch-menu-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: 0.4rem var(--space-2); border-radius: var(--radius-md); }',
    '.ch-menu-item:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.ch-menu-item > span:not(.ch-g):not(.hw-icon):not(.ch-av):not(.ch-dotmark) { display: grid; flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.ch-menu-item small { color: var(--color-muted-text); }',
    '.ch-menu-item[data-tone="danger"] { color: var(--color-danger); }',
    '.ch-menu-item[aria-checked="true"] { font-weight: 700; }',
    '.ch-menu-item > .hw-icon { inline-size: 1em; block-size: 1em; }',
    '.ch-dotmark { position: relative; flex: none; inline-size: 0.72rem; block-size: 0.72rem; border-radius: 50%; background: var(--color-success); }',
    '.ch-dotmark[data-p="away"] { background: var(--color-warning); }',
    '.ch-dotmark[data-p="dnd"] { background: var(--color-danger); }',
    '.ch-dotmark[data-p="dnd"]::after { content: ""; position: absolute; inset-inline: 18%; inset-block-start: calc(50% - 1px); block-size: 2px; border-radius: 1px; background: var(--color-background); }',
    '@keyframes ch-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '@keyframes ch-rise { from { opacity: 0; transform: translateY(6px); } }',
    '@keyframes ch-pop { from { opacity: 0; transform: scale(0.94); } }',
    '@keyframes ch-fade { from { opacity: 0; } }',
    '@keyframes ch-from-end { from { opacity: 0; transform: translateX(28px); } }',
    '@keyframes ch-from-start { from { opacity: 0; transform: translateX(-28px); } }',
    '.ch-still { animation: none; }',
    // The conversation.
    '.ch-main { position: relative; display: flex; flex-direction: column; min-inline-size: 0; min-block-size: 0; }',
    '.ch-head { position: relative; z-index: 6; display: flex; align-items: center; gap: var(--space-2); min-block-size: 3.25rem; padding: var(--space-2) var(--space-4); border-block-end: 1px solid var(--color-border); background: var(--color-background); }',
    '.ch-back { display: none; }',
    '.ch-back > .hw-icon, .ch-back-always > .hw-icon { transform: rotate(180deg); }',
    '.ch-me > .ch-av { inline-size: 1.9rem; block-size: 1.9rem; }',
    '.ch-quote { padding: var(--space-2) var(--space-3); border-inline-start: 3px solid var(--color-border); font-size: var(--sc-small); }',
    '.ch-modal .ch-panel-find { margin: 0; }',
    '.ch-attach-pop { inset-inline: var(--space-4) auto; inset-block: auto calc(100% - var(--space-2)); }',
    '.ch-head-title { display: grid; flex: 1; min-inline-size: 0; }',
    '.ch-head-title h2 { display: flex; min-inline-size: 0; margin: 0; font-family: var(--font-heading); font-size: var(--sc-body); line-height: 1.35; }',
    '.ch-title-btn { display: inline-flex; align-items: center; gap: var(--space-1); min-inline-size: 0; max-inline-size: 100%; border-radius: var(--radius-sm); font-weight: 700; }',
    'button.ch-title-btn:hover { color: var(--color-accent-text); }',
    '.ch-title-btn > span:not(.ch-g):not(.ch-av) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-topic { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ch-head-acts { position: relative; display: flex; align-items: center; gap: 2px; flex: none; }',
    '.ch-msgs { position: relative; flex: 1 1 0; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; padding-block-end: 1.6rem; }',
    '.ch-msgs:focus-visible { outline-offset: -3px; }',
    '.ch-intro { display: grid; justify-items: start; gap: var(--space-1); padding: var(--space-5) var(--space-4) var(--space-3); }',
    '.ch-intro-mark { display: grid; place-items: center; inline-size: 3.5rem; block-size: 3.5rem; margin-block-end: var(--space-1); border-radius: var(--radius-lg); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.ch-intro-mark > .ch-g { inline-size: 1.75rem; block-size: 1.75rem; }',
    '.ch-intro h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; overflow-wrap: anywhere; }',
    '.ch-intro p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ch-intro-btn { margin-block-start: var(--space-2); }',
    '.ch-day { position: sticky; inset-block-start: 0; z-index: 3; display: flex; justify-content: center; padding-block: var(--space-2); pointer-events: none; }',
    '.ch-day::before { content: ""; position: absolute; inset-inline: var(--space-4); inset-block-start: 50%; border-block-start: 1px solid var(--color-border); }',
    '.ch-day > span { position: relative; padding: 1px var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); box-shadow: var(--shadow-sm); font-size: 0.75rem; font-weight: 700; }',
    '.ch-newline { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-4); color: var(--color-danger); font-size: 0.72rem; font-weight: 700; }',
    '.ch-newline::after { content: ""; flex: 1; border-block-start: 1px solid var(--color-danger); }',
    '.ch-msg { position: relative; display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); column-gap: var(--space-3); margin-block-start: var(--space-2); padding: var(--space-1) var(--space-4); transition: background-color 0.15s; }',
    '.ch-msg[data-cont="true"] { margin-block-start: 0; padding-block: 1px; }',
    '.ch-msg:hover, .ch-msg:focus-within, .ch-msg[data-open="true"] { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.ch-msg[data-mention="true"] { padding-inline-start: calc(var(--space-4) - 3px); border-inline-start: 3px solid var(--color-warning); background: color-mix(in srgb, var(--color-warning) 9%, transparent); }',
    '.ch-msg[data-new="true"] { animation: ch-rise 0.3s ease-out; }',
    '.ch-msg[data-flash="true"] { animation: ch-flash 2.2s ease-out; }',
    '@keyframes ch-flash { 0%, 35% { background: color-mix(in srgb, var(--color-primary) 24%, transparent); } }',
    '.ch-gut { display: flex; justify-content: center; }',
    '.ch-gut-time { padding-block-start: 0.3em; color: var(--color-muted-text); font-size: 0.66rem; white-space: nowrap; opacity: 0; transition: opacity 0.15s; }',
    '.ch-msg:hover .ch-gut-time, .ch-msg:focus-within .ch-gut-time { opacity: 1; }',
    '.ch-body { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; gap: var(--space-1); min-inline-size: 0; }',
    '.ch-body > * { max-inline-size: 100%; }',
    '.ch-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); }',
    '.ch-who { font-size: var(--sc-body); font-weight: 700; }',
    '.ch-meta time { color: var(--color-muted-text); font-size: 0.75rem; white-space: nowrap; }',
    '.ch-tag { display: inline-flex; align-items: center; gap: 2px; padding-inline: var(--space-1); border-radius: var(--radius-sm); color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); font-size: 0.68rem; font-weight: 700; }',
    '.ch-tag[data-tone="pin"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, transparent); }',
    '.ch-tag > .ch-g { inline-size: 1em; block-size: 1em; }',
    '.ch-text { inline-size: 100%; font-size: var(--sc-body); overflow-wrap: anywhere; }',
    '.ch-text p { margin: 0; white-space: pre-wrap; }',
    '.ch-text ul { margin: 0; padding-inline-start: 1.3em; }',
    '.ch-text code { padding-inline: 0.3em; border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-danger); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.85em; }',
    '.ch-mention { padding-inline: 0.2em; border-radius: var(--radius-sm); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.ch-mention[data-me="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-warning) 30%, transparent); }',
    '.ch-url { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 2px; }',
    '.ch-edited { color: var(--color-muted-text); font-size: 0.75rem; }',
    '.ch-sys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-muted-text); }',
    '.ch-sys strong { color: var(--color-on-surface); }',
    '.ch-only { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: 0.72rem; }',
    '.ch-msg[data-eph="true"] { background: color-mix(in srgb, var(--color-info) 6%, transparent); }',
    // The actions over a message.
    '.ch-acts { position: absolute; z-index: 4; inset-block-start: -1rem; inset-inline-end: var(--space-4); display: flex; gap: 1px; padding: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); box-shadow: var(--shadow-sm); opacity: 0; pointer-events: none; transform: translateY(3px); transition: opacity 0.12s, transform 0.12s; }',
    '.ch-msg:hover > .ch-acts, .ch-msg:focus-within > .ch-acts, .ch-msg[data-open="true"] > .ch-acts { opacity: 1; pointer-events: auto; transform: none; }',
    '.ch-msg[data-open="true"] { z-index: 5; }',
    '.ch-acts > .ch-ib { inline-size: 1.85rem; block-size: 1.85rem; }',
    '.ch-picker { display: flex; flex-wrap: wrap; gap: 2px; inline-size: auto; max-inline-size: min(15rem, 80cqi); }',
    '.ch-picker > button { display: grid; place-items: center; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-md); transition: background-color 0.12s, transform 0.12s; }',
    '.ch-picker > button:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); transform: scale(1.12); }',
    '.ch-picker .ch-g { inline-size: 1.3rem; block-size: 1.3rem; }',
    '[data-r="up"] > .ch-g { color: var(--color-primary); }',
    '[data-r="heart"] > .ch-g { color: var(--color-danger); }',
    '[data-r="tick"] > .ch-g { color: var(--color-success); }',
    '[data-r="eye"] > .ch-g { color: var(--color-info); }',
    '[data-r="star"] > .ch-g { color: var(--color-warning); }',
    '[data-r="idea"] > .ch-g { color: var(--color-secondary); }',
    // Reactions, threads.
    '.ch-rxs { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); }',
    '.ch-rx { display: inline-flex; align-items: center; gap: 4px; padding: 1px var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); font-size: 0.75rem; font-weight: 700; font-variant-numeric: tabular-nums; transition: background-color 0.15s, border-color 0.15s, transform 0.15s; }',
    '.ch-rx:hover { border-color: var(--color-control-border); }',
    '.ch-rx:active { transform: scale(0.93); }',
    '.ch-rx[aria-pressed="true"] { color: var(--color-accent-text); border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.ch-rx > .ch-g { inline-size: 1.05rem; block-size: 1.05rem; }',
    '.ch-rx-wrap { position: relative; display: inline-flex; }',
    '.ch-rx-add { display: inline-grid; place-items: center; inline-size: 1.9rem; block-size: 1.45rem; border: 1px solid var(--color-border); border-radius: var(--radius-full); color: var(--color-muted-text); opacity: 0; transition: opacity 0.15s; }',
    '.ch-msg:hover .ch-rx-add, .ch-msg:focus-within .ch-rx-add, .ch-rx-add[aria-expanded="true"] { opacity: 1; }',
    '.ch-rx-add > .ch-g { inline-size: 1rem; block-size: 1rem; }',
    '.ch-tlink { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding-block: 2px; padding-inline: 2px var(--space-2); border: 1px solid transparent; border-radius: var(--radius-md); font-size: var(--sc-small); transition: background-color 0.15s, border-color 0.15s; }',
    '.ch-tlink:hover, .ch-tlink[aria-expanded="true"] { border-color: var(--color-border); background: var(--color-background); }',
    '.ch-tlink strong { color: var(--color-accent-text); }',
    '.ch-tlink small { color: var(--color-muted-text); }',
    // Cards in messages.
    '.ch-link { display: grid; gap: 2px; inline-size: min(30rem, 100%); padding: var(--space-2) var(--space-3); border-inline-start: 3px solid var(--color-primary); border-radius: var(--radius-sm); background: var(--color-surface); text-align: start; transition: background-color 0.15s; }',
    '.ch-link:hover { background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }',
    '.ch-link small { color: var(--color-muted-text); }',
    '.ch-link strong { color: var(--color-accent-text); font-size: var(--sc-body); }',
    '.ch-link > span { color: var(--color-muted-text); }',
    '.ch-link-art { block-size: 3.25rem; margin-block-start: var(--space-1); border-radius: var(--radius-sm); background: linear-gradient(120deg, color-mix(in srgb, var(--color-primary) 55%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 45%, var(--color-background))); }',
    '.ch-filewrap { display: grid; gap: var(--space-1); inline-size: min(24rem, 100%); }',
    '.ch-file { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.ch-file-icon { display: grid; place-items: center; flex: none; inline-size: 2.4rem; block-size: 2.4rem; border-radius: var(--radius-md); color: var(--color-on-primary); background: var(--color-primary); }',
    '.ch-file[data-kind="pdf"] .ch-file-icon { background: var(--color-danger); }',
    '.ch-file[data-kind="image"] .ch-file-icon { background: var(--color-success); }',
    '.ch-file[data-kind="design"] .ch-file-icon { background: var(--color-secondary); }',
    '.ch-file[data-kind="doc"] .ch-file-icon { background: var(--color-info); }',
    '.ch-file-main { display: grid; flex: 1; min-inline-size: 0; }',
    '.ch-file-main > bdi { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }',
    '.ch-file-main > small { color: var(--color-muted-text); }',
    '.ch-shot { display: grid; gap: 6px; inline-size: min(14rem, 100%); padding: 10px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: linear-gradient(160deg, color-mix(in srgb, var(--color-primary) 20%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 16%, var(--color-background))); }',
    '.ch-shot > span { block-size: 1.5rem; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-background) 82%, transparent); box-shadow: var(--shadow-sm); }',
    '.ch-shot > span:first-child { inline-size: 45%; block-size: 0.55rem; background: color-mix(in srgb, var(--color-primary) 60%, var(--color-background)); box-shadow: none; }',
    '.ch-shot > span:nth-child(2) { block-size: 2.6rem; }',
    '.ch-code { inline-size: min(36rem, 100%); overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }',
    '.ch-code-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: 2px; padding-inline: var(--space-3) var(--space-1); border-block-end: 1px solid var(--color-border); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.ch-code-head .ch-ib { inline-size: 1.7rem; block-size: 1.7rem; }',
    '.ch-code pre { margin: 0; padding: var(--space-2) var(--space-3); overflow-x: auto; text-align: start; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.78rem; line-height: 1.6; }',
    '.ch-code pre:focus-visible { outline-offset: -3px; }',
    '.ch-kw { color: var(--color-secondary); font-weight: 700; }',
    '.ch-str { color: var(--color-success); }',
    '.ch-poll { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); inline-size: min(28rem, 100%); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.ch-poll-head { display: flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.ch-poll-q { font-size: var(--sc-body); font-weight: 700; overflow-wrap: anywhere; }',
    '.ch-vote { position: relative; display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding: var(--space-2) var(--space-3); overflow: hidden; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color 0.15s; }',
    '.ch-vote:hover { border-color: var(--color-primary); }',
    '.ch-vote[aria-pressed="true"] { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); }',
    '.ch-vote-bar { position: absolute; inset-block: 0; inset-inline-start: 0; background: color-mix(in srgb, var(--color-primary) 14%, transparent); transition: inline-size 0.35s ease-out; }',
    '.ch-vote > :not(.ch-vote-bar) { position: relative; }',
    '.ch-vote-label { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.ch-vote-n { font-variant-numeric: tabular-nums; font-weight: 700; }',
    '.ch-vote > .ch-g { color: var(--color-accent-text); }',
    '.ch-poll-foot { color: var(--color-muted-text); font-size: 0.75rem; }',
    // Editing in place.
    '.ch-edit { display: grid; gap: var(--space-2); inline-size: 100%; }',
    '.ch-edit-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: end; gap: var(--space-2); }',
    '.ch-edit-row > small { margin-inline-end: auto; color: var(--color-muted-text); }',
    // The huddle, the typing line, the composer.
    '.ch-huddle { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); margin: var(--space-2) var(--space-4) 0; padding: var(--space-2) var(--space-3); border: 1px solid color-mix(in srgb, var(--color-success) 40%, var(--color-background)); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-success) 11%, var(--color-background)); animation: ch-drop 0.22s ease-out; }',
    '.ch-wave { display: inline-flex; align-items: center; gap: 2px; block-size: 1rem; color: var(--color-success); }',
    '.ch-wave > span { inline-size: 3px; block-size: 100%; border-radius: 2px; background: currentColor; animation: ch-wave 1s ease-in-out infinite; }',
    '.ch-wave > span:nth-child(2) { animation-delay: 0.2s; }',
    '.ch-wave > span:nth-child(3) { animation-delay: 0.4s; }',
    '.ch-wave > span:nth-child(4) { animation-delay: 0.1s; }',
    '@keyframes ch-wave { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }',
    '.ch-huddle[data-muted="true"] .ch-wave > span { animation: none; transform: scaleY(0.3); }',
    '.ch-huddle-text { display: grid; flex: 1 1 9rem; min-inline-size: 0; }',
    '.ch-huddle-text strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-huddle-text small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ch-clock { font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.ch-huddle-keys { display: flex; align-items: center; gap: var(--space-2); }',
    '.ch-danger { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding: 0.35rem var(--space-3); border-radius: var(--radius-md); color: var(--color-background); background: var(--color-danger); font-weight: 700; }',
    '.ch-typing { position: absolute; inset-inline: 0; inset-block-end: 100%; display: flex; align-items: center; gap: var(--space-2); min-block-size: 1.4rem; padding-inline: var(--space-5); color: var(--color-muted-text); background: linear-gradient(to top, var(--color-background) 55%, transparent); font-size: 0.75rem; pointer-events: none; }',
    '.ch-typing:empty { background: none; }',
    '.ch-dots { display: inline-flex; gap: 3px; }',
    '.ch-dots > span { inline-size: 5px; block-size: 5px; border-radius: 50%; background: currentColor; animation: ch-bounce 1s ease-in-out infinite; }',
    '.ch-dots > span:nth-child(2) { animation-delay: 0.15s; }',
    '.ch-dots > span:nth-child(3) { animation-delay: 0.3s; }',
    '@keyframes ch-bounce { 0%, 60%, 100% { opacity: 0.45; transform: none; } 30% { opacity: 1; transform: translateY(-3px); } }',
    '.ch-compose-wrap { position: relative; z-index: 5; padding: 0 var(--space-4) var(--space-3); }',
    '.ch-compose { display: grid; grid-template-columns: minmax(0, 1fr); border: 1px solid var(--color-control-border); border-radius: var(--radius-lg); background: var(--color-background); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.ch-compose:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 18%, transparent); }',
    '.ch-compose textarea { display: block; inline-size: 100%; min-inline-size: 0; max-block-size: 9rem; padding: var(--space-2) var(--space-3); border: 0; background: none; resize: none; outline: none; font-size: var(--sc-body); line-height: 1.5; }',
    '.ch-compose textarea:focus-visible { outline: none; }',
    '.ch-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 2px var(--space-1) var(--space-1); }',
    '.ch-bar .ch-ib { inline-size: 1.85rem; block-size: 1.85rem; }',
    '.ch-sep { flex: none; inline-size: 1px; block-size: 1.2rem; margin-inline: var(--space-1); background: var(--color-border); }',
    '.ch-grow { flex: 1; }',
    '.ch-hint { color: var(--color-muted-text); font-size: 0.7rem; white-space: nowrap; }',
    '.ch-attach { position: relative; display: inline-flex; }',
    '.ch-send { display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; margin-inline-start: var(--space-1); border-radius: var(--radius-md); color: var(--color-on-primary); background: var(--color-primary); transition: opacity 0.15s, transform 0.15s; }',
    '.ch-send:not(:disabled):hover { transform: translateY(-1px); }',
    '.ch-send:disabled { cursor: default; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.ch-noreply { margin: 0; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); color: var(--color-muted-text); background: var(--color-surface); text-align: center; }',
    '.ch-up { display: flex; align-items: center; gap: var(--space-2); inline-size: min(20rem, calc(100% - 2 * var(--space-2))); margin: var(--space-2) var(--space-2) 0; padding: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); animation: ch-pop 0.18s ease-out; }',
    '.ch-up-main { display: grid; gap: 2px; flex: 1; min-inline-size: 0; }',
    '.ch-up-main > bdi { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }',
    '.ch-up-main > small { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.ch-meter { display: block; block-size: 4px; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.ch-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.24s ease-out; }',
    '.ch-meter[data-done="true"] > span { background: var(--color-success); }',
    '.ch-ac { position: absolute; z-index: 15; inset-inline: var(--space-4); inset-block-end: calc(100% - var(--space-2)); display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; max-block-size: min(15rem, max(8rem, calc(var(--sc-view) - 10rem))); overflow-y: auto; overscroll-behavior: contain; padding: var(--space-1); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: ch-rise 0.16s ease-out; }',
    '.ch-ac-head { padding: var(--space-1) var(--space-2); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.ch-opt { display: flex; align-items: center; gap: var(--space-2); padding: 0.35rem var(--space-2); border-radius: var(--radius-md); cursor: pointer; }',
    '.ch-opt > span:not(.ch-av):not(.ch-g) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-opt small { color: var(--color-muted-text); }',
    '.ch-opt code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-weight: 700; }',
    '.ch-opt[aria-selected="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.ch-opt[aria-selected="true"] small { color: inherit; opacity: 0.85; }',
    // Side panels: a thread, the members, the pinned messages.
    '.ch-panel { position: relative; z-index: 8; display: flex; flex-direction: column; min-inline-size: 0; min-block-size: 0; background: var(--color-background); border-inline-start: 1px solid var(--color-border); animation: ch-from-end 0.22s ease-out; }',
    '.scene[dir="rtl"] .ch-panel { animation-name: ch-from-start; }',
    '.ch-panel.ch-still { animation: none; }',
    '.ch-panel-head { display: flex; align-items: center; gap: var(--space-2); min-block-size: 3.25rem; padding-block: var(--space-2); padding-inline: var(--space-4) var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.ch-panel-title { display: grid; flex: 1; min-inline-size: 0; }',
    '.ch-panel-title strong { font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.ch-panel-title small, .ch-panel-title strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-panel-title small { color: var(--color-muted-text); }',
    '.ch-panel-body { flex: 1 1 0; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; padding-block: var(--space-1) var(--space-3); }',
    '.ch-panel .ch-compose-wrap { padding-block-start: var(--space-2); }',
    '.ch-panel .ch-msg { margin-block-start: var(--space-1); }',
    '.ch-sepline { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-4); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.ch-sepline::after { content: ""; flex: 1; border-block-start: 1px solid var(--color-border); }',
    '.ch-panel-find { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-2) var(--space-4); padding: 0 var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); color: var(--color-muted-text); }',
    '.ch-panel-find:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 18%, transparent); }',
    '.ch-panel-find input:focus-visible, .ch-sv-field input:focus-visible, .ch-prefix > input:focus-visible { outline: none; }',
    ':where(.ch-app, .sc-layer) input[type="search"]::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '.ch-panel-find input { flex: 1; min-inline-size: 0; padding-block: 0.4rem; border: 0; background: none; outline: none; }',
    '.ch-person { display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; padding: var(--space-2) var(--space-4); transition: background-color 0.15s; }',
    '.ch-person:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.ch-person > span:last-child { display: grid; flex: 1; min-inline-size: 0; }',
    '.ch-person strong, .ch-person small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-person small { color: var(--color-muted-text); }',
    '.ch-panel-foot { display: flex; padding: var(--space-2) var(--space-4) var(--space-3); border-block-start: 1px solid var(--color-border); }',
    '.ch-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding: 0.4rem var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); font-weight: 700; transition: background-color 0.15s; }',
    '.ch-alt:hover { background: var(--color-surface); }',
    '.ch-pinitem { display: grid; gap: 2px; inline-size: 100%; padding: var(--space-2) var(--space-4); border-block-end: 1px solid var(--color-border); transition: background-color 0.15s; }',
    '.ch-pinitem:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.ch-pinitem > span:first-child { display: flex; flex-wrap: wrap; gap: 0 var(--space-2); align-items: baseline; }',
    '.ch-pinitem small { color: var(--color-muted-text); }',
    '.ch-pinitem p { margin: 0; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }',
    '.ch-empty { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-7) var(--space-4); text-align: center; color: var(--color-muted-text); }',
    '.ch-empty > .ch-g { inline-size: 2rem; block-size: 2rem; color: var(--color-accent-text); }',
    '.ch-empty strong { color: var(--color-on-surface); font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.ch-empty p { margin: 0; }',
    // Search and the lists of mentions and threads.
    '.ch-view-head { display: flex; align-items: center; gap: var(--space-2); min-block-size: 3.25rem; padding: var(--space-2) var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.ch-view-head h2 { flex: 1; min-inline-size: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.ch-sv-field { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; padding-block: 0; padding-inline: var(--space-3) var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-muted-text); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.ch-sv-field:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 18%, transparent); }',
    '.ch-sv-field input { flex: 1; min-inline-size: 0; padding-block: 0.45rem; border: 0; background: none; outline: none; color: var(--color-on-surface); font-size: var(--sc-body); }',
    '.ch-sv-field .ch-ib { inline-size: 1.7rem; block-size: 1.7rem; }',
    '.ch-filters { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-2) var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.ch-filter { display: inline-flex; align-items: center; gap: var(--space-1); min-inline-size: 0; max-inline-size: 100%; padding-inline: var(--space-3) var(--space-1); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); transition: border-color 0.15s, background-color 0.15s; }',
    '.ch-filter[data-on="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.ch-filter label { flex: none; color: var(--color-muted-text); font-weight: 700; }',
    '.ch-filter select { min-inline-size: 0; max-inline-size: 11rem; padding-block: 0.25rem; padding-inline: var(--space-1); border: 0; border-radius: var(--radius-full); background: none; font-size: var(--sc-small); cursor: pointer; text-overflow: ellipsis; }',
    '.ch-filter select option { color: var(--color-on-surface); background: var(--color-background); }',
    '.ch-results { flex: 1 1 0; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; padding-block-end: var(--space-3); }',
    '.ch-res-count { padding: var(--space-2) var(--space-4) var(--space-1); color: var(--color-muted-text); font-size: 0.72rem; font-weight: 700; }',
    '.ch-res { display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); gap: 2px var(--space-3); inline-size: 100%; padding: var(--space-2) var(--space-4); border-block-end: 1px solid var(--color-border); text-align: start; transition: background-color 0.15s; }',
    '.ch-res:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.ch-res > .ch-av { grid-row: span 3; }',
    '.ch-res-top { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); min-inline-size: 0; }',
    '.ch-res-top small { color: var(--color-muted-text); }',
    '.ch-res-where { display: inline-flex; align-items: center; gap: 2px; color: var(--color-muted-text); font-size: 0.75rem; font-weight: 700; }',
    '.ch-res-where > .ch-g, .ch-res-where > .ch-av { inline-size: 1em; block-size: 1em; }',
    '.ch-res p { margin: 0; overflow-wrap: anywhere; font-size: var(--sc-body); }',
    '.ch-res mark { color: inherit; border-radius: 2px; background: color-mix(in srgb, var(--color-warning) 35%, transparent); }',
    '.ch-res-file { display: inline-flex; align-items: center; gap: var(--space-1); justify-self: start; max-inline-size: 100%; padding: 0 var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: 0.75rem; }',
    '.ch-res-file > bdi { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-view-lead { margin: 0; padding: var(--space-3) var(--space-4) var(--space-1); color: var(--color-muted-text); }',
    // Dialogs, fields, toasts.
    '.ch-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: ch-fade 0.18s ease-out; }',
    '.ch-veil.ch-still { animation: none; }',
    '.ch-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.ch-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(30rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: ch-pop 0.2s ease-out; }',
    '.ch-still > .ch-modal { animation: none; }',
    '.ch-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.ch-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; }',
    '.ch-modal p { margin: 0; color: var(--color-muted-text); }',
    '.ch-modal-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: end; gap: var(--space-2); }',
    '.ch-field { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.ch-field > label, .ch-label { font-weight: 700; }',
    '.ch-field-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); }',
    '.ch-input { inline-size: 100%; min-inline-size: 0; padding: var(--space-2) var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.ch-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.ch-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.ch-input { resize: vertical; min-block-size: 3.2em; line-height: 1.5; }',
    '.ch-prefix { display: flex; align-items: center; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.ch-prefix:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.ch-prefix[data-invalid="true"] { border-color: var(--color-danger); }',
    '.ch-prefix > .ch-g { margin-inline-start: var(--space-3); color: var(--color-muted-text); }',
    '.ch-prefix > input { flex: 1; min-inline-size: 0; padding: var(--space-2) var(--space-2); border: 0; background: none; outline: none; font-size: var(--sc-body); }',
    '.ch-error { color: var(--color-danger); font-weight: 700; }',
    '.ch-switch-row { display: flex; align-items: center; gap: var(--space-3); }',
    '.ch-switch-row > span { display: grid; flex: 1; min-inline-size: 0; }',
    '.ch-switch-row small { color: var(--color-muted-text); }',
    '.ch-switch { position: relative; flex: none; inline-size: 2.6rem; block-size: 1.5rem; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 24%, var(--color-background)); transition: background-color 0.18s; }',
    '.ch-switch::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: calc(1.5rem - 6px); block-size: calc(1.5rem - 6px); border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.18s ease-out; }',
    '.ch-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.ch-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.5rem + 3px); }',
    '.ch-opts { display: grid; gap: var(--space-2); }',
    '.ch-opt-row { display: flex; align-items: center; gap: var(--space-2); }',
    '.ch-opt-row > input { flex: 1; }',
    '.ch-link-btn { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; }',
    '.ch-link-btn > .hw-icon { inline-size: 1em; block-size: 1em; }',
    '.ch-browse { display: grid; grid-template-columns: minmax(0, 1fr); max-block-size: min(20rem, max(8rem, calc(var(--sc-view) - 17rem))); overflow-y: auto; overscroll-behavior: contain; border-block: 1px solid var(--color-border); }',
    '.ch-brow { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-1); border-block-end: 1px solid var(--color-border); }',
    '.ch-brow:last-child { border-block-end: 0; }',
    '.ch-brow-main { display: grid; flex: 1; min-inline-size: 0; }',
    '.ch-brow-name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); font-weight: 700; overflow-wrap: anywhere; }',
    '.ch-brow-main small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ch-ok { display: inline-flex; align-items: center; gap: 2px; color: var(--color-success); font-size: 0.72rem; font-weight: 700; }',
    '.ch-ok > .ch-g { inline-size: 1em; block-size: 1em; }',
    // The identity's web app shell (add-ons batch 7, part A2). The top bar: breadcrumbs at its start, a search key
    // alone (minimal), the offline banner under it.
    '.ch-top > .wa-crumbs { flex: 0 1 auto; min-inline-size: 0; }',
    '.ch-top > .wa-crumbs li { min-inline-size: 0; }',
    '.ch-top > .wa-crumbs span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ch-find[data-minimal="true"] { flex: none; margin-inline: auto 0; padding: 0.35rem; }',
    '.ch-find[data-minimal="true"] > :not(.hw-icon) { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.ch-app[data-offline="true"] .ch-top { flex-wrap: wrap; }',
    '.ch-top > .wa-offline { flex: 1 0 100%; }',
    // Compact: tighter rows in the side column and between messages.
    '.ch-app[data-density="compact"] .ch-item { min-block-size: 1.75rem; padding-block: 0.1rem; }',
    '.ch-app[data-density="compact"] .ch-side-scroll { gap: var(--space-2); padding-block-start: var(--space-2); }',
    '.ch-app[data-density="compact"] .ch-head { min-block-size: 2.75rem; padding-block: var(--space-1); }',
    '.ch-app[data-density="compact"] .ch-msg { margin-block-start: var(--space-1); padding-block: 2px; }',
    '.ch-app[data-density="compact"] .ch-msg[data-cont="true"] { padding-block: 0; }',
    // The rail (a wide window): the side column shows the marks, the glyphs and the faces; the names are in a tip.
    '@container (min-width: 44.0625rem) {',
    '  .ch-app[data-sidebar="rail"] { grid-template-columns: 4.25rem minmax(0, 1fr); }',
    '  .ch-app[data-sidebar="rail"][data-panel="true"] { grid-template-columns: 4.25rem minmax(0, 1fr) minmax(15rem, 19rem); }',
    '  .ch-app[data-sidebar="rail"] .ch-ws { justify-content: center; padding-inline: 0; }',
    '  .ch-app[data-sidebar="rail"] .ch-ws > :not(.ch-mark), .ch-app[data-sidebar="rail"] .ch-sec-head, .ch-app[data-sidebar="rail"] [data-k="more-channels"], .ch-app[data-sidebar="rail"] .ch-mini-menu { display: none; }',
    '  .ch-app[data-sidebar="rail"] .ch-side-scroll { padding-inline: var(--space-2); }',
    '  .ch-app[data-sidebar="rail"] .ch-group + .ch-group { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); }',
    '  .ch-app[data-sidebar="rail"] .ch-item { position: relative; justify-content: center; padding-inline: 0; }',
    '  .ch-app[data-sidebar="rail"] .ch-item > :not(.ch-g):not(.ch-av):not(.ch-badge) { display: none; }',
    '  .ch-app[data-sidebar="rail"] .ch-item > .ch-badge { position: absolute; inset-block-start: 0; inset-inline-end: 0; min-inline-size: 1.2em; padding-inline: 0.25em; font-size: 0.62rem; }',
    '}',
    // Narrower windows.
    '@container (max-width: 52rem) {',
    '  .ch-app[data-panel="true"] { grid-template-columns: 15rem minmax(0, 1fr); }',
    '  .ch-panel { position: absolute; grid-row: 2; grid-column: 1 / -1; inset-block: 0; inset-inline-end: 0; inline-size: min(22rem, 100%); box-shadow: var(--shadow-lg); }',
    '  .ch-hint { display: none; }',
    '}',
    '@container (max-width: 44rem) {',
    '  .ch-app, .ch-app[data-panel="true"] { grid-template-columns: minmax(0, 1fr); }',
    '  .ch-app[data-screen="list"] > .ch-main { display: none; }',
    '  .ch-app[data-screen="chat"] > .ch-side, .ch-app[data-screen="chat"] > .ch-top { display: none; }',
    '  .ch-app[data-screen="chat"] > .ch-main { grid-row: 1 / -1; }',
    '  .ch-main[data-enter="true"] { animation: ch-from-end 0.26s ease-out; }',
    '  .scene[dir="rtl"] .ch-main[data-enter="true"] { animation-name: ch-from-start; }',
    '  .ch-side[data-enter="true"] { animation: ch-from-start 0.26s ease-out; }',
    '  .scene[dir="rtl"] .ch-side[data-enter="true"] { animation-name: ch-from-end; }',
    '  .ch-side { border-inline-end: 0; }',
    '  .ch-panel { grid-row: 1 / -1; inline-size: 100%; border-inline-start: 0; }',
    '  .ch-back { display: inline-grid; }',
    '  .ch-head { padding-inline: var(--space-2); gap: var(--space-1); }',
    '  .ch-kbd { display: none; }',
    '  .ch-top > .wa-crumbs { display: none; }',
    '  .ch-count .ch-faces { display: none; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .ch-msg { padding-inline: var(--space-3); column-gap: var(--space-2); grid-template-columns: 2rem minmax(0, 1fr); }',
    '  .ch-msg[data-mention="true"] { padding-inline-start: calc(var(--space-3) - 3px); }',
    '  .ch-av:not([data-size]) { inline-size: 2rem; block-size: 2rem; }',
    '  .ch-acts { inset-inline-end: var(--space-2); }',
    '  .ch-compose-wrap { padding: 0 var(--space-2) var(--space-2); }',
    '  .ch-ac { inset-inline: var(--space-2); }',
    '  .ch-huddle { margin-inline: var(--space-2); }',
    '  .ch-typing { padding-inline: var(--space-3); }',
    '  .ch-intro { padding-inline: var(--space-3); }',
    '  .ch-res { padding-inline: var(--space-3); grid-template-columns: 2rem minmax(0, 1fr); }',
    '  .ch-filters { padding-inline: var(--space-3); }',
    '  .ch-modal { padding: var(--space-4); }',
    '  .ch-head-acts { gap: 0; }',
    '}'
  ].join('\n');

  function start() {
    var msgs = SEED.map(function (s) {
      var x = s[6] || {};
      return {
        id: s[0],
        c: s[1],
        w: s[2],
        d: s[3],
        t: s[4],
        k: s[5],
        x: null,
        e: !!x.e,
        pin: !!x.pin,
        u: !!x.u,
        mu: !!x.mu,
        f: x.f == null ? null : x.f,
        l: x.l == null ? null : x.l,
        code: x.code == null ? null : x.code,
        poll:
          x.poll == null
            ? null
            : {
                k: x.poll,
                q: null,
                o: null,
                v: x.votes.map(function (v) {
                  return v.slice();
                })
              },
        r: (x.r || []).map(function (r) {
          return { r: r[0], w: r[1].slice() };
        }),
        th: (x.th || []).map(function (t, j) {
          return { id: 500 + s[0] * 5 + j, k: t[0], x: null, w: t[1], d: t[2], t: t[3] };
        }),
        sys: null,
        eph: false,
        live: false,
        rp: null,
        bt: null,
        arg: null
      };
    });
    return {
      ws: 0,
      status: 'online',
      pop: null,
      popUp: false,
      addMenu: false,
      fold: { ch: false, dm: false, app: false },
      cur: 'launch',
      view: 'conv',
      screen: 'list',
      joined: CHANNELS.filter(function (c) {
        return c.joined;
      }).map(function (c) {
        return c.id;
      }),
      made: [],
      madeN: 0,
      msgs: msgs,
      notif: {},
      drafts: {},
      ac: null,
      caretAt: null,
      upload: null,
      upN: 0,
      editing: null,
      panel: null,
      tdraft: '',
      memQ: '',
      dialog: null,
      target: null,
      bq: '',
      cdraft: { name: '', desc: '', priv: false },
      cerr: null,
      pdraft: { q: '', o: ['', ''] },
      perr: {},
      sq: '',
      sfrom: -1,
      sin: '',
      shas: 0,
      back: null,
      newLine: null,
      jump: 'end',
      tjump: null,
      flash: null,
      typing: null,
      pending: false,
      huddle: null,
      huddleN: 0,
      tick: 0,
      nextId: 1000,
      replyN: 0,
      focus: null,
      opener: null
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  function glyph(name) {
    var span = document.createElement('span');
    span.className = 'ch-g';
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    var filled = FILLED[name];
    (filled || GLYPHS[name] || FILLED.dots).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (filled || !GLYPHS[name]) p.setAttribute('fill', 'currentColor');
      else {
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', name === 'bold' ? '2.4' : '1.8');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
      }
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }

  // Letters as they are compared: no marks, one form of alef, ya and ta marbuta, small letters. The map gives each
  // kept letter its place in the original text (to mark what matched).
  function normMap(s) {
    var out = '';
    var map = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (/[ً-ْـ]/.test(c)) continue;
      c = c.toLowerCase();
      if (c === 'أ' || c === 'إ' || c === 'آ') c = 'ا';
      else if (c === 'ى') c = 'ي';
      else if (c === 'ة') c = 'ه';
      out += c;
      map.push(i);
    }
    return { s: out, map: map };
  }
  function norm(s) {
    return normMap(String(s)).s;
  }

  // The huddle's clock moves on by itself while its node is on screen (no redraw every second).
  function tick(node, at, fmt) {
    var wait = 1000 - ((Date.now() - at) % 1000) + 20;
    setTimeout(function () {
      if (!node.isConnected) return;
      node.textContent = fmt(Math.floor((Date.now() - at) / 1000));
      tick(node, at, fmt);
    }, wait);
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var U = T.ui;
    var S = ctx.state;
    var el = ctx.el;
    var AR = ctx.lang === 'ar';
    // The identity's web app shell (add-ons batch 7, part A2): the example keeps its own frame (a top bar across the
    // app, the conversation list, list and conversation screens on a phone) and takes from the shell the command
    // palette, the shortcuts dialog, the messages, offline, the side column's rail and the density.
    var shell = ctx.shell;
    var SP = shell.parts;
    var keyed = {};
    var shown = {};
    var rules;
    try {
      rules = new Intl.PluralRules(AR ? 'ar' : 'en');
    } catch (e) {
      rules = {
        select: function (n) {
          return n === 1 ? 'one' : 'other';
        }
      };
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
    function ib(k, g, label, on, attrs, cls) {
      var n = b(cls || 'ch-ib', k, null, on, attrs);
      n.setAttribute('aria-label', label);
      n.setAttribute('title', label);
      n.appendChild(typeof g === 'string' ? glyph(g) : g);
      return n;
    }
    function primary(label, k, on) {
      var n = ctx.button(label);
      if (n.tagName === 'BUTTON') n.type = 'button';
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      return n;
    }
    function mi(k, g, label, on, attrs, sub) {
      var it = b('ch-menu-item', k, null, on, Object.assign({ role: 'menuitem' }, attrs || {}));
      if (g) it.appendChild(typeof g === 'string' ? glyph(g) : g);
      var tx = el('span');
      tx.appendChild(el('span', null, label));
      if (sub) tx.appendChild(el('small', null, sub));
      it.appendChild(tx);
      return it;
    }
    function still(node, key) {
      if (SHOWN[key]) node.classList.add('ch-still');
      shown[key] = true;
      return node;
    }
    function plural(forms, n) {
      var r = rules.select(n);
      return fill(forms[r] || forms.other, { n: ctx.num(n) });
    }
    function clock(min) {
      var h = Math.floor(min / 60) % 24;
      var m = min % 60;
      return (
        ctx.num(h % 12 || 12) + ':' + ctx.num(m, { minimumIntegerDigits: 2 }) + ' ' + (h < 12 ? T.days.am : T.days.pm)
      );
    }
    function dayName(d) {
      if (d === 2) return T.days.today;
      if (d === 1) return T.days.yesterday;
      return fill(T.days.format, { d: T.days.weekday, n: ctx.num(29), m: T.days.month });
    }
    function when(d, t) {
      return fill(T.days.at, { day: dayName(d), time: clock(t) });
    }
    function duration(secs) {
      return ctx.num(Math.floor(secs / 60)) + ':' + ctx.num(secs % 60, { minimumIntegerDigits: 2 });
    }
    function full(i) {
      return T.people[i][0];
    }
    function short(i) {
      return T.people[i][1];
    }
    function presenceOf(i) {
      return i === ME ? S.status : PRESENCE[i];
    }
    function avatar(i, size, pres) {
      var a = el('span', 'ch-av');
      a.setAttribute('data-tone', TONES[i]);
      a.setAttribute('aria-hidden', 'true');
      if (size) a.setAttribute('data-size', size);
      if (i === BOT) a.appendChild(glyph('bot'));
      else if (i === DEPLOY) a.appendChild(glyph('rocket'));
      else a.appendChild(document.createTextNode(T.people[i][2]));
      if (pres && i !== BOT && i !== DEPLOY) {
        var p = el('span', 'ch-pres');
        p.setAttribute('data-p', presenceOf(i));
        a.appendChild(p);
      }
      return a;
    }
    function faces(list, size) {
      var f = el('span', 'ch-faces');
      f.setAttribute('aria-hidden', 'true');
      list.slice(0, 3).forEach(function (p) {
        f.appendChild(avatar(p, size || 's'));
      });
      return f;
    }
    function names(list) {
      return list
        .map(function (p) {
          return p === ME ? U.you : short(p);
        })
        .join(U.sep);
    }

    /* ---------- text: Latin words isolated in Arabic lines, digits in the identity's own ---------- */

    function digits(s, sample) {
      if (!sample || !AR) return s;
      return s.replace(/\d+/g, function (d) {
        return ctx.num(Number(d), { minimumIntegerDigits: d.length, useGrouping: false });
      });
    }
    function plain(parent, s, sample) {
      if (!s) return;
      if (!AR) {
        parent.appendChild(document.createTextNode(s));
        return;
      }
      var re = /\/?[A-Za-z][A-Za-z0-9._\-/+&?=#]*(?: +[A-Za-z0-9+][A-Za-z0-9._\-/+&?=#]*)*/g;
      var last = 0;
      var m;
      while ((m = re.exec(s))) {
        if (m.index > last) parent.appendChild(document.createTextNode(digits(s.slice(last, m.index), sample)));
        parent.appendChild(el('bdi', null, m[0]));
        last = re.lastIndex;
      }
      if (last < s.length) parent.appendChild(document.createTextNode(digits(s.slice(last), sample)));
    }
    function inline(parent, s, sample) {
      var re = /`([^`\n]+)`|\*([^*\n]+)\*|_([^_\n]+)_|@\{(\d+)\}|((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s،,]*)?)/gi;
      var last = 0;
      var m;
      while ((m = re.exec(s))) {
        plain(parent, s.slice(last, m.index), sample);
        if (m[1] != null) {
          var c = el('code', null, m[1]);
          if (AR) {
            var bd = el('bdi');
            bd.appendChild(c);
            parent.appendChild(bd);
          } else parent.appendChild(c);
        } else if (m[2] != null) {
          var st = el('strong');
          plain(st, m[2], sample);
          parent.appendChild(st);
        } else if (m[3] != null) {
          var em = el('em');
          plain(em, m[3], sample);
          parent.appendChild(em);
        } else if (m[4] != null) {
          var p = Number(m[4]);
          if (T.people[p]) {
            var mn = el('span', 'ch-mention', '@' + short(p));
            if (p === ME) mn.setAttribute('data-me', 'true');
            parent.appendChild(mn);
          } else plain(parent, m[0], sample);
        } else {
          var u = el('span', 'ch-url');
          u.appendChild(el('bdi', null, m[5]));
          parent.appendChild(u);
        }
        last = re.lastIndex;
      }
      plain(parent, s.slice(last), sample);
    }
    function rich(parent, s, sample) {
      var para = null;
      var list = null;
      String(s)
        .split('\n')
        .forEach(function (line) {
          var li = /^\s*[-•]\s+(.*)$/.exec(line);
          if (li) {
            para = null;
            if (!list) {
              list = el('ul');
              parent.appendChild(list);
            }
            var item = el('li');
            inline(item, li[1], sample);
            list.appendChild(item);
          } else {
            list = null;
            if (!para) {
              para = el('p');
              parent.appendChild(para);
            } else para.appendChild(document.createTextNode('\n'));
            inline(para, line, sample);
          }
        });
    }
    function flat(s) {
      return String(s)
        .replace(/@\{(\d+)\}/g, function (all, n) {
          return T.people[n] ? '@' + short(Number(n)) : all;
        })
        .replace(/[*_`]/g, '')
        .replace(/^\s*[-•]\s+/gm, '• ');
    }
    function esc(s) {
      return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    // What the user typed, with the people it names kept as tokens (they read in either language).
    function tokens(v) {
      var out = v;
      T.people.forEach(function (p, i) {
        out = out.replace(new RegExp('@' + esc(p[1]) + '(?=$|[\\s.,،:;!?؟)\\]])', 'g'), '@{' + i + '}');
      });
      return out;
    }
    function forEdit(s) {
      return String(s).replace(/@\{(\d+)\}/g, function (all, n) {
        return T.people[n] ? '@' + short(Number(n)) : all;
      });
    }
    function marked(parent, text, q, sample) {
      if (!q) {
        plain(parent, text, sample);
        return;
      }
      var nm = normMap(text);
      var at = 0;
      var from = 0;
      var idx;
      while ((idx = nm.s.indexOf(q, from)) !== -1) {
        var a = nm.map[idx];
        var z = nm.map[idx + q.length - 1] + 1;
        plain(parent, text.slice(at, a), sample);
        var mk = el('mark');
        plain(mk, text.slice(a, z), sample);
        parent.appendChild(mk);
        at = z;
        from = idx + q.length;
      }
      plain(parent, text.slice(at), sample);
    }

    /* ---------- the data as it stands ---------- */

    function isDm(id) {
      return /^dm\d$/.test(id);
    }
    function dmWho(id) {
      return Number(id.slice(2));
    }
    function joined(id) {
      return S.joined.indexOf(id) !== -1;
    }
    function chan(id) {
      for (var i = 0; i < CHANNELS.length; i++)
        if (CHANNELS[i].id === id) {
          var c = CHANNELS[i];
          return { id: id, priv: c.priv, name: T.channels[id][0], topic: T.channels[id][1], sample: true, base: c };
        }
      for (var j = 0; j < S.made.length; j++)
        if (S.made[j].id === id) {
          var m = S.made[j];
          return { id: id, priv: m.priv, name: m.name, topic: m.desc, sample: false, base: null };
        }
      return { id: id, priv: false, name: id, topic: '', sample: false, base: null };
    }
    function allChannels() {
      return CHANNELS.map(function (c) {
        return c.id;
      }).concat(
        S.made.map(function (m) {
          return m.id;
        })
      );
    }
    function membersOf(id) {
      if (isDm(id)) return [ME, dmWho(id)];
      var c = chan(id);
      var list = c.base
        ? c.base.who.filter(function (p) {
            return p !== ME;
          })
        : [];
      return joined(id) ? [ME].concat(list) : list;
    }
    function title(id) {
      return isDm(id) ? full(dmWho(id)) : '#' + chan(id).name;
    }
    function visible(id) {
      return isDm(id) || joined(id);
    }
    function msgsIn(id) {
      return S.msgs.filter(function (m) {
        return m.c === id;
      });
    }
    function msg(id) {
      for (var i = 0; i < S.msgs.length; i++) if (S.msgs[i].id === id) return S.msgs[i];
      return null;
    }
    function textOf(m) {
      if (m.x != null) return m.x;
      if (m.k != null) return T.msgs[m.k];
      if (m.rp != null) return T.replies[m.rp];
      if (m.bt) return fill(T.bot[m.bt], { text: m.arg || '', time: clock(540) });
      return '';
    }
    function sampleOf(m) {
      return m.x == null && m.arg == null;
    }
    function mentionsMe(m) {
      return textOf(m).indexOf('@{' + ME + '}') !== -1;
    }
    function notifOf(id) {
      return S.notif[id] || 'all';
    }
    function unreadCount(id) {
      var nf = notifOf(id);
      if (nf === 'none') return 0;
      var list = S.msgs.filter(function (m) {
        return m.c === id && m.u;
      });
      if (nf === 'mentions' && !isDm(id)) list = list.filter(mentionsMe);
      return list.length;
    }
    function hasUnread(id) {
      return (
        notifOf(id) !== 'none' &&
        S.msgs.some(function (m) {
          return m.c === id && m.u;
        })
      );
    }
    function pollQ(m) {
      return m.poll.k != null ? T.polls[m.poll.k][0] : m.poll.q;
    }
    function pollOpts(m) {
      return m.poll.k != null ? T.polls[m.poll.k][1] : m.poll.o;
    }
    function searchText(m) {
      var parts = [flat(textOf(m))];
      if (m.f != null) parts.push(FILES[m.f].n);
      if (m.l != null) parts.push(T.links[m.l][0], T.links[m.l][1]);
      if (m.poll) parts.push(pollQ(m), pollOpts(m).join(' '));
      return parts.join(' ');
    }
    function hasLink(m) {
      return m.l != null || /(?:[a-z0-9-]+\.)+[a-z]{2,}\//i.test(textOf(m));
    }
    function draftOf() {
      return S.drafts[S.cur] || '';
    }
    function setDraft(s, v) {
      s.drafts = Object.assign({}, s.drafts);
      s.drafts[s.cur] = v;
    }
    function uploading() {
      return !!(S.upload && S.upload.c === S.cur && S.upload.p < 100);
    }
    function uploadReady() {
      return !!(S.upload && S.upload.c === S.cur && S.upload.p >= 100);
    }
    function canSend(v) {
      return !uploading() && (!!String(v).trim() || uploadReady());
    }
    function copy(o) {
      return JSON.parse(JSON.stringify(o));
    }
    function newMsg(f) {
      return Object.assign(
        {
          id: 0,
          c: S.cur,
          w: ME,
          d: 2,
          t: NOW,
          k: null,
          x: null,
          e: false,
          pin: false,
          u: false,
          mu: false,
          f: null,
          l: null,
          code: null,
          poll: null,
          r: [],
          th: [],
          sys: null,
          eph: false,
          live: true,
          rp: null,
          bt: null,
          arg: null
        },
        f
      );
    }
    function narrow() {
      return app.getBoundingClientRect().width < 44 * 16;
    }
    function nearEnd() {
      var p = VIEW.pane;
      return !p || !p.isConnected || p.scrollHeight - p.scrollTop - p.clientHeight < 140;
    }

    /* ---------- what the user does ---------- */

    function toast(key, v) {
      v = v || {};
      shell.toast(
        fill(T.toasts[key], {
          name: v.c ? title(v.c) : '',
          ws: v.ws != null ? T.ws[v.ws] : T.ws[S.ws],
          s: v.s ? U.status[v.s] : '',
          v: v.nv != null ? U.notifOpts[v.nv][0] : '',
          cmd: v.cmd || '',
          file: v.f != null ? FILES[v.f].n : '',
          t: v.t != null ? duration(v.t) : ''
        })
      );
    }
    function update(id, fn) {
      ctx.set(function (s) {
        s.msgs = s.msgs.map(function (m) {
          if (m.id !== id) return m;
          var c = copy(m);
          fn(c);
          return c;
        });
      });
    }
    function openConv(id, o) {
      o = o || {};
      ctx.set(function (s) {
        var first = null;
        s.msgs = s.msgs.map(function (m) {
          if (m.c !== id || !(m.u || m.mu)) return m;
          if (m.u && first == null) first = m.id;
          var c = copy(m);
          c.u = false;
          c.mu = false;
          return c;
        });
        s.cur = id;
        s.view = 'conv';
        s.screen = 'chat';
        s.newLine = first != null ? { c: id, id: first } : null;
        s.panel = o.panel || null;
        s.editing = null;
        s.ac = null;
        s.pop = null;
        s.addMenu = false;
        s.back = null;
        s.jump = o.jump != null ? o.jump : 'end';
        s.tjump = o.panel ? 'end' : null;
        s.flash = o.flash || null;
        s.focus = o.focus === undefined ? 'composer' : o.focus;
        if (o.opener) s.opener = o.opener;
      });
      if (o.flash) {
        var f = o.flash;
        ctx.later(2400, function (s) {
          if (s.flash === f) s.flash = null;
        });
      }
    }
    function jumpTo(m, opener) {
      if (m.c !== S.cur || S.view !== 'conv') openConv(m.c, { jump: m.id, flash: m.id, focus: null });
      else {
        ctx.set({ jump: m.id, flash: m.id, panel: narrow() ? null : S.panel, focus: narrow() ? 'composer' : opener });
        ctx.later(2400, function (s) {
          if (s.flash === m.id) s.flash = null;
        });
      }
    }
    function openThread(id, opener) {
      var m = msg(id);
      if (!m) return;
      if (m.c !== S.cur || S.view !== 'conv')
        openConv(m.c, { panel: { k: 'thread', id: id }, focus: 'thread-input', opener: opener || 'composer' });
      else
        ctx.set({
          panel: { k: 'thread', id: id },
          pop: null,
          tjump: 'end',
          focus: 'thread-input',
          opener: opener || 'composer'
        });
    }
    function togglePanel(k, opener) {
      if (S.panel && S.panel.k === k) ctx.set({ panel: null, focus: opener });
      else ctx.set({ panel: { k: k }, pop: null, memQ: '', opener: opener, focus: 'panel-close' });
    }
    function openPop(name, btn, first) {
      if (S.pop === name) {
        ctx.set({ pop: null });
        return;
      }
      var up = false;
      var pane = btn && btn.closest ? btn.closest('[data-scroll]') : null;
      if (pane) {
        var r = btn.getBoundingClientRect();
        var p = pane.getBoundingClientRect();
        up = r.top - p.top > p.height * 0.55;
      }
      ctx.set({ pop: name, popUp: up, addMenu: false, ac: null, focus: first || null });
    }
    function popKey(p) {
      if (!p) return null;
      var keys = { ws: 'ws', me: 'me', notif: 'h-notif', attach: 'attach' };
      if (keys[p]) return keys[p];
      if (/^rpick-/.test(p)) return p.replace('rpick-', 'rxadd-');
      return p;
    }
    function react(id, r) {
      update(id, function (m) {
        var e = null;
        m.r.forEach(function (x) {
          if (x.r === r) e = x;
        });
        if (!e) m.r.push({ r: r, w: [ME] });
        else if (e.w.indexOf(ME) !== -1) {
          e.w = e.w.filter(function (p) {
            return p !== ME;
          });
          if (!e.w.length)
            m.r = m.r.filter(function (x) {
              return x !== e;
            });
        } else e.w.push(ME);
      });
      ctx.set({ pop: null, focus: 'rx-' + id + '-' + r });
    }
    function vote(id, i) {
      update(id, function (m) {
        var had = m.poll.v[i].indexOf(ME) !== -1;
        m.poll.v = m.poll.v.map(function (a) {
          return a.filter(function (p) {
            return p !== ME;
          });
        });
        if (!had) m.poll.v[i].push(ME);
      });
    }
    function startEdit(id) {
      var m = msg(id);
      if (!m) return;
      ctx.set({ editing: { id: id, text: forEdit(textOf(m)) }, pop: null, ac: null, focus: 'edit-input' });
    }
    function saveEdit() {
      var e = S.editing;
      if (!e) return;
      var v = (keyed['edit-input'] ? keyed['edit-input'].value : e.text).trim();
      var m = msg(e.id);
      if (!v) {
        ctx.set({ editing: null, dialog: 'delete', target: e.id, focus: 'dlg-cancel', opener: 'composer' });
        return;
      }
      if (!m || v === forEdit(textOf(m)).trim()) {
        ctx.set({ editing: null, focus: 'composer' });
        return;
      }
      update(e.id, function (c) {
        c.x = tokens(v);
        c.k = null;
        c.rp = null;
        c.bt = null;
        c.arg = null;
        c.e = true;
      });
      ctx.set({ editing: null, focus: 'composer' });
    }
    function editLast() {
      var mine = msgsIn(S.cur).filter(function (m) {
        return m.w === ME && !m.sys && !m.poll && !m.eph;
      });
      if (mine.length) startEdit(mine[mine.length - 1].id);
    }
    function askDelete(id, opener) {
      ctx.set({ dialog: 'delete', target: id, pop: null, focus: 'dlg-cancel', opener: opener });
    }
    function doDelete() {
      var id = S.target;
      ctx.set(function (s) {
        s.msgs = s.msgs.filter(function (m) {
          return m.id !== id;
        });
        s.dialog = null;
        s.target = null;
        s.editing = null;
        if (s.panel && s.panel.k === 'thread' && s.panel.id === id) s.panel = null;
        s.focus = 'composer';
      });
      toast('deleted');
    }
    function pinMsg(id) {
      var on = !msg(id).pin;
      update(id, function (m) {
        m.pin = on;
      });
      ctx.set({ pop: null, focus: 'more-' + id });
      toast(on ? 'pinned' : 'unpinned');
    }
    function post(c, f) {
      var id = S.nextId;
      var m = newMsg(Object.assign({ id: id, c: c, t: NOW + S.tick }, f));
      // Offline, the message waits and is sent once the app is back online.
      var off = shell.isOffline();
      if (off) m.wait = true;
      ctx.set(function (s) {
        s.msgs = s.msgs.concat([m]);
        s.nextId = id + 1;
        s.tick += 1;
        setDraft(s, '');
        s.upload = null;
        s.ac = null;
        s.jump = 'end';
        s.newLine = null;
        s.focus = 'composer';
      });
      if (off) shell.changed();
      else answer(c, m.x || '');
      return id;
    }
    // After the user writes, someone in the conversation types and answers (the assistant when it is asked).
    function answer(c, text) {
      if (!ctx.live || S.pending) return;
      var who = null;
      if (c === 'dm6' || text.indexOf('@{' + BOT + '}') !== -1) who = BOT;
      else if (isDm(c)) {
        var d = dmWho(c);
        who = d === DEPLOY || PRESENCE[d] === 'offline' ? null : d;
      } else {
        var others = membersOf(c).filter(function (p) {
          return p !== ME && PRESENCE[p] !== 'offline';
        });
        if (others.length) who = others[S.replyN % others.length];
      }
      if (who == null) return;
      var bt = who === BOT ? (c === 'dm6' ? 'hello' : 'mention') : null;
      var rp = who === BOT ? null : S.replyN % T.replies.length;
      ctx.keep({ replyN: S.replyN + 1, pending: true });
      ctx.later(900, function (s) {
        s.typing = { c: c, w: who };
      });
      ctx.later(2900, function (s) {
        s.typing = null;
        s.pending = false;
        var here = s.cur === c && s.view === 'conv';
        var m = newMsg({ id: s.nextId, c: c, w: who, t: NOW + s.tick, rp: rp, bt: bt, u: !here });
        s.nextId += 1;
        s.tick += 1;
        s.msgs = s.msgs.concat([m]);
        if (here && nearEnd()) s.jump = 'end';
      });
    }
    function command(v) {
      var m = /^\/([a-z]+)\s*([\s\S]*)$/i.exec(v);
      var name = m ? '/' + m[1].toLowerCase() : v.split(/\s/)[0];
      var arg = m ? m[2].trim() : '';
      if (name === '/poll') {
        ctx.set(function (s) {
          setDraft(s, '');
          s.ac = null;
          s.dialog = 'poll';
          s.pdraft = { q: arg, o: ['', ''] };
          s.perr = {};
          s.focus = arg ? 'po-0' : 'pq';
          s.opener = 'composer';
        });
        return;
      }
      if (name === '/remind') {
        var c = S.cur;
        var a = tokens(arg);
        ctx.set(function (s) {
          setDraft(s, '');
          s.ac = null;
          s.focus = 'composer';
        });
        ctx.later(700, function (s) {
          var mm = newMsg({
            id: s.nextId,
            c: c,
            w: BOT,
            t: NOW + s.tick,
            bt: a ? 'remind' : 'remindEmpty',
            arg: a || null,
            eph: true
          });
          s.nextId += 1;
          s.tick += 1;
          s.msgs = s.msgs.concat([mm]);
          if (s.cur === c) s.jump = 'end';
        });
        return;
      }
      if (name === '/huddle') {
        ctx.set(function (s) {
          setDraft(s, '');
          s.ac = null;
        });
        startHuddle('composer');
        return;
      }
      if (name === '/mute') {
        ctx.set(function (s) {
          setDraft(s, '');
          s.ac = null;
          s.notif = Object.assign({}, s.notif);
          s.notif[s.cur] = 'none';
          s.focus = 'composer';
        });
        toast('muted', { c: S.cur });
        return;
      }
      toast('unknown', { cmd: name });
    }
    function send() {
      var raw = keyed.composer ? keyed.composer.value : draftOf();
      var v = raw.trim();
      if (uploading()) return;
      var file = uploadReady() ? S.upload.f : null;
      if (!v && file == null) return;
      if (v.charAt(0) === '/') {
        command(v);
        return;
      }
      post(S.cur, { x: tokens(v), f: file });
    }
    function startHuddle(focus) {
      if (S.huddle) return;
      var n = S.huddleN + 1;
      ctx.set({
        huddle: { c: S.cur, at: Date.now(), who: [ME], muted: false, n: n },
        huddleN: n,
        pop: null,
        focus: focus || 'h-huddle'
      });
      ctx.later(2600, function (s) {
        if (s.huddle && s.huddle.n === n && s.huddle.who.length === 1)
          s.huddle = Object.assign({}, s.huddle, { who: [ME, 1] });
      });
    }
    function endHuddle() {
      var secs = Math.max(0, Math.round((Date.now() - S.huddle.at) / 1000));
      ctx.set({ huddle: null, focus: S.view === 'conv' ? 'h-huddle' : null });
      toast('huddleEnd', { t: secs });
    }
    function detect(v, caret) {
      var before = v.slice(0, caret);
      var at = /(^|\s)@([^\s@]*)$/.exec(before);
      if (at) return { kind: 'at', q: at[2], from: caret - at[2].length - 1 };
      var cmd = /^\/([a-z]*)$/i.exec(before);
      if (cmd) return { kind: 'cmd', q: cmd[1].toLowerCase(), from: 0 };
      return null;
    }
    function acOptions(ac) {
      if (!ac) return [];
      if (ac.kind === 'at') {
        var q = norm(ac.q);
        var here = membersOf(S.cur);
        var order = here.concat(
          [1, 2, 3, 4, 5, 0, BOT].filter(function (p) {
            return here.indexOf(p) === -1;
          })
        );
        return order.filter(function (i) {
          return !q || norm(full(i)).indexOf(q) !== -1 || norm(short(i)).indexOf(q) === 0;
        });
      }
      return COMMANDS.map(function (c, i) {
        return i;
      }).filter(function (i) {
        return COMMANDS[i].indexOf('/' + ac.q) === 0;
      });
    }
    function pick(o) {
      var ta = keyed.composer;
      var ac = S.ac;
      if (!ac) return;
      var v = ta ? ta.value : draftOf();
      var caret = ta ? ta.selectionStart : v.length;
      var ins = ac.kind === 'at' ? '@' + short(o) + ' ' : COMMANDS[o] + ' ';
      var nv = v.slice(0, ac.from) + ins + v.slice(Math.max(caret, ac.from));
      var at = ac.from + ins.length;
      ctx.set(function (s) {
        setDraft(s, nv);
        s.ac = null;
        s.caretAt = at;
        s.focus = 'composer';
      });
    }
    function syncCompose() {
      var ta = keyed.composer;
      if (!ta) return;
      ta.rows = Math.min(6, Math.max(1, ta.value.split('\n').length));
      if (keyed.send) keyed.send.disabled = !canSend(ta.value);
    }
    function format(kind) {
      var ta = keyed.composer;
      if (!ta) return;
      var a = ta.selectionStart;
      var z = ta.selectionEnd;
      var v = ta.value;
      var nv;
      var s0;
      var s1;
      if (kind === 'list') {
        var ls = v.lastIndexOf('\n', a - 1) + 1;
        var block = v
          .slice(ls, z)
          .split('\n')
          .map(function (l) {
            return /^\s*[-•]\s/.test(l) ? l : '- ' + l;
          })
          .join('\n');
        nv = v.slice(0, ls) + block + v.slice(z);
        s0 = s1 = ls + block.length;
      } else {
        var mk = kind === 'b' ? '*' : kind === 'i' ? '_' : '`';
        nv = v.slice(0, a) + mk + v.slice(a, z) + mk + v.slice(z);
        s0 = a + 1;
        s1 = z + 1;
      }
      ta.value = nv;
      ta.focus();
      ta.setSelectionRange(s0, s1);
      ctx.keep(function (s) {
        setDraft(s, nv);
      });
      syncCompose();
    }
    function insertAt() {
      var ta = keyed.composer;
      if (!ta) return;
      var v = ta.value;
      var a = ta.selectionStart;
      var pre = a > 0 && !/\s/.test(v.charAt(a - 1)) ? ' @' : '@';
      var nv = v.slice(0, a) + pre + v.slice(ta.selectionEnd);
      var at = a + pre.length;
      ctx.set(function (s) {
        setDraft(s, nv);
        s.ac = { kind: 'at', q: '', from: at - 1, sel: 0 };
        s.caretAt = at;
        s.focus = 'composer';
      });
    }
    function insertSlash() {
      var nv = '/' + draftOf().replace(/^\/\S*\s?/, '');
      ctx.set(function (s) {
        setDraft(s, nv);
        s.ac = { kind: 'cmd', q: '', from: 0, sel: 0 };
        s.caretAt = 1;
        s.focus = 'composer';
      });
    }
    function upload(i) {
      var n = S.upN + 1;
      ctx.set({ pop: null, upload: { c: S.cur, f: UPLOADS[i], p: 0, n: n }, upN: n, focus: 'composer' });
      grow(n);
    }
    function grow(n) {
      ctx.later(230, function (s) {
        if (!s.upload || s.upload.n !== n) return;
        var p = Math.min(100, s.upload.p + 14 + ((s.upload.p / 7) % 3) * 4);
        s.upload = Object.assign({}, s.upload, { p: Math.round(p) });
        if (p < 100) grow(n);
      });
    }
    function join(id) {
      if (joined(id)) return;
      ctx.set(function (s) {
        s.joined = s.joined.concat([id]);
        s.msgs = s.msgs.concat([newMsg({ id: s.nextId, c: id, t: NOW + s.tick, sys: 'joined' })]);
        s.nextId += 1;
        s.tick += 1;
        s.focus = 'bopen-' + id;
      });
      toast('joined', { c: id });
    }
    function taken(name) {
      var n = name.toLowerCase();
      return allChannels().some(function (id) {
        return chan(id).name.toLowerCase() === n;
      });
    }
    function validName(v) {
      var n = String(v).trim();
      if (!n) return 'empty';
      if (/\s/.test(n)) return 'space';
      if (n.length > LIMIT) return 'long';
      if (!/^[ء-ي٠-٩a-z0-9_-]+$/i.test(n)) return 'chars';
      if (taken(n)) return 'taken';
      return null;
    }
    function create() {
      var d = S.cdraft;
      var err = validName(d.name);
      if (err) {
        ctx.set({ cerr: err, focus: 'cname' });
        return;
      }
      var n = S.madeN + 1;
      var id = 'new' + n;
      var name = d.name.trim().toLowerCase();
      ctx.set(function (s) {
        s.made = s.made.concat([{ id: id, name: name, desc: d.desc.trim(), priv: !!d.priv }]);
        s.madeN = n;
        s.joined = s.joined.concat([id]);
        s.msgs = s.msgs.concat([newMsg({ id: s.nextId, c: id, t: NOW + s.tick, sys: 'created' })]);
        s.nextId += 1;
        s.tick += 1;
        s.dialog = null;
        s.cerr = null;
        s.cdraft = { name: '', desc: '', priv: false };
      });
      openConv(id);
      toast('created', { c: id });
    }
    function openCreate(opener) {
      ctx.set({
        dialog: 'create',
        cdraft: { name: '', desc: '', priv: false },
        cerr: null,
        addMenu: false,
        pop: null,
        focus: 'cname',
        opener: opener
      });
    }
    function openBrowse(opener) {
      ctx.set({ dialog: 'browse', bq: '', addMenu: false, pop: null, focus: 'bq', opener: opener });
    }
    function postPoll() {
      var d = S.pdraft;
      var q = d.q.trim();
      var opts = d.o
        .map(function (o) {
          return o.trim();
        })
        .filter(Boolean);
      var err = {};
      if (!q) err.q = true;
      if (opts.length < 2) err.o = true;
      if (err.q || err.o) {
        ctx.set({ perr: err, focus: err.q ? 'pq' : 'po-0' });
        return;
      }
      ctx.set({ dialog: null, perr: {}, pdraft: { q: '', o: ['', ''] } });
      post(S.cur, {
        x: '',
        poll: {
          k: null,
          q: q,
          o: opts,
          v: opts.map(function () {
            return [];
          })
        }
      });
      toast('poll');
    }
    function openSearch(inConv, opener, q) {
      ctx.set(function (s) {
        if (s.view !== 'search') s.back = { view: s.view, screen: s.screen };
        s.view = 'search';
        s.screen = 'chat';
        s.sq = q || '';
        s.sfrom = -1;
        s.shas = 0;
        s.sin = inConv || '';
        s.pop = null;
        s.panel = null;
        s.editing = null;
        s.ac = null;
        s.focus = 'sq';
        s.opener = opener || 'find';
      });
    }
    function closeSearch() {
      var bk = S.back || { view: 'conv', screen: 'chat' };
      ctx.set({ view: bk.view, screen: bk.screen, back: null, jump: 'end', focus: S.opener || 'find' });
    }
    function openView(v) {
      ctx.set(function (s) {
        s.view = v;
        s.screen = 'chat';
        s.panel = null;
        s.pop = null;
        s.editing = null;
        s.ac = null;
        s.addMenu = false;
        s.focus = 'nav-' + v;
        if (v === 'mentions')
          s.msgs = s.msgs.map(function (m) {
            if (!m.mu) return m;
            var c = copy(m);
            c.mu = false;
            return c;
          });
      });
    }
    function goBack() {
      var k = S.view === 'conv' ? 'conv-' + S.cur : 'nav-' + S.view;
      ctx.set({ screen: 'list', panel: null, pop: null, editing: null, ac: null, focus: k });
    }
    function closeTop() {
      if (S.ac) {
        ctx.set({ ac: null, focus: 'composer' });
        return true;
      }
      if (S.dialog) {
        ctx.set({ dialog: null, cerr: null, perr: {}, focus: S.opener || 'composer' });
        return true;
      }
      if (S.pop) {
        ctx.set({ pop: null, focus: popKey(S.pop) });
        return true;
      }
      if (S.addMenu) {
        ctx.set({ addMenu: false, focus: 'add-ch' });
        return true;
      }
      if (S.editing) {
        ctx.set({ editing: null, focus: 'composer' });
        return true;
      }
      if (S.panel) {
        ctx.set({ panel: null, focus: S.opener || 'composer' });
        return true;
      }
      if (S.view === 'search') {
        closeSearch();
        return true;
      }
      return false;
    }
    // The example's keys come first (the shell calls it); true when it used the key. What the shell opened (the
    // palette, the shortcuts) closes before the example's own layers; Ctrl+K is the palette's when the shell has
    // one, else it opens the search.
    function onKey(e) {
      if (e.defaultPrevented) return false;
      if (e.key === 'Escape') {
        if (shell.isOpen()) return false;
        if (closeTop()) {
          e.preventDefault();
          return true;
        }
      } else if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
        if (SP.palette === 'on') return false;
        e.preventDefault();
        openSearch('', 'find');
        return true;
      }
      return false;
    }
    function openFind(opener) {
      if (SP.palette === 'on') shell.openPalette(opener);
      else openSearch('', opener);
    }
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.offsetParent !== null;
        });
        if (!list.length) return;
        var active = box.getRootNode().activeElement;
        if (e.shiftKey && active === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && active === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    function outside(e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (S.pop && !t.closest('[data-pop]')) ctx.set({ pop: null });
      else if (S.ac && !t.closest('[data-ac]')) ctx.set({ ac: null });
    }

    /* ---------- the frame ---------- */

    var app = el('div', 'ch-app');
    app.setAttribute('data-screen', S.screen);
    if (S.panel && S.view === 'conv') app.setAttribute('data-panel', 'true');
    app.setAttribute('data-sidebar', SP.sidebar);
    app.setAttribute('data-topbar', SP.topbar);
    app.setAttribute('data-density', SP.density);
    if (shell.isOffline()) app.setAttribute('data-offline', 'true');
    app.addEventListener('click', outside);
    ctx.layer.addEventListener('click', outside);
    var entering = VIEW.screen && VIEW.screen !== S.screen;

    app.appendChild(topBar());
    var side = sideColumn();
    if (entering && S.screen === 'list') side.setAttribute('data-enter', 'true');
    app.appendChild(side);
    var main = el('main', 'ch-main');
    if (entering && S.screen === 'chat') main.setAttribute('data-enter', 'true');
    if (S.view === 'search') searchView(main);
    else if (S.view === 'mentions' || S.view === 'threads') listView(main);
    else convView(main);
    app.appendChild(main);
    if (S.panel && S.view === 'conv') {
      var pn = panel();
      if (pn) app.appendChild(pn);
    }

    /* ---------- the top bar ---------- */

    function topBar() {
      var top = el('div', 'ch-top');
      // With breadcrumbs, the top bar starts with the workspace and where the user is.
      if (SP.topbar === 'breadcrumbs') {
        var here =
          S.view === 'search'
            ? U.searchMsgs
            : S.view === 'threads'
              ? U.threads
              : S.view === 'mentions'
                ? U.mentions
                : title(S.cur);
        top.appendChild(shell.crumbs({ crumbs: [{ label: T.ws[S.ws] }, { label: here }] }));
      }
      var find = b(
        'ch-find',
        'find',
        null,
        function () {
          openFind('find');
        },
        { 'aria-label': fill(U.search, { ws: T.ws[S.ws] }) }
      );
      if (SP.palette === 'on') find.setAttribute('aria-haspopup', 'dialog');
      find.appendChild(ctx.icon('search'));
      find.appendChild(el('span', null, fill(U.search, { ws: T.ws[S.ws] })));
      var kb = el('span', 'ch-kbd', SP.palette === 'on' ? shell.mod + ' K' : U.keys);
      kb.setAttribute('dir', 'ltr');
      kb.setAttribute('aria-hidden', 'true');
      find.appendChild(kb);
      top.appendChild(find);
      if (SP.topbar === 'minimal') find.setAttribute('data-minimal', 'true');

      var wrap = el('div', 'ch-me-wrap');
      wrap.setAttribute('data-pop', 'me');
      var me = b(
        'ch-me',
        'me',
        null,
        function (e) {
          openPop('me', e.currentTarget, 'st-' + S.status);
        },
        {
          'aria-label': U.account + U.sep + U.status[S.status],
          'aria-haspopup': 'menu',
          'aria-expanded': String(S.pop === 'me')
        }
      );
      me.appendChild(avatar(ME, null, true));
      wrap.appendChild(me);
      if (S.pop === 'me') {
        var p = still(el('div', 'ch-pop'), 'pop-me');
        p.setAttribute('role', 'menu');
        p.setAttribute('aria-label', U.account);
        var who = el('div', 'ch-pop-who');
        who.appendChild(avatar(ME, null, true));
        var wt = el('span');
        wt.appendChild(el('strong', null, full(ME)));
        wt.appendChild(el('small', null, T.people[ME][3]));
        who.appendChild(wt);
        p.appendChild(who);
        p.appendChild(el('hr'));
        p.appendChild(el('div', 'ch-pop-label', U.statusTitle));
        STATUS.forEach(function (st) {
          var dot = el('span', 'ch-dotmark');
          dot.setAttribute('data-p', st);
          dot.setAttribute('aria-hidden', 'true');
          var it = mi(
            'st-' + st,
            dot,
            U.status[st],
            function () {
              ctx.set({ status: st, pop: null, focus: 'me' });
              toast('status', { s: st });
            },
            { role: 'menuitemradio', 'aria-checked': String(S.status === st) }
          );
          if (S.status === st) it.appendChild(ctx.icon('check'));
          p.appendChild(it);
        });
        p.appendChild(el('hr'));
        p.appendChild(
          mi('me-profile', ctx.icon('user'), U.profile, function () {
            ctx.set({ pop: null, focus: 'me' });
            toast('profile');
          })
        );
        p.appendChild(
          mi('me-prefs', ctx.icon('settings'), U.prefsMe, function () {
            ctx.set({ pop: null, focus: 'me' });
            toast('prefs');
          })
        );
        // Working offline (when the shell shows it): what is sent waits, and goes once back online.
        if (SP.offline === 'banner')
          p.appendChild(
            mi('me-offline', glyph('clock'), shell.isOffline() ? U.online : U.offline, function () {
              var going = !shell.isOffline();
              ctx.set(function (s) {
                s.pop = null;
                s.focus = 'me';
                if (!going)
                  s.msgs = s.msgs.map(function (m) {
                    return m.wait ? Object.assign({}, m, { wait: false }) : m;
                  });
              });
              shell.setOffline(going);
            })
          );
        p.appendChild(el('hr'));
        p.appendChild(
          mi(
            'me-out',
            ctx.icon('arrow'),
            U.signOut,
            function () {
              ctx.set({ pop: null, focus: 'me' });
              toast('signOut');
            },
            { 'data-tone': 'danger' }
          )
        );
        wrap.appendChild(p);
      }
      top.appendChild(wrap);
      var off = shell.offline();
      if (off) top.appendChild(off);
      return top;
    }

    /* ---------- the side column ---------- */

    function sideColumn() {
      var nav = el('nav', 'ch-side');
      nav.setAttribute('aria-label', U.side);
      var head = el('div', 'ch-side-head');
      head.setAttribute('data-pop', 'ws');
      var ws = b(
        'ch-ws',
        'ws',
        null,
        function (e) {
          openPop('ws', e.currentTarget, 'ws-invite');
        },
        { 'aria-haspopup': 'menu', 'aria-expanded': String(S.pop === 'ws') }
      );
      ws.setAttribute('aria-label', fill(U.wsMenu, { ws: T.ws[S.ws] }));
      ws.appendChild(el('span', 'ch-mark', T.ws[S.ws].charAt(0)));
      ws.appendChild(el('span', null, T.ws[S.ws]));
      ws.appendChild(ctx.icon('chevron'));
      head.appendChild(ws);
      if (S.pop === 'ws') {
        var p = still(el('div', 'ch-pop'), 'pop-ws');
        p.setAttribute('data-side', 'start');
        p.setAttribute('role', 'menu');
        p.setAttribute('aria-label', fill(U.wsMenu, { ws: T.ws[S.ws] }));
        var who = el('div', 'ch-pop-who');
        who.appendChild(el('span', 'ch-mark', T.ws[S.ws].charAt(0)));
        var wt = el('span');
        wt.appendChild(el('strong', null, T.ws[S.ws]));
        var dm = el('small');
        dm.appendChild(el('bdi', null, DOMAINS[S.ws]));
        wt.appendChild(dm);
        who.appendChild(wt);
        p.appendChild(who);
        p.appendChild(el('hr'));
        p.appendChild(
          mi('ws-invite', ctx.icon('user'), fill(U.invite, { ws: T.ws[S.ws] }), function () {
            ctx.set({ pop: null, focus: 'ws' });
            toast('invite', { ws: S.ws });
          })
        );
        p.appendChild(
          mi('ws-prefs', ctx.icon('settings'), U.prefs, function () {
            ctx.set({ pop: null, focus: 'ws' });
            toast('prefs');
          })
        );
        if (SP.shortcuts === 'on')
          p.appendChild(
            mi('ws-keys', glyph('code'), U.shortcuts, function () {
              ctx.set({ pop: null });
              shell.openShortcuts('ws');
            })
          );
        p.appendChild(el('hr'));
        p.appendChild(el('div', 'ch-pop-label', U.wsList));
        T.ws.forEach(function (w, i) {
          var mk = el('span', 'ch-mark', w.charAt(0));
          var it = mi(
            'ws-' + i,
            mk,
            w,
            function () {
              ctx.set({ ws: i, pop: null, focus: 'ws' });
              if (i !== S.ws) toast('ws', { ws: i });
            },
            { role: 'menuitemradio', 'aria-checked': String(i === S.ws) }
          );
          if (i === S.ws) it.appendChild(ctx.icon('check'));
          p.appendChild(it);
        });
        p.appendChild(
          mi('ws-add', ctx.icon('plus'), U.addWs, function () {
            ctx.set({ pop: null, focus: 'ws' });
            toast('wsAdd');
          })
        );
        head.appendChild(p);
      }
      nav.appendChild(head);

      var scroll = el('div', 'ch-side-scroll');
      scroll.setAttribute('data-scroll', 'side');

      var top = el('div', 'ch-list');
      var mentions = S.msgs.filter(function (m) {
        return m.mu;
      }).length;
      [
        ['threads', 'thread', U.threads, 0],
        ['mentions', 'at', U.mentions, mentions]
      ].forEach(function (n) {
        var it = b('ch-item', 'nav-' + n[0], null, function () {
          openView(n[0]);
        });
        if (S.view === n[0]) it.setAttribute('aria-current', 'page');
        if (n[3]) it.setAttribute('data-unread', 'true');
        it.appendChild(glyph(n[1]));
        it.appendChild(el('span', 'ch-item-name', n[2]));
        if (SP.sidebar === 'rail') it.setAttribute('title', n[2]);
        if (n[3]) {
          it.appendChild(el('span', 'ch-badge', ctx.num(n[3])));
          it.setAttribute('aria-label', n[2] + U.sep + fill(U.mentionsCount, { n: ctx.num(n[3]) }));
        }
        top.appendChild(it);
      });
      scroll.appendChild(top);

      var plus = ib(
        'add-ch',
        ctx.icon('plus'),
        U.addChannel,
        function () {
          ctx.set({ addMenu: !S.addMenu, pop: null, focus: S.addMenu ? 'add-ch' : 'add-create' });
        },
        { 'aria-expanded': String(S.addMenu) },
        'ch-ib'
      );
      var chans = S.joined.filter(function (id) {
        return allChannels().indexOf(id) !== -1;
      });
      chans.sort(function (a, z) {
        return allChannels().indexOf(a) - allChannels().indexOf(z);
      });
      scroll.appendChild(section('ch', U.channels, chans, plus));
      scroll.appendChild(section('dm', U.dms, DMS));
      scroll.appendChild(section('app', U.apps, APPS));
      nav.appendChild(scroll);
      return nav;
    }

    function section(key, label, items, extra) {
      var g = el('div', 'ch-group');
      var head = el('div', 'ch-sec-head');
      var open = !S.fold[key];
      var tg = b(
        'ch-sec-toggle',
        'sec-' + key,
        null,
        function () {
          ctx.set(function (s) {
            s.fold = Object.assign({}, s.fold);
            s.fold[key] = !s.fold[key];
          });
        },
        { 'aria-expanded': String(open), 'aria-controls': 'ch-sec-' + key }
      );
      tg.appendChild(ctx.icon('chevron'));
      tg.appendChild(el('span', null, label));
      head.appendChild(tg);
      if (extra) head.appendChild(extra);
      g.appendChild(head);
      if (key === 'ch' && S.addMenu) {
        var mm = still(el('div', 'ch-mini-menu'), 'addmenu');
        mm.appendChild(
          mi('add-create', ctx.icon('plus'), U.createChannel, function () {
            openCreate('add-ch');
          })
        );
        mm.appendChild(
          mi('add-browse', glyph('hash'), U.browse, function () {
            openBrowse('add-ch');
          })
        );
        Array.prototype.forEach.call(mm.children, function (n) {
          n.removeAttribute('role');
        });
        g.appendChild(mm);
      }
      var list = el('div', 'ch-list');
      list.id = 'ch-sec-' + key;
      items.forEach(function (id) {
        if (open || (S.cur === id && S.view === 'conv') || hasUnread(id)) list.appendChild(convItem(id));
      });
      if (key === 'ch' && open) {
        var more = b('ch-item', 'more-channels', null, function () {
          openBrowse('more-channels');
        });
        more.setAttribute('data-add', 'true');
        more.appendChild(ctx.icon('plus'));
        more.appendChild(el('span', 'ch-item-name', U.moreChannels));
        list.appendChild(more);
      }
      g.appendChild(list);
      return g;
    }

    function convItem(id) {
      var dm = isDm(id);
      var c = dm ? null : chan(id);
      var n = unreadCount(id);
      var muted = notifOf(id) === 'none';
      var it = b('ch-item', 'conv-' + id, null, function () {
        openConv(id);
      });
      if (S.view === 'conv' && S.cur === id) it.setAttribute('aria-current', 'page');
      if (hasUnread(id)) it.setAttribute('data-unread', 'true');
      if (muted) it.setAttribute('data-muted', 'true');
      if (SP.sidebar === 'rail') it.setAttribute('title', dm ? full(dmWho(id)) : c.name);
      if (dm) it.appendChild(avatar(dmWho(id), 's', true));
      else it.appendChild(glyph(c.priv ? 'lock' : 'hash'));
      it.appendChild(el('span', 'ch-item-name', dm ? full(dmWho(id)) : c.name));
      var label = [
        dm ? full(dmWho(id)) + U.sep + U.status[presenceOf(dmWho(id))] : (c.priv ? U.privTag + ' ' : '') + title(id)
      ];
      if (S.huddle && S.huddle.c === id) {
        var hg = glyph('headset');
        hg.classList.add('ch-live');
        it.appendChild(hg);
        label.push(U.inHuddle);
      }
      if (muted) {
        it.appendChild(glyph('belloff'));
        label.push(U.muted);
      }
      if (n) {
        it.appendChild(el('span', 'ch-badge', ctx.num(n)));
        label.push(fill(U.unread, { n: ctx.num(n) }));
      }
      it.setAttribute('aria-label', label.join(U.sep));
      return it;
    }

    function backKey() {
      return ib('back', ctx.icon('arrow'), U.back, goBack, null, 'ch-ib ch-back');
    }

    /* ---------- a conversation ---------- */

    function convView(box) {
      var id = S.cur;
      var dm = isDm(id);
      var c = dm ? null : chan(id);
      box.setAttribute('aria-label', title(id));

      var head = el('header', 'ch-head');
      head.appendChild(backKey());
      var tb = el('div', 'ch-head-title');
      var h2 = el('h2');
      if (dm) {
        var who = dmWho(id);
        var tt = el('span', 'ch-title-btn');
        tt.appendChild(avatar(who, 's', true));
        tt.appendChild(el('span', null, full(who)));
        h2.appendChild(tt);
        tb.appendChild(h2);
        var line = el('div', 'ch-topic');
        line.textContent =
          (who === BOT || who === DEPLOY ? U.botTag : U.status[presenceOf(who)]) + ' · ' + T.people[who][3];
        tb.appendChild(line);
      } else {
        var bt = b(
          'ch-title-btn',
          'h-title',
          null,
          function () {
            togglePanel('members', 'h-title');
          },
          {
            'aria-label': fill(U.details, { name: title(id) }),
            'aria-expanded': String(!!(S.panel && S.panel.k === 'members'))
          }
        );
        bt.appendChild(glyph(c.priv ? 'lock' : 'hash'));
        bt.appendChild(el('span', null, c.name));
        h2.appendChild(bt);
        tb.appendChild(h2);
        var topic = el('div', 'ch-topic');
        plain(topic, c.topic || U.noTopic, c.sample);
        topic.setAttribute('title', topic.textContent);
        tb.appendChild(topic);
      }
      head.appendChild(tb);

      var acts = el('div', 'ch-head-acts');
      acts.setAttribute('data-pop', 'notif');
      if (!dm) {
        var mem = membersOf(id);
        var mb = b(
          'ch-count',
          'h-members',
          null,
          function () {
            togglePanel('members', 'h-members');
          },
          {
            'aria-label': fill(U.members, { n: ctx.num(mem.length) }),
            'aria-expanded': String(!!(S.panel && S.panel.k === 'members'))
          }
        );
        mb.setAttribute('title', fill(U.members, { n: ctx.num(mem.length) }));
        mb.appendChild(faces(mem));
        mb.appendChild(glyph('people'));
        mb.appendChild(el('span', null, ctx.num(mem.length)));
        acts.appendChild(mb);
      }
      var pins = msgsIn(id).filter(function (m) {
        return m.pin;
      }).length;
      acts.appendChild(
        ib(
          'h-pins',
          'pin',
          pins ? fill(U.pinsCount, { n: ctx.num(pins) }) : U.pins,
          function () {
            togglePanel('pins', 'h-pins');
          },
          { 'aria-expanded': String(!!(S.panel && S.panel.k === 'pins')) }
        )
      );
      acts.appendChild(
        ib('h-search', ctx.icon('search'), U.searchHere, function () {
          openSearch(id, 'h-search');
        })
      );
      var nf = notifOf(id);
      acts.appendChild(
        ib(
          'h-notif',
          nf === 'none' ? 'belloff' : 'bell',
          U.notif,
          function (e) {
            openPop('notif', e.currentTarget, 'notif-' + nf);
          },
          { 'aria-haspopup': 'menu', 'aria-expanded': String(S.pop === 'notif') }
        )
      );
      if (S.pop === 'notif') {
        var np = still(el('div', 'ch-pop'), 'pop-notif');
        np.setAttribute('role', 'menu');
        np.setAttribute('aria-label', U.notif);
        np.appendChild(el('div', 'ch-pop-label', U.notif));
        NOTIF.forEach(function (v, i) {
          var it = mi(
            'notif-' + v,
            v === 'none' ? 'belloff' : v === 'mentions' ? 'at' : 'bell',
            U.notifOpts[i][0],
            function () {
              ctx.set(function (s) {
                s.notif = Object.assign({}, s.notif);
                s.notif[id] = v;
                s.pop = null;
                s.focus = 'h-notif';
              });
              toast('notif', { c: id, nv: i });
            },
            { role: 'menuitemradio', 'aria-checked': String(nf === v) },
            U.notifOpts[i][1]
          );
          if (nf === v) it.appendChild(ctx.icon('check'));
          np.appendChild(it);
        });
        acts.appendChild(np);
      }
      var on = !!(S.huddle && S.huddle.c === id);
      acts.appendChild(
        ib(
          'h-huddle',
          'headset',
          U.huddle,
          function () {
            if (on) endHuddle();
            else {
              if (S.huddle) ctx.set({ huddle: null });
              startHuddle();
            }
          },
          { 'aria-pressed': String(on) }
        )
      );
      head.appendChild(acts);
      box.appendChild(head);

      if (S.huddle) box.appendChild(huddleBar());
      box.appendChild(pane());

      var ty = el('div', 'ch-typing');
      ty.setAttribute('aria-live', 'polite');
      if (S.typing && S.typing.c === id) {
        var dots = el('span', 'ch-dots');
        dots.setAttribute('aria-hidden', 'true');
        dots.appendChild(el('span'));
        dots.appendChild(el('span'));
        dots.appendChild(el('span'));
        ty.appendChild(dots);
        ty.appendChild(el('span', null, T.people[S.typing.w][4]));
      }
      var foot = id === 'dm7' ? el('div', 'ch-compose-wrap') : composer();
      if (id === 'dm7') foot.appendChild(el('p', 'ch-noreply', U.noReply));
      foot.insertBefore(ty, foot.firstChild);
      box.appendChild(foot);
    }

    function huddleBar() {
      var h = S.huddle;
      var bar = still(el('div', 'ch-huddle'), 'huddle');
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', fill(U.huddleIn, { name: title(h.c) }));
      if (h.muted) bar.setAttribute('data-muted', 'true');
      var wave = el('span', 'ch-wave');
      wave.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 4; i++) wave.appendChild(el('span'));
      bar.appendChild(wave);
      var tx = el('span', 'ch-huddle-text');
      tx.appendChild(el('strong', null, fill(U.huddleIn, { name: title(h.c) })));
      tx.appendChild(
        el(
          'small',
          null,
          h.who.length > 1
            ? fill(U.huddleWho, {
                names: h.who
                  .filter(function (p) {
                    return p !== ME;
                  })
                  .map(short)
                  .join(U.sep)
              })
            : U.huddleAlone
        )
      );
      bar.appendChild(tx);
      bar.appendChild(faces(h.who));
      var clk = el('span', 'ch-clock', duration(Math.max(0, Math.floor((Date.now() - h.at) / 1000))));
      clk.setAttribute('role', 'timer');
      if (ctx.live) tick(clk, h.at, duration);
      bar.appendChild(clk);
      var keys = el('span', 'ch-huddle-keys');
      keys.appendChild(
        ib(
          'hd-mic',
          h.muted ? 'micoff' : 'mic',
          U.mic,
          function () {
            ctx.set({ huddle: Object.assign({}, S.huddle, { muted: !S.huddle.muted }), focus: 'hd-mic' });
          },
          { 'aria-pressed': String(h.muted) }
        )
      );
      var leave = b('ch-danger', 'hd-leave', null, endHuddle);
      leave.appendChild(glyph('headset'));
      leave.appendChild(el('span', null, U.leave));
      keys.appendChild(leave);
      bar.appendChild(keys);
      return bar;
    }

    function pane() {
      var id = S.cur;
      var dm = isDm(id);
      var box = el('div', 'ch-msgs');
      box.setAttribute('data-scroll', 'msgs');
      box.setAttribute('data-k', 'msgs');
      box.setAttribute('tabindex', '0');
      box.setAttribute('role', 'log');
      box.setAttribute('aria-label', title(id));

      var intro = el('div', 'ch-intro');
      if (dm) {
        intro.appendChild(avatar(dmWho(id), 'l', true));
        intro.appendChild(el('h3', null, full(dmWho(id))));
        intro.appendChild(el('p', null, fill(U.beginningDm, { name: full(dmWho(id)) })));
      } else {
        var c = chan(id);
        var mk = el('span', 'ch-intro-mark');
        mk.appendChild(glyph(c.priv ? 'lock' : 'hash'));
        intro.appendChild(mk);
        intro.appendChild(el('h3', null, fill(U.beginning, { name: title(id) })));
        var tp = el('p');
        plain(tp, c.topic || U.noTopic, c.sample);
        intro.appendChild(tp);
        intro.appendChild(el('p', null, plural(T.plural.members, membersOf(id).length)));
        var add = primary(U.addPeople, 'intro-add', function () {
          ctx.set({ focus: 'intro-add' });
          toast('people', { c: id });
        });
        add.classList.add('ch-intro-btn');
        intro.appendChild(add);
      }
      box.appendChild(intro);

      var lastDay = -1;
      var block = null;
      var prev = null;
      msgsIn(id).forEach(function (m) {
        if (m.d !== lastDay) {
          block = el('section', 'ch-dayblock');
          block.setAttribute('aria-label', dayName(m.d));
          var dv = el('div', 'ch-day');
          dv.appendChild(el('span', null, dayName(m.d)));
          block.appendChild(dv);
          box.appendChild(block);
          lastDay = m.d;
          prev = null;
        }
        if (S.newLine && S.newLine.c === id && S.newLine.id === m.id) {
          block.appendChild(el('div', 'ch-newline', U.newMessages));
          prev = null;
        }
        var cont =
          !!prev &&
          !prev.sys &&
          !m.sys &&
          !prev.eph &&
          !m.eph &&
          !m.pin &&
          prev.w === m.w &&
          m.t - prev.t <= 5 &&
          !(S.editing && S.editing.id === prev.id);
        block.appendChild(row(m, cont, ''));
        prev = m;
      });
      return box;
    }

    // One message. kp prefixes the keys of a copy drawn elsewhere (the thread panel).
    function row(m, cont, kp) {
      var inThread = !!kp;
      var r = el('div', 'ch-msg');
      if (!inThread) r.setAttribute('data-msg', String(m.id));
      if (cont) r.setAttribute('data-cont', 'true');
      if (!inThread && m.w !== ME && mentionsMe(m)) r.setAttribute('data-mention', 'true');
      if (m.eph) r.setAttribute('data-eph', 'true');
      if (!inThread && S.flash === m.id) r.setAttribute('data-flash', 'true');
      else if (m.live && !inThread) {
        if (!SEEN['msg-' + m.id]) r.setAttribute('data-new', 'true');
        shown['msg-' + m.id] = true;
      }
      var opened = S.pop && (S.pop === 'react-' + m.id || S.pop === 'more-' + m.id || S.pop === 'rpick-' + m.id);
      if (opened && !inThread) r.setAttribute('data-open', 'true');

      if (m.sys) {
        var g0 = el('div', 'ch-gut');
        g0.appendChild(avatar(m.w, 's'));
        r.appendChild(g0);
        var sy = el('div', 'ch-sys');
        sy.appendChild(el('strong', null, full(m.w)));
        sy.appendChild(el('span', null, U.sys[m.sys]));
        var tm = el('time', null, clock(m.t));
        sy.appendChild(tm);
        r.appendChild(sy);
        return r;
      }

      var gut = el('div', 'ch-gut');
      if (cont) {
        var gt = el('time', 'ch-gut-time', clock(m.t).replace(/\s.*$/, ''));
        gt.setAttribute('title', when(m.d, m.t));
        gut.appendChild(gt);
      } else gut.appendChild(avatar(m.w));
      r.appendChild(gut);

      var body = el('div', 'ch-body');
      if (!cont) {
        var meta = el('div', 'ch-meta');
        meta.appendChild(el('span', 'ch-who', full(m.w)));
        if (m.w === BOT || m.w === DEPLOY) meta.appendChild(el('span', 'ch-tag', U.botTag));
        var t = el('time', null, clock(m.t));
        t.setAttribute('title', when(m.d, m.t));
        meta.appendChild(t);
        if (m.pin) {
          var pt = el('span', 'ch-tag');
          pt.setAttribute('data-tone', 'pin');
          pt.appendChild(glyph('pin'));
          pt.appendChild(el('span', null, U.pinned));
          meta.appendChild(pt);
        }
        body.appendChild(meta);
      }
      if (!inThread && S.editing && S.editing.id === m.id) body.appendChild(editBox());
      else {
        var text = textOf(m);
        if (text) {
          var tx = el('div', 'ch-text');
          rich(tx, text, sampleOf(m));
          if (m.e || m.wait) {
            var lastP = tx.lastElementChild;
            var mark = el('span', 'ch-edited', ' ' + (m.wait ? U.waitSend : U.edited));
            if (m.wait) mark.setAttribute('data-wait', 'true');
            if (lastP && lastP.tagName === 'P') lastP.appendChild(mark);
            else tx.appendChild(mark);
          }
          body.appendChild(tx);
        }
      }
      if (m.eph) {
        var only = el('span', 'ch-only');
        only.appendChild(glyph('eye'));
        only.appendChild(el('span', null, U.onlyYou));
        body.appendChild(only);
      }
      if (m.l != null) body.appendChild(linkCard(m, kp));
      if (m.f != null) body.appendChild(fileCard(m, kp));
      if (m.code != null) body.appendChild(codeCard(m, kp));
      if (m.poll) body.appendChild(pollCard(m, kp));
      if (!inThread && m.r.length) body.appendChild(reactions(m));
      if (!inThread && m.th.length) body.appendChild(threadLink(m));
      r.appendChild(body);
      if (!inThread && !m.eph) r.appendChild(actions(m));
      return r;
    }

    function editBox() {
      var box = el('div', 'ch-edit');
      var ta = el('textarea', 'ch-input');
      ta.value = S.editing.text;
      ta.rows = Math.min(6, Math.max(2, S.editing.text.split('\n').length));
      ta.setAttribute('data-k', 'edit-input');
      ta.setAttribute('aria-label', U.edit);
      keyed['edit-input'] = ta;
      ta.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.editing = Object.assign({}, s.editing, { text: ta.value });
        });
      });
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          saveEdit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          ctx.set({ editing: null, focus: 'composer' });
        }
      });
      box.appendChild(ta);
      var rowx = el('div', 'ch-edit-row');
      var hint = el('small');
      plain(hint, U.editHint, false);
      rowx.appendChild(hint);
      rowx.appendChild(
        b('ch-alt', 'edit-cancel', U.cancel, function () {
          ctx.set({ editing: null, focus: 'composer' });
        })
      );
      rowx.appendChild(primary(U.save, 'edit-save', saveEdit));
      box.appendChild(rowx);
      return box;
    }

    function linkCard(m, kp) {
      var L = T.links[m.l];
      var lc = b('ch-link', kp + 'link-' + m.id, null, function () {
        toast('link');
      });
      var site = el('small');
      site.appendChild(el('bdi', null, L[0]));
      lc.appendChild(site);
      lc.appendChild(el('strong', null, L[1]));
      var d = el('span');
      plain(d, L[2], true);
      lc.appendChild(d);
      var art = el('span', 'ch-link-art');
      art.setAttribute('aria-hidden', 'true');
      lc.appendChild(art);
      return lc;
    }

    function fileCard(m, kp) {
      var f = FILES[m.f];
      var wrap = el('div', 'ch-filewrap');
      if (f.kind === 'image') {
        var sh = el('div', 'ch-shot');
        sh.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 4; i++) sh.appendChild(el('span'));
        wrap.appendChild(sh);
      }
      var card = el('div', 'ch-file');
      card.setAttribute('data-kind', f.kind);
      var ic = el('span', 'ch-file-icon');
      ic.appendChild(glyph(f.kind === 'image' ? 'image' : 'file'));
      card.appendChild(ic);
      var fm = el('span', 'ch-file-main');
      fm.appendChild(el('bdi', null, f.n));
      var sm = el('small');
      plain(sm, ctx.num(f.s) + ' ' + T.units[f.u] + ' · ' + T.kinds[f.kind], false);
      fm.appendChild(sm);
      card.appendChild(fm);
      card.appendChild(
        ib(kp + 'dl-' + m.id, 'download', fill(U.download, { name: f.n }), function () {
          toast('download', { f: m.f });
        })
      );
      wrap.appendChild(card);
      return wrap;
    }

    function codeCard(m, kp) {
      var C = CODE[m.code];
      var box = el('div', 'ch-code');
      var head = el('div', 'ch-code-head');
      head.appendChild(el('span', null, C.lang));
      head.appendChild(
        ib(kp + 'copy-' + m.id, 'copy', U.copyCode, function () {
          toast('codeCopied');
        })
      );
      box.appendChild(head);
      var pre = el('pre');
      pre.setAttribute('dir', 'ltr');
      pre.setAttribute('tabindex', '0');
      pre.setAttribute('data-k', kp + 'code-' + m.id);
      pre.setAttribute('aria-label', C.lang);
      var code = el('code');
      C.lines.forEach(function (line, i) {
        var re = /('[^']*')|\b(const|await|return|if|null)\b/g;
        var last = 0;
        var x;
        while ((x = re.exec(line))) {
          if (x.index > last) code.appendChild(document.createTextNode(line.slice(last, x.index)));
          code.appendChild(el('span', x[1] ? 'ch-str' : 'ch-kw', x[0]));
          last = re.lastIndex;
        }
        code.appendChild(document.createTextNode(line.slice(last) + (i < C.lines.length - 1 ? '\n' : '')));
      });
      pre.appendChild(code);
      box.appendChild(pre);
      return box;
    }

    function pollCard(m, kp) {
      var P = m.poll;
      var q = pollQ(m);
      var opts = pollOpts(m);
      var sample = P.k != null;
      var total = P.v.reduce(function (a, v) {
        return a + v.length;
      }, 0);
      var voted = P.v.some(function (v) {
        return v.indexOf(ME) !== -1;
      });
      var box = el('div', 'ch-poll');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', q);
      var head = el('div', 'ch-poll-head');
      head.appendChild(glyph('poll'));
      head.appendChild(el('span', null, U.pollBy));
      box.appendChild(head);
      var qq = el('div', 'ch-poll-q');
      plain(qq, q, sample);
      box.appendChild(qq);
      opts.forEach(function (o, i) {
        var n = P.v[i].length;
        var mine = P.v[i].indexOf(ME) !== -1;
        var bt = b(
          'ch-vote',
          kp + 'vote-' + m.id + '-' + i,
          null,
          function () {
            vote(m.id, i);
          },
          { 'aria-pressed': String(mine) }
        );
        bt.setAttribute('aria-label', fill(U.voteLabel, { name: o, votes: plural(T.plural.votes, n) }));
        var bar = el('span', 'ch-vote-bar');
        bar.style.inlineSize = (total ? Math.round((n / total) * 100) : 0) + '%';
        bt.appendChild(bar);
        if (mine) bt.appendChild(glyph('tick'));
        var lb = el('span', 'ch-vote-label');
        plain(lb, o, sample);
        bt.appendChild(lb);
        if (n) bt.appendChild(faces(P.v[i]));
        bt.appendChild(el('span', 'ch-vote-n', ctx.num(n)));
        box.appendChild(bt);
      });
      var foot = el('div', 'ch-poll-foot', plural(T.plural.votes, total) + (voted ? ' · ' + U.yourVote : ''));
      foot.setAttribute('aria-live', 'polite');
      box.appendChild(foot);
      return box;
    }

    function picker(id, side) {
      var p = still(el('div', 'ch-pop ch-picker'), 'pop-pick-' + id);
      p.setAttribute('role', 'menu');
      p.setAttribute('aria-label', U.react);
      if (S.popUp) p.setAttribute('data-up', 'true');
      if (side) p.setAttribute('data-side', side);
      REACTS.forEach(function (r) {
        var bt = b(
          null,
          'pick-' + id + '-' + r,
          null,
          function () {
            react(id, r);
          },
          { role: 'menuitem', 'aria-label': T.reacts[r], title: T.reacts[r], 'data-r': r }
        );
        bt.appendChild(glyph(r));
        p.appendChild(bt);
      });
      return p;
    }

    function reactions(m) {
      var box = el('div', 'ch-rxs');
      m.r.forEach(function (x) {
        var mine = x.w.indexOf(ME) !== -1;
        var label = fill(U.reactLabel, { name: T.reacts[x.r], who: names(x.w) });
        var c = b(
          'ch-rx',
          'rx-' + m.id + '-' + x.r,
          null,
          function () {
            react(m.id, x.r);
          },
          { 'aria-pressed': String(mine), 'aria-label': label, title: label, 'data-r': x.r }
        );
        c.appendChild(glyph(x.r));
        c.appendChild(el('span', null, ctx.num(x.w.length)));
        box.appendChild(c);
      });
      box.setAttribute('data-pop', 'rpick');
      var wrap = el('span', 'ch-rx-wrap');
      wrap.appendChild(
        ib(
          'rxadd-' + m.id,
          'smile',
          U.react,
          function (e) {
            openPop('rpick-' + m.id, e.currentTarget, 'pick-' + m.id + '-up');
          },
          { 'aria-haspopup': 'menu', 'aria-expanded': String(S.pop === 'rpick-' + m.id) },
          'ch-rx-add'
        )
      );
      box.appendChild(wrap);
      if (S.pop === 'rpick-' + m.id) box.appendChild(picker(m.id, 'start'));
      return box;
    }

    function threadLink(m) {
      var who = [];
      m.th.forEach(function (t) {
        if (who.indexOf(t.w) === -1) who.push(t.w);
      });
      var last = m.th[m.th.length - 1];
      var open = !!(S.panel && S.panel.k === 'thread' && S.panel.id === m.id);
      var tl = b(
        'ch-tlink',
        'thread-' + m.id,
        null,
        function () {
          if (open) ctx.set({ panel: null, focus: 'thread-' + m.id });
          else openThread(m.id, 'thread-' + m.id);
        },
        { 'aria-expanded': String(open) }
      );
      tl.appendChild(faces(who));
      tl.appendChild(el('strong', null, plural(T.plural.replies, m.th.length)));
      tl.appendChild(el('small', null, fill(U.lastReply, { when: when(last.d, last.t) })));
      return tl;
    }

    function actions(m) {
      var acts = el('div', 'ch-acts');
      acts.setAttribute('data-pop', 'msg');
      acts.setAttribute('role', 'toolbar');
      acts.setAttribute('aria-label', U.actions);
      acts.appendChild(
        ib(
          'react-' + m.id,
          'smile',
          U.react,
          function (e) {
            openPop('react-' + m.id, e.currentTarget, 'pick-' + m.id + '-up');
          },
          { 'aria-haspopup': 'menu', 'aria-expanded': String(S.pop === 'react-' + m.id) }
        )
      );
      acts.appendChild(
        ib('reply-' + m.id, 'thread', U.reply, function () {
          openThread(m.id, 'reply-' + m.id);
        })
      );
      if (m.w === ME && !m.poll)
        acts.appendChild(
          ib('edit-' + m.id, 'edit', U.edit, function () {
            startEdit(m.id);
          })
        );
      acts.appendChild(
        ib(
          'more-' + m.id,
          'dots',
          U.more,
          function (e) {
            openPop('more-' + m.id, e.currentTarget, 'mm-pin-' + m.id);
          },
          { 'aria-haspopup': 'menu', 'aria-expanded': String(S.pop === 'more-' + m.id) }
        )
      );
      if (S.pop === 'react-' + m.id) acts.appendChild(picker(m.id));
      if (S.pop === 'more-' + m.id) {
        var p = still(el('div', 'ch-pop'), 'pop-more-' + m.id);
        p.setAttribute('role', 'menu');
        p.setAttribute('aria-label', U.more);
        if (S.popUp) p.setAttribute('data-up', 'true');
        p.appendChild(
          mi('mm-pin-' + m.id, 'pin', m.pin ? U.unpin : U.pin, function () {
            pinMsg(m.id);
          })
        );
        p.appendChild(
          mi('mm-copy-' + m.id, 'link', U.copyLink, function () {
            ctx.set({ pop: null, focus: 'more-' + m.id });
            toast('copied');
          })
        );
        p.appendChild(
          mi('mm-reply-' + m.id, 'thread', U.reply, function () {
            openThread(m.id, 'more-' + m.id);
          })
        );
        if (m.w === ME) {
          if (!m.poll)
            p.appendChild(
              mi('mm-edit-' + m.id, 'edit', U.edit, function () {
                startEdit(m.id);
              })
            );
          p.appendChild(el('hr'));
          p.appendChild(
            mi(
              'mm-del-' + m.id,
              'trash',
              U.remove,
              function () {
                askDelete(m.id, 'more-' + m.id);
              },
              { 'data-tone': 'danger' }
            )
          );
        }
        acts.appendChild(p);
      }
      return acts;
    }

    /* ---------- the composer ---------- */

    function composer() {
      var wrap = el('div', 'ch-compose-wrap');
      wrap.setAttribute('data-ac', 'true');
      var opts = acOptions(S.ac);
      var sel = S.ac ? Math.max(0, Math.min(S.ac.sel || 0, opts.length - 1)) : 0;
      if (S.ac && opts.length) wrap.appendChild(acBox(opts, sel));

      var box = el('div', 'ch-compose');
      if (S.upload && S.upload.c === S.cur) box.appendChild(upChip());
      var ta = el('textarea');
      var v = draftOf();
      ta.value = v;
      ta.rows = Math.min(6, Math.max(1, v.split('\n').length));
      ta.placeholder = fill(U.message, { name: title(S.cur) });
      ta.setAttribute('aria-label', fill(U.message, { name: title(S.cur) }));
      ta.setAttribute('data-k', 'composer');
      ta.setAttribute('aria-autocomplete', 'list');
      if (S.ac && opts.length) {
        ta.setAttribute('aria-controls', 'ch-ac-list');
        ta.setAttribute('aria-activedescendant', 'ch-ac-' + sel);
      }
      keyed.composer = ta;
      ta.addEventListener('input', function () {
        var val = ta.value;
        var ac = detect(val, ta.selectionStart);
        if (ac || S.ac) {
          var keepSel = ac && S.ac && S.ac.kind === ac.kind && S.ac.q === ac.q ? S.ac.sel : 0;
          ctx.set(function (s) {
            setDraft(s, val);
            s.ac = ac ? Object.assign(ac, { sel: keepSel }) : null;
          });
        } else {
          ctx.keep(function (s) {
            setDraft(s, val);
          });
          syncCompose();
        }
      });
      ta.addEventListener('keydown', function (e) {
        var list = acOptions(S.ac);
        if (S.ac && list.length) {
          var n = list.length;
          var at = Math.max(0, Math.min(S.ac.sel || 0, n - 1));
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var next = (at + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
            ctx.set(function (s) {
              s.ac = Object.assign({}, s.ac, { sel: next });
            });
            return;
          }
          if (e.key === 'Enter' || e.key === 'Tab') {
            e.preventDefault();
            pick(list[at]);
            return;
          }
          if (e.key === 'Escape') {
            e.preventDefault();
            ctx.set({ ac: null });
            return;
          }
        }
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          send();
          return;
        }
        if (e.key === 'ArrowUp' && !ta.value) {
          e.preventDefault();
          editLast();
          return;
        }
        if (
          (e.ctrlKey || e.metaKey) &&
          !e.altKey &&
          (e.key === 'b' || e.key === 'B' || e.key === 'i' || e.key === 'I')
        ) {
          e.preventDefault();
          format(e.key.toLowerCase());
        }
      });
      box.appendChild(ta);

      var bar = el('div', 'ch-bar');
      bar.setAttribute('role', 'toolbar');
      bar.setAttribute('aria-label', U.format);
      [
        ['b', 'bold', U.bold],
        ['i', 'italic', U.italic],
        ['code', 'code', U.code],
        ['list', 'list', U.list]
      ].forEach(function (f) {
        var k = ib('fmt-' + f[0], f[1], f[2], function () {
          format(f[0]);
        });
        k.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });
        bar.appendChild(k);
      });
      bar.appendChild(el('span', 'ch-sep'));
      var aw = el('span', 'ch-attach');
      aw.setAttribute('data-pop', 'attach');
      aw.appendChild(
        ib(
          'attach',
          'clip',
          U.attach,
          function (e) {
            openPop('attach', e.currentTarget, 'up-0');
          },
          { 'aria-haspopup': 'menu', 'aria-expanded': String(S.pop === 'attach') }
        )
      );
      if (S.pop === 'attach') {
        var ap = still(el('div', 'ch-pop ch-attach-pop'), 'pop-attach');
        ap.setAttribute('role', 'menu');
        ap.setAttribute('aria-label', U.recent);
        ap.setAttribute('data-up', 'true');
        ap.setAttribute('data-pop', 'attach');
        ap.appendChild(el('div', 'ch-pop-label', U.recent));
        UPLOADS.forEach(function (f, i) {
          var F = FILES[f];
          var it = b(
            'ch-menu-item',
            'up-' + i,
            null,
            function () {
              upload(i);
            },
            { role: 'menuitem' }
          );
          it.appendChild(glyph(F.kind === 'image' ? 'image' : 'file'));
          var tx = el('span');
          tx.appendChild(el('bdi', null, F.n));
          var sm = el('small');
          plain(sm, ctx.num(F.s) + ' ' + T.units[F.u] + ' · ' + T.kinds[F.kind], false);
          tx.appendChild(sm);
          it.appendChild(tx);
          ap.appendChild(it);
        });
        wrap.appendChild(ap);
      }
      bar.appendChild(aw);
      var atb = ib('at', 'at', U.mention, insertAt);
      atb.addEventListener('mousedown', function (e) {
        e.preventDefault();
      });
      bar.appendChild(atb);
      bar.appendChild(ib('slash', 'slash', U.command, insertSlash));
      bar.appendChild(el('span', 'ch-grow'));
      var hint = el('span', 'ch-hint');
      plain(hint, U.sendHint, false);
      bar.appendChild(hint);
      var sendKey = ib('send', 'send', U.send, send, null, 'ch-send');
      sendKey.disabled = !canSend(v);
      keyed.send = sendKey;
      bar.appendChild(sendKey);
      box.appendChild(bar);
      wrap.appendChild(box);
      return wrap;
    }

    function acBox(opts, sel) {
      var box = still(el('div', 'ch-ac'), 'ac-' + S.ac.kind);
      box.id = 'ch-ac-list';
      box.setAttribute('role', 'listbox');
      box.setAttribute('aria-label', S.ac.kind === 'at' ? U.acPeople : U.acCommands);
      box.setAttribute('data-scroll', 'ac');
      var hd = el('div', 'ch-ac-head', S.ac.kind === 'at' ? U.acPeople : U.acCommands);
      hd.setAttribute('aria-hidden', 'true');
      box.appendChild(hd);
      opts.forEach(function (o, i) {
        var op = el('div', 'ch-opt');
        op.id = 'ch-ac-' + i;
        op.setAttribute('role', 'option');
        op.setAttribute('aria-selected', String(i === sel));
        if (S.ac.kind === 'at') {
          op.appendChild(avatar(o, 's', true));
          var nm = el('span');
          nm.appendChild(el('strong', null, full(o)));
          nm.appendChild(document.createTextNode(' '));
          nm.appendChild(el('small', null, o === ME ? U.you : T.people[o][3]));
          op.appendChild(nm);
        } else {
          op.appendChild(glyph(COMMAND_GLYPHS[o]));
          var cm = el('span');
          var code = el('code', null, COMMANDS[o]);
          code.setAttribute('dir', 'ltr');
          cm.appendChild(code);
          if (T.commands[o][1]) {
            var arg = el('small', null, ' [' + T.commands[o][1] + ']');
            cm.appendChild(arg);
          }
          cm.appendChild(document.createTextNode(' '));
          cm.appendChild(el('small', null, T.commands[o][0]));
          op.appendChild(cm);
        }
        op.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });
        op.addEventListener('mousemove', function () {
          if (S.ac && S.ac.sel !== i)
            ctx.set(function (s) {
              s.ac = Object.assign({}, s.ac, { sel: i });
            });
        });
        op.addEventListener('click', function () {
          pick(o);
        });
        box.appendChild(op);
      });
      return box;
    }

    function upChip() {
      var u = S.upload;
      var F = FILES[u.f];
      var chip = still(el('div', 'ch-up'), 'up-' + u.n);
      var ic = el('span', 'ch-file-icon');
      ic.appendChild(glyph(F.kind === 'image' ? 'image' : 'file'));
      chip.appendChild(ic);
      var mm = el('span', 'ch-up-main');
      mm.appendChild(el('bdi', null, F.n));
      var meter = el('span', 'ch-meter');
      meter.setAttribute('role', 'progressbar');
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', '100');
      meter.setAttribute('aria-valuenow', String(u.p));
      meter.setAttribute('aria-label', F.n);
      if (u.p >= 100) meter.setAttribute('data-done', 'true');
      var fillBar = el('span');
      fillBar.style.inlineSize = u.p + '%';
      meter.appendChild(fillBar);
      mm.appendChild(meter);
      var st = el(
        'small',
        null,
        u.p >= 100 ? U.uploaded : fill(U.uploading, { p: ctx.num(u.p / 100, { style: 'percent' }) })
      );
      st.setAttribute('aria-live', 'polite');
      mm.appendChild(st);
      chip.appendChild(mm);
      chip.appendChild(
        ib('up-remove', ctx.icon('close'), U.removeFile, function () {
          ctx.set({ upload: null, focus: 'composer' });
        })
      );
      return chip;
    }

    /* ---------- side panels ---------- */

    function panel() {
      var P = S.panel;
      var box = el('aside', 'ch-panel');
      still(box, 'panel-' + P.k + (P.id || ''));
      var head = el('div', 'ch-panel-head');
      var tt = el('div', 'ch-panel-title');
      head.appendChild(tt);
      head.appendChild(
        ib('panel-close', ctx.icon('close'), U.close, function () {
          ctx.set({ panel: null, focus: S.opener || 'composer' });
        })
      );
      box.appendChild(head);
      var body = el('div', 'ch-panel-body');
      body.setAttribute('data-scroll', P.k === 'thread' ? 'thread' : 'panel');

      if (P.k === 'thread') {
        var m = msg(P.id);
        if (!m) return null;
        box.setAttribute('aria-label', U.thread);
        tt.appendChild(el('strong', null, U.thread));
        tt.appendChild(el('small', null, title(m.c)));
        body.appendChild(row(m, false, 't'));
        body.appendChild(el('div', 'ch-sepline', plural(T.plural.replies, m.th.length)));
        var prev = null;
        m.th.forEach(function (t) {
          var rr = el('div', 'ch-msg');
          var cont = prev && prev.w === t.w && t.t - prev.t <= 5;
          if (cont) rr.setAttribute('data-cont', 'true');
          if (t.live && !SEEN['msg-' + t.id]) rr.setAttribute('data-new', 'true');
          if (t.live) shown['msg-' + t.id] = true;
          var g = el('div', 'ch-gut');
          if (cont) g.appendChild(el('time', 'ch-gut-time', clock(t.t).replace(/\s.*$/, '')));
          else g.appendChild(avatar(t.w));
          rr.appendChild(g);
          var bd = el('div', 'ch-body');
          if (!cont) {
            var meta = el('div', 'ch-meta');
            meta.appendChild(el('span', 'ch-who', full(t.w)));
            var tm = el('time', null, clock(t.t));
            tm.setAttribute('title', when(t.d, t.t));
            meta.appendChild(tm);
            bd.appendChild(meta);
          }
          var tx = el('div', 'ch-text');
          rich(tx, t.x != null ? t.x : T.msgs[t.k], t.x == null);
          bd.appendChild(tx);
          rr.appendChild(bd);
          body.appendChild(rr);
          prev = t;
        });
        box.appendChild(body);
        box.appendChild(threadComposer(m));
      } else if (P.k === 'members') {
        var list = membersOf(S.cur);
        box.setAttribute('aria-label', fill(U.membersOf, { name: title(S.cur) }));
        tt.appendChild(el('strong', null, fill(U.membersOf, { name: title(S.cur) })));
        tt.appendChild(el('small', null, plural(T.plural.members, list.length)));
        var fb = el('label', 'ch-panel-find');
        fb.appendChild(ctx.icon('search'));
        var fi = el('input');
        fi.type = 'search';
        fi.value = S.memQ;
        fi.placeholder = U.findMember;
        fi.setAttribute('aria-label', U.findMember);
        fi.setAttribute('data-k', 'mem-q');
        keyed['mem-q'] = fi;
        fi.addEventListener('input', function () {
          ctx.set({ memQ: fi.value });
        });
        fb.appendChild(fi);
        body.appendChild(fb);
        var q = norm(S.memQ.trim());
        list
          .filter(function (p) {
            return !q || norm(full(p)).indexOf(q) !== -1 || norm(T.people[p][3]).indexOf(q) !== -1;
          })
          .forEach(function (p) {
            var it = b('ch-person', 'mem-' + p, null, function () {
              if (p === ME) {
                ctx.set({ focus: 'mem-' + p });
                toast('profile');
              } else openConv('dm' + p);
            });
            it.appendChild(avatar(p, null, true));
            var tx = el('span');
            tx.appendChild(el('strong', null, full(p) + (p === ME ? ' (' + U.you + ')' : '')));
            tx.appendChild(el('small', null, U.status[presenceOf(p)] + ' · ' + T.people[p][3]));
            it.appendChild(tx);
            body.appendChild(it);
          });
        box.appendChild(body);
        var foot = el('div', 'ch-panel-foot');
        var add = b('ch-alt', 'add-people', null, function () {
          ctx.set({ focus: 'add-people' });
          toast('people', { c: S.cur });
        });
        add.appendChild(ctx.icon('plus'));
        add.appendChild(el('span', null, U.addPeople));
        foot.appendChild(add);
        box.appendChild(foot);
      } else {
        var pinned = msgsIn(S.cur).filter(function (x) {
          return x.pin;
        });
        box.setAttribute('aria-label', U.pins);
        tt.appendChild(el('strong', null, U.pins));
        tt.appendChild(el('small', null, title(S.cur)));
        if (!pinned.length) {
          var em = el('div', 'ch-empty');
          em.appendChild(glyph('pin'));
          em.appendChild(el('strong', null, U.noPins[0]));
          em.appendChild(el('p', null, U.noPins[1]));
          body.appendChild(em);
        }
        pinned.forEach(function (x) {
          var it = b('ch-pinitem', 'pin-' + x.id, null, function () {
            jumpTo(x, 'pin-' + x.id);
          });
          var top = el('span');
          top.appendChild(el('strong', null, full(x.w)));
          top.appendChild(el('small', null, when(x.d, x.t)));
          it.appendChild(top);
          var p = el('p');
          plain(p, flat(textOf(x)) || (x.f != null ? FILES[x.f].n : x.poll ? pollQ(x) : ''), sampleOf(x));
          it.appendChild(p);
          body.appendChild(it);
        });
        box.appendChild(body);
      }
      return box;
    }

    function threadComposer(m) {
      var wrap = el('div', 'ch-compose-wrap');
      var box = el('div', 'ch-compose');
      var ta = el('textarea');
      ta.value = S.tdraft;
      ta.rows = Math.min(5, Math.max(1, S.tdraft.split('\n').length));
      ta.placeholder = U.replyPh;
      ta.setAttribute('aria-label', U.replyPh);
      ta.setAttribute('data-k', 'thread-input');
      keyed['thread-input'] = ta;
      function sendReply() {
        var v = ta.value.trim();
        if (!v) return;
        var id = S.nextId;
        update(m.id, function (c) {
          c.th.push({ id: id, k: null, x: tokens(v), w: ME, d: 2, t: NOW + S.tick, live: true });
        });
        ctx.set({ nextId: id + 1, tick: S.tick + 1, tdraft: '', tjump: 'end', focus: 'thread-input' });
      }
      ta.addEventListener('input', function () {
        ctx.keep({ tdraft: ta.value });
        ta.rows = Math.min(5, Math.max(1, ta.value.split('\n').length));
        if (keyed['thread-send']) keyed['thread-send'].disabled = !ta.value.trim();
      });
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          sendReply();
        }
      });
      box.appendChild(ta);
      var bar = el('div', 'ch-bar');
      bar.appendChild(el('span', 'ch-grow'));
      var sk = ib('thread-send', 'send', U.send, sendReply, null, 'ch-send');
      sk.disabled = !S.tdraft.trim();
      keyed['thread-send'] = sk;
      bar.appendChild(sk);
      box.appendChild(bar);
      wrap.appendChild(box);
      return wrap;
    }

    /* ---------- search, mentions, threads ---------- */

    function searchView(box) {
      box.setAttribute('aria-label', U.searchTitle);
      var head = el('div', 'ch-view-head');
      head.appendChild(ib('search-back', ctx.icon('arrow'), U.closeSearch, closeSearch, null, 'ch-ib ch-back-always'));
      var fld = el('div', 'ch-sv-field');
      fld.appendChild(ctx.icon('search'));
      var inp = el('input');
      inp.type = 'search';
      inp.value = S.sq;
      inp.placeholder = U.searchPh;
      inp.setAttribute('aria-label', U.searchPh);
      inp.setAttribute('data-k', 'sq');
      keyed.sq = inp;
      inp.addEventListener('input', function () {
        ctx.set({ sq: inp.value });
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var first = box.querySelector('.ch-res');
          if (first) first.click();
        }
      });
      fld.appendChild(inp);
      if (S.sq)
        fld.appendChild(
          ib('sq-clear', ctx.icon('close'), U.clear, function () {
            ctx.set({ sq: '', focus: 'sq' });
          })
        );
      head.appendChild(fld);
      box.appendChild(head);

      var filters = el('div', 'ch-filters');
      function filter(k, label, options, current, on) {
        var f = el('div', 'ch-filter');
        if (current) f.setAttribute('data-on', 'true');
        var l = el('label', null, label);
        l.setAttribute('for', 'ch-' + k);
        f.appendChild(l);
        var s = el('select');
        s.id = 'ch-' + k;
        s.setAttribute('data-k', k);
        keyed[k] = s;
        options.forEach(function (o) {
          var op = el('option', null, o[1]);
          op.value = o[0];
          if (o[0] === String(current)) op.selected = true;
          s.appendChild(op);
        });
        s.addEventListener('change', function () {
          on(s.value);
        });
        f.appendChild(s);
        filters.appendChild(f);
      }
      filter(
        'sf-from',
        U.from,
        [['-1', U.anyone]].concat(
          [0, 1, 2, 3, 4, 5, BOT, DEPLOY].map(function (p) {
            return [String(p), p === ME ? full(p) + ' (' + U.you + ')' : full(p)];
          })
        ),
        S.sfrom >= 0 ? S.sfrom : '-1',
        function (v) {
          ctx.set({ sfrom: Number(v), focus: 'sf-from' });
        }
      );
      var convs = S.joined
        .filter(function (id) {
          return allChannels().indexOf(id) !== -1;
        })
        .concat(DMS, APPS);
      filter(
        'sf-in',
        U.in,
        [['', U.anywhere]].concat(
          convs.map(function (id) {
            return [id, title(id)];
          })
        ),
        S.sin,
        function (v) {
          ctx.set({ sin: v, focus: 'sf-in' });
        }
      );
      filter(
        'sf-has',
        U.has,
        HAS.map(function (h, i) {
          return [String(i), U.hasOpts[i]];
        }),
        S.shas ? S.shas : '0',
        function (v) {
          ctx.set({ shas: Number(v), focus: 'sf-has' });
        }
      );
      box.appendChild(filters);

      var res = el('div', 'ch-results');
      res.setAttribute('data-scroll', 'results');
      var q = norm(S.sq.trim());
      var active = q || S.sfrom >= 0 || S.sin || S.shas;
      if (!active) {
        var lead = el('div', 'ch-empty');
        lead.appendChild(ctx.icon('search'));
        lead.appendChild(el('strong', null, U.searchLead[0]));
        lead.appendChild(el('p', null, U.searchLead[1]));
        res.appendChild(lead);
      } else {
        var found = S.msgs
          .filter(function (m) {
            if (!visible(m.c) || m.sys || m.eph) return false;
            if (S.sfrom >= 0 && m.w !== S.sfrom) return false;
            if (S.sin && m.c !== S.sin) return false;
            if (S.shas === 1 && m.f == null) return false;
            if (S.shas === 2 && !hasLink(m)) return false;
            return !q || norm(searchText(m)).indexOf(q) !== -1;
          })
          .reverse();
        var cnt = el('div', 'ch-res-count', plural(T.plural.results, found.length));
        cnt.setAttribute('role', 'status');
        res.appendChild(cnt);
        if (!found.length) {
          var none = el('div', 'ch-empty');
          none.appendChild(ctx.icon('search'));
          none.appendChild(el('strong', null, U.noResults[0]));
          none.appendChild(el('p', null, U.noResults[1]));
          res.appendChild(none);
        }
        found.forEach(function (m) {
          res.appendChild(resultItem('res-' + m.id, m, q));
        });
      }
      box.appendChild(res);
    }

    function resultItem(k, m, q, unread) {
      var it = b('ch-res', k, null, function () {
        if (S.view === 'threads') openThread(m.id, null);
        else jumpTo(m, k);
      });
      it.appendChild(avatar(m.w));
      var top = el('span', 'ch-res-top');
      top.appendChild(el('strong', null, full(m.w)));
      var where = el('span', 'ch-res-where');
      if (isDm(m.c)) {
        if (m.w !== dmWho(m.c)) where.appendChild(el('span', null, full(dmWho(m.c))));
      } else {
        where.appendChild(glyph(chan(m.c).priv ? 'lock' : 'hash'));
        where.appendChild(el('span', null, chan(m.c).name));
      }
      top.appendChild(where);
      top.appendChild(el('small', null, when(m.d, m.t)));
      if (unread) top.appendChild(el('span', 'ch-badge', '•'));
      it.appendChild(top);
      var text = flat(textOf(m));
      if (text) {
        var p = el('p');
        marked(p, text, q, sampleOf(m));
        it.appendChild(p);
      }
      if (m.poll) {
        var pq = el('p');
        marked(pq, pollQ(m) + ' · ' + pollOpts(m).join(' · '), q, m.poll.k != null);
        it.appendChild(pq);
      }
      if (m.l != null && q) {
        var lk = el('span', 'ch-res-file');
        lk.appendChild(glyph('link'));
        var lt = el('span');
        marked(lt, T.links[m.l][1], q, true);
        lk.appendChild(lt);
        it.appendChild(lk);
      }
      if (m.f != null) {
        var fl = el('span', 'ch-res-file');
        fl.appendChild(glyph('file'));
        var fn = el('bdi');
        marked(fn, FILES[m.f].n, q, false);
        fl.appendChild(fn);
        it.appendChild(fl);
      }
      return it;
    }

    function listView(box) {
      var v = S.view;
      box.setAttribute('aria-label', v === 'mentions' ? U.mentions : U.threads);
      var head = el('div', 'ch-view-head');
      head.appendChild(backKey());
      head.appendChild(el('h2', null, v === 'mentions' ? U.mentions : U.threads));
      box.appendChild(head);
      var res = el('div', 'ch-results');
      res.setAttribute('data-scroll', 'list-' + v);
      res.appendChild(el('p', 'ch-view-lead', v === 'mentions' ? U.mentionsLead : U.threadsLead));
      var list = S.msgs.filter(function (m) {
        if (!visible(m.c) || m.sys) return false;
        return v === 'mentions' ? m.w !== ME && mentionsMe(m) : m.th.length > 0;
      });
      if (v === 'threads')
        list.sort(function (a, z) {
          var la = a.th[a.th.length - 1];
          var lz = z.th[z.th.length - 1];
          return lz.d * 1440 + lz.t - (la.d * 1440 + la.t);
        });
      else list.reverse();
      if (!list.length) {
        var em = el('div', 'ch-empty');
        em.appendChild(glyph('at'));
        em.appendChild(el('strong', null, U.mentionsNone));
        res.appendChild(em);
      }
      list.forEach(function (m) {
        var it = resultItem((v === 'mentions' ? 'mention-' : 'tv-') + m.id, m, '', v === 'mentions' && m.u);
        if (v === 'threads') {
          var last = m.th[m.th.length - 1];
          var lr = el('span', 'ch-res-file');
          lr.appendChild(glyph('thread'));
          var lt = el('span');
          plain(lt, plural(T.plural.replies, m.th.length) + ' · ' + short(last.w) + ': ', false);
          var lx = el('span');
          plain(lx, flat(last.x != null ? last.x : T.msgs[last.k]), last.x == null);
          lt.appendChild(lx);
          lr.appendChild(lt);
          it.appendChild(lr);
        }
        res.appendChild(it);
      });
      box.appendChild(res);
    }

    /* ---------- dialogs and the toast (in the layer over the window) ---------- */

    function modal(titleText, k, role) {
      var wrap = still(el('div', 'ch-veil ch-modal-wrap'), 'dlg-' + k);
      wrap.addEventListener('click', function (e) {
        if (e.target === wrap) ctx.set({ dialog: null, cerr: null, perr: {}, focus: S.opener || 'composer' });
      });
      var m = el('div', 'ch-modal');
      m.setAttribute('role', role || 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'ch-dlg-title');
      m.setAttribute('data-scroll', 'dlg-' + k);
      var head = el('div', 'ch-modal-head');
      var h = el('h3', null, titleText);
      h.id = 'ch-dlg-title';
      head.appendChild(h);
      head.appendChild(
        ib('dlg-close', ctx.icon('close'), U.close, function () {
          ctx.set({ dialog: null, cerr: null, perr: {}, focus: S.opener || 'composer' });
        })
      );
      m.appendChild(head);
      wrap.appendChild(m);
      trap(m);
      ctx.layer.appendChild(wrap);
      return m;
    }
    function dialogKeys(box, go) {
      var a = el('div', 'ch-modal-actions');
      a.appendChild(
        b('ch-alt', 'dlg-cancel', U.cancel, function () {
          ctx.set({ dialog: null, cerr: null, perr: {}, focus: S.opener || 'composer' });
        })
      );
      a.appendChild(go);
      box.appendChild(a);
    }
    function input(k, value, onInput, placeholder, cls) {
      var n = el('input', cls || 'ch-input');
      n.type = 'text';
      n.value = value;
      n.setAttribute('data-k', k);
      n.id = 'ch-f-' + k;
      keyed[k] = n;
      if (placeholder) n.placeholder = placeholder;
      n.addEventListener('input', function () {
        onInput(n.value);
      });
      return n;
    }

    if (S.dialog === 'browse') {
      var bm = modal(U.browseTitle, 'browse');
      var bf = el('label', 'ch-panel-find');
      bf.appendChild(ctx.icon('search'));
      var bq = el('input');
      bq.type = 'search';
      bq.value = S.bq;
      bq.placeholder = U.browseFind;
      bq.setAttribute('aria-label', U.browseFind);
      bq.setAttribute('data-k', 'bq');
      keyed.bq = bq;
      bq.addEventListener('input', function () {
        ctx.set({ bq: bq.value });
      });
      bf.appendChild(bq);
      bm.appendChild(bf);
      var bl = el('div', 'ch-browse');
      bl.setAttribute('data-scroll', 'browse');
      var bqq = norm(S.bq.trim());
      var shownCh = allChannels()
        .filter(function (id) {
          var c = chan(id);
          if (c.priv && !joined(id)) return false;
          return !bqq || norm(c.name).indexOf(bqq) !== -1 || norm(c.topic).indexOf(bqq) !== -1;
        })
        .sort(function (a, z) {
          return (joined(a) ? 1 : 0) - (joined(z) ? 1 : 0) || allChannels().indexOf(a) - allChannels().indexOf(z);
        });
      if (!shownCh.length) bl.appendChild(el('p', 'ch-view-lead', U.browseNone));
      shownCh.forEach(function (id) {
        var c = chan(id);
        var j = joined(id);
        var rowx = el('div', 'ch-brow');
        var mainx = el('div', 'ch-brow-main');
        var nm = el('span', 'ch-brow-name');
        nm.appendChild(glyph(c.priv ? 'lock' : 'hash'));
        nm.appendChild(el('span', null, c.name));
        if (j) {
          var ok = el('span', 'ch-ok');
          ok.appendChild(glyph('tick'));
          ok.appendChild(el('span', null, U.joinedTag));
          nm.appendChild(ok);
        }
        if (c.priv) nm.appendChild(el('span', 'ch-tag', U.privTag));
        mainx.appendChild(nm);
        var sm = el('small');
        plain(sm, plural(T.plural.members, membersOf(id).length) + ' · ' + (c.topic || U.noTopic), c.sample);
        mainx.appendChild(sm);
        rowx.appendChild(mainx);
        if (j)
          rowx.appendChild(
            b(
              'ch-alt',
              'bopen-' + id,
              U.open,
              function () {
                ctx.set({ dialog: null });
                openConv(id);
              },
              { 'aria-label': fill(U.openName, { name: title(id) }) }
            )
          );
        else {
          var jb = primary(U.join, 'bjoin-' + id, function () {
            join(id);
          });
          jb.setAttribute('aria-label', fill(U.joinName, { name: title(id) }));
          rowx.appendChild(jb);
        }
        bl.appendChild(rowx);
      });
      bm.appendChild(bl);
      var bc = b('ch-link-btn', 'b-create', null, function () {
        openCreate('more-channels');
      });
      bc.appendChild(ctx.icon('plus'));
      bc.appendChild(el('span', null, U.createChannel));
      bm.appendChild(bc);
    }

    if (S.dialog === 'create') {
      var cm = modal(U.createTitle, 'create');
      cm.appendChild(el('p', null, U.createLead));
      var d = S.cdraft;
      var nf = el('div', 'ch-field');
      var nl = el('label', null, U.name);
      nl.setAttribute('for', 'ch-f-cname');
      nf.appendChild(nl);
      var pre = el('div', 'ch-prefix');
      if (S.cerr) pre.setAttribute('data-invalid', 'true');
      pre.appendChild(glyph(d.priv ? 'lock' : 'hash'));
      var left;
      var ni = input(
        'cname',
        d.name,
        function (v) {
          if (S.cerr) {
            ctx.set(function (s) {
              s.cdraft = Object.assign({}, s.cdraft, { name: v });
              s.cerr = validName(v);
            });
          } else {
            ctx.keep(function (s) {
              s.cdraft = Object.assign({}, s.cdraft, { name: v });
            });
            left.textContent = fill(U.left, { n: ctx.num(Math.max(0, LIMIT - v.trim().length)) });
          }
        },
        null
      );
      ni.className = '';
      ni.setAttribute('maxlength', String(LIMIT + 8));
      ni.setAttribute('autocomplete', 'off');
      ni.setAttribute('aria-describedby', 'ch-cname-hint');
      if (S.cerr) ni.setAttribute('aria-invalid', 'true');
      ni.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          create();
        }
      });
      pre.appendChild(ni);
      nf.appendChild(pre);
      var hr = el('div', 'ch-field-row');
      var hint = el(
        'span',
        S.cerr ? 'ch-error' : null,
        S.cerr ? fill(U.errors[S.cerr], { n: ctx.num(LIMIT) }) : U.nameHint
      );
      hint.id = 'ch-cname-hint';
      if (S.cerr) hint.setAttribute('role', 'alert');
      hr.appendChild(hint);
      left = el('span', null, fill(U.left, { n: ctx.num(Math.max(0, LIMIT - d.name.trim().length)) }));
      left.setAttribute('aria-hidden', 'true');
      hr.appendChild(left);
      nf.appendChild(hr);
      cm.appendChild(nf);
      var df = el('div', 'ch-field');
      var dl = el('label', null, U.desc);
      dl.setAttribute('for', 'ch-f-cdesc');
      df.appendChild(dl);
      var dta = el('textarea', 'ch-input');
      dta.id = 'ch-f-cdesc';
      dta.value = d.desc;
      dta.rows = 2;
      dta.placeholder = U.descPh;
      dta.setAttribute('data-k', 'cdesc');
      keyed.cdesc = dta;
      dta.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.cdraft = Object.assign({}, s.cdraft, { desc: dta.value });
        });
      });
      df.appendChild(dta);
      cm.appendChild(df);
      var sw = el('div', 'ch-switch-row');
      var swt = el('span');
      var swl = el('span', 'ch-label', U.priv);
      swl.id = 'ch-priv-label';
      swt.appendChild(swl);
      var swd = el('small', null, d.priv ? U.privOn : U.privOff);
      swd.id = 'ch-priv-desc';
      swt.appendChild(swd);
      sw.appendChild(swt);
      sw.appendChild(
        b(
          'ch-switch',
          'cpriv',
          null,
          function () {
            ctx.set(function (s) {
              s.cdraft = Object.assign({}, s.cdraft, { priv: !s.cdraft.priv });
              s.focus = 'cpriv';
            });
          },
          {
            role: 'switch',
            'aria-checked': String(!!d.priv),
            'aria-labelledby': 'ch-priv-label',
            'aria-describedby': 'ch-priv-desc'
          }
        )
      );
      cm.appendChild(sw);
      dialogKeys(cm, primary(U.create, 'c-create', create));
    }

    if (S.dialog === 'poll') {
      var pm = modal(U.pollTitle, 'poll');
      var pd = S.pdraft;
      var qf = el('div', 'ch-field');
      var ql = el('label', null, U.pollQ);
      ql.setAttribute('for', 'ch-f-pq');
      qf.appendChild(ql);
      var qi = input(
        'pq',
        pd.q,
        function (v) {
          ctx.keep(function (s) {
            s.pdraft = Object.assign({}, s.pdraft, { q: v });
          });
        },
        U.pollQPh
      );
      if (S.perr.q) {
        qi.setAttribute('aria-invalid', 'true');
        qi.setAttribute('aria-describedby', 'ch-pq-e');
      }
      qf.appendChild(qi);
      if (S.perr.q) {
        var qe = el('span', 'ch-error', U.pollErrors.q);
        qe.id = 'ch-pq-e';
        qf.appendChild(qe);
      }
      pm.appendChild(qf);
      var of = el('div', 'ch-field');
      var ops = el('div', 'ch-opts');
      pd.o.forEach(function (o, i) {
        var orow = el('div', 'ch-opt-row');
        var oi = input(
          'po-' + i,
          o,
          function (v) {
            ctx.keep(function (s) {
              var list = s.pdraft.o.slice();
              list[i] = v;
              s.pdraft = Object.assign({}, s.pdraft, { o: list });
            });
          },
          fill(U.pollOpt, { n: ctx.num(i + 1) })
        );
        oi.setAttribute('aria-label', fill(U.pollOpt, { n: ctx.num(i + 1) }));
        if (S.perr.o && !o.trim()) oi.setAttribute('aria-invalid', 'true');
        oi.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            postPoll();
          }
        });
        orow.appendChild(oi);
        if (pd.o.length > 2)
          orow.appendChild(
            ib('po-x-' + i, ctx.icon('close'), fill(U.removeOpt, { n: ctx.num(i + 1) }), function () {
              ctx.set(function (s) {
                var list = s.pdraft.o.slice();
                list.splice(i, 1);
                s.pdraft = Object.assign({}, s.pdraft, { o: list });
                s.focus = 'po-' + Math.max(0, i - 1);
              });
            })
          );
        ops.appendChild(orow);
      });
      of.appendChild(ops);
      if (S.perr.o) {
        var oe = el('span', 'ch-error', U.pollErrors.o);
        oe.setAttribute('role', 'alert');
        of.appendChild(oe);
      }
      if (pd.o.length < 4) {
        var addo = b('ch-link-btn', 'po-add', null, function () {
          ctx.set(function (s) {
            s.pdraft = Object.assign({}, s.pdraft, { o: s.pdraft.o.concat(['']) });
            s.focus = 'po-' + (s.pdraft.o.length - 1);
          });
        });
        addo.appendChild(ctx.icon('plus'));
        addo.appendChild(el('span', null, U.addOpt));
        of.appendChild(addo);
      }
      pm.appendChild(of);
      qi.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          postPoll();
        }
      });
      dialogKeys(pm, primary(U.pollCreate, 'p-create', postPoll));
    }

    if (S.dialog === 'delete') {
      var dm2 = modal(U.deleteTitle, 'delete', 'alertdialog');
      dm2.appendChild(el('p', null, U.deleteText));
      var target = msg(S.target);
      if (target && textOf(target)) {
        var qt = el('div', 'ch-text ch-quote');
        rich(qt, textOf(target), sampleOf(target));
        dm2.appendChild(qt);
      }
      var yes = b('ch-danger', 'del-yes', null, doDelete);
      yes.appendChild(glyph('trash'));
      yes.appendChild(el('span', null, U.deleteYes));
      dialogKeys(dm2, yes);
    }

    /* ---------- the shell: palette, shortcuts, messages, keys ---------- */

    // The palette: search the messages for what is typed (Enter), jump to a conversation, open a view or an action.
    var commands = [
      {
        id: 'search',
        any: true,
        group: U.palSearch,
        icon: 'search',
        label: function (q) {
          return q ? fill(U.searchFor, { q: q }) : U.searchMsgs;
        },
        run: function (q) {
          openSearch('', 'find', q);
        }
      }
    ];
    var joinedNow = S.joined.filter(function (id) {
      return allChannels().indexOf(id) !== -1;
    });
    joinedNow.concat(DMS, APPS).forEach(function (id) {
      var dm = isDm(id);
      var c = dm ? null : chan(id);
      commands.push({
        id: 'go-' + id,
        group: U.palConvs,
        lead: dm ? avatar(dmWho(id), 's', true) : glyph(c.priv ? 'lock' : 'hash'),
        label: dm ? full(dmWho(id)) : c.name,
        keywords: [title(id)],
        run: function () {
          openConv(id);
        }
      });
    });
    [
      [
        'threads',
        glyph('thread'),
        U.threads,
        function () {
          openView('threads');
        }
      ],
      [
        'mentions',
        glyph('at'),
        U.mentions,
        function () {
          openView('mentions');
        }
      ],
      [
        'create',
        null,
        U.createChannel,
        function () {
          openCreate('find');
        }
      ],
      [
        'browse',
        glyph('hash'),
        U.browse,
        function () {
          openBrowse('find');
        }
      ]
    ].forEach(function (a) {
      commands.push({ id: a[0], group: U.palActs, lead: a[1] || undefined, icon: 'plus', label: a[2], run: a[3] });
    });
    // The shortcuts dialog lists the example's keys (the shell adds the palette's, «?» and Esc).
    var keyList = U.keyList
      .filter(function (k) {
        return k[0] !== 'Esc' && (k[0] !== U.keys || SP.palette !== 'on');
      })
      .map(function (k) {
        return { keys: k[0] === '↑' ? [k[0]] : k[0].split(' '), label: k[1] };
      });
    shell.attach(app, {
      commands: commands,
      shortcuts: keyList,
      search: { label: fill(U.search, { ws: T.ws[S.ws] }) },
      onKey: onKey
    });

    /* ---------- after the drawing is on screen ---------- */

    if (ctx.live) {
      var layer = ctx.layer;
      Promise.resolve().then(function () {
        if (!layer.isConnected) return;
        SHOWN = shown;
        Object.keys(shown).forEach(function (k) {
          if (k.indexOf('msg-') === 0) SEEN[k] = true;
        });
        VIEW.screen = S.screen;
        var rootNode = layer.getRootNode();
        var pn = rootNode.querySelector('[data-scroll="msgs"]');
        VIEW.pane = pn;
        if (S.jump != null && pn) {
          if (S.jump === 'end') pn.scrollTop = pn.scrollHeight;
          else {
            var n = pn.querySelector('[data-msg="' + S.jump + '"]');
            if (n)
              pn.scrollTop = Math.max(
                0,
                n.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - pn.clientHeight / 3
              );
          }
        }
        S.jump = null;
        var tp = rootNode.querySelector('[data-scroll="thread"]');
        if (S.tjump && tp) tp.scrollTop = tp.scrollHeight;
        S.tjump = null;
        if (S.focus) {
          var want = S.focus;
          S.focus = null;
          var f = rootNode.querySelector('[data-k="' + want + '"]');
          if (f) {
            f.focus({ preventScroll: true });
            if (want === 'edit-input' && f.setSelectionRange) f.setSelectionRange(f.value.length, f.value.length);
          }
        }
        if (S.caretAt != null) {
          var ta = rootNode.querySelector('[data-k="composer"]');
          if (ta) {
            ta.focus({ preventScroll: true });
            ta.setSelectionRange(S.caretAt, S.caretAt);
          }
          S.caretAt = null;
        }
      });
    }

    return app;
  }

  // The «Screens» panel (catalog plan, phase 2): the example moved to a screen of a blueprint. What was open (a menu,
  // a dialog, a panel, the suggestions, an edit) closes first. The screens it draws:
  //   conversation   (assistant, blueprints/assistant.js) the chat with the assistant (Rafiq), opened with a question
  //                  of the user's and his answer.
  //   groups         (community, blueprints/community.js) the channel browser: search, join, open, create.
  //   channel        (community) the «general» channel, read: its topic, members, pinned reminder and messages.
  //   post           (community) the launch plan post in «launch», its thread of replies open beside it from the top.
  //   messages       (community) the direct conversation with Faisal.
  //   notifications  (community) the mentions list, newest first.
  // Returns false for a screen the example does not draw.
  var SCREENS = ['conversation', 'groups', 'channel', 'post', 'messages', 'notifications'];
  var POST = 2; // the launch plan, with two replies in its thread
  var ASK = {
    ar: ['ذكّرني بمراجعة الشاشات غدًا.', 'مراجعة الشاشات'],
    en: ['Remind me to review the screens tomorrow.', 'review the screens']
  };
  function readAll(s, id) {
    s.msgs = s.msgs.map(function (m) {
      return m.c === id && (m.u || m.mu) ? Object.assign({}, m, { u: false, mu: false }) : m;
    });
  }
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    s.pop = null;
    s.popUp = false;
    s.addMenu = false;
    s.dialog = null;
    s.target = null;
    s.panel = null;
    s.ac = null;
    s.editing = null;
    s.back = null;
    s.flash = null;
    s.focus = null;
    s.opener = null;
    s.view = 'conv';
    s.screen = 'chat';
    s.newLine = null;
    s.jump = 'end';
    s.tjump = null;
    if (screen === 'groups') {
      // The channel browser over the side column (over «launch» on a wide preview).
      s.cur = 'launch';
      s.screen = 'list';
      s.dialog = 'browse';
      s.bq = '';
      return true;
    }
    if (screen === 'channel') {
      s.cur = 'general';
      readAll(s, 'general');
      return true;
    }
    if (screen === 'post') {
      s.cur = 'launch';
      readAll(s, 'launch');
      s.panel = { k: 'thread', id: POST };
      s.jump = POST;
      return true;
    }
    if (screen === 'messages') {
      s.cur = 'dm1';
      readAll(s, 'dm1');
      return true;
    }
    if (screen === 'notifications') {
      // As the «Mentions» key does: the list opens and the mention badge clears (unread rows stay marked).
      s.view = 'mentions';
      s.msgs = s.msgs.map(function (m) {
        return m.mu ? Object.assign({}, m, { mu: false }) : m;
      });
      return true;
    }
    var ask = ASK[opts && opts.lang === 'en' ? 'en' : 'ar'];
    s.cur = 'dm6';
    readAll(s, 'dm6');
    var asked = s.msgs.some(function (m) {
      return m.c === 'dm6' && m.bt === 'remind';
    });
    if (!asked) {
      var base = { c: 'dm6', d: 2, k: null, e: false, pin: false, u: false, mu: false, f: null, l: null };
      var rest = { code: null, poll: null, r: [], th: [], sys: null, eph: false, live: false, rp: null };
      s.msgs = s.msgs.concat([
        Object.assign({ id: s.nextId, w: ME, t: NOW + s.tick, x: ask[0], bt: null, arg: null }, base, rest),
        Object.assign({ id: s.nextId + 1, w: BOT, t: NOW + s.tick + 1, x: null, bt: 'remind', arg: ask[1] }, base, rest)
      ]);
      s.nextId += 2;
      s.tick += 2;
    }
    return true;
  }

  H.scenes.chat = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
