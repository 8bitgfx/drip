# Imagery: sourcing photos

A found photo is a stand-in for the user's own picture until proven otherwise. Find the most specific, honest frame, log where it came from, and tell the user which slots to reshoot.

## 1. Ask first

When the brief names a real business, person or product, send once before searching:

> Before I pick pictures: do you have your own photos, logo or product screenshots? Your own material always looks better than stock. If not, I will use licensed photos as stand-ins and list them so you can replace them later.

No answer: carry on with stand-ins and list them in your report. Also ask for the logo as SVG and brand colours.

## 2. Query craft

Search for what is in the frame, not the feeling: concrete nouns, material, action; two or three words, three phrasings per slot. "productivity" becomes "notebook pencil desk". "technology": do not search; capture the product (`drip_guide productshots`). Use `images_search` with the slot's orientation; change words before paging deeper.

## 3. Sources

| Source | Strong at | Licence |
|---|---|---|
| Wikimedia Commons | Real places, crafts, documentary | CC0, PD, CC BY, CC BY-SA: check each |
| Unsplash | Editorial lifestyle, interiors, food, landscapes | Unsplash licence |
| Pexels | People at work, video | Pexels licence |
| Openverse | Many CC sources, museum work | Per result; CC BY needs credit |
| Pixabay (`pixabay`, free key) | Photos, illustrations, vectors (`kind`) | Pixabay Content License |
| Cleveland Museum of Art (`cleveland`) | Public-domain paintings, prints, ukiyo-e | CC0 |
| NASA (`nasa`) | Space, earth from orbit | Credit NASA, no logos |

**Painterly, illustrated or anime looks:** no licensed source of anime stills exists (Studio Ghibli's free stills are off-limits commercially). Honest routes: public-domain ukiyo-e (`images_search({ source: "cleveland", query: "hiroshige rain" })`), Pixabay `kind: "illustration"`, `gen_image` in the direction's style, or a built scene.

**Never fetched automatically:** unDraw (bans automated and AI use), Absurd, Haikei, SVG Backgrounds.

## 4. Judging a candidate

Open it full size; keep it only if all hold:
- Shows the slot's subject, sharp where it matters, at the slot's resolution.
- No readable brand or business name; no recognisable face that reads as the client's staff; no famous landmark read as their location.
- Same light and grade as the hero; a calm area for text; survives the 4:5 phone cut.
- Not the trade's cliche (latte art for coffee, whiteboard high-fives for teams, laptop and coffee for software); licence known and commercial-use.

## 5. Licences, saving and credits

| Licence | Commercial | Credit | Modify |
|---|---|---|---|
| CC0, public domain | Yes | Not required (list it anyway) | Yes |
| Unsplash, Pexels | Yes | Appreciated | Yes; no selling unaltered copies |
| CC BY | Yes | Required: author, source, licence | Yes; say adapted |
| CC BY-SA | Yes | Required | Same licence on adaptations |
| CC BY-NC, BY-ND | Usually no | Required | NC forbids commercial; ND forbids crops |
| Generated | Check provider terms | Not required | Yes |
| Web, unknown | No | - | Ask the owner or drop it |

1. `images_save` every pick: it downloads into the project and logs source, author, licence, credit. Never paste a remote URL into the page.
2. Credits: one quiet footer line linking to a credits list (author, licence, source); never a caption under each picture.
3. In your report list every stand-in: slot, what it shows, what their own photo should show.

Do not ship: "unknown" or "all rights reserved"; NC on a company site; ND when you must crop; a Commons photo of an artwork or packaging (own rights); recognisable people without a release.

## 6. Logos and people

- Logos: the user's own as SVG. Third-party logos only for tools the product really integrates with, one treatment, 24-40px tall (`icons_search`). Never a "Trusted by" wall the user did not name.
- People: the user's real team beats any stock person; otherwise hands, backs, distance. Never a stock or generated face on a name, quote or review.

## 7. When nothing fits

1. Change the words and search once more.
2. Generate an art-directed still (`imagery/prompting`) if a provider is set.
3. Set the section in type: a statement, a figure the user gave, a list.
4. A marked slot only if the user promised the image: a neutral surface at final size, listed in your report.

## Sources

Taste Skill (MIT) photos reference and Hallmark (MIT) imagery reference. Licence summaries are Drip's own reading; check current terms for edge cases.
