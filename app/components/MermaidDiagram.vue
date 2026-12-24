<!-- Diagrama Mermaid con zoom y arrastre (svg-pan-zoom) en línea y en pantalla completa.
     mermaid y svg-pan-zoom se cargan de forma dinámica, solo en las páginas con diagramas. -->
<script setup lang="ts">
const props = defineProps<{ code: string }>()
const emit = defineEmits<{ failed: [] }>()

type PanZoom = {
  zoomBy: (n: number) => void
  zoomAtPointBy: (n: number, p: { x: number, y: number }) => void
  panBy: (p: { x: number, y: number }) => void
  getZoom: () => number
  getPan: () => { x: number, y: number }
  zoom: (n: number) => void
  pan: (p: { x: number, y: number }) => void
  resize: () => void
  fit: () => void
  center: () => void
  destroy: () => void
}

const svg = ref('')
const height = ref(360)
const full = ref(false)
const frame = ref<HTMLElement | null>(null)
const fullFrame = ref<HTMLElement | null>(null)
const dialog = ref<HTMLDialogElement | null>(null)
const uid = useId()
let seq = 0
let inline: PanZoom | null = null
let big: PanZoom | null = null
let observer: MutationObserver | null = null

const STEP = 1.25

async function mount(host: HTMLElement | null, keep?: { zoom: number, pan: { x: number, y: number } } | null) {
  const el = host?.querySelector('svg') as SVGSVGElement | null
  if (!el) return null
  // Mermaid fija un max-width: lo quitamos para que el SVG llene el marco.
  // Ojo: el resto del style son variables CSS de color (--_alc…), así que no se borra entero.
  el.style.removeProperty('max-width')
  el.setAttribute('width', '100%')
  el.setAttribute('height', '100%')
  const { default: svgPanZoom } = await import('svg-pan-zoom')
  const pz = svgPanZoom(el, {
    zoomEnabled: true,
    panEnabled: true,
    controlIconsEnabled: false,
    dblClickZoomEnabled: false,
    mouseWheelZoomEnabled: false, // la rueda solo hace zoom con Ctrl/Cmd (ver onWheel)
    preventMouseEventsDefault: true,
    fit: true,
    center: true,
    minZoom: 0.3,
    maxZoom: 10,
  }) as unknown as PanZoom
  if (keep) {
    pz.zoom(keep.zoom)
    pz.pan(keep.pan)
  }
  return pz
}

function safeDestroy(pz: PanZoom | null) {
  try { pz?.destroy() }
  catch { /* el SVG ya se había sustituido */ }
}

function snapshot(pz: PanZoom | null) {
  return pz ? { zoom: pz.getZoom(), pan: pz.getPan() } : null
}

async function render() {
  try {
    const { default: mermaid } = await import('mermaid')
    const dark = document.documentElement.getAttribute('data-theme') !== 'light'
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'default' })
    const { svg: out } = await mermaid.render(`mmd-${uid}-${seq++}`, props.code)

    // Conserva zoom y posición al redibujar por cambio de tema
    const keepInline = snapshot(inline)
    const keepBig = snapshot(big)
    safeDestroy(inline)
    safeDestroy(big)
    inline = big = null

    svg.value = out
    await nextTick()

    if (!keepInline) {
      // Altura del marco según la proporción del diagrama, con límites razonables
      const vb = frame.value?.querySelector('svg')?.viewBox.baseVal
      const w = frame.value?.clientWidth ?? 0
      if (vb?.width && w) height.value = Math.min(520, Math.max(240, Math.round(w * vb.height / vb.width)))
      await nextTick()
    }
    inline = await mount(frame.value, keepInline)
    if (full.value) big = await mount(fullFrame.value, keepBig)
  }
  catch {
    emit('failed')
  }
}

// --- Controles (comunes al marco en línea y al de pantalla completa) ---
function onWheel(e: WheelEvent, pz: PanZoom | null, host: HTMLElement | null) {
  if (!pz || !host || !(e.ctrlKey || e.metaKey)) return // sin Ctrl/Cmd la rueda desplaza la página
  e.preventDefault()
  const r = host.getBoundingClientRect()
  pz.zoomAtPointBy(e.deltaY < 0 ? STEP : 1 / STEP, { x: e.clientX - r.left, y: e.clientY - r.top })
}

function reset(pz: PanZoom | null) {
  if (!pz) return
  pz.resize()
  pz.fit()
  pz.center()
}

function onKey(e: KeyboardEvent, pz: PanZoom | null) {
  if (!pz) return
  const move = 40
  const actions: Record<string, () => void> = {
    '+': () => pz.zoomBy(STEP),
    '=': () => pz.zoomBy(STEP),
    '-': () => pz.zoomBy(1 / STEP),
    '0': () => reset(pz),
    'ArrowLeft': () => pz.panBy({ x: move, y: 0 }),
    'ArrowRight': () => pz.panBy({ x: -move, y: 0 }),
    'ArrowUp': () => pz.panBy({ x: 0, y: move }),
    'ArrowDown': () => pz.panBy({ x: 0, y: -move }),
  }
  const act = actions[e.key]
  if (act) {
    e.preventDefault()
    act()
  }
}

// Táctil: svg-pan-zoom solo gestiona el ratón, así que arrastre y pellizco van con pointer events
const touches = new Map<number, { x: number, y: number }>()
let lastDist = 0

function dist() {
  const [a, b] = [...touches.values()]
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
}

function onPointerDown(e: PointerEvent) {
  if (e.pointerType !== 'touch') return
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  lastDist = dist()
}

function onPointerMove(e: PointerEvent, pz: PanZoom | null, host: HTMLElement | null) {
  const prev = touches.get(e.pointerId)
  if (e.pointerType !== 'touch' || !prev || !pz || !host) return
  const cur = { x: e.clientX, y: e.clientY }
  touches.set(e.pointerId, cur)
  if (touches.size >= 2) {
    const d = dist()
    if (lastDist && d) {
      const [a, b] = [...touches.values()]
      const r = host.getBoundingClientRect()
      pz.zoomAtPointBy(d / lastDist, { x: (a!.x + b!.x) / 2 - r.left, y: (a!.y + b!.y) / 2 - r.top })
    }
    lastDist = d
  }
  else {
    pz.panBy({ x: cur.x - prev.x, y: cur.y - prev.y })
  }
}

function onPointerEnd(e: PointerEvent) {
  touches.delete(e.pointerId)
  lastDist = dist()
}

// --- Pantalla completa ---
async function openFull() {
  full.value = true
  await nextTick()
  dialog.value?.showModal()
  await nextTick()
  big = await mount(fullFrame.value)
}

function closeFull() {
  safeDestroy(big)
  big = null
  full.value = false
}

function onResize() {
  inline?.resize()
  big?.resize()
}

onMounted(() => {
  render()
  // El ThemeToggle modifica data-theme: redibuja con el tema nuevo
  observer = new MutationObserver(render)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', onResize)
  safeDestroy(inline)
  safeDestroy(big)
})
</script>

<template>
  <div class="not-prose my-6">
    <div class="overflow-hidden rounded-box border border-base-300 bg-base-100">
      <div class="flex items-center justify-between gap-2 border-b border-base-300 bg-base-200 px-3 py-1">
        <span class="truncate text-xs text-base-content/60">Arrastra para mover · Ctrl + rueda para zoom</span>
        <div v-if="svg" class="flex shrink-0 gap-1">
          <button type="button" class="btn btn-xs btn-square btn-ghost" aria-label="Acercar" title="Acercar" @click="inline?.zoomBy(STEP)">+</button>
          <button type="button" class="btn btn-xs btn-square btn-ghost" aria-label="Alejar" title="Alejar" @click="inline?.zoomBy(1 / STEP)">−</button>
          <button type="button" class="btn btn-xs btn-ghost" aria-label="Restablecer vista" title="Restablecer (doble clic)" @click="reset(inline)">Ajustar</button>
          <button type="button" class="btn btn-xs btn-ghost" aria-label="Pantalla completa" title="Pantalla completa" @click="openFull">Ampliar</button>
        </div>
      </div>
      <div class="relative" :style="{ height: `${height}px` }">
        <p v-if="!svg" class="p-4 text-sm text-base-content/60">Cargando diagrama…</p>
        <div
          v-show="svg"
          ref="frame"
          class="size-full cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:cursor-grabbing [&_svg]:size-full"
          tabindex="0"
          role="img"
          aria-label="Diagrama interactivo: arrastra para mover, Ctrl y rueda para hacer zoom"
          @wheel="onWheel($event, inline, frame)"
          @keydown="onKey($event, inline)"
          @dblclick="reset(inline)"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove($event, inline, frame)"
          @pointerup="onPointerEnd"
          @pointercancel="onPointerEnd"
          v-html="svg"
        />
      </div>
    </div>

    <dialog
      v-if="full"
      ref="dialog"
      class="m-auto h-[90vh] w-[95vw] max-w-none overflow-hidden rounded-box border border-base-300 bg-base-100 p-0 backdrop:bg-black/70"
      @close="closeFull"
    >
      <div class="relative size-full">
        <div
          ref="fullFrame"
          class="size-full cursor-grab touch-none outline-none active:cursor-grabbing [&_svg]:size-full"
          tabindex="0"
          role="img"
          aria-label="Diagrama a pantalla completa: arrastra para mover, Ctrl y rueda para hacer zoom"
          @wheel="onWheel($event, big, fullFrame)"
          @keydown="onKey($event, big)"
          @dblclick="reset(big)"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove($event, big, fullFrame)"
          @pointerup="onPointerEnd"
          @pointercancel="onPointerEnd"
          v-html="svg"
        />
        <div class="absolute right-2 top-2 flex gap-1">
          <button type="button" class="btn btn-xs btn-square bg-base-200" aria-label="Acercar" @click="big?.zoomBy(STEP)">+</button>
          <button type="button" class="btn btn-xs btn-square bg-base-200" aria-label="Alejar" @click="big?.zoomBy(1 / STEP)">−</button>
          <button type="button" class="btn btn-xs bg-base-200" aria-label="Restablecer vista" @click="reset(big)">Ajustar</button>
          <button type="button" class="btn btn-xs btn-primary" aria-label="Cerrar" @click="dialog?.close()">Cerrar</button>
        </div>
      </div>
    </dialog>
  </div>
</template>
