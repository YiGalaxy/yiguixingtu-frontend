<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getSite } from '@/services/api/publicApi'

const siteQuery = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
const footerLinks = computed(() => [...(siteQuery.data.value?.footerLinks || [])].filter((link) => link.enabled).sort((a, b) => a.sortOrder - b.sortOrder))
</script>

<template>
  <div class="public-layout">
    <header class="site-header">
      <RouterLink class="wordmark" to="/" aria-label="亿轨星途首页"><img class="wordmark-image" src="/assets/img/brand/yiguixingtu-manga.png" alt="亿轨星途" /></RouterLink>
      <nav aria-label="主导航">
        <RouterLink to="/" aria-label="首页"><img src="/assets/img/nav-comic/home.png" alt="" aria-hidden="true" /></RouterLink>
        <RouterLink to="/blog" aria-label="文章"><img src="/assets/img/nav-comic/article.png" alt="" aria-hidden="true" /></RouterLink>
        <RouterLink to="/about" aria-label="关于"><img src="/assets/img/nav-comic/about.png" alt="" aria-hidden="true" /></RouterLink>
        <RouterLink to="/contact" aria-label="留言"><img src="/assets/img/nav-comic/message.png" alt="" aria-hidden="true" /></RouterLink>
      </nav>
    </header>
    <slot />
    <footer class="site-footer">
      <span>© {{ new Date().getFullYear() }} {{ siteQuery.data.value?.siteTitle || '亿轨星途' }}</span>
      <nav v-if="footerLinks.length" class="footer-custom-links" aria-label="页脚链接"><a v-for="link in footerLinks" :key="`${link.label}-${link.url}`" :href="link.url">{{ link.label }}</a></nav>
      <RouterLink to="/admin/login">管理员登录 <span aria-hidden="true">↗</span></RouterLink>
    </footer>
  </div>
</template>
