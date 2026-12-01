# Direction cards: writing, tiling, reworking

A direction on the board is a complete, buildable point of view. Finding the ideas and the axes they differ on is in `drip_guide direction/alternatives`; criteria and the critic loop are in `drip_guide moodboard`. This file covers the cards.

## 1. Cluster the studies into worlds

Tag each board item on six axes: ground (light/mid/dark), type voice, colour posture (restrained <10% accent / committed 30-60% / full / drenched), density, shape (ruled / soft / angular), energy (still / one moment / playful). Assign it to the idea it serves best. Each direction needs 3+ anchor items; an idea with 1-2 is a hunch: find evidence or drop it. If two directions share 4+ look values, push one further.

## 2. Write the cards

| `board_directions` field | Rule | Example |
|---|---|---|
| `name` | 1-2 words, a movement from the idea, never "Modern" or "Bold" | "Door Counter" |
| `summary` | the 3-sentence manifesto: idea, look and motion, refusal | below |
| `palette` | 4-6 hex in role order: ground, ink, accent, support | `#121416 #ECEAE4 #F2A93B #24282C` |
| `type` | real faces found with `fonts_search` / `fonts_compare` | "display face 500 + text face" |
| `items` | 3+ board items | `2, 5, 9` |

> **Door Counter** (Swiss / instrument). The live crowd number is the hero, read like an instrument at the door. A dark, dense screen: the number at ~30vw in mono, a 3-hour forecast bar, slots as square buttons, amber only for "now". It refuses the dramatic climber photo and the motivational headline.

## 3. Tiles and the critic

`board_tile({ copy: { brand: "Crux", headline: "38 climbing now · quiet till 6pm", body: "Book a slot in two taps.", cta: "Book a slot" } })`. Same real copy on every tile. Check each at full size before the critic (font fallback, failing contrast, chips in the wrong role). `critic_record` with `perDirection: [{ name, score, verdict: "keep" | "rework" | "cut", note }]` puts the ranking on the board (responses in `drip_guide moodboard`). On `rework` re-tile all so fidelity stays equal.

## 4. Merges, splits, Operate and Read

- **Merge** when the user asks ("A's colour, B's type"): write the merged card, re-run `palette_check`, confirm it still differs in idea, `board_directions` again (replaces the set), re-tile, ask before choosing. **Split** when one direction holds two incompatible anchors. Never graft a loser's move onto the winner on your own.
- Operate and Read boards: the idea lives in **where the signature move sits** and **density** (status as a transit map, docs framed like a field guide). Layout, navigation and controls stay standard.

## Sources

Built for `board_directions`, `board_tile` and the critic. Adapted from Impeccable (Apache-2.0), Hallmark, Owl-Listener/designer-skills, Anthropic canvas-design (Apache-2.0), Ilm-Alan/frontend-design.
