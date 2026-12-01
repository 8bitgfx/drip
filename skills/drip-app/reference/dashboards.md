# App: dashboards

A dashboard answers a question the user asks repeatedly: "Is anything wrong?", "Are we on target?", "What needs me today?". Decide which before drawing. Show few, true figures with context, make the exception obvious, hand off to the list where work happens.

## Name the type

| Type | Question | Leads with | Refresh |
|---|---|---|---|
| Operational | Is anything wrong now? | Status and exceptions | Live or 15-60s, "Updated 12s ago" |
| Analytical | Why did this change? | One trend chart, filters, breakdown table | On demand |
| Strategic | On target this period? | 3-5 KPIs against targets, each with trend | Daily |
| Work queue / home | What needs me today? | The user's own list | On focus |

Most product "dashboards" should be a work queue: if the next action is in a list, lead with the list.

## Layout

- **Reading order:** most important figure top-left. One 12-column grid, 16-24px gaps; hero chart 8 columns, supporting panels 4.
- **The shape that works:** one KPI row (2-5 tiles), one chart, one table or list.
- **Filters on top, global:** date range plus at most 2-3 dimension filters. A filter scoping one panel lives in that panel's header.
- **Each panel:** title saying what and over what period ("Revenue, last 30 days"), content, link to the full report. Equal heights per row.
- At 390 one column in priority order, hero KPI first.

## KPI tiles

- **Anatomy:** label (sentence case), figure (28-36px, tabular), comparison ("+4.2% vs previous 30 days") with direction word or icon plus colour, optional sparkline.
- **Name the baseline**; never a bare green arrow. **Colour the delta by meaning, not sign:** rising churn is bad.
- Units with the number ("$48.2k", "312 ms"), one decimal at most. 3-5 tiles per row. The whole tile links when it leads somewhere.

**Do** "Open tickets · 38 · 12 over SLA", the last part in warning colour, linked to the filtered list. **Don't** "Total users · 12,847 · up 12%" with no period.

## Charts, live data, drill-down

- One chart argues per panel; time series share date range and granularity across panels (`drip_guide app/charts`).
- **Live:** label data live only when it is; show last update; when updates stop say so ("Data delayed, last update 4 min ago") and grey the stamp, not the panel. Values update in place (~200ms crossfade) without reflow. Streaming panels get Pause, and pause when the tab is hidden.
- **Drill-down:** a tile links to the list filtered to those items; a chart point opens that slice. The filter shows as a removable chip; Back returns with filters intact.
- **Customisable:** ship a good default first; if you add editing: Edit mode with Done, reset to default.

## States

| State | Treatment |
|---|---|
| First use | One panel saying what will appear and the action that produces data |
| Loading | Skeleton tiles with real labels; charts as a flat baseline |
| A panel failed | That panel alone shows the error and Retry |
| Filter returns nothing | "No orders in this range" + Clear filters; keep axes |

## Dashboard slop

| Tell | Fix |
|---|---|
| Greeting + four stat cards + area chart + "Recent activity" | Ask the dashboard's question; lead with its answer |
| Green arrows with no period; gauge per metric | Named baseline, colour by meaning; bullet chart against target |

## Check

- [ ] The question is written down and top-left answers it; every KPI has unit, period, named comparison.
- [ ] Every figure links to the items behind it; loading, empty, per-panel error built and screenshotted.
- [ ] At 1024 and 390 the order still answers the question first.
