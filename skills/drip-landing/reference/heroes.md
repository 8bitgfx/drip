# Landing: heroes

The hero answers: what is this, why care, what do I do now. It shows the real thing at scale, with at most two actions, and nothing of the next section.

## Anatomy

| Part | Rule |
|---|---|
| h1 | Category + buyer or place, 2 to 8 words, at most three lines at every width; never smaller than an h2 |
| Sub-line | 15 to 30 words: how it works, main benefit; about 60 characters per line |
| Actions | One filled primary, at most one quiet secondary, both above the fold at every width |
| Extras | Optional: one true doubt line under the buttons; a docked strip (one still row, max ~96px: real logos with permission, a real rating, or three plain facts; hidden on phones unless it fits) |
| Picture | The product, place or work; ends inside the hero |

## Hero types

Pick by the material you have, then by the job. Text-beside-a-picture is the most generated hero; take it only when the picture is your strongest asset.

| Type | At 1440 | Use when |
|---|---|---|
| **Split** | Text on 5 columns, picture on 6 from column 7, top-aligned with the h1, cropped by its frame | Software or product with a strong UI or photo; safe default |
| **Full-bleed photo** | One photograph as the layer, words on its calm side over 6 columns | Places, hotels, products in use, games |
| **Place photo** | Full-width photograph under the nav, nothing on it; h1 and sub-line below in a 6/6 split | Cafes, shops, studios |
| **Product stage** | h1 on 7 columns with lead and buttons beside; product whole below, 80%+ of container, no box behind | Physical product with a cut-out or studio photo |
| **App window** | Short head, then one product window across the container, cut at the bottom | Software where the product is the argument |
| **Statement** | One calm sentence at 56 to 72px, lead, buttons, three or four plain facts | No strong picture; manifesto brand |
| **Editorial** | Headline is the picture: 120 to 160px, one or two photographs inline as pills | Studios, publications, fashion |
| **Film** | Cinema frame with poster and play control, h1 on a calm part | A real trailer exists |
| **Action-first** | The h1 over a working control: search, date picker, booking widget, email field | Marketplaces, booking, newsletters, waitlists |
| **Configurator** | Product with options that change the picture beside an order card | Products sold in variants |

Picking: list the material; strike every type it cannot fill (a place with no photo takes Statement on the brand colour); take the type the job favours (Buy: Product stage or Configurator; Sign up: App window or Split; Book, Subscribe: Action-first; Visit: Place photo); if three references share a type, change something structural; write the choice on the page plan. Docs and utilities: a compact banner hero (50-60% of the screen).

## Copy formulas

| Kind | h1 | Sub-line |
|---|---|---|
| Software | Category for buyer: "Shift planning for restaurant teams" | What it does + benefit: "Build next week's rota in ten minutes, swap shifts from your phone." |
| Product | Noun that one property: "A desk lamp that lights the whole desk" | Material, a number, price from |
| Place | Kind on street, district: "Bakery on Mill Street, Leith" (40 chars max) | What they make and today's hours (80 chars max) |

Don't: "The future of work is here." A question. A command with no object ("Get started").

## The fold

- `min-height: 100svh` (not `vh`); content ends about 64px above the fold on desktop, 24px plus any phone bar on mobile. The picture ends inside the hero.
- **Never slice a card at the fold:** it ends 24px+ above, or bleeds with 96px+ cut under a soft fade and the key part above the fade. 1 to 95px under the fold reads as a mistake.
- **Phone:** text first, picture second unless the whole hero ends above the fold.

## The entrance

Once, on load: text then picture, 60 to 80ms apart, 240 to 300ms each, `ease-out`, translate 8 to 16px plus opacity; h1 readable within 200ms (no typewriter). No loaders, intro gates or rotating sliders. At most one more hero motion, off on touch and under reduced motion.

## Hero slop

| Tell | Fix |
|---|---|
| Centred h1 over a floating dashboard with even air all round | Crop the window off an edge (`drip_guide productshots/frames`) |
| Mesh gradient or 3D blob as the picture | The product, place or work; a gradient only as ground |
| Badge pill above the h1 ("New: AI-powered") | A notice line only for a real dated fact |
