# Interaction

Good interaction feels like the interface is listening. A press answers in the same frame, focus is always findable, overlays come out of the thing you touched and go back to it, nothing makes you wait without saying why, and mistakes are cheap because they can be undone. Motion answers, shows where things came from and went, then gets out of the way. Keyboard, touch and mouse users each get a complete, fast path.

## The procedure

1. **Inventory the controls:** every interactive element in scope, what it does, how often it is hit.
2. **Use a primitive for anything with behaviour** (dialogs, popovers, menus, selects, tabs, tooltips, toasts, drawers): `components_find`, then `components_get`. Radix, Base UI and React Aria own focus, keyboard, ARIA and dismissal; you own the feel. Prefer a ready piece (Sonner, Vaul).
3. **Write the state table** per control type (`interaction/states`) from the project's tokens; add a token rather than hard-code.
4. **Decide motion** (Motion section). Read the project's existing tokens (`--ease`, `--duration`, `@theme`, `motion/react`, `gsap`) and extend them, never a parallel set.
5. **Walk every path three ways:** mouse, keyboard only (Tab, Enter, Space, Escape, arrows), touch. Nothing hover-only.
6. **Break it:** double-click submit, Escape mid-open, hover in and out fast, drag off and release, offline, paste 200 characters, re-trigger an animation half way.
7. **Capture:** animations at 10-20% speed, `prefers-reduced-motion` on, `fitcheck_shot` rest, hover, focus and pressed, `fitcheck_lint`, `fitcheck_done`.

## The craft

### Response time

Under 100ms: show the result or press state. 100ms-1s: press state at once, spinner only past ~300ms. 1-10s: skeleton or progress in place, rest of UI usable. Over 10s: determinate progress, what is happening, cancel. Update optimistically, roll back with a message.

### Press, hover, focus

- **Press:** `:active` scale 0.96-0.98 (cards 0.98-0.99), 140ms `--ease-out`, or one step darker. Feedback on `pointerdown`, act on `click`. `touch-action: manipulation`.
- **Hover** is a hint, never the only path. Gate with `@media (hover: hover) and (pointer: fine)`. One colour step (4-8% lightness), 120-150ms `ease`. Linked cards lift 1-2px, no tilt or cursor glow. Row actions show on hover and focus-within, always on touch.
- **Focus:** `:focus-visible` ring on `a, button, input, select, textarea, summary, [tabindex]` (inputs on any focus): `outline: 2px solid var(--ring); outline-offset: 2px`, 3:1 against control and page, no transition, never `box-shadow`. No positive `tabindex`; `scroll-padding-top` = sticky header height.

### Disabled, loading, selected, feedback

- Disabled: opacity 0.45-0.5, no hover or press change. To explain why, `aria-disabled="true"` (stays focusable) plus a tooltip. Read-only is not disabled.
- Loading: keep the label's width, overlay the spinner, `aria-busy`, ignore repeat clicks; spinner after 150-300ms, visible 300-500ms.
- Routine success is the result itself; toast only when off-screen or delayed. Destructive: do it, "Deleted. Undo" for 5-8s; confirm only the irreversible, button named for the action. Errors say what and how to fix, next to where; `aria-live="polite"`, toasts never take focus.

### Perceived performance, keyboard

Prefetch on `pointerenter`/`focus`; skeletons and frame first, never a blank screen with a centred spinner. 100+ uses a day gets a shortcut shown in menus and no animation; arrows, Home/End, type-ahead in lists; Escape walks back one level; never hijack Ctrl/Cmd+F.

## Motion

**Frequency gate.**

| How often one person sees it | Decision |
|---|---|
| 100+ a day or keyboard-triggered | None; instant |
| Tens a day (hover, row select, tab switch) | Colour/opacity 120-150ms, or nothing |
| Occasional (menus, modals, sheets, toasts) | Standard motion below |
| Rare or first-time (onboarding, success, hero) | One authored moment |

**Purpose gate.** One word: feedback, continuity, state, relationship, explanation (marketing only), delight (rare tier). No word, no motion. Data being read or acted on never moves for style.

**Cheapest tool.** CSS transition for state; `@starting-style` for mount; keyframes for one-shots and anything during load; WAAPI for JS control; Motion for springs, exits, layout moves, gestures.

**Properties.** `transform`, `opacity`, `clip-path`, `filter: blur(2-4px)` on crossfades. Never `top`, `left`, `width`, `height`, `margin`, `padding`, never `transition: all`; name them. Cost tiers: `interaction/performance`.

**Curves (tokens, defined once).**

| Token | Value | For |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entering or leaving: menus, toasts, modals, press release |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Moving while on screen: tab indicator, reorder, resize |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets and drawers |
| `--ease-enter` | `cubic-bezier(0.22, 1, 0.36, 1)` | Authored entrance that settles |
| `ease`, `linear` | keywords | Hover colour; progress, spinners, marquees |

Never `ease-in` on UI; never overshoot except drag release. Springs for anything grabbable or reversible: `{ type: "spring", duration: 0.35, bounce: 0 }`, bounce at most 0.3.

**Durations (UI motion is 120-300ms).**

| Element | Enter | Exit |
|---|---|---|
| Press, hover colour | 120-150ms | 120ms |
| Tooltip | 125-150ms | 120ms; 0 between neighbours |
| Dropdown, popover, select | 150-200ms | 120-150ms |
| Accordion, tab indicator | 200-240ms | 150-200ms |
| Modal + backdrop | 200-240ms | 150-180ms |
| Sheet, drawer, toast, view swap | 240-300ms | 180-240ms |

Exit about 75% of enter, never under 120ms. Tokens per stack, springs, stagger, view swaps, choreography: `interaction/motion`. Films and video: `drip_guide video/craft`.

**Enter and exit.** Start from `opacity: 0` plus `translateY(6-8px)` or `scale(0.96)`, never `scale(0)`. Popovers grow from the trigger, modals from centre. One entrance per container. Re-triggering reverses from where it is (transitions or springs, not keyframes).

**Scroll.** Product UI: nothing animates on scroll. Marketing: at most one scroll moment per page, once, with a static fallback (`animation-timeline: view()`).

**Reduced motion** means fewer and gentler, not none; ship it with the animation (`@media (prefers-reduced-motion: reduce)`: `transition-property: opacity`, `transform: none`, delays 0). Keep opacity and colour feedback, drop movement and overshoot, pause control for anything moving over 5s.

## Slop for interaction and motion

Visual slop: `rules/slop-tells`.

| Tell | Fix |
|---|---|
| `hover:scale-105` everywhere, shadow bloom; no press state | Gate hover; colour step; lift 2px max; `:active` scale 0.97 |
| `transition-all duration-300` | Named properties, 150-200ms, ease-out token |
| Modal from `scale(0)`; dropdown from its centre | `scale(0.96)` + fade; trigger origin |
| Every section fades up on scroll; bounce on buttons | Remove; one authored moment; bounce 0 |
| Panel slides, then its rows cascade; 100ms stagger on 20 rows | One entrance; 30-50ms, capped after item 6 |
| Submit disabled until valid; spinner shrinks the button | Enabled, show what to fix; keep width |
| "Are you sure?" on every delete; toast on every save | Do it plus Undo; inline "Saved" |

## Done when

- [ ] Every control shows hover (pointer only), active, focus-visible, disabled; async ones show loading without layout shift.
- [ ] Keyboard-only walk completes every task; hit areas 44px on touch.
- [ ] Overlays open from their trigger, close on Escape, trap and return focus; destructive actions undoable or confirmed by name.
- [ ] Every animation passes the purpose and frequency gates, uses cheap properties and tokens (120-300ms), reverses smoothly mid-way, respects reduced motion.
- [ ] `fitcheck_shot` captured hover/focus/pressed; `fitcheck_done` ran.

## Reference files

`drip_guide interaction/motion` (tokens, springs, stagger, choreography), `interaction/performance` (frame budget, property cost), `interaction/recipes` (working code), `interaction/states` (state table per control), `interaction/overlays` (tooltip to toast), `interaction/forms`, `interaction/gestures` (drag, swipe, sliders), `interaction/fluid-interfaces` (springs, velocity handoff, materials). Related: `drip_guide a11y`, `mobile`.

## Sources

Emil Kowalski, *emil-design-eng* and *apple-design* (MIT; `reference/LICENSE-emil-skills`); *Make Interfaces Feel Better*, UI UX Pro Max, Taste Skill (MIT); Impeccable (Apache-2.0); Vercel guidelines, *animate*, *choreograph*, *animation-performance* (paraphrased only).
