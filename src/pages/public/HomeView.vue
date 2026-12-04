<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { getPosts, getSite } from '@/services/api/publicApi'

const siteQuery = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
const featuredQuery = useQuery({ queryKey: ['public', 'posts', 'featured'], queryFn: () => getPosts({ featured: true, size: 6 }) })
</script>

<template>
  <PublicLayout>
    <main class="site-shell home-page">
    <section class="hero" aria-labelledby="hero-title">
      <p class="eyebrow">阅读 · 城市漫游 · 日常片段</p>
      <h1 id="hero-title">{{ siteQuery.data.value?.heroTitle || '把时间放慢，记下路上的微光。' }}</h1>
      <p class="hero-copy">{{ siteQuery.data.value?.heroDescription || '在亿轨星途，收藏读过的句子、走过的街道，以及那些值得反复回想的小事。' }}</p>
      <RouterLink class="primary-link" :to="siteQuery.data.value?.heroActionUrl || '/blog'">{{ siteQuery.data.value?.heroActionLabel || '从最新文章开始' }} <span aria-hidden="true">↗</span></RouterLink>
      <div v-if="siteQuery.data.value?.heroCharacters?.length" class="hero-character-list" aria-label="首页角色">
        <article v-for="character in [...siteQuery.data.value.heroCharacters].sort((a, b) => a.sortOrder - b.sortOrder)" :key="character.imageMediaId" class="hero-character">
          <img v-if="character.imageUrl" :src="character.imageUrl" :alt="character.name" />
          <div><strong>{{ character.name }}</strong><p v-if="character.dialogue.length">{{ character.dialogue[0] }}</p></div>
        </article>
      </div>
      <div class="hero-mark" aria-hidden="true">轨</div>
    </section>

    <section v-if="siteQuery.data.value?.gallery?.length" class="home-gallery-section" aria-labelledby="gallery-title">
      <div class="section-heading"><div><p class="eyebrow">FIELD NOTES</p><h2 id="gallery-title">途中拾光</h2></div></div>
      <div class="home-gallery-grid"><article v-for="item in [...siteQuery.data.value.gallery].sort((a, b) => a.sortOrder - b.sortOrder)" :key="item.mediaId" class="home-gallery-item"><img v-if="item.url" :src="item.url" :alt="item.title" loading="lazy" /><div v-else class="gallery-image-placeholder" aria-hidden="true">軌</div><h3>{{ item.title }}</h3><p>{{ item.description }}</p></article></div>
    </section>

    <section class="featured-section" aria-labelledby="featured-title">
      <div class="section-heading">
        <div><p class="eyebrow">SELECTED STORIES</p><h2 id="featured-title">沿着最近的文字继续走</h2></div>
        <RouterLink class="quiet-link" to="/blog">全部文章 <span aria-hidden="true">↗</span></RouterLink>
      </div>
      <p v-if="featuredQuery.isPending.value" class="inline-state" role="status">正在整理文章……</p>
      <div v-else-if="featuredQuery.isError.value" class="inline-state error-state" role="alert">精选文章暂时无法加载，请稍后再试。</div>
      <div v-else-if="!featuredQuery.data.value?.items.length" class="inline-state">还没有精选文章，稍后再来看看。</div>
      <div v-else class="story-grid">
        <article v-for="(post, index) in featuredQuery.data.value.items" :key="post.slug" class="story-card" :class="`story-card-${index % 3}`">
          <div class="story-art" aria-hidden="true"><span>{{ String(index + 1).padStart(2, '0') }}</span></div>
          <div class="story-meta"><span>{{ post.category }}</span><time :datetime="post.publishedAt">{{ new Date(post.publishedAt).toLocaleDateString('zh-CN') }}</time><span>{{ post.readMinutes }} 分钟</span></div>
          <h3><RouterLink :to="`/blog/${encodeURIComponent(post.slug)}`">{{ post.title }}</RouterLink></h3>
          <p>{{ post.excerpt }}</p>
          <RouterLink class="story-read" :to="`/blog/${encodeURIComponent(post.slug)}`" :aria-label="`阅读文章：${post.title}`">继续阅读 <span aria-hidden="true">↗</span></RouterLink>
        </article>
      </div>
    </section>
    </main>
  </PublicLayout>
</template>
