# App: tables, forms and settings

A good table scans in one pass: aligned columns, quiet rules, the row's name always in view, actions where the eye already is. A good form asks only what it needs, says what to type, catches mistakes kindly, and never throws input away.

## Data tables

### Columns
- **Alignment:** text left; numbers and money right with `tabular-nums`; dates left in one format; status left with a word.
- **Headers:** sentence case, `nowrap`, units in the header ("Amount (EUR)"), no uppercase tracking.
- **The first column names the row** and links to the record; sticky left on narrow screens. Order: identity, status, compared values, dates, actions.
- **Widths:** fixed tracks for status, dates, numbers; the name column flexes; truncated text shows in full on hover, focus and in the detail view. Empty cells: a muted em dash.

### Rows
| Density | Height | Padding |
|---|---|---|
| Compact | 32px | 6px / 8px |
| Default | 40-44px | 10px / 12px |
| Comfortable | 52-56px | 14px / 16px |

- Horizontal rules only (1px, 6-10% ink), no zebra. Hover a faint fill; selected a low-strength accent plus left marker.
- **Row actions:** the commonest inline on the right, the rest in `⋯`; shown on hover and focus, always on touch. Row click opens the record; checkboxes and inline controls stop propagation.

### Sort, filter, search
- **Sort:** click the header; arrow and `aria-sort`; second click reverses; default stated.
- **Filters:** a Filter button adding removable chips ("Status is Open x"); "Clear all" at two or more. **Search** debounced 200-300ms, query shown in the empty result. All in the URL.

### Selection and bulk actions
- Checkbox column left; header checkbox selects the visible page, then offers "Select all 1,284". A bulk bar: "3 selected · Assign · Export · Delete · Clear". Destructive bulk actions state the count ("Delete 3 invoices").

### Volume, editing, phones
| Rows | Approach |
|---|---|
| < 100 | Render all; client-side sort and filter |
| 100 - 10,000 | Server pagination (25/50/100) with total, or virtualised scroll |
| Feeds, logs | Infinite scroll with "Jump to latest"; position kept on Back |

- Virtualise past ~200 rendered rows; `components_find` for a headless table (TanStack Table).
- **Inline edit** for single, frequently changed values: Enter saves, Esc cancels. Multi-field edits open a pane or page.
- **Phones:** restack each row as a labelled block (name as title, 2-4 key fields), or pin the first column and scroll inside the table only. Never shrink to 10px.

## Forms

### Structure
- **One column.** Two fields share a row only when they are one thing (first/last name, city/postcode, start/end date).
- **Label above** (4-8px gap); helper below on a line that reserves its height; the error replaces the helper. Width hints at length, not 720px for all.
- **Group** with fieldset headings. Mark the minority: "(optional)" if most are required.
- **Primary action** labelled with the result ("Create project", not "Submit"); Cancel quiet.

### Inputs
- Correct `type`, `inputmode`, `autocomplete`. Placeholder shows a format ("ana@company.com"), never the label.
- Native select for 6-15 options, combobox beyond, radios or segmented for 2-5. Date pickers accept typing; never block paste; support password managers and passkeys.

### Validation
- Validate on blur once something is entered; after an error, re-check on every input. Empty required fields report on submit, not on tab-past.
- Copy names the field and the fix: "Enter a date after the start date", not "Invalid input". `aria-invalid="true"` and `aria-describedby`; never colour alone.
- Failed submit: focus an error summary linking to each field, or the first invalid field. **Keep everything typed** (except secrets).

### Submit
- Enabled at rest; disabled only in flight (spinner, width fixed). Success shows the result, not a toast alone; failure an inline error with Retry. Warn on navigation only when dirty.

## Settings pages

- **Navigation:** a left list of groups past 5; tabs for 2-5; each a URL.
- **Rows:** label and description left (max ~50ch), control right, 16-24px between rows.
- **Saving:** instant toggles show inline "Saved"; text fields and groups get a Save per section or a sticky bar when dirty ("You have unsaved changes · Discard · Save").
- **Danger zone last**, separated: each action described ("Delete this workspace and all its projects. This cannot be undone."), danger button, confirm dialog with type-the-name. Read-only users see values as text.

## Destructive and reversible actions

| Action | Pattern |
|---|---|
| Archive, move, remove from list, mark done | Do it now, toast with Undo for 5-10s |
| Permanent delete, delete account, revoke all keys | Confirm dialog naming object and consequence, type-to-confirm for the biggest, danger button labelled with the action ("Delete workspace") |

## Slop

| Tell | Fix |
|---|---|
| Uppercase tracked table heads; centred numbers | Sentence case; right-aligned, tabular |
| Placeholder as the only label; red border with no message | Visible label; message saying what to do |
| "Are you sure?" Yes/No | Undo, or a confirm naming the action on its button |
