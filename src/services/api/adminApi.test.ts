import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearCsrfToken } from './client'
import { createAdminPost, deleteAdminMedia, getAdminComments, getAdminDashboard, getAdminMedia, getAdminMessages, getAdminSiteSettings, loginAdmin, moderateAdminComment, updateAdminMessage, updateAdminPostStatus, updateAdminSiteSettings, uploadAdminMedia } from './adminApi'

afterEach(() => {
  clearCsrfToken()
  vi.unstubAllGlobals()
})

describe('admin API services', () => {
  it('initializes CSRF and sends the token with authenticated write requests', async () => {
    const calls: Array<{ input: RequestInfo | URL; init?: RequestInit }> = []
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      calls.push({ input, init })
      if (String(input).includes('/csrf')) {
        return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'csrf', data: { headerName: 'X-XSRF-TOKEN', token: 'csrf-test' } }), { status: 200 })
      }
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'create', data: { id: 41, slug: 'sample', title: '测试', excerpt: '', category: '', tags: [], coverUrl: '', publishedAt: '2026-12-04T00:00:00Z', readMinutes: 1, authorName: '管理员', bodyMarkdown: '正文', status: 'draft', visibility: 'public', updatedAt: '2026-12-04T00:00:00Z' } }), { status: 201 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const post = await createAdminPost({ title: '测试', bodyMarkdown: '正文', status: 'draft', visibility: 'public' })

    expect(post.id).toBe(41)
    expect(calls).toHaveLength(2)
    expect(String(calls[0].input)).toContain('/api/admin/auth/csrf')
    expect(new Headers(calls[1].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-test')
    expect(JSON.parse(String(calls[1].init?.body))).toMatchObject({ title: '测试', bodyMarkdown: '正文', status: 'draft' })
  })

  it('posts credentials to the contract login endpoint', async () => {
    const fetchMock = vi.fn<typeof fetch>(async (input) => new Response(JSON.stringify(String(input).endsWith('/csrf')
      ? { code: 'OK', message: '成功', traceId: 'csrf', data: { headerName: 'X-XSRF-TOKEN', token: 'csrf-test' } }
      : { code: 'OK', message: '成功', traceId: 'login', data: { id: 2, username: 'editor', displayName: '管理员', role: 'ADMIN' } }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const admin = await loginAdmin('editor', 'secret')

    expect(admin.username).toBe('editor')
    expect(String(fetchMock.mock.calls[1][0])).toBe('/api/admin/auth/login')
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({ username: 'editor', password: 'secret' })
  })

  it('publishes an existing draft through the status endpoint with CSRF', async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      const url = String(input)
      requests.push({ url, init })
      const data = url.endsWith('/csrf')
        ? { headerName: 'X-XSRF-TOKEN', token: 'csrf-publish' }
        : { id: 5, slug: 'story', title: '故事', excerpt: '', category: '', tags: [], coverUrl: '', publishedAt: '2026-12-04T00:00:00Z', readMinutes: 1, authorName: '管理员', bodyMarkdown: '正文', status: 'published', visibility: 'public', updatedAt: '2026-12-04T00:00:00Z' }
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'publish', data }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const post = await updateAdminPostStatus(5, 'published', '2026-12-04T00:00:00.000Z')

    expect(post.status).toBe('published')
    expect(requests[1].url).toBe('/api/admin/posts/5/status')
    expect(new Headers(requests[1].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-publish')
    expect(JSON.parse(String(requests[1].init?.body))).toEqual({ status: 'published', publishedAt: '2026-12-04T00:00:00.000Z' })
  })

  it('uploads a cover as multipart form data after initializing CSRF', async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      requests.push({ url: String(input), init })
      const data = String(input).endsWith('/csrf')
        ? { headerName: 'X-XSRF-TOKEN', token: 'csrf-media' }
        : { id: 99, url: '/media/99/cover.webp', alt: '封面图', originalName: 'cover.png', mimeType: 'image/png', sizeBytes: 128 }
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'media', data }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const file = new File(['image-bytes'], 'cover.png', { type: 'image/png' })

    const media = await uploadAdminMedia(file, '封面图')

    expect(media.id).toBe(99)
    expect(requests.map((request) => request.url)).toEqual(['/api/admin/auth/csrf', '/api/admin/media'])
    expect(new Headers(requests[1].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-media')
    expect(requests[1].init?.body).toBeInstanceOf(FormData)
    expect((requests[1].init?.body as FormData).get('file')).toBe(file)
    expect((requests[1].init?.body as FormData).get('alt')).toBe('封面图')
    expect(new Headers(requests[1].init?.headers).has('Content-Type')).toBe(false)
  })

  it('reads and updates site settings through the frozen admin endpoints', async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const settings = { siteTitle: '亿轨星途', heroTitle: '记录星途', authorName: '远行者' }
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      calls.push({ url: String(input), init })
      const data = String(input).endsWith('/csrf') ? { headerName: 'X-XSRF-TOKEN', token: 'csrf-settings' } : settings
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'settings', data }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    expect(await getAdminSiteSettings()).toEqual(settings)
    expect(await updateAdminSiteSettings(settings)).toEqual(settings)

    expect(calls.map((call) => call.url)).toEqual(['/api/admin/site-settings', '/api/admin/auth/csrf', '/api/admin/site-settings'])
    expect(calls[2].init?.method).toBe('PUT')
    expect(new Headers(calls[2].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-settings')
    expect(JSON.parse(String(calls[2].init?.body))).toEqual(settings)
  })

  it('filters inbox messages and updates status and private notes with CSRF', async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const message = { id: 12, source: 'contact', name: '林', email: 'l@example.com', subject: '你好', body: '留言', status: 'resolved', adminNote: '已回复', createdAt: '2026-12-04T00:00:00Z' }
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      calls.push({ url: String(input), init })
      const data = String(input).endsWith('/csrf') ? { headerName: 'X-XSRF-TOKEN', token: 'csrf-message' }
        : String(input).includes('/admin/messages?') ? { items: [message], page: 2, size: 12, total: 14 }
          : message
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'message', data }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const page = await getAdminMessages({ page: 2, size: 12, source: 'contact', status: 'new' })
    const updated = await updateAdminMessage(12, { status: 'resolved', adminNote: '已回复' })

    expect(page.items).toHaveLength(1)
    expect(calls[0].url).toBe('/api/admin/messages?page=2&size=12&source=contact&status=new')
    expect(updated.status).toBe('resolved')
    expect(calls[2].url).toBe('/api/admin/messages/12')
    expect(calls[2].init?.method).toBe('PATCH')
    expect(new Headers(calls[2].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-message')
    expect(JSON.parse(String(calls[2].init?.body))).toEqual({ status: 'resolved', adminNote: '已回复' })
  })

  it('loads and moderates comments through the contract endpoints', async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      calls.push({ url: String(input), init })
      const data = String(input).endsWith('/csrf') ? { headerName: 'X-XSRF-TOKEN', token: 'csrf-comment' }
        : String(input).includes('/admin/comments?') ? { items: [{ id: 9, postSlug: 'walk', postTitle: '散步', name: '林', body: '很喜欢', createdAt: '2026-12-04T00:00:00Z', status: 'pending' }], page: 1, size: 20, total: 1 }
          : undefined
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'comment', data: data ?? null }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const page = await getAdminComments({ page: 1, size: 20, status: 'pending' })
    await moderateAdminComment(9, 'approved')

    expect(page.items[0].status).toBe('pending')
    expect(calls[0].url).toBe('/api/admin/comments?page=1&size=20&status=pending')
    expect(calls[2].url).toBe('/api/admin/comments/9/status')
    expect(calls[2].init?.method).toBe('PATCH')
    expect(new Headers(calls[2].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-comment')
    expect(JSON.parse(String(calls[2].init?.body))).toEqual({ status: 'approved' })
  })

  it('searches and deletes media using the library endpoints', async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      calls.push({ url: String(input), init })
      const data = String(input).endsWith('/csrf') ? { headerName: 'X-XSRF-TOKEN', token: 'csrf-library' }
        : String(input).includes('/admin/media?') ? { items: [{ id: 3, url: '/media/3/a.webp', fileName: 'a.webp', mimeType: 'image/webp', sizeBytes: 1000, alt: '封面', createdAt: '2026-12-04T00:00:00Z' }], page: 1, size: 24, total: 1 }
          : undefined
      return new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'media', data: data ?? null }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const page = await getAdminMedia({ page: 1, size: 24, q: '封面' })
    await deleteAdminMedia(3)

    expect(page.items[0].id).toBe(3)
    expect(calls[0].url).toBe('/api/admin/media?page=1&size=24&q=%E5%B0%81%E9%9D%A2')
    expect(calls[2].url).toBe('/api/admin/media/3')
    expect(calls[2].init?.method).toBe('DELETE')
    expect(new Headers(calls[2].init?.headers).get('X-XSRF-TOKEN')).toBe('csrf-library')
  })

  it('loads dashboard counts from the authenticated dashboard endpoint', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ code: 'OK', message: '成功', traceId: 'dashboard', data: { publishedPosts: 18, drafts: 3, pendingComments: 2, newMessages: 4 } }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    expect(await getAdminDashboard()).toEqual({ publishedPosts: 18, drafts: 3, pendingComments: 2, newMessages: 4 })
    expect(fetchMock.mock.calls[0][0]).toBe('/api/admin/dashboard')
  })
})
