/* Hover moments.
   [data-cycle] frames run through the project's frames while the pointer is on them, like a flip through the edit.
   On touch screens they run once when they scroll into view. */
(function () {
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st = document.createElement('style');
  st.textContent = '.cyc{position:relative;overflow:hidden}.cyc .cyc-b{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .28s ease;pointer-events:none}' +
    '.cyc.on .cyc-b.show{opacity:1}.cyc .cyc-n{position:absolute;inset-inline-end:12px;bottom:10px;z-index:3;font:400 11px/1 Jost,Arial,sans-serif;letter-spacing:.12em;color:#fff;opacity:0;transition:opacity .3s;direction:ltr;text-shadow:0 1px 6px rgba(0,0,0,.6)}' +
    '.cyc.on .cyc-n{opacity:.9}';
  document.head.appendChild(st);
  [].slice.call(document.querySelectorAll('[data-cycle]')).forEach(function (fr) {
    var list = fr.getAttribute('data-cycle').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (list.length < 2) return;
    var img = fr.querySelector('img'); if (!img) return;
    fr.classList.add('cyc');
    var b = document.createElement('img'); b.className = 'cyc-b'; b.alt = ''; b.decoding = 'async';
    var n = document.createElement('span'); n.className = 'cyc-n';
    fr.appendChild(b); fr.appendChild(n);
    list.forEach(function (u) { var p = new Image(); p.src = u; });
    var i = 0, timer = null;
    function show(k) {
      i = k % list.length;
      b.src = list[i]; b.classList.toggle('show', i !== 0);
      n.textContent = (i + 1) + ' / ' + list.length;
      if (i !== 0 && window.AkkadSFX) window.AkkadSFX.tick(1.1);
    }
    function start(once) {
      if (timer) return;
      fr.classList.add('on'); show(1);
      var steps = 1;
      timer = setInterval(function () {
        steps++;
        if (once && steps > list.length) { stop(); return; }
        show(i + 1);
      }, reduce ? 1400 : 620);
    }
    function stop() { clearInterval(timer); timer = null; fr.classList.remove('on'); b.classList.remove('show'); i = 0; }
    if (fine) { fr.addEventListener('mouseenter', function () { start(false); }); fr.addEventListener('mouseleave', stop); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(true); else stop(); }, { threshold: 0.6 }).observe(fr);
    }
  });
})();
