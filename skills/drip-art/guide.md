# Vector art

Good company illustration looks drawn by a person with a point of view, not pulled from a stock pack. It has one idea a sentence can say ("the team carries the work together"), one style family kept pure, a palette of five or six flat colours used with discipline, and a lot of quiet around the subject. Shapes are simple and exact: true circles, clean arcs, equal gaps, a hand that really touches the thing it holds. It reads at a thumbnail and holds up large. Under it sits a small script, so the whole set (a hero, two spots, an empty state) can be redrawn in minutes with the same parts.

Bad vector art has a recognisable look too: blobby people with no joints, an indigo-to-pink gradient behind everything, a different line weight on every shape, stray shadows, ten colours nobody chose, the same figure pasted three times, faces with eyebrows and smiles that turn uncanny at small size. This guide is the cure.

## The procedure

1. **Brief.** In a line: what the art is for (an About page, an empty state, a pitch deck cover), the sizes it must work at (1200x800 hero, 400x300 spot, 160px avatar), and where it sits (on white, on a brand colour, beside a headline). Ask the user once, only what the request leaves open.
2. **The Muse and 3 references.** Pick the family (`drip_guide art/styles`): the Muse and the brief choose it, not your habit. Search with the family's words (`refs_search`, e.g. "flat geometric team illustration", "risograph poster", "swirl line art") and study three. Write for each, in your own words, one shape rule and one colour rule you take. Never trace; never copy a named artist's characters or compositions.
3. **The Book.** Record the idea, the Signature (one move the whole set repeats: for example "every figure holds a primitive") and the Refuse list. If your tools list a Book tool (drip_book), call it with the art fields (family, palette, idea, signature, refuse). If not, write `BOOK.md` with those lines and keep going.
4. **Three thumbnail concepts** at 300x200, composition only: flat silhouettes and blocks of tone, no detail. Draw them as tiny SVGs in code (rectangles and circles for masses) and put all three on ONE `art_sheet({ files, sizes: [1] })`. They must differ in idea or composition, not in colour. Pick the strongest yourself and say which; the user can switch. Chosen means locked.
5. **Write `ART.md`** at the project root before the full piece: family, palette (hex), stroke widths, figure proportions (head size U and the multiples), the shared parts, the seed. It is the living spec, like `ICONS.md` for icons.
6. **Build in code.** `art/src/kit.mjs` holds the palette, the rng, the figure builder, the props and the rhythm helpers. `art/src/<name>.mjs` imports the kit, composes the scene from a seed and writes `art/out/<name>.svg`. See `art/worked-example` for a complete generator. Rules for the code:
   - Geometry is computed from a few numbers (a unit U, a canvas, anchors). Never write out path data you remember; it carries someone else's drawing and cannot be edited.
   - Named layer groups in z-order: `bg`, `rhythm`, `ground`, `props`, `figures`, `fg`. A prop that must pass in front of a figure goes in `fg`.
   - Round coordinates to one decimal. One `<path>` per colour region where it is natural.
   - A seed drives every random choice (hair, jumper colours, wave phase, swirl placement). The same seed gives the same file, byte for byte.
7. **`art_lint`.** Fix every error; read every warning. Pass the project's palette (`palette: [...]`) and the `family`.
8. **`art_sheet`** at full size (`sizes: [1]`), then `[1, 0.25]` on light and dark. Look as a client: what is the first thing you see? Does the idea read at 25%? Does any colour touch another by a hair? Fix, rebuild from the script.
9. **The set.** Variants reuse the kit: the hero (1200x800), two spots (4:3 and square), an empty state (a single figure and one prop, lots of white). Same palette, same figure builder, same prop shapes, a different seed and composition. A set that needs new parts is a new family.
10. **The critic once, only when the critic is on (`/drip:settings`) or the user asks.** `critic_prepare({ kind: "art", targets: [<sheet file>] })`, then the `drip:critic` agent, then `critic_record`. Give it the Book and the sheet, never the conversation.
11. **Export.** `art_export({ file, sizes: [1, 2], formats: ["webp", "png"] })`. SVGO shrinks the SVG when installed. Ship the SVG for the web where it is inlined or used as an image; ship WebP and PNG where a raster is required. Update `ART.md` and `drip_end`.

## The craft

### One idea, one family
An illustration says one thing. Write the sentence before the first shape. Then pick the family that suits the sentence: warm and human (flat geometric, mid-century), loud and printed (risograph, cut paper), fluid and modern (swirl line-art), confident and bold (Matisse), technical (isometric), serious and quiet (editorial portrait). A family is a set of rules, not a vibe: its palette rule, shape vocabulary, stroke rule, figure proportions and texture all apply together. Mixing two families gives the in-between look nobody can name.

### Palette
- 5 or 6 flat colours plus white (or the family's ground) and one neutral for line work. Choose them from the brand: one colour is the brand's, two or three are close neighbours or a complement, one is near-black ink, one is a warm light.
- Colour is assigned by role, not by object. Ink for hair, shoes and the ground line; one warm colour for skin-adjacent areas; one prop colour per prop; a calm colour (white or very light) for most of the canvas.
- Test the palette on `palette_check` for contrast of ink on the lightest colour (at least 4.5:1) so details stay legible.
- Near-duplicates are forbidden: two blues less than a visible step apart are one colour. `art_lint` clusters colours within dE 3 as one.

### Shape vocabulary
Geometric primitives, used large: circle, half-disc, arch, triangle, square, rounded rectangle, a single wavy band. Each piece of the scene is one of these or a clean union of two. Shapes are generous: the largest is 8-10 times the area of the smallest. Corners are either exactly square or fully round; the half-radius in between is the template look.

### Line
Line work is a texture, not the drawing. In flat families the lines are thin, grey, and never touch the colour shapes' edges as outlines. In line-art families the line is the drawing: one weight, one continuous path where possible. Pick the widths first (hairline, line, bold) and use only those. Details in `art/swirls`.

### People
Figures carry the warmth. Small head, long limbs, simple torsos, hands that touch the prop. They are built from primitives to numbers (`art/figures`). Faces are two dots or nothing; no mouths, no eyebrows, no noses. Skin is a palette colour, never a realistic tint, so the cast reads as a design system and not as a portrait of a group.

### Composition
One focal point, three groupings at most, a ground line, calm space around the group. Details in `art/composition`.

### Texture
Only where the family calls for it: grain on risograph, rough edges on cut paper, a 3-tone face on isometric. Texture is made from real dots, lines and a seeded jitter, never from filters, except the one grain filter risograph may use.

## Slop tells for vector art

| What AI-made vector art does | The fix |
|---|---|
| A gradient behind everything (indigo to pink) | Flat colour, always. A gradient needs the Book's permission. |
| Bubble people with no joints, three identical clones | Two-bone limbs from primitives; each figure gets its own pose, hair and colours from the seed |
| Ten colours, none of them chosen | The palette is fixed in `ART.md`; `art_lint` fails the extras |
| A different line weight on every shape | Three widths at most |
| Floating confetti, plus signs and stars everywhere | One rhythm layer: swirls and one dot grid. Count the decorations; if removing them does not hurt, remove them |
| Smiling faces, eyebrows, noses | Two dots, or no face |
| Isometric mush: shadows going three ways | One light, 3 tones per face |
| The laptop-and-lightbulb cliche | A prop from the client's subject: its product, its material, its verb |
| Everything centred and equal | One focal point, one area of calm, uneven group sizes |
| A drop shadow under the whole scene | One ground line. Never a shadow |
| Letters and UI text drawn in the art | Keep text in the page; `art_lint` rejects `<text>` |
| It dies at 25% | Fewer, bigger shapes. Test at 25% before polishing |

## Done when

- [ ] The idea is one sentence, and the piece shows it.
- [ ] One family, one palette written in `ART.md`; `art_lint` has no errors for that palette and family.
- [ ] The script in `art/src/` regenerates the SVG from a seed, and the set shares `art/src/kit.mjs`.
- [ ] On `art_sheet`: reads at 25%, holds on the dark ground, no hairline gaps between colours.
- [ ] Named layers `bg`, `rhythm`, `ground`, `props`, `figures`, `fg`; at most 3 stroke widths; no gradient, filter, text or raster (unless the family allows a filter).
- [ ] The user chose (and the critic saw the sheet, if it's on).
- [ ] Exported SVG plus WebP/PNG at 1x and 2x.

## Reference files

- `drip_guide art/styles`: the eight style families, each with palette rule, shapes, stroke rule, figures, texture and a never-list.
- `drip_guide art/figures`: building people from primitives, with proportions in numbers.
- `drip_guide art/swirls`: swirls, dot grids, continuous strokes and rhythm.
- `drip_guide art/composition`: formats, the focal point, scale, calm, the ground, and designing a set.
- `drip_guide art/worked-example`: a complete seeded generator for a style-1 team scene.

Related guides: `drip_guide icons/draw-icons` (drawn icon sets), `drip_guide color` (palettes and contrast), `drip_guide imagery` (where art sits on a page), `drip_guide logo` (marks).

## Sources

Method and construction rules written for Drip. The code-first workflow (a spec file, a shared parts file, sheets as the way of looking) follows the draw-icons method (ronykax/skills, Apache-2.0; see CREDITS.md). Style families are described in Drip's own words as rule sets; no artist's work is copied or traced.
