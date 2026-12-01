# Camera: 2.5D and 3D

A camera adds scale, depth and attention, and risk: constant drift reads as "cinematic" and means nothing. Move it only to reveal, emphasise or connect, and design where it ends before how it gets there.

## Destination first

1. Design the resting frame: focal point, margins, what is cropped. 2. Design the start frame the same way. 3. Then the path: duration, curve, what passes through. 4. Check with `motion_frames` and `from`, `to`, `step`.

A move ending on an accidental frame (half-cropped word, focal point on the edge) is the commonest fault. Fix the destination, not the path.

## The rig: never stop on a key

Easing in and out of every keyframe stops on each one, which reads as jitter. Use `DripVisuals.cameraRig(stage, { target, keys: [{ t, x, y, s, rx, ry, rz }] })`: one smooth curve through every key, speed carries through, no overshoot. It eases only out of the first key, into the last, and into a key marked `hold: true`. It marks its target `data-camera`, so `motion_trace` reports camera moves and flags any stop-start.

## A 2D camera in the DOM

Put the world in a group and move it opposite to the camera.

```js
const cam = { x: 0, y: 0, z: 1, r: 0 };                 // centre of view, zoom, roll
const applyCam = () => gsap.set("#world", { transformOrigin: "0 0", x: W / 2 - cam.x * cam.z, y: H / 2 - cam.y * cam.z, scale: cam.z, rotation: cam.r });
tl.to(cam, { x: 1400, y: 600, z: 1.8, duration: 1.4, ease: "expo.inOut", onUpdate: applyCam }, "move");
```

## Parallax layers

| Layer | Speed factor | Blur |
|---|---|---|
| Far background | 0.2-0.4 | slight |
| Mid background | 0.5-0.7 | none |
| Subject | 1.0 | none |
| Foreground | 1.3-1.8 | 2-6px |

Per layer: `x: -cam.x * k, y: -cam.y * k`. Far layers scaling slightly less with zoom makes zooms feel three-dimensional.

## Moves and what they say

| Move | Meaning | Numbers |
|---|---|---|
| Push in | focus, importance | scale 1 to 1.3-1.6 over 1.2-2.0s, `power3.inOut` |
| Pull back | reveal scale and context | 1.6 to 1 or 3 to 0.5, `expo.out`; start tight on a detail, after a hold |
| Pan | follow, connect places | 0.8-1.4s, `power3.inOut`; match the followed object's speed |
| Orbit | form from all sides | 20-60 degrees over 2-4s, linear or `power1.inOut` |
| Crane or tilt | reveal height | 0.8-1.4s |
| Roll | disorientation | 3-10 degrees, brief, rare |
| Handheld drift | life in a hold | 2-6px seeded noise, 0.2-0.5Hz |

## Depth of field and 2.5D

Blur background and foreground while the camera focuses on one element, sharpen at the destination (pull 0.4-0.8s); `blur(2-8px)` on few layers, never on text that must be read. Isometric: `rotateX(60deg) rotateZ(-45deg)` on a flat group, `preserve-3d`, `perspective: 1600px`, animate children's `translateZ`; keep the angle fixed and move the subject.

## three.js on the master clock

The camera is another object animated on `tl`, never the render loop's clock: tween a plain `cam` object (`x, y, z, lx, ly, lz`) with `onUpdate: render`, and add `tl.eventCallback("onUpdate", render)` so every seek renders. `preserveDrawingBuffer: true`, pixel ratio 1, models and textures loaded before frame 0, local three.js for the final render, fixed lights, shadows only on the key object. No `mesh.rotation.y += 0.01`.

## Checks

- [ ] End frame is a designed still; each move has a reason in the storyboard.
- [ ] No constant slow zoom under every scene; parallax speeds differ per layer; blur on at most two layers.
- [ ] Sequences keep direction and speed (`drip_guide video/continuity`).
