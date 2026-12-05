import type { LocationQuery } from 'vue-router'

export interface BlogFilters {
  page: number
  size: number
  category?: string
  q?: string
  sort: 'publishedAt' | 'title'
  direction: 'asc' | 'desc'
}

function queryString(query: LocationQuery, key: string): string {
  const value = query[key]
  return Array.isArray(value) ? value[0] || '' : String(value || '')
}

export function readBlogFilters(query: LocationQuery): BlogFilters {
  const sort = queryString(query, 'sort')
  const direction = queryString(query, 'direction')
  return {
    page: Math.max(1, Number(queryString(query, 'page')) || 1),
    size: 9,
    category: queryString(query, 'category') || undefined,
    q: queryString(query, 'q').trim() || undefined,
    sort: sort === 'title' ? 'title' : 'publishedAt',
    direction: direction === 'asc' ? 'asc' : 'desc',
  }
}

export function buildBlogQuery(
  current: LocationQuery,
  patch: Partial<Record<'category' | 'q' | 'sort' | 'direction' | 'page', string | undefined>>,
): Record<string, string | (string | null)[] | undefined> {
  const next: Record<string, string | (string | null)[] | undefined> = { ...current, ...patch, page: patch.page }
  delete next.duration
  if (!patch.page) delete next.page
  for (const key of ['category', 'q', 'sort', 'direction'] as const) {
    if (!next[key] || (key === 'sort' && next[key] === 'publishedAt') || (key === 'direction' && next[key] === 'desc')) delete next[key]
  }
  return next
}
