import { describe, expect, it } from 'vitest'
import { buildBlogQuery, readBlogFilters } from './blogFilters'

describe('blog filter query state', () => {
  it('reads category, search, sort, and a valid page from route query', () => {
    expect(readBlogFilters({ category: 'reading', q: '  夜路 ', sort: 'title', direction: 'asc', page: '3' })).toEqual({
      page: 3,
      size: 6,
      category: 'reading',
      q: '夜路',
      sort: 'title',
      direction: 'asc',
    })
  })

  it('falls back to safe defaults for invalid and repeated query values', () => {
    expect(readBlogFilters({ page: '-2', sort: ['newest', 'title'], q: '' })).toEqual({
      page: 1,
      size: 6,
      category: undefined,
      q: undefined,
      sort: 'publishedAt',
      direction: 'desc',
    })
  })

  it('clears paging when a filter changes and omits default query values', () => {
    expect(buildBlogQuery({ page: '4', sort: 'title', direction: 'asc', duration: 'long', category: 'city' }, { category: undefined, q: '书店', sort: 'publishedAt', direction: 'desc' })).toEqual({ q: '书店' })
  })

  it('keeps pagination when only page is updated', () => {
    expect(buildBlogQuery({ category: 'city' }, { page: '2' })).toEqual({ category: 'city', page: '2' })
  })
})
