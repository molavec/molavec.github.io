<template>
  <div class="min-h-dvh flex flex-col bg-base-100 text-base-content">
    <SiteNavbar />
    <main class="flex-1 w-full mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
