/* motion-check.js - paste into the browser console on any page (rules M1, M3, M4, M5, M7, M8, M9, and the appendix curves).

   Reads every element's transitions and animations, and every stylesheet the page can see, and reports
   the motion that was written without a decision behind it.

     ALL        `transition: all` (or a transition-property list holding `all`) with a duration: it animates
                whatever changes next, including layout and every colour a theme switch flips (M4).
     EASEIN     a transition or animation timed ease-in, or a curve that never decelerates: the first frames,
                the ones the user is watching, barely move, so the UI reads as slow to answer (M4).
     LAYOUTPROP a transition on width, height, top, left, margin or padding: the page re-measures every frame (M1).
     SCALE0     an entry or exit at scale(0) in a rule, a keyframe or @starting-style: nothing in the world
                appears from nothing; start at 0.9 to 0.97 with opacity (M3).
     ORIGIN     an anchored panel (menu, listbox, tooltip, popover, dropdown) that animates transform from its
                centre, so it grows from the middle of the page rather than from the control that opened it (M3).
     DEADSTOP   a drag surface marked data-drag, pulled past its start edge, did not move at all: a custom drag
                gives at the edge and springs back (M7). The only part that touches the page, and only marked
                surfaces.
     LOOP       an animation that repeats forever, or runs past five seconds, on visible content with no pause
                control beside it (a button named Pause, Stop or Play in its section): WCAG 2.2.2 and rule M8. A
                progress indicator is exempt while it runs (role=progressbar, inside aria-busy="true", or inside a
                role=status or role=alert region).
     SCROLLJACK the page cancels a wheel or a Page Down sent to it, so it drives its own scrolling instead of the
                person (M9). The one part besides DEADSTOP that sends an event; both are synthetic and scroll nothing.
     SNAPTRAP   a scroller that snaps mandatory to an item larger than itself, so the middle of that item can
                never be reached (M9).
     NOPRESS    a button with no :active rule anywhere, so a press changes nothing until the action lands (M5).
                Read on native buttons and anything classed .btn or .button; a custom role=button (a chart mark,
                a selectable row) answers through its selection and is not read.

   Advisory, never a failure:
     NOREDUCE   transforms move on this page and no stylesheet holds a prefers-reduced-motion query (M1).
     BOUNCE     a transition or animation curve that runs more than 5% past its end (a cubic-bezier whose
                y goes above 1.05, or a linear() stop above 1.05): bounce is a decision for a style that
                chose it, never a reflex; the appendix's --ease-spring runs about 1.5% past (motion appendix, Curves).
     UNREAD     a stylesheet the browser will not let a script read (cross-origin), so its rules were not seen.

   Reports once per kind of element (tag + first class), with how many share it. A deliberately wrong sample
   opts out with data-motion-check="skip" on itself or an ancestor. Reads computed styles only: it never
   clicks, hovers or moves anything, so it is safe on any page and needs no reload after - except that
   a surface the page marks data-drag is dragged once (DEADSTOP), and then the result is a promise, and one
   synthetic wheel and Page Down are sent to see whether the page cancels them (SCROLLJACK). */
(function motionCheck() {
  var LAYOUT = /^(width|height|min-width|max-width|min-height|max-height|top|right|bottom|left|inset|margin|padding)(-|$)/;
  var ANCHORED = '[role=menu],[role=listbox],[role=tooltip],[popover]:not(dialog),.popover,.dropdown,.menu,.tooltip';
  var PRESSABLE = 'button,input[type=button],input[type=submit],input[type=reset],a.btn,a.button,.btn,.button';
  var found = {}, order = [], advisory = [];

  function skipped(el) { return !!(el.closest && el.closest('[data-motion-check="skip"]')); }
  function kind(el) {
    var c = (el.getAttribute('class') || '').trim().split(/\s+/)[0];
    return el.tagName.toLowerCase() + (c ? '.' + c : '');
  }
  function add(code, el, detail) {
    var key = code + '|' + kind(el);
    if (!found[key]) { found[key] = { msg: code + ' | ' + kind(el) + ' | ' + detail, n: 0 }; order.push(key); }
    found[key].n++;
  }
  /* M8: a progress indicator may loop while its work runs; a Pause, Stop or Play control beside a loop makes it
     the person's to stop */
  function progress(el) { return !!el.closest('[role=progressbar],[aria-busy="true"],[role=status],[role=alert]'); }
  function pausable(el) {
    /* its own section: up to three ancestors, stopping at the first section-like box, never the whole page */
    var box = el;
    for (var up = 0; up < 3 && box.parentElement && box.parentElement !== document.body; up++) {
      box = box.parentElement;
      var ctl = Array.prototype.some.call(box.querySelectorAll('button,[role=button]'), function (b) {
        return /\b(pause|stop|play|resume)\b/i.test((b.getAttribute('aria-label') || '') + ' ' + b.textContent);
      });
      if (ctl) { return true; }
      if (box.matches('section,article,aside,figure,li,dialog,[role=region],[role=group]')) { return false; }
    }
    return false;
  }
  function list(v) { return String(v || '').split(/,(?![^(]*\))/).map(function (s) { return s.trim(); }); }
  function secs(v) { return /ms$/.test(v) ? parseFloat(v) / 1000 : parseFloat(v) || 0; }
  /* ease-in, or a cubic-bezier that ends at full speed (x2,y2 at 1,1) after a slow start */
  function easeIn(t) {
    if (t === 'ease-in') { return true; }
    var m = /cubic-bezier\(\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*\)/.exec(t);
    return !!m && +m[3] >= 0.9 && +m[4] >= 0.9 && +m[1] > 0.2 && +m[2] < +m[1];
  }
  /* how far a curve runs past its end: the highest y of a cubic-bezier over t in [0,1], or linear()'s highest stop */
  function overshoot(t) {
    var top = 1, m = /cubic-bezier\(([^)]*)\)/.exec(t);
    if (m) {
      var p = m[1].split(',').map(parseFloat);
      for (var s = 0; s <= 100; s++) { var u = s / 100; top = Math.max(top, 3 * (1 - u) * (1 - u) * u * p[1] + 3 * (1 - u) * u * u * p[3] + u * u * u); }
    } else if (/^linear\(/.test(t)) {
      list(t.slice(7, -1)).forEach(function (stop) { top = Math.max(top, parseFloat(stop) || 0); });
    }
    return top - 1;
  }
  var bounced = {};
  function bounce(el, what, fn) {
    var ov = overshoot(fn);
    if (ov <= 0.05 || bounced[kind(el) + fn]) { return; }
    bounced[kind(el) + fn] = 1;
    advisory.push('BOUNCE | ' + kind(el) + ' | ' + what + ' is timed ' + fn + ', ' + Math.round(ov * 100) + '% past its end - bounce is a decision, never a reflex; a style that chose it uses --ease-spring (about 1.5%)');
  }
  var SCALE0 = /scale(?:3d)?\(\s*0(?:\.0+)?\s*(?:,\s*0(?:\.0+)?\s*)*\)|(?:^|[\s;{])scale\s*:\s*0(?:\.0+)?\s*(?:;|$)/;

  /* M9: mandatory snapping to an item larger than its scroller leaves the item's middle unreachable */
  function snapTrap(sc, st) {
    var root = sc === document.documentElement, H = root ? innerHeight : sc.clientHeight, W = root ? innerWidth : sc.clientWidth;
    var yAxis = /(^|\s)(y|block|both)(\s|$)/.test(st), xAxis = /(^|\s)(x|inline|both)(\s|$)/.test(st);
    var kids = root ? document.body.children : sc.children;
    for (var j = 0; j < kids.length; j++) {
      if (getComputedStyle(kids[j]).scrollSnapAlign === 'none') { continue; }
      var kr = kids[j].getBoundingClientRect();
      if ((yAxis && kr.height > H + 1) || (xAxis && kr.width > W + 1)) {
        add('SNAPTRAP', sc, 'snaps ' + st + ' to an item ' + Math.round(yAxis ? kr.height : kr.width) + 'px in a ' + Math.round(yAxis ? H : W) +
          'px scroller, so its middle cannot be reached - snap with proximity (M9)');
        return;
      }
    }
  }

  /* ---- 1. computed transitions and animations, element by element --------------------------------- */
  var all = document.querySelectorAll('body *');
  for (var i = 0; i < all.length; i++) {
    var el = all[i];
    if (skipped(el)) { continue; }
    var cs = getComputedStyle(el);
    var props = list(cs.transitionProperty), durs = list(cs.transitionDuration), fns = list(cs.transitionTimingFunction);
    props.forEach(function (p, k) {
      if (secs(durs[k % durs.length]) <= 0) { return; }
      if (p === 'all') { add('ALL', el, 'transition: all - name the properties it moves (transform, opacity, a colour)'); }
      else if (LAYOUT.test(p)) { add('LAYOUTPROP', el, 'transitions ' + p + ' - move it with transform, or let it change without a transition'); }
      if (easeIn(fns[k % fns.length])) { add('EASEIN', el, 'transition on ' + p + ' is timed ' + fns[k % fns.length] + ' - an arrival decelerates; use an ease-out'); }
      bounce(el, 'transition on ' + p, fns[k % fns.length]);
    });
    if (cs.animationName && cs.animationName !== 'none') {
      var an = list(cs.animationTimingFunction);
      if (an.some(easeIn)) { add('EASEIN', el, 'animation ' + cs.animationName + ' is timed ' + cs.animationTimingFunction + ' - use an ease-out'); }
      an.forEach(function (fn) { bounce(el, 'animation ' + cs.animationName, fn); });
      var its = list(cs.animationIterationCount), ads = list(cs.animationDuration), pls = list(cs.animationPlayState), longest = 0, forever = false;
      list(cs.animationName).forEach(function (nm, k) {
        if (nm === 'none' || pls[k % pls.length] === 'paused') { return; }
        var d = secs(ads[k % ads.length]), it = its[k % its.length];
        if (it === 'infinite') { forever = forever || d > 0; } else { longest = Math.max(longest, d * (parseFloat(it) || 1)); }
      });
      if (forever || longest > 5) {
        var lr = el.getBoundingClientRect();
        if (lr.width >= 4 && lr.height >= 4 && !progress(el) && !pausable(el)) {
          add('LOOP', el, 'animation ' + cs.animationName + (forever ? ' repeats forever' : ' runs ' + Math.round(longest) + 's') +
            ' with no pause beside it - stop it within five seconds, or give it a Pause (M8; WCAG 2.2.2)');
        }
      }
    }
    if (/mandatory/.test(cs.scrollSnapType)) { snapTrap(el, cs.scrollSnapType); }
  }

  /* ---- 2. anchored panels that grow from their own centre ----------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll(ANCHORED), function (el) {
    if (skipped(el) || el.closest('dialog,[aria-modal=true]')) { return; }
    var cs = getComputedStyle(el);
    var moves = list(cs.transitionProperty).some(function (p, k) {
      return (p === 'transform' || p === 'scale' || p === 'all') && secs(list(cs.transitionDuration)[k % list(cs.transitionDuration).length]) > 0;
    }) || (cs.animationName && cs.animationName !== 'none');
    if (!moves) { return; }
    var o = cs.transformOrigin.split(' ').map(parseFloat), w = el.offsetWidth, h = el.offsetHeight;
    if (w && h && Math.abs(o[0] - w / 2) < 1 && Math.abs(o[1] - h / 2) < 1) {
      add('ORIGIN', el, 'an anchored panel animates from its centre - set transform-origin on the side facing its trigger');
    }
  });

  /* ---- 3. the stylesheets: scale(0), :active coverage, reduced motion ------------------------------ */
  var activeSel = [], reduce = false, unread = 0;
  function used(selector) {
    var bare = selector.replace(/::?[a-z-]+(\([^)]*\))?/gi, '').trim() || '*';
    try { return Array.prototype.slice.call(document.querySelectorAll(bare)); } catch (e) { return []; }
  }
  function keyframeUsers(name) {
    return Array.prototype.filter.call(all, function (el) { return list(getComputedStyle(el).animationName).indexOf(name) >= 0; });
  }
  function scale0(where, users) {
    if (users.length && users.every(skipped)) { return; }
    var el = users.filter(function (u) { return !skipped(u); })[0];
    var label = el ? kind(el) : where;
    var key = 'SCALE0|' + where;
    if (!found[key]) { found[key] = { msg: 'SCALE0 | ' + label + ' | ' + where + ' starts or ends at scale(0) - start at 0.9 to 0.97 with opacity 0', n: 0 }; order.push(key); }
    found[key].n += Math.max(1, users.length);
  }
  function walk(rules, starting) {
    for (var r = 0; r < rules.length; r++) {
      var rule = rules[r], text = rule.cssText || '';
      if (rule.type === 4 && /prefers-reduced-motion/.test(rule.conditionText || rule.media && rule.media.mediaText || '')) { reduce = true; }
      if (rule.type === 7) {                                   /* @keyframes */
        if (SCALE0.test(text)) { scale0('@keyframes ' + rule.name, keyframeUsers(rule.name)); }
        continue;
      }
      var isStart = starting || /^@starting-style/.test(text);
      if (rule.selectorText) {
        if (/:active/.test(rule.selectorText)) {
          rule.selectorText.split(/,(?![^(]*\))/).forEach(function (s) {
            if (/:active/.test(s)) { activeSel.push(s.replace(/:active/g, '').trim() || '*'); }
          });
        }
        var body = rule.style ? rule.style.cssText : '';
        if (SCALE0.test(body) && (isStart || /enter|starting|closed|hidden|from|leave|exit/i.test(rule.selectorText) || /opacity\s*:\s*0(?:\.0+)?\s*;/.test(body))) {
          scale0((isStart ? '@starting-style ' : '') + rule.selectorText, used(rule.selectorText));
        }
      }
      if (rule.cssRules && rule.cssRules.length) { walk(rule.cssRules, isStart); }
    }
  }
  Array.prototype.forEach.call(document.styleSheets, function (sheet) {
    var rules;
    try { rules = sheet.cssRules; } catch (e) { unread++; return; }
    if (rules) { walk(rules, false); }
  });

  Array.prototype.forEach.call(document.querySelectorAll(PRESSABLE), function (el) {
    if (skipped(el) || el.closest('svg') || el.disabled || el.getAttribute('aria-disabled') === 'true') { return; }
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) { return; }
    var pressed = activeSel.some(function (s) { try { return el.matches(s); } catch (e) { return false; } });
    if (!pressed) { add('NOPRESS', el, 'no :active rule reaches it - a press should answer at once (a 0.95 to 0.98 scale, or the halo deepening)'); }
  });

  /* ---- scrolling stays the person's (M9): the root's snapping, and a wheel and a Page Down the page cancels */
  var rootSnap = getComputedStyle(document.documentElement).scrollSnapType;
  if (/mandatory/.test(rootSnap)) { snapTrap(document.documentElement, rootSnap); }
  (function () {
    var hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2) || document.body;
    if (hit.closest('canvas,iframe,textarea,input,select,[role=application],[role=slider],[data-motion-check="skip"]')) { hit = document.body; }
    var wheel = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true, clientX: innerWidth / 2, clientY: innerHeight / 2 });
    hit.dispatchEvent(wheel);
    var key = new KeyboardEvent('keydown', { key: 'PageDown', code: 'PageDown', bubbles: true, cancelable: true });
    document.body.dispatchEvent(key);
    if (wheel.defaultPrevented) { add('SCROLLJACK', hit, 'a wheel over the page was cancelled - the page is driving its own scroll; let the wheel scroll, and pin scenes with position: sticky (M9)'); }
    if (key.defaultPrevented) { add('SCROLLJACK', document.body, 'Page Down was cancelled - the keyboard cannot scroll this page (M9)'); }
  })();

  var moving = Array.prototype.some.call(all, function (el) {
    var cs = getComputedStyle(el);
    return /transform|all|translate|scale|rotate/.test(cs.transitionProperty) && list(cs.transitionDuration).some(function (d) { return secs(d) > 0; }) ||
           (cs.animationName && cs.animationName !== 'none');
  });
  if (moving && !reduce && !unread) { advisory.push('NOREDUCE | things move on this page and no stylesheet has a prefers-reduced-motion query - give it a gentler transition (a fade), not none (M1)'); }
  if (unread) { advisory.push('UNREAD | ' + unread + ' stylesheet(s) could not be read (cross-origin), so their :active, @keyframes and reduced-motion rules were not seen'); }

  /* DEADSTOP (rule M7): a drag surface the page marks with data-drag ("x", the default, or "y") - a
     carousel, a sheet, a swipe list - is dragged past its start edge. A surface that gives (moves a
     fraction of the drag, then springs back) passes; one whose content does not move at all stops dead,
     and a dead stop reads as a broken control. Only marked surfaces are touched: everything above this
     only reads styles. The drag uses pointer events, so it tests a custom drag; native scrolling has
     its own edge feel and is not judged. */
  var drags = Array.prototype.filter.call(document.querySelectorAll('[data-drag]'), function (el) {
    var r = el.getBoundingClientRect(); return !skipped(el) && r.width > 0 && r.height > 0;
  });
  function finish(extra) {
    var problems = order.map(function (k) { return found[k].msg + (found[k].n > 1 ? ' | ' + found[k].n + ' elements share this' : ''); }).concat(extra);
    if (problems.length) {
      console.warn('motion check: ' + problems.length + ' kind(s) of motion with a problem');
      problems.forEach(function (p) { console.log('  ' + p); });
    } else {
      console.log('%cmotion check: clean - ' + all.length + ' elements read', 'color:#1f7a4d;font-weight:700');
    }
    advisory.forEach(function (a) { console.log('  advisory: ' + a); });
    return problems.length ? problems.concat(advisory) : ['clean (' + all.length + ' elements read' + (drags.length ? ', ' + drags.length + ' drag surface(s) pulled' : '') + ')'].concat(advisory);
  }
  if (!drags.length) { return finish([]); }
  return (async function () {
    var dead = [], pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    for (var i = 0; i < drags.length && i < 6; i++) {
      var el = drags[i], y = el.getAttribute('data-drag') === 'y', mover = el.firstElementChild || el;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      if (y) { el.scrollTop = 0; } else { el.scrollLeft = 0; }
      await pause(60);
      var r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
      var before = mover.getBoundingClientRect();
      var opt = function (dx, dy) { return { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x0 + dx, clientY: y0 + dy, buttons: 1 }; };
      el.dispatchEvent(new PointerEvent('pointerdown', opt(0, 0)));
      for (var s = 1; s <= 6; s++) { el.dispatchEvent(new PointerEvent('pointermove', opt(y ? 0 : s * 20, y ? s * 20 : 0))); await pause(16); }
      var during = mover.getBoundingClientRect();
      var moved = Math.abs(y ? during.top - before.top : during.left - before.left);
      el.dispatchEvent(new PointerEvent('pointerup', opt(y ? 0 : 120, y ? 120 : 0)));
      await pause(500);
      if (moved < 2) {
        var c = (el.getAttribute('class') || '').trim().split(/\s+/)[0];
        dead.push('DEADSTOP | ' + (el.id ? '#' + el.id : el.tagName.toLowerCase() + (c ? '.' + c : '')) + ' | dragged 120px past its start edge and its content did not move - give at the edge (about a third of the drag), then spring back (M7)');
      }
    }
    return finish(dead);
  })();
})();
