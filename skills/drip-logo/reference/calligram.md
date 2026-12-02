# Route 5: the calligram (the word inside its object)

The word is drawn inside the silhouette of the thing it names: PEAR inside a pear, HORN inside a horn, the client's name inside the object they make. One letter per band, each letter swelling to fill its band so the edges of the letters *are* the object's outline. It is type-as-image (Scher) taken to its end: the letters are the picture and the picture is the letters.

**Use it when** the name and the object are one idea (a product, a fruit, a tool, a place's landmark) and the word is 3-6 letters. Longer names pair letters per band (`rows: ["CO","FF","EE"]`) or calligram a shorter word from the brand. **Skip it** when the object has no silhouette people know at a glance, or when the name only works read left to right at small sizes (keep a plain wordmark beside it).

## The six steps (calligram_draft does 1-4 and drafts 5-6)

1. **Sketch out the shape.** One closed body (`id="body"`), plus parts kept as drawn: stem, leaf, handle, spout. The silhouette must read alone at 32px: test it with `logo_test` before any letters. Flatten transforms into the path data.
2. **Separate by letter count.** One band per row, split by *area*, not height: the narrow neck gets a tall band, the wide body short ones. Override with `weights` (give a wide letter like M or W more) or `cuts` (exact edges) when a letter fights its band. Leave a small gap of ground between bands (`gap`, default 3% of the height): the gaps are what make the rows read.
3. **Place the letters.** A heavy, simple face (a black sans or slab: Archivo Black, Anton, a grotesk at 800-900). Thin faces, scripts and high contrast faces collapse under the warp. Upper case reads best; the order runs top to bottom.
4. **Fill each compartment.** Each letter is warped so its left and right sides ride the silhouette. Its counters (P, A, R, O) stay open as windows; they are what keep the letter readable once its outside edge is the fruit's.
5. **Refine the outline.** The draft is a raw warp. Redraw it like a letterer:
   - clean Béziers (few points, `logo/construction`), no stair-stepped polylines;
   - the same optical stroke weight in every band: a band twice as wide at one end swells its strokes there, so thin them by eye;
   - counters open and roughly equal in area across letters; an eye of the P no smaller than a gap;
   - joins where a letter meets the silhouette land cleanly, no slivers under 1/40 of the width;
   - the bottom letter rides the base curve (the R's leg can become the fruit's bottom), the top letter can hand off to the stem;
   - the kept parts (stem, leaf) share the letters' weight and corner radius.
6. **Ink the final form.** One flat colour on ground. `calligram_board` inks step 5 if there is no 6.

## Checks before it's done

- **Two readings at 64px:** squint once for the object, once for the word. Both must arrive without effort; if the word needs the caption, rebalance the bands.
- **Legibility over cleverness:** a letter that only reads because you know the word fails. Ask someone (or the critic) to read it cold.
- `logo_test` on 6-ink.svg: 16-32px is usually the plain mark or the object alone; say so in the deliverables.
- `calligram_board({ dir, title })` makes the six-step sheet (two columns, arrows, captions). It is the presentation for this route and the image for the critic.
- **Clichés:** a stock silhouette from an icon set, letters that keep their normal shape and just float inside the outline (that is a word *on* a pear, not a calligram), an outline stroke left around the letters in the final ink.
