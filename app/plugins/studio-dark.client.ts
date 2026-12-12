// Nuxt Studio dibuja su editor dentro de un Shadow DOM (<nuxt-studio>), así que
// el CSS del sitio no le llega. La cabecera de los bloques de código usa
// `bg-neutral-100` sin variante oscura; aquí la corregimos en modo oscuro.
const css = `
.dark .bg-neutral-100 {
  background-color: var(--ui-bg-elevated, #262626);
}
`

export default defineNuxtPlugin(() => {
  const inject = (root: ShadowRoot) => {
    if (root.querySelector('style[data-studio-dark]')) return
    const style = document.createElement('style')
    style.setAttribute('data-studio-dark', '')
    style.textContent = css
    root.appendChild(style)
  }

  const tryInject = () => {
    const root = document.querySelector('nuxt-studio')?.shadowRoot
    if (root) inject(root)
    return !!root
  }

  if (tryInject()) return
  const observer = new MutationObserver(() => {
    if (tryInject()) observer.disconnect()
  })
  observer.observe(document.body, { childList: true, subtree: true })
})
