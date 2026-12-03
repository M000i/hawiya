/*
 * Preview scene: an email web app that works (owner's request, 2026-11-30: five examples per project type, «as if it
 * were a real experience», with most of what a mail app has). Browser: window.Hawiya.scenes.mail. The product is
 * «Mirsal»; the mailbox is Noura's, a product manager at a company in Riyadh: work and family mail, a newsletter,
 * receipts, a flight booking and a meeting invitation.
 *
 * - The side column: «compose», the folders (Inbox with its unread count, Starred, Snoozed, Sent, Drafts, Scheduled
 *   while something waits, Spam, Trash), the labels with their colours (a new label, its name checked), the storage
 *   meter. It folds to its icons, and is a drawer on a narrow preview.
 * - The list: the Primary, Updates and Promotions tabs with their counts; each row has the sender's initial, the
 *   subject, a line of the text, the time, the attachments, a star and the importance mark; actions on hover (archive,
 *   delete, read or unread, snooze with its times); ticks with «select all» and bulk actions (archive, delete, label,
 *   read) with undo; search as typed with chips (from, has attachment, unread); sort and density; a refresh that
 *   brings new mail; «all caught up» when a folder is empty.
 * - Reading: a reading pane beside the list on a wide preview, a view of its own on a narrow one; a conversation
 *   folded but for its last message; attachments as cards with a preview (a picture drawn in CSS, a PDF page drawn
 *   with lines); the invitation's Yes / Maybe / No; the flight's check-in and boarding pass; a receipt; suggested
 *   replies; reply, reply all and forward in an inline composer; «unsubscribe» on newsletters asks first.
 * - Compose: a window at the bottom end corner (minimise, full size, a close that offers to keep a draft), addresses
 *   as chips with suggestions from the contacts and a check of each address, Cc and Bcc, a formatting bar, files with
 *   an upload progress, scheduled sending, and «send» with an undo for five seconds; the message then shows in Sent.
 * - Keyboard: j and k move, o opens, e archives, # deletes, r replies, c composes, / searches, ? lists them all.
 *   Settings: the signature, the vacation responder with its dates, the undo period, suggested replies, shortcuts.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties, only
 * the identity's CSS variables. The state (scene.start) holds ids, flags and what the user typed, never language
 * text. Today is Tuesday 1 December 2026, 10:24 in the morning, in this example.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var NOW = [10, 24];
  var TONES = ['primary', 'secondary', 'success', 'warning', 'info', 'danger'];
  // The contacts: [address, tone of the initial]; the names are in TEXT.people, in the same order. 0 is Noura.
  var CONTACTS = [
    ['noura@rawasi.sa', 0],
    ['faisal@rawasi.sa', 1],
    ['reem@rawasi.sa', 3],
    ['majed@rawasi.sa', 4],
    ['abdullah@namaa.sa', 2],
    ['sara.alharbi@mirsal.com', 5],
    ['no-reply@oasisair.com', 4],
    ['orders@baitalqahwa.sa', 3],
    ['hello@productweek.news', 1],
    ['people@rawasi.sa', 2],
    ['billing@sahaba.cloud', 4],
    ['offers@oasismarket.sa', 3],
    ['learn@rowad.academy', 1],
    ['winner@prize-claims.top', 5],
    ['lama@rawasi.sa', 2],
    ['omar.k@mirsal.com', 0]
  ];
  var FOLDERS = ['inbox', 'starred', 'snoozed', 'sent', 'drafts', 'scheduled', 'spam', 'trash'];
  var CATS = ['primary', 'updates', 'promos'];
  var LABELS = [
    ['work', 0],
    ['personal', 2],
    ['clients', 3],
    ['receipts', 4],
    ['travel', 1]
  ];
  // Attachments: [file name, kind, size in KB, picture].
  var FILES = [
    ['Q1-launch-plan.pdf', 'pdf', 842, 0],
    ['invite.ics', 'cal', 2, 0],
    ['home-v3.png', 'img', 1420, 'ui'],
    ['onboarding-v2.png', 'img', 980, 'intro'],
    ['e-ticket-K7Q2MX.pdf', 'pdf', 210, 1],
    ['quote-2026-114.pdf', 'pdf', 356, 2],
    ['invoice-NOV-2026.pdf', 'pdf', 128, 3],
    ['alula-1.jpg', 'img', 2650, 'land']
  ];
  // What the «attach» menu offers as recent files.
  var PICKS = [
    ['budget-2027.xlsx', 'sheet', 96, 0],
    ['team-photo.jpg', 'img', 3100, 'land'],
    ['meeting-notes.pdf', 'pdf', 64, 4]
  ];
  // Conversations: [category, folder, unread, starred, important, labels, kind, messages]; a message is
  // [from, days ago, hour, minute, to, cc, files], the people by their index in CONTACTS, the files in FILES.
  var THREADS = [
    [
      'primary',
      'inbox',
      true,
      false,
      true,
      ['work'],
      null,
      [
        [1, 2, 10, 20, [0, 2], [], []],
        [0, 2, 11, 5, [1, 2], [], []],
        [2, 1, 14, 30, [1, 0], [], []],
        [1, 0, 9, 12, [0, 2], [], [0]]
      ]
    ],
    ['primary', 'inbox', true, false, true, ['work'], 'invite', [[1, 0, 8, 30, [0, 2, 3], [], [1]]]],
    ['primary', 'inbox', true, false, false, ['work'], null, [[2, 0, 8, 5, [0], [], [2, 3]]]],
    ['updates', 'inbox', true, false, false, ['travel'], 'flight', [[6, 1, 19, 40, [0], [], [4]]]],
    [
      'primary',
      'inbox',
      false,
      true,
      false,
      ['personal'],
      null,
      [
        [5, 1, 18, 2, [0], [], []],
        [0, 1, 20, 40, [5], [], []],
        [5, 1, 21, 15, [0], [], []]
      ]
    ],
    ['primary', 'inbox', false, false, true, ['clients'], null, [[4, 1, 11, 48, [0], [1], [5]]]],
    ['updates', 'inbox', true, false, false, [], 'news', [[8, 1, 7, 0, [0], [], []]]],
    ['updates', 'inbox', false, false, false, ['receipts'], 'receipt', [[7, 2, 16, 22, [0], [], []]]],
    ['updates', 'inbox', false, false, true, [], null, [[9, 2, 9, 0, [0], [], []]]],
    ['updates', 'inbox', false, false, false, ['receipts'], null, [[10, 3, 6, 30, [0], [], [6]]]],
    ['promos', 'inbox', true, false, false, [], 'promo', [[11, 0, 7, 0, [0], [], []]]],
    ['promos', 'inbox', true, false, false, [], 'promo', [[12, 3, 12, 0, [0], [], []]]],
    ['primary', 'inbox', false, false, false, ['work'], null, [[3, 4, 15, 10, [0], [], []]]],
    ['primary', 'inbox', false, false, false, ['personal'], null, [[15, 5, 20, 0, [0], [], [7]]]],
    ['primary', 'archive', false, false, false, ['work'], null, [[0, 2, 13, 0, [14], [1], []]]],
    ['primary', 'archive', false, false, false, [], null, [[0, 4, 10, 0, [9], [], []]]],
    ['primary', 'spam', true, false, false, [], 'spam', [[13, 2, 3, 14, [0], [], []]]],
    ['promos', 'trash', false, false, false, [], 'promo', [[11, 6, 10, 0, [0], [], []]]],
    // A refresh brings this one.
    ['primary', 'inbox', true, false, false, ['work'], null, [[14, 0, 10, 24, [0], [], []]]]
  ];
  var ARRIVAL = 18;
  var DRAFT_TO = 4;
  var DRAFT_AT = [1, 17, 20];
  // Snooze and schedule times: [days ahead, hour, minute].
  var SNOOZE = [
    [0, 18, 0],
    [1, 8, 0],
    [4, 8, 0],
    [5, 8, 0]
  ];
  var SCHED = [
    [1, 8, 0],
    [1, 13, 0],
    [5, 8, 0]
  ];
  var RECEIPT = {
    items: [
      [2, 68],
      [1, 22],
      [1, 45]
    ],
    ship: 15
  };
  var FLIGHT = { code: 'OA 214', ref: 'K7Q2MX', seat: '14A', ahead: 2, dep: [7, 15], arr: [8, 50], board: [6, 35] };
  var INVITE = { ahead: 1, from: [10, 0], to: [11, 0], guests: [1, 0, 2, 3], yes: [true, false, true, false] };
  var PROMO_OFF = [30, 25, 40];
  var STORE = { total: 15, used: 6.2 };
  var LABEL_MAX = 20;
  var UNDO_SECONDS = [5, 10, 20, 30];
  var EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/;

  // Line icons of the mail app that the identity's set does not have (they take its stroke width).
  var GLYPHS = {
    inbox: ['M3.5 13h4.8l1.6 2.6h4.2l1.6-2.6h4.8', 'M6 5h12l2.5 8v6h-17v-6z'],
    star: ['M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z'],
    sent: ['M4.5 12L20 4.5l-4.2 15-3.8-6.3z', 'M12 13.2l8-8.7'],
    draft: ['M6.5 3.5h7.5l4 4v13h-11.5z', 'M14 3.5v4h4', 'M9 13h6', 'M9 16.5h4'],
    spam: ['M8.3 3.5h7.4l5.3 5.3v7.4l-5.3 5.3H8.3L3 16.2V8.8z', 'M12 8v4.8', 'M12 16.2v.3'],
    trash: ['M4.5 6.5h15', 'M9.5 6.5v-2h5v2', 'M6.5 6.5l1 13.5h9l1-13.5', 'M10 10.5v6', 'M14 10.5v6'],
    tag: ['M3.5 5.5v6.3l8.7 8.7 8.3-8.3-8.7-8.7H5.5a2 2 0 0 0-2 2z', 'M8 8.5h.01'],
    archive: ['M3.5 4.5h17v4h-17z', 'M5 8.5v11h14v-11', 'M10 12.5h4'],
    mail: ['M3.5 6h17v12h-17z', 'M3.8 6.5l8.2 6.3 8.2-6.3'],
    mailOpen: ['M3.5 10l8.5-5.8 8.5 5.8v9.5h-17z', 'M3.8 10.2l8.2 5.6 8.2-5.6'],
    clip: ['M16.5 7.5l-7 7a1.9 1.9 0 0 0 2.7 2.7l7.2-7.2a3.9 3.9 0 0 0-5.5-5.5L6.6 11.8a5.9 5.9 0 0 0 8.3 8.3l5.6-5.6'],
    reply: ['M9.5 7.5L4.5 12l5 4.5', 'M4.8 12h8.7a6 6 0 0 1 6 6v1'],
    replyAll: ['M8 7.5L3.5 12 8 16.5', 'M12.5 7.5L8 12l4.5 4.5', 'M8.3 12h5.2a6 6 0 0 1 6 6v1'],
    forward: ['M14.5 7.5l5 4.5-5 4.5', 'M19.2 12h-8.7a6 6 0 0 0-6 6v1'],
    imp: ['M3.5 6h12.2l4.8 6-4.8 6H3.5l3.8-6z'],
    dots: ['M12 5.5h.01', 'M12 12h.01', 'M12 18.5h.01'],
    pencil: ['M4.5 19.5l1-4.6L15.6 4.8a2.1 2.1 0 0 1 3 3L8.5 17.9z', 'M13.8 6.6l3 3'],
    refresh: ['M19.5 12a7.5 7.5 0 1 1-2.2-5.3', 'M19.8 4.2v4.3h-4.3'],
    list: ['M9 6.5h11', 'M9 12h11', 'M9 17.5h11', 'M4.5 6.5h.01', 'M4.5 12h.01', 'M4.5 17.5h.01'],
    olist: [
      'M10 6.5h10',
      'M10 12h10',
      'M10 17.5h10',
      'M4 5l1.5-1v5',
      'M3.8 14.3a1.4 1.4 0 0 1 2.6.8c0 1-2.6 2.4-2.6 3.4h2.8'
    ],
    link: [
      'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2',
      'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2'
    ],
    clear: ['M5.5 5.5h11', 'M11 5.5L8 18.5', 'M14.5 14l5 5', 'M19.5 14l-5 5'],
    minus: ['M5.5 12h13'],
    expand: ['M14 4.5h5.5V10', 'M10 19.5H4.5V14', 'M19.5 4.5l-6 6', 'M4.5 19.5l6-6'],
    shrink: ['M19.5 10H14V4.5', 'M4.5 14H10v5.5', 'M14 10l5.5-5.5', 'M10 14l-5.5 5.5'],
    calendar: ['M4.5 6h15v14h-15z', 'M4.5 10.5h15', 'M8.5 3.5v4', 'M15.5 3.5v4'],
    plane: [
      'M10.8 20.5l1.6-6.7-5.6.6-1.8 2.3H3.6l1.2-4.2-1.2-4.2H5l1.8 2.3 5.6.6-1.6-6.7h1.9l4 6.6h3.6a1.6 1.6 0 0 1 0 3.2h-3.6l-4 6.6z'
    ],
    image: ['M4 5h16v14H4z', 'M4 16l5-5 4.5 4.5 2.5-2.5 4 4', 'M15.5 8.5h.01'],
    file: ['M6.5 3.5h7.5l4 4v13h-11.5z', 'M14 3.5v4h4'],
    sheet: ['M5 4h14v16H5z', 'M5 9h14', 'M5 14h14', 'M10.5 4v16'],
    sliders: ['M4 7h9', 'M17 7h3', 'M4 17h3', 'M11 17h9', 'M15 5v4', 'M9 15v4'],
    download: ['M12 4v11', 'M7.5 10.5L12 15l4.5-4.5', 'M5 19.5h14'],
    help: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4',
      'M12 16.8h.01'
    ],
    pin: ['M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z', 'M12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'],
    lock: ['M6.5 10.5h11v9h-11z', 'M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5'],
    alert: ['M12 3.5l9 16H3z', 'M12 9.5V14', 'M12 17h.01'],
    send: ['M4.5 12L20 4.5l-4.2 15-3.8-6.3z', 'M12 13.2l8-8.7']
  };
  var MIRRORED = {
    sent: true,
    send: true,
    reply: true,
    replyAll: true,
    forward: true,
    imp: true,
    tag: true,
    plane: true
  };

  var TEXT = {
    ar: {
      app: 'مِرسال',
      me: 'أنا',
      am: 'ص',
      pm: 'م',
      mon: [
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
      fmt: {
        at: '{date}، {time}',
        span: '{a} – {b}',
        kb: '{n} ك.ب',
        mb: '{n} م.ب',
        gb: '{n} غ.ب',
        sep: '، '
      },
      // [name, initial, short name]
      people: [
        ['نورة الحربي', 'ن', 'نورة'],
        ['فيصل القحطاني', 'ف', 'فيصل'],
        ['ريم العتيبي', 'ر', 'ريم'],
        ['ماجد الزهراني', 'م', 'ماجد'],
        ['عبدالله الشهري', 'ع', 'عبدالله'],
        ['سارة الحربي', 'س', 'سارة'],
        ['طيران الواحة', 'ط', 'طيران الواحة'],
        ['بيت القهوة', 'ب', 'بيت القهوة'],
        ['أسبوع المنتج', 'أ', 'أسبوع المنتج'],
        ['فريق الموارد البشرية', 'م', 'الموارد البشرية'],
        ['سحابة', 'س', 'سحابة'],
        ['سوق الواحة', 'س', 'سوق الواحة'],
        ['أكاديمية رواد', 'ر', 'أكاديمية رواد'],
        ['مركز الجوائز', 'ج', 'مركز الجوائز'],
        ['لمى السبيعي', 'ل', 'لمى'],
        ['عمر الخالدي', 'ع', 'عمر']
      ],
      folders: {
        inbox: 'البريد الوارد',
        starred: 'المميّزة بنجمة',
        snoozed: 'المؤجَّلة',
        sent: 'المرسلة',
        drafts: 'المسودات',
        scheduled: 'المجدولة',
        spam: 'الرسائل المزعجة',
        trash: 'المهملات'
      },
      cats: { primary: 'الرئيسية', updates: 'التحديثات', promos: 'العروض' },
      labels: { work: 'العمل', personal: 'شخصي', clients: 'العملاء', receipts: 'الإيصالات', travel: 'السفر' },
      threads: [
        {
          s: 'خطة إطلاق الربع الأول',
          m: [
            [
              'صباح الخير نورة وريم،',
              'أرسلت لكما المسودة الأولى لخطة إطلاق التطبيق في الربع الأول. أحتاج رأيكما في الجدول الزمني قبل اجتماع الإدارة يوم الثلاثاء.',
              'تحياتي، فيصل'
            ],
            [
              'شكرًا يا فيصل، الخطة واضحة.',
              'أقترح أن نؤخّر الإطلاق التجريبي أسبوعًا واحدًا حتى ننتهي من اختبارات الدفع، وسأجهّز قائمة بالمخاطر.',
              'نورة'
            ],
            ['أتفق مع نورة.', 'التصاميم النهائية لشاشات التسجيل والدفع ستكون جاهزة يوم الأحد إن شاء الله.', 'ريم'],
            [
              'ممتاز، عدّلت الخطة: الإطلاق التجريبي في {#18} يناير والإطلاق العام في {#8} فبراير.',
              'النسخة المحدّثة مرفقة. راجعاها اليوم لو سمحتما، واكتبا أي ملاحظة في الرد.',
              'فيصل'
            ]
          ],
          smart: ['تبدو ممتازة، شكرًا يا فيصل.', 'سأراجعها اليوم.', 'هل نناقشها غدًا؟']
        },
        {
          s: 'دعوة: مراجعة تصميم التطبيق، الأربعاء {#2} ديسمبر',
          m: [
            [
              'أهلًا بالجميع،',
              'نراجع معًا تصاميم شاشات التسجيل والدفع قبل تسليمها للمطورين. أحضروا ملاحظاتكم من جلسات المستخدمين.',
              'فيصل'
            ]
          ],
          smart: ['سأحضر إن شاء الله.', 'قد أتأخر عشر دقائق.', 'هل يمكن نقله إلى الظهر؟']
        },
        {
          s: 'صور الواجهة الجديدة',
          m: [
            [
              'نورة، هذه الصور النهائية للشاشة الرئيسية وشاشة الترحيب.',
              'غيّرت لون الأزرار ليتطابق مع الهوية، وكبّرت النص قليلًا ليسهل قراءته على الجوال. ما رأيك؟',
              'ريم'
            ]
          ],
          smart: ['تبدو رائعة!', 'هل ترسلين النسخة الداكنة أيضًا؟', 'سأشاركها مع فيصل.']
        },
        {
          s: 'تأكيد الحجز: من الرياض إلى جدة، الخميس {#3} ديسمبر',
          m: [
            [
              'مرحبًا نورة،',
              'تم تأكيد حجزك. تجدين تفاصيل الرحلة وتذكرتك الإلكترونية في هذه الرسالة.',
              'يُفتح تسجيل الوصول عبر الإنترنت قبل {#48} ساعة من الإقلاع، ويُغلق قبل ساعة واحدة.'
            ]
          ],
          smart: []
        },
        {
          s: 'عشاء الجمعة عند الوالدة',
          m: [
            ['نورة، أمي تقول إن العشاء يوم الجمعة بعد المغرب، والجميع سيحضرون إن شاء الله.', 'هل يمكنك إحضار الحلوى؟'],
            ['أكيد، سأحضر كنافة من المحل الذي تحبه أمي.', 'هل أحضر شيئًا آخر؟'],
            ['لا، يكفي هذا. وأحضري صور رحلة العلا، أمي تريد أن تراها!']
          ],
          smart: ['اتفقنا، أراكِ الجمعة.', 'سأحضرها معي.', 'في أي ساعة بالضبط؟']
        },
        {
          s: 'عرض السعر المحدّث للمرحلة الثانية',
          m: [
            [
              'الأستاذة نورة، السلام عليكم،',
              'أرفقت لكم عرض السعر المحدّث للمرحلة الثانية من مشروع بوابة العملاء، بعد إضافة لوحة التقارير وتمديد الدعم إلى {#12} شهرًا.',
              'نرجو تأكيد الموافقة قبل نهاية الأسبوع حتى نبدأ في الموعد.',
              'عبدالله الشهري، شركة نماء'
            ]
          ],
          smart: ['شكرًا، وصلني العرض.', 'سأرد عليك يوم الخميس.', 'هل نناقش الجدول الزمني؟']
        },
        {
          s: 'العدد {#48}: كيف تكتب متطلبات يفهمها الجميع',
          m: [['في عدد هذا الأسبوع: ثلاث عادات تجعل وثيقة المتطلبات أقصر وأوضح.']],
          smart: [],
          news: {
            kicker: 'رسالة أسبوعية لمديري المنتجات',
            items: [
              ['ابدأ بالمشكلة لا بالحل', 'اكتب فقرة واحدة تصف ما يعانيه المستخدم اليوم، قبل أي حديث عن الشاشات.'],
              [
                'اجعل كل متطلب قابلًا للاختبار',
                'إذا لم يستطع الفريق أن يقول «تحقّق» أو «لم يتحقّق»، فالمتطلب يحتاج إلى صياغة جديدة.'
              ],
              ['اذكر ما لن تفعله', 'قسم قصير بعنوان «خارج النطاق» يوفّر عليك نصف النقاشات.']
            ],
            read: 'اقرأ العدد كاملًا',
            foot: 'وصلتك هذه الرسالة لأنك مشترك في «أسبوع المنتج» بهذا العنوان:'
          }
        },
        {
          s: 'إيصال طلبك رقم {=20931}',
          m: [['شكرًا لطلبك يا نورة! وصل طلبك، وهذه تفاصيله.']],
          smart: []
        },
        {
          s: 'تذكير: آخر موعد لطلبات إجازة نهاية العام',
          m: [
            [
              'الزملاء الكرام،',
              'نذكّركم بأن آخر موعد لتقديم طلبات إجازة نهاية العام هو الخميس {#10} ديسمبر. قدّموا الطلب من بوابة الموظفين بعد موافقة المدير المباشر.',
              'فريق الموارد البشرية'
            ]
          ],
          smart: []
        },
        {
          s: 'فاتورة نوفمبر جاهزة',
          m: [
            [
              'فاتورة شهر نوفمبر لحساب رواسي للتقنية جاهزة، والمبلغ {$1250.00} شاملًا الضريبة.',
              'سيُخصم المبلغ تلقائيًا في {#5} ديسمبر. الفاتورة مرفقة بهذه الرسالة.'
            ]
          ],
          smart: []
        },
        {
          s: 'تخفيضات نهاية العام تصل إلى {%40}',
          m: [
            [
              'أجهزة المطبخ والقهوة والإلكترونيات بأسعار نهاية العام، لمدة أسبوع فقط.',
              'استخدم الرمز OASIS26 عند الدفع لتحصل على شحن مجاني.'
            ]
          ],
          smart: [],
          promo: { cta: 'تسوّق الآن', tiles: ['آلات القهوة', 'السماعات', 'أدوات المطبخ'] }
        },
        {
          s: 'خصم {%25} على دورة إدارة المنتجات',
          m: [
            ['ثمانية أسابيع مع مديري منتجات من شركات سعودية، بجلسات مباشرة كل ثلاثاء.', 'العرض ساري حتى {#15} ديسمبر.']
          ],
          smart: [],
          promo: { cta: 'احجز مقعدك', tiles: [] }
        },
        {
          s: 'سؤال سريع عن واجهة البرمجة',
          m: [['نورة، هل نضع حدًّا لعدد الطلبات في الدقيقة لواجهة الشركاء؟ أقترح {#60} طلبًا كبداية.', 'ماجد']],
          smart: ['نعم، {#60} مناسبة كبداية.', 'لنسأل فيصل أولًا.', 'سأرد عليك بعد الاجتماع.']
        },
        {
          s: 'صور رحلة العلا',
          m: [['هذه أجمل صورة من رحلتنا إلى العلا، والبقية أرسلها لك في المجموعة.', 'عمر']],
          smart: ['صورة رائعة، شكرًا!', 'أرسل البقية لو سمحت.', 'نعيدها في الربيع؟']
        },
        {
          s: 'ملاحظات اجتماع الأحد',
          m: [
            [
              'لمى، هذه ملاحظات اجتماع الأحد:',
              'نبدأ اختبارات المستخدمين يوم {#7} ديسمبر، وتتولى ريم تجهيز النماذج، وأتولى أنا ترتيب الجلسات.',
              'نورة'
            ]
          ],
          smart: []
        },
        {
          s: 'طلب إجازة: من {#20} ديسمبر إلى {#3} يناير',
          m: [
            [
              'السلام عليكم،',
              'أرغب في إجازة سنوية من {#20} ديسمبر إلى {#3} يناير، وقد وافق عليها الأستاذ فيصل.',
              'نورة الحربي'
            ]
          ],
          smart: []
        },
        {
          s: 'مبروك! ربحت قسيمة بقيمة {$5000}',
          m: [['اضغط على الرابط خلال {#24} ساعة لاستلام جائزتك، وأدخل بيانات بطاقتك لتأكيد هويتك.']],
          smart: []
        },
        {
          s: 'آخر فرصة: الشحن مجاني اليوم',
          m: [['الشحن مجاني على كل الطلبات حتى منتصف الليل.']],
          smart: [],
          promo: { cta: 'تسوّق الآن', tiles: [] }
        },
        {
          s: 'مسودة عرض العميل جاهزة للمراجعة',
          m: [['نورة، أنهيت مسودة العرض لاجتماع شركة نماء، وأضفت شريحة عن الجدول الزمني كما طلبتِ.', 'لمى']],
          smart: ['شكرًا يا لمى، سأراجعها الآن.', 'ممتاز!', 'هل أضفتِ الأسعار؟']
        }
      ],
      draft: {
        s: 'خطة التسليم المقترحة',
        body: 'الأستاذ عبدالله، أرسل لك الخطة المقترحة لتسليم المرحلة الثانية على ثلاث دفعات…'
      },
      invite: {
        title: 'مراجعة تصميم التطبيق',
        place: 'قاعة الاجتماعات {#3}، الدور الخامس',
        going: 'هل ستحضر؟',
        answers: { yes: 'نعم', maybe: 'ربما', no: 'لا' },
        answered: { yes: 'ستحضر', maybe: 'ربما تحضر', no: 'لن تحضر' },
        organizer: 'المنظّم',
        guests: 'المدعوون',
        count: '{a} نعم، {b} بانتظار الرد',
        when: 'الموعد',
        where: 'المكان',
        open: 'افتح في التقويم'
      },
      flight: {
        airline: 'طيران الواحة',
        ref: 'رقم الحجز',
        flight: 'الرحلة',
        cities: ['الرياض', 'جدة'],
        duration: 'ساعة و{#35} دقيقة',
        direct: 'مباشرة',
        passenger: 'المسافرة',
        seat: 'المقعد',
        cabin: 'الدرجة',
        economy: 'السياحية',
        bags: 'الأمتعة',
        bagsValue: '{#23} كغ',
        open: 'تسجيل الوصول مفتوح الآن',
        checkin: 'سجّل الوصول',
        checked: 'تم تسجيل وصولك، وبطاقة الصعود جاهزة.',
        pass: 'اعرض بطاقة الصعود',
        manage: 'إدارة الحجز',
        passTitle: 'بطاقة صعود الطائرة',
        boarding: 'الصعود',
        gate: 'البوابة',
        gateValue: 'تُعلن لاحقًا',
        group: 'المجموعة',
        date: 'التاريخ',
        scan: 'اعرض هذا الرمز عند البوابة.'
      },
      receipt: {
        items: ['بن إثيوبي مختص، {#250} غ', 'ورق ترشيح', 'كوب سيراميك'],
        head: ['الصنف', 'الكمية', 'المبلغ'],
        caption: 'تفاصيل الطلب',
        sub: 'المجموع الفرعي',
        ship: 'التوصيل',
        total: 'الإجمالي',
        vat: 'يشمل ضريبة القيمة المضافة',
        paid: 'الدفع: أبل باي',
        address: 'التوصيل إلى: حي الياسمين، الرياض',
        track: 'تتبّع الطلب'
      },
      ui: {
        compose: 'رسالة جديدة',
        newMessage: 'رسالة جديدة',
        menu: 'القائمة الرئيسية',
        search: 'ابحث في البريد',
        searchMailFor: 'ابحث في البريد عن «{q}»',
        palFolders: 'المجلدات',
        palActs: 'إجراءات',
        offline: 'اعمل دون اتصال',
        online: 'عُد إلى الاتصال',
        clearSearch: 'امسح البحث',
        help: 'اختصارات لوحة المفاتيح',
        settings: 'الإعدادات',
        account: 'حسابك',
        manage: 'إدارة حسابك',
        addAccount: 'أضف حسابًا آخر',
        signOut: 'تسجيل الخروج',
        folders: 'المجلدات',
        labels: 'التصنيفات',
        newLabel: 'تصنيف جديد',
        storage: '{used} من {total} مستخدمة',
        moreStorage: 'احصل على مساحة إضافية',
        selectAll: 'تحديد الكل',
        selectMenu: 'خيارات التحديد',
        selectOptions: ['الكل', 'لا شيء', 'المقروءة', 'غير المقروءة', 'المميّزة بنجمة', 'غير المميّزة'],
        refresh: 'تحديث',
        checking: 'جارٍ التحقق من البريد الجديد…',
        viewOptions: 'خيارات العرض',
        sort: 'الترتيب',
        sorts: ['الأحدث أولًا', 'الأقدم أولًا', 'غير المقروءة أولًا'],
        density: 'الكثافة',
        densities: ['مريحة', 'مضغوطة'],
        range: '{a}–{b} من {n}',
        newerPage: 'الأحدث',
        olderPage: 'الأقدم',
        picked: 'المحدد: {n}',
        clearPicked: 'إلغاء التحديد',
        archive: 'أرشفة',
        remove: 'حذف',
        markRead: 'تحديد كمقروءة',
        markUnread: 'تحديد كغير مقروءة',
        snooze: 'تأجيل',
        labelAs: 'تصنيف',
        reportSpam: 'الإبلاغ عن رسالة مزعجة',
        notSpam: 'ليست مزعجة',
        toInbox: 'نقل إلى البريد الوارد',
        forever: 'حذف نهائي',
        unsnooze: 'إلغاء التأجيل',
        more: 'المزيد',
        back: 'رجوع إلى {name}',
        star: 'نجمة',
        important: 'مهمة',
        notImportant: 'إزالة علامة الأهمية',
        markImportant: 'وضع علامة مهمة',
        pick: 'تحديد «{name}»',
        unreadWord: 'غير مقروءة',
        hasFiles: 'فيها مرفقات',
        draftWord: 'مسودة',
        toWord: 'إلى: {names}',
        snoozedUntil: 'حتى {when}',
        scheduledFor: 'تُرسل {when}',
        noSubject: '(بلا موضوع)',
        snoozeUntil: 'أجّل حتى…',
        snoozeOptions: ['لاحقًا اليوم', 'غدًا', 'نهاية الأسبوع', 'الأسبوع القادم'],
        pickTime: 'اختر التاريخ والوقت',
        schedTitle: 'جدولة الإرسال',
        schedOptions: ['صباح الغد', 'ظهر الغد', 'صباح الأحد'],
        date: 'التاريخ',
        time: 'الوقت',
        save: 'حفظ',
        cancel: 'إلغاء',
        close: 'إغلاق',
        today: 'اليوم',
        tomorrow: 'غدًا',
        pastTime: 'اختر وقتًا لم يمض بعد.',
        readEmpty: ['اختر رسالة لقراءتها', 'غير المقروءة في البريد الوارد: {n}'],
        searchFor: 'نتائج البحث عن «{q}»: {n}',
        searchAll: 'نتائج البحث: {n}',
        chipsLabel: 'مرشحات البحث',
        from: 'من',
        fromWho: 'من: {name}',
        anyone: 'أي شخص',
        hasAttachment: 'فيها مرفقات',
        isUnread: 'غير مقروءة',
        clearChips: 'إزالة المرشحات',
        vacation: 'الرد التلقائي مفعّل من {a} إلى {b}.',
        endNow: 'أوقفه الآن',
        spamNote: 'تُحذف الرسائل التي تبقى في المزعجة أكثر من {#30} يومًا تلقائيًا.',
        emptySpam: 'احذف كل المزعجة الآن',
        trashNote: 'تُحذف الرسائل التي تبقى في المهملات أكثر من {#30} يومًا تلقائيًا.',
        emptyTrash: 'أفرغ المهملات الآن',
        confirmTrash: [
          'إفراغ المهملات؟',
          'ستُحذف كل الرسائل في المهملات نهائيًا، ولا يمكن التراجع عن ذلك.',
          'أفرغ المهملات'
        ],
        confirmSpam: ['حذف كل الرسائل المزعجة؟', 'ستُحذف كل الرسائل المزعجة نهائيًا، ولا يمكن التراجع عن ذلك.', 'احذفها'],
        confirmForever: ['حذف نهائي؟', 'ستُحذف هذه المحادثة نهائيًا، ولا يمكن التراجع عن ذلك.', 'احذفها نهائيًا'],
        toMe: 'إليّ',
        toNames: 'إلى {names}',
        details: 'تفاصيل الرسالة',
        fromL: 'من',
        toL: 'إلى',
        ccL: 'نسخة',
        dateL: 'التاريخ',
        subjectL: 'الموضوع',
        securityL: 'الأمان',
        tls: 'تشفير قياسي (TLS)',
        expandAll: 'توسيع كل الرسائل',
        collapseAll: 'طيّ الرسائل',
        reply: 'رد',
        replyAll: 'رد على الكل',
        forward: 'إعادة توجيه',
        smart: 'ردود مقترحة',
        attachments: 'المرفقات: {n}',
        preview: 'معاينة {name}',
        download: 'تنزيل {name}',
        downloadShort: 'تنزيل',
        page: 'الصفحة {a} من {b}',
        prevPage: 'الصفحة السابقة',
        nextPage: 'الصفحة التالية',
        prevFile: 'المرفق السابق',
        nextFile: 'المرفق التالي',
        position: '{a} من {b}',
        newer: 'المحادثة الأحدث',
        older: 'المحادثة الأقدم',
        unsubscribe: 'إلغاء الاشتراك',
        unsubTitle: 'إلغاء الاشتراك في رسائل {name}؟',
        unsubText: 'لن تصلك رسائل {name} بعد الآن على هذا العنوان:',
        unsubbed: 'ألغيت اشتراكك في هذه الرسائل.',
        spamWarn: 'هذه الرسالة تشبه رسائل الاحتيال. لا تضغط على روابطها ولا تُدخل بياناتك.',
        schedNote: 'ستُرسل هذه الرسالة {when}.',
        cancelSend: 'إلغاء الإرسال',
        print: 'طباعة',
        block: 'حظر المرسل',
        to: 'إلى',
        cc: 'نسخة',
        bcc: 'نسخة مخفية',
        subject: 'الموضوع',
        body: 'نص الرسالة',
        bodyPh: 'اكتب رسالتك هنا…',
        removeAddress: 'إزالة {name}',
        badAddress: 'عنوان غير صحيح',
        needTo: 'أضف مستلمًا واحدًا على الأقل.',
        fixAddress: 'صحّح العنوان المحدد باللون الأحمر: {a}',
        waitUpload: 'انتظر حتى يكتمل رفع المرفقات.',
        suggestions: 'اقتراحات من جهات الاتصال',
        bold: 'غامق',
        italic: 'مائل',
        underline: 'تسطير',
        bullets: 'قائمة نقطية',
        numbers: 'قائمة مرقّمة',
        link: 'إدراج رابط',
        clearFormat: 'إزالة التنسيق',
        formatting: 'التنسيق',
        linkText: 'النص',
        linkUrl: 'العنوان على الويب',
        insert: 'أدرج',
        badUrl: 'اكتب عنوانًا يبدأ بـ https://',
        attach: 'إرفاق ملفات',
        recent: 'ملفات حديثة',
        fromComputer: 'من جهازك…',
        uploading: 'جارٍ الرفع: {n}',
        removeFile: 'إزالة {name}',
        send: 'إرسال',
        sendOptions: 'خيارات الإرسال',
        discard: 'تجاهل المسودة',
        minimize: 'تصغير',
        restore: 'استعادة النافذة',
        full: 'ملء الشاشة',
        exitFull: 'الخروج من ملء الشاشة',
        draftTitle: 'حفظ الرسالة كمسودة؟',
        draftText: 'يمكنك إكمالها لاحقًا من «المسودات».',
        saveDraft: 'احفظ المسودة',
        discardDraft: 'تجاهلها',
        keepWriting: 'متابعة الكتابة',
        forwarded: '---------- رسالة معاد توجيهها ----------',
        replyTo: 'الرد على {name}',
        replyModes: ['رد', 'رد على الكل', 'إعادة توجيه'],
        replyMode: 'نوع الرد',
        signature: 'نورة الحربي · مديرة منتج، رواسي للتقنية',
        viewMessage: 'اعرض الرسالة',
        undo: 'تراجع',
        dismiss: 'إغلاق التنبيه',
        labelName: 'اسم التصنيف',
        labelColor: 'اللون',
        colorN: 'اللون {n}',
        createLabel: 'أنشئ التصنيف',
        labelHint: 'حتى {n} حرفًا',
        labelRequired: 'اكتب اسمًا للتصنيف.',
        labelTaken: 'يوجد تصنيف بهذا الاسم.',
        labelLong: 'الاسم أطول من {n} حرفًا.',
        removeLabel: 'إزالة التصنيف «{name}»',
        createNew: 'إنشاء تصنيف جديد',
        shortcutsOn: 'الاختصارات مفعّلة. يمكنك إيقافها من الإعدادات.',
        shortcutsOff: 'الاختصارات متوقفة. شغّلها من الإعدادات.',
        general: 'عام',
        sigTitle: 'التوقيع',
        sigOn: 'أضف التوقيع إلى رسائلي',
        vacTitle: 'الرد التلقائي أثناء الإجازة',
        vacOn: 'شغّل الرد التلقائي',
        firstDay: 'أول يوم',
        lastDay: 'آخر يوم',
        vacSubject: 'الموضوع',
        vacMessage: 'الرسالة',
        vacSubjectDefault: 'خارج المكتب',
        vacMessageDefault: 'شكرًا لرسالتك. أنا في إجازة حاليًا، وسأرد عليك بعد عودتي إن شاء الله.',
        contactsOnly: 'أرسل الرد لجهات الاتصال فقط',
        dateOrder: 'آخر يوم يجب أن يأتي بعد أول يوم.',
        undoSend: 'مهلة التراجع عن الإرسال',
        undoOptions: ['{#5} ثوانٍ', '{#10} ثوانٍ', '{#20} ثانية', '{#30} ثانية'],
        smartTitle: 'الردود المقترحة',
        smartOn: 'اعرض ردودًا مقترحة تحت الرسائل',
        keysTitle: 'اختصارات لوحة المفاتيح',
        keysOn: 'شغّل الاختصارات',
        saveSettings: 'حفظ التغييرات'
      },
      empty: {
        inbox: ['أنهيت كل شيء!', 'لا رسائل جديدة في «{cat}». استمتع بيومك.'],
        starred: ['لا رسائل بنجمة', 'ميّز الرسائل المهمة بنجمة لتجدها هنا بسرعة.'],
        snoozed: ['لا رسائل مؤجَّلة', 'أجّل رسالة لتعود إلى البريد الوارد في الوقت الذي تختاره.'],
        sent: ['لم ترسل شيئًا بعد', 'الرسائل التي ترسلها تظهر هنا.'],
        drafts: ['لا مسودات', 'الرسائل التي تحفظها قبل إرسالها تظهر هنا.'],
        scheduled: ['لا رسائل مجدولة', 'اختر «جدولة الإرسال» لترسل رسالة في وقت لاحق.'],
        spam: ['لا رسائل مزعجة، رائع!', 'نحمي بريدك من الرسائل المزعجة والاحتيال.'],
        trash: ['المهملات فارغة', 'الرسائل المحذوفة تبقى هنا {#30} يومًا.'],
        label: ['لا رسائل بهذا التصنيف', 'صنّف رسالة من قائمة «تصنيف» لتظهر هنا.'],
        search: ['لا رسائل تطابق بحثك', 'جرّب كلمات أخرى أو أزل بعض المرشحات.']
      },
      shortcuts: [
        ['J', 'المحادثة الأقدم'],
        ['K', 'المحادثة الأحدث'],
        ['O', 'افتح المحادثة'],
        ['U', 'العودة إلى القائمة'],
        ['E', 'أرشفة'],
        ['#', 'حذف'],
        ['R', 'رد'],
        ['A', 'رد على الكل'],
        ['F', 'إعادة توجيه'],
        ['C', 'رسالة جديدة'],
        ['S', 'نجمة'],
        ['X', 'تحديد المحادثة'],
        ['/', 'البحث'],
        ['?', 'هذه القائمة'],
        ['Esc', 'إغلاق ما هو مفتوح']
      ],
      toasts: {
        queued: 'ستُرسل الرسالة حين يعود الاتصال.',
        archived: ['أُرشفت المحادثة.', 'أُرشفت {n} محادثات.'],
        deleted: ['نُقلت المحادثة إلى المهملات.', 'نُقلت {n} محادثات إلى المهملات.'],
        read: ['حُدّدت المحادثة كمقروءة.', 'حُدّدت {n} محادثات كمقروءة.'],
        unread: ['حُدّدت المحادثة كغير مقروءة.', 'حُدّدت {n} محادثات كغير مقروءة.'],
        labeled: ['أُضيف التصنيف «{name}».', 'أُضيف التصنيف «{name}» إلى {n} محادثات.'],
        unlabeled: ['أُزيل التصنيف «{name}».', 'أُزيل التصنيف «{name}» من {n} محادثات.'],
        snoozed: ['أُجّلت حتى {when}.', 'أُجّلت {n} محادثات حتى {when}.'],
        inbox: ['نُقلت المحادثة إلى البريد الوارد.', 'نُقلت {n} محادثات إلى البريد الوارد.'],
        spam: ['أُبلغ عن الرسالة كمزعجة.', 'أُبلغ عن {n} محادثات كمزعجة.'],
        forever: ['حُذفت المحادثة نهائيًا.', 'حُذفت {n} محادثات نهائيًا.'],
        sent: 'أُرسلت الرسالة.',
        scheduled: 'جُدول الإرسال: {when}.',
        unscheduled: 'أُلغي الإرسال، والرسالة في المسودات.',
        draft: 'حُفظت الرسالة في المسودات.',
        discarded: 'تم تجاهل المسودة.',
        labelMade: 'أُنشئ التصنيف «{name}».',
        rsvp: 'سيعرف فيصل ردك: {answer}.',
        checkin: 'تم تسجيل وصولك إلى الرحلة.',
        unsub: 'ألغيت اشتراكك في رسائل {name}.',
        settings: 'حُفظت الإعدادات.',
        vacationOff: 'أُوقف الرد التلقائي.',
        noNew: 'لا رسائل جديدة.',
        newMail: 'وصلت رسالة جديدة.',
        download: 'بدأ تنزيل {name}.',
        cleared: 'أُفرغت المجلدات المحددة.',
        calendar: 'فُتح الموعد في التقويم.',
        track: 'طلبك في الطريق، ويصل اليوم.',
        manage: 'فُتحت صفحة إدارة الحساب.',
        addAccount: 'أضف حسابًا آخر من صفحة الحساب.',
        signedOut: 'هذا مثال: بقيت داخل الحساب.',
        storage: 'مساحتك كافية الآن، ولا حاجة للترقية.',
        printed: 'جُهّزت المحادثة للطباعة.',
        blocked: 'حُظر المرسل، وستذهب رسائله إلى المزعجة.',
        site: 'فُتح العدد في المتصفح.',
        shop: 'فُتح المتجر في المتصفح.',
        important: 'وُضعت علامة «مهمة».',
        notImportant: 'أُزيلت علامة «مهمة».'
      }
    },
    en: {
      app: 'Mirsal',
      me: 'me',
      am: 'AM',
      pm: 'PM',
      mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      fmt: {
        at: '{date}, {time}',
        span: '{a} – {b}',
        kb: '{n} KB',
        mb: '{n} MB',
        gb: '{n} GB',
        sep: ', '
      },
      people: [
        ['Noura Alharbi', 'N', 'Noura'],
        ['Faisal Alqahtani', 'F', 'Faisal'],
        ['Reem Alotaibi', 'R', 'Reem'],
        ['Majed Alzahrani', 'M', 'Majed'],
        ['Abdullah Alshehri', 'A', 'Abdullah'],
        ['Sara Alharbi', 'S', 'Sara'],
        ['Oasis Air', 'O', 'Oasis Air'],
        ['Bait Alqahwa', 'B', 'Bait Alqahwa'],
        ['Product Week', 'P', 'Product Week'],
        ['People team', 'P', 'People team'],
        ['Sahaba Cloud', 'S', 'Sahaba Cloud'],
        ['Oasis Market', 'O', 'Oasis Market'],
        ['Rowad Academy', 'R', 'Rowad Academy'],
        ['Prize Center', 'P', 'Prize Center'],
        ['Lama Alsubaie', 'L', 'Lama'],
        ['Omar Alkhalidi', 'O', 'Omar']
      ],
      folders: {
        inbox: 'Inbox',
        starred: 'Starred',
        snoozed: 'Snoozed',
        sent: 'Sent',
        drafts: 'Drafts',
        scheduled: 'Scheduled',
        spam: 'Spam',
        trash: 'Trash'
      },
      cats: { primary: 'Primary', updates: 'Updates', promos: 'Promotions' },
      labels: { work: 'Work', personal: 'Personal', clients: 'Clients', receipts: 'Receipts', travel: 'Travel' },
      threads: [
        {
          s: 'Q1 launch plan',
          m: [
            [
              'Good morning Noura and Reem,',
              'Here is the first draft of the Q1 app launch plan. I need your views on the timeline before the management meeting on Tuesday.',
              'Thanks, Faisal'
            ],
            [
              'Thanks Faisal, the plan is clear.',
              'I suggest we move the beta back by one week so we can finish the payment tests. I will put together a list of risks.',
              'Noura'
            ],
            [
              'I agree with Noura.',
              'The final designs for the sign-up and payment screens will be ready on Sunday.',
              'Reem'
            ],
            [
              'Great, I have updated the plan: the beta on January {#18} and the public launch on February {#8}.',
              'The updated version is attached. Please review it today, and reply with any comments.',
              'Faisal'
            ]
          ],
          smart: ['Looks great, thanks Faisal.', 'I will review it today.', 'Can we go over it tomorrow?']
        },
        {
          s: 'Invitation: App design review, Wed Dec {#2}',
          m: [
            [
              'Hi all,',
              'Let us review the sign-up and payment screens together before they go to the developers. Bring your notes from the user sessions.',
              'Faisal'
            ]
          ],
          smart: ['I will be there.', 'I may be ten minutes late.', 'Could we move it to noon?']
        },
        {
          s: 'New home screen images',
          m: [
            [
              'Noura, here are the final images of the home screen and the welcome screen.',
              'I changed the button color to match the identity and made the text a little larger so it reads well on a phone. What do you think?',
              'Reem'
            ]
          ],
          smart: ['They look great!', 'Could you send the dark version too?', 'I will share them with Faisal.']
        },
        {
          s: 'Booking confirmed: Riyadh to Jeddah, Thu Dec {#3}',
          m: [
            [
              'Hello Noura,',
              'Your booking is confirmed. Your flight details and e-ticket are in this email.',
              'Online check-in opens {#48} hours before departure and closes one hour before.'
            ]
          ],
          smart: []
        },
        {
          s: 'Friday dinner at Mom’s',
          m: [
            ['Noura, Mom says dinner is on Friday after Maghrib, and everyone is coming.', 'Could you bring dessert?'],
            ['Sure, I will bring kunafa from the shop Mom likes.', 'Should I bring anything else?'],
            ['No, that is enough. And bring the AlUla trip photos, Mom wants to see them!']
          ],
          smart: ['Deal, see you Friday.', 'I will bring them along.', 'What time exactly?']
        },
        {
          s: 'Updated quote for phase two',
          m: [
            [
              'Dear Noura,',
              'Please find attached the updated quote for phase two of the customer portal project, now with the reports dashboard and support extended to {#12} months.',
              'We would appreciate your approval before the end of the week so we can start on time.',
              'Abdullah Alshehri, Namaa'
            ]
          ],
          smart: [
            'Thanks, I have received it.',
            'I will get back to you on Thursday.',
            'Could we discuss the timeline?'
          ]
        },
        {
          s: 'Issue {#48}: Writing requirements everyone understands',
          m: [['In this week’s issue: three habits that make a requirements document shorter and clearer.']],
          smart: [],
          news: {
            kicker: 'A weekly letter for product managers',
            items: [
              [
                'Start with the problem, not the solution',
                'Write one paragraph about what the user struggles with today, before any talk of screens.'
              ],
              [
                'Make every requirement testable',
                'If the team cannot say “met” or “not met”, the requirement needs rewording.'
              ],
              ['Say what you will not do', 'A short “out of scope” section saves you half the debates.']
            ],
            read: 'Read the full issue',
            foot: 'You are getting this because you subscribed to Product Week with this address:'
          }
        },
        {
          s: 'Your receipt for order {=20931}',
          m: [['Thanks for your order, Noura! It has been delivered, and here are the details.']],
          smart: []
        },
        {
          s: 'Reminder: last day for year-end leave requests',
          m: [
            [
              'Dear colleagues,',
              'A reminder that the last day to request year-end leave is Thursday, December {#10}. Please file it on the staff portal once your manager approves it.',
              'People team'
            ]
          ],
          smart: []
        },
        {
          s: 'Your November invoice is ready',
          m: [
            [
              'The November invoice for the Rawasi Tech account is ready: {$1250.00} including VAT.',
              'It will be charged automatically on December {#5}. The invoice is attached to this email.'
            ]
          ],
          smart: []
        },
        {
          s: 'Year-end sale: up to {%40} off',
          m: [
            [
              'Kitchen, coffee and electronics at year-end prices, for one week only.',
              'Use the code OASIS26 at checkout for free shipping.'
            ]
          ],
          smart: [],
          promo: { cta: 'Shop now', tiles: ['Coffee machines', 'Headphones', 'Kitchen tools'] }
        },
        {
          s: '{%25} off the product management course',
          m: [
            [
              'Eight weeks with product managers from Saudi companies, with live sessions every Tuesday.',
              'The offer runs until December {#15}.'
            ]
          ],
          smart: [],
          promo: { cta: 'Book your seat', tiles: [] }
        },
        {
          s: 'Quick question about the API',
          m: [
            [
              'Noura, should we set a rate limit for the partner API? I suggest {#60} requests a minute to start.',
              'Majed'
            ]
          ],
          smart: [
            'Yes, {#60} is a good start.',
            'Let us ask Faisal first.',
            'I will get back to you after the meeting.'
          ]
        },
        {
          s: 'Photos from the AlUla trip',
          m: [['Here is the best photo from our AlUla trip. I will send the rest in the group.', 'Omar']],
          smart: ['Great photo, thanks!', 'Please send the rest.', 'Shall we go again in spring?']
        },
        {
          s: 'Notes from Sunday’s meeting',
          m: [
            [
              'Lama, here are the notes from Sunday’s meeting:',
              'User tests start on December {#7}, Reem prepares the prototypes, and I arrange the sessions.',
              'Noura'
            ]
          ],
          smart: []
        },
        {
          s: 'Leave request: December {#20} to January {#3}',
          m: [
            [
              'Hello,',
              'I would like annual leave from December {#20} to January {#3}. Faisal has approved it.',
              'Noura Alharbi'
            ]
          ],
          smart: []
        },
        {
          s: 'Congratulations! You won a {$5000} voucher',
          m: [
            [
              'Click the link within {#24} hours to claim your prize, and enter your card details to confirm who you are.'
            ]
          ],
          smart: []
        },
        {
          s: 'Last chance: free shipping today',
          m: [['Free shipping on every order until midnight.']],
          smart: [],
          promo: { cta: 'Shop now', tiles: [] }
        },
        {
          s: 'Client deck draft ready for review',
          m: [
            [
              'Noura, I have finished the deck draft for the Namaa meeting and added a slide on the timeline, as you asked.',
              'Lama'
            ]
          ],
          smart: ['Thanks Lama, I will look now.', 'Excellent!', 'Did you add the prices?']
        }
      ],
      draft: {
        s: 'Proposed delivery plan',
        body: 'Dear Abdullah, here is our proposed plan to deliver phase two in three parts…'
      },
      invite: {
        title: 'App design review',
        place: 'Meeting room {#3}, fifth floor',
        going: 'Going?',
        answers: { yes: 'Yes', maybe: 'Maybe', no: 'No' },
        answered: { yes: 'You are going', maybe: 'You might go', no: 'You are not going' },
        organizer: 'Organizer',
        guests: 'Guests',
        count: '{a} yes, {b} awaiting',
        when: 'When',
        where: 'Where',
        open: 'Open in calendar'
      },
      flight: {
        airline: 'Oasis Air',
        ref: 'Booking reference',
        flight: 'Flight',
        cities: ['Riyadh', 'Jeddah'],
        duration: '1 h {#35} min',
        direct: 'Nonstop',
        passenger: 'Passenger',
        seat: 'Seat',
        cabin: 'Cabin',
        economy: 'Economy',
        bags: 'Baggage',
        bagsValue: '{#23} kg',
        open: 'Check-in is open now',
        checkin: 'Check in',
        checked: 'You are checked in, and your boarding pass is ready.',
        pass: 'Show boarding pass',
        manage: 'Manage booking',
        passTitle: 'Boarding pass',
        boarding: 'Boarding',
        gate: 'Gate',
        gateValue: 'Shown later',
        group: 'Group',
        date: 'Date',
        scan: 'Show this code at the gate.'
      },
      receipt: {
        items: ['Ethiopian specialty beans, {#250} g', 'Paper filters', 'Ceramic cup'],
        head: ['Item', 'Qty', 'Amount'],
        caption: 'Order details',
        sub: 'Subtotal',
        ship: 'Delivery',
        total: 'Total',
        vat: 'Includes VAT',
        paid: 'Paid with Apple Pay',
        address: 'Delivered to: Al Yasmin, Riyadh',
        track: 'Track your order'
      },
      ui: {
        compose: 'Compose',
        newMessage: 'New message',
        menu: 'Main menu',
        search: 'Search mail',
        searchMailFor: 'Search mail for “{q}”',
        palFolders: 'Folders',
        palActs: 'Actions',
        offline: 'Work offline',
        online: 'Go back online',
        clearSearch: 'Clear search',
        help: 'Keyboard shortcuts',
        settings: 'Settings',
        account: 'Your account',
        manage: 'Manage your account',
        addAccount: 'Add another account',
        signOut: 'Sign out',
        folders: 'Folders',
        labels: 'Labels',
        newLabel: 'New label',
        storage: '{used} of {total} used',
        moreStorage: 'Get more storage',
        selectAll: 'Select all',
        selectMenu: 'Selection options',
        selectOptions: ['All', 'None', 'Read', 'Unread', 'Starred', 'Unstarred'],
        refresh: 'Refresh',
        checking: 'Checking for new mail…',
        viewOptions: 'View options',
        sort: 'Sort',
        sorts: ['Newest first', 'Oldest first', 'Unread first'],
        density: 'Density',
        densities: ['Comfortable', 'Compact'],
        range: '{a}–{b} of {n}',
        newerPage: 'Newer',
        olderPage: 'Older',
        picked: '{n} selected',
        clearPicked: 'Clear selection',
        archive: 'Archive',
        remove: 'Delete',
        markRead: 'Mark as read',
        markUnread: 'Mark as unread',
        snooze: 'Snooze',
        labelAs: 'Label as',
        reportSpam: 'Report spam',
        notSpam: 'Not spam',
        toInbox: 'Move to Inbox',
        forever: 'Delete forever',
        unsnooze: 'Unsnooze',
        more: 'More',
        back: 'Back to {name}',
        star: 'Star',
        important: 'Important',
        notImportant: 'Mark as not important',
        markImportant: 'Mark as important',
        pick: 'Select “{name}”',
        unreadWord: 'Unread',
        hasFiles: 'Has attachments',
        draftWord: 'Draft',
        toWord: 'To: {names}',
        snoozedUntil: 'Until {when}',
        scheduledFor: 'Sends {when}',
        noSubject: '(no subject)',
        snoozeUntil: 'Snooze until…',
        snoozeOptions: ['Later today', 'Tomorrow', 'This weekend', 'Next week'],
        pickTime: 'Pick date & time',
        schedTitle: 'Schedule send',
        schedOptions: ['Tomorrow morning', 'Tomorrow afternoon', 'Sunday morning'],
        date: 'Date',
        time: 'Time',
        save: 'Save',
        cancel: 'Cancel',
        close: 'Close',
        today: 'Today',
        tomorrow: 'Tomorrow',
        pastTime: 'Pick a time that has not passed yet.',
        readEmpty: ['Pick a message to read', 'Unread in Inbox: {n}'],
        searchFor: 'Results for “{q}”: {n}',
        searchAll: 'Search results: {n}',
        chipsLabel: 'Search filters',
        from: 'From',
        fromWho: 'From: {name}',
        anyone: 'Anyone',
        hasAttachment: 'Has attachment',
        isUnread: 'Is unread',
        clearChips: 'Clear filters',
        vacation: 'Your vacation responder is on from {a} to {b}.',
        endNow: 'End now',
        spamNote: 'Messages that stay in Spam for more than {#30} days are deleted automatically.',
        emptySpam: 'Delete all spam now',
        trashNote: 'Messages that stay in Trash for more than {#30} days are deleted automatically.',
        emptyTrash: 'Empty Trash now',
        confirmTrash: [
          'Empty Trash?',
          'Every message in Trash will be deleted forever. This cannot be undone.',
          'Empty Trash'
        ],
        confirmSpam: [
          'Delete all spam?',
          'Every spam message will be deleted forever. This cannot be undone.',
          'Delete them'
        ],
        confirmForever: [
          'Delete forever?',
          'This conversation will be deleted forever. This cannot be undone.',
          'Delete forever'
        ],
        toMe: 'to me',
        toNames: 'to {names}',
        details: 'Message details',
        fromL: 'From',
        toL: 'To',
        ccL: 'Cc',
        dateL: 'Date',
        subjectL: 'Subject',
        securityL: 'Security',
        tls: 'Standard encryption (TLS)',
        expandAll: 'Expand all messages',
        collapseAll: 'Collapse the messages',
        reply: 'Reply',
        replyAll: 'Reply all',
        forward: 'Forward',
        smart: 'Suggested replies',
        attachments: 'Attachments: {n}',
        preview: 'Preview {name}',
        download: 'Download {name}',
        downloadShort: 'Download',
        page: 'Page {a} of {b}',
        prevPage: 'Previous page',
        nextPage: 'Next page',
        prevFile: 'Previous attachment',
        nextFile: 'Next attachment',
        position: '{a} of {b}',
        newer: 'Newer conversation',
        older: 'Older conversation',
        unsubscribe: 'Unsubscribe',
        unsubTitle: 'Unsubscribe from {name}?',
        unsubText: 'You will stop getting emails from {name} at this address:',
        unsubbed: 'You unsubscribed from these emails.',
        spamWarn: 'This message looks like a scam. Do not open its links or enter your details.',
        schedNote: 'This message will be sent {when}.',
        cancelSend: 'Cancel send',
        print: 'Print',
        block: 'Block the sender',
        to: 'To',
        cc: 'Cc',
        bcc: 'Bcc',
        subject: 'Subject',
        body: 'Message body',
        bodyPh: 'Write your message here…',
        removeAddress: 'Remove {name}',
        badAddress: 'Not a valid address',
        needTo: 'Add at least one recipient.',
        fixAddress: 'Fix the address marked in red: {a}',
        waitUpload: 'Wait until the attachments finish uploading.',
        suggestions: 'Suggestions from your contacts',
        bold: 'Bold',
        italic: 'Italic',
        underline: 'Underline',
        bullets: 'Bulleted list',
        numbers: 'Numbered list',
        link: 'Insert link',
        clearFormat: 'Remove formatting',
        formatting: 'Formatting',
        linkText: 'Text',
        linkUrl: 'Web address',
        insert: 'Insert',
        badUrl: 'Type an address that starts with https://',
        attach: 'Attach files',
        recent: 'Recent files',
        fromComputer: 'From your computer…',
        uploading: 'Uploading: {n}',
        removeFile: 'Remove {name}',
        send: 'Send',
        sendOptions: 'More send options',
        discard: 'Discard draft',
        minimize: 'Minimize',
        restore: 'Restore the window',
        full: 'Full screen',
        exitFull: 'Exit full screen',
        draftTitle: 'Save this message as a draft?',
        draftText: 'You can finish it later from Drafts.',
        saveDraft: 'Save draft',
        discardDraft: 'Discard',
        keepWriting: 'Keep writing',
        forwarded: '---------- Forwarded message ----------',
        replyTo: 'Reply to {name}',
        replyModes: ['Reply', 'Reply all', 'Forward'],
        replyMode: 'Reply type',
        signature: 'Noura Alharbi · Product manager, Rawasi Tech',
        viewMessage: 'View message',
        undo: 'Undo',
        dismiss: 'Dismiss',
        labelName: 'Label name',
        labelColor: 'Color',
        colorN: 'Color {n}',
        createLabel: 'Create label',
        labelHint: 'Up to {n} characters',
        labelRequired: 'Type a name for the label.',
        labelTaken: 'A label with this name already exists.',
        labelLong: 'The name is longer than {n} characters.',
        removeLabel: 'Remove the label “{name}”',
        createNew: 'Create new label',
        shortcutsOn: 'Shortcuts are on. You can turn them off in Settings.',
        shortcutsOff: 'Shortcuts are off. Turn them on in Settings.',
        general: 'General',
        sigTitle: 'Signature',
        sigOn: 'Add the signature to my messages',
        vacTitle: 'Vacation responder',
        vacOn: 'Turn on the vacation responder',
        firstDay: 'First day',
        lastDay: 'Last day',
        vacSubject: 'Subject',
        vacMessage: 'Message',
        vacSubjectDefault: 'Out of office',
        vacMessageDefault: 'Thanks for your message. I am on leave at the moment and will reply when I am back.',
        contactsOnly: 'Only reply to my contacts',
        dateOrder: 'The last day must come after the first day.',
        undoSend: 'Undo send period',
        undoOptions: ['{#5} seconds', '{#10} seconds', '{#20} seconds', '{#30} seconds'],
        smartTitle: 'Suggested replies',
        smartOn: 'Show suggested replies under messages',
        keysTitle: 'Keyboard shortcuts',
        keysOn: 'Turn shortcuts on',
        saveSettings: 'Save changes'
      },
      empty: {
        inbox: ['You’re all caught up!', 'Nothing new in “{cat}”. Enjoy your day.'],
        starred: ['No starred messages', 'Star important messages to find them here quickly.'],
        snoozed: ['Nothing snoozed', 'Snooze a message to bring it back to your Inbox when you choose.'],
        sent: ['Nothing sent yet', 'The messages you send show here.'],
        drafts: ['No drafts', 'Messages you save before sending show here.'],
        scheduled: ['Nothing scheduled', 'Choose “Schedule send” to send a message later.'],
        spam: ['No spam here, great!', 'We keep spam and scams away from your Inbox.'],
        trash: ['Trash is empty', 'Deleted messages stay here for {#30} days.'],
        label: ['No messages with this label', 'Label a message from the “Label as” menu to see it here.'],
        search: ['No messages match your search', 'Try other words, or remove some filters.']
      },
      shortcuts: [
        ['J', 'Older conversation'],
        ['K', 'Newer conversation'],
        ['O', 'Open the conversation'],
        ['U', 'Back to the list'],
        ['E', 'Archive'],
        ['#', 'Delete'],
        ['R', 'Reply'],
        ['A', 'Reply all'],
        ['F', 'Forward'],
        ['C', 'Compose'],
        ['S', 'Star'],
        ['X', 'Select the conversation'],
        ['/', 'Search'],
        ['?', 'This list'],
        ['Esc', 'Close what is open']
      ],
      toasts: {
        queued: 'The message will be sent once you are back online.',
        archived: ['Conversation archived.', '{n} conversations archived.'],
        deleted: ['Conversation moved to Trash.', '{n} conversations moved to Trash.'],
        read: ['Conversation marked as read.', '{n} conversations marked as read.'],
        unread: ['Conversation marked as unread.', '{n} conversations marked as unread.'],
        labeled: ['Label “{name}” added.', 'Label “{name}” added to {n} conversations.'],
        unlabeled: ['Label “{name}” removed.', 'Label “{name}” removed from {n} conversations.'],
        snoozed: ['Snoozed until {when}.', '{n} conversations snoozed until {when}.'],
        inbox: ['Conversation moved to Inbox.', '{n} conversations moved to Inbox.'],
        spam: ['Reported as spam.', '{n} conversations reported as spam.'],
        forever: ['Conversation deleted forever.', '{n} conversations deleted forever.'],
        sent: 'Message sent.',
        scheduled: 'Send scheduled for {when}.',
        unscheduled: 'Send canceled. The message is in Drafts.',
        draft: 'Message saved to Drafts.',
        discarded: 'Draft discarded.',
        labelMade: 'Label “{name}” created.',
        rsvp: 'Faisal will see your answer: {answer}.',
        checkin: 'You are checked in for your flight.',
        unsub: 'You unsubscribed from {name}.',
        settings: 'Settings saved.',
        vacationOff: 'Vacation responder turned off.',
        noNew: 'No new messages.',
        newMail: 'A new message arrived.',
        download: 'Downloading {name}.',
        cleared: 'The folder was emptied.',
        calendar: 'The event opened in your calendar.',
        track: 'Your order is on its way and arrives today.',
        manage: 'Your account page is open.',
        addAccount: 'Add another account from your account page.',
        signedOut: 'This is an example: you stay signed in.',
        storage: 'You have enough room for now, no upgrade needed.',
        printed: 'The conversation is ready to print.',
        blocked: 'Sender blocked. Their messages will go to Spam.',
        site: 'The issue opened in your browser.',
        shop: 'The shop opened in your browser.',
        important: 'Marked as important.',
        notImportant: 'Marked as not important.'
      }
    }
  };

  var TONE_CSS = TONES.map(function (t) {
    return [
      '.ml-av[data-tone="' +
        t +
        '"] { color: color-mix(in srgb, var(--color-' +
        t +
        ') 72%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-' +
        t +
        ') 17%, var(--color-background)); }',
      '.ml-swatch[data-tone="' + t + '"] { background: var(--color-' + t + '); }',
      '.ml-lchip[data-tone="' +
        t +
        '"] { color: color-mix(in srgb, var(--color-' +
        t +
        ') 70%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-' +
        t +
        ') 15%, var(--color-background)); }'
    ].join('\n');
  }).join('\n');

  var CSS = [
    ':where(.ml-app, .sc-layer) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.ml-app, .sc-layer) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.ml-app, .sc-layer) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    ':where(.ml-app, .sc-layer) button:disabled { cursor: default; opacity: 0.45; }',
    '.ml-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.ml-g { display: inline-flex; flex: none; inline-size: 1.25em; block-size: 1.25em; }',
    '.ml-g svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .ml-g[data-mirror="true"] svg { transform: scaleX(-1); }',
    // Icons inside keys keep the key itself as their frame.
    '.ml-ibtn .hw-icon, .ml-item .hw-icon, .ml-mi .hw-icon, .ml-box .hw-icon, .ml-toast .hw-icon, .ml-schip .hw-icon, .ml-alt .hw-icon, .ml-rbtn .hw-icon, .ml-inv-line .hw-icon, .ml-fab .hw-icon, .ml-tabs .hw-icon { inline-size: 1.25em; block-size: 1.25em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ml-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; }',
    '.ml-still { animation: none !important; }',
    // The frame.
    '.ml-app { position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr); block-size: max(var(--sc-view), 24rem); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-surface) 75%, var(--color-background)); font-size: var(--sc-small); }',
    '.ml-top { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-2) var(--space-3); min-inline-size: 0; }',
    '.ml-brand { display: flex; align-items: center; gap: var(--space-2); flex: none; inline-size: calc(12.5rem - 2.25rem - var(--space-4)); min-inline-size: 0; }',
    '.ml-app[data-folded="true"] .ml-brand { inline-size: auto; }',
    '.ml-mark { display: inline-grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-md); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); box-shadow: var(--shadow-sm); }',
    '.ml-brand > strong { font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.2; white-space: nowrap; }',
    '.ml-search { position: relative; display: flex; align-items: center; gap: var(--space-2); flex: 1 1 14rem; min-inline-size: 0; max-inline-size: 42rem; block-size: 2.6rem; padding-inline: var(--space-3) var(--space-1); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.ml-search:focus-within { border-color: var(--color-primary); box-shadow: var(--shadow-md); }',
    '.ml-search input { flex: 1; min-inline-size: 0; block-size: 100%; color: var(--color-on-surface); background: none; border: 0; outline: none; font-size: var(--sc-body); }',
    '.ml-search input::-webkit-search-cancel-button { display: none; }',
    '.ml-tools { display: flex; align-items: center; gap: var(--space-1); margin-inline-start: auto; }',
    '.ml-ibtn { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-full); color: var(--color-muted-text); transition: background-color 0.15s, color 0.15s, transform 0.15s; }',
    '.ml-ibtn:hover:not(:disabled), .ml-ibtn[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.ml-ibtn:active:not(:disabled) { transform: scale(0.94); }',
    '.ml-ibtn[data-size="s"] { inline-size: 1.85rem; block-size: 1.85rem; }',
    '.ml-ibtn[data-flip="back"] > .hw-icon { transform: rotate(180deg); }',
    '.ml-ibtn[data-flip="down"] > .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .ml-ibtn[data-flip="down"] > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.ml-me { inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-full); }',
    '.ml-av { display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; line-height: 1; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.ml-av[data-size="s"] { inline-size: 1.75rem; block-size: 1.75rem; font-size: 0.75rem; }',
    TONE_CSS,
    // The side column.
    '.ml-body { display: grid; grid-template-columns: 12.5rem minmax(0, 1fr); min-block-size: 0; min-inline-size: 0; }',
    '.ml-app[data-folded="true"] .ml-body { grid-template-columns: 4.5rem minmax(0, 1fr); }',
    '.ml-side { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: var(--space-3); min-block-size: 0; min-inline-size: 0; padding-block: var(--space-1) var(--space-3); padding-inline: var(--space-2); }',
    '.ml-side-scroll { display: grid; align-content: start; gap: var(--space-3); min-block-size: 0; overflow-y: auto; overflow-x: hidden; padding: 2px; }',
    '.ml-compose-key { justify-self: start; box-shadow: var(--shadow-md); transition: box-shadow 0.15s, transform 0.15s; }',
    '.ml-compose-key:hover { box-shadow: var(--shadow-lg); transform: translateY(-1px); }',
    '.ml-pencil { display: inline-grid; place-items: center; inline-size: 3rem; block-size: 3rem; border-radius: var(--radius-lg); color: var(--color-on-primary); background: var(--color-primary); box-shadow: var(--shadow-md); }',
    '.ml-nav { display: grid; gap: 1px; margin: 0; padding: 0; list-style: none; }',
    '.ml-nav-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-3) 0; color: var(--color-on-surface); font-weight: 700; font-size: var(--sc-small); }',
    '.ml-item { display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; min-block-size: 2.1rem; padding-inline: var(--space-3) var(--space-3); border-radius: var(--radius-full); color: var(--color-on-surface); font-size: var(--sc-small); transition: background-color 0.15s; }',
    '.ml-item:hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ml-item[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 17%, transparent); font-weight: 700; }',
    '.ml-item > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-item > small { font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    '.ml-item[data-bold="true"] { font-weight: 700; }',
    '.ml-swatch { flex: none; inline-size: 0.8rem; block-size: 0.8rem; margin-inline: 0.22rem; border-radius: 3px; background: var(--color-primary); }',
    '.ml-store { display: grid; gap: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-store button { justify-self: start; color: var(--color-accent-text); font-weight: 700; }',
    '.ml-meter { display: block; block-size: 0.35rem; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.ml-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.3s ease-out; }',
    '.ml-app[data-folded="true"] .ml-body > .ml-side .ml-item { justify-content: center; padding-inline: 0; }',
    '.ml-app[data-folded="true"] .ml-body > .ml-side .ml-item > :not(.ml-g):not(.hw-icon):not(.ml-swatch), .ml-app[data-folded="true"] .ml-body > .ml-side .ml-nav-head, .ml-app[data-folded="true"] .ml-body > .ml-side .ml-store > :not(.ml-meter) { display: none; }',
    '.ml-app[data-folded="true"] .ml-body > .ml-side .ml-item[data-dot="true"] { position: relative; }',
    '.ml-app[data-folded="true"] .ml-body > .ml-side .ml-item[data-dot="true"]::after { content: ""; position: absolute; inset-block-start: 0.35rem; inset-inline-end: 0.7rem; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-danger); }',
    // The two panes.
    '.ml-main { position: relative; display: grid; grid-template-columns: minmax(15rem, 0.95fr) minmax(0, 1.25fr); gap: var(--space-2); min-block-size: 0; min-inline-size: 0; padding-block-end: var(--space-2); padding-inline-end: var(--space-2); }',
    '.ml-pane { display: flex; flex-direction: column; min-block-size: 0; min-inline-size: 0; overflow: hidden; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }',
    '.ml-tbar { display: flex; flex-wrap: wrap; align-items: center; gap: 2px var(--space-1); min-block-size: 2.9rem; padding-block: var(--space-1); padding-inline: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.ml-tbar-end { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; margin-inline-start: auto; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    '.ml-tbar-end > span { padding-inline: var(--space-2); white-space: nowrap; }',
    '.ml-tbar .ml-sep { inline-size: 1px; block-size: 1.4rem; margin-inline: var(--space-1); background: var(--color-border); }',
    '.ml-tbar strong { padding-inline: var(--space-2); font-size: var(--sc-small); }',
    '.ml-pickall { display: inline-flex; align-items: center; border-radius: var(--radius-md); }',
    '.ml-pickall .ml-box { display: inline-grid; }',
    '.ml-tabs { display: flex; border-block-end: 1px solid var(--color-border); overflow-x: auto; scrollbar-width: none; }',
    '.ml-tabs > button { flex: 1 0 auto; display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); border-block-end: 3px solid transparent; font-size: var(--sc-small); font-weight: 700; white-space: nowrap; transition: color 0.15s, background-color 0.15s; }',
    '.ml-tabs > button:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.ml-tabs > button[aria-selected="true"] { color: var(--color-accent-text); border-block-end-color: var(--color-primary); }',
    '.ml-tab-n { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); font-size: 0.75rem; font-variant-numeric: tabular-nums; }',
    '.ml-banner { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); background: color-mix(in srgb, var(--color-warning) 13%, var(--color-background)); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.ml-banner > span { flex: 1 1 12rem; min-inline-size: 0; }',
    '.ml-banner[data-tone="plain"] { background: var(--color-surface); color: var(--color-muted-text); }',
    '.ml-textkey { color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.ml-schips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.ml-schip { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 3px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color 0.15s, border-color 0.15s; }',
    '.ml-schip:hover { border-color: var(--color-primary); }',
    '.ml-schip[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); border-color: var(--color-primary); font-weight: 700; }',
    '.ml-schip[data-menu] > .hw-icon { transform: rotate(90deg); inline-size: 1em; block-size: 1em; }',
    '.scene[dir="rtl"] .ml-schip[data-menu] > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.ml-shead { padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; border-block-end: 1px solid var(--color-border); }',
    '.ml-app mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 38%, transparent); border-radius: 2px; }',
    // The list.
    '.ml-list { flex: 1; min-block-size: 0; margin: 0; padding: 0; list-style: none; overflow-y: auto; overscroll-behavior: contain; }',
    '.ml-row { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: var(--space-1) var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-3); border-block-end: 1px solid var(--color-border); transition: background-color 0.15s; }',
    '.ml-row:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }',
    '.ml-row[data-unread="true"] { background: color-mix(in srgb, var(--color-primary) 4%, var(--color-background)); }',
    '.ml-row[data-unread="true"]::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 3px; background: var(--color-primary); }',
    '.ml-row[data-current="true"] { background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.ml-row[data-picked="true"] { background: color-mix(in srgb, var(--color-primary) 15%, var(--color-background)); }',
    '.ml-row[data-cursor="true"]::after { content: ""; position: absolute; inset: 2px; border: 2px solid color-mix(in srgb, var(--color-primary) 40%, transparent); border-radius: var(--radius-sm); pointer-events: none; }',
    '.ml-row[data-new="true"] { animation: ml-arrive 0.45s ease-out; }',
    '.ml-pick { position: relative; display: inline-grid; place-items: center; inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--radius-full); }',
    '.ml-box { display: none; place-items: center; flex: none; inline-size: 1.15rem; block-size: 1.15rem; color: var(--color-on-primary); border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-background); transition: background-color 0.15s; }',
    '[aria-checked="true"] > .ml-box, [aria-checked="mixed"] > .ml-box { background: var(--color-primary); border-color: var(--color-primary); }',
    '[aria-checked="mixed"] > .ml-box::after { content: ""; inline-size: 0.55em; block-size: 2px; background: currentColor; }',
    '.ml-row:hover .ml-pick > .ml-box, .ml-pick:focus-visible > .ml-box, .ml-list[data-picking="true"] .ml-pick > .ml-box, .ml-list[data-dense="true"] .ml-pick > .ml-box { display: inline-grid; }',
    '.ml-row:hover .ml-pick > .ml-av, .ml-pick:focus-visible > .ml-av, .ml-list[data-picking="true"] .ml-pick > .ml-av, .ml-list[data-dense="true"] .ml-pick > .ml-av { display: none; }',
    '.ml-open { display: grid; gap: 1px; min-inline-size: 0; text-align: start; line-height: 1.45; }',
    '.ml-from { display: flex; align-items: baseline; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-body); }',
    '.ml-from > span:first-child { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-from > small { flex: none; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-from[data-draft="true"] > span:first-child > b { color: var(--color-danger); }',
    '.ml-subj { display: flex; align-items: center; gap: var(--space-1); min-inline-size: 0; }',
    '.ml-subj > span:last-child, .ml-snip { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-snip { color: var(--color-muted-text); }',
    '.ml-row[data-unread="true"] .ml-from, .ml-row[data-unread="true"] .ml-subj { font-weight: 700; }',
    '.ml-lchip { display: inline-flex; flex: none; align-items: center; gap: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); font-size: 0.75em; font-weight: 700; line-height: 1.65; white-space: nowrap; }',
    '.ml-lchip > button { display: inline-grid; place-items: center; inline-size: 1.1rem; block-size: 1.1rem; margin-inline-end: -0.25rem; border-radius: 50%; }',
    '.ml-lchip > button .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; }',
    '.ml-fchips { display: flex; flex-wrap: wrap; gap: var(--space-1); margin-block-start: var(--space-1); }',
    '.ml-fchip { display: inline-flex; align-items: center; gap: var(--space-1); max-inline-size: 100%; padding-block: 1px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); color: var(--color-on-surface); font-size: 0.78em; font-weight: 400; }',
    '.ml-fchip > bdi { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-fchip > .ml-g { inline-size: 1.1em; block-size: 1.1em; }',
    '[data-kind="pdf"] > .ml-g, .ml-g[data-kind="pdf"] { color: var(--color-danger); }',
    '[data-kind="img"] > .ml-g, .ml-g[data-kind="img"] { color: var(--color-info); }',
    '[data-kind="cal"] > .ml-g, .ml-g[data-kind="cal"] { color: var(--color-primary); }',
    '[data-kind="sheet"] > .ml-g, .ml-g[data-kind="sheet"] { color: var(--color-success); }',
    '.ml-meta { display: grid; justify-items: end; gap: 2px; color: var(--color-muted-text); font-size: var(--sc-small); white-space: nowrap; }',
    '.ml-time { display: inline-flex; align-items: center; gap: 3px; font-variant-numeric: tabular-nums; }',
    '.ml-time > .ml-g { inline-size: 1em; block-size: 1em; }',
    '.ml-time[data-when="true"] { color: color-mix(in srgb, var(--color-warning) 70%, var(--color-on-surface)); font-weight: 700; }',
    '.ml-row[data-unread="true"] .ml-time { color: var(--color-accent-text); font-weight: 700; }',
    '.ml-flags { display: flex; align-items: center; }',
    '.ml-star[aria-pressed="true"], .ml-imp[aria-pressed="true"] { color: color-mix(in srgb, var(--color-warning) 82%, var(--color-on-surface)); }',
    '.ml-star:active .ml-g, .ml-imp:active .ml-g { transform: scale(1.25); }',
    '.ml-star .ml-g, .ml-imp .ml-g { transition: transform 0.2s ease-out; }',
    '.ml-acts { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); z-index: 2; display: flex; gap: 1px; padding: 2px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); box-shadow: var(--shadow-md); opacity: 0; pointer-events: none; transform: translateY(-3px); transition: opacity 0.15s ease-out, transform 0.15s ease-out; }',
    '.ml-row:hover .ml-acts, .ml-row:focus-within .ml-acts, .ml-row[data-menu="true"] .ml-acts { opacity: 1; pointer-events: auto; transform: none; }',
    '.ml-list[data-dense="true"] .ml-row { padding-block: var(--space-2); }',
    '.ml-list[data-dense="true"] .ml-snip, .ml-list[data-dense="true"] .ml-fchips { display: none; }',
    '.ml-list[data-dense="true"] .ml-pick { inline-size: 1.6rem; block-size: 1.6rem; }',
    '.ml-list[data-dense="true"] .ml-from { font-size: var(--sc-small); }',
    '.ml-skel { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-2) var(--space-3); padding: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.ml-skel > span { display: block; border-radius: var(--radius-sm); background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 6%, transparent), color-mix(in srgb, var(--color-on-surface) 13%, transparent), color-mix(in srgb, var(--color-on-surface) 6%, transparent)); background-size: 200% 100%; animation: ml-shim 1.1s linear infinite; }',
    '.ml-skel > span:first-child { grid-row: span 2; inline-size: 2.25rem; block-size: 2.25rem; border-radius: 50%; }',
    '.ml-skel > span:nth-child(2) { block-size: 0.8rem; inline-size: 55%; }',
    '.ml-skel > span:nth-child(3) { block-size: 0.7rem; inline-size: 85%; }',
    // Empty states.
    '.ml-empty { flex: 1; display: grid; justify-items: center; align-content: center; gap: var(--space-2); padding-block: var(--space-6); padding-inline: var(--space-4); text-align: center; }',
    '.ml-empty > strong { font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; }',
    '.ml-empty > p { margin: 0; max-inline-size: 22rem; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-empty-art { position: relative; display: grid; place-items: center; inline-size: 5rem; block-size: 5rem; margin-block-end: var(--space-2); border-radius: 50%; color: var(--color-accent-text); background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--color-primary) 26%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 14%, var(--color-background))); animation: ml-pop 0.4s ease-out; }',
    '.ml-empty-art > .ml-g, .ml-empty-art > .hw-icon { inline-size: 2.2rem; block-size: 2.2rem; }',
    '.ml-empty-art::before, .ml-empty-art::after { content: ""; position: absolute; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-warning); }',
    '.ml-empty-art::before { inset-block-start: 0.2rem; inset-inline-end: 0.1rem; }',
    '.ml-empty-art::after { inset-block-end: 0.5rem; inset-inline-start: -0.3rem; inline-size: 0.35rem; block-size: 0.35rem; background: var(--color-secondary); }',
    // Reading.
    '.ml-read { position: relative; }',
    '.ml-rscroll { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; }',
    '.ml-rbar .ml-ibtn[data-k="r-back"] { margin-inline-end: var(--space-1); }',
    '.ml-rhead { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-4) var(--space-2); padding-inline: var(--space-5); }',
    '.ml-rhead h2 { flex: 1 1 100%; margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.35; overflow-wrap: anywhere; }',
    '.ml-rhead .ml-imp { margin-inline-start: auto; }',
    '.ml-warn { display: flex; align-items: start; gap: var(--space-2); margin-block: 0 var(--space-2); margin-inline: var(--space-5); padding: var(--space-3); border-radius: var(--radius-md); color: color-mix(in srgb, var(--color-danger) 78%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-danger) 10%, var(--color-background)); font-size: var(--sc-small); }',
    '.ml-warn[data-tone="info"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.ml-warn > span { flex: 1; min-inline-size: 0; }',
    '.ml-conv { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding-block: 0 var(--space-2); padding-inline: var(--space-5); list-style: none; }',
    '.ml-msg { border-block-end: 1px solid var(--color-border); }',
    '.ml-msg:last-child { border-block-end: 0; }',
    '.ml-mcol { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); border-radius: var(--radius-sm); font-size: var(--sc-small); transition: background-color 0.15s; }',
    '.ml-mcol:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.ml-mcol > span:nth-child(2) { display: grid; min-inline-size: 0; }',
    '.ml-mcol small { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-muted-text); }',
    '.ml-mcol > span:last-child { color: var(--color-muted-text); white-space: nowrap; }',
    '.ml-mhead { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: var(--space-3); padding-block: var(--space-4) var(--space-2); }',
    '.ml-who { display: grid; justify-items: start; gap: 1px; min-inline-size: 0; font-size: var(--sc-small); }',
    '.ml-who > span { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); min-inline-size: 0; }',
    '.ml-who strong { font-size: var(--sc-body); }',
    '.ml-who bdi { min-inline-size: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ml-tome { display: inline-flex; align-items: center; gap: 2px; color: var(--color-muted-text); border-radius: var(--radius-sm); }',
    '.ml-tome:hover { color: var(--color-on-surface); }',
    '.ml-tome > .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; transform: rotate(90deg); }',
    '.scene[dir="rtl"] .ml-tome > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.ml-tome[aria-expanded="true"] > .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .ml-tome[aria-expanded="true"] > .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.ml-textkey[data-k="unsub"] { margin-inline-start: var(--space-1); }',
    '.ml-mtime { display: flex; align-items: center; gap: 2px; color: var(--color-muted-text); font-size: var(--sc-small); white-space: nowrap; }',
    '.ml-details { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-1) var(--space-3); margin-block: 0 var(--space-2); margin-inline-start: calc(2.25rem + var(--space-3)); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); animation: ml-drop 0.16s ease-out; }',
    '.ml-details dt { color: var(--color-muted-text); }',
    '.ml-details dd { margin: 0; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.ml-mbody { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding-block: var(--space-1) var(--space-4); padding-inline-start: calc(2.25rem + var(--space-3)); font-size: var(--sc-body); }',
    '.ml-mbody p { margin: 0; overflow-wrap: anywhere; }',
    '.ml-mbody ul, .ml-mbody ol { margin: 0; padding-inline-start: 1.4em; }',
    '.ml-sig { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ml-quote { display: grid; gap: var(--space-1); padding-inline-start: var(--space-3); border-inline-start: 3px solid var(--color-border); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-quote p { margin: 0; overflow-wrap: anywhere; }',
    '.ml-link { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 2px; }',
    // Attachments.
    '.ml-atts { display: grid; gap: var(--space-2); }',
    '.ml-atts > strong { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-att-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(10.5rem, 100%), 1fr)); gap: var(--space-3); }',
    '.ml-att { position: relative; display: grid; overflow: hidden; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: box-shadow 0.18s ease-out, transform 0.18s ease-out; }',
    '.ml-att:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }',
    '.ml-att-thumb { position: relative; display: block; inline-size: 100%; aspect-ratio: 16 / 10; overflow: hidden; background: var(--color-surface); }',
    '.ml-att-info { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); font-size: var(--sc-small); }',
    '.ml-att-info > span:nth-child(2) { display: grid; justify-items: start; flex: 1; min-inline-size: 0; }',
    '.ml-att-info bdi { max-inline-size: 100%; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-att-info small { color: var(--color-muted-text); }',
    // Pictures drawn in CSS.
    '.ml-art { position: absolute; inset: 0; display: block; overflow: hidden; }',
    '.ml-art > span { position: absolute; display: block; }',
    '.ml-art[data-art="ui"] { background: linear-gradient(160deg, color-mix(in srgb, var(--color-primary) 22%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 18%, var(--color-background))); }',
    '.ml-art[data-art="ui"] > .ml-a-phone { inset-block: 9% -12%; inset-inline: 33%; overflow: hidden; border-radius: 14% / 9%; background: var(--color-background); border: 3px solid color-mix(in srgb, var(--color-on-surface) 85%, var(--color-background)); box-shadow: var(--shadow-lg); }',
    '.ml-a-phone > span { position: absolute; display: block; border-radius: 4px; }',
    '.ml-a-phone > span:nth-child(1) { inset-block-start: 9%; inset-inline: 10%; block-size: 6%; inline-size: 48%; background: color-mix(in srgb, var(--color-on-surface) 75%, transparent); }',
    '.ml-a-phone > span:nth-child(2) { inset-block-start: 20%; inset-inline: 10%; block-size: 26%; border-radius: 8px; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.ml-a-phone > span:nth-child(3) { inset-block-start: 51%; inset-inline: 10% 52%; block-size: 16%; background: color-mix(in srgb, var(--color-success) 30%, var(--color-background)); }',
    '.ml-a-phone > span:nth-child(4) { inset-block-start: 51%; inset-inline: 52% 10%; block-size: 16%; background: color-mix(in srgb, var(--color-warning) 35%, var(--color-background)); }',
    '.ml-a-phone > span:nth-child(5) { inset-block-start: 72%; inset-inline: 10%; block-size: 8%; border-radius: 99px; background: var(--color-primary); }',
    '.ml-art[data-art="intro"] { background: color-mix(in srgb, var(--color-secondary) 14%, var(--color-background)); }',
    '.ml-art[data-art="intro"] > span:nth-child(1) { inset-block-start: 12%; inset-inline-start: 50%; inline-size: 34%; aspect-ratio: 1; margin-inline-start: -17%; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--color-warning), var(--color-primary)); box-shadow: var(--shadow-md); }',
    '.ml-art[data-art="intro"] > span:nth-child(2) { inset-block-start: 66%; inset-inline: 26%; block-size: 6%; border-radius: 4px; background: color-mix(in srgb, var(--color-on-surface) 70%, transparent); }',
    '.ml-art[data-art="intro"] > span:nth-child(3) { inset-block-start: 76%; inset-inline: 34%; block-size: 4%; border-radius: 4px; background: color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.ml-art[data-art="intro"] > span:nth-child(4) { inset-block-start: 85%; inset-inline: 38%; block-size: 7%; border-radius: 99px; background: var(--color-primary); }',
    '.ml-art[data-art="land"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-info) 45%, var(--color-neutral-50)) 0%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)) 62%, color-mix(in srgb, var(--color-warning) 60%, var(--color-danger)) 100%); }',
    '.ml-art[data-art="land"] > span:nth-child(1) { inset-block-start: 14%; inset-inline-start: 68%; inline-size: 13%; aspect-ratio: 1; border-radius: 50%; background: color-mix(in srgb, var(--color-warning) 70%, var(--color-neutral-50)); box-shadow: 0 0 2rem color-mix(in srgb, var(--color-warning) 60%, transparent); }',
    '.ml-art[data-art="land"] > span:nth-child(2) { inset-block: 34% 18%; inset-inline: 6% 46%; background: color-mix(in srgb, var(--color-danger) 55%, var(--color-neutral-900)); clip-path: polygon(0 100%, 8% 40%, 22% 30%, 30% 8%, 52% 0, 66% 20%, 74% 18%, 86% 46%, 100% 100%); }',
    '.ml-art[data-art="land"] > span:nth-child(3) { inset-block: 48% 18%; inset-inline: 48% 0; background: color-mix(in srgb, var(--color-danger) 40%, var(--color-neutral-800)); clip-path: polygon(0 100%, 10% 36%, 34% 22%, 50% 0, 70% 14%, 84% 40%, 100% 52%, 100% 100%); }',
    '.ml-art[data-art="land"] > span:nth-child(4) { inset-block: 80% 0; inset-inline: 0; background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-200)), color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-400))); }',
    '.ml-art[data-art="cal"] { display: grid; place-items: center; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.ml-art[data-art="cal"] > .ml-cal { position: static; font-size: 2.2em; }',
    '.ml-art[data-art="sheet"] { background: repeating-linear-gradient(0deg, transparent 0 14%, color-mix(in srgb, var(--color-success) 30%, transparent) 14% 15%), repeating-linear-gradient(90deg, transparent 0 24%, color-mix(in srgb, var(--color-success) 30%, transparent) 24% 25%), color-mix(in srgb, var(--color-success) 8%, var(--color-background)); }',
    '.ml-art[data-art="pdf"] { background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); }',
    '.ml-art[data-art="pdf"] > .ml-page { inset-block: 12% -40%; inset-inline: 16%; }',
    '.ml-page { display: grid; align-content: start; gap: 4%; padding: 9% 10%; overflow: hidden; color: var(--color-neutral-900); background: var(--color-neutral-50); box-shadow: var(--shadow-md); }',
    '.ml-page > span { display: block; block-size: 0.45em; border-radius: 2px; background: color-mix(in srgb, var(--color-neutral-500) 45%, transparent); }',
    '.ml-page > span[data-h] { block-size: 0.9em; background: var(--color-primary); }',
    '.ml-page > span[data-sub] { block-size: 0.55em; background: color-mix(in srgb, var(--color-neutral-700) 70%, transparent); }',
    '.ml-page > .ml-ptable { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 1px; block-size: auto; padding: 1px; border-radius: 0; background: color-mix(in srgb, var(--color-neutral-400) 60%, transparent); }',
    '.ml-ptable > span { display: block; block-size: 1.1em; background: var(--color-neutral-50); }',
    '.ml-ptable > span:nth-child(-n + 3) { background: color-mix(in srgb, var(--color-primary) 22%, var(--color-neutral-50)); }',
    '.ml-page > .ml-pbars { display: flex; align-items: end; gap: 6%; block-size: 3.5em; background: none; }',
    '.ml-pbars > span { flex: 1; display: block; border-radius: 2px 2px 0 0; background: color-mix(in srgb, var(--color-secondary) 70%, var(--color-neutral-50)); }',
    // Kinds of message.
    '.ml-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); font-size: var(--sc-small); }',
    '.ml-inv-top { display: flex; align-items: start; gap: var(--space-3); }',
    '.ml-cal { display: grid; flex: none; inline-size: 3.6em; font-size: 1rem; overflow: hidden; text-align: center; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); }',
    '.ml-cal > span { padding-block: 0.15em; color: var(--color-on-primary); background: var(--color-primary); font-size: 0.7em; font-weight: 700; }',
    '.ml-cal > strong { font-family: var(--font-numerals); font-size: 1.5em; line-height: 1.35; }',
    '.ml-inv-info { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.ml-inv-info > strong { font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.ml-inv-line { display: flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ml-inv-people { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.ml-faces { display: inline-flex; }',
    '.ml-faces > .ml-av { border: 2px solid var(--color-surface); }',
    '.ml-faces > .ml-av + .ml-av { margin-inline-start: -0.5rem; }',
    '.ml-faces > .ml-av[data-yes="true"] { box-shadow: 0 0 0 2px var(--color-success); }',
    '.ml-rsvp { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }',
    '.ml-rsvp > strong { margin-inline-end: var(--space-2); }',
    '.ml-rbtn { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-weight: 700; transition: background-color 0.15s, color 0.15s, border-color 0.15s; }',
    '.ml-rbtn:hover { border-color: var(--color-primary); }',
    '.ml-rbtn[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.ml-rsvp > em { flex-basis: 100%; color: var(--color-muted-text); font-style: normal; }',
    '.ml-flight { gap: 0; padding: 0; overflow: hidden; }',
    '.ml-fl-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); color: var(--color-on-primary); background: linear-gradient(120deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, var(--color-secondary))); }',
    '.ml-fl-head > span { display: inline-flex; align-items: center; gap: var(--space-2); font-weight: 700; }',
    '.ml-fl-route { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: var(--space-3); padding: var(--space-4); }',
    '.ml-fl-end { display: grid; gap: 2px; min-inline-size: 0; }',
    '.ml-fl-end:last-child { text-align: end; }',
    '.ml-fl-code { font-family: var(--font-numerals); font-size: var(--sc-h2); font-weight: 800; line-height: 1.1; }',
    '.ml-fl-end small { color: var(--color-muted-text); }',
    '.ml-fl-mid { display: grid; justify-items: center; gap: 2px; color: var(--color-muted-text); text-align: center; }',
    '.ml-fl-path { position: relative; display: grid; place-items: center; inline-size: clamp(3rem, 14cqi, 7rem); color: var(--color-accent-text); }',
    '.ml-fl-path::before { content: ""; position: absolute; inset-inline: 0; inset-block-start: 50%; border-block-start: 2px dashed var(--color-control-border); }',
    '.ml-fl-path > .ml-g { position: relative; padding-inline: 2px; background: var(--color-surface); }',
    '.ml-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(6.5rem, 100%), 1fr)); gap: var(--space-3); margin: 0; padding-block: 0 var(--space-4); padding-inline: var(--space-4); }',
    '.ml-facts > div { display: grid; gap: 1px; min-inline-size: 0; }',
    '.ml-facts dt { color: var(--color-muted-text); }',
    '.ml-facts dd { margin: 0; font-weight: 700; overflow-wrap: anywhere; }',
    '.ml-fl-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-start: 1px dashed var(--color-control-border); }',
    '.ml-fl-foot > span { flex: 1 1 10rem; display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.ml-fl-foot > span[data-done="true"] { color: color-mix(in srgb, var(--color-success) 75%, var(--color-on-surface)); font-weight: 700; }',
    '.ml-fl-foot > span::before { content: ""; flex: none; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-success); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-success) 20%, transparent); }',
    '.ml-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; line-height: 1.3; transition: background-color 0.15s, border-color 0.15s; }',
    '.ml-alt:hover { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.ml-alt[data-tone="danger"] { color: var(--color-danger); }',
    '.ml-rcpt > p { margin: 0; color: var(--color-muted-text); }',
    '.ml-news { display: grid; gap: var(--space-4); padding: var(--space-5); background: color-mix(in srgb, var(--color-secondary) 7%, var(--color-background)); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.ml-news-mast { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block-end: var(--space-3); border-block-end: 2px solid var(--color-on-surface); }',
    '.ml-news-mast > strong { font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.15; }',
    '.ml-news-mast > small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-news ol { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }',
    '.ml-news li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); }',
    '.ml-news li > b { display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; border-radius: 50%; color: var(--color-on-primary); background: var(--color-secondary); font-family: var(--font-numerals); }',
    '.ml-news li > div { display: grid; gap: 2px; }',
    '.ml-news li strong { font-family: var(--font-heading); }',
    '.ml-news li span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-news-foot { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ml-promo { display: grid; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-lg); background: linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 20%, var(--color-background)), color-mix(in srgb, var(--color-danger) 13%, var(--color-background))); }',
    '.ml-promo > strong { font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.1; overflow-wrap: anywhere; }',
    '.ml-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(7.5rem, 100%), 1fr)); gap: var(--space-2); }',
    '.ml-tile { display: grid; gap: 2px; padding: var(--space-3); background: var(--color-background); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); font-size: var(--sc-small); }',
    '.ml-tile > strong { color: var(--color-danger); font-family: var(--font-numerals); font-size: var(--sc-h3); }',
    '.ml-promo > .hw-btn, .ml-news > .hw-btn, .ml-card .hw-btn { justify-self: start; }',
    // Suggested replies and the reply keys.
    '.ml-smart { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-block: var(--space-2) 0; padding-inline: var(--space-5); }',
    '.ml-smart > button { padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-accent-text); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; transition: background-color 0.15s, transform 0.15s; animation: ml-rise 0.3s ease-out backwards; }',
    '.ml-smart > button:nth-child(2) { animation-delay: 0.06s; }',
    '.ml-smart > button:nth-child(3) { animation-delay: 0.12s; }',
    '.ml-smart > button:hover { background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); transform: translateY(-1px); }',
    '.ml-ract { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-block: var(--space-3) var(--space-5); padding-inline: var(--space-5); }',
    // The composer (the window and the inline reply).
    '.ml-cwrap { pointer-events: none; }',
    '.ml-cwrap[data-full="true"] { pointer-events: auto; display: grid; place-items: center; padding: var(--space-3); background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: ml-fade 0.18s ease-out; }',
    '.ml-compose { pointer-events: auto; position: absolute; inset-block-end: 0; inset-inline-end: var(--space-4); display: grid; grid-template-rows: auto auto minmax(4.5rem, 1fr) auto auto; inline-size: min(34rem, calc(100% - 2 * var(--space-4))); block-size: min(30rem, calc(100% - var(--space-3))); overflow-y: auto; overscroll-behavior: contain; background: var(--color-background); border: 1px solid var(--color-border); border-block-end: 0; border-radius: var(--radius-lg) var(--radius-lg) 0 0; box-shadow: var(--shadow-lg); animation: ml-rise 0.24s ease-out; }',
    '.ml-cwrap[data-full="true"] .ml-compose { position: relative; inset: auto; inline-size: min(60rem, 100%); block-size: 100%; border-block-end: 1px solid var(--color-border); border-radius: var(--radius-lg); animation: ml-pop 0.2s ease-out; }',
    '.ml-compose[data-min="true"] { grid-template-rows: auto; block-size: auto; inline-size: min(20rem, calc(100% - 2 * var(--space-4))); }',
    '.ml-chead { position: sticky; inset-block-start: 0; z-index: 2; display: flex; align-items: center; gap: 2px; min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-4) var(--space-1); background: var(--color-surface); border-radius: var(--radius-lg) var(--radius-lg) 0 0; border-block-end: 1px solid var(--color-border); }',
    '.ml-chead > button:first-child { flex: 1; min-inline-size: 0; padding-block: var(--space-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; text-align: start; }',
    '.ml-cfields { display: grid; grid-template-columns: minmax(0, 1fr); padding-inline: var(--space-4); }',
    '.ml-frow { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); min-block-size: 2.5rem; padding-block: var(--space-1); border-block-end: 1px solid var(--color-border); }',
    '.ml-frow > label { color: var(--color-muted-text); }',
    '.ml-frow > input { flex: 1 1 6rem; min-inline-size: 0; padding-block: var(--space-1); color: var(--color-on-surface); background: none; border: 0; outline: none; font-size: var(--sc-small); }',
    '.ml-frow[data-subject] > input { font-size: var(--sc-body); }',
    '.ml-frow > input:focus-visible, .ml-search input:focus-visible, .ml-compose .ml-ed:focus-visible, .ml-reply .ml-ed:focus-visible { outline: none; }',
    '.ml-frow:focus-within { border-block-end-color: var(--color-primary); }',
    // What is typed takes its own direction (English in an Arabic window, and the other way).
    '.ml-ed, .ml-frow > input, .ml-search input { unicode-bidi: plaintext; }',
    '.ml-ccbcc { display: flex; gap: var(--space-2); margin-inline-start: auto; }',
    '.ml-ccbcc > button { color: var(--color-muted-text); }',
    '.ml-ccbcc > button:hover { color: var(--color-on-surface); text-decoration: underline; }',
    '.ml-achip { display: inline-flex; align-items: center; gap: 2px; max-inline-size: 100%; padding-block: 1px; padding-inline: var(--space-2) 2px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-full); animation: ml-pop 0.16s ease-out; }',
    '.ml-achip > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.ml-achip[data-bad="true"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 8%, var(--color-background)); border-color: var(--color-danger); }',
    '.ml-achip > button { display: inline-grid; place-items: center; flex: none; inline-size: 1.35rem; block-size: 1.35rem; border-radius: 50%; }',
    '.ml-achip > button:hover { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.ml-achip > button .hw-icon { inline-size: 0.9em; block-size: 0.9em; padding: 0; background: none; border: 0; }',
    '.ml-sug { position: absolute; z-index: 5; inset-block-start: calc(100% - 2px); inset-inline-start: 0; display: grid; gap: 1px; inline-size: min(22rem, 100%); margin: 0; padding: var(--space-1); list-style: none; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); animation: ml-drop 0.14s ease-out; }',
    '.ml-sug > li { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); cursor: pointer; }',
    '.ml-sug > li[aria-selected="true"] { background: color-mix(in srgb, var(--color-primary) 13%, var(--color-background)); }',
    '.ml-sug > li > span:last-child { display: grid; justify-items: start; min-inline-size: 0; }',
    '.ml-sug bdi { color: var(--color-muted-text); font-size: 0.85em; overflow-wrap: anywhere; }',
    '.ml-cbody { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); min-block-size: 0; overflow-y: auto; padding-block: var(--space-3); padding-inline: var(--space-4); }',
    '.ml-ed { min-block-size: 5em; outline: none; font-size: var(--sc-body); line-height: var(--line-height); overflow-wrap: anywhere; cursor: text; }',
    '.ml-ed:empty::before { content: attr(data-ph); color: var(--color-muted-text); pointer-events: none; }',
    '.ml-ed ul, .ml-ed ol { margin: 0; padding-inline-start: 1.4em; }',
    '.ml-files { display: grid; gap: var(--space-1); }',
    '.ml-upl { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); animation: ml-rise 0.2s ease-out; }',
    '.ml-upl > span:nth-child(2) { display: grid; justify-items: start; gap: 3px; min-inline-size: 0; }',
    '.ml-upl bdi { max-inline-size: 100%; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-upl small { color: var(--color-muted-text); }',
    '.ml-upl .ml-meter { justify-self: stretch; }',
    '.ml-upl .ml-meter > span { transition: inline-size 0.25s linear; }',
    '.ml-err { margin: 0; padding-block: var(--space-2) 0; padding-inline: var(--space-4); color: var(--color-danger); font-size: var(--sc-small); font-weight: 700; }',
    '.ml-cfmt { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding-block: var(--space-1); padding-inline: var(--space-3); border-block-start: 1px solid var(--color-border); }',
    '.ml-fmt { display: inline-grid; place-items: center; inline-size: 2rem; block-size: 2rem; color: var(--color-muted-text); border-radius: var(--radius-sm); font-size: var(--sc-body); line-height: 1; transition: background-color 0.15s, color 0.15s; }',
    '.ml-fmt:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ml-fmt[aria-pressed="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 15%, transparent); }',
    '.ml-fmt > b { font-family: var(--font-numerals); font-weight: 800; }',
    '.ml-fmt > i { font-family: var(--font-numerals); font-style: italic; font-weight: 700; }',
    '.ml-fmt > u { font-family: var(--font-numerals); font-weight: 700; }',
    '.ml-cfoot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); padding-block: var(--space-2) var(--space-3); padding-inline: var(--space-3); }',
    '.ml-cfoot > .hw-btn { display: inline-flex; align-items: center; gap: var(--space-2); }',
    '.ml-cfoot > [data-end] { margin-inline-start: auto; }',
    '.ml-file-input { display: none; }',
    '.ml-reply { display: grid; grid-template-columns: minmax(0, 1fr); margin-block: var(--space-2) var(--space-5); margin-inline: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); animation: ml-rise 0.22s ease-out; }',
    '.ml-reply > .ml-cbody { overflow: visible; }',
    '.ml-rtop { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-2) 0; padding-inline: var(--space-4); color: var(--color-muted-text); }',
    '.ml-rtop select { padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); font-size: var(--sc-small); }',
    // Menus that float over everything.
    '.ml-float { pointer-events: none; }',
    '.ml-menu { pointer-events: auto; position: absolute; display: grid; gap: 1px; min-inline-size: 13rem; max-inline-size: calc(100% - 1rem); max-block-size: calc(100% - 1rem); overflow-y: auto; padding: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: ml-drop 0.16s ease-out; }',
    '.ml-menu[data-form] { gap: var(--space-3); padding: var(--space-3); inline-size: min(19rem, calc(100% - 1rem)); }',
    '.ml-menu-head { padding-block: var(--space-2) var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); font-weight: 700; }',
    '.ml-menu hr { margin-block: var(--space-1); margin-inline: 0; border: 0; border-block-start: 1px solid var(--color-border); }',
    '.ml-mi { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-sm); text-align: start; }',
    '.ml-mi:hover, .ml-mi:focus-visible { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ml-mi:focus-visible { outline-offset: -2px; }',
    '.ml-mi > span:nth-child(2) { flex: 1; min-inline-size: 0; }',
    '.ml-mi > small { color: var(--color-muted-text); white-space: nowrap; font-variant-numeric: tabular-nums; }',
    '.ml-mi[data-tone="danger"] { color: var(--color-danger); font-weight: 700; }',
    '.ml-mi > .ml-tick { display: inline-grid; place-items: center; flex: none; inline-size: 1.15rem; block-size: 1.15rem; }',
    '.ml-mi[role="menuitemcheckbox"] > .ml-tick { border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); }',
    '.ml-mi[role="menuitemcheckbox"][aria-checked="true"] > .ml-tick, .ml-mi[role="menuitemcheckbox"][aria-checked="mixed"] > .ml-tick { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.ml-mi[aria-checked="mixed"] > .ml-tick::after { content: ""; inline-size: 0.55em; block-size: 2px; background: currentColor; }',
    '.ml-mi > .ml-tick .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ml-acct { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); }',
    '.ml-acct > span { display: grid; justify-items: start; min-inline-size: 0; }',
    '.ml-acct bdi { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // Dialogs, fields, switches.
    '.ml-veil { background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: ml-fade 0.18s ease-out; }',
    '.ml-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.ml-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(30rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: ml-pop 0.2s ease-out; }',
    '.ml-modal[data-wide="true"] { inline-size: min(40rem, 100%); }',
    '.ml-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.ml-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; overflow-wrap: anywhere; }',
    '.ml-modal > p, .ml-modal-text { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ml-modal-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.ml-danger { padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-danger); border-radius: var(--radius-md); font-weight: 700; }',
    '.ml-field { display: grid; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.ml-field > label, .ml-field > .ml-label { font-weight: 700; }',
    '.ml-field > small { color: var(--color-muted-text); }',
    '.ml-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.ml-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.ml-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.ml-input { resize: vertical; min-block-size: 4.5em; }',
    '.ml-error { color: var(--color-danger); font-weight: 700; }',
    '.ml-row2 { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.ml-colors { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ml-colors > button { display: inline-grid; place-items: center; inline-size: 2rem; block-size: 2rem; border: 2px solid transparent; border-radius: 50%; }',
    '.ml-colors > button[aria-pressed="true"] { border-color: var(--color-on-surface); }',
    '.ml-colors .ml-swatch { inline-size: 1.25rem; block-size: 1.25rem; margin: 0; border-radius: 50%; }',
    '.ml-set { display: grid; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }',
    '.ml-set:first-of-type { padding-block-start: 0; border: 0; }',
    '.ml-set > h4 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-body); }',
    '.ml-setrow { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); font-size: var(--sc-small); }',
    '.ml-setrow > label, .ml-setrow > span { min-inline-size: 0; }',
    '.ml-switch { position: relative; flex: none; inline-size: 2.6rem; block-size: 1.5rem; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 24%, transparent); transition: background-color 0.2s; }',
    '.ml-switch::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: calc(1.5rem - 6px); block-size: calc(1.5rem - 6px); border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: transform 0.2s ease-out; }',
    '.ml-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.ml-switch[aria-checked="true"]::after { transform: translateX(1.1rem); }',
    '.scene[dir="rtl"] .ml-switch[aria-checked="true"]::after { transform: translateX(-1.1rem); }',
    '.ml-check { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.ml-check > input { inline-size: 1.05rem; block-size: 1.05rem; accent-color: var(--color-primary); }',
    '.ml-keys { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--space-2) var(--space-5); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.ml-keys li { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.ml-kbd { min-inline-size: 1.7em; padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-family: var(--font-numerals); font-size: var(--sc-small); text-align: center; white-space: nowrap; }',
    // The preview of an attachment.
    '.ml-pv { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-950) 86%, transparent); animation: ml-fade 0.18s ease-out; }',
    '.ml-pv-bar { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); }',
    '.ml-pv-bar > span { display: grid; justify-items: start; flex: 1; min-inline-size: 0; }',
    '.ml-pv-bar bdi { max-inline-size: 100%; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }',
    '.ml-pv-bar small { opacity: 0.75; }',
    '.ml-pv .ml-ibtn { color: var(--color-neutral-50); }',
    '.ml-pv .ml-ibtn:hover:not(:disabled) { color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-50) 16%, transparent); }',
    '.ml-pv-stage { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); min-block-size: 0; padding-block: 0 var(--space-2); padding-inline: var(--space-2); }',
    '.ml-pv-view { display: grid; place-items: center; block-size: 100%; min-block-size: 0; min-inline-size: 0; overflow: auto; }',
    '.ml-pv-img { position: relative; inline-size: min(40rem, 100%); aspect-ratio: 16 / 10; max-block-size: 100%; overflow: hidden; border-radius: var(--radius-md); box-shadow: var(--shadow-lg); animation: ml-pop 0.22s ease-out; }',
    '.ml-pv-page { position: relative; block-size: min(100%, 44rem); aspect-ratio: 1 / 1.414; max-inline-size: 100%; font-size: clamp(0.5rem, 1.6cqi, 1rem); animation: ml-pop 0.22s ease-out; }',
    '.ml-pv-page > .ml-page { position: absolute; inset: 0; }',
    '.ml-pv-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2); padding-block: 0 var(--space-3); font-size: var(--sc-small); }',
    '.ml-pv-foot .ml-ibtn[data-k="pv-prevpage"] > .hw-icon { transform: rotate(180deg); }',
    // The boarding pass.
    '.ml-pass { display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.ml-pass-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-3) var(--space-4); color: var(--color-on-primary); background: linear-gradient(120deg, var(--color-primary), var(--color-secondary)); font-weight: 700; }',
    '.ml-pass-body { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-4); padding: var(--space-4); border-block-start: 2px dashed var(--color-border); }',
    '.ml-pass-body .ml-facts { padding: 0; }',
    '.ml-qr { display: grid; grid-template-columns: repeat(11, 1fr); inline-size: 7rem; aspect-ratio: 1; padding: 0.4rem; background: var(--color-neutral-50); border-radius: var(--radius-sm); }',
    '.ml-qr > span[data-on="true"] { background: var(--color-neutral-950); }',
    // Toasts and the drawer.
    '.ml-toasts { pointer-events: none; display: flex; align-items: end; justify-content: start; padding: var(--space-4); }',
    '.ml-toast { position: relative; overflow: hidden; pointer-events: auto; display: flex; align-items: center; gap: var(--space-1) var(--space-3); max-inline-size: min(28rem, 100%); padding-block: var(--space-2); padding-inline: var(--space-4) var(--space-2); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: ml-rise 0.22s ease-out; }',
    '.ml-toast > span:first-child { flex: 0 1 auto; min-inline-size: 0; }',
    '.ml-toast > button:not(.ml-ibtn) { flex: none; white-space: nowrap; padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); color: color-mix(in srgb, var(--color-primary) 45%, var(--color-background)); font-weight: 800; }',
    '.ml-toast > button:not(.ml-ibtn):hover { background: color-mix(in srgb, var(--color-background) 14%, transparent); }',
    '.ml-toast .ml-ibtn { color: var(--color-background); }',
    '.ml-toast .ml-ibtn:hover { color: var(--color-background); background: color-mix(in srgb, var(--color-background) 14%, transparent); }',
    '.ml-toast-bar { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: 3px; background: color-mix(in srgb, var(--color-background) 30%, transparent); overflow: hidden; }',
    '.ml-toast-bar > span { display: block; block-size: 100%; background: color-mix(in srgb, var(--color-primary) 55%, var(--color-background)); transform-origin: 0 50%; animation: ml-count linear forwards; }',
    '.scene[dir="rtl"] .ml-toast-bar > span { transform-origin: 100% 50%; }',
    '.ml-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; grid-template-rows: auto auto minmax(0, 1fr) auto; gap: var(--space-3); inline-size: min(17rem, 86%); padding: var(--space-3); background: var(--color-background); box-shadow: var(--shadow-lg); overflow: hidden; animation: ml-in-minus 0.22s ease-out; }',
    '.scene[dir="rtl"] .ml-drawer { animation-name: ml-in-plus; }',
    '.ml-drawer .ml-side-scroll { overflow-y: auto; }',
    '.ml-fab { position: absolute; z-index: 3; inset-block-end: var(--space-4); inset-inline-end: var(--space-4); display: none; align-items: center; gap: var(--space-2); padding-block: var(--space-3); padding-inline: var(--space-4); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-weight: 700; animation: ml-pop 0.3s ease-out; }',
    // Motion.
    '@keyframes ml-fade { from { opacity: 0; } }',
    '@keyframes ml-pop { from { opacity: 0; transform: scale(0.96); } }',
    '@keyframes ml-rise { from { opacity: 0; transform: translateY(10px); } }',
    '@keyframes ml-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '@keyframes ml-in-plus { from { opacity: 0; transform: translateX(28px); } }',
    '@keyframes ml-in-minus { from { opacity: 0; transform: translateX(-28px); } }',
    '@keyframes ml-shim { from { background-position: 200% 0; } to { background-position: -200% 0; } }',
    '@keyframes ml-arrive { from { opacity: 0; transform: translateY(-8px); background-color: color-mix(in srgb, var(--color-primary) 22%, var(--color-background)); } }',
    '@keyframes ml-count { from { transform: scaleX(1); } to { transform: scaleX(0); } }',
    '.ml-read[data-enter="true"] { animation: ml-fade 0.25s ease-out; }',
    // Narrower: one pane at a time; then the side column becomes a drawer.
    // The identity's web app shell (add-ons batch 7, part A2): a side column that does not fold has no fold key on a
    // wide screen; breadcrumbs after the brand; the search field on demand (minimal); the offline banner.
    '@container (min-width: 34.0625rem) {',
    '  .ml-app:not([data-sidebar="collapsible"]) [data-k="fold"] { display: none; }',
    '  .ml-app:not([data-sidebar="collapsible"]):not([data-folded="true"]) .ml-brand { inline-size: calc(12.5rem - var(--space-2)); }',
    '}',
    '.ml-top > .wa-crumbs { flex: 0 1 auto; min-inline-size: 0; max-inline-size: 18rem; }',
    '.ml-top > .wa-crumbs li { min-inline-size: 0; }',
    '.ml-top > .wa-crumbs span, .ml-top > .wa-crumbs button { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ml-search[hidden] { display: none; }',
    '.ml-app[data-offline="true"] { grid-template-rows: auto auto minmax(0, 1fr); }',
    '.ml-app > .wa-offline { margin-block: 0 var(--space-2); margin-inline: var(--space-2); }',
    '@container (max-width: 60rem) {',
    '  .ml-main { grid-template-columns: minmax(14rem, 0.9fr) minmax(0, 1.2fr); }',
    '  .ml-rhead, .ml-conv, .ml-smart, .ml-ract { padding-inline: var(--space-4); }',
    '  .ml-warn, .ml-reply { margin-inline: var(--space-4); }',
    '}',
    '@container (max-width: 52rem) {',
    '  .ml-top > .wa-crumbs { display: none; }',
    '  .ml-main { grid-template-columns: minmax(0, 1fr); }',
    '  .ml-app[data-open="true"] .ml-list-pane { display: none; }',
    '  .ml-app:not([data-open="true"]) .ml-read { display: none; }',
    '  .ml-read[data-enter="true"] { animation: ml-in-plus 0.26s ease-out; }',
    '  .scene[dir="rtl"] .ml-read[data-enter="true"] { animation-name: ml-in-minus; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .ml-body, .ml-app[data-folded="true"] .ml-body { grid-template-columns: minmax(0, 1fr); }',
    '  .ml-body > .ml-side { display: none; }',
    '  .ml-top { gap: var(--space-1); padding-inline: var(--space-1) var(--space-2); }',
    '  .ml-brand, .ml-app[data-folded="true"] .ml-brand { inline-size: auto; }',
    '  .ml-brand > strong, .ml-tools > [data-wide] { display: none; }',
    '  .ml-search { flex-basis: 6rem; padding-inline-start: var(--space-2); }',
    '  .ml-main { padding: 0; gap: 0; }',
    '  .ml-pane { border-radius: 0; border-inline: 0; border-block-end: 0; box-shadow: none; }',
    '  .ml-acts { display: none; }',
    '  .ml-tabs > button { gap: var(--space-1); padding-inline: var(--space-2); }',
    '  .ml-tabs > button > .ml-g, .ml-tabs > button > .hw-icon { display: none; }',
    '  .ml-fab { display: inline-flex; }',
    '  .ml-app[data-open="true"] .ml-fab, .ml-app[data-composing="true"] .ml-fab { display: none; }',
    '  .ml-row { padding-inline: var(--space-2); gap: var(--space-1) var(--space-2); }',
    '  .ml-rhead, .ml-conv, .ml-smart, .ml-ract { padding-inline: var(--space-3); }',
    '  .ml-warn, .ml-reply { margin-inline: var(--space-3); }',
    '  .ml-mbody, .ml-details { padding-inline-start: 0; margin-inline-start: 0; }',
    '  .ml-mhead { grid-template-columns: auto minmax(0, 1fr); }',
    '  .ml-mhead > .ml-mtime { grid-column: 2; }',
    '  .ml-fl-route { gap: var(--space-2); padding: var(--space-3); }',
    '  .ml-news, .ml-promo { padding: var(--space-4); }',
    '  .ml-compose, .ml-cwrap[data-full="true"] .ml-compose { inset: 0; inline-size: 100%; block-size: 100%; border: 0; border-radius: 0; }',
    '  .ml-cwrap[data-full="true"] { padding: 0; }',
    '  .ml-compose[data-min="true"] { inset-block: auto 0; inline-size: 100%; block-size: auto; }',
    '  .ml-chead { border-radius: 0; }',
    '  .ml-modal { padding: var(--space-4); }',
    '  .ml-pass-body { grid-template-columns: minmax(0, 1fr); justify-items: center; }',
    '}'
  ].join('\n');

  /* ---------- the message body as data (the editor's text, kept in the state without markup) ---------- */

  var TAGS = {
    B: 'b',
    STRONG: 'b',
    I: 'i',
    EM: 'i',
    U: 'u',
    UL: 'ul',
    OL: 'ol',
    LI: 'li',
    DIV: 'div',
    P: 'div',
    BR: 'br',
    A: 'a'
  };
  function serialize(node) {
    var out = [];
    Array.prototype.forEach.call(node.childNodes, function (c) {
      if (c.nodeType === 3) {
        if (c.nodeValue) out.push(c.nodeValue);
        return;
      }
      if (c.nodeType !== 1) return;
      var t = TAGS[c.tagName] || (c.tagName === 'SPAN' && c.classList.contains('ml-link') ? 'a' : null);
      if (t === 'br') {
        out.push({ t: 'br' });
        return;
      }
      var kids = serialize(c);
      if (!t && c.style) {
        if (/^(bold|[6-9]00)$/.test(c.style.fontWeight)) t = 'b';
        else if (c.style.fontStyle === 'italic') t = 'i';
        else if (/underline/.test(c.style.textDecorationLine || c.style.textDecoration || '')) t = 'u';
      }
      if (!t) {
        out = out.concat(kids);
        return;
      }
      var o = { t: t, c: kids };
      if (t === 'a') o.h = c.getAttribute('data-href') || c.getAttribute('href') || '';
      out.push(o);
    });
    return out;
  }
  function build(list, parent) {
    (list || []).forEach(function (n) {
      if (typeof n === 'string') {
        parent.appendChild(document.createTextNode(n));
        return;
      }
      if (n.t === 'br') {
        parent.appendChild(document.createElement('br'));
        return;
      }
      var e;
      if (n.t === 'a') {
        e = document.createElement('span');
        e.className = 'ml-link';
        e.setAttribute('data-href', n.h || '');
        e.title = n.h || '';
      } else e = document.createElement(n.t);
      build(n.c, e);
      parent.appendChild(e);
    });
    return parent;
  }
  function plain(list) {
    var s = '';
    (list || []).forEach(function (n) {
      if (typeof n === 'string') s += n;
      else if (n.t === 'br') s += ' ';
      else {
        var inner = plain(n.c);
        s += /^(div|li|ul|ol)$/.test(n.t) ? ' ' + inner + ' ' : inner;
      }
    });
    return s.replace(/\s+/g, ' ').trim();
  }
  // Links the editor makes become marked spans: the example never navigates.
  function tidyLinks(ed) {
    Array.prototype.slice.call(ed.querySelectorAll('a')).forEach(function (a) {
      var s = document.createElement('span');
      s.className = 'ml-link';
      s.setAttribute('data-href', a.getAttribute('href') || '');
      s.title = a.getAttribute('href') || '';
      while (a.firstChild) s.appendChild(a.firstChild);
      a.parentNode.replaceChild(s, a);
    });
  }
  function selectionOf(n) {
    var rn = n.getRootNode();
    return rn.getSelection ? rn.getSelection() : document.getSelection();
  }
  function offsetIn(box, node, off) {
    var r = document.createRange();
    r.selectNodeContents(box);
    try {
      r.setEnd(node, off);
    } catch (e) {
      return 0;
    }
    return r.toString().length;
  }
  function caretOf(box) {
    var sel = selectionOf(box);
    if (!sel || !sel.rangeCount) return null;
    var r = sel.getRangeAt(0);
    if (!box.contains(r.startContainer) || !box.contains(r.endContainer)) return null;
    return [offsetIn(box, r.startContainer, r.startOffset), offsetIn(box, r.endContainer, r.endOffset)];
  }
  function pointAt(box, n) {
    var walker = document.createTreeWalker(box, 4);
    var left = n < 0 ? Infinity : n;
    var last = null;
    while (walker.nextNode()) {
      var t = walker.currentNode;
      last = t;
      if (left <= t.nodeValue.length) return [t, left];
      left -= t.nodeValue.length;
    }
    return last ? [last, last.nodeValue.length] : [box, box.childNodes.length];
  }
  function selectIn(box, a, z) {
    var sel = selectionOf(box);
    if (!sel) return;
    var p = pointAt(box, a);
    var q = pointAt(box, z);
    var r = document.createRange();
    try {
      r.setStart(p[0], p[1]);
      r.setEnd(q[0], q[1]);
    } catch (e) {
      return;
    }
    sel.removeAllRanges();
    sel.addRange(r);
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }
  function kindOf(name) {
    if (/\.(png|jpe?g|gif|webp|heic|svg)$/i.test(name)) return 'img';
    if (/\.pdf$/i.test(name)) return 'pdf';
    if (/\.(xlsx?|csv|numbers)$/i.test(name)) return 'sheet';
    if (/\.ics$/i.test(name)) return 'cal';
    return 'file';
  }
  function blankComposer() {
    return {
      tid: null,
      min: false,
      full: false,
      to: [],
      cc: [],
      bcc: [],
      showCc: false,
      showBcc: false,
      inp: { to: '', cc: '', bcc: '' },
      subject: '',
      body: [],
      att: [],
      err: null,
      sug: null,
      caret: [-1, -1],
      link: null
    };
  }
  function copy(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function threadFrom(c, i, id) {
    return {
      id: id,
      s: i,
      folder: c[1],
      cat: c[0],
      unread: c[2],
      star: c[3],
      imp: c[4],
      labels: c[5].slice(),
      snooze: null,
      sched: null,
      sent: c[7].some(function (m) {
        return m[0] === 0;
      }),
      replies: [],
      own: null,
      draft: null,
      at: null,
      rsvp: null,
      checked: false,
      unsub: false,
      fresh: false
    };
  }

  function start() {
    var threads = THREADS.slice(0, ARRIVAL).map(function (c, i) {
      return threadFrom(c, i, i + 1);
    });
    var draft = threadFrom(['primary', 'drafts', false, false, false, [], null, []], null, 20);
    draft.draft = { to: [CONTACTS[DRAFT_TO][0]], cc: [], bcc: [], subject: null, body: null, att: [] };
    draft.at = DRAFT_AT.slice();
    threads.push(draft);
    return {
      folder: 'inbox',
      cat: 'primary',
      label: null,
      threads: threads,
      labels: LABELS.map(function (l) {
        return { id: l[0], name: null, tone: l[1] };
      }),
      nextId: 100,
      nextLabel: 1,
      upN: 0,
      open: null,
      exp: [],
      allExp: false,
      details: null,
      cursor: null,
      picked: [],
      q: '',
      searching: false,
      chips: { from: null, att: false, unread: false },
      sort: 0,
      dense: null,
      folded: false,
      drawer: false,
      pop: null,
      popKey: null,
      dialog: null,
      dlg: null,
      compose: null,
      reply: null,
      settings: {
        sig: null,
        sigOn: true,
        vac: false,
        vacFrom: 19,
        vacTo: 33,
        vacSubject: null,
        vacMsg: null,
        contactsOnly: false,
        undo: 0,
        smart: true,
        keys: true
      },
      fetched: false,
      loading: false,
      freed: 0,
      toast: null,
      toastN: 0,
      undo: null,
      focus: null,
      opener: null
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  // What was on screen in the last live drawing: those overlays do not play their entrance again.
  var seen = {};

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var U = T.ui;
    var S = ctx.state;
    var el = ctx.el;
    var live = ctx.live;
    // The identity's web app shell (add-ons batch 7, part A2): the example keeps its own frame (its top bar, the
    // side column that folds and is a drawer on a phone) and follows the shell's side column, top bar, density,
    // palette, shortcuts, undo and offline; the receipt is the identity's data table.
    var shell = ctx.shell;
    var SP = shell.parts;
    var foldNow = SP.sidebar === 'rail' || (SP.sidebar === 'collapsible' && !!S.folded);
    var denseNow = S.dense == null ? SP.density === 'compact' : !!S.dense;
    var keysOn = SP.shortcuts === 'on' && !!S.settings.keys;
    var was = live ? seen : {};
    var now = {};
    if (live) seen = now;
    var floats = [];
    var after = [];
    var rtl = ctx.lang === 'ar';

    /* ---------- words and numbers ---------- */

    // Numbers inside the sample text, in the preview's digits: {#n} grouped, {=n} plain, {$n} money (with the
    // identity's unit, as many decimals as written), {%n} percent.
    function cash(n) {
      var places = (String(n).split('.')[1] || '').length;
      return { minimumFractionDigits: places, maximumFractionDigits: places };
    }
    function say(str) {
      return String(str).replace(/\{([#=$%])(\d+(?:\.\d+)?)\}/g, function (all, kind, n) {
        var v = Number(n);
        if (kind === '=') return ctx.num(v, { useGrouping: false });
        if (kind === '$') return ctx.moneyText(v, cash(n));
        if (kind === '%') return ctx.num(v / 100, { style: 'percent' });
        return ctx.num(v);
      });
    }
    // The same as nodes, where the text goes on the page: the money with the riyal sign (ctx.money).
    function sayNodes(str) {
      var frag = document.createDocumentFragment();
      String(str)
        .split(/(\{\$\d+(?:\.\d+)?\})/)
        .forEach(function (piece) {
          var m = /^\{\$(\d+(?:\.\d+)?)\}$/.exec(piece);
          if (m) frag.appendChild(ctx.money(Number(m[1]), cash(m[1])));
          else if (piece) frag.appendChild(document.createTextNode(say(piece)));
        });
      return frag;
    }
    function f2(str, map) {
      return fill(say(str), map || {});
    }
    function n(v) {
      return ctx.num(v);
    }
    function dateAt(ago) {
      return new Date(2026, 11, 1 - ago);
    }
    function clock(h, m) {
      return ctx.num(h % 12 || 12) + ':' + ctx.num(m, { minimumIntegerDigits: 2 }) + ' ' + (h >= 12 ? T.pm : T.am);
    }
    // The days in the identity's calendar and digits (ctx.date).
    function shortDate(ago) {
      return ctx.date(dateAt(ago), { day: 'numeric', month: 'short' });
    }
    function longDate(ago) {
      return ctx.date(dateAt(ago), { weekday: 'long', day: 'numeric', month: 'long' });
    }
    function rowTime(ago, h, m) {
      return ago === 0 ? clock(h, m) : shortDate(ago);
    }
    function fullTime(ago, h, m) {
      return fill(T.fmt.at, { date: longDate(ago), time: clock(h, m) });
    }
    function whenText(w) {
      var day = w[0] === 0 ? U.today : w[0] === 1 ? U.tomorrow : longDate(-w[0]);
      return fill(T.fmt.at, { date: day, time: clock(w[1], w[2]) });
    }
    function size(kb) {
      return kb < 1000
        ? fill(T.fmt.kb, { n: n(kb) })
        : fill(T.fmt.mb, { n: ctx.num(kb / 1024, { maximumFractionDigits: 1 }) });
    }
    function gb(v) {
      return fill(T.fmt.gb, { n: ctx.num(v, { maximumFractionDigits: 1 }) });
    }
    function bdi(text) {
      var x = el('bdi', null, text);
      x.setAttribute('dir', 'ltr');
      return x;
    }

    /* ---------- builders ---------- */

    var probe = ctx.icon('home');
    var SW = '1.8';
    var CAP = 'round';
    (function () {
      var svg = probe && probe.querySelector ? probe.querySelector('svg') : null;
      var p = svg && svg.querySelector('[stroke-width]');
      if (!p) return;
      var vb = (svg.getAttribute('viewBox') || '0 0 24 24').split(/[\s,]+/).map(Number);
      var w = vb[2] || 24;
      var sw = (Number(p.getAttribute('stroke-width')) * 24) / w;
      if (sw > 0) SW = String(Math.max(1.3, Math.min(2.5, sw)));
      var cap = p.getAttribute('stroke-linecap');
      if (cap) CAP = cap;
    })();
    function glyph(name, filled) {
      var span = el('span', 'ml-g');
      span.setAttribute('aria-hidden', 'true');
      if (MIRRORED[name]) span.setAttribute('data-mirror', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('focusable', 'false');
      (GLYPHS[name] || GLYPHS.mail).forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', filled ? 'currentColor' : 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', name === 'dots' ? String(Number(SW) * 1.9) : SW);
        p.setAttribute('stroke-linecap', name === 'dots' ? 'round' : CAP);
        p.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    function icon(name, filled) {
      return GLYPHS[name] ? glyph(name, filled) : ctx.icon(name);
    }
    function b(cls, k, text, on, attrs) {
      var x = el('button', cls, text == null ? null : text);
      x.type = 'button';
      if (k) x.setAttribute('data-k', k);
      if (on) x.addEventListener('click', on);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          if (attrs[a] != null) x.setAttribute(a, attrs[a]);
        });
      return x;
    }
    function ib(k, name, label, on, attrs, cls, filled) {
      var x = b(cls || 'ml-ibtn', k, null, on, attrs);
      x.setAttribute('aria-label', label);
      x.title = label;
      x.appendChild(icon(name, filled));
      return x;
    }
    function primary(label, k, on) {
      var x = ctx.button(label);
      if (x.tagName === 'BUTTON') x.type = 'button';
      if (k) x.setAttribute('data-k', k);
      if (on) x.addEventListener('click', on);
      return x;
    }
    function alt(label, k, on, glyphName) {
      var x = b('ml-alt', k, null, on);
      if (glyphName) x.appendChild(icon(glyphName));
      x.appendChild(el('span', null, label));
      return x;
    }
    function avatar(i, sz) {
      var a = el('span', 'ml-av', i >= 0 ? T.people[i][1] : '@');
      a.setAttribute('data-tone', TONES[i >= 0 ? CONTACTS[i][1] : 0]);
      a.setAttribute('aria-hidden', 'true');
      if (sz) a.setAttribute('data-size', sz);
      return a;
    }
    function meter(part) {
      var m = el('span', 'ml-meter');
      var f = el('span');
      f.style.inlineSize = Math.round(Math.max(0, Math.min(1, part)) * 100) + '%';
      m.appendChild(f);
      return m;
    }
    function still(node, key) {
      if (was[key]) node.classList.add('ml-still');
      now[key] = true;
    }
    function field(labelText, control, error, hint) {
      var f = el('div', 'ml-field');
      var id = 'ml-f-' + control.getAttribute('data-k');
      var l = el('label', null, labelText);
      l.setAttribute('for', id);
      control.id = id;
      f.appendChild(l);
      f.appendChild(control);
      if (hint) f.appendChild(el('small', null, hint));
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'ml-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      }
      return f;
    }
    function input(k, value, onInput, attrs) {
      var x = el('input', 'ml-input');
      x.type = 'text';
      x.value = value == null ? '' : value;
      x.setAttribute('data-k', k);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          x.setAttribute(a, attrs[a]);
        });
      if (onInput)
        x.addEventListener('input', function () {
          onInput(x.value);
        });
      return x;
    }
    function select(k, options, current, onChange, aria) {
      var s = el('select', 'ml-input');
      s.setAttribute('data-k', k);
      if (aria) s.setAttribute('aria-label', aria);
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
    function toggle(k, on, label, flip) {
      var x = b('ml-switch', k, null, flip, { role: 'switch', 'aria-checked': String(!!on) });
      if (label) x.setAttribute('aria-label', label);
      return x;
    }

    /* ---------- the mailbox as it stands ---------- */

    function th(id) {
      for (var i = 0; i < S.threads.length; i++) if (S.threads[i].id === id) return S.threads[i];
      return null;
    }
    function contactIndex(a) {
      var x = String(a).toLowerCase();
      for (var i = 0; i < CONTACTS.length; i++) if (CONTACTS[i][0] === x) return i;
      return -1;
    }
    function addrName(a, short) {
      var i = contactIndex(a);
      if (i === 0) return short ? T.me : T.people[0][0];
      if (i > 0) return T.people[i][short ? 2 : 0];
      return a;
    }
    function labelOf(id) {
      for (var i = 0; i < S.labels.length; i++) if (S.labels[i].id === id) return S.labels[i];
      return null;
    }
    function labelName(id) {
      var l = labelOf(id);
      return !l ? '' : l.name != null ? l.name : T.labels[l.id];
    }
    function sigText() {
      return S.settings.sig != null ? S.settings.sig : U.signature;
    }
    function fileOf(i) {
      var f = FILES[i];
      return { n: f[0], k: f[1], kb: f[2], art: f[3] };
    }
    function msgsOf(t) {
      var out = [];
      if (t.s != null)
        THREADS[t.s][7].forEach(function (m, i) {
          out.push({
            base: true,
            i: i,
            from: m[0],
            ago: m[1],
            h: m[2],
            mi: m[3],
            to: m[4].map(function (c) {
              return CONTACTS[c][0];
            }),
            cc: m[5].map(function (c) {
              return CONTACTS[c][0];
            }),
            bcc: [],
            files: m[6].map(fileOf),
            paras: T.threads[t.s].m[i]
          });
        });
      if (t.own)
        out.push({
          from: 0,
          ago: t.own.ago,
          h: t.own.h,
          mi: t.own.m,
          to: t.own.to,
          cc: t.own.cc,
          bcc: t.own.bcc,
          files: t.own.att,
          body: t.own.body,
          sig: t.own.sig
        });
      t.replies.forEach(function (r) {
        out.push({
          from: 0,
          ago: r.ago,
          h: r.h,
          mi: r.m,
          to: r.to,
          cc: r.cc,
          bcc: r.bcc,
          files: r.att,
          body: r.body,
          sig: r.sig,
          mode: r.mode,
          fwd: r.fwd
        });
      });
      out.forEach(function (m, i) {
        m.n = i;
      });
      return out;
    }
    function kindOfThread(t) {
      return t.s != null ? THREADS[t.s][6] : null;
    }
    function textOf(t) {
      return t.s != null ? T.threads[t.s] : null;
    }
    function draftBody(d) {
      return d.body != null ? d.body : [T.draft.body];
    }
    function subjectOf(t) {
      if (t.draft) return t.draft.subject == null ? T.draft.s : t.draft.subject || U.noSubject;
      if (t.own) return t.own.subject || U.noSubject;
      return say(T.threads[t.s].s);
    }
    function msgText(m) {
      return m.base ? say(m.paras.join(' ')) : plain(m.body);
    }
    function snippetOf(t) {
      if (t.draft) return plain(draftBody(t.draft));
      var ms = msgsOf(t);
      return ms.length ? msgText(ms[ms.length - 1]) : '';
    }
    function stamp(ago, h, m) {
      return (60 - ago) * 1440 + h * 60 + m;
    }
    function keyOf(t) {
      if (t.draft) return stamp(t.at[0], t.at[1], t.at[2]);
      var ms = msgsOf(t);
      var m = ms[ms.length - 1];
      return stamp(m.ago, m.h, m.mi);
    }
    function filesOf(t) {
      if (t.draft) return t.draft.att;
      var out = [];
      msgsOf(t).forEach(function (m) {
        out = out.concat(m.files || []);
      });
      return out;
    }
    function inBin(t) {
      return t.folder === 'trash' || t.folder === 'spam';
    }
    function inFolder(t, f) {
      if (f === 'inbox') return t.folder === 'inbox';
      if (f === 'starred') return t.star && !inBin(t) && !t.draft;
      if (f === 'sent') return t.sent && !inBin(t) && t.folder !== 'scheduled' && !t.draft;
      return t.folder === f;
    }
    function count(f) {
      return S.threads.filter(function (t) {
        if (f === 'inbox') return t.folder === 'inbox' && t.unread;
        if (f === 'spam') return t.folder === 'spam' && t.unread;
        if (f === 'drafts' || f === 'scheduled') return t.folder === f;
        return false;
      }).length;
    }
    function catNew(c) {
      return S.threads.filter(function (t) {
        return t.folder === 'inbox' && t.cat === c && t.unread;
      }).length;
    }

    /* ---------- search ---------- */

    function searchActive() {
      return S.q.trim() !== '' || S.chips.from != null || S.chips.att || S.chips.unread;
    }
    function filters() {
      var f = { words: [], from: [], att: S.chips.att, unread: S.chips.unread, star: false };
      S.q
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .forEach(function (w) {
          var low = w.toLowerCase();
          if (low.indexOf('from:') === 0 && low.length > 5) f.from.push(norm(w.slice(5)));
          else if (low === 'has:attachment' || low === 'has:attachments') f.att = true;
          else if (low === 'is:unread') f.unread = true;
          else if (low === 'is:starred') f.star = true;
          else f.words.push(norm(w));
        });
      return f;
    }
    function matches(t, f) {
      if (inBin(t) || t.draft || t.folder === 'scheduled') return false;
      if (f.att && !filesOf(t).length) return false;
      if (f.unread && !t.unread) return false;
      if (f.star && !t.star) return false;
      var ms = msgsOf(t);
      if (
        S.chips.from != null &&
        !ms.some(function (m) {
          return m.from === S.chips.from;
        })
      )
        return false;
      if (
        f.from.length &&
        !f.from.every(function (q) {
          return ms.some(function (m) {
            return norm(T.people[m.from][0]).indexOf(q) !== -1 || CONTACTS[m.from][0].indexOf(q) !== -1;
          });
        })
      )
        return false;
      if (!f.words.length) return true;
      var hay = [subjectOf(t)];
      ms.forEach(function (m) {
        hay.push(msgText(m), T.people[m.from][0], CONTACTS[m.from][0]);
        (m.files || []).forEach(function (x) {
          hay.push(x.n);
        });
      });
      var all = norm(hay.join(' '));
      return f.words.every(function (w) {
        return all.indexOf(w) !== -1;
      });
    }
    // The searched words marked in a line of text.
    function marked(text, words) {
      var frag = document.createDocumentFragment();
      if (!words || !words.length) {
        frag.appendChild(document.createTextNode(text));
        return frag;
      }
      var low = norm(text);
      var at = 0;
      while (at < text.length) {
        var best = -1;
        var len = 0;
        words.forEach(function (w) {
          var i = low.indexOf(w, at);
          if (i !== -1 && (best === -1 || i < best)) {
            best = i;
            len = w.length;
          }
        });
        if (best === -1) break;
        if (best > at) frag.appendChild(document.createTextNode(text.slice(at, best)));
        frag.appendChild(el('mark', null, text.slice(best, best + len)));
        at = best + len;
      }
      if (at < text.length) frag.appendChild(document.createTextNode(text.slice(at)));
      return frag;
    }

    function viewList() {
      var list;
      if (searchActive()) {
        var f = filters();
        list = S.threads.filter(function (t) {
          return matches(t, f);
        });
      } else if (S.folder === 'label')
        list = S.threads.filter(function (t) {
          return t.labels.indexOf(S.label) !== -1 && !inBin(t) && !t.draft;
        });
      else
        list = S.threads.filter(function (t) {
          return inFolder(t, S.folder) && (S.folder !== 'inbox' || t.cat === S.cat);
        });
      return list.slice().sort(function (a, c) {
        if (S.sort === 2 && a.unread !== c.unread) return a.unread ? -1 : 1;
        var d = keyOf(c) - keyOf(a);
        return (S.sort === 1 ? -d : d) || a.id - c.id;
      });
    }
    function viewName() {
      if (searchActive()) return fill(U.searchAll, { n: n(viewList().length) });
      if (S.folder === 'label') return labelName(S.label);
      return T.folders[S.folder];
    }

    /* ---------- changes ---------- */

    function toast(k, vals, undo, opts) {
      // Without undo in the shell, the messages say what was done, with nothing to take back.
      if (SP.undo === 'none') undo = null;
      var id = S.toastN + 1;
      var ms = (opts && opts.ms) || 4500;
      ctx.set({
        toast: { k: k, v: vals || {}, id: id, ms: ms, view: (opts && opts.view) || null },
        toastN: id,
        undo: undo || null
      });
      ctx.later(ms, function (s) {
        if (s.toast && s.toast.id === id) {
          s.toast = null;
          s.undo = null;
        }
      });
    }
    function edit(ids, fn, extra) {
      ctx.set(function (s) {
        s.threads = s.threads.map(function (t) {
          if (ids.indexOf(t.id) === -1) return t;
          var c = Object.assign({}, t);
          fn(c);
          return c;
        });
        if (extra) Object.assign(s, typeof extra === 'function' ? extra(s) : extra);
      });
    }
    function snap(ids) {
      var w = {};
      ids.forEach(function (id) {
        var t = th(id);
        if (t)
          w[id] = {
            folder: t.folder,
            unread: t.unread,
            star: t.star,
            imp: t.imp,
            labels: t.labels.slice(),
            snooze: t.snooze
          };
      });
      return w;
    }
    function restoreSnap(w) {
      ctx.set(function (s) {
        s.threads = s.threads.map(function (t) {
          return w[t.id] ? Object.assign({}, t, w[t.id], { labels: w[t.id].labels.slice() }) : t;
        });
      });
    }
    function targets(id) {
      if (id != null) return [id];
      if (S.picked.length) return S.picked.slice();
      if (S.open != null) return [S.open];
      if (S.cursor != null) return [S.cursor];
      return [];
    }
    // The row the keyboard lands on once these ids leave the list.
    function nextAfter(ids) {
      var list = viewList().map(function (t) {
        return t.id;
      });
      var lastAt = -1;
      list.forEach(function (id, i) {
        if (ids.indexOf(id) !== -1) lastAt = i;
      });
      for (var i = lastAt + 1; i < list.length; i++) if (ids.indexOf(list[i]) === -1) return list[i];
      for (var j = lastAt - 1; j >= 0; j--) if (ids.indexOf(list[j]) === -1) return list[j];
      return null;
    }
    function moveTo(ids, folder, key, patch) {
      if (!ids.length) return;
      var w = snap(ids);
      var next = nextAfter(ids);
      edit(
        ids,
        function (c) {
          c.folder = folder;
          if (folder !== 'snoozed') c.snooze = null;
          if (patch) Object.assign(c, patch);
        },
        function (s) {
          return {
            picked: s.picked.filter(function (x) {
              return ids.indexOf(x) === -1;
            }),
            open: s.open != null && ids.indexOf(s.open) !== -1 ? null : s.open,
            cursor: next,
            pop: null,
            focus: next != null ? 'open-' + next : 'sel-all'
          };
        }
      );
      toast(key, { n: ids.length, when: patch && patch.snooze ? patch.snooze : null }, { k: 'restore', was: w });
    }
    function archive(ids) {
      moveTo(ids, 'archive', 'archived');
    }
    function trash(ids) {
      moveTo(ids, 'trash', 'deleted');
    }
    function spam(ids) {
      moveTo(ids, 'spam', 'spam');
    }
    function toInbox(ids) {
      moveTo(ids, 'inbox', 'inbox');
    }
    function snooze(ids, when) {
      moveTo(ids, 'snoozed', 'snoozed', { snooze: when.slice() });
    }
    function markRead(ids, unread, quiet) {
      if (!ids.length) return;
      var w = snap(ids);
      edit(ids, function (c) {
        c.unread = unread;
      });
      if (!quiet) toast(unread ? 'unread' : 'read', { n: ids.length }, { k: 'restore', was: w });
    }
    function setLabel(ids, lid, on) {
      if (!ids.length) return;
      var w = snap(ids);
      edit(ids, function (c) {
        c.labels = on
          ? c.labels.indexOf(lid) === -1
            ? c.labels.concat([lid])
            : c.labels
          : c.labels.filter(function (x) {
              return x !== lid;
            });
      });
      toast(on ? 'labeled' : 'unlabeled', { n: ids.length, label: lid }, { k: 'restore', was: w });
    }
    function starOf(id) {
      var t = th(id);
      if (t)
        edit([id], function (c) {
          c.star = !t.star;
        });
    }
    function impOf(id, loud) {
      var t = th(id);
      if (!t) return;
      edit([id], function (c) {
        c.imp = !t.imp;
      });
      if (loud) toast(t.imp ? 'notImportant' : 'important');
    }
    function forever(ids) {
      var next = nextAfter(ids);
      ctx.set(function (s) {
        s.threads = s.threads.filter(function (t) {
          return ids.indexOf(t.id) === -1;
        });
        s.freed += ids.length;
        s.picked = [];
        if (s.open != null && ids.indexOf(s.open) !== -1) s.open = null;
        s.dialog = null;
        s.cursor = next;
        s.focus = next != null ? 'open-' + next : 'sel-all';
      });
      toast('forever', { n: ids.length });
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      if (u.k === 'restore') restoreSnap(u.was);
      else if (u.k === 'send') {
        ctx.set(function (s) {
          s.threads = s.threads.filter(function (t) {
            return t.id !== u.id;
          });
          if (u.draftThread) s.threads = s.threads.concat([u.draftThread]);
          s.compose = Object.assign(u.back, { min: false });
          s.focus = 'cp-body';
        });
      } else if (u.k === 'reply') {
        ctx.set(function (s) {
          s.threads = s.threads.map(function (t) {
            if (t.id !== u.tid) return t;
            var c = Object.assign({}, t);
            c.replies = c.replies.slice(0, -1);
            c.sent = u.wasSent;
            c.folder = u.wasFolder;
            return c;
          });
          s.reply = u.back;
          s.open = u.tid;
          s.focus = 'rp-body';
        });
      } else if (u.k === 'compose') {
        ctx.set(function (s) {
          if (u.draftThread) s.threads = s.threads.concat([u.draftThread]);
          s.compose = Object.assign(u.back, { min: false });
          s.focus = 'cp-body';
        });
      } else if (u.k === 'label') {
        ctx.set(function (s) {
          s.labels = s.labels.filter(function (l) {
            return l.id !== u.id;
          });
        });
        if (u.was) restoreSnap(u.was);
      }
      ctx.set({ toast: null, undo: null });
    }

    function openThread(id, focus) {
      var t = th(id);
      if (!t) return;
      if (t.draft) {
        openDraft(t);
        return;
      }
      var len = msgsOf(t).length;
      ctx.set(function (s) {
        s.open = id;
        s.cursor = id;
        s.details = null;
        s.pop = null;
        s.drawer = false;
        s.allExp = false;
        s.exp = [len - 1];
        s.threads = s.threads.map(function (x) {
          return x.id === id && x.unread ? Object.assign({}, x, { unread: false }) : x;
        });
        s.focus = focus || 'r-back';
      });
    }
    function closeThread() {
      var id = S.open;
      ctx.set({ open: null, details: null, pop: null, focus: id != null ? 'open-' + id : null });
    }
    function step(d) {
      var ids = viewList().map(function (t) {
        return t.id;
      });
      if (!ids.length) return;
      var from = S.open != null ? S.open : S.cursor;
      var at = ids.indexOf(from);
      var to = at === -1 ? (d > 0 ? 0 : ids.length - 1) : Math.max(0, Math.min(ids.length - 1, at + d));
      if (S.open != null) {
        if (ids[to] !== S.open) openThread(ids[to], 'r-back');
      } else ctx.set({ cursor: ids[to], focus: 'open-' + ids[to] });
    }
    function goFolder(f, focusKey) {
      ctx.set({
        folder: f,
        label: null,
        q: '',
        searching: false,
        chips: { from: null, att: false, unread: false },
        picked: [],
        cursor: null,
        open: null,
        drawer: false,
        pop: null,
        focus: focusKey || null
      });
    }
    function goLabel(id, focusKey) {
      ctx.set({
        folder: 'label',
        label: id,
        q: '',
        searching: false,
        chips: { from: null, att: false, unread: false },
        picked: [],
        cursor: null,
        open: null,
        drawer: false,
        pop: null,
        focus: focusKey || null
      });
    }
    function clearSearch(focusKey) {
      ctx.set({
        q: '',
        searching: focusKey === 'search',
        chips: { from: null, att: false, unread: false },
        picked: [],
        cursor: null,
        pop: null,
        focus: focusKey || 'search'
      });
    }

    /* ---------- composing ---------- */

    function hasContent(m) {
      return !!(
        m &&
        (m.to.length ||
          m.cc.length ||
          m.bcc.length ||
          m.inp.to.trim() ||
          m.inp.cc.trim() ||
          m.inp.bcc.trim() ||
          (m.subject || '').trim() ||
          plain(m.body) ||
          m.att.length)
      );
    }
    function cset(pre, fn, extra) {
      ctx.set(function (s) {
        var m = pre === 'cp' ? s.compose : s.reply;
        if (m) fn(m, s);
        if (extra) Object.assign(s, extra);
      });
    }
    function ckeep(pre, fn) {
      ctx.keep(function (s) {
        var m = pre === 'cp' ? s.compose : s.reply;
        if (m) fn(m, s);
      });
    }
    function openCompose(opener) {
      if (S.compose) {
        ctx.set(function (s) {
          s.compose.min = false;
          s.drawer = false;
          s.pop = null;
          s.focus = 'cp-to';
        });
        return;
      }
      var m = blankComposer();
      ctx.set({ compose: m, drawer: false, pop: null, focus: 'cp-to', opener: opener || 'compose' });
    }
    function openDraft(t) {
      var m = blankComposer();
      var d = t.draft;
      m.tid = t.id;
      m.to = d.to.slice();
      m.cc = d.cc.slice();
      m.bcc = d.bcc.slice();
      m.showCc = !!d.cc.length;
      m.showBcc = !!d.bcc.length;
      m.subject = d.subject == null ? T.draft.s : d.subject;
      m.body = copy(draftBody(d));
      m.att = copy(d.att);
      ctx.set({ compose: m, pop: null, drawer: false, focus: 'cp-body', opener: 'open-' + t.id });
    }
    function resolveAddr(p) {
      var x = String(p).trim();
      var mm = /<([^>]+)>/.exec(x);
      if (mm) x = mm[1].trim();
      var k = norm(x);
      for (var i = 1; i < CONTACTS.length; i++)
        if (norm(T.people[i][0]) === k || norm(T.people[i][2]) === k) return CONTACTS[i][0];
      return EMAIL.test(x) ? x.toLowerCase() : x;
    }
    function takeTyped(m) {
      ['to', 'cc', 'bcc'].forEach(function (f) {
        String(m.inp[f])
          .split(/[,;،]+/)
          .map(function (p) {
            return p.trim();
          })
          .filter(Boolean)
          .forEach(function (p) {
            var a = resolveAddr(p);
            if (m[f].indexOf(a) === -1) m[f].push(a);
          });
        m.inp[f] = '';
      });
      m.sug = null;
    }
    // Checks a composer; gives the error key, or null when it can go.
    function problem(m) {
      var all = m.to.concat(m.cc, m.bcc);
      if (!all.length) return { k: 'needTo' };
      for (var i = 0; i < all.length; i++) if (!EMAIL.test(all[i])) return { k: 'fixAddress', a: all[i] };
      if (
        m.att.some(function (a) {
          return a.p < 100;
        })
      )
        return { k: 'waitUpload' };
      return null;
    }
    function sendFrom(pre, when) {
      var m = copy(pre === 'cp' ? S.compose : S.reply);
      if (!m) return;
      takeTyped(m);
      var err = problem(m);
      if (err) {
        ctx.set(function (s) {
          var x = pre === 'cp' ? s.compose : s.reply;
          Object.assign(x, { to: m.to, cc: m.cc, bcc: m.bcc, inp: m.inp, sug: null, err: err });
          s.pop = null;
          s.focus = err.k === 'waitUpload' ? pre + '-send' : pre + '-to';
        });
        return;
      }
      var files = m.att.map(function (a) {
        return { n: a.n, k: a.k, kb: a.kb, art: a.art };
      });
      var sig = S.settings.sigOn ? sigText() : '';
      var secs = UNDO_SECONDS[S.settings.undo] || 5;
      if (pre === 'cp') {
        var id = S.nextId;
        var draftThread = m.tid != null ? th(m.tid) : null;
        var thread = threadFrom(
          ['primary', when ? 'scheduled' : 'archive', false, false, false, [], null, []],
          null,
          id
        );
        thread.s = null;
        thread.sent = !when;
        thread.sched = when ? when.slice() : null;
        thread.fresh = true;
        thread.own = {
          to: m.to,
          cc: m.cc,
          bcc: m.bcc,
          subject: (m.subject || '').trim(),
          body: m.body,
          att: files,
          sig: sig,
          ago: 0,
          h: NOW[0],
          m: NOW[1]
        };
        ctx.set(function (s) {
          s.threads = s.threads
            .filter(function (t) {
              return t.id !== m.tid;
            })
            .concat([thread]);
          s.nextId = id + 1;
          s.compose = null;
          s.pop = null;
          s.dialog = null;
          s.focus = 'compose';
        });
        m.err = null;
        // Offline, it waits (the shell counts it) and goes once back online.
        if (shell.isOffline()) {
          shell.changed();
          toast('queued');
          return;
        }
        toast(
          when ? 'scheduled' : 'sent',
          { when: when || null },
          { k: 'send', id: id, back: m, draftThread: draftThread ? copy(draftThread) : null },
          { ms: secs * 1000, view: id }
        );
      } else {
        var t = th(m.tid);
        if (!t) return;
        var r = {
          to: m.to,
          cc: m.cc,
          bcc: m.bcc,
          body: m.body,
          att: files,
          sig: sig,
          mode: m.mode,
          fwd: m.fwd,
          ago: 0,
          h: NOW[0],
          m: NOW[1]
        };
        var wasSent = t.sent;
        var wasFolder = t.folder;
        var len = msgsOf(t).length;
        ctx.set(function (s) {
          s.threads = s.threads.map(function (x) {
            if (x.id !== t.id) return x;
            var c = Object.assign({}, x);
            c.replies = c.replies.concat([r]);
            c.sent = true;
            if (c.folder === 'archive' && c.s != null) c.folder = 'inbox';
            return c;
          });
          s.reply = null;
          s.pop = null;
          if (s.open === t.id) s.exp = [len];
          s.focus = 'r-reply';
        });
        m.err = null;
        if (shell.isOffline()) {
          shell.changed();
          toast('queued');
          return;
        }
        toast(
          'sent',
          {},
          { k: 'reply', tid: t.id, back: m, wasSent: wasSent, wasFolder: wasFolder },
          { ms: secs * 1000 }
        );
      }
    }
    function saveDraft() {
      var m = copy(S.compose);
      if (!m) return;
      takeTyped(m);
      var draft = { to: m.to, cc: m.cc, bcc: m.bcc, subject: m.subject, body: m.body, att: m.att };
      ctx.set(function (s) {
        if (m.tid != null && th(m.tid)) {
          s.threads = s.threads.map(function (t) {
            return t.id === m.tid ? Object.assign({}, t, { draft: draft, at: [0, NOW[0], NOW[1]] }) : t;
          });
        } else {
          var t = threadFrom(['primary', 'drafts', false, false, false, [], null, []], null, s.nextId);
          t.s = null;
          t.sent = false;
          t.draft = draft;
          t.at = [0, NOW[0], NOW[1]];
          s.threads = s.threads.concat([t]);
          s.nextId += 1;
        }
        s.compose = null;
        s.dialog = null;
        s.focus = 'compose';
      });
      toast('draft');
    }
    function discardCompose() {
      var m = copy(S.compose);
      var t = m.tid != null ? th(m.tid) : null;
      ctx.set(function (s) {
        if (t)
          s.threads = s.threads.filter(function (x) {
            return x.id !== m.tid;
          });
        s.compose = null;
        s.dialog = null;
        s.pop = null;
        s.focus = 'compose';
      });
      if (hasContent(m)) toast('discarded', {}, { k: 'compose', back: m, draftThread: t ? copy(t) : null });
    }
    function closeCompose() {
      if (hasContent(S.compose))
        ctx.set({ dialog: 'draft', dlg: {}, pop: null, focus: 'dlg-save', opener: 'cp-close' });
      else ctx.set({ compose: null, pop: null, focus: S.opener || 'compose' });
    }
    function replyModel(t, mode, text) {
      var ms = msgsOf(t);
      var last = ms[ms.length - 1];
      var others = ms.filter(function (m) {
        return m.from !== 0;
      });
      var lastOther = others[others.length - 1];
      var to = [];
      var cc = [];
      if (mode !== 2) {
        to = [lastOther && last.from !== 0 ? CONTACTS[lastOther.from][0] : last.to[0] || CONTACTS[lastOther.from][0]];
        if (mode === 1) {
          var all = [];
          ms.forEach(function (m) {
            all = all.concat([CONTACTS[m.from][0]], m.to, m.cc);
          });
          all.forEach(function (a) {
            if (a !== CONTACTS[0][0] && to.indexOf(a) === -1 && cc.indexOf(a) === -1) cc.push(a);
          });
        }
      }
      var m = blankComposer();
      m.tid = t.id;
      m.mode = mode;
      m.to = to;
      m.cc = cc;
      m.showCc = cc.length > 0;
      m.body = text ? [text] : [];
      m.fwd = mode === 2 ? last.n : null;
      m.att =
        mode === 2
          ? (last.files || []).map(function (f, i) {
              return Object.assign({ u: 1000 + i, p: 100 }, f);
            })
          : [];
      return m;
    }
    function startReply(mode, text) {
      var t = th(S.open);
      if (!t) return;
      var m = replyModel(t, mode, text);
      if (S.reply && S.reply.tid === t.id && !text) {
        // a new kind of reply keeps what was written
        m.body = S.reply.body;
        if (mode !== 2) m.att = S.reply.att;
      }
      ctx.set({ reply: m, pop: null, focus: mode === 2 ? 'rp-to' : 'rp-body' });
    }

    /* ---------- the keyboard and the clicks around menus ---------- */

    function inField(e) {
      var t = e.target;
      return (
        !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      );
    }
    function closeDialog() {
      var d = S.dialog;
      var back = S.opener;
      if (d === 'draft') back = 'cp-close';
      ctx.set({ dialog: null, dlg: null, focus: back });
    }
    function closeTop(e) {
      var t = e.target;
      if (S.pop) {
        ctx.set({ pop: null, focus: S.popKey });
        return true;
      }
      if (S.dialog) {
        closeDialog();
        return true;
      }
      if (S.compose && t.closest && t.closest('.ml-compose')) {
        closeCompose();
        return true;
      }
      if (S.drawer) {
        ctx.set({ drawer: false, focus: 'fold' });
        return true;
      }
      if (t.getAttribute && t.getAttribute('data-k') === 'search' && (S.searching || searchActive())) {
        clearSearch('sel-all');
        return true;
      }
      if (S.open != null) {
        closeThread();
        return true;
      }
      if (S.picked.length) {
        ctx.set({ picked: [], focus: 'sel-all' });
        return true;
      }
      if (S.searching || searchActive()) {
        clearSearch('sel-all');
        return true;
      }
      return false;
    }
    // The example's keys come first (the shell calls it; true when used): what the shell opened closes first; the
    // letters work when the shell has shortcuts and the settings keep them on; «?» opens the example's own list.
    function onKey(e) {
      if (e.key === 'Escape') {
        if (e.defaultPrevented || shell.isOpen() || !closeTop(e)) return false;
        e.preventDefault();
        return true;
      }
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || inField(e) || shell.isOpen()) return false;
      if (e.key === '?' && SP.shortcuts === 'on' && !S.settings.keys) return true;
      if (!keysOn) return false;
      if (S.dialog || (e.target.closest && e.target.closest('.ml-menu, .ml-compose, .ml-reply, .ml-drawer')))
        return false;
      var key = e.key;
      var one = targets();
      var done = true;
      if (key === 'j' || key === 'J') step(1);
      else if (key === 'k' || key === 'K') step(-1);
      else if ((key === 'o' || key === 'O') && S.cursor != null && S.open == null) openThread(S.cursor);
      else if ((key === 'u' || key === 'U') && S.open != null) closeThread();
      else if (key === 'e' || key === 'E') {
        if (S.folder === 'trash' || S.folder === 'spam') toInbox(one);
        else archive(one);
      } else if (key === '#') trash(one);
      else if ((key === 'r' || key === 'a' || key === 'f') && (S.open != null || S.cursor != null)) {
        var mode = key === 'r' ? 0 : key === 'a' ? 1 : 2;
        if (S.open == null) {
          openThread(S.cursor);
        }
        var t = th(S.open);
        if (t) ctx.set({ reply: replyModel(t, mode, ''), pop: null, focus: mode === 2 ? 'rp-to' : 'rp-body' });
      } else if (key === 'c' || key === 'C') openCompose('compose');
      else if ((key === 's' || key === 'S') && one.length === 1) starOf(one[0]);
      else if ((key === 'x' || key === 'X') && S.cursor != null) {
        var id = S.cursor;
        ctx.set(function (s) {
          s.picked =
            s.picked.indexOf(id) === -1
              ? s.picked.concat([id])
              : s.picked.filter(function (x) {
                  return x !== id;
                });
          s.focus = 'open-' + id;
        });
      } else if (key === '/') ctx.set({ searching: true, focus: 'search' });
      else if (key === '?') ctx.set({ dialog: 'keys', dlg: {}, focus: 'dlg-close', opener: 'help' });
      else done = false;
      if (done) e.preventDefault();
      return done;
    }
    function outside(e) {
      if (!S.pop) return;
      var t = e.target;
      if (t.closest && (t.closest('[data-pop-box]') || (S.popKey && t.closest('[data-k="' + S.popKey + '"]')))) return;
      ctx.set({ pop: null });
    }
    function menuOpen(id, key) {
      return function () {
        if (S.pop === id) ctx.set({ pop: null, focus: key });
        else ctx.set({ pop: id, popKey: key });
      };
    }
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(
          box.querySelectorAll('button, input, select, textarea, [contenteditable="true"]'),
          function (x) {
            return !x.disabled && x.offsetParent !== null && x.type !== 'file';
          }
        );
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

    /* ---------- the frame ---------- */

    var root = el('div', 'ml-app');
    root.setAttribute('data-sidebar', SP.sidebar);
    root.setAttribute('data-topbar', SP.topbar);
    if (foldNow) root.setAttribute('data-folded', 'true');
    if (shell.isOffline()) root.setAttribute('data-offline', 'true');
    var openT = S.open != null ? th(S.open) : null;
    if (openT) root.setAttribute('data-open', 'true');
    if (S.compose) root.setAttribute('data-composing', 'true');
    root.addEventListener('click', outside);
    ctx.layer.addEventListener('click', outside);

    var top = el('header', 'ml-top');
    top.appendChild(
      ib(
        'fold',
        'menu',
        U.menu,
        function () {
          if (root.getBoundingClientRect().width < 34 * 16)
            ctx.set({ drawer: true, pop: null, focus: 'd-compose', opener: 'fold' });
          else if (SP.sidebar === 'collapsible') ctx.set({ folded: !S.folded });
        },
        { 'aria-expanded': String(S.drawer || !foldNow) }
      )
    );
    var brand = el('div', 'ml-brand');
    var mark = el('span', 'ml-mark');
    mark.appendChild(glyph('mail'));
    brand.appendChild(mark);
    brand.appendChild(el('strong', null, T.app));
    top.appendChild(brand);
    // With breadcrumbs: the folder (or label), then the open conversation.
    if (SP.topbar === 'breadcrumbs') {
      var where = [{ label: S.folder === 'label' ? labelName(S.label) : T.folders[S.folder] || T.folders.inbox }];
      if (openT) where.push({ label: subjectOf(openT) });
      if (where.length > 1)
        where[0].run = function () {
          closeThread();
        };
      top.appendChild(shell.crumbs({ crumbs: where }));
    }

    var sbox = el('div', 'ml-search');
    sbox.setAttribute('role', 'search');
    sbox.appendChild(ctx.icon('search'));
    var sin = el('input');
    sin.type = 'search';
    sin.value = S.q;
    sin.placeholder = U.search;
    sin.setAttribute('aria-label', U.search);
    sin.setAttribute('data-k', 'search');
    sin.setAttribute('autocomplete', 'off');
    sin.setAttribute('spellcheck', 'false');
    // A click shows the search chips (not a focus: a redraw puts the focus back there too).
    sin.addEventListener('click', function () {
      if (!S.searching) ctx.set({ searching: true });
    });
    sin.addEventListener('input', function () {
      ctx.set({ q: sin.value, picked: [], cursor: null, searching: true });
    });
    sin.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === 'ArrowDown') && searchActive()) {
        var first = viewList()[0];
        if (first) {
          e.preventDefault();
          ctx.set({ cursor: first.id, focus: 'open-' + first.id });
        }
      }
    });
    sbox.appendChild(sin);
    // A top bar without a search field (minimal) shows it once the search key (or «/») asks for it.
    var searchHidden = SP.topbar === 'minimal' && !S.searching && !S.q && !searchActive();
    if (searchHidden) sbox.setAttribute('hidden', '');
    if (S.q || searchActive())
      sbox.appendChild(
        ib(
          'search-clear',
          'close',
          U.clearSearch,
          function () {
            clearSearch('search');
          },
          { 'data-size': 's' }
        )
      );
    top.appendChild(sbox);

    var tools = el('div', 'ml-tools');
    if (searchHidden)
      tools.appendChild(
        ib('search-open', 'search', U.search, function () {
          ctx.set({ searching: true, pop: null, focus: 'search' });
        })
      );
    if (SP.shortcuts === 'on')
      tools.appendChild(
        ib(
          'help',
          'help',
          U.help,
          function () {
            ctx.set({ dialog: 'keys', dlg: {}, pop: null, focus: 'dlg-close', opener: 'help' });
          },
          { 'data-wide': '', 'aria-haspopup': 'dialog' }
        )
      );
    tools.appendChild(
      ib(
        'settings',
        'settings',
        U.settings,
        function () {
          openSettings('settings');
        },
        { 'data-wide': '', 'aria-haspopup': 'dialog' }
      )
    );
    var me = b('ml-me', 'acct', null, menuOpen('acct', 'acct'), {
      'aria-label': U.account,
      title: U.account,
      'aria-haspopup': 'menu',
      'aria-expanded': String(S.pop === 'acct')
    });
    me.appendChild(avatar(0));
    tools.appendChild(me);
    top.appendChild(tools);
    root.appendChild(top);
    var offBar = shell.offline();
    if (offBar) root.appendChild(offBar);

    function openSettings(opener) {
      ctx.set({
        dialog: 'settings',
        dlg: { set: copy(S.settings), err: null },
        pop: null,
        drawer: false,
        focus: 'set-sig',
        opener: opener
      });
    }
    function openLabelDialog(ids, opener) {
      ctx.set({
        dialog: 'label',
        dlg: { name: '', tone: S.labels.length % TONES.length, err: null, apply: ids },
        pop: null,
        drawer: false,
        focus: 'lb-name',
        opener: opener
      });
    }

    /* ---------- the side column (also the drawer) ---------- */

    var FICON = {
      inbox: 'inbox',
      starred: 'star',
      snoozed: 'clock',
      sent: 'sent',
      drafts: 'draft',
      scheduled: 'calendar',
      spam: 'spam',
      trash: 'trash'
    };
    function sideContent(d) {
      var pre = d ? 'd-' : '';
      var folded = foldNow && !d;
      var parts = [];
      if (folded)
        parts.push(
          ib(
            pre + 'compose',
            'pencil',
            U.compose,
            function () {
              openCompose('compose');
            },
            null,
            'ml-pencil'
          )
        );
      else {
        var ck = primary(U.compose, pre + 'compose', function () {
          openCompose(d ? 'fold' : 'compose');
        });
        ck.classList.add('ml-compose-key');
        parts.push(ck);
      }
      var scroll = el('div', 'ml-side-scroll');
      scroll.setAttribute('data-scroll', pre + 'side');
      var nav = el('ul', 'ml-nav');
      nav.setAttribute('aria-label', U.folders);
      FOLDERS.forEach(function (f) {
        var c = count(f);
        if (f === 'scheduled' && !c) return;
        var li = el('li');
        var it = b('ml-item', pre + 'f-' + f, null, function () {
          goFolder(f, d ? 'fold' : pre + 'f-' + f);
        });
        if (S.folder === f && !searchActive()) it.setAttribute('aria-current', 'page');
        it.appendChild(icon(FICON[f]));
        it.appendChild(el('span', null, T.folders[f]));
        if (c) {
          it.appendChild(el('small', null, n(c)));
          if (f === 'inbox' || f === 'spam') it.setAttribute('data-bold', 'true');
          if (f === 'inbox') it.setAttribute('data-dot', 'true');
        }
        if (folded) {
          var name = T.folders[f] + (c ? ' (' + n(c) + ')' : '');
          it.setAttribute('aria-label', name);
          it.title = name;
        }
        li.appendChild(it);
        nav.appendChild(li);
      });
      scroll.appendChild(nav);
      var lab = el('div', 'ml-nav');
      var lh = el('div', 'ml-nav-head');
      lh.appendChild(el('span', null, U.labels));
      lh.appendChild(
        ib(
          pre + 'lab-new',
          'plus',
          U.newLabel,
          function () {
            openLabelDialog([], d ? 'fold' : pre + 'lab-new');
          },
          { 'data-size': 's', 'aria-haspopup': 'dialog' }
        )
      );
      lab.appendChild(lh);
      var lul = el('ul', 'ml-nav');
      lul.setAttribute('aria-label', U.labels);
      S.labels.forEach(function (l) {
        var li = el('li');
        var it = b('ml-item', pre + 'lab-' + l.id, null, function () {
          goLabel(l.id, d ? 'fold' : pre + 'lab-' + l.id);
        });
        if (S.folder === 'label' && S.label === l.id && !searchActive()) it.setAttribute('aria-current', 'page');
        var sw = el('span', 'ml-swatch');
        sw.setAttribute('data-tone', TONES[l.tone]);
        it.appendChild(sw);
        it.appendChild(el('span', null, labelName(l.id)));
        var un = S.threads.filter(function (t) {
          return t.unread && t.labels.indexOf(l.id) !== -1 && !inBin(t);
        }).length;
        if (un) it.appendChild(el('small', null, n(un)));
        if (folded) {
          it.setAttribute('aria-label', labelName(l.id));
          it.title = labelName(l.id);
        }
        li.appendChild(it);
        lul.appendChild(li);
      });
      lab.appendChild(lul);
      scroll.appendChild(lab);
      parts.push(scroll);
      var used = Math.max(0.5, STORE.used - S.freed * 0.04);
      var st = el('div', 'ml-store');
      st.appendChild(meter(used / STORE.total));
      st.appendChild(el('span', null, fill(U.storage, { used: gb(used), total: gb(STORE.total) })));
      st.appendChild(
        b(null, pre + 'store-more', U.moreStorage, function () {
          toast('storage');
        })
      );
      parts.push(st);
      return parts;
    }
    var bodyBox = el('div', 'ml-body');
    var side = el('nav', 'ml-side');
    side.setAttribute('aria-label', U.folders);
    sideContent(false).forEach(function (p) {
      side.appendChild(p);
    });
    bodyBox.appendChild(side);

    var main = el('div', 'ml-main');

    /* ---------- the list ---------- */

    var list = viewList();
    var ids = list.map(function (t) {
      return t.id;
    });
    var words = searchActive() ? filters().words : [];

    var lpane = el('section', 'ml-pane ml-list-pane');
    lpane.setAttribute('aria-label', viewName());
    var tb = el('div', 'ml-tbar');
    tb.setAttribute('role', 'toolbar');
    tb.setAttribute('aria-label', viewName());
    var allOn =
      ids.length > 0 &&
      ids.every(function (id) {
        return S.picked.indexOf(id) !== -1;
      });
    var pa = el('span', 'ml-pickall');
    var selAll = b(
      'ml-ibtn',
      'sel-all',
      null,
      function () {
        ctx.set({ picked: allOn ? [] : ids.slice(), focus: 'sel-all' });
      },
      {
        role: 'checkbox',
        'aria-checked': allOn ? 'true' : S.picked.length ? 'mixed' : 'false',
        'aria-label': U.selectAll,
        title: U.selectAll
      }
    );
    var sbx = el('span', 'ml-box');
    if (allOn) sbx.appendChild(ctx.icon('check'));
    selAll.appendChild(sbx);
    pa.appendChild(selAll);
    pa.appendChild(
      ib('sel-menu', 'chevron', U.selectMenu, menuOpen('sel', 'sel-menu'), {
        'aria-haspopup': 'menu',
        'aria-expanded': String(S.pop === 'sel'),
        'data-flip': 'down',
        'data-size': 's'
      })
    );
    tb.appendChild(pa);
    var bin = !searchActive() && (S.folder === 'trash' || S.folder === 'spam');
    if (S.picked.length) {
      var picked = S.picked.slice();
      var anyUnread = picked.some(function (id) {
        var t = th(id);
        return t && t.unread;
      });
      if (bin) {
        tb.appendChild(
          ib('bulk-inbox', 'inbox', S.folder === 'spam' ? U.notSpam : U.toInbox, function () {
            toInbox(picked);
          })
        );
        tb.appendChild(
          ib('bulk-forever', 'trash', U.forever, function () {
            ctx.set({
              dialog: 'confirm',
              dlg: { what: 'forever', ids: picked },
              focus: 'dlg-cancel',
              opener: 'bulk-forever'
            });
          })
        );
      } else {
        if (S.folder !== 'drafts' || searchActive()) {
          tb.appendChild(
            ib('bulk-archive', 'archive', U.archive, function () {
              archive(picked);
            })
          );
          tb.appendChild(
            ib('bulk-spam', 'spam', U.reportSpam, function () {
              spam(picked);
            })
          );
        }
        tb.appendChild(
          ib('bulk-delete', 'trash', U.remove, function () {
            trash(picked);
          })
        );
        tb.appendChild(el('span', 'ml-sep'));
        tb.appendChild(
          ib(
            anyUnread ? 'bulk-read' : 'bulk-unread',
            anyUnread ? 'mailOpen' : 'mail',
            anyUnread ? U.markRead : U.markUnread,
            function () {
              markRead(picked, !anyUnread);
            }
          )
        );
        tb.appendChild(
          ib('bulk-snooze', 'clock', U.snooze, menuOpen('bsnz', 'bulk-snooze'), {
            'aria-haspopup': 'menu',
            'aria-expanded': String(S.pop === 'bsnz')
          })
        );
        tb.appendChild(
          ib('bulk-label', 'tag', U.labelAs, menuOpen('blabel', 'bulk-label'), {
            'aria-haspopup': 'menu',
            'aria-expanded': String(S.pop === 'blabel')
          })
        );
      }
      var pk = el('strong', null, fill(U.picked, { n: n(picked.length) }));
      pk.setAttribute('role', 'status');
      tb.appendChild(pk);
    } else {
      tb.appendChild(
        ib(
          'refresh',
          'refresh',
          U.refresh,
          function () {
            if (S.loading) return;
            ctx.set({ loading: true, focus: 'refresh' });
            ctx.later(900, function (s) {
              s.loading = false;
              if (!s.fetched) {
                s.fetched = true;
                var t = threadFrom(THREADS[ARRIVAL], ARRIVAL, 19);
                t.fresh = true;
                s.threads = s.threads.concat([t]);
                var tid = s.toastN + 1;
                s.toast = { k: 'newMail', v: {}, id: tid, ms: 4500, view: null };
                s.toastN = tid;
                s.undo = null;
                ctx.later(4500, function (x) {
                  if (x.toast && x.toast.id === tid) x.toast = null;
                });
              } else {
                var nid = s.toastN + 1;
                s.toast = { k: 'noNew', v: {}, id: nid, ms: 3000, view: null };
                s.toastN = nid;
                s.undo = null;
                ctx.later(3000, function (x) {
                  if (x.toast && x.toast.id === nid) x.toast = null;
                });
              }
            });
          },
          { 'aria-busy': S.loading ? 'true' : null }
        )
      );
      tb.appendChild(
        ib('view', 'sliders', U.viewOptions, menuOpen('view', 'view'), {
          'aria-haspopup': 'menu',
          'aria-expanded': String(S.pop === 'view')
        })
      );
    }
    var tend = el('div', 'ml-tbar-end');
    tend.appendChild(
      el('span', null, fill(U.range, { a: n(list.length ? 1 : 0), b: n(list.length), n: n(list.length) }))
    );
    var pgN = ib('pg-newer', 'chevron', U.newerPage, null, { 'data-flip': 'back', 'data-size': 's' });
    pgN.disabled = true;
    var pgO = ib('pg-older', 'chevron', U.olderPage, null, { 'data-size': 's' });
    pgO.disabled = true;
    tend.appendChild(pgN);
    tend.appendChild(pgO);
    tb.appendChild(tend);
    lpane.appendChild(tb);

    if (!searchActive() && S.folder === 'inbox') {
      var tabs = el('div', 'ml-tabs');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', T.folders.inbox);
      CATS.forEach(function (c) {
        var tab = b(
          null,
          'cat-' + c,
          null,
          function () {
            ctx.set({ cat: c, picked: [], cursor: null, focus: 'cat-' + c });
          },
          { role: 'tab', 'aria-selected': String(S.cat === c) }
        );
        tab.appendChild(icon(c === 'primary' ? 'inbox' : c === 'updates' ? 'bell' : 'tag'));
        tab.appendChild(el('span', null, T.cats[c]));
        var nn = catNew(c);
        if (nn) tab.appendChild(el('span', 'ml-tab-n', n(nn)));
        tabs.appendChild(tab);
      });
      lpane.appendChild(tabs);
    }
    if (S.searching || searchActive()) {
      var chips = el('div', 'ml-schips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', U.chipsLabel);
      var fromChip = b('ml-schip', 'chip-from', null, menuOpen('from', 'chip-from'), {
        'aria-pressed': String(S.chips.from != null),
        'aria-haspopup': 'menu',
        'aria-expanded': String(S.pop === 'from'),
        'data-menu': ''
      });
      fromChip.appendChild(icon('user'));
      fromChip.appendChild(
        el('span', null, S.chips.from != null ? fill(U.fromWho, { name: T.people[S.chips.from][2] }) : U.from)
      );
      fromChip.appendChild(ctx.icon('chevron'));
      chips.appendChild(fromChip);
      [
        ['att', U.hasAttachment, 'clip'],
        ['unread', U.isUnread, 'mail']
      ].forEach(function (c) {
        var x = b(
          'ml-schip',
          'chip-' + c[0],
          null,
          function () {
            ctx.set(function (s) {
              s.chips = Object.assign({}, s.chips);
              s.chips[c[0]] = !s.chips[c[0]];
              s.searching = true;
              s.picked = [];
              s.focus = 'chip-' + c[0];
            });
          },
          { 'aria-pressed': String(!!S.chips[c[0]]) }
        );
        x.appendChild(icon(c[2]));
        x.appendChild(el('span', null, c[1]));
        chips.appendChild(x);
      });
      if (S.chips.from != null || S.chips.att || S.chips.unread)
        chips.appendChild(
          b('ml-textkey', 'chip-clear', U.clearChips, function () {
            ctx.set({ chips: { from: null, att: false, unread: false }, focus: 'search' });
          })
        );
      lpane.appendChild(chips);
    }
    if (searchActive()) {
      var sh = el(
        'div',
        'ml-shead',
        S.q.trim() ? fill(U.searchFor, { q: S.q.trim(), n: n(list.length) }) : fill(U.searchAll, { n: n(list.length) })
      );
      sh.setAttribute('role', 'status');
      lpane.appendChild(sh);
    }
    if (S.settings.vac && S.folder === 'inbox' && !searchActive()) {
      var vb = el('div', 'ml-banner');
      vb.appendChild(
        el('span', null, fill(U.vacation, { a: longDate(-S.settings.vacFrom), b: longDate(-S.settings.vacTo) }))
      );
      vb.appendChild(
        b('ml-textkey', 'vac-end', U.endNow, function () {
          ctx.set(function (s) {
            s.settings = Object.assign({}, s.settings, { vac: false });
            s.focus = 'sel-all';
          });
          toast('vacationOff');
        })
      );
      lpane.appendChild(vb);
    }
    if (bin && list.length) {
      var nb = el('div', 'ml-banner');
      nb.setAttribute('data-tone', 'plain');
      nb.appendChild(el('span', null, say(S.folder === 'spam' ? U.spamNote : U.trashNote)));
      nb.appendChild(
        b('ml-textkey', 'empty-bin', S.folder === 'spam' ? U.emptySpam : U.emptyTrash, function () {
          ctx.set({
            dialog: 'confirm',
            dlg: { what: S.folder, ids: ids.slice() },
            focus: 'dlg-cancel',
            opener: 'empty-bin'
          });
        })
      );
      lpane.appendChild(nb);
    }

    function rowOf(t) {
      var li = el('li', 'ml-row');
      var ms = msgsOf(t);
      var last = ms[ms.length - 1];
      var picked = S.picked.indexOf(t.id) !== -1;
      if (t.unread) li.setAttribute('data-unread', 'true');
      if (picked) li.setAttribute('data-picked', 'true');
      if (S.open === t.id) li.setAttribute('data-current', 'true');
      if (S.cursor === t.id && S.open !== t.id) li.setAttribute('data-cursor', 'true');
      if (t.fresh && !was['row-' + t.id]) li.setAttribute('data-new', 'true');
      now['row-' + t.id] = true;
      var menuHere = S.pop === 'snz:' + t.id;
      if (menuHere) li.setAttribute('data-menu', 'true');
      var subject = subjectOf(t);
      var face =
        t.draft || (last && last.from === 0) ? contactIndex((t.draft ? t.draft.to : last.to)[0] || '') : last.from;
      var pick = b(
        'ml-pick',
        'pick-' + t.id,
        null,
        function () {
          ctx.set(function (s) {
            s.picked =
              s.picked.indexOf(t.id) === -1
                ? s.picked.concat([t.id])
                : s.picked.filter(function (x) {
                    return x !== t.id;
                  });
            s.focus = 'pick-' + t.id;
          });
        },
        { role: 'checkbox', 'aria-checked': String(picked), 'aria-label': fill(U.pick, { name: subject }) }
      );
      pick.appendChild(avatar(face == null ? -1 : face));
      var bx = el('span', 'ml-box');
      if (picked) bx.appendChild(ctx.icon('check'));
      pick.appendChild(bx);
      li.appendChild(pick);

      var open = b('ml-open', 'open-' + t.id, null, function () {
        openThread(t.id);
      });
      if (S.open === t.id) open.setAttribute('aria-current', 'true');
      if (t.unread) open.appendChild(el('span', 'ml-sr', U.unreadWord + T.fmt.sep));
      var from = el('span', 'ml-from');
      var who = el('span');
      if (t.draft || (t.own && !t.replies.length)) {
        if (t.draft) {
          from.setAttribute('data-draft', 'true');
          who.appendChild(el('b', null, U.draftWord));
          who.appendChild(document.createTextNode(' '));
        }
        var tos = (t.draft ? t.draft.to : t.own.to).map(function (a) {
          return addrName(a, true);
        });
        who.appendChild(document.createTextNode(fill(U.toWord, { names: tos.join(T.fmt.sep) || '—' })));
      } else {
        var names = [];
        ms.forEach(function (m) {
          var nm = m.from === 0 ? T.me : T.people[m.from][2];
          if (names.indexOf(nm) === -1) names.push(nm);
        });
        if (names.length > 3) names = [names[0], '…', names[names.length - 1]];
        who.appendChild(marked(names.join(T.fmt.sep), words));
      }
      from.appendChild(who);
      if (ms.length > 1) from.appendChild(el('small', null, n(ms.length)));
      open.appendChild(from);
      var subj = el('span', 'ml-subj');
      t.labels.forEach(function (lid) {
        if (S.folder === 'label' && S.label === lid && !searchActive()) return;
        var l = labelOf(lid);
        if (!l) return;
        var lc = el('span', 'ml-lchip', labelName(lid));
        lc.setAttribute('data-tone', TONES[l.tone]);
        subj.appendChild(lc);
      });
      var stext = el('span');
      stext.appendChild(marked(subject, words));
      subj.appendChild(stext);
      open.appendChild(subj);
      var snip = el('span', 'ml-snip');
      snip.appendChild(marked(snippetOf(t), words));
      open.appendChild(snip);
      var files = filesOf(t);
      if (files.length) {
        var fc = el('span', 'ml-fchips');
        files.slice(0, 2).forEach(function (f) {
          var c = el('span', 'ml-fchip');
          c.setAttribute('data-kind', f.k);
          c.appendChild(
            glyph(f.k === 'img' ? 'image' : f.k === 'cal' ? 'calendar' : f.k === 'sheet' ? 'sheet' : 'file')
          );
          c.appendChild(bdi(f.n));
          fc.appendChild(c);
        });
        if (files.length > 2) fc.appendChild(el('span', 'ml-fchip', '+' + n(files.length - 2)));
        open.appendChild(fc);
      }
      li.appendChild(open);

      var meta = el('div', 'ml-meta');
      var time = el('span', 'ml-time');
      if (files.length) {
        var clip = glyph('clip');
        time.appendChild(clip);
        time.appendChild(el('span', 'ml-sr', U.hasFiles));
      }
      if (t.folder === 'snoozed' && t.snooze) {
        time.setAttribute('data-when', 'true');
        time.appendChild(el('span', null, fill(U.snoozedUntil, { when: whenText(t.snooze) })));
      } else if (t.folder === 'scheduled' && t.sched) {
        time.setAttribute('data-when', 'true');
        time.appendChild(el('span', null, fill(U.scheduledFor, { when: whenText(t.sched) })));
      } else if (t.draft) time.appendChild(el('span', null, rowTime(t.at[0], t.at[1], t.at[2])));
      else time.appendChild(el('span', null, rowTime(last.ago, last.h, last.mi)));
      meta.appendChild(time);
      var flags = el('span', 'ml-flags');
      if (!t.draft) {
        flags.appendChild(
          ib(
            'imp-' + t.id,
            'imp',
            U.important,
            function () {
              impOf(t.id);
            },
            { 'aria-pressed': String(t.imp), 'data-size': 's' },
            'ml-ibtn ml-imp',
            t.imp
          )
        );
        flags.appendChild(
          ib(
            'star-' + t.id,
            'star',
            U.star,
            function () {
              starOf(t.id);
            },
            { 'aria-pressed': String(t.star), 'data-size': 's' },
            'ml-ibtn ml-star',
            t.star
          )
        );
      }
      meta.appendChild(flags);
      li.appendChild(meta);

      if (!t.draft) {
        var acts = el('div', 'ml-acts');
        if (t.folder === 'trash' || t.folder === 'spam') {
          acts.appendChild(
            ib(
              'ra-inbox-' + t.id,
              'inbox',
              t.folder === 'spam' ? U.notSpam : U.toInbox,
              function () {
                toInbox([t.id]);
              },
              { 'data-size': 's' }
            )
          );
          acts.appendChild(
            ib(
              'ra-forever-' + t.id,
              'trash',
              U.forever,
              function () {
                ctx.set({
                  dialog: 'confirm',
                  dlg: { what: 'forever', ids: [t.id] },
                  focus: 'dlg-cancel',
                  opener: 'open-' + t.id
                });
              },
              { 'data-size': 's' }
            )
          );
        } else {
          if (t.folder === 'snoozed')
            acts.appendChild(
              ib(
                'ra-unsnooze-' + t.id,
                'inbox',
                U.unsnooze,
                function () {
                  toInbox([t.id]);
                },
                { 'data-size': 's' }
              )
            );
          else if (t.folder !== 'scheduled')
            acts.appendChild(
              ib(
                'ra-arch-' + t.id,
                'archive',
                U.archive,
                function () {
                  archive([t.id]);
                },
                { 'data-size': 's' }
              )
            );
          acts.appendChild(
            ib(
              'ra-del-' + t.id,
              'trash',
              U.remove,
              function () {
                trash([t.id]);
              },
              { 'data-size': 's' }
            )
          );
          acts.appendChild(
            ib(
              'ra-read-' + t.id,
              t.unread ? 'mailOpen' : 'mail',
              t.unread ? U.markRead : U.markUnread,
              function () {
                markRead([t.id], !t.unread, true);
                ctx.set({ focus: 'ra-read-' + t.id });
              },
              { 'data-size': 's' }
            )
          );
          if (t.folder !== 'scheduled')
            acts.appendChild(
              ib('ra-snz-' + t.id, 'clock', U.snooze, menuOpen('snz:' + t.id, 'ra-snz-' + t.id), {
                'data-size': 's',
                'aria-haspopup': 'menu',
                'aria-expanded': String(menuHere)
              })
            );
        }
        li.appendChild(acts);
      }
      return li;
    }

    if (S.loading || list.length) {
      var ul = el('ul', 'ml-list');
      ul.setAttribute('aria-label', viewName());
      ul.setAttribute(
        'data-scroll',
        'list-' + (searchActive() ? 'search' : S.folder + (S.folder === 'inbox' ? S.cat : S.label || ''))
      );
      if (S.picked.length) ul.setAttribute('data-picking', 'true');
      if (denseNow) ul.setAttribute('data-dense', 'true');
      if (S.loading)
        for (var sk = 0; sk < 3; sk++) {
          var skel = el('li', 'ml-skel');
          skel.setAttribute('aria-hidden', 'true');
          skel.appendChild(el('span'));
          skel.appendChild(el('span'));
          skel.appendChild(el('span'));
          ul.appendChild(skel);
        }
      if (S.loading) {
        var busy = el('li', 'ml-sr', U.checking);
        busy.setAttribute('role', 'status');
        ul.appendChild(busy);
      }
      list.forEach(function (t) {
        ul.appendChild(rowOf(t));
      });
      lpane.appendChild(ul);
    } else {
      var key = searchActive() ? 'search' : S.folder;
      var E = T.empty[key] || T.empty.inbox;
      var empty = el('div', 'ml-empty');
      empty.setAttribute('role', 'status');
      var artE = el('span', 'ml-empty-art');
      artE.setAttribute('aria-hidden', 'true');
      artE.appendChild(
        key === 'inbox' ? ctx.icon('check') : key === 'search' ? ctx.icon('search') : icon(FICON[key] || 'tag')
      );
      empty.appendChild(artE);
      empty.appendChild(el('strong', null, E[0]));
      empty.appendChild(el('p', null, f2(E[1], { cat: T.cats[S.cat] })));
      if (key === 'search')
        empty.appendChild(
          alt(U.clearSearch, 'empty-clear', function () {
            clearSearch('search');
          })
        );
      lpane.appendChild(empty);
    }
    main.appendChild(lpane);
    var fab = b('ml-fab', 'fab', null, function () {
      openCompose('fab');
    });
    fab.appendChild(glyph('pencil'));
    fab.appendChild(el('span', null, U.compose));
    main.appendChild(fab);

    /* ---------- pictures drawn in CSS ---------- */

    function pdfPage(seed, page) {
      var p = el('span', 'ml-page');
      p.setAttribute('aria-hidden', 'true');
      function line(w, attr) {
        var x = el('span');
        if (attr) x.setAttribute(attr, '');
        x.style.inlineSize = w + '%';
        p.appendChild(x);
      }
      var W = [96, 88, 92, 70, 94, 84, 60, 90, 78, 86];
      line(48 + ((seed * 9 + page * 5) % 34), 'data-h');
      line(30 + ((seed * 5) % 20), 'data-sub');
      for (var i = 0; i < 4; i++) line(W[(i + seed * 3 + page) % W.length]);
      if ((seed + page) % 2 === 0) {
        var tbl = el('span', 'ml-ptable');
        for (var c = 0; c < 12; c++) tbl.appendChild(el('span'));
        p.appendChild(tbl);
      } else {
        var bars = el('span', 'ml-pbars');
        [40, 65, 52, 88, 74].forEach(function (h, j) {
          var bar = el('span');
          bar.style.blockSize = ((h + seed * 7 + j * page * 3) % 70) + 25 + '%';
          bars.appendChild(bar);
        });
        p.appendChild(bars);
      }
      for (var k = 0; k < 6; k++) line(W[(k + seed + page * 2 + 4) % W.length]);
      return p;
    }
    function calBlock(ahead) {
      var d = dateAt(-ahead);
      var c = el('span', 'ml-cal');
      c.appendChild(el('span', null, T.mon[d.getMonth()]));
      c.appendChild(el('strong', null, n(d.getDate())));
      return c;
    }
    function art(f, page) {
      var a = el('span', 'ml-art');
      a.setAttribute('aria-hidden', 'true');
      if (f.k === 'img') {
        a.setAttribute('data-art', f.art);
        if (f.art === 'ui') {
          var ph = el('span', 'ml-a-phone');
          for (var i = 0; i < 5; i++) ph.appendChild(el('span'));
          a.appendChild(ph);
        } else for (var j = 0; j < 4; j++) a.appendChild(el('span'));
      } else if (f.k === 'cal') {
        a.setAttribute('data-art', 'cal');
        a.appendChild(calBlock(INVITE.ahead));
      } else if (f.k === 'sheet') a.setAttribute('data-art', 'sheet');
      else {
        a.setAttribute('data-art', 'pdf');
        a.appendChild(pdfPage(typeof f.art === 'number' ? f.art : 4, page || 0));
      }
      return a;
    }
    function kindGlyph(k) {
      return k === 'img' ? 'image' : k === 'cal' ? 'calendar' : k === 'sheet' ? 'sheet' : 'file';
    }
    function pagesOf(f) {
      return f.k === 'pdf' ? ((typeof f.art === 'number' ? f.art : 1) % 3) + 2 : 1;
    }

    /* ---------- reading ---------- */

    function attCard(t, m, f, j) {
      var card = el('div', 'ml-att');
      var thumb = b(
        'ml-att-thumb',
        'att-' + m.n + '-' + j,
        null,
        function () {
          ctx.set({
            dialog: 'preview',
            dlg: { tid: t.id, mi: m.n, fi: j, page: 0 },
            pop: null,
            focus: 'pv-close',
            opener: 'att-' + m.n + '-' + j
          });
        },
        { 'aria-label': fill(U.preview, { name: f.n }), 'aria-haspopup': 'dialog' }
      );
      thumb.style.fontSize = '0.42rem';
      thumb.appendChild(art(f));
      card.appendChild(thumb);
      var info = el('div', 'ml-att-info');
      info.setAttribute('data-kind', f.k);
      info.appendChild(glyph(kindGlyph(f.k)));
      var tx = el('span');
      tx.appendChild(bdi(f.n));
      tx.appendChild(el('small', null, size(f.kb)));
      info.appendChild(tx);
      info.appendChild(
        ib(
          'att-' + m.n + '-' + j + '-dl',
          'download',
          fill(U.download, { name: f.n }),
          function () {
            toast('download', { file: f.n });
          },
          { 'data-size': 's' }
        )
      );
      card.appendChild(info);
      return card;
    }
    function names(list) {
      return list
        .map(function (a) {
          return addrName(a, true);
        })
        .join(T.fmt.sep);
    }
    function unsubKey(t, k) {
      return b(
        'ml-textkey',
        k,
        U.unsubscribe,
        function () {
          ctx.set({ dialog: 'unsub', dlg: { tid: t.id }, pop: null, focus: 'dlg-cancel', opener: k });
        },
        { 'aria-haspopup': 'dialog' }
      );
    }
    function inviteCard(t) {
      var I = T.invite;
      var card = el('div', 'ml-card');
      var topRow = el('div', 'ml-inv-top');
      topRow.appendChild(calBlock(INVITE.ahead));
      var info = el('div', 'ml-inv-info');
      info.appendChild(el('strong', null, I.title));
      var when = el('span', 'ml-inv-line');
      when.appendChild(ctx.icon('clock'));
      when.appendChild(
        el(
          'span',
          null,
          fill(T.fmt.at, {
            date: longDate(-INVITE.ahead),
            time: fill(T.fmt.span, { a: clock(INVITE.from[0], INVITE.from[1]), b: clock(INVITE.to[0], INVITE.to[1]) })
          })
        )
      );
      info.appendChild(when);
      var where = el('span', 'ml-inv-line');
      where.appendChild(glyph('pin'));
      where.appendChild(el('span', null, say(I.place)));
      info.appendChild(where);
      var ppl = el('span', 'ml-inv-people');
      var faces = el('span', 'ml-faces');
      var yes = 0;
      var wait = 0;
      INVITE.guests.forEach(function (g, i) {
        var said = g === 0 ? t.rsvp === 'yes' : INVITE.yes[i];
        if (said) yes++;
        else if (g !== 0 || !t.rsvp) wait++;
        var a = avatar(g, 's');
        if (said) a.setAttribute('data-yes', 'true');
        faces.appendChild(a);
      });
      faces.setAttribute('role', 'img');
      faces.setAttribute(
        'aria-label',
        I.guests +
          ': ' +
          INVITE.guests
            .map(function (g) {
              return T.people[g][0];
            })
            .join(T.fmt.sep)
      );
      ppl.appendChild(faces);
      ppl.appendChild(el('span', null, fill(I.count, { a: n(yes), b: n(wait) })));
      info.appendChild(ppl);
      topRow.appendChild(info);
      card.appendChild(topRow);
      var rs = el('div', 'ml-rsvp');
      rs.setAttribute('role', 'group');
      rs.setAttribute('aria-label', I.going);
      rs.appendChild(el('strong', null, I.going));
      ['yes', 'maybe', 'no'].forEach(function (v) {
        var x = b(
          'ml-rbtn',
          'rsvp-' + v,
          null,
          function () {
            if (t.rsvp === v) return;
            edit(
              [t.id],
              function (c) {
                c.rsvp = v;
              },
              { focus: 'rsvp-' + v }
            );
            toast('rsvp', { answer: v });
          },
          { 'aria-pressed': String(t.rsvp === v) }
        );
        if (t.rsvp === v) x.appendChild(ctx.icon('check'));
        x.appendChild(el('span', null, I.answers[v]));
        rs.appendChild(x);
      });
      if (t.rsvp) {
        var said = el('em', null, I.answered[t.rsvp]);
        said.setAttribute('role', 'status');
        rs.appendChild(said);
      }
      card.appendChild(rs);
      var open = b('ml-textkey', 'inv-cal', I.open, function () {
        toast('calendar');
      });
      open.style.justifySelf = 'start';
      card.appendChild(open);
      return card;
    }
    function flightCard(t) {
      var F = T.flight;
      var card = el('div', 'ml-card ml-flight');
      var head = el('div', 'ml-fl-head');
      var al = el('span');
      al.appendChild(glyph('plane'));
      al.appendChild(el('span', null, F.airline));
      head.appendChild(al);
      var ref = el('span');
      ref.appendChild(el('span', null, F.ref + ': '));
      ref.appendChild(bdi(FLIGHT.ref));
      head.appendChild(ref);
      card.appendChild(head);
      var route = el('div', 'ml-fl-route');
      function end(code, city, time) {
        var e = el('div', 'ml-fl-end');
        var c = el('span', 'ml-fl-code');
        c.appendChild(bdi(code));
        e.appendChild(c);
        e.appendChild(el('strong', null, clock(time[0], time[1])));
        e.appendChild(el('small', null, city));
        return e;
      }
      route.appendChild(end('RUH', F.cities[0], FLIGHT.dep));
      var mid = el('div', 'ml-fl-mid');
      var path = el('span', 'ml-fl-path');
      path.appendChild(glyph('plane'));
      mid.appendChild(path);
      mid.appendChild(el('small', null, say(F.duration)));
      mid.appendChild(el('small', null, F.direct));
      route.appendChild(mid);
      route.appendChild(end('JED', F.cities[1], FLIGHT.arr));
      card.appendChild(route);
      var facts = el('dl', 'ml-facts');
      [
        [F.date, longDate(-FLIGHT.ahead)],
        [F.flight, FLIGHT.code],
        [F.passenger, T.people[0][0]],
        [F.seat, FLIGHT.seat],
        [F.cabin, F.economy],
        [F.bags, say(F.bagsValue)]
      ].forEach(function (x, i) {
        var d = el('div');
        d.appendChild(el('dt', null, x[0]));
        var dd = el('dd');
        if (i === 1 || i === 3) dd.appendChild(bdi(x[1]));
        else dd.textContent = x[1];
        d.appendChild(dd);
        facts.appendChild(d);
      });
      card.appendChild(facts);
      var foot = el('div', 'ml-fl-foot');
      var state = el('span', null, t.checked ? F.checked : F.open);
      if (t.checked) state.setAttribute('data-done', 'true');
      state.setAttribute('role', 'status');
      foot.appendChild(state);
      if (t.checked)
        foot.appendChild(
          primary(F.pass, 'fl-pass', function () {
            ctx.set({ dialog: 'pass', dlg: {}, pop: null, focus: 'dlg-close', opener: 'fl-pass' });
          })
        );
      else
        foot.appendChild(
          primary(F.checkin, 'fl-checkin', function () {
            edit(
              [t.id],
              function (c) {
                c.checked = true;
              },
              { focus: 'fl-pass' }
            );
            toast('checkin');
          })
        );
      foot.appendChild(
        alt(F.manage, 'fl-manage', function () {
          toast('manage');
        })
      );
      card.appendChild(foot);
      return card;
    }
    // The receipt is a data table in the identity's template, its totals in rows under it.
    function receiptCard() {
      var R = T.receipt;
      var box = el('div', 'ml-card ml-rcpt');
      var sub = 0;
      var rows = RECEIPT.items.map(function (it, i) {
        sub += it[0] * it[1];
        return { id: i, name: say(R.items[i]), qty: it[0], amount: it[0] * it[1] };
      });
      var total = sub + RECEIPT.ship;
      var money = function (v) {
        return ctx.money(v, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      };
      box.appendChild(
        ctx.table({
          k: 'rcpt',
          caption: R.caption,
          columns: [
            {
              id: 'item',
              label: R.head[0],
              cell: function (r) {
                return r.name;
              }
            },
            {
              id: 'qty',
              label: R.head[1],
              align: 'end',
              cell: function (r) {
                return n(r.qty);
              }
            },
            {
              id: 'amount',
              label: R.head[2],
              align: 'end',
              cell: function (r) {
                return money(r.amount);
              }
            }
          ],
          rows: rows,
          foot: [
            { label: R.sub, value: money(sub) },
            { label: R.ship, value: money(RECEIPT.ship) },
            { label: R.total, value: money(total), total: true },
            { label: R.vat, value: money(Math.round(((total * 15) / 115) * 100) / 100) }
          ]
        })
      );
      box.appendChild(el('p', null, R.paid));
      box.appendChild(el('p', null, R.address));
      box.appendChild(
        alt(R.track, 'rc-track', function () {
          toast('track');
        })
      );
      return box;
    }
    function newsCard(t, X) {
      var N = X.news;
      var box = el('div', 'ml-news');
      var mast = el('div', 'ml-news-mast');
      mast.appendChild(el('strong', null, T.people[8][0]));
      mast.appendChild(el('small', null, N.kicker));
      box.appendChild(mast);
      box.appendChild(el('p', null, say(X.m[0][0])));
      var ol = el('ol');
      N.items.forEach(function (it, i) {
        var li = el('li');
        li.appendChild(el('b', null, n(i + 1)));
        var d = el('div');
        d.appendChild(el('strong', null, it[0]));
        d.appendChild(el('span', null, it[1]));
        li.appendChild(d);
        ol.appendChild(li);
      });
      box.appendChild(ol);
      box.appendChild(
        primary(N.read, 'nw-read', function () {
          toast('site');
        })
      );
      var foot = el('p', 'ml-news-foot');
      foot.appendChild(document.createTextNode(N.foot + ' '));
      foot.appendChild(bdi(CONTACTS[0][0]));
      foot.appendChild(document.createTextNode(' · '));
      if (t.unsub) foot.appendChild(document.createTextNode(U.unsubbed));
      else foot.appendChild(unsubKey(t, 'unsub-foot'));
      box.appendChild(foot);
      return box;
    }
    function promoCard(t, X) {
      var box = el('div', 'ml-promo');
      box.appendChild(el('strong', null, say(X.s)));
      X.m[0].forEach(function (p) {
        box.appendChild(el('p', null, say(p)));
      });
      if (X.promo.tiles.length) {
        var tiles = el('div', 'ml-tiles');
        X.promo.tiles.forEach(function (name, i) {
          var tile = el('div', 'ml-tile');
          tile.appendChild(el('strong', null, '−' + ctx.num(PROMO_OFF[i] / 100, { style: 'percent' })));
          tile.appendChild(el('span', null, name));
          tiles.appendChild(tile);
        });
        box.appendChild(tiles);
      }
      box.appendChild(
        primary(X.promo.cta, 'pr-cta', function () {
          toast('shop');
        })
      );
      return box;
    }
    function bodyOf(t, m) {
      var body = el('div', 'ml-mbody');
      var X = textOf(t);
      var kind = kindOfThread(t);
      if (m.base) {
        if (kind === 'news' && m.i === 0) body.appendChild(newsCard(t, X));
        else if (kind === 'promo' && m.i === 0) body.appendChild(promoCard(t, X));
        else
          m.paras.forEach(function (p) {
            var para = el('p');
            para.appendChild(sayNodes(p));
            body.appendChild(para);
          });
        if (kind === 'invite' && m.i === 0) body.appendChild(inviteCard(t));
        if (kind === 'flight' && m.i === 0) body.appendChild(flightCard(t));
        if (kind === 'receipt' && m.i === 0) body.appendChild(receiptCard());
      } else {
        var rich = el('div');
        build(m.body, rich);
        rich.style.overflowWrap = 'anywhere';
        body.appendChild(rich);
        if (m.fwd != null && m.mode === 2) body.appendChild(quoteOf(t, m.fwd));
        if (m.sig) body.appendChild(el('p', 'ml-sig', '— ' + m.sig));
      }
      if (m.files && m.files.length) {
        var atts = el('div', 'ml-atts');
        atts.appendChild(el('strong', null, fill(U.attachments, { n: n(m.files.length) })));
        var grid = el('div', 'ml-att-grid');
        m.files.forEach(function (f, j) {
          grid.appendChild(attCard(t, m, f, j));
        });
        atts.appendChild(grid);
        body.appendChild(atts);
      }
      return body;
    }
    // The message a forward carries, under what was written.
    function quoteOf(t, mi) {
      var ms = msgsOf(t);
      var src = ms[mi] || ms[ms.length - 1];
      var q = el('div', 'ml-quote');
      q.appendChild(el('p', null, U.forwarded));
      var from = el('p');
      from.appendChild(document.createTextNode(U.fromL + ': ' + T.people[src.from][0] + ' '));
      from.appendChild(bdi('<' + CONTACTS[src.from][0] + '>'));
      q.appendChild(from);
      q.appendChild(el('p', null, U.dateL + ': ' + fullTime(src.ago, src.h, src.mi)));
      q.appendChild(el('p', null, U.subjectL + ': ' + subjectOf(t)));
      q.appendChild(el('p', null, U.toL + ': ' + names(src.to)));
      if (src.base)
        src.paras.forEach(function (p) {
          q.appendChild(el('p', null, say(p)));
        });
      else q.appendChild(el('p', null, plain(src.body)));
      return q;
    }
    function msgView(t, m, isLast) {
      var li = el('li', 'ml-msg');
      var open = isLast || S.allExp || S.exp.indexOf(m.n) !== -1;
      var sender = T.people[m.from][0];
      var whoTo =
        m.to.length === 1 && m.to[0] === CONTACTS[0][0] && !m.cc.length
          ? U.toMe
          : fill(U.toNames, { names: names(m.to.concat(m.cc)) });
      if (!open) {
        var col = b(
          'ml-mcol',
          'm-' + m.n,
          null,
          function () {
            ctx.set(function (s) {
              s.exp = s.exp.concat([m.n]);
              s.focus = 'm-' + m.n + '-head';
            });
          },
          { 'aria-expanded': 'false' }
        );
        col.appendChild(avatar(m.from));
        var mid = el('span');
        mid.appendChild(el('strong', null, sender));
        mid.appendChild(el('small', null, msgText(m)));
        col.appendChild(mid);
        col.appendChild(el('span', null, rowTime(m.ago, m.h, m.mi)));
        li.appendChild(col);
        return li;
      }
      var head = el('div', 'ml-mhead');
      head.appendChild(avatar(m.from));
      var who = el('div', 'ml-who');
      var line = el('span');
      if (isLast) line.appendChild(el('strong', null, sender));
      else {
        var nameKey = b(
          null,
          'm-' + m.n + '-head',
          null,
          function () {
            ctx.set(function (s) {
              s.exp = s.exp.filter(function (x) {
                return x !== m.n;
              });
              s.allExp = false;
              s.focus = 'm-' + m.n;
            });
          },
          { 'aria-expanded': 'true' }
        );
        nameKey.appendChild(el('strong', null, sender));
        line.appendChild(nameKey);
      }
      line.appendChild(bdi('<' + CONTACTS[m.from][0] + '>'));
      var kind = kindOfThread(t);
      if (m.base && (kind === 'news' || kind === 'promo') && !t.unsub) line.appendChild(unsubKey(t, 'unsub'));
      who.appendChild(line);
      var tome = b(
        'ml-tome',
        'm-' + m.n + '-details',
        null,
        function () {
          ctx.set({ details: S.details === m.n ? null : m.n, focus: 'm-' + m.n + '-details' });
        },
        { 'aria-expanded': String(S.details === m.n), 'aria-label': U.details + ': ' + whoTo }
      );
      tome.appendChild(el('span', null, whoTo));
      tome.appendChild(ctx.icon('chevron'));
      who.appendChild(tome);
      head.appendChild(who);
      var mt = el('div', 'ml-mtime');
      mt.appendChild(el('span', null, fullTime(m.ago, m.h, m.mi)));
      mt.appendChild(
        ib(
          'm-' + m.n + '-reply',
          'reply',
          U.reply,
          function () {
            startReply(0);
          },
          { 'data-size': 's' }
        )
      );
      head.appendChild(mt);
      li.appendChild(head);
      if (S.details === m.n) {
        var dl = el('dl', 'ml-details');
        function row(k, v) {
          dl.appendChild(el('dt', null, k));
          var dd = el('dd');
          if (typeof v === 'string') dd.textContent = v;
          else dd.appendChild(v);
          dl.appendChild(dd);
        }
        var fromV = el('span');
        fromV.appendChild(document.createTextNode(sender + ' '));
        fromV.appendChild(bdi('<' + CONTACTS[m.from][0] + '>'));
        row(U.fromL, fromV);
        var toV = el('span');
        m.to.forEach(function (a, i) {
          if (i) toV.appendChild(document.createTextNode(T.fmt.sep));
          toV.appendChild(bdi(a));
        });
        row(U.toL, toV);
        if (m.cc.length) {
          var ccV = el('span');
          m.cc.forEach(function (a, i) {
            if (i) ccV.appendChild(document.createTextNode(T.fmt.sep));
            ccV.appendChild(bdi(a));
          });
          row(U.ccL, ccV);
        }
        row(U.dateL, fullTime(m.ago, m.h, m.mi));
        row(U.subjectL, subjectOf(t));
        row(U.securityL, U.tls);
        li.appendChild(dl);
      }
      li.appendChild(bodyOf(t, m));
      return li;
    }

    function readPane() {
      var pane = el('section', 'ml-pane ml-read');
      if (!openT) {
        pane.setAttribute('aria-label', U.readEmpty[0]);
        var e = el('div', 'ml-empty');
        var a = el('span', 'ml-empty-art');
        a.setAttribute('aria-hidden', 'true');
        a.appendChild(glyph('mailOpen'));
        e.appendChild(a);
        e.appendChild(el('strong', null, U.readEmpty[0]));
        e.appendChild(el('p', null, fill(U.readEmpty[1], { n: n(count('inbox')) })));
        pane.appendChild(e);
        return pane;
      }
      var t = openT;
      var subject = subjectOf(t);
      pane.setAttribute('aria-label', subject);
      if (!was['read-' + t.id]) pane.setAttribute('data-enter', 'true');
      now['read-' + t.id] = true;
      var ms = msgsOf(t);
      var X = textOf(t);
      var bar = el('div', 'ml-tbar ml-rbar');
      bar.setAttribute('role', 'toolbar');
      bar.setAttribute('aria-label', subject);
      bar.appendChild(ib('r-back', 'arrow', fill(U.back, { name: viewName() }), closeThread, { 'data-flip': 'back' }));
      var one = [t.id];
      if (t.folder === 'trash' || t.folder === 'spam') {
        bar.appendChild(
          ib('r-inbox', 'inbox', t.folder === 'spam' ? U.notSpam : U.toInbox, function () {
            toInbox(one);
          })
        );
        bar.appendChild(
          ib('r-forever', 'trash', U.forever, function () {
            ctx.set({
              dialog: 'confirm',
              dlg: { what: 'forever', ids: one },
              focus: 'dlg-cancel',
              opener: 'r-forever'
            });
          })
        );
      } else {
        if (t.folder === 'snoozed')
          bar.appendChild(
            ib('r-unsnooze', 'inbox', U.unsnooze, function () {
              toInbox(one);
            })
          );
        else if (t.folder !== 'scheduled')
          bar.appendChild(
            ib('r-archive', 'archive', U.archive, function () {
              archive(one);
            })
          );
        bar.appendChild(
          ib('r-spam', 'spam', U.reportSpam, function () {
            spam(one);
          })
        );
        bar.appendChild(
          ib('r-delete', 'trash', U.remove, function () {
            trash(one);
          })
        );
        bar.appendChild(el('span', 'ml-sep'));
        bar.appendChild(
          ib('r-unread', 'mail', U.markUnread, function () {
            markRead(one, true, true);
            closeThread();
          })
        );
        if (t.folder !== 'scheduled')
          bar.appendChild(
            ib('r-snooze', 'clock', U.snooze, menuOpen('rsnz', 'r-snooze'), {
              'aria-haspopup': 'menu',
              'aria-expanded': String(S.pop === 'rsnz')
            })
          );
        bar.appendChild(
          ib('r-label', 'tag', U.labelAs, menuOpen('rlabel', 'r-label'), {
            'aria-haspopup': 'menu',
            'aria-expanded': String(S.pop === 'rlabel')
          })
        );
        bar.appendChild(
          ib('r-more', 'dots', U.more, menuOpen('rmore', 'r-more'), {
            'aria-haspopup': 'menu',
            'aria-expanded': String(S.pop === 'rmore')
          })
        );
      }
      var at = ids.indexOf(t.id);
      var pend = el('div', 'ml-tbar-end');
      if (at !== -1) {
        pend.appendChild(el('span', null, fill(U.position, { a: n(at + 1), b: n(ids.length) })));
        var nw = ib(
          'r-newer',
          'chevron',
          U.newer,
          function () {
            openThread(ids[at - 1], 'r-newer');
          },
          { 'data-flip': 'back', 'data-size': 's' }
        );
        nw.disabled = at <= 0;
        var od = ib(
          'r-older',
          'chevron',
          U.older,
          function () {
            openThread(ids[at + 1], 'r-older');
          },
          { 'data-size': 's' }
        );
        od.disabled = at >= ids.length - 1;
        pend.appendChild(nw);
        pend.appendChild(od);
      }
      bar.appendChild(pend);
      pane.appendChild(bar);

      var scroll = el('div', 'ml-rscroll');
      scroll.setAttribute('data-scroll', 'read-' + t.id);
      var rh = el('div', 'ml-rhead');
      var h = el('h2', null, subject);
      h.id = 'ml-read-title';
      rh.appendChild(h);
      t.labels.forEach(function (lid) {
        var l = labelOf(lid);
        if (!l) return;
        var lc = el('span', 'ml-lchip', labelName(lid));
        lc.setAttribute('data-tone', TONES[l.tone]);
        lc.appendChild(
          ib(
            'rh-lab-' + lid,
            'close',
            fill(U.removeLabel, { name: labelName(lid) }),
            function () {
              setLabel(one, lid, false);
              ctx.set({ focus: 'r-label' });
            },
            null,
            'ml-x'
          )
        );
        rh.appendChild(lc);
      });
      if (t.folder === 'inbox' || t.folder === 'archive' || t.folder === 'snoozed') {
        var inLc = el('span', 'ml-lchip', t.folder === 'snoozed' ? T.folders.snoozed : T.folders.inbox);
        inLc.setAttribute('data-tone', 'secondary');
        if (t.folder !== 'archive') rh.appendChild(inLc);
      }
      rh.appendChild(
        ib(
          'rh-imp',
          'imp',
          U.important,
          function () {
            impOf(t.id, true);
          },
          { 'aria-pressed': String(t.imp) },
          'ml-ibtn ml-imp',
          t.imp
        )
      );
      if (ms.length > 1)
        rh.appendChild(
          ib(
            'r-expand',
            S.allExp ? 'shrink' : 'expand',
            S.allExp ? U.collapseAll : U.expandAll,
            function () {
              ctx.set({ allExp: !S.allExp, exp: S.allExp ? [ms.length - 1] : S.exp, focus: 'r-expand' });
            },
            { 'aria-pressed': String(S.allExp), 'data-size': 's' }
          )
        );
      scroll.appendChild(rh);
      if (kindOfThread(t) === 'spam' || t.folder === 'spam') {
        var w = el('div', 'ml-warn');
        w.setAttribute('role', 'note');
        w.appendChild(glyph('alert'));
        w.appendChild(el('span', null, U.spamWarn));
        scroll.appendChild(w);
      }
      if (t.folder === 'scheduled' && t.sched) {
        var sw = el('div', 'ml-warn');
        sw.setAttribute('data-tone', 'info');
        sw.appendChild(glyph('calendar'));
        sw.appendChild(el('span', null, fill(U.schedNote, { when: whenText(t.sched) })));
        sw.appendChild(
          b('ml-textkey', 'r-cancel-send', U.cancelSend, function () {
            var o = t.own;
            edit(
              one,
              function (c) {
                c.folder = 'drafts';
                c.sched = null;
                c.draft = {
                  to: o.to,
                  cc: o.cc,
                  bcc: o.bcc,
                  subject: o.subject,
                  body: o.body,
                  att: o.att.map(function (f, i) {
                    return Object.assign({ u: 2000 + i, p: 100 }, f);
                  })
                };
                c.at = [0, NOW[0], NOW[1]];
                c.own = null;
              },
              { open: null, focus: 'f-drafts' }
            );
            toast('unscheduled');
          })
        );
        scroll.appendChild(sw);
      }
      if (t.unsub) {
        var uw = el('div', 'ml-warn');
        uw.setAttribute('data-tone', 'info');
        uw.appendChild(ctx.icon('check'));
        uw.appendChild(el('span', null, U.unsubbed));
        scroll.appendChild(uw);
      }
      var conv = el('ol', 'ml-conv');
      conv.setAttribute('aria-labelledby', 'ml-read-title');
      ms.forEach(function (m, i) {
        conv.appendChild(msgView(t, m, i === ms.length - 1));
      });
      scroll.appendChild(conv);

      var last = ms[ms.length - 1];
      var replying = S.reply && S.reply.tid === t.id;
      var canReply = t.folder !== 'scheduled' && kindOfThread(t) !== 'spam';
      if (canReply && !replying && S.settings.smart && X && X.smart.length && last.from !== 0 && last.base) {
        var sm = el('div', 'ml-smart');
        sm.setAttribute('role', 'group');
        sm.setAttribute('aria-label', U.smart);
        if (was['smart-' + t.id]) sm.classList.add('ml-still');
        X.smart.forEach(function (txt, i) {
          var s = b(null, 'smart-' + i, say(txt), function () {
            var m = replyModel(t, 0, say(txt));
            ctx.set({ reply: m, pop: null, focus: 'rp-body' });
          });
          if (was['smart-' + t.id]) s.classList.add('ml-still');
          sm.appendChild(s);
        });
        now['smart-' + t.id] = true;
        scroll.appendChild(sm);
      }
      if (canReply && !replying) {
        var ra = el('div', 'ml-ract');
        ra.appendChild(
          alt(
            U.reply,
            'r-reply',
            function () {
              startReply(0);
            },
            'reply'
          )
        );
        var many = msgsOf(t).some(function (m) {
          return m.to.length + m.cc.length > 1;
        });
        if (many)
          ra.appendChild(
            alt(
              U.replyAll,
              'r-replyall',
              function () {
                startReply(1);
              },
              'replyAll'
            )
          );
        ra.appendChild(
          alt(
            U.forward,
            'r-forward',
            function () {
              startReply(2);
            },
            'forward'
          )
        );
        scroll.appendChild(ra);
      }
      if (canReply && replying) scroll.appendChild(composer('rp'));
      pane.appendChild(scroll);
      return pane;
    }

    /* ---------- the composer: the window («cp») and the inline reply («rp») ---------- */

    function composer(pre) {
      var m = pre === 'cp' ? S.compose : S.reply;
      var isReply = pre === 'rp';
      var box = el(isReply ? 'div' : 'section', isReply ? 'ml-reply' : 'ml-compose');
      var title = el('span', null, isReply ? '' : (m.subject || '').trim() || U.newMessage);
      var fileInput = el('input', 'ml-file-input');
      fileInput.type = 'file';
      fileInput.multiple = true;
      fileInput.tabIndex = -1;
      fileInput.setAttribute('aria-hidden', 'true');
      fileInput.setAttribute('data-k', pre + '-file');
      fileInput.addEventListener('change', function () {
        var list = Array.prototype.map.call(fileInput.files || [], function (f) {
          var k = kindOf(f.name);
          return { n: f.name, k: k, kb: Math.max(1, Math.round(f.size / 1024)), art: k === 'img' ? 'land' : 4 };
        });
        if (list.length) addFiles(list);
      });
      function addFiles(list) {
        ctx.set(function (s) {
          var x = pre === 'cp' ? s.compose : s.reply;
          if (!x) return;
          list.forEach(function (f) {
            s.upN += 1;
            x.att.push(Object.assign({ u: s.upN, p: 0 }, f));
            tick(s.upN);
          });
          x.err = null;
          s.pop = null;
          s.focus = pre + '-attach';
        });
      }
      function tick(u) {
        ctx.later(260, function (s) {
          var x = pre === 'cp' ? s.compose : s.reply;
          if (!x) return;
          var a = x.att.filter(function (z) {
            return z.u === u;
          })[0];
          if (!a) return;
          a.p = Math.min(100, a.p + 22 + (u % 3) * 6);
          if (a.p < 100) tick(u);
        });
      }

      if (!isReply) {
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', String(!!m.full));
        box.setAttribute('aria-labelledby', 'ml-cp-title');
        box.setAttribute('data-scroll', 'cp');
        if (m.min) box.setAttribute('data-min', 'true');
        var head = el('div', 'ml-chead');
        var tkey = b(
          null,
          'cp-head',
          null,
          function () {
            cset(
              'cp',
              function (x) {
                x.min = !x.min;
                if (x.min) x.full = false;
              },
              { focus: 'cp-head', pop: null }
            );
          },
          { 'aria-expanded': String(!m.min) }
        );
        tkey.id = 'ml-cp-title';
        tkey.appendChild(title);
        head.appendChild(tkey);
        head.appendChild(
          ib(
            'cp-min',
            m.min ? 'expand' : 'minus',
            m.min ? U.restore : U.minimize,
            function () {
              cset(
                'cp',
                function (x) {
                  x.min = !x.min;
                  if (x.min) x.full = false;
                },
                { focus: 'cp-min', pop: null }
              );
            },
            { 'data-size': 's' }
          )
        );
        if (!m.min)
          head.appendChild(
            ib(
              'cp-full',
              m.full ? 'shrink' : 'expand',
              m.full ? U.exitFull : U.full,
              function () {
                cset(
                  'cp',
                  function (x) {
                    x.full = !x.full;
                  },
                  { focus: 'cp-full', pop: null }
                );
              },
              { 'data-size': 's', 'aria-pressed': String(!!m.full) }
            )
          );
        head.appendChild(ib('cp-close', 'close', U.close, closeCompose, { 'data-size': 's' }));
        box.appendChild(head);
        if (m.min) return box;
      } else {
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', U.replyModes[m.mode]);
        var rtop = el('div', 'ml-rtop');
        rtop.appendChild(icon(['reply', 'replyAll', 'forward'][m.mode]));
        var sel = select(
          'rp-mode',
          U.replyModes,
          m.mode,
          function (v) {
            var t = th(m.tid);
            if (!t) return;
            var nm = replyModel(t, v, '');
            nm.body = m.body;
            if (v !== 2 && m.mode !== 2) nm.att = m.att;
            ctx.set({ reply: nm, focus: 'rp-mode' });
          },
          U.replyMode
        );
        sel.className = '';
        rtop.appendChild(sel);
        box.appendChild(rtop);
      }

      var fields = el('div', 'ml-cfields');
      function addrRow(f) {
        var row = el('div', 'ml-frow');
        var id = 'ml-' + pre + '-' + f;
        var lab = el('label', null, U[f]);
        lab.setAttribute('for', id);
        row.appendChild(lab);
        m[f].forEach(function (a, i) {
          var bad = !EMAIL.test(a);
          var known = contactIndex(a) >= 0;
          var chip = el('span', 'ml-achip');
          chip.title = a;
          if (bad) chip.setAttribute('data-bad', 'true');
          if (bad) chip.appendChild(glyph('alert'));
          var label = el('span');
          if (known) label.textContent = addrName(a);
          else label.appendChild(bdi(a));
          if (bad) label.appendChild(el('span', 'ml-sr', ' (' + U.badAddress + ')'));
          chip.appendChild(label);
          chip.appendChild(
            ib(
              pre + '-' + f + '-x-' + i,
              'close',
              fill(U.removeAddress, { name: addrName(a) }),
              function () {
                cset(
                  pre,
                  function (x) {
                    x[f] = x[f].filter(function (z, j) {
                      return j !== i;
                    });
                    x.err = null;
                  },
                  { focus: pre + '-' + f }
                );
              },
              null,
              'ml-x'
            )
          );
          row.appendChild(chip);
        });
        var q = norm(m.inp[f].trim());
        var used = m.to.concat(m.cc, m.bcc);
        var sugs = [];
        if (q && m.sug && m.sug.f === f)
          CONTACTS.forEach(function (c, i) {
            if (i === 0 || i === 13 || used.indexOf(c[0]) !== -1 || sugs.length >= 5) return;
            if (norm(T.people[i][0]).indexOf(q) !== -1 || c[0].indexOf(q) !== -1) sugs.push(i);
          });
        var cur = sugs.length ? Math.min(m.sug.i, sugs.length - 1) : 0;
        var inp = el('input');
        inp.type = 'text';
        inp.id = id;
        inp.value = m.inp[f];
        inp.setAttribute('data-k', pre + '-' + f);
        inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('spellcheck', 'false');
        inp.setAttribute('role', 'combobox');
        inp.setAttribute('aria-autocomplete', 'list');
        inp.setAttribute('aria-expanded', String(sugs.length > 0));
        inp.setAttribute('aria-controls', id + '-list');
        if (m.err && (m.err.k === 'needTo' || m.err.k === 'fixAddress') && f === 'to') {
          inp.setAttribute('aria-invalid', 'true');
          inp.setAttribute('aria-describedby', 'ml-' + pre + '-err');
        }
        function commit(text) {
          var parts = String(text)
            .split(/[,;،]+/)
            .map(function (p) {
              return p.trim();
            })
            .filter(Boolean);
          cset(
            pre,
            function (x) {
              parts.forEach(function (p) {
                var a = resolveAddr(p);
                if (x[f].indexOf(a) === -1) x[f].push(a);
              });
              x.inp[f] = '';
              x.sug = null;
              x.err = null;
            },
            { focus: pre + '-' + f }
          );
        }
        function pickSug(ci) {
          cset(
            pre,
            function (x) {
              var a = CONTACTS[ci][0];
              if (x[f].indexOf(a) === -1) x[f].push(a);
              x.inp[f] = '';
              x.sug = null;
              x.err = null;
            },
            { focus: pre + '-' + f }
          );
        }
        inp.addEventListener('input', function () {
          var v = inp.value;
          if (/[,;،]\s*$/.test(v)) {
            commit(v);
            return;
          }
          cset(pre, function (x) {
            x.inp[f] = v;
            x.sug = { f: f, i: 0 };
            x.err = null;
          });
        });
        inp.addEventListener('keydown', function (e) {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && sugs.length) {
            e.preventDefault();
            var next = (cur + (e.key === 'ArrowDown' ? 1 : -1) + sugs.length) % sugs.length;
            cset(pre, function (x) {
              x.sug = { f: f, i: next };
            });
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (sugs.length) pickSug(sugs[cur]);
            else if (inp.value.trim()) commit(inp.value);
          } else if (e.key === 'Tab' && sugs.length && !e.shiftKey) {
            e.preventDefault();
            pickSug(sugs[cur]);
          } else if (e.key === 'Escape' && sugs.length) {
            e.preventDefault();
            e.stopPropagation();
            cset(pre, function (x) {
              x.sug = null;
            });
          } else if (e.key === 'Backspace' && !inp.value && m[f].length) {
            e.preventDefault();
            cset(pre, function (x) {
              x[f] = x[f].slice(0, -1);
              x.err = null;
            });
          }
        });
        inp.addEventListener('blur', function () {
          setTimeout(function () {
            if (!inp.isConnected || inp.getRootNode().activeElement === inp) return;
            if (inp.value.trim()) commit(inp.value);
          }, 0);
        });
        row.appendChild(inp);
        if (f === 'to' && !(m.showCc && m.showBcc)) {
          var cb = el('span', 'ml-ccbcc');
          if (!m.showCc)
            cb.appendChild(
              b(null, pre + '-showcc', U.cc, function () {
                cset(
                  pre,
                  function (x) {
                    x.showCc = true;
                  },
                  { focus: pre + '-cc' }
                );
              })
            );
          if (!m.showBcc)
            cb.appendChild(
              b(null, pre + '-showbcc', U.bcc, function () {
                cset(
                  pre,
                  function (x) {
                    x.showBcc = true;
                  },
                  { focus: pre + '-bcc' }
                );
              })
            );
          row.appendChild(cb);
        }
        if (sugs.length) {
          var ul = el('ul', 'ml-sug');
          ul.id = id + '-list';
          ul.setAttribute('role', 'listbox');
          ul.setAttribute('aria-label', U.suggestions);
          sugs.forEach(function (ci, j) {
            var li = el('li');
            li.id = id + '-o' + j;
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', String(j === cur));
            li.appendChild(avatar(ci, 's'));
            var tx = el('span');
            tx.appendChild(marked(T.people[ci][0], [q]));
            tx.appendChild(bdi(CONTACTS[ci][0]));
            li.appendChild(tx);
            li.addEventListener('mousedown', function (e) {
              e.preventDefault();
            });
            li.addEventListener('click', function () {
              pickSug(ci);
            });
            ul.appendChild(li);
          });
          row.appendChild(ul);
          inp.setAttribute('aria-activedescendant', id + '-o' + cur);
        }
        return row;
      }
      fields.appendChild(addrRow('to'));
      if (m.showCc) fields.appendChild(addrRow('cc'));
      if (m.showBcc) fields.appendChild(addrRow('bcc'));
      if (!isReply) {
        var srow = el('div', 'ml-frow');
        srow.setAttribute('data-subject', '');
        var subj = el('input');
        subj.type = 'text';
        subj.value = m.subject;
        subj.placeholder = U.subject;
        subj.setAttribute('aria-label', U.subject);
        subj.setAttribute('data-k', 'cp-subject');
        subj.addEventListener('input', function () {
          ckeep('cp', function (x) {
            x.subject = subj.value;
          });
          title.textContent = subj.value.trim() || U.newMessage;
        });
        subj.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            var ed2 = box.querySelector('.ml-ed');
            if (ed2) ed2.focus();
          }
        });
        srow.appendChild(subj);
        fields.appendChild(srow);
      }
      box.appendChild(fields);

      var cbody = el('div', 'ml-cbody');
      if (!isReply) cbody.setAttribute('data-scroll', 'cp-body');
      var ed = el('div', 'ml-ed');
      ed.contentEditable = 'true';
      ed.setAttribute('role', 'textbox');
      ed.setAttribute('aria-multiline', 'true');
      ed.setAttribute('aria-label', U.body);
      ed.setAttribute('data-k', pre + '-body');
      ed.setAttribute('data-ph', U.bodyPh);
      build(m.body, ed);
      var fmt = el('div', 'ml-cfmt');
      function refreshFmt() {
        Array.prototype.forEach.call(fmt.querySelectorAll('[data-cmd]'), function (k) {
          var on;
          try {
            on = document.queryCommandState(k.getAttribute('data-cmd'));
          } catch (e) {
            on = false;
          }
          k.setAttribute('aria-pressed', String(!!on));
        });
      }
      function save() {
        var model = serialize(ed);
        var c = caretOf(ed);
        ckeep(pre, function (x) {
          x.body = model;
          if (c) x.caret = c;
        });
      }
      ed.addEventListener('input', function () {
        tidyLinks(ed);
        save();
      });
      ['keyup', 'mouseup', 'focus'].forEach(function (ev) {
        ed.addEventListener(ev, function () {
          var c = caretOf(ed);
          if (c)
            ckeep(pre, function (x) {
              x.caret = c;
            });
          refreshFmt();
        });
      });
      ed.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          save();
          sendFrom(pre);
        }
      });
      ed.addEventListener('paste', function (e) {
        var text = e.clipboardData ? e.clipboardData.getData('text/plain') : null;
        if (text == null) return;
        e.preventDefault();
        document.execCommand('insertText', false, text);
      });
      ed.addEventListener('drop', function (e) {
        e.preventDefault();
      });
      after.push(function (rn) {
        if (rn.activeElement === ed && m.caret) selectIn(ed, m.caret[0], m.caret[1]);
      });
      cbody.appendChild(ed);
      if (isReply && m.mode === 2 && m.fwd != null) {
        var tt = th(m.tid);
        if (tt) cbody.appendChild(quoteOf(tt, m.fwd));
      }
      if (S.settings.sigOn && sigText()) cbody.appendChild(el('p', 'ml-sig', '— ' + sigText()));
      if (m.att.length) {
        var files = el('div', 'ml-files');
        m.att.forEach(function (a) {
          var row = el('div', 'ml-upl');
          row.setAttribute('data-kind', a.k);
          row.appendChild(glyph(kindGlyph(a.k)));
          var tx = el('span');
          tx.appendChild(bdi(a.n));
          if (a.p < 100) {
            var st = el('small', null, fill(U.uploading, { n: ctx.num(a.p / 100, { style: 'percent' }) }));
            st.setAttribute('aria-live', 'polite');
            tx.appendChild(st);
            tx.appendChild(meter(a.p / 100));
          } else tx.appendChild(el('small', null, size(a.kb)));
          row.appendChild(tx);
          row.appendChild(
            ib(
              pre + '-file-x-' + a.u,
              'close',
              fill(U.removeFile, { name: a.n }),
              function () {
                cset(
                  pre,
                  function (x) {
                    x.att = x.att.filter(function (z) {
                      return z.u !== a.u;
                    });
                    x.err = null;
                  },
                  { focus: pre + '-attach' }
                );
              },
              { 'data-size': 's' }
            )
          );
          files.appendChild(row);
        });
        cbody.appendChild(files);
      }
      box.appendChild(cbody);
      if (m.err) {
        var err = el('p', 'ml-err', fill(U[m.err.k], { a: m.err.a || '' }));
        err.id = 'ml-' + pre + '-err';
        err.setAttribute('role', 'alert');
        box.appendChild(err);
      }

      fmt.setAttribute('role', 'toolbar');
      fmt.setAttribute('aria-label', U.formatting);
      [
        ['bold', 'B', U.bold],
        ['italic', 'I', U.italic],
        ['underline', 'U', U.underline],
        ['insertUnorderedList', 'list', U.bullets],
        ['insertOrderedList', 'olist', U.numbers],
        ['link', 'link', U.link],
        ['removeFormat', 'clear', U.clearFormat]
      ].forEach(function (f, i) {
        var key = b('ml-fmt', pre + '-fmt-' + i, null, null, { 'aria-label': f[2], title: f[2] });
        if (i < 3) {
          var letter = el(['b', 'i', 'u'][i], null, f[1]);
          letter.setAttribute('aria-hidden', 'true');
          key.appendChild(letter);
        } else key.appendChild(glyph(f[1]));
        if (i < 5) {
          key.setAttribute('data-cmd', f[0]);
          key.setAttribute('aria-pressed', 'false');
        }
        if (i === 5) {
          key.setAttribute('aria-haspopup', 'dialog');
          key.setAttribute('aria-expanded', String(S.pop === pre + '-link'));
        }
        key.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });
        key.addEventListener('click', function () {
          if (f[0] === 'link') {
            openLink();
            return;
          }
          var c = caretOf(ed);
          ed.focus();
          if (!c && m.caret) selectIn(ed, m.caret[0], m.caret[1]);
          try {
            document.execCommand(f[0], false, null);
          } catch (e) {
            /* an editor without this command */
          }
          tidyLinks(ed);
          save();
          refreshFmt();
        });
        fmt.appendChild(key);
      });
      function openLink() {
        var c = caretOf(ed) || m.caret || [-1, -1];
        var sel = selectionOf(ed);
        var text = sel && sel.rangeCount && caretOf(ed) ? sel.toString() : '';
        cset(
          pre,
          function (x) {
            x.caret = c;
            x.link = { text: text, url: '', err: false };
          },
          { pop: pre + '-link', popKey: pre + '-fmt-5', focus: text ? pre + '-link-url' : pre + '-link-text' }
        );
      }
      box.appendChild(fmt);

      var foot = el('div', 'ml-cfoot');
      foot.appendChild(
        primary(U.send, pre + '-send', function () {
          sendFrom(pre);
        })
      );
      if (!isReply)
        foot.appendChild(
          ib('cp-sched', 'clock', U.sendOptions, menuOpen('cp-sched', 'cp-sched'), {
            'aria-haspopup': 'menu',
            'aria-expanded': String(S.pop === 'cp-sched')
          })
        );
      foot.appendChild(
        ib(pre + '-attach', 'clip', U.attach, menuOpen(pre + '-att', pre + '-attach'), {
          'aria-haspopup': 'menu',
          'aria-expanded': String(S.pop === pre + '-att')
        })
      );
      foot.appendChild(fileInput);
      foot.appendChild(
        ib(
          pre + '-discard',
          'trash',
          U.discard,
          function () {
            if (isReply) ctx.set({ reply: null, focus: 'r-reply' });
            else discardCompose();
          },
          { 'data-end': '' }
        )
      );
      box.appendChild(foot);

      // Its menus: the files to attach, the link, and (in the window) the times to send.
      floatMenu(pre + '-att', pre + '-attach', U.attach, function (menu) {
        menu.appendChild(el('div', 'ml-menu-head', U.recent));
        PICKS.forEach(function (p, i) {
          var item = mi(
            pre + '-att-' + i,
            p[0],
            function () {
              addFiles([{ n: p[0], k: p[1], kb: p[2], art: p[3] }]);
            },
            { icon: kindGlyph(p[1]), small: size(p[2]) }
          );
          item.setAttribute('data-kind', p[1]);
          menu.appendChild(item);
        });
        menu.appendChild(el('hr'));
        menu.appendChild(
          mi(
            pre + '-att-pc',
            U.fromComputer,
            function () {
              fileInput.click();
            },
            { icon: 'download' }
          )
        );
      });
      if (!isReply)
        floatMenu(
          'cp-sched',
          'cp-sched',
          U.schedTitle,
          function (menu) {
            menu.appendChild(el('div', 'ml-menu-head', U.schedTitle));
            SCHED.forEach(function (w, i) {
              menu.appendChild(
                mi(
                  'cp-sched-' + i,
                  U.schedOptions[i],
                  function () {
                    sendFrom('cp', w);
                  },
                  { icon: 'calendar', small: whenText(w) }
                )
              );
            });
            menu.appendChild(el('hr'));
            menu.appendChild(
              mi(
                'cp-sched-pick',
                U.pickTime,
                function () {
                  ctx.set({
                    dialog: 'when',
                    dlg: { purpose: 'sched', day: 1, time: 0, err: false },
                    pop: null,
                    focus: 'wh-day',
                    opener: 'cp-sched'
                  });
                },
                { icon: 'clock' }
              )
            );
          },
          { align: 'start' }
        );
      if (S.pop === pre + '-link' && m.link) {
        floatMenu(
          pre + '-link',
          pre + '-fmt-5',
          U.link,
          function (menu) {
            var lt = input(pre + '-link-text', m.link.text, function (v) {
              ckeep(pre, function (x) {
                x.link.text = v;
              });
            });
            menu.appendChild(field(U.linkText, lt));
            var lu = input(
              pre + '-link-url',
              m.link.url,
              function (v) {
                ckeep(pre, function (x) {
                  x.link.url = v;
                });
              },
              { dir: 'ltr', placeholder: 'https://', inputmode: 'url' }
            );
            menu.appendChild(field(U.linkUrl, lu, m.link.err ? U.badUrl : null));
            function insert() {
              var url = (S[pre === 'cp' ? 'compose' : 'reply'].link.url || '').trim();
              if (!/^https?:\/\/[^\s.]+\.\S+$/.test(url)) {
                cset(
                  pre,
                  function (x) {
                    x.link.err = true;
                  },
                  { focus: pre + '-link-url' }
                );
                return;
              }
              var text = (S[pre === 'cp' ? 'compose' : 'reply'].link.text || '').trim() || url;
              ed.focus();
              var c = m.caret || [-1, -1];
              selectIn(ed, c[0], c[1]);
              var sel = selectionOf(ed);
              if (!sel.toString() || sel.toString() !== text) {
                document.execCommand('insertText', false, text);
                var endAt = caretOf(ed);
                if (endAt) selectIn(ed, endAt[1] - text.length, endAt[1]);
              }
              document.execCommand('createLink', false, url);
              tidyLinks(ed);
              var model = serialize(ed);
              var cc = caretOf(ed);
              cset(
                pre,
                function (x) {
                  x.body = model;
                  x.caret = cc ? [cc[1], cc[1]] : [-1, -1];
                  x.link = null;
                },
                { pop: null, focus: pre + '-body' }
              );
            }
            [lt, lu].forEach(function (x) {
              x.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  insert();
                }
              });
            });
            var acts = el('div', 'ml-modal-actions');
            acts.appendChild(
              alt(U.cancel, pre + '-link-cancel', function () {
                cset(
                  pre,
                  function (x) {
                    x.link = null;
                  },
                  { pop: null, focus: pre + '-body' }
                );
              })
            );
            acts.appendChild(primary(U.insert, pre + '-link-ok', insert));
            menu.appendChild(acts);
          },
          { form: true }
        );
      }
      if (!isReply && m.full) trap(box);
      return box;
    }

    /* ---------- menus that float over the page ---------- */

    function floatMenu(id, anchor, label, fillMenu, opts) {
      if (S.pop !== id) return;
      var o = opts || {};
      var wrap = el('div', 'ml-float');
      var menu = el('div', 'ml-menu');
      menu.setAttribute('role', o.form ? 'dialog' : 'menu');
      menu.setAttribute('aria-label', label);
      menu.setAttribute('data-pop-box', id);
      if (o.form) menu.setAttribute('data-form', '');
      fillMenu(menu);
      still(menu, 'menu-' + id);
      if (!o.form) {
        menu.addEventListener('keydown', function (e) {
          var items = Array.prototype.slice.call(menu.querySelectorAll('[role^="menuitem"]'));
          if (!items.length) return;
          var i = items.indexOf(e.target);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            items[i === -1 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
          } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            items[e.key === 'Home' ? 0 : items.length - 1].focus();
          } else if (e.key === 'Tab') {
            e.preventDefault();
            ctx.set({ pop: null, focus: S.popKey });
          }
        });
        if (!was['menu-' + id])
          after.push(function () {
            var first = menu.querySelector('[role^="menuitem"]');
            if (first && !S.focus) first.focus({ preventScroll: true });
          });
      }
      wrap.appendChild(menu);
      floats.push({ wrap: wrap, node: menu, anchor: anchor, align: o.align || 'end' });
    }
    function mi(k, text, run, o) {
      o = o || {};
      var x = b('ml-mi', k, null, run, { role: o.role || 'menuitem' });
      if (o.checked != null) x.setAttribute('aria-checked', String(o.checked));
      if (o.tone) x.setAttribute('data-tone', o.tone);
      if (o.role === 'menuitemcheckbox' || o.role === 'menuitemradio') {
        var tk = el('span', 'ml-tick');
        if (o.checked === true) tk.appendChild(ctx.icon('check'));
        x.appendChild(tk);
      } else if (o.icon) x.appendChild(icon(o.icon));
      x.appendChild(el('span', null, text));
      if (o.small) x.appendChild(el('small', null, o.small));
      return x;
    }
    function snoozeMenu(id, anchor, list) {
      floatMenu(id, anchor, U.snoozeUntil, function (menu) {
        menu.appendChild(el('div', 'ml-menu-head', U.snoozeUntil));
        SNOOZE.forEach(function (w, i) {
          menu.appendChild(
            mi(
              'snz-' + i,
              U.snoozeOptions[i],
              function () {
                snooze(list, w);
              },
              { small: whenText(w) }
            )
          );
        });
        menu.appendChild(el('hr'));
        menu.appendChild(
          mi(
            'snz-pick',
            U.pickTime,
            function () {
              ctx.set({
                dialog: 'when',
                dlg: { purpose: 'snooze', ids: list, day: 1, time: 0, err: false },
                pop: null,
                focus: 'wh-day',
                opener: anchor
              });
            },
            { icon: 'calendar' }
          )
        );
      });
    }
    function labelMenu(id, anchor, list) {
      floatMenu(id, anchor, U.labelAs, function (menu) {
        menu.appendChild(el('div', 'ml-menu-head', U.labelAs));
        S.labels.forEach(function (l) {
          var on = list.filter(function (x) {
            var t = th(x);
            return t && t.labels.indexOf(l.id) !== -1;
          }).length;
          var state = on === 0 ? false : on === list.length ? true : 'mixed';
          var item = mi(
            'lm-' + l.id,
            labelName(l.id),
            function () {
              setLabel(list, l.id, state !== true);
              ctx.set({ focus: 'lm-' + l.id });
            },
            { role: 'menuitemcheckbox', checked: state }
          );
          var sw = el('span', 'ml-swatch');
          sw.setAttribute('data-tone', TONES[l.tone]);
          item.appendChild(sw);
          menu.appendChild(item);
        });
        menu.appendChild(el('hr'));
        menu.appendChild(
          mi(
            'lm-new',
            U.createNew,
            function () {
              openLabelDialog(list, anchor);
            },
            { icon: 'plus' }
          )
        );
      });
    }

    if (S.pop === 'sel')
      floatMenu(
        'sel',
        'sel-menu',
        U.selectMenu,
        function (menu) {
          U.selectOptions.forEach(function (o, i) {
            menu.appendChild(
              mi('sel-' + i, o, function () {
                var pickedNow = list
                  .filter(function (t) {
                    return [true, false, !t.unread, t.unread, t.star, !t.star][i];
                  })
                  .map(function (t) {
                    return t.id;
                  });
                ctx.set({ picked: pickedNow, pop: null, focus: 'sel-all' });
              })
            );
          });
        },
        { align: 'start' }
      );
    if (S.pop === 'view')
      floatMenu(
        'view',
        'view',
        U.viewOptions,
        function (menu) {
          menu.appendChild(el('div', 'ml-menu-head', U.sort));
          U.sorts.forEach(function (o, i) {
            menu.appendChild(
              mi(
                'sort-' + i,
                o,
                function () {
                  ctx.set({ sort: i, focus: 'sort-' + i });
                },
                { role: 'menuitemradio', checked: S.sort === i }
              )
            );
          });
          menu.appendChild(el('hr'));
          menu.appendChild(el('div', 'ml-menu-head', U.density));
          U.densities.forEach(function (o, i) {
            menu.appendChild(
              mi(
                'dens-' + i,
                o,
                function () {
                  ctx.set({ dense: i === 1, focus: 'dens-' + i });
                },
                { role: 'menuitemradio', checked: denseNow === (i === 1) }
              )
            );
          });
        },
        { align: 'start' }
      );
    if (S.pop === 'acct')
      floatMenu('acct', 'acct', U.account, function (menu) {
        var who = el('div', 'ml-acct');
        who.appendChild(avatar(0));
        var tx = el('span');
        tx.appendChild(el('strong', null, T.people[0][0]));
        tx.appendChild(bdi(CONTACTS[0][0]));
        who.appendChild(tx);
        menu.appendChild(who);
        menu.appendChild(el('hr'));
        menu.appendChild(
          mi(
            'acct-manage',
            U.manage,
            function () {
              ctx.set({ pop: null, focus: 'acct' });
              toast('manage');
            },
            { icon: 'user' }
          )
        );
        menu.appendChild(
          mi(
            'acct-add',
            U.addAccount,
            function () {
              ctx.set({ pop: null, focus: 'acct' });
              toast('addAccount');
            },
            { icon: 'plus' }
          )
        );
        if (SP.shortcuts === 'on')
          menu.appendChild(
            mi(
              'acct-keys',
              U.help,
              function () {
                ctx.set({ pop: null, dialog: 'keys', dlg: {}, focus: 'dlg-close', opener: 'acct' });
              },
              { icon: 'help' }
            )
          );
        // Working offline (when the shell shows it): what is sent waits, and goes once back online.
        if (SP.offline === 'banner')
          menu.appendChild(
            mi(
              'acct-offline',
              shell.isOffline() ? U.online : U.offline,
              function () {
                ctx.set({ pop: null, focus: 'acct' });
                shell.setOffline(!shell.isOffline());
              },
              { icon: 'clock' }
            )
          );
        menu.appendChild(
          mi(
            'acct-settings',
            U.settings,
            function () {
              openSettings('acct');
            },
            { icon: 'settings' }
          )
        );
        menu.appendChild(el('hr'));
        menu.appendChild(
          mi(
            'acct-out',
            U.signOut,
            function () {
              ctx.set({ pop: null, focus: 'acct' });
              toast('signedOut');
            },
            { icon: 'arrow', tone: 'danger' }
          )
        );
      });
    if (S.pop === 'from')
      floatMenu(
        'from',
        'chip-from',
        U.from,
        function (menu) {
          menu.appendChild(
            mi(
              'from-any',
              U.anyone,
              function () {
                ctx.set(function (s) {
                  s.chips = Object.assign({}, s.chips, { from: null });
                  s.pop = null;
                  s.focus = 'chip-from';
                });
              },
              { role: 'menuitemradio', checked: S.chips.from == null }
            )
          );
          var senders = [];
          S.threads.forEach(function (t) {
            if (inBin(t) || t.draft) return;
            msgsOf(t).forEach(function (m) {
              if (m.from !== 0 && senders.indexOf(m.from) === -1) senders.push(m.from);
            });
          });
          senders.forEach(function (c) {
            menu.appendChild(
              mi(
                'from-' + c,
                T.people[c][0],
                function () {
                  ctx.set(function (s) {
                    s.chips = Object.assign({}, s.chips, { from: c });
                    s.searching = true;
                    s.pop = null;
                    s.picked = [];
                    s.focus = 'chip-from';
                  });
                },
                { role: 'menuitemradio', checked: S.chips.from === c }
              )
            );
          });
        },
        { align: 'start' }
      );
    if (S.pop === 'blabel') labelMenu('blabel', 'bulk-label', S.picked.slice());
    if (S.pop === 'bsnz') snoozeMenu('bsnz', 'bulk-snooze', S.picked.slice());
    if (S.pop && S.pop.indexOf('snz:') === 0) {
      var sid = Number(S.pop.slice(4));
      snoozeMenu(S.pop, 'ra-snz-' + sid, [sid]);
    }

    /* ---------- the panes ---------- */

    main.appendChild(readPane());
    if (openT) {
      if (S.pop === 'rsnz') snoozeMenu('rsnz', 'r-snooze', [openT.id]);
      if (S.pop === 'rlabel') labelMenu('rlabel', 'r-label', [openT.id]);
      if (S.pop === 'rmore')
        floatMenu('rmore', 'r-more', U.more, function (menu) {
          menu.appendChild(
            mi(
              'rm-imp',
              openT.imp ? U.notImportant : U.markImportant,
              function () {
                impOf(openT.id, true);
                ctx.set({ pop: null, focus: 'r-more' });
              },
              { icon: 'imp' }
            )
          );
          menu.appendChild(
            mi(
              'rm-read',
              U.markUnread,
              function () {
                markRead([openT.id], true, true);
                closeThread();
              },
              { icon: 'mail' }
            )
          );
          menu.appendChild(
            mi(
              'rm-print',
              U.print,
              function () {
                ctx.set({ pop: null, focus: 'r-more' });
                toast('printed');
              },
              { icon: 'file' }
            )
          );
          menu.appendChild(el('hr'));
          menu.appendChild(
            mi(
              'rm-block',
              U.block,
              function () {
                ctx.set({ pop: null, focus: 'r-more' });
                toast('blocked');
              },
              { icon: 'spam', tone: 'danger' }
            )
          );
        });
    }
    bodyBox.appendChild(main);
    root.appendChild(bodyBox);

    /* ---------- overlays ---------- */

    function veil(close, cls) {
      var v = el('div', 'ml-veil' + (cls ? ' ' + cls : ''));
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function modal(titleText, key, opts) {
      var o = opts || {};
      var wrap = veil(closeDialog, 'ml-modal-wrap');
      still(wrap, 'veil-' + key);
      var m = el('div', 'ml-modal');
      still(m, 'dlg-' + key);
      m.setAttribute('role', o.alert ? 'alertdialog' : 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'ml-dlg-title');
      m.setAttribute('data-scroll', 'dlg-' + key);
      if (o.wide) m.setAttribute('data-wide', 'true');
      var head = el('div', 'ml-modal-head');
      var h = el('h3', null, titleText);
      h.id = 'ml-dlg-title';
      head.appendChild(h);
      if (!o.alert) head.appendChild(ib('dlg-close', 'close', U.close, closeDialog));
      m.appendChild(head);
      wrap.appendChild(m);
      trap(m);
      return { wrap: wrap, box: m };
    }
    function actions(box, list) {
      var a = el('div', 'ml-modal-actions');
      list.forEach(function (x) {
        a.appendChild(x);
      });
      box.appendChild(a);
    }

    if (S.drawer) {
      var dv = veil(function () {
        ctx.set({ drawer: false, focus: 'fold' });
      });
      still(dv, 'drawer-veil');
      var drawer = el('nav', 'ml-drawer');
      still(drawer, 'drawer');
      drawer.setAttribute('aria-label', U.folders);
      var dh = el('div', 'ml-brand');
      var dm = el('span', 'ml-mark');
      dm.appendChild(glyph('mail'));
      dh.appendChild(dm);
      dh.appendChild(el('strong', null, T.app));
      dh.appendChild(
        ib(
          'drawer-close',
          'close',
          U.close,
          function () {
            ctx.set({ drawer: false, focus: 'fold' });
          },
          { 'data-size': 's' }
        )
      );
      dh.style.inlineSize = 'auto';
      dh.lastChild.style.marginInlineStart = 'auto';
      drawer.appendChild(dh);
      sideContent(true).forEach(function (p) {
        drawer.appendChild(p);
      });
      var dset = b('ml-item', 'd-settings', null, function () {
        openSettings('fold');
      });
      dset.appendChild(ctx.icon('settings'));
      dset.appendChild(el('span', null, U.settings));
      drawer.children[2].appendChild(dset);
      dv.appendChild(drawer);
      trap(drawer);
      ctx.layer.appendChild(dv);
    }

    if (S.compose) {
      var cw = el('div', 'ml-cwrap');
      if (S.compose.full && !S.compose.min) cw.setAttribute('data-full', 'true');
      var cbox = composer('cp');
      still(cbox, 'compose' + (S.compose.full ? '-full' : S.compose.min ? '-min' : ''));
      if (S.compose.full) still(cw, 'compose-veil');
      cw.appendChild(cbox);
      ctx.layer.appendChild(cw);
    }

    var D = S.dlg || {};
    if (S.dialog === 'keys') {
      var km = modal(U.help, 'keys', { wide: true });
      var kl = el('ul', 'ml-keys');
      // With the shell's palette, its key comes first.
      (SP.palette === 'on' ? [[shell.mod + ' K', shell.text.shortcutPalette]] : [])
        .concat(T.shortcuts)
        .forEach(function (k) {
          var li = el('li');
          li.appendChild(el('span', null, k[1]));
          var kbd = el('kbd', 'ml-kbd', k[0]);
          kbd.setAttribute('dir', 'ltr');
          li.appendChild(kbd);
          kl.appendChild(li);
        });
      km.box.appendChild(kl);
      km.box.appendChild(el('p', 'ml-modal-text', keysOn ? U.shortcutsOn : U.shortcutsOff));
      ctx.layer.appendChild(km.wrap);
    }

    if (S.dialog === 'label') {
      var lm = modal(U.newLabel, 'label');
      var nameIn = input('lb-name', D.name, null, { maxlength: '40' });
      var counter = el(
        'small',
        null,
        fill(U.labelHint, { n: n(LABEL_MAX) }) + ' · ' + n(D.name.length) + '/' + n(LABEL_MAX)
      );
      nameIn.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.dlg.name = nameIn.value;
        });
        counter.textContent =
          fill(U.labelHint, { n: n(LABEL_MAX) }) + ' · ' + n(nameIn.value.length) + '/' + n(LABEL_MAX);
      });
      var errText =
        D.err === 'required'
          ? U.labelRequired
          : D.err === 'taken'
            ? U.labelTaken
            : D.err === 'long'
              ? fill(U.labelLong, { n: n(LABEL_MAX) })
              : null;
      var nf = field(U.labelName, nameIn, errText);
      nf.insertBefore(counter, nf.children[2] || null);
      lm.box.appendChild(nf);
      var cf = el('div', 'ml-field');
      cf.appendChild(el('span', 'ml-label', U.labelColor));
      var colors = el('div', 'ml-colors');
      colors.setAttribute('role', 'group');
      colors.setAttribute('aria-label', U.labelColor);
      TONES.forEach(function (tone, i) {
        var c = b(
          null,
          'lb-color-' + i,
          null,
          function () {
            ctx.set(function (s) {
              s.dlg = Object.assign({}, s.dlg, { tone: i });
              s.focus = 'lb-color-' + i;
            });
          },
          {
            'aria-pressed': String(D.tone === i),
            'aria-label': fill(U.colorN, { n: n(i + 1) }),
            title: fill(U.colorN, { n: n(i + 1) })
          }
        );
        var sw = el('span', 'ml-swatch');
        sw.setAttribute('data-tone', tone);
        c.appendChild(sw);
        colors.appendChild(c);
      });
      cf.appendChild(colors);
      lm.box.appendChild(cf);
      function makeLabel() {
        var name = (S.dlg.name || '').trim();
        var err = null;
        if (!name) err = 'required';
        else if (name.length > LABEL_MAX) err = 'long';
        else if (
          S.labels.some(function (l) {
            return norm(labelName(l.id)) === norm(name);
          })
        )
          err = 'taken';
        if (err) {
          ctx.set(function (s) {
            s.dlg = Object.assign({}, s.dlg, { err: err });
            s.focus = 'lb-name';
          });
          return;
        }
        var id = 'l' + S.nextLabel;
        var apply = (S.dlg.apply || []).slice();
        var w = apply.length ? snap(apply) : null;
        ctx.set(function (s) {
          s.labels = s.labels.concat([{ id: id, name: name, tone: s.dlg.tone }]);
          s.nextLabel += 1;
          if (apply.length)
            s.threads = s.threads.map(function (t) {
              return apply.indexOf(t.id) === -1 ? t : Object.assign({}, t, { labels: t.labels.concat([id]) });
            });
          s.dialog = null;
          s.dlg = null;
          s.focus = apply.length ? s.opener : 'lab-' + id;
        });
        toast('labelMade', { label: id }, { k: 'label', id: id, was: w });
      }
      nameIn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          makeLabel();
        }
      });
      actions(lm.box, [alt(U.cancel, 'dlg-cancel', closeDialog), primary(U.createLabel, 'lb-create', makeLabel)]);
      ctx.layer.appendChild(lm.wrap);
    }

    if (S.dialog === 'confirm') {
      var C = D.what === 'trash' ? U.confirmTrash : D.what === 'spam' ? U.confirmSpam : U.confirmForever;
      var cm = modal(C[0], 'confirm', { alert: true });
      cm.box.appendChild(el('p', null, C[1]));
      actions(cm.box, [
        alt(U.cancel, 'dlg-cancel', closeDialog),
        b('ml-danger', 'dlg-ok', C[2], function () {
          forever(D.ids || []);
        })
      ]);
      ctx.layer.appendChild(cm.wrap);
    }

    if (S.dialog === 'unsub') {
      var ut = th(D.tid);
      var sender = ut ? T.people[msgsOf(ut)[0].from][0] : '';
      var um = modal(fill(U.unsubTitle, { name: sender }), 'unsub', { alert: true });
      var up = el('p', null, fill(U.unsubText, { name: sender }) + ' ');
      up.appendChild(bdi(CONTACTS[0][0]));
      um.box.appendChild(up);
      actions(um.box, [
        alt(U.cancel, 'dlg-cancel', closeDialog),
        primary(U.unsubscribe, 'dlg-ok', function () {
          var who = ut ? msgsOf(ut)[0].from : 0;
          edit(
            [D.tid],
            function (c) {
              c.unsub = true;
            },
            { dialog: null, dlg: null, focus: 'r-back' }
          );
          toast('unsub', { who: who });
        })
      ]);
      ctx.layer.appendChild(um.wrap);
    }

    if (S.dialog === 'draft' && S.compose) {
      var dm2 = modal(U.draftTitle, 'draft', { alert: true });
      dm2.box.appendChild(el('p', null, U.draftText));
      actions(dm2.box, [
        alt(U.discardDraft, 'dlg-discard', discardCompose),
        alt(U.keepWriting, 'dlg-keep', function () {
          ctx.set({ dialog: null, focus: 'cp-body' });
        }),
        primary(U.saveDraft, 'dlg-save', saveDraft)
      ]);
      ctx.layer.appendChild(dm2.wrap);
    }

    if (S.dialog === 'when') {
      var wm = modal(U.pickTime, 'when');
      var days = [];
      for (var dd = 0; dd < 14; dd++) days.push(dd === 0 ? U.today : dd === 1 ? U.tomorrow : longDate(-dd));
      var times = [];
      for (var hh = 8; hh <= 20; hh++) {
        times.push([hh, 0]);
        if (hh < 20) times.push([hh, 30]);
      }
      var wr = el('div', 'ml-row2');
      wr.appendChild(
        field(
          U.date,
          select('wh-day', days, D.day, function (v) {
            ctx.keep(function (s) {
              s.dlg.day = v;
            });
          })
        )
      );
      wr.appendChild(
        field(
          U.time,
          select(
            'wh-time',
            times.map(function (x) {
              return clock(x[0], x[1]);
            }),
            D.time,
            function (v) {
              ctx.keep(function (s) {
                s.dlg.time = v;
              });
            }
          ),
          D.err ? U.pastTime : null
        )
      );
      wm.box.appendChild(wr);
      actions(wm.box, [
        alt(U.cancel, 'dlg-cancel', closeDialog),
        primary(U.save, 'dlg-ok', function () {
          var day = S.dlg.day;
          var tm = times[S.dlg.time];
          if (day === 0 && tm[0] * 60 + tm[1] <= NOW[0] * 60 + NOW[1]) {
            ctx.set(function (s) {
              s.dlg = Object.assign({}, s.dlg, { err: true });
              s.focus = 'wh-time';
            });
            return;
          }
          var w = [day, tm[0], tm[1]];
          var purpose = S.dlg.purpose;
          var list2 = S.dlg.ids || [];
          ctx.set({ dialog: null, dlg: null });
          if (purpose === 'sched') sendFrom('cp', w);
          else snooze(list2, w);
        })
      ]);
      ctx.layer.appendChild(wm.wrap);
    }

    if (S.dialog === 'settings') {
      var set = D.set;
      var sm = modal(U.settings, 'settings', { wide: true });
      function keepSet(k, v) {
        ctx.keep(function (s) {
          s.dlg.set[k] = v;
        });
      }
      function flipSet(k, focusKey) {
        return function () {
          ctx.set(function (s) {
            s.dlg = Object.assign({}, s.dlg, { set: Object.assign({}, s.dlg.set) });
            s.dlg.set[k] = !s.dlg.set[k];
            s.focus = focusKey;
          });
        };
      }
      var s1 = el('section', 'ml-set');
      s1.appendChild(el('h4', null, U.sigTitle));
      var sigArea = el('textarea', 'ml-input');
      sigArea.value = set.sig != null ? set.sig : U.signature;
      sigArea.setAttribute('data-k', 'set-sig');
      sigArea.rows = 2;
      sigArea.addEventListener('input', function () {
        keepSet('sig', sigArea.value);
      });
      s1.appendChild(field(U.sigTitle, sigArea));
      var r1 = el('div', 'ml-setrow');
      var l1 = el('label', null, U.sigOn);
      l1.setAttribute('for', 'ml-sw-sig');
      r1.appendChild(l1);
      var sw1 = toggle('set-sigon', set.sigOn, null, flipSet('sigOn', 'set-sigon'));
      sw1.id = 'ml-sw-sig';
      r1.appendChild(sw1);
      s1.appendChild(r1);
      sm.box.appendChild(s1);

      var s2 = el('section', 'ml-set');
      s2.appendChild(el('h4', null, U.vacTitle));
      var r2 = el('div', 'ml-setrow');
      var l2 = el('label', null, U.vacOn);
      l2.setAttribute('for', 'ml-sw-vac');
      r2.appendChild(l2);
      var sw2 = toggle('set-vac', set.vac, null, flipSet('vac', 'set-vac'));
      sw2.id = 'ml-sw-vac';
      r2.appendChild(sw2);
      s2.appendChild(r2);
      if (set.vac) {
        var vdays = [];
        for (var vd = 0; vd < 62; vd++) vdays.push(longDate(-vd));
        var vr = el('div', 'ml-row2');
        vr.appendChild(
          field(
            U.firstDay,
            select('set-from', vdays, set.vacFrom, function (v) {
              keepSet('vacFrom', v);
            })
          )
        );
        vr.appendChild(
          field(
            U.lastDay,
            select('set-to', vdays, set.vacTo, function (v) {
              keepSet('vacTo', v);
            }),
            D.err === 'order' ? U.dateOrder : null
          )
        );
        s2.appendChild(vr);
        var vs = input('set-vsubj', set.vacSubject != null ? set.vacSubject : U.vacSubjectDefault, function (v) {
          keepSet('vacSubject', v);
        });
        s2.appendChild(field(U.vacSubject, vs));
        var vmsg = el('textarea', 'ml-input');
        vmsg.value = set.vacMsg != null ? set.vacMsg : U.vacMessageDefault;
        vmsg.setAttribute('data-k', 'set-vmsg');
        vmsg.addEventListener('input', function () {
          keepSet('vacMsg', vmsg.value);
        });
        s2.appendChild(field(U.vacMessage, vmsg));
        var ck = el('label', 'ml-check');
        var cbx = el('input');
        cbx.type = 'checkbox';
        cbx.checked = !!set.contactsOnly;
        cbx.setAttribute('data-k', 'set-contacts');
        cbx.addEventListener('change', function () {
          keepSet('contactsOnly', cbx.checked);
        });
        ck.appendChild(cbx);
        ck.appendChild(el('span', null, U.contactsOnly));
        s2.appendChild(ck);
      }
      sm.box.appendChild(s2);

      var s3 = el('section', 'ml-set');
      s3.appendChild(el('h4', null, U.general));
      // The undo send period, when the shell undoes.
      if (SP.undo !== 'none')
        s3.appendChild(
          field(
            U.undoSend,
            select(
              'set-undo',
              U.undoOptions.map(function (o) {
                return say(o);
              }),
              set.undo,
              function (v) {
                keepSet('undo', v);
              }
            )
          )
        );
      [['smart', U.smartOn, 'set-smart'], SP.shortcuts === 'on' ? ['keys', U.keysOn, 'set-keys'] : null].forEach(
        function (r) {
          if (!r) return;
          var row = el('div', 'ml-setrow');
          var l = el('label', null, r[1]);
          l.setAttribute('for', 'ml-sw-' + r[0]);
          row.appendChild(l);
          var x = toggle(r[2], set[r[0]], null, flipSet(r[0], r[2]));
          x.id = 'ml-sw-' + r[0];
          row.appendChild(x);
          s3.appendChild(row);
        }
      );
      sm.box.appendChild(s3);
      actions(sm.box, [
        alt(U.cancel, 'dlg-cancel', closeDialog),
        primary(U.saveSettings, 'set-save', function () {
          var next = copy(S.dlg.set);
          if (next.vac && next.vacTo < next.vacFrom) {
            ctx.set(function (s) {
              s.dlg = Object.assign({}, s.dlg, { err: 'order' });
              s.focus = 'set-to';
            });
            return;
          }
          ctx.set({ settings: next, dialog: null, dlg: null, focus: S.opener });
          toast('settings');
        })
      ]);
      ctx.layer.appendChild(sm.wrap);
    }

    if (S.dialog === 'pass') {
      var F = T.flight;
      var pm = modal(F.passTitle, 'pass');
      var pass = el('div', 'ml-pass');
      var ptop = el('div', 'ml-pass-top');
      var pal = el('span');
      pal.appendChild(glyph('plane'));
      pal.appendChild(document.createTextNode(' ' + F.airline));
      ptop.appendChild(pal);
      ptop.appendChild(bdi(FLIGHT.code));
      pass.appendChild(ptop);
      var proute = el('div', 'ml-fl-route');
      [['RUH', F.cities[0], FLIGHT.dep], null, ['JED', F.cities[1], FLIGHT.arr]].forEach(function (x) {
        if (!x) {
          var mid = el('div', 'ml-fl-mid');
          var path = el('span', 'ml-fl-path');
          path.appendChild(glyph('plane'));
          mid.appendChild(path);
          proute.appendChild(mid);
          return;
        }
        var e = el('div', 'ml-fl-end');
        var c = el('span', 'ml-fl-code');
        c.appendChild(bdi(x[0]));
        e.appendChild(c);
        e.appendChild(el('small', null, x[1] + ' · ' + clock(x[2][0], x[2][1])));
        proute.appendChild(e);
      });
      pass.appendChild(proute);
      var pbody = el('div', 'ml-pass-body');
      var pf = el('dl', 'ml-facts');
      [
        [F.passenger, T.people[0][0]],
        [F.date, longDate(-FLIGHT.ahead)],
        [F.boarding, clock(FLIGHT.board[0], FLIGHT.board[1])],
        [F.seat, FLIGHT.seat],
        [F.gate, F.gateValue],
        [F.group, 'B']
      ].forEach(function (x) {
        var d = el('div');
        d.appendChild(el('dt', null, x[0]));
        d.appendChild(el('dd', null, x[1]));
        pf.appendChild(d);
      });
      pbody.appendChild(pf);
      var qr = el('div', 'ml-qr');
      qr.setAttribute('role', 'img');
      qr.setAttribute('aria-label', F.scan);
      for (var r = 0; r < 11; r++)
        for (var c2 = 0; c2 < 11; c2++) {
          var finder = (r < 3 && c2 < 3) || (r < 3 && c2 > 7) || (r > 7 && c2 < 3);
          var on = finder
            ? !(r % 10 === 1 && c2 % 10 === 1) && !((r === 1 && c2 === 9) || (r === 9 && c2 === 1))
            : (r * 7 + c2 * 13 + r * c2) % 5 < 2;
          var cell = el('span');
          if (on) cell.setAttribute('data-on', 'true');
          qr.appendChild(cell);
        }
      pbody.appendChild(qr);
      pass.appendChild(pbody);
      pm.box.appendChild(pass);
      pm.box.appendChild(el('p', null, F.scan));
      ctx.layer.appendChild(pm.wrap);
    }

    if (S.dialog === 'preview') {
      var pt = th(D.tid);
      var pms = pt ? msgsOf(pt) : [];
      var pmsg = pms[D.mi];
      var pfiles = pmsg ? pmsg.files || [] : [];
      var file = pfiles[D.fi];
      if (file) {
        var pv = el('div', 'ml-pv');
        still(pv, 'preview');
        pv.setAttribute('role', 'dialog');
        pv.setAttribute('aria-modal', 'true');
        pv.setAttribute('aria-labelledby', 'ml-pv-title');
        var pbar = el('div', 'ml-pv-bar');
        pbar.setAttribute('data-kind', file.k);
        pbar.appendChild(glyph(kindGlyph(file.k)));
        var pn = el('span');
        var pname = bdi(file.n);
        pname.id = 'ml-pv-title';
        pn.appendChild(pname);
        pn.appendChild(el('small', null, size(file.kb)));
        pbar.appendChild(pn);
        pbar.appendChild(
          ib('pv-dl', 'download', fill(U.download, { name: file.n }), function () {
            toast('download', { file: file.n });
          })
        );
        pbar.appendChild(ib('pv-close', 'close', U.close, closeDialog));
        pv.appendChild(pbar);
        var stage = el('div', 'ml-pv-stage');
        function goFile(dir) {
          var nx = (D.fi + dir + pfiles.length) % pfiles.length;
          ctx.set(function (s) {
            s.dlg = Object.assign({}, s.dlg, { fi: nx, page: 0 });
            s.focus = dir > 0 ? 'pv-next' : 'pv-prev';
          });
        }
        var prevF = ib(
          'pv-prev',
          'chevron',
          U.prevFile,
          function () {
            goFile(-1);
          },
          { 'data-flip': 'back' }
        );
        var nextF = ib('pv-next', 'chevron', U.nextFile, function () {
          goFile(1);
        });
        if (pfiles.length < 2) {
          prevF.style.visibility = 'hidden';
          nextF.style.visibility = 'hidden';
        }
        stage.appendChild(prevF);
        var view = el('div', 'ml-pv-view');
        view.setAttribute('data-scroll', 'pv');
        var pages = pagesOf(file);
        if (file.k === 'pdf') {
          var pg = el('div', 'ml-pv-page');
          pg.appendChild(pdfPage(typeof file.art === 'number' ? file.art : 4, D.page));
          view.appendChild(pg);
        } else {
          var img = el('div', 'ml-pv-img');
          img.setAttribute('role', 'img');
          img.setAttribute('aria-label', file.n);
          img.appendChild(art(file));
          view.appendChild(img);
        }
        stage.appendChild(view);
        stage.appendChild(nextF);
        pv.appendChild(stage);
        var pfoot = el('div', 'ml-pv-foot');
        if (file.k === 'pdf') {
          var pp = ib('pv-prevpage', 'chevron', U.prevPage, function () {
            ctx.set(function (s) {
              s.dlg = Object.assign({}, s.dlg, { page: Math.max(0, s.dlg.page - 1) });
              s.focus = s.dlg.page > 0 ? 'pv-prevpage' : 'pv-nextpage';
            });
          });
          pp.disabled = D.page <= 0;
          pfoot.appendChild(pp);
          var pgt = el('span', null, fill(U.page, { a: n(D.page + 1), b: n(pages) }));
          pgt.setAttribute('aria-live', 'polite');
          pfoot.appendChild(pgt);
          var np = ib('pv-nextpage', 'chevron', U.nextPage, function () {
            ctx.set(function (s) {
              s.dlg = Object.assign({}, s.dlg, { page: Math.min(pages - 1, s.dlg.page + 1) });
              s.focus = s.dlg.page < pages - 1 ? 'pv-nextpage' : 'pv-prevpage';
            });
          });
          np.disabled = D.page >= pages - 1;
          pfoot.appendChild(np);
        } else if (pfiles.length > 1)
          pfoot.appendChild(el('span', null, fill(U.position, { a: n(D.fi + 1), b: n(pfiles.length) })));
        pv.appendChild(pfoot);
        pv.addEventListener('keydown', function (e) {
          if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && pfiles.length > 1 && !inField(e)) {
            e.preventDefault();
            goFile((e.key === 'ArrowRight') !== rtl ? 1 : -1);
          }
        });
        trap(pv);
        ctx.layer.appendChild(pv);
      }
    }

    floats.forEach(function (f) {
      ctx.layer.appendChild(f.wrap);
    });

    if (S.toast) {
      var tw = el('div', 'ml-toasts');
      var to = el('div', 'ml-toast');
      still(to, 'toast-' + S.toast.id);
      to.setAttribute('role', 'status');
      var V = S.toast.v || {};
      var msg = T.toasts[S.toast.k];
      if (Array.isArray(msg)) msg = (V.n || 1) > 1 ? msg[1] : msg[0];
      var vals = {
        n: n(V.n || 1),
        name: V.label ? labelName(V.label) : V.who != null ? T.people[V.who][0] : V.file || '',
        when: V.when ? whenText(V.when) : '',
        answer: V.answer ? T.invite.answers[V.answer] : ''
      };
      to.appendChild(el('span', null, fill(msg, vals)));
      if (S.undo) to.appendChild(b(null, 'toast-undo', U.undo, undo));
      if (S.toast.view != null && th(S.toast.view) && !th(S.toast.view).sched)
        to.appendChild(
          b(null, 'toast-view', U.viewMessage, function () {
            var id = S.toast.view;
            goFolder('sent');
            ctx.set({ toast: null, undo: null });
            openThread(id);
          })
        );
      to.appendChild(
        ib(
          'toast-close',
          'close',
          U.dismiss,
          function () {
            ctx.set({ toast: null, undo: null });
          },
          { 'data-size': 's' }
        )
      );
      if (S.undo && S.undo.k !== 'restore' && S.undo.k !== 'label') {
        var tbar = el('span', 'ml-toast-bar');
        var tfill = el('span');
        tfill.style.animationDuration = S.toast.ms + 'ms';
        tbar.appendChild(tfill);
        to.appendChild(tbar);
      }
      tw.appendChild(to);
      ctx.layer.appendChild(tw);
    }

    /* ---------- the shell: the palette and the keys ---------- */

    // The palette (Ctrl+K): search the mail for what is typed (Enter), go to a folder or a label, or an action.
    var commands = [
      {
        id: 'search',
        any: true,
        group: U.search,
        icon: 'search',
        label: function (q) {
          return q ? fill(U.searchMailFor, { q: q }) : U.search;
        },
        run: function (q) {
          ctx.set({ q: q || '', searching: true, picked: [], cursor: null, open: null, pop: null, focus: 'search' });
        }
      }
    ];
    FOLDERS.forEach(function (f) {
      commands.push({
        id: 'go-' + f,
        group: U.palFolders,
        lead: icon(FICON[f]),
        label: T.folders[f],
        run: function () {
          goFolder(f, 'f-' + f);
        }
      });
    });
    S.labels.forEach(function (l) {
      var sw = el('span', 'ml-swatch');
      sw.setAttribute('data-tone', TONES[l.tone]);
      sw.setAttribute('aria-hidden', 'true');
      commands.push({
        id: 'label-' + l.id,
        group: U.labels,
        lead: sw,
        label: labelName(l.id),
        run: function () {
          goLabel(l.id, 'lab-' + l.id);
        }
      });
    });
    commands.push({
      id: 'compose',
      group: U.palActs,
      lead: icon('pencil'),
      label: U.compose,
      run: function () {
        openCompose('compose');
      }
    });
    commands.push({
      id: 'settings',
      group: U.palActs,
      lead: icon('settings'),
      label: U.settings,
      run: function () {
        openSettings('settings');
      }
    });
    shell.attach(root, { commands: commands, search: { label: U.search }, onKey: onKey });

    /* ---------- once this drawing is on screen: menus placed, focus moved, carets put back ---------- */

    function place(f) {
      var rn = ctx.layer.getRootNode();
      var a = rn.querySelector('[data-k="' + f.anchor + '"]');
      var wr = f.wrap.getBoundingClientRect();
      var box = f.node;
      var w = box.offsetWidth;
      var h = box.offsetHeight;
      if (!a) {
        box.style.insetBlockStart = '8px';
        box.style.insetInlineStart = '8px';
        return;
      }
      var r = a.getBoundingClientRect();
      var startEdge = rtl ? wr.right - r.right : r.left - wr.left;
      var endEdge = rtl ? wr.right - r.left : r.right - wr.left;
      var x = f.align === 'start' ? startEdge : endEdge - w;
      x = Math.max(8, Math.min(x, wr.width - w - 8));
      var y = r.bottom - wr.top + 4;
      if (y + h > wr.height - 8 && r.top - wr.top - h - 4 >= 8) y = r.top - wr.top - h - 4;
      y = Math.max(8, Math.min(y, wr.height - h - 8));
      box.style.insetInlineStart = Math.round(x) + 'px';
      box.style.insetBlockStart = Math.round(y) + 'px';
    }
    function intoView(x) {
      var pane = x.closest('[data-scroll]');
      if (!pane || pane === x) return;
      var r = x.getBoundingClientRect();
      var p = pane.getBoundingClientRect();
      if (r.top < p.top) pane.scrollTop -= p.top - r.top + 8;
      else if (r.bottom > p.bottom) pane.scrollTop += r.bottom - p.bottom + 8;
    }
    if (live) {
      var layer = ctx.layer;
      var want = S.focus;
      Promise.resolve().then(function () {
        if (!layer.isConnected) return;
        var rn = layer.getRootNode();
        floats.forEach(place);
        if (want && S.focus === want) {
          S.focus = null;
          var x = rn.querySelector('[data-k="' + want + '"]');
          // A key that went dim (the last page, the first conversation) hands the focus to its neighbour.
          if (x && x.disabled)
            x = ['r-back', 'pv-close', 'dlg-close', 'sel-all']
              .map(function (kk) {
                return rn.querySelector('[data-k="' + kk + '"]');
              })
              .filter(Boolean)[0];
          if (x) {
            x.focus({ preventScroll: true });
            intoView(x);
          }
        }
        after.forEach(function (fn) {
          fn(rn);
        });
      });
    }
    return root;
  }

  H.scenes.mail = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
