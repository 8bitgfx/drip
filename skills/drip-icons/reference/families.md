# Icons: families

Pick the family that matches the direction's type and shapes, then never mix. All are reachable through `icons_search` and `icons_get`.

## The families

| Family (Iconify prefix) | Grid / stroke | Styles | Licence | Feel | Fits |
|---|---|---|---|---|---|
| Lucide (`lucide`) | 24 / 2, adjustable | Outline | ISC | Neutral, rounded caps | Default for shadcn/React, SaaS, dashboards |
| Phosphor (`ph`) | 256 drawn, shown 16-32 | Thin, light, regular, bold, fill, duotone | MIT | Soft, warm | Consumer, playful; fill for active states |
| Tabler (`tabler`) | 24 / 2, adjustable | Outline, filled for many (~5,900) | MIT | Geometric, technical | Admin tools, dense apps, rare glyphs |
| Heroicons (`heroicons`) | 24 outline (1.5), 24 solid, 20 mini, 16 micro | Outline, solid | MIT | Crisp, formal | Tailwind, marketing, small sets |
| Radix Icons (`radix-icons`) | 15 / 1 | One | MIT | Tiny, sharp | Dense dev tools at 15px |
| Iconoir (`iconoir`) | 24 / 1.5 | Outline | MIT | Light, airy | Calm, premium, editorial |
| Material Symbols (`material-symbols`) | Variable: fill 0-1, weight 100-700 | Outlined, rounded, sharp | Apache-2.0 | Google-native | Material systems |
| Simple Icons (`simple-icons`) | 24, single-colour marks | Brand logos | CC0 (marks stay trademarks) | - | Integration rows, social links; brands only |

## How to choose

1. **Already in the project?** Keep it. Switching is a redesign.
2. **Match the type.** Geometric grotesk (Inter, Geist): Lucide, Tabler, Radix. Humanist or rounded sans (Nunito, Manrope): Phosphor, Hugeicons. Editorial serif with light sans: Iconoir or Heroicons outline at 1.5.
3. **Match the corners.** Radius 12px+ or pill buttons: rounded caps (Lucide, Phosphor). Radius 0-4px: Tabler, Radix, Material Sharp.
4. **Match density.** Tables at 13-14px: Radix or Lucide at 16. Marketing: 20-24.
5. **Filled active states?** Phosphor, Heroicons, Material Symbols. Lucide has none; use colour or a background.
6. **Rare glyphs** (devices, finance, medical): Tabler, then Material Symbols.

`DESIGN.md` entry: family, sizes (16 body, 20 nav), stroke (1.5 beside regular text, 2 in buttons), style (outline; active by colour), brand marks (Simple Icons, monochrome).

Install: import from the family's React package (`lucide-react`, `@phosphor-icons/react`, `@tabler/icons-react`, `@heroicons/react/24/outline`). Outside React, `icons_get` returns SVG: set `currentColor`, keep the `viewBox`.

## Name map: one meaning, one glyph

Confirm with `icons_search`; names change between releases.

| Meaning | Lucide | Phosphor | Tabler | Heroicons |
|---|---|---|---|---|
| Search | search | MagnifyingGlass | search | magnifying-glass |
| Close | x | X | x | x-mark |
| Menu | menu | List | menu-2 | bars-3 |
| More | ellipsis | DotsThree | dots | ellipsis-horizontal |
| Expand / Next | chevron-down / right | CaretDown / Right | chevron-down / right | chevron-down / right |
| Add | plus | Plus | plus | plus |
| Edit | pencil | PencilSimple | pencil | pencil |
| Delete | trash-2 | Trash | trash | trash |
| Copy | copy | Copy | copy | document-duplicate |
| Settings | settings | Gear | settings | cog-6-tooth |
| Filter | list-filter | Funnel | filter | funnel |
| Download / Upload | download / upload | DownloadSimple / UploadSimple | download / upload | arrow-down-tray / arrow-up-tray |
| External link | external-link | ArrowSquareOut | external-link | arrow-top-right-on-square |
| User / Team | user / users | User / Users | user / users | user / user-group |
| Notifications / Mail | bell / mail | Bell / Envelope | bell / mail | bell / envelope |
| Calendar / Time | calendar / clock | Calendar / Clock | calendar / clock | calendar / clock |
| Info | info | Info | info-circle | information-circle |
| Warning | triangle-alert | Warning | alert-triangle | exclamation-triangle |
| Error | circle-alert | WarningCircle | alert-circle | exclamation-circle |
| Lock | lock | Lock | lock | lock-closed |
| Visible / hidden | eye / eye-off | Eye / EyeSlash | eye / eye-off | eye / eye-slash |
| Home | house | House | home | home |
| File | file | File | file | document |
| Play / pause | play / pause | Play / Pause | player-play / player-pause | play / pause |

### Near-synonyms
`x` dismisses, trash deletes (never `x` for delete in a row). Chevrons open and step; arrows go somewhere. Gear is settings, funnel filters, sliders adjust values. Triangle is "check this", circle-alert is "this failed".

## Brand marks
- Only for tools the product really uses or the user named, from Simple Icons via `icons_search`; never a look-alike or a letter in a circle.
- One treatment per row: all `currentColor` (most pages) or all brand colour (integration grids), same optical height.
- 20-32px in integration rows, 16-20px in footer social links, always with an accessible name.

## Sources

Family documentation; Make Interfaces Feel Better, UI UX Pro Max, Taste Skill (MIT).
