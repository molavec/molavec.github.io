<script setup lang="ts">
const links = [
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'Sobre mí' },
]
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-base-300/60 bg-base-100/80 backdrop-blur">
    <nav class="navbar mx-auto max-w-3xl px-4 min-h-14">
      <div class="flex-1">
        <NuxtLink to="/" class="font-mono-tight font-semibold tracking-tight hover:text-primary">
          ~/{{ site.handle }}
        </NuxtLink>
      </div>
      <ul class="hidden sm:flex items-center gap-1 text-sm">
        <li v-for="l in links" :key="l.to">
          <NuxtLink :to="l.to" class="btn btn-ghost btn-sm font-normal" active-class="text-primary">{{ l.label }}</NuxtLink>
        </li>
      </ul>
      <ThemeToggle class="ml-1" />
      <!-- menú móvil -->
      <div class="dropdown dropdown-end sm:hidden">
        <button tabindex="0" class="btn btn-ghost btn-circle btn-sm" aria-label="Abrir menú">
          <svg class="size-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <ul tabindex="0" class="menu dropdown-content mt-2 w-44 rounded-box border border-base-300 bg-base-100 p-2 shadow">
          <li v-for="l in links" :key="l.to"><NuxtLink :to="l.to">{{ l.label }}</NuxtLink></li>
        </ul>
      </div>
    </nav>
  </header>
</template>
