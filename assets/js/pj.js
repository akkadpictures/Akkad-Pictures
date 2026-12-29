/* Project cards rise into place as they enter the screen.
   Frames reels: rows drift slowly on their own, follow the scroll, and can be dragged or pushed
   with the arrows. A click on a frame opens it large; arrows and keys step through the whole reel. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sfx(n) { try { window.AkkadSFX && AkkadSFX[n] && AkkadSFX[n](); } catch (e) {} }

  var cards = [].slice.call(document.querySelectorAll('.pj-card'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('pj-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    cards.forEach(function (c) { c.classList.add('pj-wait'); io.observe(c); });
  }

  var reels = [].slice.call(document.querySelectorAll('.frs'));
  if (!reels.length) return;
  var narrow = innerWidth < 760;
  /* phones (iOS above all) refuse to paint one moving layer that is tens of thousands of pixels wide:
     keep rows short there and move them without a 3D layer */
  if (narrow) reels.forEach(function (r) {
    [].slice.call(r.querySelectorAll('.fr-track')).forEach(function (t) {
      var figs = [].slice.call(t.querySelectorAll('.fr-f:not([aria-hidden])')), keep = [], step = Math.max(1, Math.floor(figs.length / 8));
      for (var i = 0; i < figs.length && keep.length < 8; i += step) keep.push(figs[i]);
      t.innerHTML = '';
      keep.forEach(function (f) { t.appendChild(f); });
      keep.forEach(function (f) { var c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); t.appendChild(c); });
      t.style.willChange = 'auto';
    });
  });
  /* frames sit far off-screen inside moving rows, where phones never trigger lazy loading:
     load a reel's images as soon as it comes near */
  function wake(r) {
    if (r._woke) return; r._woke = true;
    [].slice.call(r.querySelectorAll('img')).forEach(function (im) { im.loading = 'eager'; if (!im.complete) { var s = im.getAttribute('src'); im.removeAttribute('src'); im.setAttribute('src', s); } });
  }
  [].slice.call(document.querySelectorAll('.fr-f img')).forEach(function (im) {
    var on = function () { im.classList.add('is-in'); };
    if (im.complete && im.naturalWidth) on(); else { im.addEventListener('load', on); im.addEventListener('error', on); }
  });
  reels.forEach(function (r) {
    if (r.classList.contains('frs--gold')) { var rw = r.querySelector('.frs-rows'), g = document.createElement('i'); g.className = 'frs-grain'; g.setAttribute('aria-hidden', 'true'); rw.appendChild(g); }
  });

  /* ---------- lightbox ---------- */
  var box = document.createElement('div');
  box.className = 'frlb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.hidden = true;
  box.innerHTML = '<img alt=""><button class="frlb-x" type="button" aria-label="Close">&times;</button>' +
    '<button class="frlb-p" type="button" aria-label="Previous">&lsaquo;</button><button class="frlb-n" type="button" aria-label="Next">&rsaquo;</button><span class="frlb-c" dir="ltr"></span>';
  document.body.appendChild(box);
  var bimg = box.querySelector('img'), bcount = box.querySelector('.frlb-c'), list = [], at = 0;
  function paint() { bimg.src = list[at]; bcount.textContent = 'FR ' + ('00' + (at + 1)).slice(-3) + ' / ' + list.length; }
  function open(srcs, i) {
    list = srcs; at = i; paint(); box.hidden = false; document.documentElement.classList.add('frlb-on');
    if (window.lenis && lenis.stop) lenis.stop(); sfx('tap');
  }
  function close() { box.hidden = true; document.documentElement.classList.remove('frlb-on'); if (window.lenis && lenis.start) lenis.start(); }
  function step(d) { at = (at + d + list.length) % list.length; paint(); sfx('tick'); }
  box.querySelector('.frlb-x').onclick = close;
  box.querySelector('.frlb-p').onclick = function () { step(-1); };
  box.querySelector('.frlb-n').onclick = function () { step(1); };
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  var tx0 = 0;
  box.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx0; if (Math.abs(d) > 40) step(d < 0 ? 1 : -1); });

  /* ---------- rows ---------- */
  var rows = [];
  reels.forEach(function (r) {
    var srcs = [].slice.call(r.querySelectorAll('.fr-f:not([aria-hidden]) img')).map(function (im) { return im.getAttribute('data-full') || im.getAttribute('src'); });
    [].slice.call(r.querySelectorAll('.fr-row')).forEach(function (row, i) {
      var o = { reel: r, row: row, track: row.querySelector('.fr-track'), dir: +row.dataset.dir || 1, off: i * 0.17, user: 0, vel: 0, drag: false };
      rows.push(o);
      var sx = 0, su = 0, moved = 0;
      row.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        o.drag = true; sx = e.clientX; su = o.user; moved = 0; o.vel = 0;
        row.setPointerCapture(e.pointerId); row.classList.add('is-drag');
      });
      row.addEventListener('pointermove', function (e) {
        if (!o.drag) return;
        var d = e.clientX - sx; moved = Math.max(moved, Math.abs(d));
        var nu = su + d; o.vel = nu - o.user; o.user = nu;
      });
      function up(e) {
        if (!o.drag) return; o.drag = false; row.classList.remove('is-drag');
        if (moved < 6) {
          var f = null;
          [].some.call(row.querySelectorAll('.fr-f'), function (el) {
            var b = el.getBoundingClientRect();
            if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) { f = el; return true; }
          });
          if (f) { var fi = f.querySelector('img'), src = fi.getAttribute('data-full') || fi.getAttribute('src'); open(srcs, Math.max(0, srcs.indexOf(src))); }
        }
      }
      row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
      row.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); o.vel = -e.deltaX * 0.6; }
      }, { passive: false });
    });
    var push = function (d) { rows.forEach(function (o) { if (o.reel === r) o.vel += -d * 26; }); sfx('tick'); };
    var pv = r.querySelector('.frs-prev'), nx = r.querySelector('.frs-next');
    if (pv) pv.onclick = function () { push(-1); };
    if (nx) nx.onclick = function () { push(1); };
  });

  var on = !('IntersectionObserver' in window);
  if (!on) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target._on = e.isIntersecting; if (e.isIntersecting) wake(e.target); });
      on = reels.some(function (r) { return r._on; });
    }, { rootMargin: '80% 0px' });
    reels.forEach(function (r) { ro.observe(r); });
  }
  var last = performance.now(), auto = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (on) {
      if (!reduce) auto += dt * (narrow ? 6 : 11);
      var H = innerHeight;
      rows.forEach(function (o) {
        if (!o.drag) { o.user += o.vel; o.vel *= narrow ? 0.9 : 0.92; }
        var rc = o.reel.getBoundingClientRect();
        var p = (H - rc.top) / (H + rc.height);
        var half = o.track.scrollWidth / 2 || 1;
        var x = (p + o.off) * half * (narrow ? 0.1 : 0.22) + auto - o.user * o.dir;
        x = ((x % half) + half) % half;
        o.track.style.transform = narrow ? 'translateX(' + (o.dir > 0 ? -x : x - half).toFixed(1) + 'px)' : 'translate3d(' + (o.dir > 0 ? -x : x - half).toFixed(1) + 'px,0,0)';
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
