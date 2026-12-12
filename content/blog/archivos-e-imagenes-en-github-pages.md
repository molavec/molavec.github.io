---
title: Archivos e imágenes en GitHub Pages, lo que conviene saber
description: Dónde poner las imágenes, cómo comprimirlas, cuándo hace falta baseURL y qué pasa si usas Git LFS en un sitio publicado en GitHub Pages.
date: "2026-12-12T16:00"
tags: [github-pages, nuxt, imagenes, git-lfs]
---

Hoy agregué mi foto al avatar del Home. Parecía trivial, pero me dejó varias preguntas sobre cómo tratar archivos e imágenes en un sitio publicado en **GitHub Pages**. Estas son las conclusiones.

## 1. Todo lo de `public/` se publica tal cual

En Nuxt, lo que pones en `public/` se copia sin cambios a la carpeta del build (`.output/public`), que es la que sube mi GitHub Action a Pages. Una imagen en `public/avatar.webp` queda disponible en `/avatar.webp`.

```vue
<img src="/avatar.webp" alt="Miguel Olave" width="384" height="384">
```

Poner `width` y `height` evita que la página "salte" mientras carga la imagen.

## 2. ¿Hace falta `baseURL`?

Depende del nombre del repositorio:

- **`usuario.github.io`**: el sitio se sirve en la raíz del dominio, así que `/avatar.webp` funciona sin configurar nada. Es mi caso.
- **Cualquier otro nombre**: el sitio vive en `usuario.github.io/nombre-repo/`, y las rutas absolutas como `/avatar.webp` se rompen. Hay que configurar:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  app: { baseURL: '/nombre-repo/' },
})
```

## 3. Comprime antes de subir

GitHub Pages sirve los archivos tal como los subes: no redimensiona ni comprime imágenes por ti. Lo que pesa la imagen en el repo es lo que descarga cada visitante.

Mi foto original era un PNG de 1280×1275 px. Para un avatar que se muestra a 80 px no tiene sentido enviar eso:

```bash
# Reducir y convertir a WebP, conservando la transparencia
convert avatar.png -resize 384x384 avatar-384.png
convert avatar-384.png -quality 85 avatar.webp
```

Resultado: **unos 9 KB**. Lo dejé a 384 px para que se vea nítido en pantallas de alta densidad.

Algunas reglas que sigo:

- **WebP o AVIF** para fotos, **SVG** para iconos y logos.
- Redimensionar a unas 2 o 3 veces el tamaño en que se muestra la imagen, no más.
- Si la imagen tiene fondo transparente, partir del PNG original. Un JPG pierde la transparencia y después hay que recortar el fondo a mano.

## 4. ¿Y Git LFS?

Lo consideré y lo descarté. Expliqué qué es LFS en el [artículo anterior](/blog/git-lfs-cuando-usarlo). En GitHub Pages hay que saber tres cosas más:

**Pages no lee LFS por su cuenta.** Con LFS, el repo guarda un puntero de texto en vez de la imagen. `actions/checkout` no descarga los archivos LFS por defecto, así que el build copiaría ese texto como si fuera la imagen, y el sitio la mostraría rota. Se arregla con:

```yaml
- uses: actions/checkout@v4
  with:
    lfs: true
```

**Los visitantes no consumen la cuota de LFS.** Al hacer el build, la imagen real se copia a la carpeta que publica Pages, y Pages la sirve desde ahí sin consultar LFS. Tengas 10 visitas o un millón, la cuota no cambia. La consumen los builds que descargan los archivos y los `clone` o `pull` del repo. Con la cuota gratuita de [10 GiB de ancho de banda al mes](https://docs.github.com/billing/managing-billing-for-git-large-file-storage/about-billing-for-git-large-file-storage), 200 KB de imágenes descargadas en 100 builds suman unos 20 MB: un 0,2% del límite.

**En un blog no compensa.** Con imágenes de entre 10 y 300 KB, el historial crece poco aunque acumules muchos posts. LFS agregaría configuración en el workflow y en cada clon a cambio de casi nada.

## 5. Lo que conviene revisar

- **Mayúsculas y minúsculas**: Pages distingue entre `Avatar.webp` y `avatar.webp`. En Windows o macOS puede funcionar en local y romperse al publicar.
- **Límites de Pages**: el sitio publicado tiene un tamaño máximo y un límite de tráfico mensual. Están en la documentación de GitHub Pages; con imágenes comprimidas, un blog queda muy lejos de ellos.
- **Caché**: después de reemplazar una imagen con el mismo nombre, el navegador puede seguir mostrando la vieja. Recarga sin caché con Ctrl+F5, o cambia el nombre del archivo.

## Conclusión

En GitHub Pages lo más importante es el peso de cada archivo: comprimir bien mejora la experiencia del lector y además mantiene el repo liviano. LFS queda para archivos realmente pesados.

Si además editas el contenido con Nuxt Studio, te puede interesar [cómo es editar este sitio con Studio](/blog/por-que-probar-nuxt-studio).
