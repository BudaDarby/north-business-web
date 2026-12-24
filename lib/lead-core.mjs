// Validación de un registro de contacto. Pura (sin red) para poder probarla.
// Lo mismo que exige la función registrar_lead de la base de datos; aquí se rechaza antes
// para dar un error claro y no gastar una llamada.
const SLUG = /^[a-z0-9-]{2,60}$/;
const VISITANTE = /^[A-Za-z0-9_-]{8,64}$/;
const CODIGO = /^[a-z0-9-]{3,64}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const WHATSAPP = /^\+?[0-9]{8,15}$/;

export function validar(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'cuerpo_invalido' };
  const slug = typeof body.slug === 'string' ? body.slug : '';
  if (!SLUG.test(slug)) return { ok: false, error: 'herramienta_invalida' };
  const visitante = typeof body.visitante === 'string' ? body.visitante : '';
  if (!VISITANTE.test(visitante)) return { ok: false, error: 'visitante_invalido' };
  if (body.consentimiento !== true) return { ok: false, error: 'sin_consentimiento' };

  let email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  let whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.replace(/[\s().-]/g, '') : '';
  if (!email && !whatsapp) return { ok: false, error: 'sin_contacto' };
  if (email && (email.length > 254 || !EMAIL.test(email))) return { ok: false, error: 'email_invalido' };
  if (whatsapp && !WHATSAPP.test(whatsapp)) return { ok: false, error: 'whatsapp_invalido' };

  const codigo = typeof body.codigo === 'string' && CODIGO.test(body.codigo) ? body.codigo : null;
  const idioma = body.idioma === 'es' || body.idioma === 'en' ? body.idioma : null;
  return {
    ok: true,
    valor: {
      p_slug: slug, p_email: email || null, p_whatsapp: whatsapp || null, p_visitante: visitante,
      p_codigo: codigo, p_resultado: body.ayuda_de_pago === true ? { ayuda_de_pago: true } : null, p_consentimiento: true, p_idioma: idioma,
    },
  };
}
