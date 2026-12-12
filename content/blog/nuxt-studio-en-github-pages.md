---
title: ¿Se puede usar Nuxt Studio en GitHub Pages?
date: '2026-12-12'
description: Por qué el editor de Nuxt Studio no funciona en un sitio estático y tres formas de usarlo sin dejar GitHub Pages.
draft: false
tags:
  - nuxt
  - nuxt-studio
  - github-pages
---

Instalé [Nuxt Studio](https://nuxt.studio) en este blog para editar los posts desde el navegador. Instalarlo es fácil:

```bash
npx nuxi module add nuxt-studio
```

Después se le indica a qué repositorio debe guardar los cambios:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/content', 'nuxt-studio'],
  studio: {
    repository: {
      provider: 'github',
      owner: 'molavec',
      repo: 'molavec.github.io',
      branch: 'main',
    },
  },
})
```

Pero este sitio está en **GitHub Pages**, y ahí aparece un problema.

## El problema: Studio necesita un servidor

Studio no es solo una interfaz. Para iniciar sesión con GitHub y guardar cambios usa rutas que corren en un servidor (`/__nuxt_studio/auth/...`). GitHub Pages solo sirve archivos estáticos, y con `nuxt generate` esas rutas no existen. Así que `/_studio` no funciona en el sitio publicado.

La respuesta corta es **no**: no se puede usar Studio directamente en GitHub Pages. Pero hay alternativas.

## Opción 1: usarlo solo en local

Con `pnpm dev`, Studio edita directamente los archivos `.md` del proyecto, sin login ni OAuth. Después se hace commit y push como siempre, y GitHub Actions publica en Pages.

Es la opción más simple, y no requiere más infraestructura.

## Opción 2: Pages para el público y una copia para editar

1. El sitio público sigue en GitHub Pages.
2. Se despliega el mismo repo en modo servidor (`nuxt build`) en un plan gratuito de Vercel, Netlify o Cloudflare.
3. Esa copia se usa solo para entrar a `/_studio`. Al guardar, Studio hace un commit en `main`, eso dispara el GitHub Action y Pages se actualiza.

Hace falta crear una GitHub OAuth App y definir en ese hosting las variables:

```bash
STUDIO_GITHUB_CLIENT_ID=...
STUDIO_GITHUB_CLIENT_SECRET=...
```

Así se puede editar desde cualquier navegador, incluso desde el móvil, sin cambiar dónde vive el sitio.

## Opción 3: mudar todo el sitio

Mover el sitio completo a Vercel, Netlify o Cloudflare y dejar GitHub Pages. Es lo más directo si no hay una razón para quedarse en Pages.

## Conclusión

Por ahora me quedo con la **opción 1**: edito en local con Studio y publico con un push. Si algún día quiero escribir desde el móvil, la opción 2 permite hacerlo sin dejar GitHub Pages.
