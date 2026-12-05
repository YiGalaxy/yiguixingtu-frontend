<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import MarkdownEditor from '@/components/MarkdownEditor.vue'
import { createAdminPost, getAdminCategories, getAdminPost, getAdminTags, updateAdminPost, updateAdminPostStatus, uploadAdminMedia } from '@/services/api/adminApi'
import type { PostWrite } from '@/services/api/publicApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const postId = computed(() => Number(route.params.id) || 0)
const isEdit = computed(() => postId.value > 0)
const postQuery = useQuery({ queryKey: computed(() => ['admin', 'post', postId.value]), queryFn: () => getAdminPost(postId.value), enabled: computed(() => isEdit.value) })
const categoryQuery = useQuery({ queryKey: ['admin', 'categories'], queryFn: getAdminCategories })
const tagsQuery = useQuery({ queryKey: ['admin', 'tags'], queryFn: getAdminTags })
const form = reactive<PostWrite>({ title: '', excerpt: '', bodyMarkdown: '', status: 'draft', visibility: 'public', tagIds: [] })
const slug = ref('')
const quote = ref('')
const seoTitle = ref('')
const seoDescription = ref('')
const coverUrl = ref('')
const coverMediaId = ref<number | null>(null)
const selectedCategory = ref<number | null>(null)
const feedback = ref('')
const feedbackError = ref(false)
const saveMutation = useMutation({
  mutationFn: () => {
    const payload: PostWrite = { ...form, slug: slug.value.trim() || undefined, quote: quote.value.trim() || undefined, seoTitle: seoTitle.value.trim() || undefined, seoDescription: seoDescription.value.trim() || undefined, coverMediaId: coverMediaId.value, categoryId: selectedCategory.value, tagIds: [...(form.tagIds || [])] }
    if (bodyUploading.value || uploadMutation.isPending.value) throw new Error('请等待图片上传完成后保存。')
    return isEdit.value ? updateAdminPost(postId.value, payload) : createAdminPost(payload)
  },
  onSuccess: async (post) => {
    feedbackError.value = false
    feedback.value = form.status === 'published' ? '文章内容已保存，正在发布。' : '草稿已保存到服务器。'
    if (form.status !== 'published') notifyAdmin('草稿已保存。')
    await queryClient.invalidateQueries({ queryKey: ['admin', 'posts'] })
    if (!isEdit.value) void router.replace({ name: 'admin-post-edit', params: { id: post.id } })
  },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '保存失败，请稍后重试。'; notifyAdmin(feedback.value, 'error') },
})
const publishMutation = useMutation({
  mutationFn: async () => {
    const post = await saveMutation.mutateAsync()
    return updateAdminPostStatus(post.id, 'published', new Date().toISOString())
  },
  onSuccess: async () => {
    feedbackError.value = false
    feedback.value = '文章已发布。'; notifyAdmin('文章已发布。')
    await queryClient.invalidateQueries({ queryKey: ['admin', 'posts'] })
  },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '发布失败，请稍后重试。'; notifyAdmin(feedback.value, 'error') },
})
const uploadMutation = useMutation({
  mutationFn: (file: File) => uploadAdminMedia(file, form.title.trim()),
  onSuccess: (media) => { coverMediaId.value = media.id; coverUrl.value = media.url; feedbackError.value = false; feedback.value = '封面已上传。'; notifyAdmin(feedback.value) },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '上传失败，请稍后重试。'; notifyAdmin(feedback.value, 'error') },
})
const bodyUploading = ref(false)

watch(() => postQuery.data.value, (post) => {
  if (!post) return
  form.title = post.title
  form.excerpt = post.excerpt
  form.bodyMarkdown = post.bodyMarkdown
  form.status = post.status
  form.visibility = post.visibility
  form.tagIds = [...(post.tagIds || [])]
  slug.value = post.slug
  quote.value = post.quote || ''
  seoTitle.value = post.seoTitle || ''
  seoDescription.value = post.seoDescription || ''
  coverMediaId.value = post.coverMediaId ?? null
  coverUrl.value = post.coverUrl || ''
  selectedCategory.value = post.categoryId ?? null
}, { immediate: true })

function saveDraft(event?: Event): void {
  event?.preventDefault()
  if (!form.title.trim() || !form.bodyMarkdown.trim()) {
    feedbackError.value = true
    feedback.value = '请填写文章标题和正文。'
    return
  }
  form.status = 'draft'
  saveMutation.mutate()
}

async function publishPost(): Promise<void> {
  if (!form.title.trim() || !form.bodyMarkdown.trim()) {
    feedbackError.value = true
    feedback.value = '请填写文章标题和正文。'
    return
  }
  if (!coverMediaId.value) {
    feedbackError.value = true
    feedback.value = '请先上传文章封面，再发布文章。'
    return
  }
  const confirmed = await confirmAdminAction({ title: isEdit.value ? '发布这篇文章？' : '创建并发布这篇文章？', message: '文章会立即对访客公开。可以在文章列表中随时撤回。', confirmLabel: '确认发布', danger: false })
  if (!confirmed) return
  form.status = 'published'
  publishMutation.mutate()
}

async function removeCover(): Promise<void> {
  if (await confirmAdminAction({ title: '移除文章封面？', message: '封面上传到媒体库的文件会保留；保存文章后，文章将不再引用它。', confirmLabel: '移除封面', danger: false })) { coverUrl.value = ''; coverMediaId.value = null }
}

function onFileChange(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) uploadMutation.mutate(file)
  ;(event.target as HTMLInputElement).value = ''
}

function toggleTag(id: number, checked: boolean): void {
  const ids = new Set(form.tagIds || [])
  if (checked) ids.add(id)
  else ids.delete(id)
  form.tagIds = [...ids]
}

</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading editor-page-heading">
      <div><p class="eyebrow">{{ isEdit ? 'EDIT STORY' : 'NEW STORY' }}</p><h1>{{ isEdit ? '编辑文章' : '写一篇新文章' }}</h1><p>支持 Markdown 双栏预览、拖拽图片和快捷键写作。</p></div>
      <div class="heading-actions"><RouterLink class="admin-secondary-button" to="/admin/posts">返回列表</RouterLink><button class="admin-secondary-button" type="button" :disabled="saveMutation.isPending.value" @click="saveDraft()">保存草稿</button><button class="admin-primary-button" type="button" :disabled="publishMutation.isPending.value" @click="publishPost()">{{ publishMutation.isPending.value ? '发布中…' : '发布文章' }}</button></div>
    </section>
    <p v-if="isEdit && postQuery.isPending.value" class="admin-state" role="status">正在载入文章…</p>
    <p v-else-if="isEdit && postQuery.isError.value" class="admin-state admin-error" role="alert">文章无法载入：{{ postQuery.error.value instanceof Error ? postQuery.error.value.message : '请求失败' }}</p>
    <form v-else class="editor-layout" @submit="saveDraft">
      <div class="editor-main-column">
        <section class="admin-panel editor-title-panel">
          <label class="sr-only" for="post-title">文章标题</label>
          <input id="post-title" v-model="form.title" class="editor-title-input" placeholder="输入文章标题…" maxlength="240" required />
          <label class="sr-only" for="post-slug">文章 slug</label>
          <input id="post-slug" v-model="slug" class="editor-slug-input" placeholder="URL slug（可留空，自动生成）" maxlength="180" />
        </section>
        <section class="admin-panel editor-body-panel">
          <MarkdownEditor v-model="form.bodyMarkdown" @save="saveDraft()" @busy="bodyUploading = $event" />
        </section>
        <section class="admin-panel editor-extra-panel">
          <label>文章摘要<textarea v-model="form.excerpt" rows="3" maxlength="600" placeholder="用几句话介绍文章，帮助读者快速了解内容。" /></label>
          <label>引用句<textarea v-model="quote" rows="2" maxlength="500" placeholder="可选，在详情页突出显示。" /></label>
          <details class="seo-details"><summary>搜索摘要设置</summary><label>SEO 标题<input v-model="seoTitle" maxlength="240" /></label><label>SEO 描述<textarea v-model="seoDescription" rows="2" maxlength="500" /></label></details>
        </section>
      </div>
      <aside class="editor-side-column">
        <section class="admin-panel editor-side-panel">
          <header class="editor-section-heading"><h2>发布选项</h2></header>
          <label>状态<select v-model="form.status"><option value="draft">草稿</option><option value="published">已发布</option><option value="archived">已归档</option></select></label>
          <label>可见性<select v-model="form.visibility"><option value="public">公开</option><option value="private">私密</option></select></label>
          <label>分类<select v-model.number="selectedCategory"><option :value="null">未分类</option><option v-for="category in categoryQuery.data.value || []" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
          <p v-if="categoryQuery.isError.value" class="form-message form-message-error" role="status">分类读取失败。</p>
        </section>
        <section class="admin-panel editor-side-panel">
          <header class="editor-section-heading"><h2>标签</h2></header>
          <p v-if="tagsQuery.isPending.value" class="muted-copy">正在读取标签…</p>
          <p v-else-if="tagsQuery.isError.value" class="form-message form-message-error" role="status">标签读取失败。</p>
          <div v-else class="tag-picker"><label v-for="tag in tagsQuery.data.value || []" :key="tag.id"><input type="checkbox" :checked="form.tagIds?.includes(tag.id)" @change="toggleTag(tag.id, ($event.target as HTMLInputElement).checked)" />{{ tag.name }}</label><p v-if="!tagsQuery.data.value?.length" class="muted-copy">暂无可用标签。</p></div>
        </section>
        <section class="admin-panel editor-side-panel">
          <header class="editor-section-heading"><h2>文章封面</h2></header>
          <div class="cover-preview"><img v-if="coverUrl" :src="coverUrl" :alt="form.title ? `${form.title} 封面` : '文章封面'" /><div v-else class="cover-empty" aria-hidden="true"><span>封面预览</span></div></div>
          <label class="upload-control">{{ uploadMutation.isPending.value ? '正在上传…' : '选择并上传封面' }}<input type="file" accept="image/jpeg,image/png,image/webp" :disabled="uploadMutation.isPending.value" @change="onFileChange" /></label>
          <button v-if="coverUrl" class="link-button" type="button" @click="removeCover">移除封面</button>
          <p class="muted-copy">支持上传 PNG、JPEG、WebP 图片，保存时与文章关联。</p>
        </section>
        <p v-if="feedback" class="form-message" :class="{ 'form-message-error': feedbackError }" role="status" aria-live="polite">{{ feedback }}</p>
      </aside>
    </form>
  </AdminLayout>
</template>
