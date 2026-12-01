# App: states

Most of an app's life is off the happy path. Each state is designed inside the real shell, says plainly what is going on, keeps the user's work safe, and offers the one next step.

## The state matrix

Every region that loads or holds data gets these; screenshot each with `fitcheck_shot`.

| State | When | Shows |
|---|---|---|
| Loading (first) | No data, request in flight | Skeleton in the content's shape, real chrome and labels |
| Loading (refresh) | Data shown, refetching | Old data stays; subtle progress in the region header |
| Empty: first use | Nothing ever created | What goes here, why it matters, one primary action |
| Empty: no results | Filters or search return nothing | The query ("No invoices match 'acme' in Overdue"), Clear filters |
| Partial | Some panels or rows failed | The failed piece alone shows an error with Retry |
| Error | Request failed | What happened, whether data is safe, what to do, Retry |
| Offline | No connection | Persistent banner; cached data marked; actions queued or disabled with reason |
| No permission | Role can't see it | Why and who can grant it; Request access |
| Overflow | Long names, 10,000 items, 40 tags | Truncation with full view, "+12 more", pagination |
| Success | Action completed | The result on screen; a quiet confirmation |

## Loading

- **Timing:** nothing for the first ~200ms; then a skeleton, held at least ~400ms. Over ~4s add text ("Still loading invoices..."); over ~10s a determinate progress bar.
- **Skeletons match geometry:** real row height and column count, text bars at varied widths, avatar circles. Header, filters and nav render for real. Shimmer optional, static under reduced motion.
- **Spinners** only in buttons and small refreshes, never centred on a blank page.
- **Optimistic UI** for near-certain actions: apply at once, roll back with an inline error.
- **No layout shift:** reserved heights, fixed column tracks, image dimensions. `aria-busy="true"` on busy regions.

## Empty states

- **First use** is onboarding in place: one line naming what belongs here, one on why it matters, one primary action; optionally a template, import, or a marked deletable sample.
- Sized to the region it replaces; illustration optional, 120px or less, never stock art.
- **No-results** keeps filters visible and editable and states what was searched.

## Errors

- **Plain words, then what to do:** "We couldn't save your changes. Check your connection and try again." Not "Error 500". Never blame the user.
- **Keep the user's data:** form filled, draft kept, upload resumable.
- **Place it where it happened:** field error under the field, region error in the region, page banner only for page-wide problems. Persistent until resolved, never only a toast.
- **Recovery:** Retry, Undo, Contact support with the reference copied; technical detail behind "Details", never a stack trace. `role="alert"` for errors after an action.

## Offline, permissions, success

- **Offline:** non-blocking banner ("You're offline. Changes will sync when you reconnect."); per-item "Saving..." and failed markers; disable only what needs the network, reason in a tooltip; on reconnect "All changes saved" briefly.
- **Permissions:** hide what a role can never use; on a shared link without access show "You don't have access to this project", the owner, Request access. Read-only renders values as text.
- **Success:** the best confirmation is the result (new row highlighted briefly). Toasts only for off-screen results ("Invite sent to ana@company.com"), Undo when reversible, 4-6s, pause on hover, at most 3 stacked; never errors.

## Overflow and edge content

- Test with the longest real name, an empty value, 0, 1 and 10,000 items, a 40-character word.
- `overflow-wrap: anywhere`; `min-width: 0` on text-holding flex children. Truncate only non-essential text and always give the full value (tooltip on hover and focus). Chip lists wrap or collapse to "+n".

## State slop

| Tell | Fix |
|---|---|
| Centred spinner; skeleton that doesn't match | Skeleton rows with the table's columns in the real shell |
| Giant illustration and "Oops!"; "No data" in grey | Small, on-brand, plain words plus the action |
| "Something went wrong." with no next step | Cause, safety of data, Retry, inline persistent |

## Check

- [ ] Every data region has loading, first-use, no-results, error, full states, screenshotted; nothing shifts on arrival.
- [ ] Error copy names the problem and the fix; input survives failures.
- [ ] Permission and offline states designed where they exist; longest-name, zero, one, many-item cases render.
