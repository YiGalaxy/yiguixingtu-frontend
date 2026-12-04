<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const title = computed(() => String(route.meta.title || '页面暂未开放'))
</script>

<template>
  <main class="site-shell placeholder-page">
    <header class="site-header">
      <RouterLink class="wordmark" to="/">亿轨星途</RouterLink>
      <RouterLink class="quiet-link" to="/">返回首页</RouterLink>
    </header>
    <section class="placeholder-card" aria-live="polite">
      <p class="eyebrow">正在搭建</p>
      <h1>{{ title }}</h1>
      <p>页面骨架已就位，功能会按接口契约逐项接入。</p>
    </section>
  </main>
</template>
