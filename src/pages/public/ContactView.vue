<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { getSite, submitPublicMessage } from '@/services/api/publicApi'

const siteQuery = useQuery({ queryKey: ['public', 'site'], queryFn: getSite })
const form = reactive({ name: '', email: '', subject: '', body: '' })
const feedback = ref('')
const feedbackError = ref(false)
const submitMutation = useMutation({
  mutationFn: () => submitPublicMessage({ source: 'contact', name: form.name.trim(), email: form.email.trim() || null, subject: form.subject.trim(), body: form.body.trim() }),
  onSuccess: (result) => { feedbackError.value = false; feedback.value = result.message || '留言已收到，感谢你的来信。'; Object.assign(form, { name: '', email: '', subject: '', body: '' }) },
  onError: (error) => { feedbackError.value = true; feedback.value = error instanceof Error ? error.message : '留言暂时没有送达，请稍后重试。' },
})

function submit(): void {
  if (!form.name.trim() || !form.subject.trim() || !form.body.trim()) {
    feedbackError.value = true
    feedback.value = '请填写姓名、主题和留言内容。'
    return
  }
  submitMutation.mutate()
}
</script>

<template>
  <PublicLayout>
    <main class="public-main contact-page">
      <header class="page-intro"><p class="eyebrow">A NOTE TO THE AUTHOR</p><h1>写一封信</h1><p>想聊聊文章、分享旅途，或只是打声招呼，都欢迎留下消息。</p></header>
      <div class="contact-layout">
        <section class="contact-aside"><p class="eyebrow">CONTACT</p><h2>每一条消息<br />都会被认真读到。</h2><p>留下你的联系方式和想说的话，我会在方便时回复。</p><a v-if="siteQuery.data.value?.contactEmail" :href="`mailto:${siteQuery.data.value.contactEmail}`">{{ siteQuery.data.value.contactEmail }} <span aria-hidden="true">↗</span></a><p v-else-if="siteQuery.isError.value" class="muted-copy">邮箱暂不可用。</p></section>
        <form class="comment-form contact-form" @submit.prevent="submit">
          <h2>留言给我</h2>
          <label>你的称呼<input v-model="form.name" name="name" autocomplete="name" maxlength="60" required /></label>
          <label>电子邮箱 <span class="optional">选填</span><input v-model="form.email" name="email" type="email" autocomplete="email" maxlength="200" /></label>
          <label>主题<input v-model="form.subject" name="subject" maxlength="120" required /></label>
          <label>想说的话<textarea v-model="form.body" name="body" rows="6" maxlength="2000" required /></label>
          <p v-if="feedback" class="form-message" :class="{ 'form-message-error': feedbackError }" role="status" aria-live="polite">{{ feedback }}</p>
          <button class="admin-primary-button" type="submit" :disabled="submitMutation.isPending.value">{{ submitMutation.isPending.value ? '正在发送…' : '发送留言' }} <span aria-hidden="true">↗</span></button>
        </form>
      </div>
    </main>
  </PublicLayout>
</template>
