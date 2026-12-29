/* Akkad sound design. All sounds are synthesised, short and quiet, and start only after the visitor's first tap or click.
   tick: picker-wheel click (work reel, counting numbers, brands passing)
   tap: soft click on buttons and links
   hover: a barely-there air tick on cards and buttons
   whoosh: air movement between scenes and pages
   shutter: the projector gate when entering */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var ac = null, out = null, noise = null, on = true, lastTick = 0, lastHover = 0;
  try { on = localStorage.getItem('akkad-sound') !== 'off'; } catch (e) {}

  function init() {
    if (!AC) return;
    try {
      if (!ac) {
        ac = new AC();
        out = ac.createGain(); out.gain.value = on ? 1 : 0;
        var comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
        out.connect(comp); comp.connect(ac.destination);
        var len = ac.sampleRate, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        noise = b;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) {}
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, init, { passive: true, capture: true }); });
  function ready() { return ac && ac.state === 'running' && on; }

  function burst(t, dur, f, q, vol, type) {
    var s = ac.createBufferSource(); s.buffer = noise;
    var fl = ac.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
    var g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 0.8, dur + 0.02);
  }
  function blip(t, f1, f2, dur, vol, type) {
    var o = ac.createOscillator(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    var g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.01);
  }

  var S = {
    tick: function (pitch) {
      if (!ready()) return;
      var t = ac.currentTime; if (t - lastTick < 0.03) return; lastTick = t;
      var p = pitch || 1;
      burst(t, 0.0035, 4000 * p, 3, 0.18);
      blip(t, 1500 * p, 1400 * p, 0.005, 0.014);
    },
    count: function (p, done) {
      if (!ready()) return;
      var t = ac.currentTime;
      /* Apple-style picker detent: a dry, tiny click, barely pitched, and one soft note at the end */
      if (done) { blip(t, 1568, 1566, 0.32, 0.018); return; }
      if (t - lastTick < 0.05) return; lastTick = t;
      burst(t, 0.0035, 4200 + 400 * p, 3, 0.16); blip(t, 1500, 1400, 0.005, 0.012);
    },
    tap: function () {
      if (!ready()) return;
      var t = ac.currentTime;
      blip(t, 420, 160, 0.06, 0.12);
      burst(t, 0.012, 2400, 1, 0.12);
    },
    hover: function () {
      if (!ready()) return;
      var t = ac.currentTime; if (t - lastHover < 0.08) return; lastHover = t;
      burst(t, 0.03, 6000, 0.8, 0.035, 'highpass');
    },
    whoosh: function () { /* no air between transitions */ },
    slide: function (dir) {
      if (!ready()) return;
      var t = ac.currentTime;
      /* the reel advancing: air, a mechanical latch, a low thump as the frame lands */
      var src = ac.createBufferSource(); src.buffer = noise;
      var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(dir > 0 ? 500 : 1800, t); f.frequency.exponentialRampToValueAtTime(dir > 0 ? 2200 : 400, t + 0.38);
      var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      src.connect(f); f.connect(g); g.connect(out); src.start(t, Math.random() * 0.5, 0.5);
      burst(t + 0.3, 0.018, 1600, 2.2, 0.35); burst(t + 0.34, 0.01, 3400, 2, 0.2);
      blip(t + 0.32, 90, 48, 0.22, 0.32);
    },
    reveal: function () {
      if (!ready()) return;
      var t = ac.currentTime + 0.36;
      [[1568, 0.022], [2349, 0.014], [3136, 0.008]].forEach(function (n, i) { blip(t + i * 0.035, n[0], n[0] * 0.997, 1.1, n[1]); });
    },
    shutter: function () {
      if (!ready()) return;
      var t = ac.currentTime;
      burst(t, 0.03, 1800, 2, 0.4); blip(t, 140, 60, 0.12, 0.25);
      burst(t + 0.09, 0.02, 2600, 2, 0.22);
      for (var k = 0; k < 18; k++) burst(t + 0.2 + k / 24, 0.008, 3000, 1.6, 0.06 * (1 - k / 18));
      setTimeout(function () { S.whoosh(1.8, true); }, 250);
    },
    isOn: function () { return on; },
    set: function (v) {
      on = v; try { localStorage.setItem('akkad-sound', v ? 'on' : 'off'); } catch (e) {}
      if (out) out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.05);
      paint();
    }
  };
  window.AkkadSFX = S;

  /* ---------- the switch ---------- */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sfx-toggle';
  btn.innerHTML = '<i></i><i></i><i></i><i></i><span></span>';
  var ar = document.documentElement.lang === 'ar';
  function paint() {
    btn.classList.toggle('is-off', !on);
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('span').textContent = ar ? (on ? 'الصوت' : 'بدون صوت') : (on ? 'Sound on' : 'Sound off');
  }
  btn.addEventListener('click', function () { init(); S.set(!on); if (on) S.tap(); });
  var st = document.createElement('style');
  st.textContent = '.sfx-toggle{position:fixed;z-index:70;inset-inline-end:var(--gut,20px);bottom:calc(env(safe-area-inset-bottom,0px) + 44px);display:flex;align-items:flex-end;gap:2px;height:24px;padding:0 4px;background:none;border:0;color:#fff;cursor:pointer;opacity:.7;transition:opacity .3s}' +
    '.sfx-toggle:hover{opacity:1}.sfx-toggle i{display:block;width:2px;height:14px;background:currentColor;transform-origin:bottom;animation:sfxb .9s ease-in-out infinite alternate}' +
    '.sfx-toggle i:nth-child(2){animation-delay:-.3s}.sfx-toggle i:nth-child(3){animation-delay:-.6s}.sfx-toggle i:nth-child(4){animation-delay:-.15s}' +
    '.sfx-toggle.is-off i{animation:none;transform:scaleY(.18)}' +
    '.sfx-toggle span{margin-inline-start:10px;font:400 11px/1 Jost,Arial,sans-serif;letter-spacing:.08em;align-self:center}' +
    '[lang="ar"] .sfx-toggle span{font-family:Alexandria,Tahoma,sans-serif;letter-spacing:0;font-size:12px}' +
    '@keyframes sfxb{from{transform:scaleY(.25)}to{transform:scaleY(1)}}' +
    '@media (prefers-reduced-motion:reduce){.sfx-toggle i{animation:none}}' +
    '.marq .row{animation:none!important;will-change:transform}';
  document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(btn); paint(); });
  if (document.readyState !== 'loading') { document.body.appendChild(btn); paint(); }

  /* ---------- interface sounds ---------- */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a,button');
    if (!a || a === btn || a.closest('.track')) return;
    var h = a.getAttribute('href') || '';
    if (a.tagName === 'A' && h && h.charAt(0) !== '#' && !/^(https?:|mailto:|tel:)/.test(h) && a.target !== '_blank') S.whoosh(0.45);
    else S.tap();
  }, true);
  if (fine) document.addEventListener('pointerover', function (e) {
    var a = e.target.closest('.btn,.card,.nav a,.reel-btn,.px-play,.film a,.rowi');
    if (!a || a.contains(e.relatedTarget)) return;
    S.hover();
  });

  /* ---------- numbers: a tick for every step as they count up ---------- */
  function watchCounts() {
    [].slice.call(document.querySelectorAll('[data-count]')).forEach(function (el) {
      var to = +el.dataset.count || 1, last = el.textContent;
      new MutationObserver(function () {
        if (el.textContent === last) return; last = el.textContent;
        var v = parseFloat(last) || 0;
        S.count(0.8 + 0.6 * Math.min(1, v / to), v >= to);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ---------- brands: the rows always run, faster when you scroll, and tick as each name crosses the centre ---------- */
  function marquee() {
    var rows = [].slice.call(document.querySelectorAll('.marq .row'));
    if (!rows.length) return;
    var sec = document.querySelector('.marq'), seen = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; }).observe(sec);
    var st = rows.map(function (r, i) { return { r: r, x: 0, dir: i % 2 ? 1 : -1, half: 0, crossed: -1 }; });
    var lastY = window.scrollY, boost = 0, t0 = performance.now();
    (function loop(now) {
      var dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      var y = window.scrollY, dy = Math.abs(y - lastY); lastY = y;
      boost += (Math.min(dy * 18, 900) - boost) * 0.12;
      st.forEach(function (s, i) {
        if (!s.half) s.half = s.r.scrollWidth / 2;
        var sp = (42 + boost) * (i ? 0.82 : 1);
        s.x += s.dir * sp * dt;
        if (s.x <= -s.half) s.x += s.half; if (s.x > 0) s.x -= s.half;
        s.r.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,0,0)';
        if (seen && i === 0) {
          var mid = window.innerWidth / 2, kids = s.r.children, hit = -1;
          for (var k = 0; k < kids.length; k++) {
            var b = kids[k].getBoundingClientRect();
            if (b.left <= mid && b.right >= mid) { hit = k; break; }
          }
          if (hit !== -1 && hit !== s.crossed) { if (s.crossed !== -1) S.tick(0.7); s.crossed = hit; }
        }
      });
      requestAnimationFrame(loop);
    })(t0);
  }

  function boot() { watchCounts(); marquee(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
