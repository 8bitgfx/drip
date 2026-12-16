---
name: drip-interaction
description: Interaction rules - hover, press, focus-visible, disabled, loading and selected states, tooltips, popovers, menus, dialogs, drag, feedback, optimistic updates, undo, forms and validation, plus motion: whether something should move, curve, duration, springs, stagger, reduced motion, frame budget. Use when building or reviewing how UI responds to people or animates, or when it feels unresponsive, janky or slow.
user-invocable: false
disable-model-invocation: true
---

# Interaction (Drip)

Applies to every control and overlay. Call `drip_guide interaction` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- Every interactive element has default, hover, active, focus-visible and disabled states; async controls add loading, toggles add selected.
- Visible feedback within 100ms of every press; hover effects only under `(hover: hover) and (pointer: fine)`, and nothing is reachable only by hover.
- Popovers, menus and tooltips scale from their trigger; modals stay centred; Escape closes the topmost overlay.
- Prefer optimistic updates with undo over confirmation dialogs.
- Name an animation's purpose in one word or do not build it. Animate `transform` and `opacity`; never `transition: all`; never `ease-in` on UI.
- UI motion is 120-300ms, exits faster than enters, never from `scale(0)`; product UI does not animate on scroll; ship `prefers-reduced-motion` with the animation.

## Read deeper when
| Situation | Call |
|---|---|
| Gesture-driven UI, springs, momentum, sheets, materials, reduced transparency | `drip_guide interaction/fluid-interfaces` |
| State table per control, tooltips and menus, forms, drag and swipe | `drip_guide interaction/states`, `interaction/overlays`, `interaction/forms`, `interaction/gestures` |
| Curves, durations, springs, tokens, stagger and choreography for product UI | `drip_guide interaction/motion` |
| Animation frame budget, property cost, what to avoid | `drip_guide interaction/performance` |
| Working code for common motion pieces | `drip_guide interaction/recipes` |
