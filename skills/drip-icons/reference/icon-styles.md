# Icon styles: ten builds and what makes each one itself

> Adapted from ronykax/skills `draw-icons` `references/styles.md` (Apache-2.0, https://github.com/ronykax/skills). Changes: rewritten in Drip's voice; the ten styles, their numbers and the weight fractions are kept; library-specific build advice made tool-neutral (plain code first, optional geometry libraries in a throwaway script); sheets are `art_sheet`. The licence text is in `reference/LICENSE-draw-icons`.

Use the entry the user named to fill the traits table in `icons/draw-icons` step 2. Each entry says what makes the style recognisable: a set in that style needs all of it, or it reads as something else. Names asked for together (a style, a variant, a weight, traits of a second style) combine trait by trait; where two set the same trait differently, ask which wins. A style that is not listed is described with the same traits, never replaced by the nearest entry.

Numbers are fractions of the canvas width `W`, measured at the display size each entry names. Smaller icons need relatively heavier lines and wider gaps, larger ones lighter. Tune by looking at sheets, then freeze the numbers for the whole set. "Live area" is how much of the canvas the drawing spans.

## Variants most styles come in

| Variant | Rule |
|---|---|
| Weights | One drawing, several thicknesses: thin 0.025W (a hairline, large sizes only), light 0.05W, regular 0.075W, semibold 0.1W. A heavier weight leaves less room inside shapes, so it cannot reuse a lighter weight's coordinates: re-space the details. |
| Duo | Two tones of one colour. The primary carries the outline or the part that names the object; the secondary (about 0.4 opacity) fills the body. The layers do not overlap: subtract one from the other. |
| Fill / solid | The body is one solid shape; details are cut out of it. The silhouette alone must read as the object. |

## The ten

### 1. Classic
Even strokes, round caps and joins, rounded corners (about 0.1W on large shapes, half that on small), true proportions, no ornament. Live area about 80%, at 20px. The neutral default for product UI; its whole character is consistency.
- Build: stroked paths, `fill="none"`, `stroke-linecap="round" stroke-linejoin="round"`. Solid: filled silhouettes, cut-outs at least 0.08W wide.
- **Sharp:** every corner square, caps butt or square, circles and arcs stay round. Acute mitre joins spike past the live area: keep angles at 45 degrees or wider, or bevel the tip by the same amount everywhere.
- **Duotone:** the primary is the part that names the object (the roof, the person, the lens) or the outline; the secondary is the body.
- Same everywhere: stroke width, the two corner radii, the cap style.

### 2. Jelly
Outlines built from superellipses, with parts that float apart. Where one part would meet another (a roof and its walls, a ring and the head inside it) the line stops short, leaving a gap about one stroke wide, so each part reads as its own piece. Regular weight (about 0.083W), round caps. Live area about 83%, at 24px.
- Build: squircle corners on every container (corner smoothing 0.6-0.8), never a plain radius.
- Duo: the body in the secondary tone. Fill: solid squircle shapes; the breaks become gaps between separate pieces.
- Same everywhere: the corner smoothing, the width of the breaks.

### 3. Slab
Rounded medium outlines (about 0.0625W) where the outer shape's bottom edge is twice as thick as every other line, reading as the depth of a physical button. Inner details keep the plain stroke. Live area about 94%, at 32px.
- Build: the outer shape moved straight down by one stroke width, minus the original, filled in the primary tone.
- Pressed: no depth, and the whole drawing moves down by the depth. Both come in duo (the outer shape's interior in the secondary tone).
- Same everywhere: the depth (one stroke width), always straight down.

### 4. Notdog
Inflated, slightly lumpy solid shapes with large radii and chubby proportions, broken into chunky pieces: eyes, a clapper, calendar rings and globe segments become separate pills (gap about 0.06W). Every piece has a glossy highlight: a thin cut (about 0.05W) set the same distance inside the edge. Live area about 94%, at 32px.
- The light comes from the top left: highlights run along the top and left of outer edges, and along the bottom right inside openings (a lens, a window), over a third to half of each contour.
- Build: solid silhouette; the highlight is a short stroke offset inward, turned to an outline and cut out. Duo: draw the highlight in the secondary tone instead of cutting.
- Same everywhere: light direction, highlight width and inset, how much of the contour it covers.

### 5. Chisel
Heavy carved strokes with 2:1 contrast: sides and bottom edges thick (about 0.17W), top edges thin (about 0.08W), curves tapering between. Open ends cut at an angle; outer top corners sharp; inner counters and bottom corners small and rounded. The walls are heavy enough that the inside holds one or two details. Live area about 100%, at 24px.
- Build: filled outlines, not strokes. Outline each edge at its own width, union, then cut the open ends with a rotated rectangle.
- Same everywhere: which edges are thick, the thick-to-thin ratio, the end-cut angle.

### 6. Etch
Each icon is one connected solid shape, like a part stamped from sheet metal: sharp outer corners, every detail a thin cut (about 0.06W) with rounded ends. Cuts may run in from an edge but never close a loop or cut the shape in two: rings are open C-shapes, a door is a slot from the bottom edge. Live area about 83%, at 24px.
- Build: the silhouette minus outlined cut strokes. Cut width is one constant, at least 1 display pixel.

### 7. Vellum
Flat filled shapes in two overlapping layers, like sheets of translucent paper; where they overlap a third, darkest value appears. No strokes; shapes simple and mostly sharp-cornered. Live area about 100%, at 24px.
- Build: both layers at the light tone (about 0.4 opacity). Draw the overlap as its own shape at full opacity (an intersection) instead of relying on stacked opacity, and subtract it from both layers so nothing stacks.
- Put the overlap on the part that names the object (a door, a lens, a face). The second layer often sticks out past the first. Interior detail is mostly the overlap itself.

### 8. Thumbprint
Two layers printed slightly out of register: a flat fill in the secondary tone (about 0.4) and thin primary lines (about 0.045W, round caps). Neither copies the other. The fill is the object's main mass; the lines draw the structure the fill leaves out: the roof over a house's walls, the mast and waves of a boat, the top arcs of a cloud whose fill is its lower half. Live area about 83%, at 24px.
- The fill is a clean geometric shape (rounded rectangle, circle, petals, folder), smooth, no wobble, no holes, corners rounded like the product's (about 0.12W on large shapes).
- The lines are long and structural, one to three features per icon, enough that the icon names its object at display size. Short ticks do not count.
- Misregistration is per part, not one shift for the whole drawing: lines start on the fill and run past it (the mountain out of its frame, the waves under a hull), and a line that follows an edge sits a little off it or overhangs its ends (0.03-0.06W).
- Build: the fill is one path at the secondary tone; the lines are one stroked path.
- Check: the fill alone reads as the silhouette, and the lines never trace the whole fill outline (that is duotone, not this style).
- Same everywhere: fill opacity and corner radius, line weight, overhang.

### 9. Whiteboard
Like a dry-erase marker on a board: semibold even strokes (about 0.1W), round caps, each line one quick pass. Live area about 85%, at 24px. Without the traits below it reads as a plain rounded set with a slight tremor.
- Lines are separate strokes, not one closed outline per shape. A box is two to four strokes; at some corners one runs past the other (about 0.05W), at others they meet loosely. Where a line ends against another (a T, a lid on a box) it often runs a little past.
- Shapes are visibly out of true: edges bow, boxes lean, circles are a little egg-shaped, mirrored parts are not quite equal. This large, slow distortion carries the style at small sizes, where fine wobble is lost.
- Small marks the marker adds: a shine on a lens or a ball, a short tick on a surface. Same marks, same place, on every icon that has such a surface.
- No doubled lines and no breaks in a stroke.
- Build: clean geometry with the overshoots and distortion drawn in, one path per stroke, then roughen with a seeded sketch-line step (single stroke, vertices preserved so overshoots stay put, bowing 1-2). Offsets are in canvas units, not relative: set the roughness so a line moves at most 0.02W. Output stroked paths with round caps.
- The outlines are not closed, so the fillable body is a separate shape (`icons/draw-icons` step 4).
- Same everywhere: overshoot length, wobble size, lean and bow, the seed.

### 10. Pixel
A coarse grid of square cells, no curves, no anti-aliasing, like 8-bit game graphics. Lines are one cell thick. The cell count must divide the display size or cells come out uneven: 10 cells at 20px, 12 at 24px, 16 at 32px (2px cells). Larger icons keep 12-16 cells and make each cell bigger: the coarseness is the style. Leave one cell free on each side; wide objects may use it. Measured at 24px.
- Build: `shape-rendering="crispEdges"`, the viewBox is the cell count, integer coordinates, horizontal and vertical runs only (rects or orthogonal paths, not strokes).
- Curves are stairs. Round a corner by leaving out the corner cell; a circle is a stepped octagon. Every step in one icon uses the same run lengths as the same curve in another.
- Small solid areas (a pupil, a lens) are fine; diagonals are one-cell steps.

## Picking one for a product

| The product feels | Start with |
|---|---|
| Neutral, dense, a tool | Classic (regular), or Sharp for a hard-edged UI |
| Friendly, rounded type and controls | Jelly, or Classic with larger radii |
| Tactile, button-like controls | Slab |
| Toy-like, glossy, consumer | Notdog |
| Editorial, heavy serif or grotesque | Chisel |
| Technical, industrial, stencil | Etch |
| Soft, layered, translucent surfaces | Vellum |
| Print, zine, risograph, offbeat | Thumbprint |
| Sketchy, workshop, whiteboard tool | Whiteboard |
| Retro, game, nostalgia | Pixel |
