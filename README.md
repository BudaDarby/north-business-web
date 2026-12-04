# North Business web
Sitio estático, sin build. `index.html` = portada, `break-even/` = calculadora (calc.js = lógica, app.js = interfaz).
Prueba de la lógica: `node break-even/test.js`, `node lib/test-rss.mjs` y `node lib/test-track.mjs`.



## Publicación
GitHub + Cloudflare Pages (gratis). Cloudflare Pages: sin comando de build, carpeta de salida `/` (raíz del repo).
Cada cambio que se sube a `main` se publica solo.


## Medición (Supabase)
`assets/track.js` cuenta visitas y uso de cada herramienta (la página declara su herramienta con `data-nb-tool` en `<body>`) y los manda a `functions/api/track.js`, que los guarda en Supabase (`registrar_evento`). Solo viajan tipo de evento, herramienta, origen (`?o=codigo` o `utm_source`) y un id anónimo; nunca los números que escribe la persona. Respeta Do Not Track y no cuenta bots.

Variables en Cloudflare Pages (Settings > Variables and Secrets, en Production y en Preview): `SUPABASE_URL` y `SUPABASE_ANON_KEY` (la clave anon/publishable, nunca la service_role). Sin ellas la función responde 503 y el sitio funciona igual.

## Idiomas y captura de contacto (módulo 2)
Cada herramienta tiene una página por idioma, con su propio texto, pero comparten el código. Ejemplo (calculadora):
- `break-even/` (inglés) y `es/punto-de-equilibrio/` (español) cargan los mismos `calc.js` y `app.js`.
- Los textos viven en `strings.js` de cada página (`window.BE_T`). Para otra herramienta, la misma idea: lógica compartida + `strings.js` por idioma.
- Cada versión es una fila distinta en la tabla `herramientas` de Supabase (slug distinto, columna `idioma`), así el tablero compara público en español contra público en inglés. La página declara su slug con `data-nb-tool`.
- Al publicar una herramienta nueva: crear su fila en `herramientas` (primero `borrador`, luego `publicada`), agregar `<link rel="alternate" hreflang>` en ambas páginas y un enlace de cambio de idioma en el encabezado.

`assets/lead.js` pinta el formulario opcional (`<div id="lead">`), en el idioma de `<html lang>`. Exige casilla de consentimiento y manda a `functions/api/lead.js` (validación en `lib/lead-core.mjs`), que llama `registrar_lead` en Supabase. Nunca envía los números de la herramienta. Incluye un campo trampa para bots.

Pruebas: `node lib/test-track.mjs`, `node lib/test-lead.mjs`, `node break-even/test.js`, `node margin-vs-markup/test.js`, `node discount-impact/test.js`.

## Banco de ideas (módulo 3)
Tabla `ideas` en Supabase: título, problema, herramienta, ángulo, palabra clave (EN y ES), costo (1 fácil a 5 difícil), potencial (1 a 5), `puntaje = potencial ÷ costo` (calculado), estado (`propuesta`, `aprobada`, `en_construccion`, `publicada`, `descartada`) y notas. Cada herramienta publicada apunta a su idea con `herramientas.idea_id`. Se administra desde `/panel/` (sección "Banco de ideas"). Solo el correo administrador (función `es_admin()`) puede leer y escribir; no se borra, se descarta. Los costos y potenciales son estimaciones: la medición real del tablero las corrige.
