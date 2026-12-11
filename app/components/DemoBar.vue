<script setup lang="ts">
const route = useRoute()
const variants = [
  { to: '/demo/home/minimal', label: 'A' },
  { to: '/demo/home/terminal', label: 'B' },
  { to: '/demo/home/split', label: 'C' },
]
</script>

<template>
  <div class="border-b border-base-300 bg-base-200/60">
    <div class="mx-auto max-w-5xl px-4 py-2 flex items-center justify-between text-xs">
      <NuxtLink to="/demo/home" class="link link-hover text-base-content/60">← Variantes de Home</NuxtLink>
      <div class="join">
        <NuxtLink v-for="v in variants" :key="v.to" :to="v.to" class="join-item btn btn-xs" :class="route.path === v.to ? 'btn-primary' : 'btn-ghost'">{{ v.label }}</NuxtLink>
      </div>
    </div>
  </div>
</template>
