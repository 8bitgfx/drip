# Accessibility: checklist and patterns

Run on every screen you build or change. WCAG 2.2 A and AA. Rules and numbers live in `drip_guide a11y`; this is the test list.

## 1. Perceivable
- [ ] Text 4.5:1 (large 3:1); borders, meaningful icons, focus rings, chart marks 3:1 (`palette_check`); text over images measured on real pixels; both themes.
- [ ] Nothing conveyed by colour alone (status, errors, required, chart series, links in prose).
- [ ] Every `<img>` has `alt` (meaningful, or `alt=""` for decorative); icon SVGs beside text `aria-hidden="true"`, standalone ones `role="img"` with a name; charts have a text summary or table; speech video has captions, no autoplay with sound; no text in images.
- [ ] `<html lang>` correct (`dir="rtl"` where needed); one `<h1>`, no skipped levels; landmarks (`header`, labelled `nav`, one `main`, `footer`); real lists, `<th scope>` tables, `<fieldset>` + `<legend>`; unique `<title>`.
- [ ] 320px: no horizontal scroll (tables, code scroll in their container). 200% zoom: nothing cut off or overlapping. No fixed heights on text containers; unitless line-height; no `user-scalable=no` or `maximum-scale=1`.

## 2. Operable
- [ ] Every interactive element reachable by Tab in visual order; every action possible by keyboard (including drag alternatives); no trap outside an open modal; Escape closes overlays; no positive `tabindex`; skip link first and visible on focus; hover-revealed controls also on `:focus-within`.
- [ ] Every focusable element shows an instant `:focus-visible` ring (2px+, 3:1); never hidden under sticky headers, cookie bars or chat widgets; dialog open moves focus in, close returns it; route change moves focus to new content and updates the title; deleting an item moves focus to a neighbour, not `<body>`.
- [ ] Targets 24x24 CSS px minimum, 44x44 on touch, 8px apart; actions fire on pointer up, not down; every drag and multi-finger or path gesture has a single-pointer alternative.
- [ ] `prefers-reduced-motion: reduce` removes parallax, large movement, scroll-linked effects; content visible with motion and JavaScript off; anything moving over 5 seconds can be paused; nothing flashes more than 3 times a second;

## 3. Understandable
- [ ] Every field has a visible label tied by `for`/`id`; the accessible name contains the visible text; `type`, `inputmode`, `autocomplete` set; required marked and `required` or `aria-required`; format constraints shown before submit.
- [ ] Errors: text beside the field, `aria-invalid="true"`, `aria-describedby`, icon plus colour; failed submit moves focus to the first invalid field or a linking summary; input kept; paste never blocked;.
- [ ] Navigation and help in the same place on every page; same control, same name; link text makes sense out of context; errors say what happened and how to fix it (`drip_guide copy/microcopy`).

## 4. Robust
- [ ] Native elements for buttons, links, inputs, dialogs; custom widgets expose role, name and state (`aria-expanded`, `aria-pressed`, `aria-selected`, `aria-checked`).
- [ ] Status messages in a `role="status"` or `role="alert"` region present before the update.
- [ ] No duplicate `id`s; every `aria-describedby`/`aria-labelledby` target exists; nothing focusable inside `aria-hidden="true"`.

## 5. Test steps (15 minutes per screen)
1. **Keyboard (5 min):** click the address bar, Tab through; note stops with no ring, out-of-order stops, unreachable actions, traps. Open and close every menu and dialog with Enter and Escape.
2. **Zoom and reflow (2 min):** 200%, then 320px wide.
3. **Contrast (2 min):** `palette_check` on tokens; devtools on the lightest text and input borders.
4. **Reduced motion (1 min):** devtools Rendering, emulate `prefers-reduced-motion: reduce`, reload, scroll.
5. **Names and structure (3 min):** devtools Accessibility pane, or axe.
6. **Forms (2 min):** submit empty, then with one wrong value; check messages, focus, kept input.

### Screen reader spot check

VoiceOver macOS: Cmd+F5, VO+Right, VO+U (headings). NVDA: Ctrl+Alt+N, Down arrow, Insert+F7. TalkBack: both volume keys 3 s, swipe right. VoiceOver iOS: triple-click side button, rotor for headings. Listen for: each control announced with role and useful name, state changes announced, no "button button" or "image image-1234.png", no silent updates.

## 6. Component patterns
Prefer a tested primitive (Radix, React Aria, Base UI); if hand-rolled, match this table.

| Component | Element / role | Keys | Focus |
|---|---|---|---|
| Dialog (modal) | `<dialog>` via `showModal()`, or `role="dialog"` + `aria-modal="true"`; `aria-labelledby` = title | Escape closes; Tab cycles inside | in on open; back to opener; page behind `inert` |
| Accordion | `<button aria-expanded aria-controls>`, or `<details><summary>` | Enter/Space | stays on button |
| Tabs | `tablist`, `tab` with `aria-selected`, `tabpanel` with `aria-labelledby` | Left/Right, Home/End; Tab enters panel | only selected tab in Tab order |
| Menu (actions) | button `aria-haspopup="menu"` `aria-expanded`; `menu` with `menuitem` | Enter/Space/Down opens; arrows; Escape; type-ahead | first item on open; back to button |
| Site navigation | `<nav>` with link list; disclosure buttons for sub-lists | Tab through links; Enter/Space toggles | normal order (no `role="menu"`) |
| Combobox | `<input role="combobox" aria-expanded aria-controls aria-activedescendant>` + `listbox` with `option` | Down opens/moves; Enter selects; Escape closes then clears | stays in input |
| Select, switch, radio | native `<select>`; `<button role="switch" aria-checked>`; `<fieldset>` + radios | native; Space; arrows | one stop per group |
| Tooltip | `role="tooltip"`, trigger `aria-describedby` | Escape hides; shows on focus at once | never holds focus or essential info |
| Toast | `role="status"` (`alert` for errors) | action reachable; close button | does not steal focus |
| Data table | `<table>`, `<caption>`, `<th scope>`; sortable headers are buttons with `aria-sort` | | |
| Carousel | region `aria-roledescription="carousel"` + label | prev/next buttons; pause if autoplay | autoplay stops on focus and hover |
| Icon button | `<button type="button" aria-label>` (action + object) | Enter/Space | visible ring; 44x44 touch |

## 7. Quick fixes

`sr-only` span for names; skip link `sr-only focus:not-sr-only focus:fixed`; `<main id="main" tabIndex={-1}>`; a pre-rendered `<p role="status" aria-live="polite" className="sr-only">`; `before:absolute before:-inset-2` for hit areas; `motion-reduce:transition-none`.

## Sources
WCAG 2.2 (W3C); Impeccable (Apache-2.0), Hallmark (MIT), UI UX Pro Max (MIT); component keys from the WAI-ARIA Authoring Practices; inspired by Vercel's Web Interface Guidelines (paraphrased).
