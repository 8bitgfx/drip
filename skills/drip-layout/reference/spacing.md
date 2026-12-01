# Spacing: the system in depth

Rules are measured by `craft/*` checks in `fitcheck_shot` (list: `drip_guide craft`).

## 1. The scale

Base 4px, working rhythm 8px:

| Token | px | Typical use |
|---|---|---|
| `--space-1` | 4 | icon to label, tight inline gaps |
| `--space-2` | 8 | inside chips, label to field |
| `--space-3` | 12 | small cards, list rows |
| `--space-4` | 16 | card padding, phone gutters, field gaps |
| `--space-5` | 24 | desktop card padding, related groups |
| `--space-6` | 32 | between groups, form sections |
| `--space-7` | 48 | between blocks, phone section padding |
| `--space-8` | 64 | tablet section padding |
| `--space-9` | 96 | desktop section padding |
| `--space-10` | 128 | hero and statement sections |

- **Bad** `padding: 13px 22px; margin-top: 37px;` **Good** `padding: var(--space-3) var(--space-5); margin-top: var(--space-6);`
- Half-steps (2px) for hairlines and optical nudges only. `craft/off-scale` (warn) fires when over 15% of values are off the 4px multiples and not a token.

## 2. Proximity: inside is smaller than outside

The gap between groups is at least 2x the gap inside a group.

```css
/* Bad: even 24px, nothing groups */   .field { margin-bottom: 24px; }  .field label { margin-bottom: 24px; }
/* Good: 8 inside a field, 24 between fields, 48 between sections */
.field label { margin-bottom: var(--space-2); }  .field + .field { margin-top: var(--space-5); }  .form section + section { margin-top: var(--space-7); }
```

- Heading to its paragraph 8-16; paragraph to the next heading 32-48. Card padding is at most the inter-card gap.
- Use `gap`, not child margins.

## 3. Siblings share padding

Same-role elements (cards, row buttons, list items, tabs) carry exactly the same padding.

```css
/* Bad */ .card { padding: 20px; }  .card.featured { padding: 24px; }
/* Good: one token; vary colour or border */ .card { padding: var(--space-5); }  .card.featured { border-color: var(--accent); }
```

- `craft/padding-mismatch` (error): group members differ by more than 2px. Centred content gets equal left and right padding; `craft/lopsided` (warn) catches 24 left and 16 right (usually a scrollbar gutter or stray `padding-left`).

## 4. Optical padding

Equal numbers do not always look equal. Correct by eye in 2-4px steps and name the correction in a token or comment.

- **Icon button:** the icon side takes 2-4px less (`padding: 0 var(--space-4) 0 var(--space-3)` for a leading icon).
- **Display type** above 48px gets `margin-left: -0.04em` to meet the grid edge. Play triangles and arrows shift 1-2px toward their point. Nested rounded shapes: outer radius = inner radius + padding.

## 5. Vertical rhythm per section

| Page type | Section padding (top/bottom) |
|---|---|
| Phone | 48-64 |
| Landing desktop | 96-128 |
| Product / docs | 64-96 |
| Dense app | 24-48 |

- Top and bottom match within 25% unless a reason says otherwise (`craft/rhythm`, info). Vary on purpose: one 128 statement among 96s is a beat; random 80, 112, 96, 120 is noise.
- Heading block to content 32-48 desktop, 24-32 phone.

## Done when

- [ ] Every padding, margin and gap is a scale value or `--space-*` token; space inside groups is at most half the space between them.
- [ ] Siblings share padding exactly; icon buttons use optical padding.
- [ ] `fitcheck_shot` reports no `craft/padding-mismatch`, `craft/off-scale` or `craft/lopsided`.
