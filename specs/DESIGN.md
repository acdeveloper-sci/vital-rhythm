# Ritmo Vital · Frontend design

Active Editorial Wellness · IMP-03.1 · English implementation handoff · 2026-12-14 COT

The PO approved the visual direction on 2026-12-13. The operational decisions below await review with [the frontend increment](README.md). Use this specification for lead and delegated work. Preserve the visual reference’s proportions and interactions where compatible with [the API](../docs/openapi.json), product scope and safety. All displayed text, help, errors, alt text and accessible names use Spanish. Light mode only.

## F00-R05 · Visual grammar

Address independent older adults directly, without infantilizing, prescribing, diagnosing or rewarding streaks. Lead each screen with one clear headline, its essential fact and the next action. Use a warm paper background, fine rules and generous whitespace. The staff running across the fortnight ties the pages together. Avoid generic metric tiles, decorative photography, gradients, elevated card grids, rings, health scores, calorie counts and invented goals.

- **BrandLockup.** Preserve the reference’s open, rising and falling green wave, rounded stroke and single terracotta dot at the crest. Use a 36 × 28 coordinate box at about 38 × 30 px, stroke 3.6, centered 6.8-unit crest dot. Keep it beside the unbroken “Ritmo Vital” wordmark, about 10 px apart. Manrope 800 primary for “Ritmo”, 500 action for “Vital”. One accessible brand name, decorative SVG hidden. No added emblem, container or tagline. Scale as one unit and give the linked mark a 48 px hit area.
- **Typography.** Manrope 700–800 for headings and controls, 800 for key numbers. DM Sans 400–500 for reading at 17 px / 1.55, lead 20 px. Use local licensed Latin assets including Spanish diacritics if redistribution terms and notices are verified. Include Manrope 500 for the mark. Prefer WOFF2, font-display swap, system-ui and sans-serif fallbacks. No third-party runtime fonts. Record missing license/assets and get visual sign-off for permanent substitution.
- **Scale.** Use rem equivalents. Desktop hero 64–72 px / 1.02 with −0.035em tracking, page title 44–52 / 1.05, section 32, subheading 22, figures 40–52. Start mobile at 40/36 for hero/page and wrap naturally. Keep ordinary text and inputs at least 16. Reserve 13 px tracked uppercase for short eyebrows or compact captions. No smaller text. Never shrink instructions, warnings or errors to make space.
- **Geometry.** Use CSS custom properties in one token file. Four-pixel grid with 8, 12, 16, 24, 32, 48 and 72 px intervals. Center 1160 px usable width in a 1240 px frame with 40 px desktop gutters. Reduce fluidly toward 20 px mobile, then 12 px when necessary. Use small 4–8 px radii, thin section rules, stronger 2 px top dividers, no decorative shadows. Keep prose around 34em.

### Colour roles

| Variable | Value | Use |
|---|---|---|
| --primary / --primary-d | #175C50 / #0E4237 | Wave, primary button, focus on light, guidance panel / hover |
| --secondary | #B85C38 | Crest and graphic accents only |
| --action / --action-d | #9A4626 / #7F3819 | Prominent registration or entry action, accent text / hover |
| --bg / --surface | #F7F5EF / #FFFEFB | Page / form and secondary surfaces |
| --text / --text2 | #20332E / #56645E | Headings and body / secondary prose |
| --line / --line2 | #DDD9CC / #BDB9AA | Dividers and staff, never the sole interactive boundary |
| --field / --tint | #7C8B84 / #E8EFE9 | Input edges on light surfaces / selection and notices |
| --err | #9A2F17 | Errors with an icon and explicit text |
| --act-walk / --act-jog | #175C50 / #B85C38 | Caminata / Trote suave, light glyphs |
| --act-cal / --act-tai | #E0B14A / #86B9C7 | Calistenia / Tai-chi, dark glyphs |

Use opaque white on the green panel and filled action buttons. Calculated sRGB ratios for white on primary and action are approximately 7.83 and 6.41. Field against background is 3.27 and text on yellow and blue is 6.71 and 6.21. These are design checks only. Measure actual rendered states including focus, disabled affordances, tint and fallback fonts. Require 4.5 to 1 for readable text and 3 to 1 for necessary boundaries, glyphs and focus cues. Give pale marks a contrasting outline where needed.

### Controls and accessibility

Use real Lucide icons, 24-unit view box, stroke 2 with rounded caps and joins. Use Footprints for walking, Moon for explicit rest, Plus, Pencil, Trash2 and appropriate navigation icons. Build matching distinct line glyphs for a forward-leaning runner, a balanced bodyweight exercise and a wide tai-chi stance with curved arms. Compare at actual compact size. Pair every shape with a Spanish label or a keyed legend and an accessible name. Use hidden decorative SVGs inside named controls.

Action terracotta, primary green, outlined secondary and underlined link variants share hover darkening, distinct pressed state, visible disabled reason and progress labels. Focus ring 3 px with 2 px offset, primary on light and white on dark. Selected choices retain a strong edge plus check and native state. Inputs have 2 px field edges and visible labels. Target at least 44 × 44 CSS px, 52 px high for primary actions and about 54 px for fields. Keep group legends, units, help, required state and error associations visible. Use status announcements for success, alert for urgent errors, focus the first invalid control on submission. Native dialog focus containment, Escape cancels and focus returns to the trigger or nearest surviving heading. Remove transitions and animated scrolling with reduced motion.

## F00-R06 · Composition by screen

| View | Wide layout | Compact treatment |
|---|---|---|
| Welcome | Brand band, equal copy and illustrative staff columns, 72 px gap, ruled row of three short benefits. “Tu compañero para mantenerte en movimiento.” and “Explorar demostración”. | Put the live action before the preview. Stack benefits. No overlay or duplicate focus stop. |
| Selector | “Elige una demostración”, fictional-data note, three ruled choices with names and distinct context, visible return. | Full-width labelled buttons, generous separation. |
| Inicio | Greeting, reference date, latest recorded day and four ruled figures beside one deep green “Una idea para mañana” panel, 7:5. Start with 40 px panel padding, a 6 px radius, 20 px vertical gaps and a fine rule between the explanation and supporting facts. Rhythm spans below. | Single column. Expose “Ver recomendación” near the greeting, then rhythm and recommendation. Urgent guidance precedes both. |
| Historial | Date range, five summary figures, full rhythm, distribution and daily records in 5:7 columns. | Two-column summary wrapping, stacked sections, actions wrap underneath text. |
| Registrar / Editar | Heading and record preview at left, form at right in 4:8 proportions. Type choices as five radios, date shortcuts, minute stepper and segmented answers. | Single column, wrap choices to three, two or one per row. Sticky save/cancel replaces bottom navigation while editing. |
| Insights / Perfil | Simple ruled label and detail rows in 3:7 or 4:8 proportions. | Stack label above content. Keep reset and exit distinct. |

The welcome example may render a labelled, non-interactive preview from a pristine DEMO-01 response, isolated from selection, with “Ejemplo con datos ficticios”. Do not hardcode fixture rows. If loading fails, retain the entry action and plain staff motif. The proposal for review is to load this example independently without creating or persisting a session. No prototype authentication notes, placeholder chat or fabricated functioning personal flow.

### Navigation and reflow

Desktop above 860 px starts with an 84 px sticky masthead, brand, Inicio, Historial, Insights, Perfil, “Modo demostración” and “Registrar actividad”. Use a compact header and sticky bottom bar at or below 860 with Inicio, Historial, central “Registrar”, Insights and Perfil. Keep the demo label visible, including on forms. Show exactly one set of focusable destinations. Apply aria-current and a persistent visible indicator. Offer a skip link and meaningful route titles. Bound the active state by view, never by last click.

At 861–1024 reduce gaps and let header groups reflow into a second line. If content still collides, move the transition with evidence and repeat the adjacent-width sweep. Never mask overflow with body clipping. Use minmax(0,1fr), shrinkable children and wrapping labels, test the date field’s intrinsic width, receipt text, long numbers and the bottom action at 320. Reserve measured chrome height plus safe-area insets, scroll padding and focus offsets. Avoid simultaneous sticky bars. Allow normal flow in short landscape or when a virtual keyboard covers actions.

## F03-R06 · Mi ritmo de actividad

1. Use one labelled section with title, inclusive local range and “Selecciona un día para ver los detalles”. Render two consecutive groups of seven from D−13 to D with week headings. One continuous 2 px horizontal staff runs behind each group. Wide groups sit side by side. Compact groups stack. No calendar-month padding or sorting by weekday.
2. Each day is a native button with weekday and day number, centered marks and minutes beneath. Use a roughly 108 px stage, 46 px square marks for one entry and 30 px stacked marks for multiple entries (40/28 on compact layouts). Align the stages. For crowded dates cap visible marks and add a labelled count opening every entry. Preserve a mixed-day rest indicator. Do not guess which session came first.
3. Use the server’s day state. Physical marks distinguish each type. An outlined moon and “Descanso” indicate rest, a dotted segment and empty dashed tile with “Sin información” indicate unknown. Include the six-item legend and “Un día sin información no es un día de descanso.” Keep the dash distinct from zero. Show server session minutes separately for multi-session dates, e.g. “30 · 35”, and list each value in the detail. Never invent a daily aggregate absent from Day.
4. At 320 px, seven 44 px targets require 308 px. Give the staff a dedicated 6 px edge inset on that viewport, with inset focus outline if necessary. Allow two-line captions, a compact marker and detail expansion for long values. Never truncate the only accessible value. If zoom reduces available space further, split a week into labelled continuation rows while retaining order and target size.
5. Provide an accessible date, state and session summary for every day. Show selection with background, check and aria-pressed. Enter, Space or pointer updates a named detail region below with all records, rest and add action. Keep focus on the day and announce the selected date. No nested interactive controls. Reuse exactly the same component on Inicio and Historial.

See [component contracts](ui-integration.md), [F03](F03-activity-history/design.md) and [visual checks](browser-verification.md).
