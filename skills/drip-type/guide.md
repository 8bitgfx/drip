# Typography

Good typography is invisible where people read and unmistakable where the product speaks. Body text has a size, measure and line-height you can read for ten minutes unnoticed. Every role (headline, section title, card title, body, label, metadata, data) is recognisable at a glance, with fewer sizes than you would guess. The faces were chosen for this product, previewed with its own words, and load without a flash or jump. Numbers line up. Headlines break where the sense breaks.

## The procedure

1. **Read what exists.** Loaded fonts (`next/font`, `@font-face`, `@fontsource`, `--font-*` tokens), sizes in use, DESIGN.md. If a type system exists, improve how it is used; changing faces changes identity and needs the user's yes.
2. **Name the roles.** Marketing: display, heading, title, lead, body, label, small. Product UI: page title, section title, body, label, small, data. Docs: h1-h3, body, code, caption. Fewer is better.
3. **Decide the voice.** Persuade/Experience let type carry personality (a display face is earned). Operate/Read let it disappear: often one well-tuned sans.
4. **Shortlist.** `fonts_pair` with the direction's mood words, plus 2-3 of your own via `fonts_search` (`variable: true`). Drop overused defaults unless you can argue for them (`drip_guide type/pairing`).
5. **Preview with real words.** `fonts_preview`: the actual headline and a real paragraph with numbers, 2-3 pairings. `fonts_compare` sets 2-6 single faces on one sheet with x-height, cap height, width, contrast: similar x-height and width pair without size fixes. A wordmark is built with `wordmark_build`.
6. **Set the scale.** Ratio and base for the surface, then line-height and tracking per step (`drip_guide type/scales`).
7. **Write tokens** (`--text-title`, `--text-title--line-height`; `drip_guide system/tokens`) and **load properly**: variable or used weights, `display: swap`, metric-matched fallback (`drip_guide type/details`).
8. **Look.** Screenshot at 375 and 1440 with real copy. Squint: heading, body, label and meta distinguishable? Any line over ~75 characters? Any one-word headline stub?


## The craft

### Pairing
Pair by contrast in structure, not mood words: serif display + sans text, grotesk + mono for data, wide display + narrow text. Two near-alike faces look like a mistake. Match x-heights. One family with a wide weight range or an `opsz` axis is often best. Method and overused list: `drip_guide type/pairing`.
- **Do** give each face a fixed job: display for h1-h2 only (never below ~20px); the text face for everything else.

### Scale: fewer sizes, bigger gaps
Marketing: base 16-18, ratio 1.25-1.333, 6-7 steps. Product UI: base 14-16, 1.125-1.2, fixed rem, 5-6 steps. Docs: 17-18, 1.2-1.25. Mobile: 16-17, 1.2. Full tables: `drip_guide type/scales`.
- **Do** make adjacent roles differ by at least 1.2x, or size plus a weight step. 16 and 17px for two roles is noise.
- **Don't** invent a size for one element: a 19px card title is a title (20) or body (16).
- **Do** use fluid `clamp()` for marketing display only; product UI stays fixed. Hero h1 at the Display role, `--t-display: clamp(2.5rem, 1.4rem + 3.9vw, 4.5rem)` (40px at 375, 72px at 1440; `kit/base.css`). Fewer words, not a smaller size.

### Line-height, measure, tracking

| Size | Line-height | Tracking |
|---|---|---|
| 12-14px (labels, captions) | 1.35-1.5 | +0.005 to +0.01em |
| 15-18px (body) | 1.5-1.65 | 0 |
| Long-form prose | 1.6-1.75 | 0 |
| 20-24px (titles, lead) | 1.3-1.4 | 0 to -0.01em |
| 28-40px (section heads) | 1.15-1.25 | -0.01 to -0.02em |
| 48-64px (display) | 1.05-1.12 | -0.02 to -0.03em |
| 72px+ (hero) | 0.95-1.05 | -0.025 to -0.04em |

- **Measure:** 45-75 characters for body (target 60-70, `max-width: 65ch`), about 20ch for h1 and 30ch for h2, set on the text element. Wider lines need more line-height.
- **Don't** track body text. All-caps (wordmark, 2-word tag only): +0.04 to +0.08em.

### Weight, case and emphasis
- **At most three weights per page**: 400 / 500 / 600 for product UI; 400 / 700, or 300 beside 800, for editorial contrast. Large display can be lighter (400-500); small headings need 600; labels and buttons 500.
- **Do** combine signals: a section head is bigger, heavier and has more space above (1.5-2x the space below). **Don't** use colour for hierarchy in running text; muted only for metadata.
- Sentence case for headings, buttons, labels, menus, table heads; all caps only for very short system voice, tracked +0.06em.
- Emphasis in text: weight (500/600) or italics; not colour, not underline (means link). A headline is one style: no single word in italics, colour or highlight.

### Numbers, wrapping, rendering
- `tabular-nums` for anything compared in a column or that updates (tables, prices, timers, stats); proportional in prose. Right-align numeric columns. Number and unit never split (`10&nbsp;MB`).
- `text-wrap: balance` on h1-h3 and short centred blocks (up to ~6 lines); `text-wrap: pretty` on paragraphs, captions, list items. Break a headline by hand only between phrases, and check at 375px.

## Slop for this craft

Slop in general: `rules/slop-tells`. Type-specific:

| Tell | Fix |
|---|---|
| Inter/Roboto/Poppins/Montserrat for everything, no reason | `fonts_pair`, preview 2-3, pick by direction |
| Tracked all-caps eyebrow above every heading | Delete it; the heading names the section |
| Gradient text; one italic or accent-colour word in a headline | Solid ink, one style per headline |
| Headline at line-height 1.5; body at 14px light grey | 1.05-1.15 with negative tracking; 16px+ in ink |
| Mono for labels to look "technical"; display face in buttons | Mono only for code, IDs, data; text face below ~20px |

## Done when
- [ ] One or two families (plus mono only for code/data), each with a fixed job, chosen after `fonts_preview` with real copy.
- [ ] 5-7 sizes on a stated ratio, as tokens with line-height and tracking; at most three weights.
- [ ] Body 16px+ at 1.5-1.65, measure under 75ch; nothing under 12px; inputs 16px on mobile; display line-height 1.15 or less.
- [ ] `tabular-nums` on compared or changing numbers; no headline stubs at 375 and 1440; sentence case everywhere.
- [ ] Fonts load with `swap`, used weights or one variable file, metric-matched fallback, no faux bold.

## Reference files
- `drip_guide type/scales`: scales per surface, line-heights, tracking, clamp formulas
- `drip_guide type/pairing`: choosing and pairing, overused list, fresher alternatives
- `drip_guide type/details`: numerals, OpenType, loading, variable fonts, punctuation

## Sources
Impeccable (Apache-2.0), Hallmark, Taste Skill, Make Interfaces Feel Better, UI UX Pro Max (MIT); Anthropic frontend-design as inspiration only, paraphrased.
