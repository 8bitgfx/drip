# Copy: microcopy

The small words decide whether a product feels finished. Write microcopy for every state of every screen you touch, in the product's voice: plain under stress, brief on success, specific always.

## Message hierarchy
Per state, in order: the one fact the user needs now; the action available next; context only if it changes the decision. Calm for errors and money, brief for success, warm for empty and first-run. Say each idea once.

## Buttons

| Situation | Pattern | Example |
|---|---|---|
| Primary | Verb + object | "Send invoice" |
| To a page | "See" / "Read" / "Open" + thing | "See pricing" |
| Multi-step | "Continue" for step 2+; last step names the outcome | "Pay €48" |
| Destructive | Verb + object, secondary or danger style | "Delete project" |
| Cancel | "Cancel", or "Keep editing" if ambiguous | |
| Loading | Label plus spinner, or present participle | "Sending…" |
| Disabled | Explain why nearby, never only greyed | "Add a client first" |

1-4 words, sentence case, no arrows, emoji or exclamation. One label per action across nav, page, dialog and toast.

## Form fields

| Part | Rule | Example |
|---|---|---|
| Label | A noun, always visible, above the field | "Work email" |
| Placeholder | Only a format example, or nothing | "name@company.com" |
| Helper | A constraint the user cannot guess | "At least 12 characters" |
| Optional | Mark the minority | "Phone (optional)" |

Cut placeholders that repeat the label and helpers that restate it.

## Validation errors
What is wrong plus how to fix it, without blame.

| Situation | Write | Not |
|---|---|---|
| Required empty | "Enter your company name." | "This field is required." |
| Wrong format | "Enter an email like name@company.com." | "Invalid email." |
| Too short | "Use at least 12 characters (8 so far)." | "Password too weak." |
| Taken | "That handle is taken. Try sam-studio." | "Username unavailable." |

Timing: validate when the user leaves a field; report empty required fields on submit; once a field errs, re-check each keystroke and clear it the moment it passes. Keep input after a failed submit; never pre-disable submit. Assistive tech: `drip_guide a11y`.

## System errors
What failed, why if known, what to do now; preserve the user's work and say so.

| Situation | Write |
|---|---|
| Network | "Couldn't connect. Check your internet and try again." + Try again |
| Save failed | "Couldn't save your changes. Your draft is kept on this device." |
| Server | "Ledger isn't responding. Nothing was lost; try again in a minute." |
| Permission | "Only workspace owners can delete clients. Ask Maria for access." |
| Declined | "Your card was declined. Try another card or contact your bank." |

Never "Oops", "Something went wrong" alone, a raw code as the message (codes go in a quiet detail line), blame, a promised cause you do not know, or an error that auto-dismisses before it can be read.

## Empty states

| Kind | Example |
|---|---|
| First use: what lives here + first action | "No invoices yet. Create one to bill your first client." |
| No search results: what was searched + how to widen | "No clients match ‘Acme’. Check the spelling or search by email." |
| Filtered to nothing: name the filter + clear it | "No paid invoices in March." + Clear filters |
| Cleared: state it, no celebration | "No unread notifications." |
| Failed to load: error pattern, not empty | "Couldn't load invoices." + Try again |

One line for what is empty, one optional line for why, one action. No emoji or exclamation.

## Loading and progress
- Under 300ms nothing; 300ms-2s a spinner or skeleton without words; over 2s name the real work ("Importing 240 contacts…"); over 10s progress or an estimate and a way to leave.
- Skeleton where the shape is known; spinner only inside a button. Never fake progress.

## Success
Visible result: say nothing. Invisible: confirm in the button's words ("Invite sent to sam@studio.com"). Mention the next consequence only when it changes what the user does. No "Success!", "successfully", or confetti for routine actions.

## Destructive actions and confirmations
- Reversible: act at once and show "Project archived" with Undo for 5-10 seconds instead of a confirm.
- Irreversible: name the object and consequence in the title; repeat the verb on the button. The most destructive (delete account, drop a database): type the name to confirm.

```
Delete "Q3 report"?
The report and its 14 comments will be removed for everyone. This can't be undone.
Cancel / Delete report
```

## Toasts and tooltips
- Toasts for invisible effects and failures only. One line, sentence case, no full stop on a fragment ("Link copied"), an action if it helps. Success toasts dismiss after 4-6 seconds; errors stay until dismissed or fixed. Notifications name who did what to which thing ("Maria commented on INV-204").
- Tooltips name the control and its shortcut ("Bold (Ctrl+B)"); never repeat the visible label; never the only home of needed information.

## Numbers, dates and units

| Item | Rule | Example |
|---|---|---|
| Large numbers | Separator from 1,000; abbreviate only when tight | 12,480 / 12.5k on an axis |
| Units, percent | Non-breaking space before units; % with no space | 10 MB, 38% |
| Dates | `Intl.DateTimeFormat`; spell the month | 3 Feb 2026 |
| Ranges | En dash, no spaces | 9–5 |
| Counts | Real plural rules, never `item(s)` | "1 invoice", "2 invoices" |
| Comparable figures | `font-variant-numeric: tabular-nums` | tables, prices |

## Translation
Whole messages, never fragments joined in code; leave 30-40% room; accessible name matches visible label; link text works out of context; colour or icon never carry meaning alone.

## Sources
Adapted from Impeccable (Apache-2.0), Hallmark (MIT), unslop-ui (MIT), Taste Skill (MIT) and UI UX Pro Max (MIT) form and feedback guidelines.
