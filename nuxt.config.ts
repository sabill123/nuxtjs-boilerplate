// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
  ],

  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:8000',
    },
  },

  app: {
    head: {
      title: '삼성전자 AI 보고서 생성기',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Samsung Global Marketing AI Report Generator' },
      ],
    },
  },

  routeRules: {
    // prerender index route by default
    '/': { prerender: true },
  },
});
