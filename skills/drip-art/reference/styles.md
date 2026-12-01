# The eight style families

Pick one family per piece and per set; the Muse and the brief choose it. A family is a bundle of rules that only work together: palette, shapes, strokes, figures, texture. Each entry gives them in Drip's own words as construction rules, never as a copy of anyone's work, and ends with a never-list. `art_lint` takes the family id in `family:` (shown after each name) and applies its colour maximum.

Units: `U` is the head diameter of a figure, `W` is the canvas width. Canvas default 1200x800. All numbers are starting points: draw, look at `art_sheet`, then freeze them in `ART.md`.

| # | Family (lint id) | Colours | Mood | Use for |
|---|---|---|---|---|
| 1 | Flat geometric scene (`flat-geometric`) | 5-6 + white + grey | warm, human, modern SaaS | team and About scenes, empty states, onboarding |
| 2 | Cut paper / Bass (`cut-paper`) | 3 + paper | bold, poster | covers, campaigns, a single big idea |
| 3 | Swirl line-art (`swirl-line`) | ink + 2-3 blobs | fluid, calm, fintech and health | heroes, section dividers, backgrounds |
| 4 | Risograph (`risograph`) | 2-3 spot inks + paper | printed, indie, editorial | zines, events, culture, creative tools |
| 5 | Matisse cut-outs (`matisse`) | 4 saturated + ground | joyful, organic | brand worlds, education, food, kids |
| 6 | Isometric object scene (`isometric`) | one palette, 3 tones | technical, explanatory | product and infrastructure diagrams |
| 7 | Mid-century (`mid-century`) | limited warm palette | friendly, retro, craft | consumer brands, editorial spots, home, travel |
| 8 | Editorial portrait (`editorial`) | 2 + ground | serious, quiet, human | features, profiles, essays |

## 1. Flat geometric scene (`flat-geometric`)

The scene on a white ground: figures with small heads and long limbs hold or lean on big plain shapes; thin grey swirls and a dot grid fill the air; one ground line carries everything. Nothing is outlined, nothing is shaded.

- **Palette rule.** White ground. Five or six flat colours: a warm yellow, a coral or orange, a cobalt or deep blue, a teal, a pink, and a near-black ink. One neutral grey (about 25% ink on white) for line work and dots. Eight values in all; `art_lint` allows nine. Assign by role: ink for legs, hair, the ground line; blue for the largest prop; yellow for the most hopeful shape; coral for the sharpest shape. Jumpers come from the warm and teal colours; never a jumper in the colour of the prop behind it.
- **Shape vocabulary.** Half-disc, arch, triangle, circle, square. Plus one square with a "liquid" pattern (bands of two or three palette colours separated by sine curves that tile the square exactly). Props are big: the biggest is 8-10 U across, the smallest 2-3 U. Arch width = 5.5 U; arch height = 10 U; half-disc radius = 4 U; triangle base = 5 U and height = 7 U; ball radius = 1.3 U; liquid square side = 5.5 U.
- **Stroke rule.** Two widths only. Limbs: 0.5 U, round caps and joins, drawn as one stroked path per limb. Hairline: 2 px for swirls and the ground line. Fills carry no outline.
- **Figure proportions.** Total height 9.5 U: head 1, neck 0.3, torso 3 (shoulder to hip), legs 5.0 to the hip (two bones of 2.7 so the knee bends), arms two bones of 2.1 (the hand ends near the knee when hanging). Torso is a trapezoid, shoulders 1.9 U wide, hips 1.5 U. Hair is a half-disc, a half-disc plus a bun circle, or a half-disc plus a hanging rounded bar. Eyes: two dots of 1.9 px. Hands: a circle of 0.3 U radius in the skin colour, placed on the prop's edge.
- **Texture.** None, except the dot grid (circles of 2.2 px on a 24 px pitch) and the swirls.
- **Rhythm.** Two or three looping swirls, one or two dot grids, partly behind props. They fill the empty areas and lead the eye to the focal group; they never cross a face.
- **Never.** Gradients, outlines on filled shapes, shadows, more than two stroke widths, faces with mouths and brows, a prop the same colour as the figure holding it, hands floating beside the prop, swirls in a saturated colour, a floor made from a filled rectangle (use the ground line).

## 2. Cut paper / Bass (`cut-paper`)

One idea cut out of three flat colours, as if torn and pasted. The negative space is the figure: a shape you can only see because the shapes around it stop.

- **Palette rule.** Three colours plus the paper: one dark (ink or the deepest brand colour), one loud (red, orange or yellow), one support. The paper is warm off-white (never pure white) or one of the three. No fourth colour, ever.
- **Shape vocabulary.** Big, blunt shapes with straight and slightly curved edges: wedge, bar, disc, a hand-cut curve. Shapes overlap and the overlap stays flat; the figure is revealed by leaving gaps, or by a paper-coloured shape on a dark one. One shape is huge (35-50% of the canvas).
- **Stroke rule.** No strokes. Everything is filled paths.
- **Figure proportions.** Abstracted to 3-5 shapes: a head disc (1 U), a torso wedge, limbs as bars of 0.6 U. Exaggerate one proportion (a giant hand at 3 U, a tiny head at 0.6 U). Faces: none.
- **Texture.** Rough edges made by code: take each straight edge, subdivide it every 6-10 px and push each point by a seeded random offset of up to 1.2 px along the normal; keep the corners sharp. The same seed gives the same cut. Optional: a second, offset paper layer at 1-2 px, the same colour, for thickness (no blur).
- **Never.** More than three colours, smooth vector edges, gradients and shadows, a clip art silhouette, a border or frame, text, a thin outline.

## 3. Swirl line-art (`swirl-line`)

A single continuous stroke of constant width draws the subject: a face, a hand, a bird, a landscape. A few flat colour blobs sit behind it, shifted off-register. The line loops where it wants to move.

- **Palette rule.** Ink for the line (near-black or the brand's darkest colour). Two or three flat colours for the blobs, each used once and large. The ground is white or a very light tint of one blob colour.
- **Shape vocabulary.** One path as long as you can make it, built from smooth curves: arcs, S-curves, spirals, a loop where the line crosses itself. Blobs are plain organic shapes (a rounded square, a circle, a half-moon), not outlines of the subject.
- **Stroke rule.** One width for the whole drawing: 0.4% of W for a hero (4-5 px on 1200), 2 px for a spot. Round caps and joins. The line never changes thickness, never tapers.
- **Figure proportions.** Gesture over anatomy: the head is 1 U, the body is two or three long sweeps. Hands and faces are implied by two or three marks.
- **Texture.** None. Blobs sit 8-24 px off the line's path, never inside the same silhouette.
- **Rhythm.** The loops are the motion. Space loops at an even distance and let them grow or shrink steadily; see `art/swirls` for a trochoid construction.
- **Never.** Variable stroke width, a closed outline around every shape, filling the line's loops with colour, many separate short strokes, gradients, a second line weight.

## 4. Risograph (`risograph`)

Two or three spot inks printed one over the other on paper, with grain and a slight misregistration. Overlaps make new colours.

- **Palette rule.** Pick spot inks that overprint well: for example fluorescent pink, a teal or blue, and yellow. Paper is warm off-white (#f4efe6 range). Overlaps use `mix-blend-mode: multiply` (the family's colour count is the inks, not the overlaps).
- **Shape vocabulary.** Flat shapes and chunky halftone-like fields (dots on a grid, lines); a figure in two inks, one for the body and one for the shadow side shifted by 3-5 px.
- **Stroke rule.** Mostly none. If used, one chunky width (4 px at 1200).
- **Figure proportions.** Simplified, like flat geometric figures but with fewer limbs defined: 8.5-9 U tall, big hands, a one-ink face.
- **Texture.** The one family allowed a filter: a grain overlay built from `feTurbulence` at low opacity (0.08-0.14), applied once over the whole artwork. Misregistration: each ink layer offset by 1-2 px, in different directions. Halftone: a dot grid whose radius follows a linear ramp, built as circles in code.
- **Never.** More than three inks, gradients (use halftone), a clean digital look with no grain, a drop shadow, outlines in black over everything, the grain filter on text or small icons.

## 5. Matisse cut-outs (`matisse`)

Organic leaf, wave and star shapes in four saturated colours, arranged freely on a calm ground, in the spirit of painted-paper cut-outs. Figures, when present, are abstract.

- **Palette rule.** Four saturated colours (for example a deep blue, a tomato red, a yellow, a green) plus a ground of white or pale cream and one ink for tiny details. Colours repeat; shapes of the same colour cluster.
- **Shape vocabulary.** Leaf (two arcs meeting at points), seaweed (a trunk with rounded lobes), star (6-8 irregular points), wave (a band with rounded notches), blob. Each shape is built from a few arcs with a seeded irregularity of up to 8% on radii; no two repeat exactly, but they are clearly siblings.
- **Stroke rule.** None. Everything is a filled shape.
- **Figure proportions.** An abstract figure: a head disc of 1 U, a torso leaf of 3 U, arms and legs as wave-edged leaves; one pose of open arms or a leap. No face.
- **Texture.** None, or a faint paper tone on the ground (one flat colour only).
- **Never.** Straight geometric edges everywhere, gradients, shapes with outlines, perfect symmetry, more than four colours, tiny details, text.

## 6. Isometric object scene (`isometric`)

A small world built on a 30-degree grid: a desk, a server rack, a city block, a pipeline. Each object is a few boxes and cylinders; each face has its own tone of one hue.

- **Palette rule.** A palette of 3-4 hues, each with 3 tones (light for the top face, mid for the left, dark for the right). One light direction for the whole scene. Ground and background are a pale tint. A fourth tone only for tiny highlights.
- **Shape vocabulary.** Boxes, slabs, cylinders, cones, stairs, flat discs. Everything lines up on the grid: x axis goes down-right at 30 degrees, y axis down-left at 30 degrees, z goes up. Projection: screen x = (a - b) * cos30 * s; screen y = (a + b) * sin30 * s - z * s.
- **Stroke rule.** No strokes on faces. Optional single hairline (1.5 px) in the dark tone of a hue for a fine detail.
- **Figure proportions.** Small, built from boxes and a sphere head: 6 grid units tall relative to a 10-unit desk; no faces.
- **Texture.** None. A grid of faint lines on the ground at 6% ink is permitted as one `rhythm` group.
- **Never.** Perspective cheats, shadows going in two directions, outlines, gradient lighting, more than 4 hues, objects that miss the grid by a pixel, text on screens (use blocks of tone).

## 7. Mid-century (`mid-century`)

Geometric animals, plants and objects with confident flat shapes and a printed, slightly textured fill, in a limited warm palette.

- **Palette rule.** Five to six muted warm colours: mustard, burnt orange, olive or sage, teal, deep brown or ink, cream ground. One accent at a time; the rest sit within 2 steps of each other in saturation.
- **Shape vocabulary.** Animals as circles, ellipses and triangles with a single curved line for a back; leaves as lens shapes; trees as stacked discs or a triangle on a bar; mountains as overlapping triangles; the sun as a circle with a ring. Shapes overlap with a small offset (misprint look): a darker shape shifted 3 px from its fill.
- **Stroke rule.** One bold width (3-4 px at 1200) for legs, stems and whiskers; fills carry no outline.
- **Figure proportions.** People: stylised, 7.5 U tall, a head of 1 U with a slightly tilted oval, simple clothing shapes, tapering legs; no faces or only a dash. Animals: body 3 U, head 1 U.
- **Texture.** A grain made from real tiny specks: 150-300 circles of 0.6-1.2 px in a slightly darker tone of the fill, seeded, only on large fills; or a line-hatch of 1.5 px lines on a 6 px pitch. Never a filter.
- **Never.** Gradients, glossy highlights, photographic detail, a cold palette, strict symmetry, outlines on everything, neon colours, perfect registration.

## 8. Editorial portrait (`editorial`)

A figure defined by shapes of light and shadow in two colours on a ground, the way a poster artist suggests a face with negative space.

- **Palette rule.** Two colours plus the ground: a dark (ink or deep blue) and one warm light (tan, coral, yellow). The ground is a third flat colour (cream or white). The dark is for shadow shapes; the warm one for the lit plane.
- **Shape vocabulary.** A handful of large shapes with confident curves: the shadow shape across half a face, a ring of hair, the sweep of a shoulder. Edges are clean; shapes may be hard-edged parallelograms for cloth folds. The face is a negative shape: the ground colour shows where light hits.
- **Stroke rule.** No strokes, or one 2 px hairline for a single detail (a strand of hair, a ring).
- **Figure proportions.** Realistic: head 1 U (about 150 px tall for a 1200-wide cover); shoulders 2.3 U; eyes at the vertical middle of the head; the cut of the shape matters more than detail. Three to five light-and-shadow shapes in all.
- **Texture.** None. One optional halftone patch of 8-12 dots in a row for a cheek or a shadow.
- **Never.** A third colour, gradients, soft shading, a likeness of a real person without permission, tiny facial features, a thin outline of the whole face, decoration.
