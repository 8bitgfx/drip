# Polish: surfaces

"Feels cheap" usually lives here. Fix it as a system: a radius scale, an elevation scale, a hairline rule, an image rule.

## Radius

Pick a base and derive the rest.

| Personality | Cards | Controls | Small |
|---|---|---|---|
| Sharp, technical, editorial | 4-6px | 4px | 2px |
| Neutral product | 10-12px | 8px | 6px |
| Soft, consumer | 16-20px | 12px | 8px |
| Pill system | 24px+ | full | full |

**Nesting: outer = inner + padding** (8+4=12, 8+8=16, 12+8=20). Inner = outer - padding, floor 0; `craft/concentric` (warn) fires when a rounded child is more than 4px off (outer 24, padding 8: inner 16, not 24).

- Applies at 24px padding or less; beyond that each layer takes its own step. Inner never larger than outer.
- An image flush to the card edge takes the card's radius on the touching corners (or `overflow: hidden`). Menus: 12px panel with 4px padding means 8px items.

```css
.panel { --r: 20px; --p: 12px; border-radius: var(--r); padding: var(--p); }
.panel > .row { border-radius: max(0px, calc(var(--r) - var(--p))); }
```

**Continuous corners** look machined; visible above 12px radius. `@supports (corner-shape: squircle) { .surface { corner-shape: squircle; border-radius: 34px; } }` over a 28px fallback. One corner style per system.

## Materials

A translucent blurring surface suits **chrome** floating over content (top bar, tab bar, sheet, popover, sidebar), never content cards.

```css
.bar { background: oklch(0.98 0.005 255 / 0.72);
  -webkit-backdrop-filter: blur(20px) saturate(1.6); backdrop-filter: blur(20px) saturate(1.6);
  box-shadow: 0 1px 0 oklch(0 0 0 / 0.08); }
@supports not (backdrop-filter: blur(1px)) { .bar { background: oklch(0.98 0.005 255); } }
```

Blur 16-24px, tint alpha 0.6-0.8, saturate 1.4-1.8; dark: tint `oklch(0.2 0.006 255 / 0.7)`, hairline `oklch(1 0 0 / 0.08)`. Text passes 4.5:1 against the worst content beneath. One material layer in view; no `backdrop-filter` on large animated areas. **Bad** every card translucent over a gradient.

## Elevation

Borders are structure; shadows are height. Choose one per surface.

```css
:root {
  --shadow-1: 0 0 0 1px oklch(0 0 0 / .06), 0 1px 2px -1px oklch(0 0 0 / .06), 0 2px 4px 0 oklch(0 0 0 / .04);   /* cards */
  --shadow-1-hover: 0 0 0 1px oklch(0 0 0 / .08), 0 1px 2px -1px oklch(0 0 0 / .08), 0 2px 4px 0 oklch(0 0 0 / .06);
  --shadow-2: 0 0 0 1px oklch(0 0 0 / .06), 0 4px 8px -2px oklch(0 0 0 / .08), 0 12px 24px -4px oklch(0 0 0 / .08); /* menus */
  --shadow-3: 0 0 0 1px oklch(0 0 0 / .06), 0 8px 16px -4px oklch(0 0 0 / .1), 0 24px 48px -8px oklch(0 0 0 / .14); /* dialogs */
}
```

- Every level starts with a 1px ring (transparent black). Higher levels: larger blur and offset. All offsets point down.
- Shadow colour is neutral black at low alpha, or ink-tinted for warm systems; never grey hex. No coloured glow under buttons, no `shadow-2xl` on cards.
- Hover on raised cards: step to `--shadow-1-hover` (150ms) or lift an inner layer 1-2px; don't animate a big shadow per frame (`drip_guide interaction/performance`).

**Dark mode.** Shadows vanish; height is lighter surfaces plus a white hairline.

```css
:root[data-theme="dark"] {
  --surface-0: oklch(0.17 0.005 260); --surface-1: oklch(0.21 0.005 260); /* page, card */
  --surface-2: oklch(0.25 0.006 260); --surface-3: oklch(0.28 0.006 260); /* popover, dialog */
  --shadow-1: 0 0 0 1px oklch(1 0 0 / .08);  --shadow-1-hover: 0 0 0 1px oklch(1 0 0 / .13);
  --shadow-2: 0 0 0 1px oklch(1 0 0 / .08), 0 8px 24px oklch(0 0 0 / .4);
  --shadow-3: 0 0 0 1px oklch(1 0 0 / .1), 0 16px 48px oklch(0 0 0 / .5);
}
```

Each level up is 3-4% lighter in OKLCH; no `#000` page under pure white text (surfaces 15-20% lightness, text 92-95%); an inset top highlight (`inset 0 1px 0 oklch(1 0 0 / 0.05)`) on one level only.

Borders: dividers, table cells, partitioning panels, input boundaries (3:1), selected and focus (2px). Shadows: cards above the page, outline buttons, menus, popovers, dialogs, anything over images.

## Hairlines, images, fills

- Hairline: ink at alpha (`--line`, 8-12% light, 8-12% white dark), 1px. If 24px of whitespace groups it, the divider is noise.
- Image outline: `img, video, .media { outline: 1px solid oklch(0 0 0 / 0.1); outline-offset: -1px; }`, `oklch(1 0 0 / 0.1)` in dark. Pure black and white only. Skip full-bleed heroes and transparent illustrations.
- Fills: tokens only; a 2-4% lightness step between page and card, or a ring, not both plus a border. Hover and selected tints are ink or accent at 4-8% and 10-14% alpha. Gradients only if the direction asked: one, large, low contrast, with grain (`gradient_mesh`).
- The focus ring is part of the surface language: same width, colour, offset everywhere.

## Sources

*Make Interfaces Feel Better* (MIT); Impeccable (Apache-2.0); Taste Skill (MIT). Token structure: `drip_guide color`, `drip_guide system`.
