# Colour signals: states, links, data and slop tells

Depth for `drip_guide color`: state colours, interaction states, links, browser surfaces, colour taken from references, data colours and the generated-colour tells with their fixes.

## State colours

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

## Interaction states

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

## Links

Body links: accent colour or text colour with an underline (`text-underline-offset: 0.2em`, thickness 1px, 2px on hover). An underline beats colour alone for links in running text. Navigation links do not need underlines; their position says they are links.

## Browser surfaces

Theme what the browser draws, or the page looks assembled: `::selection` (accent-subtle background, text colour), `caret-color: var(--accent)`, `accent-color: var(--accent)` for native checkboxes, radios and ranges, `scrollbar-color` in dark themes, the focus ring. These are cheap and almost always forgotten.

## Colour from references

1. Study the shot with `refs_view`: where is the colour, and how much of it? Write it down ("one coral accent on CTAs only, warm paper ground, ink not black").
2. `palette_from_image` to read the actual values and shares.
3. Take the *relationship* (warm ground + one hot accent, cool greys + muted teal), then rebuild it with `palette_generate` from your chosen accent. Never copy a reference's palette one-to-one.
4. Check that your accent is not the reference brand's signature colour (Stripe's blurple, Spotify's green) unless you are that brand.

## Data colours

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

## Sources
- Impeccable (Apache-2.0): colour as roles not swatches, strategy before hue, OKLCH ramps with chroma falling near the extremes, explicit colours over alpha chains, contrast table.
- Hallmark (MIT): the four layers with L/C ranges, colour postures, accent footprint, dark re-derivation, gradient and glow bans.
- Taste Skill (MIT): the 90-95% neutral interface, one accent with its share, the violet rule, highlight by contrast not colour.
- UI UX Pro Max (MIT): product-type palettes, semantic colour tokens, colour-not-only, data colour guidance, state contrast.
- Make Interfaces Feel Better (MIT): neutral image outlines, shadow rings in dark mode.
- Anthropic frontend-design: inspiration only (the list of generated-design defaults), paraphrased.
