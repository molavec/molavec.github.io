<script setup lang="ts">
defineProps<{ post: { path: string, title: string, description?: string, date: string, tags?: string[] }, compact?: boolean }>()
</script>

<template>
  <article class="group">
    <NuxtLink :to="post.path" class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 py-3">
      <time class="font-mono-tight text-xs text-base-content/50 sm:w-24 shrink-0">{{ formatDate(post.date) }}</time>
      <div class="min-w-0">
        <h3 class="font-medium group-hover:text-primary transition-colors">{{ post.title }}</h3>
        <p v-if="!compact && post.description" class="text-sm text-base-content/70 mt-1">{{ post.description }}</p>
      </div>
    </NuxtLink>
  </article>
</template>
