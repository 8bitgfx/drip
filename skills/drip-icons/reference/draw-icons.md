# Drawing an icon set (the draw-icons method)

> Adapted from ronykax/skills `draw-icons` (Apache-2.0, https://github.com/ronykax/skills). Changes: rewritten and shortened in Drip's voice; Drip's tool names (`art_sheet`, `art_lint`, `icons_search`) replace the original's npm `scripts/sheet.mjs`; wording specific to one coding agent removed; the Drip loop (candidates in the real UI, the critic) added; the style catalogue moved to `icons/icon-styles`. The licence text is in `reference/LICENSE-draw-icons`.

A set holds together when every icon follows the same construction rules. It belongs to its product when those rules come from the product's own look. The job: find the rules, write them down once, apply every rule to every icon, and judge by looking at renders side by side. Choose a drawn set when the user asks for one, when the Book says so, or when no library fits the product's look. For chrome, use a library (`drip_guide icons`).

## 1. List the icons

- If the request names the icons, that is the list. If it names only a style, draw the icons the product shows now.
- Find them: imports from icon packages, icon components, `.svg` files, icon fonts, and emoji or characters standing in for icons.
- One entry per object, with where it is used and at what size. Icons that show the same object are one entry.
- Brand logos (a GitHub mark, a payment network) stay out. Keep the official marks; a redrawn logo reads as fake.
- Where a library glyph fitted its meaning badly, propose a better object (step 4).
- Show the user the list and its count before drawing a full set.

## 2. Find the style

`ICONS.md` at the project root is the spec (step 8). Read it first, render 3-5 of the icons it describes, and check they match. If they do not, tell the user what differs and ask which is right.

| You have | Do this |
|---|---|
| `ICONS.md` | It wins. Verify it against renders. |
| No `ICONS.md`, but the project's own `.svg` or inline icons | Read 3-5 and render them. Take numbers from the files: viewBox, stroke widths, radii, opacities, how cut-outs are made. Icons from an installed library count only if the user wants to match them. |
| Nothing yet, a named style | Start from its entry in `icons/icon-styles`. Several names together combine trait by trait; ask which wins where two disagree. |
| Nothing yet, a mood ("playful", "premium") | A mood says how it should feel, not how it is built. Turn it into trait values that fit the product; when it could mean clearly different looks, show them as candidates. |
| A style different from the icons already there | That is a redraw of every icon. Say so and confirm first. |

**Fit the style to the product.** Whatever the request leaves open comes from the UI the icons sit in. Read values from the CSS and tokens, not from screenshots.

- Weight: line about as thick as the stems of the labels beside it. Heavier type, heavier icons.
- Corners: a sharp UI gets sharp icons; otherwise round keyshapes by about the same share of their size as buttons and cards round theirs.
- Shapes: geometric type (true circles, even strokes) wants geometric icons; humanist or rounded type wants softer curves and round ends.
- Tone and depth: a flat UI with one accent wants one-tone icons; a UI built on layers and tinted panels can carry a second tone or a depth edge.
- Detail: tight toolbars and tables take fewer parts than roomy pages.

A style entry's numbers are a start. What the request names wins; the product sets the rest. Before drawing, settle one rule for each trait and write it in `ICONS.md`:

| Trait | Settle |
|---|---|
| Canvas | the viewBox, the live area inside it, the grid points snap to |
| View | straight on, or one projection for the whole set (isometric, three-quarter) at one angle |
| Construction | stroked paths, filled shapes, both, or cells on a pixel grid |
| Weight | line or wall thickness; uniform, or swelling and tapering |
| Ends and corners | caps (round, flat, angle-cut); corners (sharp, radius, squircle, chamfer); outer against inner |
| Line quality | exact, or hand-drawn: wobble, overshoot, breaks, doubled lines, and how much of each |
| Tones and layers | one colour; or a second tone at an opacity, translucent layers, a shape behind, highlights, a depth edge |
| Surface | plain, or a texture (grain, halftone, hatching) drawn as real dots and lines |
| Negative space | how details are made: drawn lines, cut-outs, gaps between pieces |
| Detail and proportion | parts per icon; true proportions or exaggerated |
| Modifiers | the badge added to a base icon (plus, check, cross, dot): size, corner, the gap cut around it |
| Signature | what every icon has (a highlight on the same side, a blob behind, one ornament) |

## 3. Size

Draw for the size the icons are shown at.

- Find it in the code (CSS or Tailwind sizes, `size` props, the icons they replace). If the code does not say, ask where the icons appear (dense toolbar, settings list, feature grid, empty state) and work the size out from the answer. Never ask the user about viewBoxes.
- Check the size against its space. Beside text an icon is about 1.1-1.5 times the font size. Alone in a box (a tile, a card), it spans a quarter to a third of the box's short side; under a sixth looks lost. If a size does not fit, propose one, show it in the preview, and change it only after the user agrees.
- **One unit is one display pixel** at the size most icons are shown: shown at N px means `viewBox="0 0 N N"`. Edges then land on pixels. Pixel styles are the exception: one unit is one cell.
- Smaller icons: fewer parts, heavier lines relative to the canvas, wider gaps. Larger icons carry more detail and the style's ornaments.
- Every gap and cut-out is at least 1 display pixel at the smallest size shown, 1.5 where there is room. Thinner fills in.
- Sizes 1.5 times apart or more get their own drawings, each with one canvas, weight and live area for every icon drawn at it. Do not strip a style down so one drawing survives 16px.

## 4. Draw in code

- One SVG per icon, named after the object it shows (`house.svg`), not the feature it stands for (`dashboard.svg`).
- Colour is `currentColor` only. A second tone is `currentColor` at an opacity, unless the project themes it with a CSS variable.
- **Make the body fillable** so the product can fill it for a selected state with a CSS `fill`: draw the body's outline as one closed path; the `<svg>` sets `fill="none"`; the body path has no `fill` attribute (it inherits); every other element sets its own (`fill="none"` on lines, `currentColor` on solid parts). An icon with no body (an arrow, a cross) has nothing to fill. Skip this in styles whose body is already filled, and in hand-drawn styles where lines cross at corners; there, draw the fill as its own closed shape behind the strokes with `stroke="none"`.
- **Metaphor:** show the object, not the action, with the convention people already know (gear for settings, magnifier for search). For something specific to the product, combine a known object with a modifier.
- **Shared parts first** (document, person, badge, plus). Copy their exact coordinates into every icon that uses them. A modifier sits in the same corner at the same size on every icon, with its gap cut out of the base.
- **Compute geometry; never recall path data.** Path data remembered from a library is a copy of a licensed icon and carries that library's style. Lay each icon out from the set's canvas, grid and keyshapes.
- **Optical size:** circles a little larger than squares, points past the live area, asymmetric shapes centred by mass.
- Apply every trait to every icon in the same amount. If one icon looks too small, light or heavy beside its neighbours, redraw it within the rules (fill more of the live area, a bigger keyshape, drop a part, another metaphor). Never give one icon its own canvas, weight or live area. Changing a rule changes the whole set: confirm, redraw all, update `ICONS.md`.
- **Use code for what you would approximate.** Put the steps every icon goes through in one function (geometry in, SVG out); that function becomes the pipeline in `ICONS.md`. Plain Node is enough: a small script that builds circles, rounded rects and arcs from numbers, rounds coordinates to one decimal, and writes the files. Where you need boolean cut-outs, stroke-to-outline, hand-drawn roughening or squircle corners, a throwaway script may use a geometry library (a path-boolean library, a sketch-line library, a squircle-path helper) installed in a temp folder, never in the user's project.

## 5. Look

You cannot judge an icon from source. Render a sheet:

```
art_sheet({ files: ["icons/house.svg", "icons/user.svg", ...], sizes: [16, 24, 32], fill: true })
```

Sizes above 4 are pixels. Each row shows the icon at each size on light and dark; `fill: true` turns the body fill on. A sheet holds up to 24 icons: put related icons together (the arrows, the documents) with 2-3 of the icons they sit next to. Then `art_lint` each file. Check:

- Can you name each icon at display size without reading its file name?
- Does each look as big and as dark as its neighbours? A heavy blob has too much detail or too-thick parts; a bigger one overshoots the live area.
- Is every trait from step 2 present, and equal to the neighbours'?
- Are gaps open, cut-outs clean, edges crisp, no slivers?
- In solid styles, does the silhouette alone read as the object?
- With the fill on, does only the body fill, and does the icon still read? Details inside the body vanish when it fills in the line colour; if the product fills that way, those icons need a solid twin (step 7).
- On the dark ground, do second tones and highlights still separate?

Fix and re-sheet until nothing fails; the next sheet needs only the icons that failed, beside the same neighbours. Every icon goes on a sheet before you report it. An icon made by mirroring or rotating one you already looked at needs no sheet of its own.

## 6. Show the user

For a new style, or when choosing between metaphors, show the options in the real UI: a static HTML page that copies the piece of UI the icons go into (its markup, CSS, real labels), icons inline, candidates side by side. Draw 3-4 icons that differ (round, square, detailed, product-specific) for each candidate, recommend one, and draw the rest only after the user picks. A few icons added to an existing set need no preview.

The candidates are the choices the request left open. When the request named the style down to its traits, they are variations on the rest (corner radius, live area, amount of detail), not other styles. When it named a mood, they are the different looks the mood could mean.

## 7. Put them in the product

- Replace what the icons stand in for, where the user meant. Keep classes, states and sizes (except sizes the user agreed to change).
- Inline the SVG (a component or markup) so `currentColor` works; in an `<img>` it draws black. If the bundler cannot import SVGs as components, add its standard loader and say so.
- Icon-only buttons get an `aria-label`; icons beside text get `aria-hidden="true"`.
- If a state swaps to a solid icon (the selected tab), draw the solid twin in the same style.

## 8. Keep `ICONS.md`

A later session starts from `ICONS.md` at the project root and nothing else, so it must hold every rule needed to draw the next icon. Write it right before drawing the full set; update it whenever a rule changes. Record only what the SVG files and the code do not show:

- **Origin:** a sentence on the style: what the request named, what was taken from the product's UI.
- **Rules:** each trait from step 2 as values in viewBox units (canvas, live area, keyshapes, optical centre, weight, caps, corners, tones, minimum gaps, modifier size and corner, signature).
- **Pipeline:** the code that turns one icon's geometry into its final SVG: imports, constants, the function.
- **Sizes:** where icons are shown, the canvas and weight for each size with its own drawings, the size gaps were tested at, any size changed from the product's, with the reason.
- **Shared parts:** their source geometry, when the files hold only the result.
- **Stepped curves** (pixel styles): the run lengths of each curve in use, by size.
- **Decisions:** each choice a later session might "fix" without knowing why, with the reason.
- **Neighbours:** 2-3 icons to render new ones beside.

Leave out what can be read elsewhere or derived: single icons' details, ratios, import code, colour classes, and process steps. Write values and reasons, not instructions.

## Gotchas

- `<mask>`, `<clipPath>`, `<pattern>`, `<filter>` and gradient ids repeat when an icon is inlined twice, and break when the first copy is hidden. Cut out with compound paths and `fill-rule="evenodd"`; make textures from real dots and lines. `art_lint` warns on these.
- Overlapping shapes at partial opacity show a darker overlap. Subtract one from the other unless the style is built on that overlap.
- Stroke widths scale with the viewBox. Never override `stroke-width` in CSS or props; the gaps were drawn for the width in the file.
- Hand-drawn styles: draw clean geometry first, then roughen it in code with a seeded generator. Hand-typed jitter drifts from icon to icon.
- Letters and numbers inside icons do not translate and blur small. Avoid them unless the concept is the letter.
