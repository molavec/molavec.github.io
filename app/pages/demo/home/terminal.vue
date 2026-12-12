<script setup lang="ts">
// Variante B: estética terminal
definePageMeta({ layout: 'bare' })
const { data: posts } = await usePosts(6)
useSeoMeta({ title: `Home B · Terminal · ${site.name}` })
</script>

<template>
  <DemoBar />
  <div class="mx-auto max-w-3xl px-4 py-12 sm:py-20 space-y-14 font-mono-tight">
    <section class="mockup-code w-full bg-neutral text-neutral-content text-sm">
      <pre data-prefix="$"><code>whoami</code></pre>
      <pre data-prefix=">" class="text-success"><code>{{ site.name }} · {{ site.role }}</code></pre>
      <pre data-prefix="$"><code>cat stack.txt</code></pre>
      <pre data-prefix=">" class="text-info"><code>{{ site.tagline }}</code></pre>
      <pre data-prefix="$"><code>cat focus.txt</code></pre>
      <pre v-for="f in site.focus" :key="f" data-prefix=">" class="text-warning"><code>- {{ f }}</code></pre>
      <pre data-prefix="$"><code><span class="animate-pulse">▍</span></code></pre>
    </section>

    <section class="space-y-3">
      <h2 class="text-sm text-base-content/60"><span class="text-primary">$</span> ls -t ~/blog</h2>
      <ul class="space-y-1">
        <li v-for="p in posts" :key="p.path">
          <NuxtLink :to="p.path" class="flex flex-col sm:flex-row gap-x-4 rounded-field px-2 py-2 -mx-2 hover:bg-base-200">
            <span class="text-xs text-base-content/50 sm:w-24 shrink-0 sm:pt-0.5">{{ p.date.slice(0, 10) }}</span>
            <span class="text-sm">
              <span class="hover:text-primary">{{ p.title }}</span>
              <span v-for="t in p.tags" :key="t" class="text-base-content/40"> #{{ t }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="space-y-3">
      <h2 class="text-sm text-base-content/60"><span class="text-primary">$</span> ls ~/projects</h2>
      <div class="grid gap-3 sm:grid-cols-3">
        <a v-for="p in site.projects" :key="p.name" :href="p.url" target="_blank" rel="noopener"
           class="card card-border card-sm bg-base-100 hover:border-primary transition-colors">
          <div class="card-body">
            <h3 class="font-semibold text-sm">./{{ p.name }}</h3>
            <p class="text-xs text-base-content/70 font-sans">{{ p.description }}</p>
          </div>
        </a>
      </div>
    </section>

    <section class="text-sm text-base-content/60">
      <span class="text-primary">$</span> contact --
      <a :href="site.links.email" class="link link-hover">email</a> |
      <a :href="site.links.github" target="_blank" rel="noopener" class="link link-hover">github</a> |
      <a :href="site.links.linkedin" target="_blank" rel="noopener" class="link link-hover">linkedin</a>
    </section>
  </div>
</template>
