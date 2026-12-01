# App UI

Good app UI disappears into the task. Someone fluent in the category trusts it on sight: navigation where they expect, controls that behave like controls, data dense but calm, every state (loading, empty, error, no permission) designed. Personality lives in type, palette, density and one signature object (the timeline, the ledger, the queue), never in reinvented buttons or a greeting over four stat cards. The bar: Linear, Stripe Dashboard, Vercel, Notion.

## The procedure

1. **Name the task and the user.** Job, frequency (daily or monthly), device, data volume (10 rows or 10,000). Frequency decides density. No Drip task yet: `drip_start`.
2. **Read the project.** Tokens, components, shell, icon set, table and form library. Extend; never restyle a working system without saying so.
3. **References.** `refs_search` and `refs_tag` for the category and screen ("audit log", "invoice list"); `refs_view` 6 to 10 shots. Note navigation, density, filters, states.
4. **Map the screen.** Regions, and for each the first data, states, actions, who may use them.
5. **Pick components.** `components_find` (data table, command palette, combobox, date range, sheet, dialog, toast), `components_get`, restyle to tokens.
6. **System.** Neutral ramp plus a second neutral for chrome, one accent, state colours, chart series: `palette_generate`, `palette_check`. Fixed rem type scale. `drip_guide system` if tokens are missing.
7. **Build the full state, then every other:** loading, empty, error, partial, no-permission, overlong content. Wire URL state (`app/states`).
8. **Keyboard pass.** Tab through everything; the command palette reaches frequent actions.
9. **Fit check.** `fitcheck_shot` at 1440, 1280, 1024 and 390 per state; `fitcheck_lint`; `fitcheck_done`.

## The craft

### Typography

| Role | Size / line-height | Weight |
|---|---|---|
| Page title | 20-24 / 28-32px | 600 |
| Section title | 16-18 / 24px | 600 |
| Body, cells, inputs | 14 / 20px (13 / 18 dense) | 400 |
| Labels, buttons | 13-14 / 20px | 500 |
| Meta, captions | 12-13 / 16-18px | 400 |
| KPI figure | 28-36 / 1.1 | 500-600, tabular |

One family; mono only for code, IDs, aligned numbers; `tabular-nums` on changing numbers; sentence case. Fixed rem on a 1.125-1.2 ratio, no fluid headings, no display face on labels or data (`drip_guide type`). **Don't** use 11px grey text anywhere.

### Colour and surfaces

- Tinted neutrals, one accent, a second neutral (2-4% lighter or darker) for sidebar, toolbars, panels.
- **Accent on:** primary button, selected nav item and row, focus rings, links, the one arguing chart series. **Not on:** icons at rest, headers, inactive tabs, borders.
- State colours mean state (danger, warning, success), always with an icon or word.
- Depth: 1px borders (8-12% ink) and surface steps; shadows only for overlays. Re-check dark with `palette_check`.

### Layout and density

| Density | Row | Control | Use |
|---|---|---|---|
| Compact | 32px | 28-32px | Power users, logs |
| Default | 40px | 32-36px | Most admin and SaaS |
| Comfortable | 48-56px | 40px | Occasional users, touch |

- **4px grid**: related items 8px apart, groups 24px, regions 32-48px.
- **Page header:** title left, primary action right, extras in `⋯` past two; filters on the row below.
- **Widths:** forms 640-720px; tables and dashboards full width.
- **Responsive is structural:** sidebar becomes a rail or menu under ~1024px; tables restack or pin the first column.

### Navigation

| Pattern | Use when | Rules |
|---|---|---|
| Top bar | 7 or fewer destinations | Current by weight + underline or fill |
| Sidebar | More than 7, sections | 220-280px; collapses to a 56-64px rail with tooltips; current by fill and weight; workspace switcher top, user menu bottom |
| Tabs | 2-7 sibling views of one object | Each a URL; never for sequential steps; overflow scrolls |
| Breadcrumbs | 3+ levels | Every level a link but the current |
| Command palette | Many actions | Cmd/Ctrl+K; fuzzy over pages, records, actions; recents first; Enter runs, Esc closes |
| Detail pane | Inspect without losing the list | Right, 360-480px; own URL; list keeps scroll and selection |

- **Back always works:** every returnable view change updates the URL (`?status=open&sort=-created`); Back restores scroll and selection.
- **Don't** hide primary navigation behind a desktop hamburger or nest sidebar past two levels.

### Controls, forms, overlays (depth in `app/tables-forms`)

- **Buttons:** one filled primary per view; verb + object labels ("Invite member"); icon-only gets `aria-label` and tooltip. Controls 32-40px, 44px hit area on touch.
- **Inputs:** label above, constant border width, focus ring as `outline`, helper line reserved so errors don't shift layout. Checkbox for independent choices, radio or segmented for 2-5, select for 6-15, combobox beyond; switch only for instant settings.
- **Saving model:** one per screen, stated. Instant settings show a quiet inline "Saved"; multi-field edits use Save with a sticky bar when dirty plus an unsaved-changes guard.

| Overlay | Use for | Rules |
|---|---|---|
| Tooltip | Icon name, shortcut, truncated value | ~500ms delay; never the only copy; works on focus |
| Dialog | Short decision or small form | Native `<dialog>` `showModal()`, background `inert`, max ~560px |
| Toast | Off-screen result | Bottom corner, 4-6s, Undo when reversible, pauses on hover; never for errors needing action |

A modal is the last answer: try inline editing, a popover or a pane first. Reversible actions run at once with Undo; irreversible ones name what will be destroyed.

### Permissions-driven UI

Role never has it: hide the control and nav item. Available after a state change: disabled with the reason. Needs a higher role: disabled with "Only admins can change billing" and Request access. View only: values as text, no Save. The server enforces every rule; never show an action that returns 403.

### Keyboard

- Everything reachable by Tab in visual order, no traps. Enter submits, Esc closes the top overlay, arrows move within menus, lists, tabs, Space toggles.
- Shortcuts shown as `<kbd>` in tooltips; single keys fire only outside text fields; never override Cmd+W, Cmd+L, Cmd+F.

### Motion

State only, 120-250ms `ease-out`; no staggered page loads or bouncing KPIs (`drip_guide interaction/motion`).

## Slop for this craft

General slop: `rules/slop-tells`. App-specific:

| Tell | Fix |
|---|---|
| "Welcome back, Sarah" over four KPI cards with unmeasured green arrows | Lead with the object the user came for |
| Donut wall, gauge row | Choose by data shape (`app/charts`) |
| Spinner on a blank page; "No data" in a grey box | Skeleton in the real shell; what goes here, one action |
| Failed-save toast gone in 3s; "Are you sure?" on every archive | Inline persistent error with Retry; do it with Undo |

## Done when

- [ ] A category-fluent user knows where everything is; no invented controls.
- [ ] Every data region shows loading, empty, error and full states, screenshotted.
- [ ] Numbers right-aligned and tabular; nothing truncates without a way to see the full value.
- [ ] At 390 the shell collapses, taps are 44px; `palette_check` passes light and dark; `fitcheck_lint` clean, `fitcheck_done` run.

## Reference guides

`app/dashboards` (purpose, KPI tiles, live data), `app/tables-forms` (tables, bulk actions, forms, settings), `app/charts` (form, marks, colour, accessibility), `app/states` (empty, loading, error, offline, permission).

## Sources

Impeccable (Apache-2.0); Hallmark, UI UX Pro Max, Taste Skill (MIT).
