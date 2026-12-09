/*
 * Ready email files (catalog plan, phase 7, batch 3). Browser: window.Hawiya.email (load generate.js first); Node:
 * require.
 *
 *   NAMES            the five files, in this order: email-welcome.html, email-order.html, email-invoice.html,
 *                    email-reset.html, email-newsletter.html
 *   forType(type)    -> true for an email project only: only its pack carries the five files
 *   files(identity)  -> { name: html } for the five files, made from the identity's values (generate.nativeSpec): the
 *                       colors of both modes, the fonts, the sizes, the corners, the spaces and the chosen button
 *   parts(identity)  -> the values the five files are drawn with ({ dir, lang, base, dark, fonts, sizes, button, ... }),
 *                       for DESIGN.md
 *
 * Each file is a whole email that works where email is read, not a web page: a 600px column of tables (role
 * presentation) with the styles written on each element, because Gmail and Outlook drop most of a <style> block; a
 * key Outlook for Windows draws too (VML); the preview text; the reading direction on every table; dark mode by
 * prefers-color-scheme and Outlook.com's own attributes; a phone layout by one media query; images that say what they
 * are when they are blocked. Words the sender fills in are {{merge_tags}}.
 * No clock and no randomness: the same identity always gives the same files.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports && typeof require === 'function') {
    module.exports = factory(function () {
      return require('./generate.js');
    });
  } else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.email = factory(function () {
      return root.Hawiya.generate;
    });
  }
})(typeof self !== 'undefined' ? self : this, function (getGenerate) {
  'use strict';

  var NAMES = [
    'email-welcome.html',
    'email-order.html',
    'email-invoice.html',
    'email-reset.html',
    'email-newsletter.html'
  ];
  var WIDTH = 600;

  /* ---------- the words (the sender's own go in {{merge_tags}}) ---------- */

  var TEXT = {
    ar: {
      brand: '{{brand_name}}',
      help: 'تحتاج مساعدة؟ ردّ على هذه الرسالة أو تواصل معنا من صفحة المساعدة.',
      helpLink: 'مركز المساعدة',
      privacy: 'سياسة الخصوصية',
      address: '{{company_address}} · السجل التجاري {{cr_number}}',
      unsubscribe: 'إلغاء الاشتراك',
      prefs: 'تفضيلات الرسائل',
      whyMarketing: 'وصلتك هذه الرسالة لأنك اشتركت في رسائل {{brand_name}} بالبريد {{email}}.',
      whyService: 'رسالة خدمة عن حسابك أو طلبك، تصلك حتى لو ألغيت الرسائل التسويقية.',
      welcome: {
        subject: 'أهلًا بك في {{brand_name}}، {{first_name}}',
        pre: 'حسابك جاهز، ومعك خصم ١٠٪ على طلبك الأول.',
        title: 'أهلًا بك، {{first_name}}',
        body: 'سعداء بانضمامك. حسابك جاهز الآن: تابع طلباتك، واحفظ عناوينك، واطلب من جديد بلمسة.',
        codeLabel: 'خصم ١٠٪ على طلبك الأول',
        code: 'WELCOME10',
        codeNote: 'صالح ٣٠ يومًا من اليوم',
        cta: 'ابدأ التسوق',
        perksTitle: 'ما ينتظرك معنا',
        perks: [
          ['توصيل مجاني', 'للطلبات فوق ٢٠٠ ريال داخل المدن الرئيسية.'],
          ['إرجاع خلال ١٤ يومًا', 'من صفحة الطلب، دون أسئلة.'],
          ['ادفع كما تحب', 'مدى، وApple Pay، والتقسيط.']
        ]
      },
      order: {
        subject: 'تم تأكيد طلبك {{order_number}}',
        pre: 'شكرًا لك، نجهّز طلبك الآن والتوصيل المتوقع {{delivery_date}}.',
        title: 'شكرًا لك، تم تأكيد طلبك',
        body: 'نجهّز طلبك الآن، وسنرسل لك رسالة حين يخرج للتوصيل.',
        number: 'رقم الطلب',
        steps: ['تم التأكيد', 'خرج للتوصيل', 'تم التسليم'],
        items: 'المنتجات',
        lines: [
          ['{{item_1_name}}', 1, 149],
          ['{{item_2_name}}', 2, 45]
        ],
        qty: 'الكمية',
        subtotal: 'المجموع',
        delivery: 'التوصيل',
        free: 'مجاني',
        vat: 'منها ضريبة القيمة المضافة ١٥٪',
        total: 'الإجمالي',
        shipTo: 'التوصيل إلى',
        shipAddress: '{{shipping_name}}<br>{{shipping_address}}',
        eta: 'التوصيل المتوقع',
        etaValue: '{{delivery_date}}',
        cta: 'تتبّع الطلب',
        image: 'صورة المنتج'
      },
      invoice: {
        subject: 'فاتورتك الضريبية {{invoice_number}}',
        pre: 'تم الدفع بنجاح. الفاتورة مرفقة بصيغة PDF.',
        title: 'فاتورة ضريبية',
        body: 'شكرًا لك، تم الدفع بنجاح. هذه فاتورتك، ونسخة PDF مرفقة بهذه الرسالة.',
        meta: [
          ['رقم الفاتورة', '{{invoice_number}}'],
          ['تاريخ الإصدار', '{{invoice_date}}'],
          ['البائع', '{{brand_name}} · الرقم الضريبي {{vat_number}}'],
          ['العميل', '{{customer_name}}']
        ],
        head: ['الوصف', 'الكمية', 'السعر', 'الإجمالي'],
        lines: [
          ['{{item_1_name}}', 1, 149],
          ['{{item_2_name}}', 2, 45]
        ],
        net: 'المجموع قبل الضريبة',
        vat: 'ضريبة القيمة المضافة ١٥٪',
        total: 'الإجمالي شامل الضريبة',
        paid: 'دُفعت بـ {{payment_method}} في {{paid_at}}',
        cta: 'نزّل الفاتورة PDF',
        qr: 'رمز الفاتورة الإلكترونية (هيئة الزكاة والضريبة والجمارك)',
        qrAlt: 'رمز QR للفاتورة'
      },
      reset: {
        subject: 'رمز إعادة تعيين كلمة المرور',
        pre: 'استخدم الرمز خلال ٣٠ دقيقة. إن لم تطلبه فتجاهل الرسالة.',
        title: 'إعادة تعيين كلمة المرور',
        body: 'طلبت إعادة تعيين كلمة مرور حسابك. اضغط الزر لاختيار كلمة مرور جديدة، أو اكتب هذا الرمز في الصفحة المفتوحة:',
        code: '{{reset_code}}',
        cta: 'اختر كلمة مرور جديدة',
        expires: 'ينتهي الرمز والرابط بعد ٣٠ دقيقة، ويعمل مرة واحدة.',
        whereTitle: 'تفاصيل الطلب',
        where: [
          ['الجهاز', '{{device}}'],
          ['الموقع التقريبي', '{{city}}'],
          ['الوقت', '{{requested_at}}']
        ],
        notYou: 'لم تطلب ذلك؟ تجاهل هذه الرسالة وستبقى كلمة مرورك كما هي. لن نطلب منك الرمز أبدًا في اتصال أو رسالة.'
      },
      newsletter: {
        subject: 'جديد الموسم: أفكار لبيتك هذا الشتاء',
        pre: 'مختارات الشتاء، ومقال عن ترتيب المجلس، وخصم ٢٠٪ حتى نهاية الأسبوع.',
        heroAlt: 'صورة مجلس شتوي دافئ بإضاءة هادئة',
        kicker: 'رسالة الموسم',
        title: 'دفء الشتاء يبدأ من البيت',
        body: 'جمعنا لك أفكارًا بسيطة لمجلس أدفأ، ومختارات جديدة وصلت هذا الأسبوع.',
        cta: 'تصفّح المختارات',
        storyTitle: 'كيف ترتّب مجلسك للشتاء',
        storyBody: 'خمس خطوات: الإضاءة الدافئة، والأقمشة الثقيلة، ومكان القهوة، وزاوية القراءة، والروائح.',
        storyCta: 'اقرأ المقال',
        picksTitle: 'وصل حديثًا',
        picks: [
          ['بطانية صوف', 189, 'صورة بطانية صوف بلون رملي'],
          ['دلّة نحاسية', 245, 'صورة دلة قهوة نحاسية']
        ],
        offerTitle: 'خصم ٢٠٪ حتى نهاية الأسبوع',
        offerBody: 'على الأقمشة والإضاءة، بالرمز WINTER20.'
      }
    },
    en: {
      brand: '{{brand_name}}',
      help: 'Need help? Reply to this email or reach us from the help page.',
      helpLink: 'Help center',
      privacy: 'Privacy policy',
      address: '{{company_address}} · CR {{cr_number}}',
      unsubscribe: 'Unsubscribe',
      prefs: 'Email preferences',
      whyMarketing: 'You got this email because you signed up for {{brand_name}} emails as {{email}}.',
      whyService: 'A service email about your account or order: you get it even if you unsubscribe from marketing.',
      welcome: {
        subject: 'Welcome to {{brand_name}}, {{first_name}}',
        pre: 'Your account is ready, and 10% off your first order is waiting.',
        title: 'Welcome, {{first_name}}',
        body: 'We are glad you are here. Your account is ready: follow your orders, save your addresses and order again in one tap.',
        codeLabel: '10% off your first order',
        code: 'WELCOME10',
        codeNote: 'Valid for 30 days from today',
        cta: 'Start shopping',
        perksTitle: 'What you get with us',
        perks: [
          ['Free delivery', 'On orders over SAR 200 in the main cities.'],
          ['14-day returns', 'From the order page, no questions asked.'],
          ['Pay your way', 'mada, Apple Pay and pay in instalments.']
        ]
      },
      order: {
        subject: 'Your order {{order_number}} is confirmed',
        pre: 'Thank you. We are preparing your order; expected delivery {{delivery_date}}.',
        title: 'Thank you, your order is confirmed',
        body: 'We are preparing your order now and will email you when it is out for delivery.',
        number: 'Order number',
        steps: ['Confirmed', 'Out for delivery', 'Delivered'],
        items: 'Items',
        lines: [
          ['{{item_1_name}}', 1, 149],
          ['{{item_2_name}}', 2, 45]
        ],
        qty: 'Qty',
        subtotal: 'Subtotal',
        delivery: 'Delivery',
        free: 'Free',
        vat: 'Includes VAT 15%',
        total: 'Total',
        shipTo: 'Delivering to',
        shipAddress: '{{shipping_name}}<br>{{shipping_address}}',
        eta: 'Expected delivery',
        etaValue: '{{delivery_date}}',
        cta: 'Track your order',
        image: 'Product photo'
      },
      invoice: {
        subject: 'Your tax invoice {{invoice_number}}',
        pre: 'Payment received. The invoice is attached as a PDF.',
        title: 'Tax invoice',
        body: 'Thank you, your payment was received. Here is your invoice; a PDF copy is attached to this email.',
        meta: [
          ['Invoice number', '{{invoice_number}}'],
          ['Issue date', '{{invoice_date}}'],
          ['Seller', '{{brand_name}} · VAT no. {{vat_number}}'],
          ['Customer', '{{customer_name}}']
        ],
        head: ['Description', 'Qty', 'Price', 'Total'],
        lines: [
          ['{{item_1_name}}', 1, 149],
          ['{{item_2_name}}', 2, 45]
        ],
        net: 'Total before VAT',
        vat: 'VAT 15%',
        total: 'Total including VAT',
        paid: 'Paid with {{payment_method}} on {{paid_at}}',
        cta: 'Download the PDF invoice',
        qr: 'E-invoice code (ZATCA)',
        qrAlt: 'Invoice QR code'
      },
      reset: {
        subject: 'Your password reset code',
        pre: 'Use the code within 30 minutes. If you did not ask for it, ignore this email.',
        title: 'Reset your password',
        body: 'You asked to reset your account password. Press the button to choose a new one, or type this code on the page that opened:',
        code: '{{reset_code}}',
        cta: 'Choose a new password',
        expires: 'The code and the link expire in 30 minutes and work once.',
        whereTitle: 'About this request',
        where: [
          ['Device', '{{device}}'],
          ['Approximate location', '{{city}}'],
          ['Time', '{{requested_at}}']
        ],
        notYou:
          'Did not ask for this? Ignore this email and your password stays the same. We will never ask you for this code by phone or message.'
      },
      newsletter: {
        subject: 'New this season: ideas for your home this winter',
        pre: 'Winter picks, a story on setting up your majlis, and 20% off until the weekend.',
        heroAlt: 'A warm winter majlis in soft light',
        kicker: 'Season letter',
        title: 'Winter warmth starts at home',
        body: 'Simple ideas for a warmer majlis, and new picks that arrived this week.',
        cta: 'See the picks',
        storyTitle: 'How to set up your majlis for winter',
        storyBody: 'Five steps: warm light, heavy fabrics, a place for coffee, a reading corner and scents.',
        storyCta: 'Read the story',
        picksTitle: 'Just arrived',
        picks: [
          ['Wool blanket', 189, 'A sand-colored wool blanket'],
          ['Copper dallah', 245, 'A copper coffee dallah']
        ],
        offerTitle: '20% off until the weekend',
        offerBody: 'On fabrics and lighting, with the code WINTER20.'
      }
    }
  };

  /* ---------- the identity's values ---------- */

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // Words that carry a line break of their own (an address): escaped, with <br> kept.
  function escBr(s) {
    return String(s).split('<br>').map(esc).join('<br>');
  }
  function px(n) {
    return Math.round(n * 100) / 100 + 'px';
  }
  function camel(s) {
    return s.replace(/-([a-z])/g, function (a, c) {
      return c.toUpperCase();
    });
  }

  // The fonts as an email writes them: the identity's families first, in the order of the pack's tokens.css (the Latin
  // family before the Arabic one, so Latin words and digits take it and Arabic letters fall through; Eastern digits
  // put the Arabic family first). They show where the reader's app loads web fonts (Apple Mail, iOS, some Android
  // apps); then come fonts every reader has. Outlook for Windows gets the last ones only.
  function stack(ref, ar, arabicFirst) {
    var safe = ar ? "Tahoma, 'Segoe UI', Arial, sans-serif" : "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
    var names = [];
    var order = ref ? (arabicFirst ? [ref.arabic, ref.latin] : [ref.latin, ref.arabic]) : [];
    order.forEach(function (n) {
      if (n && names.indexOf(n) === -1 && !/^(system-ui|sans-serif|serif|monospace)$/.test(n)) names.push(n);
    });
    if (!names.length) return safe;
    return (
      names
        .map(function (n) {
          return "'" + n.replace(/'/g, '') + "'";
        })
        .join(', ') +
      ', ' +
      safe
    );
  }

  // One rule of a chosen recipe (button, card) as its declarations, and a value of it in plain values: email has no
  // CSS variables.
  function ruleOf(id, recipe, cls) {
    var r = id.extensions && id.extensions.recipes && id.extensions.recipes[recipe];
    var css = r && typeof r.css === 'string' ? r.css : '';
    var m = new RegExp('\\.' + cls + '\\s*\\{([^}]*)\\}').exec(css);
    var d = {};
    if (m) {
      m[1].split(';').forEach(function (decl) {
        var i = decl.indexOf(':');
        if (i > 0) d[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
      });
    }
    return d;
  }
  function plainOf(spec, colors) {
    return function (v) {
      if (!v) return null;
      return v.replace(/var\(--([a-z0-9-]+)\)/g, function (a, name) {
        if (name.indexOf('color-') === 0) return colors[camel(name.slice(6))] || 'transparent';
        if (name.indexOf('radius-') === 0) {
          var k = name.slice(7);
          return k === 'full' ? '999px' : spec.radius[k] != null ? spec.radius[k] + 'px' : '0px';
        }
        if (name.indexOf('space-') === 0) {
          var n = +name.slice(6);
          return (spec.spacing.scale[n] != null ? spec.spacing.scale[n] : 0) + 'px';
        }
        return '';
      });
    };
  }

  // The chosen button (its recipe's .hw-btn rule).
  function buttonOf(id, spec, colors) {
    var d = ruleOf(id, 'button', 'hw-btn');
    var value = plainOf(spec, colors);
    var bg = value(d.background || d['background-color']) || colors.primary;
    if (/gradient|url\(/.test(bg)) bg = colors.primary;
    var fill = bg !== 'transparent' && bg !== 'none' && bg !== '';
    var border = value(d.border) || '';
    var bm = /(\d+(?:\.\d+)?)px\s+(solid|dashed|double)\s+(#[0-9a-fA-F]{3,8}|transparent)/.exec(border);
    var radius = value(d['border-radius']) || spec.radius.md + 'px';
    var rad = parseFloat(radius) || 0;
    // The key's own inner space (padding: block inline), as the pack draws it.
    var padv = (value(d.padding) || '').split(/\s+/).map(parseFloat);
    var out = {
      pad: {
        block: padv[0] >= 4 && padv[0] <= 24 ? padv[0] : spec.spacing.scale[2] || 8,
        inline: (padv.length > 1 ? padv[1] : padv[0]) >= 8 ? (padv.length > 1 ? padv[1] : padv[0]) : 16
      },
      fill: fill ? bg : null,
      color: value(d.color) || (fill ? colors.onPrimary : colors.primary),
      border: bm && bm[3] !== 'transparent' ? { width: +bm[1], style: bm[2], color: bm[3] } : null,
      radius: Math.min(rad, 999)
    };
    // A text-only button (no fill, no border) is a quiet link on a page; an email's one main key must still look like
    // a key among the words around it, so it gets a frame in its own color.
    if (!out.fill && !out.border) out.border = { width: 2, style: 'solid', color: out.color };
    return out;
  }

  // The chosen card (its recipe's .hw-card rule): the boxes of an email (a code, a summary, a story). Its fill, line,
  // corner and inner space; a card drawn by a shadow alone gets a line in the border color, as many mail apps drop
  // shadows.
  function cardOf(id, spec, colors) {
    var d = ruleOf(id, 'card', 'hw-card');
    var value = plainOf(spec, colors);
    var bg = value(d.background || d['background-color']) || colors.surface;
    if (/gradient|url\(/.test(bg) || bg === 'transparent' || bg === 'none' || bg === '') bg = colors.surface;
    var bm = /(\d+(?:\.\d+)?)px\s+(solid|dashed|double)\s+(#[0-9a-fA-F]{3,8}|transparent)/.exec(value(d.border) || '');
    var border = bm && bm[3] !== 'transparent' ? { width: +bm[1], style: bm[2], color: bm[3] } : null;
    if (!border) border = { width: 1, style: 'solid', color: colors.border };
    var pad = parseFloat(value(d.padding) || '');
    return {
      bg: bg,
      border: border,
      radius: Math.min(parseFloat(value(d['border-radius']) || '') || spec.radius.lg || 0, 999),
      pad: pad >= 12 && pad <= 40 ? pad : null
    };
  }

  function parts(id) {
    var g = getGenerate();
    var spec = g.nativeSpec(id);
    var lang = id.project.language === 'en' ? 'en' : 'ar';
    var dir = lang === 'en' ? 'ltr' : 'rtl';
    var only = spec.mode && spec.mode.only;
    var base = spec.colors[only === 'dark' ? 'dark' : 'light'];
    var dark = only ? null : spec.colors.dark;
    var size = {};
    spec.text.forEach(function (t) {
      size[t.name] = t;
    });
    var pick = function (name, fallback) {
      return size[name] ? size[name].size : fallback;
    };
    var sp = spec.spacing.scale;
    var s = function (i) {
      return sp[Math.min(i, sp.length - 1)];
    };
    return {
      spec: spec,
      lang: lang,
      dir: dir,
      start: dir === 'rtl' ? 'right' : 'left',
      end: dir === 'rtl' ? 'left' : 'right',
      base: base,
      dark: dark,
      only: only,
      digits: lang === 'ar' && spec.easternArabicDigits,
      fonts: {
        heading: stack(id.tokens.font.heading, lang === 'ar'),
        body: stack(id.tokens.font.body, lang === 'ar'),
        numerals: stack(id.tokens.font.numerals, lang === 'ar', id.extensions && id.extensions.numerals === 'arab')
      },
      links: spec.fonts.heading.device && spec.fonts.body.device ? [] : fontLinks(id),
      sizes: {
        h1: pick('headline-xl', 25),
        h1Phone: pick('headline-lg', 20),
        h2: pick('headline-lg', 20),
        body: pick('body-md', 16),
        small: Math.max(12, pick('body-sm', 13)), // the pack's small size, never under 12px
        code: pick('headline-2xl', 31)
      },
      lineHeight: spec.lineHeight || 1.5,
      space: { xs: s(2), sm: s(3), md: s(4), lg: s(5), xl: s(6), xxl: s(7) },
      radius: { sm: spec.radius.sm, md: spec.radius.md, lg: spec.radius.lg },
      button: buttonOf(id, spec, base),
      buttonDark: dark ? buttonOf(id, spec, dark) : null,
      card: cardOf(id, spec, base),
      cardDark: dark ? cardOf(id, spec, dark) : null
    };
  }

  function fontLinks(id) {
    var g = getGenerate();
    var out = [];
    var t = id.tokens;
    ['heading', 'body', 'numerals'].forEach(function (role) {
      var f = t.font[role];
      [f.arabic, f.latin].forEach(function (fam) {
        if (fam && !/^(system-ui|sans-serif|serif|monospace)$/.test(fam) && out.indexOf(fam) === -1) out.push(fam);
      });
    });
    return out
      .filter(function (fam) {
        return !(g.deviceFont && g.deviceFont(fam));
      })
      .map(function (fam) {
        return 'https://fonts.googleapis.com/css2?family=' + fam.replace(/ /g, '+') + ':wght@400;700&display=swap';
      });
  }

  /* ---------- the blocks ---------- */

  // Sample numbers in the words follow the identity's digits.
  function num(P, s) {
    s = String(s);
    if (!P.digits)
      return s.replace(/[٠-٩]/g, function (d) {
        return String(d.charCodeAt(0) - 0x660);
      });
    return s.replace(/[0-9]/g, function (d) {
      return String.fromCharCode(0x660 + +d);
    });
  }
  // Numbers in a sentence, outside the {{merge_tags}}.
  function words(P, s) {
    return String(s)
      .split(/(\{\{[a-z0-9_]+\}\})/)
      .map(function (bit, i) {
        return i % 2 ? bit : num(P, bit);
      })
      .join('');
  }
  function money(P, n) {
    var v = (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
    return P.lang === 'ar' ? num(P, v) + ' ر.س' : 'SAR ' + v;
  }

  function td(P, style, inner, cls, attrs) {
    return '<td' + (cls ? ' class="' + cls + '"' : '') + (attrs || '') + ' style="' + style + '">' + inner + '</td>';
  }
  function table(P, inner, o) {
    o = o || {};
    return (
      '<table role="presentation" dir="' +
      P.dir +
      '" width="' +
      (o.width || '100%') +
      '" cellspacing="0" cellpadding="0" border="0"' +
      (o.cls ? ' class="' + o.cls + '"' : '') +
      (o.align ? ' align="' + o.align + '"' : '') +
      ' style="border-collapse:collapse;' +
      (o.style || '') +
      '">' +
      inner +
      '</table>'
    );
  }
  function row(inner) {
    return '<tr>' + inner + '</tr>';
  }
  function textStyle(P, o) {
    o = o || {};
    return (
      'margin:0;font-family:' +
      (o.font || P.fonts.body) +
      ';font-size:' +
      px(o.size || P.sizes.body) +
      ';line-height:' +
      (o.lh || P.lineHeight) +
      ';color:' +
      (o.color || P.base.onSurface) +
      ';text-align:' +
      (o.align || P.start) +
      ';' +
      (o.weight ? 'font-weight:' + o.weight + ';' : '') +
      (o.extra || '')
    );
  }
  function h1(P, s) {
    return (
      '<h1 class="hw-text hw-h1" style="' +
      textStyle(P, { font: P.fonts.heading, size: P.sizes.h1, weight: 700, lh: 1.3 }) +
      '">' +
      esc(words(P, s)) +
      '</h1>'
    );
  }
  function h2(P, s) {
    return (
      '<h2 class="hw-text" style="' +
      textStyle(P, { font: P.fonts.heading, size: P.sizes.h2, weight: 700, lh: 1.35 }) +
      '">' +
      esc(words(P, s)) +
      '</h2>'
    );
  }
  function p(P, s, o) {
    o = o || {};
    return (
      '<p class="' +
      (o.muted ? 'hw-muted' : 'hw-text') +
      '" style="' +
      textStyle(P, {
        size: o.small ? P.sizes.small : P.sizes.body,
        color: o.muted ? P.base.mutedText : null,
        align: o.align,
        extra: o.extra
      }) +
      '">' +
      (o.raw ? s : esc(words(P, s))) +
      '</p>'
    );
  }
  // A gap of one of the identity's spaces.
  function gap(P, h) {
    return row(td(P, 'height:' + h + 'px;line-height:' + h + 'px;font-size:0;mso-line-height-rule:exactly;', '&nbsp;'));
  }
  function pad(P, inner, o) {
    o = o || {};
    return row(
      td(
        P,
        'padding:' +
          (o.top != null ? o.top : 0) +
          'px ' +
          P.space.xl +
          'px ' +
          (o.bottom != null ? o.bottom : 0) +
          'px;' +
          (o.style || ''),
        inner,
        'hw-px' + (o.cls ? ' ' + o.cls : ''),
        o.attrs
      )
    );
  }

  // The key: a link drawn as the identity's button, and the same key in VML for Outlook for Windows, which cannot
  // draw padding or corners on a link.
  function button(P, label, href, o) {
    o = o || {};
    var b = P.button;
    var bw = b.border ? b.border.width : 0;
    // The pack's own key: its inner space and its words' line, at least 44px tall to be easy to tap.
    var h = Math.max(44, Math.round(2 * b.pad.block + P.sizes.body * P.lineHeight + 2 * bw));
    var w = o.width || 260;
    var arc = Math.min(50, Math.round((b.radius / h) * 100));
    var linkStyle =
      'display:inline-block;padding:' +
      b.pad.block +
      'px ' +
      b.pad.inline +
      'px;min-width:' +
      (w - 2 * b.pad.inline - 2 * bw) +
      'px;' +
      'font-family:' +
      P.fonts.body +
      ';font-size:' +
      px(P.sizes.body) +
      ';font-weight:700;line-height:' +
      (h - 2 * b.pad.block - 2 * bw) +
      'px;' +
      'text-align:center;text-decoration:none;color:' +
      b.color +
      ';background:' +
      (b.fill || 'transparent') +
      ';' +
      (b.border ? 'border:' + b.border.width + 'px ' + b.border.style + ' ' + b.border.color + ';' : 'border:0;') +
      'border-radius:' +
      b.radius +
      'px;mso-padding-alt:0;';
    var vml =
      '<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="' +
      esc(href) +
      '" ' +
      'style="height:' +
      h +
      'px;v-text-anchor:middle;width:' +
      w +
      'px;" arcsize="' +
      arc +
      '%" ' +
      (b.border ? 'strokecolor="' + b.border.color + '" strokeweight="' + b.border.width + 'px" ' : 'stroke="f" ') +
      (b.fill ? 'fillcolor="' + b.fill + '"' : 'filled="f"') +
      '><w:anchorlock/>' +
      '<center style="color:' +
      b.color +
      ';font-family:Tahoma,Arial,sans-serif;font-size:' +
      px(P.sizes.body) +
      ';font-weight:bold;">' +
      esc(words(P, label)) +
      '</center>' +
      '</v:roundrect><![endif]-->';
    var link =
      '<!--[if !mso]><!--><a href="' +
      esc(href) +
      '" class="hw-btn" target="_blank" style="' +
      linkStyle +
      '">' +
      esc(words(P, label)) +
      '</a><!--<![endif]-->';
    return table(P, row(td(P, 'border-radius:' + b.radius + 'px;', vml + link, 'hw-btn-cell')), {
      width: '',
      align: o.align || null,
      style: o.center ? 'margin:0 auto;' : ''
    });
  }

  // A box drawn as the chosen card (a code, a summary, a story).
  function box(P, inner, o) {
    o = o || {};
    var c = P.card;
    return table(
      P,
      row(
        td(
          P,
          'padding:' +
            (c.pad || P.space.lg) +
            'px;background:' +
            (o.bg || c.bg) +
            ';border:' +
            c.border.width +
            'px ' +
            c.border.style +
            ' ' +
            c.border.color +
            ';border-radius:' +
            c.radius +
            'px;',
          inner,
          'hw-box'
        )
      ),
      { style: 'border-collapse:separate;' }
    );
  }

  // Label and value rows (a summary): the label at the start, the value at the end.
  function pairs(P, list, o) {
    o = o || {};
    return table(
      P,
      list
        .map(function (it, i) {
          var strong = o.strongLast && i === list.length - 1;
          var line = i ? 'border-top:1px solid ' + P.base.border + ';' : '';
          return row(
            td(
              P,
              'padding:' + P.space.xs + 'px 0;' + line,
              '<span class="' +
                (strong ? 'hw-text' : 'hw-muted') +
                '" style="' +
                textStyle(P, {
                  size: strong ? P.sizes.body : P.sizes.small,
                  color: strong ? null : P.base.mutedText,
                  weight: strong ? 700 : null
                }) +
                '">' +
                esc(words(P, it[0])) +
                '</span>',
              strong ? 'hw-border' : 'hw-border'
            ) +
              td(
                P,
                'padding:' + P.space.xs + 'px 0;text-align:' + P.end + ';' + line,
                '<span class="hw-text" style="' +
                  textStyle(P, {
                    font: P.fonts.numerals,
                    size: strong ? P.sizes.h2 : P.sizes.body,
                    weight: strong ? 700 : 600,
                    align: P.end,
                    extra: 'white-space:nowrap;'
                  }) +
                  '">' +
                  (o.rawValues ? it[1] : esc(it[1])) +
                  '</span>',
                'hw-border'
              )
          );
        })
        .join('')
    );
  }

  // A picture: its own size, a fill in the brand's tint when the reader's app blocks pictures, and words that say
  // what it shows.
  function picture(P, src, alt, w, h) {
    return (
      '<img src="' +
      esc(src) +
      '" width="' +
      w +
      '" height="' +
      h +
      '" alt="' +
      esc(words(P, alt)) +
      '" class="hw-img" ' +
      'style="display:block;width:100%;max-width:' +
      w +
      'px;height:auto;border:0;border-radius:' +
      P.radius.lg +
      'px;' +
      'background:' +
      P.base.surface +
      ';color:' +
      P.base.mutedText +
      ';font-family:' +
      P.fonts.body +
      ';font-size:' +
      px(P.sizes.small) +
      ';">'
    );
  }

  function header(P, T) {
    return pad(
      P,
      table(
        P,
        row(
          td(
            P,
            'padding:0;',
            '<a href="{{site_url}}" target="_blank" class="hw-brand" style="' +
              textStyle(P, {
                font: P.fonts.heading,
                size: P.sizes.h2,
                weight: 700,
                color: P.base.accentText,
                extra: 'text-decoration:none;'
              }) +
              '">' +
              esc(T.brand) +
              '</a>'
          )
        )
      ),
      { top: P.space.xl, bottom: P.space.lg }
    );
  }

  function footer(P, T, marketing) {
    var link = function (href, label) {
      return (
        '<a href="' +
        href +
        '" target="_blank" class="hw-muted" style="color:' +
        P.base.mutedText +
        ';text-decoration:underline;">' +
        esc(label) +
        '</a>'
      );
    };
    var links = [link('{{help_url}}', T.helpLink), link('{{privacy_url}}', T.privacy)];
    if (marketing) links.push(link('{{preferences_url}}', T.prefs), link('{{unsubscribe_url}}', T.unsubscribe));
    return (
      pad(P, '<hr class="hw-border" style="margin:0;border:0;border-top:1px solid ' + P.base.border + ';">', {
        top: P.space.xl
      }) +
      pad(P, p(P, T.help, { small: true, muted: true }), { top: P.space.lg }) +
      pad(P, p(P, links.join(' &nbsp;·&nbsp; '), { small: true, muted: true, raw: true }), { top: P.space.sm }) +
      pad(P, p(P, marketing ? T.whyMarketing : T.whyService, { small: true, muted: true }), { top: P.space.sm }) +
      pad(P, p(P, T.address, { small: true, muted: true }), { top: P.space.sm, bottom: P.space.xxl })
    );
  }

  /* ---------- the page around the blocks ---------- */

  function page(P, mail, body) {
    var b = P.base;
    var d = P.dark;
    var bd = P.buttonDark;
    var css = [
      ':root{color-scheme:' +
        (P.only ? P.only + ' only' : 'light dark') +
        ';supported-color-schemes:' +
        (P.only ? P.only + ' only' : 'light dark') +
        ';}',
      'body{margin:0;padding:0;width:100%;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}',
      'table,td{mso-table-lspace:0pt;mso-table-rspace:0pt;}',
      'img{-ms-interpolation-mode:bicubic;}',
      'a{color:' + b.accentText + ';}',
      // iOS turns dates, numbers and addresses into links of their own color. (The common Gmail rule, u + #body a, is
      // left out: it takes the color and the underline off every real link too, the main key's words included.)
      'a[x-apple-data-detectors]{color:inherit !important;text-decoration:none !important;font-size:inherit !important;font-family:inherit !important;font-weight:inherit !important;line-height:inherit !important;}',
      '@media (max-width:' + (WIDTH + 20) + 'px){',
      '.hw-container{width:100% !important;}',
      '.hw-px{padding-left:' + P.space.md + 'px !important;padding-right:' + P.space.md + 'px !important;}',
      '.hw-col{display:block !important;width:100% !important;max-width:100% !important;}',
      '.hw-col-gap{display:block !important;height:' + P.space.md + 'px !important;width:100% !important;}',
      '.hw-h1{font-size:' + px(P.sizes.h1Phone) + ' !important;}',
      '.hw-btn-cell,.hw-btn-cell a{display:block !important;width:auto !important;}',
      '}'
    ];
    if (d) {
      var dark = [
        '.hw-bg{background:' + d.background + ' !important;}',
        '.hw-card{background:' + d.surface + ' !important;}',
        '.hw-text,.hw-text a{color:' + d.onSurface + ' !important;}',
        '.hw-muted,.hw-muted a{color:' + d.mutedText + ' !important;}',
        '.hw-border{border-color:' + d.border + ' !important;}',
        '.hw-brand,.hw-accent{color:' + d.accentText + ' !important;}',
        '.hw-btn{background:' +
          (bd.fill || 'transparent') +
          ' !important;color:' +
          bd.color +
          ' !important;' +
          (bd.border ? 'border-color:' + bd.border.color + ' !important;' : '') +
          '}',
        '.hw-img{background:' + d.surface + ' !important;}',
        '.hw-done{background:' + d.primary + ' !important;color:' + d.onPrimary + ' !important;}',
        '.hw-tint{background:' + d.surface + ' !important;}',
        '.hw-box{background:' + P.cardDark.bg + ' !important;border-color:' + P.cardDark.border.color + ' !important;}'
      ];
      css.push('@media (prefers-color-scheme:dark){');
      css = css.concat(dark);
      css.push('}');
      // Outlook.com and Outlook for iOS and Android mark the dark mode they force with these attributes.
      // Outlook.com changes text colors under [data-ogsc] and backgrounds under [data-ogsb]: each rule gives each
      // its half, and a half with nothing in it is left out.
      dark.forEach(function (rule) {
        var text = '[data-ogsc] ' + rule.replace(/,/g, ',[data-ogsc] ').replace(/background:[^;]*;/g, '');
        var fill =
          '[data-ogsb] ' + rule.replace(/,/g, ',[data-ogsb] ').replace(/(\{|;)(color|border-color):[^;]*;/g, '$1');
        if (!/\{\}$/.test(text)) css.push(text);
        if (/background:/.test(rule)) css.push(fill);
      });
    }
    var pre = esc(words(P, mail.pre));
    var hidden =
      'display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;';
    return [
      '<!DOCTYPE html>',
      '<html lang="' +
        P.lang +
        '" dir="' +
        P.dir +
        '" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="X-UA-Compatible" content="IE=edge">',
      '<meta name="x-apple-disable-message-reformatting">',
      '<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">',
      '<meta name="color-scheme" content="' + (P.only ? P.only + ' only' : 'light dark') + '">',
      '<meta name="supported-color-schemes" content="' + (P.only ? P.only + ' only' : 'light dark') + '">',
      '<title>' + esc(words(P, mail.subject)) + '</title>',
      '<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->',
      '<!--[if mso]><style>table,td,div,h1,h2,p,a,span{font-family:Tahoma,Arial,sans-serif !important;}</style><![endif]-->'
    ]
      .concat(
        P.links.map(function (u) {
          return '<!--[if !mso]><!--><link href="' + esc(u) + '" rel="stylesheet"><!--<![endif]-->';
        })
      )
      .concat([
        '<style>',
        css.join('\n'),
        '</style>',
        '</head>',
        '<body id="body" class="hw-bg" style="margin:0;padding:0;word-spacing:normal;background:' +
          b.background +
          ';">',
        '<div role="article" aria-roledescription="email" aria-label="' +
          esc(words(P, mail.subject)) +
          '" lang="' +
          P.lang +
          '" dir="' +
          P.dir +
          '" class="hw-bg" style="background:' +
          b.background +
          ';">',
        // The preview text, then spaces that keep the reader's app from filling the preview with the body's first words.
        '<div style="' + hidden + '">' + pre + new Array(40).join('&#8199;&#847; ') + '</div>',
        '<!--[if mso]><table role="presentation" dir="' +
          P.dir +
          '" width="' +
          WIDTH +
          '" align="center" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->',
        table(P, body, {
          cls: 'hw-container',
          width: WIDTH,
          align: 'center',
          style: 'width:100%;max-width:' + WIDTH + 'px;margin:0 auto;'
        }),
        '<!--[if mso]></td></tr></table><![endif]-->',
        '</div>',
        '</body>',
        '</html>',
        ''
      ])
      .join('\n');
  }

  /* ---------- the five emails ---------- */

  function welcome(P, T) {
    var M = T.welcome;
    var perks = M.perks
      .map(function (it, i) {
        return row(
          td(
            P,
            'width:40px;padding:' + P.space.xs + 'px 0;vertical-align:top;',
            '<div class="hw-done" style="width:32px;height:32px;line-height:32px;border-radius:999px;background:' +
              P.base.primary +
              ';color:' +
              P.base.onPrimary +
              ';text-align:center;font-family:' +
              P.fonts.numerals +
              ';font-size:' +
              px(P.sizes.small) +
              ';font-weight:700;">' +
              num(P, String(i + 1)) +
              '</div>'
          ) +
            td(
              P,
              'padding:' +
                P.space.xs +
                'px ' +
                (P.dir === 'rtl' ? '0 ' + P.space.xs + 'px 0' : '0 0 ' + P.space.xs + 'px') +
                ';vertical-align:top;',
              '<p class="hw-text" style="' +
                textStyle(P, { weight: 700 }) +
                '">' +
                esc(words(P, it[0])) +
                '</p>' +
                p(P, it[1], { small: true, muted: true })
            )
        );
      })
      .join('');
    var code =
      p(P, M.codeLabel, { muted: true, small: true, align: 'center' }) +
      '<p class="hw-text hw-accent" style="' +
      textStyle(P, {
        font: P.fonts.numerals,
        size: P.sizes.code,
        weight: 700,
        color: P.base.accentText,
        align: 'center',
        lh: 1.2,
        extra: 'letter-spacing:2px;padding:' + P.space.xs + 'px 0;'
      }) +
      '">' +
      esc(M.code) +
      '</p>' +
      p(P, M.codeNote, { muted: true, small: true, align: 'center' });
    var body =
      header(P, T) +
      pad(P, h1(P, M.title)) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.body)) +
      gap(P, P.space.lg) +
      pad(P, box(P, code)) +
      gap(P, P.space.lg) +
      pad(P, button(P, M.cta, '{{shop_url}}', { align: P.start })) +
      gap(P, P.space.xl) +
      pad(P, h2(P, M.perksTitle)) +
      gap(P, P.space.sm) +
      pad(P, table(P, perks)) +
      footer(P, T, true);
    return page(P, M, body);
  }

  function lineRows(P, lines, o) {
    o = o || {};
    return lines
      .map(function (l, i) {
        var line = i ? 'border-top:1px solid ' + P.base.border + ';' : '';
        var pic = o.pictures
          ? td(
              P,
              'width:72px;padding:' + P.space.sm + 'px 0;vertical-align:top;' + line,
              picture(P, '{{item_' + (i + 1) + '_image_url}}', o.alt, 64, 64),
              'hw-border'
            )
          : '';
        return row(
          pic +
            td(
              P,
              'padding:' + P.space.sm + 'px ' + (o.pictures ? P.space.sm : 0) + 'px;vertical-align:top;' + line,
              '<p class="hw-text" style="' +
                textStyle(P, { weight: 600 }) +
                '">' +
                esc(l[0]) +
                '</p>' +
                (o.qtyBelow ? p(P, o.qtyLabel + ': ' + num(P, String(l[1])), { small: true, muted: true }) : ''),
              'hw-border'
            ) +
            (o.qtyBelow
              ? ''
              : td(
                  P,
                  'padding:' + P.space.sm + 'px ' + P.space.xs + 'px;text-align:center;vertical-align:top;' + line,
                  '<span class="hw-text" style="' +
                    textStyle(P, { font: P.fonts.numerals, align: 'center' }) +
                    '">' +
                    num(P, String(l[1])) +
                    '</span>',
                  'hw-border'
                ) +
                td(
                  P,
                  'padding:' +
                    P.space.sm +
                    'px ' +
                    P.space.xs +
                    'px;text-align:' +
                    P.end +
                    ';vertical-align:top;white-space:nowrap;' +
                    line,
                  '<span class="hw-text" style="' +
                    textStyle(P, { font: P.fonts.numerals, align: P.end }) +
                    '">' +
                    esc(money(P, l[2])) +
                    '</span>',
                  'hw-border'
                )) +
            td(
              P,
              'padding:' + P.space.sm + 'px 0;text-align:' + P.end + ';vertical-align:top;white-space:nowrap;' + line,
              '<span class="hw-text" style="' +
                textStyle(P, { font: P.fonts.numerals, weight: 600, align: P.end }) +
                '">' +
                esc(money(P, l[1] * l[2])) +
                '</span>',
              'hw-border'
            )
        );
      })
      .join('');
  }
  function totalOf(lines) {
    return lines.reduce(function (a, l) {
      return a + l[1] * l[2];
    }, 0);
  }
  // VAT inside a total that includes it, to the halala.
  function vatIn(total) {
    return Math.round(((total * 15) / 115) * 100) / 100;
  }

  function order(P, T) {
    var M = T.order;
    var total = totalOf(M.lines);
    var steps = M.steps
      .map(function (s, i) {
        var done = i === 0;
        return td(
          P,
          'width:33%;padding:0 ' + P.space.xs / 2 + 'px;vertical-align:top;',
          '<div class="' +
            (done ? 'hw-done' : 'hw-tint hw-muted') +
            '" style="height:6px;line-height:6px;font-size:0;border-radius:999px;background:' +
            (done ? P.base.primary : P.base.border) +
            ';">&nbsp;</div>' +
            '<p class="' +
            (done ? 'hw-text' : 'hw-muted') +
            '" style="' +
            textStyle(P, {
              size: P.sizes.small,
              weight: done ? 700 : null,
              color: done ? null : P.base.mutedText,
              extra: 'padding-top:' + P.space.xs + 'px;'
            }) +
            '">' +
            esc(s) +
            '</p>'
        );
      })
      .join('');
    var two = table(
      P,
      row(
        td(
          P,
          'width:50%;vertical-align:top;',
          '<p class="hw-muted" style="' +
            textStyle(P, { size: P.sizes.small, color: P.base.mutedText }) +
            '">' +
            esc(M.shipTo) +
            '</p>' +
            p(P, escBr(M.shipAddress), { raw: true }),
          'hw-col'
        ) +
          td(P, 'width:' + P.space.md + 'px;font-size:0;', '&nbsp;', 'hw-col-gap') +
          td(
            P,
            'width:50%;vertical-align:top;',
            '<p class="hw-muted" style="' +
              textStyle(P, { size: P.sizes.small, color: P.base.mutedText }) +
              '">' +
              esc(M.eta) +
              '</p>' +
              '<p class="hw-text" style="' +
              textStyle(P, { weight: 700 }) +
              '">' +
              esc(M.etaValue) +
              '</p>',
            'hw-col'
          )
      )
    );
    var body =
      header(P, T) +
      pad(P, h1(P, M.title)) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.body)) +
      gap(P, P.space.md) +
      pad(
        P,
        p(
          P,
          esc(M.number) +
            ' <strong class="hw-text" style="font-family:' +
            P.fonts.numerals +
            ';">{{order_number}}</strong>',
          { raw: true, muted: true }
        )
      ) +
      gap(P, P.space.md) +
      pad(P, table(P, row(steps))) +
      gap(P, P.space.lg) +
      pad(P, h2(P, M.items)) +
      gap(P, P.space.xs) +
      pad(P, table(P, lineRows(P, M.lines, { pictures: true, qtyBelow: true, qtyLabel: M.qty, alt: M.image }))) +
      gap(P, P.space.sm) +
      pad(
        P,
        box(
          P,
          pairs(
            P,
            [
              [M.subtotal, money(P, total)],
              [M.delivery, M.free],
              [M.vat, money(P, vatIn(total))],
              [M.total, money(P, total)]
            ],
            { strongLast: true }
          )
        )
      ) +
      gap(P, P.space.lg) +
      pad(P, two) +
      gap(P, P.space.lg) +
      pad(P, button(P, M.cta, '{{tracking_url}}', { align: P.start })) +
      footer(P, T, false);
    return page(P, M, body);
  }

  function invoice(P, T) {
    var M = T.invoice;
    var total = totalOf(M.lines);
    var vat = vatIn(total);
    var head = row(
      M.head
        .map(function (h, i) {
          var align = i === 0 ? P.start : i === 1 ? 'center' : P.end;
          return td(
            P,
            'padding:0 ' +
              (i === 0 || i === 3 ? 0 : P.space.xs) +
              'px ' +
              P.space.xs +
              'px;border-bottom:1px solid ' +
              P.base.border +
              ';text-align:' +
              align +
              ';',
            '<span class="hw-muted" style="' +
              textStyle(P, { size: P.sizes.small, color: P.base.mutedText, align: align, weight: 600 }) +
              '">' +
              esc(h) +
              '</span>',
            'hw-border'
          );
        })
        .join('')
    );
    var body =
      header(P, T) +
      pad(P, h1(P, M.title)) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.body)) +
      gap(P, P.space.lg) +
      pad(
        P,
        box(
          P,
          pairs(
            P,
            M.meta.map(function (m) {
              return [m[0], m[1]];
            })
          )
        )
      ) +
      gap(P, P.space.lg) +
      pad(P, table(P, head + lineRows(P, M.lines, {}))) +
      gap(P, P.space.sm) +
      pad(
        P,
        box(
          P,
          pairs(
            P,
            [
              [M.net, money(P, Math.round((total - vat) * 100) / 100)],
              [M.vat, money(P, vat)],
              [M.total, money(P, total)]
            ],
            { strongLast: true }
          )
        )
      ) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.paid, { small: true, muted: true })) +
      gap(P, P.space.lg) +
      pad(
        P,
        table(
          P,
          row(
            td(P, 'width:104px;vertical-align:top;', picture(P, '{{zatca_qr_image_url}}', M.qrAlt, 96, 96)) +
              td(P, 'vertical-align:middle;padding:0 ' + P.space.md + 'px;', p(P, M.qr, { small: true, muted: true }))
          )
        )
      ) +
      gap(P, P.space.lg) +
      pad(P, button(P, M.cta, '{{invoice_pdf_url}}', { align: P.start })) +
      footer(P, T, false);
    return page(P, M, body);
  }

  function reset(P, T) {
    var M = T.reset;
    var code =
      '<p class="hw-text" style="' +
      textStyle(P, {
        font: P.fonts.numerals,
        size: P.sizes.code,
        weight: 700,
        align: 'center',
        lh: 1.2,
        extra: 'letter-spacing:6px;'
      }) +
      '" dir="ltr">' +
      esc(M.code) +
      '</p>';
    var body =
      header(P, T) +
      pad(P, h1(P, M.title)) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.body)) +
      gap(P, P.space.lg) +
      pad(P, box(P, code)) +
      gap(P, P.space.lg) +
      pad(P, button(P, M.cta, '{{reset_url}}', { align: P.start })) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.expires, { small: true, muted: true })) +
      gap(P, P.space.xl) +
      pad(P, h2(P, M.whereTitle)) +
      gap(P, P.space.xs) +
      pad(
        P,
        pairs(
          P,
          M.where.map(function (w) {
            return [w[0], w[1]];
          })
        )
      ) +
      gap(P, P.space.lg) +
      pad(P, p(P, M.notYou, { small: true, muted: true })) +
      footer(P, T, false);
    return page(P, M, body);
  }

  function newsletter(P, T) {
    var M = T.newsletter;
    var pick = function (it, i) {
      return (
        picture(P, '{{pick_' + (i + 1) + '_image_url}}', it[2], 264, 264) +
        '<p class="hw-text" style="' +
        textStyle(P, { weight: 700, extra: 'padding-top:' + P.space.sm + 'px;' }) +
        '">' +
        esc(it[0]) +
        '</p>' +
        '<p class="hw-text" style="' +
        textStyle(P, { font: P.fonts.numerals }) +
        '">' +
        esc(money(P, it[1])) +
        '</p>'
      );
    };
    var picks = table(
      P,
      row(
        // Two across on a phone too: each picture shrinks to its half.
        td(P, 'width:50%;vertical-align:top;', pick(M.picks[0], 0)) +
          td(P, 'width:' + P.space.md + 'px;font-size:0;', '&nbsp;') +
          td(P, 'width:50%;vertical-align:top;', pick(M.picks[1], 1))
      )
    );
    var offer = table(
      P,
      row(
        td(
          P,
          'padding:' + P.space.lg + 'px;background:' + P.base.secondary + ';border-radius:' + P.radius.lg + 'px;',
          '<p style="' +
            textStyle(P, {
              font: P.fonts.heading,
              size: P.sizes.h2,
              weight: 700,
              color: P.base.onSecondary,
              lh: 1.35
            }) +
            '">' +
            esc(words(P, M.offerTitle)) +
            '</p>' +
            '<p style="' +
            textStyle(P, { color: P.base.onSecondary }) +
            '">' +
            esc(words(P, M.offerBody)) +
            '</p>'
        )
      ),
      { style: 'border-collapse:separate;' }
    );
    var body =
      header(P, T) +
      pad(P, picture(P, '{{hero_image_url}}', M.heroAlt, 552, 300)) +
      gap(P, P.space.lg) +
      pad(
        P,
        '<p class="hw-accent" style="' +
          textStyle(P, { size: P.sizes.small, weight: 700, color: P.base.accentText }) +
          '">' +
          esc(M.kicker) +
          '</p>'
      ) +
      gap(P, P.space.xs) +
      pad(P, h1(P, M.title)) +
      gap(P, P.space.sm) +
      pad(P, p(P, M.body)) +
      gap(P, P.space.lg) +
      pad(P, button(P, M.cta, '{{collection_url}}', { align: P.start })) +
      gap(P, P.space.xl) +
      pad(
        P,
        box(
          P,
          h2(P, M.storyTitle) +
            '<div style="height:' +
            P.space.xs +
            'px;font-size:0;">&nbsp;</div>' +
            p(P, M.storyBody) +
            '<div style="height:' +
            P.space.sm +
            'px;font-size:0;">&nbsp;</div>' +
            '<a href="{{story_url}}" target="_blank" class="hw-accent" style="' +
            textStyle(P, { weight: 700, color: P.base.accentText, extra: 'text-decoration:underline;' }) +
            '">' +
            esc(M.storyCta) +
            '</a>'
        )
      ) +
      gap(P, P.space.xl) +
      pad(P, h2(P, M.picksTitle)) +
      gap(P, P.space.sm) +
      pad(P, picks) +
      gap(P, P.space.xl) +
      pad(P, offer) +
      footer(P, T, true);
    return page(P, M, body);
  }

  var MAKE = {
    'email-welcome.html': welcome,
    'email-order.html': order,
    'email-invoice.html': invoice,
    'email-reset.html': reset,
    'email-newsletter.html': newsletter
  };

  function files(identity) {
    var P = parts(identity);
    var T = TEXT[P.lang];
    var out = {};
    NAMES.forEach(function (n) {
      out[n] = MAKE[n](P, T);
    });
    return out;
  }

  function forType(type) {
    return type === 'email';
  }

  return { NAMES: NAMES, files: files, forType: forType, parts: parts, TEXT: TEXT };
});
