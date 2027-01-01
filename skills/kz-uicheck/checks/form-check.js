/* form-check.js - paste into the browser console on any page (rules F1, F2, F7, F10, F11, H1).

   Reads every form's fields, then exercises them the way a person would, and reports:

     NOLABEL    a field with no label of its own: no <label for>, no wrapping label, no aria-label or
                aria-labelledby. A placeholder is not a label; it disappears when the person types. (F2)
     TYPE       a field about an email, phone or address that is type="text", so the phone shows the wrong
                keyboard and autofill offers nothing. (F2)
     KEYBOARD   a field that takes digits (a card number, a code, a PIN) or an amount opens the letter keyboard: no
                inputmode, or a code as type="number". (F10)
     EAGER      the field flags an error while it is still being typed into: one character and it is red. (F2)
     NONUDGE    a required field was left empty on the way out and nothing changed: no mark, no message. (F1)
     SUBMIT     submitting with required fields empty did not put the cursor in the first empty one. (F1)
     NOCOUNT    (advisory) that submit did not say how many fields are missing. (F1)
     REQMARK    (advisory) a required field's label does not say so, or an optional one is not marked optional
                in a form that has required ones. (F1)
     PRETICK    a checkbox or switch ticked on load whose label or row carries a price ("+$4.99", "RM 12",
                "5 EUR"): an extra that costs money, chosen for the person before they touched it. A failure
                on a page with a pay, checkout, buy, subscribe or place-order control; elsewhere (a saved
                setting shown as on) an advisory, since H1 says nothing outside a buying flow. (H1)
     UNEVEN     (advisory) an Accept, Allow or Agree control with no Reject, Decline or "Necessary only"
                beside it, or one under half its size: refusing takes a detour. Consent words only, so
                "Sign in" beside "Create account" is never read as a yes and a no. (H1)
     DROPONLY   words asking for files to be dropped ("Drop files here") with no file input inside the zone or
                labelled by it, so a keyboard or a phone cannot pick a file at all. (F11)
     PASTE      a code drawn as four or more one-character boxes keeps one character of a pasted code instead of
                spreading it across the boxes. (F10)
     REFUSEDFORMAT  a phone (type="tel") or card number (autocomplete="cc-number") field takes the bare digits
                but refuses the same digits written with spaces or dashes (a phone also with brackets).
                Strip them, then check. (F7)

   It types into and leaves fields, and attempts one submit per form with its required fields empty (the
   submit is cancelled so nothing is sent, but the page's own handler runs). Run it on a fresh page, and
   reload afterwards: it leaves the error states it provoked showing. Opt a form or field out with
   data-form-check="skip". A form with data-confirm (a sensitive step that wants a deliberate submit) is
   not submitted. Returns a promise of the problem list. */
(async function formCheck() {
  var problems = [], advisory = [];
  var wait = function (ms) {
    if (!document.hidden) { return new Promise(function (r) { setTimeout(r, ms); }); }   /* a visible page, or a headless run with virtual time */
    return new Promise(function (r) {          /* setTimeout is throttled in a hidden tab; a message channel is not */
      var end = performance.now() + ms, ch = new MessageChannel();
      ch.port1.onmessage = function () { if (performance.now() >= end) { r(); } else { ch.port2.postMessage(0); } };
      ch.port2.postMessage(0);
    });
  };
  function visible(el) {
    var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
  }
  function skipped(el) { return !!el.closest('[data-form-check="skip"], [inert], [hidden]'); }
  function name(el) { return el.id ? '#' + el.id : (el.name || el.getAttribute('aria-label') || el.tagName.toLowerCase()); }
  function setValue(el, v) {
    var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function labelText(el) {
    var t = '';
    if (el.id) { var l = document.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id) + '"]'); if (l) { t += ' ' + l.textContent; } }
    var w = el.closest('label'); if (w) { t += ' ' + w.textContent; }
    var by = el.getAttribute('aria-labelledby');
    if (by) { by.split(/\s+/).forEach(function (i) { var n = document.getElementById(i); if (n) { t += ' ' + n.textContent; } }); }
    t += ' ' + (el.getAttribute('aria-label') || '');
    return t.replace(/\s+/g, ' ').trim();
  }
  /* what a person could see change around a field: its marks, its message, its border */
  function sig(el) {
    var cs = getComputedStyle(el), box = el.parentElement && el.parentElement.parentElement && !/FORM|BODY/.test(el.parentElement.parentElement.tagName) ? el.parentElement.parentElement : el.parentElement;
    return [el.getAttribute('aria-invalid') === 'true', cs.borderTopColor, cs.boxShadow, cs.outlineColor + cs.outlineStyle, box ? box.innerText : '', el.validationMessage && el.matches(':user-invalid') ? 'u' : ''].join('|');
  }
  function isHidden(el) { return el.type === 'hidden' || el.type === 'submit' || el.type === 'button' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'file' || el.type === 'range' || el.type === 'color' || el.type === 'password'; }

  /* A border that is still transitioning from the focus ring reads as "something changed". Freeze transitions. */
  var freeze = document.createElement('style');
  freeze.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
  document.head.appendChild(freeze);

  /* ---- H1: a buying flow chooses nothing that costs money, and no sits beside yes ----------------
     Read before anything below types or submits, so a ticked box here is ticked on load. */
  var money = /[$\u20ac\u00a3\u00a5\u20b9]\s?\d|\d\s?[\u20ac\u00a3]|\b(RM|USD|EUR|GBP|MYR|SGD|AUD|CAD|JPY|INR)\s?\d|\d\s?(USD|EUR|GBP|MYR|SGD|AUD|CAD|JPY|INR)\b/;
  function flat(el) { return el ? (el.innerText || el.value || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim() : ''; }
  var ctls = Array.prototype.filter.call(document.querySelectorAll('button, a[href], [role="button"], input[type="submit"], input[type="button"]'), function (el) { return visible(el) && !skipped(el); });
  var buying = ctls.some(function (el) { return /\b(pay|check ?out|buy|subscribe|place (an |my |your )?order)\b/i.test(flat(el)); });
  Array.prototype.forEach.call(document.querySelectorAll('input[type="checkbox"], [role="switch"]'), function (c) {
    var on = c.tagName === 'INPUT' ? c.checked : c.getAttribute('aria-checked') === 'true';
    var lab = (c.labels && c.labels[0]) || null;
    if (!on || c.disabled || skipped(c) || !(visible(c) || (lab && visible(lab)))) { return; }
    /* the option's own row: a box that also holds another control is the form, and its total is not this option's price */
    var row = c.closest('li, tr, [role="row"], [role="listitem"]') || c.parentElement;
    if (row && row.querySelectorAll('input, select, textarea, button, a[href], [role="switch"], [role="button"]').length > 1) { row = null; }
    if (money.test(labelText(c) + ' ' + flat(row) + ' ' + (c.tagName === 'INPUT' ? '' : flat(c)))) {
      (buying ? problems : advisory).push('PRETICK | ' + name(c) + ' | ticked on load, and it costs money: "' + (flat(lab) || flat(row) || labelText(c)) + '" (' +
        (buying ? 'start it unticked; the person adds it)' : 'no pay, checkout, buy or subscribe control here, so read as a saved setting; in a buying flow start it unticked)'));
    }
  });
  var yes = /^(i\s+)?(accept|allow|agree)\b/i;
  var no = /^(reject|decline|deny|refuse|disagree|no,? thanks?|no thank you|don.?t allow|do not allow|continue without)\b|\b(necessary|essential)\b.*\bonly\b|\bonly\b.*\b(necessary|essential)\b/i;
  function area(el) { var r = el.getBoundingClientRect(); return r.width * r.height; }
  var asked = {};   /* one report per label: a banner repeated per section is one problem */
  ctls.filter(function (a) { var t = flat(a); return t.length <= 40 && yes.test(t) && !no.test(t); }).forEach(function (a) {
    /* beside it: the nearest box round it that holds another control (its row, else the banner) */
    var box = a.parentElement;
    while (box && box !== document.body && !ctls.some(function (el) { return el !== a && box.contains(el); })) { box = box.parentElement; }
    var nos = ctls.filter(function (el) { return box && box.contains(el) && no.test(flat(el)); }).sort(function (x, y) { return area(y) - area(x); });
    if (asked[flat(a)]) { return; }
    if (!nos.length) {
      asked[flat(a)] = 1;
      advisory.push('UNEVEN | "' + flat(a) + '" | no reject or decline control beside it, so refusing takes a detour (put "Reject all" beside it, the same size)');
    } else if (area(nos[0]) < 0.5 * area(a)) {
      asked[flat(a)] = 1;
      advisory.push('UNEVEN | "' + flat(a) + '" vs "' + flat(nos[0]) + '" | the refusal is ' + Math.round(100 * area(nos[0]) / area(a)) + '% of the size of the acceptance (make them equals)');
    }
  });
  /* ---- end H1 ---------------------------------------------------------------------------------- */

  var forms = Array.prototype.filter.call(document.querySelectorAll('form'), function (f) { return visible(f) && !skipped(f); });
  /* fields that sit in no <form> (a search box, a field wired by script) are checked as one group: they
     still need a label, the right type, and no scolding while typed into. They are never submitted. */
  var orphans = Array.prototype.filter.call(document.querySelectorAll('input, textarea, select'), function (el) { return !el.form && !el.disabled && el.type !== 'hidden' && visible(el) && !skipped(el); });
  var loose = { _orphans: orphans, id: '', hasAttribute: function () { return true; }, querySelectorAll: function () { return orphans; }, parentElement: null, innerText: '', loose: true };
  if (orphans.length) { forms.push(loose); }
  var fieldsRead = 0;

  for (var fi = 0; fi < forms.length; fi++) {
    var form = forms[fi], fname = form.loose ? '(no form)' : (form.id ? '#' + form.id : 'form' + fi);
    var fields = Array.prototype.filter.call(form.querySelectorAll('input, textarea, select'), function (el) {
      return !el.disabled && el.type !== 'hidden' && visible(el) && !skipped(el);
    });
    var required = fields.filter(function (el) { return el.required || el.getAttribute('aria-required') === 'true'; });
    fieldsRead += fields.length;

    /* labels, types, marks: reads only */
    fields.forEach(function (el) {
      if (el.type === 'submit' || el.type === 'button') { return; }
      var lab = labelText(el), hay = (el.id + ' ' + el.name + ' ' + (el.getAttribute('autocomplete') || '') + ' ' + lab + ' ' + (el.placeholder || '')).toLowerCase();
      if (!lab) { problems.push('NOLABEL | ' + fname + ' ' + name(el) + ' | no label, aria-label or aria-labelledby (a placeholder is not a label)'); }
      if (el.tagName === 'INPUT' && el.type === 'text') {
        var want = /e-?mail/.test(hay) ? 'email' : /\b(phone|mobile|tel|whatsapp)\b/.test(hay) ? 'tel' : /\b(url|website)\b/.test(hay) ? 'url' : '';
        if (want) { problems.push('TYPE | ' + fname + ' ' + name(el) + ' | looks like a ' + want + ' field but is type="text": wrong keyboard, no autofill (use type="' + want + '")'); }
      }
      /* F10: a field that takes digits opens the number pad. Only fields that state it - their autocomplete,
         a digits-only pattern, or their label - and only when nothing chose a keyboard (any inputmode is a choice). */
      var ac = (el.getAttribute('autocomplete') || '').toLowerCase(), pat = el.getAttribute('pattern') || '';
      var ident = /\bcc-(number|csc|exp)|one-time-code/.test(ac) || /^\^?(\[0-9\]|\\d)/.test(pat) ||
        /\b(card number|card no|cvc|cvv|security code|one-time code|otp|verification code|pin)\b/.test(hay);
      var amount = /transaction-amount/.test(ac) || /\b(amount|price|cost|quantity|qty)\b/.test(hay);
      if (el.tagName === 'INPUT' && el.type === 'text' && !el.hasAttribute('inputmode') && (ident || amount)) {
        problems.push('KEYBOARD | ' + fname + ' ' + name(el) + ' | takes ' + (ident ? 'digits' : 'an amount') + ' but opens the letter keyboard (add inputmode="' + (ident ? 'numeric' : 'decimal') + '")');
      }
      if (el.tagName === 'INPUT' && el.type === 'number' && ident) {
        problems.push('KEYBOARD | ' + fname + ' ' + name(el) + ' | a card number or code as type="number" drops leading zeros and scrolls with the wheel (use type="text" inputmode="numeric")');
      }
      if (required.length) {
        var isReq = required.indexOf(el) > -1;
        if (isReq && !/\*|required|wajib/i.test(lab + ' ' + ((el.closest('label') || {}).textContent || '') + ' ' + (document.querySelector('label[for="' + el.id + '"] .star, label[for="' + el.id + '"] [class*="req"]') ? '*' : ''))) {
          advisory.push('REQMARK | ' + fname + ' ' + name(el) + ' | required, but its label does not say so (asterisk or the word) before it is missed');
        }
        if (!isReq && el.type !== 'submit' && !/optional|pilihan/i.test(lab)) {
          advisory.push('REQMARK | ' + fname + ' ' + name(el) + ' | optional in a form that has required fields, but not marked optional');
        }
      }
    });

    /* F2: no error while typing. Only fields where one character is certainly not yet valid. */
    var eagerable = fields.filter(function (el) {
      return el.tagName === 'INPUT' && !el.value && (el.type === 'email' || el.type === 'url' ||
        (el.type === 'text' && /e-?mail/i.test(el.id + el.name + (el.getAttribute('autocomplete') || '') + labelText(el))));
    });
    for (var ei = 0; ei < eagerable.length; ei++) {
      var e = eagerable[ei];
      e.focus({ preventScroll: true });
      var s0 = sig(e);
      setValue(e, e.type === 'url' ? 'h' : 'a'); await wait(120);
      if (document.activeElement === e && sig(e) !== s0) { problems.push('EAGER | ' + fname + ' ' + name(e) + ' | an error shows after one character, while the person is still typing (check on blur, clear on input)'); }
      setValue(e, ''); await wait(40);
    }

    /* F1: leaving a required field empty nudges it */
    var nudgeable = required.filter(function (el) { return !el.value && !isHidden(el) && el.tagName !== 'SELECT'; }).slice(0, 3);
    for (var ni = 0; ni < nudgeable.length; ni++) {
      var n = nudgeable[ni];
      if (form.hasAttribute('data-confirm')) { break; }
      n.focus({ preventScroll: true }); await wait(40);
      var before = sig(n);
      n.blur();
      if (!document.hasFocus()) {               /* a window that is not focused fires no blur: send the events a person would cause */
        n.dispatchEvent(new FocusEvent('blur')); n.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      }
      await wait(140);
      if (sig(n) === before) { problems.push('NONUDGE | ' + fname + ' ' + name(n) + ' | left empty on the way out and nothing changed: no mark, no message beside it'); }
    }

    /* F1: submit with the required fields empty */
    if (required.length && !form.hasAttribute('data-confirm') && required.every(function (el) { return !el.value; })) {
      var cancel = function (ev) { ev.preventDefault(); };
      window.addEventListener('submit', cancel, true);
      var firstEmpty = required.filter(function (el) { return !isHidden(el); })[0];
      if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
      try { form.requestSubmit(); } catch (x) { /* no submit button: nothing to test */ }
      await wait(200);
      window.removeEventListener('submit', cancel, true);
      if (firstEmpty && document.activeElement !== firstEmpty) {
        problems.push('SUBMIT | ' + fname + ' | submitted with ' + required.length + ' required field(s) empty and the cursor did not land in the first one (' + name(firstEmpty) + ')');
      }
      var live = Array.prototype.map.call(document.querySelectorAll('[role="status"], [role="alert"], [aria-live]'), function (n) { return n.innerText; }).join(' ');
      var text = (form.innerText + ' ' + (form.parentElement ? form.parentElement.innerText : '') + ' ' + live).toLowerCase();   /* a count may sit in a toast */
      if (required.length > 1 && !/\b\d+\b[^.]{0,40}(missing|required|empty|fill|field|left)|(missing|required|empty|fill|field)[^.]{0,40}\b\d+\b|\b(two|three|four)\b[^.]{0,30}(missing|required|empty|field)/.test(text)) {
        advisory.push('NOCOUNT | ' + fname + ' | a refused submit with ' + required.length + ' empty required fields does not say how many are missing');
      }
    }
  }

  /* ---- REFUSEDFORMAT (F7): a phone or card number field takes the digits as people write them ----
     Each value is typed key by key (a key the field cancels is a filter at work, not a refusal), then
     the field is left; refused means :invalid or aria-invalid="true". The field is compared with itself,
     so any country works: one that refuses the bare digits too is not judged here, and nothing asks a
     field to be strict. The value and aria-invalid are put back. */
  await (async function refusedFormat() {
    var TRIES = { tel: ['4155550123', '(415) 555-0123', '415-555-0123', '415 555 0123'],
                  card: ['4242424242424242', '4242 4242 4242 4242', '4242-4242-4242-4242'] };
    var numbers = Array.prototype.filter.call(document.querySelectorAll('input[type="tel"], input[autocomplete~="cc-number" i]'), function (el) {
      return visible(el) && !skipped(el) && !el.disabled && !el.readOnly;
    });
    for (var i = 0; i < numbers.length; i++) {
      var el = numbers[i], tries = el.type === 'tel' ? TRIES.tel : TRIES.card;
      var was = el.value, wasInvalid = el.getAttribute('aria-invalid'), refused = [];
      for (var t = 0; t < tries.length; t++) {
        el.focus({ preventScroll: true });
        setValue(el, '');
        for (var c = 0; c < tries[t].length; c++) {
          var ch = tries[t][c];
          if (el.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true, cancelable: true })) &&
              el.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertText', data: ch, bubbles: true, cancelable: true }))) {
            setValue(el, el.value + ch);
          }
        }
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.blur();
        if (!document.hasFocus()) { el.dispatchEvent(new FocusEvent('blur')); el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); }
        await wait(60);
        var no = el.matches(':invalid') || el.getAttribute('aria-invalid') === 'true';
        if (no && t === 0) { break; }
        if (no) { refused.push(tries[t]); }
      }
      el.focus({ preventScroll: true });
      setValue(el, was);                         /* input, change, blur, as each try: an autosave on change keeps this */
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.blur();
      if (wasInvalid === null) { el.removeAttribute('aria-invalid'); } else { el.setAttribute('aria-invalid', wasInvalid); }
      if (refused.length) {
        problems.push('REFUSEDFORMAT | ' + name(el) + ' | takes ' + tries[0] + ' but refuses ' + refused.join(', ') +
                      ': strip spaces, dashes' + (el.type === 'tel' ? ' and brackets' : '') + ' before checking, never reject them (F7)');
      }
    }
  })();


  /* ---- DROPONLY (F11): a drop zone is also a file input ----
     Dragging files in is a shortcut; the zone must also be a real <input type="file"> (or label one) that tab and
     tap reach. Short instruction text asking for files to be dropped ("Drop files here", "Drag a photo here"),
     with no file input inside the zone or labelled by it up to four levels up, fails. Prose is not read. */
  (function dropOnly() {
    var ASK = /\b(drag|drop)\b[^.!?]{0,40}\b(files?|here|images?|photos?|documents?|pdfs?|csvs?)\b|\bdrop (them|it|your)\b/i, seen = 0;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode()) && seen < 3) {
      var text = t.nodeValue.replace(/\s+/g, ' ').trim(), el = t.parentElement;
      if (!el || text.length > 80 || !ASK.test(text) || skipped(el) || !visible(el) || el.closest('script, style, code, pre')) { continue; }
      var ok = false;
      for (var a = el, up = 0; a && a !== document.body && up < 4; a = a.parentElement, up++) {
        if (a.querySelector('input[type="file"]') || (a.tagName === 'LABEL' && a.control && a.control.type === 'file')) { ok = true; break; }
      }
      if (ok) { continue; }
      seen++;
      problems.push('DROPONLY | ' + name(el) + ' | "' + text.slice(0, 40) + '" asks for files to be dropped with no file input to pick them: make the zone an <input type="file"> or label one, reachable by tab and tap (F11)');
    }
  })();

  /* ---- PASTE (F10): a code drawn as one box per digit takes a paste of the whole code ----
     Four or more visible one-character inputs together are a code. A code is pasted into the first box the way a
     browser does it: a paste event carrying the code, and, if the page does not take the event over, the first
     character typed in. Boxes that end up holding anything but the whole code fail. The boxes are emptied after. */
  await (async function codePaste() {
    var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set, groups = [];
    function put(el, v) { setter.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); }
    Array.prototype.forEach.call(document.querySelectorAll('input'), function (inp) {
      if (inp.maxLength !== 1 || skipped(inp) || !visible(inp)) { return; }
      for (var box = inp.parentElement, up = 0; box && up < 3; box = box.parentElement, up++) {
        var boxes = Array.prototype.filter.call(box.querySelectorAll('input'), function (b) { return b.maxLength === 1 && visible(b) && !skipped(b); });
        if (boxes.length >= 4) {
          if (!groups.some(function (g) { return g.boxes[0] === boxes[0]; })) { groups.push({ boxes: boxes }); }
          return;
        }
      }
    });
    for (var gi = 0; gi < groups.length && gi < 3; gi++) {
      var bx = groups[gi].boxes, code = '123456789'.slice(0, bx.length), first = bx[0];
      bx.forEach(function (b) { put(b, ''); });
      first.focus();
      var dt = new DataTransfer(); dt.setData('text/plain', code);
      var ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
      first.dispatchEvent(ev);
      if (!ev.defaultPrevented) { put(first, code.slice(0, 1)); }
      await wait(150);
      var got = bx.map(function (b) { return b.value; }).join('');
      if (got !== code) {
        problems.push('PASTE | ' + name(first) + ' | a pasted ' + code.length + '-digit code left "' + got + '" across ' + bx.length +
          ' boxes: take a paste into any box and spread it across them, with autocomplete="one-time-code" on the first (F10)');
      }
      bx.forEach(function (b) { put(b, ''); });
      first.blur();
    }
  })();
  freeze.remove();
  if (problems.length) {
    console.warn('form check: ' + problems.length + ' problem(s) in ' + forms.length + ' form(s), ' + fieldsRead + ' fields');
    problems.forEach(function (p) { console.log('  ' + p); });
  } else {
    console.log('%cform check: clean - ' + forms.length + ' form(s), ' + fieldsRead + ' fields', 'color:#1f7a4d;font-weight:700');
  }
  if (advisory.length) { console.log('  advisory (' + advisory.length + '):'); advisory.forEach(function (a) { console.log('    ' + a); }); }
  console.log('  (reload the page: this check leaves the error states it provoked showing)');
  return problems.length ? problems.concat(advisory) : ['clean (' + forms.length + ' forms, ' + fieldsRead + ' fields)'].concat(advisory);
})();
