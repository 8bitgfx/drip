# Layout and spacing

A good layout makes the reading order obvious before anyone reads a word: blur the screen and you can still point to the most important thing, the second, and the groups. Related things sit close, unrelated far apart, no box needed. Edges line up from nav to footer. Spacing comes from one scale: tight inside groups, generous between, biggest between sections. Structure fits the content (a list looks like a list, a comparison like a table). It holds from 320px to 1920px without a sideways scroll.

This guide owns grid, edges, rhythm, spacing, density, responsive and composition. Hero, section anatomy, pricing: `drip_guide landing`.

## The procedure

1. **Name the job of the screen:** sell (landing), operate (app), read (docs), play. It sets density (`drip_guide layout/density` for product UI).
2. **Write the reading order:** primary, secondary, groups. For a page: each section with its one idea and content.
3. **Pick the structure per section from its content** (`drip_guide layout/composition`); never the same composition twice in a row.
4. **Set the frame:** container width, gutters, columns, gap, section spacing, as tokens if missing.
5. **Sketch narrow first:** 375px, one column, reading order = DOM order; then what changes at 768 and 1024 (`drip_guide layout/responsive`).
6. **Space with the scale** (`drip_guide layout/spacing`): inside groups 4-12px, between related groups 16-32px, between sections 64-160px. Use `gap`.
7. **Align:** everything on the container edge or a column line; left edges of nav, headings, body, cards and footer form one or two vertical lines.
8. **Check the fold** at 1440x900 and 390x844: headline, one line and main action visible; nothing half-cut that looks broken (`drip_guide landing/heroes`).
9. **Squint and screenshot:** `fitcheck_shot` at phone and desktop; check hierarchy, heading-only sections, dead space.
10. **Stress it:** longest real headline, empty state, 3 items vs 30, 200% zoom, strings 30-40% longer (German).

On a tweak: keep the page's container, grid and scale.

## The craft

### The spacing scale

Base 4px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`--space-1` to `--space-10`; uses in `drip_guide layout/spacing`). Tailwind v4: `p-1` to `p-32` on the default 4px unit; do not define `--spacing-*` names.

- **Do** make the gap between groups at least twice the gap inside them (8px inside a field, 24px between fields; 24px between cards, 96px between sections) and put 1.5-2x more space above a heading than below.
- **Don't** use one value for everything (24px everywhere groups nothing), or reach for off-scale values to "make it fit"; change structure or content.

### Grids and containers

| Thing | Value |
|---|---|
| Content container | `max-width: 1200-1280px` (75-80rem), centred |
| Wide container (galleries, dashboards) | 1440px, or full width with gutters |
| Prose | `max-width: 65ch` even in a wide layout |
| Side gutters | `padding-inline: clamp(1rem, 4vw, 4rem)` (16px phone, 32-64px desktop) |
| Columns | 4 phone, 8 tablet, 12 desktop |
| Column gap | 16px phone, 24px desktop (32px airy); row gap in card grids equal or larger |

- The outer element owns background and vertical padding; an inner container owns width and `padding-inline`, so full-bleed bands keep the same content edges.
- Avoid orphans (7 items in 3 columns): change the count or columns.

```css
.section { padding-block: clamp(4rem, 2.24rem + 7.51vw, 9rem); }   /* 64px at 375 to 144px at 1440 */
.container { width: 100%; max-width: 80rem; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 4rem); }
.grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1.5rem; }
```

### Hierarchy and alignment

- **Squint test:** one dominant element, one secondary, clear groups. A grey band of equal weight needs a bigger heading or visual, more group space, or fewer things. One primary per view: one filled button, one biggest heading, one lead visual.
- **Left-aligned by default.** Centre only short symmetric things: a one-line poster hero, a pricing head over three tiers, an empty state.
- **Two edges:** the container's left edge and at most one more (the split line), the same split ratio on every split. 5/7 or 4/8 looks intentional; alternating image left/right every section (zigzag) looks templated.

### Rhythm between sections

- Sections part by space or a full-width background change, not rules and shadows. Space matches the mass it frames: 96px after a light section, 144px before a big one.
- A dense section (grid, table) is followed by a calm one (statement, large visual). A section that is only a heading and a paragraph is unfinished: add content, set it as a statement, or merge it.
- Marketing sections sit 96-160px apart; product UI panels 16-24px padding with 32-48px between groups.
- Fold: `min-height: 100svh`, never `100vh`; never slice a card or window so it looks broken.

### Cards

Padding 24px (16 dense, 32 roomy): optional full-bleed media at a fixed aspect, 16px, title, 4-8px, muted meta, 12px, body (2-3 lines), actions pushed down with `mt-auto`. Keep internal spacing smaller than the gap between cards; equal height per row; one card recipe per page (border *or* shadow, one radius, one padding); concentric radius for inset media. Don't nest cards or card a list: hairline rows scan faster.

## Slop for this craft

Master list: `rules/slop-tells`. Layout-specific:

| Tell | Fix |
|---|---|
| Everything centred; paragraphs spanning 1200px | Left edge; `max-width: 65ch` |
| Same 24px gap everywhere; off-scale values (13, 22, 37px) | Tight inside, 2x+ between groups, the 4px scale |
| Cards inside cards, borders around every group | Proximity, hairlines, tinted wells |
| Zigzag image/text; same composition three times in a row | One side, varied ratios, other compositions |
| `h-screen` hero that jumps on mobile; horizontal scroll on a phone | `min-h-svh`; find the fixed width |

## Done when

- [ ] All spacing is on the 4px scale; groups separated by at least 2x their inner spacing.
- [ ] One container width and gutter from nav to footer; left edges line up; body text max 65ch.
- [ ] Each section has real content with mass; no two neighbours share a composition; squint test passes.
- [ ] Headline, one line and main action visible at 1440x900 and 390x844.
- [ ] No horizontal scroll at 320px; checked at 375, 768, 1024, 1440, 1920 with `fitcheck_shot`.
- [ ] Touch targets 44px; no cards in cards.

## Reference files

`layout/responsive` (breakpoints, fluid sizing, phone patterns), `layout/composition` (section compositions, rhythm), `layout/density` (product UI shells, tables, forms, dashboards), `layout/spacing` (the scale, proximity, optical padding).

## Sources

Impeccable (Apache-2.0); Hallmark, Taste Skill, Make Interfaces Feel Better, UI UX Pro Max (MIT); Anthropic frontend-design.
