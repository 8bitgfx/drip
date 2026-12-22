---
name: drip-logo
description: Logo rules - logos, wordmarks, lettermarks, monograms, app icons, favicons and brand marks, including redesigning or fixing one, and the one-image brand board that presents it. Covers concepts, SVG construction, wordmark customisation, stress tests, flat colour, lockups, the brand board and deliverables. Use when the user wants a logo or says theirs looks cheap.
user-invocable: false
disable-model-invocation: true
---

# Logos and wordmarks (Drip)

Applies to any logo or brand mark; logo tasks run in `drip_start` mode `logo`. Call `drip_guide logo` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- Five construction routes, none the default: flat mark, cut-paper (Bass), type-as-image (Scher), grid-built (Vignelli), calligram (the word inside its object, `calligram_draft` + `calligram_board`). The Book's Muse picks the route; concepts come from at least two. Write the Book (`drip_book`) before you draw.
- A logo identifies; it does not explain. Every concept is one sentence of idea that could not describe a competitor's mark.
- 8-12 concepts across at least 2 routes and 2 mark types before drawing anything final.
- One bold silhouette, one master for every size. Simple over layered: no inner cuts or details that collapse at 16px.
- Build in solid black on a 256-unit viewBox with exact angles only; colour comes last.
- Colour is FLAT and few: solid fills, main colour + one accent. No gradient, foil, glow, gloss, bevel or texture on the mark, and no imagery behind it.
- Every finalist passes `logo_test` and the 16px squint. The critic (only when the critic is on (`/drip:settings`) or the user asks) runs once, on the finalists; the user picks; chosen = locked. The critic never overrides the user's taste.
- The presentation is ONE board image per logo: `drip_kit({ template: "logo-board" })`, 1600x1200 rendered at 2x, filled from BOOK.md, nothing under 19px.

## Read deeper when
| Situation | Call |
|---|---|
| Route 1, the flat mark: colour, the board, and what users rejected | `drip_guide logo/flat-mark` |
| Routes 2-4: cut-paper, type-as-image, grid-built | `drip_guide logo/routes` |
| Route 5, the calligram: the word drawn inside its object, in six steps | `drip_guide logo/calligram` |
| The moves: negative space, letter substitution, ligature, containment, flat dimension; real logos that make them (`logo_library`) | `drip_guide logo/techniques` |
| The craft in full, the slop tells, sources | `drip_guide logo/principles` |
| Mark types, writing concepts, parallel concept agents, cutting | `drip_guide logo/concepts` |
| Drawing it: the 256 grid, Béziers, overshoot, junctions, SVG hygiene | `drip_guide logo/construction` |
| A wordmark: choosing the face, kerning, customising, outlining | `drip_guide logo/wordmarks` |
| Stress tests, the peer test, fatal flaws, the critic on finalists | `drip_guide logo/testing` |
| Colour, lockups, clear space, the file set, favicon, BRAND.md | `drip_guide logo/deliverables` |
| The category's clichés and what reads as amateur | `drip_guide logo/cliches` |
