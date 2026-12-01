# Density: product UI, apps and dashboards

Density in product UI is a feature: more information per screen, consistent positions so hand and eye learn it. Small consistent spacing, strong alignment, quiet chrome, one primary action per view.

## Choose a density

| Level | Use | Body | Control | Table row | Panel padding | Group gap |
|---|---|---|---|---|---|---|
| Comfortable | consumer apps, onboarding, settings, phones | 16px | 40-48px | 52-56px | 24px | 32-48px |
| Default | most SaaS, admin, CRMs | 14-15px | 36-40px | 44-48px | 16-24px | 24-32px |
| Compact | data tools, trading, IDEs | 13-14px | 28-32px | 32-36px | 12-16px | 16-24px |

One level per product, written in DESIGN.md; a compact toggle is a `[data-density="compact"]` token override. Compact never goes below 12px text or removes focus rings; touch layouts keep 44px targets.

## The app shell

| Region | Size | Notes |
|---|---|---|
| Top bar | 48-64px | workspace, search or command palette, account |
| Sidebar | 220-280px, collapsed 56-64px | 5-9 items before grouping; a sheet under 1024px |
| Content | fluid, padded 24-32px (16 phones) | prose inside 65-75ch |
| Detail panel | 320-420px | beside the list on wide screens; sheet or new view on narrow |
| Toolbar | 40-48px | filters, view switches, primary action on the right |

One navigation pattern per level (sidebar, top tabs or bottom bar). Regions stay in the same place on every screen. Under 1024px the sidebar becomes a sheet or a bottom tab bar (3-5 destinations).

## Spacing inside product UI

Icon and label 6-8px; label and input 4-8px; form fields 16-24px; field groups 32-48px; toolbar items 8px (16-24px between tool groups); dashboard cards 16-24px; page title to content 24-32px.

## Tables

- **Rows** per density table, cell padding 12-16px horizontal. Horizontal hairlines only; zebra only for very wide dense rows (2-3% tint).
- **Header:** sentence case, muted or 500 weight, sticky, never wraps.
- **Alignment:** text left, numbers right with `tabular-nums`, one date format, status as dot plus word. First column names the row; row actions on hover and reachable by keyboard. Tables may exceed 75ch.
- **States:** loading as skeleton rows; empty as a message that offers the first action; errors inline with retry.
- **Selection:** 40-48px checkbox column, selected row tinted, a bulk-action bar replaces the toolbar.

## Forms

- One column; two only for genuinely paired short fields (first/last name). Labels above, always visible; 14px label, 16px input on phones. Input height equals button height in a row (40px default).
- Errors under the field, linked by `aria-describedby`; width hints length; max form width 560-640px. Primary button last, left-aligned with fields (right in dialogs). Long settings pages: heading left (1/3), fields right (2/3).

## Dashboards

- Start from the user's questions: two to four key numbers, then charts and tables that explain them, above the fold.
- 12 columns, 16-24px gaps, equal-height rows; wide charts span 8, side lists 4.
- Stat cards: muted label above the number (24-30px, tabular), change below with arrow and word ("+12% vs last week"), no decorative icon; a sparkline only if it adds something.
- Never placeholder charts, fake data or decorative progress rings.

## Checklist

- [ ] One density level; shell regions fixed across screens; one nav pattern per level.
- [ ] Tables: hairlines, right-aligned tabular numbers, sticky header, skeleton loading, useful empty state.
- [ ] Forms one column, labels above, errors under fields.
