---
title: OpenGraph e imágenes para compartir en Nuxt, incluso en GitHub Pages
description: Cómo agregué etiquetas OpenGraph, imágenes OG generadas automáticamente, sitemap y robots a este blog estático con Nuxt SEO.
date: "2026-12-12T18:00"
tags: [nuxt, seo, opengraph, github-pages]
---

Cuando compartes un enlace en LinkedIn, X o WhatsApp, aparece una tarjeta con título, descripción e imagen. Esa tarjeta sale de las etiquetas **OpenGraph** de la página. Sin ellas, tu enlace se ve como texto plano y llama mucho menos la atención.

Este blog no las tenía. Así las agregué.

## Las etiquetas no necesitan módulo

Nuxt ya trae `useSeoMeta`. En cada artículo basta con:

```ts
useSeoMeta({
  title: () => `${post.value?.title} · Miguel Olave`,
  description: () => post.value?.description,
  ogTitle: () => post.value?.title,
  ogDescription: () => post.value?.description,
  ogType: 'article',
  articlePublishedTime: () => post.value?.date,
  articleTag: () => post.value?.tags,
  twitterCard: 'summary_large_image',
})
```

Lo difícil son otras dos cosas:

1. **La imagen.** Cada post necesita su propia imagen de 1200×630, y hacerlas a mano no escala.
2. **Las URLs absolutas.** `og:image` y `og:url` deben llevar el dominio completo; una ruta relativa no sirve.

## Nuxt SEO

Para eso instalé [Nuxt SEO](https://nuxtseo.com), que agrupa varios módulos:

```bash
npx nuxi module add @nuxtjs/seo
```

La configuración clave es `site`. Con ella, todas las URLs se vuelven absolutas:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxtjs/seo'],
  site: {
    url: 'https://molavec.github.io',
    name: 'Miguel Olave',
    defaultLocale: 'es',
  },
  ogImage: { defaults: { width: 1200, height: 630 } },
  robots: { disallow: ['/demo', '/_studio'] },
  sitemap: { exclude: ['/demo/**'] },
})
```

Además de las imágenes OG, me dio gratis `sitemap.xml` y `robots.txt`.

## Imágenes OG desde un componente Vue

`nuxt-og-image` dibuja la imagen a partir de un componente Vue. El sufijo del archivo indica qué motor la renderiza; yo usé **Satori**:

```bash
pnpm add -D satori @resvg/resvg-js
```

La plantilla vive en `app/components/OgImage/Blog.satori.vue`. Es un componente normal con props y clases tipo Tailwind:

```vue
<script setup lang="ts">
withDefaults(defineProps<{ title?: string, description?: string, kicker?: string }>(), {
  title: 'Miguel Olave',
  description: '',
  kicker: 'molavec.github.io',
})
</script>

<template>
  <div class="flex flex-col justify-between"
       style="box-sizing:border-box;width:1200px;height:630px;padding:56px 64px;background-color:#0f172a;color:#f8fafc">
    <span class="text-3xl font-bold" style="color:#a5b4fc">~/molavec</span>
    <div class="flex flex-col">
      <div class="text-6xl font-bold leading-tight">{{ title }}</div>
      <div v-if="description" class="mt-5 text-2xl" style="color:#cbd5e1">{{ description }}</div>
    </div>
    <!-- avatar, nombre y fecha -->
  </div>
</template>
```

Y en cada artículo:

```ts
defineOgImage('Blog', {
  title: post.value?.title,
  description: post.value?.description,
  kicker: formatDate(post.value?.date ?? ''),
})
```

## Funciona en GitHub Pages

Podría parecer que generar imágenes necesita un servidor, pero no. Con `nuxt generate`, las imágenes se crean **durante el build** y se guardan como PNG en `/_og/`, junto al resto del sitio. GitHub Pages las sirve como cualquier otro archivo estático.

```html
<meta property="og:image" content="https://molavec.github.io/_og/s/o_d248d35757e441b4.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
```

## Tres tropiezos

- **Faltaba el motor.** El build falló hasta que instalé `satori` y `@resvg/resvg-js`. Por suerte, el error indicaba exactamente qué comando ejecutar.
- **El pie de la imagen salía cortado.** Satori sumaba el *padding* a la altura fija, así que el contenido medía más de 630 px. Se arregla con `box-sizing: border-box`.
- **Caché.** Las imágenes se guardan en `.nuxt/cache/og-image`. Si cambias la plantilla y no ves el cambio, borra esa carpeta antes de compilar.

## Cómo comprobarlo

Antes de compartir, revisa la vista previa con alguna herramienta que lea OpenGraph, como el [Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/). También sirve para que LinkedIn olvide una versión anterior que tenía en caché.

Si te interesa cómo manejo las imágenes de este sitio, lo cuento en [Archivos e imágenes en GitHub Pages](/blog/archivos-e-imagenes-en-github-pages).
