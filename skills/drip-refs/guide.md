# References: gather widely, pick on purpose, study up close

Good reference work: queries from three angles (what it is, what quality it should have, what world its audience lives in). Round one is wide: keep 15-30 distinct candidates, two contrasting readings per feel word. Then commit: pick the few that solve this brief, open them full size, zoom into the deciding part, and write what they do in numbers and names, including what each chose not to do. Studies come from several queries and designers, some outside the category. Each reference lends one move.

## The procedure

1. **Re-read the brief** (`drip_brief`): audience, job, feel, loves, hates, the rut. Hates and the rut say what not to collect.
2. **Write 4-6 query lines** (`drip_guide refs/queries`): direct (surface + category), quality-led (school + surface), `refs_site` on 3-4 shipped sites of the same kind (measured sizes), pattern (the hardest component), and a contrast pair per feel word (`playful toy ui`, `playful kinetic typography`).
3. **Search:** `refs_search` for direct and quality-led lines, with `category` where it narrows. Read the contact sheet.
4. **Fan out:** `refs_related` on your best query; 2-4 specific tags to `refs_tag`, pages 1-3. A shot that stops you: `refs_designer`.
5. **Pick:** `refs_pick` the 2-5 per sheet that solve this brief, each with a reason.
6. **View, zoom, study** each pick (`drip_guide refs/studying`): `refs_view`, `refs_zoom` on the detail, `refs_study`, with the image in front of you.
7. **Check the spread** (craft 5). Gaps: search another angle, repeat 5-6.
8. **Shipped evidence** for Operate and Read (`drip_guide refs/sources`): real sites as `image` items on the board.
9. **Summarise** in 4-6 lines what the studies share and where they split, then `drip_guide moodboard`. In `refs` mode stop here and offer the board.

## The craft

### 1. Counts

| Loop | Queries | Scanned | Kept (round 1) | Picked, studied |
|---|---|---|---|---|
| Full | `refs_site` on 3-4 sites plus 1-2 tags | 30-50 | 4-8 | 4-6 (gate: 4 from 3 designers/sites, 3 on-surface) |
| Component or section | 2-3 | 40-80 | 10-15 | 6-8 |

### 2. Round 1 is wide on purpose
Converging early gives one trend in three colours. Keep 15-30 **distinct** candidates (grounds, type voices, densities; ten near-identical dark dashboards count as one). Per feel word, 2 contrasting readings ("bold" as huge type and as a drenched colour field). Three or four images never stand for a direction.

### 3. Query writing
Dribbble matches titles and tags: nouns designers put in titles work, shared adjectives do not.

| Works | Doesn't |
|---|---|
| `bento grid landing page` (pattern + surface) | `modern landing page` |
| `brutalist web design` (named school) | `beautiful website` (taste words match nothing) |

Change one word between related queries; synonyms return the same shots.

### 4. Pick, view, zoom, study

```
refs_pick({ picks: [{ shot: "7", why: "type-led hero at ~180px, no imagery: the 'loud' feel without a gradient" }] })
refs_view("7")
refs_zoom({ shot: "7", region: "top-left" })     // or { x: 60, y: 10, w: 35, h: 30 }; image: 2
refs_study({ shot: "7",
  layout:  "12-col, headline spans cols 1-9 at ~180px, image bleeds off the right edge",
  type:    "condensed grotesk caps, display:body ~10:1, -2% tracking",
  color:   "#0E0E0E ground, one acid #D4FF3A on the CTA only (<3% of the surface)",
  density: "~25 words above the fold, 3 sections per screen-height",
  detail:  "nav links in the body face at 16px, on the headline's baseline",
  take:    "the 10:1 type ratio and the single acid accent",
  leave:   "the stock 3D render; it chose no secondary colour, and we keep that refusal" })
```

Named regions: `top`, `middle`, `bottom`, `left`, `right`, `center`, and the four corners. The tool answers "Too vague to count" naming fields to rewrite, and refuses a shot you have not `refs_view`ed.

### 5. No unearned praise, and a real spread
Before writing a quality word, find the value that earns it ("refined typography" needs a class, scale ratio, tracking; "restrained colour" an accent under ~10%; "strong hierarchy" a size ratio), else delete it. At least one field says what the design chose not to do. Every "A over B" names a real B. Would it apply to any modern site? Delete it.

Spread checklist:
- [ ] Studies from 3+ queries and 3+ designers (aim 5+), at most 3 per designer.
- [ ] Most studies are the thing being built; 2+ are shipped sites (Operate/Read: 2+ shipped products).
- [ ] 2+ grounds or colour postures, 2+ type voices, 2 readings per feel word.

### 6. Attribution

| Label | Means | Set by |
|---|---|---|
| `Candidate` | on a sheet, not chosen | the listing |
| `Agent Pick` | you chose it, with a reason | `refs_pick` / `refs_study` |
| `User Selected` | user starred or named it | `board_read` stars, the user's words, `loves` in the brief |

Say which is which when summarising. "Just pick for me" picks stay `Agent Pick`; never call them the user's taste.

### 7. Study, don't copy
One move per reference (grid, type relationship, colour proportion, way of showing the product); combine moves from 3+. Never lift illustrations, photographs, logos, copy, icon sets or a signature effect. Dribbble is concept art (perfect names, round numbers, no empty or error states): take composition, type, colour; for behaviour, density and states trust shipped products.

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| One query, the category name | 4-6 lines across angles plus contrast pairs |
| All picks from page 1 of popular | Fan out through tags (pages 2-3) and designers |
| "Clean layout, nice colours" | Values in every field |
| No restraint noted | Record what it chose not to do |
| Build is the most-liked shot with a new logo | One move per reference |

## Done when

- [ ] 4+ queries from 3+ angles, with a fan-out through `refs_related` and `refs_tag`.
- [ ] Every study went pick, view, zoom, study; 6+ studied from 3+ designers, each with values, a restraint and take/leave; spread checklist passes.

## Reference files

- `drip_guide refs/queries`: query patterns per surface, subject-world prompts, tags.
- `drip_guide refs/studying`: view and zoom, study fields, the praise check, good and bad studies.
- `drip_guide refs/sources`: sites beyond Dribbble, what each is for, how to capture.

## Sources

Built for Drip around its `refs_*` tools. Adapted from Impeccable (Apache-2.0), Hallmark (MIT), Taste Skill (MIT), UI UX Pro Max (MIT), buttonsprite/visual-direction-moodboard (MIT).
