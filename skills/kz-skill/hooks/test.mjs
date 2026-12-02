#!/usr/bin/env node
/* Tests for the kz hooks, run as a person's host would run them: the real script, a JSON payload
   on stdin, its stdout read back. Each case is written so that breaking what it guards fails it.
   `node test.mjs` prints each case and exits 1 on any failure; scripts/validate.py runs it. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { merge, strip } from "./install.mjs";
import { commitProblems } from "./kz-hook.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOOK = path.join(HERE, "kz-hook.mjs");
let failures = 0;
function ok(name, cond, detail) {
  console.log((cond ? "  ok   " : "  FAIL ") + name + (cond ? "" : " - " + (detail || "")));
  if (!cond) { failures++; }
}
function run(payload, env) {
  const r = execFileSync(process.execPath, [HOOK], { input: JSON.stringify(payload), encoding: "utf8",
    env: { ...process.env, KZ_HOOKS: "nudge", ...(env || {}) } });
  return r ? JSON.parse(r) : null;
}

const root = fs.mkdtempSync(path.join(os.tmpdir(), "kz-hook-test-"));
const sid = "test-" + process.pid + "-" + Date.now();
try {
  fs.mkdirSync(path.join(root, ".kz"));
  const page = path.join(root, "index.html"), css = path.join(root, "app.css");
  fs.writeFileSync(page, "<!doctype html><title>t</title>");
  fs.writeFileSync(css, "body{}");
  const edit = (f, id = sid) => run({ hook_event_name: "PostToolUse", tool_name: "Edit", session_id: id, cwd: root, tool_input: { file_path: f } });
  const stop = (env, id = sid) => run({ hook_event_name: "Stop", session_id: id, cwd: root }, env);
  /* runs are stamped just after now, and every scenario below edits its own page, so a run logged
     for one scenario can never count for another, however fast the machine is */
  const logRun = (p, extra) => fs.appendFileSync(path.join(root, ".kz", "checks.jsonl"),
    JSON.stringify({ ts: Date.now() + 1, tool: "test", page: p, check: "layout-audit", failed: false, ...(extra || {}) }) + "\n");
  const own = (name) => { const f = path.join(root, name + ".html"); fs.writeFileSync(f, "<!doctype html><title>t</title>"); return f; };

  console.log("done gate");
  ok("no UI change: the agent may stop", stop() === null);
  edit(path.join(root, "README.md"));
  ok("a non-UI file does not count", stop() === null);
  edit(page); edit(css);
  let r = stop();
  ok("an unchecked page and stylesheet send the agent back", r && r.decision === "block" && /index\.html/.test(r.reason) && /app\.css/.test(r.reason), JSON.stringify(r));
  ok("the nudge names the runner beside the hook, the copy that logs", r && r.reason.includes(path.join(HERE, "..", "..", "kz-uicheck", "scripts", "run-checks.py")), r && r.reason);
  ok("the nudge is sent once, never in a loop", stop() === null);

  const sid2 = sid + "-b";
  edit(page, sid2); edit(css, sid2);
  logRun(path.join(root, "other.html"));
  r = stop({}, sid2);
  ok("a run on another page clears the stylesheet but not this page", r && /index\.html/.test(r.reason) && !/app\.css/.test(r.reason), JSON.stringify(r));

  const sid3 = sid + "-c", p3 = own("p3");
  edit(p3, sid3);
  logRun(p3);
  ok("a run on this page after the edit clears it", stop({}, sid3) === null);

  const sid6 = sid + "-f", p6 = own("p6");
  edit(p6, sid6);
  logRun(p6, { failed: true, first: "SMALL TOUCH TARGET | button" });
  r = stop({}, sid6);
  ok("a run that still fails sends the agent back", r && /still fails/.test(r.reason) && /layout-audit/.test(r.reason), JSON.stringify(r));
  const sid7 = sid + "-g", p7 = own("p7");
  edit(p7, sid7);
  logRun(p7, { failed: true });
  logRun(p7, { failed: false, ts: Date.now() + 50 });
  ok("a later passing run of the same check clears it", stop({}, sid7) === null);

  const sid8 = sid + "-h", p8 = own("p8");
  edit(p8, sid8);
  stop({}, sid8);
  run({ hook_event_name: "UserPromptSubmit", session_id: sid8, cwd: root, prompt: "now add a footer" });
  edit(p8, sid8);
  r = stop({}, sid8);
  ok("a follow-up request that changes the page again is gated again", r && r.decision === "block", JSON.stringify(r));

  const sid4 = sid + "-d", p4 = own("p4");
  edit(p4, sid4);
  ok("strict sends it back up to three times", [1, 2, 3, 4].map(() => stop({ KZ_HOOKS: "strict" }, sid4)).filter(Boolean).length === 3);
  const sid5 = sid + "-e", p5 = own("p5");
  edit(p5, sid5);
  ok("off says nothing", stop({ KZ_HOOKS: "off" }, sid5) === null);

  console.log("commit lint");
  const commit = (command, env) => run({ hook_event_name: "PreToolUse", tool_name: "Bash", session_id: sid, cwd: root, tool_input: { command } }, env);
  ok("a plain message passes", commit('git commit -m "fix: the filter closes on Escape"') === null);
  r = commit('git commit -m "fix: thing" -m "Co-Authored-By: Claude <noreply@anthropic.com>"');
  ok("a co-author trailer is refused", r && r.hookSpecificOutput && r.hookSpecificOutput.permissionDecision === "deny", JSON.stringify(r));
  r = commit('git commit -m "fix: thing" -m "Co-authored-by: Jane Lee <jane@example.com>"');
  ok("any co-author line is refused, not only one naming an AI", r && r.hookSpecificOutput && r.hookSpecificOutput.permissionDecision === "deny", JSON.stringify(r));
  r = commit("git commit -F - <<'EOF'\nfeat: x\n\nGenerated with [Claude Code](https://claude.com/claude-code)\nEOF");
  ok("a generated-with line in a heredoc is refused", r && r.hookSpecificOutput.permissionDecision === "deny", JSON.stringify(r));
  r = commit('git commit -m "docs: one \u2014 two"');
  ok("an em dash in the message is refused", r && /em dash/.test(r.hookSpecificOutput.permissionDecisionReason), JSON.stringify(r));
  ok("a command that is not a commit is ignored", commit('git log -m "Co-Authored-By: x"') === null);
  ok("off lets everything through", commit('git commit -m "Co-Authored-By: Claude"', { KZ_HOOKS: "off" }) === null);
  ok("strict refuses a staged em dash", commitProblems("fix: x", ["a \u2014 b"]).length === 1);

  console.log("installer");
  const before = { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo mine" }] }] }, model: "x" };
  const once = merge(JSON.parse(JSON.stringify(before)));
  const twice = merge(JSON.parse(JSON.stringify(once)));
  ok("installing twice changes nothing", JSON.stringify(once) === JSON.stringify(twice));
  ok("other hooks and settings are kept", once.model === "x" && once.hooks.Stop.some((g) => g.hooks.some((h) => h.command === "echo mine")));
  ok("every kz event is wired", ["UserPromptSubmit", "PreToolUse", "PostToolUse", "Stop"].every((e) => once.hooks[e]));
  ok("removing restores the original", JSON.stringify(strip(JSON.parse(JSON.stringify(once)))) === JSON.stringify(before));

  console.log("speed");
  const t = Date.now();
  for (let i = 0; i < 5; i++) { edit(page, sid + "-speed"); }
  const each = (Date.now() - t) / 5;
  ok("an edit hook takes under 250ms including Node start (" + Math.round(each) + "ms)", each < 250);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
  for (const f of fs.readdirSync(os.tmpdir())) { if (f.includes(sid)) { fs.rmSync(path.join(os.tmpdir(), f), { force: true }); } }
}
console.log(failures ? failures + " failure(s)" : "all passed");
process.exit(failures ? 1 : 0);
