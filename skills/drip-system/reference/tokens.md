# Tokens: structure, naming and the file

How to lay out the token file so it themes simply and maps onto Tailwind v4, shadcn/ui and token pipelines. Values are a sound default; the chosen direction overrides them.

## Naming rules

- **Semantic colours use short role names:** `--bg`, `--surface`, `--surface-raised`, `--text`, `--text-muted`, `--border`, `--border-strong`, `--accent`, `--accent-hover`, `--accent-subtle`, `--on-accent`, `--focus`, `--danger`, `--success`, `--warning`, `--overlay`. `palette_generate` prints these for both themes plus the ramps; add `--focus`, the state roles and `--overlay` yourself.
- **Tailwind exposes them as `--color-*`** in `@theme inline` (`--color-bg: var(--bg)`). The names must differ: `--color-bg: var(--color-bg)` is a cycle and the colour disappears.
- Other families keep a prefix: `--font-`, `--text-`, `--radius-`, `--shadow-`, `--z-`, `--dur-`, `--ease-`. Role before variant before state.
- Shadows are named by role, not size (Tailwind owns `--shadow-sm`).
- Primitives may describe value (`--rust-600`); semantic tokens never. One format per family (bare HSL channels stay bare HSL).

## A complete token file (CSS variables + Tailwind v4)

Replace hues and accent with the direction's values (`palette_generate` prints pasteable ramps). `--hue` tints neutrals and shadows. The motion block is copied from `drip_guide interaction/motion`, its single home.

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));

/* 1. Primitives */
:root {
  --hue: 60;
  --stone-50: oklch(98.5% 0.004 var(--hue));  --stone-100: oklch(96.5% 0.006 var(--hue));
  --stone-200: oklch(92% 0.008 var(--hue));   --stone-300: oklch(86% 0.010 var(--hue));
  --stone-400: oklch(71% 0.012 var(--hue));   --stone-600: oklch(46% 0.014 var(--hue));
  --stone-800: oklch(27% 0.012 var(--hue));   --stone-900: oklch(21% 0.011 var(--hue));  --stone-950: oklch(16% 0.010 var(--hue));
  --rust-300: oklch(78% 0.10 40);  --rust-400: oklch(70% 0.14 40);  --rust-500: oklch(62% 0.17 40);
  --rust-600: oklch(55% 0.17 40);  --rust-700: oklch(48% 0.15 40);
}

/* 2. Semantic tokens, light */
:root {
  color-scheme: light;
  --bg: var(--stone-50);  --surface: oklch(100% 0 0);  --surface-raised: var(--stone-100);
  --text: var(--stone-900);  --text-muted: var(--stone-600);
  --border: var(--stone-200);  --border-strong: var(--stone-300);
  --accent: var(--rust-600);  --accent-hover: var(--rust-700);
  --accent-subtle: oklch(95% 0.03 40);  --on-accent: oklch(99% 0 0);  --focus: var(--rust-500);
  --danger: oklch(55% 0.19 27);  --success: oklch(56% 0.13 150);  --warning: oklch(76% 0.15 75);
  --shadow-hairline: 0 0 0 1px oklch(20% 0.01 var(--hue) / 0.08);
  /* --shadow-raised, -overlay, -modal: the ladder from drip_guide system */
  /* --z-*: the ladder from drip_guide system */
  /* motion: copied from drip_guide interaction/motion */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --dur-press: 140ms; --dur-fast: 150ms; --dur-base: 200ms; --dur-modal: 240ms; --dur-sheet: 300ms;
}

/* 3. Dark: semantic tokens only */
.dark, [data-theme="dark"] {
  color-scheme: dark;
  --bg: var(--stone-950);  --surface: var(--stone-900);  --surface-raised: var(--stone-800);
  --text: var(--stone-50);  --text-muted: var(--stone-400);
  --border: oklch(30% 0.012 var(--hue));  --border-strong: oklch(38% 0.012 var(--hue));
  --accent: var(--rust-400);  --accent-hover: var(--rust-300);
  --accent-subtle: oklch(30% 0.05 40);  --on-accent: var(--stone-950);  --focus: var(--rust-400);
  --shadow-hairline: 0 0 0 1px oklch(100% 0 0 / 0.08);   /* depth = lighter surfaces + light rings */
  --shadow-overlay: 0 8px 24px oklch(0% 0 0 / 0.4), 0 0 0 1px oklch(100% 0 0 / 0.10);
}

/* 4. Tailwind mapping */
@theme inline {
  --color-bg: var(--bg);  --color-surface: var(--surface);  --color-surface-raised: var(--surface-raised);
  --color-fg: var(--text);  --color-fg-muted: var(--text-muted);
  --color-border: var(--border);  --color-border-strong: var(--border-strong);
  --color-accent: var(--accent);  --color-accent-hover: var(--accent-hover);
  --color-accent-subtle: var(--accent-subtle);  --color-on-accent: var(--on-accent);
  --color-focus: var(--focus);  --color-danger: var(--danger);
  --color-success: var(--success);  --color-warning: var(--warning);
}

@theme {
  --font-display: "Display Face Variable", ui-serif, Georgia, serif;
  --font-sans: "Hanken Grotesk Variable", ui-sans-serif, system-ui, sans-serif;
  --text-display: clamp(2.5rem, 1.4rem + 3.9vw, 4.5rem);  --text-display--line-height: 1.05;
  --radius-sm: 4px;  --radius-md: 8px;  --radius-lg: 12px;  --radius-xl: 16px;
  --ease-out-strong: cubic-bezier(0.23, 1, 0.32, 1);   /* utilities; Tailwind's own ease-out is left alone */
}

/* 5. Base */
@layer base {
  html { background: var(--bg); color: var(--text); font-family: var(--font-sans); }
  :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
}
```

Markup: `shadow-(--shadow-raised)`, `z-(--z-modal)`, `duration-(--dur-base)`. Reduced motion: `drip_guide interaction/motion`.

## Tailwind v4 notes

- **`@theme inline`** when the value is a `var()` of a theme-changing token; plain `@theme` for literals (fonts, sizes, radius, easings, breakpoints).
- **Names Tailwind owns** (`--text-lg`, `--radius-md`, `--ease-out`, `--font-sans`, `--breakpoint-md`) are replaced by yours: fine in a new project, check first in an existing one.
- **Never `--spacing-<name>`:** Tailwind derives `w-*`, `max-w-*`, `p-*`, `gap-*` from it, so `--spacing-xl: 40px` turns `max-w-xl` into 40px. Keep `--spacing: 0.25rem` (`p-1` 4px, `p-2` 8, `p-4` 16, `p-6` 24, `p-8` 32, `p-12` 48).
- **`@custom-variant dark`** defines `dark:`; class or attribute beats the media query so a toggle works.
- `@import` first; a late one is dropped silently.
- **Tailwind v3:** point `theme.extend.colors` at `var(--bg)` and friends; don't migrate to v4 as a side effect.

## shadcn/ui projects

shadcn already has a semantic layer: use it, don't add a second.

| Drip role | shadcn variable | Watch out |
|---|---|---|
| bg / text / surface | `--background` / `--foreground` / `--card` | |
| accent (brand action) | `--primary`, `--primary-foreground` | shadcn's `--accent` is a hover surface, not the brand colour |
| text-muted | `--muted-foreground` | `--muted` is a background |
| border / focus | `--border`, `--input` / `--ring` | |
| danger | `--destructive` | add `--success`, `--warning` in the same format |

Before restyling a component from `components_get`, read which variables it uses and theme through those.

## DTCG and what is not a token

`tokens.json` only when asked (Style Dictionary, Tokens Studio): `$type` on every token, OKLCH as a string, `clamp()` stays in CSS. Not a token: a value used once, two look-alike values with different intents, every Tailwind default you happen to use.
