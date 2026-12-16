# Icons

Good icons are nearly invisible. They come from one family, match the text beside them in optical weight, line up on the text's first line, and appear only where they help someone recognise or operate something faster than words. Remove one and you lose a cue, not a sticker.

**Library or drawn?** This guide covers library icons (the default for chrome). Custom icons requested, or no library fits: draw the set in code (`drip_guide icons/draw-icons`, `drip_guide icons/icon-styles`). Never mix the two.

## The procedure

1. **Check what exists** (`lucide-react`, `@phosphor-icons/react`, `@tabler/icons-react`, `@heroicons/react`, `@radix-ui/react-icons`, sprites). One family in use is the family; add no second.
2. **Choose a family if none**, matching the direction's type and radius (`drip_guide icons/families`). Write family, size, stroke and style in `DESIGN.md`.
3. **List where icons go.** Keep a spot only if the icon is the control, speeds a scan, or carries meaning the text does not.
4. **Find each glyph** with `icons_search` inside the family, by meaning. One glyph per meaning product-wide.
5. **Fetch** with `icons_get` (or import). Strip hard-coded fills and strokes; use `currentColor`.
6. **Size, weight, access** from the tables below. Then `fitcheck_shot` and zoom on toolbars and buttons.

## The craft

### 1. One family
- Do: Lucide everywhere, Simple Icons only for logos of real integrations.
- Don't: Lucide in the nav, Material in settings, a Font Awesome star in reviews.

Brand and AI logos: `icons_search({ query: "claude", brand: true })` returns the real marks, in their own colours or one colour. Keep their shape and colour, size them optically, one treatment per row.

### 2. Size on the grid

| Context | Text | Icon |
|---|---|---|
| Dense tables, inline meta, badges | 12-13px | 14-16px |
| Body, buttons, inputs, menu items | 14-16px | 16-20px |
| Nav bars, toolbars, tabs | 14-16px | 20px |
| Large buttons, mobile tab bar | 16-18px | 24px |
| Empty states, feature spots | - | 32-48px, sparingly |

- Render at the family's native grid (24 for most, Radix 15); odd sizes (19, 22px) blur lines. Inline next to text: `1em` to `1.25em`. Swap a glyph that smudges at its smallest size.

### 3. Stroke matches text weight

| Adjacent text | Stroke (24 grid) |
|---|---|
| Regular 400, 14-16px | 1.5 |
| Medium or semibold 500-600 | 2 |
| Bold 700, or a standalone emphasised icon | 2-2.5 |

One stroke width per surface. Lucide and Tabler take `strokeWidth`; Phosphor uses weights (light ~1.5, regular ~2, bold); Heroicons outline is fixed at 1.5. A thin-looking 16px icon wants a stroke step up, not a bigger size. `absoluteStrokeWidth` (Lucide) keeps weight equal across sizes.

### 4. Colour and state
Icons inherit `currentColor`; hover and active change colour, not glyph. Only selected may switch outline to filled (active tab, saved bookmark). Colour only for meaning (red destructive, green/amber status), with text or a shape change too (`drip_guide a11y`).

### 5. Optical alignment
- Multi-line text: align to the first line (`items-start`, top offset `(line-height - icon size) / 2`); single line: `items-center`.
- Icon-label gap: 6px at 14px text, 8px at 16px.

### 6. When NOT to use an icon

| Spot | Icon? |
|---|---|
| Icon-only button (close, more, edit) | Yes, named |
| Nav items, toolbar actions | Yes, with labels on desktop |
| File types, integrations, statuses; one per input (search, calendar) | Yes |
| Landing feature cards | Usually no: the tinted-square icon is the top AI tell; use a product detail, a number or nothing |
| Headings, benefit bullets, KPI labels, button labels, footer links | No |

### 7. Labels with icons
- Desktop nav and toolbars: icon plus label. Icon-only only for expert tools, with a tooltip (~500ms hover, immediate on focus) and an accessible name. Mobile tab bars: icon plus one-word label, 10-12px.
- May stand alone: search, close, menu, more, back, settings, share, play/pause, plus. All else gets a label.

### 8. Icon buttons and access

Pattern: `<button type="button" aria-label="Delete invoice">` holding `<Trash2 className="size-4" aria-hidden="true" />`, visible size `size-9`, a `before:-inset-1` pseudo-element for the touch area, `focus-visible:outline-2`.

- Name = action + object ("Delete invoice"), not "Trash".
- Visible 32-36px; hit area 44x44 on touch via a pseudo-element; never below 24x24.
- Decorative beside text: `aria-hidden="true"`. Meaningful standalone: `role="img"` plus `aria-label`. Toggles use `aria-pressed`, menu buttons `aria-expanded`. Focus ring on every icon button.

### 9. Direction (RTL)
Flip arrows, nav chevrons, send, undo/redo, align and indent glyphs (`[dir="rtl"] .icon-directional { scale: -1 1; }`); never logos, checkmarks, clocks, play, magnifiers.

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| Emoji as icons; sparkles on anything "AI" | The family's glyph naming the action, or none |
| Tinted rounded square above three feature cards | Delete the tiles; lead with the feature's visual |
| Arrow after every button; checkmark before every bullet | Remove; keep arrows only on external links and true next/previous |
| Sizes 18, 22, 26px | Snap to 16, 20, 24 |
| Icon-only nav, no labels or tooltips; `<div onClick>` around an SVG | Labels or tooltips plus names; `<button type="button" aria-label>` |
| Gear and sliders both "settings"; rainbow-coloured icons | One glyph per meaning; `currentColor` |

## Done when

- [ ] One family in the imports, plus brand marks for real integrations only; no emoji as icons (`fitcheck_lint` clean).
- [ ] Sizes 16, 20, 24 or 32-48; one stroke width per surface.
- [ ] Every icon-only control has an accessible name, focus ring and 24x24+ (44x44 touch) hit area; decorative icons `aria-hidden`.
- [ ] No feature tiles; no icons on headings, bullets or stat labels unless they carry meaning.
- [ ] Icons on the first text line, same weight as labels; family, size, stroke in `DESIGN.md`.

## Reference files

`drip_guide icons/families` (families compared, how to choose, name map for 40 actions), `drip_guide icons/draw-icons` (drawing a custom set, `ICONS.md`), `drip_guide icons/icon-styles` (the ten styles with numbers). Related: `drip_guide a11y`.

## Sources

Make Interfaces Feel Better, unslop-ui, Hallmark, Taste Skill, UI UX Pro Max (MIT), Impeccable and ronykax/skills draw-icons (Apache-2.0; see CREDITS.md).
