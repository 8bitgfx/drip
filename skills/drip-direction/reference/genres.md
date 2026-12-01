# Genres: a working catalogue

A direction is one world inside a genre, named after the subject ("Departure board" is Swiss/technical). Name the genre, borrow its moves, copy its `breaks_if` into the contract: tokens that mean the build left the genre. Take the genre the Muse in `BOOK.md` points to (`drip_guide rules/ambition`).

| Mode / subject | Strong | With care | Wrong |
|---|---|---|---|
| Persuade: software, B2B | Product-minimal, Swiss, Editorial, Technical | Atmospheric, Bento | Glass |
| Persuade: consumer, community | Playful, Photographic, Retro print, Kinetic | Neubrutalist, Maximal | Luxury |
| Persuade: place (food, hotel, shop) | Photographic, Editorial, Organic, Retro print | Luxury | Technical, Terminal, Atmospheric |
| Persuade: AI / creative tool | Atmospheric, Editorial, Kinetic, Swiss | Technical | Glass, purple Aurora |
| Experience: portfolio, campaign, game | Kinetic, Brutalist, Maximal, Photographic, Atmospheric | any, with craft | Product-minimal |
| Operate: dashboard, admin | Data-dense, Product-minimal, Native, Swiss | Technical | Maximal, Glass, Neubrutalist |
| Read: docs, articles | Editorial, Swiss, Product-minimal | Technical | Atmospheric, Maximal, Kinetic |
| Kids, education; public service, health, legal | Playful, Retro print; Swiss, Product-minimal, Editorial | Neubrutalist; Organic | Luxury; Maximal, Atmospheric, Glass |

### 0. Anti-genre: "Tasteful AI"
Cream/beige ground (#F4F1EA, #FAF7F2), terracotta accent, polite serif display (Fraunces, Playfair Display, Instrument Serif) with one italic word, tracked mono eyebrows, centred hero, three cards, grain. Siblings: near-black + one neon + glow; purple-blue gradients with glass; Inter or Geist as the only voice. Only when the brief pins it; else the critic caps Appeal at 4/10. **Breaks if (you are in it):** three or more tokens together. Fix: palette from the subject's materials, a type voice with a point of view, structure from the content.

### 1. Editorial
Content leads. Asymmetric columns (5/7, 2:5, 3:7); 1px rules not boxes; display up to ~8-10vw; measure 60-75 characters; serif or condensed display; tinted off-white. **Breaks if:** #FFF with #000 · shadowed card grids · radius over 4px · centred body · icons in tinted squares · display under 3x body.

### 2. Swiss / International
Grid made visible. 12 columns, flush-left; grotesk heads and numbers at 10:1 over body; flat colour fields (one red, one black). **Breaks if:** cream · serif display · grain · centred type · drop shadows · radius over 4px · gradients · over 3 colours.

### 3. Product-minimal (modern SaaS)
Live HTML product UI as the hero at true size; 1px borders over shadows; one radius scale (6-10px); one accent on action. **Breaks if:** screenshot in a fake browser as hero · blobs or glass · shadow plus border · a second accent · unsupplied logo wall.

### 4. Data-dense / instrument
Tables before cards; controls 32-40px with 44px hit targets; tabular figures right-aligned; status colours only where meaningful; headline number shows history; one UI family, scale ratio 1.125-1.2; states 120-200 ms. **Breaks if:** unmeasured trend arrows · donuts for non-part-of-whole · cards where a table belongs · proportional figures in columns · motion over 250 ms.

### 5. Atmospheric / cinematic
Dark canvas; real output (images, waveforms, stills) carries mood. Ground in 2-3 lightness steps; at most two soft static colour blooms; one hue. **Breaks if:** glow shadows · glass cards · gradient text · animated blooms · a third hue · light ground.

### 6. Brutalist
Visible borders and cells; default or heavy grotesk; zero radius; instant states; black, white, one raw colour. **Breaks if:** soft shadows · any radius · gradients · transitions over 150 ms · pastels · removed focus states.

### 7. Neubrutalist
2-3px black borders; hard offset shadows (4px 4px 0) on interactive things only; flat saturated fills (3-4 colours); heavy condensed caps; press translates 2px, 120-150 ms. **Breaks if:** blurred shadows · gradients · 1px grey borders · muted palette · radius over 12px · hard shadows on non-pressable things.

### 8. Playful / toy
Radius 12-24px and pills; soft offset shadows; tinted bands; 3-4 named colours with jobs; rounded sans at heavy weights; one character moment, spring on the primary action only. **Breaks if:** zero radius · hairline-only separation · monochrome · serif display · bounce on every element · failing contrast.

### 9. Technical / blueprint
Construction lines and dimension strings with real measurements; blueprint blue with white lines, or paper plus one signal colour; mono figures with units; lines draw once. **Breaks if:** lines or numbers measuring nothing · scanlines, HUD frames · pill buttons · photo hero · warm paper with a serif.

### 10. Terminal / developer
CLI and infra marketing only, never a costume on Operate. Real commands with real output; a copyable install line as primary action; mono for code, sans for reading; one signal colour for "live". **Breaks if:** mono paragraphs · fake typing · neon green on black · glow · commands that don't exist.

### 11. Luxury / quiet
Generous space; photography carries it; small precise type; thin rules; high-contrast serif or light sans, wide tracking on short display only; monochrome plus one mineral accent; slow fades at the 300 ms ceiling. **Breaks if:** gold gradients · script fonts · a second accent · over ~40 words a screen · badges, emoji, stickers.

### 12. Organic / natural
Palette sampled from the real product or place (soil, bottle glass, linen); true-colour daylight photos; humanist sans or warm serif; ease-out. **Breaks if:** cream or sage-beige with no source in the subject · blobs or grain everywhere · neon · mono type.

### 13. Retro print (riso, halftone, letterpress)
2-3 inks overprinting into a third; photos through one ink or halftone; wood-type condensed caps; fixed rule weights (1pt, 5pt); texture on one surface. **Breaks if:** over 3 inks · untreated full-colour photos · gradients · soft shadows · texture everywhere · glass.

### 14. Maximal / collage
Layers on a hidden grid; marquees; cut-outs; 2-3 contrasting display faces with roles; clashing brights with legible pairs; pausable motion. **Breaks if:** primary action not visible on every screen · failing contrast · no reduced-motion fallback · one type voice · no grid.

### 15. Photographic
Few large photos, one treatment (true colour, mono, duotone); small precise text; deletion test: remove a photo and the page loses a fact. **Breaks if:** stock photography · more than one treatment · drawn illustration · two photo sections in a row · text on a busy image with no scrim.

### 16. Kinetic / type-led
Display at 10-20vw; variable weight or width shifts; one scroll or load type moment, static fallback under reduced motion. **Breaks if:** split-letter on every heading · more than one motion moment · display under ~8vw · no static fallback · imagery competing with type.

### 17. Native platform (Apple HIG, Material 3, Fluent)
System type roles; system controls and sheets; 8pt (Apple) or 4dp (Material) grid; semantic colours plus one brand accent. **Breaks if:** custom controls replacing system ones · decorative blur or glass · non-platform grid · novelty face in body.

### 18. Bento / showcase grid
One lead tile at 2x; unequal spans; every tile a real piece of the product; a tile may loop one real interaction (2.5-4 s), pausable. **Breaks if:** more than one bento · icon-plus-two-words tiles · equal tile sizes · random tile colours · fake charts.

### 19. Glass / spatial / aurora (rarely)
One translucent element (nav or control bar) over media; blur 12-20px with solid fallback; text on solid surfaces. **Breaks if:** more than one glass element · text on blur under 4.5:1 · aurora gradient filler · no solid fallback.

## One genre, no hybrids

"Swiss with a Brutalist edge" is a hedge; the critic marks it down under System. Borrow **one named move** if it doesn't break the lead genre's `breaks_if`; write genre and move in the contract's WORLD line.

## Checking the build against `breaks_if`

Before `critic_prepare({ kind: "build" })`: copy the list into `DESIGN.md` under `BREAKS IF`; search the built CSS and components for each token; remove or justify each hit in one line. More than two justified hits: the direction is drifting; tell the user.

## Sources

Condensed from UI UX Pro Max, Hallmark, Taste Skill, Ilm-Alan/frontend-design, Thecsiz/tastemaker (MIT), Impeccable (Apache-2.0).
