# Presenting the board, asking with buttons, locking the choice

The user chooses in under a minute from one link, one line per direction (idea, the critic's words), Drip's pick with its risk, and one question with buttons. The critic must have ranked **this** set (`critic_record` after the last `board_directions`) and not rejected it, else `board_open` refuses.

## Publishing

`board_open` returns a **live link** (`http://localhost:4567/b/<id>`: star, remove, annotate; `board_read` picks these up), a self-contained **`board.html`** (images inlined), and a **preview screenshot**: check it for missing tiles, empty directions, wrong chips.

| You have | Do |
|---|---|
| An Artifact or publish tool | Publish `board.html`, give that link; mention the live link for starring |
| Same machine, no publish tool | The live localhost link |
| Remote session | The path to `board.html`; ask them to paste reactions back |

## The message

3-6 lines, decisions first, the critic quoted, no pros-and-cons tables (`drip_guide rules/communication`).

```
Moodboard: <link>
1. Door Counter: the live crowd number as an instrument at the door. Critic 8/10, "the only one that does the job in two seconds".
2. Setter's Sheet: the week's routes as a printed topo sheet. Critic 7/10, "the most ownable; the booking is buried".
I'd build Door Counter. Risk: dark and dense may feel more tool than community.
```

If you and the critic disagree, say so in one line and show both. Then one AskUserQuestion, "Which direction should I build?": your pick first, labelled "(Recommended)" with its risk; one line per other direction (the idea, not the palette); then "(Other: mix, change, or none of these)". No second question in the same message.

## Reading reactions

`board_read` returns new stars, removals and notes (or pass `pasted` for static-board feedback).

| Pattern | Means | Next |
|---|---|---|
| A button click, or stars clustered in one direction | chosen | confirm in one line, `board_choose` with their words |
| Stars across directions share one look value | that axis is decided, the idea isn't | rebuild around it; keep ideas different |
| A note ("love this type") | a requirement | carry it into the winner; quote it in the reason |
| "Mix A and B" | a merge | `moodboard/directions` section 4, re-run the critic, confirm |
| "None of these" | wrong ideas, not colours | ask which came closest and why; new references from a new angle |
| "You decide" | delegated | choose from the criteria; record as your pick, not their taste |

## Locking the choice

- `board_choose(direction, reason)`: the user's words and the criteria, e.g. *"User picked Door Counter ('the number is what I check'). Passes all thresholds; strongest on the 2-second read."*
- **Chosen = locked.** System, build and fit check follow it; never "improve" it without asking once, with the reason. "Do everything" is not consent for paid image generation or replacing a brand.
- **Record the losers** in `DESIGN.md`:

```
## Directions not chosen
- Setter's Sheet: tested routes-first. Lost on the 2-second crowd read. Returns if the gym wants a route-news page.
```

## Revising and unattended runs

No one to ask: choose from the criteria and the critic's ranking, record the reason, and say in the report it can be changed.

- Revision: re-cluster with what you learned, `board_directions` (replaces the set), `board_tile`, critic, `board_open`, a note on what changed. After two rounds with no choice, ask what quality is missing.

## Sources

Built for `board_open`, `board_read`, `board_choose` and the critic. Adapted from Impeccable (Apache-2.0), Hallmark, Anthropic theme-factory (Apache-2.0), Owl-Listener/designer-skills, buttonsprite/visual-direction-moodboard (MIT).
