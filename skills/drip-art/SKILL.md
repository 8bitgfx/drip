---
name: drip-art
description: Vector and company illustration drawn in code as clean SVG - team scenes, spot art, hero illustrations, empty states, editorial and brand art in a named style family (flat geometric, cut paper, swirl line-art, risograph, Matisse cut-outs, isometric, mid-century, editorial portrait). Use when the user wants an illustration, vector art, a scene, spot art or corporate art, or says their illustrations look generic. Part of Drip.
user-invocable: false
disable-model-invocation: true
---

# Vector art (Drip)

Applies to illustration drawn as SVG; art tasks run in `drip_start` mode `art` (`/drip:art`). Call `drip_guide art` for the full loop; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.) Drawn icon sets are a different job: `drip_guide icons/draw-icons`.

## Rules you must not break
1. One style family per piece and per set, picked from `art/styles` by the Muse and the brief. Never blend two families.
2. Look at 3 references of the family first (`refs_search` with the family words), and take shapes and rules from them in your own words. Never trace or copy a named artist's work.
3. Three thumbnail concepts (300x200, composition only) on one `art_sheet` before any full piece; you pick the strongest (the user can switch).
4. Build in code: a seeded Node script (`art/src/<name>.mjs`) writes the SVG. Geometry is computed from numbers; never write out remembered path data.
5. Shared parts live in `art/src/kit.mjs` (palette, figure builder, props, rhythm); every variant of the set imports it.
6. Layers are named groups, in this order: `bg`, `rhythm` (swirls, dots), `ground`, `props`, `figures`, `fg`.
7. The palette is fixed up front and written in `ART.md` (hex values, stroke widths, figure proportions). Flat families: no gradients, no filters, no outlines on fills.
8. Strokes use at most 3 widths. No `<text>`, no `<image>`, no `<mask>` or `<clipPath>`, no stroke-width in CSS.
9. Figures are built from primitives to the proportions in `art/figures`: small head, long limbs, hands on the props.
10. Every piece passes `art_lint` with no errors, then is judged on `art_sheet` at full size, at 25% and on light and dark. If it fails at 25%, the shapes are too small or too many.
11. One idea per piece (a sentence says it), one ground line, one area of calm. Empty space is part of the drawing.
12. The set (hero, two spots, an empty state) reuses the same palette, figures and props. The user chooses (the critic sees the sheet first, only when the critic is on (`/drip:settings`) or the user asks).

## Tools
- `art_sheet`: contact sheet of SVGs (sizes, light and dark). Thumbnails, full-size judging, icon sizes.
- `art_lint`: viewBox, no text or raster, unique ids, colour count, stroke widths, filters, gradients, slivers.
- `art_export`: SVGO when installed, then WebP and PNG at 1x and 2x.
- Also: `refs_search`, `refs_view`, `palette_check`, `critic_prepare`, `critic_record`.

## Read deeper when
| Situation | Call |
|---|---|
| A calligram poster or spot: the word drawn inside its object | `calligram_draft`, then `drip_guide logo/calligram` |
| Choosing the family; each family's palette, shapes, strokes, figures, texture and never-list | `drip_guide art/styles` |
| Building people from primitives: proportions, poses, hands, hair | `drip_guide art/figures` |
| Swirl lines, dot grids, rhythm, a continuous stroke | `drip_guide art/swirls` |
| Composition: format, focal point, scale, calm, the ground, a set | `drip_guide art/composition` |
| A working generator for a style-1 team scene, to copy the method | `drip_guide art/worked-example` |
