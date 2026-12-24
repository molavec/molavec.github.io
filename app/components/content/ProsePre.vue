<!-- Reemplaza el <pre> de Nuxt Content: muestra el lenguaje/archivo y un botón para copiar.
     Los bloques ```mermaid se dibujan con MermaidDiagram (con zoom y arrastre). -->
<script setup lang="ts">
const props = defineProps({
  code: { type: String, default: '' },
  language: { type: String, default: null },
  filename: { type: String, default: null },
  highlights: { type: Array, default: () => [] },
  meta: { type: String, default: null },
  class: { type: String, default: null },
})

const isMermaid = computed(() => props.language === 'mermaid')
const mermaidFailed = ref(false)

const copied = ref(false)
async function copy() {
  await navigator.clipboard.writeText(props.code)
  copied.value = true
  setTimeout(() => (copied.value = false), 1600)
}
</script>

<template>
  <MermaidDiagram v-if="isMermaid && !mermaidFailed" :code="code" @failed="mermaidFailed = true" />
  <div v-else class="not-prose my-6 overflow-hidden rounded-box border border-base-300">
    <div class="flex items-center justify-between gap-2 border-b border-base-300 bg-base-200 px-3 py-1">
      <span class="font-mono-tight text-xs text-base-content/60 truncate">{{ filename || language || 'text' }}</span>
      <button
        type="button"
        class="btn btn-ghost btn-xs gap-1 font-normal"
        :class="copied ? 'text-success' : 'text-base-content/60'"
        :aria-label="copied ? 'Copiado' : 'Copiar código'"
        @click="copy"
      >
        <svg v-if="!copied" class="size-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
        <svg v-else class="size-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7" /></svg>
        {{ copied ? 'Copiado' : 'Copiar' }}
      </button>
    </div>
    <pre :class="[$props.class, 'm-0 overflow-x-auto p-4 text-sm leading-relaxed']"><slot /></pre>
  </div>
</template>

<style>
pre code .line { display: block; }
</style>
