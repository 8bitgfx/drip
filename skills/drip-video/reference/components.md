# Video components: SnapCN and friends

SnapCN is the registry made for video. Its pieces are **Remotion** components, not DOM components: ported, not dropped in.

## What it is

- shadcn-style registry: `https://snapcn.dev/r/registry.json` (147 items), each at `https://snapcn.dev/r/<name>.json` with source inline. Install: `npx shadcn@latest add @snapcn/<name>`.
- Runtime Remotion: components read `useCurrentFrame()` and `useVideoConfig()`; most import the shared `snap-cn-ui` item (theme, fonts, timeline helpers). Lengths in frames at 30 fps (a few 24 or 60).
- Licence: free components MIT (Copyright 2026 Sri Nath). Pro (templates, MCP) is paid and not redistributable; do not use the MCP. Remotion has its own company licence terms: check before commercial work.

## Which piece for which beat

| Beat | Reach for |
|---|---|
| Hook (0-2 s) | slam-type, hello-zoom, punch-lines, pain-point, spark-question, hero-launch |
| Product demo | laptop-frame, phone-frame, cursor-track, click-type, button-press, screen-recording, capture-reveal, terminal-simulator |
| AI-product demo | prompt-send, answer-stream, answer-highlight, agent-steps, task-stream, agent-result |
| Kinetic type | text-reveal, word-wheel, word-flip, text-rewrite, type-morph, text-swell, word-gather |
| Data counters | count-grid, tally-rise, ticker-climb, metric-morph, hex-tally, vault-count, follower-rush |
| Proof | comment-storm, channel-thread, proof-line |
| Transition (one style per film) | dot-bloom, dot-dissolve, pixel-peak, focus-pull, column-cut |
| End card (calm lockup, then silence) | wordmark-cut, bloom-lockup, cut-lockup, logo-assemble, thank-you-swarm, flood-outro |

## Using a piece: motion_piece

`motion_piece({ action: "search", query })` finds pieces by what a beat needs. `motion_piece({ action: "add", name })` fetches the piece and SnapCN's helpers into `<film>/pieces/src/<name>` (MIT, credited in `pieces/LICENCES.md`) and bundles it into `<film>/pieces/<name>.js`. Remotion is replaced by Drip's clean-room stand-in (current frame, video size, interpolate, Easing, spring, AbsoluteFill, Sequence, Img, Google Fonts) driven by the film's clock, so every seek renders the exact frame. 

```html
<script src="pieces/text-reveal.js"></script>
<script>
  const reveal = DripPieces.mount("text-reveal", stage, { start: 0.4, duration: 3.2, props: { text: "Films made in code.", fontSize: 120, mode: "dark" } });
  DripVisuals.drive(tl, [reveal]);
</script>
```

- **Restyle through props:** text, colours, `theme` tokens, `mode: "dark"` on a dark ground, `fontFamily`. A piece in its demo look reads as a template; never ship its sample copy ("Meet Acme Billing").
- **Layer it:** pieces paint their theme's background; pass the film's ground via `theme` (or a transparent `background`) over other layers.
- **Own length:** many pieces have a set frame count (dot-bloom is 30 frames) then hold; read the exported `*_FRAMES` constants.
- **Check it:** `motion_frames` the beat; the same time twice gives the same picture. The Chrome check in `motion_export` catches a wrong renderer (FrameVelo and Kinetograph missed parts of SnapCN pieces; use Drip's Chrome capture).


## Design defaults

- Tokens first: palette, one or two fonts, canvas size set once via a theme; stagger and settle are props, so tune rather than stack a second effect.

## Finding more pieces

- `components_find` with kind words ("kinetic type", "captions", "device frame", "counter", "logo reveal", "cursor").
- Magic UI, React Bits and Motion Primitives use the browser clock (springs, `useInView`, rAF): take only their maths and layout, re-time on `tl`. A piece that needs real time cannot seek and stays out. One registry's look per film.
