import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('@/pages/public/HomeView.vue'), meta: { title: '亿轨星途' } },
  { path: '/blog', name: 'blog', component: () => import('@/pages/public/BlogListView.vue'), meta: { title: '文章' } },
  { path: '/blog/:slug', name: 'article', component: () => import('@/pages/public/ArticleDetailView.vue'), meta: { title: '文章详情' } },
  { path: '/about', name: 'about', component: () => import('@/pages/PlaceholderView.vue'), meta: { title: '关于我' } },
  { path: '/contact', name: 'contact', component: () => import('@/pages/PlaceholderView.vue'), meta: { title: '留言' } },
  { path: '/admin/login', name: 'admin-login', component: () => import('@/pages/PlaceholderView.vue'), meta: { title: '管理员登录' } },
  { path: '/admin/:pathMatch(.*)*', name: 'admin-placeholder', component: () => import('@/pages/PlaceholderView.vue'), meta: { title: '管理后台' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/PlaceholderView.vue'), meta: { title: '页面未找到' } },
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

router.afterEach((to) => {
  document.title = to.name === 'home' ? '亿轨星途' : `${String(to.meta.title || '亿轨星途')}｜亿轨星途`
})

export default router
