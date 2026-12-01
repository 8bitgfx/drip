# Continuity: one film, not a deck of slides

The viewer is never dropped into a new scene: something from the old frame is in the new one, same place, same speed. AI films fail by building each scene from nothing and fading it in.

## The rule

The end of one move starts the next. Name what is shared across every boundary:

| Shared | Example |
|---|---|
| Motif | Dot becomes cursor becomes card |
| Position | Headline's last word sits where the next scene begins |
| Shape | A circle in A is the iris that opens B |
| Direction and speed | A push left continues as the next scene slides in at the same speed |
| Sound | A riser carries across a hard cut |

Nothing shared means a cut, and a cut needs a reason.

## A motif that changes meaning

Same DOM element; animate size, radius, colour, position, content. Content swaps with a 0.2-0.3s blur or mask, old content leaving at ~70% of the entrance length. Each state is a designed still.

```js
tl.addLabel("toWindow", 3.0)
  .to("#motif", { width: 1100, height: 620, borderRadius: 24, x: 410, y: 230, duration: 1.0, ease: "expo.inOut" }, "toWindow")
  .to("#dot", { opacity: 0, scale: 0.6, duration: 0.25 }, "toWindow")                      // old content leaves early
  .from("#window-ui", { opacity: 0, y: 16, duration: 0.5, ease: "power3.out" }, "toWindow+=0.7");
```

Morph; do not fade one element out and a lookalike in.

## Match cuts and shared-element morphs

Frames rhyme by position, shape, motion (a cut hidden in a fast move that continues direction and speed) or scale (macro to wide with the same shape in the middle). Check `motion_frames` `around: [t]`: -0.1 and +0.1 read as one picture.

Morph order: shared element first (`expo.inOut`, ~0.9s), others out at 65-75% of an entrance, new content once the shape is nearly in place (`swap+=0.6`).

## Masks, iris, portals

- Iris: `clip-path: circle(0px at 960px 540px)` to `circle(110% at 50% 50%)`, `expo.inOut`, 0.8-1.2s, from the motif's centre.
- Mask wipe: a bar, diagonal or letter shape from the film, never a generic wipe; or clip the next scene to a letter or icon that grows to fill.

## Camera transitions (`drip_guide video/camera`)

- Push in: scene scale 1 to 1.6 with `power3.in` while the focal element passes the frame; the next scene starts at that scale easing out; the scale never resets.
- Pull back: start on a detail, reveal it was part of something bigger.
- Occlusion wipe: a foreground object fills the frame for 2-3 frames at least; the next scene starts behind it.

## Position and velocity

B starts where A ended, at A's speed (`drip_guide video/craft`). No return to rest between joined moves unless you want a beat; start a transition at 60-80% of the last settle.

## When a hard cut is right

On a strong beat with something visibly shared; a scale jump that is the point; a reset after a long dense move; a surprise that is the idea. Never because the transition ran out of time: `motion_storyboard` flags all-cut or all-fade films.

## Shape morphing in code

| Route | When |
|---|---|
| CSS `border-radius`, `width`, `height`, `clip-path` | boxes, circles, pills, simple polygons |
| SVG path `d` | arbitrary outlines; same point count and command order |
| Flubber (MIT) `flubber.interpolate(from, to)` | different point counts; drive from `onUpdate`, local copy for the final render |

## Inspect the whole morph

The middle breaks, not the ends: shapes pass through each other, text collides, paths bow-tie. Use `motion_frames` with `from`/`to`/`step: 0.033` or `around: [t]`. One dominant thing per frame, motif identity survives, no half-drawn text. Fix the cause (point order, layer delays).

## Checklist

- [ ] Every transition names a shared element; nothing is deleted and replaced by a lookalike.
- [ ] Old content exits at 65-75% of the entrance, before new content arrives.
- [ ] Joined moves keep position and velocity; every hard cut has a reason; each morph checked mid-way.
