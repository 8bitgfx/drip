# README anatomy: order, budget and the parts GitHub gives you

One reading order: proof, then how to start, then how it works, then everything else.

## The order

| # | Section | Form |
|---|---|---|
| 1 | Name + one-liner | `<h1>` or logo, one sentence |
| 2 | Badges | 3-5 shields in one row |
| 3 | Hero visual | screenshot, GIF, terminal render or diagram |
| 4 | Install / try | 2 lines in a code block |
| 5 | What it does | 3-5 capabilities, each shown |
| 6 | Usage | runnable examples, shortest first |
| 7 | How it works | `flowchart TD` + 3-5 lines |
| 8 | Configuration | table: key, default, effect |
| 9 | FAQ / troubleshooting | `<details>` per question |
| 10 | Contributing, licence, credits | one line each, linking out |

## The first screen in Markdown

Template slots: the `href` and `src` values and the names are examples to replace.

````markdown
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo-dark.png">
    <img alt="Tally" src="docs/brand/logo-light.png" width="200">
  </picture>
</p>

<p align="center">Tally turns your bank exports into one monthly ledger, offline, in a single command.</p>

<p align="center">
  <a href="…"><img alt="version" src="https://img.shields.io/…"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/…"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-dark.png">
    <img alt="Tally's ledger view for March with categories and totals" src="docs/readme/hero-light.png" width="830">
  </picture>
</p>

```sh
npm install -g tally-ledger
tally import ~/Downloads/*.csv
```
````

## Badges, alerts, details
- **Badges:** one row, one style. Order: version, CI, licence, then at most one usage number. Each links to what it reports; `alt` says what it is.
- **Alerts:** 2 per README at most, one per section, only for what costs time or data if missed (never "Star the repo!"):

```markdown
> [!WARNING]
> Version 2 renames `--out` to `--output`. Old scripts fail without it.
```

- **`<details>`:** blank line after `<summary>` and before `</details>` so inner Markdown renders. For FAQ, per-platform installs, option lists, logs; never the main install or hero.

## Headings and code
Headings say what is below ("Install"); no emoji. Manual TOC only past ~6 screens. Code blocks set the language, run as pasted (no `$` prompt), and show output when it is the proof.

## Skeletons by project type

| Type | Hero | Second screen | Must have |
|---|---|---|---|
| App / web tool | screenshot or GIF (8 s or less) of the main flow | 3 feature crops | live demo link, self-host install |
| CLI | rendered terminal of one real command | 3 commands with output | install per platform, `--help` table |
| Library | code beside what it produces | the 3 most common calls | install, supported versions, API link |
| Plugin / integration | `flowchart TD` of where it sits + a screenshot in the host | what it adds, as a table | the host's install command |
| Design system / UI kit | grid of real components, light and dark | tokens table, one component in code | install, theming |

## Repo settings

```sh
gh repo edit --description "A design director for Claude Code" \
  --homepage https://example.com --add-topic claude-code --add-topic design
```

Description 120 characters or fewer (the one-liner, no period); 5-10 topics. Social preview: the user uploads a 1280×640 PNG (min 640×320, under 1 MB) in Settings → General → Social preview. These change public settings: confirm first.

## Sources
Drip's own work from GitHub's documented Markdown features and `gh repo edit`.
