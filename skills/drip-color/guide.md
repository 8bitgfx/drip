# Colour

Good colour is mostly one thing, a little of a second, and a rare third, all organised by value. The ground, surfaces, ink and lines do most of the work and are tuned so text reads and groups separate without boxes. One accent marks what you can act on and where you are; because it is rare, the eye finds it at once. States (error, success, warning) mean the same everywhere and never rely on hue alone. Dark mode is its own composed rendering of the same roles. Every colour has a role, and you could say what it is. The rules below are measured on the rendered page by the `craft/*` checks in `fitcheck_shot` (ids in `drip_guide craft`).

## Theory in ten lines

1. **Hue, value, chroma.** Hue is the family, value (OKLCH L) is light to dark, chroma is strength. Hierarchy lives in value: squint, or greyscale the screenshot; the order of importance must survive. Hue only labels.
2. **Temperature.** Warm advances, cool recedes. A warm accent on a cool ground leaps forward; a cool accent on a warm ground sinks.
3. **Simultaneous contrast.** A colour shifts toward the opposite of its neighbour: a neutral grey beside blue looks warm, beside orange looks cool. Tune neutrals beside the real accent, not on a blank canvas.
4. **Saturation is a budget.** The most saturated colour is the rarest. Chroma 0.15+ on more than a few percent of the area reads as a shout.
5. **Tinted neutrals.** Greys carry a trace of the brand hue, chroma 0.005-0.02. Never pure black on pure white over large areas.
6. **Harmonies are relationships, not recipes.** Pick one (monochrome, analogous, complementary, split-complementary, triadic) with its hue maths, then spend it unevenly: `drip_guide color/harmonies`.
7. **Proportion decides the mood.** 60/30/10 by painted area is the default, 70/20/10 for calm pages, 80/15/5 for dark product UI: `drip_guide color/proportion`.
8. **The accent has a job.** The primary action and the signal states. Nothing decorative.
9. **Limit the palette before limiting the ideas.** Three hue families on a page is the ceiling (`craft/too-many-hues`).
10. **Dark mode is rebuilt from the ramps**, not inverted: `drip_guide color/dark-mode`.

## The procedure

1. **Read what exists.** Brand colours, the token file, `DESIGN.md`, logos. A confirmed brand colour is a constraint, not a suggestion. Never replace a brand palette under the name of "improving" it.
2. **Name the strategy before picking a hue.** One line: temperature, harmony, proportion (60/30/10, 70/20/10 or 80/15/5), light or dark first, and why the use scene asks for it (an office monitor all day, a phone in sunlight, a dark studio).
3. **Find the accent.** From the chosen board direction, the brand, or a reference: `palette_from_image` on the reference the user liked most (the largest shares are usually ground and neutrals; the accent is often a small share with high chroma). Choose the hue from the product's world (its material, its place, its subject), never from a category habit (blue for finance, green for health).
4. **Generate the system.** `palette_generate` with the accent hex. `neutralTint` 0 for pure greys, 0.008-0.015 to tint toward the accent. You get ramps (50-950) for accent, neutral and the states, light and dark semantic tokens and a contrast report.
5. **Assign roles.** Map ramp steps to semantic tokens (table below). A token per step is not a palette.
6. **Check every pair.** `palette_check` on: text, muted text, link and placeholder on each surface; text on accent; text on each state fill; focus ring on surface; input border on surface. Both themes. Fix by moving lightness, never by lowering the requirement.
7. **Apply with proportion.** Build one real screen and squint: the accent lands on the primary action and the current location, nowhere else. Then run `fitcheck_shot` and read the number line (`dominant 64% · secondary 27% · accent 9%`).
8. **Hand the tokens to the system step** (`drip_guide system`) and record the palette, the harmony and the proportion in DESIGN.md with named rules.

On a tweak: use the existing tokens; never add a new hue to fix one element.

## The craft

### Value structure first
Before any hue, assign three tones: ground, mid (surfaces and secondary text), ink or accent. Lay the layout out in those, then add hue. If the design only works in colour, the hierarchy is hue-only and will fail colour-blind users and the squint test.

- **Do** keep the accent's L at least 25 points from its neighbours' L, so it still reads in greyscale.
- **Don't** pair two mid-value colours of different hue (a mid blue beside a mid orange vibrates and has no order).

### Proportion

60/30/10 by painted area (dominant, secondary, accent). Count it and defend it: `drip_guide color/proportion`.

| Mix | Use | Accent carries |
|---|---|---|
| 60/30/10 | default: landing pages, marketing | primary action, signals, one hero moment |
| 70/20/10 | calm: docs, editorial, wellness, finance | the primary action only |
| 80/15/5 | dark product UI, dashboards, tools | primary action, selection, signals |

- **Do** write the mix in DESIGN.md. A committed brand ground (a hero painted in the brand colour) is the dominant, not accent overuse.
- **Don't** let the accent pass 12% (`craft/accent-overuse`) or let no colour reach 50% (`craft/no-dominant`). Five small accents read as noise; one region of strong colour reads as a decision.

### Harmony in one table

| Harmony | Hue maths (from base H) | Use | Risk |
|---|---|---|---|
| Monochrome | one hue, L and C vary | calm, serious, tools | flat without a value range |
| Analogous | H, H+30, H-30 | warm, natural, brand-led | neighbours too close in value |
| Complementary | H, H+180 | punchy; a tiny accent on a big ground | vibrates at equal areas |
| Split-complementary | H, H+150, H+210 | an accent easier to live with than a straight pair | needs a value gap |
| Triadic | H, H+120, H+240 | playful, editorial, kids | garish; one must lead |

Worked palettes in OKLCH: `drip_guide color/harmonies`.

### OKLCH numbers

`oklch(L C H)`: L lightness 0-100%, C chroma (colourfulness) 0-~0.37, H hue angle 0-360.

| Hue range | Reads as |
|---|---|
| 20-40 | red, rust, coral |
| 50-80 | orange, amber, ochre |
| 85-110 | yellow, olive |
| 130-160 | green |
| 170-200 | teal, cyan |
| 220-260 | blue |
| 270-320 | violet, purple (the AI default; avoid unless asked) |
| 330-360 | magenta, rose, crimson |

| Role | L | C |
|---|---|---|
| Light ground | 96-99% | 0-0.012 |
| Light surface (cards) | 98-100% | 0-0.008 |
| Hairline on light | 88-93% | 0.005-0.015 |
| Muted text on light | 42-52% | 0.01-0.02 |
| Ink on light | 15-24% | 0.005-0.02 |
| Accent fill (light theme) | 45-65% | 0.12-0.22 |
| Accent subtle background | 93-97% | 0.02-0.05 |
| Dark ground | 12-18% | 0.005-0.015 |
| Ink on dark | 92-96% | 0.005-0.015 |

- **Do** keep hue fixed and move L to make a ramp, lowering C near white and near black (high chroma at L 97% or L 15% looks fluorescent or muddy).
- **Don't** build ramps in HSL. HSL "50% lightness" yellow and blue differ wildly in perceived brightness; OKLCH L does not.
- **Do** expect some hues to clip: very saturated cyan, green and yellow at mid L may fall outside sRGB. Browsers map them, but check the hex `palette_generate` prints.
- Tint greys toward the page hue with a chroma of 0.004-0.015, or keep them pure grey; never default Tailwind `slate`/`gray` as a brand.
- In dark mode the accent loses 0.02-0.04 chroma and gains 5-10% L; shadows become rings.

### The four layers

1. **Ground.** The page. Near white or near black, faintly tinted.
2. **Surfaces.** Cards, panels, inputs, menus. In light themes, white or 1-3% L from the ground; in dark themes, each level 3-4% L lighter.
3. **Ink and lines.** Text in 2-3 tones (text, muted, subtle) and borders in 2 (border, border-strong).
4. **Signal.** One accent, plus state colours. These are the only saturated colours in the interface.

- **Do** separate surfaces with a small L step or a hairline, not both plus a shadow.
- **Don't** put pure white cards on a cream page (looks like paper scraps) or pure grey `#f3f4f6` panels on a warm page (looks dirty). Tint everything from the same hue.

### Semantic roles from the ramps

| Token | Light | Dark |
|---|---|---|
| `bg` | neutral 50 | neutral 950 |
| `surface` | white or neutral 50 | neutral 900 |
| `surface-raised` | neutral 100 | neutral 800 |
| `text` | neutral 900-950 | neutral 50 |
| `text-muted` | neutral 600 | neutral 400 |
| `border` | neutral 200 | neutral 800 (or L ~28-32%) |
| `accent` | accent 600 (700 if the seed is light) | accent 400 |
| `accent-hover` | accent 700 | accent 300 |
| `accent-subtle` | accent 50-100 | accent 900-950 |
| `on-accent` | white | neutral 950 |
| `focus` | accent 500-600 | accent 400 |

Always confirm with `palette_check`; ramps from very light seeds (yellow, lime) need darker steps for text.

### Contrast numbers

| Pair | WCAG AA | Target |
|---|---|---|
| Body text (under 24px regular, under 18.66px bold) | 4.5:1 | 7:1 for long reading |
| Large text (24px+, or 18.66px+ bold) | 3:1 | 4.5:1 |
| Muted text, placeholders, captions | 4.5:1 | 4.5:1 |
| Icons that carry meaning, input borders, focus ring, chart marks | 3:1 against what touches them | |
| Disabled controls | exempt | still legible, about 3:1 |
| Text on a photo | 4.5:1 on the actual pixels under it | use a solid plate or a calm dark area, not a gradient scrim over a busy image |

- **Do** check against the real surface the text sits on (a card, a hover row, a selected row), not only the page ground.
- **Don't** fix a failing grey by making the font bigger. Fix the colour.
- APCA (Lc 60 for body, Lc 45 for large/UI) is a better model for dark themes; use it as a second opinion, ship to WCAG.

### State colours

| State | Typical hue | Light fill / text | Note |
|---|---|---|---|
| Danger / error | 25-30 | L ~55% C 0.19 / L ~45% for text | never the same as a red brand accent: shift hue or lightness |
| Warning | 70-85 | fill L ~78% with dark text; text tone L ~45% C 0.12 | yellow fails on white as text; use the dark amber tone |
| Success | 145-160 | L ~55% C 0.13 / L ~42% for text | avoid pure 120 green, it reads as neon |
| Info | 230-250 | L ~55% C 0.12 | often just the neutral or the accent; add only if needed |

- Each state has three tones: fill (badge, banner icon), subtle background (banner), text (inline message). Check each.
- **Do** pair every state colour with an icon or word ("Payment failed", a warning triangle).
- **Don't** use red and green as the only difference between two things (8% of men cannot separate them).
- **Don't** colour body copy in state colours; colour the icon and the label.

### Interaction states

| State | Rule of thumb in OKLCH |
|---|---|
| Hover on accent fill | L -4 to -6% in light theme, +4 to +6% in dark |
| Pressed | L -8 to -10% (light), or the hover colour plus a 0.97-0.98 scale |
| Hover on neutral row/button | the `surface-raised` tone, or accent-subtle for selected-ish |
| Selected | accent-subtle background + accent text or a 2px accent indicator |
| Focus | 2px ring in `focus`, 2px offset, 3:1 against both the control and the ground |
| Disabled | 50-55% opacity plus `cursor: not-allowed` plus the real `disabled` attribute |
| Visited link | only on content sites; a quieter tone of the link colour |

- **Do** make hover one step of change (a colour step or a background), not colour + shadow + scale + underline at once.
- **Don't** use opacity to make "lighter" versions of colours for text or borders. Alpha makes contrast depend on what is behind; use explicit tokens. Alpha is for overlays, scrims and shadows.

### Links

Body links: accent colour or text colour with an underline (`text-underline-offset: 0.2em`, thickness 1px, 2px on hover). An underline beats colour alone for links in running text. Navigation links do not need underlines; their position says they are links.

### Browser surfaces

Theme what the browser draws, or the page looks assembled: `::selection` (accent-subtle background, text colour), `caret-color: var(--accent)`, `accent-color: var(--accent)` for native checkboxes, radios and ranges, `scrollbar-color` in dark themes, the focus ring. These are cheap and almost always forgotten.

### Colour from references

1. Study the shot with `refs_view`: where is the colour, and how much of it? Write it down ("one coral accent on CTAs only, warm paper ground, ink not black").
2. `palette_from_image` to read the actual values and shares.
3. Take the *relationship* (warm ground + one hot accent, cool greys + muted teal), then rebuild it with `palette_generate` from your chosen accent. Never copy a reference's palette one-to-one.
4. Check that your accent is not the reference brand's signature colour (Stripe's blurple, Spotify's green) unless you are that brand.

### Data colours

- Categorical series: 5-8 at most, distinct in lightness as well as hue, so they survive greyscale and colour-blindness. Beyond 8, group or use direct labels.
- Sequential: one hue, lightness steps (light = low, dark = high on a light ground).
- Diverging: two hues around a meaningful middle (zero, average), neutral in the centre.
- The one series the chart argues from gets the accent; the rest go neutral.
- Gridlines at the border token, data marks 3:1 against the ground, labels 4.5:1.

## Slop tells (and the fix)

| Tell | Fix |
|---|---|
| Purple-to-blue or purple-to-pink gradient hero, indigo-500 buttons | Accent from the product's world; gradients in one hue family, or none |
| Violet/lavender accent with no reason | Rotate toward blue (~250) or rose (~345), or pick from the brand |
| Rainbow: every card, icon and tag a different colour | Neutrals + one accent; categories get labels, not hues |
| Grey text on a coloured band or button | Text tinted from the surface hue, or the surface's `on-` token |
| Grey-on-grey: `#9ca3af` text on `#f3f4f6` | Muted text at L 42-52% on light grounds; check 4.5:1 |
| Pure `#000` on `#fff`, or `#000` dark mode | Tinted ink L 15-24%; dark ground L 12-18% |
| Cream `#F4F1EA` + terracotta `#D97757` + serif, unasked | A ground and accent chosen for this subject, not the generated "tasteful" default |
| Near-black page with one acid-green or neon accent, unasked | Only when the subject is genuinely nocturnal or technical and the direction chose it |
| Gradient text on headlines | Solid ink; emphasis from size or weight |
| Neon glow shadows / coloured halos on dark | Elevation by lightness and a 1px ring |
| Accent on every heading, icon and border | Accent on action, selection, focus; headings in ink |
| Tailwind default `blue-500` / `gray-*` as the whole palette | `palette_generate` from the direction's accent |
| Semi-transparent white panels stacked on a gradient (glass everywhere) | Solid surfaces; blur only for overlays that float over content |
| Red error border with no message or icon | Icon + message under the field + border |
| Status shown by a coloured dot alone | Dot + word ("Live", "Paused") |
| Dark mode made by inverting colours | Re-derived dark tokens (`drip_guide color/dark-mode`) |

## Done when
- [ ] Palette is in OKLCH tokens; no raw colours in components.
- [ ] The harmony and the proportion (60/30/10, 70/20/10 or 80/15/5) are in DESIGN.md, and `fitcheck_shot` shows the measured split inside it.
- [ ] One accent: it sits on the primary action, the current location and focus, and covers under 12% (calm pages under 8%).
- [ ] The design reads in greyscale: the order of importance survives.
- [ ] Neutrals share one tint (or none); no pure #000 on #fff for large areas.
- [ ] `palette_check` passes for every text/surface pair, muted text, text on accent, state tones, focus ring and input borders, in every shipped theme.
- [ ] Every state colour is paired with an icon or text.
- [ ] No gradient text, no purple-blue/purple-pink default gradient, no glow shadows.
- [ ] `::selection`, caret, native control `accent-color` and focus ring use the palette.

## Reference files
- `drip_guide color/harmonies` — each harmony with its OKLCH hue maths and a worked palette
- `drip_guide color/proportion` — 60/30/10 and its variants, how to count area, how `craft/accent-overuse` measures it
- `drip_guide color/dark-mode` — re-deriving every token for dark, elevation, images, charts, testing
- `drip_guide color/gradients` — gradients, mesh gradients, grain, glows and backgrounds that do not look generated
- `drip_guide color/palettes-by-mood` — starting points by mood and product type, and how to make them your own
- Related: `drip_guide craft` (all craft checks), `drip_guide layout/spacing`, `drip_guide apple`

## Sources
- Impeccable (Apache-2.0): colour as roles not swatches, strategy before hue, OKLCH ramps with chroma falling near the extremes, explicit colours over alpha chains, contrast table.
- Hallmark (MIT): the four layers with L/C ranges, colour postures, accent footprint, dark re-derivation, gradient and glow bans.
- Taste Skill (MIT): the 90-95% neutral interface, one accent with its share, the violet rule, highlight by contrast not colour.
- UI UX Pro Max (MIT): product-type palettes, semantic colour tokens, colour-not-only, data colour guidance, state contrast.
- Make Interfaces Feel Better (MIT): neutral image outlines, shadow rings in dark mode.
- Anthropic frontend-design: inspiration only (the list of generated-design defaults), paraphrased.
