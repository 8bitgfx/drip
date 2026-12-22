# README: a landing page in a narrow column

A good README is judged in the first screen: the name, one sentence saying what this is and who it is for, and the thing working (screenshot, short GIF, diagram), then a two-line install. The rest is depth for people who decided to care: usage by example, tables, flowcharts, long material in `<details>` or linked docs. It looks right in light and dark, on phone and desktop. A wall of text with emoji bullets and a badge wall is a template page: it tells, it doesn't show.

## The procedure

1. **Read the repo:** what it does, how it installs and runs, what it looks like working, who it is for.
2. **Write the one-liner** (`drip_guide copy`): what it is + for whom + the one difference, under 15 words. Swap test: with a competitor's name it should fail.
3. **Decide the hero visual** (`drip_guide readme/visuals`): UI: screenshot or GIF of 8 s or less; CLI: rendered terminal capture; library: code beside its output; plugin or tool chain: `flowchart TD`. Capture it (`drip_guide productshots`). No screen to show: `drip_guide readme/art`.
4. **Draft the first screen** to the budget below, then the rest in anatomy order (`drip_guide readme/anatomy`).
5. **Cut.** Paragraphs over 3 lines: shorten, make a list or table, show as an image, or fold into `<details>`. Day-two material moves to `docs/`.
6. **Make every image theme-safe:** `<picture>` with a dark source, or an image that works on both grounds. Webfont text: pre-render a 2x PNG or outline it.
7. **Set the repo's presence** (table below). Ask before changing repo settings; they are public.
8. **Render it:** push a branch, open its github.com page (only GitHub renders alerts, `<picture>`, mermaid exactly); `fitcheck_shot` at desktop and phone, both themes.
9. **Self-critique** against the slop table, fix, re-shoot.
10. **The critic** (only when the critic is on (`/drip:settings`) or the user asks): `critic_prepare({ kind: "any", targets: ["<branch README URL>"], context: "GitHub README for <project>; audience <who>" })`, `Agent drip:critic` with that prompt unchanged, `critic_record`. One critic round; fix S0/S1 and show the user its words.

## The craft

### 1. The length budget

| Zone | Budget | Holds |
|---|---|---|
| First screen (~900px) | name, one-liner, 5 badges or fewer, 1 visual, 2-line install | nothing else: no TOC, no history |
| Second screen | 3-5 things it does, each shown | the proof |
| Rest | usage by example, how it works (diagram), configuration table, FAQ in `<details>`, contributing, licence | depth |
| Whole | under 3 minutes to read; ~150-400 lines | longer material in `docs/` |

Don't open with a "Why" essay, a changelog or every feature.

### 2. Visual first
- **The hero is the product working**, readable at column width (~830px); a cropped real capture beats a full window shrunk to illegibility.
- **One visual per claim.** **Diagrams over architecture prose:** `flowchart TD`, 5-12 nodes, real names. **Tables for comparisons.** Details: `drip_guide readme/visuals`.

### 3. GitHub's rendering

| Feature | Rule |
|---|---|
| `<picture>` + `prefers-color-scheme` | light and dark sources, `<img>` fallback with `alt` |
| Alerts (`> [!NOTE]`, TIP, IMPORTANT, WARNING, CAUTION) | 2 per README at most; only for what will bite; never marketing |
| `<details><summary>` | FAQ, long options, platform installs, logs |
| `align="center"` | GitHub strips `style`, classes, scripts; `align`, `width`, `height` survive |

### 4. Badges
3-5 in one row from one source (shields.io) in one style, each answering a visitor question: maintained (CI), version, licence, usage (only if the number helps). Never "made with love", "PRs welcome", follower counts.

### 5. Repo presence

| Where | What | How |
|---|---|---|
| Description | one-liner, 120 characters or fewer | `gh repo edit --description` |
| Homepage | site or docs | `gh repo edit --homepage` |
| Topics | 5-10 real search terms | `gh repo edit --add-topic` |
| Social preview | 1280×640 PNG (min 640×320, under 1 MB) | the user uploads it: Settings → General → Social preview (no API) |

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| Wall of text before any visual | One-liner + visual + install first |
| Emoji bullets; badge wall (10+); generic tagline | Plain headings; 3-5 badges; the real difference |
| Unsourced stats; 20 bullets, nothing shown | A linked benchmark or nothing; 3-5 features with proof |
| Whole-desktop screenshot; white box in dark mode | Crop, 2x; `<picture>` with a dark source |
| Mermaid `LR` with 12 nodes; banner SVG falling back to Times | `TD`, fewer nodes; pre-rendered 2x PNG |
| A 40 s, 20 MB GIF | 8 s or less, cropped, 5 MB or less, starts on the payoff |
| Alerts everywhere; "Contributions welcome! ❤️" as the longest section | 2 alerts max; one line linking CONTRIBUTING.md |

## Done when
- [ ] First screen: name, one-liner, 5 badges or fewer, one visual of the product working, 2-line install.
- [ ] No paragraph over 3 lines; comparisons are tables; architecture is `flowchart TD`; no slop tells.
- [ ] Every image works in light and dark; GIFs 8 s or less, 5 MB or less.
- [ ] Repo settings set with the user's OK; the user told to upload the social preview.
- [ ] Rendered page shot at desktop and phone in both themes.

## Reference files
`drip_guide readme/anatomy` (section order, first screen in Markdown, skeletons by project type); `drip_guide readme/art` (hero banner and bento grids for projects with no screen); `drip_guide readme/visuals` (hero choices, sizing, `<picture>`, GIF recipe, mermaid, text in images, social preview). See also `drip_guide productshots`, `drip_guide copy`.

## Sources
Drip's own work from GitHub's documented Markdown features and the `gh` CLI.
