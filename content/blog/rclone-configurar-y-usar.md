---
title: "rclone: cómo configurarlo y qué puedes hacer con él"
description: Guía corta de rclone, el "rsync para la nube". Cómo crear un remoto (FTP, S3, Google Drive…), los comandos esenciales y cómo lo uso para publicar sitios estáticos con un solo comando.
date: "2026-12-29T18:00"
tags: [rclone, deploy, cli, herramientas]
draft: false
---

[rclone](https://rclone.org) es una herramienta de línea de comandos para copiar y sincronizar archivos entre tu máquina y más de 70 servicios de almacenamiento: FTP/SFTP, S3, Google Drive, Dropbox, OneDrive, Backblaze B2, Cloudflare R2 y otros. Muchos lo describen como un *rsync para la nube*.

Yo lo uso para publicar los sitios estáticos de [Digital Writers](/blog/varios-proyectos-nuxt-un-solo-sitio-monorepo-pnpm) en un hosting FTP con un solo comando.

## Instalar

```bash
# Arch / Omarchy
sudo pacman -S rclone
# macOS
brew install rclone
# Cualquier Linux (script oficial)
sudo -v ; curl https://rclone.org/install.sh | sudo bash
```

## Configurar un remoto

Un **remoto** es una conexión con nombre (por ejemplo `dw`, `drive` o `s3`). Se crea con un asistente interactivo:

```bash
rclone config
```

1. `n` para crear un remoto nuevo y darle un nombre, por ejemplo `dw`.
2. Elegir el tipo (`ftp`, `sftp`, `s3`, `drive`…).
3. Responder lo que pida ese tipo. En FTP: host, usuario, puerto, contraseña y si usa TLS (`explicit_tls = true` para FTPS).
4. Confirmar.

El resultado queda en `~/.config/rclone/rclone.conf`:

```ini [~/.config/rclone/rclone.conf]
[dw]
type = ftp
host = ftp.ejemplo.com
user = usuario
pass = *** ofuscada ***
explicit_tls = true
```

Sobre las credenciales:
- **La contraseña queda ofuscada, no cifrada.** No subas este archivo a git.
- Si quieres protegerlo de verdad, `rclone config` ofrece cifrar todo el archivo con una contraseña: opción `s) Set configuration password`.
- Para servicios con OAuth (Google Drive, Dropbox, OneDrive), el asistente abre el navegador para que autorices el acceso. No hace falta escribir contraseñas.

Comprueba que funciona:

```bash
rclone lsd dw:        # lista carpetas en la raíz del remoto
```

La sintaxis siempre es `remoto:ruta`. Una ruta sin `:` es local.

## Comandos esenciales

| Comando | Qué hace |
|---|---|
| `rclone ls dw:/carpeta` | Lista archivos con su tamaño |
| `rclone copy origen dw:/destino` | Copia lo nuevo o cambiado; **no borra** nada en el destino |
| `rclone sync origen dw:/destino` | Deja el destino **idéntico** al origen; **borra** lo que sobra |
| `rclone move origen dw:/destino` | Copia y elimina del origen |
| `rclone check origen dw:/destino` | Compara sin copiar |
| `rclone mount dw:/ ~/mnt/dw` | Monta el remoto como una carpeta local (FUSE) |
| `rclone ncdu dw:/` | Explora qué ocupa espacio, en modo interactivo |
| `rclone serve http dw:/` | Sirve un remoto por HTTP, WebDAV, SFTP… |

Flags que conviene conocer:
- `--dry-run`: muestra lo que haría sin tocar nada. **Úsalo siempre antes de un `sync`.**
- `-P`: progreso en vivo.
- `--exclude "/carpeta/**"`: no toca esa ruta (ni la sube ni la borra en destino).
- `--transfers 8`: transferencias en paralelo.
- `--backup-dir dw:/_old/2026-12-29`: en vez de borrar o sobrescribir, mueve lo reemplazado ahí.

## Ejemplo real: publicar un sitio estático

Cada app del monorepo tiene un `justfile` con su deploy. Este es el del hub, que vive en la raíz del dominio:

```make [apps/index/justfile]
remote := "dw"
src_dir := ".output/public"
dest_dir := "/"

deploy-dry:
    rclone sync {{src_dir}} {{remote}}:{{dest_dir}} --dry-run -P \
        --exclude "/.well-known/**" \
        --exclude "/bulletin/**" \
        --exclude "/postula-tu-escrito/**"

deploy:
    rclone sync {{src_dir}} {{remote}}:{{dest_dir}} -P \
        --exclude "/.well-known/**" \
        --exclude "/bulletin/**" \
        --exclude "/postula-tu-escrito/**"

release: generate deploy
```

Los `--exclude` son clave. Como `sync` borra lo que no está en el origen, sin ellos el deploy del hub **eliminaría los boletines** que viven en `/bulletin/N/` (y que suben otras apps) y también los certificados de `/.well-known/`. Las rutas excluidas quedan intactas en el servidor.

Cada boletín sincroniza solo su carpeta (`.output/1` → `dw:/bulletin/1`), así que nunca pisa al resto.

## Otras cosas útiles

- **Backups cifrados:** un remoto de tipo [`crypt`](https://rclone.org/crypt/) envuelve a otro y cifra nombres y contenido antes de subirlos.
- **Copiar entre nubes** sin pasar por tu disco: `rclone copy drive:fotos b2:respaldo/fotos`.
- **Tareas programadas:** un `rclone sync` en un timer de systemd o en cron sirve como respaldo diario.
- **Interfaz web:** `rclone rcd --rc-web-gui` abre una GUI en el navegador.
- **Sin archivo de configuración:** todo se puede pasar por variables (`RCLONE_CONFIG_DW_TYPE=ftp`…), útil en CI.

## Para profundizar

- [Documentación oficial](https://rclone.org/docs/) · [Lista de backends](https://rclone.org/overview/)
- [Filtros (`--exclude`, `--include`, `--filter`)](https://rclone.org/filtering/)
- [`rclone sync`](https://rclone.org/commands/rclone_sync/) · [`rclone mount`](https://rclone.org/commands/rclone_mount/)
