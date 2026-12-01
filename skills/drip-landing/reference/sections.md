# Landing: sections

Every section below the hero does one job, shows one real picture and answers the visitor's next question. Order: what it does, show it, prove it, answer doubts, ask again.

## The section scaffold

- **Head:** h2 on the left line (one or two lines), optionally one line of 10 to 40 words, optionally one text link on the h2's baseline at the right. 48 to 64px to the content.
- **Content:** one composition (`drip_guide layout/composition`), pictures half the section or more; same padding on every section (`drip_guide layout/spacing`).
- **One action at most** besides the main one; the main filled button appears only in nav, hero, close and phone bar.
- No eyebrow, no "01 / 02 / 03" unless the content is a real sequence.

## Default orders

| Kind | Order |
|---|---|
| Software | nav, hero (+ docked logos), app frame, 2 or 3 feature sections in different layouts, integrations, proof, pricing, FAQ, close + footer |
| Physical product | nav, hero, range, 2 or 3 feature sections, specs, proof, FAQ (5 max), close + footer |
| Service | nav, hero, services with prices from, the work, people, proof, contact form, close + footer |
| Place | nav, hero, visit (address, hours) as screen two, the offer, the place, booking, close + footer |

## Section types

### Navigation
- **Good:** one opaque bar, 56 to 80px, logo left, 3 to 6 words that go to sections on this page, the main action as the one filled button at right. Sticky only if short; `scroll-padding-top` equals its height.
- **Bad:** see-through nav over a busy hero, 9 links, two loud buttons (Sign in and Sign up).

### Logo row
- **Good:** up to six real customer logos, 24 to 32px tall, own colours, still, split evenly (3+3, never 5+1); docked in the hero or merged into the section above. **Bad:** "Trusted by 10,000+ teams" over greyed logos, a marquee, a strip section.

### App frame (software, once)
- **Good:** one product window across the container: list left (9+ real rows), open item right (a diff with its comment, a thread, an invoice), both panes running past the bottom under a fade. The h2 names what the window shows; one line gives the steps in window order.
- **Bad:** one small card on a pastel panel; the kit's sample rows. Crops: `drip_guide productshots`.

### Features
Pick by number and equality of ideas; neighbours never share a layout.

| Layout | Use for | Rules |
|---|---|---|
| **Split** | One capability with a picture showing exactly it | Text on 5 columns: h2, 2-3 sentences at 18-20px, up to three short facts, one link. Picture on 6, cut by its frame. |
| **Bento** | One lead feature + three or four smaller | Lead tile 8 of 12 columns (or 2 rows); one loop per bento; copy in the same place in every tile (`drip_guide productshots/bento`) |
| **2x2** | Four features of equal weight | Verb-and-object title, two lines, one cropped fragment; no buttons |
| **Tabs tour** | 3 to 5 views of one product | Click to switch, never auto-rotating; deep-linkable |
| **Detail strip** | Physical products | Four 1:1 close-ups: hands, tools, materials, parts |

- **Good card:** barely-there container (1px hairline at 8 to 14% ink), 24 to 32px padding, one-line title, 16px body in full ink, a real fragment cut by its edge. **Bad:** icon in a tinted circle + title + three lines of grey 14px, times three; cards in cards.

### How it works
- Only with three or four real steps; the heading holds the count ("Set up in 3 steps"); each step a verb-and-object title, one line, a picture of its result. Never "01 Sign up / 02 Configure / 03 Profit" with icons and no pictures.

### Social proof
- **Quote + stat** (one named customer): quote 24-28px, max 40 words, a before and an after, no praise words; real face or logo, name, role, company; one number with what was counted.
- Also: stories row (three named customers with results), press lines (outlet, quote, link), a dated rating line.
- **Good:** fewer, truer, attributable, merged into the section it supports. **Bad:** polished testimonials, stock headshots, "Jane D.", a carousel, a wall of tweets, stars with no source. No proof in the brief: plain facts from the brief, or nothing.

### Integrations and statement
- **Integrations:** real marks in their own colours at one optical size, a hub diagram or a grid at 9+; never drawn look-alikes.
- **Statement:** 12 to 40 plain words from the brief at h2 size or larger on its own screen; can carry the signature moment.

### FAQ
- **Good:** h2 "Questions" and a contact link on the left; 5 to 8 questions in the buyer's words (60 characters max), answers under 50 words that start with the answer. Open by default, or `<details>` beyond eight. **Bad:** questions the company wants asked, dodging answers.

### The close
Type close (h2 of 8 words max, one line, one large button), photo close (head row, then an unused photograph with nothing on it) or word close (h2 and button on one row, then the brand name across the container).
- **Good:** the main action again, word for word, on the footer's ground. **Bad:** "Ready to get started?" in a gradient box; a second different action. Details: `drip_guide landing/pricing`.

### Footer
- **Good:** company block (logo, one plain line); link columns ordered like the nav; newsletter field once if any; legal row (name, current year, Privacy, Terms); address and hours for places. 200 to 400px.
- **Bad:** dead links, social icons for accounts not in the brief, a pun, a stale year.
