# Direction: committing to a visual world

A strong direction is specific enough that you would recognise the product with logo and words removed, and honest enough to serve the surface's job. It has one idea stated as a thesis, refuses the category default, and names a ground, ink and accent with jobs, a type voice chosen like an object from the subject's world, shape, depth and motion stances, and one memorable signature, committed at the mode's scale and written down before tokens. Ideas: `direction/alternatives`; genres: `direction/genres`.

## The procedure

1. **Load the choice**: `board_read` gives the card; reopen its anchors with `refs_view`.
2. **Name the genre** (`drip_guide direction/genres`). One genre leads; a second lends one named move, never tokens.
3. **Write the thesis**: the idea this surface owns and the default it refuses ("the schedule is the hero, set like a departure board; no marketing hero").
4. **Scene** from the brief decides light or dark. **Colour posture** (section 3); `palette_check` every text pair.
5. **Type voice** (section 4): `fonts_pair` with the adjectives as mood, `fonts_preview` with the real headline.
6. **Signature** (section 5); sketch the first viewport: what, where, what scale, where the action sits.
7. **Shape, depth and motion stances** (sections 6-7).
8. **Write the contract** (section 8) as the first section of `DESIGN.md`; **run the tests** (section 9); rework the part that failed, not the world.
9. **Hand over**: `drip_guide system`, tokens with `palette_generate`, `drip_mark` step `system`.

## The craft

### 0. Ambition and the lock
Default is **bold within the Book**: follow the Muse in `BOOK.md`, carry its Signature everywhere, finish to the craft bar; `loud` only if asked; `conservative` = the standard done perfectly (`drip_guide rules/ambition`). The chosen direction is **locked**: sharpen it, never swap its idea, palette or type. If it can't carry the content, ask.

### 1. Ambition by mode

| | Persuade | Experience | Operate | Read |
|---|---|---|---|---|
| World may own | whole page | everything | type, palette, density, one signature | the frame: masthead, rail, ground, code and table setting |
| Stays standard | offer and action legible in first viewport (1280x800) | a way to navigate and leave | layout, navigation, controls, states | reading order, navigation, column (60-75 characters, body 16-18px) |

### 2. Commitment
- **Prove, don't claim**: show the subject working; labelled demo data is fine, never invented customers, metrics or prices (`drip_guide imagery`, `drip_guide productshots`).

### 3. Colour posture

| Posture | Coverage | Use |
|---|---|---|
| Restrained | tinted neutrals + one accent under ~10% | Operate, Read, product Persuade |
| Committed | one saturated colour on 30-60% | strong brand, Operate shells |
| Full palette | 3-4 named colours with jobs | consumer, kids, events, categorised data |
| Drenched | the ground is the colour | launches, campaigns, Experience |

On Operate colour still does jobs (shell, states, series, selection); grey plus one blue button is the default, not restraint. Hues come from the subject's world (`drip_guide color`).

### 4. Type voice
- Roles: display, text, optional outlier; two families at most.
- **Choose like an object**: what the subject's world prints with (timetable: condensed grotesk; pharmacy label: plain sans, tabular figures; wine list: old-style serif; race bib: heavy extended sans). `fonts_pair`, `fonts_search`.
- Saturated defaults (Inter or Geist as display, Space Grotesk, DM Sans, Fraunces, Playfair Display, Instrument Serif) need a reason no other face meets. Workhorse faces suit Operate and Read. Heads are one weight and colour. See `drip_guide type`.

### 5. The signature
The product's strongest real thing, at its best, on the first screen. Weak: gradient blob behind a screenshot. Strong: the late-invoice list chasing a payment, live. **Memory test:** what would a visitor describe after one viewport? A mood ("premium") means no signature.

### 6. Shape and depth stance
One per direction, never mixed, no cards in cards.

| Stance | Radius | Separation | Depth |
|---|---|---|---|
| Ruled | 0-2px | 1px rules, heavier at major breaks | none |
| Soft | 8-16px, inner = outer - padding | tinted surfaces, lightness steps | soft shadow on raised things only |
| Hard | 0px | 2-3px ink borders | hard offset shadow (4px 4px 0) on interactive only |
| Layered | 12-20px | lightness steps on dark | elevation by lightness, not glow |

### 7. Motion stance

| Stance | What moves | Durations |
|---|---|---|
| One moment | one orchestrated entrance or signature interaction | each element up to 300 ms, staggers 30-60 ms |
| Responsive | press, hover, drag; one character moment | 150-300 ms, springs on the primary action only |
| Still / Cinematic | state changes only (120-200 ms) / the work itself (Experience) | with a reduced-motion path |

Details: `drip_guide interaction/motion`.

### 8. The direction contract
About 150 words, seven blocks (last: the genre's `breaks_if`). Top of `DESIGN.md` under `## Direction`; never in code or markup.

```
## Direction: Door counter
THESIS: The live crowd number is the hero, read like an instrument. Refuses the dramatic climber photo and the motivational headline.
WORLD: Swiss / instrument. Dark (#121416) ground, bone ink, one amber for the live number and "now", pale blue for booked. A grotesk (500) for reading, a tabular mono for every number. Square, ruled, no shadows.

STORY: A climber sees how busy it is now and over 3 hours, picks a slot, books in two taps.
FIRST VIEWPORT: The number at ~30vw left, a 3-hour forecast bar right, the next 4 open slots as buttons under it; nav: wordmark left, "Book" right.
SIGNATURE: The door counter, live, with today's curve behind it.
REFUSES: Marketing hero, stock photography, glass cards, gradient glows.
BREAKS IF: warm paper ground · serif display · grain · centred type · drop shadows · radius over 4px · gradients.
```

Tokens and anti-genre ("Tasteful AI" is never a direction unless pinned): `direction/genres`.

### 9. The tests

| Test | How | Fails when |
|---|---|---|
| Competitor swap | Competitor's name on the page | it still works |
| Breaks if | Any `breaks_if` token in plan or CSS? | yes, no reason in `DESIGN.md` |

## Slop for this craft

General slop: `rules/slop-tells`. Here:

| Tell | Fix |
|---|---|
| Cream, serif, terracotta, or near-black plus one neon, unasked | ground and accent from the subject's materials |
| Terminal, bezel or ledger costume on a working screen | Operate: type, palette, density, one move only |
| A direction per section, or two genres hedged | one world, one genre, one borrowed move |

## Done when

- [ ] Thesis names what leads and the default it refuses; genre named; `breaks_if` in the contract.
- [ ] Light or dark justified by the scene; text pairs pass `palette_check`; signature in the first viewport sketch; seven-block contract in `DESIGN.md`; all tests pass.

## Reference files

- `direction/genres`: anti-genre and 19 genres, moves, values, `breaks_if`.
- `direction/alternatives`: candidates, pairings, axes, skeletons to refuse, sketches, the familiar option.

## Sources

Adapted from Impeccable (Apache-2.0), Hallmark, Taste Skill, UI UX Pro Max, Ilm-Alan/frontend-design, Thecsiz/tastemaker (MIT); inspired by Anthropic frontend-design.
