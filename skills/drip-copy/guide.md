# Copy

Good interface copy is used, not read. A stranger knows in five seconds what the product is, who it is for and what to do next. Headlines name the thing in the product's own nouns, buttons say what will happen, errors say how to recover. Nothing is invented, nothing is said twice, nothing narrates itself. Read only the headings and buttons: if they tell the story, the rest is the right length.

## The procedure

1. **Build a fact sheet** before writing a word, from the brief, the code and the user: what the product does (verbs), who uses it, the main action, real numbers, real names, what makes it different, real proof if any. Anything not on the sheet does not go on the page.
2. **Pick the voice** (craft 1) and write a three-line voice card in `DESIGN.md`. Voice holds across the product; tone shifts with the moment.
3. **Pick the mode.** Selling: one idea per screen. Operating (app UI): labels and states, almost no prose. Reading (docs): full sentences.
4. **Write headings and buttons first** as a list; read the list alone.
5. **Then the rest:** subheads, body, microcopy (`drip_guide copy/microcopy`), empty and error states for every screen you touched.
6. **Cut.** Delete any sentence that repeats a heading, narrates the UI or could sit on another product's page.
7. **De-slop.** `fitcheck_lint`, then every string against `drip_guide rules/slop-tells` and `drip_guide copy/slop-rewrites`.
8. **Read it aloud** in the `fitcheck_shot` screenshot, at phone width too. Where you stumble, shorten.

## The craft

### 1. Voice
One register per product: how it sounds, what it never does, one sample line.

| Register | Fits | Sample |
|---|---|---|
| Plain expert: short, exact, no adjectives | Dev tools, finance, B2B | "Deploys in 40 seconds. Rolls back in one click." |
| Warm neighbour: first person plural, concrete | Cafes, shops | "We open at 7, and the rye is out of the oven by 8." |
| Precise editorial: full sentences, specific nouns | Agencies, studios | "We design type and identity for publishers." |

Same register in hero, error and footer; not the default model voice (warm, wry, a little literary) for every client.

### 2. Headlines
The h1 names the category and the buyer or place, 2-8 words.

| Form | Example |
|---|---|
| Category + buyer | "Payroll for restaurant teams" |
| Category + place | "Bakery on Mill Street, Leith" |
| Category + true surprise | "Tax returns in eleven questions" (only if the brief proves it) |

Three tests per line: can the reader picture it, could it be proven false, could only this business say it. "Where ideas take flight" becomes "Whiteboard for remote design teams". Never a riddle, mood, slogan, question or two-fragment drumbeat.

### 3. Subhead
How it works plus the one benefit, 12-25 words, adding facts the headline lacks. Do: "Forward an invoice by email. We read the total and the due date, and pay it on the day you pick." Don't: "The all-in-one platform that helps modern teams seamlessly manage their finances."

### 4. Section headings
What the visitor gets, 1-6 words, with a noun ("Rooms and prices"). Never "Features", "Why us", "Our story", a bare command ("Get started") or a question (FAQ entries aside).

### 5. Body
One idea per sentence; verbs over adjectives; active voice. Marketing paragraphs two short sentences; card bodies 25 words or fewer; about 80 words per screen at most; the hero is a headline, one sentence and the actions. Perfect evenness reads as generated.

### 6. Buttons and links

| Rule | Do | Don't |
|---|---|---|
| Verb + object, 1-4 words | "Start free trial", "Export CSV" | "Submit", "OK", "Go" |
| Name the destination | "See pricing" | "Learn more", "Click here" |
| One label per action everywhere | "Book a table" in nav, hero, footer | "Reserve", "Book now" |
| Destructive names the object | "Delete project" | "Yes", "Confirm" |
| No arrow suffix; one primary per screen | "See pricing" | "See pricing →"; three filled buttons |

### 7. Numbers
- Only real numbers, with units, in a sentence ("Deploys take 40 seconds on average"). Never "10x faster", "99.9%", "10,000+ teams" unless the user gave them. A row of three or four big numbers over one-word labels is a tell.
- Thousands separators, `tabular-nums` for comparing figures, non-breaking space before units, `Intl.DateTimeFormat` dates.

### 8. Proof
Testimonials, logos, ratings and customer counts come only from the user, verbatim with name and role. None is fine. A claim already in the code that you cannot verify: do not delete or rewrite it; list it for the user.

### 9. Names
One name per thing (workspace or project or space, never all three); the user's domain words; a glossary in `DESIGN.md` past five concepts.

### 10. Mechanics

| Item | Rule |
|---|---|
| Case | Sentence case for headings, buttons, labels, tabs, menus |
| Dashes | No em dashes in UI copy; full stop, comma or colon. En dash only for ranges |
| Quotes, ellipsis | Curly quotes, real ellipsis |
| Exclamation marks | None; at most one in a celebration the user caused |
| Full stops | On sentences; none on labels, buttons, list items, headings |

## Slop for this craft
Full list: `drip_guide rules/slop-tells`. Copy-specific, beyond it:
- Eyebrow label over a heading, "01 //" numbering on cards (numbers only for real steps): delete.
- A subtitle under every heading, "No credit card required" under every button: keep only what adds a fact, once.
- Staccato slogans, contrast frames ("not just a tool, it's a partner"), rule-of-three lists: one sentence naming the thing.
- Leaked design notes ("(updates in real time)"), status strings ("Live · Synced · v2.4"), badges or dots not bound to real state: delete, or render from state.
- Residue: bracketed placeholders, lorem ipsum, `{{name}}`, "Certainly!": real words or remove.

### Over-correction
| Rule applied | Habit it breeds | Counter |
|---|---|---|
| No em dashes | Every sentence chopped into fragments | Commas, colons, one longer sentence |
| No "not X but Y" | "rather than", "instead of" | State the positive |
| No hype words | Calm words as hype: quietly, honest | A fact in place of any adjective |
| No threes | Everything in pairs | As many as exist |
| Be specific | Invented numbers and anecdotes | The fact sheet, or a plainer line |

Not tells: plain "is" and "has"; a list of three when there are three; one true "No card needed" near signup; copy the user wrote.

## Done when
- [ ] The h1 names category and buyer or place, and fails the swap test with a competitor's name.
- [ ] Headings and buttons read alone tell the story; every button is verb + object.
- [ ] No eyebrows, decorative numbering, ban words, em dashes or exclamation marks (`fitcheck_lint` clean).
- [ ] Every number, quote, logo and count is the user's.
- [ ] Every error says what happened and what to do; every empty state names the state and one action.

## Reference files
`drip_guide copy/slop-rewrites` (before/after by place on the page); `drip_guide copy/microcopy` (buttons, forms, errors, empty, loading, success, confirmations, toasts, numbers and dates). See also `drip_guide type`, `drip_guide a11y`, `drip_guide landing`.

## Sources
Adapted from unslop-ui (MIT), Taste Skill (MIT), Hallmark (MIT: swap test, three tests per line, copy budget) and Impeccable (Apache-2.0) clarify reference.
