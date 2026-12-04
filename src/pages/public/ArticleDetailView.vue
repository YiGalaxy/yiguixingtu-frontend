<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import MarkdownContent from '@/components/MarkdownContent.vue'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { getComments, getPost, submitComment } from '@/services/api/publicApi'

const route = useRoute()
const queryClient = useQueryClient()
const slug = computed(() => String(route.params.slug || ''))
const postQuery = useQuery({ queryKey: computed(() => ['public', 'post', slug.value]), queryFn: () => getPost(slug.value), enabled: computed(() => Boolean(slug.value)) })
const commentsQuery = useQuery({ queryKey: computed(() => ['public', 'comments', slug.value]), queryFn: () => getComments(slug.value), enabled: computed(() => Boolean(slug.value)) })
const name = ref('')
const email = ref('')
const body = ref('')
const formMessage = ref('')
const formError = ref(false)
const commentMutation = useMutation({
  mutationFn: () => submitComment(slug.value, { name: name.value.trim(), email: email.value.trim() || undefined, body: body.value.trim() }),
  onSuccess: async (result) => {
    name.value = ''
    email.value = ''
    body.value = ''
    formError.value = false
    formMessage.value = result.message || '评论已提交，审核通过后会显示在文章下方。'
    await queryClient.invalidateQueries({ queryKey: ['admin', 'comments'] })
  },
  onError: (error) => {
    formError.value = true
    formMessage.value = error instanceof Error ? error.message : '评论暂时没有送达，请稍后重试。'
  },
})
const postError = computed(() => postQuery.error.value instanceof Error ? postQuery.error.value.message : '暂时无法读取文章。')

function submit(event: Event): void {
  event.preventDefault()
  if (!name.value.trim() || !body.value.trim()) {
    formError.value = true
    formMessage.value = '请填写称呼和评论内容。'
    return
  }
  formMessage.value = ''
  commentMutation.mutate()
}
</script>

<template>
  <PublicLayout>
    <main class="public-main article-page">
      <div v-if="postQuery.isPending.value" class="content-state" role="status" aria-busy="true">正在打开文章……</div>
      <section v-else-if="postQuery.isError.value" class="content-state error-state" role="alert">
        <h1>文章暂时无法打开</h1><p>{{ postError }}</p>
      </section>
      <template v-else-if="postQuery.data.value">
        <article class="article-content">
          <RouterLink class="quiet-link back-link" to="/blog">← 返回文章列表</RouterLink>
          <div v-if="postQuery.data.value.coverUrl" class="article-cover"><img :src="postQuery.data.value.coverUrl" :alt="postQuery.data.value.title" /></div>
          <header class="article-header">
            <p class="eyebrow">{{ postQuery.data.value.category }} <span aria-hidden="true">·</span> {{ postQuery.data.value.readMinutes }} 分钟阅读</p>
            <h1>{{ postQuery.data.value.title }}</h1>
            <p class="article-excerpt">{{ postQuery.data.value.excerpt }}</p>
            <div class="article-byline"><span>{{ postQuery.data.value.authorName }}</span><time :datetime="postQuery.data.value.publishedAt">{{ new Date(postQuery.data.value.publishedAt).toLocaleDateString('zh-CN') }}</time></div>
          </header>
          <blockquote v-if="postQuery.data.value.quote" class="article-quote">{{ postQuery.data.value.quote }}</blockquote>
          <MarkdownContent :markdown="postQuery.data.value.bodyMarkdown" />
          <div v-if="postQuery.data.value.tags.length" class="article-tags" aria-label="文章标签">
            <span v-for="tag in postQuery.data.value.tags" :key="tag"># {{ tag }}</span>
          </div>
        </article>

        <section class="comments-section" aria-labelledby="comments-title">
          <header class="section-heading"><div><p class="eyebrow">CONVERSATION</p><h2 id="comments-title">读者留言</h2></div></header>
          <p v-if="commentsQuery.isPending.value" class="inline-state" role="status">正在读取留言……</p>
          <p v-else-if="commentsQuery.isError.value" class="inline-state error-state" role="alert">留言暂时无法加载。</p>
          <div v-else-if="!commentsQuery.data.value?.items.length" class="inline-state">还没有通过审核的留言。</div>
          <div v-else class="comment-list">
            <article v-for="comment in commentsQuery.data.value.items" :key="comment.id" class="comment-item">
              <div class="comment-mark" aria-hidden="true">{{ comment.name.slice(0, 1) }}</div>
              <div><div class="comment-heading"><strong>{{ comment.name }}</strong><time :datetime="comment.createdAt">{{ new Date(comment.createdAt).toLocaleDateString('zh-CN') }}</time></div><p>{{ comment.body }}</p></div>
            </article>
          </div>

          <form class="comment-form" @submit="submit">
            <h3>写下你的想法</h3>
            <label>怎么称呼你<input v-model="name" name="name" autocomplete="name" maxlength="40" required /></label>
            <label>邮箱 <span class="optional">选填</span><input v-model="email" name="email" type="email" autocomplete="email" maxlength="200" /></label>
            <label>留言内容<textarea v-model="body" name="body" rows="5" maxlength="1200" required /></label>
            <p v-if="formMessage" class="form-message" :class="{ 'form-message-error': formError }" role="status" aria-live="polite">{{ formMessage }}</p>
            <button class="primary-link" type="submit" :disabled="commentMutation.isPending.value">{{ commentMutation.isPending.value ? '正在提交…' : '提交审核' }} <span aria-hidden="true">↗</span></button>
          </form>
        </section>
      </template>
    </main>
  </PublicLayout>
</template>
