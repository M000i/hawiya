/*
 * Preview scene: a desktop app (owner's request, 2026-11-30: examples per project type; made complete the same day:
 * «the example of each project type shows as much as possible of what the user may use»).
 * Browser: window.Hawiya.scenes.desktop.
 *
 * Two windows of a notes app:
 *   - the main window: the title bar with its menus (one open, with shortcuts), the window title and tools; a
 *     folders column with the main key, counts, colored tags and the storage used; the notes list with search and
 *     sorting, a pinned note and labels; the open note with its tabs, a formatting toolbar, the people on it, text,
 *     a checklist, a card and an attachment; and the status bar;
 *   - a preferences window over it: side tabs, theme tiles, a size slider, switches, a list to choose from,
 *     keyboard shortcuts, and cancel and save.
 * An approximate layout, not a desktop simulation. Sample content in both preview languages, text-only DOM,
 * logical properties, only the identity's CSS variables. The columns give way on a narrow preview (container
 * queries on .scene).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'ملاحظات',
      menus: ['ملف', 'تحرير', 'عرض', 'مساعدة'],
      menu: [
        ['الشريط الجانبي', 'Ctrl B', true],
        ['قائمة الملاحظات', '', true],
        ['', '', false],
        ['تكبير', 'Ctrl +', false],
        ['تصغير', 'Ctrl -', false],
        ['', '', false],
        ['ملء الشاشة', 'F11', false]
      ],
      action: 'ملاحظة جديدة',
      folders: [
        ['home', 'كل الملاحظات', 12],
        ['user', 'شخصية', 4],
        ['settings', 'العمل', 6],
        ['clock', 'الأرشيف', 2]
      ],
      tagsTitle: 'الوسوم',
      tags: ['عاجل', 'أفكار', 'عملاء'],
      storage: ['المساحة المستخدمة', 2.1, 5, 'جيجابايت'],
      search: 'ابحث في الملاحظات',
      sort: ['الأحدث أولًا', 3],
      notes: [
        ['خطة الإطلاق', 'نراجع النسخة الأخيرة يوم الأحد…', 'أمس', 'عاجل', true],
        ['أفكار للتصميم', 'ألوان أهدأ للوحة، وخط أوضح للأرقام.', 'الاثنين', 'أفكار', false],
        ['قائمة المشتريات', 'قهوة، دفاتر، شاحن.', 'الأحد', '', false]
      ],
      docs: ['خطة الإطلاق', 'أفكار للتصميم'],
      tools: ['B', 'I', 'U'],
      share: 'مشاركة',
      open: {
        title: 'خطة الإطلاق',
        meta: 'العمل · عُدّلت أمس',
        with: ['س', 'خ', 'م'],
        body: 'نراجع النسخة الأخيرة يوم الأحد، ثم نرسلها إلى العملاء قبل نهاية الشهر.',
        list: [
          ['مراجعة النصوص', true],
          ['تجهيز صور المتجر', true],
          ['إرسال الدعوات', false]
        ],
        card: ['تذكير', 'اجتماع المراجعة الساعة 10 صباحًا.'],
        file: ['launch-plan.pdf', '1.4 ميجابايت']
      },
      status: ['حُفظت قبل دقيقة', 'كلمة', 248, 'العربية', '100%'],
      prefs: {
        title: 'التفضيلات',
        tabs: [
          ['settings', 'عام'],
          ['home', 'المظهر'],
          ['clock', 'الاختصارات'],
          ['user', 'الحساب']
        ],
        theme: ['السمة', ['فاتحة', 'داكنة', 'حسب الجهاز']],
        size: ['حجم الخط', 16, 'بكسل'],
        switches: [
          ['تدقيق إملائي أثناء الكتابة', true],
          ['حفظ تلقائي كل دقيقة', true],
          ['إظهار عدد الكلمات', false]
        ],
        lang: ['لغة الواجهة', 'العربية'],
        keys: [
          ['ملاحظة جديدة', 'Ctrl N'],
          ['بحث', 'Ctrl K']
        ],
        cancel: 'إلغاء',
        save: 'احفظ التغييرات'
      }
    },
    en: {
      app: 'Notes',
      menus: ['File', 'Edit', 'View', 'Help'],
      menu: [
        ['Sidebar', 'Ctrl B', true],
        ['Notes list', '', true],
        ['', '', false],
        ['Zoom in', 'Ctrl +', false],
        ['Zoom out', 'Ctrl -', false],
        ['', '', false],
        ['Full screen', 'F11', false]
      ],
      action: 'New note',
      folders: [
        ['home', 'All notes', 12],
        ['user', 'Personal', 4],
        ['settings', 'Work', 6],
        ['clock', 'Archive', 2]
      ],
      tagsTitle: 'Tags',
      tags: ['Urgent', 'Ideas', 'Clients'],
      storage: ['Storage used', 2.1, 5, 'GB'],
      search: 'Search notes',
      sort: ['Newest first', 3],
      notes: [
        ['Launch plan', 'We review the last version on Sunday…', 'Yesterday', 'Urgent', true],
        ['Design ideas', 'Calmer colors for the board, clearer numbers.', 'Monday', 'Ideas', false],
        ['Shopping list', 'Coffee, notebooks, a charger.', 'Sunday', '', false]
      ],
      docs: ['Launch plan', 'Design ideas'],
      tools: ['B', 'I', 'U'],
      share: 'Share',
      open: {
        title: 'Launch plan',
        meta: 'Work · edited yesterday',
        with: ['S', 'K', 'M'],
        body: 'We review the last version on Sunday, then send it to customers before the end of the month.',
        list: [
          ['Review the copy', true],
          ['Prepare the store images', true],
          ['Send the invitations', false]
        ],
        card: ['Reminder', 'Review meeting at 10 am.'],
        file: ['launch-plan.pdf', '1.4 MB']
      },
      status: ['Saved a minute ago', 'words', 248, 'English', '100%'],
      prefs: {
        title: 'Preferences',
        tabs: [
          ['settings', 'General'],
          ['home', 'Look'],
          ['clock', 'Shortcuts'],
          ['user', 'Account']
        ],
        theme: ['Theme', ['Light', 'Dark', 'Like the device']],
        size: ['Text size', 16, 'px'],
        switches: [
          ['Check spelling while typing', true],
          ['Save every minute', true],
          ['Show the word count', false]
        ],
        lang: ['Interface language', 'English'],
        keys: [
          ['New note', 'Ctrl N'],
          ['Search', 'Ctrl K']
        ],
        cancel: 'Cancel',
        save: 'Save changes'
      }
    }
  };

  var CSS = [
    '.sc-desk-stage { display: grid; gap: var(--space-5); padding: var(--space-5) var(--space-4); background: var(--color-surface); }',
    '.sc-win { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-block-size: 32rem; overflow: hidden; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-main-win { position: relative; overflow: visible; }',
    '.sc-titlebar { position: relative; display: flex; align-items: center; gap: var(--space-4); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); border-start-start-radius: inherit; border-start-end-radius: inherit; font-size: var(--sc-small); }',
    '.sc-dots { display: flex; gap: var(--space-2); }',
    '.sc-dots span { inline-size: 0.75rem; block-size: 0.75rem; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-dots span:nth-child(1) { background: var(--color-danger); }',
    '.sc-dots span:nth-child(2) { background: var(--color-warning); }',
    '.sc-dots span:nth-child(3) { background: var(--color-success); }',
    '.sc-menus { display: flex; gap: var(--space-1); color: var(--color-muted-text); }',
    '.sc-menus > span { padding-inline: var(--space-2); border-radius: var(--radius-sm); }',
    '.sc-menus > span[data-on="true"] { position: relative; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-wintitle { flex: 1; min-inline-size: 0; text-align: center; font-weight: 700; overflow-wrap: anywhere; }',
    '.sc-wintools { display: flex; gap: var(--space-2); color: var(--color-muted-text); }',
    // The open menu.
    '.sc-dropdown { position: absolute; z-index: 2; inset-block-start: calc(100% + var(--space-2) + 1px); inset-inline-start: 0; display: grid; min-inline-size: 13rem; padding: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sc-dropdown > span { display: grid; grid-template-columns: 1.25em minmax(0, 1fr) auto; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); }',
    '.sc-dropdown > span[data-on="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-dropdown > span[data-on="true"] kbd { color: inherit; }',
    '.sc-dropdown hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.sc-dropdown kbd, .sc-key kbd { font: inherit; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    // The three columns.
    '.sc-desk { display: grid; grid-template-columns: minmax(11rem, 14rem) minmax(13rem, 16rem) minmax(0, 1fr); min-block-size: 0; }',
    '.sc-side { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.sc-side .hw-btn { inline-size: 100%; margin-block-end: var(--space-3); }',
    '.sc-folder { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-md); }',
    '.sc-folder > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-side, .sc-notes, .sc-editor { min-inline-size: 0; }',
    '.sc-folder[aria-current] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-weight: 700; }',
    '.sc-count { margin-inline-start: auto; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; font-weight: 400; }',
    '.sc-side small { margin-block: var(--space-3) var(--space-1); padding-inline: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-label { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); font-size: var(--sc-small); }',
    '.sc-label::before { content: ""; flex: none; inline-size: 0.6rem; block-size: 0.6rem; border-radius: 50%; background: var(--color-danger); }',
    '.sc-label:nth-of-type(2)::before { background: var(--color-warning); }',
    '.sc-label:nth-of-type(3)::before { background: var(--color-info); }',
    '.sc-storage { display: grid; gap: var(--space-1); margin-block-start: var(--space-4); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-storage small { margin: 0; padding: 0; font-weight: 400; }',
    '.sc-meter { display: block; block-size: 0.4em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-meter span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.sc-notes { display: grid; align-content: start; border-inline-end: 1px solid var(--color-border); }',
    '.sc-find { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-sort { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-3); padding-block-end: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-sort > span:first-child { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-on-surface); font-weight: 700; }',
    '.sc-sort .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .sc-sort .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-note { display: grid; gap: var(--space-1); padding-block: var(--space-3); padding-inline: var(--space-3); border-block-start: 1px solid var(--color-border); border-inline-start: 3px solid transparent; }',
    '.sc-note[aria-current] { background: var(--color-surface); border-inline-start-color: var(--color-primary); }',
    '.sc-note-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-note-head .hw-icon { color: var(--color-accent-text); }',
    '.sc-note p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-note small { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-tag { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); font-weight: 700; }',
    '.sc-tag[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    // The open note.
    '.sc-editor { display: grid; align-content: start; min-inline-size: 0; }',
    '.sc-doctabs { display: flex; gap: 2px; padding-block-start: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-doctabs > span { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); border: 1px solid transparent; border-block-end: 0; border-start-start-radius: var(--radius-md); border-start-end-radius: var(--radius-md); }',
    '.sc-doctabs > span[data-on="true"] { margin-block-end: -1px; color: var(--color-on-surface); background: var(--color-background); border-color: var(--color-border); font-weight: 700; }',
    '.sc-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sc-tool { display: grid; place-items: center; min-inline-size: 1.9rem; block-size: 1.9rem; padding-inline: var(--space-1); border-radius: var(--radius-sm); color: var(--color-muted-text); font-family: var(--font-heading); font-weight: 700; }',
    '.sc-tool[data-on="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.sc-tool:nth-child(2) { font-style: italic; } .sc-tool:nth-child(3) { text-decoration: underline; }',
    '.sc-sep { inline-size: 1px; block-size: 1.2rem; margin-inline: var(--space-1); background: var(--color-border); }',
    '.sc-alt { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); margin-inline-start: auto; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-page { display: grid; align-content: start; gap: var(--space-3); padding: var(--space-5); }',
    '.sc-page h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sc-meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-people { display: flex; }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 1.9em; block-size: 1.9em; border-radius: var(--radius-full); border: 2px solid var(--color-background); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-avatar + .sc-avatar { margin-inline-start: -0.5em; }',
    '.sc-page p { margin: 0; }',
    '.sc-checks { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-checks li { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-checks li[data-done="true"] span:last-child { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.15em; block-size: 1.15em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); }',
    '.sc-box[data-on="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-attach { display: inline-flex; align-items: center; gap: var(--space-2); justify-self: start; max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-attach > span:nth-child(2) { overflow-wrap: anywhere; }',
    '.sc-attach small { color: var(--color-muted-text); }',
    '.sc-statusbar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block: var(--space-1); padding-inline: var(--space-3); background: var(--color-surface); border-block-start: 1px solid var(--color-border); border-end-start-radius: inherit; border-end-end-radius: inherit; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-statusbar > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-statusbar > span:first-child::before { content: ""; inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; background: var(--color-success); }',
    '.sc-statusbar div { display: flex; gap: var(--space-3); font-variant-numeric: tabular-nums; }',
    // The preferences window.
    '.sc-prefs { max-inline-size: 46rem; inline-size: 100%; justify-self: center; min-block-size: 0; }',
    '.sc-prefs .sc-wintitle { text-align: start; }',
    '.sc-prefs-body { display: grid; grid-template-columns: minmax(9rem, 11rem) minmax(0, 1fr); }',
    '.sc-ptabs { display: grid; align-content: start; gap: 2px; padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-ptabs > span { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); }',
    '.sc-ptabs > span[data-on="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-pcontent { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4) var(--space-5); min-inline-size: 0; }',
    '.sc-pfield { display: grid; gap: var(--space-2); font-size: var(--sc-small); }',
    '.sc-pfield > strong { font-size: var(--sc-small); }',
    '.sc-themes { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fit, minmax(min(6.5rem, 100%), 1fr)); }',
    '.sc-theme { display: grid; gap: var(--space-1); padding: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); text-align: center; }',
    '.sc-theme[data-on="true"] { border: 2px solid var(--color-primary); font-weight: 700; }',
    '.sc-theme i { display: grid; grid-template-columns: 30% 1fr; gap: 3px; block-size: 2.6rem; padding: 4px; border-radius: var(--radius-sm); background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.sc-theme i::before, .sc-theme i::after { content: ""; border-radius: 2px; background: var(--color-border); }',
    '.sc-theme:nth-child(2) i { background: var(--color-on-surface); border-color: var(--color-on-surface); }',
    '.sc-theme:nth-child(2) i::before, .sc-theme:nth-child(2) i::after { background: color-mix(in srgb, var(--color-background) 30%, transparent); }',
    '.sc-theme:nth-child(3) i { background: linear-gradient(135deg, var(--color-surface) 50%, var(--color-on-surface) 50%); }',
    '.sc-slider { display: flex; align-items: center; gap: var(--space-3); }',
    '.sc-track { position: relative; flex: 1; block-size: 0.35rem; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-track span { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: inherit; background: var(--color-primary); }',
    '.sc-track b { position: absolute; inset-block-start: 50%; inline-size: 1.1rem; block-size: 1.1rem; margin-block-start: -0.55rem; margin-inline-start: -0.55rem; border-radius: 50%; background: var(--color-background); border: 2px solid var(--color-primary); box-shadow: var(--shadow-sm); }',
    '.sc-slider output { min-inline-size: 4.5em; padding-block: 2px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); text-align: center; font-variant-numeric: tabular-nums; }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.4em; block-size: 1.4em; border-radius: var(--radius-full); background: var(--color-control-border); }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1em; block-size: 1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.sc-switch[data-on="true"] { background: var(--color-primary); }',
    '.sc-switch[data-on="true"]::after { inset-inline-start: calc(100% - 1.2em); }',
    '.sc-select { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-select .hw-icon { color: var(--color-muted-text); transform: rotate(90deg); }',
    '.scene[dir="rtl"] .sc-select .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-keys { display: grid; gap: var(--space-1); }',
    '.sc-key { display: flex; justify-content: space-between; gap: var(--space-3); }',
    '.sc-key kbd { padding-inline: var(--space-2); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); color: var(--color-on-surface); }',
    '.sc-pfoot { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); padding-block: var(--space-3); padding-inline: var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }',
    '.sc-pfoot .sc-alt { margin-inline-start: 0; padding-block: var(--space-2); }',
    '@container (max-width: 52rem) { .sc-desk { grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr); } .sc-editor { display: none; } }',
    '@container (max-width: 34rem) {',
    '  .sc-desk { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-side, .sc-menus, .sc-dropdown, .sc-wintools { display: none; }',
    '  .sc-prefs-body { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-ptabs { display: flex; flex-wrap: wrap; border-inline-end: 0; border-block-end: 1px solid var(--color-border); }',
    '  .sc-pcontent { padding: var(--space-3); }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var stage = el('div', 'sc-desk-stage');

    function quiet(node) {
      if (node.tagName === 'BUTTON') node.tabIndex = -1;
      return node;
    }
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function kbd(keys) {
      var k = el('kbd', null, keys);
      k.setAttribute('dir', 'ltr');
      return k;
    }
    function box(on) {
      var b = el('span', 'sc-box');
      if (on) {
        b.setAttribute('data-on', 'true');
        b.appendChild(ctx.icon('check'));
      }
      return b;
    }
    function toggle(on) {
      var s = el('span', 'sc-switch');
      s.setAttribute('data-on', String(on));
      return s;
    }
    function meter(share) {
      var m = el('span', 'sc-meter');
      var fill = el('span');
      fill.style.inlineSize = Math.round(share * 100) + '%';
      m.appendChild(fill);
      return m;
    }
    function dropdown() {
      var drop = el('div', 'sc-dropdown');
      T.menu.forEach(function (m, n) {
        if (!m[0]) return drop.appendChild(el('hr'));
        var item = el('span');
        if (n === 3) item.setAttribute('data-on', 'true'); // under the pointer
        item.appendChild(m[2] ? ctx.icon('check') : el('span'));
        item.appendChild(el('span', null, m[0]));
        item.appendChild(m[1] ? kbd(m[1]) : el('span'));
        drop.appendChild(item);
      });
      return drop;
    }
    function titlebar(title, withMenus) {
      var bar = el('div', 'sc-titlebar');
      var dots = el('div', 'sc-dots');
      for (var i = 0; i < 3; i++) dots.appendChild(el('span'));
      bar.appendChild(dots);
      if (withMenus) {
        var menus = el('div', 'sc-menus');
        T.menus.forEach(function (m, n) {
          var s = el('span', null, m);
          // «View» is open, its menu under it.
          if (n === 2) {
            s.setAttribute('data-on', 'true');
            s.appendChild(dropdown());
          }
          menus.appendChild(s);
        });
        bar.appendChild(menus);
      }
      bar.appendChild(el('div', 'sc-wintitle', title));
      return bar;
    }

    // The main window.
    var win = el('div', 'sc-win sc-main-win');
    var bar = titlebar(T.app, true);
    var wintools = el('div', 'sc-wintools');
    wintools.appendChild(ctx.icon('search'));
    wintools.appendChild(ctx.icon('bell'));
    bar.appendChild(wintools);
    win.appendChild(bar);

    var desk = el('div', 'sc-desk');
    var side = el('div', 'sc-side');
    side.appendChild(ctx.button(T.action));
    T.folders.forEach(function (f, n) {
      var row = el('div', 'sc-folder');
      row.appendChild(ctx.icon(f[0]));
      row.appendChild(el('span', null, f[1]));
      row.appendChild(el('span', 'sc-count', ctx.num(f[2])));
      if (n === 0) row.setAttribute('aria-current', 'true');
      side.appendChild(row);
    });
    side.appendChild(el('small', null, T.tagsTitle));
    T.tags.forEach(function (t) {
      side.appendChild(el('span', 'sc-label', t));
    });
    var storage = el('div', 'sc-storage');
    storage.appendChild(el('small', null, T.storage[0]));
    storage.appendChild(meter(T.storage[1] / T.storage[2]));
    storage.appendChild(
      el(
        'span',
        null,
        ctx.num(T.storage[1], { minimumFractionDigits: 1 }) + ' / ' + ctx.num(T.storage[2]) + ' ' + T.storage[3]
      )
    );
    side.appendChild(storage);
    desk.appendChild(side);

    var notes = el('div', 'sc-notes');
    var find = el('div', 'sc-find');
    find.appendChild(ctx.icon('search'));
    find.appendChild(el('span', null, T.search));
    notes.appendChild(find);
    var sort = el('div', 'sc-sort');
    var by = el('span');
    by.appendChild(el('span', null, T.sort[0]));
    by.appendChild(ctx.icon('chevron'));
    sort.appendChild(by);
    sort.appendChild(el('span', null, ctx.num(T.sort[1])));
    notes.appendChild(sort);
    T.notes.forEach(function (note, n) {
      var item = el('div', 'sc-note');
      var nh = el('div', 'sc-note-head');
      nh.appendChild(el('strong', null, note[0]));
      if (note[4]) nh.appendChild(ctx.icon('bell'));
      item.appendChild(nh);
      item.appendChild(el('p', null, note[1]));
      var meta = el('small');
      meta.appendChild(el('span', null, note[2]));
      if (note[3]) {
        var tag = el('span', 'sc-tag', note[3]);
        if (n === 1) tag.setAttribute('data-tone', 'warning');
        meta.appendChild(tag);
      }
      item.appendChild(meta);
      if (n === 0) item.setAttribute('aria-current', 'true');
      notes.appendChild(item);
    });
    desk.appendChild(notes);

    var O = T.open;
    var editor = el('div', 'sc-editor');
    var docs = el('div', 'sc-doctabs');
    T.docs.forEach(function (d, n) {
      var tab = el('span');
      if (n === 0) tab.setAttribute('data-on', 'true');
      tab.appendChild(el('span', null, d));
      tab.appendChild(ctx.icon('close'));
      docs.appendChild(tab);
    });
    editor.appendChild(docs);
    var toolbar = el('div', 'sc-toolbar');
    T.tools.forEach(function (t, n) {
      var b = el('span', 'sc-tool', t);
      if (n === 0) b.setAttribute('data-on', 'true');
      toolbar.appendChild(b);
    });
    toolbar.appendChild(el('span', 'sc-sep'));
    ['check', 'menu', 'plus'].forEach(function (m) {
      var b = el('span', 'sc-tool');
      b.appendChild(ctx.icon(m));
      toolbar.appendChild(b);
    });
    var share = el('span', 'sc-alt');
    share.appendChild(ctx.icon('user'));
    share.appendChild(el('span', null, T.share));
    toolbar.appendChild(share);
    editor.appendChild(toolbar);
    var pageEl = el('div', 'sc-page');
    pageEl.appendChild(el('h2', null, O.title));
    var meta = el('div', 'sc-meta');
    meta.appendChild(el('span', null, O.meta));
    var people = el('span', 'sc-people');
    O.with.forEach(function (p) {
      people.appendChild(avatar(p));
    });
    meta.appendChild(people);
    pageEl.appendChild(meta);
    pageEl.appendChild(el('p', null, O.body));
    var checks = el('ul', 'sc-checks');
    O.list.forEach(function (c) {
      var li = el('li');
      if (c[1]) li.setAttribute('data-done', 'true');
      li.appendChild(box(c[1]));
      li.appendChild(el('span', null, c[0]));
      checks.appendChild(li);
    });
    pageEl.appendChild(checks);
    pageEl.appendChild(ctx.card(O.card[0], O.card[1]));
    var attach = el('span', 'sc-attach');
    attach.appendChild(ctx.icon('clock'));
    var fname = el('span', null, O.file[0]);
    fname.setAttribute('dir', 'ltr');
    attach.appendChild(fname);
    attach.appendChild(el('small', null, O.file[1]));
    pageEl.appendChild(attach);
    editor.appendChild(pageEl);
    desk.appendChild(editor);
    win.appendChild(desk);

    var status = el('div', 'sc-statusbar');
    status.appendChild(el('span', null, T.status[0]));
    var facts = el('div');
    facts.appendChild(el('span', null, ctx.num(T.status[2]) + ' ' + T.status[1]));
    facts.appendChild(el('span', null, T.status[3]));
    facts.appendChild(el('span', null, ctx.num(1, { style: 'percent' })));
    status.appendChild(facts);
    win.appendChild(status);
    stage.appendChild(win);

    // The preferences window.
    var P = T.prefs;
    var prefs = el('div', 'sc-win sc-prefs');
    var pbar = titlebar(P.title, false);
    pbar.appendChild(ctx.icon('close'));
    prefs.appendChild(pbar);
    var pbody = el('div', 'sc-prefs-body');
    var ptabs = el('div', 'sc-ptabs');
    P.tabs.forEach(function (t, n) {
      var tab = el('span');
      if (n === 1) tab.setAttribute('data-on', 'true');
      tab.appendChild(ctx.icon(t[0]));
      tab.appendChild(el('span', null, t[1]));
      ptabs.appendChild(tab);
    });
    pbody.appendChild(ptabs);
    var content = el('div', 'sc-pcontent');
    var theme = el('div', 'sc-pfield');
    theme.appendChild(el('strong', null, P.theme[0]));
    var themes = el('div', 'sc-themes');
    P.theme[1].forEach(function (t, n) {
      var tile = el('span', 'sc-theme');
      if (n === 2) tile.setAttribute('data-on', 'true');
      tile.appendChild(el('i'));
      tile.appendChild(el('span', null, t));
      themes.appendChild(tile);
    });
    theme.appendChild(themes);
    content.appendChild(theme);
    var size = el('div', 'sc-pfield');
    size.appendChild(el('strong', null, P.size[0]));
    var slider = el('div', 'sc-slider');
    var track = el('span', 'sc-track');
    var fill = el('span');
    fill.style.inlineSize = '40%';
    track.appendChild(fill);
    var thumb = el('b');
    thumb.style.insetInlineStart = '40%';
    track.appendChild(thumb);
    slider.appendChild(track);
    slider.appendChild(el('output', null, ctx.num(P.size[1]) + ' ' + P.size[2]));
    size.appendChild(slider);
    content.appendChild(size);
    P.switches.forEach(function (s) {
      var row = el('div', 'sc-switch-row');
      row.appendChild(el('span', null, s[0]));
      row.appendChild(toggle(s[1]));
      content.appendChild(row);
    });
    var lang = el('div', 'sc-pfield');
    lang.appendChild(el('strong', null, P.lang[0]));
    var select = el('div', 'sc-select');
    select.appendChild(el('span', null, P.lang[1]));
    select.appendChild(ctx.icon('chevron'));
    lang.appendChild(select);
    content.appendChild(lang);
    var keys = el('div', 'sc-keys');
    P.keys.forEach(function (k) {
      var row = el('div', 'sc-key');
      row.appendChild(el('span', null, k[0]));
      row.appendChild(kbd(k[1]));
      keys.appendChild(row);
    });
    content.appendChild(keys);
    pbody.appendChild(content);
    prefs.appendChild(pbody);
    var pfoot = el('div', 'sc-pfoot');
    pfoot.appendChild(el('span', 'sc-alt', P.cancel));
    pfoot.appendChild(quiet(ctx.button(P.save)));
    prefs.appendChild(pfoot);
    stage.appendChild(prefs);

    return stage;
  }

  H.scenes.desktop = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);
