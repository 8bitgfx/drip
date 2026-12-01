# Building people from primitives

A figure in flat vector art is not drawn; it is assembled: a circle, a trapezoid, four stroked bones. Done to numbers, the whole cast looks like one hand made it, and every pose is a few lines of code. This is the construction for family 1 (`art/styles`); the other families abstract it further.

## The unit

Everything is a multiple of `U`, the head diameter. On a 1200x800 canvas `U` = 30 (hero), 24 (a busy scene of five or more figures), 40 (a spot with one or two figures). Keep one `U` per scene; figures differ by pose and colour, not by size, except a deliberate giant or a child (0.7 scale on everything).

| Part | Size | Notes |
|---|---|---|
| Head | 1 U circle | a flat skin colour from the palette |
| Neck | 0.3 U long, 0.33 U wide | a rect in the skin colour, tucked under the head |
| Torso | 3 U shoulder to hip | trapezoid: shoulders 1.9 U wide, hips 1.5 U; top corners rounded by 6 px |
| Legs | 5.0 U hip to sole | two bones of 2.7 U (thigh, shin) so the knee can bend |
| Arms | 4.2 U shoulder to wrist | two bones of 2.1 U (upper arm, forearm): the hand reaches the knee when hanging |
| Hands | circle of 0.3 U radius | skin colour, on the end of the forearm |
| Limb thickness | 0.5 U | stroked path, round caps and joins |
| Total height | about 9.5 U | a real adult is 7.5 heads; the extra 2 U of limb and neck is the style |

Small head and long limbs are the whole signature. If a figure looks clumsy, the head is too big or the limbs are too short. Never make the head larger than 1.1 U.

## Posing with two-bone reach

Do not hand-place elbows and knees. Give each hand or foot a target point and solve the joint:

- Put the shoulder or hip at its anchor.
- Clamp the distance d from anchor to target to the bone sum minus a hair, so the limb never over-extends.
- The law of cosines gives the joint's distance along the line: x = (l1^2 - l2^2 + d^2) / (2d), and its offset h = sqrt(l1^2 - x^2). The joint sits at x along the line, pushed sideways by h. The sign of the push (the bend) picks which way the elbow or knee points.
- Knees bend toward the way the figure faces. Elbows bend away from the body's midline (outward and down) unless the hand is raised above the head, where they point out and up.

`art/worked-example` has this as a ten-line function (`reach`).

Common poses, as targets (figure at x, ground y G):

| Pose | Hand targets | Foot targets |
|---|---|---|
| Carrying a board at chest height | both hands on one edge of the prop, 0.5 U apart | feet 1.2 U apart, ahead and behind the hips |
| Holding something overhead | both hands on the underside, 1.5 U apart, 3.5 U above the shoulder line | feet 0.9 U apart, weight on the back foot |
| Leaning on a tall prop | one hand flat on the prop's edge at shoulder height, the other on the hip | feet crossed, 0.6 U apart |
| Presenting | one arm at full reach toward the prop, the other relaxed | feet shoulder width |
| Sitting on a prop | hands on the prop's top edge by the hips | thighs horizontal (target 2.7 U ahead at hip height), shins vertical |
| Walking | hands swing opposite to the feet | rear foot 1.5 U behind, front 1.2 U ahead |

A hand must **touch** the prop: its circle overlaps the prop's edge by half its radius. A hand that floats a few pixels beside the shape is the commonest flaw; `art_sheet` at full size shows it.

## Hair, faces, clothes

- **Hair** is one mass on the head, in ink or one palette colour: a half-disc (radius 1.08 times the head radius, set on the top of the head), plus one of: nothing (a cap), a bun (a circle of half the head radius above the back), or a hanging bar (a rounded rect of 0.5 by 1.6 head radii down the back). Three or four styles are enough for any cast; the seed picks.
- **Faces** are two dots of 1.9 px, shifted a quarter of the head radius toward the way the figure looks. No mouth, brows or nose. At 25% scale the face is a speck: that is correct.
- **Skin colours** are palette colours (a warm yellow, coral, pink or ink), chosen so the head differs from the jumper it sits on. If the brand needs a range of skin tones, add three warm neutrals to the palette on purpose and count them against the colour budget.
- **Clothes** are one flat colour per garment: a trapezoid jumper, legs in ink. Arms share the jumper's colour. No folds, pockets or logos. One accessory at most (a bag strap as a hairline, a hat as a half-disc).

## A cast, not clones

A scene of three or more figures varies on four axes, all from the seed: jumper colour, skin colour, hair style, pose. Never the same pose twice, and never a figure facing out of the frame at the edge. Mix heights by at most 10% (a taller figure is a 1.05 scale of everything), never by changing the head size alone.

## Checks on the sheet

- Is the head tiny against the limbs? The head must fit about three times in the torso.
- Does every hand touch its prop, and does every foot sit on the ground line (the cap of the foot stroke touches y = G)?
- At 25%, can you read each pose as a silhouette? If two figures merge, move them apart by at least 1 U or give them contrasting jumpers.
- Does any figure's jumper equal the colour of the shape behind it? Change the jumper.
