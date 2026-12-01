# Fit check

A good fit check is two reviews of a page from real screenshots at the sizes people use. Yours is quick and honest, against the agreed direction. The critic's comes from a subagent with no history and no stake, judging only the brief, the direction and the pixels, harshly and specifically. You fix what it finds in order of severity, re-shoot, and run **one critic round**. Then you show the user exactly what it said and hand off with what is still open.

## The stance

- **Read the page, not the intent.** The visitor doesn't know why each choice was made.
- **First impression first.** Five seconds per screenshot: what is this, who is it for, what do I do. If you can't answer, that is the top finding.
- **Specific or silent.** "Shadow, border and tinted fill on the same card; drop the shadow and the fill" is a finding; "the cards feel heavy" is not.
- **Cost order.** Nothing worth looking at outranks a 2px misalignment. No praise padding, no manufactured weaknesses.

## The procedure

### Part 1: self-critique (cheap)

1. **Shoot.** `fitcheck_shot` at phone (390) and desktop (1440); `dark: true` if there is a dark theme. App screens: the states you touched (empty, loading, error, long content). Look at every screenshot full size.
2. **Five-second read** per screenshot: what, who, the one action, where the eye lands. Squint: the most important thing must still be the most visible.
3. **Compare.** `fitcheck_compare` against the chosen direction's tile: **Mass**, **Palette and type**, **Feel**. Name the largest divergence.
4. **Genre fence.** Check CSS and components against the genre's `breaks_if` list (in `DESIGN.md`). Each hit is removed or justified in one line.
5. **Lint.** `fitcheck_lint` on changed files. Errors are defects; warnings are suspects.
6. **Slop pass** (below). Three or more tells: copy and polish can't score above 3.
7. **Score** eight axes 1-5 with one line of evidence each, and walk the checklist (`fitcheck/rubric` holds both).
8. **Fix** everything under 4, top three by cost first. Re-shoot.

### Part 2: the critic, one round

9. **Prepare.** `critic_prepare({ kind: "build", targets: ["http://localhost:3000"] })` screenshots the page and returns the prompt. Outside a build loop (`/drip:critic`, a URL, a file, an image) use `kind: "any"`.
10. **Launch** `Agent({ subagent_type: "drip:critic", description: "Critic review", prompt: <the returned prompt> })`. Unchanged; nothing added about effort or intent.
11. **Record.** `critic_record({ kind: "build", verdict, scores, worst, fixes, summary })`, its numbers and words copied.
12. **Respond by severity** (below), then re-shoot. The Stop hook blocks the end of your turn on full loops until the latest build has had its critic round.
13. **Record yours.** `fitcheck_done` with your 8 scores, verdict and fixes (`acceptedByUser: true` only if the user said to ship with the gaps).
14. **Hand off** (below), then `drip_end`.

## Responding to the critic

Findings read `P# <S0-S3 · evidence · confidence> location — what — why — fix`.

| Severity | Means | Do |
|---|---|---|
| **S0** blocker | wrong or unreadable core message, broken layout | fix first; no PASS while one is open |
| **S1** high | a default where an idea should be, timid scale on a bold brief, failing contrast, fake content | fix all this round |
| **S2** medium | weak section, inconsistent recipe, drift from the direction | fix when cheap, else list under "Left" |
| **S3** polish | details | the polish pass (`drip_guide polish`) |

- **Fix the root, not the symptom.** "Nothing to look at" is fixed by a picture (product mockup, real cards), not bigger type or a coloured word.
- **"WHAT'S GENERIC"** lines are S1 by default on bold briefs: replace the default with the direction's own move.
- **REJECT on a build** means the idea didn't survive into the page: go back to the direction contract and signature move; don't polish.
- **Disagreeing.** If a finding contradicts the brief or an explicit user choice, say so in one line next to the quote. Never edit the critic's words or drop a finding silently. Direction-level problems are a question for the user; the direction is locked.
- **No pass after the round:** stop; report verdict, score, open findings, one next step.
- **Show the user the critic's words:** verdict, score, its one-line summary, and the worst problem if not passed. Your scores never override a REVISE or REJECT.

## Scoring

Eight axes, 1-5: hierarchy, layout, type, color, imagery, polish, copy, fidelity. 3 is the honest default for competent ordinary work, 4 is what a good studio ships, 5 must name what makes it exceptional; when torn take the lower. Your pass is every axis 4+, no lint errors, no unexplained `breaks_if` hits; it is the ticket to the critic, not the finish line. Bands and tests: `drip_guide fitcheck/rubric`.

## Slop for fit check

The list lives once: `drip_guide rules/slop-tells` (machine list `content/data/slop.json`, enforced by `fitcheck_lint`). One tell is a smell; three is a pattern. Walk the desktop screenshot top to bottom, then phone, and mark each tell with where it is. A fix that adds a new tell (eyebrows swapped for icon tiles) is not a fix.

| Problem | Fix that works | Fix that doesn't |
|---|---|---|
| No clear hierarchy | One thing clearly largest; demote the rest a size and colour step | a badge on the important thing |
| Template page | Lead with the product or real picture; vary compositions; cut a section | animation or gradient on the same structure |
| Timid on a bold brief | Scale up headline, colour field, image | more elements |
| Thin sections; weak type | Add mass or merge; bigger steps, the display face | more words; an accent word |
| Imagery missing | `drip_guide imagery` / `productshots` | a blob or mesh gradient |
| Slop copy | `drip_guide copy`: cut, rewrite from facts | synonyms |
| `breaks_if` hit / drift | Remove the token; return to the contract | declaring the drift intentional |

## Hand-off format

From `rules/communication`; the critic quoted:

```
Done: pricing page for Ledgerly, in the Ledger Print direction.
<desktop screenshot> <phone screenshot>
Critic: PASS 76/100: "Finally has a point of view; the FAQ is still the template's."
Left: FAQ section is stock accordion (S2); annual prices are placeholders until pricing.ts is final.
Files: DESIGN.md · board · app/pricing/page.tsx
```

Not passed: `Critic: REVISE 64/100: "..." Worst: sections 3-5 are three equal icon cards (S1). Left: those sections; I'd rebuild them as one table. Want me to?` Never write "looks great" next to a REVISE. Never round the score.

## Done when

- [ ] Phone and desktop screenshots taken after the last change and looked at in full.
- [ ] `fitcheck_compare`, `fitcheck_lint` and the `breaks_if` check ran; your 8 scores have evidence; everything under 4 fixed before the critic.
- [ ] The critic ran with its prompt unchanged; every S0/S1 fixed.
- [ ] `fitcheck_done` called; the user saw the critic's own words and any open findings.

## Reference files

`drip_guide fitcheck/rubric` (the 8 axes, 1-5 bands, the polish checklist C1-C13, the mapping to the critic's axes). See also `drip_guide copy`, `a11y`, `polish`, `imagery`, `direction/genres`.

## Sources

Impeccable, Hallmark, Taste Skill, unslop-ui, tastemaker, frontend-design (`breaks_if`), Design-review (modified), Anthropic design-critique (MIT or Apache-2.0). Inspired by Vercel's Web Interface Guidelines and critique-design; no text reused.
