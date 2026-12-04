<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminSiteSettings, updateAdminSiteSettings } from '@/services/api/adminApi'
import type { SiteConfig } from '@/services/api/publicApi'
import { socialFormLinks, socialUrl } from '@/features/site/socialLinks'

const queryClient = useQueryClient()
const settingsQuery = useQuery({ queryKey: ['admin', 'site-settings'], queryFn: getAdminSiteSettings })
const form = reactive<SiteConfig>({ siteTitle: '', heroTitle: '', heroDescription: '', heroActionLabel: '', heroActionUrl: '', authorName: '', authorBio: '', contactEmail: '', location: '' })
const feedback = reactive({ message: '', error: false })
function assignSettings(settings: SiteConfig): void {
  Object.assign(form, JSON.parse(JSON.stringify(settings)))
  form.socialLinks = socialFormLinks(settings.socialLinks)
}
watch(() => settingsQuery.data.value, (settings) => { if (settings) assignSettings(settings) }, { immediate: true })
const saveMutation = useMutation({
  mutationFn: () => {
    const invalid = form.socialLinks?.find((link) => link.enabled && !socialUrl(link.url))
    if (invalid) throw new Error(`请填写${invalid.label || invalid.platform}的有效链接，或关闭该平台。`)
    return updateAdminSiteSettings(JSON.parse(JSON.stringify(form)))
  },
  onSuccess: async (settings) => { assignSettings(settings); queryClient.setQueryData(['admin', 'site-settings'], settings); feedback.error = false; feedback.message = '站点设置已保存。'; await queryClient.invalidateQueries({ queryKey: ['public', 'site'] }) },
  onError: (error) => { feedback.error = true; feedback.message = error instanceof Error ? error.message : '设置保存失败，请稍后重试。' },
})
function addSocialLink(): void { form.socialLinks = [...(form.socialLinks || []), { platform: 'other', label: '', url: '', sortOrder: (form.socialLinks?.length || 0) + 1, enabled: true }] }
function addFooterLink(): void { form.footerLinks = [...(form.footerLinks || []), { label: '', url: '', sortOrder: (form.footerLinks?.length || 0) + 1, enabled: true }] }
function addGalleryItem(): void { form.gallery = [...(form.gallery || []), { mediaId: 0, title: '', description: '', sortOrder: (form.gallery?.length || 0) + 1, enabled: true }] }
function addHeroCharacter(): void { form.heroCharacters = [...(form.heroCharacters || []), { name: '', imageMediaId: 0, dialogue: [], sortOrder: (form.heroCharacters?.length || 0) + 1, enabled: true }] }
function setDialogue(index: number, text: string): void {
  const characters = [...(form.heroCharacters || [])]
  if (characters[index]) { characters[index] = { ...characters[index], dialogue: text.split('\n').map((line) => line.trim()).filter(Boolean) }; form.heroCharacters = characters }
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
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">SOCIAL LINKS</p><h2>社交链接</h2></div><button class="admin-secondary-button" type="button" @click="addSocialLink">添加链接</button></header>
        <p class="muted-copy">这里设置首页及关于页的 QQ、微信、哔哩哔哩、X、GitHub 和 Facebook 图标跳转地址。填写完整链接并启用后生效；微信可填写公众号或二维码图片链接。</p>
        <article v-for="(link, index) in form.socialLinks || []" :key="`social-${index}`" class="settings-item-row"><label>平台<select v-model="link.platform"><option value="qq">QQ</option><option value="wechat">微信</option><option value="bilibili">哔哩哔哩</option><option value="x">X</option><option value="github">GitHub</option><option value="facebook">Facebook</option><option value="email">邮箱</option><option value="other">其他</option></select></label><label>显示名称<input v-model="link.label" maxlength="80" /></label><label>链接地址<input v-model="link.url" maxlength="500" /></label><label>排序<input v-model.number="link.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="link.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="form.socialLinks?.splice(index, 1)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">FOOTER LINKS</p><h2>页脚链接</h2></div><button class="admin-secondary-button" type="button" @click="addFooterLink">添加链接</button></header>
        <p v-if="!form.footerLinks?.length" class="muted-copy">暂无自定义页脚链接。</p>
        <article v-for="(link, index) in form.footerLinks || []" :key="`footer-${index}`" class="settings-item-row"><label>显示名称<input v-model="link.label" maxlength="80" /></label><label>链接地址<input v-model="link.url" maxlength="500" /></label><label>排序<input v-model.number="link.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="link.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="form.footerLinks?.splice(index, 1)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">GALLERY</p><h2>首页图库</h2></div><button class="admin-secondary-button" type="button" @click="addGalleryItem">添加图库项目</button></header>
        <p class="muted-copy">填写已上传媒体的 ID；可在媒体库查看和管理图片。</p>
        <article v-for="(item, index) in form.gallery || []" :key="`gallery-${index}`" class="settings-item-row"><label>媒体 ID<input v-model.number="item.mediaId" type="number" min="1" /></label><label>标题<input v-model="item.title" maxlength="160" /></label><label>说明<input v-model="item.description" maxlength="500" /></label><label>排序<input v-model.number="item.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="item.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="form.gallery?.splice(index, 1)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><header class="settings-list-heading"><div><p class="eyebrow">HERO CHARACTERS</p><h2>首页角色</h2></div><button class="admin-secondary-button" type="button" @click="addHeroCharacter">添加角色</button></header>
        <p class="muted-copy">填写已上传角色图片的媒体 ID；每行一条角色对话。</p>
        <article v-for="(character, index) in form.heroCharacters || []" :key="`character-${index}`" class="settings-item-row"><label>角色名称<input v-model="character.name" maxlength="80" /></label><label>图片媒体 ID<input v-model.number="character.imageMediaId" type="number" min="1" /></label><label>角色对话<textarea :value="character.dialogue.join('\n')" rows="3" @input="setDialogue(index, ($event.target as HTMLTextAreaElement).value)" /></label><label>排序<input v-model.number="character.sortOrder" type="number" /></label><label class="settings-enabled"><input v-model="character.enabled" type="checkbox" />启用</label><button class="link-button" type="button" @click="form.heroCharacters?.splice(index, 1)">移除</button></article>
      </section>
      <section class="admin-panel settings-panel"><header class="editor-section-heading"><div><p class="eyebrow">FEATURED STORIES</p><h2>首页精选文章</h2></div></header><label>精选文章 slug<input :value="(form.featuredPostSlugs || []).join(', ')" placeholder="night-walk, city-notes" @input="form.featuredPostSlugs = ($event.target as HTMLInputElement).value.split(',').map((slug) => slug.trim()).filter(Boolean)" /><span class="muted-copy">多个 slug 使用英文逗号分隔。</span></label></section>
      <p v-if="feedback.message" class="form-message" :class="{ 'form-message-error': feedback.error }" role="status" aria-live="polite">{{ feedback.message }}</p>
      <button class="admin-primary-button" type="submit" :disabled="saveMutation.isPending.value">{{ saveMutation.isPending.value ? '正在保存…' : '保存站点设置' }}</button>
    </form>
  </AdminLayout>
</template>
