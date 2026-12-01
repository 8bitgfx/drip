# Product demos in a film

The picture is real: real screens, real flows. Cursor, camera and framing exist to make it legible.

## Real screens only

- Freeze the running product with `motion_ui_freeze` (dev server or live site) and animate its real elements (`drip_guide video/ui`). Fallback: 2x screenshots or recordings from the user or the project (`public/`, `docs/`, `assets/`).
- Never invent a dashboard, chart, metric, user or feature. Private data becomes labelled "Example data", stated in the storyboard. No real UI at all: make a metaphor film (`drip_guide video/direction`).
- Assemble in the order a person would understand: layout frame 0.5s, main block 0.5s, secondary blocks stagger 0.06s outward, details last and quick, each arriving from where it belongs.

## Cursor

| Rule | Value |
|---|---|
| Path | an arc with 6-12px overshoot and return, never straight |
| Speed | `power3.out`, 0.5-0.9s for a long move |
| Before click | 0.08-0.15s hover settle |
| Click | scale 0.9 over 0.08s, back over 0.15s; ripple or press state |
| After click | UI responds within 0.07-0.13s |
| Size | 28-40px at 1080p |

```js
const c = { t: 0 }, A = { x: 400, y: 800 }, B = { x: 1180, y: 520 }, bend = -140;
const pos = (u) => ({ x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u + bend * Math.sin(Math.PI * u) });
tl.to(c, { t: 1, duration: 0.8, ease: "power3.out", onUpdate: () => gsap.set("#cursor", pos(c.t)) }, "go")
  .to("#cursor", { scale: 0.88, duration: 0.08 }, "go+=0.95").to("#cursor", { scale: 1, duration: 0.15 }, "go+=1.03")
  .from("#toast", { y: 20, opacity: 0, duration: 0.4, ease: "power3.out" }, "go+=1.1");
```

A click with no result is a lie: the control changes state and something moves (card added, panel opens).

## Focus, frames, size

- Magnify: scale the screen group 1.0 to 1.6, `power3.inOut`, origin at the element, back out next beat; dim the rest to 40-60%. A full 1080p screen has 12-14px text nobody reads: text that must be read is 28px+.
- Device frame only if the device is part of the story: rounded rectangle, thin bezel, screen at 40%+ of picture width; 9:16 phones may fill the frame.
- Readable at 1080p laptop and 360px phone: one panel at a time, the interface's contrast, no grain or blur over text, hold a screen 1.0-2.0s after its change settles. Keep a persistent motif (`drip_guide video/continuity`).

## Checks

- [ ] Every screen real or labelled example data; every click has a visible effect within 0.13s.
