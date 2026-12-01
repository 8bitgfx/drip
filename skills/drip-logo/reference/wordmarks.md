# Wordmarks and lettermarks

A wordmark is the name made into an object: a typeface chosen for structure, ending as outlines, kerned by eye, with one or two deliberate interventions.

## 1. Choose the register before the font
Choose what the brand rejects, not what the category defaults to.

| Register | Reads as | Default for | Pitfall |
|---|---|---|---|
| Geometric sans | Rational, modern | Tech, SaaS, fintech | Everything in tech looks like this |
| Transitional serif | Established | Law, finance, publishing | Stuffy; "tasteful AI" with cream |
| Old-style serif | Literary, crafted | Food, books, craft | Soft "Fraunces" look is everywhere in AI output |
| Script / lettering | Personal | Food, beauty, events | Unreadable small; needs real lettering skill |

## 2. Shortlist and preview with the real name
- `fonts_pair` with the 3 brand attributes, `fonts_search` for 4-6 candidates.
- `fonts_preview` with the actual name at display size in lowercase, Title and caps. The name decides: "Mill" needs distinct i and l; a beautiful g is worthless for "Drip".

## 3. Outline with `logo_outline`
It turns text into SVG paths and returns metrics (ascender, cap height, x-height, baseline, advance widths). `<text>` through `<img>` can't load fonts; path data renders identically everywhere; metrics align lockups (`logo/deliverables`). Keep one glyph per subpath group so letters kern individually.

## 4. Kern and track by eye, at display size
Default kerning is too loose and uneven at logo size.
- **Tracking**: lowercase tightens 1-3% of the em; caps need +4 to +10% then individual kerning.
- **Equal white area, not distance.** Straight-straight (n|n) widest, straight-round (n|o) 70-80% of that, round-round (o|o) 50-60%; diagonals (v, w, y, A, V) tuck closer.
- **Problem pairs**: `Tr Ty Te Yo Wa Av LT AV rn ri fi ly`. "rn" must not read as m, "cl" as d, "vv" as w.
- **Blur test** (or 32px) shows clumps and gaps; **flip test** (upside down) shows shapes.

## 5. Customise: one or two deliberate moves
One move that carries the concept beats four that decorate.

| Move | Example | Watch for |
|---|---|---|
| Unique letter | Single-storey a, e bar at the symbol's angle | Letter test |
| A cut | Slice through the stems at the symbol's angle | At least 16 units at master size |
| Ligature | Two letters sharing a stroke | Must not form a new letter (rn to m) |
| Terminal treatment | All terminals cut at 30°, or one radius | Apply to every terminal |
| Integrated symbol | The i's dot, the o's counter, the y's tail carries the mark | Survives without colour |

Then re-harmonise weight, width and spacing.

## 6. Lettermarks and legibility
Initials are rarely ownable; they need an idea (shared stroke, negative-space second letter, the brand grid). Draw them, don't set them; test as a 16px favicon from the start. Tests: letter, name (1 second), small (80px wide, every letter distinct), reversed (stems 3-6% thinner).

## 7. Licences
OFL fonts (most Google Fonts) allow outlined logos; record font and licence in BRAND.md. Commercial fonts: check the EULA for logo use; if unknown, ask. Never commit a commercial font file.

## Done when
- [ ] Register chosen against what the brand rejects; 2-3 faces previewed with the real name.
- [ ] Outlined with `logo_outline`, metrics noted; kerned at display size, blur and flip tests even.
- [ ] One or two customisations tied to the concept; letter test passes; font and licence in BRAND.md.
