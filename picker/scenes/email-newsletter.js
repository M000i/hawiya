/*
 * Preview scene: a store's newsletter (catalog plan, phase 7, batch 3). Browser: window.Hawiya.scenes['email-newsletter'].
 *
 * The season's letter a store sends to the people who signed up, shown in a mail app (ctx.email, scenes/email-kit.js):
 * in the inbox (the sender, the subject and the preview text, unread), then opened. It is the pack's
 * email-newsletter.html drawn with the identity: the brand, the big picture of a winter majlis, the kicker, the
 * heading, a short line, the main key «See the picks», the story box with its «Read the story» link, «Just arrived»
 * with two picks side by side (a picture, the name, the price and a small «Add to cart» key each), the offer band on
 * the secondary color, and a marketing footer whose «Unsubscribe» works in one step (and can be undone).
 * The view keys: a computer or a phone, pictures shown or blocked (every picture then shows its alt words, so the
 * letter still reads), and «Works in» (why it works in Gmail, Outlook and dark mode).
 * The state, start(): the kit's view (em: the email open on a computer); cart  the picks added to the cart
 *   ({ 0: true, 1: true }); unsub  the reader unsubscribed; toast  null | { text, at, undo }
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables and
 * the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      title: 'النشرة البريدية',
      brand: 'نخلة',
      from: 'متجر نخلة',
      initial: 'ن',
      address: 'hello@nakhla.example',
      subject: 'جديد الموسم: أفكار لبيتك هذا الشتاء',
      pre: 'مختارات الشتاء، ومقال عن ترتيب المجلس، وخصم ٢٠٪ حتى نهاية الأسبوع.',
      time: '٨:٠٥ ص',
      heroAlt: 'صورة مجلس شتوي دافئ بإضاءة هادئة',
      kicker: 'رسالة الموسم',
      heading: 'دفء الشتاء يبدأ من البيت',
      body: 'جمعنا لك أفكارًا بسيطة لمجلس أدفأ، ومختارات جديدة وصلت هذا الأسبوع.',
      cta: 'تصفّح المختارات',
      opening: 'تُفتح المختارات في المتصفح.',
      storyTitle: 'كيف ترتّب مجلسك للشتاء',
      storyBody: 'خمس خطوات: الإضاءة الدافئة، والأقمشة الثقيلة، ومكان القهوة، وزاوية القراءة، والروائح.',
      storyCta: 'اقرأ المقال',
      storyOpening: 'يُفتح المقال في المتصفح.',
      picksTitle: 'وصل حديثًا',
      picks: [
        ['بطانية صوف', 189, 'صورة بطانية صوف بلون رملي', 'blanket'],
        ['دلّة نحاسية', 245, 'صورة دلة قهوة نحاسية', 'dallah']
      ],
      add: 'أضف إلى السلة',
      inCart: 'في السلة',
      added: 'أُضيف إلى سلتك: {name}',
      offerTitle: 'خصم ٢٠٪ حتى نهاية الأسبوع',
      offerBody: 'على الأقمشة والإضاءة، بالرمز WINTER20.',
      unsubbed: 'ألغينا اشتراكك في الرسائل التسويقية. رسائل طلباتك تصلك كما هي.',
      undo: 'تراجع',
      back: 'عاد اشتراكك.'
    },
    en: {
      title: 'Newsletter',
      brand: 'Nakhla',
      from: 'Nakhla store',
      initial: 'N',
      address: 'hello@nakhla.example',
      subject: 'New this season: ideas for your home this winter',
      pre: 'Winter picks, a story on setting up your majlis, and 20% off until the weekend.',
      time: '8:05 AM',
      heroAlt: 'A warm winter majlis in soft light',
      kicker: 'Season letter',
      heading: 'Winter warmth starts at home',
      body: 'Simple ideas for a warmer majlis, and new picks that arrived this week.',
      cta: 'See the picks',
      opening: 'The picks open in the browser.',
      storyTitle: 'How to set up your majlis for winter',
      storyBody: 'Five steps: warm light, heavy fabrics, a place for coffee, a reading corner and scents.',
      storyCta: 'Read the story',
      storyOpening: 'The story opens in the browser.',
      picksTitle: 'Just arrived',
      picks: [
        ['Wool blanket', 189, 'A sand-colored wool blanket', 'blanket'],
        ['Copper dallah', 245, 'A copper coffee dallah', 'dallah']
      ],
      add: 'Add to cart',
      inCart: 'In your cart',
      added: 'Added to your cart: {name}',
      offerTitle: '20% off until the weekend',
      offerBody: 'On fabrics and lighting, with the code WINTER20.',
      unsubbed: 'You are unsubscribed from marketing emails. Emails about your orders still come.',
      undo: 'Undo',
      back: 'You are subscribed again.'
    }
  };

  function start() {
    return { em: H.emailKit ? H.emailKit.start() : null, cart: {}, unsub: false, toast: null };
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var em = ctx.email;
    var cart = S.cart || {};

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    function toast(text, undo) {
      var at = Date.now();
      ctx.set({ toast: { text: text, at: at, undo: !!undo } });
      ctx.later(undo ? 6000 : 3200, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }

    // One pick of «Just arrived»: the picture, the name, the price, and a small key that adds it to the cart.
    function pick(it, i) {
      var box = el('div', 'nl-pick');
      box.appendChild(em.picture({ art: it[3], alt: it[2] }));
      box.appendChild(el('p', 'em-p nl-pick-name', em.digits(it[0])));
      var price = el('p', 'em-p nl-pick-price');
      price.appendChild(em.money(it[1]));
      box.appendChild(price);
      var b = el('button', 'nl-add' + (cart[i] ? ' nl-add--in' : ''));
      b.type = 'button';
      b.setAttribute('data-k', 'add-' + (i + 1));
      if (cart[i]) b.appendChild(em.glyph('check'));
      b.appendChild(el('span', null, cart[i] ? T.inCart : T.add));
      b.addEventListener('click', function () {
        ctx.set(function (st) {
          var next = {};
          Object.keys(st.cart || {}).forEach(function (x) {
            next[x] = st.cart[x];
          });
          next[i] = true;
          st.cart = next;
        });
        toast(T.added.replace('{name}', em.digits(it[0])));
      });
      box.appendChild(b);
      return box;
    }

    var kicker = em.p(T.kicker, { small: true });
    kicker.classList.add('nl-kicker');

    var letter = em.letter({
      brand: T.brand,
      label: T.subject,
      blocks: [
        em.picture({ art: 'majlis', alt: T.heroAlt, ratio: '552 / 300' }),
        em.gap('lg'),
        kicker,
        em.gap('xs'),
        em.h1(T.heading),
        em.gap('sm'),
        em.p(T.body),
        em.gap('lg'),
        em.cta(T.cta, {
          k: 'picks',
          onClick: function () {
            toast(T.opening);
          }
        }),
        em.gap('xl'),
        em.box([
          em.h2(T.storyTitle),
          em.gap('xs'),
          em.p(T.storyBody),
          em.gap('sm'),
          em.link(T.storyCta, {
            k: 'story',
            onClick: function () {
              toast(T.storyOpening);
            }
          })
        ]),
        em.gap('xl'),
        em.h2(T.picksTitle),
        em.gap('sm'),
        em.cols(T.picks.map(pick)),
        em.gap('xl'),
        em.offer({ title: T.offerTitle, body: T.offerBody })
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
        var undo = el('button', 'nl-undo', T.undo);
        undo.type = 'button';
        undo.setAttribute('data-k', 'undo');
        undo.addEventListener('click', function () {
          ctx.set({ unsub: false, toast: null });
          toast(T.back);
        });
        overlay.appendChild(undo);
      }
    }

    return em.app({
      title: T.title,
      file: 'email-newsletter.html',
      mail: { from: T.from, initial: T.initial, address: T.address, subject: T.subject, pre: T.pre, time: T.time },
      letter: letter,
      overlay: overlay
    });
  }

  var CSS = [
    '.nl-kicker { font-weight: 700; color: var(--color-primary); }',
    '.nl-pick { display: grid; align-content: start; min-inline-size: 0; }',
    '.nl-pick-name { padding-block-start: 12px; font-weight: 700; }',
    '.nl-pick-price { font-family: var(--font-numerals); }',
    '.em-scene .nl-add { display: inline-flex; align-items: center; justify-content: center; gap: 6px; justify-self: start; min-block-size: 36px; margin-block-start: 8px; padding-inline: 12px; border: 1px solid var(--color-primary); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-primary); font-size: 13px; font-weight: 700; }',
    '.em-scene .nl-add--in { border-color: var(--color-border); color: var(--color-on-surface); }',
    '.nl-add .em-glyph { inline-size: 16px; block-size: 16px; color: var(--color-success); }',
    '.nl-undo { min-block-size: 32px; padding-inline: 10px; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-background) 16%, transparent); color: inherit; font-weight: 700; text-decoration: underline; }'
  ].join('\n');

  H.scenes['email-newsletter'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'mail' // drawn again when the window's height changes (the phone's scale)
  };
})(typeof self !== 'undefined' ? self : this);
