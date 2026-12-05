import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/base.css'
import { renderMarkdown } from './features/content/renderMarkdown'
import { queryClient } from './services/queryClient'

declare global {
  interface Window {
    renderArticleMarkdown: (markdown: string) => string
  }
}

window.renderArticleMarkdown = renderMarkdown

createApp(App)
  .use(createPinia())
  .use(router)
  .use(VueQueryPlugin, { queryClient })
  .mount('#app')
