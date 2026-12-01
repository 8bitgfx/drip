# Polish: edge states

Real people arrive with nothing yet, a thousand items, a 90-character company name, no signal, no edit permission. Each is a screen someone will see; design it as deliberately as the happy path.

## Empty

| Kind | Show |
|---|---|
| First use | What this place is for, the one action that fills it, optionally a sample |
| No results | What was searched, a way to clear or broaden it |
| Cleared (inbox zero) | A quiet confirmation; no call to action |

- Title (what), one line (why or next), one button; at most a small icon from the project's family, never a giant stock illustration.
- Keep the surrounding chrome (table header, filters). Product voice, no "Oops!" (`drip_guide copy`).

## Loading

| Wait | Show |
|---|---|
| under ~300ms | Nothing new; keep old content or the blank region at its size |
| 300ms-1s | Skeleton, or a small inline spinner in a button |
| 1-10s | Skeleton plus, for multi-step work, what is happening ("Importing 240 contacts") |
| over 10s | Determinate progress, leave-and-return, notify when done |

- Skeletons match the real boxes (text lines 60-90% wide, radii) so nothing moves on arrival. Shimmer subtle, off under reduced motion.
- Spinners delayed 150-300ms, shown at least 300-500ms. Infinite scroll: a loading row at the end; keep scroll position on return. Refresh keeps stale content with a small indicator.
- Optimistic updates show the result at once, pending only if confirmation takes over ~1s, roll back with a message.

## Error

- What happened, what it means, what to do: "Couldn't load invoices. Check your connection and try again." + **Retry**.
- Place it where the failure is: inline for a field, in the card for a widget, page top only for whole-page failures. One failing widget never blanks the dashboard. Never clear a form on error.
- Distinguish validation, permission, not found, server, rate limit (wait N seconds), offline (retries when back).
- Errors stay until fixed or dismissed; error ID and status behind "Details".
- Partial failure: "18 of 20 moved. 2 couldn't be moved: (list) Retry". Missing values show one placeholder (muted `–`), not blanks or mixed "N/A". Failed images: neutral surface at the right ratio, never the broken-image glyph.

## Long and short content

| Case | Handling |
|---|---|
| Long single-line labels | `truncate` with `min-w-0` on the flex child; full value on hover/focus; truncate the middle of file names |
| Long multi-line text | `line-clamp-2` or `3`, consistent per component |
| Long words, URLs, hashes | `overflow-wrap: anywhere` |
| Very short content | No orphan separators (`·`, `,`, `|`) when a neighbour is missing |
| Translations | +30-40% width, no fixed text widths |
| RTL | Logical properties; `dir="auto"` on user text |

## Numbers

- 0, 1, many: `Intl.PluralRules`. Large values: `Intl.NumberFormat`, compact where tight (`12.4K`) with the exact value on hover.
- Real minus (`−`); sign plus colour for gains and losses. Never round money silently. Percent decimals consistent.
- Changing values `tabular-nums` with reserved width. Dates relative when recent, absolute past a week, in the viewer's locale and zone.

## Many items, permissions, offline, first run

- Over a few hundred rows: virtualise (TanStack Virtual) or paginate, sticky header. Selects over ~10 options become searchable comboboxes. Chips overflow to "+5"; avatars stack to 3-5 then "+N"; charts group the tail as "Other" (`drip_guide app`).
- Read-only: full contrast, no edit chrome, say why ("Only admins can change billing"). Hide what someone can never use; disable with an explanation what they could unlock.
- Offline: say it once, quietly (bar or chip, not a modal); queue actions as pending. Test with "Slow 4G" and offline.
- First visit: the empty state is the onboarding, one next step. Returning: restore scroll, tabs, filters, drafts. Expired session: keep the draft, re-authenticate in place.

## Sources

Impeccable (Apache-2.0) *harden* and *polish*; UI UX Pro Max (MIT); *Make Interfaces Feel Better* (MIT); Taste Skill (MIT); Vercel Web Interface Guidelines (paraphrased).
