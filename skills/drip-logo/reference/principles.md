# Logo principles: the craft, the slop tells, the sources

Read when drawing or judging a mark (`drip_guide logo` has the procedure).

## The craft

### Identify, don't explain
A logo is a name tag with a face, not an illustration of the business: **recognisable, ownable, durable**; meaning accrues from use.
- **Do** use a subtle reference: a bakery's B whose bowls are two proving loaves seen from above, not a loaf.
- **Don't** draw the name (a cup for "Cup Coffee", a drop for "Drip"). If unavoidable, push it two steps or drop it.
- **Concept before style.** Styling a literal pun twice is one concept, and failed twice on a real job.
- **Don't** assemble a mark from primitives (rect + circle). Draw the outline as a designed path.

Mark types: `drip_guide logo/concepts`; techniques: `drip_guide logo/techniques`.

### Simple is not plain
A bare circle or stock initials carry nothing ownable; one thought-through thing does (a junction, a proportion, a cut). A puzzle solved in two seconds is remembered; one needing a caption fails. Basic shapes are common property; the arrangement must be new.

### Longevity
Effects and the face of the moment date a mark; ideas do not. Choose constancy or managed evolution (core kept, details updated) and say which in BRAND.md. A sacred or community symbol needs its custodians' permission.

### Construction in brief
Black first on a 256 square. Nodes on extremes with axis-aligned handles (a circle is four nodes). Round shapes overshoot 1-3%; horizontals 5-10% thinner; gaps and strokes never under 16 units. Full method: `drip_guide logo/construction`.
- **Do** draw with `M`, `C`, `L`, `A`, `Z`, `fill-rule="evenodd"` for holes. **Don't** hand-place many points to approximate a curve (nine nodes on a drop is a lumpy drop).
- **Liquid and organic shapes are ONE path** with continuous tangents. Thin drips read as legs.
- **Optical centring**: drips, tails and descenders stretch the bounding box without moving the eye's centre. `optical_center` strips the thin parts and returns the body's centre, the frame offset and the animation `transform-origin`. Centre the body, lift 1-3%, check at 32px.

### Wordmarks: chosen, then made
Preview faces with the real name (`fonts_preview`), kern by eye at display size, one or two deliberate interventions, outline with `logo_outline` (live-text SVG can't load fonts through `<img>`). Method: `drip_guide logo/wordmarks`; lockups: `drip_guide logo/deliverables`.

### Colour comes last, and small
The flat rules belong to the flat route; other routes keep the discipline (few colours, no effects) but follow the Book's palette.
- **Do** decide colour on the locked black mark: one brand colour plus black and white; body in main, the idea's part in the accent.
- **Do** check meaning in context: red near liquid reads as blood, green in finance as profit, purple gradients as "AI startup".
- **Don't** use gradient, gloss, bevel, foil or glow on or behind the mark. If it needs effects, the form is weak. **Don't** fake hand-made texture with SVG filters; draw it as shapes in a secondary asset.

### Small sizes decide the design
At 16px, 16 units of the 256 grid is one pixel. Below ~24px details may blur if the silhouette still reads; if not, make a reduced version and say so in BRAND.md.

## Redesign
- **Good reasons**: the business changed; the mark fails (illegible small, breaks in one colour); redrawn versions circulate; it resembles a competitor; it dates the brand. **Weak**: a new executive, boredom, a trend.
- **Equity audit**, strongest first: colour, symbol shape, a distinctive letter, name type, mascot. Keep the strongest one or two; list what is incidental and what is broken.
- **Default to evolution**: fewer nodes, true overshoot and weights, flatten, retune the type, build the missing variants (symbol only, favicon, reversed: often the real problem), keep the hue family. Revolution only if the business must change, and keep one anchor.
- Diagnose the old mark with `logo/testing`; concepts span 2+ routes, two inside the equity.
- Show before and after at 32 and 16px, light and dark; say what stays.

## Slop tells (and the fix)

| Tell | Fix |
|---|---|
| Literal object for the name (drop for Drip, leaf for Eco) | Subtle reference, or let a wordmark carry it |
| Gloss, gradient, bevel, drop shadow on the mark | Flat solid fill |
| Lumpy curves, many tiny segments | Nodes on extremes, 3-6 per closed shape |
| Stock font at default spacing | Kern, tighten, one custom letter, outline |
| Sparkle, neural nodes, hexagon, infinity loop for "AI" | `logo/cliches`; find the idea in the product |
| Monoline outline icon in a rounded square | Solid shapes, a filled silhouette |
| Near-miss angles (44°, 31°), tangent kisses | Exact angles; overlap clearly or leave 16+ units |
| Mark + name in a pill or circle badge for no reason | Free-standing mark |
| Tagline inside the logo | Beside the logo, never in the master |
| Detail that vanishes below 64px | Remove it, or make a reduced version |
| Lockup where the mark floats off the type's lines | Snap to `logo_outline` metrics |

## Sources
logo-design-skill by Kaan Kiziltug (MIT) · logo-designer-skill by neonwatty (MIT) · rampstackco/claude-skills (MIT) · Owl-Listener designer-skills (MIT) · ziguishian brand-design-skill (ideas only) · Drip's own logo jobs.
