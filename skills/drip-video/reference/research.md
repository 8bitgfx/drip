# Research: studying reference films

A film made without references repeats the average of everything seen. Study 1-3 real films before the storyboard: techniques to take and a standard to beat. The storyboard requires at least one studied reference with what you take from it.

## The four roles

Study each reference for one named role (one film may fill several).

| Role | What you take |
|---|---|
| **Moves** | choreography, transitions, timing, easing character, how objects enter, change, leave |
| **Look** | type, colour, composition, texture, materials |
| **Story** | structure, hook, pacing, ending |
| **Sound** | music choice, accent placement, silence |

A MOVES reference is required before `motion_storyboard`; a LOOK reference alone gives a pretty slide deck.

## The ten study questions

Answer each in a few words: 1. the one idea; 2. why the opening works; 3. where the eye goes, in what order; 4. the main visual metaphor; 5. how objects enter, move, transform, exit; 6. what is shared across each transition; 7. timing, easing, spacing, choreography; 8. how sound reinforces; 9. what can be recreated in this project's terms; 10. what would be inappropriate here.

Write 5-7 as concrete techniques. "Smooth and modern" is not one. "The card's right edge springs 0.1s before its left edge; the content blurs out in 0.2s" is.

## The tools

| Tool | Use |
|---|---|
| `motion_refs` | References best first. For launch, product, AI, SaaS or app briefs, LAUNCH FILMS (official brand films; a brand named in a query comes first), then MASTERS (vetted studios and designers), then Dribbble animation (video, 40+ likes) and Kisto. `designers: [...]` pulls a named designer's shots. 24fps.dev only with `source: "24fps"`, for technique, never taste. Returns a numbered frame sheet and list (title, length, aspect, views, palette, tags): enough to choose what to watch, never a substitute for watching |
| `motion_study` | Timestamped contact sheet plus measured duration, hard cuts, average shot length, rhythm curve |

Search the idea and the moves, not the product ("liquid morph transition", "kinetic typography launch", "ui product demo cursor"); a competitor's name returns the film you know.

`motion_study` takes a video URL (the `video` from `motion_refs`), a public YouTube, X, Vimeo, Instagram, TikTok or LinkedIn post, a local `.mp4` or `.webm`, or a page with a `<video>`. Pass `role`.

**Close-ups.** The full sheet samples every few seconds and skips transitions. Watch the busiest stretches with `motion_study({ source, from, to })` (~36 frames over up to 30 s). Follow one element across frames, read easing from frame spacing. `motion_storyboard` warns when no moves reference was watched up close.

### Launch films

A launch film is judged against launches its audience has seen. `motion_refs` with category and moves ("ai product launch", "developer tool launch ui"); WebSearch 2-3 closer launches the list lacks (the category leader's latest, the user's competitors; official posts only, never reuploads). `motion_study` each with a role: at least one launch film (story) and one master's piece (moves).

### Measured versus inferred

Measured by the tool: duration, hard cuts and times, shot lengths, rhythm. Inferred by you: easing, layers, springs and overshoot, intent, sound (the tool does not listen). Say which is which in the storyboard.

## Other sources

The user's own files (older film, a competitor's film) count as studied; mark `given: true`. Your own renders: `motion_study` the draft against the plan. Studio names: `drip_guide video/styles`.

## What to take and not

- Take techniques (transition construction, hold length, type staging, sound landing); never frames, characters, copy or a film's unique motif. Credit a direct reference.
- A competitor's film: learn the structure, invert the look.
- Keyword search finds what is tagged, not what is good; template reels top it. Prefer masters. Check licences before reusing 24fps.dev code.

## From study to storyboard

Each reference is one line in the storyboard's `references`: `role`, `source` (URL or file), `take` (a concrete technique, more than four words; `motion_storyboard` refuses a vague one). The critic judges against it.

How many: under 20s, one moves and one look; 30-60s launch, two moves, one look, one story (plus sound when it drives). No fit: search the technique or ask the user.

## Checks

- [ ] At least one moves reference studied, role passed to `motion_study`.
- [ ] Each reference has a concrete take, marked measured or inferred; nothing taken is another film's unique asset.
