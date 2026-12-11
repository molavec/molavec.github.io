---
title: Convertir una API REST en herramientas MCP con YAML
description: La idea detrás de mcp-api-client y cómo describir endpoints como tools para un agente.
date: "2026-12-05"
tags: [mcp, ia, typescript]
---

Un servidor MCP expone *tools* que un modelo puede invocar. Si ya tienes una API REST, describirla en YAML basta para generar esas tools.

```yaml
tools:
  - name: get_user
    description: Obtiene un usuario por id
    method: GET
    path: /users/{id}
```

> Artículo de ejemplo: reemplázalo por contenido real.
