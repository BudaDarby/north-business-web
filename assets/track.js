// Medición anónima: cuenta visitas y uso de cada herramienta. Nunca envía lo que la persona escribe.
// Respeta Do Not Track y Global Privacy Control. Si algo falla, no pasa nada: el sitio sigue igual.
(function () {
  var tool = document.body && document.body.getAttribute('data-nb-tool');
  if (!tool) return;
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  if (/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent || '')) return;

  function store(kind, get, k, v) {
    try { var s = window[kind]; return get ? s.getItem(k) : s.setItem(k, v); } catch (e) { return null; }
  }
  function rnd() {
    var a = new Uint8Array(16), i;
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  // Id anónimo del navegador: sirve para contar visitantes distintos y quiénes regresan.
  var vid = store('localStorage', true, 'nb_vid');
  if (!vid || !/^[a-f0-9]{32}$/.test(vid)) { vid = rnd(); store('localStorage', false, 'nb_vid', vid); }

  // Origen: ?o=codigo (enlace propio de cada publicación) o, si no hay, utm_source (como los enlaces de YouTube ya publicados).
  var o = null;
  try {
    var q = new URLSearchParams(location.search);
    o = (q.get('o') || q.get('utm_source') || '').toLowerCase();
  } catch (e) {}
  if (o && /^[a-z0-9-]{3,64}$/.test(o)) store('sessionStorage', false, 'nb_o', o);
  else o = store('sessionStorage', true, 'nb_o');

  var sent = {};
  function send(tipo) {
    if (sent[tipo]) return;
    sent[tipo] = 1;
    var body = JSON.stringify({ tipo: tipo, slug: tool, codigo: o || null, visitante: vid });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return;
    } catch (e) {}
    try {
      fetch('/api/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  window.NB = { track: send };
  send('visita');
})();
