# Studying a reference: view, zoom, then write what it really does

Opening a shot is not studying it. Read it the way its designer built it: where the eye lands, what grid holds it, what the type does, how much surface each colour owns, how dense it is, the one detail that lifts it, and what it left out. Write all of that in values while the image is in front of you. `refs_study` is the only part that reaches the board, directions and build.

```
refs_pick (reason) -> refs_view (full size) -> refs_zoom (1-2 regions) -> refs_study (values in every field)
```

`refs_study` refuses a shot you have not viewed and vague notes ("Too vague to count").

## The 2-minute protocol

1. **First fixation (5s):** where the eye lands first and why (size, contrast, isolation, colour, a face); where next.
2. **Grid (15s):** columns (12, 8, 6, asymmetric 5/7), alignment edges, outer margin as share of width (~5%, 8%, 12%).
3. **Zoom (30s):** `refs_zoom` on the deciding region (nav and headline `top-left`, a card `center`, footer `bottom`, or `{x, y, w, h}`); read type class, weight, tracking, figures.
4. **Type (20s):** classify the display face (grotesk, geometric, humanist, condensed, extended, old-style, didone, slab, mono); display:body (3:1 quiet, 6:1 loud, 10:1 poster); sizes on screen.
5. **Colour (15s):** ground, ink, accent; accent coverage under 5% restrained, 30-60% committed, the whole ground drenched. Start from the hexes `refs_view` returns.
6. **Density (10s):** words on the first screen (~30, 80, 200), items per row, separators (space or rules).
7. **Detail (15s):** one specific, transferable move. None means competent, not a reference.
8. **Restraint (10s):** what it could have done and did not (no second colour, imagery, cards, motion, icons).

Then take and leave. Multi-image shots: `refs_zoom` takes `image: 2`.

## The fields

| Field | Write | Example |
|---|---|---|
| `layout` | grid, alignment, what leads, where the action sits | "12-col, head cols 1-6 flush left, product UI cols 7-12 bleeding right; CTA under head" |
| `type` | class, ratio, weight, case, tracking, sizes | "condensed grotesk ~120px caps, tight leading; body 17px; ~7:1; 4 sizes" |
| `color` | ground, ink, accent hex, posture, coverage | "#E9E6E1 ground, #141414 ink, one orange #F2551F on CTA and active state, <5%" |
| `detail` | one move worth taking | "prices in the display face, cents superscript at 40%" |
| `take` | what it lends the design | "the 7:1 condensed head over a quiet body" |
| `leave` | concept-art fiction, what would be copying, what it chose not to do | "fake 3D tilt, stock avatars. No second accent, no icons; keep that." |

## The praise check
Read the study back; delete or fix any line that fits any modern site ("good use of whitespace" becomes "~160px between sections, 24px inside groups"), cites no value ("strong typography" becomes "didone display 140px over 12px mono caption, 2 sizes"), is contradicted by the data ("restrained palette" with 3 accents), gives a cliche reason ("for better UX"), or has a strawman B ("readable over unreadable type"; write "numbered text nav over an icon bar"). Also: "refined type" on default Inter with no scale, "sophisticated depth" from one black shadow, "polished interactions" from a still (say "states not shown"). Three true findings beat seven generous ones.



## Concept versus shipped

| Signal | Concept (take the look, verify behaviour) | Shipped (trust behaviour too) |
|---|---|---|
| Content | perfect short names, round numbers | messy lengths, truncation |
| States | happy path only | empty, loading, error visible |

For Operate and Read, back every behavioural move with 2+ shipped products (`drip_guide refs/sources`).

## Translate to decisions

| Study says | Becomes |
|---|---|
| display:body ~6:1 | a scale with a big top jump (`drip_guide type`) |
| accent ~3%, CTA and selection only | Restrained posture (`drip_guide color`) |

Never ship a reference image or reproduce its illustration, photo, logo, copy or icons. The board keeps designer and link; never commit shots to the repo.

## Sources
Built for Drip around `refs_view`, `refs_zoom`, `refs_study`. Adapted from Hallmark (MIT), Impeccable (Apache-2.0), buttonsprite/visual-direction-moodboard (MIT).
