/*
 * The email kit (catalog plan, phase 7, batch 3): one way to show an email as the people who get it see it. A mail
 * app that belongs to no company (the inbox, then the opened email), on a computer or in an iPhone (ctx.phone, from
 * scenes/devices.js), with the pictures shown or blocked, and a note on what makes the email work in Gmail, Outlook
 * and dark mode. The email itself is drawn with the same parts, sizes and spaces as the pack's ready files
 * (js/core/email.js): a 600px column, the brand at the top, one big heading, short paragraphs, the identity's key,
 * a box on the surface color, label and value rows, the footer with help, privacy, the address and (for marketing)
 * the unsubscribe link. Under 620px (a phone) the column narrows its sides, its heading gets smaller, its key fills
 * the width and two columns stack, as the ready files' media query does.
 * Browser: window.Hawiya.emailKit. Load scenes/devices.js first (loader.js, group «email»).
 * Not an example: an example calls emailKit.make(ctx) (ctx.email) and its styles come with the device frames'.
 *
 *   emailKit.start()  the view an example starts in, for its state's `em` key: { width: 'desk', images: true,
 *                     works: false, open: 'mail' }
 *   em.app({ title, file, mail: { from, address, initial, subject, pre, time, unread, attachment }, letter, overlay,
 *            mails })
 *                     the whole example: the view keys (computer or phone, pictures, «Works in»), the inbox (the
 *                     example's email first, then three of the kit's own) and the opened email with its header
 *                     (subject, sender and address, «to: me», time, reply and forward, and an attached file:
 *                     attachment { name, size, onOpen, k }). letter: the email (em.letter); mails: several emails of
 *                     the example instead of one ([{ id, mail, letter }], the one opened first has the id 'mail'; letter a node or
 *                     a function that draws it when it is opened);
 *                     overlay: nodes over the email (em.toast, an example's sheet). It reads and sets ctx.state.em:
 *                     the open email is 'mail' (the example's), 'o1'..'o3' (the kit's, a short plain email each) or
 *                     null (the inbox alone, on a narrow window or the phone). file: the ready file's name, said in
 *                     the «Works in» note.
 *   em.letter({ brand, blocks, foot })   the email's 600px column: the brand, the blocks, then em.foot(...)
 *   em.h1(text), em.h2(text), em.p(text | nodes, { muted, small, center }), em.gap('xs' | 'sm' | 'md' | 'lg' | 'xl')
 *   em.cta(label, { onClick, k })        the identity's key (.hw-btn), drawn as the ready files draw it
 *   em.link(label, { onClick, k })       a text link in the primary color
 *   em.box(nodes [, { center }])         a box on the surface color, with the border and the large corner
 *   em.code({ label, code, note, spaced, onCopy, copied, k })   a code to type or copy, big in the numbers' font
 *   em.pairs(rows: [[label, value]], { strong })   label and value rows; strong: the last row is the total
 *   em.items(lines: [{ label, qty, price, art, alt }], { pictures, qty, head })   the lines of an order or an
 *                     invoice: a picture (em.picture) and the quantity under the name, or a table with its head
 *   em.steps(labels, at)                 the order's steps as a bar (role list), done up to at
 *   em.picture({ art, alt, ratio, k })   a picture drawn in the identity's chart colors (art: 'majlis', 'blanket',
 *                     'dallah', 'bag', 'box', 'cup', 'qr'), or, while the pictures are blocked, the empty box and
 *                     its alt words, as a mail app shows a blocked picture
 *   em.perks(list: [[title, body]])      numbered rows
 *   em.offer({ title, body })            a band on the secondary color
 *   em.cols(nodes)                       two columns side by side (they stay side by side on a phone)
 *   em.foot({ marketing, onUnsub, k })   the footer: help, the links (the preferences and unsubscribe for marketing),
 *                     why the email came, the address and the registration number
 *   em.toast(text)                       a short message over the email (role status)
 *   em.money(n), em.digits(text)         an amount as ctx.money, and sample words whose digits follow the identity
 *   em.glyph(name)    the kit's glyphs: inbox, search, desk, phone, image, check, reply, forward, back, star, copy,
 *                     close, mail, lock, truck, spark
 *   em.text           the kit's own words in the preview language
 *
 * Sample words in both preview languages (TEXT). Text-only DOM, logical properties, only the identity's CSS
 * variables and the ones this kit sets.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      app: 'البريد',
      inbox: 'الوارد',
      search: 'ابحث في البريد',
      view: 'طريقة العرض',
      desk: 'كمبيوتر',
      phone: 'جوال',
      images: 'الصور',
      imagesOn: 'الصور ظاهرة',
      imagesOff: 'الصور محجوبة',
      works: 'يعمل في',
      worksTitle: 'لماذا تعمل هذه الرسالة في كل بريد',
      file: 'الملف الجاهز في الحزمة: {f}',
      to: 'إلى',
      me: 'أنا',
      reply: 'رد',
      forward: 'إعادة توجيه',
      back: 'الوارد',
      close: 'إغلاق',
      unread: 'غير مقروءة',
      blocked: 'صورة محجوبة',
      messages: 'الرسائل',
      checks: [
        ['Gmail', 'كل الأنماط مكتوبة على العناصر نفسها، فلا يضيع شيء حين يحذف Gmail كتلة الأنماط.'],
        ['Outlook ويندوز', 'الأعمدة جداول بعرض ثابت ٦٠٠ بكسل، والزر مرسوم بـ VML بلونه وزواياه.'],
        ['Apple Mail وiOS', 'يظهر خط الهوية، والوضع الداكن بألوان الهوية الداكنة.'],
        ['Outlook.com والجوال', 'ألوان داكنة لما يفرضه Outlook من وضع داكن، فلا يقلب ألوانك بنفسه.'],
        ['الجوال', 'عمود واحد، والزر بعرض الشاشة، والعنوان أصغر.'],
        ['الصور محجوبة', 'لكل صورة نص يصفها ولون خلفية، فالرسالة تُقرأ دونها.']
      ],
      foot: {
        help: 'تحتاج مساعدة؟ ردّ على هذه الرسالة أو تواصل معنا من صفحة المساعدة.',
        helpLink: 'مركز المساعدة',
        privacy: 'سياسة الخصوصية',
        prefs: 'تفضيلات الرسائل',
        unsubscribe: 'إلغاء الاشتراك',
        whyMarketing: 'وصلتك هذه الرسالة لأنك اشتركت في رسائل المتجر بالبريد sara@example.com.',
        whyService: 'رسالة خدمة عن حسابك أو طلبك، تصلك حتى لو ألغيت الرسائل التسويقية.',
        address: 'طريق الملك فهد، الرياض ١٢٢١٤ · السجل التجاري ١٠١٠٢٣٤٥٦٧'
      },
      others: [
        {
          from: 'فريق المشروع',
          initial: 'ف',
          tone: 3,
          subject: 'جدول اجتماع الأحد',
          pre: 'أرفقت لكم جدول الأعمال، ونبدأ الساعة ١٠ صباحًا.',
          time: 'أمس',
          body: [
            'مرحبًا جميعًا،',
            'أرفقت لكم جدول أعمال اجتماع الأحد. نبدأ الساعة ١٠ صباحًا في القاعة الكبيرة، ونراجع خطة الربع القادم.',
            'تحياتي، خالد'
          ]
        },
        {
          from: 'نورة',
          initial: 'ن',
          tone: 5,
          subject: 'صور الرحلة',
          pre: 'هذه صور العُلا، اختاري ما يعجبك للألبوم.',
          time: 'الخميس',
          body: ['هلا سارة،', 'هذه صور رحلة العُلا، اختاري ما يعجبك منها للألبوم وأرسليه لي قبل الأسبوع القادم.', 'نورة']
        },
        {
          from: 'البلدية',
          initial: 'ب',
          tone: 7,
          subject: 'تم تجديد الرخصة',
          pre: 'رخصة المحل سارية حتى نهاية العام القادم.',
          time: '١٢ نوفمبر',
          body: [
            'عميلنا العزيز،',
            'تم تجديد رخصة المحل، وهي سارية حتى نهاية العام القادم. لا حاجة لأي إجراء منك.',
            'مع التحية'
          ]
        }
      ]
    },
    en: {
      app: 'Mail',
      inbox: 'Inbox',
      search: 'Search mail',
      view: 'View',
      desk: 'Computer',
      phone: 'Phone',
      images: 'Pictures',
      imagesOn: 'Pictures shown',
      imagesOff: 'Pictures blocked',
      works: 'Works in',
      worksTitle: 'Why this email works in every inbox',
      file: 'The ready file in the pack: {f}',
      to: 'To',
      me: 'me',
      reply: 'Reply',
      forward: 'Forward',
      back: 'Inbox',
      close: 'Close',
      unread: 'Unread',
      blocked: 'Blocked picture',
      messages: 'Messages',
      checks: [
        ['Gmail', 'Every style is written on the element itself, so nothing is lost when Gmail drops the style block.'],
        [
          'Outlook for Windows',
          'The columns are tables with a fixed 600px width, and the key is drawn in VML with its color and corners.'
        ],
        ['Apple Mail and iOS', "The identity's font shows, and dark mode uses the identity's dark colors."],
        [
          'Outlook.com and mobile',
          'Dark colors for the dark mode Outlook forces, so it does not flip your colors itself.'
        ],
        ['Phone', 'One column, a full-width key and a smaller heading.'],
        [
          'Pictures blocked',
          'Each picture has words that describe it and a background color, so the email reads without them.'
        ]
      ],
      foot: {
        help: 'Need help? Reply to this email or reach us from the help page.',
        helpLink: 'Help center',
        privacy: 'Privacy policy',
        prefs: 'Email preferences',
        unsubscribe: 'Unsubscribe',
        whyMarketing: "You got this email because you signed up for the store's emails as sara@example.com.",
        whyService: 'A service email about your account or order: you get it even if you unsubscribe from marketing.',
        address: 'King Fahd Road, Riyadh 12214 · CR 1010234567'
      },
      others: [
        {
          from: 'Project team',
          initial: 'P',
          tone: 3,
          subject: 'Sunday meeting agenda',
          pre: 'The agenda is attached; we start at 10 am.',
          time: 'Yesterday',
          body: [
            'Hello all,',
            "The agenda for Sunday's meeting is attached. We start at 10 am in the main room and go over next quarter's plan.",
            'Best, Khalid'
          ]
        },
        {
          from: 'Noura',
          initial: 'N',
          tone: 5,
          subject: 'Trip photos',
          pre: 'Here are the AlUla photos, pick the ones you like for the album.',
          time: 'Thursday',
          body: [
            'Hi Sara,',
            'Here are the photos from AlUla. Pick the ones you like for the album and send them to me before next week.',
            'Noura'
          ]
        },
        {
          from: 'Municipality',
          initial: 'M',
          tone: 7,
          subject: 'Your license is renewed',
          pre: 'The shop license is valid until the end of next year.',
          time: 'Nov 12',
          body: [
            'Dear customer,',
            'The shop license is renewed and valid until the end of next year. You need to do nothing.',
            'Regards'
          ]
        }
      ]
    }
  };

  var GLYPHS = {
    inbox: ['M3 13h5l2 3h4l2-3h5', 'M5 5h14l2 8v6H3v-6z'],
    search: ['M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z', 'M20 20l-4-4'],
    desk: ['M3 5h18v11H3z', 'M9 20h6', 'M12 16v4'],
    phone: ['M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M11 18h2'],
    image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 2-2 5 5', 'M15 9h.01'],
    check: ['M5 12l4 4L19 6'],
    reply: ['M10 8L5 12l5 4', 'M5 12h9a5 5 0 0 1 5 5v1'],
    forward: ['M14 8l5 4-5 4', 'M19 12h-9a5 5 0 0 0-5 5v1'],
    back: ['M15 5l-7 7 7 7'],
    star: ['M12 4l2.4 5 5.6.8-4 3.9 1 5.5L12 16.6 7 19.2l1-5.5-4-3.9 5.6-.8z'],
    copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
    close: ['M6 6l12 12', 'M18 6L6 18'],
    mail: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
    clip: ['M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7'],
    lock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 8 0v3'],
    truck: ['M3 6h11v10H3z', 'M14 10h4l3 3v3h-7', 'M7 18a1.5 1.5 0 1 0 0 .01', 'M17 18a1.5 1.5 0 1 0 0 .01'],
    spark: ['M12 3v5', 'M12 16v5', 'M3 12h5', 'M16 12h5', 'M6 6l3 3', 'M15 15l3 3', 'M18 6l-3 3', 'M9 15l-3 3']
  };
  // Glyphs that point the reading way: mirrored in right-to-left.
  var MIRROR = { reply: true, forward: true, back: true };

  // The pictures: shapes in a 100 × 60 box (100 × 100 for the square ones), each with a color: 'bg' the surface,
  // 'ink' the text, '1'..'8' the chart colors. [kind, color, ...numbers]: r x y w h radius, c cx cy r.
  var ART = {
    majlis: {
      box: [100, 54],
      shapes: [
        ['r', '1', 0, 0, 100, 54, 0],
        ['r', '2', 0, 36, 100, 18, 0],
        ['c', '4', 78, 16, 7],
        ['r', '3', 14, 26, 56, 16, 4],
        ['r', '5', 18, 20, 14, 10, 3],
        ['r', '6', 52, 20, 14, 10, 3],
        ['r', '7', 36, 21, 13, 9, 3],
        ['r', 'ink', 74, 24, 1.5, 20, 0],
        ['r', '8', 66, 42, 20, 3, 1.5]
      ]
    },
    blanket: {
      box: [100, 100],
      shapes: [
        ['r', '2', 0, 0, 100, 100, 0],
        ['r', '4', 18, 30, 64, 44, 8],
        ['r', '1', 18, 44, 64, 6, 0],
        ['r', '1', 18, 58, 64, 6, 0],
        ['r', '6', 30, 22, 40, 12, 6]
      ]
    },
    dallah: {
      box: [100, 100],
      shapes: [
        ['r', '3', 0, 0, 100, 100, 0],
        ['c', '4', 50, 62, 20],
        ['r', '4', 44, 26, 12, 22, 4],
        ['c', '6', 50, 24, 5],
        ['r', '6', 64, 50, 22, 5, 2.5],
        ['r', '2', 30, 80, 40, 6, 3]
      ]
    },
    bag: {
      box: [100, 100],
      shapes: [
        ['r', '5', 0, 0, 100, 100, 0],
        ['r', '1', 26, 36, 48, 44, 6],
        ['r', '7', 38, 22, 24, 20, 10],
        ['r', '5', 42, 26, 16, 14, 7]
      ]
    },
    box: {
      box: [100, 100],
      shapes: [
        ['r', '6', 0, 0, 100, 100, 0],
        ['r', '2', 22, 34, 56, 42, 4],
        ['r', '4', 22, 34, 56, 10, 4],
        ['r', '8', 46, 34, 8, 42, 0]
      ]
    },
    cup: {
      box: [100, 100],
      shapes: [
        ['r', '4', 0, 0, 100, 100, 0],
        ['r', '2', 30, 32, 36, 44, 8],
        ['c', '2', 70, 50, 9],
        ['c', '4', 70, 50, 4],
        ['r', '1', 24, 76, 52, 5, 2.5]
      ]
    }
  };

  function start() {
    return { width: 'desk', images: true, works: false, open: 'mail' };
  }

  function make(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }
    function key(n, k) {
      if (k) n.setAttribute('data-k', k);
      return n;
    }
    function button(cls, text, k) {
      var b = key(el('button', cls, text), k);
      b.type = 'button';
      return b;
    }
    function append(box, nodes) {
      (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) {
        if (n == null) return;
        box.appendChild(typeof n === 'string' ? document.createTextNode(n) : n);
      });
      return box;
    }
    function fill(s, v) {
      return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
        return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
      });
    }
    // Sample words with digits follow the identity's digits.
    function digits(s) {
      return String(s).replace(/[0-9٠-٩]/g, function (d) {
        var c = d.charCodeAt(0);
        return ctx.num(c >= 0x660 ? c - 0x660 : +d);
      });
    }
    function money(n) {
      return typeof ctx.money === 'function' ? ctx.money(n) : el('bdi', 'hw-money', ctx.num(n));
    }
    function glyph(name) {
      var span = el('span', 'em-glyph');
      span.setAttribute('aria-hidden', 'true');
      if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      (GLYPHS[name] || GLYPHS.mail).forEach(function (d) {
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
    function view() {
      var v = ctx.state.em || start();
      return {
        width: v.width === 'phone' ? 'phone' : 'desk',
        images: v.images !== false,
        works: !!v.works,
        open: v.open === undefined ? 'mail' : v.open
      };
    }
    function setView(patch) {
      ctx.set(function (st) {
        var v = st.em || start();
        var next = {};
        Object.keys(v).forEach(function (x) {
          next[x] = v[x];
        });
        Object.keys(patch).forEach(function (x) {
          next[x] = patch[x];
        });
        st.em = next;
      });
    }

    /* ---------- the email's parts ---------- */

    function h1(text) {
      return el('h1', 'em-h1', digits(text));
    }
    function h2(text) {
      return el('h2', 'em-h2', digits(text));
    }
    function p(content, o) {
      o = o || {};
      var n = el(
        'p',
        'em-p' + (o.muted ? ' em-muted' : '') + (o.small ? ' em-small' : '') + (o.center ? ' em-center' : '')
      );
      if (typeof content === 'string') n.textContent = digits(content);
      else append(n, content);
      return n;
    }
    function gap(size) {
      var n = el('div', 'em-gap em-gap--' + (size || 'md'));
      n.setAttribute('aria-hidden', 'true');
      return n;
    }
    function cta(label, o) {
      o = o || {};
      var wrap = el('div', 'em-cta-row');
      var b = button('hw-btn em-cta', digits(label), o.k);
      if (o.onClick) b.addEventListener('click', o.onClick);
      wrap.appendChild(b);
      return wrap;
    }
    function link(label, o) {
      o = o || {};
      var b = button('em-link', digits(label), o.k);
      if (o.onClick) b.addEventListener('click', o.onClick);
      return b;
    }
    function box(nodes, o) {
      o = o || {};
      return append(el('div', 'em-box' + (o.center ? ' em-center' : '')), nodes);
    }
    function code(o) {
      var nodes = [];
      if (o.label) nodes.push(p(o.label, { muted: true, small: true, center: true }));
      var c = el('p', 'em-code' + (o.spaced ? ' em-code--spaced' : ''), o.spaced ? digitsLtr(o.code) : o.code);
      c.setAttribute('dir', 'ltr');
      nodes.push(c);
      if (o.note) nodes.push(p(o.note, { muted: true, small: true, center: true }));
      if (o.onCopy) {
        var b = button('em-copy', null, o.k);
        b.appendChild(glyph(o.copied ? 'check' : 'copy'));
        b.appendChild(el('span', null, o.copied ? o.copied : o.copyLabel || ''));
        b.setAttribute('aria-live', 'polite');
        b.addEventListener('click', o.onCopy);
        var row = el('div', 'em-copy-row');
        row.appendChild(b);
        nodes.push(row);
      }
      return box(nodes, { center: true });
    }
    // A code's digits in the identity's digits, kept left to right.
    function digitsLtr(s) {
      return digits(s);
    }
    function pairs(rows, o) {
      o = o || {};
      var dl = el('dl', 'em-pairs');
      rows.forEach(function (r, i) {
        var row = el('div', 'em-pair' + (o.strong && i === rows.length - 1 ? ' em-pair--strong' : ''));
        row.appendChild(el('dt', null, digits(r[0])));
        var dd = el('dd');
        if (r[1] && r[1].nodeType) dd.appendChild(r[1]);
        else dd.textContent = digits(r[1]);
        row.appendChild(dd);
        dl.appendChild(row);
      });
      return dl;
    }
    function picture(o) {
      var fig = el('div', 'em-pic' + (o.art === 'qr' ? ' em-pic--qr' : ''));
      fig.setAttribute('role', 'img');
      fig.setAttribute('aria-label', digits(o.alt));
      var a = ART[o.art];
      var art = el('div', 'em-pic-art');
      art.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg');
      if (o.art === 'qr') {
        svg.setAttribute('viewBox', '0 0 25 25');
        qrInto(svg);
      } else {
        svg.setAttribute('viewBox', '0 0 ' + a.box[0] + ' ' + a.box[1]);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        a.shapes.forEach(function (s) {
          var n;
          if (s[0] === 'c') {
            n = document.createElementNS(NS, 'circle');
            n.setAttribute('cx', s[2]);
            n.setAttribute('cy', s[3]);
            n.setAttribute('r', s[4]);
          } else {
            n = document.createElementNS(NS, 'rect');
            n.setAttribute('x', s[2]);
            n.setAttribute('y', s[3]);
            n.setAttribute('width', s[4]);
            n.setAttribute('height', s[5]);
            n.setAttribute('rx', s[6]);
          }
          n.setAttribute('class', 'em-a-' + s[1]);
          svg.appendChild(n);
        });
      }
      art.appendChild(svg);
      fig.appendChild(art);
      // A blocked picture: the empty box, a picture glyph and the alt words, as a mail app shows it.
      var off = el('div', 'em-pic-off');
      off.setAttribute('aria-hidden', 'true');
      off.appendChild(glyph('image'));
      off.appendChild(el('span', null, digits(o.alt)));
      fig.appendChild(off);
      if (o.ratio) fig.style.aspectRatio = o.ratio;
      return fig;
    }
    // A sample QR code: a fixed pattern with the three corner squares (not a real code).
    function qrInto(svg) {
      var seed = 7;
      function corner(x, y) {
        [
          [x, y, 7, 'ink'],
          [x + 1, y + 1, 5, 'bg'],
          [x + 2, y + 2, 3, 'ink']
        ].forEach(function (c) {
          var r = document.createElementNS(NS, 'rect');
          r.setAttribute('x', c[0]);
          r.setAttribute('y', c[1]);
          r.setAttribute('width', c[2]);
          r.setAttribute('height', c[2]);
          r.setAttribute('class', 'em-a-' + c[3]);
          svg.appendChild(r);
        });
      }
      var bg = document.createElementNS(NS, 'rect');
      bg.setAttribute('width', 25);
      bg.setAttribute('height', 25);
      bg.setAttribute('class', 'em-a-bg');
      svg.appendChild(bg);
      for (var y = 0; y < 25; y++) {
        for (var x = 0; x < 25; x++) {
          if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue;
          seed = (seed * 1103515245 + 12345) % 2147483648;
          if (seed % 7 < 3) continue;
          var r = document.createElementNS(NS, 'rect');
          r.setAttribute('x', x);
          r.setAttribute('y', y);
          r.setAttribute('width', 1);
          r.setAttribute('height', 1);
          r.setAttribute('class', 'em-a-ink');
          svg.appendChild(r);
        }
      }
      corner(0, 0);
      corner(18, 0);
      corner(0, 18);
    }
    function items(lines, o) {
      o = o || {};
      var list = el('div', 'em-items' + (o.pictures ? '' : ' em-items--table'));
      list.setAttribute('role', 'table');
      if (o.head) {
        var hr = el('div', 'em-item em-item--head');
        hr.setAttribute('role', 'row');
        o.head.forEach(function (h) {
          var c = el('span', 'em-cell', h);
          c.setAttribute('role', 'columnheader');
          hr.appendChild(c);
        });
        list.appendChild(hr);
      }
      lines.forEach(function (l) {
        var r = el('div', 'em-item');
        r.setAttribute('role', 'row');
        var name = el('div', 'em-cell em-item-name');
        name.setAttribute('role', 'cell');
        if (o.pictures) name.appendChild(picture({ art: l.art || 'bag', alt: l.alt || l.label }));
        var words = el('div', 'em-item-words');
        words.appendChild(el('strong', null, digits(l.label)));
        if (o.pictures) words.appendChild(el('span', 'em-muted em-small', (o.qty || '') + ': ' + ctx.num(l.qty)));
        name.appendChild(words);
        r.appendChild(name);
        if (!o.pictures) {
          var q = el('span', 'em-cell em-item-qty', ctx.num(l.qty));
          q.setAttribute('role', 'cell');
          r.appendChild(q);
          var each = el('span', 'em-cell em-item-each');
          each.setAttribute('role', 'cell');
          each.appendChild(money(l.price));
          r.appendChild(each);
        }
        var sum = el('span', 'em-cell em-item-sum');
        sum.setAttribute('role', 'cell');
        sum.appendChild(money(Math.round(l.qty * l.price * 100) / 100));
        r.appendChild(sum);
        list.appendChild(r);
      });
      return list;
    }
    function steps(labels, at) {
      var ol = el('ol', 'em-steps');
      labels.forEach(function (s, i) {
        var li = el('li', 'em-step' + (i <= at ? ' em-step--done' : ''));
        li.appendChild(el('span', 'em-step-bar'));
        li.appendChild(el('span', 'em-step-label', digits(s)));
        if (i === at) li.setAttribute('aria-current', 'step');
        ol.appendChild(li);
      });
      return ol;
    }
    function perks(list) {
      var ol = el('ol', 'em-perks');
      list.forEach(function (it, i) {
        var li = el('li', 'em-perk');
        li.appendChild(el('span', 'em-perk-n', ctx.num(i + 1))).setAttribute('aria-hidden', 'true');
        var w = el('div');
        w.appendChild(el('strong', null, digits(it[0])));
        w.appendChild(el('span', 'em-muted em-small', digits(it[1])));
        li.appendChild(w);
        ol.appendChild(li);
      });
      return ol;
    }
    function offer(o) {
      var n = el('div', 'em-offer');
      n.appendChild(el('strong', 'em-offer-title', digits(o.title)));
      n.appendChild(el('span', null, digits(o.body)));
      return n;
    }
    function cols(nodes) {
      return append(el('div', 'em-cols'), nodes);
    }
    function foot(o) {
      o = o || {};
      var F = T.foot;
      var f = el('footer', 'em-foot');
      f.appendChild(el('hr', 'em-rule'));
      f.appendChild(p(F.help, { muted: true, small: true }));
      var links = el('p', 'em-p em-small em-muted em-foot-links');
      var names = [F.helpLink, F.privacy];
      if (o.marketing) names.push(F.prefs, F.unsubscribe);
      names.forEach(function (name, i) {
        if (i) links.appendChild(el('span', 'em-dot', '·')).setAttribute('aria-hidden', 'true');
        var b = button('em-foot-link', name, i === 3 ? o.k || 'unsubscribe' : null);
        if (i === 3 && o.onUnsub) b.addEventListener('click', o.onUnsub);
        links.appendChild(b);
      });
      f.appendChild(links);
      f.appendChild(p(o.marketing ? F.whyMarketing : F.whyService, { muted: true, small: true }));
      f.appendChild(p(F.address, { muted: true, small: true }));
      return f;
    }
    function letter(o) {
      var a = el('article', 'em-letter');
      a.setAttribute('aria-label', o.label || '');
      var inner = el('div', 'em-in');
      inner.appendChild(el('div', 'em-brand', o.brand || ctx.brand || ''));
      append(inner, o.blocks || []);
      if (o.foot) inner.appendChild(o.foot);
      a.appendChild(inner);
      return a;
    }
    function toast(text) {
      var t = el('div', 'em-toast');
      t.setAttribute('role', 'status');
      t.appendChild(glyph('check'));
      t.appendChild(el('span', null, digits(text)));
      return t;
    }

    /* ---------- the mail app ---------- */

    function avatar(initial, tone) {
      var a = el('span', 'em-avatar', initial);
      a.setAttribute('aria-hidden', 'true');
      a.style.setProperty('--em-tone', 'var(--color-chart-' + (tone || 1) + ')');
      return a;
    }
    function rows(o, v) {
      var list = el('ul', 'em-list');
      list.setAttribute('aria-label', T.inbox);
      var all = own(o)
        .map(function (m) {
          return {
            id: m.id,
            from: m.mail.from,
            initial: m.mail.initial,
            tone: 1,
            subject: m.mail.subject,
            pre: m.mail.pre,
            time: m.mail.time,
            unread: m.mail.unread !== false
          };
        })
        .concat(
          T.others.map(function (m, i) {
            return {
              id: 'o' + (i + 1),
              from: m.from,
              initial: m.initial,
              tone: m.tone,
              subject: m.subject,
              pre: m.pre,
              time: m.time
            };
          })
        );
      all.forEach(function (m) {
        var li = el('li');
        var b = button('em-row' + (m.unread ? ' em-row--unread' : ''), null, 'row-' + m.id);
        if (v.open === m.id) b.setAttribute('aria-current', 'true');
        b.appendChild(avatar(m.initial, m.tone));
        var w = el('span', 'em-row-words');
        var top = el('span', 'em-row-top');
        top.appendChild(el('span', 'em-row-from', digits(m.from)));
        top.appendChild(el('span', 'em-row-time', digits(m.time)));
        w.appendChild(top);
        w.appendChild(el('span', 'em-row-subject', digits(m.subject)));
        w.appendChild(el('span', 'em-row-pre', digits(m.pre)));
        b.appendChild(w);
        if (m.unread) {
          var dot = el('span', 'em-unread');
          dot.appendChild(el('span', 'em-sr', T.unread));
          b.appendChild(dot);
        }
        b.addEventListener('click', function () {
          setView({ open: m.id });
        });
        li.appendChild(b);
        list.appendChild(li);
      });
      return list;
    }
    function other(i) {
      var m = T.others[i];
      var a = el('article', 'em-letter em-letter--plain');
      var inner = el('div', 'em-in');
      m.body.forEach(function (line) {
        inner.appendChild(p(line));
      });
      a.appendChild(inner);
      return {
        mail: {
          from: m.from,
          address: 'hello@example.com',
          initial: m.initial,
          tone: m.tone,
          subject: m.subject,
          time: m.time
        },
        letter: a
      };
    }
    function head(mail, onBack) {
      var h = el('header', 'em-head');
      if (onBack) {
        var back = button('em-back', null, 'back');
        back.appendChild(glyph('back'));
        back.appendChild(el('span', null, T.back));
        back.addEventListener('click', onBack);
        h.appendChild(back);
      }
      h.appendChild(el('h2', 'em-subject', digits(mail.subject)));
      var who = el('div', 'em-who');
      who.appendChild(avatar(mail.initial, mail.tone || 1));
      var names = el('div', 'em-who-names');
      var line = el('span', 'em-who-from');
      line.appendChild(el('strong', null, digits(mail.from)));
      var addr = el('bdi', 'em-who-addr', '<' + (mail.address || 'hello@example.com') + '>');
      addr.setAttribute('dir', 'ltr');
      line.appendChild(addr);
      names.appendChild(line);
      names.appendChild(el('span', 'em-who-to', T.to + ': ' + T.me));
      who.appendChild(names);
      who.appendChild(el('span', 'em-who-time', digits(mail.time)));
      h.appendChild(who);
      // An attached file (the invoice's PDF): a chip with its name and size.
      if (mail.attachment) {
        var at = button('em-attach', null, mail.attachment.k || 'attachment');
        at.appendChild(glyph('clip'));
        var an = el('bdi', 'em-attach-name', mail.attachment.name);
        an.setAttribute('dir', 'ltr');
        at.appendChild(an);
        at.appendChild(el('span', 'em-attach-size', digits(mail.attachment.size || '')));
        if (mail.attachment.onOpen) at.addEventListener('click', mail.attachment.onOpen);
        h.appendChild(at);
      }
      var acts = el('div', 'em-acts');
      ['reply', 'forward'].forEach(function (g) {
        var b = button('em-act', null, g);
        b.setAttribute('aria-label', T[g]);
        b.appendChild(glyph(g));
        acts.appendChild(b);
      });
      who.appendChild(acts);
      return h;
    }
    function tools(o, v) {
      var bar = el('div', 'em-tools');
      var name = el('div', 'em-tools-name');
      name.appendChild(glyph('mail'));
      name.appendChild(el('span', null, o.title || T.app));
      bar.appendChild(name);
      var end = el('div', 'em-tools-end');
      var seg = el('div', 'em-seg');
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-label', T.view);
      ['desk', 'phone'].forEach(function (w) {
        var b = button('em-seg-key', null, 'width-' + w);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(v.width === w));
        b.appendChild(glyph(w));
        b.appendChild(el('span', null, T[w]));
        b.addEventListener('click', function () {
          setView({ width: w });
        });
        seg.appendChild(b);
      });
      seg.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight'].indexOf(e.key) === -1) return;
        e.preventDefault();
        // The focus follows the choice into the new drawing (found from the stage's root, not the old bar).
        var home = seg.getRootNode();
        setView({ width: v.width === 'desk' ? 'phone' : 'desk' });
        ctx.later(0, function () {
          var on = home.querySelector('.em-seg-key[aria-checked="true"]');
          if (on) on.focus();
        });
      });
      end.appendChild(seg);
      var pics = button('em-key', null, 'images');
      pics.setAttribute('role', 'switch');
      pics.setAttribute('aria-checked', String(v.images));
      pics.setAttribute('aria-label', T.images);
      pics.appendChild(glyph('image'));
      pics.appendChild(el('span', 'em-key-words', v.images ? T.imagesOn : T.imagesOff));
      pics.addEventListener('click', function () {
        setView({ images: !v.images });
      });
      end.appendChild(pics);
      var works = button('em-key em-key--works', null, 'works');
      works.setAttribute('aria-expanded', String(v.works));
      works.setAttribute('aria-controls', 'em-works');
      works.appendChild(glyph('check'));
      works.appendChild(el('span', 'em-key-words', T.works + ' Gmail · Outlook'));
      works.addEventListener('click', function () {
        setView({ works: !v.works });
      });
      end.appendChild(works);
      bar.appendChild(end);
      return bar;
    }
    function worksPanel(o) {
      var panel = el('section', 'em-works');
      panel.id = 'em-works';
      panel.setAttribute('aria-label', T.worksTitle);
      var top = el('div', 'em-works-top');
      top.appendChild(el('h3', 'em-works-title', T.worksTitle));
      var x = button('em-act', null, 'works-close');
      x.setAttribute('aria-label', T.close);
      x.appendChild(glyph('close'));
      x.addEventListener('click', function () {
        setView({ works: false });
      });
      top.appendChild(x);
      panel.appendChild(top);
      var ul = el('ul', 'em-checks');
      T.checks.forEach(function (c) {
        var li = el('li', 'em-check');
        li.appendChild(glyph('check'));
        var w = el('div');
        w.appendChild(el('strong', null, c[0]));
        w.appendChild(el('span', null, digits(c[1])));
        li.appendChild(w);
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      if (o.file) {
        var f = el('p', 'em-works-file', fill(T.file, { f: '' }));
        var name = el('bdi', null, 'design/' + o.file);
        name.setAttribute('dir', 'ltr');
        f.appendChild(name);
        panel.appendChild(f);
      }
      panel.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setView({ works: false });
        }
      });
      return panel;
    }
    // The example's own emails: o.mails, or the one o.mail with its o.letter (id 'mail').
    function own(o) {
      return o.mails || [{ id: 'mail', mail: o.mail, letter: o.letter }];
    }
    function opened(o, v) {
      var mine = own(o).filter(function (m) {
        return m.id === v.open;
      })[0];
      if (mine) return { mail: mine.mail, letter: typeof mine.letter === 'function' ? mine.letter() : mine.letter };
      var i = v.open && /^o[1-3]$/.test(v.open) ? +v.open.slice(1) - 1 : -1;
      return i >= 0 ? other(i) : null;
    }

    function app(o) {
      var v = view();
      var sc = el('div', 'em-scene');
      sc.setAttribute('data-images', v.images ? 'on' : 'off');
      sc.setAttribute('data-width', v.width);
      sc.appendChild(tools(o, v));
      var shown = opened(o, v);
      var back = function () {
        setView({ open: null });
      };
      if (v.width === 'phone') {
        var screen = el('div', 'ios-screen em-phone');
        if (shown) {
          var page = el('div', 'em-phone-page');
          page.setAttribute('data-scroll', 'em-phone-' + v.open);
          page.appendChild(head(shown.mail, back));
          var canvas = el('div', 'em-canvas em-canvas--phone');
          canvas.appendChild(shown.letter);
          page.appendChild(canvas);
          screen.appendChild(page);
        } else {
          var lp = el('div', 'em-phone-page');
          lp.setAttribute('data-scroll', 'em-phone-list');
          lp.appendChild(el('h2', 'em-phone-title', T.inbox));
          lp.appendChild(rows(o, v));
          screen.appendChild(lp);
        }
        if (shown && o.overlay) append(screen, o.overlay); // over the screen: the page under it scrolls
        var phone = ctx.phone({ screen: screen, label: T.app });
        var stage = el('div', 'em-stage');
        stage.appendChild(phone);
        sc.appendChild(stage);
      } else {
        var main = el('div', 'em-app' + (shown ? ' em-app--open' : ''));
        var side = el('aside', 'em-side');
        side.setAttribute('data-scroll', 'em-side');
        side.setAttribute('aria-label', T.messages);
        var s = el('div', 'em-search');
        s.appendChild(glyph('search'));
        s.appendChild(el('span', null, T.search));
        side.appendChild(s);
        var tab = el('div', 'em-folder');
        tab.appendChild(glyph('inbox'));
        tab.appendChild(el('span', null, T.inbox));
        tab.appendChild(
          el(
            'span',
            'em-folder-n',
            ctx.num(
              own(o).filter(function (m) {
                return m.mail.unread !== false;
              }).length
            )
          )
        );
        side.appendChild(tab);
        side.appendChild(rows(o, v));
        main.appendChild(side);
        var reader = el('div', 'em-reader');
        reader.setAttribute('data-scroll', 'em-reader-' + v.open);
        if (shown) {
          reader.appendChild(head(shown.mail, back));
          var cv = el('div', 'em-canvas');
          cv.appendChild(shown.letter);
          reader.appendChild(cv);
          if (o.overlay) append(main, o.overlay); // over the app, not inside the pane that scrolls
        } else {
          var empty = el('div', 'em-empty');
          empty.appendChild(glyph('mail'));
          empty.appendChild(el('span', null, T.inbox));
          reader.appendChild(empty);
        }
        main.appendChild(reader);
        sc.appendChild(main);
      }
      if (v.works) sc.appendChild(worksPanel(o));
      return sc;
    }

    return {
      app: app,
      letter: letter,
      h1: h1,
      h2: h2,
      p: p,
      gap: gap,
      cta: cta,
      link: link,
      box: box,
      code: code,
      pairs: pairs,
      items: items,
      steps: steps,
      picture: picture,
      perks: perks,
      offer: offer,
      cols: cols,
      foot: foot,
      toast: toast,
      money: money,
      digits: digits,
      glyph: glyph,
      text: T
    };
  }

  var CSS = [
    // the example: the view keys over the mail app or the phone
    '.em-scene { container: em-scene / inline-size; position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr); block-size: max(var(--sc-view), 320px); background: var(--color-surface); color: var(--color-on-surface); font-family: var(--font-body); }',
    // The identity's own key (.hw-btn) keeps its font and color; the kit's keys take the scene's. :where() keeps this
    // rule as light as one class, so a key's own look (.em-link, .em-cta) still wins over it.
    '.em-scene button { cursor: pointer; }',
    '.em-scene :where(button:not(.hw-btn)) { font: inherit; color: inherit; }',
    '.em-scene :where(button:not(.hw-btn)) { -webkit-tap-highlight-color: transparent; }',
    '.em-scene button:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.em-glyph { display: inline-grid; flex: none; inline-size: 20px; block-size: 20px; }',
    '.em-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.em-scene[dir="rtl"] .em-glyph[data-mirror], .scene[dir="rtl"] .em-glyph[data-mirror] { transform: scaleX(-1); }',
    '.em-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.em-tools { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; border-block-end: 1px solid var(--color-border); background: var(--color-background); }',
    '.em-tools-name { display: flex; align-items: center; gap: 8px; min-inline-size: 0; font: 700 16px/1.3 var(--font-heading); }',
    '.em-tools-name span:last-child { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }',
    '.em-tools-name .em-glyph { color: var(--color-primary); }',
    '.em-tools-end { display: flex; align-items: center; gap: 8px; flex: none; }',
    '.em-seg { display: inline-flex; padding: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.em-seg-key { display: inline-flex; align-items: center; gap: 6px; min-block-size: 36px; padding-inline: 12px; border: 0; border-radius: var(--radius-full); background: transparent; font-size: 14px; font-weight: 600; color: var(--color-muted-text); }',
    '.em-seg-key[aria-checked="true"] { background: var(--color-background); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }',
    '.em-seg-key .em-glyph { inline-size: 18px; block-size: 18px; }',
    '.em-key { display: inline-flex; align-items: center; gap: 6px; min-block-size: 40px; padding-inline: 12px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); font-size: 14px; font-weight: 600; }',
    '.em-key[aria-checked="false"] { color: var(--color-muted-text); border-style: dashed; }',
    '.em-key--works { border-color: color-mix(in srgb, var(--color-success) 45%, var(--color-border)); color: var(--color-success); }',
    '.em-key--works[aria-expanded="true"] { background: color-mix(in srgb, var(--color-success) 10%, var(--color-background)); }',
    '.em-key .em-glyph { inline-size: 18px; block-size: 18px; }',
    // the mail app on a computer: the inbox beside the open email
    // The inbox column is a fixed 320px (an example's overlay over the reader alone starts there).
    '.em-app { position: relative; display: grid; grid-template-columns: 320px minmax(0, 1fr); min-block-size: 0; }',
    '.em-side { display: flex; flex-direction: column; gap: 8px; min-block-size: 0; padding: 12px 10px; border-inline-end: 1px solid var(--color-border); background: var(--color-surface); overflow: auto; }',
    '.em-search { display: flex; align-items: center; gap: 8px; min-block-size: 40px; padding-inline: 12px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-muted-text); font-size: 14px; }',
    '.em-folder { display: flex; align-items: center; gap: 8px; padding: 6px 8px 2px; font-weight: 700; }',
    '.em-folder .em-glyph { color: var(--color-primary); }',
    '.em-folder-n { margin-inline-start: auto; min-inline-size: 22px; padding: 1px 7px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: 700 12px/1.6 var(--font-numerals); text-align: center; }',
    '.em-list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.em-row { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 10px; inline-size: 100%; padding: 10px; border: 0; border-radius: var(--radius-md); background: transparent; text-align: start; }',
    '.em-row:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.em-row[aria-current="true"] { background: color-mix(in srgb, var(--color-primary) 11%, var(--color-background)); }',
    '.em-avatar { display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: 50%; background: var(--em-tone); color: var(--color-background); font: 700 15px var(--font-heading); }',
    '.em-row-words { display: grid; gap: 1px; min-inline-size: 0; }',
    '.em-row-top { display: flex; justify-content: space-between; gap: 8px; }',
    '.em-row-from, .em-row-subject, .em-row-pre { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }',
    '.em-row-from { font-size: 14px; }',
    '.em-row-time { flex: none; font: 12px/1.6 var(--font-numerals); color: var(--color-muted-text); }',
    '.em-row-subject { font-size: 14px; }',
    '.em-row-pre { font-size: 13px; color: var(--color-muted-text); }',
    '.em-row--unread .em-row-from, .em-row--unread .em-row-subject { font-weight: 700; }',
    '.em-unread { inline-size: 9px; block-size: 9px; margin-block-start: 6px; border-radius: 50%; background: var(--color-primary); }',
    '.em-reader { position: relative; display: flex; flex-direction: column; min-block-size: 0; min-inline-size: 0; background: var(--color-background); overflow: auto; }',
    '.em-head { display: grid; gap: 12px; padding: 18px 24px 14px; border-block-end: 1px solid var(--color-border); }',
    '.em-back { display: none; align-items: center; gap: 4px; justify-self: start; min-block-size: 36px; padding-inline: 6px 10px; border: 0; border-radius: var(--radius-md); background: transparent; color: var(--color-primary); font-weight: 600; }',
    '.em-subject { margin: 0; font: 700 20px/1.35 var(--font-heading); }',
    '.em-who { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 10px; }',
    '.em-who-names { display: grid; min-inline-size: 0; }',
    '.em-who-from { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 6px; font-size: 14px; }',
    '.em-who-addr { color: var(--color-muted-text); font-size: 13px; }',
    '.em-who-to, .em-who-time { font-size: 13px; color: var(--color-muted-text); }',
    '.em-who-time { font-family: var(--font-numerals); white-space: nowrap; }',
    '.em-acts { display: flex; gap: 2px; }',
    '.em-act { display: grid; place-items: center; inline-size: 40px; block-size: 40px; border: 0; border-radius: 50%; background: transparent; color: var(--color-muted-text); }',
    '.em-act:hover { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-on-surface); }',
    '.em-attach { display: inline-flex; align-items: center; gap: 8px; justify-self: start; max-inline-size: 100%; min-block-size: 40px; padding-inline: 10px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font-size: 14px; }',
    '.em-attach .em-glyph { color: var(--color-danger); }',
    '.em-attach-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 600; }',
    '.em-attach-size { flex: none; font-size: 12px; color: var(--color-muted-text); }',
    '.em-empty { display: grid; place-content: center; justify-items: center; gap: 8px; flex: 1; color: var(--color-muted-text); }',
    '.em-empty .em-glyph { inline-size: 40px; block-size: 40px; }',
    // where the email sits: the reader's background, the 600px column in the middle
    '.em-canvas { flex: 1; padding: 20px 16px 32px; background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }',
    '.em-canvas--phone { padding: 0; background: var(--color-background); }',
    // narrow: the inbox or the open email, one at a time
    '@container em-scene (max-width: 900px) { .em-app { grid-template-columns: minmax(0, 1fr); } .em-app--open .em-side { display: none; } .em-app:not(.em-app--open) .em-reader { display: none; } .em-back { display: inline-flex; } .em-tools-name span:last-child { display: none; } }',
    '@container em-scene (max-width: 560px) { .em-key-words, .em-seg-key span:last-child { display: none; } .em-head { gap: 6px; padding: 10px 16px; } .em-subject { font-size: 17px; } .em-who-to, .em-who-addr { display: none; } .em-who { grid-template-columns: auto minmax(0, 1fr) auto; } .em-acts { display: none; } .em-canvas { padding: 12px 8px 24px; } }',
    // in the phone: a mail app's screen
    // The phone fits under the view keys: its stage and its scale leave their height out (the frame's own rule
    // scales it to the whole view).
    '.em-stage { min-block-size: 0; overflow: hidden; }',
    '.em-stage .dv-phone-stage { min-block-size: 100%; block-size: 100%; }',
    '.em-stage .dv-phone { zoom: clamp(0.42, (var(--sc-view-n) - 110) / 880, 1); }',
    '.em-phone { padding-block-start: var(--dv-top); }',
    '.em-phone-page { display: flex; flex-direction: column; flex: 1; min-block-size: 0; overflow: auto; }',
    '.em-phone-title { margin: 8px 16px 10px; font: 800 30px/1.2 var(--font-heading); }',
    '.em-phone .em-list { padding-inline: 6px; }',
    '.em-phone .em-head { padding: 6px 16px 12px; }',
    '.em-phone .em-back { display: inline-flex; }',
    '.em-phone .em-acts { display: none; }',
    '.em-phone .em-who { grid-template-columns: auto minmax(0, 1fr) auto; }',
    // «Works in»
    '.em-works { position: absolute; inset-block-start: 62px; inset-inline-end: 12px; z-index: 3; inline-size: min(420px, calc(100% - 24px)); max-block-size: calc(100% - 74px); padding: 16px 18px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); box-shadow: var(--shadow-lg); overflow: auto; }',
    '.em-works-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.em-works-title { margin: 0; font: 700 16px/1.4 var(--font-heading); }',
    '.em-checks { display: grid; gap: 12px; margin: 12px 0 0; padding: 0; list-style: none; }',
    '.em-check { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px; font-size: 14px; line-height: 1.5; }',
    '.em-check > .em-glyph { color: var(--color-success); }',
    '.em-check div { display: grid; gap: 2px; }',
    '.em-check span { color: var(--color-muted-text); }',
    '.em-works-file { margin: 14px 0 0; padding-block-start: 12px; border-block-start: 1px solid var(--color-border); font-size: 13px; color: var(--color-muted-text); }',
    '.em-works-file bdi { font-family: ui-monospace, monospace; color: var(--color-on-surface); }',
    // the email itself: the sizes and spaces of the ready files (js/core/email.js)
    '.em-letter { container: em-letter / inline-size; max-inline-size: 600px; margin-inline: auto; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); font-size: 16px; line-height: 1.6; text-align: start; }',
    '.em-canvas:not(.em-canvas--phone) .em-letter { border-radius: var(--radius-md); box-shadow: 0 0 0 1px var(--color-border); }',
    '.em-in { padding: 24px 32px 40px; }',
    '.em-letter--plain .em-in { display: grid; gap: 12px; }',
    '.em-brand { margin-block-end: 24px; font: 700 20px/1.3 var(--font-heading); color: var(--color-primary); }',
    '.em-h1 { margin: 0; font: 700 25px/1.3 var(--font-heading); }',
    '.em-h2 { margin: 0; font: 700 20px/1.35 var(--font-heading); }',
    '.em-p { margin: 0; }',
    '.em-muted { color: var(--color-muted-text); }',
    '.em-small { font-size: 13px; line-height: 1.55; }',
    '.em-center { text-align: center; }',
    '.em-gap { block-size: 16px; }',
    '.em-gap--xs { block-size: 8px; }',
    '.em-gap--sm { block-size: 12px; }',
    '.em-gap--lg { block-size: 24px; }',
    '.em-gap--xl { block-size: 32px; }',
    '.em-cta-row { display: flex; }',
    '.em-cta { min-inline-size: 260px; min-block-size: 48px; font-weight: 700; }',
    '.em-link { padding: 0; border: 0; background: none; color: var(--color-primary); font-weight: 700; text-decoration: underline; }',
    '.em-box { padding: 24px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.em-code { margin: 4px 0; font: 700 31px/1.2 var(--font-numerals); color: var(--color-primary); letter-spacing: 2px; }',
    '.em-code--spaced { color: var(--color-on-surface); letter-spacing: 6px; }',
    '.em-copy-row { display: flex; justify-content: center; margin-block-start: 10px; }',
    '.em-copy { display: inline-flex; align-items: center; gap: 6px; min-block-size: 36px; padding-inline: 12px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); font-size: 13px; font-weight: 600; }',
    '.em-copy .em-glyph { inline-size: 16px; block-size: 16px; }',
    '.em-pairs { display: grid; margin: 0; }',
    '.em-pair { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-block: 8px; }',
    '.em-pair + .em-pair { border-block-start: 1px solid var(--color-border); }',
    '.em-pair dt { font-size: 13px; color: var(--color-muted-text); }',
    '.em-pair dd { margin: 0; font-family: var(--font-numerals); font-weight: 600; text-align: end; }',
    '.em-pair--strong dt { font-size: 16px; font-weight: 700; color: var(--color-on-surface); }',
    '.em-pair--strong dd { font-size: 20px; font-weight: 700; }',
    '.em-items { display: grid; }',
    '.em-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 12px; padding-block: 12px; }',
    '.em-item + .em-item { border-block-start: 1px solid var(--color-border); }',
    '.em-items--table .em-item { grid-template-columns: minmax(0, 1fr) 48px auto auto; }',
    '.em-item--head { padding-block: 0 8px; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.em-item--head .em-cell:nth-child(2) { text-align: center; }',
    '.em-item--head .em-cell:nth-child(n + 3) { text-align: end; }',
    '.em-item-name { display: flex; align-items: start; gap: 12px; min-inline-size: 0; }',
    '.em-item-name .em-pic { flex: none; inline-size: 64px; }',
    '.em-item-words { display: grid; gap: 2px; min-inline-size: 0; }',
    '.em-item-qty { text-align: center; font-family: var(--font-numerals); }',
    '.em-item-each, .em-item-sum { text-align: end; font-family: var(--font-numerals); white-space: nowrap; }',
    '.em-item-each { color: var(--color-muted-text); font-size: 14px; }',
    '.em-item-sum { font-weight: 600; }',
    '.em-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin: 0; padding: 0; list-style: none; }',
    '.em-step { display: grid; gap: 6px; font-size: 13px; color: var(--color-muted-text); }',
    '.em-step-bar { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.em-step--done { color: var(--color-on-surface); font-weight: 700; }',
    '.em-step--done .em-step-bar { background: var(--color-primary); }',
    '.em-step[aria-current]:not(:last-child) .em-step-bar { background: linear-gradient(to right, var(--color-primary), color-mix(in srgb, var(--color-primary) 45%, var(--color-border))); }',
    '.em-pic { position: relative; aspect-ratio: 1; border-radius: var(--radius-lg); background: var(--color-surface); overflow: hidden; }',
    '.em-pic-art, .em-pic-art svg { display: block; inline-size: 100%; block-size: 100%; }',
    '.em-pic-off { position: absolute; inset: 0; display: none; align-content: start; justify-items: start; gap: 4px; padding: 6px; border: 1px dashed var(--color-control-border); border-radius: inherit; background: var(--color-surface); color: var(--color-muted-text); font-size: 12px; line-height: 1.4; overflow: hidden; }',
    '.em-pic-off .em-glyph { inline-size: 16px; block-size: 16px; }',
    '[data-images="off"] .em-pic-art { visibility: hidden; }',
    '[data-images="off"] .em-pic-off { display: grid; }',
    '.em-pic--qr { inline-size: 96px; padding: 6px; border: 1px solid var(--color-border); background: var(--color-background); }',
    '.em-a-bg { fill: var(--color-background); }',
    '.em-a-ink { fill: var(--color-on-surface); }',
    '.em-a-1 { fill: var(--color-chart-1); }',
    '.em-a-2 { fill: var(--color-chart-2); }',
    '.em-a-3 { fill: var(--color-chart-3); }',
    '.em-a-4 { fill: var(--color-chart-4); }',
    '.em-a-5 { fill: var(--color-chart-5); }',
    '.em-a-6 { fill: var(--color-chart-6); }',
    '.em-a-7 { fill: var(--color-chart-7); }',
    '.em-a-8 { fill: var(--color-chart-8); }',
    '.em-perks { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }',
    '.em-perk { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 12px; align-items: start; }',
    '.em-perk-n { display: grid; place-items: center; block-size: 32px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); font: 700 13px var(--font-numerals); }',
    '.em-perk div { display: grid; }',
    '.em-offer { display: grid; gap: 4px; padding: 24px; border-radius: var(--radius-lg); background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.em-offer-title { font: 700 20px/1.35 var(--font-heading); }',
    '.em-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; }',
    '.em-foot { display: grid; gap: 12px; margin-block-start: 32px; }',
    '.em-rule { margin: 0 0 12px; border: 0; border-block-start: 1px solid var(--color-border); }',
    '.em-foot-links { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }',
    '.em-foot-link { padding: 0; border: 0; background: none; color: var(--color-muted-text); font-size: 13px; text-decoration: underline; }',
    '.em-toast { position: absolute; inset-block-end: 20px; inset-inline-start: 50%; z-index: 4; display: flex; align-items: center; gap: 8px; max-inline-size: calc(100% - 32px); padding: 10px 16px; border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-background); font-size: 14px; font-weight: 600; box-shadow: var(--shadow-lg); transform: translateX(-50%); animation: em-in var(--motion-duration-base) var(--motion-ease-standard); }',
    '.em-scene[dir="rtl"] .em-toast, .scene[dir="rtl"] .em-toast { transform: translateX(50%); }',
    '.em-toast .em-glyph { color: var(--color-success); }',
    '@keyframes em-in { from { opacity: 0; } }',
    '@media (prefers-reduced-motion: reduce) { .em-toast { animation: none; } }',
    // a phone: the ready files' media query. Their rule is on the window (under 620px); here the column itself is
    // measured, and on a computer it is 600px wide, so the phone layout starts under 560px (an iPhone's 393).
    '@container em-letter (max-width: 560px) { .em-in { padding: 20px 16px 32px; } .em-h1 { font-size: 20px; } .em-cta-row .em-cta { flex: 1; min-inline-size: 0; } .em-box, .em-offer { padding: 20px; } .em-items--table .em-item { grid-template-columns: minmax(0, 1fr) auto auto; } .em-items--table .em-item-each { display: none; } .em-items--table .em-item--head .em-cell:nth-child(3) { display: none; } }'
  ].join('\n');

  H.emailKit = { make: make, start: start, css: CSS, text: TEXT, GLYPHS: GLYPHS };
})(typeof self !== 'undefined' ? self : this);
