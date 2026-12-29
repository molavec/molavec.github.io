---
title: "Varios proyectos Nuxt bajo un mismo dominio: monorepo pnpm con un layer compartido"
description: Referencia de cómo está armado digitalwriters.art, un sitio estático hecho con varias apps Nuxt independientes. Cubre qué hace Nuxt y qué hace Nitro, cómo se comparten las dependencias y dónde vive el layer común.
date: "2026-12-29"
tags: [nuxt, nitro, pnpm, monorepo, arquitectura]
draft: false
---

[Digital Writers](https://digitalwriters.art) publica boletines. Cada boletín tiene su propio diseño, sus propios componentes y su propio build, porque más adelante queremos exportar cada uno como pieza independiente (un NFT). Aun así, para los lectores, para Google y para la analítica tiene que verse como **un solo sitio**.

La solución: **un monorepo pnpm con varias apps Nuxt estáticas que comparten un layer**. Este artículo es una referencia para quien llegue nuevo al proyecto.

## El mapa

```
dw/
├─ package.json            scripts globales (sin dependencias de Nuxt)
├─ pnpm-workspace.yaml     declara qué carpetas son paquetes del workspace
├─ pnpm-lock.yaml          UN solo lockfile para todo
├─ justfile                atajos: just dev bulletin-01, just preview, just release index
├─ apps/
│  ├─ index/               hub → se publica en /
│  ├─ bulletin-00/         boletín 0 → /bulletin/0/
│  └─ bulletin-01/         boletín 1 → /bulletin/1/
└─ packages/
   └─ layer-site/          @dw/layer-site: lo común (GTM, cookies, SEO, OG)
```

En producción, cada app se genera por separado (`nuxt generate`) y se sube con `rclone` a su carpeta del servidor. El servidor solo entrega archivos: no hay backend.

```mermaid
flowchart LR
  L[packages/layer-site] -- extends --> I[apps/index]
  L -- extends --> B0[apps/bulletin-00]
  L -- extends --> B1[apps/bulletin-01]
  I -- generate --> O1["/ "]
  B0 -- generate --> O2["/bulletin/0/"]
  B1 -- generate --> O3["/bulletin/1/"]
```

## Decisiones técnicas

| Decisión | Por qué |
|---|---|
| Una app Nuxt por boletín, no una app con muchas rutas | Cada boletín puede tener su CSS, sus componentes y sus versiones sin afectar a los demás, y su build se puede exportar solo. |
| Un repo, no submódulos | Cambiar el layer compartido es un solo commit, y pnpm workspaces no se lleva bien con submódulos. Para exportar se usa el **build**, no el repo. |
| `app.baseURL: '/bulletin/N/'` en cada boletín | Así todas las URLs, assets y enlaces de esa app quedan bajo su carpeta del dominio. |
| Lo común va en un [layer de Nuxt](/blog/que-son-los-layers-de-nuxt) | GTM con consentimiento, canonical, schema.org, sitemap e imágenes OG se escriben una vez y se heredan. |
| Sitio 100% estático | Sin servidor en producción, la superficie de ataque es menor. |

## ¿Cómo funciona cada app si no tiene la estructura del proyecto principal?

Esta es la pregunta clave. **Cada carpeta de `apps/` es un proyecto Nuxt completo.** Tiene su `package.json`, su `nuxt.config.ts` y su carpeta `app/`. Puedes entrar y ejecutarlo como cualquier proyecto Nuxt:

```bash
cd apps/bulletin-01 && pnpm dev     # o, desde la raíz: just dev bulletin-01
```

Lo único que una app no tiene adentro son **las dependencias instaladas**, y eso lo resuelve pnpm:

1. Al ejecutar `pnpm install` en cualquier lugar, pnpm sube por las carpetas hasta encontrar `pnpm-workspace.yaml`. Desde ahí instala **todo el workspace de una vez** con un único `pnpm-lock.yaml`.
2. Los paquetes reales se guardan una sola vez en `node_modules/.pnpm/` de la raíz.
3. Cada app recibe su propio `node_modules/` con **symlinks** solo a lo que declara su `package.json`. Por ejemplo, `apps/bulletin-01/node_modules/nuxt` apunta a `../../../node_modules/.pnpm/nuxt@4.7.1…/node_modules/nuxt`.

Así, Node y Nuxt resuelven los imports igual que en un proyecto suelto: buscan en el `node_modules` de la app y lo encuentran. La app no "sabe" que está en un monorepo.

Más sobre este modelo: [Workspaces de pnpm](https://pnpm.io/workspaces) y [por qué pnpm usa symlinks](https://pnpm.io/symlinked-node-modules-structure).

## ¿Dónde se define `@dw/layer-site`?

En `packages/layer-site/package.json`:

```json [packages/layer-site/package.json]
{
  "name": "@dw/layer-site",
  "private": true,
  "main": "./nuxt.config.ts",
  "dependencies": { "@nuxt/scripts": "…", "@nuxtjs/sitemap": "…", "nuxt-og-image": "…" },
  "peerDependencies": { "nuxt": "^4.0.0" }
}
```

- **`name`** es el nombre con el que lo importan las apps. El prefijo `@dw/` es solo una convención: no está publicado en npm (`private: true`).
- **`main`** apunta a su `nuxt.config.ts`. Ahí es donde Nuxt entra cuando una app lo extiende.

Cada app lo declara como dependencia del workspace:

```json [apps/bulletin-01/package.json]
"dependencies": { "@dw/layer-site": "workspace:*", "nuxt": "^4.7.1" }
```

Y lo extiende en su configuración:

```ts [apps/bulletin-01/nuxt.config.ts]
export default defineNuxtConfig({
  extends: ['@dw/layer-site'],
  app: { baseURL: '/bulletin/1/' },
})
```

`workspace:*` le indica a pnpm que no lo busque en npm y que cree un symlink: `apps/bulletin-01/node_modules/@dw/layer-site → packages/layer-site`. Luego `extends` resuelve el nombre como un import normal, llega a la carpeta del layer y fusiona su `app/`, su `server/` y su configuración con los de la app. Cómo funciona esa fusión se explica en [Qué son los layers de Nuxt](/blog/que-son-los-layers-de-nuxt).

**Límite de la independencia:** si copias `apps/bulletin-01` fuera del monorepo, `workspace:*` ya no resuelve. Para sacarla habría que publicar el layer (npm o git) o cambiar `extends` por una ruta o un repo: los layers aceptan `extends: ['github:org/repo']`.

## Cómo se gestionan las dependencias

- **Cada `package.json` declara lo que usa ese paquete.** El layer declara sus módulos (`@nuxt/scripts`, `@nuxtjs/sitemap`, `nuxt-schema-org`, `nuxt-og-image`), así que las apps **no** los repiten. Cada boletín declara lo suyo, por ejemplo `@nuxt/content`.
- **`nuxt` y `vue` los declara cada app, y el layer los pone como `peerDependencies`.** Así hay una sola copia de Nuxt por app y el layer usa la de quien lo extiende.
- **El `package.json` de la raíz no tiene dependencias de Nuxt**, solo scripts: `pnpm generate` ejecuta `generate` en todas las apps con `pnpm -r --filter './apps/*'`.
- **`pnpm-workspace.yaml`** lista los paquetes (`apps/*`, `packages/*`) y qué dependencias pueden ejecutar scripts de instalación (`allowBuilds`: esbuild, sharp, better-sqlite3…).
- Para agregar una dependencia a una sola app: `pnpm --filter dw-bulletin-01 add paquete`.

## Dónde entra Nuxt y dónde entra Nitro

Nuxt tiene dos motores, y en este proyecto conviene saber cuál toca cada carpeta:

| | Nuxt (la app Vue) | Nitro (el motor de servidor y de build) |
|---|---|---|
| Carpetas | `app/` (pages, layouts, components, composables, plugins), `content/` | `server/` (plugins, routes, api) |
| Configuración | casi todo `nuxt.config.ts` | la clave `nitro:`, `routeRules` |
| Cuándo corre | en el navegador, y también en el servidor durante el prerender | **solo durante el build** (aquí no hay servidor en producción) |
| Ejemplo aquí | `layer-site/app/plugins/dw-tracking.client.ts` carga GTM tras el consentimiento | `layer-site/server/plugins/dw-sitemap.ts` corrige las URLs del sitemap |

Dos ajustes de Nitro concretos:
- `apps/index` usa `nitro.prerender.ignore: ['/bulletin']` para que el crawler del prerender no intente generar páginas de otras apps.
- `apps/bulletin-01` usa `nitro.output.publicDir: '.output/1'` para cambiar la carpeta de salida.

Para profundizar: [Directorio `app/`](https://nuxt.com/docs/guide/directory-structure/app), [Directorio `server/`](https://nuxt.com/docs/guide/directory-structure/server) y la [documentación de Nitro](https://nitro.build).

## Cómo se ve como un solo sitio

Todo lo transversal vive en el layer, así que cada app lo hereda:
- **Mismo `site.url`** en todas las apps ([nuxt-site-config](https://nuxtseo.com/docs/site-config/getting-started/introduction)), lo que da canonical y `og:url` absolutos.
- **El mismo `WebSite`/`Organization` de schema.org** en todas.
- **Un sitemap por app**, enlazados desde un `sitemap_index.xml` en el hub.
- **Una cookie de consentimiento con `path=/`**: si aceptas en el home, también vale en `/bulletin/1/`.
- **El mismo contenedor de Google Tag Manager**: GA4 ve un solo dominio.

Detalles en [OpenGraph e imágenes para compartir en Nuxt](/blog/opengraph-en-nuxt-con-nuxt-seo).

## Comandos del día a día

```bash
pnpm install                # instala todo el workspace
just dev bulletin-01        # dev server de una app (con recarga)
just preview                # genera todo y lo sirve junto como en producción
just serve                  # sirve lo ya generado, sin regenerar
just release bulletin-01    # genera y sube esa app
```

## Para seguir investigando

- [Qué son los layers de Nuxt y cómo funcionan](/blog/que-son-los-layers-de-nuxt)
- [Nuxt: Layers](https://nuxt.com/docs/getting-started/layers) · [Nuxt: Prerendering](https://nuxt.com/docs/getting-started/prerendering) · [`app.baseURL`](https://nuxt.com/docs/api/nuxt-config#baseurl)
- [pnpm: Workspaces](https://pnpm.io/workspaces) · [pnpm: protocolo `workspace:`](https://pnpm.io/workspaces#workspace-protocol-workspace)
- [Nitro](https://nitro.build) · [Git LFS: cuándo usarlo](/blog/git-lfs-cuando-usarlo) (las imágenes del monorepo van en LFS)
