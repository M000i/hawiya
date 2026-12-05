# Hawiya interface design

How Hawiya's own interface looks and behaves (the picker page, `picker/`, and the review tool, `tools/review/`), as in the code at `a3c4a4f` (2026-12-04). The identities in `library/` are content, not this. The full design system, with a page per component and live previews, is the artifact "Hawiya Design System": https://claude.ai/artifact/RwawJ1Vu6kkYsTpiMQPtUe

## The rule

**The identity is the figure, the tool is the ground.** The interface is achromatic, flat and quiet, so a colour, a font or a corner in the example is judged on its own.

- Every ground, text and edge is a neutral gray. The light page ground `#eceef0` and the dock's text grays carry a trace of cool; nothing else has a hue.
- One ink (`--pk-color-primary`, near black in light, near white in dark) does every action and every selection.
- Blue appears only for keyboard focus (`--pk-color-focus-ring`) and information (`--pk-color-info`).
- Two parts take the identity's primary colour on purpose: the floor light under the stage, and the welcome question's drawings.
- State is never colour alone: a check on a chosen card, a turned chevron on an open row, an icon and words on every tone.
- Arabic first (`lang="ar" dir="rtl"`), logical properties only, English given the same care.

## Tokens

All in `picker/css/tokens.css`, every custom property `--pk-`. Colours are literal hex inside `light-dark()`; dark shadows sit in a `prefers-color-scheme: dark` block. Layers on every file: `@layer tokens, reset, base, layout, components, utilities;`.

| Family | Key values |
|---|---|
| Colour | `background` `#eceef0` / `#141414`; `surface`, `surface-sunken`; `on-surface`, `muted-text`; `border` (hairline), `control-border` (3:1 edge); `primary` + `on-primary` + `primary-hover`; `hover-fill`; `focus-ring`; `info`, `success`, `warning`, `danger` with `-soft`, `-border`, `on-…-soft`; `disabled-*`; `dock-text`; `scrim`; `welcome-accent` |
| Space | `--pk-space-0-5` 2px, then 4px steps `-1` … `-6` (4–32px) |
| Radius | `sm` 4, `md` 8, `lg` 12, `xl` 18 (stage window), `2xl` 22 (panels, sheet, welcome), `full` 999 (pills) |
| Shadow | `md` (rule alerts), `lg` (dock, sheet, welcome), `stage` (the stage window), `tray` (the open panel) |
| Type | IBM Plex Sans + Sans Arabic + Mono, shipped in `picker/fonts/` as `pk-sans`, `pk-sans-arabic`, `pk-mono`. Sizes in rem: `xs` .8125, `sm` .875, `md` .9375, `base` 1, `lg` 1.125, `2xl` 1.75, `display` 2.5. Leading 1.7 Arabic, 1.5 English |
| Size | controls 32 / 40 / 48px, 44px under a coarse pointer; `stage-max` 60rem in the stacked layout; `workspace-tools` 25% with a 20–30rem range; `stage` `clamp(220px, calc(100dvh - 30rem), 560px)`; `stage-narrow` `clamp(180px, 28dvh, 300px)`; `dock-room` 78px; `dock-max` 28rem for the floating row; `sheet` 26rem, `sheet-top` 4.5rem; `card-min` 15rem; `welcome` 60rem; `rules-max` 22dvh |
| Focus | 3px outline at 2px offset; 6px focus room inside scroll boxes |
| Z | `raised` 1, `sticky` 5, `floating` 20, `sheet` 30 |
| Motion | `duration-fast` .2s, `-enter` .45s, `-light` .9s, `-note` 1.1s; `ease-out` `cubic-bezier(0.16, 1, 0.3, 1)` |
| Icons | six CSS masks: `--pk-icon-check`, `-info`, `-success`, `-warning`, `-danger`, `-chevron-down` (Lucide shapes) |

Never declare an identity's names (`--color-*`, `--font-*`, `--space-*`, `--radius-*`, `--shadow-*`…), never change `html { font-size }`, never use `color-mix()` or `oklch()` in a colour a test reads. `tests/ui-css.test.js` guards these.

## Workspace layout

```
header.top             app name, project type, language and description/export
main.workspace
  section.preview-wrap preview controls, interactive stage, caption and rule alerts
  div.workspace-tools
    nav.dock           one row of four editing tabs
    div.layout         warnings and the active editing panel
    div.sheet          description and export
footer.foot            session and fonts notices
```

- **Wide workspace** (`min-width: 70rem` and `min-height: 36rem`). The tools stay on the right in both languages. The preview fills the remaining width and height. The stage window and editing panels scroll independently. The dock sits at the top of the tools and its selected tab uses the primary colour. The description sheet occupies the editing panel while open.
- **Stacked workspace**. The preview is at most 60rem wide and sticks to the top as the page scrolls. The dock floats at bottom centre with 78px of footer space reserved, and the description sheet is 26rem wide at the inline end. The root scroll padding uses `--pk-size-stage-pad` and `--pk-size-dock-room`. `dock.js` writes the pinned stage's height.
- **Narrow and short screens**. At `max-width: 759.98px`, gutters are 16px, the stage window is shorter, the project type gets its own line, the stage keys can scroll sideways and the four dock tabs fit in one row, and the sheet opens from the bottom at full width and at most 86dvh. At `max-height: 519.98px`, the stage stops sticking to the top and the footer leaves more room to reach the last catalog entries above the dock.
- **Stage**. `.preview-head` contains the visually hidden title, example tabs, approximate badge for device frames and the language and mode controls. `.stage` contains a glow tinted by the current identity and the scrolling `.stage-window` around the `#preview` shadow host. The caption includes the identity name, full-screen key, tools toggle, phone-example notice and interaction hint. Hiding the tools frees the desktop column or the space below the preview while retaining the active tab. Rule alerts below it scroll past 22dvh.
- **Panels** (`.tray-panel`, `role="tabpanel"`) cover identities, colour, font and the interface system. The identity panel links to saved identities beside its heading and to guided questions above its cards. The colour tab shows a swatch for the active preview mode. Complete values are shown inside the identity, colour and font panels.
- **Screen flow** under System combines the screen map, shipping example, screen states and acceptance criteria. The preview caption’s Test flow action opens the example. Use the Include flow in export button to save the chosen outcome with the draft and add the criteria to the agent handoff. The example addresses and simulated connection stay in the demo.
- **All details** under System keeps corners in the Identity and basics group and uses one group selector for the core galleries and the two sets of design details. One detail example opens at a time. The expanded preview moves that example to a dialog and returns it to the same place when closed. On narrow screens the stage scrolls away in System to leave room for editing.
- **Welcome** (`dialog.welcome`, built by `welcome.js`) asks for the project type once, with the answer tracked in `hawiya.welcome`.
- **Full screen** (`.preview-wrap.is-full`, `html.pk-full`) covers the screen above the sheet. Keep `body` and `main` free of `transform`, `filter`, `contain` and `container` so fixed elements are positioned relative to the viewport.

## Components and their classes

The code keeps its own class names (the design system's `pk-` class names were never adopted).

| Part | Classes |
|---|---|
| Buttons | `.export-btn` (ink, full width), `.secondary-btn`, `.lang-toggle`, `.sheet-open`, `.sheet-close`, `.stage-full-key`: all pills. Rule alert buttons `.r-apply`, `.r-close`, `.r-ignore`: 32px, radius `md` |
| Segmented controls | `.seg` (pill track) with `role="radio"` buttons; `.seg-scenes` wraps (radius `lg` track, `md` items) |
| Identity cards | `.identity-list` (columns ≥ 15rem) > `.identity-card` (`role="radio"`) |
| Element rows | `.element-list > li[data-element] > .g-toggle` (`.g-toggle-label`, `.g-toggle-current`, chevron) + `.g-panel` |
| Option cards | `.g-cards` (radiogroup) > `.g-card` (`role="radio"`) > `.g-sample.c-sample` + `.g-card-name` (+ `.g-fit`) |
| Element settings | `.c-custom > .i-settings > .i-setting` (`p.c-title` + `.seg`), `.c-result` (the live sample), `.g-sliders > .g-slider` |
| Messages | `.notice`, `.notice-warn`, `.session-note`, `.export-status[data-tone]`; rule alerts `.r-block`, `.r-warn` |
| Fields | `.field input`, `.field-error`, `.describe-text`, `.type-select` |
| Badges | `.approx-badge` (warning soft), `.g-fit` (success soft), `.g-auto` (info soft), `.identity-best` (success soft) |
| Welcome | `.welcome`, `.welcome-option` (with `.welcome-thumb` and `.wf-*` drawing parts) |

## Motion

Only these move, and `base.css` turns every transition and animation off under `prefers-reduced-motion: reduce`:

- dock tab ground and colour: `duration-fast`;
- the stage's floor light when the identity changes: `duration-light`, `ease-out`;
- `pk-rise` (from 12px lower, transparent): an opened panel, the sheet, the welcome question and its answers (80ms + 40ms each), `duration-enter`, `ease-out`;
- the welcome backdrop `pk-fade`; leaving, `pk-sink` with `duration-fast` and `ease-in`;
- a welcome answer under the pointer lifts 2px and its drawing grows to 1.06;
- `pk-note`: after the welcome, a ring closes in on the project type list over `duration-note`.

Buttons, cards, segments and chevrons change at once. No smooth scrolling. Nothing loops.

## Focus and keyboard

- Every stop shows a 3px `--pk-color-focus-ring` outline at 2px. On the ink dock a closed tab's ring is `--pk-color-on-primary`, inside the tab.
- A single choice is one `radiogroup`, one Tab stop; arrows choose (ArrowLeft is next in RTL), Home and End reach the ends (`choice.js`). Ready identities: arrows move the focus only, Space or Enter chooses.
- **Dock:** one Tab stop; arrows move and open at once; Home and End.
- **Stage window:** one Tab stop when the example scrolls or has controls. Enter goes in and focuses the example's first control; Esc inside comes back out to the window. Esc outside leaves full screen.
- **Sheet:** opening focuses «إغلاق»; «إغلاق» or Esc closes it and focuses «وصف اختياراتك» again. Not modal.
- **Welcome:** modal, the title takes the focus first, Esc means «لم أحدد بعد», then the focus goes to the project type list.
- Live regions stay in the page while empty; the rules panel is rebuilt only when what it says changes.

## Panel cards (the «كل العناصر» elements)

- A card's drawing shows **the identity, not the tool**: the chosen colours, font and corners, drawn in a shadow root, `aria-hidden`.
- A card that draws a whole screen (web app `.ws-mini`, desktop `.dd-mini`, extension `.xe-mini`) lays it out at 880px wide and scales it with `zoom: .22` (the extension also 560px tall): real layout, not a picture.
- `.dd-card`, `.xe-card`, `.dd-sample` and `.xe-sample` set `isolation: isolate`, so a drawn window's layers stay inside its card.
- The check on a chosen card (`::before` disc, `::after` mask) sits at `--pk-z-raised`, above the drawing.
- Each element may widen its own grid (`#g-panel-<element> .g-cards`); the base minimum is 104px.
- Under the cards, the settings (`.i-setting`) and a live, working sample (`.c-result`).

## Words

- Speak to the person as "you"; short, calm sentences; no exclamation marks or apologies. A failure starts «تعذّر…» and ends with what still works.
- Buttons are verbal nouns («حفظ»، «نسخ»، «تصدير»، «إغلاق»). Two of the owner's own strings keep other forms: the tab «اختر معي» and the welcome lead's "we" («ونعرض لك…»).
- Western digits in both languages; codes and inserted values isolated in LTR (`t()` does it).
