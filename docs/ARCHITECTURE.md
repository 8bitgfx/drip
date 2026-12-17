# Architecture

Every file has one home. The plugin parts sit where Claude Code and Codex expect them; everything the server
reads or copies is in `content/`; the server itself is in `mcp/`.

```
drip/
  README.md            for users: what it is, install, commands, links to docs/
  AGENTS.md            for coding agents working on Drip (CLAUDE.md-style rules and gotchas)
  CHANGELOG.md         what each release changed
  CREDITS.md, LICENSE

  .claude-plugin/      plugin.json (Claude Code manifest; starts node mcp/dist/drip-mcp.mjs inline), marketplace.json, icon.png
  plugin.json          portable manifest for the native Codex plugin
  mcp.json             launches the shared bundle for Codex
  .agents/plugins/     marketplace.json (Codex install source)
  .github/workflows/   ci.yml: lint, build, stale-bundle check, tests on Linux + Windows; manifest versions agree

  skills/              drip (the only one that starts by itself) + drip-<craft>; each SKILL.md + guide.md + reference/ (served by drip_guide)
                       + Emil Kowalski's 22 skills as he wrote them (list: mcp/src/core/skillpicks.mjs)
                       + cinetic-studio, Leonxlnx's film skill as written (SKILL.md, references/, scripts/, assets/)
  agents/              builder, critic, helper (Claude Code subagents; model in the frontmatter)
  commands/            /drip:ui, /drip:logo, /drip:motion, /drip:critic, /drip:adapt, /drip:settings
  content/             what the server serves or copies (paths in mcp/src/core/paths.mjs)
    rules/             shared rules, served as drip_guide rules/<x>
    examples/          worked runs and gold pages, served as drip_guide examples/<x> (the critic reads gold/*.jpg)
    data/              catalogue.json, pieces.json, font-pairs.json, slop.json
    kit/               templates drip_kit copies: base.css (7 type roles, grid, floor), DESIGN.template.md, comp.html,
                       brand-board.html (board_brand), readme-art.mjs, system.html

  hosts/               generated per-host packages (npm run build:hosts; never edit by hand)

  mcp/
    package.json       scripts: build, build:hosts, test, smoke, lint, check
    build.mjs          esbuild bundle -> dist/drip-mcp.mjs (committed: users run it without npm install)
    build-hosts.mjs    writes hosts/; --check fails when it is stale; --pack/--mcpb -> dist-hosts/ (ignored)
    src/index.mjs      server: instructions + module registration (and the CLI entry)
    src/core/          shared code, no tools registered here
      paths, config, state, evidence, skills, jsonstore, util   Node built-ins only
      skillpicks       which of Emil's skills fit a request
      util             escHtml, slug, sha1, fwd, relPath, decodeHtml, stripTags
      localpage        token-guarded 127.0.0.1 pages (keys, settings) + openInBrowser
      chrome, browser, cdp, ai-tells, imaging, render, preview, serve   the one shared headless Chrome and what runs in it
      http (throttle + cache), images, keys, seen, result, guides, packs, looks, briefs, apps (MCP Apps views)
      project, memory   design memory: master board, decisions, learned rules
      registry         ONE tool list for MCP, CLI, Code Mode and host adapters
      cli, doctor, setup, vendor, check, pieces-check
      codemode/        QuickJS sandbox, allowlist, signatures, execute
      indexer/         component index for drip check and components_local
    src/hosts/         install / uninstall / doctor / packages per host (Codex, Cursor, OpenCode, Claude Desktop, ChatGPT)
    src/modules/<area>/index.mjs registers the area's tools; the logic lives in sibling files as plain functions
      workflow/        drip_start / guide / status / mark / skip / end / kit / serve
      refs/            dribbble.mjs (source adapter) + tools
      inspire/         contract.mjs (provider contract + shared parsing), providers/ (galleries), rank.mjs
      board/           store, render (HTML), server (live board), tile
      components/      catalogue + shadcn-style registries, local index, audit, dry-lint
      parts/           pieces (dealt per section), react scaffold, parts_* tools
      patterns/        refs_extract, pattern study / spec / preview / compare / save
      assets/          color (OKLCH maths), palette, gradient, icons (and real brand logos), fonts, images, typecompare, wordmark, optical
      gen/             providers/ (openai, gemini, template), keypage, settings page
      fitcheck/        lint (slop rules), drift (DESIGN.md vs CSS), compare (drip_compare, board_brand), readme
      critic/          critic_prepare / critic_record
      swarm/           build_prepare, page_stitch, builder grouping
      motion/          Drip Motion: capture (seek + shoot + render), trace (dopesheet, onion skins), story (storyboard check),
                       sheets, music (analysis), sound (CC0 catalogues, cues, mix graph), audio + voice (music, effects, ElevenLabs)
      logo/  packs/  project/  studio/  codemode/
    dist/drip-mcp.mjs  the bundle (committed)
    test/              unit + skills + light.test.mjs (the defaults; the rest run in strict mode) + browser.test.mjs (browser tools, offline, runs in CI);
                       smoke.mjs / smoke-03.mjs (end to end, hit Dribbble and other services)

  docs/                one file per area: ARCHITECTURE (this), HOSTS, CLI (+ Code Mode), COMPONENTS (+ patterns),
                       REFERENCES, STUDIO, PROJECT_MEMORY, CUSTOMISE, SKILL_FORMAT, TROUBLESHOOTING, NEXT; research/ (archive)
```

## How a task works

**Opt-in, no hooks.** Drip runs when the user or the `drip` skill calls `drip_start`, and only its own tools know about the task.
A session without one never hears from Drip.

1. **Size.** `drip_start` sizes the job. A tweak gets a few lines and no guides; a screen gets two short guides (taste, the order of
   work) and the one or two of Emil's skills that fit; `loop: "full"` brings moodboards, directions and a system.
2. **Advice, not gates.** `missingBeforeUi` and `needsFitcheck` (`core/state.mjs`) return nothing to wait for unless
   `gates.enforce` is true (Strict mode in settings, or `DRIP_STRICT=1`). Then Drip's tools, and only they, refuse with the next call.
   `planned()` in the workflow module is the same list as a suggestion.
3. **State.** `<project>/.drip/state.json` holds one task PER SESSION (`tasks`, `sessions`). The server remembers its task and its
   `CLAUDE_CODE_SESSION_ID`. A session sees, records into and closes only the task it started: an ownerless task belongs to nobody
   until `drip_status({ resume })`; the CLI names its task with `--task` or `DRIP_TASK`. Written under a lock (`withLock`, 2 s, three
   jittered retries). `drip_end({ abandon: true })` drops a task, `drip_status({ list: true })` lists every task in the folder and
   `drip_status({ discard })` removes an expired or an own one.
4. **Liveness.** `touchedAt` (ms) is refreshed by every state write of the owning session and the server's heartbeat. A task is *live*
   for `config.taskTtlMs` (6 h) after it. Tasks untouched for 7 days are pruned on every write. No pid check: Windows reuses pids.
5. **One folder.** `drip_start` writes `~/.drip/sessions/<session id>.json` (`{ project, taskId, at }`). The plugin passes
   `DRIP_PROJECT_DIR=${CLAUDE_PROJECT_DIR}` to the server; the session record is the fallback when the host doesn't expand it.
6. **Finding the edits.** `drip_start` snapshots the UI files; `reconcileWorkspace` compares against it when a tool needs to know
   (`fitcheck_shot`, `drip_status`, `drip_end`). Nothing watches the agent write.
7. **One look.** `fitcheck_shot` shoots phone and desktop, measures, and for a small job says only what is broken or worth fixing.

## Sources of design data

| Need | Source | Key |
|---|---|---|
| References | Dribbble web-client endpoints (XHR fragments + embedded shot JSON), throttled ~1 req/s, cached | none |
| Components | shadcn-style registries (`/r/registry.json`) + shadcn's registry directory | none |
| Icons | Iconify public API | none |
| Fonts | Fontsource API; specimens via Google Fonts CSS | none |
| Photos | Wikimedia Commons; Unsplash, Pexels (free keys); Openverse | optional |
| Image generation | OpenAI, Gemini, custom adapters | user's own |
| Screenshots / previews | the user's Chrome or Edge, headless | none |

## Adding a reference source

Write `mcp/src/modules/refs/<source>.mjs` exporting `listing()` and `shot()` with the same shapes as
`dribbble.mjs`, then register tools for it in `refs/index.mjs`. Keys in `seen` are `<source>:<id>`, so boards
and contact sheets work unchanged.

## Roles: the director and its crew (Swarm Mode)

Builders are off by default: a normal screen is faster alone. Switched on (settings, or `swarm: true` on the task) the director (the session's own model) keeps the decisions and a small
context; cheap subagents do the building. Gates, state and evidence are unchanged: the crew uses the same tools.

| Agent | File | Model | Does | Returns |
|---|---|---|---|---|
| Builder | `agents/builder.md` | Sonnet | builds the sections in its brief (one to a few) from the director's specs on the named library pieces | changed files |
| Helper | `agents/helper.md` | Haiku | one small mechanical job (install pieces, save images, swap copy, run one check) | what it changed |
| Critic | `agents/critic.md` | Sonnet | independent review (not part of this module) | verdict, scores, fixes |

### Tools (module `mcp/src/modules/swarm`)
- `build_prepare` and `critic_prepare` write each brief to `.drip/briefs/` (`core/briefs.mjs`) and return a two-line `Agent({ subagent_type: "drip:<agent>", ... })` call that names the file. At most two builders: `groupSections` gives one builder up to three sections, two beyond.
- The fast loop uses no scouts or checkers; `fitcheck_shot` with `numbersOnly` is the cheap measurement.
- `swarmInstructions(task, { env })` is the short block `drip_start` shows in swarm mode. It says so when the host does not launch Drip's named subagents.
- `swarmOn(config, task)`: on only when the config has `swarm: true` (the Builders switch on the settings page) or the task says so.

### Hosts
Claude Code (and the Cowork plugin) load `agents/*.md` from the plugin, model in the frontmatter. Other hosts are not given the swarm agents:
they fall back to the single-agent loop, which the `*_prepare` tools still support (see [HOSTS.md](HOSTS.md#swarm-mode-without-subagents)).

The order of work is in `skills/drip/fast.md` (`drip_guide fast`).
