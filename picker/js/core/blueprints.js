/*
 * Project blueprints (catalog plan, phases 1 and 2, 2026-12-07): what a kind of project is made of, beyond its look.
 * Builds from the look-only pack carried the colors and fonts exactly, then invented the screens, the features and
 * the data. A blueprint names them: the users, the screens (each with its purpose, sections, states and acceptance
 * criteria), the features, what is stored, the navigation and ready texts in Arabic and English. The user keeps or
 * drops screens and features in the «Screens» panel; a screen's alternatives are parts of the identity that the
 * preview already draws (the store and payment, the account screens), so the files and the preview agree.
 *
 * This file holds the list of domains (id, name, project types) and the rules; each domain's content is a file of
 * its own in picker/blueprints/, loaded when that domain is chosen (the page stays light on a phone). In Node every
 * domain file is read when asked for.
 * Browser: window.Hawiya.blueprints; Node: require.
 *
 *   list()                      -> the domains, in order ({ id, name, types })
 *   info(id)                    -> a domain's { id, name, types } or null
 *   get(id)                     -> a domain's full blueprint, or null (in the browser: null until its file is loaded)
 *   forType(type)               -> the domains offered for a project type (an empty list for the others)
 *   loaded(id)                  -> true when get(id) has its content
 *   ensure(id)                  -> (browser) a promise of get(id), loading its file once
 *   pendingFor(identity)        -> (browser) a promise while the identity's domain is still loading, else null
 *   register(blueprint)         -> (the domain files) adds a domain's content
 *   defaults(id)                -> { domain, screens, features }: every screen and the features that start on
 *   normalize(choice)           -> the choice with known ids only, in the blueprint's order, required screens kept;
 *                                  the picked forms (forms) of kept screens only;
 *                                  null when it names no known (or loaded) blueprint
 *   screenIds(id), featureIds(id) -> a domain's ids, in order
 *   allScreenIds(), allFeatureIds() -> (Node) every domain's ids, once each (the identity schema lists them)
 *   variantOf(screen, ext)      -> the value of the identity part a screen's alternatives set, or null
 *   contract(ext, lang)         -> the chosen screens and features written out for the pack (describe.js and
 *                                  generate.js), or null when the identity has no blueprint
 *   both, screen, parts         -> what the domain files are written with
 */
(function (root, factory) {
  var node = typeof module === 'object' && module && module.exports;
  if (node) module.exports = factory(true);
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.blueprints = factory(false);
  }
})(typeof self !== 'undefined' ? self : this, function (NODE) {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  function both(ar, en) {
    return { ar: ar, en: en };
  }

  // The commerce and account values the alternatives set, with their names (the gallery's words for them).
  var CARD = [
    ['classic', both('بطاقة كلاسيكية: الصورة ثم الاسم والسعر', 'Classic card: picture, then name and price')],
    ['minimal', both('بلا إطار: الصورة والنص فقط', 'Frameless: picture and text only')],
    ['overlay', both('الاسم والسعر فوق الصورة', 'Name and price over the picture')],
    ['list', both('صفوف: صورة صغيرة وتفاصيل بجانبها', 'Rows: a small picture with details beside it')]
  ];
  var CART = [
    ['drawer', both('درج جانبي فوق الصفحة', 'A side drawer over the page')],
    ['page', both('صفحة خاصة بالسلة', 'A cart page of its own')]
  ];
  var CHECKOUT = [
    ['steps', both('بالخطوات: العنوان، الشحن، الدفع، المراجعة', 'In steps: address, shipping, payment, review')],
    ['one-page', both('صفحة واحدة بزر واحد', 'One page with one key')]
  ];
  var INVOICE = [
    ['simple', both('إيصال بسيط', 'A simple receipt')],
    ['vat', both('فاتورة ضريبية مبسطة برمز QR', 'A simplified tax invoice with a QR mark')]
  ];
  var ACCOUNT = [
    ['card', both('بطاقة في المنتصف', 'A centered card')],
    ['split', both('نصفان: هوية ونموذج', 'Split: brand and form')],
    ['plain', both('صفحة بسيطة', 'A plain page')],
    ['phone', both('بالجوال ورمز التحقق', 'Phone number and a code')],
    ['steps', both('خطوة بخطوة', 'Step by step')]
  ];

  function screen(id, opts) {
    return {
      id: id,
      required: !!opts.required,
      preview: opts.preview || null,
      variants: opts.variants || null,
      name: opts.name,
      purpose: opts.purpose,
      sections: opts.sections,
      states: opts.states,
      acceptance: opts.acceptance
    };
  }

  // The domains (owner's list, 2026-12-07; phase 2 batch 1 adds the nine after the store). Phase 7 offers eight of them
  // to a tablet app (lessons, bookings, customers, projects, the assistant, stock and the till, a restaurant, homes). A domain's file is
  // picker/blueprints/<id>.js. Within a project type they are offered in this order.
  var INDEX = [
    { id: 'store', types: ['website'], name: both('متجر إلكتروني', 'Online store') },
    { id: 'company', types: ['website'], name: both('موقع شركة وخدماتها', 'Company and services website') },
    { id: 'news', types: ['website'], name: both('أخبار ومدونة', 'News and blog') },
    { id: 'courses', types: ['website', 'web-app', 'tablet-app'], name: both('تعليم ودورات', 'Courses and learning') },
    { id: 'events', types: ['website'], name: both('فعاليات وتذاكر', 'Events and tickets') },
    {
      id: 'booking',
      types: ['website', 'mobile-app', 'tablet-app', 'pos-kiosk'],
      name: both('حجز مواعيد', 'Appointment booking')
    },
    { id: 'delivery', types: ['mobile-app'], name: both('توصيل طلبات', 'Order delivery') },
    { id: 'travel', types: ['mobile-app'], name: both('سفر وحجوزات', 'Travel and bookings') },
    { id: 'fitness', types: ['mobile-app'], name: both('لياقة وصحة', 'Fitness and health') },
    { id: 'wallet', types: ['mobile-app'], name: both('مالية شخصية ومحفظة', 'Personal finance and wallet') },
    {
      id: 'crm',
      types: ['web-app', 'dashboard', 'tablet-app'],
      name: both('إدارة عملاء (CRM)', 'Customer relationships (CRM)')
    },
    { id: 'projects', types: ['web-app', 'tablet-app'], name: both('إدارة مشاريع ومهام', 'Projects and tasks') },
    {
      id: 'assistant',
      types: ['web-app', 'mobile-app', 'tablet-app'],
      name: both('محادثة ذكاء اصطناعي', 'AI chat assistant')
    },
    { id: 'saas', types: ['website', 'web-app'], name: both('برنامج اشتراكات (SaaS)', 'Subscription software (SaaS)') },
    { id: 'hr', types: ['web-app', 'dashboard'], name: both('موارد بشرية', 'Human resources') },
    {
      id: 'inventory',
      types: ['dashboard', 'web-app', 'tablet-app', 'pos-kiosk'],
      name: both('مخزون ونقاط بيع', 'Inventory and point of sale')
    },
    {
      id: 'restaurant',
      types: ['website', 'mobile-app', 'tablet-app', 'pos-kiosk'],
      name: both('مطعم وقائمة طعام', 'Restaurant and menu')
    },
    { id: 'realestate', types: ['website', 'mobile-app', 'tablet-app'], name: both('عقار', 'Real estate') },
    { id: 'government', types: ['website', 'mobile-app'], name: both('خدمات حكومية', 'Government services') },
    { id: 'charity', types: ['website', 'mobile-app'], name: both('جمعية خيرية', 'Charity and donations') },
    {
      id: 'marketplace',
      types: ['website', 'mobile-app'],
      name: both('سوق بائعين ومشترين', 'Marketplace (buyers and sellers)')
    },
    { id: 'community', types: ['web-app', 'mobile-app'], name: both('مجتمع وتواصل', 'Community') },
    { id: 'portfolio', types: ['website'], name: both('معرض أعمال', 'Portfolio') }
  ];
  var DATA = {};

  function info(id) {
    for (var i = 0; i < INDEX.length; i++) if (INDEX[i].id === id) return INDEX[i];
    return null;
  }
  function register(b) {
    var i = b && info(b.id);
    if (!i) throw new Error('Hawiya.blueprints: no domain ' + (b && b.id));
    b.name = i.name;
    b.types = i.types.slice();
    DATA[b.id] = b;
    return b;
  }
  function get(id) {
    if (hasOwn(DATA, id)) return DATA[id];
    if (!info(id)) return null;
    // Node reads the domain's file when asked; the browser loads it with ensure().
    if (NODE) return register(require('../../blueprints/' + id + '.js'));
    return null;
  }
  function loaded(id) {
    return hasOwn(DATA, id);
  }

  var loading = {};
  function ensure(id) {
    if (loaded(id)) return Promise.resolve(DATA[id]);
    if (!info(id)) return Promise.reject(new Error('Hawiya.blueprints: no domain ' + id));
    if (NODE) return Promise.resolve(get(id));
    if (!loading[id])
      loading[id] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'blueprints/' + id + '.js';
        s.onload = function () {
          if (loaded(id)) resolve(DATA[id]);
          else reject(new Error('Hawiya.blueprints: blueprints/' + id + '.js did not register'));
        };
        s.onerror = function () {
          delete loading[id];
          s.remove();
          reject(new Error('Hawiya.blueprints: could not load blueprints/' + id + '.js'));
        };
        document.head.appendChild(s);
      });
    return loading[id];
  }
  function pendingFor(identity) {
    var choice = identity && identity.extensions && identity.extensions.blueprint;
    if (!choice || !info(choice.domain) || loaded(choice.domain)) return null;
    return ensure(choice.domain);
  }

  var LABELS = {
    ar: {
      title: 'الشاشات والميزات',
      users: 'المستخدمون',
      screens: 'الشاشات',
      variant: 'الشكل المختار',
      purpose: 'الغرض',
      sections: 'الأقسام',
      states: 'الحالات',
      acceptance: 'معايير القبول',
      features: 'الميزات',
      data: 'ما يُحفظ',
      nav: 'التنقّل',
      copy: 'نصوص جاهزة',
      left: 'شاشات غير مطلوبة (لا تبنها)'
    },
    en: {
      title: 'Screens and features',
      users: 'Users',
      screens: 'Screens',
      variant: 'Chosen form',
      purpose: 'Purpose',
      sections: 'Sections',
      states: 'States',
      acceptance: 'Acceptance criteria',
      features: 'Features',
      data: 'What is stored',
      nav: 'Navigation',
      copy: 'Ready texts',
      left: 'Screens not wanted (do not build them)'
    }
  };

  function forType(type) {
    return INDEX.filter(function (b) {
      return b.types.indexOf(type) !== -1;
    });
  }
  function screenIds(b) {
    return b.screens.map(function (s) {
      return s.id;
    });
  }
  function featureIds(b) {
    return b.features.map(function (f) {
      return f[0];
    });
  }
  function defaults(id) {
    var b = get(id);
    if (!b) return null;
    return {
      domain: b.id,
      screens: screenIds(b),
      features: b.features
        .filter(function (f) {
          return f[1];
        })
        .map(function (f) {
          return f[0];
        })
    };
  }
  function normalize(choice) {
    var b = choice && typeof choice === 'object' ? get(choice.domain) : null;
    if (!b) return null;
    var screens = Array.isArray(choice.screens) ? choice.screens : [];
    var features = Array.isArray(choice.features) ? choice.features : [];
    var out = {
      domain: b.id,
      screens: b.screens
        .filter(function (s) {
          return s.required || screens.indexOf(s.id) !== -1;
        })
        .map(function (s) {
          return s.id;
        }),
      features: featureIds(b).filter(function (f) {
        return features.indexOf(f) !== -1;
      })
    };
    // The forms picked for screens whose layout is a pattern (patterns.js): kept screens only, without their variants
    // (those forms are the identity's commerce and account parts), in the blueprint's order; none, no key.
    var picked = choice.forms && typeof choice.forms === 'object' && !Array.isArray(choice.forms) ? choice.forms : {};
    var forms = {};
    b.screens.forEach(function (s) {
      if (s.variants || out.screens.indexOf(s.id) === -1 || !hasOwn(picked, s.id)) return;
      if (typeof picked[s.id] === 'string' && /^[a-z][a-z0-9-]*$/.test(picked[s.id])) forms[s.id] = picked[s.id];
    });
    if (Object.keys(forms).length) out.forms = forms;
    return out;
  }

  // The value of the identity part a screen's alternatives set (extensions.site.commerce or extensions.account).
  function variantOf(scr, ext) {
    var v = scr && scr.variants;
    if (!v || !ext) return null;
    var group = v.element === 'commerce' ? ext.site && ext.site.commerce : v.element === 'account' ? ext.account : null;
    return group && hasOwn(group, v.part) ? group[v.part] : null;
  }

  /* The contract for DESIGN.md (2026-12-22): «Request a quote» was asked for in the header of a company site whose quote
     screen the user had left out. A blueprint's `fit` says, in English as DESIGN.md is, what changes when a screen is
     left out (left: its id, or ids joined with + when all of them are), when the chosen first screen has one key
     (oneKey), and where the plan and the ready layout said two things (always). An entry is [line, words, new words], or [line] alone for a line that goes. A line is 'summary', 'nav 0', 'user 0',
     'copy sent', or a screen's id with s (section), t (state) or a (acceptance) and its number: 'home s1'. The page's
     own text (describe.js) is the whole blueprint, as it was. */
  function fitTo(b, out, choice, lang, oneKey) {
    var gone = function (id) {
      return choice.screens.indexOf(id) === -1;
    };
    var fit = b.fit || {};
    var rows = (fit.always || []).concat(oneKey ? fit.oneKey || [] : []);
    var left = fit.left || {};
    Object.keys(left)
      .sort(function (x, y) {
        return y.split('+').length - x.split('+').length; // the pairs first: they take the whole phrase
      })
      .forEach(function (key) {
        if (key.split('+').every(gone)) rows = rows.concat(left[key]);
      });
    var drop = [];
    rows.forEach(function (row) {
      var at = row[0].split(' ');
      var list, i;
      if (at[0] === 'summary') {
        if (lang === 'en') out.summary = out.summary.split(row[1]).join(row[2]);
        return;
      }
      if (at[0] === 'copy') {
        list = out.copy;
        i = list
          .map(function (c) {
            return c.key;
          })
          .indexOf(at[1]);
      } else if (at[0] === 'nav' || at[0] === 'user') {
        list = at[0] === 'nav' ? out.nav : out.users;
        i = +at[1];
      } else {
        var scr = out.screens.filter(function (x) {
          return x.id === at[0];
        })[0];
        if (!scr) return;
        list = { s: scr.sections, t: scr.states, a: scr.acceptance }[at[1].charAt(0)];
        i = +at[1].slice(1);
      }
      if (i < 0) return;
      if (row.length === 1) drop.push([list, i]);
      else if (lang === 'en') {
        if (list[i].rule) list[i].rule = list[i].rule.split(row[1]).join(row[2]);
        else list[i] = list[i].split(row[1]).join(row[2]);
      }
    });
    // Last and from the end, so that the numbers stay the blueprint's own.
    drop
      .sort(function (x, y) {
        return y[1] - x[1];
      })
      .forEach(function (d, k) {
        var same = drop.slice(0, k).some(function (e) {
          return e[0] === d[0] && e[1] === d[1];
        });
        if (!same) d[0].splice(d[1], 1);
      });
    return out;
  }

  // o (DESIGN.md only): { oneKey } fits the texts to the kept screens and to the chosen first screen (fitTo).
  function contract(ext, lang, o) {
    var choice = ext && ext.blueprint;
    var b = choice ? get(choice.domain) : null;
    if (!b) return null;
    var L = lang === 'en' ? 'en' : 'ar';
    var feats = choice.features || [];
    var on = function (need) {
      return !need || feats.indexOf(need) !== -1;
    };
    var out = {
      title: b.name[L],
      summary: b.summary[L],
      labels: LABELS[L],
      users: b.users.map(function (u) {
        return { name: u[1][L], rule: u[2][L] };
      }),
      screens: b.screens
        .filter(function (s) {
          return choice.screens.indexOf(s.id) !== -1;
        })
        .map(function (s) {
          var value = variantOf(s, ext);
          var named = null;
          if (value !== null && s.variants)
            s.variants.values.forEach(function (x) {
              if (x[0] === value) named = x[1][L];
            });
          return {
            id: s.id,
            name: s.name[L],
            variant: named,
            purpose: s.purpose[L],
            sections: s.sections[L].slice(),
            states: s.states[L].map(function (x) {
              return { name: x[0], rule: x[1] };
            }),
            acceptance: s.acceptance[L].slice()
          };
        }),
      left: b.screens
        .filter(function (s) {
          return choice.screens.indexOf(s.id) === -1;
        })
        .map(function (s) {
          return s.name[L];
        }),
      features: b.features
        .filter(function (f) {
          return feats.indexOf(f[0]) !== -1;
        })
        .map(function (f) {
          return { name: f[2][L], rule: f[3][L] };
        }),
      data: b.data
        .filter(function (d) {
          return on(d[1]);
        })
        .map(function (d) {
          return { name: d[2][L], fields: d[3][L] };
        }),
      nav: b.nav[L].slice(),
      copy: b.copy
        .filter(function (c) {
          return on(c[1]);
        })
        .map(function (c) {
          return { key: c[0], text: c[2][L] };
        })
    };
    return o ? fitTo(b, out, choice, L, o.oneKey) : out;
  }

  // Every domain's ids, once each, in the order of the list (Node: the identity schema lists them).
  function every(ids) {
    var out = [];
    INDEX.forEach(function (i) {
      var b = get(i.id);
      if (b)
        ids(b).forEach(function (id) {
          if (out.indexOf(id) === -1) out.push(id);
        });
    });
    return out;
  }

  return {
    LABELS: LABELS,
    list: function () {
      return INDEX.slice();
    },
    info: info,
    get: get,
    forType: forType,
    loaded: loaded,
    ensure: ensure,
    pendingFor: pendingFor,
    register: register,
    defaults: defaults,
    normalize: normalize,
    screenIds: function (id) {
      var b = get(id);
      return b ? screenIds(b) : [];
    },
    featureIds: function (id) {
      var b = get(id);
      return b ? featureIds(b) : [];
    },
    allScreenIds: function () {
      return every(screenIds);
    },
    allFeatureIds: function () {
      return every(featureIds);
    },
    variantOf: variantOf,
    contract: contract,
    both: both,
    screen: screen,
    parts: { CARD: CARD, CART: CART, CHECKOUT: CHECKOUT, INVOICE: INVOICE, ACCOUNT: ACCOUNT }
  };
});
