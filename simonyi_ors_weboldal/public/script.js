
const menu = document.querySelector('.menu');
const links = document.querySelector('.links');

if (menu && links) {
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
}

document.querySelectorAll('.nav-dropdown-toggle').forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const dropdown = toggle.closest('.nav-dropdown');
    const open = dropdown.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

document.querySelectorAll('.price-button').forEach((button) => {
  button.addEventListener('click', () => {
    const packageField = document.querySelector('#booking-package');
    const bookingSection = document.querySelector('#idopontfoglalas');
    const dateField = document.querySelector('#booking-date');
    if (!packageField || !bookingSection || !dateField) return;

    packageField.value = button.dataset.package || '';
    packageField.dispatchEvent(new Event('change'));
    bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    packageField.focus({ preventScroll: true });
  });
});

const bookingDate = document.querySelector('#booking-date');
const bookingPackage = document.querySelector('#booking-package');
const bookingTime = document.querySelector('#booking-time');
const bookingAvailability = document.querySelector('#booking-availability');
const bookingForm = document.querySelector('.booking-form');
if (bookingDate && bookingPackage && bookingTime && bookingAvailability && bookingForm) {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayValue = today.toISOString().split('T')[0];
  const lastDate = new Date(today);
  lastDate.setDate(lastDate.getDate() + 90);
  bookingDate.min = todayValue;
  bookingDate.max = lastDate.toISOString().split('T')[0];
  let availabilityRequest = 0;
  let availabilityPending = false;

  async function loadBookingTimes() {
    const requestId = ++availabilityRequest;
    bookingTime.replaceChildren(new Option('Válassz szabad időpontot', ''));
    bookingTime.disabled = true;
    availabilityPending = false;

    if (!bookingDate.value || !bookingPackage.value) {
      bookingAvailability.textContent = 'Hétköznapokon 09:00 és 17:00 között, magyar idő szerint foglalható időpont.';
      return;
    }

    bookingAvailability.textContent = 'A szabad időpontok betöltése...';
    availabilityPending = true;
    try {
      const query = new URLSearchParams({ date: bookingDate.value, package: bookingPackage.value });
      const response = await fetch(`/api/availability?${query}`, {
        headers: { Accept: 'application/json' }
      });
      const result = await response.json();
      if (requestId !== availabilityRequest) return;
      if (!response.ok) throw new Error(result.error || 'Az időpontok nem tölthetők be.');
      if (!result || !Array.isArray(result.times)) {
        throw new Error('Az időpontfoglaló érvénytelen választ adott.');
      }

      bookingTime.disabled = false;
      if (result.times.length === 0) {
        bookingAvailability.textContent = 'Erre a napra nincs szabad időpont. Kérjük, válassz másik dátumot.';
        return;
      }

      const booked = Array.isArray(result.booked) ? result.booked : [];
      const rows = [...result.times.map((time) => ({ time, free: true })), ...booked.map((time) => ({ time, free: false }))]
        .sort((a, b) => a.time.localeCompare(b.time));
      rows.forEach(({ time, free }) => {
        const option = new Option(free ? time : `${time} – foglalt`, free ? time : '');
        option.disabled = !free;
        bookingTime.add(option);
      });
      bookingAvailability.textContent = `Elérhető időpontok (${result.duration} perces egyeztetés):`;
    } catch (error) {
      if (requestId !== availabilityRequest) return;
      bookingTime.replaceChildren(new Option('Nem sikerült betölteni az időpontokat', ''));
      bookingTime.disabled = true;
      bookingAvailability.textContent = error instanceof TypeError
        ? 'Az időpontfoglaló szerver nem érhető el. Próbáld újra később.'
        : error.message || 'Az időpontok jelenleg nem tölthetők be.';
    } finally {
      if (requestId === availabilityRequest) availabilityPending = false;
    }
  }

  bookingDate.addEventListener('change', loadBookingTimes);
  // Ha közben más foglalt, a lap újra előtérbe kerülésekor frissül a lista (kiválasztott idő nélkül)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && bookingDate.value && bookingPackage.value && !bookingTime.value) loadBookingTimes();
  });
  bookingPackage.addEventListener('change', loadBookingTimes);
  bookingForm.addEventListener('submit', (event) => {
    if (availabilityPending) {
      event.preventDefault();
      bookingAvailability.textContent = 'Várd meg, amíg betöltődnek a szabad időpontok.';
    }
  });
}

// Görgetéskor megjelenő szövegek (csökkentett mozgásnál kikapcsolva)
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sel = 'main h1, main h2, main h3, main p, main li, main dt, main dd, main label, main .btn, main .text-link';
  const items = [...document.querySelectorAll(sel)].filter((el) => !el.closest('.nav, .topbar, form button, .admin-panel, .strip-track'));
  if (!items.length) return;
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px 0px 0px' });
  items.forEach((el) => {
    if (el.closest('.reveal') && el.closest('.reveal') !== el) return;
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty('--d', Math.min(sib, 5) * 70 + 'ms');
    el.classList.add('reveal');
    io.observe(el);
  });
})();

// Szolgáltatások: lapozás nyilakkal, görgetéssel vagy billentyűvel
(function () {
  const track = document.querySelector('.services');
  const nav = document.querySelector('.carousel-nav');
  if (!track || !nav) return;
  const prev = nav.querySelector('[data-dir="-1"]');
  const next = nav.querySelector('[data-dir="1"]');
  const count = nav.querySelector('.carousel-count');
  const cards = [...track.querySelectorAll('.service')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  function update() {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
    nav.hidden = max <= 0;
    const idx = Math.min(cards.length, Math.round(track.scrollLeft / step()) + 1);
    count.textContent = idx + ' / ' + cards.length;
  }
  [prev, next].forEach((b) => b.addEventListener('click', () => {
    track.scrollBy({ left: Number(b.dataset.dir) * step(), behavior: reduce ? 'auto' : 'smooth' });
  }));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  window.addEventListener('resize', update);
  update();
})();

// Lemondás: azonosító előtöltése a levélben kapott linkből, foglalási azonosító megjelenítése a visszaigazoló oldalon
(function () {
  const params = new URLSearchParams(location.search);
  const cancelId = document.querySelector('#cancel-id');
  const fromLink = params.get('lemondas');
  if (cancelId && fromLink && /^[0-9a-fA-F]{8}$/.test(fromLink)) cancelId.value = fromLink.toUpperCase();
  const idBox = document.querySelector('#booking-id-box');
  const id = params.get('id');
  if (idBox && id && /^[0-9A-F]{8}$/.test(id)) {
    idBox.querySelector('strong').textContent = id;
    idBox.hidden = false;
  }
})();

// "Három lépés az ajánlatig": a lépések egymás után, a vonalak rajzolódásával jelennek meg
(function () {
  const paths = document.querySelectorAll('.path');
  if (!paths.length) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.3 });
  paths.forEach((path) => { path.classList.add('anim'); io.observe(path); });
})();

/* Lapozható minta-oldal kártyák */
(function () {
  document.querySelectorAll('[data-slider]').forEach(function (box) {
    var track = box.querySelector('.work-slides');
    var n = track.children.length, i = 0, timer = null, x0 = null;
    var dots = box.querySelectorAll('.ws-dots i');
    function go(k) {
      i = (k + n) % n;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
    }
    var paused = false, visible = true, idx = Array.prototype.indexOf.call(document.querySelectorAll('[data-slider]'), box);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function stop() { clearInterval(timer); timer = null; }
    function start() {
      if (timer || reduce || paused || !visible) return;
      timer = setInterval(function () { go(i + 1); }, 3200 + idx * 500);
    }
    function pause() { paused = true; stop(); }
    function resume() { paused = false; start(); }
    box.querySelector('.ws-prev').addEventListener('click', function () { go(i - 1); });
    box.querySelector('.ws-next').addEventListener('click', function () { go(i + 1); });
    box.addEventListener('mouseenter', pause);
    box.addEventListener('mouseleave', resume);
    box.addEventListener('focusin', pause);
    box.addEventListener('focusout', resume);
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; pause(); }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 !== null) {
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
      }
      setTimeout(resume, 4000);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(box);
    }
    go(0);
    start();
  });
})();

/* Projekt-bemutató: fülek, telefonos nézet és automatikus váltás */
(function () {
  var root = document.querySelector('[data-pshow]');
  if (!root) return;
  var slides = root.querySelectorAll('.pshow-slide');
  var phones = root.querySelectorAll('.pshow-phone .pp');
  var tabs = root.querySelectorAll('.pshow-tab');
  var caps = root.querySelectorAll('.pshow-cap');
  var url = root.querySelector('.pshow-url b');
  var cur = 0, shot = 0, ticks = 0, timer = null, held = false, manual = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paintShot() {
    slides[cur].querySelectorAll('img').forEach(function (im, j) { im.classList.toggle('on', j === shot); });
    var pi = phones[cur].querySelectorAll('img');
    pi.forEach(function (im, j) { im.classList.toggle('on', j === shot % pi.length); });
  }
  function show(k) {
    cur = k; shot = 0; ticks = 0;
    slides.forEach(function (s, j) { s.classList.add('js-ready'); s.classList.toggle('on', j === k); });
    phones.forEach(function (s, j) { s.classList.add('js-ready'); s.classList.toggle('on', j === k); });
    tabs.forEach(function (t, j) { t.classList.toggle('on', j === k); t.setAttribute('aria-selected', String(j === k)); });
    caps.forEach(function (c, j) { c.classList.toggle('on', j === k); });
    url.textContent = 'orsdigital.hu/projects/' + slides[k].dataset.slug;
    paintShot();
  }
  function tick() {
    if (held) return;
    ticks++;
    if (ticks >= 3 && !manual) { show((cur + 1) % slides.length); return; }
    var n = slides[cur].querySelectorAll('img').length; shot = (shot + 1) % n; paintShot();
  }
  function start() { if (!timer && !reduce) timer = setInterval(tick, 2600); }
  tabs.forEach(function (t, j) { t.addEventListener('click', function () { manual = true; show(j); }); });
  var stage = root.querySelector('.pshow-stage');
  stage.addEventListener('mouseenter', function () { held = true; });
  stage.addEventListener('mouseleave', function () { held = false; });
  stage.addEventListener('touchstart', function () { held = true; setTimeout(function () { held = false; }, 6000); }, { passive: true });
  show(0); start();
})();

/* Gördülő sáv: a kártyák annyiszor ismétlődnek, hogy a sáv minden képernyőszélességen megszakítás nélkül fusson */
(function () {
  var strip = document.querySelector('[data-strip]');
  if (!strip) return;
  var track = strip.querySelector('.strip-track');
  var originals = Array.prototype.slice.call(track.children);
  var SPEED = 50; // px / másodperc
  function build() {
    Array.prototype.slice.call(track.querySelectorAll('[data-clone]')).forEach(function (n) { n.remove(); });
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    var first = originals[0].getBoundingClientRect();
    var last = originals[originals.length - 1].getBoundingClientRect();
    var loop = last.right - first.left + gap;
    if (!(loop > 0)) return;
    var sets = Math.ceil(strip.clientWidth / loop) + 1;
    for (var i = 1; i < sets; i++) {
      originals.forEach(function (li) {
        var c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.setAttribute('data-clone', '');
        c.querySelectorAll('a').forEach(function (a) { a.setAttribute('tabindex', '-1'); });
        track.appendChild(c);
      });
    }
    track.style.setProperty('--strip-shift', loop + 'px');
    track.style.animationDuration = (loop / SPEED) + 's';
  }
  build();
  var timer;
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(build, 200); });
})();

/* Forgatható kártyák: kattintásra / érintésre / Enterre is fordulnak */
document.querySelectorAll('.flip').forEach(function (b) {
  b.addEventListener('click', function () {
    var on = b.classList.toggle('flipped');
    b.setAttribute('aria-pressed', String(on));
  });
});

/* Futó szalagcím: a szavakat megkettőzi, hogy végtelenül gördüljön */
(function () {
  var t = document.querySelector('[data-ticker] .ticker-track');
  if (!t) return;
  var items = t.innerHTML;
  t.innerHTML = items + items;
})();
