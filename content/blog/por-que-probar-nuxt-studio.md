---
title: Nuxt Studio, editar tu sitio Nuxt sin tocar el editor de código
description: Las características de Nuxt Studio que más me gustaron y por qué vale la pena probarlo en tu proyecto con Nuxt Content.
date: "2026-12-12"
tags: [nuxt, nuxt-studio, nuxt-content]
---

Escribir posts en Markdown dentro de VS Code funciona, pero tiene algo de fricción: abrir el proyecto, buscar el archivo, recordar el frontmatter y revisar cómo se ve. **Nuxt Studio** elimina esa fricción. Es un editor visual que vive *dentro de tu propio sitio*, y lo instalé en este blog en un minuto.

```bash
npx nuxi module add nuxt-studio
```

Esto es lo que más me gustó.

## 1. Editas sobre tu sitio real

Abres `/_studio` y aparece un panel lateral junto a tu página. Lo que escribes se ve al instante con tus estilos, tus componentes y tu tema. No hay una vista previa aproximada: es tu sitio.

## 2. Un editor visual que entiende Markdown

Títulos, listas, enlaces, negritas y bloques de código con selector de lenguaje y nombre de archivo. Se edita como en un procesador de texto, pero el resultado sigue siendo Markdown limpio en tu repositorio. Y si prefieres el texto plano, puedes cambiar al modo código en cualquier momento.

## 3. El frontmatter deja de ser un problema

En *Page Settings* editas el título, la descripción, la fecha o los tags con un formulario. Studio respeta el esquema de tus colecciones de Nuxt Content, así que no hay que recordar qué campos existen ni pelear con la indentación del YAML.

## 4. Gestor de medios

La pestaña *Media* permite subir y elegir imágenes sin copiarlas a mano a la carpeta `public/`. Eso sí, si publicas en GitHub Pages conviene comprimirlas antes; lo explico en [Archivos e imágenes en GitHub Pages](/blog/archivos-e-imagenes-en-github-pages).

## 5. Tus cambios son commits en Git

No hay base de datos ni CMS externo: el contenido sigue siendo archivos en tu repo. Antes de publicar, Studio muestra un diff de cada archivo modificado y, al confirmar, crea el commit en GitHub. Si tienes CI/CD, el sitio se vuelve a publicar solo.

## 6. Funciona en local sin configurar nada

Con `pnpm dev`, Studio edita directamente los archivos del proyecto (*Using local filesystem*). No necesitas OAuth ni servidor para empezar a usarlo. Así lo uso yo, porque este blog vive en GitHub Pages (lo cuento en [este post](/blog/nuxt-studio-en-github-pages)).

## 7. Es un módulo open source

Se instala como cualquier módulo de Nuxt, sin cuentas ni suscripciones. Está traducido a decenas de idiomas, español incluido, y sigue el modo claro u oscuro de tu sitio con muy poco esfuerzo.

## Pruébalo

Si ya usas **Nuxt Content**, probarlo te lleva un comando y un `pnpm dev`. En el peor caso, lo quitas de `modules` y todo sigue igual, porque tu contenido nunca dejó de ser Markdown. En el mejor, escribir vuelve a ser lo único en lo que piensas.
