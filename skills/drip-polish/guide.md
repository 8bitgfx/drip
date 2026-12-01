# Polish

Polish is the hundred small decisions nobody notices individually and everybody feels together: corners that nest, edges on the same lines, numbers that don't wobble, shadows that agree on where the light is, focus that is always findable, no state that looks unfinished. Most good polish removes something: a second border, an extra shadow, a one-off colour, a 13px gap where the scale says 12 or 16.

## The procedure

1. **Read the system.** `DESIGN.md`, the tokens, the shared components. Fix in the project's own styling system; never add a second one.
2. **Collect evidence on the real thing.** `fitcheck_shot` at phone and desktop, light and dark. Then use it: hover, keyboard focus, press, every overlay, resize between breakpoints, zoom to 200%.
3. **Static pass.** `fitcheck_lint`; `palette_check` for text, borders, focus ring and every state colour.
4. **Triage top-down:**
   1. Broken or misleading (silent failures, wrong state, unreadable contrast, keyboard dead ends).
   2. Missing states: loading, empty, error, disabled, success, long content (`polish/edge-states`).
   3. Drift from the system: off-scale spacing, raw colours, inconsistent radius or elevation.
   4. Surface details (`polish/surfaces`), type details, motion (`drip_guide interaction/motion`), then code (dead styles, debug output).
5. **Classify each fix:** missing token (add it), one-off (swap in the shared component or token), local defect (fix in place).
6. **Walk the checklist** (`fitcheck/rubric`, C1-C13) for the surfaces you touched.
7. **Verify** with fresh screenshots of the same views; `fitcheck_compare`; `fitcheck_done`.

## The craft

### Radius
`outer = inner + padding`: 8px padding around a 12px image gives a 20px card radius. Above ~24px padding each layer takes its own step. Pills (`9999px`) only on pills. **Do** `rounded-2xl p-2` around `rounded-lg`. **Don't** `rounded-xl` on the card and the image inside it.

### Shadows, borders, hairlines
Borders separate (dividers, cells, inputs); shadows lift (cards, menus, dialogs). A raised card needs no border: a shadow whose first layer is a 1px ring. Keep 3-4 elevation levels by meaning: resting, raised, overlay, modal. Hairlines are ink at 8-12% alpha, not a fixed grey. Values: `polish/surfaces`.

### Optical alignment
- Trailing-arrow button: icon side 2px less padding. Play triangle: 1-2px right of centre.
- Icon beside text centres on cap height (flex + `align-items: center`; in running text `vertical-align: -0.125em`).
- Large headings: `margin-inline-start: -0.04em` to `-0.06em`.

### Type rendering

| Detail | Rule |
|---|---|
| Smoothing | `antialiased` on the root, once |
| Headings | `text-wrap: balance` |
| Short body, captions | `text-wrap: pretty`; long body and code neither |
| Changing numbers | `tabular-nums`; static display numbers stay proportional |
| Ranges, quotes, ellipsis | en dash, curly quotes, single `…` |
| Units, shortcuts | non-breaking space (`10&nbsp;MB`, `⌘&nbsp;K`) |
| Tracking | all caps +4% to +8%; headings 40px+ -1% to -3% |

More in `drip_guide type`.

### Images
- 1px inset outline, pure black 10% in light, pure white 10% in dark (`outline-black/10 dark:outline-white/10`). Never a tinted grey: it reads as dirt.
- Fixed `aspect-ratio` so nothing shifts; `object-fit: cover` with a deliberate `object-position` for faces. Lazy below the fold, hero `fetchpriority="high"`; a muted placeholder, not a white flash.

### Focus, scrollbars, selection
- One focus ring: `outline: 2px solid var(--ring); outline-offset: 2px`, 3:1, no transition; `-2px` inside `overflow: hidden`. `scroll-padding-top` so sticky headers never cover focus.
- `scrollbar-gutter: stable` on the root; never hide scrollbars people need, hint overflow with a 16-24px fade; `overscroll-behavior: contain` on modals, menus, sidebars.
- `::selection` as accent at 25%; `caret-color` and `accent-color` set; `user-select: none` only on controls.

### Theme details
`theme-color` per scheme; `color-scheme: light dark`. Dark mode is not inverted light: surfaces get lighter as they rise, shadows mostly vanish, saturated colours lose 10-20% chroma, white text drops to ~90-95%.

## Slop for polish

| Tell | Fix |
|---|---|
| Same radius on card and its image | Concentric: outer = inner + padding |
| Border and shadow and tint on every card | One elevation decision per surface |
| Dark-mode cards with black drop shadows | Lighter surface + white hairline at 6-10% |
| Grey `border-zinc-200` outline on photos | `outline-black/10` inset |
| Prices jitter while updating | `tabular-nums`, reserved width |
| Spinner in an empty box; bare "No data" | Skeleton of the real layout; empty state with one next action |
| Gradients, glows, glass added "to make it pop" | Remove; polish is subtraction |

Full list: `drip_guide rules/slop-tells`.

## Done when

- [ ] The checklist items (`fitcheck/rubric`) for touched surfaces are ticked or skipped with a reason.
- [ ] No raw colours, radii, shadows or spacings outside tokens (`fitcheck_lint` clean); nested radii concentric; dark elevation by surface.
- [ ] Changing numbers tabular; headings balanced; one focus ring, never covered by sticky UI; images outlined with fixed ratios.
- [ ] Empty, loading, error, long-content and huge-number states designed and screenshotted; no layout shift.
- [ ] Light and dark, phone and desktop reviewed; `fitcheck_done` has run.

## Reference files

`drip_guide fitcheck/rubric` (the one checklist C1-C13 and the eight scored axes); `drip_guide polish/surfaces` (radius, elevation, borders, image outlines, dark mode, tokens); `drip_guide polish/edge-states` (empty, loading, error, partial, long, huge, offline, permission). See also `drip_guide interaction`, `type`, `a11y`.

## Sources

*Make Interfaces Feel Better* (MIT); Emil Kowalski, *emil-design-eng* (MIT); Impeccable (Apache-2.0) *polish* and *harden*; Taste Skill (MIT); UI UX Pro Max (MIT). Vercel Web Interface Guidelines: inspiration only, paraphrased.
