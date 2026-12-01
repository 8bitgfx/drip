# Theming: light, dark and brand themes

How to wire themes so components never know which is on. What the dark colours should be is a colour question (`drip_guide color/dark-mode`); this is the plumbing.

## The model

- A theme overrides **semantic tokens only**; primitives stay the same. `:root` holds the default; other themes are selectors redefining the same names.
- Components use semantic tokens. No `dark:bg-zinc-900` in a component: if one needs a dark-specific value, the system lacks a role.
- Ship dark only when the brief, platform or existing app asks for it. Half-done dark is worse than none.

## Selectors

The explicit choice wins over the OS preference.

```css
:root { color-scheme: light; /* light semantic tokens */ }
.dark, [data-theme="dark"] { color-scheme: dark; /* dark overrides */ }
@media (prefers-color-scheme: dark) {
  :root:not(.light):not([data-theme="light"]) { color-scheme: dark; /* same overrides */ }
}
```

To avoid writing overrides twice, keep them in the explicit selector only and let the no-flash script set the attribute from the OS preference.

- **`color-scheme`** in every theme block makes native controls and scrollbars follow.
- **`<meta name="theme-color">`** one per scheme, or update from the toggle.
- **Tailwind v4:** `@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));`

## The toggle

- Three states: **System** (default), Light, Dark. Store in `localStorage` (key `theme`).
- Put it in settings, footer or user menu; on marketing pages a header icon button with `aria-label`.
- Switching must not animate every colour: disable transitions for a frame.

On switch: add a `theme-switching` class (`* { transition: none !important }`), set `dataset.theme` and `localStorage`, remove the class two animation frames later.

## No flash of the wrong theme

A tiny blocking script in `<head>`, before any dependent stylesheet:

```html
<script>
  (function () { try {
    var c = localStorage.getItem("theme") || "system";
    var dark = c === "dark" || (c === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch (e) {} })();
</script>
```

- **Next.js App Router:** `next-themes` (`attribute="data-theme"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`) and `suppressHydrationWarning` on `<html>`; no second mechanism.

## Brand themes and sub-themes

- **Brand / white-label accent:** `[data-brand="x"]` overriding only `--accent`, `--accent-hover`, `--accent-subtle`, `--on-accent`, `--focus`; `palette_check` each against both themes' surfaces.
- **Inverted sections:** `data-theme="dark"` on the section re-themes everything inside.

## What changes with the theme

| Thing | Light | Dark |
|---|---|---|
| Elevation | shadows | lighter surfaces + 1px light ring; shadows only for overlays |
| Card vs page | lighter card on tinted page | card always lighter than page |
| Accent | as designed | L +5 to 10%, chroma -0.02 to -0.04 |
| Text on accent | usually white | re-check; often near-black |
| Images, logos | as is | never CSS `invert()` a photo; dark logo variant |

## Accessibility settings

`prefers-contrast: more`: `--text-muted` toward `--text`, borders to `--border-strong`. `forced-colors: active`: focus uses `outline`; icons `currentColor`. `prefers-reduced-transparency`: solid surfaces.

## Testing

- Compare light and dark side by side: dark must look designed, not inverted. `palette_check` every pair in dark separately.
- Switch themes with an open menu and a toast: nothing flashes; reload: no wrong-theme flash. `fitcheck_shot` both themes.
