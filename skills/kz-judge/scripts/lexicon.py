"""The lexicon engine: kz-judge's questions answered by word lists and patterns, with no model, no install
and no network. Always available, so the judge asks something on every machine.

It reads words literally. It knows the verbs that start an instruction, the generic phrases that say
nothing ("Something went wrong", "OK", "No data"), and the shapes a named target takes (a count, an ID, a
name in capitals). It does not understand paraphrase, so it is held to the same calibration gate as any
engine (judge.py calibrate): a question it cannot answer on every labelled example is not asked. Its
answers are probabilities only in form: 0.9 for yes, 0.3 for half a yes, 0.1 or 0.05 for no.
"""
import re

VERSION = "3"

# verbs that open an instruction or name an action, lower case
VERBS = set("""
add allow apply approve archive ask assign attach book browse buy call cancel change check choose clear
close collapse compress confirm connect contact continue copy correct create crop cut delete deselect
disable discard dismiss download drag drop duplicate edit email enable enter expand export fill filter find
finish fix generate hide import install invite join keep learn load log mark merge move name open pause pay
pick pin plan post preview print publish read reconnect record reduce refresh reject reload remove rename
reopen reorder replace reply request reschedule reset resize restart restore resume retry return review
revoke rotate run save scan schedule search see select send set share shorten show sign skip sort split
start stop submit switch sync tag take tap toggle try turn type undo unlock unpin update upgrade upload use
verify view wait write zoom
""".split())
# replies and prompts that name no action
GENERIC_BUTTONS = {"ok", "okay", "yes", "no", "go", "submit", "continue", "proceed", "confirm", "click here",
                   "tap here", "click", "here", "next", "done", "accept", "sure", "fine"}
# ("More" is not generic: it is the overflow slot rules L9 and N3 ask for, and names where the rest went)
# a message that says only that something failed
GENERIC_ERRORS = re.compile(r"something went wrong|an error (has )?occurred|unknown error|unexpected error|"
                            r"^\s*error\s*\d*\s*\.?\s*$|^\s*invalid( input| value| data)?\s*\.?\s*$|^\s*oops\b|"
                            r"^\s*failed\s*\.?\s*$|^\s*error\b[^a-z]*$", re.I)
# a specific problem: a field or thing, and what is wrong with it
PROBLEM = re.compile(r"\b(is|are|was|were)\s+(missing|over|under|needed|required|too\s+\w+|not\s+\w+|"
                     r"already\s+\w+|empty|invalid|expired|full|taken|locked|offline|unavailable|in use)\b|"
                     r"\bnot an? (valid|known|recogni[sz]ed|supported|real)\b|"
                     r"\b(expired|missing|exceeds?|too (long|short|large|big|small|many|few)|not found|"
                     r"doesn't match|does not match|can't be|cannot be|must be|must have|already (exists|taken|used)|"
                     r"no longer|was declined|was rejected|timed out|ran out|lost (the )?connection|"
                     r"did not \w+|didn't \w+|failed to \w+|could not \w+|couldn't \w+)\b|"
                     r"\b\d+\s*(mb|kb|gb|characters?|digits?|minutes?|seconds?|items?|%)\b", re.I)
# the fix said as a requirement of the thing: "it needs an @ and a domain", "the code must be 6 digits"
FIX_STATED = re.compile(r"\b(it|this|that|the \w+)\s+(needs?|requires?|must (have|include|be|start|end))\b", re.I)
# a generic "try again" is half an instruction: it says to act, not how to fix it
WEAK_ACTION = re.compile(r"\b(please\s+)?try again( later)?\b", re.I)
# empty states that only say there is nothing
UI_WORDS = {"cancel", "delete", "remove", "clear", "reset", "ok", "yes", "no", "close", "keep", "confirm",
            "discard", "back", "undo", "proceed", "continue", "wipe", "erase", "this", "are", "do", "you",
            "the", "it", "all", "are", "is", "will", "cannot", "can't", "be", "undone", "permanently"}


def _clauses(text):
    """the starts of sentences and clauses, where an instruction's verb would be"""
    return [c.strip() for c in re.split(r"[.:;!?\n]|,\s+(?:then|and)\s+|\s+-\s+|,\s+", text) if c.strip()]


def _instruction(text):
    """an imperative: a clause opening with an action verb, after an optional please or then. A page's
    line breaks reach us as spaces, so a capitalised verb straight after a lower-case word ("No quotations
    yet Create one") also opens a clause."""
    for m in re.finditer(r"(?<=[a-z0-9]) ([A-Z][a-z]+)\b", text):
        if m.group(1).lower() in VERBS:
            return True
    for c in _clauses(text):
        w = re.findall(r"[A-Za-z']+", c.lower())
        while w and w[0] in ("please", "then", "or", "and", "just", "first"):
            w = w[1:]
        if w and w[0] in VERBS and not (w[0] == "try" and WEAK_ACTION.search(c) and len(w) <= 4):
            return True
    return bool(re.search(r"\bwith (the )?[A-Z][\w ]{2,30}\b|\bfor example\b", text))


def _target(text):
    """a named target: a count, an ID, a quoted name, or a name in capitals that is not a UI word"""
    if re.search(r"\b\d+\b|\b[A-Z]{1,4}-\d+\b|[\"'][^\"']{2,}[\"']", text):
        return True
    for sentence in re.split(r"[.?!]\s+", text):
        words = re.findall(r"[A-Za-z][\w'-]*", sentence)
        for w in words[1:]:                                   # a capital after a sentence's first word
            if w[0].isupper() and w.lower() not in UI_WORDS:
                return True
    return False


def answer(qid, text):
    t = (text or "").strip()
    low = re.sub(r"[^\w\s]", "", t.lower()).strip()
    if qid == "error-says-fix":
        problem = bool(PROBLEM.search(t)) and not GENERIC_ERRORS.search(t)
        action = _instruction(t) or bool(FIX_STATED.search(t))
        return 0.9 if problem and action else 0.3 if (problem or action) else 0.05
    if qid == "button-names-action":
        if low in GENERIC_BUTTONS or re.match(r"^(click|tap|press) (here|me)$", low):
            return 0.05
        w = low.split()
        if w and w[0] in VERBS:
            return 0.9 if len(w) >= 2 else 0.6              # a bare verb names an action, its object is the context
        return 0.6                                            # a noun label (Home, Settings): not judged here
    if qid == "empty-says-how-to-start":
        return 0.9 if _instruction(t) else 0.1
    if qid == "confirm-names-target":
        return 0.9 if _target(t) else 0.1
    return 0.5          # a question the lexicon has no rule for: on the threshold, so calibration never trusts it
