<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminMessages, updateAdminMessage } from '@/services/api/adminApi'
import type { AdminMessage } from '@/services/api/publicApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const queryClient = useQueryClient()
const route = useRoute()
const page = ref(Number(route.query.page) || 1)
const source = ref<'' | AdminMessage['source']>(route.query.source === 'contact' || route.query.source === 'guestbook' ? route.query.source : '')
const status = ref<'' | AdminMessage['status']>(route.query.status === 'new' || route.query.status === 'in_progress' || route.query.status === 'resolved' || route.query.status === 'spam' ? route.query.status : '')
const queryKey = computed(() => ['admin', 'messages', page.value, source.value, status.value])
const messagesQuery = useQuery({ queryKey, queryFn: () => getAdminMessages({ page: page.value, size: 12, source: source.value || undefined, status: status.value || undefined }) })
const noteDrafts = ref<Record<number, string>>({})
const feedback = ref('')
const feedbackError = ref(false)
const updateMutation = useMutation({
  mutationFn: ({ id, status: nextStatus, note }: { id: number; status?: AdminMessage['status']; note?: string }) => updateAdminMessage(id, { status: nextStatus, adminNote: note }),
  onSuccess: async () => { feedbackError.value = false; feedback.value = '消息处理已更新。'; notifyAdmin(feedback.value); await queryClient.invalidateQueries({ queryKey: ['admin', 'messages'] }) },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '消息更新失败，请稍后重试。'; notifyAdmin(feedback.value, 'error') },
})
const result = computed(() => messagesQuery.data.value)
const statusLabels: Record<AdminMessage['status'], string> = { new: '待处理', in_progress: '处理中', resolved: '已解决', spam: '垃圾消息' }

async function saveStatus(message: AdminMessage, nextStatus: AdminMessage['status']): Promise<void> {
  if (nextStatus === 'spam' && !await confirmAdminAction({ title: '标记为垃圾消息？', message: '这会把访客消息归入垃圾消息状态。', confirmLabel: '标记垃圾' })) return
  updateMutation.mutate({ id: message.id, status: nextStatus })
}
function saveNote(message: AdminMessage): void { updateMutation.mutate({ id: message.id, note: noteDrafts.value[message.id] ?? message.adminNote ?? '' }) }
function resetFilters(): void { page.value = 1 }
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">INBOX</p><h1>联系消息</h1><p>查看访客留言并更新处理进度。</p></div></section>
    <section class="admin-panel messages-panel">
      <form class="message-filters" @submit.prevent="resetFilters">
        <label>来源<select v-model="source" @change="resetFilters"><option value="">全部来源</option><option value="contact">联系表单</option><option value="guestbook">访客留言</option></select></label>
        <label>状态<select v-model="status" @change="resetFilters"><option value="">全部状态</option><option value="new">待处理</option><option value="in_progress">处理中</option><option value="resolved">已解决</option><option value="spam">垃圾消息</option></select></label>
      </form>
      <p v-if="messagesQuery.isPending.value" class="admin-state" role="status">正在读取消息……</p>
      <div v-else-if="messagesQuery.isError.value" class="admin-state admin-error" role="alert"><p>消息暂时无法读取。</p><button class="admin-secondary-button" type="button" @click="messagesQuery.refetch()">重试</button></div>
      <p v-else-if="!result?.items.length" class="admin-state">还没有符合条件的消息。</p>
      <div v-else class="message-list">
        <article v-for="message in result.items" :key="message.id" class="message-item">
          <header class="message-item-header"><div><span class="status-badge" :class="`message-status-${message.status}`">{{ statusLabels[message.status] }}</span><span class="message-source">{{ message.source === 'contact' ? '联系表单' : '访客留言' }}</span></div><time :datetime="message.createdAt">{{ new Date(message.createdAt).toLocaleString('zh-CN') }}</time></header>
          <h2>{{ message.subject }}</h2>
          <p class="message-byline">{{ message.name }} <a v-if="message.email" :href="`mailto:${message.email}`">{{ message.email }}</a></p>
          <p class="message-body">{{ message.body }}</p>
          <label class="message-note">内部备注<textarea :value="noteDrafts[message.id] ?? message.adminNote ?? ''" rows="2" maxlength="2000" placeholder="仅管理员可见" @input="noteDrafts[message.id] = ($event.target as HTMLTextAreaElement).value" /></label>
          <footer class="message-actions"><button class="admin-secondary-button" type="button" :disabled="updateMutation.isPending.value" @click="saveNote(message)">保存备注</button><label>更新状态<select :value="message.status" @change="saveStatus(message, ($event.target as HTMLSelectElement).value as AdminMessage['status'])"><option value="new">待处理</option><option value="in_progress">处理中</option><option value="resolved">已解决</option><option value="spam">垃圾消息</option></select></label></footer>
        </article>
      </div>
      <footer v-if="result && result.total > result.size" class="admin-pagination"><button type="button" :disabled="page <= 1" @click="page--">上一页</button><span>第 {{ result.page }} 页 · 共 {{ result.total }} 条</span><button type="button" :disabled="page * result.size >= result.total" @click="page++">下一页</button></footer>
    </section>
    <p v-if="feedback" class="form-message" :class="{ 'form-message-error': feedbackError }" role="status" aria-live="polite">{{ feedback }}</p>
  </AdminLayout>
</template>
