import { createRouter, createWebHistory } from 'vue-router'
import { recordPublicPageView } from '@/services/api/publicApi'
import { getCurrentAdmin } from '@/services/api/adminApi'
import { ApiError } from '@/services/api/client'
import { notifyAdmin } from '@/features/admin/feedback'
import { queryClient } from '@/services/queryClient'

const routes = [
  { path: '/', name: 'home', component: () => import('@/pages/public/HomeView.vue'), meta: { title: '亿轨星途' } },
  { path: '/blog', name: 'blog', component: () => import('@/pages/public/BlogListView.vue'), meta: { title: '亿轨星途' } },
  { path: '/essays', redirect: { name: 'blog', query: { category: 'essay' } } },
  { path: '/essays.html', redirect: { name: 'blog', query: { category: 'essay' } } },
  { path: '/blog/:slug', name: 'article', component: () => import('@/pages/public/ArticleDetailView.vue'), meta: { title: '亿轨星途' } },
  { path: '/blog-details.html', name: 'legacy-article', component: () => import('@/pages/public/ArticleDetailView.vue'), meta: { title: '亿轨星途' } },
  { path: '/blog-grid.html', redirect: '/blog' },
  { path: '/about', name: 'about', component: () => import('@/pages/public/AboutView.vue'), meta: { title: '亿轨星途' } },
  { path: '/contact', name: 'contact', component: () => import('@/pages/public/ContactView.vue'), meta: { title: '亿轨星途' } },
  { path: '/404', name: 'legacy-not-found', component: () => import('@/pages/public/NotFoundView.vue'), meta: { title: '亿轨星途' } },
  { path: '/index.html', redirect: '/' },
  { path: '/blog.html', redirect: '/blog' },
  { path: '/about.html', redirect: '/about' },
  { path: '/contact.html', redirect: '/contact' },
  { path: '/404.html', redirect: '/404' },
  { path: '/intro-demo', name: 'intro-demo', component: () => import('@/components/intro/HomeIntro.vue'), meta: { title: '亿轨星途' } },
  { path: '/admin/login', name: 'admin-login', component: () => import('@/pages/admin/AdminLoginView.vue'), meta: { title: '亿轨星途' } },
  { path: '/admin', name: 'admin-dashboard', component: () => import('@/pages/admin/AdminDashboardView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/posts', name: 'admin-posts', component: () => import('@/pages/admin/AdminPostsView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/taxonomy', name: 'admin-taxonomy', component: () => import('@/pages/admin/AdminTaxonomyView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/posts/new', name: 'admin-post-create', component: () => import('@/pages/admin/AdminPostEditorView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/posts/:id/edit', name: 'admin-post-edit', component: () => import('@/pages/admin/AdminPostEditorView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/settings', name: 'admin-settings', component: () => import('@/pages/admin/AdminSiteSettingsView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/gallery', name: 'admin-gallery', component: () => import('@/pages/admin/AdminGalleryView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/messages', name: 'admin-messages', component: () => import('@/pages/admin/AdminMessagesView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/comments', name: 'admin-comments', component: () => import('@/pages/admin/AdminCommentsView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/media', name: 'admin-media', component: () => import('@/pages/admin/AdminMediaView.vue'), meta: { title: '亿轨星途', requiresAdmin: true } },
  { path: '/admin/:pathMatch(.*)*', redirect: '/admin' },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/public/NotFoundView.vue'), meta: { title: '亿轨星途' } },
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

router.afterEach((to) => {
  document.title = String(to.meta.title || '亿轨星途')
  if (!to.path.startsWith('/admin')) {
    void recordPublicPageView()
      .then(() => window.dispatchEvent(new Event('public-site-stats-updated')))
      .catch(() => undefined)
  }
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAdmin && to.name !== 'admin-login') return true
  try {
    await queryClient.fetchQuery({ queryKey: ['admin', 'current'], queryFn: getCurrentAdmin, staleTime: 5 * 60_000 })
    if (to.name === 'admin-login') return { name: 'admin-dashboard' }
    return true
  } catch (error) {
    queryClient.removeQueries({ queryKey: ['admin', 'current'] })
    if (to.name === 'admin-login') return true
    if (error instanceof ApiError && error.status === 401) return { name: 'admin-login', query: { redirect: to.fullPath } }
    notifyAdmin('暂时无法验证管理员会话，请检查网络后重试。', 'error')
    return false
  }
})

export default router
