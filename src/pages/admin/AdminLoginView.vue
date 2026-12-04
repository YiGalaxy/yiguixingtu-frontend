<script setup lang="ts">
import { ref } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useMutation } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { ApiError } from '@/services/api/client'
import { loginAdmin } from '@/services/api/adminApi'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const username = ref('')
const password = ref('')
const login = useMutation({
  mutationFn: () => loginAdmin(username.value.trim(), password.value),
  onSuccess: (admin) => {
    queryClient.setQueryData(['admin', 'current'], admin)
    const target = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/admin') ? route.query.redirect : '/admin/posts'
    void router.replace(target)
  },
})
const errorMessage = (): string => login.error.value instanceof ApiError ? login.error.value.message : '登录暂时不可用，请确认服务正常后重试。'

function submit(event: Event): void {
  event.preventDefault()
  login.mutate()
}
</script>

<template>
  <main class="admin-login-page">
    <RouterLink class="login-wordmark" to="/" aria-label="返回亿轨星途首页"><img src="/assets/img/brand/yiguixingtu-manga.png" alt="亿轨星途" /></RouterLink>
    <form class="admin-login-card" @submit="submit">
      <p class="eyebrow">CONTENT STUDIO</p>
      <h1>管理员登录</h1>
      <p class="login-intro">登录后管理文章、媒体和访客留言。</p>
      <label>账号<input v-model="username" name="username" autocomplete="username" required maxlength="100" /></label>
      <label>密码<input v-model="password" name="password" type="password" autocomplete="current-password" required maxlength="200" /></label>
      <p v-if="login.isError.value" class="form-message form-message-error" role="alert">{{ errorMessage() }}</p>
      <button class="login-submit" type="submit" :disabled="login.isPending.value">{{ login.isPending.value ? '正在验证…' : '进入后台' }}</button>
    </form>
    <p class="login-back"><RouterLink to="/">← 返回前台</RouterLink></p>
  </main>
</template>
