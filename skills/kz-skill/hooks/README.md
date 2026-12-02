# The kz hooks

A skill can only ask. These make the steps agents skip happen every time: they are the part of kz
that runs whether or not the model remembers.

The case for them came from real sessions.
An agent that built a whole app under kz never ran one check and never recorded one of the user's dozens of corrections.
Its helpers never read the rules.
A check pass against a failing check, and a check that silently measured 500px instead of 375px, were caught only because someone looked.

## What they do

| Event | Script | What happens |
|---|---|---|
| A prompt, and a kz skill call | `../../kz-askcard/hooks/ui-rule-purpose.mjs` | The first-call card; after kz work, a prompt that reads like a correction gets the reminder to offer `kz-reflect` |
| After an Edit or Write | `kz-hook.mjs` | Remembers which UI files the session changed (HTML, CSS, JS, JSX, TSX, Vue, Svelte, Astro; not tests, configs or build output), in the system temp folder |
| Stop | `kz-hook.mjs` | **The done gate.** Every UI file changed this session needs a check run recorded after its last edit, and the latest run of each check must pass; a rule ledger the session touched must be complete. If not, the agent is sent back once with the list and the command |
| Before a Bash `git commit` | `kz-hook.mjs` | **The commit lint.** Refuses a message with a `Co-authored-by` line or any trailer naming an AI, a tool or a model, an em dash, or other non-ASCII text, and names the line |

Check runs are recorded by `run-checks.py` and `kz-checks.mjs` themselves, one line each in the project's `.kz/checks.jsonl`: the page, the check, the width, the colour scheme, the screen and whether it failed.
They write it only where a `.kz` folder already exists, so nothing appears in a project that did not ask for it.
An HTML file is cleared by a run on that page; a stylesheet or script by any run after it.

## Install

```
node <kz-skills>/skills/kz-skill/hooks/install.mjs            # this project: .claude/settings.json and .kz/
node <kz-skills>/skills/kz-skill/hooks/install.mjs --user     # every project: ~/.claude/settings.json
node <kz-skills>/skills/kz-skill/hooks/install.mjs --remove   # take the kz entries out (add --user for the user file)
node <kz-skills>/skills/kz-skill/hooks/install.mjs --print    # print the settings block, change nothing
```

It merges into the settings that are there, keeps every other hook, and running it twice changes nothing.
The `.kz` folder gets a `.gitignore` for `checks.jsonl`, the per-run log; `lessons.jsonl` (kz-reflect) and `ledger.md` (the rule ledger) are meant to be committed.
`.kz/` is the one folder kz writes into a project (AGENTS.md rule 7).

## Modes

Set `KZ_HOOKS` in the environment the host runs hooks in:

| `KZ_HOOKS` | Done gate | Commit lint |
|---|---|---|
| `nudge` (default) | sends the agent back once, then lets it stop | refuses a trailer, an em dash or non-ASCII in the message |
| `strict` | sends it back up to three times | also refuses a staged line that adds an em dash |
| `off` | silent | silent |

The gate never loops: a Stop hook that can block forever strands a session, so it stops sending the agent back after its count, and an agent that cannot run a check is told to say which and why instead.
Every script exits 0 and lets the tool call through if anything inside it fails.
An edit hook takes about 35ms including Node's start.

## Tests

`node test.mjs` runs the real scripts with a payload on stdin, the way a host does, and covers each path: no UI change, a non-UI file, an unchecked page and stylesheet, a run on another page, a run on this page, a run that still fails and a later one that passes, strict and off, a plain message, an AI trailer, any co-author line, a heredoc, an em dash, a command that is not a commit, the installer's merge, idempotence and removal, and the speed.
`scripts/validate.py` runs it, so CI fails when a hook breaks.

## Other hosts

The scripts read Claude Code's hook payload (`hook_event_name`, `tool_name`, `tool_input`, `session_id`, `cwd`) on stdin and answer in its shapes (`decision: "block"` for Stop, `permissionDecision: "deny"` for a tool).
A host that can run a command at those points and pass the same fields can call them as they are; only Claude Code is tested.
