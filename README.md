# molavec.github.io

Blog y página personal de **Miguel Olave**, fullstack developer (Vue / Nuxt · TypeScript · Node.js). Notas sobre código, arquitectura frontend e integraciones con IA.

🌐 **https://molavec.github.io**

## Stack

- [Nuxt 4](https://nuxt.com) + [Nuxt Content 3](https://content.nuxt.com): artículos en Markdown, sitio estático
- [Tailwind CSS 4](https://tailwindcss.com) + [daisyUI 5](https://daisyui.com): estilos y tema claro/oscuro
- [Shiki](https://shiki.style): resaltado de código (vía Nuxt Content)
- GitHub Actions + GitHub Pages: deploy automático

## Desarrollo

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm generate   # build estático en .output/public
pnpm preview    # previsualiza el build
```

## Publicar un artículo

Crea un archivo en `content/blog/`, por ejemplo `content/blog/mi-articulo.md`:

````md
---
title: Título del artículo
description: Resumen corto que aparece en los listados.
date: "2026-12-11"
tags: [nuxt, typescript]
draft: false
---

Contenido en Markdown.

```ts [ejemplo.ts]
console.log('hola')
```
````

- La URL queda como `/blog/mi-articulo`.
- Con `draft: true` el artículo no se publica.
- En los bloques de código, `[archivo]` después del lenguaje muestra el nombre de archivo en vez del lenguaje.

Haz push a `main` y el workflow `.github/workflows/deploy.yml` lo publica en aproximadamente un minuto.

## Estructura

```
app/
  assets/css/main.css        # Tailwind, daisyUI y temas light/dark
  composables/useSite.ts     # datos personales, proyectos, enlaces y helpers de posts
  composables/useTheme.ts    # selector de tema (guarda en localStorage)
  components/                # navbar, footer, toggle de tema, item de post
  components/content/        # overrides de Markdown (bloque de código con copiar)
  layouts/                   # default (contenedor) y bare (ancho libre)
  pages/
    index.vue                # home
    blog/                    # listado con filtro por tags y vista de artículo
    demo/                    # prototipos (no enlazados en el menú)
    [...slug].vue            # páginas sueltas de content/ (ej. /about)
content/
  about.md
  blog/*.md
content.config.ts            # colecciones `pages` y `blog`
```

Para cambiar la bio, los proyectos o los enlaces, edita `app/composables/useSite.ts`.
