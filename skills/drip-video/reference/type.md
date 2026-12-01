# Type in motion

Type is an object with weight, direction and material, and it must be read. Balance both.

## Readable time and size

| Rule | Value |
|---|---|
| Reading speed | ~3 words a second plus ~0.4s to settle |
| One line, 3-6 words | hold 1.0-2.0s after settling; 2-3 word headline 0.8-1.2s; number or name 1.2s+ |
| Per beat | one idea; during fast motion none or 1 word |
| 1920x1080 | body 40px min (under 32 unreadable), caption 28px, headline 96-180px, hero word 300px+ |
| 9:16 | body 52px+, headline 110-200px, inside the central 900px, out of the bottom 240px and top 200px |
| 1:1 | body 44px+, headline 100-180px |
| Contrast | 4.5:1 body, 3:1 large, checked at the busiest frame; phone test at 360px wide |
| Lines | 14-28 characters; break by meaning; line height 0.9-1.05 display, 1.2-1.3 text |
| Tracking | display -0.02 to -0.04em; small caps +0.06 to +0.12em |

Fonts load before frame 0 (`document.fonts.ready`). Choose with `fonts_search`, confirm the licence.

## Type as an object

Roles: lead (large, first), support (smaller, follows), label (smallest, steady). A word can fall, land on a line, be pushed or covered by the motif; type moves with the camera and layers, not as a flat overlay. One verb per role (rise for the headline, scale and colour for the keyword, fade for the label), never the same animation on every word.

## Staggers

Characters 0.02-0.04s (to 0.6s), words 0.06-0.12s (to 0.8s), lines 0.1-0.15s (to 0.6s). Split by hand: wrap each char in an `inline-block` span, then `tl.from(chars, { yPercent: 110, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.03 }, "hook+=0.4")`. For a masked rise, wrap each line in `overflow: hidden` and move the inner element from `yPercent: 110`.

## Techniques

| Technique | How |
|---|---|
| Masked rise | default for headlines |
| Scale jump | scale 1 to 1.18, `expo.out`, 0.3s, key word |
| Variable axes | tween a proxy, set `fontVariationSettings: "'wght' N"` in `onUpdate`; check the axis range |
| Glyph morph | SVG paths with equal point counts (`drip_guide video/continuity`) |
| Counter | tween a number, `Math.round(n)` in `onUpdate`, tabular figures |

## With the motif, and exits

The motif can carry type (title on a morphing card); a rule can be the baseline words rise from; the last word can become the logo. Words exit at 65-75% of the entrance length; clear old text before new arrives, or move it under a mask as the new rises.

## Checks

1. Read every text beat aloud at 3 words a second; cut words if it overruns.
2. `motion_frames` with `times` at each text beat, at thumbnail size; 9:16 against a phone mask; orphans and breaks at final size.
3. Any word that is always moving gets a hold.

Don't: the same fade-up on every line; small body text on moving backgrounds; more than two families; live `<text>` with an unloaded font.
