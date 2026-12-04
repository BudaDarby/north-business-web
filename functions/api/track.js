// Recibe eventos de medición del sitio y los pasa a Supabase (función registrar_evento).
// Variables necesarias en Cloudflare Pages (Settings > Variables): SUPABASE_URL y SUPABASE_ANON_KEY
// (la clave anon/publishable, la pública; nunca la service_role). Si faltan, responde 503 y el sitio sigue igual.
import { validar } from '../../lib/track-core.mjs';

const H = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const out = (status, error) =>
  new Response(status === 204 ? null : JSON.stringify({ error }), { status, headers: H });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) return out(403, 'origen_no_permitido');
    } catch (e) {
      return out(403, 'origen_no_permitido');
    }
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return out(503, 'no_configurado');

  let texto;
  try { texto = await request.text(); } catch (e) { return out(400, 'cuerpo_ilegible'); }
  if (texto.length > 2000) return out(413, 'demasiado_grande');
  let body;
  try { body = JSON.parse(texto); } catch (e) { return out(400, 'json_invalido'); }

  const v = validar(body);
  if (!v.ok) return out(400, v.error);

  try {
    const r = await fetch(env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/registrar_evento', {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: env.SUPABASE_ANON_KEY },
      body: JSON.stringify(v.valor),
    });
    if (!r.ok) return out(502, 'supabase_' + r.status);
    return out(204);
  } catch (e) {
    return out(502, 'supabase_inaccesible');
  }
}

export function onRequest() { return out(405, 'metodo_no_permitido'); }
