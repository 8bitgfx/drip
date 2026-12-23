# Product UI rules

The mistakes a designer corrected most often in AI-made product UI (apps, dashboards, settings, components), with the fix. They win over softer advice elsewhere in Drip.

## Text
1. Delete all text the user can act without. No sublabels that over-explain.
2. Use words customers understand, one term per concept on every surface. No codebase names or tech jargon in the UI.
3. Secondary explanations go in a tooltip, not on the page as sublabels or walls of text.
4. Show each fact once per page.
5. An input has one label. A sublabel only to show an error.
6. Plain, literal copy. No slogans, cute headings or "X, not Y" phrasing.
7. Buttons name the exact action ("Create project", not "Submit").
8. No eyebrow labels, zero-padded numbering ("01", "02") or all caps.
9. Never join words with separator characters (`word · word`, `a | b`). Use a layout that fits the content.

## Less UI
10. As minimal as reasonably possible. A page never feels busy or buries the user in text.
11. Delete low-value data: counts, timestamps, KPI tiles and share bars the user can't act on.
12. The fewest borders possible, never nested.
13. No coloured left border as an accent.
14. A badge only for an exception the user must notice, never the default case or plain metadata.
15. Colour only for meaning.
16. No glows, gradients, pulsing dots or decorative icons.
17. No sparkles icon (`IconSparkles` and the like). Pick an icon that matches the meaning.
18. Hide a section that doesn't apply. An empty state with a CTA only when the user can add the missing data.

## Layout
19. Proximity: related items sit close, larger gaps between groups give the page breaks.
20. Each control sits next to the thing it changes.
21. Main content above the fold on a 14-inch laptop (about 1440×800 of viewport); check narrow widths too.
22. One dominant element per view.
23. Use the shared page container. Inside it, use the width before wrapping or truncating; no extra max widths on text.
24. Align items exactly; sibling controls share one size.
25. No layout shift: reserve space for loading, hover and selected states, and never change font weight on selection.

## Behaviour
26. The full row is clickable, with a cue visible before hover.
27. Summary first; cap long lists with "Show more".
28. One skeleton that matches the final layout. Never chain skeletons or flash an empty state while loading.
29. One filled primary button per view.
30. Never nest modals. Find or propose another mechanism.
31. Tabs and filters live in the URL, so views can be shared and survive a refresh.

## Consistency
32. Reuse the existing component, and apply each change to every sibling page.
33. Simple but not bland: one strong visual anchor per page.
34. Logos instead of words for brands, dependencies and integrations (`icons_search` with `brand: true`).
35. Monospace only for literal machine text (code, commands, IDs) and the app's existing button and badge themes. Dropdown and menu options use the body font.
36. Charts: straight lines and square marks, and always show isolated points.

## Process
37. A large redesign: about 3 structurally different options first (in the design tool, or as quick comps), then wait for the user's choice before building.
38. Look at real products for the pattern first (Mobbin or similar; `refs_search`).
39. Before showing a screen, critique it yourself, then delete more.
40. When removing UI, remove its obsolete plumbing and dead code too.
