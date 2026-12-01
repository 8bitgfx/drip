# Choosing and pairing fonts

Choose for the product, not the reputation. Set the real headline and a real paragraph in the candidate beside one or two alternatives; the one that makes the words feel like this product wins.

## The method

1. **Read the direction.** Three adjectives and the surface mode; pick a class for the display role (table below).
2. **Shortlist 3 display and 2-3 text faces.** `fonts_pair` with mood words; `fonts_search` by category, `variable: true`.
3. **Check practicals:** weights and italics, a variable build, language support (Latin Extended at least; Cyrillic, Greek, Vietnamese if needed), lining and tabular figures, licence.
4. **Preview** with `fonts_preview`: real headline, real paragraph, a line of numbers and prices, 2-3 pairings.
5. **Decide by eye** and write one line in DESIGN.md on why it fits.

## Display classes

| Class | Says | Use for | Watch |
|---|---|---|---|
| Humanist sans | friendly, clear | consumer, health, education | generic unless it has character |
| Neo-grotesk | neutral, efficient | product UI, tools, fintech | most overused; needs spacing and scale for a voice |
| Geometric sans | clean, optimistic | brands, tech, architecture | round o and single-storey a look childish in body |
| Condensed sans | urgent, editorial | long-word headlines, posters, news | never body |
| Old-style serif | literary, warm | publishing, food, craft | needs size and air; delicate ones fail under 16px |
| Modern serif | precise, fashion | luxury, editorial heroes | display only |
| Mono as display | technical, raw | developer products, data | costume if the product is not technical |

## Pairing logic

- Contrast in structure, harmony in proportion: serif + sans, wide + narrow, grotesk + mono; similar x-height and weight.
- One family is a valid pairing: wide weight range, `opsz` axis, or a superfamily (IBM Plex Sans + Serif + Mono, Source Serif 4 + Source Sans 3).
- Never two faces of one class. The text face does all UI (body, labels, buttons, inputs, tables, h3 and below); display is for h1-h2 and maybe a stat. Mono only for code, IDs, measurements, tabular data.

## Overused: not the default

Models reach for these first, so they read as unchosen. Use one when the project already does, the user asks, or it wins a side-by-side for a stated reason.

- **Sans:** Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Nunito, Raleway, Work Sans, DM Sans, Plus Jakarta Sans, Source Sans, Space Grotesk, system-ui/Arial/Helvetica as a brand face. **Serif:** Playfair Display, Merriweather, Lora, Georgia as body.
- **Saturated (need an argument):** Fraunces, Instrument Serif, Cormorant Garamond, DM Serif Display, Geist, Instrument Sans, Mona Sans, Hubot Sans, Bebas Neue, Unbounded, Recoleta.
- **Exception:** a neutral grotesk (Inter, system stack) is legitimate in dense operational UI where familiarity is the point; show the brand elsewhere.

`fonts_pair` often returns Inter as text face. Keep its display suggestion if you like it, preview two fresher text faces, keep Inter only if it wins.

## Fresher options by role (free)

| Role | Google Fonts / Fontsource | Fontshare |
|---|---|---|
| Text sans, neutral | Hanken Grotesk, Public Sans, Onest, Golos Text, Albert Sans, Rethink Sans | Switzer, General Sans |
| Text sans, warm | Figtree, Karla, Sofia Sans, Archivo, Reddit Sans | Satoshi |
| Text serif | Newsreader, Source Serif 4, Literata, Spectral, Crimson Pro | Sentient |
| Display serif | EB Garamond, Cardo, Marcellus; high contrast: Gloock, Libre Bodoni, Besley | Gambetta, Erode |
| Display sans | Lexend, League Spartan, Antonio, Teko | Clash Grotesk, Clash Display |
| Mono | JetBrains Mono, IBM Plex Mono, Geist Mono, DM Mono, Chivo Mono | |


## Licences

Google Fonts / Fontsource: OFL, free commercial, self-hostable. Fontshare: free commercial under its own licence. Commercial foundries (Klim, Pangram Pangram, Grilli Type, Commercial Type): only when the user confirms a licence. Brand fonts the project has: use them; if files are missing, ask, or stand in with a free face of the same class and say so.

## Checklist

- [ ] Display and text are different classes (or one superfamily); roles written in DESIGN.md.
- [ ] Previewed with real headline and numbers against an alternative; not on the overused list, or the reason is written down.
- [ ] Weights, italics, languages, figures cover the product; licence allows commercial web use.
