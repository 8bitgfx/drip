# Responsive layout

Every screen works from 320px to 1920px, with mouse, finger, keyboard and at 200% zoom. Layout changes are structural; sizes change smoothly where it helps. Build narrow first.

## Breakpoints

Use the project's. For a new one, Tailwind v4 defaults in `rem`:

| Name | Width | What usually changes |
|---|---|---|
| (base) | 0-639px | one column, stacked splits, full-width form buttons, bottom sheets |
| `md` | 48rem / 768px | splits side by side if both halves fit, 8 columns |
| `lg` | 64rem / 1024px | persistent sidebar, 12 columns, nav links visible |

Add a breakpoint where the *content* breaks, not for a device. One direction project-wide: `min-width`. Test widths: 320, 375, 390, 414, 768, 820, 1024, 1280, 1440, 1920 (`fitcheck_shot` covers phone and desktop).

## Fluid vs discrete

| Thing | How it changes |
|---|---|
| Display and section-head type | fluid `clamp()` with a rem term (`drip_guide type/scales`) |
| Body text | fixed 16-18px, never fluid |
| Section padding, big gaps, gutters | fluid `clamp()` |
| Columns, sidebars, nav pattern | breakpoints |
| Component internals tied to their own width | container queries |
| Hover vs touch | `@media (hover: hover)`, never width |

`clamp()` values (375px to 1440px): section padding 64 to 144 `clamp(4rem, 2.24rem + 7.51vw, 9rem)`; 48 to 96 `clamp(3rem, 1.94rem + 4.51vw, 6rem)`; gutter 16 to 64 `clamp(1rem, 4vw, 4rem)`; heading block to content 32 to 64 `clamp(2rem, 1.3rem + 3vw, 4rem)`.

## Container queries and intrinsic grids

```css
.card-list { container-type: inline-size; }
@container (min-width: 36rem) { .card { display: grid; grid-template-columns: 12rem 1fr; gap: 1.5rem; } }
.cards { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr)); }
```

Tailwind v4: `@container` on the parent, `@md:grid-cols-2` on the child. `auto-fill` keeps widths steady with few items, `auto-fit` stretches them.

## Phone patterns

- Stacking order = reading order = DOM order (a split's text before its visual).
- Navigation: 4-5 top items as a bottom tab bar in apps; on sites a menu button opening a full-height sheet, the primary action visible beside it. Sidebars and filters collapse into a sheet under 1024px.
- Buttons full width in forms and sheets. Touch targets 44x44px minimum (48 Android), 8px apart; extend small icons' hit area with padding.
- Inputs 16px font (smaller makes iOS zoom), 44-48px tall.
- Safe areas: pad fixed bars by `env(safe-area-inset-bottom)`; fixed bottom bars reserve their height at the content's end.
- No hover-only interactions; never disable zoom.

## Tables on small screens

| Situation | Pattern |
|---|---|
| Compare across columns | horizontal scroll in a wrapper, first column sticky, edge-fade hint |
| Read one row at a time | restack each row as a card of label/value pairs |
| Many columns, few matter | hide secondary columns under 768px; details in the row's detail view |

The row-naming column and the action column stay visible.

## Overflow traps

Sideways scroll at 320px usually comes from: a fixed width (`w-[600px]`, an image without `max-width: 100%`); a long word, URL or code token (`overflow-wrap: anywhere`, `min-width: 0` on the flex or grid child); `minmax(300px, 1fr)` (use `minmax(min(100%, 300px), 1fr)`); `100vw` widths; negative margins or translated elements (`overflow-x: clip` on the section, not `hidden`, which breaks `position: sticky`).

## Checklist

- [ ] Mobile-first `min-width` queries in rem; no horizontal scroll at 320px; reading order on phones = DOM order.
- [ ] `svh`/`dvh` for full-height areas; no `100vw`; works at 200% zoom.
- [ ] Sidebars, filters and tables have a phone pattern; touch targets 44px, inputs 16px, safe areas respected.
