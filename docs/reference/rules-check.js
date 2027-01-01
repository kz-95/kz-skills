/* Rules check: the wrong/right pairs in ui-rules-visual.html, asserted.

   state-check.js drives the charts and the tables bound to them. This one covers the
   rule demonstrations that have behaviour of their own - the tables in T, the suggestion list in S1, the clear in
   A3, the toasts in A1 and A2, the icon buttons in B2, the side stripe and the nested corners in D6, the bottom bar in L8, the turned strip in L10, the complete menu in N3, the readouts in V1 and V2, the long wait in A6, the code boxes and drop zone in F10 and F11, the loop in M8, the snapping in M9, the styled text in Y2, the split word in X4, the gesture in X5, the answer time in A5, the outcome and the finished flow in A1, the reach in B5, the direction in D1, the greeting and sparkle tells in D6, the edge in M7, the keyboards in F10, the line length in Y1, the amount in Y5, the agreeing figures in V4, the colour meanings in Y4, the raised surfaces in L4 against their ground in both themes, the buying flow in H1, the modal and its drag-out in N1, the popovers in N2, the fields in F2 F4 F5 F6 F7 F8 F9, the separators in F7, the live formatter in F8, the draft in F3 - plus the
   geometric claims the rules make as figures (L3's two comparisons, L4's offset, L6's
   cap, L11's wrap-only-while-it-fits, Y1's tabular figures and display tracking, P1's zero shift), the
   motion samples in M2-M6, the appendix's morph and spring, and the diagrams in G, measured as drawn (a slanted run,
   stacked lines, a line behind a box, a plate on its line or under a box, the key's
   place, the narrow-screen width, the box and accent budget, the figure's name).

   Every assertion here is written so that breaking the thing it guards makes it fail.
   It also asserts the WRONG side still demonstrates its defect: a sample that quietly
   starts behaving correctly stops teaching anything, and nothing else would catch it.

   Paste into the console on ui-rules-visual.html, served (not opened from disk). */
(function () {
  var problems = [];
  function bad(rule, detail) { problems.push(rule + ' | ' + detail); }
  function ok(rule, cond, detail) { if (!cond) { bad(rule, detail); } }
  function $(id) { return document.getElementById(id); }
  function rows(id) { return $(id).querySelectorAll('tbody tr[data-id]').length; }
  function cs(el, pe) { return getComputedStyle(el, pe || null); }
  function px(v) { return parseFloat(v) || 0; }

  /* ---- S1 / T1 / T2: the table earns its controls ------------------------- */
  (function () {
    var all = rows('tTbl');
    ok('S1', all > 0, 'the standard table drew no rows at all');

    $('tQ').value = 'kajang';
    $('tQ').dispatchEvent(new Event('input'));
    ok('S1', rows('tTbl') < all, 'search did not narrow the table');
    ok('S1', /\d+ of \d+/.test($('tCount').textContent),
       'the count chip does not report "n of m": ' + $('tCount').textContent);

    $('tClear').click();
    ok('A3', rows('tTbl') === all, 'clear did not restore every row');
    ok('A3', $('tQ').value === '', 'clear left text in the search box');

    /* T2: the computed column is on the row, so it can be sorted and filtered */
    var share = Array.prototype.slice.call($('t2Tbl').querySelectorAll('thead th'))
      .filter(function (th) { return /Share/.test(th.textContent); })[0];
    ok('T2', !!share, 'the computed Share column is missing from the panelled table');
    ok('T2', share && share.classList.contains('sortable'),
       'the computed column is not sortable, so it was not materialised onto the row');

    /* T3: every column explains itself */
    ['tTbl', 't2Tbl', 't3Tbl', 't4Tbl'].forEach(function (id) {
      var ths = $(id).querySelectorAll('thead th.sortable');
      var helped = $(id).querySelectorAll('thead th .help').length;
      ok('T3', helped >= ths.length,
         id + ': ' + helped + ' explainers for ' + ths.length + ' columns');
    });
  })();

  /* ---- S1 search bar, in a suggestion list (typing-check NOMATCH, DEADENTER) ----
     The right list marks the letters typed in every result, keeps each result's text in one
     span, and opens the first result on Enter. The wrong one (opted out of typing-check) must
     still mark nothing and open nothing, or the pair shows nothing. */
  (function () {
    function typed(id, text) {
      var q = $(id), out = $(id + 'Out');
      q.value = text; q.dispatchEvent(new Event('input'));
      var opts = $(id + 'List').querySelectorAll('[role="option"]');
      var res = {
        n: opts.length,
        marked: Array.prototype.filter.call(opts, function (o) {
          var m = o.querySelector('mark'); return m && m.textContent.toLowerCase() === text;
        }).length,
        spans: Array.prototype.every.call(opts, function (o) {
          return o.children.length === 1 && o.firstElementChild.tagName === 'SPAN';
        })
      };
      q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      res.opened = out.textContent;
      q.value = ''; q.dispatchEvent(new Event('input')); out.textContent = 'nothing opened';
      return res;
    }
    var g = typed('s1SugGood', 'inv'), b = typed('s1SugBad', 'inv');
    ok('S1', g.n === 5 && g.marked === g.n, 'the right suggestion list marks ' + g.marked + ' of ' + g.n + ' results for "inv"');
    ok('S1', g.spans, 'a right suggestion result is not one span, so a flex row drops the space beside its mark');
    ok('F9', g.opened === 'Opened: Invoices', 'Enter on the right suggestion list did not open the first result: ' + g.opened);
    ok('S1 (wrong sample)', b.n === 5 && b.marked === 0, 'the wrong suggestion list now marks ' + b.marked + ' of ' + b.n + ' results, so the pair shows nothing');
    ok('F9 (wrong sample)', b.opened === 'nothing opened', 'Enter on the wrong suggestion list now opens something, so the pair shows nothing');
  })();

  /* ---- T4: the shortcut drives the column filter, it does not hold state --- */
  (function () {
    var before = rows('t4Tbl');
    $('t4Ren').click();
    var after = rows('t4Tbl');
    ok('T4', after < before, 'the shortcut button changed nothing');
    /* the trigger belongs to the Type COLUMN, so find it by the header's position
       rather than by taking the first cell in the filter row */
    var heads = Array.prototype.map.call($('t4Tbl').querySelectorAll('thead th'),
      function (th) { return th.textContent.replace(/[^A-Za-z]/g, ''); });
    var typeAt = heads.indexOf('Type');
    var cells = $('t4Tbl').querySelectorAll('thead .filters td');
    var trigger = typeAt >= 0 ? cells[typeAt] : null;
    ok('T4', trigger && !/^All$/i.test(trigger.textContent.trim()),
       'the Type column trigger still reads "All" after the shortcut set its filter: "' +
       (trigger ? trigger.textContent.trim() : 'no trigger') + '"');
    $('t4Clear').click();
    ok('T4', rows('t4Tbl') === before, 'clearing did not restore the rows');
  })();

  /* ---- A3: the wrong side must still be wrong ----------------------------- */
  (function () {
    var all = rows('a3BadTbl');
    window.a3Bad && window.a3Bad.setFilter('type', ['Fit-out']);
    $('a3BadQ').value = 'kajang';
    $('a3BadQ').dispatchEvent(new Event('input'));
    $('a3BadClear').click();
    ok('A3 (wrong sample)', rows('a3BadTbl') !== all,
       'the wrong sample now clears everything, so it no longer shows the defect');
    window.a3Bad && window.a3Bad.reset();
    $('a3BadQ').value = '';

    var btn = $('a3GoodClear');
    ok('A3', btn.disabled, 'the clear button is enabled while nothing is set');
    $('a3GoodQ').value = 'kajang';
    $('a3GoodQ').dispatchEvent(new Event('input'));
    ok('A3', /Clear 1 filter/.test(btn.textContent),
       'the label is not derived from what is set: "' + btn.textContent + '"');

    /* and the part that matters: it clears the column filter too, not just the search.
       Without this the sample could quietly become the defect it is contrasted with.
       Measure the full set AFTER clearing, or the search left over from the label
       assertion above is counted as the total. */
    btn.click();
    var total = rows('a3GoodTbl');
    window.a3Good && window.a3Good.setFilter('type', ['Fit-out']);
    ok('A3', rows('a3GoodTbl') < total, 'the column filter did not narrow the right sample');
    btn.click();
    ok('A3', rows('a3GoodTbl') === total,
       'clear left a column filter behind: ' + rows('a3GoodTbl') + ' of ' + total + ' rows');
    ok('A3', $('a3GoodQ').value === '', 'clear left text in the search box');
  })();

  /* ---- A2: the same message counts, it does not restack ------------------- */
  (function () {
    var host = document.querySelector('.toasts, #toasts');
    if (!host) { bad('A2', 'no toast host found'); return; }
    Array.prototype.slice.call(host.children).forEach(function (n) { n.remove(); });
    $('a2Good').click(); $('a2Good').click(); $('a2Good').click();
    ok('A2', host.children.length === 1,
       'three identical toasts produced ' + host.children.length + ' nodes');
    ok('A2', /3/.test(host.textContent), 'the merged toast carries no count');
    Array.prototype.slice.call(host.children).forEach(function (n) { n.remove(); });
  })();

  /* ---- A1 / A2: the toast system (toast-check.js measures the right half live) ----
     The wrong half opts out of toast-check (data-toast-check="skip"), so it is asserted here:
     each defect toast-check names must still be there, or the pair stops teaching it. */
  (function () {
    var sec = $('a1-toasts');
    if (!sec) { bad('A1', 'the toast pair (#a1-toasts) is missing'); return; }
    var LIVE = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]';
    var wrong = sec.querySelector('.demo.wrong'), stack = $('a1tBadStack');
    function bits(text) { return Array.prototype.filter.call(stack.children, function (n) { return n.textContent.indexOf(text) > -1; }); }
    ok('A1 (wrong sample)', wrong.getAttribute('data-toast-check') === 'skip',
       'the wrong half lost data-toast-check="skip", so toast-check would count the sample as a page defect');
    stack.innerHTML = '';
    $('a1tBadSave').click(); $('a1tBadSave').click();
    var saved = bits('Quotation saved.');
    ok('A2 (wrong sample)', saved.length === 2, 'the wrong half no longer restacks a repeat (RESTACK): ' + saved.length + ' nodes');
    ok('A1 (wrong sample)', !stack.closest(LIVE) && !stack.querySelector(LIVE), 'the wrong stack became a live region (NO LIVE would pass)');
    ok('A1 (wrong sample)', saved.length > 0 && !saved[0].querySelector('button'), 'the wrong toast gained a dismiss (NO CLOSE would pass)');
    $('a1tBadSave').click(); $('a1tBadSave').click();
    ok('A1 (wrong sample)', stack.children.length > 3, 'the wrong stack is capped at ' + stack.children.length + ' (STACK would pass)');
    stack.innerHTML = '';
    $('a1tBadArchive').click();
    var had = !!stack.querySelector('button');
    $('a1tBadSave').click();
    ok('A1 (wrong sample)', had && !stack.querySelector('button'), 'the next toast no longer removes the Undo (UNDO GONE would pass)');
    $('a1tBadFail').click();
    var last = stack.lastElementChild, first = stack.firstElementChild;
    ok('A1 (wrong sample)', last && first && +last.getAttribute('data-ms') < +first.getAttribute('data-ms'),
       'the wrong error toast no longer leaves before the success (ERROR SHORT would pass)');
    stack.innerHTML = '';

    /* the right half drives the page's real toast(): one region, merged repeat, Undo kept and never merged */
    var host = $('toasts');
    ok('A1', !!host && host.getAttribute('role') === 'status' && host.getAttribute('aria-live') === 'polite',
       'the toast region is not role="status" aria-live="polite"');
    if (!host) { return; }
    function mine(text) { return Array.prototype.filter.call(host.children, function (n) { return n.textContent.indexOf(text) > -1; }); }
    Array.prototype.slice.call(host.children).forEach(function (n) { n.remove(); });
    $('a1tGoodSave').click(); $('a1tGoodSave').click();
    var s1 = mine('Quotation saved.');
    ok('A2', s1.length === 1 && /2/.test((s1[0].querySelector('.n') || {}).textContent || ''),
       'two identical toasts gave ' + s1.length + ' node(s), or the node carries no x2');
    ok('A1', s1.length > 0 && !!s1[0].querySelector('.x'), 'the toast has no dismiss');
    $('a1tGoodArchive').click(); $('a1tGoodSave').click();
    var u1 = mine('archived.');
    ok('A1', u1.length === 1 && !!u1[0].querySelector('.undo'), 'the next toast removed or replaced the toast carrying Undo');
    $('a1tGoodArchive').click();
    ok('A2', mine('archived.').filter(function (n) { return n.querySelector('.undo'); }).length === 2,
       'two undoable toasts with the same words were merged, so the first undo is lost');
    ok('A1', host.children.length <= 3, 'the stack holds ' + host.children.length + ' toasts, past three');
    Array.prototype.slice.call(host.children).forEach(function (n) { n.remove(); });
  })();

  /* ---- H1: a buying flow chooses nothing that costs money, and no sits beside yes ----
     The reading form-check.js makes (PRETICK, UNEVEN), on both halves. */
  (function () {
    var money = /[$\u20ac\u00a3\u00a5\u20b9]\s?\d|\b(RM|USD|EUR|GBP|MYR)\s?\d/;
    function preticked(box) {
      return Array.prototype.some.call(box.querySelectorAll('input[type="checkbox"]'), function (c) {
        return c.checked && money.test(((c.labels && c.labels[0]) || c.parentElement).textContent);
      });
    }
    function btn(box, re) {
      return Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return re.test(b.textContent.trim()); })[0];
    }
    function area(el) { var r = el.getBoundingClientRect(); return r.width * r.height; }
    var good = $('h1Good'), wrong = $('h1Bad'), yes = btn(good, /^Accept all$/), no = btn(good, /^Reject all$/);
    ok('H1', !preticked(good), 'the right sample ticks a paid extra on load');
    ok('H1', !!yes && !!no && yes.parentElement === no.parentElement, 'the right sample\'s Reject all is not beside its Accept all');
    ok('H1', !!yes && !!no && Math.abs(area(no) - area(yes)) <= 0.1 * area(yes) && cs(no).backgroundColor === cs(yes).backgroundColor,
       'the right sample\'s Reject all is not the same size and weight as its Accept all');
    var ins = $('h1g-ins'), pay = $('h1g-pay');
    ins.click();
    ok('H1', /124\.99/.test(pay.textContent), 'ticking the right sample\'s extra did not add it to the total: ' + pay.textContent);
    ins.click();
    ok('H1', /120\.00/.test(pay.textContent), 'unticking the right sample\'s extra did not take it off the total: ' + pay.textContent);
    ok('H1 (wrong sample)', preticked(wrong), 'the wrong sample no longer ticks a paid extra on load, so it no longer shows the defect');
    ok('H1 (wrong sample)', !!btn(wrong, /^Accept all$/) && !btn(wrong, /^(reject|decline)/i),
       'the wrong sample now offers a refusal beside Accept all, so it no longer shows the defect');
    ok('H1 (wrong sample)', wrong.getAttribute('data-form-check') === 'skip',
       'the wrong sample is not opted out, so form-check.js fails the reference page itself');
  })();

  /* ---- B2: an icon button explains itself on hover and on focus (explain-check.js) ----
     The wrong half opts out of explain-check, so its two defects are asserted here. */
  (function () {
    var sec = $('b2-explain');
    if (!sec) { bad('B2', 'the explainer pair (#b2-explain) is missing'); return; }
    var tip = $('tip'), HOVER = matchMedia('(hover: hover)').matches;
    function over(el) { el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); }
    function out(el) { el.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' })); }
    function up(el) { return !!el && el.getAttribute('data-show') === '1'; }
    ok('B2 (wrong sample)', sec.querySelector('.demo.wrong').getAttribute('data-explain-check') === 'skip',
       'the wrong half lost data-explain-check="skip", so explain-check would count the sample as a page defect');
    var t = $('b2BadTitle'), h = $('b2BadHover'), hb = $('b2BadTip');
    ok('B2 (wrong sample)', t.hasAttribute('title') && !!t.getAttribute('aria-label') && !t.hasAttribute('data-tip') && !t.hasAttribute('aria-describedby'),
       'the title-only button gained a real explainer, or lost its title or its name (NO EXPLAIN would pass)');
    t.focus();
    ok('B2 (wrong sample)', !up(tip) && !up(hb), 'focusing the title-only button now shows an explanation');
    t.blur();
    over(h);
    ok('B2 (wrong sample)', up(hb), 'hovering the wrong export button no longer shows its tooltip, so it is no longer HOVER ONLY');
    out(h); h.focus();
    ok('B2 (wrong sample)', !up(hb), 'focusing the wrong export button now shows its tooltip (HOVER ONLY would pass)');
    h.blur();
    Array.prototype.forEach.call($('b2Good').querySelectorAll('button'), function (b) {
      var nm = b.getAttribute('aria-label') || '', said = b.getAttribute('data-tip') || '';
      ok('B2', nm && said.length > nm.length && said.toLowerCase() !== nm.toLowerCase(),
         nm + ': no name, or a tooltip that only repeats it');
      if (HOVER) {
        b.focus();
        ok('B2', up(tip) && tip.textContent === said, nm + ': keyboard focus did not show its tooltip');
        b.blur();
      } else {
        var l = b.querySelector('.lbl');
        ok('B2', !!l && l.getBoundingClientRect().width > 2, nm + ': on touch its label is hidden, so nothing explains it');
      }
    });
  })();

  /* ---- N1: the modal locks, and releases on every path out ---------------- */
  (function () {
    /* "paid for the scrollbar" is a claim about the page not moving, so measure the
       page: the content column keeps its edges when the lock goes on. (The check here
       used to be paddingRight >= 0, which cannot fail - it passed a 16px shift.) */
    var col = document.querySelector('.wrap');
    var was = col.getBoundingClientRect();
    $('n1GoodOpen').click();
    var now = col.getBoundingClientRect();
    ok('N1', cs(document.body).overflow === 'hidden', 'the sealed dialog did not lock the scroll');
    ok('N1', Math.abs(now.left - was.left) < 1 && Math.abs(now.width - was.width) < 1,
       'locking the scroll moved the page: content column ' + Math.round(was.width) +
       'px became ' + Math.round(now.width) + 'px');
    $('n1Good').close();
    /* the close event is queued, so read it after the task that dispatches it */
    setTimeout(function () {
      if (cs(document.body).overflow === 'hidden') {
        console.warn('rules check | N1 | the lock survived the dialog closing');
      }
    }, 0);
  })();

  /* N1's wrong half opts out of modal-check (data-modal-check="skip"), so this is the only
     thing that notices if it ever starts locking. */
  (function () {
    /* the sealed dialog above is released by an observer, which runs only after this
       synchronous script: its lock is still on here, so measure from no lock and put it back */
    var b = document.body.style.overflow, h = document.documentElement.style.overflow;
    document.body.style.overflow = ''; document.documentElement.style.overflow = '';
    $('n1BadOpen').click();
    ok('N1 (wrong sample)', $('n1Bad').open, 'the leaky dialog did not open');
    ok('N1 (wrong sample)', cs(document.body).overflow !== 'hidden' &&
       cs(document.documentElement).overflow !== 'hidden',
       'the leaky dialog now locks the scroll, so it shows nothing');
    $('n1Bad').close();
    document.body.style.overflow = b; document.documentElement.style.overflow = h;
  })();

  /* N1 drag-out: a press on the text released on the backdrop. The right dialog stays open,
     the wrong one (opted out of modal-check) must still close, or the pair shows nothing. */
  (function () {
    function drag(d) {
      var inner = d.querySelector('p');
      ['pointerdown', 'mousedown'].forEach(function (t) {
        inner.dispatchEvent(new (t === 'pointerdown' ? PointerEvent : MouseEvent)(t, { bubbles: true, button: 0 }));
      });
      ['pointerup', 'mouseup', 'click'].forEach(function (t) {
        d.dispatchEvent(new (t === 'pointerup' ? PointerEvent : MouseEvent)(t, { bubbles: true, button: 0 }));
      });
    }
    var b = document.body.style.overflow;
    $('n1DragGoodOpen').click(); drag($('n1DragGood'));
    ok('N1', $('n1DragGood').open, 'the steady dialog closed on a press inside released on the backdrop');
    $('n1DragGood').close();
    $('n1DragBadOpen').click(); drag($('n1DragBad'));
    ok('N1 (wrong sample)', !$('n1DragBad').open, 'the jumpy dialog no longer closes on a drag-out, so it shows nothing');
    if ($('n1DragBad').open) { $('n1DragBad').close(); }
    document.body.style.overflow = b;
  })();

  /* ---- X1: the wrong half's field has no label (it opts out of form-check) */
  (function () {
    var f = document.querySelector('[data-form-check="skip"] .fake-btn ~ input.field');
    ok('X1 (wrong sample)', !!f && !f.labels.length && !f.getAttribute('aria-label') &&
       !f.getAttribute('aria-labelledby'), 'the wrong field is gone or now has a label');
    ok('X1 (wrong sample)', !!f && f.parentElement.querySelector('.fake-btn').tabIndex < 0,
       'the fake button is now focusable, so it shows nothing');
  })();

  /* ---- N2: multi-select stays open, single-pick closes -------------------- */
  (function () {
    $('n2GoodBtn').click();
    var i = $('n2GoodPop').querySelector('input');
    i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true }));
    ok('N2', !$('n2GoodPop').hidden, 'the multi-select panel closed on the first tick');
    ok('N2', /Renovation/.test($('n2GoodBtn').textContent),
       'the trigger caption did not follow the tick');
    document.body.click();

    $('n2BadBtn').click();
    var j = $('n2BadPop').querySelector('input');
    j.checked = true; j.dispatchEvent(new Event('change', { bubbles: true }));
    ok('N2 (wrong sample)', $('n2BadPop').hidden,
       'the wrong sample no longer closes on a tick, so it shows nothing');
  })();

  /* ---- F2: on blur, not on keystroke -------------------------------------- */
  (function () {
    var g = $('f2GoodEmail');
    g.value = 'a'; g.dispatchEvent(new Event('input'));
    ok('F2', $('f2GoodErr').hidden, 'the field complained while the user was still typing');
    g.dispatchEvent(new Event('blur'));
    ok('F2', !$('f2GoodErr').hidden, 'the field said nothing when the user left it');
    ok('F2', g.getAttribute('aria-invalid') === 'true',
       'the field is visibly invalid but not announced as invalid');
    g.value = 'a@b.co'; g.dispatchEvent(new Event('input'));
    ok('F2', $('f2GoodErr').hidden, 'the message survived the fix');
    g.value = '';

    var b = $('f2BadEmail');
    /* the wrong half opts out of form-check, which would report exactly this */
    ok('F2 (wrong sample)', b.type === 'text', 'the wrong field is no longer type="text"');
    b.value = 'a'; b.dispatchEvent(new Event('input'));
    ok('F2 (wrong sample)', !$('f2BadErr').hidden,
       'the wrong sample stopped complaining on keystroke, so it shows nothing');
    b.value = ''; b.dispatchEvent(new Event('input'));
  })();

  /* ---- F3: unsaved changes are not lost silently -------------------------- */
  (function () {
    $('f3GoodOpen').click();
    var t = $('f3GoodTxt');
    t.value = 'unsaved work'; t.dispatchEvent(new Event('input'));
    $('f3GoodClose').click();
    ok('F3', $('f3Good').open, 'the editor closed with unsaved changes and asked nothing');
    ok('F3', !$('f3Warn').hidden, 'no guard appeared for the unsaved changes');
    ok('F3', /\d/.test($('f3Warn').textContent), 'the guard does not name what is at stake');
    $('f3Discard').click();
  })();

  /* ---- F4: the field is the shape of its content -------------------------- */
  (function () {
    var g = $('f4Good'), b = $('f4Bad');
    var start = g.getBoundingClientRect().height;
    var was = g.value;
    g.value = was + ' ' + Array(12).join('one more line of the message ');
    g.dispatchEvent(new Event('input'));
    ok('F4', g.getBoundingClientRect().height > start,
       'the multi-line field did not grow with what was typed');
    ok('F4', g.getBoundingClientRect().height <= 133,
       'the field grew past its cap instead of scrolling inside itself');
    ok('F4', cs($('f4GoodPrev')).whiteSpace === 'pre-wrap',
       'the preview does not wrap, so it hides the message it is previewing');
    g.value = was; g.dispatchEvent(new Event('input'));
    /* the wrong sample must still be one line, or the pair proves nothing */
    /* an input cannot hold a line break, whatever its height - and on a phone every
       input is 44px tall for touch, so a height threshold fails the right page */
    ok('F4 (wrong sample)', b.tagName === 'INPUT', 'the wrong sample is no longer a one-line box');
  })();

  /* ---- F5: a digit-only field selects its value when it is entered -------- */
  (function () {
    var g = $('f5Good'), b = $('f5Bad');
    function typeIn(el, ch) {
      el.value = el.value.slice(0, el.selectionStart) + ch + el.value.slice(el.selectionEnd);
      el.dispatchEvent(new Event('input'));
    }
    /* Two things break this check rather than the rule, and both report as a failure
       of the field:
         - focusing an already-focused field fires nothing, so blur first;
         - a window that is not the focused window fires no focus event at all, however
           it moves activeElement. An unattended run is always in that state, so drive
           the handler directly there. What the rule is about is the handler. */
    function enter(el) {
      el.blur();
      el.focus();
      if (!document.hasFocus()) { el.dispatchEvent(new FocusEvent('focus')); }
    }
    g.value = '1200'; enter(g);
    ok('F5', g.selectionStart === 0 && g.selectionEnd === 4,
       'entering the field did not select the value');
    typeIn(g, '8');
    ok('F5', g.value === '8', 'one digit after entering gave ' + g.value + ', not 8');

    /* a second press inside the selection is the user saying "I do want to edit this" */
    g.value = '1200'; enter(g);
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    g.setSelectionRange(2, 2);
    g.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
    typeIn(g, '9');
    ok('F5', g.value === '12900',
       'a second tap inside the selection did not place a caret (' + g.value + ')');
    g.blur(); g.value = '1200'; g.dispatchEvent(new Event('input'));

    /* digits only - the restriction the rule turns on */
    g.value = '12a3'; g.dispatchEvent(new Event('input'));
    ok('F5', g.value === '123', 'a letter reached the value of a digit-only field');
    g.value = '1200'; g.dispatchEvent(new Event('input'));

    b.value = '1200'; enter(b); b.setSelectionRange(2, 2); typeIn(b, '8');
    ok('F5 (wrong sample)', b.value === '12800',
       'the wrong sample no longer misbehaves, so the pair shows nothing');
    b.value = '1200'; b.dispatchEvent(new Event('input'));
  })();

  /* ---- F6: an amount field does the sum ------------------------------------- */
  (function () {
    var g = $('f6Good'), b = $('f6Bad'), out = $('f6GoodOut');
    function commitWith(el, text) {
      el.value = text;
      el.dispatchEvent(new Event('input'));
      el.dispatchEvent(new Event('change'));
      return el.value;
    }
    ok('F6', commitWith(g, '1200+50') === '1250', '1200+50 did not become 1250 on commit');
    ok('F6', commitWith(g, '(2+3)*4') === '20', 'brackets and precedence: (2+3)*4 is not 20');
    ok('F6', commitWith(g, '2+3*4') === '14', 'precedence: 2+3*4 is not 14');
    /* the point belongs to the expression even in a whole-number field */
    ok('F6', commitWith(g, '2.5*4') === '10', '2.5*4 did not give 10 - was the point dropped?');
    ok('F6', commitWith(g, '0.1+0.2') === '0.1+0.2',
       '0.1+0.2 became ' + g.value + ' in a whole-number field instead of being refused');
    [['10/0', 'zero'], ['5+', 'operator'], ['(2+3', 'bracket'], ['10/3', 'whole'],
     ['50-80', 'below']].forEach(function (c) {
      var kept = commitWith(g, c[0]);
      ok('F6', kept === c[0], c[0] + ' was replaced by ' + kept + ' instead of kept');
      ok('F6', g.getAttribute('aria-invalid') === 'true', c[0] + ' is not marked invalid');
      ok('F6', out.textContent.indexOf(c[1]) >= 0,
         c[0] + ' does not say why: "' + out.textContent + '"');
    });
    /* nothing but the arithmetic reaches the value - the field never runs text as code */
    g.value = 'alert(1)'; g.dispatchEvent(new Event('input'));
    ok('F6', g.value === '(1)', 'letters reached an amount field: ' + g.value);
    /* while typing: a result when there is one, silence when there is not yet */
    g.value = '12*24'; g.dispatchEvent(new Event('input'));
    ok('F6', out.textContent === '= 288', 'no live result while typing 12*24');
    g.value = '12*'; g.dispatchEvent(new Event('input'));
    ok('F6', out.style.visibility === 'hidden', 'an unfinished expression is shown as something');
    /* an operator typed over the selected value extends it */
    commitWith(g, '1200');
    g.select();
    var ev = new InputEvent('beforeinput', { inputType: 'insertText', data: '+', cancelable: true });
    g.dispatchEvent(ev);
    ok('F6', ev.defaultPrevented && g.value === '1200+',
       'an operator typed over the selection replaced the value (' + g.value + ')');
    commitWith(g, '1200');
    /* identifiers are never evaluated */
    ok('F6', $('f6Phone').value === '+60 12-345 6789', 'the phone number was evaluated');
    ok('F6 (wrong sample)', commitWith(b, '1200+50') === '120050',
       'the wrong sample no longer drops the operator, so the pair shows nothing');
    commitWith(b, '1200');
  })();

  /* ---- F7: one anchored pattern per field ----------------------------------- */
  (function () {
    function verdict(id, text) {
      var el = $(id);
      el.value = text;
      el.dispatchEvent(new Event('input'));
      el.dispatchEvent(new Event('change'));
      return $(id + '-out').textContent;
    }
    var real = { name: "O'Brien", email: 'ana+quotes@shop.my', post: '50450',
                 phone: '012-345 6789', card: '4242 4242 4242 4242' };
    var miss = { name: '   ', email: 'ana@shop', post: '504501', phone: '012', card: '4242 4242' };
    Object.keys(real).forEach(function (k) {
      ok('F7', verdict('f7g-' + k, real[k]) === 'accepted', k + ' refused a real value: ' + real[k]);
      ok('F7', verdict('f7g-' + k, miss[k]).indexOf('refused - ') === 0,
         k + ' accepted a near miss: ' + miss[k]);
    });
    ok('F7', verdict('f7g-name', 'Nguy\u1ec5n') === 'accepted', 'a name with an accent was refused');
    ok('F7', verdict('f7g-post', 'ab12345') === 'refused - is five digits' ||
             $('f7g-post').value === '12345',
       'letters reached a digit-only postcode');
    /* the wrong column must still be wrong on every row, or the pair teaches nothing */
    ok('F7 (wrong sample)', verdict('f7b-name', "O'Brien") !== 'accepted', 'wrong name pattern now accepts');
    ok('F7 (wrong sample)', verdict('f7b-email', 'ana+quotes@shop.my') !== 'accepted', 'wrong email pattern now accepts');
    ok('F7 (wrong sample)', verdict('f7b-post', '123456') === 'accepted', 'wrong postcode pattern is now anchored');
    ok('F7 (wrong sample)', verdict('f7b-phone', '012-345 6789') !== 'accepted', 'wrong phone pattern now normalises');
    ok('F7 (wrong sample)', verdict('f7b-card', '4242 4242 4242 4242') !== 'accepted', 'wrong card pattern now normalises');
    /* leave the page as it loads */
    verdict('f7g-name', "O'Brien"); verdict('f7g-email', 'ana+quotes@shop.my');
    verdict('f7g-post', '123456'); verdict('f7g-phone', '012-345 6789');
    verdict('f7g-card', '4242 4242 4242 4242');
  })();

  /* ---- F7 separators (form-check REFUSEDFORMAT): the right phone and card take every way
     people write the same digits; the wrong ones (opted out of form-check) must still take the
     bare digits and refuse a written form, or the pair shows nothing ---------------------- */
  (function () {
    var TRIES = { phone: ['4155550123', '(415) 555-0123', '415-555-0123', '415 555 0123'],
                  card: ['4242424242424242', '4242 4242 4242 4242', '4242-4242-4242-4242'] };
    function refused(el, v) {
      el.value = v;
      el.dispatchEvent(new Event('input'));
      el.dispatchEvent(new Event('change'));
      return el.matches(':invalid') || el.getAttribute('aria-invalid') === 'true';
    }
    Object.keys(TRIES).forEach(function (k) {
      var g = $('f7g-' + k), b = $('f7b-' + k), gv = g.value, bv = b.value;
      TRIES[k].forEach(function (v) { ok('F7', !refused(g, v), 'the right ' + k + ' refused ' + v); });
      ok('F7 (wrong sample)', !refused(b, TRIES[k][0]) && TRIES[k].slice(1).every(function (v) { return refused(b, v); }),
         'the wrong ' + k + ' no longer takes ' + TRIES[k][0] + ' and refuses it written with separators, so REFUSEDFORMAT has nothing to show');
      refused(g, gv); refused(b, bv);
    });
  })();

  /* ---- F8: typing is never interrupted (the full sweep is typing-check.js) -- */
  (function () {
    var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    function type(el, ch) {
      set.call(el, el.value + ch);
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ch }));
    }
    /* measure after focusing: focus scrolls an off-screen field into view, and that
       scroll is not the typing's doing */
    var g = $('f8Good');
    g.focus();
    var top = g.getBoundingClientRect().top;
    type(g, 'b'); type(g, 'e');
    ok('F8', g.isConnected, 'the right sample replaced its own field while typing');
    ok('F8', Math.abs(g.getBoundingClientRect().top - top) <= 1, 'the right sample field moved while typing');
    ok('F8', /\d+ of \d+/.test($('f8GoodCount').textContent), 'the count did not follow the typing');
    set.call(g, ''); g.dispatchEvent(new Event('input', { bubbles: true })); g.blur();
    /* the wrong sample must still break, or the pair shows nothing */
    var b = $('f8Bad');
    type(b, 'b');
    ok('F8 (wrong sample)', !b.isConnected, 'the wrong sample no longer rebuilds its field');
    var b2 = $('f8Bad');
    set.call(b2, ''); b2.dispatchEvent(new InputEvent('input', { bubbles: true }));
  })();

  /* ---- F8 live formatter (typing-check CARET, on a field it fills first): a digit typed into
     the middle of a grouped number stays where it was typed on the right; the wrong one (opted
     out of typing-check) must still throw the caret to the end ---------------------------- */
  (function () {
    function edit(el) {
      el.value = '4155550123'; el.dispatchEvent(new Event('input', { bubbles: true }));
      var v = el.value;
      el.value = v.slice(0, 1) + '9' + v.slice(1);
      el.setSelectionRange(2, 2);
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '9' }));
      var res = { value: el.value, at: el.selectionStart };
      el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true }));
      return res;
    }
    var g = edit($('f8FmtGood')), b = edit($('f8FmtBad'));
    ok('F8', g.value === '491-555 50123' && g.at === 2,
       'the right formatter gave ' + g.value + ' with the caret at ' + g.at + ', not 491-555 50123 at 2');
    ok('F8 (wrong sample)', b.value === '491-555 50123' && b.at === b.value.length,
       'the wrong formatter no longer throws the caret to the end (' + b.value + ', caret ' + b.at + ')');
  })();

  /* ---- B4: the halo is one cue, on state, and never moves the item -------------
     :hover cannot be set from script, so the demo mirrors it on a .force-hover class. */
  (function () {
    function box(el) { var r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(); }
    var good = document.querySelectorAll('.act-good'), seen = {};
    ok('B4', good.length >= 3, 'the right-hand sample lost its clickable items');
    /* transitions off while measuring: a computed value read mid-transition is its first
       frame, so a halo that is on reads as none (the same trap as Appendix Z lesson 18) */
    Array.prototype.forEach.call(document.querySelectorAll('.act'), function (el) { el.style.transition = 'none'; });
    Array.prototype.forEach.call(good, function (el) {
      var rest = cs(el).boxShadow, was = box(el);
      ok('B4', rest === 'none', 'a halo is showing at rest - that is decoration, not a state cue');
      el.classList.add('force-hover');
      var sh = cs(el).boxShadow;
      ok('B4', /0px 0px 0px [1-9]\d*px/.test(sh), 'a clickable item shows no halo on hover (' + sh + ')');
      ok('B4', box(el) === was, 'the halo moved or resized the item');
      seen[sh] = 1;
      el.classList.remove('force-hover');
    });
    ok('B4', Object.keys(seen).length === 1, 'clickable items answer with different cues: ' + Object.keys(seen).join(' | '));
    /* The halo is also the focus indicator, so it has to be visible: 3:1 against the surface it
       sits on, in both themes. The first version used the pale accent tint and measured 1.14:1 -
       decoration, not a cue - and nothing had measured it. */
    (function () {
      function rgb(c) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m && [+m[1], +m[2], +m[3]]; }
      function lum(c) { var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
      function ratio(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
      function surfaceOf(e) { for (; e; e = e.parentElement) { var c = cs(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)') { return rgb(c); } } return [255, 255, 255]; }
      var root = document.documentElement, was = root.getAttribute('data-theme'), el = good[0];
      ['light', 'dark'].forEach(function (t) {
        root.setAttribute('data-theme', t);
        el.classList.add('force-hover');
        var ring = rgb(cs(el).boxShadow), surf = surfaceOf(el.parentElement);
        el.classList.remove('force-hover');
        ok('B4', ring && ratio(ring, surf) >= 3,
           t + ': the halo is ' + (ring ? ratio(ring, surf).toFixed(2) : '?') + ':1 against its surface; it is also the focus indicator, so it needs 3:1');
      });
      if (was === null) { root.removeAttribute('data-theme'); } else { root.setAttribute('data-theme', was); }
    })();
    var quiet = document.querySelector('.act-quiet');
    quiet.classList.add('force-hover');
    ok('B4', cs(quiet).boxShadow === 'none', 'something that cannot act answered the pointer');
    quiet.classList.remove('force-hover');
    /* the wrong sample must still be wrong in each of its three ways */
    var b1 = document.querySelector('.act-bad1'), b2 = document.querySelector('.act-bad2'), b3 = document.querySelector('.act-bad3');
    [b1, b2].forEach(function (el, i) {
      var was = box(el); el.classList.add('force-hover');
      ok('B4 (wrong sample)', box(el) !== was, 'wrong sample ' + (i + 1) + ' no longer moves its item on hover');
      el.classList.remove('force-hover');
    });
    var before = cs(b3).boxShadow + cs(b3).transform + cs(b3).borderTopWidth;
    b3.classList.add('force-hover');
    ok('B4 (wrong sample)', cs(b3).boxShadow + cs(b3).transform + cs(b3).borderTopWidth === before,
       'wrong sample 3 now answers the pointer, so it no longer shows the silent case');
    b3.classList.remove('force-hover');
    Array.prototype.forEach.call(document.querySelectorAll('.act'), function (el) { el.style.transition = ''; });
  })();

  /* ---- C5: a mark's focus ring follows its outline, not its bounding box ------ */
  (function () {
    var good = $('ringGood'), bad = $('ringBad');
    good.classList.add('force-focus');          /* :focus-visible cannot be forced from script */
    ok('C5', cs(good).outlineStyle === 'none', 'the shape still has the browser outline: a bounding box');
    ok('C5', /drop-shadow/.test(cs(good).filter), 'the shape has no ring drawn from its own outline');
    ok('C5 (wrong sample)', cs(bad).outlineStyle === 'solid',
       'the wrong sample lost its box, so the pair shows nothing');
    var g = good.getBBox(), b = bad.getBBox();
    ok('C5', g.width > 0 && g.width === b.width, 'the two wedges are no longer the same shape');
    /* pressing selects a mark (.hot): it must be outlined along its edge, not just brightened */
    var wedge = document.querySelector('svg path.seg[data-id]'), had = wedge.classList.contains('hot');
    wedge.classList.add('hot');
    ok('C5', /drop-shadow/.test(cs(wedge).filter), 'a selected mark has no outline, only a brightness change: ' + cs(wedge).filter);
    ok('C5', cs(wedge).outlineStyle === 'none', 'a selected mark still carries the browser box outline');
    if (!had) { wedge.classList.remove('hot'); }
    /* the ring's contrast, as a figure, in BOTH themes. One colour is not enough: a ring that
       contrasts with the page can vanish against the mark beside it (1.2:1 on a black mark in
       the light theme, 1.5:1 on a mint wedge in the dark one). Outer ring vs the surface, and for
       every mark fill, the better of the two tones vs that fill, must reach 3:1. */
    function rgb(s) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(s || ''); return m && [+m[1], +m[2], +m[3]]; }
    function lum(c) { var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
    function ratio(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
    var root = document.documentElement, was2 = root.getAttribute('data-theme'), fills = {};
    Array.prototype.forEach.call(document.querySelectorAll('svg [data-id].seg, svg [data-id].bar'), function (e) {
      var f = cs(e).fill; if (f && f !== 'none') { fills[f] = 1; }
    });
    ['light', 'dark'].forEach(function (t) {
      root.setAttribute('data-theme', t);
      wedge.classList.add('hot');
      var cols = (cs(wedge).filter.match(/rgb\([^)]*\)/g) || []).map(rgb);
      wedge.classList.remove('hot');
      var inner = cols[0], outer = cols[cols.length - 1];
      var surf = rgb(cs(document.querySelector('.panel') || document.body).backgroundColor) || rgb(cs(document.body).backgroundColor);
      ok('C5', cols.length >= 8 && inner.join() !== outer.join(), t + ': the ring is not two-tone (' + cols.length + ' shadows)');
      ok('C5', ratio(outer, surf) >= 3, t + ': the outer ring is ' + ratio(outer, surf).toFixed(2) + ':1 against the surface');
      Object.keys(fills).forEach(function (f) {
        var c = rgb(f); if (!c) { return; }
        var best = Math.max(ratio(outer, c), ratio(inner, c));
        ok('C5', best >= 3, t + ': the ring is only ' + best.toFixed(2) + ':1 against a mark filled ' + f);
      });
    });
    if (was2 === null) { root.removeAttribute('data-theme'); } else { root.setAttribute('data-theme', was2); }
  })();

  /* ---- Y2: the contrast the rule states as a figure, in both themes ------------
     A rule that gives a figure gets measured against it. Y2 says 4.5:1; its right-hand sample
     once carried near-black text on a near-black plate in the dark theme and no check noticed. */
  (function () {
    function rgb(s) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(s || ''); return m && [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]; }
    function lum(c) {
      var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    }
    function ratio(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
    var root = document.documentElement, was = root.getAttribute('data-theme');
    var good = document.querySelector('.lbl-good'), bad = document.querySelector('.lbl-bad');
    var stops = (cs(document.querySelector('.overbg')).backgroundImage.match(/rgb\(\d+, \d+, \d+\)/g) || []).map(rgb);
    ok('Y2', !!good && !!bad && stops.length >= 3, 'the Y2 sample is missing its label or its gradient');
    ['light', 'dark'].forEach(function (t) {
      root.setAttribute('data-theme', t);
      var plate = rgb(cs(good).backgroundColor), text = rgb(cs(good).color);
      ok('Y2', plate && plate[3] === 1, t + ': the backing plate is translucent, so the contrast is still against whatever is behind it');
      ok('Y2', ratio(text, plate) >= 4.5, t + ': label on its plate is ' + ratio(text, plate).toFixed(2) + ':1, under the 4.5:1 the rule states');
      var worst = Math.min.apply(null, stops.map(function (s) { return ratio(rgb(cs(bad).color), s); }));
      ok('Y2 (wrong sample)', worst < 3, t + ': the wrong sample is readable everywhere (' + worst.toFixed(2) + ':1), so the pair shows nothing');
    });
    if (was === null) { root.removeAttribute('data-theme'); } else { root.setAttribute('data-theme', was); }
  })();

  /* ---- F1: the nudge is wired up, visible, and does not move the field -------- */
  (function () {
    function rgb(c) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m && [+m[1], +m[2], +m[3]]; }
    function lum(c) { var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
    function ratio(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
    function surfaceOf(e) { for (; e; e = e.parentElement) { var c = cs(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)') { return rgb(c); } } return [255, 255, 255]; }
    var inp = $('r-site'), root = document.documentElement, was = root.getAttribute('data-theme');
    inp.value = '';
    var before = inp.getBoundingClientRect();
    ['light', 'dark'].forEach(function (t) {
      root.setAttribute('data-theme', t);
      inp.dispatchEvent(new Event('blur'));                       /* leaving it empty */
      var after = inp.getBoundingClientRect();
      var msg = $(inp.id + '-nudge');
      ok('F1', inp.getAttribute('aria-invalid') === 'true', t + ': the field is not marked invalid on the way out');
      ok('F1', msg && !msg.hidden && /needed/.test(msg.textContent), t + ': no message appeared beside the field');
      ok('F1', msg && inp.getAttribute('aria-describedby') === msg.id, t + ': the message is not tied to the field');
      ok('F1', msg && msg.previousElementSibling === inp, t + ': the message is not next to its field');
      ok('F1', Math.abs(after.width - before.width) < 0.5 && Math.abs(after.height - before.height) < 0.5,
         t + ': the field changed size when it was marked invalid (' + before.height + ' to ' + after.height + ')');
      var border = rgb(cs(inp).borderTopColor), surf = surfaceOf(inp.parentElement);
      ok('F1', border && ratio(border, surf) >= 3,
         t + ': the invalid border is ' + (border ? ratio(border, surf).toFixed(2) : '?') + ':1 against its surface; it needs 3:1');
    });
    /* it clears the moment the field is no longer empty, without waiting for another exit */
    inp.value = 'x'; inp.dispatchEvent(new Event('input'));
    ok('F1', !inp.hasAttribute('aria-invalid') && ($(inp.id + '-nudge') || { hidden: true }).hidden, 'the nudge stayed after the field was fixed');
    inp.value = ''; inp.removeAttribute('data-dirty');
    if (was === null) { root.removeAttribute('data-theme'); } else { root.setAttribute('data-theme', was); }
    /* the wrong half must still be wrong: no required marks, nothing nudges */
    ok('F1 (wrong sample)', !document.querySelector('#w-site[required]') && !$('w-site').closest('.demo').querySelector('[aria-invalid]'),
       'the wrong sample gained required marks or invalid state, so the pair shows nothing');
  })();

  /* ---- F9: Enter moves on, the last one submits, an irreversible form asks ----- */
  (function () {
    function enter(el, extra) {
      var ev = new KeyboardEvent('keydown', Object.assign({ key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }, extra || {}));
      el.focus(); el.dispatchEvent(ev); return ev;
    }
    var a = $('f9g-site'), b = $('f9g-type'), c = $('f9g-note'), out = $('f9GoodOut');
    out.textContent = 'not submitted';
    var e1 = enter(a);
    ok('F9', document.activeElement === b && e1.defaultPrevented, 'Enter in the first field did not move to the second');
    enter(b);
    ok('F9', document.activeElement === c, 'Enter in the second field did not move to the third');
    ok('F9', out.textContent === 'not submitted', 'Enter submitted the form before the last field');
    /* the browser's own implicit submission is what the last Enter relies on: it must not be cancelled */
    var last = enter(c);
    ok('F9', !last.defaultPrevented, 'Enter in the last field was cancelled, so the form cannot submit from the keyboard');
    $('f9GoodForm').dispatchEvent(new Event('submit', { cancelable: true }));
    ok('F9', out.textContent === 'job created', 'the form does not submit');
    /* an IME composition owns Enter */
    var ime = enter(a, { isComposing: true });
    ok('F9', !ime.defaultPrevented && document.activeElement === a, 'Enter during an IME composition moved on');
    /* a form that cannot be undone: the last Enter lands on the button and deletes nothing */
    var name = $('f9s-name'), sout = $('f9SensOut'); sout.textContent = 'nothing deleted';
    name.value = 'Taman Sri Indah';
    var se = enter(name);
    ok('F9', document.activeElement === $('f9SensBtn') && se.defaultPrevented, 'Enter in the last field of a delete form did not land on the confirming button');
    ok('F9', sout.textContent === 'nothing deleted', 'Enter in the last field of a delete form deleted without a confirmation');
    name.value = '';
    /* the wrong half must still submit on the first Enter, or the pair shows nothing */
    var bo = $('f9BadOut'); bo.textContent = 'not submitted'; $('f9b-site').value = 'x';
    enter($('f9b-site'));
    ok('F9 (wrong sample)', /submitted with 1 of 3/.test(bo.textContent), 'the wrong sample no longer submits on the first Enter');
    $('f9b-site').value = ''; bo.textContent = 'not submitted'; document.activeElement.blur();
  })();

  /* ---- N2: a panel can be closed by every route ----------------------------------- */
  (function () {
    function tap(el) {
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) {
        var C = t.indexOf('pointer') === 0 ? PointerEvent : MouseEvent;
        el.dispatchEvent(new C(t, { bubbles: true, cancelable: true, view: window, pointerType: 'mouse', button: 0 }));
      });
    }
    function open() { return document.querySelector('.fpop[data-show="1"]'); }
    var btn = document.querySelector('#t1-filter .demo.right .ftrig') || document.querySelector('.demo.right .ftrig');
    if (!btn) { bad('N2', 'no filter trigger found to test'); return; }
    tap(btn);
    ok('N2', !!open() && btn.getAttribute('aria-expanded') === 'true', 'the trigger did not open its panel');
    tap(btn);
    ok('N2', !open() && btn.getAttribute('aria-expanded') === 'false',
       'tapping the trigger again did not close the panel - a trigger that only opens traps the user, and a phone has no Escape');
    tap(btn);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    ok('N2', !open(), 'Escape did not close the panel');
    ok('N2', document.activeElement === btn || !open(), 'closing with Escape did not return focus to the trigger');
    tap(btn); tap(document.body);
    ok('N2', !open(), 'a click outside did not close the panel');
    tap(btn);
    var done = open() && open().querySelector('.fdone');
    var minH = matchMedia('(hover: none), (pointer: coarse)').matches ? 44 : 24;      /* the rule's own figures */
    /* offsetHeight, not the client rect: the panel has just opened and is still scaling in from 0.985,
       so its rect reads a 44px button as 43.3 */
    ok('N2', !!done && done.offsetHeight >= minH && done.getClientRects().length > 0, 'the panel has no visible Done button of at least ' + minH + 'px');
    if (done) { tap(done); }
    ok('N2', !open(), 'the Done button did not close the panel');
    ok('N2', document.activeElement === btn, 'Done did not return focus to the trigger that opened the panel');
    /* the open panel never holds more than one at a time: a second trigger swaps, it does not stack */
    var all = document.querySelectorAll('.demo.right .ftrig');
    if (all.length > 1) { tap(all[0]); tap(all[1]); ok('N2', document.querySelectorAll('.fpop[data-show="1"]').length === 1, 'two filter panels are open at once'); tap(document.body); }
  })();

  /* ---- T1 on a chart: the chart's filter is the same panel as a column's ---------- */
  (function () {
    function tap(el) {
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) {
        var C = t.indexOf('pointer') === 0 ? PointerEvent : MouseEvent;
        el.dispatchEvent(new C(t, { bubbles: true, cancelable: true, view: window, pointerType: 'mouse', button: 0 }));
      });
    }
    function open() { return document.querySelector('.fpop[data-show="1"]'); }
    function bars(id) { return $(id).querySelectorAll('rect').length; }
    var sec = $('t1-chart-filter');
    if (!sec) { bad('T1', 'the chart filter pair (#t1-chart-filter) is missing'); return; }
    /* the wrong half must stay what agents build: more than six chips, no count, no panel, and
       still filtering, or the pair stops showing that the defect is the shape of the filter and
       not whether it works. Up to six chips with a count and a clear pass T1, so it has nine. */
    var wrong = sec.querySelector('.demo.wrong'), chips = wrong.querySelectorAll('#cfBadChips button[aria-pressed]');
    ok('T1 (wrong sample)', chips.length > 6 && !wrong.querySelector('[aria-haspopup]') &&
       !/\d+\s*(of|\/)\s*\d+/.test(wrong.querySelector('.cfbar').textContent),
       'the wrong half is no longer more than six chips with no count and no panel, so CHARTBOX would pass it');
    /* the real verdict, when the page is served from the repository root: table-check's CHARTBOX
       fails the wrong half (skip lifted for the run) and passes the panel and the six chips */
    var TC = null;
    try {
      var xr = new XMLHttpRequest();
      xr.open('GET', '../../skills/kz-uicheck/checks/table-check.js?t=' + Date.now(), false); xr.send();
      if (xr.status === 200 && /function tableCheck/.test(xr.responseText)) { TC = xr.responseText; }
    } catch (e) { TC = null; }
    if (TC) {
      wrong.removeAttribute('data-table-check');
      var tcr = (0, eval)(TC);
      wrong.setAttribute('data-table-check', 'skip');
      var cbx = (tcr && tcr.failures || []).filter(function (f) { return /^CHARTBOX/.test(f); });
      ok('T1 (wrong sample)', cbx.length === 1 && /September \(w/.test(cbx[0]) && /past six/.test(cbx[0]),
         'table-check CHARTBOX did not fail the nine chips (and only them): ' + cbx.join(' / '));
    }
    ok('T1 (wrong sample)', wrong.getAttribute('data-table-check') === 'skip',
       'the wrong half lost data-table-check="skip", so table-check would count the sample as a page defect');
    if (chips.length) {
      var b0 = bars('cfBad'); tap(chips[0]);
      ok('T1 (wrong sample)', bars('cfBad') === b0 - 1, 'a chip no longer filters the wrong chart');
      tap(wrong.querySelector('#cfBadChips button[aria-pressed="false"]'));
    }
    /* the right half: a trigger that opens the T1 panel, which filters the chart live */
    var trig = $('cfTrig'), all = bars('cfGood');
    ok('T1', trig && trig.getAttribute('aria-haspopup') && /6 of 6/.test(trig.textContent),
       'the chart filter trigger does not declare its panel or does not say "6 of 6"');
    tap(trig);
    var pop = open();
    ok('T1', !!pop && trig.getAttribute('aria-expanded') === 'true', 'the chart filter trigger did not open the panel');
    if (!pop) { return; }
    ok('T1', pop.querySelectorAll('.sortbtn').length === 2 && !!pop.querySelector('.fq') &&
       !!pop.querySelector('.selall') && !!pop.querySelector('.selnone') && !!pop.querySelector('.fdone'),
       'the chart panel is missing sort, value search, Select all, Clear selection or Done');
    var vals = pop.querySelectorAll('.vals label');
    ok('T1', vals.length === all && Array.prototype.every.call(vals, function (l) { return /^\d+$/.test(l.querySelector('.c').textContent); }),
       'the chart panel does not list every site with a count');
    ok('T1', pop.querySelector('.n').textContent === all + ' of ' + all, 'the chart panel count does not read "n of m"');
    var cb = pop.querySelector('.vals input:checked');
    tap(cb);
    ok('T1', bars('cfGood') === all - 1, 'unticking a site did not redraw the chart without it (live apply)');
    ok('T1', !!open(), 'unticking a site closed the panel: the next tick is the likely next action');
    ok('T1', /5 of 6/.test(trig.textContent) && /5 of 6/.test(open().querySelector('.n').textContent),
       'the trigger and the panel count did not follow the tick');
    tap(open().querySelector('.selnone'));
    ok('T1', bars('cfGood') === 0 && /0 of 6/.test(trig.textContent), 'Clear selection did not empty the chart');
    tap(open().querySelector('.selall'));
    ok('T1', bars('cfGood') === all && /6 of 6/.test(trig.textContent), 'Select all did not bring every site back');
    tap(open().querySelector('.fdone'));
    ok('T1', !open() && document.activeElement === trig, 'Done did not close the chart panel and return focus');
    /* also right, up to six values: chips that show their state, a live "n of m", All and Clear */
    var cset = sec.querySelectorAll('#cfChipSet button[aria-pressed]'), cnt = $('cfChipCount'), six = bars('cfChips');
    ok('T1', cset.length >= 2 && cset.length <= 6 && six === cset.length && cnt.textContent === six + ' of ' + six &&
       !!$('cfChipAll') && !!$('cfChipClear') && !sec.querySelector('#cfChipsDemo').closest('[data-table-check]'),
       'the six-chip sample lost its count, its All or Clear, went past six, or is skipped from table-check');
    tap(cset[0]);
    ok('T1', bars('cfChips') === six - 1 && cnt.textContent === (six - 1) + ' of ' + six &&
       sec.querySelector('#cfChipSet button[aria-pressed="false"]'), 'a chip did not filter the chart, update the count and show its off state');
    tap($('cfChipClear'));
    ok('T1', bars('cfChips') === 0 && cnt.textContent === '0 of ' + six, 'Clear did not empty the chips chart');
    tap($('cfChipAll'));
    ok('T1', bars('cfChips') === six && cnt.textContent === six + ' of ' + six, 'All did not bring every site back');
  })();

  /* ---- N2 sample: the wrong half is a trap, the right half has four ways out ---- */
  (function () {
    function tap(el) {
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) {
        var C = t.indexOf('pointer') === 0 ? PointerEvent : MouseEvent;
        el.dispatchEvent(new C(t, { bubbles: true, cancelable: true, view: window, pointerType: 'mouse', button: 0 }));
      });
    }
    var bb = $('n2cBadBtn'), bp = $('n2cBadPop'), gb = $('n2cGoodBtn'), gp = $('n2cGoodPop');
    tap(bb); tap(bb);
    ok('N2 (wrong sample)', !bp.hidden, 'the wrong sample closes on a second tap, so it no longer shows the trap');
    tap(document.body);
    tap(gb); ok('N2', !gp.hidden && gb.getAttribute('aria-expanded') === 'true', 'the right sample did not open');
    tap(gb); ok('N2', gp.hidden, 'tapping the trigger again did not close the right sample');
    tap(gb); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    ok('N2', gp.hidden && document.activeElement === gb, 'Escape did not close it and return focus to the trigger');
    tap(gb); tap(document.body); ok('N2', gp.hidden, 'a tap on empty page did not close it');
    tap(gb); tap($('n2cGoodDone')); ok('N2', gp.hidden && document.activeElement === gb, 'Done did not close it and return focus');
    tap(gb); var tick = gp.querySelector('input'); tap(tick);
    ok('N2', !gp.hidden, 'ticking a value closed the panel: the next tick is the likely next action');
    tap(document.body);
  })();

  /* ---- L3: the two comparisons the rule states ---------------------------- */
  (function () {
    var good = document.querySelector('.rhythm-good');
    if (!good) { bad('L3', 'the rhythm sample is missing'); return; }
    var h = good.querySelectorAll('h3')[1];
    var inside = px(cs(h.previousElementSibling).marginBottom);
    var above = px(cs(h).marginTop), below = px(cs(h).marginBottom);
    ok('L3', above > below, 'the space above the heading is not larger than below it');
    ok('L3', below > inside || inside < above,
       'the gap between groups is not larger than the gap inside one');
  })();

  /* ---- L4: a shadow has an offset ---------------------------------------- */
  (function () {
    var good = document.querySelector('.e2'), bad2 = document.querySelector('.bad-lift');
    ok('L4', /0px [1-9]/.test(cs(good).boxShadow), 'the right-hand shadow has no vertical offset');
    ok('L4 (wrong sample)', /0px 0px/.test(cs(bad2).boxShadow),
       'the wrong sample gained an offset, so it no longer shows a halo');
  })();

  /* ---- L4: a raised surface differs from its ground, in both themes ------- */
  (function () {
    var root = document.documentElement, was = root.getAttribute('data-theme');
    function bg(el) { return cs(el).backgroundColor; }
    ['light', 'dark'].forEach(function (t) {
      root.setAttribute('data-theme', t);
      var good = $('l4FlatGood'), wrong = $('l4FlatBad');
      Array.prototype.forEach.call(good.querySelectorAll('.lift'), function (c) {
        ok('L4', bg(c) !== bg(good) && cs(c).boxShadow !== 'none', t + ': a right-hand card is the colour of its ground, so only its shadow lifts it');
      });
      Array.prototype.forEach.call(wrong.querySelectorAll('.lift'), function (c) {
        ok('L4 (wrong sample)', bg(c) === bg(wrong) && cs(c).boxShadow !== 'none',
           t + ': the wrong card no longer matches its ground or lost its shadow, so it shows nothing');
      });
    });
    if (was === null) { root.removeAttribute('data-theme'); } else { root.setAttribute('data-theme', was); }
  })();

  /* ---- L6: bounded beside a neighbour ------------------------------------- */
  (function () {
    var b = $('l6GoodLog'), u = $('l6BadLog');
    var bh = b.getBoundingClientRect().height, uh = u.getBoundingClientRect().height;
    ok('L6', bh < uh, 'the bounded list is not shorter than the unbounded one');
    ok('L6', b.scrollHeight > b.clientHeight + 1, 'the bounded list has nothing to scroll');
    ok('L6', $('l6Expand').getAttribute('aria-expanded') === 'false',
       'the expand control does not report its state');
  })();

  /* ---- L11: a sequence wraps only while all of it stays in view ----------- */
  (function () {
    var good = $('l11Good'), wrong = $('l11Bad'), fits = $('l11Fits');
    /* the tests layout-audit.js runs for WRAPPED SEQUENCE: a second row is a child that starts at or
       below another's bottom; the area is the nearest ancestor that scrolls or clips vertically */
    function wraps(el) {
      var b = Array.prototype.map.call(el.children, function (k) { return k.getBoundingClientRect(); });
      return b.some(function (a, i) { return b.some(function (c, j) { return i !== j && a.top >= c.bottom - 1; }); });
    }
    function room(el) {
      for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (/^(auto|scroll|hidden|clip)$/.test(cs(p).overflowY)) { return p.clientHeight; }
      }
      return window.innerHeight;
    }
    ok('L11', !wraps(good), 'the right sample wraps onto a second row');
    ok('L11', /^(auto|scroll)$/.test(cs(good).overflowX), 'the right sample cannot scroll sideways');
    ok('L11', good.scrollWidth > good.clientWidth + 1, 'the right sample has nothing to scroll');
    ok('L11', good.getAttribute('data-orientation') === 'horizontal',
       'the right sample is not marked, so layout-audit.js cannot find it');
    var now = good.querySelector('[aria-current]'), g = good.getBoundingClientRect(), c = now && now.getBoundingClientRect();
    ok('L11', c && c.left >= g.left - 1 && c.right <= g.right + 1,
       'the right sample does not open with its current item in view: the newest work is off to the side');
    var start = good.scrollLeft;
    good.scrollLeft = 0;
    var wheel = new WheelEvent('wheel', { deltaY: 60, bubbles: true, cancelable: true });
    good.dispatchEvent(wheel);
    ok('L11', good.scrollLeft > 0 && wheel.defaultPrevented, 'the wheel did not move the right sample sideways');
    good.scrollLeft = start;
    ok('L11 (wrong sample)', wraps(wrong) && wrong.getBoundingClientRect().height > room(wrong) + 1,
       'the wrong sample no longer wraps out of its panel, so it no longer shows the defect');
    ok('L11 (wrong sample)', wrong.getAttribute('data-orientation') === 'horizontal',
       'the wrong sample is not marked, so layout-audit.js would no longer fail it');
    ok('L11 (fits)', wraps(fits) && fits.getBoundingClientRect().height <= room(fits) + 1 &&
       fits.getAttribute('data-orientation') === 'horizontal' && fits.getAttribute('data-sequence') !== 'line',
       'the short grid no longer shows the allowed case: a marked sequence that wraps and still fits');
  })();

  /* ---- D6: no coloured stripe down one side of a card ---------------------- */
  (function () {
    /* the test layout-audit.js runs for STRIPE: a left or right border at least 2px and 2px
       wider than the widest other side, in a colour that shows */
    function stripe(el) {
      var s = cs(el), l = px(s.borderLeftWidth), r = px(s.borderRightWidth);
      var t = Math.max(px(s.borderTopWidth), px(s.borderBottomWidth));
      return (l >= 2 && l >= Math.max(t, r) + 2) || (r >= 2 && r >= Math.max(t, l) + 2);
    }
    function even(el) {
      var s = cs(el);
      return [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth].every(function (w) { return w === s.borderLeftWidth; }) &&
        !/inset/.test(s.boxShadow) && cs(el, '::before').content === 'none';
    }
    ['d6Good', 'd6Err'].forEach(function (k) {
      ok('D6', !stripe($(k)) && even($(k)), '#' + k + ' is no longer one border width on every side');
    });
    ok('D6', $('d6Good').querySelector('.d6ico'), 'the right sample lost the glyph that carries its status');
    ok('D6', cs($('d6Err')).borderLeftColor === cs($('d6Err').querySelector('.d6ico')).backgroundColor,
       'the error card does not colour its whole border in the error colour');
    ok('D6 (wrong sample)', stripe($('d6Bad')), 'the wrong sample no longer draws a side stripe, so it no longer shows the defect');
    ok('D6 (wrong sample)', $('d6Bad').getAttribute('data-layout-check') === 'skip',
       'the wrong sample is not opted out, so layout-audit.js fails the reference page itself');
  })();

  /* ---- D6: a child in a rounded corner takes the outer radius minus the inset ---- */
  (function () {
    /* the test layout-audit.js runs for RADIUS, at the corner each child is tucked into */
    function off(el, corner) {
      var p = el.parentElement, r = el.getBoundingClientRect(), q = p.getBoundingClientRect(), k = 'border' + corner + 'Radius';
      var inset = /Top/.test(corner) ? r.top - q.top : q.bottom - r.bottom;
      return Math.abs(px(cs(el)[k]) - Math.max(px(cs(p)[k]) - inset, 0));
    }
    function nest(id) {
      return [off($(id).querySelector('.d6media'), 'TopLeft'), off($(id).querySelector('.d6act'), 'BottomLeft')];
    }
    nest('d6NestGood').forEach(function (d) {
      ok('D6', d <= 2, 'a right-sample child is ' + Math.round(d) + 'px off its card\'s radius minus the inset');
    });
    ok('D6 (wrong sample)', nest('d6NestBad').every(function (d) { return d > 2; }),
       'the wrong sample\'s children now take the outer radius minus the inset, so it no longer shows the defect');
    ok('D6 (wrong sample)', $('d6NestBad').getAttribute('data-layout-check') === 'skip',
       'the wrong sample is not opted out, so layout-audit.js fails the reference page itself');
  })();

  /* ---- L8 / F10 / Y1 / Y5: the bottom bar, the keyboard, the line, the amount ----- */
  (function () {
    function lineBoxes(el) {
      var rg = document.createRange(); rg.selectNodeContents(el);
      var out = [];
      Array.prototype.forEach.call(rg.getClientRects(), function (q) {
        if (q.width < 1) { return; }
        var last = out[out.length - 1];
        if (last && q.top < last.bottom - q.height / 2) { last.right = Math.max(last.right, q.right); last.left = Math.min(last.left, q.left); return; }
        out.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
      });
      return out;
    }
    /* the measure layout-audit.js uses for LONG LINE */
    function cpl(el) {
      var ls = lineBoxes(el), w = ls.map(function (l) { return l.right - l.left; });
      var sum = w.reduce(function (a, b) { return a + b; }, 0);
      return Math.round(el.textContent.replace(/\s+/g, ' ').trim().length * Math.max.apply(null, w) / sum);
    }
    /* L8: scrolled to its end, the last row is under the bar (wrong) or above it (right) */
    function lastRowUnderBar(id) {
      var box = $(id), list = box.querySelector('.l8list'), bar = box.querySelector('.l8bar');
      box.scrollIntoView({ block: 'center' });          /* elementFromPoint sees only what is on screen */
      list.scrollTop = list.scrollHeight;
      var row = list.lastElementChild.getBoundingClientRect(), b = bar.getBoundingClientRect();
      var hit = document.elementFromPoint(row.left + row.width / 2, Math.min(row.bottom, b.bottom) - 4);
      return row.bottom > b.top + 1 && !!hit && bar.contains(hit);
    }
    ok('L8', !lastRowUnderBar('l8Good'), 'scrolled to the end, the right sample\'s last row is still under its bar');
    ok('L8 (wrong sample)', lastRowUnderBar('l8Bad'), 'the wrong sample\'s last row is no longer under the bar, so it no longer shows the defect');
    ok('L8 (wrong sample)', $('l8Bad').getAttribute('data-layout-check') === 'skip', 'the wrong sample is not opted out of layout-audit.js');

    /* F10: the keyboard each field opens */
    var g = { card: $('f10g-card'), cvc: $('f10g-cvc'), amt: $('f10g-amt') }, w = { card: $('f10b-card'), cvc: $('f10b-cvc'), amt: $('f10b-amt') };
    ok('F10', g.card.type === 'text' && g.card.inputMode === 'numeric' && g.card.autocomplete === 'cc-number', 'the right card number is not text + inputmode numeric + cc-number');
    ok('F10', g.cvc.type === 'text' && g.cvc.inputMode === 'numeric', 'the right security code is not text + inputmode numeric');
    ok('F10', g.amt.inputMode === 'decimal', 'the right amount does not open the decimal pad');
    ok('F10 (wrong sample)', !w.card.hasAttribute('inputmode') && /cc-number/.test(w.card.autocomplete), 'the wrong card number no longer opens letters');
    ok('F10 (wrong sample)', w.cvc.type === 'number', 'the wrong security code is no longer type="number"');
    ok('F10 (wrong sample)', !w.amt.hasAttribute('inputmode'), 'the wrong amount no longer opens letters');
    ok('F10 (wrong sample)', w.card.closest('[data-form-check="skip"]'), 'the wrong sample is not opted out of form-check.js');

    /* Y1: at a desktop width the wrong column runs past 80 characters a line; the right one never does */
    $('y1Good').querySelectorAll('p').forEach(function (p) { ok('Y1', cpl(p) <= 80, 'a right-sample paragraph holds ' + cpl(p) + ' characters a line'); });
    if ($('y1Bad').clientWidth >= 440) {
      ok('Y1 (wrong sample)', cpl($('y1Bad').querySelector('p')) > 80, 'the wrong paragraph holds ' + cpl($('y1Bad').querySelector('p')) + ' characters a line, so it no longer shows the defect');
    }
    ok('Y1 (wrong sample)', $('y1Bad').getAttribute('data-layout-check') === 'skip', 'the wrong sample is not opted out of layout-audit.js');

    /* Y5: the amount on one line and inside its tile */
    var gf = $('y5GoodFig'), tile = gf.parentElement.getBoundingClientRect();
    ok('Y5', lineBoxes(gf).length === 1, 'the right amount breaks over ' + lineBoxes(gf).length + ' lines');
    ok('Y5', gf.scrollWidth <= gf.clientWidth + 1 && lineBoxes(gf)[0].right <= tile.right, 'the right amount runs out of its tile');
    ok('Y5 (wrong sample)', lineBoxes($('y5BadFig')).length > 1, 'the wrong amount no longer wraps, so it no longer shows the defect');
    ok('Y5 (wrong sample)', $('y5Bad').getAttribute('data-layout-check') === 'skip', 'the wrong sample is not opted out of layout-audit.js');
  })();

  /* ---- V4: one quantity, one value, and the parts add up ------------------ */
  (function () {
    /* the reading agree-check.js makes: the first number in the text, compared at the shown decimals */
    function n(el) { var m = /(\d[\d,]*(?:\.\d+)?)/.exec(el.textContent); return m ? Math.round(parseFloat(m[1].replace(/,/g, '')) * 100) : null; }
    function agrees(box, key) {
      var v = Array.prototype.map.call(box.querySelectorAll('[data-quantity="' + key + '"]'), n);
      return v.length > 1 && v.every(function (x) { return x === v[0]; });
    }
    function adds(box, key) {
      var t = n(box.querySelector('[data-total="' + key + '"]'));
      var sum = Array.prototype.reduce.call(box.querySelectorAll('[data-part-of="' + key + '"]'), function (a, el) { return a + n(el); }, 0);
      return t === sum;
    }
    var good = $('v4Good'), wrong = $('v4Bad');
    ok('V4', agrees(good, 'v4ok-left'), 'the right sample shows the amount left as two different figures');
    ok('V4', adds(good, 'v4ok-split'), 'the right sample\'s shares no longer add up to its total');
    ok('V4 (wrong sample)', !agrees(wrong, 'v4-left') && !adds(wrong, 'v4-split'),
       'the wrong sample no longer disagrees or no longer fails to add up, so it no longer shows the defect');
    ok('V4 (wrong sample)', wrong.getAttribute('data-agree-check') === 'skip',
       'the wrong sample is not opted out, so agree-check.js fails the reference page itself');
  })();

  /* ---- Y4: a colour means one thing ---------------------------------------- */
  (function () {
    function rgb(c) { var m = /(\d+),\s*(\d+),\s*(\d+)/.exec(c); return m ? [+m[1], +m[2], +m[3]] : null; }
    function hue(c) {
      var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (!d) { return 0; }
      var h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return (h * 60 + 360) % 360;
    }
    function gap(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
    function lab(c) {
      var v = c.map(function (x) { x /= 255; return x > 0.04045 ? Math.pow((x + 0.055) / 1.055, 2.4) : x / 12.92; });
      var X = (v[0] * 0.4124 + v[1] * 0.3576 + v[2] * 0.1805) / 0.95047, Y = v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722,
        Z = (v[0] * 0.0193 + v[1] * 0.1192 + v[2] * 0.9505) / 1.08883;
      var f = function (t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
      return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
    }
    function dE(a, b) { var p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
    var probe = document.createElement('i'); document.body.appendChild(probe);
    function tok(name) { probe.style.color = 'var(' + name + ')'; return rgb(cs(probe).color); }
    var accent = tok('--accent'), status = [tok('--up'), tok('--down')];
    probe.remove();
    function ids(box) { return Array.prototype.map.call(box.querySelectorAll('[data-identity]'), function (el) { return rgb(cs(el).backgroundColor); }); }
    function clear(box) {
      var c = ids(box), okHue = c.every(function (x) { return status.every(function (st) { return gap(hue(x), hue(st)) >= 30; }); });
      var okDist = c.every(function (x, i) { return c.every(function (y, j) { return i === j || dE(x, y) >= 18; }); });
      return okHue && okDist;
    }
    var good = $('y4Good'), wrong = $('y4Bad');
    ok('Y4', clear(good), 'the right sample\'s identity colours sit near a status hue or too close to each other');
    ok('Y4', Array.prototype.every.call(good.querySelectorAll('b'), function (b) { return rgb(cs(b).color).join() !== accent.join(); }),
       'the right sample shows a static figure in the accent colour');
    ok('Y4 (wrong sample)', !clear(wrong) && rgb(cs($('y4BadTotal')).color).join() === accent.join(),
       'the wrong sample no longer puts the accent on a static figure or an identity near a status hue, so it no longer shows the defect');
    ok('Y4 (wrong sample)', wrong.getAttribute('data-colour-check') === 'skip',
       'the wrong sample is not opted out, so colour-check.js fails the reference page itself');
  })();

  /* ---- Y1: tabular figures where numbers stack ---------------------------- */
  (function () {
    var tab = document.querySelector('.numdemo.tab td');
    ok('Y1', /tabular-nums/.test(cs(tab).fontVariantNumeric),
       'the numeric column is not using tabular figures');
  })();

  /* ---- Y1: display type tightens its tracking (Appendix Q) ----------------- */
  (function () {
    /* the reading layout-audit.js makes for TRACKING: 32px or more, letter-spacing normal or not below 0 */
    function loose(el) { var s = cs(el); return s.letterSpacing === 'normal' || px(s.letterSpacing) >= 0; }
    var good = $('y1TrackGood').querySelector('p'), wrong = $('y1TrackBad').querySelector('p');
    ok('Y1', px(cs(good).fontSize) >= 32 && !loose(good),
       'the right display heading is ' + cs(good).fontSize + ' with letter-spacing ' + cs(good).letterSpacing + ', not tightened');
    ok('Y1', px(cs(good).letterSpacing) >= -0.03 * px(cs(good).fontSize) - 0.1,
       'the right display heading is tightened past -0.03em (' + cs(good).letterSpacing + ')');
    ok('Y1 (wrong sample)', px(cs(wrong).fontSize) >= 32 && loose(wrong),
       'the wrong display heading is now under 32px or tightened, so it no longer shows the defect');
    ok('Y1 (wrong sample)', $('y1TrackBad').getAttribute('data-layout-check') === 'skip',
       'the wrong sample is not opted out of layout-audit.js');
  })();

  /* ---- P1: the reserved box does not move what is below it ---------------- */
  (function () {
    var host = $('p1GoodHost');
    var note = host.nextElementSibling;
    var before = note.getBoundingClientRect().top;
    host.innerHTML = '<div class="loaded">Panel content</div>';
    var after = note.getBoundingClientRect().top;
    ok('P1', Math.abs(after - before) <= 1,
       'the reserved panel still shifted what follows it by ' + Math.round(after - before) + 'px');
    host.innerHTML = '<div class="skel"></div>';
  })();

  /* ---- P2: the defect is shown, and contained ----------------------------- */
  (function () {
    var wrong = document.querySelector('.bad-shrink');
    if (!wrong) { bad('P2', 'the shrink sample is missing'); return; }
    var row = wrong.closest('.rowx');
    var btn = row.querySelector('.btn');
    ok('P2 (wrong sample)', btn.getBoundingClientRect().right > row.getBoundingClientRect().right + 1,
       'the wrong sample no longer pushes its button out of the row');
    var demo = row.closest('.demo');
    ok('P2', demo.scrollWidth <= demo.clientWidth + 1,
       'the deliberate overflow escaped its sample and became a real page defect');
  })();

  /* ---- X2: each name states its own values -------------------------------- */
  (function () {
    var names = Array.prototype.map.call(document.querySelectorAll('#x2List [aria-label]'),
      function (b) { return b.getAttribute('aria-label'); });
    ok('X2', names.length > 1, 'the accessible bar list is missing');
    ok('X2', new Set(names).size === names.length,
       'two bars share an accessible name: ' + names.join(' / '));
    names.forEach(function (n) {
      ok('X2', /RM/.test(n), 'a name states a figure with no unit: "' + n + '"');
    });
    Array.prototype.forEach.call(document.querySelectorAll('#x2List button'), function (b) {
      var r = b.getBoundingClientRect();
      ok('X2', r.height >= 44, 'the bar target is ' + Math.round(r.height) + 'px tall, floor 44');
    });
  })();

  /* ---- structure: a wrong/right pair holds both halves ---------------------
     A scripted edit once swallowed a closing tag, so the right-hand demo ended up
     nested inside the wrong one: the pair had one child, the boxes stacked, and every
     other check stayed green because nothing was overflowing, clipped or mis-marked.
     Nesting is invisible to the eye and to the audit; it is visible to a count. */
  (function () {
    Array.prototype.forEach.call(document.querySelectorAll('section'), function (sec) {
      var pair = sec.querySelector('.pair');
      if (!pair) { return; }
      /* a section may add a further example in a pair of its own; every demo still sits in a pair */
      var held = Array.prototype.reduce.call(sec.querySelectorAll('.pair'), function (n, p) { return n + p.children.length; }, 0);
      var demos = sec.querySelectorAll('.demo').length;
      var name = (sec.querySelector('h2') || {}).textContent || 'a section';
      ok('structure', held === demos,
         name.slice(0, 34) + ': ' + demos + ' demos but the pairs hold ' +
         held + ' - one is nested inside another');
      ok('structure', pair.children.length >= 2,
         name.slice(0, 34) + ': a wrong/right pair with ' + pair.children.length + ' half');
    });
    /* and the wrapper that caused it: a scroller with no table is a stray container */
    Array.prototype.forEach.call(document.querySelectorAll('.tablescroll'), function (w) {
      ok('structure', !!w.querySelector('table'), 'a .tablescroll wraps no table');
      ok('structure', !w.querySelector('.demo'),
         'a .tablescroll swallowed a demo - its closing tag is missing');
    });
  })();

  /* ---- N5: the nav, swept - every destination, not the two you happened to try ---- */
  (function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('.jump a'));
    ok('N5', links.length > 0, 'the section nav is missing');

    var targets = [];
    links.forEach(function (a) {
      var href = a.getAttribute('href');
      var el = document.querySelector(href);
      ok('N5', !!el, 'the nav points at ' + href + ', which does not exist');
      if (el) { targets.push({ href: href, el: el }); }
    });

    /* A destination that another destination starts on top of can never be marked: the
       later one is already past the decision line while the earlier one's own content is
       still being read. Containment is not the test - a group heading is a sibling of its
       sections, not their parent - the test is the distance between consecutive
       destinations against the line the nav decides on. */
    var nav0 = document.querySelector('.jump');
    var nb = nav0.getBoundingClientRect();
    var navTop = nb.width > nb.height ? nb.height : 0;
    var fold = navTop + (window.innerHeight - navTop) * 0.33;
    var byDoc = targets.slice().sort(function (a, b2) { return a.el.offsetTop - b2.el.offsetTop; });
    byDoc.forEach(function (t, i) {
      var next = byDoc[i + 1];
      if (!next) { return; }
      var gap = next.el.offsetTop - t.el.offsetTop;
      if (gap < fold) {
        bad('N5', t.href + ' is only ' + Math.round(gap) + 'px before ' + next.href +
            ', which is inside the ' + Math.round(fold) + 'px decision line, so ' +
            t.href + ' can never be the current section');
      }
    });
    targets.forEach(function (t, i) {
      if (byDoc[i] !== t) {
        bad('N5', 'the nav lists ' + t.href + ' where the page has ' + byDoc[i].href +
            ': nav order and document order disagree');
      }
    });

    /* The mark is painted asynchronously - a frame, or a timer when there is no frame -
       so a sweep cannot read it in the same tick that moves the page. The structural
       checks above are synchronous; the sweep runs after, and reports to the console,
       because that is the honest shape of a check for something that settles later. */
    var keep = window.scrollY;
    var missed = [];
    var i = 0;
    (function step() {
      if (i >= targets.length) {
        window.scrollTo(0, keep);
        if (missed.length) {
          console.warn('rules check | N5 | the mark disagrees with the section on screen: ' +
                       missed.join(', '));
        } else {
          console.log('%crules check | N5 | nav swept: ' + targets.length +
                      ' destinations, each one marks itself', 'color:#1f7a4d');
        }
        return;
      }
      var t = targets[i++];
      document.documentElement.scrollTop = t.el.offsetTop;
      window.dispatchEvent(new Event('scroll'));  /* a set scrollTop does not always emit one */
      setTimeout(function () {
        var marked = document.querySelector('.jump [aria-current]');
        if (!marked || marked.getAttribute('href') !== t.href) {
          missed.push(t.href + ' marked ' + (marked ? marked.getAttribute('href') : 'nothing'));
        }
        step();
      }, 180);
    })();

    /* the mark is the item's own, not a separate element that has to be kept in step */
    var cur = document.querySelector('.jump [aria-current]');
    if (cur) {
      var r = cur.getBoundingClientRect(), n = cur.closest('.jump').getBoundingClientRect();
      ok('N5', r.top >= n.top - 1 && r.bottom <= n.bottom + 1,
         'the marked entry is outside its own nav box');
    }
  })();

  /* ---- M2-M6: section M, each right sample passes and each wrong one still fails --- */
  (function () {
    function moving(el) { return el.getAnimations({ subtree: true }).length; }
    function key(id) { $(id).dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true })); }
    /* M2: opened from the keyboard, the right palette has nothing running on the next frame */
    key('m2Good');
    ok('M2', $('m2GoodPal').getAttribute('data-open') === '1', 'K did not open the right palette');
    ok('M2', moving($('m2GoodPal')) === 0, 'the keyboard-opened palette is animating (' + moving($('m2GoodPal')) + ')');
    key('m2Good');
    key('m2Bad');
    ok('M2 (wrong sample)', moving($('m2BadPal')) > 0, 'the wrong palette no longer animates, so it shows nothing');
    key('m2Bad');

    /* M3: start scale and origin, read from the closed state */
    function scaleOf(el) { var m = /matrix\(([-\d.e]+)/.exec(cs(el).transform); return m ? Math.abs(+m[1]) : 1; }
    var good = $('m3GoodPop'), badp = $('m3BadPop');
    ok('M3', scaleOf(good) >= 0.9 && scaleOf(good) < 1, 'the right menu starts at scale ' + scaleOf(good).toFixed(2) + ', not 0.9-0.97');
    ok('M3', /^0px 0px/.test(cs(good).transformOrigin), 'the right menu does not grow from its top left: ' + cs(good).transformOrigin);
    ok('M3 (wrong sample)', scaleOf(badp) < 0.05, 'the wrong menu no longer starts at scale(0)');
    /* the right menu opens on the button that opened it: left edges aligned, top just under it. The
       origin is the top left, so the closed menu's box already sits where the open one will. */
    var gb = $('m3GoodBtn').getBoundingClientRect(), gp = good.getBoundingClientRect();
    ok('M3', Math.abs(gp.left - gb.left) <= 2 && gp.top >= gb.bottom - 1 && gp.top - gb.bottom <= 12,
       'the right menu does not open on its button: ' + Math.round(gp.left - gb.left) + 'px across, ' + Math.round(gp.top - gb.bottom) + 'px below it');

    /* M4: the property list and the curve */
    var g = cs($('m4Good')), b = cs($('m4Bad'));
    ok('M4', !/\ball\b/.test(g.transitionProperty), 'the right card transitions all');
    ok('M4', !/ease-in\b/.test(g.transitionTimingFunction), 'the right card is timed ease-in');
    ok('M4 (wrong sample)', /\ball\b/.test(b.transitionProperty) && /ease-in/.test(b.transitionTimingFunction),
       'the wrong card is no longer all + ease-in');

    /* M5: an :active rule that reaches the button and changes something */
    function pressed(el) {
      var hit = false;
      Array.prototype.forEach.call(document.styleSheets, function (sh) {
        var rules; try { rules = sh.cssRules; } catch (e) { return; }
        (function walk(rs) {
          Array.prototype.forEach.call(rs, function (r) {
            if (r.cssRules) { walk(r.cssRules); }
            if (!r.selectorText || !/:active/.test(r.selectorText)) { return; }
            r.selectorText.split(',').forEach(function (sel) {
              if (!/:active/.test(sel)) { return; }
              try { if (el.matches(sel.replace(/:active/g, '')) && /transform|box-shadow|background/.test(r.style.cssText)) { hit = true; } } catch (e) {}
            });
          });
        })(rules);
      });
      return hit;
    }
    ok('M5', pressed($('m5Good')), 'the right button has no :active rule that changes it');
    ok('M5 (wrong sample)', !pressed($('m5Bad')), 'the wrong button gained a press state');

    /* M6: hover one, wait past the delay, move to the next: the right bar shows it at once */
    function over(el) { el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); }
    function out(el) { el.dispatchEvent(new PointerEvent('pointerout', { bubbles: true })); }
    ['m6Good', 'm6Bad'].forEach(function (id) {
      var btns = $(id).querySelectorAll('[data-mtip]');
      over(btns[0]);
      setTimeout(function () {
        out(btns[0]); over(btns[1]);
        setTimeout(function () {
          var shown = $(id + 'Tip').getAttribute('data-show') === '1';
          out(btns[1]);
          if (id === 'm6Good' ? !shown : shown) {
            console.warn('rules check | ' + (id === 'm6Good' ? 'M6 | the next tooltip waited the full delay'
                                                             : 'M6 (wrong sample) | the wrong bar opened the next tooltip at once'));
          } else {
            console.log('%crules check | ' + (id === 'm6Good' ? 'M6' : 'M6 (wrong sample)') + ' | asserted', 'color:#1f7a4d');
          }
        }, 60);
      }, 450);
    });
  })();

  /* ---- Motion appendix: morph, don't swap (focus-check LOSTFOCUS, PUSHED) and the spring (motion-check
     BOUNCE). Each Copy is pressed from the keyboard: the right one keeps focus, its width and Share's
     place; the wrong one (opted out of focus-check) must still drop focus and push Share. */
  (function () {
    if (!$('mmGood')) { bad('Morph', 'the morph pair is missing'); return; }
    function press(id, share) {
      var b = $(id), row = $(share).parentElement;
      function x() { return $(share).getBoundingClientRect().left - row.getBoundingClientRect().left; }
      var x0 = x(), w0 = b.getBoundingClientRect().width;
      b.focus(); b.click();
      var r = { kept: document.activeElement === b, width: Math.abs(b.getBoundingClientRect().width - w0), moved: Math.abs(x() - x0) };
      b.blur();
      return r;
    }
    var g = press('mmGood', 'mmGoodShare');
    ok('Morph', g.kept, 'pressing the right Copy moved focus off it');
    ok('Morph', g.width <= 1 && g.moved <= 1, 'the right Copy changed width by ' + g.width.toFixed(1) + 'px and moved Share ' + g.moved.toFixed(1) + 'px');
    if ($('mmGood')) { $('mmGood').removeAttribute('data-done'); }   /* back to Copy */
    var w = press('mmBad', 'mmBadShare');
    ok('Morph (wrong sample)', !w.kept && w.moved > 1, 'the wrong Copy no longer drops focus and pushes Share (moved ' + w.moved.toFixed(1) + 'px)');

    /* the spring: the right dot's curve runs about 1.5% past its end, the wrong one more than 5% */
    function overshoot(t) {
      var top = 1, m = /cubic-bezier\(([^)]*)\)/.exec(t);
      if (m) {
        var p = m[1].split(',').map(parseFloat);
        for (var s = 0; s <= 100; s++) { var u = s / 100; top = Math.max(top, 3 * (1 - u) * (1 - u) * u * p[1] + 3 * (1 - u) * u * u * p[3] + u * u * u); }
      } else if (/^linear\(/.test(t)) {
        t.slice(7, -1).split(',').forEach(function (stop) { top = Math.max(top, parseFloat(stop) || 0); });
      }
      return top - 1;
    }
    var og = overshoot(cs($('msGood')).transitionTimingFunction), ob = overshoot(cs($('msBad')).transitionTimingFunction);
    ok('Spring', og > 0.01 && og <= 0.05, 'the right dot runs ' + (og * 100).toFixed(1) + '% past its end, not the spring token\'s 1.5%');
    ok('Spring (wrong sample)', ob > 0.05, 'the wrong dot runs only ' + (ob * 100).toFixed(1) + '% past its end, so it shows no bounce');
  })();

  /* ---- G1-G10: section G, each wrong diagram still shows its defect and each right one does not ----
     Measured as drawn: every line is sampled along its length with getPointAtLength and mapped to
     the screen with getScreenCTM, boxes and plates are read with getBoundingClientRect, and
     distances are turned back into viewBox units, so the figures hold at any width. */
  (function () {
    if (!$('g3Good')) { bad('G', 'section G is missing'); return; }
    function unit(svg) { var w = svg.viewBox.baseVal.width; return w ? svg.getBoundingClientRect().width / w : 1; }
    function line(el) {
      var m = el.getScreenCTM(), len = el.getTotalLength(), arr = [];
      for (var d = 0; d <= len; d += 1) { var q = el.getPointAtLength(d); arr.push(new DOMPoint(q.x, q.y).matrixTransform(m)); }
      return arr;
    }
    function lines(svg) { return Array.prototype.map.call(svg.querySelectorAll('path.ln'), line); }
    function rects(svg, sel) { return Array.prototype.slice.call(svg.querySelectorAll(sel)); }
    function within(p, r, pad) { return p.x > r.left + pad && p.x < r.right - pad && p.y > r.top + pad && p.y < r.bottom - pad; }
    function overlap(a, b) {
      return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
             Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    }
    function contains(o, i) { return i.left >= o.left - 0.5 && i.right <= o.right + 0.5 && i.top >= o.top - 0.5 && i.bottom <= o.bottom + 0.5; }
    /* the longest straight slanted run in a line, in viewBox units */
    function slant(P, k) {
      var run = 0, worst = 0, start = null;
      for (var i = 4; i < P.length; i++) {
        var dx = P[i].x - P[i - 4].x, dy = P[i].y - P[i - 4].y, diag = Math.abs(dx) > 0.6 * k && Math.abs(dy) > 0.6 * k, dir = Math.atan2(dy, dx);
        if (diag && start !== null && Math.abs(dir - start) < 0.03) { run++; } else { run = 0; start = diag ? dir : null; }
        worst = Math.max(worst, run);
      }
      return worst / k;
    }
    /* the most stroke any two lines share, in viewBox units */
    function stacked(L, k) {
      var most = 0;
      for (var i = 0; i < L.length; i++) {
        for (var j = i + 1; j < L.length; j++) {
          var n = L[i].filter(function (a) { return L[j].some(function (b) { return Math.abs(a.x - b.x) < 1.5 && Math.abs(a.y - b.y) < 1.5; }); }).length;
          most = Math.max(most, n / k);
        }
      }
      return most;
    }
    /* how far, in viewBox units, a line runs inside a box that is neither of its ends */
    function behind(svg) {
      var k = unit(svg), boxes = rects(svg, 'rect.box').map(function (b) { return b.getBoundingClientRect(); }), most = 0;
      lines(svg).forEach(function (P) {
        function end(p) { return boxes.filter(function (r) { return p.x >= r.left - 12 && p.x <= r.right + 12 && p.y >= r.top - 12 && p.y <= r.bottom + 12; })[0]; }
        var a = end(P[0]), z = end(P[P.length - 1]);
        boxes.forEach(function (r) {
          if (r === a || r === z) { return; }
          most = Math.max(most, P.filter(function (p) { return within(p, r, 3 * k); }).length / k);
        });
      });
      return most;
    }
    /* each plate: does it cover a line, how far is it from the nearest line, is it under a later box */
    function plates(svg) {
      var k = unit(svg), L = lines(svg), all = Array.prototype.slice.call(svg.querySelectorAll('*'));
      return rects(svg, 'rect.plate').map(function (pl) {
        var r = pl.getBoundingClientRect(), covers = false, gap = Infinity;
        L.forEach(function (P) {
          if (P.filter(function (p) { return within(p, r, 0); }).length > 6) { covers = true; }
          P.forEach(function (p) { gap = Math.min(gap, Math.max(r.left - p.x, p.x - r.right, r.top - p.y, p.y - r.bottom) / k); });
        });
        var under = rects(svg, 'rect.box').some(function (b) {
          var br = b.getBoundingClientRect();
          return all.indexOf(b) > all.indexOf(pl) && overlap(br, r) > 0 && !contains(br, r);
        });
        return { name: (pl.nextElementSibling || {}).textContent, covers: covers, gap: gap, under: under };
      });
    }
    function legend(svg) {
      var key = svg.querySelector('g.legend').getBoundingClientRect(), boxes = rects(svg, 'rect.box').map(function (b) { return b.getBoundingClientRect(); });
      return {
        hits: boxes.some(function (b) { return overlap(b, key) > 0; }),
        above: key.top < Math.max.apply(null, boxes.map(function (b) { return b.bottom; })) - 2
      };
    }
    function scroller(svg) {
      for (var p = svg.parentElement; p && !p.classList.contains('demo'); p = p.parentElement) {
        if (/(auto|scroll)/.test(cs(p).overflowX)) { return p; }
      }
      return null;
    }

    /* G3 / G4 */
    var b3 = $('g3Bad'), g3 = $('g3Good');
    ok('G3 (wrong sample)', lines(b3).some(function (P) { return slant(P, unit(b3)) > 16; }), 'g3Bad no longer has a straight slanted run');
    ok('G4 (wrong sample)', stacked(lines(b3), unit(b3)) >= 12, 'g3Bad no longer has two lines drawn on top of each other');
    ok('G3', !lines(g3).some(function (P) { return slant(P, unit(g3)) > 16; }), 'g3Good has a straight slanted run');
    ok('G4', stacked(lines(g3), unit(g3)) < 12, 'g3Good has two lines sharing ' + Math.round(stacked(lines(g3), unit(g3))) + 'px of stroke');

    /* G5 */
    ok('G5 (wrong sample)', behind($('g5Bad')) > 4, 'g5Bad no longer runs a line behind a box that is not its end');
    ok('G5', behind($('g5Good')) <= 4, 'g5Good runs ' + Math.round(behind($('g5Good'))) + 'px of a line behind a box that is not its end');

    /* G6 */
    var p6b = plates($('g6Bad')), p6g = plates($('g6Good'));
    ok('G6 (wrong sample)', p6b.some(function (p) { return p.covers; }), 'no plate in g6Bad covers its line any more');
    ok('G6 (wrong sample)', p6b.some(function (p) { return p.under; }), 'no plate in g6Bad is under a box drawn after it any more');
    p6g.forEach(function (p) {
      ok('G6', !p.covers, 'g6Good: plate ' + p.name + ' covers its line');
      ok('G6', !p.under, 'g6Good: plate ' + p.name + ' is partly under a box drawn after it');
      ok('G6', p.covers || p.gap >= 4, 'g6Good: plate ' + p.name + ' is ' + p.gap.toFixed(1) + 'px from a line (4 or more)');
    });

    /* G7 */
    var k7b = legend($('g7Bad')), k7g = legend($('g7Good'));
    ok('G7 (wrong sample)', k7b.hits || k7b.above, 'the g7Bad key now sits clear below the drawing');
    ok('G7', !k7g.hits && !k7g.above, 'the g7Good key ' + (k7g.hits ? 'overlaps a box' : 'sits above the lowest box'));

    /* G8 */
    var b8 = $('g8Bad'), g8 = $('g8Good'), w8 = g8.viewBox.baseVal.width;
    ok('G8 (wrong sample)', px(cs(b8).minWidth) < b8.viewBox.baseVal.width && !scroller(b8),
       'g8Bad gained a min-width or a sideways scroller, so it no longer shrinks');
    ok('G8', px(cs(g8).minWidth) === w8, 'g8Good min-width is ' + cs(g8).minWidth + ', its viewBox is ' + w8 + ' wide');
    ok('G8', !!g8.parentElement && cs(g8.parentElement).overflowX === 'auto', 'g8Good is not inside an overflow-x:auto parent');
    /* G8: a right diagram that scrolls says so - an edge shadow, and the cue line while (and only while)
       it overflows. g8Good is wider than its card at every width, so this always runs at least once. */
    var overflowed = 0;
    ['g2Good', 'g3Good', 'g5Good', 'g6Good', 'g7Good', 'g8Good', 'g9Good'].forEach(function (id) {
      var sc = scroller($(id)), cue = sc && sc.nextElementSibling, over = !!sc && sc.scrollWidth > sc.clientWidth + 1;
      if (!sc) { bad('G8', id + ' has no sideways scroller'); return; }
      var shown = !!cue && cue.getAttribute('data-diagram') === 'cue' && cue.getBoundingClientRect().height > 0;
      if (over) {
        overflowed++;
        ok('G8', shown, id + ' overflows its card (' + sc.scrollWidth + ' in ' + sc.clientWidth + 'px) and shows no cue line under it');
        ok('G8', /gradient\(/.test(cs(sc).backgroundImage), id + ' overflows its card with no edge shadow on its scroller');
      } else {
        ok('G8', !shown, id + ' fits its card but still says to scroll sideways');
      }
    });
    ok('G8', overflowed > 0, 'no right diagram overflows its card, so the scroll cue was never exercised');

    /* G2 / G10 */
    var nb = $('g2Bad').querySelectorAll('rect.box').length, ab = $('g2Bad').querySelectorAll('rect.box.acc').length;
    var ng = $('g2Good').querySelectorAll('rect.box').length, ag = $('g2Good').querySelectorAll('rect.box.acc').length;
    ok('G2 (wrong sample)', nb > 9, 'g2Bad is down to ' + nb + ' boxes');
    ok('G10 (wrong sample)', ab > 2, 'g2Bad is down to ' + ab + ' accent boxes');
    ok('G2', ng <= 9, 'g2Good holds ' + ng + ' boxes');
    ok('G10', ag === 1, 'g2Good has ' + ag + ' accent boxes, not one');

    /* G9: every right sample is a named figure */
    ['g3Good', 'g5Good', 'g6Good', 'g7Good', 'g8Good', 'g2Good'].forEach(function (id) {
      var svg = $(id), ids = (svg.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
      var nodes = ids.map(function (x) { return document.getElementById(x); });
      var filled = nodes.length > 0 && nodes.every(function (n) { return n && n.textContent.trim(); });
      var title = nodes.some(function (n) { return n && n.tagName.toLowerCase() === 'title'; });
      var desc = nodes.some(function (n) { return n && n.tagName.toLowerCase() === 'desc'; });
      ok('G9', svg.getAttribute('role') === 'img' && filled && title && desc,
         id + ' is not a named figure: needs role="img" and aria-labelledby naming a filled <title> and <desc>');
    });
  })();

  /* ---- A5, A1 (outcome, completion), B5, D1, D6 tells, M7 ---------------------- */
  (function () {
    /* A5: the right Save answers on the press; the wrong one still says nothing */
    $('a5Good').click();
    ok('A5', $('a5Good').textContent.trim() === 'Saving' && $('a5Good').getAttribute('aria-busy') === 'true',
       'the right Save did not turn to Saving with aria-busy on the press');
    $('a5Bad').click();
    ok('A5 (wrong sample)', $('a5Bad').textContent.trim() === 'Save', 'the wrong Save now answers at once, so it no longer shows the defect');
    ok('A5 (wrong sample)', $('a5Bad').closest('[data-toast-check="skip"]'), 'the wrong sample is not opted out of toast-check.js');

    /* A1: the outcome on the control */
    $('a1oGood').click();
    ok('A1', $('a1oGood').textContent.trim() === 'Copied', 'the right Copy did not become Copied');
    ok('A1', $('a1oGoodSay').textContent.trim() === 'Copied', 'the right Copy did not tell a screen reader');
    $('a1oBad').click();
    ok('A1 (wrong sample)', $('a1oBad').textContent.trim() === 'Copy', 'the wrong Copy now changes, so it no longer shows the defect');

    /* A1: the end of a long flow */
    $('a1dGoodPay').click();
    ok('A1', /Paid/.test($('a1dGood').textContent) && /Track order/.test($('a1dGood').textContent),
       'the right checkout does not end on a completion state with a next step');
    $('a1dBadPay').click();
    ok('A1 (wrong sample)', !/Paid/.test($('a1dBad').textContent), 'the wrong checkout now confirms, so it no longer shows the defect');

    /* B5: where the primary action sits inside the sheet */
    function at(id) {
      var d = $(id), b = d.querySelector('.btn.primary'), r = d.getBoundingClientRect(), q = b.getBoundingClientRect();
      return (q.top + q.height / 2 - r.top) / r.height;
    }
    ok('B5', at('b5Good') > 2 / 3, 'the right sheet\'s primary action is not in its bottom third');
    ok('B5 (wrong sample)', at('b5Bad') < 1 / 3, 'the wrong sheet\'s primary action left the top third, so it no longer shows the defect');
    ok('B5 (wrong sample)', $('b5Bad').getAttribute('data-layout-check') === 'skip', 'the wrong sample is not opted out of layout-audit.js');

    /* D1: a written direction */
    ok('D1', $('d1Good').querySelectorAll('.d1refs li').length >= 3 && $('d1Good').querySelectorAll('.d1avoid li').length >= 1,
       'the right direction lost its references or what to avoid');
    ok('D1 (wrong sample)', !$('d1Bad').querySelector('li'), 'the wrong sample now lists references, so it no longer shows the defect');

    /* D6 tells: the same tests layout-audit.js runs */
    var GREET = /^(welcome( back)?|good (morning|afternoon|evening)|hi|hello|hey)\b[\s,!]/i, SPARK = String.fromCharCode(0x2728);
    ok('D6', !GREET.test($('tGood').querySelector('h3').textContent.trim() + ' ') && $('tGood').textContent.indexOf(SPARK) < 0,
       'the right dashboard opens on a greeting or carries a sparkle');
    ok('D6 (wrong sample)', GREET.test($('tBad').querySelector('h3').textContent.trim() + ' ') && $('tBad').textContent.indexOf(SPARK) > -1,
       'the wrong dashboard lost its greeting or sparkle, so it no longer shows the defect');

    /* M7: a drag past the start edge */
    function pull(id) {
      var el = $(id), tr = el.firstElementChild, r = el.getBoundingClientRect(), x = r.left + 40, y = r.top + r.height / 2;
      var o = function (dx) { return { bubbles: true, pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x + dx, clientY: y, buttons: 1 }; };
      var b0 = tr.getBoundingClientRect().left;
      el.dispatchEvent(new PointerEvent('pointerdown', o(0)));
      el.dispatchEvent(new PointerEvent('pointermove', o(120)));
      var moved = tr.getBoundingClientRect().left - b0;
      el.dispatchEvent(new PointerEvent('pointerup', o(120)));
      return moved;
    }
    var g = pull('m7Good');
    ok('M7', g > 20 && g < 80, 'the right rail moved ' + Math.round(g) + 'px for a 120px pull past its edge; it should give about a third');
    ok('M7 (wrong sample)', Math.abs(pull('m7Bad')) < 2, 'the wrong rail now gives at the edge, so it no longer shows the defect');
    ok('M7 (wrong sample)', $('m7Bad').closest('[data-motion-check="skip"]'), 'the wrong sample is not opted out of motion-check.js');
  })();

  /* ---- L10, N3, V1, V2, G9: a pair for each rule that had none --------------------- */
  (function () {
    function texts(el) { return Array.prototype.map.call(el.children, function (c) { return c.textContent; }); }
    function cut(sp) { return sp.scrollWidth > sp.clientWidth + 1; }

    /* L10: the same strip, turned down the light side, every label whole */
    var b10 = $('l10Bad'), g10 = $('l10Good');
    if (!b10 || !g10) { bad('L10', 'the L10 pair is missing'); } else {
      var page = g10.parentElement.querySelector('.l10page'), cur = g10.querySelector('[aria-current]');
      ok('L10', texts(g10).join('|') === texts(b10).join('|'), 'the turned strip does not hold the same items in the same order as the squeezed one');
      ok('L10', cs(g10).flexDirection === 'column', 'the right strip does not run down the side');
      ok('L10', !Array.prototype.some.call(g10.children, cut), 'a label in the turned strip is cut');
      ok('L10', !!cur && cur.textContent === 'Schedule', 'the turned strip lost the mark on where the reader is');
      ok('L10', !!page && g10.getBoundingClientRect().left >= page.getBoundingClientRect().right, 'the turned strip is not on the light (right) side of the text');
      ok('L10 (wrong sample)', Array.prototype.some.call(b10.children, cut), 'no label in the squeezed strip is cut, so it no longer shows the defect');
      ok('L10 (wrong sample)', b10.closest('[data-layout-check="skip"]'), 'the wrong sample is not opted out of layout-audit.js');
    }

    /* N3: the menu behind More lists every destination, the bar's included */
    var nb = $('n3Bad'), ng = $('n3Good'), bar = ['Home', 'Jobs', 'Sites', 'Inbox'];
    if (!nb || !ng) { bad('N3', 'the N3 pair is missing'); } else {
      var all = texts(ng);
      ok('N3', all.length === 8 && bar.every(function (d) { return all.indexOf(d) > -1; }), 'the right menu does not list all eight destinations, the four in the bar included');
      ok('N3 (wrong sample)', bar.every(function (d) { return texts(nb).indexOf(d) < 0; }), 'the wrong menu now lists the bar destinations, so it no longer shows the defect');
    }

    /* V1: after Sort then Reset, the right sample reads unsorted; the wrong one still reads sorted */
    var vs = $('v1GoodSort'), vr = $('v1GoodReset'), ws = $('v1BadSort'), wr = $('v1BadReset');
    if (!vs || !ws) { bad('V1', 'the V1 pair is missing'); } else {
      vs.click();
      ok('V1', vs.getAttribute('aria-pressed') === 'true' && $('v1GoodCap').textContent === 'Sorted A to Z' &&
         $('v1GoodList').firstElementChild.textContent === 'Bukit Jalil Block C', 'Sort does not order, mark and caption the right sample together');
      vr.click();
      ok('V1', vs.getAttribute('aria-pressed') === 'false' && $('v1GoodCap').textContent === 'Original order' &&
         $('v1GoodList').firstElementChild.textContent === 'Puchong Utama 6', 'after Reset the right sample still reads sorted');
      ws.click(); wr.click();
      ok('V1 (wrong sample)', ws.getAttribute('aria-pressed') === 'true' && $('v1BadCap').textContent === 'Sorted A to Z' &&
         $('v1BadList').firstElementChild.textContent === 'Puchong Utama 6', 'after Reset the wrong sample no longer reads sorted over an unsorted list, so it no longer shows the defect');
      ws.click(); ws.click();                               /* back to its first state */
    }

    /* V2: with nothing matched, the right count reads 0; the wrong one keeps its last number */
    function pick(id, region) { $(id).querySelector('[data-region="' + region + '"]').click(); }
    if (!$('v2GoodSeg') || !$('v2BadSeg')) { bad('V2', 'the V2 pair is missing'); } else {
      pick('v2GoodSeg', 'Island'); pick('v2BadSeg', 'Island');
      ok('V2', $('v2GoodRead').textContent === '0 sites' && !!$('v2GoodList').querySelector('.empty'), 'with nothing matched the right count reads "' + $('v2GoodRead').textContent + '"');
      ok('V2 (wrong sample)', $('v2BadRead').textContent !== '0 sites' && !!$('v2BadList').querySelector('.empty'), 'the wrong count now follows the empty path, so it no longer shows the defect');
      pick('v2GoodSeg', 'all'); pick('v2BadSeg', 'all');
      ok('V2', $('v2GoodRead').textContent === '4 sites', 'back on All the right count reads "' + $('v2GoodRead').textContent + '"');
    }

    /* G9: a named figure (role, a filled title and desc, ids used once) against a nameless one */
    var g9 = $('g9Good'), b9 = $('g9Bad');
    if (!g9 || !b9) { bad('G9', 'the G9 pair is missing'); } else {
      var ids = (g9.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
      ok('G9', g9.getAttribute('role') === 'img' && ids.length === 2 && ids.every(function (id) {
        var e = document.getElementById(id);
        return !!e && !!e.textContent.trim() && document.querySelectorAll('[id="' + id + '"]').length === 1;
      }) && g9.firstElementChild.tagName.toLowerCase() === 'title', 'the right diagram is not a named figure with its title first, a description, and ids used once');
      ok('G9 (wrong sample)', !b9.getAttribute('role') && !b9.querySelector('title'), 'the wrong diagram gained a name, so it no longer shows the defect');
      ok('G9 (wrong sample)', b9.closest('[data-diagram-check="skip"]'), 'the wrong sample is not opted out of diagram-check.js');
    }
  })();

  /* ---- A6, F10 paste, F11, M8, M9, Y2 styled text, X4, X5, and the rails' keyboard route -------- */
  (function () {
    function lumOf(c) {
      var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    }
    function rgb(str) { var m = String(str).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; }
    function contrast(a, b) { var x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function ground(el) {
      for (var n = el; n; n = n.parentElement) { var c = cs(n).backgroundColor, m = String(c).match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0)) { return m.slice(0, 3).map(Number); } }
      return [255, 255, 255];
    }
    function weakestStop(el, bg) {
      var stops = (cs(el).backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(rgb);
      return Math.min.apply(null, stops.map(function (st) { return contrast(st, bg); }));
    }

    /* A6 */
    var a6b = $('a6BadAsk'), a6g = $('a6GoodAsk');
    if (!a6b || !a6g) { bad('A6', 'the A6 pair is missing'); } else {
      ok('A6', a6g.hasAttribute('data-kz-wait-test') && /stop/i.test($('a6GoodStop').textContent), 'the right wait has no Stop or is not marked data-kz-wait-test');
      ok('A6', !$('a6GoodOut').hasAttribute('aria-live') && $('a6GoodOut').hasAttribute('aria-busy') && !!$('a6Good').querySelector('[role="status"]'),
         'the right wait streams into a live region, or has no aria-busy region and one status line');
      ok('A6 (wrong sample)', $('a6BadOut').getAttribute('aria-live') === 'polite' && !a6b.closest('.demo').querySelector('.a6stop'),
         'the wrong wait gained a Stop or stopped streaming into a live region, so it no longer shows the defect');
      ok('A6 (wrong sample)', a6b.closest('[data-toast-check="skip"]'), 'the wrong sample is not opted out of toast-check.js');
    }

    /* F10: a paste spreads across the right boxes, and stays one digit in the wrong ones */
    function pasteInto(id) {
      var bx = Array.prototype.slice.call(document.querySelectorAll('#' + id + ' input'));
      bx.forEach(function (b) { b.value = ''; });
      var dt = new DataTransfer(); dt.setData('text/plain', '482913');
      var ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
      bx[0].dispatchEvent(ev);
      if (!ev.defaultPrevented) { bx[0].value = '4'; }
      var got = bx.map(function (b) { return b.value; }).join('');
      bx.forEach(function (b) { b.value = ''; });
      return got;
    }
    if (!$('f10pGood') || !$('f10pBad')) { bad('F10', 'the code-box pair is missing'); } else {
      ok('F10', pasteInto('f10pGood') === '482913', 'a pasted code did not spread across the right boxes');
      ok('F10', document.querySelector('#f10pGood input').getAttribute('autocomplete') === 'one-time-code', 'the right first box does not name autocomplete="one-time-code"');
      ok('F10 (wrong sample)', pasteInto('f10pBad') === '4', 'the wrong boxes now take a whole pasted code, so they no longer show the defect');
      ok('F10 (wrong sample)', $('f10pBad').closest('[data-form-check="skip"]'), 'the wrong sample is not opted out of form-check.js');
    }

    /* F11 */
    if (!$('f11Good') || !$('f11Bad')) { bad('F11', 'the drop-zone pair is missing'); } else {
      ok('F11', !!$('f11Good').querySelector('input[type="file"]') && /MB/.test($('f11Good').textContent), 'the right zone is not a file input that says what it takes');
      ok('F11', $('f11Queue').querySelectorAll('button').length === 2, 'the right queue lost its Cancel or its Retry');
      ok('F11 (wrong sample)', !$('f11Bad').querySelector('input[type="file"]') && /drop files/i.test($('f11Bad').textContent), 'the wrong zone gained a file input, so it no longer shows the defect');
      ok('F11 (wrong sample)', $('f11Bad').closest('[data-form-check="skip"]'), 'the wrong sample is not opted out of form-check.js');
    }

    /* M8 */
    var m8b = $('m8Bad'), m8g = $('m8Good');
    if (!m8b || !m8g) { bad('M8', 'the M8 pair is missing'); } else {
      var dotB = cs(m8b.querySelector('.ldot')), dotG = cs(m8g.querySelector('.ldot'));
      var runG = (parseFloat(dotG.animationIterationCount) || 0) * parseFloat(dotG.animationDuration);
      ok('M8', dotG.animationIterationCount !== 'infinite' && runG <= 5, 'the right dot runs ' + runG + 's or for ever, not under five seconds');
      ok('M8 (wrong sample)', dotB.animationIterationCount === 'infinite', 'the wrong dot no longer loops for ever, so it no longer shows the defect');
      ok('M8 (wrong sample)', m8b.closest('[data-motion-check="skip"]'), 'the wrong sample is not opted out of motion-check.js');
    }

    /* M9 */
    var m9b = $('m9Bad'), m9g = $('m9Good');
    if (!m9b || !m9g) { bad('M9', 'the M9 pair is missing'); } else {
      /* Chrome serialises 'y proximity' as 'y': proximity is the default */
      ok('M9', /(^|\s)y(\s|$)/.test(cs(m9g).scrollSnapType) && !/mandatory/.test(cs(m9g).scrollSnapType), 'the right box does not snap with proximity');
      ok('M9 (wrong sample)', /mandatory/.test(cs(m9b).scrollSnapType) && m9b.firstElementChild.getBoundingClientRect().height > m9b.clientHeight,
         'the wrong box no longer snaps mandatory to an item taller than itself, so it no longer shows the defect');
      ok('M9 (wrong sample)', m9b.closest('[data-motion-check="skip"]'), 'the wrong sample is not opted out of motion-check.js');
    }

    /* Y2: styled text read by what the eye sees */
    var yob = $('y2oBad'), yog = $('y2oGood'), ygb = $('y2gBad'), ygg = $('y2gGood');
    if (!yob || !yog || !ygb || !ygg) { bad('Y2', 'the styled-text pair is missing'); } else {
      ok('Y2', contrast(rgb(cs(yog).webkitTextStrokeColor), ground(yog)) >= 3 && parseFloat(cs(yog).fontSize) >= 24, 'the right outline is under 3:1 by its stroke, or under 24px');
      ok('Y2', weakestStop(ygg, ground(ygg)) >= 3, 'a stop of the right gradient is under 3:1');
      ok('Y2 (wrong sample)', contrast(rgb(cs(yob).webkitTextStrokeColor), ground(yob)) < 3 && weakestStop(ygb, ground(ygb)) < 3,
         'the wrong outline or gradient now passes, so it no longer shows the defect');
      ok('Y2 (wrong sample)', yob.closest('[data-contrast-check="skip"]'), 'the wrong sample is not opted out of contrast-check.js');
    }

    /* X4 */
    var x4b = $('x4Bad'), x4g = $('x4Good');
    if (!x4b || !x4g) { bad('X4', 'the X4 pair is missing'); } else {
      var gl = x4g.querySelectorAll('.ch');
      ok('X4', gl.length === 6 && Array.prototype.every.call(gl, function (c) { return c.closest('[aria-hidden="true"]'); }) &&
         x4g.querySelector('.sr-only').textContent === 'Kepong', 'the right letters are exposed, or there is no whole copy for assistive technology');
      ok('X4 (wrong sample)', Array.prototype.every.call(x4b.children, function (c) { return cs(c).display === 'inline-block' && !c.closest('[aria-hidden="true"]'); }),
         'the wrong letters are no longer exposed boxes, so the sample no longer shows the defect');
      ok('X4 (wrong sample)', x4b.closest('[data-layout-check="skip"]'), 'the wrong sample is not opted out of layout-audit.js');
    }

    /* X5 */
    var x5b = $('x5Bad'), x5g = $('x5Good');
    if (!x5b || !x5g) { bad('X5', 'the X5 pair is missing'); } else {
      ok('X5', Array.prototype.every.call(x5g.children, function (li) { var b = li.querySelector('button'); return b && /archive/i.test(b.textContent); }),
         'a right row has no Archive button beside its swipe');
      ok('X5 (wrong sample)', Array.prototype.every.call(x5b.children, function (li) { return cs(li).touchAction === 'pan-y' && !li.querySelector('button, a, [tabindex]'); }),
         'the wrong rows gained a control or lost their swipe, so they no longer show the defect');
      ok('X5 (wrong sample)', x5b.closest('[data-layout-check="skip"]'), 'the wrong sample is not opted out of layout-audit.js');
    }

    /* the M7 rails' plain alternative (X5): arrow keys move them */
    /* read the transform the key set, not the box: the spring transition has not moved it yet */
    ['m7Good', 'm7Bad'].forEach(function (id) {
      var rg = $(id), tr = rg && rg.firstElementChild;
      if (!rg) { return; }
      rg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      var moved = /translateX\(-\d/.test(tr.style.transform);
      rg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
      var back = /translateX\(0px\)/.test(tr.style.transform);
      ok('X5', rg.getAttribute('tabindex') === '0' && moved && back, 'the M7 rail #' + id + ' takes no focus or does not move a card each way on the arrow keys');
    });
    ok('M8', $('p1GoodHost').getAttribute('aria-busy') !== null, 'the P1 skeleton host does not say it is busy, so its shimmer reads as a loop');
  })();

  if (!problems.length) {
    console.log('%crules check: clean', 'color:#1f7a4d;font-weight:700');
  } else {
    console.warn('rules check: ' + problems.length + ' problem(s)');
    problems.forEach(function (p) { console.log('  ' + p); });
  }
  return problems.length ? problems : ['clean'];
}());
