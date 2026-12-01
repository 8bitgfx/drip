# Swirls, dot grids and rhythm

Line work is the music under the scene. In family 1 it is thin, grey and unhurried; in swirl line-art (family 3) it is the drawing itself. Either way it is computed, not scribbled: a handful of parameters give a curve with an even rhythm, and the seed moves it.

## The loop (trochoid) swirl

A line that travels left to right while it turns in circles draws loops, like a cursive "e" run: a trochoid.

For t from 0 to 1, with `loops` turns, travel `length`, loop radius `r` and an overall `tilt`:

- theta = t * loops * 2 * pi
- x = length * t + r * sin(theta)
- y = -0.9 * r * cos(theta) + 0.9 * r + 0.6 * r * sin(2 * pi * t)  (the last term adds a slow wave so the line also rises and falls)
- rotate (x, y) by `tilt` around the start, then translate to the start point.

Loops appear when r * loops * 2 * pi is larger than length. For `length` 440, `loops` 3, `r` 38 the loops are open and elegant; raise r and they tangle. Sample 12 points per loop and join them with Catmull-Rom curves turned into cubic Beziers (control point offsets of (next - previous) / 6). The result is a smooth path of about 40 segments, under 2 KB.

| Parameter | Hero (1200 wide) | Spot (400 wide) |
|---|---|---|
| length | 300-480 | 120-180 |
| loops | 2-3 | 2 |
| radius | 26-40 | 10-16 |
| tilt | -0.15 to 0.15 rad | same |
| stroke | 2 px grey (family 1); 4-5 px ink (family 3) | 1.5 px |

## The spiral swirl

For a curl that winds in or out: angle a = a0 + t * turns * 2 * pi, radius r = r0 + (r1 - r0) * t, x = cx + r * cos(a), y = cy + 0.78 * r * sin(a) (squash the circle to 0.78 so it feels hand-made), plus a linear drift (dx, dy) * t so it travels. One or two turns, not four: a tight spiral is a snail.

## Placing the line work

- Two or three swirls per hero, never five: one in the upper third passing behind the focal prop, one at the lower right behind the last figure, one small one near the ground. They differ in length and loop count.
- Swirls pass **behind** props and figures (the `rhythm` layer is under them) and may be cut by them. They never cross a face and never end exactly on a shape's edge (end 12 px short, or 40 px beyond).
- Colour: family 1 uses the one neutral grey. Never a saturated colour: line work is a texture.
- Seed the start point and `tilt`; keep `length` and `loops` in the table's ranges. Three seeds should give three clearly different but related skies.

## Dot grids

A grid of circles of radius 2.2 on a 24 px pitch. Use 7 to 9 columns by 4 to 5 rows: a rectangle about 190 x 100 px. One grid near the top left or top right, one behind the lower figure on the opposite side. Dots are the same grey as the swirls, never a second colour. Never a full-canvas grid: it becomes wallpaper. A variation: radii that ramp from 2.6 down to 1.2 over the columns read as a fade without a gradient.

## Continuous stroke drawing (family 3)

When the line is the drawing:

1. Write the subject as a list of anchor points in order (a face: forehead, brow, nose, lip, chin, jaw, ear, hairline, back to the start). A hand is eight anchors; a bird, six.
2. Run a Catmull-Rom through the anchors so the stroke is one smooth path. Where the path should loop (a curl of hair, a wing tip), insert a trochoid loop of 1 to 1.5 turns and radius 6-12 px.
3. Keep one stroke width, round caps, round joins, no fill on the line. Aim for one path under 1 KB for a spot and under 4 KB for a hero.
4. Put two or three flat blobs behind it, 8-24 px off where the subject sits, so colour and line are off-register by design.

## Other rhythm devices (one per piece)

- **Stripes:** 5-7 parallel lines at an even pitch (14 px). To shape them to a prop, draw the stripes over the prop's bounding box and then paint the ground-coloured shapes that frame the prop on top; do not use a clip.
- **Rings:** concentric circles at a pitch of 10 px behind a half-disc, 3 or 4 rings, 2 px grey.
- **Ticks:** short 2 px lines at even angular spacing around a circle (a sun), 16-24 of them.

## Never

- More than three swirls or two dot grids per piece.
- A different stroke width on each swirl.
- Hand-typed jittered coordinates: use the seeded generator, so the set can be redrawn.
- Swirls that outline a shape, run along an edge or form a frame.
- A swirl in the brand colour in family 1.
