# Open problems (Drip 0.14)

What shipped is in [CHANGELOG.md](../CHANGELOG.md). These are the things not yet verified or not yet built.

## Unverified
- **`${CLAUDE_PROJECT_DIR}` in the plugin's `mcpServers.env`** may not expand. The session-file fallback (`~/.drip/sessions/<sid>.json`, read by `hooks/lib.mjs`) covers it; confirm which path a real session takes.
- **Antigravity**: its tool names in hook payloads and its plugin-root variable are unverified. The adapters log the first payload; nothing is installed on the dev machine to test with.
- **React Doctor** has no documented JSON output, so `core/uilint.mjs` parses it tolerantly. Re-check when its format is documented.
- **Reel rendering** needs ffmpeg and the dev PC has none. Install `ffmpeg-static` through `drip doctor --fix` (Motion already uses it) and run the Reel and the film encode on it. The final MP4 encode and the sound mix are still untested on a machine with ffmpeg.

## Watch
- **The Book gate** is new, and every gate so far got dodged by the cheapest call that satisfies it. The validator checks content (studied refs, refuse matches, idea words) and the critic checks the result; read real runs for dodges.
- **Muse entries** name real designers. Guides describe principles in our own words and link to their work; keep it that way (`study, never trace`).
- **Hidden tools**: the core list is capped (`gates.test.mjs`). Tools served prompts name but the core list lacks (for example `refs_zoom`, `refs_pick`, `refs_tag`, `palette_generate`, `fitcheck_compare`) are reached through `drip_search` / `drip_execute`; promote one to `CORE` when agents keep failing to find it.

## Motion
- `motion-masters.json` is thin for logo animation (1 master) and only 3 masters have Dribbble handles.
- The cut detector in `motion_study` counts a fast continuous zoom or a blur as many cuts and misses wipes and dissolves.
- Music analysis is signal-based: good on electronic and pop pulses, weaker on rubato or ambient tracks.
- Not built: point tracking on reference videos, Whisper timing of reference voice-overs, pronunciation dictionaries, two-voice dialogue, a Suno path (no public API).

## Hosts
- **Codex** installs through the direct installer (`~/.codex/config.toml` pointing at `%LOCALAPPDATA%\Drip`), not a plugin. Codex's real shell tool name in hook payloads is unverified (the matcher covers the known names); `claims.mjs`, `agent-start.mjs` and `film.mjs` are not wired for it.

## Release checks still to run (0.14.0)
End-to-end runs in fresh folders: a landing page, one revision round (check the Reel), `/drip:art`, `/drip:logo`, `/drip:motion`, and a plain non-Drip session that must show zero Drip output.
