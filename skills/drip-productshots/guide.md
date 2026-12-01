# Product shots

A good product shot is a miniature of the real product, framed like a photograph. The viewer recognises the screen at a glance and sees one thing happen in it. It is full and structured, but only the words the story is about are real; the rest is quiet placeholder. It is cropped so the eye lands on the action and result, and it sits on the page's own ground. Failures: too much real text, wireframe, boxed (whole window shrunk into a card), flat, bland. The bar: Linear, Stripe, Vercel, Raycast, Apple feature pages.

Mockup renderer and 3D: `drip_guide studio`. Photos and generated images: `drip_guide imagery`.

## The procedure

1. **Plan in five lines:** placement and width; still or animation; the focal object; the one thing that happens and its payoff; what is left out. No Drip task: `drip_start`.
2. **References:** `refs_search` "product screenshot hero", the category's leaders; `refs_view` 6 to 10; note crop, scale, real text.
3. **Pick the layout** (table below) before building.
4. **Look and fidelity.** Map the product's real tokens. Fidelity: *minimal* (all bars), *standard* (real words where they carry meaning; default), *realistic*.
5. **Build the screen** at real size from the project's components, then `components_find`.
6. **On a device:** `mockup_render` puts the built screen on a real iPhone, Studio Display or slab (`drip_guide studio`); never draw a frame from boxes or 3D primitives.
7. **Frame it** (`productshots/frames`). `fitcheck_shot` at shown and phone widths, `fitcheck_compare` with the references. Fix framing before motion.
8. **Animate** only if the brief wants motion (`productshots/animated-demos`): poster first, then beats. Several tiles: `productshots/bento`.
9. **Verify** with Done when, then `fitcheck_done`.

## The craft

### Sizes (design size, shown 1:1)

| Placement | Size |
|---|---|
| Hero beside copy | ~720 x 340 to 640 x 480 |
| Full-width hero | 900 to 1100 wide, realistic fidelity |
| Feature card | ~400 x 300, pinned, bottom bleed |
| Bento tile | The tile's slot width; one component, not a window |
| Phone column | 358 wide (390 viewport), a recomposed compact version |

Never scale a 1440 screenshot into a 400px card: type becomes 6px.

### Layouts

| Layout | Hero position | Satellite | Use for |
|---|---|---|---|
| **Corner bleed** | Inset ~10% top and left, 15 to 35% past right and bottom | Straddling left or bottom edge | Heroes beside copy |
| **Pinned, bottom bleed** | Inset 8 to 12% left, right, top; 15 to 35% past bottom | Optional | Feature cards, bento tiles |
| **Wide hero** | 900 to 1100px, inset top, off the bottom | Card or thread on lower edge | Full-width heroes |
| **Satellite focus** | Cropped hard, mostly context | 30 to 40% of hero width, carries the story | A notification, receipt, diff |
| **Device pair** | Desktop ~75 to 80% wide | Phone straddling right edge, a third outside | One event on two devices |

### Restraint

- **Word budget, not element budget.** Keep the structure (a calendar needs a populated week); spend real words on the title, the thing acted on, what is typed and the result.
- **Placeholder bars** sit in the same line box as the text they replace, widths varied (60, 45, 70, 52%), never where the eye lands. Where the story touches a list: two or three real rows.
- Keep the domain's signature content (album art, thumbnails, avatars).

Do: nine inbox rows, the selected one real, the rest bars, the reply pane open with a real draft. Don't: nine fully written rows with timestamps, labels and badges.

### Content that sounds real

Values fit the layout; totals add up; prices with real endings (3.60, not 4.00). Demo data is never a claim about the business.

### Spacing and type inside the shot

| Rule | Value |
|---|---|
| Words inset from any window, card or row edge | 12px (never under 8) |
| Row padding | 12px; 8px dense |
| Button from the line above | 8 to 12px; fixed `gap`, never leftover `space-between` |
| Edges that nearly meet | Align exactly or part by 8px or more; 1 to 3px reads as a mistake |
| UI text | 11 to 15px, line-height 1.3+, sentence case, one family |
| Nested radius | Outer = inner + padding |

Faux app titles are `div`s, never `h1` to `h6`.

### Colour, depth, grounds

- One neutral family for window, sidebar, cards; five inks and one accent to start; status colours only for status.
- **The page is the ground:** no tinted plate behind the window; it bleeds or fills.
- **Shadows by role:** one hero shadow for every hero window; a tighter satellite shadow; a hairline plus a long faint fall for a lone card. Dark themes: depth from a lighter surface.
- Nothing translucent overlaps. No ring or halo on the hero.

### Icons, logos, people

- The product's own icon set, else one set (Phosphor, Radix, Lucide; SF-style for Apple, Material Symbols for Android), one size (14 to 16px) and stroke.
- Other companies' logos are real marks (`icons_search`), never look-alikes; a fictional product gets a text wordmark.
- Avatars: licensed photos (`images_search`) or coloured initials, never the default cast.

### Accessibility and performance

- One image to assistive tech: wrapper `role="img"` with an `aria-label` saying what it shows; inner content `aria-hidden="true"`, nothing focusable.
- Animated shots pause off screen; reduced motion shows the poster. Prefer live HTML; screenshots at 2x, WebP/AVIF, with width and height.

## Slop for this craft
List: `rules/slop-tells`.

| Tell | Fix |
|---|---|
| Whole dashboard shrunk into a card; window on a tinted plate | Crop to the panel the story happens in; the page is the ground |
| Every row fully written; or two grey bars and a button | 3 to 7 real strings, bars elsewhere |
| Purple gradient ground, glowing card, sparkle on every AI feature | Product neutrals, one accent; show what the AI produces |
| Mixed icon sets, emoji icons, letter-in-a-square logo | One family, one stroke; wordmark or real mark |
| Hand-drawn status bar and notch; tilted 3D by default | Real device geometry; flat and frontal |

## Done when

- [ ] The hero fills 2/3 or more of the stage and bleeds 10 to 40% off an edge (or the brief asked for unframed).
- [ ] Nothing with words, the action or the payoff is cut; no empty corners; one gutter, no near-tangent edges.
- [ ] 3 to 7 real strings, UI text 11px+ at shown size; one icon family; real logos only.
- [ ] `role="img"` + label; reduced motion shows the poster.
- [ ] `fitcheck_shot` at both widths matches the closest reference; `fitcheck_done` returns its verdict.

## Reference guides

`productshots/frames` (framing rules, device and app frames, satellites, annotations); `productshots/bento` (grid of feature tiles); `productshots/animated-demos` (story shapes, beats, cursor, loops).

## Sources

Stageshow by Benji Taylor (MIT), paraphrased, no code copied; Taste Skill (MIT); Impeccable (Apache-2.0).
