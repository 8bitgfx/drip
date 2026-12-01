# Accessibility

An accessible interface works for someone who cannot see the screen, cannot use a mouse, zooms to 200%, turns motion off, uses one thumb, or is colour-blind, and nobody else notices. Text is readable, every control is keyboard-operable with a visible ring, every element tells a screen reader what it is, nothing depends on colour or motion alone. It is not a later pass: it is choosing the right element and number the first time.

## The procedure

1. **Check the palette first:** `palette_check`; note which ink steps pass 4.5:1 on which surfaces and which only 3:1. Fix ramps with `palette_generate` before components use them (`drip_guide color`).
2. **Native elements and proven primitives:** `<button>`, `<a href>`, `<dialog>` or a Radix/React Aria/Base UI primitive. Never hand-roll menus, comboboxes, tabs or dialogs (`drip_guide components`).
3. **Build with the rules below,** then `fitcheck_lint` (catches removed outlines and low-contrast greys).
4. **Keyboard:** Tab from the address bar: every stop visible, in reading order, every action possible, Escape closes, nothing trapped.
5. **Structure:** read the heading outline, landmarks and the accessible name of every button and link (devtools Accessibility pane).
6. **States:** submit a form empty and wrong; errors are text, linked, announced.
7. **Zoom, motion, look:** 200% and 320px; reduced motion; `fitcheck_shot` at phone and desktop.
8. **axe** finds about a third of issues; it never replaces steps 4-7.

## The craft

### 1. Contrast

| Element | Minimum (AA) |
|---|---|
| Body text, labels, placeholders you rely on | 4.5:1 (7:1 for long reading) |
| Large text: 24px+ regular or 18.66px+ bold | 3:1 |
| Meaningful icons, input borders, focus rings, chart marks | 3:1 against neighbours |
| Text over images | 4.5:1 against the real pixels (scrim or calm area, `drip_guide imagery`) |

Don't: `text-gray-400` on white (~2.9:1), grey on a coloured surface, placeholder as the only hint. Check both themes.

### 2. Focus

```css
:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
input:focus-visible, textarea:focus-visible, select:focus-visible { outline-offset: -1px; }
```

- The ring is 3:1 against element and page; a two-tone ring (outline plus page-colour `box-shadow`) survives any background. Rings never animate.
- Focus never hides behind sticky bars: `scroll-padding-top: var(--header-height)` on `html`.
- Never `outline: none` without a `focus-visible` replacement (`fitcheck_lint` errors).

### 3. Keyboard

| Key | Must do |
|---|---|
| Tab / Shift+Tab | every interactive element in visual reading order |
| Enter / Space | activate links and buttons, submit / buttons, toggles |
| Escape | close dialog, menu, popover; return focus to the opener |
| Arrows, Home / End | move within menus, tabs, radio groups, listboxes, sliders; first and last |

- DOM order matches visual order. `tabindex` `0` or `-1` only, never positive.
- "Skip to content" first on pages with a nav, visible on focus.
- Dragging has a keyboard and single-pointer alternative. Hover-only actions also appear on `:focus-within` and on touch.

### 4. Semantics and ARIA
If a native element does it, use it.

| Need | Use | Not |
|---|---|---|
| Action | `<button type="button">` | `<div onClick>` |
| Go somewhere | `<a href>` | `<button onClick={router.push}>` |
| Toggle | `<button aria-pressed>` or `role="switch"` | a div that changes colour |
| Expand | `<button aria-expanded aria-controls>`, `<details>` | click handler on a heading |
| Modal | `<dialog>` with `showModal()` or a library dialog | a fixed div without focus management |
| Group of fields | `<fieldset>` + `<legend>` | a bold div |
| Live update | `role="status"` (polite) or `role="alert"` (urgent) | silent DOM changes |

- Every interactive element has an accessible name containing the visible label; icon-only controls say action and object ("Delete invoice").
- Expose state: `aria-expanded`, `aria-pressed`, `aria-selected`, `aria-current="page"`, `aria-invalid`, `aria-busy`. `aria-hidden="true"` on decorative icons, never on anything focusable.

### 5. Forms and errors

```tsx
<label htmlFor="email">Work email</label>
<input id="email" name="email" type="email" autoComplete="email" required
       aria-invalid={!!error} aria-describedby={error ? "email-error" : undefined} className="h-10 text-base" />
{error && <p id="email-error" className="text-sm text-destructive">{error}</p>}
```

- Visible label above every field; placeholders are format hints. Right `type`, `inputMode`, `autoComplete`. Inputs 16px+ on mobile.
- Errors: text near the field, `aria-describedby`, `aria-invalid="true"`, icon and colour as extra cues; on submit move focus to the first invalid field (or a linking summary). Validate on blur after typing, clear errors when fixed.
- Submit stays enabled (disabled only in flight); never block paste; keep input after a failed submit.

### 6. Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

| Motion | Reduced |
|---|---|
| Slide, scale, parallax entrance | 150ms opacity fade, or none |
| Scroll-linked effects, background video | off; end state, poster frame |
| Auto-playing carousel, marquee | stopped, with controls |

Content is visible with motion and JavaScript off. Anything moving over 5 seconds has pause, stop or hide. Nothing flashes more than 3 times a second. Durations and curves: `drip_guide interaction/motion`.

### 7. Touch targets
24x24 CSS px is the WCAG 2.2 AA floor; 44x44 on touch (iOS 44 pt, Android 48 dp). Expand a small visual with a `::before` of negative inset; 8px between targets. Inline text links are exempt but need underline or contrast.

### 8. Images, media, colour, structure
- **Alt** says what the image tells in context, under ~125 characters; decorative `alt=""`; charts get a short alt plus data in text. Video: captions, pause control, never autoplay with sound. No text in images.
- **Never colour alone:** errors = border + icon + message; status = colour + word; links in prose underlined; charts use direct labels or shapes.
- **Structure:** `<html lang>`, unique `<title>`, one `<h1>`, headings step down one level, landmarks (`header`, `nav`, one `main`, `footer`). At 200% and 320px: nothing cut off, no sideways scroll, unitless line-height, no fixed text-box heights.

### 9. Dynamic content
Status messages go in a `role="status"` region that exists beforehand. Dialog open: focus in; close: focus back. SPA navigation: focus the new `h1`, update the title. Errors stay until dismissed.

## Slop for this craft (full list: `drip_guide rules/slop-tells`)

| Tell | Fix |
|---|---|
| `outline-none` without `focus-visible` | 2px `focus-visible` ring at 3:1 |
| `<div onClick>` button; unnamed icon button | `<button type="button">`; `aria-label` |
| `text-gray-400` on white | A step that passes 4.5:1 (`palette_check`) |
| Red border as the only error; toast-only errors | Text, icon, `aria-invalid`, `aria-describedby` |
| Content at `opacity: 0` until a scroll animation | Visible by default; static end state under reduced motion |
| Hover-only row actions; sticky header covering focus; `user-scalable=no` | `:focus-within`; `scroll-padding-top`; never block zoom |

## Done when
- [ ] `palette_check` passes every text pair at 4.5:1 (3:1 large text, borders, icons, rings) in every theme.
- [ ] Tabbing reaches every control in reading order with a visible ring; Escape closes every overlay.
- [ ] Every button, link and input has an accessible name; every field a visible label; errors are text, linked, announced.
- [ ] Touch targets 44x44 on phone screenshots (never under 24x24); reduced motion leaves no parallax or hidden content.
- [ ] Fitting alt, one `h1`, landmarks, `lang`, `<title>`; at 320px and 200% nothing cut off.

## Reference files
`drip_guide a11y/checklist` (the full checklist by area, keyboard and screen-reader test steps, patterns for dialogs, menus, tabs, comboboxes, accordions, tooltips, toasts). See also `drip_guide color`, `interaction`, `copy/microcopy`, `components`.

## Sources
Impeccable (Apache-2.0) audit and harden, Hallmark (MIT), UI UX Pro Max (MIT), Taste Skill (MIT); inspired by Vercel's Web Interface Guidelines (paraphrased); WCAG 2.2 criteria summarised from the W3C recommendation.
