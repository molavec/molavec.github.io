<script setup lang="ts">
const route = useRoute()
const { data: page } = await useAsyncData('page-' + route.path, () =>
  queryCollection('pages').path(route.path).first(),
)
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Página no encontrada', fatal: true })
useSeoMeta({ title: () => `${page.value?.title} · ${site.name}`, description: () => page.value?.description })
</script>

<template>
  <article v-if="page" class="prose prose-neutral dark:prose-invert max-w-none prose-a:text-primary">
    <ContentRenderer :value="page" />
  </article>
</template>
