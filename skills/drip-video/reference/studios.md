# Studios: measured cuts, rests, signature moves

Studio names, style and avoid-lines live in the muses data. Here: only what `motion_study` measured on 18 excerpts (4-6s Kisto/24fps previews, so shot lengths are teaser lengths). Cuts and rhythm are measured; easing is inferred. Take moves, never looks; credit the source, never reuse frames. A fast zoom can read as many false cuts (EPIC: 14 "shots" = 2 real); a wipe or dissolve is often not flagged. Look at the sheet.

| Studio / film | Measured | Move to take |
|---|---|---|
| Ordinary Folk CryptoCubes | 6.0s, 1 cut at 5.0s, rest 0.8s on one square | Scale as transition: one element 1 to ~20, `power3.in` 0.5s, ground flips on the peak frame; echo copies at 0.5 ratio, 3-frame stagger |
| BUCK n8n | 4.0s, 3 cuts exactly 1.0s apart | Cuts on a fixed 1s grid, hard swaps, no fades; one grain at 8-12% over all, type treatment changes per scene |
| ManvsMachine Robinhood / Nike | 1.3s ASL / 0.4s ASL, 10 cuts | Data as scenery (figure at `y=f(x)`); 2-4 clip-path windows, 2-frame stagger; hold then slam |
| Giant Ant Rule / WIRED | 1 cut at 1.3s / cuts 5.0, 5.3s | Draw-on lettering (dashoffset 1 to 0, 1.2s, fill at 70%); ~25deg diagonal band wipe 0.4s changes the ground |
| Tendril LEIA / Elevation | 6.0s and 4.0s, 0 cuts | One-shot acceleration (`power4.in` over 5s, payoff in the last second); one line per 0.3-0.5s |
| Oddfellows | 4.0s, dissolve at 3.0s unflagged | Push-in 2-4% scale/s, one parallax layer at 1.5x; dissolve from the bright shape, never black |
| Animade Olympops | 6.0s, cuts 3.0, 4.5s | Hold, snap (shrink 4% for 4 frames, `back.in(2)`), scatter on arcs 2-frame stagger |
| 24fps.dev Anticipation | 2.7s, GSAP | Squash x1.4 / y0.7 for 3 frames, `back.in(1.7)` 0.15s, rest `power3.out`; trailing edge settles ~3 frames after the lead |

## Cross-studio synthesis (18 clips, 37 real cuts, median ASL 2.0s, fastest 0.4s)

1. Continuity (0-1 cuts, one change at a time) or a rhythmic grid (BUCK every 1.0s, Gunner 0.3-0.5s). Slop sits between: dissolve every 3s, everything moving.
2. The big move is late (6 of 18 peak in the last second); openings rest (0.8-3s). Rhythm low-low-high.
3. One object carries across (cube, dot, flare, ring); scenes link by scale, colour flood or shape wipe.
4. Hooks open on one thing to look at. A different material per scene, one grain over all; grounds alive during rests.
5. Template motion: the same 0.6s fade and stagger everywhere, no rest. Best work ends on the most active frame.

## Film type to study first

Launch: Tendril, ManvsMachine, Ordinary Folk. Explainer: Canedo, Giant Ant. Brand: BUCK, Gunner. Logo: Tendril, Animade. UI demo: Oddfellows, 24fps GSAP/Canvas.
