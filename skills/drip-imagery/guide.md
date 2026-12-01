# Imagery

Good imagery shows the real thing: the place, the food, the object, the hands at work, the product running. Every picture has a job a sentence could not do, sits at a size that lets it do that job, and shares one light, one grade and one treatment with every other picture on the page. Every file has a known licence and the page loads fast on a phone. Cover the copy and the pictures alone should still say what the business is.

**First stop for hero and background images: Imageory** (`images_search` tries it first): curated free images, each with its prompt. Adapt that prompt with `gen_image` in the direction's colours.

## The procedure

1. **Write the shot list first.** One line per slot: what it shows, the fact it adds, ratio, displayed size. A slot with no nameable subject is cut, not filled. Example: `hero | drum roaster mid-roast | 16:9 full-bleed | proves it is a real roaster`.
2. **Ask for the user's own material first** when the brief names a real business, person or product. One short message, once (wording in `imagery/sourcing`).
3. **Capture the product if it exists:** `fitcheck_shot` its local URL. Built mock UI: `drip_guide productshots`.
4. **Check generation:** `keys_status`, `gen_providers`. No provider: say so once (wording below) and plan no slot around it.
5. **Decide each slot** with the table below.
6. **Find** (`images_search`, then `images_save`): `imagery/sourcing`. **Generate** (`gen_image`, 2 to 4 variants, one style block for the set): `imagery/prompting`. Shaders, art, mockups, 3D: `drip_guide studio`.
7. **`palette_from_image`** on the hero. If it fights the direction's palette, change the picture or treatment, not the palette.
8. **Treat and place:** one treatment, crops in CSS, scrims only where text sits (`imagery/treatment`).
9. **Wire for speed and access** (craft 8, 9), then `fitcheck_shot`; check every crop at 390px.

## When the product has no photos yet

Never draw the product yourself. In order:
1. **Slot the real material** (CAD renders, prototype photos, screenshots): a labelled slot at real size, listed in the hand-off.
2. **A device or screen:** real screenshot through `mockup_render`; **a real model (.glb):** `scene_render` with `type: "model"` (`drip_guide studio`).
3. **Drawings only if asked:** a constructed technical drawing (one projection, outline 2px, details 1px), never a doodle.
4. **Or lead with something else:** a photo of the problem, the claim in type, a real number they gave.

## Find, generate, ask or build

| The slot shows | First choice | Second | Never |
|---|---|---|---|
| A real business | The user's photos | Found photos of the same kind of detail, listed as stand-ins | A stock room passed off as theirs |
| A software product | A capture of the real product | Built faux UI (`drip_guide productshots`) | Laptop-on-desk stock |
| A physical product, no photos | The user's renders or CAD | Found photos of the same kind of object | A drawing of it |
| An abstract service | Type set large, or a real scene where it happens | A generated still with one concrete subject | Gradient blob, lightbulb |
| People | The user's team photos | Hands, backs, people out of focus at work | A stock face labelled customer or teammate |
| A texture or ground | `gradient_mesh` | Flat palette colour | Aurora behind text, a generated "infographic" |

**No image provider key:** say it once, then carry on.
> I can find licensed photos now. For generated images I need an image provider key: run `/drip:settings` and pick "Add API keys", or I can open the key page. Or send your own photos and I will use those first.

`keys_open` only on a yes; never block the page on a key.

## The craft

### 1. Subject beats mood
Deletion test: if the page says the same without the picture, it is decoration. Do: loaves leaving the oven at 6am. Don't: a sunrise over fields, a handshake.

### 2. Scale

| Placement | Minimum size | Source width |
|---|---|---|
| Full-bleed hero | 100% width, 60-100% of the first screen tall | 2400px long side |
| Hero beside text | 50-60% of the container, 60-75% of screen height | 1600-2000px |
| Section image | 6 of 12 columns, 400px+ tall | 1200-1600px |

One dominant picture per screen or a true set in one row.

### 3. Composition and crop
Ratios: 21:9 or 16:9 heroes; 3:2 section images; 4:5 beside text and phone heroes; 1:1 grids. One subject per frame; leave the calm side for the headline. Crop in CSS; give wide heroes a 4:5 phone crop with `<picture>`.

### 4. One visual world
One light, one grade, one treatment, one radius; judge every image against the hero.

### 5. Text over images
Contrast is measured on the pixels behind the text: 4.5:1 body, 3:1 for 24px+. Scrim only on the text side (`imagery/treatment`); re-check at 390px or move the text below the image. Don't: a 60% black overlay over the whole photo.

### 6. Illustration and 3D
Illustration only when the brand owns a style or the subject cannot be photographed: one style block, the system's palette. 3D only when the product is 3D. Don't: a style per section, drawn SVG scenes, floating blobs.

### 7. Licences and credits
Every found image goes through `images_save`; never hotlink or write a URL from memory. Unknown licence, NC or ND: drop it. Details: `imagery/sourcing`.

### 8. Performance
- AVIF, WebP fallback; SVG for icons and logos. Hero under 400 KB, others under 250 KB, at most 2x the shown width.
- Hero eager with `fetchpriority="high"`, never lazy (it is the LCP); others `loading="lazy"`, as `<img>`, not CSS background; `width`/`height` or `aspect-ratio` on every image.
- Video: `autoplay muted loop playsinline`, a `poster`, under 2 MB per 10 seconds, a pause control past 5 seconds.

`srcset`, `sizes` and `next/image` code: `imagery/treatment`.

### 9. Alt text
What the picture tells the reader here, under 125 characters, no "image of". Decorative: `alt=""`. More: `drip_guide a11y`.

## Slop for this craft
See `rules/slop-tells`.

| Tell | Fix |
|---|---|
| Purple-blue abstract hero art, orbs; drawn SVG people | A real subject, or a mesh gradient in the direction's palette |
| Five pictures, five lights; thumbnail-size hero | Re-pick against the hero; make it the largest thing |
| Text baked into a generated image; plastic skin, warped hands | Generate without text, set it in HTML; regenerate or find a photo |
| Logo wall of unnamed companies; 4 MB hero PNG | Remove it; AVIF/WebP under 400 KB |

## Done when

- [ ] Every slot passes the deletion test; the hero is the largest visual on the first screen; one light, grade and treatment.
- [ ] Text over images reads at 4.5:1 at 1440 and 390; phone crops keep the subject.
- [ ] Every found image saved with `images_save`, required credits shown; stand-ins listed for the user to replace.
- [ ] Hero eager, others lazy, all with `width`/`height` and alt or `alt=""`.

## Reference files

`drip_guide imagery/prompting` (prompt anatomy, set consistency, review); `drip_guide imagery/sourcing` (asking, queries, sources, licences, credits); `drip_guide imagery/treatment` (crops, scrims, duotone, grain, responsive code).

## Sources

Hallmark, Taste Skill (MIT) photos and performance references; Impeccable (Apache-2.0); UI UX Pro Max (MIT).
