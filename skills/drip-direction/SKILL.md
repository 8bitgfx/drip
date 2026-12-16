---
name: drip-direction
description: The direction step of Drip's full loop - choosing a look and committing to it as a thesis, with genres and their breaks_if tokens, the Tasteful AI anti-genre and alternatives that really differ. Use when a style is open, a design looks generic, or after a moodboard choice, before tokens or UI.
user-invocable: false
disable-model-invocation: true
---

# Direction (Drip)

Full-loop step after the board; the fast loop takes its direction from `layout_deal` and the references. Call `drip_guide direction` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- One idea per surface, written as a thesis: what it leads with, and the category default it refuses. It follows the Book (`drip_book`: Muse, idea, Signature, refuse list); a genre is a means to the Muse, never a default.
- Light or dark comes from the scene sentence (who, where, under what light), never from habit.
- One genre leads; no hybrids. Check the built CSS against its `breaks_if` list.
- The chosen direction is locked: sharpen it, never swap its idea, palette or type voice without asking.

## Read deeper when
| Situation | Call |
|---|---|
| Getting directions that differ in idea, not in paint | `drip_guide direction/alternatives` |
| A working catalogue of genres and what breaks each | `drip_guide direction/genres` |
