/* Star dust from the brand book's own texture (the Films poster stars), never drawn by code.
   Two layers at different scales drift slowly for depth; a soft glow pass breathes very gently.
   data-motes="gold" tints it to the Akkad Films golds. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/js\/stars\.js.*$/, 'img/') : 'assets/img/';
  var css = document.createElement('style');
  css.textContent =
    '.dustsky{overflow:hidden;background:#000;pointer-events:none}' +
    '.dustsky i{position:absolute;top:-6%;bottom:-6%;left:0;right:-1900px;background-repeat:repeat;will-change:transform}' +
    '.dustsky .l1{background-size:1800px auto;opacity:.62;animation:dsk1 300s linear infinite}' +
    '.dustsky .l2{background-size:1100px auto;opacity:.32;background-position:400px 230px;animation:dsk2 420s linear infinite}' +
    '.dustsky .l3{background-size:760px auto;opacity:.22;animation:dsk3 70s linear infinite,dskf 2.4s steps(6) infinite}' +
    '.dustsky .gl{background-size:1800px auto;opacity:.32;animation:dsk1 300s linear infinite,dskg 5s ease-in-out infinite alternate}' +
    '@keyframes dsk1{to{transform:translate3d(-1800px,0,0)}}' +
    '@keyframes dsk2{to{transform:translate3d(-1100px,0,0)}}' +
    '@keyframes dsk3{from{transform:translate3d(0,0,0)}to{transform:translate3d(-760px,-139px,0)}}' +
    '@keyframes dskf{0%{opacity:.22}20%{opacity:.14}40%{opacity:.26}60%{opacity:.17}80%{opacity:.24}100%{opacity:.2}}' +
    '@keyframes dskg{from{opacity:.2}to{opacity:.38}}' +
    '@media (prefers-reduced-motion:reduce){.dustsky i{animation:none}}';
  document.head.appendChild(css);

  [].slice.call(document.querySelectorAll('canvas[data-sky]')).forEach(function (cv) {
    var gold = cv.dataset.motes === 'gold';
    if (gold && window.AkkadDust) { cv.classList.add('dustcanvas'); cv.style.background = cv.classList.contains('px-sky') ? 'none' : '#000'; window.AkkadDust(cv, { density: +(cv.dataset.density || 1) }); return; }
    var sky = document.createElement('div');
    sky.className = (cv.className ? cv.className + ' ' : '') + 'dustsky';
    sky.setAttribute('aria-hidden', 'true');
    if (cv.getAttribute('style')) sky.setAttribute('style', cv.getAttribute('style'));
    var tex = base + (gold ? 'stars-gold-soft.webp' : 'stars.webp'), fine = base + (gold ? 'stars-gold.webp' : 'stars.webp');
    var l1 = document.createElement('i'); l1.className = 'l1'; l1.style.backgroundImage = 'url("' + tex + '")';
    var l2 = document.createElement('i'); l2.className = 'l2'; l2.style.backgroundImage = 'url("' + tex + '")';
    var l3 = document.createElement('i'); l3.className = 'l3'; l3.style.backgroundImage = 'url("' + fine + '")';
    sky.appendChild(l2); sky.appendChild(l1); sky.appendChild(l3);
    if (gold) {
      var gl = document.createElement('i'); gl.className = 'gl'; gl.style.backgroundImage = 'url("' + base + 'stars-gold-glow.webp")';
      sky.appendChild(gl);
    }
    var pos = getComputedStyle(cv).position;
    if (pos === 'static') sky.style.position = 'absolute', sky.style.inset = '0';
    cv.parentNode.replaceChild(sky, cv);
  });
})();
