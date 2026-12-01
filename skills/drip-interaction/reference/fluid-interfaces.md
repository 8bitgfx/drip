<!-- Adapted from emilkowalski/skills "apple-design" (MIT, Copyright (c) 2026 Emil Kowalski). Changes: rewritten for Drip, merged with Drip's craft rules, tool references added. Licence text: LICENSE-emil-skills. -->
# Fluid interfaces: gestures, springs, materials

Adapted from emilkowalski/skills "apple-design" (MIT, Copyright (c) 2026 Emil Kowalski). Changes: rewritten for Drip, merged with Drip's craft rules, tool references added.

An interface feels alive when motion starts from the value on screen, inherits the user's velocity, projects momentum forward, and can be grabbed and reversed at any instant. Curves and tokens: `interaction/motion`; drag rules: `interaction/gestures`.

## 1. Respond on pointer-down

Feedback on `pointerdown`, commit on `pointerup`. Remove debounces, timers and tap delay (`touch-action: manipulation`). During a drag, slider or sheet, update 1:1 the whole way; never animate only at the end.

## 2. Direct manipulation

Content and finger move together and the element keeps the offset where it was grabbed; snapping to its centre breaks the illusion. Track with `setPointerCapture`, remember `grab = e.clientY - top`, write `y.set(e.clientY - grab - top)` 1:1. Release velocity = distance / time across the last ~80ms of samples, not the final two points. Tap versus drag: ~10px of slop (below it a tap; past it lock direction and track 1:1). Watch every plausible gesture from the first move and cancel the losers once intent is clear.

## 3. Interruptibility

The user can grab a moving element and reverse it without waiting.

- Never lock input during a transition; a closing sheet the user grabs follows the finger.
- Restart from the presentation value (on screen now), not the target, and carry the velocity into the new animation.
- No CSS transitions or keyframes on anything a gesture drives; use a spring, separate X and Y for 2D (`useSpring(0, { stiffness: 400, damping: 40 })`).

## 4. Springs: damping and response

Damping ratio 1.0 settles without bounce, below 1 overshoots. Response is seconds to the target. Default damping 1.0, response 0.2-0.3s; about 0.8 only after momentum (a flick, a throw).

| Interaction | Damping | Response |
|---|---|---|
| Move or reposition | 1.0 | 0.3 |
| Rotation, sheet or drawer | 0.8 | 0.25 |

Motion: `{ type: "spring", bounce: 0, duration: 0.3 }` default; `bounce: 0.2` after a flick only (its `damping` is a coefficient, not a ratio).

## 5. Velocity handoff and momentum projection

On release the animation continues at the finger's velocity. Motion takes absolute px/s; relative-velocity APIs take `v / (target - current)`. Don't snap to the nearest point from where the finger lifted: project where the throw would stop, then snap to the closest point to that (exponential decay, as Vaul and Embla do).

```js
const project = (v /* px/s */, d = 0.998) => (v / 1000) * d / (1 - d);   // d 0.99 is snappier
const end = y.get() + project(releaseVelocity);
const snap = snapPoints.reduce((a, b) => (Math.abs(b - end) < Math.abs(a - end) ? b : a));
animate(y, snap, { type: "spring", bounce: 0, duration: 0.3, velocity: releaseVelocity });
```

## 6. Rubber-banding

Resist progressively at an edge; a hard stop reads as frozen. `o` = overshoot past the bound, `D` = container size:

```js
const rubber = (o, D, c = 0.55) => (o * D * c) / (D + c * Math.abs(o));
```

## 7. Materials and depth

A material is translucent chrome (bars, sheets, sidebars) with content scrolling under it; not for content cards.

- Never stack a translucent surface on another. Bigger surfaces get more blur and a deeper shadow.
- Scrim: a blocking task gets surface plus dimming scrim; a parallel panel gets translucency and offset, no scrim.
- Over blur, flat grey text dies: raise contrast, slightly heavier weight, colour on a solid layer.

```css
.toolbar { background: rgb(255 255 255 / 0.6); backdrop-filter: blur(20px) saturate(180%); border-top: 1px solid rgb(255 255 255 / 0.4); }
@supports not (backdrop-filter: blur(1px)) { .toolbar { background: #fff; } }
```

## 8. Reduced motion, transparency, contrast

Three independent signals; build all three in. Reduced motion is gentler, not none: cross-fade instead of slide and spring, drop overshoot, keep opacity and colour.

```css
@media (prefers-reduced-motion: reduce) { .sheet { transition: opacity 200ms ease; transform: none !important; } }
@media (prefers-reduced-transparency: reduce) { .toolbar { background: #fff; backdrop-filter: none; } }
@media (prefers-contrast: more) { .toolbar { background: #fff; border: 1px solid currentColor; } }
```

Capture mid-transition states with `fitcheck_shot`.
