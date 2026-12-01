# README art: a hero banner and bento grids

Some projects have no screen worth showing (plugins, toolkits, design systems). Their README pictures are designed art: one hero banner and one or two bento grids that say what the project does in shapes, numbers and short captions. `drip_kit({ template: "readme-art" })` writes a starter script that renders the art to PNG. The starter is a grey template with every word and picture a slot: replace all of it.

| Project | Use |
|---|---|
| App with a good UI | A real screenshot or GIF first (`drip_guide readme/visuals`); bento only as a second picture |
| Plugin, toolkit, many-part CLI, design system | Hero banner + 1-2 bento grids |
| Library | Code beside its output first; a bento if the feature list is long |

## The procedure
1. **Read the project;** decide the 5-6 things a visitor must learn: those are tiles.
2. **Ask once** about feel, which features earn a tile, whether the brand is locked; record with `drip_brief`.
3. **Copy first:** a headline of five words or fewer, one small line, one run-in caption per tile. A caption needing a second sentence means the tile is about two things: split or cut.
4. **Write the starter** (`drip_kit`): it creates `assets/readme/src/readme-art.mjs`. Set the tokens marked `CHANGE ME` (accent, ground, fonts); pick faces with `fonts_pair`; check the accent with `palette_check`.
5. **Build the hero, then the tiles;** replace every `slot(...)`.
6. **Render** with `node assets/readme/src/readme-art.mjs`; open every PNG.
7. **Wire in** with `<picture>` for the light and dark pair.
8. **Check it rendered:** push a branch, `fitcheck_shot` in both colour schemes, then `critic_prepare({ kind: "any" })` with the PNGs, `drip:critic`, `critic_record`.

## The hero banner

| Rule | Value |
|---|---|
| Size | 830 wide, 300-360 tall, rendered at 2x |
| Ground | Dark or the brand colour, so one image works on both themes |
| Words | Headline of five words or fewer, plus at most one small line |
| Art | The logo idea at banner size or the brand's one signature shape; the whole mark |
| Type | 64-80px display, -0.04em tracking, 0.92-0.95 line height |

Do make the hero the logo's idea scaled up. Don't crop the mark into a plain box, put a paragraph under the headline, or add chips.

## The bento grid

| Rule | Value |
|---|---|
| Columns | 3, 12px gap |
| Tile | 22px radius, 24px padding, 1px inner hairline in the ground's tone |
| Tiles | 5-6: one hero tile (2 columns), one accent-coloured tile |
| Caption | Run-in "**Bold claim.** grey rest", 17px, at most 30 characters per line, at the top |
| Picture | At the bottom or bleeding off the edge; never centred with even air |
| Themes | Light and dark renders from the same tokens |

| Tile kind | Example | Never |
|---|---|---|
| Stat | One real number at 64-84px | invented counts |
| Object | Stacked cards, icon at three sizes | A window with traffic lights in every tile |
| Diagram | Steps with checks; before/after score | A mermaid chart pasted as an image |

Neighbouring tiles differ in kind. Icons from one set at one size.

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| Faux app windows in every tile; slogan poster | Objects, not windows; a headline saying what it is |
| Logo cropped into a coloured block | Show the whole mark |
| Dark tiles on a white page; text under 11px | Both themes with `<picture>`; design at 830 wide, render at 2x |

## Done when
- [ ] The hero is one PNG reading on both themes: five words or fewer, the whole mark.
- [ ] Each bento has light and dark PNGs, 5-6 tiles, one hero tile, one accent tile.
- [ ] No angle-bracket slot, `CHANGE ME` token or dashed slot remains; every number is real.
- [ ] Checked on github.com in both schemes; the critic passed it; the 1280×640 social preview rendered and the user told to upload it.

## Sources
Drip's own README redo, `drip_guide productshots/bento` for grid rules and `drip_guide readme/visuals` for sizes.
