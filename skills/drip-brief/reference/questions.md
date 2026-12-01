# Brief questions: one round, four buttons, your answer first

One round of at most four AskUserQuestion questions on the unknowns that change the build most; infer and state the rest. Option 1 is Drip's recommended answer; disagreement goes in "Other".

## The rules
1. **Scan first.** Never ask what the repo, prompt or earlier messages answer; open with one line on what you found.
2. **One round, four at most, then wait.** A second round only for a material gap an answer exposed.
3. **Recommendation first:** option 1, "(Recommended)" with a few words of reason.
4. **Options specific to this request** ("Indie bike shops booking repairs", not "Small businesses"); **"Other" always open**; **loves and hates always**.
5. **Product and feel only:** never colours, fonts or CSS values in words.
6. **Facts are never inferred.** Assume an audience or tone, never a price, customer count, quote or logo; those go to "absent".
7. **No one to answer** (headless, "just go ahead"): ask nothing; write the assumptions block and pass it to `drip_brief` as `assumptions`.

## Choosing the four
Would two different answers produce two different builds? Ask the top four.

| Question | Ask when | Skip when |
|---|---|---|
| What is it? | request could mean two surfaces | clear |
| Who is it for, what should they do? | audience or action could go two ways | `PRODUCT.md`, README or prompt says |
| Which feel? | almost always on a full loop | brand or user pinned the look |
| Anything you love or hate? | always | never |
| What real material can it show? | Persuade with no photos, numbers or quotes in the repo | repo has them; Operate screens |
| What must not change? | redesign of an existing look | greenfield |

## Building the feel options
Three options at opposed poles of the four axes (`drip_guide brief`), plus "Surprise me (bold)", each one line of what it looks like. The recommendation leans away from what the audience already gets too much of.

| Surface | Option 1 (recommended) | Option 2 | Option 3 |
|---|---|---|---|
| Developer tool landing | "Editorial & exact: big type, a real diff as hero, strict grid, no terminal costume (devs get too much dark mono)" | "Loud & playful: saturated colour, kinetic type, one interactive demo" | "Quiet authority: paper-white, one accent, dense docs-like facts" |
| Analytics dashboard | "Precise instrument: dense, tabular, one signature chart (used daily)" | "Calm companion: airy, guided, plain-language insights" | "Bold shell: coloured rail, big headline numbers" |

## Example round
Opening line: *"Next.js + Tailwind v4; your green `#0F7B5F` and the logo in `/public` stay. Four quick ones:"*

```
1. Who is this for, and what should they do?
   - Existing customers booking a repair slot on their phone (Recommended: your nav already says "Book")
2. Which feel?
   - Workshop-honest: the repair board as the hero, real prices, big condensed type (Recommended)
   - Surprise me (bold)
3. What can the page show?
   - Photos of the workshop I'll send (Recommended)
4. Anything you love or hate?
   - Hate: stock photos of smiling mechanics
   - No preference
```

## The assumptions block
When you don't ask, put this in your next message and pass it as `assumptions`; one correctable line per inference.

```
Assumed (say the word and I'll change any of these):
- Audience: the shop's existing customers, on phones, booking between rides.
- Job: book a repair slot online; success = a confirmed slot.
- Feel: workshop-honest, bold. Mode: Persuade. Loop: full.
- Absent: prices, reviews, opening hours (slots left, nothing invented).
```

"Go ahead" covers the brief only, not paid generation or anything irreversible.

## Worked examples
- **Sparse ("landing page for my app"):** ask who and when they open it, feel, what you can show, loves/hates; assume the job.
- **Operate ("orders table for our admin"):** ask typical and worst-case order count, the three most frequent actions, loves/hates; skip feel, the admin's system decides.
- **Redesign ("our site looks generic"):** ask depth (polish / restyle / full), what must stay, feel, what feels wrong now.

## After the answers
- Call `drip_brief` immediately, quoting the user's words in `feel`, `loves`, `hates`.
- An answer that pins a look ("a 1970s railway timetable") is a constraint that wins over Drip's taste and slop list. A cited product ("like Linear") sets the craft bar, not the look.
- A clicked recommendation is their answer; a typed "you pick" goes under `assumptions`, never as their taste. Answers contradicting the repo: name the conflict, say which side you follow, ask once.
