# Product shots: frames, crops and satellites

Decide the frame before building the screen. Layout names and sizes: main productshots guide.

## The framing rules

1. **One hero object,** at most one or two satellites that carry the point (a receipt, phone, detail card, notification).
3. **Crop 10 to 40% of the hero off the stage.** The window or phone fills at least two thirds of the stage width and runs off an edge.
4. **Crop only filler.** The payoff, the action, what the cursor touches and every real word stay whole. A list, diff or terminal may lose one line at a bled bottom edge. A placeholder button the crop would slice is removed.
5. **The stage masks everything** (`overflow: hidden`) with the page's media radius.
6. **One gutter:** the hero's inset from the stage edge. Every other edge distance matches it or clearly exceeds it; crossing an edge by under 24px is a mistake.
7. **Satellites straddle the hero's edge, about half outside,** over chrome or margin, never content. One that sits fully outside is tied back with a 1px leader ending in a small dot.
8. **Two satellites are two kinds** (a card and a notification), never two same-width cards on one edge.
9. **Anchored UI is not a satellite:** a popover, menu or toast sits where the product would put it, and stays in frame with a gutter on every frame of an animation.
10. **A window keeps its shape:** whole, 1.25:1 or wider; bled, what shows is at least square. Fix by crop or layout, never by squashing.
11. **No dead corners** at rest or anywhere in a loop: empty corners and voids under a short list read unfinished.
12. **Start flat and frontal;** depth from shadow, z-order, scale. Fades only for tracks, stacks, charts and one window foot, with a mask; never the focal content.

## Frames

- **Browser window:** only when the browser matters. Bar ~38 to 44px; macOS traffic lights (12px circles, 8px apart, 12 to 16px from left); centred URL pill at 40 to 50% width, domain only; no fake tab strip unless tabs are the story. Bar one step off the window surface with a 1px hairline under it.
- **Desktop app:** the app's real chrome: macOS title bar (~38px) or unified toolbar (~52px); Windows min/max/close at right. Sidebars run full height. Real structure in quiet greys, real words on the story only.
- **Phone:** real proportions (~19.5:9), corner radius, status bar, island or notch, home indicator, from a kit or platform resources, never a shrunken clock. Nothing under the island. Lit from the first frame. Satellite: 40% or more of the window's visible width and 220px+ wide. In a ~400px slot: crop it, a gutter from one edge, off the other, screen 1:1; never a whole tiny phone. Background: lock screen for notification stories, the app for app stories.
- **Notification:** iOS banner with the app's real icon (~38pt), name and time on one line, one bold title over one or two lines, full width minus ~8pt margins, true scale with the phone (never enlarged). Android: Material anatomy. Desktop: the OS notification at real size and corner.
- **Terminal:** one monospace face ~13px, line-height ~1.5, 12 to 16px padding, muted prompt; the command typed, then output; colour only for status (plus one accent for paths); spinners and ticks swap in place.
- **Chat thread:** platform conventions (sent in the accent on the right, received grey on the left, real composer). Open on a real message.
- **Code:** one theme's real syntax colours, 13 to 14px mono, muted line numbers, one highlighted range, about 15 visible lines at most.

## Satellites

| Satellite | Size | Placement |
|---|---|---|
| Detail card (receipt, record, comment) | 30 to 45% of the hero's visible width | Straddling a side over margin or sidebar |
| Phone | 40% or more of the window's visible width | Straddling the right edge, a third outside |
| Notification / toast | True size | Where the system puts it |

Satellites use a tighter shadow than the hero, on the visible shape, never a wrapper; they never cover the hero's settings, trigger or payoff.

## Annotations

Only when a line removes ambiguity. **Leader:** 1px quiet ink ending 4 to 6px short of the object in a 4px dot; never through another surface. **Connector:** drawn on over ~1s; solid for a request, dashed for the reply; a small label (`POST`, `200 OK`).

## Compact (phone column) versions

Every shot that can land in a phone column ships a second composition at ~358px: crop closer, drop or stack the satellite, keep action and payoff whole, type at native size. Switch by container width.

## Building the stage (React + Tailwind v4)

```tsx
<figure role="img" aria-label="Invoice list with March invoice selected and its payment detail open"
  className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-surface-2">
  <div aria-hidden className="absolute left-[10%] top-[10%] w-[115%] rounded-xl bg-surface shadow-hero ring-1 ring-black/5">
    {/* window chrome + screen */}
  </div>
  <div aria-hidden className="absolute bottom-[12%] left-[4%] w-[38%] rounded-lg bg-surface shadow-satellite" />
</figure>
```

## Check

- [ ] Every bleed is a deliberate crop; nothing with words, action or payoff cut.
- [ ] Satellites straddle the hero and differ in kind; one gutter, no near-tangents or dead corners.
- [ ] Real device geometry; a compact version reads at 358px.
