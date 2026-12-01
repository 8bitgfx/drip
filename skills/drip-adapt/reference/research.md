# Researching a niche

Fixed order: what cannot be broken, then what the best work looks like, who makes it, what others have written. Write nothing into the pack until step 1 is done.

## 1. Hard constraints and official standards
Read the official source, link it, note the date. An unconfirmed number is written with "verify", never dropped or invented.

| Niche | Official sources | Constraints that become defaults |
|---|---|---|
| Roblox game UI | Creator Docs (UI, GUI on all devices, input, text), Community Standards | `GuiService:GetGuiInset()` and `ScreenGui.ScreenInsets`, never hard-coded; thumbstick (bottom-left) and jump (bottom-right) zones free; Scale plus `UIAspectRatioConstraint`, not raw Offset; gamepad navigation; player text through `TextService`; uploaded images max 1024x1024 (verify) |
| iOS apps | Apple HIG, App Store Review Guidelines | 44x44pt targets; Dynamic Type; safe areas; Kids category rules |
| Android | Material Design 3 | 48x48dp targets; edge-to-edge with insets |
| Any web UI | WCAG 2.2 | Text 4.5:1 (large 3:1); UI parts 3:1; target 24x24 CSS px; focus visible; reduced motion |
| E-commerce | Baymard research, consumer-law price and returns rules | Total price before last step; guest checkout; delivery and returns near buy; only real trust marks |
| Fintech | Regulator disclosure rules | Numbers with units and periods; visible risk disclosures |

Other niches (kids, print, TV, music): the same method, from their own specs and laws. These go in the guide as **hard constraints**, never "conventions to break".

## 2. References (refs tools)
1. `refs_search` from 3+ angles: the niche name, its screens ("roblox shop ui"), its genres, adjacent words buyers use.
2. `refs_related` for the niche's real tags; `refs_tag` deep into the 2-3 that return quality. Keyword search shows category averages (the cliches list).
3. `refs_feed` for popular work; `refs_designer` for the 3-6 who keep appearing.
4. `refs_pick` 12-20 with reasons; `refs_view` and `refs_zoom` on details; `refs_study` 8-12 with values, restraint and "shot fiction".
5. Log every query with a verdict (good, average, junk) for `queries.md`.

## 3. Shipped products (browser)
- Open 8-15 real products (store pages, official sites, trailers, the user's screenshots) and screenshot 3-5 key screens each.
- Measure target sizes relative to the screen, text sizes, element count, primary action position, feedback duration; note the gap from Dribbble. Keep screenshots in the user's project, not a shared pack (`drip_guide adapt/access`).

## 4. Artists and studios
10-20 whose work defines the best end: makers of the products you admired, recurring `refs_designer` names, award lists, the user's names. For each, **what they do that others don't** in one concrete line plus 1-3 links. Mix big studios, individuals, and 2-5 from outside the niche whose ideas transfer. Never write about someone you only know by name.

## 5. Public skills to fuse
- Search skills.sh and GitHub (`gh search repos "<niche> skill" --sort stars`, then `gh repo view <owner>/<repo> --json licenseInfo,pushedAt`).

| Licence | May do |
|---|---|
| MIT, Apache-2.0, BSD, ISC, CC-BY-4.0 | Adapt with credit in Drip's voice; keep the notice in `sources.md` (Apache: mark modified) |
| CC-BY-SA, GPL, AGPL, NC, personal use, custom, no licence | Ideas only: "the idea of X came from Y", rule written from scratch; no text, code or data |
| Bundled third-party content (logos, screenshots, fonts) | Never copy, even inside an MIT repo |

## 6. From research to rules
Per finding: hard constraint (cite), pattern the best work shares (cite 2+ refs), or one artist's signature (goes in `artists.md` or a genre, not defaults). Make it a number, swap-test it (replace the niche name; still true? sharpen or cut), and check it does not contradict a hard constraint.

## Refreshing a pack
`/drip:adapt <niche> --refresh`, every 3-6 months or on platform changes:
1. `pack_show`; read every file. Recheck each constraint at its source; update numbers and dates; clear "verify" marks you can confirm.
2. Replace dead links; rerun `queries.md`; study 4-6 new shots; add new shipped products and public skills (recheck licences).
3. Rerun the critic (`critic_prepare` kind `pack`) and the sample brief; add a dated "Refreshed" entry to `sources.md`.

## Done when
- [ ] Constraints linked and dated, or "verify"; query log; 8+ studied refs from 3+ designers.
- [ ] 6+ shipped products seen; 10-20 artists with concrete lines; licences recorded.
