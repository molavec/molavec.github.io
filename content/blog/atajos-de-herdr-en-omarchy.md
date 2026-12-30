---
title: 'Atajos de herdr en Omarchy: los más usados, al estilo tmux'
date: 2026-12-28T12:00
description: 'Chuleta con los atajos de teclado más usados de herdr en Omarchy, que trae su propia configuración para que se parezcan a los de tmux: paneles, pestañas, workspaces y más.'
draft: false
tags:
  - omarchy
  - herdr
  - terminal
  - tmux
  - atajos
---

Hoy aprendí a moverme con [herdr](https://herdr.dev) dentro de Omarchy. Y descubrí algo que me ahorró bastante confusión: **los atajos que usa Omarchy no son los que trae herdr por defecto**. Omarchy instala herdr ya configurado, con un `config.toml` propio que cambia los atajos para que se parezcan a los de **tmux**. Por eso la documentación oficial de herdr no siempre coincide con lo que pasa en tu teclado.

La configuración que trae Omarchy está en `/usr/share/omarchy/config/herdr/config.toml`, y la tuya en `~/.config/herdr/config.toml`. La primera línea de comentario lo dice tal cual: *«Mirrors the Omarchy tmux config»*.

Este artículo es una chuleta con los atajos que más se usan.

## Conceptos: de tmux a herdr

Si vienes de tmux, la equivalencia es directa:

| tmux | herdr |
| --- | --- |
| session | **workspace** |
| window | **tab** (pestaña) |
| pane | **pane** (panel) |

## Abrir herdr y la tecla prefijo

| Atajo | Acción |
| --- | --- |
| `Super + Ctrl + Enter` | Abrir una terminal con herdr (atajo de Hyprland en Omarchy) |
| `h` | Alias de shell para `herdr` |
| `Ctrl + Space` | **Prefijo**: se pulsa, se suelta y luego se pulsa la tecla del atajo |

En las tablas, `Prefijo` quiere decir `Ctrl + Space`. Por ejemplo, `Prefijo` `c` es: pulsa `Ctrl + Space`, suelta, pulsa `c`.

Muchas acciones tienen **dos atajos**: uno con prefijo (al estilo tmux) y otro directo con `Alt`, que es más rápido.

## Paneles

| Atajo | Acción |
| --- | --- |
| `Prefijo` `h` · `Alt + Enter` | Dividir en horizontal (panel nuevo al lado) |
| `Prefijo` `v` · `Alt + Shift + Enter` | Dividir en vertical (panel nuevo debajo) |
| `Prefijo` `x` · `Alt + Esc` | Cerrar el panel |
| `Prefijo` `z` | Zoom: maximizar o restaurar el panel |
| `Prefijo` `;` | Volver al último panel usado |
| `Ctrl + Alt + ←↑↓→` | Moverse entre paneles |
| `Ctrl + Alt + Shift + ←↑↓→` | Cambiar el tamaño del panel |
| `Prefijo` `Ctrl + ←↑↓→` | Entrar en modo de redimensionar |
| `Prefijo` `Shift + o` | Renombrar el panel |

Los paneles nuevos se abren en el mismo directorio que el panel actual, como hace la config de tmux de Omarchy con `-c "#{pane_current_path}"`.

## Pestañas (las ventanas de tmux)

| Atajo | Acción |
| --- | --- |
| `Prefijo` `c` | Nueva pestaña |
| `Prefijo` `r` | Renombrar la pestaña |
| `Prefijo` `k` | Cerrar la pestaña |
| `Prefijo` `1`…`9` · `Alt + 1`…`9` | Ir a la pestaña número N |
| `Prefijo` `p` · `Alt + ←` | Pestaña anterior |
| `Prefijo` `n` · `Alt + →` | Pestaña siguiente |
| `Alt + Shift + ←` / `→` | Mover la pestaña a la izquierda o a la derecha |

Además, Omarchy pone a cada pestaña el nombre del directorio en el que estás, y lo va cambiando cuando cambias de carpeta. Si le pones un nombre a mano, lo respeta.

## Workspaces (las sesiones de tmux)

Son las mismas teclas que las pestañas, pero con `Shift`:

| Atajo | Acción |
| --- | --- |
| `Prefijo` `Shift + c` | Nuevo workspace |
| `Prefijo` `Shift + r` | Renombrar el workspace |
| `Prefijo` `Shift + k` | Cerrar el workspace |
| `Prefijo` `Shift + p` · `Alt + ↑` | Workspace anterior |
| `Prefijo` `Shift + n` · `Alt + ↓` | Workspace siguiente |

## Sesión, ayuda y modo copia

| Atajo | Acción |
| --- | --- |
| `Prefijo` `?` | Ver la ayuda con todos los atajos |
| `Prefijo` `[` | Modo copia (desplazarse por el historial y copiar texto) |
| `Prefijo` `d` | Desconectarse (*detach*): la sesión sigue viva y vuelves con `herdr` |
| `Prefijo` `q` | Recargar la configuración |

Con el ratón también funciona: Omarchy activa `mouse_capture`, el equivalente a `set -g mouse on` de tmux.

## Mi chuleta mínima

Si solo te vas a aprender cinco, que sean estos:

| Atajo | Acción |
| --- | --- |
| `Alt + Enter` | Dividir en horizontal |
| `Ctrl + Alt + ←↑↓→` | Moverse entre paneles |
| `Prefijo` `z` | Zoom al panel |
| `Prefijo` `c` y `Alt + 1`…`9` | Crear pestañas y saltar entre ellas |
| `Prefijo` `?` | Cuando se te olvide todo lo demás |

## Personalizar los atajos

Para cambiar algo, edita `~/.config/herdr/config.toml`. Los atajos están en la sección `[keys]`; por ejemplo, `zoom = "prefix+z"`. Después pulsa `Prefijo` `q` para recargar, y comprueba que el archivo es válido con:

```bash
herdr config check
```
