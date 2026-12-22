/*
 * Pattern «Article» (catalog plan, phase 3, batch 5, 2026-12-08): writing that is read from top to bottom: a news
 * article, a studio's case study, a company's or a portfolio's journal (its list of articles, and the article page
 * the read form draws). Three forms: a reading page, a case study, the articles list. Each form is its markup (a tree
 * that js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
 * screens first; the second layout starts at 768px. Pictures are tinted blocks in the identity's colours that stand
 * for the photographs, each with what it shows as its name.
 * Browser: registers on window.Hawiya.patterns; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/patterns.js'));
  else root.Hawiya.patterns.register(factory(root.Hawiya.patterns));
})(typeof self !== 'undefined' ? self : this, function (pt) {
  'use strict';

  var both = pt.both;
  var h = pt.tag;

  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // A picture: a block in one of six tints (gradients of the identity's colours), named by what it shows.
  function pic(c, tint, label) {
    return h('div.' + c + '-pic.' + c + '-t' + tint, { role: 'img', 'aria-label': label });
  }
  function tintCss(c) {
    var ground =
      'linear-gradient(170deg, transparent 64%, color-mix(in srgb, var(--color-neutral-950) 18%, transparent) 64%)';
    var T = [
      ground + ', linear-gradient(150deg, var(--color-primary-200), var(--color-primary-600))',
      'linear-gradient(160deg, var(--color-secondary-100), var(--color-secondary-500))',
      ground + ', linear-gradient(135deg, var(--color-neutral-200), var(--color-neutral-500))',
      'linear-gradient(200deg, var(--color-primary-100), var(--color-secondary-300))',
      ground + ', linear-gradient(140deg, var(--color-secondary-500), var(--color-primary-900))',
      'linear-gradient(120deg, var(--color-neutral-500), var(--color-neutral-900))'
    ];
    return T.map(function (bg, i) {
      return '.' + c + '-t' + (i + 1) + ' { background: ' + bg + '; }\n';
    }).join('');
  }
  function chipCss(c) {
    return (
      '.' +
      c +
      '-chip { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n'
    );
  }

  /* ---------- the reading page: a news article ---------- */
  var TOC = [
    ['pt-arread-h1', both('ربع ساعة أقل كل صباح', 'A quarter of an hour less every morning')],
    ['pt-arread-h2', both('المسافة الأخيرة من المحطة', 'The last stretch from the station')],
    ['pt-arread-h3', both('ماذا تقول الأرقام', 'What the numbers say')],
    ['pt-arread-h4', both('ما ينتظر الركاب في 2027', 'What riders can expect in 2027')]
  ];
  function heading(i) {
    return h('h2.pt-arread-h', { id: TOC[i][0] }, TOC[i][1]);
  }
  var RELATED = [
    [
      1,
      both(
        'حافلات الرياض الجديدة: 80 مسارًا تربط الأحياء بالمحطات',
        'Riyadh’s new buses: 80 routes linking districts to stations'
      ),
      both('6 دقائق', '6 min')
    ],
    [
      4,
      both(
        'ممشى لكل حي: خطة أنسنة الشوارع حتى 2030',
        'A walkway in every district: the plan for people-friendly streets to 2030'
      ),
      both('9 دقائق', '9 min')
    ],
    [
      3,
      both('كم يكلّف مشوار العمل بالسيارة شهريًا؟', 'What does driving to work cost each month?'),
      both('5 دقائق', '5 min')
    ]
  ];

  /* ---------- the case study ---------- */
  var FACTS = [
    [both('العميل', 'Client'), both('مقهى صخرة، العلا', 'Sakhra Café, AlUla')],
    [both('السنة', 'Year'), '2025'],
    [both('الدور', 'Role'), both('إدارة الإبداع وتصميم الهوية', 'Creative direction and identity design')],
    [both('نوع العمل', 'Kinds of work'), both('هوية بصرية، تغليف، لافتات', 'Visual identity, packaging, signage')],
    [both('المدة', 'Duration'), both('14 أسبوعًا', '14 weeks')]
  ];
  var STAGES = [
    [
      both('البحث', 'Research'),
      both(
        'زرنا العلا ثلاث مرات، وقابلنا 18 زائرًا وصاحب المقهى، وصوّرنا ألوان الصخر في الصباح والظهيرة والغروب.',
        'We visited AlUla three times, met 18 visitors and the owner, and photographed the colours of the rock in the morning, at noon and at sunset.'
      ),
      3,
      both(
        'لوحة ألوان مأخوذة من صخور العلا في ثلاث ساعات من النهار',
        'A colour board taken from the AlUla rocks at three times of day'
      ),
      both('لوحة الألوان من صور الموقع.', 'The colour board, from the site photographs.')
    ],
    [
      both('الرسوم الأولى', 'First sketches'),
      both(
        'أكثر من 60 رسمًا يدويًا للشعار، تبحث عن لقاء بين حرف الصاد وشكل الصخرة.',
        'More than 60 hand sketches of the mark, looking for where the letter Sad meets the shape of the rock.'
      ),
      4,
      both(
        'صفحات دفتر رسم فيها محاولات أولى للشعار بالقلم الرصاص',
        'Sketchbook pages with first pencil attempts at the mark'
      ),
      both('من دفتر الرسم في الأسبوع الثالث.', 'From the sketchbook in week three.')
    ],
    [
      both('الاتجاهات المقترحة', 'Proposed directions'),
      both(
        'ثلاثة اتجاهات: «الحجر» و«الواحة» و«الطريق»، عرضناها على العميل بنماذج على الأكواب واللافتة.',
        'Three directions, “Stone”, “Oasis” and “Road”, shown to the client as mock-ups on cups and on the sign.'
      ),
      2,
      both('ثلاثة نماذج لكوب القهوة، كل واحد باتجاه مختلف', 'Three coffee cup mock-ups, one for each direction'),
      both('الاتجاهات الثلاثة على الكوب نفسه.', 'The three directions on the same cup.')
    ],
    [
      both('الاتجاه المختار', 'The chosen direction'),
      both(
        'اختار العميل «الحجر»: شعار من حرف الصاد بشكل صخرة، ولونان من الحجر الرملي والأخضر الداكن.',
        'The client chose “Stone”: a mark that turns the letter Sad into a rock, in two colours, sandstone and a deep green.'
      ),
      1,
      both('الشعار النهائي على لافتة خشبية عند مدخل المقهى', 'The final mark on a wooden sign at the café’s entrance'),
      both('اللافتة عند المدخل، تُقرأ من الطريق.', 'The sign at the entrance, readable from the road.')
    ]
  ];
  var FINAL = [
    [5, both('واجهة المقهى بين الصخور وقت الغروب', 'The café front among the rocks at sunset')],
    [2, both('أكواب القهوة بالهوية الجديدة', 'Coffee cups in the new identity')],
    [4, both('أكياس البن المغلّف على الرف', 'Bags of packed coffee on the shelf')],
    [3, both('قائمة المشروبات على لوح حجري', 'The drinks menu on a stone board')],
    [1, both('بطاقة برنامج الولاء', 'The loyalty card')],
    [6, both('اللافتة الليلية مضاءة من الخلف', 'The night sign, lit from behind')]
  ];
  var RESULTS = [
    ['+38%', both('في التسجيل ببرنامج الولاء خلال ستة أشهر', 'in loyalty sign-ups within six months')],
    ['+52%', both('في مبيعات البن المغلّف', 'in sales of packed coffee')],
    ['4.8', both('تقييم الزوار من 2,300 مراجعة', 'visitor rating from 2,300 reviews')]
  ];
  var TEAM = [
    [both('نوف العنزي', 'Nouf Alanazi'), both('إدارة الإبداع', 'Creative direction')],
    [both('تركي المالكي', 'Turki Almalki'), both('تصميم الحروف', 'Lettering')],
    [both('لينا الشهري', 'Lina Alshehri'), both('التغليف', 'Packaging')],
    [both('استوديو ظل', 'Thil Studio'), both('شريك: التصوير', 'Partner: photography')],
    [both('مطبعة الأصالة', 'Al Asala Press'), both('شريك: الطباعة', 'Partner: printing')]
  ];

  /* ---------- the articles list: an architecture firm's journal ---------- */
  var CATS = [
    both('الكل', 'All'),
    both('عمارة', 'Architecture'),
    both('تصميم داخلي', 'Interiors'),
    both('استدامة', 'Sustainability'),
    both('أخبار الشركة', 'Company news')
  ];
  // An article: its picture's tint and name, category, title, summary, date, reading time.
  var POSTS = [
    [
      2,
      both('واجهة مبنى مكاتب بمظلات خشبية تحجب الشمس', 'An office front with wooden shades against the sun'),
      both('استدامة', 'Sustainability'),
      both('كيف نخفّض فاتورة التكييف 30% بتصميم الواجهة', 'How a façade can cut the cooling bill by 30%'),
      both(
        'المظلات والعزل واتجاه النوافذ تعمل قبل أن يعمل المكيّف.',
        'Shades, insulation and the way windows face work before the air conditioner does.'
      ),
      both('20 نوفمبر 2026', '20 Nov 2026'),
      both('6 دقائق', '6 min')
    ],
    [
      4,
      both('مجلس حديث بجلسة أرضية وإضاءة دافئة', 'A modern majlis with floor seating and warm light'),
      both('تصميم داخلي', 'Interiors'),
      both(
        'المجلس الحديث: مكان للضيوف لا يشبه الفندق',
        'The modern majlis: a room for guests that is not a hotel lobby'
      ),
      both(
        'خمس قرارات صغيرة تجعل المجلس دافئًا ويتسع لعشرين ضيفًا.',
        'Five small choices that keep a majlis warm and still seat twenty guests.'
      ),
      both('12 نوفمبر 2026', '12 Nov 2026'),
      both('5 دقائق', '5 min')
    ],
    [
      6,
      both('فريق الشركة على منصة الجائزة', 'The firm’s team on the award stage'),
      both('أخبار الشركة', 'Company news'),
      both(
        'مشروع حي السفارات يفوز بجائزة المدينة المستدامة',
        'Our Diplomatic Quarter project wins the Sustainable City award'
      ),
      both(
        'لجنة التحكيم أشادت بالممرات المظللة وإعادة استعمال المياه.',
        'The jury praised the shaded walkways and the water reuse.'
      ),
      both('4 نوفمبر 2026', '4 Nov 2026'),
      both('3 دقائق', '3 min')
    ],
    [
      1,
      both('فناء داخلي لبيت في الرياض تتوسطه شجرة سدر', 'A Riyadh home’s courtyard with a sidr tree in the middle'),
      both('عمارة', 'Architecture'),
      both('الفناء الداخلي يعود إلى البيت السعودي', 'The courtyard returns to the Saudi home'),
      both(
        'لماذا طلب ستة من عملائنا هذا العام فناءً في وسط البيت.',
        'Why six of our clients this year asked for a courtyard at the heart of the house.'
      ),
      both('27 أكتوبر 2026', '27 Oct 2026'),
      both('7 دقائق', '7 min')
    ],
    [
      3,
      both('مكتب مفتوح بنوافذ عالية وضوء نهار', 'An open office with tall windows and daylight'),
      both('تصميم داخلي', 'Interiors'),
      both('ضوء النهار في المكاتب: خمسة أخطاء شائعة', 'Daylight in offices: five common mistakes'),
      both(
        'من الوهج على الشاشات إلى الزوايا المظلمة التي لا يجلس فيها أحد.',
        'From glare on screens to the dark corners nobody sits in.'
      ),
      both('18 أكتوبر 2026', '18 Oct 2026'),
      both('4 دقائق', '4 min')
    ],
    [
      5,
      both('جدار من حجر القصيم في بهو فندق', 'A wall of Qassim stone in a hotel lobby'),
      both('استدامة', 'Sustainability'),
      both('مواد من القصيم لفندق في بريدة', 'Qassim materials for a hotel in Buraydah'),
      both(
        'حجر وخشب أثل من أقل من 100 كم، وأثرها على الكلفة والوقت.',
        'Stone and tamarisk wood from under 100 km away, and what that did to cost and time.'
      ),
      both('9 أكتوبر 2026', '9 Oct 2026'),
      both('6 دقائق', '6 min')
    ]
  ];
  function card(p) {
    return h(
      'li.pt-arindex-card',
      pic('pt-arindex', p[0], p[1]),
      h(
        'div.pt-arindex-text',
        h('p.pt-arindex-cat', p[2]),
        h('h3.pt-arindex-name', h('a', { href: '#' }, p[3])),
        h('p.pt-arindex-sum', p[4]),
        h(
          'p.pt-arindex-meta',
          h('time', p[5]),
          h('span', { 'aria-hidden': 'true' }, ' · '),
          h('span', both('قراءة ', 'Read: '), p[6])
        )
      )
    );
  }

  return {
    id: 'article',
    forms: [
      {
        id: 'read',
        name: both('صفحة قراءة', 'Reading page'),
        fit: both(
          'لمقالة خبر أو رأي تُقرأ كاملة، وصفحة المقالة في مدونة شركة أو معرض أعمال',
          'For a news or opinion article read to the end, and the article page of a company’s or a portfolio’s journal'
        ),
        layout: both(
          [
            'شريط تقدّم القراءة ثابت في أعلى الشاشة: خط رفيع يمتلئ بلون الأساسي مع القراءة، وبجانبه الوقت الباقي بالكلمات («بقي 5 دقائق»).',
            'رأس المقالة: القسم فوق العنوان، ثم العنوان الكبير، ثم مقدّمة من سطرين بخط أكبر، ثم الكاتب بصورته الدائرية واسمه، وتاريخا النشر والتحديث ووقت القراءة؛ تحته صف أدوات يلتف: حفظ، نسخ الرابط، المشاركة (X، واتساب، لينكدإن)، وتصغير النص وتكبيره.',
            'على الجوال: «في هذه المقالة» صندوق بعناوين المقالة قبل النص؛ من 768px يصير عمودًا ضيقًا في البداية يثبت مع التمرير، والعنوان الذي يُقرأ الآن مميّز بخط عريض وشَرطة في بدايته لا باللون وحده، وكل عنوان رابط يقفز إليه.',
            'النص بعرض مريح (نحو 68 حرفًا): عناوين فرعية، اقتباس بارز بخط أكبر وشَرطة في بدايته، قائمة، صورة بشرح تحتها ومصدرها، وحاشية رقمها زر يفتح شرحها في فقاعة صغيرة تحت السطر؛ الشيفرة إن وُجدت في صندوق بخط ثابت العرض من اليسار إلى اليمين تتمرر داخله، والحواشي كلها في آخر النص.',
            'بعد النص: الوسوم روابط صغيرة، وزر الإعجاب بعدده، ثم بطاقة الكاتب: صورته واسمه ونبذة من سطرين وزر «متابعة».',
            'ثم «مقالات ذات صلة»: ثلاث بطاقات بصورة وعنوان ووقت قراءة، عمود واحد على الجوال وثلاثة أعمدة من 768px؛ ثم التعليقات: عددها وترتيبها (الأحدث، الأكثر إعجابًا)، وحقل تعليق جديد، وتعليقات بردود مزاحة إلى الداخل وإعجاب ورد.'
          ],
          [
            'A reading progress bar fixed at the top of the screen: a thin line that fills in the primary colour as one reads, with the time left in words beside it («5 min left»).',
            'The article head: the section above the title, then the large title, then a two-line intro in a larger size, then the writer with a round photo and name, the published and updated dates and the reading time; under it a wrapping row of tools: save, copy link, share (X, WhatsApp, LinkedIn), and smaller and larger text.',
            'On a phone: «In this article» is a box of the article’s headings before the text; from 768px it becomes a narrow column at the start that stays in place while scrolling, the heading being read marked in bold with a bar at its start, not by colour alone, and each heading a link that jumps to it.',
            'The text at a comfortable measure (about 68 characters): subheadings, a pull quote in a larger size with a bar at its start, a list, a picture with a caption and its credit under it, and a footnote whose number is a key that opens its note in a small bubble under the line; code, when there is any, sits in a fixed-width box, left to right, scrolling inside it, and all the footnotes close the text.',
            'After the text: the tags as small links and a like key with its count, then the writer’s card: photo, name, a two-line bio and a «Follow» key.',
            'Then «Related articles»: three cards with a picture, a title and a reading time, one column on a phone and three from 768px; then the comments: their count and sort (newest, most liked), a field for a new comment, and comments with replies indented, a like and a reply.'
          ]
        ),
        tree: h(
          'main.pt-arread',
          h(
            'div.pt-arread-bar',
            h(
              'div.pt-arread-track',
              {
                role: 'progressbar',
                'aria-label': both('تقدّم القراءة', 'Reading progress'),
                'aria-valuemin': '0',
                'aria-valuemax': '100',
                'aria-valuenow': '38'
              },
              h('span.pt-arread-fill')
            ),
            h('span.pt-arread-remain', both('بقي 5 دقائق', '5 min left'))
          ),
          h(
            'div.pt-arread-wrap',
            h(
              'header.pt-arread-head',
              h('a.pt-arread-section', { href: '#' }, both('مدن', 'Cities')),
              h(
                'h1.pt-arread-title',
                both(
                  'كيف غيّر قطار الرياض طريق الناس إلى العمل',
                  'How the Riyadh Metro changed the way people get to work'
                )
              ),
              h(
                'p.pt-arread-intro',
                both(
                  'بعد عام على تشغيل خطوطه الست، يقطع الموظفون الطريق نفسه في وقت أقل، لكن الرحلة لا تنتهي عند المحطة.',
                  'A year after its six lines opened, commuters cover the same distance in less time, but the trip does not end at the station.'
                )
              ),
              h(
                'div.pt-arread-by',
                h('span.pt-arread-face', { 'aria-hidden': 'true' }, both('ه', 'H')),
                h(
                  'div',
                  h('a.pt-arread-writer', { href: '#' }, both('هيفاء الزهراني', 'Haifa Alzahrani')),
                  h(
                    'p.pt-arread-dates',
                    h('span', both('نُشر 2 ديسمبر 2026، 9:30 ص', 'Published 2 Dec 2026, 9:30 AM')),
                    h('span', both('حُدّث 3 ديسمبر، 11:05 ص', 'Updated 3 Dec, 11:05 AM')),
                    h('span', both('8 دقائق قراءة', '8 min read'))
                  )
                )
              ),
              h(
                'div.pt-arread-tools',
                { role: 'toolbar', 'aria-label': both('أدوات المقالة', 'Article tools') },
                h('button.pt-arread-tool', { type: 'button', 'aria-pressed': 'false' }, both('حفظ', 'Save')),
                h('button.pt-arread-tool', { type: 'button' }, both('نسخ الرابط', 'Copy link')),
                h(
                  'span.pt-arread-share',
                  h('span.pt-arread-label', both('مشاركة:', 'Share:')),
                  h('a.pt-arread-tool', { href: '#', 'aria-label': both('المشاركة على X', 'Share on X') }, 'X'),
                  h('a.pt-arread-tool', { href: '#' }, both('واتساب', 'WhatsApp')),
                  h('a.pt-arread-tool', { href: '#' }, both('لينكدإن', 'LinkedIn'))
                ),
                h(
                  'span.pt-arread-size',
                  h(
                    'button.pt-arread-tool',
                    { type: 'button', 'aria-label': both('تصغير النص', 'Smaller text') },
                    both('أ−', 'A−')
                  ),
                  h(
                    'button.pt-arread-tool',
                    { type: 'button', 'aria-label': both('تكبير النص', 'Larger text') },
                    both('أ+', 'A+')
                  )
                )
              )
            ),
            h(
              'nav.pt-arread-toc',
              { 'aria-labelledby': 'pt-arread-toc-title' },
              h('h2.pt-arread-toc-title', { id: 'pt-arread-toc-title' }, both('في هذه المقالة', 'In this article')),
              h(
                'ol',
                TOC.map(function (t, i) {
                  return h(
                    'li',
                    h(
                      'a.pt-arread-toc-link',
                      i === 0 ? { href: '#' + t[0], 'aria-current': 'location' } : { href: '#' + t[0] },
                      t[1],
                      i === 0 ? h('span.pt-arread-sr', both(' (تقرؤه الآن)', ' (reading now)')) : null
                    )
                  );
                })
              )
            ),
            h(
              'article.pt-arread-body',
              heading(0),
              h(
                'p',
                both(
                  'كانت نورة تخرج من بيتها في حي النرجس قبل السابعة لتصل إلى مكتبها في العليا عند الثامنة. اليوم تركب القطار من محطة طريق الملك عبدالعزيز وتصل في 34 دقيقة، وتقول إن الفرق ليس في الوقت وحده.',
                  'Noura used to leave her home in Al Narjis before seven to reach her office in Al Olaya by eight. Today she boards at the King Abdulaziz Road station and arrives in 34 minutes, and she says the difference is not only time.'
                )
              ),
              h(
                'p',
                both(
                  'تقول هيئة النقل إن متوسط رحلة العمل على الخطوط الست انخفض 16 دقيقة مقارنة بالسيارة في ساعة الذروة',
                  'The transport authority says the average commute on the six lines is 16 minutes shorter than by car at rush hour'
                ),
                h(
                  'sup',
                  h(
                    'button.pt-arread-note',
                    {
                      type: 'button',
                      'aria-expanded': 'true',
                      'aria-controls': 'pt-arread-pop',
                      'aria-label': both('الحاشية 1', 'Footnote 1')
                    },
                    '1'
                  )
                ),
                '.'
              ),
              h(
                'p.pt-arread-pop',
                { id: 'pt-arread-pop', role: 'note' },
                h('strong', '1 '),
                both(
                  'من تقرير هيئة النقل العام للربع الثالث 2026، على عيّنة من 12 ألف رحلة.',
                  'From the Public Transport Authority’s report for Q3 2026, on a sample of 12,000 trips.'
                )
              ),
              h(
                'figure.pt-arread-fig',
                pic(
                  'pt-arread',
                  1,
                  both(
                    'ركاب على رصيف محطة قصر الحكم وقت الذروة الصباحية',
                    'Riders on the Qasr Al Hokm station platform during the morning rush'
                  )
                ),
                h(
                  'figcaption',
                  both('محطة قصر الحكم عند الثامنة صباحًا. ', 'Qasr Al Hokm station at eight in the morning. '),
                  h('span', both('تصوير: ماجد السبيعي', 'Photo: Majed Alsubaie'))
                )
              ),
              heading(1),
              h(
                'p',
                both(
                  'المشكلة التي يذكرها الركاب أكثر من غيرها هي المسافة بين المحطة والباب: رصيف بلا ظل، أو شارع بلا ممر للمشاة.',
                  'The problem riders mention most is the distance from the station to the door: a pavement without shade, or a street without a crossing.'
                )
              ),
              h(
                'blockquote.pt-arread-quote',
                h(
                  'p',
                  both(
                    'كنت أقضي ساعة في الزحام. الآن أقرأ كتابًا في نصف ساعة، وأمشي عشر دقائق تحت الشمس.',
                    'I used to spend an hour in traffic. Now I read a book for half an hour, then walk ten minutes in the sun.'
                  )
                ),
                h('footer', both('ريم، موظفة في حي العليا', 'Reem, who works in Al Olaya'))
              ),
              heading(2),
              h(
                'ul.pt-arread-list',
                h(
                  'li',
                  both('3.6 مليون رحلة في الأسبوع الأول من نوفمبر.', '3.6 million trips in the first week of November.')
                ),
                h('li', both('62% من الركاب يستعملونه للعمل أو الدراسة.', '62% of riders use it for work or study.')),
                h(
                  'li',
                  both(
                    'أكثر المحطات ازدحامًا: المركز المالي والعليا.',
                    'The busiest stations: the Financial District and Al Olaya.'
                  )
                )
              ),
              heading(3),
              h(
                'p',
                both(
                  'تعمل الأمانة على مظلات وممرات مشاة حول 25 محطة قبل صيف 2027، وتُختبر بطاقة واحدة للقطار والحافلة.',
                  'The municipality is building shades and crossings around 25 stations before summer 2027, and a single card for train and bus is being tested.'
                )
              ),
              h(
                'section.pt-arread-notes',
                { 'aria-labelledby': 'pt-arread-notes-title' },
                h('h2.pt-arread-notes-title', { id: 'pt-arread-notes-title' }, both('الحواشي', 'Notes')),
                h(
                  'ol',
                  h(
                    'li',
                    both(
                      'تقرير هيئة النقل العام للربع الثالث 2026، ص 14.',
                      'Public Transport Authority report, Q3 2026, page 14.'
                    )
                  )
                )
              )
            ),
            h(
              'footer.pt-arread-foot',
              h(
                'div.pt-arread-row',
                h(
                  'ul.pt-arread-tags',
                  { 'aria-label': both('الوسوم', 'Tags') },
                  h('li', h('a', { href: '#' }, both('قطار الرياض', 'Riyadh Metro'))),
                  h('li', h('a', { href: '#' }, both('النقل العام', 'Public transport'))),
                  h('li', h('a', { href: '#' }, both('المدن', 'Cities')))
                ),
                h(
                  'button.pt-arread-like',
                  { type: 'button', 'aria-pressed': 'false' },
                  both('أعجبني', 'Like'),
                  h('span', ' · 214')
                )
              ),
              h(
                'section.pt-arread-author',
                { 'aria-label': both('الكاتبة', 'The writer') },
                h('span.pt-arread-face.pt-arread-big', { 'aria-hidden': 'true' }, both('ه', 'H')),
                h(
                  'div',
                  h('p.pt-arread-name', both('هيفاء الزهراني', 'Haifa Alzahrani')),
                  h(
                    'p.pt-arread-bio',
                    both(
                      'محررة شؤون المدن. تكتب عن النقل والسكن والأحياء منذ 2018.',
                      'Cities editor. She has written about transport, housing and neighbourhoods since 2018.'
                    )
                  )
                ),
                h('button.pt-arread-follow', { type: 'button', 'aria-pressed': 'false' }, both('متابعة', 'Follow'))
              )
            ),
            h(
              'section.pt-arread-related',
              { 'aria-labelledby': 'pt-arread-rel-title' },
              h('h2.pt-arread-sub', { id: 'pt-arread-rel-title' }, both('مقالات ذات صلة', 'Related articles')),
              h(
                'ul.pt-arread-cards',
                RELATED.map(function (r) {
                  return h(
                    'li.pt-arread-card',
                    pic('pt-arread', r[0], r[1]),
                    h('h3', h('a', { href: '#' }, r[1])),
                    h('p', both('قراءة ', 'Read: '), r[2])
                  );
                })
              )
            ),
            h(
              'section.pt-arread-comments',
              { 'aria-labelledby': 'pt-arread-com-title' },
              h(
                'div.pt-arread-com-head',
                h('h2.pt-arread-sub', { id: 'pt-arread-com-title' }, both('التعليقات (36)', 'Comments (36)')),
                h(
                  'label.pt-arread-sort',
                  h('span', both('الترتيب', 'Sort')),
                  h('select', h('option', both('الأحدث', 'Newest')), h('option', both('الأكثر إعجابًا', 'Most liked')))
                )
              ),
              h(
                'form.pt-arread-new',
                h('label', { for: 'pt-arread-say' }, both('أضف تعليقًا', 'Add a comment')),
                h('textarea', {
                  id: 'pt-arread-say',
                  rows: '2',
                  placeholder: both('اكتب رأيك بلطف…', 'Share your view kindly…')
                }),
                h('button.pt-arread-send', { type: 'button' }, both('نشر', 'Post'))
              ),
              h(
                'ol.pt-arread-thread',
                h(
                  'li.pt-arread-com',
                  h(
                    'p.pt-arread-who',
                    h('strong', both('سلطان الدوسري', 'Sultan Aldosari')),
                    h('span', both(' · منذ ساعتين', ' · 2 hours ago'))
                  ),
                  h(
                    'p',
                    both(
                      'الخط الأخضر أنقذني، بس المواقف عند محطة الملك عبدالله تمتلئ قبل الثامنة.',
                      'The green line saved me, but the parking at the King Abdullah station is full before eight.'
                    )
                  ),
                  h(
                    'div.pt-arread-acts',
                    h('button', { type: 'button', 'aria-pressed': 'false' }, both('إعجاب · 18', 'Like · 18')),
                    h('button', { type: 'button' }, both('رد', 'Reply'))
                  ),
                  h(
                    'ol.pt-arread-replies',
                    h(
                      'li.pt-arread-com',
                      h(
                        'p.pt-arread-who',
                        h('strong', both('هيفاء الزهراني', 'Haifa Alzahrani')),
                        h('span.pt-arread-badge', both('الكاتبة', 'Writer')),
                        h('span', both(' · منذ ساعة', ' · 1 hour ago'))
                      ),
                      h(
                        'p',
                        both(
                          'صحيح، وفي التقرير أن مواقف جديدة تُفتح هناك في مارس.',
                          'True, and the report says new parking opens there in March.'
                        )
                      )
                    )
                  )
                )
              )
            )
          )
        ),
        css:
          '.pt-arread' +
          BASE +
          srCss('pt-arread') +
          tintCss('pt-arread') +
          '.pt-arread { padding-block-start: 0; }\n' +
          '.pt-arread-bar { position: sticky; inset-block-start: 0; z-index: 2; display: flex; align-items: center; gap: var(--space-3); margin-inline: calc(var(--space-4) * -1); padding: var(--space-2) var(--space-4); background: var(--color-background); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-arread-track { flex: 1; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }\n' +
          '.pt-arread-fill { display: block; inline-size: 38%; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-arread-remain { flex: none; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-arread-wrap { display: grid; gap: var(--space-5); min-inline-size: 0; }\n' +
          '.pt-arread-head { display: grid; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-arread-section { justify-self: start; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); text-decoration: none; }\n' +
          '.pt-arread-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-arread-intro { margin: 0; font-size: var(--font-size-lg); color: var(--color-muted-text); }\n' +
          '.pt-arread-by { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-arread-face { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: var(--radius-full); background: var(--color-secondary-200); color: var(--color-neutral-900); font-weight: 700; }\n' +
          '.pt-arread-big { inline-size: 56px; block-size: 56px; font-size: var(--font-size-lg); }\n' +
          '.pt-arread-writer { color: inherit; font-weight: 700; }\n' +
          '.pt-arread-dates { margin: 0; display: flex; flex-wrap: wrap; column-gap: var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-tools, .pt-arread-share, .pt-arread-size { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-arread-tools { padding-block: var(--space-3); border-block: 1px solid var(--color-border); }\n' +
          '.pt-arread-size { margin-inline-start: auto; }\n' +
          '.pt-arread-label { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-tool { display: inline-flex; align-items: center; min-block-size: 36px; min-inline-size: 36px; justify-content: center; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); text-decoration: none; }\n' +
          '.pt-arread-tool[aria-pressed="true"] { border-color: var(--color-primary); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-arread-toc { padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-arread-toc-title { margin: 0 0 var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-toc ol { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-arread-toc-link { display: block; padding-block: var(--space-1); padding-inline-start: var(--space-3); border-inline-start: 3px solid transparent; color: inherit; font-size: var(--font-size-sm); text-decoration: none; }\n' +
          '.pt-arread-toc-link[aria-current] { border-inline-start-color: var(--color-primary); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-arread-body { min-inline-size: 0; max-inline-size: 68ch; font-size: var(--font-size-base); }\n' +
          '.pt-arread-body p { margin: 0 0 var(--space-4); }\n' +
          '.pt-arread-h { margin: var(--space-6) 0 var(--space-3); font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-arread-body > .pt-arread-h:first-child { margin-block-start: 0; }\n' +
          '.pt-arread-note { min-inline-size: 24px; min-block-size: 24px; margin-inline-start: 2px; padding: 0 var(--space-1); border: 1px solid var(--color-primary); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-family: var(--font-numerals); line-height: 1; }\n' +
          '.pt-arread-body .pt-arread-pop { position: relative; margin-block: calc(var(--space-2) * -1) var(--space-4); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-md); font-size: var(--font-size-sm); }\n' +
          '.pt-arread-fig { margin: var(--space-5) 0; }\n' +
          '.pt-arread-pic { aspect-ratio: 16 / 9; border-radius: var(--radius-md); }\n' +
          '.pt-arread-fig figcaption { margin-block-start: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-fig figcaption span { white-space: nowrap; }\n' +
          '.pt-arread-quote { margin: var(--space-5) 0; padding-inline-start: var(--space-4); border-inline-start: 4px solid var(--color-primary); }\n' +
          '.pt-arread-body .pt-arread-quote p { margin: 0 0 var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.4; }\n' +
          '.pt-arread-quote footer { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-list { margin: 0 0 var(--space-4); padding-inline-start: var(--space-5); display: grid; gap: var(--space-2); }\n' +
          '.pt-arread-notes { margin-block-start: var(--space-5); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-notes-title { margin: 0 0 var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-arread-notes ol { margin: 0; padding-inline-start: var(--space-5); }\n' +
          '.pt-arread-foot { display: grid; gap: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-arread-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-arread-tags { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-arread-tags a { display: inline-flex; align-items: center; min-block-size: 32px; padding-inline: var(--space-3); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)); color: inherit; font-size: var(--font-size-sm); text-decoration: none; }\n' +
          '.pt-arread-like { min-block-size: 40px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-arread-like span { font-family: var(--font-numerals); font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-arread-author { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-arread-name { margin: 0; font-weight: 700; }\n' +
          '.pt-arread-bio { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-follow { grid-column: 1 / -1; min-block-size: 44px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-arread-sub { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-arread-related, .pt-arread-comments { display: grid; gap: var(--space-3); min-inline-size: 0; padding-block-start: var(--space-5); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-arread-cards { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-4); }\n' +
          '.pt-arread-card { position: relative; display: grid; grid-template-columns: 96px minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: var(--space-3); }\n' +
          '.pt-arread-card .pt-arread-pic { grid-row: 1 / 3; aspect-ratio: 4 / 3; }\n' +
          '.pt-arread-card h3 { margin: 0; font-size: var(--font-size-base); line-height: 1.4; }\n' +
          '.pt-arread-card a { color: inherit; text-decoration: none; }\n' +
          '.pt-arread-card a::after { content: ""; position: absolute; inset: 0; }\n' +
          '.pt-arread-card p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-com-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-arread-sort { display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arread-sort select { min-block-size: 36px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; }\n' +
          '.pt-arread-new { display: grid; gap: var(--space-2); }\n' +
          '.pt-arread-new label { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-arread-new textarea { box-sizing: border-box; inline-size: 100%; padding: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; resize: vertical; }\n' +
          '.pt-arread-send { justify-self: end; min-block-size: 40px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-arread-thread, .pt-arread-replies { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-arread-replies { margin-block-start: var(--space-3); padding-inline-start: var(--space-4); border-inline-start: 2px solid var(--color-border); }\n' +
          '.pt-arread-com p { margin: 0 0 var(--space-1); }\n' +
          '.pt-arread-who { font-size: var(--font-size-sm); }\n' +
          '.pt-arread-who span { color: var(--color-muted-text); }\n' +
          '.pt-arread-who .pt-arread-badge { margin-inline-start: var(--space-2); padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-arread-acts { display: flex; gap: var(--space-2); }\n' +
          '.pt-arread-acts button { min-block-size: 32px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); }\n' +
          '@media (min-width: 768px) {\n  .pt-arread { padding-inline: var(--space-6); }\n  .pt-arread-bar { margin-inline: calc(var(--space-6) * -1); padding-inline: var(--space-6); }\n  .pt-arread-wrap { grid-template-columns: 200px minmax(0, 68ch); justify-content: center; column-gap: var(--space-7); row-gap: var(--space-6); padding-block-start: var(--space-4); }\n  .pt-arread-head, .pt-arread-body, .pt-arread-foot, .pt-arread-related, .pt-arread-comments { grid-column: 2; }\n  .pt-arread-title { font-size: var(--font-size-3xl); }\n  .pt-arread-toc { grid-column: 1; grid-row: 2 / 6; position: sticky; inset-block-start: var(--space-7); align-self: start; padding: 0; background: none; border: 0; }\n  .pt-arread-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n  .pt-arread-card { grid-template-columns: minmax(0, 1fr); row-gap: var(--space-2); }\n  .pt-arread-card .pt-arread-pic { grid-row: auto; aspect-ratio: 16 / 9; }\n  .pt-arread-author { grid-template-columns: auto minmax(0, 1fr) auto; }\n  .pt-arread-follow { grid-column: auto; padding-inline: var(--space-5); }\n}'
      },
      {
        id: 'case',
        name: both('دراسة حالة', 'Case study'),
        fit: both(
          'لمشروع في معرض أعمال يُروى من الفكرة إلى النتيجة، ولمشروع شركة بمراحله',
          'For a portfolio project told from the brief to the result, and a firm’s project told by its stages'
        ),
        layout: both(
          [
            'في الأعلى سطر نوع العمل، ثم اسم المشروع بخط كبير وسطر يلخّصه، ثم غلاف كبير بعرض الصفحة (صورة أو فيديو بنسبة 4:3 على الجوال و21:9 من 768px).',
            'تحت الغلاف صف الحقائق: العميل، السنة، الدور، أنواع العمل، المدة، كل واحد عنوان صغير فوق قيمته؛ عمودان على الجوال وخمسة في صف واحد من 768px؛ ثم ملخص من سطرين أو ثلاثة بخط أكبر: التحدي وما تحقق.',
            'المراحل (البحث، الرسوم الأولى، الاتجاهات المقترحة، المختار) بالترتيب، لكل مرحلة رقم وعنوان ونص قصير وصورة بشرح تحتها؛ على الجوال الصورة فوق النص، ومن 768px الصورة والنص جنبًا إلى جنب وتتبادلان الجانبين مرحلة بعد مرحلة.',
            'العمل النهائي: شبكة صور كبيرة، الأولى أكبر من غيرها (عمودان على الجوال، وثلاثة من 768px والأولى بعرض عمودين وارتفاع صفين)؛ كل صورة زر يفتحها بملء الشاشة مع أسهم التنقل ومفتاح الإغلاق.',
            'النتائج أرقامًا كبيرة بخط الأرقام، كل رقم تحته ما يعنيه، ومعها «بإذن العميل»؛ ثم كلمة العميل اقتباسًا كبيرًا باسمه ورابط «كل آراء العملاء»، ثم الفريق والشركاء: الاسم والدور في قائمة من عمودين.',
            'في الآخر: المشروع السابق والتالي رابطان في البداية والنهاية، وتحتهما صندوق «عندك مشروع مشابه؟» بزر أساسي «ابدأ مشروعًا مشابهًا»؛ الصفحة بعرض أقصاه 1040px في الوسط.'
          ],
          [
            'At the top a line with the kind of work, then the project name in a large size and a one-line summary, then a large full-width cover (a picture or a video, 4:3 on a phone and 21:9 from 768px).',
            'Under the cover the facts row: client, year, role, kinds of work, duration, each a small label over its value; two columns on a phone and five in one row from 768px; then a two- or three-line summary in a larger size: the challenge and what was achieved.',
            'The stages (research, first sketches, proposed directions, the chosen one) in order, each with a number, a title, a short text and a picture with a caption under it; on a phone the picture sits above the text, and from 768px picture and text sit side by side, swapping sides from one stage to the next.',
            'The final work: a grid of large pictures, the first bigger than the rest (two columns on a phone; three from 768px, the first two columns wide and two rows tall); each picture is a key that opens it full screen with arrows and a close key.',
            'The results as big numbers in the numerals font, each with what it means under it, marked «Shared with the client’s permission»; then the client’s words as a large quote with their name and an «All client testimonials» link, then the team and partners: name and role in a two-column list.',
            'At the end: the previous and the next project as two links at the start and the end, and under them a «Have a similar project?» box with a primary «Start a similar project» key; the page is at most 1040px wide, centred.'
          ]
        ),
        // Beside the ready section «Last call» the user chose (js/core/patterns.js, fitted).
        site: [
          { line: 0 },
          { line: 1 },
          { line: 2 },
          { line: 3 },
          { line: 4 },
          {
            text: 'At the end: the previous and the next project as two links at the start and the end; the page is at most 1040px wide, centred.'
          },
          {
            part: 'cta',
            name: 'Under them the last call',
            at: 'pt-arcase-cta',
            like: ['card'],
            text: 'Under them the last call, a centred box: «Have a similar project?», a line, and a primary «Start a similar project» key.',
            holds: '«Have a similar project?», a line, and a «Start a similar project» key.'
          }
        ],
        tree: h(
          'main.pt-arcase',
          h(
            'header.pt-arcase-head',
            h('p.pt-arcase-kind', both('دراسة حالة · هوية بصرية', 'Case study · Visual identity')),
            h('h1.pt-arcase-title', both('هوية «مقهى صخرة» في العلا', 'An identity for Sakhra Café in AlUla')),
            h(
              'p.pt-arcase-line',
              both(
                'مقهى صغير بين الصخور صار محطة يقصدها الزوار.',
                'A small café among the rocks became a stop visitors plan for.'
              )
            )
          ),
          h('div.pt-arcase-cover.pt-arcase-t5', {
            role: 'img',
            'aria-label': both(
              'واجهة المقهى بين صخور العلا الحمراء وقت الغروب، ولافتته الجديدة مضاءة',
              'The café front among AlUla’s red rocks at sunset, its new sign lit'
            )
          }),
          h(
            'dl.pt-arcase-facts',
            FACTS.map(function (f) {
              return h('div', h('dt', f[0]), h('dd', f[1]));
            })
          ),
          h(
            'p.pt-arcase-summary',
            both(
              'أراد المقهى أن يُعرف خارج موسم الشتاء. بنينا له هوية من ألوان الحجر الرملي وحرفًا مرسومًا يُقرأ من الطريق، فارتفع عدد زواره المسجّلين وصار البن المغلّف هدية يحملها الزوار معهم.',
              'The café wanted to be known beyond the winter season. We built it an identity from sandstone colours and a drawn letter readable from the road; registered visitors rose, and its packed coffee became a gift visitors take home.'
            )
          ),
          h(
            'section.pt-arcase-stages',
            { 'aria-labelledby': 'pt-arcase-stages-title' },
            h('h2.pt-arcase-sub', { id: 'pt-arcase-stages-title' }, both('مراحل العمل', 'How it went')),
            h(
              'ol.pt-arcase-steps',
              STAGES.map(function (s, i) {
                return h(
                  'li.pt-arcase-stage',
                  h(
                    'figure.pt-arcase-shot',
                    h('div.pt-arcase-pic.pt-arcase-t' + s[2], { role: 'img', 'aria-label': s[3] }),
                    h('figcaption', s[4])
                  ),
                  h('div.pt-arcase-say', h('span.pt-arcase-no', '0' + (i + 1)), h('h3', s[0]), h('p', s[1]))
                );
              })
            )
          ),
          h(
            'section.pt-arcase-final',
            { 'aria-labelledby': 'pt-arcase-final-title' },
            h('h2.pt-arcase-sub', { id: 'pt-arcase-final-title' }, both('العمل النهائي', 'The final work')),
            h(
              'p.pt-arcase-hint',
              both('اضغط أي صورة لتفتحها بملء الشاشة.', 'Press any picture to open it full screen.')
            ),
            h(
              'ul.pt-arcase-grid',
              FINAL.map(function (f, i) {
                return h(
                  'li',
                  h(
                    'button.pt-arcase-open',
                    {
                      type: 'button',
                      'aria-label': {
                        ar: 'افتح الصورة ' + (i + 1) + ' من 6: ' + f[1].ar,
                        en: 'Open picture ' + (i + 1) + ' of 6: ' + f[1].en
                      }
                    },
                    h('span.pt-arcase-pic.pt-arcase-t' + f[0])
                  )
                );
              })
            )
          ),
          h(
            'section.pt-arcase-results',
            { 'aria-labelledby': 'pt-arcase-res-title' },
            h(
              'div.pt-arcase-res-head',
              h('h2.pt-arcase-sub', { id: 'pt-arcase-res-title' }, both('النتائج', 'Results')),
              h('p.pt-arcase-hint', both('بإذن العميل', 'Shared with the client’s permission'))
            ),
            h(
              'ul.pt-arcase-nums',
              RESULTS.map(function (r) {
                return h('li', h('strong', { dir: 'ltr' }, r[0]), h('span', r[1]));
              })
            )
          ),
          h(
            'figure.pt-arcase-quote',
            h(
              'blockquote',
              h(
                'p',
                both(
                  '«فهموا المكان قبل أن يرسموا. اليوم يسألنا الزوار عن الشعار قبل أن يسألوا عن القهوة.»',
                  '“They understood the place before they drew a line. Today visitors ask about the mark before they ask about the coffee.”'
                )
              )
            ),
            h(
              'figcaption',
              h('strong', both('عبدالرحمن البلوي', 'Abdulrahman Albalawi')),
              h('span', both('مالك مقهى صخرة', 'Owner, Sakhra Café')),
              h('a', { href: '#' }, both('كل آراء العملاء', 'All client testimonials'))
            )
          ),
          h(
            'section.pt-arcase-team',
            { 'aria-labelledby': 'pt-arcase-team-title' },
            h('h2.pt-arcase-sub', { id: 'pt-arcase-team-title' }, both('الفريق والشركاء', 'Team and partners')),
            h(
              'ul.pt-arcase-people',
              TEAM.map(function (t) {
                return h('li', h('strong', t[0]), h('span', t[1]));
              })
            )
          ),
          h(
            'nav.pt-arcase-pager',
            { 'aria-label': both('مشاريع أخرى', 'Other projects') },
            h(
              'a.pt-arcase-prev',
              { href: '#', rel: 'prev' },
              h('span', both('المشروع السابق', 'Previous project')),
              h('strong', both('تطبيق «سدرة» للحجوزات', 'The Sidra booking app'))
            ),
            h(
              'a.pt-arcase-next',
              { href: '#', rel: 'next' },
              h('span', both('المشروع التالي', 'Next project')),
              h('strong', both('تغليف «تمور الواحة»', 'Al Waha Dates packaging'))
            )
          ),
          h(
            'section.pt-arcase-cta',
            h('h2', both('عندك مشروع مشابه؟', 'Have a similar project?')),
            h('p', both('أخبرنا عنه، ونرد خلال يومي عمل.', 'Tell us about it, and we reply within two working days.')),
            h('a.pt-arcase-start', { href: '#' }, both('ابدأ مشروعًا مشابهًا', 'Start a similar project'))
          )
        ),
        css:
          '.pt-arcase' +
          BASE +
          tintCss('pt-arcase') +
          '.pt-arcase { gap: var(--space-6); }\n' +
          '.pt-arcase-head { display: grid; gap: var(--space-2); }\n' +
          '.pt-arcase-kind { margin: 0; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-arcase-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-arcase-line { margin: 0; font-size: var(--font-size-lg); color: var(--color-muted-text); }\n' +
          '.pt-arcase-cover { aspect-ratio: 4 / 3; border-radius: var(--radius-lg); }\n' +
          '.pt-arcase-facts { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4) var(--space-3); padding-block: var(--space-4); border-block: 1px solid var(--color-border); }\n' +
          '.pt-arcase-facts dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arcase-facts dd { margin: 0; font-weight: 600; }\n' +
          '.pt-arcase-summary { margin: 0; font-size: var(--font-size-lg); line-height: 1.6; }\n' +
          '.pt-arcase-sub { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-arcase-stages, .pt-arcase-final, .pt-arcase-results, .pt-arcase-team { display: grid; gap: var(--space-4); }\n' +
          '.pt-arcase-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-6); }\n' +
          '.pt-arcase-stage { display: grid; gap: var(--space-3); }\n' +
          '.pt-arcase-shot { margin: 0; }\n' +
          '.pt-arcase-pic { display: block; aspect-ratio: 3 / 2; border-radius: var(--radius-md); }\n' +
          '.pt-arcase-shot figcaption { margin-block-start: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arcase-say { display: grid; gap: var(--space-1); align-content: center; }\n' +
          '.pt-arcase-no { font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-arcase-say h3 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-arcase-say p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-arcase-hint { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arcase-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-arcase-grid li:first-child { grid-column: 1 / -1; }\n' +
          '.pt-arcase-open { display: block; inline-size: 100%; block-size: 100%; padding: 0; border: 0; border-radius: var(--radius-md); background: none; cursor: zoom-in; }\n' +
          '.pt-arcase-open .pt-arcase-pic { block-size: 100%; aspect-ratio: 1; }\n' +
          '.pt-arcase-grid li:first-child .pt-arcase-pic { aspect-ratio: 16 / 9; }\n' +
          '.pt-arcase-res-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-arcase-nums { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-arcase-nums li { display: grid; gap: var(--space-1); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-arcase-nums strong { justify-self: start; font-family: var(--font-numerals); font-size: var(--font-size-3xl); line-height: 1.1; color: var(--color-accent-text); }\n' +
          '.pt-arcase-nums span { color: var(--color-muted-text); }\n' +
          '.pt-arcase-quote { margin: 0; padding: var(--space-5); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-arcase-quote blockquote { margin: 0; }\n' +
          '.pt-arcase-quote p { margin: 0 0 var(--space-4); font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.45; }\n' +
          '.pt-arcase-quote figcaption { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-3); }\n' +
          '.pt-arcase-quote figcaption span { color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-arcase-quote figcaption a { margin-inline-start: auto; color: var(--color-accent-text); font-weight: 600; font-size: var(--font-size-sm); }\n' +
          '.pt-arcase-people { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-arcase-people li { display: grid; }\n' +
          '.pt-arcase-people span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arcase-pager { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-arcase-pager a { display: grid; gap: var(--space-1); color: inherit; text-decoration: none; }\n' +
          '.pt-arcase-pager span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-arcase-prev span::before { content: "→ "; }\n' +
          '.pt-arcase-next { text-align: end; }\n' +
          '.pt-arcase-next span::after { content: " ←"; }\n' +
          '.pt-arcase-pager:dir(ltr) .pt-arcase-prev span::before { content: "← "; }\n' +
          '.pt-arcase-pager:dir(ltr) .pt-arcase-next span::after { content: " →"; }\n' +
          '.pt-arcase-cta { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-6) var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); text-align: center; }\n' +
          '.pt-arcase-cta h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-arcase-cta p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-arcase-start { display: inline-flex; align-items: center; min-block-size: 48px; margin-block-start: var(--space-2); padding-inline: var(--space-6); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-arcase { grid-template-columns: minmax(0, 1040px); justify-content: center; padding: var(--space-6); gap: var(--space-7); }\n  .pt-arcase-title { font-size: var(--font-size-3xl); }\n  .pt-arcase-cover { aspect-ratio: 21 / 9; }\n  .pt-arcase-facts { grid-template-columns: repeat(5, minmax(0, 1fr)); }\n  .pt-arcase-summary { max-inline-size: 60ch; font-size: var(--font-size-xl); }\n  .pt-arcase-stage { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: center; gap: var(--space-6); }\n  .pt-arcase-stage:nth-child(even) .pt-arcase-shot { order: 2; }\n  .pt-arcase-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); }\n  .pt-arcase-grid li:first-child { grid-column: span 2; grid-row: span 2; }\n  .pt-arcase-grid li:first-child .pt-arcase-pic { aspect-ratio: auto; }\n  .pt-arcase-nums { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n  .pt-arcase-quote { padding: var(--space-7); }\n  .pt-arcase-quote p { font-size: var(--font-size-2xl); }\n  .pt-arcase-people { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n}'
      },
      {
        id: 'index',
        name: both('قائمة المقالات', 'Articles list'),
        fit: both(
          'لمدونة شركة أو معرض أعمال: المقالات كلها، وتفتح كل مقالة صفحة قراءة',
          'For a company’s or a portfolio’s journal: all the articles, each opening a reading page'
        ),
        layout: both(
          [
            'في الأعلى العنوان وسطر يقول عمّ تكتب المدونة، ثم حقل البحث في المقالات بعرض الشاشة، ثم شارات التصنيفات تلتف على أكثر من سطر، والمختارة ممتلئة بلون الأساسي.',
            'ثم مقالة مميزة كبيرة: الصورة بنسبة 16:9 فوق النص على الجوال، ومن 768px الصورة في البداية والنص بجانبها؛ فيها كلمة «مميزة» والتصنيف والعنوان الكبير والملخص والتاريخ ووقت القراءة.',
            'ثم بطاقات المقالات: صورة الغلاف، التصنيف، العنوان، ملخص من سطرين، التاريخ ووقت القراءة؛ بطاقة في الصف على الجوال، واثنتان من 768px، وثلاث في الصفحة العريضة (البطاقة لا تقل عن 300px)؛ البطاقة كلها تفتح المقالة والعنوان هو الرابط.',
            'في الآخر أرقام الصفحات في الوسط: «السابق» و«التالي» على الطرفين، والصفحة الحالية ممتلئة ومعلَّمة للقارئ الآلي، و«…» قبل الصفحة الأخيرة؛ «السابق» معطّل في الصفحة الأولى.',
            'صفحة المقالة نفسها بشكل «صفحة قراءة»: الطريق إلى المدونة، والعنوان، والكاتب، والنص بعناوينه وصوره، والوسوم، والمشاركة ونسخ الرابط، ثم مقالات أو أعمال ذات صلة ودعوة للتواصل في آخرها.',
            'الصفحة بعرض أقصاه 1120px في الوسط.'
          ],
          [
            'At the top the title and a line on what the journal is about, then a full-width search field for the articles, then the category chips wrapping onto more lines, the chosen one filled in the primary colour.',
            'Then one large featured article: the 16:9 picture above the text on a phone, and from 768px the picture at the start with the text beside it; it carries the word «Featured», the category, the large title, the summary, the date and the reading time.',
            'Then the article cards: cover picture, category, title, a two-line summary, date and reading time; one card per row on a phone, two from 768px and three on a wide page (a card is never narrower than 300px); the whole card opens the article, and the title is the link.',
            'At the end the page numbers, centred: «Previous» and «Next» at the two ends, the current page filled and marked for screen readers, and «…» before the last page; «Previous» is disabled on the first page.',
            'The article page itself takes the «Reading page» form: the way back to the journal, the title, the writer, the text with its headings and pictures, the tags, sharing and copying the link, then related articles or work and a call to get in touch at the end.',
            'The page is at most 1120px wide, centred.'
          ]
        ),
        tree: h(
          'main.pt-arindex',
          h(
            'header.pt-arindex-head',
            h('h1.pt-arindex-title', both('المقالات والأخبار', 'Articles and news')),
            h(
              'p.pt-arindex-lead',
              both(
                'ما نتعلّمه من مشاريعنا في العمارة والتصميم الداخلي والاستدامة، من «دار المدار».',
                'What we learn from our projects in architecture, interiors and sustainability, from Dar Almadar.'
              )
            )
          ),
          h(
            'div.pt-arindex-tools',
            h(
              'form.pt-arindex-search',
              { role: 'search' },
              h('label.pt-arindex-sr', { for: 'pt-arindex-q' }, both('ابحث في المقالات', 'Search the articles')),
              h('input', {
                id: 'pt-arindex-q',
                type: 'search',
                placeholder: both('ابحث في المقالات', 'Search the articles')
              })
            ),
            h(
              'div.pt-arindex-chips',
              { role: 'group', 'aria-label': both('التصنيفات', 'Categories') },
              CATS.map(function (c, i) {
                return h('button.pt-arindex-chip', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, c);
              })
            )
          ),
          h(
            'article.pt-arindex-hero',
            pic(
              'pt-arindex',
              5,
              both(
                'بيوت طين قديمة في حي الطريف بالدرعية وقت العصر',
                'Old mud houses in the At-Turaif district of Diriyah in the afternoon'
              )
            ),
            h(
              'div.pt-arindex-text',
              h(
                'p.pt-arindex-cat',
                h('span.pt-arindex-flag', both('مميزة', 'Featured')),
                both('عمارة', 'Architecture')
              ),
              h(
                'h2.pt-arindex-big',
                h(
                  'a',
                  { href: '#' },
                  both(
                    'بيوت الطين في الدرعية: ماذا تعلّم بيوت اليوم',
                    'The mud houses of Diriyah: what they teach today’s homes'
                  )
                )
              ),
              h(
                'p.pt-arindex-sum',
                both(
                  'جدران سميكة وفناء وممرات ضيقة: حلول عمرها ثلاثمئة عام تُبقي البيت باردًا، وكيف نعيد استعمالها بمواد اليوم.',
                  'Thick walls, a courtyard and narrow lanes: three-hundred-year-old ways of keeping a house cool, and how we use them again with today’s materials.'
                )
              ),
              h(
                'p.pt-arindex-meta',
                h('time', both('28 نوفمبر 2026', '28 Nov 2026')),
                h('span', { 'aria-hidden': 'true' }, ' · '),
                h('span', both('قراءة 9 دقائق', 'Read: 9 min'))
              )
            )
          ),
          h(
            'section.pt-arindex-all',
            { 'aria-labelledby': 'pt-arindex-all-title' },
            h('h2.pt-arindex-sr', { id: 'pt-arindex-all-title' }, both('كل المقالات', 'All articles')),
            h('ul.pt-arindex-cards', POSTS.map(card))
          ),
          h(
            'nav.pt-arindex-pages',
            { 'aria-label': both('صفحات المقالات', 'Article pages') },
            h('a.pt-arindex-step', { 'aria-disabled': 'true' }, both('السابق', 'Previous')),
            h(
              'ol',
              h('li', h('a.pt-arindex-page', { href: '#', 'aria-current': 'page' }, '1')),
              h('li', h('a.pt-arindex-page', { href: '#' }, '2')),
              h('li', h('a.pt-arindex-page', { href: '#' }, '3')),
              h('li.pt-arindex-gap', { 'aria-hidden': 'true' }, '…'),
              h('li', h('a.pt-arindex-page', { href: '#' }, '8'))
            ),
            h('a.pt-arindex-step', { href: '#' }, both('التالي', 'Next'))
          )
        ),
        css:
          '.pt-arindex' +
          BASE +
          srCss('pt-arindex') +
          tintCss('pt-arindex') +
          chipCss('pt-arindex') +
          '.pt-arindex-head { display: grid; gap: var(--space-2); }\n' +
          '.pt-arindex-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-arindex-lead { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-arindex-tools { display: grid; gap: var(--space-3); }\n' +
          '.pt-arindex-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-arindex-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-arindex-pic { aspect-ratio: 16 / 9; border-radius: var(--radius-md); }\n' +
          '.pt-arindex-hero { position: relative; display: grid; gap: var(--space-3); padding-block-end: var(--space-5); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-arindex-hero .pt-arindex-pic { border-radius: var(--radius-lg); }\n' +
          '.pt-arindex-text { display: grid; gap: var(--space-2); align-content: start; }\n' +
          '.pt-arindex-cat { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-arindex-flag { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-arindex-big { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-arindex-name { margin: 0; font-size: var(--font-size-lg); line-height: 1.4; }\n' +
          '.pt-arindex-big a, .pt-arindex-name a { color: inherit; text-decoration: none; }\n' +
          '.pt-arindex-big a::after, .pt-arindex-name a::after { content: ""; position: absolute; inset: 0; }\n' +
          '.pt-arindex-sum { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-arindex-card .pt-arindex-sum { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-size: var(--font-size-sm); }\n' +
          '.pt-arindex-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-arindex-all { min-inline-size: 0; }\n' +
          '.pt-arindex-cards { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: var(--space-5) var(--space-4); }\n' +
          '.pt-arindex-card { position: relative; display: grid; grid-template-rows: auto 1fr; gap: var(--space-3); }\n' +
          '.pt-arindex-card:hover .pt-arindex-name a, .pt-arindex-card:focus-within .pt-arindex-name a { text-decoration: underline; }\n' +
          '.pt-arindex-pages { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2); padding-block-start: var(--space-3); }\n' +
          '.pt-arindex-pages ol { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1); }\n' +
          '.pt-arindex-page, .pt-arindex-gap { display: grid; place-items: center; min-inline-size: 40px; min-block-size: 40px; border-radius: var(--radius-md); font-family: var(--font-numerals); }\n' +
          '.pt-arindex-page { color: inherit; text-decoration: none; border: 1px solid var(--color-border); background: var(--color-surface); }\n' +
          '.pt-arindex-page[aria-current] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-arindex-gap { color: var(--color-muted-text); }\n' +
          '.pt-arindex-step { display: inline-flex; align-items: center; min-block-size: 40px; padding-inline: var(--space-3); color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-arindex-step[aria-disabled] { color: var(--color-muted-text); opacity: 0.6; }\n' +
          '@media (min-width: 768px) {\n  .pt-arindex { grid-template-columns: minmax(0, 1120px); justify-content: center; padding: var(--space-6); gap: var(--space-6); }\n  .pt-arindex-title { font-size: var(--font-size-3xl); }\n  .pt-arindex-tools { grid-template-columns: minmax(0, 320px) minmax(0, 1fr); align-items: center; gap: var(--space-4); }\n  .pt-arindex-hero { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: center; gap: var(--space-6); }\n  .pt-arindex-big { font-size: var(--font-size-2xl); }\n}'
      }
    ]
  };
});
