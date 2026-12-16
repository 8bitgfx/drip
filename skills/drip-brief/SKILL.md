---
name: drip-brief
description: The brief step of Drip's full loop - frames audience, job, mode, feel, ambition, material and constraints for a new page, screen, flow, component, logo or redesign, and records them with drip_brief. Use when a full-loop task starts or a request is vague.
user-invocable: false
disable-model-invocation: true
---

# Brief (Drip)

Step 1 of the full loop (`drip_start({ loop: "full" })`); the fast loop only states its assumptions in one line. Call `drip_guide brief` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- Read the project before asking anything; never ask what the repo or the prompt already answers.
- Option 1 of every question is your recommendation, marked "(Recommended)"; "Other" stays open.
- Ambition is `bold` unless the user asked for plain, safe or conservative.
- Never take a real brand's colours or fonts from memory (`drip_guide brief/brand-truth`); never invent a metric, quote, logo or customer count.

## Read deeper when
| Situation | Call |
|---|---|
| Reading an existing project's stack, tokens, fonts and copy before designing | `drip_guide brief/project-scan` |
| Asking the one round of four-button questions | `drip_guide brief/questions` |
