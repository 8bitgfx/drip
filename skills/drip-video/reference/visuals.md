# Visuals: something worth looking at in every beat

These serve the choreography, never replace it. The brand's rules come first: a brand with flat colour, no highlights or no 3D gets no glows, sheens, glass or raymarched liquid from here.

Clean but empty films fail quietly. Premium motion layers light, depth and a rich object in every frame, and starts something new about every second. `motion-visuals.js` (copied next to every composition by `drip_kit({ template: "motion" })`) gives these as seekable pieces; `drip_kit({ template: "motion-visuals" })` writes a 12 s demo using them all.

## How they work

Every visual is a pure function of time: `const v = DripVisuals.<name>(container, opts)` builds its DOM once and returns `{ el, at(t) }`; `at(t)` sets the whole state, so any renderer can seek it.

```js
const V = DripVisuals;
const light = V.lightField(world, { seed: 4, intensity: 0.85 });
const grain = V.grain(stage, { opacity: 0.07, seed: 3 });
V.drive(tl, [light, grain /*, every other visual */]);
```

Colours default to the film's CSS variables (`--accent`, `--ground`, `--ink`, `--glow`). Randomness from `seed` only. `show` / `hide` (seconds) and `fade` bring a visual in and out.

## The layers a frame needs

| Layer | Visuals |
|---|---|
| Ground that lives (always) | `lightField` (slow mesh-gradient light), `grain` (24 fps cadence) |
| Camera (always) | `cameraRig` (keyed moves, `drip_guide video/camera`), `cameraDrift` (2-4 degree drift) |
| Real UI (product films) | `uiFrame` (screen frozen by `motion_ui_freeze`; `ui.$(name)` animates its real elements) |
| Light on subject | `glow` (bloom behind a target, optional pulse), `lightSweep` (specular pass) |
| Depth | `plane3d` (card on a tilted plane with shadow, sheen), `depthStack` (parallax panels with depth of field), `orbitCards` (chips orbiting in depth) |
| The rich object (every beat has one) | `particlesToShape` (particles converge into text, path or image, then disperse), `dotGlobe`, `liquidBlob` (goo morphs), `lineDraw` (paths with a glowing pen tip) |
| Data (real numbers only) | `countUp` (odometer), `barGrow` (bars and area) |
| Type | `typeReveal` (word by word, mask and blur rise; `*word*` marks the accent) |

## Key options

| Visual | Options |
|---|---|
| `glow` | `target` or `x,y`, `size`, `intensity` .9, `pulse: { period, amount }` |
| `plane3d` | `target`, `from`/`to` `{ rx, ry, rz, x, y, z, s }` or `keys`, `start`, `dur` |
| `cameraRig` | `target`, `keys` [{ t, x, y, s, rx, ry, rz, hold }], `perspective` 1800 |
| `uiFrame` | `src`, `width`, `height`, `x`, `y`, `scale`, `radius`, `scroll`; `ready`, `$(name)` |
| `particlesToShape` | `text` + `size`, or `path` + `viewBox`, or `image`; `x, y`, `n` 1800, `start`, `dur`, `disperse`, `seed` |

## Making a beat rich

Name the beat's `visual` and smaller `moments` in `motion_storyboard`. A product beat: the screen on a `plane3d` easing from 15 to 9 degrees, a `glow` pulsing on the music, a `lightSweep` as the headline lands, a `countUp` on the real number, chips on an `orbitCards` ring: five things start in three seconds, one leads.

- **One leads.** The subject is sharp and lit; the rest dimmer, blurred or smaller. Light follows meaning: the glow sits behind what the viewer must look at now.
- **Brand first.** A flat-colour brand keeps flat colours on the subject; light and depth live around it, never as gradients on the logo.
- **Real data only** (or "Example data" on screen). Particles form the name, product shape or a number, then leave; floating dust is a template tell.

## Checks

- `motion_frames` flags mostly empty frames (under 12% of the picture has anything on it).
- `motion_trace` flags stretches over 2.2 s with nothing new starting and reports new moves per second (aim 0.7-1.2 in a launch film).
- Each `at(t)` under ~6 ms at 1080p; if a sweep gets slow, cut particle counts first.
