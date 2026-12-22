# Drip: the order of work

Size the work to the request. Skip any step that isn't buying something; nothing here is checked.

| The request | Do |
|---|---|
| A tweak (spacing, colour, copy, one state) | Change it in the app's style. Look once if it shows. Done. |
| A component or a screen in an existing app | Steps 1, 3, 4, 5 |
| A new page or product with no look yet | All five |
| Big brand work, or the user asks for directions | `drip_start({ loop: "full" })` |

1. **Read the app.** Its shell, tokens, components, icons, and the nearest screen that already does something similar. Find where this belongs in it. `components_local_find` searches the project's components.
2. **Look**, only when the app has no system to follow: one `refs_site` on 2-3 shipped products that do this well, or one `refs_gallery`. Take one layout and one detail. One look is enough.
3. **Decide in four lines**, and tell the user: the screen's one job, what carries it visually, what moves one level down, what you assumed. Ask only what you can't look up and what would change the build (often nothing). Need two or three real options? `drip_guide prototype`.
4. **Build it yourself**, in the app's stack, real states and real data from the start. Layout first and stable, then the picture or graph that carries the screen, then states, then motion last. Logos from `icons_search({ brand: true })`, dropdowns and dialogs from a library.
5. **Look once.** `fitcheck_shot({ url })` shows phone and desktop and measures them. Fix what it shows in one edit; shoot again only if something was broken. Show the user.

## The right skill at the right moment
Read one when you reach that step, not before. All by Emil Kowalski, all `drip_guide <name>`:

| When | Skill |
|---|---|
| One thing needs to move | `animate` |
| Several things move together, or one view becomes another | `choreograph` |
| The user drags, swipes or flings it | `gestures` |
| It opens and closes | `interrupt-ui` |
| Something jumps | `fix-layout-shift` |
| It stutters | `animation-performance` |
| Before calling a screen done | `break-ui` |
| It runs on a phone | `mobile-native` |
| It feels busy or slow | `remove-animations` |
| Choosing a library | `pick-ui-library` |
| How Apple thinks about this | `apple-design` |

## Costs
- Pictures stay in your context: few and small. Three or more similar calls go in one `drip_execute` script (`await drip.<tool>(args)`, return only what you need).
- Subagents are for a long page only (`swarm: true`, then one `build_prepare` with every section). A normal screen is faster alone.
- The critic (`critic_prepare`) is off: it runs only when the user asks for a second opinion or switches it on in `/drip:settings`.
- `drip_end` is housekeeping: it closes the task and never holds the work up.

"Make it much better" means look again at something clearly better, then change the idea, the layout or the main picture. Not more effects.
