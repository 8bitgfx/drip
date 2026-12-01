# Composition

A strong piece is decided before the first detail: where the eye lands, how big the biggest shape is, where it rests. These rules come first, on the three thumbnails; the construction follows.

## Format

| Use | Canvas | Notes |
|---|---|---|
| Hero | 1200 x 800 (3:2) or 1600 x 900 (16:9) | the group fills the middle 70% of the width; the ground line at 80% of the height |
| Spot | 800 x 600 (4:3) or 600 x 600 | one figure and one prop, or two figures and a shape; `U` = 40 |
| Empty state | 600 x 400 | one figure, one prop, plenty of white; at most one swirl |
| Card thumb | 400 x 300 | the focal shape alone, bigger than you think |
| Avatar or badge | 160 x 160 | one primitive, or head and shoulders, 2 colours |

Draw each size as its own composition: a spot is not a shrunken hero. Always set the viewBox, never only width and height.

## One focal point

The eye lands on the highest contrast and the biggest shape. Decide it: for a team scene it is the overhead half-disc or the prop being passed. Everything else is quieter: lower contrast, smaller, pushed toward the edge.

- Put the focal shape on a third line (x at 1/3 or 2/3 of the width), not dead centre.
- The most saturated colour is used once, large, on the focal shape. Secondary colours repeat; ink is for legs and the ground line.
- Lines lead to it: a figure's reach, a swirl's tilt, the point of the triangle.

## Groups, not rows

Three figures should not stand in a line at equal gaps. Make two groups of different sizes (two figures close, one apart), overlap a prop with a figure to make depth, and leave one gap bigger than the others. Odd numbers (3, 5) read as a team; even numbers read as pairs.

## Scale

Use three size steps and nothing in between: large (the arch, the half-disc, 8-10 U), medium (figures: 9.5 U tall but narrow), small (dots, a ball, 0.3-1.5 U). The 25% test: at a quarter size the large and medium must still be clear. The small things may vanish; that is fine, because they are rhythm.

## Calm

Aim for 40-60% of the canvas empty. Put the calm where the page will set its text: a hero beside a headline needs the empty side next to the text. Never fill the corners: a dot grid and a swirl are enough. If the piece looks busy, remove one prop before shrinking anything.

## The ground

One horizontal line (2 px, ink or grey), spanning about 90% of the width, at the same y for every piece in a set, with round caps. Everything stands on it: foot caps touch it, prop bases sit on it. It has no shadow and no floor shape below it. Foreground details (a coral dot, a yellow dot, a plant) may sit just below it in `fg`, three at most.

## Layers (z-order) and what goes where

| Layer id | Holds | Why |
|---|---|---|
| `bg` | the ground colour rect, or a calm colour block | one shape |
| `rhythm` | swirls, dot grids | under everything |
| `ground` | the ground line | between the rhythm and the scene |
| `props` | the big shapes the figures hold or stand beside | behind the hands |
| `figures` | one `<g id="figure-a">` per person | hands drawn over props |
| `fg` | anything that passes in front of a figure (a leaf, a foreground dot) | last |

## Colour on the page

Judge the art on the ground it will live on (`art_sheet` shows light and dark), not only on white. Check the contrast of the ink on the lightest colour. If the page is on a brand colour, redraw the `bg` and the swirl grey, not the figures. A flat scene on a dark ground wants the ink swapped for a light colour in legs and hair: define two tokens (`ink`, `ground`) in the kit so one flag recolours the set.

## The set

A hero, two spots and an empty state share: palette, `U`, the figure builder, the prop shapes, the ground y and the hairline width. They differ in: seed, which props, how many figures, the format. Put the set on one `art_sheet` side by side: if one piece looks like another family, the parts have drifted; fix the kit, not the piece.

## Thumbnails (step 4 of the loop)

Three 300 x 200 sketches, composition only: masses as flat rectangles and circles in three tones (ink, mid, light), no detail on figures. Vary the idea: for example (1) one big prop and a small group, (2) a long row passing a shape from hand to hand, (3) one figure and a huge shape. Name each in a line. The user picks on the sheet; combine nothing.
