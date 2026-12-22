/*
 * Preview scene: an online store with several pages (owner's request, 2026-11-30: five examples per project type,
 * «as if it were a real experience, with most of what a store has»). Browser: window.Hawiya.scenes.store.
 *
 * A Saudi home and kitchen store (coffee and serving, kitchen, tableware, decor and incense, textiles); its name is
 * the identity's. The products are drawn with shapes and gradients only, in six finishes mixed from the identity's
 * own colours. What works: an announcement bar whose messages turn; a header with the logo, a mega menu (hover or
 * click: the departments, their pieces and an offer tile), a search that suggests departments and products as you
 * type (arrow keys, Enter), the account key (a sign-in dialog by mobile number and a code, then a menu), the wishlist
 * and the cart with their counts, and a drawer on a narrow preview. Home: a hero slider (it turns by itself and
 * stops under the pointer, dots and arrows), the perks, department tiles, a «best sellers» rail with quick add, a
 * flash sale with a live countdown (its numbers change in place), the brand's story, reviews and a newsletter that
 * reveals a discount code. A department page: filters (a price range with two handles, colours, sizes, rating, in
 * stock) that filter live with their counts, active filter chips, sorting, a grid or a list, «load more» with a
 * skeleton, an empty state, and a filter drawer on a narrow preview. A product page: a gallery (thumbnails, zoom
 * under the pointer, a pager on a narrow preview), colour and size (sold-out sizes disabled), quantity, «add to cart»
 * that flies to the cart key, the wishlist, a delivery estimate by city, tabs (description, specs, reviews with a
 * form), «frequently bought together» with its total, and the pieces viewed lately. The cart drawer and the cart page
 * (quantities, remove with undo, one promo code that works, a free shipping bar, the 15% VAT line), a checkout in
 * steps (an address that is checked, shipping, payment with a card form that checks only the format, a review, the
 * confirmation with an order number), order tracking by number, the wishlist page, and a footer with links, drawn
 * payment badges and the language and currency selects (prices change currency everywhere).
 *
 * The identity's store and payment (ctx.site.commerce, add-ons batch 5 part C) decides: the product card (classic,
 * minimal, the name over the picture, or a row: a department then shows as a list), the rating (stars or ★ 4.6 (128),
 * ctx.rating), where the cart opens (the drawer or its own page), the checkout (in steps, or the address, shipping and
 * payment on one page with one key), the ways to pay (the card for mada, Visa and Mastercard, a wallet named Apple Pay
 * or STC Pay, cash on delivery, instalments named tabby or tamara; the badges by name through ctx.payBadges, never a
 * drawn logo), the pay-later line on the product page (ctx.installments, in riyals) and the invoice the confirmation
 * shows (a receipt, or the look of a simplified tax invoice with a decorative QR mark, ctx.invoice). Each shipping
 * method says the day it arrives.
 *
 * The text below is sample content of the store, in both preview languages; it is not the tool's own interface text
 * (that lives in picker/i18n/). The DOM is built with createElement and textContent only (the few line icons the
 * identity's set has no meaning for are SVG paths made with createElementNS); main keys come from the identity's
 * button recipe through ctx.button. What the user did lives in ctx.state. Styles use only the identity's CSS
 * variables and logical properties; the reduce-motion rule stops every movement.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var turns = {}; // from page to page (ctx.pages): what the last drawing showed
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      notes: [
        'شحن مجاني للطلبات فوق {money}',
        'إرجاع مجاني خلال {n} يومًا من الاستلام',
        'خصم {n}٪ على أول طلب بالرمز {code}'
      ],
      notesLabel: 'إعلانات المتجر',
      notePrev: 'الإعلان السابق',
      noteNext: 'الإعلان التالي',
      tagline: 'أدوات المنزل والمطبخ',
      menu: ['القائمة', 'إغلاق القائمة'],
      nav: {
        shop: 'الأقسام',
        label: 'أقسام المتجر',
        links: [
          ['new', 'وصل حديثًا'],
          ['best', 'الأكثر مبيعًا'],
          ['sale', 'العروض'],
          ['track', 'تتبّع طلبك']
        ],
        all: 'عرض القسم كاملًا',
        promo: ['عروض نهاية العام', 'خصم حتى {n}٪ على قطع مختارة', 'تسوّق العروض']
      },
      search: {
        label: 'ابحث في المتجر',
        placeholder: 'ابحث عن منتج أو قسم',
        submit: 'بحث',
        popular: 'الأكثر بحثًا',
        terms: ['دلة', 'مبخرة', 'وسادة', 'صينية'],
        cats: 'الأقسام',
        products: 'المنتجات',
        all: 'عرض كل النتائج لـ «{q}»',
        none: 'لا نتائج لـ «{q}». جرّب كلمة أخرى.',
        results: 'نتائج البحث عن «{q}»'
      },
      account: {
        signIn: 'تسجيل الدخول',
        mine: 'حسابي',
        menu: 'قائمة الحساب',
        hello: 'أهلًا بك',
        orders: 'تتبّع طلباتي',
        wishlist: 'قائمة الأمنيات',
        out: 'تسجيل الخروج',
        outDone: 'سجّلت خروجك. ننتظرك قريبًا.'
      },
      signin: {
        title: 'تسجيل الدخول',
        lead: 'اكتب رقم جوالك ونرسل لك رمز تحقق، دون كلمة مرور.',
        phone: 'رقم الجوال',
        send: 'أرسل الرمز',
        sending: 'جارٍ الإرسال…',
        phoneErr: 'اكتب رقم جوال سعوديًا يبدأ بـ 05 ويتكون من عشرة أرقام.',
        sent: 'أرسلنا رمزًا من أربعة أرقام إلى',
        hint: 'هذا مثال: أي أربعة أرقام تكفي.',
        code: 'رمز التحقق',
        codeErr: 'رمز التحقق أربعة أرقام.',
        verify: 'تحقّق وادخل',
        change: 'تغيير الرقم',
        close: 'إغلاق',
        welcome: 'أهلًا بك! سجّلت دخولك.'
      },
      wish: {
        key: 'قائمة الأمنيات، فيها: {n}',
        add: 'أضف {name} إلى قائمة الأمنيات',
        remove: 'احذف {name} من قائمة الأمنيات',
        added: 'أُضيف إلى قائمة الأمنيات',
        removed: 'حُذف من قائمة الأمنيات'
      },
      cartKey: 'السلة، عدد القطع: {n}',
      money: '{n} {c}',
      currencies: [
        ['ر.س', 'الريال السعودي'],
        ['درهم', 'الدرهم الإماراتي'],
        ['دولار', 'الدولار الأمريكي']
      ],
      plural: {
        products: {
          zero: 'لا منتجات',
          one: 'منتج واحد',
          two: 'منتجان',
          few: '{n} منتجات',
          many: '{n} منتجًا',
          other: '{n} منتج'
        },
        reviews: {
          zero: 'لا تقييمات بعد',
          one: 'تقييم واحد',
          two: 'تقييمان',
          few: '{n} تقييمات',
          many: '{n} تقييمًا',
          other: '{n} تقييم'
        }
      },
      cities: ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة', 'أبها', 'تبوك'],
      colours: ['أبيض', 'رملي', 'زيتي', 'نيلي', 'فحمي', 'طيني'],
      sizes: ['صغير', 'متوسط', 'كبير'],
      cats: [
        ['القهوة والضيافة', 'دلال وفناجين وصوانٍ لضيافة تليق بضيوفك'],
        ['المطبخ', 'قدور وألواح وأوعية لطبخ أسهل'],
        ['المائدة', 'أطباق وكاسات ومفارش لسفرة أنيقة'],
        ['الديكور والبخور', 'مباخر وفوانيس ومزهريات تملأ البيت دفئًا'],
        ['المفروشات', 'وسائد وبطانيات وسجاد بنقوش محلية']
      ],
      items: [
        ['دلة «سمر»', 'دلة قهوة بمقبض مريح وصبّ دقيق، تحفظ حرارة القهوة طويلًا.', 'نحاس مطلي بطبقة آمنة للطعام'],
        ['طقم فناجين «نخلة»', 'فناجين خزفية رقيقة بنقش نخلة صغير، تُغسل في غسالة الأطباق.', 'خزف صيني'],
        ['صحن تمر بغطاء', 'صحن تمر بغطاء محكم يحفظ التمر طريًا ويزيّن الطاولة.', 'سيراميك مزجج'],
        ['صينية تقديم من خشب الزيتون', 'صينية مصقولة باليد بمقبضين، تتسع للفناجين وأطباق الحلا.', 'خشب زيتون طبيعي'],
        ['ترمس شاي وقهوة', 'يحفظ الحرارة ساعات طويلة، بزر صبّ يعمل بيد واحدة.', 'فولاذ مقاوم للصدأ بعزل مزدوج'],
        ['قدر حجري للطبخ البطيء', 'قدر ثقيل يوزّع الحرارة بالتساوي، مثالي للمرق والأرز.', 'حجر طبيعي بطلاء غير لاصق'],
        ['لوح تقطيع من خشب الزيتون', 'لوح متين بحواف ناعمة، يصلح للتقطيع والتقديم معًا.', 'خشب زيتون طبيعي'],
        ['أوعية خلط زجاجية', 'ثلاثة أحجام تتداخل لتوفير المساحة، بأغطية محكمة.', 'زجاج مقوّى'],
        ['إبريق ماء زجاجي', 'إبريق خفيف بفوهة لا تُقطّر، يكفي العائلة كلها.', 'زجاج بوروسيليكات'],
        ['طقم أطباق «رمل»', 'أطباق بلون الرمل وحواف مصقولة، للعشاء اليومي والعزائم.', 'خزف حجري'],
        ['مفرش طاولة من الكتان', 'مفرش ناعم يُغسل بسهولة ويضيف لمسة دافئة للسفرة.', 'كتان طبيعي'],
        ['كاسات زجاج منقوشة', 'كاسات بنقش هندسي ناعم للعصير والماء.', 'زجاج منقوش'],
        ['مبخرة «سدو» من السيراميك', 'مبخرة بنقش السدو وقاعدة ثابتة تحمل الجمر بأمان.', 'سيراميك مقاوم للحرارة'],
        ['فانوس معدني منقوش', 'فانوس يتسلل ضوؤه من النقوش فيرسم ظلالًا جميلة على الجدار.', 'حديد مطلي بالبودرة'],
        ['مزهرية فخارية', 'مزهرية مشغولة يدويًا، تناسب الورد المجفف والطبيعي.', 'فخار مشغول يدويًا'],
        ['شموع معطّرة بالعود', 'ثلاث شموع برائحة العود والعنبر، تدوم طويلًا.', 'شمع الصويا'],
        ['وسادة مطرّزة بنقش السدو', 'وسادة بتطريز يدوي وحشوة ناعمة، غطاؤها يُخلع ويُغسل.', 'قطن وصوف'],
        ['بطانية قطنية منسوجة', 'بطانية خفيفة ودافئة لليالي الشتاء وجلسات الحديقة.', 'قطن منسوج'],
        ['سجادة صلاة مبطّنة', 'سجادة ناعمة بتبطين مريح للركبتين، سهلة الطي والحمل.', 'قطن مع إسفنج طبي'],
        ['سلة تخزين من الخوص', 'سلة من خوص النخيل للبطانيات والألعاب والمجلات.', 'خوص نخيل طبيعي']
      ],
      card: {
        quick: 'أضف للسلة',
        quickLabel: 'أضف {name} إلى السلة',
        out: 'نفدت الكمية',
        isNew: 'جديد',
        off: 'خصم {n}٪',
        sold: 'بيع {n}٪',
        rating: 'التقييم {r} من {max}'
      },
      home: {
        slider: {
          label: 'العروض الرئيسية',
          prev: 'الشريحة السابقة',
          next: 'الشريحة التالية',
          go: 'الشريحة {n}'
        },
        slides: [
          [
            'تشكيلة الشتاء',
            'دفء البيت يبدأ من التفاصيل',
            'بطانيات منسوجة ووسائد بنقش السدو، صنعتها أيدٍ محلية.',
            'تسوّق المفروشات'
          ],
          ['قهوة الضيافة', 'فنجان يليق بضيفك', 'دلال وفناجين وصوانٍ تجمع الأصالة وسهولة الاستخدام.', 'تسوّق الضيافة'],
          ['عروض نهاية العام', 'خصم حتى {n}٪ على قطع مختارة', 'العرض لفترة محدودة وحتى نفاد الكمية.', 'تسوّق العروض']
        ],
        perks: [
          ['شحن مجاني', 'للطلبات فوق {money}'],
          ['إرجاع سهل', 'خلال {n} يومًا من الاستلام'],
          ['دفع آمن', 'بطاقات وتقسيط ودفع عند الاستلام'],
          ['صنعة محلية', 'من حرفيين في أنحاء المملكة']
        ],
        catsTitle: 'تسوّق حسب القسم',
        bestTitle: 'الأكثر مبيعًا',
        more: 'عرض الكل',
        railPrev: 'المنتجات السابقة',
        railNext: 'المنتجات التالية',
        flash: {
          title: 'عروض اليوم',
          lead: 'خصومات تنتهي مع نهاية العدّاد، والكميات محدودة.',
          ends: 'ينتهي العرض بعد',
          units: ['ساعة', 'دقيقة', 'ثانية'],
          more: 'كل العروض'
        },
        story: {
          kicker: 'قصتنا',
          title: 'صنعة محلية لبيت يشبهك',
          text: [
            'بدأنا من ورشة صغيرة في الرياض بفكرة بسيطة: أن تجد في بيتك قطعًا جميلة صنعتها أيدٍ من هنا.',
            'اليوم نعمل مع حرفيين في أنحاء المملكة، ونختار كل قطعة بعناية لتعيش معك سنوات.'
          ],
          facts: [
            [40, '+{n}', 'حرفيًا وحرفية نعمل معهم'],
            [12, '+{n}', 'مدينة يصلها طلبك في يومين'],
            [98, '{n}٪', 'من عملائنا يعودون للشراء']
          ]
        },
        reviewsTitle: 'ماذا يقول عملاؤنا',
        reviews: [
          [
            'نورة العتيبي',
            'الرياض',
            5,
            0,
            'الدلة جميلة جدًا وتحفظ القهوة حارة طوال الجلسة. التغليف كان أنيقًا ووصلت في يومين.'
          ],
          ['عبدالرحمن الشهري', 'أبها', 5, 12, 'المبخرة ثابتة ونقشها أجمل من الصور، وصارت أول ما يلاحظه الضيوف.'],
          ['ريم القحطاني', 'جدة', 4, 17, 'البطانية ناعمة ودافئة واللون مطابق للصورة. أتمنى أن تتوفر مقاسات أكبر.']
        ],
        reviewOf: 'المنتج: {name}',
        news: {
          title: 'خصم {n}٪ على أول طلب',
          text: 'اشترك في نشرتنا لتصلك العروض والتشكيلات الجديدة قبل غيرك.',
          label: 'بريدك الإلكتروني',
          send: 'اكشف الرمز',
          err: 'اكتب بريدًا صحيحًا، مثل name@example.com',
          done: 'هذا رمزك:',
          use: 'اكتبه في السلة قبل الدفع.',
          copy: 'نسخ الرمز',
          copied: 'نُسخ الرمز'
        }
      },
      cat: {
        home: 'الرئيسية',
        all: 'كل المنتجات',
        lead: 'قطع مختارة لبيتك، والأسعار شاملة الضريبة.',
        filters: {
          title: 'تصفية',
          open: 'تصفية',
          close: 'إغلاق التصفية',
          category: 'القسم',
          all: 'كل الأقسام',
          price: 'السعر',
          min: 'أقل سعر',
          max: 'أعلى سعر',
          colours: 'اللون',
          sizes: 'المقاس',
          rating: 'التقييم',
          ratingUp: '{n} نجوم فأكثر',
          stock: 'المتوفر فقط',
          clear: 'مسح الكل',
          show: 'اعرض النتائج',
          active: 'التصفية المختارة',
          remove: 'إزالة: {name}',
          range: '{min} إلى {max}'
        },
        sort: {
          label: 'ترتيب حسب',
          options: ['الأكثر مبيعًا', 'الأحدث', 'السعر: من الأقل', 'السعر: من الأعلى', 'الأعلى تقييمًا']
        },
        view: { label: 'طريقة العرض', grid: 'شبكة', list: 'قائمة' },
        more: 'عرض المزيد',
        shown: 'عرضنا {n} من {total}',
        loading: 'جارٍ تحميل المزيد…',
        empty: {
          title: 'لا منتجات تطابق اختيارك',
          text: 'جرّب إزالة بعض خيارات التصفية، أو ابحث بكلمة أخرى.',
          reset: 'مسح التصفية'
        }
      },
      product: {
        rating: 'التقييم {r} من {max}',
        save: 'وفّر {n}٪',
        vat: 'السعر شامل ضريبة القيمة المضافة',
        colour: 'اللون',
        size: 'المقاس',
        sizeOut: '{name}، نفد',
        sizeErr: 'اختر المقاس أولًا.',
        qty: 'الكمية',
        less: 'أنقص الكمية',
        more: 'زِد الكمية',
        add: 'أضف إلى السلة',
        soldOut: 'نفدت الكمية',
        added: 'أُضيف إلى سلتك',
        viewCart: 'عرض السلة',
        wish: 'أضف إلى قائمة الأمنيات',
        wished: 'في قائمة الأمنيات',
        stock: ['متوفر', 'بقيت قطع قليلة', 'غير متوفر حاليًا'],
        delivery: 'التوصيل إلى',
        deliveryText: 'يصلك بين {from} و{to}',
        pickup: 'أو استلمه من معرضنا في الرياض خلال يوم',
        perks: ['شحن مجاني للطلبات فوق {money}', 'إرجاع مجاني خلال {n} يومًا'],
        gallery: 'صور المنتج',
        views: ['من الأمام', 'عن قرب', 'التفاصيل', 'في البيت'],
        viewOf: 'الصورة {n} من {total}: {name}',
        zoom: 'مرّر المؤشر فوق الصورة لتكبيرها',
        tabs: ['الوصف', 'المواصفات', 'التقييمات'],
        about: [
          'قطعة تجمع الأصالة وسهولة الاستخدام، تناسب ضيافة المجالس وجلسات العائلة اليومية.',
          'أدوات تتحمل الاستعمال اليومي وتنظف بسهولة، صُممت لتبقى معك سنوات.',
          'قطع تضيف أناقة لسفرتك اليومية وتليق بالعزائم.',
          'لمسة دافئة لزوايا البيت، تجمع الحرفة المحلية والذوق الحديث.',
          'خامات ناعمة ونقوش محلية تمنح البيت دفئًا وراحة.'
        ],
        points: [
          ['تحفظ الحرارة طويلًا', 'مقابض لا تسخن', 'تغليف هدية مجاني عند الطلب'],
          ['آمنة على الطعام', 'سهلة التنظيف', 'تتحمل الاستعمال اليومي'],
          ['تُغسل في غسالة الأطباق', 'لا تتأثر بالحرارة', 'تتوفر قطع بديلة'],
          ['مشغولة يدويًا', 'كل قطعة تختلف قليلًا عن الأخرى', 'تغليف آمن للشحن'],
          ['ألوان لا تبهت بالغسيل', 'خامات طبيعية', 'نقوش مستوحاة من السدو']
        ],
        specs: {
          material: 'الخامة',
          pieces: 'عدد القطع',
          dims: 'الأبعاد',
          dimsValue: '{w} × {h} سم',
          care: 'العناية',
          origin: 'بلد الصنع',
          originValue: ['السعودية', 'المغرب'],
          warranty: 'الضمان',
          warrantyValue: 'سنة ضد عيوب الصناعة'
        },
        care: [
          'تُغسل باليد بماء دافئ، وتُجفف فورًا.',
          'تُغسل باليد، وتُدهن بزيت الطعام من حين لآخر.',
          'آمنة في غسالة الأطباق والميكروويف.',
          'تُمسح بقطعة قماش جافة.',
          'غسيل بارد في الغسالة، دون مبيض.'
        ],
        reviews: {
          title: 'آراء العملاء',
          of: 'من {max}',
          bar: '{n} نجوم: {p}٪',
          sample: [
            ['سارة', 5, 'قبل أسبوع', 'جودة ممتازة وتغليف أنيق، وصلتني قبل الموعد.'],
            ['فهد', 4, 'قبل أسبوعين', 'المنتج جميل ويستحق سعره، واللون أهدأ قليلًا من الصورة.'],
            ['هيا', 5, 'قبل شهر', 'اشتريته هدية لأمي وأعجبها كثيرًا.']
          ],
          verified: 'مشترٍ موثّق',
          form: 'اكتب تقييمك',
          name: 'اسمك',
          stars: 'تقييمك',
          starN: '{n} من {max}',
          text: 'رأيك في المنتج',
          send: 'انشر التقييم',
          errName: 'اكتب اسمك.',
          errStars: 'اختر عدد النجوم.',
          errText: 'اكتب رأيك في عشرة أحرف على الأقل.',
          now: 'الآن',
          thanks: 'شكرًا! نُشر تقييمك.'
        },
        fbt: {
          title: 'يُشترى معه عادة',
          lead: 'اختر ما تريد، ونضيفه إلى سلتك معًا.',
          self: 'هذا المنتج',
          total: 'السعر الإجمالي',
          add: 'أضف المختار إلى السلة',
          pick: 'اختر {name}'
        },
        recent: 'شاهدتها مؤخرًا'
      },
      cart: {
        title: 'سلتك',
        close: 'إغلاق السلة',
        empty: 'سلتك فارغة',
        emptyText: 'أضف ما يعجبك، وسنحفظه لك هنا.',
        start: 'ابدأ التسوق',
        remove: 'إزالة',
        removeLabel: 'أزل {name} من السلة',
        removed: 'أزلنا «{name}» من السلة.',
        undo: 'تراجع',
        subtotal: 'المجموع الفرعي',
        view: 'عرض السلة',
        checkout: 'إتمام الطلب',
        note: 'تُحسب رسوم الشحن والخصم عند إتمام الطلب.',
        away: 'أضف {money} لتحصل على شحن مجاني',
        free: 'رائع! طلبك مؤهل للشحن المجاني',
        bar: 'التقدم نحو الشحن المجاني',
        page: 'سلة التسوق',
        keep: 'مواصلة التسوق',
        unit: 'سعر القطعة',
        promo: 'رمز الخصم',
        promoPh: 'اكتب الرمز',
        apply: 'تطبيق',
        promoErr: 'هذا الرمز غير صالح أو انتهت مدته.',
        promoEmpty: 'اكتب رمز الخصم أولًا.',
        promoOk: 'طُبّق الرمز: خصم {n}٪',
        promoRemove: 'إزالة الرمز',
        discount: 'الخصم',
        shipping: 'الشحن',
        shipFree: 'مجاني',
        total: 'الإجمالي',
        vat: 'يشمل ضريبة القيمة المضافة ({n}٪)',
        secure: 'دفع آمن ومشفّر',
        summary: 'ملخص الطلب'
      },
      checkout: {
        title: 'إتمام الطلب',
        steps: ['العنوان', 'الشحن', 'الدفع', 'المراجعة'],
        back: 'رجوع',
        next: ['متابعة إلى الشحن', 'متابعة إلى الدفع', 'مراجعة الطلب'],
        place: 'تأكيد الطلب',
        placing: 'جارٍ تأكيد طلبك…',
        empty: 'لا يوجد ما تطلبه بعد: سلتك فارغة.',
        optional: 'اختياري',
        address: {
          title: 'عنوان التوصيل',
          name: 'الاسم الكامل',
          phone: 'رقم الجوال',
          city: 'المدينة',
          district: 'الحي',
          street: 'الشارع ورقم المبنى',
          code: 'العنوان الوطني المختصر',
          codeHint: 'أربعة أحرف ثم أربعة أرقام، مثل RRRD2929',
          errors: {
            name: 'اكتب اسمك الكامل.',
            phone: 'اكتب رقم جوال يبدأ بـ 05 ويتكون من عشرة أرقام.',
            district: 'اكتب اسم الحي.',
            street: 'اكتب الشارع ورقم المبنى.',
            code: 'اكتب العنوان المختصر بالشكل الصحيح، مثل RRRD2929.'
          }
        },
        onePage: 'التوصيل والدفع',
        arrives: 'يصل {date}',
        ship: {
          title: 'طريقة الشحن',
          methods: [
            ['الشحن العادي', 'من {a} إلى {b} أيام عمل'],
            ['الشحن السريع', 'يصلك في اليوم التالي'],
            ['الاستلام من المعرض', 'معرضنا في حي العليا بالرياض، جاهز خلال يوم']
          ]
        },
        pay: {
          title: 'طريقة الدفع',
          methods: [
            ['بطاقة خصم أو ائتمان', 'تُخصم القيمة عند تأكيد الطلب'],
            ['الدفع عند الاستلام', 'رسوم إضافية {money}'],
            ['التقسيط مع {who}', '{n} دفعات بلا فوائد، {money} للدفعة'],
            ['محفظة رقمية', 'ادفع بـ {who} من جوالك']
          ],
          or: ' أو ',
          accepted: 'نقبل',
          number: 'رقم البطاقة',
          name: 'الاسم على البطاقة',
          exp: 'تاريخ الانتهاء',
          expPh: 'MM/YY',
          cvc: 'رمز الأمان',
          note: 'مثال للعرض: لا تكتب بيانات بطاقة حقيقية. نفحص الشكل فقط.',
          errors: {
            number: 'رقم البطاقة ستة عشر رقمًا.',
            name: 'اكتب الاسم كما هو على البطاقة.',
            exp: 'اكتب تاريخًا صحيحًا لم ينتهِ بعد، مثل 08/28.',
            cvc: 'رمز الأمان ثلاثة أرقام.'
          }
        },
        review: {
          title: 'راجع طلبك',
          address: 'التوصيل إلى',
          ship: 'الشحن',
          pay: 'الدفع',
          card: 'بطاقة تنتهي بـ',
          edit: 'تعديل',
          items: 'المنتجات'
        },
        cod: 'رسوم الدفع عند الاستلام'
      },
      done: {
        title: 'شكرًا يا {name}، تأكد طلبك!',
        number: 'رقم الطلب',
        total: 'المبلغ',
        arrives: 'الوصول المتوقع',
        text: 'أرسلنا تفاصيل الطلب في رسالة إلى جوالك.',
        track: 'تتبّع طلبك',
        keep: 'مواصلة التسوق',
        invoice: 'عرض الفاتورة',
        invoiceHide: 'إخفاء الفاتورة'
      },
      track: {
        title: 'تتبّع طلبك',
        lead: 'اكتب رقم الطلب كما وصلك في الرسالة.',
        label: 'رقم الطلب',
        button: 'تتبّع',
        errEmpty: 'اكتب رقم الطلب.',
        errFormat: 'رقم الطلب خمسة أرقام.',
        errNone: 'لم نجد طلبًا بهذا الرقم. تأكد منه وحاول مرة أخرى.',
        tryIt: 'جرّب الرقم',
        status: 'حالة الطلب',
        steps: ['استلمنا طلبك', 'قيد التجهيز', 'تم الشحن', 'خرج للتوصيل', 'تم التسليم'],
        notes: [
          'نراجع طلبك الآن.',
          'نجهّز طلبك ونغلّفه بعناية.',
          'طلبك في الطريق إلى مدينتك.',
          'المندوب في طريقه إليك اليوم.',
          'وصل طلبك. نتمنى أن يعجبك!'
        ],
        now: 'الآن'
      },
      wishlist: {
        title: 'قائمة الأمنيات',
        empty: 'قائمتك فارغة',
        emptyText: 'اضغط القلب على أي منتج ليُحفظ هنا.',
        browse: 'تصفّح المنتجات',
        all: 'انقل الكل إلى السلة',
        moved: 'نقلنا القائمة إلى السلة'
      },
      drawer: { cats: 'الأقسام', links: 'روابط سريعة' },
      footer: {
        about: 'أدوات منزل ومطبخ بلمسة محلية، من حرفيين في المملكة إلى بيتك.',
        columns: [
          ['تسوّق', ['cat-0', 'cat-1', 'cat-2', 'cat-3', 'cat-4']],
          ['المساعدة', ['track', 'cart', 'wish']],
          ['المتجر', ['story', 'sale', 'new']]
        ],
        links: {
          track: 'تتبّع طلبك',
          cart: 'سلة التسوق',
          wish: 'قائمة الأمنيات',
          story: 'قصتنا',
          sale: 'العروض',
          new: 'وصل حديثًا'
        },
        pay: 'طرق الدفع',
        payNames: ['بطاقة', 'محفظة', 'تقسيط', 'نقدًا'],
        lang: 'اللغة',
        langs: ['العربية', 'English'],
        currency: 'العملة',
        vat: 'الرقم الضريبي',
        cr: 'السجل التجاري',
        social: ['إكس', 'إنستغرام', 'سناب شات', 'تيك توك'],
        socialTitle: 'تابعنا',
        rights: 'جميع الحقوق محفوظة 2026',
        top: 'إلى الأعلى'
      }
    },
    en: {
      notes: [
        'Free shipping on orders over {money}',
        'Free returns within {n} days of delivery',
        '{n}% off your first order with the code {code}'
      ],
      notesLabel: 'Store news',
      notePrev: 'Previous message',
      noteNext: 'Next message',
      tagline: 'Home and kitchen',
      menu: ['Menu', 'Close the menu'],
      nav: {
        shop: 'Departments',
        label: 'Store departments',
        links: [
          ['new', 'New in'],
          ['best', 'Best sellers'],
          ['sale', 'Offers'],
          ['track', 'Track an order']
        ],
        all: 'See the whole department',
        promo: ['Year-end offers', 'Up to {n}% off selected pieces', 'Shop the offers']
      },
      search: {
        label: 'Search the store',
        placeholder: 'Search for a product or a department',
        submit: 'Search',
        popular: 'Popular searches',
        terms: ['pot', 'burner', 'cushion', 'tray'],
        cats: 'Departments',
        products: 'Products',
        all: 'See all results for “{q}”',
        none: 'Nothing found for “{q}”. Try another word.',
        results: 'Results for “{q}”'
      },
      account: {
        signIn: 'Sign in',
        mine: 'My account',
        menu: 'Account menu',
        hello: 'Welcome back',
        orders: 'Track my orders',
        wishlist: 'Wishlist',
        out: 'Sign out',
        outDone: 'You signed out. See you soon.'
      },
      signin: {
        title: 'Sign in',
        lead: 'Type your mobile number and we send you a code, no password needed.',
        phone: 'Mobile number',
        send: 'Send the code',
        sending: 'Sending…',
        phoneErr: 'Type a Saudi mobile number: ten digits starting with 05.',
        sent: 'We sent a four-digit code to',
        hint: 'This is a sample: any four digits will do.',
        code: 'Verification code',
        codeErr: 'The code has four digits.',
        verify: 'Verify and sign in',
        change: 'Change the number',
        close: 'Close',
        welcome: 'Welcome! You are signed in.'
      },
      wish: {
        key: 'Wishlist, items: {n}',
        add: 'Add {name} to the wishlist',
        remove: 'Remove {name} from the wishlist',
        added: 'Added to the wishlist',
        removed: 'Removed from the wishlist'
      },
      cartKey: 'Cart, pieces: {n}',
      money: '{c} {n}',
      currencies: [
        ['SAR', 'Saudi riyal'],
        ['AED', 'UAE dirham'],
        ['USD', 'US dollar']
      ],
      plural: {
        products: {
          zero: 'No products',
          one: '{n} product',
          two: '{n} products',
          few: '{n} products',
          many: '{n} products',
          other: '{n} products'
        },
        reviews: {
          zero: 'No reviews yet',
          one: '{n} review',
          two: '{n} reviews',
          few: '{n} reviews',
          many: '{n} reviews',
          other: '{n} reviews'
        }
      },
      cities: ['Riyadh', 'Jeddah', 'Dammam', 'Makkah', 'Madinah', 'Abha', 'Tabuk'],
      colours: ['White', 'Sand', 'Olive', 'Indigo', 'Charcoal', 'Clay'],
      sizes: ['Small', 'Medium', 'Large'],
      cats: [
        ['Coffee and serving', 'Pots, cups and trays for guests who deserve the best'],
        ['Kitchen', 'Pots, boards and bowls for easier cooking'],
        ['Tableware', 'Plates, glasses and runners for a fine table'],
        ['Decor and incense', 'Burners, lanterns and vases that warm the home'],
        ['Textiles', 'Cushions, throws and mats with local patterns']
      ],
      items: [
        [
          'Samar coffee pot',
          'A coffee pot with a comfortable handle and a clean pour, it keeps coffee hot for long.',
          'Coated copper, food safe'
        ],
        ['Nakhla cup set', 'Fine porcelain cups with a small palm motif, dishwasher safe.', 'Porcelain'],
        [
          'Lidded dates bowl',
          'A dates bowl with a snug lid that keeps dates soft and dresses the table.',
          'Glazed ceramic'
        ],
        [
          'Olive wood serving tray',
          'A hand-polished tray with two handles, room for cups and sweets.',
          'Natural olive wood'
        ],
        [
          'Tea and coffee flask',
          'Keeps drinks hot for hours, with a one-hand pour button.',
          'Double-walled stainless steel'
        ],
        [
          'Stone slow-cook pot',
          'A heavy pot that spreads heat evenly, perfect for stews and rice.',
          'Natural stone, non-stick coating'
        ],
        [
          'Olive wood chopping board',
          'A sturdy board with soft edges, for cutting and serving alike.',
          'Natural olive wood'
        ],
        ['Glass mixing bowls', 'Three sizes that nest to save space, with tight lids.', 'Tempered glass'],
        ['Glass water jug', 'A light jug with a drip-free spout, enough for the whole family.', 'Borosilicate glass'],
        ['Raml dinner set', 'Sand-coloured plates with polished rims, for daily dinners and gatherings.', 'Stoneware'],
        ['Linen table runner', 'A soft runner that washes easily and warms up the table.', 'Natural linen'],
        ['Patterned glasses', 'Glasses with a soft geometric pattern, for juice and water.', 'Patterned glass'],
        [
          'Sadu ceramic incense burner',
          'An incense burner with a Sadu pattern and a steady base that holds coal safely.',
          'Heat-proof ceramic'
        ],
        [
          'Engraved metal lantern',
          'A lantern whose light slips through the pattern and draws soft shadows on the wall.',
          'Powder-coated iron'
        ],
        ['Clay vase', 'A handmade vase for dried and fresh flowers.', 'Handmade clay'],
        ['Oud scented candles', 'Three candles that smell of oud and amber, and last long.', 'Soy wax'],
        [
          'Sadu embroidered cushion',
          'A hand-embroidered cushion with a soft filling and a washable cover.',
          'Cotton and wool'
        ],
        ['Woven cotton throw', 'A light, warm throw for winter nights and evenings in the garden.', 'Woven cotton'],
        [
          'Padded prayer mat',
          'A soft mat with padding that is kind to the knees, easy to fold and carry.',
          'Cotton with memory foam'
        ],
        ['Palm leaf basket', 'A palm leaf basket for throws, toys and magazines.', 'Natural palm leaf']
      ],
      card: {
        quick: 'Add to cart',
        quickLabel: 'Add {name} to the cart',
        out: 'Sold out',
        isNew: 'New',
        off: '{n}% off',
        sold: '{n}% sold',
        rating: 'Rated {r} out of {max}'
      },
      home: {
        slider: {
          label: 'Featured offers',
          prev: 'Previous slide',
          next: 'Next slide',
          go: 'Slide {n}'
        },
        slides: [
          [
            'Winter collection',
            'A warm home starts with the details',
            'Woven throws and Sadu cushions, made by local hands.',
            'Shop textiles'
          ],
          [
            'Coffee for guests',
            'A cup worthy of your guest',
            'Coffee pots, cups and trays that join heritage and ease.',
            'Shop serving'
          ],
          [
            'Year-end offers',
            'Up to {n}% off selected pieces',
            'For a limited time, while stocks last.',
            'Shop the offers'
          ]
        ],
        perks: [
          ['Free shipping', 'On orders over {money}'],
          ['Easy returns', 'Within {n} days of delivery'],
          ['Safe payment', 'Cards, instalments and cash on delivery'],
          ['Local craft', 'From makers across the Kingdom']
        ],
        catsTitle: 'Shop by department',
        bestTitle: 'Best sellers',
        more: 'See all',
        railPrev: 'Previous products',
        railNext: 'Next products',
        flash: {
          title: 'Today’s deals',
          lead: 'Discounts that end with the countdown, while stocks last.',
          ends: 'The deal ends in',
          units: ['hours', 'minutes', 'seconds'],
          more: 'All offers'
        },
        story: {
          kicker: 'Our story',
          title: 'Local craft for a home like yours',
          text: [
            'We started in a small workshop in Riyadh with a simple idea: beautiful pieces for your home, made by hands from here.',
            'Today we work with makers across the Kingdom, and choose each piece with care so it lives with you for years.'
          ],
          facts: [
            [40, '{n}+', 'makers we work with'],
            [12, '{n}+', 'cities your order reaches in two days'],
            [98, '{n}%', 'of our customers come back']
          ]
        },
        reviewsTitle: 'What our customers say',
        reviews: [
          [
            'Noura Alotaibi',
            'Riyadh',
            5,
            0,
            'The coffee pot is lovely and keeps coffee hot all evening. Neat packing, and it came in two days.'
          ],
          [
            'Abdulrahman Alshehri',
            'Abha',
            5,
            12,
            'The burner is steady and its pattern is even nicer than the pictures. Guests notice it first.'
          ],
          [
            'Reem Alqahtani',
            'Jeddah',
            4,
            17,
            'The throw is soft and warm, and the colour matches the picture. I hope bigger sizes come.'
          ]
        ],
        reviewOf: 'Bought: {name}',
        news: {
          title: '{n}% off your first order',
          text: 'Join our newsletter to hear about offers and new collections before anyone else.',
          label: 'Your email',
          send: 'Reveal the code',
          err: 'Type a valid email, like name@example.com',
          done: 'Your code:',
          use: 'Type it in the cart before you pay.',
          copy: 'Copy the code',
          copied: 'The code was copied'
        }
      },
      cat: {
        home: 'Home',
        all: 'All products',
        lead: 'Chosen pieces for your home, prices include VAT.',
        filters: {
          title: 'Filter',
          open: 'Filter',
          close: 'Close the filters',
          category: 'Department',
          all: 'All departments',
          price: 'Price',
          min: 'Lowest price',
          max: 'Highest price',
          colours: 'Colour',
          sizes: 'Size',
          rating: 'Rating',
          ratingUp: '{n} stars and up',
          stock: 'In stock only',
          clear: 'Clear all',
          show: 'Show the results',
          active: 'Chosen filters',
          remove: 'Remove: {name}',
          range: '{min} to {max}'
        },
        sort: {
          label: 'Sort by',
          options: ['Best selling', 'Newest', 'Price: low to high', 'Price: high to low', 'Top rated']
        },
        view: { label: 'View', grid: 'Grid', list: 'List' },
        more: 'Load more',
        shown: 'Showing {n} of {total}',
        loading: 'Loading more…',
        empty: {
          title: 'No product matches your choice',
          text: 'Try removing some filters, or search for another word.',
          reset: 'Clear the filters'
        }
      },
      product: {
        rating: 'Rated {r} out of {max}',
        save: 'Save {n}%',
        vat: 'Price includes VAT',
        colour: 'Colour',
        size: 'Size',
        sizeOut: '{name}, sold out',
        sizeErr: 'Choose a size first.',
        qty: 'Quantity',
        less: 'Fewer',
        more: 'More',
        add: 'Add to cart',
        soldOut: 'Sold out',
        added: 'Added to your cart',
        viewCart: 'View the cart',
        wish: 'Add to the wishlist',
        wished: 'In your wishlist',
        stock: ['In stock', 'Only a few left', 'Out of stock for now'],
        delivery: 'Deliver to',
        deliveryText: 'Arrives between {from} and {to}',
        pickup: 'or pick it up at our Riyadh showroom within a day',
        perks: ['Free shipping on orders over {money}', 'Free returns within {n} days'],
        gallery: 'Product pictures',
        views: ['Front', 'Closer', 'Detail', 'At home'],
        viewOf: 'Picture {n} of {total}: {name}',
        zoom: 'Move the pointer over the picture to zoom',
        tabs: ['Description', 'Specs', 'Reviews'],
        about: [
          'A piece that joins heritage and ease, for guests in the majlis and everyday family evenings.',
          'Tools that stand daily use and clean easily, made to stay with you for years.',
          'Pieces that dress your daily table and suit every gathering.',
          'A warm touch for the corners of your home, where local craft meets modern taste.',
          'Soft materials and local patterns that bring warmth and comfort home.'
        ],
        points: [
          ['Keeps heat for long', 'Handles that stay cool', 'Free gift wrapping on request'],
          ['Food safe', 'Easy to clean', 'Made for daily use'],
          ['Dishwasher safe', 'Heat resistant', 'Spare pieces available'],
          ['Made by hand', 'Each piece differs a little', 'Safe packing for shipping'],
          ['Colours that do not fade', 'Natural materials', 'Patterns inspired by Sadu']
        ],
        specs: {
          material: 'Material',
          pieces: 'Pieces',
          dims: 'Size',
          dimsValue: '{w} × {h} cm',
          care: 'Care',
          origin: 'Made in',
          originValue: ['Saudi Arabia', 'Morocco'],
          warranty: 'Warranty',
          warrantyValue: 'One year against defects'
        },
        care: [
          'Wash by hand in warm water and dry at once.',
          'Wash by hand, and oil it with cooking oil now and then.',
          'Safe in the dishwasher and the microwave.',
          'Wipe with a dry cloth.',
          'Cold machine wash, no bleach.'
        ],
        reviews: {
          title: 'Customer reviews',
          of: 'out of {max}',
          bar: '{n} stars: {p}%',
          sample: [
            ['Sara', 5, 'A week ago', 'Excellent quality and neat packing, it came before the date.'],
            [
              'Fahad',
              4,
              'Two weeks ago',
              'A lovely piece and worth its price; the colour is a little softer than the picture.'
            ],
            ['Haya', 5, 'A month ago', 'I bought it as a gift for my mother and she loved it.']
          ],
          verified: 'Verified buyer',
          form: 'Write a review',
          name: 'Your name',
          stars: 'Your rating',
          starN: '{n} of {max}',
          text: 'What you think of it',
          send: 'Post the review',
          errName: 'Type your name.',
          errStars: 'Choose the number of stars.',
          errText: 'Write at least ten characters.',
          now: 'Just now',
          thanks: 'Thank you! Your review is posted.'
        },
        fbt: {
          title: 'Frequently bought together',
          lead: 'Pick what you want, and we add it to your cart together.',
          self: 'This item',
          total: 'Total price',
          add: 'Add the chosen pieces to the cart',
          pick: 'Choose {name}'
        },
        recent: 'Viewed lately'
      },
      cart: {
        title: 'Your cart',
        close: 'Close the cart',
        empty: 'Your cart is empty',
        emptyText: 'Add what you like, and we keep it here for you.',
        start: 'Start shopping',
        remove: 'Remove',
        removeLabel: 'Remove {name} from the cart',
        removed: '“{name}” was removed from the cart.',
        undo: 'Undo',
        subtotal: 'Subtotal',
        view: 'View the cart',
        checkout: 'Check out',
        note: 'Shipping and discounts are worked out at checkout.',
        away: 'Add {money} more for free shipping',
        free: 'Great! Your order ships for free',
        bar: 'Progress to free shipping',
        page: 'Shopping cart',
        keep: 'Keep shopping',
        unit: 'Price each',
        promo: 'Promo code',
        promoPh: 'Type the code',
        apply: 'Apply',
        promoErr: 'This code is not valid or has expired.',
        promoEmpty: 'Type a promo code first.',
        promoOk: 'Code applied: {n}% off',
        promoRemove: 'Remove the code',
        discount: 'Discount',
        shipping: 'Shipping',
        shipFree: 'Free',
        total: 'Total',
        vat: 'Includes VAT ({n}%)',
        secure: 'Safe, encrypted payment',
        summary: 'Order summary'
      },
      checkout: {
        title: 'Checkout',
        steps: ['Address', 'Shipping', 'Payment', 'Review'],
        back: 'Back',
        next: ['Continue to shipping', 'Continue to payment', 'Review the order'],
        place: 'Place the order',
        placing: 'Placing your order…',
        empty: 'Nothing to order yet: your cart is empty.',
        optional: 'optional',
        address: {
          title: 'Delivery address',
          name: 'Full name',
          phone: 'Mobile number',
          city: 'City',
          district: 'District',
          street: 'Street and building number',
          code: 'Short national address',
          codeHint: 'Four letters, then four digits, like RRRD2929',
          errors: {
            name: 'Type your full name.',
            phone: 'Type a mobile number: ten digits starting with 05.',
            district: 'Type the district.',
            street: 'Type the street and the building number.',
            code: 'Type the short address the right way, like RRRD2929.'
          }
        },
        onePage: 'Delivery and payment',
        arrives: 'Arrives {date}',
        ship: {
          title: 'Shipping method',
          methods: [
            ['Standard shipping', '{a} to {b} working days'],
            ['Express shipping', 'Arrives the next day'],
            ['Showroom pickup', 'Our showroom in Alolaya, Riyadh, ready within a day']
          ]
        },
        pay: {
          title: 'Payment method',
          methods: [
            ['Debit or credit card', 'Charged when you place the order'],
            ['Cash on delivery', 'An extra fee of {money}'],
            ['Instalments with {who}', '{n} interest-free payments of {money}'],
            ['Digital wallet', 'Pay with {who} from your phone']
          ],
          or: ' or ',
          accepted: 'We accept',
          number: 'Card number',
          name: 'Name on the card',
          exp: 'Expiry date',
          expPh: 'MM/YY',
          cvc: 'Security code',
          note: 'A sample: do not type a real card. Only the format is checked.',
          errors: {
            number: 'The card number has sixteen digits.',
            name: 'Type the name as it is on the card.',
            exp: 'Type a valid date that has not passed, like 08/28.',
            cvc: 'The security code has three digits.'
          }
        },
        review: {
          title: 'Review your order',
          address: 'Deliver to',
          ship: 'Shipping',
          pay: 'Payment',
          card: 'Card ending in',
          edit: 'Edit',
          items: 'Products'
        },
        cod: 'Cash on delivery fee'
      },
      done: {
        title: 'Thank you, {name}, your order is placed!',
        number: 'Order number',
        total: 'Amount',
        arrives: 'Expected delivery',
        text: 'We sent the order details to your mobile in a message.',
        track: 'Track your order',
        keep: 'Keep shopping',
        invoice: 'Show the invoice',
        invoiceHide: 'Hide the invoice'
      },
      track: {
        title: 'Track your order',
        lead: 'Type the order number from your message.',
        label: 'Order number',
        button: 'Track',
        errEmpty: 'Type the order number.',
        errFormat: 'The order number has five digits.',
        errNone: 'No order has this number. Check it and try again.',
        tryIt: 'Try the number',
        status: 'Order status',
        steps: ['Order received', 'Being prepared', 'Shipped', 'Out for delivery', 'Delivered'],
        notes: [
          'We are checking your order now.',
          'We are preparing and packing your order with care.',
          'Your order is on its way to your city.',
          'The courier is on the way to you today.',
          'Your order arrived. We hope you love it!'
        ],
        now: 'Now'
      },
      wishlist: {
        title: 'Wishlist',
        empty: 'Your wishlist is empty',
        emptyText: 'Press the heart on any product to keep it here.',
        browse: 'Browse the products',
        all: 'Move all to the cart',
        moved: 'The wishlist was moved to the cart'
      },
      drawer: { cats: 'Departments', links: 'Quick links' },
      footer: {
        about: 'Home and kitchen goods with a local touch, from makers in the Kingdom to your home.',
        columns: [
          ['Shop', ['cat-0', 'cat-1', 'cat-2', 'cat-3', 'cat-4']],
          ['Help', ['track', 'cart', 'wish']],
          ['The store', ['story', 'sale', 'new']]
        ],
        links: {
          track: 'Track an order',
          cart: 'Shopping cart',
          wish: 'Wishlist',
          story: 'Our story',
          sale: 'Offers',
          new: 'New in'
        },
        pay: 'Ways to pay',
        payNames: ['Card', 'Wallet', 'Instalments', 'Cash'],
        lang: 'Language',
        langs: ['Arabic', 'English'],
        currency: 'Currency',
        vat: 'VAT number',
        cr: 'Commercial registration',
        social: ['X', 'Instagram', 'Snapchat', 'TikTok'],
        socialTitle: 'Follow us',
        rights: 'All rights reserved 2026',
        top: 'Back to top'
      }
    }
  };

  // The products: department, price and old price (0: none) in riyals, rating, reviews, colours (indexes of
  // TEXT.colours), sizes (1 in stock, 0 sold out; null: one size), pieces in stock (0 sold out, under 10 «a few
  // left»), the drawing, new in, the share of the flash sale sold, size in cm, pieces in the set, made in the Kingdom.
  var ITEMS = [
    {
      cat: 0,
      price: 289,
      was: 340,
      rating: 4.8,
      reviews: 214,
      colours: [1, 4, 5],
      sizes: [1, 1, 0],
      stock: 18,
      shape: 'pot',
      sold: 72,
      dims: [16, 28],
      pieces: 0,
      local: true
    },
    {
      cat: 0,
      price: 149,
      was: 0,
      rating: 4.7,
      reviews: 186,
      colours: [0, 2, 3],
      sizes: null,
      stock: 40,
      shape: 'cups',
      dims: [6, 5],
      pieces: 6,
      local: true
    },
    {
      cat: 0,
      price: 119,
      was: 139,
      rating: 4.6,
      reviews: 98,
      colours: [0, 1, 4],
      sizes: [1, 1, 1],
      stock: 25,
      shape: 'bowl',
      sold: 45,
      dims: [22, 14],
      pieces: 0,
      local: true
    },
    {
      cat: 0,
      price: 179,
      was: 0,
      rating: 4.9,
      reviews: 77,
      colours: [1],
      sizes: [1, 1, 1],
      stock: 12,
      shape: 'tray',
      isNew: true,
      dims: [45, 5],
      pieces: 0,
      local: true
    },
    {
      cat: 0,
      price: 135,
      was: 159,
      rating: 4.5,
      reviews: 302,
      colours: [0, 4, 3, 5],
      sizes: [1, 1, 0],
      stock: 30,
      shape: 'flask',
      sold: 81,
      dims: [10, 30],
      pieces: 0,
      local: false
    },
    {
      cat: 1,
      price: 399,
      was: 0,
      rating: 4.7,
      reviews: 64,
      colours: [4, 5, 2],
      sizes: [1, 1, 1],
      stock: 9,
      shape: 'casserole',
      dims: [30, 18],
      pieces: 0,
      local: true
    },
    {
      cat: 1,
      price: 95,
      was: 0,
      rating: 4.8,
      reviews: 141,
      colours: [1],
      sizes: [1, 1, 1],
      stock: 50,
      shape: 'board',
      dims: [40, 25],
      pieces: 0,
      local: true
    },
    {
      cat: 1,
      price: 129,
      was: 0,
      rating: 4.4,
      reviews: 58,
      colours: [0],
      sizes: null,
      stock: 22,
      shape: 'bowls',
      dims: [26, 12],
      pieces: 3,
      local: false
    },
    {
      cat: 1,
      price: 79,
      was: 99,
      rating: 4.3,
      reviews: 45,
      colours: [0, 3],
      sizes: [1, 1, 0],
      stock: 3,
      shape: 'jug',
      sold: 64,
      dims: [14, 26],
      pieces: 0,
      local: false
    },
    {
      cat: 2,
      price: 459,
      was: 540,
      rating: 4.8,
      reviews: 129,
      colours: [1, 0, 2],
      sizes: null,
      stock: 7,
      shape: 'plates',
      sold: 38,
      dims: [27, 3],
      pieces: 16,
      local: true
    },
    {
      cat: 2,
      price: 89,
      was: 0,
      rating: 4.6,
      reviews: 73,
      colours: [1, 2, 3, 5],
      sizes: [1, 1, 1],
      stock: 35,
      shape: 'runner',
      isNew: true,
      dims: [40, 180],
      pieces: 0,
      local: true
    },
    {
      cat: 2,
      price: 109,
      was: 0,
      rating: 4.5,
      reviews: 91,
      colours: [0, 3, 2],
      sizes: null,
      stock: 28,
      shape: 'glasses',
      dims: [8, 12],
      pieces: 6,
      local: false
    },
    {
      cat: 3,
      price: 159,
      was: 0,
      rating: 4.9,
      reviews: 233,
      colours: [4, 0, 5],
      sizes: null,
      stock: 16,
      shape: 'burner',
      dims: [12, 18],
      pieces: 0,
      local: true
    },
    {
      cat: 3,
      price: 219,
      was: 260,
      rating: 4.7,
      reviews: 88,
      colours: [1, 4],
      sizes: [1, 1, 1],
      stock: 11,
      shape: 'lantern',
      sold: 55,
      dims: [18, 40],
      pieces: 0,
      local: true
    },
    {
      cat: 3,
      price: 139,
      was: 0,
      rating: 4.6,
      reviews: 52,
      colours: [5, 1, 0],
      sizes: [1, 0, 1],
      stock: 14,
      shape: 'vase',
      isNew: true,
      dims: [16, 32],
      pieces: 0,
      local: true
    },
    {
      cat: 3,
      price: 99,
      was: 0,
      rating: 4.4,
      reviews: 167,
      colours: [0, 1],
      sizes: null,
      stock: 0,
      shape: 'candles',
      dims: [8, 12],
      pieces: 3,
      local: true
    },
    {
      cat: 4,
      price: 129,
      was: 0,
      rating: 4.7,
      reviews: 119,
      colours: [5, 3, 1],
      sizes: [1, 1, 1],
      stock: 20,
      shape: 'cushion',
      dims: [50, 50],
      pieces: 0,
      local: true
    },
    {
      cat: 4,
      price: 249,
      was: 299,
      rating: 4.8,
      reviews: 96,
      colours: [1, 2, 4],
      sizes: [1, 1, 0],
      stock: 8,
      shape: 'throw',
      sold: 47,
      dims: [130, 170],
      pieces: 0,
      local: true
    },
    {
      cat: 4,
      price: 119,
      was: 0,
      rating: 4.9,
      reviews: 410,
      colours: [2, 3, 1],
      sizes: null,
      stock: 60,
      shape: 'mat',
      isNew: true,
      dims: [70, 120],
      pieces: 0,
      local: true
    },
    {
      cat: 4,
      price: 89,
      was: 0,
      rating: 4.5,
      reviews: 63,
      colours: [1],
      sizes: [1, 1, 1],
      stock: 0,
      shape: 'basket',
      dims: [36, 30],
      pieces: 0,
      local: true
    }
  ];
  // The spans each drawing is made of.
  var SHAPES = {
    pot: 6,
    cups: 4,
    bowl: 4,
    tray: 4,
    flask: 4,
    casserole: 5,
    board: 3,
    bowls: 3,
    jug: 4,
    plates: 4,
    runner: 3,
    glasses: 3,
    burner: 4,
    lantern: 5,
    vase: 4,
    candles: 3,
    cushion: 3,
    throw: 4,
    mat: 3,
    basket: 4
  };
  var RATES = [1, 0.98, 0.2667]; // riyal, dirham, dollar
  var FREE = 200; // free shipping from this subtotal (riyals)
  var SHIP = [25, 39, 0]; // standard, express, pickup
  var COD = 10; // the cash on delivery fee
  var VAT = 15; // per cent, included in the prices
  var CODE = 'HALA10'; // the one promo code that works (the newsletter gives it)
  var OFF = 10; // per cent
  var RETURNS = 14; // days
  var SPLIT = 4; // instalments
  var PAGE = 8; // products per «load more»
  var TOP = 500; // the end of the price range
  var STEP = 10;
  var FLASH = (5 * 3600 + 32 * 60 + 10) * 1000; // how long the flash sale lasts from the first visit
  var ORDER = 48213; // the first order number
  var SAMPLES = [
    [48190, 2],
    [48177, 4]
  ]; // order numbers that can be tracked, and their step
  var CITY_DAYS = [
    [1, 2],
    [2, 3],
    [2, 3],
    [2, 4],
    [2, 4],
    [3, 5],
    [3, 5]
  ];
  var VAT_NO = '310123456700003';
  var CR_NO = '1010987654';
  var SLIDE_MS = 5500;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE = /^05\d{8}$/;
  var SHORT = /^[A-Za-z]{4}\d{4}$/;
  var NS = 'http://www.w3.org/2000/svg';
  var GLYPHS = {
    heart: [
      'M12 20.3s-7.6-4.6-9.3-9.4C1.6 7.6 3.7 4.5 7 4.5c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.3 0 5.4 3.1 4.3 6.4-1.7 4.8-9.3 9.4-9.3 9.4z'
    ],
    bag: ['M5.5 8.5h13l-1 11a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z', 'M9 10.5V7a3 3 0 0 1 6 0v3.5'],
    star: ['M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.8l-5.3 2.9 1.1-6-4.4-4.2 6-.8z'],
    truck: [
      'M2.5 6.5h11v9h-11z',
      'M13.5 9.5h4l3 3.2v2.8h-7',
      'M5 17.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0',
      'M15 17.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0'
    ],
    returns: ['M9 7H4V2', 'M4.6 7A8 8 0 1 1 4 12'],
    lock: ['M6.5 11h11v9h-11z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
    gift: [
      'M4 11h16v9H4z',
      'M3 7.5h18V11H3z',
      'M12 7.5V20',
      'M12 7.5C10.5 4 7 4 7 6s3 1.5 5 1.5c2 0 5 .5 5-1.5s-3.5-2-5 1.5'
    ],
    grid: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4.5 6h.01', 'M4.5 12h.01', 'M4.5 18h.01'],
    filter: ['M4 6h16', 'M7 12h10', 'M10 18h4'],
    pin: [
      'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z',
      'M12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5'
    ],
    trash: ['M4.5 7h15', 'M9.5 7V4.5h5V7', 'M6.5 7l1 13h9l1-13'],
    minus: ['M5 12h14'],
    copy: ['M9 9h10v11H9z', 'M5 15V4h10'],
    tag: ['M3.5 12.5V4h8.5l9 9-8.5 8.5z', 'M8 8h.01'],
    box: ['M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z', 'M3.5 7.5 12 11.5l8.5-4', 'M12 11.5v9']
  };
  var FILLED = { star: true };

  function freshFilters() {
    return { min: 0, max: TOP, colours: [], sizes: [], rating: 0, stock: false };
  }
  function freshCheckout() {
    return {
      step: 0,
      f: { name: '', phone: '', city: 0, district: '', street: '', code: '' },
      err: {},
      ship: 0,
      pay: 0,
      card: { number: '', name: '', exp: '', cvc: '' },
      cerr: {},
      phase: 'form'
    };
  }
  function freshPick() {
    return { c: 0, s: -1, q: 1, v: 0, err: false };
  }

  function start() {
    return {
      page: 'home', // home | category | product | cart | checkout | done | track | wishlist
      cat: -1, // the department shown (-1: all)
      list: 'all', // all | sale | new | best | search
      query: '', // the search shown on the department page
      q: '', // the header's search field
      suggest: false,
      active: -1, // the suggestion chosen with the arrow keys
      mega: false,
      megaHover: false, // opened by the pointer (it closes when the pointer leaves)
      acct: false, // the account menu
      drawer: false,
      cart: false,
      filters: false, // the filter drawer on a narrow preview
      dialog: null, // 'signin'
      opener: null,
      focus: null, // a key to focus once the next drawing is on screen
      f: freshFilters(),
      sort: 0,
      view: 'grid',
      viewChosen: false, // a list card shows the department as a list until the visitor picks a view
      shown: PAGE,
      loading: false,
      pid: 0,
      pick: freshPick(),
      tab: 0,
      city: 0,
      fbt: [true, true],
      viewed: [],
      wish: [],
      items: [], // { id, pid, c, s, q }
      nextId: 1,
      removed: null, // { item, index } for «Undo»
      removedId: 0,
      promo: { text: '', on: false, err: null },
      reviews: [], // { pid, name, stars, text }
      rf: { name: '', stars: 0, text: '', err: null },
      co: freshCheckout(),
      orders: [], // { n, step, pieces, total }
      last: null, // the order just placed
      invoice: false, // its invoice shown
      track: { q: '', n: 0, err: null },
      user: null, // { phone }
      si: { phone: '', code: '', step: 0, err: false, busy: false },
      news: { email: '', status: null },
      cur: 0,
      slide: 0,
      note: 0,
      flashAt: Date.now(),
      rails: {},
      seen: {},
      toast: null, // { text, action }
      toastId: 0
    };
  }

  var CSS = [
    ':where(.st-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.st-b):disabled { cursor: default; }',
    '@keyframes st-fade { from { opacity: 0; } }',
    '@keyframes st-rise { from { opacity: 0; transform: translateY(var(--motion-distance, 0.75rem)) scale(0.98); } }',
    '@keyframes st-drop { from { opacity: 0; transform: translateY(calc(var(--motion-distance, 0.5rem) * -1)); } }',
    '@keyframes st-pop { 0% { transform: scale(0.6); } 60% { transform: scale(1.25); } 100% { transform: scale(1); } }',
    '@keyframes st-from-neg { from { transform: translateX(-100%); } }',
    '@keyframes st-from-pos { from { transform: translateX(100%); } }',
    '@keyframes st-spin { to { transform: rotate(360deg); } }',
    '@keyframes st-shimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    '@keyframes st-smoke { 0% { opacity: 0; transform: translateY(20%) scaleX(0.8); } 40% { opacity: 0.9; } 100% { opacity: 0; transform: translateY(-25%) scaleX(1.3); } }',
    '@keyframes st-flicker { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.86) translateY(4%); } }',
    '@keyframes st-ring { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-primary) 45%, transparent); } 100% { box-shadow: 0 0 0 0.6rem transparent; } }',
    '.st-store { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.st-store [hidden], .sc-layer [hidden] { display: none !important; }',
    '.st-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.st-reset .hw-icon { inline-size: 1.15em; block-size: 1.15em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.st-g { display: inline-flex; flex: none; inline-size: 1.25em; block-size: 1.25em; vertical-align: -0.25em; }',
    '.st-g svg { inline-size: 100%; block-size: 100%; overflow: visible; }',
    '.st-num { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',

    // ---------- The drawings of the products ----------
    '.st-tone[data-c="0"] { color: var(--color-neutral-100); }',
    '.st-tone[data-c="1"] { color: color-mix(in srgb, var(--color-warning) 32%, var(--color-neutral-300)); }',
    '.st-tone[data-c="2"] { color: color-mix(in srgb, var(--color-success) 50%, var(--color-neutral-700)); }',
    '.st-tone[data-c="3"] { color: color-mix(in srgb, var(--color-info) 55%, var(--color-neutral-900)); }',
    '.st-tone[data-c="4"] { color: var(--color-neutral-800); }',
    '.st-tone[data-c="5"] { color: color-mix(in srgb, var(--color-danger) 45%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-600))); }',
    '.st-art { position: relative; display: block; inline-size: 100%; aspect-ratio: 1; overflow: hidden; border-radius: var(--radius-md); background: radial-gradient(120% 90% at 50% 28%, color-mix(in srgb, var(--color-background) 55%, var(--color-surface)), var(--color-surface)); }',
    '.st-art[data-cat="0"] { background-color: var(--color-surface); background-image: radial-gradient(120% 90% at 50% 28%, color-mix(in srgb, var(--color-warning) 9%, var(--color-background)), color-mix(in srgb, var(--color-warning) 6%, var(--color-surface))); }',
    '.st-art[data-cat="2"] { background-image: radial-gradient(120% 90% at 50% 28%, color-mix(in srgb, var(--color-secondary) 9%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 7%, var(--color-surface))); }',
    '.st-art[data-cat="3"] { background-image: radial-gradient(120% 90% at 50% 28%, color-mix(in srgb, var(--color-primary) 9%, var(--color-background)), color-mix(in srgb, var(--color-primary) 7%, var(--color-surface))); }',
    '.st-art[data-cat="4"] { background-image: radial-gradient(120% 90% at 50% 28%, color-mix(in srgb, var(--color-success) 8%, var(--color-background)), color-mix(in srgb, var(--color-success) 6%, var(--color-surface))); }',
    '.st-art[data-bare="true"] { background: none; overflow: visible; }',
    '.st-art::before { content: ""; position: absolute; inset-inline: 18%; inset-block-end: 12%; block-size: 9%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-neutral-950) 26%, transparent), transparent); }',
    '.st-obj { position: absolute; inset: 0; direction: ltr; transition: transform var(--motion-duration-slow, 0.35s) var(--motion-ease-standard, ease-out); }',
    '.st-obj > span { position: absolute; display: block; background-color: currentColor; background-image: linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 34%, transparent), transparent 38%, transparent 62%, color-mix(in srgb, var(--color-neutral-950) 26%, transparent)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-neutral-950) 7%, transparent); }',
    // The coffee pot (dallah): body, neck, lid, knob, spout, handle.
    '[data-shape="pot"] .st-obj > span:nth-child(1) { inset-inline-start: 30%; inset-block-start: 46%; inline-size: 40%; block-size: 36%; border-radius: 46% 46% 42% 42% / 52% 52% 48% 48%; }',
    '[data-shape="pot"] .st-obj > span:nth-child(2) { inset-inline-start: 42%; inset-block-start: 30%; inline-size: 16%; block-size: 20%; border-radius: 20% 20% 8% 8%; }',
    '[data-shape="pot"] .st-obj > span:nth-child(3) { inset-inline-start: 37%; inset-block-start: 23%; inline-size: 26%; block-size: 9%; border-radius: 50% 50% 18% 18% / 80% 80% 20% 20%; }',
    '[data-shape="pot"] .st-obj > span:nth-child(4) { inset-inline-start: 46.5%; inset-block-start: 15%; inline-size: 7%; block-size: 9%; border-radius: 50%; }',
    '[data-shape="pot"] .st-obj > span:nth-child(5) { inset-inline-start: 55%; inset-block-start: 41%; inline-size: 26%; block-size: 6%; border-radius: 0 80% 80% 0 / 0 100% 100% 0; transform: rotate(-36deg); transform-origin: 0 50%; }',
    '[data-shape="pot"] .st-obj > span:nth-child(6), [data-shape="jug"] .st-obj > span:nth-child(3) { inset-inline-start: 18%; inset-block-start: 36%; inline-size: 24%; block-size: 32%; background: radial-gradient(farthest-side, transparent 58%, currentColor 61% 98%, transparent 100%); box-shadow: none; clip-path: inset(0 52% 0 0); }',
    // Finjan cups on a tray.
    '[data-shape="cups"] .st-obj > span:nth-child(1) { inset-inline-start: 10%; inset-block-start: 70%; inline-size: 80%; block-size: 6%; border-radius: 999px; background-color: color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-500)); }',
    '[data-shape="cups"] .st-obj > span:nth-child(n+2) { inset-block-start: 50%; inline-size: 20%; block-size: 20%; border-radius: 12% 12% 40% 40% / 10% 10% 60% 60%; background-image: linear-gradient(180deg, color-mix(in srgb, var(--color-neutral-50) 50%, transparent) 0 10%, transparent 10% 40%, color-mix(in srgb, var(--color-warning) 70%, currentColor) 40% 50%, transparent 50%), linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 34%, transparent), transparent 40%, color-mix(in srgb, var(--color-neutral-950) 24%, transparent)); }',
    '[data-shape="cups"] .st-obj > span:nth-child(2) { inset-inline-start: 18%; }',
    '[data-shape="cups"] .st-obj > span:nth-child(3) { inset-inline-start: 40%; inset-block-start: 46%; block-size: 24%; }',
    '[data-shape="cups"] .st-obj > span:nth-child(4) { inset-inline-start: 62%; }',
    // A lidded bowl.
    '[data-shape="bowl"] .st-obj > span:nth-child(1) { inset-inline-start: 22%; inset-block-start: 50%; inline-size: 56%; block-size: 26%; border-radius: 8% 8% 50% 50% / 14% 14% 86% 86%; }',
    '[data-shape="bowl"] .st-obj > span:nth-child(2) { inset-inline-start: 38%; inset-block-start: 74%; inline-size: 24%; block-size: 6%; border-radius: 0 0 30% 30%; }',
    '[data-shape="bowl"] .st-obj > span:nth-child(3) { inset-inline-start: 24%; inset-block-start: 38%; inline-size: 52%; block-size: 14%; border-radius: 50% 50% 6% 6% / 100% 100% 10% 10%; }',
    '[data-shape="bowl"] .st-obj > span:nth-child(4) { inset-inline-start: 45%; inset-block-start: 30%; inline-size: 10%; block-size: 9%; border-radius: 50%; }',
    // A tray with two handles.
    '[data-shape="tray"] .st-obj > span:nth-child(1), [data-shape="tray"] .st-obj > span:nth-child(2) { inset-block-start: 57%; inline-size: 16%; block-size: 9%; border-radius: 40%; }',
    '[data-shape="tray"] .st-obj > span:nth-child(1) { inset-inline-start: 6%; }',
    '[data-shape="tray"] .st-obj > span:nth-child(2) { inset-inline-start: 78%; }',
    '[data-shape="tray"] .st-obj > span:nth-child(3) { inset-inline-start: 10%; inset-block-start: 50%; inline-size: 80%; block-size: 26%; border-radius: 50%; background-image: repeating-linear-gradient(100deg, transparent 0 7%, color-mix(in srgb, var(--color-neutral-950) 10%, transparent) 7% 8%); }',
    '[data-shape="tray"] .st-obj > span:nth-child(4) { inset-inline-start: 17%; inset-block-start: 53%; inline-size: 66%; block-size: 18%; border-radius: 50%; background-color: color-mix(in srgb, currentColor 84%, var(--color-neutral-950)); background-image: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--color-neutral-50) 25%, transparent), transparent 70%); }',
    // A flask.
    '[data-shape="flask"] .st-obj > span:nth-child(1) { inset-inline-start: 37%; inset-block-start: 28%; inline-size: 26%; block-size: 54%; border-radius: 22% / 10%; }',
    '[data-shape="flask"] .st-obj > span:nth-child(2) { inset-inline-start: 37%; inset-block-start: 48%; inline-size: 26%; block-size: 6%; background-color: color-mix(in srgb, currentColor 70%, var(--color-neutral-950)); }',
    '[data-shape="flask"] .st-obj > span:nth-child(3) { inset-inline-start: 35%; inset-block-start: 17%; inline-size: 30%; block-size: 13%; border-radius: 30% 30% 12% 12%; background-color: color-mix(in srgb, currentColor 75%, var(--color-neutral-950)); }',
    '[data-shape="flask"] .st-obj > span:nth-child(4) { inset-inline-start: 45%; inset-block-start: 11%; inline-size: 10%; block-size: 7%; border-radius: 40% 40% 0 0; }',
    // A stone pot with a lid.
    '[data-shape="casserole"] .st-obj > span:nth-child(1), [data-shape="casserole"] .st-obj > span:nth-child(2) { inset-block-start: 52%; inline-size: 12%; block-size: 8%; border-radius: 40%; }',
    '[data-shape="casserole"] .st-obj > span:nth-child(1) { inset-inline-start: 12%; }',
    '[data-shape="casserole"] .st-obj > span:nth-child(2) { inset-inline-start: 76%; }',
    '[data-shape="casserole"] .st-obj > span:nth-child(3) { inset-inline-start: 20%; inset-block-start: 46%; inline-size: 60%; block-size: 32%; border-radius: 10% 10% 34% 34% / 14% 14% 50% 50%; }',
    '[data-shape="casserole"] .st-obj > span:nth-child(4) { inset-inline-start: 18%; inset-block-start: 38%; inline-size: 64%; block-size: 12%; border-radius: 50% 50% 10% 10% / 100% 100% 20% 20%; }',
    '[data-shape="casserole"] .st-obj > span:nth-child(5) { inset-inline-start: 44%; inset-block-start: 31%; inline-size: 12%; block-size: 9%; border-radius: 40%; }',
    // A chopping board.
    '[data-shape="board"] .st-obj > span:nth-child(1) { inset-inline-start: 14%; inset-block-start: 32%; inline-size: 58%; block-size: 44%; border-radius: 12%; background-image: repeating-linear-gradient(8deg, transparent 0 9%, color-mix(in srgb, var(--color-neutral-950) 9%, transparent) 9% 10%), linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 25%, transparent), transparent 60%); }',
    '[data-shape="board"] .st-obj > span:nth-child(2) { inset-inline-start: 70%; inset-block-start: 46%; inline-size: 18%; block-size: 16%; border-radius: 0 40% 40% 0; }',
    '[data-shape="board"] .st-obj > span:nth-child(3) { inset-inline-start: 80%; inset-block-start: 51%; inline-size: 5%; block-size: 5%; border-radius: 50%; background: var(--color-surface); box-shadow: none; }',
    // Mixing bowls, glass.
    '[data-shape="bowls"] .st-obj > span { background-color: color-mix(in srgb, currentColor 55%, transparent); }',
    '[data-shape="bowls"] .st-obj > span:nth-child(1) { inset-inline-start: 12%; inset-block-start: 48%; inline-size: 76%; block-size: 30%; border-radius: 6% 6% 50% 50% / 10% 10% 90% 90%; }',
    '[data-shape="bowls"] .st-obj > span:nth-child(2) { inset-inline-start: 22%; inset-block-start: 42%; inline-size: 56%; block-size: 9%; border-radius: 50%; }',
    '[data-shape="bowls"] .st-obj > span:nth-child(3) { inset-inline-start: 32%; inset-block-start: 36%; inline-size: 36%; block-size: 7%; border-radius: 50%; }',
    // A glass jug with water.
    '[data-shape="jug"] .st-obj > span:nth-child(1) { inset-inline-start: 30%; inset-block-start: 26%; inline-size: 38%; block-size: 54%; border-radius: 18% 18% 28% 28% / 10% 10% 22% 22%; background-color: color-mix(in srgb, currentColor 50%, transparent); }',
    '[data-shape="jug"] .st-obj > span:nth-child(2) { inset-inline-start: 31%; inset-block-start: 47%; inline-size: 36%; block-size: 32%; border-radius: 0 0 26% 26% / 0 0 30% 30%; background-color: color-mix(in srgb, var(--color-info) 35%, transparent); }',
    '[data-shape="jug"] .st-obj > span:nth-child(3) { inset-inline-start: 56%; inset-block-start: 34%; clip-path: inset(0 0 0 52%); }',
    '[data-shape="jug"] .st-obj > span:nth-child(4) { inset-inline-start: 25%; inset-block-start: 23%; inline-size: 20%; block-size: 7%; border-radius: 50%; transform: rotate(-14deg); background-color: color-mix(in srgb, currentColor 60%, transparent); }',
    // Stacked plates with a bowl.
    '[data-shape="plates"] .st-obj > span { border-radius: 50%; background-image: radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--color-neutral-50) 40%, transparent), transparent 62%); }',
    '[data-shape="plates"] .st-obj > span:nth-child(1) { inset-inline-start: 12%; inset-block-start: 62%; inline-size: 76%; block-size: 14%; background-color: color-mix(in srgb, currentColor 80%, var(--color-neutral-950)); }',
    '[data-shape="plates"] .st-obj > span:nth-child(2) { inset-inline-start: 12%; inset-block-start: 56%; inline-size: 76%; block-size: 14%; }',
    '[data-shape="plates"] .st-obj > span:nth-child(3) { inset-inline-start: 17%; inset-block-start: 50%; inline-size: 66%; block-size: 13%; }',
    '[data-shape="plates"] .st-obj > span:nth-child(4) { inset-inline-start: 31%; inset-block-start: 33%; inline-size: 38%; block-size: 19%; border-radius: 8% 8% 50% 50% / 14% 14% 86% 86%; background-image: linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 34%, transparent), transparent 40%, color-mix(in srgb, var(--color-neutral-950) 22%, transparent)); }',
    // A runner over a table.
    '[data-shape="runner"] .st-obj > span:nth-child(1) { inset-inline-start: 6%; inset-block-start: 50%; inline-size: 88%; block-size: 11%; border-radius: 3%; background-color: color-mix(in srgb, var(--color-warning) 28%, var(--color-neutral-600)); }',
    '[data-shape="runner"] .st-obj > span:nth-child(2) { inset-inline-start: 34%; inset-block-start: 46%; inline-size: 32%; block-size: 9%; border-radius: 2%; }',
    '[data-shape="runner"] .st-obj > span:nth-child(3) { inset-inline-start: 34%; inset-block-start: 55%; inline-size: 32%; block-size: 30%; background-image: linear-gradient(180deg, transparent 86%, color-mix(in srgb, var(--color-neutral-50) 45%, transparent) 86%), repeating-linear-gradient(90deg, transparent 0 12%, color-mix(in srgb, var(--color-neutral-50) 22%, transparent) 12% 16%), linear-gradient(180deg, color-mix(in srgb, var(--color-neutral-950) 18%, transparent), transparent 40%); }',
    // Patterned glasses.
    '[data-shape="glasses"] .st-obj > span { inset-block-start: 40%; inline-size: 18%; block-size: 40%; border-radius: 6% 6% 16% 16% / 4% 4% 8% 8%; background-color: color-mix(in srgb, currentColor 50%, transparent); background-image: repeating-linear-gradient(45deg, transparent 0 4px, color-mix(in srgb, var(--color-neutral-50) 35%, transparent) 4px 5px), repeating-linear-gradient(-45deg, transparent 0 4px, color-mix(in srgb, var(--color-neutral-50) 35%, transparent) 4px 5px); }',
    '[data-shape="glasses"] .st-obj > span:nth-child(1) { inset-inline-start: 20%; }',
    '[data-shape="glasses"] .st-obj > span:nth-child(2) { inset-inline-start: 41%; inset-block-start: 34%; block-size: 46%; }',
    '[data-shape="glasses"] .st-obj > span:nth-child(3) { inset-inline-start: 62%; }',
    // An incense burner with its smoke.
    '[data-shape="burner"] .st-obj > span:nth-child(1) { inset-inline-start: 34%; inset-block-start: 70%; inline-size: 32%; block-size: 10%; border-radius: 20% 20% 30% 30%; }',
    '[data-shape="burner"] .st-obj > span:nth-child(2) { inset-inline-start: 43%; inset-block-start: 58%; inline-size: 14%; block-size: 14%; }',
    '[data-shape="burner"] .st-obj > span:nth-child(3) { inset-inline-start: 28%; inset-block-start: 38%; inline-size: 44%; block-size: 22%; border-radius: 6% 6% 50% 50% / 10% 10% 90% 90%; background-image: linear-gradient(180deg, transparent 0 20%, color-mix(in srgb, var(--color-neutral-50) 70%, currentColor) 20% 28%, transparent 28% 40%, color-mix(in srgb, var(--color-warning) 60%, currentColor) 40% 48%, transparent 48%), linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 30%, transparent), transparent 40%, color-mix(in srgb, var(--color-neutral-950) 26%, transparent)); }',
    '[data-shape="burner"] .st-obj > span:nth-child(4) { inset-inline-start: 44%; inset-block-start: 8%; inline-size: 12%; block-size: 28%; border-radius: 50%; background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--color-neutral-400) 55%, transparent)); box-shadow: none; filter: blur(2px); animation: st-smoke 3.2s ease-out var(--hw-loops, infinite); }',
    // A lantern with its light.
    '[data-shape="lantern"] .st-obj > span:nth-child(1) { inset-inline-start: 18%; inset-block-start: 18%; inline-size: 64%; block-size: 60%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-warning) 32%, transparent), transparent); box-shadow: none; }',
    '[data-shape="lantern"] .st-obj > span:nth-child(2) { inset-inline-start: 45%; inset-block-start: 7%; inline-size: 10%; block-size: 9%; background: radial-gradient(farthest-side, transparent 50%, currentColor 54% 98%, transparent 100%); box-shadow: none; }',
    '[data-shape="lantern"] .st-obj > span:nth-child(3) { inset-inline-start: 38%; inset-block-start: 15%; inline-size: 24%; block-size: 11%; border-radius: 50% 50% 8% 8% / 90% 90% 10% 10%; }',
    '[data-shape="lantern"] .st-obj > span:nth-child(4) { inset-inline-start: 33%; inset-block-start: 25%; inline-size: 34%; block-size: 44%; border-radius: 8%; background-color: color-mix(in srgb, currentColor 60%, var(--color-neutral-950)); background-image: repeating-linear-gradient(90deg, transparent 0 16%, currentColor 16% 22%), radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--color-warning) 85%, var(--color-neutral-50)) 0 16%, color-mix(in srgb, var(--color-warning) 40%, transparent) 40%, transparent 60%); }',
    '[data-shape="lantern"] .st-obj > span:nth-child(5) { inset-inline-start: 31%; inset-block-start: 69%; inline-size: 38%; block-size: 8%; border-radius: 20%; }',
    // A clay vase with a dried branch.
    '[data-shape="vase"] .st-obj > span:nth-child(1) { inset-inline-start: 49%; inset-block-start: 5%; inline-size: 2%; block-size: 26%; background: color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-700)); box-shadow: 0.6em 0.4em 0 -0.05em color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-700)); transform: rotate(8deg); }',
    '[data-shape="vase"] .st-obj > span:nth-child(2) { inset-inline-start: 41%; inset-block-start: 24%; inline-size: 18%; block-size: 22%; }',
    '[data-shape="vase"] .st-obj > span:nth-child(3) { inset-inline-start: 37%; inset-block-start: 20%; inline-size: 26%; block-size: 6%; border-radius: 40%; }',
    '[data-shape="vase"] .st-obj > span:nth-child(4) { inset-inline-start: 28%; inset-block-start: 42%; inline-size: 44%; block-size: 40%; border-radius: 50% 50% 42% 42% / 56% 56% 44% 44%; }',
    // Candles with flames.
    '[data-shape="candles"] .st-obj > span { inline-size: 18%; border-radius: 8% / 4%; }',
    '[data-shape="candles"] .st-obj > span:nth-child(1) { inset-inline-start: 20%; inset-block-start: 44%; block-size: 38%; }',
    '[data-shape="candles"] .st-obj > span:nth-child(2) { inset-inline-start: 41%; inset-block-start: 32%; block-size: 50%; }',
    '[data-shape="candles"] .st-obj > span:nth-child(3) { inset-inline-start: 62%; inset-block-start: 50%; block-size: 32%; }',
    '[data-shape="candles"] .st-obj > span::before { content: ""; position: absolute; inset-block-end: 100%; inset-inline-start: 36%; inline-size: 28%; block-size: 22%; max-block-size: 1.6em; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: radial-gradient(circle at 50% 70%, var(--color-neutral-50), color-mix(in srgb, var(--color-warning) 85%, var(--color-danger)) 55%, transparent 72%); transform-origin: 50% 100%; animation: st-flicker 1.6s ease-in-out var(--hw-loops, infinite); }',
    '[data-shape="candles"] .st-obj > span:nth-child(2)::before { block-size: 16%; }',
    '[data-shape="candles"] .st-obj > span:nth-child(3)::before { block-size: 25%; }',
    '.st-card[data-out="true"] [data-shape="candles"] .st-obj > span::before { display: none; }',
    // A cushion with a Sadu band.
    '[data-shape="cushion"] .st-obj > span:nth-child(1) { inset-inline-start: 18%; inset-block-start: 28%; inline-size: 64%; block-size: 52%; border-radius: 16% / 20%; background-image: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--color-neutral-50) 32%, transparent), transparent 60%), radial-gradient(circle at 70% 80%, color-mix(in srgb, var(--color-neutral-950) 20%, transparent), transparent 60%); }',
    '[data-shape="cushion"] .st-obj > span:nth-child(2) { inset-inline-start: 18%; inset-block-start: 48%; inline-size: 64%; block-size: 11%; background-color: color-mix(in srgb, currentColor 65%, var(--color-neutral-950)); background-image: repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-neutral-50) 75%, currentColor) 0 5%, transparent 5% 10%), repeating-linear-gradient(45deg, color-mix(in srgb, var(--color-warning) 55%, currentColor) 0 5%, transparent 5% 10%); }',
    '[data-shape="cushion"] .st-obj > span:nth-child(3) { inset-inline-start: 47%; inset-block-start: 50.5%; inline-size: 6%; block-size: 6%; border-radius: 50%; background: var(--color-neutral-50); }',
    // A folded throw.
    '[data-shape="throw"] .st-obj > span { border-radius: 8%; background-image: linear-gradient(90deg, transparent 0 68%, color-mix(in srgb, var(--color-neutral-50) 50%, transparent) 68% 74%, transparent 74% 80%, color-mix(in srgb, var(--color-neutral-50) 50%, transparent) 80% 83%, transparent 83%), linear-gradient(180deg, color-mix(in srgb, var(--color-neutral-50) 22%, transparent), transparent 50%, color-mix(in srgb, var(--color-neutral-950) 20%, transparent)); }',
    '[data-shape="throw"] .st-obj > span:nth-child(1) { inset-inline-start: 14%; inset-block-start: 58%; inline-size: 72%; block-size: 18%; }',
    '[data-shape="throw"] .st-obj > span:nth-child(2) { inset-inline-start: 16%; inset-block-start: 46%; inline-size: 68%; block-size: 15%; }',
    '[data-shape="throw"] .st-obj > span:nth-child(3) { inset-inline-start: 18%; inset-block-start: 36%; inline-size: 64%; block-size: 13%; }',
    '[data-shape="throw"] .st-obj > span:nth-child(4) { inset-inline-start: 15%; inset-block-start: 75%; inline-size: 70%; block-size: 5%; border-radius: 0; background: repeating-linear-gradient(90deg, currentColor 0 3%, transparent 3% 5%); box-shadow: none; }',
    // A prayer mat.
    '[data-shape="mat"] .st-obj > span:nth-child(1) { inset-inline-start: 16%; inset-block-start: 28%; inline-size: 68%; block-size: 52%; border-radius: 3%; background-color: color-mix(in srgb, currentColor 65%, var(--color-neutral-950)); background-image: repeating-linear-gradient(90deg, transparent 0 4%, color-mix(in srgb, var(--color-warning) 40%, transparent) 4% 5%); }',
    '[data-shape="mat"] .st-obj > span:nth-child(2) { inset-inline-start: 20%; inset-block-start: 32%; inline-size: 60%; block-size: 44%; border-radius: 2%; background-image: radial-gradient(circle at 50% 60%, color-mix(in srgb, var(--color-neutral-50) 18%, transparent), transparent 60%); }',
    '[data-shape="mat"] .st-obj > span:nth-child(3) { inset-inline-start: 36%; inset-block-start: 36%; inline-size: 28%; block-size: 26%; border-radius: 50% 50% 0 0 / 60% 60% 0 0; background-color: color-mix(in srgb, currentColor 70%, var(--color-neutral-50)); }',
    // A palm leaf basket.
    '[data-shape="basket"] .st-obj > span:nth-child(1), [data-shape="basket"] .st-obj > span:nth-child(2) { inset-block-start: 26%; inline-size: 14%; block-size: 16%; background: radial-gradient(farthest-side, transparent 52%, currentColor 56% 98%, transparent 100%); box-shadow: none; clip-path: inset(0 0 50% 0); }',
    '[data-shape="basket"] .st-obj > span:nth-child(1) { inset-inline-start: 28%; }',
    '[data-shape="basket"] .st-obj > span:nth-child(2) { inset-inline-start: 58%; }',
    '[data-shape="basket"] .st-obj > span:nth-child(3) { inset-inline-start: 22%; inset-block-start: 38%; inline-size: 56%; block-size: 42%; border-radius: 6% 6% 18% 18% / 8% 8% 24% 24%; background-image: repeating-linear-gradient(0deg, transparent 0 7%, color-mix(in srgb, var(--color-neutral-950) 16%, transparent) 7% 9%), repeating-linear-gradient(90deg, transparent 0 9%, color-mix(in srgb, var(--color-neutral-50) 20%, transparent) 9% 12%); }',
    '[data-shape="basket"] .st-obj > span:nth-child(4) { inset-inline-start: 20%; inset-block-start: 35%; inline-size: 60%; block-size: 8%; border-radius: 40%; background-color: color-mix(in srgb, currentColor 80%, var(--color-neutral-950)); }',
    // The gallery's views: closer, a detail, and in a room.
    '.st-art[data-view="1"] .st-obj { transform: scale(1.4) translateY(4%); }',
    '.st-art[data-view="2"] .st-obj { transform: scale(2.3) translateY(8%); }',
    '.st-art[data-view="3"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-surface) 70%, var(--color-background)) 0 68%, color-mix(in srgb, var(--color-warning) 24%, var(--color-neutral-500)) 68% 100%); }',
    '.st-art[data-view="3"] .st-obj { transform: scale(0.62) translateY(12%); }',
    '.st-art[data-view="3"]::before { inset-block-end: 25%; inset-inline: 32%; }',
    '.st-art[data-view="3"]::after { content: ""; position: absolute; inset-block-start: 12%; inset-inline-start: 10%; inline-size: 22%; block-size: 26%; border-radius: 4%; background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 30%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 30%, var(--color-surface))); box-shadow: 0 0 0 0.35em var(--color-background), var(--shadow-md); }',

    // ---------- The announcement bar and the header ----------
    '.st-back .hw-icon { transform: rotate(180deg); }',
    '.st-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; text-align: start; }',
    '.st-mark { position: relative; flex: none; inline-size: 2.1rem; block-size: 2.1rem; border-radius: var(--radius-md); background: var(--color-primary); }',
    '.st-mark::before { content: ""; position: absolute; inset-block: 30% 18%; inset-inline: 30%; border-radius: 42% 42% 46% 46% / 50% 50% 50% 50%; background: var(--color-on-primary); }',
    '.st-mark::after { content: ""; position: absolute; inset-block-start: 16%; inset-inline: 43%; block-size: 16%; border-radius: 40% 40% 10% 10%; background: var(--color-on-primary); }',
    '.st-logo { display: grid; min-inline-size: 0; line-height: 1.2; }',
    '.st-logo strong { font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.st-logo small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-search { position: relative; flex: 1 1 16rem; min-inline-size: 0; max-inline-size: 34rem; }',
    '.st-searchbox { display: flex; align-items: center; gap: var(--space-2); padding-inline: var(--space-3) 3px; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-searchbox:focus-within { background: var(--color-background); border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.st-searchbox > .hw-icon { color: var(--color-muted-text); }',
    '.st-searchbox input { flex: 1; min-inline-size: 0; padding-block: var(--space-2); font: inherit; color: var(--color-on-surface); background: none; border: 0; outline: none; }',
    '.st-searchbox input::placeholder { color: var(--color-muted-text); }',
    '.st-searchbox input:focus-visible { outline: none; }',
    '.st-searchbox input::-webkit-search-cancel-button { display: none; }',
    '.st-go { display: grid; place-items: center; flex: none; inline-size: 2.1rem; block-size: 2.1rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); }',
    '.st-sugg { position: absolute; inset-inline: 0; inset-block-start: calc(100% + 6px); z-index: 5; display: grid; gap: 2px; max-block-size: min(26rem, calc(var(--sc-view) - 10rem)); overflow-y: auto; padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: st-drop var(--motion-duration-base, 0.18s) var(--motion-ease-enter, ease-out); }',
    '.st-sugg small { padding-block: var(--space-1) 2px; padding-inline: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.st-sugg [role="listbox"] { display: grid; gap: 2px; }',
    '.st-opt { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-1) var(--space-2); border-radius: var(--radius-md); cursor: pointer; }',
    '.st-opt:hover, .st-opt[aria-selected="true"] { background: var(--color-surface); }',
    '.st-opt[aria-selected="true"] { box-shadow: inset 3px 0 0 var(--color-primary); }',
    '.scene[dir="rtl"] .st-opt[aria-selected="true"] { box-shadow: inset -3px 0 0 var(--color-primary); }',
    '.st-opt > .st-art { flex: none; inline-size: 2.6rem; }',
    '.st-opt > .hw-icon, .st-opt > .st-g { flex: none; color: var(--color-muted-text); }',
    '.st-opt > span:last-child { display: grid; min-inline-size: 0; }',
    '.st-opt-name { overflow-wrap: anywhere; }',
    '.st-opt mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 30%, transparent); border-radius: 2px; }',
    '.st-opt small { padding: 0; font-weight: 400; }',
    '.st-sugg p { margin: 0; padding: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-terms { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-1) var(--space-2) var(--space-2); }',
    '.st-terms > button { padding-block: 2px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.st-terms > button:hover { background: var(--color-surface); }',
    '.st-tools { display: flex; align-items: center; gap: var(--space-1); margin-inline-start: auto; }',
    '.st-tool { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-inline-size: 2.6rem; min-block-size: 2.6rem; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-surface); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-tool:hover, .st-tool[aria-expanded="true"] { background: var(--color-surface); }',
    '.st-tool > .st-g, .st-tool > .hw-icon { inline-size: 1.35em; block-size: 1.35em; }',
    '.st-tool-text { font-size: var(--sc-small); font-weight: 700; white-space: nowrap; }',
    '.st-count { position: absolute; inset-block-start: 1px; inset-inline-end: 1px; display: grid; place-items: center; min-inline-size: 1.15rem; block-size: 1.15rem; padding-inline: 0.25rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-family: var(--font-numerals); font-size: 0.68rem; font-weight: 700; line-height: 1; }',
    '.st-count[data-bump="true"] { animation: st-pop var(--motion-duration-slow, 0.4s) var(--motion-ease-enter, ease-out); }',
    '.st-acct { position: relative; }',
    '.st-pop { position: absolute; inset-inline-end: 0; inset-block-start: calc(100% + 6px); z-index: 6; display: grid; gap: 2px; inline-size: max-content; min-inline-size: 13rem; max-inline-size: calc(100cqi - 2rem); padding: var(--space-2); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: st-drop var(--motion-duration-base, 0.18s) var(--motion-ease-enter, ease-out); }',
    '.st-pop > div { display: grid; padding: var(--space-1) var(--space-2) var(--space-2); margin-block-end: var(--space-1); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.st-pop > div small { color: var(--color-muted-text); }',
    '.st-pop > button { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); border-radius: var(--radius-md); text-align: start; font-size: var(--sc-small); }',
    '.st-pop > button:hover { background: var(--color-surface); }',
    '.st-megawrap > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-megawrap > button:hover, .st-megawrap > button[aria-expanded="true"] { color: var(--color-on-surface); background: var(--color-surface); }',
    '.st-nav > .hw-nav-link[data-tone="sale"]:not([aria-current]) { color: var(--color-danger); }',
    // The departments menu opens under the header (the identity's header is its positioned box).
    '.st-megawrap { position: static; }',
    '.st-megawrap > button > .hw-icon { transform: rotate(90deg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.scene[dir="rtl"] .st-megawrap > button > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.st-megawrap > button[aria-expanded="true"] > .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .st-megawrap > button[aria-expanded="true"] > .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.st-mega { position: absolute; inset-inline: 0; inset-block-start: 100%; z-index: 4; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(10rem, 100%), 1fr)); gap: var(--space-4) var(--space-5); max-block-size: calc(var(--sc-view) - 9rem); overflow-y: auto; padding: var(--space-5); background: var(--color-background); border-block-end: 1px solid var(--color-border); box-shadow: var(--shadow-lg); animation: st-drop var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.st-mega-col { display: grid; align-content: start; gap: var(--space-1); min-inline-size: 0; }',
    '.st-mega-col > button { text-align: start; padding-block: 3px; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.st-mega-col > button:first-child { margin-block-end: var(--space-1); color: var(--color-on-surface); font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-body); }',
    '.st-mega-col > button:last-child { color: var(--color-accent-text); font-weight: 700; }',
    '.st-mega-col > button:hover { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.st-mega-promo { grid-column: span 2; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 6.5rem); align-items: center; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 16%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 14%, var(--color-background))); }',
    '.st-mega-promo > div { display: grid; gap: var(--space-2); justify-items: start; }',
    '.st-mega-promo strong { font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; }',
    '.st-mega-promo .st-art { background: none; }',

    // ---------- Pages ----------
    '.st-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); padding-block: var(--space-5) var(--space-7); padding-inline: var(--space-5); }',
    // Another page of the example fades in; the first one, and the same one drawn again, is simply there.
    '.st-main[data-come] { animation: st-fade var(--motion-page-duration, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-main:focus { outline: none; }',
    '.st-block { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.st-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); }',
    '.st-head h2, .st-block > h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.st-head > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.st-title { display: grid; gap: var(--space-2); }',
    '.st-title h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; overflow-wrap: anywhere; }',
    '.st-title h1:focus { outline: none; }',
    '.st-title p { margin: 0; color: var(--color-muted-text); }',
    '.st-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.st-more { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.st-more:hover { text-decoration: underline; text-underline-offset: 3px; }',
    '.st-round { display: grid; place-items: center; flex: none; inline-size: 2.3rem; block-size: 2.3rem; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); color: var(--color-on-surface); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-round:hover:not(:disabled) { background: var(--color-surface); }',
    '.st-round:disabled { opacity: 0.4; }',
    '.st-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; text-align: center; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-alt:hover:not(:disabled) { background: var(--color-surface); }',
    '.st-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-crumbs > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.st-crumbs > span:last-child { color: var(--color-on-surface); font-weight: 700; overflow-wrap: anywhere; }',
    '.st-rv { transition: opacity var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out), transform var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out); }',
    '.st-rv[data-in="false"] { opacity: 0; transform: translateY(var(--hw-rise, 1.25rem)); }',
    '.st-empty { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-6) var(--space-4); text-align: center; color: var(--color-muted-text); border: 1px dashed var(--color-control-border); border-radius: var(--radius-lg); }',
    '.st-empty > .st-g { inline-size: 2.6rem; block-size: 2.6rem; color: var(--color-border); }',
    '.st-empty strong { color: var(--color-on-surface); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.st-empty p { margin: 0; }',

    // Home: the hero slider.
    '.st-hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; border-radius: var(--radius-lg); }',
    '.st-slides { display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.st-slide { grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: var(--space-4); min-block-size: 19rem; padding-block: var(--space-6) calc(var(--space-7) + 1.5rem); padding-inline: var(--space-6); visibility: hidden; opacity: 0; transition: opacity var(--motion-duration-slow, 0.45s) var(--motion-ease-standard, ease-out), visibility var(--motion-duration-slow, 0.45s); }',
    '.st-slide[data-on="true"] { visibility: visible; opacity: 1; }',
    '.st-slide[data-tone="0"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 20%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 10%, var(--color-background))); }',
    '.st-slide[data-tone="1"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 18%, var(--color-background)), color-mix(in srgb, var(--color-primary) 10%, var(--color-background))); }',
    '.st-slide[data-tone="2"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-danger) 14%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 14%, var(--color-background))); }',
    '.st-slide-text { display: grid; gap: var(--space-3); justify-items: start; max-inline-size: 30rem; }',
    '.st-slide-text h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.2; overflow-wrap: anywhere; }',
    '.st-slide-text p { margin: 0; color: var(--color-muted-text); }',
    '.st-slide[data-on="true"] .st-slide-text > * { animation: hw-settle var(--motion-duration-slow, 0.45s) var(--motion-ease-enter, ease-out) backwards; }',
    '.st-slide[data-on="true"] .st-slide-text > :nth-child(2) { animation-delay: var(--motion-stagger, 0.06s); }',
    '.st-slide[data-on="true"] .st-slide-text > :nth-child(3) { animation-delay: calc(var(--motion-stagger, 0.06s) * 2); }',
    '.st-slide[data-on="true"] .st-slide-text > :nth-child(4) { animation-delay: calc(var(--motion-stagger, 0.06s) * 3); }',
    '.st-slide-art { display: flex; align-items: end; justify-content: center; gap: 0; min-inline-size: 0; }',
    '.st-slide-art > .st-art { inline-size: 30%; max-inline-size: 11rem; }',
    '.st-slide-art > .st-art:nth-child(2) { inline-size: 38%; max-inline-size: 14rem; }',
    '.st-slide[data-on="true"] .st-slide-art > .st-art { animation: hw-settle var(--motion-duration-slow, 0.55s) var(--motion-ease-enter, ease-out) backwards; }',
    '.st-slide[data-on="true"] .st-slide-art > .st-art:nth-child(2) { animation-delay: var(--motion-stagger, 0.08s); }',
    '.st-slide[data-on="true"] .st-slide-art > .st-art:nth-child(3) { animation-delay: calc(var(--motion-stagger, 0.08s) * 2); }',
    '.st-hero-keys { position: absolute; inset-block-end: var(--space-3); inset-inline: var(--space-5); display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.st-dots { display: flex; align-items: center; gap: var(--space-1); }',
    '.st-dots > button { inline-size: 1.6rem; block-size: 1.6rem; display: grid; place-items: center; }',
    '.st-dots > button::before { content: ""; display: block; inline-size: 0.55rem; block-size: 0.55rem; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 30%, transparent); transition: inline-size var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), background-color var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease); }',
    '.st-dots > button[aria-current="true"]::before { inline-size: 1.4rem; background: var(--color-primary); }',
    '.st-hero-keys > div:last-child { display: flex; gap: var(--space-2); }',
    // Perks, departments.
    '.st-perks { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); margin: 0; padding: 0; list-style: none; }',
    '.st-perks li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.st-perks .st-g { inline-size: 2.5rem; block-size: 2.5rem; padding: 0.6rem; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.st-perks li > span:last-child { display: grid; min-inline-size: 0; }',
    '.st-perks small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-cats { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); }',
    '.st-cat { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-2); text-align: start; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.st-cat:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); box-shadow: var(--shadow-md); }',
    '.st-cat:hover .st-obj, .st-card:hover .st-card-pic .st-obj { transform: scale(var(--motion-zoom, 1.06)); }',
    '.st-cat > strong { padding-inline: var(--space-1); font-family: var(--font-heading); line-height: 1.35; overflow-wrap: anywhere; }',
    '.st-cat > small { padding-inline: var(--space-1); padding-block-end: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Product cards.
    '.st-card { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; gap: var(--space-2); min-inline-size: 0; padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.st-card:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); box-shadow: var(--shadow-md); }',
    '.st-card-pic { position: relative; cursor: pointer; }',
    '.st-card[data-out="true"] .st-card-pic .st-obj { opacity: 0.55; filter: grayscale(0.5); }',
    '.st-badges { position: absolute; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); display: flex; flex-wrap: wrap; gap: var(--space-1); max-inline-size: calc(100% - 3.5rem); pointer-events: none; }',
    '.st-badge { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-size: 0.72rem; font-weight: 700; line-height: 1.7; }',
    '.st-badge[data-tone="sale"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 14%, var(--color-background)); }',
    '.st-badge[data-tone="out"] { color: var(--color-background); background: var(--color-on-surface); }',
    '.st-heart { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); display: grid; place-items: center; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); background: color-mix(in srgb, var(--color-background) 90%, transparent); box-shadow: var(--shadow-sm); transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease-out), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-heart:hover { transform: scale(1.08); color: var(--color-danger); }',
    '.st-heart[aria-pressed="true"], .st-wishkey[aria-pressed="true"] { color: var(--color-danger); }',
    '.st-heart[aria-pressed="true"] path, .st-wishkey[aria-pressed="true"] path { fill: currentColor; }',
    '.st-heart[data-new="true"] .st-g, .st-wishkey[data-new="true"] .st-g { animation: st-pop var(--motion-duration-slow, 0.4s) var(--motion-ease-enter, ease-out); }',
    '.st-card-body { display: grid; align-content: start; gap: var(--space-1); min-inline-size: 0; padding-inline: var(--space-1); }',
    '.st-card-cat { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-card-name { text-align: start; font-weight: 700; line-height: 1.4; overflow-wrap: anywhere; }',
    '.st-card-name:hover { color: var(--color-accent-text); }',
    '.st-card-desc { display: none; margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-rate { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-stars { position: relative; display: inline-flex; flex: none; color: color-mix(in srgb, var(--color-muted-text) 35%, transparent); }',
    '.st-stars > span { display: flex; }',
    '.st-stars-on { position: absolute; inset-block: 0; inset-inline-start: 0; overflow: hidden; color: var(--color-warning); }',
    '.st-stars .st-g { inline-size: 0.95em; block-size: 0.95em; }',
    '.st-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); }',
    '.st-price > b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.st-price > s { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-price[data-sale="true"] > b { color: var(--color-danger); }',
    '.st-quick { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); inline-size: 100%; margin-block-start: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-quick:hover:not(:disabled) { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.st-quick:disabled { opacity: 0.55; }',
    '.st-sold { display: grid; gap: 3px; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-meter { display: block; block-size: 6px; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-border) 70%, transparent); }',
    '.st-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-danger); transition: inline-size var(--motion-duration-slow, 0.45s) var(--motion-ease-standard, ease-out); }',
    '.st-grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(9.5rem, 100%), 1fr)); }',
    '.st-grid[data-view="list"] { grid-template-columns: minmax(0, 1fr); }',
    '.st-grid[data-view="list"] .st-card { grid-template-columns: minmax(5.5rem, 10rem) minmax(0, 1fr); grid-template-rows: none; align-items: center; gap: var(--space-3); }',
    '.st-grid[data-view="list"] .st-card-desc { display: block; }',
    '.st-grid[data-view="list"] .st-quick { inline-size: auto; justify-self: start; padding-inline: var(--space-4); }',
    // The identity's product card (ctx.site.commerce.productCard): classic is the card above; minimal drops the frame,
    // the department and the rating, its add key showing under the pointer or the focus; overlay lays the details on a
    // panel over the bottom of the picture; list is a row (a department shows as a list until the visitor picks a view).
    '.st-card[data-card="minimal"] { padding: 0; background: none; border-color: transparent; }',
    '.st-card[data-card="minimal"]:hover { transform: none; box-shadow: none; }',
    '.st-card[data-card="minimal"] .st-card-cat, .st-card[data-card="minimal"] .hw-rating { display: none; }',
    '.st-card[data-card="minimal"] .st-quick { opacity: 0; transition: opacity var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-card[data-card="minimal"]:hover .st-quick, .st-card[data-card="minimal"]:focus-within .st-quick { opacity: 1; }',
    '@media (hover: none) { .st-card[data-card="minimal"] .st-quick { opacity: 1; } }',
    '.st-card[data-card="overlay"] { grid-template-rows: auto; padding: 0; overflow: hidden; }',
    '.st-card[data-card="overlay"] > * { grid-area: 1 / 1; }',
    '.st-card[data-card="overlay"] .st-card-body { z-index: 1; align-self: end; margin: var(--space-2); padding: var(--space-2); background: var(--color-background); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); }',
    '.st-card[data-card="overlay"] .st-card-cat { display: none; }',
    '.st-card[data-card="overlay"] .st-card-pic { padding-block-end: 8.5rem; }',
    // (A row where there is room for one: a department and a row that scrolls; a narrow tile keeps the card.)
    '.st-grid[data-view="list"] .st-card[data-card="list"], .st-rail > .st-card[data-card="list"] { grid-template-columns: minmax(5.5rem, 8rem) minmax(0, 1fr); grid-template-rows: none; align-items: center; gap: var(--space-3); }',
    '.st-grid[data-view="list"] .st-card[data-card="list"] .st-quick, .st-rail > .st-card[data-card="list"] .st-quick { inline-size: auto; justify-self: start; padding-inline: var(--space-4); }',
    '.st-rail:has(> .st-card[data-card="list"]) { grid-auto-columns: minmax(min(18rem, 85%), 22rem); }',
    '.st-card .hw-rating { font-size: var(--sc-small); }',
    // Rails that scroll sideways.
    '.st-rail { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(11rem, 14.5rem); gap: var(--space-3); overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scroll-behavior: smooth; padding-block: var(--space-1) var(--space-3); scrollbar-width: thin; }',
    '.st-rail > * { scroll-snap-align: start; }',
    // The flash sale.
    '.st-flash { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-danger) 6%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-danger) 22%, var(--color-background)); }',
    '.st-flash-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.st-flash-head > div:first-child { display: grid; gap: var(--space-1); }',
    '.st-flash-head h2 { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.st-flash-head h2 .hw-icon { color: var(--color-danger); }',
    '.st-flash-head p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-count-down { display: grid; gap: var(--space-1); justify-items: start; font-size: var(--sc-small); }',
    '.st-clock { display: flex; align-items: center; gap: var(--space-1); }',
    '.st-clock > span { display: grid; justify-items: center; min-inline-size: 3.2rem; padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-md); color: var(--color-background); background: var(--color-on-surface); }',
    '.st-clock strong { font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; line-height: 1.2; }',
    '.st-clock small { font-size: 0.7rem; opacity: 0.85; }',
    '.st-four { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(8.5rem, 100%), 1fr)); }',
    // The story, the reviews, the newsletter.
    '.st-story { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: var(--space-5); padding: var(--space-6); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.st-story > div:first-child { display: grid; gap: var(--space-3); }',
    '.st-story h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.st-story p { margin: 0; }',
    '.st-facts { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-6); margin: 0; padding: 0; list-style: none; }',
    '.st-facts li { display: grid; max-inline-size: 10rem; }',
    '.st-facts strong { font-family: var(--font-numerals); font-size: var(--sc-h2); color: var(--color-accent-text); font-variant-numeric: tabular-nums; line-height: 1.2; }',
    '.st-facts span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-story-art { display: flex; align-items: end; justify-content: center; padding-block-end: var(--space-2); border-block-end: 0.5rem solid color-mix(in srgb, var(--color-warning) 26%, var(--color-neutral-500)); border-radius: var(--radius-sm); }',
    '.st-story-art > .st-art { inline-size: 33%; max-inline-size: 10rem; }',
    '.st-reviews { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); }',
    '.st-quote { display: grid; align-content: start; gap: var(--space-2); margin: 0; padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.st-quote blockquote { margin: 0; }',
    '.st-quote figcaption { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.st-quote figcaption > span:last-child { display: grid; min-inline-size: 0; }',
    '.st-quote small { color: var(--color-muted-text); }',
    '.st-quote button { justify-self: start; color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-align: start; }',
    '.st-quote button:hover { text-decoration: underline; }',
    '.st-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 15%, var(--color-background)); font-weight: 700; }',
    '.st-news { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: var(--space-4); padding: var(--space-6); border-radius: var(--radius-lg); color: var(--color-on-primary); background-color: var(--color-primary); background-image: radial-gradient(circle at 92% 8%, color-mix(in srgb, var(--color-on-primary) 14%, transparent) 0 20%, transparent 21%), radial-gradient(circle at 6% 104%, color-mix(in srgb, var(--color-on-primary) 10%, transparent) 0 18%, transparent 19%); }',
    '.st-news > div:first-child { display: grid; gap: var(--space-2); }',
    '.st-news h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.st-news p { margin: 0; opacity: 0.92; }',
    '.st-news-form { display: grid; gap: var(--space-2); }',
    '.st-news-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-news-row .st-input { flex: 1 1 11rem; border-color: transparent; }',
    '.st-news-row .st-alt { border-color: transparent; }',
    '.st-news .st-msg, .st-news .st-msg[data-tone] { color: inherit; }',
    '.st-code { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border: 2px dashed color-mix(in srgb, var(--color-on-primary) 70%, transparent); border-radius: var(--radius-md); animation: st-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.st-code > bdi { font-family: var(--font-numerals); font-size: var(--sc-h2); font-weight: 700; letter-spacing: 0.08em; }',
    '.st-code > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-full); color: var(--color-primary); background: var(--color-on-primary); font-size: var(--sc-small); font-weight: 700; }',

    // Fields.
    '.st-field { display: grid; align-content: start; gap: var(--space-1); text-align: start; min-inline-size: 0; }',
    '.st-field > label, .st-label { font-weight: 700; font-size: var(--sc-small); }',
    '.st-field label small, .st-hint { color: var(--color-muted-text); font-weight: 400; font-size: var(--sc-small); }',
    '.st-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-input::placeholder { color: var(--color-muted-text); }',
    '.st-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.st-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.st-input { min-block-size: 5.5em; resize: vertical; }',
    'select.st-input, .st-select { appearance: auto; }',
    '.st-select { padding-block: var(--space-1); padding-inline: var(--space-2); max-inline-size: 100%; font: inherit; font-size: var(--sc-small); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.st-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.st-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.st-msg[data-tone="success"] { color: var(--color-success); }',
    '.st-row { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.st-sending { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-weight: 700; }',
    '.st-spinner { flex: none; inline-size: 1.1em; block-size: 1.1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: st-spin 0.8s linear infinite; }',

    // The department page.
    '.st-catpage { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '.st-side { display: grid; gap: var(--space-4); align-content: start; }',
    '.st-side > h2 { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-h3); font-family: var(--font-heading); }',
    '.st-fgroup { display: grid; gap: var(--space-2); min-inline-size: 0; margin: 0; padding: 0 0 var(--space-4); border: 0; border-block-end: 1px solid var(--color-border); }',
    '.st-fgroup > legend { padding: 0; margin-block-end: var(--space-2); font-weight: 700; font-size: var(--sc-small); }',
    '.st-check { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); cursor: pointer; }',
    '.st-check > input { flex: none; inline-size: 1.05rem; block-size: 1.05rem; margin: 0; accent-color: var(--color-primary); }',
    '.st-check > span:not(.st-n):not(.st-dot) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.st-check[data-none="true"] { opacity: 0.5; }',
    '.st-n { color: var(--color-muted-text); font-family: var(--font-numerals); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    '.st-dot { flex: none; inline-size: 1.05rem; block-size: 1.05rem; border-radius: 50%; background: currentColor; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-neutral-950) 22%, transparent); }',
    '.st-deps { display: grid; gap: 2px; }',
    '.st-deps > button { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-md); font-size: var(--sc-small); text-align: start; }',
    '.st-deps > button:hover { background: var(--color-surface); }',
    '.st-deps > button[aria-current="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, transparent); font-weight: 700; }',
    '.st-sizechips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-sizechips > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-sizechips > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.st-sizechips > button[aria-pressed="true"] .st-n { color: inherit; }',
    '.st-range { position: relative; block-size: 1.75rem; margin-inline: 0.6rem; }',
    '.st-range-track { position: absolute; inset-inline: 0; inset-block-start: 50%; block-size: 4px; margin-block-start: -2px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.st-range-fill { position: absolute; inset-block: 0; border-radius: inherit; background: var(--color-primary); }',
    '.st-range input { position: absolute; inset-block: 0; inset-inline-start: -0.6rem; inline-size: calc(100% + 1.2rem); block-size: 100%; margin: 0; -webkit-appearance: none; appearance: none; background: none; pointer-events: none; }',
    '.st-range input[data-top="true"] { z-index: 2; }',
    '.st-range input::-webkit-slider-runnable-track { background: none; border: 0; }',
    '.st-range input::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; inline-size: 1.2rem; block-size: 1.2rem; border-radius: 50%; background: var(--color-background); border: 2px solid var(--color-primary); box-shadow: var(--shadow-sm); cursor: grab; pointer-events: auto; }',
    '.st-range input::-moz-range-thumb { inline-size: 1.2rem; block-size: 1.2rem; border-radius: 50%; background: var(--color-background); border: 2px solid var(--color-primary); box-shadow: var(--shadow-sm); cursor: grab; pointer-events: auto; }',
    '.st-range input:focus-visible { outline: none; }',
    '.st-range input:focus-visible::-webkit-slider-thumb { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.st-range input:focus-visible::-moz-range-thumb { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.st-range-out { display: flex; justify-content: space-between; gap: var(--space-2); font-size: var(--sc-small); font-family: var(--font-numerals); }',
    '.st-results { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); align-content: start; }',
    '.st-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.st-toolbar > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.st-total { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-sort { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.st-seg { display: inline-flex; padding: 2px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.st-seg > button { display: grid; place-items: center; inline-size: 2rem; block-size: 1.9rem; border-radius: calc(var(--radius-md) - 2px); color: var(--color-muted-text); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-seg > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.st-filterkey { display: none; }',
    '.st-filterkey > .st-n { padding-inline: 0.4rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); }',
    '.st-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.st-chip { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-3) 2px; border-radius: var(--radius-full); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); font-size: var(--sc-small); animation: st-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.st-chip > span { overflow-wrap: anywhere; }',
    '.st-chip > button { display: grid; place-items: center; inline-size: 1.6rem; block-size: 1.6rem; border-radius: 50%; }',
    '.st-chip > button:hover { background: color-mix(in srgb, var(--color-primary) 22%, var(--color-background)); }',
    '.st-clear { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.st-skel { display: grid; align-content: start; gap: var(--space-2); padding: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.st-skel > span { display: block; border-radius: var(--radius-md); background: linear-gradient(90deg, var(--color-surface) 0%, color-mix(in srgb, var(--color-surface) 40%, var(--color-border)) 50%, var(--color-surface) 100%); background-size: 200% 100%; animation: st-shimmer 1.2s linear infinite; }',
    '.st-skel > span:nth-child(1) { aspect-ratio: 1; }',
    '.st-skel > span:nth-child(2) { block-size: 0.9rem; inline-size: 80%; }',
    '.st-skel > span:nth-child(3) { block-size: 0.9rem; inline-size: 45%; }',
    '.st-skel > span:nth-child(4) { block-size: 2.2rem; }',
    '.st-loadmore { display: grid; justify-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-loadmore > .st-meter { inline-size: min(14rem, 100%); }',
    '.st-loadmore > .st-meter > span { background: var(--color-primary); }',

    // The product page.
    '.st-pdp { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); align-items: start; }',
    '.st-gal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }',
    '.st-gal-track { display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.st-gal-slide { position: relative; overflow: hidden; border-radius: var(--radius-lg); cursor: zoom-in; }',
    '.st-gal-slide[data-on="false"] { display: none; }',
    '.st-gal-slide > .st-art { border-radius: 0; transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.st-gal-slide[data-zoom="true"] > .st-art { transform: scale(2); }',
    '.st-gal-slide > .st-badges { z-index: 1; }',
    '.st-gal-hint { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-thumbs { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-thumbs > button { inline-size: 4.4rem; overflow: hidden; border: 2px solid transparent; border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-thumbs > button:hover { border-color: var(--color-border); }',
    '.st-thumbs > button[aria-pressed="true"] { border-color: var(--color-primary); }',
    '.st-thumbs .st-art { border-radius: 0; }',
    '.st-gal-dots { display: none; justify-content: center; gap: var(--space-1); }',
    '.st-info { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); align-content: start; }',
    '.st-info h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; overflow-wrap: anywhere; }',
    '.st-info h1:focus { outline: none; }',
    '.st-info > p { margin: 0; color: var(--color-muted-text); }',
    '.st-rate-link { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); justify-self: start; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-rate-link:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.st-bigprice { display: grid; gap: var(--space-1); }',
    '.st-bigprice .st-price > b { font-size: var(--sc-h2); }',
    '.st-bigprice small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-choose { display: grid; gap: var(--space-2); }',
    '.st-choose > span:first-child { font-size: var(--sc-small); font-weight: 700; }',
    '.st-choose > span:first-child > span { color: var(--color-muted-text); font-weight: 400; }',
    '.st-swatches { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-sw { display: grid; place-items: center; inline-size: 2.5rem; block-size: 2.5rem; border: 2px solid transparent; border-radius: 50%; transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-sw:hover { transform: scale(1.06); }',
    '.st-sw[aria-pressed="true"] { border-color: var(--color-on-surface); }',
    '.st-sw > span { inline-size: 1.8rem; block-size: 1.8rem; border-radius: 50%; background: currentColor; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-neutral-950) 22%, transparent); }',
    '.st-sizes { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-sizes > button { min-inline-size: 4.5rem; padding-block: var(--space-2); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); font-weight: 700; transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-sizes > button:hover:not(:disabled) { border-color: var(--color-on-surface); }',
    '.st-sizes > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.st-sizes > button:disabled { color: var(--color-muted-text); background: repeating-linear-gradient(135deg, transparent 0 6px, color-mix(in srgb, var(--color-border) 70%, transparent) 6px 7px); text-decoration: line-through; cursor: not-allowed; }',
    '.st-sizes[data-err="true"] > button:not(:disabled) { border-color: var(--color-danger); }',
    '.st-buy { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.st-buy > .hw-btn { flex: 1 1 8rem; }',
    '.st-buy > .hw-btn:disabled { opacity: 0.55; cursor: not-allowed; }',
    '.st-stepper { display: inline-flex; align-items: center; gap: var(--space-1); padding: 3px; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.st-stepper > button { display: grid; place-items: center; inline-size: 2.2rem; block-size: 2.2rem; border-radius: 50%; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-stepper > button:hover:not(:disabled) { background: var(--color-surface); }',
    '.st-stepper > button:disabled { opacity: 0.4; }',
    '.st-stepper > span { min-inline-size: 1.8em; text-align: center; font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.st-stepper[data-small="true"] > button { inline-size: 1.8rem; block-size: 1.8rem; }',
    '.st-wishkey { display: grid; place-items: center; flex: none; inline-size: 2.9rem; block-size: 2.9rem; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); color: var(--color-muted-text); transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-wishkey:hover { background: var(--color-surface); color: var(--color-danger); }',
    '.st-wishkey .st-g { inline-size: 1.4em; block-size: 1.4em; }',
    '.st-stockline { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); font-weight: 700; }',
    '.st-stockline::before { content: ""; flex: none; inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-success); }',
    '.st-stockline[data-level="1"]::before { background: var(--color-warning); }',
    '.st-stockline[data-level="2"]::before { background: var(--color-danger); }',
    '.st-deliver { display: grid; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); font-size: var(--sc-small); }',
    '.st-deliver-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.st-deliver-row > .st-g { color: var(--color-accent-text); }',
    '.st-deliver-row > span:not(.st-g) { flex: 1 1 0; min-inline-size: 0; }',
    '.st-deliver strong { font-weight: 700; }',
    '.st-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1); border-block-end: 1px solid var(--color-border); }',
    '.st-tabs > button { padding-block: var(--space-2); padding-inline: var(--space-3); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-tabs > button:hover { color: var(--color-on-surface); }',
    '.st-tabs > button[aria-selected="true"] { position: relative; color: var(--color-on-surface); font-weight: 700; }',
    '.st-tabmark { position: absolute; inset-inline: 0; inset-block-end: -2px; block-size: 2px; background: var(--color-primary); }',
    '.st-tabpanel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding-block: var(--space-4); animation: st-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-tabpanel > p { margin: 0; max-inline-size: 44rem; }',
    '.st-ticks { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.st-ticks li { display: flex; align-items: center; gap: var(--space-2); }',
    '.st-ticks .hw-icon { color: var(--color-success); }',
    '.st-specs { inline-size: 100%; max-inline-size: 40rem; border-collapse: collapse; font-size: var(--sc-small); }',
    '.st-specs th, .st-specs td { padding-block: var(--space-2); padding-inline: var(--space-2); text-align: start; vertical-align: top; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; }',
    '.st-specs th { inline-size: 35%; color: var(--color-muted-text); font-weight: 700; }',
    '.st-revsum { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); align-items: start; }',
    '.st-avg { display: grid; justify-items: start; gap: var(--space-1); }',
    '.st-avg > strong { font-family: var(--font-numerals); font-size: calc(var(--sc-h1) * 1.3); line-height: 1; }',
    '.st-avg > small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-avg .st-stars .st-g { inline-size: 1.2em; block-size: 1.2em; }',
    '.st-bars { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }',
    '.st-bars li { display: grid; grid-template-columns: 2.5rem minmax(0, 1fr) 2.8rem; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.st-bars .st-meter > span { background: var(--color-warning); }',
    '.st-bars li > span:last-child { color: var(--color-muted-text); text-align: end; font-family: var(--font-numerals); }',
    '.st-revlist { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.st-revlist li { display: grid; gap: var(--space-1); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.st-revlist li[data-new="true"] { animation: st-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.st-revlist li > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); font-size: var(--sc-small); }',
    '.st-revlist small { color: var(--color-muted-text); }',
    '.st-verified { display: inline-flex; align-items: center; gap: 2px; color: var(--color-success); font-weight: 700; }',
    '.st-revlist p { margin: 0; }',
    '.st-revform { max-inline-size: 40rem; display: grid; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.st-revform h2 { margin: 0; font-size: var(--sc-h3); font-family: var(--font-heading); }',
    '.st-revform > .hw-btn { justify-self: start; }',
    '.st-starpick { display: flex; flex-wrap: wrap; gap: 2px; }',
    '.st-starpick > button { display: grid; place-items: center; inline-size: 2.3rem; block-size: 2.3rem; border-radius: var(--radius-md); color: color-mix(in srgb, var(--color-muted-text) 45%, transparent); transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-starpick > button:hover { transform: scale(1.1); }',
    '.st-starpick > button[data-on="true"] { color: var(--color-warning); }',
    '.st-starpick .st-g { inline-size: 1.5em; block-size: 1.5em; }',
    '.st-fbt { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.st-fbt-items { display: flex; flex-wrap: wrap; align-items: start; gap: var(--space-2); }',
    '.st-fbt-item { position: relative; display: grid; gap: var(--space-1); inline-size: 8rem; font-size: var(--sc-small); }',
    '.st-fbt-item > label { display: flex; align-items: start; gap: var(--space-1); cursor: pointer; }',
    '.st-fbt-item input { flex: none; margin: 0.2em 0 0; accent-color: var(--color-primary); }',
    '.st-fbt-item > label > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.st-fbt-item[data-on="false"] .st-art { opacity: 0.4; }',
    '.st-fbt-item .st-art { background-color: var(--color-background); background-image: none; }',
    '.st-fbt-plus { padding-block-start: 2.6rem; color: var(--color-muted-text); font-size: var(--sc-h2); font-weight: 700; }',
    '.st-fbt-total { display: grid; gap: var(--space-2); justify-items: start; }',
    '.st-fbt-total .st-price > b { font-size: var(--sc-h3); }',

    // The cart drawer, the cart page, the checkout.
    '.st-ship { display: grid; gap: var(--space-2); font-size: var(--sc-small); }',
    '.st-ship > span { display: flex; align-items: center; gap: var(--space-2); }',
    '.st-ship .st-g { color: var(--color-accent-text); }',
    '.st-ship .st-meter { block-size: 8px; }',
    '.st-ship .st-meter > span { background: var(--color-success); }',
    '.st-ship[data-free="true"] > span { color: var(--color-success); font-weight: 700; }',
    '.st-line { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr); gap: var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); animation: st-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-line .st-art { cursor: pointer; }',
    '.st-line-main { display: grid; align-content: start; gap: 2px; min-inline-size: 0; font-size: var(--sc-small); }',
    '.st-line-main > button { font-size: var(--sc-body); font-weight: 700; text-align: start; overflow-wrap: anywhere; }',
    '.st-line-main > button:hover { color: var(--color-accent-text); }',
    '.st-line-main > span { color: var(--color-muted-text); }',
    '.st-line-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); margin-block-start: var(--space-1); }',
    '.st-line-row > b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.st-remove { display: inline-flex; align-items: center; gap: 4px; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-remove:hover { color: var(--color-danger); }',
    '.st-undo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); font-size: var(--sc-small); animation: st-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-undo > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.st-undo > button { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; }',
    '.st-sum { display: grid; gap: var(--space-2); margin: 0; font-size: var(--sc-small); }',
    '.st-sum > div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); }',
    '.st-sum dt { color: var(--color-muted-text); }',
    '.st-sum dd { margin: 0; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.st-sum > div[data-row="discount"] dd { color: var(--color-success); }',
    '.st-sum > div[data-row="total"] { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--sc-body); font-weight: 700; }',
    '.st-sum > div[data-row="total"] dt { color: var(--color-on-surface); }',
    '.st-vat { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-cartpage { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '.st-cartlines { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-2); }',
    '.st-cartlines .st-line { grid-template-columns: 6rem minmax(0, 1fr); }',
    '.st-box { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); }',
    '.st-box > h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.st-box > .hw-btn { inline-size: 100%; }',
    '.st-promo { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-promo > .st-input { flex: 1 1 8rem; text-transform: uppercase; }',
    '.st-promo-on { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); color: var(--color-success); background: color-mix(in srgb, var(--color-success) 10%, var(--color-background)); font-size: var(--sc-small); font-weight: 700; }',
    '.st-promo-on > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.st-promo-on > button { color: var(--color-on-surface); font-weight: 400; text-decoration: underline; }',
    '.st-secure { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-steps { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); margin: 0; padding: 0; list-style: none; }',
    '.st-steps li { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.st-steps li > span:first-child { display: grid; place-items: center; inline-size: 1.9rem; block-size: 1.9rem; border: 2px solid var(--color-border); border-radius: 50%; font-family: var(--font-numerals); transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.st-steps li[data-state="done"] { color: var(--color-on-surface); }',
    '.st-steps li[data-state="done"] > span:first-child { color: var(--color-background); background: var(--color-success); border-color: var(--color-success); }',
    '.st-steps li[aria-current="step"] { color: var(--color-on-surface); }',
    '.st-steps li[aria-current="step"] > span:first-child { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); animation: st-ring 1.2s ease-out 1; }',
    '.st-co { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '.st-co-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); box-shadow: var(--shadow-sm); animation: st-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-co-main > h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.st-co-main > h2:focus { outline: none; }',
    '.st-radios { display: grid; gap: var(--space-2); margin: 0; padding: 0; border: 0; min-inline-size: 0; }',
    '.st-radio { display: flex; align-items: start; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); cursor: pointer; transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.st-radio[data-on="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.st-radio > input { flex: none; margin: 0.25em 0 0; accent-color: var(--color-primary); }',
    '.st-radio > .st-radio-text { display: grid; flex: 1; min-inline-size: 0; }',
    '.st-radio small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-radio > b { font-family: var(--font-numerals); font-size: var(--sc-small); white-space: nowrap; }',
    '.st-radio > .st-payart { margin-block-start: 2px; }',
    '.st-cardform { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); animation: st-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-cardform .st-input { font-family: var(--font-numerals); }',
    '.st-cardform #st-card-name { font-family: inherit; }',
    '.st-notebox { display: flex; align-items: start; gap: var(--space-2); margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.st-reviewgrid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.st-reviewbox { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.st-reviewbox > div { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.st-reviewbox > div > button { color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.st-reviewbox > span { overflow-wrap: anywhere; }',
    '.st-minis { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.st-mini { display: grid; grid-template-columns: 3rem minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.st-mini > span:first-child { position: relative; }',
    '.st-mini > span:first-child > b { position: absolute; inset-block-start: -0.4rem; inset-inline-end: -0.4rem; display: grid; place-items: center; min-inline-size: 1.2rem; block-size: 1.2rem; padding-inline: 0.2rem; border-radius: var(--radius-full); color: var(--color-background); background: var(--color-muted-text); font-family: var(--font-numerals); font-size: 0.7rem; }',
    '.st-mini > span:nth-child(2) { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.st-mini small { color: var(--color-muted-text); }',
    '.st-mini > b { font-family: var(--font-numerals); font-weight: 400; }',
    '.st-done { display: grid; justify-items: center; gap: var(--space-4); padding-block: var(--space-7); padding-inline: var(--space-4); text-align: center; border-radius: var(--radius-lg); background: var(--color-surface); animation: st-rise var(--motion-duration-slow, 0.35s) var(--motion-ease-enter, ease-out); }',
    '.st-done > .hw-icon { inline-size: 3.4rem; block-size: 3.4rem; padding: 0.7rem; color: var(--color-background); background: var(--color-success); border: 0; border-radius: var(--radius-full); animation: st-pop var(--motion-duration-slow, 0.5s) var(--motion-ease-enter, ease-out); }',
    '.st-done h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.st-done h1:focus { outline: none; }',
    '.st-done p { margin: 0; color: var(--color-muted-text); }',
    '.st-receipt { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); inline-size: min(36rem, 100%); margin: 0; }',
    '.st-receipt > div { display: grid; gap: 2px; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-background); }',
    '.st-receipt dt { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-receipt dd { margin: 0; font-weight: 700; font-family: var(--font-numerals); overflow-wrap: anywhere; }',
    '.st-done .st-actions { justify-content: center; }',
    '.st-done .hw-invoice { inline-size: min(36rem, 100%); text-align: start; }',
    '.st-accepts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.st-co-part { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding-block-end: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.st-co-part > h3 { margin: 0; font-size: 1.05rem; }',
    '.st-trackform { display: grid; gap: var(--space-3); max-inline-size: 30rem; padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.st-trackrow { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.st-trackrow > .st-input { flex: 1 1 10rem; }',
    '.st-try { justify-self: start; color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.st-status { display: grid; gap: var(--space-4); max-inline-size: 36rem; padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); animation: st-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.st-status h2 { margin: 0; font-size: var(--sc-h3); font-family: var(--font-heading); }',
    '.st-timeline { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.st-timeline li { position: relative; display: grid; gap: 2px; padding-inline-start: var(--space-6); padding-block-end: var(--space-4); color: var(--color-muted-text); }',
    '.st-timeline li::before { content: ""; position: absolute; inset-inline-start: 0; inset-block-start: 0.15em; inline-size: 1.15rem; block-size: 1.15rem; border: 2px solid var(--color-border); border-radius: 50%; background: var(--color-background); box-sizing: border-box; }',
    '.st-timeline li::after { content: ""; position: absolute; inset-inline-start: calc(0.575rem - 1px); inset-block: 1.45em 0; inline-size: 2px; background: var(--color-border); }',
    '.st-timeline li:last-child::after { display: none; }',
    '.st-timeline li[data-state="done"] { color: var(--color-on-surface); }',
    '.st-timeline li[data-state="done"]::before { background: var(--color-success); border-color: var(--color-success); }',
    '.st-timeline li[data-state="done"]::after { background: var(--color-success); }',
    '.st-timeline li[aria-current="step"] { color: var(--color-on-surface); font-weight: 700; }',
    '.st-timeline li[aria-current="step"]::before { background: var(--color-primary); border-color: var(--color-primary); animation: st-ring 1.4s ease-out var(--hw-loops, infinite); }',
    '.st-timeline small { font-weight: 400; color: var(--color-muted-text); font-size: var(--sc-small); }',

    // The footer.
    '.st-social > button:hover { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.st-social { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); }',
    'ul.st-pays { display: flex; flex-wrap: wrap; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    'ul.st-pays li { display: grid; justify-items: center; gap: 3px; font-size: 0.7rem; }',
    '.st-payart { position: relative; display: block; flex: none; inline-size: 3rem; block-size: 2rem; overflow: hidden; border: 1px solid var(--color-border); border-radius: 5px; background: var(--color-background); }',
    '.st-payart > span { position: absolute; display: block; }',
    '.st-payart[data-kind="card"] { background: linear-gradient(135deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, var(--color-secondary))); border-color: transparent; }',
    '.st-payart[data-kind="card"] > span:nth-child(1) { inset-block-start: 30%; inset-inline-start: 14%; inline-size: 26%; block-size: 30%; border-radius: 2px; background: color-mix(in srgb, var(--color-warning) 60%, var(--color-neutral-200)); }',
    '.st-payart[data-kind="card"] > span:nth-child(2) { inset-block-end: 16%; inset-inline: 14%; block-size: 10%; border-radius: 2px; background: color-mix(in srgb, var(--color-on-primary) 55%, transparent); }',
    '.st-payart[data-kind="wallet"] > span:nth-child(1) { inset-block: 18%; inset-inline: 22%; border-radius: 4px; background: var(--color-on-surface); }',
    '.st-payart[data-kind="wallet"] > span:nth-child(2) { inset-block-start: 38%; inset-inline-start: 40%; inline-size: 20%; block-size: 30%; border-radius: 50%; background: var(--color-success); }',
    '.st-payart[data-kind="split"] > span { inset-block: 38%; inline-size: 16%; border-radius: 2px; background: var(--color-primary); }',
    '.st-payart[data-kind="split"] > span:nth-child(1) { inset-inline-start: 10%; }',
    '.st-payart[data-kind="split"] > span:nth-child(2) { inset-inline-start: 31%; opacity: 0.75; }',
    '.st-payart[data-kind="split"] > span:nth-child(3) { inset-inline-start: 52%; opacity: 0.5; }',
    '.st-payart[data-kind="split"] > span:nth-child(4) { inset-inline-start: 73%; opacity: 0.3; }',
    '.st-payart[data-kind="cash"] { background: color-mix(in srgb, var(--color-success) 18%, var(--color-background)); }',
    '.st-payart[data-kind="cash"] > span:nth-child(1) { inset: 22% 12%; border: 1px solid color-mix(in srgb, var(--color-success) 60%, transparent); border-radius: 2px; }',
    '.st-payart[data-kind="cash"] > span:nth-child(2) { inset-block-start: 32%; inset-inline-start: 38%; inline-size: 24%; block-size: 36%; border-radius: 50%; background: color-mix(in srgb, var(--color-success) 55%, transparent); }',
    '.st-selects { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); }',
    '.st-selects > label { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.scene[dir="rtl"] .st-up .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',

    // The layer: the drawers, the dialog, the toast, the flight to the cart.
    '.st-overlay { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); animation: st-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.st-overlay[data-kind="cart"] { place-items: stretch end; padding: 0; }',
    '.st-overlay[data-kind="drawer"], .st-overlay[data-kind="filters"] { place-items: stretch start; padding: 0; }',
    '.st-panel { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(25rem, 92%); block-size: 100%; color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-lg); }',
    '.st-overlay[data-kind="cart"] > .st-panel { animation: st-from-pos var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.scene[dir="rtl"] .st-overlay[data-kind="cart"] > .st-panel { animation-name: st-from-neg; }',
    '.st-overlay[data-kind="drawer"] > .st-panel, .st-overlay[data-kind="filters"] > .st-panel { inline-size: min(20rem, 88%); animation: st-from-neg var(--motion-duration-slow, 0.28s) var(--motion-ease-enter, ease-out); }',
    '.scene[dir="rtl"] .st-overlay[data-kind="drawer"] > .st-panel, .scene[dir="rtl"] .st-overlay[data-kind="filters"] > .st-panel { animation-name: st-from-pos; }',
    '.st-panel-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.st-panel-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.st-panel-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); overflow-y: auto; overscroll-behavior: contain; }',
    '.st-panel-foot { display: grid; gap: var(--space-2); padding: var(--space-4); border-block-start: 1px solid var(--color-border); background: var(--color-surface); font-size: var(--sc-small); }',
    '.st-panel-foot > .hw-btn, .st-panel-foot > .st-alt { inline-size: 100%; }',
    '.st-panel-foot > p { margin: 0; color: var(--color-muted-text); text-align: center; }',
    '.st-panel-foot > div { display: flex; justify-content: space-between; gap: var(--space-3); font-size: var(--sc-body); font-weight: 700; }',
    '.st-close { display: grid; place-items: center; flex: none; inline-size: 2.3rem; block-size: 2.3rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.st-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.st-drawer-list { display: grid; gap: 2px; }',
    '.st-drawer-list > small { margin-block: var(--space-2) var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.st-drawer-list > button { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); font-weight: 700; text-align: start; }',
    '.st-drawer-list > button:hover, .st-drawer-list > button[aria-current="page"] { background: var(--color-surface); }',
    '.st-drawer-list > button > span:last-child { color: var(--color-muted-text); font-weight: 400; font-size: var(--sc-small); }',
    '.st-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr); inline-size: min(26rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: st-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); overflow-y: auto; }',
    '.st-dialog-body > p { margin: 0; color: var(--color-muted-text); }',
    '.st-dialog-body > .hw-btn { inline-size: 100%; }',
    '.st-dialog-body > .st-more { justify-self: start; }',
    '.st-toasts { display: grid; align-content: end; justify-items: center; padding: var(--space-3); pointer-events: none; }',
    '.st-toast { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); pointer-events: auto; animation: st-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.st-toast > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.st-toast > button { color: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.st-toast[data-going="true"] { opacity: 0; transform: translateY(0.5rem); transition: opacity var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), transform var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out); }',
    '.st-flybox { direction: ltr; overflow: hidden; pointer-events: none; }',
    '.st-fly { position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 52px; block-size: 52px; overflow: hidden; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-lg); }',

    // Wider and narrower previews.
    '@container (min-width: 44rem) {',
    '  .st-slide { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding-block-end: var(--space-7); }',
    '  .st-story, .st-news { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }',
    '  .st-revsum { grid-template-columns: 11rem minmax(0, 1fr); }',
    '}',
    '@container (min-width: 48rem) {',
    '  .st-pdp { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
    '}',
    '@container (min-width: 52rem) {',
    '  .st-catpage { grid-template-columns: 14.5rem minmax(0, 1fr); }',
    '  .st-cartpage { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); }',
    '  .st-co { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); }',
    '}',
    '@container (max-width: 52rem) {',
    '  .st-catpage > .st-side { display: none; }',
    '  .st-filterkey { display: inline-flex; }',
    '}',
    '@container (max-width: 44rem) {',
    '  .st-mega { display: none; }',
    '  .hw-header .hw-brand { flex: 1 1 0; }',
    '  .st-search { order: 5; flex-basis: 100%; max-inline-size: none; }',
    '  .st-tool-text { display: none; }',
    '  .st-gal-track { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 100%; overflow-x: auto; scroll-snap-type: x mandatory; border-radius: var(--radius-lg); scrollbar-width: none; }',
    '  .st-gal-slide, .st-gal-slide[data-on="false"] { display: block; scroll-snap-align: start; border-radius: 0; cursor: default; }',
    '  .st-thumbs, .st-gal-hint { display: none; }',
    '  .st-gal-dots { display: flex; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .st-bar, .st-main, .st-foot { padding-inline: var(--space-3); }',
    '  .st-nav { padding-inline: var(--space-2); }',
    '  .st-main { gap: var(--space-6); }',
    '  .st-logo small { display: none; }',
    '  .st-tool { min-inline-size: 2.4rem; padding-inline: var(--space-1); }',
    '  .st-slide { min-block-size: 0; padding-block: var(--space-5) calc(var(--space-7) + 1rem); padding-inline: var(--space-4); }',
    '  .st-hero-keys { inset-inline: var(--space-3); }',
    '  .st-flash, .st-story, .st-news, .st-fbt, .st-co-main { padding: var(--space-4); }',
    '  .st-clock > span { min-inline-size: 2.7rem; }',
    '  .st-overlay { padding: var(--space-2); }',
    '  .st-line { grid-template-columns: 3.8rem minmax(0, 1fr); }',
    '  .st-cartlines .st-line { grid-template-columns: 4.6rem minmax(0, 1fr); }',
    '  .st-mega-promo { grid-template-columns: minmax(0, 1fr); }',
    '}'
  ].join('\n');

  // What runs while the example is on screen: one ticker (the countdown, the turning messages and slides), the
  // watches for scrolling, the pointer's timers. One example is live at a time; each live drawing replaces them.
  var live = {
    ticker: 0,
    watchers: [],
    megaT: 0,
    toastT: 0,
    paused: false,
    slideAt: 0,
    shipPct: null,
    root: null,
    wishNew: -1
  };

  // Search ignores case, short vowels, the forms of alef, taa marbuta and alef maqsura.
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[«»"“”]/g, '')
      .trim();
  }
  // Arabic-Indic digits typed in a field count as digits.
  function digits(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) {
        return String(d.charCodeAt(0) - 0x660);
      })
      .replace(/[۰-۹]/g, function (d) {
        return String(d.charCodeAt(0) - 0x6f0);
      });
  }
  function offOf(it) {
    return it.was ? Math.round((1 - it.price / it.was) * 100) : 0;
  }
  var MAX_OFF = Math.max.apply(
    null,
    ITEMS.map(function (it) {
      return offOf(it);
    })
  );
  function firstSize(it) {
    if (!it.sizes) return -1;
    for (var i = 0; i < it.sizes.length; i++) if (it.sizes[i]) return i;
    return -1;
  }
  function ids() {
    return ITEMS.map(function (it, i) {
      return i;
    });
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    // Without movement (the review page, reduce motion, an old browser) everything is shown as it ends.
    var still = !ctx.live || H.web.still(ctx) || typeof IntersectionObserver !== 'function';
    var wrap = el('div', 'st-store');
    var turn = ctx.pages(turns);
    var pending = []; // parts that come in as they scroll
    var after = []; // what runs once this drawing is on screen
    var rails = []; // rows that scroll sideways (their place is kept across drawings)
    var clockDigits = [];
    var heroTurn = null;
    var shipFrom = live.shipPct;
    var catData = null;
    // The identity's store and payment (ctx.site.commerce, add-ons batch 5 part C): the product card, the rating, where
    // the cart opens, the checkout in steps or on one page, the ways to pay, the pay-later line and the invoice.
    var CM = (ctx.site && ctx.site.commerce) || (H.web && H.web.COMMERCE_DEFAULT) || {};
    var PAYS = CM.payments || [];
    var CARDS = PAYS.filter(function (p) {
      return p === 'mada' || p === 'visa' || p === 'mastercard';
    });
    var WALLETS = PAYS.filter(function (p) {
      return p === 'applepay' || p === 'stcpay';
    });
    var W_NAMES = { applepay: 'Apple Pay', stcpay: 'STC Pay' };
    // The ways to pay at the checkout (indexes of T.checkout.pay.methods: 0 card, 1 cash on delivery, 2 instalments,
    // 3 a wallet), in that order; the card stays when nothing else is listed (a store always takes a payment).
    var PAY_WAYS = [];
    if (CARDS.length) PAY_WAYS.push(0);
    if (WALLETS.length) PAY_WAYS.push(3);
    if (PAYS.indexOf('cod') !== -1) PAY_WAYS.push(1);
    if (CM.installments && CM.installments !== 'none') PAY_WAYS.push(2);
    if (!CARDS.length && !WALLETS.length && PAYS.indexOf('cod') === -1) PAY_WAYS.unshift(0);
    // A department as a list when the identity's product card is a row (until the visitor picks a view).
    var VIEW = S.viewChosen ? S.view : CM.productCard === 'list' ? 'list' : S.view;
    // A way to pay the identity no longer lists falls back to the first one it does.
    if (S.co && PAY_WAYS.indexOf(S.co.pay) === -1) S.co.pay = PAY_WAYS[0];

    // ---------- Helpers ----------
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
      var n = el('button', 'st-b' + (cls ? ' ' + cls : ''), label);
      n.type = 'button';
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function iconKey(cls, meaning, label, k, onClick) {
      var n = b('st-reset ' + cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function glyph(name) {
      var span = el('span', 'st-g');
      span.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('focusable', 'false');
      (GLYPHS[name] || GLYPHS.star).forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        if (FILLED[name]) p.setAttribute('fill', 'currentColor');
        else {
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', '1.8');
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
        }
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    function glyphKey(cls, name, label, k, onClick) {
      var n = b('st-reset ' + cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(glyph(name));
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
      return !!n;
    }
    function plural(forms, n) {
      var rule;
      if (n === 0) rule = 'zero';
      else
        try {
          rule = new Intl.PluralRules(ctx.lang).select(n);
        } catch (e) {
          rule = n === 1 ? 'one' : 'other';
        }
      return fill(forms[rule] || forms.other, { n: ctx.num(n) });
    }
    function rnum(n) {
      return n === Math.round(n) ? ctx.num(n) : num1(n);
    }
    function num1(n) {
      return ctx.num(n, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }
    // Amounts: in riyals as the identity writes them (ctx.money: its sign or abbreviation, its digits); after the
    // footer's currency select, in dirhams or dollars as before. money(n) is a node, moneyText(n) the same as text.
    function amount(n) {
      var c = S.cur || 0;
      var v = Math.round(n * RATES[c] * 100) / 100;
      var opts = c === 0 && v === Math.round(v) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
      return { c: c, v: v, opts: opts };
    }
    function moneyText(n) {
      var a = amount(n);
      if (a.c === 0) return ctx.moneyText(a.v, a.opts);
      return fill(T.money, { n: ctx.num(a.v, a.opts), c: T.currencies[a.c][0] });
    }
    function money(n) {
      var a = amount(n);
      return a.c === 0 ? ctx.money(a.v, a.opts) : document.createTextNode(moneyText(n));
    }
    // An element holding text and amounts: parts are strings or nodes.
    function mix(tag, cls, parts) {
      var n = el(tag, cls);
      parts.forEach(function (x) {
        n.appendChild(typeof x === 'string' ? document.createTextNode(x) : x);
      });
      return n;
    }
    function listOf(names) {
      return names.join(rtl ? '، ' : ', ');
    }
    function workDays(n) {
      var d = new Date();
      var added = 0;
      while (added < n) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() !== 5) added += 1; // no deliveries on Fridays
      }
      return d;
    }
    function dateText(d) {
      return ctx.date(d, { weekday: 'long', day: 'numeric', month: 'long' });
    }
    function maskPhone(p) {
      return p.slice(0, 3) + '•••' + p.slice(-4);
    }
    // A text with a code in it ({code}): the code is a left-to-right island.
    function withCode(text) {
      var parts = text.split('{code}');
      var out = [document.createTextNode(parts[0])];
      if (parts.length > 1) {
        out.push(el('bdi', null, CODE));
        out.push(document.createTextNode(parts[1]));
      }
      return out;
    }
    function ratingOf(pid) {
      var it = ITEMS[pid];
      var added = S.reviews.filter(function (r) {
        return r.pid === pid;
      });
      var n = it.reviews + added.length;
      var sum =
        it.rating * it.reviews +
        added.reduce(function (t, r) {
          return t + r.stars;
        }, 0);
      return { avg: Math.round((sum / n) * 10) / 10, n: n, added: added };
    }
    function matches(pid, q) {
      var words = norm(q).split(/\s+/).filter(Boolean);
      if (!words.length) return true;
      var hay = norm(T.items[pid][0] + ' ' + T.cats[ITEMS[pid].cat][0]);
      return words.every(function (w) {
        return hay.indexOf(w) !== -1;
      });
    }
    function pieces() {
      return S.items.reduce(function (n, it) {
        return n + it.q;
      }, 0);
    }
    function sums(ship, pay) {
      var sub = S.items.reduce(function (n, it) {
        return n + ITEMS[it.pid].price * it.q;
      }, 0);
      var discount = S.promo.on ? Math.round(sub * OFF) / 100 : 0;
      var net = sub - discount;
      var shipping = !S.items.length || ship === 2 ? 0 : ship === 1 ? SHIP[1] : net >= FREE ? 0 : SHIP[0];
      var cod = pay === 1 ? COD : 0;
      var total = Math.round((net + shipping + cod) * 100) / 100;
      var vat = Math.round(((total * VAT) / (100 + VAT)) * 100) / 100;
      return { sub: sub, discount: discount, net: net, shipping: shipping, cod: cod, total: total, vat: vat };
    }

    // ---------- Pieces of the pages ----------
    function art(pid, c, o) {
      o = o || {};
      var it = ITEMS[pid];
      var a = el('span', 'st-art');
      a.setAttribute('aria-hidden', 'true');
      a.setAttribute('data-shape', it.shape);
      a.setAttribute('data-cat', String(it.cat));
      if (o.bare) a.setAttribute('data-bare', 'true');
      if (o.view) a.setAttribute('data-view', String(o.view));
      var obj = el('span', 'st-obj st-tone');
      obj.setAttribute('data-c', String(c == null || c < 0 ? it.colours[0] : c));
      for (var i = 0; i < SHAPES[it.shape]; i++) obj.appendChild(el('span'));
      a.appendChild(obj);
      return a;
    }
    function stars(r, label) {
      var box = el('span', 'st-stars');
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', label || fill(T.card.rating, { r: num1(r), max: ctx.num(5) }));
      var off = el('span');
      var on = el('span', 'st-stars-on');
      for (var i = 0; i < 5; i++) {
        off.appendChild(glyph('star'));
        on.appendChild(glyph('star'));
      }
      on.style.inlineSize = Math.max(0, Math.min(100, (r / 5) * 100)) + '%';
      box.appendChild(off);
      box.appendChild(on);
      return box;
    }
    function priceTag(pid) {
      var it = ITEMS[pid];
      var p = el('span', 'st-price');
      if (it.was) p.setAttribute('data-sale', 'true');
      var now = mix('b', null, [money(it.price)]);
      now.setAttribute('data-price', String(it.price));
      p.appendChild(now);
      if (it.was) p.appendChild(mix('s', null, [money(it.was)]));
      return p;
    }
    function badges(pid) {
      var it = ITEMS[pid];
      var row = el('span', 'st-badges');
      function add(text, tone) {
        var x = el('span', 'st-badge', text);
        if (tone) x.setAttribute('data-tone', tone);
        row.appendChild(x);
      }
      if (!it.stock) add(T.card.out, 'out');
      else if (it.was) add(fill(T.card.off, { n: ctx.num(offOf(it)) }), 'sale');
      if (it.isNew) add(T.card.isNew);
      return row;
    }
    function heartKey(pid, k, cls) {
      var on = S.wish.indexOf(pid) !== -1;
      var h = b('st-reset ' + (cls || 'st-heart'), null, k, function (ev) {
        ev.stopPropagation();
        toggleWish(pid, ev);
      });
      h.setAttribute('aria-pressed', String(on));
      h.setAttribute('aria-label', fill(T.wish.add, { name: T.items[pid][0] }));
      if (live.wishNew === pid && on) h.setAttribute('data-new', 'true');
      h.appendChild(glyph('heart'));
      return h;
    }
    function card(pid, prefix, o) {
      o = o || {};
      var it = ITEMS[pid];
      var name = T.items[pid][0];
      var k = prefix + '-' + pid;
      var c = el('article', 'st-card');
      c.setAttribute('data-pid', String(pid));
      c.setAttribute('data-move', 'item-' + pid);
      c.setAttribute('data-card', CM.productCard || 'classic');
      if (!it.stock) c.setAttribute('data-out', 'true');
      var pic = el('div', 'st-card-pic');
      var drawn = art(pid);
      drawn.setAttribute('data-opens', 'item-' + pid);
      pic.appendChild(drawn);
      pic.appendChild(badges(pid));
      pic.addEventListener('click', function (ev) {
        openProduct(pid, ev, true);
      });
      pic.appendChild(heartKey(pid, k + '-wish'));
      c.appendChild(pic);
      var body = el('div', 'st-card-body');
      body.appendChild(el('span', 'st-card-cat', T.cats[it.cat][0]));
      var link = b('st-card-name', name, k + '-name', function (ev) {
        openProduct(pid, ev, true);
      });
      link.setAttribute('data-title', '');
      body.appendChild(link);
      body.appendChild(el('p', 'st-card-desc', T.items[pid][1]));
      var r = ratingOf(pid);
      // The identity's rating: five stars and the score, or ★ 4.6 (128).
      body.appendChild(ctx.rating(r.avg, r.n));
      body.appendChild(priceTag(pid));
      if (o.sold) {
        var sold = el('span', 'st-sold');
        sold.appendChild(el('span', null, fill(T.card.sold, { n: ctx.num(it.sold) })));
        var m = el('span', 'st-meter');
        var f = el('span');
        f.style.inlineSize = it.sold + '%';
        m.appendChild(f);
        sold.appendChild(m);
        body.appendChild(sold);
      }
      var add = b('st-quick st-reset', null, k + '-add', function (ev) {
        quickAdd(pid, ev);
      });
      add.appendChild(glyph('bag'));
      add.appendChild(el('span', null, it.stock ? T.card.quick : T.card.out));
      add.setAttribute('aria-label', it.stock ? fill(T.card.quickLabel, { name: name }) : T.card.out + ': ' + name);
      add.disabled = !it.stock;
      body.appendChild(add);
      c.appendChild(body);
      return c;
    }
    function stepper(value, labels, keys, onLess, onMore, small) {
      var st = el('div', 'st-stepper');
      if (small) st.setAttribute('data-small', 'true');
      var minus = b('st-reset', null, keys[0], onLess);
      minus.setAttribute('aria-label', labels[0]);
      minus.appendChild(glyph('minus'));
      minus.disabled = value <= 1;
      st.appendChild(minus);
      var out = el('span', null, ctx.num(value));
      out.setAttribute('aria-live', 'polite');
      out.setAttribute('data-qty', String(value));
      st.appendChild(out);
      var plus = b('st-reset', null, keys[1], onMore);
      plus.setAttribute('aria-label', labels[1]);
      plus.appendChild(ctx.icon('plus'));
      plus.disabled = value >= 10;
      st.appendChild(plus);
      return st;
    }
    function title(text, kicker, lead) {
      var t = el('div', 'st-title');
      if (kicker) t.appendChild(el('span', 'st-kicker', kicker));
      var h = el('h1', null, text);
      h.tabIndex = -1;
      key(h, 'page-title');
      t.appendChild(h);
      if (lead) t.appendChild(el('p', null, lead));
      return t;
    }
    function crumbs(list) {
      var nav = el('nav', 'st-crumbs');
      nav.setAttribute('aria-label', T.cat.home);
      list.forEach(function (c, i) {
        if (i) nav.appendChild(ctx.icon('chevron'));
        if (c[1]) nav.appendChild(b(null, c[0], c[2], c[1]));
        else {
          var last = el('span', null, c[0]);
          last.setAttribute('aria-current', 'page');
          nav.appendChild(last);
        }
      });
      return nav;
    }
    function head(text, extra) {
      var h = el('div', 'st-head');
      h.appendChild(el('h2', null, text));
      if (extra) h.appendChild(extra);
      return h;
    }
    function more(label, k, onClick) {
      var m = b('st-more', null, k, onClick);
      m.appendChild(el('span', null, label));
      m.appendChild(ctx.icon('arrow'));
      return m;
    }
    // A part that comes in when it scrolls into view (once: what came in stays in).
    function rv(node, name) {
      node.classList.add('st-rv');
      node.setAttribute('data-rv', name);
      if (!still && H.web.reveals(ctx) && !S.seen[name]) {
        node.setAttribute('data-in', 'false');
        pending.push(node);
      }
      return node;
    }
    // A row that scrolls sideways keeps its place through a new drawing.
    function rail(name, node) {
      node.setAttribute('data-rail', name);
      node.addEventListener(
        'scroll',
        function () {
          S.rails[name] = node.scrollLeft;
        },
        { passive: true }
      );
      rails.push([name, node]);
      return node;
    }
    function scrollRail(node, d) {
      node.scrollBy({ left: (rtl ? -1 : 1) * d * node.clientWidth * 0.85, behavior: still ? 'auto' : 'smooth' });
    }
    function railKeys(node, k) {
      var box = el('div');
      box.appendChild(
        iconKey('st-round st-back', 'arrow', T.home.railPrev, k + '-prev', function () {
          scrollRail(node, -1);
        })
      );
      box.appendChild(
        iconKey('st-round', 'arrow', T.home.railNext, k + '-next', function () {
          scrollRail(node, 1);
        })
      );
      return box;
    }
    function field(o) {
      var box = el('div', 'st-field');
      var l = el('label');
      l.setAttribute('for', o.id);
      l.appendChild(document.createTextNode(o.label));
      if (o.optional) {
        l.appendChild(document.createTextNode(' '));
        l.appendChild(el('small', null, '(' + T.checkout.optional + ')'));
      }
      box.appendChild(l);
      var n = el(o.area ? 'textarea' : 'input', 'st-input');
      n.id = o.id;
      if (!o.area) n.type = o.type || 'text';
      n.value = o.value || '';
      key(n, o.k);
      if (o.dir) n.dir = o.dir;
      n.setAttribute('autocomplete', o.autocomplete || 'off');
      if (o.inputmode) n.setAttribute('inputmode', o.inputmode);
      if (o.placeholder) n.placeholder = o.placeholder;
      if (o.max) n.maxLength = o.max;
      if (o.first) n.setAttribute('data-first', 'true');
      n.addEventListener('input', function () {
        o.input(n.value, n);
      });
      if (o.enter)
        n.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            o.enter(e);
          }
        });
      box.appendChild(n);
      var described = [];
      if (o.hint) {
        var h = el('small', 'st-hint', o.hint);
        h.id = o.id + '-hint';
        box.appendChild(h);
        described.push(h.id);
      }
      if (o.err) {
        var m = el('span', 'st-msg', o.err);
        m.id = o.id + '-err';
        m.setAttribute('data-tone', 'danger');
        box.appendChild(m);
        n.setAttribute('aria-invalid', 'true');
        described.push(m.id);
      }
      if (described.length) n.setAttribute('aria-describedby', described.join(' '));
      return box;
    }
    function msg(text, tone, id) {
      var m = el('span', 'st-msg', text);
      m.setAttribute('data-tone', tone);
      if (id) m.id = id;
      m.setAttribute('role', tone === 'danger' ? 'alert' : 'status');
      return m;
    }
    function payArt(kind) {
      var a = el('span', 'st-payart');
      a.setAttribute('data-kind', kind);
      a.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < (kind === 'split' ? 4 : 2); i++) a.appendChild(el('span'));
      return a;
    }
    function shipBar(net) {
      var free = net >= FREE;
      var pct = Math.min(100, Math.round((net / FREE) * 100));
      var box = el('div', 'st-ship');
      box.setAttribute('data-free', String(free));
      var t = el('span');
      t.appendChild(glyph('truck'));
      t.appendChild(mix('span', null, [free ? T.cart.free : ctx.rich(T.cart.away, { money: money(FREE - net) })]));
      box.appendChild(t);
      var m = el('span', 'st-meter');
      m.setAttribute('role', 'progressbar');
      m.setAttribute('aria-label', T.cart.bar);
      m.setAttribute('aria-valuemin', '0');
      m.setAttribute('aria-valuemax', '100');
      m.setAttribute('aria-valuenow', String(pct));
      var f = el('span');
      f.style.inlineSize = pct + '%';
      if (!still && shipFrom != null && shipFrom !== pct) {
        f.style.inlineSize = shipFrom + '%';
        after.push(function () {
          void f.offsetWidth;
          f.style.inlineSize = pct + '%';
        });
      }
      live.shipPct = pct;
      m.appendChild(f);
      box.appendChild(m);
      return box;
    }
    function sumRows(sm, shipName) {
      var dl = el('dl', 'st-sum');
      function row(name, label, value) {
        var d = el('div');
        d.setAttribute('data-row', name);
        var dt = el('dt');
        (Array.isArray(label) ? label : [document.createTextNode(label)]).forEach(function (x) {
          dt.appendChild(x);
        });
        d.appendChild(dt);
        var dd = mix('dd', null, [value]);
        d.appendChild(dd);
        dl.appendChild(d);
        return dd;
      }
      row('sub', T.cart.subtotal, money(sm.sub));
      if (sm.discount)
        row(
          'discount',
          [document.createTextNode(T.cart.discount + ' ('), el('bdi', null, CODE), document.createTextNode(')')],
          ctx.rich('−{m}', { m: money(sm.discount) })
        ).setAttribute('data-amount', String(sm.discount));
      row('shipping', shipName || T.cart.shipping, sm.shipping ? money(sm.shipping) : T.cart.shipFree);
      if (sm.cod) row('cod', T.checkout.cod, money(sm.cod));
      row('total', T.cart.total, money(sm.total)).setAttribute('data-amount', String(sm.total));
      return dl;
    }
    function vatLine(sm) {
      var p = mix('p', 'st-vat', [fill(T.cart.vat, { n: ctx.num(VAT) }) + ': ', money(sm.vat)]);
      p.setAttribute('data-vat', String(sm.vat));
      return p;
    }
    function empty(glyphName, head2, text, label, k, onClick) {
      var e = el('div', 'st-empty');
      e.setAttribute('role', 'status');
      e.appendChild(glyph(glyphName));
      e.appendChild(el('strong', null, head2));
      if (text) e.appendChild(el('p', null, text));
      if (label) e.appendChild(recipe(label, k, onClick));
      return e;
    }

    // ---------- Actions ----------
    // A new page, shown from its top. The key that was pressed keeps the focus where it is still there (the
    // header's); otherwise the new page's title takes it. back: the page before this one again, as it was left.
    function go(page, patch, ev, toTitle, back) {
      var shadow = rootOf(ev);
      var opener =
        ev && ev.currentTarget && ev.currentTarget.getAttribute ? ev.currentTarget.getAttribute('data-k') : null;
      turn.press(ev);
      ctx.set(function (s) {
        s.page = page;
        s.drawer = false;
        s.cart = false;
        s.filters = false;
        s.dialog = null;
        s.mega = false;
        s.megaHover = false;
        s.acct = false;
        s.suggest = false;
        s.active = -1;
        s.removed = null;
        if (patch) patch(s);
      });
      if (turn.settle(back)) return;
      if (!shadow || !shadow.querySelector) return;
      if (!toTitle && opener && shadow.querySelector('[data-k="' + opener + '"]')) return;
      focusKey(shadow, 'page-title');
    }
    function openList(o, ev) {
      go(
        'category',
        function (s) {
          s.cat = o.cat == null ? -1 : o.cat;
          s.list = o.list || 'all';
          s.query = o.query || '';
          s.f = freshFilters();
          s.sort = o.sort || 0;
          s.shown = PAGE;
          s.loading = false;
          if (o.clearQ) s.q = '';
        },
        ev,
        o.toTitle
      );
    }
    // A crumb: to the page before this one, if that is where it leads, as it was left (its filters, its place, the card
    // that was opened); else to that page from its start.
    function pageName(page, cat, list, query) {
      return page === 'category' ? [page, cat, list, query].join(' ') : page;
    }
    function crumbTo(page, cat, ev) {
      if (turn.from(pageName(page, cat, 'all', ''))) go(page, null, ev, false, true);
      else if (page === 'category') openList({ cat: cat }, ev);
      else go(page, null, ev);
    }
    function openProduct(pid, ev, toTitle, clearQ) {
      go(
        'product',
        function (s) {
          s.pid = pid;
          s.pick = freshPick();
          s.pick.c = ITEMS[pid].colours[0];
          s.tab = 0;
          s.fbt = [true, true];
          s.rf = { name: '', stars: 0, text: '', err: null };
          s.viewed = [pid]
            .concat(
              s.viewed.filter(function (x) {
                return x !== pid;
              })
            )
            .slice(0, 10);
          if (clearQ) s.q = '';
        },
        ev,
        toTitle
      );
    }
    function navLink(name, ev) {
      if (name === 'track') return go('track', null, ev);
      if (name === 'new') return openList({ list: 'new', sort: 1 }, ev);
      if (name === 'best') return openList({ list: 'best', sort: 0 }, ev);
      return openList({ list: 'sale' }, ev);
    }
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        s.opener = opener;
        patch(s);
        s.mega = false;
        s.megaHover = false;
        s.acct = false;
        s.suggest = false;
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
        s.filters = false;
        s.removed = null;
        if (patch) patch(s);
      });
      focusKey(shadow, opener);
    }
    function toast(text, action, patch) {
      ctx.set(function (s) {
        if (patch) patch(s);
        s.toast = { text: text, action: action || null };
        s.toastId += 1;
      });
      if (!ctx.live) return;
      var id = S.toastId;
      window.clearTimeout(live.toastT);
      // It goes away in place: no new drawing (an open select or a drag would be lost).
      live.toastT = window.setTimeout(function () {
        if (S.toastId !== id || !S.toast) return;
        ctx.keep({ toast: null });
        var box = live.root && live.root.querySelector('.st-toasts');
        if (!box) return;
        if (box.firstChild) box.firstChild.setAttribute('data-going', 'true');
        window.setTimeout(function () {
          if (box.parentNode) box.parentNode.removeChild(box);
        }, 260);
      }, 3200);
    }
    function addItem(s, pid, c, size, q) {
      var same = s.items.filter(function (it) {
        return it.pid === pid && it.c === c && it.s === size;
      })[0];
      if (same) same.q = Math.min(10, same.q + q);
      else {
        s.items = s.items.concat([{ id: s.nextId, pid: pid, c: c, s: size, q: q }]);
        s.nextId += 1;
      }
      s.removed = null;
    }
    // The picture flies to the cart key (a short arc), then the count gives a little jump.
    function fly(shadow, from, pid, c) {
      if (still || !shadow || !from || !shadow.querySelector) return;
      var layer = shadow.querySelector('.sc-layer');
      var cart = shadow.querySelector('[data-k="cart"]');
      if (!layer || !cart) return;
      var box = el('div', 'st-flybox');
      var dot = el('div', 'st-fly');
      dot.appendChild(art(pid, c));
      box.appendChild(dot);
      layer.appendChild(box);
      if (!dot.animate) {
        layer.removeChild(box);
        return;
      }
      var lr = layer.getBoundingClientRect();
      var to = cart.getBoundingClientRect();
      var x0 = from.left + from.width / 2 - lr.left - 26;
      var y0 = from.top + from.height / 2 - lr.top - 26;
      var x1 = to.left + to.width / 2 - lr.left - 26;
      var y1 = to.top + to.height / 2 - lr.top - 26;
      var a = dot.animate(
        [
          { transform: 'translate(' + x0 + 'px, ' + y0 + 'px) scale(1.5)', opacity: 0.95 },
          {
            transform: 'translate(' + (x0 + x1) / 2 + 'px, ' + (Math.min(y0, y1) - 70) + 'px) scale(0.95)',
            opacity: 1,
            offset: 0.55
          },
          { transform: 'translate(' + x1 + 'px, ' + y1 + 'px) scale(0.3)', opacity: 0.5 }
        ],
        { duration: 650, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'forwards' }
      );
      a.onfinish = function () {
        if (box.parentNode) box.parentNode.removeChild(box);
        var n = shadow.querySelector('[data-k="cart"] .st-count');
        if (!n) return;
        n.setAttribute('data-bump', 'false');
        void n.offsetWidth;
        n.setAttribute('data-bump', 'true');
      };
    }
    function quickAdd(pid, ev) {
      var it = ITEMS[pid];
      if (!it.stock) return;
      var shadow = rootOf(ev);
      var cardNode = ev.currentTarget.closest ? ev.currentTarget.closest('.st-card') : null;
      var pic = cardNode ? cardNode.querySelector('.st-art') : ev.currentTarget;
      var from = pic.getBoundingClientRect();
      toast(T.product.added, 'cart', function (s) {
        addItem(s, pid, it.colours[0], firstSize(it), 1);
      });
      fly(shadow, from, pid, it.colours[0]);
    }
    function openCart(ev) {
      // The identity's cart: a side panel, or its own page.
      if (CM.cart === 'page') return go('cart', null, ev, true);
      opening(ev, function (s) {
        s.cart = true;
        s.drawer = false;
        s.removed = null;
        s.toast = null;
      });
    }
    function lineQty(id, d) {
      ctx.set(function (s) {
        s.items = s.items.map(function (it) {
          return it.id === id ? Object.assign({}, it, { q: Math.max(1, Math.min(10, it.q + d)) }) : it;
        });
      });
    }
    function removeLine(id, ev, prefix) {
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
      focusKey(shadow, prefix + '-undo');
    }
    function undo(ev, prefix) {
      var shadow = rootOf(ev);
      var back = S.removed;
      if (!back) return;
      ctx.set(function (s) {
        var list = s.items.slice();
        list.splice(Math.min(back.index, list.length), 0, back.item);
        s.items = list;
        s.removed = null;
      });
      focusKey(shadow, prefix + '-remove-' + back.item.id);
    }
    function toggleWish(pid, ev) {
      var on = S.wish.indexOf(pid) !== -1;
      live.wishNew = on ? -1 : pid;
      toast(on ? T.wish.removed : T.wish.added, null, function (s) {
        s.wish = on
          ? s.wish.filter(function (x) {
              return x !== pid;
            })
          : [pid].concat(s.wish);
      });
    }

    // ---------- The announcement bar ----------
    // The identity's announcement bar (ctx.announce): the store's messages, the first one, or each in turn.
    var noteBar = ctx.announce(
      T.notes.map(function (msg, i) {
        return {
          text: function () {
            var box = el('span', 'st-note-text');
            withCode(fill(msg, { n: ctx.num(i === 1 ? RETURNS : OFF) })).forEach(function (n) {
              box.appendChild(n.nodeType === 3 ? ctx.rich(n.textContent, { money: money(FREE) }) : n);
            });
            return box;
          }
        };
      }),
      { k: 'note' }
    );
    if (noteBar) {
      noteBar.setAttribute('aria-label', T.notesLabel);
      wrap.appendChild(noteBar);
    }

    // The store's lists for the phone menu: the departments, the links, the wishlist and the account.
    function drawerList() {
      var dlist = el('div', 'st-drawer-list');
      dlist.appendChild(el('small', null, T.drawer.cats));
      T.cats.forEach(function (c, ci) {
        var k = b(null, null, 'drawer-cat-' + ci, function (ev) {
          openList({ cat: ci, toTitle: true }, ev);
        });
        if (ci === 0) k.setAttribute('data-first', 'true');
        if (S.page === 'category' && S.cat === ci && S.list === 'all') k.setAttribute('aria-current', 'page');
        k.appendChild(el('span', null, c[0]));
        k.appendChild(
          el(
            'span',
            null,
            ctx.num(
              ITEMS.filter(function (x) {
                return x.cat === ci;
              }).length
            )
          )
        );
        dlist.appendChild(k);
      });
      dlist.appendChild(el('small', null, T.drawer.links));
      T.nav.links.forEach(function (l) {
        dlist.appendChild(
          b(null, l[1], 'drawer-' + l[0], function (ev) {
            if (l[0] === 'track') return go('track', null, ev, true);
            if (l[0] === 'new') return openList({ list: 'new', sort: 1, toTitle: true }, ev);
            if (l[0] === 'best') return openList({ list: 'best', toTitle: true }, ev);
            openList({ list: 'sale', toTitle: true }, ev);
          })
        );
      });
      var dwish = b(null, null, 'drawer-wish', function (ev) {
        go('wishlist', null, ev, true);
      });
      dwish.appendChild(el('span', null, T.account.wishlist));
      dwish.appendChild(el('span', null, ctx.num(S.wish.length)));
      dlist.appendChild(dwish);
      dlist.appendChild(
        b(null, S.user ? T.account.orders : T.account.signIn, 'drawer-acct', function (ev) {
          if (S.user) return go('track', null, ev, true);
          var shadow = rootOf(ev);
          ctx.set(function (s) {
            s.drawer = false;
            s.dialog = 'signin';
            s.opener = 'menu';
            s.si = { phone: '', code: '', step: 0, err: false, busy: false };
          });
          var first = shadow.querySelector('.sc-layer [data-first]');
          if (first) first.focus({ preventScroll: true });
        })
      );
      return dlist;
    }

    // ---------- The header ----------
    var brand = el('span', 'st-brand');
    brand.appendChild(el('span', 'st-mark'));
    var logo = el('span', 'st-logo');
    logo.appendChild(el('strong', null, ctx.brand));
    logo.appendChild(el('small', null, T.tagline));
    brand.appendChild(logo);

    // The search: departments and products suggested as you type, arrow keys and Enter.
    var Q = T.search;
    var search = el('div', 'st-search');
    search.setAttribute('role', 'search');
    var sbox = el('div', 'st-searchbox');
    sbox.appendChild(ctx.icon('search'));
    var slab = el('label', 'st-hide', Q.label);
    slab.setAttribute('for', 'st-q');
    sbox.appendChild(slab);
    var sq = el('input');
    sq.id = 'st-q';
    sq.type = 'search';
    sq.value = S.q;
    sq.placeholder = Q.placeholder;
    sq.setAttribute('autocomplete', 'off');
    sq.setAttribute('role', 'combobox');
    sq.setAttribute('aria-autocomplete', 'list');
    sq.setAttribute('aria-expanded', String(S.suggest));
    key(sq, 'search-q');
    sbox.appendChild(sq);
    var term = norm(S.q);
    var opts = [];
    if (term) {
      T.cats.forEach(function (c, i) {
        if (norm(c[0]).indexOf(term) !== -1) opts.push({ type: 'cat', i: i });
      });
      ids()
        .filter(function (i) {
          return matches(i, S.q);
        })
        .sort(function (x, y) {
          return ITEMS[y].reviews - ITEMS[x].reviews;
        })
        .slice(0, 5)
        .forEach(function (i) {
          opts.push({ type: 'prod', i: i });
        });
      if (opts.length) opts.push({ type: 'all' });
    }
    function submitSearch(ev) {
      if (S.q.trim()) openList({ list: 'search', query: S.q.trim(), toTitle: true }, ev);
    }
    function choose(o, ev) {
      if (o.type === 'cat') openList({ cat: o.i, clearQ: true, toTitle: true }, ev);
      else if (o.type === 'prod') openProduct(o.i, ev, true, true);
      else submitSearch(ev);
    }
    sq.addEventListener('input', function () {
      var v = sq.value;
      ctx.set(function (s) {
        s.q = v;
        s.suggest = true;
        s.active = -1;
        s.mega = false;
        s.acct = false;
      });
    });
    sq.addEventListener('click', function () {
      if (!S.suggest) ctx.set({ suggest: true, mega: false, acct: false });
    });
    sq.addEventListener('keydown', function (e) {
      var n = opts.length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!S.suggest) return ctx.set({ suggest: true });
        if (!n) return;
        var a = S.active;
        a = e.key === 'ArrowDown' ? (a + 1) % n : a <= 0 ? n - 1 : a - 1;
        ctx.set({ active: a });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (S.suggest && S.active >= 0 && opts[S.active]) choose(opts[S.active], e);
        else submitSearch(e);
      } else if (e.key === 'Escape') {
        if (S.suggest) {
          e.preventDefault();
          ctx.set({ suggest: false, active: -1 });
        } else if (S.q) {
          e.preventDefault();
          ctx.set({ q: '' });
        }
      }
    });
    // Leaving the search closes the suggestions (a click on one keeps the focus in the field first).
    search.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!wrap.isConnected || !S.suggest) return;
        var a = wrap.getRootNode().activeElement;
        if (a && a.closest && a.closest('.st-search')) return;
        ctx.set({ suggest: false, active: -1 });
      }, 0);
    });
    sbox.appendChild(
      iconKey('st-go', 'search', Q.submit, 'search-go', function (ev) {
        submitSearch(ev);
      })
    );
    search.appendChild(sbox);
    if (S.suggest) {
      var panel = el('div', 'st-sugg');
      panel.addEventListener('mousedown', function (e) {
        if (!(e.target.closest && e.target.closest('button'))) e.preventDefault();
      });
      if (!term) {
        panel.appendChild(el('small', null, Q.popular));
        var terms = el('div', 'st-terms');
        Q.terms.forEach(function (t, i) {
          terms.appendChild(
            b(null, t, 'term-' + i, function (ev) {
              var shadow = rootOf(ev);
              ctx.set({ q: t, suggest: true, active: -1 });
              focusKey(shadow, 'search-q');
            })
          );
        });
        panel.appendChild(terms);
      } else if (!opts.length) {
        var none = el('p', null, fill(Q.none, { q: S.q.trim() }));
        none.setAttribute('role', 'status');
        panel.appendChild(none);
      } else {
        var lb = el('div');
        lb.id = 'st-sugg';
        lb.setAttribute('role', 'listbox');
        lb.setAttribute('aria-label', Q.label);
        var groups = {};
        opts.forEach(function (o, idx) {
          var g = o.type === 'all' ? null : o.type;
          var parent = lb;
          if (g) {
            if (!groups[g]) {
              groups[g] = el('div');
              groups[g].setAttribute('role', 'group');
              var gl = el('small', null, g === 'cat' ? Q.cats : Q.products);
              gl.id = 'st-sugg-' + g;
              groups[g].setAttribute('aria-labelledby', gl.id);
              groups[g].appendChild(gl);
              lb.appendChild(groups[g]);
            }
            parent = groups[g];
          }
          var opt = el('div', 'st-opt');
          opt.id = 'st-opt-' + idx;
          opt.setAttribute('role', 'option');
          opt.setAttribute('aria-selected', String(S.active === idx));
          key(opt, o.type === 'cat' ? 'sugg-c-' + o.i : o.type === 'prod' ? 'sugg-p-' + o.i : 'sugg-all');
          opt.addEventListener('click', function (ev) {
            choose(o, ev);
          });
          if (o.type === 'prod') {
            opt.appendChild(art(o.i));
            var tx = el('span');
            var nm = el('span', 'st-opt-name');
            var name = T.items[o.i][0];
            var at = name.toLowerCase().indexOf(S.q.trim().toLowerCase());
            if (at >= 0 && S.q.trim()) {
              nm.appendChild(document.createTextNode(name.slice(0, at)));
              nm.appendChild(el('mark', null, name.slice(at, at + S.q.trim().length)));
              nm.appendChild(document.createTextNode(name.slice(at + S.q.trim().length)));
            } else nm.textContent = name;
            tx.appendChild(nm);
            tx.appendChild(mix('small', null, [T.cats[ITEMS[o.i].cat][0] + ' · ', money(ITEMS[o.i].price)]));
            opt.appendChild(tx);
          } else if (o.type === 'cat') {
            opt.appendChild(glyph('tag'));
            var ct = el('span');
            ct.appendChild(el('span', 'st-opt-name', T.cats[o.i][0]));
            opt.appendChild(ct);
          } else {
            opt.appendChild(ctx.icon('search'));
            opt.appendChild(el('span', null, fill(Q.all, { q: S.q.trim() })));
          }
          parent.appendChild(opt);
        });
        panel.appendChild(lb);
        sq.setAttribute('aria-controls', 'st-sugg');
        if (S.active >= 0) sq.setAttribute('aria-activedescendant', 'st-opt-' + S.active);
      }
      search.appendChild(panel);
    }

    // The account, the wishlist, the cart.
    var tools = el('div', 'st-tools');
    var A = T.account;
    var acct = el('div', 'st-acct');
    var acctLabel = S.user ? A.mine : A.signIn;
    var acctKey = b('st-tool st-reset', null, 'acct', function (ev) {
      var shadow = rootOf(ev);
      if (!S.user)
        return opening(ev, function (s) {
          s.dialog = 'signin';
          s.si = { phone: '', code: '', step: 0, err: false, busy: false };
        });
      var open = !S.acct;
      ctx.set({ acct: open, mega: false, megaHover: false, suggest: false });
      if (open) focusKey(shadow, 'acct-orders');
    });
    acctKey.setAttribute('aria-label', acctLabel);
    acctKey.appendChild(ctx.icon('user'));
    acctKey.appendChild(el('span', 'st-tool-text', acctLabel));
    if (S.user) {
      acctKey.setAttribute('aria-expanded', String(S.acct));
      acctKey.setAttribute('aria-controls', 'st-acct-pop');
    } else acctKey.setAttribute('aria-haspopup', 'dialog');
    acct.appendChild(acctKey);
    if (S.user && S.acct) {
      var pop = el('div', 'st-pop');
      pop.id = 'st-acct-pop';
      var hi = el('div');
      hi.appendChild(el('strong', null, A.hello));
      var ph = el('small');
      ph.appendChild(el('bdi', null, maskPhone(S.user.phone)));
      hi.appendChild(ph);
      pop.appendChild(hi);
      [
        ['orders', 'box', A.orders],
        ['wishlist', 'heart', A.wishlist],
        ['out', 'returns', A.out]
      ].forEach(function (x) {
        var k = b('st-reset', null, 'acct-' + x[0], function (ev) {
          if (x[0] === 'orders') return go('track', null, ev);
          if (x[0] === 'wishlist') return go('wishlist', null, ev);
          var shadow = rootOf(ev);
          toast(A.outDone, null, function (s) {
            s.user = null;
            s.acct = false;
          });
          focusKey(shadow, 'acct');
        });
        k.appendChild(glyph(x[1]));
        k.appendChild(el('span', null, x[2]));
        pop.appendChild(k);
      });
      pop.addEventListener('focusout', function () {
        window.setTimeout(function () {
          if (!wrap.isConnected || !S.acct) return;
          var a = wrap.getRootNode().activeElement;
          if (!a || (a.closest && a.closest('.st-acct'))) return;
          ctx.set({ acct: false });
        }, 0);
      });
      acct.appendChild(pop);
    }
    tools.appendChild(acct);
    var wishKey = b('st-tool st-reset', null, 'wish', function (ev) {
      go('wishlist', null, ev);
    });
    wishKey.setAttribute('aria-label', fill(T.wish.key, { n: ctx.num(S.wish.length) }));
    if (S.page === 'wishlist') wishKey.setAttribute('aria-current', 'page');
    wishKey.appendChild(glyph('heart'));
    if (S.wish.length) {
      var wc = el('span', 'st-count', ctx.num(S.wish.length));
      wc.setAttribute('aria-hidden', 'true');
      wishKey.appendChild(wc);
    }
    tools.appendChild(wishKey);
    var count = pieces();
    var cartKey = b('st-tool st-reset', null, 'cart', openCart);
    cartKey.setAttribute('aria-label', fill(T.cartKey, { n: ctx.num(count) }));
    cartKey.setAttribute('aria-expanded', String(S.cart));
    cartKey.setAttribute('aria-haspopup', 'dialog');
    cartKey.appendChild(glyph('bag'));
    if (count) {
      var cc = el('span', 'st-count', ctx.num(count));
      cc.setAttribute('aria-hidden', 'true');
      cc.setAttribute('data-n', String(count));
      cartKey.appendChild(cc);
    }
    tools.appendChild(cartKey);

    // The departments menu (hover or click), first in the header's links.
    var megaWrap = el('div', 'st-megawrap');
    var shop = b(null, null, 'nav-shop', function (ev) {
      window.clearTimeout(live.megaT);
      if (S.mega && S.megaHover) return ctx.set({ megaHover: false });
      ctx.set({ mega: !S.mega, megaHover: false, acct: false, suggest: false });
    });
    shop.appendChild(el('span', null, T.nav.shop));
    shop.appendChild(ctx.icon('chevron'));
    shop.setAttribute('aria-expanded', String(S.mega));
    shop.setAttribute('aria-controls', 'st-mega');
    if (S.page === 'category' && S.cat >= 0 && S.list === 'all') shop.setAttribute('aria-current', 'page');
    shop.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      var shadow = rootOf(e);
      if (!S.mega) ctx.set({ mega: true, megaHover: false });
      focusKey(shadow, 'mega-cat-0');
    });
    megaWrap.appendChild(shop);
    megaWrap.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(live.megaT);
      if (S.mega) return;
      live.megaT = window.setTimeout(function () {
        if (wrap.isConnected && !S.mega) ctx.set({ mega: true, megaHover: true, acct: false, suggest: false });
      }, 120);
    });
    megaWrap.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(live.megaT);
      if (!S.mega || !S.megaHover) return;
      live.megaT = window.setTimeout(function () {
        if (wrap.isConnected && S.mega && S.megaHover) ctx.set({ mega: false, megaHover: false });
      }, 220);
    });
    megaWrap.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!wrap.isConnected || !S.mega || S.megaHover) return;
        var a = wrap.getRootNode().activeElement;
        if (!a || (a.closest && a.closest('.st-megawrap'))) return;
        ctx.set({ mega: false });
      }, 0);
    });
    if (S.mega) {
      var mp = el('div', 'st-mega');
      mp.id = 'st-mega';
      mp.setAttribute('role', 'region');
      mp.setAttribute('aria-label', T.nav.shop);
      T.cats.forEach(function (c, ci) {
        var col = el('div', 'st-mega-col');
        col.appendChild(
          b(null, c[0], 'mega-cat-' + ci, function (ev) {
            openList({ cat: ci, toTitle: true }, ev);
          })
        );
        ids()
          .filter(function (i) {
            return ITEMS[i].cat === ci;
          })
          .sort(function (x, y) {
            return ITEMS[y].reviews - ITEMS[x].reviews;
          })
          .slice(0, 3)
          .forEach(function (pid) {
            col.appendChild(
              b(null, T.items[pid][0], 'mega-p-' + pid, function (ev) {
                openProduct(pid, ev, true);
              })
            );
          });
        col.appendChild(
          b(null, T.nav.all, 'mega-all-' + ci, function (ev) {
            openList({ cat: ci, toTitle: true }, ev);
          })
        );
        mp.appendChild(col);
      });
      var promo = el('div', 'st-mega-promo');
      var pt = el('div');
      pt.appendChild(el('span', 'st-kicker', T.nav.promo[0]));
      pt.appendChild(el('strong', null, fill(T.nav.promo[1], { n: ctx.num(MAX_OFF) })));
      pt.appendChild(
        recipe(T.nav.promo[2], 'mega-sale', function (ev) {
          openList({ list: 'sale', toTitle: true }, ev);
        })
      );
      promo.appendChild(pt);
      promo.appendChild(art(13, null, { bare: true }));
      mp.appendChild(promo);
      megaWrap.appendChild(mp);
    }
    // The identity's header and menu (ctx.header): the brand goes home, the search box and the account, wishlist
    // and cart keys are the store's own, the departments menu and the links are its links; the menu key opens the
    // store's lists in the identity's phone menu.
    var top = ctx.header({
      brand: brand,
      onBrand: function (ev) {
        go('home', null, ev);
      },
      label: T.nav.label,
      navClass: 'st-nav',
      middle: [search],
      navBefore: [megaWrap],
      links: T.nav.links.map(function (l) {
        return {
          id: l[0],
          label: l[1],
          current:
            (l[0] === 'track' && S.page === 'track') ||
            (S.page === 'category' && S.list === l[0] && (S.cat < 0 || l[0] !== 'best')),
          onClick: function (ev) {
            navLink(l[0], ev);
          }
        };
      }),
      actions: [tools],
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
        body: S.drawer ? [drawerList()] : null
      }
    });
    var sale = top.querySelector('[data-k="nav-sale"]');
    if (sale) sale.setAttribute('data-tone', 'sale');
    wrap.appendChild(top);

    // A click elsewhere closes the mega menu and the account menu; Esc too.
    wrap.addEventListener('click', function (e) {
      if (!wrap.isConnected) return;
      var t = e.target;
      var patch = null;
      if (S.mega && !(t.closest && t.closest('.st-megawrap'))) patch = { mega: false, megaHover: false };
      if (S.acct && !(t.closest && t.closest('.st-acct'))) patch = Object.assign(patch || {}, { acct: false });
      if (patch) ctx.set(patch);
    });
    wrap.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      var shadow = wrap.getRootNode();
      if (S.mega) {
        e.preventDefault();
        ctx.set({ mega: false, megaHover: false });
        focusKey(shadow, 'nav-shop');
      } else if (S.acct) {
        e.preventDefault();
        ctx.set({ acct: false });
        focusKey(shadow, 'acct');
      }
    });

    var main = el('div', 'st-main');
    main.setAttribute('data-page', S.page);
    var pageKey = S.page === 'product' ? 'product ' + S.pid : pageName(S.page, S.cat, S.list, S.query);
    var listKey = [JSON.stringify(S.f), S.sort, VIEW, S.page === 'product' ? S.tab : ''].join(' ');
    if (turn.begin(pageKey, listKey, S.page === 'checkout' ? S.co.step : null)) main.setAttribute('data-come', '');

    // ---------- Home ----------
    if (S.page === 'home') {
      var Hm = T.home;
      var SLIDES = [
        { tone: 0, arts: [17, 16, 13], to: { cat: 4 } },
        { tone: 1, arts: [1, 0, 3], to: { cat: 0 } },
        { tone: 2, arts: [14, 9, 12], to: { list: 'sale' } }
      ];
      var hero = el('section', 'st-hero');
      hero.setAttribute('aria-label', Hm.slider.label);
      var slidesBox = el('div', 'st-slides');
      var slideNodes = [];
      var dotNodes = [];
      Hm.slides.forEach(function (sl, i) {
        var sn = el('div', 'st-slide');
        sn.setAttribute('data-tone', String(SLIDES[i].tone));
        sn.setAttribute('data-on', String(S.slide === i));
        var tx = el('div', 'st-slide-text');
        tx.appendChild(el('span', 'st-kicker', sl[0]));
        tx.appendChild(el('h2', null, fill(sl[1], { n: ctx.num(MAX_OFF) })));
        tx.appendChild(el('p', null, sl[2]));
        tx.appendChild(
          recipe(sl[3], 'slide-' + i, function (ev) {
            openList(SLIDES[i].to, ev);
          })
        );
        sn.appendChild(tx);
        var sa = el('div', 'st-slide-art');
        SLIDES[i].arts.forEach(function (pid) {
          sa.appendChild(art(pid, null, { bare: true }));
        });
        sn.appendChild(sa);
        slidesBox.appendChild(sn);
        slideNodes.push(sn);
      });
      hero.appendChild(slidesBox);
      // A slide changes in place (no new drawing); the pointer over the slider or the focus in it stops the turning.
      heroTurn = function (d, to) {
        var n = to != null ? to : (S.slide + d + slideNodes.length) % slideNodes.length;
        live.slideAt = Date.now();
        if (n === S.slide) return;
        ctx.keep({ slide: n });
        slideNodes.forEach(function (sn, i) {
          sn.setAttribute('data-on', String(i === n));
        });
        dotNodes.forEach(function (dn, i) {
          if (i === n) dn.setAttribute('aria-current', 'true');
          else dn.removeAttribute('aria-current');
        });
      };
      var hk = el('div', 'st-hero-keys');
      var dots = el('div', 'st-dots');
      Hm.slides.forEach(function (sl, i) {
        var d = b(null, null, 'dot-' + i, function () {
          heroTurn(0, i);
        });
        d.setAttribute('aria-label', fill(Hm.slider.go, { n: ctx.num(i + 1) }));
        if (S.slide === i) d.setAttribute('aria-current', 'true');
        dots.appendChild(d);
        dotNodes.push(d);
      });
      hk.appendChild(dots);
      var arrows = el('div');
      arrows.appendChild(
        iconKey('st-round st-back', 'arrow', Hm.slider.prev, 'hero-prev', function () {
          heroTurn(-1);
        })
      );
      arrows.appendChild(
        iconKey('st-round', 'arrow', Hm.slider.next, 'hero-next', function () {
          heroTurn(1);
        })
      );
      hk.appendChild(arrows);
      hero.appendChild(hk);
      hero.addEventListener('pointerenter', function () {
        live.paused = true;
      });
      hero.addEventListener('pointerleave', function () {
        live.paused = false;
        live.slideAt = Date.now();
      });
      hero.addEventListener('focusin', function () {
        live.paused = true;
      });
      hero.addEventListener('focusout', function () {
        live.paused = false;
      });
      main.appendChild(hero);

      var perks = el('ul', 'st-perks');
      [
        ['truck', ctx.rich(Hm.perks[0][1], { money: money(FREE) })],
        ['returns', fill(Hm.perks[1][1], { n: ctx.num(RETURNS) })],
        ['lock', Hm.perks[2][1]],
        ['gift', Hm.perks[3][1]]
      ].forEach(function (x, i) {
        var li = el('li');
        li.appendChild(glyph(x[0]));
        var t = el('span');
        t.appendChild(el('strong', null, Hm.perks[i][0]));
        t.appendChild(mix('small', null, [x[1]]));
        li.appendChild(t);
        perks.appendChild(li);
      });
      main.appendChild(rv(perks, 'home-perks'));

      var catBlock = el('section', 'st-block');
      catBlock.appendChild(head(Hm.catsTitle));
      var cats = el('div', 'st-cats');
      [0, 5, 9, 12, 16].forEach(function (pid, ci) {
        var t = b('st-cat', null, 'home-cat-' + ci, function (ev) {
          openList({ cat: ci }, ev);
        });
        t.appendChild(art(pid));
        t.appendChild(el('strong', null, T.cats[ci][0]));
        t.appendChild(
          el(
            'small',
            null,
            plural(
              T.plural.products,
              ITEMS.filter(function (it) {
                return it.cat === ci;
              }).length
            )
          )
        );
        cats.appendChild(t);
      });
      catBlock.appendChild(cats);
      main.appendChild(rv(catBlock, 'home-cats'));

      var best = el('section', 'st-block');
      var bestRail = rail('best', el('div', 'st-rail'));
      var bk = el('div');
      bk.appendChild(
        more(Hm.more, 'home-best-all', function (ev) {
          openList({ list: 'best' }, ev);
        })
      );
      bk.appendChild(railKeys(bestRail, 'best'));
      best.appendChild(head(Hm.bestTitle, bk));
      ids()
        .sort(function (x, y) {
          return ITEMS[y].reviews - ITEMS[x].reviews;
        })
        .slice(0, 8)
        .forEach(function (pid) {
          bestRail.appendChild(card(pid, 'best'));
        });
      best.appendChild(bestRail);
      main.appendChild(rv(best, 'home-best'));

      // The flash sale: its countdown changes in place every second.
      var Fl = Hm.flash;
      var flash = el('section', 'st-flash');
      flash.setAttribute('data-anchor', 'flash');
      var fh = el('div', 'st-flash-head');
      var ft = el('div');
      var fh2 = el('h2');
      fh2.appendChild(ctx.icon('clock'));
      fh2.appendChild(el('span', null, Fl.title));
      ft.appendChild(fh2);
      ft.appendChild(el('p', null, Fl.lead));
      fh.appendChild(ft);
      var cd = el('div', 'st-count-down');
      cd.setAttribute('role', 'timer');
      cd.setAttribute('aria-label', Fl.ends);
      cd.appendChild(el('span', null, Fl.ends));
      var clock = el('div', 'st-clock');
      Fl.units.forEach(function (u, i) {
        var box = el('span');
        var strong = el('strong');
        strong.setAttribute('data-unit', String(i));
        var t = document.createTextNode('');
        strong.appendChild(t);
        clockDigits.push(t);
        box.appendChild(strong);
        box.appendChild(el('small', null, u));
        clock.appendChild(box);
      });
      cd.appendChild(clock);
      fh.appendChild(cd);
      flash.appendChild(fh);
      var four = el('div', 'st-four');
      ids()
        .filter(function (i) {
          return ITEMS[i].sold;
        })
        .sort(function (x, y) {
          return ITEMS[y].sold - ITEMS[x].sold;
        })
        .slice(0, 4)
        .forEach(function (pid) {
          four.appendChild(card(pid, 'flash', { sold: true }));
        });
      flash.appendChild(four);
      flash.appendChild(
        more(Fl.more, 'flash-all', function (ev) {
          openList({ list: 'sale' }, ev);
        })
      );
      main.appendChild(rv(flash, 'home-flash'));

      var St = Hm.story;
      var story = el('section', 'st-story');
      story.setAttribute('data-anchor', 'story');
      var stx = el('div');
      stx.appendChild(el('span', 'st-kicker', St.kicker));
      stx.appendChild(el('h2', null, St.title));
      St.text.forEach(function (p) {
        stx.appendChild(el('p', null, p));
      });
      var facts = el('ul', 'st-facts');
      St.facts.forEach(function (f) {
        var li = el('li');
        li.appendChild(el('strong', null, fill(f[1], { n: ctx.num(f[0]) })));
        li.appendChild(el('span', null, f[2]));
        facts.appendChild(li);
      });
      stx.appendChild(facts);
      story.appendChild(stx);
      var sart = el('div', 'st-story-art');
      sart.setAttribute('aria-hidden', 'true');
      [19, 14, 12].forEach(function (pid) {
        sart.appendChild(art(pid, null, { bare: true }));
      });
      story.appendChild(sart);
      main.appendChild(rv(story, 'home-story'));

      var rb = el('section', 'st-block');
      rb.appendChild(head(Hm.reviewsTitle));
      var rl = el('div', 'st-reviews');
      Hm.reviews.forEach(function (r, i) {
        var fig = el('figure', 'st-quote');
        fig.appendChild(stars(r[2], fill(T.card.rating, { r: ctx.num(r[2]), max: ctx.num(5) })));
        fig.appendChild(el('blockquote', null, r[4]));
        var cap = el('figcaption');
        cap.appendChild(el('span', 'st-avatar', r[0].charAt(0)));
        var who = el('span');
        who.appendChild(el('strong', null, r[0]));
        who.appendChild(el('small', null, r[1]));
        cap.appendChild(who);
        fig.appendChild(cap);
        fig.appendChild(
          b(null, fill(Hm.reviewOf, { name: T.items[r[3]][0] }), 'review-' + i, function (ev) {
            openProduct(r[3], ev, true);
          })
        );
        rl.appendChild(fig);
      });
      rb.appendChild(rl);
      main.appendChild(rv(rb, 'home-reviews'));

      // The newsletter: a checked email reveals the discount code.
      var N = Hm.news;
      var news = el('section', 'st-news');
      var nt = el('div');
      nt.appendChild(el('h2', null, fill(N.title, { n: ctx.num(OFF) })));
      nt.appendChild(el('p', null, N.text));
      news.appendChild(nt);
      var nf = el('div', 'st-news-form');
      if (S.news.status === 'done') {
        var code = el('div', 'st-code');
        code.setAttribute('role', 'status');
        code.appendChild(el('span', null, N.done));
        code.appendChild(el('bdi', null, CODE));
        var copy = b('st-reset', null, 'news-copy', function () {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText)
              navigator.clipboard.writeText(CODE).catch(function () {});
          } catch (e) {}
          toast(N.copied);
        });
        copy.appendChild(glyph('copy'));
        copy.appendChild(el('span', null, N.copy));
        code.appendChild(copy);
        nf.appendChild(code);
        nf.appendChild(el('span', 'st-msg', N.use));
      } else {
        var nlab = el('label', 'st-hide', N.label);
        nlab.setAttribute('for', 'st-news');
        nf.appendChild(nlab);
        var nr = el('div', 'st-news-row');
        var nin = el('input', 'st-input');
        nin.id = 'st-news';
        nin.type = 'email';
        nin.dir = 'ltr';
        nin.placeholder = 'name@example.com';
        nin.value = S.news.email;
        nin.setAttribute('autocomplete', 'email');
        key(nin, 'news-email');
        nin.addEventListener('input', function () {
          ctx.keep(function (s) {
            s.news.email = nin.value;
          });
        });
        var reveal = function (ev) {
          var v = nin.value.trim();
          var shadow = rootOf(ev);
          ctx.set({ news: { email: v, status: EMAIL.test(v) ? 'done' : 'error' } });
          focusKey(shadow, EMAIL.test(v) ? 'news-copy' : 'news-email');
        };
        nin.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') reveal(e);
        });
        if (S.news.status === 'error') {
          nin.setAttribute('aria-invalid', 'true');
          nin.setAttribute('aria-describedby', 'st-news-msg');
        }
        nr.appendChild(nin);
        nr.appendChild(b('st-alt', N.send, 'news-send', reveal));
        nf.appendChild(nr);
        if (S.news.status === 'error') nf.appendChild(msg(N.err, 'danger', 'st-news-msg'));
      }
      news.appendChild(nf);
      main.appendChild(rv(news, 'home-news'));
    }

    // ---------- A department (or the offers, new in, best sellers, search results) ----------
    if (S.page === 'category') {
      var C = T.cat;
      var F = C.filters;
      var baseIds = ids().filter(function (i) {
        var it = ITEMS[i];
        if (S.cat >= 0 && it.cat !== S.cat) return false;
        if (S.list === 'sale' && !it.was) return false;
        if (S.list === 'new' && !it.isNew) return false;
        if (S.list === 'search' && !matches(i, S.query)) return false;
        return true;
      });
      var pass = function (i, skip) {
        var f = S.f;
        var it = ITEMS[i];
        if (skip !== 'price' && (it.price < f.min || it.price > f.max)) return false;
        if (
          skip !== 'colours' &&
          f.colours.length &&
          !f.colours.some(function (c) {
            return it.colours.indexOf(c) !== -1;
          })
        )
          return false;
        if (
          skip !== 'sizes' &&
          f.sizes.length &&
          !f.sizes.some(function (z) {
            return !!(it.sizes && it.sizes[z]);
          })
        )
          return false;
        if (skip !== 'rating' && f.rating && ratingOf(i).avg < f.rating) return false;
        if (skip !== 'stock' && f.stock && !it.stock) return false;
        return true;
      };
      var found = baseIds.filter(function (i) {
        return pass(i);
      });
      var order = [
        function (x, y) {
          return ITEMS[y].reviews - ITEMS[x].reviews;
        },
        function (x, y) {
          return (ITEMS[y].isNew ? 1 : 0) - (ITEMS[x].isNew ? 1 : 0) || y - x;
        },
        function (x, y) {
          return ITEMS[x].price - ITEMS[y].price || x - y;
        },
        function (x, y) {
          return ITEMS[y].price - ITEMS[x].price || x - y;
        },
        function (x, y) {
          return ratingOf(y).avg - ratingOf(x).avg || ITEMS[y].reviews - ITEMS[x].reviews;
        }
      ][S.sort];
      found.sort(order);
      catData = { base: baseIds, pass: pass, found: found };
      var heading =
        S.list === 'search'
          ? fill(T.search.results, { q: S.query })
          : S.cat >= 0
            ? T.cats[S.cat][0]
            : S.list === 'all'
              ? C.all
              : T.nav.links.filter(function (l) {
                  return l[0] === S.list;
                })[0][1];
      main.appendChild(
        crumbs([
          [
            C.home,
            function (ev) {
              go('home', null, ev);
            },
            'crumb-home'
          ],
          [heading]
        ])
      );
      main.appendChild(title(heading, null, S.cat >= 0 ? T.cats[S.cat][1] : C.lead));
      var page = el('div', 'st-catpage');
      var side = el('aside', 'st-side');
      side.setAttribute('aria-label', F.title);
      var sh2 = el('h2');
      sh2.appendChild(glyph('filter'));
      sh2.appendChild(el('span', null, F.title));
      side.appendChild(sh2);
      filterControls('f').forEach(function (n) {
        side.appendChild(n);
      });
      page.appendChild(side);

      var res = el('section', 'st-results');
      res.setAttribute('aria-label', heading);
      var tb = el('div', 'st-toolbar');
      var tl = el('div');
      var active = activeFilters();
      var fk = b('st-alt st-filterkey st-reset', null, 'filters-open', function (ev) {
        opening(ev, function (s) {
          s.filters = true;
        });
      });
      fk.appendChild(glyph('filter'));
      fk.appendChild(el('span', null, F.open));
      if (active.length) fk.appendChild(el('span', 'st-n', ctx.num(active.length)));
      fk.setAttribute('aria-expanded', String(S.filters));
      fk.setAttribute('aria-haspopup', 'dialog');
      tl.appendChild(fk);
      var total = el('span', 'st-total', plural(T.plural.products, found.length));
      total.setAttribute('role', 'status');
      total.setAttribute('data-count', String(found.length));
      tl.appendChild(total);
      tb.appendChild(tl);
      var tr = el('div');
      var sortBox = el('label', 'st-sort');
      sortBox.appendChild(el('span', null, C.sort.label));
      var sortSel = el('select', 'st-select');
      key(sortSel, 'sort');
      C.sort.options.forEach(function (o, i) {
        var op = el('option', null, o);
        op.value = String(i);
        if (i === S.sort) op.selected = true;
        sortSel.appendChild(op);
      });
      sortSel.addEventListener('change', function () {
        ctx.set({ sort: Number(sortSel.value), shown: PAGE });
      });
      sortBox.appendChild(sortSel);
      tr.appendChild(sortBox);
      var seg = el('div', 'st-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', C.view.label);
      [
        ['grid', 'grid', C.view.grid],
        ['list', 'list', C.view.list]
      ].forEach(function (v) {
        var k = glyphKey('', v[1], v[2], 'view-' + v[0], function () {
          ctx.set({ view: v[0], viewChosen: true });
        });
        k.setAttribute('aria-pressed', String(VIEW === v[0]));
        seg.appendChild(k);
      });
      tr.appendChild(seg);
      tb.appendChild(tr);
      res.appendChild(tb);
      if (active.length) {
        var chips = el('div', 'st-chips');
        chips.setAttribute('role', 'group');
        chips.setAttribute('aria-label', F.active);
        active.forEach(function (a, ai) {
          var chip = el('span', 'st-chip');
          chip.setAttribute('data-chip', a.id);
          chip.appendChild(mix('span', null, [a.rich || a.label]));
          var x = iconKey('', 'close', fill(F.remove, { name: a.label }), 'chip-' + a.id, function (ev) {
            var shadow = rootOf(ev);
            var next = active[ai + 1] || active[ai - 1];
            ctx.set(function (s) {
              a.clear(s.f);
              s.shown = PAGE;
            });
            if (!(next && focusKey(shadow, 'chip-' + next.id))) focusKey(shadow, 'sort');
          });
          chip.appendChild(x);
          chips.appendChild(chip);
        });
        chips.appendChild(
          b('st-clear', F.clear, 'chips-clear', function (ev) {
            var shadow = rootOf(ev);
            ctx.set({ f: freshFilters(), shown: PAGE });
            focusKey(shadow, 'sort');
          })
        );
        res.appendChild(chips);
      }
      if (found.length) {
        var grid = el('div', 'st-grid');
        grid.setAttribute('data-view', VIEW);
        found.slice(0, S.shown).forEach(function (pid) {
          grid.appendChild(card(pid, 'grid'));
        });
        if (S.loading)
          for (var sk = 0; sk < Math.min(PAGE, found.length - S.shown); sk++) {
            var skel = el('div', 'st-skel');
            skel.setAttribute('aria-hidden', 'true');
            for (var sp = 0; sp < 4; sp++) skel.appendChild(el('span'));
            grid.appendChild(skel);
          }
        res.appendChild(grid);
        if (found.length > S.shown) {
          var lm = el('div', 'st-loadmore');
          var shownN = Math.min(S.shown, found.length);
          lm.appendChild(el('span', null, fill(C.shown, { n: ctx.num(shownN), total: ctx.num(found.length) })));
          var lmm = el('span', 'st-meter');
          var lmf = el('span');
          lmf.style.inlineSize = Math.round((shownN / found.length) * 100) + '%';
          lmm.appendChild(lmf);
          lm.appendChild(lmm);
          var moreKey = b('st-alt', null, 'more', function () {
            if (S.loading) return;
            var next = found[S.shown];
            ctx.set({ loading: true });
            ctx.later(still ? 300 : 700, function (s) {
              s.loading = false;
              s.shown += PAGE;
              s.focus = 'grid-' + next + '-name';
            });
          });
          if (S.loading) {
            moreKey.setAttribute('aria-disabled', 'true');
            moreKey.appendChild(el('span', 'st-spinner'));
            moreKey.appendChild(el('span', null, C.loading));
          } else moreKey.appendChild(el('span', null, C.more));
          lm.appendChild(moreKey);
          res.appendChild(lm);
        }
      } else {
        var em = empty('search', C.empty.title, C.empty.text);
        em.appendChild(
          b('st-alt', C.empty.reset, 'empty-reset', function (ev) {
            var shadow = rootOf(ev);
            ctx.set(function (s) {
              s.f = freshFilters();
              s.shown = PAGE;
              if (s.list === 'search') {
                s.list = 'all';
                s.query = '';
              }
            });
            focusKey(shadow, 'page-title');
          })
        );
        res.appendChild(em);
      }
      page.appendChild(res);
      main.appendChild(page);
    }

    // The filters (the side column, or the drawer on a narrow preview): they filter live and count.
    function activeFilters() {
      var f = S.f;
      var F2 = T.cat.filters;
      var list = [];
      if (f.min > 0 || f.max < TOP)
        list.push({
          id: 'price',
          label: fill(F2.range, { min: moneyText(f.min), max: moneyText(f.max) }),
          rich: ctx.rich(F2.range, { min: money(f.min), max: money(f.max) }),
          clear: function (x) {
            x.min = 0;
            x.max = TOP;
          }
        });
      f.colours.forEach(function (c) {
        list.push({
          id: 'c' + c,
          label: T.colours[c],
          clear: function (x) {
            x.colours = x.colours.filter(function (y) {
              return y !== c;
            });
          }
        });
      });
      f.sizes.forEach(function (z) {
        list.push({
          id: 's' + z,
          label: T.sizes[z],
          clear: function (x) {
            x.sizes = x.sizes.filter(function (y) {
              return y !== z;
            });
          }
        });
      });
      if (f.rating)
        list.push({
          id: 'rating',
          label: fill(F2.ratingUp, { n: rnum(f.rating) }),
          clear: function (x) {
            x.rating = 0;
          }
        });
      if (f.stock)
        list.push({
          id: 'stock',
          label: F2.stock,
          clear: function (x) {
            x.stock = false;
          }
        });
      return list;
    }
    function filterControls(px) {
      var F2 = T.cat.filters;
      var f = S.f;
      var base = catData.base;
      var pass = catData.pass;
      var out = [];
      function group(legend, name) {
        var g = el('fieldset', 'st-fgroup');
        g.setAttribute('data-group', name);
        g.appendChild(el('legend', null, legend));
        out.push(g);
        return g;
      }
      function count(skip, test) {
        return base.filter(function (i) {
          return pass(i, skip) && test(ITEMS[i], i);
        }).length;
      }
      function check(g, k, label, n, on, change, dotC) {
        var l = el('label', 'st-check');
        if (!n && !on) l.setAttribute('data-none', 'true');
        var input = el('input');
        input.type = 'checkbox';
        input.checked = on;
        input.id = 'st-' + k;
        key(input, k);
        input.addEventListener('change', function () {
          change(input.checked);
        });
        l.appendChild(input);
        if (dotC != null) {
          var d = el('span', 'st-dot st-tone');
          d.setAttribute('data-c', String(dotC));
          l.appendChild(d);
        }
        l.appendChild(el('span', null, label));
        var c = el('span', 'st-n', ctx.num(n));
        c.setAttribute('data-count', String(n));
        l.appendChild(c);
        g.appendChild(l);
      }
      function update(fn) {
        ctx.set(function (s) {
          fn(s.f);
          s.shown = PAGE;
        });
      }
      // The department.
      var dg = group(F2.category, 'category');
      var deps = el('div', 'st-deps');
      {
        [-1, 0, 1, 2, 3, 4].forEach(function (ci) {
          var label = ci < 0 ? F2.all : T.cats[ci][0];
          var n = ids().filter(function (i) {
            var it = ITEMS[i];
            if (ci >= 0 && it.cat !== ci) return false;
            if (S.list === 'sale' && !it.was) return false;
            if (S.list === 'new' && !it.isNew) return false;
            if (S.list === 'search' && !matches(i, S.query)) return false;
            return true;
          }).length;
          var k = b(null, null, px + '-dep-' + (ci < 0 ? 'all' : ci), function () {
            ctx.set({ cat: ci, shown: PAGE });
          });
          k.appendChild(el('span', null, label));
          k.appendChild(el('span', 'st-n', ctx.num(n)));
          if (S.cat === ci) k.setAttribute('aria-current', 'true');
          deps.appendChild(k);
        });
        dg.appendChild(deps);
      }
      // The price, with two handles: they move in place, and the list follows when a handle is let go.
      var pg = group(F2.price, 'price');
      var outs = el('div', 'st-range-out');
      var outMin = el('span');
      var outMax = el('span');
      outs.appendChild(outMin);
      outs.appendChild(outMax);
      pg.appendChild(outs);
      var rg = el('div', 'st-range');
      var trk = el('span', 'st-range-track');
      var fl = el('span', 'st-range-fill');
      trk.appendChild(fl);
      rg.appendChild(trk);
      function handle(name, value, label) {
        var r = el('input');
        r.type = 'range';
        r.min = '0';
        r.max = String(TOP);
        r.step = String(STEP);
        r.value = String(value);
        r.id = 'st-' + px + '-' + name;
        r.setAttribute('aria-label', label);
        key(r, px + '-' + name);
        rg.appendChild(r);
        return r;
      }
      var lo = handle('min', f.min, F2.min);
      var hiR = handle('max', f.max, F2.max);
      function paintRange(a, z) {
        fl.style.insetInlineStart = (a / TOP) * 100 + '%';
        fl.style.inlineSize = ((z - a) / TOP) * 100 + '%';
        outMin.textContent = '';
        outMin.appendChild(money(a));
        outMax.textContent = '';
        outMax.appendChild(money(z));
        lo.setAttribute('aria-valuetext', moneyText(a));
        hiR.setAttribute('aria-valuetext', moneyText(z));
        lo.setAttribute('data-top', String(a > TOP - 3 * STEP));
      }
      paintRange(f.min, f.max);
      lo.addEventListener('input', function () {
        var a = Number(lo.value);
        var z = Number(hiR.value);
        if (a > z - STEP) {
          a = z - STEP;
          lo.value = String(a);
        }
        paintRange(a, z);
      });
      hiR.addEventListener('input', function () {
        var a = Number(lo.value);
        var z = Number(hiR.value);
        if (z < a + STEP) {
          z = a + STEP;
          hiR.value = String(z);
        }
        paintRange(a, z);
      });
      function commit() {
        var a = Number(lo.value);
        var z = Number(hiR.value);
        update(function (x) {
          x.min = Math.max(0, Math.min(a, z - STEP));
          x.max = Math.min(TOP, Math.max(z, a + STEP));
        });
      }
      lo.addEventListener('change', commit);
      hiR.addEventListener('change', commit);
      pg.appendChild(rg);
      // Colours.
      var cg = group(F2.colours, 'colours');
      T.colours.forEach(function (name, c) {
        var n = count('colours', function (it) {
          return it.colours.indexOf(c) !== -1;
        });
        check(
          cg,
          px + '-c-' + c,
          name,
          n,
          f.colours.indexOf(c) !== -1,
          function (on) {
            update(function (x) {
              x.colours = on
                ? x.colours.concat([c])
                : x.colours.filter(function (y) {
                    return y !== c;
                  });
            });
          },
          c
        );
      });
      // Sizes.
      var zg = group(F2.sizes, 'sizes');
      var zc = el('div', 'st-sizechips');
      T.sizes.forEach(function (name, z) {
        var n = count('sizes', function (it) {
          return !!(it.sizes && it.sizes[z]);
        });
        var on = f.sizes.indexOf(z) !== -1;
        var k = b(null, null, px + '-s-' + z, function () {
          update(function (x) {
            x.sizes = on
              ? x.sizes.filter(function (y) {
                  return y !== z;
                })
              : x.sizes.concat([z]);
          });
        });
        k.setAttribute('aria-pressed', String(on));
        k.appendChild(el('span', null, name));
        var cn = el('span', 'st-n', ctx.num(n));
        cn.setAttribute('data-count', String(n));
        k.appendChild(cn);
        zc.appendChild(k);
      });
      zg.appendChild(zc);
      // Rating.
      var rgp = group(F2.rating, 'rating');
      [4.5, 4].forEach(function (r) {
        var n = count('rating', function (it, i) {
          return ratingOf(i).avg >= r;
        });
        check(
          rgp,
          px + '-r-' + String(r).replace('.', ''),
          fill(F2.ratingUp, { n: rnum(r) }),
          n,
          f.rating === r,
          function (on) {
            update(function (x) {
              x.rating = on ? r : 0;
            });
          }
        );
      });
      // In stock.
      var sg = group(F2.stock, 'stock');
      check(
        sg,
        px + '-stock',
        F2.stock,
        count('stock', function (it) {
          return it.stock > 0;
        }),
        f.stock,
        function (on) {
          update(function (x) {
            x.stock = on;
          });
        }
      );
      if (activeFilters().length)
        out.push(
          b('st-clear', F2.clear, px + '-clear', function (ev) {
            var shadow = rootOf(ev);
            ctx.set({ f: freshFilters(), shown: PAGE });
            focusKey(shadow, px + '-dep-all');
          })
        );
      return out;
    }

    // ---------- A product ----------
    if (S.page === 'product') {
      var pid = S.pid;
      var it = ITEMS[pid];
      var P = T.product;
      var nm = T.items[pid];
      var rt = ratingOf(pid);
      main.appendChild(
        crumbs([
          [
            T.cat.home,
            function (ev) {
              crumbTo('home', null, ev);
            },
            'crumb-home'
          ],
          [
            T.cats[it.cat][0],
            function (ev) {
              crumbTo('category', it.cat, ev);
            },
            'crumb-cat'
          ],
          [nm[0]]
        ])
      );
      var pdp = el('div', 'st-pdp');
      // The gallery: thumbnails and a zoom under the pointer; a pager that swipes on a narrow preview.
      var gal = el('section', 'st-gal');
      gal.setAttribute('aria-label', P.gallery);
      var gtrack = el('div', 'st-gal-track');
      key(gtrack, 'gallery');
      var gdots = [];
      P.views.forEach(function (v, i) {
        var sl = el('div', 'st-gal-slide');
        sl.setAttribute('data-on', String(S.pick.v === i));
        if (S.pick.v === i) sl.setAttribute('data-opened', 'item-' + pid);
        sl.setAttribute('data-i', String(i));
        sl.setAttribute('role', 'img');
        sl.setAttribute('aria-label', fill(P.viewOf, { n: ctx.num(i + 1), total: ctx.num(P.views.length), name: v }));
        var a = art(pid, S.pick.c, { view: i });
        sl.appendChild(a);
        if (i === 0) sl.appendChild(badges(pid));
        sl.addEventListener('pointerenter', function (e) {
          if (
            e.pointerType === 'mouse' &&
            sl.getAttribute('data-on') === 'true' &&
            getComputedStyle(gtrack).overflowX === 'visible'
          )
            sl.setAttribute('data-zoom', 'true');
        });
        sl.addEventListener('pointermove', function (e) {
          if (sl.getAttribute('data-zoom') !== 'true') return;
          var r = sl.getBoundingClientRect();
          a.style.transformOrigin =
            Math.round(((e.clientX - r.left) / r.width) * 100) +
            '% ' +
            Math.round(((e.clientY - r.top) / r.height) * 100) +
            '%';
        });
        sl.addEventListener('pointerleave', function () {
          sl.removeAttribute('data-zoom');
        });
        gtrack.appendChild(sl);
      });
      gal.appendChild(gtrack);
      var thumbs = el('div', 'st-thumbs');
      P.views.forEach(function (v, i) {
        var t = b(null, null, 'thumb-' + i, function () {
          ctx.set(function (s) {
            s.pick.v = i;
          });
        });
        t.setAttribute('aria-label', fill(P.viewOf, { n: ctx.num(i + 1), total: ctx.num(P.views.length), name: v }));
        t.setAttribute('aria-pressed', String(S.pick.v === i));
        t.appendChild(art(pid, S.pick.c, { view: i }));
        thumbs.appendChild(t);
      });
      gal.appendChild(thumbs);
      var gd = el('div', 'st-gal-dots st-dots');
      P.views.forEach(function (v, i) {
        var d = b(null, null, 'gdot-' + i, function () {
          gtrack.scrollTo({ left: (rtl ? -1 : 1) * i * gtrack.clientWidth, behavior: still ? 'auto' : 'smooth' });
        });
        d.setAttribute('aria-label', fill(P.viewOf, { n: ctx.num(i + 1), total: ctx.num(P.views.length), name: v }));
        if (S.pick.v === i) d.setAttribute('aria-current', 'true');
        gd.appendChild(d);
        gdots.push(d);
      });
      gal.appendChild(gd);
      gtrack.addEventListener(
        'scroll',
        function () {
          if (getComputedStyle(gtrack).overflowX === 'visible' || !gtrack.clientWidth) return;
          var i = Math.max(
            0,
            Math.min(P.views.length - 1, Math.round(Math.abs(gtrack.scrollLeft) / gtrack.clientWidth))
          );
          if (i === S.pick.v) return;
          S.pick.v = i;
          gdots.forEach(function (d, j) {
            if (j === i) d.setAttribute('aria-current', 'true');
            else d.removeAttribute('aria-current');
          });
        },
        { passive: true }
      );
      after.push(function () {
        if (getComputedStyle(gtrack).overflowX !== 'visible' && S.pick.v)
          gtrack.scrollLeft = (rtl ? -1 : 1) * S.pick.v * gtrack.clientWidth;
      });
      gal.appendChild(el('p', 'st-gal-hint', P.zoom));
      pdp.appendChild(gal);

      var info = el('div', 'st-info');
      info.appendChild(el('span', 'st-kicker', T.cats[it.cat][0]));
      var ph1 = el('h1', null, nm[0]);
      ph1.tabIndex = -1;
      key(ph1, 'page-title');
      info.appendChild(ph1);
      var rl2 = b('st-rate-link', null, 'rate-link', function (ev) {
        var shadow = rootOf(ev);
        ctx.set({ tab: 2 });
        ctx.reveal('[data-anchor="tabs"]');
        focusKey(shadow, 'tab-2');
      });
      rl2.appendChild(ctx.rating(rt.avg, rt.n));
      info.appendChild(rl2);
      var bp = el('div', 'st-bigprice');
      var prow = priceTag(pid);
      if (it.was) {
        var sv = el('span', 'st-badge', fill(P.save, { n: ctx.num(offOf(it)) }));
        sv.setAttribute('data-tone', 'sale');
        prow.appendChild(sv);
      }
      bp.appendChild(prow);
      bp.appendChild(el('small', null, P.vat));
      // The pay-later line the identity chooses (tabby, tamara or both, by name), in riyals.
      var later = S.cur ? null : ctx.installments(it.price);
      if (later) bp.appendChild(later);
      info.appendChild(bp);
      info.appendChild(el('p', null, nm[1]));
      // Colour and size (sold-out sizes cannot be chosen).
      var cbox = el('div', 'st-choose');
      var clab = el('span');
      clab.id = 'st-colour-label';
      clab.appendChild(document.createTextNode(P.colour + ': '));
      clab.appendChild(el('span', null, T.colours[S.pick.c]));
      cbox.appendChild(clab);
      var sws = el('div', 'st-swatches');
      sws.setAttribute('role', 'group');
      sws.setAttribute('aria-labelledby', 'st-colour-label');
      it.colours.forEach(function (c) {
        var sw = b('st-sw', null, 'colour-' + c, function () {
          ctx.set(function (s) {
            s.pick.c = c;
          });
        });
        sw.setAttribute('aria-pressed', String(S.pick.c === c));
        sw.setAttribute('aria-label', T.colours[c]);
        var dot = el('span', 'st-tone');
        dot.setAttribute('data-c', String(c));
        sw.appendChild(dot);
        sws.appendChild(sw);
      });
      cbox.appendChild(sws);
      info.appendChild(cbox);
      if (it.sizes) {
        var zbox = el('div', 'st-choose');
        var zlab = el('span');
        zlab.id = 'st-size-label';
        zlab.appendChild(document.createTextNode(P.size + (S.pick.s >= 0 ? ': ' : '')));
        if (S.pick.s >= 0) zlab.appendChild(el('span', null, T.sizes[S.pick.s]));
        zbox.appendChild(zlab);
        var zs = el('div', 'st-sizes');
        zs.setAttribute('role', 'group');
        zs.setAttribute('aria-labelledby', 'st-size-label');
        if (S.pick.err) {
          zs.setAttribute('data-err', 'true');
          zs.setAttribute('aria-describedby', 'st-size-err');
        }
        T.sizes.forEach(function (name, z) {
          var ok = !!it.sizes[z];
          var sk = b(null, name, 'size-' + z, function () {
            ctx.set(function (s) {
              s.pick.s = z;
              s.pick.err = false;
            });
          });
          sk.disabled = !ok;
          if (!ok) sk.setAttribute('aria-label', fill(P.sizeOut, { name: name }));
          sk.setAttribute('aria-pressed', String(S.pick.s === z));
          zs.appendChild(sk);
        });
        zbox.appendChild(zs);
        if (S.pick.err) zbox.appendChild(msg(P.sizeErr, 'danger', 'st-size-err'));
        info.appendChild(zbox);
      }
      var level = !it.stock ? 2 : it.stock < 10 ? 1 : 0;
      var stockLine = el('span', 'st-stockline', P.stock[level]);
      stockLine.setAttribute('data-level', String(level));
      info.appendChild(stockLine);
      var buy = el('div', 'st-buy');
      if (it.stock)
        buy.appendChild(
          stepper(
            S.pick.q,
            [P.less, P.more],
            ['qty-less', 'qty-more'],
            function () {
              ctx.set(function (s) {
                s.pick.q = Math.max(1, s.pick.q - 1);
              });
            },
            function () {
              ctx.set(function (s) {
                s.pick.q = Math.min(10, s.pick.q + 1);
              });
            }
          )
        );
      var addKey = recipe(it.stock ? P.add : P.soldOut, 'add', function (ev) {
        var shadow = rootOf(ev);
        if (!it.stock) return;
        if (it.sizes && S.pick.s < 0) {
          ctx.set(function (s) {
            s.pick.err = true;
          });
          focusKey(shadow, 'size-' + firstSize(it));
          return;
        }
        var shown = shadow.querySelector('.st-gal-slide[data-i="' + S.pick.v + '"]');
        var r = shown ? shown.getBoundingClientRect() : null;
        var win = shadow.host && shadow.host.closest ? shadow.host.closest('.stage-window') : null;
        var wr = win ? win.getBoundingClientRect() : null;
        var from =
          r && wr && r.bottom > wr.top + 40 && r.top < wr.bottom - 40 ? r : ev.currentTarget.getBoundingClientRect();
        var c = S.pick.c;
        toast(P.added, 'cart', function (s) {
          addItem(s, s.pid, s.pick.c, s.pick.s, s.pick.q);
          s.pick.err = false;
        });
        fly(shadow, from, pid, c);
      });
      if (!it.stock) addKey.disabled = true;
      buy.appendChild(addKey);
      buy.appendChild(heartKey(pid, 'pdp-wish', 'st-wishkey'));
      info.appendChild(buy);
      // The delivery estimate by city.
      var dv = el('div', 'st-deliver');
      var drow = el('div', 'st-deliver-row');
      drow.appendChild(glyph('truck'));
      var dl = el('label', null, P.delivery);
      dl.setAttribute('for', 'st-city');
      drow.appendChild(dl);
      var city = el('select', 'st-select');
      city.id = 'st-city';
      key(city, 'city');
      T.cities.forEach(function (c, i) {
        var o = el('option', null, c);
        o.value = String(i);
        if (i === S.city) o.selected = true;
        city.appendChild(o);
      });
      city.addEventListener('change', function () {
        ctx.set({ city: Number(city.value) });
      });
      drow.appendChild(city);
      dv.appendChild(drow);
      var days = CITY_DAYS[S.city];
      var est = el(
        'strong',
        null,
        fill(P.deliveryText, { from: dateText(workDays(days[0])), to: dateText(workDays(days[1])) })
      );
      est.setAttribute('data-k', 'estimate');
      est.setAttribute('aria-live', 'polite');
      dv.appendChild(est);
      var prow2 = el('div', 'st-deliver-row');
      prow2.appendChild(glyph('pin'));
      prow2.appendChild(el('span', null, P.pickup));
      dv.appendChild(prow2);
      var prow3 = el('div', 'st-deliver-row');
      prow3.appendChild(glyph('returns'));
      prow3.appendChild(el('span', null, fill(P.perks[1], { n: ctx.num(RETURNS) })));
      dv.appendChild(prow3);
      info.appendChild(dv);
      pdp.appendChild(info);
      main.appendChild(pdp);

      // The tabs: description, specs, reviews (with a form).
      var tabs = el('section', 'st-block');
      tabs.setAttribute('data-anchor', 'tabs');
      var tl2 = el('div', 'st-tabs');
      tl2.setAttribute('role', 'tablist');
      tl2.setAttribute('aria-label', nm[0]);
      P.tabs.forEach(function (label, i) {
        var t = b(null, i === 2 ? label + ' (' + ctx.num(rt.n) + ')' : label, 'tab-' + i, function () {
          ctx.set({ tab: i });
        });
        t.setAttribute('role', 'tab');
        t.id = 'st-tab-' + i;
        t.setAttribute('aria-selected', String(S.tab === i));
        t.setAttribute('aria-controls', 'st-tabpanel');
        if (S.tab === i) {
          var mark = el('i', 'st-tabmark');
          mark.setAttribute('data-move', 'tab-mark');
          t.appendChild(mark);
        }
        t.tabIndex = S.tab === i ? 0 : -1;
        t.addEventListener('keydown', function (e) {
          var nextK = rtl ? 'ArrowLeft' : 'ArrowRight';
          var prevK = rtl ? 'ArrowRight' : 'ArrowLeft';
          var to =
            e.key === nextK ? i + 1 : e.key === prevK ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null;
          if (to === null) return;
          e.preventDefault();
          to = (to + 3) % 3;
          var shadow = rootOf(e);
          ctx.set({ tab: to });
          focusKey(shadow, 'tab-' + to);
        });
        tl2.appendChild(t);
      });
      tabs.appendChild(tl2);
      var tp = el('div', 'st-tabpanel');
      tp.id = 'st-tabpanel';
      tp.setAttribute('role', 'tabpanel');
      tp.setAttribute('aria-labelledby', 'st-tab-' + S.tab);
      if (S.tab === 0) {
        tp.appendChild(el('p', null, nm[1] + ' ' + P.about[it.cat]));
        var ticks = el('ul', 'st-ticks');
        P.points[it.cat].forEach(function (x) {
          var li = el('li');
          li.appendChild(ctx.icon('check'));
          li.appendChild(el('span', null, x));
          ticks.appendChild(li);
        });
        tp.appendChild(ticks);
      } else if (S.tab === 1) {
        var Sp = P.specs;
        var table = el('table', 'st-specs');
        var tbody = el('tbody');
        var rows = [[Sp.material, nm[2]]];
        if (it.pieces) rows.push([Sp.pieces, ctx.num(it.pieces)]);
        rows.push([Sp.dims, fill(Sp.dimsValue, { w: ctx.num(it.dims[0]), h: ctx.num(it.dims[1]) })]);
        rows.push([
          P.colour,
          listOf(
            it.colours.map(function (c) {
              return T.colours[c];
            })
          )
        ]);
        if (it.sizes)
          rows.push([
            P.size,
            listOf(
              T.sizes.filter(function (z, i) {
                return it.sizes[i];
              })
            )
          ]);
        rows.push([Sp.care, P.care[it.cat]]);
        rows.push([Sp.origin, Sp.originValue[it.local ? 0 : 1]]);
        rows.push([Sp.warranty, Sp.warrantyValue]);
        rows.forEach(function (r) {
          var tr2 = el('tr');
          var th = el('th', null, r[0]);
          th.setAttribute('scope', 'row');
          tr2.appendChild(th);
          tr2.appendChild(el('td', null, r[1]));
          tbody.appendChild(tr2);
        });
        table.appendChild(tbody);
        tp.appendChild(table);
      } else {
        var R = P.reviews;
        var sum = el('div', 'st-revsum');
        var avg = el('div', 'st-avg');
        avg.appendChild(el('strong', null, num1(rt.avg)));
        avg.appendChild(stars(rt.avg));
        avg.appendChild(el('small', null, fill(R.of, { max: ctx.num(5) }) + ' · ' + plural(T.plural.reviews, rt.n)));
        sum.appendChild(avg);
        var w = it.rating >= 4.8 ? [82, 12, 4, 1, 1] : it.rating >= 4.6 ? [72, 18, 6, 2, 2] : [60, 24, 10, 3, 3];
        var counts = w.map(function (p) {
          return Math.round((it.reviews * p) / 100);
        });
        rt.added.forEach(function (r) {
          counts[5 - r.stars] += 1;
        });
        var totalN = counts.reduce(function (t, x) {
          return t + x;
        }, 0);
        var bars = el('ul', 'st-bars');
        counts.forEach(function (n, i) {
          var p = totalN ? Math.round((n / totalN) * 100) : 0;
          var li = el('li');
          li.setAttribute('aria-label', fill(R.bar, { n: ctx.num(5 - i), p: ctx.num(p) }));
          var lbl = el('span', null, ctx.num(5 - i));
          lbl.appendChild(glyph('star'));
          li.appendChild(lbl);
          var m = el('span', 'st-meter');
          var f = el('span');
          f.style.inlineSize = p + '%';
          m.appendChild(f);
          li.appendChild(m);
          li.appendChild(el('span', null, ctx.num(p) + (rtl ? '٪' : '%')));
          bars.appendChild(li);
        });
        sum.appendChild(bars);
        tp.appendChild(sum);
        var list = el('ul', 'st-revlist');
        rt.added
          .slice()
          .reverse()
          .map(function (r) {
            return [r.name, r.stars, R.now, r.text, true];
          })
          .concat(
            R.sample.map(function (r) {
              return [r[0], r[1], r[2], r[3], false];
            })
          )
          .forEach(function (r) {
            var li = el('li');
            if (r[4]) li.setAttribute('data-new', 'true');
            var top2 = el('div');
            top2.appendChild(el('strong', null, r[0]));
            top2.appendChild(stars(r[1], fill(T.card.rating, { r: ctx.num(r[1]), max: ctx.num(5) })));
            top2.appendChild(el('small', null, r[2]));
            if (!r[4]) {
              var vf = el('span', 'st-verified');
              vf.appendChild(ctx.icon('check'));
              vf.appendChild(el('span', null, R.verified));
              top2.appendChild(vf);
            }
            li.appendChild(top2);
            li.appendChild(el('p', null, r[3]));
            list.appendChild(li);
          });
        tp.appendChild(list);
        // The form: a name, stars and a few words.
        var rf = S.rf;
        var form = el('section', 'st-revform');
        form.setAttribute('aria-labelledby', 'st-rf-title');
        var fh3 = el('h2', null, R.form);
        fh3.id = 'st-rf-title';
        form.appendChild(fh3);
        form.appendChild(
          field({
            id: 'st-rv-name',
            k: 'rv-name',
            label: R.name,
            value: rf.name,
            autocomplete: 'name',
            err: rf.err === 'name' ? R.errName : null,
            input: function (v) {
              S.rf.name = v;
            }
          })
        );
        var sbox2 = el('div', 'st-field');
        var slab2 = el('span', 'st-label', R.stars);
        slab2.id = 'st-rv-stars';
        sbox2.appendChild(slab2);
        var pick = el('div', 'st-starpick');
        pick.setAttribute('role', 'group');
        pick.setAttribute('aria-labelledby', 'st-rv-stars');
        for (var sn = 1; sn <= 5; sn++)
          (function (n) {
            var k = b('st-reset', null, 'rv-star-' + n, function () {
              ctx.set(function (s) {
                s.rf.stars = n;
                if (s.rf.err === 'stars') s.rf.err = null;
              });
            });
            k.setAttribute('aria-label', fill(R.starN, { n: ctx.num(n), max: ctx.num(5) }));
            k.setAttribute('aria-pressed', String(rf.stars === n));
            k.setAttribute('data-on', String(n <= rf.stars));
            k.appendChild(glyph('star'));
            pick.appendChild(k);
          })(sn);
        sbox2.appendChild(pick);
        if (rf.err === 'stars') sbox2.appendChild(msg(R.errStars, 'danger', 'st-rv-stars-err'));
        form.appendChild(sbox2);
        form.appendChild(
          field({
            id: 'st-rv-text',
            k: 'rv-text',
            area: true,
            label: R.text,
            value: rf.text,
            err: rf.err === 'text' ? R.errText : null,
            input: function (v) {
              S.rf.text = v;
            }
          })
        );
        form.appendChild(
          recipe(R.send, 'rv-send', function (ev) {
            var shadow = rootOf(ev);
            var err = !S.rf.name.trim() ? 'name' : !S.rf.stars ? 'stars' : S.rf.text.trim().length < 10 ? 'text' : null;
            if (err) {
              ctx.set(function (s) {
                s.rf.err = err;
              });
              focusKey(shadow, err === 'stars' ? 'rv-star-1' : 'rv-' + err);
              return;
            }
            toast(R.thanks, null, function (s) {
              s.reviews = s.reviews.concat([
                { pid: s.pid, name: s.rf.name.trim(), stars: s.rf.stars, text: s.rf.text.trim() }
              ]);
              s.rf = { name: '', stars: 0, text: '', err: null };
            });
          })
        );
        tp.appendChild(form);
      }
      tabs.appendChild(tp);
      main.appendChild(tabs);

      // Frequently bought together, with the total of what is chosen.
      if (it.stock) {
        var mates = ids()
          .filter(function (i) {
            return i !== pid && ITEMS[i].stock;
          })
          .sort(function (x, y) {
            return (ITEMS[y].cat === it.cat) - (ITEMS[x].cat === it.cat) || ITEMS[y].reviews - ITEMS[x].reviews;
          })
          .slice(0, 2);
        var Fb = P.fbt;
        var fbt = el('section', 'st-fbt');
        fbt.setAttribute('aria-labelledby', 'st-fbt-title');
        var fbh = el('div', 'st-title');
        var fbh2 = el('h2', null, Fb.title);
        fbh2.id = 'st-fbt-title';
        fbh2.style.margin = '0';
        fbh.appendChild(fbh2);
        fbh.appendChild(el('p', null, Fb.lead));
        fbt.appendChild(fbh);
        var row = el('div', 'st-fbt-items');
        var chosen = [pid];
        [pid].concat(mates).forEach(function (m, i) {
          if (i) row.appendChild(el('span', 'st-fbt-plus', '+'));
          var on = i === 0 || S.fbt[i - 1];
          if (i && on) chosen.push(m);
          var item = el('div', 'st-fbt-item');
          item.setAttribute('data-on', String(on));
          var pic = art(m, i === 0 ? S.pick.c : null);
          if (i)
            pic.addEventListener('click', function (ev) {
              openProduct(m, ev, true);
            });
          item.appendChild(pic);
          var lab = el('label');
          var cb = el('input');
          cb.type = 'checkbox';
          cb.checked = on;
          cb.disabled = i === 0;
          key(cb, 'fbt-' + i);
          cb.setAttribute('aria-label', fill(Fb.pick, { name: T.items[m][0] }));
          cb.addEventListener('change', function () {
            ctx.set(function (s) {
              s.fbt = s.fbt.slice();
              s.fbt[i - 1] = cb.checked;
            });
          });
          lab.appendChild(cb);
          lab.appendChild(el('span', null, (i === 0 ? Fb.self + ': ' : '') + T.items[m][0]));
          item.appendChild(lab);
          item.appendChild(priceTag(m));
          row.appendChild(item);
        });
        fbt.appendChild(row);
        var ftot = el('div', 'st-fbt-total');
        var sumP = chosen.reduce(function (t, m) {
          return t + ITEMS[m].price;
        }, 0);
        var tp2 = el('span', 'st-price');
        tp2.appendChild(el('span', null, Fb.total + ': '));
        var tb2 = mix('b', null, [money(sumP)]);
        tb2.setAttribute('data-price', String(sumP));
        tp2.appendChild(tb2);
        ftot.appendChild(tp2);
        ftot.appendChild(
          recipe(Fb.add + ' (' + ctx.num(chosen.length) + ')', 'fbt-add', function (ev) {
            var shadow = rootOf(ev);
            var from = ev.currentTarget.getBoundingClientRect();
            toast(P.added, 'cart', function (s) {
              chosen.forEach(function (m, i) {
                var size = i === 0 && s.pick.s >= 0 ? s.pick.s : firstSize(ITEMS[m]);
                addItem(s, m, i === 0 ? s.pick.c : ITEMS[m].colours[0], size, 1);
              });
            });
            fly(shadow, from, pid, S.pick.c);
          })
        );
        fbt.appendChild(ftot);
        main.appendChild(rv(fbt, 'fbt-' + pid));
      }

      // Viewed lately.
      var recent = S.viewed
        .filter(function (x) {
          return x !== pid;
        })
        .slice(0, 8);
      if (recent.length) {
        var rbk = el('section', 'st-block');
        var rr = rail('recent', el('div', 'st-rail'));
        rbk.appendChild(head(P.recent, railKeys(rr, 'recent')));
        recent.forEach(function (x) {
          rr.appendChild(card(x, 'rv'));
        });
        rbk.appendChild(rr);
        main.appendChild(rbk);
      }
    }

    // ---------- The cart page ----------
    function lineNode(item, prefix) {
      var P2 = ITEMS[item.pid];
      var name = T.items[item.pid][0];
      var line = el('div', 'st-line');
      line.setAttribute('data-line', String(item.id));
      var a = art(item.pid, item.c);
      a.addEventListener('click', function (ev) {
        openProduct(item.pid, ev, true);
      });
      line.appendChild(a);
      var m = el('div', 'st-line-main');
      m.appendChild(
        b(null, name, prefix + '-name-' + item.id, function (ev) {
          openProduct(item.pid, ev, true);
        })
      );
      m.appendChild(el('span', null, T.colours[item.c] + (item.s >= 0 ? ' · ' + T.sizes[item.s] : '')));
      if (prefix === 'cp') m.appendChild(mix('span', null, [T.cart.unit + ': ', money(P2.price)]));
      var row = el('div', 'st-line-row');
      row.appendChild(
        stepper(
          item.q,
          [T.product.less + ': ' + name, T.product.more + ': ' + name],
          [prefix + '-less-' + item.id, prefix + '-more-' + item.id],
          function () {
            lineQty(item.id, -1);
          },
          function () {
            lineQty(item.id, 1);
          },
          true
        )
      );
      var rm = b('st-remove st-reset', null, prefix + '-remove-' + item.id, function (ev) {
        removeLine(item.id, ev, prefix);
      });
      rm.setAttribute('aria-label', fill(T.cart.removeLabel, { name: name }));
      rm.appendChild(glyph('trash'));
      rm.appendChild(el('span', null, T.cart.remove));
      row.appendChild(rm);
      var lp = mix('b', null, [money(P2.price * item.q)]);
      lp.setAttribute('data-price', String(P2.price * item.q));
      row.appendChild(lp);
      m.appendChild(row);
      line.appendChild(m);
      return line;
    }
    function undoStrip(prefix) {
      if (!S.removed) return null;
      var gone = el('div', 'st-undo');
      gone.setAttribute('role', 'status');
      gone.appendChild(el('span', null, fill(T.cart.removed, { name: T.items[S.removed.item.pid][0] })));
      var back = b('st-reset', null, prefix + '-undo', function (ev) {
        undo(ev, prefix);
      });
      back.appendChild(ctx.icon('undo'));
      back.appendChild(el('span', null, T.cart.undo));
      gone.appendChild(back);
      return gone;
    }
    function applyPromo(ev) {
      var shadow = rootOf(ev);
      var v = digits(S.promo.text).trim().toUpperCase();
      if (v === CODE) {
        toast(fill(T.cart.promoOk, { n: ctx.num(OFF) }), null, function (s) {
          s.promo = { text: '', on: true, err: null };
        });
        focusKey(shadow, 'promo-remove');
        return;
      }
      ctx.set(function (s) {
        s.promo = { text: s.promo.text, on: false, err: v ? 'bad' : 'empty' };
      });
      focusKey(shadow, 'promo-in');
    }
    if (S.page === 'cart') {
      var K2 = T.cart;
      var sm = sums(0, 0);
      main.appendChild(title(K2.page, null, S.items.length ? plural(T.plural.products, S.items.length) : null));
      if (!S.items.length && !S.removed)
        main.appendChild(
          empty('bag', K2.empty, K2.emptyText, K2.start, 'cart-start', function (ev) {
            openList({}, ev);
          })
        );
      else {
        var cp = el('div', 'st-cartpage');
        var lines = el('section', 'st-cartlines');
        lines.setAttribute('aria-label', K2.page);
        lines.appendChild(shipBar(sm.net));
        var us = undoStrip('cp');
        if (us) lines.appendChild(us);
        S.items.forEach(function (item) {
          lines.appendChild(lineNode(item, 'cp'));
        });
        lines.appendChild(
          more(K2.keep, 'cart-keep', function (ev) {
            openList({}, ev);
          })
        );
        cp.appendChild(lines);
        var box = el('aside', 'st-box');
        box.setAttribute('aria-labelledby', 'st-summary');
        var bh = el('h2', null, K2.summary);
        bh.id = 'st-summary';
        box.appendChild(bh);
        if (S.promo.on) {
          var on = el('div', 'st-promo-on');
          on.setAttribute('role', 'status');
          var ot = el('span');
          ot.appendChild(ctx.icon('check'));
          ot.appendChild(el('bdi', null, CODE));
          ot.appendChild(el('span', null, fill(K2.promoOk, { n: ctx.num(OFF) })));
          on.appendChild(ot);
          on.appendChild(
            b(null, K2.promoRemove, 'promo-remove', function (ev) {
              var shadow = rootOf(ev);
              ctx.set({ promo: { text: '', on: false, err: null } });
              focusKey(shadow, 'promo-in');
            })
          );
          box.appendChild(on);
        } else {
          var pf = el('div', 'st-field');
          var pl = el('label', null, K2.promo);
          pl.setAttribute('for', 'st-promo');
          pf.appendChild(pl);
          var prow4 = el('div', 'st-promo');
          var pin = el('input', 'st-input');
          pin.id = 'st-promo';
          pin.dir = 'ltr';
          pin.value = S.promo.text;
          pin.placeholder = K2.promoPh;
          pin.setAttribute('autocomplete', 'off');
          key(pin, 'promo-in');
          pin.addEventListener('input', function () {
            S.promo.text = pin.value;
          });
          pin.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              applyPromo(e);
            }
          });
          if (S.promo.err) {
            pin.setAttribute('aria-invalid', 'true');
            pin.setAttribute('aria-describedby', 'st-promo-err');
          }
          prow4.appendChild(pin);
          prow4.appendChild(b('st-alt', K2.apply, 'promo-apply', applyPromo));
          pf.appendChild(prow4);
          if (S.promo.err)
            pf.appendChild(msg(S.promo.err === 'bad' ? K2.promoErr : K2.promoEmpty, 'danger', 'st-promo-err'));
          box.appendChild(pf);
        }
        box.appendChild(sumRows(sm));
        box.appendChild(vatLine(sm));
        var goCo = recipe(K2.checkout, 'cart-checkout', function (ev) {
          go('checkout', startCheckout, ev, true);
        });
        if (!S.items.length) goCo.disabled = true;
        box.appendChild(goCo);
        var sec = el('span', 'st-secure');
        sec.appendChild(glyph('lock'));
        sec.appendChild(el('span', null, K2.secure));
        box.appendChild(sec);
        box.appendChild(payBadges());
        cp.appendChild(box);
        main.appendChild(cp);
      }
    }
    function startCheckout(s) {
      if (s.co.phase !== 'form' || s.co.step > 3) s.co = freshCheckout();
      if (s.user && !s.co.f.phone) s.co.f.phone = s.user.phone;
      s.co.err = {};
      s.co.cerr = {};
    }
    // The identity's ways to pay as badges (Visa and Mastercard with their pack glyphs, the others by name).
    function payBadges() {
      return ctx.payBadges({ label: T.footer.pay }) || el('span');
    }
    // The wallets the identity lists, by name (Apple Pay, STC Pay: no drawn logo).
    function walletNames() {
      return WALLETS.map(function (w) {
        return W_NAMES[w];
      }).join(T.checkout.pay.or);
    }
    // A way to pay at the checkout, named with the providers the identity lists.
    function payName(i) {
      var P2 = T.checkout.pay;
      var who = i === 3 ? walletNames() : CM.installments === 'both' ? 'tabby' + P2.or + 'tamara' : CM.installments;
      return fill(P2.methods[i][0], { who: who });
    }

    // ---------- The checkout, in steps ----------
    if (S.page === 'checkout') {
      var K = T.checkout;
      var co = S.co;
      // The identity's checkout: in steps (address → shipping → payment → review), or on one page.
      var onePage = CM.checkout === 'one-page';
      main.appendChild(title(K.title));
      if (!S.items.length)
        main.appendChild(
          empty('bag', K.empty, null, T.cart.start, 'co-start', function (ev) {
            openList({}, ev);
          })
        );
      else {
        var steps = el('ol', 'st-steps');
        steps.setAttribute('data-anchor', 'co');
        if (onePage) steps.hidden = true;
        K.steps.forEach(function (s, i) {
          var li = el('li');
          var n = el('span');
          if (i < co.step) {
            li.setAttribute('data-state', 'done');
            n.appendChild(ctx.icon('check'));
          } else n.textContent = ctx.num(i + 1);
          if (i === co.step) li.setAttribute('aria-current', 'step');
          li.appendChild(n);
          li.appendChild(el('span', null, s));
          steps.appendChild(li);
        });
        main.appendChild(steps);
        var cw = el('div', 'st-co');
        cw.setAttribute('data-checkout', onePage ? 'one-page' : 'steps');
        var box2 = el('section', 'st-co-main');
        box2.setAttribute('aria-labelledby', 'st-co-h');
        box2.setAttribute('data-step', String(co.step));
        var heads = [K.address.title, K.ship.title, K.pay.title, K.review.title];
        var h2 = el('h2', null, onePage ? K.onePage : heads[co.step]);
        h2.id = 'st-co-h';
        h2.tabIndex = -1;
        key(h2, 'co-title');
        box2.appendChild(h2);
        var sumNow = sums(co.ship, co.pay);
        var cityDays = CITY_DAYS[co.f.city];
        var stepTo = function (n, ev, from) {
          var shadow = from || rootOf(ev);
          ctx.set(function (s) {
            s.co.step = n;
          });
          ctx.reveal('[data-anchor="co"]');
          focusKey(shadow, 'co-title');
        };
        var busy = co.phase === 'placing';
        // The address (checked when the visitor goes on).
        function addressBody(box2) {
          var Ad = K.address;
          var e = co.err;
          var r1 = el('div', 'st-row');
          r1.appendChild(
            field({
              id: 'st-co-name',
              k: 'co-name',
              label: Ad.name,
              value: co.f.name,
              autocomplete: 'name',
              err: e.name ? Ad.errors.name : null,
              input: function (v) {
                S.co.f.name = v;
              }
            })
          );
          r1.appendChild(
            field({
              id: 'st-co-phone',
              k: 'co-phone',
              label: Ad.phone,
              value: co.f.phone,
              type: 'tel',
              dir: 'ltr',
              inputmode: 'numeric',
              autocomplete: 'tel-national',
              placeholder: '05xxxxxxxx',
              max: 14,
              err: e.phone ? Ad.errors.phone : null,
              input: function (v) {
                S.co.f.phone = v;
              }
            })
          );
          box2.appendChild(r1);
          var r2 = el('div', 'st-row');
          var cf = el('div', 'st-field');
          var cl = el('label', null, Ad.city);
          cl.setAttribute('for', 'st-co-city');
          cf.appendChild(cl);
          var cs = el('select', 'st-input');
          cs.id = 'st-co-city';
          key(cs, 'co-city');
          T.cities.forEach(function (c, i) {
            var o = el('option', null, c);
            o.value = String(i);
            if (i === co.f.city) o.selected = true;
            cs.appendChild(o);
          });
          cs.addEventListener('change', function () {
            ctx.set(function (s) {
              s.co.f.city = Number(cs.value);
            });
          });
          cf.appendChild(cs);
          r2.appendChild(cf);
          r2.appendChild(
            field({
              id: 'st-co-district',
              k: 'co-district',
              label: Ad.district,
              value: co.f.district,
              err: e.district ? Ad.errors.district : null,
              input: function (v) {
                S.co.f.district = v;
              }
            })
          );
          box2.appendChild(r2);
          box2.appendChild(
            field({
              id: 'st-co-street',
              k: 'co-street',
              label: Ad.street,
              value: co.f.street,
              autocomplete: 'address-line1',
              err: e.street ? Ad.errors.street : null,
              input: function (v) {
                S.co.f.street = v;
              }
            })
          );
          box2.appendChild(
            field({
              id: 'st-co-code',
              k: 'co-code',
              label: Ad.code,
              optional: true,
              value: co.f.code,
              dir: 'ltr',
              max: 8,
              hint: Ad.codeHint,
              err: e.code ? Ad.errors.code : null,
              input: function (v) {
                S.co.f.code = v;
              }
            })
          );
        }
        // The shipping methods, each with its price and the day it arrives.
        function shipBody(box2) {
          var shipOpts = el('fieldset', 'st-radios');
          shipOpts.appendChild(el('legend', 'st-hide', K.ship.title));
          K.ship.methods.forEach(function (m, i) {
            var price = i === 0 ? (sumNow.net >= FREE ? 0 : SHIP[0]) : SHIP[i];
            // Its price and the day it arrives (the last day for the standard shipping).
            var desc =
              fill(m[1], { a: ctx.num(cityDays[0]), b: ctx.num(cityDays[1]) }) +
              ' · ' +
              fill(K.arrives, { date: dateText(workDays(i === 0 ? cityDays[1] : 1)) });
            shipOpts.appendChild(
              radio('ship', i, co.ship === i, m[0], desc, price ? money(price) : T.cart.shipFree, null)
            );
          });
          box2.appendChild(shipOpts);
        }
        // The ways to pay the identity lists (core: the card form, which checks only the format).
        function payBody(box2) {
          var payOpts = el('fieldset', 'st-radios');
          payOpts.appendChild(el('legend', 'st-hide', K.pay.title));
          var kinds = ['card', 'cash', 'split', 'wallet'];
          PAY_WAYS.forEach(function (i) {
            var m = K.pay.methods[i];
            var desc =
              i === 3
                ? fill(m[1], { who: walletNames() })
                : ctx.rich(m[1], {
                    money: i === 1 ? money(COD) : money(sums(co.ship, 2).total / SPLIT),
                    n: ctx.num(SPLIT)
                  });
            payOpts.appendChild(radio('pay', i, co.pay === i, payName(i), desc, null, kinds[i]));
          });
          box2.appendChild(payOpts);
          // What the store takes, as the identity lists it.
          var takes = ctx.payBadges({ label: K.pay.accepted });
          if (takes) {
            var tk = el('div', 'st-accepts');
            tk.appendChild(el('span', null, K.pay.accepted));
            tk.appendChild(takes);
            box2.appendChild(tk);
          }
          if (co.pay === 0) {
            var Pc = K.pay;
            var ce = co.cerr;
            var cform = el('div', 'st-cardform');
            cform.appendChild(
              field({
                id: 'st-card-number',
                k: 'card-number',
                label: Pc.number,
                value: co.card.number,
                dir: 'ltr',
                inputmode: 'numeric',
                placeholder: '0000 0000 0000 0000',
                max: 19,
                err: ce.number ? Pc.errors.number : null,
                input: function (v, n) {
                  var d = digits(v).replace(/\D/g, '').slice(0, 16);
                  var g = d.replace(/(\d{4})(?=\d)/g, '$1 ');
                  if (g !== v) n.value = g;
                  S.co.card.number = g;
                }
              })
            );
            cform.appendChild(
              field({
                id: 'st-card-name',
                k: 'card-name',
                label: Pc.name,
                value: co.card.name,
                dir: 'ltr',
                err: ce.name ? Pc.errors.name : null,
                input: function (v) {
                  S.co.card.name = v;
                }
              })
            );
            var r3 = el('div', 'st-row');
            r3.appendChild(
              field({
                id: 'st-card-exp',
                k: 'card-exp',
                label: Pc.exp,
                value: co.card.exp,
                dir: 'ltr',
                inputmode: 'numeric',
                placeholder: Pc.expPh,
                max: 5,
                err: ce.exp ? Pc.errors.exp : null,
                input: function (v, n) {
                  var d = digits(v).replace(/\D/g, '').slice(0, 4);
                  var g = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
                  if (g !== v) n.value = g;
                  S.co.card.exp = n.value;
                }
              })
            );
            r3.appendChild(
              field({
                id: 'st-card-cvc',
                k: 'card-cvc',
                label: Pc.cvc,
                value: co.card.cvc,
                dir: 'ltr',
                inputmode: 'numeric',
                type: 'password',
                max: 3,
                err: ce.cvc ? Pc.errors.cvc : null,
                input: function (v) {
                  S.co.card.cvc = v;
                }
              })
            );
            cform.appendChild(r3);
            var nb = el('p', 'st-notebox');
            nb.appendChild(glyph('lock'));
            nb.appendChild(el('span', null, Pc.note));
            cform.appendChild(nb);
            box2.appendChild(cform);
          }
        }
        // The review: the address, the shipping and the payment, each with a key to change it.
        function reviewBody(box2) {
          var Rv = K.review;
          var grid2 = el('div', 'st-reviewgrid');
          var shipName = K.ship.methods[co.ship][0];
          var payText =
            co.pay === 0
              ? [
                  document.createTextNode(Rv.card + ' '),
                  el('bdi', null, digits(co.card.number).replace(/\D/g, '').slice(-4))
                ]
              : [document.createTextNode(payName(co.pay))];
          [
            [Rv.address, [co.f.name, co.f.phone, T.cities[co.f.city] + '، ' + co.f.district, co.f.street], 0],
            [
              Rv.ship,
              [shipName, fill(K.ship.methods[co.ship][1], { a: ctx.num(cityDays[0]), b: ctx.num(cityDays[1]) })],
              1
            ],
            [Rv.pay, payText, 2]
          ].forEach(function (x) {
            var rb2 = el('div', 'st-reviewbox');
            var rh = el('div');
            rh.appendChild(el('strong', null, x[0]));
            rh.appendChild(
              b(null, Rv.edit, 'co-edit-' + x[2], function (ev) {
                stepTo(x[2], ev);
              })
            );
            rb2.appendChild(rh);
            x[1].forEach(function (line, li) {
              if (typeof line === 'string') {
                var sp2 = el('span');
                if (x[2] === 0 && li === 1) sp2.appendChild(ctx.tel(line));
                else sp2.textContent = rtl ? line : line.replace('، ', ', ');
                rb2.appendChild(sp2);
              }
            });
            if (x[2] === 2) {
              var pt2 = el('span');
              x[1].forEach(function (n) {
                if (typeof n !== 'string') pt2.appendChild(n);
              });
              rb2.appendChild(pt2);
            }
            grid2.appendChild(rb2);
          });
          box2.appendChild(grid2);
        }
        var bodies = [addressBody, shipBody, payBody, reviewBody];
        if (onePage)
          // One page: the address, the shipping and the payment one under the other, each with its heading.
          [0, 1, 2].forEach(function (i) {
            var part = el('section', 'st-co-part');
            part.setAttribute('data-co-part', String(i));
            var ph = el('h3', null, heads[i]);
            ph.id = 'st-co-h-' + i;
            part.setAttribute('aria-labelledby', ph.id);
            part.appendChild(ph);
            bodies[i](part);
            box2.appendChild(part);
          });
        else bodies[co.step](box2);
        // The address is checked (the first field that is wrong takes the focus); true when it is right.
        function checkAddress(shadow) {
          var f = S.co.f;
          var er = {};
          if (f.name.trim().split(/\s+/).length < 2) er.name = true;
          if (!PHONE.test(digits(f.phone).replace(/[\s-]/g, ''))) er.phone = true;
          if (!f.district.trim()) er.district = true;
          if (!f.street.trim()) er.street = true;
          if (f.code.trim() && !SHORT.test(digits(f.code).trim())) er.code = true;
          var firstBad = ['name', 'phone', 'district', 'street', 'code'].filter(function (x) {
            return er[x];
          })[0];
          if (firstBad) {
            ctx.set(function (s) {
              s.co.err = er;
            });
            focusKey(shadow, 'co-' + firstBad);
            return false;
          }
          ctx.set(function (s) {
            s.co.err = {};
            s.co.f.phone = digits(s.co.f.phone).replace(/[\s-]/g, '');
            s.co.f.code = s.co.f.code.trim().toUpperCase();
          });
          return true;
        }
        // The card's format is checked when the card is the way to pay; true when it is right or not needed.
        function checkCard(shadow) {
          if (S.co.pay === 0) {
            var c = S.co.card;
            var ce2 = {};
            if (digits(c.number).replace(/\D/g, '').length !== 16) ce2.number = true;
            if (c.name.trim().length < 3) ce2.name = true;
            var m = /^(\d{2})\/(\d{2})$/.exec(digits(c.exp).replace(/\s/g, ''));
            var now = new Date();
            var mo = m ? Number(m[1]) : 0;
            var yr = m ? 2000 + Number(m[2]) : 0;
            if (
              !m ||
              mo < 1 ||
              mo > 12 ||
              yr < now.getFullYear() ||
              (yr === now.getFullYear() && mo < now.getMonth() + 1)
            )
              ce2.exp = true;
            if (!/^\d{3}$/.test(digits(c.cvc).trim())) ce2.cvc = true;
            var bad = ['number', 'name', 'exp', 'cvc'].filter(function (x) {
              return ce2[x];
            })[0];
            if (bad) {
              ctx.set(function (s) {
                s.co.cerr = ce2;
              });
              focusKey(shadow, 'card-' + bad);
              return false;
            }
          }
          ctx.set(function (s) {
            s.co.cerr = {};
          });
          return true;
        }
        function placeOrder() {
          ctx.set(function (s) {
            s.co.phase = 'placing';
          });
          ctx.later(still ? 400 : 1000, function (s) {
            if (s.co.phase !== 'placing') return;
            var sm2 = (function () {
              var sub = s.items.reduce(function (n, x) {
                return n + ITEMS[x.pid].price * x.q;
              }, 0);
              var disc = s.promo.on ? Math.round(sub * OFF) / 100 : 0;
              var net = sub - disc;
              var shipC = s.co.ship === 2 ? 0 : s.co.ship === 1 ? SHIP[1] : net >= FREE ? 0 : SHIP[0];
              return Math.round((net + shipC + (s.co.pay === 1 ? COD : 0)) * 100) / 100;
            })();
            var n = ORDER + s.orders.length;
            var days2 = s.co.ship === 1 ? [1, 1] : s.co.ship === 2 ? [1, 1] : CITY_DAYS[s.co.f.city];
            s.orders = s.orders.concat([{ n: n, step: 1 }]);
            s.last = {
              n: n,
              total: sm2,
              name: s.co.f.name.trim().split(/\s+/)[0],
              days: days2,
              // What the invoice lists: the pieces (after the promo code), the shipping and the cash on delivery fee.
              at: Date.now(),
              lines: (function () {
                var off = s.promo.on ? (100 - OFF) / 100 : 1;
                var out = s.items.map(function (x) {
                  return { pid: x.pid, q: x.q, amount: Math.round(ITEMS[x.pid].price * x.q * off * 100) / 100 };
                });
                var sub0 = s.items.reduce(function (t, x) {
                  return t + ITEMS[x.pid].price * x.q;
                }, 0);
                var net0 = sub0 - (s.promo.on ? Math.round(sub0 * OFF) / 100 : 0);
                var ship0 = s.co.ship === 2 ? 0 : s.co.ship === 1 ? SHIP[1] : net0 >= FREE ? 0 : SHIP[0];
                if (ship0) out.push({ ship: s.co.ship, q: 1, amount: ship0 });
                if (s.co.pay === 1) out.push({ cod: true, q: 1, amount: COD });
                return out;
              })()
            };
            s.items = [];
            s.promo = { text: '', on: false, err: null };
            s.co = freshCheckout();
            s.invoice = false;
            s.page = 'done';
            s.focus = 'page-title';
          });
        }
        var acts = el('div', 'st-actions');
        if (co.step > 0 && !busy && !onePage)
          acts.appendChild(
            b('st-alt', K.back, 'co-back', function (ev) {
              stepTo(co.step - 1, ev);
            })
          );
        else acts.appendChild(el('span'));
        if (busy) {
          var wait = el('div', 'st-sending');
          wait.setAttribute('role', 'status');
          wait.appendChild(el('span', 'st-spinner'));
          wait.appendChild(el('span', null, K.placing));
          acts.appendChild(wait);
        } else
          acts.appendChild(
            recipe(onePage ? K.place : co.step < 3 ? K.next[co.step] : K.place, 'co-next', function (ev) {
              var shadow = rootOf(ev);
              if (onePage) {
                if (checkAddress(shadow) && checkCard(shadow)) placeOrder();
                return;
              }
              if (co.step === 0) return checkAddress(shadow) && stepTo(1, ev, shadow);
              if (co.step === 1) return stepTo(2, ev, shadow);
              if (co.step === 2) return checkCard(shadow) && stepTo(3, ev, shadow);
              placeOrder();
            })
          );
        box2.appendChild(acts);
        cw.appendChild(box2);
        // The order's summary beside the steps.
        var side2 = el('aside', 'st-box');
        side2.setAttribute('aria-labelledby', 'st-co-sum');
        var sh3 = el('h2', null, T.cart.summary);
        sh3.id = 'st-co-sum';
        side2.appendChild(sh3);
        var minis = el('ul', 'st-minis');
        S.items.forEach(function (item) {
          var li = el('li', 'st-mini');
          var pic = el('span');
          pic.appendChild(art(item.pid, item.c));
          var qn = el('b', null, ctx.num(item.q));
          qn.setAttribute('aria-hidden', 'true');
          pic.appendChild(qn);
          li.appendChild(pic);
          var t = el('span');
          t.appendChild(el('span', null, T.items[item.pid][0] + ' × ' + ctx.num(item.q)));
          t.appendChild(el('small', null, T.colours[item.c] + (item.s >= 0 ? ' · ' + T.sizes[item.s] : '')));
          li.appendChild(t);
          li.appendChild(mix('b', null, [money(ITEMS[item.pid].price * item.q)]));
          minis.appendChild(li);
        });
        side2.appendChild(minis);
        side2.appendChild(sumRows(sumNow, co.step >= 1 ? K.ship.methods[co.ship][0] : null));
        side2.appendChild(vatLine(sumNow));
        cw.appendChild(side2);
        main.appendChild(cw);
      }
    }
    function radio(group, i, on, name, desc, price, kind) {
      var l = el('label', 'st-radio');
      l.setAttribute('data-on', String(on));
      var input = el('input');
      input.type = 'radio';
      input.name = 'st-' + group;
      input.checked = on;
      input.value = String(i);
      key(input, group + '-' + i);
      input.addEventListener('change', function () {
        ctx.set(function (s) {
          s.co[group] = i;
        });
      });
      l.appendChild(input);
      if (kind) l.appendChild(payArt(kind));
      var t = el('span', 'st-radio-text');
      t.appendChild(el('strong', null, name));
      t.appendChild(mix('small', null, [desc]));
      l.appendChild(t);
      if (price) l.appendChild(mix('b', null, [price]));
      return l;
    }

    // ---------- The order is placed ----------
    if (S.page === 'done') {
      var D = T.done;
      if (!S.last)
        main.appendChild(
          empty('box', T.track.errNone, null, D.keep, 'done-keep', function (ev) {
            go('home', null, ev);
          })
        );
      else {
        var dn = el('section', 'st-done');
        dn.appendChild(ctx.icon('check'));
        var dh = el('h1', null, fill(D.title, { name: S.last.name }));
        dh.tabIndex = -1;
        key(dh, 'page-title');
        dn.appendChild(dh);
        var rc = el('dl', 'st-receipt');
        [
          [D.number, '#' + S.last.n, 'order'],
          [D.total, money(S.last.total), 'amount'],
          [
            D.arrives,
            S.last.days[0] === S.last.days[1]
              ? dateText(workDays(S.last.days[0]))
              : dateText(workDays(S.last.days[0])) + ' – ' + dateText(workDays(S.last.days[1])),
            'date'
          ]
        ].forEach(function (r) {
          var d = el('div');
          d.appendChild(el('dt', null, r[0]));
          var dd = el('dd');
          dd.appendChild(mix('bdi', null, [r[1]]));
          dd.setAttribute(
            'data-' + r[2],
            r[2] === 'order' ? String(S.last.n) : r[2] === 'amount' ? String(S.last.total) : ''
          );
          d.appendChild(dd);
          rc.appendChild(d);
        });
        dn.appendChild(rc);
        dn.appendChild(el('p', null, D.text));
        var da = el('div', 'st-actions');
        da.appendChild(
          recipe(D.track, 'done-track', function (ev) {
            var n = S.last.n;
            go(
              'track',
              function (s) {
                s.track = { q: String(n), n: n, err: null };
              },
              ev,
              true
            );
          })
        );
        da.appendChild(
          b('st-alt', D.keep, 'done-keep', function (ev) {
            go('home', null, ev);
          })
        );
        // The invoice: a receipt, or the look of a simplified tax invoice (the identity's choice).
        var invKey = b('st-alt', S.invoice ? D.invoiceHide : D.invoice, 'done-invoice', function () {
          ctx.set({ invoice: !S.invoice });
        });
        invKey.setAttribute('aria-expanded', String(!!S.invoice));
        invKey.setAttribute('aria-controls', 'st-invoice');
        da.appendChild(invKey);
        dn.appendChild(da);
        if (S.invoice && S.last.lines) {
          var inv = ctx.invoice({
            seller: ctx.brand,
            vat: VAT_NO,
            number: 'INV-' + S.last.n,
            date: new Date(S.last.at || Date.now()),
            rate: VAT,
            headId: 'st-invoice-h',
            lines: S.last.lines.map(function (l) {
              return {
                name: l.pid != null ? T.items[l.pid][0] : l.cod ? T.checkout.cod : T.checkout.ship.methods[l.ship][0],
                qty: l.q,
                amount: l.amount
              };
            })
          });
          if (inv) {
            inv.id = 'st-invoice';
            dn.appendChild(inv);
          }
        }
        main.appendChild(dn);
      }
    }

    // ---------- Track an order ----------
    function findOrder(n) {
      var mine = S.orders.filter(function (o) {
        return o.n === n;
      })[0];
      if (mine) return mine.step;
      var sample = SAMPLES.filter(function (x) {
        return x[0] === n;
      })[0];
      return sample ? sample[1] : -1;
    }
    if (S.page === 'track') {
      var Tk = T.track;
      main.appendChild(title(Tk.title, null, Tk.lead));
      var tf = el('div', 'st-trackform');
      var submitTrack = function (ev) {
        var shadow = rootOf(ev);
        var v = digits(S.track.q).replace(/[#\s]/g, '');
        var err = !v ? 'empty' : !/^\d{5}$/.test(v) ? 'format' : findOrder(Number(v)) < 0 ? 'none' : null;
        ctx.set(function (s) {
          s.track = { q: s.track.q, n: err ? 0 : Number(v), err: err };
        });
        if (err) focusKey(shadow, 'track-q');
      };
      var tlab = el('label', 'st-label', Tk.label);
      tlab.setAttribute('for', 'st-track');
      tf.appendChild(tlab);
      var trow = el('div', 'st-trackrow');
      var tin = el('input', 'st-input');
      tin.id = 'st-track';
      tin.dir = 'ltr';
      tin.setAttribute('inputmode', 'numeric');
      tin.setAttribute('autocomplete', 'off');
      tin.value = S.track.q;
      tin.placeholder = '#' + SAMPLES[0][0];
      key(tin, 'track-q');
      tin.addEventListener('input', function () {
        S.track.q = tin.value;
      });
      tin.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitTrack(e);
        }
      });
      if (S.track.err) {
        tin.setAttribute('aria-invalid', 'true');
        tin.setAttribute('aria-describedby', 'st-track-err');
      }
      trow.appendChild(tin);
      trow.appendChild(recipe(Tk.button, 'track-go', submitTrack));
      tf.appendChild(trow);
      if (S.track.err)
        tf.appendChild(
          msg(
            S.track.err === 'empty' ? Tk.errEmpty : S.track.err === 'format' ? Tk.errFormat : Tk.errNone,
            'danger',
            'st-track-err'
          )
        );
      var tryIt = b('st-try', null, 'track-try', function (ev) {
        var n = SAMPLES[0][0];
        var shadow = rootOf(ev);
        ctx.set({ track: { q: String(n), n: n, err: null } });
        focusKey(shadow, 'track-q');
      });
      tryIt.appendChild(document.createTextNode(Tk.tryIt + ' '));
      tryIt.appendChild(el('bdi', null, String(SAMPLES[0][0])));
      tf.appendChild(tryIt);
      main.appendChild(tf);
      if (S.track.n) {
        var stepN = findOrder(S.track.n);
        var st2 = el('section', 'st-status');
        st2.setAttribute('aria-labelledby', 'st-status-h');
        st2.setAttribute('data-step', String(stepN));
        var sh4 = el('h2');
        sh4.id = 'st-status-h';
        sh4.appendChild(document.createTextNode(Tk.status + ' '));
        sh4.appendChild(el('bdi', null, '#' + S.track.n));
        st2.appendChild(sh4);
        var tlst = el('ol', 'st-timeline');
        Tk.steps.forEach(function (s, i) {
          var li = el('li');
          if (i < stepN || (i === stepN && i === Tk.steps.length - 1)) li.setAttribute('data-state', 'done');
          if (i === stepN) li.setAttribute('aria-current', 'step');
          li.appendChild(el('span', null, s));
          if (i === stepN) li.appendChild(el('small', null, Tk.notes[i]));
          tlst.appendChild(li);
        });
        st2.appendChild(tlst);
        main.appendChild(st2);
      }
    }

    // ---------- The wishlist ----------
    if (S.page === 'wishlist') {
      var W = T.wishlist;
      main.appendChild(title(W.title, null, S.wish.length ? plural(T.plural.products, S.wish.length) : null));
      if (!S.wish.length)
        main.appendChild(
          empty('heart', W.empty, W.emptyText, W.browse, 'wish-browse', function (ev) {
            openList({}, ev);
          })
        );
      else {
        var inStock = S.wish.filter(function (x) {
          return ITEMS[x].stock;
        });
        if (inStock.length)
          main.appendChild(
            b('st-alt', W.all, 'wish-all', function () {
              toast(W.moved, 'cart', function (s) {
                inStock.forEach(function (x) {
                  addItem(s, x, ITEMS[x].colours[0], firstSize(ITEMS[x]), 1);
                });
              });
            })
          );
        var wg = el('div', 'st-grid');
        S.wish.forEach(function (x) {
          wg.appendChild(card(x, 'wl'));
        });
        main.appendChild(wg);
      }
    }

    wrap.appendChild(main);

    // ---------- The footer ----------
    // The identity's footer: the store's columns and links, its social keys and payment methods, its registration
    // and VAT numbers (the trust row, where the identity's footer has one), the language and currency selects and
    // «back to top».
    var Ft = T.footer;
    var social = el('div', 'st-social');
    Ft.social.forEach(function (x, i) {
      social.appendChild(b(null, x, 'social-' + i, null));
    });
    var payCol = el('div', 'st-paycol');
    payCol.appendChild(el('strong', null, Ft.pay));
    payCol.appendChild(payBadges());
    var sel = el('div', 'st-selects');
    var ll = el('label');
    ll.appendChild(el('span', null, Ft.lang));
    var langSel = el('select', 'st-select');
    key(langSel, 'lang');
    ['ar', 'en'].forEach(function (l, i) {
      var o = el('option', null, Ft.langs[i]);
      o.value = l;
      o.setAttribute('lang', l);
      if (l === ctx.lang) o.selected = true;
      langSel.appendChild(o);
    });
    langSel.addEventListener('change', function () {
      // A real store's language select: it shows the store in the other language (the preview's own switch).
      if (ctx.live && H.preview && H.preview.setLang) H.preview.setLang(langSel.value);
    });
    ll.appendChild(langSel);
    sel.appendChild(ll);
    var curL = el('label');
    curL.appendChild(el('span', null, Ft.currency));
    var curSel = el('select', 'st-select');
    key(curSel, 'currency');
    T.currencies.forEach(function (c, i) {
      var o = el('option', null, c[1] + ' (' + c[0] + ')');
      o.value = String(i);
      if (i === S.cur) o.selected = true;
      curSel.appendChild(o);
    });
    curSel.addEventListener('change', function () {
      ctx.set({ cur: Number(curSel.value) });
    });
    curL.appendChild(curSel);
    sel.appendChild(curL);
    wrap.appendChild(
      ctx.footer({
        about: Ft.about,
        aboutExtra: [el('strong', null, Ft.socialTitle), social, payCol],
        columns: Ft.columns.map(function (col) {
          return {
            title: col[0],
            links: col[1].map(function (id) {
              return {
                id: id,
                k: 'foot-' + id,
                label: id.indexOf('cat-') === 0 ? T.cats[Number(id.slice(4))][0] : Ft.links[id],
                onClick: function (ev) {
                  if (id.indexOf('cat-') === 0) return openList({ cat: Number(id.slice(4)) }, ev);
                  if (id === 'track') return go('track', null, ev, true);
                  if (id === 'cart') return go('cart', null, ev, true);
                  if (id === 'wish') return go('wishlist', null, ev, true);
                  if (id === 'sale') return openList({ list: 'sale', toTitle: true }, ev);
                  if (id === 'new') return openList({ list: 'new', sort: 1, toTitle: true }, ev);
                  go('home', null, ev);
                  ctx.reveal('[data-anchor="story"]');
                }
              };
            })
          };
        }),
        trust: { cr: CR_NO, vat: VAT_NO, payments: [] },
        rights: Ft.rights,
        legal: [],
        bottom: [sel],
        toTop: {
          label: Ft.top,
          k: 'up',
          onClick: function () {
            ctx.reveal(0);
          }
        }
      })
    );

    // ---------- The layer: the drawers, the dialog, the toast ----------
    function overlay(kind) {
      var o = el('div', 'st-overlay');
      o.setAttribute('data-kind', kind);
      o.addEventListener('click', function (e) {
        if (e.target === o) closing(o.getRootNode());
      });
      return o;
    }
    function panelBox(cls, heading, name, closeLabel) {
      var d = el('div', cls);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'st-dlg-' + name);
      var hd = el('div', 'st-panel-head');
      var h = el('h2', null, heading);
      h.id = 'st-dlg-' + name;
      hd.appendChild(h);
      var x = iconKey('st-close', 'close', closeLabel, name + '-close', function (ev) {
        closing(rootOf(ev));
      });
      hd.appendChild(x);
      d.appendChild(hd);
      return { box: d, close: x };
    }

    if (S.cart) {
      var K3 = T.cart;
      var co3 = overlay('cart');
      var cp3 = panelBox('st-panel', K3.title + ' (' + ctx.num(pieces()) + ')', 'cart', K3.close);
      cp3.close.setAttribute('data-first', 'true');
      var cb3 = el('div', 'st-panel-body');
      cb3.setAttribute('data-scroll', 'cart');
      var sm3 = sums(0, 0);
      if (S.items.length) cb3.appendChild(shipBar(sm3.net));
      var us3 = undoStrip('cd');
      if (us3) cb3.appendChild(us3);
      if (!S.items.length) {
        var e3 = empty('bag', K3.empty, K3.emptyText);
        e3.appendChild(
          b('st-alt', K3.start, 'cd-start', function (ev) {
            openList({ toTitle: true }, ev);
          })
        );
        cb3.appendChild(e3);
      }
      S.items.forEach(function (item) {
        cb3.appendChild(lineNode(item, 'cd'));
      });
      cp3.box.appendChild(cb3);
      if (S.items.length) {
        var cf3 = el('div', 'st-panel-foot');
        var subRow = el('div');
        subRow.setAttribute('data-sum', String(sm3.sub));
        subRow.appendChild(el('span', null, K3.subtotal));
        subRow.appendChild(mix('span', 'st-num', [money(sm3.sub)]));
        cf3.appendChild(subRow);
        cf3.appendChild(el('p', null, K3.note));
        cf3.appendChild(
          recipe(K3.checkout, 'cd-checkout', function (ev) {
            go('checkout', startCheckout, ev, true);
          })
        );
        cf3.appendChild(
          b('st-alt', K3.view, 'cd-view', function (ev) {
            go('cart', null, ev, true);
          })
        );
        cp3.box.appendChild(cf3);
      } else cp3.box.appendChild(el('span'));
      co3.appendChild(cp3.box);
      ctx.layer.appendChild(co3);
    }

    if (S.filters && S.page === 'category' && catData) {
      var fo = overlay('filters');
      var fp = panelBox('st-panel', T.cat.filters.title, 'filters', T.cat.filters.close);
      var fbd = el('div', 'st-panel-body');
      fbd.setAttribute('data-scroll', 'filters');
      filterControls('fd').forEach(function (n, i) {
        if (i === 0) {
          var first = n.querySelector('button');
          if (first) first.setAttribute('data-first', 'true');
        }
        fbd.appendChild(n);
      });
      fp.box.appendChild(fbd);
      var ff = el('div', 'st-panel-foot');
      ff.appendChild(
        recipe(T.cat.filters.show + ' (' + ctx.num(catData.found.length) + ')', 'fd-show', function (ev) {
          closing(rootOf(ev));
        })
      );
      fp.box.appendChild(ff);
      fo.appendChild(fp.box);
      ctx.layer.appendChild(fo);
    }

    if (S.dialog === 'signin') {
      var Si = T.signin;
      var si = S.si;
      var so = overlay('dialog');
      var sd = panelBox('st-dialog', Si.title, 'signin', Si.close);
      var sbd = el('div', 'st-dialog-body');
      var sendCode = function (ev) {
        var shadow = rootOf(ev);
        var v = digits(S.si.phone).replace(/[\s-]/g, '');
        if (!PHONE.test(v)) {
          ctx.set(function (s) {
            s.si.err = true;
          });
          focusKey(shadow, 'si-phone');
          return;
        }
        ctx.set(function (s) {
          s.si.phone = v;
          s.si.err = false;
          s.si.busy = true;
        });
        ctx.later(still ? 300 : 700, function (s) {
          if (s.dialog !== 'signin' || !s.si.busy) return;
          s.si.busy = false;
          s.si.step = 1;
          s.focus = 'si-code';
        });
      };
      var verify = function (ev) {
        var shadow = rootOf(ev);
        if (!/^\d{4}$/.test(digits(S.si.code).trim())) {
          ctx.set(function (s) {
            s.si.err = true;
          });
          focusKey(shadow, 'si-code');
          return;
        }
        var phone = S.si.phone;
        toast(Si.welcome, null, function (s) {
          s.user = { phone: phone };
          s.dialog = null;
          s.si = { phone: '', code: '', step: 0, err: false, busy: false };
        });
        focusKey(shadow, S.opener === 'menu' ? 'menu' : 'acct');
      };
      if (si.step === 0) {
        sbd.appendChild(el('p', null, Si.lead));
        sbd.appendChild(
          field({
            id: 'st-si-phone',
            k: 'si-phone',
            label: Si.phone,
            value: si.phone,
            type: 'tel',
            dir: 'ltr',
            inputmode: 'numeric',
            autocomplete: 'tel-national',
            placeholder: '05xxxxxxxx',
            max: 14,
            first: true,
            err: si.err ? Si.phoneErr : null,
            input: function (v) {
              S.si.phone = v;
            },
            enter: sendCode
          })
        );
        if (si.busy) {
          var w2 = el('div', 'st-sending');
          w2.setAttribute('role', 'status');
          w2.appendChild(el('span', 'st-spinner'));
          w2.appendChild(el('span', null, Si.sending));
          sbd.appendChild(w2);
        } else sbd.appendChild(recipe(Si.send, 'si-send', sendCode));
      } else {
        var sent = el('p');
        sent.appendChild(document.createTextNode(Si.sent + ' '));
        sent.appendChild(ctx.tel(si.phone));
        sbd.appendChild(sent);
        sbd.appendChild(
          field({
            id: 'st-si-code',
            k: 'si-code',
            label: Si.code,
            value: si.code,
            dir: 'ltr',
            inputmode: 'numeric',
            autocomplete: 'one-time-code',
            max: 4,
            first: true,
            hint: Si.hint,
            err: si.err ? Si.codeErr : null,
            input: function (v) {
              S.si.code = v;
            },
            enter: verify
          })
        );
        sbd.appendChild(recipe(Si.verify, 'si-verify', verify));
        sbd.appendChild(
          b('st-more', Si.change, 'si-change', function (ev) {
            var shadow = rootOf(ev);
            ctx.set(function (s) {
              s.si = { phone: s.si.phone, code: '', step: 0, err: false, busy: false };
            });
            focusKey(shadow, 'si-phone');
          })
        );
      }
      sd.box.appendChild(sbd);
      so.appendChild(sd.box);
      ctx.layer.appendChild(so);
    }

    // The site extras the identity chooses: the WhatsApp key, back to the top, and the offers in a bar on a phone.
    ctx.whatsapp();
    ctx.toTop();
    ctx.stickyCta(T.nav.promo[2], {
      onClick: function (ev) {
        openList({ list: 'sale', toTitle: true }, ev);
      }
    });
    if (S.toast) {
      var toasts = el('div', 'st-toasts');
      var tt = el('div', 'st-toast');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(el('span', null, S.toast.text));
      if (S.toast.action === 'cart' && !S.cart)
        tt.appendChild(
          b(null, T.product.viewCart, 'toast-cart', function (ev) {
            if (CM.cart === 'page') {
              ctx.set({ toast: null });
              return go('cart', null, ev, true);
            }
            opening(ev, function (s) {
              s.cart = true;
              s.toast = null;
              s.opener = 'cart';
            });
          })
        );
      toasts.appendChild(tt);
      ctx.layer.appendChild(toasts);
    }

    // Esc closes what is open on top (and tells the engine it was used); Tab stays inside an open dialog.
    ctx.layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (S.dialog || S.filters || S.cart || S.drawer)) {
        e.preventDefault();
        closing(e.currentTarget.getRootNode());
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
      var activeEl = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && activeEl === list[0]) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && activeEl === list[list.length - 1]) {
        e.preventDefault();
        list[0].focus();
      }
    });

    // ---------- The countdown and what runs while the example is on screen ----------
    function paintClock() {
      if (!clockDigits.length) return;
      var left = ctx.live ? FLASH - ((Date.now() - S.flashAt) % FLASH) : FLASH; // a new sale starts when one ends
      var s = Math.floor(left / 1000);
      [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].forEach(function (v, i) {
        var t = ctx.num(v, { minimumIntegerDigits: 2 });
        if (clockDigits[i].nodeValue !== t) clockDigits[i].nodeValue = t;
      });
    }
    paintClock();

    if (ctx.live) {
      live.watchers.forEach(function (w) {
        w.disconnect();
      });
      live.watchers = [];
      window.clearInterval(live.ticker);
      if (!live.slideAt) live.slideAt = Date.now();
      // One ticker: the countdown changes in place every second; the slides turn by themselves (not under reduce
      // motion, nor while the pointer or the focus is on them). The messages are the identity's bar (ctx.announce).
      var ticker = window.setInterval(function () {
        if (!wrap.isConnected) {
          window.clearInterval(ticker);
          return;
        }
        paintClock();
        if (still) return;
        var now = Date.now();
        if (heroTurn && !live.paused && now - live.slideAt >= SLIDE_MS) heroTurn(1);
      }, 1000);
      live.ticker = ticker;
      if (pending.length) {
        var seen = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting || !e.target.isConnected) return;
            seen.unobserve(e.target);
            e.target.setAttribute('data-in', 'true');
            S.seen[e.target.getAttribute('data-rv')] = true;
          });
        });
        pending.forEach(function (n) {
          seen.observe(n);
        });
        live.watchers.push(seen);
      }
      // Once this drawing is on screen: the rows go back to their place, the bars move, a key takes the focus.
      Promise.resolve().then(function () {
        if (!wrap.isConnected) return;
        live.root = wrap.getRootNode();
        rails.forEach(function (r) {
          if (S.rails[r[0]]) r[1].scrollLeft = S.rails[r[0]];
        });
        after.forEach(function (fn) {
          fn();
        });
        if (S.focus) {
          var want = S.focus;
          S.focus = null;
          if (want === 'page-title') ctx.reveal(0);
          focusKey(live.root, want);
        }
      });
    }

    turn.end(wrap);
    return wrap;
  }

  // Opens the store on one screen of the store blueprint (catalog plan, phase 1: the «Screens» panel). The cart, the
  // checkout and the confirmation get sample pieces so they are not empty; the cart opens where the identity says
  // (its drawer or its own page). opts: { commerce: ctx.site.commerce, lang: 'ar' | 'en' }.
  var SCREENS = ['home', 'category', 'search', 'product', 'cart', 'checkout', 'confirmation', 'orders', 'wishlist'];
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var cm = (opts && opts.commerce) || (H.web && H.web.COMMERCE_DEFAULT) || {};
    var lang = opts && opts.lang === 'en' ? 'en' : 'ar';
    function sample() {
      if (s.items.length) return;
      s.items = [
        { id: s.nextId, pid: 0, c: 0, s: 0, q: 1 },
        { id: s.nextId + 1, pid: 2, c: 0, s: 0, q: 2 }
      ];
      s.nextId += 2;
    }
    s.cart = false;
    s.dialog = null;
    s.mega = false;
    s.acct = false;
    s.drawer = false;
    s.filters = false;
    s.suggest = false;
    s.toast = null;
    s.loading = false;
    if (screen === 'home') s.page = 'home';
    else if (screen === 'search') {
      // The suggestions open under the field, for a word that finds a department and products.
      s.page = 'home';
      s.q = lang === 'en' ? 'coffee' : 'قهوة';
      s.suggest = true;
      s.active = -1;
    } else if (screen === 'category') {
      s.page = 'category';
      s.cat = -1;
      s.list = 'all';
      s.shown = PAGE;
    } else if (screen === 'product') {
      s.page = 'product';
      s.pid = 0;
      s.pick = freshPick();
      s.tab = 0;
    } else if (screen === 'cart') {
      sample();
      if (cm.cart === 'page') s.page = 'cart';
      else {
        if (s.page === 'checkout' || s.page === 'done') s.page = 'home';
        s.cart = true;
      }
    } else if (screen === 'checkout') {
      sample();
      s.page = 'checkout';
      s.co = freshCheckout();
    } else if (screen === 'confirmation') {
      var n = ORDER + s.orders.length;
      s.orders = s.orders.concat([{ n: n, step: 1 }]);
      s.last = {
        n: n,
        total: ITEMS[0].price + ITEMS[2].price * 2,
        name: lang === 'en' ? 'Sara' : 'سارة',
        days: CITY_DAYS[0],
        at: Date.now(),
        lines: [
          { pid: 0, q: 1, amount: ITEMS[0].price },
          { pid: 2, q: 2, amount: ITEMS[2].price * 2 }
        ]
      };
      s.invoice = true; // open, so the identity's invoice (a receipt or a tax invoice) is seen
      s.page = 'done';
    } else if (screen === 'orders') s.page = 'track';
    else if (screen === 'wishlist') {
      if (!s.wish.length) s.wish = [0, 3];
      s.page = 'wishlist';
    }
    return true;
  }

  H.scenes.store = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
