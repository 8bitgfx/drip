# Logos and wordmarks

A good logo is one idea, drawn so precisely that it looks inevitable. A sentence can say it, and that sentence belongs to no one else. It reads at 16px in one colour, on light and on dark, and next to the best marks in its category. Nothing in it is decoration. Nothing in it is a pun you get once and then tire of. Drip's own first logo failed all of this (a glossy drop that read as blood, a stock serif, a lumpy nine-node drip). This guide exists so that never happens again.

## Four routes

A route is how the mark is built. The Book's Muse picks it; none is the default. **Concepts must come from at least two routes.** Depth: `drip_guide logo/routes` (2-4) and `drip_guide logo/flat-mark` (1).

| Route | Idea in one line | Construction rules |
|---|---|---|
| **1. Flat mark** | One bold silhouette, one master for every size, in flat palette colour | Black first on a 256 viewBox, exact angles (0/15/30/45/60/90), nodes on curve extremes, 3-6 nodes per closed shape. Main colour + one accent, solid fills only. No gradient, gloss, glow or texture on or behind the mark. Presented on one 1600x1200 board |
| **2. Cut-paper (Bass)** | A gesture cut from one sheet of paper | 1-3 solid shapes, straight edges or one confident arc, a verb not a noun (fold, bite, tear), the cut itself is the idea. Two colours plus ground, one loud. Passes the five-second pencil trace |
| **3. Type-as-image (Scher)** | The name, set so the typography draws the picture | One characterful face, huge and tight, clipped by its frame, scale changes ruled by one reason. One loud colour. A stacked form and a one-letter form for 16px. Outlined with `logo_outline` |
| **4. Grid-built (Vignelli)** | A mark built from a visible module | Every node on a grid point (for example 8x8 modules of 32 units), stroke equal to one module, 0/45/90 only, one typeface in one weight, one flat colour on white. The grid is shown on the board |

## The procedure

1. **Open the task.** `drip_start` (mode `logo`). Read the project first: README, `brand/` or `public/` assets, favicon, tokens, the product's copy. Never ask what you can read.
2. **Identity intake** (AskUserQuestion, one round, 4 questions at most, your recommendation first). Only what the project didn't tell you:
   - **The name**: meaning, origin, how it's said.
   - **Where it lives**: app icon, favicon, loading screen, merch, signage, avatar, print. It decides the mark type more than taste does.
   - **Competitors**: 2-4 names. Their marks are the ones yours must not resemble.
   - **Loves and hates**: marks they admire or dislike, a sentence each; anything to avoid.
   - "Like an artist" means hand-made texture, or designer-polished craft? Recommend the second; a real job lost a round faking ink with filters.
   Store it with `drip_brief`, plus 3 attributes that rule things out and one sentence on what the audience gets too much of.
3. **Category study.** Keyword search returns clip art. Page through branding tags with `refs_tag` ("logotype", "wordmark", "brand identity") and `refs_designer` for 2-3 identity studios; `refs_pick` 6-8, `refs_view` + `refs_study`. Write the **category defaults** and a **peer set** of 3-4 top marks from other categories. Read `drip_guide logo/cliches`.
4. **The Book.** `drip_book` after the look and before any drawing: pick the Muse (Bass, Scher, Vignelli, Aicher or a studio from `muses.json`), the one idea, the Signature (the form carried through mark, board and motion), the refuse list, the palette story. The Muse picks the route.
5. **Concepts.** 8-12 one-sentence concepts across at least two routes and two mark types, from 3-4 parallel subagents that each own one direction (`drip_guide logo/concepts`). Cut to 8 yourself: no clichés, no literal name pictures, no two with the same idea.
6. **Sketch as SVG, from code.** A small JS module (`brand/logo/concepts.mjs`, one function per concept returning SVG) generates every sheet, so iteration is "change one function, rerender". Rough means unrefined, not lumpy.
7. **Sheet, greyscale.** `logo_sheet` with all concepts in black: the wordmark or lockup on light and dark, the icon large and small. Look at the smallest column first; smudges are cut now. Every later iteration gets the 32px and 16px check on light and dark.
8. **Rank them yourself**, against the Book: the swap test and the refuse list first. Build the top 3 that differ most in idea in black on the 256 grid (`drip_guide logo/construction`; wordmarks: `drip_guide logo/wordmarks`). Save `-v1`, `-v2` per change.
9. **Test each finalist.** `logo_test`, then 16px squint, one colour, reversed with irradiation compensation, mirror and 180 degrees, letter test, peer test (`drip_guide logo/testing`). A fatal flaw kills a finalist whatever its score.
10. **The critic, exactly once**, on one `logo_sheet` of the 3 finalists plus their `logo_test` renders and the peer shots: `critic_prepare({ kind: "logo" })`, Agent `drip:critic` with the prompt unchanged, `critic_record`. Fix only fatal flaws, then show the user. Never run rework rounds the user didn't ask for; three of them once turned a mark the user liked into "a croissant and a basic cloud with a line".
11. **User picks.** Greyscale sheet beside the peer shots, one line per finalist (idea, critic score, one honest risk), your pick first. **Chosen = locked.** When the user prefers a version the critic ranked lower, theirs wins.
12. **Colour, lockups, deliverables.** Colour on the locked mark per its route (flat route: `drip_guide logo/flat-mark` section 2), lockups, clear space, file set, favicon and app icon, BRAND.md (`drip_guide logo/deliverables`). Final `logo_test` on the coloured primary and the favicon.
13. **The brand board.** Study 3-4 single-image boards first (`refs_tag` "brand guidelines"). Then `drip_kit({ template: "logo-board" })`, filled from BOOK.md, rendered with `render_html` at scale 2, checked at 600px wide. One board per logo. `drip_end` with the hand-off.

## The craft in six lines
- **Identify, don't explain.** A logo is a name tag with a face. Never draw the name (a drop for Drip); push the idea two steps from the literal, or let a wordmark carry it.
- **Concept before style.** Each direction is one sentence of idea first. Styling the same pun twice is one concept.
- **One path for organic shapes**, continuous tangents, nodes on extremes. Never a rect and a circle joined with a blur.
- **Optical centring**: centre the body, not the box (`optical_center`), then lift 1-3%.
- **Wordmarks are chosen, then made**: a face picked for structure, kerned by eye, one deliberate cut, outlined with `logo_outline`. "Fraunces 600 at default spacing" is a font, not a wordmark.
- **Small sizes decide the design.** At 16px every 16 units of the 256 grid is a pixel; design the 16px version alongside the large one.

More: `drip_guide logo/principles` (the craft in full, the slop-tell table, sources).

## Done when
- [ ] Brief and Book stored: name meaning, where it lives, competitors, Muse, Signature, refuse list.
- [ ] 8-12 concepts from at least 2 routes, a `logo_sheet` exists, the 3 finalists differ in idea.
- [ ] Every final path: nodes on extremes, 2 decimals at most, no `logo_test` construction hints, no `<text>`, no filters.
- [ ] Wordmark outlined with `logo_outline`; lockup snapped to the measured metrics.
- [ ] Each finalist passes 16px, one colour, reversed, mirror/180, letter and peer tests; no fatal flaw.
- [ ] The critic judged the finalists once; the user picked; the pick is locked.
- [ ] Deliverables exported and BRAND.md written; one brand board per logo, readable at 600px, nothing under 19px.

## Reference files
- `drip_guide logo/flat-mark`: route 1, what a user rejected in their words, the one-image brand board
- `drip_guide logo/routes`: routes 2-4 (cut-paper, type-as-image, grid-built) with construction rules
- `drip_guide logo/concepts`: mark types, the concept sentence, parallel agents, scoring and cutting
- `drip_guide logo/construction`: the 256 grid, Béziers, overshoot, junctions, SVG hygiene
- `drip_guide logo/wordmarks`: base face, kerning, customisation, outlining, licences
- `drip_guide logo/testing`: stress tests, the peer test, fatal flaws, the critic on finalists
- `drip_guide logo/deliverables`: colour, lockups, clear space, file set, favicon, BRAND.md
- `drip_guide logo/cliches`: clichés per category and what reads as amateur
- `drip_guide logo/principles`: the craft in full, the slop tells, sources
