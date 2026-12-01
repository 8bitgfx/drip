# Colour proportion: 60/30/10 and its variants

Proportion is how much of the page each colour role covers. It decides the mood faster than hue does: the same two colours at 90/10 feel calm and at 50/50 feel loud. Plan it before you build and measure it after.

## The three roles

| Role | What it is | Typical content |
|---|---|---|
| Dominant | the largest area, the ground | page background, big sections, hero fills |
| Secondary | supporting areas and ink | cards, panels, text, borders, near-neutral fills |
| Accent | rare, most chromatic | the primary button, active state, links, one hero moment, signals |

Near-neutral colours (chroma under about 0.03) belong to the secondary or the dominant, never the accent, no matter how many they are.

## The mixes

| Mix | When | Why |
|---|---|---|
| **60/30/10** | the default: landing pages, product marketing, portfolios | enough accent to lead the eye, enough ground to rest it |
| **70/20/10** | calm: docs, editorial, finance, wellness, long reading | the page stays quiet; the 10 does exactly one job |
| **80/15/5** | dark product UI, dashboards, dense tools | many surfaces and data, so the accent shrinks to a signal |

- A committed page (a hero painted in the brand colour) counts that colour as the dominant. That is allowed, and is why the ground may be the brand hue rather than white.
- A drenched poster is a single dominant at 85%+; state it in DESIGN.md as an intent so the check is read the right way.

## How to count area

Count painted pixels, not elements.

1. Take the full-page render at 1440 wide. Photos, video and canvas are excluded (they are content, not palette).
2. Merge colours that are close: same cluster if the OKLCH distance is under 6 (about a barely visible step). Gradients collapse into their middle colour.
3. Rank clusters by area. The largest is the dominant.
4. Secondary is the next largest cluster, or the sum of all near-neutral clusters that are not the dominant.
5. Accent is the most chromatic cluster that has at least 0.5% coverage.
6. Round and write the line: `dominant 64% · secondary 27% · accent 9%`.

Counting by hand: sketch the page as five or six rectangles and estimate each area. A 1440x4000 page with a 900 px hero in the accent colour is 22% accent before a single button.

## What the check measures

`craft/accent-overuse` fires when the accent cluster covers more than 12% of the counted area. `craft/no-dominant` fires when the largest cluster covers under 50%. `craft/too-many-hues` fires when more than three hue families (hue gaps over 30 degrees) each exceed 2%. The number line is printed in the `fitcheck_shot` output, including numbers-only mode.

Accepting 70/20/10 means accent may be 10-12% without a flag; 80/15/5 stays far under. If the page is photo-led, the check is skipped because the photos are the colour.

## Do and don't

- **Do** let the accent land on the primary button, the current nav item, one figure in the hero and the focus ring. That is about 3-8% of a normal page.
- **Do** move area, not hue, when the page feels loud: shrink the accent fills, enlarge the ground.
- **Don't** colour every icon, tag, heading and border in the accent. Count: 6 coloured tags plus 3 icon tiles plus a banded section can be 15% on their own.
- **Don't** fix "boring" by adding a hue. Fix it by giving the accent one larger moment (a hero band) and removing three small ones.

## Worked example

Bad: a SaaS page with a white ground (46%), grey cards (22%), a violet hero band (16%), violet icon tiles (9%), orange tags (7%). The dominant is under 50% and the accent over 12%: two flags, and two accents.

Good: warm-white ground 62%, paper-grey cards and ink 29%, one coral accent on the hero button, the current item and two figures: 9%. Same content, `craft/*` clean.

## Dark UI

At 80/15/5 the ground is L 14-18%, surfaces step 3-4% lighter (the 15), and the accent (5%) is the only chroma above 0.1. See `drip_guide color/dark-mode` for the ramps. Data series are the exception: a chart may carry several hues, so keep the chart inside a bordered panel and count it as secondary content.

## Done when
- [ ] The mix is chosen and written in DESIGN.md before building.
- [ ] `fitcheck_shot` shows the measured line, and it sits inside the plan.
- [ ] Accent only on action, selection, focus and signals.
