---
title: "Challenge: mi primera app open source"
description: Las reglas del desafío, por qué elegí construir un CRM y cómo nació Clente CRM.
date: "2026-12-11"
tags: [open-source, nuxt, clentecrm]
---

Me puse un desafío: crear una app **completamente open source**. No un experimento de fin de semana ni un *todo list* más, sino algo que se use de verdad.

## Las reglas

1. **Útil de verdad.** Tiene que ser algo que yo necesite y que un negocio real también necesite. Si nadie más que yo lo usaría, no cuenta.
2. **Web y autoalojable.** Una persona medianamente técnica debe poder levantarla por su cuenta, para ella o para su pyme, sin depender de mí.
3. **Stack con historia.** Tecnologías con años de desarrollo y una comunidad estable: nada que desaparezca en seis meses.
4. **Todo gratis.** Código, hosting del sitio, documentación y demo: sin pagar un peso.

Y el resultado se mide en cuatro entregables:

- Repositorio en GitHub
- Landing page
- Documentación
- Demo de la app

## El problema: los CRM con buen UX tienen precio de lujo

Para mi propio negocio necesitaba algo simple: saber **qué oportunidades tengo, en qué etapa están y a quién tengo que llamar hoy**. Eso es un CRM.

Probé de todo y siempre terminaba en el mismo lugar:

- **$ por usuario, por mes.** Cada persona nueva en el equipo es una factura nueva. Crecer no debería castigarte.
- **Plantillas grises.** Las opciones gratuitas parecen hojas de cálculo de 2009. Nadie quiere abrirlas.
- **Tus datos, su nube.** La cartera de clientes, lo más valioso de una pyme, vive en un servidor que no controlas.

Un CRM no es un lujo: es la columna vertebral de cualquier negocio. Debería ser de todos. Así que me cansé de pagar por uno e hice el mío.

## Clente CRM

[Clente CRM](https://molavec.github.io/clente-crm/) es un CRM pequeño, rápido y autoalojado para equipos que no necesitan un monstruo:

- **Tablero en carriles:** arrastra deals entre etapas, contrae las que no te interesan y mira los KPIs del pipeline.
- **Probabilidad por etapa**, ajustable a mano en cada deal.
- **Listas con filtros, orden, columnas y vistas guardadas** para deals, contactos y empresas.
- **Fichas** de deal, contacto y empresa con notas y edición en línea.
- **Agentes IA vía MCP:** conecta tu asistente para que cree leads o registre notas por ti.
- **Login opcional** (email o Google) para cuando el servidor queda expuesto a internet.

## El stack

| Pieza | Elección | Por qué |
| --- | --- | --- |
| Framework | **Vue + Nuxt 4** | Frontend, API y rutas en un solo proyecto. Años de historia y una comunidad enorme. |
| Estilos | **daisyUI** sobre Tailwind | Componentes bonitos sin pelearse con CSS, y temas listos. |
| Base de datos | **PostgreSQL** | La opción aburrida y correcta. |
| ORM | **Drizzle** | Esquema tipado en TypeScript y migraciones versionadas. |
| Sitio público | **Docus** (Nuxt Content) | Landing, documentación y blog con Markdown. |

Con Vue, construir componentes que se sienten vivos es ridículamente simple: un `ref`, un `computed` y un par de líneas de plantilla, y tienes una tarjeta que se mueve y recalcula tu pipeline al instante.

## Levantarlo uno mismo

Esta era la regla más importante. Con Docker no hace falta Node ni clonar el repositorio:

```bash
mkdir clente-crm && cd clente-crm
curl -fsSLO https://raw.githubusercontent.com/molavec/clente-crm/main/deploy/docker-compose.yml
curl -fsSL https://raw.githubusercontent.com/molavec/clente-crm/main/deploy/.env.example -o .env
# Edita .env: define POSTGRES_PASSWORD y MCP_API_KEY (openssl rand -hex 32)
docker compose up -d
```

Abres `http://localhost:3000` y listo: las migraciones y los datos iniciales se aplican solos al arrancar. La imagen se publica automáticamente en GitHub Container Registry con cada cambio en `main` y con cada versión etiquetada.

Para quien prefiera no usar contenedores, también se puede compilar y servir con Node (`pnpm build` y `node .output/server/index.mjs`).

## Los entregables, y cuánto costaron

| Entregable | Dónde vive | Costo |
| --- | --- | --- |
| Repositorio público | [github.com/molavec/clente-crm](https://github.com/molavec/clente-crm) | $0 |
| Landing page | [molavec.github.io/clente-crm](https://molavec.github.io/clente-crm/), en GitHub Pages | $0 |
| Documentación | Mismo sitio, en [/docs](https://molavec.github.io/clente-crm/docs/primeros-pasos/introduccion) | $0 |
| Demo | Vercel + PostgreSQL en Neon, plan gratuito | $0 |
| Imagen Docker | GitHub Container Registry | $0 |

La demo corre en modo especial: el servidor MCP está desactivado y un cron de Vercel reinicia los datos todos los días, así cualquiera puede jugar sin romperle nada al siguiente.

## Licencia: AGPLv3

Elegí la **GNU AGPLv3**. Puedes usarlo, modificarlo y autoalojarlo gratis, también para tu negocio. La única condición es que si ofreces una versión modificada a otras personas, incluso a través de la red, compartas el código y mantengas visibles el enlace "Código fuente" y la atribución "Powered by Clente CRM".

Me pareció el equilibrio justo: libre para quien lo usa, pero sin que alguien lo cierre y lo revenda como propio.

## Lo que sigue

El challenge está cumplido, pero la app recién empieza. Si tienes una pyme y te sirve, pruébalo; si encuentras un bug o quieres una función, abre un issue o un pull request. Las contribuciones son bienvenidas.

- Sitio y docs: [molavec.github.io/clente-crm](https://molavec.github.io/clente-crm/)
- Código (repo público): [github.com/molavec/clente-crm](https://github.com/molavec/clente-crm)
