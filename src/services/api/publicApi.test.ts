import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPosts } from './publicApi'

afterEach(() => vi.unstubAllGlobals())

describe('public API client', () => {
  it('serializes the frozen list filters and unwraps the API envelope', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({
      code: 'OK', message: '成功', traceId: 'test-1',
      data: { items: [], page: 2, size: 9, total: 0 },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getPosts({ page: 2, size: 9, category: 'reading', q: '旧书', duration: 'short', sort: 'oldest' })

    expect(result).toEqual({ items: [], page: 2, size: 9, total: 0 })
    const request = fetchMock.mock.calls[0][0]
    const url = new URL(String(request), 'http://localhost')
    expect(url.pathname).toBe('/api/posts')
    expect(url.searchParams.get('category')).toBe('reading')
    expect(url.searchParams.get('q')).toBe('旧书')
    expect(url.searchParams.get('duration')).toBe('short')
    expect(url.searchParams.get('sort')).toBe('oldest')
    expect(fetchMock.mock.calls[0][1]?.credentials).toBe('same-origin')
  })

  it('turns API errors into a typed, user-readable error', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(async () => new Response(JSON.stringify({
      code: 'BAD_REQUEST', message: '筛选条件无效', traceId: 'trace-42',
    }), { status: 400, headers: { 'Content-Type': 'application/json' } })))

    await expect(getPosts()).rejects.toMatchObject({ status: 400, code: 'BAD_REQUEST', message: '筛选条件无效', traceId: 'trace-42' })
  })
})
