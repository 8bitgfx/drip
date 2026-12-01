# Spacing: the system in depth

Spacing is the invisible half of a design. Done well nobody notices it; done badly everything looks slightly wrong and nobody can say why. The system is small: one scale, one proximity rule, matched padding for siblings, optical corrections, and a rhythm per section. Every rule here is measured by a `craft/*` check in `fitcheck_shot` (full list: `drip_guide craft`).

## 1. The scale

Base 4 px, working rhythm 8 px:

| Token | px | Typical use |
|---|---|---|
| `--space-1` | 4 | icon to label, tight inline gaps |
| `--space-2` | 8 | inside chips, between a label and its field |
| `--space-3` | 12 | inside small cards, list row padding (vertical) |
| `--space-4` | 16 | card padding, gutters on phones, field gaps |
| `--space-5` | 24 | card padding on desktop, between related groups |
| `--space-6` | 32 | between groups, form sections |
| `--space-7` | 48 | between blocks, section padding on phones |
| `--space-8` | 64 | section padding on tablets |
| `--space-9` | 96 | section padding on desktop |
| `--space-10` | 128 | hero and statement sections |

```css
:root { --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px; --space-9: 96px; --space-10: 128px; }
```

- **Bad** `padding: 13px 22px; margin-top: 37px;`
- **Good** `padding: var(--space-3) var(--space-5); margin-top: var(--space-6);`
- Half-steps (2 px) are allowed for hairlines and optical nudges only.
- `craft/off-scale` (warn) fires when more than 15% of the measured padding, margin and gap values are not multiples of 4 and not a `--space-*` token. Fluid `clamp()` values are fine if their ends are on the scale.

## 2. Proximity: inside is smaller than outside

Things that belong together sit closer than things that do not. The gap between groups is at least 2x the gap inside a group.

```css
/* Bad: even 24 px everywhere, nothing groups */
.field { margin-bottom: 24px; }  .field label { margin-bottom: 24px; }
/* Good: 8 inside a field, 24 between fields, 48 between form sections */
.field label { margin-bottom: var(--space-2); }
.field + .field { margin-top: var(--space-5); }
.form section + section { margin-top: var(--space-7); }
```

- Heading to its paragraph: 8-16. Paragraph to the next heading: 32-48 (the next heading belongs to what follows).
- A card's inner padding is at least its inter-card gap divided by 2, but never more than the gap: padding 20, gap 24.
- Use gap, not margins on children: `display: grid; gap: var(--space-5)`. One owner per space prevents doubles.

## 3. Siblings share padding

Elements with the same role carry exactly the same padding: cards in a grid, buttons in a row, list items, tabs, nav items.

```css
/* Bad: one card was copied and tweaked */
.card { padding: 20px; }  .card.featured { padding: 24px; }
/* Good: one token; the variation is colour or border */
.card { padding: var(--space-5); }  .card.featured { border-color: var(--accent); }
```

- `craft/padding-mismatch` (error) fires when members of the same group differ by more than 2 px in padding or gap.
- Centred content gets equal left and right padding. A block with 24 on the left and 16 on the right, content centred, is `craft/lopsided` (warn). Usually it is a scrollbar gutter or a stray `padding-left`.
- Buttons in one row: same height, same horizontal padding unless one is icon-only (then it is square).

## 4. Optical padding

Equal numbers do not always look equal. Correct by eye, in small steps (2-4 px), and name the correction in a token or a comment so it is not "fixed" later.

- **Button with an icon:** the icon side takes 2-4 px less. `padding: 0 var(--space-4) 0 var(--space-3)` for a leading icon (16 text side, 12 icon side).
- **Text with large type** looks inset: display type above 48 px has side bearing, so pull it left `margin-left: -0.04em` to line up with the grid edge.
- **Round shapes** in a row with square ones need 1-3% overshoot, or look smaller.
- **Cards with an image on top:** the visible gap above the title is image-to-text; make it 16-20, not the card's full padding.
- **Dividers:** padding above and below a line is the same visual weight, but a text line above has descender room, so give the space below it 1-2 px more.

## 5. Vertical rhythm per section

Sections breathe in a pattern, not at random.

| Page type | Section padding (top/bottom) |
|---|---|
| Phone | 48-64 |
| Landing page desktop | 96-128 |
| Product / docs | 64-96 |
| Dense app | 24-48 |

- Top and bottom padding of a section match within 25% unless a reason (a band that meets the next, a divider) says otherwise: `craft/rhythm` (info).
- Vary the rhythm on purpose: one 128 statement section among 96 ones is a beat; random 80, 112, 96, 120 is noise.
- Between a heading block and its content: 32-48 on desktop, 24-32 on phones.
- Line length and line height set the vertical rhythm of text: body leading of 24 px on a 16 px font puts text on a 4/8 grid.

## 6. Gutters and containers

- One container width per page, the same side gutters top to bottom: 16-20 on phones, 24-32 on tablets, 32-64 on desktop.
- Inner padding of a card is not smaller than the page gutter ratio suggests: a 16 px card in a 64 px gutter looks cramped.
- At 320 px no horizontal scroll; padding in `rem` or `clamp()` so it follows text size.

## 7. Density levels

| Level | Row / control height | Padding | Use |
|---|---|---|---|
| Comfortable | 48-56 | 16 | marketing, touch |
| Standard | 40 | 12 | most product UI |
| Compact | 32 | 8 | data tables, power tools |

Touch targets still need 44x44 at phone width (`craft/target`): use `::before { inset: -6px }` to extend the hit area without growing the control.

## Slop tells

| Tell | Fix |
|---|---|
| Every gap 24 px | proximity: 8 inside, 24 between, 48 between blocks |
| Cards with different padding | one token; vary colour, not space |
| 13, 22, 37 px values | snap to the scale |
| Section padding random per section | pick a pair (96/96) and one deliberate exception |
| A button with the icon crowded left | 2-4 px less padding on the icon side |

## Done when
- [ ] Every padding, margin and gap is a scale value or a `--space-*` token.
- [ ] Space inside groups is at most half the space between them.
- [ ] Siblings share padding exactly; centred blocks are symmetric.
- [ ] Icon buttons use optical padding; display type is pulled to the grid edge.
- [ ] `fitcheck_shot` reports no `craft/padding-mismatch`, `craft/off-scale` or `craft/lopsided`.
