<script setup lang="ts">
// Variante C: editorial en dos columnas
definePageMeta({ layout: 'bare' })
const { data: posts } = await usePosts(7)
const featured = computed(() => posts.value?.[0])
const rest = computed(() => posts.value?.slice(1) ?? [])
useSeoMeta({ title: `Home C · Editorial · ${site.name}` })
</script>

<template>
  <DemoBar />
  <div class="mx-auto max-w-5xl px-4 py-10 sm:py-16 grid gap-10 lg:grid-cols-[18rem_1fr]">
    <!-- Perfil -->
    <aside class="lg:sticky lg:top-24 self-start space-y-5">
      <div class="avatar avatar-placeholder">
        <div class="w-20 rounded-box bg-primary text-primary-content">
          <span class="text-2xl font-semibold">MO</span>
        </div>
      </div>
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">{{ site.name }}</h1>
        <p class="text-sm text-base-content/60">{{ site.role }} · {{ site.location }}</p>
      </div>
      <p class="text-sm text-base-content/80 leading-relaxed">{{ site.bio }}</p>
      <div class="flex flex-wrap gap-1.5">
        <span v-for="s in site.stack" :key="s" class="badge badge-outline badge-sm">{{ s }}</span>
      </div>
      <div class="flex gap-2">
        <a :href="site.links.github" target="_blank" rel="noopener" class="btn btn-sm btn-neutral">GitHub</a>
        <a :href="site.links.email" class="btn btn-sm btn-ghost">Contacto</a>
      </div>
    </aside>

    <!-- Contenido -->
    <div class="space-y-12 min-w-0">
      <NuxtLink v-if="featured" :to="featured.path" class="card bg-base-200 hover:bg-base-300 transition-colors">
        <div class="card-body gap-3 sm:p-8">
          <span class="badge badge-primary badge-sm">Último artículo</span>
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">{{ featured.title }}</h2>
          <p class="text-base-content/70">{{ featured.description }}</p>
          <time class="font-mono-tight text-xs text-base-content/50">{{ formatDate(featured.date) }}</time>
        </div>
      </NuxtLink>

      <section v-if="rest.length">
        <h2 class="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-4">Más artículos</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <NuxtLink v-for="p in rest" :key="p.path" :to="p.path" class="card card-border bg-base-100 hover:border-primary transition-colors">
            <div class="card-body gap-2">
              <time class="font-mono-tight text-xs text-base-content/50">{{ formatDate(p.date) }}</time>
              <h3 class="font-semibold leading-snug">{{ p.title }}</h3>
              <p class="text-sm text-base-content/70 line-clamp-2">{{ p.description }}</p>
            </div>
          </NuxtLink>
        </div>
      </section>

      <section>
        <h2 class="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-4">Proyectos</h2>
        <ul class="list rounded-box border border-base-300">
          <li v-for="p in site.projects" :key="p.name" class="list-row">
            <div class="list-col-grow">
              <a :href="p.url" target="_blank" rel="noopener" class="font-medium hover:text-primary">{{ p.name }} ↗</a>
              <p class="text-sm text-base-content/70">{{ p.description }}</p>
            </div>
            <div class="hidden sm:flex gap-1 items-start">
              <span v-for="s in p.stack" :key="s" class="badge badge-ghost badge-xs">{{ s }}</span>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
