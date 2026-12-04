(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var db = null;

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined && text !== null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function pct(v) { return v === null || v === undefined ? '–' : (Math.round(Number(v) * 10) / 10) + ' %'; }
  function num(v) { return v === null || v === undefined ? '–' : String(v); }

  function tabla(host, cols, rows, vacio) {
    host.textContent = '';
    if (!rows.length) { host.appendChild(el('p', vacio || 'Sin datos todavía.', 'empty')); return; }
    var t = el('table'), thead = el('thead'), tr = el('tr');
    cols.forEach(function (c) { tr.appendChild(el('th', c.t, c.n ? 'n' : '')); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    rows.forEach(function (r) {
      var row = el('tr');
      cols.forEach(function (c) { row.appendChild(el('td', c.f ? c.f(r[c.k]) : (r[c.k] === null || r[c.k] === undefined ? '–' : String(r[c.k])), c.n ? 'n' : '')); });
      tb.appendChild(row);
    });
    t.appendChild(tb); host.appendChild(t);
  }

  function dia(iso) { return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/El_Salvador' }); }

  function stat(valor, etiqueta) {
    var d = el('div', null, 'stat'); d.appendChild(el('b', valor)); d.appendChild(el('span', etiqueta)); return d;
  }

  async function cargar() {
    $('aviso').hidden = true;
    $('estado').textContent = 'Cargando…';
    var desde = new Date(Date.now() - 30 * 864e5).toISOString();
    var res = await Promise.all([
      db.from('v_embudo_herramienta').select('*'),
      db.from('v_embudo_publicacion').select('*'),
      db.from('v_embudo_plataforma').select('*'),
      db.from('eventos').select('tipo,codigo_origen,visitante_id,creado_en').gte('creado_en', desde).order('creado_en', { ascending: false }).limit(5000),
      db.from('leads').select('id', { count: 'exact', head: true })
    ]);
    var fallo = res.find(function (r) { return r.error; });
    if (fallo) { $('estado').textContent = ''; $('aviso').hidden = false; $('aviso').textContent = 'No se pudo leer: ' + fallo.error.message; return; }

    var herr = res[0].data, pub = res[1].data, plat = res[2].data, ev = res[3].data, leads = res[4].count || 0;

    var vis = {}, uso = {}, porDia = {}, porOrigen = {};
    ev.forEach(function (e) {
      vis[e.visitante_id] = 1;
      if (e.tipo === 'resultado') uso[e.visitante_id] = 1;
      var d = dia(e.creado_en);
      (porDia[d] = porDia[d] || {})[e.visitante_id] = 1;
      var o = e.codigo_origen || '(directo)';
      var g = porOrigen[o] = porOrigen[o] || { v: {}, u: {} };
      g.v[e.visitante_id] = 1;
      if (e.tipo === 'resultado') g.u[e.visitante_id] = 1;
    });
    var nVis = Object.keys(vis).length, nUso = Object.keys(uso).length;

    var tot = $('totales'); tot.textContent = '';
    tot.appendChild(stat(String(nVis), 'visitantes (30 días)'));
    tot.appendChild(stat(String(nUso), 'usaron la herramienta'));
    tot.appendChild(stat(nVis ? Math.round(nUso / nVis * 100) + ' %' : '–', 'de visitantes que usaron'));
    tot.appendChild(stat(String(leads), 'registros (total)'));
    tot.appendChild(stat(nVis ? pct(leads / nVis * 100) : '–', 'registro / visitantes'));

    var barras = $('barras'), etq = $('etiquetas'); barras.textContent = ''; etq.textContent = '';
    var dias = [], max = 1, i;
    for (i = 13; i >= 0; i--) { dias.push(dia(new Date(Date.now() - i * 864e5).toISOString())); }
    dias.forEach(function (d) { max = Math.max(max, Object.keys(porDia[d] || {}).length); });
    dias.forEach(function (d) {
      var n = Object.keys(porDia[d] || {}).length;
      var b = el('div', null, 'bar'); b.style.height = Math.max(2, n / max * 100) + '%';
      b.title = d + ': ' + n; b.appendChild(el('i', n ? String(n) : ''));
      barras.appendChild(b); etq.appendChild(el('span', d.slice(8)));
    });

    tabla($('t-herr'), [
      { k: 'nombre', t: 'Herramienta' }, { k: 'estado', t: 'Estado' }, { k: 'idioma', t: 'Idioma' },
      { k: 'visitantes', t: 'Visitantes', n: 1 }, { k: 'usaron', t: 'Usaron', n: 1 },
      { k: 'registros', t: 'Registros', n: 1 }, { k: 'regresaron', t: 'Regresaron', n: 1 },
      { k: 'pct_registro', t: '% registro', n: 1, f: pct }
    ], herr);

    var orig = Object.keys(porOrigen).map(function (o) {
      var v = Object.keys(porOrigen[o].v).length, u = Object.keys(porOrigen[o].u).length;
      return { origen: o, v: v, u: u, p: v ? u / v * 100 : null };
    }).sort(function (a, b) { return b.v - a.v; });
    tabla($('t-origen'), [
      { k: 'origen', t: 'Origen' }, { k: 'v', t: 'Visitantes', n: 1 }, { k: 'u', t: 'Usaron', n: 1 }, { k: 'p', t: '% usaron', n: 1, f: pct }
    ], orig);

    tabla($('t-pub'), [
      { k: 'codigo', t: 'Código' }, { k: 'plataforma', t: 'Plataforma' }, { k: 'titulo', t: 'Título' },
      { k: 'vistas', t: 'Vistas', n: 1 }, { k: 'visitantes', t: 'Visitantes', n: 1 }, { k: 'registros', t: 'Registros', n: 1 },
      { k: 'pct_clic', t: '% clic', n: 1, f: pct }, { k: 'pct_registro', t: '% registro', n: 1, f: pct }
    ], pub, 'Aún no hay publicaciones registradas.');

    tabla($('t-plat'), [
      { k: 'plataforma', t: 'Plataforma' }, { k: 'publicaciones', t: 'Publicaciones', n: 1 }, { k: 'vistas', t: 'Vistas', n: 1 },
      { k: 'visitantes', t: 'Visitantes', n: 1 }, { k: 'registros', t: 'Registros', n: 1 }, { k: 'pct_registro', t: '% registro', n: 1, f: pct }
    ], plat, 'Aún no hay publicaciones registradas.');

    $('estado').textContent = 'Actualizado ' + new Date().toLocaleTimeString('es-SV', { timeZone: 'America/El_Salvador' }) +
      (ev.length >= 5000 ? ' · se muestran solo los últimos 5000 eventos' : '');
  }


  // ---------- Banco de ideas ----------
  var ESTADOS = [['propuesta', 'Propuesta'], ['aprobada', 'Aprobada'], ['en_construccion', 'En construcción'], ['publicada', 'Publicada'], ['descartada', 'Descartada']];
  var ideas = [];

  function select(opts, valor, onChange) {
    var s = el('select', null, 'sel');
    opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; if (String(o[0]) === String(valor)) op.selected = true; s.appendChild(op); });
    s.addEventListener('change', function () { onChange(s); });
    return s;
  }

  function guardarCampo(id, cambios, celda) {
    db.from('ideas').update(cambios).eq('id', id).then(function (r) {
      var aviso = celda.querySelector('.ok') || celda.appendChild(el('span', '', 'ok'));
      if (r.error) { aviso.textContent = ' No se guardó'; aviso.style.color = 'var(--red)'; return; }
      aviso.style.color = ''; aviso.textContent = ' Guardado';
      var i = ideas.find(function (x) { return x.id === id; }); if (i) Object.assign(i, cambios);
      pintarIdeasTotales();
      setTimeout(function () { aviso.textContent = ''; }, 1800);
    });
  }

  function pintarIdeasTotales() {
    var n = {}; ideas.forEach(function (i) { n[i.estado] = (n[i.estado] || 0) + 1; });
    var t = $('ideas-tot'); t.textContent = '';
    ESTADOS.forEach(function (e) { t.appendChild(stat(String(n[e[0]] || 0), e[1].toLowerCase() + (e[0] === 'en_construccion' ? '' : 's'))); });
  }

  function pintarIdeas() {
    var f = $('i-filtro').value;
    var filas = ideas.filter(function (i) {
      if (f === 'todas') return true;
      if (f === 'activas') return i.estado === 'propuesta' || i.estado === 'aprobada';
      return i.estado === f;
    });
    var host = $('t-ideas'); host.textContent = '';
    if (!filas.length) { host.appendChild(el('p', 'No hay ideas con este filtro.', 'empty')); return; }
    var t = el('table'), th = el('thead'), tr = el('tr');
    [['Idea', 0], ['Costo', 1], ['Potencial', 1], ['Puntaje', 1], ['Estado', 0], ['Palabra clave (EN / ES)', 0]].forEach(function (c) { tr.appendChild(el('th', c[0], c[1] ? 'n' : '')); });
    th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody');
    filas.forEach(function (i) {
      var r = el('tr'), c1 = el('td', null, 'idea-t');
      c1.appendChild(el('b', i.titulo));
      if (i.herramienta) c1.appendChild(el('small', 'Herramienta: ' + i.herramienta));
      if (i.angulo) c1.appendChild(el('small', 'Ángulo: ' + i.angulo));
      if (i.problema) c1.appendChild(el('small', 'Problema: ' + i.problema));
      if (i.notas) c1.appendChild(el('small', 'Nota: ' + i.notas));
      r.appendChild(c1);
      var nums = [[1, 2, 3, 4, 5].map(function (n) { return [n, String(n)]; })][0];
      var c2 = el('td', null, 'n'); c2.appendChild(select(nums, i.costo_estimado, function (s) { guardarCampo(i.id, { costo_estimado: +s.value }, c2); }));
      var c3 = el('td', null, 'n'); c3.appendChild(select(nums, i.potencial_estimado, function (s) { guardarCampo(i.id, { potencial_estimado: +s.value }, c3); }));
      var c4 = el('td', i.puntaje === null || i.puntaje === undefined ? '–' : String(Math.round(i.puntaje * 10) / 10), 'n');
      var c5 = el('td'); c5.appendChild(select(ESTADOS, i.estado, function (s) { guardarCampo(i.id, { estado: s.value }, c5); }));
      var c6 = el('td', [i.palabra_clave, i.palabra_clave_es].filter(Boolean).join(' / ') || '–'); c6.style.whiteSpace = 'normal';
      [c2, c3, c4, c5, c6].forEach(function (c) { r.appendChild(c); });
      tb.appendChild(r);
    });
    t.appendChild(tb); host.appendChild(t);
  }

  async function cargarIdeas() {
    var r = await db.from('ideas').select('*').order('puntaje', { ascending: false }).order('creado_en', { ascending: true });
    if (r.error) { $('t-ideas').textContent = ''; $('t-ideas').appendChild(el('p', 'No se pudieron leer las ideas: ' + r.error.message, 'empty')); return; }
    ideas = r.data; pintarIdeasTotales(); pintarIdeas();
  }

  $('i-filtro').addEventListener('change', pintarIdeas);
  $('nueva-idea').addEventListener('submit', async function (e) {
    e.preventDefault();
    var v = function (id) { var x = $(id).value.trim(); return x === '' ? null : x; };
    var titulo = v('i-titulo'); if (!titulo) return;
    var r = await db.from('ideas').insert({
      titulo: titulo, problema: v('i-problema'), herramienta: v('i-herr'), angulo: v('i-ang'),
      palabra_clave: v('i-kw'), palabra_clave_es: v('i-kwes'),
      costo_estimado: +$('i-costo').value, potencial_estimado: +$('i-pot').value, estado: 'propuesta'
    });
    $('i-msg').textContent = r.error ? 'No se guardó: ' + r.error.message : 'Idea guardada.';
    if (!r.error) { $('nueva-idea').reset(); cargarIdeas(); }
  });

  function mostrar(sesion) {
    $('login').hidden = !!sesion;
    $('app').hidden = !sesion;
    $('quien').textContent = sesion ? sesion.user.email : '';
    if (sesion) { cargar(); cargarIdeas(); }
  }

  async function iniciar() {
    var r;
    try { r = await fetch('/api/config', { cache: 'no-store' }); } catch (e) { r = null; }
    if (!r || !r.ok) { $('login').hidden = false; $('msg').textContent = 'El panel no está configurado en este despliegue.'; $('enviar').disabled = true; return; }
    var c = await r.json();
    db = window.supabase.createClient(c.url, c.key, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });

    db.auth.onAuthStateChange(function (ev, s) {
      if (ev === 'SIGNED_OUT') mostrar(null);
      else if (ev === 'SIGNED_IN' && s) {
        if (location.search || location.hash) history.replaceState(null, '', location.pathname);
        mostrar(s);
      }
    });
    var cur = await db.auth.getSession();
    mostrar(cur.data.session || null);
  }

  $('f').addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = $('enviar'); btn.disabled = true; $('msg').textContent = 'Enviando…';
    var r = await db.auth.signInWithOtp({ email: $('email').value.trim(), options: { emailRedirectTo: location.origin + '/panel/' } });
    $('msg').textContent = r.error ? 'No se pudo enviar: ' + r.error.message : 'Listo. Revisa tu correo y abre el enlace en este mismo navegador.';
    btn.disabled = false;
  });
  $('salir').addEventListener('click', function () { db.auth.signOut(); });
  $('recargar').addEventListener('click', function () { cargar(); cargarIdeas(); });

  iniciar();
})();
