# Procedural and generative visuals

Rules make the picture: noise, grids, spirals, cells, flocks. Done well it is specific and alive; done badly it is floating dust. Every element needs a reason the film can state.

## The hard constraint

Drip seeks to any time, in any order, many times, so every frame is a pure function of `t`.

- No `Math.random()`: use the kit's seeded `rand()`, only during setup, never per frame or in `onUpdate`.
- No accumulated state (`+= velocity` per tick): precompute the simulation into frames at load; `seek(t)` indexes it.
- No `Date.now()`, `performance.now()`, `requestAnimationFrame` loops or timers.

One seed per purpose so changing one thing does not reshuffle another, generated in fixed order at load: `const rPos = mulberry32(11), rSize = mulberry32(23);`. Fix the good seed in the file (`mulberry32(20261126)`) so re-renders match.

## Precompute a simulation

```js
const STEP = 1 / 60, N = Math.ceil(FORMAT.duration / STEP) + 1, frames = [];
for (let i = 0; i < N; i++) {
  for (const b of bodies) { /* integrate b toward targetAt(b, i * STEP) */ }
  frames.push(Float32Array.from(bodies.flatMap((b) => [b.x, b.y])));
}
function drawAt(t) {                                    // seek only reads
  const f = frames[Math.min(N - 1, Math.round(t / STEP))];
  ctx.clearRect(0, 0, W, H);
  for (let k = 0; k < bodies.length; k++) { ctx.beginPath(); ctx.arc(f[2 * k], f[2 * k + 1], dots[k].r, 0, 6.2832); ctx.fill(); }
}
tl.to(clock, { t: FORMAT.duration, duration: FORMAT.duration, ease: "none", onUpdate: () => drawAt(clock.t) }, 0);
```

`clock` is `{ t: 0 }`. 180 bodies x 30s at 60 steps is ~2.6MB; for 10000 particles use step 30 and interpolate.

## Building blocks

| Tool | Use for |
|---|---|
| Phyllotaxis: `angle = i * 137.508deg`, `r = c * sqrt(i)` | spirals, radial reveals (stagger `i * 0.002`) |
| Voronoi | cracks, tiles, shatter |
| Metaballs | liquid, a logo made of drops |
| Grids, cellular automata, Lissajous | geometric style, growth, audio-like waves |

## Particles with meaning

Random dots drifting become pieces of the motif that gather into it; sparkles around the logo become sparks released on the beat from the impact point; background particles become a field that bends around the cursor; confetti is one burst on the celebratory beat, then gone. If you cannot say why a particle is there, delete it.

## Choosing the renderer (simplest that works)

| Need | Use |
|---|---|
| Boxes, text, a few hundred shapes | DOM and GSAP |
| Hundreds to thousands of shapes | Canvas 2D, redrawn per seek |
| Real 3D, light, depth | three.js, camera on the master clock (`drip_guide video/camera`) |
| Per-pixel effects | Shader on a full-screen quad, `u_time` set from `tl` (never a clock) |

WebGL: `preserveDrawingBuffer: true` or render inside `onUpdate`, else capture can be blank. Shader sources: The Book of Shaders, LYGIA; check licences, keep local copies.

## Art direction

Limit the palette to the film's and map noise to a `palette_generate` ramp; large forms plus a few small beat even texture; give fields a rhythm (a pulse on the beat, a calm moment) or they become wallpaper.

## Checks

- `motion_frames` at the same time twice gives the same picture; if not, something is not a pure function of `t`.
- Seek backward (5.0 after 8.0) must match a forward sweep.
- Cost: 900 frames at 2s each is half an hour. Lower counts, simplify filters, draft first.
