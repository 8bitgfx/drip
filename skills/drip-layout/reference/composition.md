# Composition: pages and sections

Decide what each section must show, then pick the arrangement that shows it best (a comparison is a table, a product a big picture). The template look comes from picking "hero, features, testimonials, CTA" first. Hero and section anatomy: `drip_guide landing/heroes`, `drip_guide landing/sections`.

## Plan the page as a list

One line per section before building ("Hero: Split 5/7, headline + one line + Start free, editor screenshot big"). Check: one idea and real content each? Do the headings alone read as a story? Six to nine sections for a full landing page; never pad.

## Section compositions

| Composition | Shape | Use for | Rules |
|---|---|---|---|
| **Split** | text beside a visual (5/7, 4/8, 6/6) | claim and proof | centred on each other within ~60px; visual 440px+ tall; same side throughout, vary the ratio |
| **Showcase** | head block, then one visual across the container (16:9 to 21:9) | the product, a hero photo | 560px+ tall; at most two smaller visuals beneath (8+4 or 7+5) |
| **Grid** | 3-4 items across (or 2x2) | products, plans, people, rooms | each has a real image, large figure or strong title; equal heights; 240px+ tall |
| **Bento** | 4-6 tiles in mixed spans (8+4 over 4+4+4) | several distinct capabilities | one lead tile, two+ with real visuals, rows 280-360px; no empty decorative tiles |
| **Rows** | 3-6 full-width rows parted by hairlines | features, FAQ, index, timeline | title left, detail right; 72-120px per row |
| **Table** | real table, full width | comparisons, specs | horizontal rules only, tabular numbers |
| **Steps** | 3-4 stages in a real `<ol>` | a process | true sequences only |
| **Statement** | one sentence set large across 8-10 columns | mission, quote, pivot | once per page; 2-3 lines |
| **Pinned** | sticky visual on one side, 3-4 panels scrolling past | explaining a product in steps | unpins under 1024px |
| **Switcher** | one area, 2-5 states behind a segmented control | month/year plans, lunch/dinner menu | every state real; first visible without script |
| **Rail** | horizontal row past the container edge | issues, episodes, products | 5+ items, next one cut by the edge, keyboard scrollable, scroll snap |
| **Index** | dense list with facts in columns | projects, releases | 6-20 rows, lead row larger |

Under 1024px every composition stacks in reading order: head block then body; a split's visual after its text; grids go 2-up then 1-up; a rail stays a rail.

## Rhythm and variety

- Never the same composition twice in a row; no zigzag (keep the visual on one side, vary the ratio).
- Heavy, then light: a dense section then a calm one (statement, showcase).
- Every screenful at 1440x900 holds something big enough to look at; a heading and a line alone want a bigger visual, a statement, or a merge.

## Anatomy rules

- **Head block:** heading on the left edge, at most one line under it, 16-24px between, 32-64px to content. Centred only above a symmetric body.
- **The body fills the width:** the widest row spans about 10 of 12 columns. Short text alone beside empty space is a hole: pair it with a visual or make it a statement.
- **Lists** under 3 or over 8 items want another composition (a statement for 1-2; rows, table or index for 9+).
- No eyebrow labels or "01 / 02 / 03" unless the content is a real sequence.

App screens have no heroes or sections: layout is regions (`drip_guide layout/density`).
