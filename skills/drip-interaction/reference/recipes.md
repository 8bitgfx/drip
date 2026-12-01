# Interaction: motion recipes

Working starting points. Tokens (`--ease-out`, `--ease-in-out`, `--ease-drawer`, `--ease-enter`) are in `interaction/motion`. Check `components_find` first: shadcn/Radix, Base UI, Sonner and Vaul expose the state hooks used below.

## Press

```css
.pressable { transition: scale 140ms var(--ease-out); }
.pressable:active:not(:disabled) { scale: 0.97; }
```

Range 0.96-0.98, cards 0.98-0.99.

## Dropdown / popover / select / tooltip / dialog

Radix via shadcn: `origin-(--radix-dropdown-menu-content-transform-origin)` plus `data-[state=open]:animate-in fade-in-0 zoom-in-95` (and the `closed` / `out` pair), `duration-150 ease-out-strong`. Base UI (interruptible, shared by tooltip and dialog):

```css
.menu { transform-origin: var(--transform-origin); transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out); }
.menu[data-starting-style], .menu[data-ending-style] { opacity: 0; transform: scale(0.96); }
.menu[data-ending-style] { transition-duration: 130ms; }
```

- Tooltip: 130ms, `transform-origin: var(--radix-tooltip-content-transform-origin)`; `[data-state="instant-open"] { transition-duration: 0ms }`. Provider `delayDuration={500}`, `skipDelayDuration={300}`.
- Dialog: `transform-origin: center`, 220ms, start state `opacity: 0; transform: scale(0.96) translateY(4px)`, exit 160ms; backdrop shares the duration (opacity only). A dialog opened by shortcut opens without animation.

## Sheet / drawer

Vaul for anything draggable (`--ease-drawer`, 300ms). Non-draggable side sheet:

```css
.sheet { transition: transform 300ms var(--ease-drawer); }
.sheet[data-state="closed"] { transform: translateX(100%); }   /* bottom sheet: translateY(100%) */
```

Close at 240ms.

## Toast

Sonner. If you must build one, use transitions not keyframes (bursts must retarget): `opacity` and `translateY(100%)` at 280ms via `@starting-style`, leaving 200ms.

## Accordion

```css
.panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 200ms var(--ease-out); }
.panel[data-state="open"] { grid-template-rows: 1fr; }
.panel > .inner { overflow: hidden; min-height: 0; }
```

The one tolerated layout animation: 200ms, never on long lists.

## Tab / segmented indicator

```tsx
<span aria-hidden className="absolute inset-y-1 left-0 rounded-md bg-(--surface-2)
  transition-[translate,width] duration-200 ease-in-out-strong"
  style={{ translate: `${active.left}px 0`, width: active.width }} />
```

If width janks, set it instantly and animate `translate` + `scale`. Not `layoutId` on tabs that trigger route loads.

## Icon swap and list removal

```tsx
<AnimatePresence mode="popLayout" initial={false}>
  <motion.span key={copied ? "check" : "copy"}
    initial={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
    exit={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
    transition={{ type: "spring", duration: 0.3, bounce: 0 }}>
    {copied ? <Check /> : <Copy />}
  </motion.span>
</AnimatePresence>
```

List removal that closes the gap: the same `AnimatePresence mode="popLayout"` around `<motion.li key={it.id} layout exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>`.

## Number change, hold to confirm

Numbers: `tabular-nums`; a changed digit exits 8px up, the new one enters from 8px below, 200ms. Never count a price up from zero.

Hold to confirm: a fill `clip-path: inset(0 100% 0 0)` to `inset(0)` on `:active` over 1500ms `linear` (200ms back); fire on `transitionend`; keyboard users get a plain confirm step.

## View transitions (same document)

```ts
document.startViewTransition?.(() => flushSync(() => setView(next))) ?? setView(next);
```

Set `::view-transition-old(root), ::view-transition-new(root)` to `animation-duration: 200ms` with `var(--ease-out)`; none under reduced motion. A shared element gets the same unique `view-transition-name` in both states.

## Skeleton

```css
.skeleton { position: relative; overflow: hidden; background: var(--surface-2); border-radius: inherit; }
.skeleton::after { content: ""; position: absolute; inset: 0; translate: -100% 0;
  background: linear-gradient(90deg, transparent, oklch(1 0 0 / 0.5), transparent);
  animation: shimmer 1400ms ease-in-out infinite; }
@keyframes shimmer { to { translate: 100% 0; } }
```

## Scroll reveal (marketing only, once)

`animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 40%` inside `@supports (animation-timeline: view())`, `rise` from `opacity: 0; translate: 0 16px`. One section per page; never on cards or rows; none under reduced motion.
