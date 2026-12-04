<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { getCategories, getPosts, type PostFilters } from '@/services/api/publicApi'
import { buildBlogQuery, readBlogFilters } from '@/features/blog/blogFilters'

const route = useRoute()
const router = useRouter()
const categoriesQuery = useQuery({ queryKey: ['public', 'categories'], queryFn: getCategories })
const filters = computed<PostFilters>(() => readBlogFilters(route.query))
const postsQuery = useQuery({
  queryKey: computed(() => ['public', 'posts', 'list', filters.value]),
  queryFn: () => getPosts(filters.value),
})
const searchText = computed(() => filters.value.q || '')
const postsErrorMessage = computed(() => postsQuery.error.value instanceof Error ? postsQuery.error.value.message : '网络连接暂不可用。')

function updateRoute(patch: Record<string, string | undefined>): void {
  void router.replace({ name: 'blog', query: buildBlogQuery(route.query, patch) })
}

function submitSearch(event: Event): void {
  event.preventDefault()
  const form = event.currentTarget as HTMLFormElement
  const data = new FormData(form)
  updateRoute({ q: String(data.get('q') || '').trim() || undefined })
}

function setPage(page: number): void {
  void router.push({ name: 'blog', query: { ...route.query, page: String(page) } })
}

function setDuration(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  updateRoute({ duration: value === 'all' ? undefined : value })
}

function setSort(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  updateRoute({ sort: value === 'newest' ? undefined : value })
}
</script>

<template>
  <PublicLayout>
    <main class="public-main blog-page">
      <section class="page-intro">
        <p class="eyebrow">THE JOURNAL</p>
        <h1>文章与片段</h1>
        <p>沿着分类和关键词，找到一段适合此刻的文字。</p>
      </section>

      <section class="blog-controls" aria-label="文章筛选">
        <div class="category-list" aria-label="文章分类">
          <button type="button" :aria-pressed="!filters.category" :class="{ selected: !filters.category }" @click="updateRoute({ category: undefined })">全部</button>
          <button
            v-for="category in categoriesQuery.data.value || []"
            :key="category.slug"
            type="button"
            :aria-pressed="filters.category === category.slug"
            :class="{ selected: filters.category === category.slug }"
            @click="updateRoute({ category: category.slug })"
          >{{ category.name }}</button>
        </div>
        <p v-if="categoriesQuery.isError.value" class="category-error" role="status">分类暂时无法加载，仍可浏览全部文章。</p>
        <form class="filter-form" role="search" @submit="submitSearch">
          <label class="search-field">
            <span class="sr-only">搜索文章</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
            <input name="q" type="search" :value="searchText" placeholder="搜索标题、摘要或分类" />
          </label>
          <label class="select-field">
            <span class="sr-only">阅读时长</span>
            <select :value="filters.duration" @change="setDuration">
              <option value="all">全部时长</option><option value="short">5 分钟以内</option><option value="medium">6–10 分钟</option><option value="long">10 分钟以上</option>
            </select>
          </label>
          <label class="select-field">
            <span class="sr-only">排序方式</span>
            <select :value="filters.sort" @change="setSort">
              <option value="newest">最新发布</option><option value="oldest">最早发布</option><option value="shortest">阅读时间从短到长</option><option value="longest">阅读时间从长到短</option><option value="title">标题顺序</option>
            </select>
          </label>
          <button class="search-submit" type="submit">搜索</button>
        </form>
      </section>

      <div class="results-line">
        <span>{{ postsQuery.data.value ? `找到 ${postsQuery.data.value.total} 篇文章` : '文章列表' }}</span>
        <span v-if="postsQuery.isFetching.value" role="status">正在更新…</span>
      </div>

      <section v-if="postsQuery.isPending.value" class="story-grid" aria-label="正在加载文章" aria-busy="true">
        <div v-for="item in 6" :key="item" class="story-skeleton"><span /><span /><span /></div>
      </section>
      <section v-else-if="postsQuery.isError.value" class="content-state error-state" role="alert">
        <h2>文章暂时无法加载</h2><p>{{ postsErrorMessage }}</p><button type="button" class="text-button" @click="postsQuery.refetch()">重试</button>
      </section>
      <section v-else-if="!postsQuery.data.value?.items.length" class="content-state" aria-live="polite">
        <span class="empty-mark" aria-hidden="true">轨</span><h2>这里暂时没有文章</h2><p>试试换一个分类或关键词。</p><button type="button" class="text-button" @click="router.replace({ name: 'blog' })">清除筛选</button>
      </section>
      <section v-else class="story-grid" aria-label="文章列表" aria-live="polite">
        <article v-for="(post, index) in postsQuery.data.value.items" :key="post.slug" class="story-card" :class="`story-card-${index % 3}`">
          <RouterLink class="story-cover" :to="`/blog/${encodeURIComponent(post.slug)}`" :aria-label="`阅读文章：${post.title}`">
            <img v-if="post.coverUrl" :src="post.coverUrl" :alt="post.title" loading="lazy" />
            <span v-else class="story-art" aria-hidden="true">{{ String(index + 1 + (filters.page! - 1) * filters.size!).padStart(2, '0') }}</span>
          </RouterLink>
          <div class="story-meta"><span>{{ post.category }}</span><time :datetime="post.publishedAt">{{ new Date(post.publishedAt).toLocaleDateString('zh-CN') }}</time><span>{{ post.readMinutes }} 分钟</span></div>
          <h2><RouterLink :to="`/blog/${encodeURIComponent(post.slug)}`">{{ post.title }}</RouterLink></h2>
          <p class="story-excerpt">{{ post.excerpt }}</p>
          <div class="story-bottom"><span>{{ post.authorName }}</span><RouterLink class="story-read" :to="`/blog/${encodeURIComponent(post.slug)}`">阅读 <span aria-hidden="true">↗</span></RouterLink></div>
        </article>
      </section>

      <nav v-if="postsQuery.data.value && postsQuery.data.value.total > filters.size!" class="pagination" aria-label="文章分页">
        <button type="button" :disabled="filters.page! <= 1" @click="setPage(filters.page! - 1)">上一页</button>
        <span>第 {{ filters.page }} 页</span>
        <button type="button" :disabled="filters.page! * filters.size! >= postsQuery.data.value.total" @click="setPage(filters.page! + 1)">下一页</button>
      </nav>
    </main>
  </PublicLayout>
</template>
