import { validar } from '../../lib/lead-core.mjs';

const J = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (obj, status) => new Response(JSON.stringify(obj), { status, headers: J });

// Recibe el contacto que una persona deja a propósito (con consentimiento marcado) y lo guarda
// en Supabase con la función registrar_lead. No guarda los números que escribió en la herramienta.
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'origen_no_permitido' }, 403);
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return json({ error: 'no_configurado' }, 503);

  const texto = await request.text();
  if (texto.length > 2000) return json({ error: 'cuerpo_demasiado_grande' }, 413);
  let body;
  try { body = JSON.parse(texto); } catch (e) { return json({ error: 'json_invalido' }, 400); }

  // Campo trampa para bots: las personas no lo ven ni lo llenan. Se responde "ok" sin guardar nada.
  if (body && typeof body === 'object' && typeof body.web === 'string' && body.web !== '') return new Response(null, { status: 204 });

  const v = validar(body);
  if (!v.ok) return json({ error: v.error }, 400);

  let r;
  try {
    r = await fetch(env.SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/rpc/registrar_lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: env.SUPABASE_ANON_KEY },
      body: JSON.stringify(v.valor),
    });
  } catch (e) { return json({ error: 'supabase_inaccesible' }, 502); }
  if (r.ok) return new Response(null, { status: 204 });
  if (r.status === 400) return json({ error: 'rechazado' }, 400);   // la base de datos no lo aceptó (p. ej. herramienta desconocida)
  return json({ error: 'supabase_' + r.status }, 502);
}

export function onRequest() {
  return new Response(null, { status: 405, headers: { allow: 'POST' } });
}
