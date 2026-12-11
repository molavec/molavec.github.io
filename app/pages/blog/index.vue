<script setup lang="ts">
const { data: posts } = await usePosts()
const activeTag = ref<string | null>(null)
const tags = computed(() => [...new Set((posts.value ?? []).flatMap(p => p.tags))].sort())
const filtered = computed(() => (posts.value ?? []).filter(p => !activeTag.value || p.tags.includes(activeTag.value)))
useSeoMeta({ title: `Blog · ${site.name}` })
</script>

<template>
  <div class="space-y-8">
    <header class="space-y-2">
      <h1 class="text-3xl font-semibold tracking-tight">Blog</h1>
      <p class="text-base-content/70">Notas sobre código, arquitectura y herramientas.</p>
    </header>
    <div v-if="tags.length" class="flex flex-wrap gap-2">
      <button class="badge badge-sm cursor-pointer" :class="!activeTag ? 'badge-primary' : 'badge-ghost'" @click="activeTag = null">todos</button>
      <button v-for="t in tags" :key="t" class="badge badge-sm cursor-pointer" :class="activeTag === t ? 'badge-primary' : 'badge-ghost'" @click="activeTag = t">#{{ t }}</button>
    </div>
    <div class="divide-y divide-base-300">
      <PostItem v-for="p in filtered" :key="p.path" :post="p" />
    </div>
  </div>
</template>
