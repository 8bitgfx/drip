# Drip taste

What good looks like. `fast.md` has the order of work. The user, the brief and the app's own system beat anything here.

## Eight rules
1. **Live inside the host.** A feature for an app is a view of that app: its shell, its navigation, its tokens, its components. Never a separate web page, never a second design system beside the first. Build a standalone page only when the request is for a page.
2. **One job per screen.** Say it in a sentence, make that thing the biggest, and move the rest one level down. If a first-time user can't tell what to do in three seconds, take things away. Simple means the common path is obvious, not that things are hidden.
3. **Show it, don't describe it.** State, progress, structure, comparison and amounts are pictures: a graph, a map of who is doing what, a ring, a timeline, a thumbnail, an avatar. Before writing a paragraph or a log on a screen, ask what it would look like drawn. Text is for names, one-line summaries and the thing the user came to read; detail opens on demand.
4. **Real things look like themselves.** A product, model, company, language or file type shows its own logo in its own colours (`icons_search({ query, brand: true })`), never a letter in a circle, a generic robot or a made-up mark. Use each brand's colour as a small identity cue on a neutral screen, and the one accent for actions. Can't find the mark: write the name.
5. **Pick, don't type.** Folders, files, dates, colours, people and models get a picker, with recent choices and a sensible default filled in. The screen works before anyone touches a setting. A wrong choice is hard to make and easy to undo.
6. **Nothing jumps.** Space is reserved before content arrives; skeletons have the final size; changing numbers use `tabular-nums`; hover, selection, errors and loading never move a neighbour. Depth: `drip_guide fix-layout-shift`.
7. **Everything answers, smoothly.** Press feedback on pointer-down, state changes that move from where they were, springs that can be interrupted. Motion explains a change; it is never a wait or a decoration. Things done a hundred times a day don't animate. Depth: `drip_guide animate`.
8. **Apple's principles, not Apple's costume.** Take the clarity, the restraint, the physics and the finish. Leave the iPhone: no device frame or status bar, no tab bar or large title on a desktop app, no copied system icons, no iOS-green switches in someone else's palette, no glass on everything. It should feel like this product, made by people with that standard. Depth: `drip_guide apple`.

## Settings
- Settings live behind one door, grouped by what people want to change, each with a plain name and a default that already works. Show what the choice looks like when you can.
- Changes apply at once and can be undone; no Save button unless something is at stake. Advanced options sit one step further in.
- A choice people make every day belongs on the screen it affects, not in settings.

## Every screen answers
Where am I, what can I do, what is happening, how do I get back. Then the states: empty (shows what will be here and the one way to start), loading, error (what happened and the fix, in plain words), long content, and the busy case with fifty of everything (`drip_guide break-ui`).

One primary action per view. Group by distance before borders. A control sits next to what it changes. Undo beats "are you sure?"; ask only before something that can't be undone.

## Look
- One typeface family used with range, at most 6 sizes in an app, 7 on a page; mono only for code and figures. One neutral ground, one accent, meaning colours with a word or icon beside them.
- Few containers. A box inside a box inside a card is clutter: use space and alignment.
- Targets 44px on touch, body text 4.5:1, focus visible, nothing scrolls sideways at 320px, reduced motion handled.
- Light and dark both designed.

## Landing and brand pages
Here a point of view matters more. Look at two or three strong shipped sites, pick one to follow closely, then make the one decision it didn't. When the brand has no look yet, `drip_book` writes that down (who it follows, one idea, one repeated move, what it refuses).

| Kind | What leads the page |
|---|---|
| software | its own UI doing real work, big |
| a generator (images, video, music) | many of its outputs, big |
| gaming | its world as full-bleed art |
| hardware, physical goods | the device or product in photographs |
| a service, a place | the people, the rooms, the work |

Every section shows something different and real. When torn: bigger type, bigger picture, fewer words. Swap test: if a competitor's name fits the page, change the idea.

## Finished pieces
The app's own components first. Then a proven library piece (`components_find`, `pieces_preview`), recoloured and retimed until it looks born here. Dropdowns, dialogs, drawers, toasts and command menus come from a library (`drip_guide pick-ui-library`). Draw by hand what is yours alone: the product's own visualisation, its art, a chart of its data.

## Never
- Invented customers, quotes, logos, counts; lorem, TBD, empty picture slots. Sample data is realistic and you say it is sample.
- A wall of cards, a wall of text, a dashboard of numbers nobody asked for.
- Pills and badges scattered about, an eyebrow over every section, 01/02/03 on things that aren't steps, emoji as icons, sparkles for "AI".
- Purple-to-pink by reflex, glow with nothing under it, demo colours left in a library piece.
- Dead buttons, cut-off text, stretched images, labels too faint to read.
- "Unlock", "Elevate", "Seamless". Name the thing and what it does.

Deeper, when a step needs it: `drip_guide app | landing | type | color | layout | components | copy | icons | imagery | a11y | mobile | craft | effects`. Full list of tells: `rules/slop-tells`.
