---
title: "Las aplicaciones de Claude: Claude, Duet, Cowork y Code"
description: Un mapa rápido del ecosistema de Anthropic, qué hace cada aplicación, dónde se ejecuta y cuándo conviene usar cada una.
date: "2026-12-12T19:00"
tags: [ia, claude, anthropic, herramientas]
---

Claude ya no es solo un chat. Hoy el ecosistema de Anthropic tiene cuatro aplicaciones principales, cada una pensada para una forma distinta de trabajar:

- **Claude**: la app general.
- **Claude Duet**: un agente proactivo que trabaja en segundo plano.
- **Claude Cowork**: trabajo sobre tus archivos locales.
- **Claude Code**: la herramienta para desarrolladores.

A eso se suman las mini-apps que puedes crear con **Artifacts**. Este es el resumen que armé para ubicarme.

## 1. Claude (web, escritorio y móvil)

Es el asistente conversacional base. Está en [claude.ai](https://claude.ai/) y tiene apps para Windows, macOS, Linux (beta), iOS y Android ([descargas](https://claude.com/download)).

- **Reactivo.** Responde cuando le escribes: redacta textos, analiza documentos e imágenes e investiga en la web.
- **Conectado.** Centraliza tus Projects, la memoria, las Skills y los conectores externos (Google Workspace, Slack, MCP, etc.).
- **Control remoto.** Desde la app móvil puedes enviar tareas a Cowork o controlar sesiones activas de Claude Code en tu computador.

## 2. Claude Duet (agente proactivo)

Es la incorporación más reciente. Según [Infobae](https://www.infobae.com/tecno/2026/12/11/anthropic-elimina-la-lista-de-espera-de-claude-duet-y-lo-abre-a-suscriptores-de-pago-en-mas-de-150-paises/), ya está disponible sin lista de espera para los planes Pro, Max, Ultra y Team en más de 150 países, Chile incluido. Tiene app propia para iOS, Android y macOS, y también funciona en la web ([guía de inicio](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)).

- **Te escribe primero.** A diferencia del chat, Duet empieza la conversación: te manda un resumen por la mañana (*morning brief*), revisa tu correo y tu calendario cada pocas horas y detecta pendientes olvidados.
- **Trabaja en la nube.** Corre en su propia máquina virtual, así que sigue avanzando aunque cierres la app.
- **Pide permiso.** Redacta respuestas, prepara presentaciones o gestiona facturas con más de 6.000 conectores, pero siempre pide tu confirmación antes de enviar mensajes, pagar o borrar datos ([página del producto](https://claude.com/product/claude-duet)).

## 3. Claude Cowork (productividad local)

Viene integrado en la app de escritorio y está pensado para trabajar directamente sobre tus carpetas y archivos.

- **Tus archivos se quedan en tu equipo.** Las sesiones locales no suben todo tu directorio a la nube.
- **Trabajo estructurado.** Sirve para ordenar documentos, generar entregables a partir de carpetas completas o ejecutar rutinas sobre tus archivos.

## 4. Claude Code (desarrollo de software)

Es el agente de programación. Vive en la terminal, en los editores de código y dentro de la app de escritorio ([Anthropic Academy](https://academy.claude.com/courses/building-with-the-claude-api/anthropic-apps)).

- **Trabaja directo en el repo.** Lee el código completo, edita archivos, ejecuta comandos, corrige errores y maneja Git por su cuenta.
- **Se conecta con Duet.** Desde el teléfono puedes pedirle a Duet que abra una sesión de Claude Code en un proyecto para diagnosticar un fallo y proponerte cambios.

Lo uso a diario: buena parte de este blog, incluidas las imágenes OpenGraph y la configuración de Nuxt Studio, la armé con Claude Code.

## Comparativa rápida

| Aplicación | Cuándo empieza a trabajar | Dónde se ejecuta | Mejor uso |
|---|---|---|---|
| **Claude** | Cuando le escribes | Nube (web, móvil, escritorio) | Consultas, redacción, análisis y Artifacts |
| **Claude Duet** | Por su cuenta (horarios o eventos) y cuando se lo pides | Máquina virtual propia en la nube | Correo, agenda, seguimiento de clientes y rutinas |
| **Claude Cowork** | Cuando inicias una sesión local | Tu computador | Organizar y editar muchos archivos y carpetas |
| **Claude Code** | Cuando le asignas una tarea técnica | Terminal o entorno local | Programación, debugging, refactoring y arquitectura |

## Extra: Artifacts como apps de escritorio

Además de estas aplicaciones, la app de escritorio permite instalar un **Artifact** como una mini-app independiente en Windows o macOS, con su propio ícono y permisos del sistema. Es una forma rápida de convertir una herramienta que creaste en una conversación en algo que usas todos los días.

## ¿Por dónde empezar?

- Si solo quieres un asistente, empieza por **Claude**.
- Si tu día se te va en correo y agenda, prueba **Duet**.
- Si trabajas con muchos documentos locales, prueba **Cowork**.
- Si programas, **Claude Code**, sin duda.

## Referencias

- [Claude Duet](https://claude.com/resources/articles/claude-duet), Anthropic
- [Página de producto de Claude Duet](https://claude.com/product/claude-duet)
- [Get started with Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet), Centro de ayuda
- [Descargas de Claude](https://claude.com/download)
- [Anthropic apps](https://academy.claude.com/courses/building-with-the-claude-api/anthropic-apps), Anthropic Academy
- [Anthropic elimina la lista de espera de Claude Duet](https://www.infobae.com/tecno/2026/12/11/anthropic-elimina-la-lista-de-espera-de-claude-duet-y-lo-abre-a-suscriptores-de-pago-en-mas-de-150-paises/), Infobae
- [¿Qué es Claude Duet?](https://4geeks.com/es/blog/herramientas-ia/que-es-claude-duet), 4Geeks
- [Claude Duet](https://www.tododeia.com/community/claude-duet), Todo de IA
