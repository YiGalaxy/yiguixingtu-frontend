<script setup lang="ts">
import { RouterLink } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
</script>

<template>
  <PublicLayout>
    <main class="public-main not-found-page"><section class="not-found-card"><p class="eyebrow">404 · TRACK ENDED</p><h1>这条路暂时没有站点。</h1><p>检查一下地址，或者回到首页重新出发。</p><RouterLink class="primary-link" to="/">返回首页 <span aria-hidden="true">↗</span></RouterLink></section></main>
  </PublicLayout>
</template>
