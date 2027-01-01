---
name: kz-animate
description: "Designing animation that means something - button presses, status buttons, AI thinking and loading states, toasts, file uploads, form inputs, scroll-driven pages, type reveals, masks and crossfades, drags, and motion for promo video - from a catalog of the patterns in studied motion reels, sorted by what each one tells the user, with the craft that makes motion feel built (anticipation, follow-through, arcs, staging, peak-end) and the guardrails the reels break (loops that never rest, split words read letter by letter, outline and gradient text that loses contrast, long waits that say nothing). Ships a live specimen of twelve patterns that passes every kz check. Use when the work is how something should move; kz-motionrule holds the motion rules themselves. Triggers on \"/kz-animate\", \"animate this\", \"animation design\", \"motion design\", \"micro-interaction\", \"button press effect\", \"loader\", \"loading animation\", \"thinking state\", \"text reveal\", \"type animation\"."
license: Apache-2.0 with Commons Clause (see LICENSE in the repository)
---

# kz-animate

How something should move, and why.
`kz-motionrule` says what motion must never do (M1-M9); `kz-uicheck` measures it; this skill is the design side: which pattern fits, how to make it feel built, and what the popular versions get wrong.
It comes from the motion videos studied one by one: what each pattern tells the user, and where the video's version breaks a rule.
The sources, and where each went, are listed at the end of `references/catalog.md`.

The speed contract holds (`../kz-skill/SKILL.md`).
One transition or one press state is trivial: the `kz-flashrule` M line and `motion-check`, not this file.
Read on when the work is designing motion: a set of micro-interactions, a loading or thinking state, a reveal, a type treatment, a promo animation.

## When to use this, and when not

| The work | Use |
|---|---|
| Choosing how a press, a status, a wait or a reveal should move | **This skill**, then its catalog |
| Motion for a promo video or a short (hooks, outros, title cards) | **This skill**, the video part of `references/craft.md` |
| Checking existing motion against the rules | `../kz-motionrule/` and `motion-check` |
| One transition, one curve, one press state | `../kz-fastfix/` with the `kz-flashrule` M line |
| A screen that also moves | `../kz-uiuxrule/`; come here for the moving part |
| Toasts, file uploads, form inputs, scroll-driven pages | **This skill** for the motion (catalog sections 9 to 13); the rules for each are in `kz-uiuxrule` |
| A crew run whose tasks move (`kz-crew021`) | Each motion task is designed here and built as a `kz-uiuxrule` mode 3 task; CR checks the guardrails below |

## How to design a motion

1. **Say what it explains.**
   Motion that explains no change is absent (M1), and the more often something is used the less it moves (M2): a button pressed a hundred times a day gets a press state and nothing else.
   Write the sentence first: "the button becomes the result", "the panel comes from the button that opened it".
2. **Pick the pattern by what it tells the user**, from `references/catalog.md`.
   Each family there says what it tells the user, which members carry meaning, which are decoration, and the rule each one has to meet.
3. **Spec it before building it**: the trigger, the property (transform, opacity or clip-path only, M1), the duration band and curve (`../kz-uiuxrule/rules/motion-rules.md`, the appendix), where it grows from (M3), and what reduced motion keeps.
4. **Craft pass**, from `references/craft.md`: anticipation before a big move, follow-through so nothing stops at one instant, arcs not straight slides, a stagger of 30 to 80ms, a hold that lets the moment land.
5. **Guardrails**, below: the ones the reels break most.
6. **Build from the specimen and measure.**
   Copy the nearest cell of `snippets/specimen.html`, then run `motion-check`, `focus-check` and `layout-audit` at 375px (and `toast-check` on a press marked `data-kz-press-test`).
   Then watch it slowed down (a 10x slower animation speed in the browser's animation tools): motion bugs live between frames.

## Guardrails the reels break

- **A loop rests** (M8).
  Decoration that moves for more than five seconds needs a pause or stops on its own (WCAG 2.2.2).
  A progress indicator may loop while the work runs, and under reduced motion it becomes a still mark with words.
  `motion-check` reports `LOOP`.
- **A split word is still a word** (X4).
  Letters in `inline-block` spans, as every letter-by-letter entrance needs, are read as "L O O K", measured in Chrome's accessibility tree.
  Hide the letters (`aria-hidden="true"`) and keep one whole copy for screen readers: a visually hidden span on any element, or `aria-label` on a heading.
  Play the entrance once. `layout-audit` reports `SPLIT WORD`.
- **Styled text keeps its contrast** (Y2).
  An outline is read by its stroke, so it needs a strong stroke at a large size; a gradient fill is only as readable as its weakest stop against what is behind it.
  `contrast-check` measures both (`LOW`), fails any outline under 24px, and counts every stop of the gradient: put the gradient on an inline box so the text reaches both ends. Keep these effects to display type.
- **A long wait says what it is doing** (A6).
  After about two seconds it names its stage ("Reading 3 files") and how long it has run, it has a Stop, streamed text goes into a region marked `aria-busy` rather than a live region (which would read every word), and one announcement says it is done.
  A loader shown for under about 300ms is a flicker: wait before showing it.
  Mark the control that starts it `data-kz-wait-test` and `toast-check` reports `NOSTOP`, `SILENTWAIT` and `LIVEFLOOD`.
- **The outcome goes on the control** (A1): Copy becomes Copied, the button shows its own progress (A5), and its width does not change while it does (stack the labels in one grid cell).
- **Every gesture has a plain alternative** (X5).
  Swipe to delete, long-press, drag to reorder, slide to confirm and pull to refresh each have a button, a menu item or a keyboard route that does the same (WCAG 2.5.1, 2.5.7).
  `layout-audit` reports a gesture surface with no control on or beside it (`GESTURE ONLY`); still try each one with the keyboard alone.
- **Scroll is never taken over** (M9).
  A scroll-driven scene pins and changes with scroll position, but the wheel, trackpad, keyboard and scrollbar keep working at the person's speed, and under reduced motion it is a plain page.
  `motion-check` reports a cancelled wheel or Page Down (`SCROLLJACK`) and mandatory snapping to an item larger than its box (`SNAPTRAP`).
- **Decoration is the exception.**
  Confetti, jelly, gooey splits and like bursts celebrate: keep them for a rare peak (the end of a long flow, a first success), never on a control used every day, and turn them off under reduced motion.
- **Everything in M1-M9 still holds**: transform, opacity and clip-path only; never from `scale(0)`; never `transition: all` or ease-in; every button has a press state; a drag gives at its edge.

## The live specimen

`snippets/specimen.html` holds twelve patterns, each done right and each passing all fourteen kz checks at 1280px and 375px in both themes (CI runs it on every pull request):
press, copied, hold to publish, building, thinking (with stage, elapsed time and Stop), split reveal, ambient then rest, mask reveal, icon crossfade, pulse to confirm, edge give and stagger.
Open it, press, hold and drag, then turn on reduced motion: every cell still says what changed.

## Where things are

| File | What it holds |
|---|---|
| `references/catalog.md` | Every pattern from the studied reels, sorted by what it tells the user, with the rule each one meets and the cell that shows it |
| `references/craft.md` | The animation principles as they apply to an interface, and the motion lessons for promo video |
| `snippets/specimen.html` | Twelve patterns, live and checked |
| `../kz-uiuxrule/rules/motion-rules.md` | The motion rules M1-M9 and their numbers: durations, curves, reduced motion, drag |
| `../kz-uicheck/` | The checks: `motion-check`, `focus-check`, `toast-check`, `layout-audit` |
