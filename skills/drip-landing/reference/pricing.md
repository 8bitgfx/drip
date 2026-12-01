# Landing: pricing, the close and honest conversion

Pricing is where the visitor decides: every number real, every period stated, the recommended plan chosen for the target buyer, the step after the button obvious. Clarity and removed doubt, never pressure.

## Choose the layout

| Situation | Layout |
|---|---|
| Subscription, 3 tiers | **Three cards**, the target buyer's plan marked |
| Free + paid, or two fixed prices | **Two cards** beside one column of what every plan includes |
| One price | **Single offer**: price, inclusions, button, guarantee; no fake tiers |
| Usage-based | **Calculator or rate table**: unit price, free allowance, a worked example ("10,000 calls = about $12/mo") |
| Many feature differences | Cards for the top-level choice, then a **comparison table** |

## The plan card

- **Order:** plan name; who it is for ("For teams of 15 to 50"); price with period ("$59 / month"); billing line ("Billed yearly at $708"); one full-width button; 5 to 7 inclusion lines, the first "Everything in Team, plus:" for higher tiers.
- Cards share rows (subgrid or fixed row tracks). Tabular figures; currency symbol no larger than the digits.
- **Emphasis:** the recommended plan gets the filled button and one word ("Recommended"); never a different card colour, glow, 1.1x scale or negative margins. Others get the quiet button.

## The period switch

Segmented control (`role="radiogroup"`), "Monthly" and "Yearly"; the yearly saving matches the arithmetic. Default to the period most buyers choose; if yearly, show "billed yearly" beside the monthly-equivalent price. Store both values (`data-monthly`, `data-yearly`); card height stays fixed.

## The comparison table

- Feature names left (sentence case, 4 of 12 columns), plans as columns; header with name, price, button (recommended filled); rows grouped under small headings.
- Cells: a check with hidden "Included", a muted dash with hidden "Not included", or a short value ("5 seats"); never a red cross.
- Rows 44 to 48px, horizontal 1px rules only, no outer border.
- Phones: each plan as its own block of rows, or a picker showing one column (`drip_guide layout/responsive`).

## Around the pricing

- **FAQ follows pricing** and answers the money questions: after the trial, changing plans, refunds, per-seat charges, cancelling (one sentence).
- One real quote beside pricing; guarantees only if real, stated once. Say whether VAT or sales tax is included.
- **Enterprise:** a short row under the cards ("Over 200 staff? Talk to sales") with what changes (SSO, invoicing, SLA), not an empty "Custom" card.

## Forms that convert

| Form | Fields | After submit |
|---|---|---|
| Waitlist, newsletter | Email only | "You're on the list. We'll email you when it opens." |
| Demo / contact sales | Name, work email, company, team size (select), optional message | Who replies and when |
| Booking | Date, time, party size or service, name, email or phone | Booking summary and how to change it |
| Trial sign-up | Email (+ password or SSO) | Straight into the product unless verification is required |

Field rules (detail in `drip_guide app/tables-forms`): visible label above every field; one column; `type`, `inputmode`, `autocomplete` set, paste never blocked, 16px on phones; validate on blur once touched, errors say what to type ("Enter your work email, like ana@company.com"); submit stays enabled, shows pending, never double-submits; success replaces the form only after a real send; no pre-ticked consent.

## The close

The main action once more, word for word, after the last calm section: one large button (56 to 72px desktop, full width on phones) with one true doubt-removal line beside it. No second, different action; no "Still not sure?" guilt copy.
