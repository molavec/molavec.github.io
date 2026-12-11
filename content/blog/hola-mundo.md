---
title: Hola mundo, otra vez
description: Por qué vuelvo a escribir y qué vas a encontrar aquí.
date: "2026-12-01"
tags: [meta]
---

Este blog es un cuaderno público. Aquí voy a dejar notas cortas sobre lo que construyo y aprendo: Nuxt, TypeScript, integraciones con IA y algo de infraestructura.

El sitio usa **Nuxt Content** para los artículos en Markdown y **daisyUI 5** sobre Tailwind v4 para el estilo.

```ts
const posts = await queryCollection('blog').order('date', 'DESC').all()
```
