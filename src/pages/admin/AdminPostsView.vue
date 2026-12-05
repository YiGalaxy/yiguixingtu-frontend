<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { deleteAdminPost, getAdminPosts } from '@/services/api/adminApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const status = computed(() => typeof route.query.status === 'string' ? route.query.status : '')
const searchValue = ref(typeof route.query.q === 'string' ? route.query.q : '')
const postsQuery = useQuery({
  queryKey: computed(() => ['admin', 'posts', route.query.page || '1', status.value, route.query.q || '']),
  queryFn: () => getAdminPosts({ page: Number(route.query.page) || 1, size: 12, status: status.value || undefined, q: typeof route.query.q === 'string' ? route.query.q : undefined }),
})
const errorMessage = computed(() => postsQuery.error.value instanceof Error ? postsQuery.error.value.message : '文章暂时无法加载。')
const deleteMutation = useMutation({
  mutationFn: deleteAdminPost,
  onSuccess: async () => {
    notifyAdmin('文章已删除。')
    const currentPage = postsQuery.data.value
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'posts'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['public', 'posts'] }),
    ])
    if (currentPage && currentPage.items.length === 1 && currentPage.page > 1) {
      await router.replace({ query: { ...route.query, page: String(currentPage.page - 1) } })
    }
  },
  onError: (error) => notifyAdmin(error instanceof Error ? error.message : '删除文章失败，请稍后重试。', 'error'),
})

async function confirmDelete(postId: number, title: string): Promise<void> {
  const confirmed = await confirmAdminAction({ title: '永久删除这篇文章？', message: `即将删除“${title}”。此操作不可撤销，文章内容和关联数据将一并移除。`, confirmLabel: '永久删除' })
  if (confirmed) deleteMutation.mutate(postId)
}

function applySearch(event: Event): void {
  event.preventDefault()
  void router.replace({ name: 'admin-posts', query: { ...(status.value ? { status: status.value } : {}), ...(searchValue.value.trim() ? { q: searchValue.value.trim() } : {}) } })
}

function setStatusFilter(value: string): void {
  void router.replace({ name: 'admin-posts', query: { ...(value ? { status: value } : {}), ...(typeof route.query.q === 'string' ? { q: route.query.q } : {}) } })
}
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading">
      <div><p class="eyebrow">CONTENT</p><h1>文章管理</h1><p>管理草稿、发布内容和站点精选文章。</p></div>
      <RouterLink class="admin-primary-button" to="/admin/posts/new">＋ 新建文章</RouterLink>
    </section>
    <section class="admin-panel" aria-label="文章列表">
      <div class="admin-list-toolbar">
        <div class="admin-filter-tabs" aria-label="文章状态筛选">
          <button v-for="item in [{ value: '', label: '全部' }, { value: 'draft', label: '草稿' }, { value: 'published', label: '已发布' }, { value: 'archived', label: '已归档' }]" :key="item.value" type="button" :aria-pressed="status === item.value" :class="{ selected: status === item.value }" @click="setStatusFilter(item.value)">{{ item.label }}</button>
        </div>
        <form class="admin-search" role="search" @submit="applySearch"><input v-model="searchValue" type="search" aria-label="搜索标题" placeholder="搜索文章标题" /><button type="submit">搜索</button></form>
      </div>
      <p v-if="postsQuery.isPending.value" class="admin-state" role="status">正在读取文章…</p>
      <div v-else-if="postsQuery.isError.value" class="admin-state admin-error" role="alert"><p>文章列表暂时无法加载：{{ errorMessage }}</p><button type="button" @click="postsQuery.refetch()">重试</button></div>
      <div v-else-if="!postsQuery.data.value?.items.length" class="admin-state"><p>目前没有符合条件的文章。</p><RouterLink to="/admin/posts/new">创建第一篇文章</RouterLink></div>
      <div v-else class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>标题</th><th>分类</th><th>状态</th><th>更新时间</th><th>操作</th></tr></thead>
          <tbody><tr v-for="post in postsQuery.data.value.items" :key="post.id">
            <td><strong>{{ post.title }}</strong><small>{{ post.excerpt }}</small></td>
            <td>{{ post.category || '未分类' }}</td>
            <td><span class="status-badge" :class="`status-${post.status}`">{{ { draft: '草稿', published: '已发布', archived: '已归档' }[post.status] }}</span></td>
            <td><time :datetime="post.updatedAt">{{ new Date(post.updatedAt).toLocaleDateString('zh-CN') }}</time></td>
            <td class="post-row-actions"><RouterLink class="table-link" :to="`/admin/posts/${post.id}/edit`">编辑</RouterLink><button class="taxonomy-delete" type="button" :disabled="deleteMutation.isPending.value" @click="confirmDelete(post.id, post.title)">删除</button></td>
          </tr></tbody>
        </table>
      </div>
      <div v-if="postsQuery.data.value" class="admin-pagination"><span>共 {{ postsQuery.data.value.total }} 篇</span><button type="button" :disabled="postsQuery.data.value.page <= 1" @click="router.push({ query: { ...route.query, page: String(postsQuery.data.value!.page - 1) } })">上一页</button><span>第 {{ postsQuery.data.value.page }} 页</span><button type="button" :disabled="postsQuery.data.value.page * postsQuery.data.value.size >= postsQuery.data.value.total" @click="router.push({ query: { ...route.query, page: String(postsQuery.data.value!.page + 1) } })">下一页</button></div>
    </section>
  </AdminLayout>
</template>
