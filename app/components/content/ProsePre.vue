<!-- Reemplaza el <pre> de Nuxt Content: muestra el lenguaje/archivo y un botón para copiar.
     Los bloques ```mermaid se dibujan como diagrama en el cliente (mermaid se carga solo si hace falta). -->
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
const svg = ref('')
const failed = ref(false)
let seq = 0

async function render() {
  if (!isMermaid.value) return
  try {
    const { default: mermaid } = await import('mermaid')
    const dark = document.documentElement.getAttribute('data-theme') !== 'light'
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'default' })
    const { svg: out } = await mermaid.render(`mmd-${useId()}-${seq++}`, props.code)
    svg.value = out
    failed.value = false
  }
  catch {
    failed.value = true
  }
}

onMounted(() => {
  render()
  // Redibuja al cambiar el tema (el ThemeToggle modifica data-theme)
  const obs = new MutationObserver(render)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  onBeforeUnmount(() => obs.disconnect())
})

const copied = ref(false)
async function copy() {
  await navigator.clipboard.writeText(props.code)
  copied.value = true
  setTimeout(() => (copied.value = false), 1600)
}
</script>

<template>
  <div v-if="isMermaid && !failed" class="not-prose my-6 overflow-x-auto rounded-box border border-base-300 bg-base-100 p-4">
    <div v-if="svg" class="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" v-html="svg" />
    <p v-else class="text-sm text-base-content/60">Cargando diagrama…</p>
  </div>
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
