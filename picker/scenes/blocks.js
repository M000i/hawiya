/*
 * The website kit, part B (add-ons batch 5, «المواقع وصفحات الهبوط»): the first screen and the ready sections the
 * website and landing examples build with. Browser: window.Hawiya.web (it adds to scenes/web.js, loaded first). Not an
 * example: preview.js gives every scene these as ctx.hero, ctx.section, ctx.sectionNav and ctx.exitOffer, and puts
 * their CSS (H.web.css, after part A's) in every scene. The panels draw their samples with the same functions.
 *
 * What the identity says comes in ctx.site (preview.js, siteOf):
 *   hero      { layout: split | centered | overlay | product | form | type | video, align: start | center,
 *               media: shot | shapes | none, cta: one | two, trust: none | logos | rating }
 *   sections  { features: grid | list | alternating, testimonials: cards | quote | video, faq: accordion | two-column,
 *               pricing: cards | table | toggle, stats: counters | inline, logos: strip | marquee, cta: band | card,
 *               team: grid | list, gallery: grid | masonry, contact: form | split, compare: table | before-after,
 *               guarantee: badge | banner, reveal: none | fade | rise, exitOffer: none | once }
 *
 * The functions (ctx is a scene's ctx; a panel passes a small one: ctx.live false, no layer, and c.parts / c.variant
 * to draw a given look):
 *   hero(ctx, c)      <section class="hw-hero" data-layout data-align data-media data-cta data-trust>. c: { kicker
 *                     (text or node), title, lead, points: [text], actions: [node] (the first is the main key; with
 *                     cta one only it is drawn), media (the page's own picture: shot), trust: { logos: [name], logosTitle,
 *                     rating: { value, count, text (the page's own words for it) } }, form: { label, placeholder, button, note, onSubmit(value) } or a node
 *                     (the form layout; the kit draws a checked email field when none is given), video: { label,
 *                     onPlay(ev) } (the video layout: a poster frame with a play key; there is no video file, so with
 *                     no onPlay the key says so), extra: [node] (the page's own: a countdown, a price), id, cls }.
 *                     The overlay layout puts the picture behind the text under a veil in the primary color whose
 *                     strength is checked against the identity's colors (ctx.colors), so the text keeps its contrast
 *                     (data-contrast holds the lowest ratio); its keys take the band's colors.
 *   section(ctx, kind, c)  <section class="hw-sec hw-sec--<kind>" data-block data-variant data-section>, one of the
 *                     twelve blocks in the identity's variant. Every block takes id (data-section, default the kind),
 *                     cls (the page's own class), kicker, title, lead, head (a node in place of the kit's heading) and
 *                     k (the prefix of its keys' data-k, default the kind). Each block's content:
 *                     features { items: [{ title, text, icon (a meaning), media (node) }] }
 *                     testimonials { items: [{ quote, name, role, initial, extra (node: a rating) }], at, onMove(i),
 *                       onPlay(i) }
 *                     faq { items: [[question, answer]], open: [bool], onToggle(i) }
 *                     pricing { plans: [{ name, text, monthly, yearly (a month's price when paid yearly), features:
 *                       [text], featured, action (node), billed (the plan's own line: text or a node) }], periods, save, popular, unit, billed: [monthly, yearly],
 *                       yearly, onPeriod(i), periodKey (the switch keys' data-k: <periodKey>-0 / -1, default period) }
 *                     stats { items: [{ value, show(v) (the text of a value), label }] } (counters count up the first
 *                       time they come into view; at once under reduced motion and on the review page)
 *                     logos { items: [name] } (the marquee moves its text only, pauses with a key, on hover and focus,
 *                       and stands still under reduced motion)
 *                     cta { actions: [node], body: [node] } (the band takes the primary color; its keys its colors)
 *                     team { items: [{ name, role, initial }] }
 *                     gallery { items: [{ title, tag, art (node) }] }
 *                     contact { form (node; the kit draws a checked form when none is given), details: { phone,
 *                       email, address, hours } (nodes or text) } (split: the details, a map placeholder and the hours
 *                       beside the form)
 *                     compare { columns: [a, b], rows: [[label, a, b]] (true / false or text), before: { label, art },
 *                       after: { label, art } } (before-after: a slider the keyboard moves)
 *                     guarantee { days, title, text }
 *                     With reveal fade or rise (and motion allowed, on a live page), a section comes into view softly
 *                     once (--motion-*); a page drawn again shows the ones already seen at once.
 *   sectionNav(ctx, items, o)  a sticky in-page nav under the header: items [{ id, label }] scroll the window to
 *                     [data-section=id] (ctx.reveal) and the one being read carries aria-current="true". o.label
 *   exitOffer(ctx, o)  with exitOffer once: a dialog shown once when the pointer leaves the example through its top
 *                     edge (the visitor about to leave). o: { title, text, code, accept, dismiss, onAccept(ev),
 *                     into (a panel's box: drawn open, still) }. null otherwise
 *
 * Sample words of the page in both preview languages (TEXT), not the tool's interface text (picker/i18n); TEXT.*.sample
 * is the content the panels draw. Text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var W0 = (H.web = H.web || {});

  var TEXT = {
    ar: {
      play: 'تشغيل الفيديو',
      videoNote: 'هذه صورة من الفيديو: تشغّله الصفحة الحقيقية هنا.',
      shapes: 'أشكال زخرفية',
      logosTitle: 'يثق بنا',
      rating: '{value} من ٥ في {count} تقييم',
      stars: 'التقييم {value} من ٥',
      form: {
        label: 'بريدك الإلكتروني',
        placeholder: 'name@example.com',
        button: 'ابدأ الآن',
        error: 'اكتب بريدًا صحيحًا.',
        done: 'تم، أرسلنا لك رابط البدء.',
        note: 'بلا بطاقة دفع، وتلغي متى شئت.'
      },
      quote: ['الرأي السابق', 'الرأي التالي', 'الرأي {n} من {total}'],
      watch: 'شاهد رأي {name}',
      pricing: {
        periods: ['شهري', 'سنوي'],
        save: 'وفّر ٢٠٪',
        popular: 'الأكثر طلبًا',
        unit: '/ شهريًا',
        yearlyNote: 'أو {price} شهريًا عند الدفع سنويًا',
        billedMonthly: 'يُدفع كل شهر',
        billedYearly: 'يُدفع مرة في السنة',
        feature: 'الميزة',
        price: 'السعر',
        yes: 'متاح',
        no: 'غير متاح'
      },
      logos: ['إيقاف الشريط', 'تشغيل الشريط'],
      contact: {
        name: 'الاسم',
        email: 'البريد الإلكتروني',
        message: 'رسالتك',
        send: 'أرسل',
        error: 'اكتب اسمك وبريدًا صحيحًا ورسالتك.',
        done: 'وصلت رسالتك، نرد خلال يوم عمل.',
        map: 'خريطة الموقع (رسم توضيحي)',
        details: 'بيانات التواصل',
        hours: 'ساعات العمل'
      },
      compare: { before: 'قبل', after: 'بعد', slider: 'قارن بين قبل وبعد', yes: 'نعم', no: 'لا' },
      guarantee: { days: 'يومًا', seal: 'ضمان' },
      nav: 'أقسام الصفحة',
      exit: {
        title: 'قبل أن تغادر',
        text: 'خذ خصم ١٠٪ على أول طلب، صالح ٤٨ ساعة.',
        codeLabel: 'رمز الخصم',
        code: 'WELCOME10',
        accept: 'استخدم الخصم',
        dismiss: 'لا شكرًا',
        close: 'إغلاق العرض'
      },
      sample: {
        hero: {
          kicker: 'جديد: التقارير الأسبوعية',
          title: 'أدِر عملك من مكان واحد',
          lead: 'خطط، وتابع، وشارك النتائج مع فريقك في دقائق.',
          primary: 'ابدأ مجانًا',
          secondary: 'شاهد كيف يعمل',
          points: ['جاهز في دقيقة', 'بلا بطاقة دفع'],
          logos: ['نخلة', 'مدار', 'سحاب', 'رواق'],
          rating: [4.9, 2000]
        },
        title: {
          features: 'كل ما تحتاجه',
          testimonials: 'ماذا يقول عملاؤنا',
          faq: 'أسئلة شائعة',
          pricing: 'باقات واضحة',
          stats: 'أرقامنا',
          logos: 'يثق بنا',
          cta: 'جاهز تبدأ؟',
          team: 'فريقنا',
          gallery: 'من أعمالنا',
          contact: 'تواصل معنا',
          compare: 'الفرق واضح',
          guarantee: 'ضمان استرداد المبلغ'
        },
        features: [
          ['تخطيط واضح', 'قسّم العمل إلى مهام صغيرة.'],
          ['تقارير فورية', 'أرقام تتحدث مع كل تغيير.'],
          ['تعاون سهل', 'الملفات والتعليقات في مكانها.']
        ],
        testimonials: [
          ['وفّر علينا ساعات كل أسبوع.', 'سارة', 'مديرة مشاريع'],
          ['أخيرًا أداة تفهم العربية.', 'خالد', 'مؤسس شركة'],
          ['فريقي تعلّمه في يوم واحد.', 'نورة', 'قائدة فريق']
        ],
        faq: [
          ['هل توجد فترة تجربة؟', 'نعم، أربعة عشر يومًا مجانًا.'],
          ['هل أستطيع الإلغاء؟', 'في أي وقت، بلا رسوم.'],
          ['هل يدعم العربية؟', 'بالكامل، ومن اليمين لليسار.']
        ],
        plans: [
          ['الأساسية', 'للأفراد', 0, 0, ['مشروع واحد', 'دعم بالبريد']],
          ['الاحترافية', 'للفرق الصغيرة', 49, 39, ['مشاريع بلا حد', 'تقارير', 'دعم سريع']],
          ['المؤسسات', 'للشركات', 149, 119, ['مشاريع بلا حد', 'تقارير', 'دعم سريع', 'مدير حساب']]
        ],
        planKey: 'اختر الباقة',
        stats: [
          [98, 'رضا العملاء ٪'],
          [2000, 'فريق نشط'],
          [12, 'دولة']
        ],
        logos: ['نخلة', 'مدار', 'سحاب', 'رواق', 'أفق'],
        cta: ['ابدأ تجربتك المجانية اليوم.', 'ابدأ الآن'],
        team: [
          ['سارة الأحمد', 'المديرة التنفيذية'],
          ['خالد العتيبي', 'رئيس التقنية'],
          ['نورة الشهري', 'مديرة التصميم']
        ],
        gallery: ['مقر شركة', 'فيلا سكنية', 'مكتبة عامة', 'مقهى', 'معرض', 'مدرسة'],
        galleryTag: 'مشروع',
        contact: { address: 'الرياض، حي العليا', hours: 'الأحد إلى الخميس، ٩ ص – ٥ م' },
        compare: [
          ['البطارية', '٦ ساعات', '١٢ ساعة'],
          ['إلغاء الضوضاء', false, true],
          ['الشحن اللاسلكي', false, true]
        ],
        compareColumns: ['الجيل الأول', 'الجيل الجديد'],
        guarantee: [30, 'ضمان ٣٠ يومًا', 'إن لم يعجبك نعيد لك المبلغ كاملًا، بلا أسئلة.']
      }
    },
    en: {
      play: 'Play the video',
      videoNote: 'This is a frame of the video: the real page plays it here.',
      shapes: 'Decorative shapes',
      logosTitle: 'Trusted by',
      rating: '{value} out of 5 from {count} reviews',
      stars: 'Rated {value} out of 5',
      form: {
        label: 'Your email',
        placeholder: 'name@example.com',
        button: 'Get started',
        error: 'Write a valid email.',
        done: 'Done, we sent you the link to start.',
        note: 'No card needed, cancel any time.'
      },
      quote: ['Previous review', 'Next review', 'Review {n} of {total}'],
      watch: "Watch {name}'s review",
      pricing: {
        periods: ['Monthly', 'Yearly'],
        save: 'Save 20%',
        popular: 'Most popular',
        unit: '/ month',
        yearlyNote: 'or {price} a month, paid yearly',
        billedMonthly: 'Billed every month',
        billedYearly: 'Billed once a year',
        feature: 'Feature',
        price: 'Price',
        yes: 'Included',
        no: 'Not included'
      },
      logos: ['Pause the strip', 'Play the strip'],
      contact: {
        name: 'Name',
        email: 'Email',
        message: 'Your message',
        send: 'Send',
        error: 'Write your name, a valid email and your message.',
        done: 'Your message is in; we reply within a working day.',
        map: 'Map of the place (a drawing)',
        details: 'Contact details',
        hours: 'Opening hours'
      },
      compare: { before: 'Before', after: 'After', slider: 'Compare before and after', yes: 'Yes', no: 'No' },
      guarantee: { days: 'days', seal: 'Guarantee' },
      nav: 'Page sections',
      exit: {
        title: 'Before you go',
        text: 'Take 10% off your first order, valid for 48 hours.',
        codeLabel: 'Discount code',
        code: 'WELCOME10',
        accept: 'Use the discount',
        dismiss: 'No, thanks',
        close: 'Close the offer'
      },
      sample: {
        hero: {
          kicker: 'New: weekly reports',
          title: 'Run your work from one place',
          lead: 'Plan, follow and share results with your team in minutes.',
          primary: 'Start free',
          secondary: 'See how it works',
          points: ['Ready in a minute', 'No card needed'],
          logos: ['Nakhla', 'Madar', 'Sahab', 'Riwaq'],
          rating: [4.9, 2000]
        },
        title: {
          features: 'All you need',
          testimonials: 'What our customers say',
          faq: 'Common questions',
          pricing: 'Clear plans',
          stats: 'Our numbers',
          logos: 'Trusted by',
          cta: 'Ready to start?',
          team: 'Our team',
          gallery: 'Our work',
          contact: 'Contact us',
          compare: 'The difference is clear',
          guarantee: 'Money-back guarantee'
        },
        features: [
          ['Clear planning', 'Split the work into small tasks.'],
          ['Instant reports', 'Numbers that update with every change.'],
          ['Easy teamwork', 'Files and comments where they belong.']
        ],
        testimonials: [
          ['It saves us hours every week.', 'Sara', 'Project manager'],
          ['Finally a tool that speaks Arabic.', 'Khalid', 'Founder'],
          ['My team learned it in a day.', 'Noura', 'Team lead']
        ],
        faq: [
          ['Is there a trial?', 'Yes, fourteen days for free.'],
          ['Can I cancel?', 'Any time, with no fee.'],
          ['Does it support Arabic?', 'Fully, right to left.']
        ],
        plans: [
          ['Basic', 'For one person', 0, 0, ['One project', 'Email support']],
          ['Pro', 'For small teams', 49, 39, ['Unlimited projects', 'Reports', 'Fast support']],
          ['Business', 'For companies', 149, 119, ['Unlimited projects', 'Reports', 'Fast support', 'Account manager']]
        ],
        planKey: 'Choose the plan',
        stats: [
          [98, 'Happy customers %'],
          [2000, 'Active teams'],
          [12, 'Countries']
        ],
        logos: ['Nakhla', 'Madar', 'Sahab', 'Riwaq', 'Ufuq'],
        cta: ['Start your free trial today.', 'Start now'],
        team: [
          ['Sara Alahmad', 'Chief executive'],
          ['Khalid Alotaibi', 'Head of technology'],
          ['Noura Alshehri', 'Head of design']
        ],
        gallery: ['Company office', 'Family villa', 'Public library', 'Café', 'Gallery', 'School'],
        galleryTag: 'Project',
        contact: { address: 'Riyadh, Al Olaya', hours: 'Sunday to Thursday, 9 am – 5 pm' },
        compare: [
          ['Battery', '6 hours', '12 hours'],
          ['Noise cancelling', false, true],
          ['Wireless charging', false, true]
        ],
        compareColumns: ['First generation', 'New generation'],
        guarantee: [30, '30-day guarantee', 'If you do not like it, we refund it all, no questions asked.']
      }
    }
  };

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // The defaults when the identity says nothing (the part B defaults: hero-split, sections-simple).
  var HERO_DEFAULT = { layout: 'split', align: 'start', media: 'shot', cta: 'two', trust: 'rating' };
  var SECTIONS_DEFAULT = {
    features: 'grid',
    testimonials: 'quote',
    faq: 'accordion',
    pricing: 'toggle',
    stats: 'counters',
    logos: 'strip',
    cta: 'card',
    team: 'grid',
    gallery: 'grid',
    contact: 'form',
    compare: 'table',
    guarantee: 'badge',
    reveal: 'fade',
    exitOffer: 'none'
  };
  var KINDS = [
    'features',
    'testimonials',
    'faq',
    'pricing',
    'stats',
    'logos',
    'cta',
    'team',
    'gallery',
    'contact',
    'compare',
    'guarantee'
  ];

  var CSS = [
    // Keys the kit builds itself.
    ':where(.hw-hero-play, .hw-sec button:not(.hw-btn), .hw-secnav button, .hw-exit-x) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    '.hw-hero, .hw-sec { position: relative; min-inline-size: 0; }',
    '.hw-hero :where(h1, h2, h3, p, ul, ol, figure, blockquote, dl, dd), .hw-sec :where(h2, h3, p, ul, ol, figure, blockquote, dl, dd) { margin: 0; }',
    '.hw-hero :where(ul, ol), .hw-sec :where(ul, ol) { padding: 0; list-style: none; }',
    /* ---------- the first screen ---------- */
    '.hw-hero { container: hw-hero / inline-size; isolation: isolate; }',
    '.hw-hero-in { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: var(--space-6); padding-block: var(--space-7); }',
    '.hw-hero-text { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; justify-items: start; gap: var(--space-4); min-inline-size: 0; }',
    '.hw-hero[data-align="center"] .hw-hero-text { justify-items: center; text-align: center; }',
    '.hw-hero-kicker { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-background)); border-radius: var(--radius-full); font-size: var(--sc-small, 0.875rem); font-weight: 700; }',
    '.hw-hero-title { font-family: var(--font-heading); font-size: var(--sc-h1, 2.4rem); line-height: 1.2; overflow-wrap: anywhere; }',
    '.hw-hero-lead { max-inline-size: 38rem; color: var(--color-muted-text); }',
    '.hw-hero-points { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.hw-hero[data-align="center"] .hw-hero-points, .hw-hero[data-align="center"] .hw-hero-actions, .hw-hero[data-align="center"] .hw-hero-logos { justify-content: center; }',
    '.hw-hero-points li { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.hw-hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); max-inline-size: 100%; }',
    '.hw-hero-actions > * { max-inline-size: 100%; }',
    '.hw-hero-trust { display: grid; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.hw-hero-logos { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-5); color: var(--color-on-surface); font-family: var(--font-heading); font-weight: 800; font-size: 1.05em; opacity: 0.75; }',
    '.hw-hero-rating { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.hw-stars { color: var(--color-warning); white-space: nowrap; }',
    '.hw-hero-media { position: relative; display: grid; min-inline-size: 0; }',
    '.hw-hero-media > * { min-inline-size: 0; max-inline-size: 100%; }',
    '@container hw-hero (min-width: 44rem) {',
    '  .hw-hero[data-layout="split"] .hw-hero-in, .hw-hero[data-layout="form"] .hw-hero-in { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }',
    '  .hw-hero[data-layout="product"] .hw-hero-in { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); }',
    '  .hw-hero[data-layout="overlay"] .hw-hero-text { max-inline-size: 70%; }',
    '  .hw-hero[data-layout="overlay"][data-align="center"] .hw-hero-text { margin-inline: auto; }',
    '}',
    '.hw-hero[data-layout="centered"] .hw-hero-text, .hw-hero[data-layout="video"] .hw-hero-text, .hw-hero[data-layout="type"] .hw-hero-text { max-inline-size: 46rem; }',
    '.hw-hero[data-layout="centered"][data-align="center"] .hw-hero-text, .hw-hero[data-layout="video"][data-align="center"] .hw-hero-text, .hw-hero[data-layout="type"][data-align="center"] .hw-hero-text { margin-inline: auto; }',
    // A big product shot on a soft stage, with a floor shadow.
    '.hw-hero[data-layout="product"] .hw-hero-media { padding: var(--space-5); background: radial-gradient(closest-side, color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)), var(--color-surface)); border-radius: var(--radius-lg); }',
    '.hw-hero[data-layout="product"] .hw-hero-media::after { content: ""; justify-self: center; inline-size: 60%; block-size: 14px; margin-block-start: var(--space-3); border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-on-surface) 22%, transparent), transparent); }',
    // Big type only.
    '.hw-hero[data-layout="type"] .hw-hero-title { font-size: calc(var(--sc-h1, 2.4rem) * 1.6); line-height: 1.1; }',
    '.hw-hero[data-layout="type"] .hw-hero-in { padding-block: var(--space-8); border-block-end: 1px solid var(--color-border); }',
    // The picture behind the text, under a veil in the primary color (its strength set from the contrast check).
    '.hw-hero[data-layout="overlay"] { overflow: hidden; color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-lg); }',
    '.hw-hero[data-layout="overlay"] .hw-hero-in { padding-inline: var(--space-6); }',
    '.hw-hero-back { position: absolute; inset: 0; z-index: -1; display: grid; place-items: center; overflow: hidden; opacity: var(--hw-veil, 0.12); pointer-events: none; }',
    '.hw-hero-back > * { inline-size: 100%; block-size: 100%; max-inline-size: none; }',
    '.hw-hero[data-layout="overlay"] :where(.hw-hero-lead, .hw-hero-points, .hw-hero-trust, .hw-hero-logos) { color: inherit; opacity: 1; }',
    '.hw-hero[data-layout="overlay"] .hw-hero-kicker { color: inherit; background: transparent; border-color: currentColor; }',
    '.hw-hero[data-layout="overlay"] .hw-stars { color: inherit; }',
    // The form beside the text.
    '.hw-hero-form { display: grid; gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); min-inline-size: 0; }',
    '.hw-hero-form form { display: grid; gap: var(--space-3); }',
    '.hw-hero-form .hw-input { inline-size: 100%; min-inline-size: 0; }',
    '.hw-hero-form .hw-btn { inline-size: 100%; justify-content: center; white-space: normal; }',
    '.hw-hero-form-note { color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.hw-form-msg { font-weight: 700; font-size: var(--sc-small, 0.875rem); }',
    '.hw-form-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.hw-form-msg[data-tone="success"] { color: var(--color-success); }',
    // A video's poster frame: the picture, a veil, and the play key in the middle.
    '.hw-poster { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }',
    '.hw-poster > :not(.hw-hero-play):not(.hw-poster-cap):not(.hw-poster-note) { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }',
    '.hw-poster::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / 0.45), transparent 60%); pointer-events: none; }',
    '.hw-hero-play { position: relative; z-index: 2; display: inline-grid; place-items: center; inline-size: 4rem; block-size: 4rem; color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); box-shadow: var(--shadow-lg); transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.hw-hero-play:hover { transform: scale(1.06); }',
    '.hw-hero-play .hw-icon { inline-size: 1.6em; block-size: 1.6em; }',
    '.hw-poster-cap { position: absolute; z-index: 2; inset-block-end: var(--space-3); inset-inline-start: var(--space-3); padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border-radius: var(--radius-sm); font-size: var(--sc-small, 0.875rem); font-variant-numeric: tabular-nums; }',
    '.hw-poster-note { position: absolute; z-index: 3; inset-block-start: var(--space-3); inset-inline: var(--space-3); padding: var(--space-2) var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small, 0.875rem); }',
    '.hw-hero[data-layout="video"] .hw-hero-media { inline-size: min(100%, 52rem); justify-self: center; }',
    // Decorative shapes in the identity's colors (the media part "shapes", and a poster with no picture).
    '.hw-shapes { position: relative; display: block; inline-size: 100%; aspect-ratio: 4 / 3; overflow: hidden; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); border-radius: var(--radius-lg); }',
    '.hw-shapes > span { position: absolute; display: block; }',
    '.hw-shapes > span:nth-child(1) { inset-block-start: 12%; inset-inline-start: 10%; inline-size: 42%; aspect-ratio: 1; border-radius: 50%; background: var(--color-primary); }',
    '.hw-shapes > span:nth-child(2) { inset-block-end: 10%; inset-inline-end: 8%; inline-size: 38%; aspect-ratio: 1; border-radius: var(--radius-lg); background: var(--color-secondary); transform: rotate(12deg); }',
    '.hw-shapes > span:nth-child(3) { inset-block-start: 50%; inset-inline-start: 40%; inline-size: 26%; aspect-ratio: 1; border-radius: 50%; border: 10px solid var(--color-background); }',
    '.hw-shapes > span:nth-child(4) { inset-block-end: 14%; inset-inline-start: 12%; inline-size: 34%; block-size: 8%; border-radius: var(--radius-full); background: var(--color-on-surface); opacity: 0.18; }',
    '.hw-shapes[data-tone="muted"] { background: var(--color-surface); filter: grayscale(1); }',
    /* ---------- the ready sections ---------- */
    '.hw-sec { container: hw-sec / inline-size; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); padding-block: var(--space-7); }',
    '.hw-sec-head { display: grid; gap: var(--space-2); justify-items: center; text-align: center; max-inline-size: 44rem; margin-inline: auto; }',
    '.hw-sec-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small, 0.875rem); }',
    '.hw-sec-title { font-family: var(--font-heading); font-size: var(--sc-h2, 1.8rem); line-height: 1.25; overflow-wrap: anywhere; }',
    '.hw-sec-lead { color: var(--color-muted-text); }',
    '.hw-sec > * { min-inline-size: 0; }',
    '.hw-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '@container hw-sec (min-width: 40rem) { .hw-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); } }',
    '.hw-tile { display: grid; align-content: start; gap: var(--space-2); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); min-inline-size: 0; }',
    '.hw-tile h3 { font-family: var(--font-heading); font-size: var(--sc-h3, 1.15rem); }',
    '.hw-tile p { color: var(--color-muted-text); }',
    '.hw-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.75rem; block-size: 2.75rem; color: var(--color-on-primary); background: var(--color-primary); border-radius: 50%; font-weight: 700; }',
    // Reveal on scroll (only with motion allowed; the page marks a section data-in once it is seen).
    '@media (prefers-reduced-motion: no-preference) {',
    '  .hw-sec[data-reveal] { transition: opacity var(--motion-section-duration, 0.4s) var(--motion-ease-enter, ease-out), transform var(--motion-section-duration, 0.4s) var(--motion-ease-enter, ease-out); }',
    '  .hw-sec[data-reveal]:not([data-in]) { opacity: 0; }',
    '  .hw-sec[data-reveal="rise"]:not([data-in]) { transform: translateY(var(--motion-section-distance, 32px)); }',
    '}',
    // Features.
    '.hw-feature-icon { display: inline-grid; place-items: center; inline-size: 2.75rem; block-size: 2.75rem; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); border-radius: var(--radius-md); }',
    '.hw-sec--features .hw-cards > * { min-inline-size: 0; }',
    '.hw-features-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4) var(--space-6); }',
    '@container hw-sec (min-width: 40rem) { .hw-features-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    '.hw-features-list > li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-1) var(--space-3); align-items: start; padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.hw-features-list .hw-feature-icon { grid-row: span 2; }',
    '.hw-features-list p { color: var(--color-muted-text); }',
    '.hw-features-alt { display: grid; gap: var(--space-6); }',
    '.hw-features-alt > li { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: var(--space-4); }',
    '@container hw-sec (min-width: 40rem) { .hw-features-alt > li { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .hw-features-alt > li:nth-child(even) > .hw-features-art { order: -1; } }',
    '.hw-features-alt h3 { font-family: var(--font-heading); font-size: var(--sc-h3, 1.15rem); }',
    '.hw-features-alt p { color: var(--color-muted-text); }',
    '.hw-features-art { display: grid; min-inline-size: 0; }',
    '.hw-features-art .hw-shapes { aspect-ratio: 16 / 9; }',
    // Testimonials.
    '.hw-say { display: grid; align-content: space-between; gap: var(--space-4); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.hw-say blockquote { font-size: 1.05em; }',
    '.hw-who { display: flex; align-items: center; gap: var(--space-3); }',
    '.hw-who > span:last-child { display: grid; min-inline-size: 0; }',
    '.hw-who small { color: var(--color-muted-text); }',
    '.hw-quote { display: grid; justify-items: center; gap: var(--space-4); max-inline-size: 40rem; margin-inline: auto; text-align: center; }',
    '.hw-quote blockquote { font-family: var(--font-heading); font-size: var(--sc-h3, 1.25rem); line-height: 1.5; }',
    '.hw-quote blockquote::before { content: "”"; display: block; color: var(--color-accent-text); font-size: 2.6em; line-height: 0.8; }',
    '.hw-slider { display: flex; align-items: center; justify-content: center; gap: var(--space-3); }',
    '.hw-round { display: inline-grid; place-items: center; inline-size: 2.5rem; block-size: 2.5rem; border: 1px solid var(--color-control-border); border-radius: 50%; }',
    '.hw-round:hover { background: var(--color-surface); }',
    '.hw-back .hw-icon { transform: scaleX(-1); }',
    '.hw-dots { display: flex; gap: var(--space-2); }',
    '.hw-dot { inline-size: 0.7rem; block-size: 0.7rem; border-radius: 50%; background: var(--color-border); }',
    '.hw-dot[aria-current="true"] { background: var(--color-primary); }',
    '.hw-say-video { display: grid; gap: var(--space-3); }',
    '.hw-say-video .hw-poster { aspect-ratio: 4 / 5; }',
    '.hw-say-video .hw-hero-play { inline-size: 3.25rem; block-size: 3.25rem; }',
    '.hw-poster-initial { display: grid !important; place-items: start; padding: var(--space-4); color: var(--color-on-primary); background: linear-gradient(160deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, var(--color-on-surface))); font-family: var(--font-heading); font-size: 4rem; font-weight: 800; }',
    // Questions.
    '.hw-faq { display: grid; max-inline-size: 46rem; inline-size: 100%; margin-inline: auto; }',
    '.hw-q { border-block-end: 1px solid var(--color-border); }',
    '.hw-q h3 { font-size: 1em; }',
    '.hw-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-4); font-weight: 700; text-align: start; }',
    '.hw-q-head > span { min-inline-size: 0; }',
    '.hw-q p { padding-block-end: var(--space-4); color: var(--color-muted-text); }',
    '.hw-faq-cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5) var(--space-7); }',
    '@container hw-sec (min-width: 40rem) { .hw-faq-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    '.hw-faq-cols > div { display: grid; align-content: start; gap: var(--space-2); }',
    '.hw-faq-cols dt { font-weight: 700; }',
    '.hw-faq-cols dd { color: var(--color-muted-text); }',
    // Prices.
    '.hw-period { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-3); }',
    '.hw-seg { display: inline-flex; padding: 4px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-full); }',
    '.hw-seg button { padding-block: var(--space-2); padding-inline: var(--space-4); border-radius: var(--radius-full); font-weight: 700; }',
    '.hw-seg button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.hw-tag { display: inline-flex; align-items: center; padding-inline: var(--space-2); border: 1px solid currentColor; border-radius: var(--radius-full); font-size: var(--sc-small, 0.875rem); font-weight: 700; color: var(--color-success); }',
    '.hw-tag[data-tone="accent"] { color: var(--color-accent-text); }',
    '.hw-plans { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); align-items: stretch; }',
    '@container hw-sec (min-width: 44rem) { .hw-plans { grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); } }',
    '.hw-plan { display: grid; align-content: start; gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); min-inline-size: 0; }',
    '.hw-plan[data-featured] { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); }',
    '.hw-plan > .hw-tag { justify-self: start; }',
    '.hw-plan h3 { font-family: var(--font-heading); font-size: var(--sc-h3, 1.15rem); }',
    '.hw-plan > p { color: var(--color-muted-text); }',
    '.hw-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); }',
    '.hw-price strong { font-size: var(--sc-h2, 1.8rem); font-variant-numeric: tabular-nums; }',
    '.hw-price-old { color: var(--color-muted-text); text-decoration: line-through; }',
    '.hw-price-note, .hw-billed { color: var(--color-muted-text); font-size: var(--sc-small, 0.875rem); }',
    '.hw-plan ul { display: grid; gap: var(--space-2); }',
    '.hw-plan li { display: flex; align-items: center; gap: var(--space-2); }',
    '.hw-plan li .hw-icon { color: var(--color-success); }',
    '.hw-plan > .hw-btn, .hw-plan > button { justify-self: stretch; justify-content: center; white-space: normal; }',
    '.hw-block-table { inline-size: 100%; border-collapse: collapse; table-layout: fixed; font-size: var(--sc-small, 0.875rem); }',
    '.hw-block-table :where(th, td) { padding: var(--space-2); text-align: center; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; vertical-align: middle; }',
    '.hw-block-table :where(th:first-child, td:first-child) { text-align: start; }',
    '.hw-block-table thead th { font-family: var(--font-heading); font-size: 1.05em; }',
    '.hw-block-table th[data-featured] { color: var(--color-accent-text); }',
    '.hw-block-table .hw-btn, .hw-block-table button { max-inline-size: 100%; white-space: normal; font-size: 0.9em; }',
    '.hw-mark-yes { color: var(--color-success); font-weight: 700; }',
    '.hw-mark-no { color: var(--color-muted-text); }',
    // Numbers.
    '.hw-stats { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); text-align: center; }',
    '@container hw-sec (min-width: 32rem) { .hw-stats { grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); } }',
    '.hw-stat { display: grid; gap: var(--space-1); padding: var(--space-4); background: var(--color-surface); border-radius: var(--radius-lg); }',
    '.hw-stat strong { color: var(--color-accent-text); font-family: var(--font-numerals); font-size: var(--sc-h1, 2.2rem); font-variant-numeric: tabular-nums; line-height: 1.2; }',
    '.hw-stat > span:last-child { color: var(--color-muted-text); }',
    '.hw-stats-inline { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-3) var(--space-6); padding-block: var(--space-3); border-block: 1px solid var(--color-border); }',
    '.hw-stats-inline > li { display: inline-flex; align-items: baseline; gap: var(--space-2); }',
    '.hw-stats-inline strong { font-family: var(--font-numerals); font-size: var(--sc-h3, 1.25rem); font-variant-numeric: tabular-nums; }',
    '.hw-stats-inline span { color: var(--color-muted-text); }',
    // Logos.
    '.hw-logos { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-3) var(--space-7); color: var(--color-muted-text); font-family: var(--font-heading); font-size: var(--sc-h3, 1.2rem); font-weight: 800; }',
    '.hw-marquee { display: flex; align-items: center; gap: var(--space-3); min-inline-size: 0; }',
    '.hw-marquee-line { flex: 1 1 auto; min-inline-size: 0; overflow: hidden; white-space: nowrap; color: var(--color-muted-text); font-family: var(--font-heading); font-size: var(--sc-h3, 1.2rem); font-weight: 800; -webkit-mask-image: linear-gradient(90deg, transparent, currentColor 8%, currentColor 92%, transparent); mask-image: linear-gradient(90deg, transparent, currentColor 8%, currentColor 92%, transparent); }',
    '.hw-marquee > .hw-round { flex: none; }',
    '.hw-marquee-line > span, .hw-marquee-line > span > span { display: contents; }',
    '.hw-marquee-line[data-still] { white-space: normal; text-align: center; -webkit-mask-image: none; mask-image: none; }',
    // Call to action.
    '.hw-cta { display: grid; justify-items: center; gap: var(--space-4); padding: var(--space-7) var(--space-5); text-align: center; border-radius: var(--radius-lg); }',
    '.hw-sec--cta[data-variant="card"] .hw-cta { background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.hw-sec--cta[data-variant="band"] .hw-cta { color: var(--color-on-primary); background: var(--color-primary); }',
    '.hw-cta h2 { font-family: var(--font-heading); font-size: var(--sc-h2, 1.8rem); overflow-wrap: anywhere; }',
    '.hw-cta-in { display: contents; }',
    '.hw-cta-in > p { max-inline-size: 38rem; }',
    '.hw-sec--cta[data-variant="card"] .hw-cta-in > p { color: var(--color-muted-text); }',
    '.hw-cta-keys { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-3); max-inline-size: 100%; }',
    '.hw-cta-keys > * { max-inline-size: 100%; }',
    // Team.
    '.hw-person { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-5); text-align: center; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.hw-person .hw-avatar { inline-size: 4.5rem; block-size: 4.5rem; font-size: 1.6rem; }',
    '.hw-person small, .hw-people small { color: var(--color-muted-text); }',
    '.hw-people { display: grid; max-inline-size: 40rem; inline-size: 100%; margin-inline: auto; }',
    '.hw-people > li { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.hw-people > li > span:last-child { display: grid; min-inline-size: 0; }',
    // Gallery.
    '.hw-gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }',
    '@container hw-sec (min-width: 40rem) { .hw-gallery { grid-template-columns: repeat(3, minmax(0, 1fr)); } }',
    '.hw-gallery figure { position: relative; display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.hw-gallery .hw-art { display: block; inline-size: 100%; aspect-ratio: 4 / 3; overflow: hidden; border-radius: var(--radius-md); background: var(--color-surface); }',
    '.hw-gallery .hw-art > * { inline-size: 100%; block-size: 100%; aspect-ratio: auto; }',
    '.hw-gallery figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1); font-weight: 700; font-size: var(--sc-small, 0.875rem); }',
    '.hw-gallery figcaption small { color: var(--color-muted-text); font-weight: 400; }',
    '.hw-gallery[data-masonry] { display: block; columns: 2; column-gap: var(--space-3); }',
    '@container hw-sec (min-width: 40rem) { .hw-gallery[data-masonry] { columns: 3; } }',
    '.hw-gallery[data-masonry] figure { break-inside: avoid; margin-block-end: var(--space-3); }',
    '.hw-gallery[data-masonry] figure:nth-child(3n + 1) .hw-art { aspect-ratio: 3 / 4; }',
    '.hw-gallery[data-masonry] figure:nth-child(3n + 2) .hw-art { aspect-ratio: 1; }',
    // Contact.
    '.hw-contact { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    '@container hw-sec (min-width: 44rem) { .hw-sec--contact[data-variant="split"] .hw-contact { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }',
    '.hw-contact-form { display: grid; gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); min-inline-size: 0; }',
    '.hw-contact-form .hw-input { inline-size: 100%; min-inline-size: 0; }',
    '.hw-contact-form > .hw-btn, .hw-contact-form > button { justify-self: start; }',
    '.hw-contact-info { display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; }',
    '.hw-contact-info ul { display: grid; gap: var(--space-2); }',
    '.hw-contact-info li { display: flex; align-items: center; gap: var(--space-2); overflow-wrap: anywhere; min-inline-size: 0; }',
    '.hw-contact-info h3 { font-size: 1em; }',
    '.hw-sec--contact[data-variant="form"] .hw-contact-info ul { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); }',
    '.hw-map { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background-color: var(--color-surface); background-image: linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px); background-size: 28px 28px; }',
    '.hw-map::before { content: ""; position: absolute; inset-block-start: 58%; inset-inline: 0; block-size: 10px; background: var(--color-background); transform: rotate(-8deg); }',
    '.hw-map > span { position: absolute; inset-block-start: 40%; inset-inline-start: 46%; inline-size: 1.6rem; block-size: 1.6rem; border-radius: 50% 50% 50% 0; background: var(--color-danger); transform: rotate(-45deg); }',
    // Comparison.
    '.hw-ba { position: relative; display: grid; inline-size: min(100%, 44rem); margin-inline: auto; overflow: hidden; border-radius: var(--radius-lg); border: 1px solid var(--color-border); }',
    '.hw-ba-layer { grid-area: 1 / 1; display: grid; min-inline-size: 0; }',
    '.hw-ba-layer > :first-child { inline-size: 100%; aspect-ratio: 16 / 9; }',
    '.hw-ba-label { position: absolute; z-index: 2; inset-block-start: var(--space-3); padding-block: 2px; padding-inline: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border-radius: var(--radius-sm); font-weight: 700; font-size: var(--sc-small, 0.875rem); }',
    '.hw-ba-layer[data-side="before"] .hw-ba-label { inset-inline-start: var(--space-3); }',
    '.hw-ba-layer[data-side="after"] .hw-ba-label { inset-inline-end: var(--space-3); }',
    '.hw-ba-line { position: absolute; z-index: 3; inset-block: 0; inline-size: 3px; margin-inline-start: -1px; background: var(--color-background); box-shadow: 0 0 0 1px var(--color-border); pointer-events: none; }',
    '.hw-ba-line::after { content: ""; position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: 2.2rem; block-size: 2.2rem; margin-block-start: -1.1rem; margin-inline-start: -1.1rem; border-radius: 50%; background: var(--color-background); border: 2px solid var(--color-primary); }',
    '.hw-ba-range { position: absolute; z-index: 4; inset: 0; inline-size: 100%; block-size: 100%; margin: 0; opacity: 0; cursor: ew-resize; }',
    '.hw-ba:has(.hw-ba-range:focus-visible) { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    // Guarantee.
    '.hw-guarantee { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-4) var(--space-6); }',
    '.hw-seal { display: inline-grid; place-items: center; align-content: center; flex: none; inline-size: 7.5rem; block-size: 7.5rem; color: var(--color-accent-text); border: 3px double currentColor; border-radius: 50%; text-align: center; line-height: 1.1; }',
    '.hw-seal strong { font-family: var(--font-numerals); font-size: 2.2rem; }',
    '.hw-seal small { font-weight: 700; }',
    '.hw-guarantee-text { display: grid; gap: var(--space-2); max-inline-size: 30rem; min-inline-size: 0; }',
    '.hw-guarantee-text h3 { font-family: var(--font-heading); font-size: var(--sc-h3, 1.2rem); }',
    '.hw-guarantee-text p { color: var(--color-muted-text); }',
    '.hw-banner { display: flex; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-5); background: color-mix(in srgb, var(--color-success) 9%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-success) 40%, var(--color-background)); border-inline-start: 6px solid var(--color-success); border-radius: var(--radius-md); }',
    '.hw-banner > .hw-icon { inline-size: 2rem; block-size: 2rem; color: var(--color-success); }',
    '.hw-banner > div { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.hw-banner p { color: var(--color-muted-text); }',
    // The section nav.
    '.hw-secnav { position: sticky; inset-block-start: 0; z-index: 15; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-background); border-block-end: 1px solid var(--color-border); transition: inset-block-start var(--motion-duration-base, 0.2s) ease; }',
    '.hw-secnav button { flex: none; padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-muted-text); font-weight: 600; font-size: var(--sc-small, 0.875rem); white-space: nowrap; }',
    '.hw-secnav button:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.hw-secnav button[aria-current="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    // The exit offer.
    '.hw-exit { display: grid; place-items: center; padding: var(--space-4); pointer-events: auto; }',
    '.hw-exit-scrim { position: absolute; inset: 0; background: rgb(0 0 0 / 0.5); animation: hw-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.hw-exit-box { position: relative; display: grid; gap: var(--space-3); inline-size: min(26rem, 100%); max-block-size: 90%; overflow-y: auto; padding: var(--space-6); text-align: center; background: var(--color-background); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: hw-from-bottom var(--motion-duration-slow, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.hw-exit-box h2 { font-family: var(--font-heading); font-size: var(--sc-h2, 1.6rem); }',
    '.hw-exit-box > p { color: var(--color-muted-text); }',
    '.hw-exit-code { display: grid; gap: var(--space-1); padding: var(--space-3); border: 2px dashed var(--color-primary); border-radius: var(--radius-md); }',
    '.hw-exit-code strong { font-family: var(--font-numerals); font-size: var(--sc-h3, 1.25rem); }',
    '.hw-exit-keys { display: grid; gap: var(--space-2); }',
    '.hw-exit-keys > * { justify-content: center; }',
    '.hw-exit-no { padding: var(--space-2); color: var(--color-muted-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.hw-exit-x { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); display: inline-grid; place-items: center; inline-size: 2.25rem; block-size: 2.25rem; border-radius: 50%; }',
    '.hw-exit-x:hover { background: var(--color-surface); }',
    '@container (max-width: 34rem) { .hw-hero-in { padding-block: var(--space-6); } .hw-sec { padding-block: var(--space-6); } .hw-hero[data-layout="overlay"] .hw-hero-in { padding-inline: var(--space-4); } }'
  ].join('\n');

  /* ---------- small tools ---------- */

  function words(ctx) {
    return TEXT[ctx.lang] || TEXT.ar;
  }
  function fill(text, values) {
    return String(text).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
    });
  }
  function key(node, k) {
    if (k) node.setAttribute('data-k', k);
    return node;
  }
  function button(ctx, cls, text, k, onClick) {
    var n = ctx.el('button', cls, text);
    n.type = 'button';
    key(n, k);
    if (onClick) n.addEventListener('click', onClick);
    return n;
  }
  function put(node, content) {
    if (content && typeof content === 'object' && content.nodeType) node.appendChild(content);
    else if (content != null) node.appendChild(document.createTextNode(String(content)));
    return node;
  }
  function icon(ctx, meaning) {
    if (LINES[meaning]) return line(meaning);
    if (ctx.glyph) return ctx.glyph(meaning);
    return ctx.icon ? ctx.icon(meaning) : ctx.el('span', 'hw-icon');
  }
  // Line icons for meanings the identity's icon set does not have (drawn with the text color, 24-unit grid).
  var NS = 'http://www.w3.org/2000/svg';
  var LINES = {
    pause: 'M8 5v14M16 5v14',
    shield: 'M12 3l7 3v5c0 4.5-3 8.2-7 10c-4-1.8-7-5.5-7-10V6zM9 12l2 2l4-4',
    phone: 'M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
    mail: 'M3 6h18v12H3zM3 7l9 6l9-6',
    location: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5'
  };
  function line(name) {
    var span = document.createElement('span');
    span.className = 'hw-icon';
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', LINES[name]);
    svg.appendChild(path);
    span.appendChild(svg);
    return span;
  }
  function num(ctx, n, opts) {
    return ctx.num ? ctx.num(n, opts) : String(n);
  }
  function money(ctx, n) {
    return ctx.money ? ctx.money(n) : ctx.el('span', null, num(ctx, n));
  }
  function mainKey(ctx, label, k, onClick) {
    var b = ctx.button ? ctx.button(label) : ctx.el('button', null, label);
    if (b.tagName === 'BUTTON' && !b.getAttribute('type')) b.type = 'button';
    key(b, k);
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function heroParts(ctx, over) {
    var own = (ctx.site && ctx.site.hero) || {};
    var out = {};
    Object.keys(HERO_DEFAULT).forEach(function (p) {
      out[p] = (over && over[p]) || own[p] || HERO_DEFAULT[p];
    });
    return out;
  }
  function sectionParts(ctx) {
    var own = (ctx.site && ctx.site.sections) || {};
    var out = {};
    Object.keys(SECTIONS_DEFAULT).forEach(function (p) {
      out[p] = own[p] || SECTIONS_DEFAULT[p];
    });
    return out;
  }
  // The kit's own state in a scene (its keys start with hw), or a panel's still drawing.
  function state(ctx) {
    return ctx.state || {};
  }
  function setState(ctx, patch) {
    if (ctx.set) ctx.set(patch);
  }
  // The stage's window around a drawn node (the example's scrolling box), or nothing (a panel).
  function windowOf(node) {
    var r = node && node.getRootNode ? node.getRootNode() : null;
    var host = r && r.host;
    return host && host.closest ? host.closest('.stage-window') : null;
  }
  // Runs fn once the node is in the page (the scene's drawing is put on screen after it is built).
  function mounted(node, fn) {
    var tries = 0;
    (function wait() {
      if (node.isConnected) return fn();
      if (tries++ < 20) root.setTimeout(wait, 16);
    })();
  }
  // Whether a node is (partly) in the stage's window.
  function inView(node, share) {
    var win = windowOf(node);
    var r = node.getBoundingClientRect();
    var top = win ? win.getBoundingClientRect().top : 0;
    var bottom = win ? win.getBoundingClientRect().bottom : root.innerHeight;
    return r.top < bottom - (bottom - top) * (share || 0.1) && r.bottom > top;
  }

  /* Decorative shapes in the identity's colors (no picture of anything). */
  function shapes(ctx, tone) {
    var s = ctx.el('span', 'hw-shapes');
    s.setAttribute('aria-hidden', 'true');
    if (tone) s.setAttribute('data-tone', tone);
    for (var i = 0; i < 4; i++) s.appendChild(ctx.el('span'));
    return s;
  }

  /* The colors of a band in the primary color: its keys and fields take the band's colors (the primary and the text on
     it swap places), so the identity's recipes stay readable on it. Needs the identity's colors (ctx.colors). */
  function onPrimary(ctx, node) {
    var c = ctx.colors;
    if (!c || !c.primary || !c.onPrimary) return node;
    var map = {
      '--color-primary': c.onPrimary,
      '--color-on-primary': c.primary,
      '--color-background': c.primary,
      '--color-surface': c.primary,
      '--color-on-surface': c.onPrimary,
      '--color-muted-text': c.onPrimary,
      '--color-accent-text': c.onPrimary,
      '--color-border': c.onPrimary,
      '--color-control-border': c.onPrimary,
      '--color-focus-ring': c.onPrimary
    };
    Object.keys(map).forEach(function (k) {
      node.style.setProperty(k, map[k]);
    });
    return node;
  }

  /* The strongest veil over a picture behind text in the primary color that keeps the text on it readable: the
     picture's lightest and darkest possible colors (white, black) seen through it at that opacity must still give the
     identity's contrast level with the text color. → { opacity, ratio } */
  function mix(a, b, t) {
    var pa = H.contrast.parseHex(a);
    var pb = H.contrast.parseHex(b);
    var out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(pa[i] * (1 - t) + pb[i] * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }
  function veil(ctx) {
    var c = ctx.colors;
    var need = ctx.contrastLevel === 'AAA' ? 7 : 4.5;
    if (!c || !H.contrast || !c.primary || !c.onPrimary) return { opacity: 0.1, ratio: null };
    var steps = [0.35, 0.3, 0.25, 0.2, 0.16, 0.12, 0.08, 0.05, 0.03, 0];
    for (var i = 0; i < steps.length; i++) {
      var a = steps[i];
      var low = Math.min(
        H.contrast.ratio(c.onPrimary, mix(c.primary, '#ffffff', a)),
        H.contrast.ratio(c.onPrimary, mix(c.primary, '#000000', a))
      );
      if (low >= need) return { opacity: a, ratio: low };
    }
    return { opacity: 0, ratio: H.contrast.ratio(c.onPrimary, c.primary) };
  }

  /* ---------- the first screen ---------- */

  // A video's poster frame: a picture, the play key, a time; with no video file, the key says so (or the page's own
  // player opens).
  function poster(ctx, picture, o) {
    var W = words(ctx);
    var box = ctx.el('div', 'hw-poster');
    box.appendChild(picture);
    var note = ctx.el('p', 'hw-poster-note', W.videoNote);
    note.setAttribute('role', 'status');
    note.hidden = true;
    var play = button(ctx, 'hw-hero-play', null, o.k || 'hero-play', function (ev) {
      if (o.onPlay) return o.onPlay(ev);
      note.hidden = !note.hidden;
    });
    play.setAttribute('aria-label', o.label || W.play);
    play.appendChild(icon(ctx, 'play'));
    box.appendChild(play);
    if (o.time) box.appendChild(ctx.el('span', 'hw-poster-cap', o.time));
    box.appendChild(note);
    return box;
  }

  // The form of the form layout when the page gives none: an email checked on sending, then a thank-you.
  function heroForm(ctx, f) {
    var W = words(ctx).form;
    var st = state(ctx).hwHeroForm || {};
    var form = ctx.el('form');
    form.setAttribute('novalidate', '');
    var field = ctx.input
      ? ctx.input('text', { label: f.label || W.label, type: 'email', placeholder: f.placeholder || W.placeholder })
      : ctx.el('input');
    var input = field.querySelector ? field.querySelector('input') || field : field;
    key(input, 'hero-email');
    input.setAttribute('autocomplete', 'email');
    input.dir = 'ltr';
    if (st.value) input.value = st.value;
    form.appendChild(field);
    var send = mainKey(ctx, f.button || W.button, 'hero-send');
    send.type = 'submit';
    form.appendChild(send);
    var msg = ctx.el('p', 'hw-form-msg');
    msg.setAttribute('role', 'status');
    if (st.status) {
      msg.textContent = st.status === 'done' ? W.done : W.error;
      msg.setAttribute('data-tone', st.status === 'done' ? 'success' : 'danger');
      if (st.status === 'error') input.setAttribute('aria-invalid', 'true');
    }
    form.appendChild(msg);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      var ok = EMAIL.test(v);
      if (ok && f.onSubmit) f.onSubmit(v);
      if (ctx.set) ctx.set({ hwHeroForm: { value: ok ? '' : input.value, status: ok ? 'done' : 'error' } });
      else {
        msg.textContent = ok ? W.done : W.error;
        msg.setAttribute('data-tone', ok ? 'success' : 'danger');
      }
    });
    return form;
  }

  function hero(ctx, c) {
    c = c || {};
    var W = words(ctx);
    var P = heroParts(ctx, c.parts);
    var sec = ctx.el('section', 'hw-hero' + (c.cls ? ' ' + c.cls : ''));
    ['layout', 'align', 'media', 'cta', 'trust'].forEach(function (p) {
      sec.setAttribute('data-' + p, P[p]);
    });
    sec.setAttribute('data-section', c.id || 'hero');
    var inner = ctx.el('div', 'hw-hero-in');
    var text = ctx.el('div', 'hw-hero-text');
    if (c.kicker != null) text.appendChild(put(ctx.el('p', 'hw-hero-kicker'), c.kicker));
    text.appendChild(put(ctx.el('h1', 'hw-hero-title'), c.title));
    if (c.lead != null) text.appendChild(put(ctx.el('p', 'hw-hero-lead'), c.lead));
    if (c.points && c.points.length) {
      var pts = ctx.el('ul', 'hw-hero-points');
      c.points.forEach(function (p) {
        var li = ctx.el('li');
        // A list's marker: the identity's icon in its own frame (the keys frame theirs themselves).
        li.appendChild(ctx.icon ? ctx.icon('check') : icon(ctx, 'check'));
        li.appendChild(put(ctx.el('span'), p));
        pts.appendChild(li);
      });
      text.appendChild(pts);
    }
    var acts = (c.actions || []).filter(Boolean).slice(0, P.cta === 'one' ? 1 : 2);
    if (acts.length) {
      var keys = ctx.el('div', 'hw-hero-actions');
      acts.forEach(function (a) {
        keys.appendChild(a);
      });
      text.appendChild(keys);
    }
    // The trust line under the keys: the customers' names, or the rating.
    var tr = c.trust || {};
    if (P.trust === 'logos' && tr.logos && tr.logos.length) {
      var tb = ctx.el('div', 'hw-hero-trust');
      tb.setAttribute('data-trust-line', 'logos');
      tb.appendChild(ctx.el('p', null, tr.logosTitle || W.logosTitle));
      var ul = ctx.el('ul', 'hw-hero-logos');
      tr.logos.forEach(function (n) {
        ul.appendChild(ctx.el('li', null, n));
      });
      tb.appendChild(ul);
      text.appendChild(tb);
    } else if (P.trust === 'rating' && tr.rating) {
      var rb = ctx.el('div', 'hw-hero-trust');
      rb.setAttribute('data-trust-line', 'rating');
      var line = ctx.el('p', 'hw-hero-rating');
      var value = num(ctx, tr.rating.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      var stars = ctx.el('span', 'hw-stars', '★★★★★');
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', fill(W.stars, { value: value }));
      line.appendChild(stars);
      var said = tr.rating.text || fill(W.rating, { value: value, count: num(ctx, tr.rating.count || 0) });
      line.appendChild(ctx.el('span', null, said));
      rb.appendChild(line);
      text.appendChild(rb);
    }
    (c.extra || []).forEach(function (n) {
      if (n) text.appendChild(n);
    });
    inner.appendChild(text);

    // The picture: the page's own (shot), shapes, or none; the video layout always has a poster.
    var picture = null;
    if (P.media === 'shot' && c.media) picture = c.media;
    else if (P.media !== 'none' || P.layout === 'video') picture = shapes(ctx);
    if (P.layout === 'form') {
      var fb = ctx.el('div', 'hw-hero-form');
      fb.appendChild(c.form && c.form.nodeType ? c.form : heroForm(ctx, c.form || {}));
      var fnote = (c.form && !c.form.nodeType && c.form.note) || W.form.note;
      fb.appendChild(ctx.el('p', 'hw-hero-form-note', fnote));
      inner.appendChild(fb);
    } else if (P.layout === 'video') {
      var vm = ctx.el('div', 'hw-hero-media');
      var v = c.video || {};
      vm.appendChild(poster(ctx, picture, { onPlay: v.onPlay, label: v.label, time: v.time, k: v.k }));
      inner.appendChild(vm);
    } else if (P.layout === 'overlay') {
      if (picture) {
        var back = ctx.el('div', 'hw-hero-back');
        back.setAttribute('aria-hidden', 'true');
        back.appendChild(picture);
        var vl = veil(ctx);
        sec.style.setProperty('--hw-veil', String(vl.opacity));
        if (vl.ratio != null) sec.setAttribute('data-contrast', String(Math.floor(vl.ratio * 100) / 100));
        sec.appendChild(back);
      }
      onPrimary(ctx, inner);
    } else if (P.layout !== 'type' && picture) {
      var media = ctx.el('div', 'hw-hero-media');
      media.appendChild(picture);
      inner.appendChild(media);
    }
    sec.appendChild(inner);
    return sec;
  }

  /* ---------- the ready sections ---------- */

  function head(ctx, c, kind) {
    if (c.head) return c.head;
    if (c.title == null && c.kicker == null) return null;
    var h = ctx.el('div', 'hw-sec-head');
    if (c.kicker) h.appendChild(put(ctx.el('p', 'hw-sec-kicker'), c.kicker));
    if (c.title != null) {
      var t = put(ctx.el('h2', 'hw-sec-title'), c.title);
      t.id = 'hw-' + (c.id || kind) + '-title';
      h.appendChild(t);
    }
    if (c.lead) h.appendChild(put(ctx.el('p', 'hw-sec-lead'), c.lead));
    return h;
  }

  function avatar(ctx, letter) {
    var a = ctx.el('span', 'hw-avatar', letter);
    a.setAttribute('aria-hidden', 'true');
    return a;
  }
  function initial(name) {
    return String(name || '')
      .trim()
      .charAt(0);
  }

  var BLOCKS = {};

  BLOCKS.features = function (ctx, c, v, sec) {
    var items = c.items || [];
    if (v === 'grid') {
      var grid = ctx.el('div', 'hw-grid hw-cards');
      items.forEach(function (it) {
        var card = ctx.card ? ctx.card(it.title, it.text) : null;
        if (!card) {
          card = ctx.el('article', 'hw-tile');
          card.appendChild(ctx.el('h3', null, it.title));
          card.appendChild(ctx.el('p', null, it.text));
        }
        if (it.icon) {
          var ic = ctx.el('span', 'hw-feature-icon');
          ic.setAttribute('aria-hidden', 'true');
          ic.appendChild(icon(ctx, it.icon));
          card.insertBefore(ic, card.firstChild);
        }
        grid.appendChild(card);
      });
      sec.appendChild(grid);
    } else if (v === 'list') {
      var ul = ctx.el('ul', 'hw-features-list');
      items.forEach(function (it) {
        var li = ctx.el('li');
        var ic = ctx.el('span', 'hw-feature-icon');
        ic.setAttribute('aria-hidden', 'true');
        ic.appendChild(icon(ctx, it.icon || 'check'));
        li.appendChild(ic);
        li.appendChild(ctx.el('strong', null, it.title));
        li.appendChild(ctx.el('p', null, it.text));
        ul.appendChild(li);
      });
      sec.appendChild(ul);
    } else {
      var alt = ctx.el('ul', 'hw-features-alt');
      items.forEach(function (it) {
        var li = ctx.el('li');
        var body = ctx.el('div');
        body.appendChild(ctx.el('h3', null, it.title));
        body.appendChild(ctx.el('p', null, it.text));
        li.appendChild(body);
        var art = ctx.el('div', 'hw-features-art');
        art.appendChild(it.media || shapes(ctx));
        li.appendChild(art);
        alt.appendChild(li);
      });
      sec.appendChild(alt);
    }
  };

  function sayCard(ctx, it) {
    var f = ctx.el('figure', 'hw-say');
    if (it.extra) f.appendChild(it.extra);
    f.appendChild(ctx.el('blockquote', null, it.quote));
    var who = ctx.el('figcaption', 'hw-who');
    who.appendChild(avatar(ctx, it.initial || initial(it.name)));
    var n = ctx.el('span');
    n.appendChild(ctx.el('strong', null, it.name));
    if (it.role) n.appendChild(ctx.el('small', null, it.role));
    who.appendChild(n);
    f.appendChild(who);
    return f;
  }

  BLOCKS.testimonials = function (ctx, c, v, sec, k) {
    var W = words(ctx);
    var items = c.items || [];
    if (v === 'cards') {
      var grid = ctx.el('div', 'hw-grid');
      items.forEach(function (it) {
        grid.appendChild(sayCard(ctx, it));
      });
      sec.appendChild(grid);
    } else if (v === 'video') {
      var row = ctx.el('div', 'hw-grid');
      items.forEach(function (it, i) {
        var f = ctx.el('figure', 'hw-say-video');
        var face = ctx.el('span', 'hw-poster-initial', it.initial || initial(it.name));
        face.setAttribute('aria-hidden', 'true');
        f.appendChild(
          poster(ctx, face, {
            k: k + '-play-' + i,
            label: fill(W.watch, { name: it.name }),
            time: it.time,
            onPlay: c.onPlay
              ? function (ev) {
                  c.onPlay(i, ev);
                }
              : null
          })
        );
        var cap = ctx.el('figcaption', 'hw-who');
        var n = ctx.el('span');
        n.appendChild(ctx.el('strong', null, it.name));
        if (it.role) n.appendChild(ctx.el('small', null, it.role));
        cap.appendChild(n);
        f.appendChild(cap);
        f.appendChild(ctx.el('blockquote', null, it.quote));
        row.appendChild(f);
      });
      sec.appendChild(row);
    } else {
      // One at a time, with keys to go back and on and a dot for each.
      var count = items.length;
      var sk = 'hwQuote_' + (c.id || 'testimonials');
      var at = c.at != null ? c.at : state(ctx)[sk] || 0;
      at = ((at % count) + count) % count;
      var move = function (i) {
        var to = ((i % count) + count) % count;
        if (c.onMove) c.onMove(to);
        else {
          var p = {};
          p[sk] = to;
          setState(ctx, p);
        }
      };
      var it = items[at] || {};
      var q = ctx.el('figure', 'hw-quote');
      q.setAttribute('aria-live', 'polite');
      q.setAttribute('aria-label', fill(W.quote[2], { n: num(ctx, at + 1), total: num(ctx, count) }));
      q.appendChild(ctx.el('blockquote', null, it.quote));
      var who = ctx.el('figcaption', 'hw-who');
      who.appendChild(avatar(ctx, it.initial || initial(it.name)));
      var nm = ctx.el('span');
      nm.appendChild(ctx.el('strong', null, it.name));
      if (it.role) nm.appendChild(ctx.el('small', null, it.role));
      who.appendChild(nm);
      q.appendChild(who);
      sec.appendChild(q);
      if (count > 1) {
        var slider = ctx.el('div', 'hw-slider');
        var prev = button(ctx, 'hw-round hw-back', null, k + '-prev', function () {
          move(at - 1);
        });
        prev.setAttribute('aria-label', W.quote[0]);
        prev.appendChild(icon(ctx, 'arrow'));
        slider.appendChild(prev);
        var dots = ctx.el('div', 'hw-dots');
        items.forEach(function (x, i) {
          var d = button(ctx, 'hw-dot', null, k + '-' + i, function () {
            move(i);
          });
          d.setAttribute('aria-label', fill(W.quote[2], { n: num(ctx, i + 1), total: num(ctx, count) }));
          if (i === at) d.setAttribute('aria-current', 'true');
          dots.appendChild(d);
        });
        slider.appendChild(dots);
        var next = button(ctx, 'hw-round', null, k + '-next', function () {
          move(at + 1);
        });
        next.setAttribute('aria-label', W.quote[1]);
        next.appendChild(icon(ctx, 'arrow'));
        slider.appendChild(next);
        sec.appendChild(slider);
      }
    }
  };

  BLOCKS.faq = function (ctx, c, v, sec, k) {
    var items = c.items || [];
    var base = 'hw-' + (c.id || 'faq');
    if (v === 'two-column') {
      var dl = ctx.el('dl', 'hw-faq-cols');
      items.forEach(function (it) {
        var d = ctx.el('div');
        d.appendChild(put(ctx.el('dt'), it[0]));
        d.appendChild(put(ctx.el('dd'), it[1]));
        dl.appendChild(d);
      });
      sec.appendChild(dl);
      return;
    }
    var sk = 'hwFaq_' + (c.id || 'faq');
    var open = c.open || state(ctx)[sk] || [];
    var list = ctx.el('div', 'hw-faq');
    items.forEach(function (it, i) {
      var on = !!open[i];
      var box = ctx.el('div', 'hw-q');
      box.setAttribute('data-open', String(on));
      var h = ctx.el('h3');
      var b = button(ctx, 'hw-q-head', null, k + '-' + i, function () {
        if (c.onToggle) return c.onToggle(i);
        var p = {};
        p[sk] = open.slice();
        p[sk][i] = !on;
        setState(ctx, p);
      });
      b.setAttribute('aria-expanded', String(on));
      b.setAttribute('aria-controls', base + '-' + i);
      b.appendChild(put(ctx.el('span'), it[0]));
      b.appendChild(icon(ctx, on ? 'close' : 'plus'));
      h.appendChild(b);
      box.appendChild(h);
      var a = put(ctx.el('p'), it[1]);
      a.id = base + '-' + i;
      a.hidden = !on;
      box.appendChild(a);
      list.appendChild(box);
    });
    sec.appendChild(list);
  };

  function planAction(ctx, p, i, k) {
    if (p.action && p.action.nodeType) return p.action;
    var label = (p.action && p.action.label) || p.key || '';
    var on = p.action && p.action.onClick;
    return p.featured
      ? mainKey(ctx, label, k + '-plan-' + i, on)
      : button(ctx, 'hw-plan-alt', label, k + '-plan-' + i, on);
  }

  BLOCKS.pricing = function (ctx, c, v, sec, k) {
    var W = words(ctx).pricing;
    var plans = c.plans || [];
    var periods = c.periods || W.periods;
    var sk = 'hwYearly_' + (c.id || 'pricing');
    var yearly = v === 'toggle' && !!(c.yearly != null ? c.yearly : state(ctx)[sk]);
    var unit = c.unit || W.unit;
    if (v === 'toggle') {
      var period = ctx.el('div', 'hw-period');
      var seg = ctx.el('div', 'hw-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', c.periodLabel || periods.join(' / '));
      periods.forEach(function (p, i) {
        var b = button(ctx, null, p, (c.periodKey || 'period') + '-' + i, function () {
          if (c.onPeriod) return c.onPeriod(i);
          var o = {};
          o[sk] = i === 1;
          setState(ctx, o);
        });
        b.setAttribute('aria-pressed', String(yearly === (i === 1)));
        seg.appendChild(b);
      });
      period.appendChild(seg);
      period.appendChild(ctx.el('span', 'hw-tag', c.save || W.save));
      sec.appendChild(period);
    }
    if (v === 'table') {
      var table = ctx.el('table', 'hw-block-table');
      var thead = ctx.el('thead');
      var hr = ctx.el('tr');
      hr.appendChild(ctx.el('th', null, W.feature));
      plans.forEach(function (p) {
        var th = ctx.el('th', null, p.name);
        th.setAttribute('scope', 'col');
        if (p.featured) th.setAttribute('data-featured', '');
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = ctx.el('tbody');
      var pr = ctx.el('tr');
      var prh = ctx.el('th', null, W.price);
      prh.setAttribute('scope', 'row');
      pr.appendChild(prh);
      plans.forEach(function (p) {
        var td = ctx.el('td');
        var s = ctx.el('strong');
        s.appendChild(money(ctx, p.monthly));
        td.appendChild(s);
        td.appendChild(ctx.el('span', 'hw-price-note', ' ' + unit));
        pr.appendChild(td);
      });
      tbody.appendChild(pr);
      // Every feature named by a plan, in order; a plan has it when its list names it.
      var all = [];
      plans.forEach(function (p) {
        (p.features || []).forEach(function (f) {
          if (all.indexOf(f) === -1) all.push(f);
        });
      });
      all.forEach(function (f) {
        var tr = ctx.el('tr');
        var th = ctx.el('th', null, f);
        th.setAttribute('scope', 'row');
        tr.appendChild(th);
        plans.forEach(function (p) {
          var has = (p.features || []).indexOf(f) !== -1;
          var td = ctx.el('td');
          var m = ctx.el('span', has ? 'hw-mark-yes' : 'hw-mark-no', has ? '✓' : '—');
          m.setAttribute('aria-hidden', 'true');
          td.appendChild(m);
          td.appendChild(ctx.el('span', 'hw-sr', has ? W.yes : W.no));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      var ar = ctx.el('tr');
      ar.appendChild(ctx.el('td'));
      plans.forEach(function (p, i) {
        var td = ctx.el('td');
        td.appendChild(planAction(ctx, p, i, k));
        ar.appendChild(td);
      });
      tbody.appendChild(ar);
      table.appendChild(tbody);
      sec.appendChild(table);
      return;
    }
    var grid = ctx.el('div', 'hw-plans');
    plans.forEach(function (p, i) {
      var plan = ctx.el('div', 'hw-plan');
      plan.setAttribute('data-plan', String(i));
      if (p.featured) {
        plan.setAttribute('data-featured', '');
        var pop = ctx.el('span', 'hw-tag', c.popular || W.popular);
        pop.setAttribute('data-tone', 'accent');
        plan.appendChild(pop);
      }
      plan.appendChild(ctx.el('h3', null, p.name));
      if (p.text) plan.appendChild(ctx.el('p', null, p.text));
      var price = ctx.el('div', 'hw-price');
      var now = ctx.el('strong');
      now.appendChild(money(ctx, yearly && p.yearly != null ? p.yearly : p.monthly));
      price.appendChild(now);
      if (yearly && p.monthly && p.yearly != null && p.yearly !== p.monthly) {
        var old = ctx.el('span', 'hw-price-old');
        old.appendChild(money(ctx, p.monthly));
        price.appendChild(old);
      }
      price.appendChild(ctx.el('span', 'hw-price-note', unit));
      plan.appendChild(price);
      // How it is paid: the page's own line for the plan (a node: an amount), or the kit's words with the switch.
      if (p.billed != null) plan.appendChild(put(ctx.el('span', 'hw-billed'), p.billed));
      else if (v === 'toggle' && p.monthly)
        plan.appendChild(ctx.el('span', 'hw-billed', (c.billed || [W.billedMonthly, W.billedYearly])[yearly ? 1 : 0]));
      if (v === 'cards' && p.monthly && p.yearly != null && p.yearly !== p.monthly) {
        var note = ctx.el('p', 'hw-price-note');
        note.appendChild(
          ctx.rich
            ? ctx.rich(W.yearlyNote, { price: money(ctx, p.yearly) })
            : document.createTextNode(fill(W.yearlyNote, { price: num(ctx, p.yearly) }))
        );
        plan.appendChild(note);
      }
      var ul = ctx.el('ul');
      (p.features || []).forEach(function (f) {
        var li = ctx.el('li');
        li.appendChild(icon(ctx, 'check'));
        li.appendChild(ctx.el('span', null, f));
        ul.appendChild(li);
      });
      plan.appendChild(ul);
      plan.appendChild(planAction(ctx, p, i, k));
      grid.appendChild(plan);
    });
    sec.appendChild(grid);
  };

  // Numbers that count up the first time they come into view (at once when motion is not welcome).
  function countUp(ctx, nodes, sk) {
    var seen = state(ctx)[sk];
    function final() {
      nodes.forEach(function (n) {
        n.node.textContent = n.show(n.value);
      });
    }
    if (!ctx.live || seen || W0.still(ctx) || !root.requestAnimationFrame) return final();
    nodes.forEach(function (n) {
      n.node.textContent = n.show(0);
    });
    var started = false;
    function start() {
      if (started) return;
      started = true;
      if (ctx.keep) {
        var p = {};
        p[sk] = true;
        ctx.keep(p);
      }
      var t0 = null;
      var dur = W0.countTime(ctx, 1200);
      root.requestAnimationFrame(function frame(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        var alive = false;
        nodes.forEach(function (n) {
          if (!n.node.isConnected) return;
          alive = true;
          n.node.textContent = n.show(p < 1 ? n.value * e : n.value);
        });
        if (alive && p < 1) root.requestAnimationFrame(frame);
      });
    }
    var first = nodes[0] && nodes[0].node;
    if (!first) return;
    mounted(first, function () {
      if (inView(first, 0.05)) start();
    });
    if (ctx.onScroll)
      ctx.onScroll(function () {
        if (first.isConnected && inView(first, 0.05)) start();
      });
  }

  BLOCKS.stats = function (ctx, c, v, sec) {
    var items = c.items || [];
    var nodes = [];
    function show(it) {
      return function (x) {
        return it.show ? it.show(x) : num(ctx, Math.round(x));
      };
    }
    if (v === 'inline') {
      var ul = ctx.el('ul', 'hw-stats-inline');
      items.forEach(function (it) {
        var li = ctx.el('li');
        li.appendChild(ctx.el('strong', null, show(it)(it.value)));
        li.appendChild(ctx.el('span', null, it.label));
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      return;
    }
    var box = ctx.el('div', 'hw-stats');
    items.forEach(function (it) {
      var d = ctx.el('div', 'hw-stat');
      var s = ctx.el('strong');
      // The number moves on screen; a screen reader hears the final one.
      var moving = ctx.el('span');
      moving.setAttribute('aria-hidden', 'true');
      s.appendChild(moving);
      s.appendChild(ctx.el('span', 'hw-sr', show(it)(it.value)));
      d.appendChild(s);
      d.appendChild(ctx.el('span', null, it.label));
      box.appendChild(d);
      nodes.push({ node: moving, value: it.value, show: show(it) });
    });
    sec.appendChild(box);
    countUp(ctx, nodes, 'hwCounted_' + (c.id || 'stats'));
  };

  BLOCKS.logos = function (ctx, c, v, sec, k) {
    var W = words(ctx);
    var items = c.items || [];
    if (v === 'strip') {
      var ul = ctx.el('ul', 'hw-logos');
      items.forEach(function (n) {
        ul.appendChild(ctx.el('li', null, n));
      });
      sec.appendChild(ul);
      return;
    }
    // The names pass slowly: the line moves its text (no box inside it moves), so nothing stands outside the page.
    var sk = 'hwLogosPaused_' + (c.id || 'logos');
    var paused = !!state(ctx)[sk];
    var moving = ctx.live && !W0.still(ctx);
    var row = ctx.el('div', 'hw-marquee');
    var line = ctx.el('div', 'hw-marquee-line');
    for (var r = 0; r < (moving ? 3 : 1); r++) {
      var copy = ctx.el('span');
      if (r) copy.setAttribute('aria-hidden', 'true');
      items.forEach(function (n) {
        copy.appendChild(ctx.el('span', null, n));
        var sep = ctx.el('span', null, '  ·  ');
        sep.setAttribute('aria-hidden', 'true');
        copy.appendChild(sep);
      });
      line.appendChild(copy);
    }
    if (!moving) line.setAttribute('data-still', '');
    row.appendChild(line);
    if (moving) {
      var pause = button(ctx, 'hw-round', null, k + '-pause', function () {
        var p = {};
        p[sk] = !paused;
        setState(ctx, p);
      });
      pause.setAttribute('aria-label', paused ? W.logos[1] : W.logos[0]);
      pause.setAttribute('aria-pressed', String(paused));
      pause.appendChild(icon(ctx, paused ? 'play' : 'pause'));
      row.appendChild(pause);
      mounted(line, function () {
        if (typeof line.animate !== 'function' || !line.firstChild) return;
        var range = document.createRange();
        range.selectNodeContents(line.firstChild);
        var w = range.getBoundingClientRect().width;
        if (!(w > 0)) return;
        // Enough copies to fill the line while the first one leaves it.
        var need = Math.min(24, Math.ceil(line.clientWidth / w) + 1);
        while (line.children.length < need) line.appendChild(line.children[1].cloneNode(true));
        // A negative indent goes past the side the text starts on: to the left in English, to the right in Arabic.
        var anim = line.animate([{ textIndent: '0px' }, { textIndent: -w + 'px' }], {
          duration: Math.round(w * 30),
          iterations: Infinity,
          easing: 'linear'
        });
        if (paused) anim.pause();
        ['pointerenter', 'focusin'].forEach(function (e) {
          row.addEventListener(e, function () {
            anim.pause();
          });
        });
        ['pointerleave', 'focusout'].forEach(function (e) {
          row.addEventListener(e, function () {
            if (!paused) anim.play();
          });
        });
      });
    }
    sec.appendChild(row);
  };

  BLOCKS.cta = function (ctx, c, v, sec) {
    var box = ctx.el('div', 'hw-cta');
    // The content sits in a box of its own, which takes the band's colors (the band keeps the primary color).
    var inner = ctx.el('div', 'hw-cta-in');
    box.appendChild(inner);
    if (c.title != null) inner.appendChild(put(ctx.el('h2'), c.title));
    if (c.lead != null) inner.appendChild(put(ctx.el('p'), c.lead));
    (c.body || []).forEach(function (n) {
      if (n) inner.appendChild(n);
    });
    if (c.actions && c.actions.length) {
      var keys = ctx.el('div', 'hw-cta-keys');
      c.actions.forEach(function (a) {
        if (a) keys.appendChild(a);
      });
      inner.appendChild(keys);
    }
    (c.after || []).forEach(function (n) {
      if (n) inner.appendChild(n);
    });
    if (v === 'band') onPrimary(ctx, inner);
    sec.appendChild(box);
  };

  BLOCKS.team = function (ctx, c, v, sec) {
    var items = c.items || [];
    if (v === 'list') {
      var ul = ctx.el('ul', 'hw-people');
      items.forEach(function (p) {
        var li = ctx.el('li');
        li.appendChild(avatar(ctx, p.initial || initial(p.name)));
        var t = ctx.el('span');
        t.appendChild(ctx.el('strong', null, p.name));
        t.appendChild(ctx.el('small', null, p.role));
        li.appendChild(t);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      return;
    }
    var grid = ctx.el('div', 'hw-grid');
    items.forEach(function (p) {
      var d = ctx.el('div', 'hw-person');
      d.appendChild(avatar(ctx, p.initial || initial(p.name)));
      d.appendChild(ctx.el('strong', null, p.name));
      d.appendChild(ctx.el('small', null, p.role));
      grid.appendChild(d);
    });
    sec.appendChild(grid);
  };

  BLOCKS.gallery = function (ctx, c, v, sec) {
    var g = ctx.el('div', 'hw-gallery');
    if (v === 'masonry') g.setAttribute('data-masonry', '');
    (c.items || []).forEach(function (it, i) {
      var f = ctx.el('figure');
      var art = ctx.el('span', 'hw-art');
      art.setAttribute('aria-hidden', 'true');
      art.appendChild(it.art || shapes(ctx, i % 2 ? null : 'muted'));
      f.appendChild(art);
      var cap = ctx.el('figcaption');
      cap.appendChild(ctx.el('span', null, it.title));
      if (it.tag) cap.appendChild(ctx.el('small', null, it.tag));
      f.appendChild(cap);
      g.appendChild(f);
    });
    sec.appendChild(g);
  };

  // The contact form when the page gives none: name, email and message, checked on sending.
  function contactForm(ctx, k) {
    var W = words(ctx).contact;
    var sk = 'hwContact_' + k;
    var st = state(ctx)[sk] || {};
    var form = ctx.el('form', 'hw-contact-form');
    form.setAttribute('novalidate', '');
    function field(kind, label, type, name) {
      var f = ctx.input ? ctx.input(kind, { label: label, type: type }) : ctx.el('input');
      var input = f.querySelector ? f.querySelector('input, textarea') || f : f;
      key(input, k + '-' + name);
      if (type === 'email') {
        input.setAttribute('autocomplete', 'email');
        input.dir = 'ltr';
      }
      form.appendChild(f);
      return input;
    }
    var name = field('text', W.name, 'text', 'name');
    var mail = field('text', W.email, 'email', 'email');
    var msg = field('textarea', W.message, null, 'message');
    var send = mainKey(ctx, W.send, k + '-send');
    send.type = 'submit';
    form.appendChild(send);
    var note = ctx.el('p', 'hw-form-msg');
    note.setAttribute('role', 'status');
    if (st.status) {
      note.textContent = st.status === 'done' ? W.done : W.error;
      note.setAttribute('data-tone', st.status === 'done' ? 'success' : 'danger');
    }
    form.appendChild(note);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = name.value.trim() && EMAIL.test(mail.value.trim()) && msg.value.trim();
      [name, mail, msg].forEach(function (n) {
        var bad = !ok && (!n.value.trim() || (n === mail && !EMAIL.test(n.value.trim())));
        n.setAttribute('aria-invalid', String(!!bad));
      });
      var p = {};
      p[sk] = { status: ok ? 'done' : 'error' };
      if (ctx.set) ctx.set(p);
      else {
        note.textContent = ok ? W.done : W.error;
        note.setAttribute('data-tone', ok ? 'success' : 'danger');
      }
    });
    return form;
  }

  BLOCKS.contact = function (ctx, c, v, sec, k) {
    var W = words(ctx).contact;
    var box = ctx.el('div', 'hw-contact');
    var info = ctx.el('div', 'hw-contact-info');
    var d = c.details || {};
    info.appendChild(ctx.el('h3', null, W.details));
    var ul = ctx.el('ul');
    [
      ['phone', d.phone],
      ['mail', d.email],
      ['location', d.address]
    ].forEach(function (row) {
      if (row[1] == null) return;
      var li = ctx.el('li');
      li.appendChild(icon(ctx, row[0]));
      li.appendChild(put(ctx.el('span'), row[1]));
      ul.appendChild(li);
    });
    info.appendChild(ul);
    if (v === 'split') {
      var map = ctx.el('span', 'hw-map');
      map.setAttribute('role', 'img');
      map.setAttribute('aria-label', W.map);
      map.appendChild(ctx.el('span'));
      info.appendChild(map);
      if (d.hours != null) {
        info.appendChild(ctx.el('h3', null, W.hours));
        info.appendChild(put(ctx.el('p'), d.hours));
      }
    }
    var form = c.form || contactForm(ctx, k);
    if (v === 'split') {
      box.appendChild(info);
      box.appendChild(form);
    } else {
      box.appendChild(form);
      box.appendChild(info);
    }
    sec.appendChild(box);
  };

  function mark(ctx, value, W) {
    if (value === true || value === false) {
      var s = ctx.el('span');
      var m = ctx.el('span', value ? 'hw-mark-yes' : 'hw-mark-no', value ? '✓' : '—');
      m.setAttribute('aria-hidden', 'true');
      s.appendChild(m);
      s.appendChild(ctx.el('span', 'hw-sr', value ? W.yes : W.no));
      return s;
    }
    return put(ctx.el('span'), value);
  }

  BLOCKS.compare = function (ctx, c, v, sec, k) {
    var W = words(ctx).compare;
    var cols = c.columns || [W.before, W.after];
    if (v === 'table') {
      var table = ctx.el('table', 'hw-block-table');
      var thead = ctx.el('thead');
      var hr = ctx.el('tr');
      hr.appendChild(ctx.el('td'));
      cols.forEach(function (n, i) {
        var th = ctx.el('th', null, n);
        th.setAttribute('scope', 'col');
        if (i === cols.length - 1) th.setAttribute('data-featured', '');
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = ctx.el('tbody');
      (c.rows || []).forEach(function (row) {
        var tr = ctx.el('tr');
        var th = put(ctx.el('th'), row[0]);
        th.setAttribute('scope', 'row');
        tr.appendChild(th);
        row.slice(1).forEach(function (val) {
          var td = ctx.el('td');
          td.appendChild(mark(ctx, val, W));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      sec.appendChild(table);
      return;
    }
    // Before and after: two pictures one over the other, and a slider (a range the arrow keys move) between them.
    var sk = 'hwBa_' + (c.id || 'compare');
    var at = state(ctx)[sk];
    if (typeof at !== 'number') at = 50;
    var ba = ctx.el('div', 'hw-ba');
    var rtl = ctx.lang === 'ar';
    function layer(side, o, fallback) {
      var l = ctx.el('div', 'hw-ba-layer');
      l.setAttribute('data-side', side);
      var art = (o && o.art) || shapes(ctx, fallback);
      art.setAttribute('aria-hidden', 'true');
      l.appendChild(art);
      l.appendChild(ctx.el('span', 'hw-ba-label', (o && o.label) || (side === 'before' ? cols[0] : cols[1])));
      return l;
    }
    var before = layer('before', c.before, 'muted');
    var after = layer('after', c.after, null);
    var line = ctx.el('span', 'hw-ba-line');
    line.setAttribute('aria-hidden', 'true');
    function place(p) {
      // The after picture shows from the line to the end side of the reading direction.
      after.style.clipPath = rtl ? 'inset(0 ' + p + '% 0 0)' : 'inset(0 0 0 ' + p + '%)';
      line.style.insetInlineStart = p + '%';
    }
    place(at);
    ba.appendChild(before);
    ba.appendChild(after);
    ba.appendChild(line);
    var range = ctx.el('input', 'hw-ba-range');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.step = '1';
    range.value = String(at);
    range.setAttribute('aria-label', (c.sliderLabel || W.slider) + ' (' + cols[0] + ' / ' + cols[1] + ')');
    range.setAttribute('aria-valuetext', num(ctx, at) + '%');
    key(range, k + '-slider');
    range.addEventListener('input', function () {
      var p = Number(range.value);
      place(p);
      range.setAttribute('aria-valuetext', num(ctx, p) + '%');
      if (ctx.keep) {
        var o = {};
        o[sk] = p;
        ctx.keep(o);
      }
    });
    ba.appendChild(range);
    sec.appendChild(ba);
  };

  BLOCKS.guarantee = function (ctx, c, v, sec) {
    var W = words(ctx).guarantee;
    if (v === 'banner') {
      var b = ctx.el('div', 'hw-banner');
      var ic = icon(ctx, 'shield');
      ic.setAttribute('aria-hidden', 'true');
      b.appendChild(ic);
      var t = ctx.el('div');
      t.appendChild(ctx.el('strong', null, c.title));
      if (c.text) t.appendChild(ctx.el('p', null, c.text));
      b.appendChild(t);
      sec.appendChild(b);
      return;
    }
    var box = ctx.el('div', 'hw-guarantee');
    var seal = ctx.el('span', 'hw-seal');
    seal.appendChild(ctx.el('small', null, W.seal));
    seal.appendChild(ctx.el('strong', null, num(ctx, c.days || 30)));
    seal.appendChild(ctx.el('small', null, W.days));
    box.appendChild(seal);
    var tx = ctx.el('div', 'hw-guarantee-text');
    tx.appendChild(ctx.el('h3', null, c.title));
    if (c.text) tx.appendChild(ctx.el('p', null, c.text));
    box.appendChild(tx);
    sec.appendChild(box);
  };

  // A section comes into view softly once (reveal fade or rise); a drawing again shows the ones already seen.
  function reveal(ctx, sec, mode, id) {
    if (mode === 'none' || !ctx.live || W0.still(ctx)) return;
    var seen = state(ctx).hwSeen || {};
    if (seen[id]) return;
    sec.setAttribute('data-reveal', mode);
    function check() {
      if (!sec.isConnected || sec.hasAttribute('data-in')) return;
      if (inView(sec, 0.12)) {
        sec.setAttribute('data-in', '');
        if (ctx.keep)
          ctx.keep(function (s) {
            s.hwSeen = Object.assign({}, s.hwSeen || {});
            s.hwSeen[id] = true;
          });
      }
    }
    mounted(sec, check);
    if (ctx.onScroll) ctx.onScroll(check);
  }

  function section(ctx, kind, c) {
    c = c || {};
    if (!BLOCKS[kind]) return null;
    var P = sectionParts(ctx);
    var v = c.variant || P[kind];
    var id = c.id || kind;
    var sec = ctx.el('section', 'hw-sec hw-sec--' + kind + (c.cls ? ' ' + c.cls : ''));
    sec.setAttribute('data-block', kind);
    sec.setAttribute('data-variant', v);
    sec.setAttribute('data-section', id);
    // The call to action and the guarantee draw their own heading inside their band, card, seal or banner.
    var h = kind === 'cta' || kind === 'guarantee' ? null : head(ctx, c, kind);
    if (h) {
      sec.appendChild(h);
      var t = h.querySelector ? h.querySelector('h2') : null;
      if (t && t.id) sec.setAttribute('aria-labelledby', t.id);
    }
    BLOCKS[kind](ctx, c, v, sec, c.k || kind);
    reveal(ctx, sec, c.reveal || P.reveal, id);
    return sec;
  }

  /* ---------- the section nav ---------- */

  function sectionNav(ctx, items, o) {
    o = o || {};
    var W = words(ctx);
    var nav = ctx.el('nav', 'hw-secnav');
    nav.setAttribute('aria-label', o.label || W.nav);
    var current = state(ctx).hwSecNav || null;
    var keys = [];
    items.forEach(function (it) {
      var b = button(ctx, null, it.label, 'secnav-' + it.id, function () {
        if (ctx.keep) ctx.keep({ hwSecNav: it.id });
        markNav(it.id);
        if (ctx.reveal) ctx.reveal('[data-section="' + it.id + '"]');
      });
      b.setAttribute('data-secnav', it.id);
      if (it.id === current) b.setAttribute('aria-current', 'true');
      keys.push(b);
      nav.appendChild(b);
    });
    function markNav(id) {
      keys.forEach(function (b) {
        if (b.getAttribute('data-secnav') === id) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }
    // Under a header that stays at the top (and up to the top while that header hides).
    function place() {
      var r = nav.getRootNode ? nav.getRootNode() : null;
      var head = r && r.querySelector ? r.querySelector('.hw-header') : null;
      var h = 0;
      if (head && head.getAttribute('data-sticky') !== 'none' && !head.hasAttribute('data-hidden'))
        // Its place while it is stuck: a header that shrinks sticks above the top edge (web.js, --hw-shrink).
        h = Math.max(0, head.offsetHeight + (parseFloat(root.getComputedStyle(head).insetBlockStart) || 0));
      nav.style.insetBlockStart = h + 'px';
    }
    // The section being read: the last whose top passed under the nav.
    function spy() {
      if (!nav.isConnected) return;
      place();
      var r = nav.getRootNode();
      var edge = nav.getBoundingClientRect().bottom + 12;
      var at = null;
      items.forEach(function (it) {
        var s = r.querySelector('[data-section="' + it.id + '"]');
        if (s && s.getBoundingClientRect().top <= edge) at = it.id;
      });
      if (at !== current) {
        current = at;
        if (ctx.keep) ctx.keep({ hwSecNav: at });
        markNav(at);
      }
    }
    mounted(nav, place);
    if (ctx.onScroll) ctx.onScroll(spy);
    return nav;
  }

  /* ---------- the exit offer ---------- */

  function exitOffer(ctx, o) {
    o = o || {};
    var P = sectionParts(ctx);
    if (P.exitOffer !== 'once' && !o.force) return null;
    var W = words(ctx).exit;
    var st = state(ctx).hwExit;
    if (!o.into) {
      if (!ctx.live || st === 'done') return null;
      if (st !== 'open') {
        // Waits for the pointer to leave the example through its top edge (the visitor about to leave).
        var probe = ctx.el('span');
        probe.hidden = true;
        if (ctx.layer) ctx.layer.appendChild(probe);
        mounted(probe, function () {
          var win = windowOf(probe);
          if (!win) return;
          var leave = function (e) {
            if (!probe.isConnected) return win.removeEventListener('mouseleave', leave);
            var top = win.getBoundingClientRect().top;
            if (e.clientY <= top + 4) {
              win.removeEventListener('mouseleave', leave);
              setState(ctx, { hwExit: 'open' });
            }
          };
          win.addEventListener('mouseleave', leave);
        });
        return null;
      }
    }
    var close = function () {
      setState(ctx, { hwExit: 'done' });
    };
    var box = ctx.el('div', 'hw-exit');
    if (!o.into) {
      var scrim = button(ctx, 'hw-exit-scrim', null, null, close);
      scrim.setAttribute('tabindex', '-1');
      scrim.setAttribute('aria-hidden', 'true');
      box.appendChild(scrim);
    }
    var dlg = ctx.el('div', 'hw-exit-box');
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.setAttribute('aria-labelledby', 'hw-exit-title');
    var x = button(ctx, 'hw-exit-x', null, 'exit-x', close);
    x.setAttribute('aria-label', W.close);
    x.appendChild(icon(ctx, 'close'));
    dlg.appendChild(x);
    var t = ctx.el('h2', null, o.title || W.title);
    t.id = 'hw-exit-title';
    dlg.appendChild(t);
    dlg.appendChild(ctx.el('p', null, o.text || W.text));
    var code = ctx.el('div', 'hw-exit-code');
    code.appendChild(ctx.el('span', null, W.codeLabel));
    var cv = ctx.el('strong', null, o.code || W.code);
    cv.setAttribute('dir', 'ltr');
    code.appendChild(cv);
    dlg.appendChild(code);
    var keys = ctx.el('div', 'hw-exit-keys');
    var yes = mainKey(ctx, o.accept || W.accept, 'exit-accept', function (ev) {
      if (o.onAccept) o.onAccept(ev);
      close();
    });
    yes.setAttribute('data-first', '');
    keys.appendChild(yes);
    keys.appendChild(button(ctx, 'hw-exit-no', o.dismiss || W.dismiss, 'exit-no', close));
    dlg.appendChild(keys);
    box.appendChild(dlg);
    if (o.into) {
      o.into.appendChild(box);
      return box;
    }
    // Esc closes it; Tab stays inside; the focus goes to its main key.
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      var list = [x, yes, keys.lastChild];
      var at = dlg.getRootNode().activeElement;
      if (e.shiftKey && at === list[0]) {
        e.preventDefault();
        list[2].focus();
      } else if (!e.shiftKey && at === list[2]) {
        e.preventDefault();
        list[0].focus();
      }
    });
    if (ctx.layer) ctx.layer.appendChild(box);
    mounted(dlg, function () {
      var a = dlg.getRootNode().activeElement;
      if (!a || !dlg.contains(a)) yes.focus({ preventScroll: true });
    });
    return box;
  }

  W0.blocksText = TEXT;
  W0.css = (W0.css ? W0.css + '\n' : '') + CSS;
  W0.blocksCss = CSS;
  W0.HERO_DEFAULT = HERO_DEFAULT;
  W0.SECTIONS_DEFAULT = SECTIONS_DEFAULT;
  W0.KINDS = KINDS.slice();
  W0.hero = hero;
  W0.section = section;
  W0.sectionNav = sectionNav;
  W0.exitOffer = exitOffer;
  W0.shapes = shapes;
})(typeof self !== 'undefined' ? self : this);
