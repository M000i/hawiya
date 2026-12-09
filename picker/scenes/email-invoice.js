/*
 * Preview scene: a store's tax invoice email (catalog plan, phase 7, batch 3). Browser: window.Hawiya.scenes['email-invoice'].
 *
 * The email a customer gets right after paying, shown in a mail app (ctx.email, scenes/email-kit.js): in the inbox
 * (the sender, the subject and the preview text), then opened, with the invoice's PDF attached in its header. It is
 * the pack's email-invoice.html drawn with the identity: the brand, «Tax invoice», a short line, the invoice box
 * (number, issue date, the seller with its VAT number, the customer), the lines as a table, the totals box (before
 * VAT, VAT 15%, total including VAT; the VAT is total × 15 / 115, to the halala), «Paid with mada on …», the ZATCA
 * QR code with its words beside it, the main key «Download the PDF invoice» and a service footer.
 * The keys: the attached PDF and the main key each show a short message (a real email would open the file or the
 * link). The view keys: a computer or a phone, pictures shown or blocked, and «Works in».
 * The state, start(): the kit's view (em: the email open on a computer); toast  null | { text, at }
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables and
 * the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      title: 'بريد الفاتورة',
      brand: 'نخلة',
      from: 'متجر نخلة',
      initial: 'ن',
      address: 'hello@nakhla.example',
      subject: 'فاتورتك الضريبية ⁦INV-2026-00482⁩',
      pre: 'تم الدفع بنجاح. الفاتورة مرفقة بصيغة PDF.',
      time: '٩:٤٢ ص',
      file: 'INV-2026-00482.pdf',
      size: '48 ك.ب',
      heading: 'فاتورة ضريبية',
      body: 'شكرًا لك، تم الدفع بنجاح. هذه فاتورتك، ونسخة PDF مرفقة بهذه الرسالة.',
      meta: ['رقم الفاتورة', 'تاريخ الإصدار', 'البائع', 'العميل'],
      number: 'INV-2026-00482',
      date: '٩ ديسمبر ٢٠٢٦',
      seller: 'نخلة · الرقم الضريبي ',
      vatNumber: '300123456700003',
      customer: 'سارة العتيبي',
      head: ['الوصف', 'الكمية', 'السعر', 'الإجمالي'],
      lines: [
        ['حقيبة جلد بنية', 1, 149],
        ['كوب قهوة خزفي', 2, 45]
      ],
      net: 'المجموع قبل الضريبة',
      vat: 'ضريبة القيمة المضافة ١٥٪',
      total: 'الإجمالي شامل الضريبة',
      paid: 'دُفعت بـ مدى في ٩ ديسمبر ٢٠٢٦، ٩:٤١ ص',
      qr: 'رمز الفاتورة الإلكترونية (هيئة الزكاة والضريبة والجمارك)',
      qrAlt: 'رمز QR للفاتورة',
      cta: 'نزّل الفاتورة PDF',
      opening: 'يُفتح ملف الفاتورة PDF في عارض الملفات.',
      download: 'تُنزَّل الفاتورة PDF إلى جهازك.'
    },
    en: {
      title: 'Invoice email',
      brand: 'Nakhla',
      from: 'Nakhla store',
      initial: 'N',
      address: 'hello@nakhla.example',
      subject: 'Your tax invoice INV-2026-00482',
      pre: 'Payment received. The invoice is attached as a PDF.',
      time: '9:42 AM',
      file: 'INV-2026-00482.pdf',
      size: '48 KB',
      heading: 'Tax invoice',
      body: 'Thank you, your payment was received. Here is your invoice; a PDF copy is attached to this email.',
      meta: ['Invoice number', 'Issue date', 'Seller', 'Customer'],
      number: 'INV-2026-00482',
      date: 'December 9, 2026',
      seller: 'Nakhla · VAT no. ',
      vatNumber: '300123456700003',
      customer: 'Sara Alotaibi',
      head: ['Description', 'Qty', 'Price', 'Total'],
      lines: [
        ['Brown leather bag', 1, 149],
        ['Ceramic coffee cup', 2, 45]
      ],
      net: 'Total before VAT',
      vat: 'VAT 15%',
      total: 'Total including VAT',
      paid: 'Paid with mada on December 9, 2026, 9:41 AM',
      qr: 'E-invoice code (ZATCA)',
      qrAlt: 'Invoice QR code',
      cta: 'Download the PDF invoice',
      opening: 'The PDF invoice opens in the file viewer.',
      download: 'The PDF invoice downloads to your device.'
    }
  };

  function start() {
    return { em: H.emailKit ? H.emailKit.start() : null, toast: null };
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var em = ctx.email;

    function toast(text) {
      var at = Date.now();
      ctx.set({ toast: { text: text, at: at } });
      ctx.later(3200, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }
    // A code or a number read left to right (the invoice and VAT numbers), in the identity's digits.
    function ltr(text, cls) {
      var b = document.createElement('bdi');
      b.setAttribute('dir', 'ltr');
      if (cls) b.className = cls;
      b.textContent = em.digits(text);
      return b;
    }
    function round(n) {
      return Math.round(n * 100) / 100;
    }

    var seller = document.createElement('span');
    seller.appendChild(document.createTextNode(em.digits(T.seller)));
    seller.appendChild(ltr(T.vatNumber));

    var lines = T.lines.map(function (l) {
      return { label: l[0], qty: l[1], price: l[2] };
    });
    var total = round(
      lines.reduce(function (s, l) {
        return s + l.qty * l.price;
      }, 0)
    );
    var vat = round((total * 15) / 115);

    var qr = document.createElement('div');
    qr.className = 'ei-qr';
    qr.appendChild(em.picture({ art: 'qr', alt: T.qrAlt }));
    qr.appendChild(em.p(T.qr, { muted: true, small: true }));

    var letter = em.letter({
      brand: T.brand,
      label: T.subject,
      blocks: [
        em.h1(T.heading),
        em.gap('sm'),
        em.p(T.body),
        em.gap('lg'),
        em.box(
          em.pairs([
            [T.meta[0], ltr(T.number)],
            [T.meta[1], T.date],
            [T.meta[2], seller],
            [T.meta[3], T.customer]
          ])
        ),
        em.gap('lg'),
        em.items(lines, { head: T.head }),
        em.gap('sm'),
        em.box(
          em.pairs(
            [
              [T.net, em.money(round(total - vat))],
              [T.vat, em.money(vat)],
              [T.total, em.money(total)]
            ],
            { strong: true }
          )
        ),
        em.gap('sm'),
        em.p(T.paid, { muted: true, small: true }),
        em.gap('lg'),
        qr,
        em.gap('lg'),
        em.cta(T.cta, {
          k: 'download',
          onClick: function () {
            toast(T.download);
          }
        })
      ],
      foot: em.foot({ marketing: false })
    });

    return em.app({
      title: T.title,
      file: 'email-invoice.html',
      mail: {
        from: T.from,
        initial: T.initial,
        address: T.address,
        subject: T.subject,
        pre: T.pre,
        time: T.time,
        attachment: {
          name: T.file,
          size: em.digits(T.size),
          k: 'attachment',
          onOpen: function () {
            toast(T.opening);
          }
        }
      },
      letter: letter,
      overlay: S.toast ? em.toast(S.toast.text) : null
    });
  }

  var CSS = [
    '.ei-qr { display: flex; align-items: center; gap: 16px; }',
    '.ei-qr .em-pic { flex: none; }',
    '.ei-qr .em-p { margin: 0; }'
  ].join('\n');

  H.scenes['email-invoice'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'mail' // drawn again when the window's height changes (the phone's scale)
  };
})(typeof self !== 'undefined' ? self : this);
