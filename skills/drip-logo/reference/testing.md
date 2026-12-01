# Testing a logo

Order: every iteration at 32px and 16px on light and dark; each finalist gets `logo_test` + the manual tests; finalists together get the peer test, then the one critic round; after colour and lockups, `logo_test` on the coloured primary, favicon and app icon.

## `logo_test`
Renders one SVG at 16/24/32/64/128px on light, dark, one colour, inverse and a busy ground, and reports commands, curves, tiny segments, decimals. A hint is a failure to fix.

| Hint | Fix |
|---|---|
| "N tiny segments; curves will look lumpy" | Redraw: nodes on extremes, 3-6 per shape (`logo/construction`) |
| "N commands; rarely survives 32px" | Remove an element or make a reduced version |
| "N-decimal coordinates" | Snap, 2 decimals max |
| Only `<text>` | Outline with `logo_outline` |

## The manual tests

| Test | How | Pass when |
|---|---|---|
| **16px squint** | 16px render, blur 2px | Distinct from a dot, a square and competitors' marks; silhouette doesn't blur |
| **One colour** | Mono rows of `logo_test` | Reads without colour; no element disappears |
| **Reversed** | White on black vs black on white | Same weight; if bolder, thin strokes 3-6% |
| **Mirror, 180°** | Flip horizontally; rotate (symbols also 90°) | No unfortunate reading |
| **Letter test** | Cover all but each modified letter | Each reads as itself |
| **Name test** | Wordmark for 1 second | Right name, first time |
| **Meaning check** | What a stranger sees, in 3 words | No bad word ("blood", "legs", "octopus", "spill", "stain" killed real Drip concepts) |
| **Resemblance** | `refs_search`, `refs_tag` | Not confusable; if unsure, recommend a trademark search |

## The peer test
Pick 3-4 exemplary marks (`refs_tag`, `refs_designer`) and put the finalists beside them in black at the same size on one `logo_sheet` (peers as extra entries). Is ours the one amateur entry (curves, weight, spacing, idea at 32px)? If so, name why, fix it, rerun. Never copy peer forms.

## Fatal flaws
One outweighs any total; the finalist is cut or redrawn even at 9 elsewhere.
1. Illegible or a smudge at 16px with no reduced version that solves it.
2. Looks like an existing, known mark.
3. An unfortunate reading: blood, body part, weapon, hate symbol, rude word in a ligature or rotation.
4. A modified letter that no longer reads, or a misread name.
5. Depends on colour, gradient or effects to be understood.

## The critic: one critic round
1. One sheet: the 3 finalists (black, plus the coloured candidate if in play), their `logo_test` renders, the 3 peer marks.
2. `critic_prepare({ kind: "logo", targets: [<sheet>, <test renders>] })` with the context line "Would a brand studio ship this? Name the 3 amateur tells."
3. Agent `drip:critic`, prompt **unchanged**.
4. `critic_record` the verdict. Fix every S0/S1. If a finalist gets REJECT, replace it with the next distinct concept rather than polishing it.
5. Show the user the critic's own words beside your pick; further rework only on what the user names.

## Done when
- [ ] Every iteration checked at 32 and 16px on light and dark; no `logo_test` hints on any finalist.
- [ ] All manual tests and the peer test passed; no fatal flaw; the one critic round judged the finalists.
