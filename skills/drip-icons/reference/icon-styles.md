# Icon styles: ten builds and what makes each one itself

> Adapted from ronykax/skills `draw-icons` `references/styles.md` (Apache-2.0, https://github.com/ronykax/skills). Changes: rewritten in Drip's voice; the ten styles, their numbers and the weight fractions are kept; library-specific build advice made tool-neutral (plain code first, optional geometry libraries in a throwaway script); sheets are `art_sheet`. The licence text is in `reference/LICENSE-draw-icons`.

Use the named entry to fill the traits table in `icons/draw-icons` step 2. A set needs every listed trait or it reads as another style. Names asked together combine trait by trait; ask which wins on conflict.

Numbers are fractions of canvas width `W` at the named display size; smaller icons need heavier lines and wider gaps. "Live area" is how much of the canvas the drawing spans.

## Variants

| Variant | Rule |
|---|---|
| Weights | Thin 0.025W (large only), light 0.05W, regular 0.075W, semibold 0.1W. Heavier weights re-space details; never reuse lighter coordinates. |
| Duo | Primary carries the outline or naming part; secondary (~0.4 opacity) fills the body. Layers never overlap: subtract. |
| Fill / solid | Body is one solid shape with details cut out; the silhouette alone must read. |

## The ten

### 1. Classic

Even strokes, round caps and joins, corners ~0.1W large / half small, true proportions, no ornament. Live ~80% at 20px. Build: stroked paths, `fill="none"`; solid: filled silhouettes, cut-outs at least 0.08W. **Sharp:** square corners, butt caps, arcs stay round. Constant: stroke width, two radii, cap.
### 2. Jelly

Superellipse outlines, parts float apart: where parts meet the line stops short, gap ~one stroke. Regular ~0.083W, round caps. Live ~83% at 24px. Squircle corners on every container (smoothing 0.6-0.8), never a plain radius. Constant: smoothing, break width.
### 3. Slab

Rounded medium outlines (~0.0625W); the outer shape's bottom edge is twice as thick, like a button's depth; inner details plain. Live ~94% at 32px. Build: outer shape moved straight down one stroke width, minus the original. Constant: depth, always straight down.
### 4. Notdog

Inflated, slightly lumpy solid shapes, big radii, chubby proportions, broken into chunky pieces (gap ~0.06W). Each piece has a glossy highlight: a thin cut (~0.05W) at constant inset. Live ~94% at 32px. Light from top left, highlights covering a third to half of each contour. Constant: light direction, highlight width, inset, coverage.
### 5. Chisel

Heavy carved strokes, 2:1 contrast: sides and bottoms ~0.17W, tops ~0.08W, curves tapering. Open ends cut at an angle; outer top corners sharp; inner counters and bottom corners small and round. Live ~100% at 24px. Build: filled outlines, each edge at its width, union, end cuts with a rotated rectangle. Constant: which edges are thick, ratio, cut angle.
### 6. Etch

One connected solid shape per icon, like stamped sheet metal: sharp outer corners, every detail a thin cut (~0.06W) with round ends. Cuts may run in from an edge but never close a loop or split the shape (rings are open C-shapes). Live ~83% at 24px. Build: silhouette minus outlined cut strokes; one cut width, at least 1 display pixel.
### 7. Vellum

Flat filled shapes in two overlapping layers like translucent paper; the overlap is a third, darkest value. No strokes, mostly sharp. Live ~100% at 24px. Build: both layers at ~0.4; draw the overlap as its own full-opacity intersection and subtract it from both layers.
### 8. Thumbprint

Two layers printed out of register: flat fill in secondary (~0.4) plus thin primary lines (~0.045W, round caps). The fill is the object's main mass; lines draw structure the fill leaves out (roof over walls, mast and waves). Live ~83% at 24px. Fill: clean shape, no holes. Lines: long, structural, one to three per icon. Lines run past the fill or sit slightly off (0.03-0.06W); they never trace the whole fill outline (that is duotone). Constant: fill opacity, radius, line weight, overhang.
### 9. Whiteboard

Dry-erase marker: semibold even strokes (~0.1W), round caps, one quick pass per line. Live ~85% at 24px. Separate strokes, not closed outlines: a box is two to four strokes, some corners overshoot (~0.05W), others meet loosely. Shapes visibly out of true: bowed edges, leaning boxes, egg-shaped circles. No doubled lines. Build: clean geometry with overshoots drawn in, one path per stroke, roughened by a seeded sketch-line step (vertices preserved, max line shift 0.02W). The fillable body is a separate shape (`icons/draw-icons`). Constant: overshoot, wobble, lean, bow, seed.
### 10. Pixel

Coarse grid of square cells, no curves, no anti-aliasing; lines one cell thick. Cell count divides display size: 10 cells at 20px, 12 at 24px, 16 at 32px. Build: `shape-rendering="crispEdges"`, viewBox is the cell count, integer coordinates, horizontal and vertical runs only. Curves are stairs: round a corner by dropping the corner cell; a circle is a stepped octagon; same curve, same run lengths everywhere.

## Picking one

| Product feels | Start with |
|---|---|
| Neutral, dense, a tool | Classic regular; Sharp for hard-edged UI |
| Friendly, rounded | Jelly, or Classic with larger radii |
| Tactile buttons | Slab |
| Toy-like, glossy, consumer | Notdog |
| Editorial, heavy serif or grotesque | Chisel |
| Technical, industrial, stencil | Etch |
| Soft, layered, translucent | Vellum |
| Print, zine, risograph | Thumbprint |
| Sketchy, whiteboard tool | Whiteboard |
| Retro, game | Pixel |
