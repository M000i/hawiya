/*
 * Preview scene: the launch and pre-order page of a new physical product (owner's request, 2026-11-30: five
 * examples per project type, landing pages «with animation and the things they usually have»).
 * Browser: window.Hawiya.scenes.launch.
 *
 * The product is invented: «Sada Pro», wireless earbuds from the identity's brand. Its picture is drawn with shapes
 * only (a charging case built in 3D from stacked layers, two earbuds, highlights, a light sweep and a floor shadow),
 * so it takes any colour: the four finishes come from the identity's own ramps (its primary, a dark and a light
 * neutral, and a sand mixed from its warning colour). What works: a header that stays at the top, whose links scroll
 * the window to their sections and mark the one chosen (a drawer on a narrow preview), with a cart key that counts;
 * the hero, whose headline comes in word by word, with a product that floats, the launch price, a countdown that
 * ticks (its text nodes change in place, nothing is redrawn), «Pre-order» and «Watch the film» (a dialog with a
 * player); the colour picker, which recolours every drawing that follows it with a soft change; a «drag to turn»
 * view (a pointer drag, the arrow keys or the dots turn the case between five angles); features that appear as they
 * scroll in, their big numbers counting up, beside a side progress that marks the one in view; a comparison with the
 * first generation whose switch highlights what changed; the specs in an accordion; press quotes in a slider; what
 * is in the box, a delivery estimate by city and the warranty; the pre-order with colour, quantity and add-ons that
 * update the total, «Add to cart» into a cart drawer (quantities, remove with undo, totals, checkout and its
 * confirmation with an order number); for the sold-out colour, a «notify me» field that checks the address; the
 * questions, the footer and toasts. The reduce-motion rule stops every movement (and the counters start at their
 * final numbers then).
 * Add-ons batch 5, part B: the first screen is the identity's (ctx.hero) around the launch's own words, colours, price,
 * countdown and product (the video layout's poster plays the film); with the identity's before-and-after comparison,
 * a slider shows the first generation and Sada Pro one over the other.
 * Phase 9, batch 2: with a scroll story in the identity (site.sections.story), the case grows or turns with the scroll
 * under the first screen, or stays beside three steps (ctx.story, scenes/story.js).
 *
 * The text below is sample content of the product being designed, in both preview languages; it is not the tool's
 * own interface text (that lives in picker/i18n/). The DOM is built with createElement and textContent only; keys
 * come from the identity's button recipe through ctx.button, and the design facts through ctx.card. What the user did
 * lives in ctx.state. Styles use only the identity's CSS variables and logical properties.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      nav: ['التصميم', 'المزايا', 'المقارنة', 'المواصفات', 'الأسئلة'],
      menu: ['القائمة', 'إغلاق القائمة'],
      cartKey: 'السلة، عدد القطع: {n}',
      preorder: 'اطلبها مسبقًا',
      product: 'صدى برو',
      badge: 'جديد',
      kicker: 'سماعات لاسلكية بعزل نشط للضوضاء',
      title: 'هدوء تسمعه، وصوت تشعر به',
      lead: 'عزل للضوضاء يتكيّف مع المكان، وبطارية تكفيك أسبوع عمل كاملًا، في علبة بحجم راحة اليد.',
      colours: [
        ['إصدار الإطلاق', false],
        ['أسود ليلي', false],
        ['أبيض لؤلؤي', false],
        ['رملي', true]
      ],
      colourIs: 'اللون: {name}',
      soldOut: 'نفد',
      soldLabel: '{name}، نفد',
      price: { label: 'سعر الإطلاق', now: 899, was: 999, save: 'وفّر {money}' },
      film: 'شاهد الفيلم',
      count: {
        label: 'ينتهي سعر الإطلاق بعد',
        units: ['أيام', 'ساعات', 'دقائق', 'ثوانٍ'],
        done: 'انتهى سعر الإطلاق، والطلب المسبق ما زال متاحًا.'
      },
      ship: { day: 15, month: 'ديسمبر' },
      design: {
        kicker: 'التصميم',
        title: 'أدِرها بين يديك',
        lead: 'اسحب العلبة لتديرها، أو اخترها واستخدم الأسهم. واختر لونك فيتغيّر في الصفحة كلها.',
        turn: 'تدوير العلبة',
        hint: 'اسحب للتدوير',
        views: ['من الجانب', 'ثلاثة أرباع', 'من الأمام', 'ثلاثة أرباع من الجهة الأخرى', 'من الجانب الآخر'],
        colour: 'اختر لونك',
        soldNote: 'نفد اللون الرملي من الدفعة الأولى. اطلب تنبيهًا ونخبرك فور توفّره.',
        facts: [
          ['ألمنيوم معاد تدويره', 'علبة من ألمنيوم معاد تدويره بالكامل، بلمسة ناعمة لا تُبقي أثر البصمات.'],
          ['غطاء مغناطيسي', 'يُغلق بهدوء ويثبت في مكانه، فلا تسقط السماعتان في الحقيبة.'],
          ['شحن لاسلكي', 'ضعها على أي شاحن لاسلكي، أو اشحنها بكابل USB-C.']
        ]
      },
      // The scroll story (the identity's shape: one of the three).
      story: {
        words: { label: 'قصة المنتج', skip: 'تخطَّ العرض' },
        grow: [
          'صغيرة في اليد، كبيرة في التفاصيل',
          'علبة من ألمنيوم معاد تدويره، تحمل السماعتين وشحن أسبوع كامل، وتختفي في جيبك.'
        ],
        turnTitle: 'من كل جهة، الإتقان نفسه',
        turn: [
          ['من الجانب: حواف ملساء', 'سماكة صغيرة وحواف مدوّرة، فتنزلق في الجيب ولا تعلق.'],
          ['من الأمام: ضوء واحد يكفي', 'نظرة إلى الضوء الأمامي، وتعرف أن العلبة مشحونة.'],
          ['من الجانب الآخر: تُفتح بإصبع', 'غطاء مغناطيسي يرتفع بلمسة، ويعود إلى مكانه بهدوء.']
        ],
        stepsTitle: 'من جيبك إلى أذنك',
        steps: [
          ['تفتح العلبة', 'غطاء مغناطيسي يرتفع بإصبع واحد، والسماعتان جاهزتان قبل أن تخرجهما.'],
          ['تخرج السماعتان', 'تتصلان بجوالك وحدهما، ولا تحتاج إلى أي إعداد.'],
          ['وتنسى أنهما هناك', 'شكل يستقر في الأذن بلا ضغط، فلا يبقى إلا ما تسمعه.']
        ]
      },
      features: {
        kicker: 'المزايا',
        title: 'صُمّمت لتنساها في أذنك',
        rail: 'أقسام المزايا',
        items: [
          [
            'الصوت',
            'هدوء يتكيّف مع المكان',
            'ميكروفونات تصغي لما حولك وتلغي الضجيج قبل أن يصلك، في المكتب والطائرة والشارع.',
            45,
            'ديسيبل',
            'عزل للضوضاء'
          ],
          [
            'البطارية',
            'أسبوع عمل بشحنة واحدة',
            'ثماني ساعات في السماعتين، والعلبة تكمل الباقي. وعشر دقائق من الشحن تكفيك ثلاث ساعات.',
            36,
            'ساعة',
            'تشغيل مع العلبة'
          ],
          [
            'الراحة',
            'خفيفة حتى تنساها',
            'شكل جديد يستقر في الأذن بلا ضغط، وسدادات بثلاثة مقاسات تناسب كل أذن.',
            4.8,
            'غرام',
            'وزن السماعة الواحدة'
          ],
          [
            'المكالمات',
            'صوتك واضح حتى في الزحام',
            'ستة ميكروفونات تعزل صوتك عن الريح والضجيج، فيسمعك من تكلّمه كأنك في غرفة هادئة.',
            6,
            'ميكروفونات',
            'تلتقط صوتك وحدك'
          ]
        ]
      },
      compare: {
        kicker: 'المقارنة',
        title: 'ما الجديد مقارنة بالجيل الأول',
        models: ['صدى برو', 'صدى، الجيل الأول'],
        toggle: 'أبرز الفروق',
        better: 'أفضل',
        yes: 'نعم',
        no: 'لا',
        rows: [
          ['عزل الضوضاء', [45, 'ديسيبل'], [30, 'ديسيبل']],
          ['البطارية مع العلبة', [36, 'ساعة'], [24, 'ساعة']],
          ['وزن السماعة', [4.8, 'غرام'], [5.4, 'غرام']],
          ['الاتصال بجهازين معًا', true, true],
          ['الصوت المحيطي', true, false],
          ['الشحن اللاسلكي', true, false],
          ['التحكم باللمس', true, true],
          ['مقاومة الماء والعرق', 'IP55', 'IPX4'],
          ['البلوتوث', [5.4, ''], [5.3, '']]
        ],
        note: 'الأرقام من اختباراتنا الداخلية، وقد تختلف حسب الاستخدام.'
      },
      specs: {
        kicker: 'المواصفات',
        title: 'المواصفات التقنية',
        all: 'افتح الكل',
        none: 'أغلق الكل',
        groups: [
          [
            'الصوت',
            [
              ['المشغّل الصوتي', [11, 'ملم']],
              ['عزل الضوضاء', [45, 'ديسيبل']],
              ['الصوت المحيطي', 'مع تتبّع حركة الرأس'],
              ['وضع الإنصات', 'يتكيّف تلقائيًا مع ما حولك']
            ]
          ],
          [
            'البطارية والشحن',
            [
              ['السماعتان', [8, 'ساعات']],
              ['مع العلبة', [36, 'ساعة']],
              ['الشحن السريع', 'عشر دقائق تكفي ثلاث ساعات'],
              ['طرق الشحن', 'لاسلكي، أو بكابل USB-C']
            ]
          ],
          [
            'الاتصال',
            [
              ['البلوتوث', [5.4, '']],
              ['جهازان معًا', 'تبديل تلقائي بينهما'],
              ['المدى', [10, 'أمتار']]
            ]
          ],
          [
            'المقاس والوزن',
            [
              ['وزن السماعة', [4.8, 'غرام']],
              ['وزن العلبة', [42, 'غرامًا']],
              ['مقاومة الماء', 'IP55']
            ]
          ]
        ]
      },
      press: {
        kicker: 'قالوا عنها',
        title: 'آراء من جرّبها قبل الجميع',
        quotes: [
          ['«أفضل عزل للضوضاء جرّبناه هذا العام في هذه الفئة السعرية.»', 'مجلة تقنية اليوم', 5],
          ['«البطارية لا تكاد تنتهي، والعلبة قطعة صغيرة تحب أن تمسكها.»', 'موقع عالم الأجهزة', 4.5],
          ['«المكالمات واضحة حتى في الشارع. تفاصيل صغيرة تصنع الفرق.»', 'بودكاست الصوت', 4.5]
        ],
        slider: ['الرأي السابق', 'الرأي التالي', 'رأي {n} من {total}'],
        rating: 'التقييم {n} من {max}'
      },
      box: {
        title: 'في العلبة',
        items: ['سماعتا صدى برو', 'علبة شحن لاسلكية', 'سدادات بثلاثة مقاسات', 'كابل USB-C', 'دليل البدء السريع']
      },
      delivery: {
        title: 'التوصيل',
        label: 'التوصيل إلى',
        cities: [
          ['الرياض', 1, 2],
          ['جدة', 2, 3],
          ['الدمام', 2, 3],
          ['مكة المكرمة', 2, 4],
          ['المدينة المنورة', 3, 4],
          ['أبها', 3, 5]
        ],
        ships: 'يبدأ الشحن في {day} {month}.',
        arrives: 'يصلك بين {from} و{to} {month}.',
        free: 'التوصيل مجاني'
      },
      warranty: {
        title: 'الضمان',
        text: 'ضمان لسنتين، وإرجاع مجاني خلال أسبوعين من الاستلام.',
        more: 'أضف «عناية+» لسنة ثالثة',
        added: 'أضفنا «عناية+» إلى طلبك.'
      },
      order: {
        kicker: 'الطلب المسبق',
        title: 'احجز صدى برو من الدفعة الأولى',
        colour: 'اللون',
        qty: 'الكمية',
        less: 'إنقاص الكمية',
        more: 'زيادة الكمية',
        max: 'خمس قطع كحد أقصى لكل طلب.',
        addons: 'إضافات اختيارية',
        extras: [
          ['غطاء جلدي', 79, 'جلد طبيعي بلون العلبة'],
          ['عناية+ لسنة إضافية', 129, 'تغطي الكسر والفقد مرة واحدة']
        ],
        each: 'سعر القطعة',
        total: 'المجموع',
        split: 'أو على أربع دفعات، قيمة كل منها {money}',
        add: 'أضف إلى السلة',
        ships: 'يُشحن في {day} {month}، ولا نخصم المبلغ قبل الشحن.',
        notify: {
          title: 'نفد هذا اللون',
          text: 'اكتب بريدك ونخبرك فور توفّره من جديد.',
          label: 'بريدك الإلكتروني',
          placeholder: 'name@example.com',
          button: 'أخبرني',
          empty: 'اكتب بريدك أولًا.',
          invalid: 'هذا البريد غير صحيح، اكتبه مثل name@example.com',
          done: 'سنراسلك على {email} فور توفّر لون «{colour}».'
        }
      },
      cart: {
        title: 'سلتك',
        close: 'إغلاق السلة',
        empty: 'سلتك فارغة حتى الآن.',
        keep: 'تابع التصفح',
        remove: 'إزالة',
        removed: 'أزلنا {name} من السلة.',
        undo: 'تراجع',
        subtotal: 'المجموع الفرعي',
        shipping: 'التوصيل',
        free: 'مجاني',
        total: 'الإجمالي',
        checkout: 'إتمام الطلب',
        paying: 'جارٍ تأكيد طلبك…',
        note: 'نحجز المبلغ الآن، ولا نخصمه قبل الشحن.',
        added: 'أضفنا صدى برو إلى السلة.'
      },
      done: {
        title: 'تم تأكيد طلبك المسبق',
        number: 'رقم الطلب',
        pieces: 'عدد القطع',
        total: 'المبلغ',
        text: 'سنرسل لك رسالة قبل الشحن في {day} {month}، ولن نخصم المبلغ حتى يُشحن طلبك.',
        close: 'تم'
      },
      video: {
        title: 'صدى برو: الفيلم',
        play: 'تشغيل',
        pause: 'إيقاف مؤقت',
        mute: 'كتم الصوت',
        unmute: 'إلغاء الكتم',
        length: 84,
        chapters: ['التصميم', 'الهدوء', 'البطارية'],
        chapter: 'انتقل إلى: {name}',
        close: 'إغلاق'
      },
      faqTitle: 'أسئلة شائعة',
      faq: [
        [
          'متى يُشحن طلبي المسبق؟',
          'يبدأ شحن الدفعة الأولى في منتصف ديسمبر بترتيب الطلبات، وتصلك رسالة فيها رقم التتبّع.'
        ],
        ['هل أدفع الآن؟', 'نحجز المبلغ فقط ولا نخصمه حتى يُشحن طلبك، ويمكنك الإلغاء قبل ذلك بلا رسوم.'],
        ['هل تعمل مع هاتفي؟', 'نعم، تعمل مع أي هاتف أو حاسب فيه بلوتوث، وتطبيقنا متاح لأندرويد وآيفون.'],
        ['ماذا لو لم تناسبني؟', 'أعدها خلال أسبوعين من الاستلام واسترد المبلغ كاملًا، والإرجاع مجاني.']
      ],
      about: 'أجهزة صوت مصمّمة في الرياض.',
      columns: [
        ['المنتج', ['صدى برو', 'المقارنة', 'المواصفات']],
        ['المساعدة', ['تتبّع الطلب', 'الضمان', 'تواصل معنا']],
        ['الشركة', ['من نحن', 'المتاجر', 'الخصوصية']]
      ],
      footer: 'جميع الحقوق محفوظة 2026',
      top: 'إلى الأعلى'
    },
    en: {
      nav: ['Design', 'Features', 'Compare', 'Specs', 'FAQ'],
      menu: ['Menu', 'Close the menu'],
      cartKey: 'Cart, items: {n}',
      preorder: 'Pre-order',
      product: 'Sada Pro',
      badge: 'New',
      kicker: 'Wireless earbuds with active noise cancelling',
      title: 'Silence you can hear, sound you can feel',
      lead: 'Noise cancelling that adapts to the room and a battery that lasts a full working week, in a case the size of your palm.',
      colours: [
        ['Launch edition', false],
        ['Midnight', false],
        ['Pearl', false],
        ['Sand', true]
      ],
      colourIs: 'Colour: {name}',
      soldOut: 'Sold out',
      soldLabel: '{name}, sold out',
      price: { label: 'Launch price', now: 899, was: 999, save: 'Save {money}' },
      film: 'Watch the film',
      count: {
        label: 'The launch price ends in',
        units: ['days', 'hours', 'minutes', 'seconds'],
        done: 'The launch price has ended; pre-orders are still open.'
      },
      ship: { day: 15, month: 'December' },
      design: {
        kicker: 'Design',
        title: 'Turn it in your hands',
        lead: 'Drag the case to turn it, or select it and use the arrow keys. Pick a colour and the whole page follows.',
        turn: 'Turn the case',
        hint: 'Drag to turn',
        views: ['Side', 'Three-quarter', 'Front', 'Three-quarter, other side', 'Other side'],
        colour: 'Pick your colour',
        soldNote: 'Sand is sold out in the first batch. Ask for a note and we will tell you when it is back.',
        facts: [
          [
            'Recycled aluminium',
            'A case made entirely of recycled aluminium, with a soft finish that keeps no fingerprints.'
          ],
          ['Magnetic lid', 'It closes quietly and stays shut, so the earbuds never fall out in your bag.'],
          ['Wireless charging', 'Lay it on any wireless charger, or charge it with a USB-C cable.']
        ]
      },
      story: {
        words: { label: 'The product story', skip: 'Skip the show' },
        grow: [
          'Small in the hand, big on detail',
          'A case of recycled aluminium that carries the earbuds and a full week of charge, and disappears in your pocket.'
        ],
        turnTitle: 'The same care on every side',
        turn: [
          ['From the side: smooth edges', 'Slim, with rounded edges, so it slides into a pocket and never catches.'],
          ['From the front: one light is enough', 'A glance at the front light tells you the case is charged.'],
          [
            'From the other side: one finger opens it',
            'A magnetic lid lifts at a touch and closes again without a sound.'
          ]
        ],
        stepsTitle: 'From your pocket to your ear',
        steps: [
          [
            'Open the case',
            'A magnetic lid lifts with one finger, and the earbuds are ready before you take them out.'
          ],
          ['Take them out', 'They connect to your phone by themselves. There is nothing to set up.'],
          [
            'Forget they are there',
            'A shape that rests in the ear without pressure, so all that is left is what you hear.'
          ]
        ]
      },
      features: {
        kicker: 'Features',
        title: 'Made to be forgotten in your ear',
        rail: 'Feature sections',
        items: [
          [
            'Sound',
            'Quiet that adapts to the room',
            'Microphones listen to the world around you and cancel the noise before it reaches you: at the office, on a plane, in the street.',
            45,
            'dB',
            'of noise cancelling'
          ],
          [
            'Battery',
            'A working week on one charge',
            'Eight hours in the earbuds, and the case does the rest. Ten minutes of charging gives you three hours.',
            36,
            'hours',
            'of play with the case'
          ],
          [
            'Comfort',
            'Light enough to forget',
            'A new shape that settles in the ear without pressure, with tips in three sizes to fit every ear.',
            4.8,
            'g',
            'for each earbud'
          ],
          [
            'Calls',
            'Your voice, clear even in a crowd',
            'Six microphones keep your voice apart from wind and noise, so the other side hears you as if you were in a quiet room.',
            6,
            'microphones',
            'that pick up only your voice'
          ]
        ]
      },
      compare: {
        kicker: 'Compare',
        title: 'What is new since the first generation',
        models: ['Sada Pro', 'Sada, first generation'],
        toggle: 'Highlight the differences',
        better: 'Better',
        yes: 'Yes',
        no: 'No',
        rows: [
          ['Noise cancelling', [45, 'dB'], [30, 'dB']],
          ['Battery with the case', [36, 'hours'], [24, 'hours']],
          ['Earbud weight', [4.8, 'g'], [5.4, 'g']],
          ['Two devices at once', true, true],
          ['Spatial audio', true, false],
          ['Wireless charging', true, false],
          ['Touch controls', true, true],
          ['Water and sweat resistance', 'IP55', 'IPX4'],
          ['Bluetooth', [5.4, ''], [5.3, '']]
        ],
        note: 'Figures from our own lab tests; they may vary with use.'
      },
      specs: {
        kicker: 'Specs',
        title: 'Technical specifications',
        all: 'Open all',
        none: 'Close all',
        groups: [
          [
            'Sound',
            [
              ['Driver', [11, 'mm']],
              ['Noise cancelling', [45, 'dB']],
              ['Spatial audio', 'With head tracking'],
              ['Listening mode', 'Adapts by itself to what is around you']
            ]
          ],
          [
            'Battery and charging',
            [
              ['Earbuds', [8, 'hours']],
              ['With the case', [36, 'hours']],
              ['Fast charging', 'Ten minutes give three hours'],
              ['Charging', 'Wireless, or with a USB-C cable']
            ]
          ],
          [
            'Connection',
            [
              ['Bluetooth', [5.4, '']],
              ['Two devices', 'Switches between them by itself'],
              ['Range', [10, 'metres']]
            ]
          ],
          [
            'Size and weight',
            [
              ['Earbud weight', [4.8, 'g']],
              ['Case weight', [42, 'g']],
              ['Water resistance', 'IP55']
            ]
          ]
        ]
      },
      press: {
        kicker: 'What they say',
        title: 'From the people who tried it first',
        quotes: [
          ['“The best noise cancelling we tried this year at this price.”', 'Tech Today magazine', 5],
          ['“The battery barely ends, and the case is a small object you love to hold.”', 'Gadget World', 4.5],
          ['“Calls are clear even in the street. Small details make the difference.”', 'The Sound podcast', 4.5]
        ],
        slider: ['Previous quote', 'Next quote', 'Quote {n} of {total}'],
        rating: 'Rated {n} out of {max}'
      },
      box: {
        title: 'In the box',
        items: ['Sada Pro earbuds', 'Wireless charging case', 'Tips in three sizes', 'USB-C cable', 'Quick start guide']
      },
      delivery: {
        title: 'Delivery',
        label: 'Deliver to',
        cities: [
          ['Riyadh', 1, 2],
          ['Jeddah', 2, 3],
          ['Dammam', 2, 3],
          ['Makkah', 2, 4],
          ['Madinah', 3, 4],
          ['Abha', 3, 5]
        ],
        ships: 'Shipping starts on {day} {month}.',
        arrives: 'Arrives between {from} and {to} {month}.',
        free: 'Free delivery'
      },
      warranty: {
        title: 'Warranty',
        text: 'A two-year warranty, and free returns within two weeks of delivery.',
        more: 'Add Care+ for a third year',
        added: 'Care+ is added to your order.'
      },
      order: {
        kicker: 'Pre-order',
        title: 'Reserve Sada Pro from the first batch',
        colour: 'Colour',
        qty: 'Quantity',
        less: 'Fewer',
        more: 'More',
        max: 'Up to five per order.',
        addons: 'Optional add-ons',
        extras: [
          ['Leather cover', 79, 'Real leather in the colour of the case'],
          ['Care+ for one more year', 129, 'Covers one break or loss']
        ],
        each: 'Price each',
        total: 'Total',
        split: 'or four payments of {money}',
        add: 'Add to cart',
        ships: 'Ships on {day} {month}; nothing is charged before it ships.',
        notify: {
          title: 'This colour is sold out',
          text: 'Leave your email and we will tell you as soon as it is back.',
          label: 'Your email',
          placeholder: 'name@example.com',
          button: 'Notify me',
          empty: 'Type your email first.',
          invalid: 'This email does not look right; write it like name@example.com',
          done: 'We will write to {email} as soon as {colour} is back.'
        }
      },
      cart: {
        title: 'Your cart',
        close: 'Close the cart',
        empty: 'Your cart is empty for now.',
        keep: 'Keep browsing',
        remove: 'Remove',
        removed: '{name} is out of the cart.',
        undo: 'Undo',
        subtotal: 'Subtotal',
        shipping: 'Delivery',
        free: 'Free',
        total: 'Total',
        checkout: 'Check out',
        paying: 'Confirming your order…',
        note: 'We hold the amount now and charge nothing before shipping.',
        added: 'Sada Pro is in your cart.'
      },
      done: {
        title: 'Your pre-order is confirmed',
        number: 'Order number',
        pieces: 'Items',
        total: 'Amount',
        text: 'We will write to you before shipping on {day} {month}, and nothing is charged until your order ships.',
        close: 'Done'
      },
      video: {
        title: 'Sada Pro: the film',
        play: 'Play',
        pause: 'Pause',
        mute: 'Mute',
        unmute: 'Unmute',
        length: 84,
        chapters: ['Design', 'Quiet', 'Battery'],
        chapter: 'Go to: {name}',
        close: 'Close'
      },
      faqTitle: 'Common questions',
      faq: [
        [
          'When does my pre-order ship?',
          'The first batch ships in mid-December in the order the orders came, and you get a message with the tracking number.'
        ],
        [
          'Do I pay now?',
          'We only hold the amount and charge it when your order ships. You can cancel before that at no cost.'
        ],
        [
          'Does it work with my phone?',
          'Yes. It works with any phone or computer with Bluetooth, and our app is on Android and iPhone.'
        ],
        [
          'What if it does not suit me?',
          'Send it back within two weeks of delivery for a full refund. Returns are free.'
        ]
      ],
      about: 'Sound devices designed in Riyadh.',
      columns: [
        ['Product', ['Sada Pro', 'Compare', 'Specs']],
        ['Help', ['Track an order', 'Warranty', 'Contact us']],
        ['Company', ['About us', 'Stores', 'Privacy']]
      ],
      footer: 'All rights reserved 2026',
      top: 'Back to top'
    }
  };

  var SECTIONS = ['design', 'features', 'compare', 'specs', 'faq'];
  var ANGLES = [-58, -30, 0, 30, 58]; // the turns of the case, in degrees, for the «drag to turn» view
  var DEPTH = 14; // the layers that give the case its thickness
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var COUNTDOWN = ((2 * 24 + 14) * 3600 + 32 * 60 + 10) * 1000; // how long the launch price lasts from the first visit
  var ORDER = 48213; // the first order number
  var MAX = 5; // pieces per line
  var CYCLE = 6000; // the float and the light sweep, in milliseconds

  function start() {
    return {
      nav: -1,
      drawer: false,
      cart: false,
      dialog: null, // 'video' | 'done'
      opener: null,
      focus: null, // a key to focus once the next drawing is on screen
      colour: 0,
      tint: 0, // the colour the drawings show now (it moves to `colour` softly)
      angle: 1,
      playing: false,
      at: 0,
      tick: 0,
      muted: false,
      feature: 0,
      diff: false,
      specs: [true, false, false, false],
      faq: [true, false, false, false],
      quote: 0,
      city: 0,
      qty: 1,
      addons: [false, false],
      items: [], // { id, colour, qty, addons: [case, care] }
      nextId: 1,
      removed: null, // { item, index } for «Undo»
      removedId: 0,
      paying: false,
      orders: 0,
      order: null, // { n, pieces, total } of the last confirmed order
      notify: { email: '', status: null, colour: -1 },
      seen: {}, // the parts that came in while scrolling
      introAt: 0,
      launch: Date.now() + COUNTDOWN,
      toast: null,
      toastId: 0
    };
  }

  var CSS = [
    ':where(.lc-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.lc-b):disabled { cursor: default; opacity: 0.45; }',
    '@keyframes lc-fade { from { opacity: 0; } }',
    '@keyframes lc-rise { from { opacity: 0; transform: translateY(var(--motion-distance, 0.75rem)) scale(0.98); } }',
    '@keyframes lc-pop { from { opacity: 0; transform: scale(0.9); } }',
    '@keyframes lc-word { from { transform: translateY(var(--motion-distance, 0.45em)); } }',
    '@keyframes lc-from-neg { from { transform: translateX(-100%); } }',
    '@keyframes lc-from-pos { from { transform: translateX(100%); } }',
    '@keyframes lc-spin { to { transform: rotate(360deg); } }',
    '@keyframes lc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-0.7em); } }',
    '@keyframes lc-floor { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.85); opacity: 0.65; } }',
    '@keyframes lc-sweep { 0%, 22% { background-position: 100% 0; } 62%, 100% { background-position: 0% 0; } }',
    '@keyframes lc-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }',
    '@keyframes lc-eq { from { transform: scaleY(0.18); } to { transform: scaleY(1); } }',
    '@keyframes lc-ring { from { transform: scale(0.3); opacity: 0.9; } to { transform: scale(1); opacity: 0; } }',
    '.lc-launch { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.lc-launch [hidden], .sc-layer [hidden] { display: none !important; }',
    '.lc-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    // Small keys hold the icon alone: the identity's icon frame (a circle, a square) is not drawn inside them.
    '.lc-reset .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',

    // ---------- The product drawing: a charging case in 3D (stacked layers), two earbuds, light and shadow ----------
    '.lc-tone { transition: color var(--motion-duration-slow, 0.45s) var(--motion-ease-standard, ease-out); }',
    '.lc-tone[data-tone="0"] { color: var(--color-primary-600); }',
    '.lc-tone[data-tone="1"] { color: var(--color-neutral-900); }',
    '.lc-tone[data-tone="2"] { color: var(--color-neutral-50); }',
    '.lc-tone[data-tone="3"] { color: color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-100)); }',
    '.lc-prod { position: relative; display: block; inline-size: 16em; max-inline-size: 100%; block-size: 12.5em; margin-inline: auto; pointer-events: none; }',
    '.lc-prod > span { position: absolute; display: block; }',
    '.lc-glow { inset: 4% 6%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, currentColor 42%, transparent), transparent); }',
    '.lc-floor { inset-block-end: 0.9em; inset-inline: 0; margin-inline: auto; inline-size: 11.5em; block-size: 1.5em; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-neutral-950) 38%, transparent), transparent); }',
    '.lc-float { inset: 0; margin: auto; inline-size: 11em; block-size: 8.2em; perspective: 34em; }',
    '.lc-obj { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform var(--motion-duration-slow, 0.45s) var(--motion-ease-standard, cubic-bezier(0.2, 0.7, 0.2, 1)); }',
    '.lc-obj > span { position: absolute; inset: 0; border-radius: 30% / 40%; }',
    '.lc-slab { background-color: color-mix(in srgb, currentColor 80%, var(--color-neutral-950)); background-image: linear-gradient(180deg, color-mix(in srgb, var(--color-neutral-50) 26%, transparent), transparent 40%, color-mix(in srgb, var(--color-neutral-950) 26%, transparent)); }',
    '.lc-face { overflow: hidden; background-color: currentColor; background-image: radial-gradient(85% 70% at 30% 16%, color-mix(in srgb, var(--color-neutral-50) 58%, transparent), transparent 62%), linear-gradient(180deg, transparent 42%, color-mix(in srgb, var(--color-neutral-950) 26%, transparent)); box-shadow: inset 0 0 0 0.06em color-mix(in srgb, var(--color-neutral-50) 22%, transparent), inset 0 -0.6em 1.1em color-mix(in srgb, var(--color-neutral-950) 16%, transparent); }',
    '.lc-face > span { position: absolute; display: block; }',
    '.lc-seam { inset-inline: 0; inset-block-start: 31%; block-size: 0.09em; background: color-mix(in srgb, currentColor 45%, var(--color-neutral-950)); box-shadow: 0 0.07em 0 color-mix(in srgb, var(--color-neutral-50) 40%, transparent); }',
    '.lc-led { inset-block-start: 52%; inset-inline: 0; margin-inline: auto; inline-size: 0.42em; block-size: 0.42em; border-radius: 50%; background: var(--color-success); box-shadow: 0 0 0.5em 0.12em color-mix(in srgb, var(--color-success) 65%, transparent); animation: lc-pulse 2.4s ease-in-out var(--hw-loops, infinite); }',
    '.lc-mark { inset-block-end: 13%; inset-inline: 0; margin-inline: auto; inline-size: 1.25em; block-size: 1.25em; border-radius: 50%; border: 0.11em solid color-mix(in srgb, currentColor 72%, var(--color-neutral-950)); box-shadow: 0.04em 0.05em 0 color-mix(in srgb, var(--color-neutral-50) 35%, transparent); opacity: 0.7; }',
    '.lc-sheen { inset: 0; background-image: linear-gradient(110deg, transparent 42%, color-mix(in srgb, var(--color-neutral-50) 52%, transparent) 50%, transparent 58%); background-size: 300% 100%; background-repeat: no-repeat; background-position: 100% 0; animation: lc-sweep 6s ease-in-out var(--hw-loops, infinite); }',
    '.lc-bud { inline-size: 3.4em; block-size: 6.8em; }',
    '.lc-bud-in { position: absolute; inset: 0; transform: rotate(-22deg); }',
    '.lc-bud[data-side="b"] .lc-bud-in { transform: scaleX(-1) rotate(-22deg); }',
    '.lc-bud-in > span { position: absolute; display: block; }',
    '.lc-bud-stem { inset-block-start: 2.2em; inset-inline-start: 1.85em; inline-size: 1.15em; block-size: 4.3em; border-radius: 0.6em; background-color: currentColor; background-image: linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 48%, transparent), transparent 45%, color-mix(in srgb, var(--color-neutral-950) 30%, transparent)); box-shadow: 0 0.4em 0.8em color-mix(in srgb, var(--color-neutral-950) 16%, transparent); }',
    '.lc-bud-head { inset-block-start: 0; inset-inline-start: 0; inline-size: 3.4em; block-size: 3.2em; border-radius: 50%; background-color: currentColor; background-image: radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--color-neutral-50) 70%, transparent), transparent 42%), radial-gradient(circle at 50% 50%, transparent 46%, color-mix(in srgb, var(--color-neutral-950) 32%, transparent)); box-shadow: 0 0.6em 1.2em color-mix(in srgb, var(--color-neutral-950) 22%, transparent); }',
    '.lc-bud-tip { inset-block-start: 0.85em; inset-inline-start: -0.55em; inline-size: 1.7em; block-size: 1.6em; border-radius: 50%; background-color: color-mix(in srgb, currentColor 22%, var(--color-neutral-700)); background-image: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--color-neutral-50) 32%, transparent), transparent 55%); }',
    '.lc-bud-mesh { inset-block-start: 0.7em; inset-inline-start: 1.9em; inline-size: 0.9em; block-size: 0.5em; border-radius: 50%; background: color-mix(in srgb, currentColor 40%, var(--color-neutral-950)); opacity: 0.6; }',
    '.lc-bud-mic { inset-block-start: 6.05em; inset-inline-start: 2.1em; inline-size: 0.65em; block-size: 0.3em; border-radius: 0.2em; background: color-mix(in srgb, currentColor 35%, var(--color-neutral-950)); }',
    // It floats (and its shadow breathes) where it is the hero, the film's subject or a feature's picture.
    '.lc-prod[data-float="true"] .lc-float, .lc-prod[data-float="true"] .lc-bud, .lc-solo .lc-bud { animation: lc-float 6s ease-in-out var(--hw-loops, infinite); }',
    '.lc-prod[data-float="true"] .lc-floor { animation: lc-floor 6s ease-in-out var(--hw-loops, infinite); }',
    // The sizes.
    '.lc-prod[data-size="hero"] { inline-size: 25em; block-size: 18em; font-size: clamp(0.6rem, 3.5cqi, 1.05rem); }',
    '.lc-prod[data-size="hero"] .lc-float { margin-block: auto 0; inset-block: auto 2.6em; }',
    '.lc-prod[data-size="hero"] .lc-floor { inset-block-end: 1.3em; }',
    '.lc-prod[data-size="hero"] .lc-bud[data-side="a"] { inset-block-start: 0.8em; inset-inline-start: 5.4em; }',
    '.lc-prod[data-size="hero"] .lc-bud[data-side="b"] { inset-block-start: 0.2em; inset-inline-end: 5.4em; }',
    '.lc-prod[data-size="view"] { inline-size: 17em; block-size: 13em; font-size: clamp(0.6rem, 3.3cqi, 1.15rem); }',
    '.lc-prod[data-size="order"] { inline-size: 16em; block-size: 12em; font-size: clamp(0.55rem, 2.8cqi, 1rem); }',
    '.lc-prod[data-size="film"] { inline-size: 16em; block-size: 12em; font-size: clamp(0.42rem, min(2.6cqi, calc(var(--sc-view) / 30)), 1.25rem); }',
    '.lc-prod[data-size="story"] { inline-size: 17em; block-size: 14em; font-size: clamp(0.9rem, min(4.2cqi, calc(var(--sc-view) / 21)), 2.2rem); }',
    '.lc-prod[data-size="story"] .lc-float { block-size: 9em; inline-size: 12em; }',
    '.hw-story .lc-prod[data-size="hero"] { font-size: clamp(0.6rem, 2.1cqi, 1.15rem); }',
    '.hw-story .lc-solo { font-size: clamp(1.5rem, 3.4cqi, 2.4rem); }',
    '.lc-prod[data-size="thumb"] { inline-size: 13em; block-size: 10.5em; font-size: 0.3rem; }',
    '.lc-solo { position: relative; display: block; inline-size: 5em; block-size: 7.6em; font-size: clamp(1.1rem, 5cqi, 1.7rem); }',
    '.lc-solo .lc-bud { position: absolute; inset: 0; margin: auto; }',

    // ---------- The header ----------
    '.lc-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.lc-logo { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.lc-mk { flex: none; inline-size: 1.3rem; block-size: 1.3rem; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--color-primary-300), var(--color-primary-700)); box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--color-background) 35%, transparent); }',
    '.hw-header-actions .hw-btn { font-size: var(--sc-small); }',
    '.lc-round { position: relative; display: grid; place-items: center; flex: none; inline-size: 2.5rem; block-size: 2.5rem; color: var(--color-on-surface); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.lc-round:hover { background: var(--color-surface); }',
    '.lc-round:active { transform: scale(0.95); }',
    '.lc-bag { position: relative; display: block; inline-size: 1.05rem; block-size: 0.9rem; margin-block-start: 0.3rem; border: 2px solid currentColor; border-radius: 2px 2px 5px 5px; }',
    '.lc-bag::before { content: ""; position: absolute; inset-inline: 0.16rem; inset-block-start: -0.5rem; block-size: 0.5rem; border: 2px solid currentColor; border-block-end: 0; border-radius: 0.5rem 0.5rem 0 0; }',
    '.lc-n { position: absolute; inset-block-start: -0.3rem; inset-inline-end: -0.3rem; display: grid; place-items: center; min-inline-size: 1.25rem; block-size: 1.25rem; padding-inline: 0.25rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-family: var(--font-numerals); font-size: 0.7rem; font-weight: 700; line-height: 1; animation: lc-pop var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',

    // ---------- The page, its sections and their heads ----------
    '.lc-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); inline-size: 100%; max-inline-size: 76rem; margin-inline: auto; padding-block: var(--space-5) var(--space-5); padding-inline: var(--space-5); }',
    '.lc-section { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); }',
    '.lc-anchor { position: absolute; inset-block-start: -5.5rem; }',
    '.lc-head { display: grid; gap: var(--space-2); justify-items: center; max-inline-size: 40rem; margin-inline: auto; text-align: center; }',
    '.lc-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.lc-head h2 { margin: 0; font-family: var(--font-heading); font-size: calc(var(--sc-h2) * 1.15); line-height: 1.25; overflow-wrap: anywhere; }',
    '.lc-head p { margin: 0; color: var(--color-muted-text); }',
    '.lc-rv { transition: opacity var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out), transform var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out); }',
    '.lc-rv[data-in="false"] { opacity: 0; transform: translateY(var(--hw-rise, 1.5rem)); }',

    // ---------- The hero ----------
    // The first screen is the identity's (ctx.hero): the launch styles its own parts in it.
    '.lc-page > .hw-hero .hw-hero-in { padding-block: var(--space-3); }',
    '.lc-ba-art { display: grid; place-items: center; overflow: hidden; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)), var(--color-surface)); }',
    '.lc-ba-art[data-tone="1"] { background: var(--color-surface); }',
    '.lc-section > .hw-sec { padding-block: var(--space-4) 0; }',
    '.lc-hero-buy { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); justify-items: start; }',
    '.lc-badge { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.lc-badge b { padding-inline: var(--space-2); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); }',
    '.lc-title { margin: 0; font-family: var(--font-heading); font-size: calc(var(--sc-h1) * 1.3); line-height: 1.15; color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.lc-title > span { display: inline-block; }',
    '.lc-title[data-intro="true"] > span { animation: lc-word var(--motion-duration-slow, 0.45s) var(--motion-ease-enter, ease-out) both; }',
    '.lc-swatches { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.lc-sw { position: relative; display: grid; place-items: center; flex: none; inline-size: 2.3rem; block-size: 2.3rem; border-radius: 50%; border: 2px solid transparent; transition: border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.lc-sw:hover { transform: scale(1.06); }',
    '.lc-sw[aria-pressed="true"] { border-color: var(--color-on-surface); }',
    '.lc-dot { display: block; inline-size: 1.6rem; block-size: 1.6rem; border-radius: 50%; background-color: currentColor; background-image: radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--color-neutral-50) 55%, transparent), transparent 55%); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 24%, transparent); }',
    '.lc-sw[data-sold="true"]::after { content: ""; position: absolute; inline-size: 72%; block-size: 2px; border-radius: 1px; background: var(--color-muted-text); transform: rotate(-45deg); }',
    '.lc-picked { font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.lc-picked strong { color: var(--color-on-surface); }',
    '.lc-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-3); margin-block-start: var(--space-1); }',
    '.lc-price > strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.lc-price > span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-price s { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.lc-tag { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.lc-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.lc-tag[data-tone="accent"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.lc-tag[data-tone="muted"] { color: var(--color-muted-text); background: var(--color-surface); }',
    '.lc-film { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-on-surface); font-weight: 700; }',
    '.lc-film > span:first-child { display: grid; place-items: center; inline-size: 2.4rem; block-size: 2.4rem; border-radius: 50%; color: var(--color-on-primary); background: var(--color-on-surface); transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.lc-film:hover > span:first-child { transform: scale(1.08); }',
    '.lc-film .hw-icon { color: var(--color-background); }',
    '.lc-count { display: grid; gap: var(--space-2); margin-block-start: var(--space-2); }',
    '.lc-count > span { font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.lc-clock { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.lc-unit { display: grid; justify-items: center; min-inline-size: 3.7rem; padding-block: var(--space-2); padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }',
    '.lc-unit strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.lc-unit small { font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.lc-hero-art { position: relative; display: grid; place-items: center; min-inline-size: 0; padding-block: var(--space-4); padding-inline: var(--space-2); border-radius: calc(var(--radius-lg) * 2); background: radial-gradient(120% 90% at 50% 25%, color-mix(in srgb, var(--color-primary) 9%, var(--color-surface)), var(--color-background) 72%); overflow: hidden; }',
    '.lc-hero-art[data-intro="true"] > .lc-prod { animation: hw-settle var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out) both; }',
    '.lc-hero-art > .lc-picked { position: absolute; inset-block-end: var(--space-3); inset-inline-start: var(--space-4); }',

    // ---------- Design: the turning view, the colours, the facts ----------
    '.lc-design { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: center; }',
    '.lc-viewer { display: grid; gap: var(--space-3); justify-items: center; }',
    '.lc-turn { position: relative; display: grid; place-items: center; inline-size: 100%; padding-block: var(--space-5) var(--space-3); border-radius: calc(var(--radius-lg) * 2); background: radial-gradient(110% 80% at 50% 30%, var(--color-surface), var(--color-background) 75%); border: 1px solid var(--color-border); cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; transition: border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-turn:hover { border-color: var(--color-control-border); }',
    '.lc-turn[data-drag="true"] { cursor: grabbing; }',
    '.lc-hint { display: inline-flex; align-items: center; gap: var(--space-2); margin-block-start: var(--space-2); padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-full); font-size: var(--sc-small); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-border); }',
    '.lc-hint > .hw-icon:first-child { transform: rotate(180deg); }',
    '.lc-angles { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }',
    '.lc-angles > button { inline-size: 0.65rem; block-size: 0.65rem; border-radius: var(--radius-full); background: var(--color-border); transition: inline-size var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-angles > button[aria-pressed="true"] { inline-size: 1.7rem; background: var(--color-primary); }',
    '.lc-picker { display: grid; gap: var(--space-3); align-content: center; }',
    '.lc-picker h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.lc-chips { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); gap: var(--space-2); }',
    '.lc-chip { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-2) var(--space-3); text-align: start; border: 1px solid var(--color-border); border-radius: var(--radius-full); transition: border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-chip:hover { background: var(--color-surface); }',
    '.lc-chip[aria-pressed="true"] { border-color: var(--color-on-surface); box-shadow: inset 0 0 0 1px var(--color-on-surface); }',
    '.lc-chip > span:nth-child(2) { flex: 1; min-inline-size: 0; font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.lc-chip .lc-dot { flex: none; inline-size: 1.4rem; block-size: 1.4rem; }',
    '.lc-note { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-facts { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); }',
    '.lc-facts > * { transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.lc-facts > *:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); box-shadow: var(--shadow-md); }',

    // ---------- Features: the side progress and the sections that come in ----------
    '.lc-feat-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); }',
    '.lc-rail { display: none; position: sticky; inset-block-start: 6rem; align-self: start; gap: var(--space-1); padding-inline-start: var(--space-3); border-inline-start: 2px solid var(--color-border); }',
    '.lc-rail > button { position: relative; padding-block: var(--space-2); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); text-align: start; border-radius: var(--radius-sm); transition: color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-rail > button:hover { color: var(--color-on-surface); }',
    '.lc-rail > button::before { content: ""; position: absolute; inset-inline-start: calc(-1 * var(--space-3) - 2px); inset-block: 0; inline-size: 2px; background: var(--color-primary); transform: scaleY(0); transition: transform var(--motion-duration-slow, 0.3s) var(--motion-ease-standard, ease-out); }',
    '.lc-rail > button[aria-current="true"] { color: var(--color-on-surface); font-weight: 700; }',
    '.lc-rail > button[aria-current="true"]::before { transform: scaleY(1); }',
    '.lc-feats { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); }',
    '.lc-feat { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: center; }',
    '.lc-feat-text { display: grid; gap: var(--space-2); align-content: center; }',
    '.lc-feat h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.lc-feat p { margin: 0; color: var(--color-muted-text); }',
    '.lc-stat { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); margin-block-start: var(--space-2); }',
    '.lc-big { font-family: var(--font-numerals); font-size: calc(var(--sc-h1) * 1.45); line-height: 1.05; font-variant-numeric: tabular-nums; color: var(--color-accent-text); }',
    '.lc-stat > span { font-size: var(--sc-h3); font-weight: 700; }',
    '.lc-stat > small { flex-basis: 100%; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-visual { position: relative; display: grid; place-items: center; min-block-size: 15rem; overflow: hidden; border-radius: calc(var(--radius-lg) * 2); background: radial-gradient(100% 80% at 50% 20%, color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)), var(--color-surface)); }',
    '.lc-eq { display: flex; align-items: flex-end; gap: 5px; block-size: 8rem; }',
    '.lc-eq > span { inline-size: 8px; block-size: 100%; border-radius: 4px; background: linear-gradient(0deg, var(--color-primary), var(--color-secondary)); transform-origin: 50% 100%; animation: lc-eq 1.1s ease-in-out var(--hw-loops, infinite) alternate; }',
    '.lc-batt { position: relative; inline-size: min(15rem, 76%); block-size: 5.4rem; padding: 6px; border: 3px solid var(--color-control-border); border-radius: 1.2rem; }',
    '.lc-batt::after { content: ""; position: absolute; inset-inline-end: -11px; inset-block: 0; margin-block: auto; inline-size: 7px; block-size: 38%; border-start-end-radius: 4px; border-end-end-radius: 4px; background: var(--color-control-border); }',
    '.lc-batt > span { display: block; block-size: 100%; inline-size: 92%; border-radius: 0.8rem; background: var(--color-success); box-shadow: inset 0 -0.6rem 1rem color-mix(in srgb, var(--color-neutral-950) 15%, transparent); transition: inline-size var(--motion-draw, 1.2s) var(--motion-ease-standard, cubic-bezier(0.2, 0.7, 0.2, 1)) 0.2s; }',
    '.lc-feat[data-in="false"] .lc-batt > span { inline-size: 6%; }',
    '.lc-rings { position: relative; display: grid; place-items: center; inline-size: 11rem; block-size: 11rem; }',
    '.lc-rings > span { position: absolute; inset: 0; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--color-primary) 55%, transparent); animation: lc-ring 2.4s ease-out var(--hw-loops, infinite); }',
    '.lc-rings > b { inline-size: 3.2rem; block-size: 3.2rem; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--color-primary-300), var(--color-primary-700)); box-shadow: 0 0 0 0.5rem color-mix(in srgb, var(--color-primary) 16%, transparent); }',

    // ---------- Compare ----------
    '.lc-compare { display: grid; gap: var(--space-4); inline-size: 100%; max-inline-size: 52rem; margin-inline: auto; }',
    '.lc-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.lc-toggle { display: inline-flex; align-items: center; gap: var(--space-3); font-weight: 700; font-size: var(--sc-small); }',
    '.lc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.lc-toggle[aria-checked="true"] .lc-switch { background: var(--color-primary); }',
    '.lc-toggle[aria-checked="true"] .lc-switch::after { inset-inline-start: calc(100% - 1.3em); }',
    '.lc-table { inline-size: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: var(--sc-small); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }',
    '.lc-table th, .lc-table td { padding-block: var(--space-3); padding-inline: var(--space-3); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; transition: background-color var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease), opacity var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease); }',
    '.lc-table tbody tr:last-child > * { border-block-end: 0; }',
    '.lc-table thead th { font-family: var(--font-heading); font-size: var(--sc-body); background: var(--color-surface); }',
    '.lc-table thead th:first-child { inline-size: 38%; }',
    '.lc-table tbody th { font-weight: 400; color: var(--color-muted-text); }',
    '.lc-table td > span { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); }',
    '.lc-table td .hw-icon { color: var(--color-success); }',
    '.lc-table tr[data-hl="true"] > * { background: color-mix(in srgb, var(--color-primary) 9%, var(--color-background)); }',
    '.lc-table tr[data-hl="true"] > td:nth-child(2) { color: var(--color-accent-text); font-weight: 700; }',
    '.lc-table[data-diff="true"] tbody tr:not([data-hl="true"]) > * { opacity: 0.5; }',
    '.lc-table .lc-tag { animation: lc-pop var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',

    // ---------- Specs and questions (both open and close) ----------
    '.lc-acc { display: grid; gap: var(--space-2); inline-size: 100%; max-inline-size: 52rem; margin-inline: auto; }',
    '.lc-acc-tools { display: flex; justify-content: flex-end; }',
    '.lc-more { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); text-decoration: underline; text-underline-offset: 3px; }',
    '.lc-q { display: grid; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-q[data-open="true"] { background: var(--color-surface); }',
    '.lc-q h3 { margin: 0; font-size: inherit; }',
    '.lc-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-4); font-weight: 700; text-align: start; border-radius: inherit; }',
    '.lc-q-head:hover { color: var(--color-accent-text); }',
    '.lc-q-head .hw-icon { color: var(--color-accent-text); transform: rotate(90deg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.scene[dir="rtl"] .lc-q-head .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.lc-q-head[aria-expanded="true"] .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .lc-q-head[aria-expanded="true"] .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.lc-q > p { margin: 0; padding-inline: var(--space-4); padding-block-end: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); animation: lc-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.lc-q > dl { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding-inline: var(--space-4); padding-block-end: var(--space-2); animation: lc-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.lc-q > dl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: var(--space-3); padding-block: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.lc-q dt { color: var(--color-muted-text); }',
    '.lc-q dd { margin: 0; font-weight: 700; overflow-wrap: anywhere; }',

    // ---------- Press quotes ----------
    '.lc-quote { display: grid; gap: var(--space-3); justify-items: center; inline-size: 100%; max-inline-size: 44rem; margin: 0; margin-inline: auto; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; border-radius: calc(var(--radius-lg) * 2); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); }',
    '.lc-quote blockquote { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.6; animation: lc-fade var(--motion-duration-slow, 0.35s) var(--motion-ease-enter, ease-out); }',
    '.lc-quote figcaption { font-weight: 700; font-size: var(--sc-small); }',
    '.lc-stars { display: flex; gap: 3px; }',
    '.lc-stars > span { inline-size: 1.05rem; block-size: 1.05rem; background: var(--color-warning); clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }',
    '.lc-stars > span[data-half="true"] { background: linear-gradient(90deg, var(--color-warning) 50%, var(--color-border) 50%); }',
    '.scene[dir="rtl"] .lc-stars > span[data-half="true"] { background: linear-gradient(270deg, var(--color-warning) 50%, var(--color-border) 50%); }',
    '.lc-slider { display: flex; align-items: center; justify-content: center; gap: var(--space-3); }',
    '.lc-back .hw-icon { transform: rotate(180deg); }',
    '.lc-dots { display: flex; gap: var(--space-2); }',
    '.lc-dots > button { inline-size: 0.6rem; block-size: 0.6rem; border-radius: var(--radius-full); background: var(--color-border); transition: inline-size var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-dots > button[aria-current="true"] { inline-size: 1.6rem; background: var(--color-primary); }',

    // ---------- In the box, delivery, warranty ----------
    '.lc-info { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); }',
    '.lc-panel { display: grid; grid-auto-rows: max-content; gap: var(--space-3); padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); transition: box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out), transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.lc-panel:hover { box-shadow: var(--shadow-md); transform: translateY(calc(var(--motion-lift, 2px) * -1)); }',
    '.lc-panel > .lc-tag { justify-self: start; }',
    '.lc-panel h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.lc-panel p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-panel ul { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.lc-panel li { display: flex; align-items: center; gap: var(--space-2); }',
    '.lc-panel li .hw-icon { color: var(--color-success); }',
    '.lc-field { display: grid; gap: var(--space-1); text-align: start; }',
    '.lc-field > label, .lc-label { font-weight: 700; font-size: var(--sc-small); }',
    '.lc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.lc-input::placeholder { color: var(--color-muted-text); }',
    '.lc-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.lc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.lc-eta { display: grid; gap: var(--space-1); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); font-size: var(--sc-small); animation: lc-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.lc-eta strong { font-size: var(--sc-body); }',
    '.lc-shield { position: relative; display: grid; place-items: center; inline-size: 2.6rem; block-size: 3rem; color: var(--color-on-primary); background: var(--color-primary); clip-path: polygon(50% 0%, 100% 16%, 100% 52%, 50% 100%, 0% 52%, 0% 16%); }',
    '.lc-shield .hw-icon { inline-size: 1.2em; block-size: 1.2em; padding: 0; background: none; border: 0; border-radius: 0; }',

    // ---------- The pre-order ----------
    '.lc-order { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; padding: var(--space-5); border: 1px solid var(--color-border); border-radius: calc(var(--radius-lg) * 2); background: var(--color-background); box-shadow: var(--shadow-md); }',
    '.lc-order-art { position: sticky; inset-block-start: 6rem; display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-5); border-radius: calc(var(--radius-lg) * 1.5); background: radial-gradient(100% 80% at 50% 30%, var(--color-surface), var(--color-background)); }',
    '.lc-order-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.lc-order-panel h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.lc-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.lc-stepper { display: inline-flex; align-items: center; gap: var(--space-1); padding: 3px; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.lc-stepper > button { display: grid; place-items: center; inline-size: 2.2rem; block-size: 2.2rem; border-radius: 50%; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.lc-stepper > button:hover:not(:disabled) { background: var(--color-surface); }',
    '.lc-stepper > span { min-inline-size: 2em; text-align: center; font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.lc-stepper[data-small="true"] > button { inline-size: 1.8rem; block-size: 1.8rem; }',
    '.lc-minus { display: block; inline-size: 0.8em; block-size: 2px; border-radius: 1px; background: currentColor; }',
    '.lc-addons { display: grid; gap: var(--space-2); }',
    '.lc-addon { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); cursor: pointer; transition: border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-addon[data-on="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.lc-addon input { flex: none; inline-size: 1.15rem; block-size: 1.15rem; margin: 0; margin-block-start: 0.2em; accent-color: var(--color-primary); }',
    '.lc-addon > span { display: grid; flex: 1; min-inline-size: 0; font-size: var(--sc-small); }',
    '.lc-addon small { color: var(--color-muted-text); }',
    '.lc-addon > b { font-family: var(--font-numerals); font-size: var(--sc-small); white-space: nowrap; }',
    '.lc-total { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }',
    '.lc-total strong { font-family: var(--font-numerals); font-size: var(--sc-h2); font-variant-numeric: tabular-nums; }',
    '.lc-total small { flex-basis: 100%; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-order-panel .hw-btn { inline-size: 100%; }',
    '.lc-notify { display: grid; gap: var(--space-2); padding: var(--space-4); border-radius: var(--radius-md); background: var(--color-surface); animation: lc-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.lc-notify strong { font-family: var(--font-heading); }',
    '.lc-notify p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-subscribe { display: flex; flex-wrap: wrap; align-items: start; gap: var(--space-2); }',
    '.lc-subscribe .lc-input { flex: 1 1 12rem; }',
    '.lc-subscribe .hw-btn { inline-size: auto; }',
    '.lc-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.lc-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.lc-msg[data-tone="success"] { color: var(--color-success); }',

    // ---------- The footer ----------

    // ---------- The layer: drawers, dialogs, the toast ----------
    '.lc-overlay { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); animation: lc-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.lc-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr); inline-size: min(28rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: lc-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.lc-dialog[data-wide="true"] { inline-size: min(42rem, 100%); }',
    '.lc-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.lc-dialog-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.lc-close { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.lc-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.lc-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.lc-dialog-body .hw-btn { inline-size: 100%; }',
    // The nav drawer (from the start side) and the cart (from the end side).
    '.lc-overlay[data-kind="cart"] { place-items: stretch end; padding: 0; }',
    '.lc-cart { display: grid; grid-template-rows: auto minmax(max-content, 1fr) auto; inline-size: min(25rem, 94%); block-size: 100%; overflow-y: auto; color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-lg); animation: lc-from-pos var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.scene[dir="rtl"] .lc-cart { animation-name: lc-from-neg; }',
    '.lc-lines { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); }',
    '.lc-line { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr); gap: var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); animation: lc-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.lc-thumb { display: grid; place-items: center; inline-size: 4.6rem; block-size: 4.6rem; overflow: hidden; border-radius: var(--radius-md); background: var(--color-surface); }',
    '.lc-line-main { display: grid; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.lc-line-main > strong { font-size: var(--sc-body); }',
    '.lc-line-main > span { color: var(--color-muted-text); }',
    '.lc-line-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); margin-block-start: var(--space-1); }',
    '.lc-line-row > b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.lc-remove { color: var(--color-muted-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.lc-remove:hover { color: var(--color-danger); }',
    '.lc-undo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); font-size: var(--sc-small); animation: lc-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.lc-undo > button { display: inline-flex; align-items: center; gap: var(--space-1); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.lc-empty { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-7); color: var(--color-muted-text); text-align: center; }',
    '.lc-empty .lc-bag { inline-size: 2.4rem; block-size: 2rem; border-width: 3px; color: var(--color-border); }',
    '.lc-empty .lc-bag::before { inset-block-start: -1rem; block-size: 1rem; inset-inline: 0.45rem; border-width: 3px; }',
    '.lc-cart-foot { display: grid; gap: var(--space-2); padding: var(--space-4); border-block-start: 1px solid var(--color-border); background: var(--color-surface); font-size: var(--sc-small); }',
    '.lc-cart-foot > div { display: flex; justify-content: space-between; gap: var(--space-3); }',
    '.lc-cart-foot > div > span:last-child { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.lc-cart-foot > div[data-total="true"] { font-size: var(--sc-body); font-weight: 700; }',
    '.lc-cart-foot .hw-btn { inline-size: 100%; margin-block-start: var(--space-2); }',
    '.lc-cart-foot > p { margin: 0; color: var(--color-muted-text); text-align: center; }',
    '.lc-sending { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); color: var(--color-muted-text); font-weight: 700; }',
    '.lc-spinner { inline-size: 1.1em; block-size: 1.1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: lc-spin 0.8s linear infinite; }',
    // The confirmation.
    '.lc-done { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-2); text-align: center; animation: lc-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.lc-done > .hw-icon { inline-size: 3rem; block-size: 3rem; padding: 0.6rem; color: var(--color-on-primary); background: var(--color-success); border: 0; border-radius: var(--radius-full); }',
    '.lc-done h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.lc-done p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.lc-receipt { display: grid; inline-size: 100%; margin: 0; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); font-size: var(--sc-small); text-align: start; }',
    '.lc-receipt > div { display: flex; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-1); }',
    '.lc-receipt dt { color: var(--color-muted-text); }',
    '.lc-receipt dd { margin: 0; font-weight: 700; font-family: var(--font-numerals); }',
    // The film.
    '.lc-player { position: relative; display: grid; place-items: center; inline-size: 100%; aspect-ratio: 16 / 9; max-block-size: max(9rem, calc(var(--sc-view) - 15rem)); overflow: hidden; border-radius: var(--radius-md); color: var(--color-neutral-50); background: radial-gradient(90% 90% at 50% 35%, var(--color-neutral-800), var(--color-neutral-950)); }',
    '.lc-player > .lc-prod { position: absolute; inset: 0; margin: auto; }',
    '.lc-big-play { position: relative; display: grid; place-items: center; inline-size: 3.6rem; block-size: 3.6rem; border-radius: var(--radius-full); color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-50) 22%, transparent); backdrop-filter: blur(6px); transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), opacity var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.lc-big-play:hover { transform: scale(1.06); }',
    '.lc-big-play[aria-pressed="true"] { opacity: 0; }',
    '.lc-big-play[aria-pressed="true"]:hover, .lc-big-play[aria-pressed="true"]:focus-visible { opacity: 1; }',
    '.lc-big-play .hw-icon { inline-size: 1.6rem; block-size: 1.6rem; padding: 0; background: none; border: 0; }',
    '.lc-player > p { position: absolute; inset-block-end: var(--space-2); inset-inline-start: var(--space-3); margin: 0; font-weight: 700; font-size: var(--sc-small); }',
    '.lc-controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.lc-bar { flex: 1 1 8rem; display: block; block-size: 0.4rem; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.lc-bar > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size var(--motion-duration-slow, 0.45s) linear; }',
    '.lc-time { font-family: var(--font-numerals); font-size: var(--sc-small); color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.lc-pause { display: inline-flex; gap: 3px; }',
    // A speaker (media keys keep their direction in both languages); muted, a stroke crosses it.
    '.lc-speaker { position: relative; display: block; inline-size: 1.15rem; block-size: 1rem; direction: ltr; }',
    '.lc-speaker::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 0.62rem; background: currentColor; clip-path: polygon(0 32%, 40% 32%, 100% 0, 100% 100%, 40% 68%, 0 68%); }',
    '.lc-speaker::after { content: ""; position: absolute; inset-block: 0.2rem; inset-inline-end: 0; inline-size: 0.34rem; border: 2px solid currentColor; border-inline-start: 0; border-start-end-radius: 1rem; border-end-end-radius: 1rem; }',
    '.lc-speaker[data-muted="true"]::after { inset-block: auto; inset-block-start: calc(50% - 1px); inset-inline-end: -0.1rem; inline-size: 1.35rem; block-size: 2px; border: 0; border-radius: 1px; background: currentColor; transform: rotate(-38deg); }',
    '.lc-pause > span { inline-size: 4px; block-size: 0.9em; border-radius: 1px; background: currentColor; }',
    '.lc-chapters { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.lc-chapters > button { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.lc-chapters > button:hover { color: var(--color-on-surface); }',
    '.lc-chapters > button[aria-current="true"] { color: var(--color-accent-text); font-weight: 700; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.lc-bottom { display: grid; align-content: end; justify-items: center; gap: var(--space-2); padding: var(--space-3); pointer-events: none; }',
    '.lc-bottom > * { pointer-events: auto; }',
    '.lc-toast { display: flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: lc-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',

    // ---------- Wider previews: side by side ----------
    '@container (min-width: 44rem) {',
    '  .lc-feat { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
    '}',
    '@container (min-width: 52rem) {',
    '  .lc-design { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); }',
    '  .lc-feat-wrap { grid-template-columns: 10rem minmax(0, 1fr); }',
    '  .lc-rail { display: grid; }',
    '  .lc-order { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding: var(--space-6); }',
    '}',
    '@container (max-width: 44rem) {',
    '  .lc-page { gap: var(--space-7); }',
    '  .lc-order-art { position: static; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .lc-page { padding-inline: var(--space-3); gap: var(--space-6); }',
    '  .hw-header-actions .hw-btn { display: none; }',
    '  .lc-title { font-size: var(--sc-h1); }',
    '  .lc-big { font-size: var(--sc-h1); }',
    '  .lc-price > strong, .lc-unit strong { font-size: var(--sc-h3); }',
    '  .lc-unit { min-inline-size: 3.1rem; }',
    '  .lc-order, .lc-quote, .lc-panel { padding-inline: var(--space-3); }',
    '  .lc-table th, .lc-table td { padding-inline: var(--space-2); }',
    '  .lc-overlay { padding: var(--space-2); }',
    '  .lc-dialog-body { padding: var(--space-3); }',
    '  .lc-lines { padding-inline: var(--space-3); }',
    '}'
  ].join('\n');

  // What runs while the example is on screen: the countdown, the watches for scrolling, a drag of the case.
  // (One example is live at a time; each live drawing replaces them. The review page draws without them.)
  var live = { ticker: 0, watchers: [], drag: null };

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var D = T.design;
    var O = T.order;
    var C = T.cart;
    // Without movement (the review page, reduce motion, an old browser) everything is shown as it ends.
    var still = !ctx.live || H.web.still(ctx) || typeof IntersectionObserver !== 'function';
    var wrap = el('div', 'lc-launch');
    var pending = []; // parts that wait to come in while scrolling
    var counters = {}; // their numbers that count up when they do

    function fill(text, values) {
      return text.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
      });
    }
    function key(node, k) {
      node.setAttribute('data-k', k);
      return node;
    }
    function b(cls, label, k, onClick) {
      var n = el('button', 'lc-b' + (cls ? ' ' + cls : ''), label);
      n.type = 'button';
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function iconKey(cls, meaning, label, k, onClick) {
      var n = b('lc-reset ' + cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function recipe(label, k, onClick) {
      var n = ctx.button(label);
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (n) n.focus({ preventScroll: true });
    }
    function toast(text) {
      ctx.set(function (s) {
        s.toast = text;
        s.toastId += 1;
      });
      var id = S.toastId;
      ctx.later(2600, function (s) {
        if (s.toastId === id) s.toast = null;
      });
    }
    function num(n) {
      return Number.isInteger(n) ? ctx.num(n) : ctx.num(n, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }
    function fixed(n, digits) {
      return ctx.num(n, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    }
    // An amount in the identity's currency (ctx.money: the riyal sign...), as a node; in a box of the given tag.
    function money(n, opts) {
      return ctx.money(n, opts);
    }
    function moneyIn(tag, n, opts) {
      var box = el(tag);
      box.appendChild(money(n, opts));
      return box;
    }
    // A value of the comparison or the specs: [number, unit], yes / no, or a code.
    function value(v) {
      if (Array.isArray(v)) return num(v[0]) + (v[1] ? ' ' + v[1] : '');
      if (v === true) return T.compare.yes;
      if (v === false) return T.compare.no;
      return v;
    }
    function soldOut(i) {
      return !!(T.colours[i] && T.colours[i][1]);
    }
    function unit(item) {
      return (
        T.price.now +
        O.extras.reduce(function (sum, x, i) {
          return sum + (item.addons[i] ? x[1] : 0);
        }, 0)
      );
    }
    function pieces() {
      return S.items.reduce(function (n, it) {
        return n + it.qty;
      }, 0);
    }
    function subtotal() {
      return S.items.reduce(function (n, it) {
        return n + unit(it) * it.qty;
      }, 0);
    }
    function head(kicker, title, lead) {
      var h = el('div', 'lc-head');
      if (kicker) h.appendChild(el('span', 'lc-kicker', kicker));
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(el('p', null, lead));
      return h;
    }
    function section(name) {
      var s = el('section', 'lc-section');
      s.setAttribute('data-section', name);
      var a = el('span', 'lc-anchor');
      a.setAttribute('data-anchor', name);
      s.appendChild(a);
      return s;
    }
    // A part that comes in when it scrolls into view (once: what came in stays in).
    function rv(node, name) {
      node.classList.add('lc-rv');
      node.setAttribute('data-rv', name);
      if (!still && H.web.reveals(ctx) && !S.seen[name]) {
        node.setAttribute('data-in', 'false');
        pending.push(node);
      }
      return node;
    }
    function counter(v, group) {
      var dec = Number.isInteger(v) ? 0 : 1;
      var done = still || S.seen[group];
      var n = el('strong', 'lc-big');
      var t = document.createTextNode(fixed(done ? v : 0, dec));
      n.appendChild(t);
      if (!done) (counters[group] = counters[group] || []).push([t, v, dec]);
      return n;
    }
    function countUp(list) {
      if (!list || !list.length) return;
      var t0 = 0;
      function step(now) {
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / H.web.countTime(ctx, 1100));
        var e = 1 - Math.pow(1 - k, 3);
        var on = false;
        list.forEach(function (c) {
          if (!c[0].isConnected) return;
          on = true;
          c[0].nodeValue = fixed(k < 1 ? c[1] * e : c[1], c[2]);
        });
        if (k < 1 && on) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }
    // A movement that goes on across drawings: it starts where the clock says it is.
    function phase(node, offset) {
      if (ctx.live) node.style.animationDelay = -((Date.now() + (offset || 0)) % CYCLE) + 'ms';
    }

    // ---------- The product, drawn ----------
    function bud(side) {
      var n = el('span', 'lc-bud');
      n.setAttribute('data-side', side);
      var inner = el('span', 'lc-bud-in');
      ['lc-bud-stem', 'lc-bud-head', 'lc-bud-tip', 'lc-bud-mesh', 'lc-bud-mic'].forEach(function (c) {
        inner.appendChild(el('span', c));
      });
      n.appendChild(inner);
      return n;
    }
    function turnOf(angle, tilt) {
      return 'rotateX(' + tilt + 'deg) rotateY(' + angle + 'deg)';
    }
    // size: hero | view | order | film | thumb. o.follow: it takes the colour picked (softly).
    function product(size, tone, o) {
      o = o || {};
      var p = el('div', 'lc-prod lc-tone');
      p.setAttribute('aria-hidden', 'true');
      p.setAttribute('data-size', size);
      p.setAttribute('data-tone', String(tone));
      if (o.follow) p.setAttribute('data-follow', 'true');
      if (o.glow) p.appendChild(el('span', 'lc-glow'));
      var floor = el('span', 'lc-floor');
      p.appendChild(floor);
      var fl = el('span', 'lc-float');
      var obj = el('span', 'lc-obj');
      obj.style.transform = turnOf(o.turn || 0, o.tilt == null ? -12 : o.tilt);
      for (var i = DEPTH; i >= 1; i--) {
        var s = el('span', 'lc-slab');
        var edge = Math.min(i, DEPTH + 1 - i);
        s.style.transform =
          'translateZ(' + (-i * 0.2).toFixed(2) + 'em) scale(' + (edge === 1 ? 0.965 : edge === 2 ? 0.99 : 1) + ')';
        obj.appendChild(s);
      }
      var face = el('span', 'lc-face');
      face.style.transform = 'scale(0.935)';
      ['lc-seam', 'lc-led', 'lc-mark', 'lc-sheen'].forEach(function (c) {
        var part = el('span', c);
        if (c === 'lc-sheen') phase(part, 900);
        face.appendChild(part);
      });
      obj.appendChild(face);
      fl.appendChild(obj);
      p.appendChild(fl);
      if (o.buds) {
        var a = bud('a');
        var z = bud('b');
        phase(a, 1500);
        phase(z, 3200);
        p.appendChild(a);
        p.appendChild(z);
      }
      if (o.float) {
        p.setAttribute('data-float', 'true');
        phase(fl);
        phase(floor);
      }
      return p;
    }

    // ---------- Actions ----------
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
      });
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
    }
    function closing(shadow, patch) {
      var opener = S.opener;
      ctx.set(function (s) {
        s.dialog = null;
        s.drawer = false;
        s.cart = false;
        s.playing = false;
        s.removed = null;
        if (patch) patch(s);
      });
      focusKey(shadow, opener);
    }
    function goTo(name, ev, nav) {
      var shadow = rootOf(ev);
      var fromDrawer = S.drawer;
      ctx.set({ nav: nav == null ? -1 : nav, drawer: false });
      ctx.reveal(name ? '[data-anchor="' + name + '"]' : 0);
      if (fromDrawer) focusKey(shadow, 'menu');
    }
    function pick(i) {
      return function () {
        ctx.set({ colour: i });
      };
    }
    function openCart(ev) {
      opening(ev, function (s) {
        s.cart = true;
        s.drawer = false;
        s.removed = null;
      });
    }
    function addToCart(ev) {
      var same = S.items.filter(function (it) {
        return it.colour === S.colour && it.addons[0] === S.addons[0] && it.addons[1] === S.addons[1];
      })[0];
      opening(ev, function (s) {
        if (same) same.qty = Math.min(MAX, same.qty + s.qty);
        else {
          s.items = s.items.concat([{ id: s.nextId, colour: s.colour, qty: s.qty, addons: s.addons.slice() }]);
          s.nextId += 1;
        }
        s.cart = true;
        s.removed = null;
      });
    }
    function lineQty(id, d) {
      ctx.set(function (s) {
        s.items = s.items.map(function (it) {
          return it.id === id ? Object.assign({}, it, { qty: Math.max(1, Math.min(MAX, it.qty + d)) }) : it;
        });
      });
    }
    function removeLine(id, ev) {
      var shadow = rootOf(ev);
      var index = -1;
      S.items.forEach(function (it, i) {
        if (it.id === id) index = i;
      });
      if (index < 0) return;
      ctx.set(function (s) {
        s.removed = { item: s.items[index], index: index };
        s.items = s.items.filter(function (it) {
          return it.id !== id;
        });
        s.removedId += 1;
      });
      var token = S.removedId;
      ctx.later(8000, function (s) {
        if (s.removedId === token) s.removed = null;
      });
      focusKey(shadow, 'undo');
    }
    function undo(ev) {
      var shadow = rootOf(ev);
      var back = S.removed;
      if (!back) return;
      ctx.set(function (s) {
        var list = s.items.slice();
        list.splice(Math.min(back.index, list.length), 0, back.item);
        s.items = list;
        s.removed = null;
      });
      focusKey(shadow, 'remove-' + back.item.id);
    }
    function checkout() {
      ctx.set({ paying: true, removed: null });
      ctx.later(900, function (s) {
        if (!s.paying) return;
        var total = s.items.reduce(function (n, it) {
          return n + unit(it) * it.qty;
        }, 0);
        var count = s.items.reduce(function (n, it) {
          return n + it.qty;
        }, 0);
        s.order = { n: ORDER + s.orders, pieces: count, total: total };
        s.orders += 1;
        s.items = [];
        s.paying = false;
        s.cart = false;
        s.dialog = 'done';
        s.opener = 'cart';
        s.focus = 'done-close';
      });
    }
    function playTick(token) {
      ctx.later(450, function (s) {
        if (s.dialog !== 'video' || !s.playing || s.tick !== token) return;
        s.at = Math.min(1, s.at + 0.03);
        if (s.at >= 1) s.playing = false;
        else playTick(token);
      });
    }
    function togglePlay() {
      ctx.set(function (s) {
        s.playing = !s.playing;
        if (s.playing && s.at >= 1) s.at = 0;
        s.tick += 1;
      });
      if (S.playing) playTick(S.tick);
    }
    function sendNotify(input) {
      var v = input.value.trim();
      ctx.set(function (s) {
        s.notify = { email: v, status: !v ? 'empty' : EMAIL.test(v) ? 'done' : 'invalid', colour: s.colour };
      });
    }

    function swatches(prefix, label) {
      var row = el('div', 'lc-swatches');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', label);
      T.colours.forEach(function (c, i) {
        var sw = b('lc-sw', null, prefix + i, pick(i));
        sw.setAttribute('aria-label', c[1] ? fill(T.soldLabel, { name: c[0] }) : c[0]);
        sw.setAttribute('aria-pressed', String(S.colour === i));
        if (c[1]) sw.setAttribute('data-sold', 'true');
        var dot = el('span', 'lc-dot lc-tone');
        dot.setAttribute('data-tone', String(i));
        sw.appendChild(dot);
        row.appendChild(sw);
      });
      return row;
    }
    function picked() {
      var p = el('span', 'lc-picked');
      var parts = T.colourIs.split('{name}');
      p.appendChild(document.createTextNode(parts[0]));
      p.appendChild(el('strong', null, T.colours[S.colour][0]));
      p.appendChild(document.createTextNode(parts[1] || ''));
      return p;
    }
    function stepper(value, less, more, keys, onLess, onMore, small) {
      var st = el('div', 'lc-stepper');
      if (small) st.setAttribute('data-small', 'true');
      var minus = b('lc-reset', null, keys[0], onLess);
      minus.setAttribute('aria-label', less);
      minus.appendChild(el('span', 'lc-minus'));
      minus.disabled = value <= 1;
      st.appendChild(minus);
      var out = el('span', null, ctx.num(value));
      out.setAttribute('aria-live', 'polite');
      out.setAttribute('data-qty', String(value));
      st.appendChild(out);
      var plus = b('lc-reset', null, keys[1], onMore);
      plus.setAttribute('aria-label', more);
      plus.appendChild(ctx.icon('plus'));
      plus.disabled = value >= MAX;
      st.appendChild(plus);
      return st;
    }

    // ---------- The header ----------
    function brandMark() {
      var n = el('span', 'lc-brand');
      n.appendChild(el('span', 'lc-mk'));
      n.appendChild(el('span', 'lc-logo', ctx.brand));
      return n;
    }
    // The identity's header and menu (ctx.header): the links scroll to their places; «Pre-order», the bag and the
    // menu key are its keys; on a narrow window the links fold into the identity's phone menu.
    var count = pieces();
    var cartKey = b('lc-round lc-reset', null, 'cart', openCart);
    cartKey.setAttribute('aria-label', fill(T.cartKey, { n: ctx.num(count) }));
    cartKey.setAttribute('aria-expanded', String(S.cart));
    cartKey.appendChild(el('span', 'lc-bag'));
    if (count) {
      var badge = el('span', 'lc-n', ctx.num(count));
      badge.setAttribute('aria-hidden', 'true');
      cartKey.appendChild(badge);
    }
    wrap.appendChild(
      ctx.header({
        brand: brandMark(),
        onBrand: function (ev) {
          goTo('', ev);
        },
        links: T.nav.map(function (label, i) {
          return {
            id: i,
            label: label,
            current: S.nav === i ? 'true' : false,
            onClick: function (ev) {
              goTo(SECTIONS[i], ev, i);
            }
          };
        }),
        actions: [
          recipe(T.preorder, 'top-order', function (ev) {
            goTo('order', ev);
          }),
          cartKey
        ],
        menu: {
          open: S.drawer,
          label: T.menu,
          onOpen: function (ev) {
            opening(ev, function (s) {
              s.drawer = true;
            });
          },
          onClose: function (ev) {
            closing(rootOf(ev));
          },
          extra: S.drawer
            ? [
                recipe(T.preorder, 'drawer-order', function (ev) {
                  goTo('order', ev);
                })
              ]
            : []
        }
      })
    );

    var page = el('div', 'lc-page');

    // ---------- The hero ----------
    if (ctx.live && !S.introAt) S.introAt = Date.now();
    var since = ctx.live ? Date.now() - S.introAt : 1e9;
    var intro = !still && since < 1600;
    // The first screen in the identity's layout (ctx.hero) around the launch's own words, colours, price, countdown
    // and floating product.
    var badgeLine = el('span', 'lc-badge');
    badgeLine.appendChild(el('b', null, T.badge));
    badgeLine.appendChild(el('span', null, T.kicker));
    var h1 = el('span', 'lc-title');
    if (intro) h1.setAttribute('data-intro', 'true');
    T.title.split(' ').forEach(function (w, i) {
      if (i) h1.appendChild(document.createTextNode(' '));
      var word = el('span', null, w);
      if (intro) word.style.animationDelay = i * H.web.step(ctx, 90) - since + 'ms';
      h1.appendChild(word);
    });
    var buy = el('div', 'lc-hero-buy');
    buy.appendChild(swatches('hero-colour-', D.colour));
    var price = el('div', 'lc-price');
    price.appendChild(moneyIn('strong', T.price.now));
    price.appendChild(moneyIn('s', T.price.was));
    var save = el('span', 'lc-tag');
    save.appendChild(ctx.rich(T.price.save, { money: money(T.price.was - T.price.now) }));
    save.setAttribute('data-tone', 'success');
    price.appendChild(save);
    buy.appendChild(price);
    var preorderKey = recipe(T.preorder, 'hero', function (ev) {
      goTo('order', ev);
    });
    var film = b('lc-film lc-reset', null, 'film', function (ev) {
      opening(ev, function (s) {
        s.dialog = 'video';
        s.drawer = false;
      });
    });
    var filmIcon = el('span');
    filmIcon.appendChild(ctx.icon('play'));
    film.appendChild(filmIcon);
    film.appendChild(el('span', null, T.film));

    // The countdown: its numbers change in place every second while the example is on screen.
    var cd = el('div', 'lc-count');
    cd.setAttribute('role', 'timer');
    cd.setAttribute('aria-label', T.count.label);
    var cdLabel = el('span', null, T.count.label);
    cd.appendChild(cdLabel);
    var clock = el('div', 'lc-clock');
    var digits = [];
    T.count.units.forEach(function (u, i) {
      var box = el('span', 'lc-unit');
      var strong = el('strong');
      strong.setAttribute('data-unit', String(i));
      var t = document.createTextNode('');
      strong.appendChild(t);
      digits.push(t);
      box.appendChild(strong);
      box.appendChild(el('small', null, u));
      clock.appendChild(box);
    });
    cd.appendChild(clock);
    function paint(ms) {
      var s = Math.max(0, Math.floor(ms / 1000));
      [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].forEach(
        function (v, i) {
          var t = i ? ctx.num(v, { minimumIntegerDigits: 2 }) : ctx.num(v);
          if (digits[i].nodeValue !== t) digits[i].nodeValue = t;
        }
      );
      var over = s === 0;
      if (over && cdLabel.textContent !== T.count.done) cdLabel.textContent = T.count.done;
    }
    paint(ctx.live ? S.launch - Date.now() : COUNTDOWN);
    buy.appendChild(cd);

    var art = el('div', 'lc-hero-art');
    if (intro) {
      art.setAttribute('data-intro', 'true');
    }
    var heroProduct = product('hero', S.tint, {
      follow: true,
      buds: true,
      glow: true,
      float: true,
      turn: -24,
      tilt: -10
    });
    if (intro) heroProduct.style.animationDelay = -since + 'ms';
    art.appendChild(heroProduct);
    art.appendChild(picked());
    page.appendChild(
      ctx.hero({
        cls: 'lc-hero',
        kicker: badgeLine,
        title: h1,
        lead: T.lead,
        actions: [preorderKey, film],
        media: art,
        extra: [buy],
        // The video layout's poster plays the film.
        video: {
          label: T.film,
          onPlay: function (ev) {
            opening(ev, function (s) {
              s.dialog = 'video';
              s.drawer = false;
            });
          }
        },
        form: { button: T.preorder }
      })
    );

    // ---------- The scroll story, in the identity's shape (scenes/story.js); most identities have none ----------
    var story = H.web.storyOf ? H.web.storyOf(ctx) : 'none';
    if (story !== 'none') {
      var Y = T.story;
      page.appendChild(
        ctx.story({
          after: '[data-section="design"]',
          words: Y.words,
          head: story === 'grow' ? null : head(null, story === 'turn' ? Y.turnTitle : Y.stepsTitle),
          title: Y.grow[0],
          text: Y.grow[1],
          items: Y[story],
          // The case, for the picture that grows and the one that turns; in the steps the case, the earbuds out of it,
          // then one earbud.
          art: function (i) {
            if (story === 'steps' && i === 1)
              return product('hero', S.tint, { follow: true, buds: true, turn: -24, tilt: -10 });
            if (story === 'steps' && i === 2) {
              var one = el('span', 'lc-solo lc-tone');
              one.setAttribute('aria-hidden', 'true');
              one.setAttribute('data-tone', String(S.tint));
              one.setAttribute('data-follow', 'true');
              one.appendChild(bud('a'));
              return one;
            }
            var it = product('story', S.tint, { follow: true, turn: story === 'turn' ? 0 : -18, tilt: -10 });
            if (story === 'turn') it.querySelector('.lc-obj').classList.add('hw-story-turns');
            return it;
          }
        })
      );
    }

    // ---------- Design: turn it, pick its colour ----------
    var design = section('design');
    design.appendChild(rv(head(D.kicker, D.title, D.lead), 'design-head'));
    var dz = el('div', 'lc-design');
    var viewer = el('div', 'lc-viewer');
    var turn = el('div', 'lc-turn');
    turn.tabIndex = 0;
    turn.setAttribute('role', 'slider');
    turn.setAttribute('aria-label', D.turn);
    turn.setAttribute('aria-valuemin', '0');
    turn.setAttribute('aria-valuemax', String(ANGLES.length - 1));
    turn.setAttribute('aria-valuenow', String(S.angle));
    turn.setAttribute('aria-valuetext', D.views[S.angle]);
    turn.setAttribute('aria-orientation', 'horizontal');
    key(turn, 'turn');
    var viewed = product('view', S.tint, { follow: true, glow: true, turn: ANGLES[S.angle], tilt: -14 });
    turn.appendChild(viewed);
    var hint = el('span', 'lc-hint');
    hint.setAttribute('aria-hidden', 'true');
    hint.appendChild(ctx.icon('arrow'));
    hint.appendChild(el('span', null, D.hint));
    hint.appendChild(ctx.icon('arrow'));
    turn.appendChild(hint);
    viewer.appendChild(turn);
    var angles = el('div', 'lc-angles');
    var dots = [];
    ANGLES.forEach(function (a, i) {
      var d = b(null, null, 'angle-' + i, function () {
        setAngle(i);
      });
      d.setAttribute('aria-label', D.views[i]);
      d.setAttribute('aria-pressed', String(S.angle === i));
      dots.push(d);
      angles.appendChild(d);
    });
    viewer.appendChild(angles);
    // Turning changes the drawing in place (no new drawing), so it moves softly and a drag keeps its hold.
    function setAngle(a) {
      a = Math.max(0, Math.min(ANGLES.length - 1, a));
      if (a === S.angle) return;
      ctx.keep({ angle: a });
      viewed.querySelector('.lc-obj').style.transform = turnOf(ANGLES[a], -14);
      turn.setAttribute('aria-valuenow', String(a));
      turn.setAttribute('aria-valuetext', D.views[a]);
      dots.forEach(function (d, i) {
        d.setAttribute('aria-pressed', String(i === a));
      });
    }
    function stopDrag() {
      live.drag = null;
      turn.removeAttribute('data-drag');
    }
    turn.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      live.drag = { x: e.clientX, a: S.angle };
      turn.setAttribute('data-drag', 'true');
      try {
        turn.setPointerCapture(e.pointerId);
      } catch (x) {
        /* a pointer that cannot be held */
      }
    });
    turn.addEventListener('pointermove', function (e) {
      if (!live.drag) return;
      setAngle(live.drag.a + Math.round((e.clientX - live.drag.x) / 40));
    });
    turn.addEventListener('pointerup', stopDrag);
    turn.addEventListener('pointercancel', stopDrag);
    turn.addEventListener('lostpointercapture', stopDrag);
    turn.addEventListener('keydown', function (e) {
      var k = e.key;
      var a =
        k === 'ArrowRight' || k === 'ArrowUp'
          ? S.angle + 1
          : k === 'ArrowLeft' || k === 'ArrowDown'
            ? S.angle - 1
            : k === 'Home'
              ? 0
              : k === 'End'
                ? ANGLES.length - 1
                : null;
      if (a === null) return;
      e.preventDefault();
      setAngle(a);
    });
    dz.appendChild(viewer);

    var pickerBox = rv(el('div', 'lc-picker'), 'design-colours');
    pickerBox.appendChild(el('h3', null, D.colour));
    var chips = el('div', 'lc-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', D.colour);
    T.colours.forEach(function (c, i) {
      var chip = b('lc-chip', null, 'colour-' + i, pick(i));
      chip.setAttribute('aria-pressed', String(S.colour === i));
      var dot = el('span', 'lc-dot lc-tone');
      dot.setAttribute('data-tone', String(i));
      chip.appendChild(dot);
      chip.appendChild(el('span', null, c[0]));
      if (c[1]) {
        var sold = el('span', 'lc-tag', T.soldOut);
        sold.setAttribute('data-tone', 'muted');
        chip.appendChild(sold);
      }
      chips.appendChild(chip);
    });
    pickerBox.appendChild(chips);
    pickerBox.appendChild(picked());
    pickerBox.appendChild(el('p', 'lc-note', D.soldNote));
    dz.appendChild(pickerBox);
    design.appendChild(dz);
    var facts = el('div', 'lc-facts');
    D.facts.forEach(function (f, i) {
      facts.appendChild(rv(ctx.card(f[0], f[1]), 'fact-' + i));
    });
    design.appendChild(facts);
    page.appendChild(design);

    // ---------- Features, with the side progress ----------
    var F = T.features;
    var features = section('features');
    features.appendChild(rv(head(F.kicker, F.title), 'features-head'));
    var fw = el('div', 'lc-feat-wrap');
    var rail = el('nav', 'lc-rail');
    rail.setAttribute('aria-label', F.rail);
    var railKeys = [];
    F.items.forEach(function (f, i) {
      var r = b(null, f[0], 'rail-' + i, function (ev) {
        ctx.keep({ feature: i });
        railKeys.forEach(function (x, j) {
          if (j === i) x.setAttribute('aria-current', 'true');
          else x.removeAttribute('aria-current');
        });
        ctx.reveal('[data-anchor="f-' + i + '"]');
      });
      if (S.feature === i) r.setAttribute('aria-current', 'true');
      railKeys.push(r);
      rail.appendChild(r);
    });
    fw.appendChild(rail);
    var feats = el('div', 'lc-feats');
    var featNodes = [];
    F.items.forEach(function (f, i) {
      var art = rv(el('article', 'lc-feat'), 'f' + i);
      art.setAttribute('data-feature', String(i));
      var anchor = el('span', 'lc-anchor');
      anchor.setAttribute('data-anchor', 'f-' + i);
      art.appendChild(anchor);
      var tx = el('div', 'lc-feat-text');
      tx.appendChild(el('span', 'lc-kicker', f[0]));
      tx.appendChild(el('h3', null, f[1]));
      tx.appendChild(el('p', null, f[2]));
      var stat = el('div', 'lc-stat');
      stat.appendChild(counter(f[3], 'f' + i));
      stat.appendChild(el('span', null, f[4]));
      stat.appendChild(el('small', null, f[5]));
      tx.appendChild(stat);
      art.appendChild(tx);
      var vis = el('div', 'lc-visual');
      vis.setAttribute('aria-hidden', 'true');
      if (i === 0) {
        var eq = el('span', 'lc-eq');
        for (var k = 0; k < 15; k++) {
          var bar = el('span');
          bar.style.transform = 'scaleY(' + (0.3 + 0.65 * Math.abs(Math.sin(k * 0.7))).toFixed(2) + ')';
          if (ctx.live) bar.style.animationDelay = -(((Date.now() / 1000 + k * 0.17) % 1.1) * 1000).toFixed(0) + 'ms';
          eq.appendChild(bar);
        }
        vis.appendChild(eq);
      } else if (i === 1) {
        var batt = el('span', 'lc-batt');
        batt.appendChild(el('span'));
        vis.appendChild(batt);
      } else if (i === 2) {
        var solo = el('span', 'lc-solo lc-tone');
        solo.setAttribute('data-tone', String(S.tint));
        solo.setAttribute('data-follow', 'true');
        var one = bud('a');
        phase(one, 2000);
        solo.appendChild(one);
        vis.appendChild(solo);
      } else {
        var rings = el('span', 'lc-rings');
        [0, 1, 2].forEach(function (r) {
          var ring = el('span');
          ring.style.transform = 'scale(' + (0.45 + r * 0.25) + ')';
          ring.style.opacity = String(0.6 - r * 0.15);
          if (ctx.live) ring.style.animationDelay = -((Date.now() + r * 800) % 2400) + 'ms';
          rings.appendChild(ring);
        });
        rings.appendChild(el('b'));
        vis.appendChild(rings);
      }
      art.appendChild(vis);
      featNodes.push(art);
      feats.appendChild(art);
    });
    fw.appendChild(feats);
    features.appendChild(fw);
    page.appendChild(features);

    // ---------- Compare with the first generation ----------
    var M = T.compare;
    var compare = section('compare');
    compare.appendChild(rv(head(M.kicker, M.title), 'compare-head'));
    var cbox = rv(el('div', 'lc-compare'), 'compare');
    var tools = el('div', 'lc-tools');
    var toggle = b('lc-toggle', null, 'diff', function () {
      ctx.set({ diff: !S.diff });
    });
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', String(S.diff));
    toggle.appendChild(el('span', 'lc-switch'));
    toggle.appendChild(el('span', null, M.toggle));
    tools.appendChild(toggle);
    cbox.appendChild(tools);
    var table = el('table', 'lc-table');
    table.setAttribute('data-diff', String(S.diff));
    var thead = el('thead');
    var hr = el('tr');
    hr.appendChild(el('th'));
    M.models.forEach(function (m) {
      var th = el('th', null, m);
      th.setAttribute('scope', 'col');
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    M.rows.forEach(function (r) {
      var tr = el('tr');
      var differs = JSON.stringify(r[1]) !== JSON.stringify(r[2]);
      if (differs) tr.setAttribute('data-differs', 'true');
      if (differs && S.diff) tr.setAttribute('data-hl', 'true');
      var th = el('th', null, r[0]);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      [r[1], r[2]].forEach(function (v, col) {
        var td = el('td');
        var inner = el('span');
        if (v === true) inner.appendChild(ctx.icon('check'));
        inner.appendChild(el('span', null, value(v)));
        if (differs && S.diff && col === 0) {
          var better = el('span', 'lc-tag', M.better);
          better.setAttribute('data-tone', 'accent');
          inner.appendChild(better);
        }
        td.appendChild(inner);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    cbox.appendChild(table);
    cbox.appendChild(el('p', 'lc-note', M.note));
    compare.appendChild(cbox);
    // With the identity's before-and-after comparison: the first generation and Sada Pro one over the other, and a
    // slider (the arrow keys move it) between them.
    if (ctx.site && ctx.site.sections && ctx.site.sections.compare === 'before-after') {
      var baArt = function (tone, o) {
        var box = el('div', 'lc-ba-art');
        box.setAttribute('data-tone', String(tone));
        box.appendChild(product('view', tone, o));
        return box;
      };
      compare.appendChild(
        ctx.section('compare', {
          id: 'compare-slider',
          reveal: 'none',
          columns: [M.models[1], M.models[0]],
          before: { label: M.models[1], art: baArt(1, { turn: -24, tilt: -10 }) },
          after: { label: M.models[0], art: baArt(S.tint, { buds: true, glow: true, turn: -24, tilt: -10 }) }
        })
      );
    }
    page.appendChild(compare);

    // ---------- Specs ----------
    var P = T.specs;
    var specs = section('specs');
    specs.appendChild(rv(head(P.kicker, P.title), 'specs-head'));
    var acc = rv(el('div', 'lc-acc'), 'specs');
    var allOpen = S.specs.every(Boolean);
    var accTools = el('div', 'lc-acc-tools');
    var all = b('lc-more', allOpen ? P.none : P.all, 'specs-all', function () {
      ctx.set(function (s) {
        s.specs = s.specs.map(function () {
          return !allOpen;
        });
      });
    });
    accTools.appendChild(all);
    acc.appendChild(accTools);
    P.groups.forEach(function (g, i) {
      var open = !!S.specs[i];
      var box = el('div', 'lc-q');
      box.setAttribute('data-open', String(open));
      var h = el('h3');
      var k = b('lc-q-head lc-reset', null, 'spec-' + i, function () {
        ctx.set(function (s) {
          s.specs = s.specs.slice();
          s.specs[i] = !s.specs[i];
        });
      });
      k.setAttribute('aria-expanded', String(open));
      k.setAttribute('aria-controls', 'lc-spec-' + i);
      k.appendChild(el('span', null, g[0]));
      k.appendChild(ctx.icon('chevron'));
      h.appendChild(k);
      box.appendChild(h);
      var dl = el('dl');
      dl.id = 'lc-spec-' + i;
      dl.hidden = !open;
      g[1].forEach(function (row) {
        var line = el('div');
        line.appendChild(el('dt', null, row[0]));
        line.appendChild(el('dd', null, value(row[1])));
        dl.appendChild(line);
      });
      box.appendChild(dl);
      acc.appendChild(box);
    });
    specs.appendChild(acc);
    page.appendChild(specs);

    // ---------- Press quotes ----------
    var R = T.press;
    var press = el('section', 'lc-section');
    press.appendChild(rv(head(R.kicker, R.title), 'press-head'));
    var total = R.quotes.length;
    var q = R.quotes[S.quote] || R.quotes[0];
    var quote = rv(el('figure', 'lc-quote'), 'press');
    quote.setAttribute('aria-live', 'polite');
    quote.setAttribute('aria-label', fill(R.slider[2], { n: ctx.num(S.quote + 1), total: ctx.num(total) }));
    var stars = el('span', 'lc-stars');
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', fill(R.rating, { n: num(q[2]), max: ctx.num(5) }));
    for (var st = 1; st <= 5; st++) {
      var star = el('span');
      if (q[2] < st && q[2] > st - 1) star.setAttribute('data-half', 'true');
      else if (q[2] < st) star.style.opacity = '0.25';
      stars.appendChild(star);
    }
    quote.appendChild(stars);
    quote.appendChild(el('blockquote', null, q[0]));
    quote.appendChild(el('figcaption', null, q[1]));
    press.appendChild(quote);
    var slider = el('div', 'lc-slider');
    function moveQuote(d) {
      ctx.set(function (s) {
        s.quote = (s.quote + d + total) % total;
      });
    }
    slider.appendChild(
      iconKey('lc-round lc-back', 'arrow', R.slider[0], 'quote-prev', function () {
        moveQuote(-1);
      })
    );
    var qd = el('div', 'lc-dots');
    R.quotes.forEach(function (x, i) {
      var d = b(null, null, 'quote-' + i, function () {
        ctx.set({ quote: i });
      });
      d.setAttribute('aria-label', fill(R.slider[2], { n: ctx.num(i + 1), total: ctx.num(total) }));
      if (i === S.quote) d.setAttribute('aria-current', 'true');
      qd.appendChild(d);
    });
    slider.appendChild(qd);
    slider.appendChild(
      iconKey('lc-round', 'arrow', R.slider[1], 'quote-next', function () {
        moveQuote(1);
      })
    );
    press.appendChild(slider);
    page.appendChild(press);

    // ---------- In the box, delivery, warranty ----------
    var info = el('div', 'lc-info');
    var inBox = rv(el('div', 'lc-panel'), 'box');
    inBox.appendChild(el('h3', null, T.box.title));
    var boxList = el('ul');
    T.box.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(ctx.icon('check'));
      li.appendChild(el('span', null, it));
      boxList.appendChild(li);
    });
    inBox.appendChild(boxList);
    info.appendChild(inBox);

    var V = T.delivery;
    var deliver = rv(el('div', 'lc-panel'), 'delivery');
    deliver.appendChild(el('h3', null, V.title));
    var field = el('div', 'lc-field');
    var cityLabel = el('label', null, V.label);
    cityLabel.setAttribute('for', 'lc-city');
    field.appendChild(cityLabel);
    var select = el('select', 'lc-input');
    select.id = 'lc-city';
    key(select, 'city');
    V.cities.forEach(function (c, i) {
      var opt = el('option', null, c[0]);
      opt.value = String(i);
      if (i === S.city) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      ctx.set({ city: Number(select.value) });
    });
    field.appendChild(select);
    deliver.appendChild(field);
    var city = V.cities[S.city] || V.cities[0];
    var eta = el('div', 'lc-eta');
    eta.setAttribute('aria-live', 'polite');
    eta.setAttribute('data-eta', city[1] + '-' + city[2]);
    eta.appendChild(
      el(
        'strong',
        null,
        fill(V.arrives, {
          from: ctx.num(T.ship.day + city[1]),
          to: ctx.num(T.ship.day + city[2]),
          month: T.ship.month
        })
      )
    );
    eta.appendChild(el('span', null, fill(V.ships, { day: ctx.num(T.ship.day), month: T.ship.month })));
    deliver.appendChild(eta);
    var free = el('span', 'lc-tag', V.free);
    free.setAttribute('data-tone', 'success');
    deliver.appendChild(free);
    info.appendChild(deliver);

    var W = T.warranty;
    var warranty = rv(el('div', 'lc-panel'), 'warranty');
    var shield = el('span', 'lc-shield');
    shield.setAttribute('aria-hidden', 'true');
    shield.appendChild(ctx.icon('check'));
    warranty.appendChild(shield);
    warranty.appendChild(el('h3', null, W.title));
    warranty.appendChild(el('p', null, W.text));
    var care = b('lc-more', W.more, 'care', function (ev) {
      ctx.set(function (s) {
        s.addons = s.addons.slice();
        s.addons[1] = true;
      });
      toast(W.added);
      ctx.reveal('[data-anchor="order"]');
    });
    if (S.addons[1]) care.disabled = true;
    warranty.appendChild(care);
    info.appendChild(warranty);
    page.appendChild(info);

    // ---------- The pre-order ----------
    var order = section('order');
    order.appendChild(rv(head(O.kicker, O.title), 'order-head'));
    var ob = rv(el('div', 'lc-order'), 'order');
    var oart = el('div', 'lc-order-art');
    oart.appendChild(product('order', S.tint, { follow: true, glow: true, turn: -22, tilt: -10 }));
    oart.appendChild(picked());
    ob.appendChild(oart);
    var panel = el('div', 'lc-order-panel');
    panel.appendChild(el('h3', null, T.product));
    var oprice = el('div', 'lc-price');
    oprice.appendChild(moneyIn('strong', T.price.now));
    oprice.appendChild(moneyIn('s', T.price.was));
    panel.appendChild(oprice);
    var colourField = el('div', 'lc-field');
    var colourLabel = el('span', 'lc-label', O.colour);
    colourField.appendChild(colourLabel);
    var oswatches = swatches('order-colour-', O.colour);
    colourField.appendChild(oswatches);
    colourField.appendChild(picked());
    panel.appendChild(colourField);
    var sold = soldOut(S.colour);
    if (!sold) {
      var qtyField = el('div', 'lc-field');
      var qtyLabel = el('span', 'lc-label', O.qty);
      qtyLabel.id = 'lc-qty';
      qtyField.appendChild(qtyLabel);
      var qrow = el('div', 'lc-row');
      var qs = stepper(
        S.qty,
        O.less,
        O.more,
        ['qty-less', 'qty-more'],
        function () {
          ctx.set({ qty: Math.max(1, S.qty - 1) });
        },
        function () {
          ctx.set({ qty: Math.min(MAX, S.qty + 1) });
        }
      );
      qs.setAttribute('role', 'group');
      qs.setAttribute('aria-labelledby', 'lc-qty');
      qrow.appendChild(qs);
      qrow.appendChild(el('span', 'lc-note', O.max));
      qtyField.appendChild(qrow);
      panel.appendChild(qtyField);

      var adds = el('div', 'lc-field');
      adds.appendChild(el('span', 'lc-label', O.addons));
      var addList = el('div', 'lc-addons');
      O.extras.forEach(function (x, i) {
        var row = el('label', 'lc-addon');
        row.setAttribute('data-on', String(!!S.addons[i]));
        var box = el('input');
        box.type = 'checkbox';
        box.id = 'lc-addon-' + i;
        box.checked = !!S.addons[i];
        key(box, 'addon-' + i);
        box.addEventListener('change', function () {
          ctx.set(function (s) {
            s.addons = s.addons.slice();
            s.addons[i] = box.checked;
          });
        });
        row.appendChild(box);
        var words = el('span');
        words.appendChild(el('strong', null, x[0]));
        words.appendChild(el('small', null, x[2]));
        row.appendChild(words);
        row.appendChild(moneyIn('b', x[1], { signDisplay: 'always' }));
        addList.appendChild(row);
      });
      adds.appendChild(addList);
      panel.appendChild(adds);

      var each = unit({ addons: S.addons });
      var sum = each * S.qty;
      var tot = el('div', 'lc-total');
      tot.appendChild(el('span', null, O.total));
      var sumNode = moneyIn('strong', sum);
      sumNode.setAttribute('data-total', String(sum));
      sumNode.setAttribute('aria-live', 'polite');
      tot.appendChild(sumNode);
      var parts4 = sum % 4 ? 2 : 0;
      var split = el('small');
      split.appendChild(
        ctx.rich(O.split, {
          money: money(sum / 4, { minimumFractionDigits: parts4, maximumFractionDigits: parts4 })
        })
      );
      tot.appendChild(split);
      panel.appendChild(tot);
      panel.appendChild(recipe(O.add, 'add', addToCart));
      panel.appendChild(el('p', 'lc-note', fill(O.ships, { day: ctx.num(T.ship.day), month: T.ship.month })));
    } else {
      // The sold-out colour: a note when it is back.
      var N = O.notify;
      var mine = S.notify.colour === S.colour ? S.notify.status : null;
      var nb = el('div', 'lc-notify');
      nb.appendChild(el('strong', null, N.title));
      nb.appendChild(el('p', null, N.text));
      var nl = el('label', 'lc-hide', N.label);
      nl.setAttribute('for', 'lc-notify-email');
      nb.appendChild(nl);
      var line = el('div', 'lc-subscribe');
      var email = el('input', 'lc-input');
      email.id = 'lc-notify-email';
      email.type = 'email';
      email.dir = 'ltr';
      email.placeholder = N.placeholder;
      email.setAttribute('autocomplete', 'email');
      email.value = S.notify.email;
      key(email, 'notify-email');
      if (mine === 'empty' || mine === 'invalid') {
        email.setAttribute('aria-invalid', 'true');
        email.setAttribute('aria-describedby', 'lc-notify-msg');
      }
      email.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.notify.email = email.value;
        });
      });
      email.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') sendNotify(email);
      });
      line.appendChild(email);
      line.appendChild(
        recipe(N.button, 'notify-send', function () {
          sendNotify(email);
        })
      );
      nb.appendChild(line);
      if (mine) {
        var msg = el('span', 'lc-msg');
        msg.id = 'lc-notify-msg';
        msg.setAttribute('role', mine === 'done' ? 'status' : 'alert');
        msg.setAttribute('data-tone', mine === 'done' ? 'success' : 'danger');
        msg.appendChild(ctx.icon(mine === 'done' ? 'check' : 'close'));
        var said = el('span');
        if (mine === 'done') {
          var parts = fill(N.done, { colour: T.colours[S.colour][0] }).split('{email}');
          said.appendChild(document.createTextNode(parts[0]));
          said.appendChild(el('bdi', null, S.notify.email));
          said.appendChild(document.createTextNode(parts[1] || ''));
        } else said.textContent = N[mine];
        msg.appendChild(said);
        nb.appendChild(msg);
      }
      panel.appendChild(nb);
    }
    ob.appendChild(panel);
    order.appendChild(ob);
    page.appendChild(order);

    // ---------- Questions ----------
    var faq = section('faq');
    faq.appendChild(rv(head('', T.faqTitle), 'faq-head'));
    var fq = el('div', 'lc-acc');
    T.faq.forEach(function (item, i) {
      var open = !!S.faq[i];
      var box = el('div', 'lc-q');
      box.setAttribute('data-open', String(open));
      var h = el('h3');
      var k = b('lc-q-head lc-reset', null, 'faq-' + i, function () {
        ctx.set(function (s) {
          s.faq = s.faq.slice();
          s.faq[i] = !s.faq[i];
        });
      });
      k.setAttribute('aria-expanded', String(open));
      k.setAttribute('aria-controls', 'lc-faq-' + i);
      k.appendChild(el('span', null, item[0]));
      k.appendChild(ctx.icon('chevron'));
      h.appendChild(k);
      box.appendChild(h);
      var a = el('p', null, item[1]);
      a.id = 'lc-faq-' + i;
      a.hidden = !open;
      box.appendChild(a);
      fq.appendChild(box);
    });
    faq.appendChild(fq);
    page.appendChild(faq);

    // ---------- The footer ----------
    // The identity's footer: the product links go to their places; the others are sample links.
    page.appendChild(
      ctx.footer({
        brand: brandMark(),
        about: T.about,
        columns: T.columns.map(function (c, ci) {
          return {
            title: c[0],
            links: c[1].map(function (x, xi) {
              return {
                id: xi,
                label: x,
                onClick: function (ev) {
                  if (ci === 0) goTo(['', 'compare', 'specs'][xi], ev);
                }
              };
            })
          };
        }),
        rights: T.footer,
        legal: [],
        bottom: [ctx.langSwitch()],
        toTop: {
          label: T.top,
          k: 'up',
          onClick: function (ev) {
            goTo('', ev);
          }
        }
      })
    );
    wrap.appendChild(page);

    // ---------- The layer: the drawer, the cart, the dialogs, the toast ----------
    function overlay(kind) {
      var o = el('div', 'lc-overlay');
      o.setAttribute('data-kind', kind);
      o.addEventListener('click', function (e) {
        if (e.target === o && !S.paying) closing(o.getRootNode());
      });
      return o;
    }
    function dialogBox(cls, title, name, closeLabel) {
      var d = el('div', cls);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'lc-dlg-' + name);
      var hd = el('div', 'lc-dialog-head');
      var h = el('h2', null, title);
      h.id = 'lc-dlg-' + name;
      hd.appendChild(h);
      var x = iconKey('lc-close', 'close', closeLabel, name + '-close', function (ev) {
        closing(rootOf(ev));
      });
      hd.appendChild(x);
      d.appendChild(hd);
      return { box: d, close: x };
    }

    if (S.cart) {
      var co = overlay('cart');
      var cd2 = dialogBox('lc-cart', C.title, 'cart', C.close);
      cd2.close.setAttribute('data-first', 'true');
      var cart = cd2.box;
      cart.setAttribute('data-scroll', 'cart');
      var lines = el('div', 'lc-lines');
      if (S.removed) {
        var gone = el('div', 'lc-undo');
        gone.setAttribute('role', 'status');
        gone.appendChild(
          el('span', null, fill(C.removed, { name: T.product + ' (' + T.colours[S.removed.item.colour][0] + ')' }))
        );
        var back = b('lc-reset', null, 'undo', undo);
        back.appendChild(ctx.icon('undo'));
        back.appendChild(el('span', null, C.undo));
        gone.appendChild(back);
        lines.appendChild(gone);
      }
      if (!S.items.length) {
        var empty = el('div', 'lc-empty');
        empty.appendChild(el('span', 'lc-bag'));
        empty.appendChild(el('p', null, C.empty));
        empty.appendChild(
          b('lc-more', C.keep, 'cart-keep', function (ev) {
            closing(rootOf(ev));
          })
        );
        lines.appendChild(empty);
      }
      S.items.forEach(function (it) {
        var line = el('div', 'lc-line');
        line.setAttribute('data-line', String(it.id));
        var thumb = el('span', 'lc-thumb');
        thumb.appendChild(product('thumb', it.colour, { turn: -26, tilt: -10 }));
        line.appendChild(thumb);
        var main = el('div', 'lc-line-main');
        main.appendChild(el('strong', null, T.product));
        main.appendChild(el('span', null, T.colours[it.colour][0]));
        O.extras.forEach(function (x, i) {
          if (it.addons[i]) main.appendChild(el('span', null, '+ ' + x[0]));
        });
        var row = el('div', 'lc-line-row');
        row.appendChild(
          stepper(
            it.qty,
            O.less,
            O.more,
            ['cq-less-' + it.id, 'cq-more-' + it.id],
            function () {
              lineQty(it.id, -1);
            },
            function () {
              lineQty(it.id, 1);
            },
            true
          )
        );
        row.appendChild(
          b('lc-remove', C.remove, 'remove-' + it.id, function (ev) {
            removeLine(it.id, ev);
          })
        );
        var linePrice = moneyIn('b', unit(it) * it.qty);
        linePrice.setAttribute('data-price', String(unit(it) * it.qty));
        row.appendChild(linePrice);
        main.appendChild(row);
        line.appendChild(main);
        lines.appendChild(line);
      });
      cart.appendChild(lines);
      if (S.items.length) {
        var cf = el('div', 'lc-cart-foot');
        var sub = subtotal();
        [
          [C.subtotal, sub, false],
          [C.shipping, C.free, false],
          [C.total, sub, true]
        ].forEach(function (r) {
          var d = el('div');
          if (r[2]) {
            d.setAttribute('data-total', 'true');
            d.setAttribute('data-sum', String(sub));
          }
          d.appendChild(el('span', null, r[0]));
          d.appendChild(typeof r[1] === 'string' ? el('span', null, r[1]) : moneyIn('span', r[1]));
          cf.appendChild(d);
        });
        if (S.paying) {
          var wait = el('div', 'lc-sending');
          wait.setAttribute('role', 'status');
          wait.appendChild(el('span', 'lc-spinner'));
          wait.appendChild(el('span', null, C.paying));
          cf.appendChild(wait);
        } else cf.appendChild(recipe(C.checkout, 'checkout', checkout));
        cf.appendChild(el('p', null, C.note));
        cart.appendChild(cf);
      }
      co.appendChild(cart);
      ctx.layer.appendChild(co);
    }

    if (S.dialog === 'video') {
      var VI = T.video;
      var chapter = Math.min(VI.chapters.length - 1, Math.floor(S.at * VI.chapters.length));
      var vo = overlay('dialog');
      var vd = dialogBox('lc-dialog', VI.title, 'video', VI.close).box;
      vd.setAttribute('data-wide', 'true');
      var vb = el('div', 'lc-dialog-body');
      vb.setAttribute('data-scroll', 'video');
      var player = el('div', 'lc-player');
      player.appendChild(
        product('film', S.tint, {
          follow: true,
          glow: true,
          float: S.playing,
          turn: [-30, 0, 30][chapter],
          tilt: -10
        })
      );
      var big = b('lc-big-play', null, 'video-big', togglePlay);
      big.setAttribute('aria-label', S.playing ? VI.pause : VI.play);
      big.setAttribute('aria-pressed', String(S.playing));
      big.setAttribute('data-first', 'true');
      function playGlyph(node) {
        if (S.playing) {
          var pz = el('span', 'lc-pause');
          pz.appendChild(el('span'));
          pz.appendChild(el('span'));
          node.appendChild(pz);
        } else node.appendChild(ctx.icon('play'));
      }
      playGlyph(big);
      player.appendChild(big);
      player.appendChild(el('p', null, VI.chapters[chapter]));
      vb.appendChild(player);
      var controls = el('div', 'lc-controls');
      var pp = b('lc-round lc-reset', null, 'video-play', togglePlay);
      pp.setAttribute('aria-label', S.playing ? VI.pause : VI.play);
      pp.setAttribute('aria-pressed', String(S.playing));
      playGlyph(pp);
      controls.appendChild(pp);
      var progress = el('span', 'lc-bar');
      var fillBar = el('span');
      fillBar.style.inlineSize = Math.round(S.at * 100) + '%';
      progress.appendChild(fillBar);
      progress.setAttribute('role', 'progressbar');
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', '100');
      progress.setAttribute('aria-valuenow', String(Math.round(S.at * 100)));
      progress.setAttribute('aria-label', VI.title);
      controls.appendChild(progress);
      var stamp = function (n) {
        return ctx.num(Math.floor(n / 60)) + ':' + ctx.num(n % 60, { minimumIntegerDigits: 2 });
      };
      var time = el('span', 'lc-time', stamp(Math.round(S.at * VI.length)) + ' / ' + stamp(VI.length));
      time.dir = 'ltr';
      controls.appendChild(time);
      var mute = b('lc-round lc-reset', null, 'video-mute', function () {
        ctx.set({ muted: !S.muted });
      });
      mute.setAttribute('aria-label', S.muted ? VI.unmute : VI.mute);
      mute.setAttribute('aria-pressed', String(S.muted));
      var speaker = el('span', 'lc-speaker');
      speaker.setAttribute('data-muted', String(S.muted));
      mute.appendChild(speaker);
      controls.appendChild(mute);
      vb.appendChild(controls);
      var chapters = el('div', 'lc-chapters');
      VI.chapters.forEach(function (c, i) {
        var ch = b(null, ctx.num(i + 1) + '. ' + c, 'chapter-' + i, function () {
          ctx.set({ at: i / VI.chapters.length + 0.001 });
        });
        ch.setAttribute('aria-label', fill(VI.chapter, { name: c }));
        if (i === chapter) ch.setAttribute('aria-current', 'true');
        chapters.appendChild(ch);
      });
      vb.appendChild(chapters);
      vd.appendChild(vb);
      vo.appendChild(vd);
      ctx.layer.appendChild(vo);
    }

    if (S.dialog === 'done' && S.order) {
      var DN = T.done;
      var od = overlay('dialog');
      var dd = dialogBox('lc-dialog', DN.title, 'done', DN.close).box;
      var db = el('div', 'lc-dialog-body');
      db.setAttribute('data-scroll', 'done');
      var ok = el('div', 'lc-done');
      ok.setAttribute('role', 'status');
      ok.appendChild(ctx.icon('check'));
      ok.appendChild(el('h3', null, DN.title));
      var receipt = el('dl', 'lc-receipt');
      [
        [DN.number, '#' + ctx.num(S.order.n, { useGrouping: false })],
        [DN.pieces, ctx.num(S.order.pieces)],
        [DN.total, money(S.order.total)]
      ].forEach(function (r, i) {
        var d = el('div');
        d.appendChild(el('dt', null, r[0]));
        var v = el('dd');
        v.appendChild(typeof r[1] === 'string' ? el('bdi', null, r[1]) : r[1]);
        if (i === 0) v.setAttribute('data-order', String(S.order.n));
        if (i === 2) v.setAttribute('data-amount', String(S.order.total));
        d.appendChild(v);
        receipt.appendChild(d);
      });
      ok.appendChild(receipt);
      ok.appendChild(el('p', null, fill(DN.text, { day: ctx.num(T.ship.day), month: T.ship.month })));
      var fine = recipe(DN.close, 'done-ok', function (ev) {
        closing(rootOf(ev));
      });
      ok.appendChild(fine);
      db.appendChild(ok);
      dd.appendChild(db);
      od.appendChild(dd);
      ctx.layer.appendChild(od);
    }

    // The site extras the identity chooses: the WhatsApp key, back to the top, and «Pre-order» in a bar on a phone.
    ctx.whatsapp();
    ctx.toTop({
      onClick: function (ev) {
        goTo('', ev);
      }
    });
    ctx.stickyCta(T.preorder, {
      onClick: function (ev) {
        goTo('order', ev);
      }
    });
    if (S.toast) {
      var bottom = el('div', 'lc-bottom');
      var tt = el('div', 'lc-toast');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(el('span', null, S.toast));
      bottom.appendChild(tt);
      ctx.layer.appendChild(bottom);
    }

    // Esc closes what is open on top (and tells the engine it was used); Tab stays inside an open dialog.
    ctx.layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (S.drawer || S.cart || S.dialog)) {
        e.preventDefault();
        if (!S.paying) closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[role="dialog"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
        return !n.disabled;
      });
      if (!list.length) return;
      var active = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && active === list[0]) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && active === list[list.length - 1]) {
        e.preventDefault();
        list[0].focus();
      }
    });

    // ---------- What runs while the example is on screen ----------
    if (ctx.live) {
      live.watchers.forEach(function (w) {
        w.disconnect();
      });
      live.watchers = [];
      window.clearInterval(live.ticker);
      // The countdown changes its numbers in place (no new drawing), as long as this drawing is on screen.
      var ticker = window.setInterval(function () {
        if (!wrap.isConnected) {
          window.clearInterval(ticker);
          return;
        }
        paint(S.launch - Date.now());
      }, 1000);
      live.ticker = ticker;
      if (pending.length) {
        var seenWatch = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting || !e.target.isConnected) return;
            var name = e.target.getAttribute('data-rv');
            seenWatch.unobserve(e.target);
            e.target.setAttribute('data-in', 'true');
            ctx.keep(function (s) {
              s.seen[name] = true;
            });
            countUp(counters[name]);
          });
        });
        pending.forEach(function (n) {
          seenWatch.observe(n);
        });
        live.watchers.push(seenWatch);
      }
      // The side progress marks the feature that takes the most of the window.
      if (typeof IntersectionObserver === 'function') {
        var shown = {};
        var railWatch = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (e) {
              shown[e.target.getAttribute('data-feature')] = e.isIntersecting ? e.intersectionRect.height : 0;
            });
            var best = -1;
            var most = 0;
            Object.keys(shown).forEach(function (k) {
              if (shown[k] > most) {
                most = shown[k];
                best = Number(k);
              }
            });
            if (best < 0 || best === S.feature) return;
            ctx.keep({ feature: best });
            railKeys.forEach(function (x, j) {
              if (j === best) x.setAttribute('aria-current', 'true');
              else x.removeAttribute('aria-current');
            });
          },
          { threshold: [0, 0.25, 0.5, 0.75, 1] }
        );
        featNodes.forEach(function (n) {
          railWatch.observe(n);
        });
        live.watchers.push(railWatch);
      }
      // A colour just picked: the drawings start from the one they showed, then move to it softly.
      if (S.tint !== S.colour) {
        var to = S.colour;
        Promise.resolve().then(function () {
          if (!wrap.isConnected) return;
          var list = wrap.getRootNode().querySelectorAll('[data-follow]');
          var ready = 0;
          Array.prototype.forEach.call(list, function (n) {
            if (getComputedStyle(n).color) ready += 1;
          });
          Array.prototype.forEach.call(list, function (n) {
            n.setAttribute('data-tone', String(to));
          });
          ctx.keep({ tint: to });
          return ready;
        });
      }
      // A key to focus once this drawing is on screen (the confirmation after the checkout).
      if (S.focus) {
        var want = S.focus;
        ctx.keep({ focus: null });
        Promise.resolve().then(function () {
          if (wrap.isConnected) focusKey(wrap.getRootNode(), want);
        });
      }
    }

    return wrap;
  }

  H.scenes.launch = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
