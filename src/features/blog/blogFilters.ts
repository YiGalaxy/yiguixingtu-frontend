import type { LocationQuery } from 'vue-router'
import type { PostFilters } from '@/services/api/publicApi'

function queryString(query: LocationQuery, key: string): string {
  const value = query[key]
  return Array.isArray(value) ? value[0] || '' : String(value || '')
}

export function readBlogFilters(query: LocationQuery): PostFilters {
  const sort = queryString(query, 'sort')
  return {
    page: Math.max(1, Number(queryString(query, 'page')) || 1),
    size: 9,
    category: queryString(query, 'category') || undefined,
    q: queryString(query, 'q').trim() || undefined,
    sort: ['oldest', 'title'].includes(sort) ? sort as PostFilters['sort'] : 'newest',
  }
}

export function buildBlogQuery(
  current: LocationQuery,
  patch: Partial<Record<'category' | 'q' | 'sort' | 'page', string | undefined>>,
): Record<string, string | (string | null)[] | undefined> {
  const next: Record<string, string | (string | null)[] | undefined> = { ...current, ...patch, page: patch.page }
  delete next.duration
  if (!patch.page) delete next.page
  for (const key of ['category', 'q', 'sort'] as const) {
    if (!next[key] || (key === 'sort' && next[key] === 'newest')) delete next[key]
  }
  return next
}
