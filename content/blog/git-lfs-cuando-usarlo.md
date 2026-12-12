---
title: "Git LFS: qué es, cómo funciona y cuándo vale la pena"
description: Qué hace realmente Git LFS, qué costos trae y por qué no siempre es la respuesta para guardar imágenes en un repo.
date: "2026-12-12T15:00"
tags: [git, github, git-lfs]
---

Cuando agregué una foto a este blog me pregunté si debía usar **Git LFS** (*Large File Storage*). Al final no lo usé, pero entender por qué me ayudó a ver mejor qué resuelve LFS y qué no.

## El problema que resuelve

Git guarda **todas las versiones** de cada archivo. Con código no importa, porque los cambios son pequeños y se comprimen bien. Con archivos binarios grandes, como videos, PSD, modelos 3D o datasets, cada cambio agrega otra copia completa al historial. Después de unos meses, `git clone` descarga cientos de MB que casi nadie necesita.

## Cómo funciona

LFS saca el contenido del archivo fuera del repo. En Git solo queda un pequeño archivo de texto, un *puntero*:

```
version https://git-lfs.github.com/spec/v1
oid sha256:4d7a2146...
size 122068
```

El archivo real vive en un almacenamiento aparte. Al hacer `checkout`, Git LFS cambia el puntero por el archivo de verdad.

Para activarlo:

```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
```

`git lfs track` agrega una regla a `.gitattributes`, y desde ese momento los archivos que coinciden se guardan en LFS.

## Lo que LFS no hace

**No reduce el tamaño de los archivos.** Una imagen de 2 MB sigue pesando 2 MB para quien la descarga. LFS solo cambia *dónde* se guarda, para que el historial de Git no crezca.

## Los costos

GitHub soporta LFS sin problemas, pero trae cosas que hay que cuidar:

1. **Hay que instalarlo donde se clone.** Sin `git lfs install`, al clonar recibes los punteros de texto en vez de los archivos, y tu proyecto se rompe sin un error claro.
2. **Las herramientas deben pedir los archivos.** Por ejemplo, `actions/checkout` en GitHub Actions no descarga archivos LFS a menos que le pongas `lfs: true`.
3. **Tiene cuotas.** Según la [documentación de facturación de Git LFS](https://docs.github.com/billing/managing-billing-for-git-large-file-storage/about-billing-for-git-large-file-storage), las cuentas Free y Pro incluyen **10 GiB de almacenamiento y 10 GiB de ancho de banda al mes**, y las cuentas Team y Enterprise, 250 GiB de cada uno. El ancho de banda lo consumen las descargas (`clone`, `pull`, builds) y se carga al dueño del repo; subir archivos ocupa almacenamiento, pero no cuenta como ancho de banda. Si pasas el límite con presupuesto en $0, LFS queda bloqueado hasta fin de mes; sin presupuesto, se cobra el excedente.
4. **Migrar después es incómodo.** Pasar a LFS archivos que ya están en el historial exige reescribirlo con `git lfs migrate` y hacer `push --force`.

## Cuándo vale la pena

- ✅ Archivos grandes (varios MB o más) que **cambian seguido**: diseños, videos, audio, modelos, datasets.
- ✅ Repos donde el historial ya pesa demasiado por binarios.
- ❌ Imágenes web de pocos KB, como las de un blog. Es mejor comprimirlas bien y guardarlas directamente en Git.

En el [siguiente artículo](/blog/archivos-e-imagenes-en-github-pages) cuento cómo trabajo las imágenes de este blog en GitHub Pages y qué pasaría si usara LFS ahí.

## Referencias

- [About Git Large File Storage](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage), GitHub Docs
- [Git Large File Storage billing](https://docs.github.com/billing/managing-billing-for-git-large-file-storage/about-billing-for-git-large-file-storage), GitHub Docs
- [Product usage included with each plan](https://docs.github.com/en/billing/reference/product-usage-included), GitHub Docs
- [New Enterprise accounts have metered billing for Git LFS](https://github.blog/changelog/2024-06-03-new-enterprise-accounts-have-metered-billing-for-git-lfs/), GitHub Changelog (2024, precios de excedente para Enterprise)
