# The pack skeleton (worked example: Roblox UI)

Every pack has the same nine files, shown here for **Roblox in-experience UI**. Numbers marked "verify" must be confirmed at their source; angle-bracket text is the template slots: replace each with real content.

## 0. pack_create

```
pack_create({
  id: "roblox-ui",
  name: "Roblox UI",
  niche: "in-experience game UI for Roblox: HUD, shops, inventories, menus, onboarding",
  keywords: ["roblox", "rbx", "obby", "simulator ui", "tycoon ui", "luau gui", "screengui"],
  summary: "Touch-first, chunky, instantly readable game UI that survives phones, consoles and the engine's insets.",
  shared: false
})
```
Keywords are the niche's own words; "game" or "shop" alone would hijack unrelated tasks.

## 1. guide.md

```markdown
# Roblox UI

## Leading words
- **Thumb-first**: designed for a phone held sideways.
- **Chunky**: thick outlines, big targets, no hairlines; readable over any 3D scene.
- **Instant**: understood in under 2 seconds, mid-play, by players aged 9-16.
- **Juicy**: every action answers with motion and sound within 100ms.

## Hard constraints (never broken)
1. Read the top-bar inset with GuiService:GetGuiInset() and respect ScreenGui.ScreenInsets. (Creator Docs)
2. On touch, keep the thumbstick zone (bottom-left) and jump zone (bottom-right) free. (Creator Docs)
3. Size with Scale + UIAspectRatioConstraint; Offset only for strokes and padding. (Creator Docs)
4. Every interactive element reachable with a gamepad. (Creator Docs)
5. Player text filtered through TextService. (Community Standards)

## Category conventions
### Defaults that work
- Currency counters top-left or top-right: icon + number + a "+" to the shop.
### Conventions to honour
- Close X top-right, always. Robux prices with the Robux icon on the buy button. Rarity colours in the common order.
### Conventions to break (for positioning)
- Every simulator's identical cartoon bevel: a flat, graphic style with one signature shape stands out in thumbnails.
- Stacked join pop-ups: one, after 30s of play.
### Cliches
- Glossy gradient buttons; bubbly type everywhere; rainbow "SALE!" bursts.

## Defaults (numbered, testable)
Layout
1. HUD elements live in the outer 15% of the screen; the centre 50% stays clear in play.
2. Primary buttons 10%+ of screen height on phones (verify).
Type
3. HUD numbers bold, 4.5%+ of screen height, 2-3px dark UIStroke.
4. No text under 14px at 720p; TextScaled only with a UITextSizeConstraint.
Motion and feedback
5. Button press feedback 120-150ms; panel open 180-240ms; nothing over 300ms blocks input.
6. Rewards: number count-up + icon fly to the counter + sound; never a silent number change.
<... to 20-30 defaults>

## Forbidden
- Hard-coded top inset; controls inside the thumbstick or jump zones.
- More than one pop-up on join; fake timers and dark-pattern Robux prompts.
<... 8-15 items>

## Critique order (by harm)
Readable in play, fits the input (touch, gamepad, mouse), feedback, hierarchy, style, polish.

## Done when
- [ ] Screenshots at phone, tablet, 1080p desktop and TV layouts, all with insets; gamepad reaches every control.
```

## 2. genres.md
Per genre (3-6): name, thesis, tokens (palette roles, type, outline, radius, motion), references, **breaks if**.

```markdown
## Toybox (cartoon simulator, done properly)
Thesis: plastic-toy UI with real weight; every button feels pressable.
Tokens: saturated mid-tones, 3px dark outline, radius 12-16, bold rounded display face, 200ms motion.
Breaks if: gloss highlights, more than 4 hues on one screen, thin outlines.
```

## 3. artists.md

```markdown
| Who | What they do that others don't | Links |
|---|---|---|
| Uplift Games (Adopt Me!) | Soft, rounded, low-contrast UI, friendly without looking cheap | <links> |
| LSPLASH (Doors) | Near-zero HUD; the UI that exists is diegetic and paced with the horror | <links> |
```
10-20 rows; no entry without the concrete line.

## 4. queries.md
Per tool: good ("game ui mobile", tag "game-ui", deep pages 3-8), average ("game menu": cliches), junk ("roblox" alone: avatars).

## 5. critic.md

```markdown
Extra axes: Readability in play (20), Input fit (15), Feedback (10). Ceiling: Convicted for menus and shops; Coherent for HUDs.
Fatal flaws (cap 49): text unreadable on a phone; a control under the thumbstick or jump zone;
UI covering the play-area centre; ignores the top-bar inset.
First 3 seconds: Where is the primary action? What is my currency? How do I close this?
```

## 6. slop.json
Format: `{ "rules": [{ id, pattern, flags, message, fix, severity, min?, unless? }] }`, JavaScript regex, run on code files (Luau, `.rbxmx` XML, or a web mockup).

```json
{ "rules": [
  { "id": "text-scaled-unbounded", "pattern": "TextScaled\\s*=\\s*true", "unless": "UITextSizeConstraint|MaxTextSize", "severity": "warn",
    "message": "TextScaled without a size constraint: text balloons on tablets and TVs.", "fix": "Add a UITextSizeConstraint with MaxTextSize." }
] }
```
Test every regex on a real snippet.

## 7. refs.json

```json
[ { "title": "Pet shop, mobile", "url": "<shot url>", "designer": "<name>",
    "note": "Take: 3px outline on every element, one gold accent on the buy button only. Leave: the 9px item labels (shot fiction)." } ]
```
10-30 entries, each note with one **take** and one **leave**, values where possible.

## 8. catalogue.json
`{ "entries": [{ id, name, url, category, what, useWhen, avoidWhen, price, license, stack }] }`, one entry per kit, library, font or icon set.

## 9. sources.md

```markdown
## Intake (<date>)
Part: shops and HUD · Admired: <names> · Disliked: <...> · Platforms: phone first, PC, console · Access: public only.
## Standards (checked <date>)
- Roblox Creator Docs: <page> <url>
## Products seen
<game, screens captured, date>
## Skills and credits
- <repo> (<licence>): <what was adapted, notice>
## Verify
- Image upload limit 1024x1024; button height in % of screen height.
## Refreshed
- <date>: <change>
```

## Checklist before `critic_prepare` kind `pack`
- [ ] All nine files written; JSON validated by `pack_write`.
- [ ] 5-6 leading words, each tied to two or more defaults; four convention lists; 15-30 numbered defaults; forbidden list; critique order.
- [ ] Every hard constraint and number sourced or marked "verify"; 70%+ of rules false for a different niche.
