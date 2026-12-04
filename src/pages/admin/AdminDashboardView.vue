<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminDashboard } from '@/services/api/adminApi'

const dashboardQuery = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: getAdminDashboard })
const metrics = [
  { key: 'publishedPosts', label: '已发布文章', href: '/admin/posts?status=published' },
  { key: 'drafts', label: '草稿', href: '/admin/posts?status=draft' },
  { key: 'pendingComments', label: '待审核评论', href: '/admin/comments?status=pending' },
  { key: 'newMessages', label: '新消息', href: '/admin/messages?status=new' },
] as const
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">OVERVIEW</p><h1>仪表盘</h1><p>内容和互动情况一览。</p></div><RouterLink class="admin-primary-button" to="/admin/posts/new">写一篇文章 <span aria-hidden="true">↗</span></RouterLink></section>
    <p v-if="dashboardQuery.isPending.value" class="admin-state" role="status">正在整理站点数据……</p>
    <div v-else-if="dashboardQuery.isError.value" class="admin-state admin-error" role="alert"><p>仪表盘暂时无法读取。</p><button class="admin-secondary-button" type="button" @click="dashboardQuery.refetch()">重试</button></div>
    <section v-else-if="dashboardQuery.data.value" class="dashboard-metrics" aria-label="站点统计">
      <RouterLink v-for="metric in metrics" :key="metric.key" class="admin-panel dashboard-metric" :to="metric.href"><span>{{ metric.label }}</span><strong>{{ dashboardQuery.data.value[metric.key].toLocaleString('zh-CN') }}</strong><span class="dashboard-metric-link">查看详情 ↗</span></RouterLink>
    </section>
    <section class="dashboard-shortcuts"><h2>常用操作</h2><div><RouterLink to="/admin/posts/new">新建文章 <span aria-hidden="true">↗</span></RouterLink><RouterLink to="/admin/comments">审核评论 <span aria-hidden="true">↗</span></RouterLink><RouterLink to="/admin/messages">查看联系消息 <span aria-hidden="true">↗</span></RouterLink><RouterLink to="/admin/media">管理图片素材 <span aria-hidden="true">↗</span></RouterLink></div></section>
  </AdminLayout>
</template>
