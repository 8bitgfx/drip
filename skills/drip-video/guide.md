# Motion films

A good motion film is one idea that moves, sayable in a sentence ("forty-seven scattered tabs fold themselves into
one calm window"). Something worth watching happens in the first two seconds. One object survives start to end and
changes meaning, so the film is a single gesture, not a stack of slides. Things have material and weight. Busy
moments alternate with rest, the biggest moment lands on a beat, the last second settles, and every paused frame is
a designed still. Copy is short and specific; nothing is invented (no fake dashboard, no made-up numbers).

**Choreography and continuity first, effects last.** One thing leads the eye, each move is caused by the last,
something carries across every transition. Effects enrich a good film, never rescue a disconnected one. A product
film animates the real UI frozen from the page (`motion_ui_freeze`), not a screenshot on a tilted plane. Brand files
(BRAND.md, DESIGN.md, IDENTITY.md) override every visual default here.

## The procedure

0. **Films first.** Pick 1-3 yourself from `motion_refs({ recommend: true })` (six, each with the move to study),
   or take the ones the user sent; never make them choose. `motion_study` the picks. Write the Book (`drip_book`): its one or two motion verbs (cut, fold,
   stamp, pour, orbit) come from those films. The launch film (`drip_guide video/launch-film`) is one style, never
   the default.
1. **Open the task.** `drip_start`, mode `motion`. Read README, brand files, logo, tokens, screenshots; collect real
   assets. Ask only what the project does not answer: audience, venue, length, sound, the one thing to remember.
2. **References, four roles.** `motion_refs` with 2-4 queries about the IDEA and MOVES, not the product. Role per
   studied film: moves, look, story, sound. A moves reference the user chose is required before the storyboard.
   Launch: launch films lead, WebSearch adds the category leader's. Say what was measured vs inferred
   (`drip_guide video/research`).
3. **Concept.** One sentence, a metaphor for what the product does for the viewer (`drip_guide video/direction`),
   then hook, motif, 5-9 beats, each a concrete verb with a cause.
4. **Storyboard.** `motion_storyboard` with concept, hook, motif, format, look, moves, sound, beats, references and
   what you take from each. Fix errors, answer warnings; composition files are held until it exists.
5. **Music, then kit.** `motion_music` search, analyse the likeliest 3-4, then `motion_music` listen: the user picks
   by ear. `drip_kit({ template: "motion" })` writes the engine: beat grid `B(n)` (set `BPM`), one paused `tl`,
   `window.__drip`, preview with scrub. Re-skin every CHANGE ME, set `FORMAT`. Fonts `fonts_search`, colours
   `palette_generate`, icons `icons_search`, stills `images_search` or `gen_image`.
6. **Style frames.** Build key moments as statics and look with `motion_frames` and `times: [...]`, also at ~360px
   wide. Do not animate a frame you would not print (`drip_guide video/styles`, `video/type`).
7. **Build the timeline.** Everything on `tl` at absolute times, a label per beat: motif, then text, then
   secondary motion. Springs bounce 0-0.25, per-object easing, overlap. Procedural elements precomputed
   (`drip_guide video/procedural`). Real UI via `motion_ui_freeze` and `DripVisuals.uiFrame` (`drip_guide video/ui`).
   Camera is `DripVisuals.cameraRig` with keys (hand-rolled ease-in-out per key stops on every key: jitter).
8. **Look at real frames.** `motion_frames` with no times: a 16-frame sweep. Then `around: <every transition>` and
   `from`/`to`/`step` (~0.033) on fast moments and morphs. Then `motion_trace` over the whole film: its speed curve
   (stop-starts, sudden speed-ups, judder), dopesheet (who leads, rests, everything-at-once) and onion skins
   (bunching dots = easing, even = linear, past the end = overshoot). Fix flags unless deliberate. Give key elements
   `data-track="name"`. A clean sweep and a clean trace on the current files are what let the turn end.
9. **Draft render.** `motion_export` with `draft: true`, then `motion_study` it: duration, cuts, shot lengths match the storyboard.
10. **Review once.** Your own pass with `drip_guide video/critic`. The critic agent only when it is on or the user asks: `critic_prepare({ kind: "motion", targets: [...] })`, Agent `drip:critic` with the prompt
    unchanged, `critic_record`. One review of the near-final cut, not a gate (`drip_guide video/critic`).
11. **Fix** every S0/S1 and the cheap ones; keep approved decisions; re-run the sweep.
12. **Final render.** Local libraries, fonts loaded, `motion_export` full size with audio; `motion_study` the MP4.
    Other formats (9:16, 1:1) by re-laying out, not cropping.
13. **Identity.** On approval write `.drip/motion/IDENTITY.md` (timings, springs, materials, transitions, sound);
    `drip_end`.

## The core numbers

Film timing is slower than UI (100-300ms); spring settle 0.3-0.6s.

| Thing | Film value |
|---|---|
| Hook | something new by 0:00-0:02; then every 2-4s (0.8-1.5s in dense passages) |
| Small element enters | 0.4-0.7s |
| Hero or big move | 0.8-1.4s |
| Scene transition | 0.6-1.2s |
| Anticipation | 0.08-0.2s, 10-20% of the move |
| Overshoot | 0 for type and UI, 10-25% for playful objects |
| Stagger per item / total | 0.04-0.12s / under 0.8s (1.2s for long lists) |
| Exit length | 65-75% of the entrance |
| Hold on a key frame | 0.6-1.5s one line, 1.5-2.5s hero state |
| Text on screen | ~3 words a second plus 0.4s to settle |
| Rest | one beat of calm after every two busy ones |
| Loop | last frame equals first, exactly |
| Ending | settle 0.8-1.5s, hold 1s |

## Rules that never bend

1. Concept before animation: no timeline until concept, hook, motif and beats are written and checked.
2. One clock: everything on `tl`; wrap self-animating libraries (`drip_guide video/render`).
3. Real material only; never redraw a UI from memory or invent numbers, testimonials, capabilities ("Example data" labels illustrative ones).
4. A motif survives: one object persists and transforms; new objects come from existing ones.
5. One thing dominates at the busiest moment, one supports, the rest recede.
6. Destination before trajectory; every major movement has a consequence.
7. Different things move differently: per-object easing, weight, timing.
8. Check the frames either side of every transition (`motion_frames around`); preserve position and velocity between joined moves.
9. Sound and motion are designed together; accents on labels, silence chosen, nothing generated in code.
10. Test at real size (phone for 9:16) and sound off.
11. Keep approved decisions; change one sequence at a time and say which. Visual and motion identity are separate ("less bouncy" is not a logo change).
12. Never a dead frame: every beat names what the eye follows (motif transforming, real UI changing state, type, a rolling number, camera through the product); one rest of 1-2s after a peak. A flat Book gets richness from choreography, layered flat shapes and camera. Start from `drip_kit({ template: "motion-visuals" })` (`drip_guide video/visuals`).
13. Product UI meets Drip's UI bar: real states, readable at video size (22px+ at 1080p), UI feedback at UI timings (100-300ms) while camera and light carry the slower film time (`drip_guide video/ui`).

## Craft and copy in brief

Easing is a velocity curve: `power3.out` arrivals, `power2.in` exits, `expo.inOut` morphs, `spring({ bounce })` for weight. Overlap at 60-80%; keep a 1-2% drift in holds. Detail: `drip_guide video/craft`. Copy: short,
specific, one idea per beat, says what changes for the viewer; no buzzwords, numbers only from the user or product
(`drip_guide video/direction`).

## Slop for this craft

Full table and 12-point checklist: `drip_guide video/critic`; shared tells: `rules/slop-tells`.

| Tell | Fix |
|---|---|
| Everything fades in with a slide-up; slides replace each other | Entrances come from somewhere; one persistent object |
| Random particles; constant slow zoom; glow doing the work | Particles that carry data; camera between designed frames; one deliberate colour move |
| Identical spring everywhere; everything moves at once | Per-object bounce and delay (type 0); one lead, one follow |
| Fake dashboard; stock music | Real capture or no UI; music picked by ear |
| 3-4s holds, drifting end card, abrupt end | Something new each beat; lockup holds; settle then end on the brand |

## Sound

Found, chosen and mixed, never composed in code: `motion_music` search, listen (the user picks by ear), analyse;
scene changes on bar lines, the big moment on the drop. Effects rare and calm (`motion_sound`). Narration via
`motion_voice`, paid take once after the user approves a cut. Every sound logs source and licence in
`sound/LICENCES.md` (`drip_guide video/sound`, `video/voice`).

## Done when

- [ ] One-sentence concept, hook by 2s, a motif survives to the last frame.
- [ ] `motion_storyboard` recorded without errors, warnings answered; a moves reference was studied and used.
- [ ] One `tl`, seeded `rand()`, no timers or CSS animations, fonts loaded.
- [ ] Style frames checked first; type readable at 360px wide and on a 9:16 phone.
- [ ] Clean `motion_frames` sweep on the final files, `around` every transition; `motion_trace` flags answered.
- [ ] Every transition carries something across; rests between peaks; settled ending; loops exact; works muted.
- [ ] No fake UI, invented numbers or buzzwords; sounds licensed and logged.
- [ ] Reviewed once, S0/S1 fixed; final render from local libraries, `motion_study` matches the plan; user approved and `.drip/motion/IDENTITY.md` written.

## Reference files

| File | Holds |
|---|---|
| `drip_guide video/direction` | Concepts, hooks, copy, motion identity, feedback translation |
| `drip_guide video/craft` | Principles, easing, springs, materials, choreography |
| `drip_guide video/continuity` | Motifs, morphs, match cuts, masks, hard cuts |
| `drip_guide video/styles` | Style vocabulary, aesthetic families |
| `drip_guide video/type` | Kinetic type, sizes, readable time |
| `drip_guide video/procedural` | Seeded randomness, simulations, renderers |
| `drip_guide video/product` | Demos, cursors, device frames |
| `drip_guide video/camera` | 2.5D and 3D camera, parallax |
| `drip_guide video/sound` | Music, UI sounds, licences, mix |
| `drip_guide video/ui` | UI in films: video sizes, UI vs film timings |
| `drip_guide video/visuals` | Seekable visuals library |
| `drip_guide video/voice` | Narration |
| `drip_guide video/render` | Seek contract, determinism, formats |
| `drip_guide video/critic` | Anti-slop table, 12-point checklist |
| `drip_guide video/research` | Studying reference films |
| `drip_guide video/studios` | Measured cuts, rests, moves per studio |
| `drip_guide video/components` | SnapCN video pieces, seek adapter |
| `drip_guide video/launch-film` | One style: launch film patterns |

## Sources

Adapted from MIT projects: motionsmith, product-launch-motion, motion-graphics-skills, claude-motion-director,
LottieFiles motion-design-skill.
