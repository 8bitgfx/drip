# Drip on other agent hosts

Drip's engine is one local Node program (`mcp/dist/drip-mcp.mjs`, a stdio MCP server, plus the same code as a CLI). Each host starts that same engine on the user's machine; nothing is hosted, no account, no tunnel. A host adapter only does the host-specific parts: where the MCP server is registered, where the skill and the rule go, which subagent plays the critic.

**Status: the host integrations below have automated checks. Live desktop installation remains unverified.** **No host gets hooks** (since 2.0). The installers and packages are tested against temporary home folders (`mcp/test/hosts.test.mjs`). Codex, Cursor and OpenCode are not installed on the development machine and no host software was installed or run. Research was done on 2026-11-24 from the pages linked below; the docs were read through a summarising fetch tool, so quoted shapes are approximate where marked.

## Install

```sh
npx -y github:8bitgfx/drip install           # no clone: installs into the agent running it, ends with "DRIP INSTALLED for <app>"
drip hosts                                   # list hosts and their state
drip install --agent codex [--dry-run]       # claude-code | codex | cursor | opencode | claude-desktop | chatgpt | antigravity | gemini
drip uninstall --agent codex                 # removes only what install added
drip doctor                                  # includes one line per host
drip hosts doctor codex                      # one host in detail (the host's files plus the machine checks of drip doctor)
drip doctor --fix --yes                      # installs MockStudio, axe-core, svgo (never Chrome, Edge or Blender)
```

Without `--agent`, `install` works out the agent from its environment (`CLAUDECODE`, `CODEX_*`, `GEMINI_CLI`, `ANTIGRAVITY*`, `CURSOR_*`, `OPENCODE*`) or, failing that, the one agent app in the home folder, and asks for `--agent` when there are several. Run through `npx`, it first copies itself out of npm's cache into `~/.drip/app` so the paths it registers stay valid. **Claude Code** (`--agent claude-code`) runs `claude plugin marketplace add 8bitgfx/drip` and `claude plugin install drip@drip-design` when the CLI is on PATH; without it, it writes what the CLI would (the marketplace clone, `~/.claude/plugins/cache/drip-design/drip/<version>`, `installed_plugins.json`, `known_marketplaces.json`, `enabledPlugins`). Every install ends with one receipt line (`DRIP INSTALLED`, `DRIP ENABLED` or `DRIP NOT INSTALLED`) and a record in `~/.drip/installed.json`.

`install` points the host at this checkout (or at the installed plugin folder) with absolute paths, makes a backup of every file it changes (`<file>.drip-backup-<time>`), never overwrites a file it cannot parse, never replaces an entry it did not write (a user's own server called `drip` is left alone and reported), and records what it did in `~/.drip/hosts/<host>.json` so `uninstall` removes exactly that. It needs `mcp/dist/drip-mcp.mjs` (`cd mcp && npm ci && npm run build`). Programmatic API: `mcp/src/hosts/index.mjs` (`install`, `uninstall`, `listHosts`, `doctor`; `home` and `env` are injectable).

`npm run build:hosts` (in `mcp/`) regenerates `hosts/<host>/` (templates with `<DRIP_ROOT>` / `${PLUGIN_ROOT}` placeholders, committed; `--check` fails when stale) and, with `--pack`, builds self-contained packages in `dist-hosts/` (not committed): `chatgpt-plugin/`, `codex-plugin/` and `drip.mcpb`. It also writes `hosts/antigravity/`and `hosts/gemini/`; `--check` covers them. `--mcpb` builds only the Claude Desktop extension.

## Capability matrix

`supported` = built and tested; `partial` = see the note; `unsupported` = the host has no way to do it; `unknown` = docs silent and not tested.

| | MCP tools | Image results | Skill | Critic subagent | MCP Apps |
|---|---|---|---|---|---|
| Claude Code (reference) | supported | supported | supported | supported | unknown |
| Codex | supported | unknown | supported | partial (1) | unknown |
| Cursor | supported | supported | supported | supported | supported |
| OpenCode | supported | unknown | supported | supported | unknown |
| Claude Desktop chat | supported | unknown | partial (2) | unsupported | unknown |
| Claude Cowork (Drip plugin) | supported | unknown | supported | supported | unknown |
| ChatGPT Desktop / Work | supported (3) | unknown | supported | unknown (4) | unknown |
| Antigravity (`agy`) | supported (5) | unknown | supported | supported (5) | unknown |
| Gemini CLI (legacy) | supported (6) | unknown | supported | partial (6) | unknown |
| T3 Code | via the agent underneath | | | | |
| Claude / ChatGPT in the browser | deferred (see Web hosts) | | | | |

1. Codex subagents are separate TOML files (`~/.codex/agents/*.toml`) but inherit the parent's permissions and MCP servers. The critic is read-only by its prompt, not by the host.
2. Skills in Claude chat are uploaded as a ZIP under Customize > Skills (needs code execution enabled); the Drip engine is reachable only through MCP there.
3. ChatGPT reaches a local stdio server only through a desktop-only plugin (below); custom MCP connections in ChatGPT web are remote-only.
4. The docs say nothing about bundling subagents in a plugin.
5. Built from the Antigravity plugin docs; never run in `agy` (not installed on the development machine).
6. Built from the Gemini CLI extension docs; never run in `gemini`. Gemini subagents are a preview feature.

Where a host has no subagent, Drip says so in the install output and never presents self-review as an independent critic.

**Updating from 1.x:** `drip install` removes the hooks and the extra skills an older version added, and leaves yours alone.

## Setup and doctor on every host
- `drip install --agent <host>` first runs the full `drip doctor` checks. A missing Chrome or Edge (every screenshot, fit check and preview needs one) stops the install with exit 3 and the exact fix: install Chrome or Edge, or set `DRIP_CHROME` / `fitcheck.chromePath`. `--dry-run` only warns. Drip never installs Chrome, Edge or Blender.
- `drip hosts doctor <host>` and `drip doctor` add the same machine checks (Node, Chrome/Edge, optional pieces, project, Code Mode) to the host's own lines, so "ready" means the first visual step will work.
- `drip_start` mentions what is missing once per machine (cached in `~/.drip/setup.json`); `drip doctor --fix --yes` installs the optional pieces.

## Swarm Mode without subagents
Swarm Mode ([ARCHITECTURE.md](ARCHITECTURE.md#roles-the-director-and-its-crew-swarm-mode)) needs a host that launches Drip's named subagents (`drip:builder`, `drip:helper`, with a model per agent). Claude Code and the Cowork plugin do. The other hosts here only get the critic agent, so on them:
- `swarmInstructions` says to build and check it yourself with the same tools.
- `build_prepare` still works as a written brief. Where a host has its own subagents you may launch them with those prompts by hand; Drip does not install or claim them.
- Nothing is lost except the cost saving. The host is detected from `DRIP_HOST` (set by every adapter; unset means Claude Code).

## What each adapter does

All hosts: the engine is registered as a local stdio server; the `drip` skill (the only one that starts by itself; the rest come from `drip_guide`) is copied with Claude-Code-only wording rewritten (`mcp/src/hosts/adapt.mjs`: tool names without the `mcp__plugin_drip_drip__` prefix, no "load deferred tools with ToolSearch" step, the critic called by the host's name, no `AskUserQuestion`); a short rule says Drip is opt-in and starts with `drip_start`. Session ids map to Drip's per-session task state, so several sessions in one folder stay separate.

### Codex native plugin

Run `codex plugin marketplace add 8bitgfx/drip`. Open **Plugins** in the ChatGPT desktop app or `/plugins` in Codex and install **Drip** from **Drip Design**. Start a new session and ask `@Drip` for a design.

The plugin starts the committed Drip MCP bundle in your project and includes Drip's skills and design guides. It needs Node 22+ on `PATH` and Chrome or Edge for screenshots. To update the marketplace, run `codex plugin marketplace upgrade drip-design`.

For independent reviews, put [drip-critic.toml](../hosts/codex/agents/drip-critic.toml) in your Codex `agents/` folder (`~/.codex/agents/` by default, or `$CODEX_HOME/agents/` if set), then start a new session. Codex loads custom agents from its own agent directories. The Drip workflow uses this named agent to record independent reviews.

If you previously ran `drip install --agent codex`, use the same checkout to run `node mcp/dist/drip-mcp.mjs uninstall --agent codex` before enabling the plugin. This avoids loading two copies of the MCP server. Set up the critic again after uninstalling the old integration.

### Codex direct installer (CLI and desktop app)

- MCP: `[mcp_servers.drip]` in `~/.codex/config.toml` (`$CODEX_HOME` honoured), inside a marked block, with `startup_timeout_sec` and `tool_timeout_sec`. Source: https://learn.chatgpt.com/docs/extend/mcp?surface=cli (redirect target of developers.openai.com/codex).
- Skills: `~/.agents/skills/<skill>/SKILL.md` (https://learn.chatgpt.com/docs/build-skills).
- Critic: `~/.codex/agents/drip-critic.toml` (https://learn.chatgpt.com/docs/agent-configuration/subagents).
- Rules: a marked block in `~/.codex/AGENTS.md` (the global AGENTS.md location is from general Codex knowledge, not confirmed on the pages read).
- Unknown: image results reach the model in the desktop app (a Codex commit renders MCP image blocks in the TUI); MCP Apps; the Windows form of `CODEX_HOME`.

### Cursor

- MCP: `~/.cursor/mcp.json`, `mcpServers.drip` with `DRIP_PROJECT_DIR` set to `${workspaceFolder}` (https://cursor.com/docs/context/mcp). Images from tools are supported.
- Skills: `~/.cursor/skills/` (https://cursor.com/docs/skills). Rules: `.cursor/rules/drip.mdc` when a project folder is given; Cursor has no user-level rule file other than the Settings UI (https://cursor.com/docs/context/rules).
- Critic: `~/.cursor/agents/drip-critic.md` with `readonly: true` (https://cursor.com/docs/context/subagents), which is a real restriction (no edits, no state-changing shell), unlike Codex.
- Unknown: whether the MCP server sees any Cursor environment beyond what `env` sets.

### OpenCode

- Two doc generations exist: V1 (`mcp.<name>`, https://opencode.ai/v1/docs/mcp-servers/) and V2 (`mcp.servers.<name>`, https://opencode.ai/docs/mcp-servers/). The installer follows the layout already in `~/.config/opencode/opencode.json` and defaults to V1; if only `opencode.jsonc` exists it prints the snippet instead of rewriting a file with comments.
- Critic: `~/.config/opencode/agents/drip-critic.md`, `mode: subagent`, `permission: edit/bash/webfetch deny` (V1 key names; https://opencode.ai/v1/docs/agents/). Skills: `~/.config/opencode/skills/`. Rules: marked block in `~/.config/opencode/AGENTS.md`.
- Unknown: image results, MCP Apps, which doc generation a given OpenCode build follows (`opencode --version`).

### Claude Desktop and Cowork

- Chat: `drip install --agent claude-desktop` adds `mcpServers.drip` to `claude_desktop_config.json` (macOS `~/Library/Application Support/Claude/`, Windows `%APPDATA%\Claude\`, Linux `~/.config/Claude/`; https://modelcontextprotocol.io/docs/develop/connect-local-servers). The Windows Store (MSIX) build reads a copy under `%LOCALAPPDATA%\Packages\Claude_*\LocalCache\Roaming\Claude\`; the installer edits that one when it exists (path from secondary sources, https://exchangepedia.com/2026/04/claudetools-claude-desktop-powershell-module.html). Claude Desktop gives a server no project folder: pass one to install (or set `DRIP_PROJECT_DIR` on the entry).
- Extension: `npm run build:hosts -- --mcpb` writes `dist-hosts/drip.mcpb` (manifest_version 0.3, `server.type: "node"`, `${__dirname}` paths, a `project_dir` `user_config` of type `directory`, the server, skills and data bundled; https://github.com/modelcontextprotocol/mcpb/blob/main/MANIFEST.md). Install it from Settings > Extensions (Advanced settings > Extension Developer for a local file). Node is built into Desktop.
- Cowork: local MCP servers and plugins with local MCP servers work through the desktop app only (https://support.claude.com/en/articles/15520349). Cowork loads the Claude Code plugin format, so the existing `.claude-plugin` (skills, commands, `agents/critic.md`) is the Cowork integration; no separate adapter was written (https://support.claude.com/en/articles/13837440-use-plugins-in-cowork, https://code.claude.com/docs/en/plugins-reference). Cowork refuses plugins containing a `bin/` directory; Drip has none.
- Plain chat has no subagents, so there is no independent critic. Use Cowork, or Claude Code, for that.
- Unknown: image results, MCP Apps rendering in Desktop vs Cowork, session id and project variables for a chat server.

### ChatGPT Desktop / Work

- A desktop-only plugin (https://developers.openai.com/plugins/deploy/desktop-only, https://developers.openai.com/plugins/build/plugins): root `plugin.json` (schema `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`, OpenAI settings under `extensions."com.openai"`: `requires_local_executor`, `interface`), `mcp.json` with a stdio entry using `${PLUGIN_ROOT}`, `skills/`. `drip install --agent chatgpt` builds that folder (self-contained: server bundle, skills, data) in `~/.drip/hosts/chatgpt-plugin` and adds a local entry to `~/.agents/plugins/marketplace.json` (`source.path` starting with `./`); then install it from the ChatGPT desktop app. `npm run build:hosts -- --pack` also builds `dist-hosts/chatgpt-plugin` and `dist-hosts/codex-plugin` (the same format works with `codex plugin marketplace add`).
- A plugin with a local MCP server is desktop-only: it can be mentioned only in local threads, and public directory submission of local MCP servers is limited to allowlisted organisations. The marketplace entry fields (`source.source`, `policy`, `category`) follow the docs' description, not a verbatim sample.
- Migration from a Claude plugin (https://developers.openai.com/plugins/guides/submit-claude-plugin) is a web portal that keeps skills and drops commands, agents and `.mcpb`; Drip does not use it, it builds the OpenAI-format plugin from the same sources.
- Not found in the docs: the phrase "Work with local execution" (a secondary report says Work on desktop can use local files and apps while web/mobile Work runs in the cloud), image results from MCP tools, MCP Apps in the desktop app, plugin-bundled subagents.

### Antigravity (agy)

Antigravity (`agy`) replaced Gemini CLI for consumer tiers on 2026-06-18, so it is the first of the two Google hosts. `drip install --agent antigravity` builds a self-contained plugin (server bundle, adapted skills, data) and either runs `agy plugin validate --strict <dir>` then `agy plugin install <dir>` when `agy` is on PATH (the built folder stays in `~/.drip/hosts/antigravity-plugin`), or copies it to `~/.gemini/config/plugins/drip`. A folder already there that Drip did not build is left alone. `hosts/antigravity/` holds the generated template (`${PLUGIN_ROOT}` placeholders and only the `drip-ui` wrapper skill; the installer fills in absolute paths and the full skill set).

- `plugin.json`: `name`, `displayName`, `description`, `version`, `logo`, up to 3 `suggestedPrompts`, `license`, `repository` and nothing else (the schema has `additionalProperties: false`; a test checks the keys). `mcp_config.json`: `{ "mcpServers": { "drip": { command, args, env: { DRIP_HOST } } } }`.
- `agents/critic.md` (read tools only, `commandExecutionPolicy: off`, `model: inherit`) and `agents/builder.md` (`model: flash`); `rules/AGENTS.md` (`trigger: always_on`, under 2 KB); skills adapted by `adapt.mjs`. There is no `commands/` folder (Antigravity does not load one): `/drip:ui` becomes the skill `drip-ui`; `drip-logo`, `drip-motion` and `drip-icons` (and `drip-art` once it exists) are the skills themselves.
- Unverified: the `${PLUGIN_ROOT}` variable name (installed files use absolute paths, so they do not depend on it); the critic's `tools` names (`read_file`, `list_dir`); that the extra folders in the plugin root and the `.drip-managed` marker pass `agy plugin validate --strict`; the runtime prefix on MCP tool names (`<plugin>_<key>`, so `drip_drip_start`); `agy plugin install` flags, and whether it copies or links.

### Gemini CLI (legacy)

Gemini CLI was superseded by the Antigravity CLI on 2026-06-18 for consumer tiers; the extension is for the Gemini CLI installs that remain (enterprise). `drip install --agent gemini` builds an extension in `~/.drip/hosts/gemini-extension` and runs `gemini extensions link <dir>` when `gemini` is on PATH (otherwise it prints that command). Installing straight from the GitHub URL is not supported: the repository root is the Claude Code plugin. Use the packaged extension. `hosts/gemini/` holds the generated extension template.

- `gemini-extension.json`: `name`, `version`, `description`, `contextFileName: "GEMINI.md"`, and `mcpServers.drip` with `${extensionPath}${/}mcp${/}dist${/}drip-mcp.mjs` and `DRIP_HOST=gemini`. `GEMINI.md`: the opt-in rule.
- `commands/drip/<ui|logo|art|motion|icons>.toml` (`description`, `prompt` with `{{args}}`) give `/drip:ui` and so on; generated from `commands/*.md` (for a command with no file, from the matching skill). `skills/` as above; `agents/critic.md` (`kind: local`, read tools; a preview feature in Gemini CLI).
- Unverified: the name Gemini gives Drip's MCP tools (`mcp_drip_<tool>` assumed); `gemini extensions link` needing no consent flag; the agent frontmatter (`kind`, `tools`) of the subagent preview.

### T3 Code

T3 Code (https://t3.codes, https://github.com/pingdotgg/t3code) is a front end that drives Codex, Claude Code, Cursor, OpenCode and other agents; it is not a harness with its own MCP or skills. Install Drip into the agent you run under it (`drip install --agent codex`, ...). Whether T3 Code passes each agent's configuration through unchanged is not documented on the pages read and was not tested; `drip install --agent t3code` says this and changes nothing.

### Web hosts

Claude and ChatGPT in the browser are deferred. The engine is local, and a browser session can reach it only through a hosted service or a tunnel, which Drip does not have (ChatGPT's custom MCP connections require a public HTTPS URL or a tunnel: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt). A portable skill without the engine is not full Drip, so no degraded web version is offered.

## MCP Apps

The MCP Apps extension (https://github.com/modelcontextprotocol/ext-apps, stable spec 2026-01-26: tools declare `_meta.ui.resourceUri` pointing at a `ui://` HTML resource, MIME type `text/html;profile=mcp-app`) is listed as supported by Claude, ChatGPT and VS Code; Cursor's docs say it supports the extension; for Codex and OpenCode the docs are silent. Drip's previews still use the local browser, image results and files everywhere; the studio workstream adds the `ui://` resource helpers.

## Not done

- Antigravity and Gemini CLI were not installed or run here: the unverified lists in their sections are the first things to check.
- No host was run. (`drip hosts doctor <host>` reports what is installed, not that the host loads it).
- Claude Desktop `.mcpb` was zipped and its manifest checked against the file layout; it was not loaded into Claude Desktop (the real Claude Desktop config was not touched).
- Codex's image handling needs a real run.
