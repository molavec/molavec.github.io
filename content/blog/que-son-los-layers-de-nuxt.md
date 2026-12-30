---
title: "Qué son los layers de Nuxt y cómo funcionan"
description: Un layer es un proyecto Nuxt parcial que otros proyectos heredan con extends. Qué puede contener, cómo se fusiona con tu app, quién gana cuando hay conflicto y cómo compartirlo desde un monorepo, git o npm.
date: "2026-12-29"
tags: [nuxt, layers, arquitectura]
draft: false
---

Un **layer** es un proyecto Nuxt (completo o parcial) que otro proyecto **hereda** con una línea en `nuxt.config.ts`:

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  extends: ['@dw/layer-site'],
})
```

Desde ese momento, tu app tiene los componentes, composables, plugins, páginas, rutas de servidor y configuración del layer, como si estuvieran en tus carpetas. No hay que registrar ni importar nada.

Lo uso en [Digital Writers](/blog/varios-proyectos-nuxt-un-solo-sitio-monorepo-pnpm) para que varias apps Nuxt independientes compartan el banner de cookies, Google Tag Manager, el SEO y las imágenes OG.

## Qué puede contener un layer

Lo mismo que un proyecto Nuxt. Como mínimo, un `nuxt.config.ts`:

```
layer-site/
├─ nuxt.config.ts        obligatorio: módulos, runtimeConfig, site…
├─ package.json          si se comparte como paquete (name, main, dependencies)
├─ app/
│  ├─ components/        autoimportados en la app que extiende
│  ├─ composables/       autoimportados
│  ├─ plugins/           se ejecutan en la app que extiende
│  ├─ layouts/  pages/   también se heredan (cuidado con las rutas)
│  └─ app.config.ts
├─ server/               lado Nitro: plugins, api, routes, middleware
└─ public/               archivos estáticos
```

Un layer puede ser solo configuración (por ejemplo, módulos y opciones de SEO) o un "tema" completo con páginas y layouts.

## Cómo se fusiona con tu app

Nuxt arma una lista ordenada: **tu app primero, después cada layer en el orden de `extends`**. Los layers también pueden extender otros layers. Con esa lista:

| Qué | Cómo se combina | Quién gana |
|---|---|---|
| `nuxt.config.ts` | Fusión profunda con [defu](https://github.com/unjs/defu): objetos se mezclan; los arrays se concatenan | La app sobre el layer |
| `modules` | Se suman | Corren los de todos |
| `app/components`, `composables`, `utils` | Se escanean todos los directorios | Si hay mismo nombre, el de la app |
| `app/pages`, `layouts` | Se suman las rutas | Misma ruta o nombre: la app |
| `app/plugins` | Se suman | Los del layer corren antes |
| `server/` (Nitro) | Se suman plugins, rutas y api | Misma ruta: la app |
| `public/` | Se suman | Mismo archivo: la app |
| `app.config.ts` | Fusión profunda | La app |

La regla general: **la app manda, el layer pone los valores por defecto.**

```mermaid
flowchart TB
  A["app (prioridad alta)"] --> M[Resultado final]
  L1["layer 1"] --> M
  L2["layer 2 (prioridad baja)"] --> M
```

### Ejemplo: sobrescribir un componente

El layer trae `app/components/DwConsentBanner.vue`, que tiene estilos neutros. Si un boletín quiere un banner con su propia estética, crea **un archivo con el mismo nombre** en su propio `app/components/`. Nuxt usa el de la app y no hace falta tocar el layer.

Para cambios más pequeños, conviene dejar en el layer **variables CSS** (`--dw-consent-bg`) o **slots**, así la app solo cambia lo que necesita.

### Ejemplo: sobrescribir configuración

```ts [layer: nuxt.config.ts]
runtimeConfig: { public: { dwSite: { tracking: true, gtmId: 'GTM-XXXX' } } }
```

```ts [app: nuxt.config.ts]
runtimeConfig: { public: { dwSite: { tracking: false } } }  // gtmId se mantiene
```

## Rutas relativas dentro de un layer

Dentro del layer, `~` y `@` apuntan **a la app que lo extiende**, no al layer. Para referirte a archivos del propio layer en su `nuxt.config.ts`, usa una ruta absoluta:

```ts
import { fileURLToPath } from 'node:url'
const here = fileURLToPath(new URL('./', import.meta.url))
export default defineNuxtConfig({ css: [here + 'assets/base.css'] })
```

Los componentes, composables y plugins se registran solos, así que este problema aparece sobre todo con `css` y con rutas en la configuración.

## Cómo se referencia un layer

`extends` acepta varias fuentes:

```ts
extends: [
  '../base',                   // ruta local
  '@dw/layer-site',            // paquete: npm o workspace de pnpm
  'github:org/repo',           // repositorio git (vía giget)
  ['github:org/privado', { auth: process.env.GITHUB_TOKEN }],
]
```

En un **monorepo pnpm**, la opción más cómoda es la del paquete:
- El layer tiene `name` y `"main": "./nuxt.config.ts"` en su `package.json`.
- Las apps lo declaran con `"@dw/layer-site": "workspace:*"`.
- pnpm crea un symlink, así que un cambio en el layer se ve al instante en `nuxt dev` de cualquier app.

Dos detalles con las dependencias:
- **Los módulos que usa el layer van en el `package.json` del layer**, no en el de cada app. Si no, la app que lo extiende no los encuentra.
- **`nuxt` va como `peerDependency`** del layer, para que use la versión de la app y no haya dos copias.

## Cuándo usar un layer (y cuándo no)

**Úsalo** cuando varias apps comparten:
- módulos y su configuración (SEO, analítica, i18n),
- componentes de marca o un design system,
- plugins transversales (canonical, tracking),
- rutas de servidor comunes.

**Mejor no** cuando:
- es una sola app: basta con carpetas.
- lo compartido es lógica pura sin Nuxt: un paquete TypeScript normal es más simple.
- cada app necesita sobrescribir casi todo: el layer se vuelve un obstáculo.

## Para profundizar

- [Nuxt: Layers (guía)](https://nuxt.com/docs/getting-started/layers) y [Authoring Nuxt Layers](https://nuxt.com/docs/guide/going-further/layers)
- [Plantilla oficial de layer](https://github.com/nuxt/starter/tree/layer) para empezar uno desde cero
- [Varios proyectos Nuxt bajo un mismo dominio](/blog/varios-proyectos-nuxt-un-solo-sitio-monorepo-pnpm): el caso real que motivó este artículo
