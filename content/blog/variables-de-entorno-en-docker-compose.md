---
title: Variables de entorno en Docker Compose (y Podman)
description: "De dónde sale el valor de ${POSTGRES_PASSWORD}: la diferencia entre .env y env_file, cuándo se leen y cómo proteger el archivo en un VPS."
date: "2026-12-20T10:00"
tags: [docker, podman, compose, env]
---

Escribes `${POSTGRES_PASSWORD}` en tu `docker-compose.yml` y el contenedor arranca con la contraseña correcta. ¿De dónde salió el valor? Compose tiene **dos mecanismos distintos** que se confunden con facilidad, y entenderlos evita sorpresas.

Todo lo que sigue funciona igual con `docker compose` y con `podman compose`.

## Dos usos del mismo archivo `.env`

### 1. Interpolación dentro del YAML

Compose busca de forma automática un archivo llamado `.env` en el **mismo directorio** que el `docker-compose.yml`. Cuando ve `${VARIABLE}` en el YAML, la sustituye por el valor de ese archivo antes de crear el contenedor.

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
```

```bash
# .env
POSTGRES_PASSWORD=una-clave-larga-y-aleatoria
```

Aquí el `.env` es solo una fuente de valores para el YAML. El contenedor no ve el archivo, solo el resultado.

### 2. Inyección directa con `env_file`

Con `env_file` le indicas a Compose que meta **todas** las variables de un archivo en el entorno del contenedor, sin tener que listarlas una a una.

```yaml
services:
  app:
    image: mi-app-nuxt
    env_file: .env
```

Si el `.env` contiene `NUXT_SESSION_PASSWORD=...`, la app lo recibe tal cual como variable de entorno.

### ¿Cuál usar?

- `${VARIABLE}` con `environment:` cuando quieres controlar qué variables llegan a cada servicio.
- `env_file:` cuando un servicio necesita muchas variables y no quieres repetirlas.
- Puedes combinarlos. Si una variable está en ambos, `environment:` gana sobre `env_file:`.

## Cuándo se leen los valores

Los valores se resuelven **al crear o recrear** el contenedor. Si cambias el `.env`, el contenedor que ya está corriendo no se entera. Hay que volver a ejecutar:

```bash
docker compose up -d   # o: podman compose up -d
```

Compose detecta que la configuración cambió y recrea el contenedor afectado.

## ¿Es un riesgo tener el `.env` en texto plano?

En un VPS pequeño es la práctica habitual, siempre que cumplas tres reglas.

**1. Nunca lo subas a Git.** Añade `.env` al `.gitignore` y publica solo un `.env.example` con los nombres de las variables y sin valores reales:

```bash
# .env.example
POSTGRES_PASSWORD=
NUXT_SESSION_PASSWORD=
```

**2. Restringe los permisos** para que solo tu usuario pueda leerlo:

```bash
chmod 600 ~/infra/postgres/.env
ls -la ~/infra/postgres/.env   # debe mostrar -rw-------
```

**3. Conoce el alcance real del riesgo.** Cualquier proceso con acceso al socket de Docker/Podman, o que corra con tu usuario, ya puede ver las variables de un contenedor en ejecución:

```bash
podman inspect <contenedor>   # muestra Config.Env con los valores
```

Con Podman rootless el socket pertenece a tu usuario, lo que reduce la superficie frente a un Docker con daemon como root. Aun así, el `chmod 600` protege el archivo en disco, no el entorno del contenedor.

## ¿Y los secrets?

Docker y Podman tienen **secrets**, que montan el valor como un archivo dentro del contenedor en vez de una variable de entorno. Es más seguro porque no aparece en `inspect`, pero la imagen tiene que saber leer el valor desde un archivo (Postgres lo soporta con `POSTGRES_PASSWORD_FILE`).

Para un VPS personal de 1,5 a 2 GB de RAM, un `.env` con `chmod 600` suele bastar. Un gestor como HashiCorp Vault añade complejidad y consume RAM que probablemente no tienes de sobra.

## El patrón que uso

- Una carpeta por servicio: `~/infra/<servicio>/`.
- Dentro, el `docker-compose.yml` (que sí va a Git) y el `.env` con `chmod 600` (que no).
- Se levanta con `podman compose up -d` desde esa carpeta.

Si además usas Portainer como panel, lo que ve y guarda depende de cómo levantaste el stack. Eso lo cuento en [Variables de entorno en Portainer](/blog/variables-de-entorno-en-portainer).
