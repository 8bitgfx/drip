# Components: anatomy

What a finished component is made of: slots, a closed set of variants and sizes, every state, content rules, and an API that makes right use easy. Use as the spec when building a base component or reviewing an installed one.

## The anatomy sheet (one per component)

| Part | Question |
|---|---|
| Purpose | What single job? What does it never do? |
| Slots | Which parts (icon, label, description, badge, shortcut, action); which optional? |
| Variants / sizes | Which intents, which default? What changes together per size? |
| States | hover, active, focus-visible, disabled, loading, selected, invalid, read-only, open: which apply? |
| Content | Min and max; wrap, truncate or scroll? |
| Behaviour, API | Keyboard map, focus rules; props, defaults, controlled/uncontrolled |

## Shared size table

Components in a row share heights per size.

| Size | Height | Padding x | Font | Icon | Radius (10px base) | Gap |
|---|---|---|---|---|---|---|
| `sm` | 32px | 10-12px | 13px | 14px | 6px | 6px |
| `md` | 36px dense / 40px | 14px | 14px | 16px | 8px | 8px |
| `lg` | 44-48px | 18-20px | 15-16px | 18-20px | 10px | 8-10px |

Touch: `lg` for primary controls or 44px hit areas.

## Components

**Button.** Slots: leading icon, label, trailing icon or shortcut, loading spinner overlay. Variants: `primary` (one per view), `secondary`, `ghost`, `danger`; `link` only if it must look like a link but act as a button. `aria-pressed` for toggles. Label a verb or verb + noun, 1-3 words, never wraps. API: native props, `intent`, `size`, `asChild`, `loading`, `type="button"`. Icon-only: square, `aria-label` required in the type, tooltip with the same words.

**Input / textarea / select.** Slots: label, control, leading addon, trailing addon (clear, unit, show password), helper, error. Placeholder is an example, not a label. A `Field` wrapper wires `id`, `aria-describedby`, `aria-invalid` so consumers can't forget.

**Checkbox, radio, switch.** Visual 16-20px, clickable label, row hit area 24px+ (44px touch). Checkbox has indeterminate. Switch is for immediate effect only; in a submitting form use a checkbox. Switch knob slides 120-160ms.

**Card.** Slots: media, header (title, meta, action), body, footer. Variants `plain`, `outlined` (hairline), `raised` (shadow token): one per page. Interactive card: one stretched link (`a::after { inset:0 }`), nested buttons `position: relative; z-index: 1`. Title clamps at 2 lines, description at 3; media at a fixed aspect ratio; inner media radius = card radius - padding.

**Dialog.** Slots: title (required, `aria-labelledby`), description, body, footer actions, close. Sizes: `sm` 400-440px (confirm), `md` 520-560px (form), `lg` 720-800px (editor); sheet on phones. Primitive handles focus trap, return, Escape, scroll lock; body scrolls, header and footer stay.

**Menu / select / combobox.** Items 32-36px desktop, 44px touch; panel padding 4-6px; item radius = panel radius - padding. Labelled groups, separators, destructive last. Combobox: highlights the matched part, shows an empty state ("No results for 'xyz'"), keeps typed text when nothing is chosen.

**Tabs and segmented control.** Tabs switch views in place; segmented switches a mode or filter of the same view. Indicator: 2px underline or filled pill, moving with a 200ms ease-in-out translate (`drip_guide interaction/motion`). Arrows, Home/End; activate on focus for instant panels, on Enter/Space for expensive ones.

**Table.** Sticky header, 36-40px rows (dense 32), cell padding 12-16px x; numbers right-aligned `tabular-nums`, text left. Row hover tint, selected tint + checkbox, inset focus ring. Sort indicator in the header button; pagination or virtualisation past a few hundred rows. Empty, loading (skeleton rows of real height) and error states in the body, header kept.

**Badge, tag, avatar.** Badge 20-22px high, 6-8px padding x, 12px medium text, semantic variants only. Avatar sizes 24, 32, 40, 64; initials fallback.

**Toast, empty state, skeleton.** Toast: icon, title, optional description and action, close (`drip_guide interaction/overlays`). Empty state: what this is, why it's empty, the one action that fills it.

## API patterns

- Spread native props, merge `className` last, accept `ref`. Emit `data-slot`, `data-variant`, `data-size`, `data-state`.
- Make required accessibility props required in TypeScript (`aria-label` on icon-only buttons, `title` on dialogs).
- One `size` and one `intent`, not booleans; parts, not `title`/`subtitle`/`footer` props. A bare `<Button>Save</Button>` must look right.

## Review questions

Can a new teammate use it without reading the source? Does any prop get the same value in 90% of uses (make it the default)? Do two states look identical (hover vs selected)? What happens with a 120-character label, an empty value, a missing image, RTL?
