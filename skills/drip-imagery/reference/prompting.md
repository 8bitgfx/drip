# Imagery: prompting `gen_image`

A generator draws the average of everything it has seen. Write prompts like a shot brief for a photographer, not a wish. First: `gen_providers`, `keys_status`, the direction's palette, the slot (ratio, size, where text sits).

## Prompt anatomy

One short phrase each, in this order; skip none on a hero.

| # | Part | Example |
|---|---|---|
| 1 | Medium and format | "Editorial photograph, 35mm film look" |
| 2 | Subject, with material and state | "a cast-iron drum coffee roaster, beans tumbling in the cooling tray" |
| 3 | Action or moment | "steam rising, a gloved hand lifting the sample scoop" |
| 4 | Setting, specific | "small roastery, whitewashed brick, steel shelving" |
| 5 | Composition and camera | "wide shot from waist height, 35mm, subject in the right third" |
| 6 | Light: source, direction, time | "soft daylight from a high window on the left, morning" |
| 7 | Palette and grade, in colour words | "warm off-white, deep brown, one muted orange accent, low contrast" |
| 8 | Negative space | "large calm empty wall on the left half for text" |
| 9 | Exclusions | "no text, no logos, no people facing the camera, no lens flare" |

Name colours as a painter would ("rust orange"), never hex.

Before: "bike shop hero image, modern, high quality". After: "Documentary photograph, 35mm. A mechanic truing a steel bicycle wheel, spoke key in hand, in a narrow workshop with pegboard walls. Medium shot from the side, subject in the right third. Overcast daylight from the left. Muted greys, dark green, one yellow accent. Calm empty pegboard on the left for text. No text, no logos, no faces."

## Camera and light words

| You want | Say |
|---|---|
| Warm, editorial | "35mm film look, natural window light, warm off-white, slightly faded, fine grain" |
| Premium product | "three-quarter view, eye level, softbox from the left, white seamless" |
| Morning / night | "low sun from the side, long soft shadows" / "single practical lamp, deep shadows" |

## Consistency across a set

1. **Write a style block once** and paste it verbatim into every prompt: medium, camera, light, palette, grade, exclusions. Only subject and action change.
   ```
   STYLE: Editorial photograph, 35mm film look, soft window light from the left, warm off-white and deep brown with one muted orange accent, low contrast, fine grain. No text, no logos, no faces toward the camera.
   ```
2. Same ratio and camera height within a row; one session; reuse a seed or reference image if supported.
3. Lay results side by side; reject the one with different light even if it is the best alone.

## Sizes by slot

Full-bleed hero: widest offered (often 1536x1024), then crop; also a 4:5 for phones. Hero beside text: portrait 1024x1536. Card or spot: square 1024x1024.

## Reviewing results

Look at 100%. Reject: wrong finger counts; any text or signs; melted objects; waxy faces or a real person's likeness; a shape resembling a real brand's logo; light that contradicts the set; the subject where the text goes. Two regeneration rounds per slot; if the third fails, use a found photo or set the slot in type.

## Generator defaults and counters

| Default | Counter |
|---|---|
| Subject dead centre; people smiling at camera | "subject in the right third"; "candid, nobody looking at the camera", or "no people" |
| Purple/teal glow, flare, HDR | Name the palette; "no neon, no flare, deep focus f/8, natural colour" |

## Never

- Text, prices, UI or logos inside a generated image: set them in HTML.
- A real person's likeness, a trademarked character, a real brand's product.
- A generated photo presented as the user's own place, staff or customers: label it a stand-in.
- A generated "screenshot" of a product: capture it or build it (`drip_guide productshots`).
- Generating unasked: it costs money; say what and how many.

## Sources

Hallmark (MIT) comp reference and Taste Skill (MIT) photos reference. Vocabulary tables are Drip's own.
