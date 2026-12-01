# Product shots: bento grids

A bento grid is one picture made of tiles, not five demos side by side. Most quality is decided before any tile is built: which tiles show UI, which one leads, what sits next to what.

## The rules

1. **Not every tile is UI.** A third to a half show product UI; the rest are other kinds (table below).
2. **One hero tile** (two columns or rows) carries the main idea. Equal tiles only when every neighbour differs in kind and weight.
3. **A UI tile shows one component, not a window,** at real size or larger. Window chrome appears at most once, on the hero.
4. **Neighbours contrast** like a checkerboard (picture next to number, dense next to calm).
5. **Big type is a tile.** A stat tile: one real number at 48 to 72px, a short lead ("Up to"), a one-line label, at most one coloured glyph; real figures, never "10x"; `white-space: nowrap`.
6. **Copy is short and outside the picture:** a 1 to 4 word title or one sentence plus at most one supporting sentence, page type 17 to 24px.
7. **One frame, varied contents:** shared radius, gap, padding and copy position (all top or all bottom). One family: rounded tiles on a gap, or a ruled grid (one container, 1px rules, no gaps).
8. **Say each thing once:** no string, avatar, colour mark or chrome repeats between tiles.
9. **Grounds:** one shared surface, one photo, accent or inverted tile as punctuation; never the same gradient in every tile.
10. **Motion has one place to lead.** A feature grid: a tile does one small thing once as the grid enters, staggered 80 to 120ms, or on hover for that tile alone. A hero grid may give its lead tile a short cursor story; the rest hold still.
11. **Each picture is designed at its own width,** shown 1:1; never one scaled canvas.
12. **Narrow, it recomposes:** a phone column stacks, hero first; each UI picture gets a compact composition; text 10px+ at a 320px viewport.

## Kinds of tile

| Kind | Holds | Example |
|---|---|---|
| **Hero UI** | The one real screen, cropped per `productshots/frames` | Checkout, editor |
| **One component** | A single control or panel cut by the tile | Command row, locale picker |
| **Stat** | One big number, lead, label | "Up to 18 hrs", "14m" left on SLA |
| **Statement** | One sentence in large type, a coloured icon | "Works offline." |
| **Object** | A card, chip, keycap or device lit from one side | A payment card |
| **Diagram** | Abstract picture of the feature, one stroke weight in the grid's ink | Nodes and lines, heatmap |
| **Collection** | Many small marks bleeding off an edge | Integration logos |
| **Photo** | Licensed photo (`images_search`), type over the quiet part | Product in use |

Five tiles usually want: a hero UI, one or two components, a stat or statement, an object, a diagram or collection.
- **Objects:** one light source, a shadow that agrees with neighbours; a payment card keeps real anatomy (chip about an eighth of the width, a third down; number and name along the bottom; network mark bottom-right).

## Layouts

| Layout | Shape | Use for |
|---|---|---|
| **Hero and strip** | A row of 2/3 + 1/3, then three equal tiles | Default for five or six features |
| **Big square** | Four columns, a 2x2 hero, small tiles round it | Many features, one flagship |
| **Staggered pair** | Two columns, tall and short alternating | Four to six claims with photos |
| **Ruled** | One rounded container, 1px rules, mixed spans | Technical and developer pages |

Align each picture to its tile's copy gutter; never centre a picture nearly as wide as the tile.

## Plan before building

One row per tile: span, kind, the one thing it shows, its words. Check UI share, the hero, same-kind neighbours, repeated strings; then inspect each tile at the widest and narrowest host widths.

## Building it (React + Tailwind v4)

```tsx
<section className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
  <article className="col-span-2 overflow-hidden rounded-3xl bg-surface p-8 max-md:col-span-1">
    <h3 className="text-xl"><b>Shared inbox.</b> <span className="text-ink-2">Every thread in one place.</span></h3>
    <div className="relative mt-6 h-72">{/* hero UI picture, bleeding off right and bottom */}</div>
  </article>
  <article className="rounded-3xl bg-surface p-8">
    <p className="whitespace-nowrap text-6xl tabular-nums">14m</p>
  </article>
</section>
```

Copy is page HTML beside the picture, never inside its image role. Each picture measures its slot (container queries).

## Bento slop

| Tell | Fix |
|---|---|
| Six tiles, each a tiny window with traffic lights | One hero window; the rest components, stats, objects |
| Every tile: tinted-square icon + title + two grey lines | A specific product moment per tile |
| Same purple-blue gradient in every tile | One shared surface, one punctuation tile |
| Stat pinned to the bottom with a void above; copy position varies | Number close under its copy; one position |

## Check

- [ ] A third to a half UI, one hero, no neighbouring windows, no repeats.
- [ ] Shared radius, gap, padding, copy position; stats real, one line; titles 17 to 24px.
- [ ] One place leads motion; reduced motion holds still; readable at the narrowest width.
