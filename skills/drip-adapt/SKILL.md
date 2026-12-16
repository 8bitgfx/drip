---
name: drip-adapt
description: Specialises Drip in a niche, a style or a workflow (game UI, fintech dashboards, album art, risograph, a studio motion language, a team's hand-off flow) by researching its standards, references and top artists into a pack that later UI, logo and motion tasks load automatically. Use for /drip:adapt <niche, style or workflow>, or to refresh a pack.
user-invocable: false
disable-model-invocation: true
---

# Adapt (Drip)

Applies when the user asks Drip to become good at a niche. Call `drip_guide adapt` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- `pack_list` first: an existing pack means a refresh, not a new pack.
- Research order: hard constraints and official standards, references, shipped products, the 10-20 artists at the top end, public skills.
- A public skill or repo you fuse (or one the user sends) is installed with `skill_adopt({ url })` and read with `drip_guide adopted/<name>` before the pack cites it: never from its README alone.
- Every claim has a source in `sources.md`; a standard you couldn't confirm is marked "verify".
- Defaults are testable (a number, a count, a named element); at least 70% of rules fail the swap test.

## Read deeper when
| Situation | Call |
|---|---|
| Sources behind a login (X lists, Pinterest boards, Discord, Figma files) | `drip_guide adapt/access` |
| Writing the nine pack files; a worked example | `drip_guide adapt/pack-skeleton` |
| Researching a niche: constraints, best work, makers, writing | `drip_guide adapt/research` |
