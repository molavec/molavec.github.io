<script setup lang="ts">
// Plantilla de imagen OpenGraph (1200×630) para el Home y los artículos.
withDefaults(defineProps<{
  title?: string
  description?: string
  kicker?: string
}>(), {
  title: 'Miguel Olave',
  description: '',
  kicker: 'molavec.github.io',
})
</script>

<template>
  <div class="flex flex-col justify-between" style="box-sizing:border-box;width:1200px;height:630px;padding:56px 64px;background-color:#0f172a;color:#f8fafc">
    <div class="flex items-center">
      <span class="text-3xl font-bold" style="color:#a5b4fc">~/molavec</span>
    </div>
    <div class="flex flex-col">
      <div class="text-6xl font-bold leading-tight" style="max-width:1000px">{{ title }}</div>
      <div v-if="description" class="mt-5 text-2xl leading-snug" style="color:#cbd5e1;max-width:1000px">{{ description.length > 140 ? description.slice(0, 137) + "…" : description }}</div>
    </div>
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <img src="/avatar.png" width="72" height="72" class="rounded-full" style="background-color:#c7d2fe">
        <div class="flex flex-col ml-5">
          <span class="text-3xl font-bold">Miguel Olave</span>
          <span class="text-2xl" style="color:#94a3b8">Fullstack Developer</span>
        </div>
      </div>
      <span class="text-2xl" style="color:#94a3b8">{{ kicker }}</span>
    </div>
  </div>
</template>
