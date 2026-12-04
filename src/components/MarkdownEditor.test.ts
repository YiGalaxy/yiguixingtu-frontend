// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi, afterEach } from 'vitest'
import { nextTick } from 'vue'
import MarkdownEditor from './MarkdownEditor.vue'

vi.mock('@/services/api/adminApi', () => ({ uploadAdminMedia: vi.fn() }))
vi.mock('@/features/content/editorImages', () => ({ prepareEditorImage: vi.fn() }))

afterEach(() => { vi.useRealTimers() })

describe('Markdown editor interactions', () => {
  it('previews text, formats the selection, and restores content with undo', async () => {
    vi.useFakeTimers()
    const wrapper = mount(MarkdownEditor, {
      props: { modelValue: '正文', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) },
      global: { stubs: { MarkdownContent: { props: ['markdown'], template: '<div>{{ markdown }}</div>' } } },
    })
    const textarea = wrapper.get('textarea').element
    textarea.setSelectionRange(0, 2)
    await wrapper.get('button[aria-label="加粗"]').trigger('click')
    await nextTick()
    await vi.advanceTimersByTimeAsync(120)
    expect(wrapper.props('modelValue')).toBe('**正文**')
    expect(wrapper.get('.md-preview-content').text()).toBe('**正文**')
    await wrapper.get('button[aria-label="撤销"]').trigger('click')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('正文')
    wrapper.unmount()
  })

  it('asks about original quality on image drop and defaults to compression', async () => {
    const wrapper = mount(MarkdownEditor, { props: { modelValue: '' }, attachTo: document.body })
    const file = new File(['image'], 'dropped.png', { type: 'image/png' })
    await wrapper.get('textarea').trigger('drop', { dataTransfer: { files: [file] } })
    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.textContent).toContain('默认压缩为 WebP')
    expect((dialog.querySelector('input[type="checkbox"]') as HTMLInputElement).checked).toBe(false)
    wrapper.unmount()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })
})
