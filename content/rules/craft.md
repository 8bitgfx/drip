# Craft: the rules under every style

These hold whatever the Book says. A loud style changes the look; it does not excuse a crooked finish. Each rule names the `craft/<id>` check that measures it in `fitcheck_shot`. Depth: `drip_guide color`, `color/harmonies`, `color/proportion`, `layout/spacing`, `polish/surfaces`, `apple`.

## Colour theory
- **Hue, value, chroma.** Hue is the family, value (OKLCH L) is light to dark, chroma is strength. Value carries hierarchy. Squint, or look at it in greyscale: the order of importance must survive. If two things differ only in hue, they will fight.
- **Harmonies.** Monochrome (one hue, calm, can go flat). Analogous (hues within 30-60 degrees, rich, low tension). Complementary (180 apart, loud; keep one side tiny). Split-complementary (the accent sits 150 and 210 from the base, easier than a straight pair). Triadic (120 apart, playful; one leads, two assist). Worked palettes: `color/harmonies`.
- **Temperature.** Warm advances, cool recedes. Put the warm accent on a cool ground to pull it forward. Simultaneous contrast: a neutral grey looks warm beside blue and cool beside orange, so tune greys beside their neighbours.
- **Saturation is a budget.** The most saturated colour is the rarest. Chroma 0.15+ on more than a few percent of the page is a shout.
- **Tinted neutrals.** Greys carry a trace of the brand hue, chroma 0.005-0.02. Never pure black on pure white over large areas: ink L 15-24%, ground L 96-99%.

```css
/* Bad */ body { color: #000; background: #fff; }
/* Good */ body { color: oklch(0.2 0.012 255); background: oklch(0.975 0.006 255); }
```

## Proportion
Count by painted area, not by element count. Default **60/30/10**: dominant ground, secondary surfaces and ink, accent. Calm pages (docs, editorial, wellness) go **70/20/10**. Dark product UI goes **80/15/5**: the accent is a signal, not a surface. Area counting and the measurement: `color/proportion`.
- The accent marks the one primary action and the signal states. Nothing decorative wears it.
- Bad: coloured icons, tags, rules and headings in the accent, 22% of the page. Good: accent on the button and the current item, 7%.
- Measured by `craft/accent-overuse` (accent over 12%), `craft/no-dominant` (dominant under 50%), `craft/too-many-hues` (over 3 hue families above 2% each). Photo-led pages are exempt: images are not counted.

## Palette construction
- Build in OKLCH: one **10-step tonal ramp** per hue, equal lightness steps (L 97, 92, 85, 76, 66, 56, 46, 36, 26, 16), chroma easing down at both ends.
- Map **roles** onto ramps: ground, surface, raised, text, text-muted, border, accent, accent-text, focus, success, warn, danger. Components use roles, never steps.
- Check every pair with `palette_check`: 4.5:1 body, 3:1 large text and UI parts.
- Dark mode is rebuilt from the ramps (`color/dark-mode`), never inverted.

## Spacing
- **Scale:** 4 px base, 8 px rhythm: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Everything else is off-scale (`craft/off-scale` fires when over 15% of values are).
- **Internal at most external.** Space inside a group is smaller than the space between groups: 12 inside, 32 between. Bad: 24 inside and 24 between, so nothing groups.
- **Siblings share padding.** A grid of cards with one at 24 px and the rest at 20 px reads as a bug (`craft/padding-mismatch`, over 2 px apart). A centred block with 24 left and 16 right is `craft/lopsided`.
- **Optical padding.** A button with an icon on one side takes 2-4 px less on the icon side: `padding: 0 16px 0 12px`.
- **Vertical rhythm.** Section top and bottom padding match within 25% unless a reason (a band, a divider) says otherwise (`craft/rhythm`).
Depth and CSS pairs: `layout/spacing`.

## Optics
- **Optical over mathematical.** Circles and points overshoot flat edges by 1-3% to look the same size. A play triangle sits right of centre, toward its mass: `translate: 6% 0`. Check with `optical_center` (`craft/icon-optical`, off by over 6% of the box).
- **Icons sit on the text.** Icon box 0.9-1.3x the label's cap height (`craft/icon-size`), centred on the x-height centre, not the line box (`craft/icon-baseline`, over 1.5 px off).
- **One icon family, one stroke weight**, matched to the text: regular text with 1.5 px strokes at 24 px, semibold text with 2 px. Strokes in one row that differ by over 0.5 px raise `craft/icon-weight`; several families raise `craft/icon-family`.

## Artist rules
- **Focal point.** Weight comes from size, contrast, saturation and isolation. Give one thing most of it; add up to the point where the second thing is clearly second.
- **Gestalt.** Proximity groups, similarity relates, continuity leads the eye, closure lets you imply a shape, figure/ground decides what reads as object.
- **Grids as a start.** Thirds and the golden section (about 62/38) are first sketches, not laws. Rhythm is repetition with one variation: seven equal items and one different.
- **Negative space is a shape.** Design the empty area like the full one. Value structure before colour: lay out three tones first.
- **Edges.** Hard edges pull the eye; soft ones let it rest. Put the hard edge on the focal point.
- Limit the palette before limiting the ideas.

## Type craft
- **Scale:** modular, ratio 1.2-1.333 for UI, 1.5+ for editorial display.
- **Measure:** 45-80 characters per line, about 65 ideal (`craft/measure`): `max-width: 65ch`.
- **Leading tightens as size grows:** body 1.5-1.6, headings 1.2-1.3, display 1.0-1.1 (`craft/leading`: body under 1.3, display over 1.25).
- **Tracking:** display above 48 px takes -0.01 to -0.03em (`craft/display-tracking`); small caps and all-caps labels take +0.04 to +0.1em.
- Hanging punctuation on big quotes (`hanging-punctuation: first`, or `text-indent: -0.4em`). Tabular figures in tables: `font-variant-numeric: tabular-nums`.
- Touch targets 44x44 at phone width (`craft/target`).
