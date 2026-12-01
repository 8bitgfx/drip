<!-- Adapted from emilkowalski/skills "apple-design" (MIT, Copyright (c) 2026 Emil Kowalski). Changes: rewritten for Drip, merged with Drip's craft rules, tool references added. Licence text: LICENSE-emil-skills. -->
# Fluid interfaces: gestures, springs, materials

Adapted from emilkowalski/skills "apple-design" (MIT, Copyright (c) 2026 Emil Kowalski). Changes: rewritten for Drip, merged with Drip's craft rules, tool references added.

An interface feels alive when motion starts from the value on screen, inherits the user's velocity, projects momentum forward, and can be grabbed and reversed at any instant. Springs make that natural: they take new input without a seam. The rules below came from Apple's WWDC talks, translated for the web (Pointer Events, CSS, Motion/framer-motion). Quiet finish rules live in `drip_guide apple`; the measured ones in `drip_guide craft`.

## 1. Respond on pointer-down
- Show feedback on `pointerdown`, commit on `pointerup`. A highlight that waits for `click` feels dead.
- Audit the input path: debounces, timers, transition waits, a 300 ms tap delay (`touch-action: manipulation`). Anything non-essential there is a bug.
- During a drag, slider or sheet, update 1:1 the whole way. Never animate only at the end.
```css
.btn:active { transform: scale(0.97); transition: transform 100ms ease-out; }
```

## 2. Direct manipulation
Content and finger move together, and the element keeps the offset from where it was grabbed. Snapping to its centre breaks the illusion.
```js
el.addEventListener("pointerdown", (e) => {
  el.setPointerCapture(e.pointerId);            // tracking survives leaving the box
  grab = e.clientY - el.getBoundingClientRect().top;
  hist = [{ y: e.clientY, t: e.timeStamp }];
});
el.addEventListener("pointermove", (e) => {
  hist = [...hist, { y: e.clientY, t: e.timeStamp }].slice(-5);   // last few samples
  y.set(e.clientY - grab - top);                                  // 1:1, no easing
});
```
Release velocity = distance / time across the history window (about the last 80 ms), not the final two points.

**Tap versus drag.** Highlight on down, commit on up. Allow about 10 px of slop: below it the press is still a tap (cancel by dragging away, restore by dragging back); past it, lock the direction and track 1:1. Watch every plausible gesture from the first move and cancel the losers once intent is clear. Final-state events (`swipeleft`) throw away the tracking you need. Pay a disambiguation delay (double-tap) only where double-tap exists. Details: `drip_guide interaction/gestures`.

## 3. Interruptibility
The most important rule. The user must be able to grab a moving element and reverse it without waiting.
- Never lock input during a transition. A closing sheet the user grabs follows the finger; it does not finish closing first.
- Restart from the **presentation** value (what is on screen now), not the target. Starting from the target jumps.
- No CSS transitions or `@keyframes` on anything a gesture drives: they cannot be grabbed mid-flight. Use a spring.
- On reversal, carry the velocity into the new animation. A hard cut leaves a velocity jump, a brick wall. Motion springs re-target with the current velocity.
- Split 2D motion into separate X and Y springs. One spring on the distance desyncs when the axes move at different speeds.
```js
import { useSpring } from "motion/react";
const x = useSpring(0, { stiffness: 400, damping: 40 });
const y = useSpring(0, { stiffness: 400, damping: 40 });   // two axes, two springs
```

## 4. Springs: damping and response
Think in two numbers, not mass, stiffness and friction.
- **Damping ratio.** 1.0 settles without bounce; below 1 it overshoots.
- **Response.** Seconds to reach the target; lower is snappier. It is not a duration: settle time follows from the parameters.
- **Default: damping 1.0**, response 0.3-0.5 s. Use about **0.8 only after momentum** (a flick, a throw). Overshoot on a menu that just faded in is wrong; on a card you flung it is right.

| Interaction | Damping | Response |
|---|---|---|
| Move or reposition (picture-in-picture) | 1.0 | 0.4 |
| Rotation | 0.8 | 0.4 |
| Sheet or drawer | 0.8 | 0.3 |

Motion's `bounce` plus `duration` maps closest (its `damping` is a physics coefficient, not a ratio):
```js
animate(el, { y: 0 },      { type: "spring", bounce: 0,   duration: 0.4 });  // default
animate(el, { y: target }, { type: "spring", bounce: 0.2, duration: 0.4 });  // after a flick only
```
Without a library, `transition: transform 400ms cubic-bezier(0.2, 0.9, 0.3, 1)` serves motion no gesture drives.

## 5. Velocity handoff
On release the animation continues at the finger's velocity, with no seam between dragging and animating. Motion takes absolute px/s; APIs that want relative velocity take `relative = v / (target - current)`. Example: 50 px/s with 100 px left gives 0.5.
```js
animate(y, target, { type: "spring", bounce: 0, duration: 0.4, velocity: releaseVelocity });
```

## 6. Momentum projection
Do not snap to the nearest point from where the finger lifted. Project where the throw would stop, then snap to the closest point to that.
```js
const project = (v /* px/s */, d = 0.998) => (v / 1000) * d / (1 - d);   // d 0.99 is snappier
const end = y.get() + project(releaseVelocity);
const snap = snapPoints.reduce((a, b) => (Math.abs(b - end) < Math.abs(a - end) ? b : a));
animate(y, snap, { type: "spring", bounce: 0, duration: 0.4, velocity: releaseVelocity });
```
Use this exponential-decay form, not `v^2 / (2a)`. It is what good sheets and carousels (Vaul, Embla) do.

## 7. Rubber-banding
Resist progressively at an edge. A hard stop reads as frozen; rising resistance reads as "responsive, nothing more here".
```js
// o = overshoot past the bound, D = the dimension (viewport or container size)
const rubber = (o, D, c = 0.55) => (o * D * c) / (D + c * Math.abs(o));   // o*D*0.55/(D+0.55*|o|)
```

## 8. Spatial consistency and hints
- Enter and exit along the same path: in from the right means out to the right.
- Set `transform-origin` to the trigger so menus, popovers and sheets grow from their button.
- Telegraph the outcome: in-between frames point at the final state (a control grows toward the finger); they do not blindly interpolate.
- Animate `transform` and `opacity` only; add `will-change` after you measure dropped frames. Layout properties (`width`, `top`, `margin`) animate on the main thread and jank. Very fast motion may carry a subtle stretch or blur to encode speed.

## 9. Materials and depth
A material is a translucent layer of chrome (bars, sheets, sidebars) with content scrolling under it. Not for content cards.
- **Weight encodes role.** Heavier, darker material separates structural regions (sidebars); lighter material draws the eye to controls. Never stack a translucent surface on another: legibility collapses.
- **Scale with the surface.** Bigger surfaces get more blur and a deeper shadow than chips. Heavier shadow over busy content, lighter over plain.
- **Scrim rules.** A blocking task: surface plus a dimming scrim, and the page pushed back. A parallel panel: translucency and offset, no scrim. Stacked sheets dim and push back each parent in turn.
- **Vibrancy.** Over blur, flat grey text dies: use higher contrast, a slightly heavier weight, about +0.01em tracking. Put colour on a solid layer, not the translucent one.
- **Edge fade, not a 1 px divider.** Where content meets floating chrome, fade a blur or gradient mask; only where the chrome really overlaps.
- **Materialise.** Animate blur radius and scale together on enter and exit, so it arrives as a thing and not as an opacity fade.
```css
.toolbar {
  position: sticky; top: 0;
  background: rgb(255 255 255 / 0.6);
  backdrop-filter: blur(20px) saturate(180%);
  border-top: 1px solid rgb(255 255 255 / 0.4);          /* light catching the edge */
}
.toolbar::after {                                         /* edge fade instead of a divider */
  content: ""; position: absolute; inset: 100% 0 auto; height: 24px; pointer-events: none;
  background: linear-gradient(rgb(0 0 0 / 0.08), transparent);
}
@supports not (backdrop-filter: blur(1px)) { .toolbar { background: #fff; } }
```

## 10. Feedback: motion, sound, haptics
1. **Causality.** Fire on the real event (the toggle flips, the item snaps home) and match the feel to the action.
2. **Harmony.** Visual, sound and haptic land on the same frame. A CSS transition must not lag a `navigator.vibrate` call.
3. **Utility.** Spend feedback on meaningful moments (commit, snap, error). Over-feedback teaches people to ignore it.

Four kinds of message: status, completion, warning, error. Validate inline, not on submit.

## 11. Reduced motion, transparency, contrast
Three independent signals; build all three into components. Reduced motion means gentler, not none.
```css
@media (prefers-reduced-motion: reduce) { .sheet { transition: opacity 200ms ease; transform: none !important; } }
@media (prefers-reduced-transparency: reduce) { .toolbar { background: #fff; backdrop-filter: none; } }
@media (prefers-contrast: more) { .toolbar { background: #fff; border: 1px solid currentColor; } }
```
Reduced motion: cross-fade instead of slide and spring, drop overshoot, keep opacity and colour changes that explain. Also avoid full-viewport moving backgrounds, slow loops near 0.2 Hz, and abrupt brightness jumps (ease theme changes). Large moving objects go semi-transparent while they travel.

## 12. Type: tracking and leading by size
Tracking is size-specific; one fixed value is wrong somewhere. Large text wants negative tracking, small text slightly positive. Leading shrinks as size grows.

| Size | Tracking | Leading |
|---|---|---|
| Display 48 px and up | -0.02em | 1.05-1.1 |
| Heading 24-40 px | -0.01em | 1.15-1.25 |
| Body 16-18 px | 0 | 1.5 |
| Small 12-13 px | +0.01em | 1.4-1.5 |

Rank with weight, size and leading as a set; emphasise with weight. Size in `rem` so text scales. Try `system-ui` before a custom face; `font-optical-sizing: auto`. Measured by `craft/display-tracking` and `craft/leading`.

## 13. The eight foundations, one line each
1. **Purpose.** Decide what not to build; every feature spends the user's time, attention and trust.
2. **Agency.** Offer choices and easy undo; confirm only the destructive and irreversible.
3. **Responsibility.** Ask for privacy at the right moment, anticipate misuse, cut a feature whose risk beats its value.
4. **Familiarity.** Build on patterns people know; same look, same behaviour, same place; break one only with proof.
5. **Flexibility.** Adapt to device, context and ability; let people personalise when no layout fits all.
6. **Simplicity.** Not minimalism: strip the unneeded, rank by hierarchy, common path first, advanced one level down.
7. **Craft.** Every spacing, timing and alignment is a decision you can defend; sloppiness reads as carelessness.
8. **Delight.** The outcome of the other seven; pick the emotion you want and reinforce it everywhere.

Also: every screen answers where am I, where can I go, what is here, how do I leave. Group by proximity and place a control near what it changes. Name nav items for their contents ("Library"), not "Home".

## 14. Process
- Prototype interactively; a working demo outweighs a pile of static frames, and it sets the bar for the build.
- Design interaction and visuals together; motion is not a layer added after the pixels.
- Review motion in slow motion and frame by frame. Capture pressed, hover and mid-transition states with `fitcheck_shot`, and test with real people in real context.

## Quick reference
| Need | Do |
|---|---|
| Default spring | damping 1.0, response 0.3-0.5 s |
| After a flick | damping about 0.8 |
| Interrupt | restart from the live value, keep velocity |
| Throw landing | `current + (v/1000)*d/(1-d)`, d 0.998 |
| Edge | `o*D*0.55/(D+0.55*abs(o))` |
| Tap slop | about 10 px |
| Animate | `transform` and `opacity` only |

Licence: `LICENSE-emil-skills` sits beside this file.
