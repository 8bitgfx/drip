# Logos and wordmarks

A good logo is one idea, drawn so precisely it looks inevitable: one sentence says it, no one else owns it, and it reads at 16px in one colour, on light and dark.

## Four routes

The Book's Muse picks the route; none is the default. **Concepts come from at least two routes.** Depth: `drip_guide logo/flat-mark` (1), `drip_guide logo/routes` (2-4), `drip_guide logo/calligram` (5, the name inside its object).

| Route | Idea |
|---|---|
| **1. Flat mark** | One bold silhouette, one master for every size, flat palette colour, one 1600x1200 board |
| **2. Cut-paper (Bass)** | A gesture cut from one sheet: 1-3 solid shapes, a verb not a noun |
| **3. Type-as-image (Scher)** | The name set so the type draws the picture |
| **4. Grid-built (Vignelli)** | A mark built from a visible module; every node on a grid point |

Every route: black first on a 256 viewBox, exact angles, nodes on extremes, 3-6 nodes per closed shape, flat fills, no gradient, gloss, glow or texture.

## The procedure

1. **Open.** `drip_start` (mode `logo`). Read README, `brand/`, favicon, tokens, copy first.
2. **Intake** (AskUserQuestion, one round, 4 questions max, recommendation first), only what the project didn't tell you: **name** (meaning, how it's said); **where it lives** (app icon, favicon, merch, signage, print); **competitors** (2-4); **loves and hates**. Store with `drip_brief`, plus 3 attributes that rule things out.
3. **Category study.** Use `refs_tag` ("logotype", "wordmark", "brand identity") and `refs_designer` for 2-3 studios; `refs_pick` 6-8, `refs_study`. Write the **category defaults** and a **peer set** of 3-4 top marks from other categories. Read `drip_guide logo/cliches`. `logo_library` (mark_type, technique, industry, mood) shows what the category already repeats. A redesign starts from `drip_guide logo/principles` (Redesign) and adds "what must survive" to the intake.
4. **The Book.** `drip_book` before any drawing: Muse (Bass, Scher, Vignelli, Aicher or a studio from `muses.json`), the one idea, the Signature, the refuse list, the palette story.
5. **Concepts.** 8-12 one-sentence concepts across 2+ routes and 2+ mark types, from 3-4 parallel subagents, one direction each (`drip_guide logo/concepts`; moves: `drip_guide logo/techniques`). Cut to 8: no clichés, no literal name pictures, no duplicate ideas.
6. **Sketch as SVG from code** in `brand/logo/concepts.mjs`, one function per concept; `logo_sheet` in black (lockup light and dark, icon large and small), smallest column first. Every iteration gets the 32px and 16px check.
7. **Rank** against the Book (swap test, refuse list). Build the top 3 that differ most in idea (`drip_guide logo/construction`, `drip_guide logo/wordmarks`).
8. **Test each finalist** (`drip_guide logo/testing`): `logo_test`, 16px squint, one colour, reversed, mirror, 180 degrees, letter and peer tests. A fatal flaw kills a finalist whatever its score.
9. **One critic round** (only when the critic is on (`/drip:settings`) or the user asks) on one `logo_sheet` of the 3 finalists plus `logo_test` renders and peer shots: `critic_prepare({ kind: "logo" })`, Agent `drip:critic` with the prompt unchanged, `critic_record`. Fix only fatal flaws, then show the user. Never run unasked rework rounds.
10. **User picks.** Greyscale sheet beside peer shots, one line per finalist (idea, critic score if it ran, risk), your pick first. **Chosen = locked**, even over a higher critic score.
11. **Colour, lockups, deliverables** on the locked mark (`drip_guide logo/deliverables`; flat route: `drip_guide logo/flat-mark` section 2). Final `logo_test` on the coloured primary and favicon.
12. **Brand board.** Study 3-4 single-image boards (`refs_tag` "brand guidelines"), then `drip_kit({ template: "logo-board" })` filled from BOOK.md, `render_html` at scale 2, checked at 600px wide. One board per logo. `drip_end` with the hand-off.

## Craft in brief
Identify, don't explain; concept before style; organic shapes are one path; centre the body (`optical_center`); outline wordmarks (`logo_outline`). Detail and slop tells: `drip_guide logo/principles`; general slop: `rules/slop-tells`.

## Done when
- [ ] Brief and Book stored; 8-12 concepts from 2+ routes on a `logo_sheet`; 3 finalists differ in idea.
- [ ] Finals: nodes on extremes, no `logo_test` hints, no `<text>` or filters; wordmark outlined.
- [ ] Each finalist passes the 16px, one-colour, reversed, mirror/180, letter and peer tests.
- [ ] User picked, pick locked (one critic round first, if it's on).
- [ ] Deliverables exported, BRAND.md written; one board per logo, readable at 600px, nothing under 19px.

## Reference files
`drip_guide logo/flat-mark` (route 1, board) · `drip_guide logo/routes` (routes 2-4) · `drip_guide logo/calligram` (route 5, six steps) · `drip_guide logo/concepts` (discovery, mark types, library, agents) · `drip_guide logo/techniques` (negative space, ligature, substitution) · `drip_guide logo/construction` (grid, Béziers, SVG hygiene) · `drip_guide logo/wordmarks` (face, kerning, licences) · `drip_guide logo/testing` (stress tests, fatal flaws, critic) · `drip_guide logo/deliverables` (colour, lockups, files, BRAND.md) · `drip_guide logo/cliches` (per-category clichés) · `drip_guide logo/principles` (craft, slop tells)

Sources: logo-design-skill (Kiziltug, MIT), logo-designer-skill (neonwatty, MIT), rampstackco/claude-skills (MIT), Drip's own logo jobs.
