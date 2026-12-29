/* Brand devices carried through the site from the open A of the intro:
   1. Showreel: the reel plays inside the open A and opens to the full frame as you scroll.
   2. Footer wordmark: the real AKKAD mark, lit by a projector light that follows the cursor.
   3. "Play reel" buttons scroll to the reel and turn its sound on. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ---------- 1. Showreel inside the A ---------- */
  var sr = document.querySelector('.sr');
  if (sr) {
    var pin = sr.querySelector('.sr-pin'), win = sr.querySelector('.sr-win'), v = sr.querySelector('.sr-v');
    var head = sr.querySelector('.sr-head'), bar = sr.querySelector('.sr-bar'), tc = sr.querySelector('.sr-tc');
    var prog = sr.querySelector('.sr-prog i'), snd = sr.querySelector('.sr-snd');
    var lineL = sr.querySelector('.sr-a .l'), lineR = sr.querySelector('.sr-a .r'), lines = sr.querySelector('.sr-a');
    var loaded = false, visible = false, last = -1;

    function load() {
      if (loaded) return; loaded = true;
      var w = v.dataset.webm, mp4ok = v.canPlayType('video/mp4; codecs="avc1.640028"');
      v.src = (w && (!mp4ok || /Firefox/.test(navigator.userAgent))) ? w : v.dataset.src; v.load();
    }
    v.addEventListener('error', function () { sr.classList.add('sr--still'); });
    v.addEventListener('playing', function () { sr.classList.add('sr--live'); });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        visible = e.isIntersecting;
        if (visible) { load(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '30% 0px' }).observe(sr);

    function frame() {
      var W = innerWidth, H = innerHeight, r = sr.getBoundingClientRect();
      var span = Math.max(1, r.height - H);
      var p = clamp(-r.top / (span * .72), 0, 1);
      if (reduce) p = p > .05 ? 1 : 0;
      if (Math.abs(p - last) > .0005 || last < 0) {
        last = p;
        var e = ease(p), cx = W / 2;
        var narrow = W < 760, top = H * (narrow ? .09 : .1), base = H * (narrow ? .66 : .9), hb = Math.min((base - top) * .44, W * .4), ht = hb * .05;
        function lerp(a, b) { return a + (b - a) * e; }
        var pts = [[lerp(cx - ht, 0), lerp(top, 0)], [lerp(cx + ht, W), lerp(top, 0)], [lerp(cx + hb, W), lerp(base, H)], [lerp(cx - hb, 0), lerp(base, H)]];
        win.style.clipPath = 'polygon(' + pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',') + ')';
        v.style.transform = 'scale(' + (1.18 - .18 * e).toFixed(4) + ')';
        /* the two legs of the A, drawn past the window like the logo's A, fading as it opens */
        var sx = 1000 / W, sy = 1000 / H, ext = H * .06, k = (hb - ht) / (base - top);
        function seg(x1, y1, x2, y2) { return 'M' + (x1 * sx).toFixed(1) + ' ' + (y1 * sy).toFixed(1) + 'L' + (x2 * sx).toFixed(1) + ' ' + (y2 * sy).toFixed(1); }
        lineL.setAttribute('d', seg(pts[0][0], pts[0][1], pts[3][0] - k * ext, pts[3][1] + ext));
        lineR.setAttribute('d', seg(pts[1][0], pts[1][1], pts[2][0] + k * ext, pts[2][1] + ext));
        lines.style.opacity = clamp(1 - e * 1.6, 0, 1).toFixed(3);
        head.style.opacity = clamp(1 - p * 3.2, 0, 1).toFixed(3);
        head.style.transform = 'translate3d(0,' + (-p * 60).toFixed(1) + 'px,0)';
        bar.style.opacity = clamp((p - .82) / .18, 0, 1).toFixed(3);
        bar.style.pointerEvents = p > .9 ? 'auto' : 'none';
        sr.classList.toggle('sr--open', p > .98);
        document.documentElement.classList.toggle('sr-full', p > .8 && r.bottom > H * .5);
      }
      if (visible && v.duration) {
        var t = v.currentTime, f = Math.floor((t % 1) * 25);
        function z(n) { return (n < 10 ? '0' : '') + n; }
        tc.textContent = '00:' + z(Math.floor(t / 60)) + ':' + z(Math.floor(t % 60)) + ':' + z(f);
        prog.style.transform = 'scaleX(' + (t / v.duration).toFixed(4) + ')';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    addEventListener('resize', function () { last = -1; });

    function setSound(on) {
      v.muted = !on; snd.setAttribute('aria-pressed', on ? 'true' : 'false');
      sr.classList.toggle('sr--sound', on);
      if (on) { load(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
    snd.addEventListener('click', function () { setSound(v.muted); });
    win.addEventListener('click', function () { if (sr.classList.contains('sr--open')) setSound(v.muted); });

    /* Play reel buttons go to the opened reel with sound */
    [].slice.call(document.querySelectorAll('[data-video="O_NxsX52uNM"]')).forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopImmediatePropagation();
        var y = sr.getBoundingClientRect().top + scrollY + (sr.offsetHeight - innerHeight) * .8;
        if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: 'smooth' });
        setSound(true);
      }, true);
    });
  }

  /* ---------- 2. Footer wordmark: light falls on the letters only ----------
     Two layers drawn from the same letter paths: a printed metal that a light sweep leaves behind,
     and a soft spotlight (a radial gradient in the logo's own coordinates) that follows the cursor. */
  var NS = 'http://www.w3.org/2000/svg', LET = ['a1', 'k1', 'k2', 'a2', 'd'], uid = 0;
  [].slice.call(document.querySelectorAll('.bigmark')).forEach(function (bm) {
    var svg = bm.querySelector('svg'); if (!svg || bm.querySelector('.bm-wrap')) return;
    [].slice.call(bm.querySelectorAll('.bm-lit,.bm-glow,.bm-print')).forEach(function (n) { n.remove(); });
    var gold = !!bm.closest('.t-films') || document.documentElement.classList.contains('t-films');
    var c1 = gold ? '240,206,130' : '255,255,255', c2 = gold ? '201,160,74' : '200,208,220';
    var wrap = document.createElement('div'); wrap.className = 'bm-wrap';
    svg.parentNode.insertBefore(wrap, svg); wrap.appendChild(svg); svg.classList.add('bm-base');
    var id = 'bm' + (++uid);
    var lay = document.createElementNS(NS, 'svg');
    lay.setAttribute('viewBox', '0 0 583 131'); lay.setAttribute('class', 'bm-layer'); lay.setAttribute('aria-hidden', 'true');
    lay.innerHTML = '<defs>' +
      '<linearGradient id="' + id + 'p" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="583" y2="0"><stop offset="0" stop-color="rgb(' + c1 + ')" stop-opacity=".34"/><stop class="p1" offset="0" stop-color="rgb(' + c1 + ')" stop-opacity=".34"/><stop class="p2" offset="0" stop-color="rgb(' + c1 + ')" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + 's" gradientUnits="userSpaceOnUse" cx="-200" cy="65" r="150"><stop offset="0" stop-color="rgb(' + c1 + ')" stop-opacity=".95"/><stop offset=".35" stop-color="rgb(' + c2 + ')" stop-opacity=".45"/><stop offset="1" stop-color="rgb(' + c2 + ')" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<g fill="url(#' + id + 'p)">' + LET.map(function (k) { return '<use href="#mk-' + k + '"/>'; }).join('') + '</g>' +
      '<g fill="url(#' + id + 's)">' + LET.map(function (k) { return '<use href="#mk-' + k + '"/>'; }).join('') + '</g>';
    wrap.appendChild(lay);
    var spot = lay.querySelector('#' + id + 's'), p1 = lay.querySelector('.p1'), p2 = lay.querySelector('.p2');
    var tx = -.3, ty = .5, x = -.3, y = .5, hover = false, t0 = performance.now(), on = false, sweep = -1, done = false;
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting;
      if (on && sweep < 0) sweep = performance.now();
    }, { threshold: .4 }).observe(bm);
    var host = bm.closest('section,footer') || bm;
    if (fine) {
      host.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || !done) return;
        var r = lay.getBoundingClientRect(); hover = true;
        tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height;
      });
      host.addEventListener('pointerleave', function () { hover = false; });
    }
    if (reduce) { p1.setAttribute('offset', '1'); p2.setAttribute('offset', '1'); spot.setAttribute('cx', '-400'); return; }
    (function tick(now) {
      if (on) {
        var k = sweep < 0 ? 0 : clamp((now - sweep) / 2400, 0, 1), e = ease(k);
        if (!done) {
          x = -.25 + e * 1.5; y = .5;
          p1.setAttribute('offset', clamp(x - .12, 0, 1).toFixed(4)); p2.setAttribute('offset', clamp(x, 0, 1).toFixed(4));
          if (k >= 1) { done = true; t0 = now; }
        } else {
          if (!hover) { var s = (now - t0) / 1000; tx = .5 - Math.cos(s * .28) * .62; ty = .5 + Math.sin(s * .45) * .2; }
          x += (tx - x) * .06; y += (ty - y) * .06;
        }
        spot.setAttribute('cx', (x * 583).toFixed(1)); spot.setAttribute('cy', (y * 131).toFixed(1));
      }
      requestAnimationFrame(tick);
    })(t0);
  });
})();
