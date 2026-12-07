<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { deleteAdminMedia, getAdminMedia, uploadAdminMedia } from '@/services/api/adminApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const queryClient = useQueryClient()
const page = ref(1)
const searchInput = ref('')
const search = ref('')
const queryKey = computed(() => ['admin', 'media', page.value, search.value])
const mediaQuery = useQuery({ queryKey, queryFn: () => getAdminMedia({ page: page.value, size: 24, q: search.value || undefined }) })
const feedback = ref('')
const feedbackError = ref(false)
const uploadMutation = useMutation({
  mutationFn: (file: File) => uploadAdminMedia(file),
  onSuccess: async () => { feedbackError.value = false; feedback.value = '图片已加入媒体库。'; notifyAdmin('图片已加入媒体库。'); page.value = 1; await queryClient.invalidateQueries({ queryKey: ['admin', 'media'] }) },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '上传失败，请检查图片格式和大小。'; notifyAdmin(feedback.value, 'error') },
})
const deleteMutation = useMutation({
  mutationFn: deleteAdminMedia,
  onSuccess: async () => { feedbackError.value = false; feedback.value = '媒体已删除。'; notifyAdmin('媒体已删除。'); await queryClient.invalidateQueries({ queryKey: ['admin', 'media'] }) },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '删除失败；正在被文章引用的图片不能删除。'; notifyAdmin(feedback.value, 'error') },
})
const result = computed(() => mediaQuery.data.value)

function onFileChange(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) uploadMutation.mutate(file)
  input.value = ''
}
function applySearch(): void { page.value = 1; search.value = searchInput.value.trim() }
async function confirmDelete(id: number): Promise<void> {
  if (await confirmAdminAction({ title: '删除这张图片？', message: '删除时会自动从首页图片墙移除对应项。仍被文章用作封面的图片需要先在文章编辑页更换封面。删除后无法恢复。', confirmLabel: '删除图片' })) deleteMutation.mutate(id)
}
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">MEDIA LIBRARY</p><h1>媒体库</h1><p>管理站点文章和首页使用的图片素材。</p></div><label class="admin-primary-button media-upload-button">{{ uploadMutation.isPending.value ? '正在上传…' : '上传图片' }}<input type="file" accept=".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp" :disabled="uploadMutation.isPending.value" @change="onFileChange" /></label></section>
    <section class="admin-panel media-panel">
      <form class="message-filters" @submit.prevent="applySearch"><label class="media-search">搜索文件名<input v-model="searchInput" type="search" placeholder="输入文件名或描述" /></label><button class="admin-secondary-button" type="submit">搜索</button></form>
      <p v-if="mediaQuery.isPending.value" class="admin-state" role="status">正在读取媒体库……</p>
      <div v-else-if="mediaQuery.isError.value" class="admin-state admin-error" role="alert"><p>媒体库暂时无法读取。</p><button class="admin-secondary-button" type="button" @click="mediaQuery.refetch()">重试</button></div>
      <p v-else-if="!result?.items.length" class="admin-state">没有找到图片。支持 JPG、JPEG、PNG、GIF 和 WebP。</p>
      <div v-else class="media-grid">
        <article v-for="asset in result.items" :key="asset.id" class="media-card">
          <a class="media-image" :href="asset.url" target="_blank" rel="noopener noreferrer"><img :src="asset.url" :alt="asset.alt || asset.fileName" loading="lazy" /></a>
          <div class="media-card-copy"><strong :title="asset.fileName">{{ asset.fileName }}</strong><small>{{ asset.width && asset.height ? `${asset.width} × ${asset.height} · ` : '' }}{{ Math.max(1, Math.round(asset.sizeBytes / 1024)) }} KB</small><button class="link-button" type="button" :disabled="deleteMutation.isPending.value" @click="confirmDelete(asset.id)">删除</button></div>
        </article>
      </div>
      <footer v-if="result && result.total > result.size" class="admin-pagination"><button type="button" :disabled="page <= 1" @click="page--">上一页</button><span>第 {{ result.page }} 页 · 共 {{ result.total }} 张</span><button type="button" :disabled="page * result.size >= result.total" @click="page++">下一页</button></footer>
    </section>
    <p v-if="feedback" class="form-message" :class="{ 'form-message-error': feedbackError }" role="status" aria-live="polite">{{ feedback }}</p>
  </AdminLayout>
</template>
