<script setup lang="ts">
import { ref } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useMutation } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { ApiError } from '@/services/api/client'
import { loginAdmin } from '@/services/api/adminApi'
import { notifyAdmin } from '@/features/admin/feedback'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const username = ref('')
const password = ref('')
const passwordVisible = ref(false)
const login = useMutation({
  mutationFn: () => loginAdmin(username.value.trim(), password.value),
  onSuccess: (admin) => {
    queryClient.setQueryData(['admin', 'current'], admin)
    notifyAdmin('登录成功，管理员会话将在 14 天内保持有效。')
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
  <div class="adm-dotbg adm-frame migrated-page">
    <span class="adm-login-corner adm-login-corner-top-left">ADMIN</span><span class="adm-login-corner adm-login-corner-top-right">v1.0</span>
    <span class="adm-login-corner adm-login-corner-bottom-left">亿轨星途</span><span class="adm-login-corner adm-login-corner-bottom-right">内容工作室</span>
    <main class="adm-login-page">
      <div class="adm-login-box">
        <div class="adm-login-logo">
          <div class="adm-login-mark"><img src="/assets/img/favicon.png" alt="" aria-hidden="true" /></div>
          <div class="adm-login-title">亿轨星途</div><div class="adm-login-subtitle">管理员后台入口</div>
        </div>
        <div class="adm-login-divider"></div>
        <form @submit="submit">
          <div class="adm-form-group"><label class="adm-label" for="username">用户名</label><div class="adm-login-field"><i class="fal fa-user"></i><input id="username" v-model="username" class="adm-input" name="username" type="text" placeholder="输入管理员账号" autocomplete="username" required maxlength="100" /></div></div>
          <div class="adm-form-group adm-login-password-group"><label class="adm-label" for="password">密码</label><div class="adm-login-field"><i class="fal fa-lock"></i><input id="password" v-model="password" class="adm-input" name="password" :type="passwordVisible ? 'text' : 'password'" placeholder="输入密码" autocomplete="current-password" required maxlength="200" /><button type="button" class="adm-password-toggle" :aria-label="passwordVisible ? '隐藏密码' : '显示密码'" @click="passwordVisible = !passwordVisible"><i :class="passwordVisible ? 'fal fa-eye-slash' : 'fal fa-eye'"></i></button></div></div>
          <p v-if="login.isError.value" class="adm-login-error" role="alert">{{ errorMessage() }}</p>
          <button type="submit" class="adm-btn adm-login-btn" :disabled="login.isPending.value"><i class="fal fa-sign-in"></i>{{ login.isPending.value ? '验证中…' : '进入后台' }}</button>
        </form>
        <div class="adm-login-footer"><RouterLink to="/"><i class="fal fa-arrow-left"></i>返回前台首页</RouterLink></div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.adm-login-corner { position: fixed; z-index: 2; color: rgba(255,255,255,.22); font-family: var(--adm-font-display); font-size: 11px; letter-spacing: .12em; pointer-events: none; }
.adm-login-corner-top-left { top: 18px; left: 18px; }
.adm-login-corner-top-right { top: 18px; right: 18px; }
.adm-login-corner-bottom-left { bottom: 18px; left: 18px; }
.adm-login-corner-bottom-right { right: 18px; bottom: 18px; }
.adm-login-divider { margin-bottom: 24px; border-top: 1px solid rgba(255,255,255,.12); }
.adm-login-field { position: relative; }
.adm-login-field > i { position: absolute; top: 50%; left: 12px; color: var(--adm-muted); font-size: 13px; pointer-events: none; transform: translateY(-50%); }
.adm-login-field .adm-input { padding-left: 36px; }
.adm-password-toggle { position: absolute; top: 50%; right: 12px; padding: 0; border: 0; background: transparent; color: var(--adm-muted); cursor: pointer; transform: translateY(-50%); }
.adm-login-password-group { margin-bottom: 20px; }
.adm-login-error { margin: 0 0 14px; padding: 9px 13px; border: 1px solid var(--adm-red); background: rgba(224,48,48,.1); color: var(--adm-red); font-size: 12px; }
.adm-login-footer i { margin-right: 5px; }
</style>
