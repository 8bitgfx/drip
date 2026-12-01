# Type details: numerals, loading, variable fonts, punctuation

## Numerals and OpenType

Prefer `font-variant-*` (they combine safely); `font-feature-settings` only for stylistic sets.

| Need | CSS (Tailwind) |
|---|---|
| Columns, prices, timers, counters, stats | `font-variant-numeric: tabular-nums` (`tabular-nums`) |
| Numbers in prose | `proportional-nums` |
| Baseline, cap-height figures | `lining-nums` |
| Codes, IDs (0 vs O) | `slashed-zero` |
| Stylistic alternates, caps punctuation | `font-feature-settings: "ss01"`, `"case"` |

- **Do** set `tabular-nums` on table cells, prices, number inputs, dashboards, countdowns, animated counters; right-align numeric columns.
- **Don't** on a big decorative hero number unless it animates. Some faces reshape `1` in tabular mode (Inter does): check the preview.

## Font loading

Goal: text visible at once, no jump when the web font arrives, few bytes.

1. **Load only what you use:** one variable file per family and style beats four statics; if static, the 2-3 weights on the page.
2. **Self-host** (`next/font`, Fontsource, WOFF2); third-party CSS adds a connection and blocks render.
3. **`font-display: swap`** for brand and body faces; `optional` for faces you can live without.
4. **Metric-matched fallback** (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override` on a local face). `next/font` does it automatically; Fontaine or Capsize generate it elsewhere.
5. **Preload 1-2 files:** the above-the-fold display face and body roman. **Subset** to shipped languages (`latin`, `latin-ext`).
6. **`font-synthesis: none`** so a missing bold or italic shows in development.

```css
@font-face {
  font-family: "Hanken Grotesk";
  src: url("/fonts/HankenGrotesk-Variable.woff2") format("woff2-variations");
  font-weight: 100 900; font-style: normal; font-display: swap;
}
@font-face {               /* fallback tuned to the web font's metrics (illustrative values) */
  font-family: "Hanken Grotesk Fallback";
  src: local("Arial");
  size-adjust: 101%; ascent-override: 96%; descent-override: 26%; line-gap-override: 0%;
}
:root { --font-sans: "Hanken Grotesk", "Hanken Grotesk Fallback", ui-sans-serif, system-ui, sans-serif; }
```

**Next.js (App Router):**

```ts
import { Hanken_Grotesk, Newsreader } from "next/font/google";
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });
const display = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", axes: ["opsz"] });
// <html className={`${sans.variable} ${display.variable} antialiased`}>
```

```css
/* Tailwind v4: map under different names; --font-sans: var(--font-sans) is a cycle */
@theme inline {
  --font-sans: var(--font-hanken), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-newsreader), ui-serif, Georgia, serif;
}
```


## Variable fonts

| Axis | CSS | Use |
|---|---|---|
| `wght` | `font-weight: 450` | in-between weights; 350 for body on dark |
| `opsz` | `font-optical-sizing: auto` | redraws per size; leave on |
| `GRAD` | `font-variation-settings: "GRAD" 50` | heavier look at constant width; dark mode, hover |

- **Do** declare the range in `@font-face` (`font-weight: 100 900`) or the browser sees one weight, and tune with in-between weights (a 64px headline at 560).
- **Don't** animate `font-weight` on hover (width shifts layout). Use `GRAD` or colour.

## Punctuation, truncation, alignment

- Curly quotes and apostrophes, a real ellipsis, en dash for ranges (2024–2026). Non-breaking space between number and unit (`12&nbsp;kg`) and in names that must not split (`⌘&nbsp;K`). Hanging punctuation on pull quotes (`hanging-punctuation: first`).
- Long tokens: `overflow-wrap: anywhere`. Narrow long-text columns: `hyphens: auto` with a correct `lang` on `<html>`.
- Truncate only labels of unpredictable length (names, file names): `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;` with `min-width: 0`, full text reachable by pointer, touch and keyboard. Never truncate headings or body. Card excerpts: `line-clamp-2` with the full text one click away.
- At 64px+ headings look indented by side bearings: `margin-left: -0.04em` to `-0.06em`, judged by eye. Button labels: `text-box: trim-both cap alphabetic` on the label where supported; else nudge padding 1px after looking.

## Checklist

- [ ] 2-4 self-hosted files, `swap`, metric-matched fallback, at most 2 preloads, no faux bold or italic.
- [ ] Variable weight range declared; curly quotes, non-breaking spaces in number-unit pairs; nothing readable truncated.
