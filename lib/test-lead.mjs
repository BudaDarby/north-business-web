import assert from 'node:assert/strict';
import { validar } from './lead-core.mjs';
import { onRequestPost, onRequest } from '../functions/api/lead.js';

const ok = { slug: 'punto-de-equilibrio', email: ' Ana@Correo.COM ', whatsapp: '', visitante: 'a'.repeat(32), codigo: 'yt-001', consentimiento: true, idioma: 'es' };

// validar
let v = validar(ok);
assert.equal(v.ok, true);
assert.deepEqual(v.valor, { p_slug: 'punto-de-equilibrio', p_email: 'ana@correo.com', p_whatsapp: null, p_visitante: 'a'.repeat(32), p_codigo: 'yt-001', p_resultado: null, p_consentimiento: true, p_idioma: 'es' });
assert.equal(validar({ ...ok, email: '', whatsapp: '+503 7777-1234' }).valor.p_whatsapp, '+50377771234');
assert.equal(validar({ ...ok, email: '', whatsapp: '(503) 7777 1234' }).valor.p_whatsapp, '50377771234');
assert.equal(validar({ ...ok, consentimiento: false }).error, 'sin_consentimiento');
assert.equal(validar({ ...ok, consentimiento: 'true' }).error, 'sin_consentimiento');   // solo el booleano verdadero cuenta
assert.equal(validar({ ...ok, email: '', whatsapp: '' }).error, 'sin_contacto');
assert.equal(validar({ ...ok, email: 'sin-arroba' }).error, 'email_invalido');
assert.equal(validar({ ...ok, email: 'a'.repeat(250) + '@x.co' }).error, 'email_invalido');
assert.equal(validar({ ...ok, email: '', whatsapp: '12345' }).error, 'whatsapp_invalido');
assert.equal(validar({ ...ok, email: '', whatsapp: 'abc12345678' }).error, 'whatsapp_invalido');
assert.equal(validar({ ...ok, slug: 'No Valido' }).error, 'herramienta_invalida');
assert.equal(validar({ ...ok, visitante: 'corto' }).error, 'visitante_invalido');
assert.equal(validar({ ...ok, codigo: '<x>' }).valor.p_codigo, null);
assert.equal(validar({ ...ok, idioma: 'fr' }).valor.p_idioma, null);
assert.equal(validar({ ...ok, resultado: { ingreso: 5000 } }).valor.p_resultado, null);  // nunca pasan los números de la herramienta
assert.equal(validar(null).error, 'cuerpo_invalido');
assert.equal(validar([]).error, 'cuerpo_invalido');

// función
const env = { SUPABASE_URL: 'https://x.supabase.co/', SUPABASE_ANON_KEY: 'clave-publica' };
const req = (body, headers = {}) => new Request('https://sitio.test/api/lead', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });
let llamada = null, respuesta = () => new Response(null, { status: 204 });
globalThis.fetch = async (url, init) => { llamada = { url, init }; return respuesta(); };

let r = await onRequestPost({ request: req(ok, { origin: 'https://sitio.test' }), env });
assert.equal(r.status, 204);
assert.equal(llamada.url, 'https://x.supabase.co/rest/v1/rpc/registrar_lead');
assert.equal(llamada.init.headers.apikey, 'clave-publica');
assert.equal(JSON.parse(llamada.init.body).p_email, 'ana@correo.com');

llamada = null;
r = await onRequestPost({ request: req(ok, { origin: 'https://otro.com' }), env }); assert.equal(r.status, 403); assert.equal(llamada, null);
r = await onRequestPost({ request: req(ok), env: {} }); assert.equal(r.status, 503);
r = await onRequestPost({ request: req('{no json'), env }); assert.equal(r.status, 400);
r = await onRequestPost({ request: req('x'.repeat(3000)), env }); assert.equal(r.status, 413);
r = await onRequestPost({ request: req({ ...ok, consentimiento: false }), env });
assert.equal(r.status, 400); assert.equal((await r.json()).error, 'sin_consentimiento'); assert.equal(llamada, null);

// campo trampa: responde igual que un éxito pero no guarda nada
r = await onRequestPost({ request: req({ ...ok, web: 'http://spam.example' }), env });
assert.equal(r.status, 204); assert.equal(llamada, null);
// campo trampa vacío no bloquea a personas reales
r = await onRequestPost({ request: req({ ...ok, web: '' }), env }); assert.equal(r.status, 204); assert.ok(llamada);

// errores de Supabase
respuesta = () => new Response('{"message":"herramienta_desconocida"}', { status: 400 });
r = await onRequestPost({ request: req(ok), env }); assert.equal(r.status, 400); assert.equal((await r.json()).error, 'rechazado');
respuesta = () => new Response('x', { status: 500 });
r = await onRequestPost({ request: req(ok), env }); assert.equal(r.status, 502); assert.equal((await r.json()).error, 'supabase_500');
globalThis.fetch = async () => { throw new Error('red'); };
r = await onRequestPost({ request: req(ok), env }); assert.equal(r.status, 502); assert.equal((await r.json()).error, 'supabase_inaccesible');
assert.equal(onRequest().status, 405);
console.log('LEAD ALL PASSED');
