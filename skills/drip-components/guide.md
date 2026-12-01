# Components

A designer-built component library looks made for this product and behaves like it was made by people who obsess over accessibility. Two jobs: proven open-source primitives solve behaviour (focus, keyboard, ARIA, positioning, dismissal), and the product's tokens supply the look. A good component has a small obvious API, a closed set of variants and sizes, every state designed, and survives long, empty, translated and zoomed content. Nothing in it looks like a library default.

## The procedure

1. **Read the project.** Stack, `components/ui`, `DESIGN.md`, tokens, the primitive family already used (Radix, Base UI, React Aria). Stay inside it: mixing families gives two keyboard models.
2. **Name the need precisely:** not "a table" but "sortable table, row selection, 2,000 rows, sticky header".
3. **Search the project, then the world.** `components_local_find` first: an existing component or approved pattern in `.drip/patterns/` beats a new one. `components_plan` plans a whole page (what is reused, warns about a page of identical cards). Then `components_find` (curated catalogue and live registries); `components_registries` searches wider. Which library: `components/choosing-libraries`.
4. **Read before installing.** `components_get` on the top one or two: semantics, keyboard, state attributes, motion, dependencies, licence. Reject failures.
5. **Install** with the command `components_get` returns (`npx shadcn@latest add ...`). Commit the untouched install separately so the restyle diff reads.
6. **Restyle to the tokens** and delete what the design doesn't need (`components/restyling`).
7. **Complete the anatomy:** variants, sizes, states, slots, content resilience (`components/anatomy`, `drip_guide interaction/states`).
8. **Compose, don't fork:** product components compose base ones; never copy-paste a base component to change one class.
9. **Check.** `components_preview` alone (sizes, states, Tab walk, long / RTL / dark / zoom), then a sheet of every variant x size x state; `fitcheck_shot` light and dark, `fitcheck_lint`, `fitcheck_done`.
10. **Reuse audit.** `components_audit` (or `drip_check`): near-duplicates, repeated CSS, hard-coded values equal to a token. Record look-alikes in `.drip/check/exceptions.json`. When the user accepts a component, `components_save` it.

## The craft

### Install, then own

shadcn-style registries copy source into the project: installed code is a first draft you edit, not a dependency to wrap. **Do** edit `components/ui/button.tsx` to your tokens. **Don't** wrap it in `MyButton` that fights half the classes with `!important`. Packaged libraries (Radix, React Aria, Sonner, Vaul, cmdk, TanStack Table) stay dependencies, styled via state attributes and class props.

| Layer | Examples | Your job |
|---|---|---|
| Primitive (behaviour) | Radix, Base UI, React Aria, Ark, Headless UI | Never rewrite; style via attributes |
| Base component (look) | `Button`, `Input`, `Dialog` in `components/ui` | Tokens, variants, sizes, states |
| Product component | `PricingCard`, `ProjectRow` | Compose base components, real content |
| Effect (marketing) | Magic UI marquee | One per page at most, reduced-motion safe |

### Variants, sizes, states

- Intent-named and few. Buttons: `primary`, `secondary`, `ghost`, `danger`, optionally `link`. Badges: `neutral`, `info`, `success`, `warning`, `danger`. One `primary` per view. **Do** `intent="danger"`; **don't** `color="red" rounded outline big`.
- Sizes `sm` 32px, `md` 36-40px, `lg` 44-48px; inputs, selects and buttons share heights; icon-only buttons are square (full table in `components/anatomy`).
- States: default, hover, active, focus-visible, disabled; plus loading, selected, invalid, read-only, open where they apply. Style through attributes the primitive sets (`data-state`, `data-disabled`, `aria-invalid`, `aria-busy`). Values: `drip_guide interaction/states`.

### API design

- **Native first:** `Button` accepts every `<button>` prop, defaults `type="button"`, merges `className` with `cn()` last. `ref` is a prop in React 19.
- **Composition over configuration:** `<Button asChild><Link href="/new">New</Link></Button>` (Radix Slot) or Base UI `render`, not `href`/`as`/`isLink`. Compound parts (`Card`, `CardHeader`, `CardContent`), not `title`/`subtitle`/`footer` props.
- **Good defaults beat options:** no boolean explosions (`isLarge`, `isGhost`): one `size`, one `intent`.

### Composition and content resilience

- **Slots:** leading icon, label, trailing icon/badge/shortcut; gap from a token (8px at `md`); icon size follows component size.
- Truncate one-line text (`min-w-0`, `truncate`) with the full value in a tooltip or on focus. Logical properties (`ps-3`, `me-2`) for RTL. No fixed widths on text; budget 30-40% for translations.
- Test with: empty, 120 characters, 0, 1,000,000, a missing image.

## Worked example: "users table with search and bulk delete"

1. Need: sortable table, search, row selection, bulk delete with undo, ~3,000 rows; React + Tailwind v4 + shadcn (Radix).
2. `components_find "data table sorting filtering row selection"` returns TanStack Table + shadcn data-table. `components_get`: `<table>` semantics, `aria-sort`, labelled checkboxes. Pass. Install `table`, `checkbox`, `input`; add `@tanstack/react-table` and `@tanstack/react-virtual`.
3.
4. Restyle: 40px rows, sticky header with a hairline, `tabular-nums` right-aligned, selected rows accent at 10%, inset focus ring.
5. States: skeleton rows, first-use empty and no-results inside the body, error with Retry.
6. Bulk delete: a selection bar replaces the toolbar, optimistic delete, Sonner toast "3 users deleted. Undo" for 6s.
7. State sheet, `fitcheck_shot` light and dark, `fitcheck_done`.

## Slop for this craft

General slop: `rules/slop-tells`. Component-specific:

| Tell | Fix |
|---|---|
| Stock shadcn look: zinc greys, `rounded-md` everywhere, 3px soft ring | Restyle to tokens; your focus ring |
| `Button` with 14 boolean props; every button `primary` | `intent` + `size` + composition; one primary |
| `transition-all` copied from the registry; icons from two libraries | Named properties (`drip_guide interaction/motion`); one family (`drip_guide icons`) |

## Done when

- [ ] Every behavioural component comes from a primitive or vetted library; hand-rolled ones have a stated reason; licences known and shippable.
- [ ] No library defaults remain: colours, radii, shadows, focus ring, type, motion all reference tokens.
- [ ] Variants intent-named; sizes a closed set with matching heights.
- [ ] Every state visible on a variant x size x state sheet in light and dark.
- [ ] APIs pass native props, `className`, `ref`, and compose via `asChild`/`render`, not booleans.
- [ ] `components_audit` shows no high findings (or recorded reasons); `fitcheck_lint` clean, `fitcheck_done` run.

## Reference files

`components/choosing-libraries` (which library for which need, build vs install, licences), `components/restyling` (installed component into the product's own), `components/anatomy` (variants, sizes, states, slots, API). Related: `drip_guide interaction`, `drip_guide system`, `drip_guide icons`.

## Sources

Drip catalogue (`data/catalogue.json`); Emil Kowalski's emil-design-eng, Make Interfaces Feel Better, UI UX Pro Max, Taste Skill (MIT); Impeccable (Apache-2.0).
