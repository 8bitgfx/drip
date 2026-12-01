# DESIGN.md template

`DESIGN.md` sits at the project root: the brief every later screen is built from. It follows the open DESIGN.md format (YAML frontmatter of machine-readable tokens, then up to eight markdown sections in fixed order), so tools can lint it. The token file stays the single source of values; DESIGN.md names them, says where they go and why, and states the rules.

## Before you write

- **Existing `DESIGN.md`:** never overwrite; ask: refresh (update values), merge (add roles and rules), or replace (agreed redesign only).
- **No code yet:** write direction, palette strategy, type character; `to be set during build` for unknown values.
- **Code exists:** extract the real tokens first (`drip_guide system`, step 1); document only what is reused.

## Writing rules

- **Frontmatter is normative:** a value lives there once; prose names the token and gives the value in parentheses, never a different one.
- **Describe, then number:** "Gently rounded controls (8px)". **Where and why:** "Accent: the primary button, links, focus ring and selected nav item. Nothing else."
- **Named rules** are the most useful lines: `**The <Name> Rule.** One forceful sentence.` 1-3 per section, citable in review.
- **Exact headings in this order** (tools parse them): `Overview`, `Colors`, `Typography`, `Layout`, `Elevation & Depth`, `Shapes`, `Components`, `Do's and Don'ts`. Omit one that does not apply; never rename.
- **Frontmatter groups:** `name`, `description`, `colors`, `typography`, `rounded`, `spacing`, `components` only. Motion, shadows, z-index, breakpoints go in prose and the token file (`drip_guide interaction/motion`).
- **Component entries** use only `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`, referencing tokens as `{colors.accent}`. Variants are sibling keys: `button-primary`, `button-primary-hover`.

## The template

Replace every `<angle>` name with the real value and delete guidance.

````markdown
---
name: <Product name>
description: <One line: what it is, for whom>
colors:
  bg: "oklch(98.5% 0.004 <hue>)"
  surface: "oklch(100% 0 0)"
  surface-raised: "oklch(97% 0.006 <hue>)"
  text: "oklch(22% 0.015 <hue>)"
  text-muted: "oklch(45% 0.015 <hue>)"
  border: "oklch(91% 0.008 <hue>)"
  accent: "oklch(<L>% <C> <H>)"
  accent-hover: "oklch(<L minus 5>% <C> <H>)"
  on-accent: "oklch(99% 0 0)"
  focus: "oklch(<L>% <C> <H>)"
  success: "oklch(58% 0.14 150)"
  warning: "oklch(75% 0.15 75)"
  danger: "oklch(56% 0.19 27)"
typography:
  display: { fontFamily: "<Display face>, <fallback>, serif", fontSize: "clamp(2.5rem, 1.4rem + 3.9vw, 4.5rem)", fontWeight: 500, lineHeight: 1.05, letterSpacing: "-0.03em" }
  heading: { fontFamily: "<Display face>, <fallback>", fontSize: "2rem", fontWeight: 600, lineHeight: 1.15 }
  body: { fontFamily: "<Body face>, <fallback>, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
rounded: { sm: "4px", md: "8px", lg: "12px", full: "9999px" }
spacing: { sm: "8px", md: "16px", lg: "24px", xl: "48px" }
components:
  button-primary: { backgroundColor: "{colors.accent}", textColor: "{colors.on-accent}", rounded: "{rounded.md}", height: "40px", padding: "0 16px" }
  input: { backgroundColor: "{colors.surface}", textColor: "{colors.text}", rounded: "{rounded.md}", height: "40px", padding: "0 12px" }
  card: { backgroundColor: "{colors.surface}", rounded: "{rounded.lg}", padding: "24px" }
---

# Design System: <Product name>

## Overview

**Creative North Star: "<A named metaphor, e.g. The Field Notebook>"**

<2-3 short paragraphs: who it is for and the scene of use; three adjectives from the chosen direction; density (airy / balanced / dense) and why; what it deliberately is not.>

**Key characteristics:** <3-4 bullets, e.g. warm paper neutrals carry 90% of every screen; one rust accent for action and selection only; flat surfaces, depth from hairlines>

## Colors

<One sentence on palette character.>

### Primary
- **<Descriptive name, e.g. Rust>** ({colors.accent}): <exactly where: primary button, links, focus ring, active nav item>

### Neutral
- **<Paper>** ({colors.bg}): page background. **<Card white>** ({colors.surface}): cards, inputs, menus.
- **<Ink>** ({colors.text}): body text and headings (<contrast>:1 on bg). **<Pencil>** ({colors.text-muted}): metadata, help text (<contrast>:1, never below 4.5).
- **<Hairline>** ({colors.border}): dividers, input outlines, table rules.

### State
- **Success / Warning / Danger** ({colors.success} / {colors.warning} / {colors.danger}): always with an icon or a word.

**The One Voice Rule.** The accent covers under <5-10>% of any screen.

## Typography

**Display:** <Face> (fallback <face>), <weights loaded>. **Body:** <Face> (fallback <face>), <weights>. **Mono:** <Face>, only for code and tabular IDs (or omit).

### Hierarchy
- **Display** (<weight>, <size or clamp>, <line-height>, <tracking>): hero headline only. **Heading**: section titles. **Title**: card and dialog titles. **Body**: measure 60-70ch. **Label**: buttons, form labels, table heads; sentence case. **Small**: captions; never under 12px. (Give each its values.)

Numbers in tables, prices and counters use tabular figures.

**The <Name> Rule.** <e.g. "Hierarchy comes from size and weight, never colour or capitals.">

## Layout

<Container width, grid, spacing rhythm (8-12px inside groups, 24-32px between groups, 64-128px between sections), breakpoints.>

## Elevation & Depth

<Shadows, tonal layers or hairlines: which, and how depth works in dark mode.>

- **Hairline**: resting cards and inputs. **Raised**: hovered cards, sticky header. **Overlay**: menus, popovers. **Modal**: dialogs, sheets. (Give each its value.)

**The <Name> Rule.** <e.g. "Flat at rest. Shadow appears only to show something floats above the page.">

## Shapes

<Corner family (sm / md / lg), concentric nesting, border width (1px), focus ring (2px accent at 2px offset), any recurring silhouette.>

## Components

### Buttons
- **Shape:** <description> ({rounded.md}), heights 32 / 40 / 48px. **Primary:** <fill + text>, one per view. **Secondary:** <outline or tonal>.
- **States:** hover <change>; active <change>; focus <ring>; disabled <opacity 0.5 + not-allowed>; loading <spinner replaces label, width kept>.

### Inputs, cards, navigation
- **Inputs:** <border, radius, height = button height>; focus <ring>; error <border + message>. **Cards:** <bg + border or shadow, not both>. **Navigation:** <height, active state, mobile>. **Signature component (if any):** <what makes it this product's own>.

## Do's and Don'ts

### Do:
- **Do** <specific prescription with value>.

### Don't:
- **Don't** <specific prohibition, e.g. "use gradients on UI surfaces">.
````

## After writing

Read it as a stranger: could you build a settings page from this file alone? Check every value against the token file; update DESIGN.md in the same change as any behaviour change.
