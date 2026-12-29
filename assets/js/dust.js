/* Gold dust, the way it hangs in projector light: thousands of grains far finer than a star,
   a few closer ones softly out of focus, all drifting and swaying slowly, with depth on scroll.
   Drawn at the screen's full pixel density from pre-rendered sprites, so it stays crisp and light. */
window.AkkadDust = function (canvas, opts) {
  opts = opts || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cx = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, P = [], vis = true, wind = 0;
  var density = opts.density || 1, beam = !!opts.beam;
  var COLS = [[255, 246, 226], [240, 220, 170], [222, 190, 120], [201, 160, 74], [173, 128, 44]];
  function sprite(c, soft) {
    var s = document.createElement('canvas'), k = 64; s.width = s.height = k * 2;
    var x = s.getContext('2d'), g = x.createRadialGradient(k, k, 0, k, k, k), rgb = c.join(',');
    if (soft) { g.addColorStop(0, 'rgba(' + rgb + ',.55)'); g.addColorStop(.55, 'rgba(' + rgb + ',.28)'); g.addColorStop(.85, 'rgba(' + rgb + ',.08)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); }
    else { g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(.18, 'rgba(' + rgb + ',.55)'); g.addColorStop(.45, 'rgba(' + rgb + ',.1)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); }
    x.fillStyle = g; x.fillRect(0, 0, k * 2, k * 2); return s;
  }
  var SHARP = COLS.map(function (c) { return sprite(c, false); }), SOFT = COLS.map(function (c) { return sprite(c, true); });
  function mk(any) {
    var r = Math.random(), kind = r < 0.955 ? 0 : (r < 0.993 ? 1 : 2);   /* fine / glinting / out of focus */
    var z = kind === 2 ? 1 : (kind === 1 ? 0.55 + Math.random() * 0.3 : Math.random() * 0.6);
    var x = Math.random() * W;
    if (beam && !any && Math.random() < 0.6) x = W / 2 + (Math.random() - 0.5) * Math.random() * Math.min(W * 0.6, 760);
    return { k: kind, z: z, x: x, y: Math.random() * H,
      s: kind === 0 ? 0.28 + Math.pow(Math.random(), 2) * 0.6 : kind === 1 ? 1.1 + Math.random() * 1.1 : 8 + Math.random() * 12,
      a: kind === 0 ? 0.25 + Math.pow(Math.random(), 1.5) * 0.6 : kind === 1 ? 0.35 + Math.random() * 0.45 : 0.05 + Math.random() * 0.07,
      c: (Math.random() * COLS.length) | 0, vx: 2 + Math.random() * 6, vy: -(1.5 + Math.random() * 7),
      ph: Math.random() * 6.28, w: 0.3 + Math.random() * 0.9, sw: 4 + Math.random() * 14 };
  }
  function size() {
    var r = canvas.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nw = Math.max(1, r.width), nh = Math.max(1, r.height), first = !W;
    W = nw; H = nh; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var want = Math.round(W * H / 950 * density);
    while (P.length < want) P.push(mk());
    if (P.length > want) P.length = want;
  }
  size();
  window.addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 150); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(canvas);
  document.addEventListener('visibilitychange', function () { vis = !document.hidden; });
  var last = performance.now(), y0 = window.scrollY;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (vis && canvas.style.opacity !== '0') {
      var t = now / 1000, sy = window.scrollY - y0, mid = W / 2, half = Math.min(W * 0.34, 440);
      wind *= 0.94;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!reduce) { p.x += (p.vx * (0.4 + p.z) + wind * (0.3 + p.z)) * dt; p.y += p.vy * (0.4 + p.z) * dt; }
        var py = p.y - sy * (0.05 + p.z * 0.25);
        py = ((py % (H + 40)) + H + 40) % (H + 40) - 20;
        if (p.x > W + 30) p.x -= W + 60; if (p.x < -30) p.x += W + 60;
        var px = p.x + Math.sin(t * p.w + p.ph) * p.sw * 0.4;
        var al = p.a * (0.8 + 0.2 * Math.sin(t * (p.w * 2.3) + p.ph * 3));
        if (beam) { var lit = Math.max(0, 1 - Math.abs(px - mid) / (half * (0.4 + py / H))); al *= 0.35 + 0.95 * lit; }
        if (al < 0.015) continue;
        cx.globalAlpha = Math.min(1, al);
        if (p.k === 0) { cx.drawImage(SHARP[p.c], px - p.s * 2, py - p.s * 2, p.s * 4, p.s * 4); }
        else if (p.k === 1) { cx.drawImage(SHARP[p.c], px - p.s * 2.2, py - p.s * 2.2, p.s * 4.4, p.s * 4.4); }
        else { cx.drawImage(SOFT[p.c], px - p.s, py - p.s, p.s * 2, p.s * 2); }
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { gust: function (v) { wind = v; } };
};
