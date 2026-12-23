# Changelog

What each release changed and why (newest first). Open problems are in [docs/NEXT.md](docs/NEXT.md); older history is in the git log.

## 2.3.0: product UI rules

- **`rules/product-ui`**: 40 rules from a designer who corrected AI-made product UI over 7,000 times: delete text the user can act
  without, one fact once, one label per input, no eyebrows or separator characters, colour only for meaning, no glows or decorative
  icons, one dominant element and one filled button per view, no layout shift, no nested modals, tabs and filters in the URL.
- `drip_start` hands it over with every app, mobile and component screen; a tweak gets a one-line pointer.
- Charts now use straight lines, square marks and always show isolated points. Mono is only for literal machine text.

## 2.2.0: the critic is off

- Drip no longer runs or suggests the critic on its own: not on pages, logos, art, films, boards or READMEs, and not in Strict mode.
  Today's models review their own work well enough, and the critic was a slow, costly extra round.
- `/drip:critic` still works when you ask for a second opinion. The **Critic** switch in `/drip:settings` (`gates.fastCritic`)
  brings it back into every step.

## 2.1.0: Cinetic Studio for films

- **[Cinetic Studio](https://github.com/Leonxlnx/cinetic) v3** (Leonxlnx, MIT) ships whole: `/drip:cinetic-studio`, or `drip_guide cinetic-studio`
  and its guides (`/launch`, `/directing`, `/effects`, `/type-and-vfx`, `/tools`), with its Python scripts and review pages.
- It only runs when asked: it never starts by itself and is never suggested for UI work. `/drip:motion` keeps its own way of
  working and points to Cinetic for directing and hard joins; a request that names Cinetic follows Cinetic.
- Its scripts need Python 3.10+, a few Python packages (listed in its tools guide) and a current FFmpeg. Drip's own FFmpeg can render,
  but its ffprobe is too old for the review scripts; the guide says so and asks before installing anything.
- Left out: the Cinetic 2 Remotion kit, which its author keeps for existing projects.

## 2.0.0: light by default, Emil's skills, Apple's principles

Drip 1.x was slow, costly and in the way: hooks on every prompt, write and stop, gates that held the build, agents and reviews
by default, and it started itself on requests that didn't need it.

- **No hooks, on any host.** Nothing watches prompts, writes, shell commands or the end of a turn. Installing over 1.x in Codex,
  Cursor and OpenCode removes the old ones.
- **Nothing refuses by default.** References, the Book, the deal, the fit check and the critic are advice. `drip_end` always closes.
  **Strict mode** (settings, `gates.enforce`, or `DRIP_STRICT=1`) brings the checks back, in Drip's own tools only.
- **Only on request.** One skill (`drip`) can start by itself, with a narrow description; the other skills load when called.
- **The work fits the job.** A tweak gets a few lines and no guides. A screen gets two short guides and one look. Builders and the
  critic are off until asked for (`swarm`, `gates.fastCritic`). `/drip:ui` no longer forces a model.
- **Emil Kowalski's 22 skills** (MIT) ship whole: `/drip:animate`, `/drip:fix-layout-shift`, `/drip:break-ui` and the
  rest, also as `drip_guide <name>`. `drip_start` names the one or two that fit.
- **Apple's principles, not its costume.** `drip_guide apple` is rewritten: ten principles as decisions, and a table of what to take
  and what to leave (device frames, tab bars on desktop, iOS green and blue, glass everywhere).
- **New taste guide:** live inside the host app, one job per screen, show it instead of describing it, real things look like
  themselves, pick instead of type, nothing jumps, everything answers smoothly.
- **Real logos:** `icons_search({ query, brand: true })` finds AI products and brands in their own colours (Lobe Icons, Iconify);
  `icons_get` saves them.
- **Removed:** the Drip Reel / Film recorder (`drip_film`, its viewer, server and config), `gates.mode`, `designWords`.
  `/drip:motion`, which makes films on request, stays.

## 1.2.0: Drip picks, the user doesn't have to

- The agent chooses the references, the Muse, the direction and the deal itself and says what it picked in one line;
  the user can redirect. The fast loop no longer holds the build for a question round (the "the user's answers" gate
  and the drip_brief claim check are gone); it asks at most 2 questions, only for facts it can't look up (real
  material, what must stay on a redesign), and often none.
- Films: `drip_start` mode motion no longer opens with "Send 1-3 films you love". The agent picks 1-3 from
  `motion_refs({ recommend: true })` and studies them; any studied film opens the motion gate. Films the user sends
  still come first.
- Directions: after the critic ranks them, the agent `board_choose`s the strongest and shows its comp, naming the
  runner-up, instead of asking the user to choose. Art: the agent picks the strongest of the three thumbnails.
- Still the user's call: the music (agents can't listen), the final logo, the voice, and shipping with open critic
  points.

## 1.1.1: the UI linters install by themselves

- `uiTools` defaults to `"auto"`: `drip install` (including `npx -y github:8bitgfx/drip install`, where an agent has
  no terminal to answer a question), the first `drip_start`, `drip lint` and `fitcheck_done` install whatever is
  missing of shadcn/lint, react-doctor and `@google/design.md` in a detached background process into
  `~/.drip/tools`. No question; one line tells the user. `--no-lint`, `lint_tools({ install: false, never: true })`
  or `"uiTools": "off"` turn it off; `"ask"` brings the one-time question back. Never under tests or CI
  (`NODE_TEST_CONTEXT`, `CI`) or with `DRIP_NO_AUTO_INSTALL=1`.

## 1.1.0: one install command agents have to run, calligrams, a 1,432-logo library

- **`npx -y github:8bitgfx/drip install`**: when someone sends an agent this repo, the README, `llms.txt`,
  `CLAUDE.md` and `AGENTS.md` all give it one command to run and one line to quote back (`DRIP INSTALLED for <app>`),
  and say plainly that reading or skimming is not installing. The command works out which agent runs it (Claude
  Code, Codex, Cursor, Antigravity, Gemini CLI, OpenCode, from their environment or the one app on the machine),
  moves itself out of npm's throwaway cache into `~/.drip/app`, installs, and writes `~/.drip/installed.json`.
- **Claude Code is a real install target** (`drip install --agent claude-code`): `claude plugin marketplace add` and
  `claude plugin install` when the CLI is on PATH; without it (the desktop app) the same files the CLI writes (the
  marketplace clone, the versioned cache, `installed_plugins.json`, `known_marketplaces.json`, `enabledPlugins`).
- **`skill_adopt` installs the whole skill**: one archive download of the repo (GitHub's tarball, unpacked in
  Node), every file of the skill folder (references, scripts, assets, libraries; 25 MB a file, 200 MB in all), and
  the repo's LICENSE and TRADEMARKS/NOTICE files beside it. The 1.0 per-file fetch skipped binaries and anything
  over 300 KB, which turned a large skill into a partial one.
- **Calligrams** (logo route 5, `drip_guide logo/calligram`): `calligram_draft` takes a silhouette and a word and
  does the six steps' first four (the shape, one band per letter split by area, the letters placed, each letter
  warped so its sides ride the silhouette) and drafts the outline and the ink; `calligram_board` renders the
  six-step sheet. Built on a new browser-free SVG path module (`core/svgpath.mjs`: every path command including
  arcs, flattening, spans).
- **`logo_library`**: 1,432 shipped logos from kaankiziltug/logo-design-skill (MIT index; the logos are their
  owners' trademarks, fetched at a pinned commit for study sheets, shown as images that can't run script), searched by
  mark type, technique, industry and mood. Each result counts as a studied reference for the Book (`logo:<file>`),
  and `logo_test` places a mark's anchor count against the library's percentiles. That skill's guides were read in
  full and merged into `skills/drip-logo/` in Drip's words.
- `logo_outline` fix: opentype.js 2's `getPath` returned NaN coordinates for some TrueType fonts (Archivo Black,
  Archivo, Bricolage Grotesque); outlines are now built from the glyph's own commands.

## 1.0.0: installs what you send it, asks before it installs its linters

The first stable release: 0.14's Book, Muse, craft checks, Reel and quiet hooks, plus three fixes for "the agent said
it's done and it wasn't".

- **`skill_adopt`**: a skill, plugin or design-rules link the user sends (GitHub, owner/repo, a raw SKILL.md, a skills
  directory page such as skills.sh or ui-skills.com) is installed, not skimmed. The skill folders go into this IDE's
  skills folder (Claude Code `.claude/skills`, Antigravity and Codex `.agents/skills`, Gemini `.gemini/skills`, Cursor
  `.cursor/skills`, OpenCode `.opencode/skills`; `.drip/adopted/` elsewhere) with their licence. A repo with no
  SKILL.md is ported into one, and a Claude Code plugin with agents, hooks or MCP servers is enabled in
  `.claude/settings.json`. Files are copied, never run.
- **Use, not just install**: `drip_guide adopted/<name>` reads the skill in, and `fitcheck_done` and `drip_end` refuse
  while a skill adopted in the task is unread or has no `adopted: [{ name, how }]` note. `acceptOpen` can't skip it.
  The prompt hook adds one line when the user sends a skill or plugin link (also outside a task), so the agent reaches
  for `skill_adopt` instead of the README.
- **`muse_system`**: 83 brand design systems from VoltAgent/awesome-design-md (MIT): Stripe, Linear, Apple, Ferrari,
  Nintendo 2001 and more, as a digest (type, colour tokens, philosophy, signature components, do's and don'ts) saved to
  `.drip/refs/design-md/`. `drip_book({ muse: "design-md:<id>" })` accepts one as the Muse and as a studied reference.
  Follow its principles; its tokens, fonts and signature go on the refuse list.
- **UI linters, asked once**: the first design task asks the user whether to install shadcn/lint, react-doctor and
  `@google/design.md` (about 60 MB in `~/.drip/tools`, once per machine); `lint_tools` records the answer
  (`uiTools: "auto" | "ask" | "off"` in `~/.drip/config.json`, "not now" asks again in a week). The install runs in
  a detached process, so it survives the CLI or the server exiting; later tasks install anything missing by
  themselves. `drip install --agent <host>` asks at the terminal (`--lint` / `--no-lint`).
- **The README** is rewritten: an install block addressed to agents (run it, prove it, then say done), the Book and the
  loop up front, every command, and real output instead of the icon-card bento the Book now refuses. `AGENTS.md`
  points an agent asked to install Drip at it.
- Hooks print the error behind a silent failure with `DRIP_DEBUG=1`.

## 0.14.0 "Muse": a point of view per project, quiet hooks, the Drip Reel

Drip produced Drip-looking work: `taste.md` told every task "never chase unique" and prescribed one look, and the
launch film and flat brand board were defaults. 0.14 makes each design follow a Muse and a Book instead.

- **The Book** (`drip_book`, gate before any UI, logo, film or art): the Muse (from `content/data/muses.json`, 57
  vetted designers and studios), one idea, motto, motive, 3-5 principles, a Signature repeated on 3+ surfaces and a
  refuse list. Validated on content (studied references, an idea not about the category, a refuse list that names a
  Drip default). Drip's own Book: `rules/drip-book.md` (Saul Bass; "One idea, cut clean, carried everywhere").
- **Defaults become options**: `taste.md` rewritten (15 KB → 6 KB) around the Muse and five tests (one idea,
  Signature, swap, squint, not random); the blob/aurora look and effects catalogue moved to `drip_guide effects`;
  `layout_deal` sections are a pool (no invented logos or numbers); Inter/Geist pairs no longer dealt; the hero
  pattern gate is gone and directions must differ in idea; four logo routes (flat mark, cut paper, type as image,
  grid-built), concepts from at least two; the launch film is one style. The critic scores the Muse, the Signature,
  the swap test (fail caps at 6) and refuse-list hits.
- **Films from videos you love**: the motion intake asks for 1-3 films first, or `motion_refs({ recommend: true })`
  picks 6 from 41 verified films and the motion muses, matched to the Book's motion verbs.
- **Craft rules, baked in**: `drip_guide craft` (colour theory, 60/30/10, spacing, optics, artist rules) and
  `drip_guide apple` (clarity, deference, depth, concentric corners, materials, springs), plus
  `interaction/fluid-interfaces` adapted from Emil Kowalski's apple-design skill (MIT). A craft digest rides on every
  UI start. Measured by 17 `craft/*` checks in `fitcheck_shot`: padding mismatch, off-scale spacing, concentric
  corners, the colour split, icon size/baseline/optics/weight/family, measure, leading, targets.
- **UI lint**: `drip lint` / `drip_check` run shadcn/lint, React Doctor (telemetry off) and the DESIGN.md linter when
  installed, plus token drift and new slop rules (layout-property transitions, no press state, blur without a
  reduced-transparency fallback, pills above the h1, untouched demo colours).
- **`/drip:art`**: vector and company illustration built in code as clean SVG, 8 style families, `art_sheet`,
  `art_lint`, `art_export`. **`/drip:icons`**: custom icon sets by the draw-icons method (ronykax, Apache-2.0).
- **Quiet hooks**: a task belongs to the session that started it and expires after 6 h of no work; no adopting
  ownerless tasks; other agents are never gated; the Stop hook blocks at most twice per turn and respects
  `stop_hook_active`; "ugly" in a bug report no longer forces a redesign; locked state writes; `drip_end({ abandon })`
  and `drip_status({ list, discard })`.
- **Drip Reel**: rounds become chapters ("Revision 2: …"); one beat per changed section, measured on the frame that
  has the change; cursors only for real changes; frames wait for writes to settle and skip animation noise and the
  browser's error page; Live is gone; Download MP4 renders 1920×1080 into Downloads.
- **Hosts**: an Antigravity plugin and a Gemini CLI extension (`drip install --agent antigravity|gemini`), tested
  with sample payloads only.
- **Prompt diet**: skill markdown 1.39 MB → 0.81 MB, one home per rule (slop tells once), drip-motion merged into
  drip-interaction, every guide ≤ 12 KB, 15 conflicting rules resolved; `drip_start` now ~3.9k tokens for a page
  (was ~7k) and ~4.7k for a film (was ~10k). Removed the unused scout and checker agents and tools; helpers deduped;
  the tool list in `docs/SKILL_FORMAT.md` is generated.

## 0.13.0: the flat mark and the one-image brand board are the logo default

A logo job (Nimbus) took eight rounds; the user rejected each miss by name. What finally worked is now the default:

- **`drip_guide logo/house-style`**: a table of what the user rejected in their words (critic rounds that layered
  the mark into "a croissant", "flat white or black, be a proper brand", "I'm asking for the logo to be flat and
  good", "unreadable, look random, aren't made like real brands") and the rule each became; the flat colour
  versions; the board system measured from Sinline, Roamify, Seture and Session; a DEFAULTS block.
- **`drip_kit({ template: "logo-board" })`** writes a working 1600x1200 board to re-skin: brand-tint ground, 80
  margin, 40 gap, radius 32, 7 palette-colour tiles (construction, device, primary lockup, palette, app icon,
  print, tagline), the mark defined once and coloured per tile with flat CSS variables, nothing under 19px.
- **The process**: the user sees finalists after one critic round and picks; critic rounds never override their
  taste. Logo mode's start and the logo guide point to the house style first.
- **The critic** judges logos flat: it never asks for gradients, foil, glass, chrome, glow or texture, flags them
  as flaws, prefers one bold silhouette over layered detail, and judges a brand board as a post at 600px wide.

## 0.12.0: the launch film is the default

Drip's release trailer took nine cuts; the user rejected each miss by name. What finally shipped is now the default:

- **`drip_kit({ template: "motion" })` writes the launch engine**, a working 20 s film to re-skin: a beat grid `B(n)`
  set from the track's BPM, words rising out of masks one per beat, real cards flying through 3D depth outside the
  text band, a cursor click that changes the UI's state, the brand's motif drawn live and dived into, the motif
  becoming the logo, an end card that holds still.
- **House style rewritten** around the user's own words: a table of what they rejected ("AI slop gradients",
  "random selection boxes", "no cursor", "buggy clicks", "slideshow", "moves weird at the end", "video game music")
  and the rule each became. The old glow-and-tilted-plane defaults are gone.
- **The user picks the music by ear.** `motion_music` action `listen` downloads 2-4 candidates, writes a page with a
  player for each and serves it (a raw audio link downloads instead of playing). Search scores game, action,
  intense, strange and techno tracks out of every feel but cinematic.
- **Guides**: new slop tells (blurred or highlight-boxed words, selection boxes that select nothing, clicks with no
  consequence, long holds, drifting end cards, game music); music before the kit; gentle tempo and level fitting.

## 0.11.0: what the Drip trailer v3 taught

A launch film came out jittery, disconnected and slideshow-like, and Drip's checks passed it. Fixed at the causes:

- **A task's folder belongs to its session.** Another session in the same folder ending its task removed the film's
  redirect, so renders went to that repo and its state was read instead: the storyboard then said "no studied
  reference". Redirects are now kept per session.
- **The film is checked only when it moves smoothly.** `motion_trace` reads the whole picture's speed curve
  (stop-starts at a key, sudden speed-ups, judder; DOM, canvas or WebGL alike). The check counts once both a clean
  `motion_frames` sweep and a smooth speed curve of the same version exist; the stop hook asks for both.
- **Continuity is checked, not just named.** A storyboard whose motif is missing from most beats, joined by bare
  cuts, isn't recorded; beats and boundaries that drop it are warned about.
- **The real UI, frozen.** `motion_ui_freeze` opens the page, scrolls it, bakes and stops its animations, strips
  scripts, inlines its CSS and saves fonts and images; `DripVisuals.uiFrame` mounts it and `ui.$(name)` animates its
  real elements. Renders wait for it.
- **A camera that doesn't stop.** `DripVisuals.cameraRig`: a smooth curve through every key, easing only at the
  ends and at a `hold` key.
- **Guides**: choreography and continuity before effects; frozen UI is the default, screenshots on planes the
  exception; the brand's own rules (flat, no highlights) beat the visual defaults.
- **Smaller fixes**: drafts render at the film's full frame rate; `critic_prepare` trims arguments from the context
  instead of refusing it, and both it and renders report progress; dark frames on an ink ground no longer read as
  empty; music search has a cinematic feel and ranks the asked genre first; sections never read "NaN dB"; two
  tracks never share one file, and sounds go into the film's own folder.

## 0.10.7: references on one sheet again
- `motion_refs` returns one numbered sheet (a frame of each film) and one numbered list with each film's words (what its maker says, the facts), instead of a frame per film: one image, read at a glance.

## 0.10.6: close-ups of a film
- **Close-ups**: `motion_study({ source, from, to })` watches one stretch densely (about 36 frames over up to 30 s, 3 a second for a 12-second stretch) with the change frame to frame and where it peaks, and asks for the transition read from the frames: one element followed across them, easing from the spacing. The full study now names its busiest stretches with the close-up call ready (on the Gemini 3 film: 0:40-0:55, where the input box becomes the whole UI, which the full sheet skips). `motion_storyboard` warns when no moves reference longer than 15 s was watched up close.

## 0.10.5: narration after the cut is approved, launch films, any post studied
- **No paid voice before the picture is final**: `motion_voice` speak and audition (ElevenLabs, paid per character) need a rendered video of the current version, a clean frame sweep of it, and the user's own words approving the cut (`cutApproved`, checked against the chat by the claims hook); the approval holds for that version only. Before that everything is free: casting from preview links, and `speak` with `dryRun` now estimates each line's start and end so the animatic is timed to the script. Generated music's `userAsked` is checked against the chat too.
- **Any post can be studied**: `motion_study` plays public YouTube, X, Vimeo, Instagram, TikTok and LinkedIn posts (yt-dlp's official release, fetched once into `~/.drip/vendor/bin`, takes a 720p MP4 with no account; Vimeo through its player URL). Pages with no playable video fall back to it too. A brand's launch film can now be studied from its own post.
- **Launch films first**: for a launch, product, AI, SaaS or app brief, `motion_refs` leads with 29 official launch and brand films of AI, SaaS and developer-tool brands (`content/data/launch-films.json`: Cursor, Vercel v0, Linear, Raycast, Notion, Gemini, Runway, Ramp…, each checked to play and looked at; mostly-on-camera ones are marked for story, not moves). The guides send the agent to WebSearch the closest real launches the list lacks.
- **On-topic references**: a master's piece shows only when its title fits the subject (synonyms count: "launch" finds "Introducing…", "ai" finds GPT and agents), long queries never fall back to lone words, tiles whose poster didn't load are dropped, and open search takes at most two pieces per maker. A reference's sparse frames are reported as what it does, not as something to fix.
- **References come with their words**: `motion_refs` no longer returns one numbered poster sheet. Each film is its own entry: title, what its maker wrote in the post (Dribbble shot descriptions; Kisto pieces' Vimeo or YouTube posts; launch films' own descriptions, stored), length, aspect, date, views, likes, palette and tags, then one frame of it. Cached, and limited to 40 s; anything not back in time is shown without it.
- **Music is text**: `motion_music` analyse gives the track's energy bar by bar as text (8 bars a line, with sections, builds, drops and the storyboard's beats marked) instead of a chart image.
- **The Stop hook stops nagging a waiting agent**: when the agent's last message asks the user something (a plan to approve, a direction to pick), the turn ends without re-prompting; films are spoken of as films (frame check, not fit check).

## 0.10.4: /drip:settings reads as a result, not an error
- The settings shortcut ends the prompt with continue: false and a plain message (the link), instead of decision "block", which the desktop app showed as a red "A hook blocked your prompt" card. The typed command is left out of the stop message.

## 0.10.3: SnapCN pieces in films
- **SnapCN pieces in films**: `motion_piece` searches SnapCN's ~145 video pieces and adds one to a film: its MIT source goes into `<film>/pieces/src`, bundled (esbuild, installed by the agent) into `pieces/<name>.js` with a clean-room Remotion stand-in driven by the film's clock, so pieces seek exactly and every renderer plays them (mount with `DripPieces.mount`). `motion_storyboard` lists SnapCN pieces that may fit each beat, and film tasks check SnapCN and the visuals library before hand-building. Tested on text-reveal, dot-bloom, count-grid and logo-assemble. Seeks now wait for images and fonts (the same time always gives the same picture); `DripVisuals.drive` adds to what the timeline drives instead of replacing it; the light field always sits behind the stage; a renderer that mismatches Chrome is skipped for that film only.

## 0.10.2: Amicro and sensory-ui
- **Amicro** (amicro.dev, MIT): 176 Motion + Tailwind micro-interactions (morphing icon buttons, magnetic and glare buttons, card spreads, 3D carousels, loaders, text reveals, mono and dither charts) in the catalogue, searchable with components_find. amicro.dev answers scripts with a Vercel bot check, so its registry is read from the GitHub repo.
- **sensory-ui** (Shadcn Labs, MIT): sound for shadcn/ui, 24 drop-in components with a `sound` prop, synthesized with Web Audio. taste.md says when a page gets sound (opt-in, small actions small sounds, never on hover or scroll).

## 0.10.1: /drip:settings without the model, and fixes from a drip-saas run
- The prompt hook catches `/drip:settings`, starts the settings page in its own background process (`drip settings --ttl 60`, which stops by itself after an hour), opens the browser and stops the prompt with the link. No model call, no tokens. `commands/settings.md` stays as the fallback for hosts without the hook.
- **page_stitch is safe to run twice**: a section App.tsx already imports or renders outside Drip's markers is left there, and a second import of one name is removed (it blanked the page with no error).
- **A blank page says so**: the fit check collects the page's uncaught errors and console errors; a page with no words and no pictures is one blocker, "the page rendered blank", with those errors. Other console errors are a warning.
- **pieces_install tidies what registry items leave**: new empty stub files are removed, a file the install emptied gets its content back, code written outside `src/` (a stray `components/` at the page root) moves under `src/` (or is removed when it's an identical copy), and empty folders go. `section:` records a piece swap for that section, so replacing a broken piece needs no new `build_prepare`.
- **Leftover tasks stay their session's**: a session's server no longer takes over a task another session left open (it made a new session's Stop hook demand checks for work it never did). Continuing one is explicit: `drip_status({ resume: true })`. A skipped task no longer shows as "active" in every prompt, nor in the session-start pointer.
- **Fit-check false alarms**: screen-reader-only text (1px clipped boxes) is never measured as "cut off"; smooth scrolling (CSS `scroll-behavior`, Lenis, Locomotive) is turned off in the measuring tab, so nothing is measured mid-scroll (a nav "covering" an h1 at a negative top).
- **Canvases that draw nothing**: every canvas below the first screen is scrolled into view and looked at once; one that stays a single flat colour (a WebGL piece that failed in Chrome, solid black) is a blocker.
- **Type scale**: pieces' own Tailwind sizes (`text-sm`, `text-[15px]`) are listed in the piece review; more than 9 text sizes on a page is "type off the scale" and blocks in the fast loop too, with the stray sizes named.
- **Dead links**: 6+ links to `href="#"` (a footer of placeholders) block; 3-5 warn, with what to do.
- **Friendlier refusals**: a vague `refs_study` shows a complete accepted study and the site's own measured numbers; `images_search` rounds a small `limit` up to 4 instead of failing, and filters 30 more watermarked stock sites; a refused `drip_skip` shows the user's latest message to quote.

## 0.10.0: commands by craft, and Drip Motion
- **Fixes from the first real film** (the Drip trailer):
  - `drip_start({ project })` keeps a task's work and Drip state in its own folder (`~/.drip/workspaces.json`, followed by the server and every hook, cleared by `drip_end`), so a film made from another repo's session never writes `.drip` there.
  - A film's critic is one review, not a gate: a REVISE no longer holds every turn open or blocks `drip_end`; its open points go to the user in the hand-off. Only a clean frame sweep on the current files holds a turn.
  - The camera is the camera: `motion_trace` fits one shared move per frame (or uses the group marked `data-camera`) and measures each element's own motion inside it; rigid groups count as one move; invisible motion is ignored. `motion_study` re-checks every candidate cut frame by frame and reports fast pushes as moves, not cuts.
  - The clipped-text check skips text nobody can see (opacity down the tree, clip-paths, masks, cropping containers).
  - The critic gets three full-size frames for judging sizes, treats in-betweens as transitions, and judges the film rather than the plan.
  - Sound cues count pixel change (an SVG path changing shape) as movement; music files get readable names and audio extensions; ShareAlike tracks rank last (syncing music makes the film an adaptation).
  - Film support files (fonts.css, data scripts) are free of the composition hold; @font-face declarations don't count as font families.
- **Commands**: `/drip:design` is now `/drip:ui` (pages, screens, components, polish); new `/drip:logo` (logos, icons, vector marks) and `/drip:motion` (films). `/drip:adapt` takes a niche, a style or a workflow; `/drip:critic` judges films and videos too.
- **Drip Motion** (`modules/motion`, skill `drip-video`, `drip_start` mode `motion`): motion-design films made in code (HTML + GSAP/CSS/canvas/three.js) and rendered locally by seeking every frame. Its own loop and gates: a studied motion reference, then a checked storyboard (`motion_storyboard`: concept, hook, motif, beats, references; slop copy is an error), before composition files; a clean `motion_frames` sweep on the current version before a turn ends; the critic once (`critic_prepare` kind `motion`) before `drip_end`. Page and logo gates don't apply, but their tools (pieces, mockups, logo_sheet) are open to a film.
- **Seeing motion, not stills**: `motion_frames` (timestamped sheets, transition strips, dense ranges; page errors, blank frames, clipped text, flicker), `motion_trace` (every element's position, size and opacity per frame from the page: a dopesheet against the beats, onion skins of each beat's spacing and arcs, flags for dead stops, linear moves, hitches, everything starting at once, one duration for all, mostly fades). The critic gets all three.
- **References, masters first**: `motion_refs` starts from `content/data/motion-masters.json` (26 studios and designers vetted by watching their work: TimeFrame, ManvsMachine, Tendril, Ordinary Folk, Oddfellows…), picked by the kind of film asked for; then Dribbble's animation category with a quality floor (video, no boosts, 40+ likes, no UI showcases) and Kisto (no AI clips, tutorials or rejected makers). 24fps.dev (indie films in code) is opt-in, for technique. A Dribbble shot URL plays its full video in `motion_study`. Earlier: plain keyword search; `motion_study` plays any video (blob-loaded, so hosts without byte ranges seek) and measures cuts, shot length and rhythm. Guides: `video/studios` (18 films from 10 studios, measured), `video/house-style` (TimeFrame's work, measured: the default look and pacing), `video/components` (SnapCN, added to the catalogue).
- **Sound, found first**: `motion_music` (licensed tracks via Openverse/Jamendo; analysis in the browser: BPM, beat grid, bars, sections, builds, drops, a chart, storyboard-to-bar offsets; Eleven Music generation only on the user's word), `motion_sound` (CC0 effects from sfx.akalan.dev incl. SFX Kit, foleykit, Kenney, Openverse; calm UI sounds by default, placed by each sound's sync point; whooshes and density flagged), `motion_voice` (ElevenLabs narration: casting from the user's voices and the Voice Library, auditions, chained recording with word timings, pace and cost checked first). `motion_export` mixes it all with the music ducked under the voice. The ElevenLabs key lives on the settings page.
- **Renderers, set up by the agent**: the first `/drip:motion` installs Kinetograph (>=0.4.0-rc.1, Apache-2.0: GPU, no browser), FrameVelo (`--no-hyperframes`), HyperFrames, and full ffmpeg/ffprobe builds (Kinetograph's own FFmpeg can't mix audio) into `~/.drip/vendor` in the background, test-renders a 2 s 720p clip with each (and Drip's own capture), keeps the fastest that works in `~/.drip/motion-renderer.json` and never asks again. `motion_export` (engine `auto`) falls back in measured order and mixes the sound on afterwards. Drafts, ranges and alpha use Drip's capture.
- **Renders must match Chrome**: `motion_export` compares four frames of every external render (Kinetograph, FrameVelo, HyperFrames) with Chrome's frames of the composition, region by region; a mismatch falls back to the next renderer, and two mismatches retire a renderer on that machine. FrameVelo is given the composition file (it wanted index.html).
- **Music made to cut to**: `motion_music` search ranks for motion-design fit (`feel: "motion"` by default: rhythmic clean electronic, synth-pop, nu-disco, future garage, chillhop and funky beats at a 100-125 BPM pulse with crisp hits; `energetic` for big launches; `ambient` only for slow atmospheric pieces; drones, solo piano, orchestral, jazz and lounge rank down), turns product words into music searches, and rules out rock, metal, club and vocal tracks.
- **UI principles in films**: `video/ui` brings Drip's UI bar into films (real content, one system, states, sizes for video, UI timings vs film timings); product films load it at start, UI beats can't be storyboarded without it, and the critic judges the UI on screen.
- **Kit**: `drip_kit` template `motion`: a HyperFrames-style composition (`data-composition-id` root, `window.__timelines["main"]`, plus `window.__drip.seek`) so every renderer plays the same file; one paused timeline, seeded `rand()`, a closed-form `spring()` ease and a scrubbing preview. Narration word timings come as `sound/voice-words.js` (compositions never fetch).

## 0.9.9: Drip Film rebuilt
- **Recording** (`modules/film/record.mjs`, `core/film.mjs`, `docs/FILM.md`): frames of the whole page as it grows, never the Vite or Next error overlay, a blank or a loading page; references, assets and pieces with thumbnails; where each agent writes (a target box per write) for the viewer's cursors; `drip_start` opens the live Film tab once per task.
- **Viewer** (`content/film-viewer`): the run as a story (the brief, references, assets and picked pieces, then the page being built with a cursor per agent), the finished card over the last frame instead of replacing it, exact seeking on click and drag, live follow, bad frames skipped, Drip's own wordmark and colours, far fewer words.
- An asset card shows the recording's thumbnail (a project file path isn't reachable from the film folder).

## 0.9.8: pieces are reviewed, not just recoloured
- Builders keep the idea that made a piece the pick and review the rest against the page: colours, radius, borders, shadows, hover and press effects, spacing, fonts, motion timing. What fits stays (byte for byte is fine); what doesn't changes ("its hover shadow doesn't fit this flat page: a border brighten instead"). They report each decision. taste.md, builder.md, the builder brief and pieces_install say so.
- `pieces_install` fingerprints the files it writes; the page check lists PIECES TO REVIEW (unchanged from the library, demo effects such as hover shadows, lifts and scales, demo colours) as notes for a decision. The 0.9.7 demo-colour blocker is now one of these notes: a piece is never blocked for its looks.

## 0.9.7: no placeholders, no pills, visuals that show at rest
- **No placeholders, ever.** Prices, plans, product data and sample outputs are written (realistic, listed as assumptions at hand-off); customers, quotes and user counts that only the world can say are left out; pictures are made or found, never empty slots. taste.md, the playbook, the builder brief and the intake say so; the page check now also blocks blank prices (`$XX`, `$—`, `$__`) and `TBD`.
- **Pieces restyled or not done**: a used piece whose files still carry 4+ demo colour classes (zinc, slate, gray, neutral, blue, indigo, violet...) is a blocker (`pieces-check.mjs`).
- **Pills, tags and badges are out**: a pill above the h1, or 3+ pill-shaped labels anywhere, blocks the page check.
- **Simplicity and abstract visuals**: taste.md prefers few striking visuals (a dotted or ASCII globe spinning, particle fields, constellations, waveforms) over busy tech demos; bentos are odd-sized grids where each cell is a visual (equal-cell grids are flagged).
- **Striking at rest, cooler on interaction**: a big canvas, video or data-visual in the first screen that is one flat colour on the untouched shot blocks (99.5%+ flat, text ignored); 98.5-99.5% warns as faint.

## 0.9.6: shipped sites on one sheet
- `refs_site` returns ONE numbered sheet for all its sites (a row per site, its first screens left to right), registered as a listing like `refs_gallery`: `L19-2` works in refs_pick, refs_view, refs_study and board_add. One image in the director's context instead of one per site, and the sites side by side to compare; the full screens stay on disk for refs_view / refs_zoom.
- `contactSheet` takes `labels` (one per tile, null for none), so a row can carry one number.

## 0.9.5: the repo reorganised
- One home for everything: `content/` holds rules, examples, data, kit and the Film viewer; the workflow module has its own folder; host packages copy `content/` (the Film viewer was missing from them).
- Shared helpers live once in `mcp/src/core` (HTML escape, slug, sha1, paths, entity decode, the local page server, the browser opener, the Chrome finder).
- Docs: one file per area; stale plans removed; release history moved here; `AGENTS.md` and `docs/ARCHITECTURE.md` describe the layout.
- No behaviour change: same tools, schemas and checks (279 tests).

## 0.9.4: stick to the references, hard
- `refs_study` needs `fits` (why this reference fits this brief) for every reference except the before shot; studies also keep layout, type, colour, the move and the picture.
- `build_prepare` refuses until EVERY section names the studied reference it follows in `from` (was: only the hero). Each builder brief carries that reference: its picture (open it first), what was measured on it, and the order to match its layout, composition, proportions, spacing, type scale and motion, changing only content and brand colours.
- `build_prepare` prints a REFERENCE MAP (section, reference, what it takes, why it fits); fast.md has the director show it to the user with the page.
- taste.md: "Stick to the references, hard" replaces "never a reference's colours or surface".

## 0.9.3
- **Effects are welcome.** The user's taste: calm but insanely clean and premium, beautiful art and cool visuals (any style, not only nature), amazing bentos, insane visualisations, blob and blur, smooth motion, cool small and big components everywhere. taste.md now has "Effects are welcome" (blur and shiny text, aurora, blobs, glow, animated borders, marquees, tilt... from the libraries) and "The real AI tells", which are about content and craft: fake content, broken craft, the empty template, untouched defaults, reflex furniture. The same change in rules/slop-tells.md, rules/ambition.md, playbook step 10, the critic's hunt list, the new-round text, slop.json (gradient-text and glass-everywhere removed; ai-gradient only flags Tailwind's untouched defaults) and the page checks (no gradient-text warning).
- **60fps.design removed**: its shots are videos, so a still poster tells a model nothing; listed in NOT_USABLE.

## 0.9.2
- **AI-mistake checks on the live page** (`core/ai-tells.mjs`, run by every fitcheck_shot and critic_prepare capture). Blockers (prefixed `broken:`, so the fast loop treats them as breakage): a button label the colour of its fill or under 3:1, a label cut off by its button, a button-styled link to `#`, a broken or stretched picture, template copy (`[price]`, Acme Corp, John Doe, `{{x}}`), body text under 3:1. Warnings: faint labels (3-4.5:1), short labels wrapping, icon buttons with no name, tiny tap targets on phones, a button that looks like the surface, Tailwind's default indigo, more than four button styles, one label on 4+ buttons, gradient text twice, everything centred, the icon-card row, a "trusted by" row of plain words, a past year in the footer, no :hover or :focus rules. Tuned against Linear, Stripe, Vercel, Notion, Framer, Raycast and Anthropic until they came back clean or with fair warnings; an old Drip page (saas-award-3) was caught with dead buttons and fake text logos.
- **Galleries by need**: nine new sources (`inspire/providers/design-galleries.mjs`): Supahero (hero), Navbar Gallery (nav), CTA Gallery (cta), Loadmo.re (mobile), Posts.design (social), 60fps (motion), Recent.design and Inspora (fresh), getdesign.ai (design-md, list only: its prompt text sits behind a paid, logged-in POST and its terms forbid redistribution, so Drip doesn't fetch it). `refs_gallery({ need })` routes to them (`ROUTES`); the fast loop's first look uses `need: "hero"`.
- **The default look** (`taste.md`, "The default look"; drip_start says so for new projects): a painted world or a field of light, a calm large headline with one italic word, one rounded action, the product rising from the hero.
- **DESIGN.md only on request**: nothing writes or asks for it during the build any more; `drip_end` offers it once, after the design is done, when the project has none.

## 0.9.1: settings page
`/drip:settings` opens a local page (`modules/gen/settings.mjs`, tool `settings_open`) instead of a chat menu: the open task (turn checks off, end it), switches (checks, critic on every page, builders, full process; written to `~/.drip/config.json`), API keys (saved to `~/.drip/keys.json`, never shown), paid kits, niche packs, and an install check. 127.0.0.1 only, random token in every URL and form. Codex and any terminal: `drip settings` (the Codex rules point at `settings_open`). `scout_prepare` and `checker_prepare` are no longer in the core tool list (still reachable through drip_search / drip_execute). `/drip:motion` is the user's own work in progress: don't add it.

## 0.9.0: cost
The anime run's 28.5M tokens were the director's context (83k at the start, 411k at the end) re-read on each of 116 calls. Cost = calls x context, so 0.9.0 cuts both:
- **Briefs in files** (`core/briefs.mjs`): `build_prepare` and `critic_prepare` write each brief to `.drip/briefs/` and return a two-line launch call. Before, a builder brief sat in the director's context twice (tool result, then the Agent call).
- **Fewer pictures, smaller**: fast loop fit checks show one small sheet per size the first time the page is seen (`fitcheck.seenAt`), numbers only after that (still recorded as the check); `refs_site` gives one 960px sheet per site instead of every screen; piece previews are 960px wide.
- **One fix list**: after 6 edits by the director since the last page check (`directorEdits`, reset by fitcheck_shot and build_prepare), the write gate asks for one list: a SendMessage to the builder that wrote the section, or one MultiEdit.
- **No scouts or checkers in the fast loop**; helpers only for long mechanical jobs; installs and downloads are tools.
- **Critic optional in the fast loop** (`gates.fastCritic`, default false): offered in the hand-off, not required by `drip_end`. A REVISE it gave still needs the user's choice.
- **Retries inside tools**: `pieces_install` retries registry timeouts twice; `fitcheck_shot` retries once when the page reloads under it.
- **All gaps at once**: `drip_status`'s NEXT lists everything missing, not the first item.
Not measured yet: re-run the anime studio prompt and compare calls, peak context and total with the 0.8.21 run (116 calls, 411k peak, 28.5M).

## 0.8.22 (from the 2026-11-25 "AI animation studio" run)
What the transcript showed (`~/.claude/projects/C--Dev-drip-lab/df2920a1-…jsonl`, 25 min, 17 builder launches, ~28.5M cache-read tokens in the main session):
- **Wrong surface.** "An AI animation studio for turning stills into anime scenes" matched no surface word, fell to "other", and "other" is treated as a landing page. Codex built the product (an editor with viewport, timeline, motion settings); Drip built a marketing page about it. Now a product named with what it does ("a <studio|workspace|generator|…> for <doing X>") is surface `app`, and `drip_start` tells the director to design the product's main screen, with "its landing page" as a question when in doubt (`guess` in `modules/workflow.mjs`).
- **False "NEW ROUND".** Every new round in that run came from task notifications (a builder's or the critic's report with "generic", "template", "boring"), never the user. They forced two extra look rounds, five blocked writes and the full 7-builder rebuild after the critic's REVISE. The critic did not ask for a redo: it listed five fixes, and the director was fixing them when the hook demanded a new round. `hooks/prompt.mjs` now reads only the user's own words (`userWords` in `hooks/transcript.mjs`).
- **The director handed the task to a new session.** Cause confirmed: the Cubism session's own reasoning quotes the memory ("my notes say Drip test sessions should start there"). The memory is corrected; nothing in Drip suggested sessions. `swarmInstructions` and `fast.md` now say the director never hands the task to another session.
- **Builders capped at 2.** `build_prepare` groups sections (one builder up to 3 sections, two beyond; nav/hero/footer, which share index.html, stay with one builder; a whole-page build is one builder). `groupSections` in `modules/swarm/index.mjs`.
- **Critic before the page was finished.** The first critic ran while the footer builder was still writing. `critic_prepare` (kind build) refuses while a builder is running.
- **Wrapper files for the piece check.** efferd's `header3` installs `header.tsx`, so "piece not on the page" fired and the director wrote re-export files. `pieces_install` now records each registry item's real file names (`task.pieceFiles`) and the check accepts them.
- **Codex shell gate.** `pre-shell.mjs` now runs for Codex's shell tool (`Bash|shell|exec_command|local_shell|shell_command|unified_exec`, string or argv commands). `hooks/codex-plugin.json` (the root plugin's hooks) is generated by `build:hosts` and checked, so it no longer drifts.

## 0.8.15 to 0.8.21
One round of questions; UX principles in `taste.md`; Spell UI; big-change asks start a new round; no UI writes from the shell; critic gets behaviour and hover frames; three written reference studies before builders; no self-pass after a critic REVISE; a page's own DESIGN.md only; claims checked against the transcript; `.drip/` state locked; named pieces must be on the page; the critic once before `drip_end`.
