# Elements for each platform (Steps 1 and 3)

Hawiya version 1 supports one platform: `web` (sites, landing pages, web apps, dashboards, standalone HTML).
Every element in the page suits the web, so a web project gets all of them.

| Element | Session name | Web |
|---|---|---|
| Colors | `colors` | yes |
| Light and dark modes | `modes` | yes |
| Fonts | `fonts` | yes |
| Type scale | `type-scale` | yes |
| Corners | `radius` | yes |
| Shadows | `shadows` | yes |
| Icons | `icons` | yes |
| Buttons | `buttons` | yes |
| Cards | `cards` | yes |
| Spacing | `spacing` | yes |
| Direction (RTL, LTR or both) | `direction` | yes |
| Status colors (success, warning, danger, info) | `status` | yes |
| Motion (none, subtle, medium, strong) | `motion` | yes |
| Form fields (text, list, checkbox, radio, switch) | `inputs` | yes |
| Alerts and toasts | `alerts` | yes |
| Numbers, dates and currency (Saudi and Arab formats) | `locale` | yes |
| Account screens (sign in, sign up, profile, subscription) | `account` | yes |
| Chart colors (series, scales, positive and negative) | `chart-colors` | yes |
| Chart and number style (bars, lines, grid, number format, change marks) | `charts` | yes |
| Number cards (KPI cards with change and sparkline) | `kpi` | yes |
| Header and menu (links, actions, the phone menu, sticky behavior) | `header` | yes |
| Footer (columns, newsletter, contact and hours, trust lines) | `footer` | yes |
| Site extras (WhatsApp key, announcement bar, cookie notice, language key, back to top, phone action bar) | `site-extras` | yes |
| First screen (the hero's layout, alignment, picture, calls to action and trust line) | `hero` | yes |
| Ready sections (features, testimonials, questions, prices, numbers, logos, call to action, team, gallery, contact, comparison, guarantee; reveal on scroll, exit offer) | `sections` | yes |
| Store and payment (product card, rating, cart, checkout, payment methods, pay-later line, invoice) | `commerce` | yes |
| Mobile app shell (iOS, Android or unified; navigation, header, sheets, lists, swipe, pull to refresh, haptics, touch size) | `mobile-shell` | yes |
| App icon and splash (the icon's style, the splash screen, notifications) | `app-icon` | yes |
| Core app screens (welcome, permissions, biometric sign-in, paywall, rating, offline, update) | `app-flows` | yes |
| Web app shell (sidebar, top bar, density, command palette, shortcuts, notifications, saving, undo, offline) | `web-shell` | yes |
| Data tables (lines, stripes, borders, density, cards on phones, a sticky first column) | `data-table` | yes |
| Desktop app shell (Mac, Windows or neutral; window, side column, toolbar, status bar, tabs, density, tray window, badge, notifications) | `desktop-shell` | yes |
| Browser extension look (popup size and views, toolbar icon and badge, options page or side panel, what shows in web pages, the browser's toolbar) | `ext-shell` | yes |
| Browser extension pages (welcome, permissions explained, right-click menu, address bar keyword, new tab page, the per-site switch, what's new, goodbye page) | `ext-pages` | yes |

In the session file write `"platform": "web"` and `"elements"` with every name above, in this order.

Native mobile (iOS, Android) and desktop apps are not supported yet: tell the user, and if they still want an
identity, treat the project as web with the closest web type. Do not drop or add element names: only the
names above are valid, and the page refuses a session file with any other value.
