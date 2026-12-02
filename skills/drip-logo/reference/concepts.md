# Logo concepts: cheap divergence, expensive builds

A concept is an idea, not a drawing. Write many sentences from minds that don't share context, cut hard, then draw.

## The concept sentence
One sentence: **what the mark shows + why that is this brand and no other.**
Weak: "A modern abstract shape suggesting growth". Strong: "The O of Orbit drawn as the single elliptical path the company's satellite flies".

Tests for every sentence:
1. **Competitor swap.** Put a competitor's name in. Still true? Not a concept.
2. **Literalness.** The dictionary picture of the name or category? Push two steps or drop.
3. **Style-free.** Remove "flat", "minimal", "bold": still makes sense? Styling one pun twice is one concept.
4. **Drawable in black.** Ideas that need colour or gradients fail.

## Discovery: what the intake did not give you
- **3-5 adjectives** are the best input; each is a visual cue (sharp or round, heavy or light). Plus 2-3 to avoid.
- **What it really sells** and **the five-year scope**: the mark must not box in expansion.
- **Equity and limits**: what must survive; embroidery, one-colour print, signage; a shorter name people already use.
- **Warning signs.** "Total freedom": ask for two marks they like and dislike. "Show everything we do": one signpost, detail goes to imagery. "Pop, modern": ask what it means.

## Word map (before the sentences)
Write the name, offering, adjectives, promise; branch each into nouns, metaphors, opposites, places, materials, processes. Circle where two branches meet (promise "protection" x a name starting with T: a T whose bar is a shield's top edge); turn the best 6-10 into sentences. No visual clue: use keys that have a form (connection, speed, care, balance, growth, openness, precision).
Name mechanics: a s w g k R M W interlock well, i l I give nothing; a digit can share curves with a letter (D and 4).

## Mark types (explore at least 2; no type over half the concepts)

| Type | Source / risk |
|---|---|
| Wordmark (up to ~10 letters) | A letter that carries the idea; generic if not customised |
| Lettermark | Shared strokes, negative space; initials are rarely ownable |
| Letterform symbol | First letter's structure meeting a product behaviour |
| Pictorial | Only when the object is unexpected for the category |
| Abstract | A product behaviour (rotation, fold, split); needs exposure |
| Combination | Symbol derived from a wordmark letter; halves share DNA |
| Negative-space | Two linked silhouettes sharing an edge; hardest, forced if the pair is not linked (`logo/techniques`) |
| Emblem | Heritage, sport, games; dies small, needs a 16px form |
| Mascot | Kids, games, community; needs a head-only icon |

**Choosing**, first strong yes wins: short distinctive new name, wordmark; long or hard to say, lettermark or letterform plus wordmark; a vivid ownable image, pictorial; an idea with no object, abstract (needs exposure); mostly an app icon, letterform first; heritage or craft, emblem with a simple inner symbol; warmth or play, mascot.
- Pictorial: the characteristic view in silhouette, cut to geometry.
- Combination: symbol and lockup designed as a pair, sharing stroke weight, radius, angles without duplicating. Names over ~10 letters: a stacked lockup plus a monogram.

## Where ideas come from
4-6 lenses per brief: the name (letters, sound, etymology), product behaviour (cuts, joins, sorts, spills), origin (place, founder's trade), tension (exact + warm), negative space (only when both readings are good), a reference outside the category, an unexpected pairing.

## Reference library (`logo_library`)
1,432 classified logos; search by `mark_type`, `technique`, `industry`, `mood`; the study sheet lays exemplars side by side.
- **Before concepts**: the category summary shows the dominant types, colours, techniques: the default to break (feeds `logo/cliches`).
- **Before a technique**: 5-8 exemplars, read their paths (`logo/techniques`).
- **Before building**: search the subject. Same noun and technique already there: push or drop.
- It skews to tech: for food, fashion, health search by subject and technique and use `refs_*`. Exemplars cluster at few nodes. Study only; resemblance afterwards means change yours.

## Parallel concept agents
Agents that share context converge, so:
1. Write the brief block once: name and meaning, where it lives, competitors, avoid list, 3 attributes, category clichés from `logo/cliches`, the sentence rules.
2. Pick 3-4 **directions** by what the mark leads with: A the name's letters, B product behaviour, C origin, D unexpected pairing.
3. Launch one `general-purpose` Agent per direction **in a single message**, each with the brief plus ONE direction. Each returns 3 concept sentences, a one-line risk each, and a rough black SVG each (`brand/logo/concepts/<dir>-<n>.svg`).
4. Never show one agent another's output. Merge into 9-12 concepts.

Prompt shape per agent:
```
You are one of four identity designers working separately. Brief: <brief block>.
Your direction only: <direction>.
Write 3 concepts: one sentence (what it shows + why only this brand), one risk, and a rough black SVG
(viewBox 0 0 256 256, solid fills, 8 nodes or fewer per closed shape, no <text>, filters or gradients).
Organic shapes are one path. No clichés from this list: <list>.
Save to brand/logo/concepts/<dir>-<n>.svg and return sentences and paths.
```

## Concept module and sheet
`brand/logo/concepts.mjs` exports one function per concept returning SVG, with shared helpers (grid constants, `logo_outline` paths, a `frame()`); a small script writes the SVGs and feeds `logo_sheet`. Per direction: lockup on light and dark, icon large and small. Black only on the first sheet.

## Iterating
- Thumbnails at 64-128px force silhouette thinking; try 15-30 micro-variations before cutting.
- Never overwrite: `concept-a-v1.svg`, `-v2.svg`; compare pairs on `logo_sheet`, iterate from the winner. Flip sketches horizontally to expose adapted-to proportions.

## Scoring and cutting (you, against the Book)
Score 1-5 on Idea (passes all four tests), Distinction (nothing in the category or peer set looks like it), Simplicity (3 elements or fewer), Relevance (attributes, where it lives), Small-size strength (clear at 32px).
- Cut anything with 1 or 2 on Idea or Small-size strength, whatever the total. Cut same-idea duplicates.
- Keep 8 for the sheet, from 2+ routes. **Build the top 3 that differ most**; if they are variations of one idea, build the best plus the next distinct idea.
- For each well-scoring cut concept, one line: why it lost. Never graft a loser's feature onto the winner.

## Showing concepts
Only after the one critic round, only finalists, at equal fidelity. One line each: "1. Spill: paint escaping the selection box. Critic 8/10. Risk: needs the frame to read at 16px." Your pick first, then one AskUserQuestion.
