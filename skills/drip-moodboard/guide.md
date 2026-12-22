# Moodboard: from studied references to a locked choice

A good board lets the user choose between a few real futures in under a minute. Every reference on it was studied and carries values; criteria come from the brief before any direction exists; directions differ in idea, not paint (`direction/alternatives`), each a tile at the same fidelity. An independent critic ranks them first; weak ones are reworked, not shown. The user gets a link, one line per direction with the critic's verdict, Drip's pick and its risk, and one question with buttons. The choice is then locked.

## The procedure

1. **Brief.** `drip_brief` exists (`drip_guide brief`). Board-only request: same intake, one round of at most 4 questions.
2. **Create.** `board_create(name)`. Every `refs_study` so far is imported; later ones land automatically.
3. **Add colours and fonts.** `board_add` 3-8 `#hex` colours and 2-4 fonts, each with a role (`fonts_search`); images with `source` and licence. The gate needs 6+ items.
4. **Write the criteria** (section 1): 3-5 lines, before any direction.
5. **Form 2-3 directions** with `drip_guide direction/alternatives` (genre and `breaks_if` in `drip_guide direction/genres`) as cards per `moodboard/directions`; verify each with `palette_check` (body ink 4.5:1) and `fonts_pair` / `fonts_preview` on the brief's words.
6. **Save and comp.** `board_directions` with a real `headline`, `picture`, `layout` and `copy` (`brand`, `body`, `cta`); it renders each as a 1440x900 comp. Unequal fidelity: fix before the critic.
7. **Rank.** Rank the set yourself, strongest first. The critic, only when the critic is on (`/drip:settings`) or the user asks: `critic_prepare({ kind: "directions", context: "Criteria: ..." })` then `Agent({ subagent_type: "drip:critic", description: "Critic review", prompt })` with the prompt unchanged, then `critic_record({ kind: "directions", ..., ranking, perDirection })`.
8. **Rework** what it rejected or cut (section 3). One critic round: re-tile and run the critic again only if the set was REJECTED; if still rejected, show the best set and quote its objection.
9. **Present** (`drip_guide moodboard/presenting`): `board_open`, publish `board.html` as an artifact if you can, the message, one AskUserQuestion.
10. **Read and lock**: `board_read`; `board_choose(direction, reason)`. Then `drip_guide direction`, `drip_guide system`.

## The craft


### 1. Criteria before directions
Write them before seeing options (afterwards they rationalise a favourite) from the brief's job, audience, feel, loves and hates; include one on ambition ("would someone screenshot it?") and one on hates if named.

| Criterion | Kind | Fails a direction when |
|---|---|---|
| The live crowd number is readable in 2 s on a phone | threshold | it isn't the first thing read at 390px |
| Screenshot-worthy (ambition bold) | trade-off | nobody would send it to a friend |

Pass them in `critic_prepare`'s `context`, score each direction against them in the board message, cite them in `board_choose`'s reason.

### 2. Tiles
**Equal fidelity**: same real copy, care and checked palette on every tile; bring weaker tiles up, never the strong one down. **No strawmen**: never include a direction you'd refuse to build.

### 3. The critic and rework
The critic sees only the brief and the tiles. `context` holds facts and criteria, never your defence or preference.

| Critic says | Do |
|---|---|
| REJECT (the set) | Replace weak directions with bolder new ideas, not recolours; re-tile. `board_open` stays blocked until it isn't rejected. |
| `cut` / "same idea twice" | Drop it, or replace with one that differs on the decision axis |
| `rework` | Fix the named problem at the same fidelity as the others |

Keep the critic's ranking even if you'd pick differently; present both.

### 4. Presenting and locking
Link, one line per direction with the critic's score and words, your pick and its risk, one AskUserQuestion with your pick first and "Other" open. After `board_choose` the direction is **locked**: later steps don't improve it without asking. In `DESIGN.md` note each loser: what it tested, why it lost, what would bring it back. Board-only requests: stop after the user picks, offer the next step in one line, write no UI files.

## Slop for this craft

General slop: `rules/slop-tells`. Here:

| Tell | Fix |
|---|---|
| "Minimal"/"Bold" names; a one-line vibe | A movement name, 3-sentence manifesto |

## The project's master board (memory across tasks)

The first board is the **master**: what the project looks like, the approved direction, what was learned. Later boards are **feature** (inherit the brand) or **concept** (alternatives).

- **Start**: `drip_start` prints the context. No board? `board_project({ action: "bootstrap" })` builds one from the repo's logos, tokens, fonts, DESIGN.md and pages. Imported items are `current`: evidence, not an approved look. Never replace a board; `board_update` patches with `expect: <revision>`.
- **Reuse never passes gates**: `board_attach({ adopt: true })` counts only with the critic's review on record; brief, research, build critic and fit check stay yours.
- **Taste**: `feedback_record` with the user's words, scope (page / feature / brand), source and, if clear, a rule `{ topic, value, avoid }`; explicit brand feedback becomes an approved rule, anything else a proposal. `project_learn` lists, approves, rejects. The latest explicit instruction wins. Redesign: `board_choose` on the master stores a proposal until the user says yes (`board_update({ style: { promote: "sr2" }, approved: true })`, `style: { rollback: true }`). Measured style: `style_extract`, `style_update`, `style_export` / `style_import`.

## Done when

- [ ] Brief, 6+ items, studies with values, colours and fonts with roles; 3-5 criteria written before the directions.
- [ ] 2-3 directions differ in idea, each with a movement name and 3-sentence manifesto, one an unexpected pairing, each with a checked palette, an available type pairing and a tile at equal fidelity.
- [ ] The set is ranked; the user chose with buttons; `board_choose` locked it with a reason; losers recorded.

## Reference files

- `moodboard/directions`: direction cards (fields, manifestos), clustering studies, tiles, rework, merges.
- `moodboard/presenting`: publishing, the message, the button question, reading reactions, locking, the loser log.

## Sources

Built for Drip's `board_*` and `critic_*` tools. Adapted from Impeccable (Apache-2.0), Hallmark, Owl-Listener/designer-skills, Anthropic canvas-design (Apache-2.0), Ilm-Alan/frontend-design, buttonsprite/visual-direction-moodboard, vip999611-ai/Design-review (MIT/Apache-2.0).
