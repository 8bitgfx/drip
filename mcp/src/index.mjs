#!/usr/bin/env node
// Drip MCP server. Each module registers its own tools; turn modules off in .drip/config.json.
//
// Also a CLI (core/cli.mjs; `drip` bin), for when the MCP connection is down or for scripts and subagents:
//   node mcp/dist/drip-mcp.mjs list
//   node mcp/dist/drip-mcp.mjs doctor | tools schema <name> | call <tool> --input '<json>' --json | run --file x.js
//   node mcp/dist/drip-mcp.mjs <tool> '<json args>' [--out <dir>]     (images are saved to --out, default .drip/cli)
//   e.g. node mcp/dist/drip-mcp.mjs refs_tag '{"tag":"bakery logo"}' --out shots
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { setIdentity } from "./core/state.mjs";
import { registerAll } from "./core/registry.mjs";
import { runCli } from "./core/cli.mjs";

const VERSION = "2.2.0";

const INSTRUCTIONS = `Drip is a design toolbox for UI work: pages, app screens, dashboards, components, logos.
Use it when the user asks for Drip or runs a /drip command. Ordinary code changes, and small UI edits, don't need it. Nothing here blocks your work.
drip_start({ task }) returns a short plan sized to the job. Any tool also works on its own, with no task: refs_site, components_find, icons_search, palette_check, fitcheck_shot (screenshots and measurements), drip_guide (design rules and Emil Kowalski's motion and UI skills). More tools: drip_search finds them, drip_execute runs a script of calls.`;

if (process.argv.length > 2) {
  // CLI: a call is done once it has printed; the board / key servers would keep the process alive.
  process.exitCode = await runCli(process.argv.slice(2), { version: VERSION });
  process.exit(process.exitCode);
} else {
  const server = new McpServer({ name: "drip", version: VERSION }, { instructions: INSTRUCTIONS });
  registerAll(server);
  setIdentity({ server: true }); // one server per Claude session: it owns at most one task
  await server.connect(new StdioServerTransport());
}
