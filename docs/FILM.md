# Drip Film (the Drip Reel): what it records

Drip Film records the story of a task: the references looked at, the pictures made and the pieces picked before building, then every agent at work, where on the page each write landed, and frames of the whole page as it grew. The viewer (`content/film-viewer/`, the Drip Reel) reads one file, `film.json`; this page is its format. A revision is a chapter of its own, each changed section is shown once, and the viewer's **Download MP4** saves the story as a 1920x1080 video. How the parts fit: [ARCHITECTURE.md](ARCHITECTURE.md#drip-film-watch-the-swarm-build).

**Changes to the event list agreed with the viewer (film-recording branch):** none removed or renamed in the agreed list. Additions on top of it: `ref`, `piece` and `asset` events carry `from` / `picked` / `studied` / `assetKind` (the agreed `asset {kind}` is `assetKind`, because every event's `kind` is its type); `write.target` also carries `frame` (the frame its box was measured on) and frames carry `scale`; every event keeps `t`, `agent` and `summary`. The agent events are `start` and `stop` (formerly `note` "launched…" and `end`).

## Files

Everything lives in `.drip/film/<task id>/`:

| File | Written by | What |
|---|---|---|
| `events.jsonl` | hooks and the server | One JSON line per event, append-only (no locks) |
| `frames/0001.jpg…` | the recorder (`modules/film/index.mjs`) | The whole page, top to bottom, 720 px wide (half of 1440) |
| `frames.json` | the recorder | The frames' index, with each frame's sections, hashes, change areas and animated rows |
| `render.log`, `reel.mp4` | `modules/film/render.mjs` | ffmpeg's log and the rendered reel (a copy goes to Downloads) |
| `targets.json` | the recorder | Where each write landed, keyed `<t>\|<file>` |
| `skipped.json` | the recorder | How many frames were skipped, by reason (`error overlay`, `still loading`, `blank`) |
| `recorder.json` | the recorder | Which server records this task (pid, last renewed) |
| `thumbs/` | `modules/film/record.mjs` | Small pictures (≤ 480 px; WebP/SVG copied as they are when small) for refs, assets and pieces |
| `film.json` | `buildFilm` (`core/film.mjs`) | The one file the viewer reads, rebuilt whenever one of the above changes |
| `index.html`, `viewer.js`… | `drip_film`, `drip_start`, `drip_end` | The viewer, copied next to film.json |

All paths in `film.json` (`image`, `file` of a frame) are relative to that folder, except a reference's `image` when no thumbnail could be made: then it is the remote URL.

## film.json

```jsonc
{
  "version": 2,
  "task": { "id", "title", "startedAt", "endedAt": null | iso, "page": "<page folder>", "url": "<the page's URL>" },
  "rounds": [{ "n": 1, "label": "", "startMs", "endMs", "frames": [first, last] | null }],
  "agents": [{ "id": "main" | "<agent_id>", "type": "director|builder|helper|scout|checker|critic", "model", "label", "job", "piece"?, "startedAt", "endedAt", "status": "working|done" }],
  "events": [ /* in time order, below */ ],
  "frames": [{ "t", "at", "file", "image", "width", "height", "scale", "pageHeight", "url", "caption", "agents": ["<ids working then>"], "round": 1, "sections"?: [{ "id", "y", "h" }], "diff"?: [{ "id", "status": "added|removed|changed|moved|same", "area", "y", "h" }], "mask"?: [[y0, y1]] }]
}
```

Every event has `t` (ISO time), `agent` (who did it: an agent `id`, `main` for the director), `kind` and `summary` (one line for a feed). By kind:

| kind | Fields | When |
|---|---|---|
| `start` | `id`, `type`, `label` (`agent` is `main`, who launched it) | A subagent starts (Agent tool) |
| `stop` | `id`, `type`, `label` | It finishes (SubagentStop) |
| `ref` | `title`, `url`, `image`, `from` (`refs_site` \| `refs_gallery` \| `refs_study`), `studied`? + `take`? | A reference looked at: each site of `refs_site`, the first six of a `refs_gallery` listing, each reference studied |
| `asset` | `file` (project path), `assetKind` (`photo` \| `generated` \| `art` \| `mockup`), `src` (where it came from: URL, prompt, screen), `image` | A picture saved (`images_save`) or made (`gen_image`, `art_generate`, `mockup_render`) |
| `piece` | `name`, `url`, `image`, `picked`? | A piece previewed (`pieces_preview`, with its own screenshot) or picked (`pieces_install`, `picked: true`, showing the picture it was previewed with) |
| `write` | `file`, `tool`, `hints`?, `changes`?: `{ added, removed, rewrite }`, `target`?: `{ selector, x, y, w, h, frame }` | A UI file written by the director or a builder. `hints` and `changes` come from the post-write hook and describe the changed lines only (`rewrite`: more than 60% of the lines changed). `target` is the element it changed, its box in the pixels of `frame` (already scaled), when it could be found; the viewer uses it only on that very frame |
| `round` | `n`, `label`, `ms` | The user's next request (the prompt hook): the start of round `n`. Round 1 is the initial build and starts with the task |
| `frame` | `at`, `image`, `url`, `width`, `height`, `scale` | A frame was kept (bad frames are never written) |
| `done` | `at` | The task ended |
| `tool`, `stitch`, `install`, `shot`, `note` | `tool` | Any other Drip tool call (the feed) |

`ref`, `asset` and `piece` are logged by the server, which can't tell which agent called; the hook logs the same call with its `agent_id`, and `buildFilm` gives the event to the agent whose call of the same tool is nearest in time (within two minutes). Other hosts (no hooks): `main`.

## Rounds

`rounds` come from the `round` events. Without them (old films, hosts without hooks) a new round starts after 3 minutes with no writes once at least one frame exists; its label is empty and the viewer calls it "Revision n". A round's `frames` are the first and last indexes into `frames`. Within a round, a frame that went backwards (fewer of its sections equal the round's final frame's than the frame before it: a half-written edit) is dropped from film.json (the file stays in `frames/`); the round's first and final frames always stay.

## Frames

The recorder (`tick`, every 5 s while the MCP server runs) takes a frame of `task.filmUrl` (set by `drip_serve` and the first `fitcheck_shot`) when the page changed (a write or a stitch) since the last frame, **once nothing has been written for 8 s** (a half-built page is never a frame) and at most every 12 s. Each frame:

- opens the page at 1440x900, waits for the network to go quiet, scrolls through once (lazy pictures, scroll reveals), back to the top;
- is **skipped** when the page shows the Vite error overlay (`vite-error-overlay`) or Next's error dialog (inside `nextjs-portal`), is still loading (document not complete, an empty `#root`/`#__next`, a lone "Loading"), or is blank (one colour covers ≥ 98.5 % of it, or no text and no pictures). A skipped frame is tried again 8 s later;
- is **dropped** when it is byte-identical to the last frame, or when it is not different enough: the page is shot twice 400 ms apart, rows that differ between the two are animated (a marquee, a ticker) and masked (`mask`; the viewer's `changeBand` ignores them too), and the frame is kept only if more than 2% of the unmasked area changed by more than 8 grey levels (the closing frame at `drip_end` skips that test);
- carries the page's **sections**: the top-level `[data-section]`, `header`, `nav`, `main > *`, `section` and `footer`, each with an `id` (`data-section`, else `id`, else `<tag>-<nth>`), its place, a hash of its text and pictures and a 16x16 average hash of its band of the screenshot. Consecutive frames are diffed by section into `added | removed | changed | moved | same` (`changed` = the text differs or more than 6 of 256 hash bits do; `area` = the share of the section's pixels that changed, on 64-px-wide grey copies) in `diff`;
- is the whole page (up to 14,000 CSS px) at half scale: 720 px wide, so sections appear as builders add them.

Only one server records a task: several Drip servers can run on one project (two sessions, an IDE and the CLI), so the recorder claims the task in `recorder.json` and renews it every tick; another server takes frames only after the claim is 30 s old. (Servers from 0.9.7 and earlier don't know the claim and still shoot their own 1440x900 frames until they are updated.)

## Write targets

The post-write hook gives each write `hints`, taken from the changed lines only: the `id` and `data-section` values it writes, its file name (`PricingTable.tsx` → `pricing-table`, `footer-3.tsx` → `footer-3`, `footer`), its landmark tags (`header`, `nav`, `footer`), and for a generic file (`App.tsx`, `index.html`) the sections it renders (`<Pricing />` → `pricing`). At the next frame the recorder looks for each pending write's element (`[data-section]`, `#id`, a landmark, a section whose id or class names it; the hint that names the page most exactly wins over a landmark tag) and stores its selector and box at the frame's scale. A write not found is looked for in up to three frames, then left without a target.

## How the Reel tells it

A pure function of the story time (`content/film-viewer/model.js`).

- **Round 1**: references wall, pieces and assets wall, then the build. **Each later round** is a chapter: a title card `Revision n: <label>` (1.2 s), that round's own new references (at most 4, or none), then its beats. A later round's references and pieces never join the opening walls (its pieces and assets are not shown).
- **Beats, not writes**: for each frame, one beat per `added`, `changed` or `removed` section, top to bottom, 1.2 to 1.8 s each. The camera goes to the section once and the new frame is revealed only in that section's band (a wipe in the direction the cursor goes; a removed section fades out; a rewrite dissolves old into new and shows as one "rebuilt" beat, never as typing). Only the film's very first frame fades in whole. `moved` and small changes are an outline pulse, with no camera move.
- **Writes** belong to the frame they produce (`previous frame <= write < this frame`) and are merged per agent and section. A write is placed by its box *measured on that frame* (a box from another frame is refused), else by a hint that names the section. A write that changes no visible section is only a line in the side log.
- **Cursors**: an agent's cursor (with its name) appears only for an `added` section, or a `changed` one with `area >= 15%`, that has a write from that agent.
- **Length**: at most 45 s for round 1 and 15 s per revision (the closing tour of the finished page is on top). Over that, beats shorten to 0.8 s, then the smallest `changed` beats become outline-only.
- **Live**: the story is rebuilt only when the frames, the rounds, the references, pieces and assets or the agents change; the newest frame is held back until it is measured; the playhead keeps its place; playback follows the head by itself while the playhead is within 4 s of the end. There is no Live button, only a `live` dot next to the title.

## Download MP4

The header's **Download MP4** (enabled with at least one frame, live or not) calls `POST /render` on the film server (`modules/film/server.mjs`: the film's folder on 127.0.0.1; the viewer link carries a token, `?k=`, which `/render` and `/open-folder` require together with a same-origin request). The server steps the viewer's hidden `?render=1` mode (the window crop at the camera position, cursors and title cards composited in the page, exactly 1920x1080) frame by frame through the shared Chrome at 30 fps (`modules/film/render.mjs`, the same seek-and-shoot as Drip Motion's capture: `window.__drip.seek(t)`), holds the finished card for 2.5 s and encodes the PNGs with `ffmpeg -r 30 -pix_fmt yuv420p -c:v libx264 -crf 20`. ffmpeg is the one Drip's setup installed (ffmpeg-static; `DRIP_FFMPEG` overrides), else `ffmpeg` on PATH. The result is `<Downloads>/drip-reel-<page>-<yyyymmdd-hhmm>.mp4` (the user's Downloads folder when it exists, else `.drip/film/<id>/reel.mp4`; `config.film.saveToDownloads: false` keeps it in the film's folder). The viewer shows `rendering 42%`, then `Saved to Downloads/drip-reel-....mp4` with a **Show in folder** link. Without ffmpeg (or without the server) the button falls back to the old tab recorder (`getDisplayMedia`) with a note. ffmpeg's stderr goes to `render.log`.

Agents: `drip_film({ render: true })` renders now and returns the path.

## The live film

`drip_start` (design and board tasks) builds the film, copies the viewer next to it, serves the folder on localhost and opens it in the user's browser once per task (`task.filmOpened`); the reply carries the link. The viewer polls `film.json`, so the live view follows the task. Never in tests (`NODE_TEST_CONTEXT`) or CI; `DRIP_FILM_OPEN=0` turns it off. `drip_film` gives the link again; `drip_end` takes a last frame, closes the film, opens the reel and renders the MP4 through the same `/render` path (it waits up to 90 s for it, then carries on and the render finishes in the background; the reply names the path). Turn the film off per task with `task.film = false`.
