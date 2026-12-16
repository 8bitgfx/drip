## Craft digest
- **Simple:** one job and one primary action per view; the rest one level down. Pictures before paragraphs. Pickers before text fields.
- **Space:** 4 px base (4 8 12 16 24 32 48 64 96). Less space inside a group than between groups; siblings share padding exactly.
- **Type:** rank with weight before size. Big text -0.02em, body 0, small +0.01em; leading tightens as size grows. `tabular-nums` on anything that changes.
- **Colour:** neutral ground, one accent for actions. Brand colours only on the brand's own mark. No pure black on white; it must still read in greyscale.
- **Corners:** inner radius = outer - padding.
- **Stable:** reserve the size of images, data and errors; hover, selection and loading move nothing around them.
- **Motion:** feedback on pointer-down (`scale(0.97)`, 100-160 ms). UI 150-250 ms ease-out, or a spring with no bounce (damping 1.0, response 0.3-0.4 s); bounce only after a flick. Grow from the trigger, leave the way it came, reversible halfway. `transform` and `opacity` only. No motion on keyboard actions. Reduced motion: a short fade.
- **Targets:** 44 px on touch, with visible focus.
