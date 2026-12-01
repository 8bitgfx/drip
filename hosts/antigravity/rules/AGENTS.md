---
trigger: always_on
---

# Drip (design process)

Drip is a design-process toolset on this machine: the `drip_*`, `refs_*`, `board_*`, `critic_*`, `fitcheck_*` and related MCP tools plus the `drip` skills. It is opt-in: use it when the user asks for Drip or for a real design process on visual work (a page, screen, site, dashboard, component, logo or redesign). Otherwise do not start it.

- Start with `drip_start` and follow what it returns. Lost? `drip_status` gives the next call.
- Drip enforces its loop with hooks on this host: UI writes and ending the turn are checked.
- Independent review: where Drip says "Agent drip:critic", Invoke the `drip-critic` subagent (it is read-only). Give it only what `critic_prepare` returns, then pass its verdict to `critic_record`. Do not review your own work in its place.
- If the Drip tools are missing, the Drip MCP server is not connected: tell the user to run `drip doctor` and restart the host.
- Antigravity prefixes a plugin's MCP tool names (the Drip tools may show up as `drip_drip_start`, ...): use the names your tool list shows.
- Ask the user the intake questions in chat, material first, then record the answers with `drip_brief`.
- Many calls in a row? Code Mode: `drip_search` finds tool signatures, `drip_execute` runs one sandboxed script that calls them.
- Drip settings (API keys, checks, critic, builders, the open task): call `settings_open` and give the user the link in one line; it is a local page, so keys never go through chat. From a terminal: `drip settings`.
- Search the project's own components first (`components_local_find`), and run `drip_check` before hand-off.
