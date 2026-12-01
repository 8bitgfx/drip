# Effects and library motion

Read on demand (`drip_guide effects`). These are options, never the starting point: use one only when the Book allows it or a reference you studied earns it. Always take them from a library (`components_find`, `pieces_preview`): the timing and easing took weeks. A hand-drawn imitation (a CSS blob you guessed, a glow with hard edges) is what looks cheap. Every effect needs something real in front of it, and a reduced-motion state.

## The catalogue
- **Text**: blur-in and word-by-word reveals, shiny and gradient text, scramble, roll or morph, a typewriter for a live prompt.
- **Grounds and light**: aurora, blobs and soft blur, mesh gradients, cursor spotlights, beams, grain over a gradient, fading dot and grid patterns, particles and stars.
- **Surfaces**: glowing and animated borders, magic cards, glass over a picture, bento grids with live cells, tilt and 3D cards, shine on hover.
- **Movement**: marquees of real things, orbiting icons, beams between logos, scroll-linked reveals, number tickers, dock and magnetic buttons, page transitions.
- **Small moments**: morphing icon buttons, magnetic and glare buttons, card spreads, loaders, charts that draw in, for the actions that matter.
- **Sound**: sensory-ui (`components_find({ query: "sensory" })`): shadcn components with a `sound` prop, opt-in. Small actions get small sounds; never on hover or scroll.

## Rules for using them
- **Striking at rest.** A hero visual moves on its own and is clearly visible with no input. Cursor and scroll make it better, never make it appear. A fluid effect that is a flat colour until the mouse moves is a blank hero (the page check blocks it).
- **Atmosphere sits behind content**, never on top of words. Glass needs a picture or moving content to blur.
- **Bentos are odd-sized grids**: cells of different spans, each carrying a visualisation, a render or the product working. No cell is an icon with a heading and a line.
- **Visualisations over demos**: a dotted globe with arcs, a particle field, a node constellation, a waveform, data drawing itself as light. A dashboard screenshot dressed as a demo is the boring version.
- **One effect family per page**, and the Book's motion verbs decide which. Vary the entrance; never the same fade on everything.
- Libraries worth searching: Magic UI, Aceternity, React Bits, Cult UI, Motion Primitives, Skiper.
