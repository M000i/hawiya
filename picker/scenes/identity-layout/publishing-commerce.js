(function () {
  'use strict';

  var H = window.Hawiya;
  H.layoutSamples = H.layoutSamples || {};

  function words(ctx, ar, en) {
    return ctx.lang === 'ar' ? ar : en;
  }

  function add(parent, children) {
    children.forEach(function (child) {
      parent.appendChild(child);
    });
    return parent;
  }

  function block(ctx, className, children) {
    return add(ctx.el('div', className), children || []);
  }

  function action(ctx, className, label, invoke, pressed) {
    var button = ctx.el('button', 'hlc-button ' + className, label);
    button.type = 'button';
    if (pressed !== undefined) button.setAttribute('aria-pressed', String(pressed));
    button.addEventListener('click', invoke);
    return button;
  }

  function ornament(node) {
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function mosaic(ctx) {
    var group = ctx.state.period || 'week';
    var weekly = group === 'week';
    var amounts = weekly ? [56, 28, 16] : [40, 32, 28];
    var labels = [
      words(ctx, 'المشي', 'On foot'),
      words(ctx, 'النقل العام', 'Transit'),
      words(ctx, 'الدراجة', 'Bicycle')
    ];
    var tiles = block(ctx, 'hlc-mosaic-tiles');
    var legend = ctx.el('ul', 'hlc-mosaic-key');
    amounts.forEach(function (amount, category) {
      for (var i = 0; i < amount / 4; i++) {
        tiles.appendChild(ctx.el('i', 'hlc-category-' + category));
      }
      legend.appendChild(
        add(ctx.el('li', 'hlc-mosaic-item hlc-category-' + category), [
          ornament(ctx.el('i', 'hlc-mosaic-mark')),
          ctx.el('span', '', labels[category]),
          ctx.el('strong', '', ctx.num(amount) + '%')
        ])
      );
    });
    return block(ctx, 'hlc-mosaic', [
      block(ctx, 'hlc-row hlc-mosaic-head', [
        ctx.el('h3', '', words(ctx, 'كيف نتحرّك في الحي؟', 'How do we travel locally?')),
        block(ctx, 'hlc-segment', [
          action(
            ctx,
            '',
            words(ctx, 'أسبوع', 'Week'),
            function () {
              ctx.set({ period: 'week' });
            },
            weekly
          ),
          action(
            ctx,
            '',
            words(ctx, 'شهر', 'Month'),
            function () {
              ctx.set({ period: 'month' });
            },
            !weekly
          )
        ])
      ]),
      ornament(tiles),
      legend
    ]);
  }

  function fieldLens(ctx) {
    var marked = Boolean(ctx.state.saved);
    var leaf = ornament(block(ctx, 'hlc-leaf', [ctx.el('i'), ctx.el('i'), ctx.el('i'), ctx.el('i'), ctx.el('i')]));
    return block(ctx, 'hlc-field', [
      block(ctx, 'hlc-field-view', [
        ctx.el('span', 'hlc-field-location', words(ctx, 'عينة من حافة الوادي', 'Sample at the valley edge')),
        leaf,
        ornament(ctx.el('div', 'hlc-focus-frame'))
      ]),
      block(ctx, 'hlc-row hlc-field-card', [
        block(ctx, '', [
          ctx.el('small', '', words(ctx, 'تصنيف العينة', 'Specimen classification')),
          ctx.el('h3', '', words(ctx, 'ورقة سدر', 'Jujube leaf')),
          ctx.el('p', '', words(ctx, 'حافة مسنّنة وعروق مقوّسة', 'Serrated edge and curved veins'))
        ]),
        action(
          ctx,
          'hlc-primary',
          words(ctx, marked ? 'تم الحفظ' : 'حفظ الرصد', marked ? 'Saved' : 'Save sighting'),
          function () {
            ctx.set({ saved: !marked });
          },
          marked
        )
      ])
    ]);
  }

  function graphLab(ctx) {
    var graph = ctx.el('div', 'hlc-graph-paper');
    graph.setAttribute('role', 'img');
    graph.setAttribute('aria-label', words(ctx, 'تمثيل منحنى تربيعي', 'Quadratic curve plot'));
    var plot = ctx.el('div', 'hlc-graph-line');
    var dots = block(ctx, 'hlc-graph-points');
    for (var i = 0; i < 21; i++) dots.appendChild(ctx.el('i'));
    add(graph, [plot, dots]);
    var formula = ctx.el('strong', 'hlc-formula');
    formula.dir = 'ltr';
    var range = ctx.el('input', 'hlc-range');
    range.type = 'range';
    range.min = '1';
    range.max = '5';
    range.value = '2';
    var label = ctx.el('label', 'hlc-range-label', words(ctx, 'شدّة الانحناء', 'Curve steepness'));
    label.appendChild(range);
    function plotCurve() {
      var slope = Number(range.value);
      formula.textContent = 'y = ' + slope + 'x²';
      var points = [];
      Array.prototype.forEach.call(dots.children, function (point, index) {
        var y = 75 - slope * Math.pow((index - 10) / 10, 2) * 13;
        var position = index * 5 + '% ' + y + '%';
        points.push(position);
        point.style.insetInlineStart = index * 5 + '%';
        point.style.insetBlockStart = y + '%';
      });
      plot.style.clipPath = 'polygon(' + points.concat(['100% 100%', '0 100%']).join(',') + ')';
    }
    range.addEventListener('input', plotCurve);
    plotCurve();
    return block(ctx, 'hlc-lab', [
      block(ctx, 'hlc-row hlc-lab-head', [
        ctx.el('h3', '', words(ctx, 'كيف يتغيّر المنحنى؟', 'How does the curve change?')),
        formula
      ]),
      graph,
      label
    ]);
  }

  function scrollStory(ctx) {
    var data = [
      [
        'ساحة قليلة الظل',
        'A square with little shade',
        'عند الظهر كان الظل يغطي جزءًا صغيرًا من الساحة.',
        'At midday, shade covered only a small corner of the square.',
        22
      ],
      [
        'صفّ من الأشجار',
        'A row of new trees',
        'أضافت الأشجار ظلًا على طول الممر الرئيسي.',
        'New trees cast shade along the main walkway.',
        43
      ],
      [
        'مساحة أبرد',
        'A cooler place to stay',
        'بعد نمو الأشجار صار معظم الممر مظللًا.',
        'Once the trees grew, most of the walkway was shaded.',
        71
      ]
    ];
    var ratio = ctx.el('strong', 'hlc-story-number');
    var fill = ctx.el('div', 'hlc-story-fill');
    var storyChart = block(ctx, 'hlc-story-chart', [
      ctx.el('small', '', words(ctx, 'نسبة المساحة المظللة', 'Share of area in shade')),
      ratio,
      block(ctx, 'hlc-story-track', [ornament(fill)])
    ]);
    var chapters = block(ctx, 'hlc-story-chapters');
    chapters.tabIndex = 0;
    chapters.setAttribute('role', 'region');
    chapters.setAttribute('aria-label', words(ctx, 'فصول القصة', 'Story chapters'));
    data.forEach(function (entry, i) {
      chapters.appendChild(
        add(ctx.el('section', 'hlc-story-chapter'), [
          ctx.el('small', '', words(ctx, 'الفصل', 'Chapter') + ' ' + ctx.num(i + 1)),
          ctx.el('h3', '', words(ctx, entry[0], entry[1])),
          ctx.el('p', '', words(ctx, entry[2], entry[3]))
        ])
      );
    });
    function showChapter(index) {
      var percent = data[index][4];
      ratio.textContent = ctx.num(percent) + '%';
      fill.style.blockSize = percent + '%';
    }
    chapters.addEventListener('scroll', function () {
      showChapter(Math.min(data.length - 1, Math.round(chapters.scrollTop / Math.max(1, chapters.clientHeight))));
    });
    showChapter(0);
    return block(ctx, 'hlc-story', [storyChart, chapters]);
  }

  function recap(ctx) {
    var steps = [
      [48, 'يوم مشيت فيه هذا الموسم', 'days you walked this season'],
      [12, 'مسارًا جرّبته للمرة الأولى', 'routes you tried for the first time'],
      [86, 'كيلومترًا قطعتها على قدميك', 'kilometers you covered on foot']
    ];
    var index = ctx.state.chapter || 0;
    var shared = Boolean(ctx.state.shareCard);
    var controls = block(
      ctx,
      'hlc-recap-controls',
      steps.map(function (_, i) {
        return action(
          ctx,
          'hlc-recap-dot',
          words(ctx, 'النتيجة', 'Result') + ' ' + ctx.num(i + 1),
          function () {
            ctx.set({ chapter: i, shareCard: false });
          },
          index === i
        );
      })
    );
    return block(ctx, 'hlc-recap hlc-recap-' + index + (shared ? ' hlc-recap-share' : ''), [
      ctx.el('span', 'hlc-recap-eyebrow', words(ctx, 'موسمك على الأقدام', 'Your season on foot')),
      ctx.el('strong', 'hlc-recap-number', ctx.num(steps[index][0])),
      ctx.el('p', '', words(ctx, steps[index][1], steps[index][2])),
      controls,
      action(
        ctx,
        'hlc-recap-action',
        words(
          ctx,
          shared ? 'رجوع إلى الحصاد' : 'معاينة بطاقة المشاركة',
          shared ? 'Back to recap' : 'Preview share card'
        ),
        function () {
          ctx.set({ shareCard: !shared });
        },
        shared
      )
    ]);
  }

  function collection(ctx) {
    var filter = ctx.state.material || 'all';
    var objects = [
      ['وعاء خزفي', 'Glazed bowl', 'خزف', 'Ceramic', 'القرن التاسع عشر', '19th century', 'clay', '56'],
      ['قارورة صغيرة', 'Small flask', 'زجاج', 'Glass', 'القرن العشرون', '20th century', 'glass', '73'],
      ['طبق مزجّج', 'Glazed plate', 'خزف', 'Ceramic', 'القرن الثامن عشر', '18th century', 'clay', '41']
    ];
    var controls = [
      ['all', 'الكل', 'All'],
      ['clay', 'خزف', 'Ceramic'],
      ['glass', 'زجاج', 'Glass']
    ].map(function (item) {
      return action(
        ctx,
        '',
        words(ctx, item[1], item[2]),
        function () {
          ctx.set({ material: item[0] });
        },
        filter === item[0]
      );
    });
    var visible = objects.filter(function (item) {
      return filter === 'all' || item[6] === filter;
    });
    return block(ctx, 'hlc-collection', [
      block(ctx, 'hlc-row hlc-collection-head', [
        ctx.el('h3', '', words(ctx, 'أواني من المجموعة', 'Vessels from the collection')),
        block(ctx, 'hlc-segment', controls)
      ]),
      block(
        ctx,
        'hlc-object-grid',
        visible.map(function (item) {
          return add(ctx.el('article', 'hlc-object'), [
            ornament(block(ctx, 'hlc-object-art', [ctx.el('i', 'hlc-object-' + item[6])])),
            ctx.el('small', 'hlc-index', words(ctx, 'قطعة', 'Object') + ' ' + ctx.num(Number(item[7]))),
            ctx.el('strong', '', words(ctx, item[0], item[1])),
            ctx.el('p', '', words(ctx, item[2] + ' · ' + item[4], item[3] + ' · ' + item[5]))
          ]);
        })
      )
    ]);
  }

  function contactStrip(ctx) {
    var chosen = ctx.state.frame === undefined ? 2 : ctx.state.frame;
    var titles = [
      ['أول الضوء', 'First light'],
      ['ظلّ المنحدر', 'Slope shadow'],
      ['خطّ الأفق', 'Horizon line'],
      ['طرف الهضبة', 'Plateau edge'],
      ['ما قبل الغروب', 'Before sunset'],
      ['آخر الضوء', 'Last light']
    ];
    function landscape(index) {
      return ornament(block(ctx, 'hlc-landscape hlc-view-' + index, [ctx.el('i'), ctx.el('b')]));
    }
    return block(ctx, 'hlc-contact', [
      block(ctx, 'hlc-row hlc-contact-info', [
        ctx.el('h3', '', words(ctx, 'رحلة إلى الهضبة', 'A trip to the plateau')),
        ctx.el(
          'span',
          'hlc-index',
          words(ctx, 'اللقطة', 'Frame') + ' ' + ctx.num(chosen + 1) + ' / ' + ctx.num(titles.length)
        )
      ]),
      block(ctx, 'hlc-contact-main', [
        landscape(chosen),
        ctx.el('span', '', words(ctx, titles[chosen][0], titles[chosen][1]))
      ]),
      block(
        ctx,
        'hlc-contact-frames',
        titles.map(function (title, i) {
          var button = action(
            ctx,
            'hlc-frame',
            '',
            function () {
              ctx.set({ frame: i });
            },
            chosen === i
          );
          button.setAttribute('aria-label', words(ctx, title[0], title[1]));
          return add(button, [landscape(i), ctx.el('span', 'hlc-index', ctx.num(i + 1))]);
        })
      )
    ]);
  }

  function fashion(ctx) {
    return block(ctx, 'hlc-fashion', [
      block(ctx, 'hlc-fashion-copy', [
        ctx.el('small', '', words(ctx, 'تشكيلة الصيف', 'Summer collection')),
        ctx.el('h3', '', words(ctx, 'خارج النمط', 'Outside the pattern')),
        ctx.el('p', '', words(ctx, 'قصّات واسعة وألوان تكسر الرتابة.', 'Roomy cuts and colors that break the routine.'))
      ]),
      ornament(
        block(ctx, 'hlc-fashion-poster', [
          ctx.el('div', 'hlc-portrait-paper'),
          ctx.el('div', 'hlc-shirt'),
          ctx.el('div', 'hlc-fashion-circle'),
          ctx.el('div', 'hlc-fashion-stripe')
        ])
      )
    ]);
  }

  function room(ctx) {
    var rotation = ctx.state.turn || 0;
    var selection = ctx.state.seat || 'sand';
    var scene = block(ctx, 'hlc-room-scene hlc-room-' + selection, [
      ornament(ctx.el('div', 'hlc-room-wall')),
      ornament(ctx.el('div', 'hlc-room-rug')),
      ornament(ctx.el('div', 'hlc-room-seat')),
      ornament(ctx.el('div', 'hlc-room-window'))
    ]);
    scene.style.setProperty('--hlc-turn', (rotation - 1) * 9 + 'deg');
    scene.appendChild(
      action(ctx, 'hlc-room-turn', words(ctx, 'أدر المشهد', 'Rotate room'), function () {
        ctx.set({ turn: (rotation + 1) % 3 });
      })
    );
    return block(ctx, 'hlc-room', [
      scene,
      block(ctx, 'hlc-room-tray', [
        ctx.el('h3', '', words(ctx, 'اختَر المقعد', 'Choose a seat')),
        action(
          ctx,
          'hlc-room-option hlc-room-sand',
          words(ctx, 'مقعد رملي', 'Sand chair'),
          function () {
            ctx.set({ seat: 'sand' });
          },
          selection === 'sand'
        ),
        action(
          ctx,
          'hlc-room-option hlc-room-blue',
          words(ctx, 'مقعد أزرق', 'Blue chair'),
          function () {
            ctx.set({ seat: 'blue' });
          },
          selection === 'blue'
        ),
        action(
          ctx,
          'hlc-room-option hlc-room-stone',
          words(ctx, 'مقعد حجري', 'Stone chair'),
          function () {
            ctx.set({ seat: 'stone' });
          },
          selection === 'stone'
        )
      ])
    ]);
  }

  function grades(ctx) {
    var items = [
      ['ممتاز', 'Excellent', 'آثار استعمال طفيفة جدًا', 'Very light wear', 460],
      ['جيد جدًا', 'Very good', 'علامات خفيفة على الحواف', 'Light marks along the edges', 385],
      ['جيد', 'Good', 'خدوش مرئية على الغلاف', 'Visible scratches on the case', 310]
    ];
    return block(ctx, 'hlc-grades', [
      block(ctx, 'hlc-row hlc-grade-head', [
        ctx.el('h3', '', words(ctx, 'قارن حالة السماعة', 'Compare headphone conditions')),
        ctx.el('span', 'hlc-tag', words(ctx, 'الأداء مفحوص', 'Performance checked'))
      ]),
      block(
        ctx,
        'hlc-grade-grid',
        items.map(function (item) {
          return add(ctx.el('article', 'hlc-grade'), [
            ctx.el('strong', '', words(ctx, item[0], item[1])),
            ctx.el('p', '', words(ctx, item[2], item[3])),
            ctx.el('b', 'hlc-index', ctx.num(item[4]) + ' ' + words(ctx, 'ر.س.', 'SAR'))
          ]);
        })
      )
    ]);
  }

  function editions(ctx) {
    var cover = block(ctx, 'hlc-edition-cover', [
      ctx.el('small', '', words(ctx, 'سلسلة ملاحظات من البر', 'Field notes series')),
      ctx.el('strong', '', words(ctx, 'أثر الريح', 'Trace of wind')),
      ornament(ctx.el('i'))
    ]);
    return block(ctx, 'hlc-edition', [
      cover,
      block(ctx, 'hlc-edition-info', [
        ctx.el('p', 'hlc-index', words(ctx, 'نسخة', 'Copy') + ' ' + ctx.num(18) + ' / ' + ctx.num(75)),
        ctx.el('h3', '', words(ctx, 'طبعة محدودة', 'Limited edition')),
        ctx.el('p', '', words(ctx, 'مطبوع بحبرين على ورق قطني', 'Two-color print on cotton paper')),
        ctx.el('p', '', words(ctx, 'رسم وتحرير فريق المرسم', 'Illustrated and edited by the studio'))
      ])
    ]);
  }

  function deviceGuide(ctx) {
    var index = ctx.state.part || 0;
    var parts = [
      ['قرص التحكم', 'Control dial', 'لفّ القرص لتعديل المستوى.', 'Turn the dial to adjust the level.'],
      ['مؤشر التشغيل', 'Status indicator', 'يضيء عند تشغيل الجهاز.', 'Lights when the device is on.'],
      ['منفذ الشحن', 'Charging port', 'صل الكابل لشحن الجهاز.', 'Connect the cable to recharge the device.']
    ];
    var sketch = block(ctx, 'hlc-device-sketch', [
      ornament(ctx.el('div', 'hlc-device-dial')),
      ornament(ctx.el('div', 'hlc-device-light')),
      ornament(ctx.el('div', 'hlc-device-port'))
    ]);
    parts.forEach(function (part, i) {
      var mark = action(
        ctx,
        'hlc-hotspot hlc-hotspot-' + i,
        ctx.num(i + 1),
        function () {
          ctx.set({ part: i });
        },
        index === i
      );
      mark.setAttribute('aria-label', words(ctx, part[0], part[1]));
      sketch.appendChild(mark);
    });
    return block(ctx, 'hlc-device', [
      sketch,
      block(ctx, 'hlc-device-info', [
        ctx.el('small', 'hlc-index', words(ctx, 'طراز', 'Model') + ' A-02'),
        ctx.el('h3', '', words(ctx, parts[index][0], parts[index][1])),
        ctx.el('p', '', words(ctx, parts[index][2], parts[index][3]))
      ])
    ]);
  }

  function pointOfSale(ctx) {
    var cart = ctx.state.order || [0, 0, 0];
    var prices = [12, 9, 16];
    var paid = Boolean(ctx.state.paid);
    var sum = cart.reduce(function (total, quantity, i) {
      return total + prices[i] * quantity;
    }, 0);
    var products = [
      ['قهوة', 'Coffee'],
      ['شاي', 'Tea'],
      ['معجّنات', 'Pastry']
    ];
    var keys = products.map(function (entry, i) {
      return action(ctx, 'hlc-pos-key', words(ctx, entry[0], entry[1]) + ' · ' + ctx.num(prices[i]), function () {
        var next = paid ? [0, 0, 0] : cart.slice();
        next[i]++;
        ctx.set({ order: next, paid: false });
      });
    });
    var reset = action(ctx, 'hlc-pos-clear', words(ctx, 'مسح الطلب', 'Clear order'), function () {
      ctx.set({ order: [0, 0, 0], paid: false });
    });
    var checkout = action(ctx, 'hlc-pos-pay', words(ctx, 'إتمام الدفع', 'Finish payment'), function () {
      ctx.set({ paid: true });
    });
    reset.disabled = !sum;
    checkout.disabled = !sum || paid;
    return block(ctx, 'hlc-pos', [
      block(ctx, 'hlc-pos-keys', keys.concat([reset])),
      block(ctx, 'hlc-pos-total', [
        ctx.el('span', '', words(ctx, paid ? 'تم الدفع' : 'إجمالي الطلب', paid ? 'Paid' : 'Order total')),
        ctx.el('strong', 'hlc-index', ctx.num(sum) + ' ' + words(ctx, 'ر.س.', 'SAR')),
        checkout
      ])
    ]);
  }

  H.layoutSamples.c = {
    css: `
.hlc-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .8rem; }
.hlc-row h3, [class^="hlc-"] h3, [class^="hlc-"] p { margin-block: 0; }
.hlc-row h3, [class^="hlc-"] h3 { font-family: var(--font-heading, inherit); font-weight: 700; }
.hlc-button { appearance: none; padding: .55rem .75rem; border: 1px solid var(--color-border); border-radius: var(--radius-md, 8px); background: var(--color-surface); color: var(--color-on-surface); font: inherit; cursor: pointer; }
.hlc-button:focus-visible, .hlc-story-chapters:focus-visible, .hlc-range:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.hlc-button:disabled { opacity: .62; cursor: default; }
.hlc-button[aria-pressed="true"], .hlc-primary { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }
.hlc-segment { display: flex; flex-wrap: wrap; gap: .35rem; }
.hlc-index { font-variant-numeric: tabular-nums; }
.hlc-tag { padding: .25rem .5rem; border: 1px solid var(--color-border); border-radius: 1rem; font-size: .8em; }

.hlc-mosaic { display: grid; gap: 1rem; }
.hlc-mosaic-head h3 { font-size: clamp(1.15rem, 4vw, 2.2rem); }
.hlc-mosaic-tiles { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); grid-auto-rows: minmax(.65rem, 2.2vw); gap: .24rem; }
.hlc-category-0 { --hlc-category: var(--color-primary); }
.hlc-category-1 { --hlc-category: var(--color-secondary); }
.hlc-category-2 { --hlc-category: var(--color-on-surface); }
.hlc-mosaic-tiles i, .hlc-mosaic-mark { background: var(--hlc-category); }
.hlc-mosaic-key { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr)); gap: .55rem; }
.hlc-mosaic-item { display: grid; align-items: center; grid-template-columns: auto 1fr auto; gap: .35rem; border-block-start: 1px solid var(--color-border); padding-block: .45rem; font-size: .85em; }
.hlc-mosaic-mark { inline-size: .65rem; block-size: .65rem; }

.hlc-field { display: grid; overflow: hidden; gap: .6rem; }
.hlc-field-view { position: relative; display: grid; align-items: center; justify-items: center; min-block-size: 12rem; overflow: hidden; background: color-mix(in srgb, var(--color-primary) 55%, var(--color-on-surface)); border-radius: var(--radius-lg, 16px); }
.hlc-field-location { position: absolute; inset-block-start: .7rem; inset-inline-start: .7rem; color: var(--color-on-surface); background: var(--color-surface); border-radius: 1rem; padding: .2rem .6rem; font-size: .75em; z-index: 1; }
.hlc-focus-frame { position: absolute; inset: 19% 21%; border: 1px dashed color-mix(in srgb, var(--color-background) 75%, transparent); border-radius: 1rem; }
.hlc-leaf { position: relative; inline-size: 3.7rem; block-size: 6.4rem; border: 1px solid var(--color-secondary); border-radius: 77% 10% 76% 14%; background: var(--color-primary); transform: rotate(22deg); }
.hlc-leaf::before { content: ''; position: absolute; inset-inline-start: 46%; inset-block: 13% 0; border-inline-start: 1px solid var(--color-secondary); transform: rotate(18deg); }
.hlc-leaf i { position: absolute; inline-size: 60%; border-block-end: 1px solid var(--color-secondary); transform: rotate(28deg); inset-inline-start: 19%; }
.hlc-leaf i:nth-child(1) { inset-block-start: 27%; }
.hlc-leaf i:nth-child(2) { inset-block-start: 42%; }
.hlc-leaf i:nth-child(3) { inset-block-start: 58%; }
.hlc-leaf i:nth-child(4) { inset-block-start: 73%; }
.hlc-leaf i:nth-child(5) { inset-block-start: 86%; inline-size: 42%; }
.hlc-field-card { border: 1px solid var(--color-border); border-inline-start: .3rem solid var(--color-primary); border-radius: var(--radius-md, 8px); background: var(--color-surface); padding: .75rem; }
.hlc-field-card small, .hlc-field-card p { color: var(--color-muted-text); }

.hlc-lab { display: grid; gap: .75rem; }
.hlc-lab-head { align-items: baseline; }
.hlc-formula { font-family: var(--font-mono, monospace); }
.hlc-graph-paper { position: relative; overflow: hidden; min-block-size: 10rem; border: 1px solid var(--color-border); background-color: var(--color-surface); background-image: linear-gradient(to right, color-mix(in srgb, var(--color-primary) 25%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-primary) 25%, transparent) 1px, transparent 1px); background-size: 10% 20%; direction: ltr; }
.hlc-graph-paper::before, .hlc-graph-paper::after { content: ''; position: absolute; background: var(--color-primary); }
.hlc-graph-paper::before { inset-block: 0; inset-inline-start: 50%; inline-size: 1px; }
.hlc-graph-paper::after { inset-inline: 0; inset-block-start: 75%; block-size: 1px; }
.hlc-graph-line, .hlc-graph-points { position: absolute; inset: 0; }
.hlc-graph-line { background: color-mix(in srgb, var(--color-secondary) 27%, transparent); }
.hlc-graph-points i { position: absolute; inline-size: .42rem; block-size: .42rem; border-radius: 50%; background: var(--color-secondary); transform: translate(-50%, -50%); }
.hlc-range-label { display: grid; grid-template-columns: max-content minmax(0, 1fr); align-items: center; gap: .65rem; }
.hlc-range { inline-size: 100%; margin: 0; accent-color: var(--color-primary); }

.hlc-story { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); min-block-size: 11rem; overflow: hidden; border: 1px solid var(--color-border); }
.hlc-story-chart { display: grid; align-content: center; justify-items: center; gap: .2rem; padding: .5rem; text-align: center; background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }
.hlc-story-number { font-size: clamp(1.3rem, 5vw, 3rem); line-height: 1.05; }
.hlc-story-track { position: relative; min-block-size: 3.5rem; inline-size: min(48%, 2rem); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }
.hlc-story-fill { position: absolute; inset-inline: 0; inset-block-end: 0; background: var(--color-primary); }
.hlc-story-chapters { block-size: 11rem; overflow: auto; scroll-snap-type: y mandatory; scrollbar-width: thin; }
.hlc-story-chapter { box-sizing: border-box; min-block-size: 100%; scroll-snap-align: start; align-content: center; padding: .7rem .8rem; border-block-end: 1px solid var(--color-border); }
.hlc-story-chapter small { color: var(--color-muted-text); }

.hlc-recap { position: relative; isolation: isolate; min-block-size: 12rem; overflow: hidden; display: grid; justify-items: center; align-content: center; gap: .45rem; padding: 1rem .7rem; text-align: center; border-radius: var(--radius-lg, 15px); background: var(--color-primary); color: var(--color-on-primary); }
.hlc-recap::before, .hlc-recap::after { content: ''; z-index: -1; position: absolute; inset-inline-start: -3rem; inset-block-end: -5rem; inline-size: 12rem; aspect-ratio: 1; border-radius: 50%; border: 1.1rem solid currentColor; opacity: .14; }
.hlc-recap::after { inset-inline: auto -3rem; inset-block: -5rem auto; }
.hlc-recap-1 { background: var(--color-secondary); color: var(--color-on-secondary); }
.hlc-recap-2 { background: var(--color-on-surface); color: var(--color-background); }
.hlc-recap-share { outline: .25rem double currentColor; outline-offset: -.65rem; }
.hlc-recap-number { font-family: var(--font-heading, inherit); font-size: clamp(3rem, 11vw, 6rem); line-height: 1; }
.hlc-recap-controls { display: flex; flex-wrap: wrap; justify-content: center; gap: .35rem; }
.hlc-button.hlc-recap-dot, .hlc-button.hlc-recap-action { padding: .28rem .55rem; background: transparent; border-color: currentColor; color: inherit; font-size: .75em; }
.hlc-button.hlc-recap-dot[aria-pressed="true"] { text-decoration: underline; text-underline-offset: .2em; }
.hlc-recap-action:focus-visible, .hlc-recap-dot:focus-visible { outline-color: currentColor; }

.hlc-collection, .hlc-grades { display: grid; gap: .7rem; }
.hlc-object-grid, .hlc-grade-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.25rem), 1fr)); gap: .55rem; }
.hlc-object { display: grid; gap: .22rem; align-content: start; padding-block-end: .5rem; border-block-end: 1px solid var(--color-border); }
.hlc-object-art { position: relative; overflow: hidden; display: grid; place-items: center; min-block-size: 5.5rem; background: var(--color-surface); border: 1px solid var(--color-border); }
.hlc-object-art::after { content: ''; position: absolute; inset-inline: 14%; inset-block-end: 18%; border-block-end: 1px solid var(--color-border); }
.hlc-object-art i { inline-size: 3.3rem; block-size: 1.8rem; background: color-mix(in srgb, var(--color-primary) 40%, var(--color-surface)); border: 1px solid var(--color-border); }
.hlc-object-art .hlc-object-clay { border-radius: 5% 5% 65% 65%; }
.hlc-object-art .hlc-object-glass { inline-size: 1.75rem; block-size: 2.9rem; border-radius: 25% 25% 38% 38%; clip-path: polygon(28% 0, 72% 0, 77% 24%, 100% 45%, 98% 100%, 2% 100%, 0 45%, 23% 24%); }
.hlc-object small, .hlc-object p, .hlc-grade p { color: var(--color-muted-text); font-size: .79em; }

.hlc-contact { display: grid; gap: .5rem; padding: .6rem; background: color-mix(in srgb, var(--color-surface) 85%, var(--color-on-surface)); color: var(--color-on-surface); }
.hlc-contact-info { padding-inline: .25rem; }
.hlc-contact-info span { color: var(--color-muted-text); font-size: .8em; }
.hlc-contact-main { position: relative; }
.hlc-contact-main > span { position: absolute; inset-inline-start: .4rem; inset-block-end: .4rem; padding: .15rem .4rem; color: var(--color-on-surface); background: var(--color-surface); font-size: .78em; }
.hlc-landscape { position: relative; overflow: hidden; background: linear-gradient(180deg, color-mix(in srgb, var(--color-secondary) 40%, var(--color-surface)), var(--color-surface)); min-block-size: 2.35rem; }
.hlc-contact-main .hlc-landscape { min-block-size: 7rem; }
.hlc-landscape i, .hlc-landscape b { position: absolute; inset: 0; }
.hlc-landscape i { background: color-mix(in srgb, var(--color-primary) 53%, var(--color-surface)); clip-path: polygon(0 68%, 27% 45%, 46% 60%, 68% 32%, 100% 46%, 100% 100%, 0 100%); transform: translateY(var(--hlc-horizon, 0%)); }
.hlc-landscape b { background: color-mix(in srgb, var(--color-secondary) 30%, var(--color-on-surface)); clip-path: polygon(0 81%, 33% 58%, 62% 72%, 85% 59%, 100% 71%, 100% 100%, 0 100%); opacity: .75; transform: translateY(var(--hlc-ridge, 0%)); }
.hlc-view-0 { --hlc-horizon: 13%; --hlc-ridge: 4%; }
.hlc-view-1 { --hlc-horizon: 4%; --hlc-ridge: 11%; }
.hlc-view-3 { --hlc-horizon: -6%; --hlc-ridge: 6%; }
.hlc-view-4 { --hlc-horizon: -14%; --hlc-ridge: -6%; }
.hlc-view-5 { --hlc-horizon: -18%; --hlc-ridge: -14%; }
.hlc-contact-frames { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: .2rem; }
.hlc-button.hlc-frame { display: grid; padding: .15rem; border-radius: 0; font-size: .75em; }
.hlc-button.hlc-frame[aria-pressed="true"] { background: var(--color-surface); color: var(--color-on-surface); outline: 1px solid var(--color-primary); }

.hlc-fashion { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); overflow: hidden; min-block-size: 11rem; }
.hlc-fashion-copy { display: grid; align-content: center; gap: .35rem; z-index: 1; }
.hlc-fashion-copy h3 { font-size: clamp(1.4rem, 5vw, 3.2rem); line-height: 1.06; }
.hlc-fashion-copy small { color: var(--color-muted-text); }
.hlc-fashion-copy p { font-size: .9em; }
.hlc-fashion-poster { position: relative; isolation: isolate; }
.hlc-portrait-paper { position: absolute; inset: 10% 14% 12% 16%; background: var(--color-secondary); transform: rotate(-12deg); }
.hlc-shirt { position: absolute; inset: 16% 4% 4% 8%; background: var(--color-primary); clip-path: polygon(27% 12%, 38% 4%, 44% 12%, 56% 12%, 63% 4%, 75% 12%, 96% 37%, 79% 54%, 70% 44%, 78% 91%, 22% 91%, 29% 44%, 20% 54%, 4% 37%); transform: rotate(9deg); }
.hlc-fashion-circle { position: absolute; inline-size: 28%; aspect-ratio: 1; inset-inline-end: 4%; inset-block-start: 4%; border: .3rem solid var(--color-on-surface); border-radius: 50%; }
.hlc-fashion-stripe { position: absolute; inset-inline-start: 3%; inset-block-end: 13%; inline-size: 40%; block-size: .55rem; background: var(--color-on-surface); transform: rotate(12deg); }

.hlc-room { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: .55rem; }
.hlc-room-scene { position: relative; min-block-size: 11rem; overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg, 12px); background: var(--color-surface); }
.hlc-room-wall { position: absolute; inset: 8% 9% 25%; border: 1px solid var(--color-border); border-block-end-width: 2px; transform: skewY(var(--hlc-turn, 0deg)); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); }
.hlc-room-rug { position: absolute; inset: 58% 14% 14%; border-radius: 35%; transform: skewX(var(--hlc-turn, 0deg)); background: color-mix(in srgb, var(--color-primary) 34%, var(--color-surface)); }
.hlc-room-window { position: absolute; inset: 18% auto auto 23%; inline-size: 24%; block-size: 24%; background: color-mix(in srgb, var(--color-secondary) 20%, var(--color-surface)); border: 1px solid var(--color-border); transform: skewY(var(--hlc-turn, 0deg)); }
.hlc-room-seat { position: absolute; inset: 48% 31% 23%; border-block-end: .42rem double var(--color-on-surface); border-radius: .6rem .6rem .1rem .1rem; background: var(--hlc-seat); transform: skewY(var(--hlc-turn, 0deg)); }
.hlc-room-sand { --hlc-seat: var(--color-primary); }
.hlc-room-blue { --hlc-seat: var(--color-secondary); }
.hlc-room-stone { --hlc-seat: var(--color-muted-text); }
.hlc-room-tray { display: grid; align-content: center; gap: .35rem; }
.hlc-room-tray h3 { font-size: .9em; }
.hlc-button.hlc-room-turn { position: absolute; inset-block-end: .35rem; inset-inline-start: .35rem; padding: .3rem .5rem; font-size: .73em; }
.hlc-button.hlc-room-option { min-inline-size: 0; padding: .35rem; text-align: start; font-size: .78em; }
.hlc-room-option::before { content: ''; display: inline-block; margin-inline-end: .35rem; inline-size: .5rem; block-size: .5rem; background: var(--hlc-seat, var(--color-primary)); border: 1px solid currentColor; border-radius: 50%; }

.hlc-grade { display: grid; gap: .3rem; border: 1px solid var(--color-border); background: var(--color-surface); border-radius: var(--radius-md, 8px); padding: .55rem; }
.hlc-grade strong { display: block; padding-block-end: .38rem; border-block-end: .18rem solid var(--color-secondary); font-size: 1.1em; }
.hlc-grade:nth-child(2) strong { border-color: var(--color-primary); }
.hlc-grade:nth-child(3) strong { border-color: var(--color-border); }
.hlc-grade b { align-self: end; font-size: 1.05em; }

.hlc-edition { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 5fr); gap: .75rem; }
.hlc-edition-cover { position: relative; display: grid; align-content: space-between; min-block-size: 10.5rem; overflow: hidden; padding: .7rem; border-inline-start: .35rem solid var(--color-secondary); background: var(--color-primary); color: var(--color-on-primary); }
.hlc-edition-cover strong { position: relative; z-index: 1; max-inline-size: 9rem; font-family: var(--font-heading, inherit); font-size: clamp(1.15rem, 4vw, 2.6rem); line-height: 1.05; }
.hlc-edition-cover i { position: absolute; inset: 24% 14% 5%; border-radius: 50%; background: repeating-radial-gradient(ellipse at 40% 72%, transparent 0 6px, currentColor 7px 8px); opacity: .24; transform: rotate(21deg); }
.hlc-edition-info { display: grid; gap: .3rem; align-content: center; border-block: 1px solid var(--color-border); }
.hlc-edition-info .hlc-index { font-size: clamp(1.05rem, 3vw, 1.7rem); }
.hlc-edition-info p { font-size: .85em; }

.hlc-device { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: center; gap: .6rem; }
.hlc-device-sketch { position: relative; min-block-size: 9rem; border: 1px solid var(--color-border); background-color: var(--color-surface); background-image: repeating-linear-gradient(0deg, transparent 0 17px, color-mix(in srgb, var(--color-border) 32%, transparent) 17px 18px); }
.hlc-device-sketch::before { content: ''; position: absolute; inset: 18% 23%; border: 2px solid var(--color-on-surface); border-radius: 9px; background: var(--color-surface); }
.hlc-device-dial, .hlc-device-light, .hlc-device-port { position: absolute; border: 1px solid var(--color-on-surface); }
.hlc-device-dial { inset-block-start: 32%; inset-inline-start: 31%; inline-size: 20%; aspect-ratio: 1; border-radius: 50%; }
.hlc-device-light { inset-block-start: 42%; inset-inline-end: 32%; inline-size: 6%; aspect-ratio: 1; border-radius: 50%; background: var(--color-primary); }
.hlc-device-port { inset-block-end: 24%; inset-inline-end: 37%; inline-size: 14%; block-size: 6%; border-radius: .3rem; }
.hlc-button.hlc-hotspot { position: absolute; display: grid; place-items: center; min-inline-size: 2rem; min-block-size: 2rem; padding: 0; border-radius: 50%; font-size: .8em; border-color: var(--color-primary); }
.hlc-hotspot-0 { inset-block-start: 8%; inset-inline-start: 10%; }
.hlc-hotspot-1 { inset-block-start: 16%; inset-inline-end: 9%; }
.hlc-hotspot-2 { inset-block-end: 3%; inset-inline-end: 13%; }
.hlc-device-info { display: grid; gap: .25rem; }
.hlc-device-info small { color: var(--color-muted-text); }
.hlc-device-info p { font-size: .88em; }

.hlc-pos { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: .55rem; }
.hlc-pos-keys { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .35rem; }
.hlc-button.hlc-pos-key, .hlc-button.hlc-pos-clear, .hlc-button.hlc-pos-pay { padding: .45rem .3rem; line-height: 1.12; min-block-size: 2.8rem; }
.hlc-button.hlc-pos-key { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }
.hlc-button.hlc-pos-pay { color: var(--color-on-secondary); background: var(--color-secondary); border-color: var(--color-secondary); }
.hlc-pos-total { display: grid; align-content: center; gap: .3rem; padding: .5rem; border: 1px solid var(--color-border); border-radius: var(--radius-md, 8px); background: var(--color-surface); min-inline-size: 0; }
.hlc-pos-total strong { font-size: clamp(1rem, 4vw, 1.8rem); }
    `,
    drawings: {
      'data-mosaic': mosaic,
      'field-lens': fieldLens,
      'graph-lab': graphLab,
      'scroll-story': scrollStory,
      'personal-recap': recap,
      'collection-index': collection,
      'contact-strip': contactStrip,
      'fashion-cutouts': fashion,
      'room-studio': room,
      'condition-grades': grades,
      'numbered-editions': editions,
      'illustrated-device-guide': deviceGuide,
      'touch-point-of-sale': pointOfSale
    }
  };
})();
