<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminCategories, getAdminPosts, getAdminSiteSettings, updateAdminSiteSettings } from '@/services/api/adminApi'
import type { AdminPostSummary, SiteConfig } from '@/services/api/publicApi'
import { socialFormLinks, socialUrl } from '@/features/site/socialLinks'
import { confirmAdminAction, notifyAdmin } from '@/features/admin/feedback'

const queryClient = useQueryClient()
const settingsQuery = useQuery({ queryKey: ['admin', 'site-settings'], queryFn: getAdminSiteSettings })
const form = reactive<SiteConfig>({ siteTitle: '', heroTitle: '', heroDescription: '', heroActionLabel: '', heroActionUrl: '', authorName: '', authorBio: '', contactEmail: '', location: '' })
const feedback = reactive({ message: '', error: false })
const pickerOpen = ref(false)
const pickerSearch = ref('')
const pickerStatus = ref('published')
const pickerCategory = ref<number | undefined>()
const pickerSort = ref<'updated' | 'title-asc' | 'title-desc'>('updated')
const pickerPage = ref(1)
const pendingFeaturedSlugs = ref<string[]>([])
const featuredTitles = ref<Record<string, string>>({})
const categoriesQuery = useQuery({ queryKey: ['admin', 'categories'], queryFn: getAdminCategories })
const featuredTitleIndexQuery = useQuery({
  queryKey: ['admin', 'featured-title-index'],
  queryFn: async () => {
    const page = await getAdminPosts({ page: 1, size: 100 })
    return Object.fromEntries(page.items.map((post) => [post.slug, post.title]))
  },
})
const postsQuery = useQuery({
  queryKey: computed(() => ['admin', 'featured-post-picker', pickerPage.value, pickerStatus.value, pickerCategory.value, pickerSearch.value]),
  queryFn: () => getAdminPosts({ page: pickerPage.value, size: 20, status: pickerStatus.value === 'all' ? undefined : pickerStatus.value, categoryId: pickerCategory.value, q: pickerSearch.value.trim() || undefined }),
  enabled: pickerOpen,
})
const pickerPosts = computed(() => {
  const posts = [...(postsQuery.data.value?.items || [])]
  if (pickerSort.value === 'title-asc') return posts.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  if (pickerSort.value === 'title-desc') return posts.sort((a, b) => b.title.localeCompare(a.title, 'zh-CN'))
  return posts
})
function assignSettings(settings: SiteConfig): void {
  Object.assign(form, JSON.parse(JSON.stringify(settings)))
  form.socialLinks = socialFormLinks(settings.socialLinks)
}
watch(() => settingsQuery.data.value, (settings) => { if (settings) assignSettings(settings) }, { immediate: true })
watch(() => featuredTitleIndexQuery.data.value, (titles) => { if (titles) featuredTitles.value = titles }, { immediate: true })
function isSocialLinkValid(link: NonNullable<SiteConfig['socialLinks']>[number]): boolean {
  if (!link.enabled) return true
  if (link.platform === 'qq') return /^\d{5,12}$/.test(link.url.trim())
  if (link.platform === 'wechat') return Boolean(link.url.trim())
  return Boolean(socialUrl(link.url))
}

const saveMutation = useMutation({
  mutationFn: () => {
    const invalid = form.socialLinks?.find((link) => !isSocialLinkValid(link))
    if (invalid) {
      const requirement = invalid.platform === 'qq' ? '5 至 12 位 QQ 号码' : invalid.platform === 'wechat' ? '微信号' : '有效链接'
      throw new Error(`请填写${invalid.label || invalid.platform}的${requirement}，或关闭该平台。`)
    }
    return updateAdminSiteSettings(JSON.parse(JSON.stringify(form)))
  },
  onSuccess: async (settings) => { assignSettings(settings); queryClient.setQueryData(['admin', 'site-settings'], settings); feedback.error = false; feedback.message = '站点设置已保存。'; notifyAdmin(feedback.message); await queryClient.invalidateQueries({ queryKey: ['public', 'site'] }) },
  onError: (error) => { feedback.error = true; feedback.message = error instanceof Error ? error.message : '设置保存失败，请稍后重试。'; notifyAdmin(feedback.message, 'error') },
})
function addSocialLink(): void { form.socialLinks = [...(form.socialLinks || []), { platform: 'other', label: '', url: '', sortOrder: (form.socialLinks?.length || 0) + 1, enabled: true }] }
function addFooterLink(): void { form.footerLinks = [...(form.footerLinks || []), { label: '', url: '', sortOrder: (form.footerLinks?.length || 0) + 1, enabled: true }] }
async function removeConfiguredLink(kind: 'social' | 'footer', index: number): Promise<void> {
  const links = kind === 'social' ? form.socialLinks : form.footerLinks
  const link = links?.[index]
  if (!link) return
  if (await confirmAdminAction({ title: '移除这个链接？', message: '保存站点设置后，这个链接会从对应的前台位置移除。', confirmLabel: '移除链接', danger: false })) links?.splice(index, 1)
}
async function removeFeatured(index: number): Promise<void> {
  const slug = form.featuredPostSlugs?.[index]
  if (!slug) return
  if (await confirmAdminAction({ title: '移除首页精选？', message: '保存站点设置后，这篇文章将不再显示在首页精选区域。文章本身不会被删除。', confirmLabel: '移除精选', danger: false })) form.featuredPostSlugs?.splice(index, 1)
}
function addHomeTestimonial(): void {
  form.homeTestimonials = [...(form.homeTestimonials || []), { name: '', text: '', sortOrder: (form.homeTestimonials?.length || 0) + 1, enabled: true }]
}
async function removeHomeTestimonial(index: number): Promise<void> {
  const item = form.homeTestimonials?.[index]
  if (!item) return
  if (await confirmAdminAction({ title: '移除这条首页留言？', message: '保存站点设置后，这条内容将不再显示在首页。', confirmLabel: '移除留言', danger: false })) form.homeTestimonials?.splice(index, 1)
}
function openFeaturedPicker(): void {
  pendingFeaturedSlugs.value = [...(form.featuredPostSlugs || [])]
  pickerSearch.value = ''
  pickerStatus.value = 'published'
  pickerCategory.value = undefined
  pickerSort.value = 'updated'
  pickerPage.value = 1
  pickerOpen.value = true
}
function toggleFeatured(post: AdminPostSummary): void {
  if (post.status !== 'published' || post.visibility !== 'public') return
  const selected = new Set(pendingFeaturedSlugs.value)
  if (selected.has(post.slug)) selected.delete(post.slug)
  else {
    if (selected.size >= 6) return
    selected.add(post.slug)
    featuredTitles.value[post.slug] = post.title
  }
  pendingFeaturedSlugs.value = [...selected]
}
function moveFeatured(index: number, direction: number): void {
  const next = index + direction
  if (next < 0 || next >= (form.featuredPostSlugs || []).length) return
  const slugs = [...(form.featuredPostSlugs || [])]
  ;[slugs[index], slugs[next]] = [slugs[next]!, slugs[index]!]
  form.featuredPostSlugs = slugs
}
function confirmFeaturedSelection(): void {
  form.featuredPostSlugs = [...pendingFeaturedSlugs.value]
  pickerOpen.value = false
}
</script>

<template>
  <AdminLayout>
    <section class="admin-page-heading"><div><p class="eyebrow">SITE SETTINGS</p><h1>站点设置</h1><p>编辑首页介绍、作者资料和联系信息。</p></div></section>
    <p v-if="settingsQuery.isPending.value" class="admin-state" role="status">正在读取站点设置…</p>
    <p v-else-if="settingsQuery.isError.value" class="admin-state admin-error" role="alert">设置无法加载：{{ settingsQuery.error.value instanceof Error ? settingsQuery.error.value.message : '请求失败' }}</p>
    <form v-else class="settings-form" @submit.prevent="saveMutation.mutate()">
      <section class="admin-panel settings-panel"><header class="editor-section-heading"><div><p class="eyebrow">HOME</p><h2>首页内容</h2></div></header>
        <label>站点标题<input v-model="form.siteTitle" maxlength="120" /></label>
        <label>首页标题<input v-model="form.heroTitle" maxlength="240" /></label>
        <label>首页介绍<textarea v-model="form.heroDescription" rows="4" maxlength="1000" /></label>
        <div class="settings-row"><label>主按钮文字<input v-model="form.heroActionLabel" maxlength="80" /></label><label>主按钮链接<input v-model="form.heroActionUrl" maxlength="500" /></label></div>
      </section>
      <section class="admin-panel settings-panel"><header class="editor-section-heading"><div><p class="eyebrow">AUTHOR PROFILE</p><h2>作者资料</h2></div></header>
        <label>作者名称<input v-model="form.authorName" maxlength="120" /></label>
        <label>作者介绍<textarea v-model="form.authorBio" rows="5" maxlength="2000" /></label>
        <div class="settings-row"><label>联系邮箱<input v-model="form.contactEmail" type="email" maxlength="200" /></label><label>所在地区<input v-model="form.location" maxlength="120" /></label></div>
      </section>
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">HOME TESTIMONIALS</p><h2>首页滚动留言</h2></div><button class="admin-secondary-button" type="button" :disabled="(form.homeTestimonials?.length || 0) >= 20" @click="addHomeTestimonial">添加留言</button></header>
        <p class="muted-copy">最多 20 条。内容由管理员手动维护，访客提交的留言不会自动公开；没有启用的留言时，首页不显示留言卡片。</p>
        <p v-if="!form.homeTestimonials?.length" class="muted-copy">暂无首页展示留言。</p>
        <article v-for="(item, index) in form.homeTestimonials || []" :key="`home-testimonial-${index}`" class="settings-item-row home-testimonial-row"><label>显示名称<input v-model="item.name" maxlength="80" placeholder="例如：一位读者" /></label><label class="home-testimonial-text">留言内容<textarea v-model="item.text" rows="2" maxlength="500" placeholder="输入要展示在首页的内容" /></label><label>排序<input v-model.number="item.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="item.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="removeHomeTestimonial(index)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">SOCIAL LINKS</p><h2>社交链接</h2></div><button class="admin-secondary-button" type="button" @click="addSocialLink">添加链接</button></header>
        <p class="muted-copy">这里设置首页及关于页的 QQ、微信、哔哩哔哩、X、GitHub 和 Facebook 图标跳转地址。填写完整链接并启用后生效；微信可填写公众号或二维码图片链接。</p>
        <article v-for="(link, index) in form.socialLinks || []" :key="`social-${index}`" class="settings-item-row"><label>平台<select v-model="link.platform"><option value="qq">QQ</option><option value="wechat">微信</option><option value="bilibili">哔哩哔哩</option><option value="x">X</option><option value="github">GitHub</option><option value="facebook">Facebook</option><option value="email">邮箱</option><option value="other">其他</option></select></label><label>显示名称<input v-model="link.label" maxlength="80" /></label><label>{{ link.platform === 'qq' ? 'QQ号码' : link.platform === 'wechat' ? '微信号' : '链接地址' }}<input v-model="link.url" maxlength="500" :inputmode="link.platform === 'qq' ? 'numeric' : undefined" :placeholder="link.platform === 'qq' ? '填写 5 至 12 位 QQ 号码' : link.platform === 'wechat' ? '填写微信号' : 'https://…'" /></label><label>排序<input v-model.number="link.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="link.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="removeConfiguredLink('social', index)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">FOOTER LINKS</p><h2>页脚链接</h2></div><button class="admin-secondary-button" type="button" @click="addFooterLink">添加链接</button></header>
        <p v-if="!form.footerLinks?.length" class="muted-copy">暂无自定义页脚链接。</p>
        <article v-for="(link, index) in form.footerLinks || []" :key="`footer-${index}`" class="settings-item-row"><label>显示名称<input v-model="link.label" maxlength="80" /></label><label>链接地址<input v-model="link.url" maxlength="500" /></label><label>排序<input v-model.number="link.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="link.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="removeConfiguredLink('footer', index)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><h2>首页图片墙</h2><p class="muted-copy">图片墙已提供独立配置页面，可选择媒体、上传、排序和开关展示。</p><RouterLink class="admin-secondary-button" to="/admin/gallery">管理首页图片墙 ↗</RouterLink></section>
      <section class="admin-panel settings-panel"><header class="editor-section-heading"><div><p class="eyebrow">FEATURED STORIES</p><h2>首页精选文章</h2></div></header>
        <p class="muted-copy">选择已发布且公开的文章，并可调整它们在首页的显示顺序。</p>
        <div class="featured-selected-list">
          <p v-if="!form.featuredPostSlugs?.length" class="muted-copy">尚未选择精选文章。</p>
          <article v-for="(slug, index) in form.featuredPostSlugs || []" :key="slug" class="featured-selected-item"><span class="featured-order">{{ index + 1 }}</span><span class="featured-selected-title">{{ featuredTitles[slug] || slug }}</span><code>{{ slug }}</code><button type="button" :disabled="index === 0" aria-label="上移精选文章" @click="moveFeatured(index, -1)">上移</button><button type="button" :disabled="index === (form.featuredPostSlugs?.length || 0) - 1" aria-label="下移精选文章" @click="moveFeatured(index, 1)">下移</button><button type="button" aria-label="移除精选文章" @click="removeFeatured(index)">移除</button></article>
        </div>
        <button class="admin-secondary-button" type="button" @click="openFeaturedPicker">选择文章</button>
      </section>
      <p v-if="feedback.message" class="form-message" :class="{ 'form-message-error': feedback.error }" role="status" aria-live="polite">{{ feedback.message }}</p>
      <button class="admin-primary-button" type="submit" :disabled="saveMutation.isPending.value">{{ saveMutation.isPending.value ? '正在保存…' : '保存站点设置' }}</button>
    </form>
  </AdminLayout>
  <Teleport to="body"><div v-if="pickerOpen" class="featured-picker-overlay" @keydown.esc="pickerOpen = false"><section class="featured-picker-dialog" role="dialog" aria-modal="true" aria-labelledby="featured-picker-title">
    <header><div><p class="eyebrow">FEATURED STORIES</p><h2 id="featured-picker-title">选择首页精选文章</h2><p>最多选择 6 篇已发布且公开的文章，勾选顺序决定首页展示顺序。</p></div><button type="button" aria-label="关闭文章选择器" @click="pickerOpen = false">×</button></header>
    <div class="featured-picker-filters"><label>搜索文章<input v-model="pickerSearch" type="search" placeholder="标题或摘要" @input="pickerPage = 1" /></label><label>文章状态<select v-model="pickerStatus" @change="pickerPage = 1"><option value="published">已发布</option><option value="draft">草稿</option><option value="archived">已归档</option><option value="all">全部状态</option></select></label><label>文章分类<select v-model="pickerCategory" @change="pickerPage = 1"><option :value="undefined">全部分类</option><option v-for="category in categoriesQuery.data.value || []" :key="category.id" :value="category.id">{{ category.name }}</option></select></label><label>排序方式<select v-model="pickerSort"><option value="updated">最近更新</option><option value="title-asc">标题 A-Z</option><option value="title-desc">标题 Z-A</option></select></label></div>
    <p v-if="postsQuery.isPending.value" class="picker-state" role="status">正在读取文章…</p><p v-else-if="postsQuery.isError.value" class="picker-state" role="alert">文章读取失败。<button type="button" @click="postsQuery.refetch()">重试</button></p><p v-else-if="!pickerPosts.length" class="picker-state">没有符合条件的文章。</p>
    <div v-else class="featured-picker-results"><label v-for="post in pickerPosts" :key="post.id" class="featured-picker-row" :class="{ 'is-unavailable': post.status !== 'published' || post.visibility !== 'public' || (pendingFeaturedSlugs.length >= 6 && !pendingFeaturedSlugs.includes(post.slug)) }"><input type="checkbox" :checked="pendingFeaturedSlugs.includes(post.slug)" :disabled="post.status !== 'published' || post.visibility !== 'public' || (pendingFeaturedSlugs.length >= 6 && !pendingFeaturedSlugs.includes(post.slug))" @change="toggleFeatured(post)" /><span class="picker-post-cover"><img v-if="post.coverUrl" :src="post.coverUrl" alt="" /><span v-else>无封面</span></span><span class="picker-post-info"><strong>{{ post.title }}</strong><small>{{ post.category }} · {{ post.status === 'published' ? (post.visibility === 'public' ? '已发布' : '私密文章') : post.status === 'draft' ? '草稿' : '已归档' }}</small><small>{{ post.slug }}</small></span><span v-if="pendingFeaturedSlugs.includes(post.slug)" class="picker-selected-mark">已选择</span></label></div>
    <footer><span>{{ postsQuery.data.value?.total || 0 }} 篇文章 · 第 {{ pickerPage }} 页</span><div><button type="button" :disabled="pickerPage <= 1" @click="pickerPage--">上一页</button><button type="button" :disabled="!postsQuery.data.value || pickerPage * 20 >= postsQuery.data.value.total" @click="pickerPage++">下一页</button><button class="admin-primary-button" type="button" @click="confirmFeaturedSelection">确认选择（{{ pendingFeaturedSlugs.length }}）</button></div></footer>
  </section></div></Teleport>
</template>

<style scoped>
.featured-selected-list { display: grid; gap: 8px; margin: 14px 0; }
.home-testimonial-row { grid-template-columns: minmax(9rem, 1fr) minmax(18rem, 2fr) 6rem 6rem auto; }
.home-testimonial-text { min-width: 0; }
.home-testimonial-text textarea { width: 100%; min-height: 3.5rem; resize: vertical; }
.featured-selected-item { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 10px; border: 1px solid #454545; color: #eee; }
.featured-order { color: #a999ff; font-weight: 700; }.featured-selected-title { font-weight: 600; }.featured-selected-item code { margin-right: auto; color: #aaa; }
.featured-picker-overlay { position: fixed; inset: 0; z-index: 24000; display: grid; place-items: center; padding: 20px; background: #000c; }
.featured-picker-dialog { display: flex; flex-direction: column; width: min(100%, 960px); max-height: min(88vh, 900px); padding: 22px; border: 1px solid #aaa; background: #101115; color: #fff; box-shadow: 6px 6px 0 #000; }
.featured-picker-dialog > header, .featured-picker-dialog > footer, .featured-picker-dialog > footer > div { display: flex; align-items: center; justify-content: space-between; gap: 12px; }.featured-picker-dialog h2 { color: #fff; margin: 0 0 6px; }.featured-picker-dialog p { color: #bbb; margin: 0 0 14px; }
.featured-picker-filters { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 12px; margin: 12px 0; }.featured-picker-filters label { display: grid; gap: 6px; color: #ddd; font-size: 13px; }
.featured-picker-filters :is(input,select) { width: 100%; min-width: 0; padding: 9px; border: 1px solid #555; background: #08090b; color: #fff; }
.featured-picker-results { overflow: auto; min-height: 180px; border-top: 1px solid #444; border-bottom: 1px solid #444; }.featured-picker-row { display: flex; align-items: center; gap: 14px; padding: 10px 6px; border-bottom: 1px solid #303138; cursor: pointer; }.featured-picker-row.is-unavailable { opacity: .55; cursor: default; }.featured-picker-row input { flex: none; }
.picker-post-cover { display: grid; flex: none; width: 88px; aspect-ratio: 16/10; place-items: center; overflow: hidden; background: #24252a; color: #999; font-size: 12px; }.picker-post-cover img { width: 100%; height: 100%; object-fit: cover; }.picker-post-info { display: grid; gap: 4px; min-width: 0; }.picker-post-info strong { color: #f4f4f4; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }.picker-post-info small { color: #aaa; overflow-wrap: anywhere; }.picker-selected-mark { margin-left: auto; color: #b4a6ff; }
.picker-state { padding: 30px; color: #ccc; text-align: center; }.featured-picker-dialog > footer { margin-top: 14px; color: #bbb; font-size: 13px; }
@media(max-width:700px) { .featured-picker-dialog { padding: 14px; }.featured-picker-filters { grid-template-columns: 1fr 1fr; }.featured-picker-row { gap: 8px; }.picker-post-cover { width: 64px; }.featured-picker-dialog > footer { align-items: flex-start; flex-direction: column; } }
</style>
