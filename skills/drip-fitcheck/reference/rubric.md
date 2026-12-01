# Fit check: the rubric and the polish checklist

The one visual checklist. Part A scores eight axes 1-5 from screenshots; Part B (C1-C13) is the checkable pass to walk before `fitcheck_done`, and what `drip_guide polish` points at.

## A. The eight axes

**1** broken. **2** clearly weak. **3** competent and ordinary, could be anyone's. **4** what a good studio ships: deliberate, consistent, no visible faults. **5** exceptional: name the reason or do not give it. First builds are 3s, and 3 fails. Score the worst screen; when torn, take the lower.

| Axis | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| **1 Hierarchy** | several things shout, or all one size | everything below the h1 weighs the same | one entry per screen, primary action wins, supporting text a step quieter | clear in a 25% thumbnail |
| **2 Layout** | drift, text under 8px from a box edge | clean but templated (centred stacks, three equal columns) | shared edges, one spacing scale, varied compositions, designed phone layout | a point of view |
| **3 Type** | one default face, timid steps, 4+ weights | sensible but generic | fitting pairing, ratio 1.25+, body 16px+ at 1.5-1.65 and 45-75ch, 3 weights max | type is the identity |
| **4 Color** | default gradients, competing accents, failing contrast | one palette, accent sprawls, flat greys | tinted neutrals, one accent as a signal, all pairs pass (`palette_check`) | owned, holds in light and dark |
| **5 Imagery** | placeholders, drawn SVG scenes, blobs, stock cliches, emoji icons | real but generic or mismatched | real subjects at sizes that matter, one grade, one icon family | sells better than the copy |
| **6 Polish** | mixed radii, shadow + border + tint, no focus | states mostly exist, radius drift | every control has hover, focus-visible, active, disabled; one radius scale, one depth recipe; loading, empty, error designed | nothing left to fix |
| **7 Copy** | slop words, fake stats, eyebrows, "Learn more →" | correct but swappable onto a competitor | h1 names product and buyer, verb+object buttons, real errors | a voice of its own |
| **8 Fidelity** | default AI page in the direction's accent | palette and fonts match, composition drifted | clearly the chosen direction, adapted to real content | better than the board |

Tests: **Hierarchy** squint; 2+ filled buttons per screen or 4+ ungrouped options is 3 at best. **Layout** space above a heading at least 2x below; gaps from 4, 8, 12, 16, 24, 32, 48, 64, 96. **Type** over 3 families caps at 2, over 3 weights at 3; no heading ending on one word; no line over 80 characters. **Color** accent over ~10% of the first screen (no colour-led direction) is 3; no grey on colour or `#000` on `#fff`. **Imagery** deletion test (would removing it lose a fact?). **Copy** swap test on the h1; 3+ slop tells caps at 3. **Fidelity** fix the largest divergence first; never call drift intentional without a content reason.

## B. The checklist

Shoot phone (375) and desktop (1440), light and dark (`fitcheck_shot`). Tick, fix, or write why not. Order is triage: broken, missing, drift, detail.

**C1 Nothing broken.** Every button and link works; a failed toggle flips back with an error; no "undefined", "null", "NaN", "[object Object]", "Invalid Date"; no lorem, "John Doe", TODO; no console errors; keyboard reaches everything, no traps outside modals; contrast 4.5:1 body, 3:1 large text and UI boundaries; links look like links.

**C2 States** (`drip_guide polish/edge-states`). Every control: default, hover (pointer only), active, focus-visible, disabled. Async: loading without layout shift, double-submit ignored. Selected differs from hover by more than colour. Inputs: focus, invalid with message, disabled, read-only. Data views: empty, loading, error with retry, partial. Destructive: undo, or a confirm naming the action. Permission limits explained; offline keeps input and offers retry.

**C3 System.** Spacing on the scale (no 13, 18, 22); colours from tokens (no raw hex, no `zinc-*`/`slate-*` outside the token file); one type, radius and elevation scale (3-4 levels); one icon family and stroke per surface; one button system, one primary per view; shared components, one term per thing.

**C4 Layout.** Edges shared within a section; groups clearly apart; consistent section rhythm; 16px minimum phone gutter; no horizontal scroll from 320px; measure 60-75 characters; icon + text centred on cap height; icon side 2px less padding; play icons optically centred; controls in a row share a height; table numbers right-aligned; sticky bars never cover content or focus (`scroll-padding-top`).

**C5 Surfaces** (`drip_guide polish/surfaces`). Nested radii concentric (outer = inner + padding, up to 24px); raised surfaces use the shadow scale, not border + shadow + tint; shadows fall downward; hairlines are alpha (ink 8-12%); image outline 1px inset, black 10% light, white 10% dark; dark mode: lighter surfaces up, white hairline 6-10%, no `#000` behind `#fff`; neutral scrim (ink 40-60%); no unasked glass, glow, gradient border or grain.

**C6 Typography.** Root antialiased; headings `balance`, short text `pretty`; changing numbers `tabular-nums`; real characters (`…`, curly quotes, en dash ranges, `×`); non-breaking spaces between number and unit and in `⌘ K`; all-caps +4-8% tracking; leading about 1.5 body, 1.1-1.25 headings; fonts load without invisible text or reflow (`font-display: swap` + matched fallback, or `optional`); truncated text shows its full value on hover and focus; `overflow-wrap: anywhere` in user content.

**C7 Icons.** One family; stroke 1.5px beside regular text, 2px beside semibold; `currentColor`; outline at rest, filled for active; 16/20/24 grid; icon-only buttons have `aria-label` and tooltip, decorative ones `aria-hidden`; directional icons flip in RTL (logos, checkmarks, media controls do not); no emoji icons.

**C8 Interaction.** Press feedback `scale(0.97)` or deeper tone, 120-150ms; hover only under `(hover: hover) and (pointer: fine)`; one focus ring: 2px, 2px offset, 3:1, no transition, inset in clipped containers; hit areas 24px minimum, 44px on touch; tooltips ~500ms first delay, instant next, open on focus; overlays open from the trigger, close on Escape, return focus; spinners delayed 150-300ms, shown 300-500ms minimum; `touch-action: manipulation`.

**C9 Motion** (`drip_guide interaction/motion`). No `transition: all`; only `transform`, `opacity` (plus justified `clip-path`, small `filter`, accordion height); tokenised curves, no `ease-in` on UI, durations 120-300ms; nothing enters from `scale(0)`; popovers from the trigger, modals from centre; no entrance for what is already on the page (`initial={false}`); no scroll reveals or parallax in product UI; reduced motion keeps meaning, drops movement and loops; re-triggering mid-animation reverses smoothly.

**C10 Content resilience.** Names, titles, emails of 60-120 characters wrap or truncate; no orphan separators (`·`, `|`, `,`) when a field is empty; 0, 1 and plural counts right; `Intl.NumberFormat`, compact where tight (`12.4K`) with full value on hover; dates localised; +30-40% German text breaks nothing; RTL via logical properties; 200% zoom: no overlap, clipping or content scroll; missing images get a neutral placeholder at the right ratio.

**C11 Page-level.** `scrollbar-gutter: stable`; `overscroll-behavior: contain` on modals and drawers; themed `::selection`, `caret-color`, `accent-color`; `color-scheme` and `theme-color` per scheme; title per route; favicon works on light and dark; no load shift; `env(safe-area-inset-*)` on fixed bars; Open Graph tags on public pages.

**C12 Code.** No `console.log`, commented-out blocks, unused imports, new `!important` or leftover experiments; no repeated values that should be tokens; no inline styles for what the system covers.

**C13 Final look.** Squint: one focal point per view, readable in grey-scale; fresh screenshots; beside the direction (`fitcheck_compare`); look again after a break; `fitcheck_done` run, verdict addressed.

## Scoring record

One evidence line per axis before `fitcheck_done`, e.g. `layout 3  sections 3-5 share one composition`. `fitcheck_done` takes `scores` (all eight), `verdict` ("pass" only when every axis is 4+) and `fixes`; `acceptedByUser: true` only when the user said to ship with the gaps.

## Your scores and the critic's

Yours decide whether the page is ready to be judged, not whether it ships. The drip:critic subagent scores 1-10 with weights and its verdict counts: on REVISE the critic wins. Mapping: Hierarchy and Layout to Hierarchy & composition; Type, Color, Polish to Craft and System; Imagery, Copy, Fidelity to Delivery and Fit. Idea and Conviction are the critic's alone.

## Sources

Impeccable, Hallmark, Taste Skill, *Make Interfaces Feel Better*, Emil Kowalski, UI UX Pro Max, Design-review and tastemaker (MIT or Apache-2.0); Vercel Web Interface Guidelines paraphrased only.
