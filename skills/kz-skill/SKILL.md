---
name: kz-skill
description: "Router for the kz skillset, and home of its speed contract (size the change first, read and check only what it touches) - the fast lane for a single small job (kz-fastfix), a one-page check of the most critical rules (kz-flashrule), running a whole project with a costed multi-agent crew (kz-crew021), engineering rules for any code work (kz-engrules), building and reviewing interfaces against a stack-neutral rule corpus (kz-uiuxrule), the motion rules alone (kz-motionrule), motion design from studied patterns (kz-animate), the diagram rules alone (kz-diagramrule), browser checks that measure rather than judge (kz-uicheck), the one-card rule for asking a user anything (kz-askcard), the wording a script cannot measure (kz-judge), turning a verified correction into a proposed rule or check (kz-reflect), and repairing one stubborn defect in a critic/fixer/gate loop (kz-loopfix). Use when a request spans more than one, or it is unclear which applies. Triggers on \"/kz-skill\", \"kz skill\", \"kz skillset\"."
license: Apache-2.0 with Commons Clause (see LICENSE in the repository)
---

# kz-skill

Fourteen skills, one entry point. This file picks; the named skill does the work. Read only
the one you need. Each can be called directly (`/kz-uiuxrule`, `/kz-crew021`, ...); come here
when a request spans more than one or its lane is not obvious. A skill nested inside another
is not a command: its parent reads it.

| Skill | Reach for it when |
|---|---|
| `../kz-engrules/` | Any code task at all - L0 behaviour, L1 code work, the S standing rules, ASCII discipline and its hook. The floor everything else sits on |
| `../kz-fastfix/` | One small job: a typo, a label, a style tweak, a column, a doc line, a one-line bug. Size test first; if it passes, changed directly and checked once, no crew, no loop |
| `../kz-flashrule/` | The core: the twenty-odd rules agents break most, each with its ID and check, on one page. Everything else is one pack per type of work, through `../kz-uiuxrule/packs/LOOKUP.md` |
| `../kz-askcard/` | About to ask the user something. Three to five decisions, one recommended, a custom option, a default per line, one card per turn |
| `../kz-crew021/` | A whole project, idea to maintenance: phases, scope relay, PoC spike, contract-first parallel build, dispatch gates, budget, retro |
| `../kz-uiuxrule/` | Creating, changing, reviewing or standardising UI beyond one element - 64 UI rules, 7 motion, 21 chart, 10 diagram, 16 principles, four modes |
| `../kz-motionrule/` | Only motion: an animation, a transition, an easing curve, a press or hover effect, an entrance, a drag edge. The seven M rules and the motion check |
| `../kz-animate/` | Designing how something moves: presses, status buttons, AI thinking and loading states, type reveals, masks, drags, promo video. A catalog of patterns from studied motion reels, the craft, and a live specimen of twelve, checked |
| `../kz-diagramrule/` | Only a diagram: architecture, flowchart, sequence, state machine, data model, swimlane. The ten G rules and the diagram check |
| `../kz-uicheck/` | Measuring UI: fourteen paste-in console checks (layout, tables, typing, popovers, contrast, modals, focus, forms, motion, diagrams, toasts, explainers, figures that must agree, what a colour means), on any page |
| `../kz-judge/` | After `kz-uicheck`: the wording rules a script cannot measure, judged by word lists that need no install, or a local Laya model where it passes calibration, at no cost to the agent's tokens |
| `../kz-reflect/` | Something went wrong, a person noticed, the fix is verified: log it, classify it, propose the rule or check change for a person to approve. Never edits a shared rule itself |
| `../kz-loopfix/` | One broken thing where "fix it and move on" already failed once: critic <-> fixer to agreement, then a gate rules on whether the agreement is true |

## The speed contract

Every kz skill that builds or checks UI follows this; the others point here. It is engineering
rule 29e (`../kz-engrules/rules/engineering-rules.md`) applied. Why: on six single-file HTML
tasks (`docs/benchmark.md`), `/kz-uiuxrule` ran 2.46x slower (1.35x-4.12x; Opus 2.8x-5.1x),
from the full check suite on every change and follow-up, a 25-45 KB read whatever the task
size, and work nobody asked for. Quality gains (check failures 75 -> 26) came from the scoped
rules and checks, which this keeps.

0. **First kz call in a session: one card, then the index.**
   Ask one Ask Card (`../kz-askcard/`) with two lines: the type of work, from the rows of
   `../kz-uiuxrule/packs/LOOKUP.md` with the one the request's words match marked
   (recommended), and the size (trivial / component / project), with a custom option open.
   Then read LOOKUP, read the one pack it names, build, and run that pack's checks on the
   screen the work is on (`--hash`, `--tap`, `--wait`; a WRONG SCREEN run is a failure).
   Later calls in the session reuse the answer and ask nothing.
   `../kz-askcard/hooks/ui-rule-purpose.mjs` prints this card on hosts that run a hook.
1. **Size test, before reading any rule.**
   - **Trivial** - one element or one line, no new behaviour (a label, a colour, a width, a
     column): read at most the one `kz-flashrule` line that applies, make the change, run at
     most the one check that covers it (or none), report in one line. That is `kz-fastfix`.
   - **Small/medium** - a component or a screen: `../kz-uiuxrule/packs/LOOKUP.md` (about
     2 KB), then the one pack its row names (3-9 KB: the rules in full, the appendix it
     needs, the snippet and the exact check command), then run only that pack's checks,
     once, then `layout-audit` at 375px. `../kz-flashrule/SKILL.md` is the core twenty
     lines; the rule files and `rules/INDEX.md` open only when no pack covers the work.
     Never `run-checks.py` without `--checks`.
   - **Large** - a project, an audit, "make it production", a release: the full path (all
     the checks, both widths, both themes, every rule decided one question at a time in the
     rule ledger, `kz-uiuxrule/scripts/ledger.py`; `kz-uiuxrule` mode 4, `kz-crew021`,
     `kz-loopfix`).
2. **After the first call, no question unless genuinely ambiguous.** State the assumptions in
   one line and proceed (engineering rule 3). The first-call card (item 0) is the one
   exception; beyond it, an Ask Card is for adopt or review scope, and for real ambiguity.
3. **Checks are scoped and run once.** Fix what a check reports, then re-run only that check;
   never the full suite after a targeted fix. Both themes only when colour or theme changed.
   The full suite only for mode 4, "make it production", or before a release. "To be safe" is
   not a reason to run more. A scratch probe outside the project is for reproducing a reported
   bug or reaching a state no check can, never a second copy of a check that covers the change.
4. **Follow-ups stay light.** Do not re-read a pack or rule already read in this session, and
   do not ask the first-call card again; check only what the follow-up touched.
5. **Nothing unasked.** A check left behind in the user's project is opt-in (mode 4, or the
   user asks); never write check scripts or test files into it unasked. No feature or UI that
   was not requested (engineering rule 28).
6. **Small work goes to `kz-fastfix`.** A one-element or one-line change does not open the
   rule corpus.
7. **A correction becomes a lesson.** When the user corrects the work and the fix is verified,
   offer `kz-reflect` in one line before moving on. A long session never reaches a close-out,
   so a correction not logged when it happens is lost. The purpose hook reminds you
   (`../kz-askcard/hooks/`).

Speed never scales the floor down: the safety floor, `S1` (a table still ships the T1 filter
panel) and `S2` hold at every size.

## Delegating to subagents

A builder or reviewer you dispatch has not read these skills, and rules copied into its brief
from memory drift and lose the ones you forgot. Paste this block into every brief for UI work
instead, with the type and size you already decided:

```
UI RULES (kz-skills). Before any work, read kz-flashrule/SKILL.md (one page), then
kz-uiuxrule/packs/LOOKUP.md and the one pack for: <type>. Size: <trivial|component|project>.
Cite rule IDs (T1, F8, N1) in what you report; the rule text wins over this brief.
Always: ASCII only; 44px targets and 16px inputs at 375px; contrast in both themes; a modal
or panel closes by its trigger, an outside tap, Escape and Done; no transition: all, no
ease-in; nothing written into the project that was not asked for.
Check with kz-uicheck: python kz-uicheck/scripts/run-checks.py <page> --checks <the pack's>
--width 375, on the screen the work is on (--hash/--storage/--tap/--wait). Paste what it
printed. A scratch probe outside the project is fine to reach a state no check can.
Project size: keep the rule ledger (kz-uiuxrule/scripts/ledger.py) and report its status.
Motion design (presses, loaders, reveals): also read kz-animate/SKILL.md and build from its
specimen; run motion-check.
```

**Money, totals and anything that must add up get a reviewer that did not build it.** It
seeds data, recomputes every figure from the model, and reports each mismatch with the screen
and the number. In the session that taught this, a fresh reviewer found a real money bug in
every round, and a builder reviewing its own work found none.

## The hooks

`hooks/install.mjs` wires the steps above that agents skip into the host, so they run every
time: the first-call card and the `kz-reflect` reminder, a record of which UI files changed,
**the done gate** (a changed UI file needs a check run recorded after the change, and the
latest run must pass, before the agent may stop) and **the commit lint** (no AI or co-author
trailer, no em dash). Check runs are logged to the project's `.kz/checks.jsonl` by
`run-checks.py` and `kz-checks.mjs`. Optional, one command to add or remove, `KZ_HOOKS=nudge`
(default), `strict` or `off`. Details: `hooks/README.md`.

## How they stack

```
kz-engrules      the floor: applies to every task, UI or not
  kz-fastfix     the lane for one small job; escalates when it grows
  kz-flashrule   the core twenty rules, one page; packs/LOOKUP.md routes the rest
  kz-uiuxrule    adds the interface rules on top of it
    kz-motionrule  its motion rules alone, for work that only moves
    kz-animate     designing motion: which pattern, how it feels built, what the reels get wrong
    kz-diagramrule its diagram rules alone, for work that is only a diagram
    kz-uicheck   the instruments its V rules tell you to run
kz-judge         the wording judgements a script cannot make
kz-reflect       the learning loop: what went wrong becomes a better rule or check
kz-askcard       how any of them asks the user something
kz-crew021       the workflow that dispatches the rest across a crew (the large path)
  kz-loopfix     what it escalates a repeat defect into
```

## Routing

- **Any code work** -> `kz-engrules` first. It is short and nothing scopes it out.
- **One job that passes the size test** (no crew run under way) -> `kz-fastfix`, before
  anything below. A "no" on any line sends it on by its escalate routes.
- **A quick rule check of finished work** -> `kz-flashrule`. A failing line opens the full rule.
- **Project work** -> `kz-crew021`. It calls `kz-uiuxrule` for UI it ships and `kz-loopfix`
  for a defect that came back.
- **Designing how something moves** (a set of presses, a loader or thinking state, a reveal, a promo
  animation) -> `kz-animate`; checking motion against the rules -> `kz-motionrule`.
- **UI only, no project scaffolding** -> `kz-uiuxrule`. Its child
  `../kz-uiuxrule/skills/ui-glance/` is the one-read screenshot pass, read through its parent;
  `kz-uicheck` measures.
- **A mistake was noticed and fixed, and should not happen again** -> `kz-reflect`, after the
  fix is verified. A person approves any rule change.
- **One defect, already fixed once, still broken** -> `kz-loopfix`. The most expensive thing
  here; not for a first attempt.

Two at once is normal - a crew run that ships UI uses most of them. Opening the router first
is not: if the request names its own lane, go straight there. One card per turn holds across
the whole set (`kz-askcard`, rule 6).
