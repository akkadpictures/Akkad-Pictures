(function () {
  var doc = document, root = doc.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var rtl = root.dir === 'rtl';
  var G = window.gsap, ST = window.ScrollTrigger;
  var motion = !!(G && ST) && !reduce;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  root.classList.remove('no-js');
  /* every page opens at its top (the viewer and the browser can carry the previous page's scroll over) */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  var touched = false; ['wheel','touchstart','keydown'].forEach(function (ev) { addEventListener(ev, function () { touched = true; }, { passive: true, once: true }); });
  var toTop = function () { if (!location.hash && !touched) { window.scrollTo(0, 0); if (window.lenis) window.lenis.scrollTo(0, { immediate: true, force: true }); } };
  toTop(); addEventListener('load', toTop); addEventListener('pageshow', function (e) { if (e.persisted) toTop(); });

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (motion) {
    G.registerPlugin(ST);
    if (window.Lenis && fine) {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true }); window.lenis = lenis;
      lenis.on('scroll', ST.update);
      G.ticker.add(function (t) { lenis.raf(t * 1000); });
      G.ticker.lagSmoothing(0);
    }
  }
  /* a page always opens at its top: again once smooth scroll exists, and after late layout */
  toTop(); setTimeout(toTop, 120); setTimeout(toTop, 450);

  /* ---------- header ---------- */
  var head = $('.head'), lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    if (head) {
      head.classList.toggle('is-solid', y > 40);
      head.classList.toggle('is-hidden', y > lastY && y > 400 && !root.classList.contains('menu-open'));
    }
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  /* the menu always offers a way home */
  (function () {
    var nav = $('.nav'), logo = $('.logo');
    if (!nav || !logo || $('.nav-home', nav)) return;
    var a = doc.createElement('a'); a.className = 'nav-home'; a.href = logo.getAttribute('href');
    a.textContent = root.lang === 'ar' ? 'الرئيسية' : 'Home';
    nav.insertBefore(a, nav.firstChild);
  })();
  var burger = $('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = root.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  });

  /* ---------- sharper frames from the films themselves ---------- */
  $$('img[data-yt]').forEach(function (img) {
    var probe = new Image();
    probe.onload = function () { if (probe.naturalWidth >= 640) { img.src = probe.src; img.hidden = false; } };
    probe.src = 'https://i.ytimg.com/vi/' + img.dataset.yt + '/maxresdefault.jpg';
  });

  /* ---------- video player ---------- */
  var box = $('.lightbox');
  if (box && !window.AKKAD_NO_EMBED) {
    var fr = $('.fr', box);
    doc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-video]');
      if (!b) return;
      e.preventDefault();
      fr.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.video +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Film"></iframe>';
      box.showModal(); if (lenis) lenis.stop();
    });
    box.addEventListener('close', function () { fr.innerHTML = ''; if (lenis) lenis.start(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    $('.close', box).addEventListener('click', function () { box.close(); });
  }

  /* ---------- cursor ---------- */
  var cur = $('.cursor');
  if (cur && fine && !reduce) {
    root.classList.add('has-cursor');
    var cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
    doc.addEventListener('mouseover', function (e) {
      var play = e.target.closest('[data-video]'), link = e.target.closest('a,button');
      cur.classList.toggle('is-play', !!play);
      cur.classList.toggle('is-link', !play && !!link);
    });
  }

  /* ---------- opening: the open A monogram becomes a projector beam (as in the approved prototype) ---------- */
  var intro = $('.intro'), introOn = false, HOLD = 1100, DUR = 3000;
  function beamIntro(src) {
    intro.innerHTML = ''; intro.classList.add('beam');
    var cv = doc.createElement('canvas'), bx = cv.getContext('2d');
    var ui = doc.createElement('div'); ui.className = 'gate-ui';
    var slot = doc.createElement('div'); slot.className = 'a-slot';
    var lock = doc.createElement('div'); lock.className = 'gate-logo';
    var logo = src.cloneNode(true), div = doc.createElement('span');
    div.className = 'division'; div.textContent = 'PICTURES';
    lock.appendChild(logo); lock.appendChild(div);
    ui.appendChild(slot); ui.appendChild(lock);
    intro.appendChild(cv); intro.appendChild(ui);
    var block = function (e) { if (e.cancelable) e.preventDefault(); };
    intro.addEventListener('wheel', block, { passive: false });
    intro.addEventListener('touchmove', block, { passive: false });
    if (lenis) lenis.stop();
    var t0 = performance.now(), ended = false, running = false;
    var ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    function draw(k) {
      var d = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var r = slot.getBoundingClientRect();
      var ax = (r.left + r.width / 2) * d, ay = r.top * d, fh = r.height * d, fw = r.width * d / 2;
      var h0 = Math.atan2(fw, fh), leg = Math.sqrt(fw * fw + fh * fh), lw = Math.max(1.5 * d, fh * 0.03);
      bx.globalCompositeOperation = 'source-over'; bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H);
      var u = 0, alpha = 1, h = h0, R = leg;
      if (k >= 0) {
        if (k < 0.16) alpha = 0.45 + 0.55 * Math.random();
        else { u = ease((k - 0.16) / 0.84); h = h0 + (Math.PI - h0) * u; R = leg + (Math.sqrt(W * W + H * H) * 1.25 - leg) * Math.min(1, u * 1.6); alpha = 1 - u; }
      }
      if (u > 0) {
        var cut = bx.createRadialGradient(ax, ay, 0, ax, ay, R);
        cut.addColorStop(0, 'rgba(0,0,0,1)'); cut.addColorStop(0.82, 'rgba(0,0,0,1)'); cut.addColorStop(1, 'rgba(0,0,0,0)');
        bx.globalCompositeOperation = 'destination-out'; bx.fillStyle = cut;
        bx.beginPath(); bx.moveTo(ax, ay); bx.arc(ax, ay, R, Math.PI / 2 - h, Math.PI / 2 + h); bx.closePath(); bx.fill();
        var wash = bx.createRadialGradient(ax, ay, 0, ax, ay, R);
        wash.addColorStop(0, 'rgba(255,255,255,' + (0.85 * alpha) + ')'); wash.addColorStop(1, 'rgba(200,206,216,0)');
        bx.globalCompositeOperation = 'source-over'; bx.fillStyle = wash;
        bx.beginPath(); bx.moveTo(ax, ay); bx.arc(ax, ay, R, Math.PI / 2 - h, Math.PI / 2 + h); bx.closePath(); bx.fill();
      }
      if (alpha > 0.01) {
        var gr = bx.createLinearGradient(0, ay, 0, ay + R * Math.cos(Math.min(h, Math.PI / 2)));
        gr.addColorStop(0, 'rgba(255,255,255,' + alpha + ')'); gr.addColorStop(1, 'rgba(134,140,149,' + alpha + ')');
        bx.strokeStyle = gr; bx.lineWidth = lw; bx.lineJoin = 'miter'; bx.miterLimit = 20; bx.lineCap = 'butt';
        bx.beginPath();
        bx.moveTo(ax - Math.sin(h) * R, ay + Math.cos(h) * R); bx.lineTo(ax, ay); bx.lineTo(ax + Math.sin(h) * R, ay + Math.cos(h) * R);
        bx.stroke();
      }
    }
    function end() {
      if (ended) return; ended = true;
      intro.classList.add('is-done'); intro.innerHTML = '';
      if (lenis) lenis.start();
    }
    function frame(now) {
      if (ended) return;
      var el = now - t0;
      if (el < HOLD) draw(-1);
      else {
        if (!running) { running = true; intro.classList.add('run'); }
        var k = (el - HOLD) / DUR;
        if (k >= 1) { end(); return; }
        draw(k);
      }
      requestAnimationFrame(frame);
    }
    draw(-1); requestAnimationFrame(frame);
    setTimeout(end, HOLD + DUR + 1500);
  }
  if (intro) {
    var seen = false, navEntry = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    /* review build: the opening plays on every visit to the home page */
    var heroLogo = $('.hero .mark svg');
    if (seen || reduce || !heroLogo || window.scrollY > 10) intro.classList.add('is-done');
    else { introOn = true; beamIntro(heroLogo); }
  }

  /* ---------- home: hero ---------- */
  var hero = $('.hero');
  if (hero) {
    var mark = $('.mark', hero), strokes = $$('.mark .s', hero), ticks = $$('.mark .tick', hero);
    var cuts = $$('.reel .cut', hero), ci = 0;
    if (cuts.length) {
      cuts[0].classList.add('on');
      setInterval(function () { cuts[ci].classList.remove('on'); ci = (ci + 1) % cuts.length; cuts[ci].classList.add('on'); }, 2400);
    }
    if (motion) {
      G.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });
      G.set(ticks, { opacity: 0 });
      G.set(['.hero .sub', '.hero .cue'], { opacity: 0, y: 18 });
      var tl = G.timeline({ delay: introOn ? (HOLD + DUR * 0.34) / 1000 : 0.25 });
      tl.to(strokes, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut', stagger: 0.12 })
        .to(ticks, { opacity: 1, duration: 0.4 }, '-=0.5')
        .to(['.hero .sub', '.hero .cue'], { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.15 }, '-=0.5');

      var sc = G.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      sc.to(['.hero .sub', '.hero .cue'], { opacity: 0, duration: 0.1 }, 0)
        .to(mark, { scale: 9, transformOrigin: (rtl ? '10.3% 72%' : '10.3% 72%'), ease: 'power2.in', duration: 0.5 }, 0.02)
        .to(mark, { opacity: 0, duration: 0.2 }, 0.3)
        .to('.reel', { opacity: 1, duration: 0.14 }, 0.12)
        .to('.reel', { '--ix': 0, '--iy': 0, '--ir': 0, ease: 'power2.inOut', duration: 0.5 }, 0.2)
        .to('.reel-ui', { opacity: 1, duration: 0.12 }, 0.7)
        .to({}, { duration: 0.18 });
    }
  }

  /* ---------- home: statement ---------- */
  $$('.say p[data-words]').forEach(function (p) {
    var words = p.textContent.trim().split(/\s+/);
    p.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    var spans = $$('.w', p);
    if (!motion) { spans.forEach(function (s) { s.classList.add('on'); }); return; }
    ST.create({ trigger: p, start: 'top 78%', end: 'bottom 42%', scrub: true, onUpdate: function (self) {
      var n = Math.round(self.progress * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    } });
  });

  /* ---------- home: Ads world takes each brand's colour ---------- */
  var adsWorld = $('.world--ads');
  if (adsWorld && $$('.swatches button', adsWorld).length) {
    var pills = $$('.swatches button', adsWorld), pi = -1, auto = null;
    var paint = function (i) {
      pi = i; var b = pills[i];
      adsWorld.style.background = b.dataset.c;
      adsWorld.classList.toggle('inv', b.dataset.k === '#ffffff');
      pills.forEach(function (p, j) { p.classList.toggle('on', j === i); });
    };
    pills.forEach(function (b, i) { b.addEventListener('click', function () { clearInterval(auto); paint(i); }); });
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        clearInterval(auto);
        if (en[0].isIntersecting) auto = setInterval(function () { paint((pi + 1) % pills.length); }, 1900);
      }, { threshold: 0.5 }).observe(adsWorld);
    }
  }

  /* home: the work reel scrolls sideways on its own (reel.js); the page never hijacks vertical scroll */

  /* ---------- numbers + clocks ---------- */
  $$('[data-count]').forEach(function (el) {
    var to = +el.dataset.count;
    if (!motion) { el.textContent = to; return; }
    var o = { v: 0 }; el.textContent = '0';
    G.to(o, { v: to, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: function () { el.textContent = Math.round(o.v); } });
  });
  var clocks = $$('time[data-tz]');
  function tick() {
    clocks.forEach(function (t) {
      try { t.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: t.dataset.tz }).format(new Date()); } catch (e) {}
    });
  }
  if (clocks.length) { tick(); setInterval(tick, 20000); }

  /* ---------- reveals + parallax ---------- */
  if (motion) {
    $$('[data-r]').forEach(function (el) {
      G.from(el, { y: 46, opacity: 0, duration: 1.1, ease: 'power3.out', delay: (+el.dataset.r || 0) * 0.08,
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    $$('[data-par]').forEach(function (el) {
      var k = +el.dataset.par || 10;
      G.fromTo(el, { yPercent: k }, { yPercent: -k, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.frame[data-zoom] img').forEach(function (img) {
      G.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- filters ---------- */
  $$('.chips').forEach(function (bar) {
    var items = $$(bar.dataset.for);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', bar).forEach(function (x) { x.classList.toggle('on', x === b); });
      var f = b.dataset.f;
      items.forEach(function (it) { it.hidden = !(f === 'all' || it.dataset.kind === f); });
      if (ST) ST.refresh();
    });
  });

  /* ---------- work index: image follows the cursor ---------- */
  var peek = $('.peek');
  if (peek && fine) {
    var pimg = $('img', peek), ptone = $('.tone', peek), px = 0, py = 0, qx = 0, qy = 0;
    addEventListener('mousemove', function (e) { qx = e.clientX; qy = e.clientY; }, { passive: true });
    (function loop() { px += (qx - px) * 0.12; py += (qy - py) * 0.12;
      peek.style.left = (px + 28) + 'px'; peek.style.top = (py - peek.offsetHeight / 2) + 'px'; requestAnimationFrame(loop); })();
    $$('.rowi').forEach(function (r) {
      r.addEventListener('mouseenter', function () {
        if (r.dataset.img) { pimg.src = r.dataset.img; pimg.hidden = false; ptone.hidden = true; }
        else { pimg.hidden = true; ptone.hidden = false; ptone.style.background = r.dataset.c || '#111'; ptone.style.color = r.dataset.k || '#fff'; ptone.textContent = r.dataset.t || ''; }
        peek.classList.add('on');
      });
      r.addEventListener('mouseleave', function () { peek.classList.remove('on'); });
    });
  }

  /* ---------- gallery viewer ---------- */
  var viewer = $('.viewer');
  if (viewer) {
    var vimg = $('img', viewer), vcap = $('.cap', viewer), vi = 0;
    var list = function () { return $$('.gal a').filter(function (a) { return !a.hidden; }); };
    var show = function (i) { var l = list(); vi = (i + l.length) % l.length; vimg.src = l[vi].getAttribute('href'); vcap.textContent = l[vi].dataset.cap + '  ' + (vi + 1) + ' / ' + l.length; };
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('.gal a'); if (!a) return;
      e.preventDefault(); show(list().indexOf(a)); viewer.showModal(); if (lenis) lenis.stop();
    });
    $('.prev', viewer).addEventListener('click', function () { show(vi - 1); });
    $('.next-b', viewer).addEventListener('click', function () { show(vi + 1); });
    $('.shut', viewer).addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('close', function () { if (lenis) lenis.start(); });
    viewer.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(vi + 1); if (e.key === 'ArrowLeft') show(vi - 1); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  }

  /* ---------- leave through black ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('data-video') || e.metaKey || e.ctrlKey) return;
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(h) || a.closest('.gal')) return;
    e.preventDefault(); root.classList.remove('menu-open');
    /* freeze the page where it is (no momentum scroll under the fade) and go straight away */
    if (lenis) { lenis.stop(); } root.style.overflow = 'hidden'; root.classList.add('is-leaving');
    setTimeout(function () { location.href = a.href; }, 140);
  });
  addEventListener('pageshow', function () { root.classList.remove('is-leaving'); root.style.overflow = ''; if (lenis) lenis.start(); });
  if (lenis) $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) {
    var t = $(a.getAttribute('href')); if (t) { e.preventDefault(); root.classList.remove('menu-open'); lenis.start(); lenis.scrollTo(t); } }); });
  addEventListener('load', function () { if (ST) ST.refresh(); });
})();
