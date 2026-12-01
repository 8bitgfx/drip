# Type scales

Scales per surface with line-height and tracking per step. Pick the surface, keep 5-7 steps, write them as tokens. Values assume a 16px root.

| Surface | Scale | Why |
|---|---|---|
| Landing, marketing | 1.25 (calm) or 1.333 (dramatic), fluid display | Headline/body contrast sells the hierarchy |
| App UI, dashboard, tools | 1.125-1.2, fixed rem | Many close roles; big jumps are noise |
| Docs, blog | 1.2-1.25, body 17-18px | Reading first |
| Mobile app | Platform styles (iOS 17pt body, Android 16sp) | System rhythm, Dynamic Type |

## Marketing (1.25, base 16)

| Role | px | Line-height | Tracking | Weight |
|---|---|---|---|---|
| Small / caption | 14 | 1.45 | +0.005em | 400 |
| Body | 16 (17-18 on long pages) | 1.6 | 0 | 400 |
| Lead | 20 | 1.45 | -0.005em | 400 |
| Title (h3) | 25 | 1.3 | -0.01em | 500-600 |
| Section head (h2) | fluid 30 to 49 | 1.15 | -0.02em | 500-600 |
| Display (h1) | fluid 40 to 76 | 1.05 | -0.03em | 400-600 |

The kit's `--t-display` is `clamp(2.5rem, 1.4rem + 3.9vw, 4.5rem)` (40 to 72; `kit/base.css`). Dramatic (1.333, type-led heroes with headlines under ~20 characters): title 28, h2 38 to 50 at 1.12, display 48 to 90 at 1.0 / -0.035em, single-word poster 120-160 at 0.92-0.98 / -0.04em.

## Product UI (fixed rem, ~1.15)

| Role | px | Line-height | Tracking | Weight |
|---|---|---|---|---|
| Caption / meta | 12 | 1.4 | +0.01em | 400-500 |
| Small / dense cell | 13 | 1.45 | 0 | 400 |
| Body / UI text | 14 (16 comfortable, 1.5) | 1.45 | 0 | 400 |
| Section title | 18 | 1.4 | -0.005em | 600 |
| Page title | 24 | 1.25 | -0.015em | 600 |
| Big number (stat) | 30 | 1.1 | -0.02em | 500-600 |

Choose 14px or 16px as UI body, not both: 14 for dense desktop tools, 16 for forms, consumer apps, phones. No fluid type in product UI; snap line-heights to the 4px grid.

## Reading (docs, articles)

| Role | px | Line-height | Notes |
|---|---|---|---|
| Body | 17-18 | 1.65-1.75 | measure 60-72ch |
| h3 | 20 | 1.35 | 1.5em above, 0.5em below |
| h2 | 26 | 1.25 | 2em above, 0.6em below |
| h1 | 34-40 | 1.15 | once per page |
| Code inline / block | 0.9em / 14-15 | inherit / 1.6 | mono, tinted background, 2-4px radius |

## Fluid type with `clamp()`

`slope = (max - min) / (1440 - 375)`; `intercept = min - slope * 375`; `clamp(min_rem, intercept_rem + slope*100 vw, max_rem)`.

| From to (px), 375 to 1440 | CSS |
|---|---|
| 30 to 49 (h2) | `clamp(1.875rem, 1.457rem + 1.78vw, 3.0625rem)` |
| 40 to 76 (h1) | `clamp(2.5rem, 1.708rem + 3.38vw, 4.75rem)` |
| 44 to 96 (poster) | `clamp(2.75rem, 1.606rem + 4.88vw, 6rem)` |

- Keep a rem term in the middle value: pure `vw` ignores browser zoom and fails WCAG resize-text. Fluid for display and section heads only; body stays 16-18px fixed.
- Test the longest real h1 at 375px: at most 3-4 lines; if 5, lower the min or shorten the copy.

## Tailwind v4 tokens

```css
@theme {
  --text-base: 1rem;     --text-base--line-height: 1.6;
  --text-title: 1.5625rem; --text-title--line-height: 1.3; --text-title--letter-spacing: -0.01em; --text-title--font-weight: 600;
  --text-display: clamp(2.5rem, 1.708rem + 3.38vw, 4.75rem); --text-display--line-height: 1.05; --text-display--letter-spacing: -0.03em;
}
```

One utility (`text-display font-display`) then sets size, line-height and tracking. Overriding Tailwind's own names (`--text-sm`, `--text-base`) changes them everywhere: intended in a new system, check it in an existing one.


## Spacing and checks

Heading to its body 0.4-0.6em of heading size; space above a heading 1.5-2x below. Head block to content: 32-64px marketing, 16-24px product UI. Adjacent roles differ 1.2x or more; tracking never below -0.04em, body 0. Screenshot at 375 and 1440: hierarchy reads with the text blurred.
