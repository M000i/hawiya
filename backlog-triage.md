# Backlog triage (backlog.md, open lines only) — 2026-12-07

Scope: every `B-` line in `backlog.md` without «حُلّت» / «أُغلق», plus the partly-closed ones (B-001, B-041) and two
lines the plain text filter misses because «أُغلق» appears inside the note itself (B-037, B-088). 114 lines in all.
Paths are relative to the repo root. Checked against the code at 38cea5f. Nothing in the repo was changed.
Bucket notes: LATENT also holds dev/test-only and harmless doc slips that no user ever sees (the reason says which).

| ID | Bucket | Reason |
|---|---|---|
| B-001 | FIXED | The part left open (the page preview) is done: the preview's focus outline uses the computed `--color-focus-ring` (preview.js:178, 232), from `generate.cssVariables` (generate.js:535-536, 872-877; preview.js:956). Small leftover: a few example scenes draw focus-within borders in raw primary (scenes/sales.js:872, 1053). |
| B-002 | LATENT | dev-only: `npm test` still uses the shell glob `tests/*.test.js` (package.json "test"); breaks only on Windows cmd with Node 20. |
| B-004 | LATENT | 3 of 4 done: language comes from direction (resolve.js:480, 1345), fonts per language and Eastern digits are blocked by rules (rules.js:333-348). Still unchecked: an id in both `mirror` and `neverMirror`. The 3 direction templates have no overlap. |
| B-005 | FIXED | Radius order is tested (tests/library.test.js:524-527), the type scale and dark mode are generated (resolve.js:806, modes.js:155-170), and a blank reducedMotion is caught (check.js:1142). Only an impossible date (2026-02-31) still passes the pattern (template.schema.json:102); the review server writes today's date. |
| B-006 | FIXED | SKILL.md:50 writes `elements`; references/platforms.md:43. |
| B-007 | LATENT | The review page uses textContent (review/review.js:659-670). notices.js:145 puts `source.url` raw into a Markdown link, but the url comes from repo data (pattern `^https://\S+$`). |
| B-008 | FIXED | Python `\Z` (serve.py:367), depth 200 (serve.py:287), NaN/Infinity refused (serve.py:802), duplicate keys (serve.py:735); JS counts code points (validate.js header); the generator quotes fonts, uses YAML `q()` and `escapeHtml` (generate.js:58, 2367). |
| B-009 | FIXED | Dark surfaces use neutral steps 9 and 10 of the tinted neutral ramp, never the primary's ramp (modes.js:29-30, 155-156). |
| B-010 | LATENT | Browser tests run in Chrome only (playwright.config.js); never run on Firefox or Safari. Reviewer put the risk near zero (B-022). |
| B-011 | FIXED | Same as B-008 (serve.py:367, 287, 735, 802). |
| B-014 | FIXED | Sizes always come from `scale.generate`: rising, base included (resolve.js:796-811). sizeNames also copes with a missing base (generate.js:198-204). |
| B-015 | FIXED | What the note asked at minimum is there: DESIGN.md says "ignore its default palette and scales" (generate.js:1238). theme.css still does not clear Tailwind's defaults (product choice). |
| B-016 | LATENT | test-only: the "no left/right" test is still a word match (tests/generate.test.js:404). It fails only on a font named "Right…", and the library has none. |
| B-017 | REAL | `shadow-crisp` (reviewed, used by brutalist, bold-agency, risograph-print, match-centre) has offsetX 2/4/8px, and tokens.css writes `4px 4px 0 0` with no RTL flip. User sees: on Arabic pages the hard offset shadow falls to the right (the start side) instead of mirroring. |
| B-018 | LATENT | test gap: Tailwind is not a dev dependency (package.json), so no test compiles theme.css. A compile test would have caught B-026. |
| B-019 | REAL | ar+en: the DESIGN.md front-matter typography gives the Arabic family and the Arabic line height (generate.js:217-218, 940), and theme.css sets every `--text-*--line-height` to the Arabic value (generate.js:709-711). User sees: English pages of a bilingual app built from front matter or Tailwind get the Arabic font name and the taller Arabic line height. The lang/dir part is gone (resolve.js:1345). |
| B-020 | LATENT | Only a hand-written identity.json can be below 3:1 or below AAA. The page always derives colors through modes.derive. |
| B-021 | LATENT | Part 1 fixed. The `<title>` direction can't be isolated (a browser limit, cosmetic; generate.js:2376). |
| B-022 | LATENT | Same as B-010: byte-identical output was never checked on Firefox or Safari. |
| B-023 | LATENT | Theoretical race (same user, symlink in the middle of a request). Still path-based writes in serve.js. No automated race test. |
| B-025 | LATENT | Node/Python differences only on malformed or hand-made requests. Nothing different is written. |
| B-026 | REAL | theme.css `dark:` variant still matches any `[data-theme="dark"]` element (generate.js:758), but dark values are set only on `:root[data-theme="dark"]` (generate.js:82). User sees: an AI that marks an inner section `data-theme="dark"` (a dark hero or footer band) gets body text the color of its background. |
| B-027 | LATENT | Rollback after a failed `--replace`: the backup is written under umask, then copied back (serve.js:385, 409). Permissions may narrow (664 to 644). Rare, content is right. |
| B-028 | LATENT | Node/Python difference for `//api/...`. Not a hole. |
| B-029 | LATENT | Trailing-space header difference. Browsers never send it. |
| B-030 | LATENT | Node drops some malformed requests with no reply. Nothing is written. |
| B-031 | LATENT | The placeholder `https://github.com/hawiya/hawiya` is still in library/sources.json:6 and many templates, but the real repo is `M000i/hawiya`. It is never shown in the page or the export, and notices skip the own entry. Data cleanup only. |
| B-032 | REAL | Modes template (default system/light/dark) goes only to identity.json `selections`. DESIGN.md and tokens.css always auto-switch to dark (checked by generating with `modes-light-only`). User sees: picks "Light only, no switch" or "Dark first", and the built app still turns dark with the device, or starts light. |
| B-033 | LATENT | dev-only: Prettier scope and old lint warnings. |
| B-035 | REAL | Same root as B-120. resolve.js:788-791 puts a Latin `numeralsFont` (IBM Plex Mono) in the `arabic` slot whenever the pair has an Arabic family. identity.json for the 10 ready identities on `pair-readex-pro-ibm-plex-sans` then records `numerals.arabic: "IBM Plex Mono"` (wrong data for any converter to Flutter/SwiftUI). |
| B-036 | REAL | Button/card padding (e.g. buttons tokens paddingBlock 8 / paddingInline 16) and icon size/stroke (icons tokens 20px / 2) never reach DESIGN.md or tokens. DESIGN.md names only the template id (generate.js:1009) and says "1em to 1.25em" for icons (generate.js:1245). User sees: buttons, cards and icons in the built app with sizes the AI made up, not the ones in the preview. |
| B-037 | REAL | One draft key per project (storage.js:249), last write wins. The `storage` listener refreshes only the saved list (state.js:385-387). User sees: with two tabs open, one tab's unsaved edits are silently lost. |
| B-038 | LATENT | Rewriting re-serializes odd values the page never writes. |
| B-039 | UNSURE | A judgement by eye: the Plex and Noto Sans pairs are still 1.0 (fonts.json) while the measurement gave 0.72-0.9. Code can't settle it. |
| B-040 | LATENT | Arabic-typography rule too strict in rare cases (safe side). |
| B-041 | FIXED | The part left open: 50 of 193 reviewed palettes now pass AAA (rules.allowed run over library/elements/colors.json). A project without `contrast` skipping the palette check (rules.js:304) can't come from the page (the schema requires contrast). |
| B-042 | REAL (low) | No font template records `extras.weight` or `extras.display` (0 of 75). So the "thin icons + heavy font" and "display font as body" warnings (rules.js:486, 519) never fire. User sees: no warning for those mismatches. |
| B-043 | FIXED | A failed session read no longer counts (serve.js:147-155, 517; serve.py:1344). |
| B-044 | LATENT | Another server on 127.0.0.1 without a token: wrong message (export.js:269-270). Rare. |
| B-045 | REAL (low) | Export still uses the last valid name while the field shows a refused one (state.js:322-339). The `hawiya:change` event (app.js:154) still has no listener. User sees: exported files named with the previous name (the error message is shown). |
| B-046 | LATENT | Restore and open-saved skip the rules guard (state.js:301-318, 394-401; the guard runs only in change(), state.js:182). It only matters if a saved identity breaks a rule after a library change. |
| B-047 | DOCS-ONLY | spec.md / exit-criteria wording, via /change. |
| B-048 | LATENT | Legacy drafts from before 2026-11-16 only. |
| B-049 | LATENT | Depends on B-046. The page can't create the state. |
| B-050 | LATENT | skewX or local("…Italic") not caught; no recipe uses them. |
| B-051 | LATENT | Gallery samples are not contained, but no recipe has `position:fixed` (grep of buttons/cards). |
| B-052 | LATENT | test gap; library has no such recipe. |
| B-053 | DOCS-ONLY | Schema description string only (identity.schema.json:1662). No effect on behavior or files. |
| B-054 | LATENT | Recipe checker vs browser parser. Fails safe, and the library is clean. |
| B-055 | LATENT | Unsalted project id. Everything is local. |
| B-056 | FIXED | Everything read from storage is checked before use (storage.js:60; check hook at state.js:350-352). The fixed-port risk itself is accepted by design. |
| B-057 | LATENT | Linux ephemeral-range port gives a rare fallback. SKILL.md still doesn't mention it (SKILL.md:70-75 only explains "fallback":true). |
| B-058 | LATENT | Still word-based. The only asymmetric 4-value physical CSS in recipes is the checkbox tick (`border-width:0 .14em .14em 0` in inputs.json), which must not mirror. |
| B-059 | LATENT | A recipe's declared AA vs AAA is still not checked on its own (check.js:1197-1201). Metadata only; the real contrast is enforced at project level. |
| B-060 | LATENT | Small check errors, all on the safe side. |
| B-061 | FIXED | Every family a template names must have a registered source (check.js:1826-1840, 2012). |
| B-062 | LATENT | The Feather "also" isn't enforced (only check.js:1975 license check). The data is right (sources.json:197, THIRD_PARTY_NOTICES.md:219). |
| B-063 | FIXED | font-noto-kufi-arabic source is now "Noto Arabic" with `extras.sources: ["noto-arabic"]`. |
| B-064 | LATENT | Review-tool axis double counting. Owner tool only. |
| B-065 | LATENT | Same: axis parser limits. |
| B-066 | LATENT | review-server.js:453-458 still opens the URL with its token on the command line. Owner-only, local. |
| B-067 | REAL | Icon sets under CC BY 4.0 (solar, streamline, iconamoon, basil; all reviewed in icons.json) get no attribution line in DESIGN.md or the other files. generate.js:1245 names the set only; there is no "licen"/"attribution" text in generate.js. User sees: an app built on these icons breaks the license unless they find THIRD_PARTY_NOTICES themselves. |
| B-068 | LATENT | The loader still asks for `wght@400;700` (fonts.js:58), so 400-only fonts can't be added. None are in the library, so nothing breaks today. |
| B-069 | FIXED | Measured values are in the library (e.g. pair-tajawal-manrope 0.85, pair-noto-naskh-arabic-fraunces 0.9) and the templates are reviewed. Open eye question: B-039. |
| B-071 | REAL (low) | One fallback list for every role, taken from the body (resolve.js:759-763). Generated: `--font-numerals: "IBM Plex Mono", system-ui, sans-serif` and a serif heading also ends in sans-serif. User sees: if the Google font files don't load (offline, blocked), numbers lose fixed width and serif headings turn sans. |
| B-072 | REAL | Same as B-032 for `switch: offered/none`: DESIGN.md never says whether to build a light/dark toggle. |
| B-073 | FIXED | Every dark shadow layer must show on a dark surface (tests/library.test.js:528-540). |
| B-074 | UNSURE | Design call: arabic-heritage still uses pair-kufam-space-grotesk, but the blocker is gone (pair-amiri-eb-garamond is reviewed). Owner's taste. |
| B-075 | FIXED | All 85 ready identities are on the page, 0 drafts in the library (build.select). |
| B-077 | LATENT | test-quality notes. |
| B-080 | LATENT | Review-server read-check-write race. Owner tool. |
| B-081 | LATENT | `status` is required by template.schema.json:8, so a template without it fails check first. |
| B-082 | LATENT | Mostly guarded: a tab whose session read was refused never saves (export.js:272-275). A tab that loaded during the previous run still uses one attempt; it takes 5 such tabs. |
| B-083 | LATENT | Node/Python project-id difference on non-UTF-8 or subst drives. Untested. |
| B-085 | REAL (low) | Over the 85 identities, `match.best` picks the identity's own template for only 102 of 765 (element, identity) pairs (13%) (gallery.js:151). User sees: the «يناسب اختياراتك» badge often marks a template that doesn't fit the chosen look. |
| B-086 | LATENT | Rare fallback on Linux; Windows untested. |
| B-087 | LATENT | dev-only port-test message. The tasks.md count part is docs. |
| B-088 | LATENT | No `hashchange` handling. Needs a same-tab hash change; `open` makes a new tab. |
| B-089 | LATENT | Inside a sandbox, if binding port 0 also raises PermissionError, it reaches `_fatal_hook` → "internal error: PermissionError" (serve.py:1537-1543, 1492). Message only. |
| B-090 | FIXED | README.md:183 says the skill is for an interactive chat. |
| B-092 | REAL | On GitHub Pages, Export shows `export.fileMode` "The page is open as a file…" (en.js:1339, ar.js:1308; export.js:269-270). User sees: a wrong, confusing message on the public site's main path. |
| B-093 | REAL (low) | Picking a ready identity sets the name to the Arabic name (identities.js:172), and scenes show `ctx.brand = identity.name` (preview.js:987). User sees: the Arabic brand name on top of English previews, and in English-project exports. |
| B-094 | REAL (low) | README.md:23, 135 and references/export-format.md:12 still call theme.css "ready-made styles for buttons, cards and text". It's a Tailwind v4 `@theme` file. User/agent sees: a promise of component classes that don't exist. |
| B-095 | FIXED | The copy text asks agents to keep the final line break (export-format.js:76-77). |
| B-096 | REAL | The copy text (export-format.js:71-79) never asks the agent to add the "follow design/DESIGN.md" line to CLAUDE.md/AGENTS.md, as the skill does. User sees: in later chats the AI stops following the identity. |
| B-098 | FIXED | references/platforms.md:58 now has "## Tags (1 to 3)", as SKILL.md:34 says. |
| B-099 | LATENT | Harmless doc slip: the SKILL.md:70 ready-line example still lacks `"replace"`. |
| B-100 | LATENT | Harmless doc slip: SKILL.md:101 says «تنزيل»; the full label is «تنزيل الملفات الستة (zip)» (ar.js:1282). |
| B-101 | LATENT | test-only: still uses os.tmpdir() (tests/check.test.js:1440). |
| B-102 | REAL (low) | palette-daisyui-dark is still named «داكن», the same word as the mode key. User sees: easy to confuse the palette with dark mode. |
| B-103 | REAL (low) | The colors line shows only the palette name (gallery.js:274-278). User sees: after picking a custom primary, the summary still says e.g. «أزرق وبنفسجي». |
| B-104 | LATENT | 5 refs/original refs still hold the old email. Local only (`sandbox/*` is ignored); owner's housekeeping. |
| B-105 | LATENT | Data note only (sources.json Playfair entry has no `note`). |
| B-106 | LATENT | Declared level is "at least", not "exactly". Metadata accuracy. |
| B-107 | FIXED | The all-identities phone test now checks scene overflow (`wrap.scrollWidth - wrap.clientWidth`, tests/e2e/scenes.spec.js:454-456). Light mode only, but dark mode doesn't change the layout. |
| B-110 | DOCS-ONLY | tasks.md coverage table. |
| B-112 | REAL (low) | (1) With a pair whose value is 1 and two families (e.g. pair-plex-arabic-plex-sans), DESIGN.md still tells the agent to add `size-adjust: 100%` (generate.js:1137-1146; generated and checked). (2) Faces are 400/600/700 normal only (generate.js:411): 500 draws as 400, italic is synthetic. User sees: a pointless extra step in the instructions, and fake italics. |
| B-113 | FIXED | npm run check requires every FONT_EXTRAS name to match the identity familyName pattern (check.js:1050-1057), so `*/` can't reach the comment. |
| B-114 | LATENT | `adjustedFamily` still has no number guard (generate.js:429-433). The library test requires a number. |
| B-115 | LATENT | SCRIPT_OF doesn't cover numeralsFont (check.js:1845). The only Latin-mono numerals pair has easternArabicDigits false. |
| B-117 | LATENT | Test-case wording (AC-30 a). |
| B-118 | LATENT | Google could re-chunk latin-ext; this can't be found offline. Accepted risk. |
| B-119 | REAL | The preview loads `wght@400;700` (fonts.js:58) and style-guide.html links 400 and 700 only (generate.js:2197-2205), but tokens.css/theme.css ship real 600 faces. User sees: labels (600) look bolder in the preview and style guide than in the built app. |
| B-120 | REAL | Generated for sober-finance: `--font-numerals: "IBM Plex Sans", "IBM Plex Mono", …`. Plex Sans draws every digit, so the mono numerals font never shows, while tokens.css ships 6 unused Plex Mono @font-face rules. Same for all 10 identities on pair-readex-pro-ibm-plex-sans. User sees: the identity promises "fixed-width numerals" but tables and KPIs get proportional digits. |
| B-121 | LATENT | One broken recorded face would stop the export. The build prevents it. |
| B-129 | UNSURE | Codex half of the end-to-end scenario never run; `codex` CLI still not on PATH. Matters for the planned match check. |
| B-130 | LATENT | `systemFont` "-word" exemption still applies to every extras text (check.js:1799-1816; generate.js:175-178). Reviewed data only. |
| B-131 | LATENT | Blocked by the identity familyName pattern. |
| B-132 | LATENT | `adjustableLatin` doesn't trim. Only tests use it. |
| B-133 | LATENT | review/review.js:374 quotes the numerals font with no deviceFont/trim. Owner tool, no such template. |
| B-134 | DOCS-ONLY | tasks.md coverage table. |
| B-135 | DOCS-ONLY | Wording gap between spec.md and code; no effect. |
| B-136 | LATENT | Display-only, untrimmed names (identities.js ~100). No such template. |
| B-139 | FIXED | Obsolete: the floating «المثال» button and `setupPreviewSheet` are gone after the «المنصّة» redesign. The sheet now opens from the top bar (index.html:29-36). Not re-measured at 375×800. |

## Counts

| Bucket | Count |
|---|---|
| FIXED | 22 |
| DOCS-ONLY | 5 |
| LATENT | 62 |
| REAL | 22 |
| UNSURE | 3 |
| **Total** | **114** |

## REAL items, worst first

1. **B-032 + B-072**: the light/dark choice (default and toggle) never reaches DESIGN.md or tokens.css. A "light only" app still turns dark on dark-mode devices.
2. **B-026**: theme.css `dark:` variant fires under any inner `data-theme="dark"`, while dark colors are set only on `:root`, so text can be the color of its background.
3. **B-120 + B-035**: in 10 ready identities the fixed-width numerals font never draws a digit. identity.json records a Latin mono font as the "arabic" numerals family, and tokens.css ships unused faces.
4. **B-119**: the preview and style guide draw weight 600 with the 700 face, while the export has real 600. Labels look different from what the user approved.
5. **B-036**: button/card padding and icon size/stroke never reach the bundle; the AI guesses them.
6. **B-096**: the copy-for-agent path doesn't tell the agent to pin DESIGN.md in CLAUDE.md/AGENTS.md, so later sessions drift.
7. **B-067**: picking a CC BY 4.0 icon set (Solar, Streamline, IconaMoon, Basil) gives no attribution note in the bundle. The user's app breaks the license.
8. **B-092**: the public GitHub Pages site says "the page is open as a file" after Export.
9. **B-019**: bilingual projects: front-matter typography and Tailwind text sizes carry the Arabic font and Arabic line height into English pages.
10. **B-071**: one fallback list for every role, so mono numerals and serif headings fall back to system sans when the font files don't load.
11. **B-017**: the hard offset shadow (shadow-crisp, 4 ready identities) doesn't mirror in RTL.
12. **B-112**: DESIGN.md asks for a no-op `size-adjust: 100%` for value-1 pairs. Only 400/600/700 normal faces exist.
13. **B-094**: README and references/export-format.md describe theme.css as ready button/card styles.
14. **B-085**: the «يناسب اختياراتك» badge matches the identity's own template only 13% of the time.
15. **B-042**: two warning rules never fire (no font records weight/display).
16. **B-093**: the Arabic brand name shows in English previews and English exports.
17. **B-045**: Export uses the last valid name while the field shows a refused one.
18. **B-037**: two open tabs overwrite each other's draft.
19. **B-103**: the colors summary hides a custom primary.
20. **B-102**: palette «داكن» is easy to confuse with the dark-mode key.

## Fixed since the triage

Fixed during the catalog plan (phases 4 and 5): B-032 and B-072 (the light/dark choice reaches DESIGN.md, tokens.css
and theme.css), B-036 (button and card padding, icon size and stroke reach the pack), B-096 (the copy text asks the
agent to pin DESIGN.md in CLAUDE.md and AGENTS.md).

Fixed on 2026-12-11:
- **B-026:** theme.css's `dark:` variant fires only under `<html data-theme="dark">`, where the dark values are.
- **B-120, B-035:** a numerals family of its own (IBM Plex Mono beside Readex Pro and IBM Plex Sans) takes the Latin
  place, first in its stack, so it draws the digits; identity.json records it as the Latin numerals family.
- **B-071:** each font role takes the generic fallbacks its template lists (ui-monospace for a fixed-width numerals
  font, serif for a serif heading).
- **B-119:** the preview and the style guide load weight 600 where the family has it.
- **B-067:** a CC BY 4.0 icon set (Solar, Streamline, IconaMoon, Basil) gives DESIGN.md the credit line to put in the
  app.
- **B-019:** a bilingual project's English pages (`<html lang="en">`) take the Latin line height in tokens.css and
  theme.css (every Tailwind text size follows), and DESIGN.md says so.
- **B-017:** a hard offset shadow mirrors under `<html dir="rtl">` (`--shadow-x: -1`).
- **B-112 (1):** a size adjustment of 1 asks for nothing.
- **B-094:** README and references/export-format.md describe theme.css as the Tailwind v4 theme it is.
- **B-092:** Export on the published site says the files are ready (copy or download), not «the page is open as a
  file».
- **B-093:** an English preview shows a ready identity's English name.
- **B-045:** with a refused name in the field, the Export status says the files keep the previous name.
- **B-103:** a choice with the user's own changes says so in its line («…، بتعديلك»).

- **B-037 (owner's choice: warn, not merge):** when another window changes this project's draft, a warning says
  the window edited last is the one kept and that a reload shows the other window's version.
- **B-102:** the DaisyUI palette «داكن» (Dark) is now «نيون» (Neon), so it no longer reads like the dark-mode key.

Still open, each waiting on a decision or on data: B-085
(the «يناسب اختياراتك» badge: a better matching rule), B-042 (the font templates need weight and display data before
two warnings can fire), B-112 (2) (500 and italic faces).
