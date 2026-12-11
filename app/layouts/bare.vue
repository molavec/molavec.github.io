<!-- Layout sin contenedor: las demos controlan su propio ancho -->
<template>
  <div class="min-h-dvh flex flex-col bg-base-100 text-base-content">
    <SiteNavbar />
    <main class="flex-1 w-full">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
