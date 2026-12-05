<script setup lang="ts">
import { adminFeedback, dismissAdminToast, settleAdminConfirmation } from '@/features/admin/feedback'
</script>

<template>
  <Teleport to="body">
    <div class="admin-toast-stack" aria-label="操作提示" aria-live="polite">
      <div v-for="toast in adminFeedback.toasts" :key="toast.id" class="admin-toast" :class="{ 'is-success': toast.kind === 'success', 'is-error': toast.kind === 'error', 'is-info': toast.kind === 'info' }" role="status">
        <span class="admin-toast-mark" aria-hidden="true">{{ toast.kind === 'success' ? '✓' : toast.kind === 'error' ? '!' : 'i' }}</span>
        <span>{{ toast.message }}</span>
        <button type="button" aria-label="关闭提示" @click="dismissAdminToast(toast.id)">×</button>
      </div>
    </div>
    <div v-if="adminFeedback.confirmation" class="admin-confirm-overlay" @keydown.esc="settleAdminConfirmation(false)">
      <section class="admin-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="admin-confirm-title" aria-describedby="admin-confirm-message">
        <span class="admin-confirm-icon" :class="{ 'is-danger': adminFeedback.confirmation.danger }" aria-hidden="true">{{ adminFeedback.confirmation.danger ? '!' : '?' }}</span>
        <h2 id="admin-confirm-title">{{ adminFeedback.confirmation.title }}</h2>
        <p id="admin-confirm-message">{{ adminFeedback.confirmation.message }}</p>
        <footer>
          <button class="admin-confirm-cancel" type="button" autofocus @click="settleAdminConfirmation(false)">取消</button>
          <button class="admin-confirm-accept" :class="{ 'is-danger': adminFeedback.confirmation.danger }" type="button" @click="settleAdminConfirmation(true)">{{ adminFeedback.confirmation.confirmLabel }}</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style>
.admin-toast-stack { position: fixed; z-index: 30000; top: max(18px,env(safe-area-inset-top)); right: max(18px,env(safe-area-inset-right)); display: grid; gap: 10px; width: min(420px,calc(100vw - 32px)); pointer-events: none; }
.admin-toast { display: grid; grid-template-columns: 26px minmax(0,1fr) 28px; align-items: center; gap: 10px; padding: 13px 14px; border: 1px solid #555; background: #111217; color: #f4f4f4; box-shadow: 4px 4px 0 #000; font: 14px/1.5 Arial,'Microsoft YaHei',sans-serif; pointer-events: auto; animation: admin-toast-in 160ms ease-out; }
.admin-toast-mark { display: grid; width: 24px; height: 24px; place-items: center; border: 1px solid #8f80ff; color: #b9adff; font-weight: 700; }.admin-toast.is-error .admin-toast-mark { border-color: #f07979; color: #ff9696; }.admin-toast.is-info .admin-toast-mark { border-color: #70bfe8; color: #9edcff; }
.admin-toast button { border: 0; background: none; color: #bbb; font-size: 21px; cursor: pointer; }.admin-toast button:hover { color: #fff; }
.admin-confirm-overlay { position: fixed; inset: 0; z-index: 31000; display: grid; place-items: center; padding: 20px; background: #000b; }
.admin-confirm-dialog { width: min(100%,460px); padding: 26px; border: 1px solid #6b6b72; background: #111217; color: #f4f4f4; box-shadow: 6px 6px 0 #000; font-family: Arial,'Microsoft YaHei',sans-serif; }
.admin-confirm-icon { display: grid; width: 36px; height: 36px; place-items: center; border: 1px solid #9b8aff; color: #b9adff; font-size: 20px; font-weight: 700; }.admin-confirm-icon.is-danger { border-color: #f07979; color: #ff9696; }
.admin-confirm-dialog h2 { margin: 17px 0 8px; color: #fff; font-size: 20px; }.admin-confirm-dialog p { margin: 0; color: #c2c2ca; font-size: 14px; line-height: 1.75; white-space: pre-line; }
.admin-confirm-dialog footer { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }.admin-confirm-dialog footer button { min-height: 40px; padding: 8px 16px; border: 1px solid #555; background: #18191f; color: #eee; cursor: pointer; }.admin-confirm-dialog footer .admin-confirm-accept { border-color: #7862ff; background: #6248f5; color: #fff; }.admin-confirm-dialog footer .admin-confirm-accept.is-danger { border-color: #e56a6a; background: #b73737; }
@keyframes admin-toast-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
@media(prefers-reduced-motion:reduce) { .admin-toast { animation: none; } }
</style>
