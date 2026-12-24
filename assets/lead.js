// Formulario opcional para dejar un contacto y enterarse de nuevas herramientas.
// Solo se activa con consentimiento marcado. No envía los números de la herramienta.
(function () {
  var host = document.getElementById('lead');
  var tool = document.body && document.body.getAttribute('data-nb-tool');
  if (!host || !tool) return;
  var lang = (document.documentElement.lang || 'en').slice(0, 2) === 'es' ? 'es' : 'en';
  var S = {
    en: {
      title: 'Want the next free tool when it is ready?',
      body: 'Leave your email or WhatsApp and we will tell you when a new tool comes out. We will only write about North Business tools, and every message tells you how to stop.',
      email: 'Email', wa: 'WhatsApp (optional)', waHint: 'With country code, for example +503…',
      consent: 'I agree to receive messages about new North Business tools at the contact I gave.',
      paid: 'Optional: I would also like to hear about paid help with this.',
      send: 'Notify me', sending: 'Sending…',
      ok: 'Done. We will tell you when the next tool is ready.',
      e_sin_contacto: 'Add an email or a WhatsApp number.', e_email_invalido: 'That email does not look right.',
      e_whatsapp_invalido: 'Use digits only, with country code (8 to 15 digits).', e_sin_consentimiento: 'Please tick the box to continue.',
      e_generico: 'Something went wrong. Please try again in a moment.'
    },
    es: {
      title: '¿Quieres la próxima herramienta gratis cuando esté lista?',
      body: 'Deja tu correo o tu WhatsApp y te avisamos cuando salga una herramienta nueva. Solo te escribiremos sobre herramientas de North Business y cada mensaje te dirá cómo dejar de recibirlos.',
      email: 'Correo', wa: 'WhatsApp (opcional)', waHint: 'Con código de país, por ejemplo +503…',
      consent: 'Acepto recibir mensajes sobre nuevas herramientas de North Business en el contacto que dejé.',
      paid: 'Opcional: también me interesa saber de ayuda de pago con esto.',
      send: 'Avísenme', sending: 'Enviando…',
      ok: 'Listo. Te avisamos cuando la próxima herramienta esté lista.',
      e_sin_contacto: 'Agrega un correo o un número de WhatsApp.', e_email_invalido: 'Ese correo no parece correcto.',
      e_whatsapp_invalido: 'Usa solo números, con código de país (de 8 a 15 dígitos).', e_sin_consentimiento: 'Marca la casilla para continuar.',
      e_generico: 'Algo salió mal. Inténtalo de nuevo en un momento.'
    }
  }[lang];

  function el(tag, attrs, text) {
    var e = document.createElement(tag), k;
    for (k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }
  function store(kind, k) { try { return window[kind].getItem(k); } catch (e) { return null; } }
  function rnd() {
    var a = new Uint8Array(16), i;
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  var card = el('div', { 'class': 'card lead' });
  card.appendChild(el('h2', null, S.title));
  card.appendChild(el('p', { 'class': 'hint' }, S.body));
  var f = el('form', { novalidate: '', autocomplete: 'on' });
  var f1 = el('div', { 'class': 'field' });
  f1.appendChild(el('label', { 'for': 'lead-email' }, S.email));
  var email = el('input', { id: 'lead-email', type: 'email', autocomplete: 'email', inputmode: 'email', maxlength: '254' });
  f1.appendChild(email);
  var f2 = el('div', { 'class': 'field' });
  f2.appendChild(el('label', { 'for': 'lead-wa' }, S.wa));
  var wa = el('input', { id: 'lead-wa', type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: '24' });
  f2.appendChild(wa); f2.appendChild(el('p', { 'class': 'hint' }, S.waHint));
  var trap = el('div', { 'class': 'trap', 'aria-hidden': 'true' });
  var web = el('input', { type: 'text', name: 'web', tabindex: '-1', autocomplete: 'off' });
  trap.appendChild(web);
  var cl = el('label', { 'class': 'chk' });
  var cb = el('input', { type: 'checkbox' });
  cl.appendChild(cb); cl.appendChild(document.createTextNode(' ' + S.consent));
  var pl = el('label', { 'class': 'chk' });
  var paid = el('input', { type: 'checkbox' });
  pl.appendChild(paid); pl.appendChild(document.createTextNode(' ' + S.paid));
  var btn = el('button', { type: 'submit', 'class': 'btnp' }, S.send);
  var msg = el('p', { 'class': 'hint', role: 'status', 'aria-live': 'polite' });
  [f1, f2, trap, cl, pl, btn, msg].forEach(function (n) { f.appendChild(n); });
  card.appendChild(f);
  host.appendChild(card);

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.className = 'hint';
    if (!email.value.trim() && !wa.value.trim()) { msg.textContent = S.e_sin_contacto; msg.className = 'hint err'; return; }
    if (!cb.checked) { msg.textContent = S.e_sin_consentimiento; msg.className = 'hint err'; return; }
    btn.disabled = true; msg.textContent = S.sending;
    var vid = store('localStorage', 'nb_vid');
    if (!vid || !/^[a-f0-9]{32}$/.test(vid)) vid = rnd();   // quien envía su contacto lo hace a propósito, aunque tenga Do Not Track
    var o = store('sessionStorage', 'nb_o');
    var body = JSON.stringify({
      slug: tool, email: email.value, whatsapp: wa.value, visitante: vid, codigo: o || null,
      consentimiento: true, idioma: lang, web: web.value, ayuda_de_pago: paid.checked
    });
    fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body })
      .then(function (r) {
        if (r.ok) { card.textContent = ''; card.appendChild(el('p', { role: 'status' }, S.ok)); return; }
        return r.json().then(function (j) { return j && j.error; }, function () { return null; }).then(function (code) {
          msg.textContent = S['e_' + code] || S.e_generico; msg.className = 'hint err'; btn.disabled = false;
        });
      })
      .catch(function () { msg.textContent = S.e_generico; msg.className = 'hint err'; btn.disabled = false; });
  });
})();
