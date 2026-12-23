# App: charts

A chart earns its place when the shape of the data says something a table can't say as fast. One series argues in the accent, the rest is quiet, axes tell the truth, numbers are readable without hovering. Choose the form from the data before the library or colour.

## Form first

| The data is | Use | Not |
|---|---|---|
| One value | A stat: figure, unit, worded comparison | One-bar chart, gauge with no target |
| One value vs target | Bullet chart or progress bar with target marked | Speedometer |
| 2-5 values compared | Horizontal bars sorted by value, or a stat row | Pie, radar |
| Series over time | Line (area only when the total matters) | 90 daily bars |
| Up to 4 series over time | Lines, direct labels at the ends | 8 colours and a legend |
| More than 4 series | Small multiples, shared axes | Spaghetti chart |
| Up to ~15 categories | Sorted bars, horizontal for long labels | Rotated labels |
| More than ~15 categories | Sortable table with inline bars | A longer bar chart |
| Parts of a whole | 100% stacked horizontal bar; donut only for 2-3 parts, labelled | Pie with 7 slices |
| Two continuous variables | Scatter (20+ points) | Bubble chart for 6 points |
| Activity by day/hour | Heatmap grid, numeric legend | Rainbow ramp |

Under 4 data points: a stat card or a sentence ("Signups doubled from 210 to 430").

## Marks

- **Bars:** thicker than the gaps; baseline at zero always; square ends; sorted descending unless the order is natural.
- **Lines:** 1.5-2px, straight segments (no smoothing, not even `monotone`); square point marks where annotated or on hover (6px+ target), and always on an isolated point (a value with no neighbour to connect to).
- **No** 3D, shadows, gradient bars. Draw-on at load only (up to 300ms), none under reduced motion.

## Axes, grid, labels

- 3-5 horizontal gridlines, 1px, 6-10% ink; no vertical gridlines on time series.
- **One y-axis.** Different units get two small charts sharing an x-axis; dual axes fake correlations.
- Truncate only a line chart's axis when data lives in a narrow band, and say so ("Axis starts at 94%"); never a bar chart.
- **Direct labels over legends:** series name at its line's end, value at its bar's end. A legend only past 3 series, above the chart, in series order.
- Title says what and when ("Weekly active teams, last 12 weeks"); annotate events with a thin vertical line.
- Labels in ink with a swatch beside, never in the data colour. Tabular numerals.

## Colour

- Single series: the accent. Emphasis: arguing series in accent, context in neutral grey.
- Equal series: 4-6 hues of similar lightness in a fixed order; the same colour for the same entity in every chart.
- Ordered data: single-hue sequential ramp. Diverging: two hues around a neutral middle. Never rainbow.
- `palette_check` for colour-blind safety, plus a second cue (line style, marker, direct label). Dark: raise lightness, lower chroma, re-check contrast.

## Interaction and accessibility

- **Tooltip** on hover and keyboard focus: x value as heading, each series' value with swatch, right-aligned tabular; 1px crosshair on time series.
- Every chart has a one-sentence takeaway and a table view. SVG gets `role="img"` and an `aria-label` with title and takeaway. On touch, tap shows the tooltip and key values are printed. Live charts get Pause.

## Rendering

| Points | Render |
|---|---|
| < 1,000 | SVG |
| 1,000 - 10,000 | Canvas, or SVG with downsampling |
| > 10,000 | Aggregate to intervals; Canvas or WebGL |

Use a library whose SVG you can style with tokens (Recharts, visx, Observable Plot, ECharts for heavy data, or `components_find` "chart") and strip its defaults: gradients, shadows, rainbow palettes.

## Chart slop

| Tell | Fix |
|---|---|
| Donut with a big centre number for one value | The stat alone |
| Gradient area under every line, glowing points | Flat 15% fill or none |
| Every series saturated; pie with 8 slices | One accent, rest neutral; sorted bars |
| Bars starting at 80; two y-axes | Start at zero; two stacked small charts |

## Check

- [ ] Form matches the data; bars start at zero; truncated axes labelled.
- [ ] One series emphasised; second cue beside colour; `palette_check` passes.
- [ ] Titles state what and when; text summary and table view exist; tooltips work by keyboard.
