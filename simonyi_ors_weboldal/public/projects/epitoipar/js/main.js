// Pillér Építő – frontend logika
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const huf = (n) => new Intl.NumberFormat('hu-HU').format(n) + ' Ft';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Mintaadatok (a teljes verzióban a Node.js API szolgáltatja őket)
const SERVICES = [
  {
    "id": "csaladi_haz",
    "icon": "bi-house-door",
    "title": "Családi ház építése",
    "text": "Kulcsrakész házak az alapozástól a beköltözésig, fix határidővel."
  },
  {
    "id": "felujitas",
    "icon": "bi-hammer",
    "title": "Teljes felújítás",
    "text": "Lakások és házak korszerűsítése – gépészettől a festésig."
  },
  {
    "id": "tetoter",
    "icon": "bi-triangle",
    "title": "Tetőtér-beépítés",
    "text": "Új lakótér a ház tetején, hőszigeteléssel és tetőablakokkal."
  },
  {
    "id": "homlokzat",
    "icon": "bi-bricks",
    "title": "Homlokzat & szigetelés",
    "text": "Energiatakarékos hőszigetelés és modern homlokzatburkolat."
  },
  {
    "id": "burkolas",
    "icon": "bi-grid-3x3",
    "title": "Burkolás",
    "text": "Precíz hideg- és melegburkolás fürdőbe, konyhába, teraszra."
  },
  {
    "id": "tervezes",
    "icon": "bi-rulers",
    "title": "Tervezés & engedélyek",
    "text": "Tervezői hátterünkkel az engedélyeztetést is levesszük a válladról."
  }
];
const PROJECTS = [
  {
    "id": 1,
    "category": "uj",
    "title": "Modern családi ház",
    "place": "Győr",
    "year": 2025,
    "image": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=70"
  },
  {
    "id": 2,
    "category": "felujitas",
    "title": "Belvárosi lakásfelújítás",
    "place": "Budapest",
    "year": 2025,
    "image": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=70"
  },
  {
    "id": 3,
    "category": "uj",
    "title": "Kétszintes villa",
    "place": "Mosonmagyaróvár",
    "year": 2024,
    "image": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=70"
  },
  {
    "id": 4,
    "category": "ipari",
    "title": "Raktárcsarnok",
    "place": "Tatabánya",
    "year": 2024,
    "image": "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=70"
  },
  {
    "id": 5,
    "category": "felujitas",
    "title": "Homlokzat-korszerűsítés",
    "place": "Sopron",
    "year": 2024,
    "image": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=70"
  },
  {
    "id": 6,
    "category": "ipari",
    "title": "Irodaház szerkezetépítés",
    "place": "Székesfehérvár",
    "year": 2023,
    "image": "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=70"
  }
];
const RATES = {
  csaladi_haz: { label: 'Családi ház építése', min: 520000, max: 680000 },
  felujitas:   { label: 'Teljes felújítás',     min: 160000, max: 260000 },
  tetoter:     { label: 'Tetőtér-beépítés',     min: 230000, max: 330000 },
  burkolas:    { label: 'Burkolás',             min: 18000,  max: 32000 },
  homlokzat:   { label: 'Homlokzati hőszigetelés', min: 22000, max: 34000 }
};
const QUALITY = { alap: 0.9, standard: 1, premium: 1.3 };

const CATEGORY_LABELS = { uj: 'Új építés', felujitas: 'Felújítás', ipari: 'Ipari' };

// ---- Navbar árnyék + "vissza a tetejére" gomb ----
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  $('#mainNav').classList.toggle('scrolled', y > 40);
  $('.to-top').classList.toggle('show', y > 600);
});

// Mobil menü bezárása kattintás után
$$('#navMenu .nav-link, #navMenu .btn').forEach((link) =>
  link.addEventListener('click', () => {
    const menu = $('#navMenu');
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  })
);

// ---- Megjelenési animáció görgetéskor ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
const observeReveal = (root = document) => $$('.reveal:not(.visible)', root).forEach((el) => revealObserver.observe(el));
observeReveal();

// ---- Számláló animáció ----
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = Number(el.dataset.target);
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / 1600, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.6 });
$$('.counter').forEach((c) => counterObserver.observe(c));

// ---- Szolgáltatások betöltése ----
async function loadServices() {
  try {
    const services = SERVICES;
    $('#servicesGrid').innerHTML = services.map((s) => `
      <div class="col-md-6 col-lg-4 reveal">
        <div class="service-card">
          <div class="icon"><i class="bi ${esc(s.icon)}"></i></div>
          <h4>${esc(s.title)}</h4>
          <p>${esc(s.text)}</p>
        </div>
      </div>`).join('');
    $('#service').insertAdjacentHTML('beforeend',
      services.map((s) => `<option value="${esc(s.title)}">${esc(s.title)}</option>`).join(''));
    observeReveal($('#servicesGrid'));
  } catch {
    $('#servicesGrid').innerHTML = '<p class="text-muted">A szolgáltatások most nem tölthetők be.</p>';
  }
}

// ---- Referenciák betöltése + szűrés ----
async function loadProjects(category = 'all') {
  const grid = $('#projectsGrid');
  try {
    const projects = category === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === category);
    grid.innerHTML = projects.map((p, i) => `
      <div class="col-md-6 col-lg-4">
        <div class="project-card" style="animation-delay:${i * 80}ms">
          <img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" onerror="this.style.visibility='hidden'">
          <span class="project-tag">${esc(CATEGORY_LABELS[p.category] || p.category)}</span>
          <div class="project-info">
            <h5>${esc(p.title)}</h5>
            <small><i class="bi bi-geo-alt"></i> ${esc(p.place)} · ${esc(p.year)}</small>
          </div>
        </div>
      </div>`).join('') || '<p class="text-muted">Nincs találat.</p>';
  } catch {
    grid.innerHTML = '<p class="text-muted">A referenciák most nem tölthetők be.</p>';
  }
}

$$('.filter-btn').forEach((btn) =>
  btn.addEventListener('click', () => {
    $$('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    loadProjects(btn.dataset.filter);
  })
);

// ---- Költségkalkulátor (backend számol) ----
const estForm = $('#estimateForm');
let estTimer;
async function updateEstimate() {
  const data = Object.fromEntries(new FormData(estForm));
  $('#areaOut').textContent = data.area;
  const area = Number(data.area);
  const rate = RATES[data.type];
  const q = QUALITY[data.quality] || 1;
  if (!rate || !Number.isFinite(area)) { $('#estResult').textContent = 'Nem sikerült kiszámolni.'; return; }
  const round = (n) => Math.round(n / 10000) * 10000;
  $('#estResult').textContent = `${huf(round(rate.min * area * q))} – ${huf(round(rate.max * area * q))}`;
}
estForm.addEventListener('input', () => {
  $('#areaOut').textContent = $('#estArea').value;
  clearTimeout(estTimer);
  estTimer = setTimeout(updateEstimate, 150);
});

// ---- Ajánlatkérő űrlap ----
const contactForm = $('#contactForm');
const alertBox = $('#formAlert');

function showAlert(type, text) {
  alertBox.innerHTML = `<div class="alert alert-${type} mb-0">${esc(text)}</div>`;
}

function setFieldErrors(errors = {}) {
  $$('.form-control', contactForm).forEach((input) => {
    const msg = errors[input.name];
    input.classList.toggle('is-invalid', Boolean(msg));
    const fb = input.nextElementSibling;
    if (fb?.classList.contains('invalid-feedback')) fb.textContent = msg || '';
  });
}

function validateClient(d) {
  const errors = {};
  if (d.name.trim().length < 2) errors.name = 'Add meg a neved.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) errors.email = 'Érvényes e-mail címet adj meg.';
  if (d.phone.trim() && !/^[+\d][\d\s\-()/]{6,19}$/.test(d.phone.trim())) errors.phone = 'Érvénytelen telefonszám.';
  if (d.message.trim().length < 10) errors.message = 'Írj legalább 10 karaktert a projektről.';
  return errors;
}

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  alertBox.innerHTML = '';
  const data = Object.fromEntries(new FormData(contactForm));
  const errors = validateClient(data);
  setFieldErrors(errors);
  if (Object.keys(errors).length) return;

  const btn = $('button[type=submit]', contactForm);
  btn.disabled = true;
  $('.spinner-border', btn).classList.remove('d-none');

  // Mintaprojekt: az üzenet nem kerül elküldésre
  setTimeout(() => {
    contactForm.reset();
    setFieldErrors();
    showAlert('success', 'Mintaprojekt: az űrlap kitöltése rendben van, de az üzenet nem kerül elküldésre.');
    btn.disabled = false;
    $('.spinner-border', btn).classList.add('d-none');
  }, 600);
});

// ---- Indítás ----
$('#year').textContent = new Date().getFullYear();
loadServices();
loadProjects();
updateEstimate();
