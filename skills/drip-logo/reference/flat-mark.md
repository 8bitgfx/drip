# Route 1: the flat mark and the one-image brand board

The route for a clean, friendly, product-grade mark (`drip_guide logo`). Not the default: a Muse that fits another route wins, and the Book and the project's identity override this file. Board measured from Sinline, Roamify, Seture and Session.

## 1. What users said, and the rule

| They said | The rule |
|---|---|
| "a croissant and a basic cloud with a line. The older one was better" | One bold silhouette. Show finalists after the one critic round, never after unasked rework. The user's pick beats the critic's score |
| "logos are flat white or black... be a proper brand" | Show the mark in brand colours (body main, idea's part accent); mono versions aren't the presentation |
| "flat and good" | Flat = solid palette fills. No gradient, foil, bevel, gloss, glow, inner shadow or texture on or behind the mark |
| "ugly and unreadable", "AI slop" | Mark and every word on a solid colour. No imagery behind the logo; no 12-14px labels |
| "aren't made like real brands" | Study 3-4 real boards: one ground, palette-only tiles, one grid, big type |
| "one image per logo I can post on Twitter" | ONE board image per logo (1600x1200, exported 2x) |

## 2. The mark
- **One idea, one silhouette, one master** for 16px and 600px. A separate "small-size cut" is a second logo.
- **Simple beats layered.** A detail needing a gap under 16/256 goes.
- **Flat colour versions, two colours max, each a palette hex:** primary on light (body main, idea's part accent, wordmark ink); on dark (body light tint or white, accent unchanged, wordmark white); mono black and white.
- **Wordmark**: the brand's display face if it has one, outlined; mark height about 1.0x cap-to-baseline, gap about 0.34x.

## 3. The board
```
canvas  1600 x 1200 (4:3), exported at 2x
ground  a light tint of the main brand colour
grid    80 margin, 40 gap, radius 32, 7 tiles; left column 520 wide, right 880
tiles   palette colours only; no photo or texture behind a logo or sentence
type    tagline 80px in the display face, everything else 19-26px; nothing under 19px
```

| Tile | Size | Job |
|---|---|---|
| Construction | 520 x 590 | Mark on the tint, circles and nodes as 1px lines, one caption |
| Device | 520 x 410 | Phone render of the launch screen, tilted -8°, bleeding off the tile |
| Primary lockup | 606 x 282 | Flat colour mark + white wordmark on the dark brand colour |
| Palette | 234 x 282 | Three circles (accent, main, dark), hex at 19px |
| App icon | 420 x 358 | Main-colour square (radius 0.23), white mark, accent part, on white |
| Print | 420 x 358 | Business cards (3D render of flat art) on a palette tile |
| Tagline | 880 x 320 | Dark colour, line at 80px (one word accent), URL at 26px, a solid crop of the mark bleeding off the right |

## 4. The order
1. `refs_tag` "brand guidelines"; `refs_view` the 3-4 best boards.
2. Concepts through the one critic round; **the user picks**.
3. Colour the pick flat, `drip_kit({ template: "logo-board" })`, `render_html` at scale 2. Device and print tiles: `mockup_render` (phone), `blender_render` (cards).
4. View at 600px wide: every word readable? Check against section 1, then show it.
