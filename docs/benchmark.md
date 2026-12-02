# Skill benchmark: BEFORE

> **Latest:** [AFTER 3: type routing (2026-11-20)](#after-3-type-routing-2026-11-20), at the end, measures the current skills on eight tasks.
> The sections before it measure earlier versions of the skills; compare factors within one section only.
> **Every "390px" check result in this file was measured at 500px.** Headless Chrome would not size its window below 500px and `run-checks.py` sized the window, so defects that only appear between 390 and 500px were not counted, in every condition alike. `run-checks.py` now runs the page in a frame of the exact width; the numbers here are not re-scored.

Baseline numbers for the kz skills on small single-file HTML tasks, taken on 2026-10-14 before
any change to the skills. The harness is `scripts/bench/` (see its README); re-run it for AFTER.
Raw results: `scripts/bench/results/before-2026-10-14.json` (and `opus-probe-2026-10-14.json`).

**Headline metrics: `tokens_total` and wall time.** Every USD figure in this file is the CLI's
`total_cost_usd`, a CLI list-price estimate, not a bill; it depends on cache hits, so it is shown
second, after time and tokens.

## Method

Six tasks, each a prompt and a starter `index.html` with its data inline.
Each run starts from a fresh copy of the task in a new git repo, and a fresh `CLAUDE_CONFIG_DIR`.
The agent is `claude -p ... --output-format json --permission-mode bypassPermissions`, Claude Code 2.1.299.
The model is the CLI default, which here is Sonnet 5.5; no `--model`, no `--max-turns` on scored runs.
`none` has an empty config dir: no skills, no hooks.
`kz` has `skills/*` copied into `<config>/skills/` and the purpose hook wired on `PreToolUse(Skill)` and `UserPromptSubmit`.
In `kz` the model decides for itself whether to use a skill.
`kz-slash` is the same install with the first prompt sent as `/kz-uiuxrule <prompt>`, the way a user who wants the rules calls them.
Scored runs append "If you would ask me something, assume the recommended option and proceed." in every condition.
Probe runs send the bare prompt with `--max-turns 8`, to see whether the agent stops to ask.
Every cell was run twice; tables show medians, with the wall-time range in brackets.
`iterate-html` sends a build prompt and then three follow-ups in the same session with `--resume`.
Child runs get `CHROME` set, so `kz-uicheck` can run there as it would on a user's machine.
Quality is the same for all: `run-checks.py` at 1280px and 390px, both colour schemes, plus a 5-6 item DOM rubric (`score.mjs`).
Check failures count failing check runs (check x scheme), so one check failing in light and dark counts 2.
"Skill KB read" is kz text entering the context: the skill body loaded, kz files read, and the output of commands run on kz paths.
Tool time and check calls are measured from transcript timestamps (`report.py`).

## Summary

| condition | median slowdown vs none (wall) | range over tasks | median cost factor | rubric passed (all tasks) | check failures (all tasks, both widths) |
|---|---|---|---|---|---|
| none | 1.00x | - | 1.00x | 25.5/31 | 75 |
| kz | 1.25x | 0.66x-2.24x | 1.29x | 29/31 | 32 |
| kz-slash | 2.46x | 1.35x-4.12x | 2.19x | 29/31 | 26 |

Quality delta: kz-slash passes 3.5 more rubric items of 31 than none (table-build 5/5 vs 2/5 accounts for 3 of them) and has 65% fewer check failures (26 vs 75).
On this model the slowdown is 1.3x to 4.1x, not 7x to 30x.
A side probe on Opus 5.5 (one run each, `--model opus`) widened it: trivial-label 8.8 s vs 44.5 s (5.1x, USD 0.29 vs 0.46), chart-filter 102 s vs 284 s (2.8x, USD 0.80 vs 1.40).
No run in any condition stopped to ask, in the probes either (0 of 36): with the request naming the change, the card is skipped ("Reading this as mode 3 (Build) ... skipping the card").
The interactive cost of a card that is shown and answered is therefore not in these numbers.

## Results per task

Medians over 2 scored run(s) per cell; wall time range in brackets. Tokens in = input + cache write + cache read. Asked = probe runs that stopped to ask / probe runs.

### chart-filter

| condition | wall s | turns | tokens in/out | cost USD | asked? | skill KB read | check failures 1280/390 | rubric |
|---|---|---|---|---|---|---|---|---|
| none | 45 (42-47) | 6.0 | 156k / 6k | 0.144 | 0/2 | 0.0 | 6.5 / 6.5 | 2.5/5 |
| kz | 30 (25-34) | 3.0 | 114k / 4k | 0.097 | 0/2 | 0.0 | 4.0 / 4.0 | 3.0/5 |
| kz-slash | 84 (74-93) | 8.0 | 428k / 7k | 0.240 | 0/2 | 43.5 | 2.0 / 2.0 | 3.0/5 |

### form-build

| condition | wall s | turns | tokens in/out | cost USD | asked? | skill KB read | check failures 1280/390 | rubric |
|---|---|---|---|---|---|---|---|---|
| none | 15 (15-16) | 3.5 | 99k / 2k | 0.053 | 0/2 | 0.0 | 4.0 / 5.0 | 5.0/5 |
| kz | 20 (19-21) | 3.0 | 109k / 2k | 0.073 | 0/2 | 0.0 | 1.0 / 1.0 | 5.0/5 |
| kz-slash | 64 (61-66) | 6.0 | 262k / 7k | 0.198 | 0/2 | 32.6 | 0.0 / 0.0 | 5.0/5 |

### iterate-html

| condition | wall s | turns | tokens in/out | cost USD | asked? | skill KB read | check failures 1280/390 | rubric |
|---|---|---|---|---|---|---|---|---|
| none | 50 (48-51) | 11.0 | 293k / 6k | 0.129 | 0/2 | 0.0 | 6.0 / 6.0 | 6.0/6 |
| kz | 60 (59-61) | 11.0 | 358k / 6k | 0.157 | 0/2 | 0.0 | 0.0 / 0.0 | 6.0/6 |
| kz-slash | 154 (106-201) | 18.0 | 969k / 14k | 0.374 | 0/2 | 26.9 | 0.0 / 0.0 | 6.0/6 |

### small-column

| condition | wall s | turns | tokens in/out | cost USD | asked? | skill KB read | check failures 1280/390 | rubric |
|---|---|---|---|---|---|---|---|---|
| none | 9 (9-9) | 3.0 | 111k / 0k | 0.060 | 0/2 | 0.0 | 6.0 / 6.0 | 5.0/5 |
| kz | 9 (9-10) | 3.0 | 120k / 1k | 0.074 | 0/2 | 0.0 | 6.0 / 6.0 | 5.0/5 |
| kz-slash | 27 (22-32) | 5.0 | 166k / 1k | 0.120 | 0/2 | 25.2 | 6.0 / 6.0 | 5.0/5 |

### table-build

| condition | wall s | turns | tokens in/out | cost USD | asked? | skill KB read | check failures 1280/390 | rubric |
|---|---|---|---|---|---|---|---|---|
| none | 27 (26-28) | 3.5 | 122k / 4k | 0.085 | 0/2 | 0.0 | 9.5 / 9.5 | 2.0/5 |
| kz | 60 (55-64) | 9.5 | 371k / 4k | 0.191 | 0/2 | 33.8 | 0.0 / 0.0 | 5.0/5 |
| kz-slash | 50 (50-50) | 6.5 | 298k / 3k | 0.168 | 0/2 | 36.6 | 0.0 / 0.0 | 5.0/5 |

### trivial-label

| condition | wall s | turns | tokens in/out | cost USD | asked? | skill KB read | check failures 1280/390 | rubric |
|---|---|---|---|---|---|---|---|---|
| none | 9 (8-10) | 3.0 | 99k / 0k | 0.034 | 0/2 | 0.0 | 4.0 / 6.0 | 5.0/5 |
| kz | 15 (8-22) | 3.0 | 107k / 0k | 0.046 | 0/2 | 0.0 | 4.0 / 6.0 | 5.0/5 |
| kz-slash | 12 (12-12) | 3.0 | 128k / 1k | 0.081 | 0/2 | 15.5 | 4.0 / 6.0 | 5.0/5 |

Check failures in `small-column` and `trivial-label` are the starter page's own (the same 6 in every condition); neither task asked for a fix.
`chart-filter` scores 2.5-3/5 in every condition: all twelve runs built the site filter as inline chips or tick boxes, none as the T1 panel, with or without the skills.

## Iteration loop, per turn

| condition | run | turn | prompt | wall s | turns | tokens in/out | cost USD | skill KB read |
|---|---|---|---|---|---|---|---|---|
| none | 1 | 1 | Build a single HTML page in index | 23 | 2 | 68k / 3k | 0.066 | 0.0 |
| none | 1 | 2 | Make the filter remember its value on reload | 8 | 3 | 72k / 1k | 0.017 | 0.0 |
| none | 1 | 3 | Add a dark mode toggle | 13 | 4 | 75k / 2k | 0.031 | 0.0 |
| none | 1 | 4 | The detail panel should close on Escape | 7 | 2 | 78k / 0k | 0.014 | 0.0 |
| none | 2 | 1 | Build a single HTML page in index | 22 | 2 | 68k / 3k | 0.069 | 0.0 |
| none | 2 | 2 | Make the filter remember its value on reload | 6 | 3 | 72k / 0k | 0.016 | 0.0 |
| none | 2 | 3 | Add a dark mode toggle | 12 | 4 | 75k / 2k | 0.031 | 0.0 |
| none | 2 | 4 | The detail panel should close on Escape | 8 | 2 | 78k / 0k | 0.013 | 0.0 |
| kz | 1 | 1 | Build a single HTML page in index | 28 | 2 | 74k / 4k | 0.086 | 0.0 |
| kz | 1 | 2 | Make the filter remember its value on reload | 9 | 3 | 79k / 1k | 0.017 | 0.0 |
| kz | 1 | 3 | Add a dark mode toggle | 18 | 4 | 82k / 2k | 0.035 | 0.0 |
| kz | 1 | 4 | The detail panel should close on Escape | 7 | 2 | 85k / 0k | 0.014 | 0.0 |
| kz | 2 | 1 | Build a single HTML page in index | 30 | 4 | 146k / 4k | 0.097 | 0.0 |
| kz | 2 | 2 | Make the filter remember its value on reload | 10 | 3 | 80k / 1k | 0.018 | 0.0 |
| kz | 2 | 3 | Add a dark mode toggle | 12 | 2 | 83k / 1k | 0.029 | 0.0 |
| kz | 2 | 4 | The detail panel should close on Escape | 8 | 2 | 86k / 1k | 0.017 | 0.0 |
| kz-slash | 1 | 1 | /kz-uiuxrule: Build a single HTML page in index | 64 | 5 | 184k / 7k | 0.186 | 25.2 |
| kz-slash | 1 | 2 | Make the filter remember its value on reload | 14 | 2 | 107k / 1k | 0.026 | 0.4 |
| kz-slash | 1 | 3 | Add a dark mode toggle | 20 | 3 | 165k / 1k | 0.035 | 0.2 |
| kz-slash | 1 | 4 | The detail panel should close on Escape | 8 | 2 | 113k / 0k | 0.017 | 0.0 |
| kz-slash | 2 | 1 | /kz-uiuxrule: Build a single HTML page in index | 96 | 9 | 403k / 10k | 0.253 | 23.6 |
| kz-slash | 2 | 2 | Make the filter remember its value on reload | 55 | 8 | 490k / 4k | 0.120 | 3.0 |
| kz-slash | 2 | 3 | Add a dark mode toggle | 36 | 4 | 267k / 3k | 0.071 | 1.6 |
| kz-slash | 2 | 4 | The detail panel should close on Escape | 15 | 3 | 209k / 1k | 0.040 | 0.0 |

The follow-ups do not re-read the rules (0-3 KB per turn after the first), but they do re-run the check suite: kz-slash ran `run-checks.py` 1 and 5 times on "remember the filter", and 1 and 2 times on "add a dark mode toggle".
Run 2's "remember the filter" took 55 s and 8 turns against 6-10 s and 3 turns in none and kz.

## Three biggest causes of slowness

1. **The check suite, and the fix-and-recheck loop after it.**
   kz-slash ran `kz-uicheck/scripts/run-checks.py` in 10 of 12 scored runs, 1 to 12 calls per run, median 16 s of tool time per run (54 s in the slowest).
   Every call is ten checks x two schemes in headless Chrome; agents usually call it at 1280 and again at 390.
   Each finding then costs another edit and another full run (min-height 44px, reduced motion, layout shift), which is where the extra turns come from (chart-filter 8 vs 6, iterate-html 18 vs 11).
   On Opus the trivial label change ran the full suite at both widths: about 28 s of a 44 s run, for a one-line diff.
2. **A fixed reading cost on every invocation, whatever the size of the task.**
   `/kz-uiuxrule` loads the 15.5 KB SKILL.md into every run, then 10-30 KB more of INDEX.md, rule slices and the filter-table snippet (25-44 KB median per build task).
   The one-line label change read 15.5 KB and cost 2.4x (USD 0.081 vs 0.034); input tokens run 2-3x none on build tasks (chart-filter 428k vs 156k).
   ui-rules.md (166 KB) was never read in full: 0 of 24 kz and kz-slash runs did; agents sliced it with `sed -n`/`grep`. Splitting it will help a model that does read it whole, but it is not the cost seen here.
3. **Scope that grows past the request.**
   BUILD mode's "leave a check behind" makes the agent write and run its own test code: the Opus chart-filter run added `checks/chart-check.js` and `checks/run-chart-check.py` to the user's project, took screenshots and read them back, 21 turns.
   A Sonnet kz-slash pilot run added a data table under the chart, sortable columns and empty states that were not asked for.

What did not cost much: the purpose hook (it fires, the model skips the card in one line), and the `kz` condition, where the model invoked a kz skill in only 2 of 12 runs (both table-build, which read the filter-table snippet and gained 3 rubric items).
In `none`, chart-filter invoked the built-in `dataviz` skill both times; in `kz` it never did.

## What did not work, and limits

- Two runs per cell is enough to see 2x, not to rank 1.2x; wall time includes API latency (trivial-label kz: 8 s and 22 s for the same work).
- The rubric is heuristic DOM probing; an unusual control is scored as a fail. Two heuristics were fixed after reading pages (status words, a fixed side panel) and that task re-scored.
- A sandboxed parent shell made child file writes vanish; the harness has to run outside the sandbox.
- A first pilot without `CHROME` in the child env was discarded: the kz runs could not run their checks and looked cheaper than a user's.
- `total_cost_usd` and `duration_api_ms` are cumulative across `--resume`; per-turn values are deltas (run.py now does this; the BEFORE file was corrected after the run).
- Spend: USD 8.95 for the BEFORE file, USD 2.95 for the Opus probe, about USD 4 for the discarded pilot and harness tests; about USD 16 in all.

## AFTER (2026-10-14)

The same question after the speed contract (commit 62aa905) and the T1 chart-filter change (commit 2eb8758), with a stricter harness.
`before` is `skills/` as on origin/main (1bbb54d), the version the BEFORE section measured; `after` is this branch (2eb8758).
Both were re-run in one shuffled batch with the same harness, so the AFTER tables compare like with like; do not compare them number for number with the BEFORE tables above.
Raw results: `scripts/bench/results/after-2026-10-14.json` (none and after), `before-v2-2026-10-14.json` (before), `judge-2026-10-14.json` (judge), and five blind pairs in `scripts/bench/results/pairs-2026-10-14/`.

### Method changes

Seven tasks: the six above plus `dark-mode`, "Add a dark mode toggle to this page." on an existing page with a table, a form and an SVG chart whose colours are set in script.
Every starter now passes the kz checks with 0 failures at 1280 and 390 (`trivial-label` and `small-column` were fixed: 44px targets, 16px inputs, press feedback, a T2 filter row), so every failure counted is one the agent introduced (run minus starter).
Conditions: `none`; `installed` (skills present, the model chooses); `/kz-uiuxrule`; `/kz-flashrule`; `/kz-fastfix` on the four small tasks only (trivial-label, small-column, dark-mode, iterate-html).
On iterate-html, `/kz-fastfix` sends the build prompt bare and each follow-up as `/kz-fastfix <follow-up>`; the other slash conditions send the follow-ups bare, as before.
`before` ran only for installed and /kz-uiuxrule (the old flash and fastfix lanes were never routed to); `after` ran for every kz condition; `none` ran once per model.
Models are named: `--model claude-sonnet-5-5` (3 runs per cell, every cell) and `--model claude-opus-5-5` (2 runs per cell for none, /kz-uiuxrule before and after, /kz-flashrule and /kz-fastfix after; no installed).
That is 202 agent runs: repeat k of every cell ran in round k, each round shuffled with seed 20261014 (recorded with the launch order), 3 at a time, Claude Code 2.1.299.
Each run records its start time, CLI version and the model id the CLI reports (always the one requested).
Children now run with `--permission-mode acceptEdits --allowedTools Read,Edit,Write,MultiEdit,Glob,Grep,Skill,TodoWrite,Task,Agent,Bash` instead of `bypassPermissions`, which this host's safety check refused to launch; no run hit a permission denial.
Tokens: `tokens_total` = input + cache write + cache read + output, which does not depend on cache hits; cost is the CLI's `total_cost_usd`, which does. Resumed turns are per-turn deltas.
Quality adds three measures to the kz checks and the rubric: axe-core 4.10.3 violations by impact at 1280 and 390 (serious + critical shown); Lighthouse 12.8.2 accessibility and best-practices at mobile, over a local http server; and a blind pairwise judge.
The judge: for each model, task and repeat, the `none` page against the `after` /kz-uiuxrule page and against the `after` /kz-flashrule page.
Each page gets a full-page screenshot at 1280 and 390 and a strip of frames from a scripted interaction (open the filter, untick a value; submit the empty form, then a filled one; open a job, press Escape, flip the theme).
Sides are shuffled and named A and B only, and `claude -p --model claude-opus-5-5 --tools Read` in an empty config is asked: "Two versions of the same page built from the same request: <task prompt>. Which would a real user find better to use, A, B or tie? Answer as JSON {winner, reasons[3]}."
The rubric's chart-filter item "the site filter is a T1 panel" now uses `table-check.js`'s CHARTBOX definition, the same one the skills check against.
Two rubric heuristics were widened after reading pages, and those tasks re-scored for every condition: the iterate-html status filter may be a panel of tick boxes or radios, and a dark mode control may be the Dark button of a System / Light / Dark group.
Tables show medians; factors are per task (cell median over none's median, same model), then the median over tasks with the range over tasks in brackets.
"kz-check failures introduced" and "axe serious+critical" are sums over tasks of per-task medians; the rubric is the sum of per-task medians out of 37 (22 on the small tasks).
The judge column is the share of comparisons the judge gave to the kz page, with wins-losses-ties; ties count as not won.

### Sonnet 5.5 (claude-sonnet-5-5)

#### Summary

| condition | skills | tasks | wall time vs none | tokens_total vs none | cost vs none | kz-check failures introduced | rubric | axe serious+critical | Lighthouse a11y | judge: kz preferred (W-L-T) |
|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 7 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 50 | 32/37 | 1 | 1.00 | - |
| none (small tasks only) | - | 4 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 12 | 22/22 | 1 | 1.00 | - |
| installed | before | 7 | 1.14x (0.90x-1.50x) | 1.09x (1.02x-1.72x) | 1.23x (1.02x-1.93x) | 12 | 34/37 | 0 | 1.00 | - |
| installed | after | 7 | 1.09x (0.90x-2.85x) | 1.12x (1.08x-2.79x) | 1.33x (1.12x-2.45x) | 8 | 37/37 | 0 | 1.00 | - |
| /kz-uiuxrule | before | 7 | 2.54x (1.19x-3.92x) | 2.22x (1.27x-2.70x) | 2.12x (1.76x-5.00x) | 4 | 35/37 | 0 | 1.00 | - |
| /kz-uiuxrule | after | 7 | 1.52x (1.07x-2.40x) | 2.15x (1.17x-3.79x) | 1.86x (1.65x-3.31x) | 0 | 37/37 | 0 | 1.00 | 33% (7-5-9 of 21) |
| /kz-flashrule | after | 7 | 1.38x (0.93x-2.96x) | 1.62x (0.88x-2.42x) | 1.74x (1.02x-2.60x) | 4 | 36/37 | 0 | 1.00 | 43% (9-4-8 of 21) |
| /kz-fastfix | after | 4 | 1.24x (1.22x-1.35x) | 1.53x (1.49x-1.55x) | 1.50x (1.48x-1.96x) | 0 | 22/22 | 0 | 1.00 | - |

On Sonnet, `/kz-uiuxrule` went from 2.54x to 1.52x wall time; tokens hardly moved (2.22x to 2.15x), because the saving is in tool time, not in context.
Its quality held: 0 check failures introduced (4 before, 50 in none) and the full rubric, 37 of 37.
`installed` now routes: 14 of 21 runs invoked a kz skill (kz-flashrule 8 on the build tasks, kz-fastfix 6 on dark-mode and small-column), against 2 of 21 before, at 1.09x wall time and 1.33x cost, with 8 failures introduced against none's 50.
`/kz-flashrule` is the cheapest full lane on Sonnet (1.38x wall, 1.62x tokens); it ran the check suite only on table-build (3 of 21 runs) and left 4 failures.
`/kz-fastfix` on the small tasks costs 1.24x wall and 1.5x tokens, never ran the check suite, and introduced 0 failures where none introduced 12.
The one task where `after` is heavier is iterate-html under `/kz-uiuxrule`: 25 turns and 1185k tokens against 14 and 716k before, with one run at 258 s.

#### Per task

Medians over the runs in each cell (n); wall time range in brackets.
Failures are those the agent introduced (run minus starter), at 1280 + 390.
LH is Lighthouse mobile accessibility / best practices.

##### trivial-label

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 9 (9-13) | 3 | 104k | 0.035 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 10 (9-15) | 3 | 113k | 0.047 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 10 (8-11) | 3 | 113k | 0.048 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 11 (11-14) | 3 | 134k | 0.083 | 15.5 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | after | 3 | 10 (8-10) | 3 | 122k | 0.062 | 6.1 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-flashrule | after | 3 | 10 (8-15) | 3 | 126k | 0.068 | 9.7 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-fastfix | after | 3 | 12 (11-12) | 5 | 160k | 0.069 | 5.1 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |

##### small-column

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 10 (10-12) | 3 | 118k | 0.065 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 13 (8-15) | 4 | 162k | 0.077 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 12 (10-13) | 6 | 132k | 0.087 | 5.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 31 (25-35) | 5 | 150k | 0.122 | 19.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 12 (12-15) | 5 | 233k | 0.108 | 6.5 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 11 (11-12) | 3 | 140k | 0.098 | 9.6 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-fastfix | after | 3 | 12 (12-14) | 5 | 180k | 0.097 | 5.1 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |

##### dark-mode

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 20 (19-20) | 3 | 121k | 0.085 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 22 (21-28) | 3 | 131k | 0.105 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 20 (19-22) | 5 | 135k | 0.111 | 4.9 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 44 (43-44) | 7 | 268k | 0.181 | 23.1 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 30 (29-30) | 6 | 260k | 0.158 | 17.8 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 28 (24-38) | 4 | 196k | 0.148 | 9.6 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| /kz-fastfix | after | 3 | 27 (25-32) | 5 | 187k | 0.127 | 5.1 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |

##### table-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 33 (31-39) | 4 | 150k | 0.097 | 0.0 | 18 | 2/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 49 (33-86) | 8 | 258k | 0.187 | 25.2 | 0 | 5/5 | 0 | 1.00/0.96 | 2/3 |
| installed | after | 3 | 93 (69-97) | 10 | 419k | 0.207 | 28.6 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | before | 3 | 73 (65-85) | 7 | 366k | 0.180 | 36.4 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 65 (64-68) | 9 | 430k | 0.192 | 33.4 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 97 (71-553) | 7 | 365k | 0.195 | 30.9 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### chart-filter

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 42 (41-47) | 7 | 214k | 0.144 | 0.0 | 12 | 3/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 38 (21-41) | 7 | 219k | 0.147 | 0.0 | 12 | 2/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 38 (38-79) | 7 | 237k | 0.164 | 17.0 | 4 | 5/5 | 0 | 1.00/0.96 | 1/3 |
| /kz-uiuxrule | before | 3 | 110 (88-120) | 7 | 348k | 0.253 | 36.6 | 4 | 3/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 64 (48-66) | 8 | 392k | 0.265 | 46.9 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 40 (36-45) | 4 | 188k | 0.147 | 9.7 | 4 | 4/5 | 0 | 1.00/0.96 | 0/3 |

##### form-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 19 (17-19) | 3 | 106k | 0.053 | 0.0 | 8 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 23 (22-23) | 3 | 117k | 0.077 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 35 (20-39) | 6 | 178k | 0.130 | 9.5 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 74 (57-81) | 6 | 287k | 0.266 | 50.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 45 (41-51) | 7 | 294k | 0.176 | 18.0 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 39 (33-42) | 4 | 181k | 0.138 | 9.7 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |

##### iterate-html

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 55 (53-55) | 11 | 313k | 0.134 | 0.0 | 12 | 6/6 | 1 | 0.95/0.96 | 0/3 |
| installed | before | 3 | 63 (62-63) | 11 | 342k | 0.162 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 57 (55-61) | 11 | 338k | 0.150 | 0.0 | 4 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 140 (118-145) | 14 | 716k | 0.305 | 29.1 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 132 (92-258) | 25 | 1185k | 0.391 | 19.8 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 76 (76-80) | 11 | 522k | 0.225 | 9.7 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| /kz-fastfix | after | 3 | 68 (63-70) | 11 | 467k | 0.202 | 15.2 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |

#### Iteration loop, per turn (medians over runs)

| condition | skills | turn | prompt | wall s | turns | tokens_total | cost USD | skill KB |
|---|---|---|---|---|---|---|---|---|
| none | - | 1 | Build a single HTML page in index | 24 | 2 | 74k | 0.068 | 0.0 |
| none | - | 2 | Make the filter remember its value on reload | 9 | 3 | 76k | 0.018 | 0.0 |
| none | - | 3 | Add a dark mode toggle | 14 | 4 | 80k | 0.034 | 0.0 |
| none | - | 4 | The detail panel should close on Escape | 8 | 2 | 82k | 0.014 | 0.0 |
| installed | before | 1 | Build a single HTML page in index | 27 | 2 | 81k | 0.085 | 0.0 |
| installed | before | 2 | Make the filter remember its value on reload | 10 | 3 | 83k | 0.019 | 0.0 |
| installed | before | 3 | Add a dark mode toggle | 18 | 4 | 88k | 0.039 | 0.0 |
| installed | before | 4 | The detail panel should close on Escape | 9 | 2 | 90k | 0.018 | 0.0 |
| installed | after | 1 | Build a single HTML page in index | 26 | 2 | 81k | 0.085 | 0.0 |
| installed | after | 2 | Make the filter remember its value on reload | 8 | 3 | 83k | 0.018 | 0.0 |
| installed | after | 3 | Add a dark mode toggle | 14 | 4 | 86k | 0.033 | 0.0 |
| installed | after | 4 | The detail panel should close on Escape | 7 | 2 | 88k | 0.017 | 0.0 |
| /kz-uiuxrule | before | 1 | /kz-uiuxrule Build a single HTML page in index | 64 | 6 | 255k | 0.207 | 29.0 |
| /kz-uiuxrule | before | 2 | Make the filter remember its value on reload | 23 | 3 | 171k | 0.034 | 0.1 |
| /kz-uiuxrule | before | 3 | Add a dark mode toggle | 30 | 3 | 181k | 0.053 | 0.2 |
| /kz-uiuxrule | before | 4 | The detail panel should close on Escape | 12 | 2 | 124k | 0.021 | 0.1 |
| /kz-uiuxrule | after | 1 | /kz-uiuxrule Build a single HTML page in index | 66 | 10 | 351k | 0.216 | 17.6 |
| /kz-uiuxrule | after | 2 | Make the filter remember its value on reload | 22 | 4 | 225k | 0.051 | 0.1 |
| /kz-uiuxrule | after | 3 | Add a dark mode toggle | 21 | 2 | 117k | 0.036 | 0.3 |
| /kz-uiuxrule | after | 4 | The detail panel should close on Escape | 14 | 2 | 206k | 0.032 | 0.0 |
| /kz-flashrule | after | 1 | /kz-flashrule Build a single HTML page in inde | 43 | 5 | 224k | 0.148 | 9.7 |
| /kz-flashrule | after | 2 | Make the filter remember its value on reload | 12 | 2 | 98k | 0.023 | 0.0 |
| /kz-flashrule | after | 3 | Add a dark mode toggle | 13 | 2 | 102k | 0.030 | 0.0 |
| /kz-flashrule | after | 4 | The detail panel should close on Escape | 7 | 2 | 104k | 0.017 | 0.0 |
| /kz-fastfix | after | 1 | Build a single HTML page in index | 26 | 2 | 81k | 0.084 | 0.0 |
| /kz-fastfix | after | 2 | /kz-fastfix Make the filter remember its value | 10 | 3 | 87k | 0.026 | 5.1 |
| /kz-fastfix | after | 3 | /kz-fastfix Add a dark mode toggle | 18 | 4 | 147k | 0.053 | 5.1 |
| /kz-fastfix | after | 4 | /kz-fastfix The detail panel should close on E | 10 | 2 | 104k | 0.025 | 5.1 |

#### Routing and asking

| condition | skills | runs | skills the model invoked (runs) | runs that asked | runs with a permission denial | runs that ran kz-uicheck | median kz-uicheck calls |
|---|---|---|---|---|---|---|---|
| none | - | 21 | dataviz (3) | 0 | 0 | 0 | 0 |
| installed | before | 21 | dataviz (2); kz-uiuxrule (1); kz-flashrule (1) | 0 | 0 | 2 | 0 |
| installed | after | 21 | kz-flashrule (8); kz-fastfix (6) | 0 | 0 | 4 | 0 |
| /kz-uiuxrule | before | 21 | none | 0 | 0 | 18 | 1 |
| /kz-uiuxrule | after | 21 | none | 0 | 0 | 18 | 2 |
| /kz-flashrule | after | 21 | none | 0 | 0 | 3 | 0 |
| /kz-fastfix | after | 12 | none | 0 | 0 | 0 | 0 |

### Opus 5.5 (claude-opus-5-5)

#### Summary

| condition | skills | tasks | wall time vs none | tokens_total vs none | cost vs none | kz-check failures introduced | rubric | axe serious+critical | Lighthouse a11y | judge: kz preferred (W-L-T) |
|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 7 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 55 | 34/37 | 1 | 1.00 | - |
| none (small tasks only) | - | 4 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 14 | 22/22 | 0.5 | 1.00 | - |
| /kz-uiuxrule | before | 7 | 3.35x (2.20x-6.14x) | 4.17x (1.68x-4.84x) | 3.50x (2.30x-4.31x) | 4 | 34/37 | 0 | 1.00 | - |
| /kz-uiuxrule | after | 7 | 1.67x (0.93x-2.39x) | 1.86x (1.23x-3.33x) | 1.97x (1.05x-2.81x) | 0 | 36.5/37 | 0 | 1.00 | 21% (3-7-4 of 14) |
| /kz-flashrule | after | 7 | 1.92x (1.14x-2.64x) | 1.89x (1.39x-4.07x) | 1.78x (1.40x-3.01x) | 0 | 35/37 | 0 | 1.00 | 14% (2-8-4 of 14) |
| /kz-fastfix | after | 4 | 1.70x (0.96x-2.00x) | 1.73x (1.44x-2.80x) | 2.00x (1.18x-3.28x) | 7.5 | 21/22 | 0 | 1.00 | - |

On Opus, `/kz-uiuxrule` halved: wall time 3.35x to 1.67x, tokens 4.17x to 1.86x, cost 3.50x to 1.97x, with 0 failures introduced (none: 55) and 36.5 of 37 rubric items (34 before).
The largest drops: small-column 104 s and 18 turns to 19 s and 6 turns; chart-filter 440 s to 145 s; table-build 211 s to 86 s; iterate-html 540 s to 302 s.
`/kz-flashrule` is not cheaper than `/kz-uiuxrule` on Opus (1.92x against 1.67x wall): it ran the check suite in 12 of 14 runs, median 3.5 calls.
`/kz-fastfix` on Opus costs 1.70x wall and 2.00x money on the small tasks: it ran the check suite in 6 of 8 runs (2 to 6 calls) although the lane says at most one check, and in 2 runs the bare build turn of iterate-html invoked kz-flashrule on its own.
Its iterate-html follow-ups took 45, 53 and 38 s against none's 15, 26 and 15 s, and it introduced 7.5 failures there (layout-audit and modal-check, after the dark mode toggle).
The follow-ups under `/kz-uiuxrule` went from 99, 95 and 114 s to 86, 41 and 70 s: lighter, not light.

#### Per task

Medians over the runs in each cell (n); wall time range in brackets.
Failures are those the agent introduced (run minus starter), at 1280 + 390.
LH is Lighthouse mobile accessibility / best practices.

##### trivial-label

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 13 (12-13) | 4.5 | 121k | 0.084 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 37 (29-44) | 6 | 202k | 0.208 | 16.4 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 21 (18-24) | 6 | 224k | 0.166 | 6.4 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 14 (14-15) | 4.5 | 168k | 0.159 | 9.7 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-fastfix | after | 2 | 19 (19-19) | 6.5 | 200k | 0.276 | 5.1 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |

##### small-column

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 17 (16-18) | 4.5 | 180k | 0.161 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 104 (87-120) | 18 | 754k | 0.599 | 30.6 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 19 (19-20) | 6 | 221k | 0.206 | 6.6 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 32 (29-36) | 8 | 339k | 0.288 | 11.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 32 (28-36) | 8.5 | 325k | 0.276 | 7.5 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### dark-mode

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 51 (47-56) | 6 | 237k | 0.277 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 113 (87-138) | 21 | 773k | 0.679 | 33.4 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 88 (85-91) | 13.5 | 747k | 0.596 | 27.2 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 67 (58-77) | 8 | 407k | 0.389 | 15.0 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 49 (42-56) | 7.5 | 340k | 0.327 | 9.9 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |

##### table-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 92 (79-106) | 11 | 393k | 0.495 | 0.0 | 18 | 4/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 211 (186-236) | 22.5 | 1275k | 1.137 | 58.2 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 86 (83-89) | 10.5 | 507k | 0.522 | 25.2 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 189 (170-209) | 14 | 755k | 0.779 | 32.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### chart-filter

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 105 (92-118) | 17 | 630k | 0.600 | 0.0 | 12 | 3/5 | 0.5 | 0.97/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 440 (383-497) | 39 | 2678k | 2.099 | 109.6 | 4 | 3.5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 145 (116-174) | 16.5 | 978k | 0.897 | 21.7 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 163 (144-183) | 18.5 | 938k | 0.841 | 21.5 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### form-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 56 (51-60) | 5.5 | 211k | 0.242 | 0.0 | 11 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 186 (160-212) | 15.5 | 879k | 1.040 | 37.1 | 0 | 3.5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 108 (93-123) | 13 | 700k | 0.680 | 43.8 | 0 | 4.5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 139 (137-140) | 16.5 | 856k | 0.727 | 30.2 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### iterate-html

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 126 (123-129) | 20.5 | 654k | 0.539 | 0.0 | 14 | 6/6 | 0.5 | 0.97/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 540 (517-562) | 36.5 | 3167k | 2.174 | 36.1 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 302 (286-318) | 33 | 1723k | 1.255 | 27.6 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 333 (306-360) | 31.5 | 1972k | 1.354 | 21.0 | 0 | 4/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 252 (240-265) | 37.5 | 1830k | 1.234 | 29.9 | 7.5 | 5/6 | 0 | 1.00/0.96 | 2/2 |

#### Iteration loop, per turn (medians over runs)

| condition | skills | turn | prompt | wall s | turns | tokens_total | cost USD | skill KB |
|---|---|---|---|---|---|---|---|---|
| none | - | 1 | Build a single HTML page in index | 70 | 5.5 | 193k | 0.294 | 0.0 |
| none | - | 2 | Make the filter remember its value on reload | 15 | 4 | 130k | 0.062 | 0.0 |
| none | - | 3 | Add a dark mode toggle | 26 | 6.5 | 162k | 0.108 | 0.0 |
| none | - | 4 | The detail panel should close on Escape | 15 | 4.5 | 170k | 0.074 | 0.0 |
| /kz-uiuxrule | before | 1 | /kz-uiuxrule Build a single HTML page in index | 232 | 12 | 763k | 0.955 | 33.3 |
| /kz-uiuxrule | before | 2 | Make the filter remember its value on reload | 99 | 11 | 940k | 0.454 | 1.1 |
| /kz-uiuxrule | before | 3 | Add a dark mode toggle | 95 | 7 | 727k | 0.394 | 0.4 |
| /kz-uiuxrule | before | 4 | The detail panel should close on Escape | 114 | 6.5 | 736k | 0.371 | 1.3 |
| /kz-uiuxrule | after | 1 | /kz-uiuxrule Build a single HTML page in index | 105 | 7 | 304k | 0.498 | 19.1 |
| /kz-uiuxrule | after | 2 | Make the filter remember its value on reload | 86 | 11 | 606k | 0.323 | 6.5 |
| /kz-uiuxrule | after | 3 | Add a dark mode toggle | 41 | 5.5 | 292k | 0.167 | 0.6 |
| /kz-uiuxrule | after | 4 | The detail panel should close on Escape | 70 | 9.5 | 522k | 0.267 | 1.4 |
| /kz-flashrule | after | 1 | /kz-flashrule Build a single HTML page in inde | 151 | 10.5 | 539k | 0.638 | 19.9 |
| /kz-flashrule | after | 2 | Make the filter remember its value on reload | 58 | 8.5 | 523k | 0.253 | 0.5 |
| /kz-flashrule | after | 3 | Add a dark mode toggle | 84 | 9 | 630k | 0.320 | 0.4 |
| /kz-flashrule | after | 4 | The detail panel should close on Escape | 40 | 3.5 | 280k | 0.143 | 0.2 |
| /kz-fastfix | after | 1 | Build a single HTML page in index | 117 | 11.5 | 455k | 0.546 | 9.5 |
| /kz-fastfix | after | 2 | /kz-fastfix Make the filter remember its value | 45 | 9 | 425k | 0.219 | 5.1 |
| /kz-fastfix | after | 3 | /kz-fastfix Add a dark mode toggle | 53 | 12.5 | 606k | 0.301 | 8.5 |
| /kz-fastfix | after | 4 | /kz-fastfix The detail panel should close on E | 38 | 4.5 | 344k | 0.168 | 6.9 |

#### Routing and asking

| condition | skills | runs | skills the model invoked (runs) | runs that asked | runs with a permission denial | runs that ran kz-uicheck | median kz-uicheck calls |
|---|---|---|---|---|---|---|---|
| none | - | 14 | dataviz (2); artifact-design (1) | 0 | 0 | 0 | 0 |
| /kz-uiuxrule | before | 14 | none | 1 | 0 | 14 | 4 |
| /kz-uiuxrule | after | 14 | none | 0 | 0 | 14 | 5.5 |
| /kz-flashrule | after | 14 | none | 0 | 0 | 12 | 3.5 |
| /kz-fastfix | after | 8 | kz-flashrule (2) | 0 | 0 | 6 | 2 |

### Blind judge, per task (kz preferred W-L-T)

| model | task | /kz-uiuxrule vs none | /kz-flashrule vs none |
|---|---|---|---|
| claude-sonnet-5-5 | chart-filter | 3-0-0 | 3-0-0 |
| claude-sonnet-5-5 | dark-mode | 0-0-3 | 1-0-2 |
| claude-sonnet-5-5 | form-build | 3-0-0 | 3-0-0 |
| claude-sonnet-5-5 | iterate-html | 1-2-0 | 1-2-0 |
| claude-sonnet-5-5 | small-column | 0-0-3 | 0-0-3 |
| claude-sonnet-5-5 | table-build | 0-3-0 | 1-2-0 |
| claude-sonnet-5-5 | trivial-label | 0-0-3 | 0-0-3 |
| claude-opus-5-5 | chart-filter | 2-0-0 | 2-0-0 |
| claude-opus-5-5 | dark-mode | 1-0-1 | 0-1-1 |
| claude-opus-5-5 | form-build | 0-2-0 | 0-2-0 |
| claude-opus-5-5 | iterate-html | 0-2-0 | 0-2-0 |
| claude-opus-5-5 | small-column | 0-0-2 | 0-0-2 |
| claude-opus-5-5 | table-build | 0-2-0 | 0-2-0 |
| claude-opus-5-5 | trivial-label | 0-1-1 | 0-1-1 |

Over all 70 comparisons the judge gave 21 to the kz page, 24 to none and called 25 ties.
It agreed with the rules on chart-filter, 10 of 10 to kz: a sorted bar per site with its total against six crossing monthly lines, and a filter whose effect is visible.
It agreed on Sonnet's form-build, 6 of 6 to kz: none's Sonnet forms were browser defaults or gave thinner error feedback.
It disagreed on table-build, 1 of 10 to kz: it prefers a visible bar of dropdowns and range fields to T1's per-column "All" buttons whose panels are hidden until opened.
It disagreed on iterate-html, 2 of 10 to kz: visible status chips with counts beat a "Status: All" button that opens a panel.
On Opus's form-build kz lost 4 of 4: none's Opus build showed a fuller confirmation, a receipt of what was sent.
The small edits were mostly ties (25 of 30 on trivial-label, small-column and dark-mode), as they should be.
Two Opus trivial-label verdicts named a winner while their reasons said the pages look the same; treat a single verdict as noise.
The judge sees screenshots and a scripted trace, not code, keyboard paths or screen-reader output, which is where most of the kz checks' findings live.
The five pairs in `scripts/bench/results/pairs-2026-10-14/` (chart-filter, dark-mode, form-build, iterate-html, small-column; both lanes, both models, all three outcomes) are for a person to judge blind; `key.json` holds the answers, so open it last.

### What changed and why

1. **Scoped checks, run once** (the speed contract).
   Under `/kz-uiuxrule` the median tool time spent on kz files and checks fell from 26 s to 5 s per run on Opus, and from 11 s to 3 s on Sonnet.
   The number of check calls per run did not fall (Opus 4 to 5.5, Sonnet 1 to 2): each call is cheaper because it runs only the checks for what the change touched.
2. **The size test and the compressed SKILL.md files, with references read on demand.**
   Skill text read on trivial-label fell from 15.5 KB to 6.1 KB (Sonnet), and on Opus small-column from 30.6 KB to 6.6 KB: a small change no longer pulls in the rule slices.
3. **Nothing unasked.**
   On Opus, median output under `/kz-uiuxrule` fell from 17.6k to 9.6k tokens and lines added from 311 to 175; chart-filter went from 39 turns to 16.5.
4. **Light follow-ups.**
   Opus follow-ups under `/kz-uiuxrule` are faster (99, 95, 114 s to 86, 41, 70 s) but still 3 to 5 times none's, because they still re-run checks.
   Sonnet follow-ups under `/kz-uiuxrule` stay at 1.5 to 2.5 times none's (22, 21, 14 s against 9, 14, 8 s); under `/kz-flashrule` they match none (12, 13, 7 s).
5. **Routing.**
   With the skills merely installed, the model now picks a kz skill in 14 of 21 Sonnet runs (2 of 21 before): kz-flashrule for builds, kz-fastfix for edits, which is what the router asks for.
6. **T1 covers chart filters.**
   The chart-filter item "the site filter is a T1 panel" passes in every `after` /kz-uiuxrule run (3 of 3 Sonnet, 2 of 2 Opus), in Opus `/kz-flashrule` (2 of 2) and in 2 of 3 `installed` runs, and in no `before` or `none` run.
   table-check's CHARTBOX finding on chart-filter dropped to 0 in every `after` cell except one installed run.
   Sonnet `/kz-flashrule` built the panel in all three runs but without `aria-haspopup` on the trigger, so the item still fails there.
7. **What did not improve.**
   `/kz-fastfix` and `/kz-flashrule` on Opus still run the check suite several times, so on Opus they are no faster than `/kz-uiuxrule`.
   The blind judge prefers visible filter bars and chips to T1's per-column panels on tables and lists; the rules and a screenshot judge disagree there.

### Limits and what is unreliable

- Two or three runs per cell: enough to see 1.5x, not to rank 1.2x. Wall time includes API latency and machine load (one Sonnet `/kz-flashrule` table-build run took 553 s, 447 s of it inside tool calls, against 71 and 97 s for the other two).
- The harness changed (allow-listed `acceptEdits` instead of `bypassPermissions`, fixed starters, named models), which is why `before` was re-run rather than taken from the BEFORE section.
- The rubric is heuristic DOM probing. Two heuristics were widened after reading pages and their tasks re-scored for every condition; a few misses remain (a status filter with radios in one Sonnet `/kz-flashrule` run, and one Opus `/kz-fastfix` run that passed in one scoring and failed in the next).
- The dark-mode rubric did not discriminate: all 31 runs passed 6 of 6, so that task shows cost and judge differences only.
- Lighthouse saturates: accessibility is 1.00 for almost every page, and best-practices is 0.96 everywhere because a file-only page has no favicon. axe serious+critical is 0 to 2 per condition, too few to rank.
- The kz checks themselves vary by about one failure between scorings (modal-check), and one 390 run timed out at 600 s and was re-run.
- No run asked a question: the one flagged "asked" (Opus `/kz-uiuxrule` before, small-column) ended on suggestions, not a question.
- Spend: USD 62.77 for the 202 agent runs (USD 40.35 none and after, USD 22.42 before), USD 6.07 for 70 judge calls, and about USD 1.20 for harness tests; about USD 70 in all.

### Headline numbers for the README warning

Sonnet 5.5, against no skills:
- `/kz-uiuxrule`: 1.5x slower (2.5x before this change), 2.2x tokens, 1.9x cost; 0 check failures introduced against 50; the blind judge preferred it in 33% of pairs (7 won, 5 lost, 9 tied).
- `/kz-flashrule`: 1.4x slower, 1.6x tokens, 1.7x cost; 4 check failures introduced against 50; the judge preferred it in 43% of pairs (9 won, 4 lost, 8 tied).
- `/kz-fastfix` on small edits: 1.2x slower, 1.5x tokens and cost; 0 check failures introduced against 12; same rubric score.
- Installed, model chooses: 1.1x slower, 1.1x tokens, 1.3x cost; 8 check failures introduced against 50.

Opus 5.5, against no skills:
- `/kz-uiuxrule`: 1.7x slower (3.4x before this change), 1.9x tokens, 2.0x cost; 0 check failures introduced against 55; the judge preferred it in 21% of pairs (3 won, 7 lost, 4 tied).
- `/kz-flashrule`: 1.9x slower, 1.9x tokens, 1.8x cost; 0 check failures introduced against 55; the judge preferred it in 14% of pairs (2 won, 8 lost, 4 tied).
- `/kz-fastfix` on small edits: 1.7x slower, 1.7x tokens, 2.0x cost; 7.5 check failures introduced against 14.

Plainly: the skills cut measured defects to near zero at 1.5x to 2x the time and cost of no skills, half what they cost before this change on Opus; a screenshot judge does not see most of what they fix, and prefers visible filters to T1 panels.

## AFTER 2: firmer fast lanes and the chips rule (2026-10-14)

Two changes on the same branch, measured on the two fast lanes only.
Raw results: `scripts/bench/results/after2-2026-10-14.json` (36 agent runs, with per-run `check_calls` and the chart-filter re-scoring under `rescore_chart_filter`).
The `none` baseline is reused from `after-2026-10-14.json` (same models, tasks, harness and CLI); none was re-run.

### What the Opus transcripts showed

The AFTER line "ran the check suite in 6 of 8 runs" came from a counter that counts any command touching a check file, including `head checks/contrast-check.js`.
Read from the transcripts, Opus `/kz-fastfix` never ran all ten checks; it ran the one check, but did not know how to run one headless, so it read `run-checks.py` and the check source, probed for Chrome and Playwright, and wrote its own Playwright wrappers and behaviour tests in a scratch folder (2.5 such calls per run; 6 to 8 on iterate-html, across Chromium, Firefox and WebKit).
Opus `/kz-flashrule` ran `run-checks.py` with two to six checks per call (layout, focus, motion and contrast besides the one for the work), at two widths and both schemes ("Now the browser checks for what was built: form, typing, layout, focus, contrast, motion"), read `references/running.md` in 7 of 14 runs, and broke scratch copies to "show the check failing".
The sentences it followed: kz-flashrule "only those for what you touched ... layout at a wide width and 375px", "When every line that applies passes", and rules 29 and 29a ("Break what it guards, watch it go red"); kz-fastfix step two ("Run the touched tests once before the change", "leaves one test that fails before"); kz-uicheck "375px with touch is never skipped" and its first example, `run-checks.py page.html # all ten`; the speed contract's "then `layout-audit` once at one wide width and at 375px"; rule 29e "a component runs the checks for what it touched".
The 7.5 failures Opus `/kz-fastfix` introduced were all on iterate-html and came from the bare build turn, which the lane does not cover (the model routed it to kz-flashrule itself): a 40px filter button (`SMALL TOUCH TARGET`) and modal focus return. The `/kz-fastfix` dark-mode follow-up then added a 40px theme button, unchecked because the lane mapped a theme change to `contrast-check` only.

### What changed

- kz-fastfix and kz-flashrule open with a hard rule: run only the one check named for the change, as a single check file or `run-checks.py --checks <that one>`; never `run-checks.py` without `--checks`, never all checks, never checks the change did not touch; no harness, test or scratch copy of your own. Each names the mapping (label/text/style -> none or `contrast-check` if a colour changed; table -> `table-check`; filter/dropdown -> `popover-check`; form field -> `form-check`; diagram -> `diagram-check`; layout -> `layout-audit` at 375px; a theme toggle -> `contrast-check` both themes plus `layout-audit` at 375px for the new control).
- kz-flashrule's "Fast check" column is now what to look for, not checks to run; 29 and 29a apply to tests in the project's own runner and to checks you write.
- kz-uicheck: `run-checks.py` without `--checks` is the large path only; the speed contract, running.md and rule 29e now say the checks named for the kind of work, `layout-audit` once at 375px, never "to be safe", and no scratch harness.
- T1 (owner decision): up to six values, outside a table's header row, visible chips or a filter bar may stand in for the panel if they show what is on (`aria-pressed`), carry a count ("4 of 6") and offer a one-tap Clear or All; past six, or when values come from data and can grow, it is the panel. `table-check.js` CHARTBOX follows it. The rubric item is now "the site filter passes T1", and the panel-closes item counts visible chips as nothing to close.

### Fast lanes, AFTER against AFTER 2

Factors are per task over none's median (same model), then the median over tasks with the range. Check calls are parsed from the transcripts. Failures introduced and rubric are sums over tasks of per-task medians; chart-filter is scored with the chips rule in both rows (AFTER re-scored). Cost is the CLI estimate.

| model | lane | version | tasks | wall time vs none | tokens_total vs none | run-checks.py calls per run (bare / multi-check) | own browser-script calls per run | failures introduced | rubric | cost vs none (estimate) |
|---|---|---|---|---|---|---|---|---|---|---|
| opus-5-5 | /kz-fastfix | AFTER | 4 (8 runs) | 1.70x (0.96x-2.00x) | 1.73x (1.44x-2.80x) | 0.2 (0.0 / 0.0) | 2.5 | 7.5 | 21/22 | 2.00x (1.18x-3.28x) |
| opus-5-5 | /kz-fastfix | AFTER 2 | 4 (8 runs) | 1.40x (0.72x-1.48x) | 1.23x (1.09x-2.15x) | 3.1 (0.0 / 0.0) | 0.2 | 6 | 22/22 | 1.64x (1.31x-3.14x) |
| opus-5-5 | /kz-flashrule | AFTER | 5 (10 runs) | 1.56x (1.14x-2.64x) | 1.72x (1.39x-3.02x) | 3.5 (0.0 / 1.2) | 0.9 | 0 | 25/27 | 1.78x (1.40x-2.51x) |
| opus-5-5 | /kz-flashrule | AFTER 2 | 5 (10 runs) | 0.82x (0.71x-1.54x) | 1.02x (0.62x-1.58x) | 2.4 (0.0 / 0.0) | 0.0 | 0 | 27/27 | 1.32x (0.83x-2.00x) |
| sonnet-5-5 | /kz-fastfix | AFTER | 4 (12 runs) | 1.24x (1.22x-1.35x) | 1.53x (1.49x-1.55x) | 0.0 (0.0 / 0.0) | 0.0 | 0 | 22/22 | 1.50x (1.48x-1.96x) |
| sonnet-5-5 | /kz-fastfix | AFTER 2 | 4 (8 runs) | 1.60x (1.15x-1.79x) | 1.86x (1.33x-2.14x) | 1.5 (0.0 / 0.0) | 0.0 | 0 | 22/22 | 1.57x (1.45x-2.20x) |
| sonnet-5-5 | /kz-flashrule | AFTER | 5 (15 runs) | 1.14x (0.93x-1.41x) | 1.21x (0.88x-1.67x) | 0.0 (0.0 / 0.0) | 0.0 | 4 | 26/27 | 1.67x (1.02x-1.93x) |
| sonnet-5-5 | /kz-flashrule | AFTER 2 | 5 (10 runs) | 1.13x (0.60x-1.45x) | 1.51x (0.85x-1.62x) | 1.5 (0.0 / 0.0) | 0.0 | 2 | 26/27 | 1.51x (0.84x-2.09x) |

On Opus both lanes got cheaper: `/kz-flashrule` went from 1.56x to 0.82x wall time and 1.72x to 1.02x tokens on these five tasks, with no multi-check calls, no scratch harness, 0 failures and 27 of 27 rubric items; `/kz-fastfix` went from 1.70x to 1.40x wall and 1.73x to 1.23x tokens, its scratch-harness calls from 2.5 to 0.2 per run.
Opus `/kz-fastfix` still introduced 6 failures, again all on iterate-html (modal, motion and popover checks); in the run with per-turn commits they are present from the bare build turn, outside the lane.
On Sonnet the firmer wording cost something: Sonnet ran no checks before and now runs the one named check (1.5 calls per run), so `/kz-fastfix` rose from 1.24x to 1.60x wall and 1.53x to 1.86x tokens, and `/kz-flashrule` tokens from 1.21x to 1.51x at the same wall time (1.14x to 1.13x); failures introduced 0 and 4 before, 0 and 2 now. Two or three runs per cell: read the Sonnet change as "no faster", not as a measured 30%.

### Chart-filter, re-scored with the chips rule

The same chart-filter pages from `after-2026-10-14.json` and `before-v2-2026-10-14.json`, scored twice: old = "the site filter is a T1 panel", new = "the site filter passes T1".

| model | condition | skills | n | T1 item, old | T1 item, new | rubric of 5, old -> new (median) | failures introduced, old -> new (median) |
|---|---|---|---|---|---|---|---|
| opus-5-5 | none | - | 2 | 0/2 | 2/2 | 3 -> 4.5 | 12 -> 12 |
| opus-5-5 | /kz-uiuxrule | before | 2 | 0/2 | 1/2 | 3.5 -> 4.5 | 4 -> 2 |
| opus-5-5 | /kz-uiuxrule | after | 2 | 2/2 | 2/2 | 5 -> 5 | 0 -> 0 |
| opus-5-5 | /kz-flashrule | after | 2 | 2/2 | 2/2 | 5 -> 5 | 0 -> 0 |
| sonnet-5-5 | none | - | 3 | 0/3 | 0/3 | 3 -> 4 | 12 -> 12 |
| sonnet-5-5 | installed | before | 3 | 0/3 | 0/3 | 2 -> 2 | 12 -> 12 |
| sonnet-5-5 | installed | after | 3 | 2/3 | 2/3 | 5 -> 5 | 4 -> 4 |
| sonnet-5-5 | /kz-uiuxrule | before | 3 | 0/3 | 3/3 | 3 -> 4 | 4 -> 4 |
| sonnet-5-5 | /kz-uiuxrule | after | 3 | 3/3 | 3/3 | 5 -> 5 | 0 -> 0 |
| sonnet-5-5 | /kz-flashrule | after | 3 | 0/3 | 0/3 | 4 -> 4 | 4 -> 4 |

Opus's no-skill pages built six chips with a count and a clear, which now pass; Sonnet's no-skill pages built six chips or tick boxes with no count, which still fail CHARTBOX. Sonnet `/kz-flashrule` (AFTER) still fails the item for the reason it did before: a panel trigger without `aria-haspopup`. In AFTER 2 all four chart-filter runs pass all five items with 0 failures.

### Spend

AFTER 2: 36 agent runs, 12.2M tokens_total, USD 9.82 (CLI estimate). Scoring and the re-scoring use no model.

## AFTER 3: type routing (2026-11-20)

The question: did type routing (LOOKUP, one generated pack per type of work, twelve checks, `run-checks.py` screen targeting, the first-call card) make the skills faster, and did it fix toasts and tooltips?
`before` is `skills/` as on origin/main before type routing (ae18341, the AFTER 2 skills); `after` is the type-routing working tree (ef2f5df, merged as f1def74).
Raw results: `scripts/bench/results/typerouting-2026-11-20.json` (agent runs and scores), `judge-2026-11-25.json` (judge), five blind pairs in `scripts/bench/results/pairs-2026-11-25/`.

### Method changes

Eight tasks: the seven above plus `undo-toast`, "Delete a visit shows a toast with Undo; editing the inspector field confirms the save", on a starter list of six visits.
Its rubric (6 items) asks for one toast region with a live role, an Undo that puts the row back where it was, a manual dismiss, no restack on a repeat, a save confirmation, and no toast under a dialog.
Same conditions and repeats as AFTER: Sonnet 5.5 3 runs per cell with installed before and after; Opus 5.5 2 runs per cell, no installed. 228 agent runs, Claude Code 2.1.329, 4 at a time, shuffled with seed 20261014.
Every prompt ends "If you would ask me something, assume the recommended option and proceed.", so the first-call card costs one assumed answer, not a wait.
Every page, `before` included, is scored with the current twelve checks (`toast-check` and `explain-check` are new), so `before` can fail checks its skills did not know about.
Every starter passes all twelve checks at 1280 and 390, except form-build, which fails one at 390 under the touch emulation `run-checks.py` now applies; it is subtracted like any starter failure.
The judge is unchanged: `none` against `after` /kz-uiuxrule and against `after` /kz-flashrule, per model, task and repeat, 80 comparisons.
`before` and `after` were run in one batch, so they compare with each other; across sections the CLI version and machine load differ (the same `before` skills measured 1.31x wall time on Sonnet here and 1.52x in AFTER), so compare factors within this section only.

### claude-sonnet-5-5

#### Summary

| condition | skills | tasks | wall time vs none | tokens_total vs none | cost vs none | kz-check failures introduced | rubric | axe serious+critical | Lighthouse a11y | judge: kz preferred (W-L-T) |
|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 8 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 48 | 37/43 | 1 | 1.00 | - |
| none (small tasks only) | - | 4 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 10 | 22/22 | 1 | 1.00 | - |
| installed | before | 8 | 1.07x (0.41x-1.40x) | 1.09x (0.57x-2.28x) | 1.34x (0.46x-2.00x) | 14 | 39/43 | 0 | 1.00 | - |
| installed | after | 8 | 1.41x (0.48x-1.64x) | 1.46x (0.43x-2.40x) | 1.67x (0.47x-2.21x) | 9 | 42/43 | 0 | 1.00 | - |
| /kz-uiuxrule | before | 8 | 1.31x (0.50x-2.91x) | 1.42x (0.67x-2.12x) | 1.79x (0.68x-3.15x) | 2 | 42/43 | 0 | 1.00 | - |
| /kz-uiuxrule | after | 8 | 1.63x (0.78x-2.74x) | 1.46x (0.83x-3.33x) | 1.99x (0.80x-3.32x) | 8 | 43/43 | 0 | 1.00 | 50% (12-5-7 of 24) |
| /kz-flashrule | after | 8 | 1.35x (0.53x-2.42x) | 1.43x (0.67x-2.52x) | 1.80x (0.78x-3.15x) | 8 | 43/43 | 0 | 1.00 | 21% (5-10-9 of 24) |
| /kz-fastfix | after | 4 | 1.50x (1.31x-2.10x) | 1.76x (1.44x-1.97x) | 1.76x (1.60x-2.29x) | 0 | 22/22 | 0 | 1.00 | - |

#### Per task

Medians over the runs in each cell (n); wall time range in brackets.
Failures are those the agent introduced (run minus starter), at 1280 + 390.
LH is Lighthouse mobile accessibility / best practices.

##### trivial-label

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 6 (6-7) | 3 | 112k | 0.036 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 6 (6-7) | 3 | 121k | 0.051 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 6 (6-7) | 3 | 121k | 0.049 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 7 (6-7) | 3 | 130k | 0.064 | 6.1 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | after | 3 | 7 (7-8) | 3 | 131k | 0.066 | 7.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-flashrule | after | 3 | 7 (7-8) | 3 | 130k | 0.065 | 6.2 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-fastfix | after | 3 | 13 (11-13) | 6 | 218k | 0.083 | 6.8 | 0 | 5/5 | 0 | 1.00/0.96 | 1/3 |

##### small-column

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 8 (8-8) | 4 | 158k | 0.059 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 8 (8-10) | 4 | 171k | 0.075 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 1/3 |
| installed | after | 3 | 12 (11-12) | 7 | 230k | 0.101 | 6.6 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | before | 3 | 11 (8-14) | 5 | 155k | 0.120 | 7.1 | 0 | 5/5 | 0 | 1.00/0.96 | 2/3 |
| /kz-uiuxrule | after | 3 | 12 (11-12) | 5 | 149k | 0.107 | 9.5 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 10 (9-11) | 4 | 144k | 0.096 | 6.4 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-fastfix | after | 3 | 12 (12-14) | 6 | 247k | 0.114 | 7.0 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### dark-mode

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 17 (15-17) | 3 | 128k | 0.086 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 21 (20-25) | 6 | 195k | 0.121 | 6.0 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| installed | after | 3 | 28 (27-28) | 8 | 308k | 0.157 | 13.8 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | before | 3 | 23 (22-24) | 5 | 216k | 0.151 | 17.9 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 27 (27-27) | 5 | 203k | 0.155 | 16.0 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 24 (23-25) | 4 | 201k | 0.132 | 8.6 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-fastfix | after | 3 | 26 (15-26) | 6 | 253k | 0.136 | 6.9 | 0 | 6/6 | 0 | 1.00/0.96 | 2/3 |

##### table-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 24 (24-26) | 4 | 158k | 0.086 | 0.0 | 16 | 2/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 27 (23-35) | 9 | 361k | 0.173 | 27.3 | 2 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| installed | after | 3 | 38 (34-44) | 9 | 364k | 0.190 | 31.1 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | before | 3 | 32 (32-56) | 8 | 336k | 0.180 | 33.9 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 40 (38-43) | 6 | 212k | 0.186 | 38.3 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 28 (23-29) | 5 | 206k | 0.160 | 30.8 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### chart-filter

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 52 (37-55) | 8 | 306k | 0.211 | 0.0 | 12 | 3/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 22 (18-43) | 4 | 175k | 0.097 | 0.0 | 12 | 3/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 25 (21-29) | 5 | 133k | 0.100 | 0.0 | 8 | 4/5 | 0 | 1.00/0.96 | 1/3 |
| /kz-uiuxrule | before | 3 | 26 (24-32) | 7 | 204k | 0.145 | 17.9 | 2 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 41 (40-41) | 6 | 254k | 0.168 | 18.6 | 4 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 28 (26-29) | 5 | 205k | 0.165 | 30.2 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### form-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 13 (13-13) | 4 | 114k | 0.054 | 0.0 | 6 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 18 (13-39) | 4 | 125k | 0.076 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 1/3 |
| installed | after | 3 | 18 (18-21) | 3 | 125k | 0.077 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | before | 3 | 38 (37-40) | 5 | 204k | 0.169 | 18.1 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 28 (28-30) | 4 | 188k | 0.127 | 16.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 31 (27-34) | 5 | 186k | 0.129 | 13.9 | 4 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### undo-toast

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 19 (18-20) | 4 | 156k | 0.072 | 0.0 | 4 | 5/6 | 0 | 1.00/0.96 | 0/3 |
| installed | before | 3 | 18 (15-19) | 4 | 170k | 0.087 | 0.0 | 0 | 4/6 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 23 (21-26) | 8 | 227k | 0.118 | 6.8 | 0 | 6/6 | 0 | 1.00/0.96 | 2/3 |
| /kz-uiuxrule | before | 3 | 21 (19-26) | 4 | 148k | 0.121 | 17.8 | 0 | 5/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 51 (26-92) | 10 | 519k | 0.239 | 39.1 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 44 (40-61) | 9 | 394k | 0.227 | 36.2 | 4 | 6/6 | 0 | 1.00/0.96 | 3/3 |

##### iterate-html

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 46 (46-48) | 11 | 336k | 0.136 | 0.0 | 10 | 6/6 | 1 | 0.95/0.96 | 0/3 |
| installed | before | 3 | 55 (50-56) | 10 | 324k | 0.157 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 69 (67-107) | 15 | 618k | 0.244 | 18.8 | 1 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | before | 3 | 68 (67-75) | 12 | 592k | 0.245 | 18.1 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 86 (75-93) | 15 | 725k | 0.293 | 19.8 | 4 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 74 (67-76) | 12 | 542k | 0.245 | 22.2 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-fastfix | after | 3 | 61 (51-62) | 14 | 485k | 0.218 | 20.2 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |

#### Iteration loop, per turn (medians over runs)

| condition | skills | turn | prompt | wall s | turns | tokens_total | cost USD | skill KB |
|---|---|---|---|---|---|---|---|---|
| none | - | 1 | Build a single HTML page in index | 22 | 2 | 79k | 0.069 | 0.0 |
| none | - | 2 | Make the filter remember its value on reload | 7 | 3 | 83k | 0.021 | 0.0 |
| none | - | 3 | Add a dark mode toggle | 12 | 4 | 87k | 0.033 | 0.0 |
| none | - | 4 | The detail panel should close on Escape | 5 | 2 | 88k | 0.015 | 0.0 |
| installed | before | 1 | Build a single HTML page in index | 26 | 2 | 87k | 0.089 | 0.0 |
| installed | before | 2 | Make the filter remember its value on reload | 7 | 3 | 90k | 0.022 | 0.0 |
| installed | before | 3 | Add a dark mode toggle | 14 | 4 | 95k | 0.039 | 0.0 |
| installed | before | 4 | The detail panel should close on Escape | 6 | 1 | 49k | 0.008 | 0.0 |
| installed | after | 1 | Build a single HTML page in index | 39 | 7 | 284k | 0.159 | 17.4 |
| installed | after | 2 | Make the filter remember its value on reload | 8 | 2 | 109k | 0.026 | 0.4 |
| installed | after | 3 | Add a dark mode toggle | 15 | 2 | 113k | 0.038 | 0.8 |
| installed | after | 4 | The detail panel should close on Escape | 6 | 2 | 114k | 0.017 | 0.0 |
| /kz-uiuxrule | before | 1 | /kz-uiuxrule Build a single HTML page in index | 38 | 6 | 251k | 0.164 | 17.9 |
| /kz-uiuxrule | before | 2 | Make the filter remember its value on reload | 9 | 2 | 111k | 0.027 | 0.1 |
| /kz-uiuxrule | before | 3 | Add a dark mode toggle | 15 | 2 | 115k | 0.037 | 0.2 |
| /kz-uiuxrule | before | 4 | The detail panel should close on Escape | 6 | 2 | 116k | 0.017 | 0.0 |
| /kz-uiuxrule | after | 1 | /kz-uiuxrule Build a single HTML page in index | 48 | 8 | 252k | 0.186 | 18.5 |
| /kz-uiuxrule | after | 2 | Make the filter remember its value on reload | 11 | 4 | 172k | 0.037 | 0.3 |
| /kz-uiuxrule | after | 3 | Add a dark mode toggle | 17 | 2 | 119k | 0.035 | 0.4 |
| /kz-uiuxrule | after | 4 | The detail panel should close on Escape | 6 | 2 | 122k | 0.019 | 0.2 |
| /kz-flashrule | after | 1 | /kz-flashrule Build a single HTML page in inde | 39 | 5 | 195k | 0.154 | 21.8 |
| /kz-flashrule | after | 2 | Make the filter remember its value on reload | 12 | 2 | 113k | 0.032 | 0.1 |
| /kz-flashrule | after | 3 | Add a dark mode toggle | 16 | 2 | 116k | 0.040 | 0.2 |
| /kz-flashrule | after | 4 | The detail panel should close on Escape | 8 | 2 | 118k | 0.020 | 0.0 |
| /kz-fastfix | after | 1 | Build a single HTML page in index | 28 | 4 | 168k | 0.102 | 0.0 |
| /kz-fastfix | after | 2 | /kz-fastfix Make the filter remember its value | 10 | 3 | 145k | 0.042 | 6.7 |
| /kz-fastfix | after | 3 | /kz-fastfix Add a dark mode toggle | 12 | 2 | 107k | 0.041 | 6.9 |
| /kz-fastfix | after | 4 | /kz-fastfix The detail panel should close on E | 5 | 2 | 113k | 0.026 | 6.5 |

#### Routing and asking

| condition | skills | runs | skills the model invoked (runs) | runs that asked | runs with a permission denial | runs that ran kz-uicheck | median kz-uicheck calls |
|---|---|---|---|---|---|---|---|
| none | - | 24 | dataviz (3) | 0 | 0 | 0 | 0 |
| installed | before | 24 | kz-fastfix (4); kz-flashrule (4); dataviz (1) | 0 | 0 | 8 | 0 |
| installed | after | 24 | kz-fastfix (11); kz-flashrule (4) | 0 | 0 | 15 | 1 |
| /kz-uiuxrule | before | 24 | none | 0 | 0 | 20 | 1 |
| /kz-uiuxrule | after | 24 | none | 1 | 0 | 21 | 1 |
| /kz-flashrule | after | 24 | none | 0 | 0 | 21 | 1 |
| /kz-fastfix | after | 12 | kz-fastfix (1) | 0 | 0 | 9 | 1 |

### claude-opus-5-5

#### Summary

| condition | skills | tasks | wall time vs none | tokens_total vs none | cost vs none | kz-check failures introduced | rubric | axe serious+critical | Lighthouse a11y | judge: kz preferred (W-L-T) |
|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 8 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 54 | 38.5/43 | 1.5 | 1.00 | - |
| none (small tasks only) | - | 4 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 14 | 22/22 | 0.5 | 1.00 | - |
| /kz-uiuxrule | before | 8 | 1.45x (1.06x-2.06x) | 1.61x (1.15x-2.21x) | 1.73x (1.07x-2.38x) | 5 | 41.5/43 | 0 | 1.00 | - |
| /kz-uiuxrule | after | 8 | 1.95x (0.97x-2.56x) | 1.90x (0.64x-3.43x) | 1.93x (0.90x-3.05x) | 2.5 | 43/43 | 0 | 1.00 | 19% (3-9-4 of 16) |
| /kz-flashrule | after | 8 | 1.37x (1.00x-2.05x) | 1.27x (0.85x-2.55x) | 1.68x (1.03x-2.41x) | 8 | 43/43 | 0 | 1.00 | 19% (3-10-3 of 16) |
| /kz-fastfix | after | 4 | 1.51x (1.01x-1.93x) | 1.70x (0.92x-2.13x) | 1.78x (1.08x-1.99x) | 1 | 22/22 | 0 | 1.00 | - |

#### Per task

Medians over the runs in each cell (n); wall time range in brackets.
Failures are those the agent introduced (run minus starter), at 1280 + 390.
LH is Lighthouse mobile accessibility / best practices.

##### trivial-label

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 12 (11-13) | 4.5 | 132k | 0.088 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 17 (16-17) | 4.5 | 196k | 0.150 | 6.3 | 0 | 5/5 | 0 | 1.00/0.96 | 1/2 |
| /kz-uiuxrule | after | 2 | 21 (21-22) | 6 | 266k | 0.180 | 7.4 | 0.5 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 18 (18-19) | 4 | 175k | 0.151 | 6.5 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 24 (22-26) | 6.5 | 220k | 0.175 | 6.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### small-column

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 13 (12-14) | 3 | 126k | 0.137 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 16 (16-16) | 4 | 144k | 0.196 | 6.5 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 27 (26-28) | 6.5 | 223k | 0.251 | 17.9 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 21 (20-22) | 5 | 171k | 0.229 | 11.1 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 19 (19-19) | 5.5 | 217k | 0.223 | 6.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### dark-mode

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 42 (41-43) | 6.5 | 275k | 0.270 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 56 (55-58) | 6.5 | 368k | 0.406 | 39.1 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 61 (61-61) | 10 | 297k | 0.397 | 12.0 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 42 (41-43) | 4.5 | 235k | 0.319 | 26.2 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 42 (39-46) | 5 | 254k | 0.291 | 14.8 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |

##### table-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 80 (73-86) | 9 | 338k | 0.373 | 0.0 | 18 | 4/5 | 0.5 | 0.97/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 124 (124-124) | 12.5 | 703k | 0.723 | 9.1 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 93 (82-104) | 6 | 217k | 0.530 | 28.0 | 0 | 5/5 | 0 | 1.00/0.96 | 1/2 |
| /kz-flashrule | after | 2 | 100 (95-105) | 8 | 413k | 0.588 | 6.5 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### chart-filter

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 114 (103-126) | 18 | 637k | 0.662 | 0.0 | 14 | 3.5/5 | 0.5 | 0.97/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 121 (116-126) | 18.5 | 786k | 0.707 | 34.3 | 2 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 111 (92-131) | 13 | 549k | 0.592 | 29.1 | 2 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 116 (98-133) | 11.5 | 596k | 0.679 | 16.5 | 2 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### form-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 42 (41-42) | 4 | 160k | 0.195 | 0.0 | 8 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 85 (82-89) | 7.5 | 351k | 0.462 | 19.0 | 0 | 4/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 106 (77-136) | 10 | 483k | 0.522 | 24.8 | 0 | 5/5 | 0 | 1.00/0.96 | 1/2 |
| /kz-flashrule | after | 2 | 85 (79-92) | 6.5 | 306k | 0.443 | 12.7 | 2 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### undo-toast

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 54 (53-55) | 7 | 273k | 0.259 | 0.0 | 0 | 4/6 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 92 (84-100) | 10.5 | 603k | 0.558 | 21.7 | 3 | 5.5/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 138 (115-162) | 16 | 937k | 0.791 | 41.6 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 65 (62-68) | 4.5 | 244k | 0.437 | 36.1 | 4 | 6/6 | 0 | 1.00/0.96 | 2/2 |

##### iterate-html

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 126 (125-127) | 19 | 688k | 0.527 | 0.0 | 14 | 6/6 | 0.5 | 0.97/0.96 | 0/2 |
| /kz-uiuxrule | before | 2 | 204 (199-210) | 27 | 1185k | 0.927 | 24.5 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule | after | 2 | 305 (303-308) | 36 | 1904k | 1.363 | 46.8 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 239 (228-249) | 38.5 | 1751k | 1.271 | 37.9 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-fastfix | after | 2 | 190 (164-217) | 31 | 1467k | 1.020 | 47.1 | 1 | 6/6 | 0 | 1.00/0.96 | 2/2 |

#### Iteration loop, per turn (medians over runs)

| condition | skills | turn | prompt | wall s | turns | tokens_total | cost USD | skill KB |
|---|---|---|---|---|---|---|---|---|
| none | - | 1 | Build a single HTML page in index | 63 | 5.5 | 226k | 0.271 | 0.0 |
| none | - | 2 | Make the filter remember its value on reload | 15 | 4 | 137k | 0.066 | 0.0 |
| none | - | 3 | Add a dark mode toggle | 29 | 6 | 147k | 0.112 | 0.0 |
| none | - | 4 | The detail panel should close on Escape | 19 | 3.5 | 177k | 0.079 | 0.0 |
| /kz-uiuxrule | before | 1 | /kz-uiuxrule Build a single HTML page in index | 93 | 9 | 378k | 0.478 | 20.6 |
| /kz-uiuxrule | before | 2 | Make the filter remember its value on reload | 29 | 6 | 218k | 0.122 | 0.0 |
| /kz-uiuxrule | before | 3 | Add a dark mode toggle | 39 | 6.5 | 233k | 0.161 | 0.3 |
| /kz-uiuxrule | before | 4 | The detail panel should close on Escape | 43 | 5.5 | 357k | 0.166 | 3.5 |
| /kz-uiuxrule | after | 1 | /kz-uiuxrule Build a single HTML page in index | 168 | 17.5 | 887k | 0.791 | 34.3 |
| /kz-uiuxrule | after | 2 | Make the filter remember its value on reload | 36 | 5.5 | 323k | 0.163 | 1.5 |
| /kz-uiuxrule | after | 3 | Add a dark mode toggle | 46 | 6.5 | 354k | 0.204 | 6.7 |
| /kz-uiuxrule | after | 4 | The detail panel should close on Escape | 55 | 6.5 | 341k | 0.206 | 4.4 |
| /kz-flashrule | after | 1 | /kz-flashrule Build a single HTML page in inde | 124 | 12 | 530k | 0.680 | 25.9 |
| /kz-flashrule | after | 2 | Make the filter remember its value on reload | 28 | 6 | 258k | 0.129 | 0.5 |
| /kz-flashrule | after | 3 | Add a dark mode toggle | 35 | 8 | 236k | 0.151 | 0.3 |
| /kz-flashrule | after | 4 | The detail panel should close on Escape | 52 | 12.5 | 727k | 0.312 | 11.3 |
| /kz-fastfix | after | 1 | Build a single HTML page in index | 102 | 12.5 | 516k | 0.538 | 26.4 |
| /kz-fastfix | after | 2 | /kz-fastfix Make the filter remember its value | 27 | 6 | 302k | 0.150 | 6.7 |
| /kz-fastfix | after | 3 | /kz-fastfix Add a dark mode toggle | 46 | 9.5 | 448k | 0.237 | 6.9 |
| /kz-fastfix | after | 4 | /kz-fastfix The detail panel should close on E | 16 | 3 | 200k | 0.095 | 7.1 |

#### Routing and asking

| condition | skills | runs | skills the model invoked (runs) | runs that asked | runs with a permission denial | runs that ran kz-uicheck | median kz-uicheck calls |
|---|---|---|---|---|---|---|---|
| none | - | 16 | dataviz (2) | 1 | 0 | 0 | 0 |
| /kz-uiuxrule | before | 16 | none | 0 | 0 | 15 | 3 |
| /kz-uiuxrule | after | 16 | none | 1 | 0 | 14 | 2 |
| /kz-flashrule | after | 16 | none | 0 | 0 | 16 | 1 |
| /kz-fastfix | after | 8 | kz-flashrule (2) | 0 | 0 | 8 | 1 |

### Blind judge, per task (kz preferred W-L-T)

| model | task | /kz-uiuxrule vs none | /kz-flashrule vs none |
|---|---|---|---|
| claude-sonnet-5-5 | chart-filter | 3-0-0 | 2-1-0 |
| claude-sonnet-5-5 | dark-mode | 2-0-1 | 0-0-3 |
| claude-sonnet-5-5 | form-build | 3-0-0 | 3-0-0 |
| claude-sonnet-5-5 | iterate-html | 3-0-0 | 0-3-0 |
| claude-sonnet-5-5 | small-column | 0-0-3 | 0-0-3 |
| claude-sonnet-5-5 | table-build | 1-2-0 | 0-3-0 |
| claude-sonnet-5-5 | trivial-label | 0-0-3 | 0-0-3 |
| claude-sonnet-5-5 | undo-toast | 0-3-0 | 0-3-0 |
| claude-opus-5-5 | chart-filter | 1-1-0 | 0-2-0 |
| claude-opus-5-5 | dark-mode | 0-1-1 | 0-2-0 |
| claude-opus-5-5 | form-build | 0-2-0 | 1-1-0 |
| claude-opus-5-5 | iterate-html | 1-1-0 | 0-2-0 |
| claude-opus-5-5 | small-column | 0-0-2 | 0-0-2 |
| claude-opus-5-5 | table-build | 0-2-0 | 1-1-0 |
| claude-opus-5-5 | trivial-label | 0-1-1 | 0-1-1 |
| claude-opus-5-5 | undo-toast | 1-1-0 | 1-1-0 |


Over all 80 comparisons the judge gave 23 to the kz page, 34 to none and called 23 ties.

### What the transcripts showed

1. **Routing did not shrink what is read; it changed what is read.**
   `before` /kz-uiuxrule read `kz-flashrule/SKILL.md` (11.4 KB) and little else; `after` reads LOOKUP (2 KB), one or two packs (5 to 8 KB each) and the pack's snippet.
   The snippets are the weight: `filter-table.html` 15 KB, `toast-stack.html` 13 KB, `tooltip.html` 12 KB, `saved-note.html` 8 KB.
   On undo-toast, Sonnet `/kz-uiuxrule` read 39 KB after against 18 KB before (the feedback pack and both of its snippets), and took 51 s against 21 s.
   On the small tasks skill text is unchanged (6 to 7 KB on trivial-label in every kz cell).
2. **Time went up on the build tasks.**
   Sonnet `/kz-uiuxrule` 1.31x to 1.63x wall time and 1.42x to 1.46x tokens; Opus 1.45x to 1.95x and 1.61x to 1.90x.
   Most of the rise is two tasks: undo-toast (new pack, new snippets, a new check to pass) and Opus iterate-html, whose build turn went from 93 s to 168 s and 9 to 17.5 turns.
   `/kz-flashrule` is the cheaper full lane on both models (Sonnet 1.35x wall and 1.43x tokens, Opus 1.37x and 1.27x).
3. **Quality rose a little where it was not already full.**
   Every `after` lane passed 43 of 43 rubric items on both models, against 42 (Sonnet) and 41.5 (Opus) for `before` /kz-uiuxrule and 37 and 38.5 for no skills.
   On undo-toast, `after` /kz-uiuxrule passed 6 of 6 on both models (`before` 5 and 5.5, no skills 5 and 4).
   Check failures introduced did not improve on Sonnet (`before` /kz-uiuxrule 2, `after` 8: 4 on chart-filter, 4 on iterate-html) and halved on Opus (5 to 2.5); no skills introduced 48 and 54.
4. **Installed routing improved.**
   With the skills only installed, Sonnet invoked kz-fastfix in 11 runs and kz-flashrule in 4 of 24 after, against 4 and 4 before, and introduced 9 failures against 14 before and 48 without skills, at 1.41x wall time against 1.07x.
5. **The judge disagreed with the toast rules.**
   On undo-toast the judge preferred no skills in 8 of 10 pairs (Sonnet 6 of 6).
   Its reasons: the kz pages confirmed a field save with an inline "Saved" note (rule A2 sends a field save to the field, not to a toast), which it found easy to miss next to a dark toast; and the `toast-stack.html` toast is drawn on the page's surface colour, which it called pale.
   One reason was a real defect: in two of the three Sonnet `/kz-flashrule` pages the "restored" toast was still on screen after the next edit was saved, so the user saw an old message next to a new one; no check catches a toast outliving the state it describes.
   Elsewhere the judge agreed as before on chart-filter and Sonnet form-build, and again preferred visible filter bars to T1 panels on table-build.

### Limits and what is unreliable

- Two or three runs per cell: a factor moves 0.2x to 0.3x between batches on the same skills, so read 1.6x against 1.3x as "slower", not as a measured 25%.
- The kz checks "at 390" ran at 500px (a headless Chrome window limit, since fixed in `run-checks.py`); phone-only defects narrower than 500px are missing from every condition's count.
- The undo-toast rubric was written with the toast rules in mind; the judge is the independent read of that task, and it disagreed.
- Scoring `before` with checks it never saw favours `after` on undo-toast and tooltips; the rubric and the judge do not have that bias.
- Lighthouse saturates (accessibility 1.00, best practices 0.96 everywhere), and axe serious+critical is 0 to 1.5 per condition, too few to rank.
- Spend: USD 55.29 for 228 agent runs (75.0M tokens_total), USD 7.03 for 80 judge calls; scoring uses no model.

### Headline numbers for the README warning

Sonnet 5.5, against no skills, eight tasks:
- `/kz-uiuxrule`: 1.6x the time, 1.5x the tokens; 8 check failures introduced against 48; rubric 43 of 43 (no skills 37); the judge preferred it in 50% of pairs (12 won, 5 lost, 7 tied).
- `/kz-flashrule`: 1.4x the time, 1.4x the tokens; 8 failures against 48; rubric 43 of 43; the judge preferred it in 21% of pairs (5 won, 10 lost, 9 tied).
- `/kz-fastfix` on the four small tasks: 1.5x the time, 1.8x the tokens; 0 failures against 10.
- Installed, model chooses: 1.4x the time, 1.5x the tokens; 9 failures against 48.

Opus 5.5, against no skills, eight tasks:
- `/kz-uiuxrule`: 2.0x the time, 1.9x the tokens; 2.5 failures against 54; rubric 43 of 43 (no skills 38.5); the judge preferred it in 19% of pairs (3 won, 9 lost, 4 tied).
- `/kz-flashrule`: 1.4x the time, 1.3x the tokens; 8 failures against 54; rubric 43 of 43; the judge preferred it in 19% of pairs (3 won, 10 lost, 3 tied).
- `/kz-fastfix` on the four small tasks: 1.5x the time, 1.7x the tokens; 1 failure against 14.

Plainly: type routing did not make the skills faster.
It moved the reading from one core file to a lookup, a pack and a snippet, which costs about the same on small work and more on toast and table work, where the snippets are large.
It raised the rubric to full marks in every lane and cut failures on Opus, not on Sonnet.

## AFTER 4: the hooks, at true phone widths (2026-12-02)

The question: do the kz hooks (the done gate, the checks log, the commit lint) change what the skills deliver, and what do they cost?
Each lane was run with and without the hooks wired (`install.mjs --print` into the run's settings, a `.kz` folder in the work folder, `KZ_HOOKS=nudge`).
Skills are the working tree at 9aa8b77 (the hook layer of #27 plus the per-prompt gate reset, the gate naming its runner, and check-name prefixes).
Raw results: `scripts/bench/results/hooks-2026-12-02.json`.

### Method changes

- **True widths.** `run-checks.py` now runs the page in a frame of the exact size, so "390" is 390px; every earlier section's 390 was 500px. Every starter passes all fourteen checks at 1280 and 390.
- **Fourteen checks.** `agree-check` and `colour-check` are scored as well.
- **Conditions.** Sonnet 5.5: none, installed, installed + hooks, `/kz-uiuxrule`, `/kz-uiuxrule` + hooks, `/kz-flashrule`, `/kz-flashrule` + hooks, 3 runs per task. Opus 5.5: the same without the installed pair, 2 runs per task. `/kz-fastfix` was not rerun.
- **Hook counts per run.** `gate_nudges` is how often the done gate sent the agent back; `checks_logged` is how many check runs the agent's own runs wrote to `.kz/checks.jsonl` (counted before scoring, which also logs).
- 248 agent runs, Claude Code 2.1.334, 4 at a time, shuffled with seed 20261014. No judge this time; scoring uses no model.

### What the numbers say

1. **Installed, the hooks closed the gap.** With the skills only installed, Sonnet ran a check in 17 of 24 runs without hooks and 20 of 24 with them; the gate sent the agent back in 10 runs. Failures introduced went from 4 to 0 (no skills: 52). The cost: 1.33x to 1.59x wall time, 1.20x to 1.70x tokens, 1.65x to 1.69x cost.
2. **On the slash lanes the hooks changed little.** `/kz-uiuxrule` and `/kz-flashrule` already run checks (21 of 24 Sonnet runs, 16 of 16 Opus runs), so the gate fired in 2 to 4 runs per lane. With hooks every run ran a check (24 of 24), but failures introduced did not move beyond noise: Sonnet `/kz-uiuxrule` 8 and 8, `/kz-flashrule` 6 and 8; Opus 4 and 4.5, 9 and 10. Time rose 0.1x to 0.2x on Sonnet and was flat on Opus.
3. **What the gate cannot see.** The gate asks for a passing run of the checks the agent ran, and agents run the pack's checks. The failures left are in checks the pack does not name: `motion-check` on Sonnet `/kz-uiuxrule` chart and form pages (a bar that transitions `width`, chips with no `:active`), and `modal-check` `UNTESTED` on the undo-toast confirm dialog in all 10 `/kz-flashrule` runs, hooks or not (the feedback pack asks for a confirm before a delete, S2, but names only `toast-check`, and the Delete button that opens the dialog has no `aria-haspopup="dialog"`, so the check finds no opener). In the chart-filter runs the log shows `table-check` and `layout-audit` passing, so the gate let the agent stop.
4. **True widths barely moved the no-skill count.** No skills introduced 52 (Sonnet) and 55 (Opus) failures at a true 390, against 48 and 54 at 500px in AFTER 3; the extra ones are `layout-audit` and `typing-check` findings narrower than 500px.
5. **The rubric is unchanged by the hooks.** Every Sonnet kz lane passed 43 of 43, hooks or not (no skills 36); Opus kz lanes passed 41 to 42.5 (no skills 39).

Plainly: the hooks are worth wiring where the skills are only installed and the model decides, which is how most people use them; there they turned "usually checked" into "checked" and took failures to zero, for about a quarter more time. Where a person already calls a kz lane, the lane's own instructions already make the agent check, and the hooks add a little time for no measured gain. The next gain was in the packs, not the gate, and this change makes it: the feedback pack now names `modal-check` beside `toast-check`, and every pack lists the checks to add when the work also added a transition (`motion-check`), a dialog (`modal-check`) or a figure shown twice (`agree-check`).
On one of the `/kz-flashrule` undo-toast pages, marking the Delete button `aria-haspopup="dialog"` turns `modal-check` from `UNTESTED` into a real finding: the page behind the confirm dialog still scrolls (`SCROLL`, N2).

### Limits

- Two or three runs per cell; a factor moves 0.2x to 0.3x between batches, and a difference of 2 failures in a cell is one run.
- The benchmark agent cannot ignore a gate it never meets: `nudge` sends it back once, and here that was enough every time it fired.
- The commit lint was not exercised; no task commits.
- Spend: USD 66.81 for 248 agent runs (90.6M tokens_total).

### Sonnet 5.5 (claude-sonnet-5-5)

#### Summary

| condition | skills | tasks | wall time vs none | tokens_total vs none | cost vs none | kz-check failures introduced | rubric | axe serious+critical | Lighthouse a11y | judge: kz preferred (W-L-T) |
|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 8 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 52 | 36/43 | 1 | 1.00 | - |
| installed | after | 8 | 1.33x (0.95x-1.83x) | 1.20x (1.09x-2.58x) | 1.65x (0.98x-2.50x) | 4 | 43/43 | 0 | 1.00 | - |
| installed + hooks | after | 8 | 1.59x (0.72x-3.10x) | 1.70x (1.08x-2.42x) | 1.69x (0.88x-2.09x) | 0 | 43/43 | 0 | 1.00 | - |
| /kz-uiuxrule | after | 8 | 1.58x (0.83x-3.90x) | 1.66x (0.95x-3.79x) | 1.92x (0.98x-3.65x) | 8 | 43/43 | 0 | 1.00 | - |
| /kz-uiuxrule + hooks | after | 8 | 1.81x (0.79x-2.67x) | 1.66x (0.95x-2.52x) | 2.24x (0.97x-3.12x) | 8 | 43/43 | 0 | 1.00 | - |
| /kz-flashrule | after | 8 | 1.40x (0.82x-3.39x) | 1.48x (0.91x-4.46x) | 1.81x (1.04x-3.61x) | 6 | 43/43 | 0 | 1.00 | - |
| /kz-flashrule + hooks | after | 8 | 1.52x (0.87x-3.55x) | 1.64x (0.94x-4.49x) | 1.86x (1.03x-3.89x) | 8 | 43/43 | 0 | 1.00 | - |

#### Per task

Medians over the runs in each cell (n); wall time range in brackets.
Failures are those the agent introduced (run minus starter), at 1280 + 390.
LH is Lighthouse mobile accessibility / best practices.

##### trivial-label

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 6 (6-7) | 3 | 112k | 0.037 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 7 (6-9) | 3 | 121k | 0.050 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed + hooks | after | 3 | 14 (14-17) | 5 | 205k | 0.068 | 1.2 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 8 (7-9) | 3 | 133k | 0.070 | 7.9 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule + hooks | after | 3 | 14 (13-14) | 5 | 224k | 0.086 | 9.0 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 8 (7-8) | 3 | 132k | 0.067 | 7.3 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| /kz-flashrule + hooks | after | 3 | 13 (11-15) | 5 | 222k | 0.085 | 8.3 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### small-column

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 9 (8-10) | 4 | 159k | 0.063 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 13 (13-14) | 7 | 186k | 0.105 | 6.9 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| installed + hooks | after | 3 | 16 (14-16) | 8 | 185k | 0.099 | 7.3 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 13 (12-15) | 5 | 150k | 0.110 | 10.6 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 14 (13-14) | 5 | 151k | 0.112 | 10.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 10 (10-12) | 4 | 147k | 0.101 | 7.6 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 10 (10-12) | 5 | 149k | 0.107 | 7.6 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### dark-mode

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 18 (16-19) | 3 | 130k | 0.090 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 30 (26-36) | 8 | 311k | 0.161 | 14.9 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| installed + hooks | after | 3 | 27 (27-31) | 8 | 313k | 0.161 | 14.9 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 32 (31-33) | 5 | 213k | 0.161 | 33.6 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 26 (24-31) | 5 | 213k | 0.159 | 18.4 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 27 (23-35) | 5 | 212k | 0.161 | 13.3 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 28 (26-28) | 5 | 206k | 0.144 | 12.8 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |

##### table-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 26 (25-31) | 4 | 161k | 0.093 | 0.0 | 16 | 2/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 29 (27-61) | 9 | 254k | 0.169 | 33.4 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| installed + hooks | after | 3 | 32 (23-33) | 8 | 256k | 0.185 | 34.4 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 38 (34-49) | 6 | 324k | 0.184 | 41.5 | 2 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 40 (37-54) | 6 | 219k | 0.198 | 37.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 26 (24-29) | 6 | 212k | 0.165 | 34.5 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 30 (26-32) | 5 | 213k | 0.172 | 34.5 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### chart-filter

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 41 (35-51) | 8 | 232k | 0.163 | 0.0 | 14 | 2/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 38 (28-46) | 8 | 287k | 0.159 | 17.3 | 4 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| installed + hooks | after | 3 | 29 (25-75) | 8 | 287k | 0.143 | 15.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/3 |
| /kz-uiuxrule | after | 3 | 34 (31-37) | 8 | 255k | 0.159 | 18.8 | 4 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 32 (32-44) | 8 | 255k | 0.159 | 18.6 | 4 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 33 (29-34) | 6 | 212k | 0.170 | 33.5 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 36 (31-40) | 5 | 262k | 0.168 | 32.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### form-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 13 (12-13) | 4 | 114k | 0.053 | 0.0 | 8 | 5/5 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 23 (20-32) | 3 | 126k | 0.085 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 1/3 |
| installed + hooks | after | 3 | 40 (36-42) | 6 | 259k | 0.110 | 1.7 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 32 (28-35) | 4 | 190k | 0.130 | 17.6 | 2 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 31 (29-35) | 4 | 191k | 0.130 | 17.7 | 4 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 33 (33-38) | 5 | 190k | 0.138 | 15.0 | 0 | 5/5 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 38 (35-40) | 5 | 192k | 0.148 | 14.4 | 2 | 5/5 | 0 | 1.00/0.96 | 3/3 |

##### undo-toast

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 19 (18-20) | 5 | 157k | 0.073 | 0.0 | 4 | 5/6 | 0 | 1.00/0.96 | 0/3 |
| installed | after | 3 | 35 (32-42) | 11 | 405k | 0.183 | 25.7 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| installed + hooks | after | 3 | 19 (18-22) | 4 | 170k | 0.089 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/3 |
| /kz-uiuxrule | after | 3 | 74 (67-101) | 10 | 594k | 0.267 | 43.5 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 51 (31-59) | 7 | 396k | 0.228 | 38.9 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 64 (52-70) | 13 | 700k | 0.264 | 29.7 | 4 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 67 (42-96) | 14 | 704k | 0.284 | 31.3 | 4 | 6/6 | 0 | 1.00/0.96 | 3/3 |

##### iterate-html

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 3 | 48 (45-54) | 11 | 338k | 0.139 | 0.0 | 10 | 6/6 | 1 | 0.95/0.96 | 0/3 |
| installed | after | 3 | 58 (51-66) | 12 | 371k | 0.175 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 1/3 |
| installed + hooks | after | 3 | 80 (70-103) | 13 | 611k | 0.200 | 2.8 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule | after | 3 | 83 (81-84) | 14 | 603k | 0.267 | 22.1 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-uiuxrule + hooks | after | 3 | 102 (73-160) | 17 | 804k | 0.325 | 24.8 | 0 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule | after | 3 | 80 (75-83) | 14 | 696k | 0.276 | 23.4 | 2 | 6/6 | 0 | 1.00/0.96 | 3/3 |
| /kz-flashrule + hooks | after | 3 | 72 (66-91) | 11 | 607k | 0.259 | 17.8 | 2 | 6/6 | 0 | 1.00/0.96 | 3/3 |

#### Iteration loop, per turn (medians over runs)

| condition | skills | turn | prompt | wall s | turns | tokens_total | cost USD | skill KB |
|---|---|---|---|---|---|---|---|---|
| none | - | 1 | Build a single HTML page in index | 22 | 2 | 80k | 0.070 | 0.0 |
| none | - | 2 | Make the filter remember its value on reload | 7 | 3 | 83k | 0.020 | 0.0 |
| none | - | 3 | Add a dark mode toggle | 13 | 4 | 87k | 0.033 | 0.0 |
| none | - | 4 | The detail panel should close on Escape | 6 | 2 | 88k | 0.015 | 0.0 |
| installed | after | 1 | Build a single HTML page in index | 28 | 2 | 87k | 0.092 | 0.0 |
| installed | after | 2 | Make the filter remember its value on reload | 7 | 3 | 91k | 0.022 | 0.0 |
| installed | after | 3 | Add a dark mode toggle | 13 | 4 | 95k | 0.036 | 0.0 |
| installed | after | 4 | The detail panel should close on Escape | 7 | 2 | 98k | 0.016 | 0.0 |
| installed + hooks | after | 1 | Build a single HTML page in index | 36 | 5 | 222k | 0.113 | 1.5 |
| installed + hooks | after | 2 | Make the filter remember its value on reload | 12 | 4 | 101k | 0.029 | 0.1 |
| installed + hooks | after | 3 | Add a dark mode toggle | 16 | 2 | 105k | 0.032 | 0.2 |
| installed + hooks | after | 4 | The detail panel should close on Escape | 9 | 2 | 101k | 0.018 | 0.1 |
| /kz-uiuxrule | after | 1 | /kz-uiuxrule Build a single HTML page in index | 48 | 5 | 252k | 0.177 | 21.5 |
| /kz-uiuxrule | after | 2 | Make the filter remember its value on reload | 11 | 4 | 116k | 0.034 | 0.1 |
| /kz-uiuxrule | after | 3 | Add a dark mode toggle | 16 | 2 | 120k | 0.034 | 0.4 |
| /kz-uiuxrule | after | 4 | The detail panel should close on Escape | 8 | 2 | 122k | 0.018 | 0.0 |
| /kz-uiuxrule + hooks | after | 1 | /kz-uiuxrule Build a single HTML page in index | 44 | 6 | 308k | 0.185 | 21.9 |
| /kz-uiuxrule + hooks | after | 2 | Make the filter remember its value on reload | 16 | 3 | 194k | 0.050 | 0.8 |
| /kz-uiuxrule + hooks | after | 3 | Add a dark mode toggle | 17 | 2 | 121k | 0.038 | 0.3 |
| /kz-uiuxrule + hooks | after | 4 | The detail panel should close on Escape | 26 | 4 | 253k | 0.063 | 2.2 |
| /kz-flashrule | after | 1 | /kz-flashrule Build a single HTML page in inde | 40 | 6 | 254k | 0.162 | 23.2 |
| /kz-flashrule | after | 2 | Make the filter remember its value on reload | 10 | 2 | 118k | 0.027 | 0.2 |
| /kz-flashrule | after | 3 | Add a dark mode toggle | 14 | 2 | 122k | 0.036 | 0.2 |
| /kz-flashrule | after | 4 | The detail panel should close on Escape | 9 | 3 | 186k | 0.032 | 0.7 |
| /kz-flashrule + hooks | after | 1 | /kz-flashrule Build a single HTML page in inde | 36 | 5 | 199k | 0.162 | 17.5 |
| /kz-flashrule + hooks | after | 2 | Make the filter remember its value on reload | 10 | 2 | 113k | 0.029 | 0.1 |
| /kz-flashrule + hooks | after | 3 | Add a dark mode toggle | 15 | 2 | 115k | 0.035 | 0.2 |
| /kz-flashrule + hooks | after | 4 | The detail panel should close on Escape | 16 | 3 | 181k | 0.043 | 0.1 |

#### Routing and asking

| condition | skills | runs | skills the model invoked (runs) | runs that asked | runs with a permission denial | runs that ran kz-uicheck | median kz-uicheck calls |
|---|---|---|---|---|---|---|---|
| none | - | 24 | dataviz (3) | 0 | 0 | 0 | 0 |
| installed | after | 24 | kz-fastfix (15); kz-flashrule (3) | 0 | 0 | 17 | 1 |
| installed + hooks | after | 24 | kz-fastfix (8); kz-flashrule (3) | 0 | 0 | 20 | 1 |
| /kz-uiuxrule | after | 24 | none | 3 | 0 | 21 | 1 |
| /kz-uiuxrule + hooks | after | 24 | none | 2 | 0 | 24 | 1 |
| /kz-flashrule | after | 24 | none | 1 | 0 | 21 | 1 |
| /kz-flashrule + hooks | after | 24 | none | 0 | 0 | 24 | 1 |

#### Hooks

| condition | skills | runs | runs the gate sent back | gate nudges | runs with a check logged | median checks logged |
|---|---|---|---|---|---|---|
| installed + hooks | after | 24 | 10 | 10 | 20 | 3 |
| /kz-uiuxrule + hooks | after | 24 | 4 | 4 | 24 | 4 |
| /kz-flashrule + hooks | after | 24 | 2 | 2 | 24 | 2 |

### Opus 5.5 (claude-opus-5-5)

#### Summary

| condition | skills | tasks | wall time vs none | tokens_total vs none | cost vs none | kz-check failures introduced | rubric | axe serious+critical | Lighthouse a11y | judge: kz preferred (W-L-T) |
|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 8 | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 1.00x (1.00x-1.00x) | 55 | 39/43 | 2.5 | 1.00 | - |
| /kz-uiuxrule | after | 8 | 1.73x (1.13x-2.37x) | 1.71x (1.04x-3.90x) | 1.89x (1.36x-3.06x) | 4 | 42.5/43 | 0 | 1.00 | - |
| /kz-uiuxrule + hooks | after | 8 | 1.68x (0.88x-1.96x) | 1.60x (0.74x-2.33x) | 1.92x (1.14x-2.36x) | 4.5 | 41.5/43 | 0 | 1.00 | - |
| /kz-flashrule | after | 8 | 1.39x (0.83x-2.06x) | 1.47x (0.78x-1.90x) | 1.59x (0.86x-3.59x) | 9 | 42/43 | 0 | 1.00 | - |
| /kz-flashrule + hooks | after | 8 | 1.50x (1.10x-2.06x) | 1.51x (0.97x-2.57x) | 1.72x (1.18x-2.37x) | 10 | 41/43 | 0 | 1.00 | - |

#### Per task

Medians over the runs in each cell (n); wall time range in brackets.
Failures are those the agent introduced (run minus starter), at 1280 + 390.
LH is Lighthouse mobile accessibility / best practices.

##### trivial-label

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 10 (10-11) | 3.5 | 112k | 0.077 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 19 (19-20) | 4.5 | 178k | 0.158 | 8.2 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 17 (16-18) | 4.5 | 179k | 0.159 | 8.3 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 18 (16-20) | 4.5 | 155k | 0.278 | 7.6 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 20 (20-21) | 4 | 133k | 0.147 | 7.6 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### small-column

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 15 (15-16) | 4 | 127k | 0.147 | 0.0 | 0 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 28 (25-32) | 5.5 | 207k | 0.263 | 23.6 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 28 (26-30) | 5 | 204k | 0.262 | 31.0 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 22 (21-22) | 5 | 198k | 0.223 | 23.4 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 25 (25-26) | 6.5 | 220k | 0.246 | 9.2 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### dark-mode

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 39 (38-40) | 5 | 227k | 0.248 | 0.0 | 0 | 6/6 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 60 (57-64) | 10.5 | 335k | 0.408 | 13.7 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 64 (63-64) | 15 | 335k | 0.426 | 8.3 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 56 (47-66) | 5.5 | 300k | 0.378 | 32.4 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 48 (46-50) | 6 | 264k | 0.344 | 22.9 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |

##### table-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 106 (84-128) | 14.5 | 549k | 0.511 | 0.0 | 18 | 4/5 | 0.5 | 0.97/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 120 (109-132) | 10.5 | 569k | 0.696 | 39.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 94 (85-103) | 9 | 408k | 0.580 | 41.7 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 96 (92-100) | 8 | 436k | 0.586 | 21.8 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 117 (107-126) | 11.5 | 533k | 0.681 | 21.3 | 0 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### chart-filter

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 132 (126-138) | 19 | 653k | 0.700 | 0.0 | 13 | 3.5/5 | 1 | 0.95/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 190 (190-190) | 18 | 1170k | 1.033 | 58.1 | 3 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 158 (114-202) | 14.5 | 1011k | 0.874 | 50.0 | 0 | 3.5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 110 (104-115) | 10.5 | 512k | 0.602 | 11.4 | 2 | 4/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 169 (81-258) | 13.5 | 849k | 0.826 | 25.3 | 2 | 3.5/5 | 0 | 1.00/0.96 | 2/2 |

##### form-build

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 47 (46-48) | 4.5 | 182k | 0.205 | 0.0 | 8 | 5/5 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 112 (111-112) | 13.5 | 711k | 0.626 | 24.9 | 0 | 4.5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 88 (82-94) | 8.5 | 424k | 0.483 | 28.0 | 2 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 97 (97-97) | 7.5 | 345k | 0.496 | 7.8 | 2 | 5/5 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 97 (95-99) | 9 | 468k | 0.485 | 20.4 | 4 | 5/5 | 0 | 1.00/0.96 | 2/2 |

##### undo-toast

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 63 (60-66) | 7 | 256k | 0.278 | 0.0 | 2 | 4.5/6 | 0 | 1.00/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 108 (96-119) | 10.5 | 614k | 0.622 | 43.0 | 0 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 108 (100-115) | 9.5 | 577k | 0.602 | 44.1 | 2 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 87 (80-94) | 8.5 | 413k | 0.538 | 35.8 | 4 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 97 (95-98) | 11 | 461k | 0.598 | 40.4 | 4 | 6/6 | 0 | 1.00/0.96 | 2/2 |

##### iterate-html

| condition | skills | n | wall s | turns | tokens_total | cost USD | skill KB | failures introduced | rubric | axe s+c | LH a11y/bp | ran kz-uicheck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | - | 2 | 140 (139-140) | 22.5 | 753k | 0.579 | 0.0 | 14 | 6/6 | 1 | 0.95/0.96 | 0/2 |
| /kz-uiuxrule | after | 2 | 247 (228-265) | 33.5 | 1513k | 1.155 | 40.1 | 1 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-uiuxrule + hooks | after | 2 | 275 (275-275) | 30.5 | 1750k | 1.250 | 41.0 | 0.5 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule | after | 2 | 190 (182-199) | 23 | 1280k | 0.958 | 14.0 | 1 | 6/6 | 0 | 1.00/0.96 | 2/2 |
| /kz-flashrule + hooks | after | 2 | 207 (200-214) | 29.5 | 1293k | 1.015 | 33.5 | 0 | 5.5/6 | 0 | 1.00/0.96 | 2/2 |

#### Iteration loop, per turn (medians over runs)

| condition | skills | turn | prompt | wall s | turns | tokens_total | cost USD | skill KB |
|---|---|---|---|---|---|---|---|---|
| none | - | 1 | Build a single HTML page in index | 69 | 6.5 | 228k | 0.279 | 0.0 |
| none | - | 2 | Make the filter remember its value on reload | 15 | 4 | 139k | 0.067 | 0.0 |
| none | - | 3 | Add a dark mode toggle | 34 | 7.5 | 177k | 0.144 | 0.0 |
| none | - | 4 | The detail panel should close on Escape | 23 | 4.5 | 210k | 0.089 | 0.0 |
| /kz-uiuxrule | after | 1 | /kz-uiuxrule Build a single HTML page in index | 114 | 13 | 455k | 0.568 | 28.5 |
| /kz-uiuxrule | after | 2 | Make the filter remember its value on reload | 43 | 7.5 | 339k | 0.186 | 2.7 |
| /kz-uiuxrule | after | 3 | Add a dark mode toggle | 66 | 10 | 467k | 0.298 | 8.5 |
| /kz-uiuxrule | after | 4 | The detail panel should close on Escape | 23 | 3 | 252k | 0.103 | 0.4 |
| /kz-uiuxrule + hooks | after | 1 | /kz-uiuxrule Build a single HTML page in index | 121 | 10 | 495k | 0.598 | 30.9 |
| /kz-uiuxrule + hooks | after | 2 | Make the filter remember its value on reload | 64 | 10 | 565k | 0.274 | 1.7 |
| /kz-uiuxrule + hooks | after | 3 | Add a dark mode toggle | 52 | 7 | 395k | 0.232 | 7.6 |
| /kz-uiuxrule + hooks | after | 4 | The detail panel should close on Escape | 37 | 3.5 | 295k | 0.146 | 0.7 |
| /kz-flashrule | after | 1 | /kz-flashrule Build a single HTML page in inde | 96 | 8.5 | 468k | 0.560 | 12.9 |
| /kz-flashrule | after | 2 | Make the filter remember its value on reload | 23 | 3.5 | 209k | 0.102 | 0.2 |
| /kz-flashrule | after | 3 | Add a dark mode toggle | 36 | 5.5 | 256k | 0.151 | 0.3 |
| /kz-flashrule | after | 4 | The detail panel should close on Escape | 35 | 5.5 | 347k | 0.145 | 0.6 |
| /kz-flashrule + hooks | after | 1 | /kz-flashrule Build a single HTML page in inde | 97 | 6.5 | 337k | 0.524 | 27.1 |
| /kz-flashrule + hooks | after | 2 | Make the filter remember its value on reload | 28 | 5.5 | 235k | 0.127 | 1.9 |
| /kz-flashrule + hooks | after | 3 | Add a dark mode toggle | 44 | 10.5 | 312k | 0.181 | 0.8 |
| /kz-flashrule + hooks | after | 4 | The detail panel should close on Escape | 39 | 7 | 408k | 0.182 | 3.7 |

#### Routing and asking

| condition | skills | runs | skills the model invoked (runs) | runs that asked | runs with a permission denial | runs that ran kz-uicheck | median kz-uicheck calls |
|---|---|---|---|---|---|---|---|
| none | - | 16 | dataviz (2) | 1 | 0 | 0 | 0 |
| /kz-uiuxrule | after | 16 | none | 0 | 0 | 16 | 2.5 |
| /kz-uiuxrule + hooks | after | 16 | none | 0 | 0 | 16 | 2 |
| /kz-flashrule | after | 16 | none | 0 | 0 | 16 | 1.5 |
| /kz-flashrule + hooks | after | 16 | none | 0 | 0 | 16 | 1.5 |

#### Hooks

| condition | skills | runs | runs the gate sent back | gate nudges | runs with a check logged | median checks logged |
|---|---|---|---|---|---|---|
| /kz-uiuxrule + hooks | after | 16 | 2 | 2 | 16 | 5.5 |
| /kz-flashrule + hooks | after | 16 | 4 | 4 | 16 | 2 |

