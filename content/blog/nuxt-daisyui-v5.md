---
title: Nuxt 4 + daisyUI 5 en cinco minutos
description: Configuración mínima con Tailwind v4, el plugin de Vite y temas claro/oscuro sin parpadeo.
date: "2026-12-09"
tags: [nuxt, css, tailwind]
---

Con Tailwind v4 ya no hay `tailwind.config.js`: todo vive en el CSS.

```css
@import "tailwindcss";
@plugin "daisyui" {
  themes: light --default, dark --prefersdark;
}
```

Para evitar el parpadeo al cargar, un pequeño script en el `<head>` aplica `data-theme` antes del primer pintado.
