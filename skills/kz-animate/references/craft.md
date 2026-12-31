# Craft: the principles as they apply to an interface, and to video

The motion rules (`../../kz-uiuxrule/rules/motion-rules.md`) say what motion must never do and give its numbers.
This file is the other half: what makes motion feel built rather than bolted on.
It comes from "20 Animation Principles" (@davidm_ai), the motion reels studied for kz-videos, and the lessons of building ten promo hook and outro styles.

## The twenty principles, in an interface

| Principle | In an interface | Where kz holds it |
|---|---|---|
| Squash and stretch | A badge or tile compresses a little as it lands; never on text, which must stay readable | - |
| Anticipation | A small wind-up before a big move: a card dips 2px before it flies, a button sinks before it sends | - |
| Staging | One thing moves at a time, and everything else is still or dimmed while it does | Stage the focus (catalog, section 5) |
| Follow-through | Nothing stops at one instant: a label settles after its number, a panel's contents after the panel | Motion appendix, several things arriving |
| Slow in and slow out | Interface motion starts fast and lands soft (ease-out); ease-in only for something leaving for good | M4, the curve table |
| Arcs | Things that travel take a curve, not a straight slide: two eases on x and y bend the path | - |
| Secondary action | A small motion that supports the main one: the count ticks as the heart fills | - |
| Timing | Duration follows distance and size, in the bands of the motion appendix; the same move always takes the same time | Motion appendix, durations |
| Exaggeration | Push the one change you want seen (a 2x zoom on the defect), then return | - |
| Solid drawing | Shapes keep their volume and light through a move; a 3D tilt that flattens reads as broken | - |
| Staggering | Several things arrive one after another, 30 to 80ms apart, the whole group inside its duration band; nothing waits for it, and under reduced motion the group arrives together | Motion appendix, several things arriving |
| Origin awareness | A menu grows from the button that opened it, never from its own centre | M3 |
| Rubber banding | A drag past its end follows about a third of the pull, then springs back | M7 |
| Interruptible motion | A new input takes over from where the motion is now, never waits for it to finish | M1, M4 |
| Frequency of use | The more often a thing is used, the less it moves; a daily button gets a press state only | M2 |
| Doherty threshold | Answer within 100ms, resolve or show progress within 400ms | A5 |
| Fitts's law | Big targets close to where the hand already is | B5 |
| Hick's law | Fewer choices are decided faster; motion should not add choices | L9 |
| Von Restorff effect | The one thing that differs is remembered: one accent, used on one thing | Y4 |
| Peak-end rule | People remember the strongest moment and the last one: put the flourish at the end of a flow, not on every step | A1 (a completion state) |

## Motion that feels built

- Masks, not fades: a wipe from an edge says where the thing came from; a fade says nothing.
- A crossfade goes through 2px of blur at most, so two things read as one changing.
- Something changes every 0.4 to 0.6 seconds in a sequence; a hold longer than that must be a decision.
- The press answers faster than the release (the specimen uses 80ms down and 160ms back); a hold-to-confirm fill runs linear while held and snaps back when let go (motion appendix).
- One accent, on the thing that matters, and only there.
- Watch it at a tenth of the speed before calling it done: an overlap, a jump or a flash lives between frames.

## Motion for promo video

These held while building ten hook and outro styles for kz-skills in Remotion with GSAP (kz-videos).

- **One art direction, then restraint**: one palette, one accent, a lot of empty space.
- **Scale contrast**: one enormous thing, often cropped by the frame, against small tracked labels.
- **Continuity**: each beat hands over to the next (a match cut, a dive into a cell); new slides fading in read as a slideshow.
- **Choreography, not a queue**: moves overlap, start fast and land soft, with holds that let a moment land.
- **Rhythm on a 0.5-second grid**, so it can be cut to music added later.
- **Real material over mock-ups**: the real broken screen and the real check output, never a drawing of one.
- **Readable on a phone**: text of about 9pt on the phone is too small; capture a sample at a phone width so it fills the frame, and give a portrait screen a tall stage.
- **Deterministic frames**: build each timeline once, paused, and seek it to the frame being drawn, so a render is the same every time and on any number of threads.
- **Check frames from every beat**: an animation's `from` state is drawn on frame 0, so a start offset still inside the frame shows a stray element; a character's box is not its ink, so aim a zoom at the glyph.

## Formats that travel

- **The specimen sheet**: one constant, many variations, numbered and labelled on a grid, a seamless loop of about twelve seconds.
  Four of the studied reels use it; the constant makes the variations readable at a glance.
- **Before and after with the measurement on screen**: one rule per scene, the number changing as the fix lands, wrong in red and fix in green, the fixing line of code shown (the two "UX Engine" ads, catalog section 7).
- **A list that fills in** ("1/5 ... 5/5") so the viewer knows how far through they are.
- **A comment-a-keyword call to action** in the caption ("comment CODE for the source"); posting and replying stay with a person.

## Before designing: references

From "10 things to feed Claude that aren't prompts" (Leo Hartman).

With no design system to follow, ask for three to five references and one or two to avoid, write down the principles they share in a sentence each, and turn them into tokens before the first frame (D1).
Motion copied from one reference looks copied; motion built from the principles several share looks designed.
