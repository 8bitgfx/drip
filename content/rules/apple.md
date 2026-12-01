# How Apple-grade interfaces are made

Apple is the finish bar, not the look. A Book may choose a loud, odd or brutal style; the finish rules below still apply under it: corners that nest, text that is ranked, motion that has weight, targets you can hit. This guide is our own reading of what makes that kind of interface feel resolved. Measured rules point at `craft/<id>` checks. Basics: `drip_guide craft`.

## Three principles
- **Clarity.** Readable from the smallest text to the largest, icons that say one thing precisely, colour that has a job. If a user must squint or guess, it fails. Test: at phone width, can you tell the primary action from three feet away?
- **Deference.** The interface steps back so the content leads. Chrome is quiet or translucent; the photo, the document, the data is the loudest thing. Bad: a 64 px toolbar of heavy buttons over a 200 px list. Good: a 44 px bar, hairline under it, the list owns the screen.
- **Depth.** Layers and motion explain where things are and where they came from. A sheet rises from the button that opened it and sits above a dimmed page. Depth is information; a shadow that explains nothing is decoration.

## Concentric corners
Where a rounded shape sits inside a rounded shape, the inner radius is the outer radius minus the gap between them: **inner = outer - padding**. Outer 24 with 8 padding means inner 16; outer 16 with 16 padding means inner 0.

```css
.card { --r: 24px; --pad: 8px; border-radius: var(--r); padding: var(--pad); }
.card > .thumb { border-radius: calc(var(--r) - var(--pad)); }
```
Bad: 16 inside 16 at 8 padding; the gap pinches at the corners. Measured by `craft/concentric` (more than 4 px off, with both radii over 0).

## Continuous corners
A plain circular arc meets the straight edge with a visible kink in curvature. Continuous (squircle) corners ease in, so large surfaces look machined. Use them on surfaces above 12 px radius; below that the difference is invisible.
```css
.surface { border-radius: 28px; }
@supports (corner-shape: squircle) { .surface { corner-shape: squircle; border-radius: 34px; } }
```
Squircle corners read slightly smaller, so add about 20% to the radius. Fallback: the plain radius, or an SVG `clip-path`/mask path for hero shapes.

## Materials
- A material is a translucent surface with background blur over the content behind it, used for **chrome**: bars, sheets, popovers, sidebars. Never for content cards.
- Recipe: `background: oklch(0.98 0 0 / 0.72); backdrop-filter: blur(20px) saturate(1.6);` with a solid fallback in `@supports not (backdrop-filter: blur(1px))`.
- Separate with a hairline (1 px, ink at 8-12%) instead of a heavy border. Text on a material must still pass 4.5:1 against the worst content scrolling under it.
- One material layer per view. Glass on glass turns to mud. Instead of a 1 px divider, fade a gradient where content meets the bar. Over blur, use heavier text and +0.01em tracking, not grey.

## Text-style hierarchy
Use a small set of named text styles, not ad-hoc sizes: large title, title 1, 2, 3, headline, body, callout, subhead, footnote, caption. Each role fixes size, weight and leading in one token.
- Rank with **weight before size**: a semibold 17 beats a regular 22 as a heading in dense UI.
- Respect the user's text size: set sizes in `rem`, test at 130%, let the layout reflow, never clip.
- Body 16-17 px minimum; footnotes never below 12.
- Tracking depends on size: display about -0.02em, body 0, small +0.01em. Leading tightens as size grows.

## Layout and targets
- Use layout margins (16 px phone, 20-24 tablet) and respect safe areas: `padding: max(16px, env(safe-area-inset-left))`.
- Content first: the main thing sits where the eye lands and the controls wrap around it.
- Every control has a **44 x 44 point** hit area, even if the glyph is 20 (`craft/target`): pad it, or extend with `::before { inset: -12px }`.

## Colour
- **One tint colour** for everything interactive: links, toggles, the primary button, selection. Everything else is neutral. A second interactive hue confuses what is tappable.
- Semantic colours (success, warn, danger) behave like system colours: same meaning on every screen, with an icon or word.
- On materials, let some colour through (saturate the backdrop) so text stays lively instead of grey.
- Dark mode is full parity: every screen, every state, designed, not inverted (`color/dark-mode`).

## Motion
- Use springs, not linear tweens: **damping 1.0** (no overshoot), response 0.3-0.5 s. Use about 0.8 only after momentum (a flick or throw); sheets 0.8/0.3, rotation 0.8/0.4, repositioning 1.0/0.4. In CSS (no gesture): `cubic-bezier(0.2, 0.9, 0.3, 1)`, 350 ms.
- **Feedback on pointer-down**, 1:1 tracking while dragging, rubber-band at edges: `o*D*0.55/(D+0.55*|o|)`.
- **Continuity.** Motion starts from what the user touched: a card grows from its own rect, a sheet from its trigger.
- **Interruptible.** Tapping mid-transition reverses from the current position; nothing locks input. No CSS transitions on gesture-driven motion. Enter and exit along the same path.
- Animate `transform` and `opacity` only. Under `prefers-reduced-motion`, swap movement for a 150 ms fade; also honour `prefers-reduced-transparency` (solid surface, no blur) and `prefers-contrast: more`.

## Symbols and text
Icons scale with the text beside them, and their stroke weight matches the text weight: regular text, regular strokes; semibold text, heavier strokes. Size near the cap height, centred on the x-height. Measured by `craft/icon-size`, `craft/icon-baseline` and `craft/icon-weight`. One family only (`craft/icon-family`).

## Restraint
One primary action per view. No decoration that does not explain something. If removing an effect changes nothing the user understands, remove it. Most of the finish is what you left out.

Depth on fluid motion, gestures and materials: drip_guide interaction/fluid-interfaces.
