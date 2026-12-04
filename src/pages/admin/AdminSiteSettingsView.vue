<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getAdminSiteSettings, updateAdminSiteSettings } from '@/services/api/adminApi'
import type { SiteConfig } from '@/services/api/publicApi'

const queryClient = useQueryClient()
const settingsQuery = useQuery({ queryKey: ['admin', 'site-settings'], queryFn: getAdminSiteSettings })
const form = reactive<SiteConfig>({ siteTitle: '', heroTitle: '', heroDescription: '', heroActionLabel: '', heroActionUrl: '', authorName: '', authorBio: '', contactEmail: '', location: '' })
const feedback = reactive({ message: '', error: false })
watch(() => settingsQuery.data.value, (settings) => { if (settings) Object.assign(form, settings) }, { immediate: true })
const saveMutation = useMutation({
  mutationFn: () => updateAdminSiteSettings({ ...form }),
  onSuccess: async (settings) => { Object.assign(form, settings); feedback.error = false; feedback.message = '站点设置已保存。'; await queryClient.invalidateQueries({ queryKey: ['public', 'site'] }) },
  onError: (error) => { feedback.error = true; feedback.message = error instanceof Error ? error.message : '设置保存失败，请稍后重试。' },
})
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
      <p v-if="feedback.message" class="form-message" :class="{ 'form-message-error': feedback.error }" role="status" aria-live="polite">{{ feedback.message }}</p>
      <button class="admin-primary-button" type="submit" :disabled="saveMutation.isPending.value">{{ saveMutation.isPending.value ? '正在保存…' : '保存站点设置' }}</button>
    </form>
  </AdminLayout>
</template>
