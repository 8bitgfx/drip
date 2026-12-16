---
trigger: always_on
---

# Drip

Drip is a design toolbox on this machine (the Drip MCP tools and the `drip` skill). Use it only when the user asks for Drip or for design work in its own right. Ordinary code changes and small UI edits don't need it, and nothing in it blocks you.

- `drip_start` sizes the job and returns a short plan; `drip_guide <topic>` has the design rules and the motion skills.
- A review happens only when the user asks: Invoke the `drip-critic` subagent (it is read-only), with what `critic_prepare` returns.
- If the Drip tools are missing, the Drip MCP server is not connected: tell the user to run `drip doctor` and restart the host.
- Antigravity prefixes a plugin's MCP tool names (the Drip tools may show up as `drip_drip_start`, ...): use the names your tool list shows.
- Ask the user the intake questions in chat, material first, then record the answers with `drip_brief`.
- Many calls in a row? Code Mode: `drip_search` finds tool signatures, `drip_execute` runs one sandboxed script that calls them.
- Drip settings (API keys, checks, critic, builders, the open task): call `settings_open` and give the user the link in one line; it is a local page, so keys never go through chat. From a terminal: `drip settings`.
- Search the project's own components first (`components_local_find`), and run `drip_check` before hand-off.
