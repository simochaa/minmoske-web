// assets/forside2.js – den nye toppen på forsiden (des. 2026).
// Skalerer skjermene inne i telefonen og PC-en, gir telefonen kant og knapper,
// gjør menyen lys over den mørke toppen og lar enhetene gli litt saktere enn siden (parallax).
(function () {
  var fits = [].slice.call(document.querySelectorAll('.fit'));
  function fit() { fits.forEach(function (f) { f.style.transform = 'scale(' + (f.parentElement.clientWidth / +f.dataset.w) + ')'; }); }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(document.body); else addEventListener('resize', fit);

  var p3 = document.querySelector('.p3');
  if (p3) {
    var N = 10, D = 14, h = '';
    for (var i = 1; i <= N; i++) {
      var f = i / N, c = Math.sin(Math.PI * Math.min(1, f * 0.95 + .05)), l = Math.round(16 + 20 * c);
      h += '<div class="psl" style="background:hsl(150 9% ' + l + '%);transform:translateZ(' + (-f * D).toFixed(1) + 'px)"></div>';
    }
    [[-1, 18, 5], [-1, 26, 9], [-1, 37, 9], [1, 28, 13]].forEach(function (b) {
      for (var k = 0; k < 4; k++)
        h += '<div class="pbt" style="' + (b[0] < 0 ? 'left:-4px' : 'right:-4px') + ';top:' + b[1] + '%;height:' + b[2] + '%;transform:translateZ(' + (-D * .3 - k * D * .13).toFixed(1) + 'px)"></div>';
    });
    p3.insertAdjacentHTML('afterbegin', h);
  }

  var topEl = document.querySelector('.m-top'), hx = document.querySelector('.hx'), devs = document.querySelector('.devs');
  if (!topEl || !hx) return;
  var still = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var ticking = false;
  function par() {
    ticking = false;
    var y = window.scrollY, c = Math.min(1, y / 120);
    topEl.style.setProperty('--c', c.toFixed(3));
    topEl.classList.toggle('dk', y < hx.offsetHeight - 70);
    if (still.matches || !devs || y > hx.offsetHeight) return;
    var k = Math.min(1, y / (innerHeight * .9));
    devs.style.transform = 'translate3d(0,' + (y * .18).toFixed(1) + 'px,0) scale(' + (1 - k * .05).toFixed(3) + ')';
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
  par();
})();
