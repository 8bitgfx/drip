# Components: choosing libraries

Pick by job, not popularity. A product needs one primitive family, one styled base (often shadcn or coss ui), a few specialist packages (toasts, drawers, tables, charts, command palette) and, on marketing pages only, at most one effect library. Call `components_find` with the specific need; this file is how to judge what it returns. Catalogue entries marked "check" for price or licence are unverified: confirm before shipping.

## By need

| Need | First pick | Alternative | Notes |
|---|---|---|---|
| Base components, React + Tailwind | shadcn/ui | coss ui | You own the code; coss ui on Base UI, more mature SaaS look |
| Unstyled primitives | Radix Primitives | Base UI | Base UI exposes `data-starting-style` / `data-ending-style` |
| Accessibility, i18n, complex inputs | React Aria Components | | Best date/time pickers, comboboxes, drag and drop |
| Vue, Svelte, Solid | Ark UI | Headless UI | Same state machines across frameworks |
| Dialog, popover, menu, tabs, select | shadcn (Radix/Base UI) | React Aria | Never hand-rolled |
| Command palette | cmdk (shadcn `Command`) | | Open by shortcut, no animation |
| Toasts | Sonner | | One toast system per app |
| Mobile drawer / bottom sheet | Vaul (shadcn `Drawer`) | | |
| Data table | TanStack Table + shadcn table | Kibo UI table | Virtualise past ~500 rows |
| Kanban, gantt, dropzone, code block | Kibo UI | 21st.dev | Parts shadcn skips |
| Charts | Recharts via shadcn charts | Tremor | Huge data: a canvas library |
| Forms | shadcn `Form` (react-hook-form + zod) | React Aria fields | `drip_guide interaction/forms` |
| Date / range picker | React Aria `DatePicker` | shadcn `Calendar` + popover | Must accept typed dates |
| Animated / subtle product motion | Animate UI | Motion Primitives | Check motion against `interaction/motion` |
| Marketing: marquees, bento, number tickers | Magic UI | | One or two per page, never in app UI |
| Marketing: one hero effect (spotlight, beams) | Aceternity UI | React Bits | One moment |
| Animation engine | Motion | GSAP (timelines, scroll) | CSS first when enough |
| Icons | One family via `icons_search` (Lucide default) | Phosphor for weights | `drip_guide icons` |

## Build or install?

- **Install** anything with behaviour: focus management, keyboard navigation, ARIA, positioning, collision, typeahead, dismissal, drag, virtualisation, date maths. This is where hand-rolled UI fails audits.
- **Build** layout and content: cards, stat tiles, page headers, empty states, pricing tables, feature grids, from base components and tokens.
- Nothing close in the catalogue: use a primitive for behaviour (Radix `Popover`, React Aria `useListBox`) and write only the look.

## Judging a candidate (`components_get`)

| Check | Pass | Fail |
|---|---|---|
| Semantics | `<button>`, `<a>`, `<input>`, primitive roles | `<div onClick>` |
| Keyboard | Tab, Enter/Space, Escape, arrows | Mouse-only |
| Focus | Visible ring, trap and return in overlays | `outline-none` with no replacement |
| State | `data-state` / `aria-*` | Internal state only |
| Motion | Named properties, short durations, reduced-motion handling | `transition-all`, over 300ms, `scale(0)`, bounce |
| Tokens | CSS variables / theme classes | Hard-coded hex and px |
| Dependencies | Reuses Motion, Radix | A second animation or primitive library |
| Licence | MIT / Apache-2.0 / ISC, or a paid licence the user has | Unknown, personal-use, unconfirmed Commons Clause |

Fail on semantics, keyboard or licence: drop it. Motion and token failures are fixable in the restyle.

## Mixing rules

- **One primitive family** per app (exception: a single React Aria date picker in a Radix app).
- **One styled base.** shadcn and coss ui coexist only if both are restyled to the same tokens.
- **One of each specialist:** toast, drawer, table engine, chart library, icon family.
- **Effects are spice:** at most one signature effect per marketing page, none in authenticated app UI.

## Installing from a registry

`components_get` returns the exact command (`npx shadcn@latest add <name>`, or a registry URL). After installing, read every added file, check `package.json` changes, and find CSS appended to your global stylesheet (keyframes, theme variables) so the restyle can replace it.
