# UI in films: the product has to be good UI first

Build the UI to Drip's UI bar (`drip_guide components`, `drip_guide type`, `drip_guide color`, `drip_guide fitcheck/rubric`), make it move like real UI (`drip_guide interaction`), then stage it for the film (`drip_guide video/product`): bigger, simpler, for one viewer who cannot click.

## The screen itself

- **Real product, real content.** The user's own screens first. Rebuilt UI has real names, plausible data, real states; never lorem ipsum or invented metrics (illustrative numbers say "Example data").
- **Hierarchy and system.** One thing per screen is the point; the rest smaller, lower contrast. One type family with roles, one accent, an 8 px rhythm, consistent radii, one icon set at one stroke weight, the film's palette.
- **States, not stills**: a state changes because of something (a click, data arriving).

## Readable as video

| Thing | At 1080p | 9:16 phone cut |
|---|---|---|
| Smallest label that must be read | 22 px (24+ better) | 28 px |
| A number that is the point | 96-180 px | 120-200 px |
| Hit targets the cursor clicks | 56 px+ | 64 px+ |

UI is designed for 1x at arm's length; in a film it plays small and fast. Scale the screen up 1.5-2.5x and crop to the part that matters. A label that cannot be read in its on-screen time is cut or blurred as background.

## UI moves like UI, the film moves like film

| What | Timing | Curve |
|---|---|---|
| UI feedback: press, hover, toggle, a chip appearing | 120-150 ms, as in the real product | ease-out; press scales to 0.97, never 0.9 |
| UI state changes: dropdown, modal, a row arriving | 180-240 ms enter, a little faster exit | ease-out; never from `scale(0)` |
| A sheet or drawer | 300 ms | drawer curve (`cubic-bezier(.32,.72,0,1)`) |
| The film around the UI: camera, planes, light, scene morphs | 0.5-1.2 s per move | ease-in-out; springs with bounce 0-0.15 |

Never slow UI feedback to film speed: a 600 ms press reads as a broken product. Slow the camera and the hold, not the UI.

## Staging UI in a film

- **The cursor causes things.** A curved path, a short settle before the click, the UI answers within 0.1 s. Cause, change, consequence in one beat (click, state changes, a number rolls).
- **Freeze the real UI and animate its parts (default).** `motion_ui_freeze({ url, name })` makes a static copy with named elements; `DripVisuals.uiFrame(stage, { src, width, height })` mounts it and `ui.$("<name>")` is the real element to lift, count, press; `cameraRig` travels and magnifies. A screenshot on a tilted plane is only a quick establishing shot; a deck of screenshots reads as a slideshow.
- **Continuity and focus.** A UI element becomes the next scene (a card grows into a window); never cut from one full screenshot to another. At the busiest moment one region is sharp and lit, the rest dimmed.

## Slop for UI in films

Page slop: `rules/slop-tells`. Film-specific:

| Tell | Fix |
|---|---|
| Generic analytics dashboard that is not the product; lorem ipsum, `$XX` | The real screen, or a rebuild with real content or labelled example data |
| Every element of the screen flying in at once | The screen arrives as one object; inside it, one thing changes at a time |

## Done when

- [ ] Every screen is the real product, or rebuilt from library pieces with real content and states.
- [ ] UI feedback at real UI timings (120-300 ms); each UI beat shows cause, state change, consequence.
