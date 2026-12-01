/* ORS Digital – WEBUILD megjelenés: nyitó karusszel és "vissza a tetejére" gomb. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hero = document.querySelector('[data-wb-carousel]');
  if (hero) {
    var slides = hero.querySelectorAll('.wb-slide');
    var cur = 0, timer = null;
    function go(n) {
      slides[cur].classList.remove('active');
      slides[cur].setAttribute('aria-hidden', 'true');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('active');
      slides[cur].removeAttribute('aria-hidden');
    }
    function start() { if (!timer && !reduce && slides.length > 1) timer = setInterval(function () { go(cur + 1); }, 6000); }
    function stop() { clearInterval(timer); timer = null; }
    var prev = hero.querySelector('.wb-ctrl.prev'), next = hero.querySelector('.wb-ctrl.next');
    if (prev) prev.addEventListener('click', function () { stop(); go(cur - 1); start(); });
    if (next) next.addEventListener('click', function () { stop(); go(cur + 1); start(); });
    hero.addEventListener('focusin', stop);
    hero.addEventListener('focusout', start);
    start();
  }

  var top = document.querySelector('.wb-back-to-top');
  if (top) {
    var onScroll = function () { top.classList.toggle('show', window.scrollY > 300); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    top.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();

/* Felső elérhetőségi sáv: a menüsor közvetlenül alatta ragad, görgetéskor a sáv összehúzódik. */
(function () {
  var info = document.querySelector('.wb-topinfo');
  if (!info) return;
  function setH() { document.documentElement.style.setProperty('--wb-topinfo-h', info.offsetHeight + 'px'); }
  function onScroll() { info.classList.toggle('is-stuck', window.scrollY > 40); }
  setH(); onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setH);
  if ('ResizeObserver' in window) new ResizeObserver(setH).observe(info);
})();
