#!/usr/bin/env node
/* The kz hook layer: the steps a skill can only ask for, done every time.

   One script, three events, read from a JSON payload on stdin (Claude Code's hook payload; any
   host that sends the same fields works):

   PostToolUse on Edit / Write / MultiEdit / NotebookEdit
     Records each UI file the session changed, with the time, in the system temp folder (one file
     per session id). Nothing is written into the project.

   Stop - the done gate
     Before the agent says it is done: every UI file changed this session must have a check run
     recorded in the project's .kz/checks.jsonl after its last edit (run-checks.py and
     kz-checks.mjs write that log when a .kz folder exists). An HTML file needs a run on that page;
     a stylesheet or script needs any run after it. A rule ledger (.kz/ledger.md) the session
     touched must report complete. If not, the agent is sent back once with the list and the
     command to run ("nudge", the default); with KZ_HOOKS=strict it is sent back up to three
     times; with KZ_HOOKS=off it says nothing. A gate that can loop forever strands a session,
     so it never blocks past those counts.

   PreToolUse on Bash, for `git commit`
     Refuses a commit message carrying a Co-authored-by line or any trailer naming an AI, a tool
     or a model, and a message with an em dash or other non-ASCII text. With KZ_HOOKS=strict it
     also refuses staged lines that add an em dash. The reason names the line, so the fix is one
     edit; KZ_HOOKS=off turns it off.

   Fast (no network, a few small files), exit status always 0, and an error inside it lets the
   tool call through: a broken hook must never stop work. Wiring: install.mjs and README.md. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

const MODE = (process.env.KZ_HOOKS || "nudge").toLowerCase();
const UI = /\.(html?|css|scss|sass|less|jsx?|tsx?|vue|svelte|astro)$/i;
const SKIP_PATH = /(^|[\\/])(node_modules|dist|build|\.next|out|coverage|\.git|\.kz)([\\/]|$)|\.(test|spec)\.[jt]sx?$|\.config\.[cm]?[jt]s$/i;

function sessionFile(id, kind) {
  return path.join(os.tmpdir(), "kz-" + kind + "-" + String(id || "none").replace(/[^\w.-]/g, "_").slice(0, 120) + ".json");
}
function readJSON(f, dflt) { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return dflt; } }
function writeJSON(f, v) { try { fs.writeFileSync(f, JSON.stringify(v)); } catch { /* temp folder unwritable: say nothing */ } }

/* the nearest .kz folder at or above dir, or null */
export function findKz(dir) {
  for (let d = path.resolve(dir || "."), i = 0; i < 40; i++) {
    const k = path.join(d, ".kz");
    try { if (fs.statSync(k).isDirectory()) { return k; } } catch { /* keep walking */ }
    const up = path.dirname(d);
    if (up === d) { break; }
    d = up;
  }
  return null;
}

function out(payload, obj) { process.stdout.write(JSON.stringify(obj)); process.exit(0); }

/* ---- PostToolUse: remember what changed ------------------------------------------------ */
function track(p) {
  const input = p.tool_input || {};
  const file = input.file_path || input.notebook_path || input.path;
  if (!file || !UI.test(file) || SKIP_PATH.test(file)) { return; }
  const f = sessionFile(p.session_id, "touched");
  const seen = readJSON(f, {});
  seen[path.resolve(p.cwd || ".", file)] = Date.now();
  writeJSON(f, seen);
}

/* ---- Stop: the done gate ---------------------------------------------------------------- */
/* touched files with no run after their last edit, and checks whose latest run after it failed */
export function unchecked(touched, checks) {
  const list = [], failing = [];
  for (const [file, at] of Object.entries(touched)) {
    if (!fs.existsSync(file)) { continue; }                               /* deleted since */
    const html = /\.html?$/i.test(file);
    const runs = checks.filter((c) => c.ts > at && (!html || (c.page && path.resolve(c.page) === file)));
    if (!runs.length) { list.push(file); continue; }
    const latest = {};
    for (const c of runs) { if (!latest[c.check] || c.ts >= latest[c.check].ts) { latest[c.check] = c; } }
    for (const c of Object.values(latest)) {
      if (c.failed) { failing.push(c.check + " on " + path.basename(c.page || file) + " (" + String(c.first || "").slice(0, 70) + ")"); }
    }
  }
  return { list, failing: [...new Set(failing)] };
}

function readChecks(kz) {
  if (!kz) { return []; }
  try {
    return fs.readFileSync(path.join(kz, "checks.jsonl"), "utf8").split("\n").filter(Boolean)
      .map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
}

function ledgerOpen(kz, since) {
  if (!kz) { return null; }
  const led = path.join(kz, "ledger.md");
  let st;
  try { st = fs.statSync(led); } catch { return null; }
  if (st.mtimeMs < since) { return null; }                                 /* not this session's */
  const script = path.join(HERE, "..", "..", "kz-uiuxrule", "scripts", "ledger.py");
  try {
    execFileSync(process.env.PYTHON || "python3", [script, "status", "--out", led], { timeout: 4000, stdio: "pipe" });
    return null;
  } catch (e) {
    return String(e.stdout || "").trim().split("\n").slice(0, 4).join(" / ") || "ledger.py status is not complete";
  }
}

function gate(p) {
  if (MODE === "off") { return; }
  const touched = readJSON(sessionFile(p.session_id, "touched"), {});
  if (!Object.keys(touched).length) { return; }
  const counter = sessionFile(p.session_id, "gate");
  const sent = readJSON(counter, { n: 0, total: 0 });
  const limit = MODE === "strict" ? 3 : 1;
  if (sent.n >= limit) { return; }                                         /* never loops */
  const kz = findKz(p.cwd || process.cwd());
  const first = Math.min(...Object.values(touched));
  const { list: missing, failing } = unchecked(touched, readChecks(kz));
  const ledger = ledgerOpen(kz, first);
  if (!missing.length && !failing.length && !ledger) { return; }
  const rel = (f) => { const r = path.relative(p.cwd || process.cwd(), f); return !r || r.startsWith("..") ? f : r; };
  /* the runner beside this hook: it is the copy that writes the log the gate reads. An agent
     that finds another copy on disk (an older install) gets one that logs nothing, and the gate
     sends it back for checks it did run. */
  const runner = path.join(HERE, "..", "..", "kz-uicheck", "scripts");
  const lines = ["KZ DONE GATE: not done yet."];
  if (missing.length) {
    lines.push("These UI files changed with no check run after the change: " + missing.slice(0, 8).map(rel).join(", ") +
      (missing.length > 8 ? " and " + (missing.length - 8) + " more" : "") + ".");
    lines.push("Run the pack's checks on the screen the work is on, once, with this copy (it records the run; another copy on disk may not): python \"" +
      path.join(runner, "run-checks.py") + "\" <page> --checks <the pack's> --width 375 (add --hash/--tap/--wait/--setup to reach the screen), or runChecks(page, [...]) from \"" +
      path.join(runner, "kz-checks.mjs") + "\" in a test. Fix what fails, then finish.");
    if (!kz) { lines.push("No .kz folder here, so no run can be recorded: `node <kz-skill>/hooks/install.mjs` creates it."); }
  }
  if (failing.length) { lines.push("The latest run still fails: " + failing.slice(0, 5).join("; ") + ". Fix it and re-run only that check."); }
  if (ledger) { lines.push("The rule ledger is open: " + ledger + "."); }
  lines.push("If a check cannot run here, say which and why in the reply instead.");
  writeJSON(counter, { n: sent.n + 1, total: (sent.total || 0) + 1 });
  out(p, { decision: "block", reason: lines.join("\n") });
}

/* ---- UserPromptSubmit: each new request gets its own nudge -------------------------------
   The count limits sends per request, not per session: a follow-up that changes the page again
   is gated again. The running total is kept for whoever measures the gate. */
function newPrompt(p) {
  const counter = sessionFile(p.session_id, "gate");
  const sent = readJSON(counter, null);
  if (sent && sent.n) { writeJSON(counter, { n: 0, total: sent.total || sent.n }); }
}

/* ---- PreToolUse Bash: the commit lint --------------------------------------------------- */
const TRAILER = /^\s*(co-authored-by|generated[- ]by|generated with|signed-off-by:\s*(claude|gpt|codex|copilot|cursor|ai\b))|\b(claude|anthropic|chatgpt|openai|copilot|codex|gemini)\b.*\b(noreply|generated|co-?author)/im;

export function commitProblems(message, stagedAdded) {
  const bad = [];
  for (const line of message.split("\n")) {
    if (TRAILER.test(line)) { bad.push("an AI or co-author trailer: \"" + line.trim().slice(0, 60) + "\""); }
    if (/\u2014/.test(line)) { bad.push("an em dash in \"" + line.trim().slice(0, 60) + "\" (use a hyphen)"); }
    else if (/[^\x00-\x7F]/.test(line)) { bad.push("non-ASCII text in \"" + line.trim().slice(0, 60) + "\""); }
  }
  for (const line of stagedAdded || []) {
    if (/\u2014/.test(line)) { bad.push("a staged line adds an em dash: \"" + line.trim().slice(0, 60) + "\""); break; }
  }
  return bad;
}

function messageOf(cmd, cwd) {
  const parts = [];
  const re = /(?:^|\s)(?:-m|--message)(?:=|\s+)("(?:[^"\\]|\\.)*"|'[^']*'|\S+)/g;
  for (let m; (m = re.exec(cmd));) { parts.push(m[1].replace(/^["']|["']$/g, "").replace(/\\"/g, '"')); }
  const heredoc = /<<-?\s*'?(\w+)'?\s*\n([\s\S]*?)\n\1/.exec(cmd);
  if (heredoc) { parts.push(heredoc[2]); }
  const file = /(?:^|\s)(?:-F|--file)(?:=|\s+)(\S+)/.exec(cmd);
  if (file && file[1] !== "-") { try { parts.push(fs.readFileSync(path.resolve(cwd, file[1]), "utf8")); } catch { /* unreadable: nothing to lint */ } }
  return parts.join("\n");
}

function lint(p) {
  if (MODE === "off") { return; }
  const cmd = (p.tool_input && p.tool_input.command) || "";
  if (!/\bgit\b[^|;&]*\bcommit\b/.test(cmd)) { return; }
  const cwd = p.cwd || process.cwd();
  let staged = [];
  if (MODE === "strict") {
    try {
      staged = execFileSync("git", ["diff", "--cached", "-U0"], { cwd, timeout: 3000, encoding: "utf8" })
        .split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
    } catch { staged = []; }
  }
  const bad = commitProblems(messageOf(cmd, cwd), staged);
  if (!bad.length) { return; }
  out(p, { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny",
    permissionDecisionReason: "KZ COMMIT LINT: " + bad.slice(0, 5).join("; ") + ". Fix the message (or the staged line) and commit again." } });
}

/* ---- dispatch ------------------------------------------------------------------------- */
function main(raw) {
  let p = {};
  try { p = JSON.parse(raw || "{}"); } catch { return; }
  const ev = p.hook_event_name || "";
  const tool = p.tool_name || "";
  if (ev === "PostToolUse" && /^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool)) { track(p); }
  else if (ev === "Stop" || ev === "SubagentStop") { if (ev === "Stop") { gate(p); } }
  else if (ev === "PreToolUse" && tool === "Bash") { lint(p); }
  else if (ev === "UserPromptSubmit") { newPrompt(p); }
}

function isMain() {
  try { return Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}

if (isMain()) {
  let raw = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (c) => { raw += c; });
  process.stdin.on("end", () => { try { main(raw); } catch { /* never fail a tool call */ } process.exit(0); });
  setTimeout(() => { if (!raw) { process.exit(0); } }, 2000).unref?.();
}
