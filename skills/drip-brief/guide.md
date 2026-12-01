# Brief: framing the work before designing it

A good brief fits on one screen: who arrives, in what situation, to do what; the surface's mode; how it should feel and how far it reaches; what is true of this product and no other; what real material exists and what does not; what must stay untouched. It comes from reading the project first, then one short round of clickable questions, each with Drip's recommended answer ready to accept. A brief that could describe any product in the category is not a brief yet.

## The procedure

1. **Open the task:** `drip_start` with the request in the user's words.
2. **Read the project first** (`drip_guide brief/project-scan`): stack, tokens, fonts, components, icons, `DESIGN.md`, `PRODUCT.md`, existing copy. Name its maturity (established, incomplete, none).
3. **Name the mode** and draft your reading (scene, job, uniquely-true line, material); keep the 4 unknowns that would change the build.
4. **Ask one round** with AskUserQuestion (`drip_guide brief/questions`): request-specific options, your recommendation first, "Other" open, loves/hates always.
5. **Record** with `drip_brief` right after the answers, before any search. Unanswered or delegated parts go in `assumptions`.
6. **Check brand truth** if a real brand is involved (`drip_guide brief/brand-truth`).
7. **Write the brief** (template below, under 10 lines), show it in 3-4 lines, then references (`drip_guide refs`).

## The craft

### 1. Never ask what you can look up
Facts are your job; decisions are the user's. Stack: `package.json`. Brand colours and fonts: `:root`, `@theme`, font imports, `/public` logos. Design system: `components.json`, `DESIGN.md`. What the product does: README, `PRODUCT.md`. Open the round with what you found ("Next.js + Tailwind v4, your green `#0F7B5F` and Söhne are in `globals.css`; I'll keep them").

### 2. The four questions
One round, at most four, each with 2-4 options plus "Other"; skip any the request answers.

| # | Question | Options | Ask when |
|---|---|---|---|
| 1 | What is it? | 2-4 concrete readings | genuinely ambiguous |
| 2 | Who is it for, what should they do? | 3-4 audience + job pairs from repo and prompt | audience or action could go two ways |
| 3 | Which feel? | 3-4 opposed one-liners from the four axes, plus "Surprise me (bold)" | almost always on a full loop |
| 4 | Anything you love or hate? | common answers + "No preference" | always |

Option 1 is what you would choose, labelled "(Recommended)" with a few words of reason. Never ask for colours, fonts or "which style" in words: taste is decided on the board. "Just do it" or a headless run: ask nothing, pass an `assumptions` block (not approval for paid or irreversible steps).

### 3. The four feel axes
Pick opposed poles; each option is a vivid one-liner saying what it looks like, not a mood word. **Tone:** professional, conversational, playful, provocative. **Aesthetic density:** editorial-restrained, polished-standard, controlled-maximalist, expressive-maximalist. **Audience relationship:** authority, peer, companion, coach. **Sensory ambition:** still and exact, one orchestrated moment, tactile and responsive, cinematic. Recommend away from what this audience already gets too much of (developers: dark mono terminals; wellness: sage and beige; fintech: navy trust-blue).

### 4. Ambition
`polished` (default): proven structure, one rich picture, calm type, smooth motion. `bold` (user asked for loud, playful, experimental): a signature risk, still beautifully made. `conservative` (plain, safe, corporate, or match an existing site): category standard done perfectly. On Operate and Read surfaces bold means precision, density and one signature move (`drip_guide rules/ambition`).

### 5. Modes: choose from the surface, not the company

| Mode | Visitor | Success | Ambition shows as | Surfaces |
|---|---|---|---|---|
| Persuade | decides and acts | grasps the offer in 5 seconds | a bold, specific world | landing, pricing, campaign |
| Operate | completes a task daily | done fast, no errors | precision, density, one signature move | dashboard, admin, editor |
| Read | wants to understand | finds the answer | a branded frame around a calm column | docs, article, help |
| Experience | is inside the work | the work leads from the first viewport | interface recedes | portfolio, gallery, game |

A docs index is Read, a SaaS homepage Persuade, the app behind login Operate.

### 6. Audience: the scene, not a persona
One sentence: who, where, on what device, in what state, how often. "A shift lead at a warehouse, on a 10-inch tablet in a bright loading bay, checking which trucks are late, 30 times a shift" decides light theme, 44px+ targets and density. "Users who want to manage logistics" decides nothing.

### 7. The job: one verb, one object
Sign up (action in nav and hero; product at work), buy (product with price and options), book (picker in nav and hero), attend (tickets in nav; date and place as headline), hire (plain contact; the work as an index), operate (the task's primary action). Proof comes in the category's own form (menu, lineup, changelog, diff), not a band of numbers.

### 8. Uniquely true, and the rut
Write the one fact a neighbour could not claim, then **the page this category always ships** and **its lazy opposite**; both are off the table unless the brief pins them. AI tool: near-black, glowing orb, "Supercharge" vs cream paper and serif "for humans". Developer tool: dark mono terminal hero vs pastel illustrations.

### 9. Material and constraints
**Real** (name, claims, numbers, prices, dates, named quotes, usable logos): verbatim, large. **Pictures:** user photos, real screenshots, licensed photos; the page is shaped by what it can show. **Absent:** every proof nobody gave: never invent; labelled slot or design without. Record only binding constraints: platform, stack, accessibility (AA default), languages, what stays; Operate also content ranges and key states.

### 10. The brief template

```
Brief: <surface name>
Mode: <Persuade | Operate | Read | Experience> · Loop: <full | quick> · Ambition: <polished | bold | conservative>
Scene: <who, where, device, state, frequency>
Job: <verb + object>; success = <observable outcome>
Feel: <chosen option(s), in the user's words>
Loves / hates: <names, links, "no dark mode">
Uniquely true: <one sentence a competitor could not claim>
Rut to avoid: <category default> / <its lazy opposite>
Material: real <...> · pictures <...> · absent <...>
Keep / constraints: <tokens, components, routes that stay; platform, a11y, ranges>
Assumed: <every inference, so the user can correct it>
```

`drip_brief` takes the same: `what`, `audience` (the scene), `job`, `feel`, `loves`, `hates`, `ambition`, `constraints`, `assumptions`.

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| Options "Modern / Minimal / Bold"; no recommendation | Vivid one-liners from the four axes; option 1 "(Recommended)" with a reason |
| Audience "users"; job "showcase" | The scene sentence; a verb the visitor performs |
| "Decide for me" as approval for paid generation | Assumptions cover the brief only; ask before paid or irreversible steps |

## Done when
- [ ] The project was read and the round opened with what was found; one round of at most 4 questions (loves/hates included), or an assumptions block if delegated.
- [ ] `drip_brief` called with what, audience, job, feel, loves, hates, ambition.
- [ ] Mode, scene, job, uniquely-true line, rut and material written; nothing "absent" appears in the plan.

## Reference files
`brief/questions` (option sets by surface, assumptions block, worked examples), `brief/brand-truth` (what counts as a brand, capturing real values safely), `brief/project-scan` (where tokens, fonts and components live per stack, maturity, redesign depths).

## Sources
Impeccable, julianoczkowski/designer-skills (Apache-2.0); Hallmark, UI UX Pro Max, Taste Skill, mattpocock/skills, rampstackco/claude-skills (MIT); ideas only from ziguishian/brand-design-skill.
