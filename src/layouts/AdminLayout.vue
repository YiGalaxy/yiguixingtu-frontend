<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { getCurrentAdmin, logoutAdmin } from '@/services/api/adminApi'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const sidebarOpen = ref(false)
const currentAdmin = useQuery({ queryKey: ['admin', 'current'], queryFn: getCurrentAdmin, staleTime: 5 * 60_000 })
const pageTitle = computed(() => ({
  'admin-dashboard': '仪表盘', 'admin-posts': '文章管理', 'admin-post-create': '新建文章',
  'admin-post-edit': '编辑文章', 'admin-taxonomy': '分类与标签', 'admin-comments': '评论审核',
  'admin-messages': '联系消息', 'admin-media': '媒体库', 'admin-settings': '站点设置',
  'admin-gallery': '首页图片墙',
}[String(route.name)] || '内容工作室'))
const logout = useMutation({
  mutationFn: logoutAdmin,
  onSuccess: () => { queryClient.clear(); notifyAdmin('已安全退出管理员账号。'); void router.replace({ name: 'home' }) },
  onError: (error) => notifyAdmin(error instanceof Error ? error.message : '退出失败，请稍后重试。', 'error'),
})
async function confirmLogout(): Promise<void> {
  if (await confirmAdminAction({ title: '退出管理员账号？', message: '退出后仍可浏览前台；下次进入后台时需要重新验证。', confirmLabel: '退出登录' })) logout.mutate()
}
</script>

<template>
  <div class="adm-layout adm-dotbg adm-frame">
    <aside id="sidebar" class="adm-sidebar" :class="{ 'is-open': sidebarOpen }">
      <RouterLink class="adm-sidebar-logo" to="/admin" aria-label="亿轨星途后台首页">
        <span class="adm-sidebar-logo-mark"><img src="/assets/img/favicon.png" alt="" aria-hidden="true" /></span>
        <span><span class="adm-sidebar-logo-name">亿轨星途</span><span class="adm-sidebar-logo-sub">管理后台</span></span>
      </RouterLink>
      <ul class="adm-nav">
        <li class="adm-nav-section">概览</li>
        <li><RouterLink to="/admin" exact-active-class="is-active"><i class="adm-nav-icon fal fa-tachometer-alt" style="color:var(--adm-yellow)"></i>仪表盘</RouterLink></li>
        <li class="adm-nav-section">内容</li>
        <li><RouterLink to="/admin/posts" active-class="is-active"><i class="adm-nav-icon fal fa-file-alt" style="color:var(--adm-green)"></i>文章管理</RouterLink></li>
        <li><RouterLink to="/admin/posts/new" active-class="is-active"><i class="adm-nav-icon fal fa-edit" style="color:var(--adm-blue)"></i>新建文章</RouterLink></li>
        <li><RouterLink to="/admin/taxonomy" active-class="is-active"><i class="adm-nav-icon fal fa-tags" style="color:var(--adm-yellow)"></i>分类与标签</RouterLink></li>
        <li><RouterLink to="/admin/media" active-class="is-active"><i class="adm-nav-icon fal fa-images" style="color:var(--adm-purple)"></i>媒体库</RouterLink></li>
        <li><RouterLink to="/admin/gallery" active-class="is-active"><i class="adm-nav-icon fal fa-image" style="color:var(--adm-green)"></i>首页图片墙</RouterLink></li>
        <li class="adm-nav-section">互动</li>
        <li><RouterLink to="/admin/comments" active-class="is-active"><i class="adm-nav-icon fal fa-comments" style="color:var(--adm-yellow)"></i>评论审核</RouterLink></li>
        <li><RouterLink to="/admin/messages" active-class="is-active"><i class="adm-nav-icon fal fa-envelope" style="color:var(--adm-blue)"></i>联系消息</RouterLink></li>
        <li class="adm-nav-section">系统</li>
        <li><RouterLink to="/admin/settings" active-class="is-active"><i class="adm-nav-icon fal fa-cog" style="color:var(--adm-muted)"></i>站点设置</RouterLink></li>
      </ul>
      <div class="adm-sidebar-user">
        <div class="adm-sidebar-avatar"><img src="/assets/img/favicon.png" alt="" aria-hidden="true" /></div>
        <div class="adm-sidebar-user-copy"><div class="adm-sidebar-username">{{ currentAdmin.data.value?.displayName || '管理员' }}</div><div class="adm-sidebar-role">内容管理员</div></div>
        <button class="adm-sidebar-logout" type="button" title="退出登录" aria-label="退出登录" :disabled="logout.isPending.value" @click="confirmLogout"><i class="fal fa-sign-out"></i></button>
      </div>
    </aside>
    <div class="adm-main">
      <header class="adm-topbar">
        <div class="adm-topbar-leading"><button class="adm-topbar-btn adm-mobile-menu" type="button" aria-label="切换菜单" @click="sidebarOpen = !sidebarOpen"><i class="fal fa-bars"></i></button><span class="adm-topbar-title">{{ pageTitle }}</span></div>
        <div class="adm-topbar-actions"><RouterLink class="adm-topbar-btn" to="/" title="查看前台"><i class="fal fa-external-link"></i></RouterLink><span class="adm-sidebar-avatar adm-topbar-brand-icon"><img src="/assets/img/favicon.png" alt="" aria-hidden="true" /></span></div>
      </header>
      <main class="adm-content"><slot /></main>
    </div>
  </div>
</template>

<style scoped>
.adm-topbar-leading { display: flex; align-items: center; gap: 14px; }
.adm-mobile-menu { display: none; }
.adm-sidebar-user-copy { min-width: 0; flex: 1; }
.adm-sidebar-logout { border: 0; background: transparent; color: var(--adm-muted); cursor: pointer; }
.adm-sidebar-logout:hover { color: var(--adm-red); }
.adm-sidebar-logout:disabled { opacity: .5; cursor: wait; }
.adm-main { min-width: 0; }
.adm-content :deep(.admin-page-heading h1) { color: var(--adm-ink); font-family: var(--adm-font-display); }
.adm-content :deep(.editor-section-heading h2), .adm-content :deep(.settings-list-heading h2) { color: var(--adm-ink); }
.adm-content :deep(.admin-page-heading .eyebrow) { color: var(--adm-purple); }
.adm-content :deep(.admin-panel) { border: 1px solid rgba(255,255,255,.2); border-radius: 0; background: var(--adm-bg-card); box-shadow: var(--adm-shadow); }
.adm-content :deep(.admin-primary-button), .adm-content :deep(.admin-secondary-button) { border: 1px solid var(--adm-purple); border-radius: 0; background: var(--adm-purple); color: #fff; font-family: var(--adm-font-body); }
.adm-content :deep(.admin-secondary-button) { border-color: rgba(255,255,255,.24); background: transparent; }
.adm-content :deep(.admin-primary-button:hover), .adm-content :deep(.admin-secondary-button:hover) { transform: translate(-1px,-1px); }
.adm-content :deep(.admin-page-heading .admin-primary-button) { box-shadow: 3px 3px 0 #000; }
@media (max-width: 900px) {
  .adm-mobile-menu { display: grid; }
  .adm-sidebar { position: fixed; z-index: 100; left: 0; transform: translateX(-105%); transition: transform .2s ease; }
  .adm-sidebar.is-open { transform: translateX(0); }
}
</style>
