# Interaction: overlays

Tooltips, popovers, menus, dialogs, sheets and toasts feel cheap when they grow from nowhere, trap you, steal focus, or vanish on the way to your pointer. Use a primitive for behaviour (`components_find`: Radix via shadcn, Base UI, React Aria), then tune the feel here. Curves and durations: `interaction/motion`; code: `interaction/recipes`.

## Choose the overlay

| Need | Use | Not |
|---|---|---|
| Name an icon button, show a shortcut | Tooltip (text only) | Popover |
| Short interactive content tied to a control | Popover | Modal |
| A list of actions | Menu | Popover with buttons |
| One value from a list | Select (combobox past ~10 options or searchable) | Menu |
| Task that blocks until done or cancelled | Dialog | Full-page route |
| Side task with context visible, mobile actions | Sheet / drawer (Vaul) | Modal |
| Result of an off-screen or async action | Toast (Sonner) | Alert dialog |
| Irreversible confirmation | Alert dialog | Toast |

## Origin and placement

- Anchored overlays scale from the trigger (Radix `var(--radix-popover-content-transform-origin)` and its `-dropdown-menu-`, `-tooltip-`, `-select-` variants; Base UI `var(--transform-origin)`). Modals scale from centre.
- Enter `opacity 0 to 1` plus `scale 0.96-0.97 to 1`; never `scale(0)`.
- Offset 4-8px; let the library flip and shift (`collisionPadding={8}`). Menus max 320-360px, internal scroll.

## Tooltips

- First open after ~500ms; neighbours open instantly with no animation for ~300ms after the last closes (`skipDelayDuration`). Open on keyboard focus at once; close on Escape, blur, pointer leave.
- Text only, one line, max ~240px, with the shortcut (`Copy link  ⌘C`). Never the only home of important information; never on disabled native buttons (`aria-disabled`, or explain inline).

## Popovers and menus

- Focus into the panel on open, back to the trigger on close. Close on Escape, outside pointer-down, item select, trigger click; popovers with unsaved input don't close on outside click.
- Menus: arrows, Home/End, type-ahead; items 32-36px desktop, 44px touch; destructive last, danger colour, separated.
- Submenus open on hover after ~100ms and on Right arrow, with a safe triangle.

## Dialogs

- For focused tasks and irreversible confirmations. Focus in (first field, or the least destructive button for alerts), trapped, returned to the opener.
- Close on Escape and a visible close button; backdrop click only when nothing is lost. Unsaved changes: confirm ("Discard changes?" with "Discard" / "Keep editing").
- Width: 400-480px confirmations, 560-640px forms; phones full width or a bottom sheet.
- Backdrop: ink at 40-60%, optional 2-4px blur, never coloured. Primary action on the right, named for the result ("Delete project"), not "OK".

## Sheets and toasts

- Side sheets keep the page in view; bottom sheets on mobile. Draggable ones use Vaul with a visible handle; modal ones follow the dialog focus rules.
- Toasts: Sonner, one position per app. Confirmations dismiss in 4-6s; pause on hover, focus and hidden tab. Errors and anything with an action (Undo, Retry) stay 8s+ or until dismissed. Max three visible. `aria-live="polite"`; never move focus into a toast.

## Layers

Z scale as tokens: sticky 10, dropdown 20, overlay 30, modal 40, toast 50, tooltip 60; no ad-hoc 9999s. Portal every overlay so `overflow: hidden` can't clip it.

Slop: modal for a three-field filter (use a popover), links inside tooltips, six toasts for one bulk action (one toast with Undo), 20px backdrop blur.
