/* Akkad Films: the poster wall opens a film sheet (poster, credits line, synopsis, stills) instead of leaving the page. */
(function () {
  var dlg = document.querySelector('.fsheet');
  if (!dlg) return;
  dlg.setAttribute('data-lenis-prevent', '');
  var ar = document.documentElement.lang === 'ar';
  var $ = function (s) { return dlg.querySelector(s); };
  var lenis = function (on) { try { var l = window.lenis && window.lenis.instance; } catch (e) {} };
  function sfx(n) { if (window.AkkadSFX && window.AkkadSFX[n]) window.AkkadSFX[n](); }
  function open(d) {
    $('.fs-poster').innerHTML = d.poster ? '<img src="' + d.poster + '" alt="">' : '<span class="pf-card"><b>' + d.t + '</b><i>' + (ar ? 'فيلم لزيد عقاد' : 'A film by Zaid Akkad') + '</i></span>';
    $('.fs-meta').textContent = d.y + '  ·  ' + d.g;
    $('.fs-t').textContent = d.t;
    $('.fs-p').textContent = d.p;
    var links = '';
    if (d.imdb) links += '<a class="btn" href="' + d.imdb + '" target="_blank" rel="noopener"><span class="disc"><svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 5.4h7.6L5.9 2.7l.8-.8L10.8 6 6.7 10.1l-.8-.8 2.7-2.7H1z"/></svg></span><span>IMDb</span></a>';
    if (d.page) links += '<a class="btn" href="' + d.page + '"><span class="disc"><svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 5.4h7.6L5.9 2.7l.8-.8L10.8 6 6.7 10.1l-.8-.8 2.7-2.7H1z"/></svg></span><span>' + (ar ? 'صفحة الفيلم' : 'Film page') + '</span></a>';
    $('.fs-links').innerHTML = links;
    $('.fs-stills').innerHTML = (d.s || []).map(function (u, i) { return '<button type="button" class="fs-st" style="--i:' + i + '"><img src="' + u + '" alt="" loading="lazy"></button>'; }).join('');
    dlg.classList.remove('zoom');
    dlg.showModal();
    requestAnimationFrame(function () { dlg.classList.add('in'); });
    document.documentElement.classList.add('sheet-open');
    sfx('shutter');
  }
  function close() {
    dlg.classList.remove('in');
    setTimeout(function () { if (dlg.open) dlg.close(); }, 380);
    document.documentElement.classList.remove('sheet-open');
    sfx('whoosh');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-film]');
    if (!b || (b.classList.contains('os-card') && !b.classList.contains('is-on'))) return;
    e.preventDefault(); e.stopPropagation();
    try { open(JSON.parse(b.getAttribute('data-film'))); } catch (err) {}
  }, true);
  $('.fs-x').addEventListener('click', close);
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { close(); return; }
    var st = e.target.closest('.fs-st');
    if (st) {
      var big = $('.fs-big');
      if (!big) { big = document.createElement('div'); big.className = 'fs-big'; dlg.querySelector('.fs-in').appendChild(big); big.addEventListener('click', function () { dlg.classList.remove('zoom'); }); }
      big.innerHTML = '<img src="' + st.querySelector('img').src + '" alt="">';
      dlg.classList.add('zoom');
      if (window.AkkadSFX) window.AkkadSFX.tick(1.1);
    }
  });
  /* posters lean toward the pointer, like a lit frame in a lobby */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    [].slice.call(document.querySelectorAll('.pf')).forEach(function (p) {
      if (p.closest('.oscar') || document.querySelector('.pf-grid')) return;
      var f = p.querySelector('.pf-frame');
      p.addEventListener('pointermove', function (e) {
        var r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        f.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg) translateY(-6px)';
        f.style.setProperty('--sx', (x * 100 + 50).toFixed(1) + '%'); f.style.setProperty('--sy', (y * 100 + 50).toFixed(1) + '%');
      });
      p.addEventListener('pointerleave', function () { f.style.transform = ''; });
    });
  }
})();

/* The stage: one film at a time under the spotlight, the others waiting in the wings.
   Arrows, keys, swipe or drag move the reel; the centre poster opens the film sheet. */
(function () {
  var grid = document.querySelector('.pf-grid');
  if (!grid) return;
  var ar = document.documentElement.lang === 'ar', rtl = document.documentElement.dir === 'rtl';
  var cards = [].slice.call(grid.querySelectorAll('.pf'));
  var n = cards.length, cur = 0;
  var data = cards.map(function (c) { try { return JSON.parse(c.getAttribute('data-film')); } catch (e) { return {}; } });
  var arrow = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 5.4h7.6L5.9 2.7l.8-.8L10.8 6 6.7 10.1l-.8-.8 2.7-2.7H1z"/></svg>';
  var stage = document.createElement('div');
  stage.className = 'oscar';
  stage.setAttribute('data-lenis-prevent-horizontal', '');
  stage.innerHTML =
    '<div class="os-bg"><i></i><i></i></div><div class="os-beam" aria-hidden="true"></div>' +
    '<div class="os-track" tabindex="0" role="listbox" aria-label="' + (ar ? 'الأفلام' : 'Films') + '"></div>' +
    '<div class="os-floor" aria-hidden="true"></div>' +
    '<div class="os-info" aria-live="polite"><span class="os-n"></span><span class="os-meta"></span><h3 class="os-t"></h3>' +
    '<button type="button" class="btn os-open"><span class="disc">' + arrow + '</span><span>' + (ar ? 'افتح الفيلم' : 'Open the film') + '</span></button></div>' +
    '<button type="button" class="os-arrow os-prev" aria-label="' + (ar ? 'السابق' : 'Previous') + '">' + arrow + '</button>' +
    '<button type="button" class="os-arrow os-next" aria-label="' + (ar ? 'التالي' : 'Next') + '">' + arrow + '</button>' +
    '<div class="os-ticks" aria-hidden="true"></div>';
  grid.parentNode.replaceChild(stage, grid);
  var track = stage.querySelector('.os-track'), bgs = stage.querySelectorAll('.os-bg i'), ticks = stage.querySelector('.os-ticks');
  cards.forEach(function (c, i) {
    c.classList.add('os-card'); c.setAttribute('role', 'option');
    c.addEventListener('click', function (e) {
      if (i !== cur) { e.preventDefault(); e.stopImmediatePropagation(); go(i); }
    }, true);
    track.appendChild(c);
    var t = document.createElement('i'); t.addEventListener('click', function () { go(i); }); ticks.appendChild(t);
  });
  var bgFlip = 0, tiltX = 0, tiltY = 0;
  function layout() {
    var w = cards[0].offsetWidth || 300, sp = w * 0.7;
    cards.forEach(function (c, i) {
      var d = i - cur, a = Math.abs(d), s = rtl ? -1 : 1;
      var x = d === 0 ? 0 : s * (Math.sign(d) * (w * 0.86 + (a - 1) * w * 0.42));
      var sc = d === 0 ? 1 : Math.max(0.55, 0.86 - (a - 1) * 0.08);
      var ry = d === 0 ? tiltY : s * -Math.sign(d) * 48;
      c.style.transform = 'translate3d(calc(-50% + ' + x.toFixed(1) + 'px),-50%,' + (d === 0 ? 60 : -260 - a * 120) + 'px) rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + (d === 0 ? tiltX : 0).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      c.style.opacity = a > 3 ? 0 : (d === 0 ? 1 : (0.78 - (a - 1) * 0.2).toFixed(2));
      c.style.zIndex = 50 - a;
      c.style.filter = d === 0 ? 'none' : 'blur(' + (2 + a * 1.6).toFixed(1) + 'px) brightness(' + (0.62 - a * 0.08).toFixed(2) + ') saturate(.7)';
      c.style.pointerEvents = a > 3 ? 'none' : '';
      c.classList.toggle('is-on', d === 0);
      c.setAttribute('aria-selected', String(d === 0));
      c.tabIndex = d === 0 ? 0 : -1;
    });
    [].slice.call(ticks.children).forEach(function (t, i) { t.classList.toggle('on', i === cur); });
  }
  function info() {
    var d = data[cur], el = stage.querySelector('.os-info');
    el.classList.remove('in'); void el.offsetWidth;
    stage.querySelector('.os-n').textContent = (cur + 1 < 10 ? '0' : '') + (cur + 1) + ' / ' + (n < 10 ? '0' : '') + n;
    stage.querySelector('.os-meta').textContent = d.y + '  ·  ' + d.g;
    stage.querySelector('.os-t').textContent = d.t;
    el.classList.add('in');
    var bg = (d.s && d.s[0]) || d.poster;
    bgFlip = 1 - bgFlip;
    bgs[bgFlip].style.backgroundImage = bg ? 'url("' + bg + '")' : 'none';
    bgs[bgFlip].classList.add('on'); bgs[1 - bgFlip].classList.remove('on');
  }
  var busy = 0;
  function go(i, quiet) {
    i = (i + n) % n;
    if (i === cur && !quiet) return;
    var dir = i > cur ? 1 : -1;
    cur = i; layout(); info();
    if (!quiet && window.AkkadSFX) { window.AkkadSFX.slide(dir); window.AkkadSFX.reveal(); }
    if (!quiet) document.dispatchEvent(new CustomEvent('akkad:slide', { detail: (rtl ? 1 : -1) * dir }));
  }
  stage.querySelector('.os-prev').addEventListener('click', function () { go(cur - 1); });
  stage.querySelector('.os-next').addEventListener('click', function () { go(cur + 1); });
  stage.querySelector('.os-open').addEventListener('click', function () { cards[cur].click(); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + (rtl ? -1 : 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (rtl ? 1 : -1)); }
    if (e.key === 'Enter') { e.preventDefault(); cards[cur].click(); }
  });
  /* swipe / drag */
  var sx = null, moved = false;
  stage.addEventListener('pointerdown', function (e) { if (e.target.closest('.os-arrow,.os-open')) return; sx = e.clientX; moved = false; });
  window.addEventListener('pointermove', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 8) moved = true; });
  window.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) { var step = dx < 0 ? 1 : -1; go(cur + (rtl ? -step : step)); }
  });
  track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  /* trackpad sideways gesture: one film per gesture */
  var wl = 0, wt = 0;
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    var now = Date.now(); if (now - wt < 420) return;
    wl += e.deltaX; if (Math.abs(wl) > 30) { go(cur + (wl > 0 ? 1 : -1) * (rtl ? -1 : 1)); wl = 0; wt = now; }
  }, { passive: false });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var anchor = null, lastGo = 0, STEP = 230;
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || sx !== null) return;
      var r = stage.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width - 0.5, fy = (e.clientY - r.top) / r.height - 0.5;
      tiltY = fx * 10; tiltX = -fy * 6;
      var on = cards[cur]; if (on) on.style.transform = on.style.transform.replace(/rotateY\([^)]*\) rotateX\([^)]*\)/, 'rotateY(' + tiltY.toFixed(2) + 'deg) rotateX(' + tiltX.toFixed(2) + 'deg)');
      if (anchor === null) { anchor = e.clientX; return; }
      var dx = e.clientX - anchor, now = Date.now();
      if (Math.abs(dx) >= STEP && now - lastGo > 900) {
        var step = dx > 0 ? 1 : -1;
        go(cur + (rtl ? -step : step)); anchor = e.clientX; lastGo = now;
      }
      if (Math.sign(dx) !== Math.sign(e.movementX || dx) && Math.abs(dx) > 20) anchor = e.clientX - Math.sign(dx) * 10;
    });
    stage.addEventListener('pointerleave', function () { anchor = null; tiltX = tiltY = 0; layout(); });
  }
  window.addEventListener('resize', layout);
  go(0, true); layout();
  stage.classList.add('ready');
})();

/* Gold dust in the spotlight (shared dust field, gathered into the beam) */
(function () {
  var stage = document.querySelector('.oscar');
  if (!stage || !window.AkkadDust) return;
  var cv = document.createElement('canvas'); cv.className = 'os-dust'; cv.setAttribute('aria-hidden', 'true');
  stage.insertBefore(cv, stage.querySelector('.os-track'));
  var d = window.AkkadDust(cv, { density: 1.6, beam: true });
  document.addEventListener('akkad:slide', function (e) { d.gust((e.detail || 1) * 160); });
})();
