# Colour harmonies

A harmony is a rule for choosing hues that belong together. It tells you the angles; it does not tell you the areas. Every harmony below only works when the areas are uneven (see `drip_guide color/proportion`) and when value does the hierarchy (see `drip_guide color`). All maths is on the OKLCH hue angle H (0-360, wrap around). Keep lightness and chroma chosen per role, not copied from the base.

## How to use this file

1. Fix the base hue H from the brand or the product's world.
2. Pick the harmony from the mood table.
3. Compute the other hues with the offsets, then build a ramp for each with `palette_generate` (or by hand: same H, L stepping 97 to 16, chroma easing down at both ends).
4. Give the base the dominant job, the second hue the accent job, the third (if any) a signal job.
5. Check pairs with `palette_check`.

| Mood | Harmony |
|---|---|
| Quiet, serious, expert | monochrome |
| Natural, warm, human | analogous |
| Bold, sporty, confident | complementary |
| Distinct but easy | split-complementary |
| Playful, editorial, youthful | triadic |

## Monochrome

One hue, many values. Offsets: none. Vary L from 97 to 16 and C from 0.01 to 0.16.

- **Use** tools, finance, legal, medical, brand systems that must feel calm.
- **Risk** flat and forgettable; all depth must come from value and type. Add one neutral warm or cool tint for contrast.
- Example, base H 255 (blue): ground `oklch(0.975 0.01 255)`, surface `oklch(0.94 0.02 255)`, text `oklch(0.22 0.04 255)`, accent `oklch(0.55 0.19 255)`.
- **Bad** all mid-blues at L 50-60 with no light or dark anchor. **Good** a 97 ground, a 22 ink, one 55 accent.

## Analogous

Neighbours on the wheel: H-30, H, H+30 (up to 60 each way for a wider sweep).

- **Use** nature, food, travel, wellness, anything that should feel like one mood.
- **Risk** neighbours of similar value blur together; keep a clear L gap of 20+ between role pairs.
- Example, base H 55 (orange): ground `oklch(0.97 0.015 85)` (cream-yellow, H+30), surface `oklch(0.94 0.03 70)`, ink `oklch(0.24 0.04 40)` (rust, H-15), accent `oklch(0.62 0.17 55)`.
- **Bad** three saturated analogous fills at equal size. **Good** one hue as ground, its neighbour as ink, the base as the accent.

## Complementary

Opposites: H and H+180.

- **Use** sport, entertainment, products that want tension, posters.
- **Risk** at equal areas the pair vibrates and strains the eye. One side must be tiny (5-10%), and the large side should be low chroma.
- Example, base H 255 (blue) and H 75 (amber): ground `oklch(0.2 0.03 255)`, surface `oklch(0.26 0.035 255)`, text `oklch(0.95 0.01 255)`, accent `oklch(0.8 0.16 75)`.
- **Bad** a blue hero with an orange section of the same size. **Good** a deep blue page with amber only on the button and the key figure.

## Split-complementary

The base plus the two hues beside its opposite: H, H+150, H+210.

- **Use** when you want contrast without the harshness of a straight complement.
- **Risk** two accent hues compete. Give one the primary action and use the other once, as a signal or an illustration colour.
- Example, base H 20 (red-coral), H+150 = 170 (teal), H+210 = 230 (blue): ground `oklch(0.98 0.008 20)`, ink `oklch(0.22 0.02 20)`, accent `oklch(0.6 0.2 20)`, secondary `oklch(0.62 0.1 200)` for charts and links.
- **Bad** coral and both teals each on buttons. **Good** coral on the action, teal only in the data.

## Triadic

Three hues 120 apart: H, H+120, H+240.

- **Use** playful, children's, editorial and illustrated work with a strong layout.
- **Risk** garish. One hue leads at 60%+, the second has a 10-30% role, the third appears once. Cut chroma on the supporting two to 0.08-0.12.
- Example, base H 265 (indigo-blue), 25 (red), 145 (green): ground `oklch(0.97 0.01 265)`, ink `oklch(0.22 0.05 265)`, accent `oklch(0.6 0.2 25)`, signal `oklch(0.7 0.14 145)`.
- **Bad** red, blue, green boxes of equal size. **Good** a blue page, a red button, a small green "success".

## Worked palette: 60/30/10 end to end

Product: a bicycle workshop booking site. Harmony: split-complementary on a warm base.

| Role | OKLCH | Share |
|---|---|---|
| Ground (dominant) | `oklch(0.975 0.012 80)` warm paper | 60% |
| Surface and ink (secondary) | `oklch(0.93 0.02 80)`, `oklch(0.24 0.03 60)` | 30% |
| Accent | `oklch(0.6 0.2 30)` red-orange | 7% |
| Signal | `oklch(0.58 0.11 200)` teal (links, success) | 3% |

Ink L 24 against ground L 97.5 is 73 points apart, so it reads in greyscale; the accent at L 60 sits 37 below the ground and 36 above the ink, so it is clear of both.

## Slop tells

| Tell | Fix |
|---|---|
| Rainbow of every hue at the same chroma | pick one harmony; one hue leads |
| Complement pair at equal areas | one side at 5-10% |
| Harmony chosen by the wheel, not the subject | derive the base hue from the product's own material or place |
| Neighbouring hues with no value gap | 20+ points of L between roles |

Check by looking: `craft/too-many-hues` fires over 3 hue families above 2% each.

## Harmony in one table

| Harmony | Hue maths (from base H) | Use | Risk |
|---|---|---|---|
| Monochrome | one hue, L and C vary | calm, serious, tools | flat without a value range |
| Analogous | H, H+30, H-30 | warm, natural, brand-led | neighbours too close in value |
| Complementary | H, H+180 | punchy; a tiny accent on a big ground | vibrates at equal areas |
| Split-complementary | H, H+150, H+210 | an accent easier to live with than a straight pair | needs a value gap |
| Triadic | H, H+120, H+240 | playful, editorial, kids | garish; one must lead |

Worked palettes in OKLCH: `drip_guide color/harmonies`.
