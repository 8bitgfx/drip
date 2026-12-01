# Design system: tokens, theming and DESIGN.md

A good system is small, named by purpose and boring to use. Every colour, size, gap, corner, shadow, layer and curve comes from a token; every token has one job and is used in more than one place; a new screen can be built from `DESIGN.md` alone. Light and dark are two renderings of the same roles. The system is the chosen direction made exact ("warm, quiet, editorial" becomes `oklch(97% 0.01 70)`, a 1.25 type ratio, 4px corners) and grows from what the project already has.

## The procedure

Step 6 of the Drip loop is this whole list.

1. **Read what exists.** Search for tokens before inventing any: CSS custom properties (`globals.css`, `styles/`), Tailwind v4 `@theme` or v3 `theme.extend`, shadcn variables and `components.json`, CSS-in-JS themes, `tokens.json` (DTCG), an existing `DESIGN.md`. Then computed styles of `body`, `h1`, `a`, `button`, a card. Values that differ from the tokens are drift.
2. **Decide: extend, refresh or replace.** Extend when a coherent system exists (the common case); refresh when it drifted; replace only on a redesign request, said out loud first.
3. **Take the direction's inputs:** palette (one accent), type pairing, three adjectives, density (`drip_status` if no board).
4. **Colour.** `palette_generate` with the accent hex (`neutralTint` 0 for pure grey, about 0.01 for a tint). Ramps are primitives; map the semantic roles; `palette_check` every text/surface pair in both themes (`drip_guide color`).
5. **Type.** `fonts_pair`, `fonts_preview`, then the scale (`drip_guide type`).
6. **Space, size, shape, depth, layers, motion.** Fill the tables below; keep Tailwind's spacing.
7. **Write the token file:** primitives, semantic tokens, Tailwind `@theme` mapping (`drip_guide system/tokens`).
8. **Wire theming:** `:root` light, dark overrides of semantic tokens only, `color-scheme`, no-flash script (`drip_guide system/theming`).
9. **Write `DESIGN.md`** at the root from `drip_guide system/design-md-template`: words first, exact values in parentheses, named rules.
10. **Prove it.** One fragment (card, heading, body, two buttons, input, badge) in both themes from tokens only. A raw value needed means a missing token.
11. **`drip_mark` step `system`**, only after 7-10 and a passing `palette_check`.

## The craft

### Three layers of tokens

| Layer | Example | Read by | Changes with theme? |
|---|---|---|---|
| Primitive | `--rust-600: oklch(55% 0.17 40)` | semantic tokens only | never |
| Semantic | `--accent: var(--rust-600)` | components, pages | yes |
| Component | `--button-primary-bg: var(--accent)` | one component | rarely |

- **Do** keep full ramps (11 steps); component tokens only for real variants.
- **Don't** let a component read a primitive (`bg-blue-600` means a code hunt at rebrand), or make a token per value (`--padding-17`).

### Naming

Pattern `--{category}-{role}-{variant}-{state}`. Good: `--text-muted` (not `--dark-grey`: the role survives a theme switch), `--accent-hover` (not `--accent-darker`), `--shadow-overlay` (not `--shadow-big`). Reuse the project's vocabulary (`--background`, `--card`, `--primary` in shadcn); map new roles to existing tokens, don't rename them. Tailwind's `--color-*` naming rules are in `system/tokens`.

### The token set

| Family | Tokens | Notes |
|---|---|---|
| Surfaces | `bg`, `surface`, `surface-raised`, `surface-sunken`, `overlay` | |
| Text | `text`, `text-muted`, `text-subtle`, `on-accent`, `text-inverse` | `text-subtle` only for disabled and placeholders (placeholders still 4.5:1) |
| Lines | `border`, `border-strong`, `focus` | `focus` 3:1 on both neighbours |
| Action | `accent`, `accent-hover`, `accent-active`, `accent-subtle` | one accent |
| State | `success`, `warning`, `danger`, `info`, each with `-subtle` and `-text` | never colour alone |
| Type | `font-display`, `font-body`, `font-mono`; `text-xs` to `text-display` | `drip_guide type` |
| Size, layout | `control-sm` 32, `control` 40, `control-lg` 48; `icon` 16/20/24; `container` 1200-1280px | `drip_guide layout` |
| Radius | `radius-sm`, `-md`, `-lg`, `-full` | below |
| Shadow | `shadow-hairline`, `-raised`, `-overlay`, `-modal` | role names |
| Z-index | `z-base` 0, `-raised` 10, `-dropdown` 100, `-sticky` 200, `-overlay` 300, `-modal` 400, `-toast` 500, `-tooltip` 600 | never 9999 |
| Motion | `--dur-*`, `--ease-*` | one set, in `drip_guide interaction/motion`; UI stays 120-300ms |

### Radius

| Family | sm (chips) | md (buttons, inputs) | lg (cards) | xl (modals, sheets) |
|---|---|---|---|---|
| Sharp | 2px | 4px | 6px | 8px |
| Soft (default) | 4px | 8px | 12px | 16px |

- **Do** nest concentrically: outer = inner + padding (a 12px card with 8px padding holds a 4px element).
- **Don't** use one radius everywhere. Pill (`9999px`) only for tags, toggles, avatars.

### Shadow and depth

Decide and write down: shadows, tonal layers or hairlines. Mixing all three is the cheap look. The ladder (`--hue` is the anchor hue):

```css
--shadow-hairline: 0 0 0 1px oklch(20% 0.01 var(--hue) / 0.08);
--shadow-raised:   0 1px 2px oklch(20% 0.01 var(--hue) / 0.06), 0 0 0 1px oklch(20% 0.01 var(--hue) / 0.06);
--shadow-overlay:  0 4px 12px -2px oklch(20% 0.01 var(--hue) / 0.10), 0 0 0 1px oklch(20% 0.01 var(--hue) / 0.06);
--shadow-modal:    0 16px 40px -8px oklch(20% 0.01 var(--hue) / 0.18), 0 0 0 1px oklch(20% 0.01 var(--hue) / 0.06);
```

- **Do** tint shadows toward the page hue, alpha under 0.2; a card uses its border or its shadow, not both.
- **Dark:** elevation becomes lightness (about 3-4% L per level) plus a 1px light ring (`drip_guide system/theming`).

### Extending an existing system

Map, don't duplicate: the project's `--background` *is* your "bg" (record it in DESIGN.md); fill gaps in its format; consolidate drift only within the task and list what changed; never change a value other screens depend on without saying so.

- **Don't** drop a fresh `tokens.css` beside a working theme: two systems are worse than one imperfect one.
- A value used 3+ times with one intent becomes a token; an unread token is removed.

## Slop for this craft

General slop: `rules/slop-tells`. System-specific:

| Tell | Fix |
|---|---|
| Raw hex and px scattered through components | Semantic tokens |
| One radius everywhere; the same `shadow-lg` on every card | Radius family + concentric rule; a shadow ladder |
| `#000` on `#fff`, or pure black dark mode | Tinted ink (L 15-22%) and near-white paper; dark bg L 12-18% |
| DESIGN.md of hex codes with no rules; two parallel token sets | Named rules with where and why; one mapped set |

## Done when

- [ ] One token file, imported once: primitives, semantic, `@theme` mapping.
- [ ] No raw colour, shadow, radius or z-index in new code (grep `#`, `rgb(`, `z-[`).
- [ ] Light and dark differ only in the semantic block.
- [ ] `palette_check` passes for every text/surface pair, both themes.
- [ ] DESIGN.md at the root with the template's sections, named rules, exact values.
- [ ] A fragment renders from tokens in both themes; `drip_mark` step `system` called.

## Reference files

- `drip_guide system/design-md-template`: the DESIGN.md template
- `drip_guide system/tokens`: naming, the complete token file, Tailwind v4, shadcn and DTCG mappings
- `drip_guide system/theming`: light/dark wiring, brand themes, toggle and no-flash script

## Sources

Impeccable (Apache-2.0); Hallmark, Taste Skill, Make Interfaces Feel Better, UI UX Pro Max (MIT); Anthropic frontend-design as inspiration only.
