# Adapt: turning Drip into a niche specialist

A good niche pack makes Drip design like someone who has shipped in that niche for years. It knows the hard constraints before the taste (Roblox's top-bar inset and thumbstick zones, Apple's 44pt targets, a checkout's trust signals), names the 10-20 people and studios who define the top end, holds numbered defaults checkable on a screenshot, and knows which conventions to honour and break. Its critic rubric fails a generic design that would pass anywhere. Test: the same brief with and without the pack is obviously better with it. A rule true for any niche does not belong.

## Where packs live

- `pack_create` writes `~/.drip/packs/<id>/` (personal) or, with `shared: true`, `<project>/.drip/packs/<id>/` (committed, wins over personal).
- Files: `guide.md`, `genres.md`, `artists.md`, `queries.md`, `critic.md`, `sources.md`, `refs.json`, `slop.json`, `catalogue.json`. `guide.md` and `critic.md` are required.
- `drip_start` activates a pack when one of its `keywords` appears in a task, makes its guides required reading (topics "pack:<id>", "pack:<id>/genres"), adds its slop rules to `fitcheck_lint`; the critic uses its rubric. **Keywords** are the niche's own words ("roblox", "obby"), never generic ones ("game").
- **Project style pack:** `pack_create({ type: "project" })` makes `.drip/packs/project-style` (committed, every design task here, no keywords). `style_update` fills its `guide.md` and `critic.md` from approved decisions. `workflow: { stages: [{ id, title, requires, gate, criteria }], criteria }` adds declarative stages (`gate` names an existing Drip gate: brief, references, direction, critic, system, hero, fitcheck, user); versioned (`workflowVersion`), data only.

## The procedure

1. **Check what exists.** `pack_list`; if the niche has a pack, `pack_show` it and go to step 12. Product code and assets in the project are evidence.
2. **Intake** (AskUserQuestion, one round, at most 4 questions): which part of the niche (one part beats a vague whole); whose work they admire and dislike; platforms and constraints; sources they can open for you (boards, an X list, a Discord, Figma files, or none). Record answers at the top of `sources.md`.
3. **Hard constraints and official standards** become defaults first (`drip_guide adapt/research`).
4. **References.** 3+ angles, tag paging, related tags, feeds, 3+ designers. Pick 12-20, study 8-12 with `refs_study`; keep the working queries for `queries.md`.
5. **Shipped products.** Open 8-15 real products, screenshot key screens, note what ships versus what exists only in shots.
6. **Artists and studios.** 10-20 who define the top end: one concrete line each on what they do that others don't, plus links.
7. **Public skills to fuse.** Search skills.sh and GitHub; check licences (permissive: adapt with credit; none: ideas only).
8. **Access** for login-only sources the user offered (`drip_guide adapt/access`).
9. **Write the pack** with `pack_create` and `pack_write` in the fixed skeleton (`drip_guide adapt/pack-skeleton`), swap-testing every rule.
10. **Critic review** (only when the critic is on (`/drip:settings`) or the user asks). `critic_prepare({ kind: "pack", targets: ["<id>"] })`, Agent `drip:critic` with the prompt unchanged, `critic_record`. Rework what it calls generic, wrong or unsourced: one critic round.
11. **Test on a sample brief** with a keyword; confirm the pack is active (`drip_status`); run directions or a small build; compare it blind against plain Drip. Fix what it exposes.
12. **Report** in a few lines: coverage, leading words, the 3 defaults that change output most, "verify" items. Refresh with `/drip:adapt <niche> --refresh`.

## The craft

### Research depth
Minimum / good: official sources 2 / 4-6 (dated); studied refs 8 from 3+ designers / 12-20 from 6+; shipped products seen 6 / 10-15; artists 10 / 15-20; numbered defaults 15 / 20-30. Prefer the official source over a blog summary; never let one source define the niche (Dribbble over-represents concepts that never shipped).

### The fixed skeleton
Nine files, listed in "Where packs live"; `drip_guide adapt/pack-skeleton` shows what each holds. `genres.md` has 3-6 directions with tokens and "breaks if" lines; `critic.md` niche axes, fatal flaws, caps; `slop.json` regex rules; `refs.json` 10-30 refs with notes; `sources.md` intake, licences, dates, "verify" items.

### Leading words
5-6 named qualities every rule ties back to, one line each ("Juicy" ties to a feedback-animation default). They rule things out ("Chunky" rules out hairlines); never "clean", "modern", "premium".

### Category conventions in four lists
1. **Defaults that work:** proven patterns people expect (currency top-right in a game HUD).
2. **Conventions to honour:** what says "this is X" and builds trust (prices beside buy buttons).
3. **Conventions to break** for positioning, each with why.
4. **Cliches:** the niche's tropes that make work invisible.

### Numbered, testable defaults and the forbidden list
15-30 defaults, numbered, each checkable on a screenshot or in code (size, ratio, count, position, timing), grouped (layout, type, colour, components, motion, content), then a **forbidden list** of 8-15. Each default cites a hard constraint or the studied refs.

| Generic (cut) | Testable (keep) |
|---|---|
| "Use clear typography" | "HUD numbers 24px+ at 1080p, bold, 2-3px dark stroke or shadow plate" |

### The critic rubric and critique order
`critic.md` adds 2-4 weighted niche axes, the fatal flaws (an expert rejects on sight; they cap the score like S0), and the first-3-seconds questions. Each pack states the order problems hurt (game UI: readability in play, input fit, feedback, style).

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| Rules that pass the swap test ("use whitespace"); adjective leading words | Cut, or make niche-specific with a number |
| Artists with no "what they do that others don't" | One concrete line each, or drop |
| Standards from memory, no link | Official source, date checked, or "verify" |
| References from one source | Galleries (ideas) plus shipped products (sizes) |
| Text copied from a skill; a style preset ("use these 3 colours") | Rewrite in Drip's voice, credit; roles and ratios, palettes belong to genres |
| Private material in a shared pack | Personal pack, or summarise without identifying detail |

## Done when
- [ ] `pack_list` checked; intake recorded in `sources.md`; constraints linked or marked "verify".
- [ ] 8+ refs studied, 6+ shipped products seen, 10+ artists with a concrete line; licences credited.
- [ ] All nine files written; JSON valid.
- [ ] Every default testable; 70%+ of rules fail the swap test; forbidden list exists.
- [ ] A sample brief activated the pack and beat plain Drip in a blind comparison; reported with "verify" items.

## Reference files
`drip_guide adapt/research` (research order, search recipes, licences, refresh), `drip_guide adapt/pack-skeleton` (every file's skeleton, worked Roblox UI example), `drip_guide adapt/access` (login-only sources, privacy).

## Sources
dashboard-design by abdiraimov-otabek (MIT); rampstackco/claude-skills (MIT: four convention lists); jaytel0/taste (no licence, ideas only); mattpocock/skills grilling (MIT); Drip research notes.
