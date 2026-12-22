---
name: drip-moodboard
description: The moodboard step of Drip's full loop - choice criteria, 2-3 named directions that differ in idea, style tiles at equal fidelity, ranking and locking the user's choice. Use when building a board or presenting visual directions ("show me some directions").
user-invocable: false
disable-model-invocation: true
---

# Moodboard (Drip)

Steps 3-5 of the full loop; the fast loop deals a layout with `layout_deal` instead. Call `drip_guide moodboard` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- Write 3-5 choice criteria before forming any direction, each able to fail a direction.
- 2-3 directions that differ in idea; a palette or font swap is the same idea rendered twice.
- Each direction is named like a movement with a 3-sentence manifesto, rendered at equal fidelity; no strawman.
- You rank the directions before the user sees anything (the critic does, only when the critic is on (`/drip:settings`) or the user asks); chosen = locked, never graft losers onto the winner.

## Read deeper when
| Situation | Call |
|---|---|
| Writing, tiling and reworking direction cards | `drip_guide moodboard/directions` |
| Presenting the board, asking with buttons, locking the choice | `drip_guide moodboard/presenting` |
