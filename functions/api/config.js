// Entrega al navegador solo los dos valores públicos que necesita el tablero.
// La clave es la publicable (sb_publishable_...), pensada para ser pública;
// lo que protege los datos son las políticas RLS de Supabase, no esta clave.
export function onRequestGet({ env }) {
  const h = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return new Response(JSON.stringify({ error: 'no_configurado' }), { status: 503, headers: h });
  }
  return new Response(JSON.stringify({ url: env.SUPABASE_URL, key: env.SUPABASE_ANON_KEY }), { headers: h });
}
export function onRequest() {
  return new Response(null, { status: 405, headers: { allow: 'GET' } });
}
