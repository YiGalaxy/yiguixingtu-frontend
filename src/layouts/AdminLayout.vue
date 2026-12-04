<script setup lang="ts">
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { logoutAdmin } from '@/services/api/adminApi'

const router = useRouter()
const queryClient = useQueryClient()
const logout = useMutation({ mutationFn: logoutAdmin, onSuccess: () => { queryClient.clear(); void router.replace({ name: 'admin-login' }) } })
</script>

<template>
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <RouterLink class="admin-brand" to="/admin"><img src="/assets/img/favicon.png" alt="" /><span><strong>亿轨星途</strong><small>管理后台</small></span></RouterLink>
      <nav aria-label="后台导航">
        <p class="nav-caption">概览</p>
        <RouterLink to="/admin" exact-active-class="router-link-active">仪表盘</RouterLink>
        <p class="nav-caption">内容管理</p>
        <RouterLink to="/admin/posts">文章管理</RouterLink>
        <RouterLink to="/admin/posts/new">新建文章</RouterLink>
        <RouterLink to="/admin/taxonomy">分类与标签</RouterLink>
        <RouterLink to="/admin/comments">评论审核</RouterLink>
        <RouterLink to="/admin/messages">联系消息</RouterLink>
        <RouterLink to="/admin/media">媒体库</RouterLink>
        <p class="nav-caption">站点</p>
        <RouterLink to="/admin/settings">站点设置</RouterLink>
        <RouterLink to="/">查看前台 ↗</RouterLink>
      </nav>
      <button class="logout-button" type="button" :disabled="logout.isPending.value" @click="logout.mutate()">{{ logout.isPending.value ? '正在退出…' : '退出登录' }}</button>
    </aside>
    <div class="admin-main">
      <header class="admin-topbar"><span class="admin-topbar-title">{{ $route.meta.title }}</span><span class="admin-session-label">管理员</span></header>
      <main class="admin-content"><slot /></main>
    </div>
  </div>
</template>
