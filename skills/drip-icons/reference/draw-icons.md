# Drawing an icon set (the draw-icons method)

> Adapted from ronykax/skills `draw-icons` (Apache-2.0, https://github.com/ronykax/skills). Changes: rewritten and shortened in Drip's voice; Drip's tool names (`art_sheet`, `art_lint`, `icons_search`) replace the original's npm `scripts/sheet.mjs`; wording specific to one coding agent removed; the Drip loop (candidates in the real UI, the critic) added; the style catalogue moved to `icons/icon-styles`. The licence text is in `reference/LICENSE-draw-icons`.

A set holds together when every icon follows the same construction rules, and belongs to its product when those rules come from the product's own look. Find the rules, write them once, apply every rule to every icon, judge by side-by-side renders. Draw a set when the user asks, the Book says so, or no library fits. For chrome use a library (`drip_guide icons`).

## 1. List the icons
- The request's named icons are the list; if it names only a style, draw the icons the product shows now (imports, `.svg` files, icon fonts, emoji standing in). One entry per object, with where and what size.
- Brand logos stay out; keep official marks.
- Show the user the list and count before drawing a full set.

## 2. Find the style
`ICONS.md` at the project root is the spec (step 8).

| You have | Do |
|---|---|
| `ICONS.md` | It wins; render 3-5 icons to verify; if they differ, ask which is right |
| Project's own `.svg` icons, no `ICONS.md` | Render 3-5; take viewBox, stroke widths, radii, opacities, cut-out method from the files |
| A named style | Start from `icons/icon-styles`; several names combine trait by trait, ask which wins on conflicts |
| A mood ("playful", "premium") | Turn it into trait values; if it could mean clearly different looks, show candidates |
| A style different from existing icons | That is a redraw of all; confirm first |

**Fit the style to the product** (read CSS and tokens): line weight like the label stems; corners like the buttons; geometric type wants geometric icons; one-accent UI wants one tone.

The request wins over style numbers; the product sets the rest. Settle one rule per trait and write it in `ICONS.md`: canvas (viewBox, live area, snap grid); view (straight on, or one projection); construction (stroked, filled, both, pixel cells); weight; ends and corners; line quality (exact or hand-drawn); tones and layers; surface; negative space; detail and proportion; modifiers (badge size, corner, gap cut around it); signature.

## 3. Size
Draw for the size shown. Find it in code (CSS, Tailwind, `size` props); else ask where icons appear. Never ask about viewBoxes.
- Beside text an icon is 1.1-1.5x the font size. Alone in a box it spans a quarter to a third of the short side; under a sixth looks lost.
- **One unit is one display pixel** at the common size: shown at N px, `viewBox="0 0 N N"`. Pixel styles: one unit is one cell.
- Smaller: fewer parts, heavier relative lines, wider gaps. Every gap and cut-out is at least 1 display pixel at the smallest size (1.5 where room).
- Sizes 1.5x apart or more get their own drawings. Never strip a style so one drawing survives 16px.

## 4. Draw in code
- One SVG per icon, named for the object (`house.svg`), not the feature. Colour is `currentColor` only; a second tone is `currentColor` at an opacity.
- **Fillable body:** draw the body outline as one closed path; `<svg>` has `fill="none"`; the body path has no `fill` attribute; every other element sets its own. In hand-drawn styles draw the fill as its own closed shape behind the strokes with `stroke="none"`.
- **Metaphor:** the object, not the action (gear, magnifier). Product-specific: a known object plus a modifier.
- **Shared parts first** (document, person, badge, plus): copy exact coordinates; a modifier sits in the same corner at the same size.
- **Compute geometry; never recall path data.** Remembered library paths are copies of licensed icons.
- **Optical size:** circles slightly larger than squares, points past the live area, asymmetric shapes centred by mass.
- Apply every trait in the same amount. If one icon looks off, redraw within the rules (more live area, drop a part, other metaphor); never give it its own canvas or weight. A rule change means confirm, redraw all, update `ICONS.md`.
- **Code for what you would approximate:** one function (geometry in, SVG out), plain Node, coordinates rounded to one decimal, recorded as the pipeline in `ICONS.md`. A throwaway script may use a geometry library from a temp folder, never the user's project.

## 5. Look
You cannot judge an icon from source. Render a sheet:

```
art_sheet({ files: ["icons/house.svg", "icons/user.svg"], sizes: [16, 24, 32], fill: true })
```

Rows show each size on light and dark; up to 24 icons per sheet. Then `art_lint` each file. Check:
- Can you name each icon at display size without its file name?
- Same size and darkness as neighbours?
- Every step-2 trait present and equal? Gaps open, edges crisp, no slivers?
- Fill on: only the body fills and the icon still reads.

Fix and re-sheet only failures. Every icon is sheeted before reporting.

## 6. Show the user
For a new style, show 3-4 icons per candidate in a static HTML copy of the real UI, recommend one, draw the rest after the pick. Icons added to an existing set need no preview.

## 7. Put them in the product
- Replace what the icons stand in for, keeping classes, states and sizes.
- Inline the SVG so `currentColor` works (in `<img>` it draws black).
- Icon-only buttons get `aria-label`; icons beside text `aria-hidden="true"`. Solid twin for states that swap to solid.

## 8. Keep `ICONS.md`
A later session starts from `ICONS.md` alone. Write it before the full set; update on every rule change. Record what SVGs do not show: origin, rules (each step-2 trait in viewBox units), pipeline code, sizes, shared-part geometry, decisions a later session might "fix", 2-3 neighbour icons.

## Gotchas
- `<mask>`, `<clipPath>`, `<pattern>`, `<filter>` and gradient ids collide when inlined twice. Use compound paths with `fill-rule="evenodd"`; `art_lint` warns.
- Overlapping shapes at partial opacity darken the overlap; subtract.
- Never override `stroke-width` in CSS or props.
- Hand-drawn: clean geometry first, then roughen with a seeded generator.
