<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminComments, moderateAdminComment } from '@/services/api/adminApi'
import type { AdminComment } from '@/services/api/publicApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const queryClient = useQueryClient()
const route = useRoute()
const page = ref(Number(route.query.page) || 1)
const status = ref<'' | AdminComment['status']>(route.query.status === 'approved' || route.query.status === 'rejected' || route.query.status === 'spam' || route.query.status === 'pending' ? route.query.status : 'pending')
const queryKey = computed(() => ['admin', 'comments', page.value, status.value])
const commentsQuery = useQuery({ queryKey, queryFn: () => getAdminComments({ page: page.value, size: 20, status: status.value || undefined }) })
const feedback = ref('')
const feedbackError = ref(false)
const mutation = useMutation({
  mutationFn: ({ id, nextStatus }: { id: number; nextStatus: Exclude<AdminComment['status'], 'pending'> }) => moderateAdminComment(id, nextStatus),
  onSuccess: async (_value, variables) => { const text = variables.nextStatus === 'approved' ? '评论已通过。' : variables.nextStatus === 'rejected' ? '评论已拒绝。' : '评论已标记为垃圾。'; feedbackError.value = false; feedback.value = text; notifyAdmin(text); await queryClient.invalidateQueries({ queryKey: ['admin', 'comments'] }) },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '审核操作失败，请稍后重试。'; notifyAdmin(feedback.value, 'error') },
})
const result = computed(() => commentsQuery.data.value)
const labels: Record<AdminComment['status'], string> = { pending: '待审核', approved: '已通过', rejected: '已拒绝', spam: '垃圾评论' }
async function moderate(comment: AdminComment, nextStatus: Exclude<AdminComment['status'], 'pending'>): Promise<void> {
  if (nextStatus !== 'approved') {
    const verb = nextStatus === 'rejected' ? '拒绝' : '标记为垃圾'
    if (!await confirmAdminAction({ title: verb + '这条评论？', message: '文章：' + comment.postTitle + '\n访客：' + comment.name + '\n此操作会更新评论审核状态。', confirmLabel: verb, danger: nextStatus === 'spam' })) return
  }
  mutation.mutate({ id: comment.id, nextStatus })
}
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">COMMENT MODERATION</p><h1>评论审核</h1><p>通过、拒绝或标记垃圾评论。</p></div></section>
    <section class="admin-panel messages-panel">
      <div class="message-filters"><label>审核状态<select v-model="status" @change="page = 1"><option value="pending">待审核</option><option value="approved">已通过</option><option value="rejected">已拒绝</option><option value="spam">垃圾评论</option><option value="">全部状态</option></select></label></div>
      <p v-if="commentsQuery.isPending.value" class="admin-state" role="status">正在读取评论……</p>
      <div v-else-if="commentsQuery.isError.value" class="admin-state admin-error" role="alert"><p>评论暂时无法读取。</p><button class="admin-secondary-button" type="button" @click="commentsQuery.refetch()">重试</button></div>
      <p v-else-if="!result?.items.length" class="admin-state">当前没有符合条件的评论。</p>
      <div v-else class="message-list">
        <article v-for="comment in result.items" :key="comment.id" class="message-item">
          <header class="message-item-header"><div><span class="status-badge" :class="`comment-status-${comment.status}`">{{ labels[comment.status] }}</span><RouterLink class="message-source" :to="`/blog/${encodeURIComponent(comment.postSlug)}`">{{ comment.postTitle }}</RouterLink></div><time :datetime="comment.createdAt">{{ new Date(comment.createdAt).toLocaleString('zh-CN') }}</time></header>
          <p class="message-byline">{{ comment.name }} <a v-if="comment.email" :href="`mailto:${comment.email}`">{{ comment.email }}</a></p>
          <p class="message-body">{{ comment.body }}</p>
          <footer class="message-actions"><button class="admin-secondary-button" type="button" :disabled="mutation.isPending.value" @click="moderate(comment, 'approved')">通过</button><button class="admin-secondary-button" type="button" :disabled="mutation.isPending.value" @click="moderate(comment, 'rejected')">拒绝</button><button class="admin-secondary-button" type="button" :disabled="mutation.isPending.value" @click="moderate(comment, 'spam')">标记垃圾</button></footer>
        </article>
      </div>
      <footer v-if="result && result.total > result.size" class="admin-pagination"><button type="button" :disabled="page <= 1" @click="page--">上一页</button><span>第 {{ result.page }} 页 · 共 {{ result.total }} 条</span><button type="button" :disabled="page * result.size >= result.total" @click="page++">下一页</button></footer>
    </section>
    <p v-if="feedback" class="form-message" :class="{ 'form-message-error': feedbackError }" role="status" aria-live="polite">{{ feedback }}</p>
  </AdminLayout>
</template>
