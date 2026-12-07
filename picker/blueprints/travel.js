/*
 * Travel and bookings (catalog plan, phase 2, 2026-12-07): a phone app that books flights and hotels. Its users,
 * screens, features, data, navigation and ready texts; js/core/blueprints.js holds its name and project types and
 * loads this file when the domain is chosen. The example is scenes/travel.js (its visit() opens each screen it draws).
 * Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'travel',
    summary: both(
      'تطبيق جوال يبحث فيه المسافر عن رحلات الطيران والفنادق ويحجزها ويدفع، ثم يتابع رحلاته ويسجّل وصوله ويحمل بطاقة الصعود في جواله.',
      'A phone app where travellers search, book and pay for flights and hotels, then follow their trips, check in and carry the boarding pass on the phone.'
    ),
    users: [
      [
        'guest',
        both('زائر', 'Guest'),
        both(
          'يبحث ويقارن الأسعار ويحفظ دون حساب، ويُطلب منه الدخول عند الدفع.',
          'Searches, compares prices and saves without an account; is asked to sign in at payment.'
        )
      ],
      [
        'member',
        both('مسافر بحساب', 'Member'),
        both(
          'يحجز ويدفع، ويتابع رحلاته ويسجّل وصوله، ويحفظ بيانات المسافرين معه.',
          'Books and pays, follows their trips and checks in, and keeps the details of the people who travel with them.'
        )
      ],
      [
        'support',
        both('خدمة العملاء', 'Support'),
        both(
          'يفتح الحجز برقمه لتغييره أو استرداده، من لوحة خارج التطبيق.',
          'Opens a booking by its reference to change or refund it, from a back office outside the app.'
        )
      ]
    ],
    screens: [
      screen('search', {
        required: true,
        preview: 'travel',
        name: both('البحث عن رحلة أو فندق', 'Search flights and hotels'),
        purpose: both(
          'يبدأ منها كل حجز: الوجهة والتواريخ والمسافرون في أقل عدد من اللمسات.',
          'Where every booking starts: the destination, the dates and the travellers in the fewest taps.'
        ),
        sections: both(
          [
            'تبديل بين الطيران والفنادق',
            'من وإلى بمفتاح للتبديل بينهما، وبحث عن مدينة أو مطار بالاسم أو الرمز (RUH)',
            'التواريخ: ذهاب وعودة أو ذهاب فقط، في تقويم يختار المدة',
            'المسافرون (بالغون وأطفال) والدرجة، وللفنادق الضيوف والغرف',
            '«ابحث»',
            'وجهات رائجة بسعر يبدأ من',
            'عروض اليوم'
          ],
          [
            'A switch between flights and hotels',
            'From and to with a key that swaps them, and a city or airport search by name or code (RUH)',
            'Dates: round trip or one way, in a calendar that picks the range',
            'Travellers (adults and children) and cabin; for hotels, guests and rooms',
            '«Search»',
            'Popular destinations with a «from» price',
            'Today’s deals'
          ]
        ),
        states: both(
          [
            ['لا مدينة', 'سطر «لا نتائج» تحت حقل البحث عن المدن، وما كُتب باقٍ.'],
            ['نفس المدينة', 'لا تُقبل مدينة الوصول إن كانت مدينة المغادرة نفسها، والخطأ عند حقل «إلى».'],
            ['الحد الأعلى', 'زر الزيادة يتعطّل عند أقصى عدد للمسافرين، ويظهر سطر يذكر الحد.']
          ],
          [
            ['No city', 'A «No results» line under the city search; what was typed stays.'],
            ['Same city', 'The arrival city is refused when it is the departure city, with the error at «To».'],
            [
              'Upper limit',
              'The plus key is disabled at the most travellers allowed, with a line that names the limit.'
            ]
          ]
        ),
        acceptance: both(
          ['لا يُختار يوم مضى، ولا يوم عودة قبل يوم الذهاب.', 'آخر بحث يبقى في الحقول عند فتح التطبيق مرة أخرى.'],
          [
            'A past day cannot be picked, nor a return day before the departure day.',
            'The last search stays in the fields when the app is opened again.'
          ]
        )
      }),
      screen('results', {
        required: true,
        preview: 'travel',
        name: both('نتائج الرحلات والفنادق', 'Flight and hotel results'),
        purpose: both(
          'يقارن فيها المسافر الخيارات بالسعر والوقت ويختار واحدًا.',
          'Where the traveller compares the options by price and time and picks one.'
        ),
        sections: both(
          [
            'المسار والتواريخ وعدد المسافرين في الرأس، ولمسها يعيد إلى البحث',
            'الترتيب: الأفضل، الأرخص، الأسرع (وللفنادق: الأنسب، الأقل سعرًا، الأعلى تقييمًا)',
            'الفلاتر في نافذة سفلية: التوقفات، شركات الطيران، وقت الإقلاع، وعدد النتائج على زر «اعرض»',
            'بطاقة الرحلة: الشركة، الإقلاع والوصول، المدة، مباشرة أو بتوقف، السعر للمسافر، وسم «الأرخص» و«الأسرع»',
            'بطاقة الفندق: الصورة، النجوم، التقييم، البعد عن المركز، سعر الليلة، القلب',
            'جرس لمراقبة سعر المسار'
          ],
          [
            'The route, dates and travellers in the header; tapping them goes back to the search',
            'Sort: best, cheapest, fastest (for hotels: best match, lowest price, top rated)',
            'Filters in a bottom sheet: stops, airlines, take-off time, with the result count on the «Show» key',
            'Flight card: airline, take-off and landing, duration, direct or with a stop, price per traveller, «Cheapest» and «Fastest» tags',
            'Hotel card: picture, stars, rating, distance from the centre, price a night, heart',
            'A bell to watch the route’s price'
          ]
        ),
        states: both(
          [
            ['تحميل', 'سطر «نبحث عن أفضل الأسعار…» وهياكل بمقاس البطاقة.'],
            ['لا نتائج', 'رسالة الفراغ مع «امسح الفلاتر».'],
            ['انقطاع', 'رسالة انقطاع الاتصال مع «أعد المحاولة»، والبحث باقٍ.']
          ],
          [
            ['Loading', 'A «Finding the best prices…» line and skeletons the size of the card.'],
            ['No results', 'The empty message with «Clear filters».'],
            ['Offline', 'The offline message with «Try again»; the search stays.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الترتيب أو الفلاتر يحدّث القائمة والعدد دون بحث جديد.',
            'كل سعر يقول صراحة: للمسافر أو لليلة، ذهابًا أو ذهابًا وعودة، شامل الضرائب.'
          ],
          [
            'Changing the sort or the filters updates the list and the count without a new search.',
            'Every price says plainly: per traveller or per night, one way or round trip, taxes included.'
          ]
        )
      }),
      screen('flightDetail', {
        required: true,
        preview: 'travel',
        name: both('تفاصيل الرحلة والسعر', 'Flight details and fare'),
        purpose: both(
          'يعرف المسافر ما يشتريه بالضبط: المسار والأمتعة وشروط التغيير والاسترداد.',
          'The traveller knows exactly what they buy: the legs, the baggage and the change and refund rules.'
        ),
        sections: both(
          [
            'الذهاب والعودة على خط زمني: المطارات، الأوقات، المدة، رقم الرحلة، الطائرة',
            'التوقف: مدته ومدينته',
            'الأمتعة: حقيبة اليد والأمتعة المشحونة بالوزن',
            'الأسعار للاختيار (أساسي، مرن، بلس) وما يشمله كل منها: الحقائب، التغيير، الاسترداد',
            'المجموع لعدد المسافرين و«اختر المقعد»'
          ],
          [
            'Outbound and return on a timeline: airports, times, duration, flight number, aircraft',
            'The stop: how long and where',
            'Baggage: cabin bag and checked bags, by weight',
            'Fares to choose (basic, flexible, plus) and what each includes: bags, changes, refund',
            'The total for the travellers and «Choose a seat»'
          ]
        ),
        states: both(
          [
            ['تغيّر السعر', 'السعر الجديد يظهر مع تنبيه قبل المتابعة، لا بعد الدفع.'],
            ['نفد السعر', 'رسالة واضحة ورجوع إلى النتائج.']
          ],
          [
            ['Price changed', 'The new price shows with a notice before going on, not after paying.'],
            ['Fare gone', 'A clear message and a way back to the results.']
          ]
        ),
        acceptance: both(
          [
            'شروط التغيير والاسترداد لكل سعر ظاهرة في هذه الشاشة قبل الدفع.',
            'الأوقات بتوقيت المطار المحلي، ويُكتب «في اليوم التالي» إن كان الوصول في يوم آخر.'
          ],
          [
            'The change and refund rules of each fare show on this screen, before payment.',
            'Times are the airport’s local time, with «next day» when the landing is on another day.'
          ]
        )
      }),
      screen('seats', {
        preview: 'travel',
        name: both('اختيار المقعد', 'Seat selection'),
        purpose: both(
          'يختار كل مسافر مقعده من خريطة الطائرة، أو يتركه دون اختيار.',
          'Each traveller picks a seat on the aircraft map, or leaves it for later.'
        ),
        sections: both(
          [
            'مفتاح الألوان: متاح، محجوز، اختيارك، مساحة أوسع',
            'خريطة المقاعد: الصفوف والحروف والممر ومخرج الطوارئ',
            'المسافر الذي يختار الآن، والمقعد الذي اختاره',
            'سعر المقاعد ذات المساحة الأوسع',
            '«تابع» أو «تابع دون مقعد»'
          ],
          [
            'A legend: available, taken, yours, extra legroom',
            'The seat map: rows, letters, aisle and exit row',
            'The traveller choosing now, and the seat they chose',
            'The price of the extra-legroom seats',
            '«Continue» or «Continue without a seat»'
          ]
        ),
        states: both(
          [
            ['محجوز', 'المقعد المحجوز معطّل لا يُختار، ويُقرأ «محجوز» لقارئ الشاشة.'],
            ['دون مقعد', 'يكمل المسافر، ويُخصَّص له مقعد مجاني عند تسجيل الوصول.']
          ],
          [
            ['Taken', 'A taken seat is disabled, and a screen reader says «taken».'],
            ['No seat', 'The traveller goes on, and gets a free seat at check-in.']
          ]
        ),
        acceptance: both(
          [
            'لا يأخذ مسافران المقعد نفسه، ولا تزيد المقاعد المختارة على عدد المسافرين.',
            'لكل مقعد اسم مثل «المقعد 14C، متاح»، والخريطة تعمل بلوحة المفاتيح.'
          ],
          [
            'Two travellers never get the same seat, and no more seats are chosen than travellers.',
            'Each seat has a name like «Seat 14C, available», and the map works with a keyboard.'
          ]
        )
      }),
      screen('hotelDetail', {
        preview: 'travel',
        name: both('صفحة الفندق والغرف', 'Hotel page and rooms'),
        purpose: both(
          'يقنع بالفندق ويجعل اختيار الغرفة وسعرها الكامل واضحًا.',
          'Makes the case for the hotel and makes the room and its full price clear.'
        ),
        sections: both(
          [
            'صور تُقلَّب بالسحب أو بالمفاتيح',
            'الاسم والنجوم والتقييم وعدد المراجعات والقلب',
            'المرافق: واي فاي، مسبح، إفطار، موقف، نادٍ رياضي',
            'الغرف: السعر لليلة، المساحة، الإفطار، الإلغاء المجاني أو غير المسترد، «اختر»',
            'الموقع على الخريطة و«انسخ العنوان»',
            'شريط سفلي: المجموع لعدد الليالي و«احجز»'
          ],
          [
            'Photos that turn with a swipe or with keys',
            'Name, stars, rating, number of reviews and the heart',
            'Amenities: Wi-Fi, pool, breakfast, parking, gym',
            'Rooms: price a night, size, breakfast, free cancellation or non-refundable, «Select»',
            'The location on a map and «Copy address»',
            'A bottom bar: the total for the nights and «Book»'
          ]
        ),
        states: both(
          [
            ['لم تُختر غرفة', 'زر «احجز» معطّل وبجانبه «اختر غرفة لترى المجموع».'],
            ['لا غرف', 'إن لم تبق غرف في هذه التواريخ تظهر رسالة مع «غيّر التواريخ».']
          ],
          [
            ['No room chosen', '«Book» is disabled, with «Choose a room to see the total» beside it.'],
            ['No rooms', 'When no room is left on these dates, a message with «Change dates».']
          ]
        ),
        acceptance: both(
          ['المجموع = سعر الليلة × عدد الليالي × عدد الغرف، شامل الضريبة.', 'شرط الإلغاء لكل غرفة ظاهر قبل الحجز.'],
          [
            'The total = the price a night × the nights × the rooms, taxes included.',
            'Each room’s cancellation rule shows before booking.'
          ]
        )
      }),
      screen('travellers', {
        required: true,
        preview: 'travel',
        name: both('بيانات المسافرين', 'Traveller details'),
        purpose: both(
          'يأخذ أسماء المسافرين ووثائقهم كما تطلبها شركة الطيران، دون أخطاء تمنع السفر.',
          'Takes the travellers’ names and documents as the airline needs them, without mistakes that stop the trip.'
        ),
        sections: both(
          [
            '«املأ ببياناتي» واختيار مسافر محفوظ',
            'لكل مسافر: بالغ أو طفل، اللقب، الاسم الأول واسم العائلة كما في الجواز',
            'للرحلة الداخلية: رقم الهوية أو الإقامة',
            'للرحلة الدولية: رقم الجواز والجنسية وتاريخ الميلاد وتاريخ انتهاء الجواز',
            'التواصل: البريد والجوال لإرسال التذكرة والتنبيهات',
            'شريط سفلي: المجموع و«تابع إلى الدفع»'
          ],
          [
            '«Fill with my details» and picking a saved traveller',
            'For each traveller: adult or child, title, first and last name as in the passport',
            'For a domestic flight: national ID or iqama number',
            'For an international flight: passport number, nationality, date of birth and passport expiry',
            'Contact: email and mobile, for the ticket and the alerts',
            'A bottom bar: the total and «Continue to payment»'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل، وينتقل التركيز إلى أول خطأ.'],
            ['جواز ينتهي قريبًا', 'تنبيه إن كان الجواز ينتهي قبل 6 أشهر من يوم العودة.']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Passport ending soon', 'A warning when the passport ends less than 6 months after the return day.']
          ]
        ),
        acceptance: both(
          [
            'الاسم يُقبل بالحروف اللاتينية كما في الجواز، والجوال بصيغة 05xxxxxxxx أو +9665xxxxxxxx.',
            'الرحلة الداخلية تطلب الهوية أو الإقامة، والدولية تطلب الجواز وتاريخ انتهائه.'
          ],
          [
            'Names are taken in Latin letters as in the passport, and the mobile as 05xxxxxxxx or +9665xxxxxxxx.',
            'A domestic flight asks for the ID or iqama; an international one for the passport and its expiry.'
          ]
        )
      }),
      screen('payment', {
        required: true,
        preview: 'travel',
        name: both('الدفع', 'Payment'),
        purpose: both(
          'يدفع المسافر المبلغ الذي رآه بالضبط، بطريقة يعرفها، ومرة واحدة.',
          'The traveller pays exactly the amount they saw, in a way they know, and only once.'
        ),
        sections: both(
          [
            'طرق الدفع: مدى، فيزا وماستركارد، Apple Pay، STC Pay، والتقسيط إن كان مفعّلًا',
            'ملخص السعر: السعر × المسافرين، المقاعد، الضرائب والرسوم، المجموع',
            'مدة حجز السعر بعدّاد (مثل 15 دقيقة)',
            'زر «ادفع» يحمل المبلغ',
            'سطر الأمان: الدفع مشفّر ولا تُحفظ بيانات البطاقة'
          ],
          [
            'Ways to pay: mada, Visa and Mastercard, Apple Pay, STC Pay, and instalments when on',
            'Price summary: price × travellers, seats, taxes and fees, total',
            'How long the price is held, with a countdown (such as 15 minutes)',
            'A «Pay» key that carries the amount',
            'A safety line: payment is encrypted and card details are not kept'
          ]
        ),
        states: both(
          [
            ['جارٍ الدفع', 'الزر مشغول، ولا يُرسل الدفع مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة، والطريقة والبيانات باقية لإعادة المحاولة.'],
            ['انتهت المدة', 'يُعاد التحقق من السعر، ويظهر الجديد قبل أي دفع.']
          ],
          [
            ['Paying', 'The key is busy, and the payment is never sent twice.'],
            ['Payment declined', 'A clear message; the way to pay and the details stay for another try.'],
            ['Time is up', 'The price is checked again, and any new price shows before paying.']
          ]
        ),
        acceptance: both(
          ['الضغط مرتين على «ادفع» يُنشئ حجزًا واحدًا ودفعة واحدة.', 'المبلغ على زر الدفع هو المجموع نفسه في الملخص.'],
          [
            'Pressing «Pay» twice makes one booking and one charge.',
            'The amount on the pay key is the summary’s total.'
          ]
        )
      }),
      screen('confirmation', {
        required: true,
        preview: 'travel',
        name: both('تأكيد الحجز والتذكرة', 'Booking confirmed and ticket'),
        purpose: both(
          'يطمئن المسافر أن حجزه تم، ويعطيه رقمه وتذكرته أو قسيمة الفندق.',
          'Reassures the traveller that the booking is made, with its reference and the ticket or hotel voucher.'
        ),
        sections: both(
          [
            'علامة التأكيد والبريد الذي أُرسلت إليه التفاصيل',
            'رقم الحجز بخط واضح يُنسخ بلمسة',
            'بطاقة الصعود أو التذكرة الإلكترونية برمز QR، أو قسيمة الفندق',
            '«أضف إلى المحفظة»',
            'الفاتورة الضريبية المبسطة برمز QR',
            '«اعرض رحلاتي» و«تم»'
          ],
          [
            'The confirmed mark and the email the details went to',
            'The booking reference in clear type, copied with one tap',
            'The boarding pass or e-ticket with a QR code, or the hotel voucher',
            '«Add to wallet»',
            'The simplified tax invoice with a QR code',
            '«View my trips» and «Done»'
          ]
        ),
        states: both(
          [['التذكرة قيد الإصدار', 'يظهر «حجزك مؤكد، والتذكرة تصلك خلال دقائق» حتى تصدر.']],
          [
            [
              'Ticket on its way',
              '«Your booking is confirmed; the ticket comes within minutes» shows until it is issued.'
            ]
          ]
        ),
        acceptance: both(
          [
            'لا رجوع من هذه الشاشة إلى الدفع، والحجز يظهر فورًا في «رحلاتي».',
            'التذكرة ورقم الحجز يُفتحان دون اتصال بالإنترنت.'
          ],
          [
            'There is no way back from here to the payment, and the booking shows at once in «My trips».',
            'The ticket and the reference open without an internet connection.'
          ]
        )
      }),
      screen('myTrips', {
        preview: 'travel',
        name: both('رحلاتي وتسجيل الوصول', 'My trips and check-in'),
        purpose: both(
          'يتابع المسافر حجوزاته، ويسجّل وصوله، ويغيّر أو يلغي دون اتصال بخدمة العملاء.',
          'The traveller follows the bookings, checks in, and changes or cancels without calling support.'
        ),
        sections: both(
          [
            'القادمة والسابقة',
            'بطاقة الحجز: المسار أو الفندق، التاريخ، الحالة (مؤكدة، تسجيل الوصول متاح، جاهز للصعود، مكتملة، ملغاة)',
            'تفاصيل الحجز: عدّاد حتى الإقلاع، الرحلة، المقاعد، المسافرون، المدفوع',
            'تسجيل الوصول بخطوتين: من سيسافر، ثم الإقرار بقواعد الأمتعة',
            'بطاقة الصعود بعد تسجيل الوصول',
            'تغيير الحجز أو إلغاؤه، و«احجز مرة أخرى» للرحلات السابقة'
          ],
          [
            'Upcoming and past',
            'Booking card: route or hotel, date, status (confirmed, check-in open, ready to board, completed, cancelled)',
            'Booking details: a countdown to take-off, the flight, seats, travellers, amount paid',
            'Check-in in two steps: who travels, then agreeing to the baggage rules',
            'The boarding pass once checked in',
            'Changing or cancelling a booking, and «Book again» for past trips'
          ]
        ),
        states: both(
          [
            ['لا رحلات', 'رسالة الفراغ مع «استكشف الوجهات».'],
            ['غير مسجّل', '«سجّل الدخول لترى رحلاتك» مع زر الدخول.'],
            ['دون اتصال', 'آخر نسخة محفوظة مع وقت تحديثها، وبطاقات الصعود تعمل.']
          ],
          [
            ['No trips', 'The empty message with «Explore destinations».'],
            ['Signed out', '«Sign in to see your trips» with the sign-in key.'],
            ['Offline', 'The last saved copy with its time, and the boarding passes still work.']
          ]
        ),
        acceptance: both(
          [
            'الإلغاء يمر بتأكيد يذكر المبلغ المسترد ومدته قبل التنفيذ.',
            'كل حالة لها لون حالة من الهوية ونص، لا لون وحده.'
          ],
          [
            'Cancelling goes through a confirmation that names the refund and how long it takes.',
            'Each status has a status color from the identity and a word, never color alone.'
          ]
        )
      }),
      screen('saved', {
        preview: 'travel',
        name: both('المحفوظة وتنبيهات الأسعار', 'Saved and price alerts'),
        purpose: both(
          'يرجع فيها المسافر إلى الفنادق التي أعجبته وإلى المسارات التي يراقب سعرها.',
          'Where the traveller comes back to the hotels they liked and the routes whose price they watch.'
        ),
        sections: both(
          [
            'الفنادق وتنبيهات الأسعار',
            'بطاقات الفنادق المحفوظة مع القلب للإزالة',
            'تنبيه لكل مسار: أقل سعر الآن، وكم انخفض، ومفتاح تشغيل',
            'لمس التنبيه يفتح نتائج المسار'
          ],
          [
            'Hotels and price alerts',
            'Cards of the saved hotels, with the heart to remove one',
            'An alert per route: the lowest price now, how much it dropped, and an on switch',
            'Tapping an alert opens the route’s results'
          ]
        ),
        states: both(
          [
            ['لا فنادق', 'رسالة الفراغ مع شرح زر القلب.'],
            ['لا تنبيهات', 'رسالة الفراغ مع شرح جرس النتائج.']
          ],
          [
            ['No hotels', 'The empty message, explaining the heart key.'],
            ['No alerts', 'The empty message, explaining the bell on the results.']
          ]
        ),
        acceptance: both(
          [
            'إيقاف التنبيه بالمفتاح يوقف إشعاراته فورًا ويبقى المسار في القائمة.',
            'إزالة فندق تظهر رسالة قصيرة مع «تراجع»، ويعود القلب فارغًا في كل مكان.'
          ],
          [
            'Turning an alert off stops its notifications at once, and the route stays in the list.',
            'Removing a hotel shows a short message with «Undo», and its heart is empty everywhere.'
          ]
        )
      }),
      screen('account', {
        preview: 'account-mobile',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول وحسابي', 'Sign in and account'),
        purpose: both(
          'يدخل المسافر دون أن يضيع بحثه، ويضبط عملته ولغته وإشعاراته.',
          'The traveller signs in without losing the search, and sets the currency, language and notifications.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (رمز للجوال، كلمة مرور، أو رابط)',
            'إنشاء حساب',
            'الحساب: الاسم والعضوية والنقاط',
            'المسافرون المحفوظون ووثائقهم',
            'العملة ولغة التطبيق',
            'الإشعارات: انخفاض الأسعار، تحديثات الرحلة (البوابة والموعد)، العروض',
            'تسجيل الخروج بعد تأكيد'
          ],
          [
            'Sign in the identity’s way (a code to the phone, a password, or a link)',
            'Sign up',
            'The account: name, membership and points',
            'Saved travellers and their documents',
            'Currency and the app’s language',
            'Notifications: price drops, trip updates (gate and time), offers',
            'Signing out after a confirmation'
          ]
        ),
        states: both(
          [
            ['خطأ', 'رسالة واحدة لا تكشف أيهما الخطأ: الحساب أم كلمة المرور.'],
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، وإعادة الإرسال بعد عدّاد.']
          ],
          [
            ['Error', 'One message that does not say which was wrong: the account or the password.'],
            ['Code', 'Six boxes; pasting fills them; resend after a countdown.']
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول يعود المسافر إلى الخطوة التي كان فيها، وبحثه واختياراته كما هي.',
            'تغيير العملة يغيّر الأسعار في كل الشاشات، ويبقى الدفع بالريال.'
          ],
          [
            'After signing in the traveller returns to the step they were on, with the search and choices as they were.',
            'Changing the currency changes the prices on every screen; payment stays in riyals.'
          ]
        )
      })
    ],
    features: [
      [
        'priceCalendar',
        true,
        both('أسعار التقويم', 'Fares in the calendar'),
        both(
          'تحت كل يوم في تقويم التواريخ أقل سعر للمسافر، ويُميَّز اليوم الأرخص.',
          'Under each day of the date calendar, the lowest fare per traveller; the cheapest day is marked.'
        )
      ],
      [
        'seatSelection',
        true,
        both('اختيار المقعد', 'Seat selection'),
        both(
          'خريطة مقاعد بعد اختيار السعر، والمقاعد ذات المساحة الأوسع بسعر إضافي.',
          'A seat map after the fare is chosen; extra-legroom seats cost more.'
        )
      ],
      [
        'savedTravellers',
        true,
        both('المسافرون المحفوظون', 'Saved travellers'),
        both(
          '«املأ ببياناتي» واختيار مسافر محفوظ، ورقم الجواز أو الهوية يُعرض بآخر 4 أرقام فقط.',
          '«Fill with my details» and picking a saved traveller; passport and ID numbers show only their last 4 digits.'
        )
      ],
      [
        'onlineCheckin',
        true,
        both('تسجيل الوصول وبطاقة الصعود', 'Check-in and boarding pass'),
        both(
          'تسجيل الوصول من التطبيق بين 24 ساعة وساعة قبل الإقلاع، وبطاقة صعود برمز QR تُضاف إلى المحفظة.',
          'Check in from the app between 24 hours and 1 hour before take-off; a boarding pass with a QR code that goes into the wallet.'
        )
      ],
      [
        'priceAlerts',
        true,
        both('تنبيهات الأسعار', 'Price alerts'),
        both(
          'جرس في النتائج يراقب سعر المسار، وإشعار حين ينخفض أقل سعر، والقائمة في «المحفوظة».',
          'A bell on the results watches a route; a notification when its lowest fare drops; the list is in «Saved».'
        )
      ],
      [
        'savedHotels',
        true,
        both('الفنادق المحفوظة', 'Saved hotels'),
        both('زر قلب على بطاقة الفندق وصفحته.', 'A heart key on the hotel card and the hotel page.')
      ],
      [
        'vat',
        true,
        both('الضريبة والفاتورة', 'VAT and invoice'),
        both(
          'الأسعار شاملة الضرائب، وضريبة 15% على الفنادق والرحلات الداخلية (الدولية معفاة)، وفاتورة ضريبية مبسطة برمز QR في التأكيد و«رحلاتي».',
          'Prices include taxes; 15% VAT on hotels and domestic flights (international ones are zero-rated); a simplified tax invoice with a QR code in the confirmation and «My trips».'
        )
      ],
      [
        'currency',
        true,
        both('عملة العرض', 'Display currency'),
        both(
          'الأسعار بالريال أو الدرهم أو الدولار من الحساب، والدفع بالريال دائمًا.',
          'Prices in riyals, dirhams or dollars, set in the account; payment is always in riyals.'
        )
      ],
      [
        'instalments',
        false,
        both('التقسيط', 'Instalments'),
        both(
          'تابي أو تمارا في الدفع: أربع دفعات بلا فوائد، مع مبلغ كل دفعة، فوق حدّ أدنى للحجز.',
          'Tabby or Tamara at payment: four interest-free parts, showing each part’s amount, above a minimum booking.'
        )
      ],
      [
        'hijri',
        false,
        both('التاريخ الهجري', 'Hijri dates'),
        both(
          'التاريخ الهجري بجانب الميلادي في التقويم والتذكرة و«رحلاتي»، لرحلات العمرة والحج.',
          'The Hijri date beside the Gregorian one in the calendar, the ticket and «My trips», for Umrah and Hajj trips.'
        )
      ]
    ],
    data: [
      [
        'accounts',
        null,
        both('الحسابات', 'Accounts'),
        both(
          'الاسم، الجوال، البريد، العملة، اللغة، مفاتيح الإشعارات، النقاط',
          'Name, mobile, email, currency, language, notification switches, points'
        )
      ],
      [
        'travellers',
        'savedTravellers',
        both('المسافرون المحفوظون', 'Saved travellers'),
        both(
          'الحساب، اللقب، الاسم الأول واسم العائلة كما في الجواز، تاريخ الميلاد، الجنسية، رقم الجواز وتاريخ انتهائه، رقم الهوية أو الإقامة (مشفّرة)',
          'Account, title, first and last name as in the passport, date of birth, nationality, passport number and expiry, national ID or iqama number (encrypted)'
        )
      ],
      [
        'bookings',
        null,
        both('الحجوزات', 'Bookings'),
        both(
          'رقم الحجز، الحساب، النوع (رحلة أو فندق)، الحالة (مؤكد، سُجّل الوصول، مكتمل، ملغى)، الرحلات (الشركة، الرقم، المطارات، الأوقات)، السعر المختار، المقاعد، المسافرون، الفندق والغرفة والليالي، السعر والمقاعد والضرائب والإجمالي، رقم الفاتورة، التواريخ',
          'Reference, account, kind (flight or hotel), status (confirmed, checked in, completed, cancelled), flights (airline, number, airports, times), chosen fare, seats, travellers, hotel, room and nights, fare, seats, taxes and total, invoice number, dates'
        )
      ],
      [
        'payments',
        null,
        both('المدفوعات', 'Payments'),
        both(
          'الحجز، الطريقة (مدى، بطاقة، Apple Pay، STC Pay، تقسيط)، المبلغ، الحالة، مرجع بوابة الدفع، المبلغ المسترد وتاريخه',
          'Booking, method (mada, card, Apple Pay, STC Pay, instalments), amount, status, payment gateway reference, refund amount and date'
        )
      ],
      [
        'savedHotels',
        'savedHotels',
        both('الفنادق المحفوظة', 'Saved hotels'),
        both('الحساب، الفندق، تاريخ الحفظ', 'Account, hotel, date saved')
      ],
      [
        'priceAlerts',
        'priceAlerts',
        both('تنبيهات الأسعار', 'Price alerts'),
        both(
          'الحساب، من، إلى، أقل سعر رُئي، مفعّل أو موقوف، آخر إشعار',
          'Account, from, to, lowest price seen, on or off, last notification'
        )
      ]
    ],
    nav: both(
      [
        'شريط سفلي بأربعة تبويبات: استكشف، رحلاتي، المحفوظة، حسابي؛ ولكل تبويب شاشاته التي يُرجع منها بزر «رجوع».',
        'مسار الطيران: البحث ← النتائج ← تفاصيل الرحلة ← المقعد ← المسافرون ← الدفع (نافذة سفلية) ← التأكيد ← رحلاتي.',
        'مسار الفنادق: البحث ← نتائج الفنادق ← صفحة الفندق ← الدفع ← التأكيد ← رحلاتي.',
        'الدخول يُطلب عند الدفع وفي «رحلاتي» و«المحفوظة»، ثم يعود المسافر إلى حيث كان.',
        'التأكيد لا يرجع إلى الدفع: فيه «تم» إلى الاستكشاف و«اعرض رحلاتي» فقط.'
      ],
      [
        'A bottom bar with four tabs: Explore, Trips, Saved, Account; each tab keeps its own screens, left with «Back».',
        'The flight path: search → results → flight details → seat → travellers → payment (a bottom sheet) → confirmation → my trips.',
        'The hotel path: search → hotel results → hotel page → payment → confirmation → my trips.',
        'Sign-in is asked at payment and in «Trips» and «Saved»; then the traveller returns to where they were.',
        'The confirmation does not go back to payment: it has only «Done» (to Explore) and «View my trips».'
      ]
    ),
    copy: [
      [
        'noCity',
        null,
        both(
          'لا نتائج لـ «{q}». جرّب اسم مدينة أو رمز مطار.',
          'No results for «{q}». Try a city name or an airport code.'
        )
      ],
      [
        'noFlights',
        null,
        both(
          'لا رحلات تطابق الفلاتر. خفّف الفلاتر لترى رحلات أكثر.',
          'No flights match these filters. Loosen them to see more flights.'
        )
      ],
      [
        'priceChanged',
        null,
        both(
          'تغيّر السعر من {old} إلى {new}. تابع بالسعر الجديد أو ارجع إلى النتائج.',
          'The price changed from {old} to {new}. Go on at the new price or go back to the results.'
        )
      ],
      [
        'fareGone',
        null,
        both('نفد هذا السعر. اختر رحلة أخرى من النتائج.', 'This fare is gone. Choose another flight.')
      ],
      [
        'passportName',
        null,
        both('اكتب الاسم بالحروف اللاتينية كما في جواز السفر.', 'Write the name in Latin letters, as in the passport.')
      ],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع، ولم يُخصم شيء. تأكد من البطاقة أو جرّب طريقة أخرى.',
          'The payment did not go through and nothing was charged. Check the card or try another way.'
        )
      ],
      [
        'timeUp',
        null,
        both(
          'انتهت مدة حجز السعر. نتحقق من السعر مرة أخرى.',
          'The price hold has ended. We are checking the price again.'
        )
      ],
      ['booked', null, both('تم تأكيد حجزك. رقم الحجز {ref}.', 'Your booking is confirmed. Booking reference {ref}.')],
      [
        'noTrips',
        null,
        both(
          'لا رحلات قادمة. ابحث عن وجهتك القادمة واحجزها في دقائق.',
          'No upcoming trips. Find your next destination and book it in minutes.'
        )
      ],
      [
        'cancelAsk',
        null,
        both(
          'إلغاء الحجز؟ نعيد {p} إلى طريقة الدفع خلال {d} أيام عمل.',
          'Cancel the booking? We return {p} to the way you paid within {d} working days.'
        )
      ],
      [
        'offline',
        null,
        both(
          'لا اتصال. رحلاتك وبطاقات الصعود محفوظة على جهازك.',
          'You are offline. Your trips and boarding passes are kept on this phone.'
        )
      ],
      [
        'checkedIn',
        'onlineCheckin',
        both('تم تسجيل وصولك، وبطاقة الصعود جاهزة.', 'You are checked in, and your boarding pass is ready.')
      ],
      ['priceDrop', 'priceAlerts', both('انخفض السعر: {route} الآن من {p}.', 'Price drop: {route} now from {p}.')],
      [
        'emptySaved',
        'savedHotels',
        both(
          'لا فنادق محفوظة. اضغط القلب على أي فندق ليظهر هنا.',
          'No saved hotels. Tap the heart on any hotel to keep it here.'
        )
      ],
      ['unsaved', 'savedHotels', both('أُزيل الفندق من المحفوظة.', 'Hotel removed from Saved.')],
      ['undo', null, both('تراجع', 'Undo')]
    ]
  };
});
