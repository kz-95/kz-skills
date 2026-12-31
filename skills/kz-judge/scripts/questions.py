"""Every judgement kz-judge asks, in one reviewed place: the question, the rule it serves, the threshold,
and the labelled examples that decide whether an engine is trusted with it. The first four good and four
bad examples of each question were written first; the next four of each were added later, in other words
and shapes, when the lexicon engine was written. They are a second set by the same hand, not a blind test:
an engine that passes both has passed more than four examples, not proven it generalises.

A question is asked of an engine only after that engine has sorted every labelled example to the right side
of the threshold (`judge.py calibrate`). An engine that cannot tell the examples apart is not asked; its
answer would be noise dressed as a finding.

Each question is a yes/no (noul) phrased so that YES means the text is GOOD. Optional "criteria" spell out
what true and false look like; on a short text they decide whether the engine can tell the cases apart. A finding is raised when the
probability is under the threshold.
"""

QUESTIONS = {
    "error-says-fix": {
        "rule": "K1",
        "kind": "error",
        "ask": "Does `text` say both what went wrong and what the person should do to fix it?",
        "finding": "error message does not say what went wrong and what to do next",
        "threshold": 0.5,
        "good": [
            "Phone number is missing a digit: enter 10 or 11 digits, for example 012-345 6789.",
            "The file is over 5 MB. Choose a smaller file or compress it, then upload again.",
            "Site is needed before this can be saved. Type the site name in the Site field.",
            "Your session expired after 30 minutes idle. Sign in again to continue.",
         "Card was declined by the bank. Use another card or call the number on the back of it.", "That email is already used by another account. Sign in instead, or use a different email.", "Password must have 8 characters or more. Add 3 more to continue.", "Upload timed out at 40%. Check your connection, then upload the file again."],
        "bad": [
            "Something went wrong.",
            "Error 500.",
            "Invalid input.",
            "Oops! Please try again later.",
         "We could not complete your request.", "Error: 0x80070057", "Please try again.", "Something went wrong on our side."],
    },
    "button-names-action": {
        "rule": "K1",
        "kind": "button",
        "ask": "Does the button label `text` name a specific action?",
        "criteria": {"true": "a verb with its object, like Save quotation or Export to CSV",
                     "false": "a generic reply or prompt, like OK, Yes, Go or Click here"},
        "finding": "button label does not name its action",
        "threshold": 0.5,
        "good": ["Save quotation", "Delete 3 jobs", "Send invoice", "Export to CSV", "Create job", "Download report", "Approve 2 requests", "Schedule visit", "Add site"],
        "bad": ["OK", "Click here", "Yes", "Go", "Submit", "Confirm", "Continue", "Click me"],
    },
    "empty-says-how-to-start": {
        "rule": "K1",
        "kind": "empty",
        "ask": "Does the empty-state text `text` tell the person what to do next to get content here?",
        "finding": "empty state does not say how to start",
        "threshold": 0.5,
        "good": [
            "No jobs match. Clear a filter or the search.",
            "No quotations yet. Create one with New quotation.",
            "Nothing scheduled this week. Drag a job onto a day to schedule it.",
            "No customers found. Check the spelling or add a new customer.",
         "No invoices this month. Send one from a finished job.", "Your team is empty. Invite people by email.", "No photos yet. Upload some, or take one with the camera.", "No matches for that filter. Remove it to see every site."],
        "bad": ["No data.", "Empty.", "Nothing here.", "No results.", "Nothing to show.", "No items found.", "You have no notifications.", "List is empty."],
    },
    "confirm-names-target": {
        "rule": "S2",
        "kind": "confirm",
        "ask": "Does `text` name the specific thing that will be deleted, removed or cleared - by its name, its ID or how many there are?",
        "finding": "delete confirmation does not name what will be deleted",
        "threshold": 0.5,
        "good": [
            "Delete job Taman Sri Indah P2 reroof? This cannot be undone.",
            "Remove 3 selected quotations (Q-104, Q-107, Q-112)?",
            "Delete customer Lim Ah Kow and their 2 open jobs?",
            "Clear all 14 items from the Bandar Baru Lot 14 order?",
         "Delete the 5 photos you selected?", "Remove Ahmad Faiz from the Kepong crew?", "Delete invoice INV-2207? It goes to the bin for 30 days.", "Clear every filter on the Sites table?"],
        "bad": [
            "Are you sure?",
            "Delete this item?",
            "Do you want to continue?",
            "This action cannot be undone. Proceed?",
         "Delete it?", "Are you sure you want to remove this?", "This will be deleted permanently.", "Really clear all?"],
    },
}


# every question must point at the text it judges
assert all("`text`" in q["ask"] for q in QUESTIONS.values()), "each ask must reference `text`"
