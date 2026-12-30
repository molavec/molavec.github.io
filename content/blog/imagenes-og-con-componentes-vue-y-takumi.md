---
title: "Imágenes OG automáticas en Nuxt: componentes Vue que se convierten en fotos"
description: Cómo funciona nuxt-og-image, qué es Takumi y cómo crear plantillas que generan una imagen para compartir por cada página, sin abrir un editor gráfico.
date: "2026-12-30"
tags: [nuxt, opengraph, takumi, seo, vue]
draft: false
---

Todo sitio necesita imágenes para compartir: esa tarjeta de 1200×630 que aparece al pegar un enlace en WhatsApp, LinkedIn o X. Hacerlas a mano, una por artículo, es de esas tareas que siempre quedan para después.

En Nuxt se pueden automatizar. **Diseñas un componente Vue y, al generar el sitio, sale una imagen por cada página.** Esta la hizo un componente:

![Imagen OG de Adicción: el título a la izquierda y tres reels como polaroids a la derecha](/img/og-componentes/adiccion.webp)

## La idea en un minuto

La imagen OG es un componente mientras la diseñas y un archivo cuando la publicas:

```mermaid
flowchart LR
  A["Página: defineOgImage()"] -->|título, descripción| B["Componente .takumi.vue"]
  B --> C["Takumi lo dibuja"]
  C --> D["Archivo PNG o JPEG"]
  D --> E["Etiqueta og:image"]
```

Las redes no ejecutan Vue: solo leen la etiqueta `og:image` y descargan la imagen que indica. Por eso el componente se "fotografía" antes.

## Quién hace qué

| Pieza | Su trabajo |
|---|---|
| **OpenGraph** | El estándar: etiquetas como `og:title` y `og:image` que leen las redes |
| **nuxt-og-image** | El módulo de Nuxt: conecta tus páginas con las plantillas, genera los archivos y agrega las etiquetas |
| **Takumi** | El motor de dibujo: recibe HTML con estilos y devuelve una imagen |
| **Tu componente** | El diseño |

O sea, la automatización la hace el módulo. Takumi es la herramienta que usa por dentro para dibujar.

## Qué es Takumi

[Takumi](https://github.com/kane50613/takumi) es un motor escrito en Rust que convierte HTML y CSS en una imagen **sin abrir un navegador**. Calcula dónde va cada elemento y pinta los píxeles directamente.

`nuxt-og-image` puede dibujar con tres motores:

| Motor | Cómo trabaja | Cuándo usarlo |
|---|---|---|
| **Takumi** | Dibuja directo a PNG, JPEG o WebP | Por defecto; es el que recomienda el módulo |
| **Satori** | Pasa primero por SVG | Si ya lo tienes funcionando |
| **Browser** | Captura de pantalla con un navegador real | Si necesitas todo el CSS; solo sirve al prerenderizar |

Este blog usa Satori; lo cuento en [OpenGraph e imágenes para compartir en Nuxt](/blog/opengraph-en-nuxt-con-nuxt-seo).

## Paso a paso

### 1. Instalar

```bash
npx nuxt module add og-image
npx nuxt-og-image enable takumi
```

El segundo comando instala el motor. Sin uno, el módulo no genera imágenes.

### 2. Configurar

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ['nuxt-og-image'],
  site: {
    url: 'https://midominio.com', // og:image necesita URLs absolutas
    name: 'Mi sitio',
  },
  ogImage: {
    zeroRuntime: true, // solo para sitios estáticos
    defaults: { width: 1200, height: 630 },
  },
})
```

Con `zeroRuntime`, las imágenes se generan solo en el build y el código que las dibuja no llega al servidor. A cambio, una página que no esté prerenderizada se queda sin imagen.

### 3. Crear la plantilla

Va en `components/OgImage/` y termina en `.takumi.vue`. Ese sufijo le dice al módulo qué motor usar.

```vue [app/components/OgImage/Portada.takumi.vue]
<script setup lang="ts">
const {
  title = 'Mi sitio',
  description = '',
} = defineProps<{ title?: string, description?: string }>()

// Los títulos largos se achican para que quepan
const titleSize = computed(() => title.length > 45 ? 56 : 84)
</script>

<template>
  <div
    class="w-full h-full flex flex-col justify-between p-[64px]"
    style="background-color: #F3E600; color: #0A0A0F"
  >
    <div class="flex text-[28px] font-bold">midominio.com</div>
    <div class="flex flex-col">
      <div class="flex font-bold" :style="{ fontSize: `${titleSize}px`, lineHeight: 1.05 }">
        {{ title }}
      </div>
      <div class="mt-[24px] text-[32px]" style="line-clamp: 3; text-overflow: ellipsis">
        {{ description }}
      </div>
    </div>
  </div>
</template>
```

Las clases son tipo Tailwind y funcionan aunque no lo tengas instalado.

### 4. Usarla en las páginas

En `app.vue` defines la imagen por defecto:

```ts [app/app.vue]
defineOgImage('Portada', {
  title: 'Mi sitio',
  description: 'De qué se trata.',
})
```

Y cada artículo la reemplaza con sus datos:

```ts [app/pages/[slug].vue]
defineOgImage('Portada', {
  title: article.value.title,
  description: article.value.description,
})
```

Eso es todo. Al correr `nuxt generate`, cada artículo sale con su imagen. Si cambias un título, la imagen cambia en el siguiente build.

## Agregar una ilustración

Pon el archivo en `public/` y úsalo con `<img>`, siempre con ancho y alto:

```vue
<img src="/og-portada.jpg" width="630" height="630">
```

En el boletín #1 de [Digital Writers](https://digitalwriters.art), el texto y la ilustración parecen una sola pieza. En realidad son dos columnas, y el fondo de la izquierda repite el amarillo del dibujo:

![Imagen OG del boletín 1: título sobre amarillo junto a la ilustración de portada](/img/og-componentes/portada.webp)

## Una plantilla distinta para un artículo especial

Creas otro componente y usas su nombre:

```ts
defineOgImage('Cubit', { title: 'El último suspiro de Cubit IA' })
```

Este cuento ocurre dentro de una consola, así que su imagen también. El *glitch* son dos sombras de texto, una roja y una azul, más un resplandor verde:

```css
text-shadow: -5px 0 0 #ff0033, 5px 0 0 #0066ff, 0 0 28px #00ff41;
```

![Imagen OG de Cubit IA: consola negra con el título en blanco y efecto glitch](/img/og-componentes/cubit.webp)

## Qué funciona y qué no

La plantilla es un componente Vue, pero no vive en un navegador.

| Sí | No |
|---|---|
| Props, `computed`, `v-if`, `v-for` | Clics, scroll, `onMounted` |
| Flexbox, grid, posición absoluta | Animaciones: la imagen es un solo cuadro |
| Degradados, sombras, rotaciones | Los estilos globales de tu sitio |
| Imágenes locales | Video o canvas |

Por eso conviene hacer un componente especial para la imagen, en vez de reutilizar uno de la página.

## Detalles que ahorran tiempo

- **El peso.** Con ilustraciones, un PNG puede acercarse a 1 MB, y algunas apps no muestran imágenes pesadas. Con `ogImage.defaults.extension: 'jpeg'`, las del boletín #1 bajaron de casi 1 MB a unos 220 KB.
- **Los colores van en la plantilla.** Si cambias la paleta del sitio, actualízala también ahí.
- **Valores dinámicos con `:style`.** Una clase armada al vuelo, como `bg-${color}`, puede no resolverse bien.
- **La fuente.** Por defecto se usa Inter. Para otra, agrega `@nuxt/fonts` y declárala con `global: true`:

  ```ts [nuxt.config.ts]
  fonts: {
    families: [{ name: 'JetBrains Mono', weights: [400, 700], global: true }],
  }
  ```

- **Las redes guardan copias.** Después de publicar un cambio, pueden mostrar la imagen anterior por un tiempo. El [Sharing Debugger de Facebook](https://developers.facebook.com/tools/debug/) y el [Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/) permiten pedir que la lean de nuevo.

## Verla mientras la diseñas

Con `nuxt dev`, abre Nuxt DevTools (`Shift` + `Alt` + `D`) y busca **OG Image**. La vista previa se actualiza al guardar el componente. Si la pestaña no aparece, instala el paquete que la muestra y reinicia:

```bash
pnpm add -D nuxtseo-devtools-host@^1
```

## Resumen para la próxima vez

1. Instala el módulo y activa Takumi.
2. Define `site.url`.
3. Crea `components/OgImage/Portada.takumi.vue`.
4. Llama a `defineOgImage('Portada', {...})` en `app.vue` y en los artículos.
5. Corre `nuxt generate` y revisa las imágenes en `_og/`.

La documentación completa está en [nuxtseo.com](https://nuxtseo.com/docs/og-image/getting-started/installation).
