# Render: the contract and the renderers

Drip seeks to each frame, takes a picture and encodes the pictures; it does not record a playing page. Renders are exact and repeatable, which sets rules for the composition.

## The seek contract

`motion_frames` and `motion_export` look for a clock in this order: `window.__drip` (`{ width, height, fps, duration, seek(t) }`, the kit's contract), a global `window.seek(t)`, `window.__tl` (a paused GSAP timeline), HyperFrames `__timelines`, then CSS animations paused through the Web Animations API.

The kit is HyperFrames-style so every renderer plays the same file: a root with `data-composition-id="main"`, `data-start="0"`, `data-duration`, `data-width`, `data-height` (equal to `FORMAT`), one paused GSAP timeline `tl` registered as `window.__timelines["main"]`, and `window.__drip.seek(t)`. `seek(t)` may be async (waits for fonts) and must leave the page showing exactly time `t`. Mark the group the camera moves with `data-camera`: `motion_trace` reports its moves as camera moves. Data (word timings, numbers) comes in through `<script src>` files next to the composition, never fetches.

## Determinism

The same `t` must always draw the same picture.

- No `Date.now()`, `performance.now()`, timers or `requestAnimationFrame` driving the film; no `Math.random()` (seeded `rand()` at setup only, `drip_guide video/procedural`).
- No CSS animations or transitions (own clock); everything on `tl`. No state depending on previous frames unless precomputed.
- Fonts loaded before frame 0 (`document.fonts.ready`), the real file, not a fallback. Images, video, models, textures decoded before the first seek. Libraries copied locally for the final render.
- Lay out in stage pixels (`#stage` is sized to the format), never `vw`/`vh`.

Test: `motion_frames` at the same time twice gives identical frames; seeking to 8.0 then 5.0 matches a forward sweep.

## Libraries that do not seek

GSAP and plain DOM do. Lottie, video elements, Rive, Three.js particle systems, p5, Pixi tickers run their own loop: wrap them so the master clock drives them (the library draws, the timeline decides). Lottie: `autoplay: false`, tween `{ f: 0 }` to `totalFrames - 1` with `ease: "none"` and `goToAndStop(f, true)` in `onUpdate`. A `<video>`: set `currentTime` from `t` in `onUpdate` and await `seeked` inside the async `seek()`.

## motion_frames

Opens the composition, seeks, returns sheets of real frames. It reads the format from the recorded storyboard; edits after the last clean sweep need a new sweep.

| Call | Use |
|---|---|
| no times | 16-frame sweep of the whole film; a clean sweep on the current files lets the turn end |
| `times: [..]` | style frames at the moments you care about |
| `around: [t..]` | each transition at -0.25, -0.1, 0, +0.1, +0.25s |
| `from`, `to`, `step` | dense run (step ~0.033) across a fast move or morph |
| `count` | frames in a sweep (4-48) |

## motion_export

| Param | Notes |
|---|---|
| `target`, `out` | the composition (`.html` or URL); default `<composition folder>/out/<name>.mp4` (`.webm` with alpha) |
| `fps`, `width`, `height` | override the composition's own |
| `from`, `to` | render a slice at full quality |
| `audio` | one sound or music file mixed under the picture |
| `alpha: true` | WebM with transparency; page background must be transparent |
| `draft: true` | half size at full frame rate: a quick check of motion and pace |
| `engine` | `auto` (default), `kinetograph`, `framevelo`, `hyperframes`, `drip` |

Drip sets up the engines (never ask the user to install anything): the first `/drip:motion` installs Kinetograph, FrameVelo and HyperFrames into `~/.drip/vendor`, test-renders a one-second clip with each and with Drip's capture, and keeps the fastest that works (`~/.drip/motion-renderer.json`). `auto` falls back in measured order, Drip's capture last. Every external render is checked against Chrome (four frames, region by region); a mismatch discards it and tries the next, and a renderer that mismatches twice is skipped on this machine. Drafts, slices and `alpha` always use Drip's capture. Audio is mixed on afterwards with ffmpeg. A library a renderer cannot run: wrap it onto `tl`, or `engine: "drip"`.

After rendering, `motion_study` the output: duration, cut count and rhythm match the storyboard.

## Formats

| Format | Size | Notes |
|---|---|---|
| 16:9 | 1920x1080 | site hero, YouTube, presentations |
| 9:16 | 1080x1920 | Reels, Shorts, TikTok; type in the central safe area |
| 1:1 / 4:5 | 1080x1080 / 1080x1350 | feeds |
| 4K | 3840x2160 | only when asked; 4x render cost |

fps: 30 for most, 24 filmic, 60 only for fast UI motion. Re-layout per format, never crop 16:9 for 9:16: change `FORMAT`, position in stage pixels, check with `motion_frames`.

## Draft, then final

`motion_export` with `draft: true` after every big change. Final: libraries copied next to the file (`./vendor/gsap.min.js`), local `@font-face` fonts, full size with `audio`, then `motion_study` the MP4.

## Performance and troubleshooting

frames = fps x duration: 900 frames at 1.2s each is 18 minutes; time one frame before a long render. Cut cost with blur radius under 40px on few layers, flattened shadows and backdrop filters, canvas or WebGL for thousands of nodes, images resized to the film's size.

| Symptom | Likely cause |
|---|---|
| Blank frames | fonts or images not ready, or WebGL without `preserveDrawingBuffer` |
| Moves in the render but not in `motion_frames` | animation on its own clock |
| Different frames each run | `Math.random()`, a timer, or a network resource |
| Fallback font; flicker; wrong size | font not loaded before frame 0; library redrawing async (wrap it); `vw`/`vh` layout |
