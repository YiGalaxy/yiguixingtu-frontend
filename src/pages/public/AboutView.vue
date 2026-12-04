<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { getSite } from '@/services/api/publicApi'

const siteQuery = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
</script>

<template>
  <PublicLayout>
    <main class="public-main about-page">
      <header class="page-intro"><p class="eyebrow">ABOUT THIS JOURNEY</p><h1>关于我</h1><p>认识这个站点背后的作者，以及这段记录旅程的起点。</p></header>
      <p v-if="siteQuery.isPending.value" class="inline-state" role="status">正在读取站点介绍……</p>
      <p v-else-if="siteQuery.isError.value" class="inline-state error-state" role="alert">站点介绍暂时无法加载，请稍后重试。</p>
      <section v-else class="about-panel">
        <div class="about-monogram" aria-hidden="true">{{ (siteQuery.data.value?.authorName || '轨').slice(0, 1) }}</div>
        <div><p class="eyebrow">THE AUTHOR</p><h2>{{ siteQuery.data.value?.authorName || '亿轨星途' }}</h2><p class="about-bio">{{ siteQuery.data.value?.authorBio || '用文字记下走过的地方、读过的故事和日常里的微光。' }}</p>
          <p v-if="siteQuery.data.value?.location" class="about-location">{{ siteQuery.data.value.location }}</p>
          <div v-if="siteQuery.data.value?.socialLinks?.some((link) => link.enabled)" class="about-links" aria-label="社交链接">
            <a v-for="link in siteQuery.data.value.socialLinks.filter((item) => item.enabled).sort((a, b) => a.sortOrder - b.sortOrder)" :key="link.platform" :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }} <span aria-hidden="true">↗</span></a>
          </div>
          <a v-else-if="siteQuery.data.value?.contactEmail" class="about-email" :href="`mailto:${siteQuery.data.value.contactEmail}`">{{ siteQuery.data.value.contactEmail }}</a>
        </div>
      </section>
    </main>
  </PublicLayout>
</template>
