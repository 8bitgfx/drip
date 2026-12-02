# Logo construction: drawing the mark

## The grid
- **viewBox `0 0 256 256`** for symbols; wordmarks use the outlined type's units, scaled so cap height is round (100 or 128).
- At 16px, **16 units = 1 pixel**: strokes, gaps and counters at least 16 units (24 for crisp 24px). Details under ~5 units are noise. Keep the mark inside 16-240.
- Angles 0, 15, 30, 45, 60, 75, 90° only. At 30°, dx = len·0.866, dy = len·0.5; at 45° both len·0.7071.
- Snap to whole units (halves for optical corrections), 2 decimals max.
- One unit (8 or 16) and a short list of radii and angles, reused.
- **Grid to finish, not to start**: grid the built concept to catch stray radii and angles. Organic curves that are not circles stay ungridded; dozens of meaningless construction circles are a gimmick.
- Symbol footprint near square (0.8:1 to 1.25:1); no accidental tilt; weight low unless the idea says otherwise; gaps spread evenly.

## Béziers that look drawn by a professional
1. **Nodes on extremes** with exactly horizontal or vertical handles.
2. **Few nodes.** Circle 4, drop or leaf 3-4, a letterform rarely over 12. A closed shape over 8 nodes is compensating for bad handles.
3. **Smooth nodes are collinear** (G1); a kink shows at 512px.
4. **Handle length** about 1/3 of the segment span; circle quadrant 0.552 × radius. Over ~0.6 makes bulges.
5. **Arcs for true circles**, cubics for the rest.
6. **Corners on purpose**: sharp, or one stated radius everywhere.

## Liquid and organic shapes: one path, continuous tangents
- **One path.** Never a rect plus a circle with a goo filter.
- **Vertical tangents at every join.** A drip from an edge is shoulder fillet, neck S-curve that pinches, bulb arc. No straight tapers into a round.
- **Clamp shoulders inside corners**; a fillet beyond the edge's end sticks out as a lip.
- **Neighbouring drips overlap** as separate subpaths under `nonzero` union. `evenodd` only for real holes.
- **Thin drips read as legs**; use fewer, fuller ones.


## Optical corrections

| Correction | Value |
|---|---|
| Overshoot, round shapes | 1-3% of height past cap/top and baseline/bottom |
| Overshoot, pointed apexes | 3-6%, or blunt the point |
| Horizontal vs vertical strokes | Horizontals 5-10% thinner |
| Optical centre in a frame | Content 2-3% above geometric centre |
| Bottom-heavy marks (drips, tails) | Centre the bounding box, nudge by eye, check at 32px |
| Reversed (light on dark) | Strokes 3-6% thinner |
| Mixed shapes in one box | Circle gets the overshoot row, triangle apex 3-6% |
| Triangles, play shapes | Centre on visual mass, nudge up; not the bounding box |

## Bone effect
Where an arc meets a straight side tangentially (capsules, rounded squares) the side looks pinched. Ramp the curvature: for a corner of size s, start about 1.3 s early with handles about 0.6 s, not a plain `rx`; copy it to every symmetric corner.

## Stroke weight and junctions
- One system: **monoline** (strokes within ±4% of base) or **contrast** (fixed ratio, e.g. thin = 0.45 × thick, fixed stress axis), never both.
- **Thin at joins**: narrow both strokes 10-20% approaching a junction. **Ink traps** for 16-24px: a 4-8 unit notch in acute inside corners.
- Monoline never under 8% of the mark's width (20 units on 256).
- Touching same-colour shapes become one path, no seam; cutters and embroidery need a true union, so note in BRAND.md if only overlapped.
- **No slivers**: shapes overlap by 16+ units or separate by 16+. Zoom to 800% on every join.

## SVG hygiene for masters
- Solid fills only (`fill="#000"` in the black master); no `stroke` in finals (expand to outlines).
- No `<text>`, `<filter>`, `<image>`, `<mask>`, leftover transforms; `<clipPath>` only if unavoidable.
- Commands `M L H V C A Z`, absolute, 2 decimals max.
- Named groups `<g id="icon">`, `<g id="wordmark">`; tight master viewBox, padded variants are exports.
- No stray or duplicate nodes, no open filled paths, outer-silhouette angles true.
- Run `logo_test` and clear every hint.

## Done when
- [ ] Every closed shape at most 8 nodes (letters 12), nodes on extremes, no kinks at 800%.
- [ ] Overshoot, stroke and reversed corrections applied and noted in BRAND.md.
- [ ] Nothing under 16 units; no near touches; joins thinned; `logo_test` clean.
