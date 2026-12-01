---
description: Draw a custom icon set in code (the draw-icons method) in a named style - Classic, Jelly, Slab, Notdog, Chisel, Etch, Vellum, Thumbprint, Whiteboard or Pixel - fitted to your product
argument-hint: <the set or the style, e.g. "a Jelly icon set for the dashboard", "redraw our icons in pixel style", "add an icon for invoices to ICONS.md's style">
model: opus
---
Icons request: $ARGUMENTS

Load the `drip-icons` skill and follow its drawn-set path: `drip_start` with this request and mode "art", then `drip_guide icons/draw-icons` and `drip_guide icons/icon-styles`. List the icons, find the style (`ICONS.md` first), draw in code, judge on `art_sheet` at 16, 24 and 32, run `art_lint`, show 3-4 candidates in the real UI, integrate, keep `ICONS.md`.
