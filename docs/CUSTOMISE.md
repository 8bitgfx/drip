# Customising Drip

Everything is plain files. Project settings go in `<project>/.drip/`, personal settings in `~/.drip/`.
Project wins over personal, personal wins over the defaults (`mcp/src/core/config.mjs`).

## Settings: `.drip/config.json`

```json
{
  "gates": {
    "enforce": false,
    "fastCritic": false,
    "minRefsStudied": 4,
    "minBoardItems": 8,
    "requireDirection": true,
    "requireFitcheck": true
  },
  "swarm": false,
  "loop": "fast",
  "tools": "core",
  "modules": { "refs": true, "board": true, "components": true, "assets": true, "gen": true, "fitcheck": true, "parts": true, "swarm": true, "codemode": true },
  "uiFiles": "\\.(tsx|jsx|vue|svelte|astro|html|css|scss)$",
  "ignoreFiles": "(node_modules|dist|\\.test\\.|\\.stories\\.)",
  "gen": { "defaultProvider": "gemini" },
  "fitcheck": {
    "sizes": [{ "name": "phone", "width": 390, "height": 844 }, { "name": "desktop", "width": 1440, "height": 900 }],
    "chromePath": ""
  }
}
```

- `gates.enforce`: `false` (default) means Drip advises and never refuses. `true` is Strict mode: Drip's own tools insist on references, a plan and a page check before a task closes. It still adds no hooks. `DRIP_STRICT=1` turns it on for one run, for example in CI.
- `gates.fastCritic`: the critic switch ("Critic" in `/drip:settings`). `true`: a second model reviews pages, logos, art, films and boards before hand-off, and Strict mode can require it. Default `false`: the critic runs only when you ask (`/drip:critic`).
- `swarm`: `true` lets one or two builder agents write long pages. Default: your agent builds alone, which is faster.
- `loop`: "fast" (default: read the app, decide, build, look once) or "full" (moodboard, three directions, a design system).
- `tools`: "core" (default: the fast loop's tools are listed; every other tool is reached through drip_search and drip_execute) or "all".
- `minRefsStudied` and the role minimums apply to the full loop only, as targets unless Strict mode is on.
- `modules` turns tool groups off (fewer tools in Claude's context).

## Your own slop rules: `.drip/slop.json`

Same shape as `content/data/slop.json`. They run in `fitcheck_lint` and `fitcheck_shot`.

```json
{ "rules": [
  { "id": "brand-blue", "pattern": "#0057FF", "severity": "warn", "message": "Old brand blue.", "fix": "Use var(--accent)." }
] }
```

## Your own libraries: `.drip/catalogue.json`

Same shape as `content/data/catalogue.json` `entries`. Add an internal component registry and `components_find` searches it:

```json
{ "entries": [
  { "id": "acme-ui", "name": "Acme UI", "url": "https://ui.acme.dev", "category": "foundation",
    "what": "Our design system", "useWhen": "Always, first", "avoidWhen": "", "price": "internal", "license": "internal",
    "registry": { "index": "https://ui.acme.dev/r/registry.json", "item": "https://ui.acme.dev/r/{name}.json" } }
] }
```

## Your own image provider: `~/.drip/providers/<id>.mjs`

Copy `mcp/src/modules/gen/providers/_template.mjs.txt`, fill in `generate()`, add its key with `/drip:settings`.
Or ask Claude: "add a Drip image provider for <service>" and point it at the template.

## Editing the guides

Guides are Markdown in `skills/drip-<topic>/guide.md` and `skills/drip-<topic>/reference/*.md`; shared rules in `content/rules/`.
Format rules: [SKILL_FORMAT.md](SKILL_FORMAT.md). A new reference file becomes `drip_guide <topic>/<file>` automatically.
To add a guide to the start of a kind of task, edit `requiredGuides()` in `mcp/src/modules/workflow/index.mjs`.

## Changing the server

`mcp/src` is plain JavaScript (ES modules), one folder per module. After changing it:

```
cd mcp
npm install
npm run build      # bundles to mcp/dist/drip-mcp.mjs (committed, so users need no npm install)
npm test           # unit and browser tests
npm run smoke      # end-to-end against the real services
```
