# Product shots: animated demos

An animated demo is a short film in which one thing happens in a believable product. Every motion has a cause, reads at normal speed, and the payoff is visible at shown size. Frame the still first (`productshots/frames`), then animate.

## Pick the story's shape

| Shape | The story | Cursor | Example |
|---|---|---|---|
| **How it feels to use** | One satisfying gesture; result appears under the hand | Yes | Cmd+K, type, Enter, issue assigned |
| **A flow** | A few screens as one continuous object | Yes (touch on a phone) | Card opens into its screen, booking confirmed |
| **What the system does** | A consequence lands elsewhere | Usually none | Payment arrives, payout row appears |

The wrong shape gets busier, not better. Prefer the calmer frame.

## Beats and timing

- 3 to 5 beats building to one payoff. Hero loop 10 to 16 seconds.
- Open on a finished screen that works as a still.
- The payoff holds about 2 seconds before reset; otherwise nothing sits still over ~3 seconds; the next action begins within about a second of the exit.

Write the beats before code:

```
Poster: inbox with the reply sent and "Resolved" on the thread
1  0.0s  Cursor rests in empty space beside the thread list
2  1.2s  Moves to "Reply", presses, composer opens with its height
3  2.4s  Types 38 characters (~45 ms/char, natural jitter)
4  4.6s  Presses Send; bubble moves from composer into the thread
5  5.8s  Status pill rolls Open → Resolved; sidebar count rolls 12 → 11
   8.0s  Hold
   10.0s Reset: reply and status leave together in reverse, 60 ms apart
```

## The poster frame

Choose the settled beat that tells the story alone, never one mid-change. Under `prefers-reduced-motion: reduce`, and before the demo enters the viewport, show the poster.

## Easing and duration

Story timing for demo films. UI-product curves and durations: `drip_guide interaction/motion`.

| Motion | Curve | Duration |
|---|---|---|
| Travel (cursor, card across) | `cubic-bezier(0.45, 0, 0.1, 1)` | 500 to 900ms by distance |
| Arrival from nowhere (card, toast) | `cubic-bezier(0.25, 0.8, 0.25, 1)` | 400 to 800ms |
| UI feedback (press, hover, toggle) | `ease-out` | 100 to 200ms |
| Phone in-app transitions | `cubic-bezier(0.3, 0.75, 0.1, 1)` | ~500ms |

- Storytelling may be unhurried; product feedback never is.
- Related responses overlap, causes precede effects. Stagger groups in reading order 40 to 80ms; grid tiles 80 to 120ms.
- No bounce on solid things.

## The cursor

- Rests on empty surface near its next move, never on an unused control; no wandering.
- Never covers the words it clicks: aim inside the target, off its text (~85% across, 60% down).
- Its kind matches what is under it (arrow, I-beam, grab, resize).
- The press is visible: the cursor dips (scale ~0.9 for 100ms) and the control shows pressed before the result.
- On a phone use a soft-circle touch indicator. No cursor means no stand-in spotlight.
- Keyboard stories show a small keycap overlay (⌘ K).

## Text and values that change

- **Every change moves:** a label rolls or crossfades in its slot, a number rolls; nothing jumps in one frame. Animate only what changed and shift what follows by its measured width.
- A button's new label changes on the same button; never swap in a second button.
- Status words roll vertically in a clipped slot; several rows cascade ~60ms apart.
- Numbers roll digit by digit, last digit first, tabular figures, then hold.
- Typing: 35 to 70ms per character with small random variation, blinking caret (530ms) only when idle. A draft becomes the posted message in place at its final height. Streaming AI answers grow line by line; sources and actions arrive last.

## Things that arrive, travel and leave

- **Nothing pops.** Everything has an entrance and stays mounted until its exit finishes.
- **Solid things do not fade through:** windows, phones, cards arrive by moving, never revealed by a hard clip.
- **Neighbours make room continuously:** animate the container's height, not a one-frame shove.
- **One object, one trip:** measure the landing element, then fly; decelerate over the last third, no bounce.
- **A carried card is held:** scale ~1.03, a deeper shadow, a degree or two of tilt, settling flat on drop.

## Loops and resets

- A reset removes what the loop added as one thing, with a visible cause (Undo, Clear, a panel closing) or invisibly (a cut while something covers the screen).
- Data never rewinds in view. Never play a navigation backwards: undo state in place in a quick reverse stagger.
- Camera: push in only when the payoff would be too small to read, once, cursor still. A zoom never rescues a weak frame.

## Building it

- **Drive from a timeline,** not scattered `setTimeout`s: beats with times that set state (`{ composerOpen: true }`) so a beat can be scrubbed and paused. Keep elements mounted and toggle state so exits animate.
- **Measure targets** (`getBoundingClientRect`, recomputed on resize); never hard-code coordinates.
- Animate `transform` and `opacity`; height through a measured container or `grid-template-rows: 0fr → 1fr`.
- **Play policy:** a hero loops while in view; a feature card plays once on entry or hover; pause on `visibilitychange` and out of view; a pause button for loops over 5 seconds.
- **Reduced motion:** the poster still.
- **Accessibility:** `role="img"` with a label that tells the story, contents `aria-hidden`, a focusable pause button outside the image role.

## Review the film

Watch at normal speed, then step each beat at 40 to 80ms frames:
- [ ] The poster tells the story alone.
- [ ] Every cursor move is explained and stays off the words it clicks.
- [ ] Nothing pops or jumps; neighbours move with insertions and removals.
- [ ] The payoff reads at shown size and holds ~2s; reset has a cause, no dead air.
- [ ] It pauses off screen and stands still under reduced motion.

## Demo slop

| Tell | Fix |
|---|---|
| Cursor curving between unrelated controls | Every move goes to the next action |
| Typewriter text at a robotic rhythm | Small per-character variation |
| Labels swapped in one frame; fades with no cause | Roll or crossfade in a slot |
| New row shoving the list; reset by jump cut | Container height carries rows; reverse stagger |
| 30-second loop replaying the flow twice; sparkle burst when AI finishes | 10 to 16s, one story; the answer streamed |
