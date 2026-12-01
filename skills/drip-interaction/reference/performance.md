# Interaction: animation performance

Motion that misses frames is worse than none. The question is "does every frame finish in time on a mid-range phone?"; a fast laptop hides almost everything. Budget: 60Hz 16.7ms, 120Hz 8.3ms; design against 8ms.

## Cost tiers

| Tier | Properties | Per frame |
|---|---|---|
| Composite only | `transform` (`translate`, `scale`, `rotate`), `opacity` | Cheapest, compositor |
| Usually composited | `filter` (Chromium), `clip-path`, `background-color` | Measure in Safari and Firefox |
| Paint | `box-shadow`, `border-radius`, `color`, `background`, `outline` | Repaints |
| Layout + paint | `width`, `height`, `padding`, `margin`, `top`, `left`, `border-width`, `font-size`, `gap`, `grid-template-*` | Re-measures neighbours |

| Instead of | Do |
|---|---|
| `width`/`height`/`padding` to grow | `scale` |
| `top`/`left`/`margin` to move | `translate` |
| `box-shadow` on hover | Bigger shadow on `::after`, animate its `opacity` |
| `height: 0` to `auto` | `clip-path: inset(0 0 100% 0)` to `inset(0)`, or `grid-template-rows: 0fr` to `1fr` (layout; 200ms) |

## Where it runs

CSS transitions and keyframes on `transform`/`opacity` run on the compositor and survive a busy main thread; WAAPI (and Motion `animate()` handed to it) can too. `requestAnimationFrame`, GSAP, Motion `layout`/`layoutId`, drag/inertia and `useTransform` chains run on the main thread, always.

The danger is motion playing while the page works (route change, hydration, fetch): a tab indicator on a shared layout animation drops frames during navigation, the same indicator as a CSS `transform` transition does not. CSS or WAAPI for predetermined motion and anything during load; Motion for springs, exits, layout and gestures on an idle page. Older Motion versions run `x`/`y`/`scale` on the main thread (use `animate={{ transform: "translateX(100px)" }}`). Layout animations measure the DOM every frame: small subtrees only.

## Traps

- **State per frame.** `setState` in rAF, `pointermove`, scroll or drag re-renders every frame: set `ref.current.style.transform` or `x.set(...)`.
- **Inherited CSS variables.** A per-frame custom property on a parent restyles every descendant; set `transform` on the moving element.
- **Blur.** 2-4px softens a crossfade; never animate above 20px (worst in Safari); keep `backdrop-filter` panels small.
- **`will-change`** only for a measured first-frame hitch, on the moving element. Never `all`, `*`, big containers or paint properties; for anything large add it on `pointerdown`, remove after.
- **Loops.** Pause offscreen (`IntersectionObserver`) and when `document.hidden`; kill animations on unmount; shimmer via `transform`, not `background-position` per row.

## Diagnose in this order

1. Which properties really animate (expand `transition: all`)? 2. Jank on a busy page? Move to CSS/WAAPI. 3. React re-rendering per frame? 4. Inherited variable or too many nodes? 5. Blur above 20px? 6. Still a first-frame hitch? Now `will-change: transform`.

Measure with DevTools Performance (red frames, long tasks) and Rendering (Paint flashing, Layer borders); confirm on a real mid-range phone (throttling models CPU, not GPU) and say which findings need a device recording.
