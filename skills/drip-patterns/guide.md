# Patterns: learn from a reference, build your own

The finished component behaves like the reference (same states, timing feel, keyboard contract, responsive logic) and looks like it belongs to this project, in its tokens and code. Spec, evidence and source are saved for reuse.

## Procedure

1. **Look for what exists:** `pattern_list`, `components_local_find`, then `components_find`. Reuse an approved pattern; build only when nothing fits.
2. **Study:** `pattern_study({ name, url | file, selector, states })`. `url`: live page, localhost or Storybook story; `file`: local .html or screenshot; `selector`: the demo's wrapper. Give `states` as real input steps in order (`hover`, `press`, `focus`, `click`, `key`, `type`, `drag`), labelled, cumulative, ending with the Escape or close step. Record `title` and `author`.
3. **Read the spec** (`.drip/patterns/<id>/spec.md`): structure and geometry; type; colour roles (map the role to your token, not the hex); spacing, radii, shadows; which properties change per state; motion (duration, easing, delay, reduced-motion rule); keyboard (tab stops, Enter/ArrowDown, Escape and focus return); ARIA. A screenshot-only spec has colours and layout only; don't guess the rest.
4. **Decide what you keep and change:** `pattern_spec({ id, notes })`. Behaviour carries over; artwork, copy, brand and exact expression do not (unless the user owns the reference).
5. **Implement independently:** behaviour from a primitive matching the stack (Radix Primitives, React Aria Components or Base UI; `<dialog>`, `popover`, `<details>` for plain HTML), look from the project's tokens.
6. **Render:** `pattern_preview({ id, url | file | html + css + js, selector })`. Look at the sheet: three sizes, then each state.
7. **Compare:** `pattern_compare({ id, url | file | html..., selector })`: reference | yours | diff heatmap per size and state with the share of differing pixels, deltas ranked high / medium / low. axe-core runs on your build; if it cannot run, the output says so, and you must not claim an accessibility pass.
8. **Refine** until no high deltas remain. Small pixel differences are fine; a missing state, a missing Escape or a wrong easing family is not.
9. **Save:** `pattern_save({ id, files: <the component files>, tags, status: "proposed" })`; show the user; on their yes save again with `status: "approved"`.

Study only what is publicly visible in the browser; never log in to or work around a paywall.

## What a pass looks like

| Area | Pass |
|---|---|
| Pixels (own or licensed design) | under 2% per size and state, differences explained |
| Pixels (inspiration) | same composition and weight; not identical on purpose |
| States | every reference state changes something in yours |
| Motion | longest duration within 20% (or 30 ms), same easing family, reduced motion handled |
| Keyboard | tab stops equal or better, ring on every stop, opens and closes by keyboard, focus returns |
| ARIA, axe | every reference role and key `aria-*` present; no axe violations, or each explained |
| Responsive | no horizontal overflow at 375; targets 24px+ (44px for touch primary actions) |

## Slop for this craft (full list: `drip_guide rules/slop-tells`)
- A static imitation (an `<img>` of the demo, a div that looks like a menu with no keyboard): use a real primitive.
- Matching hex and sizes but dropping motion: copy timings and easing from the spec. Re-skinning the reference's copy and brand: use your own.
- "Done" on a small pixel diff with high keyboard or ARIA deltas: the deltas are the review.
- Saving as `approved` before the user looked: `proposed`, then ask.

## Done when
- [ ] `pattern_compare` shows no high deltas (or each is explained in the spec notes); axe ran clean, or its absence is stated.
- [ ] Keyboard and ARIA at least as good as the reference; the component uses the project's tokens and primitives, with no reference markup, text or assets.
- [ ] `pattern_save` done with the source recorded; approved only after the user's yes; the page it lives in passed fit check and critic review.

## Sources
Drip's own workflow. Primitives per Radix, React Aria and Base UI docs; pixel metric YIQ as in pixelmatch (ISC); axe-core (MPL-2.0) loaded at run time.
