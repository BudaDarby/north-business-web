// Validación pura de un evento de medición. La usan functions/api/track.js y lib/test-track.mjs.
// Solo se aceptan eventos sin datos personales: tipo, herramienta, origen y un id anónimo.
const TIPOS = ['visita', 'resultado'];
const RE_SLUG = /^[a-z0-9-]{2,60}$/;
const RE_CODIGO = /^[a-z0-9-]{3,64}$/;
const RE_VISITANTE = /^[A-Za-z0-9_-]{8,64}$/;

export function validar(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'cuerpo_invalido' };
  const { tipo, slug, codigo, visitante } = body;
  if (!TIPOS.includes(tipo)) return { ok: false, error: 'tipo_invalido' };
  if (typeof slug !== 'string' || !RE_SLUG.test(slug)) return { ok: false, error: 'herramienta_invalida' };
  if (typeof visitante !== 'string' || !RE_VISITANTE.test(visitante)) return { ok: false, error: 'visitante_invalido' };
  // Un origen mal formado no tumba el evento: la visita se cuenta sin origen.
  const cod = typeof codigo === 'string' && RE_CODIGO.test(codigo) ? codigo : null;
  return { ok: true, valor: { p_tipo: tipo, p_slug: slug, p_codigo: cod, p_visitante: visitante, p_datos: null } };
}
