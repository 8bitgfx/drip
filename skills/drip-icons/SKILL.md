---
name: drip-icons
description: Icon rules - choosing, sizing and placing icons from libraries such as Lucide, Phosphor, Tabler or Heroicons, drawing a custom icon set in code (the draw-icons method, ten styles), icon buttons, toolbars, nav icons and integration logos. Use when adding, drawing or fixing icons, or when a screen uses emoji as icons, mixes icon sets or puts an icon on every heading.
user-invocable: false
disable-model-invocation: true
---

# Icons (Drip)

Applies to every icon on a page. Call `drip_guide icons` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

**Choose first.** Library icons (`icons_search`) for product chrome: the default. A drawn set, by the draw-icons method (`drip_guide icons/draw-icons`), only when the user asks for custom icons, when the Book says so, or when no library fits the product's look. `/drip:icons` starts a drawn set.

Library icons:
- One icon family per project, chosen once and written in `DESIGN.md`; brand marks are the only second source.
- Never emoji or Unicode symbols as icons.
- Sizes on the family's grid (16, 20, 24); stroke follows the text beside it; icons are `currentColor`.
- Every icon-only control has an accessible name; an icon must carry meaning or be the control.

Drawn sets:
- `ICONS.md` at the project root is the spec: read it first, keep it current.
- Draw in code from computed geometry, never from remembered library paths; `currentColor` only; one unit is one display pixel at the main size.
- Every trait (weight, corners, tones, gaps) is the same in every icon; judge on `art_sheet` at 16, 24 and 32, then `art_lint`.

## Read deeper when
| Situation | Call |
|---|---|
| The families compared, a name map for 40 common actions | `drip_guide icons/families` |
| Drawing a set: list, style, size, draw, look, show, integrate, `ICONS.md` | `drip_guide icons/draw-icons` |
| The ten styles (Classic, Jelly, Slab, Notdog, Chisel, Etch, Vellum, Thumbprint, Whiteboard, Pixel) with numbers | `drip_guide icons/icon-styles` |
