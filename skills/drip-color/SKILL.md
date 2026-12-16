---
name: drip-color
description: Colour rules - palettes, harmonies, 60/30/10 proportion, brand and accent colour, tinted neutrals, OKLCH ramps, contrast, dark mode, state colours, gradients, grain and palettes taken from a reference image. Use when choosing or fixing colour, or when a UI looks generic, flat, too colourful or AI-made. Part of Drip.
user-invocable: false
disable-model-invocation: true
---

# Colour (Drip)

Applies to any palette, theme or colour fix. Call `drip_guide color` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

## Rules you must not break
1. Work in OKLCH. Hierarchy lives in value: the design must still read in greyscale.
2. Proportion by painted area: 60/30/10 by default, 70/20/10 for calm pages, 80/15/5 for dark product UI.
3. One accent, only on the primary action, selection, focus and signal states; under 12% of the page (`craft/accent-overuse`).
4. One dominant colour over 50% of the area (`craft/no-dominant`); at most 3 hue families (`craft/too-many-hues`).
5. Neutrals carry the UI and are tinted (chroma 0.005-0.02); never pure `#000` on `#fff` over large areas.
6. Body text 4.5:1; large text and UI parts 3:1, in every theme (`palette_check`); colour is never the only signal.
7. Dark mode is re-derived from the ramps, never inverted.
8. No violet/indigo accent unless the brand or the user asks. Never replace a confirmed brand colour.

## Tools
- `palette_generate` — ramps and tokens from the accent; `palette_check` — contrast of every pair
- `palette_from_image` — the colours and shares of a reference; `gradient_mesh` — gradients with grain

## Read deeper when
| Situation | Call |
|---|---|
| Choosing how hues relate (hue maths, worked palettes) | `drip_guide color/harmonies` |
| Planning or fixing how much of each colour (60/30/10, area counting, `craft/accent-overuse`) | `drip_guide color/proportion` |
| Building or fixing the dark theme | `drip_guide color/dark-mode` |
| Gradients, mesh, grain, glows, backgrounds | `drip_guide color/gradients` |
| A starting palette by mood or product type | `drip_guide color/palettes-by-mood` |
| State, hover, focus and link colours, data colours, or a colour tell to fix | `drip_guide color/signals` |
| The craft checks, spacing, optics | `drip_guide craft` |
