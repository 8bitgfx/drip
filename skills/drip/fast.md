# Drip fast loop

The order of work for a page. What good looks like: `taste.md`; finish bar: `drip_guide craft`, `drip_guide apple`.

## Roles
- **You direct** (Opus is best): look, decide, choose pieces, write specs, judge shots, fix small things (under 40 lines) yourself. A bigger write is refused with a pointer to a builder.
- **drip:builder** (Sonnet) writes the code: one or two per page (`build_prepare` groups the sections). Fixes go back to the builder that wrote the section via SendMessage; never relaunch one.
- **drip:helper** (Haiku) only for a long mechanical job; installs and downloads are tools (`pieces_install`, `images_save`).
- **drip:critic** (Sonnet) runs once, on the finished page, before `drip_end`, against the Book.

Cost is calls times context: batch calls (Code Mode), keep pictures few and small, send ONE fix list after the page check.

## The words
- **piece:** a finished component from a proven library: `components_find({ need })`, `pieces_preview` (one sheet), `pieces_install`. Plain-HTML pieces: `parts_list` / `parts_preview` / `parts_get`.
- **the Book:** `drip_book` writes `BOOK.md`: the Muse, the one idea, the Signature, what the design refuses.
- **the deal:** `layout_deal` offers a hero layout, palette, type and a pool of pieces per section: options, not orders. Reject any option on the refuse list. React + Tailwind for software, gaming and tech, one static page otherwise (`stack` overrides; `surface: "app"` deals app pieces).
- **the turn:** the whole page is built in one turn; the hero gets its own check first. Stop after the hero only if the user asks.

## The hero
1. **Look, then stick to it.** `refs_site` on 3-4 shipped sites people compare this with (plus the client's current site with `before: true` for a redesign) and `refs_gallery`. **Study** the 3 best in ONE `refs_study` call: layout, type, colour, density, the move to steal, take and leave, `motion`. `build_prepare` refuses until three are studied.
2. **Book.** Pick the Muse (`muses.json` or a studied designer), then `drip_book({ muse, idea, signature, refuse, ... })`; answer its swap-test question.
3. **Deal.** `layout_deal({ kind, trade, has, book, out: "<new folder>" })`.
4. **Ask once** ("The questions"), then `drip_brief` with the answers.
5. **Choose by eye.** Search every section's need in ONE `drip_execute`, then ONE `pieces_preview` of the best candidates for hero and nav.
6. **Build.** `pieces_install` once, then ONE `build_prepare({ sections: [{ section: "hero", spec, piece, from }, { section: "nav", ... }] })` and launch its builders. `from` says what the hero takes from which reference.
7. **Check once.** `drip_serve`, then `fitcheck_shot({ url, hero: true })`. Fix anything BROKEN; numbers get one edit, not a round. Then on to the sections.

## The sections
8. One-line spec per section: idea, piece, picture, motion; no two neighbours alike. **Each section shows a different real picture**: `images_search`, make them (`art_generate`, `gen_image`, `mockup_render`), or ask for the user's work. `pieces_install` once, ONE `build_prepare` with every section (one or two builders, launched in ONE message).
9. Every section names the reference it follows in `from`.
10. `page_stitch` once when they finish. `fitcheck_shot({ url })` once; fix what matters as ONE list (a 1-2% number is no round), then one numbers-only shot. Show the page with its reference map (`build_prepare` printed it), run the critic once (`critic_prepare`), fix its blockers, then `drip_end`.

## A new round
A big change to the finished page ("make it 10x better", "redo it") is a new round: look again at sites clearly better at what's asked, search and preview pieces per upgrade, build through builders. "Better" means bigger real pictures, stronger composition and finished pieces, never hand-made imitations.

## The questions
You pick the references, the Muse, the direction and the deal, and say what you picked in one line; the user can redirect. Never make them choose looks, references or directions.
Ask only facts you can't look up that change the build (one `AskUserQuestion` round, at most 2, your recommendation first), often none:
- **Material:** what real screens or photos they can give. **What stays** (redesign): what they love and hate. **Scope:** which sections, when vague.

## Code Mode
For three or more similar calls, write one `drip_execute` script: `await drip.<tool>(args)`, loops, returns only what you need; `drip_search({ query })` gives argument names. Each call returns `{ text, data?, images }` and throws on errors.

```js
const needs = { hero: "fan of image cards", pricing: "pricing with monthly/yearly toggle" };
const out = {};
for (const [s, need] of Object.entries(needs)) {
  const r = await drip.components_find({ need, limit: 4 });
  out[s] = r.text.split("\n").filter((l) => l.startsWith("- [")).slice(0, 3);
}
return out;
```

Use it for component search, pictures, references and re-checks (`fitcheck_shot({ url, numbersOnly: true, section })`); not for anything you must see (`pieces_preview`, a full `fitcheck_shot`).

## Rules the tools enforce
- No UI before a look, a Book and a deal. No builder before 4 references and a pieces preview. Every section names its piece; homemade only as `custom: product-ui | data | brand-art | tiny | searched <what>` ("Pieces before homemade" in `taste.md`).
- A turn can't end with UI changed after the last `fitcheck_shot`. Every named piece is installed and imported.
- Past 150 own lines since the builders last ran, the rest goes to a builder. UI and `.drip/` files are never written from the shell.
- The critic sees the finished page once, with `BOOK.md`; give it facts, not defence. Fix blockers; a second round only if the user asks.
- Skip, ship or one more round only on the user's own words.
- No placeholders. Facts only the world can state (logos, quotes, counts, press) are left out; what the product decides (prices, plans, sample data) you write and list as assumptions.

## Talk and memory
Short: one line of assumptions at the start, the finished page at the end. Record reactions with `feedback_record`.
