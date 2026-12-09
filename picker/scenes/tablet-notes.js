/*
 * Preview scene: a notes app with the pencil, in a tablet (catalog plan, phase 7, batch 1). Browser:
 * window.Hawiya.scenes['tablet-notes'].
 *
 * An iPad (or an Android tablet, as the identity's app shell says) on its side, holding three columns: the folders
 * in the sidebar, the notes of the open folder, and the open note beside them (ctx.tablet, scenes/tablet-kit.js).
 *   Sidebar   All notes, Ideas, Meetings, Personal, Recently deleted, each with its count; its key folds it away.
 *   List      a search that filters as it is typed; pinned notes on top under their own heading; each row shows the
 *             title, the first line, the date and a small picture of the drawing when there is one; the pin key at the
 *             row's end (it shows on hover or focus, and stays on a pinned note) pins it. «New note» at its foot.
 *   Note      the date, an editable title and text, and a drawing area: the pointer draws (a pencil's pressure makes
 *             the line thicker), with the floating toolbar: pen, marker (wide, see-through), eraser (takes away the
 *             line it touches), four colours from the identity, undo and redo. Pin, Share (a popover: copy the link,
 *             send a copy, export as PDF; each says so in a toast) and Delete (to Recently deleted, a toast with
 *             «Undo»). In Recently deleted a note is read-only: Recover, or Delete for good.
 *   Keys      ⌘ N new note, ⌘ ⌫ delete, ⌘ ⇧ P pin, ⌘ Z undo, ⌘ ⇧ Z redo (the drawing's; in a text field the field's
 *             own), ⌘ F search, ⌘ / the shortcuts panel (also from its key).
 * On a narrow window the sidebar slides over the columns, and the list and the note take the screen in turn (a back
 * key returns to the list).
 *
 * The state, start(): All notes, with the pinned expo stand plan open (it has a drawing).
 *   folder  the open folder; sel  the open note's id (0: none); side  the sidebar shows; show  'list' | 'detail' (the
 *   column a narrow window shows); q  the search; tool  'pen' | 'marker' | 'eraser'; color  'ink' | 'primary' |
 *   'danger' | 'success'; notes  [{ id, src (its words in TEXT by index, -1 for a new one), title, body (null: the
 *   sample's words; a string once edited), folder, from (the folder a deleted note came from), pinned, at [days ago,
 *   hour, minute], strokes [{ id, tool, color, w, pts [[x, y]] }] in a 640 × 400 box, u / r (the drawing's undo and
 *   redo: earlier and later lists of strokes), fresh (new and still empty) }]; seq  the next id; ink  the stroke or
 *   the erasing under way (kept without a redraw while the pointer moves); pop  null | 'share'; keys  the shortcuts
 *   panel shows; toast  null | { text, at }; undo  what Undo puts back.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kits'.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var VW = 640; // the drawing's box
  var VH = 400;

  var TEXT = {
    ar: {
      app: 'الملاحظات',
      date: 'الأربعاء ٩ ديسمبر',
      folders: 'المجلدات',
      folder: {
        all: 'كل الملاحظات',
        ideas: 'أفكار',
        meetings: 'اجتماعات',
        personal: 'شخصية',
        deleted: 'المحذوفة مؤخرًا'
      },
      // 0, 1, 2, 3–10, 11 and more
      count: ['لا ملاحظات', 'ملاحظة واحدة', 'ملاحظتان', '{n} ملاحظات', '{n} ملاحظة'],
      search: 'ابحث في الملاحظات',
      pinned: 'المثبّتة',
      others: 'الملاحظات',
      newNote: 'ملاحظة جديدة',
      untitled: 'ملاحظة جديدة',
      noText: 'لا نص إضافي',
      drawingOnly: 'رسم باليد',
      hasDrawing: 'فيها رسم',
      titleLabel: 'عنوان الملاحظة',
      titleHint: 'العنوان',
      bodyLabel: 'نص الملاحظة',
      bodyHint: 'اكتب هنا…',
      drawing: 'مساحة الرسم',
      emptyInk: 'ارسم هنا بالقلم أو بإصبعك',
      at: '{date}، {time}',
      am: 'ص',
      pm: 'م',
      yesterday: 'أمس',
      pin: 'ثبّت',
      unpin: 'ألغِ التثبيت',
      pinRow: 'ثبّت «{t}»',
      unpinRow: 'ألغِ تثبيت «{t}»',
      share: 'شارك',
      shareTitle: 'شارك الملاحظة',
      copyLink: 'انسخ الرابط',
      sendCopy: 'أرسل نسخة',
      exportPdf: 'صدّرها بصيغة PDF',
      copied: 'نُسخ رابط الملاحظة',
      sentCopy: 'أُرسلت نسخة من «{t}»',
      exported: 'جُهّز ملف PDF للملاحظة',
      del: 'احذف',
      deleted: 'نُقلت إلى المحذوفة مؤخرًا',
      recover: 'استرجع',
      recovered: 'استُرجعت إلى «{f}»',
      erase: 'احذف نهائيًا',
      erased: 'حُذفت الملاحظة نهائيًا',
      deletedHint: 'تبقى الملاحظات هنا {n} يومًا ثم تُحذف نهائيًا.',
      readOnly: 'هذه الملاحظة محذوفة. استرجعها لتعدّل عليها.',
      undo: 'تراجع',
      redo: 'إعادة',
      tools: 'أدوات القلم',
      pen: 'قلم',
      marker: 'قلم تحديد',
      eraser: 'ممحاة',
      colors: { ink: 'الحبر', primary: 'لون الهوية', danger: 'الأحمر', success: 'الأخضر' },
      keys: 'اختصارات لوحة المفاتيح',
      list: 'قائمة الملاحظات',
      note: 'الملاحظة',
      none: 'لا ملاحظات هنا',
      noneHint: 'ابدأ ملاحظة جديدة وستظهر هنا.',
      noMatch: 'لا شيء يطابق «{q}»',
      pick: 'اختر ملاحظة أو ابدأ واحدة جديدة',
      groups: { notes: 'الملاحظات', draw: 'الرسم', view: 'العرض' },
      shortcut: {
        newNote: 'ملاحظة جديدة',
        del: 'احذف الملاحظة',
        pin: 'ثبّت الملاحظة أو ألغِ تثبيتها',
        undo: 'تراجع عن آخر خط',
        redo: 'أعد الخط',
        search: 'ابحث',
        keys: 'هذه القائمة'
      },
      notes: [
        {
          title: 'خطة جناح المعرض',
          body:
            'توزيع جناحنا في معرض الرياض للتقنية:\n' +
            '- المدخل من الممر الرئيسي، والاستقبال على يمينه.\n' +
            '- طاولة العرض في الوسط، وحولها مساحة للزوار.\n' +
            '- الشاشة الكبيرة في آخر الجناح، تُرى من المدخل.\n' +
            'نتأكد من المقاسات مع المقاول يوم الأحد.'
        },
        {
          title: 'اجتماع فريق المنتج',
          body:
            'الحضور: نورة، خالد، ريم، سلطان.\n' +
            'اتفقنا على إطلاق النسخة الجديدة من تطبيق الحجز في منتصف يناير.\n' +
            '- نورة: صفحة الدفع وطرق السداد.\n' +
            '- خالد: تجربة التطبيق على الأجهزة اللوحية.\n' +
            '- ريم: نصوص الواجهة بالعربية والإنجليزية.\n' +
            'الاجتماع القادم: الأحد الساعة العاشرة.'
        },
        {
          title: 'شاشة الحجز الجديدة',
          body:
            'فكرة لشاشة الحجز: البحث أولًا، ثم المواعيد المتاحة في قائمة واحدة، وزر الحجز ثابت في الأسفل.\n' +
            'نجرّبها مع ثلاثة مستخدمين قبل أن نبدأ التصميم النهائي.'
        },
        {
          title: 'مقاضي البيت',
          body: 'حليب ولبن\nخبز بر\nتمر سكري\nقهوة عربية وهيل\nطماطم وخيار وليمون\nرز بسمتي'
        },
        {
          title: 'رحلة العُلا',
          body:
            'الموعد: إجازة منتصف العام.\n' +
            '- نحجز النُّزل قبل نهاية ديسمبر.\n' +
            '- جولة في الحِجر صباحًا، ثم البلدة القديمة.\n' +
            '- العشاء في مطعم المزرعة.\n' +
            'نسأل أبا فهد عن أنسب وقت لزيارة جبل الفيل.'
        },
        {
          title: 'أفكار لمقالات المدونة',
          body:
            '- كيف نكتب واجهة تُفهم من أول نظرة.\n' +
            '- الأرقام العربية أم الهندية؟\n' +
            '- خمسة أخطاء شائعة في نماذج التسجيل.\n' +
            '- ما تعلّمناه من إطلاق النسخة الأولى.'
        },
        {
          title: 'مراجعة ميزانية الربع',
          body:
            'المصروفات أقل من المتوقع بقليل.\n' +
            'ننقل جزءًا من ميزانية الإعلانات إلى تطوير التطبيق.\n' +
            'ريم ترسل التقرير النهائي إلى الإدارة.'
        },
        {
          title: 'أفكار قديمة للهدايا',
          body: 'ساعة يد، أو كتاب طبخ، أو اشتراك في نادٍ رياضي.'
        }
      ]
    },
    en: {
      app: 'Notes',
      date: 'Wed 9 Dec',
      folders: 'Folders',
      folder: {
        all: 'All notes',
        ideas: 'Ideas',
        meetings: 'Meetings',
        personal: 'Personal',
        deleted: 'Recently deleted'
      },
      count: ['No notes', '1 note', '{n} notes', '{n} notes', '{n} notes'],
      search: 'Search notes',
      pinned: 'Pinned',
      others: 'Notes',
      newNote: 'New note',
      untitled: 'New note',
      noText: 'No additional text',
      drawingOnly: 'Handwritten drawing',
      hasDrawing: 'Has a drawing',
      titleLabel: 'Note title',
      titleHint: 'Title',
      bodyLabel: 'Note text',
      bodyHint: 'Start writing…',
      drawing: 'Drawing area',
      emptyInk: 'Draw here with the pencil or a finger',
      at: '{date} at {time}',
      am: 'AM',
      pm: 'PM',
      yesterday: 'Yesterday',
      pin: 'Pin',
      unpin: 'Unpin',
      pinRow: 'Pin “{t}”',
      unpinRow: 'Unpin “{t}”',
      share: 'Share',
      shareTitle: 'Share note',
      copyLink: 'Copy link',
      sendCopy: 'Send a copy',
      exportPdf: 'Export as PDF',
      copied: 'Link to the note copied',
      sentCopy: 'A copy of “{t}” was sent',
      exported: 'The PDF of the note is ready',
      del: 'Delete',
      deleted: 'Moved to Recently deleted',
      recover: 'Recover',
      recovered: 'Recovered to “{f}”',
      erase: 'Delete for good',
      erased: 'Note deleted for good',
      deletedHint: 'Notes stay here for {n} days, then are deleted for good.',
      readOnly: 'This note is deleted. Recover it to edit it.',
      undo: 'Undo',
      redo: 'Redo',
      tools: 'Pencil tools',
      pen: 'Pen',
      marker: 'Marker',
      eraser: 'Eraser',
      colors: { ink: 'Ink', primary: 'Brand color', danger: 'Red', success: 'Green' },
      keys: 'Keyboard shortcuts',
      list: 'Notes list',
      note: 'Note',
      none: 'No notes here',
      noneHint: 'Start a new note and it shows here.',
      noMatch: 'Nothing matches “{q}”',
      pick: 'Choose a note, or start a new one',
      groups: { notes: 'Notes', draw: 'Drawing', view: 'View' },
      shortcut: {
        newNote: 'New note',
        del: 'Delete the note',
        pin: 'Pin or unpin the note',
        undo: 'Undo the last line',
        redo: 'Redo the line',
        search: 'Search',
        keys: 'This list'
      },
      notes: [
        {
          title: 'Expo stand plan',
          body:
            'Layout for our stand at the Riyadh tech expo:\n' +
            '- Entrance from the main aisle, reception on its right.\n' +
            '- Display table in the middle, with room for visitors around it.\n' +
            '- The big screen at the back, visible from the entrance.\n' +
            'Check the measurements with the contractor on Sunday.'
        },
        {
          title: 'Product team meeting',
          body:
            'Attendees: Noura, Khalid, Reem, Sultan.\n' +
            'We agreed to launch the new booking app in mid-January.\n' +
            '- Noura: the checkout page and payment methods.\n' +
            '- Khalid: trying the app on tablets.\n' +
            '- Reem: the interface copy in Arabic and English.\n' +
            'Next meeting: Sunday at ten.'
        },
        {
          title: 'New booking screen',
          body:
            'An idea for the booking screen: search first, then the open times in one list, and the book button fixed at the bottom.\n' +
            'Try it with three users before we start the final design.'
        },
        {
          title: 'Groceries',
          body: 'Milk and laban\nWholemeal bread\nSukkari dates\nArabic coffee and cardamom\nTomatoes, cucumbers, lemons\nBasmati rice'
        },
        {
          title: 'AlUla trip',
          body:
            'When: the mid-year break.\n' +
            '- Book the lodge before the end of December.\n' +
            '- Hegra tour in the morning, then the old town.\n' +
            '- Dinner at the farm restaurant.\n' +
            'Ask Abu Fahad about the best time to visit Elephant Rock.'
        },
        {
          title: 'Blog post ideas',
          body:
            '- Writing an interface people understand at first sight.\n' +
            '- Western or Arabic-Indic digits?\n' +
            '- Five common mistakes in sign-up forms.\n' +
            '- What we learned from launching version one.'
        },
        {
          title: 'Quarter budget review',
          body:
            'Spending came in slightly under plan.\n' +
            'Move part of the ad budget to app development.\n' +
            'Reem sends the final report to management.'
        },
        {
          title: 'Old gift ideas',
          body: 'A watch, a cookbook, or a gym membership.'
        }
      ]
    }
  };

  var FOLDERS = [
    ['all', 'note'],
    ['ideas', 'folder'],
    ['meetings', 'folder'],
    ['personal', 'folder'],
    ['deleted', 'trash']
  ];
  var COLORS = ['ink', 'primary', 'danger', 'success'];
  var INK = {
    ink: 'var(--color-on-surface)',
    primary: 'var(--color-primary)',
    danger: 'var(--color-danger)',
    success: 'var(--color-success)'
  };
  var MARKER_W = 18;
  var PEN_W = 3.2;
  // A pin, drawn here (the kit has no pin glyph).
  var PIN = ['M9 4h6', 'M10 4v5l-3 4h10l-3-4V4', 'M12 13v7'];

  /* ---- the sample drawings: hand-drawn lines from a seeded wobble, so they look the same each time ---- */
  function rng(seed) {
    var s = seed;
    return function () {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  }
  function r1(v) {
    return Math.round(v * 10) / 10;
  }
  function poly(corners, r) {
    var out = [];
    for (var i = 0; i < corners.length - 1; i++) {
      var a = corners[i];
      var b = corners[i + 1];
      var dx = b[0] - a[0];
      var dy = b[1] - a[1];
      var n = Math.max(3, Math.round(Math.sqrt(dx * dx + dy * dy) / 14));
      for (var j = out.length ? 1 : 0; j <= n; j++) {
        var t = j / n;
        out.push([r1(a[0] + dx * t + (r() - 0.5) * 1.6), r1(a[1] + dy * t + (r() - 0.5) * 1.6)]);
      }
    }
    return out;
  }
  function rect(x, y, w, h, r) {
    return poly(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
        [x + 2, y + 4]
      ],
      r
    );
  }
  function ellipse(cx, cy, rx, ry, r) {
    var out = [];
    var n = 40;
    for (var i = 0; i <= n + 3; i++) {
      var a = -Math.PI * 0.6 + (i / n) * Math.PI * 2;
      var k = 1 + (r() - 0.5) * 0.04;
      out.push([r1(cx + Math.cos(a) * rx * k), r1(cy + Math.sin(a) * ry * k)]);
    }
    return out;
  }
  function arrowHead(a, b) {
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    var len = 15;
    function at(d) {
      return [r1(b[0] + Math.cos(ang + d) * len), r1(b[1] + Math.sin(ang + d) * len)];
    }
    return [at(Math.PI * 0.82), [b[0], b[1]], at(-Math.PI * 0.82)];
  }
  function sketch(kind, nextId) {
    var r = rng(kind === 'plan' ? 2741 : 9157);
    var list = [];
    function add(tool, color, w, pts) {
      list.push({ id: nextId(), tool: tool, color: color, w: w, pts: pts });
    }
    function arrow(a, b, color) {
      add('pen', color, 2.6, poly([a, b], r));
      add('pen', color, 2.6, arrowHead(a, b));
    }
    if (kind === 'plan') {
      add('pen', 'ink', PEN_W, rect(40, 150, 130, 90, r)); // the entrance
      add('pen', 'ink', PEN_W, rect(250, 50, 170, 120, r)); // the display table
      add('pen', 'ink', PEN_W, rect(250, 250, 170, 100, r)); // reception
      add('pen', 'ink', PEN_W, rect(500, 130, 100, 130, r)); // the screen
      arrow([178, 182], [242, 122], 'primary');
      arrow([178, 214], [242, 292], 'primary');
      arrow([428, 112], [494, 172], 'primary');
      add('pen', 'danger', 2.4, ellipse(335, 110, 112, 82, r));
      add(
        'marker',
        'success',
        MARKER_W,
        poly(
          [
            [264, 322],
            [406, 318]
          ],
          r
        )
      );
      add(
        'pen',
        'success',
        PEN_W,
        poly(
          [
            [522, 304],
            [540, 324],
            [582, 280]
          ],
          r
        )
      );
    } else {
      add('pen', 'ink', PEN_W, rect(230, 22, 180, 354, r)); // the phone
      add(
        'pen',
        'ink',
        4,
        poly(
          [
            [252, 60],
            [330, 60]
          ],
          r
        )
      ); // its title
      add('pen', 'ink', 2.4, rect(250, 80, 140, 26, r)); // search
      [140, 186, 232].forEach(function (y) {
        add('pen', 'ink', 2.2, ellipse(262, y, 9, 9, r));
        add(
          'pen',
          'ink',
          2.4,
          poly(
            [
              [282, y - 5],
              [386, y - 5]
            ],
            r
          )
        );
        add(
          'pen',
          'ink',
          2,
          poly(
            [
              [282, y + 7],
              [344, y + 7]
            ],
            r
          )
        );
      });
      add('pen', 'primary', PEN_W, rect(258, 318, 124, 36, r)); // the book button
      add(
        'marker',
        'primary',
        MARKER_W,
        poly(
          [
            [266, 336],
            [374, 337]
          ],
          r
        )
      );
      add(
        'pen',
        'danger',
        2.4,
        poly(
          [
            [468, 250],
            [486, 238],
            [502, 256],
            [520, 240],
            [538, 258],
            [556, 242],
            [578, 256]
          ],
          r
        )
      );
      arrow([500, 280], [392, 330], 'danger');
    }
    return list;
  }

  // Each note's folder, pin and time at the start (its words are in TEXT, by index).
  var START = [
    { folder: 'meetings', pinned: true, at: [0, 8, 20], draw: 'plan' },
    { folder: 'meetings', pinned: false, at: [1, 14, 30] },
    { folder: 'ideas', pinned: false, at: [2, 21, 5], draw: 'screen' },
    { folder: 'personal', pinned: true, at: [1, 19, 45] },
    { folder: 'personal', pinned: false, at: [4, 22, 10] },
    { folder: 'ideas', pinned: false, at: [6, 11, 0] },
    { folder: 'meetings', pinned: false, at: [12, 10, 15] },
    { folder: 'deleted', from: 'personal', pinned: false, at: [20, 17, 40] }
  ];

  function start() {
    var seq = 1000;
    function nextId() {
      seq += 1;
      return seq;
    }
    var notes = START.map(function (s, i) {
      return {
        id: i + 1,
        src: i,
        title: null,
        body: null,
        folder: s.folder,
        from: s.from || null,
        pinned: s.pinned,
        at: s.at.slice(),
        strokes: s.draw ? sketch(s.draw, nextId) : [],
        u: [],
        r: [],
        fresh: false
      };
    });
    return {
      folder: 'all',
      sel: 1,
      side: true,
      show: 'list',
      q: '',
      tool: 'pen',
      color: 'ink',
      notes: notes,
      seq: seq + 1,
      ink: null,
      pop: null,
      keys: false,
      toast: null,
      undo: null
    };
  }

  function fill(s, v) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
      return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
    });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgEl(tag) {
    return document.createElementNS(NS, tag);
  }
  function icon(paths) {
    var span = el('span', 'tb-glyph');
    span.setAttribute('aria-hidden', 'true');
    var svg = svgEl('svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    paths.forEach(function (d) {
      var p = svgEl('path');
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

  /* ---- lines: a smooth path through the points, simplifying, and how near a point is to a line ---- */
  function pathD(pts) {
    if (!pts.length) return '';
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    if (pts.length === 1) return d + 'l0.01 0';
    if (pts.length === 2) return d + 'L' + pts[1][0] + ' ' + pts[1][1];
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = r1((pts[i][0] + pts[i + 1][0]) / 2);
      var my = r1((pts[i][1] + pts[i + 1][1]) / 2);
      d += 'Q' + pts[i][0] + ' ' + pts[i][1] + ' ' + mx + ' ' + my;
    }
    var last = pts[pts.length - 1];
    return d + 'L' + last[0] + ' ' + last[1];
  }
  function distSeg(p, a, b) {
    var dx = b[0] - a[0];
    var dy = b[1] - a[1];
    var len = dx * dx + dy * dy;
    var t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
    var x = a[0] + t * dx - p[0];
    var y = a[1] + t * dy - p[1];
    return Math.sqrt(x * x + y * y);
  }
  // Ramer–Douglas–Peucker: the points that matter, within eps of the line drawn.
  function simplify(pts, eps) {
    if (pts.length < 3) return pts;
    var keep = pts.map(function () {
      return false;
    });
    keep[0] = keep[pts.length - 1] = true;
    var stack = [[0, pts.length - 1]];
    while (stack.length) {
      var span = stack.pop();
      var far = 0;
      var at = -1;
      for (var i = span[0] + 1; i < span[1]; i++) {
        var d = distSeg(pts[i], pts[span[0]], pts[span[1]]);
        if (d > far) {
          far = d;
          at = i;
        }
      }
      if (far > eps) {
        keep[at] = true;
        stack.push([span[0], at], [at, span[1]]);
      }
    }
    return pts.filter(function (p, i) {
      return keep[i];
    });
  }
  function touches(s, p) {
    var reach = s.w / 2 + 8;
    if (s.pts.length === 1) return distSeg(p, s.pts[0], s.pts[0]) <= reach;
    for (var i = 0; i < s.pts.length - 1; i++) if (distSeg(p, s.pts[i], s.pts[i + 1]) <= reach) return true;
    return false;
  }
  function strokePath(s) {
    var p = svgEl('path');
    p.setAttribute('d', pathD(s.pts));
    p.setAttribute('data-id', String(s.id));
    p.setAttribute('data-tool', s.tool);
    p.style.stroke = INK[s.color] || INK.ink;
    p.style.strokeWidth = String(s.tool === 'marker' ? MARKER_W : s.w);
    return p;
  }
  function penWidth(ps) {
    if (!ps || !ps.length) return PEN_W;
    var sum = 0;
    ps.forEach(function (x) {
      sum += x;
    });
    return r1(PEN_W * (0.45 + sum / ps.length));
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var tk = ctx.tablet;
    if (!tk) return el('div');
    var mod = tk.mod;
    var shift = tk.platform === 'android' ? 'Shift' : '⇧';

    /* ---- the notes ---- */
    function find(id) {
      return S.notes.filter(function (n) {
        return n.id === id;
      })[0];
    }
    function words(n) {
      return n.src >= 0 ? T.notes[n.src] : { title: '', body: '' };
    }
    function titleText(n) {
      return n.title != null ? n.title : words(n).title;
    }
    function bodyText(n) {
      return n.body != null ? n.body : words(n).body;
    }
    function titleOf(n) {
      return titleText(n).trim() || T.untitled;
    }
    function subOf(n) {
      var first = bodyText(n)
        .split('\n')
        .filter(function (x) {
          return x.trim();
        })[0];
      if (first) return first.trim();
      return n.strokes.length ? T.drawingOnly : T.noText;
    }
    function inFolder(n, f) {
      if (f === 'all') return n.folder !== 'deleted';
      return n.folder === f;
    }
    function minutes(n) {
      return -n.at[0] * 1440 + n.at[1] * 60 + n.at[2];
    }
    function sorted(list, f) {
      return list.slice().sort(function (a, b) {
        if (f !== 'deleted' && a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return minutes(b) - minutes(a);
      });
    }
    function inList(f) {
      return sorted(
        S.notes.filter(function (n) {
          return inFolder(n, f);
        }),
        f
      );
    }
    function shown() {
      var q = S.q.trim().toLowerCase();
      return inList(S.folder).filter(function (n) {
        return !q || (titleText(n) + '\n' + bodyText(n)).toLowerCase().indexOf(q) !== -1;
      });
    }
    function countText(n) {
      var i = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 10 ? 3 : 4;
      return fill(T.count[i], { n: ctx.num(n) });
    }

    /* ---- dates: the time today, «Yesterday», the weekday this week, the date before ---- */
    function dateOf(at) {
      return new Date(2026, 11, 9 - at[0], at[1], at[2]);
    }
    function timeText(at) {
      var h = at[1] % 12 || 12;
      return ctx.num(h) + ':' + ctx.num(at[2], { minimumIntegerDigits: 2 }) + ' ' + (at[1] < 12 ? T.am : T.pm);
    }
    function firstOf(list) {
      return (list && list[0]) || '';
    }
    function metaText(at) {
      if (at[0] === 0) return timeText(at);
      if (at[0] === 1) return T.yesterday;
      if (at[0] < 7) return firstOf(ctx.dates(dateOf(at), { weekday: 'long' }));
      return firstOf(ctx.dates(dateOf(at), { day: 'numeric', month: 'short' }));
    }
    function whenText(at) {
      return fill(T.at, { date: ctx.date(dateOf(at)), time: timeText(at) });
    }

    /* ---- what the keys do ---- */
    function later(k) {
      tk.focus(k);
    }
    function toast(text, undo) {
      var stamp = Date.now();
      ctx.set({ toast: { text: text, at: stamp }, undo: undo || null, pop: null });
      ctx.later(4200, function (st) {
        if (st.toast && st.toast.at === stamp) {
          st.toast = null;
          st.undo = null;
        }
      });
    }
    // A new note left empty goes away when another one opens (as the notes apps do).
    function dropEmpty(st, keepId) {
      st.notes = st.notes.filter(function (n) {
        return n.id === keepId || !(n.fresh && !titleText(n).trim() && !bodyText(n).trim() && !n.strokes.length);
      });
    }
    function open(id) {
      ctx.set(function (st) {
        dropEmpty(st, id);
        st.sel = id;
        st.show = 'detail';
        st.pop = null;
      });
    }
    function newNote() {
      var id = S.seq;
      var folder = S.folder === 'all' || S.folder === 'deleted' ? 'personal' : S.folder;
      ctx.set(function (st) {
        dropEmpty(st, 0);
        st.seq += 1;
        st.notes.push({
          id: id,
          src: -1,
          title: '',
          body: '',
          folder: folder,
          from: null,
          pinned: false,
          at: [0, 9, 41],
          strokes: [],
          u: [],
          r: [],
          fresh: true
        });
        if (st.folder === 'deleted') st.folder = 'all';
        st.sel = id;
        st.show = 'detail';
        st.q = '';
        st.pop = null;
        st.keys = false;
      });
      later('note-title');
    }
    function togglePin(id) {
      var n = find(id);
      if (!n || n.folder === 'deleted') return;
      ctx.set(function () {
        n.pinned = !n.pinned;
      });
    }
    // Deleting the open note (to Recently deleted, or for good from there): the next one in the list opens in its
    // place; Undo puts it back.
    function remove(id) {
      var n = find(id);
      if (!n) return;
      var list = shown();
      var at = list.indexOf(n);
      var next = list[at + 1] || list[at - 1];
      var forGood = n.folder === 'deleted';
      var was = forGood
        ? { note: n, index: S.notes.indexOf(n), sel: S.sel, show: S.show }
        : { id: n.id, folder: n.folder, from: n.from, sel: S.sel, show: S.show };
      ctx.set(function (st) {
        if (forGood)
          st.notes = st.notes.filter(function (x) {
            return x.id !== id;
          });
        else {
          n.from = n.folder;
          n.folder = 'deleted';
          n.pinned = false;
        }
        if (st.sel === id) {
          st.sel = next ? next.id : 0;
          if (!next) st.show = 'list';
        }
        st.pop = null;
      });
      toast(forGood ? T.erased : T.deleted, was);
      later(next ? 'row-' + next.id : 'note-new');
    }
    function recover(id) {
      var n = find(id);
      if (!n || n.folder !== 'deleted') return;
      var to = n.from || 'personal';
      var was = { id: n.id, folder: 'deleted', from: n.from, sel: S.sel, show: S.show };
      ctx.set(function (st) {
        n.folder = to;
        var rest = inList('deleted');
        st.sel = rest.length ? rest[0].id : 0;
        if (!rest.length) st.show = 'list';
      });
      toast(fill(T.recovered, { f: T.folder[to] }), was);
      later(inList('deleted').length ? 'note-recover' : 'note-search');
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      ctx.set(function (st) {
        if (u.note) st.notes.splice(Math.min(u.index, st.notes.length), 0, u.note);
        else {
          var n = find(u.id);
          if (n) {
            n.folder = u.folder;
            n.from = u.from;
          }
        }
        st.sel = u.sel;
        st.show = u.show;
        st.toast = null;
        st.undo = null;
      });
      later('row-' + (u.note ? u.note.id : u.id));
    }
    // The drawing's own undo and redo (a text field keeps its own).
    function record(n, before) {
      n.u = n.u.concat([before]).slice(-40);
      n.r = [];
      n.at = [0, 9, 41];
      n.fresh = false;
    }
    function undoInk() {
      var n = find(S.sel);
      if (!n || !n.u.length || n.folder === 'deleted') return;
      ctx.set(function () {
        n.r = n.r.concat([n.strokes]);
        n.strokes = n.u[n.u.length - 1];
        n.u = n.u.slice(0, -1);
      });
    }
    function redoInk() {
      var n = find(S.sel);
      if (!n || !n.r.length || n.folder === 'deleted') return;
      ctx.set(function () {
        n.u = n.u.concat([n.strokes]);
        n.strokes = n.r[n.r.length - 1];
        n.r = n.r.slice(0, -1);
      });
    }
    function share(kind) {
      var n = find(S.sel);
      if (!n) return;
      var text = kind === 'link' ? T.copied : kind === 'send' ? fill(T.sentCopy, { t: titleOf(n) }) : T.exported;
      toast(text);
      later('note-share');
    }

    /* ---- the sidebar ---- */
    var side = tk.sidebar({
      title: T.app,
      label: T.folders,
      k: 'note-side',
      active: S.folder,
      groups: [
        {
          title: T.folders,
          items: FOLDERS.map(function (f) {
            var count = inList(f[0]).length;
            return {
              id: f[0],
              label: T.folder[f[0]],
              icon: f[1],
              badge: count ? { text: ctx.num(count), label: countText(count) } : null
            };
          })
        }
      ],
      onPick: function (id) {
        ctx.set(function (st) {
          dropEmpty(st, 0);
          var first = inList(id)[0];
          st.folder = id;
          st.sel = first ? first.id : 0;
          st.show = 'list';
          st.q = '';
          st.pop = null;
        });
      },
      onClose: function () {
        ctx.set({ side: false });
        later('tb-side-key');
      }
    });

    /* ---- the list ---- */
    var list = shown();
    var search = ctx.app.search(
      S.q,
      function (v) {
        ctx.set({ q: v });
      },
      { label: T.search, placeholder: T.search, k: 'note-search' }
    );
    var listBody = [el('div', 'tn-search')];
    listBody[0].appendChild(search);
    if (S.folder === 'deleted') listBody.push(el('p', 'tn-hint', fill(T.deletedHint, { n: ctx.num(30) })));

    function thumb(n) {
      var box = el('span', 'tn-thumb');
      box.setAttribute('aria-hidden', 'true');
      var svg = svgEl('svg');
      svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH);
      n.strokes.forEach(function (s) {
        svg.appendChild(strokePath(s));
      });
      box.appendChild(svg);
      return box;
    }
    function row(n) {
      var wrap = el('div', 'tn-item' + (n.id === S.sel ? ' tn-item--on' : ''));
      var r = tk.row({
        k: 'row-' + n.id,
        title: titleOf(n),
        meta: metaText(n.at),
        sub: subOf(n),
        selected: n.id === S.sel,
        run: function () {
          open(n.id);
        }
      });
      r.classList.add('tn-row');
      var end = el('span', 'tn-end');
      if (n.strokes.length) {
        end.appendChild(thumb(n));
        end.appendChild(el('span', 'tn-sr', T.hasDrawing));
      }
      r.appendChild(end);
      wrap.appendChild(r);
      if (n.folder !== 'deleted') {
        var pin = el('button', 'tn-pin');
        pin.type = 'button';
        pin.setAttribute('data-k', 'pin-' + n.id);
        pin.setAttribute('aria-pressed', String(!!n.pinned));
        pin.setAttribute('aria-label', fill(n.pinned ? T.unpinRow : T.pinRow, { t: titleOf(n) }));
        pin.title = n.pinned ? T.unpin : T.pin;
        pin.appendChild(icon(PIN));
        pin.addEventListener('click', function () {
          togglePin(n.id);
        });
        wrap.appendChild(pin);
      }
      return wrap;
    }
    if (list.length) {
      var items = [];
      var pinned =
        S.folder !== 'deleted'
          ? list.filter(function (x) {
              return x.pinned;
            })
          : [];
      if (pinned.length) {
        items.push(el('p', 'tn-group', T.pinned));
        pinned.forEach(function (n) {
          items.push(row(n));
        });
        if (pinned.length < list.length) items.push(el('p', 'tn-group', T.others));
      }
      list.forEach(function (n) {
        if (pinned.indexOf(n) === -1) items.push(row(n));
      });
      listBody.push(tk.rows(items, { label: T.list }));
    } else {
      var empty = el('div', 'tn-empty');
      empty.appendChild(el('p', 'tn-empty-title', S.q.trim() ? fill(T.noMatch, { q: S.q.trim() }) : T.none));
      if (!S.q.trim()) empty.appendChild(el('p', 'tn-empty-hint', T.noneHint));
      listBody.push(empty);
    }
    // The list's foot: how many, and the identity's own button for a new note.
    var foot = el('div', 'tn-foot');
    foot.appendChild(el('span', 'tn-count', countText(list.length)));
    var bigNew = ctx.button(T.newNote);
    bigNew.setAttribute('data-k', 'note-new-big');
    bigNew.classList.add('tn-new');
    bigNew.addEventListener('click', newNote);
    foot.appendChild(bigNew);

    var listPane = tk.pane({
      title: T.folder[S.folder],
      large: true,
      k: 'note-list',
      label: T.list,
      lead: S.side
        ? []
        : [
            tk.sideKey(false, function () {
              ctx.set({ side: true });
              later('side-' + S.folder);
            })
          ],
      actions: [{ label: T.newNote, icon: 'pencil', k: 'note-new', keys: mod + ' N', run: newNote }],
      body: listBody,
      foot: foot
    });

    /* ---- the open note ---- */
    var n = find(S.sel);
    var has = !!(n && inFolder(n, S.folder));
    var locked = has && n.folder === 'deleted';
    var detailBody;
    var tools = null;
    if (has) {
      var article = el('article', 'tn-article');
      article.appendChild(el('p', 'tn-when', whenText(n.at)));
      if (locked) {
        var ro = el('p', 'tn-hint tn-hint--note', T.readOnly);
        article.appendChild(ro);
      }
      var title = el('input', 'tn-title');
      title.type = 'text';
      title.value = titleText(n);
      title.placeholder = T.titleHint;
      title.setAttribute('aria-label', T.titleLabel);
      title.setAttribute('data-k', 'note-title');
      title.autocomplete = 'off';
      title.readOnly = locked;
      title.addEventListener('input', function () {
        var x = find(n.id);
        if (!x) return;
        x.title = title.value;
        x.at = [0, 9, 41];
        x.fresh = x.fresh && !title.value.trim();
        ctx.keep({ notes: S.notes });
        liveRow(x);
      });
      title.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          later('note-body');
        }
      });
      article.appendChild(title);

      var area = el('textarea', 'tn-body');
      area.value = bodyText(n);
      area.placeholder = T.bodyHint;
      area.setAttribute('aria-label', T.bodyLabel);
      area.setAttribute('data-k', 'note-body');
      area.rows = Math.max(3, area.value.split('\n').length + 1);
      area.readOnly = locked;
      area.addEventListener('input', function () {
        var x = find(n.id);
        if (!x) return;
        x.body = area.value;
        x.at = [0, 9, 41];
        x.fresh = x.fresh && !area.value.trim();
        area.rows = Math.max(3, area.value.split('\n').length + 1);
        ctx.keep({ notes: S.notes });
        liveRow(x);
      });
      article.appendChild(area);
      // A deleted note shows its drawing, if it has one, but takes no new lines.
      if (!locked || n.strokes.length) article.appendChild(canvas(n, locked));
      detailBody = [article];
      if (!locked) tools = toolbar(n);
    } else {
      var pick = el('div', 'tn-pick');
      pick.appendChild(el('p', null, T.pick));
      detailBody = [pick];
    }

    // While a title or the text is typed, its row in the list follows (without a redraw).
    function liveRow(x) {
      var rowNode = screen.querySelector('[data-k="row-' + x.id + '"]');
      if (!rowNode) return;
      var t = rowNode.querySelector('.tb-row-title');
      var s = rowNode.querySelector('.tb-row-sub');
      var m = rowNode.querySelector('.tb-row-meta');
      if (t) t.textContent = titleOf(x);
      if (s) s.textContent = subOf(x);
      if (m) m.textContent = metaText(x.at);
    }

    /* ---- the drawing: the pointer draws, the eraser takes away the lines it touches ---- */
    function canvas(note, ro) {
      var box = el('div', 'tn-ink');
      box.setAttribute('data-k', 'note-ink');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', T.drawing);
      box.setAttribute('data-tool', S.tool);
      if (ro) box.setAttribute('data-locked', 'true');
      else box.tabIndex = 0;
      var svg = svgEl('svg');
      svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH);
      svg.setAttribute('aria-hidden', 'true');
      var g = svgEl('g');
      note.strokes.forEach(function (s) {
        g.appendChild(strokePath(s));
      });
      svg.appendChild(g);
      var live = null;
      // A stroke under way when the example is drawn again (a toast fading) goes on in the new drawing.
      if (S.ink && !S.ink.erase && S.ink.note === note.id) {
        live = strokePath(inkStroke(S.ink));
        live.classList.add('tn-live');
        g.appendChild(live);
      }
      box.appendChild(svg);
      if (!note.strokes.length && !S.ink) box.appendChild(el('p', 'tn-ink-hint', T.emptyInk));
      if (ro) return box;

      function inkStroke(ink) {
        return {
          id: 0,
          tool: ink.tool,
          color: ink.color,
          w: ink.tool === 'marker' ? MARKER_W : penWidth(ink.ps),
          pts: ink.pts
        };
      }
      function point(e) {
        var r = svg.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        return [r1(((e.clientX - r.left) * VW) / r.width), r1(((e.clientY - r.top) * VH) / r.height)];
      }
      function eraseAt(ink, p) {
        var x = find(ink.note);
        if (!x || !p) return;
        var gone = x.strokes.filter(function (s) {
          return touches(s, p);
        });
        if (!gone.length) return;
        x.strokes = x.strokes.filter(function (s) {
          return gone.indexOf(s) === -1;
        });
        gone.forEach(function (s) {
          var node = g.querySelector('[data-id="' + s.id + '"]');
          if (node) node.remove();
        });
        ink.hit = true;
      }
      function add(ink, ev) {
        var p = point(ev);
        if (!p) return;
        if (ink.erase) return eraseAt(ink, p);
        var last = ink.pts[ink.pts.length - 1];
        var dx = p[0] - last[0];
        var dy = p[1] - last[1];
        if (dx * dx + dy * dy < 2.25) return;
        ink.pts.push(p);
        if (ink.pen && ev.pressure > 0) ink.ps.push(ev.pressure);
      }
      function finish(e) {
        var ink = S.ink;
        if (!ink || ink.pid !== e.pointerId) return;
        var x = find(ink.note);
        if (!x) return ctx.keep({ ink: null });
        if (ink.erase) {
          if (!ink.hit) return ctx.keep({ ink: null });
          ctx.set(function (st) {
            record(x, ink.before);
            st.ink = null;
          });
          return;
        }
        var stroke = inkStroke(ink);
        stroke.id = S.seq;
        stroke.pts = simplify(ink.pts, 0.8);
        ctx.set(function (st) {
          st.seq += 1;
          record(x, x.strokes);
          x.strokes = x.strokes.concat([stroke]);
          st.ink = null;
        });
      }
      svg.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        var p = point(e);
        if (!p) return;
        e.preventDefault();
        box.focus({ preventScroll: true });
        try {
          svg.setPointerCapture(e.pointerId);
        } catch (err) {
          /* a pointer the page no longer has */
        }
        var hint = box.querySelector('.tn-ink-hint');
        if (hint) hint.remove();
        if (S.tool === 'eraser') {
          var er = { pid: e.pointerId, note: note.id, erase: true, before: note.strokes, hit: false };
          ctx.keep({ ink: er, pop: null });
          eraseAt(er, p);
          return;
        }
        var ink = {
          pid: e.pointerId,
          note: note.id,
          tool: S.tool,
          color: S.color,
          pts: [p],
          ps: [],
          pen: e.pointerType === 'pen'
        };
        if (ink.pen && e.pressure > 0) ink.ps.push(e.pressure);
        ctx.keep({ ink: ink });
        if (live) live.remove();
        live = strokePath(inkStroke(ink));
        live.classList.add('tn-live');
        g.appendChild(live);
      });
      svg.addEventListener('pointermove', function (e) {
        var ink = S.ink;
        if (!ink || ink.pid !== e.pointerId || ink.note !== note.id) return;
        var evs = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
        (evs.length ? evs : [e]).forEach(function (ev) {
          add(ink, ev);
        });
        if (ink.erase) return;
        if (!live) {
          live = strokePath(inkStroke(ink));
          live.classList.add('tn-live');
          g.appendChild(live);
        }
        live.setAttribute('d', pathD(ink.pts));
        if (ink.tool !== 'marker') live.style.strokeWidth = String(penWidth(ink.ps));
      });
      svg.addEventListener('pointerup', finish);
      svg.addEventListener('pointercancel', finish);
      return box;
    }

    /* ---- the floating toolbar: the pencil's tools, the colours, undo and redo ---- */
    function toolbar(note) {
      function tool(name, glyphName) {
        return {
          label: T[name],
          icon: glyphName,
          k: 'tool-' + name,
          pressed: S.tool === name,
          run: function () {
            ctx.set({ tool: name });
          }
        };
      }
      var swatches = COLORS.map(function (c) {
        // A node as the icon: the kit then gives the key its name for a screen reader instead of writing it on it.
        var dot = el('span', 'tn-swatch');
        dot.setAttribute('aria-hidden', 'true');
        return {
          label: T.colors[c],
          icon: dot,
          swatch: INK[c],
          k: 'color-' + c,
          pressed: S.color === c,
          run: function () {
            ctx.set({ color: c, tool: S.tool === 'eraser' ? 'pen' : S.tool });
          }
        };
      });
      return tk.toolbar(
        [tool('pen', 'pencil'), tool('marker', 'marker'), tool('eraser', 'eraser'), '-'].concat(swatches).concat([
          '-',
          {
            label: T.undo,
            icon: 'undo',
            k: 'tool-undo',
            keys: mod + ' Z',
            disabled: !note.u.length,
            run: undoInk
          },
          {
            label: T.redo,
            icon: 'redo',
            k: 'tool-redo',
            keys: mod + ' ' + shift + ' Z',
            disabled: !note.r.length,
            run: redoInk
          }
        ]),
        { label: T.tools, k: 'note-tools', className: 'tn-tools' }
      );
    }

    var actions = [];
    if (has && !locked)
      actions = [
        {
          label: n.pinned ? T.unpin : T.pin,
          icon: icon(PIN),
          k: 'note-pin',
          keys: mod + ' ' + shift + ' P',
          pressed: !!n.pinned,
          run: function () {
            togglePin(n.id);
          }
        },
        {
          label: T.share,
          icon: 'share',
          k: 'note-share',
          expanded: S.pop === 'share',
          run: function () {
            ctx.set({ pop: S.pop === 'share' ? null : 'share', keys: false });
          }
        },
        {
          label: T.del,
          icon: 'trash',
          k: 'note-delete',
          keys: mod + ' ⌫',
          tone: 'danger',
          run: function () {
            remove(n.id);
          }
        }
      ];
    else if (locked)
      actions = [
        {
          label: T.recover,
          text: true,
          k: 'note-recover',
          run: function () {
            recover(n.id);
          }
        },
        {
          label: T.erase,
          icon: 'trash',
          k: 'note-erase',
          tone: 'danger',
          run: function () {
            remove(n.id);
          }
        }
      ];
    actions.push({
      label: T.keys,
      icon: 'keyboard',
      k: 'note-keys',
      keys: mod + ' /',
      run: function () {
        ctx.set({ keys: true, pop: null });
      }
    });

    var detailPane = tk.pane({
      k: 'note-detail',
      label: T.note,
      className: 'tn-detail',
      back: {
        label: T.folder[S.folder],
        k: 'note-back',
        run: function () {
          ctx.set({ show: 'list', pop: null });
          later(S.sel ? 'row-' + S.sel : 'note-search');
        }
      },
      actions: actions,
      body: detailBody
    });
    if (tools) detailPane.appendChild(tools);

    var screen = tk.screen({
      side: side,
      sideOpen: S.side,
      list: listPane,
      detail: detailPane,
      show: S.show,
      label: T.app
    });

    /* ---- overlays ---- */
    if (S.pop === 'share' && has && !locked) {
      var menu = el('ul', 'tn-menu');
      [
        ['link', T.copyLink, 'share'],
        ['send', T.sendCopy, 'send'],
        ['pdf', T.exportPdf, 'draft']
      ].forEach(function (it) {
        var li = el('li');
        var b = el('button', 'tb-key tb-key--text tn-menu-item');
        b.type = 'button';
        b.setAttribute('data-k', 'share-' + it[0]);
        b.appendChild(tk.glyph(it[2]));
        b.appendChild(el('span', null, it[1]));
        b.addEventListener('click', function () {
          share(it[0]);
        });
        li.appendChild(b);
        menu.appendChild(li);
      });
      tk.popover(menu, {
        title: T.shareTitle,
        k: 'share-pop',
        side: 'end',
        top: 64,
        inset: 96,
        width: 260,
        onClose: function () {
          ctx.set({ pop: null });
          later('note-share');
        }
      }).forEach(function (x) {
        screen.appendChild(x);
      });
    }
    if (S.keys) {
      var K = T.shortcut;
      tk.keys(
        [
          {
            title: T.groups.notes,
            items: [
              { label: K.newNote, keys: [mod, 'N'] },
              { label: K.pin, keys: [mod, shift, 'P'] },
              { label: K.del, keys: [mod, '⌫'] }
            ]
          },
          {
            title: T.groups.draw,
            items: [
              { label: K.undo, keys: [mod, 'Z'] },
              { label: K.redo, keys: [mod, shift, 'Z'] }
            ]
          },
          {
            title: T.groups.view,
            items: [
              { label: K.search, keys: [mod, 'F'] },
              { label: K.keys, keys: [mod, '/'] }
            ]
          }
        ],
        {
          k: 'note-keys-panel',
          onClose: function () {
            ctx.set({ keys: false });
            later('note-keys');
          }
        }
      ).forEach(function (x) {
        screen.appendChild(x);
      });
    }
    if (S.toast) {
      var t = ctx.alert('toast', S.toast.text);
      t.classList.add('tn-toast');
      if (S.undo) {
        var u = el('button', 'hw-toast-action', T.undo);
        u.type = 'button';
        u.setAttribute('data-k', 'note-undo');
        u.addEventListener('click', undo);
        t.appendChild(u);
      }
      screen.appendChild(t);
    }

    // The keyboard: ⌘ shortcuts anywhere in the app; Esc closes what is open (the kit's boxes close themselves).
    tk.onKeys(screen, {
      'mod+n': newNote,
      'mod+shift+p': function () {
        if (has && !locked) togglePin(n.id);
      },
      'mod+f': function () {
        ctx.set({ show: 'list', pop: null, keys: false });
        later('note-search');
      },
      'mod+/': function () {
        ctx.set({ keys: !S.keys, pop: null });
      }
    });
    // Undo, redo and delete belong to a text field while one is being typed in: only elsewhere are they the note's.
    screen.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || !(e.metaKey || e.ctrlKey) || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || S.pop || S.keys) return;
      var key = String(e.key).toLowerCase();
      if (key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redoInk();
        else undoInk();
      } else if (key === 'y' && !e.shiftKey) {
        e.preventDefault();
        redoInk();
      } else if (key === 'backspace' && !e.shiftKey && has) {
        e.preventDefault();
        remove(n.id);
      }
    });

    // The status bar's date in the identity's digits (the sample is written with Arabic-Indic ones).
    var barDate = String(T.date).replace(/[\u0660-\u0669]/g, function (d) {
      return ctx.num(d.charCodeAt(0) - 0x660);
    });
    return tk.frame({ screen: screen, label: T.app, date: barDate });
  }

  var CSS = [
    // The list: search, the deleted folder's note, the groups, the rows with their picture and pin key, the foot.
    '.tn-search { padding: 0 14px 8px; }',
    '.tn-search > * { margin: 0; }',
    '.tn-hint { margin: 0 14px 8px; padding: 8px 12px; border-radius: var(--radius-md, 10px); background: color-mix(in srgb, var(--color-warning) 14%, transparent); font-size: 13px; line-height: 1.5; color: var(--color-on-surface); }',
    '.tn-hint--note { margin: 0; text-align: center; }',
    '.tn-group { padding: 10px 12px 4px; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.tn-item { position: relative; }',
    '.tn-row { min-block-size: 88px; }',
    '.tn-end { flex: none; display: grid; justify-items: center; inline-size: 44px; }',
    '.tn-thumb { display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: 8px; overflow: hidden; background: var(--color-background); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-border) 80%, transparent); }',
    '.tn-thumb svg { inline-size: 36px; block-size: 23px; }',
    '.tn-thumb path { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.2px !important; vector-effect: non-scaling-stroke; }',
    '.tn-thumb path[data-tool="marker"] { stroke-width: 3.5px !important; opacity: 0.4; }',
    '.tn-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.tn-pin { position: absolute; inset-block-end: 8px; inset-inline-end: 20px; display: grid; place-items: center; inline-size: 28px; block-size: 28px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--color-muted-text); opacity: 0; }',
    '.tn-pin .tb-glyph { inline-size: 18px; block-size: 18px; }',
    '.tn-pin:hover { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.tn-item:hover .tn-pin, .tn-item:focus-within .tn-pin, .tn-pin[aria-pressed="true"] { opacity: 1; }',
    '.tn-pin[aria-pressed="true"] { color: var(--color-accent-text); }',
    '.tn-pin[aria-pressed="true"] path { fill: currentColor; fill-opacity: 0.25; }',
    '.tn-item--on .tn-pin, .tn-item--on .tn-pin[aria-pressed="true"] { color: var(--color-on-primary); }',
    '.md-screen .tn-item--on .tn-pin { color: var(--md-on-sc, var(--color-on-primary)); }',
    '@media (hover: none) { .tn-pin { opacity: 1; } }',
    '.tn-empty, .tn-pick { display: grid; place-content: center; gap: 6px; min-block-size: 60%; padding: 40px 24px; text-align: center; color: var(--color-muted-text); }',
    '.tn-pick { min-block-size: 100%; font-size: 18px; }',
    '.tn-empty-title { font-weight: 600; color: var(--color-on-surface); }',
    '.tn-empty-hint { font-size: 14px; }',
    '.tn-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }',
    '.tn-count { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.tn-new { margin: 0; }',
    // The note: its date, title and text, and the drawing area (dotted paper).
    '.tn-detail { position: relative; }',
    '.tn-article { display: grid; gap: 10px; max-inline-size: 760px; margin-inline: auto; padding: 4px 32px 112px; }',
    '.tn-when { text-align: center; font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.tn-title, .tn-body { inline-size: 100%; box-sizing: border-box; margin: 0; padding: 2px 0; border: 0; border-radius: 6px; background: transparent; color: var(--color-on-surface); }',
    '.tn-title { font: 700 28px/1.3 var(--font-heading); }',
    '.tn-body { min-block-size: 80px; resize: none; field-sizing: content; font: 17px/1.7 var(--font-body); }',
    '.tn-title::placeholder, .tn-body::placeholder { color: var(--color-muted-text); opacity: 1; }',
    '.tn-title:focus, .tn-body:focus { outline: none; }',
    '.tn-title:focus-visible, .tn-body:focus-visible { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 35%, transparent); }',
    '.tn-ink { position: relative; margin-block-start: 6px; border-radius: var(--radius-md, 12px); background-color: color-mix(in srgb, var(--color-surface) 55%, var(--color-background)); background-image: radial-gradient(circle, color-mix(in srgb, var(--color-border) 90%, transparent) 1px, transparent 1.4px); background-size: 20px 20px; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent); }',
    '.tn-ink:focus { outline: none; }',
    '.tn-ink:focus-visible { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent), 0 0 0 3px color-mix(in srgb, var(--color-primary) 45%, transparent); }',
    '.tn-ink svg { display: block; inline-size: 100%; block-size: auto; aspect-ratio: 8 / 5; touch-action: none; cursor: crosshair; -webkit-user-select: none; user-select: none; }',
    '.tn-ink[data-tool="eraser"] svg { cursor: cell; }',
    '.tn-ink[data-locked] svg { touch-action: auto; cursor: default; }',
    '.tn-ink path { fill: none; stroke-linecap: round; stroke-linejoin: round; }',
    '.tn-ink path[data-tool="marker"] { opacity: 0.38; stroke-linecap: square; }',
    '.tn-ink-hint { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; padding: 16px; pointer-events: none; text-align: center; font-size: 15px; color: var(--color-muted-text); }',
    // The floating toolbar (the kit's), and its colour keys.
    '.tn-tools { max-inline-size: calc(100% - 24px); box-sizing: border-box; }',
    '.tn-swatch { display: none; }',
    // The share popover's list.
    '.tn-menu { display: grid; padding: 0 6px 4px; }',
    '.tn-menu-item { display: flex; align-items: center; justify-content: flex-start; gap: 12px; inline-size: 100%; border-radius: 10px; color: var(--color-on-surface); font-weight: 400; text-align: start; }',
    '.tn-menu-item .tb-glyph { color: var(--color-primary); }',
    // The toast, above the floating toolbar.
    '.tn-toast { position: absolute; z-index: 80; inset-block-end: calc(var(--dv-bottom) + 84px); inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 14px; max-inline-size: calc(100% - 32px); }',
    '.scene[dir="rtl"] .tn-toast { translate: 50% 0; }',
    // A narrow window: a smaller toolbar, a narrower note.
    '@container dv-screen (max-width: 640px) { .tn-article { padding-inline: 18px; } .tn-title { font-size: 24px; } .tn-tools { gap: 2px; padding: 4px 6px; } .tn-tools .tb-tool { min-inline-size: 32px; block-size: 36px; padding: 0 4px; } .tn-tools .tb-tools-gap { margin-inline: 2px; } .tn-toast { inset-block-end: 72px; } }'
  ].join('\n');

  H.scenes['tablet-notes'] = {
    css: CSS, // the tablet kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'tablet'
  };
})(typeof self !== 'undefined' ? self : this);
