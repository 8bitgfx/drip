# Mobile: patterns

How people move between places, how focused tasks open and close, how lists, forms and gestures behave, and how to adapt per platform. Restructure for the context; don't scale the desktop down.

## Navigation

| Pattern | Use when | Rules |
|---|---|---|
| **Bottom tab bar** | 3-5 top-level sections | Icon + short label; current tab filled and tinted; tabs are places, never actions; each tab keeps its own stack and scroll; tapping the current tab scrolls to top |
| **Push / stack** | List, detail, sub-detail | Back top-left with previous title; edge-swipe back alive |
| **Top tabs / segmented** | 2-4 sibling views | Swipeable on Android, tap-only on iOS |
| **Drawer / hamburger** | Many infrequent destinations | Never the 3 most-used destinations |
| **Mobile web header** | Websites | Logo left, 44px menu button right, full-screen menu with the main action; bottom action bar for the primary action on long pages |

- Never two bottom bars (tab bar + cookie banner + action bar): collapse or sequence.

## Sheets and dialogs

| Surface | Use for | Dismiss |
|---|---|---|
| **Bottom sheet (partial)** | Options, filters, pickers | Swipe down, tap scrim, Close/Done |
| **Bottom sheet (detents)** | Map + list, player: peek, half, full | Drag between detents; swipe down from lowest closes |
| **Full-screen sheet** | Compose, checkout step | iOS Cancel top-left + action top-right; Android close X + action |
| **Action sheet / menu** | 2-6 actions on one object | Tap outside, Cancel |
| **Alert dialog** | Must-interrupt: destructive confirm, lost data | Explicit buttons only |

- **Grabber** 36 x 5px centred, 6-8px from top; top corners 12-16px. **Height** content-sized up to ~90dvh; scrim 30-50% black; page behind `inert`.
- **Drag to dismiss** follows the finger 1:1; a fast release closes, a slow release under ~30% of height snaps back. Inner content scrolls first; dragging starts only at inner scroll top.
- **Motion:** opens over 300ms on `cubic-bezier(.32,.72,0,1)`, closes in 200ms, no bounce past the top (`drip_guide interaction/motion`).
- **Focus** moves into the sheet; Esc and Back close it. A compose sheet with content asks to discard or save.
- Desktop: centred dialog or popover. Use a proven drawer (`components_find` "drawer").

## Lists

- Row height 44-56pt single-line, 64-80 two-line with avatar; text 16-17 primary, 13-15 secondary. The whole row is the target; a chevron only when it pushes a screen.
- **Swipe actions** reveal behind the row (its own background, full height), not a floating button. A full swipe commits the primary action, then Undo. Every swipe action also lives in a long-press menu or the detail.
- **Pull to refresh** on feeds and inboxes, never forms. Infinite feeds keep position on Back and show a "New posts" pill. Reorder with a drag handle plus Move up/down.

## Forms on phones

- One column, labels above, keyboard type and return key per field (`mobile/native-feel`). Long flows in short steps with a visible count; Continue at the bottom, full width, above the keyboard.
- Native pickers for dates and short lists; a searchable full-screen list for long ones. Toggles, steppers, segmented controls over typing for small sets.
- Autofill everything; never block paste. Errors under the field, scrolled into view with its label.

## Gestures

| Gesture | Expectation | Always also |
|---|---|---|
| Long press | Context menu, preview, reorder | A visible `⋯` button |
| Swipe on row | Quick actions | Menu or detail action |
| Swipe between pages | Sibling views | Tappable tabs or dots |
| Pull down | Refresh, dismiss sheet | Refresh or Close control |
| Left edge swipe | iOS back | Never block it |

A gesture follows the finger exactly, then hands its velocity to the release animation. Haptic ticks on snap points and toggles, never on every scroll.

## Thumb-first layout

Primary action at the bottom: full-width with 16px side margins, or one FAB (Android). Destructive actions out of the tap path. Fixed bottom bars at most ~88px including safe area; hiding on scroll down only on content screens, never forms.

## Tablets, foldables, landscape

- Compact = one column; regular/expanded = list + detail, sidebar or rail instead of a bottom bar, popovers instead of full-width sheets.
- Never ship a stretched phone layout on a tablet or lock orientation to dodge a bug. Drive layout by window size, not device model. Landscape phones: side-by-side panes, side safe-area insets.

## Native conventions

**iOS:** tab bar (2-5), navigation stack, detent sheets, large titles; system controls, SF Symbols, Dynamic Type (Body 17pt, nothing under 11pt); semantic system colours, one tint; system materials for blur; grouped inset lists; honour Reduce Motion and increased contrast.

**Android:** navigation bar (3-5), rail or drawer wider; predictive Back always works; one FAB per screen; Material 3 roles, Dynamic Color with a static fallback, type in sp, Material Symbols; snackbars for transient feedback; edge-to-edge with window insets.

**Cross-platform (React Native, Flutter):** translate per platform; brand lives in palette, type accents and motion personality. Screenshots from the simulator, never a browser.

## Pattern slop

| Tell | Fix |
|---|---|
| Desktop top nav in a hamburger; "New post" as middle tab | Tab bar for destinations; a button or FAB in the screen |
| Centred desktop modal on a phone; sheet with no grabber, swipe or Close | Bottom sheet or pushed screen; all three |
| Floating "Delete" pill beside a swiped row | The action as the row's own background |
| iOS switches on Android; web icons in native iOS | Material components; SF Symbols |
