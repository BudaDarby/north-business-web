# North Business web
Sitio estático, sin build. `index.html` = portada, `break-even/` = calculadora (calc.js = lógica, app.js = interfaz).
Prueba de la lógica: `node break-even/test.js`, `node lib/test-rss.mjs` y `node lib/test-track.mjs`.



## Publicación
GitHub + Cloudflare Pages (gratis). Cloudflare Pages: sin comando de build, carpeta de salida `/` (raíz del repo).
Cada cambio que se sube a `main` se publica solo.


## Medición (Supabase)
`assets/track.js` cuenta visitas y uso de cada herramienta (la página declara su herramienta con `data-nb-tool` en `<body>`) y los manda a `functions/api/track.js`, que los guarda en Supabase (`registrar_evento`). Solo viajan tipo de evento, herramienta, origen (`?o=codigo` o `utm_source`) y un id anónimo; nunca los números que escribe la persona. Respeta Do Not Track y no cuenta bots.

Variables en Cloudflare Pages (Settings > Variables and Secrets, en Production y en Preview): `SUPABASE_URL` y `SUPABASE_ANON_KEY` (la clave anon/publishable, nunca la service_role). Sin ellas la función responde 503 y el sitio funciona igual.
