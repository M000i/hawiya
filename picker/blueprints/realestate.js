/*
 * Real estate (catalog plan, phase 2, 2026-12-07): a website or an app where people search homes and land to buy or
 * rent on a list and a map, save searches with alerts, contact the advertiser or book a viewing, and where owners and
 * brokers list their properties and follow their requests. Its users, screens, features, data, navigation and ready
 * texts; js/core/blueprints.js holds its name and project types and loads this file when it is chosen. Browser:
 * registers on window.Hawiya.blueprints; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/blueprints.js'));
  else root.Hawiya.blueprints.register(factory(root.Hawiya.blueprints));
})(typeof self !== 'undefined' ? self : this, function (bp) {
  'use strict';

  var both = bp.both;
  var screen = bp.screen;
  var ACCOUNT = bp.parts.ACCOUNT;

  return {
    id: 'realestate',
    summary: both(
      'منصة عقار على الموقع والتطبيق: يبحث الباحث عن شقة أو فيلا أو أرض للبيع أو الإيجار بالقائمة والخريطة، ويحفظ بحثه ليصله الجديد، ويتواصل مع المعلن أو يحجز معاينة؛ ويعرض المالك أو الوسيط عقاره برقم ترخيص الإعلان ويتابع طلباته من لوحته.',
      'A real-estate platform on the web and in an app: the seeker searches for an apartment, a villa or land to buy or rent on a list and a map, saves the search to hear of new listings, and contacts the advertiser or books a viewing; the owner or broker lists a property with its ad licence number and follows the requests from a dashboard.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يبحث ويتصفّح العروض والخريطة ويرى صفحة العقار دون حساب.',
          'Searches, browses the listings and the map, and opens a property page without an account.'
        )
      ],
      [
        'seeker',
        both('باحث عن عقار', 'Seeker'),
        both(
          'يدخل برقم جواله، ويحفظ العقارات وعمليات البحث، ويراسل المعلن ويحجز المعاينات ويتابعها.',
          'Signs in with a mobile number, saves properties and searches, messages advertisers, and books and follows viewings.'
        )
      ],
      [
        'owner',
        both('مالك', 'Owner'),
        both(
          'يعرض عقاره بنفسه بعد التحقق من هويته عبر نفاذ، ويردّ على من يسأل عنه.',
          'Lists their own property after verifying their identity through Nafath, and answers whoever asks about it.'
        )
      ],
      [
        'agent',
        both('وسيط عقاري', 'Broker'),
        both(
          'يحمل رخصة فال، ويعرض عقارات ملّاكه، ويدير الطلبات والمعاينات من لوحته؛ وقد يكون ضمن مكتب فيه عدة وسطاء.',
          'Holds a FAL licence, lists properties for owners, and runs requests and viewings from a dashboard; may work in an office with several brokers.'
        )
      ],
      [
        'admin',
        both('مشرف المنصة', 'Platform admin'),
        both(
          'يراجع الإعلانات والتراخيص والبلاغات، ويوقف الإعلان المخالف أو المنتهي ترخيصه.',
          'Reviews listings, licences and reports, and stops a listing that breaks the rules or whose licence has ended.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        name: both('الرئيسية: البحث', 'Home: search'),
        purpose: both(
          'توصل الباحث من مدينته أو حيّه إلى نتائج البحث في خطوة واحدة، بيعًا أو إيجارًا.',
          'Gets the seeker from their city or district to the search results in one step, to buy or to rent.'
        ),
        sections: both(
          [
            'الرأس: الشعار، للبيع، للإيجار، «أعلن عن عقارك»، المحفوظات، الحساب؛ وفي التطبيق شريط سفلي: بحث، المحفوظات، طلباتي، الحساب',
            'مربع البحث: «بيع» أو «إيجار»، المدينة أو الحي، نوع العقار، «ابحث»',
            'أنواع سريعة: شقق، فلل، أدوار، أراضٍ، عمائر، تجاري (محلات ومكاتب)',
            'أحدث العروض في المدينة المختارة بطاقاتٍ فيها الصورة والسعر والمساحة والحي',
            'الأحياء الأكثر بحثًا مع عدد العروض في كل حي',
            'شريط «تملك عقارًا؟ أعلن عنه» يفتح عرض عقار',
            'التذييل: عن المنصة، الشروط، الخصوصية، التواصل، اللغة'
          ],
          [
            'Header: logo, for sale, for rent, «List your property», saved, account; in the app a bottom bar: search, saved, my requests, account',
            'The search box: «Buy» or «Rent», city or district, property type, «Search»',
            'Quick types: apartments, villas, floors, land, buildings, commercial (shops and offices)',
            'The latest listings in the chosen city, as cards with photo, price, area and district',
            'The most searched districts with the number of listings in each',
            'An «Own a property? List it» band that opens listing a property',
            'Footer: about, terms, privacy, contact, language'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['دون إذن الموقع', 'لا يُطلب الموقع عند الفتح؛ تُعرض مدينة يختارها الباحث، ويبقى البحث يعمل.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            [
              'No location permission',
              'The location is not asked for on opening; a city the seeker picks is used, and search still works.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كتابة المدينة واختيار «بيع» أو «إيجار» ثم «ابحث» يفتح النتائج مباشرة، والاختيار نفسه ظاهر فيها.',
            'العودة من النتائج إلى الرئيسية تُبقي ما كُتب في مربع البحث.'
          ],
          [
            'Typing a city, picking «Buy» or «Rent» and pressing «Search» opens the results at once, showing the same choice.',
            'Going back from the results to home keeps what was typed in the search box.'
          ]
        )
      }),
      screen('results', {
        required: true,
        name: both('نتائج البحث: القائمة والخريطة', 'Search results: list and map'),
        purpose: both(
          'يضيّق الباحث العروض بالتصفية ويراها في قائمة أو على الخريطة، حتى يجد ما يستحق أن يفتحه.',
          'The seeker narrows the listings with filters and sees them in a list or on a map, until they find what is worth opening.'
        ),
        sections: both(
          [
            'شريط البحث بالمكان، و«بيع» أو «إيجار»، ومفتاح «قائمة» أو «خريطة» (على الحاسب يظهران جنبًا إلى جنب)',
            'التصفية: النوع، السعر من وإلى بالريال، الغرف، دورات المياه، المساحة بالمتر المربع، مفروش، عوائل أو عزاب (للإيجار)، عمر العقار؛ وعدد النتائج يتحدّث قبل «تطبيق»',
            'شرائح التصفية المطبّقة، كل منها بعلامة ×، و«مسح الكل»',
            'الترتيب: الأحدث، الأقل سعرًا، الأعلى سعرًا، الأكبر مساحة',
            'بطاقة لكل عقار: الصور، السعر (والإيجار سنويًا مع عدد الدفعات)، النوع، الغرف، دورات المياه، المساحة، الحي، منذ متى نُشر، رمز الحفظ',
            'الخريطة: دبابيس بالسعر تتجمّع عند التصغير، وزر «ابحث في هذه المنطقة» بعد تحريكها، والضغط على دبوس يعرض بطاقته',
            '«احفظ هذا البحث» مع التنبيهات',
            'المزيد من النتائج بالصفحات أو بزر «المزيد»'
          ],
          [
            'The search bar with the place, «Buy» or «Rent», and a «List» or «Map» switch (on a computer they show side by side)',
            'Filters: type, price from and to in SAR, bedrooms, bathrooms, area in m², furnished, families or singles (rent), age; the result count updates before «Apply»',
            'The applied filters as chips, each with ×, and «Clear all»',
            'Sort: newest, lowest price, highest price, largest area',
            'A card per property: photos, price (rent per year with the number of payments), type, bedrooms, bathrooms, area, district, how long ago it was posted, a save mark',
            'The map: price pins that group when zoomed out, a «Search this area» key after moving it, and tapping a pin shows its card',
            '«Save this search» with alerts',
            'More results by pages or a «More» key'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل بمقاس البطاقات، والخريطة تبقى ظاهرة أثناء التحديث.'],
            ['لا نتائج', 'رسالة الفراغ مع «وسّع المنطقة» و«أزل آخر تصفية» و«احفظ البحث» ليصلك الجديد.'],
            ['تعذّر تحميل الخريطة', 'تبقى القائمة تعمل، وسطر «الخريطة غير متاحة الآن» مع «إعادة المحاولة».']
          ],
          [
            ['Loading', 'Skeletons the size of the cards; the map stays on screen while it updates.'],
            [
              'No results',
              'The empty message with «Widen the area», «Remove the last filter» and «Save the search» to hear of new ones.'
            ],
            ['Map failed', 'The list keeps working, with a «Map not available right now» line and «Try again».']
          ]
        ),
        acceptance: both(
          [
            'التصفية والترتيب ومكان الخريطة محفوظة في رابط الصفحة، فمن يفتح الرابط المنسوخ يرى النتائج نفسها.',
            'القائمة والخريطة تعرضان النتائج نفسها دائمًا، وتحريك الخريطة لا يغيّر النتائج إلا بعد «ابحث في هذه المنطقة».'
          ],
          [
            'Filters, sort and the map’s place are kept in the page link, so whoever opens a copied link sees the same results.',
            'The list and the map always show the same results, and moving the map changes them only after «Search this area».'
          ]
        )
      }),
      screen('property', {
        required: true,
        name: both('صفحة العقار', 'Property page'),
        purpose: both(
          'تعطي الباحث كل ما يحتاجه ليقرّر أن يعاين العقار، وتثبت أن الإعلان مرخّص وأن المعلن معروف.',
          'Gives the seeker all they need to decide on a viewing, and shows that the ad is licensed and the advertiser is known.'
        ),
        sections: both(
          [
            'معرض الصور بعددها وملء الشاشة، والمخطط، والفيديو أو الجولة إن وُجدت',
            'السعر بالريال وغرضه (بيع أو إيجار)؛ وللإيجار: السنوي وعدد الدفعات (دفعة، دفعتان، 4 دفعات)، و«قابل للتفاوض» إن ذكره المعلن',
            'المعلومات الأساسية: النوع، المساحة، الغرف، دورات المياه، الصالات، الدور، عمر العقار، الواجهة، عرض الشارع، مفروش أو لا، عوائل أو عزاب',
            'المزايا: موقف، مصعد، غرفة خادمة، غرفة سائق، مكيّفات، مطبخ راكب',
            'الموقع: الخريطة على مستوى الحي (والموقع الدقيق إن سمح المعلن)، وما حوله من مدارس ومساجد ومستشفيات',
            'مربع الترخيص: رقم ترخيص الإعلان من الهيئة العامة للعقار وتاريخ انتهائه، ورقم رخصة فال للوسيط، ورقم الإعلان في المنصة',
            'بطاقة المعلن: الاسم، المكتب، علامة «موثّق»، متوسط وقت الرد، عروضه الأخرى',
            'شريط ثابت: اتصال، واتساب، «احجز معاينة»، حفظ، مشاركة، «إبلاغ»'
          ],
          [
            'The photo gallery with its count and full screen, the floor plan, and the video or tour when there is one',
            'The price in SAR and its purpose (sale or rent); for rent: per year and the number of payments (one, two, four), and «Negotiable» when the advertiser says so',
            'The main facts: type, area, bedrooms, bathrooms, living rooms, floor, age, facade, street width, furnished or not, families or singles',
            'Features: parking, lift, maid’s room, driver’s room, air conditioning, fitted kitchen',
            'Location: the map at district level (the exact spot only if the advertiser allows), and the schools, mosques and hospitals around it',
            'The licence box: the REGA ad licence number and its end date, the broker’s FAL licence number, and the ad number on the platform',
            'The advertiser card: name, office, a «Verified» mark, average reply time, their other listings',
            'A fixed key bar: call, WhatsApp, «Book a viewing», save, share, «Report»'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هيكل بمقاس الصورة الأولى والسعر، ثم بقية الصفحة.'],
            [
              'لم يعد متاحًا',
              'بِيع أو أُجّر أو انتهى ترخيصه: شريط يقول ذلك، والصور باهتة، وأزرار التواصل معطّلة، وعقارات مشابهة تحتها.'
            ],
            ['أُرسل البلاغ', 'رسالة «وصلنا بلاغك» ولا يُرسل البلاغ نفسه مرتين.']
          ],
          [
            ['Loading', 'A skeleton the size of the first photo and the price, then the rest of the page.'],
            [
              'No longer available',
              'Sold, rented or its licence ended: a bar says so, the photos are faded, the contact keys are disabled, and similar properties show below.'
            ],
            ['Report sent', 'A «We got your report» message; the same report is never sent twice.']
          ]
        ),
        acceptance: both(
          [
            'لا يظهر أي عقار في الصفحة أو البحث دون رقم ترخيص إعلان ساري.',
            'رسالة واتساب الجاهزة تحمل رقم الإعلان ورابطه، فيعرف المعلن أي عقار يُسأل عنه.'
          ],
          [
            'No property shows on its page or in search without a valid ad licence number.',
            'The ready WhatsApp message carries the ad number and its link, so the advertiser knows which property is meant.'
          ]
        )
      }),
      screen('contact', {
        required: true,
        name: both('التواصل مع المعلن أو حجز معاينة', 'Contact the advertiser or book a viewing'),
        purpose: both(
          'يرسل الباحث سؤاله أو يحجز وقتًا لمعاينة العقار، ويعرف ماذا يحدث بعدها.',
          'The seeker sends a question or books a time to view the property, and knows what happens next.'
        ),
        sections: both(
          [
            'ملخص صغير للعقار: الصورة، السعر، الحي، رقم الإعلان',
            'اختيار: «أرسل رسالة» أو «احجز معاينة»',
            'الرسالة: الاسم، الجوال 05xxxxxxxx، نص جاهز قابل للتعديل («هل العقار ما زال متاحًا؟»)، طريقة التواصل المفضّلة (اتصال أو واتساب)',
            'المعاينة: الأيام والأوقات التي يتيحها المعلن لأسبوعين، حضوريًا أو بمكالمة فيديو',
            'تنبيه: «لا تحوّل أي مبلغ قبل معاينة العقار وتوقيع العقد»',
            '«إرسال» وما يحدث بعده (يردّ المعلن عادةً خلال …)'
          ],
          [
            'A small summary of the property: photo, price, district, ad number',
            'A choice: «Send a message» or «Book a viewing»',
            'The message: name, mobile 05xxxxxxxx, a ready text that can be edited («Is it still available?»), the preferred way to be reached (call or WhatsApp)',
            'The viewing: the days and times the advertiser offers for two weeks, in person or by video call',
            'A warning: «Do not transfer any money before viewing the property and signing the contract»',
            '«Send», and what happens next (the advertiser usually replies within …)'
          ]
        ),
        states: both(
          [
            ['جارٍ الإرسال', 'الزر مشغول، ولا يُرسل الطلب مرتين.'],
            ['حُجز الوقت', 'إن أخذ غيره الوقت قبل الإرسال: رسالة، وتتحدّث الأوقات، وما كُتب باقٍ.'],
            ['أُرسل', 'علامة نجاح ورقم الطلب، مع «طلباتي» و«عقارات مشابهة».']
          ],
          [
            ['Sending', 'The key is busy and the request is never sent twice.'],
            [
              'Time taken',
              'If someone else took the time before sending: a message, the times refresh, what was typed is kept.'
            ],
            ['Sent', 'A success mark and the request number, with «My requests» and «Similar properties».']
          ]
        ),
        acceptance: both(
          [
            'الضغط مرتين على «إرسال» ينشئ طلبًا واحدًا.',
            'يصل الطلب إلى لوحة المعلن خلال دقيقة، فيه رقم الإعلان والاسم والجوال والوقت المطلوب.'
          ],
          [
            'Pressing «Send» twice makes one request.',
            'The request reaches the advertiser’s dashboard within a minute, with the ad number, the name, the mobile and the time asked for.'
          ]
        )
      }),
      screen('saved', {
        name: both('المحفوظات: العقارات وعمليات البحث', 'Saved: properties and searches'),
        purpose: both(
          'يرجع الباحث إلى ما أعجبه، ويرى ما تغيّر فيه، ويضبط تنبيهات بحثه.',
          'The seeker goes back to what they liked, sees what changed, and sets the alerts for their searches.'
        ),
        sections: both(
          [
            'تبويبان: العقارات المحفوظة، وعمليات البحث المحفوظة',
            'بطاقة لكل عقار محفوظ، وعليها شارة إن تغيّر: «انخفض السعر 20,000 ريال» أو «لم يعد متاحًا»',
            'بحث محفوظ: اسمه، ملخص التصفية، عدد العروض الجديدة منذ آخر زيارة، «افتح النتائج»',
            'تكرار التنبيه لكل بحث: فوري، يومي، أو موقوف؛ وطريقته: إشعار أو بريد',
            'تعديل البحث أو حذفه'
          ],
          [
            'Two tabs: saved properties and saved searches',
            'A card per saved property, with a badge when it changed: «Price down SAR 20,000» or «No longer available»',
            'A saved search: its name, a summary of the filters, the number of new listings since the last visit, «Open results»',
            'The alert frequency per search: instant, daily or off; and how: a notification or email',
            'Edit or delete a search'
          ]
        ),
        states: both(
          [
            ['لا محفوظات', 'رسالة الفراغ مع «ابدأ البحث».'],
            ['زائر', 'ما يحفظه الزائر يبقى على جهازه، وسطر «ادخل لتحفظها في حسابك وتصلك التنبيهات».'],
            ['حُذف', 'رسالة «حُذف» مع «تراجع» لبضع ثوانٍ.']
          ],
          [
            ['Nothing saved', 'The empty message with «Start searching».'],
            [
              'Visitor',
              'What a visitor saves stays on the device, with a «Sign in to keep them in your account and get alerts» line.'
            ],
            ['Deleted', 'A «Deleted» message with «Undo» for a few seconds.']
          ]
        ),
        acceptance: both(
          [
            'ما حُفظ على الجهاز قبل الدخول ينتقل إلى الحساب بعد الدخول دون أن يضيع منه شيء.',
            'التنبيه لا يرسل العقار نفسه مرتين لبحث واحد.'
          ],
          [
            'What was saved on the device before signing in moves to the account afterwards, with nothing lost.',
            'An alert never sends the same property twice for one search.'
          ]
        )
      }),
      screen('myRequests', {
        name: both('طلباتي ومعايناتي', 'My requests and viewings'),
        purpose: both(
          'يتابع الباحث رسائله إلى المعلنين ومواعيد معايناته، ويغيّرها أو يلغيها دون اتصال.',
          'The seeker follows their messages to advertisers and their viewing times, and moves or cancels them without calling.'
        ),
        sections: both(
          [
            'قائمة الطلبات: العقار، التاريخ، الحالة (أُرسل، ردّ المعلن، معاينة مؤكدة، تمّت، أُلغيت)',
            'بطاقة المعاينة: اليوم والوقت، العنوان الدقيق بعد تأكيد المعلن، جوال المعلن، «الاتجاهات»، «أضف إلى التقويم»',
            '«تغيير الوقت» و«إلغاء» بنافذة تأكيد',
            'المحادثة مع المعلن عن هذا العقار',
            'تقييم المعلن بعد المعاينة (اختياري)'
          ],
          [
            'The list of requests: property, date, status (sent, advertiser replied, viewing confirmed, done, cancelled)',
            'The viewing card: day and time, the exact address once the advertiser confirms, the advertiser’s mobile, «Directions», «Add to calendar»',
            '«Change time» and «Cancel» with a confirm dialog',
            'The conversation with the advertiser about this property',
            'Rating the advertiser after the viewing (optional)'
          ]
        ),
        states: both(
          [
            ['لا طلبات', 'رسالة الفراغ مع «ابحث عن عقار».'],
            ['لم يردّ المعلن', 'بعد 48 ساعة دون رد: سطر يقول ذلك مع عقارات مشابهة.'],
            ['ألغى المعلن', 'المعاينة تظهر «أُلغيت من المعلن» مع السبب إن ذكره، و«احجز وقتًا آخر».']
          ],
          [
            ['No requests', 'The empty message with «Find a property».'],
            ['No reply', 'After 48 hours without a reply: a line says so, with similar properties.'],
            [
              'Cancelled by the advertiser',
              'The viewing shows «Cancelled by the advertiser» with the reason if given, and «Book another time».'
            ]
          ]
        ),
        acceptance: both(
          [
            'العنوان الدقيق ورقم المعلن لا يظهران قبل أن يؤكد المعلن المعاينة.',
            'الإلغاء يُبلغ المعلن فورًا ويُفرغ الوقت لغيره.'
          ],
          [
            'The exact address and the advertiser’s number never show before the advertiser confirms the viewing.',
            'Cancelling tells the advertiser at once and frees the time for others.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول بالجوال', 'Sign in with a mobile number'),
        purpose: both(
          'يدخل الباحث أو المعلن برقم جواله، دون أن يضيع ما كان يفعله (حفظ عقار أو إرسال طلب).',
          'The seeker or advertiser signs in with a mobile number, without losing what they were doing (saving a property or sending a request).'
        ),
        sections: both(
          [
            'رقم الجوال 05xxxxxxxx',
            'رمز التحقق برسالة نصية',
            'الاسم عند أول دخول فقط',
            'التحقق من الهوية عبر نفاذ للمالك والوسيط قبل أول إعلان فقط',
            'دخول المشرفين بالطريقة التي في الهوية'
          ],
          [
            'Mobile number 05xxxxxxxx',
            'A code by SMS',
            'The name, on the first sign-in only',
            'Identity check through Nafath for the owner and the broker, before their first listing only',
            'Admins sign in the identity’s way'
          ]
        ),
        states: both(
          [
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، وإعادة الإرسال بعد عدّاد 60 ثانية.'],
            ['رمز خاطئ', 'رسالة عند المربعات، وبعد 5 محاولات انتظار قبل رمز جديد.']
          ],
          [
            ['Code', 'Six boxes; pasting fills them; resend after a 60-second countdown.'],
            ['Wrong code', 'A message at the boxes; after 5 tries a wait before a new code.']
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول يعود المستخدم إلى الصفحة التي طلبت الدخول، ويكتمل ما بدأه (الحفظ أو الطلب) دون إعادة.',
            'الباحث لا يُطلب منه نفاذ أبدًا؛ نفاذ يُطلب فقط عند أول «أعلن عن عقارك».'
          ],
          [
            'After signing in the user returns to the page that asked, and what they started (saving or a request) completes without redoing it.',
            'A seeker is never asked for Nafath; Nafath is asked only at the first «List your property».'
          ]
        )
      }),
      screen('listProperty', {
        name: both('أعلن عن عقارك', 'List a property'),
        purpose: both(
          'يعرض المالك أو الوسيط عقاره بخطوات قصيرة، ولا يُنشر الإعلان إلا مكتملًا ومرخّصًا.',
          'The owner or broker lists a property in short steps, and the ad is published only when complete and licensed.'
        ),
        sections: both(
          [
            'من يعلن: مالك، أو وسيط برقم رخصة فال؛ والتحقق من الهوية عبر نفاذ أول مرة',
            'الغرض والنوع: بيع أو إيجار؛ شقة، فيلا، دور، أرض، عمارة، محل، مكتب',
            'الموقع: المدينة والحي، والعنوان الوطني المختصر (4 أحرف و4 أرقام)، ودبوس على الخريطة، و«أظهر الموقع الدقيق» أو «الحي فقط»',
            'التفاصيل: المساحة، الغرف، دورات المياه، العمر، الواجهة، عرض الشارع، المزايا؛ وللإيجار: السعر السنوي، الدفعات، عوائل أو عزاب، والعقد عبر منصة إيجار',
            'الصور: من 5 إلى 30 صورة، ترتيبها بالسحب، اختيار صورة الغلاف، والمخطط والفيديو اختياريان',
            'السعر ورقم ترخيص الإعلان من الهيئة العامة للعقار (مطلوب)',
            'المراجعة كما سيراها الباحث، ثم «انشر»'
          ],
          [
            'Who is listing: an owner, or a broker with a FAL licence number; identity checked through Nafath the first time',
            'Purpose and type: sale or rent; apartment, villa, floor, land, building, shop, office',
            'Location: city and district, the short national address (4 letters and 4 digits), a pin on the map, and «Show the exact spot» or «District only»',
            'Details: area, bedrooms, bathrooms, age, facade, street width, features; for rent: yearly price, payments, families or singles, and the contract through Ejar',
            'Photos: 5 to 30, ordered by dragging, a cover photo picked; the floor plan and a video are optional',
            'The price and the REGA ad licence number (required)',
            'A review as the seeker will see it, then «Publish»'
          ]
        ),
        states: both(
          [
            ['مسودة', 'يُحفظ كل ما كُتب تلقائيًا، و«أكمل إعلانك» يعود إلى الخطوة نفسها.'],
            ['تعذّر رفع صورة', 'الصورة وحدها تُعلَّم بخطأ و«أعد المحاولة»، وبقية الصور تبقى.'],
            ['قيد المراجعة', 'بعد النشر: «إعلانك قيد المراجعة» مع الوقت المتوقع، ويظهر في لوحة المعلن.']
          ],
          [
            ['Draft', 'Everything typed is saved as it goes; «Finish your listing» returns to the same step.'],
            ['Photo upload failed', 'Only that photo is marked with an error and «Try again»; the others stay.'],
            [
              'Under review',
              'After publishing: «Your listing is under review» with the expected time; it shows in the advertiser dashboard.'
            ]
          ]
        ),
        acceptance: both(
          [
            '«انشر» معطّل حتى يكتمل المطلوب: رقم ترخيص الإعلان، والموقع، والسعر، و5 صور على الأقل.',
            'إغلاق الصفحة في منتصف الخطوات ثم فتحها يعيد المعلن إلى الخطوة نفسها بما كتبه.'
          ],
          [
            '«Publish» stays disabled until the required parts are in: the ad licence number, the location, the price and at least 5 photos.',
            'Closing the page mid-way and opening it again brings the advertiser back to the same step with what they typed.'
          ]
        )
      }),
      screen('agentDashboard', {
        name: both('لوحة المعلن', 'Advertiser dashboard'),
        purpose: both(
          'يدير المالك أو الوسيط عروضه والطلبات والمعاينات من مكان واحد، ولا يفوته طلب.',
          'The owner or broker runs their listings, requests and viewings from one place, without missing a request.'
        ),
        sections: both(
          [
            'أرقام الأسبوع: الطلبات الجديدة، معاينات اليوم، المشاهدات، الاتصالات',
            'صندوق الطلبات: الاسم، الجوال، العقار، الرسالة، الوقت، الحالة (جديد، تمّ الرد، معاينة محدّدة، مغلق)، والرد باتصال أو واتساب أو رسالة',
            'تقويم المعاينات: يوم وأسبوع، تأكيد أو تغيير أو إلغاء، وأوقات الإتاحة لكل يوم',
            'عروضي: الحالة (منشور، قيد المراجعة، موقوف، بِيع أو أُجّر، انتهى الترخيص)، المشاهدات، الحفظ، الطلبات، تعديل، «بِيع» أو «أُجّر»، تجديد',
            'تنبيهات الترخيص: تراخيص إعلانات تنتهي خلال 14 يومًا، وموعد انتهاء رخصة فال',
            'الفريق للمكتب: الوسطاء وعروض كل منهم (اختياري)'
          ],
          [
            'This week’s numbers: new requests, today’s viewings, views, calls',
            'The request inbox: name, mobile, property, message, time, status (new, replied, viewing set, closed), and replying by call, WhatsApp or message',
            'The viewings calendar: day and week, confirm, move or cancel, and the free hours for each day',
            'My listings: status (live, under review, paused, sold or rented, licence ended), views, saves, requests, edit, «Sold» or «Rented», renew',
            'Licence alerts: ad licences ending within 14 days, and when the FAL licence ends',
            'The team, for an office: the brokers and each one’s listings (optional)'
          ]
        ),
        states: both(
          [
            ['لا عروض', 'رسالة الفراغ مع «أعلن عن عقارك الأول».'],
            ['انتهى ترخيص إعلان', 'يُخفى الإعلان من البحث تلقائيًا، ويظهر في «عروضي» بشارة «انتهى الترخيص» وزر «جدّد».'],
            ['دون اتصال', 'آخر بيانات محفوظة تظهر بشريط «غير متصل»، والتعديل معطّل.']
          ],
          [
            ['No listings', 'The empty message with «List your first property».'],
            [
              'Ad licence ended',
              'The listing is hidden from search on its own, and shows in «My listings» with a «Licence ended» badge and «Renew».'
            ],
            ['Offline', 'The last saved data shows under an «Offline» bar; changes are disabled.']
          ]
        ),
        acceptance: both(
          [
            'الإعلان الذي انتهى ترخيصه يختفي من البحث في اليوم نفسه، ويُبلغ صاحبه.',
            'الطلب الجديد يظهر في الصندوق خلال دقيقة دون إعادة تحميل، مع إشعار للمعلن.'
          ],
          [
            'A listing whose licence has ended leaves search the same day, and its advertiser is told.',
            'A new request shows in the inbox within a minute without a reload, with a notification to the advertiser.'
          ]
        )
      })
    ],
    features: [
      [
        'mapSearch',
        true,
        both('البحث على الخريطة', 'Map search'),
        both(
          'دبابيس بالسعر تتجمّع عند التصغير، و«ابحث في هذه المنطقة» بعد تحريك الخريطة، والقائمة والخريطة متطابقتان.',
          'Price pins that group when zoomed out, «Search this area» after moving the map, and the list and map always match.'
        )
      ],
      [
        'favorites',
        true,
        both('حفظ العقارات', 'Saved properties'),
        both(
          'رمز حفظ على كل بطاقة وصفحة، وشارة على المحفوظ إن انخفض سعره أو لم يعد متاحًا.',
          'A save mark on every card and page, and a badge on a saved property when its price drops or it is no longer available.'
        )
      ],
      [
        'savedSearches',
        true,
        both('حفظ البحث والتنبيهات', 'Saved searches and alerts'),
        both(
          'يحفظ الباحث بحثه بتصفيته، ويصله الجديد فورًا أو مرة في اليوم، بإشعار أو بريد، ولا يتكرر العقار نفسه.',
          'The seeker saves a search with its filters and hears of new listings instantly or once a day, by notification or email, never the same property twice.'
        )
      ],
      [
        'viewings',
        true,
        both('حجز المعاينات', 'Booking viewings'),
        both(
          'يضبط المعلن أوقات إتاحته، ويحجز الباحث منها حضوريًا أو بمكالمة فيديو، مع تذكير قبل المعاينة بيوم وبساعتين.',
          'The advertiser sets free hours; the seeker books one of them, in person or by video call, with a reminder a day and two hours before.'
        )
      ],
      [
        'whatsapp',
        true,
        both('الاتصال وواتساب', 'Call and WhatsApp'),
        both(
          'زرّا اتصال وواتساب في صفحة العقار، والرسالة الجاهزة تحمل رقم الإعلان ورابطه، ويُحسب كل ضغط في لوحة المعلن.',
          'Call and WhatsApp keys on the property page; the ready message carries the ad number and link, and each tap is counted in the advertiser dashboard.'
        )
      ],
      [
        'verifiedAdvertisers',
        true,
        both('توثيق المعلنين', 'Verified advertisers'),
        both(
          'يتحقق المالك والوسيط من هويتهم عبر نفاذ، ويُتحقق من رخصة فال للوسيط، فتظهر علامة «موثّق»؛ ورقم الهوية لا يُعرض لأحد.',
          'Owners and brokers verify their identity through Nafath, and a broker’s FAL licence is checked, to show a «Verified» mark; the ID number is never shown to anyone.'
        )
      ],
      [
        'videoTour',
        true,
        both('الفيديو والجولة', 'Video and tour'),
        both(
          'يضيف المعلن فيديو أو جولة 360 درجة، وتظهر في معرض الصور بعلامة «جولة»، وتصفية «فيه جولة» في البحث.',
          'The advertiser adds a video or a 360° tour; it shows in the gallery with a «Tour» mark, and a «Has a tour» filter in search.'
        )
      ],
      [
        'financeCalculator',
        false,
        both('حاسبة التمويل', 'Finance calculator'),
        both(
          'في صفحة العقار للبيع: الدفعة الأولى والمدة ونسبة الربح تعطي قسطًا شهريًا تقديريًا، مع سطر «تقدير فقط وليس عرضًا من جهة تمويل».',
          'On a property for sale: the down payment, term and profit rate give an estimated monthly payment, with a «An estimate only, not an offer from a lender» line.'
        )
      ],
      [
        'featuredListings',
        false,
        both('الإعلانات المميّزة', 'Featured listings'),
        both(
          'يدفع المعلن لتمييز إعلانه أعلى النتائج لمدة محددة، بمدى أو Apple Pay أو STC Pay، بفاتورة ضريبية مبسطة (15%) برمز QR، وتحمل البطاقة كلمة «مميّز».',
          'The advertiser pays to put a listing at the top of results for a set time, by mada, Apple Pay or STC Pay, with a simplified tax invoice (15% VAT) and QR mark; the card says «Featured».'
        )
      ]
    ],
    data: [
      [
        'listings',
        null,
        both('العقارات', 'Listings'),
        both(
          'رقم الإعلان، الغرض (بيع، إيجار)، النوع، العنوان والوصف بالعربية والإنجليزية، المدينة، الحي، العنوان الوطني، الموقع على الخريطة وهل يُعرض دقيقًا، المساحة، الغرف، دورات المياه، الصالات، الدور، العمر، الواجهة، عرض الشارع، المزايا، مفروش، عوائل أو عزاب، السعر، الدفعات، الصور والمخطط والفيديو، رقم ترخيص الإعلان وتاريخ انتهائه، المعلن، الحالة (مسودة، قيد المراجعة، منشور، موقوف، بِيع، أُجّر، انتهى الترخيص)، المشاهدات، التواريخ',
          'Ad number, purpose (sale, rent), type, title and description in Arabic and English, city, district, national address, map location and whether it shows exactly, area, bedrooms, bathrooms, living rooms, floor, age, facade, street width, features, furnished, families or singles, price, payments, photos, plan and video, ad licence number and end date, advertiser, status (draft, under review, live, paused, sold, rented, licence ended), views, dates'
        )
      ],
      [
        'advertisers',
        null,
        both('المعلنون', 'Advertisers'),
        both(
          'النوع (مالك، وسيط، مكتب)، الاسم، الجوال، المكتب، رقم رخصة فال وتاريخ انتهائها، موثّق عبر نفاذ (نعم أو لا، والتاريخ؛ دون حفظ رقم الهوية ظاهرًا)، أوقات الإتاحة للمعاينات، متوسط وقت الرد',
          'Type (owner, broker, office), name, mobile, office, FAL licence number and end date, verified through Nafath (yes or no, and the date; the ID number never kept in view), free hours for viewings, average reply time'
        )
      ],
      [
        'seekers',
        null,
        both('الباحثون', 'Seekers'),
        both(
          'الاسم، الجوال، اللغة، طريقة التواصل المفضّلة (اتصال أو واتساب)، العقارات المحفوظة',
          'Name, mobile, language, preferred way to be reached (call or WhatsApp), saved properties'
        )
      ],
      [
        'requests',
        null,
        both('الطلبات والمحادثات', 'Requests and conversations'),
        both(
          'رقم الطلب، الباحث، العقار، المعلن، النوع (رسالة، معاينة)، الرسائل، الحالة (جديد، تمّ الرد، معاينة محدّدة، مغلق)، التواريخ',
          'Request number, seeker, property, advertiser, type (message, viewing), messages, status (new, replied, viewing set, closed), dates'
        )
      ],
      [
        'viewings',
        'viewings',
        both('المعاينات', 'Viewings'),
        both(
          'الطلب، العقار، الباحث، المعلن، اليوم والوقت (بتوقيت الرياض)، حضوري أو فيديو، الحالة (مؤكدة، تمّت، لم يحضر، أُلغيت ومن ألغاها)، التذكيرات المرسلة',
          'Request, property, seeker, advertiser, day and time (Riyadh time), in person or video, status (confirmed, done, no-show, cancelled and by whom), reminders sent'
        )
      ],
      [
        'savedSearches',
        'savedSearches',
        both('عمليات البحث المحفوظة', 'Saved searches'),
        both(
          'الباحث، الاسم، التصفية كاملة (المكان، الغرض، النوع، السعر، الغرف، المساحة…)، تكرار التنبيه، الطريقة، العقارات التي أُرسلت من قبل، آخر إرسال',
          'Seeker, name, the full filters (place, purpose, type, price, bedrooms, area…), alert frequency, channel, properties already sent, last sent'
        )
      ],
      [
        'promotions',
        'featuredListings',
        both('التمييز والفواتير', 'Promotions and invoices'),
        both(
          'الإعلان، المدة (من، إلى)، المبلغ، الضريبة، طريقة الدفع، رقم الفاتورة ورمز QR، الحالة (مدفوع، مسترد)',
          'Listing, period (from, to), amount, VAT, payment method, invoice number and QR, status (paid, refunded)'
        )
      ]
    ],
    nav: both(
      [
        'على الموقع: الرأس فيه الشعار (إلى الرئيسية)، للبيع، للإيجار، «أعلن عن عقارك»، المحفوظات، الحساب؛ وفي التطبيق شريط سفلي: بحث، المحفوظات، طلباتي، الحساب.',
        'مسار الباحث: الرئيسية ← النتائج (قائمة أو خريطة) ← صفحة العقار ← التواصل أو حجز المعاينة ← طلباتي؛ والرجوع من صفحة العقار يعيد النتائج بتصفيتها ومكانها في الصفحة.',
        'الدخول يُطلب عند الحفظ أو التواصل أو «أعلن عن عقارك»، ثم يعود المستخدم إلى ما كان يفعله.',
        'لوحة المعلن و«أعلن عن عقارك» تظهران للمالك والوسيط من قائمة الحساب، ومراجعة الإعلانات للمشرف وحده.'
      ],
      [
        'On the website the header has the logo (to home), for sale, for rent, «List your property», saved, account; in the app a bottom bar: search, saved, my requests, account.',
        'The seeker’s path: home → results (list or map) → property page → contact or book a viewing → my requests; going back from a property page restores the results with their filters and scroll place.',
        'Sign-in is asked when saving, contacting or at «List your property», and the user then returns to what they were doing.',
        'The advertiser dashboard and «List your property» show to owners and brokers from the account menu; reviewing listings is for the admin only.'
      ]
    ),
    copy: [
      [
        'noResults',
        null,
        both(
          'لا عقارات تطابق بحثك. جرّب توسيع المنطقة أو إزالة آخر تصفية.',
          'No properties match your search. Try widening the area or removing the last filter.'
        )
      ],
      [
        'searchSaved',
        'savedSearches',
        both(
          'حُفظ بحثك «{name}». نخبرك بكل عقار جديد يطابقه.',
          'Your search «{name}» is saved. We will tell you about every new property that matches it.'
        )
      ],
      [
        'newMatches',
        'savedSearches',
        both('{count} عقارات جديدة في بحثك «{name}».', '{count} new properties in your search «{name}».')
      ],
      [
        'priceDropped',
        'favorites',
        both('انخفض سعر عقار حفظته بمقدار {amount} ريال.', 'A property you saved dropped by SAR {amount}.')
      ],
      [
        'listingGone',
        null,
        both(
          'هذا العقار لم يعد متاحًا. هذه عقارات مشابهة في الحي نفسه.',
          'This property is no longer available. Here are similar ones in the same district.'
        )
      ],
      [
        'requestSent',
        null,
        both(
          'أُرسل طلبك إلى {advertiser}. رقم الطلب {number}، وتجد الرد في «طلباتي».',
          'Your request went to {advertiser}. Request number {number}; the reply will be in «My requests».'
        )
      ],
      [
        'viewingBooked',
        'viewings',
        both(
          'حُجزت المعاينة يوم {day} الساعة {time}. يصلك العنوان الدقيق حين يؤكدها المعلن.',
          'Viewing booked for {day} at {time}. You will get the exact address when the advertiser confirms it.'
        )
      ],
      [
        'slotTaken',
        'viewings',
        both(
          'حُجز هذا الوقت للتو. اختر وقتًا آخر، وما كتبته باقٍ.',
          'This time was just booked. Pick another one; what you typed is kept.'
        )
      ],
      [
        'safety',
        null,
        both(
          'لا تحوّل أي مبلغ قبل معاينة العقار وتوقيع العقد.',
          'Do not transfer any money before viewing the property and signing the contract.'
        )
      ],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'licenceRequired',
        null,
        both(
          'أدخل رقم ترخيص الإعلان من الهيئة العامة للعقار لتنشر الإعلان.',
          'Enter the REGA ad licence number to publish the listing.'
        )
      ],
      [
        'licenceEnding',
        null,
        both(
          'ينتهي ترخيص إعلان «{title}» بعد {days} يومًا. جدّده حتى لا يختفي من البحث.',
          'The ad licence for «{title}» ends in {days} days. Renew it so it stays in search.'
        )
      ],
      [
        'draftSaved',
        null,
        both('حُفظت مسودة إعلانك. أكملها متى شئت.', 'Your listing draft is saved. Finish it whenever you like.')
      ],
      ['removed', null, both('حُذف من المحفوظات.', 'Removed from saved.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'emptySaved',
        null,
        both(
          'لم تحفظ شيئًا بعد. اضغط رمز الحفظ على أي عقار ليظهر هنا.',
          'Nothing saved yet. Tap the save mark on any property to keep it here.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'agentDashboard+listProperty': [['nav 3']],
        'saved+listProperty': [['nav 2', 'saving, contacting or at «List your property»', 'contacting']],
        'signin+saved+myRequests': [
          ['nav 0', ', account', ''],
          ['home s0', ', account', '']
        ],
        saved: [
          ['nav 0', ', saved', ''],
          ['home s0', ', saved', ''],
          ['nav 2', 'saving, contacting or at', 'contacting or at'],
          ['results s4', ', a save mark', ''],
          ['results s6'],
          [
            'results t1',
            ', «Remove the last filter» and «Save the search» to hear of new ones',
            ' and «Remove the last filter»'
          ],
          ['property s7', ', save', ''],
          ['signin a0', '(saving or a request)', '(a request)'],
          ['copy searchSaved'],
          ['copy newMatches'],
          ['copy priceDropped'],
          ['copy removed'],
          ['copy emptySaved']
        ],
        myRequests: [
          ['nav 0', ', my requests', ''],
          ['home s0', ', my requests', ''],
          ['nav 1', ' → my requests', ''],
          ['contact t2', '«My requests» and ', '']
        ],
        listProperty: [
          ['nav 0', ', «List your property»', ''],
          ['home s0', ', «List your property»', ''],
          ['nav 2', 'saving, contacting or at «List your property»', 'saving or contacting'],
          ['nav 3', 'The advertiser dashboard and «List your property» show', 'The advertiser dashboard shows'],
          ['home s5'],
          ['signin a1']
        ],
        signin: [
          ['nav 2'],
          ['saved t1', ', with a «Sign in to keep them in your account and get alerts» line', ''],
          ['saved a0']
        ],
        agentDashboard: [
          ['nav 3', 'The advertiser dashboard and «List your property» show', '«List your property» shows']
        ]
      }
    }
  };
});
