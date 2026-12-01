# Components: restyling to the tokens

An installed component is a first draft. Shipping its defaults (zinc border, `rounded-md` everywhere, 3px blurry focus halo) is the most common reason AI-made UI looks AI-made. Restyling replaces every visual decision the library made with the product system's.

## Before you start

- Tokens must exist (`drip_guide system`, `drip_guide color`, `drip_guide type`); restyling to nothing just moves the defaults.
- Read the component file and list every hard-coded visual value.

## The pass, in order

1. **Map theme variables.** shadcn reads `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--muted-foreground`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`. Point them at the project's tokens once, globally.
2. **Radius.** Set `--radius` from the system, then check nesting: outer = inner + padding (`drip_guide polish/surfaces`).
3. **Borders and shadows.** Hairline borders for structure, shadow-as-border for raised surfaces, one overlay shadow for popovers and dialogs.
4. **Focus.** Replace `focus-visible:ring-[3px] ring-ring/50` with 2px outline, 2px offset, the ring token.
5. **Type** from the scale; `tabular-nums` on changing numbers. **Sizes** from the size table (`components/anatomy`).
6. **Motion.** Named properties and motion tokens instead of `transition-all` (`drip_guide interaction/motion`); fix `transform-origin` on overlays.
7. **Icons.** The project's one family (`icons_search`, `icons_get`).
8. **Delete** unused variants, sizes, slots.
9. **Dark mode.** Check every state; elevation moves to lighter surfaces.
10. **Sheet it:** variants x sizes x states, light and dark; `fitcheck_shot`.

## Tailwind v4 theme mapping

```css
:root {
  /* the product's tokens (names from drip_guide system/tokens; palette_generate prints them) */
  --bg: oklch(0.985 0.004 85);  --text: oklch(0.21 0.01 85);  --text-muted: oklch(0.48 0.01 85);
  --border: oklch(0.21 0.01 85 / 0.1);  --accent: oklch(0.62 0.19 35);  --accent-subtle: oklch(0.95 0.03 35);

  /* shadcn's names pointed at them */
  --background: var(--bg);  --foreground: var(--text);  --muted-foreground: var(--text-muted);
  --input: var(--border);  --primary: var(--accent);  --ring: var(--accent);
  --radius: 10px; /* base of the radius scale in DESIGN.md */
}

@theme inline {
  --color-background: var(--background);  --color-foreground: var(--foreground);
  --color-primary: var(--primary);  --color-border: var(--border);  --color-ring: var(--ring);
  /* In shadcn "accent" is the SUBTLE hover background, not the brand colour: never point it at --accent. */
  --color-accent: var(--accent-subtle);  --color-accent-foreground: var(--text);
  --radius-md: calc(var(--radius) - 2px);  --radius-lg: var(--radius);
}
```

Colour values come from `palette_generate`, checked with `palette_check`; never by eye in a component file.

## A typical shadcn button

| Default | Change to | Why |
|---|---|---|
| `transition-all` | `transition-[background-color,scale] duration-150 ease-out-strong` | Never animate everything |
| no press state | `active:not-disabled:scale-[0.97]` | Immediate feedback |
| `focus-visible:ring-[3px] ring-ring/50` | `focus-visible:outline-2 outline-offset-2 outline-(--ring)` | Crisp, survives forced colours |

## Card, popover, dialog, input

Card: one elevation decision, not `shadow-sm` + `border`; padding 20-24px. Popover: one overlay shadow token, items 32-36px. Dialog: scrim token, footer right-aligned, primary last. Input: boundary border at 3:1, 16px font on touch.

## Effect components (Magic UI, Aceternity, React Bits)

Replace neon defaults with the palette (one accent); slow the animation until ambient; add a static reduced-motion fallback (most ship none); pause offscreen; remove decorative layers (grain, glow, particles) unless the direction calls for them.

**Do** change the component file, it's yours; **don't** wrap and override with `!` classes. **Do** fix the theme variables once; **don't** recolour each component with hex classes. **Don't** keep unused variants "just in case".

## Checks

- Grep the component folder for `#`, `rgb(`, `bg-zinc`, `bg-slate`, `text-gray`, `rounded-[`, `shadow-sm`/`shadow-xs`, `transition-all`, `ring-[3px]`. Each hit becomes a token or is deleted.
- `fitcheck_lint` for off-scale values; `fitcheck_shot` the sheet; `fitcheck_compare` against the chosen direction.
