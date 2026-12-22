/*
 * Pattern «Uploading files» (catalog plan, phase 3, batch 5, 2026-12-08): putting files into a product: attaching
 * files to a conversation or a request, the photos of a listing, importing a spreadsheet. Three forms: a drop area
 * with a file list, a photos grid with a cover, a spreadsheet import with column matching. Each form is its markup
 * (a tree that js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words.
 * Small screens first; the second layout starts at 768px.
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

  // The attached files: the type's badge and tint, the name, the size, the state (done, busy with its percent, fail).
  var FILES = [
    ['PDF', 'pdf', both('كشف حساب نوفمبر.pdf', 'November statement.pdf'), both('2.4 ميجابايت', '2.4 MB'), 'done'],
    ['XLSX', 'xls', both('مبيعات الربع الرابع.xlsx', 'Q4 sales.xlsx'), both('860 كيلوبايت', '860 KB'), 'done'],
    [
      'JPG',
      'img',
      both('صورة الفاتورة.jpg', 'Invoice photo.jpg'),
      both('7.7 من 12 ميجابايت', '7.7 of 12 MB'),
      'busy',
      64
    ],
    ['DOCX', 'doc', both('عقد الإيجار.docx', 'Lease contract.docx'), both('3.1 ميجابايت', '3.1 MB'), 'fail']
  ];
  // The listing's photos: the room, the tint of its drawing, the percent while it uploads.
  var PHOTOS = [
    [both('الواجهة', 'Front'), 'a'],
    [both('الصالة', 'Living room'), 'b'],
    [both('المطبخ', 'Kitchen'), 'c'],
    [both('غرفة النوم الرئيسية', 'Main bedroom'), 'a'],
    [both('دورة المياه', 'Bathroom'), 'b'],
    [both('السطح', 'Roof terrace'), 'c'],
    [both('غرفة الأطفال', 'Kids’ room'), 'b', 72],
    [both('المجلس', 'Majlis'), 'a', 18]
  ];
  // The spreadsheet's columns: the file's header, a sample value, the field it goes to (null: not matched).
  var FIELDS = [
    both('الاسم الكامل', 'Full name'),
    both('رقم الجوال', 'Mobile number'),
    both('البريد الإلكتروني', 'Email'),
    both('المدينة', 'City'),
    both('السجل التجاري', 'Commercial registration'),
    both('لا تستورد هذا العمود', 'Do not import this column')
  ];
  var COLUMNS = [
    [both('اسم العميل', 'Customer name'), both('نورة الشهري', 'Noura Alshehri'), 0],
    [both('جوال', 'Mobile'), '0551234870', 1],
    [both('الإيميل', 'E-mail'), 'noura.alshehri@gmail.com', 2],
    [both('المدينة', 'City'), both('الرياض', 'Riyadh'), 3],
    [both('رقم السجل', 'Reg. no.'), '1010456789', null]
  ];
  // The first rows: the file's row number, the cells, the problem (the cell it is in, the reason).
  var ROWS = [
    [
      '2',
      [both('نورة الشهري', 'Noura Alshehri'), '0551234870', 'noura.alshehri@gmail.com', both('الرياض', 'Riyadh')],
      null
    ],
    ['3', [both('فيصل الغامدي', 'Faisal Alghamdi'), '0509876123', 'f.ghamdi@hotmail.com', both('جدة', 'Jeddah')], null],
    [
      '4',
      [both('هيا المطيري', 'Haya Almutairi'), '054321987', 'haya.mutairi@gmail.com', both('الدمام', 'Dammam')],
      [1, both('رقم الجوال 9 أرقام، والمطلوب 10', 'The mobile number has 9 digits, not 10')]
    ],
    [
      '5',
      [both('تركي السبيعي', 'Turki Alsubaie'), '0566554433', 'turki.subaie@gmail', both('الخبر', 'Khobar')],
      [2, both('البريد بلا نطاق كامل', 'The email has no full domain')]
    ],
    [
      '6',
      [both('أمل الزهراني', 'Amal Alzahrani'), '0533221100', 'amal.zahrani@outlook.com', both('مكة المكرمة', 'Makkah')],
      null
    ]
  ];

  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // The secondary key and the primary one.
  function keysCss(c) {
    return (
      '.' +
      c +
      '-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; text-decoration: none; }\n' +
      '.' +
      c +
      '-cta { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 600; text-decoration: none; }\n'
    );
  }
  function headCss(c) {
    return (
      '.' +
      c +
      '-head { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
      '.' +
      c +
      '-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }
  function bar(c, pct, label) {
    return h(
      'div.' + c + '-bar',
      {
        role: 'progressbar',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
        'aria-valuenow': String(pct),
        'aria-label': label
      },
      h('span', { style: 'inline-size: ' + pct + '%' })
    );
  }
  function barCss(c) {
    return (
      '.' +
      c +
      '-bar { block-size: 6px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); overflow: hidden; }\n' +
      '.' +
      c +
      '-bar span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  return {
    id: 'upload',
    forms: [
      {
        id: 'drop',
        name: both('منطقة إفلات وقائمة', 'Drop area and list'),
        fit: both(
          'لإرفاق ملفات بمحادثة أو طلب أو معاملة: مستندات، جداول وصور',
          'For attaching files to a conversation, a request or an application: documents, sheets and pictures'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت يقول من يقرأ الملفات ومتى تُحذف.',
            'ثم منطقة الإفلات: مربع عريض بإطار متقطع على لون فاتح من الأساسي، في وسطه دائرة فيها سهم رفع، ثم «اسحب الملفات إلى هنا أو اختر من جهازك» («اختر» مفتاح بشكل رابط يفتح نافذة الملفات)، ثم «أو الصقها هنا (Ctrl+V)»، ثم سطر الأنواع والحدود (PDF وWord وExcel وCSV والصور؛ حتى 10 ملفات و20 ميجابايت للملف)، وعلى الجوال زر «التقط صورة». حين يُسحب ملف فوقها يصير الإطار متصلًا بلون الأساسي.',
            'ثم رأس القائمة: «الملفات» في البداية، والعدّاد «4 من 10 ملفات» بأرقام باهتة في النهاية.',
            'ثم الملفات صفوفًا في بطاقة واحدة يفصل بينها خط رفيع: شارة النوع بامتداده (PDF بلون فاتح من الخطر، Excel من النجاح، Word من المعلومات، الصورة من التحذير)، ثم الاسم في سطر واحد يُقطع بـ«…»، وتحته: للمرفوع الحجم و«✓ تم الرفع»؛ للجاري شريط تقدّم رفيع ثم النسبة والحجم المرفوع والوقت الباقي، ومفتاح «إلغاء»؛ وللمتعثر سطر بلون الخطر يبدأ بـ«!» فيه السبب، ثم «أعد المحاولة» و«إزالة». ولكل ملف مفتاح «إزالة» في نهاية صفه.',
            'في الأسفل: سطر حالة باهت (كم جاهز، كم يُرفع، كم تعثّر)، ثم «إلغاء» ثانويًا و«إرفاق بالرسالة» أساسيًا في نهاية السطر.',
            'في محادثة يفتح مفتاح الإرفاق هذه النافذة، وبعدها تصير الملفات شرائح صغيرة فوق حقل الرسالة (النوع والاسم والحجم وشريط رفيع و×)، ويبقى للمحادثة رأسها وقائمة ملفاتها.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 640px، ومنطقة الإفلات أعلى، وزر الكاميرا مخفي، ومفاتيح كل صف في نهايته دائمًا.'
          ],
          [
            'At the top: the title and a muted line saying who reads the files and when they are deleted.',
            'Then the drop area: a wide box with a dashed border on a light tint of the primary, with in its middle a circle holding an upload arrow, then «Drag files here or choose from your device» («choose» a link-styled key that opens the file picker), then «or paste them here (Ctrl+V)», then the types and limits line (PDF, Word, Excel, CSV and pictures; up to 10 files, 20 MB each), and on a phone a «Take a photo» key. While a file is dragged over it the border turns solid in the primary color.',
            'Then the list head: «Files» at the start and the counter «4 of 10 files» in muted numerals at the end.',
            'Then the files as rows in one card split by thin lines: a type badge with the extension (PDF on a light tint of the danger color, Excel of the success, Word of the info, a picture of the warning), then the name on one line cut with «…», and under it: for a done file its size and «✓ Uploaded»; for one uploading a thin progress bar, then the percent, the size so far and the time left, and a «Cancel» key; for a failed one a line in the danger color starting with «!» giving the reason, then «Try again» and «Remove». Every file has a «Remove» key at the end of its row.',
            'At the bottom: a muted status line (how many are ready, uploading, failed), then «Cancel» as a secondary key and «Attach to message» as the primary at the end of the line.',
            'In a chat the attach key opens this window, and the files then become small chips above the message field (type, name, size, a thin bar and ×); the chat keeps its header and its list of files.',
            'From 768px: one centered column at most 640px wide, a taller drop area, the camera key hidden, and each row’s keys always at its end.'
          ]
        ),
        boxed: {
          ar: ['دائرة فيها سهم رفع', 'سهم رفع في حاويته'],
          en: ['a circle holding an upload arrow', 'an upload arrow in its container (Iconography)']
        },
        icons: ['pt-updrop-icon'],
        tree: h(
          'main.pt-updrop',
          h(
            'header.pt-updrop-head',
            h('h1', both('إرفاق الملفات', 'Attach files')),
            h(
              'p',
              both(
                'يقرؤها المساعد في هذه المحادثة، وتُحذف معها.',
                'The assistant reads them in this conversation; they are deleted with it.'
              )
            )
          ),
          h(
            'section.pt-updrop-zone',
            { 'aria-label': both('منطقة الإفلات', 'Drop area') },
            h('span.pt-updrop-icon', { 'aria-hidden': 'true' }, '↑'),
            h(
              'p.pt-updrop-call',
              both('اسحب الملفات إلى هنا أو ', 'Drag files here or '),
              h(
                'label.pt-updrop-pick',
                h('input.pt-updrop-sr', {
                  type: 'file',
                  multiple: '',
                  accept: '.pdf,.doc,.docx,.xls,.xlsx,.csv,image/*'
                }),
                both('اختر من جهازك', 'choose from your device')
              )
            ),
            h('p.pt-updrop-hint', both('أو الصقها هنا (Ctrl+V)', 'or paste them here (Ctrl+V)')),
            h(
              'p.pt-updrop-limits',
              both(
                'PDF وWord وExcel وCSV والصور · حتى 10 ملفات، 20 ميجابايت للملف',
                'PDF, Word, Excel, CSV and pictures · up to 10 files, 20 MB each'
              )
            ),
            h(
              'button.pt-updrop-btn.pt-updrop-camera',
              { type: 'button' },
              h('span', { 'aria-hidden': 'true' }, '◉'),
              both('التقط صورة', 'Take a photo')
            )
          ),
          h(
            'section.pt-updrop-list',
            { 'aria-labelledby': 'pt-updrop-title' },
            h(
              'div.pt-updrop-listhead',
              h('h2', { id: 'pt-updrop-title' }, both('الملفات', 'Files')),
              h('p.pt-updrop-count', both('4 من 10 ملفات', '4 of 10 files'))
            ),
            h(
              'ul.pt-updrop-files',
              FILES.map(function (f) {
                var body;
                var acts;
                if (f[4] === 'done') {
                  body = h(
                    'p.pt-updrop-meta',
                    h('span.pt-updrop-num', f[3]),
                    h('span.pt-updrop-ok', both('✓ تم الرفع', '✓ Uploaded'))
                  );
                  acts = h(
                    'button.pt-updrop-quiet',
                    { type: 'button', 'aria-label': both('إزالة ' + f[2].ar, 'Remove ' + f[2].en) },
                    both('إزالة', 'Remove')
                  );
                } else if (f[4] === 'busy') {
                  body = [
                    bar('pt-updrop', f[5], f[2]),
                    h(
                      'p.pt-updrop-meta',
                      h('b.pt-updrop-num', f[5] + '%'),
                      h('span.pt-updrop-num', f[3]),
                      h('span', both('يتبقى 6 ثوانٍ', '6 seconds left'))
                    )
                  ];
                  acts = h(
                    'button.pt-updrop-quiet',
                    { type: 'button', 'aria-label': both('إلغاء رفع ' + f[2].ar, 'Cancel uploading ' + f[2].en) },
                    both('إلغاء', 'Cancel')
                  );
                } else {
                  body = h(
                    'p.pt-updrop-err',
                    both('! تعذّر الرفع: انقطع الاتصال. ', '! Could not upload: the connection dropped. '),
                    h('span.pt-updrop-num', f[3])
                  );
                  acts = [
                    h('button.pt-updrop-retry', { type: 'button' }, both('أعد المحاولة', 'Try again')),
                    h('button.pt-updrop-quiet', { type: 'button' }, both('إزالة', 'Remove'))
                  ];
                }
                return h(
                  'li.pt-updrop-file.pt-updrop-' + f[4],
                  h('span.pt-updrop-type.pt-updrop-' + f[1], f[0]),
                  h('div.pt-updrop-body', h('p.pt-updrop-name', h('bdi', f[2])), body),
                  h('div.pt-updrop-acts', acts)
                );
              })
            )
          ),
          h(
            'footer.pt-updrop-foot',
            h('p', { role: 'status' }, both('ملفان جاهزان، وملف يُرفع، وملف تعثّر', '2 ready, 1 uploading, 1 failed')),
            h(
              'div',
              h('button.pt-updrop-btn', { type: 'button' }, both('إلغاء', 'Cancel')),
              h('button.pt-updrop-cta', { type: 'button' }, both('إرفاق بالرسالة', 'Attach to message'))
            )
          )
        ),
        css:
          '.pt-updrop' +
          BASE +
          headCss('pt-updrop') +
          srCss('pt-updrop') +
          keysCss('pt-updrop') +
          '.pt-updrop-zone { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-5) var(--space-4); text-align: center; border: 2px dashed color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }\n' +
          '.pt-updrop-zone p { margin: 0; }\n' +
          '.pt-updrop-icon { inline-size: 56px; block-size: 56px; display: grid; place-items: center; margin-block-end: var(--space-1); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-2xl); font-weight: 700; }\n' +
          '.pt-updrop-call { font-size: var(--font-size-lg); font-weight: 600; }\n' +
          '.pt-updrop-pick { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; border-radius: var(--radius-sm); }\n' +
          '.pt-updrop-pick:focus-within { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }\n' +
          '.pt-updrop-hint { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-updrop-limits { padding: var(--space-1) var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); border: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-updrop-camera { margin-block-start: var(--space-2); }\n' +
          '.pt-updrop-list { display: grid; gap: var(--space-2); }\n' +
          '.pt-updrop-listhead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-updrop-listhead h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-updrop-count { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-updrop-files { list-style: none; margin: 0; padding: 0; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-updrop-file { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-3); row-gap: var(--space-1); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-updrop-file + .pt-updrop-file { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-updrop-fail { background: color-mix(in srgb, var(--color-danger) 5%, var(--color-surface)); }\n' +
          '.pt-updrop-type { inline-size: 44px; block-size: 44px; display: grid; place-items: center; border-radius: var(--radius-md); font-family: var(--font-numerals); font-size: calc(var(--font-size-sm) * 0.8); font-weight: 700; letter-spacing: 0.02em; }\n' +
          '.pt-updrop-pdf { background: color-mix(in srgb, var(--color-danger) 14%, var(--color-surface)); color: color-mix(in srgb, var(--color-danger) 75%, var(--color-on-surface)); }\n' +
          '.pt-updrop-xls { background: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); color: color-mix(in srgb, var(--color-success) 70%, var(--color-on-surface)); }\n' +
          '.pt-updrop-img { background: color-mix(in srgb, var(--color-warning) 20%, var(--color-surface)); color: color-mix(in srgb, var(--color-warning) 55%, var(--color-on-surface)); }\n' +
          '.pt-updrop-doc { background: color-mix(in srgb, var(--color-info) 16%, var(--color-surface)); color: color-mix(in srgb, var(--color-info) 70%, var(--color-on-surface)); }\n' +
          '.pt-updrop-body { min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-updrop-name { margin: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n' +
          '.pt-updrop-meta { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-updrop-meta b { color: var(--color-on-surface); }\n' +
          '.pt-updrop-num { font-family: var(--font-numerals); }\n' +
          '.pt-updrop-ok { color: color-mix(in srgb, var(--color-success) 75%, var(--color-on-surface)); font-weight: 600; }\n' +
          barCss('pt-updrop') +
          '.pt-updrop-err { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: color-mix(in srgb, var(--color-danger) 80%, var(--color-on-surface)); }\n' +
          '.pt-updrop-err span { font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-updrop-acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); }\n' +
          '.pt-updrop-fail .pt-updrop-acts { grid-column: 2 / -1; justify-content: flex-start; }\n' +
          '.pt-updrop-quiet { min-block-size: 44px; padding-inline: var(--space-3); border: 0; border-radius: var(--button-radius); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-updrop-retry { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-updrop-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block-start: var(--space-2); }\n' +
          '.pt-updrop-foot p { margin: 0; flex: 1 1 200px; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-updrop-foot div { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '@media (min-width: 768px) {\n  .pt-updrop { grid-template-columns: minmax(0, 640px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-updrop-head h1 { font-size: var(--font-size-2xl); }\n  .pt-updrop-zone { padding-block: var(--space-8); }\n  .pt-updrop-camera { display: none; }\n  .pt-updrop-fail .pt-updrop-acts { grid-column: auto; justify-content: flex-end; }\n}'
      },
      {
        id: 'photos',
        name: both('شبكة صور بغلاف', 'Photos with a cover'),
        fit: both(
          'لصور إعلان أو منتج أو عقار: ترتيبها واختيار صورة الغلاف',
          'For the photos of a listing, a product or a property: ordering them and picking the cover'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت باسم الإعلان؛ وتحته سطر فيه العدّاد «8 من 30 صورة» بأرقام، وملاحظة الحد الأدنى («5 صور على الأقل للنشر؛ الأولى هي الغلاف») مع «✓ اكتمل الحد الأدنى» بلون النجاح حين يتحقق.',
            'ثم الصور شبكة مربعات، اثنان في كل سطر على الجوال: لكل مربع صورة بنسبة 4:3 بزوايا مدوّرة، ومفتاح «×» دائري للحذف في ركنها العلوي جهة النهاية، وتحتها اسمها ورقم ترتيبها، ثم مفتاحا «قدّم» و«أخّر» (طريق لوحة المفاتيح واللمس لإعادة الترتيب؛ والسحب يعمل أيضًا)؛ و«قدّم» في الأولى معطّل.',
            'المربع الأول عليه شارة «★ الغلاف» في ركنه العلوي جهة البداية وإطار بلون الأساسي؛ ولكل مربع غيره مفتاح صغير «اجعلها الغلاف» على أسفل الصورة جهة البداية.',
            'المربع الذي يُرفع: صورته باهتة وفي وسطها النسبة كبيرة وتحتها شريط تقدّم رفيع، وتحتها «جارٍ الرفع» ومفتاح «إلغاء الرفع» مكان مفتاحَي الترتيب.',
            'آخر مربع «أضف صورًا» بإطار متقطع: «+» كبيرة والكلمتان وسطر الأنواع وحد الحجم؛ يفتح نافذة الملفات (والكاميرا على الجوال).',
            'في الأسفل: «رجوع» ثانويًا و«حفظ ومتابعة» أساسيًا في نهاية السطر.',
            'من 768px: أربعة مربعات في كل سطر في عمود بعرض أقصاه 960px، وسطر العدّاد بجانب العنوان في نهايته.'
          ],
          [
            'At the top: the title and a muted line naming the listing; under it a line with the counter «8 of 30 photos» in numerals and the minimum note («at least 5 to publish; the first is the cover») with «✓ Minimum reached» in the success color once it is met.',
            'Then the photos as a grid of tiles, two to a row on a phone: each tile a 4:3 picture with rounded corners, a round «×» remove key at its top end corner, under it its name and its place number, then two keys «Earlier» and «Later» (the keyboard and touch way to reorder; dragging works too); the first tile’s «Earlier» is disabled.',
            'The first tile has a «★ Cover» badge at its top start corner and an outline in the primary color; every other tile has a small «Set as cover» key at the bottom start of its picture.',
            'A tile still uploading: its picture dimmed with the percent large in its middle and a thin progress bar under it, then «Uploading» and a «Cancel upload» key in place of the order keys.',
            'The last tile is «Add photos» with a dashed border: a large «+», the words, and the types and size limit; it opens the file picker (and the camera on a phone).',
            'At the bottom: «Back» as a secondary key and «Save and continue» as the primary at the end of the line.',
            'From 768px: four tiles to a row in a column at most 960px wide, and the counter line beside the title, at its end.'
          ]
        ),
        tree: h(
          'main.pt-upphotos',
          h(
            'header.pt-upphotos-top',
            h(
              'div.pt-upphotos-head',
              h('h1', both('صور الإعلان', 'Listing photos')),
              h('p', both('شقة 3 غرف للإيجار · حي النرجس، الرياض', '3-bedroom flat to let · Al Narjis, Riyadh'))
            ),
            h(
              'div.pt-upphotos-rule',
              h('p.pt-upphotos-count', h('b', '8'), both(' من 30 صورة', ' of 30 photos')),
              h('p.pt-upphotos-ok', both('✓ اكتمل الحد الأدنى', '✓ Minimum reached')),
              h(
                'p.pt-upphotos-note',
                both(
                  '5 صور على الأقل للنشر؛ الأولى هي الغلاف. رتّبها بالسحب أو بمفتاحَي «قدّم» و«أخّر».',
                  'At least 5 to publish; the first is the cover. Reorder by dragging or with «Earlier» and «Later».'
                )
              )
            )
          ),
          h(
            'ul.pt-upphotos-grid',
            PHOTOS.map(function (p, i) {
              var name = p[0];
              var busy = p.length > 2;
              var pic = h('div.pt-upphotos-pic.pt-upphotos-t-' + p[1], {
                role: 'img',
                'aria-label': both('صورة ' + name.ar, 'Photo: ' + name.en)
              });
              if (busy)
                return h(
                  'li.pt-upphotos-tile.pt-upphotos-busy',
                  h(
                    'div.pt-upphotos-frame',
                    pic,
                    h(
                      'div.pt-upphotos-load',
                      h('b', p[2] + '%'),
                      bar('pt-upphotos', p[2], both('رفع صورة ' + name.ar, 'Uploading ' + name.en))
                    )
                  ),
                  h('p.pt-upphotos-cap', h('span', name), h('span.pt-upphotos-wait', both('جارٍ الرفع', 'Uploading'))),
                  h(
                    'button.pt-upphotos-cancel',
                    { type: 'button', 'aria-label': both('إلغاء رفع ' + name.ar, 'Cancel uploading ' + name.en) },
                    both('إلغاء الرفع', 'Cancel upload')
                  )
                );
              return h(
                i === 0 ? 'li.pt-upphotos-tile.pt-upphotos-first' : 'li.pt-upphotos-tile',
                h(
                  'div.pt-upphotos-frame',
                  pic,
                  i === 0
                    ? h('span.pt-upphotos-cover', both('★ الغلاف', '★ Cover'))
                    : h(
                        'button.pt-upphotos-set',
                        {
                          type: 'button',
                          'aria-label': both('اجعل ' + name.ar + ' الغلاف', 'Set ' + name.en + ' as cover')
                        },
                        both('اجعلها الغلاف', 'Set as cover')
                      ),
                  h(
                    'button.pt-upphotos-del',
                    { type: 'button', 'aria-label': both('احذف صورة ' + name.ar, 'Remove photo: ' + name.en) },
                    '×'
                  )
                ),
                h('p.pt-upphotos-cap', h('span', name), h('span.pt-upphotos-pos', String(i + 1))),
                h(
                  'div.pt-upphotos-move',
                  h(
                    'button',
                    i === 0
                      ? {
                          type: 'button',
                          disabled: '',
                          'aria-label': both('قدّم ' + name.ar, 'Move ' + name.en + ' earlier')
                        }
                      : { type: 'button', 'aria-label': both('قدّم ' + name.ar, 'Move ' + name.en + ' earlier') },
                    both('→ قدّم', '← Earlier')
                  ),
                  h(
                    'button',
                    { type: 'button', 'aria-label': both('أخّر ' + name.ar, 'Move ' + name.en + ' later') },
                    both('أخّر ←', 'Later →')
                  )
                )
              );
            }),
            h(
              'li.pt-upphotos-addtile',
              h(
                'button.pt-upphotos-add',
                { type: 'button' },
                h('span.pt-upphotos-plus', { 'aria-hidden': 'true' }, '+'),
                h('b', both('أضف صورًا', 'Add photos')),
                h('span', both('JPG أو PNG أو HEIC، حتى 10 ميجابايت للصورة', 'JPG, PNG or HEIC, up to 10 MB each'))
              )
            )
          ),
          h(
            'footer.pt-upphotos-foot',
            h('button.pt-upphotos-btn', { type: 'button' }, both('رجوع', 'Back')),
            h('button.pt-upphotos-cta', { type: 'button' }, both('حفظ ومتابعة', 'Save and continue'))
          )
        ),
        css:
          '.pt-upphotos' +
          BASE +
          headCss('pt-upphotos') +
          keysCss('pt-upphotos') +
          '.pt-upphotos-top { display: grid; gap: var(--space-3); }\n' +
          '.pt-upphotos-rule { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-upphotos-rule p { margin: 0; }\n' +
          '.pt-upphotos-count { font-family: var(--font-numerals); }\n' +
          '.pt-upphotos-count b { font-size: var(--font-size-lg); }\n' +
          '.pt-upphotos-ok { font-size: var(--font-size-sm); font-weight: 600; color: color-mix(in srgb, var(--color-success) 75%, var(--color-on-surface)); }\n' +
          '.pt-upphotos-note { flex-basis: 100%; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-upphotos-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-upphotos-tile { min-inline-size: 0; display: grid; align-content: start; gap: var(--space-2); }\n' +
          '.pt-upphotos-frame { position: relative; }\n' +
          '.pt-upphotos-pic { aspect-ratio: 4 / 3; border-radius: var(--radius-md); background: linear-gradient(to bottom, color-mix(in srgb, var(--color-info) 26%, var(--color-surface)) 0 58%, color-mix(in srgb, var(--color-secondary) 34%, var(--color-surface)) 58% 100%); position: relative; overflow: hidden; }\n' +
          '.pt-upphotos-pic::before { content: ""; position: absolute; inset-block-end: 22%; inset-inline-start: 16%; inline-size: 44%; block-size: 46%; border-radius: var(--radius-sm) var(--radius-sm) 0 0; background: color-mix(in srgb, var(--color-surface) 82%, var(--color-on-surface)); }\n' +
          '.pt-upphotos-pic::after { content: ""; position: absolute; inset-block-start: 44%; inset-inline-end: 12%; inline-size: 14%; aspect-ratio: 1; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 60%, var(--color-surface)); }\n' +
          '.pt-upphotos-t-b { background: linear-gradient(to bottom, color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)) 0 64%, color-mix(in srgb, var(--color-warning) 26%, var(--color-surface)) 64% 100%); }\n' +
          '.pt-upphotos-t-c { background: linear-gradient(to bottom, color-mix(in srgb, var(--color-success) 20%, var(--color-surface)) 0 50%, color-mix(in srgb, var(--color-neutral-500) 30%, var(--color-surface)) 50% 100%); }\n' +
          '.pt-upphotos-first .pt-upphotos-pic { outline: 3px solid var(--color-primary); outline-offset: 2px; }\n' +
          '.pt-upphotos-cover { position: absolute; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: var(--space-1) var(--space-2); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-upphotos-set { position: absolute; inset-block-end: var(--space-2); inset-inline-start: var(--space-2); max-inline-size: calc(100% - var(--space-4)); min-block-size: 32px; padding-inline: var(--space-2); border: 0; border-radius: var(--button-radius); background: color-mix(in srgb, var(--color-surface) 92%, transparent); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 600; box-shadow: var(--shadow-sm); }\n' +
          '.pt-upphotos-del { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); inline-size: 36px; block-size: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-surface) 92%, transparent); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-lg); line-height: 1; box-shadow: var(--shadow-sm); }\n' +
          '.pt-upphotos-cap { margin: 0; display: flex; justify-content: space-between; gap: var(--space-2); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-upphotos-cap span:first-child { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
          '.pt-upphotos-pos { flex: none; font-family: var(--font-numerals); color: var(--color-muted-text); font-weight: 400; }\n' +
          '.pt-upphotos-wait { flex: none; color: var(--color-accent-text); font-weight: 400; }\n' +
          '.pt-upphotos-move { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-1); }\n' +
          '.pt-upphotos-move button, .pt-upphotos-cancel { min-inline-size: 0; min-block-size: 40px; padding-inline: var(--space-1); border: 1px solid var(--color-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-upphotos-move button:disabled { color: var(--color-muted-text); opacity: 0.55; }\n' +
          '.pt-upphotos-busy .pt-upphotos-pic { opacity: 0.45; }\n' +
          '.pt-upphotos-load { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; gap: var(--space-2); padding-inline: 18%; }\n' +
          '.pt-upphotos-load b { font-family: var(--font-numerals); font-size: var(--font-size-xl); }\n' +
          '.pt-upphotos-load .pt-upphotos-bar { inline-size: 100%; }\n' +
          barCss('pt-upphotos') +
          '.pt-upphotos-addtile { display: grid; }\n' +
          '.pt-upphotos-add { display: grid; place-content: center; justify-items: center; gap: var(--space-1); min-block-size: 160px; padding: var(--space-3); border: 2px dashed color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 5%, var(--color-surface)); color: inherit; font: inherit; text-align: center; }\n' +
          '.pt-upphotos-add span:last-child { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-upphotos-plus { inline-size: 44px; block-size: 44px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-2xl); line-height: 1; }\n' +
          '.pt-upphotos-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); padding-block-start: var(--space-2); }\n' +
          '@media (min-width: 768px) {\n  .pt-upphotos { grid-template-columns: minmax(0, 960px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-upphotos-top { grid-template-columns: minmax(0, 1fr) minmax(0, 420px); align-items: end; gap: var(--space-5); }\n  .pt-upphotos-head h1 { font-size: var(--font-size-2xl); }\n  .pt-upphotos-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-4); }\n}'
      },
      {
        id: 'import',
        name: both('استيراد جدول', 'Spreadsheet import'),
        fit: both(
          'لإدخال قائمة كاملة من ملف Excel أو CSV: عملاء، موظفون، منتجات',
          'For bringing in a whole list from an Excel or CSV file: customers, employees, products'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت بما يُستورد؛ ثم ثلاثة أجزاء مرقّمة في صفحة واحدة، لكل جزء بطاقة برقم في دائرة وعنوان.',
            '1 الملف: شارة النوع (XLSX) ثم اسم الملف، وتحته عدد الصفوف والورقة والحجم بأرقام باهتة، ومفتاح «تغيير الملف» في النهاية.',
            '2 مطابقة الأعمدة: صف لكل عمود في الملف: اسمه ومثال من قيمه تحته باهتًا، ثم سهم، ثم قائمة منسدلة لها عنوان مخفي بالحقل الذي يذهب إليه، ثم الحالة: «✓ مطابق» بلون النجاح، أو «! غير مطابق» بلون التحذير مع سطر يقول إن العمود لن يُستورد حتى يُختار له حقل.',
            '3 المعاينة: أول الصفوف في جدول حقيقي؛ على الجوال يصير كل صف بطاقة دون تمرير جانبي (رقم الصف كما في الملف في البداية، ثم الاسم عريضًا، ثم الجوال والبريد والمدينة، ثم الملاحظة). الصف الذي فيه خطأ بلون فاتح من الخطر، وخانته موسومة بـ«!» وإطار، وسبب الخطأ في «الملاحظة»؛ والسليم «✓ سليم».',
            'تحت الجدول صندوق بلون فاتح من الخطر: «3 صفوف فيها أخطاء ولن تُستورد» وقائمة «الصف 4: …» بكل خطأ، ومفتاح «تنزيل الأخطاء (CSV)».',
            'في الأسفل شريط ثابت أسفل الشاشة: «248 صفًا جاهزة من 251» في البداية، ثم «إلغاء» ثانويًا و«استيراد 248 صفًا» أساسيًا في النهاية.',
            'من 768px: عمود بعرض أقصاه 960px، وكل صف مطابقة سطر واحد (العمود، السهم، الحقل، الحالة)، والمعاينة جدول كامل بأعمدة: الصف، الاسم الكامل، رقم الجوال، البريد، المدينة، الملاحظة.'
          ],
          [
            'At the top: the title and a muted line saying what is being imported; then three numbered parts on one page, each a card with a number in a circle and a heading.',
            '1 The file: the type badge (XLSX), then the file name, under it the rows found, the sheet and the size in muted numerals, and a «Change file» key at the end.',
            '2 Column matching: a row for each column of the file: its name with a sample of its values muted under it, then an arrow, then a drop-down (with a hidden label) of the field it goes to, then its state: «✓ Matched» in the success color, or «! Not matched» in the warning color with a line saying the column will not be imported until a field is chosen.',
            '3 Preview: the first rows in a real table; on a phone each row becomes a card with no sideways scrolling (the row number as in the file at the start, then the name in bold, then the mobile, email and city, then the note). A row with an error has a light tint of the danger color, its cell is marked with «!» and an outline, and the reason is in the «Note»; a good row shows «✓ Valid».',
            'Under the table, a box on a light tint of the danger color: «3 rows have errors and will not be imported» with a «Row 4: …» list of each error, and a «Download the errors (CSV)» key.',
            'At the bottom, a bar fixed at the bottom of the screen: «248 of 251 rows ready» at the start, then «Cancel» as a secondary key and «Import 248 rows» as the primary at the end.',
            'From 768px: a column at most 960px wide, each matching row on one line (column, arrow, field, state), and the preview a full table with the columns row, full name, mobile number, email, city and note.'
          ]
        ),
        tree: h(
          'main.pt-upimport',
          h(
            'header.pt-upimport-head',
            h('h1', both('استيراد العملاء', 'Import customers')),
            h(
              'p',
              both(
                'من ملف Excel أو CSV إلى قائمة عملاء «متجر ورد الطائف»',
                'From an Excel or CSV file into the customer list of “Taif Rose Store”'
              )
            )
          ),
          h(
            'section.pt-upimport-part',
            { 'aria-labelledby': 'pt-upimport-s1' },
            h(
              'h2',
              { id: 'pt-upimport-s1' },
              h('span.pt-upimport-step', { 'aria-hidden': 'true' }, '1'),
              both('الملف', 'The file')
            ),
            h(
              'div.pt-upimport-file',
              h('span.pt-upimport-type', 'XLSX'),
              h(
                'div',
                h('p.pt-upimport-name', h('bdi', both('عملاء_ديسمبر.xlsx', 'customers_december.xlsx'))),
                h(
                  'p.pt-upimport-meta',
                  both('251 صفًا · الورقة «العملاء» · 86 كيلوبايت', '251 rows · sheet “Customers” · 86 KB')
                )
              ),
              h('button.pt-upimport-btn', { type: 'button' }, both('تغيير الملف', 'Change file'))
            )
          ),
          h(
            'section.pt-upimport-part',
            { 'aria-labelledby': 'pt-upimport-s2' },
            h(
              'h2',
              { id: 'pt-upimport-s2' },
              h('span.pt-upimport-step', { 'aria-hidden': 'true' }, '2'),
              both('مطابقة الأعمدة', 'Match the columns')
            ),
            h(
              'ul.pt-upimport-map',
              COLUMNS.map(function (c, i) {
                var ok = c[2] !== null;
                return h(
                  ok ? 'li' : 'li.pt-upimport-miss',
                  h('div.pt-upimport-col', h('b', h('bdi', c[0])), h('span', h('bdi', c[1]))),
                  h('span.pt-upimport-arrow', { 'aria-hidden': 'true' }, both('←', '→')),
                  h(
                    'label.pt-upimport-field',
                    h('span.pt-upimport-sr', both('الحقل لعمود ' + c[0].ar, 'Field for the column ' + c[0].en)),
                    h(
                      'select',
                      { id: 'pt-upimport-f' + i },
                      ok ? null : h('option', { selected: '' }, both('— اختر حقلًا —', '— Choose a field —')),
                      FIELDS.map(function (f, j) {
                        return h('option', j === c[2] ? { selected: '' } : {}, f);
                      })
                    )
                  ),
                  ok
                    ? h('span.pt-upimport-ok', both('✓ مطابق', '✓ Matched'))
                    : h('span.pt-upimport-warn', both('! غير مطابق', '! Not matched')),
                  ok
                    ? null
                    : h(
                        'p.pt-upimport-hint',
                        both(
                          'لن يُستورد هذا العمود حتى تختار له حقلًا.',
                          'This column will not be imported until you choose a field for it.'
                        )
                      )
                );
              })
            )
          ),
          h(
            'section.pt-upimport-part',
            { 'aria-labelledby': 'pt-upimport-s3' },
            h(
              'h2',
              { id: 'pt-upimport-s3' },
              h('span.pt-upimport-step', { 'aria-hidden': 'true' }, '3'),
              both('المعاينة', 'Preview')
            ),
            h('p.pt-upimport-lead', both('أول 5 صفوف من 251', 'The first 5 of 251 rows')),
            h(
              'div.pt-upimport-wrap',
              h(
                'table.pt-upimport-table',
                h(
                  'thead',
                  h(
                    'tr',
                    h('th', { scope: 'col' }, both('الصف', 'Row')),
                    FIELDS.slice(0, 4).map(function (f) {
                      return h('th', { scope: 'col' }, f);
                    }),
                    h('th', { scope: 'col' }, both('الملاحظة', 'Note'))
                  )
                ),
                h(
                  'tbody',
                  ROWS.map(function (r) {
                    var err = r[2];
                    return h(
                      err ? 'tr.pt-upimport-bad' : 'tr',
                      h('th.pt-upimport-n', { scope: 'row' }, r[0]),
                      r[1].map(function (v, k) {
                        var num = typeof v === 'string';
                        if (err && err[0] === k)
                          return h(
                            'td.pt-upimport-cellbad',
                            h('span.pt-upimport-mark', { 'aria-hidden': 'true' }, '!'),
                            h('bdi', v)
                          );
                        return h(num ? 'td.pt-upimport-num' : 'td', num ? h('bdi', v) : v);
                      }),
                      err ? h('td.pt-upimport-why', err[1]) : h('td.pt-upimport-good', both('✓ سليم', '✓ Valid'))
                    );
                  })
                )
              )
            ),
            h(
              'div.pt-upimport-errors',
              { role: 'alert' },
              h('h3', both('3 صفوف فيها أخطاء ولن تُستورد', '3 rows have errors and will not be imported')),
              h(
                'ul',
                h(
                  'li',
                  both('الصف 4: رقم الجوال 9 أرقام، والمطلوب 10', 'Row 4: the mobile number has 9 digits, not 10')
                ),
                h('li', both('الصف 5: البريد بلا نطاق كامل', 'Row 5: the email has no full domain')),
                h('li', both('الصف 17: الاسم فارغ', 'Row 17: the name is empty'))
              ),
              h('button.pt-upimport-btn', { type: 'button' }, both('تنزيل الأخطاء (CSV)', 'Download the errors (CSV)'))
            )
          ),
          h(
            'footer.pt-upimport-foot',
            h('p', h('b', '248'), both(' صفًا جاهزة من 251', ' of 251 rows ready')),
            h(
              'div',
              h('button.pt-upimport-btn', { type: 'button' }, both('إلغاء', 'Cancel')),
              h('button.pt-upimport-cta', { type: 'button' }, both('استيراد 248 صفًا', 'Import 248 rows'))
            )
          )
        ),
        css:
          '.pt-upimport' +
          BASE +
          headCss('pt-upimport') +
          srCss('pt-upimport') +
          keysCss('pt-upimport') +
          '.pt-upimport-part { min-inline-size: 0; display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-upimport-part h2 { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-lg); }\n' +
          '.pt-upimport-step { flex: none; inline-size: 28px; block-size: 28px; display: grid; place-items: center; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: var(--font-size-sm); }\n' +
          '.pt-upimport-file { display: grid; grid-template-columns: 48px minmax(0, 1fr); align-items: center; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-upimport-file p { margin: 0; }\n' +
          '.pt-upimport-file .pt-upimport-btn { grid-column: 1 / -1; justify-self: start; }\n' +
          '.pt-upimport-type { inline-size: 48px; block-size: 48px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); color: color-mix(in srgb, var(--color-success) 70%, var(--color-on-surface)); font-family: var(--font-numerals); font-size: calc(var(--font-size-sm) * 0.85); font-weight: 700; }\n' +
          '.pt-upimport-name { font-weight: 600; }\n' +
          '.pt-upimport-meta { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-upimport-map { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-upimport-map li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); }\n' +
          '.pt-upimport-map li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-upimport-col { min-inline-size: 0; display: grid; }\n' +
          '.pt-upimport-col span { font-size: var(--font-size-sm); color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
          '.pt-upimport-arrow { display: none; color: var(--color-muted-text); }\n' +
          '.pt-upimport-field { grid-column: 1 / -1; grid-row: 2; min-inline-size: 0; }\n' +
          '.pt-upimport-field select { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; }\n' +
          '.pt-upimport-miss select { border-color: var(--color-warning); }\n' +
          '.pt-upimport-ok, .pt-upimport-warn { grid-row: 1; grid-column: 2; font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
          '.pt-upimport-ok { color: color-mix(in srgb, var(--color-success) 75%, var(--color-on-surface)); }\n' +
          '.pt-upimport-warn { padding: 2px var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 22%, var(--color-surface)); color: color-mix(in srgb, var(--color-warning) 45%, var(--color-on-surface)); }\n' +
          '.pt-upimport-hint { grid-column: 1 / -1; margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-upimport-lead { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-upimport-table { display: block; font-size: var(--font-size-sm); }\n' +
          '.pt-upimport-table thead { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n' +
          '.pt-upimport-table tbody { display: grid; gap: var(--space-2); }\n' +
          '.pt-upimport-table tbody tr { display: grid; grid-template-columns: 32px minmax(0, 1fr); column-gap: var(--space-2); row-gap: 2px; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }\n' +
          '.pt-upimport-table th, .pt-upimport-table td { display: block; grid-column: 2; padding: 0; text-align: start; vertical-align: top; }\n' +
          '.pt-upimport-table tbody .pt-upimport-n { grid-column: 1; grid-row: 1; }\n' +
          '.pt-upimport-table td:nth-child(2) { font-weight: 600; }\n' +
          '.pt-upimport-n, .pt-upimport-num { font-family: var(--font-numerals); }\n' +
          '.pt-upimport-n { color: var(--color-muted-text); font-weight: 400; }\n' +
          '.pt-upimport-n::before { content: "#"; }\n' +
          '.pt-upimport-bad { background: color-mix(in srgb, var(--color-danger) 7%, var(--color-surface)); }\n' +
          '.pt-upimport-table tbody .pt-upimport-bad { border-color: color-mix(in srgb, var(--color-danger) 40%, var(--color-border)); }\n' +
          '.pt-upimport-cellbad { font-family: var(--font-numerals); outline: 2px solid color-mix(in srgb, var(--color-danger) 60%, var(--color-surface)); outline-offset: 0; justify-self: start; padding-inline: var(--space-1); border-radius: var(--radius-sm); }\n' +
          '.pt-upimport-mark { display: inline-grid; place-items: center; inline-size: 18px; block-size: 18px; margin-inline-end: var(--space-1); border-radius: var(--radius-full); background: var(--color-danger); color: var(--color-surface); font-size: 12px; font-weight: 700; }\n' +
          '.pt-upimport-why { color: color-mix(in srgb, var(--color-danger) 80%, var(--color-on-surface)); font-weight: 600; }\n' +
          '.pt-upimport-good { color: color-mix(in srgb, var(--color-success) 75%, var(--color-on-surface)); }\n' +
          '.pt-upimport-errors { display: grid; gap: var(--space-2); justify-items: start; padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-danger) 8%, var(--color-surface)); border: 1px solid color-mix(in srgb, var(--color-danger) 30%, var(--color-border)); }\n' +
          '.pt-upimport-errors h3 { margin: 0; font-size: var(--font-size-base); color: color-mix(in srgb, var(--color-danger) 80%, var(--color-on-surface)); }\n' +
          '.pt-upimport-errors ul { margin: 0; padding-inline-start: var(--space-5); font-size: var(--font-size-sm); }\n' +
          '.pt-upimport-foot { position: sticky; inset-block-end: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); margin-inline: calc(var(--space-4) * -1); margin-block-end: calc(var(--space-4) * -1); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); box-shadow: var(--shadow-md); }\n' +
          '.pt-upimport-foot p { margin: 0; font-family: var(--font-numerals); }\n' +
          '.pt-upimport-foot div { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '@media (min-width: 768px) {\n  .pt-upimport { grid-template-columns: minmax(0, 960px); justify-content: center; gap: var(--space-5); padding: var(--space-6) var(--space-6) 0; }\n  .pt-upimport-head h1 { font-size: var(--font-size-2xl); }\n  .pt-upimport-part { padding: var(--space-5); }\n  .pt-upimport-file { grid-template-columns: 48px minmax(0, 1fr) auto; }\n  .pt-upimport-file .pt-upimport-btn { grid-column: auto; }\n  .pt-upimport-map li { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) 140px; }\n  .pt-upimport-arrow { display: block; }\n  .pt-upimport-field { grid-column: auto; grid-row: auto; }\n  .pt-upimport-ok, .pt-upimport-warn { grid-row: auto; grid-column: auto; justify-self: start; }\n  .pt-upimport-hint { grid-column: 3 / -1; }\n  .pt-upimport-wrap { overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-md); }\n  .pt-upimport-table { display: table; inline-size: 100%; border-collapse: collapse; }\n  .pt-upimport-table thead { position: static; inline-size: auto; block-size: auto; overflow: visible; clip-path: none; display: table-header-group; }\n  .pt-upimport-table tbody { display: table-row-group; }\n  .pt-upimport-table tr, .pt-upimport-table tbody tr { display: table-row; padding: 0; border: 0; border-radius: 0; }\n  .pt-upimport-table th, .pt-upimport-table td { display: table-cell; padding: var(--space-2) var(--space-3); }\n  .pt-upimport-table thead th { background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); color: var(--color-muted-text); font-weight: 600; border-block-end: 1px solid var(--color-border); white-space: nowrap; }\n  .pt-upimport-table tbody tr + tr { border-block-start: 1px solid var(--color-border); }\n  .pt-upimport-table td:nth-child(2) { font-weight: 400; }\n  .pt-upimport-num { white-space: nowrap; }\n  .pt-upimport-n::before { content: none; }\n  .pt-upimport-cellbad { outline-offset: -4px; padding-inline: var(--space-3); }\n  .pt-upimport-foot { margin-inline: 0; margin-block-end: 0; border: 1px solid var(--color-border); border-block-end: 0; border-radius: var(--radius-lg) var(--radius-lg) 0 0; padding-inline: var(--space-5); }\n}'
      }
    ]
  };
});
