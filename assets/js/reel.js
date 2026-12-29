/* Selected work: the page keeps scrolling down; the row moves sideways only when you swipe, drag or press the arrows.
   Fast snap to each card, and a short tick as each card passes, like a picker wheel. */
(function () {
  var strip = document.querySelector('.strip');
  if (!strip) return;
  var track = strip.querySelector('.track');
  if (!track) return;
  var rtl = document.documentElement.dir === 'rtl';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(track.children);
  strip.classList.add('is-reel');
  track.setAttribute('data-lenis-prevent-horizontal', '');

  function tick() { if (window.AkkadSFX) window.AkkadSFX.tick(); }

  /* ---------- position ---------- */
  function pos() { return Math.abs(track.scrollLeft); }
  function setPos(v) { track.scrollLeft = rtl ? -v : v; }
  function starts() {
    var base = cards[0].offsetLeft;
    return cards.map(function (c) { return Math.abs(c.offsetLeft - base); });
  }
  function maxPos() { return track.scrollWidth - track.clientWidth; }
  function nearest(p) {
    var s = starts(), best = 0;
    for (var i = 1; i < s.length; i++) if (Math.abs(s[i] - p) < Math.abs(s[best] - p)) best = i;
    return best;
  }
  var counter = strip.querySelector('.reel-count b');
  var total = strip.querySelector('.reel-count i');
  var real = cards.filter(function (c) { return !c.classList.contains('card--end'); }).length;
  if (total) total.textContent = (real < 10 ? '0' : '') + real;
  var shown = -1;
  function onMove() {
    var i = nearest(pos());
    if (i !== shown) {
      if (shown !== -1) tick();
      shown = i;
      if (counter) { var n = Math.min(i + 1, real); counter.textContent = (n < 10 ? '0' : '') + n; }
      cards.forEach(function (c, j) { c.classList.toggle('is-on', j === i); });
    }
  }
  track.addEventListener('scroll', onMove, { passive: true });

  /* ---------- glide ---------- */
  var anim = null;
  function glide(to, ms) {
    cancelAnimationFrame(anim);
    to = Math.max(0, Math.min(maxPos(), to));
    var from = pos(), t0 = performance.now(), d = reduce ? 1 : (ms || 420);
    track.classList.add('is-gliding');
    (function step(now) {
      var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 4);
      setPos(from + (to - from) * e);
      if (k < 1) anim = requestAnimationFrame(step); else track.classList.remove('is-gliding');
    })(t0);
  }
  function go(dir) {
    var s = starts(), i = nearest(pos()) + dir;
    i = Math.max(0, Math.min(s.length - 1, i));
    glide(s[i], 380);
  }
  var prev = strip.querySelector('.reel-prev'), next = strip.querySelector('.reel-next');
  if (prev) prev.addEventListener('click', function () { go(-1); });
  if (next) next.addEventListener('click', function () { go(1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(rtl ? -1 : 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(rtl ? 1 : -1); }
  });

  /* ---------- drag with a mouse, flick to throw ---------- */
  var down = false, moved = false, sx = 0, sp = 0, lx = 0, lt = 0, v = 0;
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; sx = lx = e.clientX; sp = pos(); lt = performance.now(); v = 0;
    cancelAnimationFrame(anim);
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
    if (!moved) return;
    var now = performance.now(), dt = Math.max(1, now - lt);
    v = 0.8 * v + 0.2 * ((e.clientX - lx) / dt); lx = e.clientX; lt = now;
    setPos(sp + (rtl ? dx : -dx));
  });
  window.addEventListener('pointerup', function () {
    if (!down) return;
    down = false;
    if (!moved) return;
    track.classList.remove('is-dragging');
    var throwPx = (rtl ? v : -v) * 320;
    var s = starts(), target = nearest(pos() + throwPx);
    glide(s[target], 360);
  });
  track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- trackpad and shift-wheel: let it run, then settle on a card ---------- */
  var settle = null;
  track.addEventListener('wheel', function (e) {
    var horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!horiz) return;
    if (e.shiftKey && !e.deltaX) { e.preventDefault(); setPos(pos() + (rtl ? -1 : 1) * e.deltaY); }
    clearTimeout(settle);
    settle = setTimeout(function () { glide(starts()[nearest(pos())], 260); }, 140);
  }, { passive: false });

  onMove();
})();
