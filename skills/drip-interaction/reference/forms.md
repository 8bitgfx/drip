# Interaction: forms that feel good

A good form asks for little, says what it wants before you type, accepts how you naturally type, catches mistakes at the right moment, keeps everything entered, and makes the outcome obvious. Most form pain is timing.

## Structure

- One column in the order people think of answers; related short fields (city / postcode, expiry / CVC) may share a row. Ask only what you use.
- Every input has a visible `<label>` connected by `for`/`id`. Placeholder is an example value or nothing.
- Helper text via `aria-describedby`; state the constraint before the error does ("At least 12 characters"). Mark the minority (optional or required), never a red asterisk alone. `<fieldset>`/`<legend>` for radio sets.

| Thing | Desktop | Touch |
|---|---|---|
| Input height | 36-40px | 44-48px |
| Font size | 14-16px | 16px minimum (iOS zooms below) |
| Label to input / field to field | 6-8px / 16-24px | 6-8px / 20-24px |

## Types and keyboards

| Field | Attributes |
|---|---|
| Email | `type="email" autocomplete="email" spellcheck="false" autocapitalize="off"` |
| Password new / login | `autocomplete="new-password"` + show/hide / `current-password` |
| One-time code | `inputmode="numeric" autocomplete="one-time-code" pattern="\d*"` |
| Phone, name | `type="tel" autocomplete="tel"`; `autocomplete="name"` |
| Amount | `inputmode="decimal"`; format on blur |

Never block paste. `enterkeyhint` ("next", "done", "send") on mobile. No auto-advance except split OTP inputs, and those accept a pasted whole code.

## Validation timing

| Moment | Check |
|---|---|
| While typing | No errors; only positive hints (strength meter, counter near the limit) |
| Blur after typing | Format errors for that field |

| Submit | Everything, including empties |
| After an error shows | Re-validate each keystroke so it clears the moment it's fixed |

Errors under the field: danger token plus icon (never colour alone), `aria-invalid="true"`, `aria-describedby`. Say how to fix: "Enter a date like 14/03/2025", not "Invalid input". Accept what you can (trim spaces) and normalise server-side.

## Submit

- A real `<form onSubmit>` with `type="submit"`: Enter submits single-line forms; in a textarea Cmd/Ctrl+Enter. Never submit on Enter while `event.isComposing` (IME).
- Keep submit enabled. If anything is wrong, show all errors and focus the first invalid field (long forms: a focusable summary linking to each field).
- In flight: loading state (`interaction/states`), repeat submits ignored, idempotency key on payment requests.
- Server error: keep every value, show the error near the button, offer retry. Success: the result or an inline "Saved" for 2s; don't reset a form the person may adjust.

## Autosave and controls

Toggles and selects save at once with a quiet "Saved" for 1.5-2s, no toast per change. Text settings save on blur or ~800ms idle with visible state ("Saving...", "Saved", "Couldn't save. Retry"). Unsaved changes on leave: `beforeunload`, a confirm for in-app navigation.

| Choice | Control |
|---|---|
| On/off applied now / submitted with the form | Switch / checkbox |
| One of 2-5 visible | Radio group or segmented control |
| One of 6-15 / many or searchable | Select / combobox |
| Several of many | Checkbox list or multi-select combobox with chips |

Never build these from `<div>`s: `components_find`. Autofocus only when the form is the point, never on mobile.

## Checklist

- [ ] Visible connected labels; types, `inputmode`, `autocomplete` set; paste works; 16px+ and 44px+ on touch.
- [ ] No error before leaving a typed field; Enter submits; submit enabled; failed submit focuses the first error.
- [ ] Double-submit ignored, values kept on failure, unsaved changes protected.
