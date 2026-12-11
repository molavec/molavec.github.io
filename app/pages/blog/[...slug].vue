<script setup lang="ts">
const route = useRoute()
const { data: post } = await useAsyncData('post-' + route.path, () =>
  queryCollection('blog').path(route.path).first(),
)
if (!post.value) throw createError({ statusCode: 404, statusMessage: 'Artículo no encontrado', fatal: true })
useSeoMeta({ title: () => `${post.value?.title} · ${site.name}`, description: () => post.value?.description })
</script>

<template>
  <article v-if="post">
    <NuxtLink to="/blog" class="link link-hover text-sm text-base-content/60">← Blog</NuxtLink>
    <header class="mt-6 mb-10 space-y-3">
      <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">{{ post.title }}</h1>
      <div class="flex flex-wrap items-center gap-2 text-sm text-base-content/60">
        <time class="font-mono-tight">{{ formatDate(post.date) }}</time>
        <span v-for="t in post.tags" :key="t" class="badge badge-ghost badge-sm">#{{ t }}</span>
      </div>
    </header>
    <div class="prose prose-neutral dark:prose-invert max-w-none prose-a:text-primary">
      <ContentRenderer :value="post" />
    </div>
  </article>
</template>
