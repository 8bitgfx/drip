# Routes 2-4: cut-paper (Bass), type-as-image (Scher), grid-built (Vignelli)

Route 1, the flat mark, is `drip_guide logo/flat-mark`; route 5, the calligram, is `drip_guide logo/calligram`. A route is a way of building the mark, not a costume: it works only when the Book's Muse gives it a reason.

## Route 2: cut-paper (Saul Bass)
**The idea is a gesture, cut from paper**: one silhouette scissors could cut from a single sheet.
- 1-3 solid shapes; straight edges or one confident arc, no tiny curves.
- The shape carries a verb (fold, tear, bite, lean), not a noun; the cut itself is the idea.
- At most two colours plus ground, flat, hard-edged, one loud.
- A cut off by 3-5 degrees on purpose is fine; wobble is not.
- Test: trace it with a pencil in five seconds.
- Motion: the shape itself moves (folds open, slides out of its hole); no torn-paper textures.
- Fails when it is a torn-edge filter on a normal logo, or a noun in a silhouette.

## Route 3: type-as-image (Paula Scher)
**The letters are the picture.**
- One face with weight and personality, set huge, tight, flush to the frame so the frame clips letters.
- Change scale inside the word (one letter five times larger, one stacked on another) under one rule that explains it.
- Layer or pack lines into a texture, but every word legible at a glance.
- One loud colour with black or white; type is the only graphic.
- Build a stacked version and a one-letter version for 16px in the same pass.
- Outline with `logo_outline`, keep the path data; no fonts in the SVG.
- Fails when it is just a big word, or clipping eats the reading of the name.

## Route 4: grid-built (Massimo Vignelli)
**The structure is visible and exact.**
- A grid of equal squares on the 256 viewBox (8x8 modules of 32 units); every node on a grid point.
- One stroke weight equal to one module (or half); 0, 45, 90 degrees only.
- One typeface in one weight, generous tracking, baseline and cap height on grid lines.
- One flat colour (red, black or a primary) on white, plus black; a rule line may be the second element.
- Show the grid on the board as a construction tile.
- Fails when it is only Helvetica on white, or the mark ignores the grid.

## Choosing between routes
| The Book says | Route |
|---|---|
| Product-grade, friendly, app icon first | 1: flat mark |
| One idea, an action, poster-like clarity | 2: cut-paper |
| The name is the strongest thing the client owns | 3: type-as-image |
| A system, an institution, a many-surface brand | 4: grid-built |

Concepts come from at least two routes. Cut to the route the Muse supports, then build.
