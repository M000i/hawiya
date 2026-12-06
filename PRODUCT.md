# Product

<!-- impeccable:product-schema 1 -->

Written 2026-11-30 (numbers updated 2026-12-07) from the repository (spec.md, the picker page) and the owner's words in the working session.
Lines marked (inferred) were read from the project, not confirmed in an interview.

## Platform

web

## Users

Arabic-speaking makers who build apps with AI tools and are not designers or programmers. They sit at a laptop,
or hold a phone, and decide how their app should look before or while an AI agent builds it. English speakers
use the same page in English. (inferred from spec.md and the owner's own use)

## Product Purpose

Hawiya («هوية») is a reference and catalog for building: the user picks a visual identity for their app (colors,
light and dark, fonts, type scale, corners, shadows, icons, buttons, cards, spacing, direction), sees every
choice at once on a live example of their own kind of project, and leaves with a ready text that describes the
choices, to paste into the AI tool that builds the app. (owner, 2026-11-30)

Success: a person who cannot name a design term chooses with confidence in minutes, and the AI builder that
receives the text produces an interface that matches what they saw.

## Positioning

Arabic comes first, not translated in: right-to-left, Arabic fonts, digits and calendar are choices of their
own. Every option is a reviewed template from a library of 631, with contrast checked, so nothing the user can
pick produces a broken identity.

## Operating Context

- One page, opened from the public site or as a local file; no account, no server needed.
- The preview shows the identity on 38 live examples, five to seven per project type: website, landing page, web
  app, dashboard, mobile app, desktop app, browser extension.
- 85 ready identities fill every choice in one press. Forty have a dedicated layout preview. Each element can then be changed on its own.
- The description text is the main output; an older export of six files is still on the page.

## Capabilities and Constraints

- Static HTML, CSS and JavaScript; no framework, no build step for the page, no new library without the owner's
  word. Fonts load from Google Fonts.
- Every visible text exists in Arabic and English (picker/i18n).
- The page must work on a phone; on narrow screens the preview opens over the page.
- Any change to the visible page is announced to the owner first.

## Brand Commitments

- Name: هوية / Hawiya.
- Voice: plain Arabic for a non-programmer; controls name their action.

## Evidence on Hand

- The library: 631 reviewed templates and 85 ready identities (library/, picker/data/).
- 38 live examples (picker/scenes/), 34 library elements and 30 selectable design details.
- No testimonials, customer names, prices or usage numbers exist; none may be invented.

## Product Principles

1. The choice is seen, not described: every option shows its effect on a real example.
2. Nothing technical is asked of the user; terms appear only inside the text made for the AI builder.
3. Arabic first, English equal.
4. One press gives a complete, valid identity; refinement is optional.

## Accessibility & Inclusion

WCAG AA at least (the tool itself and every identity it produces), full keyboard use, reduced motion respected.
