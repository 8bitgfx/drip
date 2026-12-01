# README visuals: heroes, GIFs, light/dark, diagrams and rendered text

Visuals show in a column ~830px wide on desktop, full width on a phone, on white or near-black, through GitHub's image proxy, with no CSS and no webfonts.

## Pick the hero

| Project | Best | Second | Never |
|---|---|---|---|
| App with a UI | cropped screenshot of the main screen working | GIF of 8 s or less | laptop mockup, logo alone |
| CLI | rendered terminal: one real command and output | 8 s GIF | whole terminal window with a desktop behind |
| Library | code beside what it produces | code block + output block | abstract banner |
| Plugin / pipeline | `flowchart TD`, real names | screenshot inside the host app | stock "AI" art |

Capturing and staging: `drip_guide productshots`.

## Size and sharpness
- Export at **2x**: an 830px hero is a 1660px PNG with `width="830"`. UI text under ~11px when shown means crop tighter.
- PNG for UI and text; JPG (~85) only for photos; each under ~1 MB. `alt` says what it shows, not "screenshot".

## Light and dark
A light screenshot on dark is a glaring box; a transparent PNG with black text vanishes.

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-dark.png">
  <img alt="The editor with a live preview" src="docs/readme/hero-light.png" width="830">
</picture>
```

Capture both themes when the product has both; otherwise give the image a framed ground (rounded card, 1px border, padding) that suits both. Transparent logos and diagrams need a dark variant with light ink. Check the rendered page, not your editor.

## GIFs and video

| Rule | Value |
|---|---|
| Length | 8 s or less, one action, loops cleanly |
| Crop | the changing region plus context |
| Size | 5 MB or less; 15-20 fps |
| First frame | the payoff or a readable still |

Record at 2x, crop, cut frames and palette (gifski or ffmpeg palettegen/paletteuse). Longer demos: an MP4 attached through GitHub's web editor plays inline; link anything over 30 s.

## Mermaid

````markdown
```mermaid
flowchart TD
  A[/drip:ui/] --> B[Intake] --> C[Study references]
  C --> D{Critic ranks}
  D -->|PASS| E[Build]
  D -->|REJECT| C
```
````

**`flowchart TD`, always:** `LR` lays nodes in one row and GitHub scales it into tiny boxes. 5-12 nodes, labels of 1-5 words, real names, one diagram per idea.

## Text inside images
An SVG served in an `<img>` through the proxy cannot fetch fonts, so a banner in the brand face falls back to a default serif.

| Need | Do |
|---|---|
| Banner or social card in the brand face | Render to PNG at 2x (headless screenshot of an HTML page that loads the font) |
| Crisp SVG logo or wordmark | Outline the text |
| Text that must be searchable or translated | Keep it in Markdown |

## The social preview
**1280×640 PNG** (min 640×320), under 1 MB, safe area away from the edges; name, one-liner and a crop of the hero, readable at 400px wide. **Upload is manual:** Settings → General → Social preview → Edit; no API. Give the user the file path and those steps.

## Checking
1. Push a branch; open the README on github.com.
2. `fitcheck_shot` at desktop and phone, then with `dark: true`.
3. Look for unreadable crops, white boxes on dark, invisible logos, fallback fonts, `LR` diagrams, GIFs starting on a blank frame.
4. Then the critic: `critic_prepare({ kind: "any", targets: ["<branch README URL>"] })`, `drip:critic`, `critic_record`.

## Sources
Drip's own work from GitHub's documented `<picture>`, mermaid and social-preview support; capture craft shared with `drip_guide productshots`.
