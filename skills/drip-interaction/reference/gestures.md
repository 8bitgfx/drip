# Interaction: drag, swipe and gestures

A gesture feels right when the element stays glued to the finger, keeps the flick's momentum on release, slows instead of hitting a wall, and never jumps when a second finger lands. Reach for a library first (`components_find`): Vaul for sheets, dnd-kit or Pragmatic drag and drop for lists, Embla for carousels, Motion `drag`. Springs, velocity handoff, rubber-banding maths: `interaction/fluid-interfaces`.

## Rules

1. **Glue to the pointer.** 1:1, no transition; set `transform` each `pointermove` (or a motion value), never via React state or a parent CSS variable.
2. **Capture.** `el.setPointerCapture(e.pointerId)` on `pointerdown`; track one `pointerId`, ignore others.
3. **Threshold.** Under ~3-5px (mouse) or ~8-10px (touch) is a tap, not a drag.
4. **Axis early.** If the first ~10px is mostly horizontal on a vertical sheet, let the page or carousel have it.
5. **Release on momentum.** Dismiss or snap when distance passes the threshold or velocity passes ~0.11 px/ms (measure the last ~100ms on long drags).
6. **Settle with a spring** from the current position and velocity (`duration 0.3, bounce 0.1-0.2`).
7. **Damp past the edge** (rubber band), never a dead stop.
8. **Clean up every ending:** `pointerup`, `pointercancel`, `lostpointercapture`, window `blur`.
9. **Always an alternative:** move buttons, keyboard (Space picks up, arrows move, Space drops, Escape cancels), a close button on swipeable sheets and toasts.

```ts
const SWIPE_DISTANCE = 120, SWIPE_VELOCITY = 0.11;   // px, px per ms
// pointermove: drag.y = raw < 0 ? -8 * Math.sqrt(-raw) : raw; el.style.transform = `translateY(${drag.y}px)`
function onPointerUp(e: PointerEvent) {
  if (!drag.active || e.pointerId !== drag.id) return;
  const velocity = Math.abs(drag.y) / (performance.now() - drag.startT);
  const dismiss = drag.y > SWIPE_DISTANCE || (drag.y > 0 && velocity > SWIPE_VELOCITY);
  el.style.transition = "transform 300ms var(--ease-drawer)";
  el.style.transform = dismiss ? "translateY(100%)" : "translateY(0)";
  end();
}
```

`touch-action: none` (`pan-y` on a horizontal swiper) set before the gesture starts; `draggable="false"` on images inside. A scrollable body inside a sheet starts the sheet drag only when scrolled to the top.

## Patterns

- **Reorder:** lift with one shadow level, `scale(1.02)`, same-height placeholder; neighbours move on a 150-200ms transform transition, the dragged item has none; drop settles in 200ms. Auto-scroll near the edge; announce moves via a live region.
- **Sliders:** 16-20px thumb, 44px hit area on touch, track click jumps the thumb. Show the value while dragging and in an editable field. Arrows step, Page Up/Down 10%, Home/End.
- **Carousels:** native `scroll-snap-type: x mandatory`; visible prev/next, never auto-advance without a pause control.
- **Swipe actions and pull-to-refresh:** reveal colour and icon under the row, commit past ~40% width or a fast flick, always with a menu equivalent. Custom pull-to-refresh only in installed apps.

Test on a real device: second finger mid-drag, scrolling across the control, release outside, app switch mid-drag, drag again afterwards.
