# Working on Drip (for coding agents)

> **Asked to install Drip, not to work on it?** Run `npx -y github:8bitgfx/drip install` (it detects your agent; `--agent <name>` otherwise) and quote the `DRIP INSTALLED` line it prints to the user. Reading the repo is not installing it.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) first (the tree: where every file lives), then [docs/SKILL_FORMAT.md](docs/SKILL_FORMAT.md) before touching any skill. Open problems: [docs/NEXT.md](docs/NEXT.md); release history: [CHANGELOG.md](CHANGELOG.md).

## Where things go
- Plugin parts stay where the hosts look: `skills/`, `agents/`, `commands/`, `.claude-plugin/`, root `plugin.json` and `mcp.json`.
- Anything the server reads or copies goes in `content/` (`rules/`, `examples/`, `data/`, `kit/`), reached through the dirs in `mcp/src/core/paths.mjs`, never a hand-built path.
- Server code: `mcp/src/modules/<area>/index.mjs` registers that area's tools; logic lives in sibling files as plain functions. Code two areas need goes in `mcp/src/core/`.
- **Everything lives once.** Before writing a helper, look in `core/util.mjs` (escHtml, slug, sha1, fwd, relPath, decodeHtml, stripTags), `core/jsonstore.mjs` (readJson, atomic writes), `core/localpage.mjs` (token-guarded local pages, openInBrowser), `core/paths.mjs` (dirs, pluginVersion), `core/result.mjs`, `core/briefs.mjs`. Add to them rather than copying.
- Docs: one file per area in `docs/`; user-facing text in README.md, agent rules here. Change the doc that owns a topic instead of restating it elsewhere.

## Rules

- **Skills**: `skills/drip-<topic>/SKILL.md` stays short (first-screen rules + "call drip_guide"); depth goes in `guide.md` and `reference/*.md`. Every reference file must be listed in its SKILL.md table. Reference other guides by topic name, never by path. Only mention MCP tools that exist (the core list in SKILL_FORMAT.md is generated: `node mcp/scripts/tool-list.mjs`; a tool a served prompt requires goes in `CORE`).
- **Drip is opt-in and never in the way.** No hooks on any host, and by default no tool refuses: missing steps are advice. A rule agents must follow belongs in a tool's answer at the moment it helps, in one line. `gates.enforce: true` (Strict mode, or `DRIP_STRICT=1`) is the only way a Drip tool may refuse, and `mcp/test/light.test.mjs` holds the defaults to that.
- **Cost is a feature.** Before adding a step, a guide to a first reply or a default-on agent, ask what it costs a one-line change. Small jobs get no guides.
- **Emil's skills are vendored**: `skills/<name>/` for the names in `core/skillpicks.mjs` stay as he wrote them, apart from the `disable-model-invocation` line. Update them by copying from his repo, not by editing.
- **Cinetic Studio is vendored** the same way: `skills/cinetic-studio/` is copied from github.com/Leonxlnx/cinetic, plus the `disable-model-invocation` line. Films only; never suggest it for UI work.
- **Server**: plain ESM JavaScript in `mcp/src`.
- **Always lint, rebuild and test** after server changes: `cd mcp && npm run check` (lint + build + tests, the same as CI in `.github/workflows/ci.yml`; CI also fails when the committed `mcp/dist` bundle is stale). Run `npm run smoke` for network paths (it calls Dribbble, Iconify, Fontsource, registries; it never calls paid APIs).
- **Commit `mcp/dist/drip-mcp.mjs`**: users run the plugin without `npm install`.
- **Data files** (`content/data/*.json`) are the place for catalogue entries, font pairings and slop rules; keep `price`/`license` as "check" unless verified.
- **Brand and README art live on the `brand` branch** (logo sources, renders, `assets/readme/*.png`); the README loads them by raw URL. Keep `main` free of them; only `.claude-plugin/icon.png` stays here.
- **Licences**: guides adapt MIT/Apache sources in our own words with credit (CREDITS.md); paraphrase-only for sources without a reuse licence. Never commit third-party assets.
- **Be polite to Dribbble**: keep requests throttled and cached (`core/http.mjs`); never add bulk downloading.
- **Roles are fixed**: the session the user talks to is the director (the artist and manager): it looks, decides, picks pieces and writes specs. It builds too, unless builders are switched on for a long page (one or two `drip:builder` agents). It never hands the whole task to a new session or a swarm.
- **Release**: bump the version in `.claude-plugin/plugin.json`, `plugin.json`, `hosts/chatgpt/plugin.json`, `hosts/claude-desktop/manifest.json`, `mcp/package.json`, `mcp/package-lock.json` and `mcp/src/index.mjs`; `npm run build` and `npm run build:hosts` (the hosts test fails on stale `hosts/`); push only after `npm test` shows `fail 0`; chain the push behind that check, never after it unconditionally.
- **Local install**: copy `git archive HEAD` into `~/.claude/plugins/cache/drip-design/drip/<ver>`, update `~/.claude/plugins/installed_plugins.json`, and reset the marketplace clone `~/.claude/plugins/marketplaces/drip-design` to `origin/main`.
- **Testing**: run the CLI with `CLAUDE_PROJECT_DIR` pointing at a scratch folder (e.g. `C:\Dev\drip-lab`); otherwise it writes `.drip/` into whatever repo the shell is in.

## Gotchas
- **Backslashes**: `node -e`, heredocs and `sed` mangle `\n`, `\b` and `\\` (one write produced literal backspace bytes). Write regex-heavy code with the editor, or replace whole lines read from a file.
- **The AUDIT string** in `core/cdp.mjs` is a template literal run in the page: no `${}` inside it, and backslashes doubled.
- **esbuild bundle**: a dynamic `import()` of a module that is also imported statically breaks zod's init order ("Class2 is not a constructor"). Use static imports.
- **designDoc** (`core/skills.mjs`): a page Drip builds in its own folder (`task.page.dir`) reads only its own DESIGN.md. Falling back to the host repo's guide fed one product's style guide to another product's critic.
- **Generated files**: `hosts/` comes from `npm run build:hosts`; never edit it by hand.
- **Strict-mode gates count calls, not work**, unless written carefully. Every gate so far was dodged by the cheapest call that satisfies it; check the result (files on disk, the page, the transcript), not that a tool ran.
