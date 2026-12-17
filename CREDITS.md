# Credits

Drip's skills are a fusion: the ideas below were studied, merged and rewritten in Drip's own words,
organised by craft instead of by source. Where a source's licence allows adaptation, it is credited
here with its notice; where it does not, Drip only paraphrases ideas (no copied text or code).

| Source | Author | Licence | What Drip took |
|---|---|---|---|
| [Impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Apache-2.0 | The design-director stance, surface modes, process, critique rubric, DESIGN.md convention |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | MIT | Anti-slop rules, one system / one section per screen, real imagery, finish gate |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | Emil Kowalski | MIT | All 22 skills, in `skills/<name>/` as he wrote them (commit `26190d5`; licence in `skills/LICENSE-emilkowalski`). One line is added to each SKILL.md, `disable-model-invocation: true`, so they load when asked for. `content/rules/ui-cheatsheet.md` and `performance-cheatsheet.md` come from the same repo. Drip's own interaction guides adapt his ideas |
| [Emil Kowalski's apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) | Emil Kowalski | MIT | Fluid interfaces: springs, gestures, momentum, materials (`skills/drip-interaction/reference/fluid-interfaces.md`, licence beside it) |
| [Cinetic](https://github.com/Leonxlnx/cinetic) | Leonxlnx | MIT | The Cinetic Studio v3 skill, whole, in `skills/cinetic-studio/` (commit `ba59853`; licence in its `LICENSE.txt`), with `disable-model-invocation: true` added to its SKILL.md. The recordings its sound catalogue links to keep their own licences and are not stored here |
| [Lobe Icons](https://github.com/lobehub/lobe-icons) | LobeHub | MIT | AI product logos, fetched from jsDelivr when asked for (`icons_search({ brand: true })`), never stored here. The marks belong to their owners |
| [Make Interfaces Feel Better](https://github.com/jakubkrehel/make-interfaces-feel-better) | Jakub Krehel | MIT | Detail checklist: surfaces, typography, icons, motion restraint |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Next Level Builder | MIT | Style, palette, font-pairing, chart and UX-guideline knowledge |
| [Hallmark](https://github.com/Nutlope/hallmark) | Hallmark contributors | MIT | Brand truth, directions and genres, gates, anatomy |
| [unslop-ui](https://github.com/felipebasurto/unslop-ui) | Felipe Basurto | MIT | UI copy de-slop |
| [Stageshow](https://github.com/benjitaylor/skills) | Benji Taylor | MIT | Faux product UI and animated demos |
| [frontend-design](https://github.com/anthropics/skills) | Anthropic | Apache-2.0 | Aesthetic direction, typography that avoids templated defaults |
| [Web Interface Guidelines](https://github.com/vercel-labs/agent-skills) | Vercel | not stated | Inspiration only (paraphrased): accessibility and interaction checklist |
| animate / choreograph / animation-performance / mobile-native skills | — | not stated | Inspiration only (paraphrased): motion decisions, choreography, frame budget, mobile web feel |
| [logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) | Kaan Kiziltug | MIT | Logo process: concepts, black-first construction, AI-failure tests, fatal flaws (its trademarked logo library is NOT used) |
| [logo-designer-skill](https://github.com/neonwatty/logo-designer-skill) | neonwatty | MIT | Parallel concept agents for real divergence |
| [claude-skills](https://github.com/rampstackco/claude-skills) | rampstack | MIT | Category conventions and clichés, creative-direction axes |
| [Design-review-skill](https://github.com/vip999611-ai/Design-review-skill) | vip999611-ai | Apache-2.0 | Critic method: three passes, panel, severities, caps (modified) |
| [tastemaker](https://github.com/thecsiz/tastemaker) | thecsiz | MIT (+ CC-BY-4.0 knowledge base) | Conviction, contextual ceiling, the dogma test |
| [designer-skills](https://github.com/Owl-Listener/designer-skills) | Owl-Listener | MIT | Options differ in idea, equal fidelity, choice criteria |
| [canvas-design](https://github.com/anthropics/skills) | Anthropic | Apache-2.0 | Directions as movements with a manifesto |
| [frontend-design anchors](https://github.com/Ilm-Alan/frontend-design) | Ilm-Alan | MIT | Unexpected pairings, `breaks_if` lists per genre |
| [visual-direction-moodboard](https://github.com/buttonsprite/visual-direction-moodboard) | buttonsprite | MIT | Moodboard attribution and comparison width |
| [grilling](https://github.com/mattpocock/skills) | Matt Pocock | MIT | Intake: recommended answers, never ask what you can look up |
| [designer-skills](https://github.com/julianoczkowski/designer-skills) | Julian Oczkowski | Apache-2.0 | Design brief intake |
| [dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) | abdiraimov-otabek | MIT | The niche-pack skeleton for `/drip:adapt` |
| [draw-icons](https://github.com/ronykax/skills) | ronykax | Apache-2.0 | The method for drawing a custom icon set in code (list, style, size, draw, look, show, integrate, ICONS.md) and the ten icon styles with their weight fractions, adapted in Drip's words (`skills/drip-icons/reference/draw-icons.md`, `icon-styles.md`; licence copy in `skills/drip-icons/reference/LICENSE-draw-icons`) |
| [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | VoltAgent | MIT | The 83 brand DESIGN.md analyses `muse_system` reads as Muse sources: the index in `content/data/design-md.json` (names and one-liners); the files are fetched from the repo at a pinned commit, never bundled |
| [logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) | kaankiziltug | MIT (the guides, scripts and the library index); the 1,432 logos are their owners' trademarks | Logo craft merged into `skills/drip-logo/` in Drip's words, and the classified library index in `content/data/logo-library.json` that `logo_library` searches; the logo SVGs are fetched at a pinned commit for study sheets, never bundled |
| brand-design (ziguishian), taste (senlindesign), taste (jaytel0), critique-design (guoyuhan1220) | — | not stated | Ideas only: locked choices, no simulated consent, unearned-praise checks |

Full research notes: [docs/research/public-skills-2026-11.md](docs/research/public-skills-2026-11.md).

Component libraries, icon sets, fonts and reference sites listed in `content/data/catalogue.json` belong to
their authors; Drip links to them and never redistributes them.

## Drip Motion

Ideas adapted in Drip's own words from MIT-licensed motion skills: motionsmith (manuvegax), product-launch-motion (AbubakrChan),
motion-graphics-skills (charlie947), claude-motion-director (abdullatif06), motion-design-skill (LottieFiles).
References searched through Kisto (kisto.app, which credits and links each creator; works are studied, never copied) and
24fps.dev. Studio and artist work studied for `video/studios` and `video/launch-film` (TimeFrame on Dribbble, Ordinary Folk,
BUCK, ManvsMachine, Giant Ant, Tendril, Animade, Oddfellows, Gunner, Jorge R. Canedo E.) belongs to its makers; the guides
describe techniques, they don't reproduce frames or copy.
Sound: sfx.akalan.dev (CC0, includes Wyzowl's SFX Kit, CC0), foleykit (rudqlsdla, CC0 presets), Kenney's interface sounds via
hipdiscovery/Free-Sound-Effects (CC0), Openverse (Freesound, Jamendo; licence per item, recorded in each film's sound/LICENCES.md).
Narration and optional music generation run on the user's own ElevenLabs account.
SnapCN pieces (snapcn.dev, MIT, Sri Nath) are installed into a film's own folder as source, credited in its pieces/LICENCES.md. Drip's Remotion stand-in (content/kit/snapcn/remotion.mjs) is written from Remotion's public API docs; no Remotion code is copied.

## Notices

Taste Skill and Cinetic — Copyright (c) 2026 Leonxlnx. Emil Kowalski's skills — Copyright (c) 2026 Emil Kowalski.
Make Interfaces Feel Better — Copyright (c) 2026 Jakub Krehel. UI UX Pro Max — Copyright (c) 2024 Next Level Builder.
Hallmark — Copyright (c) 2026 Hallmark contributors. unslop-ui — Copyright (c) 2026 Felipe Basurto.
Stageshow — Copyright (c) 2026 Benji Taylor. All under the MIT License:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
> documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
> rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
> persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice
> and this permission notice shall be included in all copies or substantial portions of the Software.
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

logo-design-skill — Copyright (c) Kaan Kiziltug. logo-designer-skill — Copyright (c) neonwatty. claude-skills — Copyright (c) rampstack.
tastemaker — Copyright (c) thecsiz. designer-skills — Copyright (c) Owl-Listener. frontend-design — Copyright (c) Ilm-Alan.
visual-direction-moodboard — Copyright (c) buttonsprite. skills — Copyright (c) Matt Pocock. dashboard-design-skill — Copyright (c) abdiraimov-otabek.
All under the MIT License (text above). Tastemaker's knowledge base is CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

Impeccable, frontend-design, canvas-design (Anthropic), Design-review-skill (vip999611-ai) and designer-skills (Julian Oczkowski)
are licensed under the Apache License 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Drip's texts derived from them are modified.
Drip's guides contain modified, rewritten adaptations of their ideas.

- **taste-skill** (https://github.com/Leonxlnx/taste-skill, MIT): Drip clones it on first use (pinned commit) for its ready-made parts (effects, scenes, moments, UI fragments, cards, diagrams, objects, hero layouts), its photo library and its layout, palette and type dealers (`parts_*`, `layout_deal`, images_search source `library`). Not copied into this repo.
- **SnapCN** (https://snapcn.dev, repo snapcndev/snapcn, Sri Nath): MIT for the free components (repo LICENSE, Copyright 2026 Sri Nath); Pro source is paid and not redistributable. Drip lists its public registry in the catalogue and `video/components` describes how to port its Remotion pieces; no SnapCN code is copied into this repo and its paid MCP is not used.
- **yt-dlp** (https://github.com/yt-dlp/yt-dlp, Unlicense): `motion_study` fetches its official release binary on first use into `~/.drip/vendor/bin` to read public YouTube, X and Vimeo posts. Not copied into this repo.
- **Launch films** (`content/data/launch-films.json`): links to the brands' own posts, for study only; no video is copied or redistributed.
