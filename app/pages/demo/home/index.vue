<script setup lang="ts">
const variants = [
  { to: '/demo/home/minimal', name: 'A · Minimal', description: 'Texto primero. Presentación breve, últimos artículos y proyectos en listas limpias.' },
  { to: '/demo/home/terminal', name: 'B · Terminal', description: 'Estética de consola: hero con mockup-code y artículos listados como un ls.' },
  { to: '/demo/home/split', name: 'C · Editorial', description: 'Dos columnas: perfil fijo a la izquierda, artículo destacado y grilla a la derecha.' },
]
useSeoMeta({ title: `Demo Home · ${site.name}` })
</script>

<template>
  <div class="space-y-8">
    <div class="breadcrumbs text-sm text-base-content/60">
      <ul><li><NuxtLink to="/demo">Demos</NuxtLink></li><li>Home</li></ul>
    </div>
    <header class="space-y-2">
      <h1 class="text-3xl font-semibold tracking-tight">Home: variantes</h1>
      <p class="text-base-content/70">Mismo contenido, tres enfoques visuales.</p>
    </header>
    <ul class="list rounded-box border border-base-300">
      <li v-for="v in variants" :key="v.to" class="list-row items-center">
        <div class="list-col-grow">
          <NuxtLink :to="v.to" class="font-medium hover:text-primary">{{ v.name }}</NuxtLink>
          <p class="text-sm text-base-content/70">{{ v.description }}</p>
        </div>
        <NuxtLink :to="v.to" class="btn btn-sm btn-ghost">Ver →</NuxtLink>
      </li>
    </ul>
  </div>
</template>
