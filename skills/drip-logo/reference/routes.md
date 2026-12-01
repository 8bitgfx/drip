# Routes 2-4: cut-paper (Bass), type-as-image (Scher), grid-built (Vignelli)

Route 1, the flat mark, is in `flat-mark.md`. These are the other three, with the construction rules that make each one real. A route is a way of building the mark, not a costume: it only works when the Book's Muse gives it a reason.

## Route 2: cut-paper (Saul Bass)
**The idea is a gesture, cut from paper.** The mark is one silhouette that could be cut with scissors from a single sheet and still say the idea.
- Draw it as 1-3 solid shapes. Edges are straight, or a single confident arc; no tiny curves that scissors could not make.
- The shape carries a verb (a fold, a tear, a bite, a lean), not a noun. The cut itself is the idea: a gap that makes the figure.
- At most two colours plus the ground, flat and hard-edged. One of them is loud.
- Slight imperfection is allowed in the angle (a cut that is off by 3 to 5 degrees on purpose), never wobble.
- Test: trace it with a pencil in five seconds. If you cannot, it has too many parts.
- Motion fit: the shape itself moves (it folds open, it slides out of its hole). Avoid tearing-paper textures.
- Fails when: it is a torn-edge filter on a normal logo, or when the idea is a noun in a silhouette.

## Route 3: type-as-image (Paula Scher)
**The letters are the picture.** The mark is the name set so that the typography does the drawing.
- Pick one face with weight and personality; set the name huge, tight, flush to the edges of its frame, so the frame clips letters.
- Change scale inside the word (one letter five times larger, one stacked on another) with one rule that explains the change.
- Layer or pack lines until the block reads as a texture, but keep every word legible at a glance.
- One loud colour with black or white; the type is the only graphic.
- Needs a stacked version and a one-letter version for 16px; build them in the same pass.
- Outline with `logo_outline` and keep the path data; fonts never ship in the SVG.
- Fails when: it is just a big word, or when the clipping eats the reading of the name.

## Route 4: grid-built (Massimo Vignelli)
**The structure is visible and exact.** The mark is built from a module, so every edge belongs to the grid.
- Start with a grid of equal squares on the 256 viewBox (for example 8 by 8 modules of 32 units). Every node sits on a grid point.
- Use one stroke weight equal to one module (or half), and 0, 45 and 90 degree angles only.
- One typeface for the name, set in one weight with generous tracking; align its baseline and cap height to grid lines.
- One flat colour (red, black or a primary) on white, plus black. A rule (line) is allowed as the second element.
- The grid appears on the board as a construction tile, so the discipline is part of the story.
- Fails when: it is only Helvetica on white, or when the grid is decoration and the mark ignores it.

## Choosing between routes
| The Book says | Route |
|---|---|
| Product-grade, friendly, app icon first | 1: flat mark |
| One idea, an action, a poster-like clarity | 2: cut-paper |
| The name is the strongest thing the client owns | 3: type-as-image |
| A system, an institution, a many-surface brand | 4: grid-built |

Concepts for a task come from at least two routes. Cut to the route the Muse supports, then build.
