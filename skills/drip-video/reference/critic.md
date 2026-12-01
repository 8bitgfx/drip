# Critic: film tells, checklist, self-review

The critic reads frame sheets, not playback. It runs once, after a clean `motion_frames` sweep and transition strips: `critic_prepare({ kind: "motion" })`, Agent `drip:critic`, `critic_record`. Self-review first so it finds little. Page and UI slop lives in `drip_guide rules/slop-tells`.

## Film tells

Contextual, not bans: a fade is right when it is the idea; the question is whether anyone decided it. More than three true means a template; return to the concept.

| Tell | Instead |
|---|---|
| Every element fades in; slides built from nothing | Entrances with a purpose (motif, edge, cursor, mask); one object persists |
| Random particles; constant zooming | Elements with meaning; a camera move with a designed destination |
| Identical springs; everything moving at once | Bounce per material; one lead, one follow, the rest hold |
| Fake dashboards; generic stock music | Real UI or a metaphor; music fitted to the brand, accents on real events |
| Abrupt ending; drifting or scaling end card | The motif settles; the lockup lands and holds |
| Blurred, glowing or highlight-boxed words | Words rise from a mask in one colour |
| Selection boxes that select nothing; a click with no consequence | Frames only on the motif; a visible cursor presses and the UI changes state |

## The 12-point checklist

Score each 1-10; fix anything below 7.

| # | Point | Ask |
|---|---|---|
| 1 | Hook and originality | Something worth watching by 0:02? Could it describe a competitor's film? |
| 2 | Composition and type | Every pause a designed still, one focal point, readable on a phone? |
| 4 | Narrative clarity | Can someone say what it is about after one viewing, sound off? |
| 6 | Animation and easing | Materials move differently? Overshoot controlled? Anticipation and settle? |
| 7 | Continuity | Something shared across every transition, position and velocity kept? |
| 8 | Pacing and rest | Calm between peaks, a settled ending? |
| 10 | Product accuracy | Real screens, no invented numbers, readable at size? |
| 11 | Technical quality | No clipped text, collisions, half-drawn frames, banding, flicker; loops close; right format |
| 12 | No generic AI look | Fewer than three film tells true |

## Self-review from sheets

1. `motion_frames` with no times; note timestamps (0:04.2) for every issue.
2. `around: <every transition>`: something shared; -0.1 and +0.1 read as one picture.
3. `from`, `to`, `step` ~0.033 across the fastest moves and every morph: collisions, half-drawn type, a path crossing itself.
4. View sheets small; at 360px wide hierarchy and type must read.
5. Sound off, then soundtrack alone: does each work?
6. `motion_study` the draft against the storyboard and the music's real structure.
7. Write the three worst problems and fix them before the critic sees it.

Cuts and shot lengths are measured; easing, weight and layers are your reading of stills. The critic labels the same split (`inference`).

## Briefing and after

Add to `critic_prepare`: the one-sentence concept and hook, audience and venue, what the user approved, that sound is judged from the cue sheet. Don't tell it the film is good. Then fix every S0 and S1 and the cheap findings in one pass (say why for any you reject in the record), re-run sweep and strips, render.

## Done when

- [ ] Sheets read at small size; every checklist point at least 7; no film tell true without a stated reason.
- [ ] One critic round ran; its S0/S1 findings are fixed.
