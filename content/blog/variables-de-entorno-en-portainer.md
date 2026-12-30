---
title: Variables de entorno en Portainer
description: "Dónde se guardan realmente las variables de un stack en Portainer CE según lo levantes desde la terminal, el Web editor o un repositorio Git."
date: "2026-12-20T11:00"
tags: [portainer, docker, podman, stacks]
---

Portainer muestra tus contenedores y tus stacks, pero **dónde vive cada variable de entorno** depende de cómo levantaste el stack. Aquí lo aclaro para **Portainer CE** sobre **Podman rootless**. Para entender cómo Compose resuelve el `.env`, mira antes [Variables de entorno en Docker Compose](/blog/variables-de-entorno-en-docker-compose).

## Tres formas de crear un stack

### Desde la terminal

Si lo levantas con `podman compose up -d` desde `~/infra/postgres/`, las variables se inyectan directamente en la definición del contenedor dentro de Podman.

En Portainer verás:

- **Containers:** todo funciona con normalidad. Puedes leer logs, abrir la consola (`Exec Console`), ver el consumo de RAM y CPU, y reiniciar o detener.
- **Stacks:** el stack aparece marcado como **Limited**, solo lectura. Portainer sabe que existe y qué contenedores incluye, pero no te deja editar el YAML ni las variables.

Portainer **no guarda una copia** de esas variables en su base de datos. Las **lee en vivo** desde Podman, y cualquier administrador de Portainer puede verlas en *Container details → Env*.

Cualquier cambio se hace en la terminal y se aplica con `podman compose up -d`.

### Desde el Web editor

Si pegas el YAML en el editor web de Portainer, este guarda su **propia copia** del stack dentro del volumen `portainer_data`, y con él las variables que rellenes en el formulario. Además quedan inyectadas en el contenedor.

Aquí sí puedes editar el stack desde la web. A cambio, tus secretos viven en dos sitios: el contenedor y la base de datos de Portainer.

### Desde un repositorio (GitOps)

Con **Repository** apuntas a un repo privado, por ejemplo `infra-vps`. Cada `git push`, o un webhook o las *GitOps updates*, hace que Portainer descargue el `docker-compose.yml` actualizado y lo despliegue.

El problema es que no quieres secretos en Git. Por eso las variables sensibles (`POSTGRES_PASSWORD`, `NUXT_SESSION_PASSWORD`) se siguen cargando a mano en el formulario **Environment variables** del stack, y Portainer las guarda en `portainer_data`.

## ¿Sincroniza Portainer con mis carpetas locales?

No. Portainer CE no observa ni sincroniza en tiempo real un archivo como `~/infra/postgres/docker-compose.yml`. La única sincronización real es la de Git.

## Resumen: quién guarda qué

- **Terminal:** las variables viven en el contenedor (y en tu `.env`). Portainer las lee pero no las guarda.
- **Web editor:** las variables viven en el contenedor y en `portainer_data`.
- **Repository:** el YAML viene de Git y las variables en `portainer_data`, cargadas a mano.

En los tres casos cualquiera con acceso de administrador a Portainer puede ver las variables de un contenedor en ejecución. Protege bien esa cuenta.

## Mi recomendación

Si quieres **velocidad en la terminal y orden en Git**:

- Guarda `docker-compose.yml` y `.env` (con `chmod 600`) en `~/infra/<servicio>/`.
- Levanta todo con `podman compose up -d`.
- Usa Portainer como **panel visual** para logs, consolas y consumo de RAM.

Así los secretos no se duplican en la base de datos de Portainer y tienes un único lugar donde editarlos.
