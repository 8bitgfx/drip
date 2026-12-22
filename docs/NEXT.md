# Open problems (Drip 2.0)

What shipped is in [CHANGELOG.md](../CHANGELOG.md). These are the things not yet verified or not yet built.

## Unverified
- **`${CLAUDE_PROJECT_DIR}` in the plugin's `mcpServers.env`** may not expand. The session-file fallback (`~/.drip/sessions/<sid>.json`) covers it; confirm which path a real session takes.
- **Antigravity**: its plugin-root variable is unverified; nothing is installed on the dev machine to test with.
- **React Doctor** has no documented JSON output, so `core/uilint.mjs` parses it tolerantly. Re-check when its format is documented.
- **Film encoding** (`/drip:motion`) needs ffmpeg (`drip doctor --fix` installs `ffmpeg-static`). The final MP4 encode and the sound mix are untested on a machine without it.

## Watch
- **The lighter defaults** are new. Read real runs: is the result still good without the gates, and does a small request stay small? Fix a weak result with better advice in a tool's answer before adding a step.
- **Muse entries** name real designers. Guides describe principles in our own words and link to their work; keep it that way (`study, never trace`).
- **Hidden tools**: the core list is capped (`gates.test.mjs`). Tools served prompts name but the core list lacks (for example `refs_zoom`, `refs_pick`, `refs_tag`, `palette_generate`, `fitcheck_compare`) are reached through `drip_search` / `drip_execute`; promote one to `CORE` when agents keep failing to find it.

## Motion
- `motion-masters.json` is thin for logo animation (1 master) and only 3 masters have Dribbble handles.
- The cut detector in `motion_study` counts a fast continuous zoom or a blur as many cuts and misses wipes and dissolves.
- Music analysis is signal-based: good on electronic and pop pulses, weaker on rubato or ambient tracks.
- Not built: point tracking on reference videos, Whisper timing of reference voice-overs, pronunciation dictionaries, two-voice dialogue, a Suno path (no public API).

## Hosts
- **Codex** installs through the direct installer (`~/.codex/config.toml` pointing at `%LOCALAPPDATA%\Drip`), not a plugin.

## Release checks still to run (2.2.0)
End-to-end runs in fresh folders: a landing page, a screen inside an existing app, one revision round, `/drip:art`, `/drip:logo`, `/drip:motion`, `/drip:cinetic-studio`, and a plain non-Drip session that must show zero Drip output.
