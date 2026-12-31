#!/usr/bin/env python3
"""kz-judge: the UI rules a script cannot measure, judged by a small decision model instead of the agent.

    python judge.py check page.html            judge one page (calibrates first if it never has)
    python judge.py calibrate                  re-run the labelled examples for the engine in use
    python judge.py check page.html --strict   exit 1 on findings (they are advisories by default)
    python judge.py calibrate --strict         exit 1 if a question has no engine that passed its examples
    python judge.py engines                    whether this machine has the engine

Two engines. Laya (github.com/NandhaKishorM/laya), a local model: free, offline, slower to load, found
through LAYA_PYTHON, then C:\\Harness\\engine\\laya, then this Python if it can import laya. And lexicon
(lexicon.py): word lists and patterns, always present, no install. Each question goes to the first engine
that passed calibration on it, Laya first; a question no engine passed is not asked.

The page's text facts (error messages, button labels, empty states, delete confirmations) are read in
headless Chrome; the questions are in questions.py. Costs no tokens of the agent that runs it: only the
findings come back. Nothing leaves the machine, apart from Laya downloading its checkpoint on first use.
"""
import argparse
import hashlib
import importlib.util
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from questions import QUESTIONS  # noqa: E402
import lexicon  # noqa: E402

for _s in (sys.stdout, sys.stderr):      # page text may hold any script; a Windows pipe defaults to cp1252
    _s.reconfigure(encoding="utf-8", errors="replace")
CAL_FILE = os.path.join(os.path.expanduser("~"), ".kz", "judge-calibration.json")
MARGIN = 0.05                       # an example within this of the threshold counts as not separated

EXTRACT = r"""(function () {
  var out = { error: [], button: [], empty: [], confirm: [] };
  function txt(e) { return (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function vis(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function add(k, t) { if (t && t.length > 1 && t.length < 400 && out[k].indexOf(t) < 0) { out[k].push(t); } }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (e) { if (!e.closest('[data-judge="skip"]')) { fn(e); } }); }
  each('[role=alert],[aria-live=assertive],.error,.err,.error-message,[id$="Err"],[id$="-error"]', function (e) { add('error', txt(e)); });
  each('button,[role=button],input[type=submit],input[type=button]', function (e) {
    if (!vis(e) || e.closest('th')) { return; }      /* a sort button is named by its column */
    add('button', (e.getAttribute('aria-label') || txt(e) || e.value || '').trim());
  });
  each('.empty,[class*="empty"],[data-empty],.no-results', function (e) { add('empty', txt(e)); });
  each('dialog,[role=alertdialog],[role=dialog][aria-modal=true]', function (e) {
    var t = txt(e); if (/\b(delete|remove|clear|reset|wipe|discard|erase)\b/i.test(t)) { add('confirm', t); }
  });
  return out;
})()"""


# ---------------------------------------------------------------------------------------- engines
def laya_python():
    for p in [os.environ.get("LAYA_PYTHON"), r"C:\Harness\engine\laya\venv\Scripts\python.exe",
              os.path.expanduser(r"~\laya\venv\Scripts\python.exe"), os.path.expanduser("~/laya/venv/bin/python")]:
        if p and os.path.exists(p):
            return p
    return sys.executable if importlib.util.find_spec("laya") else None


def available():
    return (["laya"] if laya_python() else []) + ["lexicon"]


def noul(spec):
    """The question as Laya takes it: instructions plus the optional true/false criteria."""
    q = {"type": "noul", "instructions": spec["ask"]}
    if spec.get("criteria"):
        q["criteria"] = spec["criteria"]
    return q


def ask_laya(items):
    """items: [(id, text, question spec)] -> ({id: p_yes}, model, notes). Each text is its own state, so one
    page string cannot steer the answer about another."""
    job = json.dumps({"items": [{"id": i, "text": t, "q": noul(spec)} for i, t, spec in items]})
    r = subprocess.run([laya_python(), os.path.join(HERE, "laya_worker.py")], input=job, capture_output=True,
                       text=True, encoding="utf-8", errors="replace", timeout=900)
    line = [ln for ln in r.stdout.splitlines() if ln.startswith("{")]
    if not line:
        sys.exit("laya did not answer:\n" + r.stderr[-800:])
    out = json.loads(line[-1])
    return out["answers"], out["model"], []


def ask_lexicon(items):
    return {i: lexicon.answer(spec_id(spec), t) for i, t, spec in items}, "lexicon " + lexicon.VERSION, []


def spec_id(spec):
    return [k for k, v in QUESTIONS.items() if v is spec][0]


def ask(engine, items):
    return ask_lexicon(items) if engine == "lexicon" else ask_laya(items)


# ------------------------------------------------------------------------------------ calibration
def fingerprint():
    return hashlib.sha256(json.dumps([QUESTIONS, MARGIN, lexicon.VERSION], sort_keys=True).encode()).hexdigest()[:12]


def calibrate(engine):
    items = []
    for qid, q in QUESTIONS.items():
        for side in ("good", "bad"):
            for n, t in enumerate(q[side]):
                items.append(("%s|%s|%d" % (qid, side, n), t, q))
    answers, model, _ = ask(engine, items)
    result = {}
    for qid, q in QUESTIONS.items():
        good = [answers["%s|good|%d" % (qid, n)] for n in range(len(q["good"]))]
        bad = [answers["%s|bad|%d" % (qid, n)] for n in range(len(q["bad"]))]
        result[qid] = {"trusted": min(good) >= q["threshold"] + MARGIN and max(bad) <= q["threshold"] - MARGIN,
                       "good_min": round(min(good), 3), "bad_max": round(max(bad), 3)}
    cal = load_cal()
    cal[engine] = {"model": model, "questions": fingerprint(), "results": result}
    os.makedirs(os.path.dirname(CAL_FILE), exist_ok=True)
    tmp = CAL_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(cal, f, indent=1)
    os.replace(tmp, CAL_FILE)
    return cal[engine]


def load_cal():
    try:
        with open(CAL_FILE, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def calibration_for(engine):
    c = load_cal().get(engine)
    if not c or c.get("questions") != fingerprint():     # never calibrated, or the questions changed
        if engine != "lexicon":                            # the lexicon calibrates in milliseconds, so silently
            print("calibrating %s on the labelled examples first..." % engine)
        c = calibrate(engine)
    return c


# ------------------------------------------------------------------------------------- the page
def find_chrome():
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    for c in [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]:
        if os.path.exists(c):
            return c
    for name in ("google-chrome", "chromium", "chromium-browser", "chrome"):
        if shutil.which(name):
            return shutil.which(name)
    sys.exit("Chrome or Chromium not found. Set the CHROME environment variable to its path.")


def facts(page):
    doc = open(page, encoding="utf-8", errors="replace").read()
    base = '<base href="%s/">' % Path(os.path.abspath(page)).parent.as_uri().rstrip("/")
    runner = ("<script>window.addEventListener('load',function(){var p=document.createElement('pre');"
              "p.id='kz-judge-facts';p.textContent=JSON.stringify(%s);document.body.appendChild(p);});</script>"
              % EXTRACT)
    m = re.search(r"<head[^>]*>", doc, re.I)
    doc = doc[:m.end()] + base + doc[m.end():] if m else base + doc
    k = doc.lower().rfind("</body>")
    doc = doc[:k] + runner + doc[k:] if k >= 0 else doc + runner
    tmp = tempfile.mkdtemp(prefix="kz-judge-")
    try:
        f = os.path.join(tmp, "page.html")
        open(f, "w", encoding="utf-8").write(doc)
        r = subprocess.run([find_chrome(), "--headless=new", "--disable-gpu", "--no-first-run",
                            "--user-data-dir=" + os.path.join(tmp, "profile"),
                            "--virtual-time-budget=10000", "--dump-dom", Path(f).as_uri()],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=300)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)              # leave nothing behind
    m = re.search(r'<pre id="kz-judge-facts">(.*?)</pre>', r.stdout, re.S)
    if not m:
        sys.exit("could not read the page's text. Chrome said:\n" + r.stderr[-800:])
    return json.loads(html.unescape(m.group(1)))


# ------------------------------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description="Judge the UI rules a script cannot measure.")
    ap.add_argument("cmd", choices=["check", "calibrate", "engines"])
    ap.add_argument("page", nargs="?")
    ap.add_argument("--engine", choices=["auto", "laya", "lexicon"], default="auto")
    ap.add_argument("--strict", action="store_true", help="exit 1 when there are findings")
    a = ap.parse_args()

    have = available()
    if a.cmd == "engines":
        print("available: " + ", ".join(have))
        return
    engines = have if a.engine == "auto" else ([a.engine] if a.engine in have else [])
    if not engines:
        print("judge skipped: %s is not available. Install laya (pip install laya) or set LAYA_PYTHON." % a.engine)
        sys.exit(2)

    if a.cmd == "calibrate":
        for engine in engines:
            c = calibrate(engine)
            print("%s (%s):" % (engine, c["model"]))
            for qid, res in c["results"].items():
                print("  %-26s %s  good >= %.2f, bad <= %.2f" % (qid, "trusted" if res["trusted"] else "NOT TRUSTED",
                                                                  res["good_min"], res["bad_max"]))
        orphan = [q for q in QUESTIONS if not any(load_cal()[e]["results"][q]["trusted"] for e in engines)]
        if orphan:
            print("no engine is trusted with: " + ", ".join(orphan))
            sys.exit(1 if a.strict else 0)            # CI: a question nobody can answer is a failure
        return

    if not a.page:
        sys.exit("check needs a page: judge.py check page.html")
    if not os.path.isfile(a.page):
        sys.exit("no such page: " + a.page)
    found = facts(a.page)
    cals = {e: calibration_for(e) for e in engines}
    owner = {}                                     # each question to the first engine trusted with it
    for qid in QUESTIONS:
        for e in engines:
            if cals[e]["results"].get(qid, {}).get("trusted"):
                owner[qid] = e
                break
    if not owner:
        print("%s: no question is trusted on %s, so nothing was judged. See `judge.py calibrate`."
              % (os.path.basename(a.page), ", ".join(engines)))
        sys.exit(2 if a.strict else 0)

    print("%s judged by %s" % (os.path.basename(a.page),
                               ", ".join("%s (%s)" % (e, cals[e]["model"]) for e in engines if e in owner.values())))
    for e in engines:
        mine = [q for q in QUESTIONS if owner.get(q) == e]
        if mine:
            print("  %s asks: %s" % (e, ", ".join(mine)))
    skipped = [q for q in QUESTIONS if q not in owner]
    if skipped:
        print("  not asked (no engine passed their labelled examples): " + ", ".join(skipped))
    findings = []
    for e in engines:
        items = []
        for qid in [q for q in QUESTIONS if owner.get(q) == e]:
            for n, t in enumerate(found.get(QUESTIONS[qid]["kind"], [])):
                items.append(("%s|%d" % (qid, n), t, QUESTIONS[qid]))
        if not items:
            continue
        answers, _, notes = ask(e, items)
        for iid, text, _ in items:
            qid = iid.split("|")[0]
            if answers[iid] < QUESTIONS[qid]["threshold"]:
                findings.append("%s | %s | %s (%s, p=%.2f) | \"%s\"" % (QUESTIONS[qid]["rule"], qid,
                                QUESTIONS[qid]["finding"], e, answers[iid], text[:80]))
        for n in notes:
            print("  " + n)
    print("  read: " + ", ".join("%d %s" % (len(v), k) for k, v in found.items()))
    for f in findings:
        print("  " + f)
    print("%d finding(s)%s" % (len(findings), "" if a.strict else " (advisory)"))
    sys.exit(1 if a.strict and findings else 0)


if __name__ == "__main__":
    main()
