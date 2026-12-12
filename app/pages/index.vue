<script setup lang="ts">
// Home (basada en la variante A de /demo/home/minimal)
definePageMeta({ layout: 'bare' })
const { data: posts } = await usePosts(5)
useSeoMeta({
  title: `${site.name} · ${site.role}`,
  description: site.bio,
  ogTitle: `${site.name} · ${site.role}`,
  ogDescription: site.bio,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
defineOgImage('Blog', { title: `${site.name}`, description: `${site.role} · ${site.tagline}` })
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-16 sm:py-24 space-y-20">
    <section class="space-y-6">
      <div class="avatar">
        <div class="w-20 rounded-full bg-primary/20 ring-2 ring-primary/30 ring-offset-2 ring-offset-base-100">
          <img src="/avatar.webp" :alt="site.name" width="384" height="384">
        </div>
      </div>
      <h1 class="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
        {{ site.name }}<span class="text-primary">.</span>
      </h1>
      <p class="text-lg text-base-content/70 leading-relaxed">{{ site.bio }}</p>
      <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a :href="site.links.github" target="_blank" rel="noopener" class="link link-hover">GitHub ↗</a>
        <a :href="site.links.linkedin" target="_blank" rel="noopener" class="link link-hover">LinkedIn ↗</a>
        <a :href="site.links.email" class="link link-hover">Email ↗</a>
      </div>
    </section>

    <section>
      <h2 class="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-3">Escritos</h2>
      <div class="divide-y divide-base-300">
        <PostItem v-for="p in posts" :key="p.path" :post="p" compact />
      </div>
      <NuxtLink to="/blog" class="link link-hover text-sm mt-4 inline-block">Todos los artículos →</NuxtLink>
    </section>

    <section>
      <h2 class="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-3">Proyectos</h2>
      <ul class="space-y-4">
        <li v-for="p in site.projects" :key="p.name">
          <a :href="p.url" target="_blank" rel="noopener" class="group block">
            <span class="font-medium group-hover:text-primary">{{ p.name }}</span>
            <span class="text-base-content/60"> · {{ p.description }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>
