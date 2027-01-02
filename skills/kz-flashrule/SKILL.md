---
name: kz-flashrule
description: "The core of the kz rules on one page - the twenty-odd lines agents break most (layout at 375px, motion, tables and the T1 filter panel, contrast in both themes, typing in a field, modals, the coloured side stripe), plus one line each for toasts, the Saved note and tooltips, each with its rule ID and the one check that catches it. Everything else is one generated pack per type of work, found through kz-uiuxrule/packs/LOOKUP.md. The default first read for small and medium UI work and a fast rule check of finished work; not a copy of every rule. The source rule always wins. Triggers on \"/kz-flashrule\", \"flash rule\", \"fast rule check\", \"critical rules\", \"quick check\"."
license: Apache-2.0 with Commons Clause (see LICENSE in the repository)
---

# kz-flashrule

**The core, not the corpus.** These are the lines agents break most; cite the rule ID, and the source rule wins.
For anything not here, read [packs/LOOKUP.md](../kz-uiuxrule/packs/LOOKUP.md), then the one pack whose words match the work, and run that pack's checks.
Trivial work reads only the one line that applies (speed contract, [kz-skill](../kz-skill/SKILL.md)). A screenshot only -> [ui-glance](../kz-uiuxrule/skills/ui-glance/SKILL.md).

**Hard rule for this lane.** Run only the one [kz-uicheck](../kz-uicheck/SKILL.md) check named for the change, once, on a settled page, on the screen the work is on: `python ../kz-uicheck/scripts/run-checks.py page.html --checks <that one> --width 375 --scheme light`.
Never run `run-checks.py` without `--checks`, never all checks, never a check the change did not touch.
Label, text or style -> none, or `contrast-check` with `--scheme both` if a colour changed; table -> `table-check`; filter or dropdown -> `popover-check` (a chart filter -> `table-check`); form field -> `form-check` (typed into -> `typing-check`); modal -> `modal-check`; animation, press or drag -> `motion-check`; toast, or a press that saves or copies -> `toast-check`; tooltip -> `explain-check`; layout -> `layout-audit` at 375px; a figure shown twice or a total of parts -> `agree-check`; a palette or status colours -> `colour-check`.
A new screen: the check for its kind, then `layout-audit` at 375px; nothing else.
**A check that saw the wrong screen counts as failed.** Point it at the work with `--hash ROUTE`, `--tap "#tab,#open"` and `--wait SELECTOR`; a run that prints WRONG SCREEN is a failure, never a clean result.
The "Fast check" column names what to look for, not extra checks to run. Nothing is written into the user's project unasked. A scratch probe outside the project (the OS temp or a scratch folder, removed after) is fine to reproduce a reported bug end to end, or to reach a state no check can (a seeded record, an open sheet, a filter on); never as a second copy of a check that already covers the change.

## Floor

| ID | Rule | Fast check |
|---|---|---|
| 26 | Never simplify away validation at trust boundaries, data-loss handling, security or accessibility basics. | The diff removes no guard, check or try/catch. |
| 2 | Never invent APIs, files, functions, behaviour or test results. | Grep every name you cite; every "passes" has its output beside it. |
| 29e | Verification is proportional to the change; nothing written into the user's project unasked. | The checks run match what changed; after a fix only the failed one re-ran. |
| 7 | ASCII only in source and docs: no em dash, curly quote, arrow or glyph. | `grep -nP '[^\x00-\x7F]'` on the changed files finds nothing. |
| S2 | Every destructive action opens a confirm modal naming the target, with a labelled cancel. | Each delete, remove, clear or reset opens it, a bulk one states the count; no `window.confirm`. |

## The lines agents break most

| ID | Rule | Fast check |
|---|---|---|
| S1 | A table ships search, sort on every column, a T1 filter panel per column, a live count and a no-match state. Any search marks the typed letters in its results with `<mark>`. | `table-check` `NOSORT`, `NOSEARCH`, `NOCOUNT`; `typing-check` `NOMATCH`; sort a number column: 9 before 10. |
| T1 | A filter is a panel (sort, value list with counts, range), never a text box or select. Chart and dashboard filters too; chips only up to 6 values, with a count and a clear. Start from `../kz-uiuxrule/snippets/filter-table.html`. | `table-check` `BOX`, `CHARTBOX`. |
| T2 | Every column gets a filter, computed ones too; materialise the value onto the row. | `table-check` `NOFILTER`. |
| F8 | Typing never rebuilds the field, moves its caret, moves it on screen or zooms (inputs 16px or more on a phone). | `typing-check` `REBUILT`, `CARET`, `MOVED`, `ZOOM`, at 375px. |
| F9 | Enter moves to the next field; only the last submits. In a suggestion list the first result is selected as soon as results show, so Enter opens it. | `typing-check` `ENTER`, `DEADENTER` (no result selected). |
| F10 | A field that takes digits or an amount opens the number pad: `inputmode="numeric"` (a code or card number stays `type="text"`, never `type="number"`), `inputmode="decimal"` for an amount, `autocomplete` says what it is. Code boxes take a paste across all of them, with `autocomplete="one-time-code"` on the first. | `form-check` `KEYBOARD`, `PASTE`. |
| N1 | A modal locks scroll, focus and clicks behind it; Escape closes it and focus returns to the trigger; the backdrop closes it only when press and release both land on it. | `modal-check` `SCROLL`, `BACKDROP`, `ESCAPE`, `FOCUS`, `RETURN`, `DRAGOUT`. |
| N2 | Every panel closes by its trigger, an outside tap, Escape, and Done on touch. | `popover-check` `STUCK`, `OUTSIDE`, `ESCAPE`, `NODONE`. |
| V3 | The layout holds at 375px with touch: nothing overflows, clips or overlaps (text into text included); tap targets are 44px; a bottom bar never covers the last row (L8); prose stays under 75 characters a line, capped in `em` (Y1). | `layout-audit` `OVERFLOW`, `CLIPPED`, `TEXT OVERLAP`, `SMALL TOUCH TARGET`, `BAR COVERS`, `LONG LINE`. |
| B5 | The next action sits where the hand already is: beside what started it, and on a phone a sheet's primary action at the bottom, in thumb reach. | `layout-audit` `REACH` at 375px. |
| L5 | Controls in one row share one height. | `layout-audit` `RAGGED ROW`. |
| Y2 | Text meets 4.5:1 (3:1 large) on its real background, in both themes; an outline is read by its stroke and only at 24px or more, a gradient fill by its weakest stop. | `contrast-check` `LOW`, with `--scheme both`. |
| Y3 | A theme is derived from tokens and covers the chrome, scrollbar included; no undefined `var(--x)`. | `layout-audit` `UNDEFINED TOKEN`; `contrast-check` in the other theme. |
| Y4 | A colour means one thing: status colours only for status, the accent only on what can be acted on, identity colours 30 degrees from status and delta-E 18 apart, stored with the record. | `colour-check` `ACCENT STATIC`, `NEAR STATUS`, `TOO CLOSE`, both themes. |
| Y5 | An amount stays on one line with its sign, currency and unit (`white-space: nowrap`), at a size capped to fit its box. | `layout-audit` `AMOUNT WRAP`, at 375px. |
| V4 | One quantity shows one value on every screen, read from one function; shown parts add up to the shown total (round the parts, derive the last). Mark them `data-quantity`, `data-total`, `data-part-of`. | `agree-check` `DISAGREE`, `SUM`. |
| M1 | Motion explains a state change or is absent; reduced motion keeps the change; never a layout property. | `motion-check` `LAYOUTPROP`, `NOREDUCE`. |
| M3 | Nothing enters from `scale(0)`; a popover grows from the side facing its trigger. | `motion-check` `SCALE0`, `ORIGIN`. |
| M4 | Never `transition: all`, never ease-in on interface motion. | `motion-check` `ALL`, `EASEIN`. |
| M5 | Every button shows a pressed state while held, with no delay. A button whose label changes (Copy to Copied) keeps its element, its focus and its width. | `motion-check` `NOPRESS`; `focus-check` `LOSTFOCUS`, `PUSHED`. |
| M7 | A hand-built drag (carousel, sheet, swipe list) gives at its edge, about a third of the pull, then springs back; mark it `data-drag`. | `motion-check` `DEADSTOP`. |
| M8 | A loop rests within 5 seconds or has a Pause beside it; a progress indicator runs only while the work does. | `motion-check` `LOOP`. |
| M9 | Scrolling stays the person's: never cancel the wheel or Page Down; snap with `proximity`, or `mandatory` only to items no larger than the box. | `motion-check` `SCROLLJACK`, `SNAPTRAP`. |
| D6 | No coloured stripe down one side of a card, toast, list item or callout (border, `::before` bar or inset shadow); status is a glyph, and an error colours the whole border, one width on every side. A working screen opens on its work, never "Welcome back" or an AI sparkle. | `layout-audit` `STRIPE`, `GREETING`, `SPARKLE`. |

## One line each, the pack has the rest

| ID | Rule | Fast check |
|---|---|---|
| A1 | One toast system for the whole app: one `role="status"` region at one edge, a stack capped at 3, a manual dismiss, errors stay longer. Pack: [feedback](../kz-uiuxrule/packs/feedback.md). | `toast-check`. |
| A2 | The same toast again counts on the node already on screen and restarts its timer; it never restacks. | `toast-check`. |
| A5 | A press is answered within 100ms; the action resolves or shows progress on the control within 400ms; slower network work updates optimistically and rolls back if refused. | `toast-check` `SLOW` on controls marked `data-kz-press-test`. |
| A6 | A wait past a moment names its stage, shows how long it has run and has a Stop; streamed text goes into an `aria-busy` region with one announcement at the end. Pack: [feedback](../kz-uiuxrule/packs/feedback.md). | `toast-check` `NOSTOP`, `SILENTWAIT`, `LIVEFLOOD` on a control marked `data-kz-wait-test`. |
| F11 | A drop zone is also a real file input, says what it takes, and shows each file's progress with Cancel and Retry. | `form-check` `DROPONLY`. |
| X4 | Letters split for an entrance stay one word: hide the letters, keep one whole copy for assistive technology. | `layout-audit` `SPLIT WORD`. |
| X5 | Every swipe, drag, long press or pull has a button or key that does the same. | `layout-audit` `GESTURE ONLY`. |
| A1 | The outcome goes where the eye is: Copy becomes Copied, Approve becomes Approved with Undo; a toast only for results off-screen. A long flow (checkout, deploy, import) ends on what was done and what next. | `toast-check` `NOSTATE`. |
| A1 | A save the user can see happen (autosave, inline edit) shows a quiet Saved note beside it, not a toast per change; start from `../kz-uiuxrule/snippets/saved-note.html`. | Edit, wait: "Saved" appears beside the field and nothing stacks. |
| H1 | In checkout, pricing, a subscription or a consent choice, nothing that costs money starts ticked, and Reject sits beside Accept at the same size. Pack: [form](../kz-uiuxrule/packs/form.md). | `form-check` `PRETICK`, `UNEVEN`. |
| B2 | Every button is explainable: a tooltip on hover and focus, a tappable `[?]` on touch; the accessible name never depends on either. Pack: [explain](../kz-uiuxrule/packs/explain.md). | `explain-check`. |
| kz-askcard | First kz call in a session: one card, type (from LOOKUP, one recommended) and size; later calls reuse the answer. | One card this session; every line has a recommendation. |

When every line that applies is met (read in the code; measured only by the checks the hard rule names), small and medium work is fit to hand over; large work still gets its full review.
