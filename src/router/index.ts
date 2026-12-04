import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('@/pages/public/HomeView.vue'), meta: { title: '亿轨星途' } },
  { path: '/blog', name: 'blog', component: () => import('@/pages/public/BlogListView.vue'), meta: { title: '文章' } },
  { path: '/blog/:slug', name: 'article', component: () => import('@/pages/public/ArticleDetailView.vue'), meta: { title: '文章详情' } },
  { path: '/about', name: 'about', component: () => import('@/pages/public/AboutView.vue'), meta: { title: '关于我' } },
  { path: '/contact', name: 'contact', component: () => import('@/pages/public/ContactView.vue'), meta: { title: '留言' } },
  { path: '/admin/login', name: 'admin-login', component: () => import('@/pages/admin/AdminLoginView.vue'), meta: { title: '管理员登录' } },
  { path: '/admin', name: 'admin-dashboard', component: () => import('@/pages/admin/AdminDashboardView.vue'), meta: { title: '仪表盘', requiresAdmin: true } },
  { path: '/admin/posts', name: 'admin-posts', component: () => import('@/pages/admin/AdminPostsView.vue'), meta: { title: '文章管理', requiresAdmin: true } },
  { path: '/admin/taxonomy', name: 'admin-taxonomy', component: () => import('@/pages/admin/AdminTaxonomyView.vue'), meta: { title: '分类与标签', requiresAdmin: true } },
  { path: '/admin/posts/new', name: 'admin-post-create', component: () => import('@/pages/admin/AdminPostEditorView.vue'), meta: { title: '新建文章', requiresAdmin: true } },
  { path: '/admin/posts/:id/edit', name: 'admin-post-edit', component: () => import('@/pages/admin/AdminPostEditorView.vue'), meta: { title: '编辑文章', requiresAdmin: true } },
  { path: '/admin/settings', name: 'admin-settings', component: () => import('@/pages/admin/AdminSiteSettingsView.vue'), meta: { title: '站点设置', requiresAdmin: true } },
  { path: '/admin/messages', name: 'admin-messages', component: () => import('@/pages/admin/AdminMessagesView.vue'), meta: { title: '联系消息', requiresAdmin: true } },
  { path: '/admin/comments', name: 'admin-comments', component: () => import('@/pages/admin/AdminCommentsView.vue'), meta: { title: '评论审核', requiresAdmin: true } },
  { path: '/admin/media', name: 'admin-media', component: () => import('@/pages/admin/AdminMediaView.vue'), meta: { title: '媒体库', requiresAdmin: true } },
  { path: '/admin/:pathMatch(.*)*', redirect: '/admin' },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/public/NotFoundView.vue'), meta: { title: '页面未找到' } },
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

router.afterEach((to) => {
  document.title = to.name === 'home' ? '亿轨星途' : `${String(to.meta.title || '亿轨星途')}｜亿轨星途`
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAdmin) return true
  try {
    const { getCurrentAdmin } = await import('@/services/api/adminApi')
    await getCurrentAdmin()
    return true
  } catch {
    return { name: 'admin-login', query: { redirect: to.fullPath } }
  }
})

export default router
