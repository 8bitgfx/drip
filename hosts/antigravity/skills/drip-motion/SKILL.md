---
name: drip-motion
description: "A motion-design film made in code — launch film, brand film, explainer, ad, logo animation, kinetic type, loop — rendered locally to MP4"
---

Load the `drip-video` skill and follow it: `drip_start` with this request and mode "motion", then its first calls: pick 1-3 reference films yourself (`motion_refs({ recommend: true })`; the user's own films first if they sent any), `motion_study` them, write the Book (`drip_book`), then `motion_storyboard`. You are the creative director and own the one master timeline; a builder may make a self-contained piece to your spec.

The film is made in code (HTML + GSAP/CSS/canvas/three.js) and rendered locally frame by frame, never with a generative video model. Sound is chosen and mixed from existing licensed recordings; generated music never, unless the user asks. Before ending: a clean `motion_frames` sweep on the current version, the critic once (`critic_prepare` kind "motion"), and the rendered file checked with `motion_study`.
