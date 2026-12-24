(function () {
  'use strict';
  var T = {
    hu: { open: 'Chat megnyitása', close: 'Bezárás', title: 'ORS Digital asszisztens', sub: 'Általában azonnal válaszol', hello: 'Szia! Az ORS Digital asszisztense vagyok. Segíthetek árakról, a folyamatról vagy időpontfoglalásról.', ph: 'Írd ide a kérdésed…', send: 'Küldés', note: 'Az AI válaszolhat tévesen. Ne adj meg személyes adatot. Üzeneteid a Google Gemini-n keresztül kerülnek feldolgozásra.', err: 'Most nem tudok válaszolni. Írj nekünk a Kapcsolat oldalon.', chips: ['Mennyibe kerül egy weboldal?', 'Mi benne az árban?', 'Hogyan foglalhatok időpontot?'] },
    en: { open: 'Open chat', close: 'Close', title: 'ORS Digital assistant', sub: 'Usually replies instantly', hello: 'Hi! I am the ORS Digital assistant. I can help with prices, the process or booking a call.', ph: 'Type your question…', send: 'Send', note: 'The AI can make mistakes. Do not share personal data. Your messages are processed via Google Gemini.', err: 'I cannot answer right now. Please use the Contact page.', chips: ['How much is a website?', 'What is included?', 'How do I book a call?'] },
    de: { open: 'Chat öffnen', close: 'Schließen', title: 'ORS Digital Assistent', sub: 'Antwortet meist sofort', hello: 'Hallo! Ich bin der ORS Digital Assistent. Ich helfe bei Preisen, Ablauf oder Terminbuchung.', ph: 'Frage eingeben…', send: 'Senden', note: 'Die KI kann sich irren. Gib keine persönlichen Daten ein. Deine Nachrichten werden über Google Gemini verarbeitet.', err: 'Ich kann gerade nicht antworten. Bitte nutze die Kontaktseite.', chips: ['Was kostet eine Website?', 'Was ist enthalten?', 'Wie buche ich einen Termin?'] }
  };
  var lang = (document.documentElement.lang || 'hu').slice(0, 2);
  var L = T[lang] || T.hu;
  var history = [];
  var busy = false;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  var PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M3.5 21c0-4.7 3.8-7.6 8.5-7.6s8.5 2.9 8.5 7.6z" fill="currentColor"/></svg>';
  function avatar(cls) {
    var a = el('span', 'ors-avatar' + (cls ? ' ' + cls : ''));
    a.innerHTML = PERSON;
    return a;
  }

  var btn = el('button', 'ors-chat-btn');
  btn.type = 'button';
  btn.setAttribute('aria-label', L.open);
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/></svg>';

  var panel = el('div', 'ors-chat');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', L.title);
  panel.hidden = true;

  var head = el('div', 'ors-chat-head');
  var ht = el('div', 'ors-chat-who');
  var htext = el('div');
  htext.appendChild(el('strong', '', L.title));
  htext.appendChild(el('span', '', L.sub));
  ht.appendChild(avatar('big'));
  ht.appendChild(htext);
  var x = el('button', 'ors-chat-x', '×');
  x.type = 'button';
  x.setAttribute('aria-label', L.close);
  head.appendChild(ht);
  head.appendChild(x);

  var log = el('div', 'ors-chat-log');
  log.setAttribute('aria-live', 'polite');
  var chips = el('div', 'ors-chat-chips');
  var form = el('form', 'ors-chat-form');
  var input = el('input');
  input.type = 'text';
  input.maxLength = 500;
  input.placeholder = L.ph;
  input.setAttribute('aria-label', L.ph);
  input.autocomplete = 'off';
  var send = el('button', '', L.send);
  send.type = 'submit';
  form.appendChild(input);
  form.appendChild(send);
  var note = el('p', 'ors-chat-note', L.note);

  panel.appendChild(head);
  panel.appendChild(log);
  panel.appendChild(chips);
  panel.appendChild(form);
  panel.appendChild(note);

  function add(role, text) {
    var m = el('div', 'ors-msg ' + role, text);
    if (role.indexOf('bot') === 0) {
      var row = el('div', 'ors-row');
      row.appendChild(avatar());
      row.appendChild(m);
      log.appendChild(row);
    } else {
      log.appendChild(m);
    }
    log.scrollTop = log.scrollHeight;
    return m;
  }

  function ask(text) {
    text = (text || '').trim();
    if (!text || busy) return;
    busy = true;
    chips.hidden = true;
    add('user', text);
    history.push({ role: 'user', content: text.slice(0, 600) });
    var wait = add('bot typing', '…');
    send.disabled = true;
    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-10) })
    }).then(function (r) {
      return r.json().catch(function () { return {}; });
    }).then(function (d) {
      var reply = (d && d.reply) || L.err;
      wait.className = 'ors-msg bot';
      wait.textContent = reply;
      if (d && d.reply) history.push({ role: 'assistant', content: reply.slice(0, 600) });
      else history.pop();
    }).catch(function () {
      wait.className = 'ors-msg bot';
      wait.textContent = L.err;
      history.pop();
    }).then(function () {
      busy = false;
      send.disabled = false;
      log.scrollTop = log.scrollHeight;
      input.focus();
    });
  }

  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.classList.toggle('is-open', open);
    if (open) {
      if (!log.childNodes.length) {
        add('bot', L.hello);
        L.chips.forEach(function (c) {
          var b = el('button', '', c);
          b.type = 'button';
          b.addEventListener('click', function () { ask(c); });
          chips.appendChild(b);
        });
      }
      input.focus();
    } else {
      btn.focus();
    }
  }

  btn.addEventListener('click', function () { toggle(panel.hidden); });
  x.addEventListener('click', function () { toggle(false); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value;
    input.value = '';
    ask(v);
  });

  document.body.appendChild(btn);
  document.body.appendChild(panel);
})();
