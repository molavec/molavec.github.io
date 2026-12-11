<script setup lang="ts">
const { theme, toggle } = useTheme()
</script>

<template>
  <label class="swap swap-rotate btn btn-ghost btn-circle btn-sm" :title="theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'">
    <input type="checkbox" :checked="theme === 'dark'" aria-label="Cambiar tema" @change="toggle">
    <!-- sol -->
    <svg class="swap-off size-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><circle cx="12" cy="12" r="4" /><path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>
    <!-- luna -->
    <svg class="swap-on size-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
  </label>
</template>
