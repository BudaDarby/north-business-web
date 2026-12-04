import assert from 'node:assert/strict';
import { validar } from './track-core.mjs';
import { onRequestPost, onRequest } from '../functions/api/track.js';

const ok = { tipo: 'visita', slug: 'break-even', codigo: 'youtube', visitante: 'a'.repeat(32) };

// validar
assert.deepEqual(validar(ok), { ok: true, valor: { p_tipo: 'visita', p_slug: 'break-even', p_codigo: 'youtube', p_visitante: 'a'.repeat(32), p_datos: null } });
assert.equal(validar({ ...ok, tipo: 'registro' }).ok, false);          // registro solo entra por registrar_lead
assert.equal(validar({ ...ok, tipo: 'x' }).error, 'tipo_invalido');
assert.equal(validar({ ...ok, slug: 'Break Even' }).error, 'herramienta_invalida');
assert.equal(validar({ ...ok, visitante: 'corto' }).error, 'visitante_invalido');
assert.equal(validar({ ...ok, codigo: '<script>' }).valor.p_codigo, null); // origen malo: se cuenta sin origen
assert.equal(validar({ ...ok, codigo: null }).valor.p_codigo, null);
assert.equal(validar(null).error, 'cuerpo_invalido');
assert.equal(validar([]).error, 'cuerpo_invalido');
assert.equal(validar({ ...ok, datos: { ingreso: 5000 } }).valor.p_datos, null); // nunca pasan datos extra

// función
const env = { SUPABASE_URL: 'https://x.supabase.co/', SUPABASE_ANON_KEY: 'clave-publica' };
const req = (body, headers = {}) => new Request('https://sitio.test/api/track', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });
let llamada = null;
globalThis.fetch = async (url, init) => { llamada = { url, init }; return new Response(null, { status: 204 }); };

let r = await onRequestPost({ request: req(ok, { origin: 'https://sitio.test' }), env });
assert.equal(r.status, 204);
assert.equal(llamada.url, 'https://x.supabase.co/rest/v1/rpc/registrar_evento');
assert.equal(llamada.init.headers.apikey, 'clave-publica');
assert.equal(JSON.parse(llamada.init.body).p_slug, 'break-even');

llamada = null;
r = await onRequestPost({ request: req(ok, { origin: 'https://otro.com' }), env });
assert.equal(r.status, 403); assert.equal(llamada, null);
r = await onRequestPost({ request: req(ok), env: {} });
assert.equal(r.status, 503);
r = await onRequestPost({ request: req('{no json'), env });
assert.equal(r.status, 400);
r = await onRequestPost({ request: req('x'.repeat(3000)), env });
assert.equal(r.status, 413);
r = await onRequestPost({ request: req({ ...ok, tipo: 'registro' }), env });
assert.equal(r.status, 400); assert.equal(llamada, null);
globalThis.fetch = async () => new Response('', { status: 400 });
r = await onRequestPost({ request: req(ok), env });
assert.equal(r.status, 502);
globalThis.fetch = async () => { throw new Error('red'); };
r = await onRequestPost({ request: req(ok), env });
assert.equal(r.status, 502);
assert.equal(onRequest().status, 405);

console.log('TRACK ALL PASSED');
