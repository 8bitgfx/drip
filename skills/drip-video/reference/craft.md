# Craft: film principles, easing, springs, materials, choreography

Code assumes the kit: one paused `tl`, `spring({ bounce })`, seeded `rand()`, absolute times. Product-UI easing and durations: `drip_guide interaction/motion`; this file is film timing only.

## The principles, for film

| Principle | Do | Don't |
|---|---|---|
| Timing | Hero move 0.8-1.4s, small 0.4-0.7s | UI timing (0.2s) for all |
| Anticipation | Pull back 10-20% for 0.08-0.2s before a big move | Anticipate small moves or text |
| Overlap | Next move at 60-80% of the last | Wait for each move like a slideshow |
| Staging | One focal point plus one secondary | Four things competing at the peak |
| Object permanence | What leaves goes somewhere (an edge, into the motif) | Vanish with nowhere to go |

## Easing is a velocity curve

| Curve | Use |
|---|---|
| `power2.out`, `power3.out` | arrivals, most entrances |
| `expo.out` | snaps, punchy reveals |
| `power2.in` | leaving, falling |
| `power3.inOut`, `expo.inOut` | big morph or camera move between held states |

Arrivals use out-curves, departures in-curves; never `ease-in` on an arrival.

### Springs

`spring({ bounce })` is closed form, so seeking is safe.

| bounce | Overshoot | Use |
|---|---|---|
| 0 | 0% | type, UI, big calm elements |
| 0.08 | ~2% | cards, windows |
| 0.15 | ~8% | buttons, small objects |
| 0.25 | ~20% | hero, stickers, logos |
| >0.3 | 30%+ | jokes only |

Heavier: 1.0-1.4s, lower bounce, more anticipation. Lighter: 0.5-0.7s, higher bounce.

### Velocity across joined tweens

B starts at the speed A ended with. Join out-curve to in-curve only with a deliberate hold. To pass through a point, use ONE tween with a path, or end A on `power1.out` and start B on `power1.in` overlapped 0.1s. After an overshooting spring, start the next move at the peak (~35% in), not after the settle.

## Materials

| Material | Easing and timing | Extras |
|---|---|---|
| Glass, frosted panel | `power3.inOut`, 0.9-1.3s, no bounce | blur and opacity follow speed; highlight sweeps after |
| Paper, card | `power2.out`, 0.5-0.8s, bounce 0.05, 1-3deg rotation | small drift after landing |
| Type | bounce 0, `power3.out`/`expo.out`, 0.5-0.9s | clip or mask reveals |
| Elastic, rubber | bounce 0.25-0.35, squash 15-25% | settle 0.6-0.9s |
| Heavy metal | `power2.in`, hard stop, 3-6px shake, no bounce | camera nudge; low sound |
| Mechanical (cursor) | exact, `power2.out` 0.25-0.5s | no wobble; settle only before a click |

## Choreography

- One lead, first and furthest; followers 0.05-0.15s later and less far; background last or still.
- The cause arrives before the effect (cursor reaches the card, then the card moves).
- Counter-motion: lead goes right, background goes left 5-10% as far. Things appearing together come from one point.
- Stagger order: index for lists, centre-out for radial, reversed for exits; never random for important items.

| Stagger | Per item | Total |
|---|---|---|
| Letters | 0.02-0.04s | 0.6s a line |
| Words | 0.06-0.12s | 0.8s |
| Cards or rows | 0.06-0.1s | 0.8s (1.2s for 10+) |
| Radial | 0.03-0.05s per ring | 1.0s |

### Leading and trailing edges

A shape moving as a whole looks stiff: leading edge on a fast spring, trailing edge softer and 0.05-0.12s later. `onUpdate` runs on every seek, so the result stays a pure function of time.

```js
const state = { l: 160, r: 240 };
const apply = () => gsap.set(S("#pill"), { x: state.l, width: state.r - state.l });
apply();
tl.addLabel("stretch", 2.0)
  .to(state, { r: 1120, duration: 0.7, ease: spring({ bounce: 0.18 }), onUpdate: apply }, "stretch")
  .to(state, { l: 160, duration: 0.9, ease: spring({ bounce: 0 }), onUpdate: apply }, "stretch+=0.08");
```

### Anticipation and squash

```js
tl.to("#ball", { y: "+=30", scaleX: 1.12, scaleY: 0.88, duration: 0.14, ease: "power2.out" }, "j")      // crouch
  .to("#ball", { y: -420, scaleX: 0.9, scaleY: 1.14, duration: 0.45, ease: "power2.out" }, "j+=0.14")   // launch
  .to("#ball", { y: 0, scaleX: 1.2, scaleY: 0.8, duration: 0.4, ease: "power2.in" }, "j+=0.59")         // hit
  .to("#ball", { scaleX: 1, scaleY: 1, duration: 0.5, ease: spring({ bounce: 0.25 }) }, "j+=0.99");
```


## Check

`motion_frames` with `from`, `to`, `step: 0.033` across the move: clear anticipation, lead before follow, visible overshoot and settle, no collisions. A strip of evenly spaced copies means linear easing.
