# Drip playbook

The full loop for Persuade (landing pages, product sites) and Experience (portfolios, showcases). Numbers are at 1440x900 and 390x844; `kit/base.css` holds them (`drip_kit` copies it in). The bar and the Never list are in `taste.md`; the finish bar is `drip_guide craft`, `drip_guide apple`.

## Material and job
1. Read the project first (tokens, fonts, DESIGN.md, nearby pages); never ask what you can look up.
2. Ask only what is left open (`drip_start` lists the questions, often 0-2), material first. Then `drip_brief`.
3. Write four lines: what it is, who it's for, the one action, the material. Never invent a customer, quote, logo or user count: leave the section out. Prices, plans and sample data you write yourself, listed as assumptions at hand-off. No placeholders.
4. Mode: **Persuade** (offer and action clear in the first viewport) or **Experience** (the work leads; the interface recedes).

## Look
5. **Taste** (ideas): search by what the product IS in 1-2 words, never the task sentence (`refs_search("<subject> landing page")`, `refs_gallery({ query: "<subject>" })`); for a redesign `refs_site` the current site first. Pick the 3-4 strongest, `refs_view`, `refs_study`. **Reality** (sizes): `refs_site` on 2 shipped sites known for design (measures h1, h2, body px). Never docs or wiki pages.

With PROJECT MEMORY in `drip_start`: fidelity mode (default) extends that system (`board_attach({ adopt: true, carry: true })`); brief, references gate, critic and fit check stay this task's own. Redesign mode proposes, never replaces.

## Direction: the Book
6. `drip_book` after the look, before any comp or deal: the Muse (an id in `muses.json` or a studied designer), the idea in one sentence, the Signature (one concrete form repeated on 3+ surfaces), the refuse list (3+ items, one from `rules/drip-book.md`), palette story, type voice, one or two motion verbs, and one sentence of physical scene (who, where, what light). Answer its swap-test question: with a competitor's name on it, if it still works, change the idea.
7. Refuse, unless the brief pinned one: cream + serif + terracotta; default indigo or purple-to-pink; Inter, Geist or Space Grotesk as the only voice; hero plus three cards.
8. One colour story, the accent marks the action. Faces by the Book's type voice (`fonts_pair`); mono only in code or tabular figures.
9. The Signature is the subject's strongest real form, best on the first screen, then shown per section in a different form.

## Compose in pixels before CSS
10. `board_create` then `board_directions`: two directions that are different IDEAS; read the closest gold page first (`drip_guide examples/gold`). Each has an `idea`, what it `takes` from which references, a `manifesto`, a palette in role order, two faces, a real `headline` (8 words or fewer), a concrete `picture`, a `layout`. Comps render at real size. `board_choose` the strongest yourself and show its comp with one line on why; the user can switch, so don't make them pick. Then tokens now, DESIGN.md at hand-off, a system page on big projects (`drip_kit template "system"`). Redo a comp if it could be any brand's hero or the headline wraps to 4+ lines.

## System (`kit/base.css`; never add a role)
11. Exactly seven type roles:

| Role | 1440 | 390 | Line height | Tracking |
|---|---|---|---|---|
| Display (hero h1) | `--t-display`, Book-set `clamp()` | scaled | 1.0-1.1 | -0.02 to -0.035em |
| Statement | 72px | 40px | 1.05 | -0.03em |
| Section (h2) | 56px | 34px | 1.1 | -0.02em |
| Item (h3) | 26px | 22px | 1.25 | -0.01em |
| Lead | 21px | 19px | 1.45 | 0 |
| Body | 18px | 17px | 1.6 | 0 |
| Small | 14px | 14px | 1.45 | 0 |

Nothing under 14px except the legal line. Hero clearly bigger than the section head (about 2x the item title); a picture-led hero steps the h1 back.
12. Display: one weight, style and colour, no accented word. At most three weights, extremes (400 with 700). Labels, nav, captions: text face at Small or Body, sentence case, untracked; no eyebrows.
13. Layout: container `min(100% - 2 gutters, 1312px)`, gutters 64 / 48 / 24; 12 columns, 32px gap; one left text edge nav to footer. Spacing scale 4 8 12 16 24 32 48 64 96 128 144 176; section gaps 96-176; head block 48-64px above content. Measure 45-70ch, `text-wrap: balance` on heads, `pretty` on body, `tabular-nums` on figures.
14. Run `drip_kit` (needs the Book), fill faces and colours from BOOK.md, then `drip_mark system`.

## Plan the page
15. Plan 6-9 sections with `board_plan`, hero and footer included. One line each: id, one idea, the reference move borrowed, its picture (kind and tool or file), mass, how the thesis shows. No neighbours share a layout. Include 2-3 eye-candy moments from references (data viz, bento of live product UI, interactive demo). `components_find` for interactive pieces and a picture source per picture (`images_search`, `art_generate`, `shader_hero`, `mockup_render`, the user's files); a gate asks for both before UI is written.
16. Every section has mass: a visual 360px+ tall; a set of 3-4 across the width; a list or table of 3+ rows; a working control; or a statement at Section size or larger.
17. Height follows content (no padding toward 100vh; no screen with ~160px or more of nothing). About 80 words per screen; the hero is a headline of 8 words or fewer, one sentence, one or two actions. Rhythm: alternate dense and calm; one contrasting band (`.band`) in the second half holding the strongest picture; end on a close repeating the action.
18. Fill pictures in order: (1) the user's material; (2) screenshots of the real product; (3) the product built in HTML at full fidelity, realistic content labelled synthetic, marked `data-visual` (default for software); (4) `gen_image` when a key exists; (5) licensed photos (`images_search`), credited in one footer line; (6) type at full scale when the subject is words. Every section below the hero shows something.
19. Motion: the Book's one or two verbs; UI motion 120-300 ms; one entrance on load (`.enter`); one signature moment in its own section; reduced-motion final states (`drip_guide interaction`).

## Build: hero first
20. Build nav and hero only, then `fitcheck_shot({ url, hero: true })`. Before any section: the h1 is at the Display token; the picture is 6+ columns wide and 60%+ of the screen tall (no picture: the h1 spans 8+ columns); an action is visible; at most 160px of nothing under the content.
21. Run `optical_center` on any mark or icon you centre or rotate; use its body centre for offset and `transform-origin`.
22. Build the sections in plan order; restyle library components and every atom (buttons, links, inputs, nav, footer) to the tokens.
23. Floor (the kit has it): every colour and font from a token; every control has `:focus-visible`, hover, press, disabled; reduced motion handled; touch targets 44px; body 4.5:1 (`palette_check`); no sideways scroll at 320px; never `transition: all`.

## Finish
24. Re-check with `fitcheck_shot({ numbersOnly: true })` or `section`. The full `fitcheck_shot({ url })` shoots at 1440 and 390 and runs the page gate, which blocks on: text covered by a shape; more than 7 sizes or 2 families; over 10% mono; body under 17px desktop or 16px phone; an h1 under the Display token; a median h2 under 40px; a screen over half empty; two picture-less sections touching; sideways scroll. Fix every miss.
25. `drip_check({ changed: true })`: lint, types, tests, slop lint and reuse audit on what changed. Fix every fail.
26. The critic, only when the critic is on (`/drip:settings`) or the user asks: once, on the full page in fresh context with the Book (`critic_prepare kind "build"`), before `drip_end`. Fix every S0 and S1; no second round unless the user asks. Then `fitcheck_done`.
27. Hand off (`drip_end`): desktop and phone screenshots, the critic's verdict in its own words if it ran, what's left, every assumed fact and slot.
28. Talk: decisions in 3-6 short lines; show screenshots instead of describing; one question at a time with buttons; never paste tool output.
