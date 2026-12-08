// Süti- és adatkezelési hozzájárulás. A választás a böngésző helyi tárhelyében (localStorage) van, nem sütiben.
// Jelenleg az oldal csak a működéshez szükséges adatokat használ; nem szükséges (pl. statisztikai) szolgáltatás
// kizárólag akkor indulhat el, ha window.ORS_CONSENT.analytics === true.
(function () {
  const KEY = 'orsbuilds-consent-v3';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* nincs tárolás */ } };
  const saved = read();
  window.ORS_CONSENT = { necessary: true, analytics: Boolean(saved && saved.analytics) };

  let card = null;
  function close() { if (card) { card.remove(); card = null; } }
  function save(analytics) {
    window.ORS_CONSENT.analytics = analytics;
    write({ acknowledged: true, analytics: analytics, at: new Date().toISOString() });
    close();
  }
  function main() {
    card.innerHTML = '<h2 class="cookie-title" id="cookie-title">Fontosnak tartjuk az adatok védelmét</h2>'
      + '<p>A működéshez szükséges adatokat mindig használjuk. Statisztikai sütit csak a hozzájárulásoddal használnánk. Az „Az összes elfogadása” gombra kattintva ehhez is hozzájárulhatsz. <a href="adatkezelesi-tajekoztato.html#sutik">Részletek</a></p>'
      + '<div class="cookie-actions"><button type="button" class="cookie-btn cookie-custom">Testreszabás</button>'
      + '<button type="button" class="cookie-btn cookie-btn-fill cookie-all">Az összes elfogadása</button></div>';
    card.querySelector('.cookie-all').addEventListener('click', () => save(true));
    card.querySelector('.cookie-custom').addEventListener('click', custom);
  }
  function custom() {
    card.innerHTML = '<h2 class="cookie-title" id="cookie-title">Fontosnak tartjuk az adatok védelmét</h2>'
      + '<label class="cookie-row"><input type="checkbox" checked disabled><span>Szükséges (mindig bekapcsolva)</span></label>'
      + '<label class="cookie-row"><input type="checkbox" class="cookie-stat"><span>Statisztika</span></label>'
      + '<div class="cookie-actions"><button type="button" class="cookie-btn cookie-necessary">Csak a szükségesek</button>'
      + '<button type="button" class="cookie-btn cookie-btn-fill cookie-save">Mentés</button></div>';
    card.querySelector('.cookie-necessary').addEventListener('click', () => save(false));
    card.querySelector('.cookie-save').addEventListener('click', () => save(card.querySelector('.cookie-stat').checked));
  }
  function open() {
    if (card) return;
    card = document.createElement('div');
    card.className = 'cookie-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-labelledby', 'cookie-title');
    main();
    document.body.appendChild(card);
  }
  function init() {
    if (!saved) setTimeout(open, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
