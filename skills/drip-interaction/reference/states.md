# Interaction: states

A control is not done until every state it can be in is designed. Write the whole table once per control type, as tokens and shared styles; every instance inherits it.

## The set and the values

| State | Applies to | Visual change | Timing |
|---|---|---|---|
| Hover | fine pointer, all pointer targets | filled: one step toward ink (~6-8% lightness OKLCH); ghost/row: 4-6% ink tint; link: underline appears or goes full ink | 120-150ms in, 100ms out, `ease` |
| Active | pointer/key down | `scale(0.97)` or one step deeper than hover; cards 0.99 | 120-140ms, `--ease-out` |
| Focus-visible | keyboard, all focusable | 2px outline, 2px offset, ring token at 3:1 | instant |

| Disabled | unavailable | opacity 0.45-0.5, no hover/press, no shadow | instant |
| Loading / busy | async in flight | label hidden (width kept), 14-16px spinner, `aria-busy` | spinner after 150-300ms, stays 300-500ms |
| Selected / on | tabs, toggles, rows, chips | fill or indicator plus weight/icon (never colour alone) | 150ms; indicator travel 200ms |
| Invalid | failed validation | danger border, message, icon | on blur/submit, instant |

**Order in CSS** (later wins): default, hover, focus-visible, active, selected (`aria-pressed`, `data-state=on`), invalid, disabled and loading last (they cancel hover and active).

## Button

```css
.btn { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  height: 2.25rem; padding-inline: 0.875rem; border-radius: var(--radius-md);
  background: var(--accent); color: var(--on-accent);
  transition: background-color 140ms ease, scale 140ms var(--ease-out);
  touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
@media (hover: hover) and (pointer: fine) { .btn:hover { background: var(--accent-hover); } }
.btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.btn:active { scale: 0.97; }
.btn:disabled, .btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; scale: 1; background: var(--accent); }
.btn[aria-busy="true"] > .label { visibility: hidden; }  /* spinner is absolutely positioned */
```

Tailwind v4: `transition-[background-color,scale] duration-150 ease-out-strong active:not-disabled:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 aria-busy:cursor-progress`.

Loading: show the spinner after 200ms and keep it at least 400ms; the button ignores clicks while pending, spinner visible or not.

## Inputs

Border `--border` (3:1 against surface); hover one step darker; focus `--accent` border plus 3px ring at 20%; invalid `--danger` border and ring, message below with `aria-describedby`; disabled at 50%; read-only no border, full contrast. Placeholder at 50-60% of ink contrast, never the only label.

## Icon buttons, links, rows

- Icon button: 32-40px box, 16-20px icon, hit area to 40px (44 touch) via `::after`; `aria-label` names the action.
- `<a>` navigates, `<button>` acts, never `<div onClick>`.
- Acting rows: the whole row is one link or button, nested actions stop propagation. Hover tint 4-6%, selected stronger tint plus indicator, focus ring inset (`outline-offset: -2px`) so `overflow: hidden` doesn't clip it; actions show on hover and `:focus-within`, always on touch.

## Style from data attributes

Radix / shadcn: `data-state="open|closed|on|off|checked|active"`, `data-disabled`, `data-highlighted`. Base UI: `data-open`, `data-pressed`, `data-disabled`, `data-starting-style`, `data-ending-style`. React Aria: `data-hovered`, `data-pressed`, `data-focus-visible`, `data-selected`, `data-invalid` (pointer-aware; prefer over pseudo-classes).
