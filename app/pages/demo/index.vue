<script setup lang="ts">
const demos = [
  { to: '/demo/home', title: 'Home', description: 'Tres variantes de página de inicio para el sitio personal.', count: 3 },
]
useSeoMeta({ title: `Demos · ${site.name}` })
</script>

<template>
  <div class="space-y-8">
    <header class="space-y-2">
      <h1 class="text-3xl font-semibold tracking-tight">Demos</h1>
      <p class="text-base-content/70">Prototipos de secciones del sitio. Prueba cada uno con el tema claro y el oscuro.</p>
    </header>
    <div class="grid gap-4 sm:grid-cols-2">
      <NuxtLink v-for="d in demos" :key="d.to" :to="d.to" class="card card-border bg-base-100 hover:border-primary transition-colors">
        <div class="card-body">
          <h2 class="card-title">{{ d.title }} <span class="badge badge-ghost badge-sm">{{ d.count }} variantes</span></h2>
          <p class="text-sm text-base-content/70">{{ d.description }}</p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
