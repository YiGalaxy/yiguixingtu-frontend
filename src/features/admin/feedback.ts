import { reactive } from 'vue'

export type AdminToastKind = 'success' | 'error' | 'info'
export interface AdminToast { id: number; kind: AdminToastKind; message: string }
export interface AdminConfirmation {
  title: string
  message: string
  confirmLabel: string
  danger: boolean
  resolve: (confirmed: boolean) => void
}

export const adminFeedback = reactive({
  toasts: [] as AdminToast[],
  confirmation: null as AdminConfirmation | null,
})

let nextToastId = 0

export function notifyAdmin(message: string, kind: AdminToastKind = 'success'): void {
  const id = ++nextToastId
  adminFeedback.toasts.push({ id, kind, message })
  window.setTimeout(() => dismissAdminToast(id), 4200)
}

export function dismissAdminToast(id: number): void {
  const index = adminFeedback.toasts.findIndex((toast) => toast.id === id)
  if (index >= 0) adminFeedback.toasts.splice(index, 1)
}

export function confirmAdminAction(options: {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
}): Promise<boolean> {
  if (adminFeedback.confirmation) return Promise.resolve(false)
  return new Promise((resolve) => {
    adminFeedback.confirmation = {
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel || '确认',
      danger: options.danger ?? true,
      resolve,
    }
  })
}

export function settleAdminConfirmation(confirmed: boolean): void {
  const current = adminFeedback.confirmation
  if (!current) return
  adminFeedback.confirmation = null
  current.resolve(confirmed)
}
