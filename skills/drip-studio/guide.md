# Studio: original artwork, shaders, mockups and 3D

Good studio work looks made for this brand: the direction's palette, a form that follows the idea (terrain for a hiking brand, halftone for editorial), quiet behind the type, fast to load. Bad: a default gradient, a spinning 3D blob, a stock phone with an invented UI.

Photos and `gen_image`: `drip_guide imagery`. Device framing, bento, demos: `drip_guide productshots`.

## The procedure

1. **Name the job in one sentence** ("makes the hero feel like a cartographer's desk"). No sentence, no visual.
2. **Pick the tool by the job:**

   | Job | Tool |
   |---|---|
   | Pattern, texture, motif, section background | `art_generate` (vector, tiny, seeded) |
   | A background that moves or glows | `shader_hero` (ship the still as poster) |
   | The product on a phone or display | `mockup_render` (real device models; stills or clips) |
   | A physical product (pack, tin, bottle) | `scene_render` with `type: "model"` (user's or CC0 glTF) and artwork on one part (`label`) |
   | Real light or material (wood, concrete, metal) | `assets_3d_search`, `assets_3d_save` (CC0 HDRIs, PBR sets) |
   | What an animation actually does | `motion_render` |

3. **Start from the direction:** first palette colour is the background, the rest inks; pick a mood; plan a clear zone for the headline.
4. **Render once, look, change one thing** (a parameter or the seed).
5. **Check in place:** `fitcheck_shot`; text over art passes contrast at 375 and 1440; art never carries information.
6. **Ship it light:** SVG for line art, WebP raster (hero under about 300 KB), a poster still under every shader or loop, reduced motion honoured. Never promise 60 fps live shaders.

## art_generate

Stack two or three layers by mood; later ones sit on top.

| Layer | Looks like | Knobs |
|---|---|---|
| `grain` | colour field with film grain (hero base) | `calm`, `grain`, `colors` |
| `flow` | flow-field lines | `sep`, `scale`, `strokeWidth`, `opacity` |
| `contours` | topographic lines | `levels`, `scale`, `falloff`, `indexEvery` |
| `blobs` | organic shapes | `count`, `size`, `wobble`, `blur` |
| `truchet` | tiles joining into curves | `cells`, `style` |
| `halftone` | dot grid sized by a field | `size`, `angle`, `field`, `gamma` |
| `dither` | ordered pixel dither | `cell`, `field`, `bias` |
| `isometric` | isometric blocks | `cols`, `rows`, `maxHeight` |

Change `colors` (index 0 = background, 1.. = inks, or hex), `opacity` or `seed`, pass `layers` back; `from: "<name>.art.json"` replays a spec.

## shader_hero

Presets: mesh-gradient, grain-gradient, static-mesh-gradient, static-radial-gradient, dithering, metaballs, voronoi, warp, simplex-noise, neuro-noise, smoke-ring, god-rays, swirl, waves, perlin-noise, dot-grid. Pass the direction's colours; `time` picks the moment; `frames` + `duration` make a loop. Output includes React code (`@paper-design/shaders-react`): hero only, pause off-screen, `speed={0}` for reduced motion, WebP poster.

## mockup_render

`mockup_render({ image: "<real screenshot or .html>", device: "iphone-17-pro" | "studio-display" | "slab", look, camera, aspect, background, out })`. Never build a device from primitives.
- Looks: `studio` (colour-true), `clean`, `hero`, `cinematic`, `retro`, `noir`. Cameras: `head-on`, `three-quarter`, `hero`, `top-down`, `wide`. Motion (`orbit`, `dolly-in`, `reveal`, `drift`) with an .mp4/.webm `out` makes a clip.
- `finish: "flat"` shows pixels exactly; `glass` reflects the studio. `patch` is a JSON merge patch for any MockStudio setting.
- Device models are CC-BY: keep `<out>.credits.txt` with the image. Setup: `drip doctor --install mockstudio`.

## scene_render, assets_3d_*, blender_render

- Real objects: `{ type: "model", src: "polyhaven:<id>" | "<your .glb>" | "<folder from assets_3d_save>", size: <height>, label: { mesh: "<part>", image: "<artwork>" } }`. The first render lists the parts; put the artwork on the label, lid or screen.
- Built-in shapes (`mockup: "phone" | "laptop" | "box" | "can" | "bottle" | "card" | "poster"`) are composition placeholders, never final.
- Full control: a `scene` (objects, materials, camera `azimuth` / `elevation` / `fov`, lights `studio` / `soft` / `dramatic`, `environment.hdri`, `render.exposure`).
- Light: a studio HDRI (`assets_3d_search type hdri query studio`, 1k). Materials: `material: { pbrFolder: "assets/3d/ambientcg/Wood099" }`. Decals and screens take the real image at the right aspect (phone 9:19.5, laptop 16:10); `fit: "cover"` or `"contain"`.

## motion_render

Reports every CSS / Web Animations animation (duration, delay, easing, properties) plus frames; `before: [{ action: "hover", selector: ".card" }]` records a hover; canvas motion is recorded live with fps. Compare against `drip_guide interaction/motion`.

## Slop for this craft
Pointer: `rules/slop-tells`.

| Tell | Fix |
|---|---|
| Purple-to-pink mesh behind everything | The direction's palette, a calm zone, one layer type |
| Floating 3D blob unrelated to the product | `scene_render` of the real product, or no 3D |
| Phone mockup with an invented dashboard | The user's screenshot via `mockup_render` |
| Hero over 500 KB; loop that cannot be paused | WebP, fewer grain layers, poster + shader; pause off-screen, Pause control for long loops |

## Done when

- [ ] The visual uses the direction's palette and mood; its spec (`*.art.json` / `*.scene.json`) is saved beside it.
- [ ] Text over it passes contrast in `fitcheck_shot` at 375 and 1440.
- [ ] Sizes in budget; a poster for any shader or loop; reduced motion handled.
- [ ] Any mockup shows a real screenshot; 3D assets keep their `provenance.json`.

## Sources

Paper Shaders (Apache-2.0), three.js (MIT), Poly Haven and ambientCG (CC0), MCP Apps; flow fields, Truchet tiles, Bayer dithering and halftone are standard methods.
