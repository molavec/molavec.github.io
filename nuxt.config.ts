// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/content', 'nuxt-studio', '@nuxtjs/seo'],
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'Miguel Olave',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Notas sobre código, Vue/Nuxt, TypeScript e integraciones con IA.' },
      ],
      // Aplica el tema guardado antes de pintar, para evitar el parpadeo
      script: [{
        innerHTML: `(function(){try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}})()`,
        tagPosition: 'head',
      }],
    },
  },
  content: {
    build: {
      markdown: {
        highlight: { theme: { default: 'github-light', dark: 'github-dark' } },
      },
    },
  },
  studio: {
    repository: {
      provider: 'github',
      owner: 'molavec',
      repo: 'molavec.github.io',
      branch: 'main',
    },
  },
  site: {
    url: 'https://molavec.github.io',
    name: 'Miguel Olave',
    description: 'Notas sobre código, Vue/Nuxt, TypeScript e integraciones con IA.',
    defaultLocale: 'es',
  },
  ogImage: { defaults: { width: 1200, height: 630 } },
  robots: { disallow: ['/demo', '/_studio'] },
  sitemap: { exclude: ['/demo/**'] },
  compatibilityDate: '2024-04-03',
})
