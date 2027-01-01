# The catalog: every pattern in the studied reels, sorted by what it tells the user

Each family below comes from one reel, read cell by cell: fifteen videos in all, listed at the end.
The names are the reel's own.
A pattern is sorted by what it tells the user, because that decides whether it belongs on the screen at all: motion that tells nothing is absent (M1).
"Specimen" points at the cell of `../snippets/specimen.html` that shows it done right.

## 1. Presses: "36 Ways to Press a Button" (@awe0_io)

One button, thirty-six reactions.
Most are decoration; the ones that report something are the ones worth building.

| What it tells the user | Patterns | Use it for | The rule it has to meet | Specimen |
|---|---|---|---|---|
| "I felt that" | Press Down, Ripple, Jelly, Echo Ring | Every button, one style for the whole product | M5: shown at once while held, quicker down than up. Jelly and echo rings are too much for a button used daily (M2) | 01 |
| "Here is what will happen" (hover) | Fill Sweep, Border Draw, Shine, Pixel Fill, Spotlight, Liquid Fill, Text Roll, Arrow Slide, Magnetic, 3D Tilt, Tooltip | A primary action on a pointer device | Touch has no hover, so nothing may live only here (B2); Magnetic and 3D Tilt move the target away from the pointer (B5) | - |
| "This is what happened" | Load to Check, Copied, Download, Send, Add to Cart, Bell Ring, Delete, Error Shake | Any press whose result can be shown on the control | A1 and A5: on the control, within 100ms, resolved or in progress within 400ms. Error Shake also says what went wrong in words (K1): a shake alone is not a message. Delete opens its confirm first (S2) | 02, 04, 10 |
| "Are you sure?" | Hold to Confirm, Slide to Unlock | A consequential action that is not destructive | A linear fill over about 1.5 to 2s that drains back when released early; a keyboard route (Space held). A delete still opens its confirm (S2) | 03 |
| "This control changed state" | Day / Night, Play / Pause, Stepper, Flip, Peel | Toggles and values | `aria-pressed` or the value on the control; the width does not change as the label does | 09 |
| "There is more here" | Search Expand, Share Split, Reactions, Gooey Split | A control that opens options | Grows from the control that opened it (M3), and closes by its trigger, outside, Escape and Done (N2) | 08 |
| "Well done" | Confetti, Like Burst | A rare peak: a first success, the end of a long flow | Never on a daily control; off under reduced motion; peak-end decides where it goes | - |

## 2. Status on the control: "25 status buttons" (MS Templates)

Buttons that say what happened without a toast: Copied, Approved with Undo, Hold to delete, Building 15%, Queued, Live, Starred 1,284, Invite +3, a Squash and merge split button, a Day, Week, Month segmented control, Send.

- The control is the status (A1): its label becomes the result, for about two seconds, then returns.
- Progress lives on the control that started it (A5), in tabular figures so the number does not jitter (Y1).
- A count updates in place (Starred 1,284 to 1,285), not by replacing the button.
- Undo rides with the result ("Approved" with Undo), which is the lighter path the reel takes for reversible actions.
- Specimen: 02 Copied, 04 Building, 10 Pulse to confirm.

## 3. Thinking and waiting: "25 Ways to Show AI Thinking" (@guanmo_ai)

One state, twenty-five loops, on black: Pulse Core, Token Stream, Matrix Scan, Orbital Pair, Neural Spark, Waveform, Phase Dial, Pendulum, Cube Wire, Folding Grid, Ripple Ping, Cipher Lock, Shimmer Bar, Liquid Merge, Radar Sweep, Step Ladder, Prism Split, Morph Poly, Elastic Dots, Type Cursor, Focus Frame, Lissajous, Hourglass, Orbit Ring, Spark Burst.

None of the twenty-five says what is happening, how long it has been, or how to stop it.
Any of them is fine as the mark; what makes the wait usable is around it:

| Need | How | Specimen |
|---|---|---|
| What it is doing | A stage line after about two seconds: "Reading 3 files", "Writing the answer" | 05 |
| How long | Elapsed seconds, or a determinate bar when the length is known (Step Ladder is the one loop that can show real progress) | 05 |
| A way out | A Stop that is there for the whole wait and keeps focus where it was | 05 |
| Screen readers | The answer region is `aria-busy="true"` while text streams; one status line says "Answer ready". A live region that receives every streamed word reads every word | 05 |
| No flicker | Show the loader only after about 300ms, so a fast answer never flashes it | - |
| Reduced motion | The loop stops; a still mark and the stage line remain | 05 |

Text-shaped loops (Token Stream, Type Cursor, Cipher Lock, Shimmer Bar) read as "words are coming" and suit a chat answer; orbits and pulses (Pulse Core, Orbit Ring, Radar Sweep) read as "working" and suit a background job.

## 4. Type in motion: "36 Ways to Style a Word" (@awe0_io)

One word, thirty-six treatments: Halftone, Sticker, Inline, Liquid, 8-Bit, Bubble, Keycaps, Contour, Script, Patch, Long Shadow, Stencil, Low Poly, Chalk, Drip, Chrome, Ransom, Vector, Stamp, Stripes, Bulge, Fuzzy, LED, Scribble, Blackletter, Marquee, Reeded Glass, Isometric, Emboss, Bauhaus, Misprint, Varsity, Gradient, Label, Cutout, Overprint.

These are display type: a logo, one hero word, a video title.
Never interface text (a label, a number, a button), where a style that is noticed is a style in the way.

| Family | Patterns | What breaks | Guardrail |
|---|---|---|---|
| Letters as pieces | Keycaps, Ransom, Marquee, Varsity, Label, Cutout, Sticker, Patch | Each letter is its own element, so a screen reader reads "L O O K" | Letters `aria-hidden`, one whole copy for assistive tech; the entrance plays once (specimen 06) |
| Outline and fill | Contour, Inline, Scribble, Vector, Gradient, Chrome, Liquid | An outline is read by its stroke and a gradient by its weakest stop; the checks cannot measure either yet | Measure the stroke and the weakest stop by hand; large sizes only |
| Print texture | Halftone, Stamp, Misprint, Overprint, Chalk, Stencil, Reeded Glass, Fuzzy | Gaps and noise lower legibility before contrast does | Display sizes only, never a label |
| Depth | Long Shadow, Isometric, Emboss, Bulge, Bubble | Shadows and extrusions are generated-UI tells on interface text (D6, Appendix C) | Display only |
| Period and voice | Script, Blackletter, Bauhaus, 8-Bit, Low Poly, Drip, LED, Stripes | Fine as a voice; tiring as a loop | Plays once or rests within five seconds |

## 5. Interface motion: "10 Design tips for better UI/UX" (Leo Hartman)

| Tip | What it means | Where kz has it | Specimen |
|---|---|---|---|
| Pulse to confirm | One soft pulse when a result lands | Motion appendix; A1 | 10 |
| Expand the same element | The thing grows into its detail, not a new screen | Motion appendix, morph don't swap | 02 |
| Crossfade icons with blur | Two icons cross through 2px of blur at most | Motion appendix, crossfades | 09 |
| Rubber-band past the edge | A drag gives about a third past its end, then springs back | M7 | 11 |
| Reveal with masks | Wipe from an edge instead of fading | M1 (clip-path) | 08 |
| Stage the focus | Dim everything but the thing that matters now | Craft, staging | - |
| Frequency of use | The more often it is used, the less it moves | M2 | 01 |
| Fitts's law | Big targets near where the pointer already is | B5 | - |
| Hick's law | Fewer choices, faster decisions | L9 | - |
| Doherty threshold | Respond within 400ms | A5 | 04 |

## 6. Principles: "20 Animation Principles" (@davidm_ai)

Squash and stretch, Anticipation, Staging, Follow-through, Slow in and slow out, Arcs, Secondary action, Timing, Exaggeration, Solid drawing, Staggering, Origin awareness, Rubber banding, Interruptible motion, Frequency of use, Doherty threshold, Fitts's law, Hick's law, Von Restorff effect, Peak-end rule.
Each one, as it applies to an interface, is in `craft.md`.

## 7. Promo video: two "UX Engine 2.3" ads (designmotionhq)

Two vertical ads, "White Space" and "Mobile Layout", each walking through five rules as before and after phone screens and ending on a call to action ("Comment ENGINE", "link in bio").
Their rules are in `kz-uiuxrule` (Y1 line length, F10 keyboards, Y5 amounts, L8 bars); their way of showing a rule is a motion pattern of its own:

| Pattern | What it does | Where kz uses it |
|---|---|---|
| One rule per scene | Each scene is one defect and its fix, nothing else | The kz-videos part: headline, wrong, proof, fix, right |
| The measurement on screen | The number changes as the fix lands ("empty 8%" to "41%", "112 chars per line" to "66", "gap 4" to "16") | The check's real output line in the console, then "clean" |
| Wrong in red, fix in green | One colour each, the same in every scene | The wrong and right badges and stage borders |
| The code that fixes it | The line of CSS or HTML shown as the fix lands | The FIX beat |
| One screen, fixed in order | A single real dashboard at 375px fixed five times, so the viewer follows one thing | The phone-375 video |
| A typed command, then the call to action | The tool's command typed on screen; a comment keyword or a link | The outros' typed install line |

## 8. Micro-interactions: "20 Micro-interactions" (@davidm_ai)

Accordion, Bell ring, Liquid tabs, Dynamic island, Velocity slider, Voice record, Reaction pick, Toast stack, Pull to refresh, Drag to reorder, Pattern unlock, Undo countdown, Slide to confirm, Typing bubble, Tilt card, Long-press menu, Battery charge, Streak flame, Command palette, Swipe to delete.

| What it tells the user | Patterns | The rule it has to meet |
|---|---|---|
| "This opened, and from here" | Accordion, Long-press menu, Command palette, Reaction pick | Grows from what opened it (M3); closes by trigger, outside, Escape and Done (N2) |
| "This is happening now" | Voice record, Typing bubble, Battery charge, Dynamic island | A live state says what it is in words too, and a recording or a long run can be stopped |
| "This is what happened" | Bell ring, Streak flame, Toast stack, Undo countdown | On the control or in one toast system (A1, A2); an undo countdown shows its time |
| "Move it with your hand" | Swipe to delete, Drag to reorder, Pull to refresh, Slide to confirm, Pattern unlock, Velocity slider | **Every gesture has a plain alternative**: a button or menu item for swipe and long-press, move up and down for drag, a refresh control, a keyboard route (WCAG 2.5.1 and 2.5.7). A drag gives at its edge (M7) |
| Decoration | Liquid tabs, Tilt card | Liquid tabs move the selection the user just made (fine, once); Tilt card moves a target away from the pointer (B5) |

## 9. Form inputs: "10 Claude form inputs" (StefBuilds)

Floating Label, Password Meter, Code Boxes, Tag Input, Range Slider, Search Select, Emoji Rating, Drag & Drop, Date Range, Smart Validation.

- **Floating Label**: the label stays readable once it floats (no shrinking under 12px), and a placeholder never stands in for it (form-check `NOLABEL`).
- **Password Meter**: the requirements are words that tick off, not a coloured bar alone; colour never carries the meaning by itself (WCAG 1.4.1).
- **Code Boxes**: one digit per box is fine to look at, but a pasted code fills every box, `autocomplete="one-time-code"` lets the phone offer it, and the keyboard is the number pad (F10). Moving back with Backspace crosses boxes.
- **Range Slider, Date Range, Emoji Rating**: the value is shown in words or figures beside the control, not only by its position or a face.
- **Search Select**: a combobox whose first result is selected as results show, so Enter opens it (F9, typing-check `DEADENTER`), with the typed letters marked (`NOMATCH`).
- **Smart Validation**: checked when the person leaves the field, never while typing (F2, form-check `EAGER`).
- **Drag & Drop**: see section 11.
- Motion here is small: the label's float, the meter's fill, a box filling as a digit lands. Each answers within 100ms (A5).

## 10. Toasts: "10 Claude toast alerts" (StefBuilds)

Clean Slide, Card Stack, Glass Float, Undo Bar, Toaster Pop, Neon Error, Fill Up, Swipe Away, Chat Ping, Confetti Win.

- One toast system, one region at one edge, `role="status"`, a stack of three at most, a manual dismiss, errors staying longer (A1, A2; toast-check `NO LIVE`, `STACK`, `NO CLOSE`, `ERROR SHORT`).
- **Card Stack** is the stack done right: the same message again counts on the card already showing (A2, `RESTACK`).
- **Undo Bar** carries the undo for a reversible action, with time to use it (`UNDO GONE`).
- **Swipe Away** is a gesture, so the toast also has a close button (section 8).
- **Fill Up** shows progress in the toast; the work's own control shows it too (A5).
- **Glass Float** and **Neon Error**: text over a blurred or glowing ground must still meet 4.5:1 where it actually sits (Y2); measure the worst point.
- **Toaster Pop** and **Confetti Win** are celebrations: rare peaks only.

## 11. File uploaders: "10 Claude file uploaders" (StefBuilds)

Drag Drop, Progress Ring, Glass Drop, Photo Grid, Cloud Lift, File Queue, Neon Beam, Avatar Crop, Liquid Fill, Confetti Done.

- **A drop zone is also a file input**: it can be clicked and reached by keyboard, and says which files it takes and how large before anything is dropped.
- **Each file shows its own progress** in figures (Progress Ring, Liquid Fill, File Queue), can be cancelled while it runs, and says what went wrong with a Retry if it fails (K1).
- **File Queue** is the one to copy for several files: a row per file, each with its state.
- **Avatar Crop** lets the crop be moved with the keyboard as well as dragged (section 8).
- **Cloud Lift, Neon Beam, Glass Drop, Confetti Done** are decoration on top: fine once at the end, off under reduced motion.

## 12. Polish: "9 UI Details That Beat AI Slop" (@davidm_ai)

Concentric radius, Optical centre, Tabular digits, Balanced text, Hairlines, Icon strokes, Empty states, Primary action, Visible focus.
Not motion, but every one shows when something moves past it:

| Detail | What it asks | Where kz has it |
|---|---|---|
| Concentric radius | An inner corner's radius is the outer one minus the gap between them | D6, layout-audit `RADIUS` |
| Optical centre | A play triangle sits a little right of the box's centre, where it looks centred | Not yet in kz |
| Tabular digits | Figures in columns, timers and counters use tabular numbers | Y1 |
| Balanced text | A short heading's lines balance (`text-wrap: balance`), never leaving one word alone | Not yet in kz |
| Hairlines | A surface is drawn with a 1px line and at most one soft shadow | D6 (the shadow tell, Appendix C) |
| Icon strokes | One icon set, one stroke width | Appendix D (B1), no check |
| Empty states | An empty state says how to start, not "No data" | K1, kz-judge |
| Primary action | One primary action per decision | L1 (one thing wins), L9 |
| Visible focus | Every control shows focus at 3:1 | focus-check `NOFOCUS`, `WEAK` |

## 13. Layout in motion: "Unique Web Page Layouts, pt. 3" (@davidm_ai)

Scrollytelling, Horizontal Track, Stacking Cards, Snap Feed, Split Scroll, Terminal Page, Docs Three-Pane, A-Z Directory, Side-by-Side, Desktop OS, Broken Grid, Accordion Strips.

The first five are scroll-driven, and the motion in them is the scroll itself:

- **The page never takes over the wheel.** Scrolling moves the page at the speed the person scrolls; a scene may pin (`position: sticky`) and change with scroll position, but the wheel, the trackpad, the keyboard and the scrollbar all still work.
- **Horizontal Track** turned by vertical scroll also scrolls sideways on its own, with a visible cue that there is more (the cue G8 asks of a diagram wider than its box).
- **Snap Feed** snaps with `scroll-snap-type: ... proximity` unless every item fills the screen; mandatory snapping that skips content is a bug.
- **Stacking Cards and Split Scroll** leave every card's text reachable and readable when it is on top.
- **Under reduced motion** every scene is a plain sequence that scrolls.
- **Docs Three-Pane, A-Z Directory, Side-by-Side, Accordion Strips**: the strips and panes follow L10 (a strip that does not fit turns down the light side) and the panes collapse in a known order at narrow widths.

## Where the other videos went

- **"Unslop" an AI dashboard (Leo Hartman)** is about design, not motion: its before screen gave `kz-uiuxrule` two generated-UI tells (the greeting banner and the AI sparkle, D6) and the spacing and navigation points already in L2, L3 and L8.
- **"10 things to feed Claude that aren't prompts" (Leo Hartman)** is the references step before designing: `craft.md`, last section, and D1.
- **The thirty-two UI and motion reels studied for #32** fed the motion appendix this skill cites: morph, don't swap (both labels stacked, so the width holds), and a spring only for a style that chose bounce.

## The format these reels share

Four of the reels are specimen sheets: one thing held constant (a button, a word, a wait), many variations, a numbered and labelled grid, one accent on a quiet ground, and a seamless loop of about twelve seconds.
The constant is what makes thirty-six variations readable at a glance, and the loop invites a second watch.
The specimen in this skill uses the same format for the same reason.
