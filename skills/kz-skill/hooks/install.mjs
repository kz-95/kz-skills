#!/usr/bin/env node
/* Wire the kz hooks into Claude Code, or take them out again.

     node install.mjs              this project: ./.claude/settings.json, and a ./.kz folder
     node install.mjs --user       every project: ~/.claude/settings.json (the .kz folder is still
                                   per project: run it once more without --user where you want
                                   checks recorded, or create .kz yourself)
     node install.mjs --remove     take the kz entries out again (add --user for the user file)
     node install.mjs --print      print the settings block and change nothing

   What it wires (each entry runs a plain Node script; nothing else is installed):
     UserPromptSubmit, PreToolUse(Skill)   kz-askcard/hooks/ui-rule-purpose.mjs: the first-call
                                           card and the kz-reflect reminder
     UserPromptSubmit                      kz-hook.mjs: a new request gets its own done-gate nudge
     PostToolUse(Edit|Write|MultiEdit)     kz-hook.mjs: remembers which UI files changed
     PreToolUse(Bash)                      kz-hook.mjs: the commit lint
     Stop                                  kz-hook.mjs: the done gate

   It merges into what is there: other hooks are kept, and running it twice changes nothing. Every
   kz entry carries "kz-hook" or "ui-rule-purpose" in its command, which is how --remove finds
   them. The .kz folder gets a .gitignore for checks.jsonl, the per-run log; lessons.jsonl and
   ledger.md are meant to be committed. Behaviour is set by KZ_HOOKS (nudge, strict, off). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOOK = path.join(HERE, "kz-hook.mjs");
const PURPOSE = path.join(HERE, "..", "..", "kz-askcard", "hooks", "ui-rule-purpose.mjs");
const args = new Set(process.argv.slice(2));
const user = args.has("--user");
const file = user ? path.join(os.homedir(), ".claude", "settings.json") : path.join(process.cwd(), ".claude", "settings.json");

function cmd(script) { return "node \"" + script + "\""; }
function entry(script, timeout) { return { type: "command", command: cmd(script), timeout }; }

export const BLOCK = {
  UserPromptSubmit: [{ hooks: [entry(PURPOSE, 5), entry(HOOK, 5)] }],
  PreToolUse: [{ matcher: "Skill", hooks: [entry(PURPOSE, 5)] }, { matcher: "Bash", hooks: [entry(HOOK, 5)] }],
  PostToolUse: [{ matcher: "Edit|Write|MultiEdit|NotebookEdit", hooks: [entry(HOOK, 5)] }],
  Stop: [{ hooks: [entry(HOOK, 10)] }],
};

const ours = (h) => /kz-hook|ui-rule-purpose/.test((h && h.command) || "");

export function strip(settings) {
  const hooks = settings.hooks || {};
  for (const ev of Object.keys(hooks)) {
    hooks[ev] = (hooks[ev] || []).map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !ours(h)) }))
      .filter((g) => g.hooks.length);
    if (!hooks[ev].length) { delete hooks[ev]; }
  }
  if (Object.keys(hooks).length) { settings.hooks = hooks; } else { delete settings.hooks; }
  return settings;
}

export function merge(settings) {
  strip(settings);
  settings.hooks = settings.hooks || {};
  for (const [ev, groups] of Object.entries(BLOCK)) {
    settings.hooks[ev] = (settings.hooks[ev] || []).concat(JSON.parse(JSON.stringify(groups)));
  }
  return settings;
}

function main() {
  if (args.has("--print")) { process.stdout.write(JSON.stringify({ hooks: BLOCK }, null, 2) + "\n"); return; }
  let settings = {};
  if (fs.existsSync(file)) {
    try { settings = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) {
      console.error("kz hooks: " + file + " is not valid JSON, so nothing was changed (" + e.message + ")");
      process.exit(1);
    }
  }
  const next = args.has("--remove") ? strip(settings) : merge(settings);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
  if (args.has("--remove")) { console.log("kz hooks removed from " + file); return; }
  console.log("kz hooks wired in " + file);
  if (!user) {
    const kz = path.join(process.cwd(), ".kz");
    fs.mkdirSync(kz, { recursive: true });
    const gi = path.join(kz, ".gitignore");
    if (!fs.existsSync(gi)) { fs.writeFileSync(gi, "checks.jsonl\n"); }
    console.log("check runs will be recorded in " + path.join(kz, "checks.jsonl"));
  }
  console.log("mode: " + (process.env.KZ_HOOKS || "nudge") + " (set KZ_HOOKS=strict or KZ_HOOKS=off to change it)");
}

function isMain() {
  try { return Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}
if (isMain()) { main(); }
