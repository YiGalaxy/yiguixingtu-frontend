// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { adminFeedback, confirmAdminAction, notifyAdmin, settleAdminConfirmation } from './feedback'

afterEach(() => {
  adminFeedback.toasts.splice(0)
  settleAdminConfirmation(false)
})

describe('admin feedback', () => {
  it('keeps a destructive action pending until the custom dialog is answered', async () => {
    const confirmation = confirmAdminAction({ title: '删除文章？', message: '这项操作不可撤销。' })
    expect(adminFeedback.confirmation?.title).toBe('删除文章？')
    let result: boolean | undefined
    void confirmation.then((value) => { result = value })
    settleAdminConfirmation(true)
    await confirmation
    expect(result).toBe(true)
    expect(adminFeedback.confirmation).toBeNull()
  })

  it('adds readable success and error notices', () => {
    notifyAdmin('保存成功。')
    notifyAdmin('保存失败。', 'error')
    expect(adminFeedback.toasts.map(({ kind, message }) => [kind, message])).toEqual([
      ['success', '保存成功。'],
      ['error', '保存失败。'],
    ])
  })
})
