/*
 * Screen patterns (catalog plan, phase 3, 2026-12-07): the shapes a screen can take, shared across domains. A domain
 * says what a screen is for (blueprints.js); a pattern says how such a screen is laid out. «A list with filters»
 * serves a store's products, a menu, the courses and the employees; each of its forms (a card grid, rows, sections,
 * big cards) is drawn live in the identity, and the one the user picks goes into the files: how the screen is laid
 * out, in words, and its reference markup and CSS in the identity's own variables.
 *
 * The owner approved 42 patterns in 11 groups (2026-12-07); they get their forms in batches. This file holds the
 * list, the groups, which domain screen uses which pattern, and the rules; each pattern's forms are a file of its own
 * in picker/patterns/, loaded when needed (the page stays light on a phone). In Node every pattern file is read when
 * asked for.
 * Browser: window.Hawiya.patterns; Node: require.
 *
 *   list()                       -> the 42 patterns, in order ({ id, group, name })
 *   groups()                     -> the 11 groups, in order ({ id, name, patterns: [ids] })
 *   info(id)                     -> a pattern's { id, group, name } or null
 *   drawn(id)                    -> true when the pattern has its forms (a file in picker/patterns/)
 *   get(id)                      -> a drawn pattern with its forms, or null (browser: null until its file is loaded)
 *   loaded(id), ensure(id)       -> as blueprints.js: whether its file is there; (browser) a promise of get(id)
 *   register(pattern)            -> (the pattern files) adds a pattern's forms
 *   linkOf(domain, screen, type) -> the pattern a domain's screen takes in a project type, or null
 *   links()                      -> a copy of the table of links (the tests check it against the domains)
 *   offered(domain, scr, type)   -> { pattern, forms, bound } for a screen whose pattern is drawn and loaded, else
 *                                   null; bound: the screen's forms are a part of the identity (scr.variants), and
 *                                   only the forms that part has are offered
 *   chosen(domain, scr, ext, type) -> the id of the screen's form: the identity part's (bound), the one the user
 *                                   picked (extensions.blueprint.forms), else the pattern's first
 *   form(patternId, formId)      -> a form, or null
 *   html(form, lang)             -> the form's reference markup as text (the files)
 *   build(doc, form, lang)       -> the same as DOM nodes (the preview, the thumbnails), never parsed from text
 *   frameCss(form)               -> its CSS for a frame in the page: the 768px rule asks the frame (container pt)
 *   contract(ext, type, lang, codeLang, own) -> per kept screen with a pattern: { screen, pattern, form, formId,
 *                                   layout } and the forms used, once each, with their code (its texts in codeLang);
 *                                   null without a blueprint or without a screen that has a drawn pattern. own (the
 *                                   files only) fits them to the identity's own parts: see fitted
 *   needed(ext, type)            -> the drawn patterns the kept screens take (their domain loaded)
 *   pendingFor(identity)         -> (browser) a promise while those patterns' files are loading, else null
 *   allFormIds()                 -> (Node) every drawn form's id, once each (the identity schema lists them)
 *   both, tag                    -> what the pattern files are written with
 */
(function (root, factory) {
  var node = typeof module === 'object' && module && module.exports;
  if (node) module.exports = factory(true);
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.patterns = factory(false);
  }
})(typeof self !== 'undefined' ? self : this, function (NODE) {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  function both(ar, en) {
    return { ar: ar, en: en };
  }

  // The owner's list (2026-12-07): 11 groups, 42 patterns. Emails are a project type of their own (phase 7).
  var GROUPS = [
    {
      id: 'entry',
      name: both('الدخول وأول مرة', 'Entry and first run'),
      patterns: [
        ['signin', both('الدخول والتسجيل', 'Sign in and sign up')],
        ['onboarding', both('التعريف أول مرة', 'First run')]
      ]
    },
    {
      id: 'home',
      name: both('الرئيسية', 'Home'),
      patterns: [
        ['siteHome', both('رئيسية موقع', 'Website home')],
        ['appHome', both('رئيسية تطبيق', 'App home')],
        ['overview', both('لوحة نظرة عامة', 'Overview dashboard')]
      ]
    },
    {
      id: 'browse',
      name: both('التصفّح', 'Browsing'),
      patterns: [
        ['list', both('قائمة مع تصفية', 'List with filters')],
        ['search', both('البحث ونتائجه', 'Search and results')],
        ['map', both('خريطة مع قائمة', 'Map with a list')],
        ['details', both('صفحة التفاصيل', 'Details page')]
      ]
    },
    {
      id: 'buy',
      name: both('الشراء والدفع', 'Buying and paying'),
      patterns: [
        ['cart', both('السلة', 'Cart')],
        ['checkout', both('الدفع', 'Checkout')],
        ['confirmation', both('تأكيد الطلب', 'Order confirmation')],
        ['invoice', both('الفاتورة والإيصال', 'Invoice and receipt')],
        ['pricing', both('الأسعار والباقات', 'Pricing and plans')],
        ['billing', both('الاشتراك والفوترة', 'Subscription and billing')]
      ]
    },
    {
      id: 'follow',
      name: both('المتابعة', 'Following up'),
      patterns: [
        ['orders', both('الطلبات وسجلها', 'Orders and their history')],
        ['tracking', both('التتبّع بالمراحل', 'Tracking by steps')],
        ['activity', both('سجل النشاط', 'Activity log')]
      ]
    },
    {
      id: 'time',
      name: both('الوقت', 'Time'),
      patterns: [
        ['slot', both('اختيار موعد', 'Picking a time')],
        ['calendar', both('التقويم', 'Calendar')],
        ['bookings', both('المواعيد والحجوزات', 'Appointments and bookings')]
      ]
    },
    {
      id: 'talk',
      name: both('التواصل', 'Talking'),
      patterns: [
        ['chat', both('المحادثة', 'Chat')],
        ['aiChat', both('محادثة الذكاء الاصطناعي', 'AI chat')],
        ['notifications', both('الإشعارات', 'Notifications')],
        ['comments', both('التعليقات والنقاش', 'Comments and discussion')],
        ['reviews', both('التقييمات', 'Ratings and reviews')]
      ]
    },
    {
      id: 'work',
      name: both('أدوات العمل', 'Work tools'),
      patterns: [
        ['table', both('الجدول', 'Table')],
        ['board', both('لوحة بأعمدة', 'Board with columns')],
        ['record', both('سجلّ مع لوحة جانبية', 'Record with a side panel')],
        ['approvals', both('طابور الموافقات', 'Approvals queue')],
        ['reports', both('التقارير', 'Reports')]
      ]
    },
    {
      id: 'account',
      name: both('الحساب', 'Account'),
      patterns: [
        ['profile', both('الملف الشخصي', 'Profile')],
        ['settings', both('الإعدادات', 'Settings')],
        ['team', both('الفريق والصلاحيات', 'Team and roles')]
      ]
    },
    {
      id: 'content',
      name: both('المحتوى', 'Content'),
      patterns: [
        ['article', both('المقالة', 'Article')],
        ['gallery', both('معرض الصور والأعمال', 'Gallery')],
        ['faq', both('الأسئلة الشائعة', 'Questions and answers')],
        ['contact', both('التواصل ونموذج الطلب', 'Contact and request form')]
      ]
    },
    {
      id: 'help',
      name: both('أدوات مساعدة', 'Helpers'),
      patterns: [
        ['wizard', both('نموذج طويل بالخطوات', 'Long form in steps')],
        ['upload', both('رفع الملفات', 'Uploading files')],
        ['share', both('المشاركة والدعوة', 'Sharing and inviting')],
        ['blank', both('صفحات الفراغ والخطأ والصيانة', 'Empty, error and maintenance pages')]
      ]
    }
  ];

  var INDEX = [];
  GROUPS.forEach(function (g) {
    g.patterns.forEach(function (p) {
      INDEX.push({ id: p[0], group: g.id, name: p[1] });
    });
  });

  // The patterns that have their forms (batch 1 of phase 3; batch 2: buying and following up; batch 3: time and
  // talking). A pattern's file is picker/patterns/<id>.js.
  var DRAWN = [
    'signin',
    'appHome',
    'list',
    'details',
    'checkout',
    'settings',
    'cart',
    'confirmation',
    'invoice',
    'pricing',
    'billing',
    'orders',
    'tracking',
    'activity',
    'slot',
    'calendar',
    'bookings',
    'chat',
    'aiChat',
    'notifications',
    'comments',
    'reviews',
    'overview',
    'table',
    'board',
    'record',
    'approvals',
    'reports',
    'profile',
    'team',
    'onboarding',
    'siteHome',
    'search',
    'map',
    'article',
    'gallery',
    'faq',
    'contact',
    'wizard',
    'upload',
    'share',
    'blank'
  ];

  /* Which pattern each domain screen takes. A value is a pattern id, or { type: id } where the screen is a different
     thing in a website and in a phone app (a website's home is not an app's home). Every sign-in screen (its forms
     are the account screens' layouts) takes «signin» without being listed. Batch 5 of phase 3 drew the last of the 42. */
  var APP = { 'mobile-app': 'appHome', website: 'siteHome' };
  var SHOP = { 'mobile-app': 'appHome', website: 'siteHome.shop' };
  var LINKS = {
    store: {
      product: 'details',
      cart: 'cart',
      checkout: 'checkout',
      confirmation: 'invoice',
      orders: 'orders',
      admin: 'overview.queue',
      home: 'siteHome.shop',
      search: 'search.results'
    },
    company: {
      home: 'siteHome',
      projects: 'gallery.mosaic',
      blog: 'article.index',
      contact: 'contact',
      quote: 'contact.request',
      notFound: 'blank'
    },
    news: {
      home: 'siteHome.front',
      section: 'list',
      tag: 'list',
      article: 'article',
      search: 'search',
      author: 'profile.centered',
      contact: 'contact'
    },
    courses: { catalog: 'list', courseDetail: 'details', enroll: 'checkout', admin: 'overview.queue' },
    events: {
      speakers: 'list',
      agenda: 'calendar.agenda',
      tickets: 'pricing',
      checkout: 'checkout',
      ticket: 'confirmation',
      myTickets: 'orders',
      admin: 'overview.queue'
    },
    booking: {
      home: APP,
      service: 'details',
      pickTime: 'slot',
      confirmation: 'confirmation',
      myAppointments: 'bookings',
      schedule: 'calendar.week'
    },
    delivery: {
      home: 'appHome',
      restaurant: 'list',
      dish: 'details',
      cart: 'checkout',
      tracking: 'tracking',
      orders: 'orders',
      rating: 'reviews.write',
      operations: 'overview',
      search: 'search',
      addresses: 'map.pin'
    },
    travel: {
      results: 'list',
      hotelDetail: 'details',
      flightDetail: 'details',
      payment: 'checkout',
      confirmation: 'confirmation',
      myTrips: 'bookings',
      search: 'search.form'
    },
    fitness: { onboarding: 'onboarding', today: 'appHome', profile: 'settings' },
    wallet: { home: 'appHome', activity: 'list', txDetail: 'invoice', profile: 'settings' },
    crm: {
      overview: 'overview',
      pipeline: 'board.summary',
      deal: 'record',
      contacts: 'table',
      search: 'search',
      profile: 'record',
      settings: 'settings'
    },
    projects: {
      board: 'board',
      list: 'table.grouped',
      task: 'record.doc',
      members: 'team.invite',
      calendar: 'calendar',
      inbox: 'notifications',
      activity: 'activity',
      settings: 'settings'
    },
    assistant: {
      newChat: 'aiChat',
      conversation: 'aiChat.thread',
      usage: 'billing',
      attachments: 'upload',
      share: 'share',
      team: 'team',
      settings: 'settings'
    },
    saas: {
      home: 'siteHome',
      signup: 'wizard',
      onboarding: 'onboarding.checklist',
      pricing: 'pricing',
      checkout: 'checkout',
      billing: 'billing',
      invoice: 'invoice',
      team: 'team',
      settings: 'settings'
    },
    hr: {
      home: 'overview.queue',
      employees: 'table',
      employeeProfile: 'record.tabs',
      approvals: 'approvals',
      leaveCalendar: 'calendar',
      settings: 'settings'
    },
    inventory: {
      overview: 'overview.split',
      products: 'table',
      sales: 'table.scroll',
      reports: 'reports',
      staff: 'team.roles'
    },
    restaurant: {
      home: SHOP,
      branches: 'map.sheet',
      menu: 'list',
      item: 'details',
      reservation: 'slot',
      cart: 'checkout',
      tracking: 'tracking',
      orders: 'orders',
      kitchen: 'board.tickets'
    },
    realestate: {
      home: APP,
      results: 'map',
      property: 'details',
      contact: 'contact.choice',
      listProperty: 'wizard.side',
      myRequests: 'orders',
      agentDashboard: 'overview.queue'
    },
    government: {
      home: APP,
      services: 'list',
      service: 'details',
      apply: 'wizard',
      payment: 'checkout',
      requests: 'orders',
      appointments: 'slot.month',
      notifications: 'notifications'
    },
    charity: {
      home: APP,
      projects: 'list',
      project: 'details',
      donate: 'checkout',
      receipt: 'confirmation',
      myDonations: 'orders'
    },
    marketplace: {
      home: SHOP,
      sellerOnboarding: 'wizard.side',
      product: 'details',
      cart: 'cart',
      checkout: 'checkout',
      orders: 'orders',
      messages: 'chat.thread',
      overview: 'overview.queue'
    },
    community: {
      groups: 'list',
      post: 'comments',
      messages: 'chat',
      notifications: 'notifications',
      events: 'bookings',
      author: 'profile',
      moderation: 'approvals.cards'
    },
    portfolio: {
      home: 'siteHome',
      work: 'gallery',
      caseStudy: 'article.case',
      blog: 'article.index',
      contact: 'contact.request',
      testimonials: 'reviews.wall',
      bookCall: 'slot.month',
      notFound: 'blank'
    }
  };

  var DATA = {};
  function info(id) {
    for (var i = 0; i < INDEX.length; i++) if (INDEX[i].id === id) return INDEX[i];
    return null;
  }
  function drawn(id) {
    return DRAWN.indexOf(id) !== -1;
  }
  function register(p) {
    var i = p && info(p.id);
    if (!i || !drawn(p.id)) throw new Error('Hawiya.patterns: no drawn pattern ' + (p && p.id));
    p.name = i.name;
    p.group = i.group;
    p.forms.forEach(function (f) {
      f.pattern = p.id;
    });
    DATA[p.id] = p;
    return p;
  }
  function get(id) {
    if (hasOwn(DATA, id)) return DATA[id];
    if (!drawn(id)) return null;
    if (NODE) return register(require('../../patterns/' + id + '.js'));
    return null;
  }
  function loaded(id) {
    return hasOwn(DATA, id);
  }
  var loading = {};
  function ensure(id) {
    if (loaded(id)) return Promise.resolve(DATA[id]);
    if (!drawn(id)) return Promise.reject(new Error('Hawiya.patterns: no drawn pattern ' + id));
    if (NODE) return Promise.resolve(get(id));
    if (!loading[id])
      loading[id] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'patterns/' + id + '.js';
        s.onload = function () {
          if (loaded(id)) resolve(DATA[id]);
          else reject(new Error('Hawiya.patterns: patterns/' + id + '.js did not register'));
        };
        s.onerror = function () {
          delete loading[id];
          s.remove();
          reject(new Error('Hawiya.patterns: could not load patterns/' + id + '.js'));
        };
        document.head.appendChild(s);
      });
    return loading[id];
  }

  function signinScreen(scr) {
    return !!(scr && scr.variants && scr.variants.element === 'account' && scr.variants.part === 'layout');
  }
  // A link is 'pattern', or 'pattern.form' when another form suits the screen better as a start (a delivery
  // rating is a review being written, not a page of reviews).
  function rawLink(domain, scr, type) {
    if (signinScreen(scr)) return 'signin';
    var map = hasOwn(LINKS, domain) ? LINKS[domain] : null;
    var v = map && scr && hasOwn(map, scr.id) ? map[scr.id] : null;
    if (v && typeof v === 'object') v = hasOwn(v, type) ? v[type] : null;
    return v || null;
  }
  function linkOf(domain, scr, type) {
    var v = rawLink(domain, scr, type);
    return v ? v.split('.')[0] : null;
  }

  function form(pid, fid) {
    var p = get(pid);
    if (!p) return null;
    for (var i = 0; i < p.forms.length; i++) if (p.forms[i].id === fid) return p.forms[i];
    return null;
  }

  function offered(domain, scr, type) {
    var pid = linkOf(domain, scr, type);
    var p = pid ? get(pid) : null;
    if (!p) return null;
    var bound = !!scr.variants;
    var forms = p.forms;
    if (bound) {
      var ids = scr.variants.values.map(function (x) {
        return x[0];
      });
      forms = forms.filter(function (f) {
        return ids.indexOf(f.id) !== -1;
      });
      if (!forms.length) return null;
    }
    return { pattern: p, forms: forms, bound: bound };
  }

  // The identity part a bound screen's forms set (the account screens' layout, the store's checkout).
  function partOf(scr, ext) {
    var v = scr && scr.variants;
    if (!v || !ext) return null;
    var group = v.element === 'commerce' ? ext.site && ext.site.commerce : v.element === 'account' ? ext.account : null;
    return group && hasOwn(group, v.part) ? group[v.part] : null;
  }

  function chosen(domain, scr, ext, type) {
    var o = offered(domain, scr, type);
    if (!o) return null;
    var ids = o.forms.map(function (f) {
      return f.id;
    });
    var want = o.bound
      ? partOf(scr, ext)
      : ext && ext.blueprint && ext.blueprint.forms && hasOwn(ext.blueprint.forms, scr.id)
        ? ext.blueprint.forms[scr.id]
        : null;
    if (ids.indexOf(want) !== -1) return want;
    var start = (rawLink(domain, scr, type) || '').split('.')[1];
    return ids.indexOf(start) !== -1 ? start : ids[0];
  }

  /* ---------- a form's markup: a small tree, written once, drawn as DOM or written out as text ----------
     A node is [selector, attrs?, ...children]: the selector is 'tag.class.class', attrs an optional plain object, a
     child a node, a text ({ ar, en } or a string) or a list of nodes. */
  function tag(sel) {
    return [sel].concat(Array.prototype.slice.call(arguments, 1));
  }
  function textOf(x, lang) {
    if (typeof x === 'string') return x;
    return x && typeof x === 'object' && !Array.isArray(x) && hasOwn(x, 'ar') ? x[lang] : null;
  }
  function parts(n) {
    var sel = n[0].split('.');
    var rest = n.slice(1);
    var attrs =
      rest.length && rest[0] && typeof rest[0] === 'object' && !Array.isArray(rest[0]) && !hasOwn(rest[0], 'ar')
        ? rest.shift()
        : null;
    return { tag: sel[0] || 'div', cls: sel.slice(1), attrs: attrs || {}, kids: rest };
  }
  var VOID = ['img', 'input', 'br', 'hr'];
  // A node's children with the lists (made by a loop) opened up.
  function flat(kids) {
    var out = [];
    kids.forEach(function (k) {
      if (k === null || k === undefined) return;
      if (Array.isArray(k) && typeof k[0] !== 'string') out.push.apply(out, flat(k));
      else out.push(k);
    });
    return out;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function html(f, lang) {
    var L = lang === 'en' ? 'en' : 'ar';
    var out = [];
    function walk(n, depth) {
      var pad = new Array(depth + 1).join('  ');
      var t = textOf(n, L);
      if (t !== null) return out.push(pad + esc(t));
      if (!Array.isArray(n)) return;
      if (typeof n[0] !== 'string')
        return n.forEach(function (c) {
          walk(c, depth);
        });
      if (isNote(n)) return out.push(pad + '<!-- ' + n[1] + ' -->');
      var p = parts(n);
      var open = '<' + p.tag + (p.cls.length ? ' class="' + p.cls.join(' ') + '"' : '');
      Object.keys(p.attrs).forEach(function (k) {
        var v = textOf(p.attrs[k], L);
        open += v === '' ? ' ' + k : ' ' + k + '="' + esc(v === null ? p.attrs[k] : v) + '"';
      });
      open += '>';
      if (VOID.indexOf(p.tag) !== -1) return out.push(pad + open);
      var kids = flat(p.kids);
      var simple = kids.length === 1 && textOf(kids[0], L) !== null;
      if (!kids.length || simple)
        return out.push(pad + open + (simple ? esc(textOf(kids[0], L)) : '') + '</' + p.tag + '>');
      out.push(pad + open);
      // A long run of the same item (the cards of a grid, the rows of a list: 4 or more) is written twice, then a note.
      var run = function (at) {
        var k = 0;
        while (at + k < kids.length && Array.isArray(kids[at + k]) && kids[at + k][0] === kids[at][0]) k++;
        return k;
      };
      for (var i = 0; i < kids.length;) {
        var count = Array.isArray(kids[i]) && !isNote(kids[i]) ? run(i) : 1;
        if (count < 4) {
          for (var j = 0; j < count; j++) walk(kids[i + j], depth + 1);
        } else {
          walk(kids[i], depth + 1);
          walk(kids[i + 1], depth + 1);
          out.push(pad + '  <!-- ' + (L === 'ar' ? 'والمثل لكل عنصر' : 'the same for each item') + ' -->');
        }
        i += count;
      }
      out.push(pad + '</' + p.tag + '>');
    }
    walk(f.tree, 0);
    return out.join('\n');
  }
  function build(doc, f, lang) {
    var L = lang === 'en' ? 'en' : 'ar';
    var frag = doc.createDocumentFragment();
    function walk(n, into) {
      var t = textOf(n, L);
      if (t !== null) return into.appendChild(doc.createTextNode(t));
      if (!Array.isArray(n)) return;
      if (typeof n[0] !== 'string')
        return n.forEach(function (c) {
          walk(c, into);
        });
      var p = parts(n);
      var e = doc.createElement(p.tag);
      if (p.cls.length) e.className = p.cls.join(' ');
      Object.keys(p.attrs).forEach(function (k) {
        var v = textOf(p.attrs[k], L);
        e.setAttribute(k, v === null ? String(p.attrs[k]) : v);
      });
      p.kids.forEach(function (k) {
        walk(k, e);
      });
      into.appendChild(e);
    }
    walk(f.tree, frag);
    return frag;
  }

  /* A form's CSS for a frame inside the page (the preview, the thumbnails): the files' second layout starts at a
     768px screen; a frame is narrower or wider than the page it sits in, so the rule asks the frame (a container named
     pt) instead, and a screen-height length (vh) is the frame's (var(--pt-vh): one hundredth of its height). */
  function frameCss(f) {
    return f.css
      .replace(/@media \(min-width: (\d+)px\)/g, '@container pt (min-width: $1px)')
      .replace(/(\d+(?:\.\d+)?)vh\b/g, 'calc(var(--pt-vh, 1vh) * $1)');
  }

  /* ---------- a form beside the parts the user chose (2026-12-22) ----------
     A layout drew a first screen, a last call, an icon's box and a heading of its own, and DESIGN.md described the
     chosen ones next to it: two builders found the page described twice, in two ways. In the files a layout now leaves
     to a chosen part what that part says. own is generate.js's (layoutParts):
       heading    what replaces the line height of a heading ('var(--line-height-heading)')
       container  the box around an icon: none, circle, square or rounded; for the classes the form names in icons
       parts      null, or the website parts the user chose: { header, footer, hero, stats, logos, features,
                  testimonials, gallery, cta, product }, each { id, form, where }
     A form whose layout says the shape of an icon's box has `boxed`: per language [the words, what they become when the
     box is the chosen container].
     A form that draws such parts has `site`, its layout again piece by piece (English, as DESIGN.md is):
       { screen, line, at }                   a line about a block that goes when that screen is not wanted
       { line } or { text }                   a line no part speaks for: the number of one in layout.en, or its words
       { part, name, at, holds, like, text }  a line about a part: name begins it, holds is what the part contains
                                              here (it stays whichever is chosen), at the class of its element. like:
                                              the forms of the part the layout draws the same way; with one of those
                                              the line is `text` and the code stays, with any other the line points at
                                              the part and a comment stands in its place in the code. */
  function classesOf(n, into) {
    if (!Array.isArray(n)) return into;
    if (typeof n[0] === 'string') {
      if (n[0] === '!--') return into;
      parts(n).cls.forEach(function (k) {
        into[k] = true;
      });
      n = parts(n).kids;
    }
    n.forEach(function (k) {
      classesOf(k, into);
    });
    return into;
  }
  function isNote(n) {
    return Array.isArray(n) && n[0] === '!--';
  }
  // The tree with a comment in place of each element whose class is in notes; an element left with comments only goes.
  function cut(n, notes) {
    if (!Array.isArray(n)) return n;
    if (typeof n[0] !== 'string')
      return n.map(function (k) {
        return cut(k, notes);
      });
    var p = parts(n);
    for (var i = 0; i < p.cls.length; i++)
      if (hasOwn(notes, p.cls[i])) return notes[p.cls[i]] ? ['!--', notes[p.cls[i]]] : [];
    var had = flat(p.kids).length;
    var kids = flat(
      p.kids.map(function (k) {
        return cut(k, notes);
      })
    );
    if (had && kids.length && kids.every(isNote) && p.tag !== 'main') return kids;
    return [n[0], p.attrs].concat(kids);
  }
  // CSS without the rules of classes that are no longer in the markup (one rule a line, or one @media block).
  function cutCss(css, gone) {
    var keep = function (text) {
      return text.replace(/([^{}]+)\{([^{}]*)\}[ \t]*\n?/g, function (all, sel) {
        var left = sel.split(/,(?![^(]*\))/).filter(function (x) {
          return !(x.match(/\.[a-z][\w-]*/g) || []).some(function (k) {
            return hasOwn(gone, k.slice(1));
          });
        });
        if (!left.length) return '';
        return left.length === sel.split(/,(?![^(]*\))/).length
          ? all
          : /^\s*/.exec(sel)[0] + all.replace(sel, left.join(',').trim() + ' ').trim() + '\n';
      });
    };
    var out = '';
    var at = 0;
    css.replace(/(@[^{]+)\{((?:[^{}]*\{[^{}]*\})*\s*)\}[ \t]*\n?/g, function (all, head, body, i) {
      out += keep(css.slice(at, i));
      at = i + all.length;
      if (/^@keyframes/.test(head)) out += all;
      else {
        var inner = keep(body);
        if (inner.trim()) out += head + '{\n' + inner.replace(/^\s*\n/, '').replace(/\s*$/, '\n') + '}\n';
      }
      return all;
    });
    return out + keep(css.slice(at));
  }
  // A heading: the heading font, an h1 to h6, a title or a name, at a line height of its own under 1.5. A quote is text.
  function headingCss(css, value) {
    return css.replace(/([^{}]+)\{([^{}]*)\}/g, function (all, sel, body) {
      var m = /(^|[\s;])line-height: (1\.\d+)\s*(?=;|$)/.exec(body);
      var heading = /var\(--font-heading\)/.test(body) || /\bh[1-6]\b|-(title|name)\b/.test(sel);
      if (!m || !heading || +m[2] < 1.2 || +m[2] > 1.5 || /quote/.test(sel)) return all;
      return all.replace(m[0], m[1] + 'line-height: ' + value);
    });
  }
  var BOX = { circle: 'var(--radius-full)', square: '0', rounded: 'var(--radius-md)' };
  function iconCss(css, classes, container) {
    return css.replace(/([^{}]+)\{([^{}]*)\}/g, function (all, sel, body) {
      if (classes.indexOf(sel.trim().replace(/^\./, '')) === -1 || !/border-radius:/.test(body)) return all;
      if (BOX[container]) return all.replace(/border-radius: [^;]+/, 'border-radius: ' + BOX[container]);
      // No container: the icon alone, without the box, its size and its tint.
      return (
        sel +
        '{ ' +
        body.replace(/\s*(border-radius|background|border|inline-size|block-size|place-items): [^;]+;/g, '').trim() +
        ' }'
      );
    });
  }
  // The lines of a layout. With the chosen container around its icons (iconCss) the words name that container, not the
  // box the form draws.
  function linesOf(f, own, lang) {
    var words = own && own.container && f.boxed && f.boxed[lang];
    return f.layout[lang].map(function (text) {
      return words ? text.split(words[0]).join(words[1]) : text;
    });
  }
  function fitted(f, own, unwanted) {
    var out = { tree: f.tree, css: f.css, layout: null };
    if (!own) return out;
    var notes = {};
    var lines = linesOf(f, own, 'en');
    if (own.parts && f.site)
      out.layout = f.site
        .map(function (piece) {
          if (piece.screen && unwanted(piece.screen)) {
            notes[piece.at] = '';
            return null;
          }
          var p = piece.part && own.parts[piece.part];
          if (!p) return piece.text || lines[piece.line];
          if (piece.like && piece.like.indexOf(p.form) !== -1) return piece.text;
          notes[piece.at] = piece.name + ': see ' + p.where + ' (' + p.id + ')';
          return (
            piece.name +
            ': the chosen one (`' +
            p.id +
            '`), as ' +
            p.where +
            ' describes it.' +
            (piece.holds ? ' ' + piece.holds : '')
          );
        })
        .filter(Boolean);
    if (Object.keys(notes).length) {
      out.tree = cut(f.tree, notes);
      var left = classesOf(out.tree, {});
      var gone = {};
      Object.keys(classesOf(f.tree, {})).forEach(function (k) {
        if (!hasOwn(left, k)) gone[k] = true;
      });
      out.css = cutCss(f.css, gone);
    }
    if (own.heading) out.css = headingCss(out.css, own.heading);
    if (own.container && f.icons) out.css = iconCss(out.css, f.icons, own.container);
    return out;
  }

  /* ---------- the files ---------- */
  function blueprints() {
    return NODE ? require('./blueprints.js') : self.Hawiya && self.Hawiya.blueprints;
  }
  // The patterns the kept screens of an identity's domain take (its domain loaded), drawn ones only.
  function needed(ext, type) {
    var choice = ext && ext.blueprint;
    var bp = blueprints();
    var b = choice && bp ? bp.get(choice.domain) : null;
    var out = [];
    if (b)
      b.screens.forEach(function (scr) {
        var pid = choice.screens.indexOf(scr.id) !== -1 ? linkOf(b.id, scr, type) : null;
        if (pid && drawn(pid) && out.indexOf(pid) === -1) out.push(pid);
      });
    return out;
  }
  function pendingFor(identity) {
    var ext = identity && identity.extensions;
    var type = identity && identity.project && identity.project.type;
    var wait = needed(ext, type).filter(function (pid) {
      return !loaded(pid);
    });
    return wait.length ? Promise.all(wait.map(ensure)) : null;
  }

  function contract(ext, type, lang, codeLang, own) {
    var choice = ext && ext.blueprint;
    var bp = blueprints();
    var b = choice && bp ? bp.get(choice.domain) : null;
    if (!b) return null;
    var L = lang === 'en' ? 'en' : 'ar';
    var C = codeLang === 'en' ? 'en' : 'ar';
    var screens = [];
    var used = [];
    // A screen the blueprint has and the user left out.
    var gone = function (id) {
      return (
        choice.screens.indexOf(id) === -1 &&
        b.screens.some(function (x) {
          return x.id === id;
        })
      );
    };
    b.screens.forEach(function (scr) {
      if (choice.screens.indexOf(scr.id) === -1) return;
      var o = offered(b.id, scr, type);
      if (!o) return;
      var f = form(o.pattern.id, chosen(b.id, scr, ext, type));
      screens.push({
        screen: scr.id,
        pattern: o.pattern.name[L],
        form: f.name[L],
        formId: o.pattern.id + '.' + f.id,
        layout: fitted(f, own, gone).layout || linesOf(f, own, L)
      });
      if (used.indexOf(f) === -1) used.push(f);
    });
    if (!screens.length) return null;
    return {
      screens: screens,
      forms: used.map(function (f) {
        var p = f.pattern;
        var x = fitted(f, own, gone);
        return { id: p + '.' + f.id, pattern: get(p).name[L], name: f.name[L], html: html(x, C), css: x.css.trim() };
      })
    };
  }
  function allFormIds() {
    var out = [];
    DRAWN.forEach(function (id) {
      var p = get(id);
      if (p)
        p.forms.forEach(function (f) {
          if (out.indexOf(f.id) === -1) out.push(f.id);
        });
    });
    return out;
  }

  return {
    list: function () {
      return INDEX.slice();
    },
    groups: function () {
      return GROUPS.map(function (g) {
        return {
          id: g.id,
          name: g.name,
          patterns: g.patterns.map(function (p) {
            return p[0];
          })
        };
      });
    },
    info: info,
    drawn: drawn,
    get: get,
    loaded: loaded,
    ensure: ensure,
    register: register,
    linkOf: linkOf,
    links: function () {
      return JSON.parse(JSON.stringify(LINKS));
    },
    offered: offered,
    chosen: chosen,
    form: form,
    html: html,
    build: build,
    frameCss: frameCss,
    contract: contract,
    needed: needed,
    pendingFor: pendingFor,
    allFormIds: allFormIds,
    both: both,
    tag: tag
  };
});
