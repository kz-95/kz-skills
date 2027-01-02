/* Layout audit: run after every visual change, at more than one width.
   Behaviour tests pass while layout silently breaks, so this checks the geometry.
   Includes COVERED: a fixed or sticky rail sitting on the content it should leave room for; AMOUNT WRAP:
   an amount broken over lines (Y5); LONG LINE: prose past 80 characters a line (Y1); BAR COVERS: a bottom
   bar still over the last row when scrolled to the end (L8); RADIUS: a rounded child in its rounded
   parent's corner whose radius is not the outer radius minus the inset (D6); GREETING and SPARKLE: a greeting
   banner or an AI sparkle in the interface (D6 tells); REACH: a dialog's primary action out of thumb reach
   on a phone (B5); SPLIT WORD: a word split into one-letter boxes a screen reader reads letter by letter
   (X4); GESTURE ONLY: a surface that takes a gesture with no tap, click or key that does the same (X5).
   Advisory, never a failure: TRACKING, text at 32px or more with letter-spacing normal or above 0
   (Appendix Q, Y1). It cannot be a failure because CSS cannot tell whether the face has an
   optical-size axis that tightens it by itself. */
(function () {
  var problems = [], advisory = [];
  function note(kind, el, detail, into) {
    (into || problems).push(kind + ' | ' + (el.id ? '#' + el.id : el.getAttribute('class') || el.tagName) +
      ' | ' + detail);
  }

  /* 1. anything scrolling horizontally that was not meant to */
  if (document.documentElement.scrollWidth > innerWidth + 1) {
    problems.push('PAGE OVERFLOW | html | scrollWidth ' +
      document.documentElement.scrollWidth + ' vs ' + innerWidth);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.chartside, .panel, .demo, .kpi'),
    function (el) {
      if (el.scrollWidth > el.clientWidth + 1) {
        note('OVERFLOW', el, el.scrollWidth + ' > ' + el.clientWidth);
      }
    });

  /* 2. text clipped by its own box */
  /* content inside something that scrolls sideways is reachable, not clipped: a table
     header in a .tablescroll reported 43 times at phone width while nothing on screen
     was actually cut off. A check that cries wolf is a check people learn to skip. */
  function inScroller(el) {
    for (var n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      var ox = getComputedStyle(n).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 1) {
        return true;
      }
    }
    return false;
  }
  /* scrollWidth also counts an invisible touch hit-area - a 44px ::after round a small
     button reaches past its cell by design, and was reported as a clipped header in five
     tables at phone width. What a person can see cut off is the content itself: its text
     and child boxes, which a Range measures and a pseudo-element never enters. */
  function contentOverflows(el) {
    var r = document.createRange();
    r.selectNodeContents(el);
    var c = r.getBoundingClientRect(), b = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!c.width) { return false; }
    return c.right > b.right - parseFloat(cs.borderRightWidth) + 2 ||
           c.left < b.left + parseFloat(cs.borderLeftWidth) - 2;
  }
  Array.prototype.forEach.call(
    document.querySelectorAll('.vl, .nm, .rt, .rr, .mem, .chip, .lbl, td, th'),
    function (el) {
      if (!el.offsetParent) { return; }
      /* a screen-reader-only element is 1px wide by design: its scrollWidth always
         exceeds its clientWidth, and 25 false positives hide every real one */
      if (el.clientWidth <= 1) { return; }
      if (inScroller(el)) { return; }
      if (el.scrollWidth > el.clientWidth + 2 && contentOverflows(el) &&
          getComputedStyle(el).textOverflow !== 'ellipsis') {
        note('CLIPPED', el, JSON.stringify(el.textContent.trim().slice(0, 28)));
      }
    });

  /* 3. the two panes of a split must not overlap */
  Array.prototype.forEach.call(document.querySelectorAll('.split'), function (sp) {
    var a = sp.querySelector('.chartside'), b = sp.querySelector('.tableside');
    if (!a || !b) { return; }
    var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    var sideBySide = Math.abs(ra.top - rb.top) < 4;
    if (sideBySide && ra.right > rb.left + 1) {
      note('PANES OVERLAP', sp, Math.round(ra.right - rb.left) + 'px');
    }
  });

  /* 4. rows inside a chart must not overlap each other */
  ['#hbar .hbar-row', '#bullets .bul', '.gantt .gr'].forEach(function (sel) {
    var rows = document.querySelectorAll(sel);
    for (var i = 1; i < rows.length; i++) {
      var p = rows[i - 1].getBoundingClientRect(), c = rows[i].getBoundingClientRect();
      if (c.top < p.bottom - 1) { note('ROWS OVERLAP', rows[i], sel); }
    }
  });

  /* 5. controls that share a row share a height */
  Array.prototype.forEach.call(document.querySelectorAll('.tablebar, .measures'),
    function (bar) {
      var kids = Array.prototype.filter.call(bar.children, function (k) {
        return k.offsetParent && !k.hidden;
      });
      if (kids.length < 2) { return; }
      var tops = kids.map(function (k) { return Math.round(k.getBoundingClientRect().top); });
      var sameRow = tops.every(function (t) { return t === tops[0]; });
      if (!sameRow) { return; }   /* wrapped: heights need not match across lines */
      var hs = kids.map(function (k) { return Math.round(k.getBoundingClientRect().height); });
      var odd = hs.filter(function (h) { return Math.abs(h - hs[0]) > 2; });
      if (odd.length) { note('RAGGED ROW', bar, hs.join('/')); }
    });

  /* 6. nothing with a size of zero that should have one */
  Array.prototype.forEach.call(document.querySelectorAll('svg.chart, #hbar, #bullets'),
    function (el) {
      var r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) { note('ZERO SIZE', el, r.width + 'x' + r.height); }
    });

  /* 7. anything marked hidden must actually be hidden. A class that sets `display`
        overrides the user-agent rule for [hidden], so the attribute stops working and
        the element stays on screen reporting an empty state. */
  Array.prototype.forEach.call(document.querySelectorAll('[hidden]'), function (el) {
    if (el.offsetParent !== null || el.getBoundingClientRect().width > 0) {
      note('HIDDEN BUT VISIBLE', el, JSON.stringify(el.textContent.trim().slice(0, 30)));
    }
  });

  /* 8. a control too small to use. Flex children with min-width:0 crush silently:
        the row still looks tidy and the field is 18px wide. */
  Array.prototype.forEach.call(
    document.querySelectorAll('input, select, button, .srch'), function (el) {
      if (!el.offsetParent || el.hidden) { return; }
      var r = el.getBoundingClientRect();
      /* an icon-only control is legitimately small; it is judged on its TAP target
         instead, which is checked separately below */
      if (el.classList.contains('help') || el.classList.contains('ftrig')) { return; }
      /* a one-character box (a digit of a code, F10) holds one glyph: 32px shows it whole */
      var floor = el.tagName === 'BUTTON' ? 24 : el.maxLength === 1 ? 32 : 60;
      if (r.width > 0 && r.width < floor) {
        note('TOO SMALL', el, Math.round(r.width) + 'px wide, floor ' + floor);
      }
    });

  /* 9. on a touch device every control needs a 44px target, counting padding and any
        pseudo-element used to enlarge the hit area. Measuring the element's own box
        alone reported 58 false positives against controls that carry exactly the
        ::after overlay Appendix D prescribes, which is the audit being wrong about the
        rule it is checking. */
  function hitBox(el) {
    var r = el.getBoundingClientRect();
    var w = r.width, h = r.height;
    ['::after', '::before'].forEach(function (pseudo) {
      var cs = getComputedStyle(el, pseudo);
      if (!cs || cs.content === 'none') { return; }
      var pw = parseFloat(cs.width), ph = parseFloat(cs.height);
      if (cs.position === 'absolute' && pw > w) { w = pw; }
      if (cs.position === 'absolute' && ph > h) { h = ph; }
    });
    return { width: w, height: h };
  }
  if (matchMedia('(hover: none)').matches) {
    Array.prototype.forEach.call(
      document.querySelectorAll('button, input, select, a'), function (el) {
        if (!el.offsetParent || el.hidden) { return; }
        var b = hitBox(el);
        if (b.height < 44 || b.width < 24) {
          note('SMALL TOUCH TARGET', el, Math.round(b.width) + 'x' + Math.round(b.height));
        }
      });
  }

  /* 10a. SVG text must stay inside its own viewBox, and must not sit on top of other
         text. The page shipped four clipped labels and three overlapping stacks while
         every other check was green, because nothing had ever measured a text box
         against the frame it is drawn in (rule Y2). */
  Array.prototype.forEach.call(document.querySelectorAll('svg.chart'), function (svg) {
    var vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
    if (vb.length !== 4) { return; }
    var texts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) {
      return (t.textContent || '').trim();
    });
    /* Measured on screen, not in user units. getBBox reports the box BEFORE any
       transform, so a rotated label looks like it sits somewhere it is never drawn -
       and skipping transformed text would exempt exactly the labels most likely to
       collide, which is a check with a hole in it rather than a check. */
    var svgBox = svg.getBoundingClientRect();
    var boxes = [];
    texts.forEach(function (t) {
      var b;
      try { b = t.getBoundingClientRect(); } catch (e) { return; }
      if (!b.width) { return; }
      if (b.left < svgBox.left - 0.5 || b.top < svgBox.top - 0.5 ||
          b.right > svgBox.right + 0.5 || b.bottom > svgBox.bottom + 0.5) {
        note('TEXT OUTSIDE VIEWBOX', svg,
          JSON.stringify(t.textContent.trim().slice(0, 18)) + ' overruns by ' +
          Math.round(Math.max(svgBox.left - b.left, b.right - svgBox.right,
                              svgBox.top - b.top, b.bottom - svgBox.bottom)) + 'px');
      }
      boxes.push({ b: b, t: t });
    });
    boxes.forEach(function (a, i) {
      boxes.slice(i + 1).forEach(function (c) {
        var ox = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left);
        var oy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
        /* a couple of pixels of kerning overlap is not a collision; half a character is */
        if (ox > 3 && oy > 3) {
          note('TEXT OVERLAP', svg,
            JSON.stringify(a.t.textContent.trim().slice(0, 14)) + ' over ' +
            JSON.stringify(c.t.textContent.trim().slice(0, 14)));
        }
      });
    });
  });

  /* 9b. two text blocks in one box must share a left edge.
     This is the check that was missing: every note in the reference page sat 1px from
     its border while its sibling body was inset 16px, so one box had two left edges.
     Nothing here reported it - overflow was fine, nothing was clipped, every target was
     big enough - and it is the first thing the eye sees. */
  function textLeft(el) {
    var r = el.getBoundingClientRect();
    return r.left + parseFloat(getComputedStyle(el).paddingLeft || 0);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.demo, .card, .panel, section'),
    function (box) {
      var kids = Array.prototype.filter.call(box.children, function (el) {
        if (!el.offsetParent) { return false; }
        if (!el.textContent.trim()) { return false; }
        var pos = getComputedStyle(el).position;
        if (pos === 'absolute' || pos === 'fixed') { return false; }
        /* compare text blocks, not the containers that hold them: a wrapper's own left
           edge means nothing, its children carry the padding */
        var w = el.getBoundingClientRect().width;
        if (w <= box.getBoundingClientRect().width * 0.6) { return false; }
        var wide = Array.prototype.filter.call(el.children, function (c) {
          return c.getBoundingClientRect().width > w * 0.6;
        });
        if (wide.length) { return false; }
        /* and it has to be a block of prose, not a layout box whose own children happen
           to carry the words - a two-column split has no left edge of its own */
        var own = Array.prototype.filter.call(el.childNodes, function (n) {
          return n.nodeType === 3 && n.textContent.trim();
        });
        return own.length > 0;
      });
      if (kids.length < 2) { return; }
      var edges = kids.map(textLeft);
      var min = Math.min.apply(null, edges), max = Math.max.apply(null, edges);
      if (max - min > 2) {
        note('RAGGED LEFT EDGE', box, kids.length + ' full-width blocks start at ' +
          edges.map(function (e) { return Math.round(e - box.getBoundingClientRect().left); })
            .join(', ') + 'px from the box');
      }
    });

  /* 10. a fixed overlay must stay inside the viewport */
  Array.prototype.forEach.call(document.querySelectorAll('.readout[data-show], .fpop[data-show], #tip[data-show]'),
    function (el) {
      var r = el.getBoundingClientRect();
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        note('OFF SCREEN', el, JSON.stringify(r));
      }
    });

  /* 11. a focus ring on an SVG shape must follow the shape. The browser's own outline on an
     SVG element is its BOUNDING BOX - a rectangle round a wedge or a circle. A focusable
     path, circle or group needs an author rule that removes the outline AND draws the ring
     from the shape (a filter or a stroke). Rects are exempt: their box is their shape.
     Static, because :focus cannot be forced from script. Opt a shape out with
     data-focus-check="skip". */
  (function () {
    var shapes = Array.prototype.filter.call(document.querySelectorAll('svg [tabindex]'), function (e) {
      return /^(path|circle|ellipse|polygon|polyline|g)$/i.test(e.tagName) &&
             e.getAttribute('tabindex') !== '-1' && !e.closest('[data-focus-check="skip"]');
    });
    if (!shapes.length) { return; }
    var ringed = new Set(), unboxed = new Set();
    function walk(rules) {
      Array.prototype.forEach.call(rules, function (r) {
        if (!r.selectorText) { if (r.cssRules) { walk(r.cssRules); } return; }
        if (r.selectorText.indexOf(':focus') < 0) { return; }
        var st = r.style;
        var drawsRing = (st.filter && st.filter !== 'none') || st.stroke || st.strokeWidth;
        var noBox = st.outlineStyle === 'none' || st.outline === 'none';
        r.selectorText.split(/,(?![^(]*\))/).forEach(function (sel) {
          if (sel.indexOf(':focus') < 0 || sel.indexOf(':focus-within') >= 0) { return; }
          var hits;
          try { hits = document.querySelectorAll(sel.replace(/:focus(-visible)?/g, '').trim() || '*'); }
          catch (e) { return; }
          Array.prototype.forEach.call(hits, function (e) {
            if (drawsRing) { ringed.add(e); }
            if (noBox) { unboxed.add(e); }
          });
        });
      });
    }
    Array.prototype.forEach.call(document.styleSheets, function (sh) {
      try { walk(sh.cssRules); } catch (e) { /* a cross-origin sheet cannot be read */ }
    });
    var bad = {};
    shapes.forEach(function (e) {
      if (ringed.has(e) && unboxed.has(e)) { return; }
      var k = e.tagName.toLowerCase() + '.' + (e.getAttribute('class') || '').split(' ')[0];
      (bad[k] = bad[k] || []).push(e);
    });
    Object.keys(bad).forEach(function (k) {
      note('FOCUS BOX', bad[k][0], bad[k].length + ' x ' + k + ': the focus ring is the bounding box, ' +
        'a rectangle round the shape - remove the outline and draw the ring from the shape (a ' +
        'drop-shadow filter or a stroke); see chart-rules Appendix CC');
    });
  })();

  /* 12. a var(--x) that nothing defines. The whole declaration is then dropped without a word:
     an outline, a colour, a shadow just is not there, and nothing reports it. Found when a
     focus ring written as `outline: 2px solid var(--fg)` never drew, on a page whose token
     was --text. Static: every var() with no fallback must name a property that something
     declares - a stylesheet, an inline style, or script. */
  (function () {
    var declared = {}, used = {};
    function scan(text, into) {
      var re = into === declared ? /(--[\w-]+)\s*:/g : /var\(\s*(--[\w-]+)\s*\)/g, m;
      while ((m = re.exec(text))) { (into[m[1]] = into[m[1]] || []).push(1); }
    }
    function walk(rules, src) {
      Array.prototype.forEach.call(rules, function (r) {
        if (r.cssRules && !r.style) { walk(r.cssRules, src); return; }
        if (!r.style) { return; }
        scan(r.style.cssText, declared);
        var txt = r.style.cssText, m, re = /var\(\s*(--[\w-]+)\s*\)/g;
        while ((m = re.exec(txt))) { (used[m[1]] = used[m[1]] || []).push(r.selectorText || ''); }
      });
    }
    Array.prototype.forEach.call(document.styleSheets, function (sh) {
      try { walk(sh.cssRules); } catch (e) { /* a cross-origin sheet cannot be read */ }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[style*="--"]'), function (e) {
      scan(e.getAttribute('style'), declared);
    });
    var rootStyle = getComputedStyle(document.documentElement);
    Object.keys(used).forEach(function (name) {
      if (declared[name] || rootStyle.getPropertyValue(name).trim()) { return; }
      note('UNDEFINED TOKEN', document.documentElement, 'var(' + name + ') is used ' + used[name].length +
        ' time(s), e.g. in "' + String(used[name][0]).slice(0, 50) + '", and nothing defines it - ' +
        'every declaration using it is silently dropped');
    });
  })();

  /* 13. a sequence wraps only while all of it stays in view (rule L11). A container marked
     data-orientation="horizontal" (or aria-orientation, where its role allows it) holds items in
     order. Wrapping is allowed while the whole wrapped sequence fits the area that shows it - the
     nearest ancestor that scrolls or clips vertically, else the window. It fails when the wrap makes
     it taller than that area (the later items are out of sight below), when it wraps while marked
     data-sequence="line" (a kanban board, a timeline or stepper: the line breaks at the wrap), or
     when it overflows sideways with nothing to scroll it. A second row is a child that starts at or
     below another's bottom, so a row of unequal heights is not mistaken for two. Opt a deliberately
     wrong sample out with data-layout-check="skip". */
  function shownHeight(el) {
    for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      if (/^(auto|scroll|hidden|clip)$/.test(getComputedStyle(p).overflowY)) { return p.clientHeight; }
    }
    return window.innerHeight;
  }
  Array.prototype.forEach.call(
    document.querySelectorAll('[aria-orientation="horizontal"], [data-orientation="horizontal"]'),
    function (seq) {
      if (!seq.offsetParent || seq.closest('[data-layout-check="skip"]')) { return; }
      var boxes = Array.prototype.filter.call(seq.children, function (k) {
        return k.offsetParent && !k.hidden;
      }).map(function (k) { return k.getBoundingClientRect(); }).filter(function (r) {
        return r.width > 0 && r.height > 0;
      });
      if (boxes.length < 2) { return; }
      var ox = getComputedStyle(seq).overflowX;
      var wrapped = boxes.some(function (a, i) {
        return boxes.some(function (b, j) { return i !== j && a.top >= b.bottom - 1; });
      });
      if (wrapped) {
        var tall = seq.getBoundingClientRect().height, room = shownHeight(seq);
        if (seq.getAttribute('data-sequence') === 'line') {
          note('WRAPPED SEQUENCE', seq, boxes.length + ' items drawn as a line wrap onto more than one row - ' +
            'the line breaks at the wrap; lay them in one row that scrolls sideways');
        } else if (tall > room + 1) {
          note('WRAPPED SEQUENCE', seq, boxes.length + ' items wrap to ' + Math.round(tall) + 'px in an area ' +
            Math.round(room) + 'px high, so the later ones are out of sight below - lay them in one row ' +
            'that scrolls sideways');
        }
      } else if (seq.scrollWidth > seq.clientWidth + 1 && ox !== 'auto' && ox !== 'scroll') {
        note('WRAPPED SEQUENCE', seq, 'items overflow by ' + (seq.scrollWidth - seq.clientWidth) +
          'px and it cannot scroll sideways (overflow-x ' + ox + ')');
      }
    });

  /* 14. a fixed rail must not sit on the content (rules L8, L10). A fixed or sticky element that is
     most of the window tall covers the same strip at every scroll position, so what is under it never
     scrolls free: the reference page's jump rail hid the right 52px of every card at 1280px while this
     audit said clean. Things meant to overlay are exempt: an open dialog, a popover, a tooltip, a toast
     or status region, anything modal, and a bar spanning the full width (content scrolls under a
     header by design). A short fixed element (a header, a back-to-top button) is not judged here:
     content passes under it and out again. Sticky counts only when it sticks to the window, not inside
     a scroller (a sticky table header covers rows by design). Reports what is under the rail and by
     how many pixels. Opt an element out with data-layout-check="skip". */
  (function () {
    var vw = document.documentElement.clientWidth, vh = innerHeight, box;
    var OVERLAY = 'dialog, [popover], [role="dialog"], [role="alertdialog"], [role="tooltip"], ' +
      '[role="status"], [role="alert"], [aria-live], [aria-modal="true"], [data-layout-check="skip"]';
    function scrollsInside(el) {
      for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (/^(auto|scroll|hidden|clip)$/.test(getComputedStyle(p).overflowY)) { return true; }
      }
      return false;
    }
    function draws(e) {                 /* paints something a person would miss if it were covered */
      if (/^(IMG|SVG|CANVAS|VIDEO|INPUT|BUTTON|SELECT|TEXTAREA|IFRAME)$/i.test(e.tagName)) { return true; }
      var cs = getComputedStyle(e), bg = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor);
      if (bg && !/,\s*0\s*$/.test(bg[1])) { return true; }
      if (cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') { return true; }
      if (['Top', 'Right', 'Bottom', 'Left'].every(function (s) {
        return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none';
      })) { return true; }
      /* its own text, where the text actually is: a heading's box is the column's width, its words are not */
      return Array.prototype.some.call(e.childNodes, function (n) {
        if (n.nodeType !== 3 || !n.textContent.trim()) { return false; }
        var rg = document.createRange(); rg.selectNodeContents(n);
        return Array.prototype.some.call(rg.getClientRects(), function (q) {
          return q.right > box.L && q.left < box.R && q.bottom > box.T && q.top < box.B;
        });
      });
    }
    function name(e) {
      var c = (e.getAttribute('class') || '').trim().split(/\s+/)[0];
      return e.id ? '#' + e.id : e.tagName.toLowerCase() + (c ? '.' + c : '');
    }
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (bar) {
      var cs = getComputedStyle(bar);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') { return; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) { return; }
      if (bar.matches(OVERLAY) || bar.closest(OVERLAY)) { return; }
      if (cs.position === 'sticky' && scrollsInside(bar)) { return; }
      var r = bar.getBoundingClientRect();
      var L = Math.max(0, r.left), R = Math.min(vw, r.right), T = Math.max(0, r.top), B = Math.min(vh, r.bottom);
      if (R - L < 2 || B - T < vh * 0.75) { return; }          /* not a rail: content passes under it */
      if (R - L >= vw - 2) { return; }                          /* full width: a sheet or a menu, not a rail */
      box = { L: L, R: R, T: T, B: B };
      var hits = new Map();
      for (var x = L + 2; x < R; x += 8) {
        for (var y = T + 2; y < B; y += 8) {
          var stack = document.elementsFromPoint(x, y);
          for (var i = 0; i < stack.length; i++) {
            var e = stack[i];
            if (bar.contains(e) || e.contains(bar) || e === document.body || e === document.documentElement) { continue; }
            if (e.closest(OVERLAY)) { break; }
            for (var b = e; b && b !== document.body && !b.contains(bar); b = b.parentElement) {
              if (draws(b)) { hits.set(b, true); break; }
            }
            break;
          }
        }
      }
      var found = [];
      hits.forEach(function (v, e) {
        var q = e.getBoundingClientRect();
        var w = Math.min(q.right, R) - Math.max(q.left, L), h = Math.min(q.bottom, B) - Math.max(q.top, T);
        if (w >= 2 && h >= 2) { found.push({ e: e, w: Math.round(w), h: Math.round(h) }); }
      });
      /* report the outermost boxes: a card and the paragraph inside it are one finding */
      found = found.filter(function (f) {
        return !found.some(function (g) { return g !== f && g.e.contains(f.e); });
      }).sort(function (a, b) { return b.w * b.h - a.w * a.h; });
      if (!found.length) { return; }
      note('COVERED', bar, 'a ' + Math.round(R - L) + 'x' + Math.round(B - T) + 'px ' + cs.position +
        ' rail sits on ' + found.length + ' element(s) of content, e.g. ' +
        found.slice(0, 3).map(function (f) { return name(f.e) + ' by ' + f.w + 'x' + f.h + 'px'; }).join(', ') +
        ' - reserve its width for the content column, or move it');
    });
  })();

  /* 15. no coloured side stripe on a box (rule D6, Appendix C). A card, panel, list item,
     callout or toast whose left or right edge is drawn thicker and in a colour of its own
     is the most recognisable generated-UI tell. It comes three ways: a border wider on one
     side, an absolutely placed ::before or ::after bar down one edge, and an inset
     box-shadow. Status is carried by a glyph; an error may colour the whole border, all four
     sides one width. A state indicator is not a stripe: the current item in a nav
     ([aria-current], [aria-selected=true], [aria-pressed=true]) and a blockquote keep theirs,
     and table cells and form fields are left to their own checks. Opt a deliberately wrong
     sample out with data-layout-check="skip". */
  (function () {
    var SKIP = 'td, th, input, select, textarea, hr, blockquote, [aria-current]:not([aria-current="false"]), ' +
      '[aria-selected="true"], [aria-pressed="true"], [data-layout-check="skip"]';
    function shown(c) { return c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c); }
    function px(v) { return parseFloat(v) || 0; }
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
      if (el.closest(SKIP)) { return; }
      var r = el.getBoundingClientRect();
      if (r.width < 80 || r.height < 24) { return; }
      var s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) { return; }
      var w = { top: px(s.borderTopWidth), right: px(s.borderRightWidth), bottom: px(s.borderBottomWidth), left: px(s.borderLeftWidth) };
      ['left', 'right'].forEach(function (side) {
        var other = side === 'left' ? 'right' : 'left';
        var rest = Math.max(w.top, w.bottom, w[other]);
        var col = s['border' + side[0].toUpperCase() + side.slice(1) + 'Color'];
        var style = s['border' + side[0].toUpperCase() + side.slice(1) + 'Style'];
        if (w[side] >= 2 && w[side] >= rest + 2 && style !== 'none' && shown(col)) {
          note('STRIPE', el, w[side] + 'px ' + side + ' border in ' + col + ' against ' + rest +
            'px on the other sides - a coloured side stripe is the generated-UI tell (D6); carry status with a glyph, keep all four borders one width');
        }
      });
      var m = /inset\s+(-?\d+(?:\.\d+)?)px\s+0(?:px)?\s+0(?:px)?\s+(rgb[a]?\([^)]*\)|#\w+)|(rgb[a]?\([^)]*\))\s+(-?\d+(?:\.\d+)?)px\s+0(?:px)?\s+0(?:px)?(?:\s+0(?:px)?)?\s+inset/.exec(s.boxShadow);
      if (m) {
        var dx = parseFloat(m[1] || m[4]), sc = m[2] || m[3];
        if (Math.abs(dx) >= 2 && shown(sc)) {
          note('STRIPE', el, Math.abs(dx) + 'px inset shadow down the ' + (dx > 0 ? 'left' : 'right') + ' edge in ' + sc +
            ' - a coloured side stripe is the generated-UI tell (D6); carry status with a glyph');
        }
      }
      ['::before', '::after'].forEach(function (pe) {
        var p = getComputedStyle(el, pe);
        if (p.content === 'none' || p.content === 'normal' || p.display === 'none') { return; }
        if (p.position !== 'absolute' && p.position !== 'fixed') { return; }
        var pw = px(p.width), ph = px(p.height);
        if (!ph && p.top !== 'auto' && p.bottom !== 'auto') { ph = r.height - px(p.top) - px(p.bottom); }
        var paint = shown(p.backgroundColor) ? p.backgroundColor : (p.backgroundImage !== 'none' ? 'a gradient' : '');
        if (!paint || pw < 2 || pw > 8 || ph < r.height * 0.6) { return; }
        var atLeft = p.left !== 'auto' && px(p.left) <= 2, atRight = p.right !== 'auto' && px(p.right) <= 2;
        if (!atLeft && !atRight) { return; }
        note('STRIPE', el, pw + 'px ' + pe + ' bar down the ' + (atLeft ? 'left' : 'right') + ' edge in ' + paint +
          ' - a coloured side stripe is the generated-UI tell (D6); carry status with a glyph');
      });
    });
  })();

  /* 16. HTML text running into other HTML text (rules V3, P2). Section 9 measures text inside an
     SVG; this measures every other text run. Two flex sides that each refuse to shrink, an
     absolutely placed label over a long name, a badge laid on a heading: both runs are painted and
     neither is readable, and it shows only with real content at a narrow width. Each run is one
     text node's own box (a Range, so a wide parent does not count). Overlap under 3px each way is
     kerning, not a collision. An overlay with its own background between the two (a sheet, a
     modal, a tooltip) hides what is under it, which is not a collision either. Opt a deliberately
     wrong sample out with data-layout-check="skip". */
  (function () {
    var runs = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue.trim()) { return NodeFilter.FILTER_REJECT; }
        var el = n.parentElement;
        if (!el || el.closest('svg, script, style, noscript, template, [data-layout-check="skip"], [aria-hidden="true"]')) { return NodeFilter.FILTER_REJECT; }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    for (var n = walker.nextNode(); n && runs.length < 3000; n = walker.nextNode()) {
      var r = document.createRange(); r.selectNodeContents(n);
      var b = r.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) { continue; }
      var cs = getComputedStyle(n.parentElement);
      if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) { continue; }
      runs.push({ n: n, el: n.parentElement, b: b });
    }
    function opaque(el) { var c = getComputedStyle(el).backgroundColor; return c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c); }
    /* true when something with a background sits between the top run and the one under it */
    function covered(top, under) {
      for (var e = top; e && !e.contains(under); e = e.parentElement) { if (opaque(e)) { return true; } }
      return false;
    }
    runs.sort(function (x, y) { return x.b.top - y.b.top; });
    var seen = 0;
    for (var i = 0; i < runs.length && seen < 10; i++) {
      for (var j = i + 1; j < runs.length && runs[j].b.top < runs[i].b.bottom; j++) {
        var a = runs[i], c = runs[j];
        if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) { continue; }
        var ox = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left);
        var oy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
        if (ox <= 3 || oy <= 3) { continue; }
        var x = Math.max(a.b.left, c.b.left) + ox / 2, y = Math.max(a.b.top, c.b.top) + oy / 2;
        var hit = document.elementFromPoint(x, y);
        if (!hit) { continue; }
        var top = a.el.contains(hit) || hit.contains(a.el) ? a : c.el.contains(hit) || hit.contains(c.el) ? c : null;
        if (!top) { continue; }                           /* a third element covers both */
        var under = top === a ? c : a;
        if (covered(top.el, under.el)) { continue; }
        seen++;
        note('TEXT OVERLAP', a.el, JSON.stringify(a.n.nodeValue.trim().slice(0, 18)) + ' runs into ' +
          JSON.stringify(c.n.nodeValue.trim().slice(0, 18)) + ' by ' + Math.round(ox) + 'x' + Math.round(oy) + 'px');
      }
    }
  })();

  /* lines a node's text is laid out on: its client rects grouped by vertical overlap */
  function lineCount(node) { return lines(node).length; }
  function lines(node) {
    var rg = document.createRange(); rg.selectNodeContents(node);
    var rs = Array.prototype.filter.call(rg.getClientRects(), function (q) { return q.width > 0.5 && q.height > 0.5; })
      .sort(function (a, b) { return a.top - b.top; });
    var lines = [];
    rs.forEach(function (q) {
      var last = lines[lines.length - 1];
      if (last && q.top < last.bottom - Math.min(q.height, last.bottom - last.top) / 2) {
        last.bottom = Math.max(last.bottom, q.bottom); last.left = Math.min(last.left, q.left); last.right = Math.max(last.right, q.right); return;
      }
      lines.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
    });
    return lines;
  }
  function shown(el) {
    var cs = getComputedStyle(el), r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && parseFloat(cs.opacity) !== 0;
  }
  var SKIP = 'svg, script, style, noscript, template, [data-layout-check="skip"], [aria-hidden="true"]';

  /* 17. an amount is one piece (rule Y5). A sign, a currency, a figure and its unit are read as one
     value: when "-$18K" breaks so the minus or the "K" sits on a line of its own, the number on
     the line below reads as a different value, and a KPI tile is where it happens, because its
     figure is set large in a narrow box. Any element whose whole text is one amount (an optional
     sign, a currency symbol or code, digits, an optional unit) and that is laid out on more than
     one line. The fix is white-space: nowrap and a size that fits, never a smaller box of wrapped
     text. Opt a deliberately wrong sample out with data-layout-check="skip". */
  (function () {
    var AMOUNT = /^[+\-\u2212\u00b1~\u2248]?\s*(?:\p{Sc}|RM|[A-Z]{3}\b)?\s*[+\-\u2212]?\s*\d[\d.,\s\u00a0\u202f']*\s*(?:%|[kKMBT]\b|bn\b|km\b|kg\b|ms\b|px\b|pts?\b)?$/u;
    var seen = 0;
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
      if (seen >= 10 || el.closest(SKIP) || /^(INPUT|TEXTAREA|SELECT|OPTION|BUTTON)$/.test(el.tagName)) { return; }
      var t = el.textContent.replace(/\s+/g, ' ').trim();
      if (t.length < 2 || t.length > 24 || !/\d/.test(t) || !AMOUNT.test(t)) { return; }
      if (!/[^\d\s.,]/.test(t) && t.replace(/\D/g, '').length < 4) { return; }      /* a bare "12" is a count, not an amount */
      if (Array.prototype.some.call(el.children, function (c) { return c.textContent.replace(/\s+/g, ' ').trim() === t; })) { return; }
      /* one run of text: everything inside is inline, so a row of cells is not read as one figure */
      if (Array.prototype.some.call(el.querySelectorAll('*'), function (c) { return !/^(inline|contents)/.test(getComputedStyle(c).display); })) { return; }
      if (!shown(el) || lineCount(el) < 2) { return; }
      seen++;
      note('AMOUNT WRAP', el, JSON.stringify(t) + ' breaks over ' + lineCount(el) +
        ' lines - keep an amount on one line (white-space: nowrap) and size it to fit its box');
    });
  })();

  /* 18. a line of prose fits the eye (rule Y1). Past about 75 characters a line makes the eye travel
     too far and hunt for the start of the next one. Paragraphs, list items and quotes of at least
     three lines are measured; characters per line is the text's length times the widest line's
     share of all the line widths. Over 80 fails (the rule's 75, with room for a word that did not fit). Code
     and preformatted text are not prose. Opt out with data-layout-check="skip". */
  (function () {
    var seen = 0;
    Array.prototype.forEach.call(document.querySelectorAll('p, li, dd, blockquote, figcaption'), function (el) {
      if (seen >= 5 || el.closest(SKIP + ', pre, code, nav, table')) { return; }
      var cs = getComputedStyle(el);
      if (/^pre/.test(cs.whiteSpace) || parseFloat(cs.fontSize) >= 24 || !shown(el)) { return; }
      if (Array.prototype.some.call(el.children, function (c) { return /^(P|UL|OL|DIV|LI|BLOCKQUOTE|TABLE)$/.test(c.tagName); })) { return; }
      var t = el.textContent.replace(/\s+/g, ' ').trim();
      if (t.length < 160) { return; }
      var ls = lines(el), n = ls.length;
      if (n < 3) { return; }
      /* the widest line's share of all the line widths, times the characters: the last line counts as long as it is */
      var widths = ls.map(function (l) { return l.right - l.left; }), sum = widths.reduce(function (a, b) { return a + b; }, 0);
      var cpl = Math.round(t.length * Math.max.apply(null, widths) / sum);
      if (cpl <= 80) { return; }
      seen++;
      note('LONG LINE', el, 'about ' + cpl + ' characters per line over ' + n +
        ' lines - keep prose to 45-75 (max-width about 34em on the text; a ch is a zero, wider than an average letter, so 65ch runs past 80)');
    });
  })();

  /* 19. a bar over a scroller never covers its last row (rule L8, Appendix O). A bottom bar laid
     over the content - fixed to the window, or absolute over a scrolling panel - covers the end of
     the list unless the content leaves room for it; scrolled all the way down, the last row is
     still under the bar and can never be reached. Each such bar is found by its place (the bottom
     edge of a scroller, at least 60% of its width, under 40% of its height), the scroller is
     scrolled to its end, and any text or control still under the bar is reported. Scroll
     positions are put back. Overlays (a dialog, a toast, a status region) are exempt. Opt out
     with data-layout-check="skip". */
  (function () {
    var OVER = 'dialog, [popover], [role="dialog"], [role="alertdialog"], [role="tooltip"], ' +
      '[role="status"], [role="alert"], [aria-live], [aria-modal="true"]';
    var vw = document.documentElement.clientWidth, vh = innerHeight;
    var root = document.scrollingElement || document.documentElement;
    var scrollers = [root].concat(Array.prototype.filter.call(document.querySelectorAll('body *'), function (e) {
      return /^(auto|scroll)$/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2;
    }));
    function view(s) {
      if (s === root) { return { left: 0, top: 0, right: vw, bottom: vh, width: vw, height: vh }; }
      var r = s.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.left + s.clientWidth, bottom: r.top + s.clientHeight,
        width: s.clientWidth, height: s.clientHeight };
    }
    var saved = scrollers.map(function (s) { return s.scrollTop; });
    var bars = Array.prototype.filter.call(document.querySelectorAll('body *'), function (b) {
      var p = getComputedStyle(b).position;
      return (p === 'fixed' || p === 'absolute') && shown(b) && !b.closest(SKIP + ', ' + OVER) && !b.matches(OVER);
    });
    var seen = 0;
    bars.forEach(function (bar) {
      var fixed = getComputedStyle(bar).position === 'fixed';
      scrollers.forEach(function (s) {
        if (seen >= 5 || bar.contains(s) || (!fixed && s.contains(bar))) { return; }
        if (s === root && !fixed) { return; }                          /* an absolute bar scrolls with the page */
        if (s.scrollHeight <= s.clientHeight + 2) { return; }
        var v = view(s), r = bar.getBoundingClientRect();
        var w = Math.min(r.right, v.right) - Math.max(r.left, v.left);
        if (w < v.width * 0.6 || r.height > v.height * 0.4 || Math.abs(r.bottom - v.bottom) > 2 || r.top < v.top) { return; }
        s.scrollTop = s.scrollHeight;
        r = bar.getBoundingClientRect();
        if (r.top < 0 || r.bottom > vh) {                     /* elementFromPoint sees only the screen */
          bar.scrollIntoView({ block: 'nearest' }); r = bar.getBoundingClientRect();
        }
        var under = [];
        var cand = s === root ? document.body : s;
        Array.prototype.forEach.call(cand.querySelectorAll('*'), function (e) {
          if (under.length >= 3 || bar.contains(e) || e.contains(bar) || e.closest(SKIP + ', ' + OVER)) { return; }
          var boxes = [];
          if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO|CANVAS)$/.test(e.tagName)) { boxes = [e.getBoundingClientRect()]; }
          else {
            Array.prototype.forEach.call(e.childNodes, function (n) {
              if (n.nodeType !== 3 || !n.nodeValue.trim()) { return; }
              var rg = document.createRange(); rg.selectNodeContents(n);
              boxes = boxes.concat(Array.prototype.slice.call(rg.getClientRects()));
            });
          }
          boxes.some(function (q) {
            var x0 = Math.max(q.left, r.left), x1 = Math.min(q.right, r.right);
            var y0 = Math.max(q.top, r.top), y1 = Math.min(q.bottom, r.bottom);
            if (x1 - x0 < 2 || y1 - y0 < 2) { return false; }
            var hit = document.elementFromPoint((x0 + x1) / 2, (y0 + y1) / 2);
            if (hit && bar.contains(hit)) { under.push(e); return true; }
            return false;
          });
        });
        if (under.length) {
          seen++;
          note('BAR COVERS', bar, 'scrolled to the end, the last content is still under this ' + Math.round(r.height) +
            'px bar (e.g. ' + under.map(function (e) { return JSON.stringify((e.textContent || e.tagName).trim().slice(0, 24)); }).join(', ') +
            ') - make the bar a sibling of the scroller, or pad the content by the bar\'s measured height');
        }
      });
    });
    scrollers.forEach(function (s, i) { s.scrollTop = saved[i]; });
  })();

  /* 20. a corner inside a corner (rule D6, Appendix C). A rounded child tucked into its rounded
     parent's corner takes the outer radius minus the inset: a 24px card with 8px padding gives its
     image 16px. The same radius inside leaves a gap that bulges at the corner, a smaller one pinches
     it. Only elements with a radius of their own are measured, against their parent, at a corner
     where both insets are equal and smaller than the parent's radius. A pill or a circle (a radius
     of half its short side or more) is a shape of its own and is left alone, and so is a child flush
     in a parent that clips it, where the parent's curve is what shows. 2px of tolerance. Opt out
     with data-layout-check="skip". */
  (function () {
    var CORNERS = [['Top', 'Left'], ['Top', 'Right'], ['Bottom', 'Left'], ['Bottom', 'Right']], seen = 0;
    /* shortcut: a percentage radius is taken against the short side, exact for a circle or a pill; measure both axes if ellipses matter */
    function rad(v, w, h) { var n = parseFloat(v) || 0; return /%/.test(v) ? n * Math.min(w, h) / 100 : n; }
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
      if (seen >= 10) { return; }
      var s = getComputedStyle(el);
      if (!CORNERS.some(function (c) { return parseFloat(s['border' + c[0] + c[1] + 'Radius']) > 0; })) { return; }
      var p = el.parentElement;
      if (!p || p === document.body || el.closest('[data-layout-check="skip"]') || !shown(el)) { return; }   /* drawn, so aria-hidden counts */
      var ps = getComputedStyle(p), r = el.getBoundingClientRect(), q = p.getBoundingClientRect();
      CORNERS.forEach(function (c) {
        var k = 'border' + c[0] + c[1] + 'Radius', rc = rad(s[k], r.width, r.height);
        var rp = Math.min(rad(ps[k], q.width, q.height), q.width / 2, q.height / 2);
        if (rp <= 0 || rc >= Math.min(r.width, r.height) / 2) { return; }      /* a square parent; a pill or a circle */
        var dy = c[0] === 'Top' ? r.top - q.top : q.bottom - r.bottom, dx = c[1] === 'Left' ? r.left - q.left : q.right - r.right;
        if (dx < 0 || dy < 0 || dx >= rp || dy >= rp || Math.abs(dx - dy) > 1) { return; }   /* not tucked into the curve */
        if (dx < 1 && ps.overflow !== 'visible' && rc <= rp) { return; }       /* flush and clipped: the parent's curve shows */
        var want = Math.max(rp - dx, 0);
        if (Math.abs(rc - want) <= 2) { return; }
        seen++;
        note('RADIUS', el, c[0].toLowerCase() + '-' + c[1].toLowerCase() + ' ' + Math.round(rc) + 'px inside a ' + Math.round(rp) +
          'px parent, inset ' + Math.round(dx) + 'px: want ' + Math.round(want) + 'px - a child in a rounded corner takes the outer radius minus the inset');
      });
    });
  })();

  /* 21. display type tightens (Appendix Q, rule Y1). Text at 32px and up keeps the letter-spacing
     drawn for reading sizes, so the word opens up into letters; it takes about -0.01 to -0.03em.
     Advisory only: a face with an optical-size axis tightens itself at display sizes, and CSS cannot
     tell whether the face in use has one. A single character has no tracking to judge, and nor does an
     icon font's ligature (a family named icon or symbol). Opt out with data-layout-check="skip". */
  Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
    if (advisory.length >= 10 || el.closest(SKIP)) { return; }
    var own = Array.prototype.map.call(el.childNodes, function (n) { return n.nodeType === 3 ? n.nodeValue : ''; }).join('').replace(/\s+/g, ' ').trim();
    if (own.length < 2) { return; }
    var s = getComputedStyle(el), size = parseFloat(s.fontSize);
    if (size < 32 || (s.letterSpacing !== 'normal' && parseFloat(s.letterSpacing) < 0) || /icon|symbol/i.test(s.fontFamily) || !shown(el)) { return; }
    note('TRACKING', el, JSON.stringify(own.slice(0, 24)) + ' at ' + Math.round(size) + 'px with letter-spacing ' + s.letterSpacing +
      ' - display sizes tighten about -0.01 to -0.03em, unless the face has an optical-size axis that does it itself', advisory);
  });

  /* 20. a working screen opens on its work, not a greeting (rule D6, Appendix C). "Welcome back, Emma"
     with a wave across the top of a dashboard takes the most valuable space on the screen and says
     nothing the person needs; it is the first thing generated dashboards draw. A heading or banner
     whose text opens with a greeting fails. A sign-in or onboarding page is where a greeting belongs:
     opt it out with data-layout-check="skip". */
  (function () {
    var GREET = /^(welcome( back)?|good (morning|afternoon|evening)|hi|hello|hey)\b[\s,!]/i, seen = 0;
    Array.prototype.forEach.call(document.querySelectorAll('h1, h2, h3, [role="heading"], [class*="banner"], [class*="welcome"], [class*="greeting"]'), function (el) {
      if (seen >= 3 || el.closest(SKIP) || !shown(el)) { return; }
      var t = el.textContent.replace(/\s+/g, ' ').trim();
      if (t.length > 80 || !GREET.test(t + ' ')) { return; }
      if (Array.prototype.some.call(el.querySelectorAll('h1, h2, h3, [role="heading"], [class*="banner"], [class*="welcome"], [class*="greeting"]'), function (h) { return GREET.test(h.textContent.trim() + ' '); })) { return; }
      seen++;
      note('GREETING', el, JSON.stringify(t.slice(0, 40)) + ' opens the screen - start with the work (the numbers, the list, the next action); a greeting is a generated-UI tell');
    });
  })();

  /* 21. no "AI" decoration (rule D6, Appendix C): a sparkle glyph or an "AI-powered" badge in the
     interface is decoration presenting itself as information. Prose about AI (a paragraph, an
     article, a quote) is content, not chrome, and is not judged. Opt out with data-layout-check="skip". */
  (function () {
    var SPARKLE = String.fromCharCode(0x2728), AIWORDS = /\bAI[- ]powered\b|\bpowered by AI\b/i, found = 0;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode()) && found < 3) {
      var el = n.parentElement, v = n.nodeValue;
      if (!el || (v.indexOf(SPARKLE) < 0 && !AIWORDS.test(v))) { continue; }
      if (el.closest(SKIP + ', p, article, blockquote, code, pre, li, td') || !shown(el)) { continue; }
      found++;
      note('SPARKLE', el, JSON.stringify(v.trim().slice(0, 30)) + ' - an AI sparkle or "AI-powered" badge in the interface is decoration; say what the feature does, or nothing');
    }
  })();

  /* 22. on a phone, a sheet's or dialog's primary action is within thumb reach (rule B5). A thumb holding
     a phone reaches the lower part of the screen; a Confirm in the top corner of a full-height sheet
     makes every confirmation a regrip. At 480px or narrower, in an open dialog or sheet at least 45% of
     the window tall, a primary button whose centre sits in the sheet's top third fails. The primary button: type=submit,
     data-primary, or a class naming primary or cta. Opt out with data-layout-check="skip". */
  (function () {
    if (innerWidth > 480) { return; }
    Array.prototype.forEach.call(document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"], [data-sheet]'), function (d) {
      if (d.closest(SKIP) || !shown(d)) { return; }
      var prim = Array.prototype.filter.call(d.querySelectorAll('button, [role="button"], input[type="submit"], a'), function (b) {
        return shown(b) && !b.closest(SKIP) && (b.type === 'submit' || b.hasAttribute('data-primary') || /(^|[\s_-])(primary|cta)([\s_-]|$)/i.test(b.getAttribute('class') || ''));
      })[0];
      if (!prim) { return; }
      /* measured inside the sheet, so it holds wherever the sheet is drawn; a short dialog is in reach whatever its layout */
      var box = d.getBoundingClientRect(), r = prim.getBoundingClientRect(), at = (r.top + r.height / 2 - box.top) / box.height;
      if (box.height >= innerHeight * 0.45 && at < 1 / 3) {
        note('REACH', prim, JSON.stringify(prim.textContent.trim().slice(0, 24)) + ' sits ' + Math.round(at * 100) +
          '% of the way down a tall sheet - on a phone put the primary action at the bottom, within thumb reach');
      }
    });
  })();


  /* 23. a word split into letters for an effect is still one word to a screen reader (rule X4). Letters laid out
     as boxes (inline-block or block, or flex and grid items, as a transform needs) are read one at a time:
     Chrome's accessibility tree names <h2><span>L</span><span>O</span><span>O</span><span>K</span></h2>, with
     inline-block spans, "L O O K". Three or more one-letter elements in a row, laid out as boxes and not hidden
     with aria-hidden="true", fail; the fix hides them and keeps one whole copy for assistive technology.
     Controls (page numbers, calendar days, keys) and table cells are not letters of a word. Letters are A-Z.
     Opt out with data-layout-check="skip". */
  (function () {
    var seen = 0, NBSP = new RegExp(String.fromCharCode(160), 'g');
    var CONTROL = 'a, button, input, select, textarea, td, th, li, option, [tabindex], [role="button"], [role="link"], [role="option"], [role="gridcell"], [role="tab"]';
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (p) {
      if (seen >= 3 || p.children.length < 3 || p.closest(SKIP) || !shown(p)) { return; }
      var flow = /(flex|grid)$/.test(getComputedStyle(p).display), letters = 0, exposed = 0, run = 0, best = 0;
      Array.prototype.forEach.call(p.children, function (c) {
        var t = c.textContent.replace(NBSP, ' ');
        var one = t.trim().length === 1 && /[A-Za-z]/.test(t) && !c.children.length && !c.matches(CONTROL);
        var gap = t.length > 0 && t.trim().length === 0;
        if (one) {
          letters++;
          var box = flow || getComputedStyle(c).display !== 'inline';
          if (box && !c.closest('[aria-hidden="true"]')) { exposed++; run++; best = Math.max(best, run); }
        } else if (!gap) { run = 0; }
      });
      if (best < 3 || exposed < 3) { return; }
      seen++;
      note('SPLIT WORD', p, JSON.stringify(p.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)) + ' is ' + letters +
        ' one-letter boxes, read letter by letter by a screen reader - put aria-hidden="true" on the letters and keep one whole copy (X4)');
    });
  })();

  /* 24. every gesture has a plain alternative (rule X5; WCAG 2.5.1, 2.5.7). A surface that takes a gesture -
     draggable="true", or touch-action none, pan-x or pan-y, which an author sets to handle a swipe, a drag or a
     pull in script - needs a tap, a click or a key that does the same. It passes with a button, link or
     focusable control on it, inside it, or beside it in the same parent (a Delete beside a swipe row, arrow
     buttons beside a rail, a rail that takes focus and arrow keys). Opt out with data-layout-check="skip". */
  (function () {
    var seen = 0;
    var FOCUS = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="button"], [role="slider"], [contenteditable="true"]';
    function hasControl(el) { return el.matches(FOCUS) || !!el.querySelector(FOCUS); }
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
      if (seen >= 5 || el.closest(SKIP) || !shown(el)) { return; }
      var ta = getComputedStyle(el).touchAction;
      if (el.getAttribute('draggable') !== 'true' && !/^(none|pan-x|pan-y)$/.test(ta)) { return; }
      var r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24 || hasControl(el)) { return; }
      var par = el.parentElement;
      if (par && Array.prototype.some.call(par.children, function (s) { return s !== el && hasControl(s); })) { return; }
      seen++;
      note('GESTURE ONLY', el, (el.getAttribute('draggable') === 'true' ? 'draggable' : 'touch-action: ' + ta) +
        ' with no button, link or focusable control on it or beside it - give the gesture a tap, click or key that does the same (X5)');
    });
  })();

  advisory.forEach(function (a) { console.log('  advisory: ' + a); });
  return problems.length ? problems.concat(advisory) : ['clean'].concat(advisory);
})();
