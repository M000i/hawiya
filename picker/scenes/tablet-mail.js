/*
 * Preview scene: a mail app in a tablet, in split view (catalog plan, phase 7, batch 1). Browser:
 * window.Hawiya.scenes['tablet-mail'].
 *
 * An iPad (or an Android tablet, as the identity's app shell says) on its side, holding three columns: the
 * mailboxes in the sidebar, the messages of the open mailbox, and the open message beside them (ctx.tablet,
 * scenes/tablet-kit.js).
 *   Sidebar   Inbox (its unread count), Flagged, Drafts, Sent, Archive, Trash; its key folds it away.
 *   List      a search that filters as it is typed, «Unread only», the messages (unread dot, flag, time); a click
 *             or the arrows and Enter open one, and opening marks it read.
 *   Message   from, to, when, the text; Reply (a form sheet in the middle, filled in), Flag, Move (a popover
 *             beside the key, listing the mailboxes), Archive, and Delete; each says so in a toast with «Undo».
 *   Compose   «New message» (the pencil key, or ⌘ N) opens the form sheet: To, Subject, the message; Send closes it
 *             and puts the message in Sent.
 *   Keys      ⌘ N new, ⌘ R reply, ⌘ ⌫ delete, ⌘ E archive, ⌘ F search, ⌘ / the shortcuts panel (also from its key).
 * On a narrow window the sidebar slides over the columns, and the list and the message take the screen in turn
 * (a back key returns to the list).
 *
 * The state, start(): the Inbox with its first message open.
 *   box  the open mailbox; sel  the open message's id (0: none); side  the sidebar shows; show  'list' | 'detail'
 *   (the column a narrow window shows); q  the search; unread  only unread ones; mails  the messages ({ id, box,
 *   unread, flag } and their words by index in TEXT); sent  messages sent from the sheet; pop  null | 'move';
 *   sheet  null | { kind: 'new' | 'reply', to, subject, body, error }; keys  the shortcuts panel shows;
 *   toast  null | { text, undo }; undo  what Undo puts back.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kits'.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'البريد',
      date: 'الأربعاء ٩ ديسمبر',
      boxes: 'صناديق البريد',
      box: {
        inbox: 'الوارد',
        flagged: 'المعلَّمة',
        drafts: 'المسودات',
        sent: 'المرسَل',
        archive: 'الأرشيف',
        trash: 'المحذوفات'
      },
      unreadCount: '{n} غير مقروءة',
      search: 'ابحث في البريد',
      unreadOnly: 'غير المقروءة فقط',
      count: '{n} رسالة',
      none: 'لا رسائل هنا',
      noneHint: 'ما يصل إلى هذا الصندوق يظهر هنا.',
      noMatch: 'لا شيء يطابق «{q}»',
      pick: 'اختر رسالة لقراءتها',
      to: 'إلى',
      me: 'أنا',
      compose: 'رسالة جديدة',
      reply: 'رد',
      flag: 'علّم',
      unflag: 'أزل العلامة',
      move: 'انقل',
      moveTo: 'انقل إلى',
      archive: 'أرشف',
      del: 'احذف',
      undo: 'تراجع',
      sidebar: 'الشريط الجانبي',
      keys: 'اختصارات لوحة المفاتيح',
      list: 'الرسائل',
      message: 'الرسالة',
      moved: 'نُقلت إلى {box}',
      archived: 'أُرشفت الرسالة',
      deleted: 'حُذفت الرسالة',
      flagged: 'عُلّمت الرسالة',
      unflagged: 'أُزيلت العلامة',
      sentToast: 'أُرسلت رسالتك',
      send: 'أرسل',
      subject: 'الموضوع',
      body: 'الرسالة',
      toHint: 'name@example.sa',
      needTo: 'اكتب عنوان المرسَل إليه.',
      re: 'رد: ',
      quote: 'كتب {name}:',
      groups: { mail: 'البريد', move: 'التنقل', view: 'العرض' },
      shortcut: {
        compose: 'رسالة جديدة',
        reply: 'رد',
        archive: 'أرشف',
        del: 'احذف',
        search: 'ابحث',
        next: 'الرسالة التالية',
        prev: 'الرسالة السابقة',
        side: 'أظهر الشريط الجانبي أو أخفِه',
        keys: 'هذه القائمة'
      },
      mails: [
        {
          from: 'نورة العتيبي',
          addr: 'noura@example.sa',
          subject: 'مسودة عرض الربع الأول',
          preview: 'أرفقت المسودة الأخيرة، أحتاج رأيك في الشريحة الخامسة قبل الخميس.',
          time: '٩:١٢ ص',
          body: [
            'صباح الخير،',
            'أرفقت المسودة الأخيرة لعرض الربع الأول. أضفت أرقام المبيعات الجديدة وغيّرت ترتيب الأقسام كما اتفقنا.',
            'أحتاج رأيك في الشريحة الخامسة تحديدًا: هل نعرض المقارنة بالربع الماضي أم بنفس الربع من العام الماضي؟',
            'نراجعها معًا قبل اجتماع الخميس.',
            'شكرًا، نورة'
          ]
        },
        {
          from: 'فريق الدعم',
          addr: 'support@example.sa',
          subject: 'تم حل طلبك رقم ٤٨٢١',
          preview: 'أغلقنا طلبك بعد التأكد من عودة الخدمة. إن احتجت شيئًا آخر فنحن هنا.',
          time: '٨:٤٠ ص',
          body: [
            'مرحبًا،',
            'أغلقنا طلبك رقم ٤٨٢١ بعد التأكد من عودة الخدمة إلى عملها المعتاد.',
            'إن عادت المشكلة، رد على هذه الرسالة وسنفتح الطلب من جديد.',
            'فريق الدعم'
          ]
        },
        {
          from: 'خالد الشمري',
          addr: 'khalid@example.sa',
          subject: 'موعد زيارة الموقع',
          preview: 'هل يناسبك الأحد الساعة العاشرة؟ المقاول سيكون هناك أيضًا.',
          time: 'أمس',
          body: [
            'أهلًا،',
            'هل يناسبك الأحد الساعة العاشرة صباحًا لزيارة الموقع؟ المقاول سيكون هناك ليجيب عن الأسئلة.',
            'أرسل لي إن كان وقت آخر أنسب.',
            'خالد'
          ]
        },
        {
          from: 'نشرة التصميم',
          addr: 'news@example.sa',
          subject: 'خمس أفكار للواجهات العربية',
          preview: 'هذا الأسبوع: الأرقام في الجداول، واتجاه الأيقونات، والخطوط على الشاشات الصغيرة.',
          time: 'أمس',
          body: [
            'في عدد هذا الأسبوع:',
            '١. الأرقام في الجداول: متى نستخدم الأرقام العربية ومتى الهندية.',
            '٢. الأيقونات التي تنقلب مع الاتجاه، والتي لا تنقلب.',
            '٣. حجم الخط العربي على الشاشات الصغيرة.',
            'قراءة ممتعة.'
          ]
        },
        {
          from: 'ريم القحطاني',
          addr: 'reem@example.sa',
          subject: 'فاتورة شهر نوفمبر',
          preview: 'وصلت الفاتورة، المبلغ مطابق لعرض السعر. أرسلت نسخة للمحاسبة.',
          time: 'الأحد',
          body: [
            'مرحبًا،',
            'وصلت فاتورة شهر نوفمبر والمبلغ مطابق لعرض السعر.',
            'أرسلت نسخة إلى المحاسبة، وسيُدفع المبلغ خلال أسبوع.',
            'ريم'
          ]
        },
        {
          from: 'سلطان المطيري',
          addr: 'sultan@example.sa',
          subject: 'صور الفعالية',
          preview: 'رفعت الصور في المجلد المشترك. اختر ما يناسب الموقع.',
          time: '٥ ديسمبر',
          body: [
            'السلام عليكم،',
            'رفعت صور الفعالية في المجلد المشترك، وعددها ١٢٠ صورة.',
            'اختر ما يناسب الموقع وسأجهّز المقاسات.',
            'سلطان'
          ]
        },
        {
          from: 'أنا',
          addr: 'me@example.sa',
          subject: 'ملاحظات الاجتماع',
          preview: 'ملخص ما اتفقنا عليه اليوم ومن يتابع كل نقطة.',
          time: '٤ ديسمبر',
          body: ['ملخص ما اتفقنا عليه اليوم:', '- نورة: العرض.', '- خالد: زيارة الموقع.', '- ريم: الفواتير.']
        }
      ]
    },
    en: {
      app: 'Mail',
      date: 'Wed 9 Dec',
      boxes: 'Mailboxes',
      box: {
        inbox: 'Inbox',
        flagged: 'Flagged',
        drafts: 'Drafts',
        sent: 'Sent',
        archive: 'Archive',
        trash: 'Trash'
      },
      unreadCount: '{n} unread',
      search: 'Search mail',
      unreadOnly: 'Unread only',
      count: '{n} messages',
      none: 'No messages here',
      noneHint: 'What arrives in this mailbox shows here.',
      noMatch: 'Nothing matches “{q}”',
      pick: 'Choose a message to read',
      to: 'To',
      me: 'Me',
      compose: 'New message',
      reply: 'Reply',
      flag: 'Flag',
      unflag: 'Remove flag',
      move: 'Move',
      moveTo: 'Move to',
      archive: 'Archive',
      del: 'Delete',
      undo: 'Undo',
      sidebar: 'Sidebar',
      keys: 'Keyboard shortcuts',
      list: 'Messages',
      message: 'Message',
      moved: 'Moved to {box}',
      archived: 'Message archived',
      deleted: 'Message deleted',
      flagged: 'Message flagged',
      unflagged: 'Flag removed',
      sentToast: 'Your message was sent',
      send: 'Send',
      subject: 'Subject',
      body: 'Message',
      toHint: 'name@example.com',
      needTo: 'Write who it is to.',
      re: 'Re: ',
      quote: '{name} wrote:',
      groups: { mail: 'Mail', move: 'Moving around', view: 'View' },
      shortcut: {
        compose: 'New message',
        reply: 'Reply',
        archive: 'Archive',
        del: 'Delete',
        search: 'Search',
        next: 'Next message',
        prev: 'Previous message',
        side: 'Show or hide the sidebar',
        keys: 'This list'
      },
      mails: [
        {
          from: 'Noura Alotaibi',
          addr: 'noura@example.com',
          subject: 'Q1 deck draft',
          preview: 'I attached the latest draft; I need your view on slide five before Thursday.',
          time: '9:12 AM',
          body: [
            'Good morning,',
            'I attached the latest draft of the Q1 deck. I added the new sales numbers and reordered the sections as we agreed.',
            'I need your view on slide five in particular: do we compare with last quarter, or with the same quarter last year?',
            'Let’s go through it together before Thursday’s meeting.',
            'Thanks, Noura'
          ]
        },
        {
          from: 'Support team',
          addr: 'support@example.com',
          subject: 'Your request 4821 is solved',
          preview: 'We closed your request after checking the service is back. We are here if you need anything else.',
          time: '8:40 AM',
          body: [
            'Hello,',
            'We closed your request 4821 after checking the service is working as usual again.',
            'If the problem comes back, reply to this message and we will open the request again.',
            'The support team'
          ]
        },
        {
          from: 'Khalid Alshammari',
          addr: 'khalid@example.com',
          subject: 'Site visit',
          preview: 'Does Sunday at ten suit you? The contractor will be there too.',
          time: 'Yesterday',
          body: [
            'Hi,',
            'Does Sunday at ten in the morning suit you for the site visit? The contractor will be there to answer questions.',
            'Let me know if another time is better.',
            'Khalid'
          ]
        },
        {
          from: 'Design letter',
          addr: 'news@example.com',
          subject: 'Five ideas for Arabic interfaces',
          preview: 'This week: numbers in tables, which icons turn around, and type on small screens.',
          time: 'Yesterday',
          body: [
            'In this week’s letter:',
            '1. Numbers in tables: when to use Western digits and when Arabic-Indic ones.',
            '2. The icons that turn around with the direction, and the ones that do not.',
            '3. Arabic type size on small screens.',
            'Enjoy the read.'
          ]
        },
        {
          from: 'Reem Alqahtani',
          addr: 'reem@example.com',
          subject: 'November invoice',
          preview: 'The invoice arrived and matches the quote. I sent a copy to accounts.',
          time: 'Sunday',
          body: [
            'Hi,',
            'The November invoice arrived and the amount matches the quote.',
            'I sent a copy to accounts; it will be paid within a week.',
            'Reem'
          ]
        },
        {
          from: 'Sultan Almutairi',
          addr: 'sultan@example.com',
          subject: 'Event photos',
          preview: 'I put the photos in the shared folder. Pick the ones that suit the site.',
          time: '5 Dec',
          body: [
            'Hello,',
            'I put the event photos in the shared folder, 120 of them.',
            'Pick the ones that suit the site and I will prepare the sizes.',
            'Sultan'
          ]
        },
        {
          from: 'Me',
          addr: 'me@example.com',
          subject: 'Meeting notes',
          preview: 'What we agreed today and who follows up on each point.',
          time: '4 Dec',
          body: ['What we agreed today:', '- Noura: the deck.', '- Khalid: the site visit.', '- Reem: the invoices.']
        }
      ]
    }
  };

  var BOXES = [
    ['inbox', 'inbox'],
    ['flagged', 'flag'],
    ['drafts', 'draft'],
    ['sent', 'send'],
    ['archive', 'archive'],
    ['trash', 'trash']
  ];
  // Each message's mailbox, read state and flag at the start (its words are in TEXT, by index).
  var START = [
    { box: 'inbox', unread: true, flag: true },
    { box: 'inbox', unread: true, flag: false },
    { box: 'inbox', unread: true, flag: false },
    { box: 'inbox', unread: false, flag: false },
    { box: 'inbox', unread: false, flag: true },
    { box: 'inbox', unread: false, flag: false },
    { box: 'sent', unread: false, flag: false }
  ];

  function start() {
    return {
      box: 'inbox',
      sel: 1,
      side: true,
      show: 'list',
      q: '',
      unread: false,
      mails: START.map(function (m, i) {
        return { id: i + 1, box: m.box, unread: i === 0 ? false : m.unread, flag: m.flag };
      }),
      sent: [],
      pop: null,
      sheet: null,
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
  // Two letters, each of a word (the Arabic article «ال» is skipped: «خالد الشمري» → «خ ش»).
  function initials(name) {
    var parts = String(name).trim().split(/\s+/);
    var first = function (w) {
      return (/^ال./.test(w || '') ? w.slice(2) : w || '').charAt(0);
    };
    return parts[1] ? first(parts[0]) + ' ' + first(parts[1]) : first(parts[0]);
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var tk = ctx.tablet;
    if (!tk) return el('div');
    var mod = tk.mod;

    // The sample words are written with Arabic-Indic digits: shown in the identity's digits.
    function digits(x) {
      return String(x).replace(/[\u0660-\u0669]/g, function (d) {
        return ctx.num(d.charCodeAt(0) - 0x660);
      });
    }
    function words(m) {
      if (m.words) return m.words;
      var w = T.mails[m.id - 1];
      if (ctx.lang === 'en') return w;
      return {
        from: w.from,
        addr: w.addr,
        subject: digits(w.subject),
        preview: digits(w.preview),
        time: digits(w.time),
        body: w.body.map(digits)
      };
    }
    function inBox(m, box) {
      if (box === 'flagged') return m.flag && m.box !== 'trash';
      return m.box === box;
    }
    // The newest first: what was sent from the sheet, then the rest.
    function all() {
      return S.sent.slice().reverse().concat(S.mails);
    }
    function find(id) {
      return all().filter(function (m) {
        return m.id === id;
      })[0];
    }
    function shown() {
      var q = S.q.trim().toLowerCase();
      return all().filter(function (m) {
        if (!inBox(m, S.box)) return false;
        if (S.unread && !m.unread) return false;
        if (!q) return true;
        var w = words(m);
        return (w.from + ' ' + w.subject + ' ' + w.preview).toLowerCase().indexOf(q) !== -1;
      });
    }
    function unreadIn(box) {
      return all().filter(function (m) {
        return inBox(m, box) && m.unread;
      }).length;
    }
    function toast(text, undo) {
      var stamp = Date.now();
      ctx.set({ toast: { text: text, at: stamp }, undo: undo || null });
      ctx.later(4200, function (st) {
        if (st.toast && st.toast.at === stamp) {
          st.toast = null;
          st.undo = null;
        }
      });
    }
    function open(id, focus) {
      ctx.set(function (st) {
        st.sel = id;
        st.show = 'detail';
        st.pop = null;
        var m = find(id);
        if (m) m.unread = false;
      });
      if (focus) later('row-' + id);
    }
    function later(k) {
      tk.focus(k);
    }
    // Moving the open message: the next one in the list opens in its place; Undo puts it back.
    function moveTo(box, text) {
      var m = find(S.sel);
      if (!m) return;
      var list = shown();
      var at = list.indexOf(m);
      var next = list[at + 1] || list[at - 1];
      var was = { id: m.id, box: m.box, sel: S.sel };
      ctx.set(function (st) {
        all().forEach(function (x) {
          if (x.id === m.id) x.box = box;
        });
        st.sel = next ? next.id : 0;
        st.pop = null;
        if (!next) st.show = 'list';
      });
      toast(text, was);
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      ctx.set(function (st) {
        all().forEach(function (x) {
          if (x.id === u.id) {
            if (u.box) x.box = u.box;
            if (u.flag != null) x.flag = u.flag;
          }
        });
        st.sel = u.sel;
        st.toast = null;
        st.undo = null;
      });
    }
    function toggleFlag() {
      var m = find(S.sel);
      if (!m) return;
      var was = { id: m.id, flag: m.flag, sel: S.sel };
      ctx.set(function () {
        m.flag = !m.flag;
      });
      toast(m.flag ? T.flagged : T.unflagged, was);
    }
    function compose(kind) {
      var m = find(S.sel);
      var w = m ? words(m) : null;
      var reply = kind === 'reply' && w;
      ctx.set({
        pop: null,
        keys: false,
        sheet: {
          kind: reply ? 'reply' : 'new',
          to: reply ? w.addr : '',
          subject: reply ? (w.subject.indexOf(T.re) === 0 ? w.subject : T.re + w.subject) : '',
          body: reply ? '\n\n' + fill(T.quote, { name: w.from }) + '\n' + w.body.join('\n') : '',
          error: ''
        }
      });
    }
    function send() {
      var sh = S.sheet;
      if (!sh) return;
      if (!/\S+@\S+/.test(sh.to)) {
        ctx.set(function (st) {
          st.sheet.error = T.needTo;
        });
        later('mail-to');
        return;
      }
      var id = 100 + S.sent.length;
      var text = sh.body.trim();
      ctx.set(function (st) {
        st.sent.push({
          id: id,
          box: 'sent',
          unread: false,
          flag: false,
          words: {
            from: T.me,
            addr: sh.to,
            subject: sh.subject || '—',
            preview: text.split('\n')[0] || '—',
            time: ctx.lang === 'en' ? 'Now' : 'الآن',
            body: text ? text.split('\n') : ['—'],
            to: sh.to
          }
        });
        st.sheet = null;
      });
      toast(T.sentToast);
      later('mail-compose');
    }
    function step(by) {
      var list = shown();
      var at = list.indexOf(find(S.sel));
      var to = list[Math.max(0, Math.min(list.length - 1, at + by))];
      if (to) open(to.id, true);
    }

    /* ---- the sidebar ---- */
    var side = tk.sidebar({
      title: T.app,
      label: T.boxes,
      k: 'mail-side',
      active: S.box,
      groups: [
        {
          title: T.boxes,
          items: BOXES.map(function (b) {
            var n = b[0] === 'inbox' || b[0] === 'flagged' ? unreadIn(b[0]) : 0;
            var count =
              b[0] === 'flagged'
                ? all().filter(function (m) {
                    return inBox(m, 'flagged');
                  }).length
                : n;
            return {
              id: b[0],
              label: T.box[b[0]],
              icon: b[1],
              badge: count ? { text: ctx.num(count), label: fill(T.unreadCount, { n: ctx.num(count) }) } : null
            };
          })
        }
      ],
      onPick: function (id) {
        var first = all().filter(function (m) {
          return inBox(m, id);
        })[0];
        ctx.set({ box: id, sel: first ? first.id : 0, show: 'list', q: '', pop: null });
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
      { label: T.search, placeholder: T.search, k: 'mail-search' }
    );
    var filters = el('div', 'tm-filters');
    var onlyUnread = tk.action({
      label: T.unreadOnly,
      text: true,
      pressed: S.unread,
      k: 'mail-unread',
      run: function () {
        ctx.set({ unread: !S.unread });
      }
    });
    onlyUnread.classList.add('tm-chip');
    filters.appendChild(onlyUnread);
    filters.appendChild(el('span', 'tm-count', fill(T.count, { n: ctx.num(list.length) })));

    var listBody = [el('div', 'tm-search'), filters];
    listBody[0].appendChild(search);
    if (list.length)
      listBody.push(
        tk.rows(
          list.map(function (m) {
            var w = words(m);
            var meta = el('span', 'tm-meta');
            if (m.flag) {
              var f = el('span', 'tm-flag');
              f.setAttribute('aria-label', T.flag);
              meta.appendChild(f);
            }
            meta.appendChild(document.createTextNode(w.time));
            return {
              k: 'row-' + m.id,
              title: w.from,
              meta: meta,
              sub: w.subject + ' — ' + w.preview,
              unread: m.unread,
              selected: m.id === S.sel,
              run: function () {
                open(m.id);
              }
            };
          }),
          { label: T.list }
        )
      );
    else {
      var empty = el('div', 'tm-empty');
      empty.appendChild(el('p', 'tm-empty-title', S.q.trim() ? fill(T.noMatch, { q: S.q.trim() }) : T.none));
      if (!S.q.trim()) empty.appendChild(el('p', 'tm-empty-hint', T.noneHint));
      listBody.push(empty);
    }
    var listPane = tk.pane({
      title: T.box[S.box],
      sub: unreadIn(S.box) ? fill(T.unreadCount, { n: ctx.num(unreadIn(S.box)) }) : null,
      large: true,
      k: 'mail-list',
      label: T.list,
      lead: S.side
        ? []
        : [
            tk.sideKey(false, function () {
              ctx.set({ side: true });
              later('side-' + S.box);
            })
          ],
      actions: [
        {
          label: T.compose,
          icon: 'pencil',
          k: 'mail-compose',
          keys: mod + ' N',
          run: function () {
            compose('new');
          }
        }
      ],
      body: listBody
    });

    /* ---- the message ---- */
    var m = find(S.sel);
    var detailBody;
    if (m && inBox(m, S.box)) {
      var w = words(m);
      var head = el('div', 'tm-head');
      var av = el('span', 'tm-avatar', initials(w.from));
      av.setAttribute('aria-hidden', 'true');
      head.appendChild(av);
      var who = el('div', 'tm-who');
      var line = el('div', 'tm-who-line');
      line.appendChild(el('strong', 'tm-from', w.from));
      line.appendChild(el('span', 'tm-when', w.time));
      who.appendChild(line);
      var to = el('p', 'tm-to');
      to.appendChild(document.createTextNode(T.to + ': '));
      var addr = el('bdi', null, w.to || (m.box === 'sent' ? w.addr : T.me));
      to.appendChild(addr);
      who.appendChild(to);
      head.appendChild(who);
      var article = el('article', 'tm-article');
      article.appendChild(head);
      article.appendChild(el('h3', 'tm-subject', w.subject));
      var text = el('div', 'tm-text');
      w.body.forEach(function (p) {
        text.appendChild(el('p', null, p));
      });
      article.appendChild(text);
      // The message's main key: the identity's own button.
      var replyKey = ctx.button(T.reply);
      replyKey.setAttribute('data-k', 'mail-reply-big');
      replyKey.classList.add('tm-reply');
      replyKey.addEventListener('click', function () {
        compose('reply');
      });
      article.appendChild(replyKey);
      detailBody = [article];
    } else {
      var pick = el('div', 'tm-pick');
      pick.appendChild(el('p', null, T.pick));
      detailBody = [pick];
    }
    var has = !!(m && inBox(m, S.box));
    var detailPane = tk.pane({
      k: 'mail-detail',
      label: T.message,
      back: {
        label: T.box[S.box],
        k: 'mail-back',
        run: function () {
          ctx.set({ show: 'list' });
          later('row-' + S.sel);
        }
      },
      actions: [
        {
          label: m && m.flag ? T.unflag : T.flag,
          icon: 'flag',
          k: 'mail-flag',
          pressed: !!(m && m.flag),
          disabled: !has,
          run: toggleFlag
        },
        {
          label: T.move,
          icon: 'folder',
          k: 'mail-move',
          expanded: S.pop === 'move',
          disabled: !has,
          run: function () {
            ctx.set({ pop: S.pop === 'move' ? null : 'move' });
          }
        },
        {
          label: T.archive,
          icon: 'archive',
          k: 'mail-archive',
          keys: mod + ' E',
          disabled: !has || (m && m.box === 'archive'),
          run: function () {
            moveTo('archive', T.archived);
          }
        },
        {
          label: T.del,
          icon: 'trash',
          k: 'mail-delete',
          keys: mod + ' ⌫',
          tone: 'danger',
          disabled: !has || (m && m.box === 'trash'),
          run: function () {
            moveTo('trash', T.deleted);
          }
        },
        {
          label: T.reply,
          icon: 'reply',
          k: 'mail-reply',
          keys: mod + ' R',
          disabled: !has,
          run: function () {
            compose('reply');
          }
        },
        {
          label: T.keys,
          icon: 'keyboard',
          k: 'mail-keys',
          keys: mod + ' /',
          run: function () {
            ctx.set({ keys: true, pop: null });
          }
        }
      ],
      body: detailBody
    });

    var screen = tk.screen({
      side: side,
      sideOpen: S.side,
      list: listPane,
      detail: detailPane,
      show: S.show,
      label: T.app
    });

    /* ---- overlays ---- */
    if (S.pop === 'move' && has) {
      var ul = el('ul', 'tm-moves');
      BOXES.forEach(function (b) {
        if (b[0] === 'flagged' || b[0] === 'drafts' || b[0] === m.box) return;
        var li = el('li');
        var k = tk.action({
          label: T.box[b[0]],
          text: true,
          k: 'move-' + b[0],
          run: function () {
            moveTo(b[0], fill(T.moved, { box: T.box[b[0]] }));
            later('mail-move');
          }
        });
        k.classList.add('tm-move');
        li.appendChild(k);
        ul.appendChild(li);
      });
      tk.popover(ul, {
        title: T.moveTo,
        k: 'mail-move-pop',
        side: 'end',
        top: 70,
        inset: 120,
        width: 260,
        onClose: function () {
          ctx.set({ pop: null });
          later('mail-move');
        }
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.sheet) {
      var sh = S.sheet;
      var form = el('div', 'tm-form');
      var toField = ctx.input('text', { label: T.to, type: 'email', value: sh.to, placeholder: T.toHint });
      var toInput = toField.querySelector('input');
      toInput.setAttribute('data-k', 'mail-to');
      toInput.setAttribute('dir', 'ltr');
      if (sh.error) {
        toInput.setAttribute('aria-invalid', 'true');
        toInput.setAttribute('aria-describedby', 'tm-to-error');
      }
      if (!sh.to) toInput.setAttribute('data-autofocus', '');
      toInput.addEventListener('input', function () {
        ctx.keep({ sheet: Object.assign({}, S.sheet, { to: toInput.value }) });
      });
      form.appendChild(toField);
      if (sh.error) {
        var err = el('p', 'tm-error', sh.error);
        err.id = 'tm-to-error';
        err.setAttribute('role', 'alert');
        form.appendChild(err);
      }
      var subField = ctx.input('text', { label: T.subject, value: sh.subject });
      var subInput = subField.querySelector('input');
      subInput.setAttribute('data-k', 'mail-subject');
      subInput.addEventListener('input', function () {
        ctx.keep({ sheet: Object.assign({}, S.sheet, { subject: subInput.value }) });
      });
      form.appendChild(subField);
      var bodyField = ctx.input('textarea', { label: T.body, value: sh.body });
      var area = bodyField.querySelector('textarea');
      area.setAttribute('data-k', 'mail-body');
      area.rows = 8;
      if (sh.to) area.setAttribute('data-autofocus', '');
      area.addEventListener('input', function () {
        ctx.keep({ sheet: Object.assign({}, S.sheet, { body: area.value }) });
      });
      form.appendChild(bodyField);
      tk.sheet(form, {
        title: sh.kind === 'reply' ? T.reply : T.compose,
        k: 'mail-sheet',
        done: T.send,
        onDone: send,
        onClose: function () {
          ctx.set({ sheet: null });
          later(sh.kind === 'reply' ? 'mail-reply' : 'mail-compose');
        }
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.keys) {
      var K = T.shortcut;
      tk.keys(
        [
          {
            title: T.groups.mail,
            items: [
              { label: K.compose, keys: [mod, 'N'] },
              { label: K.reply, keys: [mod, 'R'] },
              { label: K.archive, keys: [mod, 'E'] },
              { label: K.del, keys: [mod, '⌫'] }
            ]
          },
          {
            title: T.groups.move,
            items: [
              { label: K.next, keys: ['↓'] },
              { label: K.prev, keys: ['↑'] },
              { label: K.search, keys: [mod, 'F'] }
            ]
          },
          {
            title: T.groups.view,
            items: [
              { label: K.side, keys: [mod, '⌥', 'S'] },
              { label: K.keys, keys: [mod, '/'] }
            ]
          }
        ],
        {
          k: 'mail-keys-panel',
          onClose: function () {
            ctx.set({ keys: false });
            later('mail-keys');
          }
        }
      ).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.toast) {
      var t = ctx.alert('toast', S.toast.text);
      t.classList.add('tm-toast');
      if (S.undo) {
        var u = el('button', 'hw-toast-action', T.undo);
        u.type = 'button';
        u.setAttribute('data-k', 'mail-undo');
        u.addEventListener('click', undo);
        t.appendChild(u);
      }
      screen.appendChild(t);
    }

    // The keyboard: ⌘ shortcuts anywhere in the app; Esc closes what is open (the kit's boxes close themselves).
    tk.onKeys(screen, {
      'mod+n': function () {
        compose('new');
      },
      'mod+r': function () {
        if (has) compose('reply');
      },
      'mod+e': function () {
        if (has && m.box !== 'archive') moveTo('archive', T.archived);
      },
      'mod+backspace': function () {
        if (has && m.box !== 'trash') moveTo('trash', T.deleted);
      },
      'mod+f': function () {
        ctx.set({ show: 'list' });
        later('mail-search');
      },
      'mod+/': function () {
        ctx.set({ keys: !S.keys });
      },
      'mod+enter': function () {
        if (S.sheet) send();
      }
    });
    screen.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || S.sheet || S.keys || S.pop) return;
      // In the message, the arrows step through the list (the list's own rows move the focus themselves).
      if (e.target.closest && e.target.closest('.tb-col--detail') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        step(e.key === 'ArrowDown' ? 1 : -1);
      }
    });

    return tk.frame({ screen: screen, label: T.app, date: digits(T.date) });
  }

  var CSS = [
    '.tm-search { padding: 0 14px 8px; }',
    '.tm-search > * { margin: 0; }',
    '.tm-filters { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 14px 6px; }',
    '.tm-chip { block-size: 32px; border: 1px solid var(--color-border); font-size: 14px; }',
    '.tm-chip[aria-pressed="true"] { border-color: transparent; }',
    '.tm-count { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.tm-meta { display: inline-flex; align-items: center; gap: 6px; }',
    '.tm-flag { inline-size: 8px; block-size: 8px; border-radius: 2px; background: var(--color-warning); }',
    '.tb-row[aria-current] .tm-flag { background: currentColor; }',
    '.tm-empty, .tm-pick { display: grid; place-content: center; gap: 6px; min-block-size: 60%; padding: 40px 24px; text-align: center; color: var(--color-muted-text); }',
    '.tm-pick { min-block-size: 100%; font-size: 18px; }',
    '.tm-empty-title { font-weight: 600; color: var(--color-on-surface); }',
    '.tm-empty-hint { font-size: 14px; }',
    '.tm-article { max-inline-size: 720px; margin-inline: auto; padding: 8px 36px 48px; }',
    '.tm-head { display: flex; gap: 14px; align-items: flex-start; padding-block: 8px 18px; border-block-end: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.tm-avatar { flex: none; display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-weight: 700; }',
    '.tm-who { flex: 1; min-inline-size: 0; }',
    '.tm-who-line { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }',
    '.tm-from { font-size: 17px; }',
    '.tm-when { font: 14px var(--font-numerals); color: var(--color-muted-text); }',
    '.tm-to { margin-block-start: 2px; font-size: 14px; color: var(--color-muted-text); }',
    '.tm-subject { margin-block: 20px 14px; font: 700 26px/1.3 var(--font-heading); }',
    '.tm-text { display: grid; gap: 12px; font-size: 17px; line-height: 1.7; }',
    '.tm-reply { margin-block-start: 28px; }',
    '.tm-moves { display: grid; padding: 0 6px 4px; }',
    '.tm-move { inline-size: 100%; justify-items: start; border-radius: 10px; color: var(--color-on-surface); font-weight: 400; }',
    '.tm-form { display: grid; gap: 14px; }',
    '.tm-form textarea { min-block-size: 160px; resize: vertical; }',
    '.tm-error { margin-block-start: -6px; font-size: 14px; color: var(--color-danger); }',
    '.tm-toast { position: absolute; z-index: 80; inset-block-end: calc(var(--dv-bottom) + 20px); inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 14px; }',
    '.scene[dir="rtl"] .tm-toast { translate: 50% 0; }',
    '@container dv-screen (max-width: 640px) { .tm-article { padding-inline: 18px; } .tm-subject { font-size: 22px; } }'
  ].join('\n');

  H.scenes['tablet-mail'] = {
    css: CSS, // the tablet kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'tablet'
  };
})(typeof self !== 'undefined' ? self : this);
