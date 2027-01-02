---
name: kz-motionrule
description: "The motion part of the kz UI rules on its own - nine rules (M1-M9) for transitions, animation, press feedback, popovers and tooltips, with the duration bands, named easing curves, reduced motion, stagger, gestures and performance behind them, and motion-check.js to measure them on any page (transition all, ease-in, layout transitions, scale(0), centre-origin popovers, buttons with no press state, hand-built drags that stop dead at their edge). Use when the work is only about how something moves - adding or reviewing an animation, a transition, an easing curve, a hover or press effect, a drawer or toast entrance - and the rest of kz-uiuxrule is not needed. Triggers on \"/kz-motionrule\", \"motion rules\", \"animation rules\", \"review this animation\", \"easing\", \"transition\"."
license: Apache-2.0 with Commons Clause (see LICENSE in the repository)
---

# kz-motionrule

The motion rules without the rest of the corpus: a lane into
[`motion-rules.md`](../kz-uiuxrule/rules/motion-rules.md), which `kz-uiuxrule` also routes to
for its M category, not a copy of it. The speed contract in `../kz-skill/SKILL.md` holds: one
transition or press state changed is trivial (the `kz-flashrule` M line, `motion-check` once);
only a review of a whole page's motion reads the file in full.

## When to use this rather than kz-uiuxrule

| The work | Use |
|---|---|
| Only motion: an animation, a transition, a press or hover effect, an entrance, an easing curve | **This skill** |
| A component or screen that also moves (a modal, a drawer, a table with a toast) | `../kz-uiuxrule/` - its INDEX routes the motion part here as well |
| A screenshot to glance at | `../kz-uiuxrule/` mode 0 - a still picture shows no motion |
| Designing how something should move: which press, loader or reveal, and how it feels built | `../kz-animate/` - patterns from studied reels and a checked specimen; it defers to these rules |

## What to do

1. **Ask only if genuinely unclear** - review or build, and which elements (one
   `../kz-askcard/` card). Otherwise state what you read in one line and go on.
2. **Read [`motion-rules.md`](../kz-uiuxrule/rules/motion-rules.md)** - the nine rules and
   the appendix of numbers. It is short and complete on its own.
3. **Before writing any animation**, answer in order: does it move at all (M2), what is it
   for (M1), which curve (M4 and the curve table), how long (the duration bands), where
   does it grow from (M3), and when does it stop (M8). Scroll effects leave the wheel and
   the keyboard alone (M9); letters split for an entrance stay one word (X4), and a swipe
   or drag has a button or key that does the same (X5).
4. **Measure, then report.** Paste
   [`motion-check.js`](../kz-uicheck/checks/motion-check.js) into the console of the page,
   or run `python ../kz-uicheck/scripts/run-checks.py page.html --checks motion-check`, once;
   after a fix re-run it, nothing else. M7 is measured only on a drag surface the page marks
   `data-drag`. M2 and M6 are behaviour: test them by hand as each rule's check line says.
   A split-letter entrance or a gesture also takes `layout-audit` once at 375px with touch
   (`SPLIT WORD`, `GESTURE ONLY`).
5. **Report by rule ID**, one row per finding, with the measurement behind it:

| Rule | Found | Change to | Why |
|---|---|---|---|
| M4 | `transition: all 300ms` on `.card` | `transition: transform 200ms var(--ease-out)` | `all` also animates the theme's colour flip |
| M3 | menu scales from `50% 50%` | `transform-origin: top left` | it should grow from the button that opened it |

A finding with no measurement is an opinion. A documented departure is not a finding.

## Always in force

`kz-engrules` applies to every task, and the safety floor holds: reduced motion is an
accessibility basic, so a project convention that ignores it is a bug in the convention.
