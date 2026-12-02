# Landing pages

A good landing page reads like the company knows exactly what it sells. In five seconds a stranger can say what it is, who it is for and what to do next. Every screen shows the real thing: the product's own UI, photographs of the place or object, the work. One system (container, grid, button pair, card style), one voice, boldness spent in two places: the hero and one signature moment.

This guide owns hero, section anatomy, pricing and persuasion. Grid, spacing, rhythm, responsive: `drip_guide layout` (`layout/composition`, `layout/responsive`, `layout/spacing`). Type: `drip_guide type`.

## The procedure

1. **Brief in four lines:** what is sold, who buys, the one main action, the real material (logo, screens, photographs, prices, quotes, address). Missing material is listed, never invented. No Drip task yet: `drip_start`.
2. **Name the visitor's job** from the anatomy table; it decides where the action lives and how the page ends.
3. **References and direction:** `refs_search` (category plus two adjacent), `refs_view` on 8 to 15 shots, one line each naming what it does; `board_create`, `board_add`, `board_directions` (2 to 3); you pick the strongest with a reason (the user can switch).
4. **Write all copy** before markup: h1, sub-line, h2s, buttons, FAQ, form labels, errors, success line (`drip_guide copy`). Mark assumed facts.
5. **Plan in screens:** one line per section: id, one idea, picture, height (one or two viewports at 1440x900), where the signature moment lives. Check `drip_guide layout/composition`.
6. **System:** `fonts_pair`, `palette_generate`, `palette_check`; tokens (`drip_guide type`, `drip_guide color`).
7. **Assets:** product UI first (`drip_guide productshots`), photographs second (`images_search`, `images_save`, one grade), generated art only if the brief calls for it (`gen_image`), icons from one family (`icons_search`).
8. **Build** from proven primitives (`components_find`, `components_get`) restyled to the tokens.
9. **Fit check:** `fitcheck_shot` at 1440, 1024, 768, 390, 320; `fitcheck_compare`; `fitcheck_lint`; fix the largest fault first; `fitcheck_done`.

## The craft

### Anatomy by the visitor's job

| Job | Main action | Hero shows | Own sections | Ends with |
|---|---|---|---|---|
| Sign up (SaaS, dev tool) | Start free / install command | Product at work, real UI | Product moments, integrations, code sample, pricing with period switch, FAQ | Action beside one last screen |
| Try (app, game) | Store buttons | Key art, trailer or main screen | Features as named moments, platforms | Download again |
| Buy (physical) | Price, options, add to cart | Product big, whole | Range, in use, close-ups, how made, delivery, specs | The offer again |
| Book (restaurant, clinic) | Date/time picker | The room or food | Menu or timetable with prices, how to find it, hours | Hours, address, booking |
| Hire (studio, firm) | Plain contact | The work | Project index, one case opened | Contact details |
| Subscribe | Email field | Name, one line, field | Sample issue, who writes it, archive | A second field |

Section orders and types: `drip_guide landing/sections`. Hero types, copy, fold: `drip_guide landing/heroes`. Pricing, forms, the close: `drip_guide landing/pricing`.

### Plan in screens

- **The hero is alone on the first screen** at 1440x900 and 390x844; nothing of the next heading shows.
- **One idea per section,** one viewport (two on purpose). Content under about 55% of a screen merges into the section above.
- **Never** a strip section (a 120px band of logos alone) or two sections around the same picture.

### Pictures are the work

| Page kind | Leads with | Never |
|---|---|---|
| Software | Its own UI as live HTML or crisp captures: one app window big, fragments on cards | Generic dashboards, stock people at laptops, abstract 3D |
| Physical product | Product big and whole in the hero and at most two more sections | One render in every section, a product in a grey rounded panel |
| Place | 12 to 20 real photographs, the place in daylight in the hero | Mood shots, scenery that is not theirs, words on photographs |
| Service, game | The work, the rooms; key art, the world, the trailer | Stock handshakes, invented logos; an abstract effect in place of the world |

**Show every promise:** "Carries four crates" needs a picture with four crates, or the promise goes. Licensed stand-ins are labelled in your report, never on the page; no captions under pictures.

### The signature moment

One thing a visitor would describe an hour later; two on a long page (eight sections or more), never three, each in its own section where it alone moves. Fits: a product demo that plays once in view (software); a statement whose words light up on scroll (12 to 40 plain words from the brief); pinned photo chapters; a type moment at 100px+; one shader or 3D scene (tech only, never a cafe or a law firm).

### Copy hierarchy

- **h1:** category plus buyer or place, 2 to 8 words, at most three lines at every width. "Payroll for restaurant teams." Not "Every shift, sorted."
- **Sub-line:** how it works and the main benefit, 15 to 30 words. A place: what, where, today's hours.
- **h2s** name a thing ("Pricing") or make a short plain claim ("Pays staff the same day"); no question or colon headings outside the FAQ. **Card titles:** verb and object. **Buttons:** verb plus what you get, 1 to 5 words; never Learn more, Discover, Explore. No eyebrows unless one carries information.

### Conversion basics

One primary action in identical words in nav, hero, close and a phone action bar that appears once the hero's button scrolls away; a second action is quieter and goes elsewhere. One true doubt-removing line at the button ("Free for 14 days. No card needed."). Proof beside the decision (a named quote beside pricing); the FAQ answers objections in the buyer's words. Every link lands: no `#`, no "coming soon" unless the brief says so.

### No dark patterns

No resetting countdowns, "Only 3 left" without stock data, fake live counters (a real dated deadline or nothing). No pre-ticked consent, no "No thanks, I hate saving money". Show the full price and period before checkout ("$16/mo, billed $192 yearly"). Cancel in settings, said in the FAQ. No newsletter modal, chat bubble or exit-intent popup: one newsletter field in or above the footer.

### Motion

Hero entrance once on load (60 to 80ms stagger, 240 to 300ms per element, `ease-out`); hover gated in `@media (hover: hover)`; card loops 2.5 to 4s, paused off screen; anything over 5s gets a pause control; reduced motion shows final states. Details: `landing/heroes`, `drip_guide interaction/motion`.

## Slop for this craft

Master list: `rules/slop-tells`. Landing-specific:

| Tell | Fix |
|---|---|
| Violet-to-blue gradient hero, gradient-text h1 | The brand's palette; one accent on the action; solid ink headline |
| Centred h1 + sub-line + two buttons over a floating dashboard | A dealt hero type (`landing/heroes`); product cropped by its frame |
| Three equal icon cards; grey "Trusted by" wordmarks; stat strip | Bento with a lead tile or a split with real UI; real logos or nothing; numbers inside the sentence they prove |
| "Unlock", "seamless", "Ready to transform your X?" | The plain fact the adjective stood in for |

## Done when

- [ ] First screen at 1440 and 390 says what is sold, for whom, with one hard fact; both actions above the fold; nothing of the next section shows.
- [ ] Every section has one h2, one idea and a real picture; software pages show the real UI big once; product pages show the product whole in at most three sections.
- [ ] The main action reads the same in nav, hero and close; one filled button per screen.
- [ ] Every proof element is real and attributable; assumed facts are in your report; one or two signature moments.
- [ ] `palette_check` passes, `fitcheck_lint` is clean, `fitcheck_done` returns its verdict.

## Reference guides

`landing/heroes` (types, copy, fold), `landing/sections` (every section below the hero), `landing/pricing` (pricing, close, forms).

## Sources

Taste Skill, Hallmark, UI UX Pro Max, Stageshow (MIT); Impeccable (Apache-2.0).
