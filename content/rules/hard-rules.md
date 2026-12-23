# Quality rules

What finished work holds to, in any loop.

## Process
1. **Read the app first** and extend its system. Replace it only in a redesign, and say so.
2. **Look at real work before inventing**, when there is no system to follow: two or three shipped examples of the same surface.
3. **Decide before you build**: the screen's one job and what carries it.
4. **Tokens before components**, taken from the app or the direction. DESIGN.md only when the user wants one.
5. **Look at the result** once at phone and desktop width, and fix what is wrong.
6. **Match the effort to the request.** A tweak is a tweak.

## Visual discipline
7. **Colour by surface.** App UI: neutrals carry ~90%, one accent for actions and selection. Landing pages, portfolios and showcases: commit at page scale (the Book's palette story: one colour on 30-60% of the surface, or a drenched ground); the accent still marks the action. A second accent needs a reason in DESIGN.md.
8. **One type pairing** (display + text). Pages use the 7 roles of `kit/base.css` and no eighth size; app UI uses at most 5. Mono only for literal machine text (code, commands, IDs), never labels, nav, menus or body; numbers take `tabular-nums` in the body face.
9. **One icon family**, one stroke weight, sized to the text it sits with.
10. **One spacing scale** (4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128). No off-scale values.
11. **One radius scale** (2-3 values). Nested radius = outer radius − padding.
12. **Tokens, not raw values**: colours, radii, shadows, durations come from variables/theme.

## Content
13. **Real copy**: say what the product does, in the product's voice. No lorem, no "Unlock/Elevate/Seamless".
14. **No made-up numbers**: no fake stats, logos, testimonials or user counts. Ask, or leave the section out.
15. **Real imagery**: photography with a logged licence, generated art directed from the board, the user's assets, or real product UI. Never grey boxes or random stock.

## Quality floor
16. **Contrast**: body text ≥ 4.5:1, large text and UI parts ≥ 3:1 (`palette_check`).
17. **Every interactive element has hover, active (press), focus-visible and disabled states.** Focus is never removed without a visible replacement.
18. **Touch targets ≥ 44×44px** on touch screens; inputs ≥ 16px font on mobile.
19. **Every data view has empty, loading and error states.**
20. **Motion has a purpose**, animates only transform/opacity (and colour), 120-300ms for UI, uses the Book's verbs, and respects `prefers-reduced-motion`.
21. **Works at 390px wide** with no horizontal scroll, and at 1440px without a stretched, empty layout.
22. **Library components are restyled to the tokens.** Shipping a component library's default look is a fail on fidelity.
