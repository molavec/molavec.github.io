<template>
  <footer class="mx-auto max-w-3xl px-4 py-10 text-sm text-base-content/60 flex flex-col sm:flex-row gap-3 justify-between">
    <p>© {{ new Date().getFullYear() }} {{ site.name }}</p>
    <div class="flex gap-4">
      <a :href="site.links.github" target="_blank" rel="noopener" class="link link-hover">GitHub</a>
      <a :href="site.links.linkedin" target="_blank" rel="noopener" class="link link-hover">LinkedIn</a>
      <a :href="site.links.email" class="link link-hover">Email</a>
    </div>
  </footer>
</template>
