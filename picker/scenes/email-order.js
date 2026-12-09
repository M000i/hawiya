/*
 * Preview scene: a store's order emails (catalog plan, phase 7, batch 3). Browser: window.Hawiya.scenes['email-order'].
 *
 * One template, three stages of the same order, shown in a mail app (ctx.email, scenes/email-kit.js): the inbox holds
 * three emails from the store, newest first: «Your order was delivered», «Your order is on its way» and «Your order is
 * confirmed» (opened first). The confirmed one is the pack's email-order.html drawn with the identity: the brand,
 * «Thank you, your order is confirmed», a short line, the order number, the steps bar (step 1 of 3), the items with
 * their pictures and quantities, the totals box (VAT 15% included), where it goes and when, the key «Track your order»
 * and a service footer. The later two change only the heading, the line, the steps bar, the delivery words and the key
 * («Track the shipment», «View your order»); the delivered one asks «How was your order?» with five stars a reader can
 * press (a toast thanks them). The main key shows a toast that the page opens (an example does not navigate).
 * The view keys: a computer or a phone, pictures shown or blocked, and «Works in» (why it works in Gmail, Outlook and
 * dark mode).
 * The state, start(): the kit's view (em: the confirmed email open on a computer); rating  0..5, the stars the reader
 *   pressed; toast  null | { text, at }
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables and
 * the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      title: 'بريد الطلب',
      brand: 'نخلة',
      from: 'متجر نخلة',
      initial: 'ن',
      address: 'hello@nakhla.example',
      orderNo: 'NK-48213',
      number: 'رقم الطلب',
      steps: ['تم التأكيد', 'خرج للتوصيل', 'تم التسليم'],
      items: 'المنتجات',
      lines: [
        ['حقيبة جلد يدوية', 1, 149],
        ['فنجان قهوة خزفي', 2, 45]
      ],
      qty: 'الكمية',
      subtotal: 'المجموع',
      delivery: 'التوصيل',
      free: 'مجاني',
      vat: 'منها ضريبة القيمة المضافة ١٥٪',
      total: 'الإجمالي',
      shipTo: 'التوصيل إلى',
      shipName: 'سارة العتيبي',
      shipAddress: 'حي النرجس، الرياض ١٣٣٢٥',
      image: 'صورة المنتج',
      stages: [
        {
          subject: 'تم تأكيد طلبك NK-48213',
          pre: 'شكرًا لك، نجهّز طلبك الآن والتوصيل المتوقع الأربعاء ٩ ديسمبر.',
          time: '٨:١٢ ص',
          heading: 'شكرًا لك، تم تأكيد طلبك',
          body: 'نجهّز طلبك الآن، وسنرسل لك رسالة حين يخرج للتوصيل.',
          eta: 'التوصيل المتوقع',
          etaValue: 'الأربعاء ٩ ديسمبر',
          cta: 'تتبّع الطلب',
          opening: 'تُفتح صفحة تتبّع الطلب في المتصفح.'
        },
        {
          subject: 'طلبك في الطريق NK-48213',
          pre: 'خرج طلبك مع مندوب التوصيل، ويصلك اليوم قبل ٩ مساءً.',
          time: '١١:٣٠ ص',
          heading: 'طلبك في الطريق',
          body: 'خرج طلبك مع مندوب التوصيل، ويصلك اليوم قبل ٩ مساءً. تابع مكانه من صفحة الشحنة.',
          eta: 'التوصيل المتوقع',
          etaValue: 'اليوم قبل ٩ مساءً',
          cta: 'تتبّع الشحنة',
          opening: 'تُفتح صفحة الشحنة، وفيها مكان المندوب الآن.'
        },
        {
          subject: 'تم تسليم طلبك NK-48213',
          pre: 'وصل طلبك، نتمنى أن يعجبك. كيف كان طلبك؟',
          time: '٤:٢٠ م',
          heading: 'تم تسليم طلبك',
          body: 'وصل طلبك، ونتمنى أن يعجبك. إن لم يكن كما تريد فالإرجاع سهل خلال ١٤ يومًا.',
          eta: 'تم التسليم',
          etaValue: 'الأربعاء ٩ ديسمبر، ٤:١٥ م',
          cta: 'عرض الطلب',
          opening: 'تُفتح صفحة الطلب في المتصفح.'
        }
      ],
      rate: 'كيف كان طلبك؟',
      rateHint: 'اضغط على نجمة لتقييم طلبك.',
      star: '{n} من ٥',
      rated: 'قيّمت طلبك {n} من ٥.',
      thanks: 'شكرًا لتقييمك.'
    },
    en: {
      title: 'Order email',
      brand: 'Nakhla',
      from: 'Nakhla store',
      initial: 'N',
      address: 'hello@nakhla.example',
      orderNo: 'NK-48213',
      number: 'Order number',
      steps: ['Confirmed', 'Out for delivery', 'Delivered'],
      items: 'Items',
      lines: [
        ['Handmade leather bag', 1, 149],
        ['Ceramic coffee cup', 2, 45]
      ],
      qty: 'Qty',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      free: 'Free',
      vat: 'Includes VAT 15%',
      total: 'Total',
      shipTo: 'Delivering to',
      shipName: 'Sara Alotaibi',
      shipAddress: 'Al Narjis, Riyadh 13325',
      image: 'Product photo',
      stages: [
        {
          subject: 'Your order NK-48213 is confirmed',
          pre: 'Thank you. We are preparing your order; expected delivery Wednesday 9 December.',
          time: '8:12 AM',
          heading: 'Thank you, your order is confirmed',
          body: 'We are preparing your order now and will email you when it is out for delivery.',
          eta: 'Expected delivery',
          etaValue: 'Wednesday 9 December',
          cta: 'Track your order',
          opening: 'The order tracking page opens in the browser.'
        },
        {
          subject: 'Your order NK-48213 is on its way',
          pre: 'Your order is out with the courier and arrives today before 9 PM.',
          time: '11:30 AM',
          heading: 'Your order is on its way',
          body: 'Your order is out with the courier and arrives today before 9 PM. Follow it on the shipment page.',
          eta: 'Expected delivery',
          etaValue: 'Today before 9 PM',
          cta: 'Track the shipment',
          opening: 'The shipment page opens, with where the courier is now.'
        },
        {
          subject: 'Your order NK-48213 was delivered',
          pre: 'Your order arrived; we hope you like it. How was your order?',
          time: '4:20 PM',
          heading: 'Your order was delivered',
          body: 'Your order arrived, and we hope you like it. If it is not what you wanted, returns are easy within 14 days.',
          eta: 'Delivered',
          etaValue: 'Wednesday 9 December, 4:15 PM',
          cta: 'View your order',
          opening: 'The order page opens in the browser.'
        }
      ],
      rate: 'How was your order?',
      rateHint: 'Press a star to rate your order.',
      star: '{n} of 5',
      rated: 'You rated your order {n} of 5.',
      thanks: 'Thanks for your rating.'
    }
  };

  // The ids of the three emails, by stage; the confirmed one is the kit's 'mail' (opened first).
  var IDS = ['mail', 'shipped', 'delivered'];

  function start() {
    return { em: H.emailKit ? H.emailKit.start() : null, rating: 0, toast: null };
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var em = ctx.email;

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }
    function fill(s, n) {
      return String(s).replace('{n}', n);
    }
    function toast(text) {
      var at = Date.now();
      ctx.set({ toast: { text: text, at: at } });
      ctx.later(3200, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }

    var total = T.lines.reduce(function (a, l) {
      return a + l[1] * l[2];
    }, 0);
    var vat = Math.round(((total * 15) / 115) * 100) / 100;
    var arts = ['bag', 'cup'];

    // «How was your order?»: five stars, each a key.
    function rating() {
      var rate = el('div', 'eo-rate');
      var group = el('div', 'eo-stars');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', T.rate);
      for (var i = 1; i <= 5; i++) {
        (function (n) {
          var b = el('button', 'eo-star' + (n <= S.rating ? ' eo-star--on' : ''));
          b.type = 'button';
          b.setAttribute('data-k', 'star-' + n);
          b.setAttribute('aria-label', fill(T.star, ctx.num(n)));
          b.setAttribute('aria-pressed', String(n === S.rating));
          b.appendChild(em.glyph('star'));
          b.addEventListener('click', function () {
            ctx.set({ rating: n });
            toast(T.thanks);
          });
          group.appendChild(b);
        })(i);
      }
      rate.appendChild(em.h2(T.rate));
      rate.appendChild(group);
      rate.appendChild(em.p(S.rating ? fill(T.rated, ctx.num(S.rating)) : T.rateHint, { muted: true, small: true }));
      return em.box(rate, { center: true });
    }

    function letter(at) {
      var M = T.stages[at];
      var num = el('bdi', 'eo-num', em.digits(T.orderNo));
      num.setAttribute('dir', 'ltr');
      // The two columns: where it goes (the name, then the address) and when.
      var where = el('div');
      where.appendChild(em.p(T.shipTo, { muted: true, small: true }));
      where.appendChild(em.p(T.shipName));
      where.appendChild(em.p(T.shipAddress));
      var when = el('div');
      when.appendChild(em.p(M.eta, { muted: true, small: true }));
      when.appendChild(em.p([el('strong', null, em.digits(M.etaValue))]));
      var blocks = [
        em.h1(M.heading),
        em.gap('sm'),
        em.p(M.body),
        em.gap('md'),
        em.p([T.number + ' ', num], { muted: true }),
        em.gap('md'),
        em.steps(T.steps, at),
        em.gap('lg')
      ];
      if (at === 2) blocks.push(rating(), em.gap('lg'));
      blocks.push(
        em.h2(T.items),
        em.gap('xs'),
        em.items(
          T.lines.map(function (l, i) {
            return { label: l[0], qty: l[1], price: l[2], art: arts[i], alt: T.image };
          }),
          { pictures: true, qty: T.qty }
        ),
        em.gap('sm'),
        em.box(
          em.pairs(
            [
              [T.subtotal, em.money(total)],
              [T.delivery, T.free],
              [T.vat, em.money(vat)],
              [T.total, em.money(total)]
            ],
            { strong: true }
          )
        ),
        em.gap('lg'),
        em.cols([where, when]),
        em.gap('lg'),
        em.cta(M.cta, {
          k: 'track',
          onClick: function () {
            toast(M.opening);
          }
        })
      );
      return em.letter({ brand: T.brand, label: M.subject, blocks: blocks, foot: em.foot({ marketing: false }) });
    }

    var mails = [2, 1, 0].map(function (at) {
      var M = T.stages[at];
      return {
        id: IDS[at],
        mail: {
          from: T.from,
          initial: T.initial,
          address: T.address,
          subject: M.subject,
          pre: M.pre,
          time: M.time,
          unread: at !== 0
        },
        letter: function () {
          return letter(at);
        }
      };
    });

    return em.app({
      title: T.title,
      file: 'email-order.html',
      mails: mails,
      overlay: S.toast ? em.toast(S.toast.text) : null
    });
  }

  var CSS = [
    '.eo-num { font-family: var(--font-numerals); font-weight: 700; color: var(--color-on-surface); }',
    '.eo-rate { display: grid; justify-items: center; gap: 8px; }',
    '.eo-stars { display: flex; justify-content: center; gap: 2px; }',
    '.eo-stars .eo-star { display: grid; place-items: center; inline-size: 44px; block-size: 44px; padding: 0; border: 0; border-radius: var(--radius-full); background: transparent; color: var(--color-muted-text); cursor: pointer; }',
    '.eo-stars .em-glyph { inline-size: 30px; block-size: 30px; }',
    '.eo-stars .eo-star:hover, .eo-stars .eo-star--on { color: var(--color-warning); }',
    '.eo-stars .eo-star--on path { fill: currentColor; }'
  ].join('\n');

  H.scenes['email-order'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'mail' // drawn again when the window's height changes (the phone's scale)
  };
})(typeof self !== 'undefined' ? self : this);
