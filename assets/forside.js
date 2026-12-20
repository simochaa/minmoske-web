// Forsiden: meny på mobil, skygge under toppen når man har rullet, og at delene glir inn når de kommer til syne.
(function () {
  var top = document.querySelector('.m-top');
  function onScroll() { if (top) top.classList.toggle('m-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var sheet = document.getElementById('m-meny');
  var open = document.querySelector('.m-menu-btn');
  var close = document.querySelector('.m-sheet-close');
  function set(on) {
    if (!sheet || !open) return;
    sheet.classList.toggle('open', on);
    open.setAttribute('aria-expanded', on ? 'true' : 'false');
    sheet.setAttribute('aria-hidden', on ? 'false' : 'true');
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on && close) close.focus(); else if (!on) open.focus();
  }
  if (open) open.addEventListener('click', function () { set(true); });
  if (close) close.addEventListener('click', function () { set(false); });
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet && sheet.classList.contains('open')) set(false); });

  var els = document.querySelectorAll('.m-in');
  if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('m-seen'); }); return; }
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('m-seen'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (el) { io.observe(el); });
})();
