---
name: drip-video
description: Motion-design films and videos made in code (HTML, GSAP, CSS, canvas, three.js) and rendered frame by frame. Use for a launch film, brand film, explainer, promo, ad, logo animation, kinetic type, a seamless loop, a showreel or a product demo video. Part of Drip.
user-invocable: false
disable-model-invocation: true
---

# Motion films (Drip)

Film tasks run in `drip_start` mode `motion` (`/drip:motion`). **Call `drip_guide video`** for the full procedure; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- Films first, then the Book: pick 1-3 reference films yourself (`motion_refs({ recommend: true })`, or the ones the user sent), study them with `motion_study`, then write the Book (`drip_book`) with one or two motion verbs. The launch film (`drip_guide video/launch-film`; `drip_kit({ template: "motion" })` writes it working) is one style among the Muse's, never the default. Selection boxes that select nothing and highlight blocks are out; glows and blobs are fine when the Book allows them.
- Music first, chosen by the user by ear (`motion_music` listen); the Book's feel decides the genre, never game or action music by accident. Time everything on its beat grid.
- Concept before animation: one visual idea in one sentence (a metaphor, not a feature list), and a hook inside 2 seconds.
- One clock. Every frame is a pure function of time on one paused GSAP timeline `tl`; no timers, no CSS animations, seeded `rand()` only.
- A motif survives: one shape or object persists through the film and changes meaning. No deck of separate slides.
- Transform, don't cut: the end of one move starts the next. A hard cut is a choice, not a default.
- Rest is part of the film: calm between peaks, a held frame before the big moment, a settled ending.
- Look at real frames with `motion_frames` (sweep, around every transition, dense on fast moves) before saying anything about how it moves.
- Review your own sheets and strips after a clean sweep (`drip_guide video/critic`). Fix, then render. The critic agent runs only when it is on (`/drip:settings`) or the user asks.
- No AI-slop copy ("unlock the power of seamless..."): short human sentences, specific claims, no invented numbers or UI.
- Sound is direction, not synthesis: choose and mix recordings with a recorded licence; never generate music in code, and never with a music model unless the user asks.

## Read deeper when
| Situation | Call |
|---|---|
| Finding the concept, hook, metaphor, copy, motion identity | `drip_guide video/direction` |
| Timing, easing, spring numbers, materials, choreography | `drip_guide video/craft` |
| Morphs, match cuts, masks, a motif that carries between scenes | `drip_guide video/continuity` |
| Choosing a look: style families, brand studies, studios to search | `drip_guide video/styles` |
| Kinetic typography, type sizes at video size | `drip_guide video/type` |
| Generative visuals, particles, noise, simulations that must seek | `drip_guide video/procedural` |
| Product demos, cursors, UI on screen | `drip_guide video/product` |
| The UI shown in a film: Drip's UI bar (real content, system, states) plus video sizes and real UI timings | `drip_guide video/ui` |
| 2.5D or 3D camera, parallax, pull-backs, three.js | `drip_guide video/camera` |
| Music (find, analyse, drops), calm UI sounds, licences, the mix | `drip_guide video/sound` |
| Light, depth, particles, globes, numbers: the seekable visuals that make a beat rich | `drip_guide video/visuals` |
| Narration: script for the ear, casting a voice, ElevenLabs settings, timing to picture | `drip_guide video/voice` |
| Contract, determinism, renderers, formats, ffmpeg, alpha | `drip_guide video/render` |
| Self-review, the anti-slop table, the 12-point checklist | `drip_guide video/critic` |
| Studying reference films before planning | `drip_guide video/research` |
| What working studios do: measured cuts, rests, signature moves per studio | `drip_guide video/studios` |
| Ready-made video pieces (SnapCN): finding one per beat, motion_piece, mounting it on the film clock | `drip_guide video/components` |
| The launch-film style: what users rejected in their words, the structure, the engine | `drip_guide video/launch-film` |
