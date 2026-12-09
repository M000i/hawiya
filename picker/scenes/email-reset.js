/*
 * Preview scene: a password reset email (catalog plan, phase 7, batch 3). Browser: window.Hawiya.scenes['email-reset'].
 *
 * The email a customer gets after asking to reset the password, shown in a mail app (ctx.email, scenes/email-kit.js):
 * in the inbox (from «Nakhla account», no-reply), then opened. It is the pack's email-reset.html drawn with the
 * identity: the brand, «Reset your password», a short line, the six-digit code in a box (with a key that copies it and
 * a live line «Expires in 29:58» that counts down every second; at zero the code is struck through), the main key
 * «Choose a new password», the line on how long the code lasts, the request's details (device, approximate place,
 * time), the «Did not ask for this?» paragraph with a link «I did not ask for this» that opens a small panel (the code
 * is cancelled, and a suggestion to turn on two-step sign-in), and a service footer.
 * The view keys: a computer or a phone, pictures shown or blocked, and «Works in» (why it works in Gmail, Outlook and
 * dark mode).
 * The countdown changes its line in place (no redraw each second, so a key pressed at that moment is not lost) and
 * stops by itself when the example leaves the screen (its line is gone); it redraws once, at zero.
 * The state, start(): the kit's view (em: the email open on a computer); ends  when the code expires (set when the
 *   example is first on screen); copied  the code was copied (a moment); cancelled  the reader said they did not ask;
 *   panel  the «I did not ask» panel is open; focus  null | 'panel' | 'back' (where the focus goes after a redraw);
 *   toast  null | { text, at }
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables and
 * the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var LASTS = 1798; // seconds left when the email is opened: 29:58

  var TEXT = {
    ar: {
      title: 'بريد استعادة كلمة المرور',
      brand: 'نخلة',
      from: 'حساب نخلة',
      initial: 'ن',
      address: 'no-reply@nakhla.example',
      subject: 'رمز إعادة تعيين كلمة المرور',
      pre: 'استخدم الرمز خلال ٣٠ دقيقة. إن لم تطلبه فتجاهل الرسالة.',
      time: '٩:٤١ ص',
      heading: 'إعادة تعيين كلمة المرور',
      body: 'طلبت إعادة تعيين كلمة مرور حسابك. اضغط الزر لاختيار كلمة مرور جديدة، أو اكتب هذا الرمز في الصفحة المفتوحة:',
      code: '482913',
      left: 'ينتهي خلال {t}',
      expired: 'انتهت صلاحية الرمز. اطلب رمزًا جديدًا من صفحة الدخول.',
      cancelledLine: 'ألغينا هذا الرمز، ولن يعمل بعد الآن.',
      copy: 'نسخ الرمز',
      copied: 'نُسخ الرمز',
      cta: 'اختر كلمة مرور جديدة',
      opening: 'تُفتح صفحة اختيار كلمة مرور جديدة في المتصفح.',
      dead: 'هذا الرابط لم يعد يعمل. اطلب رمزًا جديدًا من صفحة الدخول.',
      expires: 'ينتهي الرمز والرابط بعد ٣٠ دقيقة، ويعمل مرة واحدة.',
      whereTitle: 'تفاصيل الطلب',
      where: [
        ['الجهاز', 'آيفون ١٥ · سفاري'],
        ['الموقع التقريبي', 'الرياض، السعودية'],
        ['الوقت', '٩ ديسمبر ٢٠٢٦، ٩:٤١ ص']
      ],
      notYou: 'لم تطلب ذلك؟ تجاهل هذه الرسالة وستبقى كلمة مرورك كما هي. لن نطلب منك الرمز أبدًا في اتصال أو رسالة.',
      notMe: 'لم أطلب ذلك',
      panelTitle: 'ألغينا الرمز',
      panelBody: 'شكرًا لتنبيهنا. الرمز والرابط لم يعودا يعملان، وكلمة مرورك كما هي. ربما كتب أحد بريدك بالخطأ.',
      panelTip: 'لحماية أكبر، فعّل التحقق بخطوتين: نطلب رمزًا من جوالك مع كلمة المرور عند كل دخول.',
      twoStep: 'فعّل التحقق بخطوتين',
      twoStepOpening: 'تُفتح صفحة الأمان في حسابك لتفعيل التحقق بخطوتين.',
      close: 'إغلاق'
    },
    en: {
      title: 'Password reset email',
      brand: 'Nakhla',
      from: 'Nakhla account',
      initial: 'N',
      address: 'no-reply@nakhla.example',
      subject: 'Your password reset code',
      pre: 'Use the code within 30 minutes. If you did not ask for it, ignore this email.',
      time: '9:41 AM',
      heading: 'Reset your password',
      body: 'You asked to reset your account password. Press the button to choose a new one, or type this code on the page that opened:',
      code: '482913',
      left: 'Expires in {t}',
      expired: 'This code has expired. Ask for a new one from the sign-in page.',
      cancelledLine: 'We cancelled this code; it no longer works.',
      copy: 'Copy the code',
      copied: 'Code copied',
      cta: 'Choose a new password',
      opening: 'The page to choose a new password opens in the browser.',
      dead: 'This link no longer works. Ask for a new code from the sign-in page.',
      expires: 'The code and the link expire in 30 minutes and work once.',
      whereTitle: 'About this request',
      where: [
        ['Device', 'iPhone 15 · Safari'],
        ['Approximate location', 'Riyadh, Saudi Arabia'],
        ['Time', '9 Dec 2026, 9:41 AM']
      ],
      notYou:
        'Did not ask for this? Ignore this email and your password stays the same. We will never ask you for this code by phone or message.',
      notMe: 'I did not ask for this',
      panelTitle: 'We cancelled the code',
      panelBody:
        'Thank you for telling us. The code and the link no longer work, and your password stays the same. Someone may have typed your email by mistake.',
      panelTip:
        'For more protection, turn on two-step sign-in: we ask for a code from your phone with your password each time you sign in.',
      twoStep: 'Turn on two-step sign-in',
      twoStepOpening: 'The security page of your account opens, to turn on two-step sign-in.',
      close: 'Close'
    }
  };

  function start() {
    return {
      em: H.emailKit ? H.emailKit.start() : null,
      ends: null,
      copied: false,
      cancelled: false,
      panel: false,
      focus: null,
      toast: null
    };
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
    function key(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      b.setAttribute('data-k', k);
      return b;
    }
    function toast(text, patch) {
      var at = Date.now();
      var next = patch || {};
      next.toast = { text: text, at: at };
      ctx.set(next);
      ctx.later(3200, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }

    // The time left: counted from when the example was first on screen (the review page shows 29:58 as it is).
    if (ctx.live && S.ends == null) ctx.keep({ ends: Date.now() + LASTS * 1000 + 999 });
    function leftNow() {
      return S.ends == null ? LASTS : Math.max(0, Math.floor((S.ends - Date.now()) / 1000));
    }
    function clock(s) {
      var m = Math.floor(s / 60);
      var r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }
    function lineText(s) {
      if (S.cancelled) return T.cancelledLine;
      if (s <= 0) return T.expired;
      return em.digits(T.left.replace('{t}', clock(s)));
    }
    var left = leftNow();
    var dead = S.cancelled || left <= 0;

    var code = em.code({
      code: T.code,
      spaced: true,
      note: lineText(left),
      copyLabel: T.copy,
      copied: S.copied ? T.copied : '',
      k: 'copy',
      onCopy: dead
        ? null
        : function () {
            var at = Date.now();
            ctx.set({ copied: at });
            ctx.later(2400, function (st) {
              if (st.copied === at) st.copied = false;
            });
          }
    });
    if (dead) code.classList.add('er-dead');
    var line = code.querySelector('.em-p');
    line.classList.add('er-line');
    line.setAttribute('role', dead ? 'status' : 'timer');

    // Every half second the line shows the time left, in place, while it is on screen; at zero, one redraw.
    if (ctx.live && !dead) {
      var tick = window.setInterval(function () {
        if (!line.isConnected) return window.clearInterval(tick);
        var s = leftNow();
        if (s <= 0) {
          window.clearInterval(tick);
          ctx.set({});
          return;
        }
        var t = lineText(s);
        if (line.textContent !== t) line.textContent = t;
      }, 500);
    }

    var notMe = em.link(T.notMe, {
      k: 'not-me',
      onClick: function () {
        ctx.set({ panel: true, cancelled: true, copied: false, toast: null, focus: 'panel' });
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
          k: 'new-password',
          onClick: function () {
            toast(dead ? T.dead : T.opening);
          }
        }),
        em.gap('sm'),
        em.p(T.expires, { small: true, muted: true }),
        em.gap('xl'),
        em.h2(T.whereTitle),
        em.gap('xs'),
        em.pairs(T.where),
        em.gap('lg'),
        em.p([T.notYou + ' ', notMe], { small: true, muted: true })
      ],
      foot: em.foot({ marketing: false })
    });

    // Over the email (only this one, when it is open): the panel, over the reader (or the phone's screen), and
    // the toast.
    var open = S.em && S.em.open !== undefined ? S.em.open : 'mail';
    var overlay = [];
    var focusNode = null;
    if (open === 'mail') {
      if (S.panel) {
        var layer = el('div', 'er-layer');
        var close = function () {
          ctx.set({ panel: false, focus: 'back' });
        };
        var dim = el('div', 'er-dim');
        dim.setAttribute('aria-hidden', 'true');
        dim.addEventListener('click', close);
        layer.appendChild(dim);
        var panel = el('section', 'er-panel');
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-labelledby', 'er-panel-title');
        var top = el('div', 'er-panel-top');
        var mark = el('span', 'er-panel-mark');
        mark.appendChild(em.glyph('lock'));
        top.appendChild(mark);
        var title = el('h3', 'er-panel-title', T.panelTitle);
        title.id = 'er-panel-title';
        title.tabIndex = -1;
        title.setAttribute('data-k', 'panel-title');
        top.appendChild(title);
        panel.appendChild(top);
        // The words scroll on a short window; the keys stay in sight.
        var words = el('div', 'er-panel-words');
        words.appendChild(el('p', 'er-panel-p', em.digits(T.panelBody)));
        words.appendChild(el('p', 'er-panel-p er-panel-tip', em.digits(T.panelTip)));
        panel.appendChild(words);
        var acts = el('div', 'er-panel-acts');
        var two = key('hw-btn er-panel-key', T.twoStep, 'two-step');
        two.addEventListener('click', function () {
          toast(T.twoStepOpening, { panel: false, focus: 'back' });
        });
        var shut = key('er-panel-close', T.close, 'panel-close');
        shut.addEventListener('click', close);
        acts.appendChild(two);
        acts.appendChild(shut);
        panel.appendChild(acts);
        // A real dialog: Esc closes it, and Tab stays inside it.
        panel.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            e.preventDefault();
            close();
            return;
          }
          if (e.key !== 'Tab') return;
          var here = panel.getRootNode().activeElement;
          if (e.shiftKey && (here === two || here === title)) {
            e.preventDefault();
            shut.focus();
          } else if (!e.shiftKey && here === shut) {
            e.preventDefault();
            two.focus();
          }
        });
        layer.appendChild(panel);
        overlay.push(layer);
        if (S.focus === 'panel') focusNode = title;
      }
      if (S.toast) {
        var t = em.toast(S.toast.text);
        if (Date.now() - S.toast.at > 400) t.classList.add('er-still'); // a redraw does not play it again
        overlay.push(t);
      }
    }
    if (S.focus === 'back') focusNode = notMe;
    if (S.focus) {
      ctx.keep({ focus: null });
      if (focusNode) {
        var want = focusNode;
        window.setTimeout(function () {
          if (want.isConnected) want.focus();
        }, 0);
      }
    }

    return em.app({
      title: T.title,
      file: 'email-reset.html',
      mail: { from: T.from, initial: T.initial, address: T.address, subject: T.subject, pre: T.pre, time: T.time },
      letter: letter,
      overlay: overlay.length ? overlay : null
    });
  }

  var CSS = [
    // the code: the live line under it, and struck through once it no longer works
    '.er-line { font-variant-numeric: tabular-nums; }',
    '.er-dead .em-code { color: var(--color-muted-text); text-decoration: line-through; text-decoration-thickness: 2px; }',
    '.er-dead .er-line { color: var(--color-danger); font-weight: 600; }',
    // the panel's layer: over the reader on a computer (the inbox beside it stays as it is), over the phone's screen
    '.er-layer { position: absolute; inset: 0; z-index: 5; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; padding: 16px; }',
    '.em-phone > .er-layer { align-items: end; padding-block-end: 24px; }',
    '@container em-scene (width > 900px) { .em-app > .er-layer { inset-inline-start: 320px; } }',
    '.er-dim { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-on-surface) 38%, transparent); animation: er-in var(--motion-duration-base) var(--motion-ease-standard); }',
    '.er-panel { position: relative; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 12px; inline-size: min(440px, 100%); max-block-size: 100%; padding: 20px; overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); color: var(--color-on-surface); box-shadow: var(--shadow-lg); animation: er-up var(--motion-duration-base) var(--motion-ease-standard); }',
    '.er-panel-top { display: flex; align-items: center; gap: 10px; }',
    '.er-panel-mark { display: grid; place-items: center; flex: none; inline-size: 36px; block-size: 36px; border-radius: 50%; background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); color: var(--color-success); }',
    '.er-panel-title { margin: 0; font: 700 18px/1.35 var(--font-heading); }',
    '.er-panel-title:focus { outline: none; }',
    '.er-panel-title:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.er-panel-words { display: grid; align-content: start; gap: 10px; min-block-size: 0; overflow: auto; }',
    '.er-panel-p { margin: 0; font-size: 14px; line-height: 1.6; }',
    '.er-panel-tip { padding: 10px 12px; border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-muted-text); }',
    '.er-panel-acts { display: flex; flex-wrap: wrap; gap: 8px; }',
    '.er-panel-key { flex: 1 1 auto; min-block-size: 44px; font-weight: 700; }',
    '.er-panel-close { flex: 0 1 auto; min-block-size: 44px; padding-inline: 18px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); font-weight: 600; }',
    '.er-panel-close:hover { background: var(--color-surface); }',
    '.em-toast.er-still { animation: none; }',
    '@keyframes er-in { from { opacity: 0; } }',
    '@keyframes er-up { from { opacity: 0; transform: translateY(12px); } }',
    '@media (prefers-reduced-motion: reduce) { .er-dim, .er-panel { animation: none; } }'
  ].join('\n');

  H.scenes['email-reset'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'mail' // drawn again when the window's height changes (the phone's scale)
  };
})(typeof self !== 'undefined' ? self : this);
