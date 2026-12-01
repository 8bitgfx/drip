# Reference queries: patterns that find good work

A query bets on the words designers put in shot titles and tags. Nouns win: surfaces (`dashboard`), patterns (`bento grid`), schools (`swiss`, `brutalist`), artifacts (`timetable`, `menu`), conditions (`dark mode`, `empty state`). Adjectives everyone uses (`modern`, `clean`, `minimal`) return the median.

## Grammar

```
<subject or category> + <quality or school> + <medium or surface>
  fintech + swiss + dashboard      bakery + editorial + website      podcast + record sleeve (subject world)
```

- 2-4 words; change one word at a time to learn what it buys.
- Add a `category` (`web-design`, `product-design`, `mobile`, `typography`, `branding`, `print`, `illustration`, `animation`). Run subject-world queries in `print`, `branding` or `typography`.
- A keyword search caps at ~2 pages; its real job is to surface tags and designers.

## By surface

Columns: Direct, Quality-led, Subject world (outside screens; pick the one matching the product), Tags for `refs_tag`.

### Persuade

| Surface | Direct | Quality-led | Subject world | Tags |
|---|---|---|---|---|
| SaaS homepage | `saas landing page` | `swiss typography saas website` | `invoice design`, `shipping label` | `saas website`, `hero section` |
| Developer tool | `developer tool website` | `monochrome developer website` | `technical manual`, `blueprint poster` | `devtools`, `cli` |
| AI product | `ai product landing page` | `typographic ai website` | the domain served: `recording studio`, `newsroom` | `ai tool` |
| Fintech | `banking website` | `editorial finance website` | `annual report design`, `banknote design` | `fintech`, `payments` |
| Consumer app | `app landing page` | `playful app website` | `running club poster`, `recipe card` | `app website` |
| E-commerce | `product page ecommerce` | `editorial shop website` | `packaging design`, `price tag` | `ecommerce`, `dtc` |
| Restaurant / cafe | `restaurant website` | `editorial restaurant website` | `menu design`, `chalkboard menu` | `restaurant`, `food` |
| Agency / portfolio | `design studio website` | `brutalist portfolio`, `kinetic typography website` | `exhibition poster`, `type specimen` | `portfolio`, `case study` |
| Event | `conference website` | `bold typography event website` | `gig poster`, `ticket design` | `event`, `festival` |
| Pricing | `pricing page` | `pricing table typography` | `price list print` | `pricing` |

### Operate

| Surface | Direct | Quality-led | Subject world | Tags |
|---|---|---|---|---|
| Analytics dashboard | `analytics dashboard` | `dense dashboard` | `financial times chart`, `transit map` | `dashboard`, `data visualization` |
| Admin / data table | `admin panel table` | `data table design`, `crm table dense` | `spreadsheet`, `ledger`, `timetable` | `table`, `crm` |
| Settings | `settings page` | `settings ui minimal` | `form design print` | `settings` |
| Editor / canvas | `editor ui` | `creative tool interface`, `node editor` | `studio console` | `editor`, `canvas` |
| Inbox / chat | `inbox app`, `ai chat interface` | `email client design`, `chat ui minimal` | `letterpress stationery` | `inbox`, `ai chat` |
| Onboarding / empty | `onboarding flow`, `empty state` | `onboarding minimal`, `404 page` | `welcome card`, `notice sign` | `onboarding`, `empty state` |
| Map / logistics | `map dashboard` | `logistics dashboard dark` | `nautical chart`, `departure board` | `map`, `tracking` |

### Read and Experience

| Surface | Direct | Quality-led | Subject world | Tags |
|---|---|---|---|---|
| Documentation | `documentation website` | `docs design typography` | `technical manual`, `field guide` | `docs` |
| Blog / article | `blog article design` | `editorial article layout` | `magazine spread` | `editorial`, `reading` |
| Changelog / help | `changelog design`, `help center` | `release notes ui`, `knowledge base design` | `almanac`, `instruction manual` | `changelog`, `faq` |
| Game site | `game website` | `game landing page key art` | `game box art`, `arcade cabinet` | `game`, `game ui` |

Mobile: `fitness app`, `banking app`, `booking app minimal` (worlds: race bib, receipt, boarding pass). Components: `navigation menu`, `bento grid`, `checkout form`, `data table`, `bottom sheet`, `command palette`. Type voice (`typography`): `editorial typography`. Colour (`print`): `riso print`, `duotone poster`.

## Subject-world prompts

Use one or two per task, never the whole board. The strongest directions come from an artifact the audience knows by heart.

| Product kind | Artifacts |
|---|---|
| Logistics | shipping label, freight manifest, departure board |
| Finance | annual report, ledger, banknote, newspaper stock table |
| Health | pharmacy label, medical chart, anatomy plate |
| Food | menu, packaging, market stall sign, recipe card |
| Music | record sleeve, gig poster, liner notes |
| Developer tools | technical manual, blueprint, Swiss poster, railway timetable |
| Travel / sport | luggage tag, travel poster, race bib, scoreboard |
| Fashion / kids | lookbook, garment label, picture book, board game box |
| Civic / real estate | public information poster, wayfinding, floor plan |

On an Operate or Read surface never take the world from the tool the audience operates (a terminal for developers, a cockpit for pilots): it comes back as a costume. Take a graphic tradition (a manual, a timetable).


## Sources
Built for Drip around `refs_search`, `refs_related`, `refs_tag`. Subject-world thinking from Impeccable (Apache-2.0); style vocabulary from UI UX Pro Max (MIT).
