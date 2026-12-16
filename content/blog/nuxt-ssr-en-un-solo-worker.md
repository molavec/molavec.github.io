---
title: Nuxt con SSR en un único Worker de Cloudflare
description: "Hoy el servidor y los archivos estáticos de una app Nuxt se despliegan juntos en un solo Worker. Cómo funciona por dentro y qué cambió respecto a Pages."
date: "2026-12-16T10:00"
tags: [nuxt, cloudflare, workers, ssr]
---

Al publicar en Cloudflare una app Nuxt con **SSR** y rutas `/api`, se despliega como **un único Worker** que lleva dentro el código del servidor y los archivos estáticos.

Durante años la respuesta habitual fue "usa Pages", para sitios estáticos y añadir workers para el back. Nuxt ya gestionaba el `preset`  `cloudflare_pages` para esto. Ahora ya [está disponible ](https://developers.cloudflare.com/workers/static-assets/migration-guides/vercel-to-workers/nuxt/) `cloudflare_module` para desplegar en Cloudflare utilizando esta nueva forma.

Aquí las diferencias y como se depliega ahora.

## Antes y ahora

![Antes: un proyecto Pages con los estáticos y Pages Functions. Ahora: un único Worker con estáticos y servidor.](/img/nuxt-workers-antes-ahora.svg)

**Cloudflare Pages** nació para sitios estáticos. Después sumó **Pages Functions**, que por debajo son Workers, para poder ejecutar código en el servidor. Con Nuxt se usaba el preset `cloudflare_pages`, que empaqueta el servidor en el formato que Pages espera y genera las reglas para decidir qué rutas lo invocan.

Los **Workers**, en cambio, nacieron para ejecutar código. Cuando incorporaron [**Static Assets**](https://developers.cloudflare.com/workers/static-assets/), pudieron además servir archivos, y ambos mundos quedaron en el mismo lugar.

| | Antes (Pages) | Ahora (Workers) |
|---|---|---|
| Punto de partida | Sitio estático con funciones añadidas | Worker con archivos adjuntos |
| Preset de Nitro | `cloudflare_pages` | `cloudflare_module` |
| Salida del build | `dist/` | `.output/public` y `.output/server` |
| Publicación | `wrangler pages deploy` | `wrangler deploy` |

Pages **sigue funcionando** y no hay obligación de migrar. Pero para proyectos nuevos la recomendación es Workers, y así lo indica también la [documentación de Nitro](https://nitro.build/deploy/providers/cloudflare).

## Qué genera el build

Con el preset `cloudflare_module`, Nitro deja esto:

```text
.output/
├── public/              → Static Assets
│   ├── _nuxt/           (JS y CSS del cliente)
│   ├── _headers
│   └── robots.txt
└── server/              → código del Worker
    ├── index.mjs        (SSR y server/api)
    ├── chunks/
    └── wrangler.json    (configuración generada)
```

El archivo importante es ese `wrangler.json`, que une las dos partes:

```json
{
  "main": "index.mjs",
  "assets": {
    "binding": "ASSETS",
    "directory": "../public"
  }
}
```

`main` es el código que se ejecuta y `assets.directory` son los archivos que se publican. Los dos viajan en el mismo despliegue.

## Cómo se resuelve cada petición

![Si la petición coincide con un archivo estático se sirve directo; si no, se ejecuta el Worker.](/img/nuxt-workers-peticion.svg)

Por defecto Cloudflare mira **primero los archivos**. Si la URL coincide con uno, lo entrega sin ejecutar tu código. Si no coincide, invoca el Worker, y ahí Nitro decide si toca renderizar una página o responder una ruta de `server/api`.

Esto importa para la factura. Las [peticiones a archivos estáticos son gratuitas e ilimitadas](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Solo cuentan las que ejecutan el Worker: en el plan gratuito son 100.000 al día, con 10 ms de CPU por invocación.

Se puede invertir el orden con `run_worker_first`, por ejemplo para comprobar una sesión antes de entregar un archivo. Esas peticiones pasan a contar como invocaciones, así que conviene limitarlo a las rutas que lo necesiten.

## Paso a paso

**1. Configura Nuxt:**

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
      wrangler: { name: 'mi-app-nuxt' },
    },
  },
})
```

`deployConfig` hace que Nitro genere la configuración de Wrangler, así que no tienes que escribir `main` ni `assets` a mano. `name` es el nombre del Worker.

**2. Compila y prueba en local:**

```bash
npx nuxt build
npx wrangler dev
```

`wrangler dev` ejecuta la app en el mismo runtime que usa Cloudflare, así que detecta problemas que `nuxt dev` no muestra.

**3. Despliega:**

```bash
npx wrangler deploy
```

No hay un segundo paso para subir los estáticos.

Si prefieres que se publique con cada `git push`, conecta el repositorio desde el panel (**Workers & Pages → Create**), usando `npx nuxt build` como comando de build y `npx wrangler deploy` como comando de despliegue.

## Cosas a tener en cuenta

- **Usa `nuxt build`, no `nuxt generate`.** `generate` prerenderiza un sitio estático, que es justo lo que hace este blog en GitHub Pages.
- **Nuxt Content necesita una base de datos.** En Workers se configura con [D1](https://content.nuxt.com/docs/deploy/cloudflare-workers), con el *binding* `DB` por defecto.
- **No es Node.js completo.** `nodeCompat` cubre muchas APIs, pero conviene probar las dependencias que usen módulos nativos o el sistema de archivos.
- **`_headers` solo afecta a los estáticos.** Las cabeceras de las respuestas SSR se definen en Nuxt, por ejemplo con `routeRules`.
- **Dominios propios:** Workers exige que el DNS del dominio esté gestionado por Cloudflare. Pages no, y puede ser motivo para quedarse ahí.
- **Límites de archivos:** hasta 20.000 archivos en el plan gratuito (100.000 en el de pago) y 25 MiB por archivo.

## Conclusión

La idea para quedarse es simple: **un proyecto, un Worker, un despliegue**. Los archivos estáticos salen directo desde la red de Cloudflare y tu código solo se ejecuta cuando hay algo dinámico que resolver.

## Referencias

- [Static Assets en Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/)
- [Migrar de Pages a Workers](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
- [Nuxt en Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/more-web-frameworks/nuxt/)
- [Despliegue en Cloudflare con Nitro](https://nitro.build/deploy/providers/cloudflare)
