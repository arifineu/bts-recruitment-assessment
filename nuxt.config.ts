import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',

  // Nuxt 4's default srcDir is `app/`. We keep the original repo layout
  // (code at the repo root) so the structure matches the spec.
  srcDir: '.',

  future: {
    compatibilityVersion: 4,
  },

  devtools: { enabled: true },

  modules: ['@pinia/nuxt'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'https://api.escuelajs.co/api/v1',
    },
  },

  app: {
    head: {
      title: 'BTS Store — Product Management',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'BTS.id frontend recruitment test — product management app' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },
})
