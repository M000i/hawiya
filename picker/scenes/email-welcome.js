/*
 * Preview scene: a store's welcome email (catalog plan, phase 7, batch 3). Browser: window.Hawiya.scenes['email-welcome'].
 *
 * The email a new customer gets right after signing up, shown in a mail app (ctx.email, scenes/email-kit.js): in the
 * inbox (the sender, the subject and the preview text, unread), then opened. It is the pack's email-welcome.html
 * drawn with the identity: the brand, «Welcome, Sara», a short line, the first-order code in a box (with a key that
 * copies it), the main key «Start shopping», three numbered reasons to stay, and a marketing footer whose
 * «Unsubscribe» works in one step (and can be undone).
 * The view keys: a computer or a phone, pictures shown or blocked, and «Works in» (why it works in Gmail, Outlook and
 * dark mode).
 * The state, start(): the kit's view (em: the email open on a computer); copied  the code was copied (a moment);
 *   unsub  the reader unsubscribed; toast  null | { text, at, undo }
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables and
 * the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      title: 'بريد الترحيب',
      brand: 'نخلة',
      from: 'متجر نخلة',
      initial: 'ن',
      address: 'hello@nakhla.example',
      subject: 'أهلًا بك في نخلة، سارة',
      pre: 'حسابك جاهز، ومعك خصم ١٠٪ على طلبك الأول.',
      time: '٩:٤١ ص',
      heading: 'أهلًا بك، سارة',
      body: 'سعداء بانضمامك. حسابك جاهز الآن: تابع طلباتك، واحفظ عناوينك، واطلب من جديد بلمسة.',
      codeLabel: 'خصم ١٠٪ على طلبك الأول',
      code: 'WELCOME10',
      codeNote: 'صالح ٣٠ يومًا من اليوم',
      copy: 'نسخ الرمز',
      copied: 'نُسخ الرمز',
      cta: 'ابدأ التسوق',
      opening: 'يُفتح المتجر في المتصفح، والخصم مضاف إلى سلتك.',
      perksTitle: 'ما ينتظرك معنا',
      perks: [
        ['توصيل مجاني', 'للطلبات فوق ٢٠٠ ريال داخل المدن الرئيسية.'],
        ['إرجاع خلال ١٤ يومًا', 'من صفحة الطلب، دون أسئلة.'],
        ['ادفع كما تحب', 'مدى، وApple Pay، والتقسيط.']
      ],
      unsubbed: 'ألغينا اشتراكك في الرسائل التسويقية. رسائل طلباتك تصلك كما هي.',
      undo: 'تراجع',
      back: 'عاد اشتراكك.'
    },
    en: {
      title: 'Welcome email',
      brand: 'Nakhla',
      from: 'Nakhla store',
      initial: 'N',
      address: 'hello@nakhla.example',
      subject: 'Welcome to Nakhla, Sara',
      pre: 'Your account is ready, and 10% off your first order is waiting.',
      time: '9:41 AM',
      heading: 'Welcome, Sara',
      body: 'We are glad you are here. Your account is ready: follow your orders, save your addresses and order again in one tap.',
      codeLabel: '10% off your first order',
      code: 'WELCOME10',
      codeNote: 'Valid for 30 days from today',
      copy: 'Copy the code',
      copied: 'Code copied',
      cta: 'Start shopping',
      opening: 'The store opens in the browser, with the discount in your cart.',
      perksTitle: 'What you get with us',
      perks: [
        ['Free delivery', 'On orders over SAR 200 in the main cities.'],
        ['14-day returns', 'From the order page, no questions asked.'],
        ['Pay your way', 'mada, Apple Pay and pay in instalments.']
      ],
      unsubbed: 'You are unsubscribed from marketing emails. Emails about your orders still come.',
      undo: 'Undo',
      back: 'You are subscribed again.'
    }
  };

  function start() {
    return { em: H.emailKit ? H.emailKit.start() : null, copied: false, unsub: false, toast: null };
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var em = ctx.email;

    function toast(text, undo) {
      var at = Date.now();
      ctx.set({ toast: { text: text, at: at, undo: !!undo } });
      ctx.later(undo ? 6000 : 3200, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }

    var code = em.code({
      label: T.codeLabel,
      code: T.code,
      note: T.codeNote,
      copyLabel: T.copy,
      copied: S.copied ? T.copied : '',
      k: 'copy',
      onCopy: function () {
        var at = Date.now();
        ctx.set({ copied: at });
        ctx.later(2400, function (st) {
          if (st.copied === at) st.copied = false;
        });
      }
    });

    var letter = em.letter({
      brand: T.brand,
      label: T.subject,
      blocks: [
        em.h1(T.heading),
        em.gap('sm'),
        em.p(T.body),
        em.gap('lg'),
        code,
        em.gap('lg'),
        em.cta(T.cta, {
          k: 'shop',
          onClick: function () {
            toast(T.opening);
          }
        }),
        em.gap('xl'),
        em.h2(T.perksTitle),
        em.gap('sm'),
        em.perks(T.perks)
      ],
      foot: em.foot({
        marketing: true,
        k: 'unsubscribe',
        onUnsub: function () {
          ctx.set({ unsub: true });
          toast(T.unsubbed, true);
        }
      })
    });

    var overlay = null;
    if (S.toast) {
      overlay = em.toast(S.toast.text);
      if (S.toast.undo) {
        var undo = document.createElement('button');
        undo.type = 'button';
        undo.className = 'ew-undo';
        undo.setAttribute('data-k', 'undo');
        undo.textContent = T.undo;
        undo.addEventListener('click', function () {
          ctx.set({ unsub: false, toast: null });
          toast(T.back);
        });
        overlay.appendChild(undo);
      }
    }

    return em.app({
      title: T.title,
      file: 'email-welcome.html',
      mail: { from: T.from, initial: T.initial, address: T.address, subject: T.subject, pre: T.pre, time: T.time },
      letter: letter,
      overlay: overlay
    });
  }

  var CSS = [
    '.ew-undo { min-block-size: 32px; padding-inline: 10px; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-background) 16%, transparent); color: inherit; font-weight: 700; text-decoration: underline; }'
  ].join('\n');

  H.scenes['email-welcome'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'mail' // drawn again when the window's height changes (the phone's scale)
  };
})(typeof self !== 'undefined' ? self : this);
