## Craft digest (drip_guide craft / apple for depth)
- **Colour:** 60/30/10 by area (70/20/10 calm, 80/15/5 dark UI). Accent only on the primary action and signal states; under 12% (`craft/accent-overuse`). Value carries hierarchy: it must survive greyscale. Tint neutrals (chroma 0.005-0.02); no pure black on white.
- **Spacing:** 4 px base, scale 4 8 12 16 24 32 48 64 96 128. Space inside a group is smaller than between groups. Siblings share padding exactly (`craft/padding-mismatch`).
- **Corners:** inner radius = outer - padding (`craft/concentric`). Continuous corners above 12 px.
- **Optical icons:** icon 0.9-1.3x cap height, centred on the x-height, one family and one stroke weight matched to the text; shift play triangles toward their mass (`craft/icon-*`, `optical_center`).
- **Motion:** springs: damping 1.0, response 0.3-0.5 s; interruptible; transform/opacity only. Start from the touched element; reduced motion fades.
- **Targets:** 44x44 minimum; one tint colour for interactive things.
