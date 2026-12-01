# Interaction: motion tokens, springs and choreography

The rules (frequency gate, purpose, properties, four curves, 120-300ms duration table, reduced motion) are in `drip_guide interaction`. This file holds tokens per stack, springs, and how groups move in product UI. Films and anything timed in seconds: `drip_guide video/craft`. Use the project's tokens if they exist; otherwise add these once.

## Tokens

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-enter: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-press: 140ms;   /* press, hover colour */
  --dur-fast: 150ms;    /* tooltip, small popover */
  --dur-base: 200ms;    /* menus, accordion, tab indicator */
  --dur-modal: 240ms;
  --dur-sheet: 300ms;   /* ceiling for UI motion */
}
```

Tailwind v4: `--ease-*` in `@theme` generates `ease-*` utilities (recipes use `ease-out-strong`, `ease-in-out-strong`); `starting:` is `@starting-style`; durations are `duration-150`. Motion (`motion/react`):

```tsx
export const ease = { out: [0.23, 1, 0.32, 1], inOut: [0.77, 0, 0.175, 1], drawer: [0.32, 0.72, 0, 1], enter: [0.22, 1, 0.36, 1] } as const;
<MotionConfig transition={{ duration: 0.2, ease: ease.out }} reducedMotion="user">{children}</MotionConfig>
```

`reducedMotion="user"` drops transform and layout animation, keeps opacity. GSAP: `CustomEase` with the same values; no `back`, `elastic`, `bounce`. Never invent a curve.

## More durations

| Element | Duration | Curve |
|---|---|---|
| Focus ring, command palette, 2nd+ tooltip in a group | 0ms | none |
| Page / view transition | 200-300ms in, 150-200ms out | `--ease-out` |
| Hold-to-confirm fill | 1.5-2s press, 200ms release | `linear`, then `--ease-out` |
| Spinner turn / skeleton sweep | 600-800ms / 1200-1600ms | `linear` |

Distance sets duration inside the band (6px drop 150ms, 300px panel 300ms). A calm product may run 20% slower, a dense tool 20% faster: shift every token together, never past 300ms.

## Springs

```ts
{ type: "spring", duration: 0.35, bounce: 0 }              // perceptual
{ type: "spring", stiffness: 400, damping: 35, mass: 1 }   // physical
```

| Use | Config |
|---|---|
| UI default (layout shift, segmented control, morphing button, icon swap) | `duration 0.3, bounce 0` |
| Sheet snap after drag | `duration 0.3, bounce 0.1-0.15` |
| Drag-to-dismiss settle, playful toggle | `duration 0.3, bounce 0.2` |

Bounce never above 0.3, less on big panels. Springs have no fixed end: use a tween when a step must finish. Use one wherever the user can interrupt. Velocity handoff: `interaction/fluid-interfaces`.

## Choreography of groups

One event, several things moving: decide relationships, not delays. `delay: i * 0.1` on everything makes a queue.

| Part | Is | Treatment |
|---|---|---|
| Lead | The one thing to notice | First, travels 8-16px |
| Follow | Belongs to the lead | Starts during the lead, 4-8px |
| Accent | Badges, dividers | Fades in place, or nothing |
| Still | Everything else | Does not animate |

Two leads is a hierarchy problem: fix the layout (`drip_guide layout`).

- **Together** (same object or moment, or order carries no meaning): a removed element leaves the layout at once so siblings close the gap while it fades (`AnimatePresence mode="popLayout"` plus `layout` on siblings; code in `interaction/recipes`). A view swap in one container is a crossfade.
- **Sequence** only for two rich states in a container that changes size (`mode="wait"`), or when both on screen would look broken; the second starts 50-100ms before the first ends.
- **Stagger:**

| Context | Step | Item | Group |
|---|---|---|---|
| Product UI (list loads) | 30-50ms | 200-240ms | under 300ms |
| Dashboard first load | 40-60ms | 240-300ms | under 400ms |
| Marketing hero, first visit | 60-100ms | up to 300ms | under 700ms |

Never uniform: shrink the gaps (0, 60, 100, 130, 150ms) or `stagger(0.05, { ease: "easeOut" })`. Cap lists after item 5-6. Order by importance, outward from the click for user-triggered things.

**Direction.** Forward moves content left, back moves it right (`custom` in `AnimatePresence`). Exits are simultaneous, shorter, simpler, no reverse stagger.

**Hard rules.**
1. One entrance per container: never animate the parent and stagger its children.
2. No stagger on high-frequency or keyboard surfaces (menus, palettes, select options, tab panels).
3. Never blocks: everything visible is clickable.
4. Survives interruption: stop running animations before starting new ones; stable unique `key`s.
5. Effects fire on the cause (press on click, not on the hover before).
6. Reduced motion: remove delays and travel, keep opacity, appear together.

## Implementation

CSS: `.enter > * { animation: rise 300ms var(--ease-enter) both; animation-delay: var(--d, 0ms); }` with `@keyframes rise { from { opacity: 0; transform: translateY(10px); } }`, children set `--d` (0, 60, 120ms), `both` holds delayed items at their first frame; under reduced motion swap to an opacity-only keyframe with delay 0. Motion: `delayChildren: stagger(0.05, { ease: "easeOut" })` in variants, lead `y: 12` for 0.3s, follow `y: 6` for 0.24s, accent opacity only. Before coding, write one row per element (part, start, duration, relationship); a row with no purpose is cut.
